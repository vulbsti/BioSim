# What can I investigate in BioSim?

Pick the question closest to the experience you want to check. The linked tours give reproducible starting points. Each system below lists a suggested investigation, outstanding work and the full inventory of implemented parts. The [active checkpoint](BUILD.md) tracks what has been reviewed most recently.

Track **anatomy → motion → inspection → connected response → reviewed** separately. A detailed exterior can still hide a missing interior. A shared tissue example represents the process at that scale. Its presence alone provides no measurement of activity in one cell or branch.

| Area | Try to answer |
|---|---|
| [Whole body](#whole-body) | [Can I identify a part, see it work and stay oriented?](TOURS.md#how-to-explore) |
| [Movement](#movement) | [What changes in a working muscle?](TOURS.md#muscle-and-movement) |
| [Mouth, esophagus and stomach](#mouth-esophagus-and-stomach) | [Where did the bite go and what changed it?](TOURS.md#mouth-and-stomach) |
| [Small intestine](#small-intestine) | [What passes through the wall and where does it go?](TOURS.md#intestines-and-digestion) |
| [Lymph and fat](#lymph-and-fat) | [How does fat leave the intestine?](TOURS.md#immune-system-and-lymph) |
| [Colon and microbiome](#colon-and-microbiome) | [What reaches the colon and what leaves it?](TOURS.md#intestines-and-digestion) |
| [Pancreas, liver and biliary system](#pancreas-liver-and-biliary-system) | [How do digestive secretions and the insulin signal differ?](TOURS.md#pancreas-and-liver) |
| [Lungs](#lungs) | [Which part of a breath reaches blood?](TOURS.md#lungs-and-oxygen) |
| [Heart](#heart) | [How do moving walls and valves send blood forward?](TOURS.md#heart-and-blood-vessels) |
| [Vessels and blood](#vessels-and-blood) | [Where does the blood go and what does it carry?](TOURS.md#heart-and-blood-vessels) |
| [Kidneys and bladder](#kidneys-and-bladder) | [What gets filtered, recovered or collected?](TOURS.md#water-heat-and-salt) |
| [Skin and temperature](#skin-and-temperature) | [When does sweat cool the body?](TOURS.md#water-heat-and-salt) |
| [Brain, nerves and senses](#brain-nerves-and-senses) | [How can I follow a signal?](TOURS.md#nerves-and-touch) |
| [Glands and lymphatic organs](#glands-and-lymphatic-organs) | [What does the receiving tissue do?](TOURS.md#hormones-and-feedback) |
| [Pelvis](#pelvis) | [Which anatomy and timescale am I seeing?](TOURS.md#pelvis) |
| [Remaining systems](#remaining-systems) | [Where does the working anatomy end?](TOURS.md#how-to-explore) |

## Whole body

**[Can I find the selected path on the body?](TOURS.md#intestines-and-digestion)** With a mixed meal, select **Portal vein**, then switch to **Fat** and **Full body**. Check the named duct against the lungs and the highlighted route. Keep those landmarks on a shared link. On the separate vessel map the branch picker needs the same space, so the organ labels stay hidden there.

**[Find a part on the body](TOURS.md#how-to-explore).** Enlarge a region and select the tissue in the front view. When organs overlap, use the matching shapes and names beside it. The map uses simplified projections of atlas surfaces. It can show a small gland behind its neighbour without estimating the depth or size of that gland in a particular person.

**[Choose a nutrient](TOURS.md#how-to-explore).** From Meal, follow glucose, amino acids or fat. Come back to the same minute and switch to another material. The mixed meal adds the last two choices. In Explore, search **LAT1** for the exchange at the muscle membrane.

**[Move one stop at a time on the blood map](TOURS.md#how-to-explore).** For glucose and amino acids, choose either neighbour of the displayed stop. A trip holds the meal minute and supports continuous scrubbing. Turning a phone sideways keeps both sliders available and moves the organ actions beside the body. Inspect a pin or the organ at the current stop. Check that the same compartment appears in the note, reading and time graph. Returning from a shared inspection should restore the original stop. Try both sides of the heart and inlet versus outlet at the liver.

The first digestive cut can prepare the space inside the bowel during the request. The body gets a frame before the detailed views are built. In two cold Exercise → Meal checks in Chromium on integrated graphics, the first animation callback after the meal camera was drawn came at about 2.4 seconds in a trial and 4.3 seconds before. Both live close-ups replaced their previews at about 6.5 and 7.8 seconds respectively. The same 38 graphics programs linked in both runs. These timings vary with other work on the device. There are still multi-second gaps on a cold graphics context, including Water. Test selection during preparation and after returning to an experiment.

In a production build, the first, unmodified example of each experiment can open from a compressed run prepared by the same solver during the build. Each file holds all 241 samples and the timed resting series. Change the dose, add a comparison or choose a mixed meal to run the solver directly. A missing, slow or incomplete example also uses the live calculation. While the full atlas loads, try switching from Exercise to Meal and entering the stomach from its preview before the body is ready.

All experiment selectors mark the body currently on screen. While a new run is being prepared the current choice holds. The highlighted tab changes with the experiment and its readings, including when another choice overtakes a slow request.

**[Can I identify a part, see it work and stay oriented?](TOURS.md#how-to-explore)** Ask “Where is my liver?” to locate it, or “How do muscles use sugar?” to enter a working process. In **Examples**, try LDL, ferritin or insulin resistance. The first link identifies the observation or comparison that the example introduces. A lab result alone leaves the arterial opening or oxygen capacity unresolved. Select a thigh muscle, turn the body and switch to a neighbour. Enter the tissue and check that the way back restores the same event.

**What to check next**

From Exercise, pick Meal. While it prepares, choose Water and check that the clock, organ and close-ups all belong to the same experiment. Switch from Meal to Water and back after both tissue windows are moving. The first visit can show a preview while each 3D scene starts. On return the live tissue should appear directly. Check the experiment clock as you enter the bladder and return. In Water, use **Kidneys** to see flow per minute and **Drink** to return to the amounts in the stomach, intestine and body.

Turn to the side on the Exercise overview. There is a limited cutaway through the nearby tissue, so a vessel passing behind the other leg goes out of sight. Check a tap there selects the near calf. Trace **To legs** or **To heart** to see a chosen path across both limbs. These are display choices. The thickness of visible tissue is not a measurement.

On the Exercise overview, look through the soles and palms. The long bones, heel, toes, wrists and fingers below the muscle should follow the same step. The skin is intentionally more visible at the ends of the limbs. Select a thigh and check that the rest of the skeleton recedes.

Rotate the translucent figure in Exercise or in the insulin route. The visible side of the skin should remain continuous across the hands and limbs, including over the walking pose. Check the face from the side and select the thigh through the transparent layer. The skin in the full-body portrait fits around the outer ear and the neck muscles. The same fit governs shading and picking. The original surfaces remain available in Face & throat. The opening follows the slope of the shoulders, with a clearer view through the throat.

Switch experiments while one is preparing. Check that the highlighted tab, timeline, volumes and sample names change together. Choose Water immediately after Meal and wait. The bladder and kidney should stay in view even when the earlier request finishes late.

On the live overview turn a phone sideways during loading and again after choosing a tissue. The two sample controls, body and time should fit together. Check **Air sac**, **Stomach**, **Kidney tubule** and **Sweat gland**, then turn the phone upright. The selected structure should stay in the body and the clock should keep its position. Then enter a heart or stomach. On a short landscape screen check that the wall slider leaves the organ in place, that you can reach the controls to the right and that the body clock stays below. The first side-by-side views cover heart, lungs, stomach, gut, liver, kidneys, skin and muscles plus chambers, air sacs, the opened stomach, villi, nephrons and sweat glands. Deeper trips have their own layouts.

On a short upright phone try **Water → Kidney tubule** and **Heat → Sweat gland**. A new line in the bottom time control used to resize the body. Check the visible edges of the canvas as well as the saved camera and time. Touch the other sample and confirm it is still reachable.

Check **Meal → Paths → Follow glucose to muscle** and repeat for protein after choosing Mixed. The direct entry follows the blood from the gut. The numbered stop after liver inspection starts with blood leaving the liver. Entering the heart or muscle keeps the path. Check that **Resume here** or **Previous stop** restores the same sample. The numbered carrier in muscle starts with one present at usual sensitivity. An explicit choice takes precedence.

On the full stage select the pancreas and compare **Insulin release** with **Enzyme release** in **Views**. Check that the labels stay on the right pictures and that the panel keeps the same clock and camera on return. A selected piece has its own actions instead. Choose the heart, lungs or brain while looking at digestion. Check that a partly cropped organ offers a direction. Verify **Show heart → Step back** returns to the same abdominal view and **See intestine** keeps the clock still. Directions use projected bounds, which cannot detect obstruction by another organ. Audit missing or disconnected structures, fill high-impact gaps, preserve attachments and stable identities. Keep neighbors visible through focus.

With a fictional artery scan applied to the exercise overview, examine the artery and the muscle it supplies in place. Compare at rest, return to effort and remove the scan. The narrowing belongs to an unspecified branch. Make sure that neither the open reference nor the scan changes a named branch. Switch between the body and the matched muscle windows, then remove the example completely. Confirm the air sac and leg muscle return.

**How inputs should carry through**

Active process and time → visible source, route and destination. Return from any detail to the same event.

<details>
<summary>Detailed inventory</summary>

The outer heart, brain and other selected organs remain clear through translucent neighbours. The opening follows the surface as it moves or turns. Changing the layer or picking a smaller part releases it. The walking legs show an oxygen comparison on the buttons for tracing supply and return. The numbers sample the last interval as blood enters and leaves muscle. At the start the model uses the resting concentrations. Follow O₂ shows the percentage difference between those samples and opens the circuit from lung to thigh and back. The two directional buttons report mL of oxygen per litre of blood. The fibre close-up starts with the current arterial pool. This can differ slightly from the interval sample during transitions. The chosen site and the moving blood sample are separate ways inside. Return to the same point on the trip. Wide screens compare the changing sample with oxygen arriving and leaving the thigh. The live experiment row stays visible across oxygen transfer, water regulation and insulin response. Fit route brings the lung and thigh or pituitary and kidneys closer. Selecting either tissue keeps the framing. From a tissue, return directly to the active response. Meal has a storage view for each nutrient. Changing the selected nutrient keeps the storage question and experiment time. An anterior window on the moving body with the flanks and rear muscles in place, a continuous face on full meal and water views and a subdued face during chest and abdominal selections, phone close-ups clear of the stomach and outer bowel turns at the starting angle, 190 Explore examples with 33 views from within, area and system filters that carry into Step inside, title matches first when searching those views, linked organ selections with current readings and pickable heart, islet and storage sections, direct travel through surrounding views, regional landmarks for digestive activity and lymph, hover or hold to identify a part, in-place named parts with translucent neighbors and an organ menu with directions to offscreen regions, selectable label endpoints during organ inspection, expanded inspection and return, full-stage digestive interiors with reversible travel, regional framing, 22 regions including 83 sites on the face and throat with grouped choices and links to working examples, 18 searchable locations, a regional atlas in tissue views, 34 browsable areas, organ and site shortcuts, shared atlas texture, one or two illustrated entrances per selected organ, plus two visible shortcuts per experiment including a live choice of nutrient at the lining and a set of featured examples in Explore, a six-question input explorer with one timed fictional meal record, reversible examples from seven regions, direct experiment switching on phones, adaptive entry and replay controls with visible explanations and direct steps, resumable Paths with illustrated stops across four experiments and nutrient-specific guidance from the meal overview, searchable activities, layers, labels, saved framing across jumps, previous and next visits, selection-linked readings, supply and return on a partial vessel network with three arch-to-destination traces, both sides of the pulmonary circuit selectable from the exercise route, and two live sections with in-place comparisons beside each experiment on phones and wide screens, simultaneous tissue samples for gastric emptying, insulin, water conservation and oxygen transport.

</details>

## Movement

**[What changes if I walk after eating?](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=60&compare=walk&live=1&pose=0.3911034,0.0138036,0.9202432,0,0,0&angle=surface&phase=0.671869&fibreAt=0.26&waveAt=0.72&wide=1&full=1&still=1)** Resume motion. The thigh and the line to its sample move together. Hold a phase at the stomach outlet and a different instant in the muscle capillary. Select the muscle sample to hold the stride. Enter it to inspect oxygen transfer. The amounts beside the fibre describe meal glucose used by all muscles, and **Used** locates that same quantity alongside the other tissues. Before the walking interval both amounts match.

**[From bone or vessel to activity](TOURS.md#muscle-and-movement).** Locate also covers the current 320 skeletal entries (including cartilage) and 1,065 blood vessel entries (643 arterial, 422 venous). Each map outline and list entry selects the corresponding mesh in place. These are atlas entries, not counts of distinct anatomical structures. Both arms and the right leg link to supported movements. In Exercise, mapped vessels on the leg circuit link to the corresponding blood route, including a lung or heart view, pelvic junction, representative fibre or calf pump where available. The magnifier shows the selected mesh. Tissue examples are illustrative. The total flow reading cannot resolve the flow in an individual branch.

**[Find a specific muscle](TOURS.md#muscle-and-movement).** Locate includes 461 selectable entries from the current atlas, including facial muscles. Front and back projections share the same figure and reverse the drawing order. Small, overlapping and deep parts are easier to select from the list. A selection keeps the current clock and camera in Exercise, Meal, Water and Heat. Choose **Show on body** if a part falls outside the current picture. Try the muscle activities before the body finishes loading. A red cell, a sarcomere, a mitochondrion and its motor should lead back to the same selected muscle. Repeat with glucose entry and storage on the other side after a meal. The sections illustrate the selected muscle with a shared model. Activity and oxygen signals are specific to their experiments.

**[One in, one out](TOURS.md#muscle-and-movement).** The amino acid route ends at the same fibre. Watch the gold ring enter and the blue ring leave through a single pocket. Tap either molecule or the green carrier. The wider fibre still leads to a ribosome. The pair illustrates a change of composition. The model pools amino acids.

**[From the blood map into a carrier](TOURS.md#muscle-and-movement).** On the glucose route, the last two stops bring up the selected site in the muscle membrane. Enter the moving section to inspect that same ring or use **Enter muscle** to look across the fibre. Compare the usual response and half sensitivity at that site. The local sample only appears when the frame supports an added delivery.

Following a glucose removes the layers in front of that exact site. The cut shows head groups and paired tails, with a gap for each carrier that actually arrived. A site without a recruited carrier keeps its two layers across the opening. The gold and orange sugar uses a magnified [glucose structure](PHYSIOLOGY_MODEL.md). The same section works in both panes. Return to the overview to see the uncut patch.

In **Insulin response**, the window at the thigh follows a vesicle up to the surface. The gold circle marks the same example in the two runs. Selecting the ring holds it in place. **Enter** opens that site, **Compare both** shows it in both membranes. A selected glucose carries back to the body when leaving the comparison. If either run lacks meal glucose the aid disappears. The experiment time and replay are independent.

**[What changes in a working muscle?](TOURS.md#muscle-and-movement)** Hold part of a stride. Inspect a muscle, its attachments and the calf pump. Compare fibre activity with the blood arriving.

**What to check next**

[Compare the new glycogen](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&live=1&still=1&watch=insulin&trace=mealMuscle&pair=1&compare=sensitivity&site=granule&match=reserve.glycogen). Look for gold in both samples and blue where more is stored. Tap a blue branch twice. Neither panel should move. Tap the name above the pair to see how it works. At minute zero only the older cores should remain. The branches illustrate the relative amounts stored from the meal across all skeletal muscles. The position of each branch is illustrative.

**[Between blood and muscle](TOURS.md#insulin-and-storage).** Search **Watch insulin reach a muscle** in Explore or use the capillary at the arterial stop to find the vessel lining and step into the tissue fluid. Select the muscle receptor and enter the binding view. The crossing itself stays hidden because the mechanism is uncertain.

**[Insulin at muscle](TOURS.md#insulin-and-storage).** Stop at the muscle response. The two windows cover the same membrane at the same moment. Select the receptor or the glucose carriers without leaving the route. Each caption opens its corresponding close-up. With half sensitivity, the moving step under Glucose entry sits above the muscle response and its difference from usual. The step follows the route control. The response follows the experiment clock. At rest there should be no extra carriers or example of meal sugar entering.

In **Meal → Insulin response**, compare the same minute at usual and half sensitivity. Select **In arteries** and compare teal at minute zero and minute 60. In **Play route**, track the band against the underlying walls. Check the short return above the liver in **Torso**. Pick the lit wall or use the crosshair. Selection should keep the same view and minute while the branch is named. Move the slider and check that it clears. Scrub a crossing in the body view, compare sensitivity and check the sample against the glucose in the receiving tissue. The clock should stay put while you scrub. Turn a phone sideways and check both samples, the five blood and tissue readings and the camera controls. Select **Response**, tap the muscle and then choose **Stored**. Verify the purple response and gold store layers keep the same muscle selected, both at usual and at half sensitivity. Enter glucose delivery or glycogen storage and come back. Compare how each layer changes with the numbers and the two tissue samples. Reset to minute zero.

From the blood map, compare the glucose remaining in muscle blood with the amount from this meal stored across all muscles. Keep the same site through a change in sensitivity. Check the gold ring at the surface, its membrane crossing and whether storage is offered. Repeat with a second site where the two responses agree. Ten numbered examples illustrate the response to the meal. They do not estimate the number of carriers in a biopsy.

Follow O₂, pause over muscle and open **Muscle · Last 10 s**. Compare a litre against the ten-second total at the start, during work and in early recovery. Does the signed change in the oxygen held in muscle blood explain the difference between what arrived, left and was used? Keep the replay still through each change. Try with a single effort, a pair and at minute zero.

At eight minutes of Exercise change 60% to 30%. Compare the blood reaching muscle per minute, oxygen use and the gold folds in the muscle window. Then open a fibre and watch one red cell. Keep the amount left in each litre separate from the amount used across all muscles. The pulse on one group of folds should follow arrival, fade, and reappear on a backward scrub. The small layout keeps the oxygen reading first when space is tight.

Compare the brow and cheeks at rest, during effort and in recovery with the walking pose switched off. The drops and skin colour follow two separate whole-skin estimates. Hold the clock and resume motion. Small drops move against the skin while the head turns. Verify the ears and brow remain selectable from the same views.

At a held step, turn from the front to a side view. Check that the palms face the thighs, the arm opposite the forward leg comes forward and the hand clears the hip through mid-stride. Tap the left forearm once on a phone. The muscle should stay selected until a separate tap on **Radius**. Hold to identify, drag to turn and pinch to change scale.

In the full-screen Exercise body select a working muscle, then switch from the thigh to the calf. The tissue view follows the moving muscle. Change the oxygen crossing and stride independently. Check the phase when entering the capillary, opening a link and returning from the detail. The local illustration uses the same whole-muscle exchange model for every selection. Recruitment by muscle would require additional inputs.

Open **Knee → Joint view**. Sweep across the two pads and the crossing ligaments. Hold the depth and change the bend. Taps on the cut identify the correct bone. The pale edge and spongy interior illustrate bone structure. Choose **Above shin**. Bend the leg, tap either pad and compare its front edge with the dashed start. Slice either side at that angle. The pad surfaces follow the illustrated joint space. Pad travel is a guided example with fixed roots. Contact pressure, independent tibial rotation, injury and a walking load are outside this example. Select the thigh bone or shin on its cut face. **Bone tissue** opens a representative network of struts and marrow fat cells with one active surface. Inspect either, then move from one strut to the working cells. Review what the cut and the return do on a short screen. The local replay has no link to a measured density, training response or predicted change in the joint.

**How inputs should carry through**

Effort and organ-level fuel use → show shared demand and representative fibre action. Require a movement model or supplied motion for specific recruitment.

<details>
<summary>Detailed inventory</summary>

Eight front and seven rear selections on the body and in Parts, action cues for 14 paired muscle sites, both calves with three selectable routes through the Achilles tendon to the heel, both upper limbs with 14 selectable muscle routes and a guided elbow bend, palm rotation and selectable structures, direct entry from a selected muscle on the held stride to the seated right leg, 22 additional muscles and tendons in the seated knee and reflex, an adjustable held stride with aligned facial inserts, direct selection across regions, knee angle and working close-ups during Exercise, flow shading over the limbs and 461 selectable muscle entries with action or support descriptions and a separate skeletal layer, one trabecular remodeling cycle with a refill comparison, amino acid transfer from blood through muscle membrane to a row of ribosomes, one five-stage ribosome cycle with a selectable chain and tRNA pair, opening fibre with scrubbed capillary transfer, nuclei, myofibrils, calcium stores and cut-open mitochondria, cristae, complex IV, ATP synthase, capillary transfer, aggregate muscle use, slower recovery of muscle blood flow than demand, ATP and calcium in a sarcomere, filament overlap at the seated right knee, attachment motion, visible lever arm and extra cuff torque, a tap replay, reference walking at three speeds and four selectable muscle signals visible on the held atlas and in the comparison, a calf view that follows the shin and an opening venous sinus, live local sections on selected leg vessels linked to oxygen exchange and calf compression.

</details>

## Mouth, esophagus and stomach

**[Which piece gets through?](TOURS.md#mouth-and-stomach)** Keep the cut wall and both pieces visible at the same time. A tap on either label should leave the other piece identifiable. The smaller piece crosses the ring. Selecting the larger one still lets you switch to the flake for the trip to the intestine. Close the wall to hide the two markers.

**[Which bite lost this scrap?](TOURS.md#mouth-and-stomach)** Tap a loose edge beside a cluster of food and follow that bite. Compare **Together**, **Splitting** and **Apart**. The smaller pieces should travel with the liquid while the cluster turns. Reverse time to check the original sample. In the Water experiment there should be no food.

**[Where the stream lands](TOURS.md#mouth-and-stomach)** The **Juice mixes** marker appears over one spread of fluid at the pool. Tap to isolate the source in place. Compare the same numbered pit at **By folds**. Check the angle, height and clock on the return from **Follow juice**, including a short portrait viewport. This picks one of ten example sites on the visible bank.

**[Where the food meets the wall](TOURS.md#mouth-and-stomach)** Ride inside, then look over the pool. Move the contraction backward. The lift at the edge and the wet patch on the lining should follow the moving folds. Compare a drink, an empty example and the cutaway. Only the cavity has a closed wall around the surface. The contact shading and slight rise are illustrative. The liquid level still comes from the modeled stomach contents.

**[Same meal, different timing](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&live=1&still=1&compare=retention&trace=stomach)** Change **Emptying** from **Scan** to **Model**. Compare the food level and open space above it, then compare the villus uptake. Follow **Track glucose**. The four fictional marker readings constrain retention only. Local wave speed, nutrient split, absorption and storage are modeled. In **Inputs → Stomach** remove the scan to restore the usual comparison.

**[Hold the stomach open](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&still=1&compare=retention&trace=stomach&organ=stomach&view=cutaway&phase=.46&cut=100&angle=surface&pose=0,0,1,0,0,0&full=1).** Press **Contents** and alternate **Model** and **Scan** beneath the graph. Try **Over pool**. The selected food and place in the squeeze should hold while the pool changes. The percentages refer to the original solid meal still in the stomach. The ≈ sign marks an estimate between samples.

**[Find a bite from Meal](TOURS.md#mouth-and-stomach)** Open the stomach window and choose **Find a bite**. The wall and camera should stay fixed. The magnifier is on a visible cluster, favouring one coming apart at the current meal time. Use **Follow this bite** for the slower breakup, protein and passage into the gut. When only traces remain the suggestion goes away. The numbered picker still lets you investigate a particular bite. For a single squeeze use **Watch food split**, then **Ride flake** beside the tissue labels.

**[Is a crumb breaking off the same as protein splitting?](TOURS.md#mouth-and-stomach)** Keep a mixed meal bite in place. **Meal protein** compares the same numbered sample under two fixed pH assumptions. The amounts are for the whole stomach. Open a chain for one successful pepsin reaction. Return to the original fragments at the same time and squeeze.

**[Can I watch the pieces come apart?](TOURS.md#mouth-and-stomach)** While following one bite, Watch breakup slows down just that interval of the meal. The squeeze stays put until you move it. The replay stops at Apart and disappears for an incomplete interval. See how the timing changes with another group, and try holding a moment to inspect a fragment.

**[Is it the same group of food?](TOURS.md#mouth-and-stomach)** From above the pool, select a torn piece or pick Bite 7. Its lens and the closer study show the same fracture pattern. Follow it as the large pieces separate and the liquid reaches the newly exposed faces. Switch to a different bite without moving the observer, then choose Follow this bite if you want to change the view.

**[Where can I stand inside?](TOURS.md#mouth-and-stomach)** The first drag on the outer stomach opens the lining in the same frame. The wall and the wave have separate controls. Selecting Folds or visible Contents adds a direct view along the lining or across the surface. These are two stops on the same route from the inlet. The inside view preserves the selection and the wave, even when the meal is held.

**[Can I see the water move without emptying the stomach?](TOURS.md#mouth-and-stomach)** In Water, choose Contents and Over pool. One wave changes the surface under the bubbles at a held minute. Moving the experiment clock changes the amount. When the drink is gone the sheet disappears. On the same route after a mixed meal, clear curved bubbles sit alongside amber oil and rough fragments.

**[Where does the liquid on the fold come from?](TOURS.md#mouth-and-stomach)** The descent looks across a bank of folds. At **By folds**, the **Juice source** label follows the opening of Pit 8 on the moving lining. Compare a meal with water. Tap to see the gland beneath that spot, then follow the pale film. The opening is an enlarged example. Its pace and size do not measure acid output.

Selecting **Juice** opens a live view of the swallowed material above the lining. **In liquid** opens that magnified current. The pair beside the mucus and the one passing above it are illustrative. The gland and its secretion do not supply these microbes. Check that the magnifier clears with no meal or drink. Each local replay keeps its own position while the experiment time stays fixed.

Open either circle for a protein sample. The close-up shows one successful cut. At the held minute, the rows show ten equal portions of the remaining protein, with the selected one outlined. Under the pH 4 assumption you see pH 2 for comparison. Replaying the cut leaves those rows untouched. Changing meal time updates them.

In **One gland**, select **Juice** to follow fluid through both branches and out into the contents above the mucus. Check a mixed meal, a drink and just the coating. At **Food level** select a strand through the fluid. Compare the same numbered portion under the two fixed pH assumptions. Opening the comparison keeps the position of the gland and its controls. A local release moves the material without changing the amount of protein cut.

At the end of a release, a representative food fragment turns as the film reaches the meal. **Food edge** appears over that piece only when it is in view. A tap selects it there. **Follow edge** follows the gap between its two faces as it sheds fine crumbs. The local view widens with their separation. The two torn faces, their chips and the position of the tear carry into a magnified sample of the current. The relationship between the clocks is illustrative. The release does not cause an instant cut. Water alone and an empty stomach have no food to select here.

The leading drop now leaves a thin, uneven film on a moving fold. Bright arcs shift with the viewing angle and the thicker parts of the liquid. The attached end and the contact with the meal still use the moving lining and liquid surface. This is a visual model of a wet surface. Width and brightness do not measure acidity or secretion rate.

**Watch release** is available directly from Gastric juice in the opening and inside the cavity. If the pool hides the sources it follows one of the ten pits now releasing or about to start again. The camera rides down a real fold in the moving mesh, then follows the film as it fans out over the liquid. One gland keeps the same pit number. A selected pit still opens at its own exact phase. The film tint, opening size, release timing and microbe are explanatory illustrations.

In the Meal overview the front of the liver leaves a window over the stomach. Touching those exposed folds selects the stomach. Turn toward the liver or touch it beside the opening to inspect it instead. The same cutout applies to the contents view. The intact body and liver study keep their own overlapping anatomy.

**[Where did the bite go and what changed it?](TOURS.md#mouth-and-stomach)** Follow a swallow into the stomach. Open the wall. Watch a fragment meet juice, break apart and leave. Compare with water.

**What to check next**

Scrub the larger view slowly across the stomach inlet. Can you identify the same cluster of torn faces before and after release? Try the mixed meal, the delayed inlet and a sip. At the start of a second swallow make sure the first bite stays in the stomach while the second travels. A bite becomes selectable in the pool only once received.

On the opening Meal or Water view use **First bite** or **First sip**. Compare the wall closing above the mouthful with its enlargement. Does the first arrival settle without a cut to a different position? In the enlarged pool pick a bite. Rewind to the first swallow and check that a later bite cannot remain selected. Enter the stomach and return at the same point. Close the wall.

Choose **Digestion at 0:00** with a bite selected. The clock now starts with the entire amount. Look for the pieces separating on that same group. When the model shows food leaving, choose **What gets through?**. Compare the example pieces, move the squeeze and return to the numbered bite with that same squeeze and meal minute. At zero, check that no outgoing flake is offered.

In **At stomach**, select a falling piece before it meets the surface. Watch the surrounding wall and other pieces fade. The pointer should end on the selected group, with its magnified surface in the centre of the window. Try an earlier bite too. Follow that one group through the landing. Watch the lower faces darken while the dry faces stay pale. The turn follows the inlet and the slope of the illustrated liquid. Choose **Watch inside**. Check the same bite number and the amount received so far. Choose another bite inside, come back and rewind to before its arrival. A bite number identifies a group of illustrated fragments by arrival order, without assigning it a separate lab measurement. Closing the wall should hide all picks inside. The amount received uses the same illustrated share as the pool.

Switch between **Full passage** and **At stomach**. Pan toward the inlet, save a link and open it on a short, wide screen. The inlet should stay in view. After entering the stomach and returning, go back to the meal timeline. Look for the full digestive system again.

Watch the surface as a mouthful lands, first from the front and then from above. Try water and a mixed meal at the same stage. Check that a submerged fragment can still be distinguished from its surroundings. Scrub back to one bite. Later pieces and their influence on the liquid should disappear together.

Choose **First bite** in Meal or **First sip** in Water. Pause just as the first mouthful lands, then move the slider a little past it. The same mouthful should stay there while another approaches. Try **Watch inside**. Look toward **Inlet** and tap the folds just above the opening. Select the inlet itself. Can you see the walls part, the next bite or sip pass through, then the folds meet again? Advance the filling and return. **Back to** restores the minute you left. **Play from 0:00** starts the experiment with the full amount. From inside choose **Follow bite** or **Follow sip**. Try **At inlet** with both timings. Seek **Falling**, compare **Cutaway** with the inside view and press **All arrivals**. The same mouthful should still be in the air. Compare the rotating fragments with a sip. Look for the spreading ripple, bubbles rising in its wake and disappearance of the stream surface as it joins the pool. The twelve arrivals illustrate how the contents build up. Their size and timing are illustrative.

Inside the stomach, turn a narrow phone sideways. Check that the travel slider, mixing wave and camera controls remain usable above the meal timeline. Swipe the row of structures to find oil or a particular bite. Close the controls, pick the lining and check the camera on return.

On the live **Meal** page watch the pylorus. The ring stays in the left window. Check the return of the larger piece and the crossing of the pale flake against the open stomach and the first bend on the body. Go to minute zero. Confirm that nothing crosses the ring and that neither piece leaves a shadow. Try water too. Compare the visible meal after mixing with the new meal at the same point in a contraction.

From **Meal → Stomach → Enter stomach**, try **Ride inside** in the expanded view. Stop by a fold. Return to the cutaway and choose **Through inlet**. The route should stay where you paused. On an initial visit with no selection, **One gland** sits beside the wall control.

From inside the stomach, choose **Open**. Tap the pale flake on the liquid at the outlet. Confirm the camera holds and the surrounding food fades. Choose **Ride flake**, then **Back inside stomach**. Check the flake, distance, opening and meal minute. Go back to minute zero with the flake selected and check the cue about no food crossing.

Over the pool, tap **Contents** and choose a bite. The close-up isolates the same pieces and follows them even if they are out of view or submerged. Check the last moment with a 75 g mixed meal. Bite 2 is gone and traces of Bite 7 remain. The locations are illustrative.

Expand **At the pits** or ride a selected bite. Turn a phone and use **Hide controls**. The wall opposite the camera should stay behind you. Follow a release down its fold and watch the moving edge part the food. Switch pits and check the pieces stay in place at the same moment. Open the gland from the circular preview, move the secretion and check **Back inside** at the new instant.

Above the stomach pool select **Gastric juice → In the juice**. Tap the pale pair and choose **Follow pair**. Move the wall slider while the same two examples drift across the surface. At the open wall the amber wash and the pale boundary belong to the acid illustration. The two examples have no assigned species or outcome. Return by **Whole sample → Back to pool**.

Choose **Pick a part → Swallowing**. Try **Frame passage** and **Fill up**. Compare the first, sixth and final mouthful, both outside and inside. Can you see which contents have settled and which are still falling? Check that returning keeps the new position and that the replay is clearly separate from digestion.

Tap the tube above the stomach. Is it clear which way the squeeze moves and when the lower ring admits the food? Check that the meal clock stays still. Compare the landing of a bite and a sip. Open the swallow, move it a little and come back. Is the *new* instant visible in the same place?

From a paused meal on the live body, visit Chew, Swallow and Emptying. Can you return to the same two windows without losing the wall setting, camera or contraction? On the body, follow a coarse piece as the outlet opens and closes. Compare its return with the fine food in the zoomed view. From the pool, tilt towards a bite at the end of filling, start digestion and check that neither the bite nor the surface jumps. Return to the previous wall opening. At a narrow width select a bite and drag time while watching the stomach. Compare **Contents** changing with meal time against the squeeze repeating at fixed stomach mass. Inspect a piece and replay the tear below the moving liquid. Follow the lighter part to the bend and the heavier part back upstream. In the expanded view check the protein bar at the start and after twelve minutes. Compare the current beside the lining with a drink at the same replay position. Check that the food clears while the pair by the mucus keeps moving. At the probe, compare surface secretion with less bicarbonate while the food above stays the same. Keep the local buffer example distinct from whole-meal pH. Separate mechanical mixing, secretion, chemical change and release.

**How inputs should carry through**

Meal type, amount, time, emptying and supported secretion state → changing contents and outflow to duodenum. Meal mass is available separately for three nutrients. Meal pH is an explicit assumption.

<details>
<summary>Detailed inventory</summary>

28 teeth, a sealed upper bone section, a selectable inner cheek and the corresponding buccinator at the same phase, jaw movement with cheek and muscle attachments, an enlarged parotid acinus with exocytosis, an intercalated duct and striated duct, grinding, a cheek opening with an attached film and a wet patch on a moving food fragment, two fictional timed duct collections and an unmeasured example, starch cleavage, tongue collection, a short replay of tongue contact with the fixed hard palate and lift of the soft palate, a shared moving bite with softening pieces and attached flakes from the teeth onto the stomach lining or a separate sip with a moving inside view and stationary inspection of a chosen stretch of wall, repeated mouthfuls entering a filling cutaway and the same inside view of each landing into the start of mixing, a moving viewpoint and draggable location map from the esophagus down to the pool, ten selectable releases with a shared phase across cutaway, fold and gland and a moving viewpoint along each film, gastric juice emerging onto folds and meeting the changing liquid surface, shared groups of chewed pieces at and beneath the moving surface with selectable oil in mixed meals, a brief ring of water around swallowed air, a side view of the throat and an upward view of vocal fold closure, linked breathing pause with lungs, branching airways and diaphragm, a moving esophagus with unfolding wet lining, lower sphincter section, reflux and clearance, seekable pH samples and a spread view of the draining film with an independent local lining finding, a waiting bite or sip, continuous inlet section, selectable gastric folds and a waterline fitted to the lining, a single overview cut through stomach and gut, a shared moving outlet and receiving bend in the digestive overview and in-place inspection, with selectable passage, phase cue and return from the bend, in-place wall sliders and contents within the atlas cavity, continuous outer wall, layered section, one seekable contraction, individual mouthfuls selectable from arrival to separation with a moving magnifier, an optional moving camera, a descent beneath the same meal with a visible current carrying fragments off a torn edge, selectable returning food and a flake carried through to the first bend, approach to pylorus, mixed food, live current and mucus samples at the wet lining, a moving gland window at a selected opening with the reverse view inside the gland, a section through both glands with a view down the opening, parietal cell membrane recruitment, local acid release, a selectable H⁺/K⁺ pump, a probe in the protective mucus, a selected bite shedding flakes with meal-time stops for visible stages, ten selectable protein samples with paired pH views, a pepsin fold with a seekable cut and the share of remaining protein in shorter chains, water, a section and an inside ride on the same wave through the pylorus, a crumbling edge under the meal and two pieces selectable on either side of the ring.

</details>

## Small intestine

**Check the view from inside a vessel.** Turn around [a glucose molecule](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.73&still=1&full=1) just after it passes through a pore. Select it in place, release it and follow its passage into the wider vein. Compare [a fat particle](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!!villus-5680!wet-0~villus-5680~fat&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.73&still=1&full=1) on the same villus. Can you still distinguish the sample from the curved wall and tap it after turning?

**[From the meal to a cell](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=activity&still=1&full=1).** Use **Follow glucose** under the open bowel. Watch the gold ring reach a cell, follow it out towards blood and choose **Whole villus** to find that cell on the lining. **Back to intestine** restores the organ. This shows a representative crossing and a whole-intestine rate. There is no estimate of flux for an individual loop or cell. Move the experiment to zero to check the shortcut disappears. The same control follows water after a drink and the selected material in a mixed meal.

**[Inside the carrier](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=gut&view=glut2~villus!activity!base!glucose!exit-cell-4500000&phase=.5&cut=96&still=1&full=1).** **Glucose exit** opens from the blue side of the selected lining cell. At mid-cycle close the section and tap the protein. Open the section and tap the ring in the same place. Step to release. Switch between **More in cell** and **More in tissue** and check which side receives glucose. Only the outward release offers **At vessel wall**. Follow it to the capillary pore on the same villus or fold, inspect the gold ring there and continue to the portal vein. **Back to cell** from the carrier should restore the exact original sugar and section. Compare the same crossing in the first bend, along the lining and in one villus. The [local example](PHYSIOLOGY_MODEL.md) does not alter the meal.

**[Leaving a cell](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~bend!antrum%2521cutaway%2521flake!leaf-27321!open~leaf-27321~glucose-1000000-base&pose=-0.1085323,0.1213589,0.9866574,0,0,0&angle=gut-contact-track-bend&cut=100&phase=.45&full=1&still=1).** Tap the blue transporter or select **Exit** on the villus. Pause just inside the cell, at the protein and just outside. Keep the gold glucose visible with the selected protein and show the separate journey through tissue fluid before blood. Check that the brush, pump and exit are individually selectable on the same view.

**[A villus at minute 30](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=60&compare=retention&organ=gut&view=bend~antrum!cutaway~leaf-27321&angle=beside-leaf-27321&pose=0,0,1,0,0,0&phase=1&still=1&cut=100&full=1).** Switch to **Model**. Check that the liquid reaches the same villus, that carb uptake changes, and that the camera stays beside the wall. The liquid level is an illustration of available contents, independent of the number of real villi in contact.

[Delivery at the ring](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=60&compare=retention&organ=gut&view=bend~antrum!cutaway&angle=one-portion&pose=-.196,-.059,.979,0,0,0&phase=.257&still=1&cut=100&full=1) follows the same modeled meal rate in the stomach and the duodenum. Compare **Scan** and **Model** at 30 and 120 minutes. The direction of the stream stays the same while the faster example switches sides. Check that the pale fragment can still be selected among the others. At minute zero the moving portion and **Step inside** should be absent.

**[A vessel behind the neighbouring villus](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-27321&angle=beside-leaf-27321&pose=0,0,1,0,0,0&phase=1&still=1&cut=100&full=1)** In the first bend, try the green lymphatic near the base and the red loop near the tip. The neighbouring leaves are faint context inside this silhouette. The cut must reach a vessel before a tap can select it. Outside the chosen leaf, neighbours remain selectable.

**[From brush to blood or lymph](TOURS.md#how-to-explore).** In Meal the live window moves in for the crossing. Trace the gold glucose ring from the green entrance to the blue exit, then find its passage into blood. With fat, the wider view holds the incoming cluster until the contents separate. Watch for the package inside the cell and the vessel that receives it. Tap the circle for the step on a tight screen. These are enlarged examples. The rate is for the whole intestine.

**[Entering a vessel](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~bend!antrum%2521cutaway!leaf-27321!edge~leaf-27321~glucose-1000000&pose=-0.1085323,0.1213589,0.9866574,0,0,0&angle=gut-contact-track-bend&cut=100&phase=0.64&full=1&still=1).** In the chosen villus, follow a small molecule through the enlarged pore of its own capillary. On the [fat route](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~bend!antrum%2521cutaway!leaf-27321!edge~leaf-27321~fat-1000000&pose=-0.1085323,0.1213589,0.9866574,0,0,0&angle=gut-contact-track-bend&cut=100&phase=0.625&full=1&still=1) watch the edges of the lymph vessel open and rejoin. Tap an edge to isolate it. Inspection holds the replay at the same instant. Repeat in the open intestinal fold.

**[Under a villus](TOURS.md#intestines-and-digestion).** Beside a selected villus move from Surface to Vessels. The cell tops recede from the tip, exposing the capillaries and central lymph channel. The rear tissue and the position of the liquid remain visible. [What crosses the lining?](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-27321&angle=beside-leaf-27321&pose=0,0,1,0,0,0&phase=1&still=1&cut=0&full=1) offers an in-place choice when liquid reaches the closed surface. Explicitly choose glucose, amino acids or packaged fat in the mixed meal. The default shortcut keeps following the selected meal component. **Back to wet edge** restores the held wave. [Look across the wet edge](http://localhost:3016/body/?case=meal&dose=75&t=24&organ=gut&view=bend~cutaway!cutaway!bite-7!pool~leaf-27908&pose=0,0,1,0,0,0&angle=beside-leaf-27908&cut=0&phase=1&full=1&still=1). A fragment passing close to the lens fades and lets a tap reach the villus behind it. On either side the meal is still selectable.

**[Entry to blood](TOURS.md#intestines-and-digestion).** Step through the red capillary wall with glucose, amino acid or water. Pick the opening before the sample arrives. Watch the sample enter the space between passing red cells. The pore stays in place through the replay.

**[Entry to the lymph vessel](TOURS.md#intestines-and-digestion).** Follow the gold fat package through an opening between two overlapping cells. Pick either edge to keep the opening and package in view. Compare with glucose entering blood.

**[Hold one absorbing cell](TOURS.md#intestines-and-digestion).** On the villus replay, switch between the entire villus, the moving nutrient and **Frame cell**. The fixed frame stays on the brush, nucleus and exit even as the nutrient reaches blood. Tap either carrier, the bristles or the nucleus. The outline of the cell and travelling sample stay visible while other tissue fades. Step through the crossing. The replay names the current stage even with a part selected. At the same minute, switch to protein or fat and check that neither glucose carrier remains in the illustration.

**[Where the blood journey starts](TOURS.md#intestines-and-digestion).** On the first stretch of either blood route, the moving gut section uses the same cell and receiving vessel as **Enter villus**. Check the same minute before and after opening the cell. At zero uptake there should be no route into an active example here.

**[Two faces of a lining cell](TOURS.md#intestines-and-digestion).** The arrows on the moving fold stop at the food-facing brush, in the cytoplasm and at the tissue-facing carrier. Select either carrier in place. The green and blue structures are specific to this example of glucose transport. Switch to fat and the same site instead shows assembly of a new particle bound for lymph.

**Free glucose.** Follow the gold ring through the brush border and into the villus. It has the same atom positions when you inspect a sample in a liver channel or at muscle. These are examples at different scales. A liver releasing glucose can contribute from stores even while food is entering the gut.

**[Follow a sample off the food](TOURS.md#how-to-explore)** From inside the first bend or beside a wet villus farther along the intestine, choose **Follow uptake**. The replay starts close enough to watch the material cross the selected cell. A direct tap on the exposed liquid in a section keeps the wider framing. On narrow phones, the route to the lining and the way back share two rows. Compare the same instant in both views and return through the portal branches. The crossing illustrates a sample of the meal at the chosen minute. The model does not identify an individual molecule in another organ.

The close section shows the current moving around a villus, a wet brush and separate blood and lymph routes. Touch the liquid then a cell. Switching between liquid and lining should preserve the camera. At both ends of a replay the tracked sample and its surroundings should agree with the selected experiment.

The meal and drink windows hold the brush border, one opened cell and its exit in view as a sample crosses. The caption follows the stage when selected. Only after transfer does the camera follow the receiving vessel. At zero uptake the window shows the tissue at rest.

**[Watch the wave arrive](TOURS.md#intestines-and-digestion)** Choose **Slow wave** beside the wall. Pause and scrub through the last part of the rise. Compare **Start** with **End**, reveal the vessels, then return to **Full trip**. The experiment clock, chosen tip and camera should hold. The full slider should agree with the instant you left. The replay cannot turn an untouched projection into one that is wet.

**[What moves beneath a still wave?](TOURS.md#intestines-and-digestion)** Beside one wet villus, press **Flow**. Check the blood cells, then select **Lymph** to isolate the pale channel. With a mixed meal, watch the small gold packets move independently of the liquid outside. After water there are no meal fat packets to replay. Pause and scrub the wave. The opening, site and experiment time should stay fixed.

**At the waterline** Check a meal and a drink. Scrub a little back from **Folds** and then forward. The highlighted rim should move along the exposed cells where the fluid reaches them. The label should change when the wave reaches the tip. Check that the rim stays in place while revealing vessels and recedes with the wave on the way back.

**[From a bite to absorption](TOURS.md#mouth-and-stomach)** Choose Ride flake while following a bite with food leaving the stomach. The sample passes the outlet and ducts and stops beside the folds. Meet the lining and follow glucose into the villus. Return to the same bite and the same contraction. The origin is also saved in a link to the crossing.

**[Arrive at the lining with a flake](TOURS.md#intestines-and-digestion)** Scrub back towards the ducts, then return to the folds. The little **Villus** ring should settle on tissue touching the wave. Select it. The camera and the clock should hold while you read the description. Open the glass on the other side or choose **Stay at wall**. After **Rejoin flow**, the same projection should still be within reach.

**[What passes through the wall and where does it go?](TOURS.md#intestines-and-digestion)** Choose a nutrient on the live body. Enter the passage from **Inside gut** and use **Find a wet villus**, or tap a projection yourself. Follow glucose through one cell into blood. At **Travel with it**, tap the brush, the purple nucleus, the cell and the folded tissue-facing edge. Try their labels. Only the selected part should remain bright. Check a link to that selection. Change nutrient and compare the same part at the held instant. With glucose selected, tap the brush and choose **Glucose entry**. At the last step, compare the two sides of the carrier with and without sodium. Check both a direct return and a saved link from the transporter after turning the cell. Return to the whole villus and end the replay. There should be one cell in that spot. Check the space between the gold ring and the vessel while it is in tissue fluid. As it travels around the turn, watch the discs either side. Select the ring at the base, follow the portal route and come back to the same load at the same point. Follow fat from the same lining into lymph. Return through the portal route and check the same selected part. Change nutrient and check the same projection. Recheck at a minute with no uptake.

**What to check next**

When you select a villus, its neighbours stay translucent with a visible crest above the liquid. From the seat beside a duodenal villus, pick a smaller neighbour and check that the same seat, replay time and selection survive opening the tissue, returning and reloading a shared view. Check the cell tops beside the waterline and compare the same surface after opening the villus. Drag the current back until liquid leaves the visible lining. A buried root should never keep the contact label active. The edge marker follows contact. On a portrait phone, open this villus and follow glucose. At the first replay step, tap the gold ring and the brush without panning. Both should fit even when you rewind to the start. Tap the purple pump. The camera and scrubber must stay still while the step stops change to sodium. Check the counts at entry, at the pump and during potassium return. Change to fat or water and check for leftover ions, options and captions. In the travelling view, tap the brush, the dark nucleus and the cell exit at 35%. Keep the same replay time, camera and canvas bounds. At the brush, try **Glucose entry** on both the duodenal and the intestinal passage routes. Save the sodium comparison, reopen it and return to the same selected brush. Check the parent fold, replay time, camera and meal minute. At 76%, pick the blood vessel. Return through the opened villus to the same fold. The selection names the available route to blood or lymph and reports a whole-intestine rate. Check that the route still agrees after choosing a nutrient or moving the meal clock. A selected projection alone is no evidence for local flux.

In Water, compare the empty coils with the same view near peak filling. Can you see the blue pockets and the bladder at once? Rotate the body. Choose the blue curve just after the stomach and enter the bend. Return to the body, clear the bend and the intestine, then see if the gut and urinary tract can still be distinguished.

Seek a wave with Current. Check the same bend, moving meal and liquid in cutaway, above the channel and at the waterline. Check the wakes of moving fragments against a drink, a shallow pool and a time with no added contents. Check that a ripple by itself never opens an uptake route. Turn toward a wet villus, follow the selected material and return to the wave. Compare [fat and protein](TOURS.md#intestines-and-digestion) at the same fold. The chosen nutrient sets the displayed rate, material on the lining and default crossing. A named vessel can change the route. Check for no crossing when only the chosen rate is zero. Open and close the wall around one wave. Select a villus directly or with Villi. Open the same projection, follow uptake and come back to its mark. Check exposed folds and fragments for sideways movement. Check movement and absorption across different segments before assigning regional measurements.

**How inputs should carry through**

Inflow, contents and nutrient absorption → declining contents, uptake into the appropriate route, then liver or lymph. Do not apportion regional rates without a model.

<details>
<summary>Detailed inventory</summary>

A [magnified crossing](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose-brush&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.35&still=1&full=1) with in-place inspection of the brush, cell, nucleus, tissue side, cargo and both vessels and a switch between glucose in blood and [repackaged fat in lymph](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!!villus-5680!wet-0~villus-5680~fat&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.73&still=1&full=1), selection through overlapping fine branches, in-place inspection of circular muscle with a moving cross section and local contents, selectable sections in place with matched venous and lymph branches, a shared cut through the coils with a separate mixing scrubber on the entered surface and separate pockets of water, fitted first bend, opening pylorus, a side-by-side comparison of return and passage at the outlet, a seekable food or water pulse with section and inside views, a wet edge dispersing into the current, papilla, duct entry, a fixed viewpoint beside a villus with a moving contact line, in-place blood and lymph flow under its translucent lining and an enlarged section with selectable cells, vessels and an illustrative crossing, cutaway, visible contact selection and return to one active wave, travel around a double bend with a visible pool, curved moving folds with varied villus shapes, widened roots and a wet edge traced on the moving liquid, selectable uptake on a moving liquid surface with optional enlarged symbols, a view across the contact surface and a selectable villus with a moving base, absorptive and goblet cells, both flows and a moving view from the pool or a local film on the chosen projection through a specific absorptive cell to blood or lymph, a moving camera from an enlarged oil drop to wall uptake, a side-by-side comparison of active lipase, two illustrative cuts at the 1LPB pocket, a selectable micelle releasing its contents, reassembly and a chylomicron entering the lacteal, folds, opening villus, goblet cells, surface maltase, sodium-coupled glucose entry, peptide transport and cleavage inside the lining, capillaries, aggregate absorption and fat transport through a lacteal.

</details>

## Lymph and fat

**[How does fat leave the intestine?](TOURS.md#immune-system-and-lymph)** Open [the whole duct](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&live=1&still=1&trace=lymphFat&angle=duct-route&pose=0,0,1,0,0,0&organ=vessels&scope=body&view=absorption-route&junctionAt=.47&across=.74) to inspect both ends of a branch. Compare [entry in the first bend](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~bend!antrum%2521cutaway!leaf-26947!open~leaf-26947~fat-1000000-cargo&angle=gut-contact-track-bend&phase=.33&still=1&full=1) with the route along the longer passage. Follow a parcel from the lacteal to a vein. Inspect a storage cell. Distinguish recent meal fat from existing reserves.

**What to check next**

Hold one branch. Follow the villus uptake and valve motion separately, then set the meal minute to zero. Both samples should lose their meal packages. The figures cover the whole intestine. Branches and the widened junction are illustrations.

**How inputs should carry through**

Tagged meal uptake and intestinal lymph inventory → return to blood, transfer and fat reserve. Separate meal fat from the existing droplet.

<details>
<summary>Detailed inventory</summary>

In-place routing of long-chain meal fat, lacteal, illustrated thoracic duct, atlas veins, two simultaneous windows for uptake and venous entry, an opening section of one lymphovenous valve with passage into blood, nine capillary lipase sites with an enlarged release of fatty acids, 19 packed fat cells with individually selectable oil droplets, a meal-dependent rim and linked blood, tissue and storage windows.

</details>

## Colon and microbiome

**[What reaches the colon and what leaves it?](TOURS.md#intestines-and-digestion)** Compare the later fibre example before and after fermentation. Inspect the wall and water movement, then find the remaining material.

**What to check next**

The inlet and local wall motion are approximate. Show regional rates only with support.

**How inputs should carry through**

Substrate and transit scenario → local change, water balance and remaining material. A stool report cannot locate individual microbes.

<details>
<summary>Detailed inventory</summary>

A cut through the receiving cell from fine brush tips to the rounded base, packed goblet cells on the same surface, inspectable mitochondria and nucleus, one working fold and an ATP motor with a removable driving gradient, a close route through fermentation and butyrate uptake, torn plant tissue with tethered strands, microbes on the edges and a tagged fibre balance, a salt path around the cell nucleus and a playable water route along the seam into capillary plasma with a stop for inspection, opened glands with sections through the surrounding cells, pale mucus cups and basal nuclei on the same cut plane, individual goblet cells with a swelling patch at the selected opening and a local replay from granule stores to gel, circulation beneath the surface, separately settling fluid and fibre, uptake at the wet edge, fitted cutaway through the atlas with six selectable stretches, a travelling view along the sample with a locator, selected folds and gas caps, a translucent pool with the wet edge fitted to the moving folds, a local contact cue that stops when uptake does and an in-place fibre comparison, direct selection of plant strands and a route from a highlighted strip to the lining cell, opened wall, sample transit, water recovery, fibre fermentation, crypts, goblet cells, mucus, representative microbes, product uptake and storage in the rectum.

</details>

## Pancreas, liver and biliary system

**[Where does this branch lead?](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&trace=taggedPortal&organ=liver&view=liver-cut~sugar-body~portal&pose=-0.1657925,0.1462875,0.9752501,0,0,0&angle=surface&cut=100&full=1&still=1)** Pick a portal branch in the section. The line points to a connected end downstream. Tap the circular **Meal glucose** window to enter a representative lobule at that inlet. Compare **Portal blood in** with **Arterial blood in**, then choose **Track glucose**. **Back to section** restores the branch. Compare [amino acids](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&trace=proteinPortal&organ=liver&view=liver-cut~protein-body~portal&pose=-0.1657925,0.1462875,0.9752501,0,0,0&angle=surface&cut=100&full=1&still=1) at the same meal minute. Both routes use whole-vessel readings. Switching branches changes the location of the example and leaves its concentrations alone.

**[Same liver, different delivery](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=60&compare=retention&trace=taggedPortal&organ=vessels&scope=body&view=absorption-route&pose=0%2C0.0149983%2C0.9998875%2C0%2C0%2C0&angle=surface&full=1&still=1).** Compare **Scan** with **Model**. The buttons describe the fraction of solids left in the stomach. Tap **Portal vein** beside the anatomy picker. The two samples show the glucose from this meal and the total in the same blood. Both bars use a shared scale, as does the chart when the input changes. Check the ends of the label lines when you turn the phone sideways. The lower gold trace counts the contribution of this meal to the total glucose concentration. Choose **Open liver branches** and switch back at the same minute. The scan supplies four fictional gastric observations. All concentrations and flow colours are simulated for the entire route.

**Through the liver lining.** Enter liver inflow from the insulin route. **Track insulin** follows the enlarged molecule through the opening to a receptor. Compare the two arms and occupied sites with the next view, **Insulin uptake**. This is a change of magnification at binding. After the vesicle closes, **Follow blood out** switches to the insulin still in circulation. The removal percentage refers to all liver inflow over the latest simulation interval. At the start there is no interval to report.

**One beta cell into blood.** In an islet, choosing a cell keeps its neighbours in place. **One channel** brings the vessel closer. **One release** shows a sac opening. At the end, **Follow to liver** keeps the meal minute and opens the blood route with the draining vein for a named islet. The link carries the source cell and release time. The route illustrates the destination of a successful release. Holding one sac suppresses this handoff and leaves the whole-organ estimate unchanged.

**[What crosses a liver channel?](TOURS.md#how-to-explore)** In the whole body, choose **Blood + tissue → Track glucose**. A magnified sample crosses one enlarged pore as the map passes the liver. The local view follows the sign of the model’s net glucose exchange. Change the meal minute while holding the small replay slider still. The gold inward path can reverse to a violet outward path. Choosing protein shows an amino acid ending in tissue fluid. When the transfer is inactive, the window disappears.

On wide stages the two pancreatic and muscle samples now sit side by side. On phones they stack. In **Carriers**, the same gold glucose example is marked in both muscles. Its outcome follows the carrier present at its own site. When extra carrier counts differ the guide picks one of the differing sites. When they match, or when a visitor selects a different site, both rings may finish on the same side. The counts illustrate a model response. At baseline there is no meal ring to follow.

**[How do digestive secretions and the insulin signal differ?](TOURS.md#pancreas-and-liver)** Find the duct and the nearby blood supply. Follow bile and pancreatic juice into the first bend. Separately, trace insulin through the liver to muscle and compare sensitivity.

**What to check next**

At the same minute, switch from digestion to the muscle samples by applying the sensitivity example. Identify the gold glucose on both sides, the additional purple carrier where it appears and the selected muscle under the connectors. Compare both runs with the onset of the meal. Can a visitor explain how insulin and glucose differ?

In a lobule at 30 minutes, keep the clock and motion paused. Switch **Model** to **Scan**. The gold in the channels should recede without moving the red cells. Follow a channel inward with motion on. Colour represents the tagged concentration, never the speed of blood. Check time zero for uncoloured blood.

Compare how quickly the meal becomes usable after it enters the stomach. Inspect the scales for enzyme secretion and its products.

**How inputs should carry through**

Absorption, glucose and sensitivity → secretion, response and storage in liver and muscle. Trace a meal separately from existing reserves.

<details>
<summary>Detailed inventory</summary>

Drag open the liver and pancreas from their surfaces. A continuous gesture should expose the branches and reveal their controls without moving the camera or the slider. Follow the supply to one liver branch. The feeder stays in view during selection. Illustrative small branches carry the meal color into tissue. Compare portal, arterial and bile branches with the same subdivision in their atlas names. The selection highlights the curved exterior. A lobule opens with the corresponding inlet, bile path or outlet selected. From the open wall, a blood vessel keeps the gold meal signal through to the channel view. Check that a bile duct stays separate. Repeat the trip on a sideways phone and check both the active and waiting channel. Try the pancreatic islet and its single channel at the same screen size. When following glucose or amino acids, choose between the two blood supplies and the outlet in the scene. Keep the channels visible and the same minute when moving between them. Recheck with no meal in circulation. From inside a liver cell, choose **See granules** and **Compare both**. Pick either source on either side, check both amounts and watch them change without moving the camera. Return from **One branch** to that same patch. From the lobule, **Follow blood out** holds the outlet reading as you return to the body. Scrub to the thigh and enter either muscle glucose storage or the amino acid supply. Come back by way of the blood map. The readings refer to whole-organ flows or downstream stores. A named sample cannot establish regional blood flow. In the open pancreas follow the bright fork from the cut face into the duct. The same geometry sits at the start of the fluid replay. Select a small collecting branch and open an acinus. Going back keeps the replay, section depth and meal time. In the same section each of 14 illustrated islets has its own small vessels. Selecting a sample shows where its example release joins the larger pancreaticoduodenal or splenic vein. Follow insulin keeps that junction on the same vein in the whole-body journey. Compare head and tail and use the left caption to recover the same cut. The general route from Meal starts at the head. It does not inherit a selected islet in the tail. The insulin route opens on insulin leaving one granule at two scales. Enter the event from either window, scrub and step back to the same point on the route. The next stop follows the plasma between red cells, with both inlet readings on the liver section. Select either opening, switch to the whole lobule and look for the venous outlet. The uptake stop pairs the folding membrane with a moving view of one occupied receptor. Inspect the cytoplasm or look back at the clathrin coat. A branching capillary bed around the same 18 beta cells, with pericytes visible on the outside and red cells crossing connected segments. Whole islet and One channel keep the selected cell. From either storage window, follow glucose through a membrane and back to new stores at the same meal time. A liver that is releasing glucose offers an outward trip. In muscle a change of sensitivity can leave the selected sugar outside. Gold or coral in the plasma between red cells follows separate samples for portal, arterial and outgoing blood. The pattern between openings is illustrative. Meal → Storage keeps liver and muscle in view together. Half sensitivity keeps the usual amount beside each new amount. A close view of each of 14 hepatocytes with independently selectable nuclei, mitochondria, rough endoplasmic reticulum, microvilli, exchange and reserves. Compare both shows the effect of insulin sensitivity on the same cell at the same minute. Each label gives the amount still stored from the meal across the liver. The return from the molecular example keeps the comparison, cell and part. When glucose is entering tissue and synthesis is active, one glucose ring can continue from the channel through glucokinase to a new link on a glycogen branch. The final step leads to stores in a representative cell. A nutrient traced through a named branch to a representative lobule and through a pore, with a return to the same branch. A visit to Storage from the channel preserves the selected carrier and the crossing position. Five selectable liver volumes with nine attached groups, separate blood and bile routes, a continuous wall slider on both entered surfaces, in-place liver cutaway with 67 named branches and route-specific readings, lobule and portal triads with two inlets, a ride between rows of liver cells and an interior view of the sinusoid with selectable cells, lining and traceable incoming branches, three pancreas regions, six attached structures including a working duodenum, fourteen selectable teaching islets, a magnified and pickable curved section in the body, main and accessory ducts, a journey to the shared papilla from either side, acinus and granule fusion, gallbladder, lipase activity, amylase, trypsin activation at the brush border and the intestinal protease response, islet secretion from 18 selectable beta cells, one release through a deforming fusion pore into blood, portal insulin and glucose, modeled transfers and clearance inside a lobule, a blood channel with sieve plates and a ride to a liver cell projection, an inward membrane pocket with a removable clathrin coat, a nine-stop replay from pancreatic veins through the lungs to muscle, arterial insulin, receptor binding, muscle GLUT4 delivery with a shared comparison slider, matched selection across both runs, ten glucose sites with individual carrier arrival and crossing and branching storage of meal sugar, tagged liver storage and selectable muscle stores in both carbohydrate and protein overviews.

</details>

## Lungs

**[Can one breath hide a difference?](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&view=activity~belt&angle=surface&pose=0,0,1,0,0,0&still=1&phase=.42&full=1)** The two bands follow fictional regional impedance readings. Tap a side or scrub the graph to see the timing at the same chest level. **Whole only** removes both readings and colors without moving the camera or changing the model volume. The branch restriction below is a separate experiment.

**[Which tissue fills late?](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&view=activity~FJ2453~wall&cut=76&angle=surface&pose=0,0,1,0,0,0&still=1&phase=.38&full=1)** Use **Branch tips** and touch a pink patch. The tree stays fixed. A section through that same cluster reveals the duct and connected air spaces. Check the direction in the open duct against the rest of the tree. Compare **Narrow 40%** with **Reopen** at the same breath phase. Try **See delay** with no patch selected to find the turn. The percentage describes one illustrated example. The mL reading covers both lungs.

**[Open the moving lung](TOURS.md#lungs-and-oxygen)** Turn one lobe in the light. Watch the surface markings move with the lobe as it expands. Open the wall halfway. The cut exposes porous tissue and a wave along the tubes. Reverse the breath and look for a change of direction on the same branches. The named airways and lobes come from the atlas. Fine partitions are a scale illustration.

**[Take a meal through the lung](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&trace=mealCirculating&angle=meal-route&bloodAt=.574&still=1&full=1).** Follow the blood past the pulmonary valve into the capillary and on to the mitral valve. The air sac window opens a local replay. Check that the meal marker stays in the blood while blue oxygen pairs cross. At zero meal time, the meal marker and the route window should be absent. The capillary is representative. It cannot track individual molecules through the atlas vessels.


**Open Hemoglobin on a selected red cell.** Keep the sample’s position. Select **Iron** or **Heme** and drag **Passage** to see the enlarged protein load. Compare **Inlet** and **Outlet**, then return to the moving sample. A saved link keeps the comparison, section and path back through the duct. If no cell was selected, the two blood samples are available without the individual passage.

**Follow a red cell.** In an air sac or on its magnified wall, pick a cell and use Follow. The rim folds back at each narrow stretch. Move **Passage** and compare the blue pairs and **O₂ here** against **O₂ leaving lungs**. The moving sample reaches the exit value by the end. **Step back** restores its place in the wall.

In **Look down**, advance the small airway until the fork appears. Upper and Lower point to the two mouths and move with the local breath. Pick a mouth in place, then use **Enter upper** or **Enter lower** to travel. Use **Back to fork** to compare the other path. Both are illustrative routes into a duct. Several smaller splits are skipped.

Look down a small airway during the turn of one breath. Both openings show the direction of the local current. Compare open and narrowed at fixed phase, then touch each opening through the current. Stop at the film to see cilia without a foreground overlay.

Choose **Branches**, select a lobe, then a named airway. The supplying wall, highlighted tree and lobe should all remain visible in the body and after **Enter lungs**. The same airway must be legible past the layered skin and lobe, including on exhalation. Pick another lobe to check what fades.

**[Which part of a breath reaches blood?](TOURS.md#lungs-and-oxygen)** Select a branch without moving the camera. Enter the airway, cross a fork and find an air pocket. Reverse the breath and inspect exchange at the wall.

**What to check next**

Select the air sac in Exercise. Move one breath and read its volume for both lungs. Keep the muscle replay at the same point. Touch the other sample, enter it, return and check the held breath again. Try the same on a phone after rotating it.

Compare the air path above the palate with the teeth and tongue below. Find the muscle floor and the arch of the jaw. Follow the turn from inside. Verify the selection after returning to the section.

Turn the runner to see the route from nose to throat. Select the passage in place, follow air into the section, change the phase, and return to the windpipe with that breath held. The nasal shape is mirrored in the overview. The section follows one nasal breath, including during exercise.

Select a named airway above the cut. Look for the fine tips in the receiving tissue, with adjacent tubes still visible behind the selection. Compare 21% and 71% through one breath. The volume reading is the same while flow reverses. Watch the tips at both pauses. Choose **See delay**, then **Reopen**. Check that air in the one small passage reverses while the reading for both lungs and the camera hold. Check the expansion of both sets of sacs at the turn. Choose **Inspect tube → Compare sacs**. The local example should still be narrower. Check that the open sacs empty while the other sacs fill. Touch one air space in either sample. Both keep the same selection. Look for the dashed reference at the wall of just that space. Set the narrowing to zero and verify that the line disappears. Repeat via **Duct → Air sac → Compare air**. Reopen the saved link, reset the narrowing to zero and return to the named branch. In **Inspect tube**, trace the stream into the smaller outlets. Try selecting each arm at its far end and look down the same fork. Adjust diameter in **Inspect tube**, return and select a neighbour. The sample belongs to its starting branch. Try the right lateral middle branch, the left inferior lingular branch and the right medial basal branch as well. Trace the colour back to the windpipe, across the fork into the main bronchus and out to the working region. Check that the lobe in pink follows the same breath as the branch. Use Circulation to return from the air sac to a fitted pulmonary branch. The selected bronchus carries air streaks through its reconstructed bends, with no streaks at rest. Check the smaller airway from above and in **Side view**. A section at a trapped fleck now shows how the tall stroke reaches the gel and the return folds beneath it. At the fork, look through each outlet into the pockets and their smaller onward openings. Select one and check that a continuous wall still surrounds it. Expand **Look down**, tap an opening and choose **Enter upper** or **Enter lower**. Stop at the moving ridge and change the breath phase. Check the return from the duct, then from the chosen branch. Review vessel ends and airway wall scale. The reconstructed branches lead to a shared small-airway example that skips intervening generations.

**How inputs should carry through**

Breath phase, tidal volume and aggregate exchange → air entering, oxygen entering blood and carbon dioxide returning to air. Continue to the heart.

**[From a local observation to the chest](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&scope=body&live=1&still=1&phase=.42&view=activity~belt)** The **Lungs** example in Body inputs adds an illustrative pair of impedance curves to the current experiment. Try it from a Meal close-up and from Exercise. The sampled region should stay on the lungs as the chest turns. Remove the belt in the organ and come back to verify that both traces and their colors are still absent.

<details>
<summary>Detailed inventory</summary>

Two distinct layouts carried from the small airway into their 48 pockets, the selected branch magnified in the lung with its destination, twenty named branches with connected upstream walls and the surrounding lobe visible through selection, selectable by position within a lobe with a magnified breath and entry into the selected branch, five lobe names and the windpipe attached to a breath on the body, an opening through five independently deforming lobes with pickable branches at the exposed surface, 41 selectable chest wall structures and six intercostal sheets on the same breath as the diaphragm, a section through two ribs and the lung with a selectable pleural film between the sliding layers and an inside view of both mesothelial sheets, nasal entry and travel inside through the moving vocal folds to two selectable main bronchi with a continuous wall and independent travel along 20 named routes from the fork, frontal entry from direct links, a shared chest framing, five lobes selectable from the body, matched segmental trees, diaphragm, 23 named airway groups, illustrated extensions, scrubbed breath, travel through a narrowing airway with a simultaneous open reference, a mucus film with individually selectable trapped particles, a moving close-up and an independent stop for the ciliary sweep, paired air sac expansion at one pressure drive, a continuous fork with two selectable outlets, 48 selectable mouths with the capillary network and a selectable row of 11 cells visible from each entrance and a view along the passage, a one-beat view with selectable pulmonary trunk, 61 named selections on the breathing artery and vein walls, four inlet routes and lung flow including the left lingula, 19 named airway and arterial pairings with combined lung flow and linked breath and beat clocks, selectable air sac in the oxygen journey, an opening shared wall, selectable red cells with a moving camera and oxygen load, blood content and saturation.

</details>

## Heart

**[Open the wall and watch the valve](TOURS.md#heart-and-blood-vessels).** Start on the outside and open the wall fully. Each of the four labels should follow its chamber as it contracts and relaxes. Select a chamber, then scrub the beat. A line connects the valve to a view from the upstream side. Smaller screens show the valve state in the same spot. Choose the valve, enter it, and return to the same section and time.

**[What lines the pumping chambers?](TOURS.md#heart-and-blood-vessels)** In **Muscle tip**, select a ridge. The section marks the tip on the same beating heart. The other tip is one tap away at the same instant. Compare the two networks of muscle, then check the blood volume in each chamber when full and after pumping. A change of viewing direction does not change the volume.

**[What opens a valve?](TOURS.md#heart-and-blood-vessels)** Enter a selected valve. Compare the two pressures as the beat moves, watch the flaps and check the amount passing. Turn to the other side of an inlet. The order of the readings stays the same when the camera turns. Press the valve name for an explanation.

**[Two outlets at different depths](TOURS.md#heart-and-blood-vessels).** Open the heart near 62% or 77%. Follow **To lungs** or **To body**, then switch between filling and ejection. A root uses the same moving lining in the wall cut and in the view from the ventricle. The vessel cut, rotating camera and selection all share one beat.

**[Find the cell in the whole heart](TOURS.md#heart-and-blood-vessels).** During **Ride a cell**, the corner section tracks the same cell through the same beat. Choose **Show path** and inspect where it is in the larger section. Use **Ride inside** to return. The ring gives its position in projection. The enlarged cell illustrates one direct passage.

From either atrium, turn between the incoming veins and the valve. Tap an opening between passing cells, then tap its neighbour. The chamber turns only on an explicit choice. With the opening selected, **At vein** approaches it. **Back to atrium** restores the same view and beat. Inflow combines the returning veins in that chamber. Outflow passes through its valve. The atrium can empty while blood is still coming in.

At either inlet the flaps now have a folded margin. Look from the upper chamber as the edges meet. From below, the branches of the cords spread into the ventricular surface. The silhouettes, folds and texture follow the same opening as the flow sample. Compare **Filling** and **Ejection** with one flap selected, then repeat on its other side. The dimensions and folds are [illustrative](PHYSIOLOGY_MODEL.md).

**[How do moving walls and valves send blood forward?](TOURS.md#heart-and-blood-vessels)** Hold a beat, open a chamber and follow a cell through an outlet. Look back as the valve closes, return to the same cell and compare the other side.

**What to check next**

In **Muscle tip**, tap a red cell, a muscle ridge and the same cell again. The tissue and blood should keep their positions. With the ridge selected, scrub the beat and check that the translucent discs still move. Repeat on the other side. The sample is enlarged so you can select it.

Enter the heart from a moving runner. The first visit and the return from a valve should show the same wall at the same angle. On a phone turned sideways the wall and beat controls sit beside the heart. Open **Four chambers** directly from the surface. Compare **Return angle** with dragging the wall partway. Dragging preserves your view. Select **Muscle wall** and look for curved strands following the thick septum as the chambers narrow. The surface geometry comes from the atlas and the grain is illustrative. With the wall selected, **Enter** opens a cell. Choose **Stretched** and **Shortened**, then scrub to an intermediate beat. Close the membrane over the nucleus and try tapping the same point. Check **Back to section** at a partial depth. The **Heart cell** button in the coronary bed carries the narrowing comparison to the small vessel beside the cell.

From inside, hold the mitral valve open and look along the moving current. The nearer cells should be distinct and the more distant ones should blend into the blood. Select one leaflet. The light around the samples should clear for inspection. Check the stream through each open inlet, then select Ejection. Look for blood turning in both lower chambers as the inlets shut. Scrub past closure. Each inlet has its own short history of admitted volume. Check that a turn continues below the leaflets while nothing crosses the closed opening. Enter from the section and check the two faces of a leaflet at the same beat. The shared fluid and enlarged cell positions are illustrative.

Select a thin cord on the mitral or tricuspid side and open **See both ends**. Follow the branches from one muscle head into two flaps during filling and ejection. The cords should stay attached through the change. A tap on tissue through a gap should select the tissue. A near miss on the wall within four screen pixels of a cord can select that visible cord.

On the [nutrient dial](TOURS.md#how-to-explore), look at the actual heart in the body as well as the cut. Trace the lower vein into the right atrium, the ventricle and the pulmonary trunk. After the lungs, repeat on the left through the aorta. The body and valve window use the same opening and changing chamber volume. The two sides show representative beats at one meal time. The light illustrates the order of travel. Contrast differs for each nutrient, so compare quantities using the readings. Enter a valve from the moving window. In a meal, choose **Enter** again and scrub a beat from the ventricular side. Check that the coloured plasma passes between the moving leaflets and stops crossing when they meet. At meal time zero check for an open valve with ordinary red blood and **No tracer**. Choose **Blood** at a valve, then **Muscle tip**. The passing jet should stop at a closed valve while the liquid between the cells already in the chamber still turns. The inlet pool determines whether the illustration shows the marker inside. It gives no concentration or residence time for that point. Select a ridge to uncover the muscle and compare the same beat. **Blood map** should return to the same sample. Gold follows meal glucose, pink follows amino acids and teal follows insulin. The colours identify the current. The readings around the body sample larger blood pools.

From the insulin experiment, follow blood from the turn in the right ventricle to the pulmonary valve. Compare the window with the larger view at the same instant. The pulmonary pathway opens a representative air sac and returns to the left atrium. The right atrial view connects the venae cavae with the tricuspid view. The crest and branching muscle ridges now move and can be selected. From inside both ventricles the working outlet opens onto the adjacent artery. Other side reverses the view. The opened aorta continues through a three-branch arch and into the thoracic descent. Enlarged red cells cross the four valves in all six views facing a valve. Selectable blood turns through both ventricles between pulses. Trace cell follows one enlarged red cell from either atrium through two working valves into the artery. The selected chamber lights up in place. The moving root stays visible beyond the cut as the cell approaches it. Enter from the marker and return to the section at the same point. Test both sides, hold just before each valve and check the flow when entering. The viewpoint menu separates those journeys from stationary inspection. In the four-chamber section compare the two atria with both ventricles at one instant. Where space permits the volume bars name each chamber’s action. Selecting a chamber shows its action on the dial even in the smallest layout. Select either ventricle and compare Filling with Ejection. The streak points along the active opening and an in-place label reports the valve state as the beat advances. Atrial currents continue on both sides when the valves close. A shallower cut through the two outlets now shows a continuous moving blood layer in the arch and the split to the lungs. The corresponding close view follows the jet through the opening. The valve views compare flow with current chamber volume. The two ventricular tips show retained blood with full and end-systolic stops. Both coronary origins connect to the exterior with four named arterial trunks, shared timing, an opening curved wall at each selected branch, a moving fork and a slow beat. Eleven leaflets and cusps can be followed from either side. Inside a beating heart cell, **How it pulls** shows the membrane signal, release of stored calcium, sliding filaments and reuptake. The sequence shares the chamber clock. Complete small-vessel connections.

**How inputs should carry through**

Phase, pressure difference, valve state and chamber volume → filling and ejection through the correct opening into the next vessel.

<details>
<summary>Detailed inventory</summary>

The chest joins 28 atlas vessel parts to the heart in place, including the arch branches and venous return. Tapping one selects its family on the beating surface. The arch expands, recoils and compares valve flow with the systemic outflow. Atrial labels follow changes in the chamber’s own volume. Venous readings distinguish return from brief reversal. A named branch has no independent flow estimate here. Direct travel from a cell into either artery with a held return point, inspectable walls of the aorta and pulmonary trunk, three pulmonary cusps fitted to the pockets in the same trunk from above and below, framed chamber interiors and direct cusp selection in portrait, inspect inflow and outflow in either atrium, a red cell ride with local volume, flow and pressure, turning atrial blood before valve opening, moving valve and ventricular blood in section, full-size cut with a stable surface camera, slow beat and wall opening directly on the surface, flow and surface selection in place, a shared Body and Pulse section with a cut through the attached great vessels and direct selection, four simultaneous volume callouts in Body and eight general views inside the four chambers and five views along selected valve supports, eleven selectable moving surface regions, sinus node, AV delay, conducting network on chamber walls, steady versus responsive adrenal release with matched aortic flow, timed activation and contraction, moving section, four fitted valves with selectable leaflets and shared closing edges, five selectable papillary heads with branching cords and highlighted leaflet attachments, joined networks of ventricular muscle with open recesses, phase-gated currents, moving sections through all four blood spaces with saturation shading and sample readings, reversible pulmonary return and ejection, two pairs of pulmonary vein openings from inside the left atrium with beat and position controls, internal pulmonary split, a shared sample stream from the ventricle into both arteries and three moving cusps, upper and lower systemic inlets inside the right atrium, two coronary mouths with a view past the three moving leaflets into the left ventricle, four selected bends with an adjustable straight example and a supply comparison in beating muscle.

</details>

## Vessels and blood

**[Trace a meal through the body](TOURS.md#how-to-explore).** The vessel walls stay visible between the gut, liver, chest and limbs. Follow the brighter front through the named stops. Gold shows meal glucose and coral shows amino acids. At minute zero the vessel walls remain, while the active marker, moving light and close-up disappear. Moving the meal clock forward returns to the held stop. A very small positive reading is distinguished from zero on the pins, replay and organ description.

**[Where does the blood go and what does it carry?](TOURS.md#heart-and-blood-vessels)** Follow one arch branch. Change the example’s hemoglobin and inspect a red cell. Compare a supplied narrowing with a risk marker alone.

**What to check next**

In the [carbon return](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=oxygen-loop~oxygen-loop!exercise!!held-540000&phase=.071&still=1), choose **Ride cell**. Track the marker on the small body through the thigh, vein and lung. Tap the marker. Check the same position on the body route. The diagram projects the four traced vessels separately. Its ring locates the sample across the representative exchange bed.

[Ride the red cell](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=blood-ride~oxygen-loop!oxygen-map&phase=.542&still=1). Select the cell or wall, open the current organ and return. Expect the same part and trip position. Compare with a lower hemoglobin example. These local sections illustrate the changing sample. The right heart receives mixed blood from many tissues.

Compare the two equal-volume samples on the exercise overview before and after the tissues. Enter a selected protein and return to the same protein. Try the fictional ferritin-only input. Both samples should now have the same symbol count and readings. Keep checking continuous geometry between inlets and outlets, blood within a lumen, walls and capillary beds.

**How inputs should carry through**

Organ flows and transported substances → visible exchange with tissue. Local narrowing needs a finding or a labelled what-if.

<details>
<summary>Detailed inventory</summary>

The oxygen window follows a folding disc through the two exchange beds. Track its rim and the same oxygen symbols as the blood passes from the lung to the thigh. Check the disc between the two beds and as it bends again. The shape is an illustration of confinement. The number of symbols represents the content of an equal volume of blood.

The oxygen circuit keeps the surrounding arterial and venous trees in place, leaving the bright route distinct. Each main inlet and outlet follows its own flow through the beat. Tap a neighboring wall or search for it in Branches. The 1,014 side branches retain their atlas coordinates as the sample moves. The list distinguishes geometric contacts from the individually checked connections in the right leg and at the left adrenal. Frame vessel uses the selected wall’s bounds with neighboring muscle, bone and organ surfaces. Changing the selection preserves the camera. A [wall section](TOURS.md#heart-and-blood-vessels) opens in 543 of the 1,014 surrounding branches. The frame marks its location in gold. Ride inside follows the same enlarged cell through the cut. The cut, three layers and travelling cell stay independent of the full oxygen sample. The atlas close-up has no flow estimate for the surrounding branches. Using the sample’s replay returns to the wide circuit. An inspectable red cell with carbonic anhydrase, hemoglobin and AE1 at both ends of an illustrated bicarbonate return from muscle to air with whole-body production and release, equal volumes and hemoglobin at the exact location of a travelling blood sample with distinct lung and muscle exchange walls and other cells in larger vessels, a reversible pathway from a retained particle to droplets in a macrophage, with the lining, local matrix, folding pocket, sealed vesicle and lysosome below the paired and coronary cuts, inside both common iliac junctions from the oxygen circuit or a selected vessel on the full figure, seven regional traces on actual vessel walls with selectable flow shares, selectable portal and mesenteric activity for meal glucose and amino acids with five simultaneous blood samples and a reversible glucose or amino acid replay through the liver and lungs to the muscle membrane, selectable supply and return routes on the moving legs from the heart to the tibial vessels with 30 individually selectable walls, a calf-to-atrium return route during walking, hepatic vein and vena cava return into the beating right heart, an opening aorta with a reverse view through the valve and a continuous passage past three directly selectable outlets, two local venous valve cutaways with signed velocity and missing data, paired muscle samples, oxygen balance, an in-place choice of hemoglobin or ferritin alone in both tissue views and the body, selectable bound oxygen on passing cells in lung and muscle, matched cell cutaways with a comparison per blood volume, selectable proteins and molecular sites, heme formation, oxygen per litre, layered coronary wall with a tapered cap and lipid-rich core, a trip through any named branch and a local what-if with a matched red cell in the muscle it supplies, section, lumen, matching muscle beds with seekable red cells, reference and scan sections in Body and an adjustable coronary example in Pulse.

</details>

## Kidneys and bladder

**After a drink** Choose **Body water** beside **First sip**. Try 24, 50 and 100 minutes with 600 mL. Tap the fluid between the blood and the cell, then the cell itself. The clock and camera should hold. Check that the blue arrows can point away from the middle at minute 50 and both reverse by minute 100. Return to zero to remove both net shifts while blood can still move. Open the balance above the tissue. Follow gut veins, kidney flow and ADH separately at the same time. Compare the three changes with the total, allowing for rounding. The values cover the whole body. The view cannot assign any of the water still there to the original drink.

**Water returning to blood** Find **vasa recta** in Explore from a meal. Choose **This experiment**, hold the arrival in blood and go back to the loop. Check the meal time and local slider. From the open loop choose **To blood ↗**. Slide from the thin limb on the right through the tissue and into the plasma around red cells on the left. Reverse the slider. The tint and cells should retrace their positions. Tap the tissue without moving the camera. Check a shared view with a partial cut and Red cells selected. Return to the same point in the loop. This magnifies one example of exchange. The number under the chart covers both kidneys.

**Picking narrow structures** In the open nephron, check both blue limbs and the return vessel between the descending side and the blood supply. The camera should stay fixed. A slight miss on the inner side of the loop should still select the tube. The empty centre should clear it.

**[What gets filtered, recovered or collected?](TOURS.md#water-heat-and-salt)** Compare glucose and albumin at the filter. Trace the water response through a duct, then watch the bladder fill and empty.

**What to check next**

In Water choose **Kidney flow**. Press **Back to blood**, then tap the round image of the kidney tubule. The kidney should stay in place with the rates and filter comparison still visible. Open **About** to read the scope. Compare at **70%** and enter the tubule. Trace urine and return to the same selected kidney. Compare production with the volume held in the bladder at this minute. Rates are for both kidneys. The moving tint is a local example.

Pick a pyramid in the section and use **Trace cups** (**Trace** on narrow screens). Follow the moving band through the five stops. Press **Small cup**, **Large cup** and **Pelvis** in turn. The path should hold its position. Tap a selected part again to see the whole route. In the enlarged **Slow exit** choose **In kidney**. Try right pyramid 9, left 3 and 4 which share a small cup, and a start with no chosen pyramid. The last one labels an example. Choose **Follow urine** and come back to the same stage, side and minute.

Tap the gold stream just after it passes the tip into the small cup. Select **Slow exit**. Follow the bright crest past the last cells. Pick **Papilla** and tilt the cut from below to find smaller openings in the tip. Select **Small cup** to locate the receiving wall, then **Full path** to check the same stage against the rest of the tube. This one duct is enlarged. Both kidneys contribute to the displayed rate.

In the unfolded nephron find the junction of the last blue coil with the gold duct. Follow the gold fluid down and watch for blue spreading out into blood. Touch a channel on the cut edge and keep the cell in view. With **20** selected, compare the surface at 24 minutes with the stored site at 45 in the 600 mL example. Open the duct and follow water at each time. Return to the same spot. The phase in one duct and the rates for both kidneys answer different questions.

Look across the bladder floor at the right opening. Select the stream, move the local slider until the inlet closes and touch the separated liquid. Check that the selection changes from **Right inlet** to **Urine** in the same view. The pulse should still move out as the slit closes. Try the left opening, replay backwards and reduce storage below 6 mL.

In Water choose **Kidney flow**. Compare **Usual** with **70%**. Follow the blue return, open the tubule and follow urine. Coming back should retain the new position, rate and capacity. The same drink, minute and body camera should survive the entire trip. Can a viewer tell which values are flows through both kidneys and which one is a volume in the bladder?

In the 600 mL comparison hold **Usual peak** then **70% peak**. Switch the chart from urine made to volume held. Both charts keep those two rate landmarks. The bladder can hold less even as urine production briefly runs faster. Repeat with 150 mL, and after an emptying event. The labels should change with the numbers.

Select liquid, folded lining or muscle in place. Check the camera and wave position, the change in opacity, the label in the part menu, Enlarge and the return to the same selection. Urine rate still describes both kidneys.

During Ride wave drag Wall toward Lining to open the moving ureter. Follow a pocket, the narrowing behind it and the folds ahead. Check the section after At inlet → Back to wave and after opening a saved link. Open tube still leads to an enlarged local study.

Check the first squeeze just below each branching funnel. Watch for a jump in the wall or in the width of the pocket as it rounds a bend.

Touch the wider part of one gold ureter as it crosses the gut vessels. Is the marked side correct? Move the pocket in the body, ride it, visit the inlet and return. Restart from a link, then choose the other side in the menu. Verify that the readout still refers to both kidneys. Check that a nearby blue fold still goes to the intestine.

Follow **Blood in** or **Blood out** on either kidney in the cutaway. At the vena cava pick up the other kidney, then go to the right atrium and return to the same cut. Recheck both labels from behind. Review the timing and limits of prolonged storage. Extend the renal model before adding segment readings.

**How inputs should carry through**

The Water overview switches between gut uptake and the two urinary windows when a drink amount is selected. Drink, water balance and ADH → filtration, reabsorption, urine and accumulation. Preserve mixing after water enters circulation.

<details>
<summary>Detailed inventory</summary>

Following glucose and albumin at the same instant, opening both kidneys in place with selectable collecting systems and a reversible drainage wave, renal arteries and veins with the abdominal aorta and vena cava, selectable connections on both sides, return to the right atrium, side-specific HRA sections linked to the body with a filtration balance, 21 selectable pyramids, 20 minor cups and seven major ones, an HRA glomerulus with two moving blood currents, 15 selectable podocytes, nearby vessel regions and a draining cup, a representative capillary with a coated porous lining, basement mesh, podocyte feet and filtered fluid beside a selectable capsule wall, a selectable albumin retained in blood alongside glucose passing into the first coil, a sliding cut from the same cup through the nephron with selectable tubule segments and nearby vessels, glucose and sodium crossing the brush border in the first coil, a distal section with PTH-responsive calcium recovery and calcium transfer into blood, opening collecting duct with 36 selectable AQP2 sites across nine cells, channel redistribution, water return, explicit centering and a ride through one cell to blood or past a stored channel, Explore links from an individual duct site or nerve ending, a journey from a pituitary ending to ADH binding at V2, a moving view of the signal reaching the opposite cell surface, vesicle fusion with a matched no-binding comparison, four aquaporin pores in 4NEF, whole-kidney sodium loss with delayed aldosterone response, ENaC and ATP-driven sodium exchange in a principal cell, collecting system, a reversible wash inside an unfolded nephron with a closer look at water return, tissue between the limbs, a ride inside the same bend, a continuous cut from thin to thick cells and salt leaving the thick rising wall, selectable ureters with wall motion, a ride along each side to its own inlet, rising bladder dome and stretching folds, an interior view of the same two openings with a hold for either jet from the body, smooth floor and closed neck, two attached openings synchronized with the ureter walls at body and organ scale, an illustrated cut in the body with a storage and release balance, outlet and sphincter replay with incomplete emptying.

</details>

## Skin and temperature

**[When does sweat cool the body?](TOURS.md#water-heat-and-salt)** Move between a gland, its duct and the skin. Change the heat example. Compare what evaporates with what runs off.

**What to check next**

In [Heat at 38 °C](http://localhost:3016/body/?case=heat&dose=38&t=48&live=1&still=1) look at the colour key beside **Skin flow**. Change the evaporating fraction and follow the flow reading into [one of the dermal loops](http://localhost:3016/body/?case=heat&dose=38&t=48&compare=runoff&organ=skin&view=sweat~~vessel~loop-9&still=1&full=1&cut=100&angle=skin-loop-9&skinPass=0.49&live=1&back=body&phase=0.63). Can you distinguish the red cell turning below the epidermis from sweat going through it? Keep a loop selected, switch evaporation and check that the red cell stays put while the body reading changes. The 16 loops are representative.

In [Exercise](http://localhost:3016/body/?case=run&dose=60&t=48&angle=surface&pose=0,.185,.234,0,.185,0&phase=.38&still=1&live=1&windows=off&full=1), tap the brow. First select the muscle, then the skin with **Sweat**. Use **See beads** to enter the patch, hold a drop and open **Gland**. Go back to the same bead, then to the same step. The close view illustrates a patch. The small highlights on the head are not assigned to particular glands.

In [Heat](http://localhost:3016/body/?case=heat&dose=36&t=192), tap the left forearm as mist drifts across it. Check that the forearm stays selected and the camera remains in place. Tap the plume in the air beside the right hand or use **Pick a part → Sweat bead**. Follow the bead, compare 75% and 25%, and inspect the pore. Return in two steps. Does the trail start on the same hand without a change of pose? Try a second trail that remains liquid at both settings. Local variation, convection and the time course of the thermal response remain open.

**How inputs should carry through**

Air temperature, effort and sweat rate → droplets, water loss and cooling response. Distinguish ambient, skin and core temperatures.

<details>
<summary>Detailed inventory</summary>

A ridged fingertip with two types of touch ending, selectable skin and individual magnified beads, a shared replay between the patch, enlarged pore and gland with whole-skin cooling comparison, wet trails that follow sloping patches, sensory and sympathetic paths, temperature control, secretion and cooling balance, gland, secretory coil with a local nerve response, opening two-layered duct with regional patch examples, skin section, perfusion, vapor, runoff and salt residue at a magnified pore.

</details>

## Brain, nerves and senses

**[How can I follow a signal?](TOURS.md#nerves-and-touch)** Start at a fingertip or toe. Trace a named route to its relay and back to the selected side. Distinguish the illustrated electrical event from a blood supply.

**What to check next**

In the cochlea compare a pinned site and a free peak with the last joint intact and apart. Keep the input tone constant. The blue marker and the selected frequency should stay together even when the transmitted wave disappears.

Start at **Exercise → Brain** on the runner. The arch branches are visible before you open the organ. Frame the head and touch either side of the neck. Check the shift from two bright paths per side to one highlighted route, then follow it down to the heart. The isolated brain uses the same four fitted inlets. Select either internal carotid or either vertebral artery, choose **From arch**, then **Back to brain**. The translucent bones and cord mark the entrance to the skull. The neck connections are reconstructed. In **Hearing → Cochlea**, touch a place on the spiral. Confirm the blue crossbar rides that site while the gold peak moves with pitch. Carry it to the hair cells. Also check the four **Hearing** choices in Explore. Search for **cochlear duct** within an existing experiment and compare the surrounding body time on return. Use **Open turn → At floor** to check the selected site and follow the motion down to a cell. Test the difference between separating the last joint and stopping release. The nerve ends at the illustrated bundle. Review the other inner ear pathways and illustrated branch paths.

**How inputs should carry through**

Use a sourced circuit or prepared signal with adequate location. Perfusion alone cannot establish neural firing or thought.

<details>
<summary>Detailed inventory</summary>

Whole-body atlas of selected nerve paths with a toe-to-cortex signal and an opening tibial nerve down to one myelinated fibre and local channels, 42 brain surface selections with atlas volumes, a coronal slice with 25 deeper structures and eight inspectable parts of a 3D fluid view, 18 cerebral artery groups with pulsed oxygen delivery, opening capillary with a blood–brain barrier, GLUT1 transport, endfeet and a pericyte, finger pad section with moving receptors, one finger-to-cortex pathway with a wrist interruption, aggregate perfusion, spinal stretch circuit, orbital anatomy, paired pupils, light reflex, intraocular focus and a view across the retinal surface to a separate disc and fovea with selectable artery and vein trees, 621 selectable foveal cones with shared optics, a local flash from cone channels to ribbon release, middle ear, cochlear vibration, a selectable cross section through one turn, hair cells, ribbon synapse, a horizontal vestibulo-ocular reflex, opening semicircular canals, an anchored cupula, a vestibular hair cell, paired signals and weighted sensory patches fitted in two illustrated sacs for tilt and acceleration, a nasal cutaway with exhaled aroma and independent tongue sensing, an opening taste bud with a shared ATP comparison through the right chorda tympani and facial nerve to a medullary relay and an olfactory section from cilia through the cribriform plate to a right bulb cutaway with nerve bundles, a representative glomerulus, a synaptic vesicle and receiving branch, a mitral cell and tract.

</details>

## Glands and lymphatic organs

**[Where is the gland and what leaves it?](TOURS.md#hormones-and-feedback)** In the large body view select the pituitary, pineal, thyroid, parathyroids, adrenals, thymus, gallbladder or spleen. The round view follows the same surface with neighboring tissue in grey. Open the indicated activity or choose **Enter** to look at the whole organ. Pick one of the four parathyroids, either adrenal or a lobe of the thyroid or thymus directly in the circle. This keeps the same pose and clock. The parathyroid study looks from behind, with the viewing direction indicated above the glands. Surface relief is illustrative. A paired graph compares the pituitary or adrenal signal at release and in arterial blood. For other organs without a local signal, the graph still describes the experiment.

**[What does the receiving tissue do?](TOURS.md#hormones-and-feedback)** Choose a gland, identify what leaves it and find the target. Check one downstream change before adding another signal.

**What to check next**

Look along the adrenal veins toward the heart. Check the time between a change in hormone release and the receiving tissue's response. Keep local effects separate from other causes of the same change.

**How inputs should carry through**

Separate local appearance from supported functional observations. Demonstrate one downstream consequence at a time.

<details>
<summary>Detailed inventory</summary>

Reference surfaces, context and isolation for thyroid, parathyroids, adrenals, pituitary, pineal, spleen and thymus, section through the hypothalamus and pituitary with 18 selectable cell bodies and corresponding fibres, endings and vessel branches, a pulse or quiet ending with granule fusion and ADH passage into blood, release and circulation of ADH, separately selectable thyroid lobes and isthmus, a follicle with a capillary bed, uptake and cleavage of thyroglobulin in one cell, carrier-mediated T4 exit and an eight-week TSH feedback comparison in the head and neck, with a short portal bed and anterior pituitary cells, four opening parathyroid glands, chief-cell release, blood PTH and delayed calcium conservation, a day of retinal illumination with a sympathetic pathway to pineal melatonin release and a section through the nerve endings, pinealocytes and blood, separate sections through the two adrenal glands with adrenaline, aldosterone and cortisol, nerve stimulation and secretion from a chromaffin cell, moving splenic section, red cell passage, clearance, iron export, an opened breastbone, red cell formation, iron incorporation into heme and entry into blood, a section with three T cell histories in either thymic lobe and a lymph node with two exits linked to regional and central vessels, one contracting collector with paired valves and a leak comparison.

</details>

## Pelvis

**[Which anatomy and timescale am I seeing?](TOURS.md#pelvis)** Check the named reference before tracing the cycle or a change at the bladder outlet. Return without combining different reference bodies.

**What to check next**

Keep this female reference separate from the existing BodyParts3D anatomy with prostate and testes. The prostate and proximal urethra now have an outlet replay. Check the pelvic floor, reproductive glands and partial vessel paths.

**How inputs should carry through**

Follow a cycle from follicle to lining. Show a change at the outlet alter flow and residual volume. Keep examples and measured findings separate.

<details>
<summary>Detailed inventory</summary>

47 aligned Human Reference Atlas surfaces, 18 inspectable groups, four viewpoints, an arterial pulse cue and separate paired ovarian and uterine sections with an LH comparison.

</details>

## Remaining systems

**[Where does the working anatomy end?](TOURS.md#how-to-explore)** Look for an explicit limit at missing connections. Choose the next addition based on a process that visitors cannot yet follow.

**What to check next**

Audit age and sex variation and missing reference anatomy. Taste reaches a first relay in the medulla. Smell reaches the tract. Higher sensory integration remains open. Record missing anatomy, model and measurement coverage separately.

**How inputs should carry through**

Define an observable process and destination for each before enabling it. Keep representative anatomy and population assumptions explicit.

<details>
<summary>Detailed inventory</summary>

Incomplete or unverified.

</details>

## Questions across systems

| Question to answer in the app | Current evidence | Next visible result and test |
|---|---|---|
| Why does a meal leave more sugar in blood even though the signal is stronger? | The [paired muscle windows](TOURS.md#insulin-and-storage), insulin overview and **Compare both** hold meal composition and time constant across both series. A common scale shows arterial insulin and the modeled response. Both samples support matching in place and explicit entry. The magnified pair compares one glucose crossing in five steps at the same membrane address. The same illuminated branches grow from five fixed sites. The replay follows the vessel walls with phase-matched heart and lung windows and visible valve flow. At the thigh it shows a single addition alongside the muscle stores. Saved studies remember the route stop separately from the local view. | Check with a first-time visitor whether they can explain the difference after isolating release, transporters and fuel. Glucose now continues from entry to the preparation steps and a longer glycogen chain. The paired result now opens directly at a matched glucose. |
| How does the whole body move work between organs? | Four experiment overviews and guided paths connect scales. Several still depend on highlights and overlays. Exercise now carries the organs through one recorded example stride with a separate recovery timeline. | The calf view now connects contraction with venous return. The local recording compares two durations of reverse flow. The vessel map compares rates and shares of pump output. One oxygen circuit follows the left lung and working thigh through both sides of the pump. The duct and air sac now share a local expansion example. Heat now separates secretion and evaporative cooling. The gland and duct open into local views. Skin supports patch selection and downhill runoff on the exterior mesh. The heat overview filters vapor and runoff separately. |
| Can someone investigate an observation without drawing unsupported anatomy? | The Inputs panel opens from the first body view and connects six questions to observations, estimates, missing data, scan findings and examples. The paired meal record can be compared against both glucose trajectories. Apply here keeps the current organ and time. | Forearm collections and a venous recording now show local missing data. Exercise lets visitors change hemoglobin or leave it missing, inspect the two blood samples and come back to the chosen graph. Check whether the difference between pressure, saturation and content is clear. Keep the analyser outside this product. |
| How complete is the anatomy? | There are selectable regions, detailed local samples and separate reference anatomies. Small vessel endings, surface attachments, age and sex variation and organ interiors remain uneven. | Inspect connections in context. Fix a visible break with a sourced asset or labelled illustration. Check the surrounding geometry in a rotated view, then verify that the process crosses the boundary. |

The order reflects what needs review after comparing all four experiments on the deployed build. Revisit it after each visible result. Additional activities are useful when they answer a question the existing views leave unresolved.
