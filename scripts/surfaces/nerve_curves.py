"""Read the peripheral curves and skeletal registration landmarks from Z-Anatomy.

Use the exact revision in public/ATTRIBUTION.md. Run in Blender 4.4:
blender -b --factory-startup --disable-autoexec Startup.blend -P scripts/surfaces/nerve_curves.py -- <outside-repository>/raw.json

No add-on is needed. The extracted version of this atlas and this
conversion script are shared under CC BY-SA 4.0. See public/ATTRIBUTION.md.
"""
import json
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def point(matrix, p, sign=1):
    x, y, z = matrix @ p
    return [x * 1000 * sign, z * 1000, -y * 1000]


def extract():
    tracks, bones = [], {}
    for ob in sorted(bpy.data.objects, key=lambda item: item.name):
        groups = {collection.name for collection in ob.users_collection}
        name = ob.name
        world = ob.matrix_world
        if "1: Skeletal system" in groups and ob.type == "MESH":
            box = [point(world, Vector(v)) for v in ob.bound_box]
            bones[name] = [[min(axis) for axis in zip(*box)], [max(axis) for axis in zip(*box)]]
        if ob.type != "CURVE" or "Nerves" not in groups:
            continue
        # Restrict the conversion to the atlas curves. No structures
        # from the separate kidney, brain or inner ear models are used.
        if "cochlear" in name.lower() or "vestibular" in name.lower():
            continue
        mirror = any(m.type == "MIRROR" and m.use_axis[0] for m in ob.modifiers)
        for sign in ([1, -1] if mirror else [1]):
            paths = []
            for curve in ob.data.splines:
                assert curve.type == "BEZIER"
                if len(curve.bezier_points) < 2:
                    continue  # single-point construction anchors
                # Keep the handles as well as the knots. The renderer
                # resamples each segment at a scale matching its length.
                points = [
                    point(world, p.co, sign)
                    + point(world, p.handle_left, sign)
                    + point(world, p.handle_right, sign)
                    + [p.radius * ob.data.bevel_depth * 1000 * abs(ob.scale.x)]
                    for p in curve.bezier_points
                ]
                if curve.use_cyclic_u:
                    points.append(points[0])
                paths.append(points)
            if paths:
                tracks.append([name, sorted(groups), sign, paths])
    return dict(bones=bones, tracks=tracks)


if __name__ == "__main__":
    target = Path(sys.argv[sys.argv.index("--") + 1])
    target.write_text(json.dumps(extract(), separators=(",", ":")) + "\n")
