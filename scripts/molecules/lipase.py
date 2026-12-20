"""Orient the lipase and colipase traces in 1LPB at the catalytic serine.

python3 scripts/molecules/lipase.py [cached-PDB-directory] > app/body/lipase.json

The inhibitor helps orient the view. It is omitted from the scene. Neither the
illustrated food molecule nor its motion comes from this crystal structure.
"""
import json
import numpy as np
from iron import DIGEST, direction, pdb, pieces, point, projection, source, xyz

DIGEST["1LPB"] = "87efc68b5eb2257cea8c107f21d3a4af5f2199da862d9d487124596c7a68e023"


def coordinates():
    rows = source("1LPB")
    enzyme, helices = pdb(rows, "B")
    cofactor, curls = pdb(rows, "A")
    atoms = {(int(r[22:26]), r[12:16].strip()): point(r)
             for r in rows if r.startswith("ATOM  ") and r[21] == "B" and r[16] in " A"}
    site = atoms[152, "OG"]
    guide = np.array([point(r) for r in rows if r.startswith("HETATM") and r[17:20] == "MUP"
                      and r[16] == "A" and r[12:16].strip() in ("C7", "C8", "C9", "C10")]).mean(0)
    support = xyz(cofactor).mean(0) - site
    outward = direction(guide - site)
    x = direction(support - np.dot(support, outward) * outward)
    y = direction(-outward + 1.48 * direction(np.cross(x, -outward)))
    view = np.array([x, y, np.cross(x, y)]).T
    active = [(152, "CA CB OG"), (176, "CA CB CG OD1 OD2"), (263, "CA CB CG ND1 CE1 NE2 CD2")]
    assert len(enzyme) == 448 and len(cofactor) == 85 and np.linalg.det(view) > .999
    return {"enzyme": pieces(enzyme, helices, site, view),
            "anchor": pieces(cofactor, curls, site, view),
            "active": [projection((np.array([atoms[i, a] for a in names.split()]) - site) @ view)
                       for i, names in active]}


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
