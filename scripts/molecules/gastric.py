"""Gland-facing states of the porcine gastric H+/K+ ATPase.

python3 scripts/molecules/gastric.py [cached-PDB-directory] > app/body/gastricPump.json

Positions are tenths of angstroms. Positive y faces the gland. The two
traces represent structures captured with different ligands, not a movie.
"""
import json

import numpy as np

from amylase import align
from iron import source, point, pdb, direction, projection


def pump():
    open_gate, occluded = rows = [source(code) for code in ("5YLU", "6JXH")]
    a, b = [pdb(state, "A")[0] for state in rows]
    # M7-M10 act as a relatively stable frame of reference.
    common = sorted(j for j in a.keys() & b.keys() if 862 <= j <= 1022)
    fit = align(*[np.array([s[j] for j in common]) for s in (a, b)])
    potassium = next(point(r) for r in occluded if r.startswith("HETATM")
                     and r[17:26] == "  K A1112")
    assert np.linalg.norm(potassium-b[820]) < 6
    # Average the outward directions of the membrane helices.
    y = direction(sum(direction(b[j] - b[i]) for i, j in (
        (107, 127), (158, 136), (298, 322), (355, 335), (773, 800),
        (832, 812), (864, 884), (939, 916), (961, 981), (1022, 1001))))
    ligand = [r for r in open_gate if r.startswith("HETATM") and r[17:20] == "HKT"]
    occupied = fit(np.array([point(r) for r in ligand]))
    x = direction(np.cross(y, occupied.mean(0)-potassium))
    z = np.cross(x, y)
    view = np.array([x, y, z]).T

    def encode(pts):
        return projection((pts - potassium) @ view)

    # Preserve missing residues as gaps. Both states need the same indexing.
    traces = []
    for code in "AB":
        chains = [pdb(r, code)[0] for r in rows]
        helices = pdb(occluded, code)[1]
        indices = sorted(set(chains[0]) & set(chains[1]))
        coords = [np.array([c[i] for i in indices]) for c in chains]
        coords[0] = fit(coords[0])
        gaps = [i for i in range(1, len(indices))
                if indices[i] != indices[i-1]+1
                or any(np.linalg.norm(c[i]-c[i-1]) > 5 for c in coords)]
        for lo, hi in zip([0]+gaps, gaps+[len(indices)]):
            if hi-lo < 2:
                continue
            start = indices[lo]
            traces.append(dict(chain=code, trace=[encode(c[lo:hi]) for c in coords],
                               helices=[[max(0, i-start), min(hi-lo-1, j-start)]
                                        for i, j in helices if i < indices[hi-1] and j > start]))
    serial = [int(r[6:11]) for r in ligand]
    pairs = set()
    for r in open_gate:
        if not r.startswith("CONECT"):
            continue
        p, *links = map(int, r[6:].split())
        if p in serial:
            for q in links:
                if q in serial:
                    pairs.add(tuple(sorted((serial.index(p), serial.index(q)))))
    # Nearby protein oxygens and their covalently attached carbons. These
    # are reference points on the final pose. No simulation of bond forces.
    atoms = [r for r in occluded if r.startswith("ATOM  ") and r[21] == "A"]
    elements = {r[12:16].strip(): point(r) for r in open_gate if r.startswith("ATOM  ")
                and r[17:26] == "GLU A 820"}
    oxygens = []
    for r in atoms:
        if r[76:78].strip() != "O" or np.linalg.norm(point(r) - potassium) >= 3.5:
            continue
        c = min((point(s) for s in atoms if s[22:26] == r[22:26] and s[76:78].strip() == "C"),
                key=lambda p: np.linalg.norm(p-point(r)))
        assert 1.0 < np.linalg.norm(c-point(r)) < 1.6
        oxygens.append(encode(np.array([c, point(r)])))
    assert len(occupied) == 24 and len(pairs) >= 23 and len(oxygens) >= 5
    return dict(traces=traces, oxygens=oxygens, glutamate=encode(fit(elements["OE2"])),
                ligand=encode(occupied), types=[r[76:78].strip() for r in ligand],
                bonds=sorted(pairs))


if __name__ == "__main__":
    print(json.dumps(pump(), separators=(",", ":")))
