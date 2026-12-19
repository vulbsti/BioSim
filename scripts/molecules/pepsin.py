"""Reduce native human pepsin to a backbone illustration and two side chains.

python3 scripts/molecules/pepsin.py [cached-PDB-directory] > app/body/pepsin.json

The food chain, water and illustrative motion are separate from the structure.
"""
import json
import numpy as np
from iron import DIGEST, direction, pdb, pieces, point, projection, source, xyz

DIGEST["1PSN"] = "a541cef737685a91444c1a2ca37f3a1644f283135c8bfb38adac7af3c575da5a"


def coordinates():
    rows = source("1PSN")
    chain, helices = pdb(rows, "A")
    atoms = {(int(r[22:26]), r[12:16].strip()): point(r)
             for r in rows if r.startswith("ATOM  ") and r[21] == "A" and r[16] in " A"}
    pair = np.array([[atoms[i, s] for s in ("CA", "CB", "CG", "OD1", "OD2")] for i in (32, 215)])
    center = pair[:, 3:].mean(axis=(0, 1))
    # Look across the two lobes toward the cleft. Set the line through
    # the two carboxyl groups horizontal for clarity in the close-up.
    side = direction(pair[1, 2] - pair[0, 2])
    outward = center - xyz(chain).mean(0)
    vertical = direction(np.cross(outward, side))
    front = np.cross(side, vertical)
    view = np.array([side, vertical, front]).T
    assert len(chain) == 326 and np.linalg.det(view) > .999
    return {"enzyme": pieces(chain, helices, center, view),
            "pair": projection((pair - center) @ view)}


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
