# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.2.6", "scipy==1.16.3", "scikit-image==0.25.2", "fast-simplification==0.1.12"]
# ///
"""Build the continuous lumen of the pulmonary outflow.

From the root run
uv run --python 3.12 scripts/surfaces/pulmonary.py > app/body/trunkShell.json

BodyParts3D FJ2423, FJ2966, FJ3019, FJ2924. See public/ATTRIBUTION.md.
The anatomy above and below the valve is stored in separately capped
meshes. Join them with a short cuff fitted to the moving leaflet geometry.
"""

import json
import re
from pathlib import Path

import numpy as np
from scipy.interpolate import CubicHermiteSpline

from solid import boundary, encode, heart_grid


def ring():
    # Sample the same angular profile, directions and tangents used by
    # valveLeaflet. Reading the source avoids maintaining two valve fits.
    section = Path("app/pulse/valveSeat.ts").read_text().split("  pulmonary: {", 1)[1]

    def read(key):
        return np.array(json.loads(re.search(rf"{key}: (\[.*?\])", section)[1]))

    z = read("normal")
    z /= np.linalg.norm(z)
    x = np.cross([0, 1, 0], z)
    x /= np.linalg.norm(x)
    radius = read("radius")
    gradients = (np.roll(radius, -1) - np.roll(radius, 1)) / 2
    divisions = np.arange(len(radius) + 1)
    profile = CubicHermiteSpline(divisions, np.r_[radius, radius[0]], np.r_[gradients, gradients[0]])
    return read("origin"), [x, np.cross(z, x), z], profile


def surface():
    start, step = np.array([-83, -80, -69]), .53
    grid, occupancy = heart_grid(start, [63, 46, 58], step)
    x, y, z = grid
    # Include the proximal arterial bifurcation, with the next branches
    # outside the camera path. The truncation planes are hidden in blood.
    arteries = occupancy(2966) | occupancy(3019) | occupancy(2924)
    space = (arteries & (x > -52) & (z > -47)) | (occupancy(2423) & (y > -44))

    center, basis, radius = ring()
    q = [v-a for v, a in zip(grid, center)]
    i, j, k = [sum(w*d for w, d in zip(axis, q)) for axis in basis]
    mask = (i*i+j*j < 22**2) & (k >= -16) & (k <= 12)
    theta = np.arctan2(j[mask], i[mask]) / (np.pi / 8) % 16
    # Blend the atlas to the valve over the last few mm at each end.
    h = k[mask]
    weight = np.minimum(np.clip((h+16)/5, 0, 1), np.clip((12-h)/8, 0, 1))
    ring_radius = radius(theta) - .24 + .4*np.sin(h*.48)
    space[mask] = np.hypot(i[mask], j[mask]) <= (
        ring_radius + (np.where(space[mask], 20, -20) * (1-weight)))
    return boundary(space, start, step, 17200)


if __name__ == "__main__":
    print(json.dumps({"trunk": encode(*surface())}))
