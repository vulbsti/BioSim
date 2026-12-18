"""Human thyroglobulin, MCT8 and bound thyroxine for a cell illustration.

python3 scripts/molecules/thyroxine.py [cached-PDB-directory] > app/body/thyroxine.json
The source structures have different scales on screen. Static coordinates
only. Proteolysis and transport trajectories are illustrative.
"""
import json
import numpy as np
from iron import source, point, pdb, pieces, direction, xyz, projection


def storage():
    rows = source("6SCJ")
    halves = [pdb(rows, c)[0] for c in "AB"]
    protein = np.vstack([xyz(a) for a in halves])
    origin = protein.mean(0)
    # Face the camera with the long axis horizontal. Fix the sign to
    # make the result independent of LAPACK's choice of orientation.
    _, _, axes = np.linalg.svd(protein - origin, full_matrices=False)
    x, y = [v * np.sign(v @ protein[0]) for v in axes[:2]]
    view = np.array([x, y, np.cross(x, y)]).T
    # Cluster consecutive alpha carbons in triples. Never average across
    # gaps in the resolved backbone or the two chains.
    def subunits(chain):
        runs = pieces(chain, [], origin, view)
        return [np.rint(np.mean(run["trace"][i:i+3], 0)).astype(int).tolist()
                for run in runs for i in range(0, len(run["trace"]), 3)]
    return [subunits(chain) for chain in halves]


def hormone():
    rows = source("9FKN")
    sites, helices = pdb(rows, "A")
    atoms = [s for s in rows if s.startswith("HETATM") and s[17:20] == "T44" and s[76:78].strip() != "H"]
    element = [s[76:78].strip() for s in atoms]
    assert len(atoms) == 24 and element.count("I") == 4
    p = np.array([point(s) for s in atoms])
    index = {int(s[6:11]): i for i, s in enumerate(atoms)}
    bonds = []
    for line in rows:
        if not line.startswith("CONECT"):
            continue
        a, *near = map(int, line[6:].split())
        if a not in index:
            continue
        for b in near:
            if b in index and index[a] < index[b]:
                bonds.append([index[a], index[b]])
    assert len(bonds) == 25
    origin = p.mean(0)
    # Positive y points into the cell. TM1 starts on the inside.
    inside = direction(sites[99] - sites[129])
    axes = [direction(sites[j]-sites[i]) for i, j in helices if j-i > 15]
    y = direction(sum(v * np.sign(v @ inside) for v in axes))
    x = direction(np.cross(y, sites[129]-origin))
    view = np.array([x, y, np.cross(x, y)]).T
    return {"tg": storage(), "mct": pieces(sites, helices, origin, view),
            "atoms": projection((p-origin) @ view), "element": element, "bonds": bonds}


if __name__ == "__main__":
    print(json.dumps(hormone(), separators=(",", ":")))

