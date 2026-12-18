"""Generate illustrative small bronchi or paired blood vessels within the packaged reference lobes.

uv run --python 3.12 --with scipy==1.15.3 --with numpy==2.2.6 scripts/surfaces/airways.py > app/body/airwayTree.json
Add --vessels to the script arguments to emit app/body/pulmonaryTree.json instead.

The two atlas versions are co-located approximately. Preserve their original
surfaces. Output extends the segmented trees for display only. See
public/ATTRIBUTION.md for sources, licences and limitations.
"""

import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

base = Path("public/models")
atlas = json.loads((base / "atlas.json").read_text())
lobes = json.loads((base / "lung-surfaces.json").read_text())
rng = np.random.default_rng(322)
files = {}


def mesh(part, manifest):
    path = manifest["chunks"][part["chunk"]]["url"].split("/")[-1]
    if path not in files:
        files[path] = (base / path).read_bytes()
    blob = files[path]
    v = np.frombuffer(blob, "<f4", 3 * part["vertexCount"], part["positions"])
    faces = np.frombuffer(blob, "<u4", part["indexCount"], part["indices"])
    return v.reshape((-1, 3)).astype(float) * 1000, faces.reshape((-1, 3))


def distance(v):
    return np.linalg.norm(v, axis=-1)


def unit(v):
    return v / max(1e-8, distance(v))


def inside(v, tri):
    # Voxelize by counting surface crossings along z, then retain a
    # few mm of tissue between the fine branches and the pleura.
    step = 2.5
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
    # Reject open rows. Check trunk and midpoint samples in this lobe.
    grid[grid[:, :, -1] > 0] = 0
    from scipy.ndimage import distance_transform_edt

    mask = distance_transform_edt(grid)
    points = np.argwhere(mask >= 1.8) * step + origin
    d = cKDTree(points)
    return points, d


def lobe(name):
    if "lingular" in name:
        return "7370"
    if "basal" in name or "superior" in name:
        return "7371" if "left" in name else "7337"
    if "left" in name:
        return "7370"
    return "7333" if "right" in name else "7383"


def terminals(key, v):
    # Find local outward maxima, then step back into the branch before
    # attaching a new tip. Limit the candidates near other atlas segments.
    side = 1 if v[:, 0].mean() > 0 else -1
    hilum = [42, 1346, -20] if side > 0 else [-31, 1347, -16]
    dist = distance(v - hilum)
    tree = cKDTree(v)
    for i in np.argsort(-dist):
        if dist[i] < 24:
            break
        if max(dist[tree.query_ball_point(v[i], 8)]) > dist[i]:
            continue
        root = v[tree.query_ball_point(v[i], 4.4)].mean(0)
        way = v[tree.query_ball_point(v[i], 11.0)].mean(0)
        if distance(root - way) < 1.4:
            continue
        yield key, root, unit(root - way)


vessels = "--vessels" in sys.argv
roots = defaultdict(list)
for p in atlas["parts"]:
    if not p["id"].startswith("FJ") or not p["id"][2:].isdigit():
        continue
    n = int(p["id"][2:])
    if vessels:
        if 2881 <= n <= 3070:
            v, _ = mesh(p, atlas)
            roots["v" if 2925 <= n <= 2965 or n >= 3020 else "a"].extend(terminals(n, v))
        continue
    if not (2441 <= n <= 2538 and n != 2450 or n == 2540):
        continue
    v, _ = mesh(p, atlas)
    roots[lobe(p["name"].lower())].extend(terminals(n, v))


def build(key, points, tree, seeds):

    def inside_lobe(p):
        return tree.query(p)[0] < 2.38

    starts = []
    for i, start, direction in roots[key]:
        if not inside_lobe(start):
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
        cloud = seeds[(cells == m) & (weights[m] < 51) & (distance(seeds - x) > 5)]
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
            if not inside_lobe(to) or not inside_lobe((pos + to) / 2):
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

        grow(x, a, cloud, 0.95 if vessels else 1.06, 0, -1)
        if put:
            used += 1
            packed[i].append([np.rint(x * 10).astype(int).tolist(), put])
    print(key, len(starts), used, len(seeds), file=sys.stderr)


packed = defaultdict(list)
for key in sorted(["7370", "7371", "7337", "7333", "7383"] if vessels else roots):
    part = next(p for p in lobes["parts"] if p["id"].endswith(key))
    points, tree = inside(*mesh(part, lobes))
    seeds = points[rng.choice(len(points), max(32, len(points) // 43), replace=False)]
    if vessels:
        # Use the same tissue cloud for arterial and venous trees.
        # The coarse lung surfaces assign tips by containment. This leaves
        # the unsampled capillary gap rather than connecting a vein
        # directly to an artery.
        for path in ["a", "v"]:
            build(path, points, tree, seeds)
    else:
        build(key, points, tree, seeds)
print(json.dumps(packed, separators=(",", ":"), sort_keys=True))
