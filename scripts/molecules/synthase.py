"""Extract the resolved protein backbone of human ATP synthase and oxidase.

python3 scripts/molecules/synthase.py > app/body/atpSynthase.json
python3 scripts/molecules/synthase.py 5Z62 > app/body/oxidase.json
Pass 8H9S or 5Z62, then optionally a local uncompressed CIF. Only the checked
entry's regular ATOM and HELX_P rows are used. This is not a CIF reader.
See public/ATTRIBUTION.md for authors and display limitations.
"""

from collections import defaultdict
import gzip
from hashlib import sha256
import json
import math
from pathlib import Path
import sys
from urllib.request import urlopen


def source(code):
    if len(sys.argv) > 2:
        raw = Path(sys.argv[2]).read_bytes()
    else:
        url = f"https://files.rcsb.org/download/{code}.cif.gz"
        with urlopen(url, timeout=40) as fh:
            raw = gzip.decompress(fh.read())
    digest = {
        "8H9S": "8125baa6e3319d70ff30f7685b0be9690364a06b8868c9f29c5892fb30c45f10",
        "5Z62": "c9401e6cbf48cb0fd0cc8df22f233fd2d894c295be9e144b03781324cb02adfa",
    }[code]
    if sha256(raw).hexdigest() != digest:
        raise ValueError(f"Check the new {code} revision before rebuilding")
    return raw.decode("utf8").splitlines()


def sub(a, b):
    return [v - w for v, w in zip(a, b)]


def unit(v):
    return [x / math.hypot(*v) for x in v]


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return [y * w - z * v, z * u - x * w, x * v - y * u]


def build(code, lines):
    sites, helices = defaultdict(list), defaultdict(list)
    for row in lines:
        if row.startswith("HELX_P "):
            w = row.split()
            helices[w[4]].append((int(w[5]), int(w[9])))
        if not row.startswith("ATOM "):
            continue
        w = row.split()
        if w[3] == "CA" and w[4] in (".", "A"):
            sites[w[6]].append((int(w[8]), list(map(float, w[10:13]))))

    def mean(keys):
        group = [p for key in keys for _, p in sites[key]]
        return [sum(v) / len(group) for v in zip(*group)]

    if code == "8H9S":
        # Orient from the eight c chains to the head, with subunit a at
        # positive X. Coordinates in tenths of an angstrom.
        origin = mean("MNOPQRST")
        y = unit(sub(mean("DEFGHI"), origin))
        z = unit(cross(sub(mean("W"), origin), y))
        x = unit(cross(y, z))
    else:
        # Place the copper-containing COX2 domain on the lumen side.
        # Orient the illustrated membrane in the XZ plane.
        origin = [327, 327, 255]
        x, y, z = [-1, 0, 0], [0, 0, 1], [0, 1, 0]

    def project(point):
        delta = sub(point, origin)
        return [round(10 * sum(v * w for v, w in zip(axis, delta))) for axis in (x, y, z)]

    def traces(key):
        runs = []
        last, previous = -100, []
        for residue, point in sites[key]:
            if residue != last + 1 or math.dist(point, previous) > 5:
                runs.append([])
            runs[-1].append((residue, point))
            last, previous = residue, point
        for run in runs:
            if len(run) == 1:
                continue
            start, stop = run[0][0], run[-1][0]
            yield {
                "path": [project(point) for _, point in run],
                "helix": [
                    [max(lo, start) - start, min(hi, stop) - start]
                    for lo, hi in helices[key] if hi >= start and lo <= stop
                ],
            }

    # Label asym IDs, distinct from author chain names. Omit the bound
    # inhibitor (K), lipids, ligands and ions from this synthesis diagram.
    return {key: list(traces(key)) for key in sites if code == "5Z62" or key != "K"}


if __name__ == "__main__":
    entry = sys.argv[1] if len(sys.argv) > 1 else "8H9S"
    if entry not in ("8H9S", "5Z62"):
        raise ValueError("Select 8H9S or 5Z62")
    print(json.dumps(build(entry, source(entry)), separators=(",", ":")))

