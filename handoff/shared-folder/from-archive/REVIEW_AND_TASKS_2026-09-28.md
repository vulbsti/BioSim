# BioSim (Human Atlas) — review and executable task list

Reviewed 2026-09-28 against `vulbsti/BioSim`, branch `simulate` at `da480b7` (14 commits). No code was changed for this review.

## 1. Bottom line

The repo is a well-engineered **interactive anatomy atlas plus a set of bounded physiology pilots**, not yet a body replica. Its strength is discipline: physical units, conservation ledgers, pinned published models, and honest receipts. Its weakness for the stated goal is breadth: exactly **one** Blender-authored asset package exists (a procedural vastus lateralis muscle pilot), and only **one** end-to-end multiscale pathway runs (meal → insulin → muscle glucose). Everything else in the body is either a BodyParts3D surface mesh with illustrative animation, or a coarse relative-signal model.

A literal "near-perfect replica of the human body" is not an achievable end state (the repo's own plan says so in `docs/MULTISCALE_EXECUTION_PLAN.md` §1). The realistic target is a growing set of organs and mechanisms that are anatomically sourced, simulated with real equations, and visibly linked across scales. The task list below is written toward that.

## 2. What exists today

| Area | What is there | Where |
|---|---|---|
| 3D anatomy atlas | BodyParts3D 4.0 + 34 meshes from 4.3 + 5 older lung lobes: 2,273 selectable meshes, 3,457 concepts, 2.55 M triangles, 15 systems. **Adult male only** (female was removed in `264faee`). Search, isolate, explode, section planes, mobile layouts. | `public/models/`, `app/scene.tsx`, `app/atlas-loader.ts` |
| Whole-body motion | Heart contraction, breathing lungs/diaphragm, swallowing, gut waves, blood/air tracers. **Display only**: fixed easing curves, tracer paths from binned vertex averages, no valves/chambers, no centerlines, no feedback into the solver. | `app/physical/*`, `docs/PHYSICAL_ANATOMY.md` |
| Whole-body physiology engine | Web Worker, 1 s steps. 13 blood + 9 interstitial + 1 lymph pool; 5 species (glucose, amino acids, lipid, O₂, CO₂); 31 hormones as **relative activities** (no concentrations, no receptors); 34-node cerebral flow schematic; save/fork/resume. | `app/simulation/engine.ts` (660 lines), `transport.ts`, `endocrine.ts`, `brain.ts` |
| Molecular lab (P1) | Unit/ownership kernel, ligand-binding fixture, reproduced Sedaghat 2002 insulin signaling (PI3K/Akt/GLUT4) vs independent solvers. | `app/molecular/*`, `app/simulation/core/*`, `models/sedaghat2002/` |
| Blender muscle pilot (P2) | 4 `.blend` scenes (muscle, fascicle, fiber, sarcomere) + 8 GLBs, built by one 247-line script. Muscle level reuses source BodyParts3D surfaces; the rest is **procedural teaching geometry**: straight equal cylinders in a hex grid, painted banding, 91-filament sarcomere lattice. Manifest status `representative_visual_prototype`. | `assets/multiscale/muscle-pilot/`, `scripts/blender/build-muscle-pilot.py`, `app/tissue/*` |
| Circulation pilot (P3) | 10-compartment pulsatile synthetic circuit, insulin transport/exchange/clearance, portal routing. No gas chemistry, not anatomical topology. | `app/circulation/*` |
| Meal → muscle (P4) | Opt-in pathway coupling digestion → P3 insulin → Sedaghat signaling → GLUT4 → muscle-cell glucose pool; tissue explorer reads body state. | `app/simulation/multiscale-meal.ts`, `docs/P4_IMPLEMENTATION.md` |
| Excitation (P5 groundwork) | Shorten 2007 **mouse** fiber model at fixed length drives calcium colouring. No force, no NMJ, no nerve. | `app/tissue/excitation*`, `models/shorten2007/` |
| Verification | Unit/numerical tests, Playwright browser suite, verification scripts, dated receipts in `validation/`. | `tests/`, `scripts/verify-*.ts` |

Roadmap status (`docs/multiscale-roadmap.json`): P0 complete; P1–P5 in progress with open gates; P6–P10 (brain, endocrine axes, organ units, integrated suite, molecular refinement) not started.

Fresh run in this review: typecheck and all unit/verify suites pass (§6).

## 3. What is missing

### 3.1 Blender assets (the biggest gap)

1. **Only one asset package exists.** No Blender work for heart, lungs, liver, kidney, gut, brain, vessels, nerves, skin, or any cell type besides muscle. Every other organ is a BodyParts3D surface with no interior.
2. **The existing package has a real geometry bug.** `Mesh.tube()` in `scripts/blender/build-muscle-pilot.py:34` duplicates the seam vertex ring for UVs but never welds it, so every "closed" tube is topologically open (e.g. 3,102 non-manifold edges on the myofibrils, 7,098 on the thick-filament assembly). Unusable as a collision or simulation domain.
3. **No reusable pipeline.** Builders, materials, export, receipts and previews are all inlined in one muscle-specific script. There is no shared library, no per-package spec runner, no staging/atomic promote, no clean-room rebuild.
4. **Blender is not reproducible from the repo.** The build expects a portable Blender 4.4.3 at `work/tools/…` that is git-ignored; nothing downloads it, and there is no CI. This container has no Blender either.
5. **No rigging, shape keys or deformation.** Nothing in Blender drives contraction; heart/lung motion is shader-free vertex easing in `app/physical/`.
6. **Fake LOD.** Muscle `context` and `detail` GLBs are both 2,704 triangles.
7. **Flat materials.** Principled base colour + roughness only; no normal/displacement, subsurface, wet surfaces.
8. **Diagnostic renders missing.** One orthographic beauty preview per scene; no turntable, wireframe, normals, cross-section or scale-bar renders.
9. **No evidence ledger.** Fiber counts, diameters, spacing and capillary layout are chosen values with no citation per parameter.
10. **Anatomy content gaps at the micro level:** endomysium/perimysium/epimysium, pennation, tendon continuity, branching capillary network, SR, T-tubules/triads, mitochondria, nuclei, NMJ, titin/nebulin/troponin/tropomyosin.
11. **Source mesh gaps at the macro level:** lungs are unregistered older surfaces (up to 21.6 mm off), no vessel centerlines or junction graph, 31 unresolved cerebral vessel candidates, no brain region atlas, female reference absent.

### 3.2 Simulations

1. **Hormones are relative scalars**, not concentrations with transport, receptors and clearance (except insulin in the pilot).
2. **Two unreconciled circulations**: the pulsatile insulin circuit and the mean-flow glucose circuit use different volumes and populations (P4 gate 1).
3. **No spatial tissue model**: the muscle is one aggregate cell pool; no patch refinement/aggregation.
4. **No gas chemistry or acid–base** in the circulation pilot; CO₂ is a linear approximation.
5. **No mechanics**: no muscle force, no heart pressure–volume model, no lung mechanics, no joint motion.
6. **No functional nervous system**: sympathetic/parasympathetic are two scalars; no neurons, synapses, reflexes, NMJ.
7. **No kidney transport, RAAS, liver lobule, islet, alveolar, villus or cardiac conduction units.**
8. **No human calibration**: every pathway passes engineering checks but none is fitted to or validated against human data.
9. **Visuals are not driven by simulation**: heart/lung animation uses rates from the engine but shapes are illustrative.

### 3.3 Project infrastructure

- No `.github/` CI; everything is verified by hand and stored as JSON receipts in the repo.
- The public demo predates the `simulate` branch work.
- No `CLAUDE.md`/contributor guide; context lives in long handoff documents.
- Documentation overhead is high relative to code (~11k lines of docs/JSON vs ~5k lines of app logic).

## 4. Prioritized task list

Each task is sized to be one thread / one PR. "Needs" flags what the task depends on beyond code: **Blender** (headless Blender available in the container), **Data** (licensed external dataset or paper values), **Review** (a human anatomist/physiologist).

### Tier 0 — Unblock the Blender pipeline (do first; all executable now)

| # | Task | Deliverable / done when | Needs |
|---|---|---|---|
| T0.1 | **Blender toolchain in repo.** Script that downloads Blender 4.4.3 to `work/tools/`, verifies the SHA-256 already pinned in the asset README, plus a SessionStart hook so cloud sessions have it. | `scripts/blender/setup.sh`; `blender --version` works in a fresh session. | network access to download.blender.org |
| T0.2 | **CI.** GitHub Actions running `npm run check`, unit tests, `verify:*`, and a headless Blender build + audit job. | Green workflow on a PR. | T0.1 |
| T0.3 | **Fix the tube/link seam bug.** Weld seam vertices, keep UV split in loop UVs; extend `audit-muscle-pilot.py` to classify every boundary loop as a named intentional cut or fail. | Audit reports 0 unclassified boundary edges on generated meshes; source BodyParts3D meshes untouched. | Blender |
| T0.4 | **Extract a shared asset library.** Move mesh builders, materials, GLB export, manifest/receipt writing and previews into `scripts/blender/lib/`; one spec-driven entry point per package; build into a staging dir then promote atomically. | Muscle pilot rebuilds byte-for-byte equivalent (or with documented diffs) through the new pipeline. | Blender |
| T0.5 | **Diagnostic render suite.** Turntable, wireframe, normals, cross-section, scale bar under locked colour management for every package. | Renders written per build and linked from the receipt. | Blender |
| T0.6 | **Real LODs.** Decimated muscle context LOD; screen-space error target in the manifest; tissue explorer switches by distance. | Context LOD < 50% of detail triangles with the same entity IDs. | Blender |
| T0.7 | **Parameter/evidence ledger.** JSON schema (value, units, species, citation, page/figure, uncertainty, reviewer status) + validator; fill it for existing muscle pilot values. | Every generated dimension in the spec points at a ledger entry or is labelled "artistic". | — |

### Tier 1 — Upgrade the muscle to a credible multiscale showcase

| # | Task | Deliverable / done when | Needs |
|---|---|---|---|
| T1.1 | **Fascicle v0.3**: literature-constrained fiber diameter distribution, pennation angle, endomysium/perimysium/epimysium layers, branching capillary graph (not straight rods). | New fascicle GLBs + ledger entries; audit clean. | Blender, Data (paper values) |
| T1.2 | **Fiber ultrastructure layers**: SR, T-tubules/triads, subsarcolemmal and intermyofibrillar mitochondria, peripheral nuclei, basal lamina, as separately pickable semantic objects. | Tissue explorer can toggle each layer. | Blender, Data |
| T1.3 | **Sarcomere proteins + shape keys**: titin, nebulin, troponin/tropomyosin; shape keys for 2.0–3.2 µm lengths instead of runtime translation. | Sarcomere length slider drives Blender shape keys in the GLB. | Blender |
| T1.4 | **Human muscle force model**: replace mouse-only colouring with a Hill-type or Huxley cross-bridge model producing force from the existing calcium/activation state. | Force trace in tissue explorer; unit tests vs published force–length and force–velocity curves. | Data |
| T1.5 | **Force-driven deformation**: sarcomere length ↔ fiber ↔ fascicle ↔ muscle belly via shape keys/armature; picking works on deformed mesh. | Contraction animation driven by T1.4 output. | T1.3, T1.4 |
| T1.6 | **NMJ + motor neuron asset and model** (acetylcholine release, cleft clearance, receptor current) feeding the excitation model. | Stimulus → end-plate potential → calcium → force chain runs. | Blender, Data |

### Tier 2 — Organ asset packages (Blender) paired with their simulations

Order chosen so each package has an existing or next-phase simulation to drive it.

| # | Task | Deliverable / done when | Needs |
|---|---|---|---|
| T2.1 | **Heart package**: 4 chambers, 4 valves with leaflets, papillary muscles/chordae, coronary arteries, conduction system (SA/AV node, bundle, Purkinje); rigged for chamber-specific contraction and valve open/close. | Replaces illustrative cardiac easing in Whole body view. | Blender, Review |
| T2.2 | **Cardiac simulation**: time-varying elastance 4-chamber model with valves coupled to systemic/pulmonary circuit; drives T2.1 volumes and valve states. | Pressure–volume loops within textbook ranges; tests. | Data |
| T2.3 | **Vessel centerline graph**: skeletonize BodyParts3D arteries/veins in Blender (or Python) into a junction graph with radii; replaces binned-vertex tracer paths. | Graph JSON with node IDs mapped to mesh IDs; flow tracers follow real centerlines. | Blender |
| T2.4 | **Unify circulations**: merge pulsatile insulin circuit and mean-flow glucose circuit onto one topology (ideally T2.3's). | P4 gate 1 closed; conservation tests pass. | T2.3 |
| T2.5 | **Lung package**: registered lobes, bronchial tree to ~generation 16, alveolar sac/acinus template; rigged breathing. | Replaces unregistered 3.0 lobes; registration error reported. | Blender, Data |
| T2.6 | **Gas exchange + acid–base**: O₂–Hb dissociation, CO₂/bicarbonate buffer, alveolar gas; drives T2.5. | P3 gas criteria met in tests. | Data |
| T2.7 | **Kidney package**: cortex/medulla, pyramids, calyces, renal vasculature, nephron template (glomerulus → collecting duct). | Pickable nephron segments. | Blender |
| T2.8 | **Renal transport + RAAS**: nephron segment transport, renin/angiotensin/aldosterone as physical species with liver/lung/adrenal sources. | M4 demo: ACE inhibition changes angiotensin II before pressure. | T2.7, Data |
| T2.9 | **Liver package + lobule template** (portal triad, sinusoids, bile canaliculi) and hepatic glucose/glycogen model. | Replaces coarse liver pool for glucose. | Blender, Data |
| T2.10 | **GI package**: stomach/intestine wall layers, villus/crypt template, pancreatic and bile ducts routed correctly. | Digestion uses duct routes, not blood-borne enzymes. | Blender |
| T2.11 | **Pancreatic islet template + beta-cell secretion model** replacing the synthetic insulin secretion law. | Closes P4 secretion boundary. | Blender, Data |

### Tier 3 — Nervous system and brain

| # | Task | Deliverable / done when | Needs |
|---|---|---|---|
| T3.1 | **PNS gap inventory** of the 144 nervous meshes vs target routes (roots, ganglia, plexuses, sympathetic chain). | Gap list JSON + doc. | — |
| T3.2 | **Stretch reflex route assets**: muscle spindle, afferent, DRG, spinal cord segment (grey/white matter), interneuron, motor neuron, ventral root. | Pickable route linked to vastus lateralis. | Blender, Review |
| T3.3 | **Stretch reflex simulation** (M2): spindle transduction, conduction delay, spinal synapses, motor output into T1.6. | Reflex latency compared with published values. | T1.6, Data |
| T3.4 | **Brain region package** registered to one open human atlas space (cortical parcellation, deep nuclei, brainstem, cerebellum, ventricles). | Registration residuals recorded. | Blender, Data |
| T3.5 | **Resolve the 31 unresolved cerebral vessel candidates** and build neurovascular coupling for one region. | Coverage JSON updated; perfusion responds to demand. | Data |
| T3.6 | **Cardiac autonomic control + baroreflex** driving T2.2. | Heart rate responds to pressure perturbation. | T2.2 |

### Tier 4 — Endocrine and whole-body breadth

| # | Task | Needs |
|---|---|---|
| T4.1 | Audit all 31 relative hormones: mark each causal / descriptive / unresolved; convert the top 5 (glucagon, cortisol, epinephrine, ADH, aldosterone) to physical species with transport and receptor effects. | Data |
| T4.2 | Muscle patch spatial refinement/aggregation with conserved inventories (P4 gate 3). | — |
| T4.3 | Human calibration: admit one oral-glucose dataset and fit/validate the meal → insulin → uptake path (P1/P4 gates). | Data |
| T4.4 | Cell template library in Blender (endothelial cell, RBC, neuron, hepatocyte, enterocyte, beta cell) with instancing in the runtime. | Blender |
| T4.5 | Skin/thermoregulation package + model. | Blender, Data |
| T4.6 | Female reference anatomy (decide whether to restore; it was removed in `264faee`). | Decision |

### Tier 5 — Product and ops

| # | Task |
|---|---|
| T5.1 | Deploy `simulate` to the public demo (currently stale). |
| T5.2 | Measure frame time/GPU memory on named devices; set budgets used by LOD selection. |
| T5.3 | Add a short `CLAUDE.md` / contributor guide pointing at the roadmap and verification commands, so future sessions start faster than the 400-line handoffs. |

## 5. Recommended first batch

If you want to start executing now, this order gives visible progress fastest and removes the blockers for everything else:

1. **T0.1 + T0.2** — Blender in the container and CI (without these, no Blender task can be built or verified here).
2. **T0.3 + T0.4** — fix the seam bug and extract the shared pipeline (every later package reuses it).
3. **T0.5 + T0.6** — diagnostic renders and real LODs.
4. **T2.1 + T2.2** — heart package and cardiac simulation: the most visible organ, and it replaces the most obviously fake animation.
5. **T1.4 + T1.5** — human muscle force and force-driven deformation, turning the existing muscle pilot into an actual contracting multiscale demo.

Tasks marked **Review** (anatomist/physiologist sign-off) can be built and labelled "representative" without the reviewer; they just cannot be claimed as validated.

## 6. Fresh test run (this review)

All passed on `da480b7`: `npm ci`, `npm run check` (typecheck), `test:physiology` 18/18, `test:anatomy` 6/6, `test:p4` 13/13, and `verify:tissue`, `verify:circulation`, `verify:multiscale`, `verify:excitation`. Browser (Playwright) suites and the Blender build were not run: the container has no Blender, and the browser suite takes several minutes of software-rendered WebGL. The existing code is healthy; the gaps are scope, not breakage.

## 7. Local checkout (proj/human_atlas, checked 2026-09-28)

- Matches GitHub: branch `simulate` at `da480b7`, clean tree, no stashes, no unpushed commits. `main` is an ancestor of `simulate`.
- **Blender 4.4.3 is installed locally** at `work/tools/blender-4.4.3-linux-x64`, so Blender tasks can run on the device through Remote Control now. T0.1 is still needed for cloud sessions and CI.
- A `.worktrees/pre-female-removal` snapshot (at `d72b4f6`) still has the female anatomy, which makes T4.6 a restore rather than a rebuild.
- Local-only evidence in `work/` and `outputs/verification/` includes the Sedaghat paper PDF, Playwright traces and capture videos. There are no BodyParts3D source archives or imaging datasets.
- There's a failed P4 linked-pathway browser run in `work/current-2026-09-22/`. It's the test-side race that the 09-22 handoff says was corrected and re-run to 3/3 passing. It isn't an open gap.
- No organs, phases or simulations exist beyond what is on GitHub.

## 8. Status as of 2026-10-04

Nothing new has landed since 2026-09-29. Draft PR #1 (`meal-to-muscle` → `simulate`) is still open and unmerged, and `simulate` is still at `da480b7`.

| Task | State |
|---|---|
| T0.3 seam fix, T0.5 diagnostic renders, T0.7 parameter ledger | Done in PR #1 |
| T0.4 staged reproducible build | Done in PR #1. The geometry is in its own module, but there is no general multi-package library yet. |
| T0.6 real LODs | Muscle context LOD done. Distance-based switching was not checked. |
| T2.4 unify circulations | Done against the body graph. It is not on a real vessel centerline graph (T2.3). |
| T2.11 beta-cell secretion | The model structure is wired in, but its constants are unverified placeholders. No islet asset exists. |
| T4.2 muscle patch refinement | Done |
| T4.3 human calibration | Metrics are locked and no data is admitted. |
| T0.1 cloud Blender, T0.2 CI | Not started |
| All other tasks | Not started |

Recommended order from here:
1. Merge PR #1.
2. T0.1 + T0.2: get Blender into cloud sessions and add CI, so builds and tests stop depending on manual runs on the device.
3. Muscle contraction and the knee-jerk reflex (M2), in the order T1.4 → T1.3 → T1.5 → T1.6 → T3.1–T3.3. This reuses the existing muscle and needs no new data.
4. Heart (T2.1 + T2.2), then the vessel centerline graph (T2.3).
5. In parallel, when access allows: verified Dalla Man constants (needs IEEE access), the Hall 2018 data fit (T4.3), and licensed muscle imaging (T1.1/T1.2).

## 9. Later: richer visual representation (added 2026-10-05 by utkarsh)

### Tier 6 — Visual detail (later; not on the critical path)

| # | Task | Deliverable / done when | Needs |
|---|---|---|---|
| T6.1 | **Sectioned organ colouring.** Each organ shows one colour today because the model holds one value per organ, so it cannot show where inside, e.g., the liver, something is happening. Divide only the organs that need this level of detail into sections, each carrying its own value and colour (adjacent sections may share a colour). | Chosen organs (liver first) render per-section colours driven by per-section values; other organs stay single-valued. | Blender, Decision (which organs) |
| T6.2 | **Hormone colour option and representation.** Hormones are not a colour option yet, and the model keeps one body-wide level per hormone. Add a hormone colour/display mode in which each hormone is clearly distinguishable from the others. | A selectable hormone mode where every modelled hormone has a distinct, legible colour/representation, with a legend. | Decision (palette) |
| T6.3 | **Hormone molecular models.** Replace the sphere dots for hormones with each hormone's real 3D molecular structure as observed in lab data (e.g. from experimental structure databases). | Each modelled hormone is drawn from its experimentally determined structure, with source entry and licence recorded per hormone. | Data |
