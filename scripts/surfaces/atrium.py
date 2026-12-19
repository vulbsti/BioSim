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

import numpy as np

from solid import boundary, encode, heart_grid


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
    start = np.array([-65, -58, -73])
    step = .46
    grid, occupancy = heart_grid(start, [69, 37, 13], step)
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
    return boundary(space, start, step, 20800)


if __name__ == "__main__":
    print(json.dumps({"atrium": encode(*surface()), "inlets": PORTS}, separators=(",", ":")))
