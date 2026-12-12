# Thread: "Gather published sample health data" (originally "Personal data import", reset plan steps 3–5)
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4TnyswJNdXFRgNff5N3XunA
- Active 2026-10-27 → 2026-11-11 (resolved 2026-11-18). Cloud container + device session for uxserver downloads.
- Branches: claude/project-thread-l1haom and claude/project-thread-l1haom-data (both pushed, **no PR**, utkarsh said KEEP both). Shared-folder outputs: personal-data/day-replay.png, intake-page.png, published-data-checks.md (copied to handoff/shared-folder/).

## Phase 1 (2026-10-27): personal import
- Parsers: CGM (Libre, Dexcom, plain CSV; mg/dL or mmol/L); blood panel (16 tests, units, ranges, pasted text, FHIR); band (Apple Health export.xml streamed, Oura, CSV). All in-browser.
- Personal baseline with plain-language reasons; day replay infers meals from glucose rises, sleep/exercise from band. Organ card says what your data says.
- Finding: on test day meals found within 5 min and ~4 g, but **engine under-responds**: +10–15 mg/dL vs measured +32–54 (A4 gap; handed to engine thread).
- utkarsh asked for a separate data route: built `intake/` Node backend (`npm run intake`, port 3020) and `/intake/` page; parsers first, Claude (claude-opus-5-5, structured JSON) for PDFs/photos/free text/unknown CSV. **Needs ANTHROPIC_API_KEY where it runs** — only tested with a stand-in.
- Sample data: real Hall et al. 2018 Dexcom traces + logged breakfasts (CC BY 4.0, via iglu raw GitHub); made-up band + lab PDF for persona "Sam". Meals found within 10 min of each visible logged breakfast. 38 tests.

## Phase 2 (2026-10-29): on hold → published samples
- utkarsh: "Personal data import is something we will do later on: Right now find samples of data people have published online and use that as base."
- Cloud container cannot reach PhysioNet/CDC/Zenodo/Figshare (403) → Remote Control on uxserver.
- **Failure:** first Remote Control card expired unanswered (2026-10-29 → 2026-11-11). Re-requested after utkarsh allowed downloads.
- Extract 24.9 MB on branch l1haom-data: CGMacros (6 people; **CC BY-NC-SA 4.0**), BIG IDEAs Lab (2), Fitabase Fitbit (3 users), NHANES 2017-18 labs (300 adults, public domain), Shanghai T1DM/T2DM (6). SOURCES.md lists licences. Nothing needed a login.
- Decision card "Push the published-data extract to GitHub, including CGMacros?" → utkarsh chose **Push everything**.
- **Friction:** push on device stopped for permission again after card tap; utkarsh: "go ahead what are you waiting on?"
- 17 sample people (1.2 MB): 3 healthy, 3 prediabetes, 5 T2D, 3 T1D, 3 band only; picker in Your data panel with credits.
- Meal finding vs 435 logged meals with visible rise: 81% found, median 0 min off; **carb estimates from curve useless** → logged carbs used.
- Baseline recalibrated on NHANES (it first read most ordinary adults as insulin resistant): median 0.98 typical; C-peptide added so T1D reads as pancreas problem.
- Replay vs measured on 14 people: healthy/prediabetes within 11–20 mg/dL; **diabetic days 34–79 mg/dL off** (engine fasting glucose fixed ~90, no insulin-dose action). 42 tests pass, pushed (l1haom at 5532759).
