"""Backbone traces for a teaching illustration of liver glycogen storage.

Download https://files.rcsb.org/download/3FGU.pdb and
https://models.rcsb.org/AF_AFP54840F1.bcif to a reference directory.
uv run scripts/molecules/liver_storage.py DIR > app/body/liverStorageFolds.json

The human GYS2 prediction is by Google DeepMind and EMBL-EBI (CC BY 4.0).
See public/ATTRIBUTION.md for sources and adaptations.
"""
# /// script
# dependencies = ["numpy==2.5.5", "biopython==1.86", "msgpack==1.1.2"]
# ///

from hashlib import sha256
import json
from pathlib import Path
import sys

from Bio.PDB.binary_cif import _decode
import msgpack
import numpy as np

from glycogen import fold
from iron import DIGEST, pieces, xyz

DIGEST["3FGU"] = "0e4b5ce322c86c3f6accce333ff24f884e5a2c6290ef2b82f3bb8c3297a445aa"


def synthase(directory):
    raw = (directory / "AF_AFP54840F1.bcif").read_bytes()
    assert sha256(raw).hexdigest() == "bf0fac1021ef0550d0748460d47d26ff017145c384440e19d03ba0d640d7826a"
    block = msgpack.unpackb(raw)["dataBlocks"][0]
    assert block["header"] == "AF_AFP54840F1"
    columns = {(c["name"], k["name"]): k for c in block["categories"] for k in c["columns"]}

    def field(name, category="_atom_site"):
        return _decode(columns[category, name])

    assert field("db_code", "_ma_target_ref_db_details")[0] == "GYS2_HUMAN"
    ca = field("label_atom_id") == "CA"
    coordinates = np.column_stack([field("Cartn_" + k) for k in "xyz"])[ca]
    confidence = field("B_iso_or_equiv")[ca]
    assert len(coordinates) == 703
    # Leave the uncertain tails and the short low-confidence loop out.
    # Keep the two traces distinct rather than interpolating across the gap.
    chain = {i: coordinates[i-1] for i in range(22, 623) if confidence[i-1] >= 70}
    assert len(chain) == 596
    helices = [(int(a), int(b)) for kind, a, b in zip(
        *(field(key, "_struct_conf") for key in ("conf_type_id", "beg_label_seq_id", "end_label_seq_id"))
    ) if kind == "HELX_RH_AL_P"]
    # Display orientation only. The incoming sugar is enlarged in front
    # of this unbound model, with no assumed ligand position.
    return pieces(chain, helices, xyz(chain).mean(0), np.eye(3))


if __name__ == "__main__":
    print(json.dumps({
        "glucokinase": fold("3FGU", "BGC"),
        "synthase": synthase(Path(sys.argv[1])),
    }, separators=(",", ":")))
