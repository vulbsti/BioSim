"""Prepare the resolved human enteropeptidase core for the brush border view.

python3 scripts/molecules/enteropeptidase.py [cached-PDB-directory] > app/body/enteropeptidase.json

Use only the two chains of the active 7WQW reference. The membrane stalk,
the activation peptide, and the movement are drawn separately in the viewer.
"""
import json
import numpy as np

from iron import source, pdb, point, direction, pieces, projection


def coordinates():
    structure = source("7WQW")
    base, base_helices = pdb(structure, "A")
    light, light_helices = pdb(structure, "B")
    assert len(base) == 261 and len(light) == 235
    serine = {r[12:16].strip(): point(r) for r in structure
              if r.startswith("ATOM") and r[21:26] == "B 971"}
    origin = serine["OG"]
    # Face the exposed cleft to the right. Keep the end of the resolved
    # heavy chain below it to show where the rest of the anchor continues.
    vectors = np.array([*base.values(), *light.values()]) - origin
    weights = np.exp(-np.linalg.norm(vectors, axis=1) / 4)
    x = direction(-(vectors * weights[:, None]).mean(0))
    z = direction(np.cross(x, origin - base[524]))
    y = np.cross(z, x)
    c, s = np.cos(.59), np.sin(.59)
    view = np.array([c * x - s * z, y, s * x + c * z]).T
    return {
        "base": pieces(base, base_helices, origin, view),
        "light": pieces(light, light_helices, origin, view),
        "tip": [projection((serine[key] - origin) @ view) for key in ("CA", "CB", "OG")],
    }


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
