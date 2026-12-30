"""Grow illustrative branches inside a closed reference organ surface."""

import sys

import numpy as np
from scipy.spatial import cKDTree


def distance(v):
    return np.linalg.norm(v, axis=-1)


def unit(v):
    return v / max(1e-8, distance(v))


def inside(v, tri, step=2.5):
    # Voxelize by counting surface crossings along z, then retain a
    # few mm of tissue between the fine branches and the outer surface.
    origin = v.min(0) - step * 1.17
    shape = np.ceil((v.max(0) - origin) / step).astype(int) + 2
    lower = (v[tri].min(axis=1) - origin) / step
    upper = (v[tri].max(axis=1) - origin) / step
    grid = np.zeros(shape, dtype=np.uint8)
    for i in range(shape[0]):
        ids = np.flatnonzero((lower[:, 0] < i) & (upper[:, 0] >= i))
        if not len(ids):
            continue
        start = np.ceil(lower[ids, 1]).astype(int)
        count = np.floor(upper[ids, 1]).astype(int) - start + 1
        j = np.arange(count.sum()) + np.repeat(start - count.cumsum() + count, count)
        p = v[tri[np.repeat(ids, count)]]
        a, b, c = p[:, 0], p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]
        dx = origin[0] + i * step - a[:, 0]
        dy = origin[1] + j * step - a[:, 1]
        det = b[:, 0] * c[:, 1] - b[:, 1] * c[:, 0]
        good = np.abs(det) > 1e-9
        det[~good] = 1.0
        u = (dx * c[:, 1] - dy * c[:, 0]) / det
        w = (b[:, 0] * dy - b[:, 1] * dx) / det
        valid = good & (u >= 0) & (w >= 0) & (u + w < 1)
        k = np.ceil((a[:, 2] + b[:, 2] * u + c[:, 2] * w - origin[2]) / step).astype(
            int
        )
        np.add.at(grid[i], (j[valid], k[valid]), 1)
    grid = grid.cumsum(axis=2) % 2
    # Reject open rows. Check trunk and midpoint samples against the interior.
    grid[grid[:, :, -1] > 0] = 0
    from scipy.ndimage import distance_transform_edt

    mask = distance_transform_edt(grid)
    points = np.argwhere(mask >= 1.8) * step + origin
    d = cKDTree(points)
    return points, d


def build(key, tree, seeds, roots, packed, radius, reach=51.0, occupied=None, tolerance=2.38):

    def within(p):
        return tree.query(p)[0] < tolerance

    starts = []
    for i, start, direction in roots[key]:
        if not within(start):
            continue
        if any(distance(start - s) < 6 for _, s, _ in starts):
            continue
        starts.append((i, start, direction))
    if not starts:
        return
    weights = []
    for i, x, a in starts:
        ds = seeds - x
        dist = distance(ds)
        weights.append(dist + np.maximum(0.0, 0.12 * dist - ds @ a) * 3.4)
    weights = np.array(weights)
    cells = weights.argmin(axis=0)
    used = 0
    for m, (i, x, a) in enumerate(starts):
        cloud = seeds[(cells == m) & (weights[m] < reach) & (distance(seeds - x) > 5)]
        put = []

        def grow(pos, vec, q, r, level, parent):
            if not len(q):
                return
            delta = q.mean(0) - pos
            t = distance(delta)
            if t < 2.4:
                return
            length = np.clip(
                t * (0.52 if len(q) > 2 and level < 4 else 0.91), 3.0, 13.0
            )
            direction = unit(unit(delta) + vec * 0.36)
            if direction @ vec < -0.25:
                return
            to = pos + length * direction
            if not within(to) or not within((pos + to) / 2):
                return
            if occupied is not None:
                samples = np.linspace(pos, to, 13)
                if occupied.query(samples)[0].min() < r + 1.35:
                    return
                if tree.query(samples)[0].max() > tolerance:
                    return
            idx = len(put)
            put.append([parent, *np.rint(to * 10).astype(int).tolist(), round(100 * r)])
            if level >= 4 or len(q) == 1:
                return
            spread = q - q.mean(0)
            plane = spread - (spread @ direction)[:, None] * direction
            split = np.linalg.eigh(plane.T @ plane)[1][:, -1]
            mask = spread @ split > 0
            for child in [q[mask], q[~mask]]:
                if len(child):
                    grow(
                        to,
                        direction,
                        child,
                        r * (0.64 + 0.31 * len(child) / len(q)),
                        level + 1,
                        idx,
                    )

        grow(x, a, cloud, radius, 0, -1)
        if put:
            used += 1
            packed[i].append([np.rint(x * 10).astype(int).tolist(), put])
    print(key, len(starts), used, len(seeds), file=sys.stderr)
