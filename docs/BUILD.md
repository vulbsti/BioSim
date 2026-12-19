# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 20 December 2026

**Current work.** [Trace two cells](http://localhost:3016/body/?case=run&dose=60&t=48&compare=scan&angle=cell-pair&pose=0,.015,1,0,0,0&still=1&phase=.94) · [PR 249](https://github.com/vulbsti/BioSim/pull/249). Scrub one interval across the paired capillaries. Move the experiment to rest and compare how far the two cells travel.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Review the route from the first screen into a living organ. Make it easier to recognise what each stop opens, especially on a phone. Then connect the single landed bite to the larger meal in the stomach.

**Verification so far.** The complete Body, Pulse and oxygen browser walkthroughs passed on the PR 239 build, including the oxygen journey at 1366 and 390 pixels and the fallback without WebGL. At PR 234 the anatomy and physiology suites passed 40 and 18 checks respectively. At PR 235 all 117 gallery previews decoded. At PR 248 all 236 Body and 11 Pulse checks passed. Desktop and phone scenarios exercised the moving swallow, selection in place, delayed transit, saved links and return. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** now hold meal composition and time constant across both series. A common scale shows arterial insulin and the modeled response. The same illuminated branches grow from five fixed sites. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. The current illustration condenses the chemistry between entry and storage. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now opens a walking atlas with a short stride replay and a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin now supports arbitrary patch selection and runoff on the exterior mesh. |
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
| Whole body · in-place named parts with regional framing, 21 regions, 18 locations, 32 browsable areas, organ-level shortcuts, shared atlas texture, two visible shortcuts per experiment and twelve featured examples in Explore, a five-question input explorer, reversible examples from seven regions, adaptive phone replay controls, resumable Paths across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · flow shading over the limbs and 413 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement, grinding, saliva, starch cleavage, tongue collection, a shared moving bite from the teeth onto the stomach lining or a separate sip with a moving inside view, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus, lower sphincter section, reflux and clearance, pH probe and local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, separating chewed mouthfuls, approach to pylorus, mixed food, pits and films meeting the meal, gland, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, protein cleavage, water, mixing and emptying | Review the change of scale from one landed bite to the full meal. Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place with matched venous and lymph branches, a shared cut through the coils with mixing and separate pockets of water, fitted first bend, opening pylorus, a seekable food or water pulse with section and inside views, papilla, duct entry and individually selectable duodenal villi linked to a representative crossing, cutaway, travel along moving folds and a view across the contact surface, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · fitted cutaway through the atlas with six selectable stretches, later sample progress, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | The inlet and local wall motion are approximate. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes with nine attached groups, separate blood and bile routes, named liver cutaway, lobule and portal triads, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, curved section, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Check outlet visibility across viewing angles, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, a continuous fork with two selectable outlets, 48 selectable mouths with a view from each entrance and along the passage, a one-beat view with selectable pulmonary trunk, paired artery groups, four vein trees and lung flow including the left lingula, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation | Review vessel ends, intermediate branching and airway wall scale. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · flow and surface selection in place, a shared Body and Pulse section with direct selection, four simultaneous volume callouts in Body and six directions from inside the four chambers, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, supports, ventricular ridges, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split and three moving cusps, upper and lower systemic inlets inside the right atrium | The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. The opened aorta now continues through a three-branch arch and into the thoracic descent. Check the downstream connections, coronary origins and smaller tributaries. Complete small-vessel connections. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids, systemic flow to the thighs and back, a calf-to-atrium return route during walking, hepatic vein and vena cava return into the beating right heart, an opening aorta with a reverse view through the valve and a continuous passage past three directly selectable outlets, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, equal-volume comparison with selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall, section, lumen, matching muscle beds with seekable red cells, reference and scan sections in Body and an adjustable coronary example in Pulse | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · renal arteries and veins with the abdominal aorta, return to the right atrium, separate HRA sections with 21 selectable pyramids, 20 minor cups and seven major ones, a representative capillary with a perforated lining, basement mesh and podocyte feet, a sliding cut through the nephron with selectable tubule segments and nearby vessels, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, selectable ureters with wall motion, a ride along each side to its own inlet, rising bladder dome and stretching folds, two attached openings with local pulses and selectable cutaway, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | The Water overview shows the gut veins and renal vessels alongside the urine pathway. Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · 42 brain surface selections with atlas volumes and 18 cerebral artery groups with pulsed oxygen delivery, opening capillary with a blood–brain barrier, GLUT1 transport, endfeet and a pericyte, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration | The selected carotid and vertebral routes now reach the cerebral views from the arch. Review the inner ears and illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
| Glands and lymphatic organs · reference surfaces, context and isolation for thyroid, parathyroids, adrenals, pituitary, pineal, spleen and thymus, section through the hypothalamus and pituitary, release and circulation of ADH, separately selectable thyroid lobes and isthmus, a follicle with a capillary bed, uptake and cleavage of thyroglobulin in one cell, carrier-mediated T4 exit and an eight-week TSH feedback comparison in the head and neck, with a short portal bed and anterior pituitary cells, four opening parathyroid glands, chief-cell release, blood PTH and delayed calcium conservation, a day of retinal illumination with a sympathetic pathway to pineal melatonin release and a section through the nerve endings, pinealocytes and blood, separate sections through the two adrenal glands with adrenaline, aldosterone and cortisol, nerve stimulation and secretion from a chromaffin cell, moving splenic section, red cell passage, clearance, iron export, an opened breastbone, red cell formation, iron incorporation into heme and entry into blood, a section with three T cell histories in either thymic lobe and a lymph node with two exits linked to regional and central vessels, one contracting collector with paired valves and a leak comparison | Review downstream branches and the effects of external compression. | Separate local appearance from supported functional observations. Demonstrate one downstream consequence at a time. |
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

### 20 December · The same interval · [PR 249](https://github.com/vulbsti/BioSim/pull/249)

- Choose **Trace cells** in the paired heart muscle view. Two rings stay on the same red cells through play, pause and seek. At rest the rings arrive together. At 60% effort and eight minutes the lower cell is about 64% of the way along when the upper cell reaches the junction.
- Verified marker positions against the rendered cell transforms. The comparison freezes the beat at one phase, uses equal paths and shows relative distance. The separate body clock can change demand without resetting the chosen interval.

### 20 December · The small vessels downstream · [PR 248](https://github.com/vulbsti/BioSim/pull/248)

- Choose **Heart muscle** from the coronary comparison. Two matched views show capillaries between contracting fibres. Select the small artery, red cells or one of the other structures directly. A cross section on the right shows how much the model can still widen its downstream vessels.
- The same model and pump output drive both views. Test the resistance calculation independently, check cell transforms at the same phase, then switch back to the artery and remove the example scan. The tissue sample illustrates flow. Actual microscopic anatomy and tissue oxygen are unknown.

### 20 December · The same effort through two artery openings · [PR 247](https://github.com/vulbsti/BioSim/pull/247)

- The coronary input example now opens in Body on paired longitudinal and transverse views of the same model used by Pulse. Select a layer in place. The screen shows remaining area separately from the fraction of local need supplied. LDL alone leaves the scan side unknown.
- Check the transition at rest, effort and recovery. Click the yellow part of the lower cross section, return to LDL only, add the example scan and toggle Full body. The cap and plaque no longer leave a film over the entire artery when isolated.

### 20 December · Follow the pieces through a swallow · [PR 246](https://github.com/vulbsti/BioSim/pull/246)

- The chew and swallow views now meet on identical tongue and crumb geometry. The camera follows one deforming group of pieces through the throat, around the stomach curve and onto the lining. Starting early shows the gathered bite and remembers the earlier chewing position. The separate sip remains a liquid.
- Compare the handoff vertex by vertex, follow the material down the chest, sample it against independent stomach cross sections, scrub back and return to the prior selection. The full meal at minute zero represents many bites. The oral replay does not add food to the model.

### 20 December · From the lower teeth to the tongue · [PR 245](https://github.com/vulbsti/BioSim/pull/245)

- A view down onto the teeth revealed the old forward drift as the lower jaw opened. The bite follows the arc of the working molars and then samples the deformed tongue for support. From above, the upper row fades. In the side view it fades during collection.
- Scrub the last part in both directions. Independent ray casts sample contact during pickup and test for a bite floating above or crossing into the tongue. The movement is an illustration with a separate clock. The full transfer into the throat still uses a separate surface.

### 20 December · Read and play one beat independently · [PR 244](https://github.com/vulbsti/BioSim/pull/244)

- Added a local play control and a scrubbable plot on the chamber, venous return, pulmonary and arterial routes. Play beat holds body time. Changing body time holds the phase. The shape and valve state at that phase can still change with the body state.
- The plot follows the selected volume, vessel pressure or pressure difference from the same loop. Tested trace samples, the start and pause controls, preserving body time, changing structures and narrow layouts. The loop is slowed to about four seconds for inspection.

### 20 December · Follow muscle on the right atrial wall · [PR 243](https://github.com/vulbsti/BioSim/pull/243)

- Displaced the atlas lining to show the terminal crest and a branching fan of pectinate muscles. These are illustrative bundles. Added local thinning and thickening with the atrial activation from the current beat. The extent of deformation is illustrative.
- Attached each label to a moving face, faded neighbouring tissue and checked picking at two scales and through contraction. Compared teaching stops at four rates. Tested phone entry, timing, view links and return.

### 20 December · See where blood returns to the right atrium · [PR 242](https://github.com/vulbsti/BioSim/pull/242)

- Joined three BodyParts3D blood spaces. Both openings sit in one continuous surface. The first camera grazed the wall and hid the lower opening. Tested clearance along the corrected path and probed both vein axes from the central position. Checked the two representative red cell paths against the lining.
- Combined venous return, outflow and volume come from the same heartbeat. Checked their balance at four rates. The liver and kidney routes retain their separate return destinations. Turning toward the valve uses the corresponding chamber view. No separate rate for the two veins or coronary sinus geometry is implied.

### 20 December · Find the events of this experiment · [PR 241](https://github.com/vulbsti/BioSim/pull/241)

- Replaced the single high point on the Meal, Water and Heat overview charts with named stops and a brief observation about the current frame. Kept the walk comparison and other plots. The body clock moves independently of the cut, angle and local replay.
- Compared a mixed meal and a small carbohydrate-only meal where the order of the two maxima reverses. Checked flat data, different nutrients, water and cumulative sweat. The stops describe sampled frames in this fictional experiment. They do not predict a person’s peak.

### 20 December · One cut across the abdomen · [PR 240](https://github.com/vulbsti/BioSim/pull/240)

- [Open both walls](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&still=1&cut=100&phase=.68&angle=surface&pose=0,.015,1,0,0,0). Compare closed, partly open and open walls. The registered stomach and intestinal volumes now render together in Meal and Water. Local pockets illustrate the whole intestinal load. The experiment does not measure each loop separately.
- The first combined view obscured the kidneys. In Water the dry wall recedes over the urinary tract while the blue contents stay legible. Compare the two experiments, change the time and inspect one organ without moving it.
- Browser checks at two widths sample both tissue regions separately and verify camera, time, saved phase, opening and return.

### 20 December · Water around swallowed air · [PR 239](https://github.com/vulbsti/BioSim/pull/239)

- [Look through a sip](http://localhost:3016/body/?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=58&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1). One deforming liquid surface appears in the throat, cutaway and moving view. The ring surrounds an actual opening. The shape and timing illustrate one pattern seen during upper esophageal opening. The central air space is brief. A blue tint, moving reflections and ripples distinguish liquid from food.
- Scrub the swallow, use Slow replay at the air ring and return to the moving section. Test two transverse intersections on each side of the hole, a clear line through its center, closure farther down and the actual point the follow camera tracks. The body clock still owns the full drink.

### 20 December · Inside one swallow · [PR 238](https://github.com/vulbsti/BioSim/pull/238)

- [Ride behind one bite](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~body&swallow=148&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1). The mouth, food tube and stomach share one continuous route for the camera, material and moving cutaway. Selecting a structure keeps the pose. Outside returns to the previous section at the current time.
- Looking from behind the bite exposed two collisions. The tongue now yields beneath the mouthful. Both food and water turn around the inner curve of the stomach. Sampling sections of the actual lining and raycasting the tongue cover those changes. The clearances and paths are illustrative.
- On desktop and a narrow touch viewport, check selection, the delayed inlet, a saved sip, the cut and the previous camera on return. The blue sip still reads as a solid.

### 20 December · Breathing and swallowing · [PR 237](https://github.com/vulbsti/BioSim/pull/237)

- Route and Chest now connect the windpipe to the branching lung atlas. Choose the lungs, bronchi or diaphragm in place. Switch between oral, throat, chest, tracking and inlet views without restarting the swallow.
- A separate pre-meal clock moves air bands on the wall, expands the lobes and moves the dome. Lung volume holds as the mouthful keeps moving behind the voice box. One timing example is shared by the step controls, trace and animated geometry. This illustrative pause does not modify the main respiratory solver.

### 20 December · From blood to a liver receptor · [PR 236](https://github.com/vulbsti/BioSim/pull/236)

- **Blood channel** in a lobule opens a longitudinal section. **At the pores** shows a cut through one sieve plate. **Follow insulin** stays on an enlarged insulin fold as it passes the lining and reaches a microvillus. Select **Binding site**, open **Insulin uptake**, then return with the same binding site, camera choice and crossing time.
- The approach uses actual openings in the drawn surface and the same receptor contact coordinates as the binding replay. Each scale is illustrative. Verify on a small screen that the crossing remains visible when the red cells pass.

### 20 December · Inside a liver cell · [PR 235](https://github.com/vulbsti/BioSim/pull/235)

- The lobule opens a section through one receptor. Binding, folding, sealing and uncoating are independently scrubbable. **See coat** shows the cell side and **Follow receptor** travels with the patch. Picking parts leaves the camera in place.
- The bilayer retains its area as it turns inward. Insulin remains on the fluid side. Only the relative number of unbound copies responds to the modeled concentration. The structure and proposed steps are documented in [the physiology notes](PHYSIOLOGY_MODEL.md).

### 20 December · Account for insulin inside the liver · [PR 234](https://github.com/vulbsti/BioSim/pull/234)

- Count actual transfer and removal in the hormone solver. The new path shows how portal and arterial blood mix, how much the model removes and what returns to the heart. Its ledger includes the changing amount held in liver blood. Tests check every interval in two 75 g mixed-meal runs.
- The measured concentration change drives a teal pulse through the lobule. A delayed highlight follows the curve at the blood-facing side of adjacent liver cells. Its microscopic shape and timing are illustrations. The usual nutrient and bile view stays available separately. A direct route and the whole-body lens open the same scene.

### 20 December · Follow the insulin signal on the vessel walls · [PR 233](https://github.com/vulbsti/BioSim/pull/233)

- The insulin view uses oriented positions on the same vessel walls as the flow map. It distinguishes the tributaries at the pancreas, portal trunk, branches inside the liver, hepatic veins and pulmonary and systemic routes. Other vessels remain faint for orientation. The selected trace also changes the live cell view. Purple follows muscle action along fibres and gold marks stores.
- Tests inspect signs and assignments on the loaded meshes and the return to the ordinary flow map. The browser changes each trace with motion frozen and checks a fixed camera and a changed canvas. Branch brightness illustrates pooled readings, with no claim about insulin measured in an individual vessel.

### 20 December · Open the two local samples without the body download · [PR 232](https://github.com/vulbsti/BioSim/pull/232)

- A direct link to the four tissue panels now waits to request the anatomical atlas and vessel graph until a view requires them. The browser check watches requests while opening a muscle sample, returning to the pair and switching to the body. It then selects the pancreas at the same minute.
- In two cold Chromium loads at 390 × 844 and device scale 2 on the same LAN build host, resource transfers fell from 47.22 MB at PR 231 to 4.65 MB at PR 232. The first screenshot check went from about 6.8 to 3.9 seconds, including a 500 ms wait. Single samples under variable load, no conclusion about frame rate.

### 19 December · Compare the same meal throughout the insulin view · [PR 231](https://github.com/vulbsti/BioSim/pull/231)

- **Usual**, **Half sensitivity** and **Compare both** now use the same two runs, including the dashed timeline. The inspection panel replaces repeated pictures with a common scale for arterial insulin and action. Choose a label to trace either one. The explanation compares the same two storage amounts and glucose levels at the scrubbed time.
- Preserve the normal food comparison outside the insulin view. Tests check the calculation across both recipes, the switch back to Digestion, the contrasting 60-minute readings and their equality at the start. On narrow phones keep the heart toolbar on one row when selecting the aorta. The longer walkthrough at PR 229 exposed a 14 px jump on that selection. Rerun it after this correction.

### 19 December · The split from inside the pulmonary trunk · [PR 230](https://github.com/vulbsti/BioSim/pull/230)

- A shared lining joins the proximal arteries, trunk and outlet of the right ventricle. The three moving surfaces use the same fitted valve as Pulse. Look toward the split, approach either artery, or turn to face and select a cusp. Return from a representative air sac or look through the same valve from below.
- At the default valve viewpoint all 69 central rays hit a cusp at closure, cover all three cusps, clear the valve at ejection and meet tissue again after closure. Check sightlines into both branches across the beat. Test the two boundaries of the moving blood column separately. Paths, spacing, the small expansion and equal visual shares are illustrative.
- Exercised selection at a fixed angle, motion of the labels, the route into the ventricle and an air sac, and reloading the camera, time and selected cusp at 1366 and 360 px. The shared generator reproduces the atrial shell byte for byte.

### 19 December · Four pulmonary vein openings inside a filling chamber · [PR 229](https://github.com/vulbsti/BioSim/pull/229)

- Join the left atrial cast to the proximal atlas veins in a single lining. Short fitted sections open the separately capped ends. Approach either opening on either side and select the lining or a stream in place. Compare the changing volume with inflow and outflow. Moving the camera preserves the heartbeat and the mitral round trip restores the camera.
- Rays reach past all four openings from both sides. Tested positions along both camera paths stay inside. The model checks compare volume change with integrated movement through both boundaries at four heart rates. The geometry is reconstructed and the illustrative cells share the total inflow curve. Individual vein rates, velocities and patient anatomy are unknown.
- The first layout put both sliders in the same space. Check independent movement, switching sides, selecting a visible lower opening, mitral travel, leaving the atrium and reloading a saved angle at 1366 and 360 pixels. Reusing the surface builder reproduced the thyroid data byte for byte.

### 19 December · Right ventricle through both lungs to the left heart · [PR 228](https://github.com/vulbsti/BioSim/pull/228)

- Follow the pulmonary trunk from a chamber, including the right ventricular viewpoint. The lung view keeps the heartbeat independent of inspection. Switch front to back, pick either artery or one of four inlet trees. An enlarged air sac shows the exchange on its own breath clock. Each selected vein opens the receiving chamber toward the mitral valve.
- The three readings integrate existing flows through the pulmonary valve, lung resistance and venous return. A closed valve can coexist with forward lung flow. No local flow split or transit time is implied. The two oxygen readings come from venous and systemic arterial blood.
- The assembled scene exposed two extra meshes. A short atlas name put FJ2041 and FJ2044 at the right kidney in the pulmonary group. Correct the circuit and terminal flow in the generator and verify the return to the anterior division of the renal artery, through the renal trunk to the aorta.
- Check continuity at the moving ventricular and four atrial joins, all 190 vessel meshes, storage against pressure and both branches of the round trip on desktop and narrow layouts. Vessel ends overlap their chamber casts. Lobar extensions and the enlarged air sac illustrate anatomy. No continuous capillary bed has been reconstructed.

### 19 December · Check the pulmonary connections · [PR 227](https://github.com/vulbsti/BioSim/pull/227)

- Six lingular artery and four vein meshes in the left upper lobe missed the pulmonary name filter. In the previous graph the arterial parent chain could lead to a posterior intercostal instead of the pulmonary trunk. Fix the source classifier and regenerate. The upper left vein now runs from the atrium outward in the graph, so use the ordinary venous direction on its wall.
- The unmodified build reproduced the old graph byte for byte. In the new graph the ancestry check covers all 190 lung vessel meshes, including every segment within each one. All lead to the trunk or atrial roots through source or contact junctions. The numerical graph conserves shares. Eleven vessel extraction and registration tests and 39 anatomy tests passed. Anatomical variation, peripheral microvessels and regional flow remain outside this check.

### 19 December · Head and arms from the aorta · [PR 226](https://github.com/vulbsti/BioSim/pull/226)

- Select an arch opening in the passage and Trace its destination. Switch routes above the upper body or pick a structure. The split on the right, two separate left origins and vertebral supply to the back of the brain now share one view with the beating heart. Brain opens the corresponding carotid or vertebral artery.
- The base neck meshes stop early. Use the existing registered reconstruction and mapped vessel walls. The external carotid, connecting branches of the arterial circle, hand and smaller branches are omitted from this view. Whole-brain readings cover both sides. The highlight traces direction and does not predict transit time.
- Check each origin against the expected downstream atlas IDs, pause at two positions and seek back. Enter the brain, inspect a capillary and return through the artery to the passage. Wait for the heartbeat control to display the restored beat. Paused arch views now record that phase and can skip unchanged frames.

### 19 December · Inside the aorta · [PR 225](https://github.com/vulbsti/BioSim/pull/225)

- Travel from above the aortic valve past the three branch mouths into the descending artery. Pressure moves the lining and attached labels. Blood enters the openings. The selected lumen stays bright as the surrounding wall fades. Moving on clears the previous site.
- Check the middle mouth by clicking the rendered geometry and the others by name. Compare Ejection and Recoil without changing position, restore the selected opening by link, then return to the outside angle. Test the full camera path and both pressure extremes. Red cells are enlarged, the view turns to present the outlets and the distance slider sets a position independently of transit time.

### 19 December · Where the pulse goes · [PR 224](https://github.com/vulbsti/BioSim/pull/224)

- Open the arch from a surface selection, the ventricular section or Explore. Three attached openings follow sampled atlas positions. A single independently adjustable wall cut spans the curve and branches. The reverse view uses the same chamber, leaflet surfaces, pulse and picking as the view from below.
- Read valve delivery and total peripheral outflow side by side. The latter is now recorded from the existing systemic resistance at each solver step. The difference matches the model’s change in arterial volume. The movement of individual cells, local stretch and the division of flow among illustrated branches are qualitative.
- In the previous build the complete Body, Pulse and oxygen walkthroughs passed, including narrow layouts and the text fallback. The arterial section adds a four-rate volume balance check, attachment checks at two pressures and browser trips through both sides of the valve. Coronary origins and complete pulmonary outlets are still missing from this section.

### 19 December · Explore from the body · [PR 223](https://github.com/vulbsti/BioSim/pull/223)

- Three views open at the moment in their image. Search by everyday words such as “ride food” and “vocal cords” or an anatomical name such as “mitral”. The Body chamber section and the Pulse laboratory have separate entries.
- A jump in This experiment uses the current body, including the absence of a meal. Tested a mixed meal with reduced insulin sensitivity and a dry duodenal section in exercise. All 111 deployed preview images decoded at 416 × 232. Examples still use fictional inputs. A preview is a sample, never a live image of the current experiment.

### 19 December · The two passages in the throat · [PR 222](https://github.com/vulbsti/BioSim/pull/222)

- Open Throat from a swallow. The epiglottis bends as the voice box rises. Inspect the hyoid, upper gate, epiglottis or vocal folds. Look up from below for the closure, then return. Slow replay covers the throat phase at half speed. A tissue selection pauses motion.
- Compared twelve stops, including the passage of a sip. Checked the opening between the paired folds, the upper gate, the moving camera, restoration of the section and the phone control rows. The folds and tissue movement are illustrative.

### 19 December · The stomach receives one mouthful · [PR 221](https://github.com/vulbsti/BioSim/pull/221)

- The earlier slider opened the tube but left a translucent organ over the destination. A continuous cut now shows the upper opening of the stomach, a layered edge and selectable folds. The small pool follows the lining. Water and food deform upstream during the delayed opening. No part of the replay increments the full dose.
- Inspected fifteen frames per material, six cut depths, arrival and delay. Checked that the closed ring stays beyond each waiting mouthful, that a ray hits the wall before opening and the bite or sip after it, and that closure does not lift the bite off the floor. The inner relief, thickness and movement are illustrative.

### 19 December · From a villus on the bend to its absorbing surface · [PR 220](https://github.com/vulbsti/BioSim/pull/220)

- Individual leaves were rendered but passed taps to the fold behind them. Selection now pauses the local ride and isolates the same attached geometry. Villi chooses from the visible surface for keyboard users. The sample opens into an existing section or directly into a crossing. Moving to another part of the ride releases the selection.
- Checked the mesh transform and identity after the window moved away and came back. Tested touch and mouse selection, replay, glucose and fat destinations, water, shared links and return to the same site. No local measurement is implied.

### 19 December · Ride the portion from inside the bend · [PR 219](https://github.com/vulbsti/BioSim/pull/219)

- Step inside from a food or water replay. Turn and zoom as the sphincter opens and the wall changes to intestinal folds. The lining carries broad villi, a mucosal mound and an opening. The two colored streams spread into the moving meal. Their shape, pigment and the free surface are visual explanations.
- Reviewed nine stops each for food and water. Checked lines of sight above and below the camera at 66 points on three example runs. Tested selection, drag, link restoration and the original cut. Removed residual rotation from the eye-level camera in the heart and bend. The movement of the contents remains illustrative.

### 19 December · The same portion through the bend · [PR 218](https://github.com/vulbsti/BioSim/pull/218)

- The bend used a continuous loop of fragments independent of whether the outlet was open. Passing pieces now travel with the pulse and recirculating pieces stay on their own side. Follow food or water across the ring, past the papilla and along the folds without advancing the experiment. Moving framing continues the wall toward the adjacent atlas anatomy.
- Sampled the actual fragment positions at the open and closed ring. Checked the path and its stops for water and food. Reusing the fold profiles took the headless browser capture from 19 to 44 frames per second in this test. Six matched stills changed by less than 0.04% normalized RMS. The measurement applies to the browser during the concurrent walkthrough. Physical phone performance remains unverified.

### 19 December · Look around inside a beating chamber · [PR 217](https://github.com/vulbsti/BioSim/pull/217)

- Enter from a chamber or a valve. Six viewing directions in the four blood spaces share one beat and the active experiment. Local turns, selection, zoom, links and Section preserve the chosen instant. The chamber angle and pressure or volume reading remain visible at phone sizes.
- The interior omits closed exterior vessel ends, fits a narrow wall margin to the inlet hinges and adds branched cords with moving insertions. The short outlet linings and optically cleared blood illustrate the mechanism. Checked ray crossings on the four atlas casts and reviewed both phases from each side. A contracted right papillary muscle approached the first camera, so its position moved within the ventricle. Reviewed all six at desktop and phone sizes, including 320 px. Further through-vessel travel would need connected outlet geometry.

### 19 December · Four simultaneous chamber readings · [PR 216](https://github.com/vulbsti/BioSim/pull/216)

- The open heart now pairs chamber labels and volumes with the moving blood spaces. All four bars use the same scale. The callouts hide when the cut closes, the heart turns away or the view lacks space.
- An atrium inherited the ventricular phase even while losing volume. Its reading now follows its own change. Checked the opposing motion at two heart rates, direct label selection and switching, and reopening the cut at the same phase and pose. Reviewed desktop, phone and tablet layouts.

### 19 December · Blood visible in all four chambers · [PR 215](https://github.com/vulbsti/BioSim/pull/215)

- A temporary solid fill confirmed which regions of the beating cut were inside the four casts. Blood had blended into the lining. The new currents turn under the inlet and brighten in the active tract. Removed an isolated vessel remnant behind the atria exposed by the ejection cut.
- In Body, blood colour in the chamber and through its valves shares the sample saturation. Selecting a chamber exposes oxygen content per litre, saturation and hemoglobin. Standalone Pulse retains an illustrative pair. Local velocity and mixing remain illustrative.
- Compared filling and ejection at matched phase and camera, focused both atrium and ventricle, and checked leaflet visibility. The shader is shared with Pulse.

### 19 December · One blood sample crossing the lung · [PR 214](https://github.com/vulbsti/BioSim/pull/214)

- Pick any of eleven moving cells. Gas exchange continues during selection. **Follow** travels with that cell. **Passage** slows its transit and stops at the outlet. **Step back** restores the prior frame. The moving estimate uses the same content curve as the visible oxygen load.
- At minute eight of 60% exercise, the synthetic run showed 100 → 146 → 193 mL O₂/L along the passage. At the same midpoint **Less hemoglobin** changed 146 to 88 and the exit to 134. The estimates between endpoints illustrate transfer, without modelling a local gradient.
- Checked picked identity, sample, viewpoint and return from the molecule at 1366 and 360 px. Reopened a shared view at 35% of the passage and recovered 117 mL/L and the same camera.

### 19 December · Through the fork · [PR 213](https://github.com/vulbsti/BioSim/pull/213)

- Replaced the separate dead end and pair of ducts with a shared fork. The inner and outer layers run into two differently shaped clusters. Air cues remain inside the moving branches and reverse when the region empties.
- Each branch is selectable by its surface or from **Air sacs**. Selection leaves the camera in place. Entering the duct opens a representative view of the same region, with intervening generations omitted. The two sides use one filling curve.
- Checked the moving junction at five phases, picked both outlets by ray and compared positions across views. Refreshed the two Explore images. The browser check touches one arm, chooses the other, looks down the airway and visits the duct and back.

### 19 December · One opening at a time · [PR 212](https://github.com/vulbsti/BioSim/pull/212)

- The 48 entrance rings, pocket linings and outer surfaces share selectable identities. A touch or the selector isolates one at its own coordinates. At rim explicitly enters the passage facing that opening. The moving texture on the wall illustrates a capillary network.
- Checked all 48 openings from inside against the original surface ranges. At 45% of a breath the selected branch is still filling under 40% diameter loss, with outward movement in the open example. The same regional model drives every pocket.
- Verified the trip from one rim into the gas exchange wall at desktop and phone widths, with the same pocket, upstream setting, cut, angle and phase on return. Links retain the view from the side or down the duct.

### 19 December · Follow the sample around the colon · [PR 211](https://github.com/vulbsti/BioSim/pull/211)

- The borrowed outer surface is the large intestine already on this body. Its cut follows the bends through six named regions. The illustrated inset and sample use local measurements of this mesh. Region selection stays in place and the readings cover the whole pulse. See the [model limits](PHYSIOLOGY_MODEL.md#later-colon-sample).
- The local sample and microbes now connect to the whole organ and share its later clock. The 8 and 20 hour transit examples leave 61.7 and 16.3 mL of fluid respectively at hour 26.
- Reviewed closed and open states, early and late sample positions and the comparison. Tested direct hits on all six sections, a trip to butyrate and back, the selected cut, the hour and the earlier meal clock.

### 19 December · Where a drink goes · [PR 210](https://github.com/vulbsti/BioSim/pull/210)

- The Water overview shows intestinal contents, uptake in the gut veins, renal supply and return, urine moving down the ureters and the changing bladder together. Inspect either group of gut branches. The rate is shared. See [what mixes](PHYSIOLOGY_MODEL.md#from-gut-to-mixed-water).
- Checked the opening frame, peak uptake interval and late filling on the body. At minute 24 the example absorbs 13.4 mL/min while the kidneys produce 3.39 mL/min of urine.
- Checked the return from a selected branch to the paused crossing and back on desktop and narrow layouts. The branch, pose, body minute and local replay phase survive.

### 19 December · Where water returns to blood · [PR 209](https://github.com/vulbsti/BioSim/pull/209)

- The cut opens the capsule and follows a continuous tubule into the collecting duct. Select the first coil, descending limb, ascending limb or last coil by touch or name. The two sides differ in their water return cue. See [what the diagram leaves out](PHYSIOLOGY_MODEL.md#across-the-unfolded-nephron).
- Tissue between the wall and vessels changes visibly as fluid returns. The ADH response still changes the number of exposed channel markers. All reported rates cover both kidneys together.
- Checked the cut from both ends, point selection and switching sides without camera travel. Visited calcium transport and the collecting duct, then returned with the same segment, time and cut.

### 19 December · Through the glomerular wall · [PR 208](https://github.com/vulbsti/BioSim/pull/208)

- **One nephron → Filter wall → At the slit**. Observe the capillary lining, basement membrane, interlocking podocyte feet and filtrate. The single local replay can start at any of five steps. Back preserves nephron selection, viewpoint and experiment instant.
- During Water, switch the prepared capacity to 70% in place. A wider or narrower blue stream represents the rate before recovery. At minute 60 after 600 mL, this example has less filtration but slightly higher urine output. The comparison explains how lower ADH in this run changes recovery. [Inputs, assumptions and limits](PHYSIOLOGY_MODEL.md#through-the-glomerular-filter).
- Verified moving red cell clearance, unchanged blood geometry with the altered input, cut visibility, recorded position, selectable water, restores and narrow-screen controls. Added the filter to the kidney group and checked both ordinary and technical search terms.

### 19 December · Two kidney sections and 21 selectable pyramids · [PR 207](https://github.com/vulbsti/BioSim/pull/207)

- A sliding section opens a separate Human Reference Atlas kidney, preserving the selected side. The proximal artery, capsule, cortex, medulla, pelvis and cropped ureter share the reference coordinates. Each pyramid reveals its own route through a minor and major cup. [How the section works](PHYSIOLOGY_MODEL.md#from-a-pyramid-into-the-collecting-system).
- The pulse follows surface distances. Branch pairing at the papillae uses proximity. Missing renal veins stay with the exterior atlas. The individual pyramid numbers belong to this pair of specimens. The enlarged nephron represents the mechanism and the combined values are shared by both kidneys.
- Checked every pairing, cut faces and foreground picking, the two branch counts, same-camera selection, returns from a nephron and right ureter, narrow controls and a deliberately missing kidney asset. The fallback identifies itself as an illustration and still opens the nephron. Corrected an obsolete liver test to compare both fade positions and verify the two displayed inflows add up to the outflow.

### 19 December · Follow the ureter · [PR 206](https://github.com/vulbsti/BioSim/pull/206)

- Select either tube in Activity. The exterior distends around a visible pocket and tightens behind it. Ride wave follows the centerline at the selected side. The local replay, experiment and shared view stay separate.
- The original left tip ended about 10 mm from the empty bladder. Fit the ends to the stretching wall. Verify wall intersection at five fill states, the painted route on each side and exact return after scrubbing, opening a wall and visiting the matching inlet. The fitted section, transport time and side offsets are illustrative.
- Test saved rides on a fresh page. Selection data can arrive after the link state. Wait for anatomy to load before applying the pose.

### 19 December · Blood and filtrate at the kidneys · [PR 205](https://github.com/vulbsti/BioSim/pull/205)

- Eight groups around the renal vessels and paired kidneys. Project the directional shading from each wall to its own atlas path. Keep the recorded atlas intact and show only the renal pieces that fit this cut. See [the exclusions](PHYSIOLOGY_MODEL.md#between-kidney-and-bladder).
- At kidneys frames the pair and Full tract restores the original composition. Fade the surfaces independently. Select the aorta to reach one filter or take the vena cava past the liver to the right atrium.
- Check both routes, order of magnitude and balance of flows, vessel direction, overlap exclusions and return from the inlet and heart with the camera and experiment unchanged.

### 19 December · Where the liver drains · [PR 204](https://github.com/vulbsti/BioSim/pull/204)

- Follow the actual hepatic veins, both venae cavae and moving right heart. Select at a fixed angle or move deliberately to the inlet. The heart section and the inlet share the same beat, volume and chamber. Both returns preserve camera and body time.
- The junctions are blended over a short range to keep the closed atlas surfaces in contact through a beat. The light illustrates direction. See [the limits](PHYSIOLOGY_MODEL.md#inside-one-heartbeat).
- Check the lower vein enters the atrium at six phases, rewinds without drift and retains the previous selection on return from the heart. Explore has 108 previews.

### 19 December · Blood in, blood out and bile · [PR 203](https://github.com/vulbsti/BioSim/pull/203)

- Show five liver volumes and nine attached groups, including the spleen’s venous return, gallbladder and the same working bend used by the pancreas. Show the underside on entry. Switch routes at the same angle. Each group leads to the corresponding section or ducts.
- The gut and artery contributions add to the liver outflow. Use the existing transport paths and label the aggregate. The blue venous trunk also carries blood from outside the liver. Its entire flow cannot be attributed to the liver. See [model notes](PHYSIOLOGY_MODEL.md).
- Check flow balance at each frame of all four experiments, branch registration, centerline direction, changes of route with a fixed camera and a round trip through the papilla.

### 19 December · A pancreas attached to the working bowel · [PR 202](https://github.com/vulbsti/BioSim/pull/202)

- Wrapped the head in its duodenum. Six additional selections cover the approaching blood vessels, ducts, gallbladder and bowel. A tap preserves the fitted contraction. Follow an outlet or a gland section and return to the selected structure. The gallbladder changes size at its neck.
- The same duct tree replaces two conflicting outlines. The last few millimetres of the join, tissue relief and flow speed are illustrative. The existing meal owns supply, intestinal enzyme activity, bile release and the contents in the bend. The [model notes](PHYSIOLOGY_MODEL.md#dietary-lipid-digestion-in-056) explain the distinction.
- Check a local half-activity change with the same supply, then run the coupled example. At 24 minutes the modeled amount split falls from 1.09 g to 0.58 g. Supply rises slightly as food remains in the intestine. Verify a tap on the exposed bend, the camera on return and the papilla on mobile. The wider heart walkthrough now waits for the closed wall to be visible before tapping it after a Pulse trip.

### 19 December · The blood–brain barrier · [PR 201](https://github.com/vulbsti/BioSim/pull/201)

- Open a capillary from brain Activity. Slide through a continuous lining, select the supporting cells, watch oxygen leave and follow a glucose ring through two membranes. Two explicit camera moves share the same passage clock. **Back to brain** preserves the selected artery.
- The scene reads signed glucose exchange, meal sugar retained in brain tissue, blood oxygen and whole-brain use. A zero-minute frame has no prior glucose interval. The red cell remains inside the vessel through the narrowest section. Rewinding the clock reverses the same motion. See [calculation and illustration limits](PHYSIOLOGY_MODEL.md#exchange-with-brain-tissue).
- Verified entry, two scales, carrier pick, rewind, fade and camera restoration, deep link and the initial no-transfer frame. The generic brain Activity walkthrough now compares the actual fade control against both rendered endpoints.

[Earlier work through PR 200](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
