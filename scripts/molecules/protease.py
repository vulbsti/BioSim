"""Display the human trypsin fold with a short illustrative food chain.

python3 scripts/molecules/protease.py [cached-PDB-directory] > app/body/trypsin.json

1TRN chain A is the enzyme reference. The backbone of a bound inhibitor
in 2RA3 orients a sketch of the substrate. The inhibitor itself is omitted.
"""
import json
import numpy as np
from iron import source, point, pieces, pdb, direction, xyz, projection


def coordinates():
    human = source("1TRN")
    enzyme, helices = pdb(human, "A")
    template = source("2RA3")
    complexed, _ = pdb(template, "A")
    match = sorted(set(enzyme).intersection(complexed))
    a, b = [np.array([chain[i] for i in match]) for chain in [complexed, enzyme]]
    u, _, v = np.linalg.svd((a - a.mean(0)).T @ (b - b.mean(0)))
    rotation = u @ v
    assert np.linalg.det(rotation) > .99

    def fit(p):
        return (p - a.mean(0)) @ rotation + b.mean(0)

    def atoms(rows, chain):
        return {(int(r[22:26]), r[12:16].strip()): point(r)
                for r in rows if r.startswith("ATOM  ") and r[16] in " A" and r[21] == chain}

    template_atoms = atoms(template, "C")
    food = np.array([[fit(template_atoms[i, s]) for s in ("N", "CA", "C", "O")] for i in range(13, 18)])
    origin = (food[2, 2] + food[3, 0]) / 2
    assert np.linalg.norm(origin - enzyme[195]) < 6
    lysine = np.array([fit(template_atoms[15, s]) for s in ("CA", "CB", "CG", "CD", "CE", "NZ")])
    side = direction(food[4, 1] - food[0, 1])
    front = direction(origin - xyz(enzyme).mean(0))
    up = direction(np.cross(front, side))
    view = np.array([side, up, np.cross(side, up)]).T
    selected = atoms(human, "A")
    trio = [np.array([selected[i, atom] for atom in names.split()])
            for i, names in [(57, "CA CB CG ND1 CE1 NE2 CD2"), (102, "CA CB CG OD1 OD2"), (195, "CA CB OG")]]
    return {
        "enzyme": pieces(enzyme, helices, origin, view),
        "active": [projection((s - origin) @ view) for s in trio],
        "backbone": projection((food - origin) @ view),
        "lysine": projection((lysine - origin) @ view)
    }


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))

