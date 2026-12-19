"""Make a smoothed teaching surface from the two globin chains of 2DN1.

Download the same public wwPDB file as hemoglobin.py, then from the repo root
uv run scripts/molecules/hemoglobin_surface.py /tmp/2DN1.pdb > app/body/hemoglobinSurface.json
"""
# /// script
# dependencies = [
#   "numpy==2.5.5", "scipy==1.18.1", "scikit-image==0.26.0", "fast-simplification==0.2.0"
# ]
# ///

import json
from pathlib import Path
import sys
import fast_simplification
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes


def reduce_surface(atoms, neighbors):
    # One scalar field per chain. All resolved heavy atoms contribute
    # equally. This illustration is neither a solvent surface nor density
    # from the diffraction experiment. Leave the hemes and O2 separate.
    step = 0.56
    low = atoms.min(axis=0) - 6
    cell = np.round((atoms - low) / step).astype(int)
    field = np.zeros(tuple(cell.max(axis=0) + 12), dtype=np.float32)
    np.add.at(field, tuple(cell.T), 1)
    blurred = gaussian_filter(field, 1.17 / step)
    v, f, _, _ = marching_cubes(blurred, 0.00336, allow_degenerate=False)
    # The default winding is inward for the density convention here.
    v, f = fast_simplification.simplify(
        v.astype(float) * step + low, f[:, ::-1].copy(), target_count=3000
    )
    # A soft shadow where protein surrounds a groove or touches a neighbor.
    d, _ = neighbors.query(v, k=64)
    shadow = np.clip((d.mean(axis=1) - 4.05) * .46 + .27, .31, 1.)
    vertices = np.round(np.column_stack((10*v, 100*shadow))).astype(int)
    print(len(atoms), 'atoms,', len(vertices), 'vertices,', len(f), 'faces', file=sys.stderr)
    return dict(p=vertices.ravel().tolist(), f=f.ravel().tolist())


def main(path):
    lines = Path(path).read_text(encoding="ascii").splitlines()
    assert lines[0][62:66] == "2DN1"
    xyz = lambda row: [float(row[i:i + 8]) for i in (30, 38, 46)]
    rows = [r for r in lines if r.startswith("ATOM  ") and r[16] in " A" and r[76:78].strip() != "H"]
    atoms = [np.array([xyz(r) for r in rows if r[21] == chain]) for chain in "AB"]
    # Match the rotation about x=y, z=0 in hemoglobin.py. Body centers
    # this pair and its copy with the same alpha-carbon bounds at runtime.
    first = np.vstack(atoms)
    both = np.vstack((first, first[:, [1, 0, 2]] * [1, 1, -1]))
    tree = cKDTree(both)
    print(json.dumps([reduce_surface(a, tree) for a in atoms], separators=(",", ":")))


if __name__ == "__main__":
    main(sys.argv[1])
