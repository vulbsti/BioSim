"""Prepare the red-cell gas exchange reference structures.

uv run scripts/molecules/carbon.py [PDB directory] > app/body/carbonFold.json
Only matching resolved residues move. Coordinates in tenths of an angstrom.
"""
# /// script
# dependencies = [
#   "numpy==2.5.5", "scipy==1.18.1", "scikit-image==0.26.0", "fast-simplification==0.2.0"
# ]
# ///
import json
from scipy.spatial import cKDTree
from hemoglobin_surface import reduce_surface

import numpy as np

from iron import DIGEST, direction, pdb, pieces, point, projection, source

DIGEST.update({
    "3D92": "b0779581bc35bf3d691079b0124fb2d421148b3e10e88c7498d4a85c9936828d",
    "8T45": "86117c97d88019842d5a0eb8df602be91b68bc55ff76ae17f89988d7412b2b05",
    "8T47": "d8047c77156aa52af6c6f4f9f93dd9986697ccd656200634ea7b9e04d9ebc9a3",
})


def atoms(rows, key):
    return [r for r in rows if r.startswith("HETATM") and r[17:20].strip() == key]


def enzyme():
    rows = source("3D92")
    trace, helices = pdb(rows, "A")
    zinc = point(atoms(rows, "ZN")[0])
    # The deposited enzyme contains two CO2 molecules. Use the one
    # beside zinc and orient the view toward this mouth of the pocket.
    carbon = min((point(r) for r in atoms(rows, "CO2") if r[12:16].strip() == "C"),
                 key=lambda p: np.linalg.norm(p - zinc))
    assert np.linalg.norm(carbon - zinc) < 4
    origin = np.mean(list(trace.values()), 0)
    z = direction(carbon - origin)
    x = direction(np.cross([0, 1, 0], z))
    view = np.stack([x, np.cross(z, x), z], axis=1)
    heavy = np.stack([(point(r) - origin) @ view for r in rows if r.startswith("ATOM  ")
                      and r[21] == "A" and r[16] in " A" and r[76:78].strip() != "H"])
    return {"runs": pieces(trace, helices, origin, view),
            "surface": reduce_surface(heavy, cKDTree(heavy)),
            "zinc": projection((zinc - origin) @ view),
            "carbon": projection((carbon - origin) @ view)}


def exchanger():
    inward, outward = source("8T45"), source("8T47")
    states = [[pdb(model, chain)[0] for chain in "AB"] for model in (inward, outward)]
    common = sorted(set.intersection(*(set(c) for pair in states for c in pair)))
    # Fit the dimer interface. Leave both alternating-access cores free.
    segments = [(518, 546), (570, 593), (785, 800), (804, 813), (830, 852)]
    interface = [i for i in common if any(a <= i <= b for a, b in segments)]
    a, b = [np.array([p[i] for p in pair for i in interface]) for pair in states]
    ca, cb = a.mean(0), b.mean(0)
    u, _, vt = np.linalg.svd((a - ca).T @ (b - cb))
    rotate = u @ vt
    assert np.linalg.det(rotate) > .999
    assert np.sqrt(np.mean(np.sum(((a - ca) @ rotate - b + cb)**2, 1))) < 3
    # The two glycosylated loops face plasma. The two halves of the
    # dimer define the horizontal axis, with an orthogonal depth.
    heads = np.mean([point(r) for r in atoms(outward, "NAG")], 0)
    ab = [np.mean([p[i] for i in common], 0) for p in states[1]]
    x = direction(ab[1] - ab[0])
    origin = np.mean([p[i] for p in states[1] for i in interface if i < 800], 0)
    z = direction(np.cross(x, heads - origin))
    view = np.stack([x, np.cross(z, x), z], axis=1)

    def place(p):
        return projection((p - origin) @ view)

    def partner(j, chain):
        start, finish = (state[j] for state in states)
        _, helices = pdb(outward, chain)
        last = -2
        runs = []
        for i in common:
            if i != last+1 or any(np.linalg.norm(p[i] - p[last]) > 5 for p in (start, finish)):
                runs.append([])
            runs[-1].append(i)
            last = i
        ion = next(point(r) for r in atoms(outward, "CO3")
                   if r[21] == chain and r[12:16].strip() == "C")
        return {
            "site": place(ion),
            "runs": [{
                "start": ids[0],
                "inward": [place((start[i] - ca) @ rotate + cb) for i in ids],
                "outward": [place(finish[i]) for i in ids],
                "helices": [[max(0, l - ids[0]), min(len(ids)-1, r - ids[0])]
                            for l, r in helices if r > ids[0] and l < ids[-1]],
            } for ids in runs if len(ids) > 1],
        }
    return [partner(i, chain) for i, chain in enumerate("AB")]


if __name__ == "__main__":
    print(json.dumps({"enzyme": enzyme(), "exchange": exchanger()}, separators=(",", ":")))
