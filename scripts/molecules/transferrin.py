"""Soluble transferrin receptor with two N-lobe-loaded transferrins.

python3 scripts/molecules/transferrin.py [cached-PDB-directory] > app/body/transferrin.json
This display orientation faces the bound sites towards the camera.
"""
import json
import numpy as np
from iron import direction, pdb, pieces, point, projection, source, xyz


def complex_coordinates():
    lines = source("3S9L")
    parts = [pdb(lines, name) for name in "ABCD"]
    a, b = [xyz(c) for c, _ in parts[:2]]
    ions = np.array([point(r) for r in lines if r.startswith("HETATM")
                     and r[12:16].strip() == "FE" and r[21] in "CD"])
    assert ions.shape == (2, 3)
    # Approximate the normal using the soluble dimer's two-fold symmetry.
    origin = (a[0] + b[0]) / 2
    out = direction((a.mean(0) + b.mean(0)) / 2 - origin)
    across = direction(ions[0] - ions[1])
    front = direction(np.cross(across, out))
    axes = np.array([across, np.cross(front, across), front]).T
    return {
        "chains": [pieces(c, h, origin, axes) for c, h in parts],
        "fe": projection((ions - origin) @ axes),
    }


if __name__ == "__main__":
    print(json.dumps(complex_coordinates(), separators=(",", ":")))
