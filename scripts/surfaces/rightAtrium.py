# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.2.6", "scipy==1.16.3", "scikit-image==0.25.2", "fast-simplification==0.1.12"]
# ///
"""Surface of the systemic venous inlet and right atrium.

Run at the root
uv run --python 3.12 scripts/surfaces/rightAtrium.py > app/body/rightAtriumShell.json

BodyParts3D, see public/ATTRIBUTION.md. Local positions in mm. The three
parts share open boundaries. Join them along their measured common axis,
keeping only the adjacent portions of the veins. No smaller tributaries.
"""

import json

import numpy as np

from solid import boundary, encode, heart_grid


def surface():
    start = np.array([-59, -164, -35])
    step = .45
    (x, y, z), occupancy = heart_grid(start, [-10, 61, 37], step)
    space = occupancy(2424)
    for n in (3645, 3441):
        space |= occupancy(n)
    # Longitudinal seams at the two joins are nearly coaxial. Keep a
    # continuous open centre even where the original caps overlap.
    radius2 = (x + 35.35)**2 + (z + 7)**2
    space |= (radius2 < 10.6**2) & (y > -85) & (y < 36)
    space &= (y > -99) & (y < 49)
    return boundary(space, start, step, 23600)


if __name__ == "__main__":
    print(json.dumps({"atrium": encode(*surface())}, separators=(",", ":")))
