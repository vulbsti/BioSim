"""Recover display traces of insulin binding, muscle signaling and GLUT4.

python3 scripts/molecules/muscle.py > app/body/muscleProteins.json

Only the resolved protein backbone guides the illustration. Neither a
chemical structure converter nor a model of transport or molecular binding.
See public/ATTRIBUTION.md for authors, entries and limitations.
"""

import json
import math
import sys
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen


def source(code, digest):
    if len(sys.argv) > 1:
        raw = (Path(sys.argv[1]) / f"{code}.pdb").read_bytes()
    else:
        with urlopen(
            f"https://files.rcsb.org/download/{code}.pdb", timeout=30
        ) as stream:
            raw = stream.read()
    if sha256(raw).hexdigest() != digest:
        raise ValueError(f"Check new source revision of {code} before rebuilding")
    return raw.decode("ascii").splitlines()


def split(lines, name, project):
    # Keep gaps. In particular do not bridge unresolved receptor domains
    # or the alpha and beta traces of each insulin in the structural model.
    helices = [
        (int(r[21:25]), int(r[33:37]))
        for r in lines
        if r.startswith("HELIX ") and r[19] == name
    ]
    last = -99
    previous = []
    chains = []
    for line in lines:
        if not (
            line.startswith("ATOM  ")
            or line.startswith("HETATM")
            and line[17:20] in {"PTR", "TPO"}
        ):
            continue
        if line[21] != name or line[16] not in " A":
            continue
        if line[12:16].strip() != "CA":
            continue
        i = int(line[22:26])
        xyz = [float(line[j : j + 8]) for j in (30, 38, 46)]
        if i != last + 1 or math.dist(xyz, previous) > 5:
            chains.append({"trace": [], "helices": []})
            start = i
        last = i
        previous = xyz
        chain = chains[-1]
        chain["trace"].append([round(10 * v) for v in project(*xyz)])
        chain["helices"] = [
            [a - start, min(b, i) - start] for a, b in helices if start <= a <= i
        ]
    return chains


def upright(x, y, z):
    # 6PXV has two membrane-proximal ends at z ~245 angstrom.
    a = (x - 160.5) * 0.8 - (y - 160.5) * 0.6
    b = (x - 160.5) * 0.6 + (y - 160.5) * 0.8
    return a, 245 - z, b


def across(x, y, z):
    # Orient the bundle of transmembrane helices with the cytosolic
    # portions below the bilayer. The membrane itself is reconstructed.
    a = (x - 107.2) * 0.96 - (z - 105) * 0.28
    b = (x - 107.2) * 0.28 + (z - 105) * 0.96
    return -(y - 101.5), a, b


def single_domain(code, digest):
    # Chain A only. Keep each structure in its own coordinate system.
    # These separate experimental models are not a measured complex.
    chains = split(source(code, digest), "A", lambda x, y, z: (x, y, z))
    points = [p for piece in chains for p in piece["trace"]]
    for axis in range(3):
        mid = round(sum(p[axis] for p in points) / len(points))
        for p in points:
            p[axis] -= mid
    return chains


if __name__ == "__main__":
    r = source(
        "6PXV", "e8dddad8ccf1cbadee83f2a5cd337b13b1c644559aabe1356ed505488eac94dd"
    )
    g = source(
        "7WSM", "9090b28bb33bfe25e4eb655ead30548eb11ea5fee456de25fa55f3757ad43bae"
    )
    k_domain = source(
        "1IR3", "83f1a55aa06d6fcd1fb357ee4aa9514de9da80df3af233d28d57d13abf7cef1f"
    )
    parts = {k: split(r, k, upright) for k in "ACDEFG"}
    parts["glut"] = split(g, "A", across)
    parts["kinase"] = split(
        k_domain, "A", lambda x, y, z: (y - 28.226, -x - 58.563, z + 6.542)
    )
    parts["akt"] = single_domain(
        "1O6K", "d497c712169d8b6bdd3bd741732dc6214db8093b5ed4d37d27b6862946735f92"
    )
    parts["tbc"] = single_domain(
        "3QYB", "7ed6579f8d7946bb602c6c96040bae77b439a842a84ef0435c04f46d93802ca9"
    )
    parts["rab"] = single_domain(
        "4LHW", "5ffb50287ce202813e88972ad5557bee3e10ba73c8cf6746a920f94bc1716867"
    )
    counts = [sum(len(p["trace"]) for p in group) for group in parts.values()]
    if counts != [823, 823, 48, 48, 44, 44, 464, 303, 318, 297, 171]:
        raise ValueError(counts)
    # Positions in tenths of an angstrom.
    print(json.dumps(parts, separators=(",", ":")))
