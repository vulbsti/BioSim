"""Illustrated GLUT2 surface using the AlphaFold human SLC2A2 prediction.

Download https://models.rcsb.org/AF_AFP11168F1.bcif
uv run scripts/molecules/glut2.py AF_AFP11168F1.bcif > app/body/glut2Surface.json

Model by Google DeepMind and EMBL-EBI, CC BY 4.0. See public/ATTRIBUTION.md.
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
    assert sha256(data).hexdigest() == "efe8f08b136ec5e633edbe3b581617884104af1dd0cd87763df8056287eab98f"
    block = msgpack.unpackb(data)["dataBlocks"][0]
    assert block["header"] == "AF_AFP11168F1"
    atoms = next(k for k in block["categories"] if k["name"] == "_atom_site")
    # Decode the columns we use. This file has an empty insertion code dictionary.
    columns = {col["name"]: col for col in atoms["columns"]}

    def field(name):
        return _decode(columns[name])

    xyz = np.column_stack([field("Cartn_" + k) for k in "xyz"])
    confidence = field("B_iso_or_equiv")
    ca = xyz[field("label_atom_id") == "CA"]
    assert len(ca) == 524 and len(xyz) == 4056

    # UniProt P11168 transmembrane annotations, alternating orientation.
    # Use their endpoints to orient the envelope. Positive y faces blood.
    def around(i):
        return ca[i - 2:i + 1].mean(axis=0)

    starts = [11, 99, 128, 159, 188, 218, 304, 339, 369, 401, 434, 462]
    outer = np.array([around(a + 1 if i % 2 else a + 19) for i, a in enumerate(starts)])
    inner = np.array([around(a + 19 if i % 2 else a + 1) for i, a in enumerate(starts)])
    y = (outer - inner).mean(axis=0)
    y /= np.linalg.norm(y)
    assert np.min((outer - inner) @ y) > 20
    center = np.vstack((outer, inner)).mean(axis=0)
    x = ca[10:31].mean(axis=0) - center
    x -= y * (x @ y)
    x /= np.linalg.norm(x)
    z = np.cross(x, y)
    points = (xyz[confidence >= 70] - center) @ np.stack([x, y, z], axis=1)

    # Smooth envelope for the selected display scale. Keep the prediction
    # static. The cut shows a path symbol, not a molecular trajectory.
    origin = points.min(0) - 8
    grid = np.rint(points - origin).astype(int)
    density = np.zeros(tuple(grid.max(0) + 10), dtype=np.float32)
    np.add.at(density, tuple(grid.T), 1)
    vertices, faces, _, _ = marching_cubes(gaussian_filter(density, 1.48), .025,
                                           allow_degenerate=False)
    v, tri = fast_simplification.simplify(vertices.astype(float) + origin,
                                          faces[:, ::-1].copy(), target_count=5200)
    d, _ = cKDTree(points).query(v, k=63)
    shade = np.clip(.49 + .49 * (d.mean(1) - 4.45), .24, 1)
    packed = np.round(np.column_stack([10 * v, 100 * shade])).astype(int)
    return {"points": packed.flatten().tolist(), "tri": tri.flatten().tolist()}


if __name__ == "__main__":
    print(json.dumps(surface(sys.argv[1]), separators=(",", ":")))
