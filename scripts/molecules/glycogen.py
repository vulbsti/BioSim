"""Extract human reference folds and a UDP-glucose pose for the branch illustration.

python3 scripts/molecules/glycogen.py [PDB directory] > app/body/glycogenFold.json
See public/ATTRIBUTION.md for entries and restrictions of the illustration.
"""
import json
import numpy as np
from iron import DIGEST, direction, pdb, pieces, point, projection, source, xyz

DIGEST.update({
    "7Q13": "30aca1b9f70a2c3f8c4512d8b39382d0f10e99c0f6c3e4bf79bdf16b31b3df1a",
    "8EMS": "abbcb3c5fd7922934984b99c8092e24b2369b711e6cac62a5267406c13766ae7",
    "3T7O": "1bfd0d23498d98b9d9dee3381f498a71acd87de8b1349180e26d14e9e879a1d0",
})


def ligand(rows, code):
    return {r[12:16].strip(): point(r) for r in rows
            if r.startswith("HETATM") and r[17:20] == code and r[21] == "A"}


def fold(entry, orient):
    rows = source(entry)
    chain, h = pdb(rows, "A")
    # Face the ligand-bearing side of a single subunit toward the viewer.
    # The enlarged sugar is placed in front of it for visibility.
    center = xyz(ligand(rows, orient)).mean(0)
    front = direction(center - xyz(chain).mean(0))
    up = direction(np.cross(front, np.array([1., 0., 0.])))
    side = np.cross(up, front)
    axes = np.array([side, up, front]).T
    assert np.linalg.det(axes) > .999
    return pieces(chain, h, center, axes)


def molecule():
    atoms = ligand(source("3T7O"), "UPG")
    ring = ["C1'", "C2'", "C3'", "C4'", "C5'", "O5'", "O4'", "C6'", "O6'"]
    # Use the puckered ring, O4 and C6 arm also for the polymer.
    center = np.mean([atoms[k] for k in ring[:6]], axis=0)
    side = direction(atoms["C1'"] - atoms["O4'"])
    front = direction(np.cross(side, atoms["C5'"] - atoms["C3'"]))
    axes = np.array([side, np.cross(front, side), front]).T
    # PDB UPG lists the bridge to C1 as O3B.
    udp = [k for k in atoms if "'" not in k]
    links = [[i, j] for i, a in enumerate(udp) for j, b in enumerate(udp[:i])
             if np.linalg.norm(atoms[a] - atoms[b]) < 1.76]
    assert len(udp) == 25 and len(links) == 26
    assert np.linalg.norm(atoms["C1'"] - atoms["O3B"]) < 1.65
    def orient(keys):
        return projection((np.array([atoms[k] for k in keys]) - center) @ axes)
    return {"sugar": orient(ring), "carrier": orient(udp), "names": udp, "links": links}


if __name__ == "__main__":
    print(json.dumps({"synthase": fold("7Q13", "GLC"),
                      "phosphorylase": fold("8EMS", "PLP"), **molecule()}, separators=(",", ":")))
