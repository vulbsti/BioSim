# Anatomy data attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (updated 2025-02-27)
- Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- License terms: https://creativecommons.org/licenses/by/4.0/
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- English names and relationships: IS-A and PART-OF concept, element, and inclusion tables from the same archive.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613

Adaptations: axes and units converted from millimeters/Z-up to meters/Y-up; translated to rest at the stage; geometry simplified using meshoptimizer with 0.2% relative error limit per structure; normals quantized to signed 16-bit; packed into binary chunks; curated display system groupings and colors. The source contains 2,234 individual OBJ meshes; all remain represented. The combined hierarchy contains 3,432 named FMA concepts, which may reference multiple meshes. Original source identity is preserved in the manifest.

Source OBJ comments mention an older CC BY-SA 2.1 Japan license. The official current database license linked above supersedes that legacy text and explicitly permits redistribution and adaptation under CC BY 4.0.

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every possible human anatomical structure or variation. This interface is educational and is not a clinical tool.

## Display surfaces from BodyParts3D 4.0

The eight display meshes in `models/surfaces` adapt the 4.0 atlas credited above. BioSim joins and smooths selected parts, trims the vessels around the heart, preserves separate coronary branches, reduces the triangle counts and bakes contact shading. The pigment mask near the coronaries is a visualization choice. The digestive and urinary surfaces use subdivision and voxel remeshing. The jejunum and ileum use a [fitted guide](../app/body/bowelGuide.json) along the BodyParts3D 4.0 regions FJ2606–2628 and FJ2574–2605 excluding FJ2599, with the same CC BY 4.0 attribution. The generator fits the free sides to their joined envelope and flattens the inner sides independently to keep turns separate. The route, cross sections and local clearances are approximations. The browser adds illustrative color, texture and motion. It smooths individual structures on demand. The muscle, skeletal, connective and skin records in `layers.bin.gz` are per-vertex shading derived from these 4.0 meshes. See `scripts/surfaces/build.py` for the source IDs and transformations.

[Brain surface labels](../app/body/brainRegions.json) map each triangle of the smoothed brain back to its nearest BodyParts3D 4.0 source on that side. The [region script](../scripts/surfaces/regions.py) encodes the result as one letter per triangle with an ordered key. The original gyri, lobules and exposed white matter supply the selected volumes. The two halves of each level of the brainstem and of the cerebellum are shown together. Boundaries after smoothing are approximate. These assignments identify structures, not activation maps.

[Liver surface labels](../app/body/liverRegions.json) group the 4.0 liver parts by proximity to the smoothed surface. The [region script](../scripts/surfaces/regions.py) combines adjacent lateral and anterior segments. FJ1858 and FJ2823 overlap, as do FJ2409 and FJ2822, so all four share the broad right posterior label. For a selected volume, the viewer subdivides the source parts once, retaining FJ2822 and FJ2823 from the two overlapping pairs. The amber surface suggests the area a named portal branch approaches. The label does not establish the precise boundary of its blood supply.

[Fine portal branches](../app/body/portalTree.json) extend connected centerlines in the BodyParts3D 4.0 vessel graph inside the packaged liver surface. The [generator](../scripts/surfaces/portal.py) fits an illustrative network within that surface. The finest branches have no segmented counterparts. This adaptation retains [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/).

The [pulmonary trunk interior](../app/body/trunkShell.json) uses the BodyParts3D 4.0 right ventricular space (FJ2423), trunk (FJ2966) and proximal right and left pulmonary arteries (FJ3019, FJ2924). The [builder](../scripts/surfaces/pulmonary.py) joins their casts at the pulmonary valve fit. The three cusps reuse the moving patches fitted to the atlas labels FJ2434, FJ2417 and FJ2427. CC BY 4.0 as above. Lining, pulse expansion, colors, flow, cell size and cusp shading are illustrative.

The [ventricular muscle relief](../app/pulse/ventricularMuscle.json) follows the BodyParts3D 4.0 casts FJ2422 and FJ2423 under the CC BY 4.0 license above. The [generator](../scripts/surfaces/ventricles.py) places illustrative ridges and bridges, joins the muscle at crossings, smooths the surface and bakes local shading.

The [right atrial interior](../app/body/rightAtriumShell.json) uses BodyParts3D 4.0 FJ2424, FJ3645 and FJ3441 under the same CC BY 4.0 license. The [builder](../scripts/surfaces/rightAtrium.py) joins the atrial blood space to the adjacent portions of the two large veins and smooths the boundary. Color, lining, motion and the paths and size of the blood cells are illustrative.

The [left atrial interior](../app/body/atriumShell.json) uses BodyParts3D 4.0 FJ2425 with the proximal portions of FJ2925, FJ2933, FJ2944, FJ2950, FJ2955, FJ3020 and FJ3040 under the same CC BY 4.0 license. The [builder](../scripts/surfaces/atrium.py) unions their lumens with short fitted openings through the caps and smooths their common boundary. Lining, lighting, motion, enlarged blood cells and their paths are illustrative.

[Heart surface labels](../app/body/heartRegions.json) map triangle ranges back to the 4.0 wall components and vessel groups. The [region script](../scripts/surfaces/regions.py) samples the closest source triangles and keeps disconnected wall components intact. The combined ventricular wall remains one part. The display keeps the great vessels separate where they touch. [The generator](../scripts/surfaces/build.py) cuts open the shafts, preserves the existing inner atrial wall and reconstructs four short pulmonary cuffs from the axes and radii of the [atrial model](../app/body/atriumShell.json). The wall thicknesses, round lips and shading inside the cut ends are illustrative. The anterior descending branch corresponds to FJ2631. The local artery cutaway illustrates its structure and an optional synthetic finding.

## Additive 4.3 reference geometry

BodyParts3D, Copyright © 2008 The Database Center for Life Science, licensed under Creative Commons Attribution-ShareAlike 2.1 Japan, as carried by the Anatomography source. The archive's current CC BY 4.0 license is linked above; this additive package retains the source's share-alike terms.

- Source service: https://lifesciencedb.jp/bp3d/
- Official 4.3 concept-to-OBJ manifest: https://lifesciencedb.jp/bp3d/get-info.cgi?version=4.3&cmd=concept-objfiles-list
- Source license: https://lifesciencedb.jp/bp3d/info_en/license/index.html
- License terms: https://creativecommons.org/licenses/by-sa/2.1/jp/
- Packaged derivatives: `models/expansion.json`, `expansion-4.3.bin`, `expansion-4.3.bin.gz`.

34 meshes add three thyroid parts, four parathyroids, and 27 cranial veins/sinuses. Source headers identify compatibility version 4.3 and exact FMA names. Adaptations: same axis/unit/translation conversion as the base atlas; coincident vertices welded; degenerate triangles removed; normals recalculated and quantized; geometry packed into binary buffers. 55,562 triangles remain. Per-source hashes and version evidence are in `docs/anatomy-expansion-provenance.json` in the repository.

### Touch pathway · BodyParts3D 4.3

[Touch anatomy](../app/body/touchAtlas.json) adds 18 surfaces for local inspection. BodyParts3D, Copyright © 2008 The Database Center for Life Science. These adapted surfaces retain [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/) from the [source viewer](https://lifesciencedb.jp/bp3d/info_en/license/index.html). The [source manifest](https://lifesciencedb.jp/bp3d/get-info.cgi?version=4.3&cmd=concept-objfiles-list) identifies the 4.3 set. The [public index by Oliver Case](https://github.com/olivercase/body_parts_3d_api) helped locate candidates. The OBJ files came directly from Anatomography. The [packing script](../scripts/surfaces/touch.py) lists the actual element and representation pairs and verifies the version, membership and digest of the original files.

The selection includes spinal cord, four cervical trunks, parts of the brachial plexus, a median nerve and seven digital branches. The script aligns the coordinate system to the body, removes a detached component of FJ4224 near the neck, rounds positions to 0.01 mm, welds coincident points and stores delta-coded positions and triangles. The viewer subdivides the surfaces and mirrors the left arm nerves for the right side. Small branches widen on screen. Color on these surfaces is an explanatory animation. The central fibre paths, relay markers, contact and cortical patch are illustrations.

## Lung surface references from 3.0

BodyParts3D, Copyright © 2008 The Database Center for Life Science. STL conversion and distribution by Kevin Mattheus Moerman. Licensed under Creative Commons Attribution-ShareAlike 2.1 Japan as distributed by the source repository; these adapted lung-surface data retain that license.

- Source and credits: https://github.com/Kevin-Mattheus-Moerman/BodyParts3D
- Pinned source revision: `f0eeb6e843380cfe6b83797cf8c3e1af74de5e61`
- License terms: https://creativecommons.org/licenses/by-sa/2.1/jp/
- Packaged derivatives: `models/lung-surfaces.json`, `lung-surfaces.bin`, `lung-surfaces.bin.gz`. The five lung records in `models/surfaces/layers.bin.gz` contain per-vertex contact shadows baked from these lobes and retain the same CC BY-SA 2.1 Japan license.

The [internal airway view](../app/body/bronchialCast.json) is derived from the BodyParts3D 4.0 trachea and bronchial surfaces FJ2441–FJ2541 in the packaged atlas. The [reconstruction](../scripts/surfaces/bronchi.py) voxelizes the separate pieces, bridges small gaps, smooths and reduces a continuous surface, assigns nearest atlas labels and samples paths through the air space. Local lining detail, joins and the path illustrations are adaptations under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), © The Database Center for Life Science. The inner lining is illustrative.

BioSim’s `app/body/airwayTree.json` and `app/body/airwayInfill.json` use these five surfaces to constrain illustrative fine branches starting at segmented BodyParts3D 4.0 bronchial trees. This adaptation retains [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/). The script `scripts/surfaces/airways.py` samples the lobe interiors, partitions points and fits short branching paths. With `--infill` it adds routes into previously sparse areas using a finer grid while retaining the first set of branches. The same script with `--vessels` generates `app/body/pulmonaryTree.json`, an illustration rooted on the segmented pulmonary arteries and veins using the same five lobe surfaces and licence. The browser tapers those paths and smooths the large airway and vessel meshes. This is a display extension. These small branches were never segmented.

Five lobe surfaces (FMA7333, FMA7337, FMA7370, FMA7371, FMA7383) retain all 204,408 source triangles. Adaptations: same unit/axis/translation conversion, welded vertices, recalculated and quantized normals, binary packing, display colors, and illustrative breathing deformation. No registration warp was applied. These older lung surfaces are approximately aligned overlays; they do not establish exact correspondence with the 4.0 airways. Pinned URLs, hashes, bounds, and a cross-version trachea comparison are recorded in `docs/lung-surface-provenance.json`.

## Neck artery courses registered from imaging

Wasserthal J. et al., *TotalSegmentator CT dataset* v3.0.0, University Hospital Basel. Licensed under Creative Commons Attribution 4.0 International.

- Dataset: https://doi.org/10.5281/zenodo.6802613 (version record https://doi.org/10.5281/zenodo.22688904)
- License terms: https://creativecommons.org/licenses/by/4.0/
- Publication: Wasserthal et al. (2023), TotalSegmentator: Robust Segmentation of 104 Anatomic Structures in CT Images. *Radiology: Artificial Intelligence* 5(5). https://doi.org/10.1148/ryai.230024
- Subject used: `s0504` (one CT angiogram of the neck). No image data is redistributed.
- Packaged derivatives: `models/registered-vessels.json`, `registered-vessels.bin`, `registered-vessels.bin.gz`.

Adaptations: the scan was segmented with TotalSegmentator's open `total` and `headneck_bones_vessels` models (Apache-2.0); the vertebral arteries were traced through the contrast and all four artery centerlines extracted with VMTK (BSD). Only those centerlines and 23 landmark positions leave the scan. The centerlines were warped onto the BodyParts3D atlas by a thin-plate spline on 19 paired landmarks, moved to end exactly on the atlas vessels they join, eased off atlas bone, and swept into tubes whose calibre comes from published adult values, not from the scan. The four resulting segments are the course of one person's arteries fitted to a different person's skeleton. They are not BodyParts3D geometry and not a measurement of the atlas subject. Landmark residuals, end corrections and bone clearances are in `docs/registered-vessels-provenance.json` in the repository.

## Viewer adaptations

The physiology renderer applies tissue colors, transparency, anterior display cuts, optional section planes, and temporary illustrative heart/lung/diaphragm/digestive deformation. It also corrects display grouping for hepatovenous liver segments and cerebral ventricles, and includes the source ventricular wall in heart selection. Source identities and archived base buffers remain unchanged. Tracer paths are approximate visual guides and do not establish vessel junctions.

## Historical assets (not included in the current release)

Earlier repository revisions included female reference anatomy: Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female v1.5* (2023). CC BY 4.0. Geometry adapted for this viewer.

- Source DOI: https://doi.org/10.48539/HBM352.BTSQ.586
- Dataset: https://lod.humanatlas.io/ref-organ/united-female/v1.5
- Original GLB: https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb
- License: https://creativecommons.org/licenses/by/4.0/

Adaptations: translated native meter/Y-up coordinates onto the stage, coincident vertices welded and source normals averaged, geometry simplified with a 0.2% per-structure relative error bound, and normals quantized. Colors and display systems are curated for this interface. All 888 source meshes are represented, with 1,073 source nodes available as selectable individual or compound concepts.

This is a reference assembly with whole-body surface and selected organs, including female reproductive anatomy. Its skeleton and muscle coverage is partial. It is not a complete model of every human structure or a single-person scan. Eight placenta/umbilical structures are classified under Pregnancy reference and hidden by default.

## Reconstructed neck arteries

`models/reconstructed-vessels.json`, `reconstructed-vessels.bin` and `reconstructed-vessels.bin.gz` are original MIT geometry generated by `scripts/vessels/build-reconstructed-vessels.py`. They are not BodyParts3D meshes. Each of the four segments is a curve fitted between two BodyParts3D vessel ends to close a gap in the packaged atlas; no imaging was used.

## Calibre-adjusted vessels

`models/calibrated-vessels.json`, `calibrated-vessels.bin` and `calibrated-vessels.bin.gz` are BodyParts3D meshes whose vertices were moved radially about their own centerlines to a published adult calibre. They are derivatives of the BodyParts3D source and remain under its terms. The measurements they follow are cited in `models/vessel-calibre/ledger.json` in the repository.

## Blood molecules

`models/molecules/molecules.glb` holds 47 models of what blood contains: the 36 species the body model carries, three plasma proteins, five ions and three blood cells. Small-molecule coordinates are PubChem3D conformers from PubChem (National Center for Biotechnology Information, U.S. public domain data, https://www.ncbi.nlm.nih.gov/home/about/policies/). Peptide and protein coordinates are chains from the wwPDB archive via RCSB PDB, released under CC0 1.0 (https://www.rcsb.org/pages/usage-policy). The accession, chains, experimental method and download hash of every structure are in `assets/molecules/ledger.json` in the repository.

Meshes were generated from those coordinates with `scripts/molecules/build.py` in Blender and are original MIT geometry. LH and inhibin B have no deposited structure and are shown as human chorionic gonadotropin (PDB 1HCN) and activin A (PDB 2ARV), labelled as stand-ins. Blood cells and ions are generated from published dimensions (red cell profile: Evans and Fung, Microvascular Research 1972; ionic radii: Shannon, Acta Crystallographica A 1976; platelet and neutrophil sizes as cited in the ledger). Resting concentrations and cell counts used to draw true numbers are compiled, with every source and conversion, in `assets/molecules/blood-reference.json`; most come from the ABIM Laboratory Test Reference Ranges (January 2026).

### Albumin beside the kidney filter

[Human serum albumin 1AO6](https://www.rcsb.org/structure/1AO6) from the wwPDB is the source of the surface packaged above. [The extraction script](../scripts/molecules/albumin.py) reuses the 2,528 triangles and stores coordinates to 0.01 nm in [the small display file](../app/body/albuminShell.json). The viewer smooths the surface and enlarges the teaching example independently of the glucose ring, cells and pores. The animation is illustrative.

### Hemoglobin in the Body viewer

Park et al., [oxygenated human hemoglobin 2DN1](https://doi.org/10.2210/pdb2dn1/pdb) from the wwPDB, CC0. [The trace extraction](../scripts/molecules/hemoglobin.py) keeps the two resolved alpha-carbon chains, hemes and bound O₂ coordinates. [The surface extraction](../scripts/molecules/hemoglobin_surface.py) smooths the resolved protein heavy atoms, reduces each chain to 3,000 triangles and adds illustrative shadows. The viewer reproduces the assembly transform in the entry. This surface is a rendering aid. It does not represent measured electron density. The missing initial residues stay unresolved.

The two fields of enlarged proteins use the same shape. Motion and displayed oxygen occupancy are illustrative. Switching samples does not model structural rearrangement of deoxygenated hemoglobin.

## Hearing · OpenEar ZETA

Daniel Manuel Sieber, Peter Erfurt, Samuel John, Gabriel Ribeiro dos Santos, Daniel Schurzig, Mads Sølvsten Sørensen and Thomas Lenarz. [The OpenEar library of 3D models of the human temporal bone based on computed tomography and micro-slicing](https://doi.org/10.5281/zenodo.1473724), 2018. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [source publication](https://doi.org/10.1038/sdata.2018.297).

BioSim adapts eight surfaces from `ZETA.zip`, entries 01–05 and 08–10 of `07_3D_Models`. The geometry in `app/body/openEar.json` has been simplified, reoriented, translated, quantized and packed with `scripts/ear/prepare.py`. At runtime it is subdivided, shaded and animated. The basilar membrane is an illustrated fit to the space between the two cochlear segmentations. This is a separate specimen from the whole-body atlas.

## Liver glucose transporter · GLUT2

The cyan surface on the liver cell is adapted from [AlphaFold DB AF‑P11168‑F1](https://alphafold.ebi.ac.uk/entry/P11168) by Google DeepMind and EMBL-EBI, obtained through [RCSB AF_AFP11168F1](https://www.rcsb.org/structure/AF_AFP11168F1). These [AlphaFold data](https://www.alphafold.ebi.ac.uk/) are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [Jumper et al.](https://doi.org/10.1038/s41586-021-03819-2) and [Varadi et al.](https://doi.org/10.1093/nar/gkad1011). The [preparation script](../scripts/molecules/glut2.py) uses the membrane orientation annotated in [UniProt P11168](https://www.uniprot.org/uniprotkb/P11168/entry), omits residues below a prediction confidence of 70, and smooths, shades, reduces and rounds the [geometry](../app/body/glut2Surface.json). BioSim adds a cut plane and color. The displayed shape is a prediction. The membrane and glucose movement are illustrations.

## Muscle membrane · insulin receptor and GLUT4

BioSim uses Protein Data Bank coordinates under [CC0](https://www1.rcsb.org/pages/usage-policy).

- Uchikawa et al. [6PXV](https://www.rcsb.org/structure/6PXV). Extracellular receptor chains A and C with insulin chains D, E, F and G. The animation moves the four insulin copies into their observed bound poses. This illustrates a structural example and does not estimate receptor occupancy.
- S. R. Hubbard. [1IR3](https://www.rcsb.org/structure/1IR3). Two copies of the phosphorylated kinase domain, chain A, drawn without the bound ligands. Their relative positions, activation and connecting segments are illustrative.
- Arora et al. [8DNH](https://www.rcsb.org/structure/8DNH), [Structural insights into actin isoforms](https://doi.org/10.7554/eLife.82015). The cortical strands repeat a smoothed surface of cytoplasmic beta-actin chain B. The relative positions of B and C guide the rotation and spacing. The filament paths and matrix around the muscle membrane are illustrations. [Preparation script](../scripts/molecules/cortex.py) and [display geometry](../app/body/actinSurface.json).
- Yuan et al. [7WSM](https://www.rcsb.org/structure/7WSM). GLUT4 chain A, in one inward-open, inhibitor-bound conformation. The inhibitor is omitted. Sugar transport is illustrated separately.

- The [intracellular relay](../app/body/insulinRelay.ts) uses three additional CC0 Protein Data Bank structures. Each is chain A, centered separately. Yang et al. [1O6K](https://www.rcsb.org/structure/1O6K) supplies an activated human Akt2 kinase domain with the S474D substitution. Park et al. [3QYB](https://www.rcsb.org/structure/3QYB) supplies the RabGAP domain of human TBC1D4. Guo et al. [4LHW](https://www.rcsb.org/structure/4LHW) supplies human Rab8A in a GTP analog-bound state. Other chains, nucleotide analogs and peptides are omitted. The illustration places the three domains together to explain the sequence. Their contacts, relative movement, colors, intermediate states and vesicle attachment are schematic.

`scripts/molecules/muscle.py` verifies the receptor, kinase, relay and GLUT4 sources, extracts resolved Cα runs and helix ranges, reorients them and rounds to 0.1 Å in `app/body/muscleProteins.json`. Ribbon widths, receptor anchors, membrane, vesicle size, counts, motions and positions relative to other molecules are illustrative.

## Meal fat · transport into adipose tissue

Birrane et al., [human lipoprotein lipase and GPIHBP1, 6E7K](https://www.rcsb.org/structure/6E7K), [wwPDB coordinates under CC0](https://www1.rcsb.org/pages/usage-policy). The [preparation script](../scripts/molecules/lpl.py) keeps protein chains A and C in their relative pose, reorients the pair and creates [smoothed display surfaces](../app/body/lplSurface.json) with approximate shading. The attachment, size relative to the vessel, contact with a chylomicron and release of fatty acids are illustrated.

## Muscle respiration · complex IV and ATP synthase

Two human structures are drawn from [Protein Data Bank coordinates under CC0](https://www1.rcsb.org/pages/usage-policy).

- Zong et al. [5Z62](https://www.rcsb.org/structure/5Z62), human cytochrome c oxidase. The display keeps the resolved backbone of all 14 protein chains. The water and proton paths are drawn in front of the enzyme for visibility. They do not locate the catalytic metals.
- Lai et al. [8H9S](https://www.rcsb.org/structure/8H9S), human ATP synthase, state 1. Displayed without the inhibitor (label asym ID K). Eight c subunits, gamma, delta and epsilon turn together as an illustration. The three beta subunits change color to show successive events. This is one experimental conformation. Rigid rotation cannot predict contacts or conformational changes.

`scripts/molecules/synthase.py` verifies the mmCIF digests and extracts continuous Cα runs and helix ranges. It rotates each structure into view and rounds to 0.1 Å. Nonprotein components, unresolved segments and ligands are omitted. Protein scale is shared within the enlarged fold. Membrane lipids, spacing, counts, coupling and marker trajectories are illustrative. A real fold contains more proteins and a complex spatial arrangement.

## Body location picker

The [projector](../scripts/surfaces/locations.py) creates the front-facing [outlines](../app/body/locations.json) from the supplied BodyParts3D reference anatomy. Projected triangles form a union for each region, simplified in millimetres and shown without depth. Small targets have an enlarged highlight. The body map uses the same projection for its overview, close view and adjacent structures. The reference bones, arteries, muscle groups and digestive segments use the supplied 4.0 assembly. The sources and licensing above apply to these derivatives. The spleen, thymus, gallbladder, adrenals, pineal and pituitary use the 4.0 assembly. The thyroid and parathyroids come from 4.3, and lung outlines use the 3.0 surfaces. Interactive close views subdivide the original surfaces for shading. Neither the small-scale texture nor the color comes from a patient scan.

## Iron export and transport

The [extraction script](../scripts/molecules/iron.py) checks the original [CC0 Protein Data Bank coordinates](https://www1.rcsb.org/pages/usage-policy), keeps resolved Cα runs and helices, aligns the two exporter structures on shared residues and rounds to 0.1 Å. See [the display traces](../app/body/ironProteins.json).

- Billesbølle et al. [6W4S](https://www.rcsb.org/structure/6W4S) chain F and [6WBV](https://www.rcsb.org/structure/6WBV) chains A and B, human ferroportin without substrate and bound to hepcidin and cobalt, respectively. Both views are outward-facing. The illustration omits the antibodies and cobalt. The tracked iron and its path are illustrative. The front of the exporter is cut away.
- Noinaj et al. [3V83](https://www.rcsb.org/structure/3V83) chain A, human transferrin with two ferric ions. The replay uses the loaded protein as the display shape throughout. The original site positions anchor enlarged iron markers. Partial occupancy, protein proximity, trajectories, oxidation and loading are schematics.
- Eckenroth et al. [3S9L](https://www.rcsb.org/structure/3S9L), soluble human transferrin receptor 1 dimer A and B with transferrins C and D. [Transferrin extraction](../scripts/molecules/transferrin.py) keeps Cα traces, helices, breaks and the two N-lobe iron positions. The ligand in this engineered complex has one site loaded per carrier. The replay adds illustrative stalks and uses rigid motion. The final heme and alpha chain reuse [2DN1](https://www.rcsb.org/structure/2DN1). The unoccupied ring uses the product geometry with its iron omitted. Compartment sizes and transfer paths are schematic.

## Salivary and pancreatic amylase

The [extraction script](../scripts/molecules/amylase.py) and [display coordinates](../app/body/amylases.json) use [CC0 Protein Data Bank data](https://www1.rcsb.org/pages/usage-policy). Ramasubbu et al., [1SMD](https://www.rcsb.org/structure/1SMD), the human salivary enzyme, and Nahoum et al., [1B2Y](https://www.rcsb.org/structure/1B2Y), the human pancreatic enzyme with acarbose. The script aligns chain A using the common Cα positions, keeps the backbone trace, helices and three catalytic side chains, and rounds to 0.1 Å.

The blue envelope approximates volume around the trace. Five glucose rings are copies of a ring from chain B of 1B2Y, placed along the inhibitor in the pancreatic groove and reused as a spatial guide in the salivary example. This is an illustrated starch fragment, with simplified bridges, omitted atoms and rigid turns for clarity. It does not depict the inhibitor itself or an experimentally observed sequence. The display condenses the net reaction, including water, into one step.

## Amino acid exchange in muscle

The [coordinate reduction](../scripts/molecules/lat1.py) uses three [public PDB structures](https://www.rcsb.org/pages/usage-policy) from [the LAT1 study](https://doi.org/10.1038/s41467-025-56903-w). The [display file](../app/body/lat1.json) keeps matching backbone positions in chain B of [8KDN](https://www.rcsb.org/structure/8KDN), [8KDH](https://www.rcsb.org/structure/8KDH) and [8KDJ](https://www.rcsb.org/structure/8KDJ). It omits the heavy chain. The gold shape uses phenylalanine B601 of 8KDN. The blue shape borrows a histidine side chain from the same entry for illustration.

## Intestinal brush border

The [reduction script](../scripts/molecules/brush.py) reads four [CC0 PDB entries](https://www1.rcsb.org/pages/usage-policy) into a [display file](../app/body/brush.json). Sim and Rose, [2QMJ](https://www.rcsb.org/structure/2QMJ) A, the N-terminal catalytic domain of human maltase-glucoamylase. A bound acarbose atom orients the groove. Maltose is illustrative, the stalk and relative arrangement on the membrane are schematic, and the second domain is omitted.

Chen et al. [7WMV](https://www.rcsb.org/structure/7WMV) and [7YNI](https://www.rcsb.org/structure/7YNI), and Qu et al. [7SLA](https://www.rcsb.org/structure/7SLA), chain A, illustrate the outward, occluded and inward conformations of SGLT1. These are distinct constructs and ligands. 7WMV contains an inhibitor, 7YNI a glucose analogue, and 7SLA uses an engineered protein. The script aligns corresponding Cα positions on less mobile helices and centers the view on the analogue. It retains 562 matched positions per conformation, with breaks, at 0.1 Å resolution for display. These are rounded coordinate increments. See the [structure comparison](https://pmc.ncbi.nlm.nih.gov/articles/PMC10203128/).

The ribbon interpolates those backbone displacements. Gate markers highlight selected residues. Solvent, accessory proteins, side chains and the original ligands are omitted. The crossing, positions of sodium ions and enlarged glucose rings are a visual explanation of coupling. This model cannot determine an individual’s uptake from a sodium result.

## Aquaporin-2

[Frick et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4035913/) report the human aquaporin-2 structure [4NEF](https://www.rcsb.org/structure/4NEF). The [reduction script](../scripts/molecules/aquaporin.py) uses [CC0 PDB data](https://www1.rcsb.org/pages/usage-policy). Chains A–D retain 940 resolved Cα positions in their shared frame, with the reported helix boundaries. The [display file](../app/body/aquaporin.json) also contains markers on two asparagines and four groups at the selectivity filter in each subunit. Coordinates are rounded to tenths of an angstrom for display. The crystal construct is engineered and truncated.

Ribbon widths, highlighted groups, membrane and the paths through each pore are illustrative. The tagged water is enlarged. The comparison with equal osmotic pull is local to the illustration. It does not alter the simulated drink, kidney or urine output.

## Responses to vasopressin

The display uses the [7DW9 complex](https://www.rcsb.org/structure/7DW9) and [its study of vasopressin binding](https://pmc.ncbi.nlm.nih.gov/articles/PMC8324844/). With [CC0 PDB data](https://www1.rcsb.org/pages/usage-policy), [the reduction script](../scripts/molecules/vasopressin.py) keeps the 278 resolved receptor Cα positions on chain R, 238 on the alpha subunit of the coupled G protein on A, and the resolved peptide chain C heavy atoms. The [display coordinates](../app/body/v2receptor.json) share the bound frame. Ligand approach, apparent bonds, highlighting, separation of surfaces, and membrane movements are artistic reconstructions. The engineered complex is cropped to illustrate the pocket and the direction of signaling. The no-binding illustration reuses the same receptor shape.

The [renal signaling overview](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243240/) informs the link to AQP2. Four example channel complexes use the 4NEF reduction above. This scene compresses the two surfaces of a collecting duct cell and enlarges the receptor for clarity. A single local delivery can be viewed independently of the modeled amount of hormone.

### A human ribosome at work

The [reduction script](../scripts/molecules/ribosome.py) uses atomic coordinates deposited by W. Zheng and Y. Xiong for [9P76](https://www.rcsb.org/structure/9P76), [9P7W](https://www.rcsb.org/structure/9P7W), [9P8H](https://www.rcsb.org/structure/9P8H) and [9P72](https://www.rcsb.org/structure/9P72). See the [study](https://doi.org/10.1038/s41467-025-65795-9) and [wwPDB data usage policy](https://www.rcsb.org/pages/usage-policy) (CC0). [ribosome.json](../app/body/ribosome.json) contains reduced surfaces, two carrier traces at each pose and rigid motion of the smaller subunit. The intermediate motion, message and growing peptide are illustrations.

### One cut in the stomach

[Human pancreatic lipase and porcine colipase, PDB 1LPB](https://www.rcsb.org/structure/1LPB), by Egloff and colleagues, provides the resolved backbone positions in [lipase.json](../app/body/lipase.json) and the side chains of Ser152, Asp176 and His263. Coordinates are available under the [PDB data policy](https://www.rcsb.org/pages/usage-policy). [lipase.py](../scripts/molecules/lipase.py) keeps trace breaks and uses the inhibitor only to orient the view. The rendering omits the inhibitor. The protein envelopes, triglyceride, separation and trajectories are illustrations.

The [native structure of human pepsin 3A, PDB 1PSN](https://www.rcsb.org/structure/1PSN) by Fujinaga and colleagues supplies the 326-position backbone trace and two aspartate side chains. [pepsin.py](../scripts/molecules/pepsin.py) centers and rotates chain A for viewing. The structure data are from the [public PDB archive](https://www.rcsb.org/pages/usage-policy) under CC0.

[pepsin.ts](../app/body/pepsin.ts) draws a smoothed envelope, a schematic section of food protein, a water molecule and the two new ends. Their sizes, path, timing and intermediate positions are illustrative. The food and water do not come from the structure. The example omits other solvent and intermediate chemical steps.

### Trypsin activation at the brush border

[7WQW](https://www.rcsb.org/structure/7WQW) supplies the resolved human enteropeptidase core in its active state. [enteropeptidase.py](../scripts/molecules/enteropeptidase.py) retains the two backbone traces, helical intervals and one catalytic side chain. Follow its header to rebuild. Files are checked by digest in [iron.py](../scripts/molecules/iron.py). The arriving protein reuses the [1TRN](https://www.rcsb.org/structure/1TRN) coordinates described below. Both coordinate sets are distributed by wwPDB under CC0.

The [cryo-EM study](https://www.nature.com/articles/s41467-022-34364-9) supports the placement of the precursor beside the catalytic chain but did not resolve individual residues in the bound substrate. The display illustrates docking, a flexible end and the short activation peptide. It uses a mature fold as the scaffold throughout. The connecting stalk, membrane, contact, colors and path through time are representative. They are not experimental positions.

### A peptide at human trypsin

[Human trypsin 1TRN](https://www.rcsb.org/structure/1TRN) supplies the enzyme backbone and selected site atoms. To orient a short synthetic chain in the groove, [protease.py](../scripts/molecules/protease.py) aligns the trypsin in [2RA3](https://www.rcsb.org/structure/2RA3) with 1TRN and samples five positions on the bound inhibitor loop, retaining the lysine side chain. Both structures are distributed by wwPDB under CC0. Run the command in the script header with Python and NumPy. Cached downloads are verified in [iron.py](../scripts/molecules/iron.py).

The visualized substrate is an illustrative peptide. The inhibitor and engineered enzyme from 2RA3 are absent from the reaction. The turnover, new ends, secondary encounters, envelope, colors and other simplifications are illustrations. Most side chains, individual intermediate states and hydrogens are omitted. [PDB-101 on trypsin](https://pdb101.rcsb.org/motm/046) describes selectivity and catalysis.

### One dipeptide at the intestinal lining

The human PepT1 display uses [7PN1](https://www.rcsb.org/structure/7PN1), [7PMX](https://www.rcsb.org/structure/7PMX) and [7PMW](https://www.rcsb.org/structure/7PMW) from the wwPDB under CC0. [pept1.py](../scripts/molecules/pept1.py) verifies downloads through [iron.py](../scripts/molecules/iron.py), aligns the three states with [amylase.py](../scripts/molecules/amylase.py) and samples 460 common backbone positions plus selected atoms of the bound Ala–Phe pair. Run the command in the script header with Python and NumPy.

The traces omit the projecting extracellular domain, unresolved stretches and transporter side chains. The inward swing, proton marker and path, release trajectory, intracellular peptidase, cleavage and relative sizes are illustrations. See the [structure paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC8565842/) and [digestive physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC7176170/) for the distinction between peptide entry and breakdown inside a cell.

### The first bend of the small intestine

The section uses BodyParts3D (credit and license above). [inlet.ts](../app/body/inlet.ts) approximates centers and outer radii from transverse sections through the end of FJ2564 and the bend of FJ2573 toward FJ2606. The pancreas, FJ1896 and FJ3079 come from the packaged atlas. The last few millimetres of the duct junction, papilla, wall layers, folds, contractions and mixing are illustrations. The lumen shows the route of material at the selected minute. Color, volume in this segment, transit times and the proportions of each secretion are illustrative.

See [duodenal anatomy and function](https://www.ncbi.nlm.nih.gov/books/NBK482390/) for the four segments, the pancreatic head and the entry of the secretions, and [NIDDK on digestion](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) for the mixing and absorption sequence.

### The left adrenal gland

The [section](../app/body/adrenal.ts) uses the principal plane of BodyParts3D FJ3129. FJ3480, FJ3467 and FJ3472 retain their atlas positions in the cut. The layer boundaries are estimated inward from the cut edge. Cell groups, incoming nerve, small drainage tributaries and signal highlights are illustrated. These positions do not constitute a tissue measurement. See [Endotext on the adrenal cortex](https://www.ncbi.nlm.nih.gov/books/NBK278945/), [the adrenal medulla](https://pmc.ncbi.nlm.nih.gov/articles/PMC13070227/), [catecholamine physiology](https://www.ncbi.nlm.nih.gov/books/NBK507716/) and [renin and aldosterone](https://www.ncbi.nlm.nih.gov/books/NBK470410/).

The [cell view](../app/body/chromaffin.ts) illustrates acetylcholine, excitation, calcium entry and release from a dense-core granule in one chromaffin cell. See [the local control of catecholamine release](https://pubmed.ncbi.nlm.nih.gov/18005392/) and [chromaffin cell physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC13070227/). Membrane fusion uses the same area-preserving spherical cap as the insulin view. The particle sizes, colors, durations, spacing and transit to the neighboring vessel are explanatory. The local calcium switch leaves the circulating values unchanged.

### Where a heartbeat starts

[Pacemaker view](../app/body/pacemaker.ts) uses BodyParts3D FJ2428, FJ2438 and FJ2439 with the coronary vessels, ascending aorta and arch, superior vena cava and adjoining pulmonary vessels. The [conducting fibres](../app/body/conduction.ts) use representative locations near the superior vena cava and septum. The fine branches follow surface paths along the two ventricular cavity meshes FJ2422 and FJ2423. These are illustrations, not segmented conduction anatomy or measured human activation times.

See [human sinus node anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC4711507/), [pacemaker function](https://www.ncbi.nlm.nih.gov/books/NBK459238/), [the normal conduction pathway](https://www.heart.org/en/health-topics/arrhythmia/about-arrhythmia) and [autonomic control](https://www.ncbi.nlm.nih.gov/books/NBK597441/). The view places illustrative depolarization before mechanical activation on the existing pump clock. A wave of light represents local electrical change, not blood, hormone movement or a recorded ECG.

### Principal cell of the kidney

The sodium channel in this [local collecting duct replay](../app/body/principal.ts) uses [6BQN](https://www.rcsb.org/structure/6BQN), chains A–C, the human epithelial sodium channel in an uncleaved state. The visible opening is a cut and the path through it illustrates direction. Neither conductance nor an open pore radius is inferred from this structure.

The sodium–potassium pump uses [7E1Z](https://www.rcsb.org/structure/7E1Z), [7E21](https://www.rcsb.org/structure/7E21) and [7E20](https://www.rcsb.org/structure/7E20) from [Guo et al.](https://doi.org/10.1038/s41467-022-31602-y). [principal.py](../scripts/molecules/principal.py) aligns the transmembrane core and extracts shared alpha-carbon positions in chains A–C, three sodium sites, two potassium sites and a subset of the ATP analog. All four source structures are wwPDB data under CC0. Shape interpolation, ATP use, ion movement, spacing, timing and relative sizes are illustrations. One cycle represents the exchange ratio. The two sides are brought together across a compressed cell. Cytosol shading and small background structures supply context only.

See [principal cell transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC4284417/) and [regulation of the two proteins](https://pmc.ncbi.nlm.nih.gov/articles/PMC5004664/). The replay collects ions from a shared pool. It does not imply that the two proteins operate in lockstep. The isolated ATP intervention changes no experiment-wide balances.

## Thyroid section

The [section shell](../app/body/thyroidShell.json) uses the three BodyParts3D 4.3 thyroid meshes FJ3670, FJ3671 and FJ3672 from the additive package credited above. © 2008 The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/), including this adapted geometry. The [builder](../scripts/surfaces/thyroid.py) combines the parts, closes seams, smooths and simplifies the boundary and stores positions relative to the neck in hundredths of a millimetre. The viewer subdivides the result and generates two oblique cut faces. Follicles and the release pattern are illustrated separately.

## Release of thyroxine

[Human thyroglobulin, 6SCJ](https://www.rcsb.org/structure/6SCJ) and [human MCT8 with thyroxine, 9FKN](https://www.rcsb.org/structure/9FKN) are wwPDB data under CC0. [thyroxine.py](../scripts/molecules/thyroxine.py) uses the download and verification helpers from [iron.py](../scripts/molecules/iron.py). It reduces the two resolved protein chains in 6SCJ to clusters of up to three consecutive alpha carbons. The display omits glycans. It takes the MCT8 backbone, four iodine atoms, twenty other non-hydrogen atoms of T4 and their bond connections from 9FKN. The resolved outward-facing pose is a static reference. The route to and from this position, pocket geometry, lysosome, cleavage and plasma transport are illustrations with independent magnifications.

See [Coscia et al.](https://doi.org/10.1038/s41586-020-1995-4) on the thyroglobulin structure, [Tassinari et al.](https://doi.org/10.1038/s41467-025-59751-w) on the transporter and [Endotext](https://www.ncbi.nlm.nih.gov/books/NBK285550/) on the sequence of secretion.

## Gastric acid pump

Two porcine gastric pump structures from the wwPDB, distributed under CC0. [5YLU](https://www.rcsb.org/structure/5YLU) is an engineered, luminal-open structure with vonoprazan bound. [6JXH](https://www.rcsb.org/structure/6JXH) is a Y799W potassium-occluded structure. [gastric.py](../scripts/molecules/gastric.py) verifies source hashes, aligns alpha-chain helices M7–M10 and keeps shared alpha-carbon positions for chains A and B. The occupied entrance uses HKT A1101 atoms and connections in 5YLU. The held site uses K A1112 of 6JXH and protein oxygen atoms within 3.5 Å. Other potassium positions elsewhere on the structure are omitted.

The two structures have different experimental stabilizers. The clear entrance is illustrated by omitting the blocker from the 5YLU trace. The path of a proton from near Glu820, the potassium approach, membrane, marker sizes and transition between traces are illustrations. The comparison illustrates occupancy without modeling a drug concentration or effect in a person. See [Abe et al. on luminal access](https://doi.org/10.1038/s41586-018-0003-8) and [Yamamoto et al. on the bound site](https://doi.org/10.7554/eLife.47701).

## Female pelvic and kidney references

[3D Reference Organ Set for Female, v1.10](https://doi.org/10.48539/HBM637.DWBM.744), Kristen Browne and Heidi Schlehlein, HuBMAP Human Reference Atlas, 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The underlying reference uses the Visible Human Dataset from the US National Library of Medicine. See the [HRA record and source attribution](https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.10/metadata.json) and [reference library](https://humanatlas.io/3d-reference-library).

[The preparation script](../scripts/pelvis.py) extracts 47 internal surfaces from the united female GLB. It converts metres to millimetres, recentres every part together, quantizes to a 0.01 mm grid and delta encodes the meshes. This grid expresses storage precision. The viewer smooths selected surfaces and adds its own colors, materials, transparency, names and pulse cue. Local endings of the vessels and ligaments mark limits of the selected meshes. The scene keeps this reference separate from BodyParts3D.

[The kidney extractor](../scripts/kidneys.py) uses the same source, coordinate grid and encoding for 83 surfaces across both kidneys, their collecting systems and renal arteries. Each view rotates the whole kidney and its connections together. Cut faces, striations, lighting, moving fluid and arterial pulse cues are illustrations. The proximal ureter is cropped for display. These sections use a separate reference from the exterior body. They do not identify the geometry of a particular visitor.

Anatomical context follows the NCBI Bookshelf overviews of the [female pelvis](https://www.ncbi.nlm.nih.gov/books/NBK538435/), [uterine tubes](https://www.ncbi.nlm.nih.gov/books/NBK547660/) and [broad ligament](https://www.ncbi.nlm.nih.gov/books/NBK499943/).

## Walking

Luís Moreira, Joana Figueiredo, Pedro Fonseca, João P. Vilas-Boas and Cristina P. Santos. [Lower limb kinematic, kinetic, and EMG data from young healthy humans during walking at controlled speeds](https://www.nature.com/articles/s41597-021-00881-3), Scientific Data 8, 103 (2021). [Figshare data, version 1](https://doi.org/10.6084/m9.figshare.13169240.v1), CC0. The right-leg curves in `app/body/gaitProfiles.json` combine processed samples at 2, 3 and 4 km/h across the same 13 contributors. These aggregates drive an illustrative pose of BodyParts3D.

To reproduce, download the ASCII archive outside the checkout and run with Python 3 and NumPy.

```sh
python3 scripts/movement/walking.py "/path/to/ASCII files.zip" > app/body/gaitProfiles.json
```

## Flavor and the upper airway

[The right nasal passage](../app/body/nasalShell.json) uses the [Carleton University Standardized Human Nasal Cavity Geometry](https://doi.org/10.5683/SP3/T4FYPY) by Matthew R. Johnson, Yuan Liu and Edgar A. Matida, version 1, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See Liu Y, Johnson MR, Matida EA, Kherani S and Marsan J, [Creation of a standardized geometry of the human nasal cavity](https://doi.org/10.1152/japplphysiol.90376.2008), Journal of Applied Physiology 106, 784–795 (2009).

The right olfactory tract and nerve bundles use FJ4012–FJ4018, BodyParts3D 4.3, © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [preparation script](../scripts/surfaces/nasal.py) turns the air cast inward, removes its end caps, reduces the wall to 26,000 triangles and packs the wall and nerve geometry at 0.01 mm coordinate resolution. This precision is for storage. The nasal model, teeth, tongue and nerve paths are different references. The soft palate, throat extension, tissue margins and highlighted areas are illustrations fitted to them. The profile follows samples of FJ2810. The scene adds color, a movable section, illustrative air paths and responses. The original data and the export archives stay outside the repository.

The [olfactory bulb section](../app/body/olfactoryBulb.ts) uses the same FJ4012–FJ4018 surfaces rotated into a side view. The porous plate, connective tissue, lining, covering of the bulb and small groups of endings are original illustrations. The separate human reconstruction linked in [the model notes](../docs/PHYSIOLOGY_MODEL.md#through-the-bone-into-the-olfactory-bulb) is a reading reference.

## Peripheral nerve atlas

The **Nerves** layer, the illustrated taste pathway and the chewing and expression muscles, parotid glands and ducts on the head use [Z-Anatomy, revision 4a317a3, December 2026](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Human 3D models and anatomy by Kousaku Okubo and Gauthier Kervyn. Blender add-on by Marcin Zielinski, Gauthier Kervyn, Morgan Le Chénéchal and David Rodriguez. The Blender add-on is not bundled. The [source license and credits](https://docs.google.com/document/d/1peWW_7IiVgTTAwcI_auv38YSJ6qGWRuTMxzzhkRpXIk/edit) include BodyParts3D © The Database Center for Life Science and *Cranial Nerves and Foramina* © University of Dundee, CAHID, both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The adapted curves, directory, two conversion scripts and derived nerve illustrations are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Please preserve credits and license when sharing. Other anatomy in the scene retains its separate attribution above.

- [Source archive](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97/Z-Anatomy.zip), SHA-256 `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`. Use this version of `Z-Anatomy/Startup.blend` outside the project.
- Run `scripts/surfaces/nerve_curves.py` with Blender, then `scripts/surfaces/register_nerves.py` as described at the top of each file. Only selected nerve curves and skeletal registration landmarks are read. Inner ear anatomy is excluded. The extract expands the mirrored cauda equina and assigns left and right names.
- A smooth deformation of the paths and their Bézier handles fits 177 skeletal landmarks to the BodyParts3D reference pose. The stored coordinates are quantized, with the source radii along the tracks. The viewer generates tubes, enlarges narrow fibres, adds lighting and highlights a sensory route. This alignment between references is approximate. The models, colors and timing describe an example, independent of any individual's anatomy.

## Muscles of the face, jaw and scalp

The [muscle map](../app/body/muscleMap.json) uses simplified front projections of the selectable atlas meshes. [Triangle export](../scripts/surfaces/map-mesh.mts) and [mask conversion](../scripts/surfaces/part_map.py) retain the layer identifiers. FJ entries derive from BodyParts3D 4.0 credited above. ZA entries derive from the Z-Anatomy adaptation below. The combined muscle map is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [eight camera corrections](../app/body/muscleFit.json) use the retained outline to exclude remote fragments from framing.

The [skeletal map](../app/body/boneMap.json) and [vessel map](../app/body/vesselMap.json) are simplified projections of the BodyParts3D 4.0 meshes credited above under CC BY 4.0. The same scripts produce the two maps and a [camera correction](../app/body/boneFit.json) for the right seventh costal cartilage. The projections show position and overlap in the reference pose. Their outlines omit depth and simplify fine edges.

The Z-Anatomy credits and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license above apply to the adapted facial atlas, the conversion, its viewer code and derived illustrations. The script `scripts/surfaces/face_muscles.py` runs on the same December 2026 archive with Blender 4.4. It reads 24 muscle surfaces, one parotid gland and its duct on each side. It applies the wall modifiers on the gland, verifies the two sides mirror one another and packs one copy of the vertices and triangles into `app/body/expressionAtlas.json`. The viewer reconstructs the other side, refines contours, orients normals and adds illustrative colour and fibres. Placement is a shared scale and translation into the BodyParts3D reference pose. Neither the fit nor the illustrative tissue texture describes an individual.

## Glucose storage in the liver

The [liver illustration](../app/body/storeSugar.ts) and the [branch view](../app/body/branchTip.ts) use [two human enzyme references](../app/body/liverStorageFolds.json) prepared with [liver_storage.py](../scripts/molecules/liver_storage.py). The mutase, uridylyltransferase and sugar references are shared with the muscle illustration below.

- Petit and colleagues, [3FGU](https://www.rcsb.org/structure/3FGU), human glucokinase with glucose, [PDB CC0](https://www.rcsb.org/pages/usage-policy). The ribbon shows the resolved part of chain A, with separate runs where positions are missing. This structure starts at residue 12. It illustrates the shared catalytic region.
- [AlphaFold DB AF-P54840-F1](https://alphafold.ebi.ac.uk/entry/P54840), the predicted human liver glycogen synthase GYS2 by Google DeepMind and EMBL-EBI, obtained from [RCSB Models](https://models.rcsb.org/AF_AFP54840F1.bcif) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [Jumper et al.](https://doi.org/10.1038/s41586-021-03819-2) and [Varadi et al.](https://doi.org/10.1093/nar/gkab1061). The illustration retains backbone positions at residues 22–285 and 291–622, omits uncertain ends and a loop, centres and rounds the coordinates and draws ribbons. Relative sizes, locations and timing are illustrative. This single-chain prediction does not establish the location or motion of a bound sugar.

## A sugar enters muscle storage

The [glucose storage illustration](../app/body/storeSugar.ts) uses the sugar, UDP and human synthase references in the branch section below. [storage.py](../scripts/molecules/storage.py) projects resolved chain A backbone traces for the other three human enzymes. The [PDB archive distributes structure data under CC0](https://www.rcsb.org/pages/usage-policy).

- Rabeh and colleagues, [2NZT](https://www.rcsb.org/structure/2NZT), human hexokinase II.
- Backe and colleagues, [6SNQ](https://www.rcsb.org/structure/6SNQ), human phosphoglucomutase 1 isoform 2.
- Fuehring and colleagues, [4R7P](https://www.rcsb.org/structure/4R7P), human UDP-glucose pyrophosphorylase isoform 1.

Each ribbon represents a separate protein. The view scales the proteins down around an enlarged sugar. Motion, positions relative to each other, the ATP marker and group transfers are schematic. Hidden atoms, ions, charges and water are omitted. The coordinate sources do not track one sugar through a cell.

## Gallbladder section

The gallbladder profiles adapt BodyParts3D FJ2817 under the license above. [The sampling script](../scripts/gallbladder.py) intersects the surface with 29 transverse planes. The origin is near the neck at (−28.4, 1167.45, 35.4) mm. The long axis follows (−26, −30, 32), with the view oriented using (0.3, 0.5, 1). The local x axis points back toward the neck. Sixteen radii per profile are interpolated along the sac. The short cystic duct uses seven adapted landmarks from FJ3080. Thickness, closed tip, muscle, vessels, lining, bile and deformation are constructed illustrations. The inside view adapts transverse centres of FJ3079 for the larger duct. The opening, turn and interrupted folds are illustrative. The position guide projects the sac profile and spreads the two ducts apart for visibility.

## Stored bile on the way to the intestine

The lumen path in [bileRoute.ts](../app/body/bileRoute.ts) adapts transverse centres from BodyParts3D FJ3080 and FJ3079. The visible shell uses the atlas ducts and the same gallbladder as the wider view. The fluid surface, highlighted portion, light intensity and route timing are illustrative. The last few millimetres share the reconstructed opening used by the duodenum and pancreatic route.

## Gas exchange in a red blood cell

[Red cell exchange](../app/body/redCellShift.ts) uses [wwPDB data under CC0](https://www.rcsb.org/pages/usage-policy). [carbon.py](../scripts/molecules/carbon.py) checks the coordinate files, builds a smoothed enzyme surface and aligns the two transporter traces at their common interface.

- Human carbonic anhydrase II, [PDB 3D92](https://www.rcsb.org/structure/3D92). The zinc and nearby bound CO₂ locate the [substrate pocket](https://doi.org/10.1074/jbc.M805353200).
- Human band 3 (AE1), [PDB 8T45](https://www.rcsb.org/structure/8T45) and [8T47](https://www.rcsb.org/structure/8T47). The [study of these structures](https://pmc.ncbi.nlm.nih.gov/articles/PMC11338459/) describes inward and outward bicarbonate states. The coordinate file labels the carbon-containing ligand CO3. We use its carbon position as a reference. The hydrogen, ion paths and interpolated movement are illustrative.

The hemoglobin surface reuses 2DN1 credited separately. The proteins are arranged for comparison. Their relative locations and contacts in the cell are illustrative.

## Bile salt pump

The [BSEP illustration](../app/body/bsep.ts) uses [wwPDB coordinate data under CC0](https://www.rcsb.org/pages/usage-policy). [bsep.py](../scripts/molecules/bsep.py) extracts the two resolved traces, the bound bile salt and the ATP and ADP references.

- Wang et al., [PDB 7E1A](https://www.rcsb.org/structure/7E1A), chain U with taurocholate. See [the study of substrate binding](https://doi.org/10.1038/s41422-021-00611-9).
- Liu et al., [PDB 8PMJ](https://www.rcsb.org/structure/8PMJ), chain A with the pump trapped using vanadate. See [the study of extrusion](https://doi.org/10.1038/s41467-023-43109-1).

The ribbons join only contiguous backbone positions resolved in both entries. For display, the membrane regions are aligned rigidly and helix widths follow the second entry. The two blue lobes mark approximate nucleotide-binding regions. The second fold shows ATP and ADP with the trapping reagent and metal ions omitted. The membrane, release, transition, scale of the highlighted symbol between cells and contact with neighbouring structures are illustrations.

## One glycogen branch

The [branch illustration](../app/body/branchTip.ts) uses data from the [PDB archive under CC0](https://www.rcsb.org/pages/usage-policy). [glycogen.py](../scripts/molecules/glycogen.py) projects resolved backbone traces to a local frame while retaining breaks. It also extracts a UDP-glucose pose. See [glycogenFold.json](../app/body/glycogenFold.json).

- McCorvie and colleagues, [7Q13](https://www.rcsb.org/structure/7Q13), human muscle glycogen synthase. The muscle storage replay shows chain A. The liver view uses the GYS2 prediction credited above.
- Su and colleagues, [8EMS](https://www.rcsb.org/structure/8EMS), human liver glycogen phosphorylase. The breakdown replay shows chain A as a reference for the family, including when opened from muscle.
- Chaikuad and colleagues, [3T7O](https://www.rcsb.org/structure/3T7O), UDP-glucose from the human glycogenin complex. The donor contributes a sugar-ring template and the nucleotide geometry. The illustration omits some groups for visibility.

The example enlarges the sugars differently from the enzyme. The chain and its fork, motion, phosphate and changing links are illustrative. The separate entries do not show a complex of these components or a time sequence.

## Kidney filter

Heidi Schlehlein, [3D Glomerulus Functional Tissue Unit v1.0](https://doi.org/10.48539/HBM523.RDFD.869), HuBMAP Human Reference Atlas, 2026. Project lead Katy Börner, reviewer Sanjay Jain. [NIH 3D entry](https://3d.nih.gov/entries/3DPX-023604?version=2) · [Source GLB](https://cdn.humanatlas.io/digital-objects/3d-ftu/glomerulus/v1.0/assets/glomerulus.glb) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

[glomerulus.py](../scripts/surfaces/glomerulus.py) welds, reduces, rescales, quantizes and packs both arterioles, the capillary bed and the 15 podocytes. The adapted [surfaces](../app/body/glomerulusAtlas.json) include the nearest podocyte for each capillary vertex. Their colors, the regions of proximity, the surrounding capsule, the fluid, the tubule opening and motion are BioSim illustrations. Locations show a reference anatomy. Surface proximity does not resolve filtration slits or individual blood paths.
