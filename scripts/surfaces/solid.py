"""Rasterise a solid from triangle crossings and pack its boundary for packedSurface."""

import base64
import json
import sys
from pathlib import Path
import struct
import zlib

import numpy as np
from fast_simplification import simplify
from scipy import ndimage
from skimage.measure import marching_cubes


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


def encode(p, f):
    first, where, rev = np.unique(f.ravel(), return_index=True, return_inverse=True)
    order = np.argsort(where)
    xyz = np.rint(p[first[order]] * 100).astype("<i2")
    indices = np.argsort(order)[rev.ravel()].astype("<i2")
    delta = np.diff(np.concatenate((xyz.T.ravel(), indices)), prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(xyz)) + delta[::2] + delta[1::2]
    return base64.b64encode(zlib.compress(raw, 9)).decode()


def heart_grid(start, stop, step):
    """Voxel centres and a reader for BodyParts3D casts in local heart coordinates."""
    folder = Path("public/models")
    atlas = json.loads((folder / "atlas.json").read_text())
    parts = {p["id"]: p for p in atlas["parts"]}
    shape = np.ceil((stop-start) / step).astype(int)
    coords = np.ogrid[tuple(slice(0, n) for n in shape)]
    grid = [v * step + x for v, x in zip(coords, start)]

    def occupancy(number):
        p = parts["FJ"+str(number)]
        data = (folder / f"body-{p['chunk']}.bin").read_bytes()
        v = np.frombuffer(data, "<f4", 3*p["vertexCount"], p["positions"])
        v = v.reshape(-1, 3).astype(float) * 1000 - [20, 1332, 22]
        f = np.frombuffer(data, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
        ijk = (v - start) / step
        lo = np.floor(ijk.min(0)).astype(int) - 2
        hi = np.ceil(ijk.max(0)).astype(int) + 2
        assert np.all(lo >= 0) and np.all(hi < shape)
        out = np.zeros(shape, bool)
        out[tuple(map(slice, lo, hi))] = inside((ijk-lo)[f], hi-lo)
        return out

    return grid, occupancy


def boundary(space, start, step, triangles):
    """Keep one watertight shell and verify it after rounding for storage."""
    soft = ndimage.gaussian_filter(ndimage.binary_fill_holes(space).astype(np.float32), 1.85)
    labels, _ = ndimage.label(soft >= .5)
    main = np.argmax(np.bincount(labels.ravel())[1:])+1
    soft[(labels != 0) & (labels != main)] = 0
    soft[ndimage.binary_fill_holes(soft >= .5) & (soft < .5)] = 1
    p, f, _, _ = marching_cubes(soft, .5, allow_degenerate=False)
    p, f = simplify(p * step + start, f, target_count=triangles, agg=5)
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
    print("Closed surface in mm³", abs(volume), file=sys.stderr)
    return p, f
