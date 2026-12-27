"""Sample the BodyParts3D gallbladder surface used by the organ section.

Run from the root with NumPy. The printed array is gallbladderProfiles.json.
Each profile gives distance from the neck, the section's centre and 16 radii,
in millimetres. The cystic duct uses separate landmarks in the renderer.
"""

import json
from pathlib import Path

import numpy as np


def edges():
    models = Path("public/models")
    index = json.loads((models / "atlas.json").read_text())
    part = next(row for row in index["parts"] if row["id"] == "FJ2817")
    chunk = models / f"body-{part['chunk']}.bin"
    positions = np.fromfile(
        chunk, dtype="<f4", count=3 * part["vertexCount"], offset=part["positions"]
    ).reshape(-1, 3) * 1000
    faces = np.fromfile(
        chunk, dtype="<u4", count=part["indexCount"], offset=part["indices"]
    ).reshape(-1, 3)
    pairs = np.concatenate([faces[:, pair] for pair in ([0, 1], [1, 2], [2, 0])])
    unique = np.unique(np.sort(pairs, axis=1), axis=0)

    axis = np.array([-26.0, -30.0, 32.0])
    axis /= np.linalg.norm(axis)
    right = np.cross([0.3, 0.5, 1.0], axis)
    right /= np.linalg.norm(right)
    frame = np.array([axis, right, np.cross(axis, right)]).T
    neck = [-28.4, 1167.45, 35.4]
    return ((positions - neck) @ frame)[unique]


def section(sides, h):
    a, b = sides.transpose(1, 0, 2)
    crosses = (a[:, 0] > h) != (b[:, 0] > h)
    a, b = a[crosses], b[crosses]
    t = (h - a[:, 0]) / (b[:, 0] - a[:, 0])
    yz = (a + (b - a) * t[:, None])[:, 1:]
    yz[:, 0] *= -1  # the neck is at the right of the section view
    center = (yz.min(0) + yz.max(0)) * 0.5
    offsets = yz - center
    angles = np.arctan2(offsets[:, 1], offsets[:, 0])
    radii = np.linalg.norm(offsets, axis=1)
    order = np.argsort(angles)
    rays = np.linspace(0, 2 * np.pi, 16, endpoint=False)
    sampled = np.interp(rays, angles[order], radii[order], period=2 * np.pi)
    values = np.round([h, *center, *sampled], 2).tolist()
    return [int(v) if v.is_integer() else v for v in values]


if __name__ == "__main__":
    sides = edges()
    distances = [
        0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 24, 27, 30, 33,
        36, 39, 42, 45, 48, 51, 53, 55, 57, 58, 59, 59.4,
    ]
    rows = [json.dumps(section(sides, h), separators=(",", ":")) for h in distances]
    print("[\n" + ",\n".join("  " + row for row in rows) + "\n]")
