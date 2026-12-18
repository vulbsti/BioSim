"""Human PepT1 display, in tenths of an angstrom.

python3 scripts/molecules/pept1.py [cached-PDB-directory] > app/body/pept1.json

The inward opening is illustrative. Only the outward open and
occluded states come from the structures below. Keep those distinct.
"""
import json
import numpy as np
from iron import source, point, pdb, direction, projection
from amylase import align


def coordinates():
    empty, opened, closed = (source(k) for k in ("7PN1", "7PMX", "7PMW"))
    ref, helices = pdb(closed, "A")
    states = [pdb(rows, "A")[0] for rows in (empty, opened, closed)]
    common = sorted(set.intersection(*(set(s) for s in states)))
    # Use the C terminal bundle for registration (exclude the large
    # extracellular domain between TM9 and TM10).
    core = [i for i in common if 270 <= i <= 380 or 583 <= i <= 665]
    held = np.array([ref[i] for i in core])
    aligned = []
    for state in states:
        register = align(np.array([state[i] for i in core]), held)
        aligned.append({i: register(state[i]) for i in common})
    aa = {(int(row[22:26]), row[12:16].strip()): point(row) for row in closed
          if row.startswith("ATOM  ") and row[21] == "B"}
    pair = [np.array([aa[i, atom] for atom in names.split()]) for i, names in
            [(1, "N CA C O CB"), (2, "N CA C O CB CG CD1 CE1 CZ CE2 CD2")]]
    mid = np.vstack(pair).mean(0)
    out = ref[57] - ref[159]
    axes = [direction(ref[b] - ref[a]) for a, b in helices if b - a >= 18]
    y = direction(sum(axis * np.sign(axis @ out) for axis in axes))
    z = direction(np.cross(ref[604] - ref[159], y))
    view = np.array([np.cross(y, z), y, z]).T
    traces = [[projection((s[i]-mid) @ view) for i in common] for s in aligned]
    # Omit the projecting extracellular domain in this cutaway.
    skip = lambda i: 388 < i < 570
    breaks = [j for j in range(1, len(common)) if common[j] != common[j-1]+1 or
              common[j-1] < 250 <= common[j] or skip(common[j]) != skip(common[j-1]) or
              any(np.linalg.norm(s[common[j]] - s[common[j-1]]) > 5 for s in aligned)]
    ends = [0] + breaks + [len(common)]
    chains = []
    for a, b in zip(ends, ends[1:]):
        if b-a < 2 or skip(common[a]):
            continue
        chains.append({"trace": [t[a:b] for t in traces],
                       "helices": [[max(i-common[a], 0), min(k-common[a], b-a-1)]
                                   for i, k in helices if i < common[b-1] and k > common[a]],
                       "n": common[a] < 250})
    markers = {str(i): [projection((s[i]-mid) @ view) for s in aligned]
               for i in [57, 159, 604, 341, 161, 64]}
    return {"carrier": chains, "marker": markers,
            "pair": [projection((pts-mid) @ view) for pts in pair]}


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
