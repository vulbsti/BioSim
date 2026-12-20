"""Prepare one illustrative side of the nasal passage and olfactory pathway.

uv run --with numpy --with trimesh==5.2.5 --with fast-simplification==0.2.0 \
    --with scipy --with networkx scripts/surfaces/nasal.py CarletonStdNasalModel.stl olfactory.zip

Use the unmodified Borealis STL and BodyParts3D 4.3 OBJ export FJ4012 to
FJ4018. Source links, authors, reference article, licences and modifications
are listed in public/ATTRIBUTION.md. These references come from different
models. The fit to the oral scene is for illustration.
"""
import base64
from hashlib import sha256
import json
from pathlib import Path
import re
import struct
import sys
from zipfile import ZipFile
import zlib

import fast_simplification
import numpy as np

STL_HASH = "69f49d1b5d36b79648c9cec70ae79e8aa92641bd99ba3b18a91dfc2efdd131fd"


def pack(vertices, triangles):
    quant = np.rint(vertices*100)
    if np.max(np.abs(quant)) > 32767:
        raise ValueError("Coordinates outside the local frame")
    pos, idx = np.unique(quant[triangles].reshape(-1, 3), axis=0, return_inverse=True)
    idx = idx.reshape(-1, 3)
    idx = idx[np.all(idx != np.roll(idx, 1, axis=1), axis=1)]
    values = np.concatenate((pos.T.ravel(), idx.ravel())).astype("<i2")
    delta = np.diff(values, prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(pos)) + delta[::2] + delta[1::2]
    print(len(pos), "vertices,", len(idx), "triangles")
    return base64.b64encode(zlib.compress(raw, 9)).decode()


def airway(path):
    import trimesh

    if sha256(Path(path).read_bytes()).hexdigest() != STL_HASH:
        raise ValueError("Unexpected STL, see public/ATTRIBUTION.md")
    parts = trimesh.load_scene(path).geometry
    wall = parts["WALL"]
    # Temporarily include the caps to orient the entire wall consistently.
    # The rendered face normals point inwards toward the air.
    cast = trimesh.util.concatenate([wall, parts["OUTLET"], parts["FINAL_NOSTRIL"]])
    cast.merge_vertices()
    cast.fix_normals()
    if not cast.is_volume:
        raise ValueError("Incomplete reference")
    faces = cast.faces[:len(wall.faces), ::-1].copy()
    positions, triangles = fast_simplification.simplify(
        cast.vertices.copy(), faces, target_count=26000
    )
    reduced = trimesh.Trimesh(positions, triangles, process=False)
    print("Area retained", reduced.area/wall.area)
    if reduced.area < 0.97 * wall.area:
        raise ValueError("Check narrow passages")
    return pack(positions, triangles)


def nerves(archive):
    with ZipFile(archive) as z:
        files = {int(re.search(r"FJ(\d+)", name)[1]): z.read(name).decode()
                 for name in z.namelist() if name.endswith(".obj")}
    for number in range(4012, 4019):
        rows = files[number].splitlines()
        expected = 29272 if number == 4012 else 29597
        for label in ["# Compatibility version : 4.3", f"# File ID : FJ{number}",
                      f"# Representation ID : BP{expected}"]:
            if label not in rows:
                raise ValueError(label)
        v = np.array([[float(a) for a in r.split()[1:4]] for r in rows if r.startswith("v ")])
        f = np.array([[int(k.split("/")[0])-1 for k in row.split()[1:]]
                      for row in rows if row.startswith("f ")])
        # Rotate from Z up, then subtract the origin of our local nasal frame.
        xyz = v[:, [0, 2, 1]]*[1, 1, -1] + [0.6, 78.1112-1590, -147]
        yield pack(xyz, f)


if __name__ == "__main__":
    data = {"airway": airway(sys.argv[1]), "olfactory": list(nerves(sys.argv[2]))}
    Path("app/body/nasalShell.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
