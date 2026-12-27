# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. Use this page to resume work. It owns the current sequence, coverage and evidence. See [things to try](TOURS.md) for working examples. Earlier decisions are in the [implementation record](IMPLEMENTATION.md).

## Resume here · 27 December 2026

**Current work.** [Follow glucose through a villus](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.35&still=1&full=1) · [PR 677](https://github.com/vulbsti/BioSim/pull/677). Search for **glucose villus** in Explore. Contrast the sample with opening the same process from **This experiment**. Also try **gastric juice**, **small intestine** and **muscle sugar**.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Keep the restart page short by moving the dated record and the full inventory out of this file. Then inspect one crossing from the side. The glucose ring is visible in the example, but the surfaces it passes through can still look like flat sheets. Verify that the brush border, inside of a cell and the handoff to blood read clearly from a phone.

**Verification so far.** Body 525 and Pulse 15 passed at PR 665. The PR 655 walkthrough stopped on the stomach size jump fixed in PR 665. The pinned PR 665 walkthrough stopped at an exact image comparison after travelling through the stomach. One of four reproductions differed by one blue level at one background pixel, then matched exactly. The full rerun is on the pinned PR 674 viewer with the PR 675 stability check. The browser walkthrough on the pinned PR 629 build, with the gallbladder count correction from PR 630, passed the body scenarios, no-WebGL fallback, Pulse and both oxygen widths. At PR 677 the generator produced 237 previews including 188 Explore examples. Subsequent changes have targeted checks in the history below. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

### Where the next effort goes

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The insulin overview and **Compare both** now hold meal composition and time constant across both series. A common scale shows arterial insulin and the modeled response. Both samples support matching in place and explicit entry. The magnified pair compares one glucose crossing in five steps at the same membrane address. The same illuminated branches grow from five fixed sites. The replay follows the vessel walls with phase-matched heart and lung windows and visible valve flow. At the thigh it shows a single addition alongside the muscle stores. Saved studies remember the route stop separately from the local view. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. Glucose now continues from entry to the preparation steps and a longer glycogen chain. The paired result now opens directly at a matched glucose. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now carries the organs through one recorded example stride with a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. One oxygen circuit follows the left lung and working thigh through both sides of the pump. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin supports patch selection and downhill runoff on the exterior mesh. The heat overview filters vapor and runoff separately. |
| Can someone investigate an observation without drawing unsupported anatomy? | The Inputs panel opens from the first body view and connects six questions to observations, estimates, missing data, scan findings and examples. The paired meal record can be compared against both glucose trajectories. Apply here keeps the current organ and time. | Forearm collections and a venous recording now show local missing data. Blood samples now change visibly when hemoglobin is supplied. Test whether the difference between pressure, saturation and content is clear. Keep the analyser outside this product. |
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
| Whole body · an anterior window on the moving body with the flanks and rear muscles in place, 188 Explore examples with 31 views from within, area and system filters that carry into Step inside, linked organ selections with current readings and pickable heart, islet and storage sections, direct travel through surrounding views, regional landmarks for digestive activity and lymph, hover or hold to identify a part, in-place named parts with translucent neighbors and an organ menu with directions to offscreen regions, selectable label endpoints during organ inspection, expanded inspection and return, full-stage digestive interiors with reversible travel, regional framing, 22 regions including 83 sites on the face and throat with grouped choices and links to working examples, 18 searchable locations, a regional atlas in tissue views, 34 browsable areas, organ and site shortcuts, shared atlas texture, one or two illustrated entrances per selected organ, plus two visible shortcuts per experiment including a live choice of nutrient at the lining and a set of featured examples in Explore, a six-question input explorer with one timed fictional meal record, reversible examples from seven regions, direct experiment switching on phones, adaptive entry and replay controls with visible explanations and direct steps, resumable Paths with illustrated stops across four experiments and nutrient-specific guidance from the meal overview, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces, both sides of the pulmonary circuit selectable from the exercise route, and two live sections with in-place comparisons beside each experiment on phones and wide screens, simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport | Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus. | Active process and time → visible source, route and destination. Return from any detail to the same event. |
| Movement · eight front and seven rear selections on the body and in Parts, action cues for 14 paired muscle sites, both calves with three selectable routes through the Achilles tendon to the heel, both upper limbs with 14 selectable muscle routes and a guided elbow bend, palm rotation and selectable structures, direct entry from a selected muscle on the held stride to the seated right leg, 22 additional muscles and tendons in the seated knee and reflex, an adjustable held stride with aligned facial inserts, direct selection across regions, knee angle and working close-ups during Exercise, flow shading over the limbs and 461 selectable muscle entries with action or support descriptions and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, amino acid transfer from blood through muscle membrane to a row of ribosomes, one five-stage ribosome cycle with a selectable chain and tRNA pair, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, visible lever arm and extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals visible on the held atlas and in the comparison, a calf view that follows the shin and an opening venous sinus, live local sections on selected leg vessels linked to oxygen exchange and calf compression | Review joint contact, marrow detail and other supported movements. | Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment. |
| Mouth, esophagus and stomach · 28 teeth, jaw movement with cheek and muscle attachments, an enlarged parotid acinus with exocytosis, an intercalated duct and striated duct, grinding, a cheek opening with an attached film and a wet patch on a moving food fragment, two fictional timed duct collections and an unmeasured example, starch cleavage, tongue collection, a shared moving bite with softening pieces and attached flakes from the teeth onto the stomach lining or a separate sip with a moving inside view and stationary inspection of a chosen stretch of wall, repeated mouthfuls entering a filling cutaway and a matching inside view of each landing, a moving viewpoint and draggable location map from the esophagus down to the pool, ten selectable releases with a shared phase across cutaway, fold and gland and a moving viewpoint along each film, gastric juice emerging onto folds and meeting the changing liquid surface, shared groups of chewed pieces at and beneath the moving surface with selectable oil in mixed meals, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus with unfolding wet lining, lower sphincter section, reflux and clearance, seekable pH samples and a spread view of the draining film with an independent local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, the outlet and receiving bend working together in place, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, individual mouthfuls selectable from arrival to separation with a moving magnifier, an optional moving camera, a descent beneath the same meal with a visible current carrying fragments off a torn edge, selectable returning food and a flake carried through to the first bend, approach to pylorus, mixed food, live current and mucus samples at the wet lining, a moving gland window at a selected opening with the reverse view inside the gland, a section through both glands with a view down the opening, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, a selected bite shedding flakes with meal-time stops for visible stages, ten selectable protein samples with paired pH views, a pepsin fold with a seekable cut and the share of remaining protein in shorter chains, water, a section and an inside ride on the same wave through the pylorus, a crumbling edge under the meal and two pieces selectable on either side of the ring | Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release. | Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption. |
| Small intestine · a magnified crossing through one lining cell and a cut to the vessel exit, selection through overlapping fine branches, in-place inspection of circular muscle with a moving cross section and local contents, selectable sections in place with matched venous and lymph branches, a shared cut through the coils with a separate mixing scrubber on the entered surface and separate pockets of water, fitted first bend, opening pylorus, a side-by-side comparison of return and passage at the outlet, a seekable food or water pulse with section and inside views, a wet edge dispersing into the current, papilla, duct entry, a fixed viewpoint beside a villus with a moving contact line, in-place blood and lymph flow under its translucent lining and an enlarged section with selectable cells, vessels and an illustrative crossing, cutaway, visible contact selection and return to one active wave, travel around a double bend with a visible pool, curved moving folds with varied villus shapes, widened roots and a wet edge traced on the moving liquid, selectable uptake on a moving liquid surface with optional enlarged symbols, a view across the contact surface and a selectable villus with a moving base, absorptive and goblet cells, both flows and a moving view from the pool or a local film on the chosen projection through a specific absorptive cell to blood or lymph, a moving camera from an enlarged oil drop to wall uptake, a side-by-side comparison of active lipase, two illustrative cuts at the 1LPB pocket, a selectable micelle releasing its contents, reassembly and a chylomicron entering the lacteal, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal | Check movement and absorption across different segments before assigning regional measurements. | Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model. |
| Lymph and fat · in-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, two simultaneous windows for uptake and venous entry, an opening section of one lymphovenous valve with passage into blood, nine capillary lipase sites with an enlarged release of fatty acids, 19 packed fat cells with individually selectable oil droplets, a meal-dependent rim and linked blood, tissue and storage windows | Review the widened route, junction anatomy and timing. Extend to identified depots only with support. | Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet. |
| Colon and microbiome · a cut through the receiving cell with inspectable mitochondria and nucleus, a close route through fermentation and butyrate uptake, torn plant tissue with tethered strands, microbes on the edges and a tagged fibre balance, a scrubbed absorptive crossing, opened glands and circulation beneath the surface, separately settling fluid and fibre, uptake at the wet edge, fitted cutaway through the atlas with six selectable stretches, a travelling view along the sample with a locator, selected folds, receding fluid and fibre, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum | The inlet and local wall motion are approximate. Show regional rates only with support. | Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes. |
| Pancreas, liver and biliary system · five selectable liver volumes with nine attached groups, separate blood and bile routes, a continuous wall slider on both entered surfaces, in-place liver cutaway with 67 named branches and route-specific readings, lobule and portal triads with two inlets, a ride between rows of liver cells and an interior view of the sinusoid with selectable cells, lining and traceable incoming branches, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, a magnified and pickable curved section in the body, main and accessory ducts, a journey to the shared papilla from either side, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin activation at the brush border and the intestinal protease response, islet secretion from 18 selectable beta cells, one release through a deforming fusion pore into blood, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, a nine-stop replay from pancreatic veins through the lungs to muscle, arterial insulin, receptor binding, muscle GLUT4 delivery with a shared comparison slider, matched selection across both runs, ten glucose sites with individual carrier arrival and crossing and branching storage of meal sugar, tagged liver storage and selectable muscle stores in both carbohydrate and protein overviews | Review enzyme and product scale and the drive for secretion. Check how easily a visitor can follow the journey from the organ itself. | Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves. |
| Lungs · two distinct layouts carried from the small airway into their 48 pockets, the selected branch magnified in the lung with its destination, twenty named branches selectable by position within a lobe with a magnified breath and entry into the selected branch, five lobe names and the windpipe attached to a breath on the body, an opening through five independently deforming lobes with pickable branches at the exposed surface, 41 selectable chest wall structures and six intercostal sheets on the same breath as the diaphragm, a section through two ribs and the lung with a selectable pleural film between the sliding layers and an inside view of both mesothelial sheets, nasal entry and travel inside through the moving vocal folds to two selectable main bronchi with a continuous wall and independent travel along 20 named routes from the fork, frontal entry from direct links, a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, travel through a narrowing airway with a simultaneous open reference, a mucus film with individually selectable trapped particles, a moving close-up and an independent stop for the ciliary sweep, paired air sac expansion at one pressure drive, a continuous fork with two selectable outlets, 48 selectable mouths with the capillary network and a selectable row of 11 cells visible from each entrance and a view along the passage, a one-beat view with selectable pulmonary trunk, 61 named selections on the breathing artery and vein walls, four inlet routes and lung flow including the left lingula, 19 named airway and arterial pairings with combined lung flow and linked breath and beat clocks, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation | Review vessel ends and airway wall scale. The reconstructed branches lead to a shared small-airway example that skips intervening generations. | Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart. |
| Heart · direct travel from a cell into either artery with a held return point, inspectable walls of the aorta and pulmonary trunk, three pulmonary cusps fitted to the pockets in the same trunk from above and below, framed chamber interiors and direct cusp selection in portrait, inspect inflow and outflow in either atrium, a red cell ride with local volume, flow and pressure, turning atrial blood before valve opening, moving valve and ventricular blood in section, full-size cut with a stable surface camera, slow beat and wall opening directly on the surface, flow and surface selection in place, a shared Body and Pulse section with a cut through the attached great vessels and direct selection, four simultaneous volume callouts in Body and eight general views inside the four chambers and five views along selected valve supports, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, five selectable papillary heads with branching cords and highlighted leaflet attachments, joined networks of ventricular muscle with open recesses, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split, a shared sample stream from the ventricle into both arteries and three moving cusps, upper and lower systemic inlets inside the right atrium, two coronary mouths with a view past the three moving leaflets into the left ventricle, four selected bends with an adjustable straight example and a supply comparison in beating muscle | The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. From inside both ventricles the working outlet opens onto the adjacent artery. Other side reverses the view. The opened aorta continues through a three-branch arch and into the thoracic descent. Enlarged red cells cross the four valves in all six views facing a valve. Selectable blood turns through both ventricles between pulses. A travelling red cell passes from each atrium through the two working valves into the artery. The viewpoint menu separates those journeys from stationary inspection. The valve views compare flow with current chamber volume. The two ventricular tips show retained blood with full and end-systolic stops. Both coronary origins connect to the exterior with four named arterial trunks, shared timing, an opening curved wall at each selected branch, a moving fork and a slow beat. Eleven leaflets and cusps can be followed from either side. Complete small-vessel connections. | Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel. |
| Vessels and blood · an inspectable red cell with carbonic anhydrase, hemoglobin and AE1 at both ends of an illustrated bicarbonate return from muscle to air with whole-body production and release, equal volumes and hemoglobin at the exact location of a travelling blood sample with distinct lung and muscle exchange walls and other cells in larger vessels, a reversible pathway from a retained particle to droplets in a macrophage, with the lining, local matrix, folding pocket, sealed vesicle and lysosome below the paired and coronary cuts, inside both common iliac junctions from the oxygen circuit or a selected vessel on the full figure, seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids with five simultaneous blood samples and a reversible glucose or amino acid replay through the liver and lungs to the muscle membrane, selectable supply and return routes on the moving legs from the heart to the tibial vessels with 30 individually selectable walls, a calf-to-atrium return route during walking, hepatic vein and vena cava return into the beating right heart, an opening aorta with a reverse view through the valve and a continuous passage past three directly selectable outlets, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, hemoglobin input, matched cell cutaways with a comparison per blood volume, selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall with a tapered cap and lipid-rich core, a trip through any named branch and a local what-if with a matched red cell in the muscle it supplies, section, lumen, matching muscle beds with seekable red cells, reference and scan sections in Body and an adjustable coronary example in Pulse | Continuous inlet and outlet geometry, blood within a lumen, walls and capillary beds. Separate material transport from signaling. | Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if. |
| Kidneys and bladder · following glucose and albumin at the same instant, opening both kidneys in place with selectable collecting systems and a reversible drainage wave, renal arteries and veins with the abdominal aorta, return to the right atrium, side-specific HRA sections linked to the body with a filtration balance, 21 selectable pyramids, 20 minor cups and seven major ones, an HRA glomerulus with two moving blood currents, 15 selectable podocytes, nearby vessel regions and a draining cup, a representative capillary with a coated porous lining, basement mesh, podocyte feet and filtered fluid beside a selectable capsule wall, a selectable albumin retained in blood alongside glucose passing into the first coil, a sliding cut from the same cup through the nephron with selectable tubule segments and nearby vessels, glucose and sodium crossing the brush border in the first coil, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with channel redistribution and water return, ADH binding to V2 and vesicle fusion, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, a reversible wash inside an unfolded nephron with a closer look at water return, tissue between the limbs, a ride inside the same bend, a continuous cut from thin to thick cells and salt leaving the thick rising wall, selectable ureters with wall motion, a ride along each side to its own inlet, rising bladder dome and stretching folds, an interior view of the same two openings with a hold for either jet from the body, smooth floor and closed neck, two attached openings synchronized with the ureter walls at body and organ scale, an illustrated cut in the body with a storage and release balance, outlet and sphincter replay with incomplete emptying | Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings. | The Water overview switches between gut uptake and the two urinary windows when a drink amount is selected. Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation. |
| Skin and temperature · a ridged fingertip with two types of touch ending, selectable skin with magnified beads and runoff, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore | Check local variation, convection and the time course of the thermal response. | Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures. |
| Brain, nerves and senses · whole-body atlas of selected nerve paths with a toe-to-cortex signal and an opening tibial nerve down to one myelinated fibre and local channels, 42 brain surface selections with atlas volumes, a coronal slice with 25 deeper structures and eight inspectable parts of a 3D fluid view, 18 cerebral artery groups with pulsed oxygen delivery, opening capillary with a blood–brain barrier, GLUT1 transport, endfeet and a pericyte, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus and a view across the retinal surface to a separate disc and fovea with selectable artery and vein trees, 621 selectable foveal cones with shared optics, a local flash from cone channels to ribbon release, middle ear, cochlear vibration, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration, a nasal cutaway with exhaled aroma and independent tongue sensing, an opening taste bud with a shared ATP comparison through the right chorda tympani and facial nerve to a medullary relay and an olfactory section from cilia through the cribriform plate to a right bulb cutaway with nerve bundles, a representative glomerulus, a synaptic vesicle and receiving branch, a mitral cell and tract | The selected carotid and vertebral routes now reach the cerebral views from the arch. Review the inner ears and illustrated branch paths. | Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought. |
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

### 27 December · Find a living fold, a secretion and the sugar transfer from Explore · [PR 677](https://github.com/vulbsti/BioSim/pull/677)

Expanded the gallery to 188 examples. Step inside now includes the view from a gastric pit and a ride through a selected villus. The small intestine entry opens on contents, and the muscle example connects to the signal at that meal minute. The preparation run made 237 previews, including refreshed heart, airway and digestive views.

Inspected four examples and the corresponding local entries on a phone-sized screen. The 45 g case at minute 39 retained its own dose and minute. Its glucose visit uses the representative fold and leaves the sample’s wet site behind. The glucose and storage cards stay out of This experiment before their process is active. Checked 22 gallery, interaction and model tests.

### 27 December · Return to the insulin signal with panels hidden · [PR 676](https://github.com/vulbsti/BioSim/pull/676)

Entering through the first screen gave a different experience from the panel links. In the full-screen study the route control was inside a hidden panel. Put a direct return beside the anatomy name. Keep the information symbol visible on short titles and long ones, and leave the surrounding tissue reachable. The landscape replay keeps two small controls beside the image.

Started from the initial experiment and travelled through Meal, Insulin response and Play route to a glycogen branch, a transporter and the left heart. Checked return to the held minute and stop on desktop and at two phone widths. Reopened the selected carrier and its explanation in landscape.

### 27 December · Verify the same gastric contents after travelling · [PR 675](https://github.com/vulbsti/BioSim/pull/675)

After the pinned PR 665 walkthrough stopped, compared the actual returning frames. In three runs they matched immediately. One capture differed in one blue channel at one pixel outside the organ and then matched exactly. Compare two successive, identical paused images before checking the return. This still requires exact equality, a stable camera, the same wave position and visible differences during contraction. Five repeated runs passed on the review host. No change to the simulation.

### 27 December · Bring the insulin route along when sharing a detail · [PR 674](https://github.com/vulbsti/BioSim/pull/674)

Saved close-ups carry a separate return stop. Direct entry takes the illustrated phase or heart cut from the route. Reopening a saved view uses the visitor’s own setting, even when they have moved on to another part. Desktop and touch checks saved and reopened a chosen sugar carrier, transporter delivery, liver uptake and a recut left ventricle with a different heartbeat. All returned to their earlier stop at the same simulated minute and sensitivity. The paired experiment and unrelated links remain separate.

### 27 December · See what stays in muscle · [PR 673](https://github.com/vulbsti/BioSim/pull/673)

The last two stages now slow down for a carrier arriving and one glucose joining a chain. The storage view pairs an entire fibre with an enlarged transfer at the same location. It opens into the existing branch replay at the held phase. The single addition is illustrative. The gram count comes from the experiment across skeletal muscle. The two windows appear together only with a positive storage interval and enough meal sugar to register in that count.

On desktop, phone and narrow touch layouts, checked the transfer, selection in place, entry, an independent seek and return. Rewinding the meal to zero removes the addition. Checked the usual and half-sensitivity views and 27 related model and scene tests.

### 27 December · One cell profile and oxygen cue across both heart outlets · [PR 672](https://github.com/vulbsti/BioSim/pull/672)

The aortic and pulmonary streams share the profile of the cell seen on the ride. Smooth edges replace the rough vessel texture on the aortic cells. The two arterial views read the same saturation inputs as their respective chambers. The arch lining turns into each branch at the shared opening. Twenty-one checks include varying oxygen content separately from saturation, matching the two lung branches and keeping the three joins closed with the wall cut and expanded. Geometry and colour are illustrative.

### 27 December · Continue inside after the heart · [PR 671](https://github.com/vulbsti/BioSim/pull/671)

When the cell reaches an artery, Continue inside opens the start of the arch or the pulmonary split. Both keep the beat and give a separate control for travel. The route stores the cell's beat and selection in links. A return restores those values even after local scrubbing. The new view shows the vessel's own moving blood. The original cell's identity ends at the transition. Both interiors now fill the maximized frame. Checked the five branch labels and the separation of flow readings and travel controls.

### 27 December · The view beyond the valves · [PR 670](https://github.com/vulbsti/BioSim/pull/670)

Light follows the observer into both vessels. The aortic lining replaces the overlapping chamber surface on the ride. The artery walls have their own taps and explanations beyond the hinges. The enlarged cell flexes at constant volume and remains faintly visible when the wall is selected. Fifteen focused checks passed. Both routes retained pressure and position through wall selection and a reopened link on phone and desktop. Cell flex and blood transparency are illustrative.

### 27 December · A continuous view through the air duct · [PR 669](https://github.com/vulbsti/BioSim/pull/669)

The two downstream openings share a curved ridge with raised edges and shallow bays. Translucent bands follow the local breath and turn through the junction. They fade at rest and allow selection of the underlying tissue. Twelve focused checks cover the seam, the section view and taps at each of the 96 pocket entrances. The bands illustrate direction. They cannot measure a flow split.

### 27 December · Keep the selected small airway through the duct and pocket · [PR 668](https://github.com/vulbsti/BioSim/pull/668)

The two outlets had different pockets in the fork but entering either opened the upper pattern. Carry the chosen arm into the larger view. Reuse its centres and orientation for the walls, moving air and selected rim. The browser route changes sides twice, saves a link to an enlarged blood cell and returns to the same passage and breath. The 12 focused anatomy checks exercise all 48 openings on each side, including picking the cell in the wall. Both arms still use one local breath model.

### 27 December · Aim along the final opening in the same bronchial cast · [PR 667](https://github.com/vulbsti/BioSim/pull/667)

Compared 95 and 100 percent travel in all twenty trees. Several views pointed across a bend and resembled a plug. On the right posterior example the last view hit the wall only 8 model mm away. Nearby rays could see more than 20. Guide the final turn to look into those openings. Wet reflections and fine relief now follow the lining, with less light around distant bends. All 25 assembled anatomy checks passed, including a forward ray into the selected tree at each of the final six stations. This checks the view, not the length of a person's bronchi.

### 27 December · Show the work of an airway without moving the lung · [PR 666](https://github.com/vulbsti/BioSim/pull/666)

The branch view used to shrink to a bright patch and an anatomical name on selection inside the lung. The linked window reuses the exact moving bronchial mesh. A line points to a vertex on that branch. The caption names the region and the phase band reverses during exhalation. Both views share the same breath. The volume refers to both lungs. Tried a tap, a second branch, entry and return at 1366, 390, 360 and 320 px. Checked control positions at 13 sizes with panels open and expanded.

### 27 December · Prevent the stomach resizing when a gland is selected · [PR 665](https://github.com/vulbsti/BioSim/pull/665)

The long walkthrough on PR 655 caught a layout change that a camera check alone missed. The new release window stopped the overview using the side panels at desktop sizes. A 402 px high canvas jumped to 520 px on selection. Both states now use the same layout. Compared 1366, 1024, 390 and 320 px, including the return from a gland and from the microbe. The pit window check now compares the full canvas rectangle as well as the camera.

### 27 December · Keep the crossing visible from the brush to the vessel exit · [PR 664](https://github.com/vulbsti/BioSim/pull/664)

The marker used to become very small in the cell and disappear behind the foot of some folds. Travel with it changes magnification during the crossing. One lining cell opens in place with a brush, terminal web, nucleus and granular contents. The section continues down to the exit. The interior surface draws before the translucent vessels, and the blood cells keep a disc profile as the fold stretches. Reviewed meal and water at the liquid, cell, blood and exit, with a second glucose site and the fat package in lymph. The 56 focused checks cover the three sites, contacts and uptake. An enlarged demonstration cannot establish particle sizes, transit speeds or uptake in a person.

### 27 December · Follow the wet edge through one selected cell · [PR 663](https://github.com/vulbsti/BioSim/pull/663)

From Contents or Uptake search the current surface against real projection locations in the rendered patch. Reject submerged or distant candidates behind intervening tissue. Keep the current wave in the link, with its approach for Back from a shared crossing. A ring follows the contact and disappears when the level changes. The local replay uses the coupled pool for a wet contact and a representative film otherwise. The ring marks illustrative geometric contact. It is independent of measured absorption. A geometry survey found a selection across 72 meal and drink combinations. The tissue suite matched 56 related cases. Browser checks cover the same projection through Travel with it, shared water replay and a return to zero.

### 27 December · Look down a living bend · [PR 662](https://github.com/vulbsti/BioSim/pull/662)

The representative passage used to end visually in a flat pool of shadow. Turn the same connected sheet back on itself, give the fluid moving crosswise crests and light the wall around the corner. Align the viewer with the contour during travel. Restore the original frame in close inspections. Keep the patch around a selected villus visible as the rest recedes. No separate regional rates. Tested travel at three distances with a mixed meal, water and an empty gut. A broader ray survey also covered both side angles and 11 distances. The 48 related tissue tests passed. Desktop and phone selections at Far found the same site, reopened from its link and returned from Inside this villus.

### 27 December · Pick the wall or follow its vessels · [PR 661](https://github.com/vulbsti/BioSim/pull/661)

On the front view, fine collectors projected through 203 of 1,307 sampled points on the visible small intestine. Check which tissue is in front. Keep the main vein available and allow the highlighted vessels to be selected through the wall. In the selected route a small margin around each branch covers gaps between narrow vessels. The browser trip picks the same open loop twice, checks the unmoved camera, visits the lining and returns to the ileum at minute 24. Checked desktop and phone, plus the desktop path from an amino acid branch to an ileal lymph vessel. Fine collectors remain illustrative.

### 27 December · Keep the first exercise view usable during startup · [PR 660](https://github.com/vulbsti/BioSim/pull/660)

Skip the digestive cavity programs in Exercise and Heat. Prepare each moving window between frames and gather the first shader queries before drawing. In two fresh profiles on an integrated GPU the body reported ready in 6.2 and 6.8 seconds. The last window still took around 15 seconds to appear. In the first version Escape in search could also dismiss the entire view. After the fix the two tissue sections and pumping heart remained available. Checked switching experiments, opening both digestive walls and returning through the stomach, with keyboard input at 1366 and 390 pixels. Device timing varies.

### 27 December · Spend less of the first frame assigning vascular flow · [PR 659](https://github.com/vulbsti/BioSim/pull/659)

Use a nearby point on the same vessel to rule out distant stretches during the initial projection. Compare the winning segment and signed distance with an exhaustive search on all 386,657 mapped wall vertices. On one test system this step took about 170–200 ms in isolation, down from 560–600 ms. Graphics initialization still blocked interactions. A fresh exercise view took about eight to ten seconds to report ready and sometimes several more seconds to respond while preparing the three sections. The same test later ran at about 34–37 frames per second.

### 27 December · Stay with one intestinal contraction · [PR 658](https://github.com/vulbsti/BioSim/pull/658)

Select a stretch of the jejunum or ileum without moving the camera. A local section follows its wall and samples the same meal or water as the main view. The keyboard option selects an example. Verified the wall at rest, tightening and release, water at two phases and the smaller layout. Tested different taps, time zero, entry and return, link restoration and clearing at 1366, 390 and 320 pixels. Local motion is illustrative. The absorption totals remain shared.

### 27 December · Carry the suspended meal through each turn · [PR 657](https://github.com/vulbsti/BioSim/pull/657)

The first-surface reflection made the meal look metallic. Integrate the moving suspension between the cut and the far wall. Blend across the wet edge and let shallow water show the folds below. Reviewed empty, carbohydrate, mixed and water states, multiple angles and phases. The same camera, time and mix returned the same pixels on desktop and phone. The preview and previous build each delivered a median 17 ms between browser frame callbacks in one desktop comparison. This does not establish device frame rates. The colors, optical depth, oscillation and local return are illustrations.

### 27 December · Keep a real gap between turns and an open passage between sections · [PR 656](https://github.com/vulbsti/BioSim/pull/656)

The merged envelope of the atlas pieces welded close turns. Refit the small bowel to that envelope with separate, flattened sides at contact. One guide drives the Blender loft, moving wall, vessel attachments and first bend. The cavity keeps overlaps open at the joins. Inspected four fits and tested the exported triangles for crossings. The final build repeated byte for byte. A volume check follows both sections to just before the terminal cap. The old five-button spacing had pushed Passage out of the viewport. Checked 13 widths and scrubbed into and back out of the lining. The route, diameters and motion are illustrations. The food still looks metallic.

### 27 December · Let a first tap reach the forehead muscle during exercise · [PR 655](https://github.com/vulbsti/BioSim/pull/655)

The extended browser pass on PR 643 caught a regression after the exposed face moved above the hidden muscles. The first forehead tap went to the entire face. Use the contact with frontalis within 12 display mm of the skin. Both sides responded separately. Side and rear checks still reached the head beneath. The same tap before and after selecting the thigh kept the pose on desktop and phone. The nose and eye picks also passed.

### 27 December · The source of juice beside a separate microbe sample · [PR 654](https://github.com/vulbsti/BioSim/pull/654)

Gastric juice used to enlarge a microbe with little indication of the source of the juice. The first close view now holds its pointer on a real opening and follows the tip of the film down the lining to its swirl on the meal. The other window samples the contents on a separate local clock. Picking the opening freezes this instant and reveals the gland without moving the whole organ. The phase survives travel and return. A projection check at 400 positions across four settings found no intervening wall. Twenty-six focused tests passed, along with the browser route at widths 320, 390 and 1366.

### 27 December · Secretion starts at a moving opening · [PR 653](https://github.com/vulbsti/BioSim/pull/653)

The glint on a thin rivulet disappeared at organ scale. Its first visible frame could look like an isolated flat patch. A wet dome now rises along the normal of each of the ten moving openings and stretches into the leading edge of the film. A broader front and distance-aware highlights help it remain visible from outside. The warm tint and enlarged scale illustrate clear liquid. Its brightness has no pH calibration. Twenty-five focused tests passed including checks that the dome touches its film at each opening. Verified selection from the section, the trip along the fold, entry into the gland and return at two screen sizes.

### 27 December · Room for the two stomach clocks on a phone · [PR 652](https://github.com/vulbsti/BioSim/pull/652)

At 320 by 560 the two clocks used to overlap. The enlarged section now fits the phase slider above the meal clock. In short landscape views the wall and outlet controls sit beside the organ, including at the first bend. Checked a rotation and return with history in use. The interaction checks each visible control at its centre, including both moving fragments. The sweep includes 568 by 320 in a browser. Physical phones remain unverified.

### 27 December · A pickable view of the two pieces at the ring · [PR 651](https://github.com/vulbsti/BioSim/pull/651)

On a phone the moving pieces at the outlet were only a few pixels wide. The selected outlet now shows a second camera on those exact meshes. Both pieces stay visible in the magnifier while nearby material fades on the organ. Tap, keyboard and Track a bite share the same selection. At zero time and with water the example is absent. The wall hides the magnifier as it closes. A fast reopen while paused could skip drawing the new window. Added a redraw check and verified twelve consecutive reopenings. Checked both projections across 101 phases at four meal settings. Twenty-six focused checks passed. The interaction ran at 1366, 390 and 320 pixels including a return from the bend. At 320 by 560 the clocks still need separate space.

### 27 December · A visible return current through the meal · [PR 650](https://github.com/vulbsti/BioSim/pull/650)

The squeezing wall used to move beside a field of independently wobbling flecks. A reversible current now carries small pieces and pigment towards the outlet, then returns the middle of the stream. The same current carries the fine suspended fragments in the submerged view. The axial and transverse motions are illustrative. The meal clock still determines inventory. A stronger first version hid the returning crust behind the wall. Reduced the squeeze and diverted the nearby suspension around the solid piece. The ray to its centre now selects it across 101 sampled phases in the mixed meal example. Thirty-eight focused checks passed. The desktop and phone routes exercise both fragments, the closed gate, a rewind and a return from the intestinal side.

### 27 December · A working lobe on the first tap · [PR 649](https://github.com/vulbsti/BioSim/pull/649)

Each of the five outer lobes now opens around its own named airway trees. The selected tissue stays in the chest. A larger window on roomy screens repeats that exact drawing with the same breath, stride and orbit. Choose the branch count to switch to that group without traveling. Short screens and the chest frame use the main cutaway with **Branches**. The breath reading names both lungs, since no regional volume is supplied. Reviewed body and chest at phone, tablet and desktop sizes. Checked all five selections, the two right middle branches, the direction change and the trip back from the right upper airway. The first layout crossed labels and the breath dial. The second leaves those controls accessible.

### 27 December · Flow after the pulmonary valve closes · [PR 648](https://github.com/vulbsti/BioSim/pull/648)

The previous opening factor pulled the whole column onto the centerline at closure. Narrow the stream at the moving lips only, keep lanes beyond them and turn each cell according to its travel. The ventricular and pulmonary views use the same sample. Reviewed reverse and forward frames, checked for sheet contact over 100 phases of one illustrative beat and ran ten focused cases. The test follows motion downstream while the valve is shut and verifies position, size and orientation through the beat boundary at three rates. The two visual columns remain representative samples. They do not measure relative delivery to each lung.

### 27 December · One aortic root from both directions · [PR 647](https://github.com/vulbsti/BioSim/pull/647)

The arterial viewpoint used a second flared tube. It now shares the chamber view’s three moving sinuses and two coronary openings. The coronary close-up keeps its own selectable lining. Removed the extra tube and its separate motion and disposal. Comparing frames at 31% and 72% on a phone and desktop exposed a protruding cap on the first pass. The clipping of the overlying atlas is retained. Sixteen targeted checks passed, including tracing the rendered bases and bellies of all six outlet cusps against their walls. The crossings exercise each heart valve, preserve phase and selection, and load the reverse links. These surfaces are modeled fits to atlas anatomy.

### 27 December · Keep the cusp names within reach from the artery · [PR 646](https://github.com/vulbsti/BioSim/pull/646)

Separated the mobile anchors from fixed controls around the root. Adjusted the arterial field of view to fit narrow screens. Tested all three markers through ejection and filling with the approach at 0%, 50% and 100%, then switched selections and reversed sides without changing beat. Passed in browser viewports of 1366, 768, 390 and 320 pixels.

### 27 December · Make the sealing edge and the hinge legible on both outlets · [PR 645](https://github.com/vulbsti/BioSim/pull/645)

Added relief near the free margin and centre with smaller folds travelling with each cusp. Curved and crossing highlights suggest the orientation of the tissue. The surface is illustrative. Verified all six closures, wall attachments and separation during ejection with nine tests and compared both sides of the two outlets visually. The arterial view can still crop labels on narrow phones.

### 27 December · One attachment for the pulmonary wall and moving cusps · [PR 644](https://github.com/vulbsti/BioSim/pull/644)

The old pulmonary cusp belly crossed through the vessel lining. Sampled both meshes with radial rays, fitted the wall and closed pockets to common scallops and removed the overlapping chamber wall only at this outlet. The aorta retains its coronary mouths and its attachment. Compared the inlet, outlet and muscle tip, closed and open, from the ventricular and arterial sides. Eight related tests and desktop navigation through the four valves passed. A rendered fit does not establish individual geometry.

### 27 December · Follow the exchange, then step back · [PR 643](https://github.com/vulbsti/BioSim/pull/643)

Deliberate travel uses the displayed molecular positions. Keep the chamber cut separate from the moving view and return to the same phase. Checked reverse travel, selection, link reload and restoration of a 23% section at 1366, 390 and 320 pixels. The PR 641 walkthrough stopped at a stale Explore count. Confirmed the added stomach mucus journey from PR 636, checked its name and reran the area, selection and pump controls.

### 27 December · Watch the reaction at either end of the CO₂ trip · [PR 642](https://github.com/vulbsti/BioSim/pull/642)

Enter the red cell at its local phase. Slide through the lipid bilayer and the enzyme pocket. Pick the enzyme, hemoglobin or AE1 in place while keeping the relevant atoms lit. 3D92 supplies the enzyme surface and zinc site. 8T45 and 8T47 supply paired AE1 reference folds. Net chemistry, atom sizes, relative placement and motion are illustrative. Fifteen targeted tests passed. At 1366, 390 and 320 pixels, touched the enzyme, reversed the direction, restored a cut link, entered from both ends and returned through both held trips.

### 27 December · Frame the open heart on tall screens and pick what is actually under the finger · [PR 641](https://github.com/vulbsti/BioSim/pull/641)

Adjusted the lens in both atria and the ventricular inlet, outlet and tip views. The original position inside each blood space stays fixed. A pixel read now respects the displaced viewport and restores it after selection. Compared all eight angles at filling and ejection, the original cell rides and both forms of entry from a circuit. Touched a red cell and all three pulmonary cusps, then verified a stable beat and camera at 1366, 390 and 360 pixels. The brief dimming on entry was a transition.

### 27 December · Follow a carbon atom back to the lung and see the lag after exercise · [PR 640](https://github.com/vulbsti/BioSim/pull/640)

An eight-step return on the oxygen circuit connects the mitochondria, plasma, right heart and CO₂ crossing. At recovery the bars separate tissue production and release into air. These are simulated rates averaged over ten seconds. Muscle production is part of the whole. Chemistry and travel time are illustrated. Checked the carbon budget against storage over 130 intervals, both physical endpoints, the right-heart bookmark, return through both replays and the effort switch at 1366, 390 and 320 pixels.

### 27 December · Carry one sample from the moving circle down to hemoglobin · [PR 639](https://github.com/vulbsti/BioSim/pull/639)

Inside blood opens equal volumes at the held position in either exchange, a vessel or the heart. The lens, rows, occupancy key and protein share the same oxygen content and binding curve. During exchange the position is illustrative. Local readings differ at the thigh outlet and in the mixed return. Fixed an early case where opening the protein switched to arterial blood. Six checks passed including both rows at eight locations. Checked the protein bookmark, missing and supplied hemoglobin, selected vein and time on return at 1366, 390 and 320 pixels. The independent two-sample controls still work.

### 27 December · See oxygen cross the lung wall and leave at the working thigh · [PR 638](https://github.com/vulbsti/BioSim/pull/638)

The red cell passes an air space and the thin exchange wall at the lung. At the thigh the cell passes a striped muscle fibre and folded mitochondria across the opposite wall. Oxygen crosses with the change in the modelled sample. Watch the same path backwards with the slider. The expanded views are schematic and the replay spans different scales. Four checks cover the wall clearance, motion and sample. Verified the nine entrances and return on the production build at 1366 and 390 pixels.

### 27 December · Keep the skin over the jaw and neck during a stride · [PR 637](https://github.com/vulbsti/BioSim/pull/637)

The expression atlas crossed the scalp and the cartilage protruded through the nose. The exercise head now uses a common visible range for exposed features and picking. A held step revealed a separate overlap at the front of the neck. Depth samples located the overlap on the platysma itself, including on the standing atlas. Gave the overview a local skin allowance and shared neck motion. The detailed views retain the deeper surfaces. Checked five camera angles, the neck transition, the layered face and all 83 face sites in the atlas. Tested the cartilage and direct eye transfer on both desktop and phone layouts.

### 27 December · Find the new stomach, kidney and colon journeys · [PR 636](https://github.com/vulbsti/BioSim/pull/636)

Three first views and six new or refreshed previews. Standalone examples set their own starting times. Local entry keeps the current settings and existing stomach, filter or colon replay. Turn off tagged fibre to verify the journey disappears while the microbes stay available. Checked catalog consistency, surface selection and return, switching from a filter protein to glucose and the held colon clock on desktop and phone.

### 27 December · See the current and the protected surface at once · [PR 635](https://github.com/vulbsti/BioSim/pull/635)

Added **Follow acid** to the moving stomach sample. The incoming amber wash and the soluble acid entering the cut now share one source envelope. The microbial pair stays in the frame while the boundary below it moves. Switch the supply from the cells in place or take the local probe into the same challenge. Microbes illustrate passenger motion. The gel calculation has no measured pH, species behavior or tissue injury outcome. Replayed both directions and checked four direct picks, fixed selection, the local probe and return to the original cut at 1366, 390 and 320 pixels.

### 27 December · See into the cell that receives the product · [PR 634](https://github.com/vulbsti/BioSim/pull/634)

The last part of the same local clock opens one column, exposing a brush border, folded mitochondria and the nucleus. In the last step the membranes brighten to illustrate energy use. A direct tap reaches the revealed structures through the cut. Opening the column leaves the neighboring cells in place. Checked the cut, ray hits, rewind, two shortcuts, shared phase and sample hour at 320, 390 and 1366 pixels. The section illustrates a process, with no estimate of ATP output.

### 27 December · Follow one example from food to a lining cell · [PR 633](https://github.com/vulbsti/BioSim/pull/633)

**Follow fuel** holds the later measurement while a six-step sequence follows a small piece of wall carbohydrate, microbial use, a new product and uptake at the brush border. Drawing one example keeps the two different molecules and the two scales of time distinct. Tested in-place selection and a reversible crossing, a held hour, share and return, and links before arrival or without added fibre at 320, 390 and 1366 pixels. The colored cell and molecule are illustrative. Other forms of fermentation and partners in the community are omitted.

### 27 December · Inspect a piece of food in the colon · [PR 632](https://github.com/vulbsti/BioSim/pull/632)

A torn piece of plant tissue keeps loose strands and a few enlarged microbes attached to its wet edges. Loss of the tagged fibre reduces its size. Removing the tag keeps the living background. Selecting a part now shows the later sample’s water or fibre balance, replacing the small-intestine reading from the earlier experiment. Tested the surface, in-place taps, a change of hour, arrival in the rectum and fibre toggles at 320, 390 and 1366 pixels. The picture illustrates a community and one possible product. The clock does not estimate specific organisms or butyrate production.

### 27 December · Ride the filter with either molecule · [PR 631](https://github.com/vulbsti/BioSim/pull/631)

Tapping a molecule isolates it where it is. **Follow glucose** and **Follow albumin** move with the existing molecules when the clock plays or runs backwards. Both use one instant and an independent local camera. Shaped the mesh, two feet and their connecting strands around the enlarged example crossing. Tested selecting in place, changing riders, sharing a paused view, recovering glucose and returning at 320, 390 and 1366 pixels. These drawings use different magnifications. The gap does not measure selectivity.

### 27 December · Glucose leaves plasma while an albumin stays in blood · [PR 630](https://github.com/vulbsti/BioSim/pull/630)

One enlarged gold ring and an albumin surface from the local molecular package move in the same capillary. Select either to follow its path through the five replay stages. The explanations share a fixed space so shorter text does not change framing. The recovery step opens the first coil on that body minute. Checked the protein stayed inside, the closed wall blocked a pick, direct taps in both molecule centres and the return to the same selection, angle and time at 1366, 390 and 320 px. The PR 627 walkthrough paused on the previous three-item gallbladder catalog. Its exact six-item check and in-place navigation now pass.

### 27 December · A fluid space for the kidney filter · [PR 629](https://github.com/vulbsti/BioSim/pull/629)

The peripheral loop has a lining of flattened cells opposite the filtration slit and a shaded space between, replacing a free sheet below the vessel. The same filtration clock carries a highlighted parcel between surface strands, across the basement network and between feet into that space. Its width uses whole-kidney filtration as a relative cue. The illustrated capsule keeps its shape at lower filtration. The existing rate comparison, pick and navigation checks passed. Desktop, 390 and 320 px tests tapped the cup lining, feet and fluid directly and returned by link.

### 27 December · Gallbladder contraction from outside · [PR 628](https://github.com/vulbsti/BioSim/pull/628)

The FJ2817 copy used in the body and on the organ page now scales around its neck like the copy near the pancreas. The gallbladder graph shows its own store and outflow, including the fastest release in mixed meals. At 20 min, the 75 g mixed example still has 82% of its store. At 2 h it has 22%. This visual deformation uses the existing illustrated volume relation. It does not estimate a patient's organ size. On desktop and phone the round trip to the lining preserved meal time, neck position, duct phase, selected outlet, droplet phase, cut depth and body view.

### 27 December · Explore the source and route of bile · [PR 627](https://github.com/vulbsti/BioSim/pull/627)

Seven new examples cover release at a liver cell, spread along one channel, the bile salt pump, gallbladder section and interior and both secretions on the way to food. Images come from the running viewer. The two duct journeys require a mixed meal when entered locally. The local view remembers the position in the neck when returning from the duct and retains a selected liver channel when entering a cell junction. Search and local navigation passed at 1366, 390 and 320 px with a mixed meal paused at 37½ minutes.

### 27 December · Join the two duct journeys at the meal · [PR 626](https://github.com/vulbsti/BioSim/pull/626)

Choose **Follow bile** from the inside of the pouch or from the selected bile duct. Six stops connect the neck and common duct to the same intestinal opening as the pancreatic journey. Meal time and route position are independent. The bright band disappears at zero release. Checked the exact tip, monotonic travel, selection, quiet and active readings, both entries and the return through multiple scales. The shared wall opening is reconstructed and the timing is illustrative.

### 27 December · Exercise window controls · [PR 625](https://github.com/vulbsti/BioSim/pull/625)

Switch from the pair of live samples to the muscle map. Confirm that a named muscle is visible and the camera stays still. Switch back, enter muscle fibres and return to the same view. The other three experiments keep the hide and show controls.

### 27 December · Look along the folded neck · [PR 624](https://github.com/vulbsti/BioSim/pull/624)

**Inside bile** closes the same cutaway around the observer. Six steps and three jumps in the small section lead along the lining and into an opening in the side of the larger duct. The camera moves with the meal paused. The body, section, ducts and guide share the scale of the sac. At three meal times, centre rays hit the folds, neck, cystic duct and shared duct in order. Checked those taps in the browser, the original cut and camera on return, and control access at 1366, 390 and 320 pixels. Fold shapes, optical haze and travel speed are illustrations.

### 27 December · A gallbladder that contracts around its contents · [PR 623](https://github.com/vulbsti/BioSim/pull/623)

Open it from the organ or the duct network. The outside uses 29 profiles sampled from the atlas. Five picks distinguish coat, folds, bile, neck and duct. A separate cut through the liquid shows the wet lining. Discharge, remaining bile and the meal use the existing fat model. Checked the closed and open centre picks, fixed duct seam, folding wall, peak rate, later store and both routes back. Compared desktop and phone views through to a 320 × 560 viewport. The section and vessels are illustrative. The store is a relative amount.

### 27 December · Two structural views of the bile salt pump · [PR 622](https://github.com/vulbsti/BioSim/pull/622)

The small pump and its enlarged cutaway use the same two registered human folds. ATP and ADP positions are shown with the closed reference. The salt path and change between folds are illustrative. The structural cut, direct selection and held and released states were checked on desktop and phones. After replacing the small marker, a tap could fall through a space between strands. It now hits the small fold as a unit while the larger view picks the exposed structures individually.

### 27 December · Two cells share one passage · [PR 621](https://github.com/vulbsti/BioSim/pull/621)

Seven selectable structures occupy the same section at three magnifications. Changed the lens after observing an obscured salt at the end of the ride on phones and desktop. Rechecked the crossing, a held pump and a direct tap without camera movement at 1366, 390 and 320 pixels. The parent branch retains its selection, time and portal view. This is an illustrated displacement and a local switch. It does not predict a patient’s secretion.

### 27 December · Separate the fine bile network from the incoming blood · [PR 620](https://github.com/vulbsti/BioSim/pull/620)

The green wave over the lobule looked like a second set of blood vessels. The selected channel now exposes the two sides of a cell plate, a branching groove, the larger lined ductule and its open junction. A tap keeps the meal clock and camera fixed. **Trace bile** starts a separate four-step example. Each of the 24 routes has three connected side branches. Verified all joins and direct picks, phone and desktop taps, the local and red-cell clocks, and the return from the ducts. The spread illustrates a mechanism. No local rates or individual anatomy are inferred.

### 27 December · Separate total glucose from the meal’s contribution in portal blood · [PR 619](https://github.com/vulbsti/BioSim/pull/619)

The live lobule labelled 73.6 mg/dL as portal glucose while the liver reported 189.9 mg/dL. The first is only sugar traced to this meal. Plot both on one scale at selection, in the portal branches and on entry to the lobule. The clock now offers jumps to both peaks. In this synthetic example total glucose peaks at 38:30 and the tagged amount peaks at 80:30. Checked the starting values, both jumps, the camera on return, changing nutrient, the water timeline and the whole readout at 320 × 560.

### 27 December · Check heart selection with the current wall opening · [PR 618](https://github.com/vulbsti/BioSim/pull/618)

The older walkthrough aimed below the mitral leaflet after the deeper dissection. Verified direct taps at 320, 390 and 1366 pixels on both valves, both ventricles, a papillary muscle and the left atrium. The camera stays put. Also checked the return from the valve close-up, pulmonary circulation and the routes through the chest.

### 27 December · Keep the abdominal close-ups and the clock visible together · [PR 617](https://github.com/vulbsti/BioSim/pull/617)

At 320 × 560 the old captions nearly hid the abdomen and the bottom row extended past the screen. Keep both comparison values, a clear central view and the control for each sample. The wall slider shares a row with the camera when space is short. Checked both wall positions and sample reach on Meal and Water after four viewport changes, including the smallest supported portrait size. Short landscape still opens the scrolling controls.

### 27 December · Give both feet and hands room between the live samples · [PR 616](https://github.com/vulbsti/BioSim/pull/616)

Narrow exercise and heat views have smaller captions with a chevron. A short screen now uses the space beside the feet for circulation controls. Keep all three routes and both readings. On selecting a leg wall, leave space above the local section for the heart readings. The leader still ends on the same anatomy. Verified control bounds and hit targets while changing viewport dimensions. Checked the leg section on a 320 × 560 viewport and exercised **One circuit** via a blood route. On the smallest meal and water views the wall control and the two longer captions still compete for space.

### 27 December · Keep the torso around the working organs · [PR 615](https://github.com/vulbsti/BioSim/pull/615)

The exercise shader previously removed the central muscle layer even on the back. The opening now follows a pair of coordinates on the existing muscle vertices. A tap samples the same coordinates on the posed triangle. Retain the sides of the chest, neck, flank, pelvis and back. Restore depth at the eyelids and keep the heart distinct through the lungs. The atlas surfaces remain separate, and the opening is a viewing aid. The muscle tint still follows one shared muscle compartment.

A narrow-screen tap on the heart uncovered a competing target in the descending aorta. Subdue vessels at the heart and on the far side of the back. Skip the hidden portion when picking in the overview. The dedicated routes remain available. Compared front, rear and oblique views on the held stride. Checked pectoral, lung, heart and trapezius taps at 320, 390 and 1366 pixels, including camera and stride. The long run pinned to PR 606 expected the old labels after returning from the knee. Both returns now check the eight muscle controls. Independent recognition and comprehension still need review.

### 27 December · Inspect the moving blood from an atrium · [PR 614](https://github.com/vulbsti/BioSim/pull/614)

Selecting the current keeps the camera still, fades the surround and brings up both rates and the chamber volume. Both atria can fill with the inlet valve to the ventricle shut. Later a higher outflow lets the volume fall despite continued inflow. The model uses the existing beat and a representative population of cells. The rate labels are model outputs, independent of the number drawn. Checked the cycle, both rides, selection and return at phone and desktop widths. The longer browser walkthrough stopped at a three-button expectation left from before Inputs. Check all four named controls for placement and reachability at five widths, then re-run the full walkthrough on a pinned build.

### 27 December · A reading at each point in the ride · [PR 613](https://github.com/vulbsti/BioSim/pull/613)

The number and graph previously showed the ventricle for the whole ride. They now follow the same location as the moving camera. They show chamber volume, rate at a valve or pressure in the artery. The vertical scale and units apply to the current quantity. Time is stretched for inspection. Short phones reveal the description of a selected cell without covering the centre of the image.

Compared all five locations on both routes at 72, 138 and 182 beats per minute. Replayed both routes with reversals, selection, a copied link and return at 320, 390 and 1366 pixels. The 320-pixel run exposed the closed description before the layout correction.

### 27 December · Blood before the inlet opens · [PR 612](https://github.com/vulbsti/BioSim/pull/612)

Measured the radial extent of the atrial casts at ten positions along each approach. The near sample turns with incoming and outgoing volume and stays upstream of the flaps. Checked its position and time reversal on both sides. Reduced the light transmitted through distant blood. The leaflet has an attached rim, fine folds, a rougher sealing margin and a continuous seam. The cord tips taper into the ventricular face. In a projection along each inlet axis the earlier closed valve showed tips up to 0.85 mm through a leaflet. The revised sample had none above the 0.01 mm test threshold. This is a geometry check, not a claim about thickness in a person.

Reviewed both rides, stationary atrial and ventricular views and the two sides of the moving valve. The Pulse checks passed along with targeted Body checks. Tested tap selection, ride playback, scrubbing, both leaflet faces, sharing and return at desktop and phone widths.

### 27 December · See blood pass through the openings in the section · [PR 611](https://github.com/vulbsti/BioSim/pull/611)

The four-chamber cut reaches both filling valves. The visible current and the enlarged cells now use the same opening, seam and cumulative volume. A separate current turns within each ventricle. Tissue masks the stream and stays selectable through the cut. Choosing an inlet keeps its cut edges in place. Chamber highlighting fades between neighbouring regions. The cell paths illustrate the solved beat. Cell size, count and local velocity are illustrative.

Reviewed six depths, both sides, both outlets, chamber focus and a partly open inlet at desktop and phone widths. The 15 Pulse checks caught an endpoint mismatch for an opening that spans the beat boundary and passed after correction. Eight targeted Body checks passed, including closure, reversal and switching focus. Browser checks cover in-place selection, chamber entry, a leaflet, sharing the view and returning.

### 27 December · Keep the heart still as the wall opens · [PR 610](https://github.com/vulbsti/BioSim/pull/610)

Dragging across the switch to the section keeps the same camera, canvas and slider. The expanded phone view reserves room for the beat controls on both sides of that switch. The explicit turn to **Four chambers** uses a tighter fit and the volume leaders leave the cut clear. Expanded desktop puts the wall and view controls in one row when room permits. Checked the slider, label hit targets, beat, entry and return at 320, 390 and 1280 pixels, and reviewed the production build at phone and desktop sizes.

### 27 December · See breath direction on the selected branch · [PR 609](https://github.com/vulbsti/BioSim/pull/609)

A second camera draws the chosen airway mesh at the current breath and held stride. It sits across the body from the labels. The tissue stays visible under blue inward and amber outward bands. Selecting the circle enters that named bronchus. Its movement shows phase and direction. It cannot estimate the local velocity.

Checked at 320 and 1366 pixels. Verified flow reversal and rest, direct entry, selected branch ID, breath on entry and return, camera, canvas and experiment time. Fixed a crop after Step back by including the posed torso transform. Removed the brief scale mismatch between the returning canvas and its stationary labels. Reviewed the continued route into the smaller airway with selectable wall and contents.

### 27 December · Identify the airway to each region of a lobe · [PR 608](https://github.com/vulbsti/BioSim/pull/608)

The body preview now offers a choice of five bronchial groups, then two to five individual branches. A label uses a vertex in that named group and follows its breath. The short heading names the supplied region and its lobe. The expanded information and the menu keep the longer atlas name.

Checked the labels in all five groups, a front and a back branch, frame and camera stability and a round trip via Enter lungs. Verified with 320, 390 and 1366 pixel views. Small overlapping marks remain easier to select by caption. These twenty names follow this particular atlas.

### 27 December · Find lobes from a full figure · [PR 607](https://github.com/vulbsti/BioSim/pull/607)

Six landmarks use actual points on the five lobe meshes and the trachea. The points move as the lungs expand. Tapping a caption selects the same site as a direct hit on that part. Selecting a second lobe changes the highlight in place. Choosing the air sac restores the live sections without covering the lung during surface inspection.

Checked every marked point on the frontal whole body and in the chest frame with mouse and touch at 1366 and 320 pixels. Also checked a moving lower lobe, the live window switch, experiment time, camera and front labels at several widths. The labels step aside on side views. Sections and very small views retain the structure picker.

### 27 December · Read the action of the muscle you select · [PR 606](https://github.com/vulbsti/BioSim/pull/606)

The muscle guide now works inside Parts. It follows the same pose as the body. Filtering removes the extra labels until the list is cleared. The selection gives one short action for the paired muscles on the guide. More information and the full atlas list remain available.

Checked the search, elbow and knee actions, heading clearance and reverse-side selection at 320, 390 and 1366 pixels. Selecting the muscle preserved camera, canvas rectangle and experiment time.

### 27 December · Label the muscles being inspected · [PR 605](https://github.com/vulbsti/BioSim/pull/605)

Replaced the unrelated organ pins on the muscle preview with eight front and seven rear shortcuts into the loaded atlas. Both the name and the point can select that precise structure. Its point follows the same weighted vertex through the demo stride. The separate muscle close-up now clears the title and entry control. A record of a stride does not imply a measured signal in every highlighted muscle.

Verified the biceps, rotated the body, tapped the calf, changed stride phase and switched between names and the two live sections at 320, 390 and 1366 pixels. These are selected landmarks. The full menu remains available. See [the tour and sources](TOURS.md#muscle-and-movement).

### 27 December · Travel to the closing pocket · [PR 604](https://github.com/vulbsti/BioSim/pull/604)

The near camera tracks the particle into a closing fold and then stays on the lysosome and nearby droplets. The rolled edge follows the curve of the membrane. The sealed vesicle separates as the surface closes behind it. A local check samples clearance between the enlarged particle and both cut surfaces. Direct picks in the near view, shared links and restoration of a partial opening passed at 320 and 1366 pixels. The shapes and timing remain illustrative.

### 27 December · Follow one modified particle below the lining · [PR 603](https://github.com/vulbsti/BioSim/pull/603)

A section shows blood flowing above the endothelial cells. A selected immune cell folds around an enlarged LDL particle. A sealed compartment crosses the cut cytoplasm, the cargo breaks down and stored lipid grows. Nine parts can be selected independently. The six steps illustrate a pathway over different timescales. See the [model limits](PHYSIOLOGY_MODEL.md) and [tour](TOURS.md#heart-and-blood-vessels).

Checked particle, vesicle, lysosome, droplet and closed surface hits. Verified direct nucleus picking without camera movement, a shared step, return to the selected cap and a separate local coronary example at 320, 360 and 1366 pixels. A phone still needs a closer look at the pocket.

### 27 December · A continuous edge where the fibrous cap meets the deposit · [PR 602](https://github.com/vulbsti/BioSim/pull/602)

The paired sections, Pulse and the selected coronary bend now use shared material coordinates. A variable boundary and taper give the pale cap and lipid-rich region a common edge. The muscle and connective tissue wrap around the same opening. Geometry and picking use the same taper. The local comparison still requires either a scan example or an explicit what-if.

Compared closed, open, isolated and interior views. A geometry check compares the entire cap boundary with the deposit at five cuts and verifies reopening. Checked 15 comparison layouts. Kept the top reading clear of the menu. Fixed a missing Paths label on narrow tablets, spotted while reviewing those captures.

### 27 December · Start a finding from the live body · [PR 601](https://github.com/vulbsti/BioSim/pull/601)

The flask beside **Paths** opens the same input panel from the first body view. Applying an example here keeps the view. Select the result to open the blood samples, artery, comparison of muscle stores or kidney filter. Heat already shows the two evaporation settings in place. A missing hemoglobin measurement and an unknown artery opening get explicit labels. The flow percentage on a scan comes from a simplified branch model. The example cannot assign a deposit to a specific atlas vessel.

Checked the exercise panel at 24 viewport widths, including the narrower phones where the output and window controls initially overlapped. Applied and removed examples, inspected the comparison and returned at the same camera and experiment time. Followed the muscle and kidney shortcuts into tissue. Existing controls stay available inside the organs.

### 27 December · Stop beside a fold and wait for the same mouthful · [PR 600](https://github.com/vulbsti/BioSim/pull/600)

A tap in the esophagus pauses the swallow and marks the level in place. **Watch here** opens a stationary section with a local time range. The marker spans the moving lining and layered cut edge. The same swallow drives **Before**, **Passing**, **Squeeze** and **After**. Upper, middle and lower positions let a visitor compare arrival at different levels. Returning keeps the current instant and recovers the earlier opening, including from a saved link.

Checked the shortcuts for 233 positions × two contents × two opening patterns. Reviewed phone and desktop captures. Exercised picking the lining during a ride, local timing, replay, a shared link and the return to the moving view. A broad browser run expected an old explanation of fewer carriers. Updated the check to require the consequence for the specific sugar that stayed outside. The tissue shading and contraction timing are illustrative.

### 27 December · Let a swallow unfold the lining · [PR 599](https://github.com/vulbsti/BioSim/pull/599)

The internal texture was changing as the tissue moved through it. It now stays with the folds, including at the upper and lower gates. Ridges flatten where the opening widens and become more prominent as the wall gathers again. Compared the previous view with bread and water. The first change hid too much detail. Adjusted the wet surface and small creases before checking again.

At a fixed cross section, measured opening, flattening, closure, recovery and rewind on the surfaces. Six targeted tests and the surface assembly for swallowing and chewing passed. The swallowing browser route includes a click inside, an external view at the same instant, a delayed entry, an air ring and a reopened link. Twelve related previews were regenerated.

### 27 December · A softer bite that holds together through the swallow · [PR 598](https://github.com/vulbsti/BioSim/pull/598)

Each piece initially meets the next along a shared fracture face. Now the same pieces soften as the teeth separate them. A toasted side, lighter torn interior, fine creases, small pores and a wet surface continue with them into the throat and stomach. The small flakes turn with their supporting faces through compression and bending. More individual flakes use a similar triangle budget. See the [model notes](PHYSIOLOGY_MODEL.md#one-mouthful-before-minute-zero) for the illustrated bread example and limits.

Compared the teeth at five moments, four positions during swallowing and four stages of mixing. The surface check samples flake contact and orientation, repeats after seeking and retains the existing tests for tongue pickup, the turn, settling and visibility from inside. The phone route checks selection, the swallow, the same pose on return and the onward flake.

### 27 December · Replay one change at a time, with an explanation · [PR 597](https://github.com/vulbsti/BioSim/pull/597)

In expanded anatomy a phone could show the name of a step and hide the entire explanation. The replay player now uses the same short description on screen with or without panels. The ← and → buttons stop at each authored moment. The longest caption sets aside the space used throughout playback. The first and last steps have clear endpoints. The body experiment stays independent.

Compared frames on a small phone, landscape, tablet and desktop including a gastric fragment, glucose storage, the oxygen circuit, cone, thyroid, finger traces and calcium readings. Rechecked 320 × 568 and 568 × 320 after fixing a clipped last line and the extra readout row. The automated example checks the selected moment, reversal, pausing during play, camera and slider bounds. These were browser viewports.

### 27 December · Moving through the suspended meal · [PR 596](https://github.com/vulbsti/BioSim/pull/596)

A bite breaking up under the liquid had the same hard contrast as the distant stomach wall. Light now falls off through the meal with depth, amount and immersion. A thin wash leaves the two torn edges with flecks that follow the changing current. Seeking joins the same edges again. The liquid colour, optical density and local drift are illustrative. No fluid solver or rate of digestion is inferred.

Compared the before and after views over the split, wider wall view, selected flake and phone frame. Six focused checks included attachment, immersion, rewind and the empty state. Selected the flake at its projected position, rode it through the outlet and verified link, return and replay from the home meal on desktop and phone widths.

### 27 December · Travel beside one release · [PR 595](https://github.com/vulbsti/BioSim/pull/595)

A visitor can choose **Follow juice** from the opened stomach, the inlet or any of the ten corresponding pits in the straightened view. Follow the actual moving bead, pause over its spreading front, enter its gland and return. Switching selection keeps the current camera. A second **Follow juice** is required to change its path. The larger view revealed a pinched cap, a black neighboring opening and film slipping under the lining near the waterline. The bead now rounds according to travel distance and the landing uses both coordinates of the folded sheet.

Compared rendered stops at desktop and phone widths. Tested all ten paths against the folded lining at several levels, visibility in a portrait projection, changing focus without changing the camera, a paused release through the gland and a shared link, restart and returning to the same view. The straightened wall and the cavity share numbered examples and timing. They do not claim clinical registration. The replay holds at 88% before the trail disappears.

### 27 December · Watch a rivulet move the meal · [PR 594](https://github.com/vulbsti/BioSim/pull/594)

The rendered film supplies its two ends, bend and strength to the meal surface. Pigment spreads around the arriving film and highlights move over the crest. When isolating the juice or oil, the lining still hides the edge of the liquid. The pale tracer and ripples are illustrative. They do not measure acidity or change digestive rates.

Compared the inlet, folds, over-pool and cutaway views across wave phases, including isolation and a return to the same instant. Checked wet endpoints against rendered triangles, delayed onset and fading, inactive trails for an empty stomach or water, and in-place selection at 1366, 360 and 320 pixels. The first timing assertion used a point where the film had already spread halfway, so the test now samples its early edge.

### 27 December · Find the sugar route without a shared link · [PR 593](https://github.com/vulbsti/BioSim/pull/593)

**Follow glucose into muscle** is in Explore. **This experiment** uses the existing meal. The example opens a mixed meal at minute 60. **Compare** carries the same sample and phase into the paired membrane. Opening either side brings the visitor back into a tracked crossing at that sensitivity. The illustration credits for PR 592 are included here.

Verified access from Explore, retention of a different meal minute, changing sides, blocked and admitted states, and the return from storage. Reviewed the tracking layout down to 320 pixels.

### 27 December · From one admitted glucose to a longer glycogen chain · [PR 592](https://github.com/vulbsti/BioSim/pull/592)

**Store glucose** becomes available when the tracked sample has crossed. A continuous replay follows the same gold ring through seven stops. The first phosphate comes from ATP. The second arrives before the first is removed. Part of UTP joins the sugar, then glycogen synthase extends a chain. The departing UDP keeps the second phosphate. Four human [protein structures](../public/ATTRIBUTION.md#a-sugar-enters-muscle-storage) give the successive steps different shapes. The energy pathway remains a possible alternative. This storage example leaves the organ totals unchanged.

Checked phosphate order, the last link, inactive and missing sites, the same camera after selecting glucose and carbon 1, the step text on expanded phones, local playback, saved links and the return to the same site and minute. A link changed to the sensitivity where this sample stays outside returns to the membrane. Other molecules, reaction times and tissue position are illustrative.

### 27 December · Travel into muscle with a single glucose · [PR 591](https://github.com/vulbsti/BioSim/pull/591)

At high magnification the fixed view could lose the ring below the membrane. **Track ring** keeps the molecule in frame. The arrows stop at its own five events and playback ends with the ring visible. **At ring** is still a stationary view. In tracking mode one inspection menu clears the bottom of the scene, including at 320 pixels.

Checked the ring position at every percent of the crossing at all ten sites. Reviewed phone, tablet and desktop layouts with panels open and closed. Tested switching sensitivity, inspecting the membrane without retargeting the ride, opening a saved link and returning to the stationary lens.

### 27 December · Compare the same glucose at five moments · [PR 590](https://github.com/vulbsti/BioSim/pull/590)

**Follow sugar** puts both membranes side by side and gives the carrier and its cargo the height of the scene. The scrubber covers the crossing. Each sample has five local stops. Choose a different glucose in the list to move both views together. Ordinary picks stay in place. **All sites** brings back the pancreas and the full delivery sequence.

Checked the timing for all ten samples. Exercised the comparison on desktop, tablet and narrow layouts, including a tap on the glucose on either side, the case where both cells let sugar in and returning to full delivery. The carrier poses and the difference in access at one site are illustrative.

### 27 December · GLUT4 moves around one pocket · [PR 589](https://github.com/vulbsti/BioSim/pull/589)

Each recruited carrier can move between an outward, closed and inward pose. The enlarged glucose ring waits while access changes. At an unmatched site the ring approaches and stays outside. The same example appears in the cell view, the comparison and the illustrated muscle stop. The [source and limits](PHYSIOLOGY_MODEL.md) distinguish the single resolved GLUT4 backbone from the teaching motion. Checked the two openings on the rendered geometry, a tap through the cleft, both sensitivities, the held meal and the shared position. The carrier count and glucose model are unchanged.

### 27 December · Less waiting on the first villus selection and replay · [PR 588](https://github.com/vulbsti/BioSim/pull/588)

Reuse transparent surface programs and move a shared light with the selected material. Counted browser program links in a fresh 360 × 800 Chromium session on an integrated GPU. From the same paused wall the selection needed 3 links instead of 19. Starting a local uptake replay needed 10 instead of 28. First selection took about 1 s and replay entry about 2.5 s with a screenshot included. These are single-run observations under shared load. Compared the untouched lining, four cut positions, blood and lymph examples. Tests also check that the light reaches the chosen site and goes out when leaving the replay.

### 27 December · Keep the chosen villus in sight · [PR 587](https://github.com/vulbsti/BioSim/pull/587)

Tapping [a moving villus](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel~~villus-5676&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1&full=1) leaves its original position and wet edge intact. Surrounding projections remain visible through one another. The two actions move with the side of the frame that is clear. **Follow uptake** uses the same addressed villus and an explicitly illustrated film. The separate teaching section is still available through **One villus**. Checked taps above and below centre, surrounding folds, return position, switching from glucose to fat, entry and clearing the selection. [Absorption routes](https://openstax.org/books/anatomy-and-physiology/pages/23-5-the-small-and-large-intestines) describe the anatomical function of a villus. Uptake readings remain whole-intestine estimates.

### 27 December · Villi anchored to a moving intestinal wall · [PR 586](https://github.com/vulbsti/BioSim/pull/586)

The ridges and shadows follow the actual feet of the projections. Tiny depressions suggest the crypts between them. The visible wet edge uses both triangles of each moving liquid cell. Compare [the same wall before a meal](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=0&organ=gut&view=tunnel&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1&full=1) and [at 24 minutes](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1&full=1). Checked the surface, roots, contact and movement with water and food. Replayed the routes into the blood and lymph and the state before absorption. Kept sites used for close inspection stable. The rendering adds no new measure of absorption.

### 27 December · A live section at the selected pelvic vessel · [PR 585](https://github.com/vulbsti/BioSim/pull/585)

The leg view uses the same junction geometry, cell streams and side as the interior. Scrub the small window, compare arterial and venous views at corresponding locations, then open the circle. A nested link keeps the outside window separate from the local replay. The body view now dims other vessels more strongly during selection. A ring marks the chosen pelvic wall. Explore offers the interior under **Blood vessels** and **Step inside**.

All six anchors were checked within one model millimetre of their recorded paths. The right-hand 71% supply position mapped to 29% on return. Verified opening, return to the held camera and stride, saved links and neighboring thigh and calf views at 1366, 360 and 320 pixels. Inspected both sides on a phone layout. Generated 222 previews. The interior remains a local illustration.

### 27 December · Two open passages at the pelvis · [PR 584](https://github.com/vulbsti/BioSim/pull/584)

The arterial split and venous join are fitted to six atlas paths. Watch cells divide around a central ridge or return toward you. Use the travel controls independently of selection. The reconstruction skips small branches. Its display speed responds to muscle blood flow. Cell size, pulse timing, surface and camera travel are illustrative. See [model notes](PHYSIOLOGY_MODEL.md#one-oxygen-circuit).

Tested the eye and cell clearance at 301 positions on each of four paths, signed motion with two flow inputs, reversible seeking and nested links. Inspected both directions on a phone layout and desktop. Selecting one branch initially illuminated a strip on the opposite wall because numeric region identifiers were interpolated. Matching each vertex before interpolation removed the false ring. Checked tapping, travel choice, replay, bookmark and return in browsers at 1366 and 360 pixels.

### 27 December · Put the blood trip on the opening exercise screen · [PR 583](https://github.com/vulbsti/BioSim/pull/583)

Start from the oxygen samples on the full figure. Starting from the highlighted return restored that direction, the camera and minute after a detour. The trip is also under **Explore → Blood vessels** with its own rendered preview. **This experiment** keeps the current exercise and prepared inputs. Other experiments can try the stand-alone exercise. A reduced-motion preference starts the direct shortcut paused.

Reviewed placement across widths from 320 to 1536. Verified the return and the local gallery path at 1366 and 320 pixels. Checked eight matching unit cases. The generator produced 221 previews. The shortcut uses the full-figure pair layout. With close-ups hidden, **Oxygen transfer** still offers the route.

### 27 December · Stop in the lung, valves, artery, working muscle or venous inlet · [PR 582](https://github.com/vulbsti/BioSim/pull/582)

The circle opens a local view for all seven steps. A selected structure can be entered separately while the red cell is elsewhere. The parent address holds the outer phase independently from the local beat or tissue time. A return within this visit also restores the camera. The lens now changes to a whole-body return sample in the right heart. The lung and circle share a content calculation. The muscle entry looks across the vessel wall so the transfer toward a mitochondrion is visible.

Reviewed the inner views on desktop and phone layouts. Checked all seven stops, local oxygen agreement, selected muscle at an unrelated phase, shared link and return on 1366 and 360 pixel screens. Rechecked junctions, sample change and valve timing. The local examples represent the structure or a named portion of the route. Going inside along the long artery and vein opens the aortic arch or the venous inlet. No recorded cell is being tracked.

### 27 December · Connect the lung and working thigh through both sides of the heart · [PR 581](https://github.com/vulbsti/BioSim/pull/581)

The lens follows a changing sample of blood around one illustrated trip. Four atlas tracks use parent contacts through the left lung, aorta, left thigh and vena cava. Chamber paths meet the simulated valve openings. The capillary gaps have a magnified example without a made-up vessel. The oxygen pair area uses the incoming and outgoing sample from the whole skeletal muscle bed. A reduced hemoglobin example changes both, with a small remaining symbol even at 20 mL/L. Details and sources are in the [model](PHYSIOLOGY_MODEL.md#one-oxygen-circuit).

Checked graph contacts, continuity, valve state at three rates, oxygen loading and rewind. Followed the entry, selection, linked return and changed input at 1366, 360 and 320 pixels. Reviewed images during both heart passages and exchange. The first pass hid a chamber and clipped the lens against a panel. Adjusted the near structures and placement before release. This is an enlarged example on an illustrative clock. The atlas and samples cannot locate a person's capillary paths.

### 27 December · Eyes in Explore · [PR 580](https://github.com/vulbsti/BioSim/pull/580)

The retinal surface, patch and response have previews from their 3D views. The retinal view joins Step inside. **This experiment** preserves selection, time and lens across jumps through the catalog. Checked the rendered cards and all three destinations with a mixed meal on desktop and touch. The generated set now contains 220 images, including the 172 examples.

### 27 December · From light to release · [PR 579](https://github.com/vulbsti/BioSim/pull/579)

**See signal** follows any one of the cones into a slow shutter replay. Switching the chosen receptor preserves the moment. **At gates** and **At release** magnify opposite ends. In the focused sample the central gap remains dark when the stripes illuminate their cones. Test the same contrast after softening the lens. The membrane shutters, voltage colours and release events share one ordinal response. No recordings or measured channel counts are implied.

Verified order, dark control and geometry, touched both sides of the release contact, compared images and opened a shared gate view on 1366, 360 and 320 px. The walking check passed again with the cone spacing import qualified. Broader browser checks on PR 577 continue with the updated list from PR 578.

### 27 December · What a patch of cones receives · [PR 578](https://github.com/vulbsti/BioSim/pull/578)

A **Cone cells** entrance from the retina keeps the pupil and lens. Each of 621 selectable cones samples two narrow bands. Relative exposure changes across the actual apertures. Turning the patch shows a row in profile while retaining the selected cone. Reduced perspective after the first render made the stripes appear to converge. Added **Soften** to make a small lens error easy to try on touch. The example omits diffraction, neural response and any acuity prediction.

Checked light conservation across the full image, aperture and focus effects, all principal selection paths, a retained off-row cell, and restoration of the selected cone and angle via **Link to this view**. Browser checks at 1366, 360 and 320 px. The PR 576 browser run found a stale list of stomach activities. Added both new saliva routes to that expectation.

### 27 December · Keep the lung still when exposing the branch and its blood supply · [PR 577](https://github.com/vulbsti/BioSim/pull/577)

The added pleural route had made the lung toolbar wrap to a third line. Reproduced a 15 px overlap at 320 and 360 px and a 32 px jump at 711 px. The general **Follow air** and **Pleura** positions now become **Enter branch** and **Blood supply** when the corresponding structures are available. Clearing the selection restores the general actions.

Measured the drawing area and controls at 13 widths from 320 to 1366. Verified no shift or overlap for the lung, lobe or a paired airway. The existing test that caught the issue passed again. Checked lateral selection, reversal and entry to the named bronchus at 36% of a breath.

### 27 December · See where light lands in the right eye · [PR 576](https://github.com/vulbsti/BioSim/pull/576)

Replaced the loose retinal spokes with a shared artery and vein tree on the curved surface. The nerve now leaves at a separate nasal and superior disc. **See retina** travels inside. The fovea, disc, retinal surface and two vascular trees are selectable in place. The gold footprint follows the same optical calculation as the lens view. See [model limits and sources](PHYSIOLOGY_MODEL.md#light-on-the-retinal-surface).

Checked the vessel geometry and central gap, changed focus, inspected named structures, returned to the original camera and restored the link at 320, 360 and 1366 pixels. Production also passed the pupil and lens trip at 360 and 1366. A separate browser run pinned to PR 574 found a new lung layout failure, reproduced on the current app.

### 27 December · Find the cheek, chest and both heart rides in Explore · [PR 575](https://github.com/vulbsti/BioSim/pull/575)

Kept the current area, system or search when changing to **Step inside**. Added direct visits to the parotid gland, cheek outlet, pleura, liquid between the linings and both ventricular rides. The timed collection belongs only to the example. A local gland visit carries an existing collection back to the cheek.

At PR 574 the full Body test run found that the parotid was in the area list without a destination. Adding its working entry repaired that test. Verified the one-to-one mapping and 217 previews, including 169 Explore examples. Inspected 25 interior cards and the filtered lung views at 320, 360, 980 and 1366 pixels. A local browser trip retained the meal, dose, time and sensitivity comparison through both heart rides, cheek, gland, lung lining and return to the ribs.

### 27 December · Show a timed single-duct collection at the bite · [PR 574](https://github.com/vulbsti/BioSim/pull/574)

Two fictional two-minute collections change the saliva leaving one stimulated parotid duct. The other glands, chewing motion and enzyme example stay independent. Removing the collection leaves an unmeasured illustration. See the [outlet notes](PHYSIOLOGY_MODEL.md#one-bite-from-cheek-to-teeth).

The strand was half as wide for the lower rate, with the same food coordinates. Checked missing and mismatched observations, rendered both states and tested the selector, record, gland trip and links at 320, 360 and 1366 pixels.

### 27 December · Follow the film to one moving piece of food · [PR 573](https://github.com/vulbsti/BioSim/pull/573)

The opening at the left second upper molar now sits in a fold of cheek lining. **Saliva → At opening** brings the visitor into the existing mouth. The wet film reaches one surface point of a food fragment as it moves between the teeth. The isolated duct remains visible along the cheek and the inside gland view keeps the same chew.

Checked multiple positions through the crush, opening, gathering and reverse scrub. A geometry test measures both ends of the liquid strand using the loaded reference and the moving food mesh. Tapped the rim and selected food, then checked gland entry, saved link, return and **At teeth** at 320, 360 and 1366 pixels. The magnification and fluid motion are illustrative.

### 27 December · See the origin of saliva on the same chew · [PR 572](https://github.com/vulbsti/BioSim/pull/572)

**Saliva → Inside gland** opens a cut through a serous acinus and ducts in the parotid. Secreting cells face the central space. Granules flatten, an amber streak enters the fluid, and the flow continues between the duct cells. **See the cheek duct** leads to the existing route out of the left parotid. See [one bite](PHYSIOLOGY_MODEL.md#one-bite-from-cheek-to-teeth) for the anatomy and the limits.

Rotating the first cut exposed a gap behind the cells. Rebuilt the covering with a shared external contour and checked the side, back and partly open views. Tested picking fluid, acinus and duct from the canvas, release, replay reversal, a saved link and the handoff through the cheek and teeth to the starch view at 320, 360 and 1366 pixels.

### 27 December · Look along the wet pleural surfaces · [PR 571](https://github.com/vulbsti/BioSim/pull/571)

**Inside film** keeps the same breath and follows the shared outward motion. The borders of the two layers slide relative to each other. Turn toward the lining or select a sheet, its short projections or the fluid. Cell geometry is illustrative, the film widened and the liquid tinted to convey depth.

Visual review caught the far surface disappearing on selection and the rib route being lost after a second visit. Retested contact, the central fluid pick, both tissue picks, the scrubber, angle stability, section opening, shared link and return. The room was exercised at 320, 360 and 1366 pixels. See the [cell and film references](PHYSIOLOGY_MODEL.md#chest-wall-motion).

### 27 December · Follow the rib and lung surfaces on one breath · [PR 570](https://github.com/vulbsti/BioSim/pull/570)

An enlarged cut shows two ribs, intercostal fibres, both pleural surfaces, the fluid and recessed air spaces. The marks lie on the two moving tissues. The illustrated film keeps the layers together. The independent section slider exposes the interior. See the [breathing assumptions](PHYSIOLOGY_MODEL.md#chest-wall-motion).

Checked both entries, rib and lung taps, six selections, the change from end exhalation to peak inspiration, the scrubber and the return to the original rotated muscle view. Tested at widths 320, 360 and 1366, with a link round trip on the latter two. The geometry test checks fluid contact at multiple phases. Rib shape, motion and thicknesses are teaching examples.

### 27 December · Watch gland fluid reach the surface · [PR 569](https://github.com/vulbsti/BioSim/pull/569)

A band travels along the inside of the gland’s coiled tube and duct. The film starts to spread as it reaches the pore. A previous bead can still drain when the next pass begins. Both controls seek the same cycle with the start set to secretion or arrival respectively. The enlarged timings are illustrative. Changing evaporation still compares cooling at one instant. Tested both directions of scrubbing, gland entry at a held phase, link restoration, return and the evaporation comparison. Checked spacing at fourteen screen sizes and ran the targeted gland and wetting tests.

### 27 December · Restore separate views of secretion and evaporation · [PR 568](https://github.com/vulbsti/BioSim/pull/568)

Two live windows on the same sweat gland were placed on top of one another after their previews loaded. The gastric gland and sweat gland used the same control name. Only a gastric specimen now uses the position intended for the stomach. Confirmed the two projections at seven screen sizes, with independent selection and entry on desktop and touch, plus the gastric taps and returns. Added a check for separation after the wetting control appears.

### 27 December · Compare a vessel from the same place in two openings · [PR 567](https://github.com/vulbsti/BioSim/pull/567)

Choose **Compare inside** on the scan example. The rings follow each local lumen center, including the offset over the deposit. A common axial station drives the two end-on views and area readouts. Each keeps its own flow and cell travel. Close cells are enlarged illustrations. The pulse artery uses the same close cell treatment. Switching to LDL alone removes the second sample and the inside comparison. Returning to the scan or from the muscle restores the station. Verified direct cell or wall selection, keyboard selection, rest and effort, the no-scan case, the two muscle views, and sharing the position at desktop and phone widths.

### 27 December · Stop in the same vessel to compare meal samples · [PR 566](https://github.com/vulbsti/BioSim/pull/566)

The replay had kept travelling under Inputs, during a clock scrub and alongside the timeline. Inputs, Guide and the other shared pauses now hold the route. Starting the experiment clock or changing the blood sample also stops travel. Playing the route holds the meal time. Verified those actions and the glucose and amino acid routes at 1366 and 360 pixels, including muscle entry and return and link restoration.

### 27 December · Keep the openings available when comparing the fold and its contents · [PR 565](https://github.com/vulbsti/BioSim/pull/565)

A real tap on the first pit after selecting the lining opened a mucus sample. The inset had covered the pit. In the wall view the gland and film sit on the opposite side below the openings with room for the caption. The expanded cutaway keeps its existing placement. The original sequence now selects pit, meal, lining and the same pit at 1366 and 360 pixels. Checked opening and returning through the inset, preserving secretion time, revisiting individual pits and tapping the magnified current.

### 27 December · Place the blood comparison inside matched cell sections · [PR 564](https://github.com/vulbsti/BioSim/pull/564)

Two biconcave membrane models turn and open across the enlarged protein fields. The same clipped surface determines whether a click reaches a molecule. Sample shape and count are fixed. Protein symbols compare concentrations in equal blood volumes. Oxygen pairs and surface tint follow the existing saturation samples. The hemoglobin label says **Assumed** when the only supplied result is ferritin. The opening, time and selected location survive a shared link. The cell opening is an explanatory view, with no inference of cell morphology from a blood test.

Held the exercise minute, switched samples and checked the covered and exposed targets by ray and pointer. Verified a partial link, protein entry and return, the missing value and a stationary image when frozen. Verified both samples at desktop and touch sizes, and checked control spacing from 320 × 600 to 1366 × 768.

### 27 December · Follow food past the liver into muscle · [PR 563](https://github.com/vulbsti/BioSim/pull/563)

The portal branches and the blood total now offer **Track glucose** or **Track amino acids**. A broad front follows the same vessel walls from the small intestine into the liver, through the pulmonary circulation and out into arteries. A moving emphasis and five simultaneous readings distinguish inlet, outlet and mixed blood. At the far end, actual limb surfaces appear with the fibres' current stores. Enter a glucose or amino acid sample there and return to the paused map. The replay uses distances along the atlas and the existing illustrated mesenteric extensions, with deliberately stretched timing. It changes no masses, flows or concentrations. Branches use the relevant compartment sample. The reading gives no individual vessel measurement.

Checked the nine stops, advancing, holding, reversing direction with the slider, reopening a link, switching nutrients, both tissue visits and a zero-meal instant at desktop and phone widths. Reviewed the mixed-meal entry with both tissue windows. The 320 × 600 review exposed and resolved a play-control overlap. The long browser run also exposed a test that counted controls before both tissue windows were ready. It now waits for both sliders and both projected windows, retaining the reachability and overlap checks at six sizes.

### 27 December · Continue from the wall without leaving the expanded view · [PR 562](https://github.com/vulbsti/BioSim/pull/562)

Once a visitor reached the far side of the villus, the next place was only available on a side panel. Put the destination beside the crossing, for both a local sample and the separate villus. From the same tip the glucose and amino acid routes reach the portal vein. Fat reaches the duct. The water example returns to gut veins. Verified opening both downstream structures and returning through the map on 1366 × 768 and 360 × 800 screens. The route retains the body minute and restores the paused crossing independently. It illustrates possible paths without tracking an individual molecule.

### 27 December · Reveal blood and lymph in the living fold · [PR 561](https://github.com/vulbsti/BioSim/pull/561)

[Vessels beneath a wet villus](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-27321&pose=0,0,1,0,0,0&angle=beside-leaf-27321&cut=91&phase=1&full=1&still=1). With panels open or hidden, inspect a wet tip and reveal its vessels without moving the camera, stopping the wave or replacing the surrounding tissue. The open section and the fold use the same supply, return, small branches and lacteal. The moving cells are enlarged examples. Use the wave to change the contact. Selecting a vessel guides the separate local transfer replay and the whole-intestine reading. The water example carries no added fat droplets.

The PR 560 unit run exposed a second stale probe hitting the fold after the viewpoint change. The corrected ray and both browser sizes select the same visible neighbor. Verified camera, clocks, reversible film clearance, retained section, link, a direct blood vessel tap, switching to lymph and back, water and mixed-meal crossings at 1366 and 360 pixels. The clocks illustrate local flows. No single-tip rate is assigned.

### 27 December · See the liquid against a single villus · [PR 560](https://github.com/vulbsti/BioSim/pull/560)

[Beside a wet fold](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~flake&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100&full=1). The closer wall view looks across the selected tip with a shorter distance down the bowel. The previous row no longer fills the near side of the frame. Subsurface loops are surface shading. Contact lighting uses a soft approximation of the tapered tip. The contact state and bright rim still come from the moving mesh triangles.

Observed the same tip above and touching a meal. Water lands on a different fold on the narrow phone view and submerges it before the surface falls. Verified both transitions, direct neighbor selection, retained camera, wall link, open section and rejoining flow at 1366 and 360 pixels.

### 27 December · Stay inside from the stomach to the first bend · [PR 559](https://github.com/vulbsti/BioSim/pull/559)

[Through the outlet](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=83&phase=.68&still=1&full=1). The cutaway names where each entrance leads. From inside, ride a flake or the water pulse at the current wave phase, including after repeated contractions. Use Full bend to see the same wave in section. Only show the ride during outflow. Watch sorting still compares the returning crust with the passing piece. The entrance, outlet and bend are separate registered or illustrative views. The wave and experiment carry across, without a claim of continuous patient geometry.

Observed the cutaway, outlet, moving portion, ducts, folds and wet villus at desktop and phone widths. Checked the four surface selections, pump phase, return camera, links, water route and zero-flow fallback at 1366 and 360 pixels.

### 27 December · Separate stationary views from red cell journeys · [PR 558](https://github.com/vulbsti/BioSim/pull/558)

The menu now groups the eight chamber views apart from rides and indicates the destination in motion. The full browser walk pinned to PR 554 had stopped on this menu. The check tried to use a heartbeat dial while the ride timeline was active. Keep the eight distinct stationary camera checks and verify both routes using their own time control and handoff to the heartbeat. The walk resumed from this point.

Replayed the fixed views, both travelling views and the change back to a stationary valve at desktop and phone widths.

### 27 December · Navigate inside the curved stomach · [PR 557](https://github.com/vulbsti/BioSim/pull/557)

The map uses the resting contours of the stomach, the level of the current meal or drink, and the frontal position of the moving camera. Drag along its path with the mouse or a finger. Keyboard control and the original slider share that position. The marker disappears for tissue inspection. The outlet is a separate straightened illustration with no precise position along this path.

Checked touch and mouse travel, keyboard return to the top, selection and clearing, leaving and re-entering the cavity without changing the meal or contraction. Reviewed the map over the scene in both layouts. A panel check at 360 pixels caught the actions moving the image by 36 pixels on selection. The action rows now share space. Switching among the map, juice, contents, folds, inlet and oil preserved the viewport at nine widths from 320 to 1366 pixels.

### 27 December · Magnify the current and mucus at the wet lining · [PR 556](https://github.com/vulbsti/BioSim/pull/556)

Select gastric juice or a fold while contents are present. The window follows a point on the current liquid surface. Open it to inspect a passing microbe or the section through mucus. Enter and return with the local replay paused at the inspected instant. These samples use an independent illustrative clock. No microbial presence or type is inferred. A numbered pit still shows the gland which contributes juice.

Checked the returning sample and unchanged gastric contraction, separate mucus section, water without food and previous outlet and tear route on desktop and phone. Reviewed the overlay at widths from 320 to 1366 pixels, including a short screen with the explanation expanded.

### 27 December · See a gland at the opening that receives its juice · [PR 555](https://github.com/vulbsti/BioSim/pull/555)

A pit selection on the curved wall or straightened fold projects a live gland from the actual moving rim. Follow the stream and open the gland at the same phase. Inside the gland, the magnifier looks back at the fold. These are enlarged representative sections with illustrative timing. A selected opening never determines a person's secretion rate.

Desktop and phone browser checks select an opening, scrub the local wave, open its gland, change phase, return, select a second pit and clear. The camera and viewport stay fixed while selecting. Visual checks include the cutaway, the fold and the view through the inlet.

### 27 December · Use the body before every tissue has loaded · [PR 554](https://github.com/vulbsti/BioSim/pull/554)

Separate the first frame of the body from preparing the GPU programs and geometry for each working section. Keep the labeled previews selectable. In a cold desktop test the body became available at 7.9 seconds, compared to 11.6 seconds before. It still took roughly 14 seconds for all three sections to finish on this system. Startup can still block on GPU and atlas work. Checked early air-sac entry and return at the same phase, keyboard, camera and time, a delayed model and a water crossing. The full run at PR 544 also exposed two timing assumptions. The water preview can precede the camera, and both 7 and 8 percent have the same stomach label. Wait for the requested frame in both checks.

### 26 December · Reach a working vessel directly from the walking view · [PR 553](https://github.com/vulbsti/BioSim/pull/553)

Use the same posed path to name and pick a wall on the overview. It opens its direction, the anatomical name, its job and a representative exchange or pump example. A repeated tap or Clear returns to the unfiltered view. A route opened explicitly still clears to that route. Keep the margin small where the muscle and both vessels compete for the same few pixels. Smaller pulmonary branches are reached via a single route. Verified direct artery, repeated tap, vein, Clear and adjacent muscle on a fixed step at 1366 and 360 pixels, checking camera, stride and beat.

### 26 December · Hold the stomach and its controls steady · [PR 552](https://github.com/vulbsti/BioSim/pull/552)

A full browser run exposed a 32 px shift at 320 px. The extra food-splitting action needed a third row that disappeared on selection. The starting five actions now fit the same two rows as the four contextual actions. A related 34 px shift appeared at 521 px where actions switch to one line. Checked camera, canvas, depth slider, wave slider and explanation while selecting a bite, meal, gastric juice and folds across nine widths from 320 to 1366 px.

### 26 December · Both sides of the heart drive the walking view · [PR 551](https://github.com/vulbsti/BioSim/pull/551)

At the same simulated heartbeat the pulmonary veins, left ventricular outlet and systemic arteries use their own traces. Returning blood and the pulmonary circuit use the other side. The directional crest follows the signed path on each mapped wall. Its movement by the valve follows ejected volume while downstream movement can continue. The widths, colors and light are display choices. Inspect **To legs** or **To heart** without disturbing the beat. The view link retains both phase and foot position. Reviewed rest and exercise, close and distant, on the walking mesh. Checked both route switches, saved view and resume at 1366 and 360 pixels.

### 26 December · The heart between lung and muscle · [PR 550](https://github.com/vulbsti/BioSim/pull/550)

The exercise overview adds a small section through the same animated heart. It selects in place and has a separate shortcut into the ride. The reading gives beats per minute at the selected effort. Motion is slowed for inspection. The cue follows the moving chest. The render target belongs only to the additional close-up, so the two larger samples stay at their own resolutions. Short screens keep the ride action. Checked selection, entry, stopping at the valve, stepping off and returning to minute eight on desktop and phone layouts. In one pair of short server browser runs the overview averaged 35 frames/s with the section, against 35 and 39 without it. Real device performance is open.

### 26 December · One red cell through two working valves · [PR 549](https://github.com/vulbsti/BioSim/pull/549)

Choose blood in a ventricle and then **Ride a cell**. The travelling frame holds an enlarged cell through the inlet, turn and next ejection. Both journeys end in the vessel, with the other blood continuing around the bend. Tap the tracked cell, scrub backward, share a stop or step off. The journey illustrates direct passage. It does not predict the fate of a particular cell. The slider begins at filling, carries the beat across zero and slows rapid movements.

Thirty-one targeted tests passed, including five heart rates and both sides. A separate geometry check sampled 8,100 positions near moving valves, including camera positions, without finding a leaflet overlap there. The check does not cover every tissue surface or free orbit. Reviewed inlet, turn and outlet sequences on both sides at 1200 and 360 pixels. Playback, touch selection, saved position, stepping off and arrival passed in Chromium at 1366 and 360.

### 26 December · Pick the blood, keep the instant · [PR 548](https://github.com/vulbsti/BioSim/pull/548)

Inside either ventricle, tap an enlarged cell or use **Blood**. The chamber outline, supports and valves become translucent. The graph switches to blood volume. The inlet and outlet each show flow through that valve. Turn back toward the tip to compare the fullest point with what remains. The sample keeps its side-specific title, volume and reference when the camera turns. **Section** returns to the corresponding chamber. Selected volume and tip controls stay legible in expanded mode.

Twenty-five focused checks passed. At 1366 and 360 pixels the browser touched a cell over a closed cusp, verified the unchanged eye and beat, scrubbed into ejection, turned toward the other valve and reopened the same blood from a saved link. The tip, ridge and recess test also passed at both sizes. Reviewed narrow widths down to 320 pixels. In short landscape windows the regular scrolling layout still puts some controls below the fold.

### 26 December · Blood stays visible between valve pulses · [PR 547](https://github.com/vulbsti/BioSim/pull/547)

Enter either ventricle and compare inlet, outlet and the tip. The volume in the rolling stream follows each chamber's starting volume, accumulated inflow and ejection. An enlarged red cell at a valve need not be the same one at the tip. This is a view of ongoing motion in blood between openings, without an inferred residence time. Selecting a leaflet or support clears the sample for inspection.

Seven focused checks passed. Each ventricle was sampled across 42 phases at 72, 138 and 182 beats/min. All 24,495 enlarged discs cleared the reference casts, with at least 2 mm to spare before wall motion. A separate sweep near each moving valve found no contact with the closed or opening sheets. Reviewed all six interior views at three phases. Playback and tip comparisons passed at 1366 and 360 pixels.

### 26 December · Cross the actual opening at the valve · [PR 546](https://github.com/vulbsti/BioSim/pull/546)

Cells in front of the aortic cusp can project against it while remaining clear in depth. A three-dimensional probe also found genuine clearance problems at the inlet leaflets during partial opening. Both inlets and outlets now steer the stream from the common seam into the open ring. The downstream pulmonary split is unchanged. Valve flow still determines forward travel.

Seven focused checks and all 15 Pulse tests passed. A repeatable regression compares enclosing radii to the actual interpolated triangles in 16 positions across four valves. A separate sweep of 490 phases at 72, 105, 138 and 182 beats/min checked 103,816 cell positions near those leaflets after the shared wall deformation, with no sampled overlaps. It does not test collisions with all other anatomy. Inspected both inlets in motion. Production desktop and phone-width checks scrubbed all four valves closed and back at the same pose and flow. The browser gallery check now covers the extra liver view and checks unique scenes.

### 26 December · See the whole chamber from within · [PR 545](https://github.com/vulbsti/BioSim/pull/545)

The camera used to occupy 850 by 490 pixels in the middle of a 1366 by 768 view. The expanded interior now fills the entire 1366 by 676 area above the experiment timeline. The phase and direction controls share the edges with the valve reading. Small screens keep the rate above the beat. H hides the controls and Escape restores them. The section, exterior and side-panel views keep their own camera framing.

Checked at widths from 320 to 1366. Browser checks at 1366, 1024 and 360 cover the open outlet and positive flow, the valve reading clear of the chamber menu, the full frame without controls, the same phase at the muscle tip and inlet and the return to the cut. Inspected the mitral cord from its attachment and from the inlet.

### 26 December · Let someone enter a working tissue before all the anatomy arrives · [PR 544](https://github.com/vulbsti/BioSim/pull/544)

The first screen used to show a different control layout with floating labels. The opening screen now has the experiment bar and two entry buttons in their final positions. The initial stills are sample renders. A preview badge appears where it fits. When no pictures are installed the entry names still work. The live cells and sliders replace them as the geometry becomes available. Preparing the active pose also avoids linking five unused graphics programs in the profiled walking example.

Tested with the anatomy chunks held back. Choose Meal, open Stomach and reach **Watch food split** before the atlas can finish. Return to the live overview after releasing the files. Tested at 1366, 360 and 320 pixels including a short 600 px viewport. The complete model still transfers about 50 MB on a fresh visit and the graphics driver can still block the first live frame for seconds. A separate attempt to prepare the two close-ups in advance was dropped after timing it. The older browser check for the leg menu now verifies the trunk and leg groups separately from the added pulmonary groups.

### 26 December · Follow the liquid right up to one villus · [PR 543](https://github.com/vulbsti/BioSim/pull/543)

The moving seat now offers **Meet the lining** when it reaches the folds with a visible villus at the liquid edge. It uses the same camera and surface check as direct picking. **Open this villus** keeps that structure and the current experiment minute. Scrubbing away from the folds withdraws the offer. A user-selected structure keeps its own actions. A contact line shows wetting, not uptake.

Production desktop and narrow touch browser checks passed for both a meal and a drink, including leaving and revisiting the folds, holding the same portion time and opening the selected villus.

### 26 December · A short route from launch to the split · [PR 542](https://github.com/vulbsti/BioSim/pull/542)

Watching the opening sequence on a narrow screen exposed a six-action route with an easily missed split. The new action opens at the joined edge, uses the local wave at one third speed and pauses with the two parts in view. Ride flake starts the trip from this hold. Selecting a piece manually still leaves its own phase and camera alone. The angle above and below the meal has its own slider position. Thirteen focused tests passed. Both browser sizes used the launch controls, replayed, rode, scrubbed, returned and verified the early meal without outflow.

### 26 December · Stay with the villus as a wave passes · [PR 541](https://github.com/vulbsti/BioSim/pull/541)

Hold the viewpoint on an actual folding patch and watch the liquid rise and recede. The signed clearance uses the moving surface triangles. Changing the selection leaves that viewpoint alone. Tested 25 related cases including food and water contact and travel along the passage. Both browser sizes opened a selected projection, returned to it, tapped a neighbor, rejoined the stream and reopened the saved angle and phase. Vessel patterns at this scale are illustrative. The separate tissue view shows a possible route through the lining.

### 26 December · The edge disperses into the first bend · [PR 540](https://github.com/vulbsti/BioSim/pull/540)

In the section and the inside view, regions of a wet food flake break up and drift with the moving surface. The core persists and the crumbs remain in the lumen. Checked 21 focused tests and the interaction in two browser sizes including a real hit on a detached piece. Rewinding restores the geometry and generated crumbs. Water and a meal before outflow have neither.

### 26 December · Stay with the returning fragment · [PR 539](https://github.com/vulbsti/BioSim/pull/539)

**Follow crust** switches to the moving surface of the already selected piece. The height control changes viewing angle and the route remains shareable. A first version crossed the moving liquid during the wave. The revised camera stayed on the liquid side with the crust pickable over 225 samples, including late meals. Portrait framing keeps the two pieces clear of the controls and leaves the explanation under the part name. Both screen widths exercised a touch or click on the pale tip, a round trip through the outlet and a saved view.

### 26 December · Follow a flake from the moment it separates · [PR 538](https://github.com/vulbsti/BioSim/pull/538)

The submerged view now starts with a soft edge on the returning piece. Crumbs bridge the moving pair and disperse as the pale flake peels off into the current. The camera stays put during selection. Six focused tests exercise the motion and crossing. Browser checks touched each piece at 1366 and 360 px, paused at the four stops, followed the outgoing piece past the ring, returned and checked a minute without outflow. No mechanical force or amount is inferred from the rendered fragments.

### 26 December · Take a side stream back to its origin · [PR 537](https://github.com/vulbsti/BioSim/pull/537)

- Each arrival now has a real incoming edge on the illustrated lobule. Checked the physical meeting point for 353 route and junction combinations on 74 paths. This covers one representative side stream at each join.
- Followed the new Explore entry in a 45 g example at 39 min on desktop and phone. The next junction lies at 62% along the original path and 65% along the incoming one. Switched to that branch, entered it and came back to the same experiment time.
- Refreshed the two liver previews and generated 210 images. A local visit keeps the current experiment and retains a selected route. A separate example supplies its own meal.

### 26 December · Look along a liver sinusoid from behind a red cell · [PR 536](https://github.com/vulbsti/BioSim/pull/536)

- Enter from the overhead ride and switch back without moving along the route. The inside view keeps all the junctions and their direction. Turning or selecting a cell or the wall holds the camera in the vessel. Return from the larger crossing example at the same moment.
- Verified junctions against all 74 example paths. Tapped the two surfaces, reached glucose crossing and came back, changed inlet, scrubbed through drainage and returned to the network on desktop and phone. Kept the expanded desktop description out of the way of All channels when the marker returns.
- The wall is an illustration. The curves are gentler here, the fenestrae enlarged and the incoming cells representative. The slider belongs to one ten-second replay.

### 26 December · Travel with a red cell between intact rows of liver cells · [PR 535](https://github.com/vulbsti/BioSim/pull/535)

- A tap in the section still isolates the chosen route at the same camera. During travel, restore actual surroundings and depth. Both inlets join one cut with no pipe cap. Neighbours are pickable at their own positions, even over the large openings. The surrounding cells carry a finer store signal.
- Checked 90 centre rays across six routes including the portal and arterial mouths, forks and drainage. Checked the adjacent cell handoff at 1366 and 360 pixels. This remains a magnified slice through a representative network. The view down a channel is outstanding.

### 26 December · Follow the exercise route through the lungs from either side · [PR 534](https://github.com/vulbsti/BioSim/pull/534)

- [Whole-body exercise with a vein selected](http://localhost:3016/body/?case=run&dose=60&t=48&live=1&angle=surface&pose=0,0,1,0,0,0&leg=supply&still=1&beat=.23&legWall=FJ2934). The existing supply and return paths already colored the pulmonary walls, but picking stopped at the pump. The same gesture and menu now include the chest. **At lungs** opens a live inspection beside the body. Choose **Lung vessels** to enter. Clear to see the exchange windows again.
- The window uses the moving pulmonary model and the combined flow through both lungs. A link now restores the selected wall and beat. A separate test follows the actual projected walls on each route. Browser checks cover both directions, the airway, return to the body, the saved view and switching to the heart.

### 26 December · Inspect the airway next to its blood supply · [PR 533](https://github.com/vulbsti/BioSim/pull/533)

- [Air beside blood](http://localhost:3016/body/?case=run&dose=60&t=48&organ=heart&full=1&still=1&beat=.23&cut=100&view=lung-loop~activity!FJ2441!wall~FJ2896~pair&angle=lung-arteries&pose=0,0,1,0,0,0&phase=.22) uses the atlas walls for the arterial and bronchial branches, the corresponding main bronchus and the windpipe. The airway reverses between inhale and exhale. Hold the same beat to compare. Select the Air or Blood reading or its wall, enter the bronchus and come back to the pair.
- 29 named arterial groups map to 19 segmental bronchial trees. One bronchial group lacks an explicit arterial label. No matching by proximity or regional rate assignment. The shared exchange sample still skips smaller generations.
- Tested all pair mappings, physical hits on three airway levels, the material change on selection, the relative cycle speeds, and both directions of travel including a phone-sized link reload.

### 26 December · Follow a pulmonary vessel from its moving wall to the heart · [PR 532](https://github.com/vulbsti/BioSim/pull/532)

- [Inferior lingular artery](http://localhost:3016/body/?case=run&dose=60&t=48&organ=heart&full=1&still=1&beat=.23&cut=100&view=lung-loop~activity~FJ2896&angle=lung-arteries&pose=0,0,1,0,0,0&phase=0) picks one of 61 named wall groups in addition to the trunk. Tapping leaves the camera still. **Fit branch** deliberately moves. **From behind** keeps the selection, and **To heart** from a named tributary reaches its inlet. A return restores the chosen vessel.
- The picker follows the rendered breath, including the displaced walls. Two fixed sight lines trade which one sees the same artery as the lung expands. All 190 vessel pieces are checked against the atlas name and graph tree. Branch readings remain for the combined circuit.

### 26 December · Recognize and hold each inlet from the Water overview · [PR 531](https://github.com/vulbsti/BioSim/pull/531)

The bladder window now looks over the same floor seen inside. Its former cutaway made the slits hard to find on phones. From the body, hold the right or left pulse. Both the full interior and its cutaway keep the same phase. The local controls hide under the existing 6 mL illustration threshold or with no flow. The number beside the window is the total volume. It stays constant when changing the phase.

Checked the positions of both openings within the circular mask across eight fill states. All 21 focused checks passed. Verified 1366 and 360 px layouts, moving the slider, holding both sides, entering, switching to the section and back, reloading a link and starting with an empty bladder.

### 26 December · Verify named entrances in the stomach menu · [PR 530](https://github.com/vulbsti/BioSim/pull/530)

The run pinned to PR 527 reached the stomach activity menu with 17 distinct views. The old assertion expected 16 and omitted the separate **acid release** entrance. Check all 17 named entries, including the acid pump, lining and pit. The menu test now passes at 1366 and 360 px for both the stomach and gallbladder, including returning to the selected organ at the same minute and camera. A fresh run uses the PR 529 application with this update to the browser test.

### 26 December · See where products leave an oil drop · [PR 529](https://github.com/vulbsti/BioSim/pull/529)

Teal lipase and violet colipase use a coarse surface of the pair shown in the molecular view. Each site is placed against the actual moving triangle mesh after separation. Gold products now emerge from those contacts and acquire green bile salts in the surrounding liquid. Select Products to travel to the nearby cell. On return the selected duct organ and product are restored. Counts, sizes and movements are illustrative, as described in the [model notes](PHYSIOLOGY_MODEL.md).

At 51%, 65% and 83%, checked each enzyme against the current triangles, the first product's departure and absence of both signals with zero activity. Five focused checks passed. Measured roughly 8 ms for the oil generator at 64% after rejecting distant triangles, down from 18 ms in an initial trial on the same machine. This excludes drawing. The longer run pinned at PR 527 stopped on a stale stomach menu count, with 17 distinct entries including acid release.

### 26 December · From the stomach pool to fat uptake · [PR 528](https://github.com/vulbsti/BioSim/pull/528)

**Fat in gut** only appears with fat in the receiving intestine. Follow a magnified example at this meal minute, play one dispersion and cleavage sequence or scrub it backwards. The endpoint holds the smaller drops and products in view. Inspect lipase or choose **At lining** to travel alongside a micelle and watch the handoff into a cell and on to the lacteal. **Whole villus** supplies context. The scenes share the meal inventories. No single marked drop is tracked between organs.

At 24 minutes, picked the visible oil in the camera-following view, held the camera, played to the endpoint, entered absorption and returned to the drop. Reloaded a shared link and returned to the selected stomach surface on desktop and touch. Also reviewed cell entry and lymph uptake at four replay positions on a phone layout.

### 26 December · Look across the changing meal · [PR 527](https://github.com/vulbsti/BioSim/pull/527)

The liquid surface now uses spatially continuous ripples at low fill, changing reflection and a whorl near each floating piece. Oil on a mixed meal follows the surface and becomes less prominent as the stomach empties. Individual drops can select the fat phase in place. At minute 24 of a 75 g carbohydrate mixed meal, the total is 12.0 g remaining and 0.27 g/min leaving. These values cover the whole stomach. The pattern of separation and appearance are illustrative. See the [model limits](PHYSIOLOGY_MODEL.md).

Reviewed through the same opening at 6, 24, 62.5 and 110 minutes, also checking carbohydrate alone. A physical tap on the centre drop, clear and reload kept the selected minute and camera on desktop and touch layouts. The 74 focused checks include a ray into the moving scene, time reversal and the absence of drops with water or carbohydrate alone.

### 26 December · Choose a passage without switching to another muscle or branch · [PR 526](https://github.com/vulbsti/BioSim/pull/526)

- Added four entries to **Step inside** including the ride with a red cell and three views from inside the airways. Each has an independent sample and a local visit. The current card follows the view, including when a wall or cell is selected. Regenerated the new cards and the muscle cutaway.
- Came back from inside a capillary to the right vastus medialis. Used the left upper apical branch to switch from stopped cilia to the fork, down the duct, to an air pocket and back out. Retained the chosen branch, 20% diameter loss, stopped cilia, 50% effort and experiment sample 37 on both desktop and touch.

### 26 December · Travel behind a cell without losing it on a wall tap · [PR 525](https://github.com/vulbsti/BioSim/pull/525)

- Pick a red cell in the muscle cutaway. **Ride inside** restores the capillary lining around the observer. The position of the camera is tied to the original cell while the selected part can change. The action pauses near the end. **Step outside** follows the same cell from the side. **Step back** returns to the section. The illustrative camera and oxygen icons are enlarged.
- Checked all 12 cell identities at different moments, the lining at the edge of the frame, the stop and replay, and the original transform on return. In the running app, touched the wall, saved it, reloaded the same camera and local instant, moved to the end and returned to the same leg vessel. Checked the width of the mobile controls across seven viewport sizes from 320 to 570 pixels.

### 26 December · A flexible red cell in an uneven muscle capillary · [PR 524](https://github.com/vulbsti/BioSim/pull/524)

- The previous cells rotated as rigid discs. Give them a cup-shaped bend in the narrower parts of the channel, a continuous thin lining with elongated nuclei, and room between the neighboring fibres. The markers share the moving cell mesh until release, then continue from their original detachment sites even after a rewind. Blood content, timing, representative cell count and the aggregate transfer are unchanged.
- Across 121 samples the mesh varied by less than 1% in area and 0.4% in volume relative to its starting shape. This tests the illustration. See [assumptions and sources](PHYSIOLOGY_MODEL.md#oxygen-crossing-into-a-fibre). A first render showed a neighboring fibre breaking into the wall. Checked spacing and reran the touch, follow, scrub, restore, recovery and leg-return sequence at both widths.
- The complete browser run pinned at PR 513 passed Body, Pulse and the oxygen route. All 433 Body tests passed on PR 523. Newer changes have targeted runs.

### 26 December · Find and enter a passage by sight · [PR 523](https://github.com/vulbsti/BioSim/pull/523)

- **Explore → Step inside** puts the 16 views from within a cavity or tube together. Search within them, or switch between **Examples** and **This experiment**. An example uses its own inputs. A local visit shows only compatible destinations and reuses the actual experiment, with sample pictures marked as such.
- On a 450 mL drink at minute 34, checked that the gastric acid example drops out, the kidney opens on the same dose and clock and an example of the left ventricle can be chosen by keyboard. Inspected both modes at 360, 700 and 1366 pixels. There is still a difference between a representative preview and what a particular clock will show.

### 26 December · Find an opening or a working surface by name · [PR 522](https://github.com/vulbsti/BioSim/pull/522)

- A cold search for **trigone**, **jet** and **loop of Henle** returned no scenes. Add direct views into the bladder, kidney loop, bronchiole, left ventricle, gastric folds and muscle signal. Each has an explicit sample and a way to visit the same camera within a compatible current experiment. Keep the active camera distinct from the parent entry in the local browser.
- Regenerated the affected sample images using the running viewer. The gastric overview hid the opening, so the final shortcut looks across a fold. The gallery generator produced 205 previews, 158 of them for Explore. Checked search and area membership and visited all six locations in one mixed meal with 45 g of carbohydrate at minute 39.

### 26 December · Travel with the fluid around the kidney loop · [PR 521](https://github.com/vulbsti/BioSim/pull/521)

- Enter from **One nephron → Loop → Inside**. The observer follows the centre of the same tubule. Look ahead or turn toward the lining. The two jump buttons put the observed wall at the active site and stop the local motion. The interior ride pauses at the far end. The outside cut and amounts do not change.
- Tested 41 positions in both directions of view, including a central touch on the two walls. At desktop and phone sizes, tapped a wall, stopped at the turn, saved the rising side, let motion reach the end and returned to the 81% section. The replay is an illustration. No fluid velocities, segment rates or spatial concentration fields are estimated.

### 26 December · Open the wall along a single, continuous stream · [PR 520](https://github.com/vulbsti/BioSim/pull/520)

- The tracer, exposed wall and adjoining fluid segments used slightly different samples of the curve. Rebuild their positions from common cross-sections. Follow the same local pulse across the thickness of the lining. Preserve the thinner cell profile around the bend. Keep the surrounding tissue in the moving Water preview, with enough clearance to see the backs of the walls through the tracer.
- Tested every vertex at three joins and verified the bend and both wall boundaries at four openings. Checked the view from the front and under magnification. Replayed the two-sided visit with selection, backward scrubbing, links and two drink sizes. These are teaching shapes. See the [sources and limits](PHYSIOLOGY_MODEL.md#across-the-unfolded-nephron).

### 26 December · Look around inside the bladder · [PR 519](https://github.com/vulbsti/BioSim/pull/519)

- Open **Inlets → Inside** and look toward both openings, either one or the neck. The wall closes around the observer and expands with stored fluid. Select an opening, the floor or outlet without moving. Return to the previous cut and inlet pulse. The amber plume fades as incoming urine mixes. The separate outlet replay is still the place to see the neck open.
- Verified the three central targets at five fill levels on both pulses. Checked a direct tap, the other side, reopening the saved view and a tap on the neck at 1366 and 360 pixels. The 81% section, outlet selection, left peak and experiment time survived. No side-specific flow or patient geometry is inferred.

### 26 December · Inspect the bladder floor · [PR 518](https://github.com/vulbsti/BioSim/pull/518)

- Tap between the two inlets and the neck, or choose **Trigone**. This retains the camera, moving inlets and outlet while fading surrounding tissue. Tap again to clear it. The floor is part of the same changing wall at every opening and fill level.
- Tested the contact through fluid at three cuts and five fill levels, the border with the outlet and neighboring tissue, a saved view and return from outlet replay. Reused both existing clocks and the same anatomical sources as PR 517.

### 26 December · See the wall behind the arriving urine · [PR 517](https://github.com/vulbsti/BioSim/pull/517)

- The amber layer used to obscure the source of the alternating pulses. The [folded lining](PHYSIOLOGY_MODEL.md#at-the-two-ureter-openings), its fine vessels, the two slits and the smoother floor now remain visible through the same section in the body window and the enlarged view.
- Rays through a nearly empty bladder revealed that part of a ureter could project through the wall. The terminal tube tapers and approaches from underneath the folds. Checked the result on both sides over eleven stages of filling. The two arrivals use the existing water balance and clock. Colors and motion illustrate mixing.

### 26 December · Follow one sugar through the two responses · [PR 516](https://github.com/vulbsti/BioSim/pull/516)

- **Compare both** from **Effect** keeps the carrier animation at the same instant. Starting from **In muscle** opens the two stores. Keep both rows and the controls clear of the comparison title on a large screen.
- The two samples illustrate eight and five additional carriers at minute 60 of this mixed meal. **Follow sugar** opens a spot where that difference matters. A second spot has a carrier in both samples. The counts are illustrative. At rest the membrane still has basal carriers.
- Verified the paired layout on 360, 1120 and 1366 pixel screens. Check the first transition from the window as well as opening a saved pair.

### 26 December · What insulin does and what gets stored · [PR 515](https://github.com/vulbsti/BioSim/pull/515)

- Keep the large stage when switching the live Meal to **Insulin response**. Keep the panel view if the visitor opened it. Separate the timeline controls from the five trace steps.
- **Effect** runs the same local muscle animation in the right window and the entered scene. Selecting the window keeps the pose. Its name and the selected muscle’s entry button both open that same membrane. A change in sensitivity, **Previous view** and a saved link retain the crossing.
- For one fictional mixed meal at minute 60, the response changes from 2.90× to 2.35×. The amount accumulated in muscle changes from 4.15 to 2.87 g. The latter is the combined store from this meal across all skeletal muscle.

### 26 December · From insulin outside to delivery inside · [PR 514](https://github.com/vulbsti/BioSim/pull/514)

- **Cell signal** isolates three selectable proteins in place. **Signal view** explicitly brings the membrane and vesicle closer. Step backward and forward or press play. Preserve the phase and meal time across sensitivity changes and saved views.
- The three [resolved structures](../public/ATTRIBUTION.md#muscle-membrane--insulin-receptor-and-glut4) use independent experimental coordinates. Their positions and activation are [illustrative](PHYSIOLOGY_MODEL.md#what-changes-as-glucose-enters-a-muscle-fibre). A resting frame keeps the signal off. Tests include hits on each protein, selection through gaps in the ribbon, a repeatable handoff and a return to the same protein on phone and desktop.

### 26 December · Pick through the opening over the liver · [PR 513](https://github.com/vulbsti/BioSim/pull/513)

- A repeated full walkthrough picked an invisible part of the right external oblique under the liver. A captured hover revealed that the stored-food filter ignored the exposed pancreas and the faded muscle still accepted taps.
- Share the shape of the opening with the picker. Verify liver, pancreas and oblique on the same meal at the same time and camera on desktop and phone. Retain selection and return in both the protein and glycogen views.

### 26 December · Carry the chewed surfaces into a mixing meal · [PR 512](https://github.com/vulbsti/BioSim/pull/512)

- Keep the grain coordinates and crust colors of all 19 pieces through the handoff from swallowing to filling. Start with damp surfaces, relax the angular edges left after chewing and let the original breakup model erode the pieces.
- The wet trail curves and spreads on the moving meal or water surface. Its highlight disperses as the film thins. Check contact, width and curvature in both the cutaway and the interior. Confirm a tap on an opening can still trace one release to the gland and back. The film is enlarged for visibility. [Appearance and model limits](PHYSIOLOGY_MODEL.md#following-the-same-meal).

### 26 December · Stay inside through swallowing, filling and digestion · [PR 511](https://github.com/vulbsti/BioSim/pull/511)

- The anatomy selector follows the bite. At 8.3 seconds it has reached the stomach in the usual replay. Late opening keeps it in the esophagus at the same time.
- Enter filling from the following camera to stay inside. Return to the same swallow view and time. From inside the full stomach advance into digestion and back to the cutaway with the selected bite. Confirmed by picking Bite 7 on desktop and phone. The ordinary outside route stays available.

### 26 December · Show chewed surfaces from the tongue to the stomach · [PR 510](https://github.com/vulbsti/BioSim/pull/510)

- Previously a smooth inner volume covered the fractured faces seen by the following camera. Recess the ends of that volume, attach fine crumbs to the deforming surfaces, and keep pores, wet highlights and edges on the same pieces. Blend the back of the palate into the throat.
- The end of chewing and the start of swallowing share all 19 surface and grain coordinate sets. Check which surfaces are visible from behind the moving food at five times. Verify contact with the stomach lining and the unchanged sip. Desktop and phone checks include late opening, return to chewing and saved views. See [model and references](PHYSIOLOGY_MODEL.md#one-bite-from-cheek-to-teeth).

### 26 December · Let passage travel start on a busy frame · [PR 509](https://github.com/vulbsti/BioSim/pull/509)

- The long Body walkthrough stopped when **Travel forward** never left the starting end. A first frame timestamp equal to or earlier than the click reproduced it on desktop and phone. The control now stops at the destination, so a zero interval at departure no longer cancels the trip.
- Checked a regular click, both directions with the same delayed start, branch picks, a saved view and return. The airway retains its narrowing and breath settings.

### 26 December · Carry both fragments through a visible squeeze · [PR 508](https://github.com/vulbsti/BioSim/pull/508)

- In a first inspection the flake was off screen at the start, the brown piece blended into the liquid and the rising surface could receive a tap meant for the flake. The outlet now includes more of the stomach. The two fragments sit on the same moving surface as the liquid. The interior camera looks slightly ahead of the flake toward the ducts. The name opens its note on phones.
- Projected both examples across the short cycle at four aspect ratios. Checked selection through the squeeze and portrait framing through the longer ride. Browser checks follow the flake to the duct, reload the same instant and select and reopen a villus from meal and water views. The flake represents some of the mixed contents. No individual swallowed bite is identified downstream.

### 26 December · Keep the muscle in position and bring its surface into view · [PR 507](https://github.com/vulbsti/BioSim/pull/507)

- A second camera shares the selected mesh, pose and viewing direction. Faded layers stay behind the selection even for a small muscle buried in the neck. The window offers an explicit close-up. The stride labels now distinguish upper body and leg cues.
- Desktop and phone checks alternate neck and calf with unchanged camera and bounds. Compare the peak and low pose, enter the close-up and return to the same selection, stride and time. Also viewed shoulder and abdomen. The window helps locate and examine the model. It does not add missing attachments or motion.

### 26 December · What a muscle does · [PR 506](https://github.com/vulbsti/BioSim/pull/506)

- Checked every selectable entry. 303 of 461 previously gave the generic response. Added descriptions of the movements or support roles, preserved the existing facial actions and corrected the elbow action incorrectly assigned to coracobrachialis. Keep ambiguous regional labels and uncertain roles explicit.
- Checked the assembled roster for blank, generic and overlapping rules. Tested the shoulder, hand, foot, larynx, neck and eye in sequence on a phone-sized screen and desktop. The selection still holds the camera and experiment clock. These entries describe actions, not a measurement of recruitment.

### 26 December · Tap the muscle behind the storage sample · [PR 505](https://github.com/vulbsti/BioSim/pull/505)

- Expose skeletal muscle in the two Stored views. Peel the trunk back over the liver for glycogen and retain its depth. Let the amount from the meal reveal gold along the fibres. The texture shows a combined signal for muscle. The site does not imply a regional measurement.
- On desktop and phone, tap the right external oblique, move the meal clock, enter the corresponding sample and return. The muscle view holds the same canvas bounds, placement, camera and time. The first pass resized the body by dropping the meal balance. Keep that strip visible on selection.

### 26 December · Follow a single secretion across three views · [PR 504](https://github.com/vulbsti/BioSim/pull/504)

- Tap an opening or its film, or pick Gastric juice and choose one of ten pits. Compare At pit, Fold and In meal. The fold and the gland retain the index and release phase. Back brings the visitor to the original cut and framing. The paired teaching views stretch the surface differently.
- Checked all ten sites by ray, followed the moving tip, and checked contact against the liquid surface. On a wide screen and a narrow touch screen, tapped the same opening, entered its gland, picked a cell and returned. Repeated the trip through the facing view including a change in time on the local slider.

### 26 December · Keep fine markings on the moving folds · [PR 503](https://github.com/vulbsti/BioSim/pull/503)

- Rounded ridges run down the body of the stomach and diminish toward the outlet. A single wet surface treatment now covers the folded and straightened views. The larger pit mouths have a low, irregular lip. The markings stick to tissue and the shine changes as the wall turns.
- Compared the cutaway at several depths, the view through the inlet and the wall above the pool. Check that a change in wall position leaves the pigment coordinates attached and seeking back restores the original tissue. These are illustrations at exaggerated scales.

### 26 December · Pick the food at the ring before changing views · [PR 502](https://github.com/vulbsti/BioSim/pull/502)

- The same two fragments now appear on the cut face and in the bend. Their rotation and wave agree across views. Each rides its own surface. Choose either from Pick a bite if direct tapping is difficult.
- The camera holds during selection. Tested tapping each piece, entering the bend, changing the phase and restoring that phase at the original 96% opening. The initial meal frame and a drink show no passing pieces.

### 26 December · Carry the meal across the moving boundary · [PR 501](https://github.com/vulbsti/BioSim/pull/501)

- The traveling constriction now deepens near the outlet. The pulse and pool share the same moving edge, including water. Coarser fragments move forward and turn back. The released liquid continues after the ring closes.
- Checked all 89 shared points at nine phases for five loads, contraction travel and the downstream stream after closure. Rewinding restores the view at the same experiment time on desktop and phone. Pulse shape and speed are explanatory.

### 26 December · Watch the step without advancing exercise time · [PR 500](https://github.com/vulbsti/BioSim/pull/500)

- The local control replays the example 4 km/h stride at a quarter of its speed. Existing electrical traces follow the pose. Selecting an attachment holds the step. Playback also stops on a manual seek, global freeze or timeline playback.
- On small screens the attachment buttons leave room for the replay control. Browser checks confirm a changing canvas, a fixed exercise minute, a stopped frame after picking the heel and a shareable position.

### 26 December · Keep the airway branch beside its explanation · [PR 499](https://github.com/vulbsti/BioSim/pull/499)

- The cross-scene walkthrough caught the desktop view reverting to its compact layout after the cilia switches appeared. Restored the branch selector on the right and the reading on the left. The same desktop and phone checks follow the upper branch to a duct rim, change the breath phase and return without losing the branch.

### 26 December · Trace the bend to its attachments · [PR 498](https://github.com/vulbsti/BioSim/pull/498)

- Follow either biceps head to its shared distal strip, the three triceps heads to the elbow, or the brachialis and brachioradialis to different forearm bones. Selecting a site keeps the camera still.
- Arm swing keeps the visible anchors together. A guided bend follows the chosen side and bone. Returning restores the original muscle and site. The same link works from calf to knee. These are atlas landmarks and example poses, without an inferred force at the tendon.

### 26 December · The calf keeps its tendon · [PR 497](https://github.com/vulbsti/BioSim/pull/497)

- Use the atlas tendon and heel on the selected side. The open detail includes the heel and the muscle’s upper attachment. Selecting either endpoint or the tendon keeps the primary muscle, camera and stride. The shared view remembers that choice.
- The high end of the soleus was drifting toward the thigh during swing. Keep it on the lower leg, and keep both gastrocnemius origins with the femur. Across twenty poses on each side, fixed pairs sampled near all three joins stay within 2 mm in this atlas. Biological strain is unknown.
- On desktop and phone the browser selects the tendon by name and by its moving surface, switches to the heel, advances the stride, taps the tendon again, returns to the original camera and opens a shared upper attachment.

### 26 December · A crossing on the chosen villus · [PR 496](https://github.com/vulbsti/BioSim/pull/496)

- Retain the actual projection through a change of material and follow a crossing from the brush border into the appropriate vessel. Keep a separate example available. Free particles retain their shape on narrow or sloping tissue.
- Four sites include the first and last projections of the mesh. Check the moving root and the two destinations. The phone and desktop return checks cover the selected lymph vessel and the original 83% opening after switching material, entering the example and sharing the close-up.

### 26 December · Hold the shape of a villus and show its wet edge · [PR 495](https://github.com/vulbsti/BioSim/pull/495)

- Two apparently floating tips were half submerged at 24 min. The roots were attached. Steep crests also stretched and tilted projections through one another. The lining now has slimmer finger and leaf profiles, varied surface loops and subtle shading where it contacts a meal or water. The original wall addresses stay attached to their triangles.
- Desktop and phone checks opened a villus, tapped blood and lymph and both lining cell types, followed four materials and restored a held location from a link. A direct hit on a streak still identifies uptake and the same location at time zero does not. The wet rim changes with wall motion. It has no independent transfer or hit target.

### 26 December · Where water leaves the kidney loop and where salt leaves · [PR 494](https://github.com/vulbsti/BioSim/pull/494)

- The earlier selection dimmed the vessel collecting water and salt appeared only in the explanation. Keep the hairpin and water film with the descending section. Show an amber dispersion in the thick ascending section and selectable supporting tissue between the limbs. The close-up and entire nephron share the same geometry, scrub position and body time.
- Direct taps at 1366 and 360 px held the pose and fluid. The highlighted side and the scrub survived a link and Whole unit. Filter opening, seam continuity, ray hits, phase mapping and transfer regions were checked. At minute 24 the 300 and 600 mL examples give 1.84 and 3.39 mL/min of urine across both kidneys. This view does not estimate individual segment rates or a measured tissue concentration.

### 26 December · One visible way to open the paired windows · [PR 493](https://github.com/vulbsti/BioSim/pull/493)

- On phones the stomach window said “Stomach cutaway” and lost both the arrow and the action word. Use the same title and Open action as its neighbors. The existing four-experiment browser check exposed this during the longer run at PR 485. The original assertions now pass at 1366 and 360 px with the two selection cues clear of controls and the camera unchanged.

### 26 December · Separate a drink still in the gut from water already absorbed · [PR 492](https://github.com/vulbsti/BioSim/pull/492)

- At 24 min the 600 mL example holds 81 mL in the stomach and 199 in the intestine. 320 mL have crossed the lining. Selecting the cumulative amount used to label it as water in the intestine. Select each amount to isolate the organ or vein without moving the body. Water behind the urinary system stays quiet until selected. Moving the cut from the venous view restores the intestinal contents.
- At 1366 and 360 px the paused camera held, the two local clocks moved independently, and the new absorption position survived entry, return and link reload. At zero there is no crossing. Current absorption and urine production describe the whole body. Uptake mixes into a common water compartment. No claim follows an individual sip through a kidney.

### 26 December · Keep the chambers joined to their vessels · [PR 491](https://github.com/vulbsti/BioSim/pull/491)

- Found a flat end of the pulmonary artery suspended above a contracting right ventricle. The first repair moved the centre but left a gap at one edge. The vessel now follows the oblique valve plane across the entire end. The chest, lung, aorta and caval views share the attachment code. Model assumptions, chamber volumes and flows are unchanged.
- The rendered right outlet overlaps the artery at nine positions across twelve phases in the sampled exercise cycle. Added a smaller regression sweep including rest and exercise. Checked a front tap, same-camera scrubbing, turn, selection and entry at 48% of the same beat on desktop and phone. This verifies a visual junction, not clinical wall mechanics.

### 26 December · Find any part from the opening phone view · [PR 490](https://github.com/vulbsti/BioSim/pull/490)

- Restored Explore, Paths and the synthetic-body label to the space above the phone experiment bar. The selector invites in-place inspection. No introductory dialog or additional step. The original header height stays fixed.
- Checked the 320, 360, 390 and tablet layouts. Located the lungs without changing the camera or drawing area, entered and returned, then used Paths to jump to an air sac without advancing the clock. Inspected all six stops from the air sac onward at 390 × 844. The air sac now has 305 pixels of height, up from 183, with the clock and next action on screen. The heart still competes with its lung context.

### 26 December · Same spot, two muscle cells · [PR 489](https://github.com/vulbsti/BioSim/pull/489)

- **One ring** enlarges both rows only on request. It offers a differing site where possible, follows an explicit choice and waits for glucose to reach both cells. The time slider, titles and cutaway follow one common local event. **Replay crossing** holds the outcome.
- Checked a selected site, the automatic suggestion, both outcomes, tap accuracy on the two final glucose positions, a held link and entry into the lower cell on desktop and phone. Removed a shadow that hid the entering ring on the narrow layout. The comparison illustrates access. No molecular trajectory or crossing fraction is predicted.

### 26 December · Blood carrying the signal through the heart · [PR 488](https://github.com/vulbsti/BioSim/pull/488)

- The windows keep full tissue visible until selection. Teal follows the active stream and exposed blood at each valve. An explicit visit inherits the phase and cut. At the chamber the readings stay on insulin in the pooled blood.
- Reviewed all nine stops. Checked all four valve stations, motion of the ventricular volume across filling and ejection, presence of surrounding tissue and visible tracer, and return to the same second and camera on desktop and touch. The highlighted tract is illustrative.

### 26 December · The same breath at two airways · [PR 487](https://github.com/vulbsti/BioSim/pull/487)

- The air sac comparison retains the breath and shows the enlarged profile of the upstream airway above each view. See delay stops between the filling peaks. The same air space can be picked from either copy. One view returns to the previous cut.
- Checked that the two openings and wall states match without narrowing. Checked the opposite directions at 45% of the exercise breath, unchanged red cells, matched taps and return to the same branch at 1366 and 360 pixels. Wall height exaggerates volume change. Neither side predicts regional blood gases.

### 26 December · Follow dust over cilia while air reverses · [PR 486](https://github.com/vulbsti/BioSim/pull/486)

- Tap a grain without moving the camera, then ride with it. Folded tissue, suspended dust and the moving film share surface coordinates. The starting field replays with or without the cilia driving transport.
- Checked an individual speck at 1366 and 360 pixels, held and restored movement, retained narrowing, pose and the original pixels on rewind. Checked continuity in all lanes as well as unchanged expansion at the sacs. Other clearance mechanisms are omitted.

### 26 December · Match a selected airway from outside to inside · [PR 485](https://github.com/vulbsti/BioSim/pull/485)

- Twenty entry positions tested on the actual mesh. Entering at the last point of the medial basal route framed a neighbouring wall. Starting a little upstream resolved every forward hit. Trace the wall and see the same route over atlas lobe profiles.
- Verified the apical route, the map, selection in the medial basal branch and the outside pose on desktop and touch. The full PR 477 walkthrough reached the liver before a camera comparison failed with an empty baseline. Wait for the first rendered frame in that scenario. Both liver and pancreas pointer drags then passed on desktop and touch. A new full walkthrough is pending.

### 26 December · Let the selected tissue suggest a visit · [PR 484](https://github.com/vulbsti/BioSim/pull/484)

- Contents → Watch food tear, Folds → Acid in mucus and Gastric juice → In the juice all leave Step inside available. The outlet still leads into the duodenum. The phone previously highlighted the last button regardless of its purpose.
- Verified three round trips, wall opening, camera, contraction phase and the unchanged outlet path at desktop and phone widths. Looked at all three cases, a branch and the left ventricular entry on a phone viewport.

### 26 December · Tear a softened fragment in the current · [PR 483](https://github.com/vulbsti/BioSim/pull/483)

- Two complementary surfaces separate and turn in the moving juice. Smaller flakes peel away from the surface. Selecting an edge does not change the camera. Travel follows the chosen piece. The same replay works with the mucus wall open.
- The whole stomach protein reading comes from the meal, independent of the illustrative tear. Mixed meals can open a separate pepsin reaction. Checked coincident surfaces before the tear and their separation, repeatable tracking, a return from the protein cut, no fragment in water and no extra loss from the meal. Replayed the earlier drifter and gel tests in both layouts.

### 26 December · Open the living wall beneath a passing fragment · [PR 482](https://github.com/vulbsti/BioSim/pull/482)

- Juice to Wall cuts the surface the microbes already follow. The wall under it reuses the protective cells, vessel and relative buffer fields from the existing probe. A visible contact band follows local neutralization. Microbes remain examples carried in the liquid.
- Verified the shared moving boundary, deterministic reaction and return to closed. Tapped blood and surface cells at the same pose on desktop and touch, opened the probe at 53%, moved it ahead and recovered the same sample, wall and moment. Full build and walkthrough status above.

### 26 December · Touch the working tissue before entering · [PR 481](https://github.com/vulbsti/BioSim/pull/481)

- A selected heart, pancreas or carbohydrate-storing liver has its own pickable sample beside the body. The heart uses the same clipped, moving surfaces as the entered view. The selection pass uses the square window's camera and pixel grid. Keep the selection in the link and restore it on return.
- Tested touch and pointer selection of all four chambers, beta-cell and liver scene identifiers, entering and returning without a camera or clock change, reloading a chamber link and access to the entry button at six screen sizes. These enlarged teaching sections do not represent a registered slice through an individual's anatomy.

### 26 December · A visible handoff between related organs · [PR 480](https://github.com/vulbsti/BioSim/pull/480)

- Reuse the experiment's connected-organ explanations on the initial screen. In the space left by unrelated close-ups, a selected organ now shows its activity and a link to the next organ. Phones show a short live reading with the link. The complete explanation stays in About. The stomach window now names the cutaway.
- Verified in-place movement from heart to muscle, pancreas to liver, kidney to skin and intestine to kidney at the same clock and camera. A change of meal minute updates the pancreas reading. No new physiological model.

### 26 December · From a meal package to released fatty acids · [PR 479](https://github.com/vulbsti/BioSim/pull/479)

- Nine sites on the opened fat-tissue capillary use paired human lipase and GPIHBP1 surfaces derived from 6E7K. Pick an enzyme or package in place, then open the site. Compare approach, contact, release and separation. At zero meal fat in that bed the support stays present and the replay is absent.
- Checked that the particle remains in the vessel, the chains appear during release, reversing restores the earlier state, and phone and desktop taps preserve the camera. Lipase position, reaction and sizes are illustrative. The whole-tissue storage tally remains separate.

### 26 December · Look up through a valve from the vein · [PR 478](https://github.com/vulbsti/BioSim/pull/478)

- Two arched attachments on the inside of the duct support moving margins. The whole wall surrounds the venous viewpoint. The previous section cut stays available on return. The shape and timing are illustrative.
- Checked the margins at closure, fixed attachments during opening and clearance for the package and red cells. A direct hit in the vein selects the package on a phone and desktop. At zero return there is no package to select.

### 26 December · A continuous drag through the heart wall · [PR 477](https://github.com/vulbsti/BioSim/pull/477)

- The long walkthrough at PR 469 stopped when the first drag stuck at 5%. In a focused reproduction the control was removed while loading ventricular muscle, so the browser released its pointer. The heart now starts that load from the exterior. The wall slider stays mounted through a pending request.
- Reproduced at desktop and phone widths. Checked a drag with an intentionally delayed load, along with a fixed beat, unchanged frame, chamber visit and restored link. The full walkthrough needs a fresh run.

### 26 December · Fat enters and leaves intestinal lymph at different rates · [PR 476](https://github.com/vulbsti/BioSim/pull/476)

- Kept the villus while showing the valve at the left collarbone and its rate. Use **Fit duct** to include the junction in the camera framing. The atlas veins remain behind the illustrated outflow where it turns toward the heart.
- Selecting keeps the camera. Open, scrub and return preserves each local phase and the meal clock. Checked narrow and wide layouts, shared links and the zero-uptake start. No individual particle is tracked over the intervening distance.

### 26 December · The red cell stays in the liver channel · [PR 475](https://github.com/vulbsti/BioSim/pull/475)

- Followed the existing cell instances or a point on the wall along individual courses from two types of inlet. The moving cell and the faded surroundings are separate from the explicit camera action.
- The lit area includes the shared surface at junctions. Checked reverse travel, switching inlets, entering the glucose wall and returning to the same place. The times and routes illustrate transport. They do not measure passage through a specific person's liver.

### 26 December · An open branching liver bed · [PR 474](https://github.com/vulbsti/BioSim/pull/474)

- Six portal groups connect to a common central vein through an irregular bed of divisions and joins. An opened channel surface replaces separate tubes. Complete red-cell paths use the same curves as the surface. The light on the walls now follows the distance to the center without restarting at every short segment.
- The branch test walks all 317 blood segments. It checks that every segment occurs in a complete track, both kinds of inlet are used, the section covers each path and joins are continuous. The pattern is illustrative. There are no measured branch times or local fluxes.

### 26 December · Glucose exchange through a cut in the liver cell membrane · [PR 473](https://github.com/vulbsti/BioSim/pull/473)

- Portal glucose and amino acid routes now reach the sinusoids with their own readings and symbols. The glucose path follows net exchange in the preceding interval, including outward release, with a cut through a predicted human GLUT2 surface. The amino acid path ends beside the cell. Insulin still travels to a receptor.
- Tests cover a pore open to the gap, reverse timing, the first frame, outline selection and travel into storage and back. The molecule, membrane and pore are enlarged separately. No transport time, binding event or local cell flux is inferred from the model.

### 26 December · From a villus to portal blood · [PR 472](https://github.com/vulbsti/BioSim/pull/472)

- The second step of digestion keeps the villus and opens the receiving liver inlet. The central vessel walls, tissue sections and readings follow glucose or amino acids together. Tap to isolate the organ, open a portal tract, compare the two inlets and outlet, then return to the same crossing.
- Model and browser checks cover nutrient switching, the three blood samples, a mixed meal, the fasted instant, the subsequent circulation and pose continuity. The wall colors interpolate between blood compartments. No individual journey time is measured.

### 26 December · The pump on the leg route · [PR 471](https://github.com/vulbsti/BioSim/pull/471)

- **At heart** keeps the full circulation visible. Select the round view to isolate a chamber, use its name to enter and return at the same beat. The left view measures outflow to the aorta. The right view measures total systemic return, including blood from above the heart.
- The timing of the light on the vessel walls now distinguishes valve opening, continued downstream flow and return. Checks cover pump balance, closure, the original camera and stride and reopening a shared instant on desktop and phone.

### 26 December · Connecting the living samples through the body · [PR 470](https://github.com/vulbsti/BioSim/pull/470)

- The leg directions used to require hiding the air sac and muscle samples. Both are now reachable from the opening view. The vessel surface pulse follows valid pulmonary segments as well as the chosen lower-body path. The lung part switches from pulmonary veins to arteries. The leg counterpart stays on the chosen side.
- Both oxygen readings come from the whole muscle bed. At minute 8 and 60% effort they are 193 and 78 mL per litre. The smaller number describes blood leaving muscle before mixing. Use the [NHLBI flow sequence](https://www.nhlbi.nih.gov/health/heart/blood-flow) and [model limits](PHYSIOLOGY_MODEL.md) when interpreting the colors.
- Exercised selection, both directions, reopening a link, return from a particular wall, and holding the camera on desktop and phone. Checked the live controls from 320 × 568 to 1440 × 900. Checked the graph against both lungs and the direction on incoming and outgoing segments.

### 26 December · Finding the working heart through the wall · [PR 469](https://github.com/vulbsti/BioSim/pull/469)

- Opening the surface in its default pose now reveals the chamber names and amounts in place. An oblique face must expose the four casts before the labels appear. Tight portrait views use corners. **Four chambers** turns to the section and opens a shallow cut far enough to see the rooms.
- The chamber picker also has direct inlet, tip and outlet views. Turning holds the beat and clears any leaflet out of sight. Returning retains the surface section and camera. Try the same moves on the right. The resulting outlet leads toward the lungs.
- Checked the path from the closed surface to the right chamber, tip, both valves and back with desktop clicks and phone taps. Visually checked the expanded phone at 390 and 320 pixels, including a tall viewport. PR 468 passed 405 Body checks.

### 26 December · Blood left after pumping · [PR 468](https://github.com/vulbsti/BioSim/pull/468)

- Fitted a rolling sample of enlarged cells inside both ventricular tips. At the exercise bookmark the left ventricle went from 140 mL to 50 mL and the right from 142 mL to 52 mL. Each pumped about 90 mL into its own outlet. The number and paths of the cells are illustrative. They stay within a wall that deforms with the beat.
- Checked the two endpoint controls and real taps on the moving sample, ridges and underlying wall at 1366 and 360 pixels. Compared the paths with the wall, ridge and papillary muscle triangles across 100 time steps in an exercise example before deformation. The first layout intersected a ridge during filling and was narrowed. See [model and sources](PHYSIOLOGY_MODEL.md).

### 26 December · From within the lower chambers · [PR 467](https://github.com/vulbsti/BioSim/pull/467)

- Joined the fine crossing ridges on the left and coarser ones on the right into two sculpted surfaces fitted to the reference cavities. Each retains open recesses. At ejection the earlier viewpoint could enter a supporting muscle. The new angles look past it. The independent blood volume calculation is unchanged.
- The builder produced identical files twice. The meshes load on demand in Body. In desktop and phone browsers, tapped the left ridges at filling, changed the beat, moved to the right, picked through a gap to the lining and back to the bridge, reloaded and returned to the section. The exact relief, lighting and deformation are illustrative. See [model notes](PHYSIOLOGY_MODEL.md).

### 26 December · Read the tissue at the whole-body entrance · [PR 466](https://github.com/vulbsti/BioSim/pull/466)

- The eight live close-ups explain their role when selected, using the active nutrient and the presence of transfer. The top action keeps the name of the organ on narrow phones. Open beside a circle goes to the tissue. In short layouts a selected caption uses the space of the numeric reading for the explanation. The reading is still in About and at the experiment clock.
- Checked the camera and controls at both desktop and mobile widths. Verified the difference between the first instant of the meal and the later glucose crossing. Inspected short layouts at 320 × 600 and 1270 × 700. This checks what the controls offer. Independent comprehension still needs a visitor.

### 26 December · See the incoming film and stay on the same villus · [PR 465](https://github.com/vulbsti/BioSim/pull/465)

- Opening a tip includes a liquid cross-section and an incoming example when the simulated state has uptake. Local motion follows it through the lining. Tap the liquid or symbol to hold that point. Select a blood vessel or lacteal to filter the available examples. In the food-only comparison with no added fat, the lacteal has no incoming fat to trace.
- The shortcut on the passage and the controls on the tip now follow the same projection. The separate illustration is labelled **Example section**. Checked the direct route with food and water and the tip route on desktop and phone. A shared cell leads to two different paths. Surface contact in the passage is geometric. The illustrated film at cell scale is representative and cannot give the rate at a particular site.

### 26 December · See the contact at the chosen fold · [PR 464](https://github.com/vulbsti/BioSim/pull/464)

- Villi checks a projection against the triangles of the rippled surface, then checks that the camera can see it. Selection falls back to a nearby visible projection. A direct tap can still choose any exposed tip. The circular magnifier renders the neighbouring wall and liquid from the same scene. It opens the selected villus and follows it on return.
- Verified the site and actual surface intersection at two meal times, in water and partway through the bend. Tested the magnifier on a desktop and phone layout. Moved Activate trypsin to the duct and opened section to prevent the controls from shifting the image when a projection is tapped. The local film illustrates the process. No local uptake rate is inferred.

### 26 December · Compare the pieces and enter the bend · [PR 463](https://github.com/vulbsti/BioSim/pull/463)

- **Watch sorting** opens a simultaneous comparison of two different fragments at the same wave. A coarse wedge returns and a small flake passes through. The fragments represent the mixed contents. **Follow food** takes the flake past the ducts. Inside, the lining occludes the surrounding anatomy. In section the neighboring tissue fades.
- At widths 1366 and 360, compared the fragments at all three stops, selected a piece and the pair without moving the camera, entered the bend, reopened at the ducts and continued to the folds. Also inspected eleven interior frames, checked the wall in both directions and verified absence before outflow and with water.

### 26 December · Breakup over meal time · [PR 462](https://github.com/vulbsti/BioSim/pull/462)

- Opening a saved bite could show its loose flakes at 13.5% opacity until the group was selected again. Direct selection and switching now use the same materials. A squeeze alone cannot make a late remnant vanish.
- The stops below the clock use the sizes and separation visible at each meal frame. For the first bite of the 75 g mixed meal, compare 0, 13, 23½ and 79½ minutes. A 15 g carbohydrate-only example can skip the later stops. These times illustrate the rendering, not a digestion test.
- Checked all twelve illustrated groups under two conditions. At 1366 and 360 pixels, moved forward and back, recovered the same splitting frame, retained the contraction, opened a shared link, returned to the cutaway and changed the selected bite without changing the camera. The oxygen walkthrough now opens **All controls** deliberately, selects an individual air space and uses the visible phone shortcut to start a meal.

### 26 December · One glucose crossing at two sensitivities · [PR 461](https://github.com/vulbsti/BioSim/pull/461)

- The ten illustrated meal rings now begin at the same sites when both runs have supply and net storage. A ring without a delivered carrier remains outside. Background transport stays distinct. Carrier count, shape and symbol motion have separate limits in [the model notes](PHYSIOLOGY_MODEL.md).
- At minute 60 of the 75 g run, ring 6 crosses at usual sensitivity and stays outside at half sensitivity. Ring 2 crosses in both. On 1366 and 360 pixel Chromium views, tapped the centre, switched sensitivity at the same instant, returned to the original camera, reopened the magnified link and entered the matched sample from both rows. Also checked the selected site at the membrane in the 390 pixel layout.

### 26 December · Connect insulin delivery with the inside of a muscle cell · [PR 460](https://github.com/vulbsti/BioSim/pull/460)

- In the meal route the membrane was a narrow strip between empty fields. Joined it visually to the outer matrix and the muscle cell interior. Check the full view, the binding and transport views, the oblique cut and the small replay window.
- Used a smoothed [8DNH](https://www.rcsb.org/structure/8DNH) surface on the internal strands. The shaded depth, matrix and network layout are illustrations. Adjusted contrast to keep glucose delivery distinct from the store. The same five glycogen sites and the same amounts appear at the surface and in the storage view.
- Verified that the matrix and insulin stay outside, the actin and glycogen stay inside, and delivery phase alone does not grow the store. In desktop and touch-width browsers, tapped actin, switched layers, compared sensitivity and restored a selected granule group with the same camera, meal minute and delivery phase.

### 26 December · Watch one gas cross the lung wall · [PR 459](https://github.com/vulbsti/BioSim/pull/459)

- Isolate one transfer from the wider cut. Slow it and keep its original trajectory through the selected breath. The indicator tests the gas position against the two lining edges. Six seconds of display time makes directions easier to inspect. This sample illustrates net transport.
- Checked both transfer signs across four breath positions, the open chamber mesh and marker positions, playback stopping on the far side, a view shared on the wall, the original camera and cut after returning, and zero initial CO₂ transfer. The phone and desktop walkthroughs visit both gases. Moved the location indicator clear of the end of the path.

### 26 December · Select neighboring air spaces and follow gas across a wall · [PR 458](https://github.com/vulbsti/BioSim/pull/458)

- The previous central capillary looked detached. Opened a continuous sample of ten irregular air spaces. Inspected the front, back, oblique cut and partial opening. Closed gaps at adjoining partitions and carried the capillary into a wider wall. Only one path through the vascular mesh is enlarged.
- All ten spaces were picked independently. The gas centers repeat before and after each pick. The near wall exchanges with passing cells, while the outer recesses stop at the lining. Turning off clearance removes the amber symbols. Breath-locked passage, cell bending and hemoglobin remain separate illustrations.
- On phone and desktop select a neighboring space, enter **At wall**, reopen a shared link and return. Check time, breath and camera. The [model note](PHYSIOLOGY_MODEL.md#the-air-and-blood-barrier) distinguishes the samples from both-lung readings.

### 26 December · Compare live readings at the same body instant · [PR 457](https://github.com/vulbsti/BioSim/pull/457)

- In the first-screen review a bare arrow made the difference between meals look like elapsed time. Put the condition beside each value in all four experiment windows and keep the pair in the selected tissue details. A single condition keeps its original reading.
- Checked switching away and back at the same time and camera in all four experiments on desktop and phone. At twelve minutes of Heat the modeled example changes from 5.8 to 6.0 mL/min of sweat while cooling falls from 175 to 61 W. Keep the remaining uncertainty explicit. These are synthetic trials.
- Reserved room for the wall slider and meal balance on short screens. Verified hit targets for both close-ups, Enter buttons and all three sliders from 320 × 600 to 1280 × 720 and on a portrait tablet.

### 26 December · Follow a reversible pulse between the ventricles · [PR 456](https://github.com/vulbsti/BioSim/pull/456)

- The isolated fluid spaces now use the same blue landmark as the coronal cut. Added the atlas opening between the lateral and third ventricles and both visible choroid plexuses in a linked 3D view. The quarter-speed control and directional cue apply to the aqueduct illustration. The model reports blood flow for the whole brain.
- Checked direct picks on fluid and plexus, both directions of the pulse, restored pixels on rewind, return to the same section, time and shared close-up on desktop and phone. The two directions show motion during one cycle. This cannot explain net fluid turnover or measure local flow.

### 26 December · Inspect a slice through the brain · [PR 455](https://github.com/vulbsti/BioSim/pull/455)

- Added an adjustable coronal section through the atlas brain, with 24 deeper structures, a reversible fluid pulse and direct selection on the exposed face. Exact vertex matches reunite boundaries that would otherwise lose whole lobes when cut.
- Checked direct taps on both lateral ventricles, thalamus, hippocampus and white matter at one camera pose. Tests also check the third ventricle and corpus callosum, repeated cuts and reloading a selection with its pulse and clock. Slice colour and motion are illustrative. Regional measurements are unavailable.
- The slice passed direct selection and link replay at 1366 and 360 pixels. Updated the full walkthrough to reveal the experiment controls on arrival and hide the two live views before using an organ label on a phone. The independent close-up still uses the surface material for a fluid space.

### 21 December · Two processes in the same organ · [PR 450](https://github.com/vulbsti/BioSim/pull/450)

- A selected close-up now names its own process, explains the reading scale and keeps its identity on a round trip. Test both Heat circles. The coiled gland shows the rate of secretion. The wet surface shows cooling power. Switch without first clearing the organ or moving the camera.
- **About** can now change the same condition as the overview. The Heat example at minute 12, 38 °C, changed from 175 W to 61 W at the lower assumed evaporation fraction. Changing back restored the original reading. Tested both viewport sizes, one active circle, entering the pore, a saved selection and a return to the original condition.
- See [sweat production and cooling](PHYSIOLOGY_MODEL.md#sweat-production-and-cooling), [air sacs](https://www.nhlbi.nih.gov/health/lungs/respiratory-system), [digestion](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) and [urine storage](https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works). A close-up is an example, while each number describes a larger part of the model.

### 21 December · Start inside a running example · [PR 449](https://github.com/vulbsti/BioSim/pull/449)

- A fresh visit opens the body with two working sections. Keep Exercise, Meal, Water, Heat and the full controls within reach. The small-screen layout reserves the header for these five actions. Direct links retain their chosen view. The compact display is optional and can be saved with the scene.
- Verified all four experiments at 1366 and 360 pixels. Opened and closed the stomach after changing the clock, checked the camera and drawing size, shared the selection, switched to the controls and reloaded. Checked the header from 320 through 1366 pixels. The basic organ list is still available if 3D fails.

### 21 December · Time and movement on the first screen · [PR 448](https://github.com/vulbsti/BioSim/pull/448)

- A running body with a clock labelled simply “Paused” looked inconsistent. The clock now specifies what is paused. Repeating motion has a distinct play or pause symbol and a separate explanation. The slow beat and specialist replays keep their own controls.
- Checked a changing image at constant experiment time, identical images after a freeze, advancing minutes while motion remained held and both controls in reach at phone width. Reviewed the four first screens. The live views show the connection between scales well, but the way to reach them is easy to miss among the other controls.

### 21 December · From the ureter into the bladder · [PR 447](https://github.com/vulbsti/BioSim/pull/447)

- At the end of either ride, see the opening in the deformed bladder and the short jet. Both the ride and the magnified view use the same opening, flow gate and pulse clock. The wall is a cutaway of the atlas with illustrated folds, a small patch at the tube end and an enlarged jet. The two sides share production.
- Touch the mouth or use **At inlet** for the arrival. Return to the ride or save the inlet and reopen it. Checked the tube endpoints at three filling levels, hidden and dry states, desktop and phone clicks on opposite sides and camera position after return.

### 21 December · Preserve the drawing area on phones · [PR 446](https://github.com/vulbsti/BioSim/pull/446)

- The long walkthrough caught a 218 px heart canvas on a 360 by 800 screen after adding beat control. Reserving space for the drawing inside the grid keeps both the heart and kidney views at 232 px on that screen. Shorter layouts allow vertical scroll while preserving the controls.
- Checked seven organs and selection in place at phone and tablet sizes. Replayed the heart and kidney journeys with their separate clock and opening controls.

### 21 December · Inside both kidneys in the body atlas · [PR 445](https://github.com/vulbsti/BioSim/pull/445)

- Cut both BodyParts3D kidneys in place. Keep their renal vessels, separate walls and branching urinary outlets. The striated fans illustrate tissue around 13 terminal points on the two collecting systems. The independent Human Reference Atlas example retains its own cups and pyramids.
- Follow the selected branch on the correct side through the tube and into the bladder. Rewind the surface wash on the same clock as the ureter motion. The rate still covers both kidneys. The filtration balance and the controls stay reachable on narrow screens.
- Checked plane positions, attachments and visibility on the atlas. Tested shallow and deep taps at the same point, replay, right inlet and return, a saved cut and entry into the left ureter on desktop and phone. Checked control hit targets from 320 to 1366 pixels.

### 21 December · From the intact bowel to a moving meal · [PR 444](https://github.com/vulbsti/BioSim/pull/444)

- Drag the wall directly from the intestinal surface in Meal or Water. This opens the existing registered, moving coils. The large intestine keeps its own example with a longer clock. Select the middle loops to see how the lining takes up nutrients.
- Keep the optional close-up through the first drag, through Surface and Activity and on return from the lining. Mixing replays one illustrative cycle at a fixed experiment time. A shared view can hold that phase even with the wall closed. The measurements still describe the whole small intestine.
- Desktop and phone checks cover the drag, selection in place, a real close-up, changed and restored pixels, entry and return, and a saved closed view. The long walkthrough also needed to check the two visible entry cards independently of the separate Watch together button.

### 21 December · A breath through a moving lung section · [PR 443](https://github.com/vulbsti/BioSim/pull/443)

- Cut all five atlas lobes separately in the frontal plane. Keep the weighting and deformation of each lung surface on its own cut face. The fine airway endings and porous appearance are illustrations. The air volume belongs to both lungs. The new opening is independent of the chest and diaphragm study.
- A covered airway no longer intercepts a click on tissue in this section. The same location at two depths selects the upper lobe's supply and then the exposed apical branch. Check travel along the branch, return and sharing without resetting the breath or camera.
- Checked the five moving contours, opening and reversal with the mouse, direct picks by mouse and touch, and the rendered difference from inhalation to exhalation and back. Allow the small differences at cut edges. Test the returned geometry independently.

### 21 December · One heart through the opening · [PR 442](https://github.com/vulbsti/BioSim/pull/442)

- Restore the section to the atlas origin on the entered surface. A shallow cut now leaves the exterior lit. The wall and the slowed beat have separate controls. The camera holds its pose until Four chambers or Enter is chosen. Volume leaders and tissue picks use the displayed position. Inside still offers the previous dedicated study.
- Checked sampled atlas vertices before and after an interior visit, the heartbeat at the surface and inside, continuous dragging, left ventricle entry, valve selection, return, reload and closure at desktop and phone widths. Body uses the same solved beat as Pulse. Four seconds per beat is playback speed. The heart rate reading still belongs to the experiment.

### 21 December · Open the liver and pancreas under the pointer · [PR 441](https://github.com/vulbsti/BioSim/pull/441)

- Use the registered section directly from each surface. Keep its surrounding organs, frame and orbit. A separate Cutaway command still offers the larger isolated section. A branch or sampled islet remains individually selectable and can lead to a deeper study. The islet locations are illustrative.
- Checked continuous opening and reversal, branch picking, selection by name, sharing a partly opened section and closing it after reload. Compare the canvas rectangle and virtual camera on both sides of the first drag at desktop and phone widths. A saved view holds the experiment at the same minute.

### 21 December · Why is there so much less urine than filtrate? · [PR 440](https://github.com/vulbsti/BioSim/pull/440)

- A bright band moves inside the exposed nephron, then continues along the duct. The same positions on the tube start a second wash into the surrounding tissue. The ascending limb has no water-return wash. The signal reaching the collecting duct still controls its water uptake. Lumen and recovery strips share one reversible coordinate.
- The kidney window follows the band. Enter to inspect the same place. **Whole unit** stops the camera following it and shows the full course. The rate summary covers both kidneys. Moving this slider changes neither their balance nor the adjacent bladder window.
- Checked eight positions and inspected the controls at 320, 360, 800, 1120 and 1366 px. The first layout hid part of the first coil on small screens. There is now separate room for the scrubber. Verified identical canvas pixels on a reverse seek, stable rates, selection and links with both clocks at 1366 and 360 px. Per-segment volumes, real transit times and tracking an individual sip are outside the model.

### 21 December · Ureter waves meet the bladder · [PR 439](https://github.com/vulbsti/BioSim/pull/439)

- The complete browser run on the PR 434 snapshot stopped on an overlap between About and Enter in the expanded stomach view. Restricted the hit area to its own visible label. Keep the existing center-hit check on every visible button, summary and select.
- The bladder window looks at the openings in the floor of the bladder. Inflow scrubs the wave on the attached ureters and changes the bright ripples inside. The same timing survives entry, switching sides, returning and reopening a link. When there is no inflow or too little liquid to show jets, the window explains the limit and entry opens the full organ.
- At 360 px, changing from two rates to one reading on return changed the available scene height. Gave the two lines the same space as one reading with its motion control. Verified stable camera and stable stored amount while moving the ureter wave, including the low-volume case, at 360 and 1366 px.
- Checked right peak, interval and left peak at 24, 60 and 115 minutes on both screens. The alternating pattern is illustrative. The model still owns total urine production and storage.

### 21 December · Touch the material crossing the lining · [PR 438](https://github.com/vulbsti/BioSim/pull/438)

- The selected nutrient stays visible in the intestinal window. The previous focus routine skipped nested meshes, so the carrier looked empty and the chains nearly vanished inside the cell. Removed a second bright sphere that could be misread as another particle entering a vessel.
- The same structures are selectable in the enlarged villus. The tap pauses the replay, isolates the material and keeps the camera in place. Hidden coats and salts stop receiving hits. A touch in the middle of a ring also works. The fold view keeps its own selection behavior.
- Inspected the three meal constituents at four positions in the small window. Checked the fat transfer at eight positions inside the villus. Browser checks cover camera stability, paused playback and selection on both viewport sizes. The enlarged symbols condense intracellular chemistry.

### 21 December · Two windows on the same meal · [PR 437](https://github.com/vulbsti/BioSim/pull/437)

- Hold a meal and scrub the stomach wave and intestinal crossing independently. The two windows sample the same scenes as their full views. Enter the villus to follow the material under inspection. Selecting Fat follows a new package to lymph. Protein and Carbs follow an amino acid and glucose into blood. At a minute without uptake the lining remains available with the replay off.
- Preserve each phase through entry, scrubbing inside, return, switching nutrient and restoring a link. Changes to the simulated minute still come from the experiment clock. These are separate magnified sample motions at that minute.
- Check both views in a browser. Compare the pixels inside both windows, move one clock at a time and confirm the other view holds still. The fat example still needs a clearer transition during assembly.

### 21 December · Follow liquid over the skin · [PR 436](https://github.com/vulbsti/BioSim/pull/436)

- Used a shared phase for the enlarged pore and its window on the body. Replaced the large round bead with a surface that grows from the duct, spreads over shallow relief, feeds a winding rivulet and recedes. More of the surface stays wet with less evaporation. Replay this example separately from the minutes of the heat experiment.
- Camera and clock stay fixed as you touch the pouring liquid and change evaporation. Checked by pointer and touch at both browser sizes, then returned to the body and reloaded an interior link. Reviewed oblique and front views.
- [Evidence and limits](PHYSIOLOGY_MODEL.md) distinguish the model’s whole-skin water budget from illustrative wetting. The assumed evaporation percentage is an input. Surface motion, local rate and particle size are illustrative.

### 21 December · One exercise moment across scales · [PR 435](https://github.com/vulbsti/BioSim/pull/435)

- Both windows now share the enlarged scenes’ actual clocks. The lung used an independent fallback for moving cells and the fibre had separate timing for vessel transit and shortening. Holding one changes neither the other window nor the step or workload. Selecting stays in place. Entering the muscle window goes to the capillary.
- Stored breath and passage independently of the stride in a view link. The comparison is between local processes. It does not claim that a particular cell in the air sac is the cell beside the muscle.
- On desktop and phone, compared the pixels in each window before and after scrubbing. Checked movement in the chosen image, an unchanged companion, the camera and time through a round trip into each view, and both positions after reopening a link.

### 21 December · One red cell passing a muscle fibre · [PR 434](https://github.com/vulbsti/BioSim/pull/434)

- A surface pick on any of twelve red cells or an oxygen pair holds the frame. The cell, retained oxygen, departing oxygen and one receiving mitochondrion stay bright. Other cells and tissue turn translucent. The comparison is per litre of blood for all skeletal muscle.
- **Follow** travels with the chosen example. A local slider moves it in either direction including through the former four-cell repeat. Links to this view save the chosen cell's progress. Stepping back recovers the capillary camera. Returning out of the sample restores the matching local leg phase.
- Checked real taps, reversible travel, changed oxygen split in recovery and a saved link in both browser sizes. At the example effort and 8:00 the displayed split is 78 mL/L onward and 115 mL/L transferred. At 20:30 it is 186 and 10. The burden and the timing of any individual red cell remain unknown.
- The wider walkthrough at PR 430 stopped where the meal test counted **Watch together** as a third destination. It now checks two entry choices and the paired control separately. Replayed the route through release, storage and the kidney successfully. The whole walkthrough needs another run.

### 21 December · See tissue work beside a leg vessel · [PR 433](https://github.com/vulbsti/BioSim/pull/433)

- A muscle example stays anchored to the selected side. Watch the capillary on an arterial route. During a step, follow the popliteal or femoral vein to the sinus in the calf. Left and right use opposite phases of the same illustrated stride. The link to muscle is regional and deliberately skips the unmodeled branches.
- Enter and exit at the same position. Test the right thigh and the opposite calf, sliders at both scales, original camera, whole-body step and re-opening from a link at desktop and phone widths. The window illustrates exchange or local compression. The pump example has no assigned local flow rate.

### 21 December · Pick a moving artery or vein · [PR 432](https://github.com/vulbsti/BioSim/pull/432)

- Match picks to the posed route across the joints. All 16 artery and 14 vein entries come from the highlighted walls. The two halves of the inferior vena cava are separate entries. Select a leg vessel and change direction to inspect the paired structure on that side.
- Tested the thigh, knee and abdomen on desktop and touch, plus a named vessel, a shared link, clearing a held step and resuming movement. Check the [anatomy and display limits](PHYSIOLOGY_MODEL.md#supply-and-return-in-both-legs).

### 21 December · Follow the blood in both directions during exercise · [PR 431](https://github.com/vulbsti/BioSim/pull/431)

- Walk the parent links from the anterior and posterior tibial vessels on each side. Only source and contact chains carry the moving highlight. The reference atlas has 96 supply and 64 return segments along these paths. Enlarging the walls makes them legible on the whole body. Keep capillary exchange in the tissue view.
- **To legs** and **To heart** share the existing circulation clock, atlas and deformation. Test both directions, unselected muscle shading and shared views at the same camera, stride and minute. Whole-muscle flow remains an aggregate. The highlight does not resolve local speeds or an individual blood cell.

### 21 December · See the near side of the head and follow the next tap · [PR 430](https://github.com/vulbsti/BioSim/pull/430)

- On the held step the back of the head could cover the face. The skin now tests and writes depth during exercise. Keep the separate facial anatomy in the head frame, including when a visitor selects a structure. Check alignment across eight phases in the geometry test.
- Checked the whole figure from six views, including a held stride, rear and standing. A tap on the forehead can now lead directly to the thigh and back. Check the anatomy, camera, stride and minute on both phone and desktop. The walking example is still one reference recording.

### 21 December · Change a condition from inside the live view · [PR 429](https://github.com/vulbsti/BioSim/pull/429)

- [Sweat and cooling at 38 °C](http://localhost:3016/body/?case=heat&dose=38&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&compare=runoff). Switch one input without leaving the body. At 12 minutes, reducing evaporation from 75% to 25% in this example raises the sweat rate from 5.8 to 6.0 mL/min but cuts cooling from 175 to 61 W. Compare retained droplets with the vapor. The arrows show reference and selected values at the same minute.
- The four comparisons use the existing worker series, graph and links. Protein and fat are added together while carbohydrate stays fixed. An existing lab, recording or guided path keeps its own comparison. Checked both directions and both readings at one pose on desktop and in phone emulation. These are illustrative responses.

### 21 December · Live body and tissue on a phone · [PR 428](https://github.com/vulbsti/BioSim/pull/428)

- [Open the live meal on a phone](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&angle=surface&pose=0,0,1,0,0,0&full=1). Use opposite corners to leave the body reachable. The title below a circle opens the tissue and the numbers stay on the experiment clock. Below 320 px wide or 560 px tall, keep the existing individual entries.
- Checked 320, 360, 390, 768, 1024 and 1366 px in Chromium, including touch emulation. Fixed cropped readings, a breathing control collision and the body-only toggle at the smallest size. The test changes the minute, switches anatomy, enters the stomach, returns and resizes without resetting the session. Physical devices are unverified.
- The separate full browser run at PR 423 passed Body including asset and WebGL fallbacks, Pulse, and the oxygen journey at desktop and phone widths.

### 21 December · A live look inside from the first screen · [PR 427](https://github.com/vulbsti/BioSim/pull/427)

- [Oxygen in and out](http://localhost:3016/body/?case=run&dose=60&t=48&angle=surface&pose=0,0,1,0,0,0&full=1) · [Digestion and uptake](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&angle=surface&pose=0,0,1,0,0,0&full=1) · [Making and holding urine](http://localhost:3016/body/?case=drink&dose=600&t=48&angle=surface&pose=0,0,1,0,0,0&full=1) · [Sweat and evaporation](http://localhost:3016/body/?case=heat&dose=38&t=48&angle=surface&pose=0,0,1,0,0,0&full=1). Wide screens show two linked sections in expanded anatomy. Select either circle in place, or deliberately enter the tissue below it and return at the same minute and angle. The heat pair magnifies the same moving gland twice. Other pairs share experiment values, not individual tracked molecules.
- Checked all four on desktop at 1366 × 768 and 1120 × 600. Found and fixed a kidney model loading race and a button obscured by the lung controls. Tests cover routes, nutrient-specific labels, in-place selection, hiding the windows and returning. Desktop first, compact screens retain the existing entry views.

### 21 December · Meal in the circulation · [PR 426](https://github.com/vulbsti/BioSim/pull/426)

- [Beyond the liver](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&trace=proteinCirculating&angle=meal-route&pose=0,0,1,0,0,0) · [Glucose on the same route](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&trace=mealCirculating&angle=meal-route&pose=0,0,1,0,0,0). The whole-body picture previously stopped at the portal branches. The same selection now reaches muscle via the hepatic return and pulmonary circuit. The portal and systemic views share one meal clock. The displayed concentration follows the chosen nutrient into the organ inspector.
- At minute 90 the protein example shows 64.8 mg/dL leaving the liver, 56.5 entering the right heart, 56.4 in lung blood and 48.9 in muscle blood. Checked the zero-time counterexample, switching to glucose, selection in place, restoring the camera, guiding forward and returning on phone and desktop. The concentration gradient alone cannot establish uptake.

### 21 December · Delivery and protein formation · [PR 425](https://github.com/vulbsti/BioSim/pull/425)

- [Meal protein at minute 90](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&trace=proteinStored) · [From blood to muscle](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&organ=muscle&view=muscle-amino~protein-body&angle=surface&pose=0,0,1,0,0,0). At minute 30 the mixed meal contributes 16.9 mg in muscle blood, and only 0.08 mg/min is added to the reserve. At minute 90 those readings are 170.1 mg and 9.43 mg/min. Select a carrier, a ribosome or the protein itself. The membrane illustration separates the two surfaces even though the tracer groups the free tissue amount.
- Checked cumulative storage against the integral of the rate, a backward seek, a meal without added protein and two-way travel from liver to muscle and the ribosome at 360 and 1366 pixels. The overview no longer offers digestive wall controls while showing remote storage or usage.

### 21 December · One link in a protein · [PR 424](https://github.com/vulbsti/BioSim/pull/424)

- [Watch one amino acid join a chain](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&organ=muscle&view=ribosome~protein-body&phase=.345&cut=100&still=1&angle=ribosome&pose=0,0,1,0,0,0). Four registered structures supply two moving transfer RNAs and the two subunits. The gold unit stays attached as the earlier carrier leaves. The new bond is enlarged so it reads at phone size.
- Checked closed and open picking, selection without camera movement, the following camera and a saved step at 360 and 1366 pixels. Returning reselects the protein reserve at minute 90. Opening a teaching example leaves the meal unchanged.

### 21 December · Follow fat from blood to reserve · [PR 423](https://github.com/vulbsti/BioSim/pull/423)

- [Where is the fat now?](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&trace=fatCirculating). At minute 90 in this example, **In transit** splits into 1.69 g in blood and 3.88 g distributed to tissues outside storage. These numbers are for the whole model, with lymph kept separate. Opening either sample changes to the corresponding fat-tissue measurement. The vessel and skin anchors show representative sites only.
- [Rate and amount stored](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&trace=fatStored). Compare net storage over the preceding interval with the amount held now. A new meal starts with no interval. Use the right window to inspect the same droplet at 33.1 mg stored across all fat tissue. The two projections advance the capillary scene once per frame. Check all four returns on a phone and desktop, the sugar comparison and the split across both runs of the lipase comparison.

### 21 December · See this meal against the existing droplet · [PR 422](https://github.com/vulbsti/BioSim/pull/422)

- [Inside fat tissue](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&organ=gut&view=adipose~lymph&angle=surface&pose=0,0,1,0,0,0). The original cell shapes repeated and the difference between no meal and minute 90 was hard to see. White fat cells now meet along shared irregular boundaries. Each encloses a distinct oil droplet with room for a peripheral nucleus. Three fine blood vessels curve around the cells. Orange marks this meal's contribution to reserves. The rim has an exaggerated scale.
- Select [one droplet](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=180&still=1&organ=gut&view=adipose~lymph~droplet-9&angle=surface&pose=0,0,1,0,0,0) and then its neighbor. Confirm selection fades everything else and keeps the camera in place. Rewind the experiment, return to the same minute, compare the same pixels within the selected droplet, then go back to lymph. Check all 19 contours and the shared reading. The actual cell size, number and site of stored mass remain illustrative.

### 21 December · Where fuel from this meal was used · [PR 421](https://github.com/vulbsti/BioSim/pull/421)

- [Fuel used so far](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealUsed). Choose **Full body**, then **Add a walk**. At minute 45 of this synthetic example, brain use exceeds skeletal muscle use at rest. In [the walk](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealUsed&compare=walk) skeletal muscle has used more of this meal's sugar than the brain. The bars share a scale. The white marks show amounts at rest. Tap a tissue to investigate it, or choose **Muscle energy** and inspect the mitochondrion. The sample shows energy production in general.
- Trace each transfer of marked material into the existing oxidation and conversion totals. Check their tissue sums on every frame for all three nutrients with and without the walk. Check that a new meal resets attribution. The protein view shows conversion in liver. The fat view keeps brain use at the zero assigned by this model. Exercise the comparison and clock at desktop and phone sizes.

### 21 December · Follow stored meal sugar · [PR 420](https://github.com/vulbsti/BioSim/pull/420)

- [See where the sugar is stored](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealStored). At minute 45 of this example the model holds 5.62 g in liver glycogen and 2.17 g in muscle glycogen. The two amounts add to the displayed 7.8 g. Rewind, compare the deposits, enter either sample and return. The labels cover the whole liver and all skeletal muscle. The magnified fields show representative tissue.
- Check both entrances, updated readings, pause, time, framing and deselection on a phone and desktop. The full walkthrough at PR 415 also exposed a wrapped description that pushed both stomach entry labels below the edge at 360 × 800. Keep the description just below the two entrances in portrait. Check both touch targets after selecting and after returning.

### 21 December · Find a selected amount on the body · [PR 419](https://github.com/vulbsti/BioSim/pull/419)

- [Food left in the gut](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealDigest). Switch from **Digesting** to **Blood + tissue**, then choose **Protein** and repeat. Compare the two routes to [the liver](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealCirculating) with [Fat in lymph](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=90&still=1&trace=lymphFat). The chart used to change while the body looked nearly identical. Now the digestive organs or their collecting vessels stay clear and other structures fade. The portal veins illustrate entry into blood. The total includes other blood and tissues.
- Verify the projected anatomy changes on a paused clock with stable bounds and camera. Select the same amount twice to clear, or use the shared wall slider to return to the contents. Check meal and lymph values survive the fade, and keep direct vessel selection available.

### 21 December · From an opening on a fold to liquid in the stomach · [PR 418](https://github.com/vulbsti/BioSim/pull/418)

- [Watch the streams reach the food](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway~~juice&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0). [Stand beside the folds](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway~cutaway~juice~inside&cut=57&still=1&phase=.62&angle=gastric-cavity&pose=0,0,1,0,0,0). The trail previously stopped at a fixed distance even when the meal receded. Start at a pit on the changing mucosal mesh. Use the current intersection of wall and liquid to aim the film. Spread it over the same triangles as the food or water. Keep the lining and liquid visible when isolating the streams.
- Check the mouth position and cast a ray from the wet end onto the liquid early and late, through the inlet and with water. Check two wave positions and return to the same cut and moment from the inside. These enlarged pale streaks illustrate clear liquid. Their number and timing do not report secretion rate or acidity. The individual pit study is a representative close-up.

### 21 December · Watch the chosen food separate · [PR 417](https://github.com/vulbsti/BioSim/pull/417)

- [Find the separating pieces of Bite 3](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway~~bite-3&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0). The bright sliver in the section can be only a few pixels high on a phone. Render the same 19 pieces, pool surface and cut face with their existing lights in a second view. Mark the group in place, fit the enlarged view around its moving extent and stop magnifying further when the pieces become small. The view is for observing breakup, not measuring diameter.
- Recompute surface contact on a paused selection. Limit the ripple to a neighborhood in three dimensions. Let the enlargement and the marker disappear when the selected food is gone. Compare the early meal, 12, 24, 60 and 120 minutes. Check that the original frame returns on rewind, then switch groups and choose the enlargement to travel to the second bite.

### 21 December · Keep the food and explanation in reach · [PR 416](https://github.com/vulbsti/BioSim/pull/416)

- [Pick a bite in the open stomach](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0). Selecting **Contents** used to add a row of controls. Picking a mixed-meal bite added a second row and could change the projection. **Pick a bite** is now present when the meal section opens. From a selected bite use **Follow this bite** or **One protein cut**. Select **Gastric juice** to see **One gland** again.
- Compare the canvas, cut and wave control before and after selecting a bite, all food, the juice and the folds. Verify the camera and the selected explanation at 320 × 640, 360 × 740 and 414 × 896 as well as the tablet layout and desktop. On short screens the explanation comes before the experiment clock. The lower readings can still require scrolling.

### 21 December · The two sides of the papilla · [PR 415](https://github.com/vulbsti/BioSim/pull/415)

- [Face the ducts from inside the gut](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~juice-path!biliary%2521%2521juice!pancreas~pancreas&angle=face-ducts&pose=0,0,1,0,0,0&phase=.642&still=1&cut=100). A previous illustrated endpoint was about 4 mm from the matching intestinal stream in atlas space. The two duct casts now taper to the same mound seen from inside. The illustrated openings share the exact centers of the colored streams. The colors disperse across the moving meal.
- **At opening** uses the time the moving food passes the ducts. **Follow food** changes the camera while retaining that instant. The fixed close view limits shortcuts to the structures at hand. The nearby stream, papilla and lining remain selectable. Tracing the pancreatic stream in reverse now selects the pancreatic duct.
- Tested the seam, movement under a fixed camera, selecting each stream directly, share and restore, and switching to the moving view. This verifies the illustrative geometry and interaction. The two bands indicate origin. They do not measure mixing or establish an individual duct arrangement.

### 21 December · Where the pancreatic proteins go · [PR 414](https://github.com/vulbsti/BioSim/pull/414)

- [Ride alongside pancreatic juice](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=juice-path~biliary!!juice&phase=.615&still=1). From **Acinus** choose **Follow juice**, **Follow duct** and **With juice**. The local clock moves a streak through FJ1896. The optional ride follows it from one tributary to the illustrated join. The second branch remains separately selectable. **At opening** looks into the same bend as gastric emptying. Pick **Activate trypsin** to investigate the next process.
- Verified outward ray intersections through the atlas portion, replay position, touch selection, movement with the sample and return through the nested views at 1366 and 360 pixels. The outlet is reconstructed. The width, speed and colored highlight are illustrative.
- The extended walkthrough at PR 412 stopped on the gut after a drink. The new summary had lost the blue-water cue. Restored it next to the amounts held and absorbed, with a separate message before the first transfer. This checkpoint includes the focused regression check.

### 21 December · A protein is activated before it cuts food · [PR 413](https://github.com/vulbsti/BioSim/pull/413)

- The pancreatic acinus and the intestinal protein view open the same five-stage replay. See the short gold piece leave and the new green end tuck in. The first cut happens on the arriving enzyme precursor, the next on food. **Keep link** applies to this molecule alone.
- The intestinal enzyme uses human 7WQW and the pancreatic fold reuses human 1TRN. The motion, activation peptide and membrane attachment are illustrated. Check the brush border against the [source limits](../public/ATTRIBUTION.md#trypsin-activation-at-the-brush-border).
- Test the precise touch on the link, a held comparison at a fixed time and angle, saved view, release, cut and return. A mixed meal is required for this comparison. All 195 gallery images decoded, including 150 Explore examples.


### 21 December · From a papillary muscle to its two valve flaps · [PR 412](https://github.com/vulbsti/BioSim/pull/412)

- Five optional angles face across the cords. Selection stays in place. Each muscle leads to the two flaps drawn on its fan. On return the original viewpoint and the latest selection can be used together.
- A selected muscle now hides its own far side when surrounding tissues fade. The grain on the enlarged cords moves with them. Check the five views against both ends of the beat, the camera centres against the blood spaces and the flap buttons against the geometry.
- The full browser run on the PR 406 snapshot passed the Body walkthrough and fallback, Pulse and both oxygen journey layouts. Later changes have their own targeted checks.


### 21 December · Look toward the ventricular muscle · [PR 411](https://github.com/vulbsti/BioSim/pull/411)

- Two new directions face the ventricular walls. The ridges use flattened roots, tapered crests and branches on the actual atlas casts. Tissue grain follows the contraction. The pattern illustrates the different widths on the two sides.
- Check a ridge by touch, watch the local volume change, change sides at the same beat and restore the section after reopening the link. All eight inside positions must remain inside their own cavity. Check both sets of edges for closed cuts.


### 21 December · Follow related organs in place · [PR 410](https://github.com/vulbsti/BioSim/pull/410)

- The outline follows the selected organ, independently of the highlighted measurement. On phones the entry controls sit below the figure. At 390 × 844 the meal canvas grew from 228 to 326 pixels tall. A map pin selects a related organ without entering it. The same clock, pose and experiment apply. These are related locations, not necessarily direct anatomical connections.
- The explanation follows the current organ and nutrient. It distinguishes gut contents, the fraction of a blood concentration from the meal, liver reserves and secretion vs circulating insulin. Water uptake and urine production remain distinct. Heat connects sweat to cooling. Exercise connects breathing, pumping and muscle demand.
- Checked direct taps, switching and clearing across four experiments, a mixed meal at different times and selection of the lymph duct from the fat view. A 320-pixel screen originally scrolled the model to reach the inline link. The pin now stays in the entry row.

### 21 December · A flexible disc and its changing load · [PR 409](https://github.com/vulbsti/BioSim/pull/409)

- The common red cell surface now uses the disc profile already used at the splenic slit. The sample in the lung flexes with capillary width. In both the lung and the muscle, oxygen symbols follow individual points on the turning surface. A released portion leaves from the point where it was last attached. The amount still comes from the same blood model. A symbol represents an amount per litre, far larger than an oxygen molecule.
- Compared the old and new render at the same six stops. Checked wall clearance, both central depressions, the moving sites, direct selection, a return through hemoglobin and both ends of the ride. The deformation is illustrative.

### 21 December · Make the route to a red cell reversible · [PR 408](https://github.com/vulbsti/BioSim/pull/408)

- **Duct** continues inside after an inside approach. Scrub the length of the duct without changing the breath. Advancing through the section leaves the opening slider independent. A selected air pocket stays on the wall until **At rim**. **Enlarge** opens the wall around the chosen sample. **Follow** then rides with it.
- From a named branch at 83%, stop at 90% in the airway and 28% in the duct. Pick an opening and tap cell 2 on the rim of pocket 17. Changing cells in the enlargement holds the camera. Reopen a link while riding and step back through the four saved places. Checked the oxygen reading and the held 45% breath. The airway and wall enlargements are representative, shared by multiple branches.

### 21 December · Follow narrowing to the next fork · [PR 407](https://github.com/vulbsti/BioSim/pull/407)

- A named bronchus now leads into the shared small-airway example. The camera can travel through the narrowing. **Here** and **Open** compare directions at the same instant. The inside wall carries the local colour cue. The pressure model and the slower sweep of the hairs remain illustrative.
- Tested unchanged position as the diameter and breath change, both openings at a held breath, a return to 83% along the named branch, the lining and a saved view. The phone screen keeps the description behind the name so the upper opening stays reachable. The simulation tests check that the viewpoint stays on the lumen axis and both openings are pickable at different phases.

### 21 December · Keep room to inspect and explain · [PR 406](https://github.com/vulbsti/BioSim/pull/406)

- The full browser run at PR 400 found that a hidden hover label prevented expanded desktop inspection from using the side columns. At 1366 × 768 the synapse now has 572 vertical pixels instead of 441 and selecting a receptor opens the local explanation beside it. Details in a replay now use its own description. The previous summary showed carbohydrate in the stomach next to a receptor in the brain.
- Tested heart, smell synapse, mobile body selection, the meal surface and the branch list. Switching from **Air sacs** to **Upper** keeps the viewport and the angle. The pocket selector now leaves the breath slider clear. The separate full walkthrough still needs a new run.

### 21 December · A close look at the airway lining · [PR 405](https://github.com/vulbsti/BioSim/pull/405)

- Cell boundaries move with the folded wall. Curved hairs remain attached as they push the film. Selecting either keeps the other visible and preserves the angle. The slow demonstration ties a repeatable sweep to the local breath. Film speed and hair counts are illustrative.
- Checked the positions of grains and cilia on both halves of the replay and at the loop. At 1366, 360 and 320 pixels picked one grain in the live lining, selected the cilia, reversed the airflow and recovered an identical canvas at 34%.

### 21 December · One passage from the windpipe into either lung · [PR 404](https://github.com/vulbsti/BioSim/pull/404)

- The reconstructed fork now shares 44 points with the end of the windpipe. The same wall continues ahead on the twenty named routes. A wider view keeps both openings in reach on narrow screens. Pick on the wall, then decide where to go. The next airway still skips generations and changes scale.
- Tested both sides with a pointer and touch at 1366, 360 and 320 pixels. Compared the actual wall and camera transforms at both entries. Reversed travel with the breath held still, changed the breath in place, switched branches and reopened a saved route.

### 21 December · Touch the same structure in both runs · [PR 403](https://github.com/vulbsti/BioSim/pull/403)

- The two rows reuse a model. Picking restores the chosen row's geometry at the last rendered instant. Shared selection also works from a list, through a close-up and in saved links. The local explanation separates the resting state from reduced recruitment and compares the amounts stored across all muscles.
- Checked desktop, 360 and 320 pixels. At 31% of delivery, tapping the same position on the upper and lower cells picks a carrier and the underlying vesicle respectively. Both rows highlight the chosen structure. Returned from GLUT4 at that phase and reopened a link with the new glycogen selected. Branches and carrier counts remain explanatory illustrations.

### 21 December · Keep the opening visible during selection · [PR 402](https://github.com/vulbsti/BioSim/pull/402)

- On an open or closed outlet, select a section of the wall. A soft transition across connected panels retains the far lining and moving contents. At tablet widths the explanation now sits to one side. Narrow screens use a shorter panel above the passage.
- Compared the ring at two phases with five selections. The camera, surface vertices, contraction phase and experiment time stay fixed. Turning towards the pits deliberately changes the camera. Color and wetness are illustrative.

### 21 December · Travel independently of the experiment · [PR 401](https://github.com/vulbsti/BioSim/pull/401)

- Expanded interiors can travel in either direction along the existing gastric and intestinal camera paths. The controls pause when a visitor picks something, grabs the view, switches contexts or leaves the page. They never advance the experiment, carry an extra transfer or enter an unrelated scene.
- Tested the outlet with keys and buttons, while the tools were hidden and after opening a saved link, at 1366 and 360 pixels. Compared before and after views through the stomach, inside the colon and below the surface at 320 pixels. This is constrained motion along existing paths. The separate first-bend replay follows the selected portion.

### 21 December · Absorption at the moving surface · [PR 400](https://github.com/vulbsti/BioSim/pull/400)

- Show eddies, fragments and short streaks on the actual moving liquid. Tap a streak to reveal the matching nutrient symbols. Keep the receiving surface visible under inspection. Chemistry, magnification and time remain illustrative.
- Compared the same camera for a mixed meal, water and the empty passage. Tapped one visible streak on desktop and phone, checked its scope and clock and repeated the tap with no intake. Checked that changing the display preserves the sample. The updated gallbladder walkthrough checks the identities of the three available routes, including the single fat cut. Older records through PR 399 are in the implementation record.

[Earlier work through PR 399](IMPLEMENTATION.md) preserves the previous builds, links, references and limits. See [tours](TOURS.md) for working routes.
