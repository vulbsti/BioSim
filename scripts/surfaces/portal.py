"""Illustrate small portal branches at registered liver vein endpoints.

uv run --python 3.12 --with scipy==1.15.3 --with numpy==2.2.6 scripts/surfaces/portal.py > app/body/portalTree.json

Keys are indices in vessel-graph.json. These extensions are for display
only. See public/ATTRIBUTION.md for reference geometry and licences.
"""

import gzip
import json
import struct
from collections import defaultdict
from pathlib import Path

import numpy as np

from branching import build, inside, unit

base = Path("public/models")


def liver():
    data = gzip.decompress((base / "surfaces/liver.bin.gz").read_bytes())
    tag, n, k = struct.unpack_from("<4sII", data)
    assert tag == b"BSF1"
    xyz = np.frombuffer(data, "<u2", n * 3, 12).reshape(3, n)
    pos = np.cumsum(xyz, axis=1).astype("<i2").T / 50 + [0, 1200, 0]
    idx = np.frombuffer(data, "<u2", k, 12 + n * 9)
    return pos, np.cumsum(idx).astype("<u2").reshape(-1, 3)


def ends(segments):
    # Same eligibility as hepaticBed.ts. A disconnected or inferred
    # link disqualifies all of its descendants.
    parents = {s["parent"] for s in segments}
    valid = []
    for i, s in enumerate(segments):
        p = s["parent"]
        valid.append(s["junction"] in ("contact", "source") and (p is None or valid[p]))
        if (
            valid[i]
            and s["circuit"] == "portal"
            and s["away"]
            and i not in parents
            and s["radiusMm"] <= 1.82
            and len(s["points"]) >= 6
        ):
            path = np.array(s["points"]).reshape(-1, 3) * 0.1
            yield i, path[-1], unit(path[-1] - path[-4:][0])


points, tree = inside(*liver())
rng = np.random.default_rng(807)
seeds = points[rng.choice(len(points), len(points) // 21, replace=False)]
segments = json.loads((base / "vessel-graph.json").read_text())["segments"]
packed = defaultdict(list)
build("portal", tree, seeds, {"portal": ends(segments)}, packed, 0.63, reach=30)
print(json.dumps(packed, separators=(",", ":"), sort_keys=True))
