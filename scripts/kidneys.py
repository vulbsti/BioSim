# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.3.4"]
# ///
"""Run uv run scripts/kidneys.py to extract the HRA renal reference.

Browne and Schlehlein, HuBMAP HRA, United Female v1.10, CC BY 4.0.
See public/ATTRIBUTION.md. Share the pelvic extractor and storage grid.
"""

import json
from pathlib import Path

from pelvis import build

NODES = (
    607, 608, *range(611, 622), *range(623, 634), 635, 636,  # Left
    638, 639, 641, 642, *range(645, 655), *range(656, 666),  # Right
    *range(670, 680), *range(681, 686),  # Right cups, pelvis and ureter
    *range(689, 699), *range(700, 706),  # Left cups, pelvis and ureter
    765, 766,  # Renal arteries
)
MESH_SHA = "5af6d2ed921aad82fa8ead1880bf390b1e47de5a52cb212797eed0da5c74f272"

if __name__ == "__main__":
    path = Path(__file__).resolve().parents[1] / "app/body/kidneyAtlas.json"
    path.write_text(json.dumps(build(NODES, MESH_SHA), indent=2) + "\n")
