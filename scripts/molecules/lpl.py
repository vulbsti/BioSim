"""Two surfaces for the illustrated lipase at a capillary wall.

Download https://models.rcsb.org/6e7k.bcif
uv run scripts/molecules/lpl.py 6e7k.bcif > app/body/lplSurface.json

PDB 6E7K coordinates, CC0. See public/ATTRIBUTION.md.
"""
# /// script
# dependencies = [
#   "numpy==2.5.5", "scipy==1.18.1", "scikit-image==0.26.0",
#   "fast-simplification==0.2.0", "biopython==1.86", "msgpack==1.1.2"
# ]
# ///

from hashlib import sha256
import json
from pathlib import Path
import sys

from Bio.PDB.binary_cif import _decode
import fast_simplification
import msgpack
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes


def surface(source):
    data = Path(source).read_bytes()
    assert sha256(data).hexdigest() == "7b015ff726dafb59886d073dd87efc6573b2fb5abaf057918bf80253828a7c30"
    block = msgpack.unpackb(data)["dataBlocks"][0]
    assert block["header"] == "6E7K"
    atoms = next(k for k in block["categories"] if k["name"] == "_atom_site")
    columns = {col["name"]: col for col in atoms["columns"]}

    def field(name):
        return _decode(columns[name])

    xyz = np.column_stack([field("Cartn_" + k) for k in "xyz"])
    chain = field("label_asym_id")
    ca = field("label_atom_id") == "CA"
    anchor = xyz[(chain == "C") & ca]
    lipase = xyz[(chain == "A") & ca]
    assert len(anchor) == 83 and len(lipase) == 421

    # Keep the observed pose of A relative to C. Present the last
    # resolved alpha carbon of C toward the illustrated endothelial wall.
    center = anchor[-1]
    y = lipase.mean(0) - center
    y /= np.linalg.norm(y)
    x = lipase.mean(0) - anchor.mean(0)
    x -= y * (y @ x)
    x /= np.linalg.norm(x)
    z = np.cross(x, y)
    points = (xyz - center) @ np.stack([x, y, z], axis=1)
    return {key: envelope(points[chain == key], count)
            for key, count in [("A", 4700), ("C", 1600)]}


def envelope(points, count):
    origin = points.min(0) - 8
    grid = np.rint(points - origin).astype(int)
    density = np.zeros(tuple(grid.max(0) + 10), dtype=np.float32)
    np.add.at(density, tuple(grid.T), 1)
    vertices, faces, _, _ = marching_cubes(gaussian_filter(density, 1.48), .025,
                                           allow_degenerate=False)
    v, tri = fast_simplification.simplify(vertices.astype(float) + origin,
                                          faces[:, ::-1].copy(), target_count=count)
    d, _ = cKDTree(points).query(v, k=63)
    shade = np.clip(.49 + .49 * (d.mean(1) - 4.45), .24, 1)
    packed = np.round(np.column_stack([10 * v, 100 * shade])).astype(int)
    return {"points": packed.flatten().tolist(), "tri": tri.flatten().tolist()}


if __name__ == "__main__":
    print(json.dumps(surface(sys.argv[1]), separators=(",", ":")))
