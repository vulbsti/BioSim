# "BioSim concept" interactive mock-up (artifact) — content summary

- Link (owner-only, utkarsh): https://claude.ai/artifact/VZB9ZuxC7LF1spRJj5EYqr (artifact id e73defd6-ca94-44a0-a861-54966b842035), version 1795086010-3dba, 846 lines of self-contained HTML/canvas/JS, made 2026-11-19 in the rethink thread.
- The full HTML was not copied here, to keep the branch light. Another agent with the artifact tools can `read_artifact` it. Everything below is the knowledge it encodes, as a summary.

## Sections
1. **Two engines.**
   - Inputs (lab reports, history, devices) go to the **Analyser**. It is language-model based, "later, separate", and writes the **Body state document**.
   - The **Visualiser** ("this project") draws only what the document says, as body, organ and tissue views with dials.
   - A live band (heart rate, breathing) streams to both. "The document is the only hand-off. Anything the visualiser shows can be traced back to a line in it."
2. **Try the visualiser, using the default man.**
   - He is about 55, with T2D for 10 years (HbA1c 8.4), 20 years of smoking, pneumonia in the right lower lung 3 months ago, LDL 165, and raised BP.
   - A body outline SVG has 5 pins: 1 Blood, 2 Coronary artery, 3 Sugar link, 4 Airway, 5 Air sacs (right lower).
   - A canvas close-up has tabs and a 5-stop "Play tour" (4.5 s per stop). A live heart rate pulse of about 78 bpm is simulated.
   - 5 dials:

     | Dial | Range | Default |
     |---|---|---|
     | HbA1c | 5–12 | 8.4 |
     | LDL | 70–220 | 165 |
     | Smoking years | 0–40 | 20 |
     | Years with diabetes | 0–25 | 10 |
     | Pneumonia recovery % | 0–100 | 40 |

   - A "Back to the default man" button resets the dials.
   - A live body state document panel highlights the lines each dial moves.
3. **Small visual language.** Conditions are recipes made of places (about 50), changes (about 20) and carriers (about 6). The four recipes are listed below. Scaling argument: about 200 parts (20 changes × 10 scene families), against thousands of hand-made renders.
4. **Scene families (10):**
   - Tube with a wall (arteries, veins, airways, gut; used twice in the demo)
   - Cluster of sacs (lungs)
   - Filter (kidney)
   - Sheet of cells (liver, pancreas)
   - Bundle of fibres (heart, muscle, nerve)
   - Fluid with cells (blood)
   - Lattice (bone)
   - Layered brain tissue
   - Folded lining (stomach, gut)
   - Valve or flap
5. **Three zoom levels:** body (findings and links), organ (changes visible to the eye), tissue (where the change happens).
6. **Build order and risks.**
   - Build order:
     1. Paper spec.
     2. One tube scene, judged for looks (this became the artery look test).
     3. Five pieces with dials, link and tour.
     4. Widen.
   - Risks:
     - Look.
     - Truth of the response rules (needs sources and a medical reviewer; the formulas are placeholders).
     - Over-reading (people may take a picture as a scan of themselves).
     - Function-only conditions (mood, pain) don't fit the language.

## Placeholder strength formulas (illustrative, monotone; NOT medical)
```
s=clamp((HbA1c-5)/7)  l=clamp((LDL-70)/150)  k=clamp(smoke/40)  dmF=clamp(dm/15)  r=recov/100
sticky=s
coat=clamp(s*(0.35+0.65*clamp(dm/10)))
deposit=clamp(0.5*l+0.34*s*dmF+0.16*k)
thick=clamp(0.5*deposit+0.35*s*dmF+0.15*k)
stiff=clamp(0.55*s*dmF+0.3*deposit+0.15*k)
narrow=clamp(0.85*deposit+0.15*thick)
link=clamp(1.6*s*dmF)
flow=clamp((narrow-0.15)*1.25)
stain=k^0.8  inflam=clamp(0.85*k)  sacLoss=clamp((smoke-5)/35*0.85)
fluid=clamp((1-r)*0.95)  heal=r  scar=clamp(0.06+0.12*r)
```

## Mock body state document (as rendered)
FINDINGS. Each finding has place · change · strength · for · rests on.

| # | Place | Change | For | Rests on |
|---|---|---|---|---|
| f1 | blood | stickier fluid | dm yrs | measured (HbA1c) |
| f2 | red cells and proteins | sugar coating | dm yrs | typical for this history |
| f3 | coronary artery wall | deposit | dm yrs | typical (LDL) |
| f4 | coronary artery wall | wall thickening | dm yrs | typical |
| f5 | coronary artery wall | stiffening | dm yrs | typical |
| f6 | coronary artery channel | narrowing | dm yrs | inferred |
| f7 | heart muscle | reduced flow | dm yrs | inferred |
| f8 | airway lining | staining | smoke yrs | typical |
| f9 | airway lining | swelling and inflammation | smoke yrs | typical |
| f10 | air sacs, both lungs | wall loss | smoke yrs | typical |
| f11 | air sacs, right lower lung | fluid filling (fading) | 3 months | inferred (discharge note) |
| f12 | air sacs, right lower lung | healing | 3 months | inferred |
| f13 | air sacs, right lower lung | scarring | 3 months | typical |

LINKS: L1 runs from blood sugar (f1) to the coronary artery wall (f3, f5), then to heart muscle (f7). Carrier: blood; time scale: years. Text: "Sugar carried in the blood slowly coats and stiffens the coronary artery wall, helping deposit build up, so less blood reaches the heart muscle."

DIALS move these findings:

| Dial | Moves |
|---|---|
| HbA1c | f1–f7, L1 |
| LDL | f3–f7 |
| smoking | f3, f8–f10 |
| diabetes years | f2–f7, L1 |
| recovery | f11–f13 |

LIVE: band.heart_rate drives the heartbeat; band.breathing drives breathing.
TOUR: blood → coronary artery → sugar link → airway → air sacs.

## Recipes shown
- **Smoked lungs:** airway lining staining + inflammation; air sacs wall loss. Arrives by air.
- **Pneumonia recovery:** air sacs of the right lower lung fluid filling (fading) + healing + a little scarring.
- **10 yrs T2D:**
  - blood stickier + sugar coating
  - small vessels of eye, kidney and nerve wall thickening
  - large arteries deposit + narrowing
  - pancreas islets cell loss
  - liver fat build-up
- **Sugar → heart (link):** blood (sugar) → carried by blood → coronary wall deposit + stiffening over years → heart muscle reduced flow.
