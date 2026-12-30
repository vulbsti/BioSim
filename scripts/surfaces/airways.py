"""Generate illustrative small bronchi or paired blood vessels within the packaged reference lobes.

uv run --python 3.12 --with scipy==1.15.3 --with numpy==2.2.6 scripts/surfaces/airways.py > app/body/airwayTree.json
Add --infill to regenerate app/body/airwayInfill.json after the first pass.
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

from branching import build, distance, inside, unit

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


def fill_missing(group, points, tree, seeds, packed):
    # Atlas tips can lie outside the separately fitted lobe or end too
    # close to a fissure. Start on the distal wall that still has room,
    # never on an isolated point projected into the lobe.
    for name, pieces in group.items():
        if any(key in packed for key, _ in pieces):
            continue
        side = np.sign(pieces[0][1][:, 0].mean())
        origin = [42, 1346, -20] if side > 0 else [-31, 1347, -16]
        starts = []
        candidates = []
        for n, vertices in pieces:
            reach = distance(vertices - origin)
            way = vertices[reach.argmax()]
            for j in np.flatnonzero((reach > 25) & (tree.query(vertices)[0] < 1.95)):
                candidates.append((reach[j], n, vertices[j], way))
        for depth, n, p, way in sorted(candidates, key=lambda s: -s[0]):
            if any(distance(p - x) < 15 for _, x, _ in starts):
                continue
            # Aim along the branch toward the portion of tissue beyond
            # the wall. Bend inward next to the boundary of the lobe.
            direction = unit(unit(way - p) + unit(p - origin))
            near = points[tree.query_ball_point(p, 22)]
            ahead = near[(near - p) @ direction > 4]
            if len(ahead) > 18:
                starts.append((n, p, unit(ahead.mean(0) - p)))
            if len(starts) == 2:
                break
        # Restrict new growth to gaps between existing trees in the
        # same lobe. Keep the original branches and their tips intact.
        neighbours = []
        for other, sources in group.items():
            if other == name:
                continue
            for source, vertices in sources:
                neighbours.append(vertices)
                for base, chain in packed.get(source, []):
                    nodes = np.array([item[1:4] for item in chain] + [base]) * 0.1
                    parent = nodes[[item[0] for item in chain]]
                    neighbours.append(np.linspace(parent, nodes[:-1], 9).reshape((-1, 3)))
        build(
            name, tree, seeds, {name: starts}, packed, 0.94,
            reach=24, occupied=cKDTree(np.vstack(neighbours)),
        )


def fill_gaps(group, points, tree, packed, extra):
    # Find the parts of each lobe far from the first pass. Retain the
    # original ends in their original order for shared patch numbers.
    side = np.sign(points[:, 0].mean())
    hilum = [42, 1346, -20] if side > 0 else [-31, 1347, -16]
    tips, branches, candidates = [], [], []
    walls = []
    for pieces in group.values():
        for n, vertices in pieces:
            for base, chain in packed.get(n, []):
                paths = np.array([item[1:4] for item in chain] + [base]) * 0.1
                parents = [item[0] for item in chain]
                branches.append(np.linspace(paths[parents], paths[:-1], 9).reshape((-1, 3)))
                tips.extend(p for i, p in enumerate(paths[:-1]) if i not in parents)
            walls.append(vertices)
            ok = (tree.query(vertices)[0] < 1.15) & (distance(vertices - hilum) > 24)
            candidates.extend((n, v) for v in vertices[ok])

    gap = cKDTree(tips).query(points)[0]
    tissue = points[(gap > 13) & (distance(points - hilum) > 42)]
    seeds = tissue[rng.choice(len(tissue), len(tissue) // 280, replace=False)]
    neighbours = cKDTree(np.vstack(branches))
    trunk = cKDTree(np.vstack(walls))
    clearance = neighbours.query([v for _, v in candidates])[0]
    viable = [item for item, d in zip(candidates, clearance) if d > 4]
    wall = np.array([v for _, v in viable])
    # Start on a real surface, then check the outward path through
    # the lobe before dividing the available tissue between roots.
    starts = []
    for goal in seeds:
        order = np.argsort(distance(wall - goal))
        for j in order[:120:4]:
            n, p = viable[j]
            if distance(goal - p) < 6:
                break
            aim = unit(goal - p)
            if aim @ unit(p - hilum) < -0.32:
                continue
            if tree.query(np.linspace(p, goal, 21))[0].max() > 1.28:
                continue
            if trunk.query(p + 3.5 * aim)[0] < 2.2:
                continue
            if not any(distance(p - x) < 11 for _, x, _ in starts):
                starts.append((n, p, aim))
            break
    # A neighbouring segment may be a much closer match to the source
    # anatomy. Avoid borrowing its space just because its tip is outside
    # the independently fitted lobe.
    regions = [cKDTree(np.vstack([v for _, v in pieces])) for pieces in group.values()]
    owner = np.array([region.query(seeds)[0] for region in regions]).argmin(0)
    for index, pieces in enumerate(group.values()):
        n = pieces[0][0]
        members = {part for part, _ in pieces}
        roots = [s for s in starts if s[0] in members]
        if not roots:
            continue
        cloud = seeds[owner == index]
        build(
            n, tree, cloud, {n: roots}, extra, 0.92, reach=59,
            occupied=neighbours, tolerance=1.28,
        )


vessels = "--vessels" in sys.argv
if vessels and "--infill" in sys.argv:
    sys.exit("Choose --infill or --vessels, one at a time.")
groups = defaultdict(lambda: defaultdict(list))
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
    key = lobe(p["name"].lower())
    groups[key][p["name"]].append((n, v))
    roots[key].extend(terminals(n, v))


if "--infill" in sys.argv:
    original = json.loads(Path("app/body/airwayTree.json").read_text())
    packed = {int(k): v for k, v in original.items()}
    extra = defaultdict(list)
    for key, group in groups.items():
        shell = next(p for p in lobes["parts"] if p["id"].endswith(key))
        # Halve the grid spacing to retain thin parts of the basal lobes.
        points, tree = inside(*mesh(shell, lobes), step=1.25)
        fill_gaps(group, points, tree, packed, extra)
    print(json.dumps(extra, separators=(",", ":"), sort_keys=True))
    sys.exit()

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
            build(path, tree, seeds, roots, packed, 0.95)
    else:
        build(key, tree, seeds, roots, packed, 1.06)
        fill_missing(groups[key], points, tree, seeds, packed)
print(json.dumps(packed, separators=(",", ":"), sort_keys=True))
