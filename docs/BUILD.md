# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 21 December 2026

**Current work.** [Look along the wet folds](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1&full=1) · [PR 399](https://github.com/vulbsti/BioSim/pull/399). Each projection follows the local slope and the moving wall. Its enlarged section has selectable surface cells, blood and lymph. Check how food meets this surface with **Where food crosses**.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Let the moving contents show where uptake happens before introducing magnified symbols. Review the same site with the meal, water and no contents. Keep the replay and the route back to the passage clear.

**Verification so far.** The full Body, Pulse and oxygen browser walkthroughs passed through PR 377, including the fallback without WebGL and the oxygen journey at 1366 and 390 pixels. At PR 399 all 353 Body checks passed. Pulse passed 15 checks and its browser walkthrough at PR 385. The anatomy and physiology suites passed 40 and 18 checks at PR 251. At PR 397 all 194 previews decoded, including 149 Explore examples. Check the implementation history for the latest targeted desktop and phone runs. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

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
| Whole body · direct travel through surrounding views, regional landmarks for digestive activity and lymph, hover or hold to identify a part, in-place named parts with translucent neighbors and an organ menu with directions to offscreen regions, selectable label endpoints during organ inspection, expanded inspection and return, full-stage digestive interiors, regional framing, 22 regions including 83 sites on the face and throat with grouped choices and links to working examples, 18 searchable locations, a regional atlas in tissue views, 34 browsable areas, organ and site shortcuts, shared atlas texture, one or two illustrated entrances per selected organ, plus two visible shortcuts per experiment including a live choice of nutrient at the lining and twenty-three featured examples in Explore, a six-question input explorer with one timed fictional meal record, reversible examples from seven regions, direct experiment switching on phones, adaptive entry and replay controls, resumable Paths with illustrated stops across four experiments and nutrient-specific guidance from the meal overview, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces and simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · both upper limbs with a guided elbow bend, palm rotation and selectable structures, direct entry from a selected muscle on the held stride to the seated right leg, 22 additional muscles and tendons in the seated knee and reflex, an adjustable held stride with knee angle and working close-ups during Exercise, flow shading over the limbs and 461 selectable muscle entries and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, visible lever arm and extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals visible on the held atlas and in the comparison, a calf view that follows the shin and an opening venous sinus | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement with cheek and muscle attachments, grinding, saliva, starch cleavage, tongue collection, a shared moving bite from the teeth onto the stomach lining or a separate sip with a moving inside view, repeated mouthfuls entering a filling cutaway and a matching inside view of each landing, a moving viewpoint from the esophagus down to the pool, visible glints of gastric juice following the same folds, shared groups of chewed pieces at and beneath the moving surface, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus, lower sphincter section, reflux and clearance, seekable pH samples and a spread view of the draining film with an independent local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, the outlet and receiving bend working together in place, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, individual mouthfuls selectable from arrival to separation, an optional moving camera, a descent beneath the same meal with selectable returning food and a flake carried through to the first bend, approach to pylorus, mixed food, paired gland and pit views with juice meeting the meal, a section through both glands with a view down the opening, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, an inspectable bite shedding flakes, ten selectable protein samples with paired pH views, a pepsin fold with a seekable cut and the share of remaining protein in shorter chains, water, mixing and emptying | Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · selectable sections in place with matched venous and lymph branches, a shared cut through the coils with mixing and separate pockets of water, fitted first bend, opening pylorus, contrasting trajectories for a coarse piece and a small flake, a seekable food or water pulse with section and inside views, papilla, duct entry and individually opening duodenal villi with selectable cells and vessels and a crossing at the chosen projection, cutaway, travel along curved moving folds with sloping villi, a view across the contact surface and a selectable villus with a moving base, absorptive and goblet cells, both flows and a moving view from the pool through a specific absorptive cell to blood or lymph, a side-by-side comparison of active lipase, two illustrative cuts at the 1LPB pocket, micelle release, reassembly and a chylomicron entering the lacteal, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, an opening section of one lymphovenous valve with passage into blood, capillary and fat cells | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · a scrubbed absorptive crossing, opened glands and circulation beneath the surface, separately settling fluid and fibre, uptake at the wet edge, fitted cutaway through the atlas with six selectable stretches, a travelling view along the sample with a locator, selected folds, receding fluid and fibre, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | The inlet and local wall motion are approximate. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes with nine attached groups, separate blood and bile routes, in-place liver cutaway with 67 named branches and route-specific readings, lobule and portal triads, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, a magnified and pickable curved section in the body, main and accessory ducts, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin and the intestinal protease response, islet secretion from 18 selectable beta cells, one release through a deforming fusion pore into blood, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, a nine-stop replay from pancreatic veins through the lungs to muscle, arterial insulin, receptor binding, muscle GLUT4 delivery with a shared comparison slider and branching storage of meal sugar, tagged liver storage | The duct opening is visible from either side. Review enzyme and product scale. Review enzyme activation and pancreatic drive. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · 41 selectable chest wall structures and six intercostal sheets on the same breath as the diaphragm, nasal entry and travel inside through the moving vocal folds to two selectable main bronchi and travel along 20 named routes from the fork, frontal entry from direct links, a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, airway narrowing, mucus and cilia, a continuous fork with two selectable outlets, 48 selectable mouths with the capillary network and a selectable row of 11 cells visible from each entrance and a view along the passage, a one-beat view with selectable pulmonary trunk, paired artery groups, four vein trees and lung flow including the left lingula, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation | Review vessel ends and airway wall scale. The reconstructed branches lead to a shared small-airway example that skips intervening generations. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · flow and surface selection in place, a shared Body and Pulse section with a cut through the attached great vessels and direct selection, four simultaneous volume callouts in Body and six directions from inside the four chambers, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, five selectable papillary heads with branching cords and highlighted leaflet attachments, ventricular ridges, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split, a shared sample stream from the ventricle into both arteries and three moving cusps, upper and lower systemic inlets inside the right atrium, two coronary mouths with a view past the three moving leaflets into the left ventricle, four selected bends with an adjustable straight example and a supply comparison in beating muscle | The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. From inside both ventricles the working outlet opens onto the adjacent artery. Other side reverses the view. The opened aorta continues through a three-branch arch and into the thoracic descent. Enlarged red cells now cross the four valves in all six chamber views. Both coronary origins connect to the exterior with four named arterial trunks, shared timing, an opening curved wall at each selected branch, a moving fork and a slow beat. Eleven leaflets and cusps can be followed from either side. Complete small-vessel connections. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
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

### 21 December · Follow the living intestinal lining · [PR 399](https://github.com/vulbsti/BioSim/pull/399)

- The passage curves around the next bend. Smaller projections spread over both shoulders of each circular fold. Their shape, wet surface, motion and attachment stay with the selected site. The fat products keep their illustrated size when a taller projection fills the frame.
- Compared the passage, open section and contact with one villus. Checked picking, opening the tissue, both vessel types, the cell surface and uptake on desktop and phone. The larger browser run reached the esophagus and used the wrong region name. Rechecked that route under Esophagus, including the distinction between a symptom and an example finding.

### 21 December · Inside a digestive passage · [PR 398](https://github.com/vulbsti/BioSim/pull/398)

- The stomach, outlet, first bend, intestine and colon can use the full stage above the clock. Hide the tools with the eye button or H. Picking a new structure restores the tools. Escape backs out a step at a time.
- The expanded outlet grew from 402 to 676 pixels high at 1366 × 768. Checked the camera, meal time, wave, explanation and return on desktop and 360px. Reviewed six phone views. Very short phones leave the note tucked behind the selected name so that tissue remains visible. This framing is specific to views which surround the camera.

### 21 December · Reach a working structure from Explore · [PR 397](https://github.com/vulbsti/BioSim/pull/397)

- Added eight examples and local destinations. Search by structure or action. The forearm returns to the chosen side and bend. Colon water transport returns to its parent gland view, preserving the late meal clock.
- Rebuilt 36 example and path images. Checked mappings for 149 activities, availability across experiments and entry from the selected left biceps. Tested both widths with the colon crossing and the arm.

### 21 December · What turns the palm? · [PR 396](https://github.com/vulbsti/BioSim/pull/396)

- [Follow the thumb](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=elbow~elbow!FJ1478~~turn&curl=72&cut=86&palm=132&still=1&angle=right-arm-turn&pose=0,.05,1,0,0,0). Select either bone, the thumb, the forearm membrane or a muscle. Rotation moves the radius and hand about an estimated axis while holding the ulna fixed. The example has its own time control and angle.
- Verified the fixed ulna and relative motion of the wrist, thumb and radius on both sides at three angles. Checked a left biceps, its joint view, the palm turn and the return through both views on desktop and phone. Surface contact during rotation remains approximate.

### 21 December · Follow either arm through a bend · [PR 395](https://github.com/vulbsti/BioSim/pull/395)

- [Bend the left elbow](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1478M&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1). Select a structure without moving the camera. Full arm and joint framing are explicit choices. Slide to the bones while keeping one muscle clear.
- The arm uses 21 groups of atlas surfaces per side with a guided hinge, a curved posterior tendon and a fixed wrist. This is an illustrative movement independent of the walking signal.
- Checked source pairing, framing and surface proximity across four bends on each arm. Checked played and held motion, side switches and the exact return to the original stride at 1366 and 360 pixels.

### 21 December · From a held stride to the working leg · [PR 394](https://github.com/vulbsti/BioSim/pull/394)

- When a muscle is selected, quiet unrelated organ pins to keep the stride control readable. Right leg structures with an atlas match offer **Bend knee**. Oxygen use is still available. Clearing the selection restores the labels.
- A selected deep muscle draws after the surrounding tissue. A tap on that visible surface clears it. At 360 and 1366 pixels, checked isolated selection, the joint, the original pose and timing on return and a left-side selection without a matching seated study.
- The long walkthrough reached the colon return at PR 389 and read the inner camera while the same canvas was switching back. Replayed on both sizes and verified the exact outside camera, cut and time. The check now waits for the surface frame.

### 21 December · See why the cuff feels lighter · [PR 393](https://github.com/vulbsti/BioSim/pull/393)

- The side view projects a bracket from the knee to the vertical line through the cuff. At 60° the displayed reach and static cuff torque halve. The measurement stays attached from either side and hides when the angle makes it hard to read.
- Checked the projected span, weight, joint transition, end-on view and no-cuff controls at 360 and 1366 pixels. The calculation omits the leg's own weight and any acceleration.

### 21 December · A moving thigh, calf and ankle · [PR 392](https://github.com/vulbsti/BioSim/pull/392)

- Added 22 selectable atlas structures to the right leg during seated extension and the tendon reflex, including individual heads of the hamstrings and gastrocnemius, the Achilles tendon and hip muscles. The close joint view exposes the ligaments and can reveal one crossing muscle.
- Inspected front, back and oblique views, checked sampled attachments at 0°, 45° and 82° and tried a direct tap on the long head at 360 and 1366 pixels. The camera stays fixed when transferring selection. A guided pose does not establish muscle force.

### 21 December · From a strip of surface cells into blood · [PR 391](https://github.com/vulbsti/BioSim/pull/391)

- **One crossing** opens the same cells and loop at a useful scale on phones. The water cue reaches the vessel after salt absorption. Select either to isolate its movement. The scrubber stops when the sample passes.
- Verified at 360 and 1366 pixels. Selecting a part preserves the viewpoint. Back restores the parent's selection and cut. Reload restores the highlighted part, phase and sample time. The model check isolates replay from the cut and red cell positions.

### 21 December · Inspect an absorptive surface beneath the moving sample · [PR 390](https://github.com/vulbsti/BioSim/pull/390)

- Enter **Water uptake** from the sample or the passage. Open the glands, select the tissue or the vessels directly and move to microbes and back. The time, transit choice and selected structure survive links.
- The eight targets share one field of cells, mucus, supporting tissue and perfused loops. The sample drives the uptake cue, while local blood flow continues after exit. The rates are for the whole sample. Desktop and phone checks include picking cells and vessels on the canvas.

### 21 December · See water leave a colon sample · [PR 389](https://github.com/vulbsti/BioSim/pull/389)

- Fit the wet layer to the moving ridges and cut the front with the same slider as the wall. The hydration of the tracked sample controls the surface height. Pulse the contact zone while water is leaving. Removing the tracer clears the solids, strands and gas without losing the water. The model stops this transfer at the rectum.
- A wider walkthrough stopped on a heart expectation from before individual leaflets were selectable. The center click on the closed valve now names and highlights its anterior leaflet. Check this first. Then select the whole mitral valve through the menu and inspect both phases without moving the camera.
- At 6 hours the example has 129.9 mL of fluid in the colon and uptake of 14.4 mL per hour. At hour 26 the long and short transits leave 16.3 and 61.7 mL respectively. Check both on desktop and phone. The depth and blue tint illustrate the teaching model. Neither estimates a fluid level in a person.

### 21 December · Step out of a shared close-up · [PR 388](https://github.com/vulbsti/BioSim/pull/388)

- Use the current inspection’s parent addresses to offer nearby scales in the body map. Labels work with or without the optional gallery. Pictures are examples. The active selection, experiment and time come from the open scene. A jump to the gland selects the acid cell. A jump to the nephron selects the filter. The list stops where a local view has no recognized parent.
- At desktop and phone widths, check the visible centers of all three level buttons and the whole-body action. Return to the acid pump with **Previous view** and compare the cut, camera and phase. Check a numbered pit independently.

### 21 December · Locate the work site and keep the route · [PR 387](https://github.com/vulbsti/BioSim/pull/387)

- The map, current organ label and history distinguish the site of digestive activity from the organ used to open the scene. The highlighted pancreatic duct is projected from the atlas. The thoracic duct is the same illustrated route used in the 3D example. Compare the junction against the neck veins and left collarbone.
- Keep the path while looking up another structure on the body. Check the two transitions at 1366 and 360 pixels with a paused local replay. Compare the camera, path stop, local progress and experiment time before and after the round trip. The map shows a region. It cannot locate individual molecules.

### 21 December · Name a part without losing the current selection · [PR 386](https://github.com/vulbsti/BioSim/pull/386)

- Resolve a hit once and separate the name from the action. The same test covers a held finger and a quick tap on opposite sides of the mitral seam. Moving across the two thigh muscles names them independently. Dragging rotates without changing selection. Hovering over the opposite lung identifies another branch.
- Checked at 1366 and 360 pixels. Touch was emulated. Small or hidden targets can still be selected through the name list.

### 21 December · The same leaflet from either side · [PR 385](https://github.com/vulbsti/BioSim/pull/385)

- Matched all eleven names to the atlas, correcting the order of the pulmonary labels in Pulse. Preserved whole-valve picking on the section. Inside a chamber a sheet, cord and muscle remain separate targets. The other edges stay visible when the valve closes.
- Tapped both mitral leaflets without moving the camera, saved the reverse view, reopened it and followed all four valves across and back at a held beat on desktop and phone. Selecting a different cusp at the outlet now carries that cusp back to the ventricle. Motion between reference shapes illustrates the pressure cycle.

### 21 December · Blood supply and sweat on the same surface · [PR 384](https://github.com/vulbsti/BioSim/pull/384)

- Use the same scale for skin blood flow at every site, with highlights driven separately by sweat. Preserve the visible mist on warm surfaces. Show both rates on the same pin. The color is an illustration of whole-skin flow relative to rest. It cannot locate a hot spot.
- Measured the hue change in the rendered chest at 24 and 36 °C with the same time and pose at 1366 and 360 pixels. The example at 36 °C and minute 48 shows less cooling despite more sweating when evaporation falls from 75% to 25%.
- The longer walkthrough through PR 377 passed, including the fallbacks and both oxygen journey widths.

### 21 December · Two rates on one clock · [PR 383](https://github.com/vulbsti/BioSim/pull/383)

- For the 600 mL example, uptake peaks at 13:30 and urine production at 54:30. Plot them together with distinct marker shapes and labels. Match these to the organ readings and the time control. Explain the separation using the peak uptake rate even when the gut fills earlier.
- Verified the two instants and selection and return at the same camera on phone and desktop. Checked widths either side of the tablet layout. These are modeled rates, not a measurement of how long a particular water molecule takes to reach the kidney.

### 21 December · Seeing the far wall through a drink · [PR 382](https://github.com/vulbsti/BioSim/pull/382)

- Sample the same registered cavity behind the liquid. The tint and glints illustrate depth and motion. They are independent of the volume balance. Reconstruct the separation between nearby loops using distance to both bends, with the longitudinal wave and fluid level attached to that compartment.
- Check adjoining points in the open volume for jumps of a quarter cycle or more. Inspect the front, oblique view and close-ups. Check motion on the tissue itself, freeze, wall closure and retention of camera and time at 1366 and 360 pixels.

### 21 December · Separating food and blood · [PR 381](https://github.com/vulbsti/BioSim/pull/381)

- Shade the food and liquid together in each cavity. Use the existing mixing estimate for the fading relief of the fragments. Show directed pulses on darker veins and retain tissue shading under the slower liver storage signal. These are illustrative textures and wave speeds.
- Check outer, half-open and open walls, before uptake and after 24 minutes, recovery of a bookmarked cut in both Meal and Water, and nutrient switching without moving the body.

### 21 December · A quieter start to Exercise · [PR 380](https://github.com/vulbsti/BioSim/pull/380)

- Give the three live readings space on the body. Retain the other labels on demand and the underlying 3D targets. Check the expanded names for collisions from 320 to 1920 pixels and exercise keyboard and touch selection from a paused link. Test entry into the stomach with a hemoglobin comparison active.
- Compare each run against its own output. The 60% example sends 7.68 of 12.46 L/min to muscle, while the 30% example sends 4.12 of 8.49. Check 19% at rest, 62% during effort and 49% at lighter effort. Render the first resting sample before taking a step.

### 21 December · Reading the moving body · [PR 379](https://github.com/vulbsti/BioSim/pull/379)

- Use the atlas radius to subdue smaller branch overlays at whole-body scale. Retain the detailed vessel view. Use existing aggregate muscle flow for the fibre shading. The overlay describes the bed as a whole, with no inferred local perfusion.
- Compare front, side, back, rest and walking views. Check the fixed camera across changes between neighbouring thigh muscles and return from a close-up at desktop and phone widths.

### 21 December · Where lymph meets blood · [PR 378](https://github.com/vulbsti/BioSim/pull/378)

- A moving section keeps blood on the venous side and passes one enlarged package from lymph through a shared opening. A wall cut and closer angle work at any replay point. The amount in the inspector is the whole-meal rate. This is one illustrated configuration, with [documented human variation](https://pmc.ncbi.nlm.nih.gov/articles/PMC7219621/).
- Checked both free edges during closure and sampled clearance from the passing package and red cells. Tested selection, sharing, return and the jump to fat tissue on desktop and phone.

### 21 December · One continuous lymph route · [PR 377](https://github.com/vulbsti/BioSim/pull/377)

- Both the chest and the intestinal branches fit after an explicit trip. Direct selection still stays in place. The old outlet marker sat clear of the highlighted return. A complete shared ring now joins the two selectable pieces of one tube. Sampled the outlet and return centerline against the atlas branches and vena cava. This is a teaching path.
- The isolated import of lymph exposed an initialization cycle in the gut. The outlet now reads the fitted inlet geometry and timing independently of the scenes. The isolated test passes. A wider walkthrough stopped at the former 12-stop assumption. The Paths check now counts displayed entries and requires the portal stop. That segment passed on retry.

### 21 December · Products at the lining · [PR 376](https://github.com/vulbsti/BioSim/pull/376)

- The same micelle illustration works at a selected tip, a wet fold and the enlarged villus. Its green bile salts stay on the fluid side as the products separate. Their three chains match the earlier lipase close-up. The reassembled fat leaves in a new particle. Both carriers are enlarged symbols.
- Tested release relative to the cell surface, formation in the cell, the lymph destination, seeking backward and switching to water. The desktop and phone route from the pocket keeps the comparison and the minute, with dynamic step explanations on phones.

### 21 December · Two cuts in fat · [PR 375](https://github.com/vulbsti/BioSim/pull/375)

- Follow a triglyceride at the surface of a drop. Tap lipase, colipase, the pocket, the outer chains and the middle without moving the camera. A closer view reveals both cuts. The whole meal stays at the same minute.
- Reduced [1LPB](https://www.rcsb.org/structure/1LPB) to two protein traces and three side chains, preserving missing stretches. The food and two successful encounters are schematic. Tested the parent address through the duct opening, return to paired drops, share and reopen, and clearance for the two labels on phones.

### 21 December · Compare fat splitting · [PR 374](https://github.com/vulbsti/BioSim/pull/374)

- The camera travels with a single drop. Mirror its angle, phase and selected material across two runs. Keep a separate whole-meal reading over each panel.
- Check the two pointer projections, a held selection after reopening a link, the shortcut to splitting and the return trip from uptake. Both sizes use the existing worker outputs and a single renderer.

### 20 December · From one opening to the effect of secretion · [PR 373](https://github.com/vulbsti/BioSim/pull/373)

- Connect the papilla to the droplet and the meal to the lining without losing the guided path. Return to the correct organ when a scene is shared. Store the entrance with the local selection.
- Check the detour from the opening, replay progress, the chosen enzyme activity and backtracking from the lining on desktop and phone.

### 20 December · At the intestinal duct opening · [PR 372](https://github.com/vulbsti/BioSim/pull/372)

- Start the fat guide's second stop at the opening. The fold covers both atlas terminals. Preserve part of the wall when opening a section. Follow the two sources in place, with the food surface still visible. The pancreatic shell fades around the duct.
- The yellow-green stream tracks release from storage. The mint one tracks pancreatic supply. See the [model limits](PHYSIOLOGY_MODEL.md). Check the contact in both views at three meal times, absence at the start and return from the gallbladder on phone and desktop.

### 20 December · Through the outlet · [PR 371](https://github.com/vulbsti/BioSim/pull/371)

- Look down the stomach towards the open ring on guided carbohydrate and protein visits. Start the ride at the same contraction phase. Respect shared camera positions and free exploration. With no outflow, show the full section without a rider.
- Check the selected approach distance on return, the duct opening and the folds, a drink in transit, minute zero and the unchanged meal clock.

### 20 December · See the journey between organs · [PR 370](https://github.com/vulbsti/BioSim/pull/370)

- Carbohydrate and protein now go through the portal tree on the way to the liver. Fat enters lymph before it rejoins the bloodstream. Water joins mixed blood before kidney filtration. Reuse the existing intestinal tree and readings. Branch labels locate a section. Values refer to the whole route.
- Preserve numeric links. Add named stops, four path previews, the downstream liver stop for protein and a return to the same chosen branch. Check changing nutrients, the two ways into the destination and the path back through the villus.

### 20 December · Follow the chosen nutrient · [PR 369](https://github.com/vulbsti/BioSim/pull/369)

- Connect the overview's follow action to the existing path for carbohydrates, protein or fat. Keep the minute, route and nutrient across stops. Distinguish watching the stomach outlet from travelling past it. Preserve the quick organ sequence after the visitor leaves the path.
- Check the three routes, forward and back through carbohydrate uptake, and direct entry without a path at 360 and 1366 pixels. First-time comprehension still needs human review.

### 20 December · From an air pocket to one red cell · [PR 368](https://github.com/vulbsti/BioSim/pull/368)

- Pick a cell in the curved lining or use **Blood** at any rim. Register the sample number, replay position and estimated oxygen content with the enlarged wall. Keep the capillary legible on a small screen.
- Test center taps in all 48 pockets. Check the 11 identities across the replay boundary. Exercise tap, share, enlarge, return, scrub and back out at both widths. This enlarged channel represents a sample. Its position is illustrative.

### 20 December · Capillaries in the lining · [PR 367](https://github.com/vulbsti/BioSim/pull/367)

- Anchor connected channels and spaced red cells to the curved surface of the selected pocket. Share the edge displacement across adjacent rims. Drive passage from the breath replay so a held frame can be restored.
- Compare scrubbing, changing the branch and a trip to the exchange wall at 360 and 1366 pixels. The visible network illustrates an example and has no measured local flow.

### 20 December · Through the aortic valve · [PR 366](https://github.com/vulbsti/BioSim/pull/366)

- Reuse the chamber interior and phase from the other side. Keep the arch lining and one valve. Bow the closed pockets between their fixed hinges and matching free margins. Remove the overlapping outer blood volume in this view.
- Check matched points and hinge positions on all three pockets. Inspect the moving wall at both extremes through a 32 × 32 grid of rays. Check closed, open and closed again without moving the camera at two widths. Cusp shape and shading remain illustrative.

### 20 December · Honor short paused links · [PR 365](https://github.com/vulbsti/BioSim/pull/365)

- Separate a request to freeze motion, hold a local phase or open a wall from the optional camera coordinates. Keep rejecting malformed coordinates. Retain the active insulin stop in the address during a return or reload.
- Confirmed the prior issue in all four experiments. Checked the 22 distinct camera-free paused addresses then present in the guide. Six use the separate beat control and held the requested phase. The others offered Resume motion. At both widths checked a static image at a requested stomach depth, visible motion on resume and an insulin reload.

### 20 December · Both membranes at once · [PR 364](https://github.com/vulbsti/BioSim/pull/364)

- Compare the same 3D membrane model in the two runs, with the same camera, event phase and meal time. Enter either membrane and switch back to the paired storage result. The illustrations amplify changes in carrier recruitment. The numbers report the model's response relative to baseline, not protein counts.
- Checked both rows changing shape, local entry and return, a shared view at 55%, and a detour from the insulin route at 1366 and 360 pixels. Also completed the full browser run on the PR 356 app with the later wait for a colon canvas update. Body including the fallback, Pulse and both oxygen sizes passed.

### 20 December · Compare sensitivity during the insulin journey · [PR 363](https://github.com/vulbsti/BioSim/pull/363)

- With a route open, the top controls switch sensitivity and compare the two runs. End route returns to the regular meal controls. The same pair of computed series supplies both switches. A sensitivity change pauses playback at its current position.
- Compared the transporter pixels and response values on both layouts. Returned from paired storage results at the same camera, time and step. Checked the two choices during a chamber visit and while playing. The held stop belongs to this session. A direct link to a comparison opens that comparison independently.

### 20 December · Match the cellular event across scales · [PR 362](https://github.com/vulbsti/BioSim/pull/362)

- Move the existing liver and muscle cell surfaces with the route. Show the response and comparison in the muscle lens before switching to stored grams. The comparison at minute 60 of the mixed meal shows a 19% smaller response and 31% less stored in muscle. These are model outputs for this example.
- Checked the changing shapes and close-up entry at 60% of transporter delivery and 66% of liver capture. Scrubbing locally and stepping back restores the original pose in the sequence. The islet view saved the halfway point on a link. Event lengths here illustrate order. They do not measure molecular timing.

### 20 December · Enter the process at each insulin stop · [PR 361](https://github.com/vulbsti/BioSim/pull/361)

- Give each stop a specific destination. Separate the portal inlet from insulin uptake in the liver and sugar crossing a muscle membrane from glycogen storage. Keep the two venous stops distinct despite their shared blood reading.
- Verified all nine visits and both uptake shortcuts at 1366 and 360 pixels with half sensitivity. Return restored the camera, route position, meal time and comparison. The entering tissue still has its own default replay position outside the chest.

### 20 December · Earlier first frame · [PR 360](https://github.com/vulbsti/BioSim/pull/360)

- Link the visible experiment's shader variants in parallel with the downloads. Real geometry and lighting take over on the first paint. The temporary materials hold no model data.
- With separate cold Chromium profiles, two Meal loads fell from 10.67 and 9.65 seconds to 8.13 and 7.74. Exercise fell from 11.66 and 11.25 to 9.16 and 8.92. One Water and one Heat run each saved about two seconds. These local figures include concurrent work. Each run still requested 36 model resources and transferred 48.4 MB in total.
- Matched paused captures were identical for Meal, Water and Heat. Around 1,500 pixels varied at the pelvis during Exercise. Two unchanged runs also differed there. Verified selecting the stomach, clearing it, entering the cavity and restoring the pose and time on desktop and phone.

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

[Earlier work through PR 349](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
