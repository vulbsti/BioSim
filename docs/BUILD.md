# BioSim · Build plan and current checkpoint

Read the [experience and quality principles](VISION.md) first. This page keeps the current work, next steps and acceptance checks together. Find an organ in [system coverage](COVERAGE.md) or open a working example in [things to try](TOURS.md).

## Resume here · 1 January 2027

**Current work.** [See the left ventricle empty through the aortic valve](http://localhost:3016/body/?case=run&dose=60&t=48&full=1&angle=four-chambers&cut=77&organ=heart&view=chambers&still=1&beat=.279) · [PR 1253](https://github.com/vulbsti/BioSim/pull/1253). Scrub the beat. Watch the outlet close and the inlet open. Compare **Ejection** with **Filling**, then tap the valve or the ridges near the bottom of the chamber.

**Decisions to preserve.** Select in place. Make travel deliberate. Reveal real contents, tissue action and downstream effects. Keep free exploration as important as guided experiments. Accept prepared inputs from an external system and build with fictional examples. Keep the analyser and Body State document separate. Preserve the existing `simulate` branch. Work from `main` in a worktree and land focused PRs back into `main`.

**Next visible work.** Make the blood itself easy to investigate in the cutaway. Keep the first tap on a chamber stable, preserve access to cords and ridges, and make it possible to follow the flow from there without losing the beat.

**Verification so far.** Snapshot 1253 passed all 821 Body and 21 Pulse checks. The browser tour has been exercised in sections. 72 focused Body checks and all 21 Pulse checks passed. Reviewed nine depths and held phases. Direct taps, valve entry and return retained the cut and beat at 1366, 390 and 320 px. Checked the existing Pulse return at 1366 and 390 px. Independent comprehension, physical phones and diagnostic accuracy remain unverified.

### Where the next effort goes

| Priority | What a visitor should be able to do | How to judge it |
|---|---|---|
| Follow material through tissue | Stay with glucose from a moving intestinal fold into blood and see what changed in the receiving cell. | Turn the camera. The brush border, entry face, inside and exit should be identifiable with labels hidden. Compare a minute with no transfer. |
| See the body respond | Follow a meal from stomach to gut, liver and muscle. Change one input while holding the meal and camera still. | The effect should be visible at the relevant tissue and in the organ’s contribution to the whole. Keep local replays distinct from the meal clock. |
| Find and inspect any working part | Open a new area from the whole body or from a neighbouring study. Select in place and come back to the held event. | Repeat without a saved link on a small phone and a wide screen. Watch for disconnected anatomy, selections that resize the scene or hidden ways back. |
| Check what is actually known | Trace a visible change back to a supplied observation, model estimate or fictional scenario. | Remove the finding or change the assumed input. Look for a remaining effect that the available evidence no longer supports. |

The [coverage inventory](COVERAGE.md) tracks all 16 groups and [questions shared by several systems](COVERAGE.md#questions-across-systems). These priorities guide the next pass. Reorder them when an observed problem makes a different route more useful.

### Insulin from two starting places

The ordinary meal model starts at the pancreas. Compare a sample starting in tissue under the skin and keep the pancreatic route intact as the control.

1. **Working in [1107](https://github.com/vulbsti/BioSim/pull/1107)**. Open a section from the insulin route. Follow one representative sample of regular human insulin between fat cells. Show a cluster breaking up, passage through tissue fluid and entry into local blood. Tap the sample, surrounding tissue and vessel without moving the camera. Rewind or return to the same meal instant. No dosing, injection instructions or predicted arrival times.
2. **Working in [1109](https://github.com/vulbsti/BioSim/pull/1109)**. Locate the example on the whole body. Show the contrasting paths to the right heart. Follow connected vessel surfaces where they exist. End the local inset and label any change of scale or gap in the atlas. Never route a peripheral sample through a pancreatic vein.
3. **Working in [1112](https://github.com/vulbsti/BioSim/pull/1112)**. Let the visitor follow the signal to a muscle and compare the response there. Keep route anatomy separate from the existing pancreatic readings. A quantitative response to an added source needs a separately declared, fictional exposure and a checked handoff to the circulating pool. Missing source data must leave the ordinary meal unchanged.
4. **Working in [1113](https://github.com/vulbsti/BioSim/pull/1113)**. Inspect pancreatic release and muscle stores at that same minute. Magnify one granule, compare the two trajectories and go back to the marked ring.

### Follow a meal without a saved link

1. **Working in [1114](https://github.com/vulbsti/BioSim/pull/1114)**. Make motion easy to find at the stomach, outlet and first bend. Keep separate controls for watching an event and going to the next location.
2. **Working in [1115](https://github.com/vulbsti/BioSim/pull/1115)**. Move from the folds to a working surface. Show the brush, one carrier and a crossing in context. Keep the chosen material and time when going back or continuing. [1116](https://github.com/vulbsti/BioSim/pull/1116) links this step to a visible wet villus on the carbohydrate path.
3. **Working in [1118](https://github.com/vulbsti/BioSim/pull/1118)**. Make breakdown and secretion easy to reach from ordinary entry. Show where juice lands, what changes in a bite and where the fine portion goes. Keep early and late meals honest.
4. [1119](https://github.com/vulbsti/BioSim/pull/1119) connects a selected portal branch to an example inlet and pore. [1120](https://github.com/vulbsti/BioSim/pull/1120) follows storage and the response at a muscle site. [1121](https://github.com/vulbsti/BioSim/pull/1121) plays the intervening trip, with a complete walkthrough from a fresh start. Still to observe with someone new to BioSim — can they distinguish a local sample from the whole meal and predict what changing sensitivity will do?

### Follow oxygen through the body

1. [1128](https://github.com/vulbsti/BioSim/pull/1128), [1129](https://github.com/vulbsti/BioSim/pull/1129) and [1130](https://github.com/vulbsti/BioSim/pull/1130) link the upper airway, orientation maps and chosen bronchus during a held exercise.
2. [1131](https://github.com/vulbsti/BioSim/pull/1131) and [1132](https://github.com/vulbsti/BioSim/pull/1132) keep the chosen route and local comparison through small-airway travel, a duct opening, a red cell and hemoglobin. Named branches lead to representative tissue. Local diameter changes do not alter the whole-lung readings.
3. [1133](https://github.com/vulbsti/BioSim/pull/1133) follows a blue pair through the wall to the receiving cell and its hemoglobin. [1134](https://github.com/vulbsti/BioSim/pull/1134) and [1135](https://github.com/vulbsti/BioSim/pull/1135) let you follow, open and inspect that cell. Continue to the heart and working muscle through the existing circulation example. Verify that returning to the lung brings back the same event.
4. Revisit the body overview and compare a held exercise with a changed input. Check what is actually visible and which connections still look like disconnected samples. Use the same standard for the water and heat experiments.

## How a session resumes

1. Read this checkpoint and the relevant [system entry](COVERAGE.md). Check the worktree, actual main revision, uncommitted changes, open PRs and the deployed build before trusting an old status. Respect existing work.
2. Pick the smallest visible change that advances a shared interaction or a route. State the user question, predicted on-screen difference and counterexample before coding. Identify the current owner of each input and any missing evidence.
3. Build and integrate in the existing viewer. Keep a reproducible short route or synthetic link. Before switching context or after each meaningful milestone, update the checkpoint while the work is fresh. Do not rely on chat history surviving.
4. On interruption, record the partial state and exact next action in the active worktree. On completion, update the relevant coverage entry and log the PR, evidence and remaining limits. Keep the checkpoint short. Store large captures outside the repository. Never publish private data, network addresses or local handoffs.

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

Start in the [system inventory](COVERAGE.md). Each section has a short test, the limits of the current work and an expandable list of implemented parts. Keep it current when adding capabilities or changing their limits. The dated record below is for evidence and past decisions.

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

### 1 January · Keep the pumping chamber and the aortic valve in the same cutaway · [PR 1253](https://github.com/vulbsti/BioSim/pull/1253)

The earlier slice cut through muscle over the contracting left ventricle. A curved teaching cut now exposes the path to the aortic root, with the same boundary for tissue, blood, taps and markers. Softer moving highlights leave room to see the enlarged cells pass the leaflets.

### 1 January · Open the beating heart in section from Explore · [PR 1252](https://github.com/vulbsti/BioSim/pull/1252)

A request to see inside the heart opens both pumps at once. The four-chamber view has its own live example and a matching preview. The heart’s own list keeps the held beat between visits. Specific valve, surface and electrical requests remain separate.

### 1 January · Keep individual fragments inspectable as a bite comes apart · [PR 1251](https://github.com/vulbsti/BioSim/pull/1251)

A tap on one piece of a followed bite holds it in place and makes the rest translucent. The same selection is available from the bite list. Shed flakes carry their source through repacking. The liquid reveals a submerged face locally. A second tap restores the bite, including after a trip to the outlet.

### 1 January · Follow one flake across successive contractions from the body · [PR 1250](https://github.com/vulbsti/BioSim/pull/1250)

Selecting the stomach during outflow pairs the outlet with a moving view of a small flake. The leader stays on the actual stream through the first bend. The two scales use the same moving surface and clock. Visitors can hold a point, open the full passage and share the moment. Clearing the selection brings the villus back.

### 1 January · Keep the sample visible from the pore to the vein · [PR 1249](https://github.com/vulbsti/BioSim/pull/1249)

The tracking view hands attention from the pore to the sample sooner. Neighbouring loops recede without changing positions or replay speed. Return to the wider view for the network. The capillary wall retains its cellular relief around the bend and the fat package stays in reach at the end of its replay.

### 1 January · Change the nutrient while holding the same villus · [PR 1248](https://github.com/vulbsti/BioSim/pull/1248)

The wet fold and its open section share a material choice with the meal chart. The receiving vessel stands out in the cut. Switching during a free crossing keeps the new material on return. A chosen structure, a guide and a frame without transfer take priority. The rate is for the whole intestine. Browser checks for earlier routes now read the selected option instead of matching any item in a menu.

### 1 January · Look between the vessels of an open villus · [PR 1247](https://github.com/vulbsti/BioSim/pull/1247)

A cut exposes a curved bed of supporting tissue with fibres and nuclei behind the blood and lymph vessels. Select it directly or use Core. Opening the lining now reveals the sides more gradually. Selecting an internal part opens a closed section and keeps a partial cut. Switching parts carries the wave sample forward. Back to folds and Follow uptake are in reach on narrow screens.

### 1 January · Follow the meeting point of food and lining · [PR 1246](https://github.com/vulbsti/BioSim/pull/1246)

The tip, opened tissue and vessels share the same curved upper profile. Where the surface crosses a projection it now anchors the moving streak, enlarged symbol and the response along the flank. A change of material changes the cue. No simulated uptake leaves the surface quiet. Parts in front of a selected villus fade more strongly. The full browser suite now passes the existing meal comparison helper into its waterline checks.

### 1 January · Find a real contact in the moving small intestine · [PR 1245](https://github.com/vulbsti/BioSim/pull/1245)

An intestine search opens moving folds and contents together. An absorption question leads to a crossing. If the waterline hides the cell, the current stops and Find from above offers a second look at the same wave. Short links can open an expanded scene in motion without specifying a pose.

### 1 January · Go from a question about lung branches to the moving tree · [PR 1244](https://github.com/vulbsti/BioSim/pull/1244)

Open the five living lobes from Explore. Searching for the inside of the lungs reaches the moving tree, Step inside opens the airway fork and the separate Layers view maps neighbouring vessels. A visit within the same experiment keeps its time and any named bronchus.

### 1 January · Keep the motion visible in the replay caption · [PR 1243](https://github.com/vulbsti/BioSim/pull/1243)

Explain the selected part once, using the space below the clock for the current event. Keep the inline description if the visitor closes the only panel. Applies to vessel walls, injected insulin, two return paths and the paired tissue responses.

### 1 January · Make blood vessel interiors discoverable from Explore · [PR 1242](https://github.com/vulbsti/BioSim/pull/1242)

Add the radial artery ride, cephalic vein return and a moving red cell with visible hemoglobin to Explore. Promote the relevant scene for a specific search and preserve the experiment on a local visit.

### 1 January · See what the extra insulin changes in muscle · [PR 1241](https://github.com/vulbsti/BioSim/pull/1241)

Keep a responding figure beside each of the two muscle sections. Enter a crossing in progress at its held phase, compare muscle action in place and separate common storage from the extra amount in either example. The second run still uses a fictional input already entering blood.

### 1 January · See the muscle response across the limbs · [PR 1240](https://github.com/vulbsti/BioSim/pull/1240)

Synchronise the signal, transporter delivery and glucose entry on the whole body with the two muscle close-ups. Keep glucose outside until the model has a sample, keep the number of possible sites fixed between runs and reveal the stored pool at the final stop.

### 1 January · Compare one oxygen site on the way back to the heart · [PR 1239](https://github.com/vulbsti/BioSim/pull/1239)

Link the selected hemoglobin protein in a passing cell to its four binding sites. Compare the same ring on two model samples and go back through the exact cell, cut, vessel and beat. Support both body branches and the oxygen circuit.

### 1 January · Expose hemoglobin inside the passing red cell · [PR 1238](https://github.com/vulbsti/BioSim/pull/1238)

Open the membrane with the Cell slider. Enlarge the disc toward the observer while keeping the wall still. Show a sample of folded proteins inside it. Pick one in place, see the occupied oxygen sites of a model blood sample and restore the selected protein, vessel cut and replay from a link.

### 1 January · Show the shape of a passing red cell and the wall sliding by · [PR 1237](https://github.com/vulbsti/BioSim/pull/1237)

Align the eye with more of the vessel, stagger the moving discs and give their thick rims and thinner centres different shading. Follow a turning red cell through the fitted section. Make the lining and nuclei easier to read. Reuse the same illustrated blood in the portal vein.

### 1 January · Open a real stretch of the vessel under the pointer · [PR 1236](https://github.com/vulbsti/BioSim/pull/1236)

Fit the wall section directly beneath the body pointer for 44 named vessels. Keep the others selectable with their connected steps. The oxygen tour still draws its own trunks. Give the enlarged cut its own camera and preserve the body selection and held beat through the ride and its shared link.

### 1 January · Select a systemic vessel in place and follow its neighbours · [PR 1235](https://github.com/vulbsti/BioSim/pull/1235)

Make the bright arm, leg, kidney and neck vessels around the selected heart touchable. Name the wall, dim the rest, keep the pulse visible and offer connected steps in the direction of flow. A screen pointer tracks a centreline sample as the body turns. Keep the heart reading separate from the vessel description.

### 1 January · Keep the circulation visible around a heart selected on the body · [PR 1234](https://github.com/vulbsti/BioSim/pull/1234)

Show the atlas vessels on the same beat as the heart. Bring out the paths to and from the arms, kidneys and neck as well as the lungs and legs. Restrict the highlights to connected branches. Narrow the view again on a named heart part. Spacing and calibre are illustrated for readability.

### 1 January · Return to a pinned heart, islet or liver sample from a shared close-up · [PR 1233](https://github.com/vulbsti/BioSim/pull/1233)

Preserve the route back to a selected organ and the original sample when following a link saved inside a study. The full view still has its own selection. Scale the reach of the valve cord picker in a small rendered preview so that the chambers are easy to touch too.

### 1 January · Give each atrium its own visible filling and emptying motion · [PR 1232](https://github.com/vulbsti/BioSim/pull/1232)

Use the amount of blood remaining on each side to move the atrial walls. Allow for the part of the movement that comes from the valve plane. Keep the lining, cut face, cells, attachments and electrical view in step and use the same movement for hit testing. Check relative volumes only.

### 1 January · Fit the moving inner walls to the change in volume in both ventricles · [PR 1231](https://github.com/vulbsti/BioSim/pull/1231)

Fit separate tapers to the two ventricular casts. Share the wall motion with the blood, fibres, moving eye and picks. Move the outside as a common envelope so the skin of the heart stays smooth while the inside squeezes. The atlas shows relative volume changes. It retains its own scale.

### 1 January · Let the arriving stream open the valve in time for the early surge · [PR 1230](https://github.com/vulbsti/BioSim/pull/1230)

Link the widening gap to the buildup of flow within each valve opening. A fixed animation ramp could leave a valve looking closed at high flow. Share the new motion across Pulse, Body, tissue and the travelling red cells. Keep the solver and the pressure-based windows intact.

### 1 January · Put the moving bronchial tree directly behind Inside · [PR 1229](https://github.com/vulbsti/BioSim/pull/1229)

Open the live lung cutaway from the Inside button at the current breathing phase. Keep named branches across the moving view and Layers. Retain the choice of airways, arteries, veins and diaphragm and the existing shared links. Fit the anatomy comparison to the same chest as the breathing activity on phones.

### 1 January · Keep the cross section and both clocks together on short screens · [PR 1228](https://github.com/vulbsti/BioSim/pull/1228)

The compact stomach layout now also fits the expanded small intestine. The coil and local view share the left side. The section, mixing and camera controls sit to their right and the clock runs below. This keeps the selected turn visible while the clock is scrubbed.

### 1 January · Look down the passage from the selected intestinal ring · [PR 1227](https://github.com/vulbsti/BioSim/pull/1227)

Give the cross section its own enlargement control. Use the bend of the fitted passage, the moving contour and the same liquid and food samples as the organ view. Restore the lens with the shared moment. Show the cut edge of the muscle and lining as an illustration.

### 1 January · Put the main glucose crossing and both neighbouring cells in the same window · [PR 1226](https://github.com/vulbsti/BioSim/pull/1226)

Adjust the view so the main glucose travels about half the diameter of the window while the nearest cells above and below remain visible. Distinguish whole lining cells from the mitochondria living inside them. Check that opening the wall preserves the positions of every other column.

### 1 January · Show the meal spreading and thinning across the intestinal coils · [PR 1225](https://github.com/vulbsti/BioSim/pull/1225)

Use the fraction leaving the stomach and the fraction already absorbed to spread and thin the illustrated contents along the actual order of the turns. Keep the stomach wave, local mixing and individual cross sections on the same state. All amounts describe the whole small intestine. The locations illustrate a possible path.

### 1 January · Replay the breakup of a selected bite from the pool · [PR 1224](https://github.com/vulbsti/BioSim/pull/1224)

Reuse the interval for the selected food at both viewing distances. Advance the meal clock and the wet surfaces together, preserve the chosen contraction and stop at the first separated sample. Keep the early whole-meal preview available at the end of filling.

### 1 January · Pick out one mouthful directly from the moving stomach pool · [PR 1223](https://github.com/vulbsti/BioSim/pull/1223)

Point to a real fragment that belongs to a group of chewed food. Keep the cue on that fragment as its siblings drift apart. Select in place, dim the rest, then use the live lens to follow more closely. Keep untracked material under Contents. Retire the cue at the edge of the view or as the fragment dwindles.

### 1 January · Bring a red cell in from a side capillary beside the absorbing cell · [PR 1222](https://github.com/vulbsti/BioSim/pull/1222)

Open the nine side capillaries onto the supply and return walls. Correct loose connections in the network. Widen one example to show how a red cell turns and changes shape while the glucose crosses the opposite wall. Keep the two entrances in view together and describe the different routes on selection.

### 1 January · See the rate of absorption across a row of intestinal cells · [PR 1221](https://github.com/vulbsti/BioSim/pull/1221)

Expose the cells around a tracked glucose in the same cut. Keep a continuous lining, microvilli, nuclei and mitochondria in view. Use the carbohydrate absorption rate to vary the smaller crossings and keep one example large enough to follow into blood. The visual count illustrates an aggregate rate. Split the long browser tour into another function at its existing experiment boundary to keep the TypeScript checker within its stack.

### 1 January · Replay an experiment from the start to any chosen minute · [PR 1220](https://github.com/vulbsti/BioSim/pull/1220)

On the live experiment overview let a visitor replay up to the displayed time. Mark the destination on the plot, allow a pause and early return, and drop the destination on a new experiment or manual seek. Keep local body motion independent and hold the time scale steady as the clock changes width.

### 1 January · Give the living body more room on narrow screens · [PR 1219](https://github.com/vulbsti/BioSim/pull/1219)

Keep the tissue views, anatomy picker, comparisons and direct routes on the phone overview. Put detailed window readings and local sliders behind Readings. Show a single changing amount for food, water or sweat, and keep the active organ controls on selection. Remember the choice on shared views. Preserve the full readings on wide screens and on prior saved views.

### 1 January · Stay with a sample across the villus wall · [PR 1218](https://github.com/vulbsti/BioSim/pull/1218)

Uptake keeps the row of absorptive cells and the receiving vessel visible. Track one sample on the open villus and inspect that moment in the cell or vessel replay. Returning places it back at the new position. A stationary tag points to the projected sample. It disappears with the cut or the selected model flux. Bind body labels to their atlas regions once when the scene is created.

### 1 January · Follow equal carbohydrate doses through two meals · [PR 1217](https://github.com/vulbsti/BioSim/pull/1217)

Compare two digestive tracts with shared orbit, time, wall opening and mixing. The contents include the whole meal. Three rows account for carbohydrate. Select either side in place, step into a stomach, intestinal passage or villus and return to the held comparison. Links keep the original recipe and selected row.

### 1 January · Inspect the pore, bead, wet trail and vapor · [PR 1216](https://github.com/vulbsti/BioSim/pull/1216)

Magnify both sites on the paired Heat figures. The same two skin samples show the shared growth, shrinkage and downhill trail. Tap one feature or use the picker to freeze motion, identify the structure and dim the other patch. The local clock, experiment minute, chosen feature and camera survive a link. Return to the same body position.

### 1 January · Track one sweat bead under two evaporation settings · [PR 1215](https://github.com/vulbsti/BioSim/pull/1215)

The Heat overview compares 75% and 25% evaporation at one air temperature and minute. Both figures use the same camera, surface sites and local clock. Pick a bead on either figure, scrub through its motion and enter the selected surface or return from it. A saved link holds the sample, settings and time. Absent samples cannot be opened. Exercise shares the paired camera and hit test.

### 1 January · See two whole muscle layers at the same exercise minute · [PR 1214](https://github.com/vulbsti/BioSim/pull/1214)

The new comparison holds one pose, minute and camera across resting and working muscles, or across two exercise levels. A shared lighting scale distinguishes total blood flow from total oxygen use. Tap the same surface on either side to pick one muscle in both figures. Inspect its action, then go back to the matched selection. A link preserves the reading, part and angle. The numbers represent the full muscle compartment.

### 1 January · Follow one red cell into the iron sites of hemoglobin · [PR 1213](https://github.com/vulbsti/BioSim/pull/1213)

Tap a protein in an open cell and inspect its surface, folded chains and four binding sites. Each ring follows a real position in the 2DN1 structure. Selecting a site fades the rest in place. Compare the two illustrative samples at the same site and return to the same ventricle, beat, direction, membrane and protein. Shared links retain the parent camera and wall opening separately from the molecular view.

### 1 January · Inspect oxygen on hemoglobin while riding through the heart · [PR 1212](https://github.com/vulbsti/BioSim/pull/1212)

The moving cell has a membrane slider and a cut through 14 enlarged hemoglobin structures. Tap a protein to isolate it, then compare blood arriving from the lungs with blood returning from the body. Both samples use the same instant of the beat. The percentage is for the blood sample, and the occupied sites on one illustrative protein are rounded. The adjustable opening, sample and selected molecule travel with the cell and survive a shared view.

### 1 January · Follow one beat through the wall of a shortening heart · [PR 1211](https://github.com/vulbsti/BioSim/pull/1211)

The valve plane moves toward the ventricular tip as blood leaves. The base and tip turn in opposite directions about an axis through this heart. The picking mesh, labels, conduction fibres and cell camera follow the new motion. The surface now shares the left ventricular volume trace with the first cut through the wall. The four-second replay is separate from the experiment clock. Motion is illustrative. The solver and its volumes are unchanged.

### 1 January · Give every selectable muscle a visible action · [PR 1210](https://github.com/vulbsti/BioSim/pull/1210)

The selected muscle shows a short region or name and a plain description of what it can do. It uses the existing anatomy descriptions across 461 atlas entries. Open the label to get the precise name and scope. The compact panel moves to clear the projected ring. The view, stride and experiment time stay where they were. The explanation describes an action a muscle can contribute to, independent of activity in the pose.

### 1 January · See which part of the sweat leaves as vapor · [PR 1209](https://github.com/vulbsti/BioSim/pull/1209)

The right Heat window moves closer to the pore. A glistening film spreads over the actual skin folds and feeds a liquid trail. Shimmer indicates where invisible vapor rises. The wet area, runoff and shimmer respond to the modeled state and disappear with no sweat. One bead starts with the more common ending for the selected percentage. A specific bead picked on the skin still keeps its own course.

### 1 January · Compare urine flow and follow water back into blood · [PR 1208](https://github.com/vulbsti/BioSim/pull/1208)

The Water comparison opens at the collecting duct where the gold wash follows urine output at the selected minute. Its width is a visual scale. The cut keeps the same walls. Small water channels have a clearer rim and a tap just outside one can select it through the duct face. The first duct cell and the middle one both retain their own channel on the trip back from the pore.

### 1 January · See the bladder fill around what it holds · [PR 1207](https://github.com/vulbsti/BioSim/pull/1207)

The Water window opens on a fixed cut through the expanding bladder. The atlas and section both show urine inside the deforming wall. Switch to the inlets, hold an individual jet or enter the matching view. Links remember both the view and pulse. Older jet links still open at their saved inlet.

### 1 January · See blood flow and oxygen use change independently · [PR 1206](https://github.com/vulbsti/BioSim/pull/1206)

A shared color scale across the exposed muscles shows their combined blood flow. The magnified view brings the capillary and receiving folds closer. Gold responds to oxygen use, which can drop while flow remains elevated. Selecting the muscle keeps both readings available on short portrait phones. Effort and the example gait stay separate.

### 1 January · Compare what remains in two blood samples · [PR 1205](https://github.com/vulbsti/BioSim/pull/1205)

The matched oxygen replay starts close to the two red cells, follows the release until the receiving fold lights up, then closes in again downstream. Blue stays with the cell. Gold enters muscle. The symbols stand for oxygen in equal volumes of blood. The comparison preserves the selected time and the two actual modeled loads.

### 1 January · See the first glucose crossing before the ride in blood · [PR 1204](https://github.com/vulbsti/BioSim/pull/1204)

The guided carbohydrate route plays through the brush and across the cell to the receiving vessel on first forward entry. Reduced motion, saved links and paused returns remain held. Reflections no longer swamp the ring and red cells in the receiving branch come into focus at the opening. The path header shows experiment time during local replays.

### 1 January · See a single granule join the mucus layer · [PR 1203](https://github.com/vulbsti/BioSim/pull/1203)

One release enlarges the tip of the chosen stomach cell and holds the acid pulse. A separate replay carries a packed granule to an opening, spreads its contents and relaxes the pocket. The membrane, stores, granule and hydrated strands can be selected. Back and shared links restore the cell, comparison and pulse.

### 1 January · Hold a cell in view beneath moving gastric juice · [PR 1202](https://github.com/vulbsti/BioSim/pull/1202)

Follow acid keeps the wall steady as the current passes. Select any of 27 cells by its body, nucleus, stores or a spreading wisp. Compare the two buffer conditions, open the probe or share a held view without losing the cell. The colour models a common profile across the gel.

### 1 January · Let a moving bite fill the phone view · [PR 1201](https://github.com/vulbsti/BioSim/pull/1201)

Following a bite keeps the meal, protein and flake controls immediately available. Explore here separates six in-place selections from illustrated trips into the surrounding tissue. Returning from gastric juice restores the camera, bite and squeeze. In the guided mixed meal the scene grew from 221 to 366 pixels high at 390 × 844.

### 1 January · Keep a tracked bite in liquid across the stomach · [PR 1200](https://github.com/vulbsti/BioSim/pull/1200)

The moving pool used to end across the camera as the bite returned toward the body of the stomach. Extend the surface to the final fold and keep its axial resolution at the gate. In close view a fine layer of meal pulp moves with the current. Reflections no longer wash the soaked edges to white.

### 1 January · Pick a moment in the insulin route · [PR 1199](https://github.com/vulbsti/BioSim/pull/1199)

A visitor can jump from the whole body to one of nine moments in a meal without scrubbing blind. The list shows the current stop and pauses a running replay while open. Dismissing it resumes playback. Once two insulin paths have joined, the list shows only the six common stops. The pictures are examples from the scenes.

### 1 January · See the muscle respond at the same glucose site · [PR 1198](https://github.com/vulbsti/BioSim/pull/1198)

The insulin route frames the same glucose site in both runs as the vesicle flattens. A gold circle and a local caption follow the available example. Pick it in place, travel with that glucose, return and compare both at the same meal minute. The route retains the visitor's choice even if the automatic example would change.

### 1 January · See the insulin that stays in circulation · [PR 1197](https://github.com/vulbsti/BioSim/pull/1197)

At the fourth insulin stop, trace red cells and enlarged insulin through the hepatic veins toward the vena cava. The examples use the liver-outflow and pooled venous levels on the respective sides. Both liver views keep the original atlas walls at close range. Cells taper with the measured room inside each branch.

### 1 January · Follow insulin in a moving portal vein · [PR 1196](https://github.com/vulbsti/BioSim/pull/1196)

An optional closer view at the second insulin stop shows red cells and enlarged insulin moving through the atlas vein and into liver branches. A programmed islet outlet limits the highlighted portion. The teal examples respond to the simulated level and the blood keeps moving independently. A selected vein stays in place. Shared close views are relative to the vessel and the route returns to the overview at uptake.

### 1 January · Read about a structure without losing its position on a phone · [PR 1195](https://github.com/vulbsti/BioSim/pull/1195)

On narrow portrait screens the selected part has a two-line reading below the controls. Open the rest of its explanation above that line and close it to continue. The cut stomach keeps its dedicated reading. A selected patch of lung tissue now identifies the patch and the branch it belongs to. Larger screens keep the side description.

### 1 January · Travel through a working beta cell and a perforated capillary · [PR 1194](https://github.com/vulbsti/BioSim/pull/1194)

The section shows other stored granules around one enlarged event. Select the mesh between the cell and the vessel. The cut lining wraps around the openings, with an angled view during the ride. Red cells bend as they move through the section, including while one sac stays closed. The pituitary uses the same vessel. Scales, speeds and placement are illustrative. The model keeps whole-pancreas output separate from the local replay. On narrow phones, the return arrow on the route to the liver now stays inside the scene.

### 1 January · Find cells in a working islet or liver plate before entering · [PR 1193](https://github.com/vulbsti/BioSim/pull/1193)

On the meal overview, the pancreatic reading shows release relative to rest, while the insulin chart beside the selected organ shows the blood level. The liver pin identifies sugar stored from this meal. The islet sample now opens on its branching vessels. Select any visible part directly or use a representative cell as a starting point. Both approaches keep the cell on entry and return. The granule and stores illustrate activity at the current meal minute. No cell has its own measured reading.

### 1 January · Follow the first bite through the mouth on the body · [PR 1192](https://github.com/vulbsti/BioSim/pull/1192)

The opening slider reveals the tongue and throat on the figure during First bite and First sip. The front looks through the dental arch, while the side lens shows it in section. Both follow the same mouthful, including when tapping it. An address without a saved camera now frames this passage. Closing and reopening the wall while paused redraws the magnifier even between identical frames. A regression check for the menisci now establishes full extension before measuring travel. The preceding fat pad check leaves the joint bent.

### 1 January · Open the knee through its soft tissues · [PR 1191](https://github.com/vulbsti/BioSim/pull/1191)

The quadriceps tendon now meets the cut muscle. Three separate pads deform in the space between tendon, cartilage and bone. The same cut, direct selection and movement readout work in a walking step and a seated bend. The shapes approximate the available space and have small edge overlaps. They do not model pressure or conserve tissue volume.

### 1 January · Inspect the joint while the body takes a step · [PR 1190](https://github.com/vulbsti/BioSim/pull/1190)

A selected right leg muscle offers its knee angle as a way into the moving joint. The inspection follows the same hip angle, knee bend and example thigh signal as the body. Scrubbing the joint changes the held pose on return. Seated bend transfers the angle to a separate unloaded example. The joint has no calculated walking loads.

### 1 January · Find an activity from the anatomy you picked · [PR 1189](https://github.com/vulbsti/BioSim/pull/1189)

Show the available interiors beside an ordinary selection on wide screens. On phones add a direct way into the knee, air passage or blood split beside the camera. The empty stomach and intestine identify the missing meal. When a selection has no reading, the experiment trace is labelled with its scope and left out of the local description.

### 1 January · Make the alternative experiment visible at the body · [PR 1188](https://github.com/vulbsti/BioSim/pull/1188)

Select the stomach during Exercise to see why there is no food. The experiment shortcut can open a separate meal, water or heat example for seven organs. The usual Enter action still opens the current experiment. The back button in a temporary visit brings back the original comparison, selection and camera.

### 1 January · Show the moving current through the heart wall slider · [PR 1187](https://github.com/vulbsti/BioSim/pull/1187)

The cut now borrows position and direction from the valve jet. The same stroke moves the surface reflections and the three-dimensional current. The incoming stream brightens during forward flow and disappears at closure, while the liquid already beneath the leaflets keeps moving. Both the pressure comparison and nutrient tracers remain separate from this lighting cue.

### 1 January · Compare both parts of a beat at the same valve · [PR 1186](https://github.com/vulbsti/BioSim/pull/1186)

On small screens more of the scene is reserved for the heart. The tablet wall control stays put when the explanation changes. Four chambers centres the section between the valves and apex. Once a valve is visible, Filling and Ejection keep the selected seat at the same cut so its motion and pressure are comparable. With a chamber selected, they still show the two different openings. The regression tour now also checks a papillary muscle separately from the wall behind it and distinguishes a linked peptide from glucose.

### 1 January · Follow an amino acid across a liver channel wall · [PR 1185](https://github.com/vulbsti/BioSim/pull/1185)

The protein guide now stays on the liver while you explore a portal branch, lobule or sinusoid. Track amino acid brings the crossing into view. The same peach ring from the intestinal carrier illustrates a free amino acid on the blood route and at a liver pore. The model tracks the group. The example stops in the fluid beside a liver cell. The dedicated Beyond the liver step and its return preserve where you left off.

### 1 January · Move from a selected cell into a working PepT1 carrier and back · [PR 1184](https://github.com/vulbsti/BioSim/pull/1184)

The brush border at a fold, a particular villus or its enlarged cell opens the peptide carrier at a matching event. Watch release holds the pair near the enzyme. Hold closed shows where the pair would stay at that instant. A shared pocket link restores the cell, chosen projection, sample, viewing angle and phase. See in cell carries the independent protein guide onward from the separate molecular study.

### 1 January · See the pair separate inside the absorbing cell · [PR 1183](https://github.com/vulbsti/BioSim/pull/1183)

The open cell at the wet fold and inside a villus shares the shapes of two linked amino acids with the PepT1 close-up. The blue carrier occupies a cut through the bristles. The red link breaks in the cell. The smaller alanine fades away while enlarged phenylalanine moves through tissue fluid and into blood. Supplied coordinates anchor the peptide and carrier. The path and sizes are illustrated and keep the meal model unchanged.

### 1 January · A deliberate change of guide from one food fragment to protein digestion · [PR 1182](https://github.com/vulbsti/BioSim/pull/1182)

From one pepsin cut, a visitor can switch to the protein guide with the meal, the enlarged link, replay position and acidity trial held. The main actions now go via the stomach outlet, the first bend, an intestinal enzyme and a carrier. The outlet and bend plots show protein flow and remaining mass. Opening the first mouthful before the meal clock starts keeps its own navigation.

### 1 January · Wetting, bending and partial tears in a porous meal fragment · [PR 1181](https://github.com/vulbsti/BioSim/pull/1181)

The moving food and the enlarged edge share a deforming surface. Liquid spreads irregularly over the outer layer, the wet edge swells and bends, and small regions stay attached as the tear opens. Exposed crumb darkens more slowly. Detached flakes start on the deformed face. This is an illustrative piece with an unchanged meal balance.

### 1 January · Find one source of gastric juice in the first cutaway · [PR 1180](https://github.com/vulbsti/BioSim/pull/1180)

The guided cutaway marks an exposed opening on the folded wall. Turning the wall away or closing the section hides the cue. Selection leaves the stomach in place and opens the gland window. Follow juice carries the visitor down that same stream to the pool. A return to the held opening restores the original layout and leaves the stream at its new phase.

### 1 January · Follow the first bite into the first moving sample · [PR 1179](https://github.com/vulbsti/BioSim/pull/1179)

From the first swallow on the body, wait or skip to the full stomach. Start the guided squeeze at the first sampled outflow for that meal or drink. The current dose and recipe carry through. Play from zero, return to the original body time, and the separate time-zero view within the filling stomach remain available.

### 1 January · Travel between the pH sensor and the moving ring · [PR 1178](https://github.com/vulbsti/BioSim/pull/1178)

Look down now lets a visitor pass the pH sensor, approach the sphincter and turn within the opening. The available space follows the same gate and juice as the section. The section, tube and patch keep their own controls. A shared link saves the current view and replay. The fluid now carries translucent bubbles over ripples that cross the meniscus.

### 1 January · Find the change in lining at the stomach entrance · [PR 1177](https://github.com/vulbsti/BioSim/pull/1177)

The lower esophagus changes into darker branching gastric folds. Surface detail follows the tissue as the ring opens and closes. The independent endoscopy example can still add a focal break, while the pH reading and fluid replay remain separate. Sources and limits are in the physiology notes.

### 1 January · Keep the artery and the heart muscle together when starting from inputs · [PR 1176](https://github.com/vulbsti/BioSim/pull/1176)

See on body opens the paired windows on the same exercising person at the held minute. From another experiment it explicitly offers a new Exercise run with browser Back to return. The separate Vary narrowing in Pulse link keeps the adjustable study available. In short input panels the main actions stay in reach as evidence scrolls.

### 1 January · Distinguish the air present now from air moved over a breath · [PR 1175](https://github.com/vulbsti/BioSim/pull/1175)

In a small airway and its duct, the two bars show the current levels on the same scale. Their direction arrows and colours update with the held breath and local loss of diameter. The graph explains how the minimum and maximum give the amount moved in a whole cycle. Both readings use the existing sample. There is no change to the whole body model.

### 1 January · Follow an exhale or inhale through the selected branch · [PR 1174](https://github.com/vulbsti/BioSim/pull/1174)

When exploring a bronchus freely, Ride out backs up with an exhalation and Ride in travels inward with an inhalation. Starting either replay aligns the breath with the camera. The two sliders remain independent on pause. Selecting an alternate airway leaves Follow branch available and prevents starting a ride down the previous airway by mistake.

### 1 January · Separate the tissue tips from their supplying airway · [PR 1173](https://github.com/vulbsti/BioSim/pull/1173)

The airway menu groups the segments by lobe and keeps the selected branch visible. Its tissue patches have their own selector in the body, activity and wall views. Changing samples keeps the branch, camera and held breath. The whole-body lens leaves room above the picker on a small phone.

### 1 January · Pick a lung branch by its position · [PR 1172](https://github.com/vulbsti/BioSim/pull/1172)

Five labels on the fully opened lung locate the lobes. Each one reveals the branches it serves, with a leader attached to the moving airway. Choosing a branch fades the rest and leaves the lens and the pink tips accessible. Travel still requires a separate action.

### 1 January · Hold a valve crossing and turn around with the cell · [PR 1171](https://github.com/vulbsti/BioSim/pull/1171)

Filling and Ejection take a moving cell or a section trace to the valve seats on its own distance curve. Look back reverses the viewing direction around the cell. It keeps the orbit radius, beat and cell position. The portrait lens keeps more of the opening in view while the cell stays centred.

### 1 January · Bring the red cell journey to the heart wall slider · [PR 1170](https://github.com/vulbsti/BioSim/pull/1170)

The surface slider and the dedicated chamber study now both offer Trace cell. The ring follows the selected side of the heart. Step into its moving view, return to the same instant and end the passage without losing the wall depth or camera. The nearby onward control follows that side to the lungs or aorta.

### 1 January · Carry the visible turn to the walls of all four chambers · [PR 1169](https://github.com/vulbsti/BioSim/pull/1169)

The exposed blood and the enlarged cells now turn with the same integrated inflow and outflow for each chamber. Fixed drift and weights remain illustrative. The atrial highlight travels toward an opening and continues away from it in the ventricle. Smaller section cells and a clipped layer of light around each crossing keep fluid visible through the outlets.

### 1 January · Keep the valve edge visible through the moving blood · [PR 1168](https://github.com/vulbsti/BioSim/pull/1168)

The turning current and the jets through each valve carry shorter patches of light with the simulated stroke. The nearest layers fade as they cross the eye plane. This keeps the leaflet rim, deeper cells and attachment points distinct in the same moving view. The browser now taps the broad anterior leaflet above a new chord crossing the old test point.

### 1 January · Follow the branches from a muscle head to both moving flaps · [PR 1167](https://github.com/vulbsti/BioSim/pull/1167)

Two mitral and three tricuspid muscle heads now carry uneven fans of branching cords, including the thicker struts of the front mitral flap. Split ends stay attached to the moving leaflets. See both ends keeps the surrounding blood visible, including inside the ventricle when the inlet closes. A shorter caption frees the view across each attachment.

### 1 January · Keep the insulin source and the receiving thigh in one view · [PR 1166](https://github.com/vulbsti/BioSim/pull/1166)

Follow insulin explicitly frames the route after the atlas loads. The pancreas becomes translucent after release, letting the veins, heart and muscle response come into view. A single fit holds through the entire replay. The unassisted overview retains its closer inspection of the abdominal vessels.

### 1 January · Make both insulin origins accessible from the live meal · [PR 1165](https://github.com/vulbsti/BioSim/pull/1165)

The primary action in Insulin response follows the pancreas through the circulation. Injected insulin remains available across the route. From the two-source comparison the shared path offers a separate modeled experiment at muscle. Return to the same positions in the shared path, comparison map and original meal. Reduced motion holds for a manual start.

### 1 January · See both sides of muscle uptake at the same meal minute · [PR 1164](https://github.com/vulbsti/BioSim/pull/1164)

In the paired glucose view each aligned membrane now has a live link to the sugar stored in all skeletal muscles in that example. Both ends of the crossing fit the frame. Compare retains the Carbs route and its selected glucose. Resume here brings that ring back to the phase just examined.

### 1 January · Follow a glucose ring from sinusoid to liver stores · [PR 1163](https://github.com/vulbsti/BioSim/pull/1163)

In the guided meal, the main action follows the crossing before offering storage. A reversible change of action marks arrival. Following the next reaction returns to the cell that received the glucose. The lobule play control leaves room for its inlet label. The intestinal vein ride keeps the ring at one scale as the vessels merge.

### 1 January · Watch the gut drain into the liver on the body · [PR 1162](https://github.com/vulbsti/BioSim/pull/1162)

The Carbs and Protein guides use the same vessel distances as the trip to muscle. The moving front, highlighted organ and local scrubber show the sequence. See portal route starts a single sweep when there is uptake, with a manual start for reduced motion. Pausing, opening the liver and returning retain the local phase. A held arrival keeps the branches visible. A zero uptake frame cannot launch a new transfer.

### 1 January · Follow blood out of the villus · [PR 1161](https://github.com/vulbsti/BioSim/pull/1161)

The guided crossing offers a ride into blood in place of a second brush-to-base replay. On the enlarged cutaway, cells arriving from a neighbouring venule pass through a shared opening into the widening return. The lens reveals the junction and the two red-cell streams. Selecting the opening on a phone now leaves room for the tracer to reach moving blood before the replay stops. The cell command and path arrows preserve the exact held time. Lymph remains separate.

### 1 January · Hold the opening in view while material crosses · [PR 1160](https://github.com/vulbsti/BioSim/pull/1160)

Selecting Pore or Flaps in the moving lining offers a short slow replay in that same view. The camera tracks the opening on the selected villus, including the first bend. Pause and resume keep the slow interval. Scrubbing or replaying the whole crossing restores normal speed. The meal time stays fixed.

### 1 January · Face the open cell on each selected fold · [PR 1159](https://github.com/vulbsti/BioSim/pull/1159)

The first tracking shot uses the cut orientation of the actual villus cell. Scrubbing, choosing a part and opening a saved pose preserve the viewing side. The nearer red cells and overlapping vessels recede while glucose crosses the column. The wall lip and gold ring remain distinct. The phone lens now resolves the coat of a package entering lymph at the same scale as on a wide display.

### 1 January · Arrive on the moving meal at the intestinal folds · [PR 1158](https://github.com/vulbsti/BioSim/pull/1158)

The first guided carbohydrate trip looks along the liquid surface. One current plays on its own clock and stops so a visible contact can be marked. During travel, Next looks for a real contact in the current frame. The villus, held wave and compact view survive a trip into uptake and back. A deliberate pause, reduced motion and ordinary tissue inspection remain available.

### 1 January · Play a crossing from the surface of the meal · [PR 1157](https://github.com/vulbsti/BioSim/pull/1157)

The wet-edge menu stays attached to the liquid boundary on short phones. Choosing an active material starts one local crossing, unless reduced motion is on. Pause or replay in the scene. The wave and experiment stay held. If a tip is above the liquid, the button offers an example and the text explains what the intestinal rate covers. The two duplicate onward actions now share one visible place in the ordinary crossing.

### 1 January · Keep the same villus in a denser lining · [PR 1156](https://github.com/vulbsti/BioSim/pull/1156)

The moving duodenum resolves smaller neighbours close to the current. The long axis of each main projection stays attached while its breadth varies across the fold. Rounded bases recede into the wall. The guide uses the persistent tips at the waterline. Smaller neighbours still support independent selection, magnification and return. The shape and density are illustrative.

### 1 January · Ride through the open ring · [PR 1155](https://github.com/vulbsti/BioSim/pull/1155)

One deliberate step from the live stomach starts the opening of the outlet. The next starts the passage on the same crest. A pause or a scrub keeps the next step still. Return to the held moment at each scale. On the meal route Enter the intestine now keeps the camera inside the passage. The outside section remains available in free exploration.

### 1 January · Open on a working stomach · [PR 1154](https://github.com/vulbsti/BioSim/pull/1154)

A fresh Meal or Water investigation opens the wall and plays a single local wave at the held experiment time. Paused and reduced motion starts stay still. Pick a bite without moving the camera or reflowing the view. The extra controls wait behind Inspect parts. First bite and First sip retain their own timing and no longer compete with the main investigation while a mouthful is travelling. The test loaders now resolve the pathname of a versioned asset. Treating the cache query as a local filename had silently selected a fallback heart in the assembled-body tests.

### 1 January · Follow six individual returning veins into the atria · [PR 1153](https://github.com/vulbsti/BioSim/pull/1153)

The surface distinguishes all four pulmonary veins as well as the two venae cavae. A compact heading identifies the source and opening. Close-up shows blood moving through that inlet. Enter atrium looks back from the chamber. Each way in keeps the vein on return. See flow retains the combined chamber rate. The previous shared pulmonary selection remains available for overview routes. The browser walkthrough continues in smaller functions so type checking can finish.

### 1 January · Open the great vessels and align the four pulmonary returns · [PR 1152](https://github.com/vulbsti/BioSim/pull/1152)

The original crop missed the top of the superior vena cava and sliced diagonally along several branches. The Blender build now opens each vessel across its own shaft, separates touching vessels and reconstructs four pulmonary cuffs at the registered atrial inlets. The chest continues into the surrounding atlas branches. Lighting darkens inside the lining. A new test probes inside each returning vein and around its selectable wall. The comparison from inside the chamber caught a cut reaching past the visible cuff. The final mesh leaves the original atrial wall intact.

### 1 January · Enter every main investigation from a fresh visit · [PR 1151](https://github.com/vulbsti/BioSim/pull/1151)

Place the investigation beside the live experiments. Give the narrow view enough room for the action, free the clipped water controls and preserve the original overview on return. Retain First bite, First sip, direct selection, the Inputs menu and All controls.

### 1 January · Connect sweat loss to tissue water, hormone release and kidney recovery · [PR 1150](https://github.com/vulbsti/BioSim/pull/1150)

Follow both fates of sweat to a single body water balance. The same tissue shows different directions of flow in Heat and Water. Distinguish losses to vapor, runoff and urine, retain the source pore and follow ADH release and water recovery. Correct the pore preview and cover the step through mixed body water on the way from gut veins to kidneys.

### 1 January · Two outcomes at one pore · [PR 1149](https://github.com/vulbsti/BioSim/pull/1149)

Follow one enlarged bead at the duct opening. Keep its age and angle when switching between evaporation and runoff. Let the surface shrink and leave a salt rim or slide downhill with dissolved salt. Change the vapor cue, contact highlights and skin at the pore. A local choice leaves whole-body settings intact.

### 1 January · Follow sweat from one coil to a pore · [PR 1148](https://github.com/vulbsti/BioSim/pull/1148)

Connect the secretory coil, salt-recovering duct and surface pore in Cooling. Preserve the actual gland, response, selected sample and both upstream replay positions across a shared link. Local controls and fictional salt samples stay separate from body-wide readings.

### 1 January · Trace the signal to sweat glands and inspect blood supply to the skin · [PR 1147](https://github.com/vulbsti/BioSim/pull/1147)

From Heat, Follow cooling opens the signal, then one supplying loop and the whole sweat gland. Selecting the sensory route or control centre holds the view. The replay can stop at the gland. The older skin supply link and numbered stops still work.

### 31 December · Follow the water from the overview through the stomach outlet · [PR 1146](https://github.com/vulbsti/BioSim/pull/1146)

The same action on the full and compact overviews starts the Water guide at the held stomach. A local squeeze, an open outlet and a ride through the first bend lead to uptake. When nothing crosses, the visible time jump uses the same drink. Existing bend and downstream bookmarks retain their numbers.

### 31 December · Let the inlet jet disperse through stored liquid · [PR 1145](https://github.com/vulbsti/BioSim/pull/1145)

The inside view keeps the upstream shaft behind the lining. A changing volume of amber tint shows entrainment as the plume crosses the opening and separates. Once it has separated, selecting the plume identifies the stored liquid. Section views retain the outside ureters.

### 31 December · Arrive at an opening and preserve the upstream moments · [PR 1144](https://github.com/vulbsti/BioSim/pull/1144)

A Water visit from the ureter reaches the selected opening or the pair if the side is unknown. Tapping a jet from close range visits that opening. Links preserve separate times for kidney, ureter and bladder. Very low stored volume and absent production retain the full-organ view.

### 31 December · Follow the duct, kidney cups and ureter to the bladder · [PR 1143](https://github.com/vulbsti/BioSim/pull/1143)

The Water guide now visits the collecting cup, kidney section and the wave that drives urine toward the bladder. A known side leads to that inlet. Unlocated examples lead to the pair. Guide navigation keeps separate moments in the duct, kidney and ureter without changing body time.

### 31 December · Follow water from the gut veins into a shared supply · [PR 1142](https://github.com/vulbsti/BioSim/pull/1142)

The drink guide visits the shared water pool before filtration. Tap either exchange to see just those two spaces, play the local wash and switch minutes. Return to the same gut vein or continue to a nephron. Original numbered links still resolve.

### 31 December · Compare the oxygen left in two muscle samples · [PR 1141](https://github.com/vulbsti/BioSim/pull/1141)

View two muscle capillaries on the same body at the same exercise time. The matched cells lose similar amounts of oxygen at 60% effort, yet very different amounts remain. Tap one sample in place, enter either one and return at the held transfer. Restore the matched slider from a link.

### 31 December · One oxygen replay at three scales · [PR 1140](https://github.com/vulbsti/BioSim/pull/1140)

A single pair reaches the purple respiratory complex in a chosen fold. Keep both waters visible as protons return and ATP leaves. Zoom into one fold and the motor with a shared phase. Test the local gradient. A saved view restores the phase, motor and red cell that brought the oxygen.

### 31 December · Catch oxygen at its receiving mitochondrion · [PR 1139](https://github.com/vulbsti/BioSim/pull/1139)

The first arriving oxygen pair illuminates its specific membrane. Tap through the translucent fibre to inspect it in place. Continue into the mitochondrion or return through the same red cell to the circulation, including after a reload.

### 31 December · Resume at the left heart and enter working muscle · [PR 1138](https://github.com/vulbsti/BioSim/pull/1138)

Ride to thigh continues the same selected blood sample from the left heart. Pause at the artery split or let it stop in the thigh. Enter the fibre at the matching oxygen load. Extended the travelling capillary and striated fibre together beyond the selected interval. The short phone layout now leaves the transfer visible beneath its reading.

### 31 December · Travel from the selected lung sample to the left atrium · [PR 1137](https://github.com/vulbsti/BioSim/pull/1137)

Carry oxygen now offers the lung-to-heart replay from the current cell or chosen endpoint. The local replay stops at the left atrium, with an immediate arrival for reduced motion. Inspect the mitral inlet, reopen a saved chamber, and return along the same route without dropping the guide. Direct entry with Next is still available.

### 31 December · Compare equal blood volumes at the selected red cell · [PR 1136](https://github.com/vulbsti/BioSim/pull/1136)

The opened carrier’s oxygen reading now goes directly to equal blood volumes. Sample both runs at the held point in the lung. Rest and usual hemoglobin have different labels. When the result is missing, switching to Ferritin alone still uses the assumed reference. Both the comparison and circulation routes carry the local cuts and selected protein home.

### 31 December · See hemoglobin inside a moving cell · [PR 1135](https://github.com/vulbsti/BioSim/pull/1135)

Follow a red cell at a lung wall and open its membrane. The proteins move with the deformation, with their positions interpolated between opposing faces of the cup. Tap a folded protein to see the four-site example on it. Its neighbours fade without reframing. The wall and cell have separate openings. Both are preserved through hemoglobin and shared views. Protein positions, sizes and the occupancy sequence are illustrative.

### 31 December · Follow the cupped cell through the bend · [PR 1134](https://github.com/vulbsti/BioSim/pull/1134)

The travelling camera looks into the dimple as a red cell bends. The lining continues before the inlet and after the outlet in close-up. Oxygen symbols move with separated points of the turning cell. Saved camera angles and the measured interval stay unchanged.

### 31 December · Guide oxygen from an air space into a specific red cell · [PR 1133](https://github.com/vulbsti/BioSim/pull/1133)

The oxygen path offers the existing enlarged gas crossing before jumping to the molecular scale. Pause at the wall or let the motion stop on arrival. Pick the actual receiving cell by its pin or the path action, then see the same blood sample at hemoglobin. Reopening there preserves the crossing view. The path’s shortcut stays available.

### 31 December · Travel through smaller airways without leaving the main view · [PR 1132](https://github.com/vulbsti/BioSim/pull/1132)

The small airway and alveolar duct have a travel control in the ordinary view. Choose either of the labelled entrances and enter it deliberately. A larger picture on phones keeps tissue selection, travel, narrowing and breath phase accessible together. Moving any input interrupts a ride. On returning to a duct, compare the actual pixels with a small allowance for GPU rounding.

### 31 December · Keep a selected lung sample on the oxygen path · [PR 1131](https://github.com/vulbsti/BioSim/pull/1131)

The path shortcut follows the originating bronchus, tube, duct opening and selected red cell into the air sac and hemoglobin. Return from a saved molecular view to the same sample. A previously visited branch cannot replace a new choice. The source label distinguishes a named regional example from whole-lung readings. Diameter loss remains local to this demonstration.

### 31 December · Ride a chosen bronchus through the lung · [PR 1130](https://github.com/vulbsti/BioSim/pull/1130)

Travel through either side of the bronchial tree on the continuation of one slow inhalation. Select a bronchus in place or start the ride directly. Pause, change destination and follow the new route to the small airway. The mobile ride controls stay with the picture when the selected part gains an explanation.

### 31 December · Show the camera’s position inside the upper airway · [PR 1129](https://github.com/vulbsti/BioSim/pull/1129)

A side view puts the route, bronchial cast and camera in the atlas head and chest. A gold marker follows the viewpoint independently of the breathing phase. Expand the map in place, enter a bronchus for the frontal guide or return to the fork. The profile fits between the actual controls even in the expanded scene.

### 31 December · Ride from the nose through the vocal folds to the main fork · [PR 1128](https://github.com/vulbsti/BioSim/pull/1128)

The oxygen path keeps its place through the head, bronchial branches, small airway and duct. A deliberate ride through the upper airway advances one slowed inhalation while exercise time holds. Touch a structure or use the manual controls to interrupt. Continue to the two open bronchi or inspect a section. The camera is an illustration and does not measure transit time.

### 31 December · Distinguish a wet tear from one protein cut · [PR 1127](https://github.com/vulbsti/BioSim/pull/1127)

Selecting a fragment during a ride keeps the camera steady. Follow the new selection directly. The molecular replay now remembers which part was selected, how open the wall was and where the wet edge separated. During filling it shows one example without borrowing the pH controls or digestion totals of a later minute. A link inside pepsin preserves the return to the pool.

### 31 December · Inspect swallowed material while the stomach fills · [PR 1126](https://github.com/vulbsti/BioSim/pull/1126)

Inside the filling stomach, Contents offers an enlargement on the rising surface. A drifting example passes fragments in a meal or clear liquid in a drink. A second pair moves beside the film. The current has its own replay and keeps the partial meal fixed, even after reloading a link. Gastric juice remains a separate view of gland output. The examples do not infer microbial identity, counts or survival.

### 31 December · Inspect the swallow on the body · [PR 1125](https://github.com/vulbsti/BioSim/pull/1125)

Tap working tissue or the passing mouthful in the live section. The figure and window stay put. Neighbours fade, the label describes what the selection is doing and the part name opens its explanation. Follow swallow opens the relevant section at the same instant. Returning keeps the selection until it leaves the view. The keyboard menu follows the same passage.

### 31 December · Start the first bite and sip on the tongue · [PR 1124](https://github.com/vulbsti/BioSim/pull/1124)

The body replay now shows the tongue, palate, larynx and throat, sharing the motion of the detailed side section. Its close-up opens the cheek and follows the existing bite or sip behind the windpipe. The scale of the figure stays fixed. The view turns to face the esophagus and the windpipe fades. The old neck position on the replay remains zero so existing links, arrival times and the join into the 12 examples keep their meanings. The replay precedes the experiment and adds nothing to the meal.

### 31 December · Leave both panels readable along the meal · [PR 1123](https://github.com/vulbsti/BioSim/pull/1123)

On a laptop the canvas extends behind the readings to leave room for rotation. Keep the action rows in the clear space between them. Compute liver and bloodstream window positions and the three tract labels against the same side panels. Move both the hit area and the line to the anatomy. The liver replay also clears a second row of actions.

### 31 December · Trace the bend of a single brush through the airway film · [PR 1122](https://github.com/vulbsti/BioSim/pull/1122)

The section keeps the same roots as the wider airway and resolves more of the brush where a visitor can select it. Shafts share tangents and taper. The cut now shows the exposed ends of those same roots, curved amber clusters and a grain travelling with streaks in the gel. A tall stroke reaches into the film and the return runs low. The illustration drives both from a shared clock. It does not solve fluid transport.

### 31 December · Ride from the liver through the heart and lungs to muscle · [PR 1121](https://github.com/vulbsti/BioSim/pull/1121)

Keep portal flow at the portal stop. Make the main action on the subsequent blood map play, pause and complete the ride to muscle. Leave Next available throughout. Give the map and its window the space previously occupied by meal shortcuts. Preserve the body pose on selection, the replay phase across close-ups and the meal minute throughout the trip. At zero tracer offer a visible change of time. Local blood readings describe one instant. Storage and continued circulation are separate fates.

### 31 December · Follow glucose onto a glycogen branch and test its entry in muscle · [PR 1120](https://github.com/vulbsti/BioSim/pull/1120)

Keep the meal guide with a glucose that crossed a liver or muscle membrane. Play the reaction at the chain end. Return to tissue or continue with circulating blood. Play the arrival of insulin and the movement of carriers at a held meal time. Let a visitor test the same marked glucose on both sensitivity settings. Admission at the selected site gates storage. Other sites may still take up glucose. Keep independent blood-map close-ups separate.

### 31 December · Keep the selected liver branch on the way into a lobule · [PR 1119](https://github.com/vulbsti/BioSim/pull/1119)

Use the same meal source and inlet for the guide and the portal magnifier. Carry a named artery or portal branch. Start the glucose channel on the blood side during uptake. Keep the local phase on return from storage. Show the direction of portal delivery with a sweep along connected vessel walls. Leave the unlabeled anatomy outside this route available. The meal tracer at the inlet and net glucose exchange from all sources at the cell describe separate quantities.

### 31 December · Follow the stream into a wet tear from the ordinary meal · [PR 1118](https://github.com/vulbsti/BioSim/pull/1118)

Keep the guided path on mixing through a cutaway stream and its enlarged current. Preserve the separate gland step on the protein path. Let the visitor select the food in place, share the moving seam and local phase at both scales and play the tear on the tissue. Illustrate liquid spreading into the porous surface. Keep the physical tear separate from the smaller protein cut and from the later sorting examples.

### 31 December · Check the meal marker at the tricuspid inlet · [PR 1117](https://github.com/vulbsti/BioSim/pull/1117)

Test the incoming current separately from blood already in the ventricle. Sample the valve state through the beat. Compare glucose and amino acids in the same inlet, with the leaflets open and shut. Repeated captures of the same closed inlet differed by up to 2 levels in fewer than 0.2% of colour channels on the review GPU. Allow up to 2 in 0.3% for this comparison and require a visible difference when open.

### 31 December · Carry a wet site through the guided meal · [PR 1116](https://github.com/vulbsti/BioSim/pull/1116)

Project a visible contact between the meal and a villus onto the passage and let the visitor select it without moving the camera. Follow uptake at that site. Next can enter the marked example directly. Bring the local phase, selection and starting view back through the guide. Keep the ordinary example when there is no visible wet contact, and suppress the marker when uptake is absent.

### 31 December · Follow a sample from a fold into a lining cell · [PR 1115](https://github.com/vulbsti/BioSim/pull/1115)

Bring glucose, amino acids, fat and water close enough to inspect on their guided paths. Play the crossing on the tissue or use the step controls. A transfer into the larger cell view starts at the same local instant and leaves the earlier camera, selection and phase available for Back. The main action now agrees with Next. A deliberate switch to a different material pauses the path. Keep the wide camera when explicitly requested.

### 31 December · Replay the squeeze, outlet and first bend · [PR 1114](https://github.com/vulbsti/BioSim/pull/1114)

Give a visitor arriving from the meal an open view through the ring and a short replay on each of three scenes. The captions follow the contraction and the advancing portion. Hold where fine material passes, keep the guided minute and let the visitor pause, scrub, select tissue or leave the path. Suppress these examples without a crossing. The wave is shared across the boundary, with illustrative pieces in each view.

### 31 December · Follow added insulin into pancreatic feedback and accumulated muscle storage · [PR 1113](https://github.com/vulbsti/BioSim/pull/1113)

The two readings beneath the matching muscle sections now open paired tissue. Compare release from beta cells, hide the shared events, and trace both stores from zero to two hours. The central granule magnifies the same branches as in the fibre. Its older scaffold remains while labelled growth follows the meal. Both camera views turn and zoom together. The chart compares the same runs as the tissue. Links retain the sample and the way back to the original ring, phase, path and vein.

### 31 December · Compare two insulin inputs at the same muscle surface · [PR 1112](https://github.com/vulbsti/BioSim/pull/1112)

From either muscle stop choose Compare added insulin. The second body alone receives a fictional rate of entry in systemic venous blood. A separate meal slider changes both runs. The local replay holds meal time while showing the signal, transporter delivery and a matched glucose crossing. Select structures on the rendered surface, follow one fixed site and return through the original route. The signal has no mapping to dosage, treatment or the speed of the tissue replay.

### 31 December · Follow both insulin sources after their blood mixes · [PR 1111](https://github.com/vulbsti/BioSim/pull/1111)

Choose Heart to muscle from the two routes. Both colours appear inside the vena cava. The first stop excludes upstream portal and hepatic tributaries from the active vessels. The same circulation, valve openings and carrier response as the meal replay take over from the right atrium. A link at any of the six shared stops keeps the chosen vein, both replay positions and the way back through the skin. The meal readings remain pancreatic.

### 31 December · Check actual movement across translucent tissue · [PR 1110](https://github.com/vulbsti/BioSim/pull/1110)

Check for motion and the return to the same held image with the same GPU rounding limit in each journey. More than one level in any channel fails a rewind. The airway film and selected wet cutaways allow at most five rounded channels per thousand. The paired digestive and kidney studies use one per thousand. Wait for the airway view to settle when returning from the moving fleck. Keep camera, controls and material checks exact.

### 31 December · Does insulin from the thigh reach the liver first? · [PR 1109](https://github.com/vulbsti/BioSim/pull/1109)

Open Compare paths from the tissue under the skin. Follow the two colours on fitted vessel surfaces. Look inside the vein windows, select the moving samples or nearby structures, and compare the portal route with return from the left leg. The liver window shows uptake. A different molecule continues into hepatic blood. The shared window then holds both origins beside the same red cells. Travel back to the original frame, sample and camera. The blood windows and the short heart cutaway illustrate the route. The meal still contains only pancreatic insulin.

### 31 December · Check rewind at the food surface and the stomach outlet · [PR 1108](https://github.com/vulbsti/BioSim/pull/1108)

The same bite came back to the same coordinates, instance colour and scale. The renderer rounded a small number of colour channels by one in the translucent view. Check the underlying piece data exactly. Allow one level in at most one in a thousand image channels for both the change and the rewind in these two journeys. Preserve the stricter comparison for other scenes.

### 31 December · One insulin molecule between fat cells · [PR 1107](https://github.com/vulbsti/BioSim/pull/1107)

Open a cut through white fat from the meal route, Skin or Explore. The six folds begin in the measured arrangement of T6 human insulin. Follow a pair and then one molecule in tissue fluid. Pass the capillary lining and travel in plasma beside moving red cells. Selecting a structure keeps its position and shows what it does. Save the crossing or return to the original pancreatic stop. This separate example has no dose or pharmacokinetic prediction.

### 30 December · Keep the cell steady while comparing nutrients · [PR 1106](https://github.com/vulbsti/BioSim/pull/1106)

Use a shared camera path during the passage through the lining. Keep the actual cargo on its own trajectory, especially at the ER and Golgi. Follow it into blood or lymph after the exit. Keep phone controls in the same rows when switching and retain the route to the original fold.

### 30 December · See the cell package fat on a selected villus · [PR 1105](https://github.com/vulbsti/BioSim/pull/1105)

Put the ER, Golgi, joining lipids and two carrier events in the actual section on the selected villus. The green rim opens into its tissue face. Touch the structures or the gold cargo without moving the scene. Step through packaging and release. Remove the machinery and its choices for other materials.

### 30 December · Hold the common midpoint before the fat package leaves · [PR 1104](https://github.com/vulbsti/BioSim/pull/1104)

Delay the fat package only after the midpoint. Keep the same spatial tolerance at entry, middle and exit on upright and leaning villi. Test the basal half at the glucose exit, the separate release instant for fat and the onward crossing into lymph.

### 30 December · Choose an airway in the visible lobe · [PR 1103](https://github.com/vulbsti/BioSim/pull/1103)

Trace the magnified lobe with its own camera against the same posed branch geometry used in the chest. Keep empty space inert. Move the existing button to the caption and keep the circle available for picking, including on short phones.

### 30 December · Keep the fat package inside its carrier through release at all three scales · [PR 1102](https://github.com/vulbsti/BioSim/pull/1102)

Keep the lining cell in view until the secretory vesicle opens. Let its green rim show around the gold cargo. Align release in the selected villus and the whole-body window. Retain the last scrub even if Back beats the next frame. Check the cell centre at the Golgi and the field of view at actual release. Keep the spatial tolerances and add a test at the lymph opening.

### 30 December · See the three aortic cusps from beside the turning blood · [PR 1101](https://github.com/vulbsti/BioSim/pull/1101)

The old left ventricular view looked through the incoming stream and inlet cords. Move the viewing point to the side of the current and widen the angle so that the three edges stay in view as the heart shortens. Keep the blood selectable and leave room for its information control on small phones.

### 30 December · Honor the first tap on Find a wet villus when entering the intestine · [PR 1100](https://github.com/vulbsti/BioSim/pull/1100)

Pick the liquid contact after the requested cut or passage draws. A tap made immediately after Step inside used to report no edge while food was visible. Keep the separate example when there is no visible contact. Check the actual ring and fat route and the visible empty stomach outlet summary in the expanded view.

### 30 December · See both valves at one instant from inside either ventricle · [PR 1099](https://github.com/vulbsti/BioSim/pull/1099)

Pair the main inlet or outlet with a live view of the other valve. Read the same solved beat in both windows. Turn deliberately between them and see when both are shut. Keep the cell and muscle maps on their own views.

### 30 December · Play a selected vein on the body and carry the same frame inside · [PR 1098](https://github.com/vulbsti/BioSim/pull/1098)

Replace the pancreas window with a cut of the selected portal vein while keeping the liver visible. Pick a cell, the lining or insulin in the rendered sample. Reuse the same clock in the cut. Move the link control into the selected vessel card on compact layouts. Save the gastric current from the replay on exit so a quick return between rendered frames also keeps the last scrub.

### 30 December · Follow insulin from the portal vein into the liver · [PR 1097](https://github.com/vulbsti/BioSim/pull/1097)

Give the fast portal passage a named stop without changing the crosshair’s ability to pick a tributary. Connect the fitted cut to a representative liver inlet, then the crossing and receptor. Preserve the held vein, local position, opening, selection and return to the body. The gastric sample test now waits for the requested current and wall before tapping a microbe.

### 30 December · Open the hepatic portal vein on the insulin route · [PR 1096](https://github.com/vulbsti/BioSim/pull/1096)

Fit the existing atlas surface across the continuous portal trunk and keep its tributaries out of the cut. Use the same vessel and enlarged fold for the opening and moving camera. Vary the smaller examples with simulated portal insulin. Resolve the vessel before showing the first paused frame.

### 30 December · Hit the part shown at the requested cut and replay position · [PR 1095](https://github.com/vulbsti/BioSim/pull/1095)

Use the viewer’s existing deferred selection for canvas taps as well as the part chooser. A fresh cut and a scrubbed replay must appear before testing the ray. Match the requested camera and clock when checking the return from the portal vein. Exercise an immediate tap during opening and another after presentation.

### 30 December · Keep both sides of the plasma gap visible on a moving fold · [PR 1094](https://github.com/vulbsti/BioSim/pull/1094)

Space red cells along the rendered vessel so a tall villus keeps both neighbours visible. Enlarge the view through the bend and scale the sample with the wider vein at the junction. Ease the tint at the pore during transfer. Check glucose and fat on the same fold without resetting the pose.

### 30 December · Step through fat assembly and release at an intestinal cell · [PR 1093](https://github.com/vulbsti/BioSim/pull/1093)

A visitor can tap the packaging machinery in place. Show the enlarged sample joining other lipids near the endoplasmic reticulum, a vesicle to the Golgi and a second membrane opening on the tissue side. Preserve the replay clock and keep the lymph wall visible after release. The normal seven steps and the compact fold view stay available. Use the existing illustrative uptake without adding another source of fat.

### 30 December · Visit the source and a use of ATP in the same intestinal cell · [PR 1092](https://github.com/vulbsti/BioSim/pull/1092)

An opened villus now leads to the existing inner membrane fold and molecular motor. Hold the meal or drink at the same minute. Keep the carbon source, clock and return path separate from the colon example. From glucose, allow an explicit jump to the sodium pump’s work step. Removing the gradient affects only the motor demonstration. Fit the next action on shorter laptop screens.

### 30 December · See and select the structures inside an intestinal lining cell · [PR 1091](https://github.com/vulbsti/BioSim/pull/1091)

Replace the scattered capsules with grouped mitochondria that expose membrane folds. Root the brush in a terminal web and add the envelope of the nucleus and adjacent membranes. Preserve the central path for cargo and the existing transporters. Let visitors inspect the mitochondria and see the other parts fade. The anatomy is an enlarged illustration. The gut wall test waits for the first displayed frame before touching a projection.

### 30 December · Trace the sodium that enters with glucose in a single villus · [PR 1090](https://github.com/vulbsti/BioSim/pull/1090)

Reuse the intestinal pump in the cutaway of one villus. Two blue ions part from glucose, meet a third inside and leave through the pump as two potassium ions return. Selection changes the step stops while keeping the clock. The illustration pairs two independent events for comparison. Keep the entry and exit carriers recognisable and hold the canvas size when comparing nutrients on a phone. Limit the pump illustration to the glucose replay.

### 30 December · Keep the liver and villus together while changing nutrient · [PR 1089](https://github.com/vulbsti/BioSim/pull/1089)

When a gut or liver window is selected along the portal route, switch between meal glucose and amino acids without losing the other window. Preserve body position, experiment time and the location on the villus. Leave the pair for fat. Exercise both comparisons after returning from the lobule and wait for the opened stomach and the moving food edge before picking or checking their positions.

### 30 December · Keep one glucose visible through both sides of the intestinal lining · [PR 1088](https://github.com/vulbsti/BioSim/pull/1088)

The nutrient ride starts with the sample and the receiving cell in view. The lens moves closer as the ring reaches the brush. The ring holds its enlarged size and turns without concealing the ports. Keep the pick area in proportion and let the vessel wall show the sample in plasma. Use the same lens for the other materials. In the airway test wait for the inside camera before picking a branch.

### 30 December · See the source and destination of a secretion from the folds · [PR 1087](https://github.com/vulbsti/BioSim/pull/1087)

Look down along the wet lining while the pool drops. Move the light partway towards the remaining contents during the descent. The folds, outlet, contact with food and camera rides use their existing tissue and clocks. Test the opening and an actual face of its spreading film, including a late meal and a drink.

### 30 December · Keep the oxygen sample consistent on entering muscle · [PR 1086](https://github.com/vulbsti/BioSim/pull/1086)

Match the blood in the circuit to the oxygen still held by the enlarged carrier. The same release curve now drives the cell colour and the two readings as each illustrated pair leaves. Scrub, move inside and reopen without jumping to the outlet amount. Keep the end-of-passage split available in the wider capillary view.

### 30 December · Give tissue back its full desktop inspection space · [PR 1085](https://github.com/vulbsti/BioSim/pull/1085)

Keep the loading overlay out of the second-pane check. At 1366 × 768 the synapse regains 131 px of height, its explanation sits on the left and the airway branch list is clear of the breath slider. Check the first completed camera movement before comparing a return above the stomach contents.

### 30 December · Carry the selected air sac sample into the oxygen trip · [PR 1084](https://github.com/vulbsti/BioSim/pull/1084)

Enter the existing lung-to-thigh circuit from a red cell. Map its position in the lung capillary onto the same oxygen loading curve. Retain the supplying patch, local comparison, breath and point of view through a visit or a saved link inside the muscle. The circuit illustrates blood samples. Transit timing and cell numbers are local to each illustration.

### 30 December · From the liver on the body to the meal in a vessel · [PR 1083](https://github.com/vulbsti/BioSim/pull/1083)

Open a liver blood channel on this meal, time and nutrient. Show the shortcut beside the camera on a phone and keep the neighbouring organ in Views. Preserve a way back to the selected liver. Follow amino acids or fat on the body chart when those are selected. The general channel remains available without a portal fat tracer.

### 30 December · Show the saved breath before the 3D view finishes opening · [PR 1082](https://github.com/vulbsti/BioSim/pull/1082)

Seed the airway controls from the active breathing clock at layout. Reuse the same direction, volume and progress readings the animation updates. The range previously showed the browser midpoint while loading even when the link had preserved the correct moment.

### 30 December · Follow the crossing from inside the liver vessel · [PR 1081](https://github.com/vulbsti/BioSim/pull/1081)

Use the selected inlet and outlet samples in the vessel interior. Carry the direction of glucose exchange to the patches of pores and let visitors follow an enlarged example. The comparison, selected lining, route and red cell position survive the trip. Keep the amino acid path distinct. At a quiet start show the lining without a fabricated crossing.

### 30 December · See glucose leave the liver as well as enter it · [PR 1080](https://github.com/vulbsti/BioSim/pull/1080)

Carry signed glucose exchange across the actual edges where a blood channel meets liver tissue. The opposite example comes from the same simulation. Hold the red cell and camera while switching the meal clock. Use the whole liver balance to distinguish glucose crossing from glycogen gained or lost. Keep the meal tracer separate. Carry a comparison back through an excursion to the pore.

### 30 December · Keep the first selection when the wall is still opening · [PR 1079](https://github.com/vulbsti/BioSim/pull/1079)

Resolve a choice of villus, fibre strand or nearby liver cell against the first frame of its own view. Cancel a waiting choice when the visitor leaves. Exercise both outcomes with graphics preparation held open. Check the visible stomach current before tapping it and the rendered glucose crossing before measuring a return to the enlarged villus.

### 30 December · Put the meal and the local blood sample on the same scale · [PR 1078](https://github.com/vulbsti/BioSim/pull/1078)

Show the share of local glucose or amino acids that came from the meal on all five blood labels, at every replay stop and in a held blood sample. Use masses in the same compartment. The portal chart previously compared labelled glucose per dL of whole blood against total glucose per dL of plasma. Both portal curves and the sample now refer to whole blood. The systemic glucose reading and the underlying simulation are unchanged. Keep the intestinal window and the camera in place when switching in the liver or comparing gastric emptying.

### 30 December · See carbon pairs join inside the microbe · [PR 1077](https://github.com/vulbsti/BioSim/pull/1077)

Lift an enlarged sugar chain off the plant wall and bring the two freed rings into a microbe. A movable section through the same cell exposes two pairs of carbons from acetyl groups. The pairs meet before butyrate appears. This replay summarizes one route and omits intermediate reactions. It keeps the same meal hour, background community and receiving cell. Removing the tagged fibre takes away this replay.

### 30 December · Keep control while an interior opens · [PR 1076](https://github.com/vulbsti/BioSim/pull/1076)

Ask the graphics driver to prepare only the visible materials before the first draw of a detailed scene. Where it supports parallel linking, check readiness on later frames. A change of view cancels the wait. While waiting, keep navigation available, label any representative preview and hide the previous study. Leave the ordinary rendering path available elsewhere.

### 30 December · A clear opening from the ventricle into the aorta · [PR 1075](https://github.com/vulbsti/BioSim/pull/1075)

Angle the cut near the aortic root to show the blood space turning into the valve. The exposed wall, blood, leaflets, stream and labels follow the same slice. Keep the opening through the inlet valves and pulmonary root unchanged. Make the moving cells legible across both sides and show the samples remaining at both ventricular tips. Fit an expanded view to its final canvas before the first draw, avoiding a second camera fit when the model arrives.

### 30 December · Follow a meal without losing the full figure · [PR 1074](https://github.com/vulbsti/BioSim/pull/1074)

Keep First bite and the nutrient action on the full figure in the live Meal view. Start and return from either blood route or lymph with the same wide camera. Quiet the lungs over the digestive organs and set aside unrelated labels while the tissue windows are present. Keep the walk, insulin response, selected structures and individual close-ups separate.

### 30 December · The tissues around a moving blood sample · [PR 1073](https://github.com/vulbsti/BioSim/pull/1073)

Keep the textured bowel and liver visible around the portal vein. During nutrient replay reveal the liver, both sides of the heart and the lungs around the corresponding vessels. The organ emphasis depends on the relevant blood pool and the route dial. It does not represent a local tissue concentration. Glucose and amino acids share the vessel contrast scales used for each tracer. The route dial leaves the meal minute fixed.

### 30 December · Where a dissolved nutrient enters blood · [PR 1072](https://github.com/vulbsti/BioSim/pull/1072)

Fit a continuous lining around the existing capillary entry on the selected villus and the larger example. A thin wall with visible cell margins and nuclei surrounds an open window between smaller windows with radial protein strands. Both the strands and their gaps select the opening. The example leaves the existing paths for small solutes and fat intact. The openings and solute are magnified separately.

### 30 December · Stop the ride where something happens · [PR 1071](https://github.com/vulbsti/BioSim/pull/1071)

Name the location from the moving meal. Watch it reach the pylorus, the duct opening and the first folds. Each stop runs the local replay without spending meal time. Visitors can still play continuously, interrupt a stop, inspect either piece and directly scrub the route. Returning from the selected villus restores the flake.

### 30 December · Carry the tear through Ride flake · [PR 1070](https://github.com/vulbsti/BioSim/pull/1070)

The view looking toward the outlet now uses the same two torn faces, anchor points and phase of the split as the stomach close-up. Both pieces remain selectable. The flake continues downstream on its existing path. The brown crust rolls away and lines up with the stomach cut before the ring.

### 30 December · Show the torn edge from inside the stomach · [PR 1069](https://github.com/vulbsti/BioSim/pull/1069)

The flake and the larger piece now share a deforming surface that peels apart from one side. Each side stays attached to its own moving piece, including after a seek. Bring the eye closer to the split and soften broad reflections on the food. Keep the outlet path and meal accounting unchanged.

### 30 December · See the stomach inlet from both sides · [PR 1068](https://github.com/vulbsti/BioSim/pull/1068)

Smooth out the glare in the lower esophagus, give it lengthwise folds and vessels and show a wavy boundary with the gastric lining. The open travel path now leads straight to the single swallow replay from the other side. It uses the same timing choices as the esophageal view. Preserve the contraction, position, camera and experiment minute on return.

### 30 December · Keep navigation available while opening insulin response · [PR 1067](https://github.com/vulbsti/BioSim/pull/1067)

Submit the full body and both live window materials before drawing the first muscle frame. On browsers with parallel shader compilation, poll from the existing animation loop, hide unpositioned controls and release the wait on navigation. Also wait for the requested heartbeat before testing valve selection. The valve can already be open at the previous time.

### 30 December · Compare entry from the circled sugar on the body · [PR 1066](https://github.com/vulbsti/BioSim/pull/1066)

Open the circled glucose on both muscle membranes. Keep the experiment minute, show the same local instant during a crossing, and start at approach if the cell is still preparing. The two captions identify where a carrier is present. On a horizontal phone the replay controls now leave room for both membranes and the wider samples.

### 30 December · Select the cell beneath a tuft in the airway · [PR 1065](https://github.com/vulbsti/BioSim/pull/1065)

In the side section of a small airway the body of an individual cell, its roots and its moving hairs can be inspected together. A local label follows each stroke. The cut presents one tier from the existing lining, with illustrative amber clusters under the roots. Selection keeps the camera and the breath. Link, pause and restart preserve the individual cell.

### 30 December · Hold a ciliary stroke separately from the breath · [PR 1064](https://github.com/vulbsti/BioSim/pull/1064)

Stop cilia keeps the current shape of the brush, film and suspended dust. Restart rejoins the current breath. A ride or cut lacking its own travel slider now restores the feeding branch and small airway independently. In the tube the clearance controls leave the airway name, details and viewpoint reachable on narrow screens.

### 30 December · Touch a visible branch through a lobe and trace its inlet · [PR 1063](https://github.com/vulbsti/BioSim/pull/1063)

In the chest frame a tap on a visible branch could select a different lobe that covered it. Trace the actual cut first. Keep the same breath and pose, highlight the inlet through the main bronchus and make the narrow touch margin follow the torso during a stride. The airway wall and supply use existing atlas surfaces and the stored route through the cast.

### 30 December · Make the earliest meal deposits visible on the body and clock · [PR 1062](https://github.com/vulbsti/BioSim/pull/1062)

The whole-body total rounded to zero in grams even as the magnifiers showed a few milligrams. Use one mass formatter for the clock, shares, comparison and descriptions. In free exploration, choosing a meal destination with the portal route selected now shows the receiving organs at the same pose. The model and its time steps are unchanged.

### 30 December · Inspect a neighbour while travelling through liver blood · [PR 1061](https://github.com/vulbsti/BioSim/pull/1061)

Tapping tissue during a red cell ride used to throw the viewer back to the whole lobule. Keep the same vessel and the selected hepatocyte in place. Hold the replay on selection. Let blood pass the cell when scrubbing, and preserve the point of entry in a link to the interior. The keyboard route uses the nearest visible cell.

### 30 December · Pick a liver cell and come back to it from a shared close-up · [PR 1060](https://github.com/vulbsti/BioSim/pull/1060)

Each of the 476 cell surfaces now shares an address with its own nuclei. Keep the rest of the plate faint and the camera fixed until entry. A larger illustrative sample uses the matching number of nuclei. Liver cells → One liver cell finds a site near the centre. A link opened inside remembers the inlet sector on return.

### 30 December · Fit the liver cell plates to the blood channels · [PR 1059](https://github.com/vulbsti/BioSim/pull/1059)

Replaced the individual rounded bumps on the lobule with an irregular cut across 476 adjoining hepatocytes. The cells share borders and follow the channel walls. Some cuts pass through one or two nuclei. The blood, insulin and bile views keep their own motions and readings.

### 30 December · Separate the branch markers on the moving chest · [PR 1058](https://github.com/vulbsti/BioSim/pull/1058)

Two rear pointers on the left upper tree almost coincided on a short phone. Space their anchors across vertices of the same branches, order the labels separately from behind and light the matching label on hover or hold. The walkthrough now touches actual markers on the right before picking the unmarked left branch. Kept the cases in their original order and extracted the chest scenario so the TypeScript checker can follow it.

### 30 December · Inspect the mitochondria between the stripes of a muscle fibre · [PR 1057](https://github.com/vulbsti/BioSim/pull/1057)

Replaced the repeated orange ovals with cut sections that bend and branch around the contracting threads. Pick a section on the tissue or use Find energy, then open it explicitly. The return trip restores the opening, the selected section and the held meal.

### 30 December · Each stripe is an addressable part of the fibre · [PR 1056](https://github.com/vulbsti/BioSim/pull/1056)

The banded surface now follows the intervals drawn along ten threads. The chosen unit stays bright on the original geometry. The same contraction appears in its inset and in the explicit enlargement. Stabilized the desktop layout across selections and carried early milligrams into the explanation and tissue windows.

### 30 December · The actual receiving site, from the blood map to the fibre · [PR 1055](https://github.com/vulbsti/BioSim/pull/1055)

Glucose 2 has a crossing in the usual example at 12 minutes. In the comparison the same glucose stays outside. The new magnified section follows that numbered site from the blood route, opens at the same phase, and moves with the local ring. The sensitivity control stays in place. Current readings in the side panel also show the first milligrams.

### 30 December · The first deposits in liver and muscle · [PR 1054](https://github.com/vulbsti/BioSim/pull/1054)

The original gram readings hid both early muscle stores. Small deposits now read in milligrams on the fibre, in tissue views, on the clock and in the comparison. The branch-tip view opens for early synthesis with a measurable gain from this meal. Tracer data and granule sizes are unchanged.

### 30 December · From the last arrival to the first minutes of digestion · [PR 1053](https://github.com/vulbsti/BioSim/pull/1053)

The view over the stomach now offers a meal replay that stops at the mixing marker. Its two illustrative wall cycles end at the starting phase. The food separates and becomes suspended in liquid as the inventory changes. Playback can pause, resume or hold the wall alone. On phones all the nearby views fit above the meal.

### 30 December · From the moving flake to the two ducts and back · [PR 1052](https://github.com/vulbsti/BioSim/pull/1052)

The camera can turn toward the opening and follow the same flake again. The villi stay anchored while the wave passes, the liquid catches the two streams and the lip hides the tissue behind it. Narrow screens keep the navigation and the opening in view with the explanation available on request.

### 30 December · Keep one glucose ring in view from the final cut to the vessel · [PR 1051](https://github.com/vulbsti/BioSim/pull/1051)

Keep an open cell beside the enlarged brush border when space allows. Its gold ring moves with the transporter and stays outside when sodium is removed. Follow to blood finishes the current entry, changes scale with the ring already on the inner side and shows its onward passage between red cells. Normal replay stays at the carrier. Pausing cancels the trip. A shared view keeps the angle and cut of the carrier on the way back. A minute without glucose uptake offers no crossing.

### 30 December · Take a loose edge to the stomach outlet · [PR 1050](https://github.com/vulbsti/BioSim/pull/1050)

From a fragment in the current, compare a large piece and a small flake during one slow squeeze at the same meal minute. Pause at the return. At a minute with no flow, the outlet stays quiet. These are two examples, since the meal model cannot identify an individual crumb. The way back preserves the enlarged tear, the stream that reached the food and the previous camera, including from a shared link. Reserve the same room for controls and captions when selecting other material in the current.

### 30 December · Show the source and destination of one release while the stomach fills · [PR 1049](https://github.com/vulbsti/BioSim/pull/1049)

During First bite or First sip, enter the stomach and tap Gastric juice. An opening can be behind you. A small view follows the actual moving film from that opening to the changing liquid surface. Pick the opening to see its gland alongside it. Replay flow uses a complete release from the same filling slider. Its illustrative timing does not estimate a secretion rate. A saved view now keeps the way back to the arrival, its framing and the fraction of a frame.

### 30 December · Open one breathing patch without losing the branch · [PR 1048](https://github.com/vulbsti/BioSim/pull/1048)

Cut the feeding duct together with the connected air spaces in the selected patch. Let light pick out the openings, moist edges and sheltered folds. Anchor the fine pattern to resting tissue so it travels with the surface. Keep a separate cut for each patch. A saved view restores that patch, its local example and its cut. The wall pattern is illustrative and does not measure blood flow or oxygen.

### 30 December · Use the outlet and secretion controls on a short portrait screen · [PR 1047](https://github.com/vulbsti/BioSim/pull/1047)

A 320 px phone could hide the selected outlet and bite picker beyond the visible row. The wave control extended past the timeline boundary. Keep the four to six travel actions in two rows at a fixed height, expose both rows of structures and leave separate space for the clocks. Preserve the larger cutaway and side-by-side control layout on taller and landscape screens.

### 30 December · Keep the supplying airway through air sac shortcuts · [PR 1046](https://github.com/vulbsti/BioSim/pull/1046)

Taking the shortcut from the selected tissue to an air sac used to restore the global breath. Resolve the supplying branch through the saved route, including a nested hemoglobin view. Show local direction against an open reference, quantify both filling levels and identify the oxygen reading as a whole-lung estimate. A generic air sac without a known branch still uses the whole breath.

### 30 December · Inspect a branch tip before going inside the lung · [PR 1045](https://github.com/vulbsti/BioSim/pull/1045)

The whole magnifier used to be a single travel button. Cast through its actual camera to select moving tissue, make the same patches available by keyboard, and carry the selected patch and local narrowing through the shared view and back out of the supplying airway. Keep the travel button explicit. The whole-body volume and local filling fraction remain separate.

### 30 December · Follow chamber and valve selection from the body · [PR 1044](https://github.com/vulbsti/BioSim/pull/1044)

A test tap meant for the right ventricle now touched the anterior papillary muscle. Real taps also showed a separate problem. Every selection kept reporting the left ventricle. The beat reader now follows the selected room, or the pressure difference across the valve attached to a leaflet or cord. It uses the same beat sample as Chambers. A shared wall without a side shows combined ventricular volume.

### 30 December · Make the release step visible in both islets and trace moving packets to their cells · [PR 1043](https://github.com/vulbsti/BioSim/pull/1043)

Enlarge the two pancreatic capillary sections on the Release step. Play and scrub a shared local burst. Hide the events common to both illustrative rates while retaining the source cell, docking site and delay of every remaining packet. Keep a selected cell, display filter and clock through a shared link, entry, one release and return. Use Response consistently beside blood insulin.

### 30 December · Follow gastric juice from a selected opening while the stomach fills · [PR 1042](https://github.com/vulbsti/BioSim/pull/1042)

Let the film travel from real positions on the moving folds to the rising pool before the meal clock starts. Keep ten illustrated openings selectable, pause on touch, expose a matching gland and offer an explicit turn on a small screen. Three illustrative cycles meet the existing zero frame without changing gastric contraction, intake, pH or digestion timing.

### 30 December · Replay the selected landing and follow it into the full meal · [PR 1041](https://github.com/vulbsti/BioSim/pull/1041)

Keep nearby pieces translucent and easy to select in place. Hold the same group in the close-up even when the rising pool takes it out of frame. Show its actual arrival from the inlet onward. Preserve the separate first swallow, delayed inlet, meal clock and deliberate entry into mixing. Identify the reading as a total for the stomach.

### 30 December · Keep fragments in contact with the moving gastric fluid before selection · [PR 1040](https://github.com/vulbsti/BioSim/pull/1040)

Sample the tangent of the liquid under each floating fragment in the body replay, the stomach and its mixing region. Darken food at the contact and soften reflections across the damp surface. Keep food in transit separate until it reaches the stomach. Preserve motion, picking, timing and the held bite.

### 30 December · Read the selected organ and its entry action on small phones · [PR 1039](https://github.com/vulbsti/BioSim/pull/1039)

Use the space from the repeated destination for the organ name and keep the action legible on hover. Check the open explanation after returning to the expanded body, collapse and reopen it, then verify that changing organs clears the old explanation.

### 30 December · Keep the approach direction and local comparison when inspecting a lung patch · [PR 1038](https://github.com/vulbsti/BioSim/pull/1038)

Move closer from the current side and allow room for the chosen patch above the control strip. Leave the camera still on neighbouring picks. Keep each airway adjustment until changed, including after clearing a pick by tapping it again. Shared links still include only the active sample.

### 30 December · Reach more of the breathing tissue near the diaphragm · [PR 1037](https://github.com/vulbsti/BioSim/pull/1037)

Fit additional small branches to sparse tissue inside the corresponding lobe. Sample on a finer grid and allocate each tissue point to the nearest source segment in that lobe. Keep all references to the first 780 sites and append 391 illustrative patches. The atlas versions remain independently registered. Some source branches end outside their assigned lobe and some thin regions remain sparse.

### 30 December · Select breathing tissue straight from the open lungs · [PR 1036](https://github.com/vulbsti/BioSim/pull/1036)

Render simplified clusters on all 19 segments in the open chest. Resolve overlapping tips against nearer walls and tissue before selecting a branch. Use the same site for the lens, the local delay and the close-up. Keep the previous pose and breath on return.

### 30 December · See the breathing tissue on a selected branch before moving closer · [PR 1035](https://github.com/vulbsti/BioSim/pull/1035)

Show the same fitted end clusters in the lobe and in the close-up. Select a cluster in place by touch or menu. Its lens, filling readout and small-airway comparison share a single sample. Keep local changes on that tip when switching neighbours. Moving closer, backing out and sharing retain the original branch, cut, instant and pose. Split the longest test flows so TypeScript can check them without overflowing its stack.

### 30 December · Give the closed and open heart one usable starting angle · [PR 1034](https://github.com/vulbsti/BioSim/pull/1034)

Set a higher initial line of sight on the heart surface. The atria are visible behind the inlet valves when the wall opens. Keep manual orbits and the explicit Four chambers viewpoint independent of the slider. Give the small dots at the end of the chamber labels the same selection as the labels, leaving the rest of the leader lines clear for tissue picks.

### 30 December · Preserve the moving attachments in the heart section · [PR 1033](https://github.com/vulbsti/BioSim/pull/1033)

Open the heart around both inlet valves. Retain their connected cords and supporting muscles even where a flat cut would sever them. Use the lining texture on the intact tissue and resolve taps against the visible moving geometry. The cut face still follows the wall. Explain this dissection and the illustrative paths.

### 30 December · Select insulin-carrying vessels from the whole body · [PR 1032](https://github.com/vulbsti/BioSim/pull/1032)

Let visitors inspect the highlighted blood pool from the insulin overview. Keep the camera and tissue windows in place and isolate a named wall and its connected neighbours. Share the selected segment or start the held replay at its station. Validate the wall and position against the current circulation. The final arterial stop precedes the illustrated handoff to muscle.

### 30 December · Carry the emptying pattern through to the colon · [PR 1031](https://github.com/vulbsti/BioSim/pull/1031)

Offer an explicit change of clock from inside the ileum. Keep the meal paused, open the related sample at the last whole minute plus the assumed four hours and retain the passage, camera and selection on return. Keep the new control out of the drink experiment.

### 30 December · The surface of the liquid at a villus · [PR 1030](https://github.com/vulbsti/BioSim/pull/1030)

Round the enlarged moving edge and thin its near side when seen along the lining. Pin one vertex to the cell where the material arrives. The earlier return crossed the view repeatedly at low angles, especially during the approach in the ileum.

### 30 December · Keep the bowel section on a trip into blood or lymph · [PR 1029](https://github.com/vulbsti/BioSim/pull/1029)

Opening a villus previously lost the section on the way to its vessels. The blood or lymph view now highlights the section that supplied the selected lining. Continue directly to the liver or the lymph duct. Returning restores the branch and the original uptake. Selecting the other section offers its own example. The first bend and unassigned specimens never borrow a named source from an earlier visit.

### 30 December · Keep the approaching glucose and its receiving cell in the same view · [PR 1028](https://github.com/vulbsti/BioSim/pull/1028)

On leaning villi the green carrier could be off screen as glucose approached it. The tracking view uses the active column’s position and size, frames the approach, then hands the view back to the material for entry and exit. Nearby vessels fade while the cut is open, then return as the material reaches tissue fluid. A smaller ring stays legible against the cut face. A dry film and the actual current can both be mounted without the camera aiming at the hidden one.

### 30 December · Find one villus where the actual current meets the wall · [PR 1027](https://github.com/vulbsti/BioSim/pull/1027)

The cutaway now tests individual entry sites against the rippling surface and checks for intervening folds. A paused current offers a ring, and a moving current can stop on a visible contact. Selection magnifies the same villus in place. Enter it to follow the material through the lining and return to the held current. Keep the active nutrient and whole-intestine rate across selection. Removed projections, a closed wall, a dry frame and a view facing away offer no false marker.

### 30 December · Let the selected bowel section explain what happens next · [PR 1026](https://github.com/vulbsti/BioSim/pull/1026)

The body graph used to keep showing stomach water after selecting an absorbing stretch of bowel. The first bend now shows delivery from the stomach, the jejunum and ileum show whole gut uptake and the large intestine shows the amount remaining upstream. The short note connects each stretch to its next destination. Follow water to gut veins or a meal’s fat to the lymph duct and select the same stretch again without moving the camera or changing time.

### 30 December · Keep the experiment change visible until the first matching frame · [PR 1025](https://github.com/vulbsti/BioSim/pull/1025)

The worker could finish before the rendered body caught up. The Meal controls could sit over a Heat frame and a tap could look like it had zoomed the camera. The existing preparation notice now spans both stages. Only a stale frame dims and stops accepting input. The last run remains usable while its replacement is calculated, and a more recent request can still win. On short portrait displays the stomach’s actions and tissue names each scroll across a single row. The camera controls sit along the lower edge, clear of the folds at the starting angle.

### 30 December · Keep the receiving turn visible while following the stomach · [PR 1024](https://github.com/vulbsti/BioSim/pull/1024)

The stream no longer narrows to a point at a cut end. The lining overlaps the first jejunal contours, which share the digestive clock and the meal or water cut. Pick the two sides through the faded colon. Keep the preceding bend visible when the rest of the jejunum is selected.

### 30 December · Keep the stomach outlet working when the close-ups are hidden · [PR 1023](https://github.com/vulbsti/BioSim/pull/1023)

The bend on the body now shows the large returning piece, the smaller flake and the textured current used in the closer study. Flakes from the preceding squeezes continue around the bend. The stomach selection keeps the contraction control when close-ups are hidden. Restoring them or following the portion uses the same phase. The meal clock is independent.

### 30 December · Inspect one fold and follow juice from its own openings · [PR 1022](https://github.com/vulbsti/BioSim/pull/1022)

Picking a gastric fold uses the same surface coordinates that shape it. Highlights on neighbouring tissue fade. Entering deliberately faces that fold and tapping inside leaves the view still. Only sources registered to the selected fold leave a visible film. The release action follows one of those sources and returns to the chosen wall. The label numbers belong to the illustration.

### 30 December · Open and gather the gastric folds as the reservoir fills and empties · [PR 1021](https://github.com/vulbsti/BioSim/pull/1021)

The lining now has branching raised folds with a smoother stretch toward the outlet. Each location changes relief with the local expansion of the wall, including the moving squeeze. Small grooves stay with the surface under a moving wet highlight. Keeping the edge of the meal visible during inspection gives the visitor a reference for scale and location.

### 30 December · Keep local narrowing attached to the chosen duct · [PR 1020](https://github.com/vulbsti/BioSim/pull/1020)

A direct link to an unassigned duct inherited a named bronchus when the visitor selected a pocket. That silently replaced the local restriction and reversed the illustrated flow at the held phase. Preserve the unassigned example, a named branch or an individual terminal sample through inspection, entry into an air sac and a saved link.

### 30 December · Stay with the response inside a muscle cell · [PR 1019](https://github.com/vulbsti/BioSim/pull/1019)

The new Follow signal lens moves from the receptor to the actual blue, pink and green proteins, the sac and the opening in the muscle membrane. The short sequence of events inside the cell plays more slowly here. Tap the caption to pause and isolate the part responsible. Binding, whole cycle, carrier and ring lenses retain their own framing. The camera stays at the receptor without an extra response.

### 30 December · Go from the artery to a muscle capillary and receptor · [PR 1018](https://github.com/vulbsti/BioSim/pull/1018)

Both iliac branches open the same representative muscle capillary. This change of scale is explicit. It skips smaller vessels without inferring a measured delivery path. Binding now names the capillary on the way back. The held artery, chosen side, local phases, receptor and parent route survive a shared link.

### 30 December · See insulin carried through the aortic split · [PR 1017](https://github.com/vulbsti/BioSim/pull/1017)

The held artery keeps its flowing neighbours in view. Enter at the abdominal aorta or either common iliac artery. Select the wall, ridge, red cells or plasma and choose a side to follow. Teal currents share the red cell paths and pulse, with brightness driven by the model’s arterial insulin level. Both sides use that single value. The local replay and its bookmark preserve the selected wall, meal time and parent replay. The stomach browser check also recognises the chief cell study added in 1009.

### 30 December · Tap through the moving pulmonary valve into the right ventricle · [PR 1016](https://github.com/vulbsti/BioSim/pull/1016)

The arterial view now reveals a moving ventricular wall behind the cusps. The illustrated narrowing uses right ventricular volume and the chamber axis. The arterial side expands separately. Adjusted the depth of the haze, light on the inner wall and shade on the moving leaflets. Selecting the outlet shows how much is left in the chamber alongside the two flow rates. Carry the selection, beat and reading to the other side and restore the distance on return.

### 30 December · Follow a cord from ventricular muscle to a moving leaflet · [PR 1015](https://github.com/vulbsti/BioSim/pull/1015)

Rebuilt the inlet cords in Body and Pulse. Each stem now continues onto the body of its leaflet. Fine strands separate along that curve and enter the free margin. Both sets move with the same muscle and leaflet attachments. A finer taper and highlights along the fibre make the forks visible from the chamber. The branches and their bending are illustrative. Pressure, flow and valve timing are unchanged.

### 30 December · Step from the stomach on the body straight to its outlet · [PR 1014](https://github.com/vulbsti/BioSim/pull/1014)

The selected stomach offers a direct route to the flake or stream. The section starts at the current point of the repeating window’s squeeze and lets the portion travel farther. Back to body retains the window, including from a shared link. The action appears only while the example can release material.

### 30 December · Select the moving red cell at the end of the oxygen passage · [PR 1013](https://github.com/vulbsti/BioSim/pull/1013)

The paired air spaces can open a single crossing directly. Both show the same whole-lung exchange while the airways fill at different rates. The oxygen path resolves the moving mesh at its endpoint. Select that cell without reframing, follow it, inspect hemoglobin and return to the same visit. A branch explanation no longer covers the selected tissue’s note.

### 30 December · Locate the downstream example on the lung · [PR 1012](https://github.com/vulbsti/BioSim/pull/1012)

The map can open the current branch in context even after moving away from the entry lobe. The outside lens shows the manually changed sample while the rest of the chest keeps the same breath. Reopen and restore its actual diameter setting at fixed phase. The shared link also remembers that comparison when open.

### 30 December · Keep a diameter change in one named branch · [PR 1011](https://github.com/vulbsti/BioSim/pull/1011)

Dragging the diameter slider used to narrow every airway reached through the bronchial map. Each named branch and tip patch now has a separate setting. The small airway and duct show their source. A copied link keeps just the example in view. The whole breathing calculation is unchanged.

### 30 December · Keep the chemistry beside the flake · [PR 1010](https://github.com/vulbsti/BioSim/pull/1010)

The pancreatic amylase example is visible on the moving flake after the duct opening. Open it at the same stage, stop the cut or follow maltose into a separate example at the brush border. The return records the portion independently of the enzyme and absorption clocks. No starch content or reaction rate is inferred from flake appearance.

### 30 December · Watch a chief cell release pepsinogen · [PR 1009](https://github.com/vulbsti/BioSim/pull/1009)

A section through a gastric chief cell shows a sac approaching the cell surface, opening into the juice and emptying. The held example keeps the sac sealed at the same replay time. Enter from a numbered gland cell or the stomach activities. The optional gallery now has 265 previews. The local example leaves the meal’s total enzyme, acidity and time unchanged. Activation between secretion and protein cutting is described but has no molecular replay here.

### 30 December · One source inside a gastric gland · [PR 1008](https://github.com/vulbsti/BioSim/pull/1008)

Tapping a parietal or chief cell picks its own body, nucleus and surface granules. The rest of the gland fades. A moving fold of liquid follows its branch into the pit. The cell survives the cut, a pump visit and a saved link. The pit window no longer changes the desktop framing. The sources are illustrative and the colour identifies a route, without quantifying secretion.

### 30 December · Enter and compare a single glucose site · [PR 1007](https://github.com/vulbsti/BioSim/pull/1007)

Entering a glucose selected on the two membranes now frames that exact site. The full-cycle clock stays where it was. Deliberately tracking a sugar still travels with the molecule. Hold a neighbouring sugar in place before moving to it. Compare keeps the selected site and replay, and storage requires the sugar to have reached the inside. A compact key names the additional carrier on phone screens.

### 30 December · Match the preview to the arriving body · [PR 1006](https://github.com/vulbsti/BioSim/pull/1006)

Capture the four opening poses from their own 3D views at the starting time and fit them to the arriving camera. Show a still only while the unmodified example is opening, leave the two live entry buttons accessible and discard stale previews when the time or experiment changes. The full suite also caught a missing anatomical group for the body water study. Its card is now in Blood vessels with its matching 3D preview.

### 30 December · Open standard experiments from the current solver at build time · [PR 1005](https://github.com/vulbsti/BioSim/pull/1005)

Production builds prepare four independent compressed starting runs. The worker requests only the selected example, checks it and keeps the paired resting series. Changed inputs and unavailable files fall back to live calculation. The assembly message now leaves the preview edge clear on a narrow phone.

### 30 December · From the tissue side of GLUT2 to a pore in the capillary · [PR 1004](https://github.com/vulbsti/BioSim/pull/1004)

The outward release of the local GLUT2 example now offers the receiving wall of the same villus. The pore and glucose use the existing crossing clock. The deliberate trip can face the opening from the exposed side of the section, including on a fold. Going back instead restores the original cell, phase and camera. A reversal of the assumed gradient has no onward shortcut to blood. The example does not predict a local glucose concentration.

### 30 December · From gut veins to mixed body water · [PR 1003](https://github.com/vulbsti/BioSim/pull/1003)

Water now opens an exchange between plasma, the fluid bathing cells and their interiors. A wall slider opens the cell and blood vessel together. Whole-body changes and two signed shifts come from the existing three water stores. The balance keeps metabolic water, urine and other losses distinct and holds the minute across the jump to the gut, kidneys or hormone response. A shared link also holds the local blood-flow phase. The scene shows a representative patch, with no tagged drink in circulation, local rate estimate or regional allocation of lymph.

### 30 December · Keep material visible after it enters the capillary or lacteal · [PR 1002](https://github.com/vulbsti/BioSim/pull/1002)

The tinted wall was hiding glucose and turning the entire fat particle green. Keep the outline and cell borders, soften the front face and keep the farther wall of the lymph vessel green. On a narrow screen hold the sample in view downstream. Stop rotation on pointer release in these close views so tapping the sample leaves the camera still.

### 30 December · From the skin colour to a single red cell · [PR 1001](https://github.com/vulbsti/BioSim/pull/1001)

Connect each of 16 dermal loops to the supplying and draining vessels. Model the overlying epidermal folds around the turns. The rate key matches the surface shader. Skin flow enters the open section and selecting a loop stays in place. A separate slider moves one ringed red cell across the bend without disturbing the sweat clock. Show the air setting and core response separately. The whole-skin flow informs the illustration. The model has no local temperature or capillary speed measurement.

### 30 December · Follow a meal in a walking body · [PR 1000](https://github.com/vulbsti/BioSim/pull/1000)

The walking trial now opens on the person. Use the existing 4 km/h gait as an illustration only when the exercise input is active. Keep the same framing before and after. The live windows pair stomach emptying with muscle oxygen use. The nearby figures compare cumulative glucose use by all muscles with and without the walk. Preserve the three local clocks on a link, keep organ inspection separate from travel and retain the ordinary digestion view.

### 30 December · Look through a connected portal tip into a working lobule · [PR 999](https://github.com/vulbsti/BioSim/pull/999)

Place an example of the receiving inlet beside the actual liver section. Its leader follows a downstream endpoint of the selected portal branch through rotation. It shares its orientation, blood movement and meal tracer with the larger inlet. It names the nutrient or shows zero when none is present. Keep the whole lobule available separately. Neither reading represents local branch flow.

### 30 December · Keep the meal still when switching organs · [PR 998](https://github.com/vulbsti/BioSim/pull/998)

Keep both portal peaks in the existing timeline row. Stack each time below its label on the smallest screens. The scan still has its own row. A repeat of the long walk exposed a true eight-pixel canvas loss on liver selection and a separate race between a window resize and WebGL drawing the new frame.

### 30 December · Enter the receiving vessel inside the chosen villus · [PR 997](https://github.com/vulbsti/BioSim/pull/997)

Extend the existing vessel-wall models to the exact paths in the first bend and farther down the intestine. Keep one capillary pore open and move the free edges of the lymph vessel around the package. Fit the cargo to each selected villus, share the wall coordinates with picking and let the near wall tint the sample as it enters. The two approach and entry stops can be inspected at the held instant.

### 30 December · Choose a nutrient on the real wet edge and come back to the same wave · [PR 996](https://github.com/vulbsti/BioSim/pull/996)

Locate the visible liquid boundary on the villus while the wave moves. Let visitors inspect the available transfer examples without moving the camera. An explicit choice follows the material and names its destination. Save that origin in the link to return from the enlarged section to the same leaf, wave and experiment time. Keep the previous default uptake action and its existing return path.

### 30 December · Keep the moving liquid edge and rounded villus visible through the meal · [PR 995](https://github.com/vulbsti/BioSim/pull/995)

Close the cap and wrap the surface normals across the seam at all three scales. Fan villi out on the raised lining by the duct. Give the selected tissue a warmer edge above the moving liquid. A food fragment near the lens fades while the visitor is beside the wall so a tap still reaches the tissue or the liquid under it.

### 30 December · Watch one piece turn back while another crosses the stomach outlet · [PR 994](https://github.com/vulbsti/BioSim/pull/994)

Keep the cut muscle ring and moving meal visible when either piece is inspected. Attach two tappable labels to the real food. Open a live close view alongside the section when space permits. Take the small flake onward to the folds without moving the meal clock.

### 30 December · Trace loose food back to the bite that shed it · [PR 993](https://github.com/vulbsti/BioSim/pull/993)

Use the moving torn faces to seed smaller scraps. Let the liquid carry the pieces and fit each scrap to its local surface, from above the meal and from the close view. Keep the source bite selectable. Give the liquid a flowing texture in organ coordinates as the stomach empties. These illustrative fragments add no mass.

### 30 December · Keep the working valves within reach when opening the heart · [PR 992](https://github.com/vulbsti/BioSim/pull/992)

Follow the four chambers through the surface cut and the beat. Link the exposed seat to a close view from upstream, with a direct camera below the aortic root. A small phone can use the name and state to open the same valve. Preserve the camera, wall position and beat when selecting and returning.

### 30 December · Compare muscle and retained blood at the two ventricular tips · [PR 991](https://github.com/vulbsti/BioSim/pull/991)

Light the ridges using the space around them and the long axis of each chamber. Keep the rolling blood visible without obscuring the spaces under the bridges. On selection, locate the region on the same four-chamber beat. Switch to the other ventricle at that instant. Show the modeled volume per beat from that chamber's two volume endpoints.

### 30 December · Choose a gland or lobe directly in the body magnifier · [PR 990](https://github.com/vulbsti/BioSim/pull/990)

Use the magnifier camera and posed atlas triangles to pick a gland or lobe. Keep the other side translucent and available to select. Reserve travel to the linked study for a separate action. Indicate which side of the neck the calcium study faces and keep the adrenal graph scoped to both glands. Use surface relief at close range only.

### 30 December · Find eight small organs in place and compare gland release with arterial levels · [PR 989](https://github.com/vulbsti/BioSim/pull/989)

Keep the selected body surface in place and look at it again at a useful scale beside its surrounding anatomy. Explain the role and open an existing working example without changing the experiment. Read the circulating and release signals already present for the pituitary and adrenals. Show the paired normalized traces with the same time and scale.

### 30 December · Look into the tissue at the ends of the airway tree · [PR 988](https://github.com/vulbsti/BioSim/pull/988)

Join the side pockets and ends of the branching ducts into a single moving surface. Section the selected patch along its inlet in the round window. Keep the shape, expansion, narrowing and direction tied to that patch. Draw the fine surface only in the window. Split the last long group of browser checks to keep the TypeScript compiler within its call stack.

### 30 December · Pick a mixing stream in the stomach and find renal exchange in Explore · [PR 987](https://github.com/vulbsti/BioSim/pull/987)

Attach a tap target to the film that spreads over the meal or drink from the same opening marked up on the folds. Keep it off hidden and empty views. Leave room below the top controls on a short phone. Register the missing kidney destination in Explore, and make its local visit return to the right point in the loop even for a first visit from a meal.

### 30 December · Make the stomach contents meet the moving folds · [PR 986](https://github.com/vulbsti/BioSim/pull/986)

Fit the pool to the folded wall in the stomach ride. The surface curves up where it meets the ridges. The damp area follows the actual moving triangles, including the uneven spacing at the edges. Reduce glare at the inlet. This is an illustrative meniscus, with no change to the simulated inventory.

### 30 December · Watch water leave a kidney tubule and join blood · [PR 985](https://github.com/vulbsti/BioSim/pull/985)

Open an exchange site from the loop. The close view shows the moving fluid, the two walls, tissue between them and tinted water entering plasma. Open both walls, select any of four parts in place or reverse the transfer. The local clock is shared with the loop. The rate below the scene covers both kidneys. The close view is illustrative.

### 30 December · Keep the chosen water flow when inspecting the kidney · [PR 984](https://github.com/vulbsti/BioSim/pull/984)

Keep the flow comparison available when a visitor taps a kidney or bladder window. Carry the selected rate into the close view, the text, the chart and the return. Preserve the camera, dose comparison and local position. Selecting the alternate urine chart on a pinned sample identifies the corresponding organ. This changes navigation and labelling, with no change to the simulated values.

### 30 December · See what extra sugar muscle kept from the same meal · [PR 983](https://github.com/vulbsti/BioSim/pull/983)

Let both growth patterns share a fixed geometry. Colour the excess in blue and offer a deliberate close view of a single matched core. Preserve the comparison during selection, replay, entry, return and sharing. Offer the explanation of any matched structure above the pair, including the two muscle membranes and the pancreas. Only the total mass comes from the two model runs. Branch shapes, granule placement and carrier count illustrate these responses.

### 30 December · Inspect glucose leaving a cell and reverse the local concentration difference · [PR 982](https://github.com/vulbsti/BioSim/pull/982)

Open a separate GLUT2 section from the first bend, a later villus or the isolated lining cell. Let a visitor change which side has more glucose, section the protein, follow a ring, inspect the surrounding membrane or either pool and return to the held site. The two illustrated halves use a predicted envelope. The pocket, direction, timing and relative number of molecules are local examples. No lab inference or change to the modelled meal.

### 30 December · Present the working body before building the detailed digestive windows · [PR 981](https://github.com/vulbsti/BioSim/pull/981)

Prepare the bowel volume while waiting for the requested experiment and give the digestive cut a render opportunity before constructing the first detailed lens. The volume depends only on the registered geometry. Rendering and hit targets still use the current experiment. The old camera read came from a check before the next draw. The sampled screen recording showed the controls and body changing together.

### 30 December · Follow the selected nutrient from the whole intestine · [PR 980](https://github.com/vulbsti/BioSim/pull/980)

Fit the bowel more closely while keeping the section in place. Offer a moving close-up at the active nutrient or water when transfer is occurring, without making someone guess which section to select. Reuse the same representative crossing and restore the organ on return. Keep the whole-gut rate separate from the example.

### 30 December · Open one goblet cell and replay the formation of mucus · [PR 979](https://github.com/vulbsti/BioSim/pull/979)

Build the section at the dimensions of the selected cup, with a packed apical store, basal nucleus, opening and neighbouring cells. Let the contents spread into the existing coat. The positions and timing are illustrative. A saved view restores the replay, selected part, cell and section depth. Corrected the separate villus browser tap to hit the visible glucose cluster on the moving surface.

### 30 December · Trace a swelling patch of mucus to one held goblet cell · [PR 978](https://github.com/vulbsti/BioSim/pull/978)

Identify the same cell from its exposed face, stem, nucleus, cup or apical granules. Keep the section and camera still and let the neighbours recede. The illustrated patch starts at that opening and spreads along the lining. Its timing does not represent an individual measurement.

### 30 December · Slice through the same cells as the colon gland opens · [PR 977](https://github.com/vulbsti/BioSim/pull/977)

Cut the columnar cells, mucus cups and nuclei at the chosen depth and close each section with an inspectable face. Let cells narrow toward the cavity and turn at its shoulder. Keep the recess wet and leave out the removed tissue when picking. The cell arrangement is illustrative.

### 30 December · Keep the pool and uptake on the same moving colon lining · [PR 976](https://github.com/vulbsti/BioSim/pull/976)

Continue the water beneath the wall so a fold can rise out of the pool. Use one wave for the free surface and the wet edge, account for contraction and reduce the distant reflections that read as a ledge. Select Fluid or Lining to see the uptake cue on wet tissue. The reading is still for the whole sample.

### 30 December · Connect a held forehead muscle to the overlying skin and one working sweat pore · [PR 975](https://github.com/vulbsti/BioSim/pull/975)

Keep the muscle selectable. Switch to sweat without moving the eye or the stride. Keep the face beneath the patch and use a smaller field when looking along the brow. Enlarge the sample deliberately, hold a bead and open its pore. This is a representative gland and the regional rate is not known.

### 30 December · See effort on the same moving face as the body turns · [PR 974](https://github.com/vulbsti/BioSim/pull/974)

Keep the atlas skin and its pickable structures. Give the exterior a short crop, soften the mouth and add detail to the brows, sockets and highlights. The change in skin perfusion controls the warmth of the face. Sweat controls the coverage of small drops. No local measurement or second loss of fluid is inferred.

### 30 December · Relax the hands during walking and keep one tap to one selection · [PR 973](https://github.com/vulbsti/BioSim/pull/973)

The forearm in the standing atlas carried open palms through the stride. Turn the shoulder, let the elbow follow and rotate the radius and hand around the fitted forearm axis. Spread the twist through softer layers. Use the same joints for the whole body, Walk, held selections, lighting and picks. On touch screens the browser sometimes pressed a new control under a finger after a canvas tap. Consume that compatibility click at its source.

### 30 December · Make the liver’s response to the stomach scan visible inside the lobule · [PR 972](https://github.com/vulbsti/BioSim/pull/972)

Follow glucose or amino acids through the channels themselves. Colour occupies more of the plasma at higher concentrations. Progress follows the bend of each tributary and meets at its junctions. Keep the insulin front on its own radial clock and red cells on their original trajectories. At time zero the meal adds no colour.

### 30 December · Inspect the glucose from this meal inside the total in portal blood · [PR 971](https://github.com/vulbsti/BioSim/pull/971)

On the smallest phone the selected name had room for a single letter. Keep the name and inspection control, with a separate destination. At the portal vein compare a tagged portion of the blood glucose on one common scale and attach or remove the fictional stomach scan. Keep the vessel, clock and labels in view when a phone turns sideways. The body inputs walk now verifies each of eight names instead of a stale count of six.

### 30 December · Meet the surface with the same nineteen torn fragments · [PR 970](https://github.com/vulbsti/BioSim/pull/970)

The selected food in the body looked dry under liquid. Each face now uses the moving surface height and nearby pieces for wetting and shadow. The group turns on release and tilts on the passing crest. Keep the trailing pieces in the flexible passage until they clear the inlet. Replace the old fixed-window check with tests against the actual selected fragments and the untouched body coordinates. These are visual cues within the filling replay. The measured input and simulated digestion clocks are unchanged.

### 30 December · Keep the gastric input available on the route to the liver · [PR 969](https://github.com/vulbsti/BioSim/pull/969)

Carry the same switch through the portal veins and liver views with an experiment clock. Hold the chart scale across the two inputs, keep the peak and scan times under Go to, and give the stomach percentages a labelled row on small phones. A high at the end of the window is identified at the end. These are fictional inputs. All downstream values are modelled.

### 30 December · Check the same bite before, between and after pH trials · [PR 968](https://github.com/vulbsti/BioSim/pull/968)

Following a bite follows the pool height. Changing the rate of protein digestion also changes the meal remaining. At 24 minutes only the target height shifted by one last printed decimal. Allow that rounding unit on height alone when changing the input. Require the exact initial camera on return to pH 2, the exact second camera when switching back to pH 4 and on every subsequent selection, re-entry and shared link.

### 30 December · See the gold glucose leave the lining cell before it reaches blood · [PR 967](https://github.com/vulbsti/BioSim/pull/967)

Selecting GLUT2 used to fade the glucose almost to invisibility. Keep the cargo and the selected face clear. Deepen the section through each transporter at contact and use the same plane for picking. Add stops on both sides of the blue exit without changing positions, path or clock. The surface is a prediction. The cut is a viewing aid. The local concentration difference is an assumption.

### 30 December · Centre the magnifier on the selected moving food in the body · [PR 966](https://github.com/vulbsti/BioSim/pull/966)

While the stomach fills, use the moving coordinates and scale of the selected fragment group for the lens and its leader. The previous window stayed centred on the landing area even when the visitor chose a different piece. Keep the first swallow and water views. After closing the wall, wait for the rendered frame at that time and check that reopening leaves the selection clear.

### 30 December · Connect the changing meal outflow to a visible group of fragments · [PR 965](https://github.com/vulbsti/BioSim/pull/965)

Show delivery in the amount of mixture and small fragments passing a common illustrative squeeze. Keep the returning coarse piece with the stomach and keep the loose group ahead of the identifiable flake, clear of its shedding rim. The display samples represent relative transfer. No gate size or particle count is inferred from the fictional scan.

### 30 December · Fit the open stomach in the same landscape space as the heart · [PR 964](https://github.com/vulbsti/BioSim/pull/964)

The longer browser walk caught a 160 px stomach view at 568 × 320. The live visit was reserving a taller footer than its controls needed and counting the camera twice in the rows beside the organ. Let both meal clocks use their own space and give the control column back the unused row.

### 30 December · Switch the meal input from inside the stomach and intestine · [PR 963](https://github.com/vulbsti/BioSim/pull/963)

Keep the model and fictional marker series available with the meal clock at the selected stomach and intestinal sites. Display both retained fractions. Mark estimates between samples and jump to sample times when there is space. Keep dedicated bite and specialist plot controls in their usual places.

### 30 December · Carry solid marker readings through the stomach, intestine and meal response · [PR 962](https://github.com/vulbsti/BioSim/pull/962)

Use a fictional two-hour series for the fraction of solid tracer remaining. A smooth interpolation transfers the difference once from the stomach into the existing nutrient pathways. Leave water independent. Put the readings and limits in Body inputs. Flip two cached runs at the same meal and minute, keep comparison values in fixed rows and restore either side from a link. In the mixed example at 60 minutes, 58.5 vs 23.5 g of carbs remain. Absorption is 0.35 vs 0.59 g/min. The split by nutrient and these outcomes are illustrative.

### 30 December · Carry the example chest belt into the body and back · [PR 961](https://github.com/vulbsti/BioSim/pull/961)

Compare a total with two fictional chest belt signals from Body inputs. Keep the bands, graph and selection in the chest while the experiment stays put. An explicit visit from the abdominal experiment now includes the chest and retains the lung surfaces. Respect removal when returning from the enlarged lungs. Keep the band visible above the plot on a short phone.

### 30 December · Reach the selected tissue through translucent neighbours and on compact screens · [PR 960](https://github.com/vulbsti/BioSim/pull/960)

Give the pinned villus priority over a faint neighbouring sleeve only where the inspected surface is visible through it. Preserve first contact with opaque tissue and fluid. Test the longer blade at the lymphatic, middle and tip through four openings. Fold the expanded side caption when a resize would place it on top of the activity. Keep manual caption control on the small screen.

### 30 December · Inspect two regional signals at the same point in a breath · [PR 959](https://github.com/vulbsti/BioSim/pull/959)

Show an illustrative pair of chest belt signals across the moving lung surfaces. Compare timing relative to each side’s own peak. Pick either lung in place, move along the graph, remove the readings or return to airways with the current breath held. Keep the model’s whole volume and the separate small-airway experiment independent of these fictional readings.

### 30 December · Follow sodium and glucose through their separate exits at a villus · [PR 958](https://github.com/vulbsti/BioSim/pull/958)

Place the existing three-state sodium–potassium pump in the lateral membrane of the magnified absorbing cell. Bring two sodium ions in through the brush with glucose. Include a separate ion from the cell for an illustrative pump cycle. Tapping the pump or ions changes the pause points in place and shows the role of ATP. Keep both exchange faces visible through potassium return. Carry the inspection through links and hide this illustration in the other nutrient routes. These proteins have independent cycles in tissue.

### 30 December · Keep the selected muscle when looking inside it, even on a cold start · [PR 957](https://github.com/vulbsti/BioSim/pull/957)

A shared muscle could open the example thigh while its atlas label was still loading. Carry the selected address through fibre, energy and glucose activities independently of mesh readiness. Keep the requested carrier and the way back through the same muscle. Joint and stride examples have separate attachment rules. The magnified tissues remain representative.

### 30 December · Frame both sides of the handoff at the first intestinal bend · [PR 956](https://github.com/vulbsti/BioSim/pull/956)

The opening view used to lose the receiving brush off the edge of the phone. Start the travelling replay between the moving sample and the actual cell on this villus. Ease closer as the gap closes and follow the sample alone by the time it reaches the middle of the cell. Keep the fixed section, nutrient path and replay clock unchanged.

### 30 December · Inspect the smaller villi growing beside a passing meal · [PR 955](https://github.com/vulbsti/BioSim/pull/955)

Use a side view to expose the lengths of the villi. Resolve more of the lining at close range on the same folding surface and keep the original sites and wave timing. Every new neighbour can be selected, opened, shared and revisited. Keep the neighbours translucent so the vessels remain visible when the surface opens. The model notes explain how duodenal imaging informs shape and where the illustration takes liberties.

### 30 December · See water join the pool and chewed fragments settle separately · [PR 954](https://github.com/vulbsti/BioSim/pull/954)

Round both ends of the water, change the stream as it stretches, and fade its surface at the local waterline. Catch narrow highlights on the falling liquid. Use the moving sheet to place the air returning behind the front. Give the chewed pieces rotation, slip and different moments of contact, preserving their original places when settled. The contact animation leaves filling amounts and digestion unchanged.

### 30 December · Slow down one mouthful on its way to the pool · [PR 953](https://github.com/vulbsti/BioSim/pull/953)

Replace the percentage with the number of illustrated bites or sips already in the pool and the action under way. Follow one arrival in slow motion with the same clock in the cutaway and inside. The view follows the path of the bite or the leading water only on request. Keep fractional moments, the late contrast and the selected interval in a shared link. Returning to all arrivals or taking over the tilt leaves the instant intact.

### 30 December · See the stomach inlet open for each arrival · [PR 952](https://github.com/vulbsti/BioSim/pull/952)

Use the same swallow for the esophagus in the body and for the opening, bite or stream seen from the stomach. At rest the folds draw together. In the delayed example the mouthful waits above the ring. At the sharp turn over the inlet, give the inner layer enough clearance to keep the outer muscle from breaking through. Select Inlet to read what is happening at that instant. The fall rejoins the same impact and inventory before landing.

### 30 December · Prepare the digestive walls while the experiment is calculated · [PR 951](https://github.com/vulbsti/BioSim/pull/951)

Ask the graphics driver for the new cut surfaces while the worker calculates the requested meal or water experiment. Keep the running body unchanged until that request wins. Share the wall programs across the three esophageal sections in the body. The separate level marker remains available in the close-up. Meshes and shading detail are unchanged.

### 30 December · Watch the blood left in a ventricle after the valves close · [PR 950](https://github.com/vulbsti/BioSim/pull/950)

Choose Blood directly beside a meal marker. Follow the liquid through the turn, then watch the slower pool beside the muscle tip. Sample light in the same rolling space as the enlarged cells. The inlet identifies the illustrated material. A closed valve stops flow through the gate while the liquid in the chamber can still turn. Restore the selected part’s own explanation when inspecting a leaflet, cord or lining.

### 30 December · Keep the nutrient visible between the moving heart leaflets · [PR 949](https://github.com/vulbsti/BioSim/pull/949)

Carry the meal marker from the body and cutaway into the liquid flowing through an open valve. Identify the nutrient beside the flow rate and keep the enlarged cells visible. The tint matches the chosen material and disappears from the crossing when the gate shuts or the sampled pool is empty.

### 30 December · Take the blood sample with you when inspecting an organ · [PR 948](https://github.com/vulbsti/BioSim/pull/948)

Keep the selected blood pool, nearby pins, heart side and graph in agreement when the replay pauses on an organ. In the expanded view, give a short explanation and a way back in the space previously showing meal totals. Hold the position in a shared link. Keep that control and the experiment clock in reach on a sideways phone.

### 30 December · Follow a meal through the beating heart on the body map · [PR 947](https://github.com/vulbsti/BioSim/pull/947)

Light the moving atrial and ventricular blood spaces that meet the incoming and outgoing vessels. Fit the ventricular necks to the fixed atlas roots and keep the same solved beat in the body, window and opened valve. Allow time between the incoming and outgoing highlights. The glucose and amino acid highlights use separate contrast scales. The readouts remain the modelled blood pools. Both beats illustrate a sequence at the same meal minute.

### 30 December · Hold the open stomach still on smaller screens · [PR 946](https://github.com/vulbsti/BioSim/pull/946)

The extra Find a bite action left too little space for Watch food split. Size both rows by their labels on narrow phones. Fit all six actions in one row when the layout widens. The existing selection check caught an 8 px jump at 320 px and a 34 px change in canvas height at 521 px.

### 30 December · Keep the nutrient route visible before and after delivery · [PR 945](https://github.com/vulbsti/BioSim/pull/945)

Shade the portal vessels, liver drainage, pulmonary tree and arteries around a moving meal sample. Keep the signal distinct from the anatomy for glucose and amino acids. At minute zero remove the active stop, leave no tracer glow and hold the dial. Show a tiny positive amount consistently on pins, the replay and in-place organ descriptions. The colors show a sequence across one modelled instant.

### 30 December · See a crossing in the live intestinal window · [PR 944](https://github.com/vulbsti/BioSim/pull/944)

Follow the incoming material toward the brush. Hold both cell faces as the sample crosses, then widen for the receiving vessel. Let the fat cluster separate before coming closer. Show the glucose ring turning at a readable angle without covering the entrance and exit. Use the same step name as the full view. The clock, body camera and transfer calculation stay in place. The molecular display is enlarged.

### 30 December · Prepare the visible tissue at the first experiment change · [PR 943](https://github.com/vulbsti/BioSim/pull/943)

Start each tissue window in the pose it will show. Submit the digestive walls and their contents together so the browser can request the programs before drawing the body. The organs, materials and detail levels are unchanged. Cold graphics can still take seconds.

### 30 December · Trace a small airway into a chosen patch of breathing tissue · [PR 942](https://github.com/vulbsti/BioSim/pull/942)

Branch tips opens the tissue already visible in the small window. Touch a cluster to see its feeding airway, with the other patches translucent. Change the bore, compare the local filling direction with the two lungs and enter the tube. Revisit the same phase, cut and branch. The sample uses the local airway calculation. Patch positions, numbers and shapes are illustrations. The example does not change the volume of the whole breath.

### 29 December · Keep skin selectable while mist passes across a limb · [PR 941](https://github.com/vulbsti/BioSim/pull/941)

A moving plume from the abdomen could take taps on the left forearm. In phone views faint trails on the leg still had the touch area of a full drop. Prioritise the skin and liquid on it whenever the ray intersects the body. Limit the extra reach of a drop or trail on skin to its radius. Keep mist selectable in the surrounding air.

### 29 December · Carry the pleural surface into the cut through a breathing lung · [PR 940](https://github.com/vulbsti/BioSim/pull/940)

At the surface a thin reflection moves across soft markings. Below it the same fine partitions meet darker porous tissue. The bands of air move along the branching walls without turning the entire cast blue or gold. Lobe outlines and named branches still come from the atlas. The partitions illustrate scale.

### 29 December · Find an active bite from the live body · [PR 939](https://github.com/vulbsti/BioSim/pull/939)

The numbered menu required knowing which pieces were still visible. Suggest a visible cluster and favour one coming apart now. Select it on the stationary wall first. Keep the numbered list. Move Ride flake into the row of visible parts beside the larger and smaller pieces. Share two rows of controls across open and selected states on phones, keeping the wall and the time controls fixed.

### 29 December · Watch the vessels while the liquid edge holds still · [PR 938](https://github.com/vulbsti/BioSim/pull/938)

Separate circulation from the incoming portion and save its position on the link. Keep the surface and gut contents still. Reuse the wet fold while only blood and lymph are moving. Make the cells easier to distinguish through overlapping vessel walls. Hide the lymph replay when the selected channel has no fat to carry.

### 29 December · Keep nutrient paths visible on the whole body · [PR 937](https://github.com/vulbsti/BioSim/pull/937)

The standalone vessel picker hid the labels for an active nutrient route too. Keep the selected route and its landmarks visible, with space for the branch selectors below. In the separate vessel map, those labels still give way to the vessel picker.

### 29 December · Open the tip of a wet villus before the base · [PR 936](https://github.com/vulbsti/BioSim/pull/936)

The previous slider faded the entire lining at once. Its cell caps, covered tissue, exposed vessel paths and picking now use the same local position. The far wall stays behind the moving capillary bed. The liquid edge, neighboring tissue and camera remain in place.

### 29 December · Go from a bite to the intestinal lining in one ride · [PR 935](https://github.com/vulbsti/BioSim/pull/935)

The existing route went through several views. Some of the choices were beyond the edge of a phone. A visible Ride flake action takes the illustrated outgoing piece to the first bend and stops at the folds. Keep the meal clock still. Save the departure phase for both this trip and Watch sorting. Carry that phase through the shared cell link so the return camera follows the same bite.

### 29 December · Keep the bite visible through a change of scale · [PR 934](https://github.com/vulbsti/BioSim/pull/934)

The meal now shows what changes under the two pH assumptions while the physical pieces stay in place. Choose Meal protein on a followed mixed bite. Tap a numbered example for the molecular reaction. The samples represent the share of the remaining stomach protein in shorter chains. We cannot assign a chain to a particular crumb. One successful cut is a separate replay.

### 29 December · Watch breakup on the meal clock at the selected site · [PR 933](https://github.com/vulbsti/BioSim/pull/933)

The two-hour scrubber made the short transition from one bite to many pieces easy to miss. Watch breakup takes the followed bite through just its separation interval. It holds the local wave still and stops at the first Apart frame. Seek or change selection to interrupt. Only the motion between recorded samples is interpolated.

### 29 December · Recognise a torn mouthful when opening its close-up · [PR 932](https://github.com/vulbsti/BioSim/pull/932)

The closer study used a different axis for separating the pieces. It also lit them from a fixed position along the outlet, which washed out the early frames. Keep the arrangement and view direction of the lens, move the light with the followed bite and shade contact with the local liquid and other pieces. The two fitted surfaces can still differ in height and scale.

### 29 December · Explain the percentage beside a moving membrane · [PR 931](https://github.com/vulbsti/BioSim/pull/931)

The membrane step had replaced the value being compared. Visitors saw a percentage below “Membranes join” without knowing what it measured. Keep the live step and identify the muscle response alongside the percentage in the sensitivity comparison. Preserve selection, the local phase on entry and the change to grams at storage.

### 29 December · Keep food and water within the stomach folds and watch the surface respond · [PR 930](https://github.com/vulbsti/BioSim/pull/930)

Selecting Contents exposed the hidden extension of the pool through the back wall. In the cavity the lining now darkens and masks that extension, including food behind the wall. Clear caps sit on the final deformed triangles, with separate air below, warm oil and suspended food. Fine changes of light follow the same wave as the surface. The tint, air and light are illustrative. Only the amount comes from the prepared example.

### 29 December · Open the stomach without a jump and look from the selected surface · [PR 929](https://github.com/vulbsti/BioSim/pull/929)

Opening a stomach from its outer surface moved the slider into a different rail as soon as the pointer moved. The wall slider keeps the same footprint for the entire drag, including when space is tight. Selecting a lining or the contents now offers a direct view by that surface. The same cut, contraction, meal time and selected structure await on return.

### 29 December · Select bones and vessels in place and reach a working joint or blood route · [PR 928](https://github.com/vulbsti/BioSim/pull/928)

The map adds all 320 skeletal and 1,065 vascular entries in the current atlas. A tap in the 3D body, map shape, name or search result selects the same structure. Other layers recede. The lens and the held walking pose follow the same geometry. Supported bones lead to the elbow or right knee. In Exercise, the named leg circuit connects the selected vessel to the pump, lung, pelvic junction or a tissue example. Returning restores the original vessel even after switching sides of the circuit. The map simplifies surfaces and preserves overlap in a single reference pose. Values for the whole circulation or tissue do not measure a named vessel.

### 29 December · Find an individual muscle in place across all four experiments · [PR 927](https://github.com/vulbsti/BioSim/pull/927)

Locate uses projections of all 461 selectable muscle entries. Each outline belongs to the same mesh as the three-dimensional selection. Search by common or atlas names, turn the figure, or filter by area. A selection keeps the current framing and the meal or water balance visible. The magnifier avoids the selected arm on a narrow screen. Eight camera bounds now exclude unused vertices or tiny remote fragments without changing the rendered or pickable triangles.

### 29 December · Choose an organ on an enlarged atlas projection · [PR 926](https://github.com/vulbsti/BioSim/pull/926)

The picker starts around the selected organ. Tap an area, then a contour or its row. Search widens beyond the current area. Find the same map in the anatomy menu and in Where in the body. The locator keeps the experiment and selects in place. Also restored the view up through the mitral valve when visiting through This experiment after a throat inspection. The newly selected leaflets had changed the address, leaving the viewer outside the chamber.

### 29 December · Overlap the first exercise and anatomy load while keeping detailed meshes · [PR 925](https://github.com/vulbsti/BioSim/pull/925)

The initial body request starts while the experiment is being calculated. Assembly yields between batches so controls can respond. Merging now fills sized index buffers. Subdivision registers each edge once. Both changes keep the original surfaces and picking ranges. The first draw and the live magnifiers can still stall on a cold renderer.

### 29 December · Keep the same binding site across the liver vessel and membrane views · [PR 924](https://github.com/vulbsti/BioSim/pull/924)

The blood route now opens a close inspection of a molecule crossing from plasma through a window in the liver lining. The two receptor halves and four occupied sites match between views at binding. At the end, a whole-liver interval reading accompanies the next step toward the right heart. The captured example stays inside the cell. The circulating pool supplies the next stop.

### 29 December · Follow an insulin release from the selected islet to the liver · [PR 923](https://github.com/vulbsti/BioSim/pull/923)

One channel now frames the central vessel consistently from a pancreas section or a saved islet. A successful release offers Follow to liver once insulin has entered blood. The held sac has no handoff. The blood route retains the source cell and phase in the share link. For a named islet it shows that region’s vein. This joins illustrative scenes at one meal minute.

### 29 December · Keep the same patch of liver in view as the meal enters storage · [PR 922](https://github.com/vulbsti/BioSim/pull/922)

See granules enlarges a pair of deposit sites inside the selected liver cell. Rough clusters grow with meal storage. Compare both keeps the same sites and camera across sensitivity settings. Tapping a violet cluster now reads glycogen from other sources, computed as total minus the meal portion. A waiting sample holds its place at minute zero and the desktop explanation leaves the branch button clear.

### 29 December · Keep the meal visible from the open liver to a cell · [PR 921](https://github.com/vulbsti/BioSim/pull/921)

From the liver wall, select a blood supply or the vein carrying blood away. The next scale now opens on the matching structure and carries the glucose signal into the lobule and channel. The labels refer to whole-liver samples. The crossing illustrates the direction of total glucose exchange. A duct keeps its own path. On short landscape screens, the lobule, islet and waiting channel now leave room for the clock and the tissue.

### 29 December · Keep the wall under the pointer when the first tissue appears · [PR 920](https://github.com/vulbsti/BioSim/pull/920)

The liver and pancreas wall controls now use the same layout for the surface and the open section. The branch and duct buttons are usable across the width of the stage. On phones turned sideways the slider stays fixed while the choices change above it.

### 29 December · Hold the heart still when you turn a phone or leave a valve · [PR 919](https://github.com/vulbsti/BioSim/pull/919)

The chamber cut, wall and beat controls now fit side by side on short landscape screens, from either a saved cut or a live visit. Restoring panels puts the experiment below the picture. The first camera fit now releases the runner’s last stride before measuring organs. The return to the section keeps the same angle, distance and target.

### 29 December · Find the capillary and the working valve by asking a question · [PR 918](https://github.com/vulbsti/BioSim/pull/918)

Explore now leads from a question about insulin delivery to its passage out of blood and from a question about valve opening to pressure readings inside a beating heart. A single result shows a larger view. When a scene needs a different experiment, the visitor can preview the matching example without losing the search or switching the active body.

### 29 December · Compare pressures where each valve moves · [PR 917](https://github.com/vulbsti/BioSim/pull/917)

Inside a selected heart valve, a pair of pressure readings shares one scale and the same beat sample as the valve state. The two readings keep their order as you turn to the other side. The valve name opens a short explanation in place of the meters. The pressure difference and the interval flow remain on the beat control.

### 29 December · Expose the moving roots of both arteries in the heart cut · [PR 916](https://github.com/vulbsti/BioSim/pull/916)

The regular section now uses the lining from each chamber at the outlet. The cuts near the two valves preserve the tips that meet when the cusps close. The original vessel ends no longer cap those openings. A label identifies each valve and its destination before selection and tracks the open state. This adjustment preserves the deep cut, arch and the separate Pulse viewer.

### 29 December · Follow insulin from blood to the surface of a muscle fibre · [PR 915](https://github.com/vulbsti/BioSim/pull/915)

The arterial stop now shows the capillary, vessel lining, tissue fluid and muscle membrane in one cut. A featured insulin molecule slips behind the lining and emerges on the other side while red cells flow past. The precise crossing is unresolved. Inspect five parts in place, open binding and return to the same position. The meal experiment changes the number of background insulin molecules.

### 29 December · Keep the insulin captions beside the samples on short screens · [PR 914](https://github.com/vulbsti/BioSim/pull/914)

The expanded landscape route reserves one row for the two circles and their captions. Controls sit below them. Both illustrations stay at the same scale when one side is selected and when the organs change.

### 29 December · Connect muscle insulin binding to glucose uptake · [PR 913](https://github.com/vulbsti/BioSim/pull/913)

The insulin route holds two views on the same muscle membrane. Insulin stays on the outside at the left. The sac, carriers and entering sugar are visible at the right. Selecting either group pauses without moving the camera. Each caption enters the relevant close-up at the held phase. The ordinary sensitivity comparison keeps the pancreas. A short landscape layout now keeps camera buttons clear of the route arrows.

### 29 December · Show the passage from tissue fluid to moving blood · [PR 912](https://github.com/vulbsti/BioSim/pull/912)

Glucose, an amino acid or water crosses a fixed opening in the wall of the red capillary. The rim and centre are selectable. The near wall now covers the sample once it enters the bloodstream. Side branches meet the vessel wall and the red cells have a clearer double indentation. Sizes are enlarged, and only one possible path through the lining is illustrated.

### 29 December · Pass a fat package between the cells of the lymph vessel · [PR 911](https://github.com/vulbsti/BioSim/pull/911)

Two overlapping edges move apart while their ends stay attached. Pick either edge to keep the package visible as surrounding tissue fades. The package is visible through the near wall once it has passed inside. This illustrates one possible entry route, with an enlarged opening and sample.

### 29 December · Connect the gland to the current above it · [PR 910](https://github.com/vulbsti/BioSim/pull/910)

The new magnifier follows a moving sample above the lining and away from the pit mouth. Enter the current where it was, then return to the same secretion, cut and meal minute. A drink can show the travelling microbe without a food fragment. An empty stomach offers no magnified sample here.

### 29 December · Keep the selected protein beside the molecular replay · [PR 909](https://github.com/vulbsti/BioSim/pull/909)

One successful cut can now be watched beside the same ten portions shown above the gland. The chosen portion stays outlined and the pH 4 experiment includes both results. The portion states follow the meal clock even when the molecular view is rewound. The tablet layout leaves room for all five selectable parts.

### 29 December · Follow secretion into liquid above the stomach lining · [PR 908](https://github.com/vulbsti/BioSim/pull/908)

A moving layer now surrounds the food. It distinguishes a meal, water and the coating left without either. Tap Juice to follow both branches through the pit or select a protein through the layer. Teal pepsin silhouettes use the same human structure as One protein cut. The pit window clears the food and the pH comparison keeps the camera and controls still.

### 29 December · Show where gastric juice enters during the ride · [PR 907](https://github.com/vulbsti/BioSim/pull/907)

The downward view turns toward a visible pit before reaching the meal. A small in-place target stays on that opening as the fold moves. Selecting it reveals the matching gland and local secretion without a jump. Shorter phones keep the opening in frame and leave the explanation on the information button. Hiding controls, turning away and descending to the pool remove the cue.

### 29 December · Keep the meal sample visible through in-place inspection · [PR 906](https://github.com/vulbsti/BioSim/pull/906)

Selecting a structure on the open villus keeps the traced material readable, with an outline of its cell for orientation. The part card explains the anatomy. The replay names the stage even while a part stays selected. The old test tapped a gap next to the new carrier. The check now touches the actual bristles, both carriers, the cell, nucleus and exit rim, then probes the time control and recovery by link.

### 29 December · Keep the two working tissue windows in reach as the phone turns · [PR 905](https://github.com/vulbsti/BioSim/pull/905)

The landscape layout now places live tissue controls and previews at the same edges of the canvas during a resize. The old muscle control could sit 88 px below the phone until a new frame arrived. The narrowest layout has room for Pick a part beside the meal comparison. The browser test checks both windows directly after turning.

### 29 December · See what crosses at the lung on the meal route · [PR 904](https://github.com/vulbsti/BioSim/pull/904)

A tenth stop on the meal blood map puts a lung capillary between the pulmonary and mitral valve windows. The local replay uses the shared blood cell, lung oxygen profile, plasma symbols and pulmonary meal concentration. Oxygen enters from above as a portion of the meal passes by. Returning restores the nutrient, route and meal time. The browser check distinguishes the four tissue windows from the heart window and verifies which muscle sample replaces it.

### 29 December · Stay oriented between a cell and the body · [PR 903](https://github.com/vulbsti/BioSim/pull/903)

The magnified blood view follows carbon dioxide and bicarbonate as well as oxygen. A small map uses the same four atlas paths and clock as the body, including the return from thigh to lung. Choose a carbon group, enter the red cell at either side of the exchange and return to the same sample. Narrow screens keep the scene in place when the formula changes.

### 29 December · Travel with the cell from lung to working muscle · [PR 902](https://github.com/vulbsti/BioSim/pull/902)

Ride cell opens the magnified blood sample directly from the body. Follow the rim as it folds, or select the oxygen, wall or neighbouring cells in place. Oxygen symbols cross a layered cut. A continuous curved lining replaces overlapping ovals. The route, selected part and oxygen reading survive a visit into an organ, including from a shared link. The CO₂ replay starts on the two central muscle mitochondria across screen widths.

### 29 December · Carry a folding red cell through both exchange beds · [PR 901](https://github.com/vulbsti/BioSim/pull/901)

The oxygen lens now follows a red disc that turns and bends at the exchanging wall. The same shape keys drive the enlarged capillary. Oxygen markers move with the rim. A geometry test checks every vertex against the moving boundary. The blood input browser check now chooses Ferritin alone inside the open dialog.

### 29 December · Show where this same air space would be with the tube open · [PR 900](https://github.com/vulbsti/BioSim/pull/900)

The narrowed comparison draws the open reference from the same section of the moving wall. It traces the outside of the group, then just the air space you select. It clears when both match or you inspect the blood. A small-screen fix keeps the dividing line between the two samples.

### 29 December · Hold the narrowing all the way to the air sac · [PR 899](https://github.com/vulbsti/BioSim/pull/899)

Entering the duct or sac from a named airway was dropping a local 40% narrowing back to zero. Deeper views now recover the named tree through each enclosing view. The current bronchus takes precedence when it differs from the return path. Compare sacs opens the corresponding pair directly from a narrowed example. Changing diameter or copying a link at the sac keeps the setting with that branch.

### 29 December · Keep the air sacs and the next fork visible from the chest · [PR 898](https://github.com/vulbsti/BioSim/pull/898)

The small window holds its scale as the airway narrows and the sacs change size. It names the local motion beside the whole breath. The section now continues through both smaller branches instead of closing each duct with a cap. Currents divide again and reverse along the same routes. The anatomy and local comparison remain illustrative.

### 29 December · Keep the whole heart visible on a red cell ride · [PR 897](https://github.com/vulbsti/BioSim/pull/897)

A second moving cut through the same heart shows the cell’s projected position. Shortening, valve movement and the outlet lining use the same heartbeat as the ride. Tap the map to hold the sample in the full tracing view, then return at the same flow and position. The ordinary section and local step-off remain available. The locator disappears with Hide controls.

### 29 December · Show uptake and the valve at the same meal minute · [PR 896](https://github.com/vulbsti/BioSim/pull/896)

Track fat starts local tissue motion while holding the meal minute. The active route now shows the intestinal villus and the valve at the vein in the body. Tapping either window pauses and highlights that tissue. A closer visit returns to the selected intestinal branch, each sample retaining its own position. Throughput refers to the whole organ. The two replays are separate examples.

### 29 December · Make three routes visible from the first meal · [PR 895](https://github.com/vulbsti/BioSim/pull/895)

Keep First bite next to a direct route for the selected nutrient. Glucose and amino acids open the blood map. Fat opens the lymph duct with the intestinal branches in context. Back to meal restores the same minute and nutrient from the live route. The label Digestion still changes the framing in the separate anatomy controls. The Explore catalogue now includes the missing LAT1 exchange.

### 29 December · Keep both faces of the cell in sight as a nutrient crosses · [PR 894](https://github.com/vulbsti/BioSim/pull/894)

A fixed section in the villus replay keeps the same cell in view even when the nutrient travels downstream. The crossing uses the same SGLT1 and GLUT2 shapes as the selected intestinal fold, with distinct stops for entry and exit. Glucose uses a smaller marker in this view. The other materials have separate routes and do not show the glucose carriers. A saved visit through the brush can return to the fixed frame.

### 29 December · See where a nutrient joins the portal blood · [PR 893](https://github.com/vulbsti/BioSim/pull/893)

The first stop offers an absorbing villus when the chosen nutrient is crossing. Its window and action open on the same phase. The receiving vessel leads toward the liver. The blood clock now follows the parent history of a saved view through the glucose carrier as well as direct visits to the gut, heart and muscle.

### 29 December · Watch a muscle cell trade two amino acids · [PR 892](https://github.com/vulbsti/BioSim/pull/892)

The muscle stop on the amino acid map and the wider fibre open a single LAT1 exchange. A cut through the membrane exposes a pocket that takes one amino acid in and carries another out. Three human backbone structures guide the carrier shape. Cargo identities, paths and timing are illustrative. Neither the example nor the local replay changes the meal totals.

### 29 December · Follow glucose into the same muscle site from the blood route · [PR 891](https://github.com/vulbsti/BioSim/pull/891)

The last arterial and muscle stretches reveal one additional carrier and its cargo. A local cut follows the numbered ring through the membrane. A change of sensitivity keeps the original site. When no illustrated delivery is supported, the window disappears. Entering, sharing and leaving the section retain the originating stop.

### 29 December · Step between the nine nutrient stops without losing the meal clock · [PR 890](https://github.com/vulbsti/BioSim/pull/890)

Each arrow holds one representative moment in the next or previous named stretch of the route. The same control works for amino acids. A sideways phone now has both sliders in reach, with the organ actions moved off the muscle label at narrow widths.

### 29 December · Open both faces of the absorptive cell on the selected villus · [PR 889](https://github.com/vulbsti/BioSim/pull/889)

The glucose path now meets the SGLT1 ribbon at the brush and the cut GLUT2 surface at the tissue side. A folded section joins this cell to the surrounding lining. The enlarged ring contracts to fit the column. Additional replay stops isolate each face. The whole intestine rate remains separate. The chamber browser check now distinguishes all 12 stationary views and opens its saved valve by name.

### 29 December · Keep free glucose recognizable at the gut, liver and muscle · [PR 888](https://github.com/vulbsti/BioSim/pull/888)

One ligand geometry now serves the free glucose samples. A tap through the central opening can identify the ring. On the way from a liver pore to the carrier the camera moves closer as the molecule gets smaller. Violet still distinguishes net release. Stored sugar and the distant pool keep their own forms.

### 29 December · Enter a liver channel as the blood map reaches the liver · [PR 887](https://github.com/vulbsti/BioSim/pull/887)

A window follows the local sample through the wall. The glucose example uses the sign of whole-liver exchange. Violet marks net release. The amino acid example ends beside the cell. The body map retains the minute and stop while you explore the enlarged view or save a link. Split the last group of browser checks to keep TypeScript within its normal stack.

### 29 December · Keep the selected villus and the way home through a trip to the liver · [PR 886](https://github.com/vulbsti/BioSim/pull/886)

Show the lining and return controls together on a narrow screen. Follow uptake opens on the moving sample. Direct inspection of the exposed liquid keeps the wider camera. Remember the original body selection through the portal and lymph routes. A visit to the liver previously discarded it and more than doubled the apparent magnification on return to a small phone.

### 29 December · Look back from a heart valve at the returning veins · [PR 885](https://github.com/vulbsti/BioSim/pull/885)

Place the currents through all six venous openings. Turn in the same atrium and select an opening or its moving blood. Show the rates for the whole chamber. Approach one vein deliberately and return to the held view. The test for the air-sac wall now stops inside its moving boundaries.

### 28 December · See the cords join the folded edges of the heart valves · [PR 884](https://github.com/vulbsti/BioSim/pull/884)

Shape the rough edge of each mitral and tricuspid flap with two moving faces. Form three scallops on the posterior mitral leaflet, pleats around the closure line and wider cord endings at their actual attachment points. Keep the free edges together at closure. Retain the same pressure, flow and picking controls.

### 28 December · Look through the membrane at a chosen sugar · [PR 883](https://github.com/vulbsti/BioSim/pull/883)

Move the cut back to the actual carrier during a crossing. Show the ring of glucose from ideal chemical coordinates and paired lipid tails at the cut. Keep the membrane intact where a carrier did not arrive. Use the same section in both comparison views. Restore all layers on return.

### 28 December · Keep one glucose in sight between the thigh and its membrane · [PR 882](https://github.com/vulbsti/BioSim/pull/882)

Use the same glucose in the body lens, both sensitivity examples and the magnified tissue. Follow the vesicle up, then frame the carrier site. Select the ring in place and enter separately. Preserve the chosen ring across the comparison and its shared link. Report what happens to the marked sugar separately from transfer elsewhere. Hide the cue before the meal arrives.

### 28 December · Show one sugar crossing or staying outside in the two muscle samples · [PR 881](https://github.com/vulbsti/BioSim/pull/881)

Use larger matched sections side by side on wide stages. Keep each pancreas beside its muscle on phones. Track one glucose at its actual position inside each specimen. Follow a site with a different outcome when one is available. Let visitors select the ring in place, follow it through a transporter and return. Omit the marker if the meal has not reached both samples.

### 28 December · Keep the opening seam in view from the first turn to two separate pieces · [PR 880](https://github.com/vulbsti/BioSim/pull/880)

Anchor Food edge to a real piece in view and withhold the action until the film reaches it. In the current, frame both halves using their changing separation. Leave the moving liquid visible. Let chips drift off the freshly exposed faces as the shadow in the gap clears. Reserve space for the actions on small screens so a tap does not resize the sample.

### 28 December · Carry a food edge from the pool into the moving contents · [PR 879](https://github.com/vulbsti/BioSim/pull/879)

Let the spreading liquid touch a representative meal fragment. Move that fragment, the reflections around it and the chips at the seam together. Carry the same two pieces and tear position into the close view. Preserve the pit, the release phase and the experiment clock on return. Water and empty examples have no solid to follow.

### 28 December · Show the changing shape and reflections of liquid on a gastric fold · [PR 878](https://github.com/vulbsti/BioSim/pull/878)

Shape a thicker advancing head, a narrow uneven trail and smaller swells along the stream on the actual moving lining. Replace two constant bright edges with highlights that respond to surface normals and viewing direction. Keep the distant view readable. Update the lung pointer test to distinguish a tap on the capillary wall from one on a cell now folded beneath it.

### 28 December · Enter a gastric release from above the pool · [PR 877](https://github.com/vulbsti/BioSim/pull/877)

Bring a releasing pit within reach when the food fills the view. Use the same ten sites and organ wave to catch a starting release, then ride to the pool. Allow entry to the same gland and return to the original view. Direct picks of specific pits still hold their current phase. Document the unresolved first-switch delay.

### 28 December · Switch the active tab with the experiment on screen · [PR 876](https://github.com/vulbsti/BioSim/pull/876)

Stop the inherited color fade from showing the previous experiment under a new body during a slow frame. Separate pointer hover from selection and check the first style update during a switch that overtakes another request.

### 28 December · Reach exposed stomach folds through the liver on the body · [PR 875](https://github.com/vulbsti/BioSim/pull/875)

In Meal, cut a window through the liver with the outline of the stomach. Use the same projected surface when picking from the body. Leave intact views, liver focus, storage and overlapping tissues outside the opening alone.

### 28 December · Fit the visible skin around the ears and shoulders · [PR 874](https://github.com/vulbsti/BioSim/pull/874)

Fit the portrait coat around the pinnae and neck before posing it. Use the same offsets for rendering, the front surface and the pointer. Follow the shoulders with the fade into the working body, leave the central airway open and bring the outer face surfaces into the same lighting. Keep the original mesh positions for anatomy studies.

### 28 December · Make the moving foreground govern which vessel can be picked · [PR 873](https://github.com/vulbsti/BioSim/pull/873)

Use a local depth allowance for the paired flow overlay and the same limit for taps through the moving muscle and bones. Keep an explicitly chosen route visible throughout. Reuse the paused-image check for the ureter replay. Check the changed view as well as its return, allowing at most a few rounded color channels.

### 28 December · Restore support underneath the moving muscles · [PR 872](https://github.com/vulbsti/BioSim/pull/872)

Reveal the articulated limb bones beneath the muscles on the Exercise overview. Give skin over the hands and feet enough opacity to hold their shape through a stride. Leave the trunk open over the working organs. Release the skeleton’s depth when another part is chosen. Identify the bones by complete mesh ranges so the iliotibial tract cannot hide a rectangular strip of thigh during swing.

### 28 December · Keep the same blood sample while opening the protein inside its red cell · [PR 871](https://github.com/vulbsti/BioSim/pull/871)

Use the passing sample’s oxygen content and the model’s oxygen binding curve at molecular scale. Show total oxygen, saturation and occupied sites together. Compare both ends without moving the camera or dropping the chosen site. Restore the original route when sharing from a protein.

### 28 December · See the cell bend through the capillary and separate the passing sample from the outlet · [PR 870](https://github.com/vulbsti/BioSim/pull/870)

Share the muscle red cell’s four deformation shapes with the lung. Keep the wall legible as a cell folds along the vessel axis. Anchor the oxygen key on the turning membrane. Label local and outlet readings separately. Show the value and unit of a single series with the expanded desktop chart.

### 28 December · Choose a moving airway opening in place · [PR 869](https://github.com/vulbsti/BioSim/pull/869)

Keep both choices attached to their openings through the breath. Delay travelling until the visitor asks to enter. Clear the muscle layer from the view ahead and keep the lower mouth and tissue controls reachable on smaller screens.

### 28 December · Show the local breath reaching the two outlets while travelling inside · [PR 868](https://github.com/vulbsti/BioSim/pull/868)

Share the soft current display with the upstream bronchus. Split it at the smaller airway, narrow it with the lining and time it to regional filling. Let touches pass through to both outlets. Match the readout and the open reference at the turn.

### 28 December · Keep the selected bronchus visible through the chest · [PR 867](https://github.com/vulbsti/BioSim/pull/867)

Protect the exact silhouette of a selected airway from the translucent layers drawn over it. Show the lit upstream walls through the lobe as the same breath travels in either direction. Keep the original anatomy, depth, camera and hit targets.

### 28 December · Connect food and water to the actual brush border in a cut villus · [PR 866](https://github.com/vulbsti/BioSim/pull/866)

Wrap a section of moving liquid over the brush on the same meridian as the suspended fragments. Use the intestinal inventory, source and local replay time. A separate faint film persists without a meal. The liquid can be selected without blocking the cell, brush or sample.

### 28 December · Keep the cell still as a sample crosses into blood or lymph · [PR 865](https://github.com/vulbsti/BioSim/pull/865)

Hold the open brush, nucleus and exit in view through the transfer. Ease after the sample down its receiving vessel. Match the selected caption to its replay stage and hide the slider when there is no uptake.

### 28 December · Let the observer study contact before following absorption · [PR 864](https://github.com/vulbsti/BioSim/pull/864)

Derive a short replay from the moving crest at the seated row. Slow the approach near local filling. The fine slider, whole trip and contact line read the same clock. The local replay holds the experiment and cannot force fluid onto a dry tip.

### 28 December · Make the two sides of the renal loop easier to pick · [PR 863](https://github.com/vulbsti/BioSim/pull/863)

Keep direct picks first. Sample the near edge of the tube or vessel after a miss, with a smaller margin than at the neck so that the empty middle of the loop stays clear. Correct the walkthrough for the new camera centre and height after extending the collecting duct.

### 28 December · Follow the liquid at cell scale beside the bend · [PR 862](https://github.com/vulbsti/BioSim/pull/862)

Replace the broad triangles near the close camera with a continuously joined surface. Curve the liquid at the tip and carry streaks, flecks and small crests down the channel. The tip reads its wet edge from the new geometry. Rejoining the flow restores the wide surface.

### 28 December · Meet a villus from the passing meal · [PR 861](https://github.com/vulbsti/BioSim/pull/861)

Mark an exposed tip touching this wave after testing what the camera can actually see. Select it without changing the pose or the food position. Keep its glass accessible with the description open, then let the observer choose how close to get. Rewinding towards the ducts removes the marker.

### 28 December · Keep the chewed surfaces together through the squeeze and release · [PR 860](https://github.com/vulbsti/BioSim/pull/860)

Carry each visible fragment and its grain on the moving sections of the esophagus. Release the deformed surfaces onto their own stomach positions at the inlet. Only one copy is visible at a time. Preserve the bite's arrival order across a new swallow, a selected piece or a reverse seek. Water retains its liquid surface.

### 28 December · Follow one swallow into the filling stomach with a second camera · [PR 859](https://github.com/vulbsti/BioSim/pull/859)

Use the same wall and moving contents at both scales. Centre the enlargement on the descending material and then tilt down to the rising surface. Keep the pool steady for the remaining arrivals. Touch a piece in the window to select that same numbered bite on the body. Allow pause, return and rewind without changing the amount entered.

### 28 December · Compare muscle oxygen per litre and per ten seconds on the same trip · [PR 858](https://github.com/vulbsti/BioSim/pull/858)

Read both workloads over identical ten-second intervals. Compare blood passing through, oxygen arriving, used and leaving and the change held in muscle blood. Let the observer pause at a site and change the body instant without losing it. Match the per-litre difference to the visible rounded readings.

### 28 December · See the receiving folds respond to oxygen and compare muscle blood flow on the body · [PR 857](https://github.com/vulbsti/BioSim/pull/857)

Show both blood supply and use on the exercise opening. The warmth of the inner folds changes with estimated oxygen use across muscles. A short sweep reaches a particular set of folds at transfer and reverses on a scrub. Keep local and aggregate quantities distinct. Stack the paired readings beside the air sac and on short landscape screens.

### 28 December · Trace a pyramid through the two collecting cups and the renal pelvis · [PR 856](https://github.com/vulbsti/BioSim/pull/856)

Carry the selected side, pyramid, enlarged crossing and body time into the reference kidney. Give a single crest an arrival time along the actual connected walls of each branch. Inspect each part without changing the camera. A visit to the ureter starts at a representative inlet wave and restores the held route on return. Label a representative pyramid when the start supplied none.

### 28 December · Watch urine leave a duct and enter the small cup · [PR 855](https://github.com/vulbsti/BioSim/pull/855)

Continue the marked stream from the last ring of cells into a shaped minor calyx. Open the tip and the cup together. Either surface can be picked in place. Add a seven second replay of the crossing with a separate slider and a return at the same point in the whole path. Mark the enlargement and keep the rate attached to both kidneys.

### 28 December · Hold a water channel across the nephron, duct and cell · [PR 854](https://github.com/vulbsti/BioSim/pull/854)

Join the final blue coil to the open collecting duct. Show the changing lining, the gold current and water reaching blood through the wall. Attach the channel sites to the cells and keep the picked one visible as the signal falls. Open the same site in the enlarged lining. Compare a stored channel with an available one, including the pore and the way back.

### 28 December · Follow a pulse into the stored liquid · [PR 853](https://github.com/vulbsti/BioSim/pull/853)

Show the pulse moving away from the opening and mixing while the slit closes. Keep the ureter behind a softer transition into the wall. Change what a tap selects when the incoming liquid separates. Share the same pulse on the body, inside the bladder and at the end of the ureter ride. Keep replay time separate from urine production.

### 28 December · Keep tissue windows live when you return · [PR 852](https://github.com/vulbsti/BioSim/pull/852)

Remember the ready tissue pair on this body. Give the second window time to prepare while the first is compiling. Hold the third Exercise view until the pair is ready. Teach the saved Water walkthrough to step back to the amounts in the drink from kidney rates.

### 28 December · Connect breakdown of one group to sorting at the stomach outlet · [PR 851](https://github.com/vulbsti/BioSim/pull/851)

Keep the start of digestion reachable on a narrow phone. Offer a direct trip from the selected bite to outlet sorting while the meal is leaving. Compare an example flake and larger fragment. Their origin within the meal is unknown. Return to the chosen group at the same meal time with the squeeze you just saw.

### 28 December · Keep one bite in view across the landing and the inner surface · [PR 850](https://github.com/vulbsti/BioSim/pull/850)

Tap a group of pieces or choose its arrival number. The neighbours fade, and the same group stays in focus as it settles. The interior and body now exchange the selection. The amount shown in the filling study uses the share received so far. Rewinding clears unavailable groups. The visible lining catches taps before deeper organs.

### 28 December · Keep the landing in view when you turn the phone or share a close-up · [PR 849](https://github.com/vulbsti/BioSim/pull/849)

A close view from another screen could point below the stomach. Preserve the point on the anatomy separately from the space left by the replay controls. Give the landing its own deliberate camera. Return to the held overview when present, or fit the normal overview after reopening a saved close-up.

### 28 December · See each landing through the rising contents · [PR 848](https://github.com/vulbsti/BioSim/pull/848)

The pool now hugs the visible folds and follows the surface as it rises. A disturbance spreads away from each landing. Use the actual positions of the coarse fragments to change what shows through the liquid from different angles. The pool and the bites now share the first landing and clear together on rewind. The liquid appearance and motion are illustrative.

### 28 December · Start the meal or drink with the first swallow · [PR 847](https://github.com/vulbsti/BioSim/pull/847)

Meal and Water now offer a continuous replay before the experiment begins. The first swallow and filling share one landing, with a separate clock and no later nutrient readings. Move between the body and interior during the replay, return to the held minute or begin the experiment at zero. The twelve arrivals are illustrative.

### 28 December · Keep the displayed experiment together while the next one loads · [PR 846](https://github.com/vulbsti/BioSim/pull/846)

The runner could stay on screen under a glucose chart with a water-loss label during a switch. Wait for the matching simulation before changing the entire experiment, keep the previous display visible and let the latest choice supersede a slow request. The body stays visible alongside its samples when the new camera settles.

### 28 December · Follow a local delay from the chest into a small airway · [PR 845](https://github.com/vulbsti/BioSim/pull/845)

A named branch now offers a representative narrowing experiment. The lens and the full study share the same cutaway, folded lumen, forks and local breath. The open reference stops exactly at the turn. The local example never changes whole-lung ventilation. Shared links keep the branch, diameter and time. Short screens make room beside the tube for the experiment.

### 28 December · Show the breathing tissue around a selected airway · [PR 844](https://github.com/vulbsti/BioSim/pull/844)

The branch lens showed isolated tubes. It now keeps neighbouring bronchi, a cut surface through the lobe and attached patches at the tips, at a steady scale through a breath. Supplied bronchial surfaces in three groups now seed fine extensions too. The tips and local tissue illustrate the destination of the air. They do not count sacs or measure regional ventilation.

### 28 December · Use one breath for the body and magnified air sac · [PR 843](https://github.com/vulbsti/BioSim/pull/843)

Selecting the lung in the paired Exercise view used to put a second breath control over the muscle caption. The inhaled volume now sits beside the air sac with one slider. Branch and chest views keep their own control when the paired samples leave. Landscape captions mask connecting lines behind text.

### 28 December · Keep the ventricular blood with the muscle during inspection · [PR 842](https://github.com/vulbsti/BioSim/pull/842)

A wall or ridge selection now leaves the turning cells visible and selectable. The discs retain their volume-dependent distribution and edge reflections. At the tip a papillary muscle also keeps this context. Cell rides, focused valve views and the external section keep their own visibility rules. Tests now tap a broad face in the current geometry, check the transfer in both directions and pick a recess between cells in the right ventricle.

### 28 December · Preview the same tissue through the actual body cameras · [PR 841](https://github.com/vulbsti/BioSim/pull/841)

The gallery builder renders the sixteen round close-ups from live cameras. The stomach shows the right material, including a drink or an empty cavity. The intestinal view distinguishes the three nutrients, water and an idle surface. Each optional still is marked Preview and yields to the moving model. Cold openings no longer enlarge a small Explore card.

### 28 December · Bring the glucose crossing into the ordinary meal controls · [PR 840](https://github.com/vulbsti/BioSim/pull/840)

Opening Insulin response from the live meal now shows the membrane first unless an earlier choice identifies a blood pool or store. The control by the sample uses the same crossing clock as the tissue. It holds the meal time, and changing sensitivity holds the local step. The caption distinguishes a recruited carrier without a visible transfer. In landscape the samples use the space at both sides, with the five readings separate from the camera.

### 28 December · See muscle response and storage change on one body · [PR 839](https://github.com/vulbsti/BioSim/pull/839)

Muscle now shows the change in insulin action with broad purple bands along its fibres. Gold tracks glucose held from this meal. The pancreatic and membrane views show the vessel and arriving carriers at a larger scale. Inspection previously switched the body to a generic gold surface and tracing the other reading cleared selection. Both layers now keep the same anatomy selected, with an explanation for the chosen reading and entry into the corresponding tissue. The coloured patches illustrate one skeletal muscle compartment.

### 28 December · Revisit glucose entry from the brush on the actual fold · [PR 838](https://github.com/vulbsti/BioSim/pull/838)

Picking the brush during glucose uptake now opens the carrier from the first bend or the passage. A shared carrier view keeps the parent fold, wet surface, paused crossing and camera. The gold ring stays visible during selection. Changing sodium only affects the local example.

### 28 December · Keep the crossing in view from a wet villus into blood · [PR 837](https://github.com/vulbsti/BioSim/pull/837)

The opened villus and uptake replay now use the full scene on an immersive visit. The close camera shows the brush beside the ring on a phone. The liquid has a continuous edge around the point of entry. This is an illustrative close-up with its own scrubber.

### 28 December · Keep the same cellular surface visible beside the liquid and in the opened villus · [PR 836](https://github.com/vulbsti/BioSim/pull/836)

The projections in the first bend share the contour of the magnified specimen. The close view resolves the exposed tops of the same lining cells and goblet cells. They fade with the reveal slider. The contact label now excludes the hidden join with the fold, which previously registered a passing wave after the visible surface was clear.

### 28 December · Connect the submerged tear to a visible, selectable crossing above the liquid · [PR 835](https://github.com/vulbsti/BioSim/pull/835)

One fragment rises from the torn edge and passes the ring on the same pulse seen from the bend. The exposed tip, contact shadow and motion are shared across the two sides of the meal. A tap holds the action in place before the visitor chooses to ride. The early meal, water and no-food states have no crossing flake.

### 28 December · Carry a release down the fold and into the moving meal · [PR 834](https://github.com/vulbsti/BioSim/pull/834)

The surface shader and the small food pieces use the contact point, bend and front of the visible sheet in the stomach passage. The meal moves independently of which pit is being inspected. A drink keeps its own clear surface. The motion illustrates mixing and leaves the amount of food, acid and protein breakdown unchanged.

### 28 December · Keep the pit, bite and gland trip inside the expanded stomach · [PR 833](https://github.com/vulbsti/BioSim/pull/833)

Approaching a pit or a bite keeps the expanded view. A narrow lens adjustment keeps the eye inside the cavity in portrait. The gland preview sits above the release controls in landscape. The walkthrough checks the current cue about the returning piece of food.

### 28 December · Seat the branches of both inlet valves in their muscles · [PR 832](https://github.com/vulbsti/BioSim/pull/832)

The five illustrated sets of cords now start at separate points inside the corresponding atlas muscles. Origins darken into muscle and finer branches open onto the flap. Selected branches obscure one another at crossings. In a ventricle a small tolerance for taps on the wall behind a cord leaves direct taps on leaflets, blood and muscle intact.

### 28 December · Keep the blood visible around the cells in each heart chamber · [PR 831](https://github.com/vulbsti/BioSim/pull/831)

Near discs use a lighter version of the curved cell on the ride. Farther samples merge into the surrounding blood. Their positions also carry the moving light through the valve and around the chamber, so the crossing stops when the opening closes. The tracked cell remains distinct. The transparent fluid is an illustration.

### 28 December · Give working interiors room above the timeline when a phone turns · [PR 830](https://github.com/vulbsti/BioSim/pull/830)

The expanded camera keeps the available height in landscape, with the experiment time in its own row. The stomach, intestine, colon, bronchial path and heart share the frame. Separate sliders keep travel, pressure, breathing and airway narrowing accessible. Long rows of choices scroll sideways on small screens.

### 28 December · Keep the translucent body continuous during inspection and movement · [PR 829](https://github.com/vulbsti/BioSim/pull/829)

The skin has a near and a far surface. A depth pass on the same posed geometry now makes only the nearest surface contribute at each pixel where the skin writes depth. The anatomy underneath stays visible. Picking continues to use the original mesh.

### 28 December · Inspect named vessels in the insulin replay without moving the camera · [PR 828](https://github.com/vulbsti/BioSim/pull/828)

Choose a lit vessel by touch or pointer, or use the crosshair to find one in view. Selection holds the frame, names the vessel and explains its connection. The other walls recede. A second tap, close, scrub or restart clears it. Saved links resolve the wall against the connected route. On short landscape screens the close-ups and reading have separate space above the controls.

### 28 December · Keep the blood pathway visible as the insulin signal moves · [PR 827](https://github.com/vulbsti/BioSim/pull/827)

The moving band crosses the branched walls between pancreas, liver, heart, lungs and muscle. The source recedes during replay. Small tributaries are enlarged for visibility and both meal and insulin traces start their caval return at the mapped hepatic junction. In the overview, teal reflects the blood pool and purple reflects muscle response on separate scales.

### 28 December · Follow glucose through the transporter on a selected brush · [PR 826](https://github.com/vulbsti/BioSim/pull/826)

A brush during glucose uptake opens the SGLT1 example. The local cycle shows two sodium ions and one glucose entering a lining cell. Without sodium the ring stays on the meal side. The comparison changes this example only. Going back restores the held villus, phase and camera even through a link to the nested cycle.

### 28 December · Inspect a lining cell, its nucleus and both faces directly on a paused transfer · [PR 825](https://github.com/vulbsti/BioSim/pull/825)

The open cell has individual targets for its contents, brush, nucleus and tissue-facing exit. Touch a structure through the transparent shell or use its label. It stays clear in place as the local replay pauses and describes its role. Changing the material updates the explanation without losing the chosen part. The link preserves the part and holding time. A meal before uptake shows the ordinary lining and restores the cell selection when the transfer becomes active.

### 28 December · Open an absorptive cell in its own row and compare the two faces · [PR 824](https://github.com/vulbsti/BioSim/pull/824)

The replay opens one cell in the lining. Its neighbours remain attached above and below. The material travels beside the nucleus. The brush and the folded tissue-facing lip brighten in turn as the sample passes. The villus section shares its membrane with the cell on the moving intestinal fold. Both the membrane and the route are illustrative. At phone widths the camera is closer and the tray reserves the same space when comparing materials.

### 28 December · Follow glucose out of the lining into a gap between red cells · [PR 823](https://github.com/vulbsti/BioSim/pull/823)

Both the small window and the ride with the nutrient now look across the space between the lining and the vessel. The crossing pauses in that gap before the example enters blood. The blood and lymph paths continue out of the projection. The enlarged solute keeps its own space between the moving discs in the replay. The fat parcel approaches the separate central lacteal. The positions and timing are illustrative and do not set the whole-gut uptake rate.

### 28 December · Watch the same outlet open in the abdomen and in the magnified section · [PR 822](https://github.com/vulbsti/BioSim/pull/822)

The stomach window now links to the pylorus and frames the crossing and return in one steady view. The two fragments disturb the liquid where they sit. The atlas shows softer pieces and fewer broad flecks as the meal breaks up. The explanatory caption checks for visible outflow. The sample and body share the same amounts, wave and emptying state. The individual fragments and time within a squeeze are illustrative.

### 28 December · Restore room for anatomy and preserve selection on short upright screens · [PR 821](https://github.com/vulbsti/BioSim/pull/821)

On short phones the four experiment names fit without a second line for icons. The clock has a fixed slot for two-line actions. Choosing a kidney tubule or sweat gland used to shorten the visible body. At 320 × 560 the meal model now has 192 px of height and the two samples are 76 px across, up from 155 and 42 px.

### 28 December · Keep anatomy in place while opening an organ on a sideways phone · [PR 820](https://github.com/vulbsti/BioSim/pull/820)

The first eight organ views and six tissue views from a live experiment now put the model on the left and the local controls on the right on short landscape screens. The main clock stays below both. Opening the heart or stomach leaves the camera and viewport in place. Immersive trips retain their own controls.

### 28 December · Keep the four whole-body experiments available on a phone turned sideways · [PR 819](https://github.com/vulbsti/BioSim/pull/819)

On short landscape screens the live stage puts the two sample captions beside their tissue, keeps the clock and moves the comparison controls out of the center. Turning during startup also moves previews into their new positions while live tissue is loading. Selecting an organ keeps the camera still.

### 28 December · Put urine production and storage on the same two moments · [PR 818](https://github.com/vulbsti/BioSim/pull/818)

The filtration example marks the two model peaks of urine production. Switch between rate and amount held without moving the camera or changing the time. In the 600 mL example the lower-capacity run can briefly produce urine faster even with less stored. Smaller drinks can have a different outcome.

### 28 December · Follow the split between filtered water, return to blood and urine · [PR 817](https://github.com/vulbsti/BioSim/pull/817)

Water now links the three rates through both kidneys to the corresponding sites on a single unfolded nephron. At the loop a blue tint moves from the descending limb through the tissue into a vessel carrying red cells back up. A change of capacity keeps the same drink, time and camera. Returning from the tubule keeps the selected flow.

### 28 December · Follow one glucose at the same site in two muscle membranes · [PR 816](https://github.com/vulbsti/BioSim/pull/816)

The sensitivity example keeps the abdomen, meal and time in place. The two sections on the external oblique share one glucose site and use the existing transporter response. The replay holds the meal still. A selection can continue into the comparison with the pancreatic cells. Selecting the patch itself reveals the muscle in its original position. Digestion returns to the stomach and villus.

### 28 December · Compare oxygen content and binding sites on the whole body · [PR 815](https://github.com/vulbsti/BioSim/pull/815)

The blood example places equal-volume close-ups beside the body. Switch both to mixed venous blood. Pick a hemoglobin model in place and carry its occupied sites into the detailed volume and protein. Carry the selected sample back out. Removing the observation marks hemoglobin unknown and returns the illustrated protein count to the reference.

### 28 December · Show how the same local narrowing can matter more during exertion · [PR 814](https://github.com/vulbsti/BioSim/pull/814)

Applying a fictional artery scan on the exercise overview now shows the passage through the narrowed vessel and the muscle it feeds. The marked red cell and an open reference allow a comparison in place. Select a layer, compare both samples or change the workload. Remove the scan and both tissue windows use an explicitly labelled open reference. Named branches remain unchanged.

### 28 December · Follow activation and shortening inside a heart muscle cell · [PR 813](https://github.com/vulbsti/BioSim/pull/813)

Open How it pulls on a heart muscle cell. Watch an electrical signal reach calcium release sites, see the thin and thick filaments slide, then see calcium reuptake. Select any of twelve structures or molecules without changing the time or camera. Geometry follows the parent cell on the same side of the heart. The activation sequence is illustrative.

### 28 December · Enter a contracting cell from the muscle wall or its blood supply · [PR 812](https://github.com/vulbsti/BioSim/pull/812)

Give Muscle wall its own destination instead of the default valve seat. Open a 3D cell between two stepped joints. Select the membrane, neighbouring cells, joint, nucleus, myofibrils, mitochondria, capillary and passing red cells. Scale the contraction with the volume in the relevant ventricle. Carry the example narrowing from the coronary study while keeping cell motion fixed. Return to the same beat and selection.

### 28 December · Wrap cut muscle around both moving ventricles · [PR 811](https://github.com/vulbsti/BioSim/pull/811)

Use the actual inner and outer atlas surfaces to steer the grain and broken highlights of the cut muscle. Deform the lookup with the same ventricular squeeze and twist as the wall. Preserve the geometry, stencil, artery openings and picking. Prepare the lightweight shading volume once at the first section and reuse it through the beat.

### 28 December · See the inflow spread and keep turning as a valve closes · [PR 810](https://github.com/vulbsti/BioSim/pull/810)

Blend the narrow valve stream into the blood already inside each ventricle. Use the volume crossing each inlet over two recent intervals to carry a rolling wake past closure. Keep the slower chamber turn, tracer route and the enlarged cell seen up close. Document the imaging basis and the choices used to illustrate it.

### 28 December · Face all four chambers from the exterior, then restore the chosen angle · [PR 809](https://github.com/vulbsti/BioSim/pull/809)

The first cut looked shallow from the front. Place the explicit straight-on view beside the wall slider, including when closed. Remember the previous orbit and distance independently of wall depth, heartbeat, chamber and leaflet selection.

### 28 December · Keep the chosen cochlear location legible when the wave disappears · [PR 808](https://github.com/vulbsti/BioSim/pull/808)

Show the held frequency with the input, even when disconnected or away from the peak. Explain the loss of vibration at the selected location. Test both the held site after hair-cell inspection and the unpinned spiral, which have different readouts.

### 28 December · Keep a chosen bite visible above and below the surface · [PR 807](https://github.com/vulbsti/BioSim/pull/807)

Use the selected pieces for the in-cavity close-up, looking down on them as the surrounding stomach turns. Keep the waterline while fading other food. Raise the meal above phone controls, distinguish submerged pieces and remove the follow action when the last pieces disappear.

### 28 December · Make the route inside the stomach visible on entry · [PR 806](https://github.com/vulbsti/BioSim/pull/806)

Offer a single deliberate ride from the inlet past the lining to the meal. Put the gland beside the wall slider on this first view. Leave the movement controls visible and restore the exact location on a return trip. A tap on a structure still inspects in place.

### 28 December · Travel from either side of the airway fork to the next duct · [PR 805](https://github.com/vulbsti/BioSim/pull/805)

Make the turn a separate choice after selection. Start from the current position, follow the center of the narrowed passage and turn along the selected wall toward its own duct. Keep the shape of the duct in section and on approach. Let taps pass through airflow bands when a branch lies behind them. Keep branch progress with saved views and leave travel paused on return.

### 28 December · See through the airway fork into two ducts · [PR 804](https://github.com/vulbsti/BioSim/pull/804)

Keep the surrounding wall visible through selection. Join the parent folds to a rounded divider, carry the moving light through the lumen and show the smaller outlets from the same duct that opens at the next scale. Keep the cut ends in section view.

### 28 December · Include the cochlear section in Explore and in-place search · [PR 803](https://github.com/vulbsti/BioSim/pull/803)

Add the missing catalogue entry between the spiral and the hair cell. Provide a 500 Hz example, search terms for the fluid and lining and an entry from the current experiment. Capture its section directly from the running viewer.

### 28 December · Open working tissue directly from the selected organ · [PR 802](https://github.com/vulbsti/BioSim/pull/802)

Bring the same illustrated choices to the full stage and the controls panel. A compact disclosure on phones keeps selection separate from entering a view. Preserve the original camera and meal clock through both pancreas entries, the stomach and a look inside the heart. Keep the related-organ button clear of the wall and camera on a short phone.

### 28 December · Point to a cropped selection and explain what it is doing · [PR 801](https://github.com/vulbsti/BioSim/pull/801)

Look at the projected size of the selected anatomy. When only part of a structure is visible, show its direction and an explicit way to frame it. Dim distracting labels while keeping them selectable. The heart, lungs and brain report the current body frame across experiments. During a meal, follow the share reaching the gut. With water, follow kidney flow.

### 28 December · Open one turn of the cochlea at the same place · [PR 800](https://github.com/vulbsti/BioSim/pull/800)

Keep the selected place, tone and sound cycle through a radial cut. The fluid boundaries and the same patch of cells move with the floor. Inspect the two perilymph spaces, the endolymph duct, its roof and outer wall, the sensory organ and the nerve bundle. Switch off release or disconnect the joint and compare the consequences. Motion and cell sizes are enlarged. The fluid colours identify spaces.

### 28 December · Pick a place on the moving cochlear membrane · [PR 799](https://github.com/vulbsti/BioSim/pull/799)

Read fractional distance directly from the moving ribbon. Hold this position independently of input frequency. Show local vibration relative to the peak, keep the marker on its surface and retain the place through the sensory cell, a saved link and a change in transmission. Use fitted rows for the sound controls on phones.

### 28 December · Open a cut bone into an active surface surrounded by marrow · [PR 798](https://github.com/vulbsti/BioSim/pull/798)

Open the thigh or shin from either Muscles or Bones. The new 3D framework surrounds a single working surface. Follow the same hollow from resorption through formation to mineralization. Keep the exercise, knee bend and local tissue time independent. The generated tissue is a guided example.

### 28 December · Follow the two menisci as the knee bends · [PR 797](https://github.com/vulbsti/BioSim/pull/797)

Seat both wedges against the tibial cartilage and limit their height with the facing condyle. The lateral pad slides farther, the fronts move more than the backs and the roots stay fixed. Compare from above or slice across either side. The illustrated displacements are separate from the cuff torque calculation.

### 28 December · Expose the inside of a moving joint · [PR 796](https://github.com/vulbsti/BioSim/pull/796)

Cut through the actual thigh, shin, kneecap, fibula, cartilage, menisci and crossing ligaments. Carry the porous bone illustration and rim with each segment as it turns. The removed side stays as a faint silhouette. Taps pass through it. No force or bone density is inferred.

### 28 December · Keep the moving surface visible during villus selection · [PR 795](https://github.com/vulbsti/BioSim/pull/795)

Keep the nearest fold and its wet surface legible behind a selected projection, with the liquid hiding the submerged bank. Let the selection show which material enters blood or lymph and how fast the intestine is taking it up as a whole. Use that same rate and unit in the close view.

### 28 December · Stay with the two passengers near the mucus · [PR 794](https://github.com/vulbsti/BioSim/pull/794)

Follow pair now stays with the selected examples instead of changing the target to the upper drifter. Draw the cut up under the pair and reveal the film, buffer and cells in one continuous view. Hold camera position while picking a neighbour. Keep the underlying acid illustration separate from any claim about the microbes.

### 28 December · Let the liquid turn between the ventricular valves · [PR 793](https://github.com/vulbsti/BioSim/pull/793)

Carry highlights around the same 3D bend as the red cells using integrated filling and ejection for each ventricle. Fade the sides of the stream through the valve and keep the leaflets selectable against the deeper blood. Illustrative flow with no simulated local velocity.

### 28 December · Explain the oxygen change on the body · [PR 792](https://github.com/vulbsti/BioSim/pull/792)

Make the circuit discoverable as Follow O₂ in both exercise views. Show the relative decrease per litre across muscle beside the paired readings and put the units on each direction. Use the same blood interval for both measurements. Keep the separate oxygen use rate on the tissue sample.

### 28 December · Bring muscle oxygen transfer into the walking body · [PR 791](https://github.com/vulbsti/BioSim/pull/791)

When someone taps a muscle during Exercise, the view holds the same limb and replaces a duplicate silhouette with a live sample of a fibre. Keep its crossing time and stride separate. Follow the moving muscle with the pointer, enter at the capillary at the same instant and keep the option to enlarge the anatomy. This is an illustration of aggregate skeletal muscle exchange.

### 28 December · Pick the wall, folds or urine during the ride · [PR 790](https://github.com/vulbsti/BioSim/pull/790)

A tap on the actual cutaway or a choice in its menu now isolates the part without moving the view. Carry its explanation into the enlarged segment. Keep the wave, side and choice on return and in a link. Label the combined rate as belonging to both kidneys.

### 28 December · Let the wall open around the same moving pocket · [PR 789](https://github.com/vulbsti/BioSim/pull/789)

Fit an illustrated cutaway to the ureter on the chosen side. Keep the curve, timing and bladder attachment while opening the front, with folds ahead of the widening, a rounded fluid pocket and a narrowing behind it. Keep the opening on the trip to the bladder and back and in a saved view.

### 28 December · Keep the whole ride on one continuous tube below the renal funnel · [PR 788](https://github.com/vulbsti/BioSim/pull/788)

Start the right path below the last separate branch. The old first sample jumped sideways across two different structures, tearing the wall during the early part of a squeeze. Compute surface lighting from the slope of the wave and the moving attachment at the bladder. Orient the tiny vessels with the local bend and preserve the original resting mesh.

### 28 December · Select urine on the moving wall, then ride the same pocket to its inlet · [PR 787](https://github.com/vulbsti/BioSim/pull/787)

Test the pointer against the expanded and contracted triangles and their attachment at the bladder. Select a side in place, slide the pocket along the actual tube and carry its position and side into the close view. Restore these on return and in shared body links. Keep the named ureters in the body picker for small screens.

### 28 December · Open the first bend in Water and keep the folds visible in front of the urinary tract · [PR 786](https://github.com/vulbsti/BioSim/pull/786)

Bring the moving outlet and first bend from the stomach study into the ordinary Water view. Replace the broad horizontal fade across the intestine with soft viewing windows aligned with the two kidneys and bladder. Keep a curved section of bowel, the liquid between its folds and the separate urine pathways in the same frame. The visual windows use approximate atlas bounds. Split the longest browser test function so TypeScript can follow the same checks in order without overflowing its stack.

### 28 December · See the stomach fill in the body and move inside during an arrival · [PR 785](https://github.com/vulbsti/BioSim/pull/785)

Show each arrival in the body with the rising liquid, wet folds and individual pieces of food. Use the same twelve arrivals inside the stomach. Keep a single bite or sip available and replay either study separately from the experiment clock. Restore the same framing on return and keep the share control reachable on a 320 pixel phone.

### 28 December · Connect a visible plume of mist with the pore where it started · [PR 784](https://github.com/vulbsti/BioSim/pull/784)

Pick a moving bead, downhill trail or curl of mist on the body. Use the rendered trail segments and the actual bend of the plume to identify the source. Carry its stage and assumed fate through the patch and gland. Preserve time, camera and evaporation comparison on return. Keep the surrounding skin visible and the replay clear of the water balance.

### 28 December · Watch the food arrive while looking at the body · [PR 783](https://github.com/vulbsti/BioSim/pull/783)

Join the esophagus to the stomach in the Meal and Water views. A tap reveals one earlier bite or sip in place. Follow the squeezing wall, lower ring and actual landing in the stomach. Carry the same sample and time into the close-up and back. Keep the meal clock and totals unchanged. Reserve room for the controls before framing a shared view on narrow screens.

### 28 December · Keep the route from the heart to the brain visible on the runner · [PR 782](https://github.com/vulbsti/BioSim/pull/782)

Keep the aortic arch and the same four neck connections on the moving body, with light timed to modeled outflow. Fit the inlets between chest and skull at the held step. Selecting one keeps its source visible and fades the other three. Preserve the way back to the same spot after following the artery to the arch.

### 28 December · Trace either internal carotid or vertebral artery back to its source · [PR 781](https://github.com/vulbsti/BioSim/pull/781)

Fit the four reconstructed neck vessels to the open ends below the brain and use the same surfaces in the arch study. Show the translucent skull base, cervical vertebrae and cord behind them. Keep the selected vessel and view when crossing between scales. Keep the artery name and route accessible on narrow screens.

### 28 December · Give the teeth, tongue and palate their anatomical supports in the airway section · [PR 780](https://github.com/vulbsti/BioSim/pull/780)

Show the right arch, mandible, gums, fourteen teeth, cheek lining and mouth floor. Open the tongue at the midline. Keep the outer portions of the swallowing muscles behind a fitted lateral wall so that the two atlas sources leave a clear path for air. Select the jaw or floor in place. Give the nasal breath resting lips while preserving the bite in the flavour example. Reserve space for the controls from the first frame.

### 28 December · Carry the same breath from the nose to the chest on the whole body · [PR 779](https://github.com/vulbsti/BioSim/pull/779)

The overview now uses both sides of a mirrored nasal reference, a reconstructed throat and the voice box cartilages at the top of the windpipe. Leave the runner in place when selecting it. The detail view uses the original single passage. Keep the phase and selected airway when returning, including when starting from Branches.

### 28 December · Tell circulating insulin, muscle response and glucose storage apart · [PR 778](https://github.com/vulbsti/BioSim/pull/778)

Use the held meal time and the same camera to compare arterial insulin, response and glucose stored in muscle. Colour the fibres by the current response or storage, match the detail window and compare each measure with usual sensitivity. Keep resting muscle free of meal storage. The tint represents the model’s overall muscle response, without inferring local uptake from a person's lab data. Updated the carrier test to count the individually selectable carriers.

### 28 December · Keep the windpipe and receiving lobe visible through an airway selection · [PR 777](https://github.com/vulbsti/BioSim/pull/777)

Trace the surface of the main bronchus around the same path used inside. The attached part of the airway stays visible with the incoming or outgoing breath. Show the containing lobe in the cut face and the transparent wall. Use one shared breath, with no estimate of individual branch flow.

### 28 December · Trace the branches that feed and drain a kidney · [PR 776](https://github.com/vulbsti/BioSim/pull/776)

The blue vessel that appeared to end in midair turns behind an artery at this angle. Keep the actual connected vessels visible during selection. Use anchors on the reference anatomy to move between kidney, branch and trunk in both directions, on either side. Carry the existing activity signal through the join. Preserve the independent cut and experiment clock.

### 28 December · Find moving blood journeys from the ordinary Paths menu · [PR 775](https://github.com/vulbsti/BioSim/pull/775)

Offer a direct trip from gut to muscle at the top of Carbs and Protein. Use the same moving blood map when arriving from a liver study. Keep the guide available through valve inspection, a shared view and a visit to the receiving muscle. Fit the fibre between the controls and start with a carrier present in the usual frame. Keep an explicit selection through the comparison.

### 28 December · Carry one glucose sample down to its transporter · [PR 774](https://github.com/vulbsti/BioSim/pull/774)

Keep ten illustrated arrival sites consistent across the muscle fibre and membrane. Let someone select a transporter or its sugar in place and see the surrounding tissue fade. Show waiting glucose when an extra carrier is absent. Tie the vessel to the muscle blood sample and explain the selected ring's actual fate. Keep the blood map through a membrane bookmark and a trip to the glycogen granule.

### 28 December · See what pushes the meal on through the chest · [PR 773](https://github.com/vulbsti/BioSim/pull/773)

Reuse the four-chamber section in the blood replay. Each chest stop follows an opening in the beat solved for this frame. Gold identifies meal glucose, pink identifies amino acids and teal remains the insulin route. Show the volume changing as the ventricle fills or ejects. Opening the window holds both clocks and selects the actual valve. Return to the same nutrient, meal minute and position.

### 28 December · Take the same liver sample onto the body · [PR 772](https://github.com/vulbsti/BioSim/pull/772)

Hold the blood route at the outlet of the inspected lobule. Preserve the current meal, nutrient and minute. Carry the selected branch through a muscle visit or a shared blood map. Keep entry from the gut at the beginning of the replay and distinguish absent meal material at minute zero.

### 28 December · Read both liver supplies and the outflow on one moving section · [PR 771](https://github.com/vulbsti/BioSim/pull/771)

The incoming route used to leave six isolated bright openings on a barely visible lobule. Hold the selection at full contrast, fade its neighbours and keep the channels carrying blood visible. Use projected samples of the same meal at the portal, arterial and outlet ends. Keep tiny amounts distinct from a true zero. Give the explanation its own space alongside the close view so it cannot block the way back.

### 28 December · Stay with glucose below the cut edge of the fold · [PR 770](https://github.com/vulbsti/BioSim/pull/770)

Keep the solute in the gap between moving red cells as the capillary turns into the small draining vein. Measure replay distance along both curves to remove a jump in speed. Continue the vessel and surrounding tissue beneath the fold. Let the near lip fade without cutting off the blood or lymph channels. The view widens on descent and the ring remains selectable at the end. These paths and speeds illustrate transport at one held minute.

### 28 December · Pick the liquid beneath a faint vapor cue · [PR 769](https://github.com/vulbsti/BioSim/pull/769)

Use the hit order at the pointer. An overlapping cue yields to the visible drop immediately underneath it. Vapor remains selectable on its own. Stop at the first surface so a hidden drop cannot steal a tap. Keep the original desktop tap in the exercise and test the neighbouring vapor separately.

### 28 December · Carry the chosen meal nutrient to the lining · [PR 768](https://github.com/vulbsti/BioSim/pull/768)

Use the same material for the wet fold, the cue on the exposed lining and the local replay. Preserve the route to blood or lymph and respect explicit vessel choices. Show rates below display precision separately from a true zero. A zero for the chosen nutrient now prevents an unrelated crossing even when another nutrient is moving.

### 28 December · Stay with a red cell inside the selected artery or vein · [PR 767](https://github.com/vulbsti/BioSim/pull/767)

Place the eye behind the marked cell and close the same section around it. Preserve the actual contour and the same replay while turning, selecting the endothelium or returning to the cut. Show irregular, elongated cells along the lining. State how the viewing position affects the size of nearby cells.

### 28 December · Open a wall where the selected atlas branch can support the cut · [PR 766](https://github.com/vulbsti/BioSim/pull/766)

Sample a short stretch of a named vessel against its own mesh. Mark that location on the atlas and use the sampled contour in the cutaway. Inspect the adventitia, smooth muscle, lining and travelling cells in place. Keep the local replay independent from the oxygen circuit. Show the wall only for the 322 arteries and 221 veins where a section fits.

### 28 December · Keep a fading vein selectable where it crosses an artery · [PR 765](https://github.com/vulbsti/BioSim/pull/765)

Interpolate the same visible weight at the tap and at the rendered pixel. Pick the vein at the crossing, then the artery beyond its fading edge. Cover both sides of the transition.

### 28 December · Make the selected vessel explain the beat · [PR 764](https://github.com/vulbsti/BioSim/pull/764)

Show the wall stretching at the arch with the same pressure trace as its lining. Use separate light and rate cues for blood crossing the valve and reaching the tissues. Protect selected surfaces against layers of translucent anatomy. Show the relevant atrial volume, valve passage or combined venous return when the selection changes.

### 28 December · Carry the beating surface into the chest vessels · [PR 763](https://github.com/vulbsti/BioSim/pull/763)

Join 28 adjoining atlas segments to the heart in the chest. Keep the near ends with the moving heart and fade the far ends into surrounding anatomy. Tapping a continuation selects its vessel family in place. Leave unsupported gaps near the lung roots visible.

### 28 December · Keep selected organs clear through the body · [PR 762](https://github.com/vulbsti/BioSim/pull/762)

Reserve the visible pixels of the selected outer surface as it moves. Keep neighbouring tissue translucent around it while preserving the organ’s own depth and color. Use a small open pointer in the whole-body labels. Flow, rib and individual part views retain their cutaways.

### 28 December · Start the whole-body insulin route at the selected islet · [PR 761](https://github.com/vulbsti/BioSim/pull/761)

Use the same contact with the receiving vein for the open gland, the magnifier and the full route. A selected tail islet travels via the splenic vein. Keep upstream branches quiet and the release visible through the replay. The general route from Meal retains its previous starting point. An islet has an illustrative position and shares the whole-gland estimate.

### 28 December · Show what feeds a liver region and where the meal color goes next · [PR 760](https://github.com/vulbsti/BioSim/pull/760)

Preserve the feeding path back to its trunk on selection. Gate the wave on actual graph connectivity, keeping a detached portal section still. Grow illustrated tips from 32 connected endpoints within the packaged liver, carry the meal color out to the tissue and select fine branches with their parent. Curve and taper the small branches in both liver and lungs.

### 28 December · Keep the vessel or duct in context across a change of scale · [PR 759](https://github.com/vulbsti/BioSim/pull/759)

Group comparably named arterial, portal and bile branches in nine subdivisions. Show only the outer atlas surface in amber to prevent internal partitions obscuring flow. Carry the selected role from the section into the representative lobule, and match the readings to organ flow, downstream bile storage or the specific nutrient journey.

### 28 December · Recognize the same fork at three scales in the pancreas · [PR 758](https://github.com/vulbsti/BioSim/pull/758)

Give the cut surface a separate granular finish and contact shadows tied to exposed structures. Place collecting branches on the larger duct. The central fork is shared with the fluid replay. From that fork inspect the cells that release enzymes and come back to the same replay position. Keep the pancreatic section in place when naming islets on a phone.

### 28 December · Connect the islets to the veins that receive their release · [PR 757](https://github.com/vulbsti/BioSim/pull/757)

Give each of the 14 enlarged examples a small branching inlet and outlet. Selecting one preserves its two connected vessel walls. Carry the release color downstream from that junction along the mapped vein. The small beds are illustrated and share one gland signal. The separate whole-body journey still starts near the pancreatic head.

### 28 December · Use the whole experiment before an isolated result for questions about inputs · [PR 756](https://github.com/vulbsti/BioSim/pull/756)

Offer LDL alone before an explicit scan and ferritin before a separate hemoglobin example. Show the whole drink or matched insulin settings for a broad question. A search in This experiment never imports a different experiment.

### 28 December · Find a location or a working process in everyday words · [PR 755](https://github.com/vulbsti/BioSim/pull/755)

Keep a few familiar question patterns and guide broad searches toward the first useful scenes. Unknown qualifiers remain in the query. Put a location request first for direct selection on the same body. The active experiment, area and inside filters still determine availability.

### 28 December · Play a local water crossing at a held meal hour · [PR 754](https://github.com/vulbsti/BioSim/pull/754)

Keep the sample and camera still while the salt and water markers advance. Pause the slider on selection, manual drag, link capture or a change of sample. Keep the tissue readable after the last visible ion clears the cell.

### 28 December · Carry a water marker along the cell seam to capillary plasma · [PR 753](https://github.com/vulbsti/BioSim/pull/753)

Replace the broad crossing glow with a section through the absorbing cells. Ions move through cytoplasm around a basal nucleus. Show one water route between neighbouring cells, across the space below and along the outer edge of the same vessel that carries the red cells. The transparent wall admits selection of the water underneath. Document the uncertainty in water routes.

### 28 December · Enter the machinery inside a fold from the colon cell · [PR 752](https://github.com/vulbsti/BioSim/pull/752)

Share the same turn across two protein views. Show oxygen reduced to water at complex IV and ATP released by the motor. Stop the motor at the chosen angle when the gradient is removed. Preserve the source cell, sample and location on return. This illustration never reads a skeletal muscle demand as a colon rate.

### 28 December · Show a cut through one cell while its neighbours stay intact · [PR 751](https://github.com/vulbsti/BioSim/pull/751)

Resolve the fine brush tips and their roots, a junction below the brush, folds around the basal nucleus and the adjacent cup packed with granules. Pull back just enough for both ends of the cut to remain in frame. Document the human and rodent references and their limits.

### 28 December · Select a single plant strand on the moving contents · [PR 750](https://github.com/vulbsti/BioSim/pull/750)

Keep the picked ribbon in the actual parcel. Dim other contents. Fibre uses the same depth test to find a visible example. Hold the mixture and meal position on return. At the edge illustrates one route from plant wall to lining cell. The assay only tracks total fibre.

### 28 December · Make the wet gutter and the effect of fibre visible inside the colon · [PR 749](https://github.com/vulbsti/BioSim/pull/749)

Lay an asymmetric parcel on the fitted lumen. Its waterline ripples between the folds and the solids, becoming a thin film as water leaves the sample. Set small gas caps directly on that surface while tagged fibre is being used. Compare in place. The water balance is independent of the fibre switch. Bubbles indicate activity with illustrative sizes and locations.

### 28 December · Keep the chosen bead when entering the pore · [PR 748](https://github.com/vulbsti/BioSim/pull/748)

Use one age, threshold and growth curve for the forearm and an enlarged example gland. Show liquid welling up at the duct, evaporating or spreading downhill across surface furrows. Share a repeatable instant between patch, enlarged pore and gland. Keep the untracked view for later wetting on the skin.

### 28 December · Inspect the course of a bead and compare whole-skin cooling · [PR 747](https://github.com/vulbsti/BioSim/pull/747)

Touch any visible example to hold it and fade neighbouring drops. The short slider replays its growth and either evaporation or runoff. The comparison keeps this pore, age, camera and experiment time. Hold a bead selects one example that changes path. Each example has a stable threshold, so some take the same path in both conditions. Show absent samples explicitly when the rate falls.

### 28 December · Show water growing and running along the skin · [PR 746](https://github.com/vulbsti/BioSim/pull/746)

Fit enlarged beads, their contact shadows and curved traces of water to a textured patch of the actual skin mesh. Let a mist lift from shrinking beads and stretch the head of each running drop downhill. Keep the whole-body effect. The mist is a visual cue, and the examples are magnified.

### 28 December · Enter beside the cell marked in the heart section · [PR 745](https://github.com/vulbsti/BioSim/pull/745)

Use the actual opening, cumulative transport, chamber turn and arterial lining of the close ride in the cutaway. Mark a single enlarged disc. Keep the movement and its destination visible through the held cut. Place the action beside the model so it can be tapped while the cell moves. This is one illustrative route through the flow.

### 28 December · Read simultaneous changes in four chambers · [PR 744](https://github.com/vulbsti/BioSim/pull/744)

Keep the cut steady and face the inlets more directly. Separate the cut muscle, translucent blood and enlarged cells in motion. Pair the four volumes with their own filling or pumping stages where space permits. Selecting any chamber also shows its stage on the dial. The closed end of the cut still crops the far ends of the great vessels on wide screens.

### 28 December · Frame the selected vessel in real tissue and return to the sample · [PR 743](https://github.com/vulbsti/BioSim/pull/743)

Fit a vessel only on request. Use the surrounding bones, muscles and organs at their source positions, subdue more distant walls and light the selected surface. Keep the sample separate from this anatomy. Reopen the trip when its clock moves and restore the camera on return.

### 28 December · Inspect surrounding vessels by touch or name while keeping a blood sample held · [PR 742](https://github.com/vulbsti/BioSim/pull/742)

Give the 1,014 side walls their atlas names and in-place highlights. Show the class of vessel and adjacent walls. Only label a specific direction at individually verified contacts. A shared link and a visit through the sample keep both selections separate.

### 28 December · Keep neighboring vessels visible around the oxygen and carbon dioxide trips · [PR 741](https://github.com/vulbsti/BioSim/pull/741)

Render the surrounding atlas walls once in their original positions. Keep the sampled walls separate, reveal the heart surface and gate the moving light by the relevant inflow or ejection close to each chamber. The faint tree provides context. The route timing and moving highlights are illustrative.

### 28 December · Show the oxygen drop in the working muscle on the first exercise screen · [PR 740](https://github.com/vulbsti/BioSim/pull/740)

Put a before and after comparison on the two buttons that trace the leg vessels. Scale both bars to the larger of the paired muscle samples and keep the direction controls reachable beside the breath slider. Mark where the returning sample was taken.

### 28 December · Stay on the large stage for the oxygen circuit and visits inside it · [PR 739](https://github.com/vulbsti/BioSim/pull/739)

Keep the exercise screen open wide through One circuit, selecting a vessel and entering a tissue. The selected structure and the moving sample have separate entrances. Compare the oxygen in a litre of blood entering muscle, at the cursor and leaving muscle. Identify mixed blood at the right side of the heart.

### 28 December · Give fragments and bubbles wakes on the moving intestinal surface · [PR 738](https://github.com/vulbsti/BioSim/pull/738)

Depress and brighten the moving surface where a piece rests. Let two short ripples trail it as it drifts. Keep those highlights and the edge of a villus out of the map used to select absorption. The wakes are an illustration.

### 28 December · Lower the view to the surface of the moving meal · [PR 737](https://github.com/vulbsti/BioSim/pull/737)

Look along the liquid at a chosen distance and contraction. The eye clears the surrounding ripples and exposed lining. Keep the same waves, selection and framing through a raise, a shared view and a visit to the wet edge. Leave the control out when no pool is present.

### 28 December · Name the stage while someone scrubs the kidney replay · [PR 736](https://github.com/vulbsti/BioSim/pull/736)

Update the visible and accessible stage directly on input, including the kidney window on wide screens. Hold the track still while the name changes. Confirm the camera moves from the ascending limb to the collecting duct and back to both positions.

### 28 December · Choose an individual villus in the open intestine · [PR 735](https://github.com/vulbsti/BioSim/pull/735)

Pick the villus under the pointer, or choose a visible one with Villi. Fade the other structures in place. Open the same structure at cell scale, follow an illustrative crossing through a film and return to the same cut and wave.

### 28 December · Open the intestinal wall without shifting the folds or the meal · [PR 734](https://github.com/vulbsti/BioSim/pull/734)

Reveal a fixed circumference and the same set of villi in both views. Slice the moving liquid at its actual height. Hide fragments beyond the section without displacing those on the visible side. Update the walk to check the current stomach caption.

### 28 December · Share the moving intestinal wave between passage and cutaway · [PR 733](https://github.com/vulbsti/BioSim/pull/733)

Use one bend and continuous local clock for the cutaway and the passage. Scrub a contraction without advancing the meal. Preserve fractional seconds over a share and back from a close crossing. Keep space above the controls for the meal on a short phone.

### 28 December · Join the current in the right ventricle to the pulmonary valve · [PR 732](https://github.com/vulbsti/BioSim/pull/732)

Begin the moving blood at the same turn as the ventricular cells. Follow the fitted valve axis, then carry on into the existing arterial fork. Put the insulin cue on the moving ridges of that current. It represents a route through blood, not a measurement of local insulin.

### 28 December · Connect the live meal to a working intestinal fold · [PR 731](https://github.com/vulbsti/BioSim/pull/731)

Offer Inside gut beside Emptying for meals and drinks. Keep the body clock, selected nutrient and outside view for return. Find a wet villus in the full passage before isolating the contents. Continue from that projection with the chosen material, preserving the difference between blood and lymph. An explicit vessel choice still takes priority. Hide the crossing shortcut when there is no uptake.

### 28 December · Keep the view over the pool through the start of digestion · [PR 730](https://github.com/vulbsti/BioSim/pull/730)

Look at the last mouthful from beside the inlet. Keep the liquid, food, tilt, camera and selected portion in place as the experiment takes over. Travel is a separate choice. Back to cutaway restores the wall opening. Share either view.

### 28 December · See the tongue press behind the mouthful · [PR 729](https://github.com/vulbsti/BioSim/pull/729)

Carry tooth and gum surfaces and the appearance of the bite from chewing into the swallow. Show the ridged hard palate and the moving soft part separately from the tongue. Close the visible gap from front to back behind the passing mouthful. Join the upper throat to the mouth. Add a slower two-second rail at Mouth, preserve the instant during changes of view and allow a ride from this view.

### 28 December · Tie the cheek to the jaw and keep the bite within reach · [PR 728](https://github.com/vulbsti/BioSim/pull/728)

Fill the cut through both upper bones. Draw the folded cheek from upper to lower gum using the same attachment and inward movement as the muscle. Reveal its translucent span on selection and carry the selection between the lining and buccinator. Keep the saliva opening beside the moving bite. Distinguish crust and enamel and pass taps through the receding upper row. Reserve space for the phone controls so choosing another part keeps the view still.

### 28 December · Hold the live meal while visiting the mouth or outlet · [PR 727](https://github.com/vulbsti/BioSim/pull/727)

Give the three visits from a live meal a direct way back to the two live windows. Carry their origin through a shared link. Keep the contraction with the visitor inside the bend and restore the live body’s own moment when leaving. Fit the whole stomach between the two magnified views on short screens and arrange them diagonally on taller ones.

### 28 December · Carry the visible meal with the wall in the abdomen · [PR 726](https://github.com/vulbsti/BioSim/pull/726)

Place the twelve representative bites in the atlas volume using their distance, lane, turn, remaining size and breakup in the close view. The fine material now follows the push and return timed to the same contraction. Use a separate liquid surface for water. Keep the front cut inside the folded wall and distinguish shared movement from individual tracking.

### 28 December · Verify the visible return from the oxygen circuit · [PR 725](https://github.com/vulbsti/BioSim/pull/725)

Follow a leg vein into the oxygen circuit and back, then open the same circuit from Explore. Check the two working tissue controls on return and the full question after All controls. Hold exercise time through both transitions.

### 28 December · Look across the airway wall at the stroke that moves mucus · [PR 724](https://github.com/vulbsti/BioSim/pull/724)

Cut through the airway along the selected grain. Hold the camera at its mid-journey while the hairs reach the gel, fold back through the hydrated layer and reach again. Reuse the airway geometry along that path and the same hairs, grain and film clock. Open neighbouring folds in depth. Keep the controls clear of the fleck on phones.

### 28 December · Anchor bending cilia to the cells below the mucus film · [PR 723](https://github.com/vulbsti/BioSim/pull/723)

Match the ciliated patches to the epithelial cell centres. Use six joined sections per hair to keep its length through a tall effective stroke and low return. Shape and shade a closer view of the selected grain. Keep the same moving film, direction and independent control over the beat.

### 28 December · Make the direction of the breath visible inside a named bronchus · [PR 722](https://github.com/vulbsti/BioSim/pull/722)

Carry soft blue and amber streaks down the reconstructed passages. Use the same centreline and clearance as the camera and advance them with integrated filling. Dim the bands on the wall and taper the bright reflection at a bend. Keep every wall accessible and the air still at zero flow.

### 28 December · Keep the lung and muscle returns clear · [PR 721](https://github.com/vulbsti/BioSim/pull/721)

Show Circulation on the air-sac return when the viewer came through a pulmonary vessel. Check the actual live-mode All controls path and preserve the held sugar crossing after returning and expanding the panels. Check the fitted pulmonary vein after the shared page reaches its final portrait layout.

### 28 December · Carry living blood beyond the outlet valves · [PR 720](https://github.com/vulbsti/BioSim/pull/720)

Give the two arterial outlets a body of moving blood around the cells. Use the valve and peripheral flow integrals to carry each pattern. Clip it with the wall and fade the far limb when the section removes the bend. Share the pulmonary route between the section, ventricular view and ride. Look through the same jet in both directions from inside a chamber.

### 28 December · Connect both ventricles to their working valves in the section · [PR 719](https://github.com/vulbsti/BioSim/pull/719)

Use the actual seat of each valve for the current on the cut face. Keep flow visible through a selected chamber. Show blood turning in both atria even when the inlet shuts. Identify the working opening in the current cut and keep it selectable as the beat moves.

### 28 December · Separate the three things happening at the stomach lining · [PR 718](https://github.com/vulbsti/BioSim/pull/718)

Shape adjoining surface cells around the stored granules and their lower nuclei. Show pale mucus spreading into the gel separately from bicarbonate. Use the meal to populate the probe and keep flakes out of a drink. Match the incoming pulse across views. Keep the comparison beside the reading in expanded mode.

### 28 December · Stay with the contents at the lining · [PR 717](https://github.com/vulbsti/BioSim/pull/717)

Curve the gel into the distant fold, scatter the light through the contents and move groups of flakes past the gel. Feeding a drink or an empty stomach removes suspended food. Hold their paths while cutting the wall. On a short phone keep the replay below the scene and scroll the selected part into the strip without moving the page.

### 28 December · Follow a flake from a turning piece of food · [PR 716](https://github.com/vulbsti/BioSim/pull/716)

Root the small crumbs between paired points on the moving surfaces. Give the wet crust a porous texture, keep the torn face pale and use its color in the bend. Clear the view through the meal. Include the protein comparison in the expanded Contents note.

### 28 December · See the antral contraction reach the pylorus · [PR 715](https://github.com/vulbsti/BioSim/pull/715)

Flatten longitudinal folds towards the antrum. Shape an off-centre lip at the end of the passage. Follow the moving contours to light the edge of the liquid. Keep the same outlet timing above and below the meal. Keep the protein reading beside the selected contents on a phone when dose controls are collapsed.

### 28 December · Keep meal time in reach beside a selected bite · [PR 714](https://github.com/vulbsti/BioSim/pull/714)

On short phones the squeeze and meal clocks stay together above the description. Body layers remain available just below the note. If the user is already following a path, its stops stay at the top. Give the clock the same space before and after selecting a bite.

### 28 December · See a meal come apart and move in the liquid · [PR 713](https://github.com/vulbsti/BioSim/pull/713)

Preserve broad faces on the separating pieces. Seat suspended crumbs and oil in the moving section. The pulp follows the forward push and returning flow. As the meal ages, contrast and fragment size fall. Keep the nutrient pools, timeline and drink behavior. Update six Explore images.

### 28 December · Watch the same outlet and first bend before and after selection · [PR 712](https://github.com/vulbsti/BioSim/pull/712)

Use the moving C-shaped passage on the meal and digestive water overviews. Clip the former surface behind it and fit the end to the first jejunal contour. Keep the outlet cue tied to the local phase and suppress delivery with no outflow. A tap selects the bend in place before explicit entry.

### 28 December · Free both sides of the digestive tract for touch · [PR 711](https://github.com/vulbsti/BioSim/pull/711)

Use the room beside the abdomen to size and position the live stomach and villus, including their loading previews. Keep the comparison readable and its sliders clear of the wall control. Check taps on the outer turn of bowel and liver that the old windows intercepted.

### 28 December · Find the water journeys in Explore and keep the response on return · [PR 710](https://github.com/vulbsti/BioSim/pull/710)

Add illustrated entry points for secretion, V2 and uptake. A related visit carries the selected nerve ending or duct site into the local view and keeps the way back to the response. On an experiment change, fade the canvas without scaling it away from its labels and touch targets.

### 28 December · Check both storage readings after switching nutrients · [PR 709](https://github.com/vulbsti/BioSim/pull/709)

The long browser walk expected every inspection to disappear after switching from fat storage to carbs. The intended action keeps Storage selected. Require the fat views to leave and the liver and muscle stores to take their place. Both start at zero at the held start minute. Check the two different gains later in the meal. The separate control to exit Storage still needs to clear both views.

### 28 December · Follow water through a selected cell or past it · [PR 708](https://github.com/vulbsti/BioSim/pull/708)

Start an independent replay from a selected site. Keep its actual entry ring, host cell, exit and blood vessel. The tagged water sample can reach blood or continue along the fluid in the duct. The active path links to a pore with an exact return. The local clock drives the sample, fluid and red cells together. Document the two outcomes and limits in the [model notes](PHYSIOLOGY_MODEL.md).

### 28 December · Follow a water channel site as ADH changes · [PR 707](https://github.com/vulbsti/BioSim/pull/707)

Make the surface rings, stored sacs and water currents independently selectable across nine collecting duct cells. Each of 36 sites keeps its identity as the display responds to modeled ADH. Keep the host cell in focus, and reveal its route to blood only when the site is at the surface. Move to a distant site on explicit request. Describe the drawing thresholds in the [model notes](PHYSIOLOGY_MODEL.md).

### 27 December · Track the kidney response across a cell · [PR 706](https://github.com/vulbsti/BioSim/pull/706)

Connect one posterior pituitary release to a collecting duct cell. The transition skips the circulation interval. Follow signal frames the peptide entering V2, opens out to show both sides, then follows the response to water channel delivery. The same view and clock show what changes without binding. Keep a direct path into a pore in the expanded viewer.

### 27 December · From a pulse to ADH in blood · [PR 705](https://github.com/vulbsti/BioSim/pull/705)

Open a selected ending in the posterior pituitary. Show the calcium trigger, a dense-core granule fusing, hormone released into tissue and the next crossing through the vessel lining. Reuse the kidney peptide shape and share the opening mechanics with the pancreatic granule. Quiet neurons begin with the pulse off. Comparing one event leaves the endocrine model untouched. [Model notes](PHYSIOLOGY_MODEL.md#where-adh-enters-blood) explain the enlarged scales.

### 27 December · Trace one hypothalamic neuron · [PR 704](https://github.com/vulbsti/BioSim/pull/704)

Give each of the 18 illustrated neurons a stable identity across its body, branches, axon, ending and pulse. Selecting it preserves its capillary and draining vein. Separate the travelling electrical signal from a local release entering blood. Use the gland-wide estimate to recruit an illustrative subset, with a common slowed clock. [Model notes](PHYSIOLOGY_MODEL.md#where-adh-enters-blood) cover scale and grounding.

### 27 December · Change an input from inside the tissue · [PR 703](https://github.com/vulbsti/BioSim/pull/703)

Add the same hemoglobin choice to the enlarged lung and muscle sections. Keep the selected cell, local passage, experiment minute and camera while the input changes. Read both ends of the blood supply together. On narrow screens the choice closes the panel so the tissue is visible again.

### 27 December · Keep oxygen visible on the turning cell · [PR 702](https://github.com/vulbsti/BioSim/pull/702)

Space oxygen pairs around the moving cup in muscle. Keep one set of binding sites through changes of perspective. Enlarge the symbols on passing cells in the air sac. Tapping an attached pair now selects the cell carrying it. A free pair still selects oxygen.

### 27 December · Try a finding at a held effort · [PR 701](https://github.com/vulbsti/BioSim/pull/701)

Choose a hemoglobin input in the live exercise view. Show when the value is assumed. Keep the current effort, minute, camera and graph through an inspection of two equal volumes and the return. At minute 8 of the 60% example, arterial content goes from 193 to 134 mL/L and blood leaving muscle from 78 to 20. Ferritin alone restores the assumed reference.

### 27 December · Frame the whole response · [PR 700](https://github.com/vulbsti/BioSim/pull/700)

Start both oxygen transfer and ADH with the entire body visible. Keep the skin, eyes, trunk organs and breathing context. Fade over the pituitary and soften the lower edge behind the readings. Fit route brings both relevant organs closer, holds the framing through a visit and lets Full restore the figure.

### 27 December · Keep the experiment row through the response · [PR 699](https://github.com/vulbsti/BioSim/pull/699)

Opening oxygen or water regulation used to reveal both side panels. Insulin hid the experiment row. Keep the live layout until tissue entry, preserve it on saved links and offer a direct route back from the air sac, collecting duct and other tissues. On the smallest insulin screen leave room for the history controls. All controls still exposes the full readings and advanced inputs.

Tested the four experiments, saved ADH link, tissue returns and three insulin stops on three production widths. Reviewed the air sac and collecting duct on a 320 × 560 screen.

### 27 December · Distinguish a new crossing from the way back · [PR 698](https://github.com/vulbsti/BioSim/pull/698)

Returning from the storage view wrongly restarted a glucose crossing at 10%. Reproduced with the carrier held at 96%. Only a new crossing from storage should start afresh. On three production widths, followed the villus to a carrier and back, changed minute while inside, and checked both directions from a selected cell. Also ran the protein route and the muscle sensitivity comparison.

### 27 December · Keep one face as the organs change · [PR 697](https://github.com/vulbsti/BioSim/pull/697)

The full Meal and Water views exposed muscles around the eyes. Selecting a lung exposed a skull. The head now uses the outer face and lids, with a muted contour around selected chest and abdominal organs. The jaw and forehead markers clear the eyes. Head, layer, gland and thermal studies keep their own exposure.

Compared the figure, lung selection and chest frame. Confirmed the 25 assembled-body checks and real clicks on lung surfaces, named branches, nose and eye at 1366, 390 and 320 px.

### 27 December · Find the pit by name · [PR 696](https://github.com/vulbsti/BioSim/pull/696)

Step inside used the gallery sequence even after a search had ranked the best title first. Keep that sequence for browsing and honor the ranking while typing. On desktop and both phone sizes, went from Water to the gastric pit by keyboard. Checked the related juice result, the local kidney scene, an empty local search and the heart by papillary muscle.

### 27 December · Follow the veins at the pancreatic head · [PR 695](https://github.com/vulbsti/BioSim/pull/695)

Derive the lit stretches from the tributaries at the pancreatic head. The joined route ends in the portal trunk. The mesenteric vein below those junctions and the splenic branches stay out of this example. The trail starts after the illustrated cell releases its contents. Restore the face and limb contour in the insulin overview and give the route a reversible torso framing. Selection stays in place.

The 25 assembled-body checks passed, including the surface ranges. At 1366, 390 and 320 px, confirmed the route, torso framing, liver selection and entry, restored cameras and both clocks. A regional illustration cannot specify the distribution of one secretion across individual veins.

### 27 December · Stay with the receptor · [PR 694](https://github.com/vulbsti/BioSim/pull/694)

At liver uptake, one window keeps the cell surface in view and the other follows a receptor from binding through uncoating. Both enter the same cutaway at that moment. Inspect the cytoplasm and turn the section to see the coat. The surrounding molecular shapes illustrate crowding. Refreshed the activity preview.

### 27 December · Two supplies of liver blood · [PR 693](https://github.com/vulbsti/BioSim/pull/693)

The route carries the signal from a pancreatic islet into a moving liver section. Teal follows the fluid, with separate inputs for portal vein and artery. Both remain visible during selection. The enlarged section keeps its own playhead and links to a receptor or a wider exploration of the lobule. The brighter front illustrates direction.

### 27 December · A cell and its releasing granule · [PR 692](https://github.com/vulbsti/BioSim/pull/692)

The insulin route holds on beta cell 5 for about six seconds. Calcium, fusion and release into the adjacent vessel share one replay across both magnifications. Enter from either window at that instant. Moving the local playhead survives a trip back to the cell. Returning to the route restores the original position.

### 27 December · A branching bed around an insulin release · [PR 691](https://github.com/vulbsti/BioSim/pull/691)

Open the pancreas window from Insulin response to see the same section as the body window. The 18 central beta cells keep their locations and secretion time. Red cells move through eight connected paths around them. Inspect the cells wrapped around the capillaries. The model gives no local flow estimates. The network shape, occupancy and direction are examples. The signal replay and matched comparison still use the closer central section.

### 27 December · Use the meal controls while the tissue windows load · [PR 690](https://github.com/vulbsti/BioSim/pull/690)

Keep the opening previews through the switch and prepare the windows in turn. An Exercise window being ready no longer tells the viewer to draw both meal windows at once. One phone-sized Chromium test reduced the longest main-thread task after the tap from 6.3 seconds to 2.9. Changing the body materials can still take several seconds on this machine. Starting more shader work during the calculation gave inconsistent results and was left out.

### 27 December · Which way does sugar cross? · [PR 689](https://github.com/vulbsti/BioSim/pull/689)

The storage views lead to glucose entry or net release. Compare at the same carrier site and see what happens to a glucose that stays outside. A completed inward trip can continue onto a glycogen chain. Return to the original cell and comparison. Fixed the inactive first tap on Store glucose after scrubbing. No route at zero exchange.

### 27 December · Storage from the live body · [PR 688](https://github.com/vulbsti/BioSim/pull/688)

Added Storage next to Digestion, enlarged both tissue samples and made the four nutrient totals look selectable. Keep the two whole-tissue amounts beside their usual values when insulin sensitivity changes. The nutrient switch stays in Storage. Checked loading the meal, changing sensitivity and returning through the liver cell at 320, 390 and 1366 pixels. Rechecked the ordinary two-window return with and without a phone viewport.

### 27 December · Follow one glucose ring into storage · [PR 687](https://github.com/vulbsti/BioSim/pull/687)

Continue the selected inward glucose crossing through seven preparation and storage steps. Reuse the common chemistry with a resolved glucokinase reference and a predicted liver synthase, leave out uncertain regions and show the first fork on small screens. A link at zero or net export takes the visitor back to the channel. No allocation of a particular sugar to an individual cell is implied.

### 27 December · Matched liver cells · [PR 686](https://github.com/vulbsti/BioSim/pull/686)

Compared the usual and reduced-sensitivity runs at the same minute, camera and animation phase. Added continuous growth at fixed sites with a common magnification. Checked taps on either half, zero and reverse scrubbing, return from One branch, a shared link and exit to the original cell at 320, 390 and 1366 pixels wide. Verified that a change in the locally drawn deposit corresponds to the difference in the model. The cell is representative.

### 27 December · Inspect the cell that receives the meal · [PR 685](https://github.com/vulbsti/BioSim/pull/685)

The closer view follows the actual cut geometry of any of 14 hepatocytes. Select the nucleus, rough ER, mitochondria, microvilli and fuel in place. The phone picker replaces four rows of buttons. Checked rays to all 14 nuclei and the same framing and selected part on return from a glycogen branch. The 682 walk found two old lists missing the gastric juice ride. Both revised stomach checks passed. The new full walk is on the 684 viewer.

### 27 December · See the meal between the red cells · [PR 684](https://github.com/vulbsti/BioSim/pull/684)

Portal and arterial blood enter at different concentrations. The six groups of openings and the central vein use three blood samples from the meal model. A moving tint in the plasma makes the change visible in context. The path and timing between samples are illustrative. Checked the effect of changing the arterial sample alone, no meal, the separate insulin view, return from a named branch and two magnifications. Reviewed and reduced the first pass to keep the red cells visible.

### 27 December · Keep the selected nutrient through a named liver branch · [PR 683](https://github.com/vulbsti/BioSim/pull/683)

Open liver branches → One lobule now carries the same tracer, samples and crossing as the small live window. The portal and arterial readings stay separate. The inlet remains visible in context until selected. A glucose example can pass through GLUT2. Amino acids stop in the tissue fluid. Tested a named branch and a storage visit back to the original projection, both nutrients and no arrival. The 42 related checks passed. Split a growing browser function to stay within the TypeScript checker’s stack.

### 27 December · Return to the same spot in the lining · [PR 682](https://github.com/vulbsti/BioSim/pull/682)

Back to uptake restores the selected structure as well as the villus, time and viewing angle. See uptake after a nutrient switch keeps that villus and clears the previous material's part. Opening the first atlas from the lining keeps the expanded route button in place through loading. Checked glucose, protein and fat at 320, 390 and 1366 pixels wide.

### 27 December · Keep the first-bend handoff legible · [PR 681](https://github.com/vulbsti/BioSim/pull/681)

The first bend had a different scale from the long passage. Fat fragments shrank almost to a point at the time they should be easiest to inspect. The close lens now follows them through the cell, the pieces fit the local column, and the nearby vessel walls show curvature. Unbound particles stay round as a villus tilts. Corrected the lymph vessel envelope after a tap from beside the wall picked it instead of the adjacent blood vessel.

### 27 December · Touch the part doing the work · [PR 680](https://github.com/vulbsti/BioSim/pull/680)

The wet villus replay now accepts direct picks on its brush, cell, nucleus, exit, vessel network and enlarged material. Selection changes the shading, fades other pieces and explains the function in the replay caption. Select again to clear. Shared views keep the inspection. The same controls work in the first bend. Narrow screens now leave room for a fingertip over the brush.

### 27 December · One cell between liquid and two vessels · [PR 679](https://github.com/vulbsti/BioSim/pull/679)

A leaning fold stretched the cell sideways. Liquid hid the brush, a neighbouring cell crossed the opening, and the back wall painted over the lymph vessel. The section now keeps both contact points fixed, rounds the column and opens through the layers that obstructed it. Fat fragments gather into a smaller package that fits the lymph channel. Blood and lymph remain visible when the camera pulls back. The card images use this same section. The cut, vessel colours and changes of scale are teaching aids.

### 27 December · A short restart page, with the inventory and evidence still reachable · [PR 678](https://github.com/vulbsti/BioSim/pull/678)

Moved the detailed inventory to [system coverage](COVERAGE.md). Each of the 16 groups has a question to investigate, a linked tour, remaining work and an expandable inventory. The [dated record](IMPLEMENTATION-400-677.md) keeps the previous 274 entries in their original order. Verified the entries against the earlier file and checked relative links. No viewer change.

Previous records cover [PRs 400–677](IMPLEMENTATION-400-677.md) and [work through PR 399](IMPLEMENTATION.md). Treat older next steps as historical. The checkpoint at the top of this page takes precedence.
