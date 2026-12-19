# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.3.4"]
# ///
"""Run uv run scripts/pelvis.py to extract the licensed internal pelvic anatomy.

Browne and Schlehlein, HuBMAP HRA, United Female v1.10, CC BY 4.0.
See public/ATTRIBUTION.md. Keep one common frame across organs, no skin,
and no duplication of the body and fundus by the wall alternatives.
"""

import base64
import hashlib
import json
import struct
import urllib.request
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

URL = "https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/assets/3d-vh-f-united.glb"
NODES = (
    437, 438, 441, 442, 443, 444, 446, 447, 448, 449, 453, 454, 456, 457,
    459, 460, 462, 463, 465, 466, 469, 470, 472, 473, 475, 476, 478, 479,
    480, 481, 482, 485, 486, 487, 598, 707, 708, 709, 710, 736, 737, 739,
    740, 1007, 1008, 1011, 1012,
)
JSON_END = 939528
JSON_SHA = "452bfabd8a5b3481b792fc3d3e07f4ab6ab1fd315f5cbb9d2368e8b5c46c3d08"
MESH_SHA = "f84e86a523dfb80601907ebb211c630682cdd13ea018ddf96bc0f1bb4d9d074e"


def read(interval):
    start, end = interval
    request = urllib.request.Request(URL, headers={"Range": f"bytes={start}-{end-1}"})
    with urllib.request.urlopen(request, timeout=60) as stream:
        if stream.status != 206:
            raise ValueError("This download requires byte ranges")
        data = stream.read()
    if len(data) != end - start:
        raise ValueError("Incomplete geometry")
    return data


def packed(v, idx):
    if len(v) >= 65536 or idx.max() >= len(v):
        raise ValueError("Invalid source geometry")
    xyz = np.rint((v - [-13.0, 40.0, -50.0]) * 100).astype("<i2")
    values = np.concatenate((xyz.T.ravel(), idx.ravel().astype("<i2")))
    delta = np.diff(values, prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(v)) + delta[::2] + delta[1::2]
    return base64.b64encode(zlib.compress(raw, 9)).decode()


def build(indices=NODES, expected=MESH_SHA):
    header = read((20, JSON_END))
    if hashlib.sha256(header).hexdigest() != JSON_SHA:
        raise ValueError("Unexpected GLB directory")
    atlas = json.loads(header)

    def layout(index):
        a = atlas["accessors"][index]
        view = atlas["bufferViews"][a["bufferView"]]
        start = JSON_END + 8 + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        dtype = np.dtype({5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]])
        count = a["count"] * {"SCALAR": 1, "VEC3": 3}[a["type"]]
        return start, start + count * dtype.itemsize, dtype, count

    parts = {}
    for i in indices:
        node = atlas["nodes"][i]
        (p,) = atlas["meshes"][node["mesh"]]["primitives"]
        parts[i] = (layout(p["attributes"]["POSITION"]), layout(p["indices"]))
    # Request only small runs of positions and triangle indices from the GLB.
    spans = []
    for start, end, _, _ in sorted(loc for part in parts.values() for loc in part):
        if not spans or start - spans[-1][1] > 200_000:
            spans.append([start, end])
        else:
            spans[-1][1] = end
    with ThreadPoolExecutor(max_workers=4) as pool:
        blocks = list(zip(spans, pool.map(read, spans)))

    def unpack(start, end, dtype, count):
        for (s, e), buf in blocks:
            if s <= start and end <= e:
                return np.frombuffer(buf, dtype, count, start - s).reshape(-1, 3)
        raise ValueError("Missing surface")

    result = {}
    digest = hashlib.sha256()
    for i, (pos, tri) in parts.items():
        v, idx = unpack(*pos) * 1000, unpack(*tri)
        digest.update(v.tobytes())
        digest.update(idx.tobytes())
        result[i] = packed(v, idx)
    if digest.hexdigest() != expected:
        raise ValueError("Unexpected GLB geometry")
    return result


if __name__ == "__main__":
    path = Path(__file__).resolve().parents[1] / "app/body/pelvisAtlas.json"
    path.write_text(json.dumps(build(), indent=2) + "\n")
