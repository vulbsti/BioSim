# BioSim

Explore a living body from the outside down to the tissue doing the work. Follow a process across organs, change a condition and see what happens next. The goal is to make the mechanism visible to someone without a physiology background.

**Start here.** Read [the experience and quality principles](docs/VISION.md) for the target and [the build plan and checkpoint](docs/BUILD.md) for current coverage, decisions and the next useful work. The preview below describes what is available now. Several organs have working sections and tissue views. See the coverage table for the gaps.

BioSim uses synthetic experiments today. A separate upstream system can eventually supply prepared observations and estimates. Distinguish what was observed, what the model computes and what an illustration represents. This is an educational simulation.

## Whole-body preview on main

Run `npm ci` and `npm run dev`, then open [Body](http://localhost:3016/body/). The same view opens at `/`. The original atlas is at [Atlas](http://localhost:3016/atlas/). See [implementation progress, verification and gaps](docs/BUILD.md).

Use **Link to this view** beside the camera buttons to save an angle, a partial cut or a pause in a local replay. Open the copied URL on another screen to resume at that structure. The angle adapts to its screen and continuous tissue motion may restart.

Choose **Explore** or press `/` to find an activity by organ or process. Try **red cell**, **kick**, **sugar** or **microbes**. **Examples** shows nine illustrated starting points across seven systems, followed by the remaining activities. Each opens a fictional case at a useful moment. Use the browser’s Back button to return. **This experiment** jumps into a scene with the current settings and time. Some mechanisms can be quiet in that experiment. Try the prepared example to see them active.

To find an organ in your current experiment, choose **Explore → Locate**. Type **adrenal** or [locate the pair](http://localhost:3016/body/?case=run&dose=60&t=48&organ=adrenals&scope=body). Choose **Enter adrenal glands** to see the kidneys underneath and **Isolate** to hide them. The new surfaces include the [gallbladder and the ducts it drains into](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gallbladder&view=biliary~~reservoir).

The left and right arrows by the zoom controls retrace the views you visited. Selecting several parts in the same view keeps the latest selection. When you revisit a view in the same experiment, the camera, cut and context fade return to where you left them. The time and inputs stay at their latest settings. Reset camera fits the current view. Starting an experiment again clears saved angles and cuts.

Select **Exercise**, **Meal**, **Water** or **Heat**. Tap a reading to highlight the organ and draw the curve. The white tick under its label, the dashed line and the lower comparison bar show the other run at the same time. The small curves have independent scales. Inside a tissue, selecting a working part can also suggest a related curve. Select another reading to switch curves. In **Expand anatomy**, tap the selected name above the model for details. On phones, scrub directly beneath the model. The current value stays next to the curve. Tap the experiment name to change the inputs. A comparison preserves the selected part and time. The shortcut under the graph jumps to another instant. Follow the links under the comparison or tap a body label. In the heart, choose **Inspect this heartbeat** and **Chambers** to pause during filling or ejection. Selecting Body takes you back to that moment.

Try these comparisons with one fictional adult.

- [Inspect the motion sensor](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=ampulla~canals!balance). Change **Full cell** to **Hair tips**. Tap the left and right traces under the cell and compare the tilt. Choose **Release** to compare what reaches the nerve.
- [Open the three balance canals](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=canals~balance). At **35%**, choose **At the sensor → Cupula → Compare ears**. The centre of the gold sheet bows in the opposite direction. Use **Back to head** to see both sides of that turn.
- [Keep a point in view](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=balance). Choose **Hold the target**, then **Face view** and **Half response**. The gold dot stays still. Where does the ring end up? Change the direction and resume the replay to see the correction.
- [Inside a hearing cell](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=hair~cochlea!ear&hz=500&siteHz=500&deg=147&detail=contact). Toggle **Release on**. The cell still bends but the nerve loses its input. Restore release, raise the pitch, then use **Move to peak**. The menu above the section switches between the tips and the nerve contact.
- [Inside the ear](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=ear&hz=500&deg=90). Switch between **In** and **Out**. Select **Stirrup**, enter **Cochlea** and change pitch. Separate the last joint and go back. The speaker plays a short sample of the input tone.
- [Inside the right eye](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=focus~eyes&object=near&lens=0&light=0). Open the wall, choose **Lens** and move from **Flatter** to **Rounder**. Switch to **Far** and press **Focus**. Return to the pupils to change the light and compare the blur at a different aperture.
- [Light one eye](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=eyes&light=1400). Try **No input** and switch sides with **Right light**. Then choose **No return**. Which pupil still responds? Open **Circuit** at the same instant and scrub through **Signal** and **Narrow**. Right and left refer to the person facing you.
- [Tap the tendon](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=tap~knee!FJ1433&ms=0). Press play, switch to **Nerve view** and scrub between **In**, **Cord**, **Out** and **Thigh**. Select **Kick** and **See leg**. Turn the relay off. Does the sensory signal still arrive at the spinal cord?
- [Straighten the knee](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=knee~FJ1433&bend=72&cuff=2). Open **Knee** from Muscles or Bones. Compare **Bent** with **Straight**, then choose **Joint view** and inspect the kneecap, tendon or menisci. The torque reading covers the optional cuff alone. The angle is a separate guided movement.
- [Exercise and recovery](http://localhost:3016/body/?case=run&dose=30&compare=60&t=123&trace=heartRate) compares two effort levels. Tap the time below the chart to switch between exercise and recovery. Compare the pulse with muscle oxygen use.
- [Digestive secretions](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&organ=pancreas&view=biliary) brings the liver, gallbladder, pancreas and first bend of the intestine together. Move the slider to expose the ducts. Select **Gallbladder** and scrub from the start of the meal. Choose [Watch mixing](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&organ=pancreas&view=mixing~biliary) and drag **One drop** to watch fat disperse. Select **Products** and use **Show step** if they have not yet appeared. Try **Half lipase** at the same instant, then **Follow into lymph**. The same view opens from Liver or Intestine → **Secretions**.
- [Later in the colon](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon&later=360) follows a separate sample through the large intestine. Choose **Compare at 26 hours**. Switch between **8 hours** and **20 hours** in the colon. How much fluid and fibre reach the rectum? Rewind to see the pouches mix the contents. Choose [Microbes](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=120&organ=gut&view=flora~colon&later=360) and select **Butyrate** to see a product cross the mucus layer. Compare with **Remove fibre**. **Return to meal** takes you back to the earlier experiment.
- [Follow fat to blood](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&trace=lymphFat&organ=gut&view=lymph~villus!passage!lymph) shows the duct carrying fat from the intestine. Select **Junction view** to see it enter a vein near the left shoulder. In **Fat cell**, compare one hour and two hours. The amber rim amplifies how much of this meal reached the reserve.
- [LDL alone](http://localhost:3016/body/?case=run&dose=60&t=48&compare=ldl) gives context. Try **Add scan**. A fictional finding now narrows one branch. Move from rest into exercise and see the modelled portion of local need that the branch supplies. **Open artery** brings the same moment into the heart experiment. Compare a different opening and restore the scan.
- [Inside a red cell](http://localhost:3016/body/?case=run&dose=60&t=48&compare=hemoglobin&organ=lungs&view=hemoglobin~air-sac!!cells) opens a molecular view. Select **Heme**, then switch from **From lungs** to **After tissues**. The blue pairs represent the nearest number of filled sites on one example. [After muscle](http://localhost:3016/body/?case=run&dose=60&t=48&compare=hemoglobin&organ=muscle&view=hemoglobin~fibres!FJ1433!cells~~return) shows the separate exit from muscle.
- [Less hemoglobin](http://localhost:3016/body/?case=run&dose=60&t=48&compare=hemoglobin&organ=lungs&view=air-sac~~cells) compares the oxygen carried in a litre of blood and the fraction of its binding capacity filled. Open **Inputs** for the assumptions. Try **Ferritin alone** to see why the curves coincide. In Water, [less filtration](http://localhost:3016/body/?case=drink&dose=600&t=120&compare=filtration&organ=kidneys&view=nephron) changes the output at the same drink size.
- [Insulin at the muscle membrane](http://localhost:3016/body/?case=meal&dose=75&t=120&watch=insulin&organ=muscle&view=uptake~reserve!inside). Scrub **Delivery** to see insulin bind outside, a vesicle open and sugar cross through newly arrived GLUT4. **Binding** and **Transport** magnify different steps. See the [molecular sources](public/ATTRIBUTION.md). Protein counts, times and motion are illustrative.
- [Insulin response](http://localhost:3016/body/?case=meal&dose=75&t=120&watch=insulin&compare=sensitivity). Switch between **Usual** and **Half sensitivity**. Inspect how secretion can rise while muscle stores less of the same meal. Tap a circle to locate its organ, or its name to enter the tissue. Choose **Portal vein** and **In arteries** to compare the same signal on either side of the liver.
- [Walking after a meal](http://localhost:3016/body/?case=meal&dose=75&compare=walk&t=60) adds 25% effort from minute 20 to 40 to the same carbohydrate meal. The band shows when. Jump to minute 50 to see whether the difference lasts. [Weaker insulin action](http://localhost:3016/body/?case=meal&dose=75&compare=sensitivity&t=120) halves the model’s insulin sensitivity instead. Check how much carbohydrate gets stored.
- [A smaller drink](http://localhost:3016/body/?case=drink&dose=300&compare=600&t=90&trace=adh) holds the original volume fixed while you adjust the new one. Compare the signal to conserve water (ADH) with urine production. Bladder volume counts water from all sources. In [Filling](http://localhost:3016/body/?case=drink&dose=600&t=120&organ=bladder&view=reservoir), choose **Empty now**. Scrub across the vertical mark and forward to see refilling. Undo removes the event from both runs.

The Guide links the mechanisms to background reading. Exact numbers, timing, effort and sensitivity are simulation choices. No measured data was used to fit these comparisons.

Tap an organ or its label to see its role in place. Choose **Enter** to move closer or use **Inspect an organ** to travel directly. Switch between **Surface** and **Activity** to see how the simulated reading compares with rest. **Inside** lets you isolate the brain and liver structures by tapping them or their names. In [Chambers](http://localhost:3016/pulse/?case=run&dose=60&t=48#chambers), use **Open → Closed** to change the cut through the heart. Pick a valve, its supports, a chamber or the wall. **Blood volumes** shows a separate comparison at the same instant.

The body timeline uses the existing physiology engine. The heartbeat, breathing and enlarged vessel markers illustrate the instantaneous rates. **Freeze motion** stops these loops separately from timeline playback. The body and the single-beat laboratory use fictional inputs. No medical or personal data is needed.

Try [lung branches](http://localhost:3016/body/?case=run&organ=lungs&view=inside) or [intestinal sections](http://localhost:3016/body/?case=meal&organ=gut&view=inside). In [Muscles](http://localhost:3016/body/?case=run&organ=muscle&view=FJ1433), Bones and Vessels, tap a part or search in **Parts**. In Lungs, tap a branch or search under **Inside → Airways**. The selected structure stays in place while neighboring anatomy becomes translucent. **Close-up** moves in and **Back to position** restores your view. Use **Expand anatomy** beside the zoom controls to keep the timeline and hide the panels.

[See an episode of reflux](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=reflux~cutaway!!entry) or select **Reflux** on a swallow or at the stomach inlet. Scrub to 24 seconds and compare the emptying passage with the pH trace. **Look down** to face the rising liquid. Switch between **pH only**, **+ Endoscopy**, **Symptom only** and **No reflux**. The surface break comes from a separate fictional finding and stays the same through the replay.

Watch [one bite](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow) or [one sip](http://localhost:3016/body/?case=drink&dose=600&t=120&organ=stomach&view=swallow). The **Route** view shows two magnified views on the body. One follows each mouthful. The other stays on the stomach inlet. Choose **Follow** for a moving close-up or **Mouth** to scrub through airway closure in the first two seconds. Choose **Inlet view**, jump to **Entry** and try **Late opening**. The replay shows one swallow in illustrative time. Go back to the same experiment minute or deliberately open the stomach at zero with the full dose.

Start at the [outside of the stomach](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=90&organ=stomach). Select the inlet, wall, outlet or first bowel segment in place. Open the slider directly on the surface. The close view uses one illustrated envelope for both the outside and the cut. **Connections** shows the available atlas vessels and longer passages.

Choose **Emptying** on the body during a [meal](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=90) or drink. Follow a squeeze around the first bend. Farther along the small intestine, bands tighten in alternation to illustrate mixing. The wave is accelerated and local timing is illustrative.

On the stomach, choose **Activity** to watch [the two sides of the outlet](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=90&organ=stomach&view=activity&pose=0,0,1,0,0,0&angle=emptying&phase=0.68&still=1) together. Close and reopen the ring. Tap a circle to select an organ in place. Choose its name to enter and use **Back to transfer** to return. The meal amounts follow the nutrient selected on the body and cover each entire organ. Try [a drink of water](http://localhost:3016/body/?case=drink&dose=600&t=15&organ=stomach&view=activity&pose=0,0,1,0,0,0&angle=emptying&phase=0.68&still=1) to compare the fluid view.

Open the [stomach after a meal](http://localhost:3016/body/?case=meal&dose=75&t=48&organ=stomach&view=cutaway) or [after a drink](http://localhost:3016/body/?case=drink&dose=600&t=15&organ=stomach&view=cutaway). Drag **Closed → Open** to remove the near wall. Tap the folds or contents and drag the time control. The amount reflects what remains in the model. The outlet follows what actually crossed during the previous time interval. The droplets mark the route of gastric juice. Secretion volume is unknown.

Hold the [first minute inside a mixed meal](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1). Alternate **Early**, **Mixing** and **Later** at the same opening. Watch the chewed pieces separate and the coarse pieces turn back as the outlet closes. Select **Contents** to compare this mechanical change with protein cleavage. The pictured food is illustrative. Its appearance and rate of fragmentation depend on the recipe in real life.

Open [One gland](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=gland) to find the cells that supply acid and the precursor of pepsin. Watch the protein strand above the lining. Compare **pH 2** with **pH 4** and tap **Still intact**. Follow the protein into the intestine. The model fixes acidity for each run and illustrates an enzyme effect. It does not estimate pH or predict personal digestion.

Choose **Step inside** to [look toward the outlet](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum). The passage is straightened to keep the muscular ring in sight. Move **Folds → Outlet** to approach it. Look for a traveling squeeze, larger pieces moving back and a small portion passing through. Drag **One wave** or choose **Squeeze**, **Open** or **Close**. The wave stops at that point across the exterior, cutaway, passage and first bend. **Link to this view** can preserve the opening and your position [near the outlet](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=90&organ=stomach&view=antrum~cutaway&pose=0,0,0.4975,0,0,0&angle=surface&phase=0.68&still=1). To change the amount present, drag the experiment time instead. Compare [water only](http://localhost:3016/body/?case=drink&dose=600&t=14&organ=stomach&view=antrum) or move the clock to change the remaining contents.

Continue into the [intestinal passage](http://localhost:3016/body/?case=meal&dose=75&t=48&organ=gut&view=passage). Choose **Step inside** and move the slider along the folds. Try **At the lining** with a [mixed meal](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel). Select **Uptake**, then **One villus** to see which nutrients enter blood and which enter lymph. Compare [water in the same passage](http://localhost:3016/body/?case=drink&dose=600&t=48&organ=gut&view=tunnel). The readings cover the whole intestine. The lymph vessel is quiet in the carbohydrate-only meal and the drink.

In the [mixed meal](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=120&trace=stomachFat), choose **Carbs**, **Protein** or **Fat** under the model. Each balance accounts for its own starting amount. Select **Follow the fat** → **Follow into lymph**. In the [lacteal](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=120&organ=gut&view=villus~passage~lymph), toggle the 24 g protein and 18 g fat addition. Pale packages cross from lining cells into the vessel. The model groups dietary fat into a single long-chain route. The central vessel illustrates the whole intestinal lymph compartment. See [Physiology of intestinal absorption and secretion](https://pmc.ncbi.nlm.nih.gov/articles/PMC4956471/).

At minute 60, compare the [pancreatic islet](http://localhost:3016/body/?case=meal&dose=75&t=120&organ=pancreas&view=islet), [liver cells](http://localhost:3016/body/?case=meal&dose=75&t=120&organ=liver&view=lobule) and [muscle storage](http://localhost:3016/body/?case=meal&dose=75&t=120&organ=muscle&view=reserve). Select **Transport** in muscle and switch between **Usual** and **Half sensitivity**. The insulin in blood and the response of the tissue can move in opposite directions. The gold clusters magnify stores from this meal.

From an airway choose **Air sac** or from a muscle choose **Fibres**. Tap the wall, red cells, vessel or gas, then use the button above the model to restore your previous selection. Try [air-sac exchange during exercise](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&view=air-sac~FJ2441) and [oxygen use by muscle](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=fibres~FJ1433). Each view is representative. The readings cover both lungs or all skeletal muscle.

Run `npm run test:body` for numerical checks. For the interaction checks, use `BIOSIM_URL=http://localhost:3016/body/ npm run test:body:browser` with the server running and Playwright Chromium installed.

## Meal, water and heat

[Open the left adrenal gland](http://localhost:3016/body/?case=run&dose=60&t=48&organ=adrenals&view=adrenal) in Exercise. Select **Medulla** in the section to see the source of adrenaline. Magnify the center or the cortex using **Whole gland**. Compare release with the level in blood [just after stopping](http://localhost:3016/body/?case=run&dose=60&t=123&organ=adrenals&view=adrenal). Choose **At the heart** to see the pump at the same instant. In [Heat](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=adrenals&view=adrenal~~salt) try **Salt layer** for the slower signal to the kidneys.

From the medulla, choose [One cell](http://localhost:3016/body/?case=run&dose=60&t=48&organ=adrenals&view=chromaffin~adrenal!!core). Follow the nerve signal down the cell. Magnify **Release**. At step five, try **Block calcium** and **Allow calcium**. The same gold packet stays closed or opens into the space above the blood vessel. This is an enlarged replay of one secretion, with its own clock.

Choose **At the heart** or open [Pacemaker](http://localhost:3016/body/?case=run&dose=60&t=48&organ=heart&view=rhythm~activity). Select **Atria activate** or **AV delay** from the menu next to the time in milliseconds. Choose **Show walls** to see the muscle responding to the moving light. Select **Ejection**, then **See the pump** for the same instant from inside. The illustrated electrical sequence shares the pump clock.

Try [the same effort with steady release](http://localhost:3016/body/?case=run&dose=60&t=48&organ=heart&view=rhythm~activity&compare=adrenaline). The traces show blood leaving the heart over three seconds. Compare how far apart the peaks are. Jump to [20:30](http://localhost:3016/body/?case=run&dose=60&t=123&organ=heart&view=rhythm~activity&compare=adrenaline) and inspect **Adrenaline in blood**. The same comparison follows you into the adrenal gland and back to Heart.

[See recovery at 20:30](http://localhost:3016/body/?case=run&dose=60&t=123). Drag back to 20:00 and forward by two minutes. Compare **Muscle flow** with **Heart rate** as the vessels and pump settle after exercise.

[Round the bend](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway) or choose **Past the outlet** inside the stomach. Compare **Pylorus** with **Papilla**. The first is the ring the food passes through. The second is where the ducts open. Tap the papilla to see the ducts feeding it, then clear the selection and **Continue to folds**. Try [water instead](http://localhost:3016/body/?case=drink&dose=600&t=24&organ=gut&view=bend~cutaway) at zero and twelve minutes.

[Follow a pair](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=pept1~proteolysis!passage) across the intestinal lining. At **40%** of **Dipeptide entry**, magnify the pocket. At **77%**, look below the carrier and try **Hold closed**. Release the carrier and follow the red bond to the end of the replay. **See the villus** returns to tissue scale.

[Split a peptide](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=proteolysis~passage) in a mixed meal. At 24 minutes, scrub **One cut** and watch the purple arm settle into the blue enzyme. Compare **Half protease** with **Usual**. The cut in front succeeds in both cases. Look for chains still joined around it. Check **Ready for uptake** and **Protein uptake** separately. Try the same comparison at two hours.

[Chew a bite](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew) with the cheek open. Scrub from the first crush to the tongue gathering the pieces. Choose **Swallow this bite** to follow it into the throat. Both replays happen before the experiment begins. [Split starch](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=amylase~chew!body!saliva) follows the enzyme in saliva. At the final step, switch cutting off and count the rings. Choose **Later in the intestine** to see the pancreatic form. **Follow maltose** opens the [intestinal lining](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&organ=gut&view=brush~villus!passage!brush). Inspect the carrier, open it and try **No sodium** after the two glucose rings separate. [Close and open a villus](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&organ=gut&view=villus~passage) to see how blood vessels wrap around the central lacteal. Choose **Brush border → Enter lining** to get back to the cell.

Open [Meal at minute 45](http://localhost:3016/body/?case=meal&dose=75&t=90). Watch the gold contents, teal pancreatic activity and vessels carrying absorbed sugar to the liver. Choose **Liver → Inside → Gut veins** to inspect the available inlet. Choose **Full body** to see a muscle storage reading. The colors and waves illustrate the model on atlas surfaces.

Try [a meal after 90 minutes](http://localhost:3016/body/?case=meal&dose=75&t=180). Select **Stored** in the breakdown to see reserves built from that meal. Compare this with **Liver glycogen**, which also includes pre-existing reserves. The bars use the engine’s nutrient tags. Values are rounded for display.

[Open both thyroid lobes](http://localhost:3016/body/?case=run&dose=60&t=48&organ=thyroid&view=thyroid). Choose **Compare the outputs** to pause on day 21. Try **Follicle field** and **Usual capacity**. Return to **Half capacity** and choose **Capacity returns**. Which changes first, today's release or the amount already in blood? This fictional experiment runs on a separate 56-day clock. Choose **One follicle → Cell edge** to inspect the two surfaces of a cell. [See the day 21 comparison](http://localhost:3016/body/?case=run&dose=60&t=48&organ=thyroid&view=follicle~thyroid!!follicles&pose=0.0159186,-0.0994911,0.9949111,0,0,0&angle=cell-edge&cut=100&phase=0.375). [Find the source of TSH](http://localhost:3016/body/?case=run&dose=60&t=48&organ=thyroid&view=thyroid-axis~thyroid&pose=-0.3863005,0.0276587,0.9219582,0,0,0&angle=head-neck&cut=100&phase=0.375). Choose **Pituitary section** to inspect the short vessels at the base of the brain.

[Watch one cell take in the protein](http://localhost:3016/body/?case=run&dose=60&t=48&organ=thyroid&view=thyrocyte~follicle~~at-375000&pose=0.0299429,0.0538973,0.9980974,0,0,0&angle=full-cell&phase=0.178). At the last step try **Hold cleavage**. The same red cells pass. Look for T4 between them.

[Open a parathyroid gland at minute 21](http://localhost:3016/body/?case=run&dose=60&t=48&organ=parathyroids&view=parathyroid~~upper-right&pose=0.0924516,0.0566639,0.9941036,0,0,0&angle=upper-right&cut=100&phase=0.35). Choose **Hold PTH**. Compare the gold tint of the cells and the violet capillaries. Both examples use the same fictional calcium readings for one hour. Kidney loss is a percentage of filtered calcium. [Follow it to the kidney](http://localhost:3016/body/?case=run&dose=60&t=48&organ=kidneys&view=distal~parathyroid!!upper-right&pose=0.0239569,0.0549012,0.9982043,0,0,0&angle=mineral-duct&cut=100&phase=0.35). Compare the gold band's width at its right end. Choose **Across the wall** to see what crosses toward blood.

Open [the water signal](http://localhost:3016/body/?case=drink&dose=600&t=24&organ=pituitary&view=pituitary) from Explore or Pituitary → ADH release. Choose **Magnify lobe**. At twelve minutes after drinking, compare how much hormone the nerve endings release with how much remains in blood. Follow **At the kidneys**. Return and try [the same view in heat](http://localhost:3016/body/?case=heat&dose=36&t=120&organ=pituitary&view=pituitary).

Compare [ADH after a drink](http://localhost:3016/body/?case=drink&dose=600&t=24&watch=adh) with [ADH during heat](http://localhost:3016/body/?case=heat&dose=36&t=192&watch=adh). The two round windows show the pituitary and collecting duct at the same moment. Tap a window to locate the organ, its caption to enter. Select a reading underneath to trace the delay between release, blood levels and urine production. **Open bladder** shows what has accumulated.

In [Water](http://localhost:3016/body/?case=drink&dose=600&t=48), blue shows the stomach-to-intestine route and gold shows urine transport. Absorbed water mixes into the body pool. Open the [kidney section](http://localhost:3016/body/?case=drink&dose=600&t=120&organ=kidneys&view=kidney) and drag the cut to find the outer cortex, inner pyramids and collecting cups. Choose [One nephron](http://localhost:3016/body/?case=drink&dose=600&t=120&organ=kidneys&view=nephron) to follow filtration and water recovery. Select **ADH**. At the same minute, move the drink slider from 600 to 100 mL and compare the blue rings and gold stream. Readings cover both kidneys. **Open collecting duct** exposes the lining in section. [Across the wall](http://localhost:3016/body/?case=drink&dose=600&t=24&organ=kidneys&view=collecting~nephron!kidney!gate) brings the water channels closer. Compare 12 and 60 minutes after the drink. [ADH binding](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=kidneys&view=v2~collecting!nephron!gate) shows a sac delivering new channels after ADH binds the blood-facing receptor. Switch between **V2 binding** and **Fusion**. Try **No binding** at the same moment. Choose [Inside AQP2](http://localhost:3016/body/?case=drink&dose=600&t=24&organ=kidneys&view=pore~collecting!nephron!gate) to follow the gold water molecule through a single pore. **From duct** shows all four pores. **No gradient** balances the two directions in this local replay. Then inspect [the duct in heat](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=kidneys&view=collecting~nephron!kidney!gate).

Follow **Paths → Salt** in Water or Heat. In [the sweat gland](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=sweat), choose **At the pore → Salt**. Compare the drying rim with runoff. Try **See salt control → Hold kidney response → At the kidneys**. Look at sodium lost in sweat and urine. With [a drink](http://localhost:3016/body/?case=drink&dose=600&t=120&organ=kidneys&view=nephron~adrenal!!salt~duct), compare sodium per liter with sodium per minute as you change the amount of water. The kidneys can make more dilute urine.

At the duct choose [Salt pump](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=kidneys&view=principal~nephron!kidney!duct). Follow three gold sodium ions through a channel in one face of the cell toward the pump on its opposite face. Choose **Pump → Bind potassium → Withhold ATP**. Compare the gold and purple ions with ATP restored. On a phone open **All steps** to choose a moment.

In [Heat](http://localhost:3016/body/?case=heat&dose=36&t=192), skin color responds to skin blood flow. Open the [sweat gland](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=sweat). Compare 75% and 25% evaporation at the same air temperature. Trace the secretory coil, duct and pore. A fine mist represents invisible vapor. Liquid that runs off still costs body water. The breakdown separates these losses. These are fictional fractions of sweat evaporated. The model does not measure humidity or predict safe heat exposure. The timeline shortcut jumps to the largest rise or fall from the first reading.

## Oxygen journey

[See the air sac and muscle together](http://localhost:3016/body/?case=run&dose=60&t=48&watch=oxygen). Tap a circle to locate its source, or its caption to enter the tissue. **See blood route** takes you to the vessels in the thighs. Compare **Less hemoglobin** and jump to **20:30**. How much oxygen remains in blood leaving muscle? The two scales beside the body are representative. The readings cover arterial blood and all skeletal muscle.

[Open the spleen](http://localhost:3016/body/?case=run&dose=60&t=48&organ=spleen&view=splenic). Drag the cut and select **Arteries**, **White pulp**, **Red pulp** or **Veins**. The outer shape follows the anatomical reference. The internal section illustrates blood filtration and immune tissue. [Follow one red cell](http://localhost:3016/body/?case=run&dose=60&t=48&organ=spleen&view=slit~splenic!!red) and drag the replay halfway. Compare **Flexible** and **Stiffer** at the same slit. [Recycle iron](http://localhost:3016/body/?case=run&dose=60&t=48&organ=spleen&view=clearance) opens a separate cell already marked for removal. Select **Heme** and choose **Show step**. [Trace iron export](http://localhost:3016/body/?case=run&dose=60&t=48&organ=spleen&view=iron-export) to the end and switch **With hepcidin** on. Check the second binding site on the blue carrier.

[Open the breastbone](http://localhost:3016/body/?case=run&dose=60&t=48&organ=bones&view=marrow~inside) from **Bones → Marrow** or choose **To red marrow** after iron export. Slide the cut along the bone. Select a vessel, a support or the tissue between them. Return to the same carrier with **Back to iron export**.

[See a cell removing bone](http://localhost:3016/body/?case=run&dose=60&t=48&organ=bones&view=remodel~marrow!!struts&pose=-0.0737558,0.0338878,0.9967004,0,0,0&angle=bone-cell&cut=100&phase=0.206). Choose **Leave a hollow**, then **Mineral catches up**. At the last step, choose **Partial refill**. The dashes mark the starting surface. This separate 150-day illustration compares two outcomes for one patch of bone.

[Watch a red cell form](http://localhost:3016/body/?case=run&dose=60&t=48&organ=bones&view=island~marrow!inside!marrow). On **Pinch off the nucleus**, follow the purple nucleus to the macrophage. Step forward to see where the rest of the cell goes. Select **Sinus → Show step** to inspect the wall where it crosses.

[Make heme](http://localhost:3016/body/?case=run&dose=60&t=48&organ=bones&view=heme) inside the developing cell. Follow the outlined gold ion into the ring. Choose **Carry oxygen** and **After tissues** to see the experiment’s returning blood. Use **Back to heme** to resume the same step.

These short replays pause the experiment. Use the player to move through the event and the numbered list to inspect a step. On a phone, tap **All steps**. Selecting a step shows the entire process again. **Show step** keeps a selected structure highlighted.

[Trace the circulation](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=activity). Select a destination below the body, then choose **See route**. Try [both kidneys](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=activity~kidneys~~near) or [both lungs](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=activity~lungs~~near). The warmer color follows blood carrying more oxygen. Notice which way it travels in the lungs. Tap a wall to identify it. **Back to flow** restores the route. Disconnected branches show anatomy only.

[Scrub one contraction](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=use&view=sarcomere~fibres!!contractile). Compare **Relax** with **Pull**. The end plates come closer while the blue and coral filaments keep their lengths. Choose **ATP → Show ATP** to see where a head detaches. [Straighten the knee](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=sarcomere~knee!FJ1442!outer&bend=82&cuff=2) to inspect overlap in the same model. A cuff changes the torque required to hold a position. Only the angle changes the spacing in this illustrative sample.

[Look inside one mitochondrion](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=use&view=mitochondrion~fibres!!mitochondria). Choose **One fold** to see where oxygen becomes water and how protons cross the membrane. **Open motor → Rotor** reveals the rotating shaft of human ATP synthase. Try **Remove gradient** and **Restore gradient** with motion running. This changes the isolated motor demonstration only. **Expand anatomy** keeps selection and time available while you look around. The molecular models are [illustrations based on experimental structures](public/ATTRIBUTION.md).

[Open the muscle fibre](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=use). Drag from Closed to Open. Find the oxygen pairs leaving blood for the gold mitochondria. Tap **Myofibrils** to see the strands shorten, or **Red cells** and then **Hemoglobin** to see what the blood carries. Both **Exchange** and **Use** allow in-place inspection while you follow the route.

[Trace oxygen through working muscle](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=deliver). Compare the arriving and leaving blood. Tap either sample, a visible vessel or the thigh. **Start**, **Exercise** and **Recovery** show the last ten seconds of oxygen use and the change in what the muscle’s blood holds. Try **Less hemoglobin**.

[Follow blood from lungs to heart](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=pump). Inspect **Pulmonary veins**, **Left atrium**, **Left ventricle** and **Aorta**. Hold a point in the beat and compare how much is left in the ventricle with how much went through the valve. Use **Turn** or rotate the lungs. **Inspect this heartbeat** opens the larger heart at that instant.

[Look inside a small airway](http://localhost:3016/body/?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40). Select **Look down** and change the diameter loss between 0% and 40%. At 45% of a breath the two examples move air in opposite directions. In **Lining view**, follow the dust moving toward the throat. **Air sac** leads to the next scale. This comparison affects a representative region only.

[Scrub one breath](http://localhost:3016/body/?case=run&dose=60&t=48&oxygen=breathe). Blue highlights air going in as the diaphragm drops. Amber highlights air going out. The slider reports how much air has been added since the last exhalation. Select a branch or the diaphragm without moving the camera. Rates and volumes cover both lungs. Fine branches extend the atlas by illustration, as described in [attribution](public/ATTRIBUTION.md).

Choose **Paths** next to Explore. Open [a mixed meal](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway), switch to **Fat**, then drag the time control. Look at what is still in the stomach, what has reached lymph and what has reached storage. Choose **Split a droplet** and reopen Paths to jump to another tissue at the same minute. Row curves use their own vertical scales. Small replays have a separate clock.

Choose **Follow oxygen** in Exercise. Visit the airways, an enlarged air sac, the heart, the route to a thigh and a muscle capillary. Switch to recovery or drag the curve across minute 20. The **Heart** link carries the selected time and effort into the single-beat view. **Body** returns to the same stop. On narrow screens tap the experiment and input value below the model for the controls.

Oxygen uptake is the change in cumulative net lung transfer per minute over the preceding sample interval. At the initial instant the resting consumption estimate is used. Oxygen delivery to skeletal muscle equals muscle blood flow in L/min times arterial oxygen content in mL/L. The amount used comes from substrate oxidation. Their ratio is an instantaneous model comparison and can change quickly during a transition. The air sacs, capillary, fibres and highlighted paths are teaching illustrations. Particle counts and speeds are scaled for readability. See NHLBI on [lung gas exchange](https://www.nhlbi.nih.gov/health/lungs/respiratory-system) and [heart circulation](https://www.nhlbi.nih.gov/health/heart/blood-flow) for the underlying concepts.

Run `BIOSIM_URL=http://localhost:3016/body/ npm run test:oxygen:browser` to exercise the desktop and phone paths. The check measures pixel changes during motion and after freezing.

## Heart experiment preview

Open [/pulse/](http://localhost:3016/pulse/) after starting the dev server. Choose **Try a narrowed artery** and follow the three steps. Rotate by dragging, select a chamber to change the trace, or drag the timeline to pause within one beat. Without WebGL the same settings drive a simplified 2D diagram.

[Open the coronary artery](http://localhost:3016/pulse/?case=run&dose=60&t=48#artery/60/length). Drag **Outside → Open**. Pick the yellow plaque, the cap or the lining. Select **Cross section** to see how much area is left. In **From inside** compare the original narrowing with an open passage. Local speed compares the narrowest point with its own wider inlet. Blood supply compares flow with what the heart muscle needs.

The activity presets are fictional steady states. Each drives the existing four-chamber solver. The coronary branch is a teaching example. It uses relative pump output as a demand proxy and a simple resistance limit for supply. The example assumes fourfold capacity when open and assigns 4% of fully dilated resistance to the adjustable segment. These choices are illustrative. The branch does not feed back into cardiac output. The shaded region is approximate, cells are enlarged, and no slider value is a clinical threshold. For the underlying concept see [Regulation of Coronary Blood Flow in Health and Ischemic Heart Disease](https://pmc.ncbi.nlm.nih.gov/articles/PMC5856234/).

In **Chambers**, **Inspect filling** and **Inspect ejection** pause at different depths and times. Drag the beat to see the currents stop as the valves close. The magnifier keeps the chosen instant while enlarging one valve. The [mitral close-up](http://localhost:3016/pulse/?case=run&dose=60&t=48#mitral) starts paused in an open interval. Press play to watch at one tenth speed. Compare the two pressures while scrubbing. **All chambers** returns at the same instant. Use `#tricuspid`, `#aortic` or `#pulmonary` to open the other valves. See the [American Heart Association overview](https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/about-heart-valves) for the normal flow paths.

Run `npm run test:pulse` for the model. With the dev server and Playwright Chromium available, use `BIOSIM_URL=http://localhost:3016/pulse/ npm run test:pulse:browser`. Use `BIOSIM_GL=swiftshader` for software rendering.

## Original atlas features

- **The body.** BodyParts3D adult anatomy, with heart chambers and valves driven by a four-chamber solver, breathing, gut motion, bladder filling, and blood beads that follow simulated organ flows.
- **Colour by.** Tint blood and organs by blood flow, sugar, oxygen, carbon dioxide, protein, fat, one meal, or hormones, each compared with rest.
- **Vital signs** across the top: heart, breathing, blood oxygen, blood sugar, digestion. Click one to watch that system.
- **Try something:** at rest, after a meal, exercise and recovery, a big glass of water, or your own meal and exercise level.
- **Organ card:** what the selected organ does in plain words, what it is doing now, what it gets and sends.
- **Over time:** a chart, and look back to any earlier moment of the run.
- **Look inside the blood:** double-click a vessel to see cells and molecules at their true sizes.

The engine is a lumped, mass-conserving model: blood and tissue compartments for each organ, five transported substances, digestion, breathing, circulation, kidneys and a set of hormones. The Body worker advances in steps of up to five seconds, or one second during exercise. See [the model notes](docs/PHYSIOLOGY_MODEL.md) and [anatomy and animation notes](docs/PHYSICAL_ANATOMY.md).

## Run locally

Requires Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3016.

### Faster Explore previews

The gallery offers its links immediately. Where a worker can use WebGL, it builds missing previews from the examples. For faster first loads, generate the small WebP set outside the checkout from a running, uncached local dev server with Playwright Chromium installed. Rebuild after changing the featured examples or their scene assets.

```sh
npm run build:previews -- /tmp/biosim-previews.json
BIOSIM_GALLERY=/tmp/biosim-previews.json npm run build
```

The full set is loaded on demand when opening Examples. No screenshots of the interface, user measurements or browser history are saved.

## Check

The verification gates (screenshots, direction checks, anatomy containment, screen budget) are in [verify/](verify/README.md): `npm run verify`.

```sh
npm run check
npm run test:physiology
npm run test:anatomy
npm run test:browser
```

The browser suite renders the full-window 3D body. Under software rendering it is slow; run it on a machine with a GPU.

## Anatomy data

BodyParts3D 4.0 with 34 additive 4.3 thyroid, parathyroid and cranial venous meshes, plus five 3.0 lung lobe reference surfaces. The 4.0 archive is CC BY 4.0; the additional packages carry CC BY-SA 2.1 Japan terms. Full credits are in [ATTRIBUTION.md](public/ATTRIBUTION.md). Geometry rebuild scripts are in `scripts/` (`convert-anatomy.py`, `optimize-anatomy.mjs`, `compress-models.mjs`).

The eight hearing surfaces come from [OpenEar ZETA](https://zenodo.org/records/1473724) under CC BY 4.0. Rebuild with `uv run scripts/ear/prepare.py`. The coiled sensory partition is an illustrative fit.

## License

Application code is MIT. Anatomy data keeps its CC BY 4.0 and CC BY-SA 2.1 Japan terms.
