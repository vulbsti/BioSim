"""Place peripheral nerve curves in BioSim's atlas space.

Run after nerve_curves.py with Python, NumPy and SciPy from the repo root:
    python scripts/surfaces/register_nerves.py <outside-repository>/raw.json app/body

This conversion and the exported nerve atlas are CC BY-SA 4.0.
See public/ATTRIBUTION.md. The coordinate fit is approximate.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
from scipy.interpolate import RBFInterpolator


def counterpart(name):
    side = 'left ' if name.endswith('.l') else 'right ' if name.endswith('.r') else ''
    label = name[:-2].lower() if side else name.lower()
    if label in ('atlas (c1)', 'axis (c2)'):
        return label.split()[0]
    ordinal = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()
    v = re.match(r"vertebra ([clt])(\d+)$", label)
    if v:
        section = {'c': 'cervical', 't': 'thoracic', 'l': 'lumbar'}[v[1]]
        return f'{ordinal[int(v[2])-1]} {section} vertebra'
    p = re.match(r'(.* phalanx of )([a-z]+) finger of (foot|hand)$', label)
    if p:
        toes = ['big toe', 'second toe', 'third toe', 'fourth toe', 'little toe']
        fingers = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger']
        names = toes if p[3] == 'foot' else fingers
        return p[1]+side+names[ordinal.index(p[2])]
    return side+label


def registration(bones, bp):
    source, target, names = [], [], []
    for name, points in bones.items():
        key = counterpart(name)
        if key not in bp or 'tooth' in key or 'cartilage' in key:
            continue
        a, b = np.array(points), bp[key]
        delta = np.linalg.norm(np.ptp(a, axis=0)-np.ptp(b, axis=0))
        if delta > 37 or np.linalg.norm(a.mean(0)-b.mean(0)) > 66:
            continue
        source.append(a.mean(0))
        target.append(b.mean(0))
        names.append(key)
    return np.array(source), np.array(target), names


def region(label, groups):
    if any("upper limb" in key for key in groups) or "brachial plexus" in label.lower():
        return "arm"
    if any("lower limb" in key for key in groups) or "Lumbosacral plexus" in groups:
        return "leg"
    if label in ("Cauda equina", "Pudendal nerve", "Iliohypogastric nerve") or any(key in label for key in (
        "spinal nerve", "Intercostal", "Sympathetic", "Vagus",
    )):
        return "trunk"
    return "head"


def register(source, output):
    raw = json.loads(Path(source).read_text())
    body = json.loads(Path("public/models/atlas.json").read_text())
    bp = {
        p["name"].lower(): np.array(p["bounds"]) * 1000
        for p in body["parts"] if p["system"] == "skeletal"
    }
    a, b, names = registration(raw["bones"], bp)
    assert len(names) == 177
    # One continuous map for all paths so shared ends remain identical.
    # Minimize landmark error while allowing for changes in reference pose.
    warp = RBFInterpolator(a * .001, b - a, smoothing=.001)
    residual = np.linalg.norm(a + warp(a * .001) - b, axis=1)
    print(len(names), "skeletal bounds centers, median/max residual (mm)", np.round(np.quantile(residual, [.5, 1]), 3))
    rows = {}
    for name, groups, sign, splines in raw["tracks"]:
        # The opposite plantar branch has no side suffix in the source.
        if name == "Common plantar digital branches of medial plantar nerve":
            assert np.vstack(splines)[:, 0].mean() < 0
            name += ".r"
        side = "left" if name.endswith(".l") else "right" if name.endswith(".r") else ""
        label = name[:-2] if side else name
        group = region(label, groups)
        key = re.sub(r"[^a-z0-9]+", "-", (side + " " + label).lower()).strip("-")
        assert key not in rows or name == "Cauda equina"
        row = rows.setdefault(key, dict(label=label, side=side, group=group, paths=[]))
        for curve in splines:
            points = np.array(curve)
            xyz = points[:, :9].reshape(-1, 3)
            located = xyz + warp(xyz * .001)
            # Decimillimetres for knots and handles, hundredths for radii.
            # The renderer magnifies very thin branches for visibility.
            out = np.empty_like(points)
            out[:, :9] = located.reshape(-1, 9) * 10
            out[:, 9] = points[:, 9] * 100
            row["paths"].append(np.rint(out).astype(int).ravel().tolist())
    curves = {k: v.pop("paths") for k, v in rows.items()}
    assert len(rows) == 241 and sum(len(v) for v in curves.values()) == 798
    for name, payload in (("nerveDirectory", rows), ("nerveTracks", curves)):
        text = json.dumps(payload, separators=(",", ":"), sort_keys=True)
        (Path(output) / (name + ".json")).write_text(text + "\n")


if __name__ == "__main__":
    register(*sys.argv[1:])
