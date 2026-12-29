"""Brush border illustration. Coordinates in tenths of an angstrom.

python3 scripts/molecules/brush.py [cached-PDB-directory] > app/body/brush.json
The display uses corresponding positions in three different SGLT1
constructs. Intermediates are drawn, not observed trajectories.
"""
import json
import numpy as np
from iron import source, point, pieces, pdb, xyz, direction, projection
from amylase import align


def moving_traces(common, aligned, helices, mid, view):
    traces = [[projection((s[i] - mid) @ view) for i in common] for s in aligned]
    # Do not draw across gaps, even when a different structure resolves them.
    breaks = [j for j in range(1, len(common)) if common[j] != common[j-1]+1 or
              any(np.linalg.norm(s[common[j]] - s[common[j-1]]) > 5 for s in aligned)]
    ends = [0] + breaks + [len(common)]
    chains = []
    for a, b in zip(ends, ends[1:]):
        if b-a < 2:
            continue
        chains.append({"trace": [t[a:b] for t in traces],
                       "helices": [[max(i-common[a], 0), min(k-common[a], b-a-1)]
                                   for i, k in helices if i < common[b-1] and k > common[a]]})
    return chains


def coordinates():
    mg = source("2QMJ")
    maltase, h = pdb(mg, "A")
    pivot = next(point(r) for r in mg if r.startswith("HETATM") and r[17:20] == "AC1"
                 and r[12:16].strip() == "N4A")
    front = direction(pivot - xyz(maltase).mean(0))
    x = direction(np.cross([0, 1, 0], front))
    axes = np.array([x, np.cross(front, x), front]).T
    enzyme = pieces(maltase, h, pivot, axes)

    opened, bound, inward = (source(c) for c in ("7WMV", "7YNI", "7SLA"))
    states = [pdb(rows, "A")[0] for rows in (opened, bound, inward)]
    ref, helices = pdb(bound, "A")
    common = sorted(set.intersection(*(set(s) for s in states)))
    # Approximate cores of TM1, 2, 6, 7, 11, 12 and 13 after Chen et al.
    spans = [(66, 93), (96, 115), (275, 303), (306, 339),
             (481, 507), (525, 548), (638, 663)]
    keep = [i for i in common if any(a <= i <= b for a, b in spans)]
    held = np.array([ref[i] for i in keep])
    aligned = []
    for s in states:
        register = align(np.array([s[i] for i in keep]), held)
        aligned.append({i: register(s[i]) for i in common})
    sugar = np.array([point(r) for r in bound if r.startswith("HETATM") and r[17:20] == "KQC"])
    assert sugar.shape == (12, 3)
    mid = sugar.mean(0)
    out = (ref[101] + ref[453] - ref[290] - ref[396]) / 2
    axes = [direction(ref[b] - ref[a]) for a, b in helices if b - a >= 18]
    y = direction(sum(axis * np.sign(axis @ out) for axis in axes))
    z = direction(np.cross(ref[453] - ref[101], y))
    view = np.array([np.cross(y, z), y, z]).T
    assert (out @ view)[1] > 0
    chains = moving_traces(common, aligned, helices, mid, view)
    gates = {str(i): [projection((s[i] - mid) @ view) for s in aligned]
             for i in [98, 101, 453, 290, 396, 77, 296]}
    return {"maltase": enzyme, "transporter": chains, "gates": gates}


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
