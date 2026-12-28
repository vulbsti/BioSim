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
print(json.dumps(packed, separators=(",", ":"), sort_keys=True))
