# Implementation record through PR 399

The [build plan](BUILD.md) has the current priorities, coverage, and restart instructions. This record preserves earlier verification notes, model limits and decisions at the time of each change. Old next steps may have been completed or superseded. See the [tours](TOURS.md) to explore the current app.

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

### 19 December · What can I see in this organ · [PR 150](https://github.com/vulbsti/BioSim/pull/150)

- Select an organ to get the relevant views beside Enter. It starts in the current experiment. Examples are a deliberate switch. The previews illustrate samples. The number changes with compatible routes.
- Reviewed the gallery on desktop and phone. The same zoomed body pose returned after advancing the stomach cut from minute 24 to minute 60. Verified the return from a shared duct view to the gallbladder that opened it. Inspection history remembers the originating selection.
- Checked the four experiment lists for each body region. Having a reachable view does not establish the completeness of a region. A representative replay can have a different time scale.

### 19 December · Explore by visible anatomy · [PR 149](https://github.com/vulbsti/BioSim/pull/149)

- Group 94 examples into 30 areas. Search the visible location, activity and aliases. “Ear” no longer finds “heart” and “stomach” no longer starts with scenes in the mouth. The locator ignores a structure's neighbors when matching its name.
- [Optional preview build](../README.md#images-for-explore) opens the actual examples, fits the nontransparent canvas to a WebP card and includes the images only on demand. No generated renders enter Git. A build without the optional set retains system drawings and the nine featured local previews.
- Reviewed the image set, desktop and phone area filters, partial and exact name searches and entering a balance replay without changing a meal. Tests check the catalog for duplicates, area coverage, search mistakes and the difference between selecting an example and inspecting the current run.

### 19 December · Two sacs in the OpenEar cast · [PR 148](https://github.com/vulbsti/BioSim/pull/148)

- Open the central space as well as the loops. See a crystal bed on the floor of the larger sac and one on the medial wall of the smaller sac. Utricle enters tilt. Saccule enters the lift. The separate head turn stays paused on return.
- Checked the viewport and two focused patches on desktop and phone. A first fit extended beyond the cast. After fitting, ray parity placed the sampled surfaces inside the cast and both sets of crystal centres inside their sacs. Tests check containment, orientation, selection, entry, return and local time.
- [Labyrinth imaging](https://pmc.ncbi.nlm.nih.gov/articles/PMC8119033/) and [synchrotron and micro-CT study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8200827/) guide the relative placement. The cast comes from OpenEar. The soft tissues, enlarged crystals and orientation are representative. The source does not segment individual maculae.

### 19 December · Tilt or acceleration · [PR 147](https://github.com/vulbsti/BioSim/pull/147)

- A weighted sheet with calcite crystals shears over 24 hair cells. Change the direction of acceleration or keep a tilt. Inspect the gel, bundles, either group and their nerve fibres. The opposing signals change wave spacing and match a pair of live traces.
- Checked full patch, close view and in-place focus on desktop and phone. Tests differentiate the replay position and velocity, compare tilt with acceleration at 0.86 s and 2 s, check baseline at constant speed, match crystal travel to bundle tips and revisit the same signal by scrubbing.
- [Model and references](PHYSIOLOGY_MODEL.md#tilt-acceleration-and-two-sensory-patches). The replay shows a simplified local response. The two poses are illustrative. It does not model the brain's estimate of head position.

### 19 December · Bladder outlet · [PR 146](https://github.com/vulbsti/BioSim/pull/146)

- A real section through the atlas prostate surrounds the course of the proximal urethra. Illustrated muscle and lining respond to a local replay. Small sections on the controls share the same lumen widths. See [model, assumptions and sources](PHYSIOLOGY_MODEL.md#flow-at-the-bladder-outlet).
- 600 mL water at one hour starts at 304.7 mL in the bladder. The narrow passage and weak squeeze each leave 115.8 mL. The open comparison empties completely. The applied change survives a reload, preserves filtration and urine production in each series and can be undone. Only one event is supported.
- Checked the intersection of the section plane and the urethral course, visible flow on both sides of the cut, picked targets, hands-on controls and integrated flow versus volume. The full production walk at PR 143 passed Body, Pulse and both oxygen layouts.

### 19 December · One ovarian cycle, two changing sections · [PR 145](https://github.com/vulbsti/BioSim/pull/145)

- [Illustration and limits](PHYSIOLOGY_MODEL.md#ovarian-and-uterine-changes). Paired sections share relative signals and a 28-day example. See the upper lining shed, then rebuild. A leading follicle opens at its surface. Its remaining tissue folds into a corpus luteum as glands become coiled and secretory.
- The alternative removes the assumed LH surge. Compare day 21 at identical framing. The egg stays inside a receding follicle and there is no luteal rise or secretory response. This is one illustrative sequence. Both sections have their own scale and the HRA reference stays fixed.
- Verified release order, the physical gap, egg position, changes in gland vertices, exact rewind and both close-ups. Browser checks exercise signal change, **Find egg**, a visit back to the original ovary and resumption on the same day. The model does not infer personal hormone concentrations, bleeding or fertility.

### 19 December · Pelvic relationships · [PR 144](https://github.com/vulbsti/BioSim/pull/144)

- The original bundled reference has no uterus. [Browne and Schlehlein, HRA v1.10](https://doi.org/10.48539/HBM637.DWBM.744) provide an independent common frame. See [attribution and limits](../public/ATTRIBUTION.md#female-pelvic-reference). The [preparation script](../scripts/pelvis.py) checks the source and emits 47 compact internal meshes. Opening the scene loads a separate chunk.
- Inspect 18 structures without moving the camera. Explicit views frame the pelvic ring, reproductive organs, left tube or side. Fade the foreground to see what sits behind the bladder. The arterial cue follows heart rate. Geometry stays fixed through the water experiment. Clipped vessel and ligament ends show the reference limits.
- Verified left and right, order from bladder to rectum, paired tube ends, pick, fade and alignment. Checked desktop and phone framing. Returning to **Filling** retains the selected wall and 58% opening. A functional cycle, full pelvic floor and individual variation remain open.

### 19 December · Follow a process without reopening the menu · [PR 143](https://github.com/vulbsti/BioSim/pull/143)

- After choosing a stop, the [path controls](../app/body/Paths.tsx) show progress, previous, next and exit in the header. A side trip can resume at the parked stop. Time, trial and camera remain under the visitor’s control. A link carries the path and stop. Visited selections are remembered in the current tab while the path is active.
- Carbs goes from absorption through the portal branches and a lobule to liver storage. Fat includes enzyme release and delivery. Insulin shows the islets in the pancreas before looking inside. In mixed meals the small-intestine reading now follows the nutrient being examined.
- Followed a 75 g mixed meal at minute 24 into the liver and back, checked an 88% cut, selected portal inlet, saved position, detour and exit. Header widths were checked between 340 and 1312 px. These are teaching paths. A shared instant can show the result of earlier uptake. It is not a claim that one mouthful instantly traversed the route.

### 19 December · How does an enzyme get out of its cell? · [PR 142](https://github.com/vulbsti/BioSim/pull/142)

- A representative [acinus](../app/body/acinarCells.ts) surrounds a shared lumen. One enlarged [granule](../app/body/secretoryGranule.ts) opens into it. Contact, membrane fusion, content release, flow through the duct and exit can be scrubbed. The moving gold patch follows digestive proteins. Its highlighted fraction shifts from sac to fluid to downstream. The duct wall, rough ER, granules, cargo and pore are selectable.
- Holding that granule shut at 47% eliminates its plume and preserves fluid motion, neighbouring activity and body time. Lipase supply drives background activity. The local event is illustrative, with no claim to predict a patient’s enzyme output, pore size, secretion rate, bicarbonate flux or granule kinetics. See [exocrine cell anatomy](https://www.ncbi.nlm.nih.gov/books/NBK54134/) and [observations of granule release in rat cells](https://pmc.ncbi.nlm.nih.gov/articles/PMC2270137/).
- Checked the inventory at 101 replay positions, a matched comparison on the canvas and round trips via **Follow juice** at 70% and **Back to section** at 88% open. The next action follows a selected digestive structure in both liver and pancreas.

### 19 December · What travels in a duct and what travels in blood? · [PR 141](https://github.com/vulbsti/BioSim/pull/141)

- The [curved section](../app/body/pancreaticSlice.ts) follows the bend from head to tail. Use the actual FJ1896 duct with its [accessory route](https://pmc.ncbi.nlm.nih.gov/articles/PMC11591934/), nine vessel meshes, the lower bile duct and adjoining duodenum. FJ2630 remains an alternative representation in Connections. Islets are enlarged illustrations on the section. The [anatomical distinction](https://pancreapedia.org/reviews/anatomy-and-histology-of-pancreas) between endocrine and exocrine cells determines the two exits.
- Duct highlights here and in Secretions follow the existing lipase input, before its intestinal activity modifier. At minute 60 of the 75 g mixed meal, supply and activity are both 1.66×. With **Half lipase**, supply is 1.75× and activity 0.87×. The retained fat can affect the model’s subsequent supply. We estimate neither fluid volume nor individual duct patency.
- Verified the changing cut through the display mesh, picks on both branches and representative islets, return from both destinations at 91% open, and separation of activity from supply at fixed input.

### 19 December · Which way do blood and bile travel? · [PR 140](https://github.com/vulbsti/BioSim/pull/140)

- The [representative lobule](../app/body/liverLobule.ts) has six [portal areas](../app/body/portalTract.ts). Two inlets supply a network of blood channels among the liver cells. The red cells move inwards. Green highlights in finer channels move out towards ducts. At the edge, three tappable labels follow the openings. A blood cell moving through a hole cannot intercept the pick.
- The [classic lobule](https://www.aasld.org/liver-fellow-network/core-series/pathology-pearls/normal-liver-histology-101) is a teaching geometry. Channel spacing, cell positions, direction cues and the relative sizes and times are illustrative. Incoming tagged sugar changes the blood tint. Stored meal glucose warms inclusions. These represent liver-wide inputs. Bile production here is independent of gallbladder release, with no estimated local volume.
- Checks cover path directions, all 18 portal openings and the central vein, cell movement, selective dimming, and desktop and phone trips from the section into storage and the ducts and back.

### 19 December · How does a meal get into the liver? · [PR 139](https://github.com/vulbsti/BioSim/pull/139)

- [A sliding dissection](../app/body/liverSection.ts) cuts the existing atlas surface, retaining a faint outer contour and [67 named vessels and ducts](../app/body/hepaticBranches.ts). Tap a branch in place or select by name. **Connections** retains the wider abdominal map. Both rows of controls now fit at 340 and 390 px.
- Directional highlights follow 47 branches with paths in the atlas graph. The remaining anatomy stays visible. Portal colour reflects tagged incoming glucose, the cut face reflects total meal storage. The 75 g mixed meal at minute 60 shows 9.44 g stored across the liver. Texture, speed, hues and microstructure are illustrative. There is no segment-level flow estimate. See [portal anatomy](https://www.ncbi.nlm.nih.gov/books/NBK554589/) and [AASLD on liver structure](https://www.aasld.org/liver-fellow-network/core-series/pathology-pearls/normal-liver-histology-101).
- Checked the real atlas, cut face, ray selection, visibility of a named branch and its siblings, both return paths with 84% open, and the original portal route.

### 19 December · Can a layer of mucus keep acid away from the wall? · [PR 138](https://github.com/vulbsti/BioSim/pull/138)

- Choose **Protection** from the gastric gland. A [section of the lining](../app/body/mucusBarrier.ts) now includes luminal contents, mucin strands, surface cells with apical granules, their supporting tissue and a capillary. Move the white probe between Juice and Cells, or touch a point in the gel to sample the corresponding layer. A second row of controls now fits above the gland on phones.
- [The local model](../app/simulation/gastricBarrier.ts) transfers acid and bicarbonate between adjacent layers and consumes equal amounts where they meet. The same pulse enters both examples. The second retains 12% of the illustrative bicarbonate source with unchanged starting stores, thickness and flow. At 98% of the replay, the cell side changes from **Buffered** to **Acid present**. The juice side still reads **Acid present**. The colour band, signal thresholds, relative amounts and clock are illustrative. This cannot predict pH, injury, a personal finding or whole-meal digestion.
- [Review of surface protection](https://pubmed.ncbi.nlm.nih.gov/15591243/) and [a gradient measured in human tissue in vitro](https://pubmed.ncbi.nlm.nih.gov/7076026/). Tests cover conservation in 201 paired samples, picking the actual section, the fixed pH setting on return and the camera under a change of supply. The previous integrated [first-frame build](https://github.com/vulbsti/BioSim/pull/135) also passed full Body, Pulse and desktop and phone oxygen walkthroughs.

### 19 December · What holds the returning potassium? · [PR 137](https://github.com/vulbsti/BioSim/pull/137)

- The new [pump section](../app/body/gastricPump.ts) follows the gland-facing half of one exchange. Pause on outward hydrogen release or inspect potassium enclosed by six nearby oxygen atoms. **Block gate** keeps potassium outside. A switch here follows you back to the selected cell. Its local clock and camera are preserved. The independent fixed meal pH setting does not change.
- [Source and reconstruction](../public/ATTRIBUTION.md#gastric-acid-pump) cover the porcine reference structures [5YLU](https://www.rcsb.org/structure/5YLU) and [6JXH](https://www.rcsb.org/structure/6JXH). The open unoccupied frame removes a bound ligand for illustration. The ion paths and intermediate poses are interpretive. No inward-open coordinates, drug response or personal pH prediction are implied.
- Rebuilt the coordinate asset byte for byte. A real browser uncovered a missing cut through the near lipid layer. Desktop and phone checks now require a changed canvas before picking potassium through that section. A selected ion moving outside the pocket keeps its destination label. The obstruction stays visible.

### 19 December · Where does acid come from? · [PR 136](https://github.com/vulbsti/BioSim/pull/136)

- A [section through one parietal cell](../app/body/parietal.ts) opens directly from the gland. Follow the branched canaliculus around its nucleus to the gland opening. Select membrane stores, the brush of pumps, mitochondria and blood. The same scene is searchable from Explore.
- [Stimulation and transport](../app/simulation/parietal.ts) use separate illustrative progress values. The green pump-bearing sacs approach and join the lining as the channel widens. The same rearrangement occurs in the local pumps-off example. Only working pumps light up the route into the gland and the corresponding bicarbonate exit toward blood. In the paired test, the surface vertices match at release and the colour fields differ. The browser returns to the same gland pick, camera, minute and pH. Reviewed desktop and phone layouts.
- [Histology](https://www.ncbi.nlm.nih.gov/books/NBK547758/), [membrane recruitment](https://doi.org/10.1152/physrev.00016.2019) and [opposite ion routes](https://pubmed.ncbi.nlm.nih.gov/8386569/) guide this section. Positions, counts, colours, timing and the independent switch are instructional. The movie cannot predict meal acidity or acid output.

### 19 December · Faster first view · [PR 135](https://github.com/vulbsti/BioSim/pull/135)

- The first body frame waited several seconds after both the data and geometry arrived. A CPU profile pointed to first use of atlas shaders. The [shared pigment field](../app/body/atlasField.ts) now samples a small repeatable volume, each organ compiles only its relevant transport effects and vessel fitting reuses coordinates. Surface grain differs. Anatomy, picking, model and animation inputs are unchanged.
- A fresh 1366 × 768 Chromium session with Mesa Intel UHD graphics reached a ready production canvas in 6.8 s compared with 13.8 s before. The new profile showed about 2 s in first shader use. These are individual local measurements. The full atlas still transfers about 43 MB. Reviewed matching exercise frames. Body and Pulse tests passed, including atlas effect assignments, texture sharing and disposal.
- Entering a direct stomach section and backing out to its exterior reuses the same tissue. The browser check confirms that only **Connections** needs the full atlas on this route.

### 19 December · From an empty stomach to a working example · [PR 134](https://github.com/vulbsti/BioSim/pull/134)

- Reproduced on the home screen. A person opening the stomach during Exercise saw zero food and **Follow a breath**. Looking up a region outside the [experiment route](../app/body/routes.ts) returned the first stop by accident. A route now starts at stop one only from the overview. Local actions and applicable next steps still take precedence.
- From quiet views, the [experiment controls](../app/body/Body.tsx) offer a relevant active example for stomach, small intestine, liver, pancreas, skin, kidneys and bladder. Selection alone changes no inputs. Starting an example explicitly opens a working interior or preserves a compatible tissue, pick, cut and camera. The temporary run has its own clock and synthetic conditions. The arrow back to the initial experiment restores its settings and series immediately. Starting an ordinary new experiment or leaving the tab clears this temporary return. Shared links carry the visible experiment only.
- Desktop and phone review used a 70% exercise run with the lower hemoglobin setting at 6:10. An outlet selected through a 76% cut kept its pose across a 12-minute mixed meal and the return to exercise. The meal has 65.7 g carbohydrate in the stomach at that instant. The original body had no meal.

### 19 December · Watch a lymph pump fill and empty · [PR 133](https://github.com/vulbsti/BioSim/pull/133)

- Choose **Leg pump** from the regional view, or **Inside a lymph pump** from Explore. Cut open one smooth muscle segment, follow the green and gold cells and magnify either valve. Pause on **Eject**, then try **Leaky inlet**. Both runs displace the same amount. In one the green cell passes back through the inlet and the gold cell travels a shorter distance.
- [One illustrative squeeze](../app/simulation/collector.ts) sets the changing cross-sectional area. Integrate it along the vessel to position the two cells and the [fluid texture](../app/body/collector.ts). At a closed inlet all displaced fluid travels forward. With a gap the example sends one third back. This is a visible hypothetical fraction. No pressures or clinical flow rates are estimated. The [valve pairs](../app/body/collectorWall.ts) meet on a shared edge in the sealed condition. Timing, changes in area and cell scale are illustrative. External compression and neighboring pump dynamics are omitted. See [pumping patterns and gradients](https://pmc.ncbi.nlm.nih.gov/articles/PMC9899645/), [vessel and valve anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC6459625/) and [leaflet mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC6650476/).
- The Explore test caught a double decode in nested destinations. Encode the whole view on the way to the URL so the trip back keeps the leg selected. Sampled 201 phases per condition for volume balance, valve closure, attachment and passage of both cells. Checked wall, fluid, lining and valve picks. Matched phone views at 74% show the green cell inside the chamber or upstream after the leak, while the gold one has crossed the outlet in both.

### 19 December · Follow the two exits back to the heart · [PR 132](https://github.com/vulbsti/BioSim/pull/132)

- **Where lymph meets blood** links a visit to one illustrated left groin node to its surroundings. Search in Explore or use **Body route** in the node. The callout selects its current segment without moving the camera. **Whole leg**, **Groin nodes** and **Neck veins** are explicit framing changes.
- The [lower limb map](../app/body/lymphMap.ts) follows the medial collectors beside the great saphenous vein in the thigh, then larger vessels through pelvic nodes and the lumbar trunk. It shares the thoracic duct and left venous junction with the intestinal fat view. In the alternative the same T cell passes by in blood. The [return scene](../app/body/lymphReturn.ts) uses atlas femoral, iliac and caval surfaces, with enlarged illustrative lymph vessels, reservoir, nodes and a short connector into the femoral vein. The bright segment identifies [ordered landmarks](../app/simulation/return.ts). No transit time, flow measurement or individual vessel geometry is inferred. See [lower limb drainage](https://pmc.ncbi.nlm.nih.gov/articles/PMC5891651/), [inguinal nodes](https://www.ncbi.nlm.nih.gov/sites/books/NBK557639/) and [central anatomy and variants](https://pmc.ncbi.nlm.nih.gov/articles/PMC12077938/).
- Checked 1,001 locations per route, atlas availability, direct hits in the pelvis and at the inferior vena cava. Desktop review caught a stale camera preset. At 65% the label switches from the thoracic duct to the inferior vena cava at the same angle. The earlier full Body, Pulse and Oxygen walkthroughs ran to completion against one isolated build from PR 129, including the fallback without WebGL.

### 19 December · Blood in, lymph out · [PR 131](https://github.com/vulbsti/BioSim/pull/131)

- From a surviving thymus example, **To node** moves ahead to a later visit. The intervening circulation is skipped explicitly. In **Blood wall**, watch the mint cell slow, hold and deform between two lining cells. **Let it pass** keeps it moving in blood. Compare **Both exits** near the end. Return to the prior angle and step in the thymus.
- The [opened node](../app/body/lymphNode.ts) is a representative reconstruction. The [cortex and sinuses](../app/body/nodeSinus.ts), lymph inlets, [open venule](../app/body/venule.ts), cell passage and outflow are enlarged. A local [replay](../app/simulation/patrol.ts) follows one visit without activation. Flow shading shows direction and the model does not imply individual timing, cell counts or tissue status. See [Columbia histology](https://histologylab.ctl.columbia.edu/lab08/lymph-nodes/), [Immunobiology](https://www.ncbi.nlm.nih.gov/books/NBK27118/) and [T cell encounters](https://pmc.ncbi.nlm.nih.gov/articles/PMC6464380/).
- Checked closed and open picks, nine points on each path, the same camera and phase at both exits and the return into a magnified thymic lobule. At 320 × 568 the seven picks occupy two rows and the time rail fits below them.

### 19 December · Three T cell histories in one thymus · [PR 130](https://github.com/vulbsti/BioSim/pull/130)

- **Explore → Which T cells get through?** Follow the mint cell from blood, through the cortex to the medulla and back. **One lobule** shows two contacts and the vessel. At the last step, choose **Strong**, **No match** and **Survives** at the same replay position to compare outcomes.
- A [single cut](../app/body/thymus.ts) opens both atlas lobes FJ3150 and FJ3151. [Lobules](../app/body/thymicLobules.ts), vessel, cells, contacts and clearance are illustrations of active tissue. [Replay stages](../app/simulation/thymocyte.ts) compress one lineage and omit cell divisions. This does not specify developmental times, probabilities, age-related replacement by fat, a measured immune response or every route to tolerance. Strong activation can have other outcomes, including regulatory T cells.
- Grounded in [Duke histology](https://histology.oit.duke.edu/NormalBody/Lymphatic/Lymphatic.html), [human and mouse T cell development](https://pmc.ncbi.nlm.nih.gov/articles/PMC5583695/), [selection](https://pmc.ncbi.nlm.nih.gov/articles/PMC3372742/) and [emigration](https://pmc.ncbi.nlm.nih.gov/articles/PMC2861282/). Checked picks at seven times, closed and partial cuts, the marker at the clearance site, comparison without camera travel and phone layouts down to 320 × 568.

### 19 December · From sympathetic endings to blood · [PR 129](https://github.com/vulbsti/BioSim/pull/129)

- **Open gland** follows the [pineal surface](../app/body/pineal.ts) into a cut through FJ1795. Drag the opening. **One vessel** exposes an illustrated [bed of pinealocytes](../app/body/pinealBed.ts). Nerve endings, cell groups, connective tissue and a capillary respond to separate picks. Room light changes secretion, the tint in plasma and the time course. Red cells move with the replay and retain their positions across the light switch.
- The cut follows atlas geometry. Partitions, sympathetic endings, cell sizes, vascular layout and motion are representative. The warm rim signals diffusion, with no modeled melatonin storage or countable hormone packets. See [pineal histology](https://www.neuro.pathology.pitt.edu/sites/default/files/training/afippineal.pdf#page=2) and [melatonin synthesis and release](https://onlinelibrary.wiley.com/doi/full/10.1111/jpi.12961).
- Checked closed, partial and full cuts, ray picks along the exposed vessel, in-place selection and return at the same minute and light setting. The saved-view test now waits for the actual scale transition to finish before comparing canvas dimensions.

### 19 December · Evening light and melatonin · [PR 128](https://github.com/vulbsti/BioSim/pull/128)

- In **Explore → Evening light and melatonin**, choose **Light at 21:00** and **Keep room dim**. The iris, retinas, nerve relay and pineal output change while the clock phase stays the same. At **Lights out** the nerve signal returns first. Output rises before the circulating level catches up.
- [Eye to gland](../app/body/circadian.ts) uses atlas skull, vertebrae through T1, brainstem, optic nerves, carotid, pineal, great cerebral vein and straight sinus. The right sympathetic path, clock nuclei and small vessels are enlarged illustrations. The [schedule](../app/simulation/evening.ts) compares two fictional light histories on one clock. The model uses a 12-minute response time and a 35-minute clearance half-time as illustrative assumptions. Relative signals cannot predict lux response, sleep or phase shifts.
- Evidence for the mechanism and orientation comes from [Endotext](https://www.ncbi.nlm.nih.gov/sites/books/NBK550972/), a [human room-light study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3047226/) and [deep vein anatomy](https://pubmed.ncbi.nlm.nih.gov/14705731/). Check every minute of both curves, scene picking, the paused comparison at 22:30 and recovery at 23:15.

### 19 December · Choose the actual moving surface · [PR 127](https://github.com/vulbsti/BioSim/pull/127)

- The valve enlargement now shares the pressure interval with the section. Looking from the atrium shows the red or burgundy current receding. Looking from the outlet shows it approaching. The effect is illustrative. It stops when the model closes the passage.
- Pick an individual leaflet or cusp, the supporting cords of an inlet, the surrounding lining or muscle. The view clears the current, fades neighbors and preserves the same camera and time. Names provide the same selections. Repeat the tap to release it.
- Verified on the exercise example in a 390 × 844 viewport. A point over the cords during filling selects the covering leaflet after closure. Tested controls for all eleven leaflets and cusps. The valve model has no leak or pathology assumption.

### 19 December · Valves in their tissue setting · [PR 126](https://github.com/vulbsti/BioSim/pull/126)

- The isolated valve meshes looked unconnected. A direct view along the axis showed visible gaps in the closed filling valves. The [Blender builder](../scripts/heart/build-heart-package.py) describes those source edges too. Opening an atlas artery also exposed the solid cap at the end of its mesh.
- Pulse now uses the same fitted surfaces in the section and in close-up. Follow the pale cords to their supports from the atrium, or look back through the outlet from the artery. The wall and opening move together. The [anatomy notes](PHYSICAL_ANATOMY.md) distinguish measured landmarks from the reconstructed leaflet shapes, cords, attachment and lining. The underlying model and original atlas assets are unchanged.
- Compared both poses of all four valves, frontal and angled. For each valve, 100 rays through the central 6 mm radius encounter tissue at closure. At full opening at least 98 pass through. This checks the central display geometry only. Neither contact pressure nor leakage is measured.

### 19 December · Keep a usable stomach viewport · [PR 125](https://github.com/vulbsti/BioSim/pull/125)

- The longer phone walkthrough found a 237 px stomach canvas after returning from the first bend. The wave replay needs a row of its own. Taller phones now reserve that space. The upper actions form two rows and the seven selectable structures group below the organ.
- At 390 × 844 the cut and exterior both measure 362 × 277. The active angle, handle and contraction slider stay in place. Repeated the full digestive tail of the walkthrough on the production build, including wall picking, emptying, seek, saved movement, protein and the return to the body.

### 19 December · Inspect the ridged inner wall · [PR 124](https://github.com/vulbsti/BioSim/pull/124)

- The original casts are too smooth to show trabeculae carneae. Both ventricular linings now carry branching muscle ridges fitted to the source cavities. The [contrast between coarser right and finer left apical bundles](https://pmc.ncbi.nlm.nih.gov/articles/PMC1860731/) is intentional. Their precise number, geometry and movement are illustrative. The [level of detail visible in a scan](https://pmc.ncbi.nlm.nih.gov/articles/PMC8742974/) varies.
- Ridges, the underlying wall, and the papillary muscles supporting the leaflets share the moving section. Select them in place by touch or name. The cut texture varies across the curved wall. Compare contraction and filling with the cords still in view.
- Checked closed mesh edges and the separate comparison state with the real atlas files. Checked selection, pressure changes and camera retention on the production section. A longer Body walk also found a 237 px stomach viewport at 390 × 844. Correct that before continuing.

### 19 December · Blood remains in the chambers · [PR 123](https://github.com/vulbsti/BioSim/pull/123)

- Pulse → Chambers. The same moving cut now intersects the four atlas blood spaces and the surrounding muscle. A second mask limits the section to the silhouette where the source includes longer vein stubs. The fluid leaves the underlying structures pickable.
- Compare the same wall opening across the beat. The section narrows, blood remains during closure, and the bright through-valve currents turn on separately. The [ventricular patterns](https://pmc.ncbi.nlm.nih.gov/articles/PMC10080047/) are qualitative. No velocity field or individual jet geometry is inferred. Use the readout for simulated volume.
- Checked every sampled phase at each preset, replay, section depth, supports and the separate volumes view. Valve contact and detailed myocardial motion still need review.

### 19 December · Follow the loops · [PR 122](https://github.com/vulbsti/BioSim/pull/122)

- Emptying beside Chew and Swallow opens the linked views. Switching to Protein at 45 minutes showed 10.2 g in the stomach and 9.8 g in the intestine. Returning kept the nutrient and time. Reviewed control spacing down to 320 pixels.
- The atlas bowel shares the direction and contraction clock of the first bend. Farther along the small intestine, adjacent rings alternate. Removed the earlier wave across unrelated loops. The [difference between mixing and propulsion](https://www.ncbi.nlm.nih.gov/books/NBK556137/) informed their movement. Color, distance and timing are illustrative. Each incoming rate still belongs to the whole organ. The colon has a separate clock.
- The first bend samples the section curve. Farther along, fixed guides follow the jejunal and ileal surfaces. Ambiguous locations where the atlas merges adjacent turns have reduced motion. Checked all vertices, five stations of an advancing wave, redirection to Emptying and the return route. Compared matched exterior views and reduced the gold wash that obscured the wall.

### 19 December · Reopen a cell on a phone · [PR 121](https://github.com/vulbsti/BioSim/pull/121)

- The #119 full browser walkthrough found that a linked red cell crossing looked smaller after a reload. At 350 × 640 the drawing area changed from 284 to 292 pixels tall. The recent-view controls take 38 pixels, while the camera row alone took 30. Reserve the same space with no history.
- Checked the saved spleen section and the held, stiff red cell at 42%. Before and after dimensions and poses agree at 350 × 640 and 390 × 844. The slit canvas stayed 284 and 393 pixels tall respectively. Retained the pose assertion and added a height check. The full walkthrough is being repeated on this revision.

### 19 December · Both sides of the ring · [PR 120](https://github.com/vulbsti/BioSim/pull/120)

- In [Stomach Activity](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=90&organ=stomach&view=activity&pose=0,0,1,0,0,0&angle=emptying&phase=0.68&still=1), the duodenal section sits on the body next to the atlas stomach. The same section and the straightened gastric passage supply the moving enlargements and the full views. Selecting fades the surroundings. Entering and returning preserves the selected side, camera, minute and contraction.
- At 45 minutes, the mixed meal labels follow the selected nutrient. Carbohydrate shows 32.0 g in the stomach and 21.3 g in the intestine. The water example shows 321 and 213 mL at 7½ minutes. Amounts cover the organs. The illustrated wave, color and direction do not assign these totals to a regional sample.
- Reviewed 1366, 390, 320 and short landscape layouts. Checked production pixels at the opening, closure and reopening in both windows and both enter and return paths. Verified nutrient totals, water and return addresses. The separate full #119 walk exposed a saved-camera mismatch on a spleen replay.

### 19 December · What happened to the bite? · [PR 119](https://github.com/vulbsti/BioSim/pull/119)

- In a [held wave](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1), irregular chewed pieces separate, soften and turn back on closure. The section and inside view use the same bite surfaces. Early, Mixing and Later move the experiment clock without moving the observer. Contents reports protein in long and shorter chains separately.
- [Meal MRI](https://pmc.ncbi.nlm.nih.gov/articles/PMC8539055/) and [gastric sieving](https://pmc.ncbi.nlm.nih.gov/articles/PMC6567872/) informed the choice of visibly heterogeneous contents. The pictured meal, fragment spacing and breakup times illustrate one possibility. Appearance does not determine emptying or estimate cleavage. Water has no food solids.
- On the production build at 1366 × 768 the same patch of contents changed at 1, 12 and 45 minutes and returned to the initial image at 1. At minute 12 the mixed example reported 16.42 and 4.60 g. The gland round trip kept Contents and the minute. Sampled the fragments against the wall in both views across eight phases and three times. Type check, build and 132 Body tests passed.

### 19 December · Pause the same squeeze on either side of the outlet · [PR 118](https://github.com/vulbsti/BioSim/pull/118)

- At minute 45 select **Open** under One wave. Approach the outlet and choose **Close**, scrub back, share the angle, look past the outlet and return. The minutes and recorded transfer rate stay put. Squeeze, Open and Close stop the local illustration at 39%, 68% and 92%. Continuous movement resumes from that point. The full-body wall uses an approximate fit to the same wave, including distension.
- The cut surface, passage and first bend previously used different pulses and even carried a thread of water through a closed gate. All three now use one advancing pulse with zero inlet width at closure. A 4.4 second display cycle and the illustrated travel distance compress [gastric movement](https://pmc.ncbi.nlm.nih.gov/articles/PMC5130547/). They do not measure pressure, velocity or mass per wave.
- Reviewed the exterior, cut, lumen and bend. Tested the pulse at 100 phases each for food and water. Browser coverage compares pixels at the same camera before and after an opening, a seek and a link reload. The same moment survives a visit to the first bend. The shape of each food particle is still illustrative.

### 19 December · Open the wall under your finger · [PR 117](https://github.com/vulbsti/BioSim/pull/117)

- A matched meal at 45 minutes exposed a detached exterior with missing passages. Surface now closes the same wall used for the live section. The inlet, stomach muscle, outlet and duodenum have separate selectable faces that share the deforming sheet. Both ends stay fixed as the reservoir fills. The small [vessels along the two curvatures](https://www.ncbi.nlm.nih.gov/books/NBK482334/) and the distension are illustrations. Connections and the whole body still use the registered atlas.
- Drag from closed through the cut in one gesture. A desktop browser check compares frozen pixels before and after, picks the wall on the canvas, follows the outlet and restores the cut at the same minute. Geometry checks cover the moving wall, texture coordinates and the fixed inlet. Phone review caught clipped tabs and a button covering the inlet. The controls now occupy their own rows on these views.
- The inside is still a straightened enlargement. A closed gate needs a readable moment of comparison with an open one. Food still resembles generic slurry early in a meal. The full-body signal needs a clearer visual connection to this work.

### 19 December · More room for inspection on phones · [PR 116](https://github.com/vulbsti/BioSim/pull/116)

- Local replays now measure the actual rows of controls. Use a larger tissue canvas, a bigger touch target for the opening slider and a comparison next to the clock. In portrait, a selected structure’s description takes the place of the step summary. In a short landscape window, the replay sits beside the tissue. Expand to put the controls at the side and keep time below. Choosing a step brings the picture back into view.
- Reviewed direct links and rotation with mobile Chromium emulation. At 320 × 736 the matched gland canvas grows from 137 to 224 pixels high. At 390 × 844 it measures 362 on first load and after rotating back. At 844 × 390 expanded, it grows from 154 to 276. Checked a three-row intestinal carrier, vestibular view, brain and neck labels and bone. Added tests for overlap with the canvas, horizontal overflow and keeping the active part and minute. Very short screens can still require scrolling to read the explanation. No physical handset test.
- The separate production snapshot at PR 114 passed the Body, WebGL fallback, Pulse and complete desktop and phone oxygen journeys. PR 115 passed 129 Body tests and the bone walkthrough. This change reran the targeted production browser journey and typecheck.

### 19 December · A surface can stay changed · [PR 115](https://github.com/vulbsti/BioSim/pull/115)

- Enter from Bone surface inside the breastbone or Bone at the parathyroids. The short calcium trace pauses. A representative section of a trabecula takes 150 illustrated days through contact, removal, a hollow, new matrix and mineralization. Time changes speed after day 16. Select an osteoclast or a group of builders and choose See it work to move to an active phase. The cut follows the mineral, cells and sealed space.
- [Endotext on bone turnover](https://www.ncbi.nlm.nih.gov/sites/books/NBK279134/) and [bone ultrastructure](https://www.ncbi.nlm.nih.gov/sites/books/NBK279149/) inform the sequence, folded border, mineral release and replacement. The amount removed sets a local reference of 100%. Compare 100% and 65% replacement after the same removal. The lag to hardening is set to 12 days. Dimensions, timing, cell counts and the partial refill are teaching examples. No whole-bone density estimate or conversion from one PTH or calcium result.
- Checked the sequence at 301 samples, layer heights, reversible refill, cuts, mesh limits and selection. Reviewed removal, filling and the two endpoints. Lowered the viewpoint to expose the hollow, then added a dashed guide at the old surface. Tested the phone journey back to the paused glands.

### 19 December · Follow filtered calcium across a cell · [PR 114](https://github.com/vulbsti/BioSim/pull/114)

- Parathyroids → At kidney, or One nephron → Tubule → Calcium. Inspect the lining, the fluid-facing TRPV5 pore, calbindin, calcium export and the return to blood. The section shares cut geometry with the collecting duct. The visible cells are representative of a different segment. [Distal tubule physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC4255408/) describes the route and PTH regulation.
- For each 100 parts filtered, this example returns 92 upstream. At minute 21 of the calcium experiment, 6.82 parts cross here and 1.18 go on toward urine. Hold PTH to make that 6 and 2. The band width encodes calcium in fluid. The illustrated crossing speed follows integrated relative uptake. Solute entry, buffering and export are enlarged and simplified. No estimate of regional fluid volume or urinary calcium concentration.
- Reviewed the matched wall close-ups, 320 pixel controls and a saved desktop link. Tested the inlet, outlet, progressive exposure, mesh limits and timing. A browser check compares the rendered outlet after holding PTH. Returning to the saved gland in the same session preserves magnification, selection, minute and the changed condition. On a small phone the canvas can be as little as 137 pixels high.

### 19 December · Four small glands behind the thyroid · [PR 113](https://github.com/vulbsti/BioSim/pull/113)

- Open the parathyroids from the back, pick one and cut into it. Each site uses its own BodyParts3D surface (FJ3673–76). The section fills with illustrated clusters of chief cells, fat and small blood vessels. Color indicates release and circulating hormone. See [parathyroid tissue](https://medcell.org/histology/endocrine_systems_lab/parathyroid.php).
- The same fictional one-hour ionized calcium series drives both cases. A fall releases the brake on PTH secretion. Relative blood PTH has a three-minute half-life. A slower kidney response reduces the fraction of filtered calcium lost. At minute 21 both inputs are 1.12 mmol/L, blood PTH is 2.72× or 1.00× and modeled loss is 1.18% or 2.00%. The gain, delay, range and input curve illustrate timing. No prediction of an individual's results, conversion from total calcium, feedback into the supplied series, bone or vitamin D response. See [mineral homeostasis](https://www.ncbi.nlm.nih.gov/books/NBK279023/) and [PTH physiology](https://www.ncbi.nlm.nih.gov/books/NBK621186/).
- Tested 721 paired states, hit locations on all four shells, opening and instance limits. The desktop browser checks the rendered tissue changes during a paused comparison with the camera fixed. Reviewed a saved upper gland close-up at 1366 and 375 pixels, including the comparison and step readouts.

### 19 December · Locate the source of the signal · [PR 112](https://github.com/vulbsti/BioSim/pull/112)

- Thyroid → TSH source. Pituitary → Front lobe also links to the experiment. TSH cells, blood and thyroid release are selectable on one registered view. The close section reuses the existing sagittal cut and anterior boundary of the pituitary. The thyroid fits the same coordinate frame. Three carotid segments give an arterial sample location. No direct duct joins these glands.
- [Feedback physiology](https://www.ncbi.nlm.nih.gov/books/NBK278958/) and [hypothalamic and pituitary anatomy](https://www.ncbi.nlm.nih.gov/books/NBK279126/) guide the illustration. Short portal vessels carry TRH. TSH reaches the thyroid via general circulation. The brain and pituitary respond to thyroid hormone. The local vessel network and hormone-producing cells are enlarged and illustrated. The model continues to use free T4 as a proxy for feedback. No separate TRH, deiodination or T3 kinetics. Moving color indicates direction, with brightness for the shared relative signals.
- Reviewed both output states, 320 and 375 px controls and both entry paths. Atlas checks exercise the cut, portal and pituitary hits, number of carotid pieces, gland extent, instance limits and signal direction. The initial paused direct link revealed a draw before React mounted its labels. Added a draw on readiness and a browser check that requires three live labels without advancing the clock.

### 19 December · From the follicle into blood · [PR 111](https://github.com/vulbsti/BioSim/pull/111)

- One follicle → One release. The membrane curves around a folded protein, pinches off and meets a lysosome. Cleavage releases T4. Inspect the binding site at the blood-facing surface or the space between red cells. Hold cleavage to leave the substrate inside, with the same circulation outside. The gland day is carried separately through saved views. A local replay without measured data can open directly.
- [Secretion](https://www.ncbi.nlm.nih.gov/books/NBK285550/) informs the sequence. The [builder](../scripts/molecules/thyroxine.py) reproduces the committed data from [6SCJ and 9FKN](../public/ATTRIBUTION.md). The fold uses 1,710 clusters, MCT8 uses 387 alpha carbons, T4 has 24 non-hydrogen atoms including four iodines. Only the [outward-facing binding pose](https://www.nature.com/articles/s41467-025-59751-w) is shown. The movement, relative sizes, membrane shapes and one cleavage event are illustrative. Enzyme identities, detailed digestion products, lysosome transporters and plasma protein binding are omitted. Holding cleavage has no effect on the modeled release curve.
- Checked the two traces at 101 phases, picking of the substrate and ligand, finite section and instance counts, direct reopening and a round trip from the steady gland on day 28. Inspected all six moments, both magnifications and a served 375 px comparison. The static image at the final step now shows T4 between passing red cells.

### 19 December · Which side of a thyroid cell releases hormone? · [PR 110](https://github.com/vulbsti/BioSim/pull/110)

- Thyroid → One follicle → Cell edge keeps the eight-week clock and condition. At day 21 of the temporary reduction, violet marks a stronger TSH signal at the blood-facing surface while gold at the vessel shows release below baseline. Try the steady control without leaving the cell. The inner edge faces the stored protein. Red cells illustrate flow separately.
- A [representative follicle](https://pmc.ncbi.nlm.nih.gov/articles/PMC2844129/) about 95 micrometres across. A procedural layer of 252 cells with shared borders and continuous section planes, an amber store, inner projections and a capillary network. The [organization and release mechanism](https://www.ncbi.nlm.nih.gov/books/NBK285550/) guide the display. Geometry, tint and red cell travel are illustrative. The stored amount and shape stay fixed. No estimate of local perfusion, iodine or hormone content.
- Checked cell junctions and vessel clearance, eight cut positions and direct picks of the lumen, cell, inner and outer edges, capillary and red cell. Reviewed full and close views, phone layout at 375 px, comparisons and a saved day 21 close-up on the served build. A chapter jump clears a selection to show the action. Selecting the follicle field after seeking preserves that selection on return.

### 19 December · Why can TSH rise while T4 falls? · [PR 109](https://github.com/vulbsti/BioSim/pull/109)

- [Rebuilt](../scripts/surfaces/thyroid.py) a closed section shell from [three licensed source pieces](../public/ATTRIBUTION.md) with seams. The region view retains the originals. Two moving oblique planes expose long sections and keep the bridge. Source to nearest rebuilt vertex median 0.24 mm and 95th percentile 0.46 mm before subdivision. Rebuilt volume 7,564 mm³ against the approximate signed source volume 7,583 mm³. Neither value measures an individual gland. The builder reproduces the asset byte for byte.
- [Eight-week illustration](../app/simulation/thyroid.ts) with [TSH feedback](https://www.thyroid.org/thyroid-function-tests/) and [about a week of T4 half-life](https://www.ncbi.nlm.nih.gov/books/NBK285558/). Relative to rest. Fixed binding, hourly integration, feedback gain, two-day adaptation of pituitary drive, release saturation and the day 3 to 28 capacity change are assumptions. No T3, detailed synthesis, binding variations, lab interpretation or intervention advice. Brighter rims encode release on an [illustrated follicle field](https://pmc.ncbi.nlm.nih.gov/articles/PMC2844129/).
- At day 21, TSH 2.75×, release 0.73× and free T4 0.74×. At day 28 the input changes, release jumps to 1.48× while free T4 is still 0.74×. The steady control stays at 1× for each. Checked both sides at 101 openings during development, moved full opening away from intersecting neighbors, inspected the back, exercised the controls in the browser and reopened a saved view. The 375 px view keeps all three values visible above the step explanation.

### 19 December · What does that bend do to a sensory cell? · [PR 108](https://github.com/vulbsti/BioSim/pull/108)

- The central receptor is an illustrated type II cell. Inspect its bundle, kinocilium, links, channels, base and nerve ending. Compare the left and right traces by tapping them, then follow the signal back to the head. The bundles face the same way in both samples. Both use the horizontal canal signal that drives the head scene.
- [Bundle structure](https://pmc.ncbi.nlm.nih.gov/articles/PMC6314077/), [transduction and sensory synapses](https://pmc.ncbi.nlm.nih.gov/articles/PMC6104706/) and [canal mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC6520623/) guide the sequence. The trace uses a few illustrative impulses, with spacing set by integrated relative activity. Cell geometry, gate size, release symbols and spacing do not estimate patient measurements.
- Checked both bend directions, fixed roots, shaft lengths, integrated rate and a halved eye response as a control. Production browser checks cover the cell, tips, release, same phase on return and the fallback brain menu. The earlier long browser run reached an obsolete four-button assertion after Balance was added. Corrected the expected menu and restarted on a fixed production build. Reviewed the sensor at 375 and 393 px and reopened a saved Hair tips link.

### 19 December · What moves inside a canal? · [PR 107](https://github.com/vulbsti/BioSim/pull/107)

- The [OpenEar ZETA specimen](https://zenodo.org/records/1473724) supplies the surface, reused in the same orientation for both ears. [Section landmarks](../app/body/canalPaths.ts) follow the three loops and shared limb. Inspect the vestibule, cochlea, loops, shared limb and cupula. Visible cutting and picking use the same interpolated surface attribute.
- The [direction of deflection](https://www.ncbi.nlm.nih.gov/books/NBK10863/) and [fluid mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC6520623/) inform the motion. The illustration isolates the horizontal pair during a brief turn. Duct sizes, texture motion, utricle, ridge, signal intensity and the exaggerated movement against a fixed rim are illustrative. The wall is a cast of the space in bone. The replay does not predict a response to prolonged rotation.
- Sampled radial rays against the cast caught a protrusion in the posterior duct. Refit and checked 65 sections per path with 14 rays each. Unit tests retain a subset plus triangle coverage, the common junction, deflection and the fixed rim. Checked the opening, swap, focus, reverse direction and return in the browser. A reopened link held 35%, right ear, Cupula and the sensor angle. Reviewed desktop and phone frames.

### 19 December · Keeping a point still · [PR 106](https://github.com/vulbsti/BioSim/pull/106)

- A local head turn holds experiment time. The atlas skull turns with the ears. The existing globes counter-rotate independently in the sockets and four rectus muscles follow their moving insertions. Select a structure or deliberately switch to the face view. A fixed gold dot and moving ring show gaze error.
- At 66%, a synthetic 18° turn elicits an 18° or 9° eye response. A later corrective movement brings the second example back to target. Checked the signed trajectories and both globes’ world axes, reversed the turn at fixed time in the production browser and returned to hearing. Reviewed 1366 and 375 px renders.
- The [semicircular canal mechanism](https://www.ncbi.nlm.nih.gov/books/NBK10863/), [crossed circuit](https://www.ncbi.nlm.nih.gov/books/NBK10987/) and [gain and correction](https://pmc.ncbi.nlm.nih.gov/articles/PMC5465266/) inform the sequence. Turn timing, gain, colours, nerve curves and ideal distant target are illustrative. One enlarged OpenEar specimen is mirrored for bilateral context. Halving the response changes the illustrated motor output. It cannot locate a disorder.

### 19 December · Both ends of oxygen transport · [PR 105](https://github.com/vulbsti/BioSim/pull/105)

- Exercise → **Oxygen transfer** or Paths → Oxygen → **See both ends**. One breath phase drives the lungs and representative air sac. One exercise frame drives the leg route, fibre, rates and oxygen concentrations. The circular windows select without moving the camera. Captions enter the corresponding tissues. **See blood route** compares entering and leaving samples.
- At 60% effort, minute 8, the fictional 15 and 10.5 g/dL runs carried 193 and 134 mL/L in arterial blood. Muscle outflow averaged 78 and 20 mL/L over the last 10 s. Flow × current arterial content gives 1,478 and 1,036 mL/min delivered to all skeletal muscle. The lower hemoglobin example returns 127 mL/L at 20:30. Production desktop checked selection, both entries, return, trial, recovery and the blood route. Also inspected the 375 px comparison and full body.
- [Oxygen transport](https://www.ncbi.nlm.nih.gov/books/NBK54112/) and [exercising muscle](https://www.ncbi.nlm.nih.gov/books/NBK57139/) motivate the mechanism. Arterial content and delivery are instantaneous. Muscle outflow is volume weighted. The bars share an illustrative 0–220 mL/L scale. The white marks are the paired reference. No regional alveolar uptake, single fibre demand or motion capture is implied.

### 19 December · What reaches the lining? · [PR 104](https://github.com/vulbsti/BioSim/pull/104)

- The food and water surfaces now carry different contents on their moving triangles. Roots of representative villi follow the folded surface. A travelling contact zone uses the current liquid level and the four rates for carbohydrate, protein, fat and water. Select **Uptake** to read rates and move into one villus for blood and lymph.
- Inspected the 75 g mixed meal at 24 minutes, a 600 mL drink, the empty passage and a 120 g mixed meal on desktop. Checked the lining, selection and return via one villus at 390 px. The travel bar has its own row. Unit coverage holds food constant with uptake disabled and checks that the crossing cues disappear.
- Structure follows [human jejunum sections](https://www.histologyguide.com/slideview/MHS-248-jejunum/14-slide-1.html) and [ordinary digestion](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works). The surface height, enlarged villi, particle shapes, contact highlights, motion speed and sampling density are illustrations. Readings cover the entire small intestine. The scene does not locate measured absorption or resolve fluid dynamics.

### 19 December · Retrace an investigation · [PR 103](https://github.com/vulbsti/BioSim/pull/103)

- Back and forward arrows beside zoom operate within the current experiment. One stop per location. Updating a pick, metric or angle stays at that stop. The latest time and trial follow you. A new destination after going back replaces the forward branch. A new experiment clears the list.
- Revisited the sweat pore, adrenal cortex and duct at 1366 × 768 and on a 375 px phone. The desktop trip also selects two adjacent muscles, magnifies the second one and returns to it after revisiting the gland. Clarified the medulla cell entry when the outer layer of the gland is selected.
- Type check, production build and the focused browser route passed. Reviewed the live meal views from cutaway to gland, duodenum, intestine and villus. The intestinal passage loses the sense of scale and transfer before the detailed villus section.

### 19 December · Return without a jump · [PR 102](https://github.com/vulbsti/BioSim/pull/102)

- Measured a transient change from z = 160.555 to 172.224 in all four trips from a developing blood cell back to the breastbone. Switching controls changed canvas height from 466 to 422 px before the resize callback. The new first frame uses the current dimensions. Four repeat trips returned at 160.555 without the intermediate jump.
- One saved camera per view and magnification replaces separate return rules for each route. In Heat, zoom the gland, set the cut to 64%, rotate the pore, choose salt and travel to the nephron through Paths. Hold kidney response, set the time across organs to 53 minutes and go back. Both saved angles, the cut, new comparison and later time survived in the browser. Starting Water cleared the cut and zoom.
- Type check, production build and the focused browser trip passed. The longer three-part browser check is running. A shared URL captures a single view. Camera history remains local to the current experiment.

### 19 December · Two faces of a kidney cell · [PR 101](https://github.com/vulbsti/BioSim/pull/101)

- Heat or Water → Paths → Salt → Open one pump. The left channel faces the duct. On the right a pump returns sodium to the tissue. Choose Pump → Bind potassium → Withhold ATP. Compare gold ion positions. The comparison freezes only the local example. Return to the duct or nephron at the same experiment settings.
- Four human [wwPDB structures](../public/ATTRIBUTION.md#principal-cell-of-the-kidney), 1,361 channel and 1,302 matched pump positions. The channel is an uncleaved structure. The motion, ATP chemistry, spacing and routes of the ions are illustrations. No inference from these molecules to an organ flux.
- Matched generated coordinates, type check, production build, 118 Body tests, the browser trip through the pump and duct, and a 390 px phone review. Corrected an additional outdated urine-flow expectation in the prior duct test. The broader walkthrough found a camera-distance change returning to red marrow. Resolve that with the navigation work.

### 19 December · What is left when sweat dries? · [PR 100](https://github.com/vulbsti/BioSim/pull/100)

- Heat → Skin → Gland → At the pore. At 36 °C and 48 min, 75% evaporation leaves more residue than 25% even though sodium lost in sweat is 139.2 vs 147.5 mg. The liquid that runs off carries salt away. The crystals illustrate a relative change at one pore. The amounts cover the entire body.
- Choose Salt → See salt control → Hold kidney response → At the kidneys. The comparison holds the kidney response to aldosterone at baseline, with secretion still active. In this example 1.59 vs 1.48 mg of sodium reaches urine per minute. The difference changes direction after a 600 mL drink.
- [Model 0.5.11](PHYSIOLOGY_MODEL.md#sweating-dilution-and-sodium-in-0511) counts the two routes separately. One hour after 600 mL, 305 mL of urine replaces the previous 315 mL. The 120 min total changes from 728 to 452 mL. Earlier water numbers in this log are historical. These illustrative rates are unvalidated.
- Type check, production build, 180 unit checks and the salt walkthrough passed. Reviewed the pore at 1366 × 768 and 390 × 844. The long walkthrough across all experiments is running. Test an independently rotated pose and partial cut on return.

### 19 December · Same effort, different adrenaline response · [PR 99](https://github.com/vulbsti/BioSim/pull/99)

- **Exercise → Pacemaker → Hold release steady** changes one input to the [hormone transport step](../app/simulation/endocrine.ts). The two [aortic flow strips](../app/body/RateComparison.tsx) start at the sinus node and repeat the selected minute’s solved pump cycle over the same three seconds. One peak is one ejection. The 3D view still plays in slow motion.
- In the [0.5.10 comparison](PHYSIOLOGY_MODEL.md#exercise-with-steady-release-in-0510), 60% exercise gives 123 versus 138 bpm at 8:00. The first ten seconds show very little difference. In recovery at 20:30 the pulse is 93 versus 108 bpm even though both release drives are back at baseline. Only release is held constant. Circulation, pressure feedback and metabolism still respond.
- Checks follow release, the early rise in heart rate, flow cycles, rapid jumps along the timeline, a visit to Pulse and return with the same condition and viewpoint. This comparison is fictional and cannot predict a treatment effect.

### 19 December · What starts a beat? · [PR 98](https://github.com/vulbsti/BioSim/pull/98)

- Enter Pacemaker from the heart, follow a chromaffin cell or search for the sinus node. View the [activation front](../app/body/pacemaker.ts) across the walls or look through to the [fitted conduction system](../app/body/conduction.ts). Choose the sinus node, atria, AV node, bundle of His, Purkinje fibres, lower chambers or neighboring vessels. Switch to the pump with the same ventricular volume and phase.
- The [electrical sequence](../app/body/rhythm.ts) is illustrated around the existing mechanical activation clock. The [wall and vessels](../public/ATTRIBUTION.md#where-a-heartbeat-starts) are atlas anatomy. The short fibres use surface paths on the cavity meshes. The model has no individual electrophysiology, measured ECG or arrhythmia inference.
- Checked the full heart and both magnifications at 1366 and 390 px. The selected part stays in place. Picking uses the deformed geometry at that instant, while rendering shares the Pulse shader. Checked held frame, LV volume and phase through a round trip at 60% exercise. Unit checks also cover rest and recovery.

### 19 December · One nerve impulse · [PR 97](https://github.com/vulbsti/BioSim/pull/97)

- Open **Exercise → Paths → Adrenaline → Open a granule** or choose **One cell** in the gland. Inspect the [nerve ending, cell, granule and vessel](../app/body/chromaffin.ts). At the same release step, **Block calcium** leaves the packet shut. The nerve still releases acetylcholine. Allow calcium and watch the two membranes become continuous as the contents disperse into blood.
- The [six steps](../app/body/chromaffinStudy.ts) replay one representative event. Fusion reuses the lipid membrane section. The times, sizes, spacing and gold color are illustrative. The calcium switch changes the local replay only. It has no effect on the experiment clock or on the actual release term in the model.
- Compared the full cell, nerve tip and magnified opening on desktop and phone. Checked the release order, an interrupted signal, picking inside the granule, and the position of the cloud in the vessel. Browser check covers the held frame, target switching and return to the same medulla at minute eight.

### 19 December · Where adrenaline starts · [PR 96](https://github.com/vulbsti/BioSim/pull/96)

- Inspect the [left gland](../public/ATTRIBUTION.md#the-left-adrenal-gland) on the actual cut through FJ3129 with portions of three neighboring vessels. Select a band or the central medulla, an artery, nerve or vein without moving the camera. Magnify the center or cortex explicitly. The branching nerve, fine vessels and representative tissues are illustrations.
- At 8 minutes the simulated release is 2.92× baseline, circulating level 3.02× and heart rate 138 bpm. At 20:30 these are 1.00×, 2.82× and 108 bpm. Release and circulation have different clocks. Whole-body hormone values do not measure a single gland. No androgen output is modeled.
- Tested ray hits on both sides of a half cut, the timing of secretion vs blood, and the slower aldosterone response to heat and water. Reviewed on desktop and phone, including camera preservation and the handoff to the pump.

### 19 December · Mixed-meal cross-check · [PR 95](https://github.com/vulbsti/BioSim/pull/95)

- The full walkthrough caught an outdated reading in the fat route. Ran the same meal and half-lipase control at the parent of PR 91, PR 91 and PR 94. [More intestinal protein](PHYSIOLOGY_MODEL.md#mixed-meal-coupling) increases the shared digestive drive. The changed values start at 0.5.8. Exercise recovery leaves them unchanged.
- All six cases reconcile to 18 g at one hour. Check the named lymph reading, its zero without dietary fat, the value after reload and the reserve in mg in the browser. The model balance tests still check each interval independently.

### 19 December · After effort stops · [PR 94](https://github.com/vulbsti/BioSim/pull/94)

- The previous resistance reset at exercise end pushed mean pressure to 155 mmHg after 30 seconds in the 60% case. [Model 0.5.9](PHYSIOLOGY_MODEL.md#exercise-transitions-in-059) gives systemic conductance and flow weighting in muscle a shared gradual response. It preserves the existing steady state rules.
- At 20:00 → 20:30 the pulse goes 139 → 108 bpm, muscle flow 7.64 → 4.69 L/min, pressure 105 → 90 mmHg. Muscle demand already dropped at the stop. At 40 minutes flow is 0.95 L/min. The assumptions are illustrative. Checked 10, 60 and 90% efforts, blood and tissue oxygen accounting and the reading on the exercise screen.

### 19 December · From the pylorus around the pancreas · [PR 93](https://github.com/vulbsti/BioSim/pull/93)

- Use Past the outlet from either stomach view or First bend from Passage. The fitted [section](../public/ATTRIBUTION.md#the-first-bend-of-the-small-intestine) uses cross-sections along FJ2564 and FJ2573, the pancreatic surface and two duct meshes. The last part of the duct join, layers, folds, papilla, local motion and liquid colors are illustrations.
- The ring uses the stomach's contraction phase. Its outgoing grams or millilitres per minute equal the intestinal input. Pulses mix with the contents at the duct opening. Aggregate signal and release govern the visual cues. No pH, secretion volume or regional passage time is estimated.
- Verified a closed vs open ring, a pulse downstream and no intestinal contents at minute zero. Reviewed the mixed meal at 24 minutes on desktop and 390 px, and water at zero, 12 and 114 minutes. Checked that selection keeps the camera fixed and the trip through ducts and folds returns to the stomach at the original time and angle.

### 19 December · A pair crosses together · [PR 92](https://github.com/vulbsti/BioSim/pull/92)

- Enter PepT1 from the protein path, the lining or trypsin. Magnify the pocket and release. At 77%, hold the carrier closed to keep the peptide away from the enzyme below. Unlock it and continue until the bond breaks inside the cell. The membrane cut leaves the peptidase intact.
- [Reference data](../public/ATTRIBUTION.md#one-dipeptide-at-the-intestinal-lining) support the first three shapes and bound pair. Inward movement, proton trajectory, release and intracellular enzyme are illustrations. This is one example of absorption. The lock has no effect on total uptake.
- Checked the three aligned traces, side of release, bond order, closed control and selection in place. The browser walk checks return from the release view through trypsin and back to the villus at the same meal minute and comparison.

### 19 December · Protein digestion before uptake · [PR 91](https://github.com/vulbsti/BioSim/pull/91)

- In 0.5.8, the stomach hands over intact and partly cleaved protein. Intermediate fragments need further cleavage in the intestine. Only the ready pool feeds the portal route. See the [model notes and assumptions](PHYSIOLOGY_MODEL.md#dietary-protein-in-058). A control with no effective protease retains the protein in the gut even though gastric cleavage has occurred.
- Trypsin in the passage or pancreas ducts shows the [1TRN fold and a synthetic chain](../public/ATTRIBUTION.md#a-peptide-at-human-trypsin). The red link breaks after lysine. Fewer surrounding encounters succeed at half activity. The single foreground cut is enlarged and compressed. Counts encode relative activity. A paused cycle does not spend another gram of the meal.
- The 24 minute comparison gives 3.49 versus 1.88 g ready. Later the order of instantaneous uptake can reverse. Checked the 350 px view, direct picks, scrubbing, the empty state, matched cuts, molecular display, uptake route and mass identities. The production oxygen walk after PR 90 passed at both 1366 and 390 px.

- A legacy mixed-meal check with 25 g protein, 20 g fat, 350 mL water and 600 mg sodium alongside the 75 g carbohydrate now produces a slower GLP-1 and portal insulin rise. Against resting portal insulin, 0.5.7 gave 2.001× at 30 minutes. In 0.5.8 this is 1.942× at 30 and 2.063× at 45. Keep a strong 30 minute response and the twofold test later in the same run. These ratios are regression checks, not physiological targets.

### 19 December · Keep the chosen side of the heart · [PR 90](https://github.com/vulbsti/BioSim/pull/90)

- The full Body and Pulse walks passed after Paths. The separate oxygen walk caught a reversed camera after turning the heart, inspecting ejection and returning to Body. The resize observer could consume the saved pose before the atlas loaded. Apply it once the pump view has its fitted bounds.
- The regression test delays a model response and checks exact angle, target, heartbeat phase, output and effort on the return. The desktop route passed with the delay.

### 19 December · Reflux and the lining · [PR 89](https://github.com/vulbsti/BioSim/pull/89)

- From Swallow or Stomach → Inlet, enter a representative section, move the cut, select the muscle, sensor and folds or look down the passage. One fictional 40 s event plays locally. Neither liquid nor swallowed saliva enters the meal ledger. See [mechanisms](https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/symptoms-causes), [two stages of clearance](https://pmc.ncbi.nlm.nih.gov/articles/PMC7679330/) and [probe placement](https://pmc.ncbi.nlm.nih.gov/articles/PMC6894004/).
- At 24 s most liquid has returned to the stomach and the film remains. The fictional pH observation reads 2.7. Neighboring two-second readings interpolate. At 34 s the sample is absent. The trace and reading both show a gap. Only a separate prior [endoscopy finding](https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/diagnosis) produces the local break in the lining. Symptoms alone change no geometry.
- Checked paired meshes, camera and cut on return, the raised liquid and rinse from the side and above, and a 350 px phone viewport. The junction shape, film tint, timings, clearance, distension, probe and finding geometry are illustrative. The diaphragm is omitted. A single pH trace cannot determine an opening pressure or tissue injury.

### 19 December · Read a process across organs · [PR 88](https://github.com/vulbsti/BioSim/pull/88)

- Paths opens a shared body projection and timeline for a process in the current experiment. One slider reads all rows together. Values and paths use the same snapshots and units as the tissue inspector. A missing first interval stays blank. The row curves scale independently. The highlights mark places, not the route of an actual vessel.
- Select Carbs, Protein or Fat in a mixed meal or follow Insulin, exercise oxygen, muscle contraction, blood cells, water, cooling and ADH. Enter a stop without resetting the experiment. One-off local replays keep their own clocks. Rebuild five new projections with [locations.py](../scripts/surfaces/locations.py).
- The browser check changes time while crossing a mixed meal, fat dispersal, insulin and the villus. It checks a phone layout and Escape. The longer walk now uses the narrow-screen swallow comparison after its resize instead of reaching for a collapsed desktop control.

### 19 December · Start at the tissue · [PR 87](https://github.com/vulbsti/BioSim/pull/87)

- A direct link to a self-contained scene such as the stomach, villus or collecting duct now defers the anatomical download, construction and vessel network until a view needs them. Scenes that use specific reference meshes still load them on entry. Include the dependency in [specimens](../app/body/specimens.ts) when adding a scene that uses atlas parts.
- The same fresh browser probe of a mixed meal cutaway at 24 min reported 45.23 MB across 48 resources before and 2.67 MB across 12 after. One run reached the scene in 6.7 s before and 4.1 s after. Server load varies. The model still computes the meal and comparison. Whole-body startup remains a separate cost.
- Type check and production build passed. A focused browser check verifies zero model requests while entering, selecting and stepping inside the stomach. Returning restores 68% opening and the same camera. Stepping out to the stomach loads anatomy and keeps 24 min on the clock. The full browser walkthrough is a separate check.

### 19 December · How ADH adds channels · [PR 86](https://github.com/vulbsti/BioSim/pull/86)

- From the collecting duct, ADH binding shows one local response. On the blood side a peptide binds to the receptor. A relay leads a vesicle to the other surface. Four channel complexes move with its membrane as it flattens and water comes through. No binding holds the sac inside. The body clock and urine output stay unchanged.
- [V2 receptor, bound vasopressin and G protein](https://pmc.ncbi.nlm.nih.gov/articles/PMC8324844/) use 7DW9, with 278 receptor and 238 G alpha Cα positions. AQP2 reuses 4NEF. Separation of surfaces is compressed, the receptor enlarged. Only the bound structure supplies the placement. The [signaling relay](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243240/), timing, fusion and water are teaching illustrations.
- Verified extraction, five stages, the two different outcomes, unchanged frame, screen layouts on desktop and phone, type check, build, 101 Body tests and a production browser path into AQP2 and back to the duct.

### 18 December · Water regulation from outside · [PR 85](https://github.com/vulbsti/BioSim/pull/85)

- Open ADH response in Water or Heat. Existing tissue scenes run in two live windows attached to the pituitary and a kidney. Select in place, enter either site or inspect the bladder. Arteries show relative circulating ADH, the gold path follows urine from both kidneys. These are regional signals, with no particle tracking through mixed water.
- At 12 min after 600 mL the synthetic release drive is 0.16×, arterial ADH 0.73× and urine 1.50 mL/min. At 60 min the bladder contains 314.8 mL. At 48 min in 36°C heat the drive is 2.01×, arterial ADH 1.86× and urine 0.53 mL/min. The bladder also collects water from other sources.
- Reviewed both sizes and both contexts, selection and return, 100 Body tests and a production browser path through the two tissues and bladder. The windows reuse the same frame and GPU context.

### 18 December · Water through AQP2 · [PR 84](https://github.com/vulbsti/BioSim/pull/84)

- Move from the collecting duct to a membrane patch. Look at a single file of water molecules from the side or compare the four channels from above. Select the tagged molecule, filter or center. Compare with balanced movement at the same instant. No gradient affects the magnification only.
- The four chains use 940 alpha carbons from [human AQP2, 4NEF](https://pmc.ncbi.nlm.nih.gov/articles/PMC4035913/). Reproducible coordinate extraction and attribution accompany the scene. The water motion, orientation, membrane and timing are illustrations. No permeability calculation or molecular dynamics.
- Checked the desktop and phone scenes, type check, production build, 100 Body tests and the browser path through the two viewpoints, filter selection, local comparison and return with preserved time.

### 18 December · Water in the duct or back in blood · [PR 83](https://github.com/vulbsti/BioSim/pull/83)

- A longitudinal window opens along a collecting duct. Gold shows the changing current, blue shows water crossing selected sites on the lower wall. The far lining, open edges and lumen share a profile. The close-up separates the two cell surfaces and the adjacent capillary. Select the central cell in place.
- At 12 min and 60 min after the same 600 mL drink, model ADH falls from 0.73× to 0.09× and combined urine flow increases from 1.50 to 10.88 mL/min. The surface response uses the same display rule as the nephron. The presumed outside osmotic gradient, number of sites, width of the gold core and colored transfer are illustrative. [Collecting duct principal cells](https://pmc.ncbi.nlm.nih.gov/articles/PMC4284417/).
- Checked covered, part-open and exposed picks, transfer endpoints, water and heat, a 390 px viewport and return to the same phase. The blue wash replaced solid tracks that looked like internal pipes. No segment rates or individual channel measurements.

### 18 December · From brain to kidney · [PR 82](https://github.com/vulbsti/BioSim/pull/82)

- FJ1760, FJ1808 and FJ1796 share a sagittal cut. Open the stalk, select the hypothalamus, axons, lobes and capillaries. Magnify the lobe and inspect the nerve endings. [Endotext](https://www.ncbi.nlm.nih.gov/books/NBK279157/) informs the connection. The lobe boundary, fibers, timing and small vessels are illustrative.
- Show the existing model's osmolarity, secretion and circulating ADH separately. At 12 min after 600 mL of water the release falls to 0.16× while arterial hormone remains at 0.73×. At 30 min in 36°C air they reach 1.74× and 1.53×. Brighter and more frequent activity represents a stronger release drive. These are synthetic model outputs with different clocks for display and the experiment.
- Checked the cut, picks, a 375 px phone layout, the hormonal lag and the same-time move to a nephron and back. No regional firing measurements, absolute hormone concentrations or independent local water flux.

### 18 December · One swallow, three angles at once · [PR 81](https://github.com/vulbsti/BioSim/pull/81)

- Route now shows a moving close-up and a stationary inlet on the same body. Both reuse the meshes, selection, cut and clock of the main view. Follow translates the camera and its target together. Mouth, Inlet view and Route retain independent poses.
- The sip now pours into a basin clipped from the real FJ2564 triangles with a horizontal cap at the changing water level. This exposed and replaced a flattened approximation which appeared to extend beyond the wall. The illustrative sip and normal or late opening do not alter the dose.
- Checked a bite at 1.4, 4.4 and 8.3 seconds, a sip on a phone viewport, side and upper views of its arrival, the pool against the source contour under both timings, return framing and handoff to minute zero. The timing and motion remain illustrative. No local pressure or fluid solver.

### 18 December · Living surface of a villus · [PR 80](https://github.com/vulbsti/BioSim/pull/80)

- One villus → Open villus. An [adjustable wall](../app/body/villusWall.ts) wraps around the loop. The fully closed surface has 680 illustrative absorptive cells, 58 mucus-producing goblet cells and a raised brush border. The shapes follow the [columnar epithelium](https://histology.siu.edu/erg/GI022b.htm). Numbers, spacing, vessel arrangements and solute sizes are illustrations.
- [Transfer paths](../app/body/villusFlow.ts) follow the cut edge through the cell and end on an actual point on the blood loop. The gold rings, peach shapes and fluid reflect the existing model’s aggregate rates. Fat packages take a different path into the lacteal. Selection and return preserve a partial cut.
- Checked 9 cross branches, 24 interconnections, the vessel endpoints, the view from the side, a closed surface and the same center ray reaching the interior once open. The isolated server Chromium session at 375 × 812 reported 38 animation callbacks/s closed, 40 part open and 51–60 open. A concurrent run was slower. These numbers do not establish performance on phone hardware.

### 18 December · Last sugar bond and entry into a cell · [PR 79](https://github.com/vulbsti/BioSim/pull/79)

- Pancreatic amylase → Follow maltose. Alternatively, in One villus select Brush border → Enter lining. The final link breaks and one glucose and two sodium ions enter through SGLT1. Try No sodium at the last step. The earlier cut persists but both sugars stay outside. This is a local demonstration. Cell entry precedes basolateral exit toward blood.
- [Maltase](https://pmc.ncbi.nlm.nih.gov/articles/PMC4875297/) and [sodium-coupled entry](https://pmc.ncbi.nlm.nih.gov/articles/PMC8308647/) use [four reference structures](../public/ATTRIBUTION.md#intestinal-brush-border). The [carrier](../app/body/cotransport.ts) moves corresponding ribbon sections between three poses. Ion paths and intervals are schematic. The experiment still solves aggregate carbohydrate uptake.
- Tested carrier scale, occlusion, release, no delivery in the sodium-free illustration and persistence of the cut and pose. A phone pass found the slider under the structure buttons. Separated the rows and checked widths from 320 to 1230 px. The preceding full Body, heart and oxygen walkthroughs also passed.

### 18 December · What saliva and pancreatic juice can cut · [PR 78](https://github.com/vulbsti/BioSim/pull/78)

- Chew → Split starch. At the last step, switch cutting off and on. The same five rings stay together or leave as maltotriose and maltose. Neither case has free glucose. The pancreatic route shows a second sample of the same length later in digestion. Follow it from saliva or Villus → Amylase.
- The [amylase viewer](../app/body/amylase.ts) uses two different 495-residue traces, catalytic side chains and an illustrative five-ring fragment. [Coordinate sources, reconstruction and limits](../public/ATTRIBUTION.md#salivary-and-pancreatic-amylase). The [role of both enzymes](https://pmc.ncbi.nlm.nih.gov/articles/PMC10867469/) and a [five-site cleavage example](https://pubs.acs.org/doi/full/10.1021/bi9921182) inform this replay. The comparison suppresses cutting, with binding unchanged. This is an example, independent of measured salivary activity or the amount of starch in the meal.
- Checked all four bridges at 51 positions between the extended and fitted chain. Checked a frozen pair of views at the same angle, site selection, return to saliva and phone navigation at 375 × 812. Earlier angles hid the sugar in the groove. The current angle faces its opening and the free rings turn toward the viewer.

### 18 December · Mouth to throat · [PR 77](https://github.com/vulbsti/BioSim/pull/77)

- Meal → Chew. Open the cheek, pick the tongue, either tooth group, food, mandible or saliva. The upper teeth fade late in the replay so the bite stays visible and clickable. Swallow this bite → Jump to entry → Back to chewing preserves the selected part and local time.
- BodyParts3D supplies 28 teeth, jaws, gums, tongue and two pairs of glands. The [chewing scene](../app/body/chewing.ts) samples upper and lower teeth to deform a common volume cut into 19 irregular portions. Look at 6%, 20%, 55% and 100%. The lower row rises, the bite compresses and its center moves from about 23 mm left of the midline to within 2 mm of it.
- Checked the six stages from the side and the handoff at 390 × 844. Cheek, muscles and precise contacts are incomplete. The terminal parotid duct, saliva, jaw motion, tongue lift and food behavior are illustrative. The [process](https://pmc.ncbi.nlm.nih.gov/articles/PMC2597750/), [tongue motion](https://pmc.ncbi.nlm.nih.gov/articles/PMC9942923/) and [glands](https://www.ncbi.nlm.nih.gov/books/NBK237/) inform the sequence. It adds no mass to the experiment.

### 18 December · Return to the place you were investigating · [PR 76](https://github.com/vulbsti/BioSim/pull/76)

- **Link to this view** sits with the camera controls. It uses the current fictional inputs and route, a camera relative to fitted bounds, and supported local controls. Select and copy manually if the browser denies clipboard access. New angles fit the receiving screen. The link carries the active scene, not the camera history of every previous one. Continuous illustrative motion may restart.
- A round trip through bone originally reset a 64% spleen opening to 100% and lost both the rotated section and rotated exporter views. The former test returned to the default pose and could not detect this. The replacement turns and zooms the actual viewer, checks the partial opening and returns through the sequence. Linked parent views survive a cross-organ transition.
- Checked reopening a 61% spleen section with red pulp selected and a stiffer cell paused at 42% on desktop and a 360 px phone. Invalid coordinates, impossible zoom and non-finite fractions are ignored.

### 18 December · Find a place to start · [PR 75](https://github.com/vulbsti/BioSim/pull/75)

- A fresh visit exposed five consecutive blood scenes after the first stomach entry. The new first screen includes a stomach section, gas exchange, spleen, ear, islet, sweat gland, contraction, intestinal lining and red marrow. Each uses the actual scene in the link. Keep a text link for every activity, no duplicates, and preserve filtering, keyboard entry and in-place selection.
- A first pass generated only five previews in 17 seconds on the test browser. A build can now prepare the images [once](../README.md#images-for-explore) outside the checkout. The preview set loads only on opening Examples. Without precomputation, links appear immediately and the worker fills the images where supported.
- With the prepared set, observed nine loaded images 60 ms and 45 ms after the click at 1366 and 390 px on the test host. Both visits opened the stomach at 24 minutes. Those measurements exclude the initial page load and remote network latency. Checked search, keyboard navigation and keeping an existing comparison.

### 18 December · From circulating iron to an oxygen-binding site · [PR 74](https://github.com/vulbsti/BioSim/pull/74)

- Inside a red marrow island, choose **Make heme**. Two carriers enter a membrane pocket. The pocket closes, acidifies and releases iron. Watch a highlighted ion reach a mitochondrial ring while the empty carriers recycle. Follow **Carry oxygen** to compare blood from the lungs with blood after the tissues. Back restores the local replay.
- The [3S9L complex](https://www.rcsb.org/structure/3S9L) supplies 2,279 resolved positions and two iron sites, one per carrier here. The final chain and heme share coordinates with the [2DN1 oxygen view](https://www.rcsb.org/structure/2DN1). See [asset notes](../public/ATTRIBUTION.md#iron-export-and-transport). The [transfer mechanisms](https://pmc.ncbi.nlm.nih.gov/articles/PMC5607108/) involve intermediate compartments, transporters and enzymes. The drawing combines these steps and enlarges the ring. The exact route from endosome to mitochondrion remains under study.
- Checked the highlighted ion at seven frames including a reverse seek, measured the globin ribbon’s height against the membrane, and traced an oxygen sample back to the original island. This represents one possible use of iron. The circulating blood sample comes from the experiment. No change to ferritin, cell production or oxygen capacity is inferred from this replay.

### 18 December · One red cell forms · [PR 73](https://github.com/vulbsti/BioSim/pull/73)

- Open Bones → Marrow → Inside marrow or search for “red cell form”. Inspect the large cell at the center of the island, the young cell beside it or its nucleus. On **Show step**, the selected feature stays highlighted. Each numbered step restores the whole scene.
- Watch the shared surface narrow, the nucleus separate into a membrane-bound package on the left and the macrophage receive it. The young cell crosses the sinus on the right. Other cells keep flowing as the new cell gradually adopts a biconcave shape. See [island organization](https://pmc.ncbi.nlm.nih.gov/articles/PMC2481536/), [enucleation](https://pmc.ncbi.nlm.nih.gov/articles/PMC3383020/) and [reticulocyte maturation](https://pmc.ncbi.nlm.nih.gov/articles/PMC4987209/).
- Checked all six frames, picked both objects through separation, scrubbed backward, returned to the cut from the nested route and checked the crossing on a 390 px phone. Preserved the existing oxygen result for a general “red cell” search. Sizes, timing, contact and colors are explanatory. Several days and sites are combined and earlier divisions are omitted. No lab value predicts an individual cell’s development.

### 18 December · Into the breastbone · [PR 72](https://github.com/vulbsti/BioSim/pull/72)

- From Bones → Marrow, slide the opening along the sternum. Pick the shell, beams, blood-forming tissue, fat, supply arteries and drainage sinuses. At iron export, only the free gate shows **To red marrow**. A blocked gate offers a return to the free example first.
- The external section follows BodyParts3D FJ3178. Two small defects in the surface are welded before subdivision. Checked that every edge has two faces, that 109 cuts find a section and that picks change with the cut. A direct visit and a round trip from the gate exercise different return paths. Checked the gate route on a 390 px phone.
- [Adult marrow sites](https://www.ncbi.nlm.nih.gov/sites/books/NBK279193/) and [bone tissue](https://www.training.seer.cancer.gov/anatomy/skeletal/tissue.html) guide the section. Trabeculae, vascular paths, tissue mix and motion below the surface are illustrative. Only the pulse follows the current experiment. No individual marrow production rate or iron delivery is inferred.

### 18 December · Which clock am I controlling? · [PR 71](https://github.com/vulbsti/BioSim/pull/71)

- **Crossing**, **Recycle iron** and **Trace iron export** each use the [same local transport](../app/body/SceneReplay.tsx). A local replay takes over the timeline and replaces unrelated whole-body readings. It names the paused experiment and leaves the body at the same minute. Replays retain their own positions across nested views.
- The [numbered steps](../app/body/replaySteps.ts) describe what to see at the current instant. Switching a condition changes the explanation at that instant. A step opens the complete event and clears any previous tissue highlight. **Show step** moves to a selected structure’s own action with that structure highlighted. The time scale is illustrative.
- Checked the desktop trip from a body to a red cell, a macrophage and an exporter and back. Scrubbing the nested event leaves the parent and experiment untouched. Verified independent play, pause, restart and seek while enlarged. On 360 and 390 px touch screens the list opens under **All steps** and returns to the scene on selection. All 90 Body tests passed at this checkpoint.

### 18 December · Does the iron leave the cell? · [PR 70](https://github.com/vulbsti/BioSim/pull/70)

- **Trace iron export** follows one ion in a cut through a macrophage membrane. Compare **Free gate** and **With hepcidin** at the end. In the first case, the tracked ion leaves the exporter, oxidizes and joins the other iron on the carrier in blood. With the peptide bound it stays at the transporter. Carrier movement and camera are identical.
- [Extracted traces](../scripts/molecules/iron.py) follow [human apo ferroportin](https://www.rcsb.org/structure/6W4S), [hepcidin-bound ferroportin](https://www.rcsb.org/structure/6WBV) and [diferric transferrin](https://www.rcsb.org/structure/3V83). See [attribution and omissions](../public/ATTRIBUTION.md). The [motion](../app/body/ferroportin.ts) illustrates [direct obstruction of export](https://pmc.ncbi.nlm.nih.gov/articles/PMC7906036/) and [oxidation and loading](https://pmc.ncbi.nlm.nih.gov/articles/PMC2913068/). Membrane, paths, large iron markers and timing are illustrative. It omits the enzyme and long-term removal of the exporter.
- Checked the four backbone lengths, site spacing, marker hits, absence of loading with hormone and final marker position at a carrier binding site. Compared matching desktop and 360 px phone views, including selecting the signal then switching it off. The signal is a local example. No systemic transport rate, iron balance or hormone level is inferred.

### 18 December · How is the iron recovered? · [PR 69](https://github.com/vulbsti/BioSim/pull/69)

- Choose **Recycle iron** from a red cell crossing. This is a separate worn cell recognized for removal. A delayed cell is not assumed to be destroyed. Seek the replay or select a structure and use **Show step** to visit its event. Return to the same crossing, camera, comparison and phase.
- The [cut membrane](../app/body/engulf.ts) forms a cup and seals around the cell. A sight line across the normally open side gains two wall intersections before digestion begins. [The pocket](../app/body/macrophage.ts) moves into the cytoplasm, lysosomes fuse, the disc fragments and one magnified heme ring emerges. It starts with the previously credited [2DN1](https://www.rcsb.org/structure/2DN1) alpha chain. The opening at the alpha bridge, pigment and separation of iron are visual simplifications. Co-products, enzyme steps and chemical intermediates are omitted.
- Grounding includes [macrophage iron processing](https://pmc.ncbi.nlm.nih.gov/articles/PMC6316009/), [heme transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC3582031/), [heme breakdown](https://pmc.ncbi.nlm.nih.gov/articles/PMC4571939/) and [uncertainty about red cell clearance](https://pmc.ncbi.nlm.nih.gov/articles/PMC8006275/). No cell age, splenic removal rate or systemic iron balance is computed.
- Checked closure and reversible scrubbing on the meshes, the timing of the organelles, iron separating from the ring, touch controls at 360 px and the nested return. Two six-second desktop samples of the wrapping motion went from 218 to 264 frames after reducing surface work. These are local measurements.

### 18 December · How can a red cell fit? · [PR 68](https://github.com/vulbsti/BioSim/pull/68)

- Open a spleen section, select **Red pulp** and choose **Follow a red cell**. At 50%, a narrow waist links two bulges of the same cell. Switch to **Stiffer**. The leading edge presses into the gap but the disc stays on the cord side. The comparison preserves phase, point of view and target. Replay stops on the outcome. Back restores the parent selection and cut.
- [Red cell](../app/body/redCell.ts) starts from the [Evans–Fung profile](https://pmc.ncbi.nlm.nih.gov/articles/PMC3618864/). [The channel](../app/body/filtration.ts) uses the wide reference gap in [Pivkin et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4948333/), 1.2 × 4 µm through 1.89 µm of wall. The far side, support bands and surrounding cord are cut away in part. See also [observed crossings](https://pmc.ncbi.nlm.nih.gov/articles/PMC3062417/).
- A single mesh redistributes volume across the opening. An independent triangle integral checked both paths at 101 positions each. Volume stayed within 0.02% of the incoming disc, area within 3.5%, and the membrane stayed inside the aperture. Checked hits in the wall, cord and channel, desktop replay, return, a direct touch on the waist and active comparison styles at 390 px.
- The motion is an illustration. Pressure, clearance probability, membrane forces and time to cross are unmodeled. No deformability, survival or iron recycling is inferred from ferritin, hemoglobin or the current exercise setting.

### 18 December · Where does the blood go inside the spleen? · [PR 67](https://github.com/vulbsti/BioSim/pull/67)

- **Spleen → Section** moves the cut across [the organ](../app/body/spleen.ts). The [two cut faces](../app/body/incision.ts) follow the reference triangles. Picking applies the same clipping planes as rendering. A tap selects the capsule while closed, then the feature exposed beneath it. The chips can also reveal a covered target.
- The shell and three vessel surfaces near the hilum come from BodyParts3D. [Internal branches and pulp](../app/body/pulp.ts) are a spatial illustration of [human splenic microanatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC4479533/) and [function](https://www.ncbi.nlm.nih.gov/books/NBK537307/). Small pale islands sit near arterial branches. An outward pulse follows the heart rate and venous highlighting travels toward the hilum. Color, relative scale and transit are illustrative. There is no estimate of splenic flow.
- Compared the closed, partly open and open section. Five sight lines hit the capsule when closed and distinguish four underlying tissues once open. Checked the moving contour at 101 positions, selection without camera travel, return to the organ and reveal on a 390 px touch screen.

### 18 December · Where is this organ? · [PR 66](https://github.com/vulbsti/BioSim/pull/66)

- **Explore → Locate** searches 18 locations without changing the experiment. The [front map](../scripts/surfaces/locations.py) projects the underlying atlas. Select a name to highlight the organ in place, then enter. For the eight additions, switch between neighboring translucent tissue and isolation at the same camera and time. **Find nearby** returns to body scale.
- The [landmarks](../app/body/landmarks.ts) bring the spleen, thymus, gallbladder, adrenal pair, thyroid, four parathyroids, pineal and pituitary into the main body. Subdivision and procedural color soften the reference surfaces. The map discards depth, highlights small targets and uses the same reference anatomy, with no individual registration. [Attribution and rebuild](../public/ATTRIBUTION.md).
- The gallbladder opens into **Secretions** and onward to digestion. The other additions show anatomy and function text only at this checkpoint. The main timeline remains the current experiment. No gland-specific reading, secretion, immune status or growth is implied.
- Checked **adrenal** search and the return pose on desktop and phone. Surface tests check nearby meshes, isolation and all eight atlas targets. See the NCI overviews of [thyroid and parathyroids](https://training.seer.cancer.gov/anatomy/endocrine/glands/thyroid.html), [adrenals](https://training.seer.cancer.gov/anatomy/endocrine/glands/adrenal.html), [pineal and pituitary](https://training.seer.cancer.gov/anatomy/endocrine/glands/pituitary.html), [spleen](https://training.seer.cancer.gov/anatomy/lymphatic/components/spleen.html) and [thymus](https://training.seer.cancer.gov/anatomy/lymphatic/components/thymus.html), plus [NIDDK on bile](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works).

### 18 December · Which blood vessels serve an organ? · [PR 65](https://github.com/vulbsti/BioSim/pull/65)

- The [whole-body flow layer](../app/body/flow.ts) maps each vertex to its own vessel's signed route. Moving highlights live on actual surfaces. Activating **Vessels** opens Activity. Choose lungs, heart muscle, brain, kidneys, gut to liver or peripheral tissues. **See route** is deliberate travel. Tap a vessel, try **Close-up**, then return through the same selection, region and camera. Parts and search still work.
- [Organ flow shares](../app/physical/vessel-flow.ts) supply the region total in L/min. They also set branch brightness. The pulse and slower return are compressed for visibility. Red and blue distinguish richer and poorer oxygenation, including the reverse association with artery and vein in the lungs. These colors do not measure saturation or local speed. Trunks can serve multiple tissues. The peripheral bed combines muscle, skin, fat and endocrine flow. The gut reading excludes the liver's separate arterial supply.
- 3,005 of 3,672 graph segments mapped to displayed wall vertices with nonzero flow at rest and a supported chain. Disconnected, inferred, absent or zero-flow segments receive no animated signal. Geometry is still incomplete, especially at the great vessels, small branches and contact with tissue. The brain has no connected venous path in the graph. Grounding includes [NHLBI circulation](https://www.nhlbi.nih.gov/health/heart/blood-flow), [kidney supply](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work), [portal anatomy](https://www.ncbi.nlm.nih.gov/sites/books/NBK554589/) and [brain supply](https://www.ncbi.nlm.nih.gov/books/NBK11042/).
- The renal trace lit 243 mapped segments and read 1.11 L/min at minute 8 of 60% effort. Verified selection of the descending thoracic aorta and both return poses, plus phone framing. Tests check reversed pulmonary colors, frozen phase, no flow with zero input, and exclusion of a cerebral vein whose ancestor is detached.

### 18 December · Where does the muscle use ATP? · [PR 64](https://github.com/vulbsti/BioSim/pull/64)

- **Use → Contraction** or **Open motor → ATP use** opens [one working unit](../app/body/sarcomere.ts). Pick a strand, an end plate or a myosin head. Scrub through calcium exposure, the staggered pulls, ATP binding and release. In **Relax → Pull**, the illustrative distance between Z discs drops from 2.85 to 2.45 µm and overlap increases. Actin and myosin keep their lengths. ATP lets a head detach. Motion is slowed and the molecules stand for populations.
- **Knee → Sarcomere** uses the same surfaces with separation driven by normalized extension. Straightening shortens this sample. Adding the cuff changes joint demand while leaving overlap unchanged at the same angle. Neither a local calcium signal nor ATP use is inferred from position, whole-body demand or the isolated ATP motor. Both replays leave the experiment clock alone.
- See [sliding filaments](https://www.ncbi.nlm.nih.gov/books/NBK559006/), [molecular motors](https://www.ncbi.nlm.nih.gov/books/NBK26888/), [myosin length](https://journals.physiology.org/doi/full/10.1152/advan.00152.2018) and [thin filament variability](https://pmc.ncbi.nlm.nih.gov/articles/PMC3287155/). A small [human vastus lateralis study](https://pubmed.ncbi.nlm.nih.gov/27481293/) informs the direction of change with knee flexion only. The replay's range, speed, spacing and head count are illustrative.
- Tests compare the actual extents of the end plates, actin and myosin. The browser exercises the slider and ATP seek, selects myosin in place and returns to the previous opening and minute. The knee traversal also checks angle and load on return.

### Inside mitochondria and their motors · [PR 63](https://github.com/vulbsti/BioSim/pull/63)

- In Use or Muscles → Fibres choose Inside mitochondria. Open the two membranes, inspect a folded crista and choose One fold. Complex IV is at left. Blue oxygen pairs separate and water leaves. Amber protons accumulate below the membrane. At right ATP synthase uses the gradient to turn a shaft inside a fixed head. Select the motor or open it, select Rotor, remove the gradient, then restore it. This local example shows synthesis only. It leaves the body experiment alone. The two cuts, camera poses and structure selections are independent across the levels.
- [Mitochondrial organization and coupling](https://www.ncbi.nlm.nih.gov/books/NBK9885/), [synthase rows](https://pmc.ncbi.nlm.nih.gov/articles/PMC2323265/), [oxygen reduction](https://pmc.ncbi.nlm.nih.gov/articles/PMC6203177/) and [rotor mechanism](https://pmc.ncbi.nlm.nih.gov/articles/PMC10074935/). See [the protein sources and extraction method](../public/ATTRIBUTION.md) for 5Z62 (14 chains, 1,855 backbone points) and 8H9S (27 chains, 5,029 points). A rigid animation, colored sites and enlarged markers illustrate direction and order. The proteins share a proton pool. No one-to-one handoff, concentration or patient ATP rate is implied. Only a subset of the respiratory chain is shown.
- Checked the broader production Body walkthrough, including the breath volume control that replaced a static legend and the no-WebGL reading list. Reframed the expanded microscope to put instructions and controls beside the specimen on wide displays. Typecheck and 83 Body tests, including rotor stop, retained head position, restored production, molecular shapes and links. The production oxygen journey passed at 1366 and 390 px. With animation enabled the selected rotor changed 6.4% and 5.2% of canvas pixels over a short sample. Without the gradient both samples stayed fixed. Confirmed both cuts and the fold selection on return. Rebuilding each molecular file reproduced the checked-in JSON.

### From blood into a working fibre · [PR 62](https://github.com/vulbsti/BioSim/pull/62)

- In Exercise → Follow oxygen select Exchange or Use. Each is the same interactive section as in free exploration. Select a passing cell or the wall, open Hemoglobin and come back at the same angle. The returning blood option at Use is **After muscle**. Exercise → Muscles → Fibres also accepts a specific muscle as the return address.
- Open a fibre to see peripheral nuclei, bundles of myofibrils and gold mitochondria. Red cell color follows the changing oxygen content relative to capacity. Pairs represent fractions of a load. Released pairs travel from the cell, through the capillary wall and into the fibre. Speeds, spacing, sizes and destinations are illustrative. A slow example of shortening conserves cylinder volume during exercise and stops in recovery. It does not predict recruitment, shortening speed or the physiology of any individual fibre.
- References for [muscle structure](https://pmc.ncbi.nlm.nih.gov/articles/PMC6916202/), [microvasculature](https://pmc.ncbi.nlm.nih.gov/articles/PMC4888529/) and [capillary supply](https://www.ncbi.nlm.nih.gov/books/NBK57140/). The whole muscle bed owns the rates. The section uses the load scale from Exchange. No new oxygen calculation is introduced.
- Typecheck and 81 Body tests. The browser journey freezes motion, compares closed and open tissue pixels, clicks the exposed core and checks the camera, selection, 84% cut and time after following a red cell to the molecular view and back.

### Delivery, return and oxygen balance · [PR 61](https://github.com/vulbsti/BioSim/pull/61)

- Exercise → Follow oxygen → Deliver. Select the aorta, iliac and thigh vessels, either quadriceps group or the inferior vena cava. Both enlarged blood samples select their side of the route. Use Vessels → O₂ route for free exploration. The thigh identifies anatomy. Oxygen content and use cover **all skeletal muscle**. Samples use color for saturation and text for mL of oxygen per litre. The atlas has gaps between arteries, capillaries and veins. Highlights follow real walls. Their speed and the illustrated streams of cells are qualitative.
- At 60% effort and 8 min the last 10 s account for about 246.58 mL in, 146.74 mL used, 99.84 mL out and a small change in what the blood holds. Arriving and leaving blood carry about 193 and 78 mL/L. Try Less hemoglobin → 134 and 20 mL/L. In the usual run the first interval draws about 52.5 mL from existing blood oxygen. The first recovery interval adds about 21.7 mL back. The balance is separate from the instantaneous rates.
- [Model 0.5.7](PHYSIOLOGY_MODEL.md#blood-crossing-muscle-in-057) corrects a sampling error. After a consumption step the blood left inside the muscle bed can have less oxygen than the blood that left it. The old outlet display read that residual pool (66 mL/L in this example). It now integrates the flux at the venous boundary. The equations and original transported amounts are unchanged.
- Checks cover both 240-interval runs, actual femoral surfaces, in-place picking, samples, plateaus and both transitions. Background on [arterial supply](https://www.ncbi.nlm.nih.gov/books/NBK27342/), [return](https://www.ncbi.nlm.nih.gov/books/NBK482353/) and [muscle oxygenation](https://www.ncbi.nlm.nih.gov/books/NBK57139/).

### Blood through the lungs and heart · [PR 60](https://github.com/vulbsti/BioSim/pull/60)

- Follow oxygen → Pump or Heart → Activity. Start behind the lungs where returning veins are visible. Turn to the front. Select the four chambers, pulmonary arteries, pulmonary veins, aorta or venae cavae in place. Scrub one beat. The small readout above the slider is pressure in the selected chamber or rate at the chosen boundary. The number beside it is volume inside a chamber or accumulated transfer in this beat. A curved arrow indicates brief backward flow. The side readings still cover the experiment.
- The existing four-chamber solver records integrated transfer across both venous inlets and all four valves. The chamber casts share the detailed heart view’s phase, volume ratios and motion. Entering the heart from the pump passes the chosen beat instant. Returning through Body restores the starting instant, target and orientation. At 60% effort, 8 min, the example left ventricle falls from about 140 to 50 mL as about 90 mL crosses the aortic valve. At 24% of that beat both pages show 76 mL.
- Color travels on segmented vessel surfaces along their graph. The left superior pulmonary vein has a reversed root path in that graph, corrected locally for display. 3,338 illustrated continuations at 131 tips use the same five approximate lobes as the airway tree. They stop before the unresolved capillary beds. See [attribution](../public/ATTRIBUTION.md), [circulation](https://www.nhlbi.nih.gov/health/heart/blood-flow) and [pulmonary vein waveforms](https://pmc.ncbi.nlm.nih.gov/articles/PMC11145885/).
- Checks cover chamber balance across all samples, vessel direction and selection, ejected versus lost volume on desktop and phone, and entry into the wall view on desktop. A four-second display beat slows the motion deliberately. Hues and highlights identify routes, with no claim to local velocities or precise junctions between moving blood casts and static vessels.

### Inside a small airway · [PR 59](https://github.com/vulbsti/BioSim/pull/59)

- Exercise 60%, 8 min → Lungs → Activity → select a branch → Small airway. Use Section, Look down and Lining view. Click muscle, lining, mucus, cilia, air or the downstream sacs. The wall folds as the passage tightens. Enlarged cilia make a strong stroke and lower return. Dust continues toward the throat during inhalation. Enter an air sac and go back to the same site, view, diameter and frozen phase.
- At 40% diameter loss in the middle, the model moves about 70% as much air per breath at this effort. Scrub to 45%. Air is leaving the open example while the restricted one is still filling. At 12 and 32 breaths/min the restricted excursions are about 88% and 60% of open. Slower breathing gives the region more time. The whole-body experiment and gas markers retain the unmodified aggregate transfer.
- [Resistance](https://www.ncbi.nlm.nih.gov/books/NBK542183/), [time constants](https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/) and [mucociliary transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC9665957/) inform the illustration. The comparative volume comes from a periodic linear resistance and compliance model with a fixed pressure drive and an assumed 0.12 s baseline. The tube is idealized and the display compresses the distance to exchange tissue. The wall folds, film, particle motion, cilia speed and air-sac shapes are illustrations. No individual airway geometry, mucus velocity or disease severity is inferred.
- Checks cover a full periodic breath, reversal and phase lag, rate dependence, changing geometry, clearance direction and an open versus narrowed canvas comparison. The oxygen browser path includes an airway → sac → cilia → selected branch round trip on desktop and phone.

### One breath in the anatomical tree · [PR 58](https://github.com/vulbsti/BioSim/pull/58)

Exercise → Follow oxygen → Breathe, or Lungs → Activity. The diaphragm descends as the lungs expand. Airway wall highlights run into the branches on inspiration and back on expiration. The old six independent lines and their beads are gone from this stage. Select a branch or the diaphragm on the canvas or in the list. Selecting a tip identifies its parent tree. The raycast and location marker follow the animated pose.

The respiratory controller supplies rate and tidal volume. The [within-breath illustration](../app/body/breathing.ts) uses a half cosine for each part of the cycle with 42% of the time for inhalation. The mL reading shows added air since end expiration. The two flow integrals give the same volume. At minute 8 of the 60% exercise example the breath adds 992 mL. Scrubbing to 21% and 71% gives 496 mL in opposite directions. Airway color and diaphragm movement illustrate direction and effort. The model makes no branch velocity, local ventilation or residual volume measurement. See [NHLBI on breathing](https://www.nhlbi.nih.gov/health/lungs/breathing-benefits).

[Fine branches](../scripts/surfaces/airways.py) use 63 roots, 1,524 tapered extensions and seeded partitions of the five reference lobe volumes. [Volume-filling models](https://pmc.ncbi.nlm.nih.gov/articles/PMC5157997/) inform the approach. The tips are illustrative. The two atlas releases differ, junctions are approximate and this is a small fraction of a bronchial tree. See [credits and scope](../public/ATTRIBUTION.md). Verified regeneration, anatomical grouping, flow integration and moving selections. Reviewed frames on desktop and phone layouts. Pump and Deliver still use the older schematic routes.

### From insulin to sugar transport · [PR 57](https://github.com/vulbsti/BioSim/pull/57)

Meal → Insulin response → Enter muscle storage → **Membrane**. Use the delivery slider. The top menu magnifies receptor binding or sugar transport independently of selection. Pause at the join and compare the same phase and body time under both sensitivities. The teal signal binds outside. A vesicle adds purple GLUT4 to the cell surface, allowing glucose to cross. A few carriers remain at the surface even at minute zero.

One slow illustrative event samples the current body response. Number of added carriers is a rounded, capped visual scale of insulin action above baseline. Gold traffic at newly delivered carriers also requires circulating meal glucose and positive net storage of meal sugar. These are cues, not a solver of protein kinetics, receptor occupancy or local glucose flux. The real process also involves contraction and other signals. Grams on the panel cover all skeletal muscles. The membrane motion follows an equal-area patch on an opening spherical cap. The depicted vesicle is small relative to the proteins to keep the delivery readable. The orientation and smoothing of the joining membranes, the binding motion and the relative positions of structural fragments are illustrative.

See [muscle glucose transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC8074531/), [vesicle delivery](https://pmc.ncbi.nlm.nih.gov/articles/PMC2838661/) and [GLUT4 structure](https://www.nature.com/articles/s41467-022-30235-5). [Structure credits and limits](../public/ATTRIBUTION.md) cover 6PXV, 1IR3 and the single inward-open 7WSM shape. [Rebuild the traces](../scripts/molecules/muscle.py) from checksummed PDB sources.

Verified area, neck continuity, protein placement, pick, glucose crossing and the zero-response counterexample. At 60 min the 75 g carbohydrate example has 3.79 g in muscle vs 2.49 g with half sensitivity. Reviewed full, binding and transport views and the 390 px layout. Exercised changes of selection, magnification, sensitivity and return to the exact parent pose.

### A meal in two tissues at once · [PR 56](https://github.com/vulbsti/BioSim/pull/56)

Meal → **Insulin response**. The two windows reuse the islet and skeletal muscle scenes in a shared renderer. Select either circle to locate the tissue. The linked name enters that tissue. Scrub, switch between usual and half sensitivity, or return to the torso. The samples show a representative process. The storage total covers all skeletal muscles.

At 60 min after 75 g carbohydrate alone, switching to half sensitivity raised secretion from 2.61× to 3.39× and arterial insulin from 2.73× to 3.52×. Tissue action fell from 2.73× to 2.26×. Muscle held 2.49 g from this meal instead of 3.79 g. A second check with added protein and fat showed a smaller relative drop in storage. The comparison beside each sample uses the same meal and time. When the reference is zero the label avoids division.

[Insulin clearance](https://pmc.ncbi.nlm.nih.gov/articles/PMC6734066/) and [tissue response](https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/) inform the route. Secretion is relative to basal secretion. Portal and arterial insulin use a common resting arterial reference. The engine models a gut drainage compartment, passage through liver and systemic blood, clearance and an aggregate action multiplier. Teal on the network illustrates those pools. Individual branch speeds, microscopic distribution and local muscle stores are unknown. The potential for confusion between those pools motivated distinct trace names.

Checked matched samples, transfer uniforms, in-place selection and return. Reviewed at 350, 800, 1,050, 1,366, 1,530 and 1,920 px. Short frame samples on integrated graphics improved after avoiding opaque lighting work for translucent overlays. Sustained performance on handheld hardware is still unverified.

### How vibration reaches the nerve · [PR 55](https://github.com/vulbsti/BioSim/pull/55)

Hearing → Cochlea → **Hair cells** visits a single enlarged [sensory patch](https://pmc.ncbi.nlm.nih.gov/articles/PMC9177625/). Change pitch. The probe stays at the old place. Compare with **Move to peak**. Returning to the spiral shows a turquoise mark when the probe and the peak differ. Keep pose, pitch and phase while moving between scales. The magnifier includes **All rows**, **Inner cell**, **Tips** and **Synapse**.

The anatomical section, cell proportions and colours are illustrative. [Tip bending and ion flow](https://www.ncbi.nlm.nih.gov/books/NBK538335/) control a graded [electrical response](https://pmc.ncbi.nlm.nih.gov/articles/PMC5658794/). The [ribbon](https://pmc.ncbi.nlm.nih.gov/articles/PMC8127127/) shows a possible site of glutamate release. Phase offset, channel curve, calcium sensitivity and membrane profile are choices. A 2 kHz low-pass corner illustrates smoothing at high frequencies. Outer cell movement is shown without active feedback. The glow depicts relative sound-driven activity. There are no individual spike counts or predictions of audibility.

At the 500 Hz site, 147° gives a large bend toward the tall edge. With release off, calcium still enters but glutamate no longer crosses the gap. Change the tone to 4,000 Hz and the old patch quiets even with release on. Checked the six tones, tip motion, crossing and picking, and navigated between the tips and contact with a 350 px viewport.

### From tone to a place in the cochlea · [PR 54](https://github.com/vulbsti/BioSim/pull/54)

Brain → Hearing. Compare **In** and **Out** on the slowed cycle. Select the stirrup, enter the cochlea and move from 250 Hz to 4,000 Hz. The region shaded gold moves toward the base. Interrupt the last joint. The first two bones still move. The stirrup and membrane stop moving. The optional speaker plays the input, including with the joint apart.

Eight [OpenEar ZETA](https://zenodo.org/records/1473724) surfaces share their original relative coordinates. [Rebuild](../scripts/ear/prepare.py) and [credit](../public/ATTRIBUTION.md). The ribbon is an illustrated fit between two fluid spaces. Its peak follows a [human frequency to place relation](https://pmc.ncbi.nlm.nih.gov/articles/PMC2432090/). The [route through the ear](https://www.nidcd.nih.gov/health/how-do-we-hear) isolates air conduction. One cycle is slowed to the same duration for every pitch. Axis, pressure tint, envelope, displacements and joint gap are illustrative. This is a different specimen from the whole body. It does not model hearing thresholds, bone conduction, loss or a balance response.

Rebuilt from the source archive, checked joint alignment through a cycle and with a gap, and picked the moving ribbon. Browser audio sampling measured about 500 and 4,000 Hz and subsequent silence. Tested the route out and back from a selected brain structure with a paused experiment and a comparison.

### Change focus inside the eye · [PR 53](https://github.com/vulbsti/BioSim/pull/53)

Pupils → Inside holds the right aperture and the light clock. The side opens through the sclera, choroid and retina. Select the lens and move from flatter to rounder. The ring contracts and the lens thickens. Move the target to Far. A near setting now bends the bundle too much. The pattern blurs again. Return to the same iris, pulse, brain site and body case.

The [cornea and adjustable lens](https://www.ncbi.nlm.nih.gov/books/NBK11079/) are represented by two fixed ideal planes in a [simplified optical model](https://ophthalmic.hyperguides.com/Tutorials/clinical/optics/tutorial.asp). See [parameters](../app/simulation/focus.ts). The drawing uses representative tissue and a single axial point. The pattern approximates geometric defocus on a 1 mm field. Matching focus yields zero geometric blur in this model. This excludes diffraction, aberration, head motion, convergence and the usual coupled change in pupil size for a near target.

With a 5.4 mm aperture and the 25 cm target, the distant setting gave about 430 µm of blur, falling to zero as the lens rounded. With the same lens and the far target it rose to 426 µm. Tested all 101 lens positions at both pupil sizes, a pick through the moving cut, lens thickness and restoration of the selected iris on a 350 px device.

### A shared response to light · [PR 52](https://github.com/vulbsti/BioSim/pull/52)

One illustrated light pulse. In the front view, the person’s right is on the viewer’s left. **Circuit** shows the atlas retinas, optic nerves, chiasm, optic tracts, midbrain and ciliary ganglia from above. Smaller terminal branches and relays are reconstructed. Compare **Intact**, **No input** and **No return** at 1.45 s. With the right input interrupted, light on the right reaches neither motor output. Light on the left still narrows both pupils. Interrupting the right return spares only left constriction, whichever side is lit.

Sources cover the [two-sided connection](https://www.ncbi.nlm.nih.gov/books/NBK553169/), [response timing](https://pmc.ncbi.nlm.nih.gov/articles/PMC6634360/) and [eye anatomy](https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work). A 250 ms lag, 5.4 → 2.7 mm change and staged colours represent a single illustrative pulse. These are independent of the experiment’s brain perfusion. Scrub time and verify the visible iris root and opening separately. The same ray hits the dark aperture in dim light and the coloured iris after constriction.

Rendering the orbits exposed an issue in shared triangle subdivision. Eleven vertices across five structures landed outside their source bounds, including a lip and both halves of the midbrain. Open or branching edges now preserve endpoints and use midpoints. Rechecked all 128 retained pieces with zero out-of-bounds results. Checked translation invariance and the heart and body suites. Scope is mesh integrity, not clinical registration. Phone review at 350 px verified the signal switch, iris change, selection, circuit and return.

### Find an activity · [PR 51](https://github.com/vulbsti/BioSim/pull/51)

Explore or press `/`. Choose a system or search for an action, organ or structure. **Examples** opens a prepared moment and keeps the previous page in browser history. **This experiment** travels with the current case, time and inputs. The separate **Parts** search selects a muscle, bone or vessel in place. Closing Explore keeps the camera. A full page reload can restore the synthetic link, not a manual camera rotation.

All 31 example URLs were opened on the production build with a WebGL browser. Checked the resulting scenes, time and case parameters. Added tests for linked activities and eligible in-place visits. At 350 px all seven filters fit in two rows. Typing “red cell” opens the molecular view first. Caught and fixed Enter reopening the dialog when focus returned to the trigger and the collision with the old layer search name. This verifies reachability. Independent first-time discovery is still untested.

### Tap the tendon · [PR 50](https://github.com/vulbsti/BioSim/pull/50)

Muscles → Knee → Tap tendon. Follow the hammer, spindle, sensory axon, spinal cord, motor terminal, activation and leg movement. Both views share a scrubber in milliseconds. The first 20 ms are greatly slowed. Selecting a structure keeps the camera in place. Turn the motor relay off at the same instant and follow the input again. Back restores the separate voluntary movement, cuff and part.

The [stretch circuit](https://www.ncbi.nlm.nih.gov/books/NBK551629/) illustrates one direct excitatory path. A [human timing study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3903356/) reported about 16 ms to muscle activation and 118 ms to detectable movement in its setup. Intermediate timing, the 24° excursion, color, enlarged anatomy and interrupted relay are illustrative. No inference of reflex function from a medical record. Inhibitory paths, voluntary control and stimulus strength are outside this demonstration.

Verified the afferent signal survives interruption while terminal activation and leg motion disappear. A 350 px touch viewport showed 58° versus 82° at 242 ms and restored 72° with 2 kg on return. The production walk checks the end plate selection, leg image change and previous meniscus pose.

### How the thigh straightens the leg · [PR 49](https://github.com/vulbsti/BioSim/pull/49)

- Muscles or Bones → Knee opens a seated right leg. Play or hold the angle. Switch between no cuff and 2 kg, then between the full leg and the joint. Pick a structure or use the structure list. Return to the same muscle or bone, pose and body trial.
- [movement.ts](../app/body/movement.ts) lists the retained BodyParts3D pieces. [knee.ts](../app/body/knee.ts) rotates the hip, positions the bones and deforms the quadriceps. The fitted bands, cartilage and menisci are representative. Refined atlas surfaces allow inspection. The atlas does not supply joint dynamics. See the [patella](https://www.ncbi.nlm.nih.gov/books/NBK519534/), [joint mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC5095937/) and [menisci](https://pmc.ncbi.nlm.nih.gov/articles/PMC3435920/).
- The [motion calculation](../app/simulation/knee.ts) prescribes flexion with a fixed hip and ankle. It solves a constant span between reference attachments. Static torque from the added mass alone is `2 × 9.81 × 0.32 × cos(flexion)` in N·m. It changes from 0.9 at 82° to 6.3 at 0°. The leg's weight, acceleration, contact forces, ligament strain and individual muscle recruitment remain unknown. Shading and shortening illustrate the action.
- Checked the linkage over every integer bend and sampled distances between real mesh vertices through seven poses. The initial kneecap drifted away in deep flexion. The second fit keeps the sampled bony gap to the femur under 7 mm in these poses. This checks gross alignment only. Reviewed rotation, selection, load and pose restoration on desktop and the controls at 350 px.

### How fibre feeds the lining · [PR 48](https://github.com/vulbsti/BioSim/pull/48)

- Choose **Microbes** at hour six. Orbit above the patch to see the crypt openings. Select **Goblet cells**, **Mucus** or **Butyrate**. Compare with **Remove fibre**. Inspect the same site at different hours, then return to the colon and original meal. The frayed bundle and production cues track the sample still present and the rate of fibre fermentation.
- Checked the positive and fibre-free controls, pre-arrival, later substrate loss, the endpoint, return and selections. Tapped microbes and goblet cells directly at 350 px. The mucus layer and crypts are compressed and the microbial shapes and products enlarged. The flux describes overall fibre use. It supplies no species abundances, gas volume or individual fatty acid yield.
- The [mucus layer overview](https://pmc.ncbi.nlm.nih.gov/articles/PMC3063600/), [lower gut physiology](https://pmc.ncbi.nlm.nih.gov/articles/PMC12278992/) and [butyrate review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8304699/) support the illustrated roles. The geometry in [mucus.ts](../app/body/mucus.ts) is original and representative.

### What reaches the rectum · [PR 47](https://github.com/vulbsti/BioSim/pull/47)

- In Meal → Intestine → Colon, open the wall and play from hour four. Watch a sample appear, move through the pouches and arrive in a wider rectal chamber. **Remove fibre** leaves fluid recovery active. The local replay keeps the selected meal minute and trial.
- The [sample calculation](../app/simulation/colon.ts) uses the first two hours of the selected meal to time arrival. It distributes a separate, synthetic aliquot of ileal fluid and fermentable fibre. At hour 26, the eight-hour stay leaves 61.7 mL of fluid and 4.11 g of tagged fibre in the rectum, against 16.3 mL and 1.51 g with a twenty-hour stay. The totals reconcile independently at each sampled time.
- Checked both routes, no fibre, changing sample height, selection, time, return and the closed wall from six angles after fixing an intersection. Reviewed at 350 px. This window follows the sample. Its folds, scale, timing and gas bubbles are illustrative. It cannot predict an individual's stool or microbiome. See the [model assumptions](PHYSIOLOGY_MODEL.md#later-colon-sample).

### One drop of fat · [PR 46](https://github.com/vulbsti/BioSim/pull/46)

- From the mixed meal, open **Secretions → Watch mixing**. The papilla opens into the intestine. A bile plume reaches an enlarged amber drop. Drag **One drop** to see the oil separate, lipase meet its surface and small products approach the lining. **Show step** finds the selected action when it is out of view. Select **Half lipase** at the same instant, then **Follow into lymph**.
- Sampled the actual mesh at eight points during dispersal. The enclosed volume stays near constant while the exposed surface increases. After cleavage begins, the original drop loses volume and the reduced activity leaves more oil. Captured both trials at matching fractions of this cycle, including at 350 px. Verified the direct step changes 20% to 80% with the 60-minute meal preserved.
- The ten-second example magnifies a sequence. The total quantities are the model's whole-intestine values. The enzyme silhouettes, nearby villi and product paths illustrate events at different scales. They do not resolve molecular structure, turbulence or uptake of one identified molecule.

### 18 December · Digestive ducts and dietary fat · [PR 45](https://github.com/vulbsti/BioSim/pull/45)

- Open **Secretions** from Pancreas, Liver or Intestine. Try `/body/?case=meal&dose=75&food=mixed&t=120&organ=pancreas&view=biliary`. Select Gallbladder and scrub from zero to one hour. Choose Pancreatic duct → Half lipase → Follow into lymph. The comparison keeps the dose, time and recipe.
- [Atlas view](../app/body/biliary.ts) uses BodyParts3D FJ2817, FJ3079, FJ3080, hepatic ducts and tributaries, FJ1896 and FJ2573. Subdivide the surfaces and widen the small branches at runtime. The final join and food path are approximate. Gallbladder shrinkage represents relative emptying. Highlight speed is illustrative. Insulin still leaves by blood in the separate islet scene.
- [Model 0.5.6](PHYSIOLOGY_MODEL.md#dietary-lipid-digestion-in-056) splits dietary lipid into coarse, dispersed and hydrolyzed subsets. **This revises the earlier meal timings.** After one hour at usual versus half activity 6.41 versus 3.78 g had split and 3.58 versus 2.15 g were in lymph. At usual activity absorption averaged 0.154 g/min in the preceding interval and venous return 0.102 g/min. The reserve had received 8.8 mg. With no dietary fat, nothing entered the tagged route.
- Type check and 54 Body tests include the balance for each form across all meal intervals, the zero-fat control and the effects downstream. Reviewed a direct gallbladder pick, the narrowed phone layout and the route into the lacteal on the production build.

### 18 December · A lab result and a scan answer different questions · [PR 44](https://github.com/vulbsti/BioSim/pull/44)

- Start at `/body/?case=run&dose=60&t=48&compare=ldl`. **Add scan** keeps the same 175 mg/dL fictional LDL. The scan supplies one 60% local narrowing. **Open artery** carries the time into Pulse. A manual override is marked as a what-if. Restore the scan or go back to Body to recover the original example.
- No scan means unknown anatomy with an explicit open assumption. Scan and comparison have identical systemic snapshots. They differ in one [local supply](../app/simulation/coronary.ts) readout. In this example it meets demand at rest, covers 64% of need after eight minutes and recovers as demand falls. [Assumptions and sources](PHYSIOLOGY_MODEL.md#local-coronary-example).
- Verified the TypeScript check, 52 Body and eight Pulse tests, production walks, and a 350 px phone comparison. The branch and supplied tissue remain illustrative. The local change has no feedback on the pump.

### 18 December · Open a coronary artery · [PR 43](https://github.com/vulbsti/BioSim/pull/43)

- Start at `/pulse/?case=run&dose=60&t=48#artery/60/length`. Open and close the wall. Switch to **Cross section** at the narrowest point. Select the cap or plaque. Try **From inside** and compare the open artery. All three views read the same branch profile, activity and heartbeat.
- The section uses five [procedural wall layers](../app/pulse/artery.ts) and enlarges red cells. A round lumen with 60% diameter loss has 16% of the inlet area. At the same volume rate its mean speed there is 6.25 times inlet speed. The separate illustrative supply model reaches 64% of need at 8 minutes in this example. The texture, representative shape and selected territory are illustrative. See [artery wall and plaque anatomy](https://www.ncbi.nlm.nih.gov/books/NBK534258/).
- Type check, eight Pulse tests and production browser walk passed. Verified cut faces, picking, blood containment, open comparison, preserved camera, slider and phase. Checked desktop and 390 px handset at 60% narrowing. The pulse screen still uses the simplified fallback without WebGL.

### A reading for the selected part · [PR 42](https://github.com/vulbsti/BioSim/pull/42)

- In the [site descriptions](../app/body/depth.ts) a part can suggest a reading already available in that view. Select a filter to see filtration, a tubule for reabsorption, mist for cooling or a droplet for stored meal fat. Pick another curve manually at any time. Unsupported local values stay absent.
- At 350 px a tap now shows the name and explanation under the clock. In **Expand anatomy** open the name above the model to see its function, scope and reading. Checked the droplet, right rectus femoris and carbon dioxide inside an air sac. The 60-minute droplet switches the trace to 11.1 mg in the mixed example and keeps the camera fixed. The muscle’s flow reading is still whole-muscle-system flow. A phone viewport in Chromium cannot establish physical-device performance.

### From a lacteal to stored fat · [PR 41](https://github.com/vulbsti/BioSim/pull/41)

- Select **Lymph route** in One villus or **Lymph** in Vessels. The [illustrated duct](../app/body/lymph.ts) follows the space around the aorta, spine and esophagus, finishing at the atlas left jugular and subclavian veins. **Junction view** is a deliberate close-up. The thin vessels, widths, convergence and timing are representative. The ring locates a junction. The anatomy varies. See [thoracic duct CT anatomy](https://pmc.ncbi.nlm.nih.gov/articles/PMC3587101/).
- The [fat cell](../app/body/adipose.ts) shows packages passing the capillary wall, lipase and fatty acids reaching tissue. The amber rim amplifies this meal's stored amount. The existing droplet stays visible without added fat. The [model](../app/body/model.ts) tracks lipid mass. Chylomicrons, enzyme activity and individual cells are illustrative. See [lipoprotein transport](https://www.ncbi.nlm.nih.gov/sites/books/NBK305896/) and [white adipose histology](https://www.columbia.edu/itc/hs/medical/sbpm_histology_old/lab/lab05_adipose.html).
- For the 18 g of added fat, the last interval at 60 minutes averaged 0.154 g/min entering lymph and 0.109 g/min reaching blood. Lymph held 3.84 g. At 120 minutes the rates were 0.079 and 0.108 g/min. Entry had slowed while the pool drained. Meal fat in the model's reserve rose from 11.1 to 71.4 mg. Verified mass across each interval, switching to a meal with no fat, reload and nested selections at 350 px, and a six-frame motion sequence. No claim of clinical timing or regional storage.

### Inside a red cell · [PR 40](https://github.com/vulbsti/BioSim/pull/40)

- Choose **Hemoglobin** from an air sac, muscle fibres or vessels. Compare **From lungs** and **After tissues** at minute 8 of 60% exercise with the lower hemoglobin example. 93.8% of the arterial sample and 29.8% of the mixed venous sample are occupied. The nearest whole sites on one example are four and one. The muscle view uses the muscle bed outlet. All three represent different blood compartments at one instant.
- The [ribbons and hemes](../app/body/hemoglobin.ts) use Park et al., [2DN1](https://www.rcsb.org/structure/2DN1), [CC0 archive data](https://www.rcsb.org/pages/usage-policy). The [rebuild script](../scripts/molecules/hemoglobin.py) keeps observed alpha carbon traces, helices, heme bonds and oxygen coordinates rounded to 0.1 Å. It omits the unresolved first residues. The viewer applies the biological assembly transform and centers the traces. See [gas transport](https://openstax.org/books/biology-2e/pages/39-4-transport-of-gases-in-human-bodily-fluids).
- The backbone remains the oxygenated structure. Enlarged oxygen symbols show through the folds. The order of release, transit and site choice are illustrations. No molecular dynamics, individual cell contents or new blood pool. Checked the four groups, marker counts, frozen poses, 350 px layout and the return to the exact cell and muscle.

### Prepared inputs and oxygen delivery · [PR 39](https://github.com/vulbsti/BioSim/pull/39)

- [Fictional samples](../app/simulation/prepared.ts) distinguish measurements, estimates and context at time zero. A fixed pair of units and scope belongs to each field. The input sheet exposes missing values, unknown uncertainty, assumptions and links to references. The [model note](PHYSIOLOGY_MODEL.md#prepared-inputs-and-oxygen-content-in-055) describes the corrected oxygen calculation.
- Run at 60% effort with 10.5 or 15 g/dL hemoglobin. At eight minutes, saturation is close (93.8 and 94.6%) but oxygen carried is 134 and 193 mL/L. Check the attached oxygen marks, then muscle delivery (1,037 and 1,479 mL/min). The mark count represents a sample. The model has no count of red cells. Ferritin alone leaves both curves identical. The insulin measurement alone cannot set sensitivity.
- A 70% filtration estimate with a 600 mL drink changes urine produced at one hour from about 315 to 224 mL. Inspected the selected filter and blood comparisons including undo, narrow touch layout and preserved camera. These presets have no real records, raw lab import, diagnostic mapping or model of disease.

### One swallow · [PR 38](https://github.com/vulbsti/BioSim/pull/38)

- Select **Swallow** from the Meal or Water balance, a stomach view or its selected inlet. The [replay](../app/body/swallow.ts) shows one mouthful before time zero. Move the wall slider, select the tongue and follow a contraction. Compare usual and delayed opening at 8.3 seconds. Back retains the earlier experiment minute. **Open stomach at 0:00** deliberately starts with the full input. No replay adds mass.
- The [moving section](../app/body/swallowScene.ts) follows transverse levels of BodyParts3D FJ2563. The atlas supplies teeth, tongue, jaw, laryngeal cartilage, external context and stomach. The pharynx and deforming wall are illustrative. Times and the late opening are assumed. There is no pressure or swallowing disorder prediction. See [feeding and swallowing](https://pmc.ncbi.nlm.nih.gov/articles/PMC2597750/) and [esophageal function](https://pmc.ncbi.nlm.nih.gov/articles/PMC3889860/).
- Inspected the moving passage at eight instants, the delayed handoff and the controls at 350 px. With a fictional 600 mL drink, a link restored the held sip. Starting digestion showed 600 mL in the stomach and zero in the intestine. The entry comparison leaves the camera fixed.

### Inside a gastric gland · [PR 37](https://github.com/vulbsti/BioSim/pull/37)

- Open **One gland** on the mixed meal at minute 24. Select mucus, parietal cells or chief cells. Change fixed pH from 2 to 4 without moving the camera. In this synthetic 24 g protein example, intact protein remaining changes from 6.78 to 11.33 g. The bond pattern changes at the same instant. **Follow absorption** goes to the villus. Return through the outlet approach to the same open wall.
- The [gland section](../app/body/gland.ts) represents the gastric body. The [engine](../app/simulation/gastricProtein.ts) tracks shortened chains as a subset of protein. A pH clamp changes effective pepsin activity. The duration and cleavage rate are illustrative. There is no acid concentration or buffering solver. Zero dietary protein gives zero food cleavage, and a further meal adds intact mass.
- [Duke histology](https://histology.oit.duke.edu/MBS/SysSci/SS-GItract/SS-GItract.html), [pepsin physiology](https://www.ncbi.nlm.nih.gov/books/NBK537005/) and [an assay of human pepsin](https://pmc.ncbi.nlm.nih.gov/articles/PMC12996343/) ground the mechanism. The rounded 40% coefficient depends on assay conditions and substrate. It does not predict an individual response.

### Look toward the pylorus · [PR 36](https://github.com/vulbsti/BioSim/pull/36)

- Open `/body/?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=antrum`, move toward the outlet and watch the squeeze pass. The magnified inner view straightens the path from gastric body through antrum to pylorus. The wall section uses the original oblique contours. They share the same illustration clock and model inputs. The travel control, section cut and experiment time are independent.
- Compared a large initial meal with minute 30, a mixed meal during a wave, water at seven minutes and an empty stomach. Reviewed the near outlet over several cycles and a 360 px touch viewport. Checked frozen geometry and return to the previous selection, cut and camera. The liquid recedes from a closed gate.
- [Post-meal response](https://pmc.ncbi.nlm.nih.gov/articles/PMC6986382/) informs the sequence. Kinematics and fluid appearance are illustrative. The model owns the transferred amounts. The rendering cannot infer an individual cavity shape, dilution, food texture or measured timing.

### Following each nutrient · [PR 35](https://github.com/vulbsti/BioSim/pull/35)

- Open `/body/?case=meal&food=mixed&dose=75&t=120&trace=stomachFat`, follow fat into the stomach and then into a lacteal. Toggle off the protein and fat. The tissue and camera stay in place while fat transport goes quiet. The whole-body tabs reconcile the tagged grams for each nutrient. The exterior gold signal on the portal vein still follows carbohydrate. The experiment and the heart share the recipe.
- The synthetic addition uses the existing digestive enzymes, marked pools and transport. At minute 60 the mixed run held 5.49 g of fat in the stomach and 3.84 g in intestinal lymph. Inflow was 0.154 g/min. Between 45 and 120 minutes, uptake slows while the pool remains larger. Walk and sensitivity comparisons keep composition fixed.
- Checked all 241 samples for separate balances and transfers. Compared matched frozen villus views and a 350 px layout. [Intestinal absorption](https://pmc.ncbi.nlm.nih.gov/articles/PMC4956471/) informs the pathways. The illustration enlarges packages and maps the aggregate lymph pool to one representative vessel. The model sends all dietary fat through lymph and does not resolve individual fatty acids, absorption sites or local concentrations.

### Keep the clock with the scene · [PR 34](https://github.com/vulbsti/BioSim/pull/34)

- Comparing a drink, effort, a walk or insulin response now keeps the current selection and time. The jump below the plot is explicit. Mobile shows the active value beside the timeline, with the experiment controls below it. Tablet controls sit alongside the scene.
- On a 350 × 660 touch viewport, tapped the duct and then the timeline. It moved from minute 48 to 26:15 without changing the camera or selection. Controls and expanded anatomy both fit. At 800 × 1024, the clock moved from below the first screen to directly below the scene. Viewport tests do not measure physical-device performance.

### From gland to cooling · [PR 33](https://github.com/vulbsti/BioSim/pull/33)

- Open `/body/?case=heat&dose=36&t=192&organ=skin&view=sweat`. Slide through skin, select the coil and follow the duct. Toggle 75% to 25%. Rising mist stands in for vapor. Water rolls over the surface and the loss breakdown separates it from evaporated sweat, other losses and urine. The outer skin responds to skin perfusion.
- In the synthetic 36 °C experiment at minute 48, modeled cooling fell from 157 to 57 W despite sweat increasing from 5.19 to 5.64 mL/min. The old air gain could reverse the response to hotter air. Updated the illustrative thermal response and retained the 22 °C rest calibration. Checked heat, loss accounting, switching scenarios, and rendered mobile and desktop controls. A 360 px view left part of the timeline below the fold.
- [Gland function](https://pmc.ncbi.nlm.nih.gov/articles/PMC6773238/) and [evaporative heat loss](https://pmc.ncbi.nlm.nih.gov/articles/PMC6397408/) inform the section and conversion. Sweat fractions are assumed. Airflow, humidity and clothing remain outside the model. No claim about safe exposure or local skin temperature.

### Compare storage with urine production · [PR 32](https://github.com/vulbsti/BioSim/pull/32)

- From Water follow the kidney to the bladder, or open `/body/?case=drink&dose=600&t=120&organ=bladder&view=reservoir`. Move the cut, drag time and tap the folds or inlets. The dome stretches upward from a stable outlet as folds flatten. The two inlets pulse with urine rate. The liquid fills the moving contours. This is illustrated anatomy. See [the urinary tract](https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works) and [bladder wall and folds](https://openstax.org/books/pharmacology/pages/33-3-introduction-to-the-urinary-system).
- **Empty now** adds one reversible event at a sample. It is identical in timing across comparisons. The engine only resets volume, so the view can replay this operation directly on the series. A test checks every frame against advancing through the original engine action. After emptying at 82 minutes and reloading at 102, the 600 mL example has produced 655.2 mL, released 549.5 mL and stored 105.7 mL. The kidneys also draw on water already in the body.
- Checked emptying, rewind, refilling, undo, shared URL and phone layout. Rapid emptying is a display transition. There is no urge, automatic capacity cutoff or residual-volume model. The drawing caps expansion in prolonged runs. Amounts remain uncapped.

### Trace the water the kidneys keep · [PR 31](https://github.com/vulbsti/BioSim/pull/31)

- Open `/body/?case=drink&dose=600&t=120&organ=kidneys&view=kidney`. At 60 minutes, select the medulla. Choose **One nephron**, inspect the red filter, then tap **ADH**. Move from 600 mL to 100 mL. Fewer blue channels and stronger gold outflow accompany the larger drink. Returning restores the section, cut depth and selected structure. Checked a 390 px viewport, the three cut positions and matched frozen views.
- The synthetic 100 and 600 mL cases filter 119.90 and 120.25 mL/min. At that minute 118.70 and 109.38 return to blood, leaving 1.19 and 10.88 as urine. The model uses aggregate rates for both kidneys. Calculations use unrounded values. The tubule is unfolded, the capillary route is representative and the blue ring count and gold width amplify differences for visibility. No individual molecule tracking, segment rates or solute gradient is inferred.
- The outline follows transverse extents sampled from BodyParts3D FJ3145. The inner geometry is a reconstruction. See [kidney anatomy](https://openstax.org/books/anatomy-and-physiology/pages/25-3-gross-anatomy-of-the-kidney), [NIDDK on filtration and return](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work) and [vasopressin and aquaporin-2](https://pubmed.ncbi.nlm.nih.gov/34238461/).

### A working heart section · [PR 30](https://github.com/vulbsti/BioSim/pull/30)

- Open `/pulse/?case=run&dose=60&t=48#chambers`. Try **Inspect filling** and **Inspect ejection** on each side. Scrub the beat. Select a valve in place, enlarge it and return. **Blood volumes** still shows the four cavity casts. The slider now moves a plane in atlas coordinates. A stencil fills the cut wall and septum while keeping cavities open. The section reuses the [existing valve rig and cords](heart-package-provenance.json) and five papillary muscles.
- The two ventricular volume curves drive illustrative shortening in addition to the shared twist. Valve opening samples gate each current. Its brightness reflects the upstream pressure advantage. Paths, pressure-to-color mapping and deformation illustrate the solver. They do not estimate local flow velocity, strain or valve disease. See [NHLBI on blood flow](https://www.nhlbi.nih.gov/health/heart/blood-flow) and [the papillary muscle overview](https://www.ncbi.nlm.nih.gov/sites/books/NBK557802/?report=reader).
- Reviewed the same camera at filling, ejection and closed phases plus a phone viewport. A section tap uses a one-pixel pass of the clipped moving mesh. Chamber identity on the lining uses the nearest source cavity. The wall is one surface. The supports are a group. Oblique cuts can still expose short disconnected ends of vessels. Verify fine contact during the whole beat against a cardiac reference before claiming anatomical precision.

### Abdominal activity on atlas anatomy · [PR 29](https://github.com/vulbsti/BioSim/pull/29)

- Replaced the digestive route lines and ureter beads with [activity on the meshes](../app/body/abdominal.ts). Gold highlights this meal, teal shows pancreatic release, and blue shows water before it mixes. Compare the meal at the start and at minute 45. Full body adds a muscle storage reading. In Water, gold marks urine from all sources.
- Restored a portal trunk to the liver inspection and connected the available mesenteric, ileal and ileocolic vein geometry. Choose Liver → Inside → Gut veins. Adjacent bowel remains faintly visible. Some tributaries and the capillary bed are missing. The surface levels, glints, wave directions and speeds illustrate quantities or rates. This is not particle tracking or a local fluid solver.
- Reviewed Meal and Water in the abdomen, full body, liver activity and a 350 px layout. Type checking, 33 Body tests and the production walkthrough passed, including a direct tap through the faded colon onto the pancreas.

### Islet and storage response · [PR 28](https://github.com/vulbsti/BioSim/pull/28)

- [Pancreatic islet](../app/body/islet.ts) separates glucose stimulation, modeled insulin release and the level in blood. [Liver and muscle sections](../app/body/storage.ts) distinguish this meal’s tagged glucose in portal or arterial blood, net accumulation over the last interval, reserves from other sources and effective insulin action. Change sensitivity while inspecting a particular structure. The solver and viewer share the existing insulin effect formula. No change to the metabolic equations.
- At minute 45, matched frozen views at 15 g and 120 g now show different release sites and stored clusters. Liver stores 0.24 g vs 8.88 g and muscle 0.11 g vs 3.23 g of the meal. At minute 60 for 75 g, half sensitivity raises blood insulin from 2.73× to 3.52× baseline while modeled insulin action drops to 2.26× and muscle storage of meal sugar falls from 3.79 g to 2.49 g. These are synthetic model results at those times. Do not extrapolate them to all times or people.
- Read about [beta cell granules](https://www.ncbi.nlm.nih.gov/books/NBK6433/), [liver architecture](https://pmc.ncbi.nlm.nih.gov/articles/PMC6448667/) and [insulin action](https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/). Local cells, blood channels, cluster growth and membrane responses are representative. New and other stores use different magnifications. Counts are illustrative. The water view down the intestine also now avoids overlapping transparent surfaces.
- Type checking, 33 Body tests, 18 physiology checks and the production Body walkthrough passed. Reviewed the same-angle glucose and sensitivity pairs, 350 px phone controls and the return to muscles.

### Intestinal passage and villus · [PR 27](https://github.com/vulbsti/BioSim/pull/27)

- [Passage](../app/body/intestine.ts) uses the stomach's previous interval outflow, the current gut contents and the same interval’s total absorption. The cut wall, moving folds, lining, food or water and crossing markers separate transit along the tube from uptake across it. Step inside looks along this passage. [One villus](../app/body/villus.ts) shows the brush border, capillaries and a quiet lymph vessel. See [small intestine anatomy](https://www.ncbi.nlm.nih.gov/books/NBK597379/) and [intestinal lymphatics](https://pmc.ncbi.nlm.nih.gov/articles/PMC10697212/).
- The segment stands for the whole small intestine. No local dose, speed, fluid dynamics or regional timing can be inferred. No dietary fat enters these experiments. After uptake the drink mixes into total body water.
- Type checking, 32 Body tests and the production browser walk cover both inputs, the initial empty passage, matching transfer values, nested selection and camera return. Reviewed the animated passage, its interior and the villus at desktop and 390 px. Small screens need real touch review.

### Stomach and boundary · [PR 26](https://github.com/vulbsti/BioSim/pull/26)

- Use `/body/?case=meal&dose=75&t=48&organ=stomach&view=cutaway`. In this model at 24 minutes, 48.1 g of carbohydrate remains in the stomach, 1.24 g/min left it over the preceding interval, and 18.8 g is in the intestine. [Body frames](../app/body/model.ts) compute outflow and absorption from the losses in the two inventories after the single starting input. The full-body path also reads that rate. Checked every interval in the 75 g, 15 g walking, 120 g lower sensitivity and 600 mL examples.
- [Cutaway geometry](../app/body/gastric.ts) is a generated teaching model. Paired contours approximate an oblique section through the inlet and pylorus of the bundled BodyParts3D surface, near atlas position (38, 1177, 38) mm with normal (−0.1, 0.54, 0.835). The short extensions, thicknesses, folds and outlet are authored. No scan-derived internal structure is implied. [OpenStax](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach) and the [gastric motor function review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10078602/) inform the mechanism.
- Compared the open and closed section, the same 75 g meal at 0, 24 and 120 min, and water without solid food. The near wall retracts while the back and cut edge remain. The animated view reached about 60 fps at 1366 × 768 on the review browser after caching fold coordinates. The speed, fill, texture, secretion beads and meal breakup are illustrations. There is no simulated pH, full food chemistry, microbial population or swallow yet.

### Air sac and muscle · [PR 25](https://github.com/vulbsti/BioSim/pull/25)

- Open `/body/?case=run&dose=60&t=48&organ=lungs&view=air-sac~FJ2441` or `/body/?case=run&dose=60&t=48&organ=muscle&view=fibres~FJ1433`. Pick a cell, vessel, wall or gas in place. Follow the tissue back to the original selection. A web of vessels and deforming air pockets share coordinates in [micro.ts](../app/body/micro.ts). The geometry is generated in code. Enlarged paths and counts illustrate whole-organ rates. They cannot identify the local exchange of the chosen branch or recruitment of a particular muscle.
- The first exercise interval exposed a negative net CO₂ loss at 60% effort. [Model 0.5.2](PHYSIOLOGY_MODEL.md#gas-exchange-in-052) bases loss on ventilation and available pulmonary carbon. Checked the cumulative readout against the transport ledger through exercise and recovery. The model still simplifies gas pressures and transient exchange.
- Checked in-place selection at the air-sac wall, red cells and CO₂ and return to the inferior lingular bronchial tree with the same camera. Compared the muscle view at desktop and 350 px. No physical-device or independent learner review yet.

### Selection and camera · [PR 24](https://github.com/vulbsti/BioSim/pull/24)

- Reproduce with `/body/?case=run&organ=muscle&view=FJ1433`. The selected part uses the original atlas positions. Other meshes stay pickable. Search, tap or use the keyboard. Close-up refines only that part. The body, camera target and zoom have separate return states. The selected identity survives reload. Camera positions are local to the session.
- Test with `/body/?case=run&organ=lungs&view=bronchi`. All 101 airway pieces map back to 23 names. This is anatomical grouping. Measurements refer to both lungs. Muscle readings refer to all skeletal muscle. Function notes cover common groups, with explicit category-level fallbacks. Sources include [bronchial anatomy](https://www.ncbi.nlm.nih.gov/books/NBK537353/), [shoulder and arm](https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) and [hip and leg muscles](https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs).
- Checked direct hits on the right sartorius and rectus femoris, the two positions of the zoom control, named airway selection, browser history links, and a 390 px touch viewport. Remaining work includes a physical phone and an independent comprehension review.

<details>
<summary>Earlier delivery notes, verification and former next steps</summary>

# BioSim implementation log

The new experience lives on main. Work in focused PRs from main. Keep simulate as the original reference. The analyser and Body State document are separate. The simulator should also work with a synthetic adult.

## What counts as progress

A person should be able to change something, locate its effects on the body, inspect the mechanism at a useful scale and compare against the same moment without the change. Track anatomy, dynamics, visual review and remaining limits separately. A selectable mesh alone is anatomy coverage.

## Guided comparisons · 13 December 2026

The immediate goal is a visitor who can change a condition and explain the result using the body. Pause additional anatomy work.

- **Exercise** shows muscle oxygen use, pulse, breathing and muscle flow at the same time. Use the shortcut at 20:30 to see muscle use fall while pulse is still above rest. Lighter effort holds the old effort as the reference.
- **Meal** compares the same carbohydrate dose with a walk or with half insulin sensitivity. In the default simulation the glucose difference with walking is −17.0 mg/dL at minute 30 and −0.1 at minute 50. A difference during activity need not last. The model sets effort directly and does not model gait or sustained training effects.
- **Water** compares two drink sizes. The gut tracks the dose to absorption. Kidney output draws from the mixed body water pool. ADH is a relative signal. Reading changes highlight the associated body label. Its tick and the timeline use the same comparison. Activity tint retains the resting reference.
- The Guide links to sources for the mechanisms. The curves come from the existing simulation. The new tests check timing, direction, meal accounting, URL state and a trip from the walk into the heartbeat and back. TypeScript, Vite, 88 tests and the three Chromium walkthroughs passed. Checked the phone layout again after moving the organ picker. The shared bundle still triggers a size warning.
- **Next check** — Have someone unfamiliar with BioSim try the walk. Can they explain when the curves split and whether the gap persists? Can they find a smaller drink on a phone? Physical phone speed and independent comprehension are open. Avoid further feature work until we see where someone gets stuck.

## Whole-body inspection · 13 December 2026

The anatomy pass covers all 13 current Body views. Pause further asset work until a specific usability issue calls for it.

- Five new surfaces cover kidneys, bladder, stomach, pancreas and intestine. The five original lung lobes, muscles, skeleton and skin use per-vertex shading. Rebuild with the Blender command below followed by `-- kidneys bladder stomach pancreas gut layers`.
- Inside and Connections expose available branches. Sections separates four intestinal regions. Explore lets you pick or search 1,761 atlas parts across muscles, bones and vessels. Locate puts the part back in the body. Expand keeps the timeline visible. The URL retains the chosen structure.
- TypeScript, Vite, 83 checks and the Body, Pulse and oxygen Chromium walkthroughs passed. Also verified moving and frozen frames, bladder change on scrubbing, direct muscle selection, reload and the expanded timeline at 350–1366 px. Vite still warns about the shared chunk. Viewport emulation leaves physical phone performance open.
- The synthetic physiology model is unchanged. Organ readings do not measure individual parts. Motion and shading are illustrative, some vessel ends are truncated and the airway and lobe sources have approximate alignment. The atlas does not provide a complete set of facial muscles.

**Next decision** — Can a new visitor change effort, compare muscle blood flow with rest and explain recovery after minute 20 without guidance? Watch where they hesitate. Check whether they distinguish timeline playback from the repeating heartbeat. Address those findings before adding more anatomy or experiments.

## Organ surfaces and chamber comparison · 13 December 2026

- [x] Heart, liver and brain have dedicated display meshes. Body and Pulse share the heart, including the coronary network, trimmed great vessels, pigment, shading and a common deformation function. Body drives the beat from rate. Pulse drives contraction from its volume curve. They do not share a live beat phase.
- [x] In Body, Surface shows the resting colors. Activity tints the surface by the log ratio of cardiac output, portal glucose or brain flow to the reference run. The label gives the ratio itself. This represents one reading for the organ. It cannot localize activity within the tissue.
- [x] Inside reveals four liver groups and three brain groups. Rotate, adjust transparency, tap a structure or its name to isolate it and tap again to restore the others. In Chambers, stop on filling or ejection. Drag the slider to compare blood spaces and wall at that angle and beat phase. This is a split-screen comparison. The blood casts are illustrative, and wall thickness cannot be measured here. Direction arrows appear at the Blood spaces end.
- [x] In Pulse, draw the surface, valve states, pressures, fallback diagram and volume reading from the same animation callback. The previous separate callbacks could show two different chamber volumes on one frame.
- [x] Reviewed the default and rotated surfaces, including the underside of the liver, and checked direct picks on the portal vein and ventricles. The cortex still has broad folds, the small vessel ends are simplified and the chamber interiors lack detailed lining. A real device check and independent anatomical review remain open.

**Rebuild** from the project root with Blender 5.2 using `blender -b --factory-startup -t 5 --python-exit-code 1 -P scripts/surfaces/build.py`. Append `-- brain` to rebuild one model. The script reads the bundled BodyParts3D 4.0 data. It remeshes liver segments together, builds the cerebral hemispheres separately, smooths the heart walls and retains coronary branches. It bakes contact shadows and a pigment mask based on distance from coronary branches. These are display adaptations. They add no measured anatomy. The three web assets total about 1.6 MiB compressed. A missing or damaged asset falls back to its original atlas geometry. The original hierarchy is unchanged.

**Verification** — TypeScript and production build passed. All 16 Body, 4 coronary, 38 anatomy and 18 physiology checks passed. Production Chromium walked the Body, Pulse and oxygen paths, including a 390 px viewport. Checked frozen interior selection, corrupt asset fallback, comparison endpoints and matching chamber volume across 30 moving frames. With WebGL disabled, the diagram changed when scrubbed and both volume labels agreed. Vite still warns about the shared JavaScript chunk.

**Next visual pass** — compare the lungs and kidneys from front, back and underside. Check where airways and vessels enter before adding more surface detail. Review tidal motion at rest and during exercise. For the rest of the body, the shared lighting is in place and organ-specific geometry work remains.

## Valve motion · 12 December 2026

- [x] All four valves now have a rotatable close-up. The 11 leaflet meshes use the existing atlas and the project's Blender opening poses. Fit the camera to both poses. Sample the pressures and valve state together. Move the timeline above the experiment controls on narrow screens.
- [x] Open the largest flow window on selection, then play at 0.1× or scrub. The opening fraction depends on beat phase, including windows that cross the start of the beat. A smooth transition inside each opening lasts at most 40 ms on either end. This is an illustration of valve timing. The solver uses pressure differences and fixed resistances. Leaflet motion does not feed back into the solver.
- [x] All 12 body and motion checks passed, including pressure direction and opening over all samples in the three activity presets. Browser coverage includes every valve open, closed and rewound, a mobile direct link and the return to the chambers. The standalone leaflet view requires WebGL and the motion assets.
- Next visual check with a new viewer — can they predict when the aortic valve will open from the two pressure readings, then use the timeline to check their prediction?

## Meal, water and heat · 12 December 2026

- [x] Open Body at `/` and `/body/`. Keep the full legacy scene at `/atlas/`. Only request geometry chunks containing a visible part. Show loading progress by uncompressed bytes.
- [x] Track carbohydrate from the original meal across the digestive tract, blood and tissue, reserves, fuel used and excretion. Select a share to change the timeline. The liver label shows tagged glycogen. The whole-organ reading includes existing reserves.
- [x] Track a drink to absorption. Keep urine production separate. Show both ureters, the bladder and the filtration split. Reabsorption here is filtration minus urine flow. The ureter paths use mesh cross sections. Digestive paths are schematic.
- [x] Show the air setting as surface color, sweat rate as motion and cumulative water lost as a selectable breakdown. This simple control model has very little skin-flow change in the 36 °C preset. It does not estimate local skin temperatures.
- [x] Production Chromium opened the new home page, visited the original atlas via Guide, followed the water and meal routes, switched traces, checked dose changes, and checked the meal layout down to 350 px. Reviewed desktop and mobile views. All 11 body tests, 38 anatomy tests, 18 physiology and timeline tests and 4 coronary tests passed. Conservation checks cover all 241 samples at both ends of the meal and drink controls.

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

Open `/body/`. Exercise starts eight minutes into a synthetic 20-minute run followed by 20 minutes of recovery. Use the link under the comparison to move from lungs to heart, vessels and muscle. Each organ reads the same time. From Heart, inspect a beat and open Chambers. The Body link returns to the selected organ, time and dose. Other experiments cover a carbohydrate meal, water and heat.

### Coverage and limits

| Area | Working now | What still needs work |
| --- | --- | --- |
| Circulation | Vessel paths, organ shares, selected beat, four valve states, relative pressure and volume changes, coronary example | Some connections are inferred. Direction markers are illustrative. Coronary narrowing stays local. Wall mechanics and valve shapes in motion need independent validation. |
| Respiration and exercise | Breathing rate, tidal volume, demand and recovery, muscle flow and oxygen use | The enlarged exchange views are illustrative. Muscle geometry stays in the atlas pose. |
| Digestion and endocrine response | Glucose, insulin, tagged meal carbohydrate remaining in stomach and gut and stored in liver and muscle | Add protein and fat to the journey. The current meal is carbohydrate alone. |
| Urinary system and heat | Fluid balance, filtration, ADH, sweat, temperature and accumulation in the bladder | Add nephron transport and validate thermal response. The water comparison has no tracer that identifies individual water molecules. |
| Brain, skeleton and soft tissues | Brain perfusion, rotatable organ and body layers | No neural activity, biomechanics, or tissue-level simulation in this experience. |

### Verification checkpoint

- Production Chromium walkthroughs passed for body and heart, including widths from 350 to 1440 pixels. The body test covers all 13 targets, the meal route, the body-to-heart round trip and readings with WebGL disabled. Width checks do not establish usability on physical phones.
- 38 anatomy, 18 physiology and timeline, four coronary and eight whole-body and motion checks passed. The chamber checks include the brief extra tricuspid opening in the running preset. TypeScript and Vite passed. The shared JavaScript chunk still triggers a size warning.
- Reviewed rendered views including the whole body, vessels, liver and separate filling and ejection frames. The four cavities use 85,696 rendered triangles derived from 5,356 source triangles. Subdivision smooths the surface without adding measured anatomical detail. Deformation models relative changes in blood volume, not the motion of measured muscle tissue.
- Timeline frames are snapshots. Body motion loops at the rates for the selected instant. The heartbeat inspector fits a steady cycle to rounded inputs. Freezing motion is independent of pausing the experiment timeline. A full atlas load can be slow on lower-powered devices.
- Next useful check with a first-time viewer: can they predict which reading changes after minute 20, find the heart at that instant and explain the open valve without coaching? Record where they get stuck.

## Next investigations

1. Review oxygen tracking with a new viewer and check usability on physical phones.
2. Add mixed meals and compare two insulin responses at equal carbohydrate intake.
3. Inspect individual nephron segments when a segment-level model is available.
4. Validate sweating, skin flow and core temperature against an external reference. Follow autonomic and endocrine feedback. Separate aggregate brain perfusion from neural activity.
5. Extend anatomy and models for movement, bone and joints, sensory pathways, peripheral nerves, lymph and immunity, reproduction and population variation. Document missing assets and unsupported mechanisms before enabling controls.

For each pass, update these checks, the latest verification, known gaps and the next action. Keep synthetic assumptions visible in the product. Review images, motion, interaction and comprehension in addition to numerical tests.

</details>
