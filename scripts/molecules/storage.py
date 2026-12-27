"""Project one resolved human chain for each part of the storage replay.

python3 scripts/molecules/storage.py [PDB directory] > app/body/glucoseFolds.json
Display traces only. See public/ATTRIBUTION.md for sources and limitations.
"""
import json

from glycogen import fold
from iron import DIGEST

DIGEST.update({
    "2NZT": "245eccfc7bcea9e7821abad6619881843ef9244e585435b993f4fba5666f10ae",
    "6SNQ": "120ac025c3dae8cf5383798fb08f15070b42e641c6ff718138ca4d8f88253b52",
    "4R7P": "1f296a22a19cea71333f5df83eda9ecd36f7f749a044a7312df2a06738427812",
})

if __name__ == "__main__":
    # Use the last resolved glucose in chain A of the two-domain
    # hexokinase for the viewing direction. Each new pose is illustrative.
    print(json.dumps({
        "hexokinase": fold("2NZT", "GLC"),
        "mutase": fold("6SNQ", "G6P"),
        "uridyl": fold("4R7P", "UPG"),
    }, separators=(",", ":")))
