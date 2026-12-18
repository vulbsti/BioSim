"""Reduce the bound vasopressin complex to a cutaway through the V2 receptor.

python3 scripts/molecules/vasopressin.py [PDB-folder] > app/body/v2receptor.json
Uses numpy and the source checks in iron.py. Coordinates in tenths of an
angstrom. Only the final bound placement is derived from this structure.
"""
import json
import numpy as np
from iron import source, pdb, xyz, direction, pieces, projection, point


def complex_v2():
    rows = source("7DW9")
    receptor, helices = pdb(rows, "R")
    ligand, _ = pdb(rows, "C")
    alpha, h = pdb(rows, "A")
    mid = xyz(receptor).mean(0)
    into = mid - xyz(ligand).mean(0)
    # Choose an upward normal pointing to the interior of the cell.
    axes = [direction(receptor[j] - receptor[i]) for i, j in helices if j - i >= 19]
    up = direction(sum(a * np.sign(a @ into) for a in axes))
    right = direction(np.cross(up, receptor[50] - mid))
    view = np.array([right, up, np.cross(right, up)]).T
    # Resolve the nine amino acids and the disulfide bridge in their
    # bound positions. The ring orientation changes only in the approach.
    atoms = [r for r in rows if r.startswith("ATOM  ") and r[21] == "C" and r[16] in " A"]
    assert len(ligand) == 9 and len(receptor) == 278
    return {"receptor": pieces(receptor, helices, mid, view),
            "alpha": pieces(alpha, h, mid, view),
            "peptide": [[r[76:78].strip(), *projection((point(r) - mid) @ view)] for r in atoms]}


if __name__ == "__main__":
    print(json.dumps(complex_v2(), separators=(",", ":")))
