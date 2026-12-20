"""Reconstruct a connected educational view from the packaged bronchial trees.

uv run --python 3.12 --with numpy==2.2.6 --with scipy==1.16.3 --with scikit-image==0.25.2 \
    --with fast-simplification==0.1.12 scripts/surfaces/bronchi.py

The BodyParts3D branch groups are closed separately. The paths and inner
lining produced here approximate continuity between those surface models.
Positions are in atlas millimetres. See public/ATTRIBUTION.md.
"""
from pathlib import Path
import json
import base64
import zlib
from nasal import pack

import fast_simplification
import numpy as np
from scipy import ndimage as ndi, sparse
from scipy.spatial import cKDTree
from skimage import measure

base = Path("public/models")
atlas = json.loads((base / "atlas.json").read_text())
step = 0.64
origin = np.array([-120.361, 1200.126, -90.246])
shape = (384, 370, 280)


def atlas_cast():
    # Keep the first id of each named segment, as in groupBranches().
    parts = {p["id"]: p for p in atlas["parts"]}
    names, files = {}, {}
    volume = np.zeros(shape, dtype=np.uint16)
    for key in range(2441, 2542):
        p = parts["FJ" + str(key)]
        n = names.setdefault(p["name"], key)
        path = base / Path(atlas["chunks"][p["chunk"]]["url"]).name
        if path not in files:
            files[path] = path.read_bytes()
        data = files[path]
        x = np.frombuffer(data, "<f4", 3 * p["vertexCount"], p["positions"])
        f = np.frombuffer(data, "<u4", p["indexCount"], p["indices"])
        v = x.reshape(-1, 3).astype(float) * 1000
        # Use the last part of the trachea as a single inlet to both sides.
        if n == 2541:
            v[:, 1] = np.minimum(v[:, 1], 1399)
        paint(volume, n, v, f.reshape(-1, 3))
    return volume


def paint(volume, n, v, tri):
    # Same column parity test as airways.py. Fill each closed part on its own
    # grid, so overlapping end caps do not cancel out.
    start_at = np.floor((v.min(0) - origin) / step).astype(int) - 2
    end_at = np.ceil((v.max(0) - origin) / step).astype(int) + 3
    if (start_at < 0).any() or (end_at > shape).any():
        raise ValueError((n, start_at, end_at))
    offset = origin + start_at * step
    grid = np.zeros(end_at - start_at, dtype=np.uint8)
    lower = (v[tri].min(axis=1) - offset) / step
    upper = (v[tri].max(axis=1) - offset) / step
    for i in range(grid.shape[0]):
        ids = np.flatnonzero((lower[:, 0] < i) & (upper[:, 0] >= i))
        if not len(ids):
            continue
        start = np.ceil(lower[ids, 1]).astype(int)
        count = np.floor(upper[ids, 1]).astype(int) - start + 1
        j = np.arange(count.sum()) + np.repeat(start - count.cumsum() + count, count)
        p = v[tri[np.repeat(ids, count)]]
        a, b, c = p[:, 0], p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]
        dx = offset[0] + i * step - a[:, 0]
        dy = offset[1] + j * step - a[:, 1]
        det = b[:, 0] * c[:, 1] - b[:, 1] * c[:, 0]
        good = np.abs(det) > 1e-9
        det[~good] = 1.0
        u = (dx * c[:, 1] - dy * c[:, 0]) / det
        w = (b[:, 0] * dy - b[:, 1] * dx) / det
        valid = good & (u >= 0) & (w >= 0) & (u + w < 1)
        k = np.ceil((a[:, 2] + b[:, 2] * u + c[:, 2] * w - offset[2]) / step).astype(
            int
        )
        np.add.at(grid[i], (j[valid], k[valid]), 1)
    grid = grid.cumsum(axis=2) % 2
    # Reject open rows.
    grid[grid[:, :, -1] > 0] = 0

    view = volume[tuple(map(slice, start_at, end_at))]
    view[grid > 0] = n


def surface_field(volume):
    # Bridge small gaps between the independent caps. A soft threshold
    # keeps the larger named continuations and loses very small tips.
    field = ndi.gaussian_filter((volume > 0).astype("f"), sigma=1.65, truncate=3)
    return field


def centerlines(volume, field):
    mask = field > 0.33
    vox = np.argwhere(mask)
    parts = volume[mask]
    surface = np.argwhere(mask ^ ndi.binary_erosion(mask))
    margin = cKDTree(surface).query(vox, workers=4)[0] + 0.7
    points = origin + vox * step
    root = np.argmin(np.linalg.norm(points - [-0.25, 1384, -11.7], axis=1))
    # A route near the centre is cheaper than shortcuts along the wall.
    a, b = cKDTree(vox).query_pairs(1.74, output_type="ndarray").T
    lengths = np.linalg.norm(vox[a]-vox[b], axis=1)
    weights = lengths / ((margin[a]+margin[b])*0.5)**3.5
    graph = sparse.coo_matrix((weights, (a,b)), shape=(len(vox),len(vox))).tocsr()
    cost, prev = sparse.csgraph.dijkstra(
        graph, directed=False, indices=root, return_predecessors=True
    )
    return points, cost, prev, margin*step, parts, root


def trace(n, points, cost, prev, margin, parts, root):
    ids = np.flatnonzero((parts == n) & np.isfinite(cost))
    if not len(ids):
        raise ValueError(f"No connection to {n}")
    inlet = points[ids[np.argmin(cost[ids])]]
    r = np.linalg.norm(points[ids]-inlet, axis=1)
    # Look many diameters past the inlet. Prefer a little room to turn.
    room = margin[ids] >= 1.55
    w = ids[room & (r > min(35, 0.76*r[room].max()))]
    end = w[np.argmin(cost[w] / (margin[w] + 2))]
    path = [end]
    while path[-1] != root:
        path.append(prev[path[-1]])
    return np.array(path[::-1])


def artifact():
    volume = atlas_cast()
    field = surface_field(volume)
    samples = centerlines(volume, field)
    points, cost, prev, margin, parts, root = samples
    tracks, guides = {}, {}
    for n in sorted(set(parts) - {0, 2541, 2450, 2539}):
        path = trace(n, *samples)
        if margin[path].min() < 1.1:
            raise ValueError(f"Too close to the wall in {n}")
        # Filter out the voxel stair steps. Retain a station every ~2 mm.
        guide = ndi.gaussian_filter1d(points[path], 2.45, axis=0, mode="nearest")
        stations = np.unique(np.r_[0:len(path):3, len(path)-1])
        tracks[int(n)] = np.round(np.column_stack([guide, margin[path]])[stations], 2).tolist()
        guides[int(n)] = path

    # The first departure on this side and the last shared fork are
    # at different distances on every path. Look forward from just
    # upstream of the split instead of using a fixed slider fraction.
    landmarks = {}
    for n, path in guides.items():
        d = np.r_[0, np.linalg.norm(np.diff(points[path], axis=0), axis=1).cumsum()]
        shared = [d[len(np.intersect1d(path, other))-1]
                  for m, other in guides.items()
                  if n != m and points[path[-1],0]*points[other[-1],0] > 0]
        landmarks[n] = [round(70 * min(shared)/d[-1]), round(100*(max(shared)-6)/d[-1])]

    # Keep the connected component containing the trachea. The viewer
    # looks out from the air, hence the inward winding.
    coords = np.rint((points[~np.isfinite(cost)]-origin)/step).astype(int)
    field[tuple(coords.T)] = 0
    v, f, *_ = measure.marching_cubes(field, 0.33, allow_degenerate=False)
    v = v.astype(float)*step + origin
    v, f = fast_simplification.simplify(v.copy(), f.copy(), target_count=28500)
    # The package codec indexes unique quantized points in lexical order.
    shift = np.array([0, 1350, 0])
    surface = pack(v - shift, f)
    vertices, indices = np.unique(np.rint((v[f] - shift)*100).reshape(-1, 3),
                                    return_inverse=True, axis=0)
    vertices = vertices/100 + shift
    ids = np.flatnonzero(parts)
    owners = parts[ids[cKDTree(points[ids]).query(vertices)[1]]]
    # Distance on the connected wall rather than distance through the
    # surrounding lung. This also lets bands follow a returning branch.
    f = indices.reshape(-1, 3)
    edges = np.column_stack([f.ravel(), np.roll(f, -1, axis=1).ravel()])
    a, b = np.unique(np.sort(edges, axis=1), axis=0).T
    lengths = np.linalg.norm(vertices[a]-vertices[b], axis=1)
    graph = sparse.coo_matrix((lengths,(a,b)), shape=(len(vertices),len(vertices))).tocsr()
    seeds = np.flatnonzero((owners==2541) & (vertices[:,1] > 1393))
    d = sparse.csgraph.dijkstra(graph, directed=False, indices=seeds, min_only=True)
    if not np.all(np.isfinite(d)) or np.max(d) >= 327:
        raise ValueError("Disconnected or too long")
    def encode(x):
        return base64.b64encode(zlib.compress(x.tobytes(), 9)).decode()
    return {
        "surface": surface,
        "owners": encode((owners-2440).astype("u1")),
        "distance": encode(np.rint(d*100).astype("<u2")),
        "stops": landmarks,
        "paths": tracks,
    }


if __name__ == "__main__":
    data = artifact()
    Path("app/body/bronchialCast.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
