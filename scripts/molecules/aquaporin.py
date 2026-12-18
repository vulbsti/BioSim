"""Coordinates for the four water pores in an AQP2 tetramer.

python3 scripts/molecules/aquaporin.py [cached-PDB-directory] > app/body/aquaporin.json
Requires numpy. Coordinates in tenths of an angstrom. Only the backbone
and named groups are observed. The illustration adds a path for water.
"""
import json
import numpy as np
from iron import source, pdb, point, xyz, pieces, direction, projection


def aquaporin():
    rows = source("4NEF")
    units = [pdb(rows, chain) for chain in "ABCD"]
    # The membrane normal is perpendicular to the four subunit centres.
    # Use the selectivity filter to distinguish the side facing the lumen.
    centers = np.array([xyz(p).mean(0) for p, _ in units])
    mid = centers.mean(0)
    axis = np.linalg.svd(centers - mid)[2][-1]
    out = np.mean([(p[48] + p[181] + p[172] + p[187]) / 4 - (p[68] + p[184]) / 2
                   for p, _ in units], 0)
    y = axis * np.sign(axis @ out)
    x = direction(np.cross(y, centers[0] - mid))
    view = np.array([x, y, np.cross(x, y)]).T
    result = []
    for chain, (sites, helices) in zip("ABCD", units):
        # Selected side chains and carbonyls facing each pore.
        atoms = {(int(r[22:26]), r[12:16].strip()): point(r)
                 for r in rows if r.startswith("ATOM  ") and r[21] == chain and r[16] in " A"}
        amino = [atoms[(k, "ND2")] for k in (68, 184)]
        ring = [atoms[k] for k in ((48, "CZ"), (172, "CE1"), (181, "O"), (187, "NH2"))]
        def local(p):
            return projection((p - mid) @ view)
        result.append({
            "body": pieces(sites, helices, mid, view),
            "npa": [local(p) for p in amino],
            "filter": [local(p) for p in ring],
            "anchors": [local(sites[k]) for k in (68, 184, 48, 172, 181, 187)]
        })
    return result


if __name__ == "__main__":
    print(json.dumps(aquaporin(), separators=(",", ":")))
