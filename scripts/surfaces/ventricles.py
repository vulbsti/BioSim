# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.2.6", "scipy==1.16.3", "scikit-image==0.25.2", "fast-simplification==0.1.12", "manifold3d==4.0.0"]
# ///
"""Fit an illustrative muscle network to each BodyParts3D ventricular cast.
See public/ATTRIBUTION.md and docs/PHYSIOLOGY_MODEL.md.

uv run --python 3.12 scripts/surfaces/ventricles.py > app/pulse/ventricularMuscle.json
"""

import base64
import json
import sys

import numpy as np
from fast_simplification import simplify
from manifold3d import Manifold, Mesh
from scipy import ndimage as ndi
from skimage.measure import marching_cubes

from solid import encode, heart_grid


def unit(p):
    return p / np.linalg.norm(p, axis=-1, keepdims=True).clip(1e-6)


def muscle(left):
    # Same local axes in mm as the deforming chamber. Measure each fork
    # on the widening free wall and follow the turn at the narrow tip.
    step = 0.225
    start, stop = ([-19, -76, -41], [56, 4, 43]) if left else ([-45, -81, -13], [40, 13, 58])
    start = np.array(start)
    _, occupancy = heart_grid(start, stop, step)
    space = occupancy(2422 if left else 2423).astype(np.float32)
    ndi.gaussian_filter(space, 0.55 / step, output=space)
    root = np.array([8, -27, -18] if left else [-20, -29, 10])
    axis = unit([29, -24, 32] if left else [32, -16, 31])
    lateral = unit(np.cross(axis, [0.259, 0.905, 0.338]))
    up = np.cross(lateral, axis)
    rng = np.random.default_rng(178 if left else 733)
    rand = rng.uniform

    def read(volume, ijk):
        return ndi.map_coordinates(volume, np.moveaxis(ijk, -1, 0), order=1)

    # Blend adjacent muscle at a shared insertion. In a free bridge
    # only the ends flare against the wall. A low rib keeps its base.
    surface = np.zeros_like(space)
    distances = np.arange(0, 46, 0.3)

    def bundle(z0, z1, angle, splay, width, bridge=False):
        count = int(np.hypot(z1 - z0, splay * 18) / 0.28) + 5
        t = np.linspace(0, 1, count)[:, None]
        z = z0 + t * (z1 - z0)
        a = (
            angle
            + t * splay
            + np.sin(np.pi * t) * (0.059 * np.sin(t * 6 + rand(0, 6)) + 0.021 * np.sin(11 * t))
        )
        side = np.maximum(0, z - 39) * 0.19 if left else 3 - np.maximum(0, z - 30) * 0.47
        height = 0 if left else -np.maximum(0, z - 35) * 0.49
        centre = root + axis * z + lateral * side + up * height
        direction = lateral * np.cos(a) + up * np.sin(a)
        rays = centre[:, None, :] + direction[:, None, :] * distances[None, :, None]
        d = read(space, (rays - start) / step)
        j = np.argmax(d < 0.5, axis=1)
        if j.min() < 5:
            return
        i = np.arange(count)
        w = (d[i, j - 1] - 0.5) / (d[i, j - 1] - d[i, j])
        radius = distances[j - 1] + w * 0.3
        if np.abs(np.diff(radius)).max() > 1.7:
            return
        p = (centre + direction * radius[:, None] - start) / step
        normal = unit(
            np.stack([read(space, p + dv) - read(space, p - dv) for dv in np.eye(3) * 2], axis=1)
        )
        arch = np.sin(np.pi * t) ** 0.68
        wave = 0.99 + 0.155 * np.cos(9 * t + rand(0, 6)) + 0.08 * np.sin(25 * t)
        thickness = width * wave * (0.96 - 0.38 * arch if bridge else 0.87 + 0.18 * arch)
        rise = (rand(2.57, 3.68) if bridge else rand(0.81, 1.61)) * arch**1.35
        centreline = p + normal * (width * (rise - 1.04) / step)
        # A rounded edge, broader along the surface than in relief.
        for c, n, r in zip(centreline, normal, thickness[:, 0] / step):
            pad = r * 1.36 + 1.5
            lo, hi = np.maximum(0, np.floor(c - pad).astype(int)), np.ceil(c + pad).astype(int)
            patch = tuple(map(slice, lo, hi))
            xyz = [v - x for v, x in zip(np.ogrid[patch], c)]
            along = sum(v * x for v, x in zip(xyz, n))
            radial = np.sqrt(sum(v * v for v in xyz) * 0.72 + 0.28 * along * along)
            np.maximum(surface[patch], 0.5 + 0.39 * (r - radial), out=surface[patch])

    # Stagger the forks. Finer oblique cross-links on the left and
    # fewer, thicker ridges on the right. Keep inflow and outlets free.
    count = 67 if left else 45
    for i in range(count):
        a = (i + rand()) * 2 * np.pi / count
        base = rand(22, 49) if left else rand(21, 44)
        end = min(rand(65, 68) if left else rand(58, 62), base + rand(16, 37))
        splay = rng.choice([-1, 1]) * rand(0.26, 1.55 if left else 1.2)
        width = rand(0.65, 1.1) if left else rand(1.14, 1.69)
        bundle(base, end, a, splay, width)
        for k in range(3):
            t = rand(0.12, 0.81)
            z = base + t * (end - base)
            span = rng.choice([-1, 1]) * rand(0.3, 0.97)
            bundle(
                z,
                min(68 if left else 61, z + rand(5, 16)),
                a + t * splay,
                span,
                width * rand(0.48, 0.87),
                rand() < 0.41,
            )
    if left:
        for i in range(36):
            bundle(
                rand(48, 59),
                rand(63, 68),
                i * 0.91,
                (-1) ** i * rand(0.58, 1.09),
                rand(0.42, 0.73),
                i % 4 == 0,
            )
    np.minimum(surface, 1, out=surface)
    ndi.gaussian_filter(surface, 0.252 / step, output=surface)
    p, f, _, _ = marching_cubes(surface, 0.39, allow_degenerate=False, gradient_direction="ascent")
    p, f = simplify(p * step + start, f, target_count=63000 if left else 47500, agg=5)
    m = Manifold(Mesh(p.astype(np.float32), f.astype(np.uint32))).simplify(0.026).to_mesh()
    # Collapse edges which disappear at the 0.01 mm storage precision.
    m = Manifold(Mesh(np.round(m.vert_properties, 2), m.tri_verts)).remove_degenerates().to_mesh()
    p = np.round(m.vert_properties.astype(float), 2)
    f = m.tri_verts.astype(int)
    edges = np.sort(np.concatenate([f[:, [j, (j + 1) % 3]] for j in range(3)]), axis=1)
    _, counts = np.unique(edges, axis=0, return_counts=True)
    volume = np.linalg.det(p[f]).sum() / 6
    print(
        "LV" if left else "RV",
        len(p),
        len(f),
        "edges",
        np.unique(counts, return_counts=True),
        "volume",
        round(volume),
        file=sys.stderr,
    )
    if volume < 0:
        f = f[:, ::-1]
    assert np.all(counts == 2)
    assert np.all(
        np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1) > 1e-9
    )
    # packedSurface orders vertices by first use. Bake how far they
    # rise into the chamber and how much space is open around them.
    ids, seen = np.unique(f.ravel(), return_index=True)
    vertices = (p[ids[np.argsort(seen)]] - start) / step
    assert len(vertices) < 65536

    def pack(v):
        return base64.b64encode(np.rint(np.clip(v, 0, 1) * 255).astype(np.uint8)).decode()

    rise = (read(space, vertices) - 0.27) * 1.46
    space *= 1 - surface
    ndi.gaussian_filter(space, 1.14 / step, output=space)
    exposure = (read(space, vertices) - 0.13) * 2.36
    return dict(mesh=encode(p, f), rise=pack(rise), exposure=pack(exposure))


if __name__ == "__main__":
    print(json.dumps(dict(lv=muscle(True), rv=muscle(False)), separators=(",", ":")))
