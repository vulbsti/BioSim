"""Recover anatomical labels on smoothed BodyParts3D display surfaces.

Run from the project root with Blender 5.2:
  blender -b -t 2 -P scripts/surfaces/regions.py

The atlas licence and changes are described in public/ATTRIBUTION.md.
Store the end (exclusive) and label of each run of display triangles.
No new geometry, image segmentation or patient data.
"""
from collections import Counter, defaultdict
from functools import lru_cache
import gzip
import json
from pathlib import Path
from string import ascii_letters
import struct

from mathutils.bvhtree import BVHTree
import numpy as np

root = Path("public/models")
atlas = json.loads((root / "atlas.json").read_text())
parts = {int(p["id"][2:]): p for p in atlas["parts"] if p["id"][2:].isdigit()}


@lru_cache(None)
def chunk(k):
    return Path("public" + atlas["chunks"][k]["url"]).read_bytes()


def source_tree(source):
    points, faces, labels = [], [], []
    for label, ids in source.items():
        for pid in ids:
            p = parts[pid]
            data = chunk(p["chunk"])
            base = len(points)
            pos = np.frombuffer(data, "<f4", p["vertexCount"]*3, p["positions"])
            tri = np.frombuffer(data, "<u4", p["indexCount"], p["indices"])
            points.extend((pos.reshape(-1, 3) * 1000).tolist())
            faces.extend((tri.reshape(-1, 3) + base).tolist())
            labels.extend([label] * (len(tri)//3))
    tree = BVHTree.FromPolygons(points, faces, all_triangles=True)
    return lambda point: labels[tree.find_nearest(point)[2]]


def decode(name):
    b = gzip.decompress((root / "surfaces" / (name + ".bin.gz")).read_bytes())
    tag, n, k = struct.unpack_from("<4sII", b)
    assert tag == b"BSF1"
    xyz = np.frombuffer(b, "<u2", n * 3, 12).reshape(3, n)
    pos = np.cumsum(xyz, axis=1).astype("<i2").T / 50 + [0, 1200, 0]
    kind = np.frombuffer(b, "u1", n, 12+n*6)
    idx = np.frombuffer(b, "<u2", k, 12+n*9)
    return pos, kind, np.cumsum(idx).astype("<u2").reshape(-1, 3)


def islands(n, tri):
    parent = list(range(n))

    def root(i):
        while i != parent[i]:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for a, b, c in tri.tolist():
        parent[root(c)] = parent[root(b)] = root(a)
    return [root(int(i)) for i in tri[:, 0]]


def export(name, labels):
    runs = []
    for i, label in enumerate(labels):
        assert label
        if runs and runs[-1][1] == label:
            runs[-1][0] = i+1
        else:
            runs.append([i+1, label])
    path = Path("app/body") / (name + "Regions.json")
    path.write_text(json.dumps(runs, separators=(",", ":")) + "\n")
    print(name, len(runs), Counter(labels), flush=True)


def heart():
    pos, tag, faces = decode("heart")
    # The wall retained disconnected source components through subdivision.
    # Vote on whole connected islands. Adjacent vessels are distinct
    # even where the pulmonary artery touches the superior cava.
    pulmonary = json.loads(Path("app/body/atriumShell.json").read_text())["inlets"]
    source = [
        {"wall": [2428], "la": [2438], "ra": [2439]},
        {"aortic": [3413, 3411, 3417, 3483, 3479, 3427],
         **{name: port["ids"] for name, port in pulmonary.items()}},
        {"pulmonary": [2966, 3019, 2924], "svc": [3645], "ivc": [3441]},
        # These arteries kept separate surfaces. Match each intact component
        # to its named trunk. Smaller vessels stay in the network view.
        # FJ2631 (anterior interventricular trunk) has a separate tag below.
        {"left-main": [2737], "right-coronary": [2723], "circumflex": [2649],
         "coronary": [i for i in range(2632, 2738)
                      if i in parts and i not in (2737, 2723, 2649)
                      and not any(s in parts[i]["name"].lower() for s in ("vein", "sinus"))]},
    ]
    closest = [source_tree(s) for s in source]
    island = islands(len(pos), faces)
    votes = defaultdict(Counter)
    labels = []
    kind = tag[faces[:, 0]]
    for key, n, p in zip(island, kind, pos[faces].mean(1).tolist()):
        label = closest[n](p) if n < 4 else {4: "venous", 5: "lad"}[n]
        labels.append(label)
        votes[key][label] += 1

    for i, key in enumerate(island):
        if kind[i] <= 3:
            labels[i] = votes[key].most_common(1)[0][0]
    export("heart", labels)


def liver():
    pos, _, faces = decode("liver")
    # Match the exact source list of build.py. Pairs 1858/2823 and
    # 2409/2822 overlap despite different segment names. Keep them together
    # in one posterior region instead of asserting a numbered boundary.
    groups = {
        "caudate": [2816],
        "lateral": [2818, 2819],
        "medial": [2820],
        "anterior": [2821, 2824],
        "posterior": [1858, 2409, 2822, 2823],
    }
    source = {i for i, p in parts.items() if p["name"].startswith("Hepatovenous segment")
              or p["name"] == "Caudate lobe of liver"}
    assert source == {i for ids in groups.values() for i in ids}
    closest = source_tree(groups)
    export("liver", [closest(p) for p in pos[faces].mean(1).tolist()])


def brain():
    pos, tag, faces = decode("brain")
    # Match build.py. Label each side separately, including the exposed
    # white matter. One label for each level of the stem across the midline.
    cortex = {}
    for side, white, orbital in (("left", 1758, 1793), ("right", 1806, 1794)):
        keys = [i for i, p in parts.items() if 1732 <= i <= 1842 and
                (side in p["name"].lower() or i == orbital) and
                any(s in p["name"] for s in ("gyrus", "lobule", "occipital lobe", "insula"))]
        assert len(keys) == 18
        cortex[side] = source_tree({i: [i] for i in keys+[white]})
    stem = source_tree({1769: [1769, 1831], 1770: [1770, 1817], 1775: [1775, 1822]})
    labels = []
    for i, (kind, p) in enumerate(zip(tag[faces[:, 0]], pos[faces].mean(1).tolist())):
        if kind == 6:
            left = i < 48800
            assert (p[0] > -3) if left else (p[0] < 3)
            labels.append(cortex["left" if left else "right"](p))
        elif kind == 7:
            labels.append(1781)
        else:
            assert kind == 8
            labels.append(stem(p))
    # Many short runs. One letter per triangle is smaller and allows
    # regrouping the draw index without splitting the shared vertices.
    keys = sorted(set(labels))
    text = "".join(ascii_letters[keys.index(i)] for i in labels)
    path = Path("app/body/brainRegions.json")
    path.write_text(json.dumps({"keys": keys, "faces": text}) + "\n")
    print("brain", len(keys), len(text), flush=True)


heart()
liver()
brain()
