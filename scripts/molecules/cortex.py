"""Prepare a small, shaded surface for the muscle cell's cortical filaments.

Download https://files.rcsb.org/download/8DNH.pdb
uv run scripts/molecules/cortex.py 8DNH.pdb > app/body/actinSurface.json
"""
# /// script
# dependencies = [
#   "numpy==2.5.5", "scipy==1.18.1", "scikit-image==0.26.0", "fast-simplification==0.2.0"
# ]
# ///

from hashlib import sha256
import json
from pathlib import Path
import sys

import fast_simplification
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes


def main(path):
    data = Path(path).read_bytes()
    assert sha256(data).hexdigest() == "81ef0ade512dc02ce9e0ae7b482087541ff7b53b580bb499255bc38484acd140"
    rows = [s for s in data.decode("ascii").splitlines() if s.startswith("ATOM  ")
            and s[16] in " A" and s[76:78].strip() != "H"]

    def coords(chain, backbone=False):
        return np.array([[float(s[j:j + 8]) for j in (30, 38, 46)] for s in rows
                         if s[21] == chain and (not backbone or s[12:16].strip() == "CA")])

    # Estimate where to draw the next copy using the alignment of B and C.
    a, b = coords("B", True), coords("C", True)
    u, _, vt = np.linalg.svd((a - a.mean(0)).T @ (b - b.mean(0)))
    rot = vt.T @ u.T
    assert np.linalg.det(rot) > 0
    offset = b.mean(0) - rot @ a.mean(0)
    axis = np.linalg.svd(rot - np.eye(3))[-1][-1]
    if offset @ axis < 0:
        axis *= -1
    rise = offset @ axis
    centre = np.linalg.lstsq(np.eye(3) - rot, offset - rise * axis, rcond=1e-6)[0]
    centre += axis * ((a.mean(0) - centre) @ axis)
    x = a.mean(0) - centre
    x /= np.linalg.norm(x)
    y = np.cross(axis, x)
    twist = np.arctan2(y @ rot @ x, x @ rot @ x)

    # Smoothed display envelope, not a reconstruction of the cryo-EM map.
    atoms = coords("B")
    origin = atoms.min(0) - 8
    ijk = np.round(atoms - origin).astype(int)
    field = np.zeros(tuple(ijk.max(0) + 10), dtype=np.float32)
    np.add.at(field, tuple(ijk.T), 1)
    vertices, faces, _, _ = marching_cubes(gaussian_filter(field, 1.91), .021,
                                           allow_degenerate=False)
    v, faces = fast_simplification.simplify(vertices.astype(float) + origin,
                                            faces[:, ::-1].copy(), target_count=700)
    d, _ = cKDTree(np.vstack([coords(k) for k in "ABCD"])).query(v, k=75)
    shadow = np.clip(.37 + .63 * (d.mean(1) - 4.7), .21, 1)
    p = (v - centre) @ np.stack([x, y, axis], 1)
    points = np.round(np.column_stack([10 * p, 100 * shadow])).astype(int)
    print(json.dumps(dict(twist=round(float(twist), 6), rise=round(float(rise / 10), 4),
                          p=points.ravel().tolist(), f=faces.ravel().tolist()), separators=(",", ":")))


if __name__ == "__main__":
    main(sys.argv[1])
