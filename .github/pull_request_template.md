<!-- For simulator work, see docs/VISION.md and the current checkpoint in docs/BUILD.md. Mark out-of-scope checks N/A and state what remains unverified. -->

## Investigation

Which process can someone follow now? Which input changes it, where is the consequence visible and what remains illustrative?

- [ ] Selection keeps spatial context. Enter and Back preserve the experiment.
- [ ] Compared matched views and motion. Checked the effect on a connected structure.
- [ ] Updated the build checkpoint with the latest evidence, gaps and next action.

## What changes on screen

<!-- One or two sentences a non-medical person would understand. -->

## Gate A: it works as intended

- [ ] Verification report attached (`npm run verify`, verify-report/index.html)
- [ ] Cards for this change written before building it, and passing (A1, A2)
- [ ] Direction rows added or still passing (A3)
- [ ] Importers: round trip within the stated margin (A4)
- [ ] New anatomy: containment passes and four-angle shots look right (A5)
- [ ] Five-second test done by someone who did not build it (A6)

## Gate B: it serves the goal

1. Which measured input does it use, or which inside-the-body question does it answer?
2. Can a non-medical person understand it without the docs?
3. Where does it show on the body or brain?
4. Does it change visibly when its input changes? (rest/change pair)
5. Does it duplicate anything already on screen?
6. What does it cost? (lines, MB downloaded, controls on screen)

## What this deletes

<!-- Every PR lists what it removed. -->
