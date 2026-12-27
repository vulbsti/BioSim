"""Reduce the two human BSEP references for a visual comparison.

python3 scripts/molecules/bsep.py [PDB directory] > app/body/bsepFold.json
Coordinates in tenths of an angstrom. No predicted contacts or dynamics.
"""
import json

import numpy as np

from iron import DIGEST, direction, pdb, point, projection, source

DIGEST.update({
    "7E1A": "230e8c69591cc3ec2217a8b33f3bdcf575765919141d0bb132549f04e9874909",
    "8PMJ": "a0755f4e126b4469635da71bc1413e6a127291fa68cac731442f31f1a28f960c",
})


def ligand(rows, key, transform):
    atoms = [r for r in rows if r.startswith("HETATM") and r[17:20].strip() == key]
    ids = {int(r[6:11]): i for i, r in enumerate(atoms)}
    links = set()
    for row in rows:
        if not row.startswith("CONECT"):
            continue
        src, *ends = (int(row[i:i+5]) for i in range(6, 31, 5) if row[i:i+5].strip())
        for end in ends:
            if src in ids and end in ids:
                links.add(tuple(sorted([ids[src], ids[end]])))
    assert len(atoms) and len(set(i for pair in links for i in pair)) == len(atoms)
    return {
        "elements": "".join(r[76:78].strip() for r in atoms),
        "xyz": [projection(transform(point(r))) for r in atoms],
        "bonds": sorted(links),
    }


def export():
    open_file, shut_file = source("7E1A"), source("8PMJ")
    opened, _ = pdb(open_file, "U")
    shut, helices = pdb(shut_file, "A")
    common = sorted(set(opened) & set(shut))
    # Fit the membrane regions by corresponding alpha carbons. Keep
    # nucleotide-binding domains free to move relative to the membrane.
    membrane = [i for i in common if i < 390 or 735 < i < 1056]
    a, b = (np.array([p[i] for i in membrane]) for p in (opened, shut))
    ca, cb = a.mean(0), b.mean(0)
    u, _, vt = np.linalg.svd((b - cb).T @ (a - ca))
    rot = u @ vt
    assert np.linalg.det(rot) > .99

    # Look across the inward-facing cleft with bile to the right.
    origin = np.mean([point(r) for r in open_file if r.startswith("HETATM")
                      and r[17:20] == "TCH"], axis=0)
    ends = np.array([np.mean([p for i, p in opened.items() if low < i < high], 0)
                     for low, high in ((400, 625), (1080, 1321))])
    out = origin - ends.mean(0)
    axes = [direction(shut[r] - shut[l]) @ rot for l, r in helices
            if r - l >= 20 and (r < 391 or 735 < r < 1056)]
    x = direction(sum(v * np.sign(v @ out) for v in axes))
    z = direction(np.cross(x, ends[1] - ends[0]))
    view = np.stack([x, np.cross(z, x), z], axis=1)

    def first(p):
        return (p - origin) @ view

    def second(p):
        return first((p - cb) @ rot + ca)

    # Omit missing residues in either structure. Use the helix markings
    # of 8PMJ for ribbon widths in both poses so a fold can be followed.
    stretches = []
    last = -2
    for i in common:
        if i != last + 1 or any(np.linalg.norm(d[i] - d[last]) > 5 for d in (opened, shut)):
            stretches.append([])
        stretches[-1].append(i)
        last = i
    runs = []
    for ids in stretches:
        assert len(ids) > 1
        start, end = ids[0], ids[-1]
        runs.append({
            "start": start,
            "inward": [projection(first(opened[i])) for i in ids],
            "collapsed": [projection(second(shut[i])) for i in ids],
            "helices": [[max(l, start)-start, min(r, end)-start]
                        for l, r in helices if r > start and l < end],
        })
    return {"runs": runs, "salt": ligand(open_file, "TCH", first),
            "atp": ligand(shut_file, "ATP", second), "adp": ligand(shut_file, "ADP", second)}


if __name__ == "__main__":
    print(json.dumps(export(), separators=(",", ":")))
