# Body model

A lumped, mass-conserving model of an adult body, built to drive what the 3D body shows. It aims for the right direction and timing of changes, not laboratory precision. Numerical tests are not biological validation.

## What one step does

The Body worker advances by up to five seconds per step, or one second during exercise. Rates inside are per minute. See [the engine](../app/simulation/engine.ts) and [the Body timeline](../app/body/model.ts).

```
inputs (exercise, sleep, stress, air, temperature) and meals
  → stomach (a quarter hour of churning, then emptying) → intestine → portal blood / lymph
  → hormones: glands release into their own vein, blood carries them, every compartment clears them
  → heart rate, stroke volume, blood pressure, flow to each organ, breathing and gas exchange
  → blood and tissue transport of glucose, amino acids, fat, oxygen and CO₂
  → liver and muscle glycogen, fat stores, oxidation limited by oxygen and fuel
  → kidneys, water between plasma, interstitium and cells, heat
  → 240 intervals per Body experiment (10 s for exercise, 15 s for heat, 30 s for food or water)
```

Simulated time 0 is 08:00 (`CLOCK_START_HOUR`), so a run has a time of day: cortisol peaks in the morning and melatonin rises in the dark hours.

## Compartments

Thirteen blood compartments (arterial, venous, pulmonary, portal and nine organ beds: heart, brain, liver, gut, kidneys, muscle, skin, fat, other) hold 5 L at rest; nine tissue compartments hold 11 L of interstitial fluid. Blood moves between them with the organ flows; each bed exchanges with its tissue across a finite permeability. Water, carbohydrate, protein, fat, oxygen and CO₂ each balance exactly; the tests check the residuals.

### Gas exchange in 0.5.2

The model estimates CO₂ clearance from alveolar ventilation and the available pulmonary blood carbon dioxide. The old target could draw carbon from an unlimited supply of inspired gas when demand rose faster than ventilation. The room-air experiment assumes negligible inspired CO₂.

Use the [alveolar ventilation equation](https://pmc.ncbi.nlm.nih.gov/articles/PMC1114160/) with both rates in mL/min. The teaching model approximates alveolar CO₂ pressure with the pressure calculated from pulmonary blood content using the same linear relation as its arterial readout. It holds ventilation fixed for each substep and integrates the resulting linear loss over that substep. Oxygen uses the previous arterial CO₂ estimate. The 150 mL dead space, single mixed pulmonary pool, pressure conversion, and respiratory quotient of 0.8 are simplifications. This is an illustrative transient approximation to a steady-state relationship. The values are uncalibrated.

The air-sac view shows the change in cumulative gas transfer per minute over the preceding frame. There is no CO₂ interval at the initial instant. The initial oxygen estimate comes from resting consumption. The visual counts and cell speeds are scaled. See the [NHLBI respiratory system overview](https://www.nhlbi.nih.gov/health/lungs/respiratory-system) for the anatomical mechanism.

### Prepared inputs and oxygen content in 0.5.5

The [input adapter](../app/simulation/prepared.ts) accepts the supplied baseline examples only. A fictional hemoglobin concentration changes binding capacity. At any pressure P in mmHg, oxygen content in mL/L is `13.4 × Hb (g/dL) × saturation fraction + 0.03 × P`. The second term is dissolved oxygen. The [pressure calculation](../app/simulation/transport.ts) inverts that same relation with the current capacity. Blood starts at the same assumed pressures in both examples. A lower concentration can therefore mean less oxygen in a litre at similar saturation. See [oxygen saturation and oxygen content](https://www.ncbi.nlm.nih.gov/books/NBK525974/).

**Equal blood volumes** compares two runs at the same time. At the two supported concentrations, ten and seven [hemoglobin models](https://www.rcsb.org/structure/2DN1) represent the relative amount of protein in each sample. Four sites per model give 40 and 28 positions. The [display](../app/body/capacityStudy.ts) rounds the number of occupied positions across each field and spreads them across the proteins. The reading uses continuous saturation and includes dissolved oxygen. These symbols do not specify cell counts, oxygen binding kinetics or the actual distribution of occupancy. The switch samples arterial or mixed venous blood at that instant. The oxygenated protein shape stays fixed and the oxygen pairs are enlarged.

[Ferritin](https://medlineplus.gov/lab-tests/ferritin-blood-test/) remains context when hemoglobin is missing. The example uses a stated default of 15 g/dL in the absence of an observation. Neither ferritin nor a serum insulin result is mapped to a model multiplier. Tissue sensitivity and filtration are separate estimates. The model has no red cell count, distribution of hemoglobin across cells, iron balance or anatomical finding.

### Local coronary example

The two examples share a fictional blood LDL of 175 mg/dL. With no local observation, an open teaching branch is an explicit assumption. In the second example a separate fictional scan supplies 60% diameter loss in that branch. The reported diameter drives a circular lumen. The deposit's composition, shape and location on the heart remain illustrative. See [NHLBI on cholesterol testing](https://www.nhlbi.nih.gov/health/blood-cholesterol/diagnosis) and [imaging of narrowed arteries](https://www.nhlbi.nih.gov/health/atherosclerosis/diagnosis).

[Branch supply](../app/simulation/coronary.ts) reads instantaneous total pump output. Relative need is output divided by a reference 5.04 L/min. A segment with radius fraction r accounts for 4% of the assumed open, maximally dilated resistance. The rest stays fixed. Capacity is 4 / (0.96 + 0.04 / r⁴) in multiples of resting flow. The displayed percentage is the smaller of capacity and need divided by need. Changing the artery in Pulse overrides the drawing until restored. No edits flow back to the input or into the full circulation. No attempt is made to predict symptoms or actual perfusion.

### Following the same meal

The side view inside the stomach represents the gland-bearing lining of the body of the stomach. Enlarged pit openings follow the same folds as the outlet view. Each highlighted film runs along a moving fold and spreads only after reaching the free surface. In the absence of a meal or drink the film can still wet the wall. The illustrated timing repeats on the contraction clock for scrubbing. This does not specify any relationship between the frequency of muscle contractions and secretion, or a measured release volume. Acidity and protein cleavage remain separate inputs and state. See [stomach physiology](https://www.ncbi.nlm.nih.gov/books/NBK535425/) and the [gastric parietal cell review](https://journals.physiology.org/doi/full/10.1152/physrev.00016.2019).

The [digestion model](../app/simulation/engine.ts) sends glucose and amino acids into portal blood and the example meal's long-chain fat into intestinal lymph. The [transport calculation](../app/simulation/transport.ts) carries a separate label for nutrients from this meal through blood, tissues, storage and use. [NIDDK](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) describes the different routes. The [lymphatic review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7000543/) describes intestinal lipid transport.

The portal vein shows concentration in the model's portal blood compartment. Multiply the labelled grams by 100,000 and divide by compartment volume in mL to obtain mg/dL. **In liver fluid** counts the labelled amino acids in the liver's interstitial fluid in mg. It excludes blood and does not measure protein synthesis. **Fat in lymph** counts the grams still in lymph. **Entered blood** counts cumulative return including fat already used or stored. At minute 60 in a 75 g carbohydrate, 24 g protein, 18 g fat example, the portal readings are 104.3 mg/dL of meal glucose and 44.7 mg/dL of meal amino acids. Lymph holds 3.87 g of meal fat.

In the [body view](../app/body/absorbed.ts), the moving color follows available atlas vein centerlines. Where the source ends, [illustrated branches](../app/body/mesentery.ts) connect the jejunum and ileum to the superior mesenteric vein. Their inner ends lie on its fitted centerline and the outer ends reach the corresponding bowel surface. The [lymph collectors and duct](../app/body/lymph.ts) are an enlarged illustration. The layout follows the [drainage routes of the small intestine](https://www.kenhub.com/en/library/anatomy/blood-supply-and-innervation-of-the-small-intestine). The arch shapes, positions, widths, channel divisions and slight swellings are illustrative. Either stretch opens the same representative villus. Brightness responds to the amount on the route and absorption rate. No local speed, division among territories or residence time follows from the animation. The stomach still shows the whole meal when a single nutrient is traced.

In the [cut through the intestinal coils](../app/body/bowelInterior.ts), the quantity still in the intestine controls the visible mixture. At each step, multiply the rate from the stomach minus the rate across the lining by the elapsed minutes. This gives the change in the selected inventory. The rates in the UI are rounded. For the mixed meal at minute 60 the displayed rates are 0.49 and 0.59 g/min for carbohydrate. The amount fell by 0.051 g over the preceding 30 seconds. Choosing protein or fat changes the [balance](../app/body/balance.ts), leaving the other nutrients in view.

The [cavity](../app/body/bowelVolume.ts) uses the external surface and inferred partitions where smoothed neighboring loops touch. The folds, thickness and local pattern of mixing are illustrative. [OpenStax on segmentation](https://openstax.org/books/anatomy-and-physiology/pages/23-5-the-small-and-large-intestines) describes the alternating squeezes. [MRI of a water dose](https://pubmed.ncbi.nlm.nih.gov/25115349/) supports showing separate pockets. The simulation tracks the added drink, leaving baseline secretions out of the picture. A gram of nutrient has no fixed visual volume. The display cycle cannot predict when a particular parcel reaches the ileum.

### Dietary protein in 0.5.8

[Protein digestion](../app/simulation/gastricProtein.ts) follows the same dietary protein equivalents from stomach to gut to portal blood. Gastric cleavage supplies some intermediate fragments. After emptying, intact chains need a first intestinal cut. Another step produces an absorbable pool containing free amino acids and small peptides. The aggregate wall step includes intracellular processing. The [tracer](../app/simulation/transport.ts) sends the resulting amino acid equivalents to portal blood once. Cleavage does not count as absorption. See the [overview of intestinal digestion](https://pmc.ncbi.nlm.nih.gov/articles/PMC6900003/) and [nutrient transport](https://www.ncbi.nlm.nih.gov/books/NBK554545/).

- In the gut, long chains + intermediate fragments + ready products = total protein in the lumen. Cumulative product formation equals ready mass remaining plus absorbed mass. Use original grams at every step. Water added by hydrolysis is outside the tracer.
- The gastric pH example affects pepsin before emptying. Effective protease activity in the intestine is the current enzyme response times an assumed multiplier. The half-activity comparison fixes that multiplier at 0.5. Secretion can differ as gut load changes. Time constants at unit activity are 8 and 7 minutes, both fictional. The wall rate is at most 0.45 g/min, half that at 12 g ready. Only products present at the start of a calculation step can cross.
- For 75 g of carbohydrate, 24 g of protein and 18 g of fat at minute 24, the usual and half-activity runs have 3.49 and 1.88 g ready. At 120 minutes the slower run can have a higher instantaneous uptake rate because it still has more available. This is a teaching model with a single intestinal compartment. It cannot identify enzyme deficiency, protein quality, individual amino acids or local uptake rates.

#### Mixed-meal coupling

Splitting protein before uptake also changes other nutrients. The enzymes, gallbladder and emptying rate respond to the amount of protein and fat still in the intestine. For a fictional meal of 75 g carbohydrate, 24 g protein and 18 g fat, delaying protein uptake raised the model's one-hour intestinal protein from 3.57 to 9.76 g between 0.5.7 and 0.5.8. Lipase rose from 1.43 to 1.66 times baseline. In 0.5.8 and 0.5.9 the one-hour totals are 6.90 g fat split, 3.87 g still in lymph and 9.1 mg stored. With half lipase they are 4.13 g, 2.36 g and 5.7 mg respectively. These are model outputs, not dietary predictions. Fat stored is included in what has already entered the blood.

#### What changes as glucose enters a muscle fibre

In the [fibre section](../app/body/muscleFuel.ts) and its overview, purple ribbons stand for *additional* GLUT4 transporters above resting activity. The [membrane replay](../app/body/uptake.ts) uses the same [recruitment rule](../app/body/recruitment.ts) and the same resolved structure. Carrier count is a rounded illustration of extra insulin action, capped at ten. It does not estimate the density of GLUT4 on real muscle. Contraction can also increase transport. See [regulation of muscle glucose uptake](https://pubmed.ncbi.nlm.nih.gov/40173020/).

Gold rings in the capillary represent meal-derived arterial glucose. Crossings illustrate a route when the model shows increased action, tracer in blood and a net gain of meal-derived glycogen in muscle. The net gain is a difference between two samples. A lack of visible crossings cannot establish zero uptake. Intracellular phosphorylation and activation of glucose precede incorporation in branching glycogen. The section condenses those steps. See [glycogen metabolism](https://pmc.ncbi.nlm.nih.gov/articles/PMC6019055/).

The [branches](../app/body/glycogen.ts) are a magnified display of the tracer mass retained in **all skeletal muscles**. They use 64 graphical units per gram on a fixed scale across meals, sensitivity settings and times. The clock controls their extent. Local motion alone never adds to the pool. Muted cores show the other glycogen at a separate scale. The five sites, branch order, protein spacing and simultaneous magnifications are choices for this illustration. A [human microscopy study](https://pubmed.ncbi.nlm.nih.gov/17272352/) describes granule location, number and size. It does not establish this spatial pattern for a meal.

### Sweating, dilution and sodium in 0.5.11

Both [kidneys and skin](../app/simulation/sodium.ts) draw on a single sodium pool. Start with 1,960 mmol in 14 L of extracellular water. Meal sodium (mg divided by 22.99) goes straight into this pool. Sodium input plus initial stock equals current stock plus losses in sweat and urine. Urine counts when formed, even if the bladder has yet to empty. The engine does not simulate gastrointestinal transit of sodium or composition of the mixed bladder contents.

- Sweat removes 25 mmol per liter in this example, whether it runs off or evaporates. Other water vapor carries no sodium here. The enlarged salt rim illustrates drying using accumulated sodium in sweat times the assumed share evaporated. Neither local gland concentration nor crystal size can be inferred. Human [sweat composition varies](https://pmc.ncbi.nlm.nih.gov/articles/PMC6773238/) with collection site, sweating rate and acclimation.
- Filtered sodium per minute is filtration times extracellular concentration. The fictional kidney lets a fraction of this load escape, initially 1/240, chosen to retain the former resting loss of 0.07 mmol/min at 120 mL/min and 140 mmol/L. Divide that fraction by the kidney response, a relative number that approaches circulating aldosterone with a 30-minute time constant. Hold kidney response fixes this number at one. Blood volume, pressure and sympathetic drive can still change hormone release.
- Fresh urine concentration is the escaping mass rate divided by the water flow rate. The previous model assumed sodium loss almost proportional to urine flow. A drink could depress osmolarity and prolong its own diuresis because the extra water also took too much sodium. In Water at 600 mL the two-hour total changed from 728 to 452 mL. At one hour, reducing clearance to 70% of the example baseline gives 224 mL versus 305 mL with usual clearance.

See [urine dilution](https://pmc.ncbi.nlm.nih.gov/articles/PMC2709207/), [sodium transport along the nephron](https://pmc.ncbi.nlm.nih.gov/articles/PMC4386267/) and [regulation of collecting duct transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC5004664/). The direction of the response informs the illustration. The fraction, delay and example outputs are model choices. The implementation omits individual segment flux, potassium and chloride balance, adaptation of the sweat duct and long-term salt regulation.

### Exercise with steady release in 0.5.10

The optional Exercise comparison `compare=adrenaline` fixes only epinephrine release at its calibrated resting rate before exercise. The gland still releases hormone. All compartments continue moving and clearing it. Exercise, direct sympathetic input and pressure feedback still contribute to the heart rate. See [autonomic regulation of the heart](https://www.ncbi.nlm.nih.gov/books/NBK597441/) and [β1 effects](https://www.ncbi.nlm.nih.gov/books/NBK538180/). The coefficients in this teaching model and this imposed condition are illustrative.

For 60% effort at eight minutes, the steady and usual release drives are 1.00 and 2.92 times resting. Arterial levels reach 1.03 and 3.02 times baseline. Pulse reaches 123 and 138 bpm. During recovery at 20:30 both release drives are 1.00, but arterial levels remain 1.02 and 2.82. Heart rate is then 93 and 108 bpm. The difference includes all downstream responses to altered release. It cannot quantify the contribution of adrenaline in an individual.

[The two traces](../app/body/RateComparison.tsx) repeat the solved aortic outflow for the displayed instant, on a common vertical scale over three seconds. Both begin at the illustrated sinus node firing. A peak means blood ejection. These are simulated flows, separate from an ECG. The right-hand comparison uses the same pump calculation as Pulse.

### Exercise transitions in 0.5.9

The model used to restore resting vascular resistance the instant exercise stopped, while cardiac output was still high. In the 60% experiment that produced a spurious mean pressure peak above 150 mmHg. The exercise contribution to systemic conductance and the relative weight of the muscle bed now share a state, `exerciseDilation`. It approaches the requested effort exponentially with a time constant of 24 seconds on the way up and 72 seconds on the way down. Muscle metabolic demand still follows the effort command. Muscle perfusion can therefore stay high as demand falls. This affects pressure-dependent feedback, including the renal drive to the adrenal glands.

The [physiology of recovery](https://pmc.ncbi.nlm.nih.gov/articles/PMC5407206/) supports persistence of vasodilation into recovery. The time constants are teaching assumptions. This simple transition does not predict an individual's pressure, exercise capacity or postexercise symptoms. The model omits postural changes and the muscle pump.

### Blood crossing muscle in 0.5.7

The [transport step](../app/simulation/transport.ts) accumulates mL of blood through the entire skeletal muscle bed and mL of oxygen entering and leaving it, using each substep’s source concentration and transported volume. [Metabolism](../app/simulation/engine.ts) records mL actually consumed. [Body](../app/body/model.ts) differences these counters and the oxygen held in the muscle blood compartment across the same sample interval. The underlying movement and consumption equations are unchanged.

```text
oxygen entering − oxygen leaving − oxygen used = change in oxygen held in blood
mL O₂ per litre in exiting blood = 1000 × mL O₂ leaving / mL blood passing
```

An endpoint concentration inside the bed can differ from the concentration that crossed its outlet, especially after a consumption step. The leaving-muscle sample, red-cell illustration and hemoglobin view now use the transported concentration. Initial samples use starting concentrations because no blood has yet crossed. Current delivery (arterial content times muscle flow) and use are instantaneous rates. The balance covers the previous interval, ten seconds for exercise. At onset the bed can draw on oxygen in blood already there. Recovery can replenish it. See [exercise blood flow and oxygenation](https://www.ncbi.nlm.nih.gov/books/NBK57139/).

### Dietary lipid digestion in 0.5.6

In the [fat digestion model](../app/simulation/fatDigestion.ts) a single intestinal inventory holds three forms of the meal's fat. Coarse droplets disperse, lipase acts on dispersed triglycerides, then products are delivered to the wall. The units stay in grams of the original lipid. The model omits water incorporated by hydrolysis, individual molecular species and explicit reassembly. Splitting is a change of form. Only uptake removes fat from the gut. This teaching route combines uptake, packaging and entry into the intestinal lymph pool.

The starting gallbladder store is a normalized unit. Gut protein and fat stimulate discharge. An assumed liver contribution remains even when the store is low. The illustrated flow speed, relative enzyme supply and response times are synthetic. The half-activity option halves the effective lipase at the current supply. Supply itself responds to what remains in the intestine. Bicarbonate, pH in the intestine, recirculation of bile salts and precise regional transit are outside the model.

[Follow one portion](../app/body/outletPortion.ts) uses the same opening pulse as the stomach cutaway. The leading cluster crosses at phase 0.68. Other small fragments pass during this opening, and coarser fragments circulate upstream. This illustrates [antral mixing and sieving](https://pmc.ncbi.nlm.nih.gov/articles/PMC6986382/). The bend is fitted to the reference surfaces and extends toward the first jejunal curve. Duct streams meet the contents at the [major papilla](https://www.ncbi.nlm.nih.gov/books/NBK482390/). The local replay compresses the trip into a few contractions. The apparent speed, particle sizes, pulse spacing, color mixing and cross-sectional fill are illustrative. The mass or volume rates come from the selected experiment interval. Replaying a pulse transfers no additional mass.

The [pancreas connections](../app/body/pancreasConnections.ts), [curved section](../app/body/pancreasSection.ts) and [digestive ducts](../app/body/biliary.ts) share the BodyParts3D pancreatic duct FJ1896. Its higher branch is visible in this anatomy. The last few millimetres from the lower ducts to the papilla are fitted in [the first bend](../app/body/inlet.ts). The [duct anatomy varies](https://pmc.ncbi.nlm.nih.gov/articles/PMC11591934/). This particular join, the surface lobules and the movement of the contents are illustrations. The gallbladder scales about the neck with the cube root of a constant residual plus the variable store fraction. Yellow-green shows the modeled release from this store. The teal duct highlight and the local jet use enzyme supply before the activity modifier. Neither is a fluid volume measurement. Lowering activity can still change supply later if different amounts of food remain in the intestine.

References for the route and mechanism include [NIDDK on bile ducts](https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/definition-facts), [intestinal lipid absorption](https://pmc.ncbi.nlm.nih.gov/articles/PMC2692399/) and [the roles of bile acids, lipase and colipase](https://pmc.ncbi.nlm.nih.gov/articles/PMC4513829/). Numerical parameters are illustrative.

### Later colon sample

In [the colon replay](../app/simulation/colon.ts), one fictional pulse consists of 150 mL of ileal fluid with an optional 8 g of fermentable fibre. Use the fractional distribution of solid gastric exits **during the first two hours** of the Meal experiment and add a four-hour small bowel delay. For each arrival, the fractions of water and fibre remaining after `a` contact hours are `exp(-a/9)` and `exp(-a/12)`. End contact after 20 or 8 hours. Water absorbed plus water remaining in the colon and passed to the rectum equals the fluid that has arrived so far. The fibre balance uses the quantity fermented in place of water absorbed. A gram of fibre used never denotes a gram of fatty acids produced.

This is a local teaching model. The inputs, delay, residence times and time constants are deliberate assumptions. There is no new fluid or fermentable carbohydrate in the earlier body inventory. Rates stop at the handoff to the rectum. **Whole colon** fits a path from cecum to rectum along the existing atlas surface. The slider cuts the outer surface and an inset lining. The narrow appendix remains off the route. A single illustrated sample represents the mean progress of the material that has arrived. Its size and shading respond to residual fluid and fibre. Short radial measurements on the inset surface shape the material in the pouches. The named regions, occasional squeezes and resting shape are for orientation. There is no measured regional transit, individual motility pattern or calibrated stool volume here. **Open sample** follows the same pulse through a straightened, compressed segment, with haustra giving way to a wider area of storage. See [NIDDK on lower GI anatomy](https://www.niddk.nih.gov/health-information/digestive-diseases/anatomic-problems-lower-gi-tract/about-lower-gi-tract) and [Physiology of lower gastrointestinal tract](https://pmc.ncbi.nlm.nih.gov/articles/PMC12278992/). Contents, gas size and the exposed surface area are illustrative. A realistic residence distribution, salt and fluid secretion, additional substrates, regional mixing, microbial composition, stool properties and their effects on the body are beyond the model.

For anatomy, fluid recovery, fermentation and the change of structure at the rectum see [Physiology of lower gastrointestinal tract](https://pmc.ncbi.nlm.nih.gov/articles/PMC12278992/), [Physiology of intestinal absorption and secretion](https://pmc.ncbi.nlm.nih.gov/articles/PMC4956471/) and [Anatomy of the rectum](https://www.ncbi.nlm.nih.gov/sites/books/NBK537245/). [Methods for the assessment of small bowel and colonic transit](https://pmc.ncbi.nlm.nih.gov/articles/PMC3270312/) describes how transit estimates depend on the test and marker. The two residence times here illustrate the effect of contact duration.

## Hormones

Nine hormones, the ones a person's measurements can speak to and that drive something in the model:

| Hormone | Gland, and the vein it enters | Raised by | Does in the model |
|---|---|---|---|
| Insulin | Pancreas, portal | Blood sugar, GLP-1 | Muscle stores sugar as glycogen, liver stores sugar, fat release held back |
| Glucagon | Pancreas, portal | Low sugar, protein, stress | Liver breaks down glycogen |
| GLP-1 | Small intestine, portal | Food being absorbed | More insulin, slower stomach |
| Adrenaline | Adrenals, beside the renal veins | Stress, exercise, low sugar | Faster heart, liver releases sugar, more fat released |
| Cortisol | Adrenals | Morning rhythm, stress, low sugar | Liver makes new sugar from protein |
| Thyroid hormone | Thyroid, neck veins | Personal metabolic rate | Basal oxygen use and heart rate |
| ADH | Pituitary, head veins | Concentrated or low-volume blood | Kidneys keep water |
| Aldosterone | Adrenals | Low pressure or volume, stress (renin) | Kidneys keep salt |
| Melatonin | Pineal, head veins | Night, more when asleep | Shown only, for now |

Each hormone's level is relative: 1 is resting arterial blood. Every blood compartment carries its own level, so the portal vein holds about four times the arterial insulin at rest, as in people, because the liver removes about half on first pass. Glands' resting release is solved once per new body so that arterial blood starts at its steady level. Local gut signals (gastrin, secretin, CCK), sympathetic nerves (noradrenaline), renin and angiotensin, and ANP act through their drivers directly rather than as tracked hormones.

## Personal baseline

`createBody(params)` takes a `PersonalBaseline`, parameters relative to a typical adult: insulin sensitivity, beta-cell response, metabolic rate, kidney clearance, oxygen carrying, resting heart rate (bpm) and autonomic tone (-1 vagal to +1 sympathetic). All default to typical. These are model parameters. The current experiments use synthetic values. See the [experience principles](VISION.md) for how future observations may inform a simulation.

### From a pyramid into the collecting system

In this [Human Reference Atlas section](../public/ATTRIBUTION.md#female-pelvic-and-kidney-references), the cortex lies around and between the renal pyramids. Collecting ducts converge at each tip, the papilla. Small cups (minor calyces) receive urine. They join into larger cups and the renal pelvis, which drains to the ureter. [Renal anatomy](https://www.ncbi.nlm.nih.gov/books/NBK482385/) and [kidney histology](https://vmicro.iusm.iu.edu/hs_vm/docs/lab11_2.htm) explain these relationships and their variation.

BioSim rotates all surfaces of each reference kidney together. The opening removes cortex and trims the front of the pyramids, preserving their tips and collecting system. Numbers follow the asset order. The left kidney has 11 pyramids, 10 minor and four major cups. The right has 10, 10 and three. Each papilla is paired with the closest minor cup. The shared edges between the minor and major cups and pelvis identify the next branch. Adjacent left tips 3 and 4 have the same closest cup. This is a visual route within this particular reference. It cannot establish individual duct continuity or assign a fraction of either kidney’s output to a branch.

A gold highlight converges toward the tips and moves down the wall of the collecting system using distances along the connected mesh. Width and speed rise with the square root of the combined urine rate relative to 15 mL/min, capped at one. There is a slow base motion at low rates. The proximal ureter uses distance from its upper end. This cue and the arterial pulse illustrate direction and relative activity. They do not compute pressures or transit times. The vessel ends, fine stripes and cut colors are illustrative. The separately sourced whole-body atlas shows the renal veins. If the HRA asset is unavailable, the viewer labels a simplified section and leaves out the individual pyramid picker.

### Through the glomerular filter

A capillary loop in a glomerulus separates blood from the space inside Bowman’s capsule. Pressure drives water and small solutes through the endothelial lining with its surface coat, the glomerular basement membrane and the filtration slits between podocyte feet. Red cells remain inside the vessel. The combined barrier normally retains most large plasma proteins. The filtrate is subsequently modified in the nephron. See [NIDDK on filtering and recovery](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work), [glomerular histology](https://www.ncbi.nlm.nih.gov/books/NBK554544/) and [the structure of the barrier](https://pmc.ncbi.nlm.nih.gov/articles/PMC7358502/).

**Filter wall** opens one representative capillary. An 11-second replay follows a blue stream through a pore, across a strand network and between interleaved feet. A step pauses the replay at the corresponding position. The lining, matrix and slit diaphragms are visual simplifications. Cell sizes, aperture sizes, layer thicknesses and time are independently enlarged. The illustration does not solve pressures, protein handling, solute transport or flow per opening. The vessel, nearby filtered fluid and cropped ends stand for a small region of a larger tuft.

In the [engine](../app/simulation/engine.ts), filtration in mL/min is 120 times the capacity factor, a pressure factor and a plasma volume factor. The latter two are ratios relative to 93 mmHg and 3 L, clamped to 0.2–1.3 and 0.4–1.3. Blue width scales with the square root of filtration divided by 120, capped at 1.2 times reference width. The cross-sectional area of a given stream at a fixed phase therefore changes in proportion to the combined rate within this range. The 70% capacity example uses the same geometry. An estimate of filtration alone cannot locate a damaged filter.

After 600 mL of water, at minute 24, the two runs filter about 123.7 and 86.7 mL/min. Urine production is 3.39 and 2.41 mL/min. At minute 60, filtration remains lower in the example (84.9 versus 120.5 mL/min), yet modeled urine production is briefly higher (7.78 versus 6.90 mL/min). The two water balances have progressed differently. The lower ADH signal in that run reduces the fraction recovered, enough to offset the filtration difference at this instant. The model sets recovery to filtration minus urine production. These are results of the fictional feedback rules, with no individual prediction or localized lesion.

### From gut to mixed water

Blue marks stomach and intestinal contents. The green current on gut veins represents the rate at which water from this drink is crossing the intestinal wall. It fades as uptake subsides. The absorbed reading accumulates. The large veins follow the atlas and the small collectors illustrated on the intestinal coils are shared with the meal route. Selecting a named stretch never allocates absorption to a branch. The portal route establishes orientation. The solver pools water on uptake without modelling hepatic transit of a labelled sip. See [NIDDK on intestinal absorption](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works) and [portal venous anatomy](https://www.ncbi.nlm.nih.gov/books/NBK554589/).

Red and blue vessels by the kidneys show supply and return. Gold marks urine draining toward the bladder. These are separate rates in the circulating model, with independent motion cues. The body-wide response to absorption includes a change in ADH. A difference between intake and urine volume does not locate the rest of that drink. See [NIDDK on filtration and drainage](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work).

## Across the unfolded nephron

The [nephron section](../app/body/nephron.ts) opens Bowman’s capsule, the tubule and one collecting duct. The two ends of each capillary loop return to the vascular pole. The capsule continues into the proximal tubule at the opposite pole. A blue current follows the lumen through the two limbs and distal coil. The gold lumen represents final output in a shared collecting duct. The section rearranges the coils for readability. Its relative lengths, vessel branches, cells and diameters are illustrations. The collecting duct also receives fluid from other nephrons outside the sample.

Water can leave the early tubule and the water-permeable portion of the descending limb, while the ascending limb moves salt with little water. A patch of surrounding tissue changes color from the tubule toward a nearby capillary to represent recovery. The number of exposed rings at the collecting duct and the strength of its return cue use the same ADH signal as the enlarged duct. The gold core beyond the junction widens with modeled urine production. See [histology of the nephron](https://www.ncbi.nlm.nih.gov/books/NBK554411/) and [renal water transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC9338902/).

The moving wash and illustrated return vessels explain direction. The model reports only combined filtration, recovery, urine and hormone signal. It does not assign these amounts to individual limbs, calculate the medullary gradient or resolve the distribution of water recovery between segments.

### Between kidney and bladder

The [renal arteries](https://www.ncbi.nlm.nih.gov/books/NBK459158/) carry blood to both kidneys. The [filter and tubules](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work) exchange water and solutes with the blood. In the fictional 600 mL drink at minute 24 the renal blood supply is about 1.03 L/min. The two kidneys filter 123.73 mL/min of fluid, recover 120.34 mL/min and produce 3.39 mL/min of urine. Supply includes blood cells. Filtration is a fluid rate, so the two readings describe different quantities. There is no separate left or right reading.

The renal view uses the atlas trunks and their directed centerlines. It omits duplicate arterial trunks FJ2038 and FJ2046, branches extending beyond the display surface (FJ2042, FJ2043, FJ2045, FJ2053 and FJ2054) and three branches supplying the ureters (FJ3481, FJ3581 and FJ3582). The [full atlas](../public/ATTRIBUTION.md) remains unchanged. The nearest fine arterial branches and filter cutaway are separate scales. The model does not resolve individual capillary routes.

The [two real atlas paths](../app/body/urinaryTransit.ts) use transverse sections of FJ3144 and FJ3146 to follow the bends of the ureters. The pocket expands the wall locally. A narrow band contracts behind it. Both sides illustrate the combined urine rate, with a half-cycle offset for visibility. Ride wave shows one transit in 7.6 screen seconds. The last part follows the moving bladder wall with a fitted attachment. Position on this path does not measure velocity, pressure, transit time or the volume in either tube. Peristaltic propulsion is described in [Control of urinary drainage and voiding](https://pmc.ncbi.nlm.nih.gov/articles/PMC4348679/).

The [ureter replay](../app/body/urineWave.ts) illustrates a traveling contraction behind a bolus, based on the [review of urinary drainage](https://pmc.ncbi.nlm.nih.gov/articles/pmid/24742475/) and [sections of the folded lining](https://histologylab.ctl.columbia.edu/lab12/ureter/). The current urine production of both kidneys sets an illustrative pocket size. The relative size grows with the square root of the rate up to a display ceiling of 12 mL/min. The gap narrows behind the pocket, opens around it and relaxes again. The same radii drive the inner wall, fluid boundary, cut faces and outer muscle.

The 9.2 second replay straightens and enlarges one segment. Holding contraction leaves a pocket near the entrance, with gravity, other pressure gradients, reflux and merging waves omitted. Timing, local volumes, sided flow and wall pressures are unknown. Both sides show the same example. Replaying it never changes modeled urine output or bladder contents.

### At the two ureter openings

The [bladder model](../app/body/bladder.ts) uses the same stored volume in its exterior, activity view, opened wall and outlet replay. Its [two inlets](../app/body/bladderInlets.ts) open into the base of the bladder. The lining folds diminish as storage increases. See the [anatomy of the bladder](https://www.ncbi.nlm.nih.gov/books/NBK531465/) and [wall and mucosa](https://www.ncbi.nlm.nih.gov/books/NBK540963/).

Stored millilitres set a display scale by the cube root of the fraction of 780 mL, clipped to one. This ceiling limits the drawing. The experiment keeps accumulating urine until an emptying event. The pulse and wake use an illustrative phase proportional to the square root of the combined urine rate up to 15 mL/min. Alternating the two sides separates the openings visually. The model has no side-specific rates or measurements of jet speed, and each displayed pulse adds zero extra volume. The illustrated vessels move with the wall. Their paths do not represent a scan.

### Flow at the bladder outlet

The [outlet replay](../app/simulation/voiding.ts) starts with the available volume in the current experiment. The [NIDDK overview](https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works) describes how the outlet relaxes and the wall contracts. The [pressure and flow review](https://pmc.ncbi.nlm.nih.gov/articles/PMC1477621/) explains why low flow alone cannot separate outlet resistance from a weak detrusor.

In BioSim, the flow pulse occupies 76% of an illustrative duration chosen from volume, at least nine seconds. For progress u from 0 to 1 through that pulse, the cumulative fraction is 3u² − 2u³. The flow curve is the time derivative. Both are multiplied by relative outlet area times the square root of relative drive. Deliberately pair area 0.62 and drive 1 with area 1 and drive 0.62². The two examples leave the same fraction, 0.38, for different reasons. These are invented ratios for a comparison. They are neither a patient pressure estimate nor a model of normal residuals. Muscle shading illustrates activation. The simple bell-shaped flow is prescribed.

[The section](../app/body/voiding.ts) uses the BodyParts3D prostate FJ3139 and the sampled course of the proximal urethra FJ3148. Passage width, muscle, small glands and moving bladder are illustrations, enlarged independently. Timing is local and there is no simultaneous inflow in the short replay. **Apply emptying** places the final volume change at one experiment index in both runs. The actual amount depends on each run's own starting volume. Kidney production, filtration and earlier frames stay unchanged. **Empty now** remains the complete-emptying event.

### Ovarian and uterine changes

[The cycle example](../app/simulation/ovarian.ts) is local to the paired tissue sections. It leaves the main timeline and the Human Reference Atlas specimen unchanged. Both tissues sample one clock. The diagram follows [Endotext on the normal menstrual cycle](https://www.ncbi.nlm.nih.gov/books/NBK279054/) and the [NCBI overview of ovarian and uterine changes](https://www.ncbi.nlm.nih.gov/books/NBK537132/).

The leading follicle produces estradiol as it grows. Sustained high estradiol can elicit a pituitary LH surge. In the example, follicular rupture follows the surge, then the remaining cells form the corpus luteum. Rising progesterone accompanies a secretory change in the endometrium. Without a pregnancy the corpus luteum regresses. The fall in hormonal support precedes shedding of the upper lining at the next cycle boundary. The basal layer persists.

The curves encode this sequence as timed ramps with a shared state for release, collapse, gland shape and secretion. Each hormone has a separate relative scale from 0 to 1. They are not concentrations, comparable doses or estimates of a person's hormone levels. The egg and glands are enlarged by different factors. The alternative suppresses the surge and assumes regression of this follicle without a luteal rise. Other patterns of bleeding, hormone production and timing are possible. The 28-day frame is illustrative and cannot locate a person's ovulation or predict fertility.

### Tilt, acceleration and two sensory patches

[Inertia](../app/simulation/inertia.ts) drives a separate four-second replay. The [NIDCD balance overview](https://www.nidcd.nih.gov/health/balance-disorders) and [Purves et al.](https://www.ncbi.nlm.nih.gov/books/NBK10792/) describe the weighted membrane and its sensory cells. The two selected populations have opposite preferred directions, [toward the reversal region in the utricle and away in the saccule](https://pmc.ncbi.nlm.nih.gov/articles/PMC11200673/). They are an illustrated local pair from each organ. Direction varies across real maculae.

Project gravity onto one idealized axis, subtract acceleration of the head and express the result relative to the load at rest. A held 12° tilt and a rightward acceleration of 9.81 sin(12°) m/s² give the same tangential stimulus at 0.86 s. This [ambiguity](https://pmc.ncbi.nlm.nih.gov/articles/PMC2853943/) is local. A whole head turn offers other cues. The sideways ride and elevator use two opposite smooth pulses. Speed and position integrate those pulses. At 2 s the ride is still moving but the added shear is zero.

The gel and bundle tips move together. The pivot angle is enlarged. Wave spacing along each fibre comes from integrating the relative activity since the start. Baseline, gain, display rate and pulse brightness are illustrative. This omits mechanical lag, adaptation and fusion with other sensory cues. It cannot infer an individual's balance function.

## Inside one heartbeat

The [hepatic veins](https://pmc.ncbi.nlm.nih.gov/articles/PMC6774606/) drain into the [inferior vena cava](https://www.ncbi.nlm.nih.gov/books/NBK482353/). The display follows the atlas branches from liver to atrium. The last few millimetres of each caval inlet deform with the receiving chamber to keep the atlas surfaces together. The light on both veins and the posterior atrium illustrates the [directions of entry](https://pubmed.ncbi.nlm.nih.gov/3511123/). Its phase follows the fraction of total systemic return accumulated during this beat. Local velocities, the split between the two veins and mixing inside the chamber remain unresolved. The liver reading is its mean throughput in litres per minute. The chamber reading is an instantaneous volume in millilitres.

**Inside** shares the Pulse cycle, valve motion and cut through the moving ventricles. [Filling and ejection](https://www.ncbi.nlm.nih.gov/books/NBK459327/) show the midpoint of the longest open interval for each valve. Select a structure on the right side of the heart to use the tricuspid and pulmonary valves. Chamber volumes use the sampled beat. The four bars on the exposed section use the largest chamber volume of this beat as a common maximum. The atrial phase reports its own net volume change over one percent of the cycle, with a dead band of 0.08 mL for the displayed Holding state. An atrium may be emptying while the adjacent ventricle fills. At a valve the pressure reading subtracts the downstream pressure from the upstream pressure at the active sample. The label follows the model's open flag before rounding the pressure. A small gradient can display as zero. See [OpenStax on the cardiac cycle](https://openstax.org/books/anatomy-and-physiology/pages/19-3-cardiac-cycle).

From inside the heart, the camera turns in the chamber's atlas blood space. The same sheets and pressure intervals appear from either side. The [mitral](https://pmc.ncbi.nlm.nih.gov/articles/PMC5505945/) and [tricuspid](https://pmc.ncbi.nlm.nih.gov/articles/PMC5028338/) inlets have cords that branch from papillary muscle heads and follow moving leaflet insertions. The two outlets have pockets without those cords. The arrangement illustrates the mechanism. The branching, surface finish, small adjustments of the wall at the hinge and short continuations of the outlet vessels are artistic reconstructions. The whole blood volume is treated as optically clear here so the tissue and the arriving stream remain visible. The near-wall view does not estimate local stress, diagnose leakage or reproduce a camera image.

The [moving blood section](../app/pulse/chamberContents.ts) uses the four interior casts deformed with the surrounding muscle. A turn beneath each inlet and a separate outward current illustrate [filling and ejection patterns](https://pmc.ncbi.nlm.nih.gov/articles/PMC7487367/) and [vortices around the mitral valve](https://pmc.ncbi.nlm.nih.gov/articles/PMC11904890/). The valve phase moves the streaks and the opening controls their visibility. The textures have no velocity scale.

The right chambers and their two valves take the model’s mixed venous saturation. The left pair use systemic arterial saturation. A stylized range from dark wine red to scarlet emphasizes the [effect of oxygenation on blood colour](https://pmc.ncbi.nlm.nih.gov/articles/PMC7760138/). It omits scattering, lighting calibration and concentration effects. In particular a lower hemoglobin concentration can reduce oxygen per litre of blood even if both samples look similar. Select a chamber to read the two quantities separately. Standalone Pulse has a fixed pair of colours.

The beat is slowed so that several valve movements can be inspected at a single exercise time. Body and Pulse use the same surfaces and a fitted moving section. Leaflet shapes, cords, ridges, wall deformation and streams illustrate the selected state. These images cannot establish a person's valve geometry, leakage or local blood velocity.

## Where the pump output goes

In **Liver → Activity**, follow blood in, blood out or bile. The [portal system](https://pmc.ncbi.nlm.nih.gov/articles/PMC4062237/) brings blood from the bowel and other abdominal organs. Liver venous blood joins the [inferior vena cava](https://www.ncbi.nlm.nih.gov/books/NBK482353/). In this simplified model all gut flow goes through the portal pool. At each sample the liver outflow is the gut contribution plus the hepatic arterial contribution in L/min. Both the displayed sum and [transport](../app/simulation/transport.ts) use the existing organ flows. The venous amount is already included in systemic return. It is neither another demand on the pump nor the total passing through the vena cava.

The [colored vessel walls](../app/body/liverConnections.ts) use each part’s own directed centerline. Untraced branches have no traveling blood highlight. Meal sugar colors the modeled gut route, leaving the splenic vein distinct. Bile uses a short illustrated highlight toward the bowel on the common duct and responds to release from storage. No branch velocities, regional extraction, independent splenic flow or bile volume are inferred.

Choose **Exercise → Blood split** or open **Vessels → Activity** during any experiment. The model divides left heart output between the coronary vessels, brain, kidneys, gut, hepatic artery and a combined group of muscles, skin, fat and other tissues. The six amounts in L/min sum to pump output at each step. Each bar divides a region’s rate by the current total. The white mark divides the corresponding reference rate by the reference total. A smaller percentage can accompany a larger rate. Percentages on the map are rounded.

The [lung loop and the body circuit](https://www.ncbi.nlm.nih.gov/books/NBK607442/) each receive the same total in this model. Adding lung flow to the regional flows would count the output twice. The [liver has two inflows](https://pmc.ncbi.nlm.nih.gov/articles/PMC3012579/). Here the gut bed returns through the portal vein, which is added to direct hepatic artery flow only when calculating liver inflow. The model omits other portal sources and individual branch transit measurements. Moving bands indicate direction on atlas vessels with a connected source path. The representative point at the thigh refers to the combined peripheral circulation. No local muscle reading is inferred from that amount.

### Exercise on the whole body

Compare the same body at rest, eight minutes into the effort and 30 seconds after stopping. The limb color uses the **absolute combined skeletal muscle flow** in litres per minute, with a common nonlinear scale across runs. The reading and the percentage answer different questions. Both the total output and the share reaching muscle change. At 60% effort the example moves from roughly 0.96 to 7.68 L/min and back through 4.69 L/min in early recovery. The oxygen use reading drops more quickly in this model.

The illustration draws on [exercise and red cell flux](https://pmc.ncbi.nlm.nih.gov/articles/PMC7867635/) and [oxygen transport between capillaries and muscle](https://pmc.ncbi.nlm.nih.gov/articles/PMC10165549/). Vessels show the route. The color within the surface follows fascicle shading and depth to make the muscle form visible. No local flow, temperature or motor unit activity is inferred for an individual muscle. The selected muscle keeps its atlas color. The example walking recordings below come from separate observations.

### Oxygen crossing into a fibre

From a selected muscle, **See oxygen** opens a representative tissue. The source selection is for the return trip. Flow and the two oxygen samples refer to the combined muscle circulation. The model uses the current inlet and outlet contents in mL/L. The blue pairs divide the inlet into the load remaining in blood and the amount released. Smaller pairs at the end of either portion keep fractions visible. For example, at 60% effort and minute 8, a litre arrives with about 193 mL and leaves with about 78 mL. At minute 20.5 the corresponding values are about 196 and 186. Rounding the pair counts first would hide that small transfer. The separate oxygen-use reading comes from the muscle model.

**At capillary** opens the sheath temporarily. The slider follows a slowed passage at the central fold. The moving cell leaves released oxygen behind. The average direction follows the [pathway between capillary and mitochondria](https://pmc.ncbi.nlm.nih.gov/articles/PMC10165549/). The paths illustrate diffusion across the wall and into the fibre. Distance, speed, spacing, contraction count and icons per cell are illustrative. Local transit time, pressure gradients, myoglobin and differences between fibre types are unresolved.

The pale wrapping follows [the relation between transverse tubes and calcium stores](https://pmc.ncbi.nlm.nih.gov/articles/PMC3156648/). The exposed folds indicate the oxygen-consuming destination. Real human muscle contains a [more extensive and varied mitochondrial network](https://pmc.ncbi.nlm.nih.gov/articles/PMC6513570/). The cutouts and enlargements make the individual sites selectable. **Contraction** and **Mitochondrion** open separate slow demonstrations.

## Walking and muscle activity

**Walk** illustrates a stride during the exercise experiment. The short slider runs from right heel contact to the next right heel contact. The lower experiment timeline covers 40 minutes. Step timing comes from the selected reference speed. The effort control drives the existing workload and oxygen calculations. The replay stops at rest. Blood flow, muscle oxygen use and heart rate continue to follow the whole-body experiment.

We use [Moreira et al. 2021](https://www.nature.com/articles/s41597-021-00881-3) and their [open walking data](https://doi.org/10.6084/m9.figshare.13169240.v1). At 2, 3 and 4 km/h, 13 contributors had usable trials at all three speeds. The reducer takes medians within each contributor, then across contributors at each phase. The 244, 242 and 234 right-leg strides yield reference durations of 2.115, 1.410 and 1.070 seconds. Curves are sampled every 1% of a stride. Angles and muscle signals have a short centered average across 11 of the original 1001 samples. The first and last point share a boundary at heel strike. We use the first vertical force sample below 20 N after midstride for an illustrative toe-off marker.

The four traces follow surface electromyography envelopes for vastus lateralis, lateral gastrocnemius, tibialis anterior and biceps femoris. The last is shown on the long head. Brightness and line height use each channel’s own maximum across all three speeds. Compare the timing of two muscles, or compare the same muscle across speeds. Signal amplitude alone cannot establish force or regional oxygen consumption. The left side repeats the right half a stride later. See [gait phases](https://now.aapmr.org/biomechanics-normal-gait/).

The skeleton uses reference hip, knee and ankle flexion curves with foot roll and ground contact constraints. During stance the contact point follows a moving belt. The knee and hip are solved to reach the foot with fixed segment lengths. Arm swing, trunk motion, the kneecap, toe bending, muscle shape and shading are illustrative. The accent under the foot follows aggregate vertical loading. It cannot locate pressure within a foot. The atlas gives one anatomy, distinct from the recorded group.

## Calf venous return

In Walk, **Veins** follows the return path from the right calf. The small branches and single sinus inside the lateral gastrocnemius are illustrative. They drain into the atlas [popliteal vein behind the knee](https://pmc.ncbi.nlm.nih.gov/articles/PMC3036282/). Follow the femoral vein into the external and common iliac veins, then the inferior vena cava up to the right atrium. The label Chest includes the abdominal segment of that last route. Moving light indicates direction along this pathway. One band has no assigned transit time, blood volume or speed.

The **Calf view** follows the shin. Enter the transverse slice for an enlarged view of the lumen, wall and nearby muscle. [A treadmill study of 12 legs in nine volunteers](https://pmc.ncbi.nlm.nih.gov/articles/PMC12433825/) found a much larger sinus when standing, a nearly collapsed passage in early stance, brief opening as the heel rose, then collapse with little filling in swing. The view illustrates that sequence in one passage. This is separate from the walking data. We align the two by gait phase. There is no pressure or area measurement for this atlas. The display widens the brief opening and scales red cells separately. The local illustration has no effect on exercise demand or total flow.

## Venous velocity recordings

In **Walk → Veins → Valve**, two fictional pulsed Doppler examples describe the right popliteal vein in a standing test. Up the vein is positive. Both include the same calf compression ending at 0.80 s, then a brief reversal in A and a longer one in B. [Venous reflux imaging](https://pmc.ncbi.nlm.nih.gov/articles/PMC5220199/) describes a small reversal that can follow release. [Valve observations in volunteers](https://pubmed.ncbi.nlm.nih.gov/14603200/) inform the shape and movement of the pockets and leaflets. The curves and leaflet positions are authored examples. There is no clinical classification.

Each series supplies local velocity in cm/s. Linear interpolation locates zero crossings. The display accumulates only the time below zero after release, reaching 0.20 s and 1.30 s in these examples. The signed integral drives the displacement of enlarged cells on a repeating path. Point velocity alone cannot give us volume flow, the dimensions of a valve opening or the trajectories of individual cells. We illustrate those tips meeting after reversal. The two recordings are separate from the walking stride and the body clock. The interrupted example has no data after release. Its local animation and duration are withheld over that interval.

## Sweat production and cooling

Skin and core warming contribute to thermoregulatory sweating. A schematic path follows input from the back through spinal and brainstem relays to the preoptic region, and a descending response via a sympathetic ganglion to skin. [Human sweating mechanisms](https://pmc.ncbi.nlm.nih.gov/articles/PMC2866164/) and [the central pathways](https://journals.physiology.org/doi/full/10.1152/ajpregu.00321.2020) inform the order. Animal research informs parts of this account. The spinal cord, relay sites, nerve paths, sample coil sizes and timing are illustrative. The upper back surface, vertebrae, brainstem and hypothalamus are reference anatomy. Core temperature and sweat output refer to the whole model.

The [existing output law](../app/simulation/thermal.ts) adds 0.30 mL/min at baseline, 12 times the effort fraction, 0.40 mL/min per °C of air temperature above 25 and 3 mL/min per °C of core temperature above 37. The air setting stands in for surface warmth. Skin temperature and neural activity are unknown. The first frame precedes the response. Each step sets secretion before cooling updates core temperature. The display attributes the remaining secretion to core feedback at that earlier instant.

Only the evaporated share provides modeled cooling. Multiply the evaporated mL/min by 2,426 J/mL and divide by 60. The remainder runs off. For [36 °C at minute 48](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=heat-path~body), changing the evaporated share from 75% to 25% raises output from 5.19 to 5.64 mL/min but drops cooling from 157 to 57 W. Both shares are assumed. No heat safety or individual response can be inferred.

### Sweat on the reference skin

A tap on the entered skin records a location on the reference surface. Region names are approximate. In Heat a tap on exposed skin can also start from the whole body. **Activity** reveals the underlying atlas vessels. Color encodes change in whole-skin perfusion relative to rest. The body and [the forearm](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=surface~230,1013,23) share the same sweat and evaporation inputs.

The skin asset has separate outer and inner surfaces. The simulation samples the outer connected mesh by triangle area. In close-up, each drop starts on the surface, grows and either shrinks into an illustrative vapor cue or follows gravity projected along the nearby surface. The body-scale view uses shorter approximate paths. Sites, drop counts, time, scale and the colored patch are illustrative. There is no measured gland map or local temperature.

### The secretory coil

[How sweat forms](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=sweat-coil~sweat!!coil) expands one cell in a curved section of an eccrine gland. [The secretory mechanism](https://pmc.ncbi.nlm.nih.gov/articles/PMC6773238/) and [the cell types](https://pmc.ncbi.nlm.nih.gov/articles/PMC5508982/) guide the illustration. A nerve releases acetylcholine. Activation of receptors on the outer face of a clear cell raises calcium inside. Chloride moves toward the cavity. Sodium can move between neighboring cells and water follows by osmosis.

The seven local steps separate events that can overlap. The replay omits ion recycling and many steps in receptor signaling. It enlarges channels, packets and ions by different factors. Color identifies the components, including the contribution of one burst of water. **Hold response** suppresses the illustrated gland cell response while the nerve still sends the same message. Existing sweat keeps moving. The experiment sets background flow and stays at its current instant. This local comparison has no effect on total sweating, sodium or body temperature.

### The sweat duct and a regional collection

[Follow fluid through a duct](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=sweat-duct~sweat!!passage). In the two-layered lining, sodium enters via ENaC and sodium pumps on the tissue side support its recovery. Chloride can cross via CFTR. The duct returns salt more readily than water. The scene simplifies the [cell pathways in figure 2d](https://pmc.ncbi.nlm.nih.gov/articles/PMC6773238/) and the [two layers of cells](https://www.cysticfibrosisjournal.com/article/S1569-1993(22)00035-2/fulltext). Color and enlarged markers follow one volume of sweat. The time slider compares stages of transit. It supplies no measured velocity, channel count or diagnosis.

Two fictional patches each cover 25 cm² of forearm for 15 minutes. A collects 0.10 mL at 25 mmol/L sodium and 20 mmol/L chloride. B collects 0.25 mL at 50 and 45 mmol/L. Each value is supplied separately. No curve predicts one from another. The illustration assumes no water or collection losses and starting concentrations of 140 mmol/L sodium and 120 mmol/L chloride.

For each solute, mL times mmol/L gives µmol. The recovered amount is the drop in concentration times patch volume. In A the duct returns 11.50 µmol of sodium, about 82% of the inlet amount. In B it returns 22.50 µmol, about 64%. A larger amount can be a smaller fraction of what entered. When B lacks sodium, only chloride is calculated and tracked. Regional sweat composition [varies by site and collection method](https://pmc.ncbi.nlm.nih.gov/articles/PMC7399373/). A forearm patch cannot simply replace the whole-skin concentration in the heat model.

## The air and blood barrier

The airway example represents one expanding region. Divide the airway into short lengths, add the relative resistances weighted by inverse diameter to the fourth power and multiply a reference 0.12 seconds by their sum with unit total length. Solve the first-order filling response over a repeating breath using the same pressure pattern for the reference and restricted cases. The reported percentage compares their changes in volume over a breath. The visual expansion is exaggerated. Distance and elapsed time between small branches are condensed.

The [illustrated fork](../app/body/respiratoryFork.ts) carries the wall of a narrowed small airway into two different groups of air sacs. The cutaway and the axial view share the same geometry. A daughter expands with the same regional filling curve as its neighbor. Blue and amber cues change direction together. They show the direction of net flow through the opening. Neither their number nor their speed measures a flow split. The sketch compresses the [successive generations of branches in a human acinus](https://pmc.ncbi.nlm.nih.gov/articles/PMC462968/). Upper and lower distinguish the two examples on the screen, without identifying a lobe or an anatomical branch. Both lead to the same enlarged example.

In the enlarged duct, 48 adjoining openings cover a sample cylindrical segment. An open axial view includes two downstream branches. See [the role of alveolar entrance rings](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1142221/full) and [a reconstruction of human acinar branching](https://pmc.ncbi.nlm.nih.gov/articles/PMC462968/). The geometry is procedural. The three patches of each opening (entrance, lining, exterior) share one selectable identity. A rim view faces that specific opening on the same expanding mesh. Pocket numbers identify display geometry. A changing tint and a translucent wash represent the direction of air movement, with blue for entry and amber for exit. The red pattern on the lining and the passing cell texture illustrate a [pulmonary capillary network](https://pmc.ncbi.nlm.nih.gov/articles/PMC8384476/). The enlarged wall is representative. Selecting a pocket changes neither blood transport nor gas exchange. The cues show the changing direction of net movement in one region. They cannot resolve air speed or mixing in an individual pocket.

The visible section runs through two air spaces and a capillary in the wall between them. Look for the wet surface, epithelial lining, narrow interstitial layer and endothelium on the blood side. The arrangement is based on [the structure of the gas exchanger](https://pmc.ncbi.nlm.nih.gov/articles/PMC5026132/). The vessel, cell spacing, layer thicknesses and molecules are enlarged independently. [Red cells can deform during microvascular passage](https://pubmed.ncbi.nlm.nih.gov/8846271/). Here a bend is drawn from the available space. The shape gives no information about a person's cell mechanics.

The motion illustrates net uptake and clearance for both lungs. Pair and triplet counts are compressed for legibility. Bound pairs on red cells follow mixed venous and arterial blood oxygen content with a smooth transition. One breath replays one illustrated transit so the same phase can be revisited. The selectable [red cells](../app/body/oxygenCarrier.ts) carry moving samples. The endpoints come from the model’s mixed venous and arterial blood. Each moving reading uses [the same smooth transition](../app/body/micro.ts) as the color and pair count. One pair symbol corresponds to about 50 mL of oxygen per litre of blood. An extra pair reaches the selected sample at the point where the rounded symbol count increases. The small bar compares oxygen content with the binding capacity, capped at a full bar. For why oxygen per litre and percentage saturation differ, see [Collins and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC4666443/).

Following slows the passage and holds at the outlet. One displayed passage covers the stretched central portion of the vessel, excluding the ends where cells fade in and out. Leaving the camera on a cell and selecting a different structure keeps the current cell as the camera reference. There is no measured transit time, local gradient calculation or individual molecule tracking. When entered through a small airway, expansion and direction of air movement follow the local filling example. The blood readouts still cover the original experiment. A local restriction alone cannot establish total gas exchange.

## Crossing the intestinal lining

The five-step replay opens when the corresponding uptake rate is positive. Glucose uses `absorption`, amino acids use `proteinUptake`, long-chain fat uses `fatUptake` and water uses `waterUptake`. Values are totals across the intestine. A single cell, ring or cluster cannot be read as a measured quantity. The experiment stays at the chosen minute. The replay makes no change to the balances.

The illustrative blood route crosses an absorptive cell, traverses tissue fluid and joins a capillary draining toward the portal vein. Water can also move between cells. In the fat example, digestion products are assembled into a chylomicron before entering the central lymphatic vessel. The shapes condense many molecular steps and the intervals have no physiological time scale. See [OpenStax on absorption](https://openstax.org/books/anatomy-and-physiology/pages/23-7-chemical-digestion-and-absorption-a-closer-look), [intestinal lymphatics](https://pmc.ncbi.nlm.nih.gov/articles/PMC7000543/) and [the brush border](https://histologyguide.com/EM-view/EM-303-microvilli/02-photo-1.html).

## Cerebral arteries and oxygen supply

Brain delivery in mL of oxygen per minute equals the flow through the simulated brain bed in L/min multiplied by arterial oxygen content in mL/L. The display uses the unrounded values. This calculation describes [delivery](https://pmc.ncbi.nlm.nih.gov/articles/PMC2542895/). It cannot resolve demand in a particular fold or how much oxygen leaves a single capillary.

In the brain view, **Activity** reveals 146 BodyParts3D arterial meshes in 18 groups. FJ1672 represents the basilar trunk. FJ1844 overlaps this trunk and is omitted from the local view. Use [the supply anatomy](https://www.ncbi.nlm.nih.gov/books/NBK11042/) to interpret the paired carotid and vertebral systems. The rendering uses heartbeat phase, a small exaggerated radial change and an illustrative delay away from the base. Pulse brightness is scaled by whole-brain delivery relative to a display value of 160 mL/min and capped at 1.5. The display value has no diagnostic meaning. The arterial circle does not resolve individual pressure differences or flow direction through a connecting vessel.

### Exchange with brain tissue

**Brain → Activity → Capillary** shows a sample downstream of an artery in the reference brain. It illustrates the [endothelial barrier, pericytes, basement membrane and glial endfeet](https://pmc.ncbi.nlm.nih.gov/articles/PMC6335099/) and [GLUT1 transport across opposing cell membranes](https://pmc.ncbi.nlm.nih.gov/articles/PMC7462931/). The lining seals at a junction. The two purple carriers are a magnified explanation of facilitated diffusion. The simulation uses its existing two-compartment exchange law. It does not calculate the kinetics of a particular transporter or resolve a person's barrier integrity.

- Net glucose entry is inward minus outward exchange from brain blood to brain tissue over the preceding frame, converted from grams to mg/min. The gold ring follows the sign of that transfer. An absent interval displays no crossing. Meal sugar here is the marked glucose still present in the whole brain tissue pool, in mg. It is neither an entry rate nor a measure of glucose already used.
- The replay speed of a single-file red cell passage varies with whole-brain flow. Blue pairs indicate arterial and brain blood oxygen concentrations, with emphasis on the change as blood passes tissue. Red cells stay inside the vessel. The local path, scale of the markers and deformation are illustrations. The quantities apply to the entire brain bed. Whole-brain oxygen use is supplied by the metabolic model. An instantaneous delivery value minus use need not equal outflow during a change of blood oxygen stores.

## Known gaps

- A simulated 24-hour day takes tens of seconds to compute; day replay needs it to be a few seconds.
- Melatonin, thyroid hormone and aldosterone change little within a typical day; they matter once sleep, a blood panel or fluid data feed them.
- No ketones, lactate, acid-base or electrolytes beyond sodium. Muscle glycogen fills after meals and is burned in exercise; it is not released to blood.

## Checks

```sh
npm run check          # types
npm run test:physiology
npm run test:anatomy   # includes the hormone view gates: rest quiet, meal loud
npm run test:browser
```
