"""Project the actual selectable triangles into the front landmark view.

uv run --python 3.12 --with opencv-python-headless==4.11.0.86 --with numpy==2.2.6 scripts/surfaces/part_map.py muscle > app/body/muscleMap.json

Use bones or vessels instead of muscle for the other two maps.
Add --bounds to the muscle or bones command to rebuild the camera corrections
in app/body/muscleFit.json or app/body/boneFit.json.
For orientation only. Each part gets its own mask so the index also works
for deep structures. The mask discards depth, holes and submillimetre edges.
See public/ATTRIBUTION.md for the source atlases.
"""
import json
from pathlib import Path
import subprocess
import sys

import cv2
import numpy as np


def project(vertices):
    # Match locations.py. Save quarter millimetres so a finger or an eye
    # muscle survives, but rasterise only its bounding rectangle.
    plane = np.rint(vertices[:, :2] * [4, -4] + [1800, 6940]).astype(np.int32)
    origin = plane.min(axis=0) - 2
    xy = plane - origin
    mask = np.zeros(tuple(xy.max(axis=0)[::-1] + 3), np.uint8)
    for triangle in xy.reshape(-1, 3, 2):
        cv2.fillConvexPoly(mask, triangle, 255)
    outlines, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    result = []
    keep = []
    for contour in sorted(outlines, key=cv2.contourArea, reverse=True):
        if result and cv2.contourArea(contour) < 8:
            continue
        eps = min(4, max(1.25, cv2.arcLength(contour, True) * .0025))
        pts = cv2.approxPolyDP(contour, eps, True).reshape(-1, 2)
        if len(pts) < 3:
            pts = contour.reshape(-1, 2)
        if len(pts) < 3:
            continue
        keep.append(pts + origin)
        result.append("M" + " ".join(f"{x},{y}" for x, y in pts + origin) + "Z")
    return "".join(result), np.vstack(keep)


def fit_boxes():
    # A few source boxes include a remote speck on the opposite side.
    # The picker, highlights and triangles stay intact. Only replace a
    # camera target if the corrected box still covers >=99.95% of the
    # triangle area and the target would shift by more than 4 mm.
    raw = json.loads(Path("public/models/atlas.json").read_text())
    return {p["id"]: np.array(p["bounds"]) * 1000 for p in raw["parts"]}


def corrected_fit(vertices, points, old):
    lo = (points.min(axis=0) - [1800, 6940]) / 4
    hi = (points.max(axis=0) - [1800, 6940]) / 4
    xy = vertices[:, :2] * [1, -1]
    inside = np.all((xy >= lo - 1.5) & (xy <= hi + 1.5), axis=1)
    points = vertices[inside]
    new = np.array([points.min(axis=0), points.max(axis=0)])
    if np.linalg.norm(old.mean(axis=0) - new.mean(axis=0)) <= 4:
        return
    a, b, c = vertices.reshape(-1, 3, 3).transpose(1, 0, 2)
    area = np.linalg.norm(np.cross(a - b, c - b), axis=1)
    if area[~inside.reshape(-1, 3).all(axis=1)].sum() > .0005 * area.sum():
        raise ValueError("Visible geometry outside correction")
    return np.round(new.astype(float), 4).tolist()


def read_parts(layer):
    raw = fit_boxes() if "--bounds" in sys.argv else {}
    script = Path(__file__).with_name("map-mesh.mts")
    cmd = ["node", "--import", "tsx", str(script), layer]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as src:
        while line := src.stdout.readline():
            meta = json.loads(line)
            data = src.stdout.read(12 * meta["count"])
            vertices = np.frombuffer(data, "<f4").reshape(-1, 3)
            outline, points = project(vertices)
            if raw:
                if meta["id"] in raw:
                    box = corrected_fit(vertices, points, raw[meta["id"]])
                    if box is not None:
                        yield meta["id"], box
                continue
            if not outline:
                raise ValueError(meta["id"])
            # Front-most surface last. The list can disambiguate overlap.
            yield (round(float(vertices[:, 2].max()), 2), meta["id"]), {
                "id": meta["id"], "name": meta["name"], "key": meta["key"], "d": outline
            }
        if src.wait():
            raise RuntimeError("Could not read the atlas")


rows = sorted(read_parts(sys.argv[1]))
if "--bounds" in sys.argv:
    print(json.dumps(dict(rows), indent=2))
else:
    print("[\n" + ",\n".join("  " + json.dumps(row) for _, row in rows) + "\n]")
