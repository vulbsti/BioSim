# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 19 December 2026

**Current work.** [Brain arteries and oxygen delivery](https://github.com/vulbsti/BioSim/pull/200). [Compare oxygen reaching the brain](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=activity&compare=hemoglobin). Slide **Fade brain**, select the middle cerebral artery and switch between Surface and Activity. **Trace supply** follows the larger vessels. **Brain arteries** returns to the organ.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Follow blood into a cortical capillary. Show what crosses the blood–brain barrier and what stays inside the vessel. Preserve the selected artery, pulse and time on return. Then reconnect the most visibly isolated surfaces in the abdomen.

**Verification so far.** PR 192 passed the full Body, Pulse and oxygen walkthroughs, including phone widths and fallbacks. PR 195 passed 186 Body tests and the absorption replay on desktop and phone layouts. Physical phones and independent comprehension still need review.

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
| Whole body · in-place named parts with regional framing, 21 regions, 18 locations, 31 browsable areas, organ-level shortcuts, shared atlas texture, two visible shortcuts per experiment and nine featured examples in Explore, a five-question input explorer, reversible examples from seven regions, adaptive phone replay controls, resumable Paths across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · flow shading over the limbs and 413 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement, grinding, saliva, starch cleavage, tongue collection, a tracked bite or sip, airway closure, moving esophagus, lower sphincter section, reflux and clearance, pH probe and local lining finding, delayed inlet and a fitted water surface, an in-place wall slider and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, separating chewed mouthfuls, approach to pylorus, mixed food, pits and films meeting the meal, gland, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, protein cleavage, water, mixing and emptying | Review contact through the throat and the junction. Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place with matched venous and lymph branches, a shared cut through the coils with mixing and separate pockets of water, fitted first bend, opening pylorus, papilla, duct entry, cutaway, travel along moving folds and a view across the contact surface, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Review the illustrated duct join and transport at the bend. Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · atlas, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | Review the link between the open segment and atlas. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes, named liver cutaway, lobule and portal triads, three pancreas regions, fourteen selectable teaching islets, curved section, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion, portal insulin and glucose, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Review duct and lining alignment, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, two attached ducts, openings and a view along the passage, arterial and venous flow highlights, selectable air sac in the oxygen journey, an opening shared wall, passing red cells, blood load and saturation | Review vessel ends, intermediate branching and airway wall scale. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · flow and surface selection in place, a shared Body and Pulse section with direct selection, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, supports, ventricular ridges, phase-gated currents, moving sections through all four blood spaces, reversible pulmonary return and ejection | Review leaflet contact, wall alignment and motion at vessel junctions. Complete small-vessel connections and review motion at the aortic root. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids, systemic flow to the thighs and back, a calf-to-atrium return route during walking, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, equal-volume comparison with selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall, section, lumen and optional local scan example | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · section, representative filter and tubule, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, ureter wall and muscle wave, rising bladder dome and stretching folds, two attached openings with local pulses and selectable cutaway, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · 42 brain surface selections with atlas volumes and 18 cerebral artery groups with pulsed oxygen delivery, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration | Review the alignment of the two inner ears. Review the illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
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

### 19 December · The arteries under the folds · [PR 200](https://github.com/vulbsti/BioSim/pull/200)

- Reviewed all 21 organ and layer entries at their working distance. The cortex, liver and pancreatic surfaces were especially isolated from their vessels. Several visible renal stems and the urinary inlet were cut off. A body-scale view and the organ need to agree on what is attached.
- Restored 146 bundled BodyParts3D arterial pieces in 18 selectable groups. The surface occludes deep branches. **Activity** fades it, picks the illuminated branch first and offers **Trace supply**. The arterial circle is an anatomical reference. The pulse is enlarged and offset for legibility. Brightness follows total delivery. Neither local velocity nor activation is inferred.
- Checked directly picking a branch, switching to the basilar artery, changing scale, moving through the wider supply and returning with the same minute and fade. Added a test comparing reduced hemoglobin with isolated low ferritin. The preceding full walkthrough also exposed a stale count for the anatomical Stomach filter.

### 19 December · Look inside · [PR 199](https://github.com/vulbsti/BioSim/pull/199)

- Show two related tissue views directly below the question. The pair changes with the experiment, selected signal or mechanism under comparison. Both open the same run and pause the clock. Selecting anatomy on the body still isolates it in place.
- The preview is an example. The gallery build can emit each still separately. A cold first view fetched two WebP images. No generated gallery is required for interaction.
- Tested entry, Previous view, preserved camera, time, food, dose and comparison, then a change to water at desktop and phone widths. Fixed overflow of the blood comparison panel onto the header and timeline on short laptops. The gastric fluid view is now the ninth stomach entry in the mixed meal example.

### 19 December · In the gastric current · [PR 198](https://github.com/vulbsti/BioSim/pull/198)

- Look at a moving sample from inside the stomach or from the mucus probe. The current moves a drifting example and a pair beside the gel over different distances. A fragment loosens as the stomach mixes. Its presence, size and breakup read from the meal. The water and no-meal views omit it.
- The microbes illustrate transient passengers. No identity, population, survival, colonisation or disease is inferred. See [the oral and gastric microbiota review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11696714/). Fermentation in the colon is a separate scene with a separate time course.
- Test mouse and touch picks, tracking, play, rewind, reopening a link, returning to the same contraction and the same mucus probe. Check separation from the fluid and the visible food at seven phases. Refresh the gallery.

### 19 December · Reverse the journey · [PR 197](https://github.com/vulbsti/BioSim/pull/197)

- Both a glucose crossing and an amino acid crossing now open the body's portal vessels with their own readings. Food fat opens the intestinal lymph route. The whole-body step uses the selected experiment minute. There is no attempt to identify a particular molecule in the circulation.
- **Back to uptake** restores the paused local replay. **See uptake** opens a representative crossing if the visitor began in the body. The glucose route now identifies the two glycogen stores explicitly.
- Verify each material at 92% of a crossing, through its next organ and back to the same camera, material, replay phase, tissue selection and meal time. Also enter from the route itself.

### 19 December · Tissue behind the branches · [PR 196](https://github.com/vulbsti/BioSim/pull/196)

- The cut used to erase the entire depth of the thinner lobe. Where the plane has passed through, a translucent impression of the far surface now preserves the reference contour. Direct branch selection takes precedence through this layer.
- Shade tissue close to the 67 vessel and duct meshes. Near the 48 smaller terminal portal branches in the reference graph, a warm flush illustrates transfer into tissue when a cut passes close by. It uses the incoming meal signal and the phase of the adjacent branch. The number and spread of these illustrations are display choices. [Liver microcirculation](https://pmc.ncbi.nlm.nih.gov/articles/PMC3036477/) gives the background.
- Review six cut depths. Verify tissue and vessel hits on the thin side, exact endpoint positions, returning from a lobule and switching the target without reframing.

### 19 December · Travel with a nutrient · [PR 195](https://github.com/vulbsti/BioSim/pull/195)

- From one projection or **Uptake** in the passage, choose **Follow uptake**. This opens a representative villus. Scrub a single example in five steps. **Travel with it** moves with the material. **Whole villus** restores the previous angle. The same controls work from **One villus**.
- Current uptake gates the available materials. The replay anchors the example to a lining cell and the displayed vessel curves. Whole-organ flow remains separate. See [model limits](PHYSIOLOGY_MODEL.md#crossing-the-intestinal-lining).
- Verify the camera on the same cell when rewinding, the divergence of blood and lymph, switching a paused replay, return to the selected villus, reopening a link, water and an empty intestine.

### 19 December · Stay with one villus · [PR 194](https://github.com/vulbsti/BioSim/pull/194)

- The full passage gives each villus its own stable address. The isolated projection uses the same placement as the moving wall. Keyboard selection looks for tissue in the current view. The shorter cutaway has a different sample, so it returns to the group.
- Varied the shape, rounded the tips and broke up the repeated surface detail. Compare [jejunum histology](https://www.histologyguide.com/slideview/MHS-248-jejunum/14-slide-1.html) and the [anatomy of villi](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines). The projection count is a rendering choice. The deeper section is representative.
- Test an actual ray hit before and during contraction, two different selections, opening and returning, reloading and selecting by name on desktop and phone layouts.

### 19 December · Trace gastric juice to the meal · [PR 193](https://github.com/vulbsti/BioSim/pull/193)

- Registered enlarged pit mouths and a changing translucent film on the moving stomach wall. Each trace meets the surface of the current meal or drink before spreading. With no contents the lining can still be wet. The picture makes a route visible. Acidity and secretion volume cannot be read from its color.
- Checked the common endpoint at different fill levels, empty lumen, rewind, direct taps on juice, lining and meal, the return from a gland, and a saved view. See the [tour](TOURS.md#mouth-and-stomach) and [scope of the illustration](PHYSIOLOGY_MODEL.md#following-the-same-meal).

### 19 December · In-place selection across the body · [PR 192](https://github.com/vulbsti/BioSim/pull/192)

- Reused the same named parts on the main body and inside organs. Added explicit frames for the abdomen, head, neck and thymus. Named liver, pancreas, kidney, bowel, brain, thyroid, parathyroid, adrenal and thymus selections retain their surrounding tissue. The approximations on the original regional boundaries still apply.
- Checked real picks across the liver, bowel, pancreas, renal vessels, thyroid and brain at 1366 and 360 px. The test follows selected parts into their organ, preserves the cut and meal time and reopens a saved head view.

### 19 December · Both pumps in the chest · [PR 191](https://github.com/vulbsti/BioSim/pull/191)

- A single chest framing now covers selectable moving exterior regions, four chamber volumes, inflow and outflow vessels, lungs, lobes, and airways. Enter a selected vessel and open the section at the receiving atrium or outlet valve. The exterior and blood-space atlases differ at their ends. The branch display shows combined flow for a route.
- The heart and breath sliders are separate replays at the current body instant. Switching between the organs preserves the camera. A selected route, beat and pose can be shared. Verify exact in-session poses and allow for URL direction rounding after a reload.

### 19 December · A moving heart section in Body · [PR 190](https://github.com/vulbsti/BioSim/pull/190)

- Shared the original Pulse chamber geometry and clipped surface picking with Body. Reused the decoded atlas without translating the exterior in place. The beat controls show the selected chamber volume or valve state and pressure difference.
- Added touch and mouse checks for both ventricles, inflow valves, left atrium and muscle wall. The [walkthrough](TOURS.md#heart-and-blood-vessels) and [model limits](PHYSIOLOGY_MODEL.md#inside-one-heartbeat) explain the two clocks.

### 19 December · Follow one breath from a lobe · [PR 189](https://github.com/vulbsti/BioSim/pull/189)

- The five lobes, windpipe and main bronchi are directly inspectable on the full body. Selecting a branch keeps the body in place. Framing the chest is separate. The selected lobe points to its own set of segmental trees. A tap between branches on a lobe returns to the corresponding group.
- Reuse air direction, lung and diaphragm motion and the end-expiratory reference. Keep the volume for both lungs. No measured segment flow is assigned. Preserve the slowed breath and framed view in a link.
- Inspect right and left lobe picks by mouse and touch, individual branch hits, the direction change and the return through **Enter lungs**, **Show lobe** and **Step back** at 1366 and 360 px.

### 19 December · A fibre supplied by blood · [PR 188](https://github.com/vulbsti/BioSim/pull/188)

- Keep the selected muscle on the way into representative tissue. Open the capillary window, follow a release, rewind, switch the experiment moment and keep the local phase. The initial body frame is relaxed. The amount released in early recovery remains visible.
- Cut back the mitochondria to reveal folds. Wrap the superficial myofibrils in a selectable network of calcium stores next to transverse tubes. Keep blood, membrane and fibre attached during illustrative shortening. The markings indicate portions of oxygen. See [assumptions and anatomy](PHYSIOLOGY_MODEL.md#oxygen-crossing-into-a-fibre).
- Check inlet and outlet balance, cell motion, transfer to the central fold, reticulum selection, link restoration and return. Inspect the rendered crossing with room for all the controls at 320, 360, 414 and 1366 px.

### 19 December · Exercise visible from outside · [PR 187](https://github.com/vulbsti/BioSim/pull/187)

- The arms and legs now show the tissue receiving blood at the same time as its supply and return. Effort, the starting state and early recovery share a scale. Keep the walking recording, blood split and oxygen route available.
- A thigh or arm can be selected directly. Keep the selected atlas entry through close-up and return. The searchable native menu also reaches the deep structures. The latest implementation keeps the selector above the feet on small screens.
- Compare the model reading with the same patch of rendered muscle before and during effort. Check both sides by pointer or touch, the calf by name, stable framing and the oxygen route at desktop and phone widths. See [the physiological limits](PHYSIOLOGY_MODEL.md#exercise-on-the-whole-body).

### 19 December · Open the small intestine in place · [PR 186](https://github.com/vulbsti/BioSim/pull/186)

- The atlas surface bounds a volume, with inferred partitions where its neighboring coils touch. The moving mixture, folds and water pockets are illustrations. Wall opening is independent of the clock and saved separately from the stomach cut. Activity, selected regions and Close-up use the same cavity.
- Compare the content with the rate entering and the rate crossing the lining. The difference explains the change over the last interval. These are whole-organ values. See the [balance and references](PHYSIOLOGY_MODEL.md#following-the-same-meal).
- Checked the first and later frames, a mixed meal, water, a rotated view, changes of nutrient, and selection of a section. The first opening builds a texture once. Fine partitions and local timing are inferred from a smoothed surface. The display does not track individual bites through specific bends.

### 19 December · Trace uptake back to the bowel · [PR 185](https://github.com/vulbsti/BioSim/pull/185)

- Veins and lymph collectors reach the jejunum and ileum. Pick a branch or either name. The same region stays selected across changes of nutrient. The corresponding vessel in a representative villus opens on request. The route retains its pose and experiment time.
- The [model notes](PHYSIOLOGY_MODEL.md#following-the-same-meal) explain the source of the large vessels and the limits of the illustrations. The tests check actual attachment to both bowel meshes and the superior mesenteric centerline, fading, the projected hit, link, return, and a different route for fat. Reviewed rotated and magnified views and refreshed the duct preview.

### 19 December · Portal blood and intestinal lymph · [PR 184](https://github.com/vulbsti/BioSim/pull/184)

- [One mixed meal](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120). The three buttons now change the body as well as the inventory. Gold and peach follow the glucose and amino acid labels on the available portal walls. Pale branches follow long-chain meal fat into lymph. Select the vessel or its name, then enter the liver branches or the duct. The clock, nutrient and camera return together. Switching between Digestion and Full body preserves the nutrient.
- [Reading definitions](PHYSIOLOGY_MODEL.md#following-the-same-meal). The blood view uses the existing model's marked amounts. The whole-body veins follow available centerlines. They are sparse near the gut. The enlarged duct reuses the illustrated anatomy of the close-up. Transport speed and regional shares are unknown.

### 19 December · A window in the stomach · [PR 183](https://github.com/vulbsti/BioSim/pull/183)

- [Select the stomach in place](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&scope=body). The same wall appears around changing contents, with neighboring organs still in context. The body view, Stomach Activity and its still links use the same contraction, level and meal breakup state as the larger cutaway. Compare the beginning, minute 24 and two hours, then water. Turn the body and check the far wall. Use **Enter stomach** to open the separate detailed section, then **Back to body**.
- [The atlas surface](../app/body/stomachVolume.ts) supplies the cavity. The [lining and mixed contents](../app/body/mealInterior.ts) are illustrations. Mass controls the visible fill and the mixing model controls breakup. The app has no measured volume, local currents or individual food positions. The [MRI reference](https://pmc.ncbi.nlm.nih.gov/articles/PMC8539055/) informed the appearance. The registered outlet still joins a separately fitted section.

[Earlier work through PR 182](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
