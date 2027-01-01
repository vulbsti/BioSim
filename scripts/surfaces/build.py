"""Generate compact display surfaces from the bundled BodyParts3D atlas.

Run from the project root with Blender 5.2 in background mode. Geometry is
in atlas millimetres. These outer surfaces never replace the source atlas
or its region labels. No physiological parameters are derived from them.
"""
import gzip
import json
import math
import struct
import sys
from functools import lru_cache
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root = Path("public/models")
atlas = json.loads((root / "atlas.json").read_text())
parts = {int(p["id"][2:]): p for p in atlas["parts"] if p["id"][2:].isdigit()}
output = root / "surfaces"
output.mkdir(exist_ok=True)


@lru_cache(None)
def chunk(i):
    return Path("public" + atlas["chunks"][i]["url"]).read_bytes()


def extract(ids):
    vertices, faces = [], []
    for i in ids:
        p = parts[i]
        src = chunk(p["chunk"])
        base = len(vertices)
        for j in range(p["vertexCount"]):
            point = struct.unpack_from("<fff", src, p["positions"] + j * 12)
            vertices.append(tuple(x * 1000 for x in point))
        for j in range(p["indexCount"] // 3):
            tri = struct.unpack_from("<III", src, p["indices"] + j * 12)
            faces.append(tuple(base + x for x in tri))
    mesh = bpy.data.meshes.new("Atlas")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Atlas", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.001)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    return obj


def modify(obj, name, **options):
    mod = obj.modifiers.new(name, name)
    for key, value in options.items():
        setattr(mod, key, value)
    bpy.ops.object.modifier_apply(modifier=mod.name)


def shell(ids, voxel, iterations, triangles):
    obj = extract(ids)
    obj.data.remesh_voxel_size = voxel
    obj.data.use_remesh_preserve_volume = True
    bpy.ops.object.voxel_remesh()
    modify(obj, "SMOOTH", factor=.78, iterations=iterations)
    obj.data.calc_loop_triangles()
    ratio = triangles / len(obj.data.loop_triangles)
    if ratio < 1:
        modify(obj, "DECIMATE", ratio=ratio, use_collapse_triangulate=True)
    return obj


def vessel(ids, budget, *cuts):
    # Each plane lies across one visible shaft, before its distal cap
    # or a tight bend. Keep adjacent vessels separate even at contact.
    obj = shell(ids, .55, 8, budget)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    for center, normal in cuts:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                               plane_co=Vector(center), plane_no=Vector(normal).normalized(),
                               clear_outer=True)
    # Redistribute short cut edges so the wall reads evenly around the rim.
    border = [v for v in bm.verts if v.is_boundary]
    bmesh.ops.remove_doubles(bm, verts=border, dist=.32)
    for _ in range(2):
        move = {}
        for v in bm.verts:
            if not v.is_boundary:
                continue
            pair = [e.other_vert(v).co for e in v.link_edges if e.is_boundary]
            if len(pair) == 2:
                move[v] = .55*v.co + .225*(pair[0]+pair[1])
        for v, pos in move.items():
            v.co = pos
    bm.to_mesh(obj.data)
    bm.free()
    modify(obj, "SOLIDIFY", thickness=1.2, offset=-1)
    return obj


def pulmonary_return(port, length, seat, bend):
    # The atlas branches fork and terminate at uneven distances. Continue
    # each inlet along the resting axis used for the inner left atrium,
    # turning back under the cut edge to give the viewer a true lumen.
    origin = Vector(port["origin"]) + Vector((20, 1332, 22))
    axis = Vector(port["vector"]).normalized()
    up = axis.cross(Vector((0, 0, 1))).normalized()
    side = axis.cross(up)
    radius = port["radius"]
    count = 36
    verts, faces = [], []
    # Distances from the mouth and wall offsets in display millimetres.
    middle = .5*(length+seat)
    rings = [(seat-2, 1.35), (seat, 1.95), (seat+2, 1.65), (middle, 1.13),
             (length-1, 1.1), (length-.24, 1.19), (length, .96),
             (length, .29), (length-.21, .08), (length-1, 0),
             (middle, -.08), (seat+2, 0), (seat, .1), (seat-2, .39)]
    for i, (distance, offset) in enumerate(rings):
        turn = max(0, (distance-seat)/(length-seat))
        center = origin + axis*distance + Vector(bend)*turn**2
        for j in range(count):
            a = 2*math.pi*j/count
            radial = 1.04*math.cos(a)*up + .95*math.sin(a)*side
            fold = .09*math.sin(3*a+.13*distance) + .06*math.sin(5*a+.24*distance)
            verts.append(center + radial*(radius+offset+fold))
            x, y = i*count+j, i*count+(j+1)%count
            faces.append((x, y, (y+count) % (count*len(rings)), (x+count) % (count*len(rings))))
    mesh = bpy.data.meshes.new("Venous inlet")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    return bpy.data.objects.new("Venous inlet", mesh)


def heart():
    wall = extract([2428, 2438, 2439])
    modify(wall, "SUBSURF", levels=1)
    modify(wall, "DECIMATE", ratio=.48, use_collapse_triangulate=True)
    inlets = json.loads(Path("app/body/atriumShell.json").read_text())["inlets"]
    yield 0, wall
    below = ((0, 1254, 0), (0, -1, 0))
    yield 1, vessel([3413, 3411, 3417, 3483, 3479, 3427], 9400, below,
                     ((4, 1400, 13), (-.84, 1, .06)), ((0, 1405, 0), (0, 1, 0)))
    # Follow the short existing atrial sleeves without extending into
    # the chamber cut. The bends ease the outer lip toward the lung.
    yield 1, pulmonary_return(inlets["leftUpper"], 23, 10, (0, 1, -.6))
    yield 1, pulmonary_return(inlets["leftLower"], 15, 1, (0, .6, -2))
    yield 1, pulmonary_return(inlets["rightUpper"], 22, 7, (0, .4, 1))
    yield 1, pulmonary_return(inlets["rightLower"], 26, 13, (0, -1, .4))
    yield 2, vessel([2966, 3019, 2924], 7800,
                     ((55, 1344, -27), (1, -.54, -.2)), ((-38, 1339, -13), (-1, -.48, -.35)))
    yield 2, vessel([3645, 3441], 2950, below, ((-15, 1383, 17), (0, 1, .16)))
    # Preserve the original foreground branch used by the coronary experiment.
    ids = [i for i in range(2632, 2738) if i in parts]
    for vein in [False, True]:
        group = [i for i in ids if any(w in parts[i]["name"].lower() for w in ("vein", "sinus")) == vein]
        yield 4 if vein else 3, extract(group)
    yield 5, extract([2631])


def brain():
    # Remesh each side independently to preserve the midline. Keep the
    # cerebellum and stem separate from the overlying cortex.
    for side, white in (("Left", 1758), ("Right", 1806)):
        ids = [i for i, p in parts.items() if 1732 <= i <= 1842 and
               (side.lower() in p["name"].lower() or i == (1793 if side == "Left" else 1794)) and
               any(s in p["name"] for s in ("gyrus", "lobule", "occipital lobe", "insula"))]
        cortex = shell(ids + [white], .72, 11, 48800)
        # Round the flat faces inherited from the segmented atlas after
        # retopology, while keeping the sulci and the two sides separate.
        modify(cortex, "SMOOTH", factor=.54, iterations=4)
        yield 6, cortex
    yield 7, shell([1781, 1830], .93, 7, 14000)
    yield 8, shell([1769, 1770, 1775, 1817, 1822, 1831], 1, 7, 6500)


def liver():
    ids = [i for i, p in parts.items() if p["name"].startswith("Hepatovenous segment")
           or p["name"] == "Caudate lobe of liver"]
    yield 9, shell(ids, 1.25, 15, 47000)


def check_turns(records, triangles):
    # Check the actual rounded coordinates, including the two sides of
    # the shared ring. A folded interior can otherwise pass a bounds test.
    points = [r[:3] for r in records]
    faces = [t for t in triangles if records[t[0]][3] in (15, 16)]
    tree = BVHTree.FromPolygons(points, faces, all_triangles=True)
    for i, j in tree.overlap(tree):
        if i >= j:
            continue
        if {points[k] for k in faces[i]}.isdisjoint(points[k] for k in faces[j]):
            raise ValueError(f"Bowel wall crosses itself at faces {i} and {j}")


def build(name, groups):
    coords, normals, kinds, triangles = [], [], [], []
    lining = set()
    for kind, obj in groups:
        m = obj.data
        m.update()
        m.calc_loop_triangles()
        base = len(coords)
        coords.extend(v.co.copy() for v in m.vertices)
        normals.extend(v.normal.copy() for v in m.vertices)
        kinds.extend([kind] * len(m.vertices))
        if kind in (1, 2):
            # Solidify and the folded pulmonary cuffs both put the inner
            # face in the second half. Its light comes through the mouth,
            # even when the opposite wall lies beyond the short fold rays.
            lining.update(range(base+len(m.vertices)//2, base+len(m.vertices)))
        triangles.extend(tuple(base + i for i in t.vertices) for t in m.loop_triangles)
    print(name, len(coords), len(triangles), flush=True)
    bvh = BVHTree.FromPolygons(coords, triangles, all_triangles=True)
    # A faded colon should not leave an opaque stripe across the coils.
    if name == "gut":
        loops = BVHTree.FromPolygons(coords, [t for t in triangles if kinds[t[0]] in (15, 16)], all_triangles=True)
    if name == "heart":
        tree = BVHTree.FromPolygons(coords, [t for t in triangles if kinds[t[0]] in (3, 4, 5)], all_triangles=True)
    # Short cosine-weighted rays estimate the contact shadows in folds.
    rays = []
    for i in range(24):
        r, a = math.sqrt((i + .5) / 24), i * 2.39996323
        rays.append(Vector((r * math.cos(a), r * math.sin(a), math.sqrt(1 - r*r))))
    records = []
    for p, n, kind in zip(coords, normals, kinds):
        offset = p + .12 * n
        orientation = n.to_track_quat("Z", "Y")
        shadow = 0
        caster = loops if kind in (15, 16) else bvh
        reach = 64 if len(records) in lining else 13
        for direction in rays:
            hit = caster.ray_cast(offset, orientation @ direction, reach)[3]
            if hit is not None:
                shadow += 1 - hit / reach
        fat = 0
        if kind == 0:
            distance = tree.find_nearest(p, 10)[3]
            if distance is not None:
                fat = (1 - distance / 10)**1.7
        records.append((round(50*p.x), round(50*(p.y-1200)), round(50*p.z),
                        kind, round(255*shadow/len(rays)), round(255*fat)))
    if name == "gut":
        check_turns(records, triangles)
    # First-use vertex order, delta-coded coordinates and triangle indices.
    # Keep the stream small enough to ship only a browser-ready derivative.
    order = {}
    indices = []
    for tri in triangles:
        for i in tri:
            indices.append(order.setdefault(i, len(order)))
    assert len(order) < 65536
    data = bytearray(struct.pack("<4sII", b"BSF1", len(order), len(indices)))
    for j in range(6):
        last = 0
        for i in order:
            v = records[i][j]
            if j < 3:
                data.extend(struct.pack("<H", (v - last) & 65535))
                last = v
            else:
                data.append(v)
    last = 0
    for i in indices:
        data.extend(struct.pack("<H", (i-last) & 65535))
        last = i
    (output / (name+".bin.gz")).write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


def rounded(ids, steps=2):
    obj = extract(ids)
    modify(obj, "SUBSURF", levels=steps)
    return obj


def kidneys():
    for i in (3145, 3147):
        yield 10, rounded([i])


def bladder():
    yield 11, rounded([3149], 3)


def stomach():
    yield 12, rounded([2564])


def pancreas():
    # Preserve the irregular contours instead of smoothing out every notch.
    yield 13, shell([1895], .67, 5, 35000)


def small_bowel():
    """Keep adjacent turns in contact without fusing their cavities.

    The guide follows the ordered BodyParts3D sections. A ring normal
    transported along it avoids twists. Flatten the side facing another
    turn, leaving the free side full. Both tissues use the same ring at
    their join, with a closed end for independent selection.
    """
    import numpy as np

    first, second = json.loads(Path("app/body/bowelGuide.json").read_text())
    mid = (len(first)-1)*3
    route = np.array(first + second[1:])
    # Catmull-Rom between the same guide points used by the wave.
    u = np.arange(3)[None, :, None]/3
    p = np.pad(route, ((1, 1), (0, 0)), mode="edge")[:, None, :]
    a, b, c, d = p[:-3], p[1:-2], p[2:-1], p[3:]
    points = b + .5*u*((c-a) + u*((2*a-5*b+4*c-d) + u*(-a+3*b-3*c+d)))
    axis = np.vstack((points.reshape(-1, 3), route[-1]))

    def unit(v):
        return v/np.linalg.norm(v, axis=-1, keepdims=True)

    for _ in range(4):
        axis[1:-1] = .5*axis[1:-1] + .25*(axis[:-2]+axis[2:])
    tangent = unit(np.gradient(axis, axis=0))
    side = np.empty_like(tangent)
    normal = np.array([0., 0., 1.])
    for i, t in enumerate(tangent):
        normal = unit(normal - np.dot(normal, t)*t)
        side[i] = normal
    count = 34
    angle = 2*math.pi*np.arange(count)/count
    radial = (np.cos(angle)[:, None]*side[:, None] +
              np.sin(angle)[:, None]*np.cross(tangent, side)[:, None])
    s = np.r_[0., np.cumsum(np.linalg.norm(np.diff(axis, axis=0), axis=1))]
    t = angle[None, :]
    x = s[:, None]
    # Subtle longitudinal and circumferential variation. These diameters
    # and the flattened contacts are illustrative display dimensions.
    r = (13.75 - 1.82*x/s[-1] + .84*np.sin(.112*x) + .37*np.cos(.236*x)
         + .86*np.cos(2*t+.061*x) + .37*np.sin(3*t-.031*x) + .22*np.sin(.57*x+.7*np.sin(t)))
    # Keep the free faces registered to the silhouette of the source.
    # The joined envelope is a reference only. It can span two turns.
    source = [*range(2606, 2629), *(i for i in range(2574, 2606) if i != 2599)]
    hull = shell(source, .98, 9, 65000).data
    hull.calc_loop_triangles()
    outline = BVHTree.FromPolygons([v.co for v in hull.vertices],
                                  [t.vertices[:] for t in hull.loop_triangles], all_triangles=True)
    permitted = np.empty_like(r)
    for i, center in enumerate(axis):
        for j, ray in enumerate(radial[i]):
            hit = outline.ray_cast(Vector(center), Vector(ray), 17)[3]
            if hit is not None:
                r[i, j] = .42*r[i, j] + .58*max(8., hit)
        delta = axis - center
        along = np.abs(s - s[i])
        d2 = np.sum(delta*delta, axis=1)
        near = (along > .1) & (d2 < 32**2)
        gap = 1.58*np.clip((along[near]-10)/16, 0., 1.)
        # Limit each ray to its own side of the bisector, with a small
        # clearance across a turn and none between consecutive rings.
        extent = d2[near] - np.sqrt(d2[near])*gap
        limit = extent[:, None]/np.maximum(.001, 2*delta[near] @ radial[i].T)
        margin = .82 + .16*np.clip((along[near]-3.)/14., 0., 1.)
        permitted[i] = (limit*margin[:, None]).min(axis=0)
    r = np.minimum(r, permitted)
    for _ in range(4):
        r[1:-1] = .5*r[1:-1] + .25*(r[:-2]+r[2:])
        r = .6*r + .2*(np.roll(r, 1, axis=1)+np.roll(r, -1, axis=1))
        r = np.minimum(r, permitted)
    rings = axis[:, None]+radial*r[:, :, None]
    for kind, start, end in ((15, 0, mid), (16, mid, len(axis)-1)):
        vertices = rings[start:end+1].reshape(-1, 3).tolist()
        cap = len(vertices)
        vertices.extend([axis[start].tolist(), axis[end].tolist()])
        faces = []
        for i in range(end-start):
            for j in range(count):
                a = i*count+j
                b = i*count+(j+1)%count
                faces.append((a, b, b+count, a+count))
        offset = cap-count
        for j in range(count):
            k = (j+1)%count
            faces.extend([(cap, k, j), (cap+1, offset+j, offset+k)])
        mesh = bpy.data.meshes.new("Coil")
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        yield kind, bpy.data.objects.new("Coil", mesh)


def gut():
    yield 14, shell([2573], .92, 8, 6800)
    yield from small_bowel()
    yield 17, shell([2565, 2566, 2567, 2571, 2572, 2599], 1.07, 9, 39500)


def shade():
    # Keep the full original resolution of large layers. Store only their
    # per-vertex occlusion in source order with an ID and vertex count.
    lungs = json.loads((root / "lung-surfaces.json").read_text())
    groups = [(lungs, lungs["parts"])]
    for systems in (("muscular",), ("skeletal", "connective")):
        selected = [p for p in atlas["parts"] if p["system"] in systems]
        groups.append((atlas, selected))
    groups.append((atlas, [parts[2810]]))
    data = bytearray(b"AO01")
    for source, items in groups:
        vertices, triangles, normals = [], [], []
        for p in items:
            src = chunk(p["chunk"]) if source is atlas else Path("public" + source["chunks"][p["chunk"]]["url"]).read_bytes()
            start = len(vertices)
            for j in range(p["vertexCount"]):
                vertices.append(Vector(struct.unpack_from("<fff", src, p["positions"] + j*12))*1000)
                normals.append(Vector(struct.unpack_from("<hhh", src, p["normals"] + j*6)).normalized())
            for j in range(p["indexCount"]//3):
                tri = struct.unpack_from("<III", src, p["indices"]+j*12)
                triangles.append(tuple(start+x for x in tri))
        print("Occlusion", items[0]["name"], len(vertices), flush=True)
        bvh = BVHTree.FromPolygons(vertices, triangles, all_triangles=True)
        rays = []
        for i in range(16):
            r, a = math.sqrt((i+.5)/16), i*2.39996323
            rays.append(Vector((r*math.cos(a), r*math.sin(a), math.sqrt(1-r*r))))
        cursor = 0
        for p in items:
            ident = p["id"].encode("ascii")
            data.extend(struct.pack("<BI", len(ident), p["vertexCount"]))
            data.extend(ident)
            for j in range(p["vertexCount"]):
                n = normals[cursor]
                origin = vertices[cursor] + .18*n
                orient = n.to_track_quat("Z", "Y")
                occlusion = 0
                for ray in rays:
                    hit = bvh.ray_cast(origin, orient @ ray, 16)[3]
                    if hit is not None:
                        occlusion += 1-hit/16
                data.append(round(255*occlusion/len(rays)))
                cursor += 1
    (output / "layers.bin.gz").write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


selected = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
for factory in (heart, liver, brain, kidneys, bladder, stomach, pancreas, gut):
    if not selected or factory.__name__ in selected:
        build(factory.__name__, factory())
if not selected or "layers" in selected:
    shade()
