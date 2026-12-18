"""Principal cell transport illustration in tenths of an angstrom.

python3 scripts/molecules/principal.py [cached-PDB-directory] > app/body/principal.json
Only the named states and sites use resolved coordinates. The transitions
and compressed distance between the two membranes are illustrative.
"""
import json
import numpy as np
from iron import source, point, pdb, direction, xyz, projection, pieces
from amylase import align


def channel():
    rows = source("6BQN")
    units = [pdb(rows, chain) for chain in "ABC"]
    ends = np.array([xyz(s)[[0, -1]] for s, _ in units])
    tips = ends.mean((0, 1))
    # The two transmembrane termini flank a large extracellular cap.
    x = direction(tips - np.vstack([xyz(s) for s, _ in units]).mean(0))
    z = direction(np.cross(x, ends[0, 0] - ends[2, 0]))
    mid = tips - x * 17
    view = np.array([x, np.cross(z, x), z]).T
    return [pieces(s, h, mid, view) for s, h in units]


def pump():
    states = [source(k) for k in ["7E1Z", "7E21", "7E20"]]
    a = [pdb(rows, "A")[0] for rows in states]
    # Align the less mobile transmembrane bundle (M7-M10).
    core = sorted(set.intersection(*(set(s) for s in a)))
    core = [j for j in core if 856 <= j <= 1012]
    points = [np.array([s[j] for j in core]) for s in a]
    fit = [align(p, points[1]) for p in points]

    def ions(rows, elem, n):
        return np.array([point(row) for row in rows if row.startswith("HETATM")
                         and row[17:20].strip() == elem and 1101 <= int(row[22:26]) <= 1100+n])

    sodium = ions(states[1], "NA", 3)
    potassium = fit[2](ions(states[2], "K", 2))
    mid = sodium.mean(0)
    # Positive X points toward tissue fluid, along the outward TM axes.
    x = direction(sum(direction(a[1][j]-a[1][i]) for i, j in
                      [(101, 122), (159, 129), (284, 311), (352, 335), (754, 780),
                       (822, 803), (856, 877), (937, 907), (951, 971), (1012, 991)]))
    z = direction(np.cross(x, sodium[1] - sodium[2]))
    view = np.array([x, np.cross(z, x), z]).T

    def encode(pts):
        return projection((pts - mid) @ view)

    chains = []
    for code in "ABC":
        structs = [pdb(rows, code)[0] for rows in states]
        helices = pdb(states[1], code)[1]
        common = sorted(set.intersection(*(set(s) for s in structs)))
        paths = [register(np.array([s[j] for j in common])) for register, s in zip(fit, structs)]
        cuts = [0] + [i for i in range(1, len(common)) if common[i] != common[i-1]+1 or
                      any(np.linalg.norm(p[i] - p[i-1]) > 5 for p in paths)] + [len(common)]
        for lo, hi in zip(cuts, cuts[1:]):
            if hi - lo < 2:
                continue
            start = common[lo]
            chains.append({"chain": code, "trace": [encode(p[lo:hi]) for p in paths],
                           "helices": [[max(0, i-start), min(hi-lo-1, j-start)] for i, j in helices
                                       if i < common[hi-1] and j > start]})
    atp = {r[12:16].strip(): point(r) for r in states[1]
           if r.startswith("HETATM") and r[17:20] == "AGS"}
    return {"pump": chains, "sodium": encode(sodium), "potassium": encode(potassium),
            "phosphate": encode(np.array([atp[k] for k in ["PA", "PB", "PG"]])),
            "binding": encode(np.array([atp[k] for k in ["C4'", "C1'", "N9", "C6", "N3", "C8"]]))}


if __name__ == "__main__":
    print(json.dumps({"channel": channel(), **pump()}, separators=(",", ":")))

