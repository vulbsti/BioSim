# BioSim rethink: critique and concept

Nov 19, 2026 · @utkarsh

**Updated 19 November after your feedback:** sections 11 and 12 follow your replies. Section 12 is the current proposal (two engines, a body state document, a small visual language) and replaces sections 4 to 7.

## 1. The short answer

You are right, and the cause is one decision, not many small ones: BioSim is built as a **simulator of a typical body**, and a person does not need one. A person holds a blood test or a watch export and has questions about it. The app cannot take that data in, so it has nothing to say about them.

Everything else follows from that.

1. **No use.** The only thing you can do is feed a meal, water or exercise to an average adult and watch. Nothing on the `simulate` branch accepts a measurement. The About box still says "Next, the body will start from your own measurements".
2. **No function you can see.** At rest and 45 minutes after a meal, the default screen looks the same. The change only appears if you already know to pick "Colour by: Sugar" and zoom to the belly.
3. **No credible model.** The engine is about 60 hand-picked constants with no source. It balances its own books exactly, which proves arithmetic, not physiology. Its hormones are in made-up units ("2.9× rest") that cannot be compared with a lab value.
4. **Realism spent in the wrong place.** A 100 MB atlas, heart valve phases and true-size molecules are detailed. The parts that carry meaning (the pancreas answers, the muscles take sugar in) are flat yellow paint.
5. **A process that rewards exhibits.** Each round added a thing to look at (heart, vessel dive, brain, nerves, knee reflex) and checked it against tests written by the same round. Since the October reset, the one useful step (your data in) was deferred, and three exhibits with no input were built.

The proposal in this doc: stop trying to simulate a body. Build a tool that **explains a person's measurements on a body**: where each number lives, what feeds it, what it affects, and what is only a guess. Animation becomes a way to explain a link, not the product.

## 2. What I saw using it

I ran `simulate` (commit 0c1bfe4) in a headless browser without a GPU, the same condition as your laptop, and used it as a newcomer would. It loaded in about 8 seconds. Screenshots are in project files under `biosim/rethink-2026-11-19/`.

| What I did | What happened | Screenshot |
| --- | --- | --- |
| Opened the app | A typical adult body with 47 buttons, inputs and menus around it. The budget in the vision is 10. Nothing asks who I am or what I want to know. | 1-at-rest |
| Clicked "After a meal" and let it play for 45 simulated minutes | The body looks the same as at rest. Only a number in the top bar and three small labels changed. | 2-45-min-after-meal-default-view |
| Found "Colour by: Sugar" and zoomed to the belly | Gut turns yellow, muscles turn purple. Labels read "Arterial 1.47× · Portal 2.18×" and "takes up 0.298 g/min", and overlap the top bar. | 3-meal-sugar-lens |
| Switched to "Colour by: Hormones" | Every muscle in the body turns one flat bright yellow. A panel lists nine hormones as "2.9× rest". | 4-meal-hormones-lens |
| Opened the chart | Blood sugar climbs to about 135 and stays flat for over an hour. It is still 123 two hours in. A healthy curve peaks and comes back. | 5-meal-chart-2h |
| Clicked "Exercise & recovery" | The 20 minutes of exercise pass in 10 real seconds at the default speed. By the time I looked, the heart was back at 72. |  |
| Set exercise to "hard" and skipped two hours | Heart rate 197 for two hours with no tiring. Blood oxygen drops to 94%, which does not happen in a healthy person. |  |
| Ate 300 g of carbohydrate | Blood sugar sits between 139 and 150 for five hours. |  |
| Searched "liver" | Eleven results such as "left duct of caudate lobe of liver". Picking one hides the body and fills the screen with an orange shape. | 6-search-liver |
| Clicked the pancreas | The card describes glands in general and shows "Insulin vs resting 1.0×". |  |
| Double-clicked four large vessels to "look inside the blood" | Nothing opened. |  |
| Opened the brain | A good-looking brain with 17 jobs to click. It is not linked to anything else in the app. | 7-brain |

The heart readout in the corner cycles through "Isovolumic contraction · LV 124 mL". That one label sums up the screen: accurate, and of no use to the person it is meant for.

What works: the vessel view (8-vessels) is clear and handsome, the organ cards are written in plain words, and the look-back slider on the chart is a good idea.

## 3. The critique

### Utility: there is no question it answers

"See what is happening inside" is a spectacle, not a use. A person with a result in hand asks four things: what does this number mean, is it fine, what is it connected to, and what would change it. The app answers none of them, because it knows nothing about the person. What it does show, a generic meal moving through a generic body, a three-minute video does better.

### Function: the picture does not carry the story

The meal story exists in the engine but not on the screen. To follow it you must pick the right one of 8 colour modes, the right one of 7 view modes and the right zoom, then read labels in engineering units. The organs that matter are small and hidden behind 1,000 detailed parts that do not matter. Scenarios also run at a speed where the event is over before you look.

### The body model: plausible-looking, not credible

I read the engine (`engine.ts`, `endocrine.ts`, `transport.ts`, about 1,400 lines).

- **Invented constants.** Liver sugar release is `0.12 × glucagon × clamp((120 − g) / 30, 0, 4)`. There are about 60 numbers like this and none cites a paper or a dataset. The IEEE-blocked Dalla Man constants were never replaced with another published model; they were replaced with guesses.
- **The wrong thing is tested.** The tests prove that water, carbohydrate, fat and protein balance to the last decimal. A model can conserve mass perfectly and still be wrong about every rate. The model notes say so themselves: "Numerical tests are not biological validation."
- **Units that meet no measurement.** Hormones are "× rest". A lab reports insulin in µU/mL. There is no bridge, so a real insulin value could never be shown.
- **It cannot be made personal.** The engine has seven personal dials, and the app always starts the body with none of them set. Fasting sugar sits near 90 whatever the dials say, which is why the diabetic replays on the unmerged branch are 34 to 79 mg/dL off. The people with the most reason to use this are the ones it cannot represent.
- **Shapes are off even for a healthy adult.** A plateau instead of a peak after a meal, no fatigue, falling blood oxygen in exercise (section 2).
- **Dead parts.** Fatigue, oxygen debt, spinal fluid and lymph rate are computed every step and affect nothing.
- **A warning on the one good-looking number.** The data branch reports healthy replays within 11 to 20 mg/dL on average. A healthy person's sugar only varies by about that much across a day, so a flat line may score the same. This is my suspicion, not something I tested, and it is the first check I would run.

### Coherence: exhibits, not a system

The heart has a four-chamber solver with valve timing. The brain is an atlas with no inputs. The nerves and knee reflex answer no measured question. The vessel dive shows molecules at true size and cannot show a hormone. Each is a separate museum piece with its own level of detail, and none of them needs the others.

### Why it keeps drifting

1. **The October vision was a feature list.** Ten build steps, each "add X". It had no user question at its centre, so any step could be swapped for a more fun one. On 29 October data import was deferred, and the brain, nerves and knee reflex went ahead.
2. **Its own gate was not applied.** Gate B1 says a feature must use a measured input or it does not ship. The brain view, the nerves and the vessel dive all fail it and are on the main branch.
3. **The builder writes the test.** Every round checked itself: first "pixels changed", then "a vision model agrees with my storyboard". Nobody ever checked whether a person came away knowing something.
4. **The vision assumed simulation could explain a real day.** "Short sleep, so cortisol, so higher morning sugar, in you" is a population tendency. Drawing it as a fact about one person's night is invention. A forward simulation with guessed constants cannot be the source of truth about anyone.

## 4. The concept

**One sentence:** you bring what has been measured about you, and the body shows you where each number lives, what feeds it, what it affects, and how sure anyone can be.

**Who it is for:** a curious person without medical training who has at least one of: a blood test, a watch or band, a glucose sensor. The blood test comes first, because almost everyone has one and almost no one can read it.

### The organising idea: the body as a map of evidence

The body on screen is a map, like a city map. Your measurements are pins on it. The value of the product is the **links between pins**: this number is high, here are the organs involved, here is what usually pushes it up, here is what it pushes in turn, and here is which of those your other numbers support.

Three layers, always in this order of importance:

1. **Where.** About 25 organs and the main vessels, each one something a measurement can speak about. Not 1,000 parts.
2. **Why.** Links drawn on the body between organs, each with one plain sentence and a direction. Select anything and its causes and effects light up.
3. **When.** A timeline, only if you brought data that has time in it (a sensor, a band, or two blood tests a year apart).

### Three kinds of truth, always visible

This is what makes it honest, and what the current app lacks completely.

| Kind | Meaning | How it looks |
| --- | --- | --- |
| **Measured** | A number you brought. It is never overridden. | Solid, with its value and the typical range |
| **Estimated** | Worked out from your numbers by a published formula, with a range. | Dashed, labelled "estimated from …" |
| **Typical** | Textbook knowledge about how bodies work. Not about you. | Grey, labelled "how this usually works" |

### What it is not

- Not a simulator of your whole body. Nothing on screen claims to know what your liver did at 03:00.
- Not a diagnosis. It says "these often go together" and "this would be worth measuring", never "you have".
- Not an anatomy atlas. Anatomical detail appears only where a measurement or a link needs it.

## 5. Core journeys

Four journeys. If a feature serves none of them, it is not built.

### Journey 1: "What does my blood test say about my insides?"

1. Meera types or pastes 12 numbers from her report, or picks a sample person to try it.
2. The body appears with a pin on each organ a number speaks about. Liver: ALT. Pancreas and muscle: fasting sugar, HbA1c, insulin. Kidneys: creatinine. Thyroid: TSH. Blood: haemoglobin, ferritin. Vessels: the fats.
3. Each pin shows her value on a small bar against the typical range. Three are outside it and stand out. The rest are quiet.
4. She sees at once which organs have no data at all, drawn faint, with "nothing measured here".

She leaves knowing: which parts of me these numbers are about, and which ones are worth a second look.

### Journey 2: "Why is this one high, and what does it touch?"

1. She clicks her triglycerides, which are high.
2. Lines appear on the body. Upstream: the liver makes them, insulin resistance in muscle and fat pushes the liver to make more, a recent meal or alcohol raises them. Downstream: vessel walls, and the pancreas at very high levels.
3. Each upstream cause is marked against her own data. "Insulin resistance: supported, your fasting insulin is high for your sugar (estimated)." "Recent meal: cannot tell, was this a fasting sample?" "Thyroid: not supported, your TSH is typical."
4. A line at the bottom: "What would settle it: a fasting repeat, and waist measurement."

She leaves knowing: a short list of likely reasons, which ones her own numbers back, and what to ask next.

### Journey 3: "Show me how that works"

1. On the insulin resistance link she presses "Watch it happen".
2. A 30-second story plays on the body: a meal, sugar into the portal vein, the pancreas answers, muscles take sugar in. It plays twice side by side, a typical body and "with your estimated response", where the muscles take it in more slowly and the pancreas works harder.
3. The story is labelled as an illustration scaled by her estimate, not a recording of her.

She leaves knowing: the mechanism behind the link, in pictures. This is where the meal animation and blood flow already built are reused.

### Journey 4: "What changed?" (when there is time in the data)

1. With two blood tests, pins show an arrow: better, worse, same.
2. With a sensor or band, a day strip sits under the body. Scrubbing it moves the measured values on their pins. Meals and workouts found in the data are marked.
3. Hidden states are filled in by a model only where that model has earned it (section 7). Otherwise the data is shown alone.

She leaves knowing: what moved, and what moved with it.

## 6. The main screen

One screen, three regions, at most ten controls.

```
+----------------------------------------------------------------------------+
|  BioSim     [ Meera, 41  v ]  sample person or your data        [ + Add data ]|
+------------------+--------------------------------+------------------------+
| YOUR NUMBERS     |                                | TRIGLYCERIDES          |
|                  |          the body              | 210 mg/dL   measured   |
| Sugar & insulin  |                                | typical: under 150     |
|  HbA1c    5.9  ! |     pins on ~25 organs         |                        |
|  Insulin  18   ! |                                | COMES FROM             |
| Fats             |     links drawn between        |  Liver output          |
|  Trigs    210  ! |     organs for whatever        |  Insulin resistance    |
|  HDL      41     |     is selected                |    supported (est.)    |
| Liver            |                                |  Recent meal           |
|  ALT      38     |     faint organs =             |    cannot tell         |
| Kidneys          |     nothing measured           | AFFECTS                |
|  Creat.   0.8    |                                |  Vessel walls          |
| Thyroid          |                                |                        |
|  TSH      2.1    |                                | WOULD SETTLE IT        |
| Not measured     |                                |  Fasting repeat        |
|  Sleep, heart... |                                | [ Watch it happen ]    |
+------------------+--------------------------------+------------------------+
|  day strip: appears only when the data has time in it                       |
+----------------------------------------------------------------------------+
```

- **Left: your numbers**, grouped by body system in plain words, each with a small range bar. This list is the way in. Clicking a row and clicking its pin on the body do the same thing.
- **Centre: the body.** Organ-level, calm, mostly still. It moves only when a story plays. Colour means one thing everywhere: how this compares with typical, in a neutral scale, not red and green alarms.
- **Right: the explanation.** One selected thing at a time. Value and kind of truth, where it comes from, what it affects, what would settle open questions, and the story button.
- **Bottom: the day strip**, only with time data.

First visit: there is no empty typical adult. The app opens on a sample person from the published data, with a clear "this is a sample" label and one button to add your own.

Gone from the screen: colour-mode menu, view modes, cut-through, camera presets, speed menu, free meal and exercise sliders, floating engineering labels, heart phase readout, part search across 1,000 names.

## 7. What the model must compute

The credible model here is not a simulation. It is a **body knowledge graph** plus a few small, published calculations. Every piece can be traced to a source, which the current engine cannot offer for a single constant.

### 7.1 The graph (the core)

- **Things** (about 60 to start): what can be measured (HbA1c, fasting sugar, insulin, triglycerides, HDL, LDL, ALT, creatinine, TSH, haemoglobin, ferritin, CRP, resting heart rate, HRV, blood pressure, sleep, steps, weight, waist) and what cannot be measured directly (insulin sensitivity, pancreas output, liver fat, kidney filtering, thyroid output, inflammation, oxygen carrying, fitness).
- **Each thing has:** the organ it lives in, a plain description, units, a typical range by age and sex, and a source.
- **Links** between things: direction, sign (raises or lowers), how fast it acts (minutes, days, months), how strong the evidence is, one plain sentence, and a citation.

This is a data file, not code. It can be reviewed line by line by someone who knows medicine, which is the only review that counts.

### 7.2 Estimates (published formulas only)

Each takes measured numbers and returns a value, a range, and the list of inputs it used.

| Estimate | From | Formula family |
| --- | --- | --- |
| Insulin resistance and pancreas output | Fasting sugar and insulin | HOMA2 |
| Average sugar | HbA1c | ADAG |
| Kidney filtering | Creatinine, age, sex | CKD-EPI 2021 |
| Insulin resistance without an insulin test | Triglycerides and fasting sugar | TyG index |
| Liver scarring risk | Age, AST, ALT, platelets | FIB-4 |
| Fitness | Resting and maximum heart rate from a band | Heart-rate ratio methods |

The recalibration against 300 NHANES adults on the data branch already belongs here and is the most credible modelling work in the project.

### 7.3 Explanations (the "why" in journey 2)

For a number outside its range, walk the graph upstream, and score each possible cause against the person's other data as **supported**, **not supported** or **cannot tell**, naming the measurement that would decide it. This is rule-based and repeatable. The same inputs always give the same answer, and each answer can show its working.

### 7.4 Dynamics, only where earned

A time model is allowed on screen under two conditions.

1. It is a published model fitted to this person's own time data (for sugar: a minimal glucose and insulin model fitted to their sensor days).
2. On days it has not seen, it predicts better than two trivial guesses: a flat line at the person's average, and yesterday's curve. If it does not, the screen shows the data alone.

The current engine has never been put to test 2. I expect it to fail for most people.

### 7.5 Stories (journey 3)

Mechanism animations are **authored**, not emergent: a storyboard of who sends what to whom, in what order, with two or three dials taken from the estimates (how strongly muscle answers insulin, how hard the pancreas works). That is honest about what it is, and it guarantees the picture tells the story, which a free-running simulation never did.

### What this means for the current engine

It stops being the heart of the product. Its meal and exercise timings can supply the story animations for now. Whether any of it survives into 7.4 is decided by test 2, not by how much work went into it.

## 8. Keep, park, delete

"Park" means off the main screen and out of the way until a measured input needs it. Nothing here has been changed; this is a proposal.

| Part | Verdict | Why |
| --- | --- | --- |
| 3D body, at organ level (about 25 organs, main vessels, a body outline) | **Keep** | It is the map |
| Vessel centre lines and moving blood | **Keep** | Links and stories travel along real vessels |
| Meal route and "this meal" tracer | **Keep, as a story** | The best explanatory visual built so far |
| Organ cards in plain words | **Keep, extend** | They become the right-hand explanation |
| Colouring an organ by a value | **Keep, one meaning** | Becomes "compared with typical" |
| Chart with look-back slider | **Keep** | Becomes the day strip |
| 17 published people, importers, blood-test baseline (unmerged branch) | **Keep, merge first** | The only work that touches real data |
| Verification report page and browser driver | **Keep the shell** | The checks inside it change (section 9) |
| The physiology engine | **Demote** | Supplies story timings; must pass the baseline test to do more |
| Brain view | **Park** | Good-looking, no input speaks to it yet. Returns with sleep or EEG data |
| Spinal cord, nerves, knee reflex (open pull request) | **Park, do not merge** | No measured input, no journey |
| Heart chamber solver, valves, phase readout | **Park** | Returns if watch ECG or blood pressure data comes in |
| Nine-hormone panel in "× rest" units | **Delete** | Units meet no measurement; insulin returns through the estimates |
| Vessel dive to cells and molecules | **Delete** | Does not open, and cannot show what matters |
| "Try something" sliders as the front door | **Delete** | What-ifs return later as a story option |
| 8 colour modes, 7 view modes, cut-through, camera presets, speed menu | **Delete** | Navigation for an atlas, not for this product |
| Part search over 1,000 names; the 1,000 detailed parts by default | **Delete from the screen** | Keep the files; load detail only when a link needs it |
| Unused engine state (fatigue, oxygen debt, spinal fluid, lymph) | **Delete** | Computed, affects nothing |
| Old vision, old plans, about a dozen stale branches | **Delete** | One concept doc, one model note |

Roughly: the anatomy and the data work survive, the simulator is demoted, and most of the controls go.

## 9. How to verify the experience

The test of this product is whether a person can answer questions about a body after using it. Everything below follows from that. Pixel checks stay only as a "did it render" alarm.

### 9.1 The question test (the main gate)

For each sample person, a fixed sheet of ten questions with an answer key, written from the graph before the screen is built. For example:

- Which three numbers are outside the typical range?
- Which organ does the ALT result speak about?
- Name one likely reason the triglycerides are high that this person's other numbers support.
- Name one possible reason their numbers do not support.
- What one measurement would help most?
- Is the "muscles respond slowly" picture measured, estimated or typical?

A tester gets the app and the sheet, nothing else. Pass is 8 of 10, within two minutes per question.

- **Every change:** a model plays the tester, driving the real app through a browser. It has no access to the code or the graph.
- **Every milestone:** you, or a friend with no medical training, do the same sheet on a person you have not seen. This is the sign-off. A milestone without it is not done.

The key point: the builder does not write the answer key from the screen. The key exists first.

### 9.2 Truth checks

- Every link in the graph has a citation. A link without one fails the build.
- Every estimate is tested against worked examples from its own paper.
- The whole graph gets one read-through by someone medically trained before it is called version 1. I cannot stand in for that.
- Any time model must beat the flat line and yesterday's curve on unseen days of the published people (7.4), and the comparison is shown in the report.

### 9.3 Honesty checks

- Every value on screen carries its kind: measured, estimated or typical. An automated check fails if an estimate appears without its range and its inputs.
- A measured value is never drawn differently from what was entered.
- A banned-word list for the screen: units and terms a newcomer cannot read ("isovolumic", "portal", "× rest", "g/min").

### 9.4 Budgets

- At most ten controls on the main screen, counted automatically. Today it is 47.
- A sample person's first full picture within ten seconds on a laptop without a GPU.
- Each feature names its journey. No journey, no feature. This is the old gate B1, and this time it blocks the merge.

### 9.5 The use test

Once journey 1 works, put your own last blood test in. If you do not learn one thing you did not know, the milestone has failed, whatever the other checks say.

## 10. Build order and your decisions

Nothing is built until you agree the concept. Then four milestones, each ending in the question test and your sign-off.

| # | Milestone | You can do | Simulation needed |
| --- | --- | --- | --- |
| 1 | **A blood test on the body** | Open a sample person or type your own numbers; see pins, ranges and unmeasured organs (journey 1) | None |
| 2 | **Follow the links** | Click any number; see causes and effects on the body, marked against your data (journey 2) | None |
| 3 | **Watch it happen** | Play the meal story, typical beside yours (journey 3) | Existing meal animation, authored |
| 4 | **Time** | Two tests compared; a sensor or band day on the strip (journey 4) | Only what passes the baseline test |

Milestones 1 and 2 need no simulator at all, and they are where the usefulness is. That is the strongest sign the project had its effort in the wrong place.

The brain, nerves and heart detail come back after milestone 4, each when a measured input needs it.

### Decisions that are yours

1. **The direction.** Explain measurements on a body, with the simulator demoted, as this doc proposes. Or keep the living simulated body as the core and fix it. I recommend the first.
2. **Blood test first.** The October plan put the glucose sensor first. I recommend the blood test, because far more people have one and it needs no simulation.
3. **Parking the brain, nerves and knee reflex.** You approved the brain and asked for the nerves. Parking them is my recommendation, not a verdict on their quality.
4. **A medical read-through of the graph.** Someone trained needs to read the links once. Do you know someone, or should the first version ship marked "not yet reviewed"?

### What I did not check

- I ran the app in the cloud without a GPU, not on uxserver. It was fast enough and matches your laptop's condition.
- I did not run the unmerged data branch. Its numbers here come from the 11 November check notes.
- The claim that a flat line may match the engine on healthy people is a suspicion to test, not a result.

## 11. Round 2: showing the body's condition from data

Added after your reply on 19 November. Where this differs from sections 4 to 7, this section wins.

Your correction: a marker is just a data point until you can see what it does to the body. So the simulation is the explanation, not an extra. I agree, and I think the reason the old simulator could not do this is specific and fixable.

### The finding that reshapes it: three clocks

The body runs on three time scales, and each kind of data belongs to one of them.

| Clock | What happens on it | Data that speaks to it | What the old engine did |
| --- | --- | --- | --- |
| **Seconds** | Heartbeat, breathing, blood moving | Live band feed: heart rate, breathing, oxygen | Covered, in detail |
| **Hours** | A meal, a workout, a night's sleep | Sugar sensor, band activity and sleep | Covered, roughly |
| **Years** | Vessels narrowing, liver filling with fat, kidney filters lost, bones thinning | **Almost every lab result** | Nothing |

A lab report is a reading from the years clock. The engine only runs on seconds and hours, so no blood marker could ever change what it shows. That is why "LDL is high" had nowhere to go. The missing piece is a model of **condition**: what a tissue looks like and how well it works at a given level, held for a given time.

### Five ways to do it

| Approach | What you see | For | Against |
| --- | --- | --- | --- |
| **A. Condition views** | Each marker changes the look and working of its tissue. LDL: an artery wall thickening with plaque. HbA1c: sugar-coated blood, damaged small vessels in eye and kidney. ALT and triglycerides: a liver filling with fat. Kidney filtering: how many filters still work. Haemoglobin: fewer, paler red cells. Drag the value and the tissue changes. | Exactly your LDL example. Easy to understand. Each mapping can cite a source. Feasible now. | One authored visual per marker, about 20 to 30 for a full panel. A number shows risk, not your actual artery, so labels must say "what this level tends to do". Needs close-up tissue scenes the atlas does not have. |
| **B. Live physiology** | Today's direction: heart, breath, blood and a meal moving minute by minute, driven by the band feed. | Feels alive. Uses the live device. Much is already built. | Labs cannot drive it (wrong clock). Hardest to make credible. It is what has been tried. |
| **C. Years in fast-forward** | The same tissue now, and in 5, 10, 20 years if the numbers stay, and if one changes. | True simulation that explains a measurement. Published long-term models exist for vessels, sugar damage and kidneys. The what-if finally means something. | It is a likelihood, not a fate, and must be drawn that way. Most sensitive to overclaiming. Needs A first. |
| **D. Links only** | My first proposal: pins and lines between organs. | Honest, cheap, no simulation. | As you said, still a data point with lines on it. Not visual enough to be the product. |
| **E. A guided tour** | The app picks the few findings that matter and flies you through the body, one at a time, with a sentence each. | No skill needed, no controls. The most understanding per minute. | A way of presenting A and C, not a model of its own. Less free exploring. |

### What I recommend

One body with three layers, matched to the three clocks.

1. **Condition layer (A): the core and the first prototype.** Labs and body measures set the state of each tissue.
2. **Live layer (a thin slice of B).** The band feed drives only what it measures directly: heart rate, breathing, activity, sleep or awake. This keeps the body alive without claiming more than the data says.
3. **Fast-forward (C): second step**, for the handful of markers with a published long-term model.

The guided tour (E) is the default way in. The links (D) stay underneath as the data that says which marker touches which tissue. The current meal and exercise engine becomes the hours layer later, once the first two layers work.

The interaction that makes it a simulation: **every value is a dial**. Drag LDL from 90 to 190 and watch the artery wall respond. Drag haemoglobin down and watch the blood pale and the heart work harder to compensate. Seeing the response curve is the understanding.

### The default person (your point B)

- **One man, about 40**, with a full record: age, height, weight, waist, blood pressure, and a wide lab panel (blood count, sugar, fats, liver, kidney, thyroid, vitamins, iron, inflammation, hormones, urine).
- **Not perfectly healthy.** A flawless default shows nothing. He should have four or five ordinary findings: borderline-high LDL, low vitamin D, slightly raised fasting sugar, a bit of liver fat, short sleep.
- **Values that fit together.** Drawn from the real spread of men his age in the NHANES survey, not invented one by one, so that related numbers agree with each other.
- **A simulated band** that plays a day in real time: heart rate, HRV, steps, sleep stages, oxygen, built from a daily rhythm plus activity and sleep. It feeds the live layer exactly as a real device would later.

### Your data in (your point A)

- Everything about the default man is editable: age, weight, any value.
- A report can be dropped in as a PDF, photo or pasted text. A language model reads it into a clean table (test, value, unit, date), you confirm the table, and only then is it used. An intake service that does this already exists on the unmerged data branch and can be reused.
- After that step everything is fixed rules: units converted, each test matched to its tissue. No model guesses on the way to the picture.
- Male ranges and male anatomy only, for now.

### How the condition visuals could be made

| Method | For | Against |
| --- | --- | --- |
| **Tissue scenes driven by one severity dial**, built in Blender and blended in the browser (artery section, liver tissue, kidney filter, blood sample) | Looks real, sits at the true place in the body, one dial per scene matches "every value is a dial" | Each scene is real modelling work |
| Drawn in code only | Fast to make | Tends to look like the flat paint you already rejected |
| Flat illustrated panels beside the body | Cheapest | Leaves the body, which defeats the point |

I recommend the first: click a marker, the camera flies into that spot in the body, and the tissue scene shows the state.

### A first prototype

The default man, the live layer from his simulated band, and five condition views chosen to be different and easy to read:

1. LDL: artery wall and plaque.
2. Fasting sugar and HbA1c: sugar in blood, small vessels.
3. ALT and triglycerides: liver fat.
4. Creatinine: working kidney filters.
5. Haemoglobin and ferritin: red cells and oxygen carried.

Each with a dial, a one-sentence explanation, and a source. It is done when someone with no training can use it for five minutes and correctly say what each of the five numbers does to the body.

### Risks to keep in view

- **Overclaiming.** A marker gives odds, not a picture of your organ. Every condition view carries "what this level tends to do over years", and the fast-forward shows a range.
- **Authored content can be wrong.** Each mapping needs a source, and the set needs one read by someone medically trained.
- **Scope.** Thirty markers is thirty visuals. Five first, then judge whether the method earns the next ten.

## 12. Round 3: two engines, and how they connect

Added after your second reply on 19 November. This is the current proposal. It builds on section 11 and replaces sections 4 to 7.

### What I understand you to mean

- There are **two engines**. The **analyser** takes everything known about a person (reports, history, devices) and, using language models, forms an understanding of them: what conditions they have, how far along, and how these affect each other. It does not exist yet and is not this project.
- The **visualiser** is this project. It receives that understanding and shows what the inside of that person looks like: smoked lungs, a lobe recovering from pneumonia, damaged artery walls, blood heavy with sugar.
- Live device data goes to both.
- The person can **turn dials** and watch the effects spread.
- Conditions must **connect**: if sugar is damaging the heart over years, that path is visible. The analyser supplies these patterns, so the visualiser must be able to draw a link it has never seen before.
- It must **scale** to many conditions and combinations without a new hand-made render for each.
- The default is one man with a believable history: type 2 diabetes for 10 years, lab data that fits, and more. Mental conditions are in scope but paused.

The hard part, as you say, is the connection between data and picture. So the design below is mostly about that seam.

### The core idea: a small visual language, not a render per condition

A render per condition does not scale. Fifty conditions, each at several stages, in combination, is thousands of pictures, and a new link from the analyser would have no picture at all.

Medicine itself offers the way out. Disease in any organ is built from a short list of basic tissue changes, repeated in different places. So the visualiser needs three small vocabularies, and a condition becomes a recipe written in them.

| Vocabulary | Size | Examples |
| --- | --- | --- |
| **Places** | about 50 | Coronary artery wall, blood, airway lining, air sacs of the right lower lung, liver tissue, kidney filter, heart muscle, pancreas islets, retina vessels, leg nerves, hippocampus |
| **Changes** | about 20 | Deposit, narrowing, wall thickening, stiffening, swelling and inflammation, scarring, fat build-up, fluid filling, cell loss and shrinkage, enlargement, staining, clot, thicker or stickier fluid, reduced flow, healing |
| **Carriers** (for links) | about 6 | Blood, nerve signal, air, lymph, direct pressure, hormone in blood |

Your examples, written as recipes:

- **Smoked lungs** = airway lining: staining + inflammation; air sacs: wall loss.
- **Pneumonia recovery** = air sacs of one lobe: fluid filling (fading) + healing + a little scarring.
- **Ten years of type 2 diabetes** = blood: stickier, sugar-coated cells; small vessels of eye, kidney and nerve: wall thickening; large arteries: deposit + narrowing; pancreas islets: cell loss; liver: fat build-up.
- **Sugar affecting the heart** = a link: blood (sugar) is carried by blood to the coronary artery wall, causing deposit and stiffening over years, which leads to reduced flow in heart muscle.

Two small corrections to the pictures, so we draw the true thing: in these conditions artery walls thicken and stiffen while the channel narrows, and high sugar makes blood stickier and coats its proteins more than it makes it dense.

Each change is built once as a visual effect with a strength from 0 to 1, and works in every place where it makes sense. Twenty changes across fifty places cover most of what the analyser could ever say. Dementia fits the same language (cell loss and shrinkage in named brain regions), which is why it can wait without being designed out.

### The hand-off: one "body state" document

The analyser writes one structured document. The visualiser draws it and does nothing else. Neither needs to know how the other works.

```
 raw data ──► ANALYSER (language models) ──► BODY STATE document ──► VISUALISER ──► what you see
                    ▲                              ▲                      ▲
                    └──────── shared MECHANISM LIBRARY ───────────────────┘
 live device data ─────────────────────────────────────────────────────► (heartbeat, breath, activity)
```

The document has five parts.

1. **Findings.** Each is: a place, a change, a strength, how long it has been going on, how sure, and what it rests on (a measurement, an inference, or "typical for this condition").
2. **Links.** Each is: from one finding to another, the carrier, the time scale, a strength, and one plain sentence of mechanism.
3. **Dials.** Each is a thing the person can turn (a marker, a habit, years) with the list of findings it moves and by how much.
4. **Live bindings.** Which device streams drive heartbeat, breathing and activity.
5. **Tour.** The order in which to show the findings, with a sentence each.

A small sample:

```
finding  f1   place: blood                  change: stickier-fluid   strength: 0.6
              since: 10 years   basis: measured (HbA1c 8.4)
finding  f2   place: coronary-artery-wall   change: deposit          strength: 0.4
              basis: typical for this history   sure: medium
link     f1 -> f2   carrier: blood   over: years
              "Sugar in the blood damages the artery lining, and fat settles into the damage."
dial     HbA1c  5.0 to 12.0, now 8.4   moves: f1 strongly, f2 slowly
```

Why this seam is the right one:

- **It scales.** A new condition is a new recipe, not new art. A link nobody anticipated still draws, because it only uses known places and carriers.
- **It can be checked.** The document is validated against the vocabularies before anything is drawn. A language model cannot make the screen show something that is not in the language.
- **We can start without the analyser.** We write the default man's document by hand. That file is the prototype's input and, later, the exact target the analyser must produce.
- **It keeps honesty visible.** Every finding carries what it rests on, so the picture can show "measured" differently from "typical for someone with this history".

### The mechanism library

Dials need rules: how much does the artery deposit grow when LDL rises? Those rules should not be invented fresh by a language model on each run. They live in a shared, reviewed library: each entry says which marker or habit drives which change in which place, with a response curve, a time scale and a source. The analyser picks and weights entries for a person. It may propose new ones, which are marked "unreviewed" on screen until someone trained has read them. This is the one part that needs medical review, and it is small enough to review.

### What you see: three zoom levels

| Level | Shows | Built from |
| --- | --- | --- |
| **Body** | Which places have findings, and links flowing between them along the real vessels and nerves | The existing body, vessel routes and moving blood |
| **Organ** | Changes visible to the eye: darker lungs, a pale enlarged liver, a thickened heart | Existing organ models with a few adjustable properties |
| **Tissue** | The close-up where the change really happens: the artery wall, the air sacs, the kidney filter | New tissue scenes |

Tissue scenes also come in families. About ten base scenes cover the places: a tube with a wall (arteries, veins, airways, gut), a cluster of sacs (lung), a filter (kidney), a sheet of cells (liver, pancreas), a bundle of fibres (heart, muscle, nerve), a fluid with cells (blood), a lattice (bone), and layered brain tissue. One tube scene, with different settings, serves every artery and every airway.

### Ways to make the visuals

| Method | For | Against |
| --- | --- | --- |
| **1. A finished image or clip per condition**, hand-made or AI-generated | Best-looking soonest | Cannot combine conditions, no smooth dial, no new links, and AI images of anatomy are often wrong. Does not scale. |
| **2. Everything drawn by code** | Combines freely, smooth dials | Tends toward the flat, toy look you rejected before |
| **3. Base scenes built in Blender, with each change as an adjustable layer** driven live in the browser | Looks real, changes combine, dials are smooth, about ten scenes and twenty changes to build | Real modelling work up front; each change must be made to look right in each scene family |

I recommend method 3, with code-drawn particles on top for things that flow (blood cells, sugar, air). Method 1 is still useful as reference art for what each change should look like.

### The default man

About 55. Type 2 diabetes for 10 years with HbA1c, sugar, kidney and fat results that fit. Smoked for 20 years. Pneumonia three months ago in the right lower lung. Raised LDL and blood pressure. A simulated band for the live layer. Signs of memory decline are written into his record but not drawn yet.

### The five for the prototype

Chosen from your examples so that they share scenes and include one real connection.

1. **Blood under high sugar** (fluid scene).
2. **Artery wall with deposit and narrowing** (tube scene).
3. **Smoked airways and air sacs** (tube scene again, plus sac scene).
4. **A lung lobe recovering from pneumonia** (sac scene again).
5. **The link: sugar in blood to the coronary arteries to the heart muscle over ten years**, drawn as a path on the body with a years dial.

Five findings, three scenes, one link. If the language holds for these, it will hold for fifty.

### Order of work

1. **On paper:** the three vocabularies, the document format, and the default man's document written by hand. You review this before any build.
2. **One scene, proven for looks:** the tube with deposit, narrowing and inflammation, shown as an artery and as an airway. This is the moment to judge whether it looks real enough.
3. **The five**, with dials, the link and the tour.
4. **Then widen:** more recipes, the mechanism library, and the format handed to whoever builds the analyser.

### Open risks

- **Look.** Step 2 exists to find out early whether adjustable scenes can look real. If not, we rethink before building five.
- **Truth of the library.** Response curves need sources and one trained reviewer.
- **Over-reading.** The picture shows what is typical for this history, not a scan. Each finding says what it rests on.
- **Conditions that are about function, not tissue** (mood, anxiety) do not fit the language as it stands. That is the real reason to pause mental conditions, and it will need its own design.

## 13. Round 4: can it look real, and how combinations map

Added after your third reply on 19 November. The interactive mock-up of section 12 is at [BioSim concept](https://claude.ai/artifact/VZB9ZuxC7LF1spRJj5EYqr).

### 13.1 Can it look realistic?

Shapes drawn by code alone cannot. They give the flat, toy look of the mock-up. But the browser is not the limit. The limit is where the art comes from. A browser can show sculpted, textured models convincingly, as commercial anatomy apps do. So the question is which pipeline produces the art and how much of it stays adjustable.

| Pipeline | How real | Dials and combinations | Runs on a laptop without a GPU | Cost |
| --- | --- | --- | --- | --- |
| **1. Code-drawn shapes** | Low. Diagram quality. | Full | Yes | Low |
| **2. Sculpted and textured in Blender, shown live in 3D**, each change an adjustable layer (shape blends, texture blends) | Good. Medical-illustration quality. | Full and smooth | Yes for one tissue scene at a time; needs care | Real modelling work per scene |
| **3. Fully rendered in Blender ahead of time**, played back as image sequences you scrub with a dial | Highest. Close to film quality. | Limited: one or two dials per sequence. Layers rendered separately can be mixed to recover some combinations. | Yes, easily | Render time on uxserver, storage |
| **4. AI-generated images or video** | Looks impressive | None, and anatomy is often wrong | Yes | Low, but cannot be trusted |

My recommendation is pipeline 2 as the base, with pipeline 3 for a few hero moments, and code only for things that flow (blood cells, sugar, air). The same Blender scene feeds both 2 and 3, so trying both costs little extra.

Two honest limits:

- **The current organ models are not good enough.** They are plain shapes from an anatomy database. The liver looked like an orange blob in my walkthrough. The eight or so organs that matter most (heart, lungs, liver, kidneys, pancreas, brain, main arteries, gut) need sculpted, textured versions, made by us or licensed.
- **"Simulation" here means convincing motion, not physics.** Blood flow, breathing and beating are animated along paths and driven by the numbers. True fluid physics is not needed and would not run in a browser.

I cannot settle "is it convincing enough" by argument. It needs a **look test**: build one artery scene in Blender on uxserver with three changes (deposit, narrowing, inflammation), show it both ways (live 3D and pre-rendered), and you judge it on your own laptop. That is step 2 of the order of work, and it should happen before anything else is built.

### 13.2 How combinations of causes become one damaged organ

The mock-up may suggest that dials drive pictures directly. They must not, or every combination would need its own handling. There are three tiers, and combination logic lives only in the middle one.

```
 CAUSES                      FINDINGS                          APPEARANCE
 (markers, habits, years)    (place + change + strength)       (what is drawn)

 HbA1c 8.4  ────┐
 10 years   ────┼──► coronary wall: deposit 0.5 ─────┐
 LDL 165    ────┤    coronary wall: stiffening 0.4 ───┤
 smoking 20 ────┤    heart muscle: reduced flow 0.4 ──┼──► the heart, drawn from
 blood      ────┘    heart muscle: scarring 0.2 ──────┤    its findings only
 pressure            heart muscle: thickening 0.3 ────┘
```

- **A place is drawn only from its own findings.** The heart does not know about HbA1c or smoking. It knows it has scarring at 0.2 and thickening at 0.3. So a "damaged heart from sugar plus years plus something else" needs no special art. It is the same few heart changes at different strengths.
- **Causes add up in the middle tier.** Each rule in the mechanism library says: this cause pushes this change in this place, by this curve, over this time. When several causes push the same finding, they combine by a stated rule. The default treats them as independent damage. Known cases where two causes multiply each other (smoking with diabetes on arteries) get their own entry.
- **Findings cause other findings.** Narrowing leads to reduced flow, which leads to scarring. These are the links. Turning a dial sends the change down the chain, which is what makes the spread visible.
- **The analyser's word comes first.** When the analyser says "this person's heart is like this", that is the starting state, taken as given. The library rules are used only to move from that state when a dial is turned. A crude rule never overrides the analyser's judgement of the person.

One addition this exposed: a damaged heart is not only tissue, it also pumps worse. So findings need a second kind of change, **function**: pumps weaker, irregular rhythm, filters less, exchanges less gas, signal slowed, hormone output low or high, pressure high, backflow. Function changes drive the live layer (how the heart beats, how deep the breath is). This also gives conditions like an irregular heartbeat a home.

### 13.3 Making sure nothing is missed

Five safeguards, from cheapest to most thorough.

1. **Nothing is dropped silently.** Every analyser finding must name a place and a change from the lists. If it cannot, the analyser sends it as "not yet drawable" with its sentence, and the visualiser shows a badge on that organ: "also known, not drawn yet". The person still sees it, and we get a list of what to build next.
2. **Three levels of drawing.** Full tissue scene where built. Organ-level change where not. A plain marker with a sentence as the last resort. Every valid finding is shown at some level from day one.
3. **A coverage chart.** Places down the side, changes across the top. Each cell is: built, valid but not built, or makes no sense. This is the map of what the visualiser can and cannot say.
4. **Automatic picture checks.** Every built cell is rendered at none, half and full strength, and every pair of changes on one place is rendered together at high strength. The sheets are reviewed so that combinations never break the picture.
5. **A stress test on paper**, before building: write the recipe for common conditions and see where the language fails. I did a first pass below.

### 13.4 Stress test: 34 common conditions written as recipes

Written from general medical knowledge as a test of the language, not as reviewed medicine. "Fits" means every part can be said with a place, a change and a carrier.

| Condition | Recipe in the language | Fits? |
| --- | --- | --- |
| Type 2 diabetes | Blood: stickier, sugar coating. Small vessels: wall thickening. Arteries: deposit. Islets: cell loss. | Yes |
| High blood pressure | Artery walls: thickening, stiffening. Heart muscle: thickening. Kidney filters: scarring. Pressure high. | Needs function |
| High LDL, narrowed arteries | Artery wall: deposit, narrowing. Downstream: reduced flow. | Yes |
| Old heart attack | Coronary artery: blockage. Heart muscle: scarring. Pumps weaker. | Needs function |
| Heart failure | Heart: enlargement. Pumps weaker. Lungs and legs: fluid filling. | Needs function |
| Irregular heartbeat | Heart: irregular rhythm. Upper chamber: clot. | Needs function |
| Stroke | Brain artery: blockage or bleeding. Brain tissue: cell loss. | Needs "bleeding" |
| Smoker's lungs | Airway lining: staining, inflammation. Air sacs: wall loss. Exchanges less gas. | Yes |
| Asthma | Airways: narrowing, inflammation, in episodes. | Needs "comes and goes" |
| Pneumonia and recovery | Air sacs of a lobe: infection, fluid filling, healing, scarring. | Needs "infection" |
| Fatty liver | Liver tissue: fat build-up, inflammation, scarring. | Yes |
| Cirrhosis | Liver: scarring, shrinkage. Belly: fluid filling. | Yes |
| Chronic kidney disease | Kidney filters: cell loss, scarring. Filters less. | Needs function |
| Kidney stones, gallstones | Duct: stones, blockage. | Needs "stones and crystals" |
| Gout | Joint: crystals, inflammation, in episodes. | Needs both of the above |
| Worn joints | Joint cartilage: thinning. Bone edge: growth. | Needs "thinning", "growth" |
| Thin bones | Bone lattice: thinning. | Needs "thinning" |
| Anaemia | Blood: fewer, paler cells. Carries less oxygen. | Needs function |
| Underactive thyroid | Thyroid: output low. Whole body: slowed. | Needs function, a "whole body" place |
| Obesity | Fat stores and around organs: fat build-up. | Yes |
| Acid reflux | Gullet lining: inflammation. Backflow. | Needs function |
| Inflammatory bowel disease | Gut wall: inflammation, wall loss, scarring. | Yes |
| Alzheimer's | Hippocampus, cortex: deposit, cell loss, shrinkage. | Yes |
| Parkinson's | Deep brain cells: cell loss. Signal reduced. | Needs function |
| Diabetic nerve damage | Leg nerves: fibre loss. Signal slowed. | Needs function |
| Diabetic eye damage | Retina vessels: wall thickening, bleeding, new growth. | Needs "bleeding", "growth" |
| A tumour | Any place: growth. Spread carried by blood or lymph. | Needs "growth" |
| An infection | Any place: infection, inflammation. | Needs "infection" |
| Failing vein valves | Leg veins: enlargement. Backflow. | Needs function |
| Sleep apnoea | Upper airway: narrowing in episodes. Exchanges less gas in episodes. | Needs function, "comes and goes" |
| Rheumatoid arthritis | Joint lining: inflammation, wall loss. Carried by immune cells. | Needs a carrier |
| Depression, anxiety | No tissue change to draw. | **No** |
| Migraine | Episodes of altered brain activity and vessel behaviour. | **Barely** |
| Pain in general | A symptom, not a tissue state. | **No** |

**What the test found.** Eight conditions fit the first draft as it stood. Twenty-three more fit after these additions:

1. **Function changes** as a second kind of change (13.2). The largest gap by far: it touched 12 of the 34.
2. Five more structural changes: **bleeding, stones and crystals, growth, thinning, infection**.
3. A **pattern over time** on every finding: steady, in episodes, getting worse, healing.
4. A **whole body** place, for things that act everywhere.
5. **Immune cells** as a carrier.

Three do not fit at all: mood and anxiety, migraine, and pain. They are states of activity or experience, not of tissue. That confirms the pause on mental conditions and tells us they need a different kind of picture, probably activity in brain regions over time.

So the language is about the right size. It grew from about 20 changes to about 33 (25 structural, 8 function) under a fairly broad test, and did not need a redesign. A reviewed version of this table, extended to about 100 conditions, should be part of the paper spec.

### 13.5 What I suggest next

1. **The look test** on uxserver: one artery scene, two pipelines, judged by you on your laptop. This answers "can it look real" with evidence.
2. **The paper spec** in parallel: final word lists, the document format, the combining rules, and the default man's document.

Neither commits us to building the five.
