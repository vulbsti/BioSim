"""Display traces of one insulin dimer from T6 human insulin, PDB 1MSO.

python3 scripts/molecules/depot.py [directory-with-1MSO.pdb] > app/body/depotTrace.json
Assembly 1 consists of these four chains rotated 0 and +/-120 degrees
around Z (REMARK 350). Retain that common origin and the A/B chain break.
"""

import json

from muscle import source, split


if __name__ == "__main__":
    lines = source("1MSO", "a5314bb7eff2b1ec85465eb049fab61b0314849c561049d5972c182c679064a9")
    chains = [split(lines, key, lambda *p: p) for key in "ABCD"]
    assert [[len(part["trace"]) for part in parts] for parts in chains] == [
        [21], [30], [21], [30]
    ]
    print(json.dumps([parts[0] for parts in chains], separators=(",", ":")))
