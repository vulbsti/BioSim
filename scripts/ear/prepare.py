# /// script
# requires-python = ">=3.11"
# dependencies = ["fast-simplification==0.1.12", "numpy==2.3.4"]
# ///
"""Build lightweight geometry for hearing. Run with uv run scripts/ear/prepare.py.

OpenEar ZETA by Sieber et al., CC BY 4.0, doi:10.5281/zenodo.1473724.
Read only the contiguous mesh entries in the immutable ZETA record.
No scan volumes, personal inputs or external runtime requests are needed.
"""

import base64
import hashlib
import json
import re
import struct
import urllib.request
import zlib
from pathlib import Path

import numpy as np
from fast_simplification import simplify

url = "https://zenodo.org/api/records/1473724/files/ZETA.zip/content"
start, end = 3797933293, 3798959525
expected = "6199487eff304a74cca6bbc962551ccfa17ee077827400ddb8d237afd5531f15"
mesh_fields = {
    1: ("tympani", 3200),
    2: ("vestibuli", 4930),
    3: ("malleus", 1600),
    4: ("incus", 1600),
    5: ("stapes", 1300),
    8: ("auditory", 1950),
    9: ("drum", 1700),
    10: ("canal", 1420),
}


def download():
    request = urllib.request.Request(
        url,
        headers={
            "Range": f"bytes={start}-{end - 1}",
            "User-Agent": "BioSim/1.0 (educational ear mesh import)",
        },
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        if response.status != 206:
            raise RuntimeError("Expected a partial archive response")
        return response.read(end - start + 1)


def members(data):
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError("Unexpected ZETA range")
    for idx, (name, n) in mesh_fields.items():
        filename = f"07_3D_Models/{idx:02}_".encode()
        i = data.index(filename) - 30
        if data[i : i + 4] != b"PK\x03\x04" or data[i + 8] != 8:
            raise ValueError("Invalid entry header")
        crc, size, length = struct.unpack_from("<III", data, i + 14)
        i += 30 + sum(struct.unpack_from("<HH", data, i + 26))
        content = zlib.decompress(data[i : i + size], -15)
        if len(content) != length or zlib.crc32(content) != crc:
            raise ValueError(name)
        yield name, n, content


def simplify_ply(blob, triangles):
    header, arr = blob.split(b"end_header\n", 1)
    nv, nf = map(int, re.findall(rb"element (?:vertex|face) (\d+)", header))
    v = np.frombuffer(arr, "<f4", nv * 3).reshape(nv, 3).copy()
    f = np.frombuffer(arr, [("count", "u1"), ("points", "<i4", 3)], nf, offset=12 * nv)
    if not np.all(f["count"] == 3):
        raise ValueError("Non-triangular source")
    p, idx = simplify(v, f["points"].copy(), target_count=triangles, agg=5)
    # Rigid change of axes for a view from the side. Keep the relative positions.
    p = (p[:, [2, 1, 0]] - [32, 22, 23]) * [1, -1, 1]
    # 0.01 mm storage grid is independent of source resolution.
    # Store vertices in first-use order. Consecutive triangle references
    # and their coordinate deltas are small even on a winding surface.
    first, where, rev = np.unique(idx.ravel(), return_index=True, return_inverse=True)
    order = np.argsort(where)
    xyz = np.rint(p[first[order]] * 100).astype("<i2")
    indices = np.argsort(order)[rev.ravel()].astype("<i2")
    values = np.concatenate((xyz.T.ravel(), indices))
    delta = np.diff(values, prepend=np.int16(0)).astype("<i2")
    # Group low and high bytes to help the general-purpose compressor.
    raw = struct.pack("<H", len(xyz)) + delta.tobytes()[::2] + delta.tobytes()[1::2]
    return base64.b64encode(zlib.compress(raw, 9)).decode()


def build(data):
    return {name: simplify_ply(blob, n) for name, n, blob in members(data)}


if __name__ == "__main__":
    target = Path(__file__).resolve().parents[2] / "app/body/openEar.json"
    target.write_text(json.dumps(build(download()), indent=2) + "\n")
