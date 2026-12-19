"""Rasterise a solid from triangle crossings and pack its boundary for packedSurface."""

import base64
import struct
import zlib

import numpy as np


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
