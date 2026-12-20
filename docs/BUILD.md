# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 20 December 2026

**Current work.** [Expanded anatomy](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body&still=1&phase=.7&angle=surface&pose=0,.015,1,0,0,0&full=1) · [PR 299](https://github.com/vulbsti/BioSim/pull/299). Switch organs in the menu. Open the selected structure with **Enter**. Choose **Body** to return in the expanded view.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Offer the relevant activity beside a selected structure on the body. For example, select the tail of the pancreas and find the islet directly. Check that a different region opens its own site, and that a failed or missing route never drops the visitor into the wrong tissue.

**Verification so far.** The complete Body, Pulse and oxygen browser walkthroughs passed on the PR 291 build, including the oxygen journey at 1366 and 390 pixels and the fallback without WebGL. At PR 251 the anatomy and physiology suites passed 40 and 18 checks respectively. At PR 293 all 128 gallery previews and the additional 36 path illustrations decoded on the production build. At PR 272 each guided path was also checked at 340 pixels. At PR 299 all 283 Body checks passed. A repeat of the full walk is underway on the PR 297 build with revised valve taps. The 13 Pulse unit checks passed at PR 296. Desktop and phone scenarios exercised the moving swallow, selection in place, delayed transit, saved links and return. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** now hold meal composition and time constant across both series. A common scale shows arterial insulin and the modeled response. The same illuminated branches grow from five fixed sites. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. The current illustration condenses the chemistry between entry and storage. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now carries the organs through one recorded example stride with a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin supports patch selection and downhill runoff on the exterior mesh. The heat overview filters vapor and runoff separately. |
| Can someone investigate an observation without drawing unsupported anatomy? | The Inputs panel connects five questions to observations, estimates, missing data, scan findings and examples. Apply here keeps the current organ and time. | Forearm collections and a venous recording now show local missing data. Blood samples now change visibly when hemoglobin is supplied. Test whether the difference between pressure, saturation and content is clear. Keep the analyser outside this product. |
| How complete is the anatomy? | There are selectable regions, detailed local samples and separate reference anatomies. Small vessel endings, surface attachments, age and sex variation and organ interiors remain uneven. | Inspect connections in context. Fix a visible break with a sourced asset or labelled illustration. Check the surrounding geometry in a rotated view, then verify that the process crosses the boundary. |

The order reflects what needs review after comparing all four experiments on the deployed build. Revisit it after each visible result. Additional activities are useful when they answer a question the existing views leave unresolved.

## How a session resumes

1. Read this checkpoint and the relevant row below. Check the worktree, actual main revision, uncommitted changes, open PRs and the deployed build before trusting an old status. Respect existing work.
2. Pick the smallest visible change that advances a shared interaction or a route. State the user question, predicted on-screen difference and counterexample before coding. Identify the current owner of each input and any missing evidence.
3. Build and integrate in the existing viewer. Keep a reproducible short route or synthetic link. Before switching context or after each meaningful milestone, update the checkpoint while the work is fresh. Do not rely on chat history surviving.
4. On interruption, record the partial state and exact next action in the active worktree. On completion, update the coverage row and log the PR, evidence and remaining limits. Keep the checkpoint short. Store large captures outside the repository. Never publish private data, network addresses or local handoffs.

Copy this block over the current checkpoint when work changes hands. Keep unfinished work visible even if nothing was merged.

```text
As of / app revision / branch or PR / deployed revision if known
User question and active route
Working on screen / partial or uncommitted work and paths
Verified by command, input pair, view and observation
Still assumed, missing or blocked
Next concrete edit and how to tell it worked
```

## Build sequence

The order here is about dependencies. Several organs can move forward together once their shared boundary is clear. Each pass ends in a working scene on the body.

| Pass | Work to integrate | Completion evidence |
|---|---|---|
| 1 · Experience structure | Select in place, surrounding fade, details, optional close-up, reveal, scale and return. Separate camera position from selected identity. Keep clock, comparison and path in one place. | Select two adjacent muscles, then two named airways. Neither selection moves the camera. Enter and return at the same angle and time. Touch, search and keyboard agree. |
| 2 · Parts and boundaries | Inventory current models, missing structures and licenses. For each connected route, define the exchanged quantity, unit, time basis and owner. Choose representative synthetic input pairs. | A stomach outlet and intestinal inlet agree on what crossed. A lung route and heart view agree on the body instant. Sketch the next consumer before authoring a detailed asset. |
| 3 · Working interiors | Build three contrasting kinds of scene side by side as needed. A cavity with contents, a branching transport network and an exchanging tissue surface. Prototype motion and picking on simple geometry, then author the detailed tissue. | A meal mixes and exits, an airway reaches an air sac, and a wall visibly transfers material. Each has a reversible depth transition and an effect visible from outside. |
| 4 · Connected systems | Join the routes below, including their return paths, existing comparisons and failure states. Replace schematic placeholders where they obscure the process. Reuse an existing connection instead of creating another simulation for each view. | Follow a meal to storage, oxygen to working muscle, and water to its outputs. Replay each from an intermediate organ and in reverse navigation order. |
| 5 · Broader coverage | Extend the same rules to uncovered systems, functional abnormalities, longer time scales and more prepared input types. Check the earlier routes as new systems join. | A coverage entry names every supported claim and its limits. Missing observations stay unknown. A new system has a visible consequence elsewhere. |

**Always integrate early.** Author and test a part in isolation when helpful, then place it in the live body before polishing it. Do not create a separate app per organ. Input handling, provenance, phone performance and visual review apply in every pass.

## Coverage and work to build

Each row starts with current assets or model behavior. The remaining columns describe the target. Track the stages **anatomy → motion → inspection → connected response → reviewed** separately. Advance only the stages with evidence. A good exterior does not mark an interior complete.

| System and current foothold | Assets and local behavior to build | Input → visible consequence and next handoff |
|---|---|---|
| Whole body · in-place named parts with translucent neighbors, selectable label endpoints during organ inspection, expanded inspection and return, regional framing, 22 regions including 83 sites on the face and throat with grouped choices and links to working examples, 18 searchable locations, a regional atlas in tissue views, 34 browsable areas, organ-level shortcuts, shared atlas texture, one or two illustrated entrances per selected organ, plus two visible shortcuts per experiment including a live choice of nutrient at the lining and fifteen featured examples in Explore, a five-question input explorer, reversible examples from seven regions, adaptive phone replay controls, resumable Paths with illustrated stops across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · a selectable walking body during Exercise, flow shading over the limbs and 461 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement with cheek and muscle attachments, grinding, saliva, starch cleavage, tongue collection, a shared moving bite from the teeth onto the stomach lining or a separate sip with a moving inside view, repeated mouthfuls entering a filling cutaway, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus, lower sphincter section, reflux and clearance, pH probe and local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, the outlet and receiving bend working together in place, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, individual mouthfuls selectable from arrival to separation, an optional moving camera, approach to pylorus, mixed food, pits and films meeting the meal, gland, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, an inspectable bite shedding flakes, a pepsin fold with a seekable cut and the share of remaining protein in shorter chains, water, mixing and emptying | Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place with matched venous and lymph branches, a shared cut through the coils with mixing and separate pockets of water, fitted first bend, opening pylorus, contrasting trajectories for a coarse piece and a small flake, a seekable food or water pulse with section and inside views, papilla, duct entry and individually selectable duodenal villi linked to a representative crossing, cutaway, travel along moving folds, a view across the contact surface and a selectable villus with both flows and a slow crossing at the edge of the pool, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · fitted cutaway through the atlas with six selectable stretches, later sample progress, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | The inlet and local wall motion are approximate. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes with nine attached groups, separate blood and bile routes, named liver cutaway, lobule and portal triads, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, curved section, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion from 18 selectable beta cells, one release through a deforming fusion pore into blood, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Check outlet visibility across viewing angles, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · nasal entry and travel inside through the moving vocal folds to two selectable main bronchi, frontal entry from direct links, a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, a continuous fork with two selectable outlets, 48 selectable mouths with a view from each entrance and along the passage, a one-beat view with selectable pulmonary trunk, paired artery groups, four vein trees and lung flow including the left lingula, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation | Review vessel ends, intermediate branching and airway wall scale. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · flow and surface selection in place, a shared Body and Pulse section with a cut through the attached great vessels and direct selection, four simultaneous volume callouts in Body and six directions from inside the four chambers, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, five selectable papillary heads with branching cords and highlighted leaflet attachments, ventricular ridges, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split, a shared sample stream from the ventricle into both arteries and three moving cusps, upper and lower systemic inlets inside the right atrium, two coronary mouths and their relation to the moving aortic valve | The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. From inside both ventricles the working outlet opens onto the adjacent artery. Other side reverses the view. The opened aorta continues through a three-branch arch and into the thoracic descent. Enlarged red cells now cross the four valves in all six chamber views. Both coronary origins connect to the exterior with four named arterial trunks, shared timing, a moving fork and a slow beat. Complete small-vessel connections. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids, systemic flow to the thighs and back, a calf-to-atrium return route during walking, hepatic vein and vena cava return into the beating right heart, an opening aorta with a reverse view through the valve and a continuous passage past three directly selectable outlets, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, equal-volume comparison with selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall, section, lumen, matching muscle beds with seekable red cells, reference and scan sections in Body and an adjustable coronary example in Pulse | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · renal arteries and veins with the abdominal aorta, return to the right atrium, separate HRA sections with 21 selectable pyramids, 20 minor cups and seven major ones, a representative capillary with a perforated lining, basement mesh and podocyte feet, a sliding cut through the nephron with selectable tubule segments and nearby vessels, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, selectable ureters with wall motion, a ride along each side to its own inlet, rising bladder dome and stretching folds, two attached openings with local pulses and selectable cutaway, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | The Water overview shows the gut veins and renal vessels alongside the urine pathway. Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · whole-body atlas of selected nerve paths with a toe-to-cortex signal and an opening tibial nerve down to one myelinated fibre and local channels, 42 brain surface selections with atlas volumes and 18 cerebral artery groups with pulsed oxygen delivery, opening capillary with a blood–brain barrier, GLUT1 transport, endfeet and a pericyte, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration, a nasal cutaway with exhaled aroma and independent tongue sensing, an opening taste bud with a local ATP comparison and an olfactory section from cilia through the cribriform plate | The selected carotid and vertebral routes now reach the cerebral views from the arch. Review the inner ears and illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
| Glands and lymphatic organs · reference surfaces, context and isolation for thyroid, parathyroids, adrenals, pituitary, pineal, spleen and thymus, section through the hypothalamus and pituitary, release and circulation of ADH, separately selectable thyroid lobes and isthmus, a follicle with a capillary bed, uptake and cleavage of thyroglobulin in one cell, carrier-mediated T4 exit and an eight-week TSH feedback comparison in the head and neck, with a short portal bed and anterior pituitary cells, four opening parathyroid glands, chief-cell release, blood PTH and delayed calcium conservation, a day of retinal illumination with a sympathetic pathway to pineal melatonin release and a section through the nerve endings, pinealocytes and blood, separate sections through the two adrenal glands with adrenaline, aldosterone and cortisol, nerve stimulation and secretion from a chromaffin cell, moving splenic section, red cell passage, clearance, iron export, an opened breastbone, red cell formation, iron incorporation into heme and entry into blood, a section with three T cell histories in either thymic lobe and a lymph node with two exits linked to regional and central vessels, one contracting collector with paired valves and a leak comparison | Review downstream branches and the effects of external compression. | Separate local appearance from supported functional observations. Demonstrate one downstream consequence at a time. |
| Pelvis · 47 aligned Human Reference Atlas surfaces, 18 inspectable groups, four viewpoints, an arterial pulse cue and separate paired ovarian and uterine sections with an LH comparison | Keep this female reference separate from the existing BodyParts3D anatomy with prostate and testes. The prostate and proximal urethra now have an outlet replay. Check the pelvic floor, reproductive glands and partial vessel paths. | Follow a cycle from follicle to lining. Show a change at the outlet alter flow and residual volume. Keep examples and measured findings separate. |
| Remaining systems · incomplete or unverified | Audit age and sex variation and missing reference anatomy. Smell and taste currently end in peripheral nerve fibers. Record missing anatomy, model and measurement coverage separately. | Define an observable process and destination for each before enabling it. Keep representative anatomy and population assumptions explicit. |

## One body, many working parts

```text
prepared observations + synthetic assumptions + events
              ↓
      one simulated timeline   ←   comparison with one deliberate change
              ↓
  organ state and transfers at the selected instant
       ↙              ↓                ↘
 whole body      open organ      representative tissue
```

Start from the current [engine](../app/simulation/engine.ts), [transport](../app/simulation/transport.ts), [endocrine model](../app/simulation/endocrine.ts), [Body snapshots](../app/body/model.ts) and [worker](../app/body/series.worker.ts). The renderer reads state. It does not independently decide how much food leaves or how much blood is pumped. New physiology belongs in the model. Add only the quantities a scene needs. Extend the existing [heartbeat handoff](../app/pulse/cycles.worker.ts) and [microscopic scenes](../app/body/micro.ts) where useful.

### The minimum agreement for each part

Write these answers beside the first implementation or in its PR. Use ordinary typed data and existing tests until multiple working scenes demonstrate the need for shared machinery.

- **Identity and place.** Stable organ and part IDs, parent, side, coordinate frame, inlet and outlet, relation to the next structure, selectable surfaces and scale.
- **Prepared inputs.** Quantity, units, timestamp or interval, region if known, source kind, uncertainty, and role as observation, initial condition, model parameter or event. Separate a direct measurement from an upstream estimate. Reject incompatible units. Preserve missing values and gaps. Offer clearly labelled assumptions for fictional runs.
- **State and transfer.** What it holds, what crosses each boundary and what changes locally. Name the owner of the calculation. Distinguish amount from rate, concentration from mass and a signal from the material it affects. Reconcile losses, storage, sources and sinks when replaying or changing step size.
- **Rendering.** Which state drives shape, motion, contents, material and response? Which effects are illustrative? Specify resting behavior, a meaningful contrast, a negative control and an accessible fallback.
- **Investigation.** What can be clicked, what it does, what is happening now, where to follow it and how to return. Keep local magnification, slow motion and anatomical uncertainty visible.
- **Evidence.** Link anatomical and physiology references, mesh provenance, license, transformation and rebuild instructions. State assumptions and what data would be needed to improve them. A reference for a mechanism does not validate the numbers.

**Worked boundary.** For a single 75 g carbohydrate meal with no later inputs, compute the stomach outflow over a sample interval from the model’s transferred amount or the loss of stomach contents. The intestine receives that same amount. Its net change also subtracts absorption. The visible outflow should follow the transfer rate, while remaining food follows the amount. A full motion loop at a paused time cannot add material. Snapshots give carbohydrate, protein and fat mass. Meal volume remains unknown. The meal comparison fixes pH at 2 or 4. Keep texture and fill illustrative until supported. The [digestive system reference](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) distinguishes mechanical mixing, digestive juices and absorption.

**Worked comparison.** Run the same 75 g meal at usual and half model sensitivity. At 60 minutes on the baseline, the relative insulin signal was 2.73 and 3.52 respectively. Meal carbohydrate stored was 12.66 g and 10.13 g. Reproduce the direction with a stronger signal and less stored material visible at the destination. These are synthetic observations from a particular revision, never physiological targets. Keep a measured insulin result separate from this model multiplier.

### Production sequence for each asset

1. Gather anatomical references and check rights. Identify what can be reused, what needs reconstruction and what can only be representative. Check for a missing inner surface before increasing polygon count.
2. Fit simple geometry in atlas coordinates. Verify side, proportions, attachments, continuity and camera clearance. Keep part IDs and picking ranges through mesh merging. Test selection before detailed modelling.
3. Author interior and exterior together. Include cut edges, wall thickness, lumen, working structures and contents where relevant. Review several angles, a full-open view and the transition between scales. Check for gaps, floating anatomy and clipping during motion.
4. Connect movement to state. Inspect slow motion and extremes, including empty and inactive states. Use restrained lighting, wetness and texture at the scale where they matter. Preserve the current organ’s position when switching detail.
5. Load high detail on demand. Check first usable frame, interaction delay, sustained motion, repeated entry and memory release on desktop and phone. Keep a lower-detail view available. Record any unsupported device or missing asset.

## Review before claiming a route works

| Investigation | Observable pass | Failure to catch |
|---|---|---|
| Select a thigh muscle, switch to a neighbor, enter and return | Same camera on both selections. Surroundings fade. Attachments, name and function remain understandable. Back restores the pose. | Automatic close-up, invisible neighbors or a whole-body reading labelled as local. |
| Open a stomach at 0, 24 and 120 minutes. Compare a smaller meal and a water-only run. | Contents, consistency where supported, work at the wall and handoff change coherently. The far wall remains visible. | Empty shell, uniform tint or the same food animation for water. |
| Follow a meal through absorption and storage | Material crosses the wall, reaches the destination and visibly changes storage. Compare the same meal with walking and reduced sensitivity separately. | A signal follows a digestive duct, the downstream organ vanishes or every run shows the same tissue response. |
| Pick an airway, inspect exchange, enter the heart and return | Identify the branch, see a representative exchange surface, preserve time and return to the same selection. Check filling and ejection against the existing curves. | Treating a whole-lung number as local flow, or a solid blood cast as the chamber wall. |
| Compare drinks and heat | See the conserving signal, kidney response, bladder change and sweat output in context. | Following a particular water molecule after mixing or confusing sweat with urine. |
| Supply missing, indirect and localized observations | Show uncertainty. Only supported anatomy changes. A what-if never overwrites the original. | Drawing plaque from LDL alone or weakening a wall from a symptom. |

Use the applicable [test commands](../package.json) and [verification tools](../verify/README.md). Check which surface each test actually exercises. Run the relevant Body, Pulse and oxygen walkthroughs on the rendered build. Capture matched views and a short motion sequence on the review server. Inspect without labels, then check the exact driving values. Include a narrow touch viewport, reduced motion and a physical device when available. Record independent comprehension separately from developer review. A screenshot difference alone cannot prove the right thing moved.

**Stop rule.** Once the intended action and its consequence are visible, coherent across views, scientifically bounded and usable, move to the next connection. Reopen polish for a documented failure. Keep unresolved gaps on this board.

---

## Implementation history

### 20 December · Give the anatomy room · [PR 299](https://github.com/vulbsti/BioSim/pull/299)

- In expanded anatomy, the menu names the selected organ and changes organs in place. Enter and the action for the first bend sit beside the selection. A return button restores the body without leaving expanded mode. Anatomy layers have their own modes. Long labels now leave space for their names at the edge of a tall phone.
- Fixed the overlap between Enter and the meal or breathing controls. A wrapped timeline label was changing the camera fit by eight pixels. Checked visible button and label centers, camera coordinates through liver, pancreas and gut, the bend and stomach return trips, and access to the lungs at 340, 360 and 1366 pixels. Physical devices remain untested.

### 20 December · See the first bend receive a portion · [PR 298](https://github.com/vulbsti/BioSim/pull/298)

- The stomach selection in Meal and Water now includes the outlet ring and opened bend. Follow the material before entering. Tapping the passage selects the duodenum in place. Opening it carries the contraction forward. The two scales sample the same moving section with fewer rings at body scale. Deep inspection adds the ducts, lining detail and separate pieces.
- Checked a meal, a drink and the absence of downstream contents at the start. Measured the moving cross-section of the rendered stream at the gate and 20 mm downstream. Checked selection on the wall beside the pancreas marker, deliberate entry, return and an edited phase at 1366 and 360 pixels. Registration between the illustrated bend and the atlas stomach is approximate, particularly from the side.
- A longer browser check stopped at the earlier mitral tap. Compared the old view with the new fit for the arch. The previous points now touch the wall and a separate support. Moved the test to both visible leaflets and verified the full sequence on desktop and phone, including the return through Pulse.

### 20 December · Keep neighbors in place · [PR 297](https://github.com/vulbsti/BioSim/pull/297)

- Restore tissue color, shape and short connections around an organ in the whole body. Keep deeper selections quieter. In meal and water views the small label endpoints can sit on a different organ. A tap close to an exposed endpoint now transfers to its label. A drag rotates and surface picking remains available off the dot.
- Compared selections in the abdomen, chest and head. Checked the same camera while tapping the liver, intestine, stomach and pancreas and using the keyboard at 1366 and 360 pixels. Checked nearby structures on the atlas and their reset on clearing or entering. Overlapping tissue can still hide a deeper surface. The labels and name menus remain useful.

### 20 December · The turn beyond the pulmonary valve · [PR 296](https://github.com/vulbsti/BioSim/pull/296)

- Move the initial right ventricular outflow view toward the outlet to see the three curved hinges and the arterial bend behind them. A shared column of cells now reaches both branches from both sides of the valve. Its progress follows modeled entry and exit. It does not estimate regional flow or a local velocity.
- Inspected opening and closure over a beat. Matched the position of each visible arterial sample back to the ventricular drawing in both branches and at both viewpoints. The forward crossing test samples the valve itself. A branch over 45 mm away turns back toward the extended plane without crossing the valve. Tested the four reverse views at 1366 and 360 pixels.

### 20 December · Follow a cord to two leaflets · [PR 295](https://github.com/vulbsti/BioSim/pull/295)

- Select any of the five atlas muscle heads or a cord in its fan. Colored insertions use the same vertices as the moving sheet. The opposite valve stays dim. In Body the pressure trace follows the corresponding valve even while the support is selected. The cords are examples. See [the model notes](PHYSIOLOGY_MODEL.md#inside-one-heartbeat).
- Verified direct selection of both left bundles, fixed camera through ejection, switching sides, a saved link and all three right heads. Checked the two visible leaflets for each head against its atlas muscle and moving attachment marks. The section shares these identities with Pulse. Its separate valve enlargement still groups all cords together.

### 20 December · Keep the arch attached as the heart opens · [PR 294](https://github.com/vulbsti/BioSim/pull/294)

- The Body and Pulse heart section now follows connected vessel walls back to muscle. The remote end recedes as the bend is cut away. An isolated contact behind the left atrium is insufficient to hold up the descending aorta. This is a display convention on the detailed surface. The original atlas fallback has a plain plane cut.
- The chamber view fits the tops of the vessels. The slider starts near the arch and keeps the four working valve depths. Reviewed 16 positions facing the heart in filling and a second sweep rotated above it during ejection. Desktop and phone scenarios preserved beat and camera. The surface test checks the first cut and vessel attachment at rest. It does not measure wall strain or prove every angle is artifact-free.

### 20 December · One sugar added or released · [PR 293](https://github.com/vulbsti/BioSim/pull/293)

- Follow a single glucose unit as an existing outer end grows or shortens. The moving sugar, partner, changing link, enzyme, main chain and fork can be isolated. **One branch** opens from liver and muscle, with the first direction chosen from the incoming view and current activity. Switching directions preserves the paused frame, selection and pose. Returning restores the cell.
- Sampled muscle transfers separately from the liver. The replay reports the amount for the selected organ and makes idle intervals explicit. Verified the illustrated attachment order, muscle balance, both entrances, link restoration, selection and movement of the following camera. A paused variant used to update the heading while leaving the old scene on screen. Now a changed view redraws once. Check the actual image at the same instant.
- The teaching model enlarges the sugar relative to an enzyme. Rebuilt the display data byte for byte from the three source entries. The [reference folds](../public/ATTRIBUTION.md#one-glycogen-branch) are shared examples of human muscle synthase and liver phosphorylase. No local rate or atom-level trajectory is inferred.

### 20 December · What the liver stores and what it uses · [PR 292](https://github.com/vulbsti/BioSim/pull/292)

- Rebuilt the storage section with fourteen selectable hepatocytes, three flowing channels and fixed sites for two sources of glycogen. Selecting a cell keeps its nucleus and clusters together. Select another through the veil or use **Pick cell**. Both islet and liver use the same rounded section geometry with their own layouts, details and motion.
- The simulation already records exchanges and reactions. Read each separately. In the mixed 75 g example at minute 10, over 30 seconds the liver stores 10.7 mg and mobilises 22.1 mg of glucose equivalent. The meal contribution is growing even as total glycogen falls by 11.4 mg. At minute 37.5 the same example gains 159.7 mg. A run may have only one direction. The time shortcuts look for examples in the selected trajectory.
- Compare interval transfers with inventory at every sample for four runs. Check direct picks on adjacent cells, list selection, clearing, unchanged pose, changes in both directions and the empty interval. The full walk at PR 291 exposed an old title assertion in the guided meal. That path now checks **Pancreatic islet** when it enters the pancreas.

### 20 December · Where the two supplies meet · [PR 291](https://github.com/vulbsti/BioSim/pull/291)

- A tour of all four overviews revealed that the portal step was showing muscle at the very moment the next organ should be liver. The two enlargements now follow the selected stage. The inlet diagram uses the two current blood flows and opens either inlet or the mixed blood. At outflow, the separate removal control opens the cells. Return restores the chosen stage.
- With the 75 g mixed meal at 60 minutes, the fictional blood supplies read 8.32× and 2.90× resting arterial insulin. Their mixture is 7.48×. The next step shows 4.16× out and 44.4% removed over 30 s. At the start there is no interval to report. These are model values for a whole organ and a representative lobule. The model does not track individual molecules.
- Checked stage changes, selection, entry and return at desktop and touch sizes. Fitted the explanation into the short laptop layout. The longer walk at PR 290 stopped on an ambiguous test for cumulative sweat after a new instantaneous readout was added. Scoped that check to the total. The first repeat exposed an assumption that the muscle was still visible at the portal step. Check the liver is there, then pick the arterial stage before selecting the muscle. The full repeat is pending.

### 20 December · From storage sac to blood · [PR 290](https://github.com/vulbsti/BioSim/pull/290)

- **One release** opens a cut through a sac, the cell membrane and the capillary lining. The selected bank of cells determines the side shown. **Ride along** follows a magnified insulin trace into moving blood. Compare one blocked fusion at the same phase. The calcium cue and the passing blood persist. The pause affects the example alone. It does not change the simulated meal.
- [At the vessel lining](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=72&still=1&organ=pancreas&view=beta-release~islet!!beta-5&phase=.604&angle=insulin-release-ride&pose=0,0,1,0,0,0) opens in the moving frame. Leave through **See route to liver**, then use **Previous view** to return to the same point. **Back to islet** restores the selection. The [model notes](PHYSIOLOGY_MODEL.md#insulin-at-the-capillary) describe which scales and intervals are illustrative.

### 20 December · Insulin at its source · [PR 289](https://github.com/vulbsti/BioSim/pull/289)

- A shared capillary contour anchors both banks of the islet. Each of 18 illustrated beta cells has a distinct boundary, nucleus and release sites on its contact with the vessel. Tap a cell or choose its number. Its bursts remain visible while neighboring tissue fades. The overview, sensitivity comparison and magnified study use the same modeled secretion rate.
- [Cell 5](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=72&still=1&organ=pancreas&view=islet~~beta-5&phase=.36&pose=0,0,1,0,0,0) opens at one sample phase. On desktop and 340-pixel touch, tapping cells 5, 14 and 4 retained the camera. A direct link restored the cell and phase. Geometry checks bound each release site to its cell. Cell counts and colors illustrate the mechanism. They carry no individual measurements.

### 20 December · Where a deep view belongs · [PR 288](https://github.com/vulbsti/BioSim/pull/288)

- A direct link into a tissue can open a front projection of the body and the surrounding anatomy. Tap a region or name to compare positions in one frame. The body action is separate. The miniature and enlargement reuse projected atlas surfaces. The locations describe a region, including reference bones for a sample such as a fingertip, without inferring coordinates from test results.
- Replayed [Where is this pit?](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway!!juice~pit-1&phase=.3&still=1&angle=gastric-pits&pose=-.92358,.29555,.24937,0,0,0) on a 340-pixel touch viewport. Comparing the stomach and pancreas did not start a 3D atlas download. Escape restored keyboard focus. The trip to the pancreas on the body and back restored the pit, camera, local wave and experiment time. The projection loses depth and only selected structures are shown.

### 20 December · Follow one pit · [PR 287](https://github.com/vulbsti/BioSim/pull/287)

- Tap a pit, a moving glint or its patch on the meal. The source, film and contact remain together and other releases fade. A list also reaches the pits on the facing wall. The local stops follow the selected release. The underlying contraction, camera and experiment minute stay fixed while choosing a neighbor.
- Verified the mapping in both directions for the 14 enlarged examples. Each displays the source and film before contact and adds surface spreading after contact. The direct tap, gland visit and link retain the individual choice. Water and an empty stomach use appropriate labels. The phase offsets and release schedule are illustrative.

### 20 December · The lining, film and meal · [PR 286](https://github.com/vulbsti/BioSim/pull/286)

- The previous streaks looked detached when selected. The film is now anchored at each pit and travels across the moving lining. At contact the trail and surface patch meet. The glint spreads on the contents. The lining and pool remain legible while nearby bites fade.
- Verified the geometric joins before and at contact, later spreading, and absence of a spread in an empty stomach. Checked selected and clear views at multiple phases. The enlarged openings illustrate a secretion path. Volume and pH cannot be read from these highlights.

### 20 December · A continuous choice of what to inspect · [PR 285](https://github.com/vulbsti/BioSim/pull/285)

- The body preview already had a wall slider. Entering previously closed the wall and stepping inside dropped most selections. An open wall now leads into a matching cutaway. A closed wall still brings you to Surface. The cutaway is an illustrated enlargement with its own local adjustments.
- Juice leads to the lining. Contents, wall, folds, individual bites and the outlet remain selected across the change of scale. One squeeze phase and the meal clock continue through both.
- Checked a 48% opening, changed the local cut to 83%, stepped through four selections, then returned to the original body pose and opening. The journey still uses separate models at the different scales.

### 20 December · Sweat on the whole body · [PR 284](https://github.com/vulbsti/BioSim/pull/284)

- At 36 °C and minute 48 the previous overview looked almost the same at 75% and 25% evaporation. Blue drops now run downhill on the exterior skin. A separate teal mist marks invisible vapor. The blood flow wash reaches the whole-body view. Both effects are deliberately enlarged.
- Use the two shares as filters. The body, including a frozen frame, shows current output. The water bar still counts cumulative losses. The trial changes cooling from 157 W to 57 W at that minute. It supplies an assumed evaporated fraction.
- Verified paths against the exterior skin, equal starting sites, isolated and combined views and a held camera. A patch magnification still uses its local surface. The illustration cannot infer which specific glands are active.

### 20 December · From the organ to a working interior · [PR 283](https://github.com/vulbsti/BioSim/pull/283)

- Reviewed the initial screen, four experiments and organ selection at desktop and phone widths. A first visit hid the interior choices behind a count. Added direct illustrated entrances on selection, with the full menu beside Enter. Kept specialized actions on a selected part. Each opening uses the existing local browser route and remembers the selected region. A chamber opens at its valve. The new airway entry opens above the folds.
- Checked eligibility across all 22 regions at three times in each experiment, with both meal types. Tested the complete return with pose and time for the airway, stomach contents, sweat duct and collecting duct. Prepared 162 preview images including the new airway. Independent discovery and recognition are still untested.

### 20 December · Stand inside a breath · [PR 282](https://github.com/vulbsti/BioSim/pull/282)

- Added deliberate travel along the illustrated stream with four stops, independent of the breathing and experiment clocks. The far throat continues the one-sided nasal reference. The narrowed vestibule, shifting folds, tracheal lining and divided airway meet on common edges. The left and right openings lead to FJ2450 and FJ2539 in the chest.
- Reviewed 16 positions and the wall on a 340-pixel screen. Removed exposed cartilage points and replaced a pair of floating mounds with a continuous surface. The regression route taps each opening, returns to an epiglottis selection with the same wall position and camera, and reloads a linked exhalation before continuing to the chosen branch. The path, fold excursion, missing wall and central ridge are illustrations. The interior does not continue through every branch.

### 20 December · One breath through nose, throat and chest · [PR 281](https://github.com/vulbsti/BioSim/pull/281)

- Brought the air cast and the mouth, larynx and lung views into a common frame. Follow air is available at the lung and from the nose during exercise or heat. One breath phase drives the reversal, tidal reading, tracheal signal, diaphragm and downstream branches. Two streams illustrate the route through one side of the nose. Neither estimates the fraction of air reaching the roof.
- Tested the join to the posterior wall and sampled both paths against the actual surfaces. Corrected a stream that crossed a nerve. Verified that selection holds the camera, that the flow stops at the ends of a breath and that a linked exhalation opens in the lung picker at the same phase. Rearranged the lung controls on narrow screens.

### 20 December · The pull behind a bite · [PR 280](https://github.com/vulbsti/BioSim/pull/280)

- Linked the cheeks, temporalis and masseters to the jaw pose already carrying the lower teeth. The same saliva stream now begins at the mouth of the fitted parotid duct. The duct follows the outside of the moving muscle. Jaw muscles and At teeth change how much anatomy is present while preserving the phase.
- Tested a ray against the moving masseter and through the opening after removing it, compared the food geometry in both views, and checked upper and lower attachments through closure and reopening. The motion illustrates a left-sided bite with paired muscles. Muscle shortening, widening and the visible flow signal are illustrations. No biting force or salivary rate is inferred.

### 20 December · Cheek, jaw and expression · [PR 279](https://github.com/vulbsti/BioSim/pull/279)

- Added 48 muscle surfaces and two parotid glands with their ducts from the credited Z-Anatomy revision. Grouped the face picker by function. In context and Beneath share a camera. A side ray first meets the masseter, then reaches the gums and molars with the outer layer off. The same muscles are present in the body layer and on the face.
- Compared six cranial landmarks against the reference bounding boxes. Registration and fibres are illustrative. Checked the front and side, the long names on a 360-pixel screen, saliva and tooth selections, and return. Structures such as the thin inner muscle of the eyelid remain incomplete.

### 20 December · Blinking in place · [PR 278](https://github.com/vulbsti/BioSim/pull/278)

- Moved the four eyelid plates over the eye surfaces using the shape of the blink from the tear replay. The motion is an example with a quiet interval. It does not estimate blink rate. Use Freeze motion to hold a frame.
- Added a face label at full height. Checked Exercise, Meal and Heat. At a fixed ray through each pupil the eye, lid and eye again take the same hit through a cycle. A lid extracted while moving follows the same vertices. The tear replay and return keep the selected side, time and framing.

### 20 December · A blink and a visible route into the nose · [PR 277](https://github.com/vulbsti/BioSim/pull/277)

- Enter through the lids, tear gland or drainage on either side. The selected orbit, gland and tear drainage join an articulated lid and the globe used for the light response. The new gallery entry has a rendered preview.
- Compared the closing and opening lids, fluid leaving by the duct, a closed inlet and a spilling tear. Checked the water budget throughout both illustrative replays. Body time stays fixed. The timing, skin motion and visible amount of liquid are illustrative.

### 20 December · Touch the face to follow a sense or a bite · [PR 276](https://github.com/vulbsti/BioSim/pull/276)

- Light follows the side you chose. The optic nerves and chiasm open the circuit. The ear opens the sound example. During Meal or Water the structures of the throat open the corresponding swallow. Meal adds routes to the jaw, teeth, saliva, taste and smell.
- Verified the selected surface and camera on return from the eye, ear, teeth, tongue and epiglottis. On a phone viewport, entered a taste bud, returned through the tongue, and reopened a smell scene from a saved link to recover the nose in isolation. The hearing section uses a common reference ear. These are local examples at held body time.

### 20 December · The face in the body · [PR 275](https://github.com/vulbsti/BioSim/pull/275)

- Added 31 selectable structures and groups in a common atlas frame. The skull and soft outline give the eyes, ears, teeth and throat a place. Choose Isolate to remove the support. A selected part stays put.
- Checked triangle ranges, both eyes, outer ears, oral structures, isolation and a return after Close-up. The corneal finish is illustrative. The first run exposed a missing local activity list. Added the available eye, ear, mouth and nose activities. Direct jumps from individual sites still need wiring.

### 20 December · See both sides of the same valve · [PR 274](https://github.com/vulbsti/BioSim/pull/274)

- From a ventricular camera the open outlet now leads into the same aortic wall with coronary openings, or the pulmonary trunk with two branches. Each expands with the pressure cue already used in its artery view. The join at the heart remains an illustration. Other side compares the two sides of the same opening at fixed time.
- Cast rays through both outlets with and without expansion, checked the frames from six viewpoints, then changed sides at all four valves. Reopened both artery links and went back to the chamber at the same phase and rate. The slider now starts at the saved phase while the solver loads.

### 20 December · Blood in the open valves · [PR 273](https://github.com/vulbsti/BioSim/pull/273)

- All six inside viewpoints show enlarged red cells when a valve is passing blood. Cumulative valve volume drives progress. A rate follows the named valve. The two sides of an atrioventricular valve use the same sample at the same phase. Tapping a passing cell selects its valve.
- Checked closed intervals, direction, reverse scrubbing, all four valves at two heart rates, and the six rendered views. From inside, the short root still ends abruptly. Comparing the atrial and ventricular sides requires finding the other viewpoint in the menu.
- The long review found an old test still expecting an absent rate at the new lymph inventory. Rechecked both the absent interval and the zero stock at the start of the Fat path, followed by a jump through Insulin and Carbs.

### 20 December · Go straight to the working lining · [PR 272](https://github.com/vulbsti/BioSim/pull/272)

- Meal now offers the matching crossing from Look inside. The shortcut depends on uptake at the current time. The comparison views keep their own shortcuts. Water and all three meal paths have illustrated stops at the liquid surface, followed by their vessel view. Named stops keep prior numbered links valid.
- Checked four distinct materials and visible images, the path marker after opening a shortcut, return to the same minute, and an empty stomach before any absorption. The zoom history check waits for the saved pose to settle before comparing it with the restored camera.

### 20 December · Where the pool touches the lining · [PR 271](https://github.com/vulbsti/BioSim/pull/271)

- **Where food crosses** samples a projection that touches the liquid on the intestine mesh. The illuminated patch holds a fold still. The same local clock takes glucose, amino acid, fat or water across the lining. The replay uses the capillary or central lacteal of this projection. A change of material from the picker preserves position. The cell-scale replay enlarges a representative crossing.
- Compared food and water at the wet edge, including the cut surface, pickup by the right vessel, time reversal, a saved link and a zero rate. The rate belongs to the whole intestine. Pickup of a particular molecule at a given site is illustrative.

### 20 December · Direct chest links and saved angles · [PR 270](https://github.com/vulbsti/BioSim/pull/270)

- The PR 266 walkthrough hit the anterior branch from the oblique exercise overview. The same coordinates selected the apical branch from the front even with the walking pose held. Unposed links into a region now start facing forward. Keep the three-quarter view on the ordinary walking overview.
- Checked picks on both sides, breath phase, the return route and an explicit oblique link. Reran the desktop heart, thyroid and head sequences. No changes to the allowable picking distance or airway selection criteria.

### 20 December · A functioning villus at its own site · [PR 269](https://github.com/vulbsti/BioSim/pull/269)

- Selecting a villus reveals its internal network without leaving the fold. **Inside this villus** brings that patch close. Open the lining or rotate to see how the vessels connect. Blood and Lymph can be selected by touching the structures. Only the mixed meal sends illustrated fat cargo through the green vessel.
- Checked the transform against the selected instance at both ends of the passage and in the middle. Direct rays distinguish a covered wall and both open paths. The phone and desktop routes include link restoration and return from the fat replay. Real rates cover the intestine. The anatomy is a local illustration.

### 20 December · Sorting at the open ring · [PR 268](https://github.com/vulbsti/BioSim/pull/268)

- **Watch sorting** from the outlet or an individual bite. A brown piece rolls towards the pylorus and back. A paler flake travels through the ring with the moving portion. Compare them at Squeeze, Open and Close. The pieces represent a mixed pool. Assignment to a specific original bite is unknown.
- Both surfaces can be picked along camera rays. Picking leaves the camera in place. The flake follows the same pulse past the ducts. The return preserves the selected bite. Checked reverse scrubbing, water, no transfer and phone controls.

### 20 December · A bite in moving liquid · [PR 267](https://github.com/vulbsti/BioSim/pull/267)

- Reviewing matched frames showed the food fading away in chunks with the tissue behind it showing through the liquid. Corrected the order of the transparent layers. Contact shading now follows each piece. After separation, each one settles at the local liquid level.
- Rough edges retreat with mixing in both the open stomach and the view inside. For a selected bite a few flakes separate from the actual food surfaces into the current. This is an illustrative bread-like food. The particle count and times do not measure grams, acidity or the size of a person's food.
- Compared identical camera poses at 1, 9, 13, 18 and 28 minutes. Tested forward and reverse changes in the meal, isolated motion during a squeeze, picking and return. A 360 px phone simulation showed the change without zooming.

### 20 December · Find a nerve from a held stride · [PR 266](https://github.com/vulbsti/BioSim/pull/266)

- Put the toe signal and the inside of a tibial nerve in Explore and relevant local menus. Keep the foot, branch and interrupted conduction on a local jump. Name the tibial sample explicitly when another branch is selected.
- The full walkthrough on the earlier PR 262 build timed out picking the left tibial nerve. Four retries on PR 265 passed and the cause of that timeout is unconfirmed. Replaced sparse rays around the pointer with a distance check along the actual peripheral paths using their displayed widths. Kept surface picking for the central relays.
- Repeated four calf taps each at 360, 390, 1024 and 1366 px. Verified display filtering and side masks, a blocked signal through the activity browser and 124 gallery images plus 32 route illustrations. A dense group of nerves can share a screen pixel. The named selector and regional views remain available.

### 20 December · Exercise on the opening screen · [PR 265](https://github.com/vulbsti/BioSim/pull/265)

- Reviewed all four experiments. Exercise showed effort in the metrics and limb color but the body stood still. Reused the measured stride example at 4 km/h. The feet carry contact cues and local pulse and breath continue. The standing toggle is independent of the effort control. Both views stand in recovery.
- Used the same joint weights to draw, pick and mark a muscle. Selection holds a step. Back from Close-up and reopening a shared link restore the step. The separate walking study retains its slower playback, three speeds and four signal channels.
- A side view exposed both hip tensors moving with the arms. Fixed that attachment in both scenes. Checked eight phases against atlas positions, inspected the moving profile and tested muscle selection, saved pose, explicit close-up, return and recovery at 1366 and 360 pixels. Skin and vessel deformation and torso sway are illustrative.

### 20 December · Inside one nerve · [PR 264](https://github.com/vulbsti/BioSim/pull/264)

- Start with the [tibial nerve](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=axon~nerves!body!left-tibial-nerve&phase=.52&cut=96&angle=axon&pose=.713,.214,.668,0,0,0&still=1). Open the outer coat and the bundle, then choose **One fibre**. At the [middle node](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=axon~nerves!body!left-tibial-nerve&phase=.52&cut=96&angle=axon-node&pose=.286,.264,.921,0,0,0&still=1), block its response. Earlier activity is unchanged, later nodes no longer respond. **See body effect** takes the outer replay to the expected arrival time. **Back to nerves** keeps its current time.
- The sheath has cut faces and visible inner layers. The surrounding fibres and vessels give scale. At the smallest scale, voltage color moves along the axon and sodium moves locally across the membrane. The gate count, pulse timing, calibre and spacing are illustrative.
- A production check in PR 262 initially sampled the projected calf while its entrance animation was scaling the canvas. The repeat waited for stable dimensions and tapped successfully at both sizes. PR 263 extended the route and added a check of the label position when switching sides while paused.

### 20 December · Follow a foot signal through the cord · [PR 263](https://github.com/vulbsti/BioSim/pull/263)

- In **Nerves**, try [Spinal roots](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.568&still=1&angle=nerve-roots&pose=.19,.12,-1,0,0,0), [Crossing](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.789&still=1&angle=nerve-cross&pose=-.056,.11,1,0,0,0) and [Cortex](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.975&still=1&angle=nerve-cortex&pose=-.16,.42,-.92,0,0,0). Switch feet while paused. The incoming fibre and opposite destination both change sides. Stop it in the calf. Neither the thalamus nor the folded surface should respond.
- Root knots meet the short illustrated join at the sciatic endpoint. The inner path follows the spinal cord surface bends. The receiving patch uses the medial end of the postcentral surface as an approximate landmark, with no estimate of individual function.
- Comparing saved frames caught a paused redraw error. The camera and phase stay fixed while the route and anchored labels change sides.

### 20 December · A whole-body nerve layer · [PR 262](https://github.com/vulbsti/BioSim/pull/262)

- [Start under one foot](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.092&still=1&angle=nerve-sole&pose=-.115,-.984,.142,0,0,0). A ring marks touch on the pad. One fibre carries a signal through five real, contiguous branches to the pelvis. [Interrupt conduction in the calf](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=nerves~body~~left-held&phase=.69&still=1&angle=nerve-calf&pose=.42,.02,-.9,0,0,0) and advance to the thigh. The section below the interruption still lights.
- The directory covers 241 nerve structures, the spinal cord and brain. A click or a choice in **All nerves** highlights the structure in place. **Close-up** is explicit. Selection, side, interruption, phase and pose survive a shared link. Widths are enlarged for visibility.
- [Source and terms](../public/ATTRIBUTION.md#peripheral-nerve-atlas). The two references are fitted at 177 skeletal landmarks, with no claim of subject-specific accuracy. A continuous path through the pelvis to the cord is still missing. Nerve activity is independent of the blood-flow model.

### 20 December · A short investigation across two senses · [PR 261](https://github.com/vulbsti/BioSim/pull/261)

- **Paths → Flavor** opens chewing, the two routes from a bite, a taste bud and the smell lining. With the gallery installed, select the two sites on the profile. On shorter phones the four illustrated stops remain usable without it. Local menus lead with the current anatomical area.
- Replayed the route in both directions at 1366 and 360 px. Changed the nose setting at the last stop and returned to the previously selected nerve, camera and local replay position. A saved link reopened the same path. Checked every illustrated stop and all 122 scene previews at 340 px.
- The profile is a location reference from the example. Examine the 3D view to see what is happening now.

### 20 December · Finding a process and staying oriented · [PR 260](https://github.com/vulbsti/BioSim/pull/260)

- Browse the mouth, smell and taste cells or pepsin directly. The organ menu and history identify the actual location in sensory, oral, colon and pelvic views. Nearby activities for a bite stay together. Keep the nose setting between sensory scenes in the same experiment.
- Open the cut in a protein chain from the mixed-meal path. A named step preserves existing numbered links. The current-body catalog respects meal composition, while examples remain available separately.
- Checked orientation on 1366 and 360 px screens with the body paused at 37:30. From the deployed build, decoded all 122 gallery previews and every stop image at 340 px. The previews show example inputs. They are stored separately from the repository.

### 20 December · From air into the smell lining · [PR 259](https://github.com/vulbsti/BioSim/pull/259)

- Enter from the smell lining or its nerve bundles. Look up at sensory cilia in the film, select a neuron and see the path of an electrical pulse through a perforation in the bone. Pinching the nose interrupts delivery and follows the visitor back to the same flavor view.
- Checked a ray against the closed and exposed lining and matched the arrival to a location on the actual cilium. Compared both settings from the same angle. Tested preserved focus, camera, saved link, and return to the parent at 1366 and 360 px.
- The molecule and fiber sizes, colors, spacing and timing are illustrative. This section ends at the bundle above the bone. There is no claim that the strength of a smell or individual nerve activity can be predicted.

### 20 December · Inside a taste bud · [PR 258](https://github.com/vulbsti/BioSim/pull/258)

- Enter from the selected tongue. Open the papilla around 44 modeled cells, inspect sugar at the pore and examine the enlarged space between one responding cell and a nerve. Replay local ATP release or interrupt it while keeping cell activity intact.
- Checked selection with actual rays, the order of contact, response and release, as well as messenger and nerve activity in both conditions. Desktop and 360 px walkthroughs transfer focus without moving the camera, restore a pinched-nose parent and reopen a saved nerve comparison.
- This is an enlarged teaching sample. The cells and relative sizes are illustrative. No perceived sweetness is inferred.

### 20 December · A bite between swallows · [PR 257](https://github.com/vulbsti/BioSim/pull/257)

- Joined the final chewing pose to an illustrated mouth, throat and nasal section. The standardized nasal air space and seven olfactory surfaces load on demand. Two amber paths depict aroma during exhalation. Pinching the nose removes the nasal cue while the sweet cue stays active. Removing the medial wall is separate from changing airflow.
- Checked the path centers against 333 and 339 samples within the original air cast, plus 119 points along each path against the reduced mesh. The mist width is exaggerated. Reviewed paired frames and verified selection, viewing angle, local time and return on desktop and phone. The tissue margins are illustrated around separate references.

### 20 December · Follow the supply through a fork · [PR 256](https://github.com/vulbsti/BioSim/pull/256)

- Four moving labels follow vertices on the posed coronary vessels. The slow beat and slider use valve timing. Compared the right and left traces during ejection and filling. Kept both daughters in the close-up after the isolated short trunk looked capped. Their distance coordinates meet the parent at the same station. The underlying atlas pieces remain separate.
- The PR 253 walkthrough failed on the transfer from a small intestinal blood capillary to the lacteal. The paired coronary replay was clearing the nutrient marker on every frame. Separated those fields, synchronized the camera checks to the actual changes and replayed both scenarios. The new full walkthrough uses an isolated production snapshot.

### 20 December · From outer wall to valve pocket · [PR 255](https://github.com/vulbsti/BioSim/pull/255)

- Recovered the short left main, circumflex and right trunk from atlas geometry. The network selection now includes the large front branch, previously absent. Its four named trunks stay separately selectable. The two openings above the valve link directly to and from their exterior counterparts.
- Blender classified 108,271 triangles. Only the three named arterial components changed assignment. Checked every arterial triangle in the network, preserved direct picking and tested the two round trips on desktop and phone. The short left segment occupies very few pixels in a whole-heart view. Finer branches remain grouped.

### 20 December · Which arteries feed the heart? · [PR 254](https://github.com/vulbsti/BioSim/pull/254)

- The ascending wall follows three cusp attachments, two open branch origins and the measured proximal positions in this reference atlas. Compare **Ejection** and **Recoil**, select in place and **Look into opening**. Rotation and pulse move the labels. The two cell streams vary in timing and never supply a branch flow measurement.
- Checked each pair of 48-point inner and outer joins at three cuts and both extremes of wall motion. A ray from above crosses each opening into its branch. The first render showed the ventricular blood cast over the cusps and the right label over a reading. Corrected both. Reviewed phone and desktop, saving from inside, returning, the bend and the older valve coverage.

### 20 December · Physical separation and a chemical cut · [PR 253](https://github.com/vulbsti/BioSim/pull/253)

- **One protein cut** opens from a selected mixed-meal bite or a gland. Select the chain, enzyme, water, active site or red link. **See the link** changes scale. The 326-position human backbone and two side chains come from PDB 1PSN. The substrate, solvent, sizes of the markers and compressed reaction are a schematic.
- A replay always follows one successful event. Change the meal minute or fixed pH and compare the grams across the whole stomach. At minute 24 in the example there are 9.18 g of shorter chains at pH 2 and 4.63 g at pH 4. The test checks selection, both clocks, the split, conservation of protein within the two pools, pH, a small screen, the return to the bite and the gland link.

### 20 December · Stay with one bite · [PR 252](https://github.com/vulbsti/BioSim/pull/252)

- Pick a group in the pool or choose **Contents** and a bite number. The same nineteen surfaces and colors stay clear as their neighbors fade. Entering the moving view is a separate action. The outer view keeps its angle and opening.
- Checked rays in the cutaway and inside, original and selected transforms, squeeze, rewind, tiny fragments and an empty sample. Browser checks cover arrival, selection, camera transfer, saving and returning on phone and desktop. The twelve groups illustrate mixing. There is no measured trajectory or chemistry for an individual bite.

### 20 December · From one swallow to the whole meal · [PR 251](https://github.com/vulbsti/BioSim/pull/251)

- The explanation now follows the tongue, throat, esophagus, inlet and landing. At **Arrival** choose **See filling**. A new replay adds successive portions in the existing cutaway. A liquid stream travels from the same inlet as the mouthfuls. The surface moves as the contents arrive.
- The original single swallow stays on its atlas mesh. The wider view uses the illustrated digestive section. It compresses multiple swallows, with no elapsed meal time or additional dose. The final wall and contents match the first digestive frame. See [assumptions](PHYSIOLOGY_MODEL.md).
- The three complete browser walkthroughs passed on the PR 246 snapshot. Compared the two replays and exercised the handoff, saved link and return.

### 20 December · See where a path leads · [PR 250](https://github.com/vulbsti/BioSim/pull/250)

- The route panel shows example views at each step and a count of stops. The optional gallery builder reuses the matching views and captures additional illustrations for missing regions, water versus food, selected structures and whole-body comparisons.
- The still identifies a location. The sparkline and number alongside it belong to the selected experiment. Opening a step keeps that time and dose. The same numbered route works without generated pictures.

[Earlier work through PR 249](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
