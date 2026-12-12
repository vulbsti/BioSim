# BioSim: checks against real people's published data (2026-11-11)

Branch `claude/project-thread-l1haom` (same as `claude/project-thread-l1haom-data`, commit 5532759). It is not merged; simulate was merged into it cleanly.

## What was built
- **17 sample people** in `public/samples/people/` (1.2 MB), built from `data/published/` by `scripts/personal/published-people.ts`:
  - 3 healthy, 3 prediabetes, 5 type 2 and 3 type 1 people, plus 3 people with band data only.
  - Sources: CGMacros, BIG IDEAs Lab, Shanghai T1DM/T2DM and Fitabase Fitbit.
  - Each person carries their dataset's credit and licence. CGMacros people stay CC BY-NC-SA 4.0.
- **The "Your data" panel** has a "Try a real person's published data" picker. It shows who the person is and the credit, and any of their days can be replayed. The replay starts the body from that person's own baseline.
- **Checks** are in `tests/published.test.ts`, which runs in `npm run test:physiology`. All 42 tests pass.

## Results
| Check | Result |
|---|---|
| Meal timing: meals found from the glucose curve against 435 logged meals that show a rise (14 people) | 352 found (81%). Median offset 0 min; the middle half are 11 min early to 10 min late. |
| Outlier | CGMacros 005: the sugar rises about 75 min after each logged time, which looks like a clock offset in the data. |
| Meal size: carbs guessed from the size of the rise against logged carbs | No real relationship (r about 0). Replays use logged carbs where they exist. Meals logged without carbs (Shanghai) take their size from the curve. |
| Blood-test baseline on 300 NHANES 2017-18 adults (before the fix) | Read most ordinary adults as insulin resistant: median sensitivity 0.38. |
| Blood-test baseline (after recalibrating) | Normal HbA1c: median 0.98. Prediabetes: 0.76. Diabetes: 0.58, about half, as clamp studies find. |
| Type 1 | C-peptide was added, so type 1 now reads as a pancreas that makes little insulin, not as slow muscles. |
| Replay against the measured curve (A4), healthy and prediabetes people | The model stays within 11-20 mg/dL on average. Peaks are close, for example measured 99-151 against model 91-152. |
| Replay against the measured curve (A4), diabetes | 34-79 mg/dL off. |

## Why diabetic replays are off (for the engine)
1. **Fasting sugar.** The engine's fasting sugar stays near 90 mg/dL whatever the person's params are. People with diabetes sit at 120-250 all day, and no parameter moves that level.
2. **Insulin doses.** Insulin-treated patients (Shanghai 1003, 1007 and 2000) have their doses logged, but the engine has no insulin dose action. Without the injections the model overshoots to about 300 mg/dL.
3. **HOMA-B double counting.** Passing a HOMA-B above typical made the model fit worse, because it counted the pancreas's extra effort twice. Only a shortfall is passed on now.
