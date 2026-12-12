# BioSim visualiser: paper spec

Nov 19, 2026 · @utkarsh

## 1. What this spec fixes

This is the contract between the analyser and the visualiser, written before any build. It fixes four things: the word lists the two engines share, the format of the body state document, the rules for combining causes, and the default man's document as a worked example.

It is a first draft for your review. The medicine in it is from general knowledge and has not been read by anyone trained. The concept behind it is in [BioSim rethink: critique and concept](https://claude.ai/artifact/U9XhM5iU5XJGNkrv2bEYeJ), sections 12 and 13.

**The rule everything rests on:** the visualiser draws only what the document says, and the document may only use words from these lists. Anything else is sent as "not yet drawable" and shown as such.

Left open on purpose: the look of each scene (the look test decides the pipeline), the response curves in the mechanism library (they need sources), and how the analyser works inside.

## 2. Places

A place is somewhere a finding can sit. There are 52, each written as a short fixed name. Each uses one scene family for its close-up. Places that come in left and right, or in several sites, take a site word after the name (for example `air-sacs: right lower`, `artery-wall: coronary`).

| System | Places | Scene family |
| --- | --- | --- |
| **Blood and vessels** | `blood` | Fluid with cells |
|  | `artery-wall` (sites: coronary, carotid, brain, kidney, leg, aorta), `artery-channel` (same sites), `vein-wall`, `small-vessels` (sites: retina, kidney, nerve, skin, brain) | Tube with a wall |
|  | `vein-valves` | Valve or flap |
| **Heart** | `heart-muscle`, `heart-chambers` | Bundle of fibres |
|  | `heart-valves` | Valve or flap |
|  | `heart-wiring` (the electrical system) | Bundle of fibres |
| **Lungs** | `airway-lining`, `airway-channel`, `upper-airway` | Tube with a wall |
|  | `air-sacs` (sites: the five lobes), `lung-lining` | Cluster of sacs |
| **Digestion** | `gullet-lining`, `stomach-lining`, `gut-wall`, `gut-channel`, `bile-ducts` | Tube with a wall, folded lining |
|  | `liver-tissue`, `pancreas-islets`, `pancreas-tissue` | Sheet of cells |
|  | `belly-cavity` | Fluid with cells |
| **Kidneys and bladder** | `kidney-filters` | Filter |
|  | `kidney-tubes`, `urine-ducts`, `bladder-wall` | Tube with a wall |
| **Hormone glands** | `thyroid`, `adrenals`, `pituitary` | Sheet of cells |
| **Brain and nerves** | `brain-cortex` (sites: the lobes), `hippocampus`, `deep-brain-cells`, `brain-white-matter` | Layered brain tissue |
|  | `spinal-cord`, `nerves` (sites: leg, arm, vagus), `retina` | Bundle of fibres |
| **Muscle, bone, joints** | `muscle` (sites) | Bundle of fibres |
|  | `bone` (sites: spine, hip, wrist) | Lattice |
|  | `joint-cartilage`, `joint-lining`, `joint-space` (sites) | Folded lining, fluid with cells |
| **Fat and skin** | `fat-under-skin`, `fat-around-organs` | Sheet of cells |
|  | `skin` | Folded lining |
| **Defence** | `lymph-nodes`, `bone-marrow`, `spleen` | Sheet of cells |
| **Reproductive (male)** | `prostate`, `testes` | Sheet of cells |
| **Everywhere** | `whole-body` | No close-up; shown at body level |

Ten scene families serve all 52 places. The prototype needs three: tube with a wall, fluid with cells, cluster of sacs.

## 3. Changes

A change is what has happened at a place. Each has a strength from 0 (none) to 1 (as severe as it gets). There are two kinds.

### 3.1 Structural changes (25): what the tissue looks like

| Name | What you see | Typical places |
| --- | --- | --- |
| `deposit` | Pale yellow fatty material building up under a lining | Artery walls, brain tissue |
| `narrowing` | A channel getting smaller | Arteries, airways, ducts |
| `blockage` | A channel fully shut | Arteries, ducts |
| `clot` | A dark red plug of stuck blood | Vessels, heart chambers |
| `wall-thickening` | A wall growing thicker | Vessels, heart, airways |
| `stiffening` | A wall that no longer flexes with the pulse or breath | Arteries, heart, lungs |
| `inflammation` | Red, swollen, slightly rough, with white cells arriving | Any lining or tissue |
| `scarring` | Pale, tight, fibrous patches replacing working tissue | Any tissue |
| `fat-build-up` | Yellow droplets inside or around cells | Liver, fat stores, muscle |
| `fluid-filling` | Spaces that should hold air or nothing holding fluid | Air sacs, belly, legs |
| `cell-loss` | Fewer working cells, gaps | Islets, filters, brain, blood |
| `shrinkage` | The whole part smaller | Brain regions, liver, muscle |
| `enlargement` | The whole part bigger or stretched | Heart, liver, veins, prostate |
| `wall-loss` | Thin walls broken down, small spaces merging | Air sacs, gut lining, joints |
| `thinning` | A structure worn thinner | Bone, cartilage, skin |
| `staining` | Dark particles lodged in tissue | Airways, air sacs |
| `sugar-coating` | An amber film on cells and proteins | Blood, small vessels |
| `stickier-fluid` | Fluid that moves slower, cells clumping | Blood |
| `fewer-or-paler-cells` | Fewer or paler red cells in the fluid | Blood |
| `stones-or-crystals` | Hard grains or needle crystals | Ducts, joints |
| `growth` | New tissue that should not be there | Any tissue, bone edges, retina vessels |
| `bleeding` | Blood outside its vessels | Brain, retina, gut |
| `infection` | Microbes present | Any tissue |
| `healing` | Fresh repair under way, fading back to normal | Any tissue |
| `new-vessels` | Fine fragile vessels sprouting | Retina, around blockages |

### 3.2 Function changes (8): how the part works

These drive motion and the live layer, not the tissue picture.

| Name | What you see | Typical places |
| --- | --- | --- |
| `pumps-weaker` | A smaller squeeze, less pushed out per beat | Heart |
| `irregular-rhythm` | Uneven beats | Heart |
| `reduced-flow` | Fewer cells passing, slower | Any vessel, any tissue fed by it |
| `pressure-high` | Walls straining at each pulse | Arteries, eye, brain |
| `backflow` | Fluid moving the wrong way | Valves, gullet |
| `filters-less` | Less passing through a filter or exchange surface | Kidney filters, air sacs |
| `signal-slowed` | A slower or weaker pulse along a nerve | Nerves, heart wiring, brain |
| `output-low` or `output-high` | A gland releasing less or more than typical | Glands, islets, marrow |

Not every change makes sense in every place. The coverage chart (section 9) lists which pairs are valid.

### 3.3 What a strength means

Strength is a continuous number, so dials can move it smoothly. To keep it meaningful, every change has three described anchor levels, and the numbers between them blend.

| Level | Strength | Meaning | Example: `deposit` in an artery wall |
| --- | --- | --- | --- |
| Mild | about 0.2 | Present if you look for it; no effect on how the part works | A thin fatty streak under the lining |
| Moderate | about 0.5 | Plain to see; the part works less well under load | A raised plaque taking up a third of the channel |
| Severe | about 0.8 | Dominates the picture; the part works poorly at rest | A large plaque leaving a slit of channel |

The analyser picks a strength by matching to these descriptions. Each change gets its own three descriptions and, once scenes exist, three reference pictures.

## 4. Carriers, patterns and bases

Three short lists complete the language.

**Carriers** say how one finding reaches another. A link is drawn as something travelling along the real route.

| Carrier | Drawn as | Example |
| --- | --- | --- |
| `blood` | Particles moving through the vessels between the two places | Sugar reaching the coronary artery wall |
| `hormone-in-blood` | Coloured particles from a gland, through the blood | Low thyroid output slowing the whole body |
| `nerve-signal` | A pulse along a nerve | Damaged leg nerves sending weaker signals |
| `air` | Particles moving down the airways | Smoke reaching the air sacs |
| `lymph` | Slow flow through lymph channels | A tumour spreading to lymph nodes |
| `immune-cells` | White cells arriving through the blood | The body's defence attacking joint lining |
| `direct` | A glow spreading from one place to its neighbour | A narrowed artery starving the muscle it feeds |

**Pattern** says how a finding behaves over time: `steady`, `getting-worse`, `healing`, `in-episodes`.

**Basis** says what a finding rests on. It is always shown.

| Basis | Meaning | Shown as |
| --- | --- | --- |
| `measured` | A test or scan measured this directly | Solid |
| `inferred` | Worked out from this person's own data | Solid, with "worked out from …" |
| `typical` | What usually goes with this history; not known for this person | Lighter, with "typical for this history" |

## 5. The body state document

One document describes one person at one moment. The analyser writes it; the visualiser checks it against the lists and draws it. It has seven parts.

### 5.1 Person

| Field | Meaning |
| --- | --- |
| `name`, `age`, `sex` | Shown in the header. Sex is `male` only for now. |
| `height`, `weight`, `waist` | Set the body's build |
| `summary` | Two or three plain sentences about this person, shown at the start of the tour |

### 5.2 Findings

One entry for each thing that is different from a typical healthy body.

| Field | Allowed values | Meaning |
| --- | --- | --- |
| `id` | `f1`, `f2`, … | So links and dials can point at it |
| `place` | A name from section 2, with a site where needed | Where |
| `change` | A name from section 3 | What |
| `strength` | 0 to 1 | How much. Under 0.05 is not drawn. |
| `since` | A length of time | How long it has been present |
| `pattern` | Section 4 | How it behaves over time |
| `basis` | `measured`, `inferred`, `typical` | What it rests on |
| `evidence` | List of data points, each with value and date | The numbers behind it, shown on request |
| `sure` | `high`, `medium`, `low` | How confident the analyser is |
| `says` | One plain sentence | What the person reads when they select it |

### 5.3 Links

| Field | Meaning |
| --- | --- |
| `id` | `L1`, `L2`, … |
| `from`, `to` | Finding ids. A cause that is not a finding (a habit, a marker) can be named as a dial id in `from`. |
| `carrier` | Section 4 |
| `over` | `minutes`, `hours`, `days`, `months`, `years` |
| `strength` | 0 to 1: how much of the `to` finding this link accounts for |
| `sure` | `high`, `medium`, `low` |
| `says` | One plain sentence of mechanism |

### 5.4 Dials

| Field | Meaning |
| --- | --- |
| `id`, `label`, `unit` | For example `hba1c`, "Blood sugar (HbA1c)", "%" |
| `kind` | `marker`, `habit`, `time` or `treatment` |
| `now` | This person's current value |
| `range` | Lowest and highest the dial can go |
| `typical` | The typical healthy range, marked on the dial |
| `moves` | List of findings it moves, each naming a rule in the mechanism library |

### 5.5 Live

Which device streams drive which motion: heart rate to heartbeat, breathing rate to breath, activity to muscle and blood flow, sleep state to a resting look. Each names its source device.

### 5.6 Tour

An ordered list of stops. Each stop names a finding or a link, the zoom level to show it at, and one or two sentences to read out. The tour is how a first-time viewer meets the body.

### 5.7 Not yet drawable

Anything the analyser knows that the lists cannot express. Each entry has the nearest place, a plain sentence and why it does not fit. The visualiser shows these as a badge on that organ. Nothing is dropped silently, and this list is our record of what the language still lacks.

### 5.8 Checks before anything is drawn

1. Every place, change, carrier, pattern and basis is on the lists.
2. Every place and change pair is marked valid in the coverage chart.
3. Every link points at findings that exist, and links do not form a loop.
4. Every dial rule exists in the mechanism library.
5. Every finding has a `says` sentence and a basis.

A document that fails is refused with the reason, not partly drawn.

## 6. Combining rules

These rules decide what happens when a dial turns. They live in the shared mechanism library, not in the analyser's head and not in the drawing code.

### 6.1 The starting state is the analyser's

The strengths in the document are taken as given. Rules are never used to recompute them. Rules only answer: "if this dial moves from where it is now, how do the findings move from where they are now?"

### 6.2 A rule

Each rule in the library has:

| Field | Meaning |
| --- | --- |
| `cause` | A dial, or a finding (place and change) |
| `effect` | A finding (place and change) |
| `curve` | How the push grows with the cause: where it starts, how steeply it rises, where it levels off |
| `over` | How long the cause must act for the full effect (years for most lab markers) |
| `reverses` | `fully`, `partly` or `no`: whether lowering the cause undoes the effect |
| `source` | Where the rule comes from |
| `reviewed` | Whether someone trained has read it |

### 6.3 Several causes on one finding

By default, causes are treated as independent damage: each one removes a share of what health is left. Two causes that would each give 0.3 alone give 0.51 together, not 0.6, and the total can never pass 1.

```latex
s = 1 - \prod_i (1 - s_i)
```

Where two causes are known to make each other worse (smoking with diabetes on artery walls), the library holds a rule for the pair, which adds an extra push when both are present.

### 6.4 Chains

A finding can be the cause in another rule. Narrowing in a coronary artery causes reduced flow in heart muscle, which over years causes scarring, which causes weaker pumping. When a dial moves, the change is worked through the chain in order, from the dial outward. Links may not loop, so this always finishes.

### 6.5 Time

A `time` dial ("years from now", "years with diabetes") moves every rule along its `over` setting. This is how the fast-forward works: the same rules, run forward.

### 6.6 Going back

Lowering a cause does not always undo the damage. Fat in the liver reverses; a scar does not. The `reverses` field decides. When the person turns a dial down, reversible findings follow it and permanent ones stay, and the screen says which is which. This matters for honesty: the visualiser must not suggest that everything heals.

### 6.7 What the person sees when a dial turns

1. The findings it moves change strength at once, in every zoom level.
2. The links it feeds grow or fade.
3. Findings further down the chain follow, with a short visible delay so the spread can be seen.
4. A line of text says what moved and why, naming the rule and whether it is reviewed.

### 6.8 Three kinds of dial

Added after your reply of 19 November. The demo needs to do three different things with dials, and they must not be confused.

| Kind of dial | Question it answers | Behaviour |
| --- | --- | --- |
| **Who he is** (markers, habits, history) | "What would a man with these numbers look like?" | Sets the state outright. Everything follows the rules, in both directions. With every dial in its typical range, every finding goes to zero and the body is a healthy one. |
| **From now on** (years ahead, treatments, quitting) | "What happens to this man if this changes?" | Runs the rules forward from his current state. Here the `reverses` field applies: liver fat clears, scars stay. |
| **Direct** (one per finding) | "What does this change look like at this strength?" | Sets one finding's strength by hand, ignoring the rules. Findings further down the chain still follow. Marked on screen as set by hand. |

This is how the same demo can show the unwell default man, turn him into a healthy man by changing his inputs, and let you push any single change up and down to inspect it.

**The healthy state is a test.** With all "who he is" dials at typical values, the document must contain no findings and the picture must show clean tissue everywhere. This is checked automatically, and it is the baseline every scene is built from.

## 7. The default man

An invented person, built so that his numbers agree with each other and give the visualiser something to show in several systems at once. He is the test input for the prototype and the example the analyser must later be able to reproduce.

**Who he is.** 55 years old. 174 cm, 88 kg, waist 104 cm. Type 2 diabetes diagnosed 10 years ago. Smoked a pack a day for 20 years and still smokes. Pneumonia in the right lower lung 3 months ago, treated at home. Blood pressure has been raised for some years. His wife has noticed he forgets things more.

**Medicines.** Metformin 1000 mg twice a day. Ramipril 5 mg once a day. No cholesterol medicine yet.

### His data

| Group | Test | Value | Typical |
| --- | --- | --- | --- |
| Sugar | HbA1c | 8.4 % | under 5.7 |
|  | Fasting glucose | 168 mg/dL | 70 to 99 |
|  | Fasting insulin | 14 µU/mL | 2 to 20 |
|  | C-peptide | 1.4 ng/mL | 0.8 to 3.5 |
| Fats | Total cholesterol | 245 mg/dL | under 200 |
|  | LDL | 165 mg/dL | under 100 |
|  | HDL | 38 mg/dL | over 40 |
|  | Triglycerides | 210 mg/dL | under 150 |
| Liver | ALT | 52 U/L | under 40 |
|  | AST | 38 U/L | under 40 |
|  | GGT | 60 U/L | under 50 |
| Kidney | Creatinine | 1.1 mg/dL | 0.7 to 1.3 |
|  | Estimated filtering (eGFR) | 79 | over 90 |
|  | Urine albumin to creatinine | 85 mg/g | under 30 |
| Blood count | Haemoglobin | 14.8 g/dL | 13.5 to 17.5 |
|  | White cells | 8.9 thousand/µL | 4 to 11 |
|  | Platelets | 250 thousand/µL | 150 to 400 |
| Other blood | CRP (high-sensitivity) | 4.2 mg/L | under 2 |
|  | TSH | 2.3 mIU/L | 0.4 to 4.0 |
|  | Vitamin D | 19 ng/mL | over 30 |
|  | Vitamin B12 | 310 pg/mL | 200 to 900 |
|  | Uric acid | 6.8 mg/dL | 3.5 to 7.2 |
| Measurements | Blood pressure | 148 / 92 mmHg | under 120 / 80 |
|  | Resting heart rate | 78 /min | 60 to 80 |
| Examinations | Eye screening | A few tiny bulges in retina vessels | None |
|  | Foot check | Reduced vibration sense at the toes | Normal |
|  | Chest X-ray, 3 months ago | Right lower lung clouded | Clear |
|  | Chest X-ray, 6 weeks ago | Mostly cleared, faint haze remains | Clear |
|  | Breathing test | Blows out 68 % of his breath in the first second | over 70 % |
|  | Heart tracing (ECG) | Normal rhythm | Normal |
|  | Memory screening | 24 of 30 | 26 or more |
| Band (simulated, live) | Heart rate through the day | 62 asleep to 118 on stairs |  |
|  | Heart rate variability | 22 ms | 30 to 60 at his age |
|  | Steps | 4,200 a day |  |
|  | Sleep | 5 h 50 min, waking often | 7 to 8 h |
|  | Oxygen at night | 94 % average | 95 or more |
|  | Breathing rate | 17 /min | 12 to 16 |

The cholesterol figures add up (245 total is 165 LDL plus 38 HDL plus a fifth of the triglycerides), and the filtering estimate follows from his creatinine, age and sex. He has had no heart scan, so everything about his heart arteries is "typical for this history", not measured. That gap is deliberate: it shows how the picture treats what is known and what is assumed.

## 8. His body state document

Written by hand, as the analyser would write it. The strengths are my judgement for this draft and need review.

### 8.1 Findings

| id | Place | Change | Strength | Since | Pattern | Basis | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| f1 | blood | stickier-fluid | 0.50 | 10 years | steady | measured | Glucose 168, HbA1c 8.4 |
| f2 | blood | sugar-coating | 0.55 | 10 years | steady | measured | HbA1c 8.4 |
| f3 | artery-wall: all | pressure-high | 0.45 | years | steady | measured | 148 / 92 |
| f4 | artery-wall: coronary | deposit | 0.45 | 10 years | getting-worse | typical | LDL 165, HbA1c, smoking, pressure |
| f5 | artery-wall: coronary | stiffening | 0.40 | 10 years | getting-worse | typical | Same |
| f6 | artery-channel: coronary | narrowing | 0.35 | years | getting-worse | typical | Follows f4 |
| f7 | heart-muscle | reduced-flow | 0.25 | years | getting-worse | typical | Follows f6; ECG normal |
| f8 | heart-muscle | wall-thickening | 0.30 | years | getting-worse | typical | Pressure 148 / 92 |
| f9 | small-vessels: retina | wall-thickening | 0.30 | years | getting-worse | measured | Eye screening |
| f10 | kidney-filters | scarring | 0.25 | years | getting-worse | inferred | Urine albumin 85 |
| f11 | kidney-filters | filters-less | 0.15 | years | getting-worse | measured | eGFR 79 |
| f12 | nerves: leg | signal-slowed | 0.30 | years | getting-worse | measured | Foot check |
| f13 | pancreas-islets | cell-loss | 0.50 | 10 years | getting-worse | inferred | C-peptide 1.4 with glucose 168 |
| f14 | fat-around-organs | fat-build-up | 0.50 | years | steady | measured | Waist 104 cm |
| f15 | liver-tissue | fat-build-up | 0.45 | years | steady | inferred | ALT 52, triglycerides 210, waist |
| f16 | airway-lining | staining | 0.55 | 20 years | getting-worse | typical | 20 pack-years |
| f17 | airway-lining | inflammation | 0.45 | years | steady | inferred | Breathing test, CRP |
| f18 | airway-channel | narrowing | 0.35 | years | getting-worse | measured | Breathing test 68 % |
| f19 | air-sacs: all lobes | wall-loss | 0.30 | years | getting-worse | typical | 20 pack-years |
| f20 | air-sacs: all lobes | filters-less | 0.25 | years | getting-worse | inferred | Night oxygen 94 %, breathing 17 |
| f21 | air-sacs: right lower | fluid-filling | 0.20 | 3 months | healing | measured | X-ray 6 weeks ago |
| f22 | air-sacs: right lower | healing | 0.60 | 3 months | healing | inferred | Two X-rays |
| f23 | air-sacs: right lower | scarring | 0.10 | 3 months | steady | typical | Common after pneumonia in smokers |
| f24 | whole-body | inflammation | 0.30 | unknown | steady | measured | CRP 4.2 |
| f25 | bone: spine, hip | thinning | 0.15 | unknown | getting-worse | typical | Vitamin D 19, smoking |

Twenty-five findings across the body, from one man's ordinary record. Ten are measured, six inferred, nine typical.

### 8.2 Links

| id | From | To | Carrier | Over | Says |
| --- | --- | --- | --- | --- | --- |
| L1 | f2 sugar-coating | f4 coronary deposit | blood | years | Sugar in the blood damages the artery lining, and fat settles into the damage. |
| L2 | dial: LDL | f4 coronary deposit | blood | years | LDL particles carry fat into the artery wall. |
| L3 | dial: smoking | f4 coronary deposit | blood | years | Chemicals from smoke enter the blood and injure artery linings. |
| L4 | f3 pressure-high | f5 coronary stiffening | direct | years | Walls under constant strain grow thick and stiff. |
| L5 | f4 deposit | f6 narrowing | direct | years | The deposit bulges inward and the channel narrows. |
| L6 | f6 narrowing | f7 reduced flow | direct | minutes | Less blood gets through to the heart muscle, most of all during effort. |
| L7 | f3 pressure-high | f8 heart wall-thickening | direct | years | The heart pushes against higher pressure and its wall thickens. |
| L8 | f2 sugar-coating | f9 retina vessels | blood | years | Sugar damages the smallest vessels first, and the eye's are among the finest. |
| L9 | f2 sugar-coating | f10 kidney scarring | blood | years | The same damage in the kidney's filters lets protein leak into urine. |
| L10 | f2 sugar-coating | f12 nerve signal | blood | years | Tiny vessels feeding the long leg nerves fail, and the nerves fade from the toes up. |
| L11 | f14 fat around organs | f15 liver fat | blood | months | Fat around the organs drains straight to the liver, which stores it. |
| L12 | f15 liver fat | f1 stickier blood | blood | months | A fatty liver ignores insulin and keeps releasing sugar. |
| L13 | f13 islet cell-loss | f1 stickier blood | hormone-in-blood | years | Fewer insulin-making cells means less insulin to clear sugar. |
| L14 | dial: smoking | f16 airway staining | air | years | Tar from each breath of smoke settles in the airway lining. |
| L15 | f17 airway inflammation | f18 airway narrowing | direct | years | A swollen lining leaves less room for air. |
| L16 | dial: smoking | f19 air sac wall-loss | air | years | Smoke breaks down the thin walls between air sacs. |
| L17 | f19 wall-loss | f20 filters-less | direct | years | Fewer walls means less surface for oxygen to cross. |
| L18 | f16 airway staining | f21 pneumonia fluid | direct | months | Damaged airways clear germs poorly, so infections take hold and linger. |
| L19 | f1 stickier blood | f22 healing | immune-cells | weeks | High sugar slows the white cells that clear an infection. |

L12 and L13 show why the document allows chains: sugar is both a cause (of vessel damage) and an effect (of liver fat and lost islet cells). L18 and L19 are the kind of cross-system link you asked about: his smoking and his diabetes both shaped how he got and recovered from pneumonia.

### 8.3 Dials

| id | Label | Now | Range | Kind | Moves |
| --- | --- | --- | --- | --- | --- |
| hba1c | Blood sugar (HbA1c) | 8.4 % | 5.0 to 12.0 | marker | f1, f2, and through links f4, f9, f10, f12, f22 |
| ldl | LDL cholesterol | 165 mg/dL | 50 to 250 | marker | f4, then f6, f7 |
| pressure | Blood pressure (upper) | 148 mmHg | 100 to 190 | marker | f3, then f5, f8 |
| smoking | Years smoked | 20 | 0 to 45 | habit | f16, f17, f19, f4, then f18, f20 |
| quit | Stopped smoking | no | no or yes | habit | Stops f16, f19 worsening; f17 partly reverses |
| waist | Waist | 104 cm | 75 to 130 | marker | f14, then f15, f1 |
| recovery | Weeks since pneumonia | 12 | 0 to 26 | time | f21, f22, f23 |
| ahead | Years from now | 0 | 0 to 20 | time | Every finding marked getting-worse |

The dials above are "who he is" dials, apart from `quit`, `recovery` and `ahead`, which are "from now on" dials. Treatment dials, all "from now on":

| id | Label | Now | Range | Moves |
| --- | --- | --- | --- | --- |
| statin | Cholesterol medicine | off | off, standard, high | Lowers the `ldl` dial; f4 stops growing and partly reverses |
| metformin | Metformin dose | 2000 mg | 0 to 2550 mg | Lowers `hba1c`; with it f1, f2 and the sugar links |
| insulin | Insulin added | off | off or on | Lowers `hba1c` further; stands in for lost islet cells (f13) |
| pressure-med | Blood pressure medicine | 1 medicine | 0 to 3 medicines | Lowers `pressure`; f3 falls, f5 and f8 stop worsening |
| activity | Daily steps | 4,200 | 1,000 to 15,000 | Lowers `waist`, `hba1c` and `pressure` a little each |

In addition every finding in 8.1 has its own direct dial for strength.

### 8.4 Live

Heart rate from the band drives the heartbeat. Breathing rate drives the breath. Steps drive muscle and blood flow. Sleep state gives the body a resting look.

### 8.5 Tour

1. **The whole man.** "This is a 55-year-old man. Three things shape his body: ten years of diabetes, twenty years of smoking and raised blood pressure."
2. **His blood** (f1, f2). "His blood carries about twice the usual sugar. It coats his red cells and makes the blood slower and stickier."
3. **A coronary artery** (f4, f5, f6). "Sugar, cholesterol, smoke and pressure have all worked on this wall. Fat has settled inside it and the channel is narrower. This is what is typical for his history; he has not had a heart scan."
4. **The sugar link** (L1, L8, L9, L10). "The same sugar reaches the smallest vessels everywhere. His eyes, kidneys and feet already show it."
5. **His airways and air sacs** (f16 to f20). "Twenty years of smoke have stained and swollen the airways and broken down some of the air sacs."
6. **The right lower lung** (f21, f22, f23, L18, L19). "Three months ago this part filled with fluid from pneumonia. It is clearing, slowly, because damaged airways and high sugar both hold healing back."
7. **The dials.** "Now turn a dial and see what would change."

### 8.6 Not yet drawable

| Nearest place | What is known | Why it does not fit |
| --- | --- | --- |
| hippocampus, brain-cortex | Memory screening 24 of 30; his wife reports forgetfulness | No scan, so no tissue finding. Memory is function of a kind the lists do not cover yet. |
| whole-body | Sleeps under 6 hours, waking often | A behaviour over time, not a state of tissue |
| heart-wiring | Low heart rate variability (22 ms) | Could become `signal-slowed` on the vagus nerve once that mapping is reviewed |

## 9. What the prototype draws, and open questions

### 9.1 Coverage for the prototype

The prototype agreed on is five things: blood under high sugar, a coronary artery wall, smoked airways and air sacs, the recovering lobe, and the sugar link. Against his 25 findings, that means three levels of drawing.

| Level | Findings | What is built |
| --- | --- | --- |
| **Full tissue scene** | f1, f2 (blood); f4, f5, f6 (coronary artery); f16, f17, f18 (airway); f19, f21, f22, f23 (air sacs) | Three scenes: fluid with cells, tube with a wall, cluster of sacs. Twelve place and change pairs. |
| **Organ level only** | f7, f8 (heart), f15 (liver), f14 (fat), f10, f11 (kidneys), f13 (pancreas), f20 (lungs) | A visible change on the organ and a sentence |
| **Marker and sentence** | f3, f9, f12, f24, f25 | A pin with the sentence and its basis |

Links drawn in the prototype: L1 to L6 in full (the sugar and artery chain to the heart), L14 to L19 in full (smoke and the pneumonia), the rest as simple lines.

So all 25 findings appear from the first version, 12 of them at full depth. Nothing he has is hidden because its scene is not built yet.

### 9.2 Checks that go with this spec

- **Validation** (5.8) runs on every document.
- **Picture sheets:** each of the 12 full pairs at strength 0, 0.5 and 1, and every pair of changes on the same place together at 0.8. The artery has three changes, so three pairs; the air sacs have four, so six pairs.
- **Question test:** ten questions about this man with answers taken from sections 7 and 8, asked of someone who has only seen the screen. For example: "Which two habits or conditions slowed his recovery from pneumonia?" "Has his heart been scanned?" "Name two places his high sugar has already damaged."

### 9.3 Open questions for you

1. **Does the default man feel right?** Answered: yes. He stays unwell so there is something to test, and the dials must be able to turn him into a healthy man (6.8).
2. **Dials for treatment.** Answered: yes, this is a demo. Added in 8.3.
3. **How strong is a strength?** Answered: three described levels as anchors, with strength still a continuous number that dials control (3.3 and the direct dials in 6.8).
4. **Who reviews the medicine?** Still open. For the demo, rules and strengths are marked "not reviewed" on screen.

### 9.4 What happens to this spec

Once you are happy with it, the lists and the format become data files in the repository, his document becomes the first test input, and this page stays as the readable version.
