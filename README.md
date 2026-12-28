# BioSim

What happens to a bite of food after you swallow? In BioSim you can watch the stomach squeeze, open its wall, look down the passage and follow the meal through the intestinal lining. Then change the conditions and see where that same meal ends up.

[Explore the body](http://localhost:3016/body/) · [Guided tours](docs/TOURS.md) · [Experience principles](docs/VISION.md) · [Build plan](docs/BUILD.md) · [System coverage](docs/COVERAGE.md)

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open [Body](http://localhost:3016/body/) or the root address. The links here point to the local server. [Pulse](http://localhost:3016/pulse/) opens the heart lab. The earlier [Atlas](http://localhost:3016/atlas/) remains available.

## Try one investigation

Start with the live body. Switch to **Meal**, tap the circle that shows the stomach, then its name to open the working cutaway. The clock can stay at minute 24 while you watch one squeeze. **Back to body** returns to the same view. **All controls** shows the readings, layers and inputs. Examples throughout this guide use synthetic data.

| Start | What to do | What to look for |
|---|---|---|
| [Start at the stomach](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=12&organ=stomach&scope=body) | Choose **Bite arriving**. Tap the falling group and change to **Cutaway**. Return to the body to see **Mixing** at the original time. | A group enters, the liquid rises and ripples, and the same portions appear in the section. Under Water choose **Sip arriving**. |
| [A meal at minute 24](http://localhost:3016/body/?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body) | Use the grid beside **Enter stomach** and choose **Look down the stomach**. Try **One wave**, then return to the body. | Food moves back as the outlet closes. A portion passes onward when it opens. Advance to minute 60 to see how much is left. |
| [Inside the throat](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow&swallow=42&pose=.5793,.1303,.8047,0,0,0&angle=throat&cut=92&still=1) | Choose **Slow replay**. Tap the epiglottis and choose **Look up from airway**. | See the vocal folds meet, the mouthful pass behind the airway and the folds part. |
| [A bite reaches the stomach](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow&swallow=239&pose=-.8077151,0,.589573,0,0,0&angle=entrance&cut=86&still=1) | Open and close the wall, choose **Entry** on the clock and try **Late opening**. | Compare the bite above the closed inlet with its arrival in the stomach. |
| [Inside the first bend](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway&angle=in-bend&pose=0,0,1,0,0,0&phase=.257&still=1&cut=100) | Play the local food control. Choose **Ducts** on the replay and select the papilla. | See digestive fluids meet the meal. Choose **Show section** at the same instant to see where they came from. |
| [Select one villus](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-26947&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100) | Choose **Follow uptake**. Compare sugar and fat at the far side of the lining. | Blood and lymph take different routes. **Back to bend** returns to the original spot. |
| [Sugar and insulin](http://localhost:3016/body/?case=meal&dose=75&food=mixed&t=120&watch=insulin&compare=sensitivity&pair=1) | Select **Carriers** and **New stores**. Compare the rows and enter either sample. | Can the pancreas send a stronger signal while muscle stores less of the meal? |
| [Breathing during exercise](http://localhost:3016/body/?case=run&dose=60&t=48&watch=oxygen) | Open **Paths → Oxygen**. Follow the same instant from a breath to an air sac, through blood and into a muscle. [Blood split](http://localhost:3016/body/?case=run&dose=60&t=48&organ=vessels&view=activity~all) compares flow to different organs. | Compare oxygen delivered with oxygen used. Try lower hemoglobin. |
| [What powers a step?](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=stride~body) | Select **Calf → Legs**. Scrub to heel rise, then try **Veins → Calf view → Inside**. Compare with standing after minute 20. Try [two valves after release](http://localhost:3016/body/?case=run&dose=60&t=48&organ=muscle&view=duplex~stride!body!popliteal!veins-4). | When does the passage inside the calf open, and where does blood go next? |
| [Press a fingertip](http://localhost:3016/body/?case=run&dose=60&t=48&organ=brain&view=fingertip~touch) | Compare both endings under **Press** and **Hold**, then **Follow touch**. At the final step switch hands. | Which ending still responds during the hold? Which fold of the brain receives the signal? |
| [One drink](http://localhost:3016/body/?case=drink&dose=600&t=120&watch=adh) | Compare a smaller drink and inspect the kidney duct. | Watch the change in water recovery, then check how much has collected in the bladder. |
| [A hot day](http://localhost:3016/body/?case=heat&dose=36&t=192) | Choose [Sweat signal](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=heat-path~body). Tap the [forearm](http://localhost:3016/body/?case=heat&dose=36&t=192&organ=skin&view=surface~230,1013,23), then choose **Close-up**. Compare 75% and 25% evaporation. | Compare the sweat that cools the body with the liquid that runs off. |

Select a part to see it in place. Its neighbors fade. When a map pin appears beside **Enter**, it selects a related organ at the same instant. Try the lungs, then heart, then muscles. **Enter** or a close-up moves the camera. **Views** beside Enter opens related scenes for this experiment. Inside the organ, the same grid button stays with the camera controls. **Explore** or `/` searches all areas. Try **mitral**, **vocal cords**, **pepsin** or **taste bud**. **Examples** starts a fictional case. **This experiment** keeps the current inputs and time. **Paths** connects the organs involved in a process.

Use the arrows near the zoom controls to retrace your steps. Earlier angles and cuts return. Deliberate time or input changes persist. A local replay can pause the wider experiment to show a single action at another time scale. **Link to this view** saves a synthetic scene and angle.

[More tours](docs/TOURS.md) include circulation, organs at work, sensory organs, movement, immune activity, hormones and pelvic anatomy.

## What the simulation can tell you

The current experiments use synthetic inputs. The [body model](docs/PHYSIOLOGY_MODEL.md) computes quantities shared across organs. Anatomical surfaces come from several reference datasets. Small structures, colors, movements and many local replays are illustrative. See [anatomy and animation](docs/PHYSICAL_ANATOMY.md) and the [known gaps](docs/BUILD.md#coverage-and-work-to-build).

An observation carries only the detail it supports. For example, choose **Inputs → Artery → LDL alone**. Switch to **With a scan** and select **Open artery**. A localized change in the artery requires separate information about that artery. These examples are educational and cannot establish a person's anatomy, diagnosis or treatment.

## Work on BioSim

Begin with the [build checkpoint](docs/BUILD.md) and [design principles](docs/VISION.md). The [system inventory](docs/COVERAGE.md) links each area to a working investigation. Earlier implementation notes cover [PRs 400–677](docs/IMPLEMENTATION-400-677.md) and [work through PR 399](docs/IMPLEMENTATION.md).

### Images for Explore

Links work immediately. With OffscreenCanvas and WebGL, a background worker can render the current experiment's two main entry views and the nine featured scenes on demand. The shortcut layout stays fixed while they load. For the full illustrated catalog, start the server, install Playwright Chromium and use a new output path outside the checkout. These commands render the built-in fictional examples and rebuild the app with an on-demand gallery.

```sh
npm run build:activities -- /tmp/biosim-activities.json
BIOSIM_GALLERY=/tmp/biosim-activities.json npm run build
```

Rerunning the first command with the same path resumes from its adjacent `.frames` directory. Choose a fresh filename to replace older views after changing the models. Use `BIOSIM_URL` for a different local server. The smaller `npm run build:previews -- /tmp/biosim-previews.json` still covers the first nine. Only the example canvases enter the gallery. The activity builder also renders the steps in Paths and the round body close-ups through their live cameras. Rebuild with a fresh output path after changing the framing. The close-ups distinguish a drink from a meal and show the selected nutrient at the villus. Each still says Preview until the live section is ready. The numbers alongside them follow the current run. Production builds split the generated WebP stills into individual files. The body can show two at a time without downloading the full gallery. Where a preview is unavailable, the same shortcut works with an illustrated symbol.

## Check

```sh
npm run check
npm run test:body
npm run test:pulse
npm run test:physiology
npm run test:anatomy
```

For browser checks, install Playwright Chromium. With the local server running, exercise all three routes.

```sh
BIOSIM_URL=http://localhost:3016/body/ npm run test:body:browser
BIOSIM_URL=http://localhost:3016/body/ npm run test:oxygen:browser
BIOSIM_URL=http://localhost:3016/pulse/ npm run test:pulse:browser
```

The full 3D walks benefit from a GPU. The original atlas has its own `npm run test:browser` suite and [verification tools](verify/README.md). The [review checklist](docs/BUILD.md#review-before-claiming-a-route-works) describes the interactions and visual changes to examine beyond those tests.

## Anatomy data

BodyParts3D 4.0 with 34 additive 4.3 thyroid, parathyroid and cranial venous meshes, 18 more 4.3 nervous system surfaces for the touch replay and five 3.0 lung lobe reference surfaces. The 4.0 archive is CC BY 4.0. The additional packages carry CC BY-SA 2.1 Japan terms. Full credits are in [ATTRIBUTION.md](public/ATTRIBUTION.md). Geometry rebuild scripts are in `scripts/` (`convert-anatomy.py`, `optimize-anatomy.mjs`, `compress-models.mjs`).

The eight hearing surfaces come from [OpenEar ZETA](https://zenodo.org/records/1473724) under CC BY 4.0. Rebuild with `uv run scripts/ear/prepare.py`. The coiled sensory partition is an illustrative fit.

The separate female pelvis uses Human Reference Atlas surfaces under CC BY 4.0. The [asset credits](public/ATTRIBUTION.md) also cover molecular structures, provenance and rebuild steps.

## License

Application code is MIT. Anatomy data keeps its separate terms, including CC BY 4.0 and CC BY-SA 2.1 Japan. The adapted Z-Anatomy nerve atlas, its two conversion scripts and derived illustrations are CC BY-SA 4.0. See [credits and source versions](public/ATTRIBUTION.md#peripheral-nerve-atlas).
