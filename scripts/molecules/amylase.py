"""Human alpha-amylases and an illustrative five-ring chain for BioSim.

python3 scripts/molecules/amylase.py [cached-PDB-directory] > app/body/amylases.json
The five ring centers follow an inhibitor. These are not bound starch data.
"""
import json
import numpy as np
from iron import source, point, pieces, pdb, xyz, direction, projection


def align(a, b):
    u, _, vt = np.linalg.svd((a - a.mean(0)).T @ (b - b.mean(0)))
    r = u @ vt
    assert np.linalg.det(r) > .99
    return lambda p: (p - a.mean(0)) @ r + b.mean(0)


def coordinates():
    mouth, pancreas = source("1SMD"), source("1B2Y")
    sal, hs = pdb(mouth, "A")
    pan, hp = pdb(pancreas, "A")
    overlap = sorted(set(sal).intersection(pan))
    register = align(*[np.array([q[i] for i in overlap]) for q in (sal, pan)])
    sal = {i: register(v) for i, v in sal.items()}

    # Pseudo-pentasaccharide in 1B2Y. Use the pose along the groove but
    # replace each ring with a copy of glucopyranose from B3. In particular
    # the nitrogen in the inhibitor is not part of an alpha-1,4 link.
    ligand = {(int(r[22:26]), r[12:16].strip()): point(r) for r in pancreas
              if r.startswith("HETATM") and r[21] == "B"}
    names = "C1 C2 C3 C4 C5 O5".split()
    runs = [(4, names), (3, names), (2, "C1B C2B C3B C4A C5B C7B".split()),
            (2, names), (1, names)]
    rings = [np.array([ligand[i, s] for s in atoms]) for i, atoms in runs]
    ref = rings[1]
    unit = np.vstack([ref, [ligand[3, key] for key in ("O4", "C6")]])
    units = [align(ref, ring)(unit) for ring in rings]
    hinge = (units[2][0] + units[3][6]) / 2
    x = direction(units[-1][:6].mean(0) - units[0][:6].mean(0))
    out = direction(hinge - xyz(pan).mean(0))
    up = direction(np.cross(out, x))
    front = np.cross(x, up)
    axes = np.array([x, up, front]).T

    def acids(rows, transform):
        return [projection(np.array([(transform(point(r)) - hinge) @ axes
                                      for r in rows if r.startswith("ATOM  ")
                                      and r[21] == "A" and int(r[22:26]) == i
                                      and r[12:16].strip() in ("CA", "CB", "CG", "CD", "OD1", "OD2", "OE1", "OE2")]))
                for i in (197, 233, 300)]

    return {
        "mouth": pieces(sal, hs, hinge, axes),
        "pancreas": pieces(pan, hp, hinge, axes),
        "salivary": acids(mouth, register),
        "pancreatic": acids(pancreas, lambda p: p),
        "sugar": projection((np.array(units) - hinge) @ axes),
    }


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
