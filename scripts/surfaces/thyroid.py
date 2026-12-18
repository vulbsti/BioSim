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

import base64
import json
import struct
import sys
import zlib
from pathlib import Path

import numpy as np
from fast_simplification import simplify
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes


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


def inside(triangles, shape):
    # The source includes shared partitions and open seams. Accumulate
    # signed crossings from each side so opposing internal faces cancel.
    votes = np.zeros(shape, np.uint8)
    for k in range(3):
        target = np.moveaxis(votes, k, 2)
        hits = np.zeros(target.shape, np.int16)
        for a, b, c in triangles[:, :, [i for i in range(3) if i != k] + [k]]:
            u, v = b - a, c - a
            det = u[0] * v[1] - v[0] * u[1]
            if abs(det) < 1e-10:
                continue
            lo = np.ceil(np.minimum(np.minimum(a, b), c)).astype(int)
            hi = np.floor(np.maximum(np.maximum(a, b), c)).astype(int)
            if np.any(lo[:2] > hi[:2]):
                continue
            x, y = np.mgrid[lo[0]:hi[0]+1, lo[1]:hi[1]+1]
            s = ((x-a[0])*v[1] - (y-a[1])*v[0]) / det
            t = ((y-a[1])*u[0] - (x-a[0])*u[1]) / det
            good = (s >= 0) & (t >= 0) & (s+t <= 1)
            z = np.ceil(a[2]+u[2]*s[good]+v[2]*t[good]).astype(int)
            hits[x[good], y[good], z] += 1 if det > 0 else -1
        n = np.cumsum(hits, axis=2, dtype=np.int16)
        target += n != 0
        target += n != n[:, :, -1:]
    return votes >= 4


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


def encode(p, f):
    first, where, rev = np.unique(f.ravel(), return_index=True, return_inverse=True)
    order = np.argsort(where)
    xyz = np.rint(p[first[order]] * 100).astype("<i2")
    indices = np.argsort(order)[rev.ravel()].astype("<i2")
    delta = np.diff(np.concatenate((xyz.T.ravel(), indices)), prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(xyz)) + delta[::2] + delta[1::2]
    return base64.b64encode(zlib.compress(raw, 9)).decode()


if __name__ == "__main__":
    print(json.dumps({"gland": encode(*surface())}))
