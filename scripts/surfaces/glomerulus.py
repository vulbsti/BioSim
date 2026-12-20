"""Pack the CC BY 4.0 HRA glomerulus FTU v1.0 in its own display frame.

uv run --python 3.12 --with numpy==2.2.6 --with scipy==1.16.3 \
    --with fast-simplification==0.1.12 scripts/surfaces/glomerulus.py [glomerulus.glb]

See public/ATTRIBUTION.md for the source, authors and scope of this adaptation.
"""
import base64
from hashlib import sha256
import json
from pathlib import Path
import zlib
import struct
import sys
from urllib.request import urlopen

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

from nasal import pack


SOURCE = "https://cdn.humanatlas.io/digital-objects/3d-ftu/glomerulus/v1.0/assets/glomerulus.glb"
HASH = "2c0a6f005aad31991fa247dea4602b258e9f0416990596ff604b80045882f52e"


def make_atlas(data):
    if sha256(data).hexdigest() != HASH:
        raise ValueError("Expected the v1.0 GLB listed in ATTRIBUTION.md")
    size = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20:20+size])
    names = ["afferent_arteriole", "efferent_arteriole", "capillaries"]
    names += [f"podocyte_{i + 1}" for i in range(15)]
    assert [m["name"] for m in gl["meshes"]] == names

    def attr(k):
        a = gl["accessors"][k]
        b = gl["bufferViews"][a["bufferView"]]
        dtype = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]
        start = 28 + size + b.get("byteOffset", 0) + a.get("byteOffset", 0)
        count = a["count"] * (1 if a["type"] == "SCALAR" else 3)
        return np.frombuffer(data, dtype, count=count, offset=start).reshape(-1, 3)

    cells = []

    def surface(i, limit):
        p = gl["meshes"][i]["primitives"][0]
        positions = attr(p["attributes"]["POSITION"]).astype(np.float64)*1000
        v, ids = np.unique(np.round(positions, 5), axis=0, return_inverse=True)
        if i >= 3:
            cells.append(v)
        f = ids.ravel()[attr(p["indices"])]
        f = f[np.all(f != np.roll(f, 1, axis=1), axis=1)]
        return fast_simplification.simplify(v, f.astype(np.int32), target_count=limit)

    atlas = {"inlet": pack(*surface(0, 5500)), "exit": pack(*surface(1, 5000))}
    atlas["cells"] = [pack(*surface(i, 4000)) for i in range(3, len(names))]
    v, f = surface(2, 78000)
    atlas["bed"] = pack(v, f)

    # Use pack()'s exact vertex order. The source names the bed as a whole.
    # These neighbourhoods record proximity to the original cell surfaces,
    # never connectivity, individual capillary boundaries or filtration rate.
    points = np.unique(np.rint(v[f].reshape(-1, 3)*100), axis=0) / 100
    labels = np.repeat(np.arange(1, len(cells)+1), [len(c) for c in cells])
    dist, match = cKDTree(np.concatenate(cells)).query(points)
    assert set(labels[match]) == set(range(1, len(cells)+1))
    near = np.column_stack([labels[match], np.minimum(255, np.rint(dist*25))])
    atlas["adjacent"] = base64.b64encode(zlib.compress(near.astype("u1").tobytes(), 9)).decode()
    return atlas


if __name__ == "__main__":
    if len(sys.argv) > 1:
        original = Path(sys.argv[1]).read_bytes()
    else:
        with urlopen(SOURCE, timeout=90) as res:
            original = res.read()
    out = Path("app/body/glomerulusAtlas.json")
    out.write_text(json.dumps(make_atlas(original), separators=(",", ":")) + "\n")
