# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.2.6", "scipy==1.16.3", "scikit-image==0.25.2", "fast-simplification==0.1.12"]
# ///
"""A watertight thyroid for the moving bilateral section.

From the root run
uv run --python 3.12 scripts/surfaces/thyroid.py > app/body/thyroidShell.json

BodyParts3D 4.3 FJ3670-3672. See public/ATTRIBUTION.md. The unmodified
region view retains the original individual parts. Coordinates in mm.
"""

import json
import sys
from pathlib import Path

import numpy as np
from fast_simplification import simplify
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

from solid import encode, inside


def read_parts():
    base = Path("public/models")
    parts = json.loads((base / "expansion.json").read_text())["parts"]
    data = (base / "expansion-4.3.bin").read_bytes()
    for part in parts:
        if part["id"] not in {"FJ3670", "FJ3671", "FJ3672"}:
            continue
        p = np.frombuffer(data, "<f4", 3 * part["vertexCount"], part["positions"])
        f = np.frombuffer(data, "<u4", part["indexCount"], part["indices"])
        yield p.reshape(-1, 3) * 1000 - [-0.65, 1473, 0], f.reshape(-1, 3)


def surface():
    parts = list(read_parts())
    original = np.vstack([p for p, f in parts])
    triangles = np.vstack([p[f] for p, f in parts])
    step = .19
    start = original.min(0) - 1.51
    grid = (triangles - start) / step
    occupied = inside(grid, np.ceil(grid.max((0, 1)) + 9).astype(int))
    filled = ndimage.binary_fill_holes(ndimage.binary_closing(occupied, iterations=2))
    labels, count = ndimage.label(filled)
    largest = np.argmax(np.bincount(labels.ravel())[1:]) + 1
    boundary = ndimage.gaussian_filter((labels == largest).astype(np.float32), 1.32)
    p, f, _, _ = marching_cubes(boundary, .5, allow_degenerate=False)
    p, f = simplify(p * step + start, f, target_count=13400, agg=5)
    p, remap = np.unique(np.round(p, 2), axis=0, return_inverse=True)
    f = remap[f]
    f = f[(np.diff(np.sort(f, axis=1), axis=1) > 0).all(axis=1)]
    volume = np.linalg.det(p[f]).sum() / 6
    if volume < 0:
        f = f[:, ::-1]
    edges = np.sort(np.vstack([f[:, [0,1]], f[:, [1,2]], f[:, [2,0]]]), axis=1)
    _, counts = np.unique(edges, axis=0, return_counts=True)
    assert np.all(counts == 2)
    assert len(p) - len(counts) + len(f) == 2
    assert len(np.unique(p, axis=0)) == len(p)
    assert np.all(np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]], p[f[:,2]]-p[f[:,0]]),axis=1) > 0)
    nearest = cKDTree(p).query(original)[0]
    print("Source vertex distance to nearest rebuilt vertex in mm (median, p95, max)",
          np.percentile(nearest, [50,95,100]), file=sys.stderr)
    print("Signed triangle volume before and absolute volume after reconstruction in mm³",
          np.linalg.det(triangles).sum() / 6, abs(volume), file=sys.stderr)
    return p, f


if __name__ == "__main__":
    print(json.dumps({"gland": encode(*surface())}))
