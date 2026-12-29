"""Reduce human LAT1 structures to the cutaway in the muscle.

python3 scripts/molecules/lat1.py [cached-PDB-directory] > app/body/lat1.json
Only the LAT1 subunit. This juxtaposes snapshots with different cargo.
"""
import json
import numpy as np
from iron import source, point, pdb, direction, projection
from amylase import align
from brush import moving_traces


def coordinates():
    opened, closed, inward = (source(c) for c in ("8KDN", "8KDH", "8KDJ"))
    states = [pdb(rows, "B")[0] for rows in (opened, closed, inward)]
    ref, helices = pdb(closed, "B")
    common = sorted(set.intersection(*(set(s) for s in states)))
    long = [(i, j) for i, j in helices if j - i >= 18]
    core = [k for k in common if any(i <= k <= j for i, j in long)]
    aligned = []
    for state in states:
        register = align(np.array([state[i] for i in core]), np.array([ref[i] for i in core]))
        aligned.append({i: register(state[i]) for i in common})
        if state is states[0]:
            phenyl = {r[12:16].strip(): register(point(r)) for r in opened
                      if r.startswith("HETATM") and r[17:20] == "PHE"}
    # The heavy chain points to the outside of the fibre. Face the camera so
    # the large changes in the backbone are visible in the cut plane.
    partner, _ = pdb(closed, "A")
    out = partner[max(partner)] - partner[min(partner)]
    axes = [direction(ref[j] - ref[i]) for i, j in long]
    y = direction(sum(axis * np.sign(axis @ out) for axis in axes))
    motion = np.array([aligned[0][i] - aligned[2][i] for i in common])
    x = np.linalg.svd(motion - np.outer(motion @ y, y), full_matrices=False)[2][0]
    x *= np.sign(x @ (ref[252] - ref[65]))
    view = np.array([x, y, np.cross(x, y)]).T
    mid = np.mean(list(phenyl.values()), axis=0)
    chains = moving_traces(common, aligned, helices, mid, view)

    # Use a histidine side chain as a drawing reference only. There is
    # no bound histidine in these structures and no computed docking pose.
    his = {r[12:16].strip(): point(r) for r in opened
           if r.startswith("ATOM  ") and r[21] == "B" and int(r[22:26]) == 319}
    backbone = ["N", "CA", "C", "CB"]
    pose = align(np.array([his[k] for k in backbone]), np.array([phenyl[k] for k in backbone]))
    ring = {k: pose(his[k]) for k in ["CG", "ND1", "CE1", "NE2", "CD2"]}
    shared = {k: phenyl[k] for k in ["N", "CA", "C", "O", "OXT", "CB"]}

    def cargo(atoms):
        return [projection((v - mid) @ view) for v in atoms.values()]

    return {"transporter": chains,
            "phe": cargo({**shared, **{k: phenyl[k] for k in ["CG", "CD1", "CE1", "CZ", "CE2", "CD2"]}}),
            "his": cargo({**shared, **ring})}


if __name__ == "__main__":
    print(json.dumps(coordinates(), separators=(",", ":")))
