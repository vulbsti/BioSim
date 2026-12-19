# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 19 December 2026

**Current work.** [Compare oxygen in equal volumes of blood](https://github.com/vulbsti/BioSim/pull/182). Open [Equal blood volumes](http://localhost:3016/body/?case=run&dose=60&t=48&compare=hemoglobin&organ=vessels&view=capacity~body). Change the sampling point, select a protein and open it to see the sites. Switch to **Ferritin alone** to see what stays unknown.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Look at the whole body during a mixed meal. At the start, midway through digestion and two hours later, can a visitor see where the food is and what the affected tissues are doing? Make the changes visible from outside and keep the route into each organ clear.

**Verification so far.** The PR 180 snapshot passed the full Body walkthrough including asset fallback, Pulse and the oxygen journey at 1366 and 390 px. The four suites passed 174 Body, 11 Pulse, 38 anatomy and 18 physiology tests. PR 182 passed 176 Body tests, browser checks at 1366 and 360 px including freeze and molecular selection, and decoding of all 105 previews. No independent comprehension study has been run.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** show a pancreas and muscle sample for each run at the same minute. The same illuminated branches grow from five fixed sites. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. The current illustration condenses the chemistry between entry and storage. |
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
| Whole body · 21 regions, 18 locations, 31 browsable areas, organ-level shortcuts, shared atlas texture, nine visual starting points, a five-question input explorer, reversible examples from seven regions, adaptive phone replay controls, resumable Paths across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · 413 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with nuclei, myofibrils and mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement, grinding, saliva, starch cleavage, tongue collection, a tracked bite or sip, airway closure, moving esophagus, lower sphincter section, reflux and clearance, pH probe and local lining finding, delayed inlet and a fitted water surface, continuous outer wall, layered section, one seekable contraction, separating chewed mouthfuls, approach to pylorus, mixed food, gland, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, protein cleavage, water, mixing and emptying | Review contact through the throat and the junction. Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place, visible mixing along the coils, fitted first bend, opening pylorus, papilla, duct entry, cutaway, travel along moving folds and a view across the contact surface, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Review the illustrated duct join and transport at the bend. Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · atlas, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | Review the link between the open segment and atlas. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes, named liver cutaway, lobule and portal triads, three pancreas regions, fourteen selectable teaching islets, curved section, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion, portal insulin and glucose, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Review duct and lining alignment, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · five selectable lobes, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, two attached ducts, openings and a view along the passage, arterial and venous flow highlights, selectable air sac in the oxygen journey, an opening shared wall, passing red cells, blood load and saturation | Review vessel ends, intermediate branching and airway wall scale. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, supports, ventricular ridges, phase-gated currents, moving sections through all four blood spaces, reversible pulmonary return and ejection | Review leaflet contact, wall alignment and motion at vessel junctions. Complete small-vessel connections and review motion at the aortic root. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, portal and mesenteric activity, systemic flow to the thighs and back, a calf-to-atrium return route during walking, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, equal-volume comparison with selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall, section, lumen and optional local scan example | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · section, representative filter and tubule, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, ureter wall and muscle wave, rising bladder dome and stretching folds, two attached openings with local pulses and selectable cutaway, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · 42 brain surface selections with atlas volumes, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration | Review the alignment of the two inner ears. Review the illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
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

### 19 December · Equal blood volumes · [PR 182](https://github.com/vulbsti/BioSim/pull/182)

- Exercise → Less hemoglobin → Compare blood. Ten and seven models represent the concentration ratio. At eight minutes the two arterial samples show 193 and 134 mL/L. Tap a protein and the readings follow its sample. Opening it preserves the illustrated occupancy. Scrub from the smoothed 2DN1 molecular surface to ribbons, heme and iron. You can still open hemoglobin from red cells in an air sac.
- The mixed venous switch takes a different sample at the same instant. **Ferritin alone** leaves the amount of hemoglobin unknown and restores the same reference concentration in both rows. [Display assumptions](PHYSIOLOGY_MODEL.md) and [asset source](../public/ATTRIBUTION.md) are recorded.

### 19 December · From an input to its effect · [PR 181](https://github.com/vulbsti/BioSim/pull/181)

- Inputs can preview all five questions without applying a change. Pick which observation is available, inspect its role and see the current result beside the reference. A different experiment names its dose and time before navigation. At the whole body, a comparison opens its effect directly.
- Checked the desktop and phone layouts, a click through to the paired insulin view and browser Back, changing filtration inside a selected bladder wall and going to the filter. Compared 134 and 193 mL/L in the oxygen example at 08:00. The values are simulated.
- A result at the current time belongs only to the active example. Previewing another choice hides it. A missing imaging result stays unknown. The illustrated controls use the activity gallery when available and simple icons otherwise.

### 19 December · The bladder fills around two openings · [PR 180](https://github.com/vulbsti/BioSim/pull/180)

- Surface, Activity, Filling and the outlet replay share a distending wall. Its vessels, folds and two openings follow the same tissue. Each enlarged pocket opens the corresponding inlet, with a short jet and disturbance in the fluid. The two sides use one combined rate. [Scope and references](PHYSIOLOGY_MODEL.md#at-the-two-ureter-openings).
- Enter either ureter and return to the same inlet, wall depth and experiment time. Opening a phone view initially squeezed the organ into a smaller area. The action bar now fits one row and all seven targets stay available.
- Checked empty, partial, full and released states, direct picks through fluid, freeze, the unchanged kidney route and viewport stability at desktop and 360 px. The fallback menu test now includes Touch when optional brain geometry is unavailable.

### 19 December · Which side did I open? · [PR 179](https://github.com/vulbsti/BioSim/pull/179)

- Eleven atlas structures are selectable in place including the thyroid isthmus, both thyroid lobes, four parathyroids, both thymic lobes and both adrenals. Switching between **In context** and **Isolate** retains the part. Only **Close-up** reframes. Picking uses the smoothed mesh ranges.
- The selected thyroid lobe keeps its own open follicles. The selected parathyroid stays active in the calcium replay. The T cell route and its contacts follow the selected thymic lobe. The right adrenal uses its own oblique section of FJ3130, right vein FJ3580 and arteries FJ3584 and FJ3586. The left keeps its original vessels.
- The tissue patterns, small tributaries and cell routes are illustrated. Physiology stays shared. [Try either side](TOURS.md#hormones-and-feedback). Checks cover the two cuts, cortex and medulla visits, selections and repeated trips through the organs.

### 19 December · Space for the organ · [PR 178](https://github.com/vulbsti/BioSim/pull/178)

- On phones the brain, liver and pancreas reserved the toolbar height twice. The heart, bowel, kidneys and lungs had a fixed allowance. Give the shape the available space between actual control rows and reserve a separate row for filtration.
- At 360 × 800 the first three now get 305 px of canvas height, up from 209. The kidney view increases from 165 to 263 px. Checked the seven views before and after a selection, including page width, overlap and change in canvas height. This addresses room for the organ. Some landmarks will still need deliberate magnification.

### 19 December · A steady touch · [PR 177](https://github.com/vulbsti/BioSim/pull/177)

- Under a rounded probe the fingerprint ridges, living layers, sensory endings and cut surface deform together. Drag the cut to hide and reveal them. Focus on either ending in place. Use the viewpoint menu for a closer look.
- A representative stack with a winding terminal and a cluster of cells with branching terminals show two different responses to the same indentation. The impulse patterns show adaptation. The material response, size, duration and count of impulses are illustrative. See [references and route](TOURS.md#eyes-ears-and-balance).
- Ordinary Back keeps the previous pathway selection and instant. **Follow touch** starts the route again, preserving hand and wrist condition. Browser review caught texture noise obscuring individual cells and a signal display overflowing the desktop player.

### 19 December · Where does one touch travel? · [PR 176](https://github.com/vulbsti/BioSim/pull/176)

- One finger, two hands, six viewpoints and seven inspectable steps. The selected median nerve leads from the hand to a plexus and an ascending sensory fibre. Switch sides at a saved phase or interrupt the route at the wrist. Follow the receiving fold from the replay and return from the surface.
- Added 18 [BodyParts3D 4.3 structures](../public/ATTRIBUTION.md#touch-pathway--bodyparts3d-43). The right side mirrors the left arm nerves. The example widens fine branches and illustrates the crossing, relay and cortical patch. Whole-brain flow does not drive this local event.
- Matched browser images caught a misleadingly bright destination with the wrist blocked. The active route now retains color only up to the point reached. Check the same moment on both sides. The fingertip contact needs a skin section.

### 19 December · Can I pick the fold I see? · [PR 175](https://github.com/vulbsti/BioSim/pull/175)

- The 118,100 triangles of the outer brain select 42 sites. Each opens the original atlas volume. The list includes less exposed tissue. The precentral and postcentral gyri remain neighbors in the same pose.
- Follow related structures into eye optics, pupil control, hearing and balance. The links show relevant steps, with no inference of local firing from circulation. Surface boundaries are approximate after smoothing.
- Verified correspondence and sidedness for all volumes, a click on the model, four return trips and a transfer from Activity to Surface. The phone review identified a second Back control that needed the name of the saved parent. Body tests, type check and 1366 and 360 px browser scenarios passed.

### 19 December · Where does the pancreas send its products? · [PR 174](https://github.com/vulbsti/BioSim/pull/174)

- Pick the head and neck, body or tail with the original framing. The duct, secreting tissue and one islet lead to different destinations on the same cut. Select a gold cluster individually, inspect its cells and return to the same depth and location.
- Three closed volumes use two illustrative planes on the original surface. The fourteen enlarged islets are examples. Release and digestive supply are readings for the gland. The cell view is a representative sample.
- The phone review caught a grouped highlight and the wrong reading for a selected islet. Check both a single cluster and the group, a transfer across the section and the return to the exterior.

### 19 December · Portal inflow by region · [PR 173](https://github.com/vulbsti/BioSim/pull/173)

- A surface patch alone disappeared at the back. The active shape now uses the internal partitions from the source meshes. Five broad regions avoid double counting overlaps and conflicting segment labels. See [source mapping](../public/ATTRIBUTION.md#display-surfaces-from-bodyparts3d-40) and the [liver route](TOURS.md#pancreas-and-liver).
- The five starting branches have atlas paths. The cutaway outlines the approximate region and preserves the vessel on the return from a lobule. The outline is a location cue. The model cannot infer a vascular boundary or a regional fraction of the whole liver store.
- Compared surface and dissection in each region. Tests check tissue depth, complete triangle coverage, named branches, desktop and touch round trips and lens and cut restoration.

### 19 December · The beating surface · [PR 172](https://github.com/vulbsti/BioSim/pull/172)

- Eleven selectable [heart regions](../public/ATTRIBUTION.md#display-surfaces-from-bodyparts3d-40) share the same beat. The tap ray follows the surface twist and lift. The selected part retains its shape and neighbors fade. Muscle inspection uses the combined ventricular wall in the atlas. Enter Chambers to distinguish left and right.
- Select a great vessel, then **See flow**. The associated chamber remains legible. The artery example and chamber lab carry the experiment, beat and view back to Body. Boundaries near the superior vena cava are approximate. The animation uses relative left ventricular volume for the shared surface deformation. It cannot recover individual wall strain.
- Compared desktop and phone captures, including a frozen round trip through the coronary artery. Tests cover the 108,271 display triangles, picks on the anterior descending branch across the beat and the return from the pump.

### 19 December · Select a section of bowel · [PR 171](https://github.com/vulbsti/BioSim/pull/171)

- All four existing source sections can be selected directly in **Surface** and **Activity**. One set of contraction coordinates drives the dim body and the selected loops. Use **Sections** for a color key. The [routes into the lining](TOURS.md#intestines-and-digestion) use representative tissue. The colon example still runs on its separate clock.
- In Water the same selection pattern now works on either kidney and its vessels. The direct actions preserve side and lens. Tested the atlas labels, face counts, upper and lower loop taps, entry and return paths and stable viewpoint. Reviewed desktop and phone images.

### 19 December · From kidney to bladder · [PR 170](https://github.com/vulbsti/BioSim/pull/170)

- Follow a portion of urine while a muscle ring tightens behind it. The lining, cut faces, outer wall and fluid share a profile. **End view** looks through the folds. **Hold muscle** removes the squeeze in a [local example](PHYSIOLOGY_MODEL.md#between-kidney-and-bladder). The main simulation still transfers urine directly to storage.
- Checked both camera positions and the bladder handoff, including a 375 px screen. Test the local hold at a fixed instant, the moving pocket under a pick ray, both wall cuts and the return to a right kidney. An earlier cold browser walk saw a different first stomach frame. The exact comparison now waits for the browser to paint after freezing and after closing.

### 19 December · Paired organs and vessels · [PR 169](https://github.com/vulbsti/BioSim/pull/169)

- Both kidneys, arteries and veins are selectable in place, including the split source meshes for a single vein. **Section** on the right uses its own 17 transverse profiles from FJ3147. The left continues to use FJ3145. The [internal anatomy](https://www.ncbi.nlm.nih.gov/books/NBK482385/) is representative on both sides. Lateral projections, the notch and the cut surface are simplified for inspection.
- On a vessel, **In section** highlights the local blood supply. **Urine outlet** on the kidney selects the ureter. The nephron keeps the parent side and returns to the same cut. An isolated kidney cannot claim a fraction of the combined urine or filtration rate. Both the main reading and the balance bar name their scope.
- Compared the sides in the browser at desktop and phone widths, including taps through a translucent neighbor. Tests check face ranges, the side reached from each vessel, switching an existing section between sides, and a round trip through the medulla and nephron.

### 19 December · From a lobe to its airways · [PR 168](https://github.com/vulbsti/BioSim/pull/168)

- Selecting the lung surface used to do nothing. The five lobe surfaces, windpipe and two main bronchi now have an in-place selection and optional close-up. Hit testing follows expansion. **Branches** isolates the supplying trees. A tap on a branch selects its named group. **Activity** carries that choice into the breathing controls, with direction encoded on the airway walls.
- Verified grouping and face ranges against all 101 bronchial meshes. The 20 named segmental trees belong to five groups. The other three are the main bronchi and trachea. The grouping follows the [anatomy of the lungs](https://www.ncbi.nlm.nih.gov/books/NBK470197/) and the atlas labels. It does not assign measured or predicted airflow to any individual branch.
- The walkthrough caught an obsolete expectation for the former skin tint key. Skin now has its own whole-skin sweat readout. The test checks its numeric value and units. The new exercise route checks taps on neighboring lobes, the unchanged camera, selecting the right middle airways and scrubbing a breath in both directions.

### 19 December · Reduce the delay on first entry · [PR 167](https://github.com/vulbsti/BioSim/pull/167)

- Cold Chromium traces on a graphics workstation showed long synchronous shader waits when opening the stomach. Its tissues now sample a shared 64³ volume with the existing smooth interpolation. Surface finish, scale and relief are material parameters. Atlas conversion to millimetres also leaves packed normals alone.
- In one profiled development run the browser spent about 3.4 seconds waiting for shader and program information on first stomach entry. With the change this was about 1.1 seconds. The corresponding wait entering the antrum changed from about 3.5 to 1.6 seconds. Driver caches, device and concurrent work affect these observations. A cold whole-body entry still requests roughly 46 MB here.
- Compared the open stomach, antrum and liver section visually. The fine mottling differs. All 101 gallery views rendered from scratch with the enhanced preview check for page and shader errors. The test only proves that the renderer produced content. The shared-volume test verifies independent finishes and cleanup. TypeScript, 169 Body tests and the 390px stomach and skin route passed.

### 19 December · Explore from an open organ · [PR 166](https://github.com/vulbsti/BioSim/pull/166)

- After entering a structure, the grid beside the camera opens the same local choices as the one on the body. The active card is first and labelled **You’re here** when it corresponds to a gallery entry. Tapping it simply closes the gallery. The dialog remains visible when panels are hidden.
- The local gallery keeps the original body selection across visits. Previous view restores the inspection. **Back to body** restores the original entry point. The regression route opens the stomach wall to 72%, selects the outlet, zooms, visits the antrum and checks the cut, selection, time and both camera positions on return. The expanded player also switches from sweat duct to gland and back to the Heat clock. These checks use desktop and touch viewports.
- Only the browser and navigation changed. Catalog pictures remain examples, and only compatible activities appear in the current experiment. [Earlier implementation notes](IMPLEMENTATION.md) have moved out of this active checklist.

[Earlier work through PR 165](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
