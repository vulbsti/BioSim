"""Extract the BioSim albumin surface for the filter-wall scene.

Run from the repo root
python3 scripts/molecules/albumin.py > app/body/albuminShell.json
"""
import base64
import json
import struct
import zlib
from pathlib import Path


def main():
    root = Path("public/models/molecules")
    manifest = json.loads((root / "manifest.json").read_text())
    entry = next(e for e in manifest["molecules"] if e["id"] == "albumin")
    assert entry["source"] == "PDB 1AO6" and not entry["standIn"]
    with (root / "molecules.glb").open("rb") as source:
        magic, version, _, length, kind = struct.unpack("<4sIII4s", source.read(20))
        assert (magic, version, kind) == (b"glTF", 2, b"JSON")
        model = json.loads(source.read(length))
        length, kind = struct.unpack("<I4s", source.read(8))
        assert kind == b"BIN\0"
        data = source.read(length)

    def values(index, kind, dtype, fmt):
        item = model["accessors"][index]
        view = model["bufferViews"][item["bufferView"]]
        assert item["type"] == kind and item["componentType"] == dtype
        assert "byteStride" not in view
        start = view.get("byteOffset", 0) + item.get("byteOffset", 0)
        return struct.unpack_from("<" + fmt * item["count"], data, start)

    shape = next(m for m in model["meshes"] if m["name"] == "albumin")
    piece, = shape["primitives"]
    points = values(piece["attributes"]["POSITION"], "VEC3", 5126, "fff")
    faces = values(piece["indices"], "SCALAR", 5123, "H")
    size = len(points) // 3
    assert max(faces) < size and len(faces) == entry["triangles"] * 3
    # packedSurface reads 1/100 of the local unit (here nm).
    stream = [round(v * 100) for k in range(3) for v in points[k::3]]
    stream.extend(faces)
    delta = [(v - prev) % 65536 for v, prev in zip(stream, [0] + stream)]
    raw = struct.pack("<H", size)
    raw += bytes(v % 256 for v in delta) + bytes(v // 256 for v in delta)
    print(json.dumps(base64.b64encode(zlib.compress(raw, 9)).decode("ascii")))


if __name__ == "__main__":
    main()
