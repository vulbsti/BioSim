"""Reduce human PDB structures to the BioSim iron export illustration.

python3 scripts/molecules/iron.py [directory-of-cached-PDBs] > app/body/ironProteins.json
Requires numpy. The rigid poses are for display only. See public/ATTRIBUTION.md.
"""
from hashlib import sha256
import json
from pathlib import Path
import sys
from urllib.request import urlopen

import numpy as np

DIGEST = {
    "8KDN": "a0f6755587de82a1f60797bcef661b0a2319267a5b59a14d1208c7be87860990",
    "8KDH": "b7350e4d9741eaf60ec1e5b4d02ae7e600144f2a12e50f2357a220619306522f",
    "8KDJ": "914e04f0d8a12bb01b68a248f4f64088732c4f6545b61df5614208520ab2c320",
    "5YLU": "19c4e49ac98b652bcc8129cf2a4a8762a62fda7a6f6cc29fb4b402ae7f4f461f",
    "6JXH": "cd40a86c1d7f7d451108970c701fa81843da855c02d59cec89fc64b4751c4d88",
    "6SCJ": "f11870572d44e6b97055922b2696fd01524e25d7890f0513265dc72c8ddb362a",
    "9FKN": "29821713439b0aa3c7be7c685e979a075c6e08da4fdf9db47818c5963648fd88",
    "6BQN": "60d387af8e79fbceb808586ffe18c1ceb7027d86a62bec82336ca2ea057c9166",
    "7E21": "1371fba07daf60290477a02874ae1c8837425d5f92da7d95df90116d36fea244",
    "7E20": "a545753f37ab596c85df4ee77fe5aabfa752c84d9717b0637d8fb73427e0bc03",
    "7E1Z": "ecf49a50746063150f3211bb6454e909a9ac865965f8de4189cb5c555d506462",
    "7PMW": "6b713b632475ded634add656b4d65c3c4267aab96e421eda35f4c56cc76cba3f",
    "7PMX": "b7c241119aeb5034d39d644417c87f3c9e29ae231cc40e40bfa5583ab93ab09f",
    "7PN1": "128d0c3a639112c724effeb7139f803eb2ff3627fa8aabff0e28ae6d3fea3c01",
    "7WQW": "e50260073585dee8eebd1a08633ba3bd35609cb43190a01cc759e7d0042f17e7",
    "1TRN": "eddfbeb803f811f44fbf4caab5ec6cb530c2869c472a4128281556b917ae394b",
    "2RA3": "30a1a974e6efc3bb3a55b9ff0f87aa3580ac55023a8325d082ebbac477243e4d",
    "7DW9": "bb82406e5ce661886fbadb9befc97dd72c5607e579a330bbd98e5047dfa608a1",
    "4NEF": "c8603a66d06bac129b5be47236d14e2ac8b780d41bfaaf785c9e68aacd86cfe0",
    "2QMJ": "3140e805f2ad1f1b6d374f7753e4df15680c2a0926d7a4d5433a2c47f4cfc7bd",
    "7WMV": "26d5b296d9aa42a1db273e83621a39a61db8b48dfb8e73879edb67f4e2ea79b1",
    "7YNI": "b10e5cfacdb3888e27a78bd7233857f282d4042232c2cc41a19ecf5c8a156d29",
    "7SLA": "1d3bd129e8bad29930090fee9f100f6055bf9a2549a52a55697f3a3f741c0ad0",
    "1SMD": "5d924f48ac0ff64e793fe391e6f6ad01a9daffb2c46afc24342de1f3914eedac",
    "1B2Y": "f366a908adcb13cd75d097455905c0e3e2aeff399e16924f9a799c7563dcda50",
    "6WBV": "33b5ba047f10d11c718437b01e96dc8f72e6b82e1a152690989693de4bea3c6d",
    "6W4S": "05b8a2dc3496bae46d9035f6a676a9169862dac646d5ff6dc9cbd3ad5a09bd63",
    "3S9L": "58eca238e54a5409a856b3c09bc3db48dba7f9da5a0efdb0b13da56c30273e11",
    "3V83": "d2507881cc36cd653b0908219703ceeed97075caa394af4d1738e799fa3da044",
}


def source(code):
    if len(sys.argv) > 1:
        raw = (Path(sys.argv[1]) / f"{code}.pdb").read_bytes()
    else:
        with urlopen(f"https://files.rcsb.org/download/{code}.pdb", timeout=40) as fh:
            raw = fh.read()
    if sha256(raw).hexdigest() != DIGEST[code]:
        raise ValueError(f"Check new revision of {code} before rebuilding")
    return raw.decode("ascii").splitlines()


def point(row):
    return np.array([float(row[k:k + 8]) for k in (30, 38, 46)])


def pdb(lines, chain):
    sites = {
        int(r[22:26]): point(r) for r in lines if r.startswith("ATOM  ")
        and r[12:16].strip() == "CA" and r[16] in " A" and r[21] == chain
    }
    helices = [(int(r[21:25]), int(r[33:37])) for r in lines
               if r.startswith("HELIX ") and r[19] == chain]
    return sites, helices


def direction(v):
    return v / np.linalg.norm(v)


def xyz(b):
    return np.array(list(b.values()))


def projection(v):
    return np.rint(10 * v).astype(int).tolist()


def pieces(chain, helices, origin, view):
    runs = []
    last = -9
    for i, v in chain.items():
        if i != last + 1 or np.linalg.norm(v - chain[last]) > 5:
            runs.append({"trace": [], "helices": []})
            start = i
        runs[-1]["trace"].append(projection((v - origin) @ view))
        runs[-1]["helices"] = [[a - start, min(b, i) - start]
                               for a, b in helices if start <= a <= i]
        last = i
    assert all(len(c["trace"]) > 1 for c in runs)
    return runs


def export():
    blocked = source("6WBV")
    bound, h = pdb(blocked, "A")
    apo, h0 = pdb(source("6W4S"), "F")
    pep, hp = pdb(blocked, "B")

    # Orient the long transmembrane helices toward extracellular hepcidin.
    mid = xyz(bound).mean(0)
    out = xyz(pep).mean(0) - mid
    axes = [direction(bound[b] - bound[a]) for a, b in h if b - a >= 20]
    y = direction(sum(axis * np.sign(axis @ out) for axis in axes))
    z = direction(np.cross(mid - xyz({i: p for i, p in bound.items() if i < 260}).mean(0), y))
    x = np.cross(y, z)
    view = np.array([x, y, z]).T
    # Pair by observed residue number. Never interpolate through missing loops.
    common = sorted(set(apo).intersection(bound))
    moving, fixed = (np.array([d[i] for i in common]) for d in (apo, bound))
    ca, cb = moving.mean(0), fixed.mean(0)
    u, _, vt = np.linalg.svd((moving - ca).T @ (fixed - cb))
    rotation = u @ vt
    assert np.linalg.det(rotation) > .99
    registered = {i: (v - ca) @ rotation + cb for i, v in apo.items()}

    # Orient the two occupied sites horizontally on the carrier.
    carrier = source("3V83")
    tf, ht = pdb(carrier, "A")
    iron = np.array([point(row) for row in carrier if row.startswith("HETATM")
                     and row[21] == "A" and row[12:16].strip() == "FE"])
    assert iron.shape == (2, 3)
    origin = iron.mean(0)
    across = direction(iron[1] - iron[0])
    front = direction(np.cross(across, [0, 0, 1]))
    plane = np.array([across, np.cross(front, across), front]).T
    return {
        "free": pieces(registered, h0, mid, view),
        "bound": pieces(bound, h, mid, view),
        "signal": pieces(pep, hp, mid, view),
        "carrier": pieces(tf, ht, origin, plane),
        "iron": projection((iron - origin) @ plane),
    }


if __name__ == "__main__":
    print(json.dumps(export(), separators=(",", ":")))
