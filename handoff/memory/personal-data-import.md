---
name: personal-data-import
description: Where personal data import (CGM, blood panel, band; reset plan steps 3-5) lives and what was agreed with the engine thread (2026-10-27)
---

Started 2026-10-27 in thread "Personal data import", branch `claude/project-thread-l1haom` (off the cleanup branch claude/project-thread-iyxw9i, draft PR #9). Code in `app/personal/` (parsers, baseline, day replay, YourData panel), tests in tests/personal.test.ts with fixtures in tests/fixtures/personal/.

Agreed with thread "Engine pruning and hormone particles" (branch claude/project-thread-n1xlu1): engine adds `BodyState.params: PersonalBaseline` with keys insulinSensitivity, betaCellResponse, metabolicRate, kidneyClearance, oxygenCarrying (multipliers, 1 typical), restingHeartRate (bpm, 72), autonomicTone (-1..+1, 0); `createBody(params?)`. Sim time 0 = 08:00 (CLOCK_START_HOUR). Sleep is passed as inputs.sleep environment events, exercise from steps/workouts as inputs.exercise; no sleepDebt param.

Open: replay through the current engine under-responds to meals (model +10-15 mg/dL vs measured +32-54), the A4 gap; engine thread owns that.

**How to apply:** match those param names; once the engine branch lands, pass personalBaseline(data).params into createBody for replays. Related: [[biosim-review-2026-09-28]].

2026-10-27 (later): utkarsh asked for a separate data route. Built `intake/` (Node backend, `npm run intake`, port 3020, Vite proxies /api) and page `/intake/`; parsers first, Claude (claude-opus-5-5, structured JSON) only for PDFs/photos/free text/unknown CSV columns. Needs ANTHROPIC_API_KEY where it runs (asked the user). Sample data in public/samples/personal/ (real Hall et al. 2018 Dexcom traces + logged breakfasts, CC BY 4.0, via iglu raw GitHub files; band and lab report made up for persona "Sam").

2026-10-29: utkarsh put personal data import ON HOLD; for now use samples people published online as base data. Container can only reach raw.githubusercontent.com (PhysioNet/CDC/Zenodo/Figshare/Kaggle 403), so downloads go through a Remote Control session on uxserver, extract pushed to branch `claude/project-thread-l1haom-data` under data/published/. Chosen: CGMacros (PhysioNet; CGM+Fitbit+meals+labs same people), NHANES 2017-18 labs, Fitabase Fitbit (Zenodo 53894), BIG IDEAs Lab, Shanghai T1DM/T2DM if licence OK. Keys on uxserver bashrc: CLAUDE_API_30 (Claude 5.5 models) and OPENCODE_GO (model muse-spark-1.3-contributor). [values not copied]

2026-11-11: user approved pushing the published-data extract (incl. CGMacros NC-SA) and merging. Branch claude/project-thread-l1haom (= -data) at 5532759 has data/published/, 17 sample people in public/samples/people/ (built by scripts/personal/published-people.ts), a picker in the Your data panel, simulate merged in, replay starts from personalBaseline params. Baseline recalibrated on NHANES (TYPICAL_HOMA_IR 2, power -0.6; HOMA-B only passed as shortfall, cap 1; C-peptide analyte). Findings in /mnt/project-files/biosim/published-data-checks.md (copied to handoff/shared-folder/): meal timing good, carb-from-rise useless, diabetic replays off because engine fasting glucose is fixed ~90 and there is no insulin-dose action. Not yet a PR.
