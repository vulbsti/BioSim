"""Turn four deposited human ribosome poses into an interactive teaching model.

Save the mmCIF files as {entry}.cif.gz from https://files.rcsb.org/download/.
uv run scripts/molecules/ribosome.py /path/to/files > app/body/ribosome.json
"""
# /// script
# dependencies = [
#   "numpy==2.5.5", "scipy==1.18.1", "scikit-image==0.26.0", "fast-simplification==0.2.0"
# ]
# ///

import base64
from contextlib import redirect_stdout
import gzip
from hashlib import sha256
import json
from pathlib import Path
import sys
import zlib

import fast_simplification
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'surfaces'))
from nasal import pack

# Zheng and Xiong. Aligned views of independent observations, not a
# measured trajectory of one molecule. See public/ATTRIBUTION.md.
STATES = {
    '9P76': ('AT', 'Pt', '16d966ac00e8d4503dd19b82cefd7fad1a9c0405f36f2e3a043193d819eb37bb'),
    '9P7W': ('At', 'Pt', '66f0205e8a311bbfd9aa6f8d66c9304738d9c9693758944486e0451733049a9c'),
    '9P8H': ('AP', 'PE', '8cd8b213d27ff211d0f3743cb0d7a3d50a60de0ecf9516c877b8f256576040da'),
    '9P72': ('Pt', 'Et', 'fd78c9f0e1379e3dc2783cf6663cc0ada678877c2b388a3e52a81a5778855022'),
}


def read(root, entry):
    incoming, leaving, checksum = STATES[entry]
    raw = gzip.decompress((root / (entry + '.cif.gz')).read_bytes())
    if sha256(raw).hexdigest() != checksum:
        raise ValueError(f'Unexpected {entry} file. Review the entry version and columns.')
    backbone = {k: {} for k in ['S2', 'L5', incoming, leaving]}
    shell = {'L': [], 'S': []}
    # These specific mmCIF files have one row per atom. Use author
    # residue numbers across the four reference coordinate sets.
    for row in raw.decode().splitlines():
        if not row.startswith('ATOM '):
            continue
        fields = row.split()
        atom, chain = fields[3].strip('"'), fields[18]
        p = list(map(float, fields[10:13]))
        if chain in backbone and atom in ('P', "C1'"):
            backbone[chain][(int(fields[16]), atom)] = p
        if entry == '9P7W' and chain[0] in shell:
            shell[chain[0]].append((*p, int(chain in ('S2','L5','L7','L8'))))
    return tuple(backbone.values()), shell


def fit(a, b):
    # Proper rotation between matched ribosomal RNA phosphates.
    ca, cb = a.mean(0), b.mean(0)
    u, _, v = np.linalg.svd((a-ca).T @ (b-cb))
    rotation = u @ v
    assert np.linalg.det(rotation) > .999
    return rotation, cb-ca @ rotation


def unit(v):
    return v / np.linalg.norm(v)


def hull(xyz, rna, faces):
    step = 1.85
    low = xyz.min(0)-14
    offsets = np.rint((xyz-low)/step).astype(int)
    grid = np.zeros(tuple(offsets.max(0)+9), np.float32)
    np.add.at(grid, tuple(offsets.T), 1)
    # A low-pass envelope for a classroom cutaway, not an EM map.
    vertices, indices, _, _ = marching_cubes(gaussian_filter(grid, 2.75/step), .078,
                                             allow_degenerate=False)
    v, f = fast_simplification.simplify(vertices.astype(float)*step+low,
                                         indices[:, ::-1].copy(), target_count=faces)
    with redirect_stdout(sys.stderr):
        mesh = pack(v, f)
    # Follow pack's vertex order for occlusion and the local RNA fraction.
    v = np.unique(np.rint(100*v)[f].reshape(-1,3),axis=0)/100
    dist, nn = cKDTree(xyz).query(v, k=170)
    shade = np.clip((dist.mean(1)-7.7)*.16+.48,.28,1.)
    tone = np.column_stack([shade, rna[nn[:,:24]].mean(1)])
    pigments = np.rint(255*tone).astype('u1').tobytes()
    return {'mesh':mesh, 'pigment':base64.b64encode(zlib.compress(pigments,9)).decode()}


def generate(root):
    poses = {}
    for entry in STATES:
        poses[entry], atoms = read(root, entry)
        if entry == '9P7W':
            surfaces = atoms
    # Restrict each ribbon to the phosphate and sugar coordinates
    # resolved at corresponding positions in all four observations.
    def common(index):
        keys = set.intersection(*(set(v[index]) for v in poses.values()))
        return sorted(k for k in keys if k[1]=='P' and (k[0],"C1'") in keys)
    small, large, new, old = [common(n) for n in range(4)]
    assert len(large)>3400 and len(small)>1650 and len(new)>=65 and len(old)>=65

    def trace(part, keys):
        return np.array([part[k] for k in keys])

    ref = poses['9P7W']
    end = np.mean([ref[2][73,'P'],ref[3][76,'P']],axis=0)
    bottom = np.mean([ref[i][35,'P'] for i in (2,3)],axis=0)
    mid = (end+bottom)/2
    up = unit(end-bottom)
    lateral = np.mean([np.subtract(ref[3][i,'P'],ref[2][i,'P']) for i in range(20,67)],axis=0)
    front = unit(np.cross(lateral,up))
    axes = np.stack((np.cross(up,front), up, front),axis=1)
    out = {}
    for name, atoms in surfaces.items():
        a = np.array(atoms)
        out[name]=hull((a[:,:3]-mid) @ axes,a[:,3],16000 if name=='L' else 10600)
    def local(x):
        return (x-mid) @ axes
    out['poses']=[]
    ref_small=local(trace(ref[0],small))
    ref_large=trace(ref[1],large)
    for entry, pose in poses.items():
        rot, shift = fit(trace(pose[1],large),ref_large)
        def aligned(i,keys):
            return local(trace(pose[i],keys) @ rot + shift)
        def ribbon(i,keys):
            pts = aligned(i,[(n,atom) for n,_ in keys for atom in ['P',"C1'"]])
            return np.rint(pts.ravel()*10).astype(int).tolist()
        rot_s, shift_s=fit(ref_small,aligned(0,small))
        out['poses'].append(dict(id=entry,small=np.round(rot_s.T,6).ravel().tolist(),
                                 move=np.round(shift_s,3).tolist(), carrier=ribbon(2,new),
                                 donor=ribbon(3,old)))
    return out


if __name__ == '__main__':
    print(json.dumps(generate(Path(sys.argv[1])),separators=(',',':')))
