"""Reduce the CC0 wwPDB entry 2DN1 to the traces used by the Body viewer.

Park et al., doi:10.2210/pdb2dn1/pdb. Run from the repository root.
curl -fsSL https://files.rcsb.org/download/2DN1.pdb -o /tmp/2DN1.pdb
python3 scripts/molecules/hemoglobin.py /tmp/2DN1.pdb > app/body/hemoglobin.json
"""

import json
from pathlib import Path
import sys


def coordinates(line):
    # Tenths of an angstrom. Apply the assembly transform before centering.
    return [round(10 * float(line[i:i + 8])) for i in (30, 38, 46)]


def collect(lines, chain, last):
    ca, heme, oxygen, helices = {}, {}, [], []
    for row in lines:
        if row.startswith("HELIX ") and row[19] == chain:
            helices.append([int(row[21:25]) - 2, int(row[33:37]) - 2])
        if not row.startswith(("ATOM  ", "HETATM")) or row[21] != chain or row[16] not in " A":
            continue
        if row.startswith("ATOM  ") and row[12:16].strip() == "CA":
            ca[int(row[22:26])] = coordinates(row)
        if row[17:20] == "HEM":
            heme[int(row[6:11])] = row
        if row[17:20] == "OXY":
            oxygen.append(coordinates(row))

    # Residue 1 is unresolved in each chain (REMARK 465). Do not fill it in.
    assert list(ca) == list(range(2, last + 1))
    assert len(heme) == 43 and len(oxygen) == 2
    indices = {serial: i for i, serial in enumerate(heme)}
    bonds = set()
    for row in lines:
        if row.startswith("CONECT"):
            a, *targets = map(int, row[6:].split())
            for b in targets:
                if a in heme and b in heme:
                    bonds.add(tuple(sorted((indices[a], indices[b]))))
    return dict(trace=list(ca.values()), helices=helices, heme=[coordinates(r) for r in heme.values()],
                elements=[r[76:78].strip() for r in heme.values()], bonds=sorted(bonds), oxygen=oxygen)


def main(path):
    lines = Path(path).read_text(encoding="ascii").splitlines()
    assert lines[0][62:66] == "2DN1"
    # REMARK 350 biomolecule 1 is the observed AB pair and (y, x, -z).
    transforms = [list(map(float, r.split()[-4:])) for r in lines if r.startswith("REMARK 350   BIOMT")]
    assert transforms == [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0],
                          [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, -1, 0]]
    print(json.dumps([collect(lines, "A", 141), collect(lines, "B", 146)], separators=(",", ":")))


if __name__ == "__main__":
    main(sys.argv[1])
