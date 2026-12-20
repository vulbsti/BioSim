# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 20 December 2026

**Current work.** [Look inside a mixed meal](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48) · [PR 359](https://github.com/vulbsti/BioSim/pull/359). The entry controls show stomach contents and an intestinal crossing. A deployment without the stills can render the two shortcuts locally, including the reference filter in the Water experiment.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Reduce the wait for the first usable body. A first visit to the Meal overview showed a long pause at shader setup and a second cost preparing atlas surfaces. Compare the same view before and after with the same browser, visual quality and inputs.

**Verification so far.** The complete Body, Pulse and oxygen browser walkthroughs passed on the PR 343 build, including the oxygen journey at 1366 and 390 pixels and the fallback without WebGL. At PR 251 the anatomy and physiology suites passed 40 and 18 checks respectively. At PR 340 all 141 gallery previews, 36 path illustrations, two Water previews and three local reference previews decoded. At PR 272 each guided path was also checked at 340 pixels. At PR 359 all 326 Body checks passed. At PR 330 the Pulse browser walkthrough and 15 Pulse checks passed. The complete Body walkthrough passed at PR 297 with the revised valve taps. The Pulse walkthrough, 14 Pulse unit checks and the oxygen journey passed at PR 302. The combined Body, Pulse and oxygen walkthroughs passed at PR 304 after the mobile lung fix. Desktop and phone scenarios exercised the moving swallow, selection in place, delayed transit, saved links and return. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** now hold meal composition and time constant across both series. A common scale shows arterial insulin and the modeled response. The same illuminated branches grow from five fixed sites. The replay follows the vessel walls with phase-matched heart and lung windows. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. The current illustration condenses the chemistry between entry and storage. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now carries the organs through one recorded example stride with a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin supports patch selection and downhill runoff on the exterior mesh. The heat overview filters vapor and runoff separately. |
| Can someone investigate an observation without drawing unsupported anatomy? | The Inputs panel connects six questions to observations, estimates, missing data, scan findings and examples. The paired meal record can be compared against both glucose trajectories. Apply here keeps the current organ and time. | Forearm collections and a venous recording now show local missing data. Blood samples now change visibly when hemoglobin is supplied. Test whether the difference between pressure, saturation and content is clear. Keep the analyser outside this product. |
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
| Whole body · in-place named parts with translucent neighbors and an organ menu with directions to offscreen regions, selectable label endpoints during organ inspection, expanded inspection and return, regional framing, 22 regions including 83 sites on the face and throat with grouped choices and links to working examples, 18 searchable locations, a regional atlas in tissue views, 34 browsable areas, organ and site shortcuts, shared atlas texture, one or two illustrated entrances per selected organ, plus two visible shortcuts per experiment including a live choice of nutrient at the lining and twenty-three featured examples in Explore, a six-question input explorer with one timed fictional meal record, reversible examples from seven regions, direct experiment switching on phones, adaptive entry and replay controls, resumable Paths with illustrated stops across four experiments, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · an adjustable held stride with knee angle and working close-ups during Exercise, flow shading over the limbs and 461 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals visible on the held atlas and in the comparison, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement with cheek and muscle attachments, grinding, saliva, starch cleavage, tongue collection, a shared moving bite from the teeth onto the stomach lining or a separate sip with a moving inside view, repeated mouthfuls entering a filling cutaway and a matching inside view of each landing, a moving viewpoint from the esophagus down to the pool, visible glints of gastric juice following the same folds, shared groups of chewed pieces at and beneath the moving surface, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus, lower sphincter section, reflux and clearance, seekable pH samples and a spread view of the draining film with an independent local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, the outlet and receiving bend working together in place, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, individual mouthfuls selectable from arrival to separation, an optional moving camera, a descent beneath the same meal with selectable returning food and a flake carried through to the first bend, approach to pylorus, mixed food, paired gland and pit views with juice meeting the meal, a section through both glands with a view down the opening, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, an inspectable bite shedding flakes, ten selectable protein samples with paired pH views, a pepsin fold with a seekable cut and the share of remaining protein in shorter chains, water, mixing and emptying | Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place with matched venous and lymph branches, a shared cut through the coils with mixing and separate pockets of water, fitted first bend, opening pylorus, contrasting trajectories for a coarse piece and a small flake, a seekable food or water pulse with section and inside views, papilla, duct entry and individually opening duodenal villi with selectable cells and vessels and a crossing at the chosen projection, cutaway, travel along moving folds, a view across the contact surface and a selectable villus with a moving base, absorptive and goblet cells, both flows and a moving view from the pool through a specific absorptive cell to blood or lymph, fat dispersal and cleavage, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · fitted cutaway through the atlas with six selectable stretches, a travelling view along the sample with a locator, selected folds, receding fluid and fibre, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | The inlet and local wall motion are approximate. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes with nine attached groups, separate blood and bile routes, in-place liver cutaway with 67 named branches and route-specific readings, lobule and portal triads, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, a magnified and pickable curved section in the body, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion from 18 selectable beta cells, one release through a deforming fusion pore into blood, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, a nine-stop replay from pancreatic veins through the lungs to muscle, arterial insulin, receptor binding, muscle GLUT4 delivery and branching storage of meal sugar, tagged liver storage | Check outlet visibility across viewing angles, enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · 41 selectable chest wall structures and six intercostal sheets on the same breath as the diaphragm, nasal entry and travel inside through the moving vocal folds to two selectable main bronchi and travel along 20 named routes from the fork, frontal entry from direct links, a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, a continuous fork with two selectable outlets, 48 selectable mouths with a view from each entrance and along the passage, a one-beat view with selectable pulmonary trunk, paired artery groups, four vein trees and lung flow including the left lingula, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation | Review vessel ends and airway wall scale. The reconstructed branches lead to a shared small-airway example that skips intervening generations. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · flow and surface selection in place, a shared Body and Pulse section with a cut through the attached great vessels and direct selection, four simultaneous volume callouts in Body and six directions from inside the four chambers, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, five selectable papillary heads with branching cords and highlighted leaflet attachments, ventricular ridges, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split, a shared sample stream from the ventricle into both arteries and three moving cusps, upper and lower systemic inlets inside the right atrium, two coronary mouths and their relation to the moving aortic valve, four selected bends with an adjustable straight example and a supply comparison in beating muscle | The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. From inside both ventricles the working outlet opens onto the adjacent artery. Other side reverses the view. The opened aorta continues through a three-branch arch and into the thoracic descent. Enlarged red cells now cross the four valves in all six chamber views. Both coronary origins connect to the exterior with four named arterial trunks, shared timing, an opening curved wall at each selected branch, a moving fork and a slow beat. Complete small-vessel connections. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids, systemic flow to the thighs and back, a calf-to-atrium return route during walking, hepatic vein and vena cava return into the beating right heart, an opening aorta with a reverse view through the valve and a continuous passage past three directly selectable outlets, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, equal-volume comparison with selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall, a trip through any named branch and a local what-if with a matched red cell in the muscle it supplies, section, lumen, matching muscle beds with seekable red cells, reference and scan sections in Body and an adjustable coronary example in Pulse | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · renal arteries and veins with the abdominal aorta, return to the right atrium, side-specific HRA sections linked to the body with a filtration balance, 21 selectable pyramids, 20 minor cups and seven major ones, an HRA glomerulus with two moving blood currents, 15 selectable podocytes, nearby vessel regions and a draining cup, a representative capillary with a perforated lining, basement mesh and podocyte feet, a sliding cut from the same cup through the nephron with selectable tubule segments and nearby vessels, glucose and sodium crossing the brush border in the first coil, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, selectable ureters with wall motion, a ride along each side to its own inlet, rising bladder dome and stretching folds, two attached openings with a local replay timed to the ureter waves, an illustrated cut in the body with a storage and release balance, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | The Water overview shows the gut veins and renal vessels alongside the urine pathway. Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · whole-body atlas of selected nerve paths with a toe-to-cortex signal and an opening tibial nerve down to one myelinated fibre and local channels, 42 brain surface selections with atlas volumes and 18 cerebral artery groups with pulsed oxygen delivery, opening capillary with a blood–brain barrier, GLUT1 transport, endfeet and a pericyte, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration, a nasal cutaway with exhaled aroma and independent tongue sensing, an opening taste bud with a shared ATP comparison through the right chorda tympani and facial nerve to a medullary relay and an olfactory section from cilia through the cribriform plate to a right bulb cutaway with nerve bundles, a representative glomerulus, a synaptic vesicle and receiving branch, a mitral cell and tract | The selected carotid and vertebral routes now reach the cerebral views from the arch. Review the inner ears and illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
| Glands and lymphatic organs · reference surfaces, context and isolation for thyroid, parathyroids, adrenals, pituitary, pineal, spleen and thymus, section through the hypothalamus and pituitary, release and circulation of ADH, separately selectable thyroid lobes and isthmus, a follicle with a capillary bed, uptake and cleavage of thyroglobulin in one cell, carrier-mediated T4 exit and an eight-week TSH feedback comparison in the head and neck, with a short portal bed and anterior pituitary cells, four opening parathyroid glands, chief-cell release, blood PTH and delayed calcium conservation, a day of retinal illumination with a sympathetic pathway to pineal melatonin release and a section through the nerve endings, pinealocytes and blood, separate sections through the two adrenal glands with adrenaline, aldosterone and cortisol, nerve stimulation and secretion from a chromaffin cell, moving splenic section, red cell passage, clearance, iron export, an opened breastbone, red cell formation, iron incorporation into heme and entry into blood, a section with three T cell histories in either thymic lobe and a lymph node with two exits linked to regional and central vessels, one contracting collector with paired valves and a leak comparison | Review downstream branches and the effects of external compression. | Separate local appearance from supported functional observations. Demonstrate one downstream consequence at a time. |
| Pelvis · 47 aligned Human Reference Atlas surfaces, 18 inspectable groups, four viewpoints, an arterial pulse cue and separate paired ovarian and uterine sections with an LH comparison | Keep this female reference separate from the existing BodyParts3D anatomy with prostate and testes. The prostate and proximal urethra now have an outlet replay. Check the pelvic floor, reproductive glands and partial vessel paths. | Follow a cycle from follicle to lining. Show a change at the outlet alter flow and residual volume. Keep examples and measured findings separate. |
| Remaining systems · incomplete or unverified | Audit age and sex variation and missing reference anatomy. Taste reaches a first relay in the medulla. Smell reaches the tract. Higher sensory integration remains open. Record missing anatomy, model and measurement coverage separately. | Define an observable process and destination for each before enabling it. Keep representative anatomy and population assumptions explicit. |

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

### 20 December · A useful entry without the gallery · [PR 359](https://github.com/vulbsti/BioSim/pull/359)

- Render only missing supported shortcuts in a temporary worker. Keep the existing prepared images first and retain the working buttons if offscreen graphics are unavailable. Load the kidney filter reference on demand before drawing the nephron.
- In a build without prepared images, all four experiment pairs and the insulin pair rendered and held their positions. Rechecked Sugar uptake and Kidney tubule at 24 and 60 minutes. Startup timings varied with server load. A separate profile found a roughly four-second first-draw task on a cold Meal view.

### 20 December · Hold one arrival · [PR 358](https://github.com/vulbsti/BioSim/pull/358)

- Added direct controls to the close view of both inlets. Scrubbing preserves the selected part. A side button moves an inlet selection to the matching side. The replay gives way to a wall-opening action or low-volume information when the stream cannot be seen.
- Tested both arrivals, local play and pause, a cut, an empty frame, restoration of the held phase and the return to the organ on phone and desktop. The experiment stayed at 60 minutes during local playback.
- Reviewing the four entry screens revealed two identical digestive icons in a development build without the complete gallery. The production gallery already includes two distinct images.

### 20 December · From a travelling wave to a local stream · [PR 357](https://github.com/vulbsti/BioSim/pull/357)

- Matched the in-body and open bladder illustrations to the registered ureters' clock. The ripples start from the two real positions in the folding illustration. The stream broadens and fades. The fluid color follows approximate depth, with no air gap.
- At 60 minutes the right and left arrivals showed different streams in the same frame. Held phase during selection, a round trip and saved links on desktop and phone. Verified that a stopped source or empty bladder removes the plume. The timing is illustrative.
- The longer browser replay read an old cell selection between a React update and the following WebGL frame. Wait for the requested goblet cell on the canvas. Rechecked the pick, link and return.

### 20 December · See what remains after emptying · [PR 356](https://github.com/vulbsti/BioSim/pull/356)

- Added a selectable bladder cut to the body, with a visible split of all urine made into stored and released amounts. The event comes from the existing model. A weak squeeze or a full emptying changes the drawing and the timeline together. Body navigation preserves the event.
- At minute 60 of the 600 mL fictional drink, the weak example left 115.8 mL and released 188.9 mL. Rewinding one step removed the release. Full emptying and advancing to minute 100 showed 115.7 mL of new urine. Verified undo, an inlet visit, slider position and the camera on both screen sizes.

### 20 December · A kidney stays on its side · [PR 355](https://github.com/vulbsti/BioSim/pull/355)

- Kept the source kidney in the body while the independent HRA section shows the selected side. The ring points to a papilla. Changing sides clears the old pyramid. One side has ten choices, the other eleven.
- Compared three times in Water. The two colored portions show fluid returned to blood and urine produced each minute by both kidneys. Scrubbing preserves the section. Tapping the right pyramid and choosing a left pyramid each reached the matching inlet. An unlocated example still leads to the pair.
- Replayed the earlier right kidney route through the held ureter wave and back. Verified the closed surface, the 79% cut, same camera and experiment time on phone and desktop.

### 20 December · Trace a liver branch from the abdomen · [PR 354](https://github.com/vulbsti/BioSim/pull/354)

- Selected one of 67 named vessels and ducts in the body, in the magnifier and from the same branch groups as the full liver. The amber overlay shows broad reference regions. A circle sits on the selected mesh, even on curved branches.
- A tap at a crossing can hit a neighboring vessel. Checked a visible stretch of the left portal vein on phone and desktop, then verified an artery, an outflow vein and a bile duct by number. Verified the target, 78% cut and same camera after each visit. The lobule is illustrative.
- Matched the pancreas and liver readings to the selected route. Bile release covers gallbladder storage. We have no rate for an individual branch.

### 20 December · Pick inside a pancreas in place · [PR 353](https://github.com/vulbsti/BioSim/pull/353)

- The first phone check left the gland about 45 pixels wide. Added a live magnifier that uses its own camera for taps and the same section for geometry, lighting and feedback. The selection also works by name. A ring identifies the selected illustrative cluster.
- Opened the section from the tail, tapped Islet 12 and followed it into tissue. Changed a cut at 82% to 58% in close-up and checked that the original cut, target, camera and meal time came back. Reopened a saved link, followed the main duct and closed back to the tail on both screens. The model still estimates release across the gland.

### 20 December · Find a working gland from the first visit · [PR 352](https://github.com/vulbsti/BioSim/pull/352)

- Made **One gland** accessible at any height inside the cavity. The numbered pit belongs to the separate illustrated fold. Visiting a particular pit first still takes precedence.
- Kept the choice of acidity, carbohydrate amount, experiment time and contraction phase when adding 24 g of protein and 18 g of fat. A meal with no protein never offers a sample until the food changes.
- Replayed both returns from a cavity depth of 73 on a phone layout and desktop. Checked camera, phase and time after the round trip.

### 20 December · Protein above the lining · [PR 351](https://github.com/vulbsti/BioSim/pull/351)

- **Food level** shows ten samples. The share split depends on the modeled contents. Secretion phase only moves them. The pH 4 comparison magnifies the same sample in both runs. The pH 2 lens uses the paired model at the same instant. See [the assumption and limits](PHYSIOLOGY_MODEL.md).
- At 24 minutes, Sample 5 is split at pH 2 and joined at pH 4. Sample 10 is split in both. Checked the reference at zero, matched geometry and retention of the same units after cleavage. Desktop and touch tests tapped the fifth sample directly and covered a round trip through the enzyme, selection by number and link restoration.

### 20 December · Through the pit opening · [PR 350](https://github.com/vulbsti/BioSim/pull/350)

- A sloping cut removes the near surface of the gland first and reaches the deeper cells later. Both halves of the film wrap the aperture. **Over pit** changes the eye only. The clock values shared by the stomach and intestine load independently of their meshes.
- Tested picking at the upper channel, fork and base as the section opens and closes. Checked matched partial and full sections, acid cell return, target and viewing direction and links on desktop and narrow touch. The two branches are illustrative. The cross-section does not represent measured tissue dimensions.

### 20 December · From the gland to its fold · [PR 349](https://github.com/vulbsti/BioSim/pull/349)

- A section through an illustrative gland and a window into the moving stomach now share one selected pit and one phase. The eye stays inside the cavity. A lower water surface widens the field of view. The enlarged fluid crest and color cues explain a route. They do not measure local secretion.
- Checked all fourteen pits at three phases with a meal and water. Looked at films on opposite walls. Verified the camera during cell selection, the phase and selection through the circular return, the earlier fold controls and a shared link.

### 20 December · A crossing at the chosen tip · [PR 348](https://github.com/vulbsti/BioSim/pull/348)

- The wall section now supports **Follow uptake**. The same cell opens to glucose, amino acids, fat or water when uptake is present. The visible patch is illustrative even when the selected villus sits above the moving pool. The camera follows the material through the lining, then into a capillary or the central lacteal. Neighboring contents fade during tracking.
- The local replay and the held portion have independent positions. The returning slider reads its saved value from the first frame. Checked the same cell center and the divergence of the routes, material changes in place, a round trip via lymph, return to a partial cut, the original portion phase and a direct water link. Whole-intestine outputs determine availability. No local rate is inferred.

### 20 December · Open the selected projection · [PR 347](https://github.com/vulbsti/BioSim/pull/347)

- The visible neighborhood and cutaway use the selected projection's root and axes from the fitted bend. The enlarged section reuses the illustrated cells, wall and vessels of the longer passage. The cut here is independent of the duodenum cut. Blood cells can circulate while the surrounding food stays at its selected phase. The pale lymph contents depend on modeled fat uptake.
- Checked the registration, movement and occlusion of the vessels behind the intact surface. Desktop and touch-width browsers switched tips by name, opened the selection, tapped both vessels and lining, restored a saved cut and returned to the previous camera. The same screen fraction can land on a different villus in a narrower field of view. Only the organ has uptake rates.

### 20 December · A villus in the wall · [PR 346](https://github.com/vulbsti/BioSim/pull/346)

- The selected projection keeps its root, tilt, taper and position. Finer curvature and shading on that tip separate it from the others. Keep the folded far wall solid and quiet the neighboring tips. Preserve a visible pool with suspended food for the mixed meal and clearer fluid for water.
- Checked a direct tap, selection by name, the same camera and portion after the two existing returns, and held views of both meals and water. Individual villi are illustrated. No measurement is assigned to a particular tip.

### 20 December · Inspect the intercostal layers · [PR 345](https://github.com/vulbsti/BioSim/pull/345)

- The chest wall opens into three paired layers of atlas muscle. Compare the external sheet with the deeper bundles. Tap either side and keep the same breath, tissue position and camera.
- Checked both sides using direct selection, the six named choices and the separate **Ribs** and **Branches** views. The visible grain shows approximate fibre directions. Color marks the active selection.

### 20 December · Take a breath through the chest wall · [PR 344](https://github.com/vulbsti/BioSim/pull/344)

- The rib cage, sternum, skin and chest musculature now share the breath used by the lungs. **Ribs** makes 41 structures inspectable including the cartilage. [Movement and clearance](PHYSIOLOGY_MODEL.md#chest-wall-motion) are illustrations. Some lower cartilage connections remain absent.
- Desktop and touch checks selected two ribs, a strip of cartilage and the lung between ribs. Compared six poses across two breath positions. Checked entry to the diaphragm, return from the mobile detail, shared breath and stride, and the airway handoff.

### 20 December · See the example signal on a working muscle · [PR 343](https://github.com/vulbsti/BioSim/pull/343)

- Added an amber signal and a small trace to the four recorded muscles and their marked mirrors. Jump to either extreme and carry the same instant into **Walk**. The four-site comparison and selected surface use the same reference recordings and per-channel scales. [Methods and data](PHYSIOLOGY_MODEL.md) explain the limits.
- Checked the right thigh, calf, opposite side and an adjacent unmeasured muscle. Compared the peak and low positions. Entered the four-signal comparison and returned to the held close-up on desktop and phone.

### 20 December · Move the selected muscle · [PR 342](https://github.com/vulbsti/BioSim/pull/342)

- A held step has a separate stride control. It reports the foot phase and knee bend from the illustrated leg. Its moving time and camera survive a shared link. Standing, the experiment clock and exercise effort have distinct controls.
- A moving hand or foot can leave the volume used to decide whether its resting mesh is visible. Checked the hand, foot, calf, shin and thigh in two positions, then kept the selected copy visible through the full motion. Checked narrow screens with and without the history arrows.

### 20 December · Keep the bent knee through inspection · [PR 341](https://github.com/vulbsti/BioSim/pull/341)

- Selecting a thigh in motion already stopped that step. Entering the muscle layer and enlarging it used to restore the standing mesh. The selected mesh now uses its own atlas joint weights through refinement, with the bones, neighbouring muscle and camera fitted to the same pose.
- Compared the moving atlas to the refined muscle at two points in the cycle. Rotated the local view, checked a shared link, toggled standing and returned to the same step and camera on desktop and phone. This remains a 4 km/h illustration. It cannot tell us how an individual walks.

### 20 December · A shorter route from the body to the meal · [PR 340](https://github.com/vulbsti/BioSim/pull/340)

- Added a way down from the pool, plus an illustrated stop in Explore. The local choice follows the current dose, contraction and previous camera.
- Tested the direct button, local and sample navigation, and return at 320 and 1366 pixels. All 182 gallery images decoded, including 141 illustrated activities.

### 20 December · Carry a flake into the first bend · [PR 339](https://github.com/vulbsti/BioSim/pull/339)

- The flake belongs to the same moving portion in both scenes. Keep its shape and turn, the selected identity, gastric phase and crossing at the ring. The second camera follows the fitted bend. The translucent ring, wall and duct outlets stay visible on the ride.
- Direct tap, transfer, scrub to the ducts and back, and the case before any food crosses were exercised in the browser. Checked positions against the existing outflow pulse.

### 20 December · Beneath the meal · [PR 338](https://github.com/vulbsti/BioSim/pull/338)

- Lower the viewpoint through the moving pool. The same wall contracts above and beneath the surface. The coarse piece recirculates among the small flakes. The frame sets food remaining, breakdown and outflow. Individual pieces and visibility are illustrative.
- Checked surface crossing and direct selection on the production build. Tested nine moments at 24 minutes into a mixed meal, retained the selection across a view link and verified the camera on return. A fold can obscure a piece, especially late in a meal. Use its name to make the folds translucent.
- Split the later browser scenarios into a function after TypeScript reached its control flow analysis limit. The tests still use the same page, assertions and order.

### 20 December · Tall views for small screens · [PR 337](https://github.com/vulbsti/BioSim/pull/337)

- Expand anatomy moves the top navigation aside until the panels return. At 360 × 800, expanded exercise has 560 pixels of canvas height, up from 234. Checked 10 views at 320, 360 and 744 pixels including all four experiments, the airway, the heart and the stomach.
- Exercised heart selection, details, transfer to the lungs, entry and return at the same experiment time on the production build. The full Body and Pulse walkthroughs also passed on the PR 332 build.

### 20 December · Expanded desktop anatomy · [PR 336](https://github.com/vulbsti/BioSim/pull/336)

- The desktop stage makes room for whole-body labels, structure choices and the local explanation. The graph remains available. The chamber picker and pressure dial keep their own row.
- At 1366 × 768 the expanded synapse gained 188 pixels of canvas height (384 → 572) and the stomach cavity gained 175 (345 → 520). Checked layout at 1120 × 640 too. The browser exercise changes the heart structure, beat and viewing side, then inspects a receptor and restores the panels.

### 20 December · Find the working senses · [PR 335](https://github.com/vulbsti/BioSim/pull/335)

- Four more destinations bring the gallery to 140 examples. Area filtering, local menus, search and the expanded anatomy picker use the current location. The existing four-stop Flavor journey remains available.
- Opening a path from the current taste bud preserves its local ATP comparison. A 60 g mixed meal stayed at 37½ minutes across changes of location. Verified seven local choices and the pinched breath through to the synapse at 1366 and 360 pixels. All 181 prepared images decoded on the served build.

### 20 December · Taste and the brainstem · [PR 334](https://github.com/vulbsti/BioSim/pull/334)

- A right-side section through the jaw, tongue, temporal bone and brainstem follows the taste fibers in three registered nerves. The skin and ear outline preserve orientation. A closer view shows the turn at the middle ear. The joins to the tongue, facial nerve and first relay are illustrative.
- Tested the six consecutive segments, the active and quiet replay, independent nose and ATP controls, the selected taste-bud ending on return and a saved view at the ear. A visual comparison caught the missing connection between the two ATP controls.

### 20 December · Open a synaptic vesicle · [PR 333](https://github.com/vulbsti/BioSim/pull/333)

- From one glomerulus, enter a section through the two enlarged tips. Inspect calcium entry, the opening vesicle, glutamate in the gap, binding and a separate current into the branch. Hold a packet locally or compare the upstream pinched nose.
- Tested all sampled transmitter paths against the opening, checked the response to each perturbation, tapped through the center of a receptor, returned in place and reloaded the selected vesicle at the same phase and depth.

### 20 December · One glomerulus · [PR 332](https://github.com/vulbsti/BioSim/pull/332)

- One explicit step from the bulb reveals a group of incoming sensory fibers and a mitral cell with an outgoing axon. The slider clears neighboring cells to expose the branching and paired contacts.
- A slowed replay carries the same pinched or open breath through the two cells. Tested a direct tap on an ending, switching targets, changing opening depth, restoring the parent and loading a link at the same phase. The separate stomach explorer check now requires both reflux entries.

### 20 December · Smell beyond the lining · [PR 331](https://github.com/vulbsti/BioSim/pull/331)

- From the same smell cell cross the cribriform plate. Six atlas bundles sit inside a cutaway with holes calculated from their contours. Open the outer bulb, select the clusters or follow the output down the tract. Return to the same cell, angle and replay. The finer anatomy, active subset and time course are illustrations.
- Compared the breath with its pinched counterpart. Checked all sites and holes, a direct tap on the closed bulb, a saved open view and return through the lining. The complete browser run on PR 329 caught a stale gallery size. Verified the twelve stomach entries, added the new esophagus destination to that check and started a new full run on the PR 330 viewer.

### 20 December · Where in the passage? · [PR 330](https://github.com/vulbsti/BioSim/pull/330)

- The straight section now uses the cell shapes and lining from the bent artery. Move from inlet through the narrowest point to the far side. The camera follows the displaced fluid center and the downstream wall continues into haze. Position, diameter loss and selected layer can share a link.
- The speed ratio at the current position compares mean speeds at the same flow. Gap readings stay fixed while moving. A 60% diameter loss leaves 16% of the area, so the mean speed there is 6.25 times the inlet speed even though modeled delivery can fall. Tracers are enlarged and sparse. This model does not solve turbulence or predict patient flow.
- Checked camera clearance through 101 positions from 0% to 80% loss, a saved inside view, switching layers and comparing the fully open vessel at the same site.

### 20 December · Follow a branch across viewers · [PR 329](https://github.com/vulbsti/BioSim/pull/329)

- **Vary narrowing** carries the named branch example, open or narrowed, into a straight section in Pulse. Keep the beat, body time and framing for the return trip. Separate the local choice from an LDL value or a scan of an unspecified site. A saved Pulse adjustment takes precedence in that section and leaves the originating Body experiment intact.
- Checked all four branch identities and their muscle samples. The right coronary example at eight minutes retains 16% area and meets 64% of modeled demand. Change the diameter loss to 47%, reload Pulse and see 28.1% area. **Body** restores the original 60% example and camera. The open control stays open even with the separate scan selected.

### 20 December · Experiments on a phone · [PR 328](https://github.com/vulbsti/BioSim/pull/328)

- Show all four starts next to the guided action. Use the active button for the existing settings and leave the selection, history and replay controls in their usual place when investigating a part.
- Checked the two picture entrances, all four switches and guided action at 320 × 640, 360 × 800 and 390 × 825. Select the stomach on the smallest view, verify its frame stays fixed, switch through all four cases, then open and close settings. Touch was emulated.

### 20 December · Finding the new interiors · [PR 327](https://github.com/vulbsti/BioSim/pull/327)

- Added coronary travel, its downstream muscle and the lower esophageal lining to Explore. Three reference pictures for local navigation keep the standalone examples’ fictional findings separate. Preserve a selected branch, an explicit what-if or a symptom-only replay across a local jump.
- Comparing the actual pictures revealed a white preview of the pulmonary fork. An initial frame was being shown before the first heartbeat calculation. Wait for that result before placing the camera and reporting readiness. Retested with the worker held back and regenerated the affected heart previews.

### 20 December · The same wall through a clearing wave · [PR 326](https://github.com/vulbsti/BioSim/pull/326)

- **Wall detail** spreads the back wall of the tube. Select the folds, residual liquid, swallow or a separate break in the endoscopy example. The section and strip share the fold profile, finding and flow timing. The two reveal controls retain independent settings.
- Checked the intersected material before the rise, under the front, after drainage and during the wash. Checked the endoscopy switch, direct selection, retained pose, gap at 34 seconds and link back to the inlet on desktop and phone.

### 20 December · From an observation into a replay · [PR 325](https://github.com/vulbsti/BioSim/pull/325)

- Open a symptom, a fictional probe trace or the same recording plus a separate surface finding. Tap or step through the observations and inspect that instant. Measurements, interpolation and a missing sample stay separate. Preserve meal and water clocks. From another experiment, open an explicit meal example.
- Compared a touch and a mouse click, a keyboard step, the gap at 34 seconds, time held on a change of evidence and return to the original stomach entry. The full Body, Pulse and oxygen walkthroughs passed at PR 319.

### 20 December · From the selected branch into muscle · [PR 324](https://github.com/vulbsti/BioSim/pull/324)

- Open **To muscle** from either artery view. The illustrative capillary bed keeps that branch, beat and local condition, and compares a marked red cell against the open reference. Follow the small feeder, capillaries, fibres and collecting vessel.
- At rest and effort, checked the cell against its mesh, the dashed position against the open example and the nested return route for all four arteries. On desktop and phone, checked a tap on muscle, same pose, time, switch, saved link and return.

### 20 December · Along the bloodstream · [PR 323](https://github.com/vulbsti/BioSim/pull/323)

- Ride inside any of the four visible branches. The local example, heart phase and return to the wall survive the change of view. The slider moves the eye inside a continuous lining.
- Sampled all eight combinations of branch and wall condition along their curves. Checked the enclosing surface, local selection, saved position, return path and phone layout. The art enlarges cells and surface details.

### 20 December · A local narrowing at the selected bend · [PR 322](https://github.com/vulbsti/BioSim/pull/322)

- Allowed an explicit what-if on each of the four marked arteries. A visible fibrous cap covers a deposit under the lining. The location comes from the visitor. LDL alone and an example scan that omits the site cannot place it.
- Matched the local area, resistance and pulse to the illustrated cell stream. The movement through the throat is faster even when downstream supply is limited. Whole-heart output stays unchanged.
- Checked the shape, extent of selectable geometry, containment and integrated volume on four paths. Verified the same angle across changes, direct plaque taps, restored links, effort versus rest, independent LDL and the Pulse calculation. The 60% exercise example met 64% of modeled demand at 8 minutes and 100% at rest.

### 20 December · Open a branch on the heart · [PR 321](https://github.com/vulbsti/BioSim/pull/321)

- Shared the source centerlines with the surface labels. Each of the four named branches opens around its own station. Expose all three wall layers and the stream, pick them on the model, freeze the local pulse and return to the parent branch. The heart lab remains available.
- Verified all four curved samples at three phases against the lumen, equal cell positions across cut changes, closure of the loop and a blocked sightline through a closed wall. Browser checks cover selection by touch and mouse, saved beat, angle, return and the running clock at 1366 and 350 px. Wall thickness, cell sizes and speeds are illustrative.

### 20 December · Find the living interiors · [PR 320](https://github.com/vulbsti/BioSim/pull/320)

- Added three illustrated destinations and refreshed the nephron, chamber, colon and path pictures. All 133 examples have distinct previews. The installed gallery also includes 36 path images and two separate Water frames.
- The kidney shortcuts follow the experiment. A still in Explore is an example. Following it within the current body preserves the meal, comparison and clock. Switching between a whole colon and the inside from the gallery retains the actual stretch and local transit time.
- Checked the picture bundle, the colon round trip and the difference between a 60 g local meal and the separate 75 g example on phone and desktop.

### 20 December · Timed glucose and insulin results · [PR 319](https://github.com/vulbsti/BioSim/pull/319)

- Added five fictional sample times. The table aligns observed glucose and insulin with the current meal. The plot shows four glucose observations. Seeing an insulin result does not set sensitivity, and neither missing result is filled in.
- Checked mismatched meals including an unsupported dose, exact minute seeking, the comparison, restored link, hiding results and camera continuity at 1366 and 360 px. The matched 75 g example is illustrative. Clinical data ingestion and parameter fitting remain out of scope.

### 20 December · Recover a filtered glucose molecule · [PR 318](https://github.com/vulbsti/BioSim/pull/318)

- **Proximal tubule → Recover glucose** opens the brush border and two carrier illustrations. Follow sodium and glucose as their routes diverge, then select a nearby capillary. The combined filtered load uses the existing glucose and filtration outputs. Its small gold rings change with either input. A local replay never removes meal sugar or predicts excretion.
- Checked the two input directions, direct taps, replay position, a saved close-up and the return to the same coil. The 340-pixel review led to a visible filtered amount and comparison control beside the clock. In the 75 g mixed meal at 60 minutes, changing sensitivity raised the estimated amount entering both kidneys’ tubules from 156.9 to 187.5 mg/min.

### 20 December · Follow blood and filtrate from the same cup · [PR 317](https://github.com/vulbsti/BioSim/pull/317)

- Replaced the six schematic loops in the unfolded nephron with the same reference geometry as the enlarged filter. Both scales use the same pulse, cup and direction of flow. Selecting **Blood** retains the bed. The two outlets lead back to a different selection in the unfolded view.
- Rotated the model in both directions. A seam at the tubule led to a shared rim. Verified all 27 corresponding rim points at five cut positions, the two-way links, framing and cut on desktop and mobile. The unfolded tubule and downstream vessels remain illustrative.

### 20 December · See the two blood currents · [PR 316](https://github.com/vulbsti/BioSim/pull/316)

- The last part of the cut opens both real vessel walls. In the close-up, check which way each stream travels by selecting the vessel itself. Shallow liquid layers and red cells follow fitted sections. These separate illustrative paths do not track an individual red cell through the bed.
- Sampled cell centres against each wall in four directions and checked opposite travel. Tested direct selection, moving and frozen frames, closing both windows, reopening, a saved close-up and the return on desktop and mobile.

### 20 December · Choose a cell on a kidney filter · [PR 315](https://github.com/vulbsti/BioSim/pull/315)

- **One nephron → Glomerulus** opens the HRA filter, including both arterioles, capillaries and 15 podocytes. The surrounding cup, the film draining toward the tubule and the pulse are illustrations. Numbers belong to this one atlas. Selection by proximity cannot identify a separate channel or a local filtration rate.
- Checked the cut with a ray, all 15 pairs and nested returns. Verified direct picks, the magnified wall, saved links and return on desktop and phone layouts. Reduced overlapping translucent surfaces after checking a cell on the far side at 340 pixels.

### 20 December · Along the same colon sample · [PR 314](https://github.com/vulbsti/BioSim/pull/314)

- Ride inside follows the existing fitted path with the same fluid surface and flexible strands as the cutaway. Its slider moves along the sample. The clock controls mean transit. The map shows the sample location and restores the original selection. The extra folds, vessel pattern, fluid depth and motion are illustrations.
- Checked all six stretches and both ends. The screen test touches the material, goes into the microbes view, changes fibre and time, reopens a shared view and returns. Tests also cast rays into the fitted passage around the bends and check that shorter contact leaves more water. Cached geometry and the local clock stay separate from the two-hour meal.

### 20 December · What carries the signal through the chest? · [PR 313](https://github.com/vulbsti/BioSim/pull/313)

- The two windows follow hepatic veins, the two sides of the heart, the pulmonary circulation and muscle. Check the ventricular amount rising and falling, then open a label to inspect the same beat. The windows use stretches of a solved cycle. The sequence compresses transit and skips intervening beats.
- The first preview showed solid red because only the full canvas masked the exposed blood. Both renderers now use that mask. The browser check samples the image and verifies the pose, heartbeat and time across five trips into the anatomy. Checked the layout down to 320 pixels.

### 20 December · From pancreatic release to muscle storage · [PR 312](https://github.com/vulbsti/BioSim/pull/312)

- Play or scrub nine stops at one experiment instant. The light follows signed distances on the actual connected walls. The associated organ, trace, reading and explanation change together. The chest now reads mixed venous and lung blood separately. Branch timing and emphasis are illustrative.
- Compared held frames in the same artery stage and checked ordered positions on real wall vertices. Tested selecting lungs, returning on phone and desktop, a saved position and weaker insulin action. The longer walkthrough found a stale count after the two new stomach views. Verified all 14 entries and added checks for their identities and duplicates. The current replay still uses the pancreas and muscle samples across the chest.

### 20 December · Organ menu and camera · [PR 311](https://github.com/vulbsti/BioSim/pull/311)

- Selecting from the body menu uses the same in-place behavior as the organ label. The menu distinguishes entering another organ while already inside and opening an entire layer. A projected arrow points to an offscreen region. Show brain frames the head deliberately. Step back restores the earlier angle.
- Checked the frame and canvas bounds through five menu choices, head framing, stomach entry and return at minute six. Heart and lung controls clear the meal balance at both viewport sizes. Onscreen means the projected center is within the camera bounds. The arrow does not detect an intervening structure.

### 20 December · Reach working views on a phone · [PR 310](https://github.com/vulbsti/BioSim/pull/310)

- The first two example pictures now include legible labels inside their tap areas. At 360 × 800 the initial meal choices end at pixel 745, up from 843. At 320 × 640 they come before the text and controls. Opening the controls scrolls to the experiments. Hiding them restores the body. The stomach now describes looking around inside.
- Verified label hit targets, switching from Water to Heat, selecting the stomach in place and returning from Mixing at the original meal time. Checked narrow layouts with pictures and with fallback icons. Browser viewports only. The organ menu still uses the older direct jump.

### 20 December · Reach a moving stomach from the body · [PR 309](https://github.com/vulbsti/BioSim/pull/309)

- Open the stomach over its current contents from the Meal overview. From a selected stomach choose the current contents or a replay of earlier arrivals. The wall still opens separately. From inside, Explore distinguishes the cutaway, cavity and arrivals.
- Use an actual sip and water surface in Water previews. The gallery now contains 130 destinations, 36 path pictures and two additional water views. The 168 images decoded on the built page. Checks with different meal and drink doses kept the same amount, time and selection when returning to the body.

### 20 December · The surface carries food · [PR 308](https://github.com/vulbsti/BioSim/pull/308)

- Place the same chewed groups against the moving surface in the cutaway and the cavity. Show the wet edges, shadows and separation of fragments. Keep the remaining groups below the surface on their way toward the outlet. The visible groups illustrate the progression of mixing. Their count and location are not predictions.
- Fix a backdrop that could hide the folds and liquid after picking an item and changing time. Check the same bite from two angles and on two screens, including a return trip to the outlet and a rewind to the same pieces. The mixed-meal slider has two steps per minute. Checked 0, 12, 24 and 120 minutes using the displayed clock.

### 20 December · Watch a bite land · [PR 307](https://github.com/vulbsti/BioSim/pull/307)

- Look up to the inlet or down at a new mouthful joining the same load as the cutaway. The incoming group and its place in the sequence survive a change in view and the start of digestion. The two sliders control the gaze and the replay independently.
- A disturbance spreads from the landing site. Comparing with a drink exposed and fixed an error where water arrivals could also draw chewed pieces. The tint, trajectory and wave are illustrations.
- Check picking the seventh group in flight, persistence of camera, tap target, selected group and time, resuming a saved view, watching water alone and returning to one swallow.

### 20 December · Enter the stomach · [PR 306](https://github.com/vulbsti/BioSim/pull/306)

- Move from the inlet past wet folds to the meal. The same closed wall, contractions, liquid, food and traces of gastric juice carry through the view. The pale glints make secretion visible and carry no measured concentration.
- Check the changing cavity on the mixed meal, water and empty samples. Select in place, take the outlet detour, return to the previous opening and save the inside view on both a desktop and phone.

### 20 December · Follow food through a lining cell · [PR 305](https://github.com/vulbsti/BioSim/pull/305)

- The entering marker used to cross a fixed location that could be in the cut. It now reaches the exposed end of one absorptive cell. The cell and adjacent brush border share the cut and the same wall transform. **Travel with it** follows the tracer. **At cell scale** opens a separate teaching section at the same point of the replay. Both scales now use the starch view’s glucose ring.
- Verified the surface, centre, tissue side and the camera target for glucose, amino acid, fat and water. Inspected the four close views and a glucose transfer at the two scales. Changed material and returned to the same cell at 1366 and 360 pixels. Refreshed eleven gallery pictures and decoded all 164 on the production build. The tracer and membrane details are enlarged and the local track is illustrative.

### 20 December · Preserve the selected lobe’s position · [PR 304](https://github.com/vulbsti/BioSim/pull/304)

- The full run caught a 32 pixel jump at 360 pixels wide. At 521 pixels the button text wrapped. At 711 pixels the experiment panel obscured Air sac. Layout now keeps the extra action in a second row or fits all seven actions on one line.
- Compared drawing position and height before and after at phone, tablet and desktop sizes. Added repeated production checks at 320, 521, 711 and 820 pixels alongside the seven organ checks at 360.

### 20 December · Inspect the lining on its own fold · [PR 303](https://github.com/vulbsti/BioSim/pull/303)

- The tip now includes a continuous base, neighbours sampled from the same wall, columns with nuclei along the opening, and scattered goblet cells. The two cell types and two vessels are selectable by tap and by name. Only **See cells** moves into the larger teaching example.
- Compared a closed, partial and open cut, a second angle and contact with liquid. Checked the projected picks, stable neighbour transforms, the same cell on closing, and return from a magnified cell at 1366 and 360 pixels. The root transition is illustrated, and the teaching example has its own cell layout.

### 20 December · Select fine cords on the phone · [PR 302](https://github.com/vulbsti/BioSim/pull/302)

- Pulse was sampling a single pixel. A tap on a gap among visible cords showed muscle, while taps two pixels either side showed cords. The valve view now samples a small circular area of the rendered geometry over background muscle. A direct tap on a leaflet or ring still wins. Nothing can select a cord hidden behind the closed valve.
- Replayed the original 390-pixel tap with the valve open and closed. The unchanged Pulse walkthrough passed, including the pressure readout and both selections at the same coordinates.

### 20 December · Travel through the bronchial tree · [PR 301](https://github.com/vulbsti/BioSim/pull/301)

- **Enter branch** on the selected airway or at either opening under the windpipe. Twenty routes continue through a reconstruction of the atlas surfaces. The gold marker tracks the viewer in a stable map. Moving along a branch and reversing the breath are independent. Tapping the lining identifies a structure in place. Follow a different branch explicitly.
- The generator joins the separately closed trees, smooths the lining and computes paths away from the wall. The bounds of each named tree contain the end of its route. Forward rays met the inward wall at 101 positions on each route. Repeated generation matched byte for byte. The local joins and colours are illustrative. The lung-level readings stay global. See [the model](PHYSIOLOGY_MODEL.md#inside-the-airway).
- Compared the actual rendered branch points and checked tap, breath, a different path, links, chest, fork and local airway return at 360 and 1366 pixels. Fixed the missing map on a first arrival from the windpipe. A separate Pulse phone test needs attention.

### 20 December · Let the selected site offer its own activity · [PR 300](https://github.com/vulbsti/BioSim/pull/300)

- Regions on the body can lead directly into studies from the same organ. The atlas and route data yield 58 such entries across nine organs or gland groups in the mixed meal. Some open the same example from different locations. The set depends on the experiment. The colon path stays out of the water example.
- Checked named structure and side for the kidneys, thyroid and parathyroids, as well as destinations on the brain, liver and pancreas. Tested three trips from the pancreas including the adjacent gut and return to the same camera, time and selected site at 1366 and 360 pixels.

[Earlier work through PR 299](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
