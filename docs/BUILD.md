# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 19 December 2026

**Current work.** [Skin in place](https://github.com/vulbsti/BioSim/pull/165) keeps sweat visible when entering from Heat. Tap the arm or lower leg and select another spot. Use [Forearm](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=surface~230,1013,23) → **Close-up** → **Patch test**. On return compare evaporation at the same location.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Keep the local activity gallery available after Enter and distinguish the current scene. Switching to a related view must preserve the current inputs, selection history and clock. Test a route across organ boundaries with a nondefault camera.

**Verification so far.** The last complete isolated walkthrough, on PR 159, passed Body, Pulse and the oxygen journey at desktop and phone sizes, including the Body fallback without WebGL. PR 150 added in-context entry and return tests. PR 155 covers the moving muscle and bone layers. Targeted walkthroughs cover exercise and insulin at 1366 and 390 pixels. There has been no independent comprehension study.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** show a pancreas and muscle sample for each run at the same minute. The same illuminated branches grow from five fixed sites. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. The current illustration condenses the chemistry between entry and storage. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now opens a walking atlas with a short stride replay and a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin now supports arbitrary patch selection and runoff on the exterior mesh. |
| Can someone investigate an observation without drawing unsupported anatomy? | Inputs already contrast observations, estimates, scan findings and examples. Individual scenes still have separate controls and time scales. | Forearm collections and a venous recording now show local missing data. Review the discoverability and limits of each prepared comparison. Keep the analyser outside this product. |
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
| Whole body · 21 regions, 18 locations, 30 browsable areas, organ-level shortcuts, shared atlas texture, nine visual starting points, reversible examples from seven regions, adaptive phone replay controls, resumable Paths across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · 413 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with nuclei, myofibrils and mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement, grinding, saliva, starch cleavage, tongue collection, a tracked bite or sip, airway closure, moving esophagus, lower sphincter section, reflux and clearance, pH probe and local lining finding, delayed inlet and a fitted water surface, continuous outer wall, layered section, one seekable contraction, separating chewed mouthfuls, approach to pylorus, mixed food, gland, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, protein cleavage, water, mixing and emptying | Review contact through the throat and the junction. Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · visible mixing along the coils, fitted first bend, opening pylorus, papilla, duct entry, cutaway, travel along moving folds and a view across the contact surface, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Review the illustrated duct join and transport at the bend. Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · atlas, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | Review the link between the open segment and atlas. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · named liver cutaway, lobule and portal triads, curved pancreas section, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion, portal insulin and glucose, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Review duct and lining alignment, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · five lobes, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, two attached ducts, openings and a view along the passage, arterial and venous flow highlights, selectable air sac in the oxygen journey, an opening shared wall, passing red cells, blood load and saturation | Review vessel ends, intermediate branching and airway wall scale. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, supports, ventricular ridges, phase-gated currents, moving sections through all four blood spaces, reversible pulmonary return and ejection | Review leaflet contact, wall alignment and motion at vessel junctions. Complete small-vessel connections and review motion at the aortic root. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, portal and mesenteric activity, systemic flow to the thighs and back, a calf-to-atrium return route during walking, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, molecular sites, heme formation, oxygen per litre, layered coronary wall, section, lumen and optional local scan example | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · section, representative filter and tubule, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, ureters, bladder cutaway, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration | Review the alignment of the two inner ears. Review the illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
| Glands and lymphatic organs · reference surfaces, context and isolation for thyroid, parathyroids, adrenals, pituitary, pineal, spleen and thymus, section through the hypothalamus and pituitary, release and circulation of ADH, thyroid lobes, a follicle with a capillary bed, uptake and cleavage of thyroglobulin in one cell, carrier-mediated T4 exit and an eight-week TSH feedback comparison in the head and neck, with a short portal bed and anterior pituitary cells, four opening parathyroid glands, chief-cell release, blood PTH and delayed calcium conservation, a day of retinal illumination with a sympathetic pathway to pineal melatonin release and a section through the nerve endings, pinealocytes and blood, a section through the left adrenal gland with adrenaline, aldosterone and cortisol, nerve stimulation and secretion from a chromaffin cell, moving splenic section, red cell passage, clearance, iron export, an opened breastbone, red cell formation, iron incorporation into heme and entry into blood, a section through both thymic lobes with three T cell histories and a lymph node with two exits linked to regional and central vessels, one contracting collector with paired valves and a leak comparison | Review downstream branches and the effects of external compression. | Separate local appearance from supported functional observations. Demonstrate one downstream consequence at a time. |
| Pelvis · 47 aligned Human Reference Atlas surfaces, 18 inspectable groups, four viewpoints, an arterial pulse cue and separate paired ovarian and uterine sections with an LH comparison | Keep this female reference separate from the existing BodyParts3D anatomy with prostate and testes. The prostate and proximal urethra now have an outlet replay. Check the pelvic floor, reproductive glands and partial vessel paths. | Follow a cycle from follicle to lining. Show a change at the outlet alter flow and residual volume. Keep examples and measured findings separate. |
| Remaining systems · incomplete or unverified | Audit age and sex variation, missing reference anatomy, gravity and translation sensing. Record missing anatomy, model and measurement coverage separately. | Define an observable process and destination for each before enabling it. Keep representative anatomy and population assumptions explicit. |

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

### 19 December · Sweat at a chosen location · [PR 165](https://github.com/vulbsti/BioSim/pull/165)

- The Skin surface previously lost sweating and ignored taps. Exposed sites in Heat and points on the entered skin now select in place. Choose **Close-up** to inspect growing beads, runoff and evaporation. Activity reveals the vessel context.
- The atlas has two distinct shells. The outer one has 22,379 triangles. The four shortcut locations lie within 0.5 mm of its surface. Check for downhill paths, reversible changes, stable framing, exact returns, links and the paused state. The regional names are approximate. No regional rate is supplied.

### 19 December · How the duct recovers salt · [PR 164](https://github.com/vulbsti/BioSim/pull/164)

- Open a curved duct, look across the two cell layers, select salt or fluid, and follow the crest. Two fictional 15-minute forearm collections separate recovered amounts and fractions. Missing sodium hides only its trace and result. The existing heat model keeps its own sodium budget.
- Check skin → coil → duct → pore and back. The browser test preserves phase, cut, selection, camera, active sample, trial time and link. The geometry illustrates transit. Region-specific secretion, channel velocities and the starting concentrations are unknown.

### 19 December · What the gland adds · [PR 163](https://github.com/vulbsti/BioSim/pull/163)

- From the open gland, **Coil** reveals the cells, the fluid between them and a nerve ending. A seekable seven-step local response tracks release, calcium, chloride, sodium and incoming water.
- Check the same step with the receiving cell held. The signal continues and existing fluid remains visible. The local change does not reconfigure the whole body. Browser checks cover the two camera distances, cut on return, link, target and trial time.

### 19 December · Why does sweat production change? · [PR 162](https://github.com/vulbsti/BioSim/pull/162)

- [Trace the heat response](TOURS.md#water-heat-and-salt) in Heat, from the gland or via Explore. Select the temperature control region or isolate either direction of the nerve signal. Four views share an illustrative signal sequence and the active body time. The route uses atlas anatomy and five sample pore positions on the upper back. The small fibres, relay paths and timing are illustrations.
- [Separate production from cooling](PHYSIOLOGY_MODEL.md#sweat-production-and-cooling). At minute 48, 36 °C, using 25% instead of 75% evaporation raises modeled production from 5.19 to 5.64 mL/min while cooling falls from 157 to 57 W. The panel shows baseline, air, effort and core feedback. Air is a proxy. There is no calculated skin temperature or measured nerve firing.
- Checked the secretion sum at every step of four runs against the core value before the last thermal update. Reviewed the brain, spinal relay, skin and gland at desktop and phone sizes. Verified in-place selection, changing the evaporation assumption, sharing a moment, returning through the gland and the entry on Heat.

### 19 December · The passage before the air sac · [PR 161](https://github.com/vulbsti/BioSim/pull/161)

- Replaced the disconnected spheres with two expanding groups of air pockets at the end of the bronchiole. Choose **Duct**. The walls meet across 48 adjoining mouths. The cut removes the nearest pockets in order. **Look down** shows the full sleeve and two further branches. The outer vessel pattern is texture. [Structure and interpretation](PHYSIOLOGY_MODEL.md#the-air-and-blood-barrier).
- At 45% of a breath in the example, 40% local narrowing changes the air direction compared with an unrestricted region. Follow this through **Air sac** and back. Tested the surface hit, section, mouth areas, flow reversal, link and return. Inspected the passage, its entrance rings and a narrow phone layout. All 98 Explore previews decoded. The full PR 159 walkthrough also passed Body, fallback, Pulse and both oxygen views.

### 19 December · The shared wall of two air spaces · [PR 160](https://github.com/vulbsti/BioSim/pull/160)

- An open section exposes a capillary between two air-facing linings. See the [layers and assumptions](PHYSIOLOGY_MODEL.md#the-air-and-blood-barrier) at **At wall**. Blue pairs and amber triplets trace opposing transfers. Cells carry bound pairs, change color and bend through the changing clearance. A cut slider and a breath slider work independently.
- [Enter via a small airway](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40) at 45% of a breath. The selected region still fills after the whole lung has begun to empty. The tiny vessel illustrates whole-lung exchange, which stays unchanged by a local narrowing.
- Tested the pick through a closed and open wall, the zero-flux case, matching position and load on replay, and the link through hemoglobin and back at desktop and phone widths. Reviewed the surface and near view. All 164 Body tests passed. The complete oxygen journey passed at 1366 and 390 pixels. Refreshed the Explore picture and verified all 97 previews decoded.

### 19 December · Where the heart sends blood · [PR 159](https://github.com/vulbsti/BioSim/pull/159)

- **Blood split** on the exercise overview opens [six shares plus the lung loop](PHYSIOLOGY_MODEL.md#where-the-pump-output-goes). Compare rates and shares directly on the body. Switch to a destination to keep the camera and select its reading. The combined peripheral rate includes skeletal muscle, skin, fat and other tissue.
- The close-up showed a break in the hepatic artery. Restored 37 arterial and venous wall entries previously reserved for the liver layer. Now 1,798 parts can be selected in the muscle, bone and vessel layers. Verified moving highlights through named segmental hepatic arteries and portal branches in the atlas meshes. Reviewed the two sources at matched scale. No flow is added downstream of a gap in the graph.
- Checked the 163 Body tests and the map at 1366 and 360 pixels, including label bounds, paired readings, return and recovery. The PR 158 walkthrough stopped on an abdomen pick after multiple resizes. Three separate passes selected the pancreas. The test now waits for the WebGL buffer to match the desktop aspect instead of assuming a 450 ms resize delay. Isolated combined walkthrough restarted on this build.

### 19 December · Local venous velocity · [PR 158](https://github.com/vulbsti/BioSim/pull/158)

- Walk → Veins → Valve opens a separate 2.5-second comparison. The two [fictional Doppler series](PHYSIOLOGY_MODEL.md#venous-velocity-recordings) drive signed cell movement, graphs and reverse duration. Select the wall, leaflets or enlarged cells. An interrupted trace suppresses the inferred animation over the gap. The test has its own clock and does not change the walk or the body.
- Reviewed both valves at compression, release, reversal, closure and missing data. Checked the waveform and geometry in 163 Body tests and verified view links and parent return at 1366 and 390 pixels. The 97 gallery images decode. In the earlier combined walkthrough the pore camera differed by 0.001 in one coordinate after a damped drag. The test now allows one unit of the displayed precision on each coordinate while checking the target, depth and time exactly. A fresh isolated walkthrough is running.

### 19 December · Venous return in a walking leg · [PR 157](https://github.com/vulbsti/BioSim/pull/157)

- Switch Walk to Veins. A fitted, illustrative calf branch joins the atlas popliteal vein. Select five regions on the way up the thigh and through the pelvis to the right atrium. Checked surface proximity across each of the four seams at six stride phases. This verifies placement. Branch variation and fluid dynamics are outside that check.
- The calf camera follows the shin. A live, linked transverse slice of a venous sinus reveals its lumen, wall and adjoining muscle. The full section has a back cut and outer surface, with enlarged red cells. The [standing, heel rise and swing comparison](PHYSIOLOGY_MODEL.md#calf-venous-return) is phase matched to a separate study. No regional pressure or transit time is inferred.
- Checked from the front, side and back. Added automated checks at 1366 and 390 pixels including stationary selection, local phase, restoring the same angle through a saved link and changing to standing. The gallery contains 96 activities.

### 19 December · Reopening the activity finder · [PR 156](https://github.com/vulbsti/BioSim/pull/156)

- The full walkthrough after PR 155 stopped at a red cell search. Reproduced it with a close and an immediate reopen. A delayed close event from the previous visit could clear the results in the new one. Ignore it when the dialog has reopened.
- The browser test forces that ordering, verifies that a red cell is first, presses Enter and checks the displayed tissue, time and hemoglobin comparison. The earlier walk-specific checks passed at both sizes, including 95 decoded previews and 160 Body tests.

### 19 December · Walking in the atlas · [PR 155](https://github.com/vulbsti/BioSim/pull/155)

- Walk reuses the muscle and bone surfaces in a moving pose. Four pairs can be selected in place. The three reference paces use [720 recorded strides from 13 contributors](https://doi.org/10.6084/m9.figshare.13169240.v1). Open [the model notes](PHYSIOLOGY_MODEL.md#walking-and-muscle-activity) for sources and assumptions. The movement is an illustration of effort. Muscle signals do not apportion total oxygen use.
- Inspected early contact, stance, push-off, swing and rest from the whole figure and a leg framing. Added checks of foot support through 1000 samples per speed, signal peaks, picking the posed mesh, return to standing and saving a selected stride. The 1366 and 390 pixel routes include pace, camera and stop at recovery. The gallery now has 95 previews.
- Remaining limits include motion outside the measured planes, muscle shape, tendon stretch, individual asymmetry and visible vessel response.

### 19 December · Muscle layer audit for walking · [PR 154](https://github.com/vulbsti/BioSim/pull/154)

- The atlas supplied broad skeletal and connective tags for eight muscle pairs. Reassigned those specific meshes to muscle in Body, retaining source IDs and saved links. This raises the part list from 397 to 413. The shin, shoulder and narrow ankle muscles retain a warm surface against translucent neighbours. Close-up retains native surface shading.
- Checked both sides in assembled geometry, matched screenshots, old links, in-place selection and adjacent bone and tendon entries. All 158 Body tests and production routes at widths 1366 and 390 passed.
- Structure references include the [extrinsic foot muscles](https://www.ncbi.nlm.nih.gov/books/NBK539705/table/article-32230.table1/), [deep calf](https://www.ncbi.nlm.nih.gov/books/NBK539913/), [outer hip](https://www.ncbi.nlm.nih.gov/books/NBK499870/), [subscapularis](https://www.ncbi.nlm.nih.gov/books/NBK513344/) and [levator scapulae](https://www.ncbi.nlm.nih.gov/sites/books/NBK553120/). The source archive is unmodified.

### 19 December · Compare both insulin responses · [PR 153](https://github.com/vulbsti/BioSim/pull/153)

- Made the two experiments visible in four living samples with the same clock, local animation phase, field of view and physical layout. The upper row always shows the same recipe at usual sensitivity. Underlying simulations still own the readings. Each row can be inspected at its own sensitivity.
- **Release**, **Carriers** and **New stores** illuminate the same step in both samples and change the chart. The link preserves this view. It remains possible to see the pancreas releasing more while storage falls.
- Checked 360, 820, 1024, 1366 and 1536 px layouts. Fixed panel overlap and a return animation that briefly scaled the tissue away from its controls. The built 1366 and 390 px checks entered the usual muscle and the other islet, returned with and without movement, measured alignment, compared both values at 60 minutes, rewound and restored the full body.

### 19 December · Where meal sugar goes in muscle · [PR 152](https://github.com/vulbsti/BioSim/pull/152)

- Rebuilt the muscle sample with a capillary, connective tissue, a two-layer fibre surface, ribbons from the same GLUT4 structure used inside **Membrane** and branching stores. Updated the small body sample and Explore image. [Display assumptions and physiology](PHYSIOLOGY_MODEL.md#what-changes-as-glucose-enters-a-muscle-fibre) separate net retention, the entry illustration, old reserves and total muscle mass.
- One hour into the 75 g mixed meal the model retains 4.15 g from the meal in muscle, versus 2.87 g at half sensitivity. The gold geometry for the smaller amount is a subset of the larger. Time zero shows no new material. A locally moving scene cannot grow the branches while the experiment is paused. The model equations are unchanged.
- Reviewed the two samples, the start and two-hour frame, and the phone layout. Ran 158 Body tests and the built browser checks at widths 1366 and 390. The key remaining difficulty is comparing two pictures from memory.

### 19 December · Navigation and review · [PR 151](https://github.com/vulbsti/BioSim/pull/151)

- Walked the opening exercise, mixed meal, drink and heat overviews, their transfer views, and heart, vessel and muscle activity. The next work above comes from this comparison.
- Separated the setup page, visitor tours and historical engineering notes. Verified local paths and anchors and preserved the existing tour links, history and model limitations. No app behavior changes.

[Earlier work through PR 150](IMPLEMENTATION.md) includes the original inspection, per-change evidence, references and unverified areas. See [guided tours](TOURS.md) for actual controls and links.
