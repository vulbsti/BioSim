# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.2.6", "scipy==1.16.3", "scikit-image==0.25.2", "fast-simplification==0.1.12"]
# ///
"""Join the left atrial blood space and four pulmonary vein openings.

Run at the root
uv run --python 3.12 scripts/surfaces/atrium.py > app/body/atriumShell.json

BodyParts3D, see public/ATTRIBUTION.md. Local positions in mm. The atlas
stores the chamber and venous trees as separate capped meshes. The inlet
axes and radii are fitted by hand at their facing sections. Short sleeves
join them through their caps. Only the proximal tributaries are retained.
"""

import json
import sys
from pathlib import Path

import numpy as np
from fast_simplification import simplify
from scipy import ndimage
from skimage.measure import marching_cubes

from solid import encode, inside


PORTS = {
    "leftUpper": dict(origin=[14.4, 0.4, -38.7], vector=[0.83, 0.14, 0.53],
                       radius=5.15, ids=[2925, 2933]),
    "leftLower": dict(origin=[23, -25.8, -44.6], vector=[0.89, -0.39, 0.19],
                       radius=5.2, ids=[2944, 2955, 2950]),
    "rightUpper": dict(origin=[-34, -16, -31], vector=[-0.86, 0.46, 0.19],
                       radius=5.1, ids=[3020]),
    "rightLower": dict(origin=[-27.4, -29.1, -35.4], vector=[-0.89, -0.3, -0.33],
                       radius=5.25, ids=[3040]),
}


def surface():
    folder = Path("public/models")
    atlas = json.loads((folder / "atlas.json").read_text())
    parts = {p["id"]: p for p in atlas["parts"]}
    start = np.array([-65, -58, -73])
    step = .46
    shape = np.ceil(([69, 37, 13]-start) / step).astype(int)
    coords = np.ogrid[tuple(slice(0, n) for n in shape)]
    grid = [v * step + x for v, x in zip(coords, start)]

    def occupancy(number):
        p = parts["FJ"+str(number)]
        data = (folder / f"body-{p['chunk']}.bin").read_bytes()
        v = np.frombuffer(data, "<f4", 3*p["vertexCount"], p["positions"])
        v = v.reshape(-1, 3).astype(float) * 1000 - [20, 1332, 22]
        f = np.frombuffer(data, "<u4", p["indexCount"], p["indices"]).reshape(-1, 3)
        ijk = (v - start) / step
        lo = np.floor(ijk.min(0)).astype(int) - 2
        hi = np.ceil(ijk.max(0)).astype(int) + 2
        assert np.all(lo >= 0) and np.all(hi < shape)
        out = np.zeros(shape, bool)
        out[tuple(map(slice, lo, hi))] = inside((ijk-lo)[f], hi-lo)
        return out

    space = occupancy(2425)
    for port in PORTS.values():
        delta = [a - b for a, b in zip(grid, port["origin"])]
        axis = port["vector"] / np.linalg.norm(port["vector"])
        along = sum(a*b for a, b in zip(delta, axis))
        dist2 = sum(a*a for a in delta)
        for number in port["ids"]:
            space |= occupancy(number) & (dist2 < 28**2)
        radius = port["radius"] + np.clip(-along/8, 0, 1)*1.1
        space |= (dist2-along**2 < radius**2) & (along >= -13) & (along <= 9)
    soft = ndimage.gaussian_filter(ndimage.binary_fill_holes(space).astype(np.float32), 1.85)
    labels, _ = ndimage.label(soft >= .5)
    main = np.argmax(np.bincount(labels.ravel())[1:])+1
    soft[(labels != 0) & (labels != main)] = 0
    soft[ndimage.binary_fill_holes(soft >= .5) & (soft < .5)] = 1
    p, f, _, _ = marching_cubes(soft, .5, allow_degenerate=False)
    p, f = simplify(p * step + start, f, target_count=20800, agg=5)
    p, remap = np.unique(np.round(p, 2), axis=0, return_inverse=True)
    f = remap[f]
    f = f[(np.diff(np.sort(f, axis=1), axis=1) > 0).all(axis=1)]
    volume = np.linalg.det(p[f]).sum() / 6
    if volume < 0:
        f = f[:, ::-1]
    edges = np.sort(np.vstack([f[:, [0,1]], f[:, [1,2]], f[:, [2,0]]]), axis=1)
    _, counts = np.unique(edges, axis=0, return_counts=True)
    assert np.all(counts == 2)
    assert len(p) - len(counts) + len(f) == 2
    assert len(np.unique(p, axis=0)) == len(p)
    assert np.all(np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]], p[f[:,2]]-p[f[:,0]]),axis=1) > 0)
    print("Closed surface in mm³", abs(volume), file=sys.stderr)
    return p, f


if __name__ == "__main__":
    print(json.dumps({"atrium": encode(*surface()), "inlets": PORTS}, separators=(",", ":")))
