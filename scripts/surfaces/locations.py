"""Front projections of the supplied anatomy for the location picker.

uv run --python 3.12 --with opencv-python-headless==4.11.0.86 --with numpy==2.2.6 scripts/surfaces/locations.py > app/body/locations.json

These outlines discard depth. They are for orientation only. See public/ATTRIBUTION.md.
"""

import json
from pathlib import Path

import cv2
import numpy as np


base = Path("public/models")
parts = {}
buffers = {}
for name in ["atlas", "expansion", "lung-surfaces"]:
    manifest = json.loads((base / (name + ".json")).read_text())
    for p in manifest["parts"]:
        path = base / Path(manifest["chunks"][p["chunk"]]["url"]).name
        parts[p["id"]] = (path, p)


def project(ids, tolerance=2.1):
    # Millimetres. The body's left is on the viewer's right.
    canvas = np.zeros((1770, 900), np.uint8)
    for key in ids:
        path, p = parts[key if isinstance(key, str) else f"FJ{key}"]
        if path not in buffers:
            buffers[path] = path.read_bytes()
        data = buffers[path]
        v = np.frombuffer(data, "<f4", 3 * p["vertexCount"], p["positions"]).reshape(-1, 3)
        f = np.frombuffer(data, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
        screen = np.round(v[:, :2] * [1000, -1000] + [450, 1735]).astype(np.int32)
        # Fill individually to retain the union of overlapping triangles.
        for triangle in screen[f]:
            cv2.fillConvexPoly(canvas, triangle, 255)
    paths, _ = cv2.findContours(canvas, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    outline = []
    for c in paths:
        if cv2.contourArea(c) < 10:
            continue
        pts = cv2.approxPolyDP(c, tolerance, True).reshape(-1, 2)
        outline.append("M" + " ".join(f"{x},{y}" for x, y in pts) + "Z")
    return "".join(outline)


shapes = {
    "skin": project([2810], 3.6),
    "brain": project([i for i in range(1732, 1850)
                      if "FJ" + str(i) in parts and parts[f"FJ{i}"][1]["system"] == "nervous"]),
    "pineal": project([1795], 0.7),
    "pituitary": project([1796], 0.7),
    "thyroid": project([3670, 3671, 3672], 1),
    "parathyroids": project(range(3673, 3677), 0.65),
    "lungs": project([i for i in parts if i.startswith("BP3D3-")]),
    "heart": project([2428, 2438, 2439]),
    "thymus": project([3150, 3151], 1.5),
    "liver": project([2816, *range(2818, 2825)]),
    "gallbladder": project([2817], 1.3),
    "spleen": project([2561]),
    "stomach": project([2564]),
    "pancreas": project([1895], 1.45),
    "kidneys": project([3145, 3147]),
    "adrenals": project([3129, 3130], 1.2),
    "gut": project([i for i in range(2565, 2629) if f"FJ{i}" in parts], 3),
    "bladder": project([3149]),
    # Regional cues for the linked investigations. The leg and vessel
    # examples use the same surfaces as the muscle delivery scene.
    "mouth": project([2761], 1),
    "swallow": project([2761, 2563], 1),
    "thighs": project([f"FJ{i}{suffix}" for i in [1433, 1441, 1442, 1443]
                        for suffix in ["", "M"]], 2.0),
    "legSupply": project([3413, 3411, 1931, 1932, 3464, 3466, 3565, 3567,
                          2074, 2143, 2094, 2203, 2078, 2158, 2063, 2057, 2090, 2127], 1.6),
    "sternum": project([3178], 1.2),
}
assert all(shapes.values())
print(json.dumps(shapes, indent=2))
