# BioSim implementation log

The new experience lives on main. Work in focused PRs from main. Keep simulate as the original reference. The analyser and Body State document are separate. The simulator should also work with a synthetic adult.

## What counts as progress

A person should be able to change something, locate its effects on the body, inspect the mechanism at a useful scale and compare against the same moment without the change. Track anatomy, dynamics, visual review and remaining limits separately. A selectable mesh alone is anatomy coverage.

## Guided comparisons · 13 December 2026

The immediate goal is a visitor who can change a condition and explain the result using the body. Pause additional anatomy work.

- **Exercise** shows muscle oxygen use, pulse, breathing and muscle flow at the same time. Use the shortcut at 20:30 to see muscle use fall while pulse is still above rest. Lighter effort holds the old effort as the reference.
- **Meal** compares the same carbohydrate dose with a walk or with half insulin sensitivity. In the default simulation the glucose difference with walking is −17.0 mg/dL at minute 30 and −0.1 at minute 50. A difference during activity need not last. The model sets effort directly and does not model gait or sustained training effects.
- **Water** compares two drink sizes. The gut tracks the dose to absorption. Kidney output draws from the mixed body water pool. ADH is a relative signal. Reading changes highlight the associated body label. Its tick and the timeline use the same comparison. Activity tint retains the resting reference.
- The Guide links to sources for the mechanisms. The curves come from the existing simulation. The new tests check timing, direction, meal accounting, URL state and a trip from the walk into the heartbeat and back. TypeScript, Vite, 88 tests and the three Chromium walkthroughs passed. Checked the phone layout again after moving the organ picker. The shared bundle still triggers a size warning.
- **Next check** — Have someone unfamiliar with BioSim try the walk. Can they explain when the curves split and whether the gap persists? Can they find a smaller drink on a phone? Physical phone speed and independent comprehension are open. Avoid further feature work until we see where someone gets stuck.

## Whole-body inspection · 13 December 2026

The anatomy pass covers all 13 current Body views. Pause further asset work until a specific usability issue calls for it.

- Five new surfaces cover kidneys, bladder, stomach, pancreas and intestine. The five original lung lobes, muscles, skeleton and skin use per-vertex shading. Rebuild with the Blender command below followed by `-- kidneys bladder stomach pancreas gut layers`.
- Inside and Connections expose available branches. Sections separates four intestinal regions. Explore lets you pick or search 1,761 atlas parts across muscles, bones and vessels. Locate puts the part back in the body. Expand keeps the timeline visible. The URL retains the chosen structure.
- TypeScript, Vite, 83 checks and the Body, Pulse and oxygen Chromium walkthroughs passed. Also verified moving and frozen frames, bladder change on scrubbing, direct muscle selection, reload and the expanded timeline at 350–1366 px. Vite still warns about the shared chunk. Viewport emulation leaves physical phone performance open.
- The synthetic physiology model is unchanged. Organ readings do not measure individual parts. Motion and shading are illustrative, some vessel ends are truncated and the airway and lobe sources have approximate alignment. The atlas does not provide a complete set of facial muscles.

**Next decision** — Can a new visitor change effort, compare muscle blood flow with rest and explain recovery after minute 20 without guidance? Watch where they hesitate. Check whether they distinguish timeline playback from the repeating heartbeat. Address those findings before adding more anatomy or experiments.

## Organ surfaces and chamber comparison · 13 December 2026

- [x] Heart, liver and brain have dedicated display meshes. Body and Pulse share the heart, including the coronary network, trimmed great vessels, pigment, shading and a common deformation function. Body drives the beat from rate. Pulse drives contraction from its volume curve. They do not share a live beat phase.
- [x] In Body, Surface shows the resting colors. Activity tints the surface by the log ratio of cardiac output, portal glucose or brain flow to the reference run. The label gives the ratio itself. This represents one reading for the organ. It cannot localize activity within the tissue.
- [x] Inside reveals four liver groups and three brain groups. Rotate, adjust transparency, tap a structure or its name to isolate it and tap again to restore the others. In Chambers, stop on filling or ejection. Drag the slider to compare blood spaces and wall at that angle and beat phase. This is a split-screen comparison. The blood casts are illustrative, and wall thickness cannot be measured here. Direction arrows appear at the Blood spaces end.
- [x] In Pulse, draw the surface, valve states, pressures, fallback diagram and volume reading from the same animation callback. The previous separate callbacks could show two different chamber volumes on one frame.
- [x] Reviewed the default and rotated surfaces, including the underside of the liver, and checked direct picks on the portal vein and ventricles. The cortex still has broad folds, the small vessel ends are simplified and the chamber interiors lack detailed lining. A real device check and independent anatomical review remain open.

**Rebuild** from the project root with Blender 5.2 using `blender -b --factory-startup -t 5 --python-exit-code 1 -P scripts/surfaces/build.py`. Append `-- brain` to rebuild one model. The script reads the bundled BodyParts3D 4.0 data. It remeshes liver segments together, builds the cerebral hemispheres separately, smooths the heart walls and retains coronary branches. It bakes contact shadows and a pigment mask based on distance from coronary branches. These are display adaptations. They add no measured anatomy. The three web assets total about 1.6 MiB compressed. A missing or damaged asset falls back to its original atlas geometry. The original hierarchy is unchanged.

**Verification** — TypeScript and production build passed. All 16 Body, 4 coronary, 38 anatomy and 18 physiology checks passed. Production Chromium walked the Body, Pulse and oxygen paths, including a 390 px viewport. Checked frozen interior selection, corrupt asset fallback, comparison endpoints and matching chamber volume across 30 moving frames. With WebGL disabled, the diagram changed when scrubbed and both volume labels agreed. Vite still warns about the shared JavaScript chunk.

**Next visual pass** — compare the lungs and kidneys from front, back and underside. Check where airways and vessels enter before adding more surface detail. Review tidal motion at rest and during exercise. For the rest of the body, the shared lighting is in place and organ-specific geometry work remains.

## Valve motion · 12 December 2026

- [x] All four valves now have a rotatable close-up. The 11 leaflet meshes use the existing atlas and the project's Blender opening poses. Fit the camera to both poses. Sample the pressures and valve state together. Move the timeline above the experiment controls on narrow screens.
- [x] Open the largest flow window on selection, then play at 0.1× or scrub. The opening fraction depends on beat phase, including windows that cross the start of the beat. A smooth transition inside each opening lasts at most 40 ms on either end. This is an illustration of valve timing. The solver uses pressure differences and fixed resistances. Leaflet motion does not feed back into the solver.
- [x] All 12 body and motion checks passed, including pressure direction and opening over all samples in the three activity presets. Browser coverage includes every valve open, closed and rewound, a mobile direct link and the return to the chambers. The standalone leaflet view requires WebGL and the motion assets.
- Next visual check with a new viewer — can they predict when the aortic valve will open from the two pressure readings, then use the timeline to check their prediction?

## Meal, water and heat · 12 December 2026

- [x] Open Body at `/` and `/body/`. Keep the full legacy scene at `/atlas/`. Only request geometry chunks containing a visible part. Show loading progress by uncompressed bytes.
- [x] Track carbohydrate from the original meal across the digestive tract, blood and tissue, reserves, fuel used and excretion. Select a share to change the timeline. The liver label shows tagged glycogen. The whole-organ reading includes existing reserves.
- [x] Track a drink to absorption. Keep urine production separate. Show both ureters, the bladder and the filtration split. Reabsorption here is filtration minus urine flow. The ureter paths use mesh cross sections. Digestive paths are schematic.
- [x] Show the air setting as surface color, sweat rate as motion and cumulative water lost as a selectable breakdown. This simple control model has very little skin-flow change in the 36 °C preset. It does not estimate local skin temperatures.
- [x] Production Chromium opened the new home page, visited the original atlas via Guide, followed the water and meal routes, switched traces, checked dose changes, and checked the meal layout down to 350 px. Reviewed desktop and mobile views. All 11 body tests, 38 anatomy tests, 18 physiology and timeline tests and 4 coronary tests passed. Conservation checks cover all 241 samples at both ends of the meal and drink controls.

## Oxygen and exercise · verified implementation

- [x] Six connected stops from a breath to a working muscle and recovery. Track ventilation, net uptake, pump output, delivery and use with units. Motion includes lobe-weighted expansion, enlarged cutaways and an illustrative thigh route.
- [x] Shorten exercise integration to one second. In a sustained run the five-second update could request more oxygen at once than the muscle blood compartment could contain. Numerical checks now cover uptake, delivery, consumption and recovery in addition to conservation.
- [x] Preserve the selected stop across the heartbeat inspector. Keep the narrow-screen timeline next to a compact control panel. Chromium at 1366 and 390 px traversed all six steps, changed effort, froze and resumed motion, and compared recovery. The desktop check also enters the heartbeat and returns. Device emulation does not verify a physical phone.
- The gas markers and microscopic geometry illustrate the model at different scales. They do not track individual molecules between views. The oxygen simulation is an educational approximation. Further work should compare the transient response to independent datasets.

## Verified first pass · 12 December 2026

- [x] Preserve the circulation preview on main and keep the reference branch intact.
- [x] Whole-body navigation, selectable organs and repeatable experiments with a common timeline.
- [x] Improve chamber surfaces and deformation. Verify filling, ejection and return at the same phase.
- [x] Connect one instant of the body to an inspectable heartbeat.
- [x] Exercise production builds on desktop and phone widths, with and without WebGL.

Open `/body/`. Exercise starts eight minutes into a synthetic 20-minute run followed by 20 minutes of recovery. Use the link under the comparison to move from lungs to heart, vessels and muscle. Each organ reads the same time. From Heart, inspect a beat and open Chambers. The Body link returns to the selected organ, time and dose. Other experiments cover a carbohydrate meal, water and heat.

### Coverage and limits

| Area | Working now | What still needs work |
| --- | --- | --- |
| Circulation | Vessel paths, organ shares, selected beat, four valve states, relative pressure and volume changes, coronary example | Some connections are inferred. Direction markers are illustrative. Coronary narrowing stays local. Wall mechanics and valve shapes in motion need independent validation. |
| Respiration and exercise | Breathing rate, tidal volume, demand and recovery, muscle flow and oxygen use | The enlarged exchange views are illustrative. Muscle geometry stays in the atlas pose. |
| Digestion and endocrine response | Glucose, insulin, tagged meal carbohydrate remaining in stomach and gut and stored in liver and muscle | Add protein and fat to the journey. The current meal is carbohydrate alone. |
| Urinary system and heat | Fluid balance, filtration, ADH, sweat, temperature and accumulation in the bladder | Add nephron transport and validate thermal response. The water comparison has no tracer that identifies individual water molecules. |
| Brain, skeleton and soft tissues | Brain perfusion, rotatable organ and body layers | No neural activity, biomechanics, or tissue-level simulation in this experience. |

### Verification checkpoint

- Production Chromium walkthroughs passed for body and heart, including widths from 350 to 1440 pixels. The body test covers all 13 targets, the meal route, the body-to-heart round trip and readings with WebGL disabled. Width checks do not establish usability on physical phones.
- 38 anatomy, 18 physiology and timeline, four coronary and eight whole-body and motion checks passed. The chamber checks include the brief extra tricuspid opening in the running preset. TypeScript and Vite passed. The shared JavaScript chunk still triggers a size warning.
- Reviewed rendered views including the whole body, vessels, liver and separate filling and ejection frames. The four cavities use 85,696 rendered triangles derived from 5,356 source triangles. Subdivision smooths the surface without adding measured anatomical detail. Deformation models relative changes in blood volume, not the motion of measured muscle tissue.
- Timeline frames are snapshots. Body motion loops at the rates for the selected instant. The heartbeat inspector fits a steady cycle to rounded inputs. Freezing motion is independent of pausing the experiment timeline. A full atlas load can be slow on lower-powered devices.
- Next useful check with a first-time viewer: can they predict which reading changes after minute 20, find the heart at that instant and explain the open valve without coaching? Record where they get stuck.

## Next investigations

1. Review oxygen tracking with a new viewer and check usability on physical phones.
2. Add mixed meals and compare two insulin responses at equal carbohydrate intake.
3. Inspect individual nephron segments when a segment-level model is available.
4. Validate sweating, skin flow and core temperature against an external reference. Follow autonomic and endocrine feedback. Separate aggregate brain perfusion from neural activity.
5. Extend anatomy and models for movement, bone and joints, sensory pathways, peripheral nerves, lymph and immunity, reproduction and population variation. Document missing assets and unsupported mechanisms before enabling controls.

For each pass, update these checks, the latest verification, known gaps and the next action. Keep synthetic assumptions visible in the product. Review images, motion, interaction and comprehension in addition to numerical tests.
