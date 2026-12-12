# BioSim implementation log

The new experience lives on main. Work in focused PRs from main. Keep simulate as the original reference. The analyser and Body State document are separate. The simulator should also work with a synthetic adult.

## What counts as progress

A person should be able to change something, locate its effects on the body, inspect the mechanism at a useful scale and compare against the same moment without the change. Track anatomy, dynamics, visual review and remaining limits separately. A selectable mesh alone is anatomy coverage.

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

Open `/body/`. Exercise starts eight minutes into a synthetic 40-minute run with a 20-minute recovery. Use the link under the comparison to move from lungs to heart, vessels and muscle. Each organ reads the same time. From Heart, inspect a beat and open Chambers. The Body link returns to the selected organ, time and dose. Other experiments cover a carbohydrate meal, water and heat.

### Coverage and limits

| Area | Working now | What still needs work |
| --- | --- | --- |
| Circulation | Vessel paths, organ shares, selected beat, four valve states, relative pressure and volume changes, coronary example | Some connections are inferred. Direction markers are illustrative. Coronary narrowing stays local. No measured wall mechanics or moving valve leaflets in the new view. |
| Respiration and exercise | Breathing rate, tidal volume, demand and recovery, muscle flow and oxygen use | The enlarged exchange views are illustrative. Muscle geometry stays in the atlas pose. |
| Digestion and endocrine response | Glucose, insulin, tagged meal carbohydrate remaining in stomach and gut and stored in liver and muscle | Show the actual journey and split the meal into other nutrients. The current meal is carbohydrate alone. |
| Urinary system and heat | Fluid balance, filtration, ADH, sweat, temperature and accumulation in the bladder | Show nephron transport and sweat loss on the surface. The water comparison has no tracer that identifies individual water molecules. |
| Brain, skeleton and soft tissues | Brain perfusion, rotatable organ and body layers | No neural activity, biomechanics, or tissue-level simulation in this experience. |

### Verification checkpoint

- Production Chromium walkthroughs passed for body and heart, including widths from 350 to 1440 pixels. The body test covers all 13 targets, the meal route, the body-to-heart round trip and readings with WebGL disabled. Width checks do not establish usability on physical phones.
- 38 anatomy, 18 physiology and timeline, four coronary and eight whole-body and motion checks passed. The chamber checks include the brief extra tricuspid opening in the running preset. TypeScript and Vite passed. The shared JavaScript chunk still triggers a size warning.
- Reviewed rendered views including the whole body, vessels, liver and separate filling and ejection frames. The four cavities use 85,696 rendered triangles derived from 5,356 source triangles. Subdivision smooths the surface without adding measured anatomical detail. Deformation models relative changes in blood volume, not the motion of measured muscle tissue.
- Timeline frames are snapshots. Body motion loops at the rates for the selected instant. The heartbeat inspector fits a steady cycle to rounded inputs. Freezing motion is independent of pausing the experiment timeline. A full atlas load can be slow on lower-powered devices.
- Next useful check with a first-time viewer: can they predict which reading changes after minute 20, find the heart at that instant and explain the open valve without coaching? Record where they get stuck.

## Next investigations

1. Review oxygen tracking with a new viewer and check usability on physical phones.
2. Follow a meal from stomach to intestine, portal vein, liver, pancreas and muscle. Show how much is still in transit, stored and used. Inspect insulin and repeat with a different response.
3. Track water from absorption through plasma, filtration, reabsorption and bladder storage. Explain why two flows can differ.
4. Connect heat, sweating, skin flow and fluid loss. Follow autonomic and endocrine feedback. Separate aggregate brain perfusion from neural activity.
5. Extend anatomy and models for movement, bone and joints, sensory pathways, peripheral nerves, lymph and immunity, reproduction and population variation. Document missing assets and unsupported mechanisms before enabling controls.

For each pass, update these checks, the latest verification, known gaps and the next action. Keep synthetic assumptions visible in the product. Review images, motion, interaction and comprehension in addition to numerical tests.
