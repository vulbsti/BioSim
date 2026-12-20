"""Read the chewing and facial muscles and lateral salivary glands in Z-Anatomy.

Run with Blender 4.4 on the revision in public/ATTRIBUTION.md, without add-ons.
blender -b --factory-startup --disable-autoexec Startup.blend -P scripts/surfaces/face_muscles.py -- app/body/expressionAtlas.json

This conversion and the exported geometry are CC BY-SA 4.0.
"""
import base64
import json
import struct
import sys
import zlib
from pathlib import Path

import bpy
import numpy as np


MUSCLES = {
    "Cheek": "Bucinator",
    "Frown": "Corrugator supercilii",
    "Masseter deep": "Deep part of masseter",
    "Mouth corner down": "Depressor anguli oris",
    "Lower lip": "Depressor labii inferioris",
    "Nose tip": "Depressor septi nasi",
    "Forehead": "Frontalis muscle",
    "Pterygoid inferior": "Inferior head of lateral pterygoid muscle",
    "Mouth corner up": "Levator anguli oris",
    "Upper lip": "Levator labii superioris",
    "Nostril": "Levator nasolabialis",
    "Pterygoid medial": "Medial pterygoid muscle",
    "Chin": "Mentalis muscle",
    "Nose": "Nasalis muscle",
    "Scalp": "Occipitalis muscle",
    "Lips": "Orbicularis oris muscle",
    "Nose bridge": "Procerus muscle",
    "Mouth corner out": "Risorius muscle",
    "Orbit": "Orbital part of orbicularis oculi",
    "Masseter": "Superficial part of masseter",
    "Pterygoid superior": "Superior head of lateral pterygoid muscle",
    "Temple": "Temporalis muscle",
    "Smile": "Zygomaticus major muscle",
    "Cheek lift": "Zygomaticus minor muscle",
}
FOR_EACH_SIDE = {**MUSCLES, "Parotid": "Parotid gland", "Duct": "Parotid duct"}

def read(name):
    ob = bpy.data.objects[name]
    if name.startswith("Parotid gland"):
        # Include the wall thickness of the source gland.
        ob = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mat = ob.matrix_world
    me = ob.to_mesh()
    me.calc_loop_triangles()
    points = []
    for v in me.vertices:
        x, y, z = mat @ v.co
        points.append([x * 1000, z * 1000, -y * 1000])
    triangles = [list(t.vertices) for t in me.loop_triangles]
    if mat.to_3x3().determinant() < 0:
        triangles = [t[::-1] for t in triangles]
    ob.to_mesh_clear()
    print(name, len(points), len(triangles), [m.type for m in ob.modifiers])
    return points, triangles


def pack(vertices, triangles):
    quant = np.rint(vertices*100)
    if np.max(np.abs(quant)) > 32767:
        raise ValueError("Coordinates outside the local frame")
    # Keep the local vertex order to preserve winding and compact index deltas.
    pos, idx = quant, triangles
    values = np.concatenate((pos.T.ravel(), idx.ravel())).astype("<i2")
    delta = np.diff(values, prepend=np.int16(0)).astype("<i2").tobytes()
    raw = struct.pack("<H", len(pos)) + delta[::2] + delta[1::2]
    print(len(pos), "vertices,", len(idx), "triangles")
    return base64.b64encode(zlib.compress(raw, 9)).decode()


def export():
    result = {}
    for label, name in FOR_EACH_SIDE.items():
        a, idx = map(np.array, read(name+".l"))
        b, other = map(np.array, read(name+".r"))
        # Both sides are mirrored in this source. Store one only after checking.
        assert np.max(np.abs(b - a*[-1, 1, 1])) < .001
        assert np.array_equal(np.sort(idx, axis=1), np.sort(other, axis=1))
        # The fitted atlas midline lies at -0.65 mm. Center local XYZ here.
        # Compared bounds of the mandible, temporal, nasal and zygomatic
        # bones, maxilla and sclera. The largest box edge difference on
        # the left side is 2.5 mm. Soft tissue fit is approximate.
        local = (a - [0, 1590, 63.3]) * 1.02 + [0, -4.5, 51.3]
        result[label] = pack(local, idx)
    Path(sys.argv[-1]).write_text(json.dumps(result, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    export()
