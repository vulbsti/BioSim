"""Pack 18 BodyParts3D 4.3 surfaces for the hand-to-brain view.

Usage: python3 scripts/surfaces/touch.py nerves43.zip FMA2Obj.txt
Supply the OBJ selection listed below from https://lifesciencedb.jp/bp3d/
and the 4.3 concept-objfiles-list. See public/ATTRIBUTION.md.
"""

import base64
import hashlib
import json
from pathlib import Path
import re
import struct
import sys
from zipfile import ZipFile
import zlib

import numpy as np

# Element and representation pairs in the source. 4224 also contains a
# detached fragment by the spinal canal. Keep only its long arm component.
SOURCE = {
    4224: 29809,
    4264: 29324,
    4265: 29315,
    4266: 29366,
    4267: 29406,
    4273: 29300,
    4274: 29122,
    4275: 29196,
    4276: 29380,
    4281: 29027,
    4282: 29041,
    4283: 29095,
    4284: 29101,
    4285: 29115,
    4286: 29194,
    4287: 28982,
    4290: 29296,
    4426: 29816,
}
EXPECTED = "e05cd486be459b7d100c499c35386b8dbee2d839e3f84af160d08628bc4e9b16"


def pack(text, number):
    rows = text.splitlines()
    v = np.array([[float(a) for a in row.split()[1:4]]
                  for row in rows if row.startswith("v ")])
    faces = np.array([[int(k.split("/")[0])-1 for k in row.split()[1:]]
                      for row in rows if row.startswith("f ")])
    if faces.shape[1] != 3:
        raise ValueError("Expected triangles")
    # Atlas mm and Y-up orientation. Offset to fit 16-bit coordinates.
    xyz = v[:, [0, 2, 1]] * [1, 1, -1] + [0, 78.1112, -100]
    offset = round(float((xyz[:, 1].min()+xyz[:, 1].max())/2))
    xyz[:, 1] -= offset
    if number == 4224:
        faces = faces[xyz[faces, 0].min(axis=1) > 80]
    quant = np.rint(xyz * 100)
    if np.max(np.abs(quant)) > 32767:
        raise ValueError("Out of range")
    # Weld matching positions, preserving winding. Drop collapsed edges.
    pos, idx = np.unique(quant[faces].reshape(-1, 3), axis=0, return_inverse=True)
    idx = idx.reshape(-1, 3)
    idx = idx[np.all(idx != np.roll(idx, 1, axis=1), axis=1)]
    values = np.concatenate((pos.T.ravel(), idx.ravel())).astype("<i2")
    delta = np.diff(values, prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(pos)) + delta[::2] + delta[1::2]
    return {"y": offset, "mesh": base64.b64encode(zlib.compress(raw, 9)).decode()}


def build(archive, manifest):
    check = Path(manifest).read_text()
    if "# Objects set\t4.3" not in check:
        raise ValueError("Expected 4.3 manifest")
    with ZipFile(archive) as z:
        files = {int(re.search(r"FJ(\d+)", f)[1]): z.read(f)
                 for f in z.namelist() if f.endswith(".obj")}
    out = {}
    digest = hashlib.sha256()
    for number, rep in SOURCE.items():
        raw = files[number]
        digest.update(raw)
        text = raw.decode()
        if not re.search(rf"\bFJ{number}\b", check) or any(
            line not in text.splitlines() for line in [
                "# Compatibility version : 4.3", f"# File ID : FJ{number}",
                f"# Representation ID : BP{rep}",
            ]
        ):
            raise ValueError(f"Check source {number}")
        out[number] = pack(text, number)
    if digest.hexdigest() != EXPECTED:
        raise ValueError("Unexpected source files")
    return out


if __name__ == "__main__":
    output = Path(__file__).resolve().parents[2] / "app/body/touchAtlas.json"
    output.write_text(json.dumps(build(*sys.argv[1:]), indent=2) + "\n")
