import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { regions, organs } from "../../app/body/organs";
const url = process.env.BIOSIM_URL || "http://localhost:4173/body/";
const args = ["--use-angle=" + (process.env.BIOSIM_GL || "gl-egl"), "--enable-unsafe-swiftshader"];
const browser = await chromium.launch({ args });
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 200));
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const click = (name: string) => p.getByRole("button", { name, exact: true }).first().click();
  const ready = () => p.waitForSelector(".whole[data-updating=false]");
  const heading = async (text: string) => p.locator("h1").filter({ hasText: text }).waitFor();
  await p.goto(new URL("/", url).href);
  await p.waitForFunction(() => Number(document.querySelector(".bodyScene")?.getAttribute("data-flow")) > 0);
  await click("All controls");
  await p.locator(".bodyScene:not(.maximized) canvas").waitFor();
  await p.waitForTimeout(600);
  const mainPose = await p.locator(".bodyScene canvas").getAttribute("data-camera");
  await click("Less hemoglobin");
  await ready();
  await heading("Same effort");
  assert.match(await p.locator(".measures b").first().innerText(), /134 mL/);
  assert.match(await p.locator(".bindingKey").innerText(), /93.8%/);
  await click("Explore");
  const shelf = p.locator(".sceneShelf .destination");
  await shelf.first().waitFor();
  assert.ok((await shelf.count()) >= 7);
  assert.match((await shelf.first().getAttribute("href"))!, /case=meal.*view=cutaway/);
  const all = await p
    .locator(".discoveries .destination")
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")));
  assert.equal(new Set(all).size, all.length, "One link per activity");
  await click("Senses");
  assert.ok(await p.locator('[data-scene="ear"]').isVisible());
  await click("All scenes");
  const look = p.getByLabel("Search activities");
  await look.fill("kick");
  assert.equal(await p.locator(".explorer .destination").count(), 2);
  await look.press("Escape");
  await p.locator("dialog.explorer").waitFor({ state: "hidden" });
  assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), mainPose);
  await p.keyboard.press("/");
  await click("This experiment");
  {
    // The browser queues dialog.close. A quick second open can precede the event.
    await p.evaluate(() => {
      const dialog = document.querySelector<HTMLDialogElement>("dialog.explorer")!;
      dialog.addEventListener(
        "close",
        () => {
          dialog.dataset.reopened = String(dialog.open);
        },
        { once: true },
      );
      dialog.close();
      document.querySelector<HTMLButtonElement>("button.discover")!.click();
    });
    await p.locator('dialog.explorer[data-reopened="true"]').waitFor();
    await click("This experiment");
    const query = p.getByLabel("Search activities");
    await query.fill("red cell");
    await p.locator(".explorer .destination").first().filter({ hasText: "Step inside a red cell" }).waitFor();
    await query.press("Enter");
    await p.locator("canvas[data-tissue=hemoglobin]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.ok(p.url().includes("compare=hemoglobin"));
  }
  await click("Whole body");
  await p.locator("canvas[data-tissue=hemoglobin]").waitFor({ state: "hidden" });
  await p.waitForTimeout(600);
  await click("Body inputs");
  assert.match(await p.locator(".inputsPanel").innerText(), /10.5 g\/dL/);
  await click("Ferritin alone");
  await click("Apply here");
  await ready();
  await heading("ferritin");
  assert.match(await p.locator(".comparison strong").innerText(), /^0 mL/);
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), mainPose);
  await click("Body inputs");
  await click("Artery inputs");
  await click("Apply here");
  await ready();
  await heading("Can LDL");
  await p.locator(".comparison strong").filter({ hasText: "0 % of need" }).waitFor();
  await click("Add scan");
  await ready();
  await heading("branch keep up");
  assert.match(await p.locator(".measures b").first().innerText(), /64 % of need/);
  const scanMoment = await p.getByLabel("Experiment time").inputValue();
  await p.getByRole("link", { name: "Open artery" }).click();
  await p.locator('canvas[data-view="Artery"]').waitFor();
  assert.match(await p.locator(".finding").innerText(), /60% diameter/);
  await p.locator(".supply").filter({ hasText: "64% of need" }).waitFor();
  await p.locator("#narrow").fill("30");
  await p.locator(".finding").filter({ hasText: "what-if" }).waitFor();
  await click("Restore scan");
  await p.locator(".supply").filter({ hasText: "64% of need" }).waitFor();
  await p.getByRole("link", { name: "Body" }).click();
  await ready();
  await heading("branch keep up");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), scanMoment);
  await click("LDL only");
  await ready();
  await heading("Can LDL");
  await click("Undo · reference inputs");
  await ready();
  // Each experiment should work from its visible controls and survive a round trip.
  await click("Try lighter effort");
  await ready();
  assert.equal(await p.locator("#dose").inputValue(), "30");
  assert.match(await p.locator(".readout span").innerText(), /60%/);
  await p.locator('button[title="Heart rate"]').click();
  await p.locator(".tag.marked[aria-label=Heart]").waitFor();
  await click("See recovery · 20:30");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "123");
  await click("Heart");
  await click("Whole body");
  assert.equal(await p.locator(".readout b").innerText(), "Heart rate");
  await click("Meal");
  await ready();
  await click("Add a walk");
  await ready();
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  await p.getByLabel("Experiment time").fill("60");
  assert.match(await p.locator(".bar").last().innerText(), /Meal only/);
  await click("After walk · 50 min");
  await click("Before walk · 20 min");
  assert.match(await p.locator(".comparison strong").innerText(), /^0\.0 /);
  await click("Walking · 30 min");
  assert.match(await p.locator(".comparison strong").innerText(), /^-/);
  await p.getByLabel("Inspect an organ").selectOption("heart");
  const walkingPulse = await p.locator(".measures b").first().innerText();
  await p.getByText("Inspect this heartbeat").click();
  await p.waitForSelector("canvas[data-view=Heart]");
  assert.equal(await p.locator(".metrics > div:nth-child(2) b").innerText(), walkingPulse.split(" ")[0]);
  await p.getByRole("link", { name: "Body" }).click();
  await heading("Heart");
  await click("Whole body");
  await heading("walk after eating");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "60");
  await click("Undo · meal only");
  await ready();
  await click("Weaker insulin action");
  await ready();
  assert.match(await p.locator(".comparison strong").innerText(), /^\+/);
  await p.locator('button[title="Insulin"]').click();
  await p.locator(".tag.marked[aria-label=Pancreas]").waitFor();
  await p.reload();
  await ready();
  assert.equal(await p.locator(".readout b").innerText(), "Insulin");
  {
    const canvas = p.locator(".bodyScene canvas");
    await p.getByLabel("Experiment time").fill("120");
    await click("Insulin response");
    await p.locator('canvas[data-extent="insulin"]').waitFor();
    await p.waitForFunction(() => document.querySelectorAll("[data-loupe][data-rect]").length === 2);
    const base = await canvas.getAttribute("data-camera");
    const magnifiers = p.locator(".liveTissue");
    const text = await magnifiers.allTextContents();
    assert.ok(text[0].includes("↑") && text[1].includes("↓"));
    await p.locator(".comparisonChain button").first().click();
    assert.equal(await p.locator(".readout b").innerText(), "Portal insulin");
    await p.locator("[data-loupe=liver][data-rect]").waitFor();
    assert.equal(await p.locator("[data-loupe=muscle]").count(), 0);
    await click("Trace arterial insulin");
    await p.locator("[data-loupe=muscle][data-rect]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), base);
    await click("Select muscle");
    await p.locator("canvas[data-preview=muscle]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), base);
    await click("Select pancreas");
    await p.locator("canvas[data-preview=pancreas]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), base);
    await click("Select pancreas");
    await click("Usual");
    await ready();
    assert.ok(!(await magnifiers.allTextContents())[0].includes("↑"));
    await click("Half sensitivity");
    await ready();
    assert.deepEqual(await magnifiers.allTextContents(), text);
    await click("Enter muscle storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    const storage = await canvas.getAttribute("data-camera");
    await click("Membrane");
    await p.locator("canvas[data-tissue=uptake]").waitFor();
    const start = await canvas.getAttribute("data-camera");
    const phase = p.getByLabel("Scrub transporter delivery");
    await phase.fill("58");
    await p.locator('[aria-valuetext="Membranes join"]').waitFor();
    await click("GLUT4");
    await p.locator("canvas[data-target=carrier]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), start);
    const zoom = p.getByLabel("Magnify muscle membrane");
    await zoom.selectOption("transport");
    await p.locator("canvas[data-extent=transport]").waitFor();
    const detail = await canvas.getAttribute("data-camera");
    assert.notEqual(start, detail);
    await phase.fill("91");
    await click("Usual");
    await ready();
    await click("Half sensitivity");
    await ready();
    assert.equal(await phase.inputValue(), "91");
    assert.equal(await canvas.getAttribute("data-camera"), detail);
    await zoom.selectOption("cycle");
    await p.locator("canvas[data-extent=cycle]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), start);
    await click("Back to storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), storage);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Whole body");
    await p.locator('canvas[data-extent="insulin"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), base);
    assert.ok(p.url().includes("watch=insulin") && p.url().includes("compare=sensitivity"));
    await click("Resume motion");
    await click("Digestion");
    await p.locator(".balance").waitFor();
  }
  await click("Water");
  await ready();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator(".quick button[aria-controls=experiment]").click();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  // Compare from an organ, keeping the selection and the moment.
  await p.locator(".quick button[aria-controls=experiment]").click();
  await p.getByLabel("Inspect an organ").selectOption("kidneys");
  await heading("Kidneys");
  const pickedMoment = await p.getByLabel("Experiment time").inputValue();
  await click("Body inputs");
  await click("Apply here");
  await ready();
  await heading("Kidneys");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), pickedMoment);
  await click("Body inputs");
  await click("Remove example");
  await ready();
  await p.locator(".quick button[aria-controls=experiment]").click();
  await click("Try a smaller drink");
  await ready();
  await heading("Kidneys");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), pickedMoment);
  await click("Whole body");
  await p.locator('button[title="Water signal (ADH)"]').click();
  await p.locator(".tag.marked[aria-label=Kidneys]").waitFor();
  assert.match(await p.locator(".mobileCompare").innerText(), /600 mL/);
  await click("Kidneys");
  assert.equal(await p.locator(".readout b").innerText(), "Water signal (ADH)");
  await click("Whole body");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  await p.setViewportSize({ width: 1366, height: 768 });
  await click("Reset");
  await ready();
  await p.locator(".bodyScene[data-state=ready]").waitFor();
  await click("Freeze motion");

  const canvas = p.locator(".bodyScene canvas");
  const first = await canvas.screenshot();
  await click("Vessels");
  await heading("Blood vessels");
  assert.ok(!first.equals(await canvas.screenshot()));
  {
    const trace = p.getByLabel("Trace blood flow");
    const count = async () => Number(await p.locator(".bodyScene").getAttribute("data-flow"));
    await p.locator('canvas[data-lens="Activity"]').waitFor();
    const pos = await canvas.getAttribute("data-camera"),
      all = await count();
    assert.ok(Number.isFinite(all) && all > 0);
    await trace.selectOption("kidneys");
    await p.waitForFunction((n) => {
      const c = Number(document.querySelector(".bodyScene")?.getAttribute("data-flow"));
      return c > 0 && c < n;
    }, all);
    const kidneys = await count();
    assert.equal(await canvas.getAttribute("data-camera"), pos);
    await click("See route");
    await p.locator('canvas[data-extent="route:kidneys"]').waitFor();
    await p.waitForTimeout(450);
    const zoom = await canvas.getAttribute("data-camera"),
      r = (await canvas.boundingBox())!;
    assert.notEqual(zoom, pos);
    await canvas.click({ position: { x: r.width * 0.539, y: r.height * 0.405 } });
    await p.locator('canvas[data-part="FJ1931"]').waitFor();
    assert.equal(await count(), 0);
    assert.equal(await canvas.getAttribute("data-camera"), zoom);
    await click("Close-up");
    await p.locator('canvas[data-extent="close"]').waitFor();
    await click("Back to position");
    await p.locator('canvas[data-extent="route:kidneys"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), zoom);
    await click("Back to flow");
    await p.locator('canvas[data-lens="Activity"]').waitFor();
    assert.equal(await trace.inputValue(), "kidneys");
    assert.equal(await count(), kidneys);
    await click("Full view");
    await p.locator('canvas[data-extent="surface"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pos);
  }
  await click("Organs");
  await p.locator('canvas[data-lens="Activity"]').waitFor();
  // Locate a small gland without flying to it. Entering and
  // hiding the kidney context must be separate actions.
  {
    const location = p.locator(".bodyScene canvas");
    const here = await location.getAttribute("data-camera");
    await click("Explore");
    await click("Locate");
    const field = p.getByLabel("Search activities");
    await field.fill("adrenal");
    await p.locator(".locationRow").waitFor();
    await field.press("Enter");
    await p.locator('canvas[data-preview="adrenals"]').waitFor();
    await p.locator(".glandPin").waitFor();
    assert.equal(await location.getAttribute("data-camera"), here);
    const time = await p.getByLabel("Experiment time").inputValue();
    await click("Enter adrenal glands");
    await p.locator('canvas[data-preview=""][data-lens=Surface]').waitFor();
    const close = await location.getAttribute("data-camera");
    assert.notEqual(here, close);
    await click("Isolate");
    await p.locator("canvas[data-target=solo]").waitFor();
    assert.equal(await location.getAttribute("data-camera"), close);
    await click("In context");
    await click("Back to body");
    await p.locator('canvas[data-preview="adrenals"]').waitFor();
    assert.equal(await location.getAttribute("data-camera"), here);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), time);
    await click("Whole body");
    await p.getByLabel("Inspect an organ").selectOption("gallbladder");
    await click("Enter gallbladder");
    await click("Secretions");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Back to gallbladder");
    await p.locator("canvas[data-lens=Surface]").waitFor();
    await click("Back to body");
    await click("Whole body");
  }
  {
    const originalTime = await p.getByLabel("Experiment time").inputValue();
    await p.getByLabel("Inspect an organ").selectOption("spleen");
    await click("Enter spleen");
    await click("Section");
    await p.locator("canvas[data-tissue=splenic]").waitFor();
    const canvas = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Open spleen");
    async function sameAngle(original: string | null) {
      const saved = original!.split(",").map(Number);
      const current = (await canvas.getAttribute("data-camera"))!.split(",").map(Number);
      // Position and target are rounded to three decimals. Allow subpixel
      // residual damping after a real drag, under 0.1 px at this viewport.
      const distance = Math.hypot(saved[0] - saved[3], saved[1] - saved[4], saved[2] - saved[5]);
      const drift = Math.hypot(...saved.map((v, i) => v - current[i]));
      assert.ok(drift <= 0.002 + distance * 0.000035, "Camera drift " + drift + " at distance " + distance);
    }
    const turnView = async () => {
      const bounds = (await canvas.boundingBox())!;
      await p.mouse.move(bounds.x + bounds.width * 0.43, bounds.y + bounds.height * 0.46);
      await p.mouse.down();
      await p.mouse.move(bounds.x + bounds.width * 0.51, bounds.y + bounds.height * 0.5, { steps: 10 });
      await p.mouse.up();
      // Let OrbitControls consume its residual drag over rendered frames.
      await p.evaluate(async () => {
        const cv = document.querySelector<HTMLCanvasElement>(".bodyScene canvas")!;
        let last = cv.dataset.camera,
          still = 0;
        for (let i = 0; i < 320; i++) {
          await new Promise(requestAnimationFrame);
          still = last === cv.dataset.camera ? still + 1 : 0;
          last = cv.dataset.camera;
          if (i > 15 && still >= 16) return;
        }
        throw new Error("Camera did not settle");
      });
    };
    await turnView();
    await p.getByTitle("Zoom in").click();
    await bar.fill("0");
    await p.waitForTimeout(400);
    const pose = await canvas.getAttribute("data-camera"),
      closed = await canvas.screenshot();
    await click("White pulp");
    await click("Reveal tissue");
    await p.waitForFunction(
      () => document.querySelector<HTMLInputElement>('input[aria-label="Open spleen"]')?.value === "100",
    );
    await click("White pulp");
    await heading("Inside the spleen");
    await p.waitForTimeout(350);
    assert.ok(!closed.equals(await canvas.screenshot()));
    await click("Red pulp");
    await p.locator("canvas[data-target=red]").waitFor();
    await sameAngle(pose);
    await bar.fill("64");
    await click("Follow a red cell");
    await p.locator("canvas[data-tissue=slit]").waitFor();
    const pass = p.getByLabel("Scrub red cell crossing");
    await pass.fill("50");
    await p.locator("input[aria-valuetext=Squeeze]").waitFor();
    const chamber = await canvas.getAttribute("data-camera"),
      flex = await canvas.screenshot();
    await click("Stiffer");
    await p.locator("canvas[data-flex=low]").waitFor();
    assert.equal(await pass.inputValue(), "50");
    assert.equal(await canvas.getAttribute("data-camera"), chamber);
    assert.ok(!flex.equals(await canvas.screenshot()));
    await click("Cord");
    await p.locator("canvas[data-flex=low][data-target=cord]").waitFor();
    await click("Flexible");
    await p.locator("canvas[data-flex=usual][data-target=cord]").waitFor();
    await click("Cord");
    await click("Replay");
    await p.waitForFunction(
      () =>
        Number(
          document.querySelector<HTMLInputElement>('input[aria-label="Scrub red cell crossing"]')?.value,
        ) < 30,
    );
    await pass.fill("50");
    await click("Stiffer");
    await click("Recycle iron");
    const recycling = p.getByLabel("Scrub iron recycling");
    await p.locator("canvas[data-tissue=clearance]").waitFor();
    const seen = await canvas.getAttribute("data-camera");
    await recycling.fill("26");
    const reach = await canvas.screenshot();
    await click("Heme");
    await click("Show step");
    await p.locator('input[aria-valuetext="Heme out"],input[aria-valuetext="Ring opens"]').waitFor();
    assert.equal(await recycling.inputValue(), "80");
    assert.equal(await canvas.getAttribute("data-camera"), seen);
    await click("Heme");
    await recycling.fill("100");
    await p.locator('input[aria-valuetext="Free iron"]').waitFor();
    assert.ok(!reach.equals(await canvas.screenshot()));
    await click("Lysosomes");
    await click("Show step");
    assert.equal(await recycling.inputValue(), "48");
    await p.locator(".stepList li button").last().click();
    await p.locator('canvas[data-tissue=clearance][data-target=""]').waitFor();
    assert.equal(await recycling.inputValue(), "100");
    assert.equal(await p.locator(".currentStep strong").innerText(), "Release the iron");
    assert.equal(await p.locator(".stepList [aria-current=step]").count(), 1);
    await p.getByTitle("Expand anatomy").click();
    await p.getByRole("button", { name: "Play replay", exact: true }).click();
    await p.waitForFunction(
      () =>
        Number(document.querySelector<HTMLInputElement>('input[aria-label="Scrub iron recycling"]')?.value) <
        40,
    );
    await click("Pause replay");
    const stopped = await recycling.inputValue();
    await p.waitForTimeout(250);
    assert.equal(await recycling.inputValue(), stopped);
    await p.getByTitle("Restore panels").click();
    await recycling.fill("100");
    await p.waitForTimeout(400);
    await click("Trace iron export");
    const exportBar = p.getByLabel("Scrub iron export");
    await p.locator("canvas[data-export=free]").waitFor();
    await exportBar.fill("100");
    await p.locator('input[aria-valuetext="Carried"]').waitFor();
    await turnView();
    const apo = await canvas.getAttribute("data-camera"),
      loaded = await canvas.screenshot();
    await click("With hepcidin");
    await p.locator('input[aria-valuetext="Blocked"]').waitFor();
    assert.ok(!loaded.equals(await canvas.screenshot()));
    assert.equal(await exportBar.inputValue(), "100");
    await sameAngle(apo);
    await click("Hepcidin");
    await p.locator("canvas[data-export=blocked][data-target=signal]").waitFor();
    await click("Free gate");
    await p.locator('canvas[data-export=free][data-target=""]').waitFor();
    await click("With hepcidin");
    await p.getByRole("button", { name: "Try free gate", exact: true }).waitFor();
    assert.equal(await p.getByRole("button", { name: "To red marrow" }).count(), 0);
    await click("Try free gate");
    await exportBar.fill("91");
    await click("To red marrow");
    await p.locator("canvas[data-tissue=marrow]").waitFor();
    assert.equal(await p.getByLabel("Inspect an organ").inputValue(), "bones");
    const opening = p.getByLabel("Open breastbone");
    const bone = await canvas.getAttribute("data-camera");
    await opening.fill("0");
    await click("Sinuses");
    await click("Reveal tissue");
    assert.equal(await opening.inputValue(), "100");
    await click("Red marrow");
    await p.locator("canvas[data-target=marrow]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), bone);
    await click("Inside marrow");
    await p.locator("canvas[data-tissue=island]").waitFor();
    const form = p.getByLabel("Scrub red cell formation");
    const groupPose = await canvas.getAttribute("data-camera");
    await form.fill("6");
    const young = await canvas.screenshot();
    await click("Nucleus");
    await click("Show step");
    assert.equal(await form.inputValue(), "46");
    assert.equal(await p.locator(".currentStep strong").innerText(), "Pinch off the nucleus");
    await click("Sinus");
    await click("Show step");
    assert.equal(await form.inputValue(), "77");
    await click("Sinus");
    await form.fill("100");
    await p.locator('input[aria-valuetext="Maturing"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), groupPose);
    assert.ok(!young.equals(await canvas.screenshot()));
    await click("Make heme");
    await p.locator("canvas[data-tissue=heme]").waitFor();
    const hemeBar = p.getByLabel("Scrub heme formation");
    await click("Iron");
    await click("Show step");
    assert.equal(await hemeBar.inputValue(), "61");
    const ironPose = await canvas.getAttribute("data-camera");
    await click("Carry oxygen");
    await p.locator("canvas[data-tissue=hemoglobin]").waitFor();
    await click("After tissues");
    await click("Back to heme");
    await p.locator("canvas[data-tissue=heme][data-target=iron]").waitFor();
    assert.equal(await hemeBar.inputValue(), "61");
    assert.equal(await canvas.getAttribute("data-camera"), ironPose);
    await click("Back to island");
    await p.locator("canvas[data-tissue=island]").waitFor();
    assert.equal(await form.inputValue(), "100");
    assert.equal(await canvas.getAttribute("data-camera"), groupPose);
    await click("Back to marrow");
    await p.locator("canvas[data-tissue=marrow][data-target=marrow]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), bone);
    assert.equal(await opening.inputValue(), "100");
    await click("Back to iron export");
    await p.locator("canvas[data-tissue=iron-export][data-export=free]").waitFor();
    assert.equal(await p.getByLabel("Inspect an organ").inputValue(), "spleen");
    assert.equal(await exportBar.inputValue(), "91");
    await sameAngle(apo);
    await click("Back to macrophage");
    await p.locator("canvas[data-tissue=clearance]").waitFor();
    assert.equal(await recycling.inputValue(), "100");
    assert.equal(await canvas.getAttribute("data-camera"), seen);
    await click("Back to crossing");
    await p.locator("canvas[data-tissue=slit][data-flex=low]").waitFor();
    assert.equal(await pass.inputValue(), "50");
    assert.equal(await canvas.getAttribute("data-camera"), chamber);
    await click("Back to section");
    await p.locator("canvas[data-target=red][data-tissue=splenic]").waitFor();
    await sameAngle(pose);
    assert.equal(await bar.inputValue(), "64");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), originalTime);
    await click("Back to spleen");
    await p.locator("canvas[data-lens=Surface]").waitFor();
    await click("Back to body");
    await click("Whole body");
  }
  {
    await p.getByLabel("Inspect an organ").selectOption("bones");
    await click("Marrow");
    await p.locator("canvas[data-tissue=marrow]").waitFor();
    await click("Back to bones");
    await p.locator('canvas[data-tissue=""]').waitFor();
    await click("Whole body");
  }
  for (const r of regions) {
    await p.getByLabel("Inspect an organ").selectOption(r);
    await heading(organs[r][0]);
    await click("Whole body");
  }
  for (const [organ, mode, count] of [
    ["lungs", "Inside", 4],
    ["kidneys", "Inside", 3],
    ["pancreas", "Connections", 6],
    ["stomach", "Connections", 4],
    ["bladder", "Connections", 2],
    ["gut", "Sections", 4],
    ["skin", "Layers", 3],
  ] as const) {
    await p.getByLabel("Inspect an organ").selectOption(organ);
    await click("Enter " + organs[organ][0].toLowerCase());
    await click(mode);
    await p.locator('canvas[data-lens="Inside"]').waitFor();
    const toggles = p.locator(".xray button");
    assert.equal(await toggles.count(), count, organ);
    for (const button of await toggles.all()) {
      await button.click();
      assert.equal(await button.getAttribute("aria-pressed"), "true", await button.innerText());
    }
    await click("Activity");
    await p.locator('canvas[data-lens="Activity"]').waitFor();
    if (organ === "lungs") {
      const phase = p.getByLabel("Scrub one breath");
      await phase.fill("0");
      const air = p.locator(".airControl output");
      await p.locator('.airControl[data-phase="0"]').waitFor();
      const start = parseInt(await air.innerText());
      await phase.fill("45");
      await p.locator('.airControl[data-phase="0.45"]').waitFor();
      assert.ok(parseInt(await air.innerText()) > start);
    } else if (organ === "bladder") {
      await p.locator("canvas[data-tissue=reservoir][data-lens=Activity]").waitFor();
      assert.doesNotMatch(await p.locator(".measures").innerText(), /NaN|Infinity/);
      await p.getByRole("button", { name: "Activity", pressed: true }).waitFor();
    } else if (organ === "skin") {
      assert.match(
        await p.locator(".dermalSites .siteReadout").innerText(),
        /Whole skin · \d+\.\d{2} mL\/min/,
      );
    } else assert.doesNotMatch(await p.locator(".tintKey").innerText(), /NaN|Infinity/);
    await click("Back to body");
    await click("Whole body");
  }
  for (const [organ, keyword, part] of [
    ["bones", "femur", "FJ3259"],
    ["muscle", "pectoralis", "FJ1464"],
    ["vessels", "aorta", "FJ3411"],
  ]) {
    await p.getByLabel("Inspect an organ").selectOption(organ);
    await click("Parts");
    await p.getByLabel("Filter structures").fill(keyword);
    const picker = p.getByLabel("Inspect one structure");
    assert.ok((await picker.locator("option").count()) < 30);
    await picker.selectOption(part);
    await p.locator('canvas[data-part="' + part + '"]').waitFor();
    assert.equal(new URL(p.url()).searchParams.get("view"), part);
    await click("Expand anatomy");
    await p.locator(".maximized").waitFor();
    assert.ok(await p.getByLabel("Experiment time").isVisible());
    await p.locator(".locator").waitFor();
    await p.waitForTimeout(450);
    const position = await canvas.getAttribute("data-camera");
    await click("Close-up");
    await p.locator('canvas[data-extent="close"]').waitFor();
    assert.notEqual(await canvas.getAttribute("data-camera"), position);
    await click("Back to position");
    await p.locator('canvas:not([data-extent="close"])').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), position);
    await p.keyboard.press("Escape");
    await p.locator(".maximized").waitFor({ state: "hidden" });
    assert.equal(await picker.inputValue(), part);
    await click("Show all");
    await p.locator('canvas[data-part=""]').waitFor();
    await click("Whole body");
  }
  for (const organ of ["muscle", "lungs"]) {
    await p.getByLabel("Inspect an organ").selectOption(organ);
    if (organ === "lungs") await click("Enter lungs");
    if (organ === "lungs") {
      await click("Inside");
      await click("Airways");
    }
    const pick = p.getByLabel("Inspect one structure");
    await pick.waitFor();
    if (organ === "lungs") assert.equal(await pick.locator("option").count(), 24);
    else {
      // Hit two adjacent structures on the mesh, including a translucent neighbor.
      await p.waitForTimeout(500);
      const b = (await canvas.boundingBox())!;
      const camera = await canvas.getAttribute("data-camera");
      for (const [dx, dy, expected] of [
        [-27, -0.014, "Right sartorius"],
        [-29, 0.036, "Right rectus femoris"],
      ] as const) {
        await p.mouse.click(b.x + b.width / 2 + (dx * b.height) / 463, b.y + b.height * (0.5 + dy));
        await heading(expected);
        assert.equal(await canvas.getAttribute("data-camera"), camera);
      }
    }
    const ids =
      organ === "muscle"
        ? ["FJ1433", "FJ1434"]
        : await pick
            .locator("option")
            .evaluateAll((nodes) => nodes.slice(1, 3).map((e) => (e as HTMLOptionElement).value));
    await p.waitForTimeout(520);
    await p.getByTitle("Zoom in", { exact: true }).click();
    await p.waitForTimeout(200);
    const before = await canvas.getAttribute("data-camera");
    const t = await p.getByLabel("Experiment time").inputValue();
    for (const id of ids) {
      await pick.selectOption(id);
      await p.locator('canvas[data-part="' + id + '"]').waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), before);
      assert.match(
        await p.locator(".readingScope").innerText(),
        organ === "muscle" ? /skeletal muscles/i : /both lungs/i,
      );
    }
    if (organ === "muscle") {
      await pick.selectOption("FJ1433");
      await click("Knee");
      await p.locator("canvas[data-tissue=knee][data-target=rectus]").waitFor();
      await p.waitForTimeout(450);
      const leg = await canvas.getAttribute("data-camera");
      await click("Clear");
      await click("Add 2 kg");
      await click("Bent");
      await p.locator(".readout strong").filter({ hasText: "0.9 N·m" }).waitFor();
      const bent = await canvas.screenshot();
      await click("Straight");
      await p.locator(".readout strong").filter({ hasText: "6.3 N·m" }).waitFor();
      assert.ok(!bent.equals(await canvas.screenshot()));
      assert.equal(await canvas.getAttribute("data-camera"), leg);
      await click("Sarcomere");
      await p.locator("canvas[data-tissue=sarcomere]").waitFor();
      const atBand = await canvas.getAttribute("data-camera");
      await click("Actin");
      await p.locator("canvas[data-target=actin]").waitFor();
      const straightBand = await canvas.screenshot();
      await click("Bent");
      await p.waitForTimeout(240);
      assert.ok(!straightBand.equals(await canvas.screenshot()));
      assert.equal(await canvas.getAttribute("data-camera"), atBand);
      await click("Back to knee");
      await p.locator("canvas[data-tissue=knee]").waitFor();
      assert.equal(await p.getByLabel("Knee flexion").inputValue(), "82");
      assert.equal(await canvas.getAttribute("data-camera"), leg);
      await click("Straight");
      await click("Joint view");
      await p.locator("canvas[data-tissue=joint]").waitFor();
      await p.waitForTimeout(430);
      const close = await canvas.getAttribute("data-camera");
      await p.getByLabel("Inspect leg structure").selectOption("meniscus");
      await p.locator("canvas[data-target=meniscus]").waitFor();
      await p.getByLabel("Knee flexion").fill("57");
      await click("Remove cuff");
      await p.locator(".readout strong").filter({ hasText: "0.0 N·m" }).waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), close);
      await click("Full leg");
      await p.locator("canvas[data-tissue=knee]").waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), leg);
      assert.equal(await p.getByLabel("Knee flexion").inputValue(), "57");
      await click("Tap tendon");
      await p.locator("canvas[data-tissue=tap]").waitFor();
      await click("Reflex at 5 ms");
      await click("Nerve view");
      await p.locator("canvas[data-tissue=spinal]").waitFor();
      await p.waitForTimeout(440);
      const neuralPose = await canvas.getAttribute("data-camera");
      await click("End plate");
      await p.locator("canvas[data-target=endplate]").waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), neuralPose);
      await click("Reflex at 24 ms");
      assert.match(await p.locator(".swallowStatus").innerText(), /Activated/);
      await click("Reflex at 242 ms");
      await click("See leg");
      await p.locator("canvas[data-tissue=tap]").waitFor();
      await p.waitForTimeout(450);
      const kick = await canvas.screenshot();
      assert.match(await p.locator(".swallowStatus").innerText(), /58.0°/);
      await click("Relay on");
      await p.locator(".swallowStatus").filter({ hasText: "82.0°" }).waitFor();
      assert.ok(!kick.equals(await canvas.screenshot()));
      assert.ok(p.url().includes("ms=242") && p.url().includes("relay=off"));
      await click("Back to extension");
      await p.locator("canvas[data-tissue=knee][data-target=meniscus]").waitFor();
      assert.equal(await p.getByLabel("Knee flexion").inputValue(), "57");
      assert.equal(await canvas.getAttribute("data-camera"), leg);
      await click("Back to muscles");
      await p.locator('canvas[data-part="FJ1433"][data-tissue=""]').waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), before);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), t);
      await pick.selectOption("FJ1434");
    }
    await click("Close-up");
    await p.locator('canvas[data-extent="close"]').waitFor();
    await click("Back to position");
    await p.locator('canvas:not([data-extent="close"])').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), t);
    const sac = organ === "lungs";
    await click(sac ? "Air sac" : "Fibres");
    await p.locator('canvas[data-tissue="' + (sac ? "air-sac" : "fibres") + '"]').waitFor();
    await p.waitForTimeout(500);
    const tissueCamera = await canvas.getAttribute("data-camera");
    const cutaway = await canvas.screenshot();
    await click("Red cells");
    await p.locator('canvas[data-target="cells"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), tissueCamera);
    assert.ok(!cutaway.equals(await canvas.screenshot()));
    await click("Hemoglobin");
    await p.locator('canvas[data-tissue="hemoglobin"]').waitFor();
    const moleculeCamera = await canvas.getAttribute("data-camera");
    await click("Heme");
    await click(sac ? "After tissues" : "After muscle");
    await p
      .locator('canvas[data-target="heme"][data-sample="' + (sac ? "venous" : "muscle") + '"]')
      .waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), moleculeCamera);
    assert.match(await p.locator(".readingScope").innerText(), sac ? /venous/i : /leaving skeletal/i);
    await click(sac ? "Back to air sac" : "Back to fibres");
    await p.locator('canvas[data-target="cells"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), tissueCamera);
    if (sac) {
      await click("CO₂");
      await p.locator('canvas[data-target="carbon"]').waitFor();
      assert.equal(await p.locator(".readout b").innerText(), "CO₂ to air");
      await p.getByTitle("CO₂ to air").click();
      assert.equal(await p.locator(".readout b").innerText(), "CO₂ to air");
    }
    await click(sac ? "Back to lungs" : "Back to muscles");
    await p.locator('canvas[data-tissue=""]').waitFor();
    assert.equal(await pick.inputValue(), ids[1]);
    assert.equal(await canvas.getAttribute("data-camera"), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), t);
    if (sac) await click("Back to body");
    await click("Whole body");
  }
  // Compare paused frames. Neither a moving heartbeat nor an in-progress
  // transition should be able to mask a stale or empty structure.
  for (const organ of ["liver", "brain"]) {
    await p.getByLabel("Inspect an organ").selectOption(organ);
    await click("Enter " + organ);
    await p.locator('canvas[data-lens="Surface"]').waitFor();
    await click(organ === "liver" ? "Connections" : "Inside");
    await p.locator('canvas[data-lens="Inside"]').waitFor();
    await p.waitForTimeout(550);
    const show = p.getByLabel("Show interior");
    await show.fill("0");
    const shell = await canvas.screenshot();
    await show.fill("100");
    const all = await canvas.screenshot();
    assert.ok(!shell.equals(all));
    const toggles = p.locator(".xray button");
    const seen = [all];
    assert.equal(await toggles.count(), organ === "liver" ? 5 : 3);
    for (const entry of await toggles.all()) {
      await entry.click();
      assert.equal(await entry.getAttribute("aria-pressed"), "true");
      const next = await canvas.screenshot();
      assert.ok(!seen.some((previous) => previous.equals(next)), await entry.innerText());
      seen.push(next);
    }
    await toggles.last().click();
    assert.equal(await p.locator('.xray button[aria-pressed="true"]').count(), 0);
    await click("Activity");
    await p.locator('canvas[data-lens="Activity"]').waitFor();
    const fade = p.getByRole("slider", { name: "Fade " + organ, exact: true });
    await fade.fill("0");
    await p.waitForTimeout(160);
    const opaque = await canvas.screenshot();
    await fade.fill("100");
    await p.waitForTimeout(160);
    const inside = await canvas.screenshot();
    assert.ok(!opaque.equals(inside));
    const rates = await p.locator(".measures").innerText();
    if (organ === "brain") assert.match(rates, /O₂ to brain/);
    else {
      assert.match(rates, /Gut flow[\s\S]*Liver artery[\s\S]*Leaving liver/);
      const flows = [...rates.matchAll(/(\d+\.\d+) L\/min/g)].map((m) => Number(m[1]));
      assert.equal(flows.length, 3);
      assert.ok(Math.abs(flows[0] + flows[1] - flows[2]) < 0.016);
    }
    await click("Surface");
    await p.locator('canvas[data-lens="Surface"]').waitFor();
    await click("Back to body");
    await click("Whole body");
  }
  await p.waitForTimeout(550);
  const bodyPosition = await canvas.getAttribute("data-camera");
  await click("Heart");
  await p.locator('canvas[data-preview="heart"]').waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), bodyPosition);
  await click("Enter heart");
  assert.match((await p.locator(".lenses a").getAttribute("href")) ?? "", /pulse\/.*#chambers$/);
  await p.locator('canvas[data-preview=""]').waitFor();
  await click("Back to body");
  await p.locator('canvas[data-preview="heart"]').waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), bodyPosition);
  await click("Whole body");
  for (const name of ["Heat", "Water", "Meal", "Exercise"]) {
    await click(name);
    await ready();
    assert.equal(await p.locator(".bar span").first().innerText(), name);
  }
  await click("Water");
  await ready();
  await p.locator(".shares button").last().click();
  assert.equal(await p.locator(".readout b").innerText(), "Water absorbed");
  await click("Full body");
  await click("Zoom to organs");
  for (const title of ["Stomach", "Intestine", "Blood vessels", "Kidneys", "Bladder"]) {
    await p.locator(".follow").click();
    await heading(title);
    if (title === "Stomach") {
      await p.locator('canvas[data-tissue="cutaway"]').waitFor();
      assert.match(await p.locator(".measures").innerText(), /mL\/min/);
      await click("Contents");
      await p.locator('canvas[data-target="meal"]').waitFor();
      assert.match(await p.locator(".intro p").innerText(), /Liquid leaves/);
    }
    if (title === "Intestine") {
      await p.locator('canvas[data-tissue="passage"]').waitFor();
      await click("Uptake");
      await p.locator('canvas[data-target="uptake"]').waitFor();
      assert.match(await p.locator(".intro p").innerText(), /Water crosses/);
      assert.match(await p.locator(".measures").innerText(), /mL\/min/);
    }
    if (title === "Bladder") {
      await p.locator('canvas[data-tissue="reservoir"]').waitFor();
      const clock = p.getByLabel("Experiment time"),
        volume = p.locator('button[title="Bladder volume"] b');
      await clock.fill("120");
      const before = await volume.innerText();
      assert.match(before, /304\.7/);
      await click("Empty now");
      assert.match(await volume.innerText(), /^0\.0/);
      await p.waitForURL(/empty=120/);
      await clock.fill("119");
      assert.doesNotMatch(await volume.innerText(), /^0\.0/);
      await clock.fill("124");
      const refilled = parseFloat(await volume.innerText());
      assert.ok(refilled > 0 && refilled < 30);
      await p.reload();
      await ready();
      await p.locator('canvas[data-tissue="reservoir"]').waitFor();
      assert.equal(parseFloat(await volume.innerText()), refilled);
      await clock.fill("120");
      await click("Undo · 60:00");
      assert.equal(await volume.innerText(), before);
      assert.equal(new URL(p.url()).searchParams.get("empty"), null);
    }
    if (title === "Kidneys") {
      await p.locator('canvas[data-tissue="kidney"]').waitFor();
      const section = p.getByLabel("Open kidney section");
      await section.fill("66");
      await click("Medulla");
      await p.locator('canvas[data-target="medulla"]').waitFor();
      const previousAngle = await canvas.getAttribute("data-camera");
      await click("One nephron");
      await p.locator('canvas[data-tissue="nephron"]').waitFor();
      await click("ADH");
      await p.locator('canvas[data-target="gate"]').waitFor();
      assert.match(await p.locator(".intro p").innerText(), /water channels/);
      await click("Back to section");
      await p.locator('canvas[data-tissue="kidney"][data-target="medulla"]').waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), previousAngle);
      assert.equal(await section.inputValue(), "66");
      await p.locator('button[title="Reabsorbed"]').click();
      assert.equal(await p.locator(".readout b").innerText(), "Reabsorbed");
    }
  }
  await click("Heat");
  await ready();
  const waterLost = p.locator(".balance .sum b").filter({ hasText: /^Water lost/ });
  const loss = await waterLost.innerText();
  await p.locator("#dose").fill("26");
  await ready();
  assert.notEqual(await waterLost.innerText(), loss);
  await p.locator("#dose").fill("36");
  await ready();
  await p.locator(".follow").click();
  await p.locator('canvas[data-tissue="sweat"]').waitFor();
  await click("Gland");
  await p.locator('canvas[data-target="coil"]').waitFor();
  const skinAngle = await canvas.getAttribute("data-camera"),
    skinInstant = await p.getByLabel("Experiment time").inputValue();
  const cooling = () => p.locator('button[title="Sweat cooling"] b').innerText().then(parseFloat);
  const stronger = await cooling();
  await click("25%");
  await ready();
  assert.ok((await cooling()) < stronger);
  assert.equal(await canvas.getAttribute("data-target"), "coil");
  assert.equal(await canvas.getAttribute("data-camera"), skinAngle);
  assert.equal(await p.getByLabel("Experiment time").inputValue(), skinInstant);
  await click("Vapor");
  await p.locator('canvas[data-target="mist"]').waitFor();
  await click("75%");
  await ready();
  assert.equal(await cooling(), stronger);
  await click("Back to skin");
  await heading("Skin");
  await click("Meal");
  await ready();
  await p.getByLabel("Experiment time").fill("120");
  await p.locator(".recipe").click();
  await ready();
  await click("Protein");
  assert.match(await p.locator(".portions").innerText(), /24 g/);
  await click("Fat");
  assert.match(await p.locator(".portions").innerText(), /18 g/);
  await click("Swallow");
  await p.locator("canvas[data-tissue=swallow]").waitFor();
  await click("Jump to throat");
  await click("Mouth");
  await p.waitForTimeout(420);
  assert.match(await p.locator(".swallowStatus").innerText(), /Protected/);
  const mouthPose = await canvas.getAttribute("data-camera");
  await click("Tongue");
  await p.locator("canvas[data-target=tongue]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), mouthPose);
  await click("Tongue");
  await click("Inlet view");
  await click("Jump to entry");
  await p.waitForTimeout(450);
  const inletPose = await canvas.getAttribute("data-camera");
  const entered = await canvas.screenshot();
  await click("Late opening");
  await p.locator(".swallowPlayer .readout b").filter({ hasText: "Held above entry" }).waitFor();
  assert.equal(await p.getByLabel("Swallow time").inputValue(), "249");
  assert.equal(await canvas.getAttribute("data-camera"), inletPose);
  assert.ok(!entered.equals(await canvas.screenshot()));
  await click("Back to body");
  await p.locator('canvas[data-tissue=""]').waitFor();
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  await click("Follow the fat");
  await p.locator("canvas[data-tissue=cutaway]").waitFor();
  await click("Leave path");
  assert.match(await p.locator(".measures").innerText(), /Stomach fat/);
  await click("Step inside");
  await p.locator("canvas[data-tissue=antrum]").waitFor();
  const atGate = p.getByLabel("Approach the stomach outlet");
  await atGate.fill("63");
  await click("Juice");
  await p.locator("canvas[data-target=juice]").waitFor();
  await click("One gland");
  await p.locator("canvas[data-tissue=gland]").waitFor();
  await p.getByLabel("Experiment time").fill("48");
  await click("Chief");
  await p.locator("canvas[data-target=chief]").waitFor();
  const glandAngle = await canvas.getAttribute("data-camera");
  const intact = () => p.locator('button[title="Still intact"] b').innerText().then(parseFloat);
  const intactAt2 = await intact();
  await click("pH 4");
  await ready();
  assert.ok((await intact()) > intactAt2);
  assert.equal(await canvas.getAttribute("data-camera"), glandAngle);
  assert.equal(await canvas.getAttribute("data-target"), "chief");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  await click("pH 2");
  await ready();
  assert.equal(await intact(), intactAt2);
  await click("pH 4");
  await ready();
  await click("Back inside");
  await p.locator("canvas[data-tissue=antrum][data-target=juice]").waitFor();
  assert.equal(await atGate.inputValue(), "63");
  await click("Back to cutaway");
  await p.locator("canvas[data-tissue=cutaway]").waitFor();
  await p.getByLabel("Experiment time").fill("120");
  await p.getByRole("button", { name: "Follow into lymph", exact: true }).waitFor();
  await click("Undo · back to pH 2");
  await ready();
  await click("Follow into lymph");
  await p.locator("canvas[data-target=lymph]").waitFor();
  assert.equal(parseFloat(await p.locator('button[title="Fat in lymph"] b').innerText()), 3.87);
  const positionAtLymph = await canvas.getAttribute("data-camera");
  await p.locator(".recipe").click();
  await ready();
  assert.equal(await canvas.getAttribute("data-camera"), positionAtLymph);
  assert.equal(await canvas.getAttribute("data-target"), "lymph");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  assert.equal(parseFloat(await p.locator('button[title="Fat in lymph"] b').innerText()), 0);
  await p.locator(".recipe").click();
  await ready();
  await p.reload();
  await ready();
  await p.locator("canvas[data-target=lymph]").waitFor();
  assert.equal(parseFloat(await p.locator('button[title="Fat in lymph"] b').innerText()), 3.87);
  await click("Follow into blood");
  await p.locator('canvas[data-tissue="lymph"]').waitFor();
  await click("Junction view");
  await p.locator('canvas[data-extent="junction"]').waitFor();
  await click("Junction");
  await p.locator('canvas[data-target="angle"]').waitFor();
  const neckView = await canvas.getAttribute("data-camera");
  await click("Fat cell");
  await p.locator('canvas[data-tissue="adipose"]').waitFor();
  await click("Droplet");
  await p.locator('canvas[data-target="reserve"]').waitFor();
  assert.equal(parseFloat(await p.locator('button[title="Stored so far"] b').innerText()), 9.1);
  assert.equal(await p.locator(".readout b").innerText(), "Stored so far");
  await p.setViewportSize({ width: 350, height: 660 });
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(460);
  const noteBox = await p.locator(".intro p").boundingBox();
  assert.ok(noteBox && noteBox.y + noteBox.height <= 660, "Selection explanation is below the fold");
  await p.getByTitle("Expand anatomy").click();
  await p.locator(".spotInfo summary").click();
  assert.match(await p.locator(".spotInfo p").innerText(), /amber layer/);
  await p.getByTitle("Restore panels").click();
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.waitForTimeout(440);
  await click("Back to lymph");
  await p.locator('canvas[data-target="angle"]').waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), neckView);
  await click("Back to villus");
  await p.locator("canvas[data-target=lymph]").waitFor();
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  await click("Meal");
  await ready();
  await p.goto(new URL("?case=meal&food=mixed&dose=75&t=120&organ=pancreas", url).href);
  await ready();
  await click("Secretions");
  await p.locator("canvas[data-tissue=biliary]").waitFor();
  await p.waitForTimeout(500);
  const ductPose = await canvas.getAttribute("data-camera");
  const ductBox = (await canvas.boundingBox())!;
  await p.mouse.click(ductBox.x + ductBox.width * 0.405, ductBox.y + ductBox.height * 0.56);
  await p.locator("canvas[data-target=reservoir]").waitFor();
  await heading("Gallbladder");
  assert.equal(await canvas.getAttribute("data-camera"), ductPose);
  await click("Pancreatic duct");
  await p.locator("canvas[data-target=juice]").waitFor();
  const lipase = () => p.locator('button[title="Active lipase"] b').innerText().then(parseFloat);
  const enzyme = await lipase();
  await click("Half lipase");
  await ready();
  assert.ok((await lipase()) < 0.6 * enzyme);
  assert.equal(await canvas.getAttribute("data-camera"), ductPose);
  assert.equal(await canvas.getAttribute("data-target"), "juice");
  await click("Watch mixing");
  await p.locator("canvas[data-tissue=mixing]").waitFor();
  const scrubOil = p.getByLabel("Scrub fat digestion");
  await scrubOil.fill("18");
  await click("Products");
  await p.locator("canvas[data-target=products]").waitFor();
  const mixingPose = await canvas.getAttribute("data-camera");
  await click("Show step");
  await p.waitForFunction(
    () => document.querySelector<HTMLInputElement>('input[aria-label="Scrub fat digestion"]')?.value === "80",
  );
  await click("Products");
  await p.locator('canvas[data-target=""]').waitFor();
  const lessOilCut = await canvas.screenshot();
  await click("Usual");
  await ready();
  assert.ok(!lessOilCut.equals(await canvas.screenshot()));
  assert.equal(await scrubOil.inputValue(), "80");
  assert.equal(await canvas.getAttribute("data-camera"), mixingPose);
  await click("Half lipase");
  await ready();
  await click("Back to ducts");
  await p.locator("canvas[data-tissue=biliary][data-target=juice]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), ductPose);
  await click("Watch mixing");
  assert.equal(await scrubOil.inputValue(), "80");
  await click("Resume motion");
  await click("Follow into lymph");
  await p.locator("canvas[data-target=lymph]").waitFor();
  assert.ok(
    Math.abs(parseFloat(await p.locator('button[title="Fat in lymph"] b').innerText()) - 2.359) < 0.01,
  );
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  await p.getByLabel("Inspect an organ").selectOption("gut");
  await p.locator(".gutTabs").waitFor();
  await click("Colon");
  const later = p.getByLabel("Time after meal");
  await later.fill("360");
  await click("Freeze motion");
  await click("Open sample");
  await p.locator("canvas[data-tissue=colon]").waitFor();
  await p.waitForTimeout(450);
  const colonPose = await canvas.getAttribute("data-camera");
  await click("Fibre");
  await p.locator("canvas[data-target=fibre]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), colonPose);
  await click("Remove fibre");
  await p.locator(".intro p").filter({ hasText: "no added fibre" }).waitFor();
  await click("Add fibre");
  await click("Microbes");
  await p.locator("canvas[data-tissue=flora]").waitFor();
  await p.waitForTimeout(430);
  const liningPose = await canvas.getAttribute("data-camera");
  const withFibre = await canvas.screenshot();
  await click("Remove fibre");
  await p.locator(".intro p").filter({ hasText: "no tagged fibre" }).waitFor();
  assert.ok(!withFibre.equals(await canvas.screenshot()));
  await click("Add fibre");
  await click("Butyrate");
  await p.locator("canvas[data-target=fuel]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), liningPose);
  assert.equal(await later.inputValue(), "360");
  await click("Colon");
  await p.locator("canvas[data-tissue=colon][data-target=fibre]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), colonPose);
  await click("Fibre");
  await click("Compare at 26 hours");
  await heading("What reached the rectum?");
  const exitSample = await canvas.screenshot();
  assert.match(await p.locator(".swallowStatus").innerText(), /16.3 mL/);
  await click("8 hours");
  await p.locator(".intro p").filter({ hasText: "61.7 mL" }).waitFor();
  assert.equal(await later.inputValue(), "1560");
  assert.ok(!exitSample.equals(await canvas.screenshot()));
  assert.ok(p.url().includes("later=1560") && p.url().includes("transit=8"));
  await click("Resume motion");
  await click("Whole colon");
  await click("Intestine");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  assert.ok(p.url().includes("compare=lipase"));
  await click("Meal");
  await ready();
  await p.locator(".timeline .ends button").first().click();
  assert.notEqual(await p.getByLabel("Experiment time").inputValue(), "48");
  await p.getByLabel("Experiment time").fill("48");
  await p.locator(".shares button").nth(2).click();
  assert.equal(await p.locator(".readout b").innerText(), "Stored from meal");
  for (const width of [961, 710, 390, 350]) {
    await p.setViewportSize({ width, height: 844 });
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    if (width <= 960) {
      await p.evaluate(() => window.scrollTo(0, 0));
      const rail = await p.getByLabel("Experiment time").boundingBox();
      const freeze = await p.locator(".readout button").boundingBox();
      const scene = await p.locator(".bodyScene").boundingBox();
      const height = p.viewportSize()!.height;
      assert.ok(rail && freeze && scene && rail.y >= scene.y + scene.height - 1);
      assert.ok(
        rail.y + rail.height <= height && freeze.y + freeze.height <= height,
        `Clock out of reach at ${width}`,
      );
    }
    assert.ok(await p.locator(".shares").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  // Wait for the WebGL backing buffer to catch up with the CSS box.
  // On a busy renderer a fixed delay can still leave the phone aspect.
  await p.waitForFunction(() => {
    const scene = document.querySelector<HTMLCanvasElement>(".bodyScene canvas")!;
    return (
      scene.clientWidth > 500 &&
      Math.abs(scene.width / scene.height - scene.clientWidth / scene.clientHeight) < 0.006
    );
  });
  const abdomen = (await canvas.boundingBox())!;
  const bellyCamera = await canvas.getAttribute("data-camera");
  await p.mouse.click(abdomen.x + abdomen.width * 0.46, abdomen.y + abdomen.height * 0.401);
  await p.locator('canvas[data-preview="pancreas"]').waitFor({ timeout: 4800 });
  assert.equal(await canvas.getAttribute("data-camera"), bellyCamera);
  await click("Whole body");
  for (const title of ["Stomach", "Intestine", "Liver", "Pancreas", "Muscles"]) {
    await p.locator(".follow").click();
    await heading(title === "Pancreas" ? "Pancreatic islet" : title);
    if (title === "Stomach") {
      // Continue the unguided organ shortcuts after leaving the meal guide.
      await click("Leave path");
      await p.locator('canvas[data-tissue="cutaway"]').waitFor();
      await p.waitForTimeout(550);
      const clock = p.getByLabel("Experiment time"),
        cut = p.getByLabel("Open stomach wall");
      const camera = await canvas.getAttribute("data-camera");
      const open = await canvas.screenshot();
      await cut.fill("0");
      assert.ok(!open.equals(await canvas.screenshot()));
      await cut.fill("100");
      await clock.fill("0");
      assert.match(await p.locator(".measures").innerText(), /75.0/);
      const start = await canvas.screenshot();
      await clock.fill("240");
      assert.ok(!start.equals(await canvas.screenshot()));
      await clock.fill("48");
      assert.match(await p.locator(".measures").innerText(), /48.1/);
      for (const title of ["Gastric juice", "Outlet", "Contents"]) {
        await click(title);
        await heading(title);
        assert.equal(await canvas.getAttribute("data-camera"), camera);
      }
      await cut.fill("74");
      await click("Step inside");
      await p.locator("canvas[data-tissue=antrum]").waitFor();
      const approach = p.getByLabel("Approach the stomach outlet");
      const far = await canvas.getAttribute("data-camera");
      await approach.fill("88");
      await p.waitForFunction(
        (far) => document.querySelector(".bodyScene canvas")?.getAttribute("data-camera") !== far,
        far,
      );
      const near = await canvas.getAttribute("data-camera");
      await click("Outlet");
      await p.locator("canvas[data-target=gate]").waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), near);
      await click("Back to cutaway");
      await p.locator("canvas[data-tissue=cutaway][data-target=meal]").waitFor();
      await p.waitForTimeout(380);
      assert.equal(await canvas.getAttribute("data-camera"), camera);
      assert.equal(await cut.inputValue(), "74");
      assert.equal(await clock.inputValue(), "48");
      await click("Contents");
      await click("Back to stomach");
      await p.locator('canvas[data-tissue=""]').waitFor();
      await click("Cutaway");
      await p.locator('canvas[data-tissue="cutaway"]').waitFor();
    }
    if (title === "Intestine") {
      const active = (tissue: string) => p.locator('canvas[data-tissue="' + tissue + '"]').waitFor();
      await active("passage");
      await p.waitForTimeout(500);
      const cutView = await canvas.getAttribute("data-camera");
      await click("Folds");
      await click("Step inside");
      await active("tunnel");
      await p.waitForTimeout(350);
      const inside = await canvas.getAttribute("data-camera");
      assert.notEqual(inside, cutView);
      await click("One villus");
      await active("villus");
      await p.waitForTimeout(420);
      const magnified = await canvas.getAttribute("data-camera");
      for (const choice of ["Lacteal", "Uptake"]) {
        await click(choice);
        await heading(choice);
        assert.equal(await canvas.getAttribute("data-camera"), magnified);
      }
      assert.match(await p.locator(".intro p").innerText(), /sugar/);
      await click("Back inside");
      await active("tunnel");
      await heading("Folds");
      await p.waitForTimeout(350);
      assert.equal(await canvas.getAttribute("data-camera"), inside);
      await click("Cutaway");
      await active("passage");
      await p.waitForTimeout(350);
      assert.equal(await canvas.getAttribute("data-camera"), cutView);
    }
    const checkpoint =
      title === "Liver"
        ? ["lobule", "New stores"]
        : title === "Pancreas"
          ? ["islet", "Granules"]
          : title === "Muscles"
            ? ["reserve", "Transport"]
            : null;
    if (checkpoint) {
      await p.locator('canvas[data-tissue="' + checkpoint[0] + '"]').waitFor();
      await p.waitForTimeout(420);
      const pos = await canvas.getAttribute("data-camera");
      await p.locator(".sites").getByRole("button", { name: checkpoint[1], exact: true }).click();
      await heading(checkpoint[1]);
      assert.equal(await canvas.getAttribute("data-camera"), pos);
      if (title === "Muscles") {
        const clock = p.getByLabel("Experiment time");
        await clock.fill("120");
        assert.match(await p.locator(".measures").innerText(), /3.79/);
        await click("Half sensitivity");
        await ready();
        assert.match(await p.locator(".measures").innerText(), /2.49/);
        assert.equal(await clock.inputValue(), "120");
        assert.equal(await canvas.getAttribute("data-camera"), pos);
        await heading("Transport");
        await click("Usual");
        await ready();
        assert.match(await p.locator(".measures").innerText(), /3.79/);
        await clock.fill("48");
      }
    }
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  await p.locator(".follow").click();
  await click("Exercise");
  await ready();
  await p.locator("#dose").fill("80");
  await ready();
  await p.getByLabel("Experiment time").fill("92");
  await click("Heart");
  const output = await p.locator(".measures b").first().innerText();
  await p.getByText("Inspect this heartbeat").click();
  await p.waitForSelector("canvas[data-view=Heart]");
  assert.equal(await p.locator(".metrics > div:nth-child(2) b").innerText(), output.split(" ")[0]);
  await click("Chambers");
  const valve = p.locator(".valves button output");
  await p.getByText("Inspect filling", { exact: false }).click();
  await p.waitForSelector(".gateRow:nth-of-type(1) output[data-open=true]");
  assert.equal(await valve.last().innerText(), "Closed");
  const c = p.locator("canvas");
  await p.waitForTimeout(500);
  const fill = await c.screenshot();
  await p.getByText("Inspect ejection", { exact: false }).click();
  await p.waitForSelector(".gateRow:nth-of-type(2) output[data-open=true]");
  assert.equal(await valve.first().innerText(), "Closed");
  await p.waitForTimeout(100);
  assert.ok(!fill.equals(await c.screenshot()));
  await p.getByRole("link", { name: "Body" }).click();
  await heading("Heart");
  assert.equal(await p.locator("#dose").inputValue(), "80");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "92");
  await click("Whole body");
  await p.waitForSelector(".bodyScene[data-state=ready]");
  for (const width of [1440, 1150, 1024, 961, 768, 710, 390, 350]) {
    await p.setViewportSize({ width, height: width <= 390 ? 640 : 820 });
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await click("Explore");
  const systems = await p.locator(".systems").evaluate((e) => [e.scrollWidth, e.clientWidth]);
  assert.equal(systems[0], systems[1]);
  await click("Water & heat");
  const sweatExample = p.locator(".explorer a").filter({ hasText: "Follow a drop of sweat" });
  assert.match((await sweatExample.getAttribute("href"))!, /case=heat.*view=sweat/);
  await sweatExample.click();
  await p.locator("canvas[data-tissue=sweat]").waitFor();
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  await p.goBack();
  await ready();
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "92");
  assert.equal(await p.locator("#dose").inputValue(), "80");
  await click("Play timeline");
  await p.waitForTimeout(430);
  await click("Pause timeline");
  assert.ok(Number(await p.getByLabel("Experiment time").inputValue()) > 92);
  await click("Guide");
  await p.getByRole("link", { name: "Original atlas" }).click();
  await p.locator('[data-testid="physical-scene"][data-ready="true"]').waitFor({ timeout: 60000 });
  await p.goto(new URL("?case=run&organ=bones&view=FJ3259&t=92&dose=80", url).href);
  await p.locator('canvas[data-part="FJ3259"]').waitFor();
  assert.equal(await p.getByLabel("Inspect one structure").inputValue(), "FJ3259");
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "92");
  await p.goto(new URL("?case=run&dose=60&t=62&compare=hemoglobin&organ=brain&view=hippocampi", url).href);
  await ready();
  await p.locator('canvas[data-lens="Inside"]').waitFor();
  await p.waitForTimeout(380);
  const brainPose = await canvas.getAttribute("data-camera");
  await click("Pupils");
  await p.locator('canvas[data-tissue="eyes"]').waitFor();
  await click("Light at 0 ms");
  await p.waitForTimeout(460);
  const pair = await canvas.getAttribute("data-camera");
  const dim = await canvas.screenshot();
  const pupilReading = async () => p.locator(".swallowStatus b").allTextContents();
  assert.deepEqual((await pupilReading()).slice(1, 3), ["5.4 mm", "5.4 mm"]);
  await click("Light at 1450 ms");
  assert.deepEqual((await pupilReading()).slice(1, 3), ["2.7 mm", "2.7 mm"]);
  assert.ok(!dim.equals(await canvas.screenshot()));
  await click("Iris");
  await p.locator("canvas[data-target=iris]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), pair);
  await click("Iris");
  await p.locator(".lightStudy .depthTop").getByText("Intact", { exact: true }).click();
  assert.deepEqual((await pupilReading()).slice(1, 3), ["5.4 mm", "5.4 mm"]);
  await click("Right light");
  assert.deepEqual((await pupilReading()).slice(1, 3), ["2.7 mm", "2.7 mm"]);
  await p.locator(".lightStudy .depthTop").getByText("No input", { exact: true }).click();
  assert.deepEqual((await pupilReading()).slice(1, 3), ["5.4 mm", "2.7 mm"]);
  {
    await click("Iris");
    await p.locator("canvas[data-target=iris]").waitFor();
    const before = await canvas.getAttribute("data-camera");
    const opening = (await p.locator(".swallowStatus b").allTextContents())[1];
    await click("Inside right eye");
    await p.locator("canvas[data-tissue=focus]").waitFor();
    const blur = p.locator(".lensPlayer .readout strong");
    await p.waitForTimeout(540);
    assert.equal((await p.locator(".swallowStatus b").allTextContents())[0], opening);
    const windowIntoEye = p.getByLabel("Open the eye wall");
    const outsideEye = await canvas.screenshot();
    await windowIntoEye.fill("0");
    await p.waitForTimeout(300);
    assert.ok(!outsideEye.equals(await canvas.screenshot()));
    await windowIntoEye.fill("100");
    await click("Lens");
    await p.locator("canvas[data-target=lens]").waitFor();
    const lensPose = await canvas.getAttribute("data-camera");
    assert.equal(await blur.innerText(), "430 µm");
    await click("Rounder");
    assert.equal(await blur.innerText(), "0 µm");
    await click("Far");
    assert.notEqual(await blur.innerText(), "0 µm");
    await click("Focus");
    assert.equal(await blur.innerText(), "0 µm");
    assert.equal(await canvas.getAttribute("data-camera"), lensPose);
    assert.equal(await canvas.getAttribute("data-target"), "lens");
    await click("Back to pupils");
    await p.locator("canvas[data-target=iris][data-tissue=eyes]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), before);
    assert.equal(await p.getByLabel("Light reflex replay").inputValue(), "1450");
    await click("Iris");
  }
  await click("Circuit");
  await p.locator("canvas[data-tissue=optic]").waitFor();
  assert.equal(await p.getByLabel("Light reflex replay").inputValue(), "1450");
  await click("Midbrain");
  await p.locator("canvas[data-target=brain]").waitFor();
  assert.ok(p.url().includes("lamp=left") && p.url().includes("stop=return"));
  await click("Back to brain");
  await p.locator('canvas[data-tissue=""][data-lens="Inside"]').waitFor();
  assert.ok(p.url().includes("view=hippocampi") && p.url().includes("compare=hemoglobin"));
  assert.equal(await p.getByLabel("Experiment time").inputValue(), "62");
  assert.equal(await canvas.getAttribute("data-camera"), brainPose);

  await click("Hearing");
  await p.locator("canvas[data-tissue=ear]").waitFor();
  await click("Vibration at 90 degrees");
  await click("Stirrup");
  await p.locator("canvas[data-target=stapes]").waitFor();
  const earPose = await canvas.getAttribute("data-camera");
  await click("Cochlea");
  await p.locator("canvas[data-tissue=cochlea]").waitFor();
  await p.waitForTimeout(500);
  const low = await canvas.screenshot();
  await p.getByLabel("Pitch").fill("5");
  await p.waitForTimeout(420);
  assert.equal(await p.locator(".soundTime .readout b").innerText(), "4000 Hz");
  assert.ok(!low.equals(await canvas.screenshot()));
  await click("Membrane");
  await p.locator("canvas[data-target=partition]").waitFor();
  {
    const spiralPose = await canvas.getAttribute("data-camera");
    await click("Hair cells");
    await p.locator("canvas[data-tissue=hair]").waitFor();
    const detail = p.getByLabel("Magnify sensory structure");
    await detail.selectOption("tips");
    await p.locator("canvas[data-extent=tips]").waitFor();
    const tipPose = await canvas.getAttribute("data-camera");
    await click("Bundle");
    await p.locator("canvas[data-target=bundle]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), tipPose);
    await click("Bundle");
    await p.getByLabel("Pitch").fill("2");
    await click("Move to peak");
    await p.getByLabel("Sound cycle").fill("147");
    await detail.selectOption("contact");
    await p.locator("canvas[data-extent=contact]").waitFor();
    const drive = () => p.locator(".swallowStatus b").last().innerText();
    assert.equal(await drive(), "Strong");
    const lit = await canvas.screenshot();
    await p.locator(".depthTop").getByText("Release on", { exact: true }).click();
    assert.equal(await drive(), "Release off");
    await p.waitForTimeout(320);
    assert.ok(!lit.equals(await canvas.screenshot()));
    await p.locator(".depthTop").getByText("Release off", { exact: true }).click();
    await p.getByLabel("Pitch").fill("5");
    assert.equal(await drive(), "Rest");
    assert.ok(p.url().includes("siteHz=500"));
    await detail.selectOption("tips");
    await p.locator("canvas[data-extent=tips]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), tipPose);
    await click("Vibration at 90 degrees");
    await click("Back to cochlea");
    await p.locator("canvas[data-tissue=cochlea][data-target=partition]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), spiralPose);
  }
  await click("Joint intact");
  assert.equal(await p.locator(".soundTime .readout strong").innerText(), "No transmitted wave");
  await click("Back to ear");
  await p.locator("canvas[data-tissue=ear][data-target=stapes]").waitFor();
  assert.equal(await canvas.getAttribute("data-camera"), earPose);
  assert.equal(await p.getByLabel("Sound cycle").inputValue(), "90");
  assert.ok(p.url().includes("hz=4000") && p.url().includes("chain=off"));
  await click("Back to brain");
  await p.locator('canvas[data-tissue=""][data-lens="Inside"]').waitFor();
  assert.ok(p.url().includes("view=hippocampi") && p.url().includes("compare=hemoglobin"));
  assert.equal(await canvas.getAttribute("data-camera"), brainPose);
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=spleen&view=splenic&compare=hemoglobin");
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-tissue=splenic]").waitFor();
    const opening = p.getByLabel("Open spleen");
    await opening.fill("61");
    await p.getByTitle("Zoom in").click();
    await click("Red pulp");
    await p.locator("canvas[data-target=red]").waitFor();
    // view transitions briefly scale the canvas from .94 to 1. Compare the
    // final bounds on each side while keeping normal motion enabled.
    const settledHeight = async () =>
      cv.evaluate(async (el) => {
        await Promise.all(el.getAnimations().map((a) => a.finished));
        return el.getBoundingClientRect().height;
      });
    const reopen = async (mode: string) => {
      const pose = await cv.getAttribute("data-camera");
      const h = await settledHeight();
      await click("Link to this view");
      const href = await p.getByLabel("View link", { exact: true }).inputValue();
      const dest = new URL(href);
      assert.equal(dest.origin, new URL(url).origin);
      assert.equal(dest.searchParams.get("compare"), "hemoglobin");
      await p.goto(href);
      await p.locator("canvas[data-tissue=" + mode + "]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), pose);
      const restored = await settledHeight();
      assert.equal(h, restored);
      console.log(mode, pose, h, restored);
      assert.ok(new URL(p.url()).searchParams.has("pose"));
    };
    await reopen("splenic");
    assert.equal(await opening.inputValue(), "61");
    assert.equal(await cv.getAttribute("data-target"), "red");
    await click("Follow a red cell");
    await p.getByLabel("Scrub red cell crossing").fill("42");
    await click("Stiffer");
    await p.locator("canvas[data-flex=low]").waitFor();
    await reopen("slit");
    await p.waitForTimeout(420);
    assert.equal(await p.getByLabel("Scrub red cell crossing").inputValue(), "42");
    assert.equal(await cv.getAttribute("data-flex"), "low");
    await click("Back to section");
    await p.locator("canvas[data-tissue=splenic]").waitFor();
    assert.ok(!new URL(p.url()).searchParams.has("pose"));
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48");
    await ready();
    await click("Chew");
    const chew = p.getByLabel("Scrub chewing");
    await chew.fill("20");
    const mouth = p.locator("canvas[data-tissue=chew]");
    await mouth.waitFor();
    const pose = await mouth.getAttribute("data-camera");
    const pressed = await mouth.screenshot();
    await chew.fill("100");
    await p.waitForTimeout(350);
    assert.ok(!pressed.equals(await mouth.screenshot()));
    await click("Saliva");
    await click("Show step");
    assert.equal(await chew.inputValue(), "56");
    assert.equal(await mouth.getAttribute("data-camera"), pose);
    await click("Swallow this bite");
    await click("Jump to entry");
    assert.equal(await p.getByLabel("Swallow time").inputValue(), "249");
    await click("Back to chewing");
    await p.locator("canvas[data-tissue=chew][data-target=saliva]").waitFor();
    assert.equal(await chew.inputValue(), "56");
    assert.equal(await mouth.getAttribute("data-camera"), pose);
    await click("Back to body");
    await p.locator('canvas[data-tissue=""]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew~body");
    const bite = p.getByLabel("Scrub chewing");
    await bite.fill("56");
    await click("Saliva");
    await click("Split starch");
    const enzyme = p.getByLabel("Scrub starch digestion");
    await enzyme.fill("100");
    const mouth = p.locator("canvas[data-tissue=amylase]");
    await mouth.waitFor();
    const pose = await mouth.getAttribute("data-camera");
    const trio = await mouth.screenshot();
    await click("Turn cutting off");
    await p.locator("canvas[data-amylase=off]").waitFor();
    assert.equal(await enzyme.inputValue(), "100");
    assert.equal(await mouth.getAttribute("data-camera"), pose);
    assert.ok(!trio.equals(await mouth.screenshot()));
    await click("Later in the intestine");
    await p.locator("canvas[data-tissue=pan-amylase][data-amylase=on]").waitFor();
    await click("Two rings");
    await click("Show step");
    assert.equal(await enzyme.inputValue(), "91");
    await click("Back to saliva");
    await p.locator("canvas[data-tissue=amylase][data-amylase=off]").waitFor();
    assert.equal(await enzyme.inputValue(), "100");
    assert.equal(await mouth.getAttribute("data-camera"), pose);
    await click("Back to chewing");
    await p.locator("canvas[data-tissue=chew][data-target=saliva]").waitFor();
    assert.equal(await bite.inputValue(), "56");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=gut&view=pan-amylase~villus");
    await click("Follow maltose");
    const phase = p.getByLabel("Scrub glucose entry");
    await phase.fill("63");
    const cv = p.locator('canvas[data-tissue="brush"]');
    const slider = p.getByLabel("Open carrier");
    await slider.fill("84");
    await p.getByLabel("Magnify intestinal lining").selectOption("sglt");
    await p.waitForTimeout(350);
    const pose = await cv.getAttribute("data-camera");
    await click("Sodium");
    await p.locator("canvas[data-target=salt]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Show step");
    assert.equal(await phase.inputValue(), "46");
    await click("No sodium");
    await p.locator('canvas[data-sodium=off][data-target=""]').waitFor();
    assert.equal(await slider.inputValue(), "84");
    await phase.fill("95");
    await click("Restore sodium");
    await p.locator("canvas[data-sodium=on]").waitFor();
    assert.equal(await phase.inputValue(), "95");
    const gap = await p.evaluate(
      () =>
        document.querySelector(".opening")!.getBoundingClientRect().top -
        document.querySelector(".sites")!.getBoundingClientRect().bottom,
    );
    assert.ok(gap >= 0);
    await click("See the villus");
    await p.locator("canvas[data-tissue=villus][data-target=uptake]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Back to cell");
    await cv.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await phase.inputValue(), "95");
    assert.equal(await slider.inputValue(), "84");
    await click("Back to amylase");
    await p.locator("canvas[data-tissue=pan-amylase]").waitFor();
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=gut&view=villus~passage");
    const cv = p.locator("canvas[data-tissue=villus]");
    await cv.waitFor();
    const cut = p.getByLabel("Open villus");
    await cut.fill("0");
    const pose = await cv.getAttribute("data-camera");
    await p.waitForTimeout(270);
    const cover = await cv.screenshot();
    await click("Goblet cell");
    await p.locator("canvas[data-target=goblet]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Goblet cell");
    await cut.fill("68");
    await p.waitForTimeout(410);
    assert.ok(!cover.equals(await cv.screenshot()));
    await click("Brush border");
    await click("Enter lining");
    await p.locator("canvas[data-tissue=brush]").waitFor();
    await click("Back to villus");
    await p.locator("canvas[data-tissue=villus][data-target=brush]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await cut.inputValue(), "68");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow~body&swallow=42");
    const cv = p.locator("canvas[data-tissue=swallow]");
    await p.locator("[data-loupe=travelling][data-rect]").waitFor();
    const pose = await cv.getAttribute("data-camera");
    await click("Follow bite");
    await p.locator("canvas[data-extent=follow]").waitFor();
    const camera = async () => (await cv.getAttribute("data-camera"))!.split(",").map(Number);
    const a = await camera();
    await click("Jump to entry");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[1]) <
        1180,
    );
    const b = await camera();
    assert.ok(a[1] - b[1] > 320);
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(a[i] - b[i] - (a[i + 3] - b[i + 3])) < 0.003);
    await click("Route");
    await p.locator("[data-loupe=junction][data-rect]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    const view = await cv.screenshot();
    // The narrow layout puts the comparison under the swallow clock.
    assert.equal(p.viewportSize()?.width, 350);
    await click("Try late opening");
    await p.locator("[data-loupe=travelling]").filter({ hasText: "Held above entry" }).waitFor();
    await p.waitForTimeout(240);
    assert.ok(!view.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Stomach inlet");
    await p.locator("canvas[data-extent=entrance]").waitFor();
    assert.equal(await p.getByLabel("Swallow time").inputValue(), "249");
    await click("Stomach · 0:00");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "0");
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  {
    await p.goto(url + "?case=drink&dose=600&t=24&organ=pituitary&view=pituitary");
    const cv = p.locator("canvas[data-tissue=pituitary]");
    await cv.waitFor();
    const cut = p.getByLabel("Open the pituitary");
    await cut.fill("77");
    await click("Magnify lobe");
    await p.locator("canvas[data-extent=lobe]").waitFor();
    const pose = await cv.getAttribute("data-camera");
    const measures = async () => p.locator(".measures").innerText();
    assert.match(await measures(), /0\.16/);
    assert.match(await measures(), /0\.73/);
    await click("Back lobe");
    await p.locator("canvas[data-target=terminal]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("At the kidneys");
    await p.locator("canvas[data-tissue=nephron][data-target=gate]").waitFor();
    assert.match(await measures(), /0\.73/);
    await click("Back to water signal");
    await p.locator("canvas[data-extent=lobe][data-target=terminal]").waitFor();
    await p.waitForTimeout(350);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await cut.inputValue(), "77");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "24");
    await click("Full section");
    await click("Back to pituitary");
    await p.locator('canvas[data-tissue=""]').waitFor();
    await click("ADH release");
    await cv.waitFor();
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=24&organ=kidneys&view=collecting~nephron!kidney!gate");
    const cv = p.locator("canvas[data-tissue=collecting]");
    await cv.waitFor();
    const cut = p.getByLabel("Open collecting duct");
    await cut.fill("69");
    const pose = await cv.getAttribute("data-camera");
    await click("One cell");
    await p.locator("canvas[data-target=cell]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("One cell");
    await click("Across the wall");
    await p.locator("canvas[data-extent=across]").waitFor();
    const detail = await cv.getAttribute("data-camera");
    assert.notEqual(detail, pose);
    await click("AQP2");
    await p.locator("canvas[data-target=gate]").waitFor();
    await p.getByLabel("Experiment time").fill("120");
    await ready();
    assert.match(await p.locator(".measures").innerText(), /Urine production\s*6\.90 mL\/min/);
    assert.equal(await cv.getAttribute("data-camera"), detail);
    await click("Whole duct");
    await p.locator("canvas[data-extent=duct]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to nephron");
    await p.locator("canvas[data-tissue=nephron][data-target=gate]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Open collecting duct");
    await cv.waitFor();
    assert.equal(await cut.inputValue(), "69");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=24&organ=kidneys&view=pore~collecting!nephron!gate");
    const cv = p.locator("canvas[data-tissue=pore]");
    await cv.waitFor();
    const slider = p.getByLabel("Water passage");
    await slider.fill("35");
    await p.waitForTimeout(300);
    const pose = await cv.getAttribute("data-camera"),
      free = await cv.screenshot();
    await click("From duct");
    await p.locator("canvas[data-extent=pores]").waitFor();
    await click("Filter");
    await p.locator("canvas[data-target=filter]").waitFor();
    await click("One pore");
    await p.locator("canvas[data-extent=file]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Filter");
    await click("No gradient");
    await p.locator("canvas[data-gradient=off]").waitFor();
    await p.waitForTimeout(300);
    assert.equal(await slider.inputValue(), "35");
    assert.ok(!free.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to duct");
    await p.locator("canvas[data-tissue=collecting][data-target=gate]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "24");
    await click("Inside AQP2");
    await cv.waitFor();
    assert.equal(await slider.inputValue(), "35");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=24");
    await click("ADH response");
    const scene = p.locator("canvas[data-extent=adh]");
    await scene.waitFor();
    await p.waitForFunction(() => document.querySelectorAll("[data-loupe][data-rect]").length === 2);
    const pose = await scene.getAttribute("data-camera");
    const chart = p.locator(".comparisonChain b");
    assert.deepEqual(await chart.allTextContents(), ["0.16×", "0.73×", "1.50 mL/min", "13.9 mL"]);
    await click("Select pituitary");
    await p.locator("canvas[data-preview=pituitary]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await click("Select kidney duct");
    await p.locator("canvas[data-preview=kidneys]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await click("Enter collecting duct");
    await p.locator("canvas[data-tissue=collecting]").waitFor();
    await click("Whole body");
    await scene.waitFor();
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await p.getByLabel("Experiment time").fill("120");
    await click("Trace bladder");
    assert.match(await p.locator(".readout b").innerText(), /Bladder/);
    assert.deepEqual(await chart.allTextContents(), ["0.32×", "0.15×", "6.90 mL/min", "304.7 mL"]);
    await click("Open bladder");
    await p.locator("canvas[data-tissue=reservoir]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await p.goto(url + "?case=heat&dose=36&t=192&watch=adh");
    await scene.waitFor();
    assert.deepEqual(await chart.allTextContents(), ["1.99×", "1.85×", "0.53 mL/min", "35.0 mL"]);
    await click("Enter pituitary");
    await p.locator("canvas[data-tissue=pituitary]").waitFor();
    await click("Whole body");
    await scene.waitFor();
    await click("Cooling");
    await p.locator(".bodyScene:not(.compareInsulin)").waitFor();
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=kidneys&view=v2~collecting!nephron!gate");
    const cv = p.locator("canvas[data-tissue=v2]");
    await cv.waitFor();
    const clock = p.getByLabel("Channel delivery"),
      scope = p.getByLabel("Magnify kidney cell");
    await clock.fill("65");
    await p.waitForTimeout(300);
    const pose = await cv.getAttribute("data-camera"),
      open = await cv.screenshot();
    await scope.selectOption("v2-pocket");
    await p.locator("canvas[data-extent=v2-pocket]").waitFor();
    await click("V2 receptor");
    await p.locator("canvas[data-target=receptor]").waitFor();
    await click("V2 receptor");
    await scope.selectOption("two-sides");
    await p.locator("canvas[data-extent=two-sides]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("No binding");
    await p.locator("canvas[data-v2=off]").waitFor();
    await p.waitForTimeout(240);
    assert.equal(await clock.inputValue(), "65");
    assert.ok(!open.equals(await cv.screenshot()));
    await click("Restore binding");
    await p.locator("canvas[data-v2=on]").waitFor();
    await clock.fill("92");
    await click("Inside AQP2");
    await p.locator("canvas[data-tissue=pore]").waitFor();
    await click("Back to delivery");
    await cv.waitFor();
    assert.equal(await clock.inputValue(), "92");
    await click("Back to duct");
    await p.locator("canvas[data-tissue=collecting][data-target=gate]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
    await click("ADH binding");
    await cv.waitFor();
    assert.equal(await clock.inputValue(), "92");
  }
  {
    let requests = 0;
    const record = (r: import("@playwright/test").Request) => {
      if (new URL(r.url()).pathname.startsWith("/models/")) requests++;
    };
    p.on("request", record);
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway");
    const scene = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=cutaway]");
    await scene.waitFor();
    const slide = p.getByLabel("Open stomach wall");
    await slide.fill("68");
    const pose = await scene.getAttribute("data-camera");
    await click("Contents");
    await p.locator("canvas[data-target=meal]").waitFor();
    await click("Step inside");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await click("Back to cutaway");
    await scene.waitFor();
    assert.equal(await slide.inputValue(), "68");
    assert.equal(await scene.getAttribute("data-camera"), pose);
    assert.equal(requests, 0, "Independent tissue downloaded the atlas");
    await click("Back to stomach");
    await p.locator('.bodyScene[data-state=ready] canvas[data-tissue=""]').waitFor();
    assert.equal(requests, 0, "The outside of the same stomach should not fetch the atlas");
    await click("Connections");
    await p
      .locator(".bodyScene[data-state=ready] button[aria-pressed=true]")
      .filter({ hasText: "Connections" })
      .waitFor();
    assert.ok(requests > 0, "Connections should use the atlas");
    await click("Whole body");
    await ready();
    await heading("Where does each nutrient go");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    p.off("request", record);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    const dialog = p.locator(".pathsPanel");
    const time = dialog.getByLabel("Time across organs");
    const choose = (name: string) => dialog.getByRole("button", { name, exact: true }).click();
    await click("Paths");
    await dialog.waitFor();
    const here = dialog.locator("[aria-current=step]");
    assert.match(await here.innerText(), /Mix the meal/);
    await choose("Fat");
    await time.fill("0");
    // No preceding interval for uptake. The inventory is already known.
    assert.match(await dialog.getByLabel("Open fat uptake").innerText(), /—/);
    assert.match(await dialog.getByLabel("Open enter the lymph").innerText(), /0\.00\s*g/);
    await time.fill("120");
    await choose("Open split a droplet");
    await p.locator("canvas[data-tissue=mixing]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    assert.match(p.url(), /food=mixed/);
    await click("Paths");
    await dialog.waitFor();
    assert.match(await here.innerText(), /Split a droplet/);
    await choose("Insulin");
    await choose("Open see both organs");
    await p.locator("canvas[data-extent=insulin]").waitFor();
    await click("Paths");
    await dialog.waitFor();
    assert.equal(await time.inputValue(), "120");
    await choose("Carbs");
    await choose("Open cross the lining");
    await p.locator("canvas[data-tissue=villus]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await p.setViewportSize({ width: 390, height: 844 });
    await click("Paths");
    await dialog.waitFor();
    assert.match(await here.innerText(), /Cross the lining/);
    assert.equal(await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await p.setViewportSize({ width: 1366, height: 768 });
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=stomach&view=cutaway~~entry");
    await p.locator("canvas[data-tissue=cutaway][data-target=entry]").waitFor();
    const cut = p.getByLabel("Open stomach wall");
    await cut.fill("74");
    await click("Reflux");
    const cv = p.locator("canvas[data-tissue=reflux]");
    await cv.waitFor();
    const local = p.getByLabel("Reflux event"),
      ex = p.getByLabel("Esophagus example");
    await local.fill("60");
    await p.getByLabel("Open lower esophagus").fill("85");
    await p.waitForTimeout(260);
    const pose = await cv.getAttribute("data-camera"),
      shot = await cv.screenshot();
    const ph = p.locator(".acidTrace b");
    assert.equal(await ph.innerText(), "2.7");
    await ex.selectOption("finding");
    await p.locator("canvas[data-esophagus=finding]").waitFor();
    assert.equal(await ph.innerText(), "2.7");
    assert.ok(!shot.equals(await cv.screenshot()));
    await click("Lining");
    await p.locator("canvas[data-target=lining][data-esophagus=finding]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Lining");
    await click("Look down");
    await p.locator("canvas[data-extent=down-inlet]").waitFor();
    await local.fill("85");
    assert.equal(await ph.innerText(), "No sample");
    await click("Section");
    await p.locator("canvas[data-extent=inlet-cut]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Open lower esophagus").inputValue(), "85");
    await ex.selectOption("symptom");
    await p.locator("canvas[data-esophagus=symptom]").waitFor();
    assert.equal(await ph.count(), 0);
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=entry]").waitFor();
    assert.equal(await cut.inputValue(), "74");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=gut&view=passage");
    await click("Trypsin");
    const cv = p.locator("canvas[data-tissue=proteolysis]");
    await cv.waitFor();
    const bar = p.getByLabel("Scrub protein digestion");
    await bar.fill("42");
    await p.waitForTimeout(280);
    const pose = await cv.getAttribute("data-camera");
    const intact = await cv.screenshot();
    await click("Lysine");
    await p.locator("canvas[data-target=lysine]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Lysine");
    const available = () => p.locator('button[title="Ready for uptake"] b').innerText().then(parseFloat);
    assert.equal(await available(), 3.49);
    await click("Half protease");
    await ready();
    assert.equal(await available(), 1.88);
    assert.equal(await bar.inputValue(), "42");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await p.waitForTimeout(280);
    const held = await cv.screenshot();
    assert.ok(!intact.equals(held));
    await bar.fill("80");
    await p.waitForTimeout(310);
    assert.ok(!held.equals(await cv.screenshot()));
    await click("Back to passage");
    await click("Trypsin");
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "80");
    await click("Reach the lining");
    const transport = p.locator("canvas[data-tissue=pept1]");
    await transport.waitFor();
    const clock = p.getByLabel("Dipeptide entry"),
      focus = p.getByLabel("Magnify PepT1"),
      section = p.getByLabel("Cut through PepT1");
    await section.fill("85");
    await clock.fill("77");
    const full = await transport.getAttribute("data-camera");
    await focus.selectOption("peptide-release");
    await p.locator("canvas[data-extent=peptide-release]").waitFor();
    const pocket = await transport.getAttribute("data-camera");
    assert.notEqual(full, pocket);
    await click("Bond");
    await p.locator("canvas[data-target=link]").waitFor();
    assert.equal(await transport.getAttribute("data-camera"), pocket);
    await click("Bond");
    await p.waitForTimeout(280);
    const through = await transport.screenshot();
    await click("Hold closed");
    await p.locator("canvas[data-peptide=held]").waitFor();
    await p.waitForTimeout(270);
    assert.ok(!through.equals(await transport.screenshot()));
    assert.equal(await clock.inputValue(), "77");
    await click("Release carrier");
    await focus.selectOption("peptide-cell");
    await p.locator("canvas[data-extent=peptide-cell]").waitFor();
    assert.equal(await transport.getAttribute("data-camera"), full);
    await click("Back to trypsin");
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "80");
    await click("Reach the lining");
    await transport.waitFor();
    assert.equal(await clock.inputValue(), "77");
    assert.equal(await section.inputValue(), "85");
    await click("See the villus");
    await p.locator("canvas[data-tissue=villus][data-target=uptake]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.match(p.url(), /compare=protease/);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway");
    await ready();
    const origin = p.locator("canvas[data-tissue=antrum]");
    await origin.waitFor();
    await p.waitForTimeout(470);
    const initial = await origin.getAttribute("data-camera");
    await click("Past the outlet");
    const bend = p.locator("canvas[data-tissue=bend]");
    await bend.waitFor();
    await ready();
    const clock = p.getByLabel("Experiment time"),
      zoom = p.getByLabel("Magnify duodenum"),
      cut = p.getByLabel("Open the duodenum");
    assert.equal(await clock.inputValue(), "48");
    await p.waitForTimeout(490);
    const pose = await bend.getAttribute("data-camera");
    await click("Pylorus");
    await p.locator("canvas[data-target=gate]").waitFor();
    assert.equal(await bend.getAttribute("data-camera"), pose);
    await click("Pylorus");
    await zoom.selectOption("papilla");
    await p.locator("canvas[data-extent=papilla]").waitFor();
    assert.notEqual(await bend.getAttribute("data-camera"), pose);
    await cut.fill("82");
    await click("Papilla");
    await click("Ducts");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Back to bend");
    await p.locator("canvas[data-tissue=bend][data-target=papilla]").waitFor();
    assert.equal(await cut.inputValue(), "82");
    assert.equal(await zoom.inputValue(), "papilla");
    await click("Papilla");
    await zoom.selectOption("duodenum");
    await p.locator("canvas[data-extent=duodenum]").waitFor();
    assert.equal(await bend.getAttribute("data-camera"), pose);
    await click("Continue to folds");
    await p.locator("canvas[data-tissue=passage]").waitFor();
    await click("Back to bend");
    await bend.waitFor();
    await click("Back inside stomach");
    await origin.waitFor();
    assert.equal(await clock.inputValue(), "48");
    assert.equal(await origin.getAttribute("data-camera"), initial);
    assert.match(p.url(), /organ=stomach/);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=adrenals&view=adrenal");
    await ready();
    const gland = p.locator("canvas[data-tissue=adrenal]");
    await gland.waitFor();
    const measure = (name: string) =>
      p
        .locator("button[title='" + name + "'] b")
        .innerText()
        .then(parseFloat);
    const zoom = p.getByLabel("Magnify adrenal gland");
    const cut = p.getByLabel("Open the adrenal gland");
    await p.waitForTimeout(460);
    const base = await gland.getAttribute("data-camera");
    await click("Medulla");
    await p.locator("canvas[data-target=core]").waitFor();
    assert.equal(await gland.getAttribute("data-camera"), base);
    await zoom.selectOption("medulla");
    await p.locator("canvas[data-extent=medulla]").waitFor();
    assert.notEqual(await gland.getAttribute("data-camera"), base);
    assert.ok((await measure("Adrenaline release")) > 2.8);
    await click("Medulla");
    await p.getByLabel("Experiment time").fill("123");
    assert.equal(await measure("Adrenaline release"), 1);
    assert.ok((await measure("Adrenaline in blood")) > 2.5);
    await cut.fill("26");
    await click("Salt layer");
    await p.locator("canvas[data-target=salt]").waitFor();
    await click("Reveal tissue");
    assert.equal(await cut.inputValue(), "100");
    assert.ok((await measure("Aldosterone release")) > 1);
    await click("Salt layer");
    await zoom.selectOption("gland");
    await p.locator("canvas[data-extent=gland]").waitFor();
    assert.equal(await gland.getAttribute("data-camera"), base);
    await click("At the heart");
    await p.locator("canvas[data-extent=pump]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "123");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=adrenals&view=adrenal~~core");
    await ready();
    const gland = p.locator("canvas[data-tissue=adrenal]");
    await gland.waitFor();
    await p.getByLabel("Open the adrenal gland").fill("78");
    await p.getByLabel("Magnify adrenal gland").selectOption("medulla");
    await p.locator("canvas[data-extent=medulla]").waitFor();
    await p.waitForTimeout(400);
    const pose = await gland.getAttribute("data-camera");
    await click("One cell");
    const seek = p.getByLabel("Adrenaline secretion", { exact: true });
    await seek.fill("70");
    await p.getByLabel("Magnify secretion").selectOption("granule-pore");
    const cell = p.locator("canvas[data-extent=granule-pore]");
    await cell.waitFor();
    await p.waitForTimeout(430);
    const zoom = await cell.getAttribute("data-camera");
    await click("Block calcium");
    await p.locator("canvas[data-secretion=closed]").waitFor();
    await click("Granule");
    await p.locator("canvas[data-target=vesicle]").waitFor();
    assert.equal(await seek.inputValue(), "70");
    assert.equal(await cell.getAttribute("data-camera"), zoom);
    assert.equal(await seek.getAttribute("aria-valuetext"), "No fusion");
    await click("Allow calcium");
    await p.locator("canvas[data-secretion=ready]").waitFor();
    assert.equal(await seek.getAttribute("aria-valuetext"), "Pore opens");
    await click("Back to adrenal");
    await gland.waitFor();
    assert.equal(await gland.getAttribute("data-target"), "core");
    assert.equal(await gland.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Open the adrenal gland").inputValue(), "78");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=adrenals&view=chromaffin~adrenal!!core");
    await ready();
    await p.getByLabel("Adrenaline secretion", { exact: true }).fill("84");
    await click("At the heart");
    const c = p.locator("canvas[data-tissue=rhythm]");
    const bar = p.locator(".rhythmControl[data-phase]");
    const phase = () => bar.getAttribute("data-phase");
    const event = p.getByLabel("Show heartbeat event");
    await bar.waitFor();
    await event.selectOption("2");
    await p.waitForTimeout(450);
    const at = await phase();
    const pose = await c.getAttribute("data-camera");
    await click("AV node");
    await p.locator("canvas[data-target=av]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), pose);
    assert.equal(await phase(), at);
    await click("Back to adrenal cell");
    assert.equal(await p.getByLabel("Adrenaline secretion", { exact: true }).inputValue(), "84");
    await click("At the heart");
    await bar.waitFor();
    const zoom = p.getByLabel("Magnify conduction");
    await zoom.selectOption("his-bundle");
    await event.selectOption("6");
    await p.locator("canvas[data-extent=his-bundle]").waitFor();
    await p.waitForTimeout(400);
    assert.equal(await event.inputValue(), "6");
    const ejection = await phase(),
      volume = await bar.getAttribute("data-left");
    await click("Show walls");
    await click("See through");
    assert.equal(await phase(), ejection);
    await click("See the pump");
    const pump = p.locator(".beatControl[data-stage=Ejection]");
    await pump.waitFor();
    assert.equal(await pump.getAttribute("data-phase"), ejection);
    assert.equal(await pump.locator("output").innerText(), volume + " mL");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Pacemaker");
    await bar.waitFor();
    assert.equal(await phase(), ejection);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=rhythm~activity");
    await ready();
    const bar = p.locator(".rhythmControl[data-phase]");
    const event = p.getByLabel("Show heartbeat event");
    await bar.waitFor();
    await event.selectOption("6");
    await p.getByLabel("Magnify conduction").selectOption("his-bundle");
    const here = p.locator("canvas[data-extent=his-bundle]");
    await here.waitFor();
    await p.waitForTimeout(500);
    const pose = await here.getAttribute("data-camera");
    await click("Hold release steady");
    await ready();
    const chart = p.locator(".pulsePair[aria-busy=false]");
    await chart.waitFor();
    assert.equal(await chart.locator("polyline").count(), 2);
    assert.deepEqual(await chart.locator("b").allInnerTexts(), ["123 bpm", "138 bpm"]);
    assert.equal(await here.getAttribute("data-camera"), pose);
    assert.equal(await bar.getAttribute("data-bpm"), "123");
    const time = p.getByLabel("Experiment time");
    for (const t of [1, 90, 213, 123]) await time.fill(String(t));
    await chart.waitFor();
    assert.deepEqual(await chart.locator("b").allInnerTexts(), ["93 bpm", "108 bpm"]);
    await p.locator(".rhythmControl[data-bpm='93']").waitFor();
    const moment = await bar.getAttribute("data-phase");
    await p.getByText("Inspect this heartbeat").click();
    await p.waitForSelector("canvas[data-view]");
    await p
      .locator(".metrics > div")
      .filter({ hasText: "Heart rate" })
      .locator("b")
      .filter({ hasText: /^93$/ })
      .waitFor();
    await p.getByRole("link", { name: "Body" }).click();
    await chart.waitFor();
    await p.locator(".rhythmControl[data-bpm='93']").waitFor();
    assert.equal(await time.inputValue(), "123");
    assert.equal(await here.getAttribute("data-camera"), pose);
    assert.equal(await bar.getAttribute("data-phase"), moment);
    await click("Undo · usual release");
    await ready();
    await p.locator(".rhythmControl[data-bpm='108']").waitFor();
    assert.equal(await chart.count(), 0);
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat");
    const time = p.getByLabel("Experiment time");
    const active = p.locator("canvas[data-extent=sweat-pore]");
    await ready();
    await p.locator("canvas[data-tissue=sweat]").waitFor();
    await click("At the pore");
    await active.waitFor();
    await p.waitForTimeout(390);
    const here = await active.getAttribute("data-camera");
    await click("Salt");
    const scale = p.locator(".sodiumScale");
    await scale.waitFor();
    assert.equal(await active.getAttribute("data-camera"), here);
    assert.deepEqual(await scale.locator("span").allTextContents(), ["Sweat 139.2", "Urine 74.8"]);
    await click("25%");
    await ready();
    assert.deepEqual(await scale.locator("span").allTextContents(), ["Sweat 147.5", "Urine 74.7"]);
    await click("75%");
    await ready();
    await click("See salt control");
    await p.locator("canvas[data-tissue=adrenal][data-target=salt]").waitFor();
    const kidney = p.locator("button[title='Sodium to urine'] b");
    assert.equal(parseFloat(await kidney.innerText()), 1.48);
    await click("Hold kidney response");
    await ready();
    assert.equal(parseFloat(await kidney.innerText()), 1.59);
    assert.match(await scale.innerText(), /76\.7/);
    await click("At the kidneys");
    await p.locator("canvas[data-tissue=nephron][data-target=duct]").waitFor();
    assert.equal(await time.inputValue(), "192");
    assert.equal(parseFloat(await kidney.innerText()), 1.59);
    await click("Undo · usual response");
    await ready();
    assert.equal(parseFloat(await kidney.innerText()), 1.48);
    await click("Back to salt layer");
    await click("Back to sweat");
    await active.waitFor();
    assert.equal(await active.getAttribute("data-camera"), here);
    assert.equal(await active.getAttribute("data-target"), "salt");
    await time.fill("0");
    assert.deepEqual(await scale.locator("span").allTextContents(), ["Sweat 0.0", "Urine 0.0"]);
  }
  {
    await p.goto(
      url + "?case=heat&dose=36&t=192&organ=kidneys&view=nephron~adrenal!!salt~duct&compare=aldosterone",
    );
    await ready();
    const d = p.locator("canvas[data-tissue=nephron]");
    await d.waitFor();
    const kidney = p.locator("button[title='Sodium to urine'] b");
    const rate = await kidney.innerText();
    await click("Salt pump");
    const pump = p.locator("canvas[data-tissue=principal]");
    await pump.waitFor();
    const cycle = p.getByLabel("Sodium pump cycle"),
      lens = p.getByLabel("Magnify principal cell"),
      cut = p.getByLabel("Cut through the pump");
    await cycle.fill("76");
    await p.locator("[data-principal-side]:visible").first().waitFor();
    assert.deepEqual(await p.locator("[data-principal-side]:visible").allTextContents(), [
      "Duct",
      "In cell",
      "Tissue",
    ]);
    await lens.selectOption("na-pump");
    await p.locator("canvas[data-extent=na-pump]").waitFor();
    await cut.fill("91");
    await p.waitForTimeout(390);
    const after = await pump.screenshot();
    const angle = await pump.getAttribute("data-camera");
    await click("Withhold ATP");
    await p.locator("canvas[data-principal=stalled]").waitFor();
    assert.equal(await cycle.inputValue(), "76");
    assert.notDeepEqual(await pump.screenshot(), after);
    await click("Sodium");
    await p.locator("canvas[data-target=sodium][data-principal=stalled]").waitFor();
    assert.match(await p.locator(".intro p").innerText(), /three gold/);
    await click("Restore ATP");
    await p.locator("canvas[data-target=sodium][data-principal=ready]").waitFor();
    assert.equal(await pump.getAttribute("data-camera"), angle);
    await click("Sodium");
    await click("See the duct");
    await p.locator("canvas[data-tissue=collecting][data-target=cell]").waitFor();
    await click("Salt pump");
    await pump.waitFor();
    assert.equal(await cycle.inputValue(), "76");
    assert.equal(await cut.inputValue(), "91");
    await click("Back to duct");
    await click("Back to nephron");
    await d.waitFor();
    assert.equal(await kidney.innerText(), rate);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat");
    await ready();
    const here = p.locator("canvas[data-tissue=sweat]");
    await here.waitFor();
    const scene = p.locator(".bodyScene canvas"),
      cut = p.getByLabel("Open the skin");
    await cut.fill("64");
    await p.getByTitle("Zoom in", { exact: true }).click();
    await p.waitForTimeout(440);
    const full = await scene.getAttribute("data-camera");
    await click("At the pore");
    await p.locator("canvas[data-extent=sweat-pore]").waitFor();
    await p.waitForTimeout(470);
    const r = (await scene.boundingBox())!;
    await p.mouse.move(r.x + r.width * 0.45, r.y + r.height * 0.5);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.49, r.y + r.height * 0.55, { steps: 8 });
    await p.mouse.up();
    await p.evaluate(async () => {
      const cv = document.querySelector<HTMLCanvasElement>(".bodyScene canvas")!;
      let before = "",
        still = 0;
      for (let i = 0; i < 320; i++) {
        await new Promise(requestAnimationFrame);
        const current = cv.dataset.camera ?? "";
        still = current === before ? still + 1 : 0;
        before = current;
        if (i > 15 && still > 12) return;
      }
      throw new Error("Camera did not settle");
    });
    const pore = await scene.getAttribute("data-camera");
    assert.notEqual(full, pore);
    await click("Salt");
    await click("Paths");
    const dialog = p.locator(".pathsPanel");
    const choose = (name: string) => dialog.getByRole("button", { name, exact: true }).click();
    await choose("Open recover sodium");
    await p.locator("canvas[data-tissue=nephron][data-target=duct]").waitFor();
    await click("Hold kidney response");
    await ready();
    await click("Paths");
    await dialog.getByLabel("Time across organs").fill("212");
    await choose("Open after the water dries");
    await here.waitFor();
    // Orbit damping can shift the last displayed decimal between the
    // settled drag and opening Paths. Compare all six coordinates.
    const restored = (await scene.getAttribute("data-camera"))!.split(",").map(Number);
    const expected = pore!.split(",").map(Number);
    assert.equal(restored.length, 6);
    assert.equal(expected.length, 6);
    assert.ok(
      restored.every((value, i) => Math.abs(value - expected[i]) <= 0.001001),
      restored + " vs " + expected,
    );
    assert.equal(await scene.getAttribute("data-target"), "salt");
    assert.equal(await cut.inputValue(), "64");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "212");
    assert.equal(new URL(p.url()).searchParams.get("compare"), "aldosterone");
    await click("Full gland");
    await p.locator("canvas[data-extent=sweat-gland]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), full);
    await click("Whole body");
    await click("Paths");
    await choose("Salt");
    await choose("Open after the water dries");
    await here.waitFor();
    assert.equal(await cut.inputValue(), "64");
    assert.equal(await scene.getAttribute("data-camera"), full);
    await click("Water");
    await ready();
    await click("Paths");
    await choose("Salt");
    await choose("Open after the water dries");
    await here.waitFor();
    assert.equal(await cut.inputValue(), "100");
    assert.notEqual(await scene.getAttribute("data-camera"), full);
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat");
    await ready();
    const view = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-tissue=sweat]").waitFor();
    const here = p.getByRole("group", { name: "Recent views" });
    assert.equal(await here.count(), 0);
    await click("At the pore");
    await p.getByLabel("Open the skin").fill("72");
    await click("Salt");
    await p.locator("canvas[data-extent=sweat-pore][data-target=salt]").waitFor();
    const pore = await view.getAttribute("data-camera");
    await click("See salt control");
    await p.locator("canvas[data-tissue=adrenal][data-target=salt]").waitFor();
    assert.equal(await p.getByRole("button", { name: "One cell", exact: true }).count(), 0);
    await click("At the kidneys");
    await p.locator("canvas[data-tissue=nephron][data-target=duct]").waitFor();
    await click("Hold kidney response");
    await ready();
    await p.getByLabel("Experiment time").fill("221");
    const previous = p.getByRole("button", { name: "Previous view", exact: true });
    const next = p.getByRole("button", { name: "Next view", exact: true });
    await previous.click();
    await p.locator("canvas[data-tissue=adrenal][data-target=salt]").waitFor();
    assert.match((await previous.getAttribute("title"))!, /Skin · Salt/);
    await previous.click();
    await p.locator("canvas[data-tissue=sweat][data-target=salt]").waitFor();
    assert.equal(await view.getAttribute("data-camera"), pore);
    assert.equal(await p.getByLabel("Open the skin").inputValue(), "72");
    assert.ok(await previous.isDisabled());
    await click("Gland");
    await next.click();
    await next.click();
    await p.locator("canvas[data-tissue=nephron][data-target=duct]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "221");
    assert.match(p.url(), /compare=aldosterone/);
    await previous.click();
    await click("Muscles");
    await p.locator("canvas[data-tissue='']").waitFor();
    assert.ok(await next.isDisabled());
    const part = p.getByLabel("Inspect one structure");
    await part.selectOption("FJ1433");
    await part.selectOption("FJ1434");
    await click("Close-up");
    await p.locator("canvas[data-part=FJ1434][data-extent=close]").waitFor();
    const original = (await view.getAttribute("data-camera"))!.split(",").map(Number);
    const distance = Math.hypot(...original.slice(0, 3).map((x, i) => x - original[i + 3]));
    await p.getByTitle("Zoom in").click();
    // Read the actual zoomed pose, even when a frame takes longer than
    // the history navigation. Keep the exact round-trip check below.
    await p.waitForFunction((before) => {
      const q = document
        .querySelector(".bodyScene canvas")
        ?.getAttribute("data-camera")
        ?.split(",")
        .map(Number);
      return !!q && Math.abs(Math.hypot(q[0] - q[3], q[1] - q[4], q[2] - q[5]) / before - 0.82) < 0.001;
    }, distance);
    const close = await view.getAttribute("data-camera");
    await previous.click();
    await p.locator("canvas[data-tissue=adrenal][data-target=salt]").waitFor();
    await next.click();
    await p.locator("canvas[data-part=FJ1434][data-extent=close]").waitFor();
    assert.equal(await view.getAttribute("data-camera"), close);
    await click("Reset");
    await ready();
    assert.equal(await here.count(), 0);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel");
    await ready();
    const canvas = p.locator("canvas[data-tissue=tunnel]");
    const angle = () => canvas.getAttribute("data-camera");
    await canvas.waitFor();
    const travel = p.getByRole("slider", { name: "Travel inside intestine" });
    const start = await angle();
    await travel.focus();
    await p.keyboard.press("End");
    await p.waitForTimeout(520);
    const near = await angle();
    assert.notEqual(near, start);
    assert.equal(await travel.inputValue(), "100");
    await click("At the lining");
    await p.waitForTimeout(540);
    const lining = await angle();
    assert.notEqual(lining, near);
    await click("Uptake");
    await heading("Uptake");
    await p.locator("canvas[data-target=uptake]").waitFor();
    assert.match(await p.locator(".measures").innerText(), /Protein uptake/);
    assert.equal(await angle(), lining);
    await click("One villus");
    await p.locator("canvas[data-tissue=villus]").waitFor();
    await click("Back inside");
    await p.locator("canvas[data-tissue=tunnel][data-target=uptake]").waitFor();
    await p.waitForTimeout(480);
    assert.equal(await angle(), lining);
    await click("Along folds");
    await p.waitForTimeout(520);
    assert.equal(await angle(), near);
    assert.equal(await travel.inputValue(), "100");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48");
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const pose = () => canvas.getAttribute("data-camera");
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    await click("Oxygen transfer");
    const sample = async (part: string) => p.locator("[data-loupe=" + part + "] .insideGlass b").innerText();
    await p.locator("canvas[data-extent=oxygen]").waitFor();
    const overview = await pose();
    assert.match(await sample("lungs"), /193 mL/);
    assert.match(await sample("muscle"), /78 mL/);
    await click("Select air sac");
    await p.locator("canvas[data-preview=lungs]").waitFor();
    assert.equal(await pose(), overview);
    await click("Select working muscle");
    await p.locator("canvas[data-preview=muscle]").waitFor();
    assert.equal(await pose(), overview);
    await click("Enter muscle fibre");
    await p.locator("canvas[data-tissue=fibres]").waitFor();
    await click("Whole body");
    await p.locator("canvas[data-extent=oxygen]").waitFor();
    assert.equal(await pose(), overview);
    await click("Less hemoglobin");
    await ready();
    assert.match(await sample("lungs"), /134 mL/);
    assert.match(await sample("muscle"), /20 mL/);
    assert.equal(await p.locator(".loadBar i").count(), 2);
    await click("See recovery · 20:30");
    await p.locator("[data-loupe=muscle] b").filter({ hasText: "127 mL" }).waitFor();
    await click("See blood route");
    await p.locator("canvas[data-extent=delivery]").waitFor();
    assert.match(await p.locator("[data-loupe=drain]").innerText(), /127/);
    await click("Whole body");
    await p.locator("canvas[data-extent=oxygen]").waitFor();
    await click("Enter air sac");
    await p.locator("canvas[data-tissue=air-sac]").waitFor();
    await click("Whole body");
    await click("Full body");
    await p.locator("canvas:not([data-extent=oxygen])").waitFor();
    assert.equal(await p.locator("[data-loupe=muscle]").count(), 0);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=balance");
    await ready();
    const head = p.locator("canvas[data-tissue=balance]");
    await head.waitFor();
    const step = p.getByRole("slider", { name: "Head turn" });
    await step.fill("66");
    const gaze = p.getByRole("group", { name: "Gaze relative to a fixed target" });
    await gaze.getByText("On target", { exact: true }).waitFor();
    await click("Face view");
    await p.locator("canvas[data-extent=eye-motion]").waitFor();
    const face = await head.getAttribute("data-camera");
    await click("Half response");
    await gaze.getByText("9.0° off", { exact: true }).waitFor();
    assert.match(await gaze.innerText(), /18° left/);
    await p.getByRole("combobox", { name: "Turn head" }).selectOption("right");
    await p.locator('canvas[data-turn="right-half"]').waitFor();
    await click("Eye muscles");
    await heading("Eye muscles");
    await p.locator("canvas[data-target=rectus]").waitFor();
    assert.equal(await head.getAttribute("data-camera"), face);
    assert.equal(await step.inputValue(), "66");
    assert.match(await gaze.innerText(), /9° left/);
    await step.fill("100");
    await gaze.getByText("On target", { exact: true }).waitFor();
    await click("Full head");
    await click("Back to brain");
    await click("Hearing");
    await p.locator("canvas[data-tissue=ear]").waitFor();
    await click("Balance");
    await head.waitFor();
    await click("Back to hearing");
    await p.locator("canvas[data-tissue=ear]").waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=balance");
    await ready();
    await p.locator("canvas[data-tissue=balance]").waitFor();
    const step = p.getByRole("slider", { name: "Head turn" });
    await step.fill("35");
    await click("Right ear");
    await click("Half response");
    await click("Canals");
    const side = p.getByRole("combobox", { name: "Inspect ear" });
    const cut = p.getByRole("slider", { name: "Open canal walls" });
    await p.locator("canvas[data-tissue=canals][data-ear-side=right]").waitFor();
    assert.equal(await step.inputValue(), "35");
    await p.getByText("Right · less signal", { exact: true }).waitFor();
    await cut.fill("0");
    await click("At the sensor");
    await p.locator("[data-extent=cupula]").waitFor();
    assert.equal(await cut.inputValue(), "100");
    const pose = await p.locator(".bodyScene canvas").getAttribute("data-camera");
    await click("Cupula");
    await heading("Cupula");
    assert.equal(await side.inputValue(), "right");
    await click("Compare ears");
    await p.getByText("Left · more signal", { exact: true }).waitFor();
    await p.getByRole("combobox", { name: "Turn head" }).selectOption("right");
    await p.getByText("Left · less signal", { exact: true }).waitFor();
    assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), pose);
    await click("Back to head");
    await p.locator("canvas[data-tissue=balance][data-turn=right-half][data-target=right]").waitFor();
    assert.equal(await step.inputValue(), "35");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=canals~balance");
    await ready();
    await p.locator("canvas[data-tissue=canals]").waitFor();
    const step = p.getByRole("slider", { name: "Head turn" });
    await step.fill("35");
    await click("At the sensor");
    await click("Cupula");
    await click("Hair cells");
    await p.locator("canvas[data-tissue=ampulla]").waitFor();
    assert.equal(await step.inputValue(), "35");
    const zoom = p.getByRole("combobox", { name: "Magnify sensor" });
    await zoom.selectOption("bundle-tip");
    await click("Tall hair");
    await p.locator("canvas[data-extent=bundle-tip][data-target=tall]").waitFor();
    const cv = p.locator(".bodyScene canvas");
    const pose = await cv.getAttribute("data-camera");
    await click("Right ear signal");
    await p.locator("canvas[data-ear-side=right]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    const right = p.getByRole("button", { name: "Right ear signal" });
    assert.equal(await right.getAttribute("aria-pressed"), "true");
    assert.match(await right.innerText(), /Less/i);
    await zoom.selectOption("nerve-ending");
    await click("Release");
    await p.locator("canvas[data-extent=nerve-ending][data-target=ribbon]").waitFor();
    await p.getByRole("combobox", { name: "Turn head" }).selectOption("right");
    assert.match(await right.innerText(), /More/i);
    await click("Back to canals");
    await p.locator("canvas[data-extent=cupula][data-target=cupula][data-ear-side=right]").waitFor();
    await click("Hair cells");
    await click("Follow to head");
    await p.locator("canvas[data-tissue=balance][data-turn=right]").waitFor();
    assert.equal(await step.inputValue(), "35");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thyroid&view=thyroid");
    await ready();
    const scene = p.locator("canvas[data-tissue=thyroid]");
    await scene.waitFor();
    await p.locator(".stepList li button").nth(3).click();
    const chart = p.locator(".thyroidTrace b");
    assert.deepEqual(await chart.allTextContents(), ["2.75×", "0.73×", "0.74×"]);
    const open = p.getByRole("slider", { name: "Open thyroid lobes" });
    await open.fill("0");
    const angle = p.getByRole("combobox", { name: "Thyroid angle" });
    await angle.selectOption("thyroid-back");
    await click("Parathyroids");
    await heading("Parathyroids");
    await angle.selectOption("thyroid-follicles");
    await click("Follicles");
    await p.locator("canvas[data-extent=thyroid-follicles][data-target=follicles]").waitFor();
    assert.equal(await open.inputValue(), "100");
    const pose = await scene.getAttribute("data-camera");
    await click("Usual capacity");
    await p.locator("canvas[data-thyroid=steady]").waitFor();
    assert.deepEqual(await chart.allTextContents(), ["1.00×", "1.00×", "1.00×"]);
    assert.equal(await scene.getAttribute("data-camera"), pose);
    assert.equal(await scene.getAttribute("data-target"), "follicles");
    await click("Half capacity");
    await p.locator(".stepList li button").nth(4).click();
    assert.deepEqual(await chart.allTextContents(), ["2.82×", "1.48×", "0.74×"]);
    await click("Back to thyroid");
    await heading("Thyroid");
    await click("Open thyroid");
    await scene.waitFor();
    assert.equal(await p.getByRole("slider", { name: "Thyroid feedback" }).inputValue(), "50");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thyroid&view=thyroid~~follicles");
    await ready();
    await p.locator(".stepList li button").nth(3).click();
    const gland = p.locator("canvas[data-tissue=thyroid]");
    const angle = p.getByRole("combobox", { name: "Thyroid angle" });
    await angle.selectOption("thyroid-right");
    await click("Follicles");
    await p.locator("canvas[data-extent=thyroid-right][data-target=follicles]").waitFor();
    const old = await gland.getAttribute("data-camera");
    await click("One follicle");
    const scene = p.locator("canvas[data-tissue=follicle]");
    await scene.waitFor();
    assert.deepEqual(await p.locator(".thyroidTrace b").allTextContents(), ["2.75×", "0.73×", "0.74×"]);
    const cut = p.getByRole("slider", { name: "Open thyroid follicle" });
    await cut.fill("0");
    await click("Cell edge");
    await p.locator("canvas[data-extent=cell-edge]").waitFor();
    assert.equal(await cut.inputValue(), "100");
    const pose = await scene.getAttribute("data-camera");
    await click("One cell");
    await heading("One cell");
    await click("Outer edge");
    await heading("Outer edge");
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await click("Usual capacity");
    await p.locator("canvas[data-thyroid=steady][data-target=basal]").waitFor();
    await click("Back to gland");
    await p
      .locator("canvas[data-extent=thyroid-right][data-thyroid=steady][data-target=follicles]")
      .waitFor();
    assert.equal(await gland.getAttribute("data-camera"), old);
    assert.equal(await p.getByRole("slider", { name: "Thyroid feedback" }).inputValue(), "38");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thyroid&view=follicle~thyroid!!follicles~~steady");
    await ready();
    const stages = p.locator(".stepList li button");
    await stages.nth(4).click();
    await click("Cell edge");
    await click("One cell");
    await p.locator("canvas[data-extent=cell-edge][data-target=cell]").waitFor();
    await click("One release");
    const section = p.locator("canvas[data-tissue=thyrocyte]");
    await section.waitFor();
    await stages.nth(4).click();
    await p.getByRole("combobox", { name: "Thyroid cell view" }).selectOption("t4-carrier");
    await p.locator("canvas[data-extent=t4-carrier]").waitFor();
    const pose = await section.getAttribute("data-camera");
    await click("Thyroxine");
    await heading("Thyroxine");
    await click("Hold cleavage");
    await p.locator("canvas[data-cleavage=held][data-target='']").waitFor();
    assert.equal(await section.getAttribute("data-camera"), pose);
    await click("MCT8");
    await heading("MCT8");
    await click("Allow cleavage");
    await p.locator("canvas[data-cleavage=active][data-target=carrier]").waitFor();
    await click("Back to follicle");
    await p.locator("canvas[data-extent=cell-edge][data-target=cell][data-thyroid=steady]").waitFor();
    assert.equal(await p.getByRole("slider", { name: "Thyroid feedback" }).inputValue(), "50");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thyroid&view=thyroid");
    await ready();
    const steps = p.locator(".stepList li button");
    await steps.nth(3).click();
    await click("TSH source");
    const view = p.locator("canvas[data-tissue=thyroid-axis]");
    await view.waitFor();
    const readings = p.locator(".axisSource b");
    assert.deepEqual(await readings.allTextContents(), ["TSH 2.75×", "Free T4 0.74×", "Release 0.73×"]);
    const angle = await view.getAttribute("data-camera");
    await click("Inspect blood");
    await heading("Blood");
    await click("Inspect pituitary");
    await heading("TSH cells");
    assert.equal(await view.getAttribute("data-camera"), angle);
    await click("Pituitary section");
    await p.locator("canvas[data-extent=portal-bed]").waitFor();
    await click("Portal vessels");
    await heading("Portal vessels");
    await p.getByRole("combobox", { name: "Feedback view" }).selectOption("tsh-cell");
    await steps.nth(4).click();
    await click("Usual capacity");
    await p.locator("canvas[data-extent=tsh-cell][data-thyroid=steady]").waitFor();
    await click("Back to gland");
    await p.locator("canvas[data-tissue=thyroid][data-thyroid=steady]").waitFor();
    assert.equal(await p.getByRole("slider", { name: "Thyroid feedback" }).inputValue(), "50");
    await p.goto(url + "?case=drink&dose=600&t=24&organ=pituitary&view=pituitary");
    await ready();
    await click("Front lobe");
    await click("TSH source");
    await view.waitFor();
    await click("Back to gland");
    await p.locator("canvas[data-tissue=thyroid]").waitFor();
    await click("Back to thyroid");
    await p.locator("canvas[data-tissue=pituitary][data-target=front]").waitFor();
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=thyroid&view=thyroid-axis~thyroid&pose=-0.3863005,0.0276587,0.9219582,0,0,0&angle=head-neck&cut=100&phase=0.375",
    );
    await ready();
    await p.getByRole("button", { name: "Inspect pituitary" }).waitFor({ timeout: 15000 });
    await p.getByRole("button", { name: "Inspect thyroid" }).waitFor({ timeout: 15000 });
    await p.getByRole("button", { name: "Inspect blood" }).waitFor({ timeout: 15000 });
    assert.equal(await p.getByRole("slider", { name: "Thyroid feedback" }).inputValue(), "38");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thyroid&view=thyroid");
    await ready();
    await click("Parathyroids");
    await click("Calcium");
    const view = p.locator("canvas[data-tissue=parathyroid]");
    await view.waitFor();
    await p.locator(".stepList li button").nth(3).click();
    const labels = p.locator(".calciumTrace b");
    assert.deepEqual(await labels.allTextContents(), ["1.12 mmol/L", "2.80×", "2.72×", "1.18%"]);
    const main = await view.getAttribute("data-camera");
    await click("Right upper");
    await heading("Right upper");
    assert.equal(await view.getAttribute("data-camera"), main);
    await click("One gland");
    await p.locator("canvas[data-extent=upper-right]").waitFor();
    const pose = await view.getAttribute("data-camera");
    const bounds = (await view.boundingBox())!;
    const center = () =>
      p.screenshot({
        clip: {
          x: bounds.x + bounds.width / 2 - 64,
          y: bounds.y + bounds.height / 2 - 82,
          width: 128,
          height: 164,
        },
      });
    const before = await center();
    await click("Hold PTH");
    await p.locator("canvas[data-calcium=fixed]").waitFor();
    assert.deepEqual(await labels.allTextContents(), ["1.12 mmol/L", "1.00×", "1.00×", "2.00%"]);
    assert.equal(await view.getAttribute("data-camera"), pose);
    assert.ok(!before.equals(await center()), "Visual response to PTH at a paused time");
    await click("Capillaries");
    await heading("Capillaries");
    await click("Allow PTH");
    await p.locator("canvas[data-calcium=responsive][data-target=bed]").waitFor();
    await p.getByRole("combobox", { name: "Parathyroid view" }).selectOption("lower-left");
    await p.getByRole("slider", { name: "Open parathyroid glands" }).fill("46");
    await click("Back to thyroid");
    await p.locator("canvas[data-tissue=thyroid][data-target=calcium]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=parathyroids&view=parathyroid~~upper-right&pose=0.0924516,0.0566639,0.9941036,0,0,0&angle=upper-right&cut=100&phase=0.35",
    );
    await ready();
    const gland = p.locator(
      "canvas[data-tissue=parathyroid][data-extent=upper-right][data-target=upper-right]",
    );
    await gland.waitFor();
    const pose = await gland.getAttribute("data-camera");
    await click("At kidney");
    const lumen = p.locator("canvas[data-tissue=distal]");
    await lumen.waitFor();
    const outputs = p.locator(".calciumTrace b");
    assert.deepEqual(await outputs.allTextContents(), ["1.12 mmol/L", "2.72×", "6.82%", "1.18%"]);
    const bounds = (await lumen.boundingBox())!;
    const outlet = () =>
      p.screenshot({
        clip: {
          x: bounds.x + bounds.width * 0.75,
          y: bounds.y + bounds.height * 0.35,
          width: 68,
          height: 78,
        },
      });
    const before = await outlet();
    await click("Hold PTH");
    await p.locator("canvas[data-tissue=distal][data-calcium=fixed]").waitFor();
    assert.deepEqual(await outputs.allTextContents(), ["1.12 mmol/L", "1.00×", "6.00%", "2.00%"]);
    assert.ok(!before.equals(await outlet()), "Gold band changes at the outlet");
    await click("Across the wall");
    await p.locator("canvas[data-extent=mineral-cell]").waitFor();
    const close = await lumen.getAttribute("data-camera");
    await click("TRPV5");
    await heading("TRPV5");
    await click("Calbindin");
    await heading("Calbindin");
    assert.equal(await lumen.getAttribute("data-camera"), close);
    await click("Back to glands");
    await gland.waitFor();
    assert.equal(await gland.getAttribute("data-calcium"), "fixed");
    assert.equal(await gland.getAttribute("data-camera"), pose);
    await click("At kidney");
    await lumen.waitFor();
    await click("Allow PTH");
    await p.getByRole("slider", { name: "Open distal tubule" }).fill("62");
    await click("Back to glands");
    await gland.waitFor();
    assert.equal(await gland.getAttribute("data-calcium"), "responsive");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=bones&view=marrow~inside");
    await ready();
    await click("Struts");
    await click("Bone surface");
    const cell = p.locator("canvas[data-tissue=remodel]");
    await cell.waitFor();
    const stage = async (n: number) => p.locator(".stepList li button").nth(n).click();
    await stage(1);
    const pose = await cell.getAttribute("data-camera");
    await click("Osteoclast");
    await heading("Osteoclast");
    assert.equal(await cell.getAttribute("data-camera"), pose);
    await p.getByRole("slider", { name: "Bone remodeling" }).fill("100");
    await p.locator("canvas[data-target=clast]").waitFor();
    await click("See it work");
    assert.equal(await p.getByRole("slider", { name: "Bone remodeling" }).inputValue(), "21");
    await click("Cell surface");
    await p.locator("canvas[data-extent=bone-cell]").waitFor();
    await click("Osteoclast");
    await stage(5);
    const data = p.locator(".thyroidTrace b");
    assert.deepEqual(await data.allTextContents(), ["100.00%", "100.00%", "100.00%"]);
    const bounds = (await cell.boundingBox())!;
    const surface = () =>
      p.screenshot({
        clip: {
          x: bounds.x + bounds.width * 0.5 - 74,
          y: bounds.y + bounds.height * 0.5 - 68,
          width: 148,
          height: 135,
        },
      });
    const full = await surface();
    await click("Partial refill");
    await p.locator("canvas[data-refill=limited]").waitFor();
    assert.deepEqual(await data.allTextContents(), ["100.00%", "65.00%", "65.00%"]);
    assert.ok(!full.equals(await surface()), "A real depression remains at partial refill");
    await p.getByRole("slider", { name: "Section through bone" }).fill("58");
    await click("Back to marrow");
    await heading("Struts");
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=parathyroids&view=parathyroid~~upper-right&pose=0.0924516,0.0566639,0.9941036,0,0,0&angle=upper-right&cut=100&phase=0.35",
    );
    await ready();
    await click("Bone");
    await cell.waitFor();
    await stage(4);
    await click("Back to glands");
    await heading("Right upper");
    assert.equal(await p.getByRole("slider", { name: "Calcium response" }).inputValue(), "35");
  }
  {
    const trial =
      "case=run&dose=60&t=48&organ=parathyroids&view=parathyroid~~upper-right&pose=0.0924516,0.0566639,0.9941036,0,0,0&angle=upper-right&cut=100&phase=0.35";
    await p.setViewportSize({ width: 320, height: 736 });
    await p.goto(url + "?" + trial);
    await ready();
    const part = p.locator("canvas[data-target=upper-right][data-extent=upper-right]");
    await part.waitFor();
    const check = async (width: number, height: number, min: number) => {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(400);
      const rects = await p.evaluate(() => {
        const canvas = document.querySelector(".bodyScene canvas")!.getBoundingClientRect();
        const overlaps = [".depthTop", ".sites", ".opening", ".camera", "footer"].filter((q) => {
          const r = document.querySelector(q)!.getBoundingClientRect();
          return (
            Math.min(canvas.right, r.right) > Math.max(canvas.left, r.left) + 1 &&
            Math.min(canvas.bottom, r.bottom) > Math.max(canvas.top, r.top) + 1
          );
        });
        return {
          w: document.documentElement.scrollWidth,
          h: canvas.height,
          overlaps,
          rail: document.querySelector(".localRail")!.getBoundingClientRect().bottom,
        };
      });
      assert.equal(rects.w, width);
      assert.deepEqual(rects.overlaps, []);
      assert.ok(rects.h >= min, JSON.stringify(rects));
      assert.ok(rects.rail <= height + 2, JSON.stringify(rects));
      assert.equal(await p.getByRole("slider", { name: "Calcium response" }).inputValue(), "35");
      assert.ok(await part.isVisible());
    };
    await check(320, 568, 175);
    await check(320, 736, 222);
    await click("Hold PTH");
    await check(390, 844, 300);
    await check(844, 390, 170);
    await p.getByRole("button", { name: /All steps/ }).click();
    await p.locator(".stepList li button").nth(3).click();
    await click("Right upper");
    await check(844, 390, 170);
    await p.getByTitle("Expand anatomy").click();
    await check(844, 390, 248);
    await check(640, 360, 215);
    await check(375, 812, 340);
    await p.getByTitle("Restore panels").click();
    await check(375, 812, 274);
    await click("Allow PTH");
    await p.getByRole("button", { name: /All steps/ }).click();
    await p.locator(".stepList li button").nth(1).click();
    assert.equal(await p.getByRole("slider", { name: "Calcium response" }).inputValue(), "13");
    await p.setViewportSize({ width: 1366, height: 768 });
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=90&organ=stomach");
    await ready();
    const c = p.getByLabel("Open stomach wall");
    await c.waitFor();
    const frame = p.locator(".bodyScene canvas");
    await click("Freeze motion");
    const bounds = (await frame.boundingBox())!;
    const camera = await frame.getAttribute("data-camera");
    const section = () =>
      p.screenshot({
        clip: { x: bounds.x + bounds.width * 0.5 - 165, y: bounds.y + 78, width: 330, height: 250 },
      });
    // Wait for the frozen frame to reach the compositor on cold shader loads.
    const painted = () =>
      p.evaluate(
        () =>
          new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      );
    await painted();
    const closed = await section();
    const handle = (await c.boundingBox())!;
    await p.mouse.move(handle.x + 9, handle.y + 3);
    await p.mouse.down();
    await p.mouse.move(handle.x + handle.width * 0.73, handle.y + 3, { steps: 7 });
    await p.mouse.up();
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    assert.ok(Math.abs(Number(await c.inputValue()) - 74) < 3, "Opening continued through transition");
    assert.equal(await frame.getAttribute("data-camera"), camera);
    assert.deepEqual(await frame.boundingBox(), bounds);
    assert.ok(!closed.equals(await section()), "A real opening appeared in the same place");
    await click("Back to stomach");
    await p.locator('canvas[data-tissue=""]').waitFor();
    await painted();
    assert.ok(closed.equals(await section()), "Closed surface and cut share the same tissue");
    await frame.click({ position: { x: bounds.width / 2 + 64, y: bounds.height * 0.39 } });
    await heading("Wall");
    assert.equal(await c.inputValue(), "0");
    assert.equal(await frame.getAttribute("data-camera"), camera);
    await click("Outlet");
    await heading("Outlet");
    await c.fill("73");
    await click("Past the outlet");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    await click("Back to cutaway");
    await heading("Outlet");
    assert.equal(await c.inputValue(), "73");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "90");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(540);
    const phone = await frame.boundingBox();
    assert.ok(phone && phone.height >= 251);
    const phoneHandle = await c.boundingBox();
    const seek = p.getByLabel("Scrub stomach contraction");
    const phoneWave = await seek.boundingBox();
    assert.ok(phoneHandle && phoneWave && phoneWave.y > phoneHandle.y + phoneHandle.height);
    await click("Back to stomach");
    await p.waitForTimeout(500);
    assert.deepEqual(await frame.boundingBox(), phone);
    assert.deepEqual(await c.boundingBox(), phoneHandle);
    assert.deepEqual(await seek.boundingBox(), phoneWave);
    assert.ok((await p.locator(".lenses").boundingBox())!.x >= 0);
    await p.setViewportSize({ width: 1366, height: 768 });
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=90&organ=stomach");
    const seek = p.getByLabel("Scrub stomach contraction"),
      clock = p.getByLabel("Experiment time");
    await click("The outlet opens");
    const opened = async () => {
      await p.getByRole("button", { name: "The outlet opens", pressed: true }).waitFor();
      assert.equal(await seek.inputValue(), "68");
      assert.equal(await clock.inputValue(), "90");
    };
    await opened();
    await click("Cutaway");
    await opened();
    await click("Step inside");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await opened();
    const toward = p.getByLabel("Approach the stomach outlet");
    await toward.fill("67");
    await p.waitForTimeout(650);
    const canvas = p.locator(".bodyScene canvas"),
      v = (await canvas.boundingBox())!;
    const snap = () =>
      p.screenshot({
        clip: { x: v.x + v.width / 2 - 65, y: v.y + v.height / 2 - 65, width: 130, height: 130 },
      });
    const through = await snap();
    await click("The outlet closes");
    await p.getByRole("button", { name: "The outlet closes", pressed: true }).waitFor();
    assert.ok(!through.equals(await snap()), "The opening narrows in the rendered lumen");
    await seek.fill("68");
    await opened();
    assert.ok(through.equals(await snap()));
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("phase"), "0.68");
    await p.goto(href);
    await opened();
    assert.equal(await toward.inputValue(), "67");
    await p.waitForTimeout(650);
    assert.ok(through.equals(await snap()), "A link holds the same position and pulse");
    await click("Past the outlet");
    await p.locator(".bodyScene[data-state=ready] canvas[data-tissue=bend]").waitFor();
    await opened();
    await seek.fill("39");
    await p.getByRole("button", { name: "The wall squeezes toward the outlet", pressed: true }).waitFor();
    await click("Back inside stomach");
    await toward.waitFor();
    assert.equal(await seek.inputValue(), "39");
    await click("Play contraction");
    await p.waitForFunction(
      () =>
        document.querySelector<HTMLInputElement>('[aria-label="Scrub stomach contraction"]')?.value !== "39",
    );
    await click("Pause contraction");
    assert.equal(await clock.inputValue(), "90");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1",
    );
    const squeeze = p.getByLabel("Scrub stomach contraction"),
      clock = p.getByLabel("Experiment time");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await ready();
    await p.waitForTimeout(650);
    const frame = p.locator(".bodyScene canvas");
    const cell = await frame.boundingBox();
    assert.ok(cell);
    const portion = () =>
      p.screenshot({
        clip: { x: cell.x + cell.width * 0.5 - 132, y: cell.y + cell.height * 0.65, width: 264, height: 103 },
      });
    const first = await portion(),
      cam = await frame.getAttribute("data-camera");
    for (const [t, n] of [
      ["Mixing · 12 min", "24"],
      ["Later · 45 min", "90"],
      ["Early · 1 min", "2"],
    ]) {
      await click(t);
      await p.waitForTimeout(500);
      assert.equal(await clock.inputValue(), n);
      assert.equal(await squeeze.inputValue(), "68");
      assert.equal(await frame.getAttribute("data-camera"), cam);
      assert.equal(first.equals(await portion()), n === "2");
    }
    await click("Mixing · 12 min");
    await click("Contents");
    await heading("Contents");
    await p
      .getByText(/16.42 g of stomach protein.*4.60 g/)
      .first()
      .waitFor();
    await click("One gland");
    await p.locator("canvas[data-tissue=gland]").waitFor();
    await click("Back inside");
    await p.locator("canvas[data-tissue=antrum][data-target=meal]").waitFor();
    assert.equal(await clock.inputValue(), "24");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=90&organ=stomach&view=activity&pose=0,0,1,0,0,0&angle=emptying&phase=0.68&still=1",
    );
    const cv = p.locator("canvas[data-extent=emptying]");
    const seek = p.getByLabel("Scrub stomach contraction");
    const check = async () => {
      await cv.waitFor();
      await p.getByRole("button", { name: "The outlet opens", pressed: true }).waitFor();
      await p.locator("[data-loupe=antrum][data-rect]").waitFor();
      await p.waitForTimeout(530);
      assert.equal(await seek.inputValue(), "68");
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "90");
    };
    await ready();
    await check();
    const camera = await cv.getAttribute("data-camera");
    const one = (key: string) => p.locator("[data-loupe=" + key + "]");
    const windowClip = async (key: string) => {
      const r = await one(key).boundingBox();
      assert.ok(r);
      return p.screenshot({
        clip: {
          x: r.x + r.width * 0.25,
          y: r.y + r.height * 0.25,
          width: r.width * 0.5,
          height: r.height * 0.5,
        },
      });
    };
    assert.match(await one("antrum").innerText(), /32.0 g carbs/);
    assert.match(await one("bend").innerText(), /21.3 g carbs/);
    const ring = await windowClip("antrum"),
      down = await windowClip("bend");
    await click("The outlet closes");
    await p.getByRole("button", { name: "The outlet closes", pressed: true }).waitFor();
    assert.ok(!ring.equals(await windowClip("antrum")) && !down.equals(await windowClip("bend")));
    await click("The outlet opens");
    await check();
    assert.ok(ring.equals(await windowClip("antrum")) && down.equals(await windowClip("bend")));
    for (const [from, select, enter] of [
      ["bend", "Select first bend", "Enter first bend"],
      ["antrum", "Select outlet", "Enter stomach outlet"],
    ]) {
      await click(select);
      await one(from).locator(".glass[aria-pressed=true]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      await click(enter);
      await p.locator("canvas[data-tissue=" + from + "]").waitFor();
      assert.equal(await seek.inputValue(), "68");
      await click("Back to transfer");
      await check();
      await one(from).locator(".glass[aria-pressed=true]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
    }
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=90");
    await ready();
    await click("Protein");
    await click("Emptying");
    await heading("What gets through?");
    await p.locator("[data-loupe=antrum]").filter({ hasText: "10.2 g protein" }).waitFor();
    await p.locator("[data-loupe=bend]").filter({ hasText: "9.8 g protein" }).waitFor();
    await click("The outlet opens");
    const clock = p.getByLabel("Experiment time");
    assert.equal(await clock.inputValue(), "90");
    await click("Whole body");
    await p.getByRole("button", { name: /Protein · 24 g/, pressed: true }).waitFor();
    assert.equal(await clock.inputValue(), "90");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=pineal&view=night");
    await ready();
    const scene = p.locator("canvas[data-tissue=night][data-evening=dim]");
    await scene.waitFor();
    const time = p.getByRole("slider", { name: "Time of day" });
    assert.equal(await time.inputValue(), "630");
    const readings = p.locator(".eveningTrace b");
    assert.deepEqual(await readings.allTextContents(), ["0.02", "0.98", "0.96", "0.75"]);
    const pose = await scene.getAttribute("data-camera");
    await click("Inspect neck relay");
    await p.locator("canvas[data-target=neck]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await click("Inspect neck relay");
    await click("Brain close-up");
    await p.locator("canvas[data-extent=clock-head]").waitFor();
    const eye = await scene.getAttribute("data-camera");
    const a = await scene.screenshot();
    await click("Light at 21:00");
    const room = p.locator("canvas[data-tissue=night][data-evening=room]");
    await room.waitFor();
    assert.equal(await room.getAttribute("data-camera"), eye);
    assert.equal(await time.inputValue(), "630");
    assert.deepEqual(await readings.allTextContents(), ["0.77", "0.23", "0.23", "0.23"]);
    assert.ok(!a.equals(await room.screenshot()), "The same head shows different signals at 22:30");
    await time.fill("675");
    assert.match((await time.getAttribute("aria-valuetext")) ?? "", /23:15/);
    assert.deepEqual(await readings.allTextContents(), ["0.02", "0.98", "0.78", "0.33"]);
    await click("Whole path");
    await p.locator("canvas[data-extent=clock-path]").waitFor();
    assert.equal(await room.getAttribute("data-camera"), pose);
    await click("Back to Pineal");
    await click("Day & night");
    await scene.waitFor();
    assert.equal(await time.inputValue(), "675");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=pineal&view=night");
    await ready();
    const path = p.locator("canvas[data-tissue=night]");
    await path.waitFor();
    await click("Inspect pineal");
    await p.locator("canvas[data-tissue=night][data-target=gland]").waitFor();
    const pose = await path.getAttribute("data-camera");
    await click("Open gland");
    const section = p.locator("canvas[data-tissue=pineal]");
    await section.waitFor();
    const cut = p.getByLabel("Open pineal gland");
    await cut.fill("39");
    await click("One vessel");
    await p.locator("canvas[data-extent=pineal-bed]").waitFor();
    assert.equal(await cut.inputValue(), "100");
    const cam = await section.getAttribute("data-camera");
    await click("Nerve endings");
    await p.locator("canvas[data-tissue=pineal][data-target=ending]").waitFor();
    assert.equal(await section.getAttribute("data-camera"), cam);
    await click("Light at 21:00");
    await p.locator("canvas[data-evening=room][data-target=ending]").waitFor();
    await p.getByLabel("Time of day").fill("675");
    await click("Back to light path");
    await p.locator("canvas[data-tissue=night][data-evening=room][data-target=gland]").waitFor();
    assert.equal(await path.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Time of day").inputValue(), "675");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thymus&view=thymus");
    await ready();
    const section = p.locator("canvas[data-tissue=thymus]");
    await section.waitFor();
    const time = p.getByLabel("T cell development");
    const opening = p.getByLabel("Open thymus");
    await time.fill("38");
    const track = p.getByRole("button", { name: "Inspect developing T cell" });
    await track.waitFor();
    const pose = await section.getAttribute("data-camera");
    await track.click();
    await p.locator("canvas[data-target=cell]").waitFor();
    assert.equal(await section.getAttribute("data-camera"), pose);
    await track.click();
    await opening.fill("0");
    await track.waitFor({ state: "hidden" });
    await click("One lobule");
    await p.locator("canvas[data-extent=t-lobule]").waitFor();
    assert.equal(await opening.inputValue(), "100");
    await time.fill("95");
    await p.waitForTimeout(370);
    assert.equal(await time.getAttribute("aria-valuetext"), "In circulation");
    const cam = await section.getAttribute("data-camera"),
      late = await section.screenshot();
    await click("Try strong response");
    await p.locator("canvas[data-selection=strong]").waitFor();
    assert.equal(await time.getAttribute("aria-valuetext"), "Cleared here");
    assert.ok(!late.equals(await section.screenshot()));
    assert.equal(await section.getAttribute("data-camera"), cam);
    await p.getByLabel("T cell example").selectOption("miss");
    await p.locator("canvas[data-selection=miss]").waitFor();
    assert.equal(await time.inputValue(), "95");
    await click("Both lobes");
    await track.waitFor();
    assert.equal(await section.getAttribute("data-camera"), pose);
    assert.match(await track.innerText(), /Cleared/);
    await click("Back to Thymus");
    await click("Track a T cell");
    await section.waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=thymus&view=thymus");
    await ready();
    const thymus = p.locator("canvas[data-tissue=thymus]");
    await thymus.waitFor();
    await p.getByLabel("T cell development").fill("95");
    await click("One lobule");
    await p.locator("canvas[data-extent=t-lobule]").waitFor();
    const cam = await thymus.getAttribute("data-camera");
    await click("Follow to lymph node");
    const node = p.locator("canvas[data-tissue=node]");
    await node.waitFor();
    const time = p.getByLabel("T cell visit"),
      zone = p.getByLabel("Node view");
    await time.fill("27");
    await zone.selectOption("node-wall");
    await p.locator("canvas[data-extent=node-wall]").waitFor();
    assert.equal(await time.getAttribute("aria-valuetext"), "Crossing wall");
    const wall = await node.getAttribute("data-camera");
    await click("Blood");
    await p.locator("canvas[data-tissue=node][data-target=hev]").waitFor();
    assert.equal(await node.getAttribute("data-camera"), wall);
    await click("Blood");
    await time.fill("91");
    await zone.selectOption("node-exit");
    await p.locator("canvas[data-extent=node-exit]").waitFor();
    await node.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((a) => a.finished));
    });
    const exit = await node.getAttribute("data-camera"),
      a = await node.screenshot();
    assert.equal(await time.getAttribute("aria-valuetext"), "In lymph");
    await click("Let it pass");
    await p.locator("canvas[data-patrol=pass]").waitFor();
    assert.equal(await time.inputValue(), "91");
    assert.equal(await time.getAttribute("aria-valuetext"), "In blood");
    assert.equal(await node.getAttribute("data-camera"), exit);
    assert.ok(!a.equals(await node.screenshot()));
    await click("Back to Thymus");
    await thymus.waitFor();
    assert.equal(await thymus.getAttribute("data-camera"), cam);
    assert.equal(await p.getByLabel("T cell development").inputValue(), "95");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=vessels&view=node~activity");
    await ready();
    const node = p.locator("canvas[data-tissue=node]");
    await node.waitFor();
    await p.getByLabel("T cell visit").fill("91");
    await p.getByLabel("Node view").selectOption("node-exit");
    await p.locator("canvas[data-extent=node-exit]").waitFor();
    const exit = await node.getAttribute("data-camera");
    await click("Body route");
    const route = p.locator("canvas[data-tissue=drainage]");
    await route.waitFor();
    const phase = p.getByLabel("Return route"),
      zone = p.getByLabel("Drainage view");
    await phase.fill("65");
    await p.locator('button[data-segment="duct"]').waitFor();
    const camera = await route.getAttribute("data-camera");
    assert.equal(await phase.getAttribute("aria-valuetext"), "In the duct");
    await click("Inspect current route segment");
    await p.locator("canvas[data-target=duct]").waitFor();
    assert.equal(await route.getAttribute("data-camera"), camera);
    await click("Inspect current route segment");
    await p.locator("canvas[data-target='']").waitFor();
    await click("Compare veins");
    await p.locator("canvas[data-patrol=pass]").waitFor();
    assert.equal(await phase.inputValue(), "65");
    assert.equal(await phase.getAttribute("aria-valuetext"), "In venous blood");
    for (const z of ["groin", "neck-duct", "leg-map"]) {
      await zone.selectOption(z);
      await p.locator("canvas[data-extent=" + z + "]").waitFor();
      assert.notEqual(await route.getAttribute("data-camera"), camera);
    }
    await click("Back to node");
    await p.locator("canvas[data-tissue=node][data-patrol=pass]").waitFor();
    assert.equal(await node.getAttribute("data-camera"), exit);
    assert.equal(await p.getByLabel("T cell visit").inputValue(), "91");
    assert.equal(await p.getByLabel("T cell visit").getAttribute("aria-valuetext"), "In blood");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=vessels&view=drainage~node!activity");
    await ready();
    const map = p.locator("canvas[data-tissue=drainage]");
    await map.waitFor();
    await p.getByLabel("Drainage view").selectOption("leg-map");
    await p.locator("canvas[data-extent=leg-map]").waitFor();
    await p.getByLabel("Return route").fill("46");
    const whole = await map.getAttribute("data-camera");
    await click("Open lymph pump");
    const pump = p.locator("canvas[data-tissue=collector]");
    await pump.waitFor();
    const phase = p.getByLabel("Lymph pump cycle"),
      cut = p.getByLabel("Open collecting vessel");
    await phase.fill("74");
    await cut.fill("0");
    await p.getByLabel("Lymph pump view").selectOption("pump-inlet");
    await p.locator("canvas[data-extent=pump-inlet]").waitFor();
    assert.equal(await cut.inputValue(), "100");
    assert.equal(await phase.getAttribute("aria-valuetext"), "Forward flow");
    const angle = await pump.getAttribute("data-camera"),
      sealed = await pump.screenshot();
    await click("Leaky inlet");
    await p.locator("canvas[data-seal=gap]").waitFor();
    assert.equal(await phase.inputValue(), "74");
    assert.equal(await phase.getAttribute("aria-valuetext"), "Some returns");
    assert.equal(await pump.getAttribute("data-camera"), angle);
    assert.ok(!sealed.equals(await pump.screenshot()));
    await click("Inlet");
    await p.locator("canvas[data-target=inlet][data-seal=gap]").waitFor();
    assert.equal(await pump.getAttribute("data-camera"), angle);
    await click("Back to Route");
    await map.waitFor();
    assert.equal(await map.getAttribute("data-camera"), whole);
    assert.equal(await p.getByLabel("Return route").inputValue(), "46");
  }
  {
    await p.goto(url + "?case=run&dose=70&compare=hemoglobin&t=37");
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    const original = await canvas.getAttribute("data-camera");
    await click("Show all organ labels");
    await click("Stomach");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), original);
    assert.equal(await p.getByRole("button", { name: "Follow a breath" }).count(), 0);
    await click("Enter stomach");
    const cut = p.getByLabel("Open stomach wall");
    await cut.fill("76");
    await click("Outlet");
    await p.locator("canvas[data-tissue=cutaway][data-target=gate]").waitFor();
    const pose = await canvas.getAttribute("data-camera");
    await click("Try a mixed meal");
    await ready();
    await p.locator("canvas[data-tissue=cutaway][data-target=gate]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.equal(await cut.inputValue(), "76");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "24");
    const meal = new URL(p.url()).searchParams;
    assert.equal(meal.get("case"), "meal");
    assert.equal(meal.get("food"), "mixed");
    assert.equal(meal.has("compare"), false);
    await p.getByRole("button", { name: "Contents", exact: true }).waitFor();
    assert.match(await p.locator(".measures").innerText(), /65\.7/);
    const undo = p.getByRole("button", { name: "Restore Exercise" });
    assert.ok(await undo.isVisible());
    await undo.click();
    await ready();
    await p.waitForURL((u) => u.searchParams.get("case") === "run");
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.equal(await canvas.getAttribute("data-target"), "gate");
    assert.equal(await cut.inputValue(), "76");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "37");
    assert.equal(new URL(p.url()).searchParams.get("compare"), "hemoglobin");
    assert.equal(new URL(p.url()).searchParams.get("dose"), "70");
    assert.equal(await p.getByRole("button", { name: "Contents", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gland~cutaway~parietal&compare=acidity",
    );
    await ready();
    const gland = p.locator("canvas[data-tissue=gland][data-target=parietal]");
    await gland.waitFor();
    const pose = await gland.getAttribute("data-camera");
    await click("Acid cell");
    const cell = p.locator("canvas[data-tissue=parietal]");
    await cell.waitFor();
    const phase = p.getByLabel("Parietal cell response");
    await phase.fill("94");
    await p.locator("canvas[data-secretion=ready]").waitFor();
    const here = await cell.getAttribute("data-camera");
    const flowing = await cell.screenshot();
    await click("Turn pumps off");
    await p.locator("canvas[data-secretion=closed]").waitFor();
    assert.equal(await phase.inputValue(), "94");
    assert.notDeepEqual(flowing, await cell.screenshot());
    await click("Pumps");
    await p.locator("canvas[data-target=pump][data-secretion=closed]").waitFor();
    assert.equal(await cell.getAttribute("data-camera"), here);
    await click("Turn pumps on");
    await p.locator("canvas[data-secretion=ready][data-target=pump]").waitFor();
    await click("Back to gland");
    await gland.waitFor();
    assert.equal(await gland.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.equal(
      await p.getByRole("button", { name: "pH 4", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=parietal~gland!cutaway!parietal~pump",
    );
    await ready();
    const cell = p.locator("canvas[data-tissue=parietal][data-target=pump]");
    await cell.waitFor();
    const phase = p.getByLabel("Parietal cell response");
    await phase.fill("94");
    const pose = await cell.getAttribute("data-camera");
    await click("One pump");
    const gate = p.locator("canvas[data-tissue=acid-gate]");
    await gate.waitFor();
    const time = p.getByLabel("Acid pump exchange");
    await time.fill("94");
    const cut = p.getByLabel("Cut through acid pump");
    await click("Pocket view");
    await p.locator("canvas[data-extent=potassium-site]").waitFor();
    await p.locator("[data-ion=potassium]").filter({ hasText: "Held" }).waitFor();
    const pocketPose = await gate.getAttribute("data-camera");
    const opened = await gate.screenshot();
    await cut.fill("0");
    await p.waitForTimeout(320);
    assert.ok(!opened.equals(await gate.screenshot()), "the near membrane must open");
    await cut.fill("100");
    await p.waitForTimeout(370);
    const box = (await gate.boundingBox())!;
    await gate.click({
      position: {
        x: box.width * 0.5,
        y: box.height * (0.5 + 0.42 / Math.max(2.89, (3.58 * box.height) / box.width)),
      },
    });
    await p.locator("canvas[data-tissue=acid-gate][data-target=potassium]").waitFor();
    assert.equal(await gate.getAttribute("data-camera"), pocketPose);
    await click("Block gate");
    await p.locator("canvas[data-secretion=closed]").waitFor();
    await p.locator("[data-ion=potassium]").filter({ hasText: "In gland" }).waitFor();
    assert.equal(await time.inputValue(), "94");
    await click("Back to cell");
    await cell.waitFor();
    assert.equal(await cell.getAttribute("data-secretion"), "closed");
    assert.equal(await phase.inputValue(), "94");
    assert.equal(await cell.getAttribute("data-camera"), pose);
    await click("One pump");
    await gate.waitFor();
    assert.equal(await time.inputValue(), "94");
    await click("Clear gate");
    await click("Back to cell");
    await cell.waitFor();
    assert.equal(await cell.getAttribute("data-secretion"), "ready");
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gland~cutaway~mucus&compare=acidity",
    );
    await ready();
    const gland = p.locator("canvas[data-tissue=gland][data-target=mucus]");
    await gland.waitFor();
    const top = (await p.locator(".depthTop").boundingBox())!,
      field = (await gland.boundingBox())!;
    assert.ok(top.y + top.height <= field.y + 1);
    const start = await gland.getAttribute("data-camera");
    await click("Protection");
    const gel = p.locator("canvas[data-tissue=barrier]");
    await gel.waitFor();
    const depth = p.getByLabel("Sample depth in stomach mucus"),
      time = p.getByLabel("Surface acid challenge");
    await time.fill("98");
    await depth.fill("100");
    await p.locator('[data-reading="Buffered"]').waitFor();
    const pose = await gel.getAttribute("data-camera");
    const first = await gel.screenshot();
    await click("Less bicarbonate");
    await p.locator('[data-reading="Acid present"]').waitFor();
    assert.equal(await time.inputValue(), "98");
    assert.equal(await depth.inputValue(), "100");
    assert.equal(await gel.getAttribute("data-camera"), pose);
    assert.ok(!first.equals(await gel.screenshot()));
    const box = (await gel.boundingBox())!;
    await gel.click({ position: { x: box.width * 0.45, y: box.height * 0.38 } });
    await p.locator('[data-target="gel"]').waitFor();
    const location = Number(await depth.inputValue());
    assert.ok(location >= 20 && location < 65);
    assert.equal(await gel.getAttribute("data-camera"), pose);
    await depth.fill("100");
    await click("Restore buffer");
    await p.locator('[data-reading="Buffered"]').waitFor();
    await depth.fill("0");
    await p.locator('[data-reading="Acid present"]').waitFor();
    await click("Back to gland");
    await gland.waitFor();
    assert.equal(await gland.getAttribute("data-camera"), start);
    assert.equal(
      await p.getByRole("button", { name: "pH 4", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=liver");
    await ready();
    await click("Cutaway");
    const liver = p.locator("canvas[data-tissue=liver-cut]");
    await liver.waitFor();
    const pose = await liver.getAttribute("data-camera");
    const cut = p.getByLabel("Dissect the liver"),
      branches = p.getByLabel("Inspect liver branch");
    assert.equal(await branches.locator("option").count(), 68);
    const closed = async (value: number) => {
      await cut.fill(String(value));
      await p.waitForTimeout(280);
      return liver.screenshot();
    };
    assert.ok(!(await closed(0)).equals(await closed(100)));
    const box = (await liver.boundingBox())!;
    if (box.width > 600) {
      await liver.click({ position: { x: box.width * 0.5 + 0.15 * box.height, y: 0.29 * box.height } });
      await p.locator('canvas[data-target="FJ2415"]').waitFor();
      assert.equal(await branches.inputValue(), "FJ2415");
    }
    await cut.fill("84");
    await branches.selectOption("FJ2414");
    await p.locator('canvas[data-target="FJ2414"]').waitFor();
    assert.equal(await liver.getAttribute("data-camera"), pose);
    await click("Storage");
    await p.locator("canvas[data-tissue=lobule]").waitFor();
    await click("Back to section");
    await liver.waitFor();
    assert.equal(await branches.inputValue(), "FJ2414");
    assert.equal(await cut.inputValue(), "84");
    await click("Bile ducts");
    await click("Secretions");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-tissue=liver-cut][data-target=ducts]").waitFor();
    assert.equal(await liver.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Back to liver");
    await click("Connections");
    await p.locator(".xray").waitFor();
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=liver&view=liver-cut");
    await ready();
    await click("One lobule");
    const tissue = p.locator('canvas[data-tissue="sinusoids"]');
    await tissue.waitFor();
    await click("At the edge");
    await p.locator("[data-tract=portal]").waitFor();
    const close = await tissue.getAttribute("data-camera");
    await click("Portal blood in");
    await p.locator("canvas[data-target=portal]").waitFor();
    await click("Bile out");
    await p.locator("canvas[data-target=bile]").waitFor();
    assert.equal(await tissue.getAttribute("data-camera"), close);
    await click("Secretions");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Back to lobule");
    await p.locator("canvas[data-target=bile]").waitFor();
    await click("Storage");
    await p.locator("canvas[data-tissue=lobule]").waitFor();
    await click("Back to lobule");
    await p.locator("canvas[data-target=bile]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-tissue=liver-cut]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=pancreas");
    await ready();
    await click("Cutaway");
    const section = p.locator('canvas[data-tissue="pancreas-cut"]');
    await section.waitFor();
    const pose = await section.getAttribute("data-camera");
    const level = p.getByLabel("Dissect the pancreas");
    await level.fill("91");
    await click("Accessory duct");
    await p.locator("canvas[data-target=accessory]").waitFor();
    assert.equal(await section.getAttribute("data-camera"), pose);
    await click("Secretions");
    await p.locator("canvas[data-tissue=biliary][data-target=juice]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-target=accessory]").waitFor();
    assert.equal(await level.inputValue(), "91");
    await click("Islets");
    await click("Islet");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-target=hormone]").waitFor();
    assert.equal(await section.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=pancreas&view=pancreas-cut");
    await ready();
    const section = p.locator("canvas[data-tissue=pancreas-cut]");
    await section.waitFor();
    const depth = p.getByLabel("Dissect the pancreas");
    await depth.fill("88");
    await click("Gland");
    await click("Acinus");
    const organ = p.locator('canvas[data-tissue="acinus"]');
    await organ.waitFor();
    const time = p.getByLabel("Acinar release");
    await time.fill("47");
    await click("One granule");
    await p.waitForTimeout(560);
    const pose = await organ.getAttribute("data-camera"),
      open = await organ.screenshot();
    await click("Hold fusion");
    await p.getByRole("button", { name: "Allow fusion", exact: true }).first().waitFor();
    assert.equal(await time.inputValue(), "47");
    assert.equal(await organ.getAttribute("data-camera"), pose);
    assert.ok(!open.equals(await organ.screenshot()));
    await click("Fusion pore");
    await p.locator("canvas[data-target=pore]").waitFor();
    assert.equal(await time.inputValue(), "47");
    await click("Allow fusion");
    await click("Full acinus");
    await time.fill("70");
    await click("Follow juice");
    await p.locator("canvas[data-tissue=biliary][data-target=juice]").waitFor();
    await click("Back to acinus");
    await p.locator("canvas[data-tissue=acinus][data-target=pore]").waitFor();
    assert.equal(await time.inputValue(), "70");
    await click("Back to section");
    await p.locator("canvas[data-tissue=pancreas-cut][data-target=tissue]").waitFor();
    assert.equal(await depth.inputValue(), "88");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48");
    await ready();
    await click("Paths");
    await click("Open cross the lining");
    const trail = p.getByRole("navigation", { name: "Following a path" });
    const scene = p.locator(".bodyScene canvas");
    await trail.waitFor();
    assert.match(await trail.innerText(), /Carbs.*8 of 14/);
    await p.locator("canvas[data-tissue=villus]").waitFor();
    if ((p.viewportSize()?.width ?? 0) > 960)
      assert.match(await p.locator(".whole").innerText(), /blood bound for the liver/);
    await click("Next stop");
    await heading("Portal vein");
    assert.match(await trail.innerText(), /9 of 14/);
    await click("Next stop");
    const cut = p.getByLabel("Dissect the liver");
    await cut.fill("88");
    await click("Next stop");
    await click("At the edge");
    await click("Portal blood in");
    await p.locator("canvas[data-tissue=sinusoids][data-target=portal]").waitFor();
    const pose = await scene.getAttribute("data-camera");
    const share = p.url();
    assert.equal(new URL(share).searchParams.get("path"), "Carbs.9");
    await click("Next stop");
    await p.locator("canvas[data-tissue=lobule]").waitFor();
    await click("Previous stop");
    await p.locator("canvas[data-tissue=sinusoids][data-target=portal]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await click("Previous stop");
    await cut.waitFor();
    assert.equal(await cut.inputValue(), "88");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("One lobule");
    await p.locator("canvas[data-tissue=sinusoids]").waitFor();
    assert.match(await trail.innerText(), /Enter a lobule/);
    await click("Secretions");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Resume here");
    await p.locator("canvas[data-tissue=sinusoids]").waitFor();
    await p.goto(share);
    await ready();
    await p.locator("canvas[data-tissue=sinusoids][data-target=portal]").waitFor();
    assert.match(await trail.innerText(), /11 of 14/);
    const returned = await scene.getAttribute("data-camera");
    await click("Leave path");
    await p.getByRole("navigation", { name: "Body layers" }).waitFor();
    assert.equal(await scene.getAttribute("data-camera"), returned);
    assert.equal(new URL(p.url()).searchParams.has("path"), false);
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=bladder&view=reservoir~~wall");
    await ready();
    const bladderCut = p.getByLabel("Open bladder wall");
    await bladderCut.fill("58");
    await click("Female pelvis");
    const site = p.getByLabel("Inspect pelvic structure");
    const canvas = p.locator("canvas[data-tissue=pelvis]");
    await canvas.waitFor();
    await p.getByLabel("Fade pelvic surroundings").fill("86");
    const frontPose = await canvas.getAttribute("data-camera");
    await p.getByLabel("Pelvic viewpoint").selectOption("pelvic-tube");
    await p.waitForFunction((front) => {
      const pose = document.querySelector<HTMLCanvasElement>("canvas[data-tissue=pelvis]")?.dataset.camera;
      return pose && pose !== front;
    }, frontPose);
    const before = await canvas.getAttribute("data-camera");
    await click("Left ovary");
    await p.locator("canvas[data-tissue=pelvis][data-target=ovary-l]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), before);
    await site.selectOption("fringe");
    await heading("Fimbriae");
    assert.equal(await canvas.getAttribute("data-camera"), before);
    await click("Clear");
    await click("Back to filling");
    await p.locator("canvas[data-tissue=reservoir][data-target=wall]").waitFor();
    assert.equal(await bladderCut.inputValue(), "58");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=bladder&view=pelvis~~ovary-l");
    await ready();
    const surroundings = p.getByLabel("Fade pelvic surroundings");
    await surroundings.fill("63");
    await click("Cycle");
    const clock = p.getByLabel("Ovarian and uterine cycle");
    await clock.fill("74.1");
    const select = p.getByLabel("Pituitary LH signal");
    await p.getByLabel("View cycle tissue").selectOption("endometrium");
    const canvas = p.locator("canvas[data-tissue=ovarian][data-extent=endometrium]");
    await canvas.waitFor();
    const pose = await canvas.getAttribute("data-camera");
    await click("Glands");
    await heading("Glands");
    await select.selectOption("absent");
    await p.locator("canvas[data-surge=absent][data-target=glands]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.equal(await clock.inputValue(), "74.1");
    await select.selectOption("surge");
    await p.getByLabel("View cycle tissue").selectOption("ovary");
    await click("Egg");
    await click("Find egg");
    assert.equal(await clock.inputValue(), "50");
    await click("Back to pelvis");
    await p.locator("canvas[data-tissue=pelvis][data-target=ovary-l]").waitFor();
    assert.equal(await surroundings.inputValue(), "63");
    await click("Cycle");
    assert.equal(await clock.inputValue(), "50");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=bladder&view=voiding~reservoir");
    await ready();
    const section = p.locator("canvas[data-tissue=voiding]");
    await section.waitFor();
    const clock = p.getByLabel("One bladder emptying");
    await clock.fill("51");
    await click("At the neck");
    await p.locator("canvas[data-extent=at-neck]").waitFor();
    const angle = await section.getAttribute("data-camera");
    const example = p.getByLabel("Emptying example");
    const width = async () =>
      Number(
        await p
          .getByRole("button", { name: "Prostate", exact: true })
          .locator("circle")
          .last()
          .getAttribute("r"),
      );
    await example.selectOption("narrow");
    await p.locator("canvas[data-outlet-mode=narrow]").waitFor();
    const small = await width();
    await click("Prostate");
    await heading("Prostate");
    await example.selectOption("weak");
    await p.locator("canvas[data-outlet-mode=weak][data-target=prostate]").waitFor();
    assert.ok((await width()) > small * 1.2);
    assert.equal(await section.getAttribute("data-camera"), angle);
    assert.equal(await clock.inputValue(), "51");
    await clock.fill("100");
    await click("Apply emptying");
    await p.waitForURL(/empty=120&void=weak/);
    const volume = p.locator('button[title="Bladder volume"] b');
    await p.locator("canvas[data-tissue=reservoir]").waitFor();
    assert.equal(parseFloat(await volume.innerText()), 115.8);
    await p.reload();
    await ready();
    await p.locator("canvas[data-tissue=reservoir]").waitFor();
    assert.equal(parseFloat(await volume.innerText()), 115.8);
    await click("Undo · 60:00");
    assert.equal(parseFloat(await volume.innerText()), 304.7);
    assert.ok(!new URL(p.url()).searchParams.has("void"));
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=otolith~canals!balance");
    await ready();
    const motion = p.getByLabel("Motion to compare"),
      step = p.getByLabel("Move the head");
    const canvas = p.locator("canvas[data-tissue=otolith]");
    await canvas.waitFor();
    await step.fill("21.5");
    const pair = p.locator('.thyroidNow[aria-label="Motion and relative nerve activity"]');
    await click("Compare slide");
    await p.locator("canvas[data-motion-cue=slide]").waitFor();
    assert.equal(await step.inputValue(), "21.5");
    assert.match((await pair.textContent())!, /0\.28×/);
    await step.fill("50");
    assert.match((await pair.textContent())!, /1\.06 m\/s/);
    assert.match((await pair.textContent())!, /1\.00×/);
    await click("At the hairs");
    await p.locator("canvas[data-extent=utricular-hairs]").waitFor();
    const pose = await canvas.getAttribute("data-camera");
    await click("Cell group B");
    await heading("Cell group B");
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await motion.selectOption("lift");
    await p.locator("canvas[data-extent=saccular-hairs][data-target=second]").waitFor();
    await step.fill("78.5");
    assert.match((await pair.textContent())!, /1\.72×/);
    await click("Whole patch");
    await p.locator("canvas[data-extent=saccule]").waitFor();
    await click("Back to canals");
    await p.locator("canvas[data-tissue=canals]").waitFor();
    await click("Gravity");
    await canvas.waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=canals~balance");
    await ready();
    const canvas = p.locator("canvas[data-tissue=canals]");
    await canvas.waitFor();
    const time = p.getByLabel("Head turn", { exact: true });
    await time.fill("35");
    await click("Vestibule");
    await click("At the sacs");
    await p.locator("canvas[data-extent=two-sacs]").waitFor();
    const camera = await canvas.getAttribute("data-camera");
    await click("Utricle");
    await heading("Utricle");
    await click("Saccule");
    await heading("Saccule");
    assert.equal(await canvas.getAttribute("data-camera"), camera);
    await click("Gravity");
    await p.locator("canvas[data-motion-cue=lift]").waitFor();
    await click("Back to canals");
    await p.locator("canvas[data-extent=two-sacs][data-target=saccule]").waitFor();
    assert.equal(await time.inputValue(), "35");
    assert.equal(await canvas.getAttribute("data-camera"), camera);
    await click("Utricle");
    await click("Gravity");
    await p.locator("canvas[data-motion-cue=tilt]").waitFor();
    await click("Back to canals");
    await click("All canals");
    await p.locator("canvas[data-extent=labyrinth]").waitFor();
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body");
    await ready();
    await click("Explore");
    const area = p.getByLabel("Browse by area"),
      q = p.getByLabel("Search activities");
    const entries = p.locator("dialog.explorer .destination");
    await area.selectOption("Stomach");
    assert.equal(await entries.count(), 14);
    assert.equal(await entries.filter({ hasText: "Watch acid leave a gastric pit" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "Below the meal surface" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "See what stays on the esophagus" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "Watch the stomach fill" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "See food break apart" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "Watch pepsin cut protein" }).count(), 1);
    assert.equal(await entries.filter({ hasText: "Microbes in gastric juice" }).count(), 1);
    assert.match(await entries.first().innerText(), /Open the stomach wall/);
    await q.fill("ear");
    assert.equal(await area.inputValue(), "");
    assert.equal(await p.locator("dialog.explorer [data-scene=heart-rhythm]").count(), 0);
    await p.locator("dialog.explorer [data-scene=brain-canals]").waitFor();
    await click("This experiment");
    await area.selectOption("Balance");
    await p.getByRole("button", { name: /Feel tilt, speed/ }).click();
    await p.locator("canvas[data-tissue=otolith]").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "48");
    assert.equal(new URL(p.url()).searchParams.get("food"), "mixed");
  }
  {
    for (const [start, organ, title, kind] of [
      [
        "case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body",
        "Stomach",
        /Look down the stomach/,
        "antrum",
      ],
      [
        "case=meal&food=mixed&dose=75&t=48&organ=gallbladder&scope=body",
        "Gallbladder",
        /Follow bile/,
        "biliary",
      ],
    ] as const) {
      await p.goto(url + "?" + start);
      await ready();
      const canvas = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
      await canvas.waitFor();
      const pose = await canvas.getAttribute("data-camera");
      await click("Explore " + organ + " activities");
      const list = p.locator(".explorer.fromSelection");
      await list.waitFor();
      assert.equal(
        await p.getByRole("button", { name: "This experiment" }).getAttribute("aria-pressed"),
        "true",
      );
      const scenes = await list
        .locator(".destination [data-scene]")
        .evaluateAll((items) => items.map((item) => item.getAttribute("data-scene")));
      assert.equal(new Set(scenes).size, scenes.length);
      if (organ === "Stomach") {
        // These doors show different phases of the same meal, while
        // the outside cutaway still opens at the selected time.
        for (const expected of [
          "cutaway",
          "stomach-filling",
          "stomach-cavity",
          "stomach-submerged",
          "stomach-antrum",
          "stomach-reflux",
          "stomach-reflux-wall",
        ])
          assert.ok(scenes.includes(expected), expected);
        assert.equal(scenes.length, 16);
      } else {
        // The ordinary mixed meal includes lipase at the duct opening.
        // The two-drop comparison needs its own active experiment.
        assert.deepEqual([...scenes].sort(), ["pancreas-biliary", "pancreas-lipase-cut", "pancreas-mixing"]);
      }
      if (organ === "Stomach")
        assert.equal(await list.getByRole("button", { name: /Microbes in gastric juice/ }).count(), 1);
      await click("Close explorer");
      assert.equal(await canvas.getAttribute("data-camera"), pose);
      await click("Explore " + organ + " activities");
      await list.getByRole("button", { name: title }).click();
      await p.locator("canvas[data-tissue=" + kind + "]").waitFor();
      await click("Back to body");
      await heading(organ);
      await p.getByRole("button", { name: "Enter " + organ.toLowerCase(), exact: true }).waitFor();
      await p.waitForFunction(
        (prev) => document.querySelector("canvas[data-camera]")?.getAttribute("data-camera") === prev,
        pose,
      );
      const q = new URL(p.url()).searchParams;
      assert.equal(q.get("t"), "48");
      assert.equal(q.get("food"), "mixed");
      assert.equal(q.get("organ"), organ.toLowerCase());
      assert.equal(q.get("scope"), "body");
    }
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&organ=muscle&view=reserve~inside&compare=sensitivity",
    );
    await ready();
    const sample = p.locator(".bodyScene canvas[data-tissue=reserve]");
    await sample.waitFor();
    await p.waitForTimeout(530);
    const pose = await sample.getAttribute("data-camera");
    await click("New stores");
    await p.locator("canvas[data-target=glycogen]").waitFor();
    assert.equal(await sample.getAttribute("data-camera"), pose);
    const value = () => p.locator(".measures b").first().innerText();
    assert.match(await value(), /2\.87/);
    await click("Usual");
    await ready();
    assert.match(await value(), /4\.15/);
    assert.equal(await sample.getAttribute("data-camera"), pose);
    await click("Half sensitivity");
    await ready();
    assert.match(await value(), /2\.87/);
    const time = p.getByLabel("Experiment time");
    await time.fill("0");
    await p.waitForTimeout(240);
    assert.match(await value(), /^0(\.0+)?\s*g/);
    await time.fill("120");
    await p.waitForTimeout(300);
    assert.equal(await sample.getAttribute("data-camera"), pose);
    assert.match(await value(), /2\.87/);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin");
    await ready();
    const time = p.getByLabel("Experiment time");
    await click("Compare both");
    const pairs = p.locator(".tissueTrial"),
      canvas = p.locator(".bodyScene canvas");
    const both = async () => {
      await p.locator("canvas[data-paired=true]").waitFor();
      await ready();
      assert.equal(await pairs.count(), 2);
      assert.equal(await p.locator("[data-tissue-slot]").count(), 4);
      const readings = await pairs.allTextContents();
      assert.match(readings[0], /2\.90×.*2\.90×.*4\.15 g/);
      assert.match(readings[1], /3\.71×.*2\.35×.*2\.87 g/);
      assert.equal(await time.inputValue(), "120");
      assert.ok(
        await p.locator(".tissueComparison").evaluate((el) => {
          const a = el.getBoundingClientRect(),
            c = document.querySelector(".bodyScene canvas")!.getBoundingClientRect();
          const safe = [".intro", ".experiment"].every((selector) => {
            const b = document.querySelector(selector)!.getBoundingClientRect();
            return (
              !b.width || a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
            );
          });
          return (
            safe &&
            a.left >= c.left - 1 &&
            a.right <= c.right + 1 &&
            a.top >= c.top - 1 &&
            a.bottom <= c.bottom + 1
          );
        }),
      );
    };
    await both();
    await click("Half sensitivity insulin action");
    assert.equal(await p.locator(".readout b").innerText(), "Insulin action");
    await p.locator("canvas[data-highlight=action]").waitFor();
    await click("New stores");
    await p.locator("canvas[data-highlight=mealMuscle]").waitFor();
    await click("Enter usual muscle storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    await ready();
    assert.match(await p.locator(".measures b").first().innerText(), /4\.15/);
    await click("Whole body");
    await both();
    await click("Freeze motion");
    await click("Enter half sensitivity pancreatic islet");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    await ready();
    assert.equal(
      await p
        .getByRole("button", { name: "Half sensitivity", exact: true })
        .first()
        .getAttribute("aria-pressed"),
      "true",
    );
    await click("Whole body");
    await both();
    await time.fill("0");
    await p.waitForTimeout(310);
    for (const row of await pairs.allTextContents()) assert.ok(row.includes("0.00 g stored"));
    await time.fill("120");
    await p.waitForTimeout(290);
    await both();
    await click("Usual");
    await ready();
    await p.locator("canvas[data-paired=false]").waitFor();
    assert.equal(await pairs.count(), 0);
    assert.equal(await canvas.getAttribute("data-paired"), "false");
    assert.equal(await p.locator(".liveTissue").count(), 2);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=bones&view=FJ1439");
    await ready();
    await heading("Right tibialis anterior");
    const c = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-part=FJ1439]").waitFor();
    const camera = await c.getAttribute("data-camera");
    assert.equal(new URL(p.url()).searchParams.get("organ"), "muscle");
    const pick = p.getByLabel("Inspect one structure");
    await pick.selectOption("FJ1410M");
    await heading("Left fibularis longus");
    assert.equal(await c.getAttribute("data-camera"), camera);
    await pick.selectOption("FJ1504");
    await heading("Right subscapularis");
    assert.equal(await c.getAttribute("data-camera"), camera);
    await p.getByLabel("Inspect an organ").selectOption("bones");
    await click("Parts");
    assert.equal(await pick.locator("option[value=FJ1439]").count(), 0);
    assert.equal(await pick.locator("option[value=FJ3387]").count(), 1);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48");
    await ready();
    await click("Walk");
    const c = p.locator("canvas[data-tissue=stride]");
    await c.waitFor();
    await heading("What powers a step?");
    const phase = p.getByLabel("Scrub one stride"),
      pace = p.getByLabel("Reference walking speed");
    await phase.fill("46");
    const atPush = async () => {
      await p.locator('.stepControl[data-phase="46"]').waitFor();
      assert.match(await p.locator(".stepControl output").innerText(), /Heel rises/);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    };
    await atPush();
    const pose = await c.getAttribute("data-camera");
    await click("Shin");
    await heading("Shin");
    assert.equal(await c.getAttribute("data-camera"), pose);
    await click("Calf");
    await heading("Calf");
    assert.equal(await c.getAttribute("data-camera"), pose);
    await click("Legs");
    await pace.selectOption("3");
    await p.locator('canvas[data-pace="3"]').waitFor();
    await atPush();
    assert.notEqual(await c.getAttribute("data-camera"), pose);
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("phase"), "0.46");
    await p.goto(href);
    await ready();
    await c.waitFor();
    await atPush();
    assert.equal(await pace.inputValue(), "3");
    assert.equal(await p.locator("[data-signal=calf]").getAttribute("aria-pressed"), "true");
    await p.getByLabel("Experiment time").fill("121");
    await p.locator(".stepControl output").filter({ hasText: "At rest" }).waitFor();
    assert.ok(await phase.isDisabled());
    assert.equal(await p.locator(".activation i").count(), 0);
    await click("Back to body");
    await c.waitFor({ state: "detached" });
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "121");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&view=stride~body");
    await ready();
    const phase = p.getByLabel("Scrub one stride");
    await p.locator("canvas[data-walk=muscle]").waitFor();
    await phase.fill("44");
    await p.locator('.stepControl[data-phase="44"]').waitFor();
    await click("Calf");
    const c = p.locator(".bodyScene canvas");
    const pose = await c.getAttribute("data-camera");
    await click("Veins");
    await p.locator("canvas[data-walk=veins]").waitFor();
    await heading("Back to the heart");
    const choose = (name: string) =>
      p.locator(".legVeins .sites").getByRole("button", { name, exact: true }).click();
    await choose("Knee");
    await heading("Knee");
    assert.equal(await c.getAttribute("data-camera"), pose);
    await choose("Thigh");
    await heading("Thigh");
    assert.equal(await c.getAttribute("data-camera"), pose);
    await choose("Calf");
    await heading("In the calf");
    await click("Calf view");
    await p.locator("[data-loupe=sinus][data-rect]").waitFor();
    const close = await c.getAttribute("data-camera");
    assert.notEqual(close, pose);
    await click("Enter calf section");
    await p.locator("canvas[data-tissue=calf-section]").waitFor();
    await heading("Inside a calf vein");
    assert.equal(await phase.inputValue(), "44");
    await choose("Wall");
    await heading("Wall");
    await phase.fill("75");
    await p.locator('.stepControl[data-phase="75"]').waitFor();
    assert.match(await p.locator(".stepControl output").innerText(), /Swing/);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-tissue=calf-section]").waitFor();
    await heading("Wall");
    await p.locator('.stepControl[data-phase="75"]').waitFor();
    await click("Back to calf");
    await p.locator("[data-loupe=sinus][data-rect]").waitFor();
    await heading("In the calf");
    assert.equal(await c.getAttribute("data-camera"), close);
    await p.locator('.stepControl[data-phase="75"]').waitFor();
    await p.getByLabel("Experiment time").fill("121");
    await p.locator(".stepControl output").filter({ hasText: "Standing" }).waitFor();
    await click("Route");
    await click("Signals");
    await p.locator("canvas[data-walk=muscle]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "121");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=stride~body~~veins-4&phase=0.44&still=1&pose=-0.8376187,0.0505835,0.5439083,0,0,0&angle=walking",
    );
    await ready();
    const phase = p.getByLabel("Scrub one stride");
    await p.locator("canvas[data-walk=veins]").waitFor();
    await p.locator('.stepControl[data-phase="44"]').waitFor();
    const pose = await p.locator(".bodyScene canvas").getAttribute("data-camera");
    await click("Inspect vein valve");
    await heading("Which way after release?");
    const seek = p.getByLabel("Valve test time");
    const record = (name: string) =>
      p.locator(".duplexTrace [data-record=" + name + "] strong").textContent();
    await seek.fill("58");
    assert.equal(await record("A"), "0.20 s");
    assert.equal(await record("B"), "0.65 s");
    await click("Hide B data");
    await p.locator("canvas[data-duplex=missing]").waitFor();
    await p.locator("[data-vein=gap]").waitFor();
    assert.equal(await record("B"), "Unknown");
    await click("Body inputs");
    assert.match(await p.locator(".duplexRecord").innerText(), /Unknown/);
    await click("Close inputs");
    await seek.fill("15");
    await p.locator("[data-vein=gap]").waitFor({ state: "hidden" });
    assert.equal(await record("B"), "0.00 s");
    await seek.fill("96");
    await click("Restore B");
    assert.equal(await seek.inputValue(), "96");
    assert.equal(await record("B"), "1.30 s");
    await p.locator(".duplexTrace [data-record=B] .traceSeek").press("Enter");
    assert.equal(await seek.inputValue(), "32");
    await click("Back to veins");
    await p.locator("canvas[data-walk=veins]").waitFor();
    assert.equal(await phase.inputValue(), "44");
    assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), pose);
    await click("Inspect vein valve");
    await seek.fill("58");
    await p.getByLabel("Velocity recordings").selectOption("b");
    await p.locator("canvas[data-duplex=b]").waitFor();
    await click("Leaflets");
    await heading("Leaflets");
    const slice = p.getByLabel("Open vein wall");
    await slice.fill("65");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-duplex=b]").waitFor();
    await heading("Leaflets");
    assert.equal(await seek.inputValue(), "58");
    assert.equal(await slice.inputValue(), "65");
    await click("Back to veins");
    await p.locator("canvas[data-walk=veins]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48");
    await ready();
    await p.locator(".whole .bodyScene[data-state=ready]").waitFor();
    await click("Blood split");
    await heading("Blood vessels");
    const scene = p.locator(".bodyScene canvas");
    const labels = p.locator(".supplyPins button");
    await p.locator(".supplyPins [data-supply=heart]").waitFor();
    assert.equal(await labels.count(), 7);
    const bounds = await labels.evaluateAll((nodes) =>
      nodes.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height, edge: window.innerWidth };
      }),
    );
    for (const [i, r] of bounds.entries()) {
      assert.ok(r.x >= 0 && r.w > 0 && r.x + r.w <= r.edge, JSON.stringify(r));
      for (const q of bounds.slice(i + 1))
        assert.ok(
          q.x + q.w <= r.x || r.x + r.w <= q.x || q.y + q.h <= r.y || r.y + r.h <= q.y,
          JSON.stringify([q, r]),
        );
    }
    const at = await scene.getAttribute("data-camera");
    const other = p.locator(".comparison p");
    const trace = p.getByLabel("Trace blood flow");
    await click("Trace Brain");
    assert.equal(await trace.inputValue(), "brain");
    assert.match(await other.innerText(), /rose faster/);
    await click("Trace Muscle + other");
    assert.equal(await trace.inputValue(), "peripheral");
    assert.match(await other.innerText(), /7.68 of these 8.57/);
    assert.equal(await scene.getAttribute("data-camera"), at);
    await p.getByLabel("Experiment time").fill("221");
    assert.doesNotMatch(await other.innerText(), /7.68 of these/);
    await click("Trace Liver artery");
    assert.equal(await trace.inputValue(), "liver");
    assert.equal(await scene.getAttribute("data-camera"), at);
    await click("See route");
    await p.locator('canvas[data-extent="route:liver"]').waitFor();
    await p.locator(".supplyPins").waitFor({ state: "hidden" });
    await click("Full view");
    await p.locator(".supplyPins [data-supply=gut]").waitFor();
    await click("Trace Gut to liver");
    assert.equal(await trace.inputValue(), "gut");
    await click("Trace Gut to liver");
    assert.equal(await trace.inputValue(), "all");
    await click("Trace Lungs");
    assert.match(await other.innerText(), /no extra lung share/);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "221");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&view=air-sac~activity");
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      breath = p.getByLabel("Air sac breath phase"),
      cut = p.getByLabel("Open air sac wall");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    const t = await p.getByLabel("Experiment time").inputValue();
    await breath.fill("45");
    await p.locator('.airwayFlow[data-phase="0.45"][data-flow=out]').waitFor();
    const original = await canvas.getAttribute("data-camera");
    await cut.fill("0");
    const closed = await canvas.screenshot();
    await cut.fill("91");
    await p.waitForTimeout(170);
    assert.ok(!closed.equals(await canvas.screenshot()));
    await click("Air sac wall");
    await p.locator("canvas[data-target=tissue]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), original);
    await click("At wall");
    await p.locator('canvas[data-extent="gas-wall"]').waitFor();
    await click("Red cells");
    await p.locator("canvas[data-target=cells]").waitFor();
    assert.notEqual(await canvas.getAttribute("data-camera"), original);
    const at = await canvas.getAttribute("data-camera");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-tissue="air-sac"][data-extent="gas-wall"][data-target=cells]').waitFor();
    assert.equal(await breath.inputValue(), "45");
    assert.equal(await cut.inputValue(), "91");
    assert.equal(await canvas.getAttribute("data-camera"), at);
    await click("Hemoglobin");
    await p.locator("canvas[data-tissue=hemoglobin]").waitFor();
    await click("Back to air sac");
    await p.locator('canvas[data-extent="gas-wall"][data-target=cells]').waitFor();
    assert.equal(await breath.inputValue(), "45");
    assert.equal(await cut.inputValue(), "91");
    await click("Air spaces");
    await click("Back to lungs");
    await p.locator('canvas[data-tissue=""]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), t);
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40");
    await ready();
    await p.locator("canvas[data-tissue=bronchiole]").waitFor();
    await p.getByLabel("Airway breath phase").fill("45");
    await click("Air sac ›");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    await p.locator('.airwayFlow[data-phase="0.45"][data-flow=in]').waitFor();
    assert.equal(await breath.inputValue(), "45");
    await click("Back to airway");
    await p.locator("canvas[data-tissue=bronchiole]").waitFor();
    assert.equal(await p.getByLabel("Airway diameter loss").inputValue(), "40");
    assert.equal(await p.getByLabel("Airway breath phase").inputValue(), "45");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40");
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      duct = p.getByLabel("Duct breath phase");
    await p.locator("canvas[data-tissue=bronchiole]").waitFor();
    await click("Air sacs");
    await p.getByLabel("Airway breath phase").fill("45");
    const start = await canvas.getAttribute("data-camera");
    await click("Duct");
    await p.locator("canvas[data-tissue=alveoli][data-extent=air-pockets]").waitFor();
    assert.equal(await duct.inputValue(), "45");
    const pose = await canvas.getAttribute("data-camera");
    await p.getByLabel("Open alveolar duct").fill("73");
    await click("Entrances");
    await p.locator("canvas[data-target=rims]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await click("Look down");
    await p.locator("canvas[data-extent=down-duct]").waitFor();
    const narrow = p.getByLabel("Airway diameter loss");
    assert.equal(await narrow.inputValue(), "40");
    const flow = (dir: string) =>
      p.locator('.airwayFlow[data-phase="0.45"][data-flow=' + dir + "]").waitFor();
    await flow("in");
    await narrow.fill("0");
    await flow("out");
    await narrow.fill("40");
    await flow("in");
    await click("Air sac ›");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    await flow("in");
    await click("Back to duct");
    await p.locator("canvas[data-extent=down-duct][data-target=rims]").waitFor();
    await flow("in");
    await click("Section");
    await p.locator("canvas[data-extent=air-pockets]").waitFor();
    assert.equal(await p.getByLabel("Open alveolar duct").inputValue(), "73");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=air-pockets][data-target=rims]").waitFor();
    assert.equal(await p.getByLabel("Open alveolar duct").inputValue(), "73");
    await flow("in");
    await click("Back to airway");
    await p.locator("canvas[data-tissue=bronchiole][data-target=sacs]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), start);
    assert.equal(await narrow.inputValue(), "40");
    assert.equal(await p.getByLabel("Airway breath phase").inputValue(), "45");
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192");
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Sweat signal sequence");
    await click("Sweat signal");
    await p.locator('canvas[data-tissue="heat-path"]').waitFor();
    await bar.fill("24");
    await p.locator(".heatProgress[data-leg=inward]").waitFor();
    const pose = await canvas.getAttribute("data-camera");
    assert.equal(await p.locator(".heatPin:visible").count(), 4);
    await click("Inspect sensory path");
    await p.locator("canvas[data-target=inward]").waitFor();
    await click("Inspect temperature control");
    await p.locator("canvas[data-target=control]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await bar.fill("41");
    const angle = p.getByLabel("Sweat signal viewpoint");
    await angle.selectOption("thermostat");
    await p.locator("canvas[data-extent=thermostat]").waitFor();
    assert.notEqual(await canvas.getAttribute("data-camera"), pose);
    const compact = p.viewportSize()!.width < 961;
    if (compact) await p.locator(".quick [aria-controls=experiment]").click();
    const budget = p.locator(".heatOutput");
    assert.match(await budget.innerText(), /5\.19/);
    await click("Try 25% evaporation");
    await ready();
    assert.match(await budget.innerText(), /5\.64/);
    assert.match(await budget.innerText(), /57 W/);
    if (compact) await p.locator(".quick [aria-controls=experiment]").click();
    await bar.fill("96");
    await angle.selectOption("back-skin");
    await p.locator('canvas[data-extent="back-skin"]').waitFor();
    await click("Gland");
    await p.locator("canvas[data-target=gland]").waitFor();
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="back-skin"][data-target=gland]').waitFor();
    await p.locator(".heatProgress[data-leg=gland]").waitFor();
    assert.equal(await bar.inputValue(), "96");
    await click("Gland ›");
    await p.locator("canvas[data-tissue=sweat]").waitFor();
    assert.equal(
      await p.getByRole("button", { name: "25%", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
    await click("Back to signal");
    await p.locator('canvas[data-extent="back-skin"][data-target=gland]').waitFor();
    assert.equal(await bar.inputValue(), "96");
    await click("Back to body");
    await p.locator('canvas[data-tissue=""]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat");
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      cut = p.getByLabel("Open the skin"),
      time = p.getByLabel("Sweat formation");
    await click("Gland");
    await p.locator("canvas[data-target=coil]").waitFor();
    await cut.fill("84");
    await click("Coil ›");
    await p.locator('canvas[data-tissue="sweat-coil"]').waitFor();
    await time.fill("79");
    await click("One cell");
    await p.locator('canvas[data-extent="one-clear-cell"]').waitFor();
    await p.waitForTimeout(420);
    const pose = await canvas.getAttribute("data-camera");
    await click("Hold response");
    await p.locator("canvas[data-secretion=closed]").waitFor();
    await click("Chloride");
    await p.locator("canvas[data-target=chloride]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.equal(await time.inputValue(), "79");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to gland");
    await p.locator("canvas[data-target=coil]").waitFor();
    assert.equal(await cut.inputValue(), "84");
    await p.goto(link);
    await ready();
    await p
      .locator(
        'canvas[data-tissue="sweat-coil"][data-extent="one-clear-cell"][data-target=chloride][data-secretion=closed]',
      )
      .waitFor();
    assert.equal(await time.inputValue(), "79");
    await click("Allow response");
    await p.locator("canvas[data-secretion=ready]").waitFor();
    await time.fill("37");
    await click("Back to gland");
    await p.locator("canvas[data-tissue=sweat][data-target=coil]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat-coil~sweat!!coil");
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      sample = p.getByLabel("Forearm patch", { exact: true }),
      t = p.getByLabel("Sweat duct transit"),
      report = p.getByLabel("Forearm patch results"),
      open = p.getByLabel("Open the sweat duct");
    await p.getByLabel("Sweat formation").fill("92");
    await click("Follow sweat into duct");
    await p.locator('canvas[data-tissue="sweat-duct"][data-patch=a]').waitFor();
    await t.fill("94");
    assert.match(await report.innerText(), /11\.50/);
    await open.fill("88");
    const pose = await canvas.getAttribute("data-camera");
    await sample.selectOption("b");
    await p.locator("canvas[data-patch=b]").waitFor();
    assert.match(await report.innerText(), /22\.50/);
    assert.match(await report.innerText(), /18\.75/);
    await click("Sodium");
    await p.locator("canvas[data-target=sodium]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await sample.selectOption("incomplete");
    await p.locator("canvas[data-patch=incomplete]").waitFor();
    assert.match(await report.innerText(), /Unknown/);
    assert.match(await report.innerText(), /18\.75/);
    assert.doesNotMatch(await report.innerText(), /22\.50/);
    await click("At wall");
    await p.locator('canvas[data-extent="patch-wall"]').waitFor();
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Follow to pore");
    await p.locator('canvas[data-extent="sweat-pore"]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
    await click("Back to duct");
    await p.locator('canvas[data-extent="patch-wall"][data-patch=incomplete]').waitFor();
    assert.equal(await t.inputValue(), "94");
    await click("Back to coil");
    await p.locator('canvas[data-tissue="sweat-coil"]').waitFor();
    assert.equal(await p.getByLabel("Sweat formation").inputValue(), "92");
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="patch-wall"][data-patch=incomplete][data-target=sodium]').waitFor();
    assert.equal(await open.inputValue(), "88");
    assert.equal(await t.inputValue(), "94");
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192");
    await ready();
    const canvas = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await canvas.waitFor();
    await p.waitForTimeout(410);
    const pose = () => canvas.getAttribute("data-camera");
    const from = await pose();
    const tap = async (dx: number, dy: number) => {
      const b = (await canvas.boundingBox())!,
        x = b.x + b.width / 2 + b.height * dx,
        y = b.y + b.height * dy;
      if (p.viewportSize()!.width > 710) await p.mouse.click(x, y);
      else await p.touchscreen.tap(x, y);
    };
    await tap(0.13, 0.415);
    await heading("Left forearm");
    await p.locator("canvas[data-preview=skin]").waitFor();
    const entry = await canvas.getAttribute("data-target");
    assert.match(entry!, /^surface~/);
    assert.equal(await pose(), from);
    await tap(0.05, 0.777);
    await heading("Left lower leg");
    assert.equal(await pose(), from);
    await tap(0.13, 0.415);
    await heading("Left forearm");
    await click("Enter skin");
    await p.locator('canvas[data-preview=""][data-droplets]').waitFor();
    await p.waitForTimeout(480);
    const surface = await pose();
    await click("Freeze motion");
    await tap(0, 0.276);
    await heading("Chest");
    assert.equal(await pose(), surface);
    await tap(0, 0.092);
    await heading("Head");
    assert.equal(await pose(), surface);
    await click("Forearm");
    await heading("Left forearm");
    assert.equal(await pose(), surface);
    await click("Close-up");
    await p.locator('canvas[data-extent="skin-near"]').waitFor();
    await p.waitForTimeout(410);
    const near = await pose();
    assert.notEqual(near, surface);
    assert.equal(await canvas.getAttribute("data-droplets"), "49");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Patch test");
    await p.locator("canvas[data-tissue=sweat-duct]").waitFor();
    await click("Back to skin");
    await p.locator('canvas[data-extent="skin-near"]').waitFor();
    assert.equal(await pose(), near);
    await click("Gland");
    await p.locator("canvas[data-tissue=sweat]").waitFor();
    await click("Back to skin");
    await p.locator('canvas[data-extent="skin-near"]').waitFor();
    assert.equal(await pose(), near);
    await click("Back to position");
    await p.locator('canvas[data-extent="surface"]').waitFor();
    assert.equal(await pose(), surface);
    await click("Clear");
    await click("Back to body");
    await p.locator("canvas[data-preview=skin]").waitFor();
    await heading("Left forearm");
    assert.equal(await pose(), from);
    assert.equal(await canvas.getAttribute("data-target"), entry);
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="skin-near"]').waitFor();
    await heading("Left forearm");
    assert.equal(await canvas.getAttribute("data-droplets"), "49");
    await click("Resume motion");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body");
    await ready();
    const canvas = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await canvas.waitFor();
    const pose = () => canvas.getAttribute("data-camera");
    const body = await pose();
    await click("Enter stomach");
    await click("Explore Stomach activities");
    const list = p.locator(".explorer.fromSelection"),
      current = list.locator(".destination[aria-current=location]");
    await list.getByRole("button", { name: /Open the stomach wall/ }).click();
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    const cut = p.getByLabel("Open stomach wall");
    await cut.fill("72");
    await click("Outlet");
    await p.getByTitle("Zoom in", { exact: true }).click();
    await p.waitForTimeout(520);
    const saved = await pose();
    await click("Explore Stomach activities");
    await current.waitFor();
    assert.match(await current.innerText(), /Open the stomach wall[\s\S]*You’re here/);
    await current.click();
    await list.waitFor({ state: "hidden" });
    assert.equal(await cut.inputValue(), "72");
    assert.equal(await pose(), saved);
    await click("Explore Stomach activities");
    await list.getByRole("button", { name: /Look down the stomach/ }).click();
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await click("Previous view");
    await p.locator("canvas[data-tissue=cutaway][data-target=gate]").waitFor();
    assert.equal(await cut.inputValue(), "72");
    await p.waitForFunction(
      (v) => document.querySelector("canvas[data-camera]")?.getAttribute("data-camera") === v,
      saved,
    );
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await pose(), body);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(url + "?case=heat&dose=36&t=192&organ=skin&view=sweat-duct~sweat!!passage");
    await ready();
    await p.locator("canvas[data-tissue=sweat-duct]").waitFor();
    await p.getByTitle("Expand anatomy").click();
    await click("Explore Skin activities");
    await current.waitFor();
    assert.match(await current.innerText(), /recovers salt/);
    await list.getByRole("button", { name: /Watch a sweat gland/ }).click();
    await p.locator("canvas[data-tissue=sweat-coil]").waitFor();
    await click("Explore Skin activities");
    await current.waitFor();
    assert.match(await current.innerText(), /Watch a sweat gland/);
    await click("Close explorer");
    await p.getByTitle("Restore panels").click();
    await click("Back to gland");
    await p.locator("canvas[data-tissue=sweat][data-target=coil]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera");
    const before = await pose();
    const lobes = p.getByLabel("Lobes & windpipe");
    await lobes.waitFor();
    assert.equal(await lobes.locator("option").count(), 9);
    await p.waitForTimeout(400);
    const rect = (await cv.boundingBox())!;
    const tap = async (d: number) => {
      const x = rect.x + rect.width / 2 + d * rect.height,
        y = rect.y + 0.33 * rect.height;
      if (p.viewportSize()!.width > 710) await p.mouse.click(x, y);
      else await p.touchscreen.tap(x, y);
    };
    await tap(-0.15);
    await heading("Right upper lobe");
    assert.equal(await pose(), before);
    await tap(0.15);
    await heading("Left upper lobe");
    assert.equal(await pose(), before);
    await tap(0.15);
    await heading("Lungs");
    assert.equal(await lobes.inputValue(), "");
    await lobes.selectOption({ label: "Right middle lobe" });
    await p.locator('canvas[data-part="surface~BP3D3-FMA7383"]').waitFor();
    assert.equal(await pose(), before);
    await click("Branches");
    await heading("Right middle airways");
    const picker = p.getByLabel("Inspect one structure");
    assert.equal(await picker.inputValue(), "tree-7383");
    await click("Activity");
    const active = p.getByLabel("Inspect breathing structure");
    assert.equal(await active.inputValue(), "tree-7383");
    const phase = p.getByLabel("Scrub one breath");
    await phase.fill("24");
    await p.locator('.airControl[data-direction=in][data-phase="0.24"]').waitFor();
    const lung = await cv.screenshot();
    await phase.fill("71");
    await p.locator('.airControl[data-direction=out][data-phase="0.71"]').waitFor();
    assert.ok(!lung.equals(await cv.screenshot()));
    assert.equal(await active.inputValue(), "tree-7383");
    await click("Inside");
    await picker.selectOption("FJ2449");
    await heading("Lateral segmental");
    await click("Show lobe");
    await heading("Right middle lobe");
    await p.locator("canvas[data-extent=surface]").waitFor();
    assert.equal(await pose(), before);
    await click("Close-up");
    await p.locator("canvas[data-extent=close]").waitFor();
    assert.notEqual(await pose(), before);
    await click("Back to position");
    await p.locator("canvas[data-extent=surface]").waitFor();
    assert.equal(await pose(), before);
    await click("Clear");
    await heading("Lungs");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await cv.waitFor();
    const select = p.getByLabel("Kidneys & vessels");
    await select.waitFor();
    assert.equal(await select.locator("option").count(), 9);
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose();
    await p.waitForTimeout(360);
    const c = (await cv.boundingBox())!;
    for (const [dx, dy, side] of [
      [0.33, 0.39, "Left"],
      [-0.33, 0.52, "Right"],
    ] as const) {
      const x = c.x + c.width / 2 + dx * c.height,
        y = c.y + dy * c.height;
      if (p.viewportSize()!.width > 710) await p.mouse.click(x, y);
      else await p.touchscreen.tap(x, y);
      await heading(side + " kidney");
      assert.equal(await pose(), before);
    }
    await click("Section");
    await p.locator("canvas[data-tissue=kidney]").waitFor();
    await p.getByText("Right kidney · HRA section", { exact: true }).first().waitFor({ state: "attached" });
    await p.getByLabel("Open kidney section").fill("69");
    await click("Medulla");
    await click("One nephron");
    await p.locator("canvas[data-tissue=nephron]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-tissue=kidney][data-target=medulla]").waitFor();
    assert.equal(await p.getByLabel("Open kidney section").inputValue(), "69");
    await click("Back to kidneys");
    await heading("Right kidney");
    await select.waitFor();
    assert.equal(await select.inputValue(), "surface~kidney-right");
    assert.equal(await pose(), before);
    await select.selectOption({ label: "Left renal vein" });
    await heading("Left renal vein");
    assert.equal(await pose(), before);
    await click("In section");
    await p.locator("canvas[data-tissue=kidney][data-target=blood]").waitFor();
    await p.getByText("Left kidney · HRA section", { exact: true }).first().waitFor({ state: "attached" });
    await click("Back to kidneys");
    await heading("Left renal vein");
    await select.selectOption({ label: "Left kidney" });
    await click("Urine outlet");
    await p.locator("canvas[data-tissue=kidney][data-target=ureter]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys&view=surface~kidney-right");
    await ready();
    await heading("Right kidney");
    await click("Urine outlet");
    await p.locator("canvas[data-tissue=kidney][data-target=ureter]").waitFor();
    await p.getByLabel("Open kidney section").fill("72");
    await click("Follow urine");
    const cv = p.locator("canvas[data-tissue=ureter]");
    await cv.waitFor();
    await p
      .getByText("Right ureter · enlarged segment", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    const phase = p.getByLabel("Ureter wave", { exact: true }),
      wall = p.getByLabel("Open ureter wall");
    await phase.fill("57");
    await wall.fill("42");
    await click("Hold muscle");
    await p.getByRole("button", { name: "Restore wave" }).waitFor();
    await click("Lining");
    await heading("Lining");
    await click("Restore wave");
    assert.equal(await phase.inputValue(), "57");
    await p.waitForTimeout(300);
    const pose = () => cv.getAttribute("data-camera"),
      along = await pose();
    await click("End view");
    await p.waitForTimeout(350);
    assert.notEqual(await pose(), along);
    await click("Along tube");
    await p.waitForTimeout(350);
    assert.equal(await pose(), along);
    await click("Follow into bladder");
    // The visit above began at the right kidney.
    await p.locator("canvas[data-tissue=reservoir][data-target=right-inlet]").waitFor();
    await click("Back to ureter");
    await p.locator("canvas[data-tissue=ureter][data-target=lining]").waitFor();
    assert.equal(await wall.inputValue(), "42");
    assert.equal(await phase.inputValue(), "57");
    await click("Back to kidney");
    await p.locator("canvas[data-tissue=kidney][data-target=ureter]").waitFor();
    assert.equal(await p.getByLabel("Open kidney section").inputValue(), "72");
    await click("Back to kidneys");
    await heading("Right kidney");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=90&organ=gut");
    await ready();
    const sel = p.getByLabel("Bowel sections"),
      cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await sel.waitFor();
    await cv.waitFor();
    await p.waitForTimeout(430);
    const b = (await cv.boundingBox())!,
      pose = () => cv.getAttribute("data-camera"),
      before = await pose();
    for (const [y, name] of [
      [0.22, "Large intestine"],
      [0.39, "Jejunum"],
      [0.63, "Ileum"],
    ] as const) {
      const x = b.x + b.width * 0.5,
        top = b.y + y * b.height;
      if (p.viewportSize()!.width > 710) await p.mouse.click(x, top);
      else await p.touchscreen.tap(x, top);
      await heading(name);
      assert.equal(await pose(), before);
    }
    await click("Activity");
    await p.locator("canvas[data-lens=Activity]").waitFor();
    assert.equal(await sel.inputValue(), "surface~ileum~activity");
    assert.equal(await pose(), before);
    await click("Step inside");
    await p.locator("canvas[data-tissue=tunnel]").waitFor();
    await click("Back to intestine");
    await heading("Ileum");
    await sel.waitFor();
    assert.equal(await pose(), before);
    await sel.selectOption({ label: "Jejunum" });
    await click("See uptake");
    await p.locator("canvas[data-tissue=passage][data-target=uptake]").waitFor();
    await click("Back to intestine");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~jejunum~activity");
    await click("Surface");
    await sel.selectOption({ label: "Duodenum" });
    await click("Open bend");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    await click("Back to intestine");
    await heading("Duodenum");
    await sel.selectOption({ label: "Large intestine" });
    await click("Enter colon");
    await p.locator('canvas[data-tissue="colon-path"]').waitFor();
    await click("Intestine");
    await heading("Large intestine");
    assert.equal(await pose(), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "90");
    await click("Clear");
    await click("Activity");
    await p.locator(".outerTint").waitFor();
    assert.match(await p.locator(".outerTint").innerText(), /Gut flow/);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&beat=.39");
    await ready();
    const sel = p.getByLabel("Heart structures"),
      cv = p.locator(".bodyScene canvas[data-camera]");
    await sel.waitFor();
    await cv.waitFor();
    await p.waitForTimeout(390);
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose(),
      box = (await cv.boundingBox())!;
    assert.equal(await sel.locator("option").count(), 15);
    for (const [x, y, id] of [
      [-0.012, 0.21, "aortic"],
      [-0.04, 0.33, "pulmonary"],
      [0.12, 0.64, "wall"],
    ] as const) {
      const xx = box.x + box.width / 2 + x * box.height,
        yy = box.y + y * box.height;
      if (p.viewportSize()!.width <= 710) await p.touchscreen.tap(xx, yy);
      else await p.mouse.click(xx, yy);
      await p.locator('canvas[data-part="surface~' + id + '"]').waitFor();
      assert.equal(await pose(), before);
    }
    await sel.selectOption("surface~svc");
    await click("See flow");
    await p.locator(".beatControl[data-part=toRight]").waitFor();
    assert.equal(await p.getByLabel("Scrub one heartbeat").inputValue(), "39");
    await p.getByLabel("Scrub one heartbeat").fill("65");
    await p.locator('.beatControl[data-phase="0.65"]').waitFor();
    await click("Surface");
    await heading("Superior vena cava");
    assert.equal(await sel.inputValue(), "surface~svc");
    assert.equal(await pose(), before);
    for (const [id, lab] of [
      ["lad", "Artery"],
      ["wall", "Chambers"],
    ]) {
      await sel.selectOption("surface~" + id);
      await p.locator("a.surfaceLink").click();
      await p.waitForSelector("canvas[data-view=" + lab + "]");
      assert.equal(new URL(p.url()).searchParams.get("beat"), "0.65");
      await p.getByRole("link", { name: "Body", exact: true }).click();
      await ready();
      await sel.waitFor();
      await p.locator('canvas[data-part="surface~' + id + '"][data-beat="0.65"]').waitFor();
      assert.equal(await pose(), before);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=liver");
    await ready();
    const area = p.getByLabel("Liver regions"),
      cv = p.locator("canvas[data-camera]").first();
    await area.waitFor();
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose();
    assert.equal(await area.locator("option").count(), 15);
    for (const [key, branch] of [
      ["caudate", "FJ3124"],
      ["posterior", "FJ3113"],
    ]) {
      await area.selectOption("surface~" + key);
      await p.locator('canvas[data-part="surface~' + key + '"]').waitFor();
      assert.equal(await pose(), before);
      await click("Trace inflow");
      await p.locator("canvas[data-tissue=liver-cut][data-target=" + branch + "]").waitFor();
      const picker = p.getByLabel("Inspect liver branch");
      assert.equal(await picker.inputValue(), branch);
      await p.getByLabel("Dissect the liver").fill("68");
      await click("One lobule");
      await p.locator("canvas[data-tissue=sinusoids]").waitFor();
      await click("Back to section");
      await picker.waitFor();
      assert.equal(await picker.inputValue(), branch);
      assert.equal(await p.getByLabel("Dissect the liver").inputValue(), "68");
      await click("Back to liver");
      await area.waitFor();
      assert.equal(await area.inputValue(), "surface~" + key);
      await p.locator('canvas[data-part="surface~' + key + '"]').waitFor();
      assert.equal(await pose(), before);
    }
    await click("Activity");
    await area.selectOption({ label: "Left lateral" });
    await click("Trace inflow");
    await p.locator("canvas[data-target=FJ3126]").waitFor();
    await click("Back to liver");
    await area.waitFor();
    assert.equal(await area.inputValue(), "surface~lateral~activity");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=pancreas");
    await ready();
    const sel = p.getByLabel("Pancreas regions"),
      cv = p.locator("canvas[data-camera]").first();
    await sel.waitFor();
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose();
    assert.equal(await sel.locator("option").count(), 10);
    await sel.selectOption("surface~tail");
    await p.locator('canvas[data-part="surface~tail"]').waitFor();
    assert.equal(await pose(), before);
    await click("Find islet");
    await p.locator("canvas[data-tissue=pancreas-cut][data-target=cluster-12]").waitFor();
    const samples = p.getByLabel("Illustrative islet");
    assert.equal(await samples.inputValue(), "cluster-12");
    await p.getByLabel("Dissect the pancreas").fill("91");
    await samples.selectOption("cluster-6");
    await p.locator("canvas[data-target=cluster-6]").waitFor();
    await click("Islet");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    await click("Back to section");
    await samples.waitFor();
    assert.equal(await samples.inputValue(), "cluster-6");
    assert.equal(await p.getByLabel("Dissect the pancreas").inputValue(), "91");
    await click("Back to pancreas");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~tail");
    await p.locator('canvas[data-part="surface~tail"]').waitFor();
    assert.equal(await pose(), before);
    await click("Activity");
    await sel.selectOption({ label: "Head and neck" });
    await click("Open ducts");
    await p.locator("canvas[data-target=juice]").waitFor();
    await click("Back to pancreas");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~head~activity");
    await sel.selectOption({ label: "Body of pancreas" });
    await click("See gland");
    await p.locator("canvas[data-target=tissue]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain");
    await ready();
    const sel = p.getByLabel("Brain regions"),
      cv = p.locator("canvas[data-camera]").first();
    await sel.waitFor();
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose();
    assert.equal(await sel.locator("option").count(), 61);
    await cv.click();
    await p.locator('canvas[data-part^="surface~FJ"]').waitFor();
    assert.match(await sel.inputValue(), /^surface~FJ/);
    assert.equal(await pose(), before);
    for (const [code, button, scene] of [
      ["1791", "Eye optics", "focus"],
      ["1770", "Light reflex", "eyes"],
      ["1839", "Ear bones", "ear"],
      ["1781", "Turn head", "balance"],
    ]) {
      const key = "surface~FJ" + code;
      await sel.selectOption(key);
      await p.locator('canvas[data-part="' + key + '"]').waitFor();
      assert.equal(await pose(), before);
      await click(button);
      await p.locator("canvas[data-tissue=" + scene + "]").waitFor();
      await click("Back to brain");
      await sel.waitFor();
      await p.locator('canvas[data-part="' + key + '"]').waitFor();
      assert.equal(await sel.inputValue(), key);
      assert.equal(await pose(), before);
    }
    await click("Activity");
    await p.locator('canvas[data-part="surface~FJ1781~activity"]').waitFor();
    await sel.selectOption({ label: "Left postcentral gyrus" });
    await heading("Left postcentral gyrus");
    await click("Surface");
    await p.locator('canvas[data-part="surface~FJ1797"]').waitFor();
    assert.equal(await pose(), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=surface~FJ1797");
    await ready();
    const sel = p.getByLabel("Brain regions");
    await sel.waitFor();
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "All brain tabs fit",
    );
    await click("Trace touch");
    const phase = p.getByLabel("Touch signal", { exact: true }),
      spot = p.getByLabel("Touch viewpoint");
    const cv = p.locator("canvas[data-tissue=touch]");
    await cv.waitFor();
    await phase.fill("96");
    await p.locator("canvas[data-touch=left]").waitFor();
    const pose = () => cv.getAttribute("data-camera");
    const before = await pose();
    await click("Inspect left cortex");
    await p.locator("canvas[data-target=cortex]").waitFor();
    assert.equal(await pose(), before);
    await click("Stop at wrist");
    await p.locator("canvas[data-touch=wrist]").waitFor();
    await click("Inspect wrist");
    await heading("Median nerve");
    assert.equal(await phase.inputValue(), "96");
    await click("Left hand");
    await p.getByRole("button", { name: "Inspect left index", exact: true }).waitFor();
    assert.equal(await pose(), before);
    assert.equal(await cv.getAttribute("data-touch"), "wrist");
    await click("Let through");
    await p.locator("canvas[data-touch=right]").waitFor();
    await spot.selectOption("touch-cross");
    await phase.fill("67");
    await p.locator("canvas[data-touch=crossed]").waitFor();
    await click("Inspect relay");
    await heading("Medulla");
    await phase.fill("96");
    await click("Find right fold");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~FJ1798");
    await click("Trace touch");
    await cv.waitFor();
    await click("Back to brain");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~FJ1798");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=touch");
    await ready();
    const touch = p.getByLabel("Touch signal", { exact: true });
    await touch.fill("80");
    await click("Inspect left index");
    await click("Open fingertip");
    const bar = p.getByLabel("Finger press", { exact: true }),
      v = p.getByLabel("Finger viewpoint");
    const cv = p.locator("canvas[data-tissue=fingertip]");
    await cv.waitFor();
    await click("Press");
    await click("Hold");
    assert.equal(await bar.inputValue(), "51");
    const pose = () => cv.getAttribute("data-camera");
    const a = await pose();
    await click("Meissner corpuscle");
    await p.locator("canvas[data-target=meissner]").waitFor();
    assert.equal(await pose(), a);
    await click("Merkel cells");
    await p.locator("canvas[data-target=merkel]").waitFor();
    assert.equal(await pose(), a);
    assert.equal(await bar.inputValue(), "51");
    await v.selectOption("pad-both");
    await p.waitForFunction(
      (cam) => document.querySelector("canvas[data-tissue=fingertip]")?.getAttribute("data-camera") !== cam,
      a,
    );
    await click("Release");
    assert.equal(await bar.inputValue(), "81");
    await click("Back to pathway");
    await p.locator("canvas[data-tissue=touch][data-target=finger]").waitFor();
    assert.equal(await touch.inputValue(), "80");
    await click("Open fingertip");
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "81");
    await click("Follow touch");
    await p.locator("canvas[data-tissue=touch]").waitFor();
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>('[aria-label="Touch signal"]')?.value) < 60,
    );
    await touch.fill("97");
    await p.locator("canvas[data-touch=right]").waitFor();
    await click("Find right fold");
    await p.getByLabel("Brain regions").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    const previous = p.viewportSize()!;
    await p.setViewportSize({ width: 360, height: 800 });
    // Keep a stable drawing area while moving from the surface to a
    // named part. On phones the grid already accounts for both toolbars.
    for (const [q, width] of [
      ["case=run&dose=60&t=48&organ=brain", 360],
      ["case=meal&dose=75&food=mixed&t=120&organ=liver", 360],
      ["case=meal&dose=75&food=mixed&t=120&organ=pancreas", 360],
      ["case=run&dose=60&t=48&organ=heart", 360],
      ["case=meal&food=mixed&dose=75&t=90&organ=gut", 360],
      ["case=drink&dose=600&t=48&organ=kidneys", 360],
      ["case=run&dose=60&t=48&organ=lungs", 360],
      ["case=run&dose=60&t=48&organ=lungs", 320],
      ["case=run&dose=60&t=48&organ=lungs", 521],
      ["case=run&dose=60&t=48&organ=lungs", 711],
      ["case=run&dose=60&t=48&organ=lungs", 820],
    ] as const) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto(url + "?" + q);
      await ready();
      const cv = p.locator(".outerInspection[data-state=ready] canvas[data-camera]");
      await cv.waitFor();
      const select = p.locator(".outerPick select");
      await select.waitFor();
      const rect = async () => {
        await p.evaluate(
          () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        );
        return p.locator(".outerInspection").evaluate((el) => {
          const [c, tab, menu, camera] = ["canvas", ".lenses", ".outerPick", ".camera"].map((s) =>
            el.querySelector(s)!.getBoundingClientRect(),
          );
          return {
            height: c.height,
            top: c.top,
            reach: Math.max(c.left - tab.left, tab.right - c.right),
            before: c.y - tab.bottom,
            after: menu.top - c.bottom,
            end: camera.top - menu.bottom,
            over: document.documentElement.scrollWidth - innerWidth,
          };
        });
      };
      const start = await rect();
      await select.selectOption({ index: 1 });
      await p.locator('canvas[data-part^="surface~"]').waitFor();
      const next = await rect();
      for (const layout of [start, next]) {
        assert.equal(layout.over, 0, q);
        if (q.endsWith("lungs")) assert.ok(layout.reach <= 2, JSON.stringify({ width, layout }));
        if (p.viewportSize()!.width <= 710) {
          assert.ok(
            layout.before >= -1 && layout.after >= -1 && layout.after <= 8 && layout.end >= -1,
            JSON.stringify({ q, layout }),
          );
          assert.ok(layout.height >= 222, JSON.stringify({ q, layout }));
        }
      }
      assert.ok(
        Math.abs(start.top - next.top) <= 2 && Math.abs(start.height - next.height) <= 2,
        JSON.stringify({ q, start, next }),
      );
    }
    await p.setViewportSize(previous);
  }
  {
    const cases = [
      [
        "case=run&dose=60&t=48&organ=thyroid",
        "Lobes & isthmus",
        "surface~FJ3672",
        "Open thyroid",
        "thyroid",
        "right",
        "Back to thyroid",
      ],
      [
        "case=run&dose=60&t=48&organ=parathyroids",
        "Four parathyroids",
        "surface~FJ3673",
        "Calcium response",
        "parathyroid",
        "lower-left",
        "Back to glands",
      ],
      [
        "case=run&dose=60&t=48&organ=thymus",
        "Thymus lobes",
        "surface~FJ3150",
        "Track a T cell",
        "thymus",
        "",
        "Back to Thymus",
      ],
      [
        "case=run&dose=60&t=48&organ=adrenals",
        "Adrenal glands",
        "surface~FJ3130",
        "Open gland",
        "adrenal",
        "",
        "Back to adrenals",
      ],
    ];
    for (const [q, sel, id, open, kind, target, back] of cases) {
      await p.goto(url + "?" + q);
      await ready();
      const menu = p.locator(".outerPick select");
      await menu.waitFor();
      assert.equal(await menu.getAttribute("aria-label"), sel);
      const cv = p.locator("canvas[data-camera]");
      await cv.waitFor();
      await p.waitForTimeout(200);
      const pose = () => cv.getAttribute("data-camera");
      const start = await pose();
      await menu.selectOption(id);
      await p.locator('canvas[data-part="' + id + '"]').waitFor();
      assert.equal(await pose(), start);
      await click("Isolate");
      await p.locator('canvas[data-part="' + id + '~solo"]').waitFor();
      assert.equal(await pose(), start);
      await click("Close-up");
      await p.waitForFunction(
        (before) => document.querySelector("canvas[data-camera]")?.getAttribute("data-camera") !== before,
        start,
      );
      await click("Back to position");
      await p.waitForFunction(
        (before) => document.querySelector("canvas[data-camera]")?.getAttribute("data-camera") === before,
        start,
      );
      await click(open);
      await p.locator('canvas[data-tissue="' + kind + '"]').waitFor();
      if (target) await p.locator('canvas[data-target="' + target + '"]').waitFor();
      if (kind === "adrenal") {
        await p
          .getByText("Right adrenal · illustrated layers", { exact: true })
          .first()
          .waitFor({ state: "attached" });
        await p.getByLabel("Magnify adrenal gland").selectOption("medulla");
        await click("Vein");
        await heading("Vein");
      }
      if (kind === "thymus") {
        await p
          .getByText("Left thymic lobe · one lineage", { exact: true })
          .first()
          .waitFor({ state: "attached" });
        await click("One lobule");
        await click("Both lobes");
      }
      await click(back);
      await p.locator('canvas[data-part="' + id + '~solo"]').waitFor();
      assert.equal(await menu.inputValue(), id + "~solo");
      assert.equal(await pose(), start);
      await click("In context");
      await p.locator('canvas[data-part="' + id + '"]').waitFor();
      await click("Clear");
      assert.equal(await menu.inputValue(), "");
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=bladder");
    await ready();
    const cv = p.locator("canvas[data-tissue=reservoir]"),
      cut = p.getByLabel("Open bladder wall");
    await cv.waitFor();
    await cut.waitFor();
    await p.waitForTimeout(440);
    const pose = () => cv.getAttribute("data-camera"),
      here = await pose(),
      box = (await cv.boundingBox())!;
    assert.equal(await cut.inputValue(), "0");
    await click("Right inlet");
    await heading("Right inlet");
    await click("Activity");
    await p.locator("canvas[data-lens=Activity][data-target=right-inlet]").waitFor();
    await cut.fill("68");
    await p.getByRole("button", { name: "At inlets" }).waitFor();
    await p.waitForTimeout(390);
    const opened = (await cv.boundingBox())!;
    assert.ok(
      Math.abs(opened.height - box.height) < 2 && Math.abs(opened.y - box.y) < 2,
      JSON.stringify([box, opened]),
    );
    assert.equal(await pose(), here);
    await click("At inlets");
    await p.locator("canvas[data-extent=inlet-view]").waitFor();
    await p.waitForTimeout(430);
    assert.notEqual(await pose(), here);
    await click("See right ureter");
    await p
      .getByText("Right ureter · enlarged segment", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    await click("Back to bladder");
    await p.locator("canvas[data-extent=inlet-view][data-target=right-inlet]").waitFor();
    assert.equal(await cut.inputValue(), "68");
    await click("Full organ");
    await click("Left inlet");
    await heading("Left inlet");
    await click("See left ureter");
    await p
      .getByText("Left ureter · enlarged segment", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    await click("Follow into bladder");
    await heading("Left inlet");
    await click("Back to bladder");
    await p.locator("canvas[data-lens=Activity][data-target=right-inlet]").waitFor();
    assert.equal(await cut.inputValue(), "0");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Connections");
    await p.locator('canvas[data-lens="Inside"]').waitFor();
    await click("Surface");
    await cv.waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=70&t=37");
    await ready();
    const clock = p.getByLabel("Experiment time");
    await click("Body inputs");
    const dlg = p.locator("dialog.inputsPanel"),
      finding = dlg.locator(".caseEvidence");
    await dlg.waitFor();
    assert.equal(await dlg.locator(".inputChoices button").count(), 6);
    const top = await dlg.locator(".inputChoices").boundingBox();
    await click("Ferritin alone");
    assert.match(await finding.innerText(), /Unknown/);
    await click("Artery inputs");
    await p.getByRole("button", { name: "LDL alone", pressed: true }).waitFor();
    assert.match(await finding.innerText(), /175 mg\/dL/);
    assert.match(await finding.innerText(), /Unknown/);
    await click("With a scan");
    assert.match(await finding.innerText(), /60 % diameter loss/);
    const link = await dlg.getByRole("link", { name: "Open artery" }).getAttribute("href");
    const scan = new URL(link!, url);
    assert.equal(scan.hash, "#artery");
    assert.equal(scan.searchParams.get("compare"), "scan");
    assert.equal(scan.searchParams.get("t"), "37");
    assert.equal(scan.searchParams.get("dose"), "70");
    await click("Insulin inputs");
    assert.ok(Math.abs((await dlg.locator(".inputChoices").boundingBox())!.y - top!.y) < 2);
    assert.equal(await dlg.evaluate((d) => d.scrollWidth <= d.clientWidth), true);
    assert.equal(await dlg.getByRole("button", { name: "Apply here" }).count(), 0);
    await click("Close inputs");
    assert.equal(await clock.inputValue(), "37");
    assert.equal(new URL(p.url()).searchParams.get("compare"), null);
    await click("Body inputs");
    await click("Insulin inputs");
    await dlg.getByRole("link", { name: "Start Meal" }).click();
    await p.locator("canvas[data-paired=true]").waitFor();
    await ready();
    assert.equal(await clock.inputValue(), "120");
    assert.equal(new URL(p.url()).searchParams.get("food"), "mixed");
    await click("Body inputs");
    assert.match(await dlg.locator(".inputResult").innerText(), /2\.87 g/);
    assert.match(await dlg.locator(".inputResult").innerText(), /4\.15 g/);
    await click("Close inputs");
    await p.goBack();
    await ready();
    await clock.waitFor({ state: "attached" });
    assert.equal(await clock.inputValue(), "37");
    await click("Body inputs");
    await click("See oxygen delivery");
    await ready();
    await p.locator("canvas[data-extent=oxygen]").waitFor();
    assert.equal(await clock.inputValue(), "37");
    assert.equal(new URL(p.url()).searchParams.get("compare"), "hemoglobin");
    await p.goto(url + "?case=meal&dose=60&food=mixed&t=83&compare=sensitivity");
    await ready();
    await click("Compare tissues");
    await p.locator("canvas[data-paired=true]").waitFor();
    assert.equal(await clock.inputValue(), "83");
    assert.equal(new URL(p.url()).searchParams.get("dose"), "60");
    await p.goto(url + "?case=drink&dose=400&t=94&organ=bladder&view=reservoir~~wall");
    await ready();
    const cut = p.getByLabel("Open bladder wall");
    await cut.fill("62");
    await click("Body inputs");
    await click("Apply here");
    await ready();
    await p.locator("canvas[data-tissue=reservoir][data-target=wall]").waitFor();
    assert.equal(await cut.inputValue(), "62");
    await click("Body inputs");
    await click("Inspect the filter");
    await p.locator("canvas[data-tissue=nephron]").waitFor();
    await ready();
    assert.equal(await clock.inputValue(), "94");
    await p.goto(url + "?case=heat&dose=34&t=91&compare=runoff");
    await ready();
    await click("Inspect sweat");
    await p.locator("canvas[data-tissue=sweat]").waitFor();
    await ready();
    assert.equal(await clock.inputValue(), "91");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&compare=hemoglobin");
    await ready();
    await click("Compare blood");
    const cv = p.locator("canvas[data-tissue=capacity]");
    await cv.waitFor();
    await p.waitForTimeout(480);
    const captureSample = async (k: string) => p.locator(".sampleBar[data-blood=" + k + "]").innerText();
    assert.match(await captureSample("reference"), /15.0 g\/dL[\s\S]*94.6% full[\s\S]*193 mL\/L/);
    assert.match(await captureSample("current"), /10.5 g\/dL[\s\S]*93.8% full[\s\S]*134 mL\/L/);
    const pose = await cv.getAttribute("data-camera"),
      size = (await cv.boundingBox())!;
    await click("Freeze motion");
    await p.waitForTimeout(380);
    const still = await cv.screenshot();
    await p.waitForTimeout(250);
    // Chromium can round a few color channels up or down by one
    // when compositing identical frames on a GPU.
    const changed = await p.evaluate(
      async ([a, b]) => {
        const [x, y] = await Promise.all(
          [a, b].map(async (src: string) => {
            const bitmap = new Image();
            bitmap.src = "data:image/png;base64," + src;
            await bitmap.decode();
            const c = document.createElement("canvas");
            c.width = bitmap.width;
            c.height = bitmap.height;
            const ctx = c.getContext("2d")!;
            ctx.drawImage(bitmap, 0, 0);
            return ctx.getImageData(0, 0, c.width, c.height).data;
          }),
        );
        return x.length !== y.length || x.some((v, i) => Math.abs(v - y[i]) > 2);
      },
      [still.toString("base64"), (await cv.screenshot()).toString("base64")],
    );
    assert.equal(changed, false, "The sample should hold still");
    // The middle protein in the reference field. This hit uses the
    // actual molecular surface, never the label above it.
    await p.mouse.click(size.x + size.width * 0.5, size.y + size.height * (0.5 - 114 / 449));
    await heading("One hemoglobin");
    const slot = await cv.getAttribute("data-target");
    assert.match(slot!, /^reference-/);
    assert.match(await p.locator(".readingScope").innerText(), /reference readings/i);
    assert.match(await p.locator(".measures b").first().innerText(), /193 mL/);
    await click("After tissues");
    await p.locator("canvas[data-tissue=capacity][data-sample=venous]").waitFor();
    assert.match(await captureSample("current"), /29.8% full[\s\S]*42 mL\/L/);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Open protein");
    const fade = p.getByLabel("Fade protein surface");
    await p.locator("canvas[data-tissue=hemoglobin][data-sample=venous]").waitFor();
    assert.equal(await fade.inputValue(), "0");
    assert.match(await p.locator(".measures b").first().innerText(), /100 mL/);
    await fade.fill("100");
    await click("Heme");
    await heading("Heme");
    await click("Back to samples");
    await cv.waitFor();
    assert.equal(await cv.getAttribute("data-target"), slot);
    await click("Reference");
    await click("Ferritin alone");
    await ready();
    await p.locator('canvas[data-tissue=capacity][data-target=""]').waitFor();
    assert.match(await captureSample("current"), /15.0 g\/dL[\s\S]*49.5% full[\s\S]*100 mL\/L/);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("With hemoglobin");
    await ready();
    await click("Bound O₂");
    await heading("Bound O₂");
    await click("Back to body");
    await heading("Same effort");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48");
    await ready();
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    const cv = p.locator(".bodyScene canvas");
    await click("Freeze motion");
    await p.waitForTimeout(370);
    const pose = await cv.getAttribute("data-camera");
    await click("Stomach");
    const peek = p.getByLabel("Open stomach in place");
    assert.equal(await peek.inputValue(), "100");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    await p.waitForTimeout(280);
    const bounds = (await cv.boundingBox())!;
    // Clip just the stomach. The slider itself and the readings must
    // never make the change look as if it reached the organ.
    const area = () =>
      p.screenshot({
        clip: {
          x: bounds.x + bounds.width / 2 + bounds.height * 0.01,
          y: bounds.y + bounds.height * 0.156,
          width: bounds.height * 0.187,
          height: bounds.height * 0.192,
        },
      });
    const full = await area();
    await peek.fill("0");
    await p.waitForTimeout(270);
    const closed = await area();
    assert.ok(!full.equals(closed));
    await peek.fill("45");
    await p.waitForTimeout(270);
    const half = await area();
    assert.ok(!half.equals(full) && !half.equals(closed));
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("cut"), "45");
    assert.ok(new URL(link).searchParams.has("phase"));
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await peek.inputValue(), "45");
    await click("Enter stomach");
    await p.getByLabel("Open stomach wall").fill("72");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await peek.inputValue(), "45");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120");
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator('canvas[data-nutrient="Carbs"]').waitFor();
    await click("Freeze motion");
    await p.waitForTimeout(350);
    const origin = await cv.getAttribute("data-camera");
    await click("Protein");
    await p.locator('canvas[data-nutrient="Protein"]').waitFor();
    // Hit the projected portal trunk, outside the rectangular tag.
    const spot = await p.locator(".tag[aria-label='Portal vein'] i").evaluate((el) => {
      const line = el.getBoundingClientRect();
      return [line.right, line.top];
    });
    await p.mouse.click(spot[0], spot[1]);
    await p.locator('canvas[data-absorption="selected"]').waitFor();
    await heading("Portal vein");
    assert.equal(await cv.getAttribute("data-camera"), origin);
    assert.match(await p.locator(".measures").first().innerText(), /44.7 mg/);
    await click("Open liver branches");
    await p.locator("canvas[data-tissue=liver-cut][data-target=portal]").waitFor();
    assert.match(await p.locator(".measures").first().innerText(), /491.1 mg/);
    await click("Back to route");
    await p.locator('canvas[data-absorption="selected"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await click("Fat");
    await p.locator('canvas[data-nutrient="Fat"]').waitFor();
    await heading("Lymph duct");
    assert.equal(await cv.getAttribute("data-camera"), origin);
    assert.match(await p.locator(".measures").first().innerText(), /3.87 g/);
    await click("Full body");
    await p.waitForTimeout(630);
    const full = await cv.getAttribute("data-camera");
    assert.notEqual(full, origin);
    assert.equal(await cv.getAttribute("data-nutrient"), "Fat");
    const duct = p.locator(".tag[aria-label='Lymph duct']");
    const box = (await duct.boundingBox())!,
      lung = (await p.locator(".tag[aria-label='Lungs']").boundingBox())!;
    assert.ok(box.y + box.height <= lung.y, "Lymph label clears Lungs");
    await click("Follow the duct");
    await p.locator("canvas[data-tissue=lymph]").waitFor();
    await click("Back to route");
    await p.locator('canvas[data-absorption="selected"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), full);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-absorption="selected"][data-nutrient="Fat"]').waitFor();
    await click("Digestion");
    await p.waitForTimeout(510);
    await click("Carbs");
    await p.locator('canvas[data-nutrient="Carbs"]').waitFor();
    await heading("Portal vein");
    assert.match(await p.locator(".measures").first().innerText(), /104.3 mg/);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Portal vein");
    await p.locator('canvas[data-absorption="body"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&trace=stomachProtein&organ=vessels&scope=body&view=absorption-route",
    );
    await ready();
    const cv = p.locator('canvas[data-absorption="selected"]');
    await cv.waitFor();
    await click("Freeze motion");
    await p.waitForTimeout(350);
    const bounds = (await cv.boundingBox())!,
      origin = await cv.getAttribute("data-camera");
    // Projected branch, well away from both the trunk and the labels.
    await p.mouse.click(
      bounds.x + bounds.width * 0.5 + 0.046 * bounds.height,
      bounds.y + 0.416 * bounds.height,
    );
    await p.locator('canvas[data-territory="jejunum"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await heading("Jejunum");
    await click("Enter one villus");
    await p.locator("canvas[data-tissue=villus][data-target=blood]").waitFor();
    await click("Back to branches");
    await p.locator("canvas[data-territory=jejunum][data-nutrient=Protein]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await click("Ileum");
    await click("Fat");
    await p.locator("canvas[data-territory=ileum][data-nutrient=Fat]").waitFor();
    await heading("Ileum");
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await click("Link to this view");
    const urlAtIleum = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(urlAtIleum);
    await ready();
    await p.locator("canvas[data-territory=ileum][data-nutrient=Fat]").waitFor();
    await click("Enter one villus");
    await p.locator("canvas[data-tissue=villus][data-target=lymph]").waitFor();
    await click("Back to branches");
    await p.locator("canvas[data-territory=ileum][data-nutrient=Fat]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("All branches");
    await heading("Lymph duct");
    await click("Follow the duct");
    await p.locator("canvas[data-tissue=lymph]").waitFor();
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=gut&scope=body");
    await ready();
    const cv = p.locator('.bodyScene canvas[data-preview="gut"]'),
      bar = p.getByLabel("Open intestine in place"),
      time = p.getByLabel("Experiment time");
    await cv.waitFor();
    await click("Freeze motion");
    await p.waitForTimeout(530);
    const origin = await cv.getAttribute("data-camera"),
      b = (await cv.boundingBox())!;
    const coil = () =>
      p.screenshot({
        clip: {
          x: b.x + 0.5 * b.width - 0.064 * b.height,
          y: b.y + 0.49 * b.height,
          width: 0.139 * b.height,
          height: 0.143 * b.height,
        },
      });
    assert.equal(await bar.inputValue(), "100");
    const mixture = await coil();
    await bar.fill("0");
    await p.waitForTimeout(290);
    const wall = await coil();
    await bar.fill("50");
    await p.waitForTimeout(290);
    const half = await coil();
    assert.ok(!mixture.equals(wall) && !wall.equals(half) && !mixture.equals(half));
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await bar.fill("100");
    await p.locator(".comparison p").filter({ hasText: "carbohydrate fell" }).waitFor({ state: "attached" });
    await time.fill("0");
    await p.waitForTimeout(320);
    const empty = await coil();
    assert.ok(!empty.equals(mixture));
    await time.fill("40");
    await click("Fat");
    await p.locator(".comparison p").filter({ hasText: "amount of fat grew" }).waitFor({ state: "attached" });
    assert.match(await p.locator(".measures").first().innerText(), /Into lymph/i);
    await bar.fill("67");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("cut"), "67");
    await p.goto(link);
    await ready();
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "67");
    await click("Enter intestine");
    await p
      .locator('canvas[data-lens="Activity"][data-focus="gut"],.outerInspection canvas[data-lens="Activity"]')
      .first()
      .waitFor();
    assert.equal(await bar.inputValue(), "67");
    const sect = p.getByLabel("Bowel sections");
    await sect.selectOption({ label: "Jejunum" });
    await click("See uptake");
    await p.locator("canvas[data-target=uptake][data-tissue=passage]").waitFor();
    await click("Back to intestine");
    await sect.waitFor();
    assert.equal(await sect.inputValue(), "surface~jejunum~activity");
    assert.equal(await bar.inputValue(), "67");
    assert.equal(await time.inputValue(), "40");
    await p.goto(url + "?case=drink&dose=600&t=40&organ=gut&scope=body");
    await ready();
    await cv.waitFor();
    assert.match(await p.locator(".measures").first().innerText(), /mL\/min/);
    assert.match(await p.locator(".intro p").first().innerText(), /Blue pockets/);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await cv.waitFor();
    await click("Freeze motion");
    await click("Show walking example");
    await p.locator(".bodyScene canvas:not([data-stride])").waitFor();
    await p.getByTitle("Reset camera").click();
    await p.waitForTimeout(350);
    const clock = p.getByLabel("Experiment time");
    const pose = await cv.getAttribute("data-camera"),
      bounds = (await cv.boundingBox())!;
    const thigh = async () => {
      await p.waitForTimeout(350);
      return p.screenshot({
        clip: {
          x: bounds.x + 0.5 * bounds.width - 0.072 * bounds.height,
          y: bounds.y + 0.59 * bounds.height,
          width: 0.04 * bounds.height,
          height: 0.1 * bounds.height,
        },
      });
    };
    await click("Rest before exercise");
    assert.equal(await clock.inputValue(), "0");
    const atRest = await thigh();
    await click("Exercise at 8:00");
    assert.equal(await clock.inputValue(), "48");
    assert.ok(!atRest.equals(await thigh()), "Muscle itself responds to the effort");
    await click("See recovery · 20:30");
    assert.equal(await clock.inputValue(), "123");
    await click("Exercise at 8:00");
    await p.waitForTimeout(250);
    const pickThigh = async (dx: number) => {
      const x = bounds.x + 0.5 * bounds.width + dx * bounds.height,
        y = bounds.y + 0.617 * bounds.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    await pickThigh(-0.048);
    await heading("Right vastus medialis");
    const menu = p.getByLabel("Choose a muscle");
    assert.equal(await menu.inputValue(), "FJ1443");
    await pickThigh(0.048);
    await heading("Left vastus medialis");
    assert.equal(await menu.inputValue(), "FJ1443M");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await menu.selectOption("FJ1394");
    await heading("Lateral head of right gastrocnemius");
    await click("Enter muscles");
    await click("Close-up");
    await p.locator("canvas[data-part=FJ1394][data-extent=close]").waitFor();
    await click("Back to body");
    await menu.waitFor();
    assert.equal(await menu.inputValue(), "FJ1394");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await clock.inputValue(), "48");
    await click("Show all");
    await heading("Muscles");
    await p.locator(".muscleChoice").getByRole("button", { name: "Full body", exact: true }).click();
    await heading("Where does the blood go");
    await click("Oxygen transfer");
    await p.locator("canvas[data-extent=oxygen]").waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1394");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await cv.waitFor();
    await click("Freeze motion");
    await heading("Lateral head of right gastrocnemius");
    const initial = await cv.getAttribute("data-camera");
    await click("See oxygen");
    await p.locator("canvas[data-tissue=fibres]").waitFor();
    const cut = p.getByLabel("Open muscle fibre", { exact: true });
    await cut.fill("72");
    await click("At capillary");
    await p.locator("canvas[data-extent=fibre-wall]").waitFor();
    const near = await cv.getAttribute("data-camera"),
      bounds = (await cv.boundingBox())!;
    const tabs = p.locator(".fibreRoom .depthTop button");
    for (const b of await tabs.all()) {
      const pos = (await b.boundingBox())!;
      assert.ok(
        pos.x >= 0 && pos.x + pos.width <= p.viewportSize()!.width && pos.y + pos.height <= bounds.y + 1,
        "controls clear the capillary",
      );
    }
    const slider = p.getByLabel("Follow oxygen from blood into the fibre");
    await slider.fill("8");
    await p.waitForTimeout(240);
    const first = await cv.screenshot();
    await slider.fill("58");
    await p.waitForTimeout(240);
    assert.equal(await slider.getAttribute("aria-valuetext"), "Into fibre");
    assert.ok(!first.equals(await cv.screenshot()));
    await click("Calcium store");
    await heading("Calcium store");
    assert.equal(await cv.getAttribute("data-camera"), near);
    await click("See recovery · 20:30");
    await p.waitForTimeout(150);
    assert.equal(await slider.inputValue(), "58");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("phase"), "0.58");
    await p.keyboard.press("Escape");
    await click("Whole fibre");
    assert.equal(await cut.inputValue(), "72");
    await click("Back to body");
    await p.locator("canvas[data-part=FJ1394]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-extent=fibre-wall][data-target=reticulum]").waitFor();
    assert.equal(await slider.inputValue(), "58");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "123");
    await click("Back to muscles");
    await heading("Lateral head of right gastrocnemius");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&scope=body");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await cv.waitFor();
    const bar = p.getByLabel("Scrub one breath");
    await bar.fill("17");
    await p.waitForTimeout(220);
    const initial = await cv.getAttribute("data-camera");
    assert.ok(
      Math.abs(Number(initial!.split(",")[0])) < 0.001,
      "An unposed inspection link opens straight ahead",
    );
    async function lungHit(dx: number, dy: number, id: string) {
      const b = (await cv.boundingBox())!,
        x = b.x + 0.5 * b.width + dx * b.height,
        y = b.y + dy * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator('canvas[data-part="' + id + '"]').waitFor();
    }
    await lungHit(-0.033, 0.231, "surface~BP3D3-FMA7333");
    await heading("Right upper lobe");
    await lungHit(0.038, 0.237, "surface~BP3D3-FMA7370");
    await heading("Left upper lobe");
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await click("Frame chest");
    await p.locator("canvas[data-extent=chest]").waitFor();
    await p.waitForTimeout(220);
    const chest = await cv.getAttribute("data-camera");
    assert.notEqual(chest, initial);
    await lungHit(-0.105, 0.286, "surface~BP3D3-FMA7333");
    await click("Branches");
    await heading("Right upper airways");
    await lungHit(-0.13, 0.306, "FJ2454");
    await heading("Right apical");
    await lungHit(0.134, 0.32, "FJ2447");
    await heading("Left posterior");
    assert.equal(await cv.getAttribute("data-camera"), chest);
    assert.equal(await bar.inputValue(), "17");
    const name = p.getByLabel("Choose an airway");
    await bar.fill("71");
    await p.waitForTimeout(170);
    assert.match((await bar.getAttribute("aria-valuetext"))!, /Exhale/);
    await click("Enter lungs");
    await p.locator("canvas[data-extent=breath][data-part=FJ2447]").waitFor();
    assert.equal(await bar.inputValue(), "71");
    await click("Back to body");
    await name.waitFor();
    await p.locator("canvas[data-extent=chest]").waitFor();
    assert.equal(await name.inputValue(), "FJ2447");
    assert.equal(await cv.getAttribute("data-camera"), chest);
    await click("Show lobe");
    await heading("Left upper lobe");
    await click("Step back");
    await p.locator("canvas[data-extent=surface]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await click("Frame chest");
    await p.locator("canvas[data-extent=chest]").waitFor();
    await click("Link to this view");
    const linked = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(linked);
    await ready();
    await p.locator('canvas[data-part="surface~BP3D3-FMA7370"][data-extent=chest]').waitFor();
    assert.equal(await bar.inputValue(), "71");
    await heading("Left upper lobe");
    await p.locator(".lungWindow").getByRole("button", { name: "Full body", exact: true }).click();
    await p.locator("canvas[data-extent=surface]").waitFor();
    await heading("Where does the blood go");
  }
  {
    // An explicit pose still wins, and selecting parts keeps that orientation.
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&scope=body&angle=surface&pose=.415,.015,.91,0,0,0&phase=.45&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=surface][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(510);
    const before = await cv.getAttribute("data-camera");
    assert.ok(Number(before!.split(",")[0]) > 900);
    await click("Branches");
    await p.getByLabel("Choose an airway").selectOption("FJ2454");
    await heading("Right apical");
    assert.equal(await cv.getAttribute("data-camera"), before);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&beat=.68");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await cv.waitFor();
    await click("Inside");
    const dial = p.locator(".chamberDial[data-stage]");
    const bar = p.getByLabel("Scrub one heartbeat"),
      open = p.getByLabel("Open the heart wall"),
      menu = p.getByLabel("Inspect a heart structure");
    await dial.waitFor();
    await click("Filling");
    await p.locator('canvas[data-extent="four-chambers"][data-beat="0.775"]').waitFor();
    await p.waitForTimeout(230);
    const camera = await cv.getAttribute("data-camera");
    async function heartHit(dx: number, dy: number, id: string) {
      const b = (await cv.boundingBox())!,
        x = b.x + 0.5 * b.width + dx * b.height,
        y = b.y + dy * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await menu.inputValue(), id);
    }
    await heartHit(0.089, 0.518, "mitral");
    await heading("Mitral valve");
    assert.equal(await dial.getAttribute("data-stage"), "Open");
    await heartHit(0.08, 0.67, "lv");
    await heading("Left ventricle");
    const filled = parseFloat(await dial.locator("output").innerText());
    // The arch now fits in the frame. The right valve's pale cords
    // are a separate target beside the leaflet.
    await heartHit(-0.151, 0.525, "tricuspid");
    await heartHit(-0.12, 0.64, "rv");
    await heartHit(0.1, 0.36, "la");
    await heartHit(0.066, 0.518, "mitral");
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    assert.equal(await open.inputValue(), "77");
    await menu.selectOption("lv");
    await p.locator('.chamberDial[data-stage="Ejection"]').waitFor();
    assert.ok(parseFloat(await dial.locator("output").innerText()) < filled);
    await menu.selectOption("mitral");
    await open.fill("89");
    await bar.fill("300");
    await p.locator('canvas[data-beat="0.3"]').waitFor();
    await p.getByRole("link", { name: /Valve/ }).first().click();
    await p.locator('canvas[data-valve="mitral"][data-swing="0.0000"]').waitFor();
    await p.getByRole("link", { name: "Body", exact: true }).first().click();
    await ready();
    await dial.waitFor();
    await heading("Mitral valve");
    assert.equal(await open.inputValue(), "89");
    assert.equal(await bar.inputValue(), "300");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await open.fill("0");
    await p.locator('canvas[data-wall-opening="0"]').waitFor();
    await heartHit(0.075, 0.56, "wall");
    await click("Back to heart");
    await p.getByRole("button", { name: "Inside", exact: true }).first().waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&scope=body&beat=.65");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      control = p.locator(".pulsePhase[data-stage]"),
      bar = p.getByLabel("Scrub one heartbeat");
    await control.waitFor();
    const initial = await cv.getAttribute("data-camera");
    await click("Frame chest");
    await p.locator('canvas[data-extent="chest"]').waitFor();
    await p.waitForTimeout(200);
    const camera = await cv.getAttribute("data-camera");
    const onChest = async (x: number, y: number, id: string) => {
      const b = (await cv.boundingBox())!,
        u = b.x + 0.5 * b.width + x * b.height,
        v = b.y + y * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      const key = id.startsWith("surface") ? "part" : "target";
      await p.locator("canvas[data-" + key + '="' + id + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
    };
    await onChest(0.061, 0.45, "surface~wall");
    await heading("Ventricular wall");
    await onChest(0.026, 0.29, "surface~aortic");
    await heading("Aorta and branches");
    await click("Flow");
    await p.locator('canvas[data-target="aortic"]').waitFor();
    await onChest(0.021, 0.45, "rv");
    await heading("Right ventricle");
    await onChest(-0.03, 0.425, "ra");
    await onChest(-0.065, 0.387, "pulmonary");
    await onChest(0.13, 0.302, "toLeft");
    await heading("Pulmonary veins");
    assert.match(await control.locator("small").innerText(), /From lungs/);
    const earlier = await control.locator("output").innerText();
    await bar.fill("31");
    await p.locator('canvas[data-beat="0.31"]').waitFor();
    assert.notEqual(await control.locator("output").innerText(), earlier);
    await click("Enter heart");
    await p.locator('canvas[data-extent="pump"][data-target="toLeft"]').waitFor();
    await click("Inside");
    await p.locator(".chamberDial[data-stage]").waitFor();
    await heading("Left atrium");
    assert.equal(await bar.inputValue(), "310");
    await click("Back to flow");
    await p.locator('canvas[data-extent="pump"][data-target="toLeft"]').waitFor();
    await click("Back to body");
    await control.waitFor();
    await p.locator('canvas[data-extent="chest"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await bar.inputValue(), "31");
    await click("Surface");
    await p.locator('canvas[data-part="surface~toLeft"]').waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-extent="chest"][data-part="surface~toLeft"]').waitFor();
    assert.equal(await bar.inputValue(), "31");
    await heading("Pulmonary veins");
    const nav = p.locator(".chestNav");
    await nav.getByText("Lungs").click();
    await p.getByLabel("Scrub one breath").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await nav.getByText("Heart").click();
    await control.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await bar.inputValue(), "31");
    await click("Step back");
    await p.locator('canvas[data-extent="surface"]').waitFor();
    // URLs round the camera direction to seven decimal places.
    const restored = (await cv.getAttribute("data-camera"))!.split(",").map(Number);
    const origin = initial!.split(",").map(Number);
    assert.equal(restored.length, origin.length);
    assert.ok(restored.every((value, i) => Math.abs(value - origin[i]) < 0.01));
  }
  {
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      region = p.locator(".regionChoice"),
      menu = region.locator("select");
    const openArea = async (q: string) => {
      await p.goto(url + "?" + q);
      await ready();
      await cv.waitFor();
      await region.waitFor();
      const btn = region.getByRole("button").first();
      if ((await btn.innerText()).startsWith("Frame")) await btn.click();
      await p.waitForTimeout(500);
      return await cv.getAttribute("data-camera");
    };
    const selectOnBody = async (x: number, y: number, name: string) => {
      const camera = await cv.getAttribute("data-camera");
      const b = (await cv.boundingBox())!,
        u = b.x + 0.5 * b.width + x * b.height,
        v = b.y + y * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await p.locator('canvas[data-part="surface~' + name + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await menu.inputValue(), "surface~" + name);
    };
    const enterAndReturn = async (organ: string, label: string) => {
      const id = await menu.inputValue(),
        camera = await cv.getAttribute("data-camera");
      await click("Enter " + organ);
      const focused = p.locator(".outerPick").getByLabel(label);
      await focused.waitFor();
      assert.equal(await focused.inputValue(), id);
      await click("Back to body");
      await region.waitFor();
      await p.locator('canvas[data-part="' + id + '"][data-preview]:not([data-preview=""])').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await menu.inputValue(), id);
    };
    const abdomen = await openArea("case=meal&dose=75&food=mixed&t=48&organ=liver&scope=body");
    await selectOnBody(-0.108, 0.263, "anterior");
    await heading("Right anterior");
    await selectOnBody(0.074, 0.215, "lateral");
    await enterAndReturn("liver", "Liver regions");
    await p.locator(".tag[aria-label=Pancreas]").click();
    await heading("Pancreas");
    assert.equal(await cv.getAttribute("data-camera"), abdomen);
    await selectOnBody(-0.028, 0.418, "head");
    await selectOnBody(0.103, 0.318, "tail");
    await p.locator(".tag[aria-label=Intestine]").click();
    await heading("Intestine");
    await selectOnBody(0.095, 0.533, "jejunum~activity");
    await selectOnBody(-0.101, 0.628, "ileum~activity");
    await p.getByLabel("Open intestine in place").fill("62");
    await enterAndReturn("intestine", "Bowel sections");
    assert.equal(await p.getByLabel("Open intestine in place").inputValue(), "62");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await openArea("case=drink&dose=600&t=48&organ=kidneys&scope=body");
    await selectOnBody(-0.113, 0.39, "kidney-right");
    await selectOnBody(0.107, 0.397, "kidney-left");
    await selectOnBody(0.044, 0.391, "renalV-left");
    await heading("Left renal vein");
    await openArea("case=run&dose=60&t=48&organ=thyroid&scope=body");
    await selectOnBody(-0.11, 0.5, "FJ3672");
    await selectOnBody(0.11, 0.5, "FJ3671");
    await enterAndReturn("thyroid", "Lobes & isthmus");
    await openArea("case=run&dose=60&t=48&organ=brain&scope=body");
    assert.equal(await menu.locator("option").count(), 61);
    await selectOnBody(-0.092, 0.354, "FJ1834");
    await selectOnBody(0.158, 0.463, "FJ1837");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-part="surface~FJ1837"][data-extent="body-head"]').waitFor();
    await heading("Left superior temporal");
    await click("Step back");
    await p.locator('canvas[data-part="surface~FJ1837"][data-extent="surface"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway&phase=.52&still=1&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      wave = p.getByLabel(/Scrub stomach contraction|Scrub gastric secretion/),
      approach = p.getByLabel("Approach the stomach outlet");
    await cv.waitFor();
    const start = await cv.getAttribute("data-camera");
    await approach.fill("41");
    await p.waitForFunction((before) => {
      const current = document.querySelector(".bodyScene canvas")?.getAttribute("data-camera");
      return !!current && current !== before;
    }, start);
    const facing = await cv.getAttribute("data-camera");
    await click("At the pits");
    await p.locator('canvas[data-extent="gastric-pits"]').waitFor();
    await wave.fill("30");
    await p.waitForTimeout(600);
    const body = await cv.getAttribute("data-camera");
    assert.notEqual(body, facing);
    const pickPit = async (x: number, y: number, key: string) => {
      const b = (await cv.boundingBox())!,
        u = b.x + b.width / 2 + x * b.height,
        v = b.y + y * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await p.locator('canvas[data-target="' + key + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), body);
    };
    await pickPit(-0.194, 0.241, "pit-1");
    await heading("Juice · Pit 1");
    await pickPit(0.01, 0.785, "meal");
    await pickPit(0.024, 0.246, "lining");
    await pickPit(-0.195, 0.24, "pit-1");
    await click("One gland");
    await p.locator("canvas[data-tissue=gland]").waitFor();
    await click("Back inside");
    await p.locator('canvas[data-extent="gastric-pits"][data-target=pit-1]').waitFor();
    assert.equal(await wave.inputValue(), "30");
    assert.equal(await cv.getAttribute("data-camera"), body);
    await click("Face outlet");
    await approach.waitFor();
    await p.waitForTimeout(300);
    assert.equal(await approach.inputValue(), "41");
    assert.equal(await cv.getAttribute("data-camera"), facing);
    await click("At the pits");
    await p.locator('canvas[data-extent="gastric-pits"]').waitFor();
    await wave.fill("68");
    await p.waitForTimeout(240);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-extent="gastric-pits"][data-target=pit-1]').waitFor();
    assert.equal(await wave.inputValue(), "68");
    const which = p.getByLabel("Trace a gastric pit");
    await which.selectOption("pit-2");
    await p.locator("canvas[data-target=pit-2]").waitFor();
    assert.notEqual(await wave.inputValue(), "68");
    await which.selectOption("pit-1");
    await p.locator("canvas[data-target=pit-1]").waitFor();
    assert.equal(await wave.inputValue(), "68");
    const after = await cv.getAttribute("data-camera");
    let last: Uint8Array | undefined;
    for (const [action, value] of [
      ["Juice at the pit", "12"],
      ["Juice on the fold", "42"],
      ["Juice reaches the meal", "76"],
    ]) {
      await click(action);
      await p.waitForFunction(
        (v) => document.querySelector<HTMLInputElement>(".gastricCycle input")?.value === v,
        value,
      );
      assert.equal(await cv.getAttribute("data-camera"), after);
      const image = await cv.screenshot();
      if (last) assert.ok(!image.equals(last));
      last = image;
    }
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await which.selectOption("juice");
    await p.locator("canvas[data-target=juice]").waitFor();
    assert.equal(await p.getByLabel("Scrub stomach contraction").inputValue(), "76");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas[data-camera]");
    const phase = p.getByLabel("Scrub absorption"),
      material = p.getByLabel("Material to follow");
    const angle = () => canvas.getAttribute("data-camera");
    await click("Villi");
    await heading("Selected villus");
    await p.waitForTimeout(400);
    const start = await angle(),
      key = await canvas.getAttribute("data-target");
    await click("Follow uptake");
    await heading("Glucose into blood");
    await phase.waitFor();
    await phase.fill("33");
    await p.waitForTimeout(290);
    const full = await angle();
    await click("Travel with it");
    await p.locator('canvas[data-extent="with-nutrient"]').waitFor();
    const changedFrom = async (prev: string | null) =>
      p.waitForFunction((v) => {
        const cam = document.querySelector(".bodyScene canvas")?.getAttribute("data-camera");
        return !!cam && cam !== v;
      }, prev);
    await changedFrom(full);
    const atCell = await angle();
    assert.notEqual(full, atCell);
    await phase.fill("92");
    await changedFrom(atCell);
    const venous = await angle();
    assert.notEqual(venous, atCell);
    await material.selectOption("fat");
    await heading("Food fat into lymph");
    await p.locator('canvas[data-crossing="fat"]').waitFor();
    await changedFrom(venous);
    assert.equal(await phase.inputValue(), "92");
    assert.notEqual(await angle(), venous);
    await phase.fill("33");
    await p.locator('canvas[data-camera="' + atCell + '"]').waitFor();
    assert.equal(await angle(), atCell);
    await material.selectOption("amino");
    await heading("Amino acid into blood");
    await click("Whole villus");
    await p.getByRole("button", { name: "Travel with it", exact: true }).waitFor();
    await p.locator('canvas[data-camera="' + full + '"]').waitFor();
    assert.equal(await angle(), full);
    await click("Travel with it");
    await material.selectOption("fat");
    await phase.fill("67");
    await p.waitForTimeout(340);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back inside");
    await p.locator('canvas[data-target="' + key + '"][data-extent=gut-lining]').waitFor();
    assert.equal(await angle(), start);
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-extent="with-nutrient"]').waitFor();
    assert.equal(await phase.inputValue(), "67");
    assert.equal(await material.inputValue(), "fat");
    await click("End replay");
    await p.getByLabel("Open villus").waitFor();
    await p.goto(url + "?case=drink&dose=600&t=48&organ=gut&view=villus~passage");
    await ready();
    await click("Follow uptake");
    await heading("Water into blood");
    await phase.fill("37");
    assert.equal(await material.count(), 0);
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=0&organ=gut&view=villus~tunnel~~fat");
    await ready();
    await heading("No uptake yet");
    assert.equal(await phase.count(), 0);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=liver&view=liver-cut");
    await ready();
    const cv = p.locator('canvas[data-tissue="liver-cut"]'),
      bar = p.getByLabel("Dissect the liver"),
      pick = p.getByLabel("Inspect liver branch");
    await cv.waitFor();
    await bar.fill("30");
    await p.waitForTimeout(320);
    const angle = await cv.getAttribute("data-camera"),
      front = await cv.screenshot();
    await bar.fill("100");
    await p.waitForTimeout(370);
    assert.ok(!front.equals(await cv.screenshot()));
    const tap = async (x: number, y: number, id: string) => {
      const b = (await cv.boundingBox())!,
        u = b.x + 0.5 * b.width + x * b.height,
        v = b.y + y * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), angle);
    };
    await tap(0.406, 0.33, "tissue");
    await tap(0.343, 0.4, "FJ2415");
    assert.equal(await pick.inputValue(), "FJ2415");
    await bar.fill("64");
    await pick.selectOption("FJ3074");
    await p.locator("canvas[data-target=FJ3074]").waitFor();
    await click("One lobule");
    await p.locator("canvas[data-tissue=sinusoids]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-tissue=liver-cut][data-target=FJ3074]").waitFor();
    assert.equal(await bar.inputValue(), "64");
    assert.equal(await cv.getAttribute("data-camera"), angle);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=villus~tunnel!!villus-5673~~glucose&phase=.35&angle=with-nutrient&pose=.3665,.1649,.9164,0,0,0&still=1",
    );
    await ready();
    const phase = p.getByLabel("Scrub absorption"),
      which = p.getByLabel("Material to follow");
    const canvas = p.locator(".bodyScene canvas");
    const step = p.getByLabel("Experiment time");
    for (const [k, trace, into] of [
      ["glucose", "taggedPortal", "liver-cut~sugar-body~portal"],
      ["amino", "proteinPortal", "liver-cut~protein-body~portal"],
      ["fat", "lymphFat", "lymph~fat-body"],
    ]) {
      await which.selectOption(k);
      await phase.fill("92");
      await p.locator('canvas[data-crossing="' + k + '"][data-extent="with-nutrient"]').waitFor();
      await p.waitForTimeout(310);
      const camera = await canvas.getAttribute("data-camera");
      await click(k === "fat" ? "See lymph route" : "See portal route");
      await heading(k === "fat" ? "Lymph duct" : "Portal vein");
      await p.getByRole("button", { name: "Back to uptake", exact: true }).waitFor();
      assert.equal(new URL(p.url()).searchParams.get("trace"), trace);
      assert.equal(await step.inputValue(), "48");
      if (k === "glucose") {
        const labels = await p.locator(".measures").innerText();
        assert.match(labels, /Stored in liver/);
        assert.match(labels, /Stored in muscle/);
      }
      await click(k === "fat" ? "Follow the duct" : "Open liver branches");
      await p.locator(k === "fat" ? "canvas[data-tissue=lymph]" : "canvas[data-tissue=liver-cut]").waitFor();
      assert.equal(new URL(p.url()).searchParams.get("view"), into);
      await click("Back to route");
      await click("Back to uptake");
      await phase.waitFor();
      await p.waitForTimeout(350);
      assert.equal(await phase.inputValue(), "92");
      assert.equal(await which.inputValue(), k);
      assert.equal(await canvas.getAttribute("data-camera"), camera);
    }
    await click("Back inside");
    await p.locator("canvas[data-tissue=tunnel][data-target=villus-5673]").waitFor();
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=vessels&view=absorption-route&scope=body&trace=proteinPortal",
    );
    await ready();
    await click("See uptake");
    await heading("Amino acid into blood");
    await click("Back to branches");
    await heading("Portal vein");
    assert.equal(await step.inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway&phase=.30&still=1&angle=gastric-pits&pose=-0.924,.296,.249,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      wave = p.getByLabel("Scrub stomach contraction");
    await wave.waitFor();
    await wave.fill("43");
    await p.waitForTimeout(330);
    const home = await cv.getAttribute("data-camera");
    await click("In the juice");
    await heading("Carried in gastric juice");
    const flow = p.getByLabel("Scrub the current");
    await flow.fill("39");
    await p.waitForTimeout(460);
    const still = await cv.getAttribute("data-camera");
    const tap = async (x: number, y: number, key: string) => {
      const b = (await cv.boundingBox())!,
        scale = Math.min(1, (85 * b.width) / (116 * b.height));
      const u = b.x + b.width * 0.5 + x * b.height * scale,
        v = b.y + (0.5 + (y - 0.5) * scale) * b.height;
      if (p.viewportSize()!.width <= 710) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await p.locator('canvas[data-target="' + key + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), still);
    };
    await tap(-0.061, 0.39, "passing");
    await tap(-0.116, 0.73, "near");
    await tap(0.175, 0.51, "crumb");
    await tap(0.27, 0.8, "gel");
    await tap(-0.061, 0.39, "passing");
    await click("Follow drifter");
    await p.locator('canvas[data-extent="with-current"]').waitFor();
    await p.waitForTimeout(330);
    const look = await cv.getAttribute("data-camera");
    assert.notEqual(look, still);
    await click("Play replay");
    await p.waitForTimeout(820);
    await click("Pause replay");
    assert.notEqual(look, await cv.getAttribute("data-camera"));
    await flow.fill("39");
    await p.waitForTimeout(260);
    assert.equal(look, await cv.getAttribute("data-camera"));
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back inside");
    await p.locator('canvas[data-extent="gastric-pits"]').waitFor();
    assert.equal(await wave.inputValue(), "43");
    assert.equal(home, await cv.getAttribute("data-camera"));
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="with-current"][data-target=passing]').waitFor();
    assert.equal(await flow.inputValue(), "39");
    await p.goto(url + "?case=drink&dose=600&t=48&organ=stomach&view=barrier~gland!cutaway!mucus");
    await ready();
    const probe = p.getByLabel("Sample depth in stomach mucus"),
      challenge = p.getByLabel("Surface acid challenge");
    await probe.fill("72");
    await challenge.fill("42");
    await click("In the juice");
    await flow.waitFor();
    assert.equal(await p.getByRole("button", { name: "Meal fragment", exact: true }).count(), 0);
    await click("Back to mucus");
    await probe.waitFor();
    assert.equal(await challenge.inputValue(), "42");
    assert.equal(await probe.inputValue(), "72");
  }
  {
    await p.goto(url + "?case=meal&dose=90&food=mixed&t=67&compare=sensitivity");
    await ready();
    const links = p.getByRole("group", { name: "Look inside", exact: true });
    await links.waitFor();
    const home = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await home.waitFor();
    await p.waitForTimeout(380);
    const before = await home.getAttribute("data-camera");
    assert.equal(await links.getByRole("button", { name: /^Go inside · / }).count(), 2);
    assert.equal(await links.getByRole("button", { name: "Watch together", exact: true }).count(), 1);
    await click("Go inside · Insulin release");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    assert.equal(await links.count(), 0);
    await click("Link to this view");
    const q = new URL(await p.getByLabel("View link", { exact: true }).inputValue()).searchParams;
    for (const [k, v] of new URLSearchParams("case=meal&dose=90&food=mixed&t=67&compare=sensitivity"))
      assert.equal(q.get(k), v, k);
    await p.keyboard.press("Escape");
    await click("Previous view");
    await links.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await home.getAttribute("data-camera"), before);
    await click("Go inside · Sugar storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    await click("Whole body");
    await links.waitFor();
    const toggle = p.locator(".quick [aria-controls=experiment]");
    if (await toggle.isVisible()) await toggle.click();
    await click("Water");
    await ready();
    await click("Go inside · Kidney tubule");
    await p.locator("canvas[data-tissue=nephron]").waitFor();
    await click("Whole body");
    await links.waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&view=activity&compare=hemoglobin");
    await ready();
    const sel = p.getByLabel("Brain regions"),
      cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await sel.waitFor();
    await cv.waitFor();
    const original = await cv.getAttribute("data-camera");
    const slide = p.getByRole("slider", { name: "Fade brain", exact: true });
    assert.match(await p.locator(".measures").innerText(), /108\s*mL\/min/);
    await slide.fill("100");
    await p.waitForTimeout(180);
    const box = (await cv.boundingBox())!;
    await cv.click({ position: { x: box.width * 0.5 + box.height * 0.04, y: box.height * 0.53 } });
    await p.locator('canvas[data-part="surface~middleLeft~activity"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), original);
    await heading("Left middle cerebral artery");
    await sel.selectOption({ label: "Basilar artery" });
    await heading("Basilar artery");
    assert.equal(await cv.getAttribute("data-camera"), original);
    await click("Close-up");
    await click("Back to position");
    await click("Clear");
    await slide.fill("62");
    await click("Trace supply");
    await p.getByLabel("Trace blood flow").waitFor();
    assert.equal(await p.getByLabel("Trace blood flow").inputValue(), "brain");
    await click("Brain arteries");
    await slide.waitFor();
    assert.equal(await slide.inputValue(), "62");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.match(await p.locator(".measures").innerText(), /108\s*mL\/min/);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&organ=brain&view=surface~middleLeft~activity");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await p.locator('canvas[data-part="surface~middleLeft~activity"]').waitFor();
    await p.waitForTimeout(290);
    const home = await cv.getAttribute("data-camera");
    await click("Capillary");
    const clock = p.getByLabel("Scrub capillary passage"),
      cut = p.getByLabel("Open capillary");
    await clock.fill("49");
    await cut.fill("0");
    await p.waitForTimeout(160);
    const wall = await cv.screenshot();
    await cut.fill("87");
    await p.waitForTimeout(190);
    assert.ok(!wall.equals(await cv.screenshot()));
    const pose = await cv.getAttribute("data-camera");
    await click("At GLUT1");
    await p.locator("canvas[data-extent=brain-entry]").waitFor();
    await cv.click();
    await p.locator("canvas[data-target=carrier]").waitFor();
    await click("GLUT1");
    await click("Ride with cell");
    await p.locator("canvas[data-extent=red-cell-ride]").waitFor();
    assert.equal(await clock.inputValue(), "49");
    const pos = await cv.getAttribute("data-camera");
    await clock.fill("69");
    await p.waitForTimeout(220);
    assert.notEqual(await cv.getAttribute("data-camera"), pos);
    await clock.fill("49");
    await p.waitForTimeout(220);
    assert.equal(await cv.getAttribute("data-camera"), pos);
    await click("Whole vessel");
    await cut.waitFor();
    await p.waitForTimeout(430);
    assert.equal(await cut.inputValue(), "87");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to brain");
    await p.locator('canvas[data-part="surface~middleLeft~activity"]').waitFor();
    await p.waitForTimeout(425);
    assert.equal(await cv.getAttribute("data-camera"), home);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=brain&view=brain-barrier~surface!middleLeft!activity&phase=.49&still=1&angle=brain-entry&pose=.0678,.024,.9974,0,0,0",
    );
    await p.locator("canvas[data-extent=brain-entry]").waitFor();
    assert.equal(await clock.inputValue(), "49");
    await p.goto(url + "?case=run&dose=60&t=0&organ=brain&view=brain-barrier~activity");
    await clock.waitFor();
    assert.equal(await p.getByRole("button", { name: "Glucose", exact: true }).count(), 0);
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=pancreas&view=activity");
    await ready();
    const canvas = p.locator('canvas[data-camera][data-lens="Activity"]');
    const sel = p.getByLabel("Pancreas regions");
    await sel.waitFor();
    await canvas.waitFor();
    await p.getByLabel("Fade gland").fill("79");
    const initial = await canvas.getAttribute("data-camera");
    await p.waitForTimeout(400);
    const box = (await canvas.boundingBox())!;
    const x = box.x + box.width * 0.5 - box.height * 0.2,
      y = box.y + box.height * 0.76;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-part="surface~pancreaticBend~activity"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), initial);
    await click("Open outlet");
    await p.getByLabel("Open the duodenum").waitFor();
    await click("Back to pancreas");
    await p.locator('canvas[data-part="surface~pancreaticBend~activity"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), initial);
    await sel.selectOption({ label: "Bile passage" });
    await click("Follow bile");
    await p.locator("canvas[data-tissue=biliary][data-target=bile]").waitFor();
    await click("At outlet");
    const magnify = p.getByLabel("Magnify duodenum");
    await magnify.waitFor();
    assert.equal(await magnify.inputValue(), "papilla");
    await click("Back to ducts");
    await p.locator("canvas[data-tissue=biliary][data-target=bile]").waitFor();
    await click("Back to pancreas");
    await sel.waitFor();
    assert.equal(await sel.inputValue(), "surface~pancreaticBile~activity");
    await sel.selectOption({ label: "Pancreatic duct" });
    await click("Open duct");
    await p.locator("canvas[data-tissue=pancreas-cut][data-target=juice]").waitFor();
    await click("Back to pancreas");
    await p.locator('canvas[data-part="surface~pancreaticDuct~activity"]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), initial);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=liver&view=activity");
    await ready();
    const cv = p.locator("canvas[data-camera][data-liver]"),
      menu = p.getByLabel("Liver regions");
    await menu.waitFor();
    await cv.waitFor();
    await p.waitForTimeout(390);
    const home = await cv.getAttribute("data-camera"),
      inflow = await cv.screenshot();
    await click("Blood out");
    await p.locator("canvas[data-liver=draining]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    const outgoing = await cv.screenshot();
    assert.ok(!outgoing.equals(inflow));
    await menu.selectOption({ label: "Hepatic veins" });
    await p.locator('canvas[data-part="surface~hepatic~activity"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    await click("See outflow");
    await p.locator("canvas[data-tissue=liver-cut][data-target=hepatic]").waitFor();
    await click("Back to liver");
    await menu.waitFor();
    assert.equal(await menu.inputValue(), "surface~hepatic~activity");
    await click("Bile");
    await p.locator("canvas[data-liver=secreting]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    await p.waitForTimeout(360);
    const bile = await cv.screenshot();
    assert.ok(!bile.equals(inflow) && !bile.equals(outgoing));
    await menu.selectOption({ label: "Gallbladder" });
    await click("Watch release");
    await p.locator("canvas[data-tissue=biliary][data-target=reservoir]").waitFor();
    await click("At outlet");
    await p.getByLabel("Open the duodenum").waitFor();
    await click("Back to ducts");
    await p.locator("canvas[data-tissue=biliary][data-target=reservoir]").waitFor();
    await click("Back to liver");
    await p.locator('canvas[data-part="surface~pancreaticPouch~activity"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    await click("Clear");
    await p.getByLabel("Fade liver").waitFor();
    assert.equal(
      await p.getByRole("button", { name: "Bile", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
    await click("Blood in");
    await p.locator("canvas[data-liver=activity]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=liver&view=draining~activity");
    await ready();
    const cv = p.locator("canvas[data-camera]");
    await p.getByLabel("Liver regions").waitFor();
    await p.locator("canvas[data-liver=draining]").waitFor();
    await p.waitForTimeout(440);
    const home = await cv.getAttribute("data-camera");
    await click("To heart");
    const bar = p.getByLabel("Scrub one heartbeat"),
      menu = p.getByLabel("Inspect venous return");
    await p.locator(".chamberDial[data-stage]").waitFor();
    await bar.fill("680");
    await p.locator('canvas[data-extent=caval][data-beat="0.68"]').waitFor();
    const initial = await cv.getAttribute("data-camera");
    const before = await p.locator(".chamberDial output").innerText();
    const all = await cv.screenshot();
    const b = (await cv.boundingBox())!,
      x = b.x + 0.5 * b.width,
      y = b.y + 0.46 * b.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=cava]").waitFor();
    assert.equal(await menu.inputValue(), "cava");
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await menu.selectOption("ra");
    await p.locator("canvas[data-target=ra]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await bar.fill("400");
    await p.locator('canvas[data-beat="0.4"]').waitFor();
    const after = await p.locator(".chamberDial output").innerText();
    assert.notEqual(before, after);
    assert.ok(!all.equals(await cv.screenshot()));
    await click("At inlet");
    await p.locator("canvas[data-extent=caval-inlet]").waitFor();
    await p.waitForTimeout(230);
    const inlet = await cv.getAttribute("data-camera");
    assert.notEqual(initial, inlet);
    await click("Inside heart");
    await p.locator('canvas[data-tissue=chambers][data-target=ra][data-beat="0.4"]').waitFor();
    assert.equal(await p.locator(".chamberDial output").innerText(), after);
    await click("Back to veins");
    await p.locator('canvas[data-extent=caval-inlet][data-target=ra][data-beat="0.4"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), inlet);
    await click("Full route");
    await p.locator("canvas[data-extent=caval]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), initial);
    await click("Back to liver");
    await p.locator("canvas[data-liver=draining]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    await p.getByLabel("Liver regions").selectOption({ label: "Inferior vena cava" });
    await click("To heart");
    await p.locator("canvas[data-tissue=caval-return][data-target=cava]").waitFor();
    await click("Back to liver");
    await p.locator('canvas[data-part="surface~caval~activity"]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys&view=activity");
    await ready();
    const cv = p.locator("canvas[data-camera]"),
      menu = p.getByLabel("Kidneys & vessels");
    await p.locator("canvas[data-extent=urinary]").waitFor();
    const fade = p.getByLabel("Fade kidneys");
    await fade.fill("75");
    await p.waitForTimeout(360);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose();
    await click("At kidneys");
    await p.locator("canvas[data-extent=renal-pair]").waitFor();
    await p.waitForTimeout(420);
    const near = await pose();
    assert.notEqual(home, near);
    const b = (await cv.boundingBox())!;
    const x = b.x + b.width / 2,
      y = b.y + 0.32 * b.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-part="surface~renalAorta~activity"]').waitFor();
    assert.equal(await pose(), near);
    await click("One filter");
    await p.locator("canvas[data-tissue=nephron][data-target=filter]").waitFor();
    await click("Back to section");
    await p.locator("canvas[data-tissue=kidney][data-target=blood]").waitFor();
    await click("Back to kidneys");
    await menu.waitFor();
    assert.equal(await menu.inputValue(), "surface~renalAorta~activity");
    await p.locator("canvas[data-extent=renal-pair]").waitFor();
    assert.equal(await pose(), near);
    await menu.selectOption({ label: "Inferior vena cava" });
    await click("To heart");
    await p.locator("canvas[data-extent=renal-cava]").waitFor();
    await p.getByLabel("Inspect venous return").selectOption("left");
    await p.getByLabel("Scrub one heartbeat").fill("385");
    await p.locator('canvas[data-target=left][data-beat="0.385"]').waitFor();
    const blood = await pose();
    await click("Inside heart");
    await p.locator('canvas[data-tissue=chambers][data-target=ra][data-beat="0.385"]').waitFor();
    await click("Back to veins");
    await p.locator("canvas[data-extent=renal-cava][data-target=left]").waitFor();
    assert.equal(await pose(), blood);
    await click("Back to kidneys");
    await p.locator('canvas[data-part="surface~renalIVC~activity"]').waitFor();
    assert.equal(await pose(), near);
    await click("Full tract");
    await p.locator("canvas[data-extent=urinary]").waitFor();
    assert.equal(await pose(), home);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys&view=activity");
    await ready();
    const cv = p.locator("canvas[data-camera]"),
      menu = p.getByLabel("Kidneys & vessels");
    await p.locator("canvas[data-extent=urinary]").waitFor();
    await menu.waitFor();
    await p.waitForTimeout(420);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose();
    const b = (await cv.boundingBox())!,
      x = b.x + 0.5 * b.width + 0.05 * b.height,
      y = b.y + 0.55 * b.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-part="surface~ureter-left~activity"]').waitFor();
    assert.equal(await pose(), home);
    const slider = p.getByLabel("Travel down ureter");
    for (const side of ["left", "right"] as const) {
      await menu.selectOption("surface~ureter-" + side + "~activity");
      await click("Ride wave");
      await slider.fill("32");
      await p.locator('input[data-position="32"]').waitFor();
      const early = await pose();
      await slider.fill("78");
      await p.locator('input[data-position="78"]').waitFor();
      const late = await pose();
      assert.ok(+early!.split(",")[4] - +late!.split(",")[4] > 65);
      await slider.fill("32");
      await p.locator('input[data-position="32"]').waitFor();
      assert.equal(await pose(), early);
      await click("Open tube");
      await p.locator("canvas[data-tissue=ureter]").waitFor();
      await click("Lining");
      await click("Follow into bladder");
      await p.locator('canvas[data-tissue=reservoir][data-target="' + side + '-inlet"]').waitFor();
      await click("Back to ureter");
      await p.locator("canvas[data-tissue=ureter][data-target=lining]").waitFor();
      await click("Back to kidneys");
      await p.locator('input[data-position="32"]').waitFor();
      assert.equal(await pose(), early);
      await click("Full tract");
      await p.locator("canvas[data-extent=urinary]").waitFor();
      assert.equal(await pose(), home);
      assert.equal(await menu.inputValue(), "surface~ureter-" + side + "~activity");
    }
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=kidneys&view=surface~ureter-left~activity&angle=urine-ride&pose=.425,-.055,.903,0,0,0&phase=.32&still=1",
    );
    await ready();
    const bar = p.getByLabel("Travel down ureter");
    await p.locator("canvas[data-extent=urine-ride]").waitFor();
    await p.locator('input[data-position="32"]').waitFor();
    assert.equal(await bar.inputValue(), "32");
    await bar.fill("96");
    await click("Play wave");
    await p.locator('input[data-position="100"]').waitFor();
    await p.getByRole("button", { name: "Play wave", exact: true }).waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=kidneys&view=kidney");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=kidney][data-camera]");
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera");
    const before = await pose(),
      cut = p.getByLabel("Open kidney section"),
      parts = p.getByLabel("Trace a pyramid");
    await p.getByText("Left kidney · HRA section", { exact: true }).first().waitFor({ state: "attached" });
    await p.waitForTimeout(280);
    const b = (await cv.boundingBox())!,
      x = b.x + b.width / 2 + 0.184 * b.height,
      y = b.y + 0.557 * b.height;
    const touch = async () => {
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    await touch();
    await heading("Pyramid 6");
    await parts.waitFor();
    assert.equal(await parts.locator("option").count(), 12);
    assert.equal(await pose(), before);
    const follow = (await p.getByRole("button", { name: "Follow urine", exact: true }).boundingBox())!;
    assert.ok(follow.y + follow.height <= b.y + 2);
    await parts.selectOption("pyramid-4");
    await heading("Pyramid 4");
    await cut.fill("87");
    await click("One nephron");
    await p.locator("canvas[data-tissue=nephron]").waitFor();
    await click("Back to section");
    await p.locator('canvas[data-tissue=kidney][data-target="pyramid-4"]').waitFor();
    assert.equal(await pose(), before);
    assert.equal(await cut.inputValue(), "87");
    await cut.fill("0");
    await p.waitForTimeout(320);
    await touch();
    await heading("Cortex");
    await p.goto(url + "?case=drink&dose=600&t=120&organ=kidneys&view=kidney~surface!kidney-right~pyramid-9");
    await ready();
    await cv.waitFor();
    await heading("Pyramid 9");
    assert.equal(await parts.locator("option").count(), 11);
    await click("Follow urine");
    await p.locator('canvas[data-tissue="ureter"]').waitFor();
    await p
      .getByText("Right ureter · enlarged segment", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    await click("Back to kidney");
    await heading("Pyramid 9");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=120&organ=kidneys&view=nephron~kidney~filter");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await p.locator('canvas[data-tissue="nephron"][data-target="filter"]').waitFor();
    const pose = () => cv.getAttribute("data-camera");
    await cv.waitFor();
    await p.waitForTimeout(390);
    const nephron = await pose();
    await click("Filter wall");
    const clock = p.getByLabel("Scrub filtration"),
      cut = p.getByLabel("Open filter vessel");
    await clock.fill("46");
    await cut.fill("0");
    await p.waitForTimeout(260);
    const closed = await cv.screenshot();
    await cut.fill("88");
    await p.waitForTimeout(330);
    assert.ok(!closed.equals(await cv.screenshot()));
    const wide = await pose();
    await click("At the slit");
    await p.locator("canvas[data-extent=renal-slit]").waitFor();
    await p.waitForTimeout(390);
    const near = await pose();
    assert.notEqual(near, wide);
    const normal = await cv.screenshot();
    await clock.fill("74");
    await p.waitForTimeout(220);
    assert.ok(!normal.equals(await cv.screenshot()));
    await clock.fill("46");
    await p.waitForTimeout(240);
    await cv.click();
    await heading("Filtrate");
    assert.equal(await pose(), near);
    await click("Filtrate");
    await click("Less filtration");
    await ready();
    await p.getByRole("button", { name: "Restore filtration", exact: true }).waitFor();
    await p.waitForTimeout(240);
    assert.equal(await clock.inputValue(), "46");
    assert.equal(await pose(), near);
    const hint = p.locator(".renalRate");
    assert.match(await hint.innerText(), /84\.9 filtered/);
    assert.match(await hint.innerText(), /from 120\.5/);
    assert.ok(!normal.equals(await cv.screenshot()));
    const note = (await hint.locator(".renalHint").boundingBox())!;
    const restore = (await hint.locator("button").boundingBox())!;
    assert.ok(restore.y + restore.height <= note.y + 1);
    await click("Restore filtration");
    await ready();
    await p.getByRole("button", { name: "Less filtration", exact: true }).waitFor();
    await click("Whole vessel");
    await cut.waitFor();
    assert.equal(await cut.inputValue(), "88");
    await p.waitForTimeout(360);
    assert.equal(await pose(), wide);
    await click("Back to nephron");
    await p.locator("canvas[data-tissue=nephron][data-target=filter]").waitFor();
    await p.waitForTimeout(320);
    assert.equal(await pose(), nephron);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=kidneys&view=filter-wall~nephron!kidney!filter&angle=renal-slit&pose=.043,.066,.997,0,0,0&phase=.46&still=1",
    );
    await p.locator('canvas[data-extent="renal-slit"]').waitFor();
    assert.equal(await clock.inputValue(), "46");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys&view=nephron~kidney");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=nephron][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(350);
    const pose = () => cv.getAttribute("data-camera");
    const home = await pose(),
      cut = p.getByLabel("Open nephron");
    await cut.fill("0");
    await p.waitForTimeout(270);
    const closed = await cv.screenshot();
    await cut.fill("100");
    await p.waitForTimeout(310);
    assert.ok(!closed.equals(await cv.screenshot()));
    const d = (await cv.boundingBox())!,
      r = Math.min(d.height / 139, d.width / 221);
    for (const [x, key] of [
      [-14, "descending"],
      [9, "ascending"],
    ] as const) {
      const spot: [number, number] = [d.x + d.width / 2 + x * r, d.y + d.height / 2 + 29 * r];
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...spot);
      else await p.mouse.click(...spot);
      await p.locator('canvas[data-target="' + key + '"]').waitFor();
      assert.equal(await pose(), home);
    }
    await p.getByLabel("Tubule segment").selectOption("distal");
    await heading("Distal tubule");
    await cut.fill("88");
    await click("Calcium");
    await p.locator('canvas[data-tissue="distal"]').waitFor();
    await click("Back to nephron");
    await cv.waitFor();
    await heading("Distal tubule");
    assert.equal(await cut.inputValue(), "88");
    await click("ADH");
    await p.locator('canvas[data-target="gate"]').waitFor();
    await click("Open collecting duct");
    await p.locator('canvas[data-tissue="collecting"]').waitFor();
    await click("Back to nephron");
    await cv.waitFor();
    await heading("ADH");
    await p.waitForTimeout(320);
    assert.equal(await pose(), home);
    assert.equal(await cut.inputValue(), "88");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48");
    await ready();
    const cv = p.locator('canvas[data-nutrient="Water"][data-camera]');
    await cv.waitFor();
    await p.waitForTimeout(500);
    const pos = () => cv.getAttribute("data-camera"),
      home = await pos();
    const gut = p.getByRole("button", { name: "Gut veins", exact: true });
    assert.match(await gut.innerText(), /13\.4 mL\/min/);
    await gut.click();
    await heading("Gut veins");
    await p.locator('canvas[data-absorption="selected"]').waitFor();
    await click("Ileum");
    await heading("Ileum");
    await p.locator('canvas[data-territory="ileum"]').waitFor();
    assert.equal(await pos(), home);
    await click("See uptake");
    await heading("Water into blood");
    const phase = p.getByLabel("Scrub absorption");
    await phase.fill("88");
    await click("See gut veins");
    await heading("Ileum");
    assert.equal(await pos(), home);
    await click("Back to uptake");
    await phase.waitFor();
    assert.equal(await phase.inputValue(), "88");
    await click("Back to branches");
    await heading("Ileum");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Jejunum");
    await heading("Jejunum");
    await click("Enter one villus");
    await heading("One villus");
    await click("Back to branches");
    await heading("Jejunum");
    assert.equal(await pos(), home);
    await p.goto(url + "?case=drink&dose=600&t=0");
    await ready();
    await gut.click();
    await heading("Gut veins");
    assert.match(await gut.innerText(), /0\.0 mL\/min/);
    assert.equal(await p.getByRole("button", { name: "See uptake", exact: true }).count(), 0);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon-path~large&later=720");
    await ready();
    const cv = p.locator('canvas[data-tissue="colon-path"][data-camera]');
    await cv.waitFor();
    await p.waitForTimeout(480);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose();
    const open = p.getByLabel("Open the large intestine");
    const time = p.getByLabel("Time after meal");
    const b = (await cv.boundingBox())!,
      r = Math.min(b.height / 358, b.width / 369);
    const pt: [number, number] = [b.x + b.width / 2 - 102 * r, b.y + b.height / 2 - 31 * r];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...pt);
    else await p.mouse.click(...pt);
    await heading("Ascending colon");
    assert.equal(home, await pose());
    assert.equal(await time.inputValue(), "720");
    await click("Transverse");
    await heading("Transverse colon");
    await open.fill("78");
    await p.waitForTimeout(180);
    await click("Open sample");
    await p.locator('canvas[data-tissue="colon"]').waitFor();
    await click("Fibre");
    await click("Microbes");
    await p.locator('canvas[data-tissue="flora"]').waitFor();
    await click("Butyrate");
    await click("Colon");
    await p.locator("canvas[data-tissue=colon][data-target=fibre]").waitFor();
    await click("Whole colon");
    await heading("Transverse colon");
    await cv.waitFor();
    await p.waitForTimeout(400);
    assert.equal(await time.inputValue(), "720");
    assert.equal(await pose(), home);
    assert.equal(await open.inputValue(), "78");
    await click("Transverse");
    await heading("Through the colon");
    await time.fill("1560");
    const choices = p.getByRole("group", { name: "Time in colon", exact: true });
    await choices.getByRole("button", { name: "8 hours" }).click();
    await p.locator(".intro p").filter({ hasText: "61.7 mL" }).waitFor();
    await choices.getByRole("button", { name: "20 hours" }).click();
    await p.locator(".intro p").filter({ hasText: "16.3 mL" }).waitFor();
    await click("Intestine");
    await heading("Large intestine");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=alveoli&narrow=40&cut=100&phase=.45&still=1&angle=air-pockets&pose=-.198,.147,.969,0,0,0",
    );
    await ready();
    const cv = p.locator('canvas[data-tissue="alveoli"][data-camera]');
    await cv.waitFor();
    await p.waitForTimeout(480);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose();
    const b = (await cv.boundingBox())!;
    const point: [number, number] = [b.x + b.width * 0.5, b.y + b.height * 0.53];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...point);
    else await p.mouse.click(...point);
    await heading("Air pocket ");
    const picker = p.getByLabel("Inspect air pocket");
    assert.match(await picker.inputValue(), /^pocket-\d+$/);
    assert.equal(await pose(), home);
    await picker.selectOption("pocket-17");
    await heading("Air pocket 17");
    await p.getByLabel("Open alveolar duct").fill("74");
    assert.equal(await pose(), home);
    await click("At rim");
    await p.locator("canvas[data-extent=at-rim-side-17]").waitFor();
    const flow = (s: string) => p.locator('.airwayFlow[data-phase="0.45"][data-flow="' + s + '"]').waitFor();
    await flow("in");
    const narrow = p.getByLabel("Airway diameter loss");
    await p.waitForTimeout(400);
    const inlet = await cv.screenshot();
    await narrow.fill("0");
    await flow("out");
    await p.waitForTimeout(350);
    assert.ok(!inlet.equals(await cv.screenshot()));
    await narrow.fill("40");
    await flow("in");
    const close = await pose();
    assert.notEqual(home, close);
    await click("Air sac ›");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    await click("Back to duct");
    await cv.waitFor();
    await flow("in");
    await p.waitForTimeout(350);
    assert.equal(await picker.inputValue(), "pocket-17");
    assert.equal(await pose(), close);
    await click("Back out");
    await p.locator("canvas[data-extent=air-pockets]").waitFor();
    await p.waitForTimeout(400);
    assert.equal(await pose(), home);
    assert.equal(await p.getByLabel("Open alveolar duct").inputValue(), "74");
    await click("Look down");
    {
      await p.locator("canvas[data-extent=down-duct]").waitFor();
      await click("At rim");
      await p.locator("canvas[data-extent=at-rim-end-17]").waitFor();
    }
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=at-rim-end-17]").waitFor();
    assert.equal(await picker.inputValue(), "pocket-17");
    await click("Back out");
    await p.locator("canvas[data-extent=down-duct]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40&angle=section&phase=.34&still=1&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=bronchiole][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(400);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose(),
      b = (await cv.boundingBox())!;
    const point: [number, number] = [b.x + 0.8 * b.width, b.y + b.height * 0.5 - b.width * 0.12];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...point);
    else await p.mouse.click(...point);
    await heading("Upper branch");
    assert.equal(await pose(), home);
    const picker = p.getByLabel("Inspect airway branch"),
      angle = p.getByLabel("Airway viewpoint");
    assert.equal(await picker.inputValue(), "upper");
    await picker.selectOption("lower");
    await heading("Lower branch");
    assert.equal(await pose(), home);
    await angle.selectOption("bore");
    await p.locator("canvas[data-extent=bore]").waitFor();
    assert.notEqual(await pose(), home);
    await click("Duct");
    await p.locator('canvas[data-tissue="alveoli"]').waitFor();
    assert.equal(await p.getByLabel("Duct breath phase").inputValue(), "34");
    await click("Back to airway");
    await cv.waitFor();
    assert.equal(await picker.inputValue(), "lower");
    assert.equal(await angle.inputValue(), "bore");
    assert.equal(await p.getByLabel("Airway diameter loss").inputValue(), "40");
    await picker.selectOption("");
    await heading("Inside a small airway");
    await click("Air sacs");
    await picker.waitFor();
    assert.equal(await picker.inputValue(), "sacs");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=air-sac~activity&pose=0,0,1,0,0,0&angle=gas-wall&cut=100&phase=0.5&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=air-sac][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(380);
    const pose = () => cv.getAttribute("data-camera"),
      home = await pose(),
      b = (await cv.boundingBox())!;
    const point: [number, number] = [b.x + 0.5 * b.width, b.y + 0.57 * b.height];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...point);
    else await p.mouse.click(...point);
    await heading("Red cell 1");
    const select = p.getByLabel("Inspect red cell"),
      bar = p.locator(".cellLoad"),
      step = p.getByLabel("Red cell passage");
    assert.equal(await select.inputValue(), "red-1");
    assert.equal(await pose(), home);
    await select.selectOption("red-11");
    await heading("Red cell 11");
    assert.equal(await pose(), home);
    await select.selectOption("red-1");
    await heading("Red cell 1");
    await click("Follow");
    await step.waitFor();
    await p.waitForTimeout(480);
    const amount = async () => Number(await bar.getAttribute("data-content"));
    const midpoint = await amount(),
      middle = await pose();
    assert.notEqual(middle, home);
    await step.fill("0");
    await p.waitForTimeout(250);
    const input = await amount(),
      start = await pose();
    assert.ok(input > 0 && input < midpoint);
    assert.notEqual(start, middle);
    await step.fill("100");
    await p.waitForTimeout(270);
    assert.ok((await amount()) > midpoint);
    assert.notEqual(start, await pose());
    await step.fill("50");
    await p.waitForTimeout(340);
    assert.equal(await amount(), midpoint);
    assert.equal(await pose(), middle);
    await click("Hemoglobin");
    await p.locator("canvas[data-tissue=hemoglobin]").waitFor();
    await click("Back to air sac");
    await cv.waitFor();
    await step.waitFor();
    await p.waitForTimeout(490);
    assert.equal(await select.inputValue(), "red-1");
    assert.equal(await amount(), midpoint);
    assert.equal(await pose(), middle);
    await click("Step back");
    await p.locator("canvas[data-extent=gas-wall]").waitFor();
    await p.waitForTimeout(470);
    assert.equal(await pose(), home);
    await select.selectOption("cells");
    await heading("Red cells");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.68&still=1");
    await ready();
    const cv = p.locator("canvas[data-tissue=chambers][data-camera]");
    const tags = p.locator(".chamberLabels"),
      menu = p.getByLabel("Inspect a heart structure");
    await tags.waitFor();
    await p.waitForTimeout(450);
    const start = await cv.getAttribute("data-camera");
    const tag = (id: string) => tags.locator('[data-room="' + id + '"] button');
    const amounts = async () => tags.locator("strong").allTextContents();
    assert.equal(await tags.locator("button").count(), 4);
    const before = await amounts();
    for (const id of ["ra", "lv", "rv", "la"]) {
      await tag(id).click();
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), start);
      assert.equal(await menu.inputValue(), id);
      assert.equal(
        await tag(id).locator("strong").textContent(),
        await p.locator(".chamberDial output").textContent(),
      );
    }
    assert.deepEqual(await amounts(), before);
    await p.getByLabel("Scrub one heartbeat").fill("348");
    await p.locator('canvas[data-beat="0.348"]').waitFor();
    assert.notDeepEqual(await amounts(), before);
    const cut = p.getByLabel("Open the heart wall");
    await cut.fill("12");
    await tags.waitFor({ state: "hidden" });
    await cut.fill("93");
    await tags.waitFor();
    assert.equal(await menu.inputValue(), "la");
    assert.equal(await cv.getAttribute("data-camera"), start);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.68&still=1");
    await ready();
    const cv = p.locator("canvas[data-tissue=chambers][data-camera]"),
      pose = () => cv.getAttribute("data-camera");
    const menu = p.getByLabel("Inspect a heart structure"),
      dial = p.locator(".chamberDial"),
      view = p.getByLabel("Heart viewpoint");
    const cut = p.getByLabel("Open the heart wall"),
      beat = p.getByLabel("Scrub one heartbeat");
    await cut.fill("74");
    await beat.fill("314");
    await cv.waitFor();
    await p.waitForTimeout(350);
    const original = await pose();
    await p.locator(".roomMenu").getByRole("button", { name: "Enter", exact: true }).click();
    await view.waitFor();
    await p.locator('canvas[data-camera^="25.000,-47.000"]').waitFor();
    assert.equal(await view.inputValue(), "in-lv-mitral");
    assert.equal(await beat.inputValue(), "314");
    assert.equal(await cut.count(), 0);
    assert.equal(await p.locator(".chamberLabels").count(), 0);
    const fromInside = await pose(),
      box = (await cv.boundingBox())!;
    await cv.click({ position: { x: box.width * 0.5, y: box.height * 0.45 } });
    await p.locator('canvas[data-target="FJ2420"]').waitFor();
    assert.equal(await menu.inputValue(), "FJ2420");
    await heading("Anterior mitral leaflet");
    assert.equal(await pose(), fromInside);
    await menu.selectOption("mitral");
    await p.locator('canvas[data-target="mitral"]').waitFor();
    assert.equal(await menu.inputValue(), "mitral");
    assert.equal(await pose(), fromInside);
    await click("Filling");
    await p.locator('.chamberDial[data-stage="Open"]').waitFor();
    assert.equal(await pose(), fromInside);
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    const phase = await beat.inputValue();
    const seen = new Set<string>();
    for (const option of await view
      .locator("option")
      .evaluateAll((list) => list.map((v) => (v as HTMLOptionElement).value))) {
      await view.selectOption(option);
      await p.waitForTimeout(245);
      assert.equal(await beat.inputValue(), phase);
      assert.ok(await dial.locator("output").textContent());
      seen.add((await pose())!);
    }
    assert.equal(seen.size, 8);
    const last = await pose();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "in-ra-tricuspid");
    await p.keyboard.press("Escape");
    await click("Back to section");
    await cut.waitFor();
    await p.waitForTimeout(340);
    assert.equal(await cut.inputValue(), "74");
    assert.equal(await pose(), original);
    assert.equal(await beat.inputValue(), phase);
    await p.goto(link);
    await ready();
    await view.waitFor();
    await p.waitForTimeout(250);
    assert.equal(await view.inputValue(), "in-ra-tricuspid");
    assert.equal(await pose(), last);
    assert.equal(await beat.inputValue(), phase);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1",
    );
    await ready();
    const seek = p.getByLabel("Scrub stomach contraction");
    await seek.waitFor();
    await click("The outlet opens");
    await click("Past the outlet");
    const view = p.getByLabel("Magnify duodenum"),
      bar = p.getByLabel("Follow one portion"),
      clock = p.getByLabel("Experiment time"),
      cut = p.getByLabel("Open the duodenum"),
      cv = p.locator('canvas[data-tissue="bend"][data-camera]');
    await cv.waitFor();
    await cut.fill("90");
    await p.waitForTimeout(270);
    const pose = () => cv.getAttribute("data-camera");
    const full = await pose();
    assert.equal(await seek.inputValue(), "68");
    await click("Follow food");
    await p.locator('canvas[data-extent="one-portion"]').waitFor();
    await p.waitForTimeout(240);
    assert.match((await bar.getAttribute("aria-valuetext"))!, /open pylorus/);
    const first = await pose();
    assert.notEqual(first, full);
    await click("Reach the duct opening");
    await p.waitForTimeout(290);
    const nearDuct = await pose();
    assert.notEqual(first, nearDuct);
    await click("Papilla");
    await p.locator('canvas[data-target="papilla"]').waitFor();
    assert.equal(await pose(), nearDuct);
    await click("Papilla");
    await click("Link to this view");
    const copied = await p.locator(".viewUrl input").inputValue();
    await p.keyboard.press("Escape");
    await click("Reach the downstream folds");
    await p.waitForTimeout(260);
    assert.equal(await bar.inputValue(), "1000");
    assert.notEqual(await pose(), nearDuct);
    await bar.fill("915");
    await click("Play portion");
    await p.getByRole("button", { name: "Pause portion", exact: true }).waitFor();
    await p.getByRole("button", { name: "Play portion", exact: true }).waitFor();
    assert.equal(await bar.inputValue(), "1000");
    assert.equal(await clock.inputValue(), "48");
    await click("Cross the pylorus");
    await p.waitForTimeout(240);
    assert.equal(await pose(), first);
    await view.selectOption("duodenum");
    await seek.waitFor();
    await p.waitForTimeout(280);
    assert.equal(await pose(), full);
    assert.equal(await cut.inputValue(), "90");
    assert.equal(await seek.inputValue(), "68");
    await p.goto(copied);
    await ready();
    await bar.waitFor();
    await p.waitForTimeout(360);
    assert.match((await bar.getAttribute("aria-valuetext"))!, /duct opening/);
    const resumed = (await pose())!.split(",").map(Number);
    nearDuct!.split(",").forEach((n, i) => assert.ok(Math.abs(resumed[i] - Number(n)) < 0.01));
    await p.goto(
      url +
        "?case=drink&dose=600&t=24&organ=gut&view=bend~cutaway&angle=one-portion&pose=-.196,-.059,.979,0,0,0&phase=.257&still=1&cut=100",
    );
    await ready();
    await bar.waitFor();
    await click("Cross the pylorus");
    await p.waitForTimeout(185);
    assert.equal(await p.locator(".gastricCycle .wavePlay").innerText(), "Water");
    await clock.fill("0");
    await ready();
    await p.locator('canvas[data-extent="duodenum"]').waitFor();
    assert.equal(await view.locator('option[value="one-portion"]').count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway&angle=one-portion&pose=-.196,-.059,.979,0,0,0&phase=.257&still=1&cut=100",
    );
    await ready();
    const bar = p.getByLabel("Follow one portion"),
      cut = p.getByLabel("Open the duodenum"),
      cv = p.locator('canvas[data-tissue="bend"][data-camera]');
    const angle = () => cv.getAttribute("data-camera");
    await bar.waitFor();
    await cut.fill("78");
    await click("Reach the duct opening");
    await p.waitForTimeout(390);
    const section = await angle(),
      place = await bar.inputValue();
    await click("Step inside");
    await p.locator('canvas[data-extent="in-bend"]').waitFor();
    await p.waitForTimeout(240);
    assert.equal(await cut.count(), 0);
    assert.equal(await bar.inputValue(), place);
    const first = await angle();
    const box = (await cv.boundingBox())!;
    await cv.click({ position: { x: box.width * 0.5, y: box.height * 0.84 } });
    await p.locator('canvas[data-target="portion"]').waitFor();
    assert.equal(await angle(), first);
    await click("Papilla");
    await p.locator('canvas[data-target="papilla"]').waitFor();
    assert.equal(await angle(), first);
    await p.waitForTimeout(360);
    const drag = (await cv.boundingBox())!;
    const x = drag.x + drag.width * 0.52,
      y = drag.y + drag.height * 0.55;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 38, y - 8, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(600);
    const rotated = await angle();
    assert.notEqual(rotated, first);
    assert.equal(await cv.getAttribute("data-target"), "papilla");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.keyboard.press("Escape");
    await click("Show section");
    await cut.waitFor();
    await p.waitForTimeout(290);
    assert.equal(await bar.inputValue(), place);
    assert.equal(await cut.inputValue(), "78");
    assert.equal(await angle(), section);
    await p.goto(link);
    await ready();
    await bar.waitFor();
    await p.waitForTimeout(480);
    assert.equal(await bar.inputValue(), place);
    assert.equal(await cv.getAttribute("data-target"), "papilla");
    assert.equal(await angle(), rotated);
    await click("Cross the pylorus");
    await p.waitForTimeout(290);
    assert.match((await bar.getAttribute("aria-valuetext"))!, /open pylorus/);
    await click("Show section");
    await cut.waitFor();
    assert.equal(await cut.inputValue(), "78");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100",
    );
    await ready();
    const bend = p.locator('canvas[data-tissue="bend"][data-extent="in-bend"]');
    const angle = () => bend.getAttribute("data-camera");
    const bar = p.getByLabel("Follow one portion"),
      phase = p.getByLabel("Scrub contact");
    await bend.waitFor();
    await p.waitForTimeout(380);
    const pose = await angle(),
      box = (await bend.boundingBox())!;
    await bend.click({ position: { x: box.width * 0.25, y: box.height * 0.28 } });
    await heading("Selected villus");
    await p.waitForTimeout(250);
    const key = await bend.getAttribute("data-target");
    assert.match(key!, /^leaf-\d+$/);
    assert.equal(await angle(), pose);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Follow uptake");
    await heading("Glucose at the lining");
    await phase.fill("44");
    await p.locator('canvas[data-extent=gut-contact-bend][data-target="' + key + '"]').waitFor();
    await click("Travel with it");
    await p.getByLabel("Follow at the lining").selectOption("fat");
    await heading("Food fat at the lining");
    await phase.fill("93");
    await click("Back to selected villus");
    await click("Back to folds");
    await bend.waitFor();
    await p.waitForTimeout(390);
    assert.equal(await bend.getAttribute("data-target"), key);
    assert.equal(await angle(), pose);
    assert.equal(await bar.inputValue(), "1000");
    await click("Villi");
    await heading("The first bend");
    await p.goto(link);
    await ready();
    await heading("Selected villus");
    await bend.waitFor();
    assert.equal(await bend.getAttribute("data-target"), key);
    assert.equal(await angle(), pose);
    await click("Open selected tip");
    await p.getByLabel("Open selected villus").waitFor();
    await click("Back to folds");
    await bend.waitFor();
    await click("Reach the duct opening");
    await heading("The first bend");
    await p.goto(
      url +
        "?case=drink&dose=600&t=24&organ=gut&view=bend~cutaway&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100",
    );
    await ready();
    await bend.waitFor();
    await p.waitForTimeout(390);
    await click("Villi");
    await heading("Selected villus");
    await click("Follow uptake");
    await heading("Water at the lining");
    await phase.fill("56");
    await click("Back to selected villus");
    await click("Back to folds");
    await click("Show section");
    await p.getByLabel("Open the duodenum").waitFor();
    await heading("The first bend");
    assert.equal(await p.getByRole("button", { name: "Villi", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow&swallow=239&pose=-.8077151,0,.589573,0,0,0&angle=entrance&cut=86&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=swallow][data-extent=entrance]");
    const cut = p.getByLabel("Open the esophagus"),
      time = p.getByLabel("Swallow time");
    await cv.waitFor();
    await p.waitForTimeout(330);
    const angle = () => cv.getAttribute("data-camera"),
      start = await angle();
    assert.equal(await time.inputValue(), "239");
    await cut.fill("0");
    await p.waitForTimeout(230);
    const closed = await cv.screenshot();
    await cut.fill("100");
    await p.waitForTimeout(260);
    assert.ok(!closed.equals(await cv.screenshot()));
    const box = (await cv.boundingBox())!;
    // The mouthful turns around the lesser curvature. Pick its centre,
    // then the exposed lining below it without changing the section.
    await cv.click({ position: { x: box.width * 0.535, y: box.height * 0.575 } });
    await p.locator('canvas[data-target="bolus"]').waitFor();
    await cv.click({ position: { x: box.width * 0.58, y: box.height * 0.66 } });
    await p.locator('canvas[data-target="folds"]').waitFor();
    assert.equal(await angle(), start);
    await click("Bite");
    await p.locator('canvas[data-target="bolus"]').waitFor();
    await click("Jump to entry");
    const compare = p.getByRole("button", { name: "Try late opening", exact: true });
    if (await compare.isVisible()) await compare.click();
    else await click("Late opening");
    await p.locator(".swallowPlayer .readout b").filter({ hasText: "Held above entry" }).waitFor();
    assert.equal(await angle(), start);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await cv.waitFor();
    assert.equal(await cut.inputValue(), "100");
    assert.equal(await time.inputValue(), "249");
    await p.locator(".swallowPlayer .readout b").filter({ hasText: "Held above entry" }).waitFor();
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow&swallow=248&pose=-.8077151,0,.589573,0,0,0&angle=entrance&cut=86&still=1",
    );
    await ready();
    await cv.waitFor();
    await click("Jump to arrival");
    await click("Sip");
    await p.locator('canvas[data-target="bolus"]').waitFor();
    assert.equal(await time.inputValue(), "330");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=swallow&swallow=42&pose=.5793,.1303,.8047,0,0,0&angle=throat&cut=92&still=1",
    );
    await ready();
    const cv = p.locator('canvas[data-tissue="swallow"][data-camera]'),
      clock = p.getByLabel("Swallow time"),
      cut = p.getByLabel("Open the esophagus");
    const pose = () => cv.getAttribute("data-camera");
    const tap = async (x: number, y: number) => {
      const box = (await cv.boundingBox())!;
      await cv.click({ position: { x: box.width * x, y: box.height * y } });
    };
    await cv.waitFor();
    await p.waitForTimeout(400);
    const start = await pose(),
      box = (await cv.boundingBox())!,
      controls = (await p.locator(".swallowZoom").boundingBox())!;
    assert.ok(box.y >= controls.y + controls.height - 1);
    await tap(0.432, 0.324);
    await heading("Epiglottis");
    assert.equal(await clock.inputValue(), "42");
    assert.equal(await pose(), start);
    await click("Look up from airway");
    await heading("Under the vocal folds");
    await p.locator('canvas[data-extent="under-folds"]').waitFor();
    await p.waitForTimeout(450);
    const looking = await pose(),
      closed = await cv.screenshot();
    assert.equal(await cut.count(), 0);
    await click("Before closure");
    await p.waitForTimeout(250);
    assert.equal(await clock.inputValue(), "7");
    assert.ok(!closed.equals(await cv.screenshot()));
    await tap(0.395, 0.46);
    await heading("Vocal folds");
    assert.equal(await pose(), looking);
    await click("Slow replay");
    await p.waitForFunction(
      () => Number((document.querySelector('[aria-label="Swallow time"]') as HTMLInputElement)?.value) > 27,
    );
    await p.waitForFunction(
      () => Number((document.querySelector('[aria-label="Swallow time"]') as HTMLInputElement)?.value) === 84,
    );
    assert.equal(await pose(), looking);
    assert.equal(await cv.getAttribute("data-target"), "cords");
    await click("During closure");
    await p.waitForTimeout(180);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Side view");
    await cut.waitFor();
    await p.waitForTimeout(380);
    assert.equal(await clock.inputValue(), "42");
    assert.equal(await cut.inputValue(), "92");
    assert.equal(await pose(), start);
    await p.goto(link);
    await ready();
    await cv.waitFor();
    await heading("Vocal folds");
    assert.equal(await clock.inputValue(), "42");
    assert.equal(await pose(), looking);
    await click("Side view");
    await click("Upper gate");
    await p.locator('canvas[data-target="upper"]').waitFor();
    await click("Inlet view");
    await p.locator('canvas[data-extent="entrance"][data-target=""]').waitFor();
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=60&compare=sensitivity&t=63");
    await ready();
    const locate = async (word: string) => {
      await click("Explore");
      const input = p.getByLabel("Search activities");
      await click("This experiment");
      await input.fill(word);
      await input.press("Enter");
    };
    const same = () => {
      const query = new URL(p.url()).searchParams;
      for (const [k, v] of new URLSearchParams("case=meal&food=mixed&dose=60&compare=sensitivity&t=63"))
        assert.equal(query.get(k), v, k);
    };
    await click("Explore");
    const hero = p.locator(".sceneShelf .sceneStill");
    assert.deepEqual(
      (await hero.evaluateAll((ns) => ns.map((n) => n.getAttribute("data-scene")))).slice(0, 5),
      ["cutaway", "heart-chambers", "stomach-swallow", "air-sac", "gut-bend"],
    );
    await click("Close explorer");
    await locate("vocal cords");
    await p.locator('canvas[data-extent="throat"]').waitFor();
    await heading("Two passages");
    assert.equal(await p.getByLabel("Swallow time").inputValue(), "42");
    same();
    await click("Look up from airway");
    await heading("Under the vocal folds");
    await locate("mitral");
    await p.locator('canvas[data-tissue="chambers"][data-camera^="25.000,-47.000"]').waitFor();
    assert.equal(await p.getByLabel("Heart viewpoint").inputValue(), "in-lv-mitral");
    same();
    await locate("ride food");
    await p.locator('canvas[data-extent="in-bend"]').waitFor();
    await p.getByLabel("Follow one portion").waitFor();
    same();
    await p.goto(url + "?case=run&dose=50&t=36");
    await ready();
    await locate("pylorus");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    assert.equal(await p.getByLabel("Follow one portion").count(), 0);
    assert.equal(new URL(p.url()).searchParams.get("t"), "36");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.28&still=1&angle=in-lv-aortic&cut=93&pose=0.514718,-0.854339,0.071900,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      beat = p.getByLabel("Scrub one heartbeat");
    await p.getByLabel("Heart viewpoint").waitFor();
    const angle = () => cv.getAttribute("data-camera");
    await cv.waitFor();
    await p.waitForTimeout(400);
    const start = await angle(),
      phase = await beat.inputValue();
    await click("Follow blood into the aorta");
    await heading("Between beats");
    const cut = p.getByLabel("Open the aorta"),
      parts = p.getByLabel("Inspect the aorta"),
      rates = p.locator(".flowRates b");
    await cut.waitFor();
    await p.locator("canvas[data-extent=aortic-arch]").waitFor();
    assert.equal(await beat.inputValue(), phase);
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Stretching"]').waitFor();
    assert.ok(+(await rates.first().innerText()) > +(await rates.last().innerText()));
    await cut.fill("74");
    const arch = await angle();
    await parts.selectOption("carotid");
    await heading("Left common carotid");
    assert.equal(await angle(), arch);
    await parts.selectOption("");
    await click("Recoil");
    await p.locator('.chamberDial[data-stage="Recoiling"]').waitFor();
    assert.equal(await rates.first().innerText(), "0");
    assert.ok(+(await rates.last().innerText()) > 0);
    const n = await beat.inputValue();
    await click("At valve");
    await p.locator('canvas[data-extent="aortic-root"]').waitFor();
    await p.waitForTimeout(490);
    assert.equal(await beat.inputValue(), n);
    assert.equal(await cut.count(), 0);
    const box = (await cv.boundingBox())!,
      root = await angle();
    await cv.click({ position: { x: box.width * 0.52, y: box.height * 0.4 } });
    await heading("Aortic valve");
    assert.equal(await angle(), root);
    assert.equal(await beat.inputValue(), n);
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "aortic-root");
    await p.keyboard.press("Escape");
    await click("Full arch");
    await p.locator('canvas[data-extent="aortic-arch"]').waitFor();
    await cut.waitFor();
    assert.equal(await angle(), arch);
    assert.equal(await cut.inputValue(), "74");
    await click("Back to chambers");
    await p.locator('canvas[data-extent="in-lv-aortic"]').waitFor();
    await p.getByLabel("Heart viewpoint").waitFor();
    assert.equal(await beat.inputValue(), n);
    assert.equal(await angle(), start);
    await p.goto(link);
    await ready();
    await heading("Aortic valve");
    await cv.waitFor();
    await p.waitForTimeout(280);
    assert.equal(await beat.inputValue(), n);
    assert.equal(await angle(), root);
    await click("Ejection");
    assert.equal(new URL(p.url()).searchParams.get("t"), "48");
    for (const r of await p.locator(".flowRates span").all()) {
      const box = (await r.boundingBox())!;
      assert.ok(box.y >= 0 && box.x >= 0 && box.y + box.height < (await beat.boundingBox())!.y);
    }
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&organ=heart&view=surface~aortic&beat=.59&still=1");
    await ready();
    await click("Open arch");
    await heading("Between beats");
    await beat.waitFor();
    await p.locator('canvas[data-beat="0.59"]').waitFor();
    await click("Back to heart");
    await heading("Aorta and branches");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=aorta~chambers&beat=.24&still=1");
    await ready();
    await heading("Between beats");
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      beat = p.getByLabel("Scrub one heartbeat");
    const path = p.getByLabel("Move along the aorta"),
      angle = () => cv.getAttribute("data-camera");
    await p.locator('canvas[data-extent="aortic-arch"]').waitFor();
    await p.waitForTimeout(360);
    const outside = await angle(),
      phase = await beat.inputValue();
    await click("Enter");
    await p.locator('canvas[data-arch-position="0.448"]').waitFor();
    const marks = p.locator(".archMarks button:visible");
    await marks.first().waitFor();
    assert.deepEqual(await marks.allTextContents(), ["Trunk", "Carotid", "Subclavian"]);
    const camera = await angle();
    assert.notEqual(camera, outside);
    const mark = p.locator('[data-port="carotid"] circle'),
      box = (await mark.boundingBox())!;
    await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await heading("Left common carotid");
    assert.equal(await angle(), camera);
    assert.equal(await beat.inputValue(), phase);
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "in-aorta");
    assert.equal(new URL(link).searchParams.get("phase"), "0.448");
    await p.keyboard.press("Escape");
    await path.fill("800");
    await heading("Between beats");
    await p.locator('canvas[data-arch-position="0.8"]').waitFor();
    await marks.first().waitFor({ state: "hidden" });
    assert.equal(await beat.inputValue(), phase);
    await click("At valve");
    await p.locator('canvas[data-extent="aortic-root"]').waitFor();
    await click("Look ahead");
    await p.locator('canvas[data-arch-position="0"]').waitFor();
    await click("Branches");
    await click("Subclavian");
    await heading("Left subclavian");
    await click("Recoil");
    await p.locator('.chamberDial[data-stage="Recoiling"]').waitFor();
    const later = await beat.inputValue();
    assert.notEqual(later, phase);
    assert.equal(await path.inputValue(), "448");
    await click("Back to arch");
    await p.locator('canvas[data-extent="aortic-arch"]').waitFor();
    assert.equal(await beat.inputValue(), later);
    assert.equal(await angle(), outside);
    await p.goto(link);
    await ready();
    await heading("Left common carotid");
    await p.locator('canvas[data-arch-position="0.448"]').waitFor();
    assert.equal(await beat.inputValue(), phase);
    assert.equal(await angle(), camera);
    await click("Trunk");
    await heading("Brachiocephalic trunk");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=aorta~chambers&beat=.24&still=1&pose=0,0,1,0,0,0&angle=in-aorta&phase=.448&cut=100",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      beat = p.getByLabel("Scrub one heartbeat");
    await p.locator('canvas[data-arch-position="0.448"]').waitFor();
    await p.locator('.chamberDial[data-phase="0.24"]').waitFor();
    const camera = () => cv.getAttribute("data-camera"),
      before = await camera(),
      phase = await beat.inputValue();
    await click("Carotid");
    await click("Trace");
    await heading("Left common carotid");
    await p.locator('canvas[data-extent="head-supply"]').waitFor();
    const pose = await camera(),
      reveal = p.getByLabel("Reveal arteries");
    assert.notEqual(pose, before);
    assert.equal(await beat.inputValue(), phase);
    await p.getByRole("button", { name: "Right arm", exact: true }).waitFor();
    const dim = async () =>
      p
        .locator(".headMarks [data-dim=true]")
        .evaluateAll((tags) => tags.map((t) => t.getAttribute("data-destination")));
    assert.deepEqual(await dim(), ["rightArm", "leftArm"]);
    await click("Trunk");
    await heading("Brachiocephalic trunk");
    assert.deepEqual(await dim(), ["leftArm"]);
    assert.equal(await camera(), pose);
    await click("Subclavian");
    await heading("Left subclavian");
    assert.deepEqual(await dim(), ["rightArm"]);
    assert.equal(await camera(), pose);
    await click("Right arm");
    await heading("Right arm supply");
    await click("Origin");
    await heading("Brachiocephalic trunk");
    await click("Left arm");
    await heading("Left arm supply");
    await click("Origin");
    await heading("Left subclavian");
    await click("Carotid");
    await heading("Left common carotid");
    await reveal.fill("89");
    await beat.fill("647");
    await p.locator('canvas[data-beat="0.647"]').waitFor();
    await click("Brain");
    await heading("Left internal carotid artery");
    await click("Capillary");
    await p.locator(".headMarks").waitFor({ state: "detached" });
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    await click("Back to brain");
    await heading("Left internal carotid artery");
    await click("Back to arch routes");
    await heading("Left common carotid");
    await p.locator('canvas[data-extent="head-supply"]').waitFor();
    await p.locator('.chamberDial[data-phase="0.647"]').waitFor();
    assert.equal(await camera(), pose);
    assert.equal(await beat.inputValue(), "647");
    assert.equal(await reveal.inputValue(), "89");
    await click("Back to aorta");
    await p.locator('canvas[data-arch-position="0.448"]').waitFor();
    assert.equal(await camera(), before);
    assert.equal(await beat.inputValue(), "647");
    await heading("Left common carotid");
    await click("Subclavian");
    await click("Trace");
    await heading("Left subclavian");
    await click("Brain");
    await heading("Left vertebral artery");
    await click("Back to arch routes");
    await heading("Left subclavian");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=activity~pulmonary&still=1&beat=.25");
    await ready();
    await heading("Pulmonary arteries");
    await click("To lungs");
    await heading("Through the lungs");
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      beat = p.getByLabel("Scrub one heartbeat"),
      rates = p.locator(".lungRates b");
    const camera = () => cv.getAttribute("data-camera");
    await p.locator('.chamberDial[data-phase="0.25"]').waitFor();
    await p.locator('canvas[data-extent="lung-arteries"]').waitFor();
    const front = await camera();
    await click("Eject");
    await p.locator('.chamberDial[data-stage="Ejecting"]').waitFor();
    assert.ok(+(await rates.first().innerText()) > +(await rates.nth(1).innerText()));
    await click("Right artery");
    await heading("Right pulmonary artery");
    assert.equal(await camera(), front);
    await click("Left artery");
    await heading("Left pulmonary artery");
    await click("Relax");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    assert.equal(await rates.first().innerText(), "0");
    assert.ok(+(await rates.nth(1).innerText()) > 0 && +(await rates.last().innerText()) > 0);
    const t = await beat.inputValue();
    await click("Air sac");
    await heading("Inside an air sac");
    await p.getByLabel("Open air sac wall").fill("81");
    await click("Back to circulation");
    await heading("Left pulmonary artery");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    assert.equal(await camera(), front);
    assert.equal(await beat.inputValue(), t);
    await click("From behind");
    await p.locator('canvas[data-extent="lung-veins"]').waitFor();
    await heading("Through the lungs");
    const back = await camera();
    assert.notEqual(back, front);
    for (const [key, part] of [
      ["Left lower", "Left inferior"],
      ["Right lower", "Right inferior"],
      ["Right upper", "Right superior"],
      ["Left upper", "Left superior"],
    ]) {
      await click(key);
      await heading(part + " pulmonary vein");
      assert.equal(await camera(), back);
      assert.equal(await beat.inputValue(), t);
    }
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "lung-veins");
    await p.keyboard.press("Escape");
    await click("To heart");
    await p.locator('canvas[data-extent="in-la-mitral"]').waitFor();
    await heading("Left atrium");
    assert.equal(await beat.inputValue(), t);
    await p.goto(link);
    await ready();
    await heading("Left superior pulmonary vein");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    assert.equal(await camera(), back);
    assert.equal(await beat.inputValue(), t);
    await click("Front view");
    await p.locator('canvas[data-extent="lung-arteries"]').waitFor();
    await click("Ventricle");
    await heading("Right ventricle");
    await click("Enter");
    await p.locator('canvas[data-extent="in-rv-pulmonary"]').waitFor();
    await click("Follow the pulmonary circulation");
    await heading("Through the lungs");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    assert.equal(await beat.inputValue(), t);
    await click("Back to chambers");
    await p.locator('canvas[data-extent="in-rv-pulmonary"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=lung-loop~chambers&beat=.71&still=1&pose=-.1373,.1373,-.981,0,0,0&angle=lung-veins&cut=100",
    );
    await ready();
    await heading("Through the lungs");
    const dial = p.locator(".chamberDial[data-stage]"),
      cv = p.locator(".bodyScene canvas");
    const beat = p.getByLabel("Scrub one heartbeat");
    const travel = p.getByLabel("Move toward a vein");
    const camera = () => cv.getAttribute("data-camera");
    await dial.waitFor();
    await click("Right upper");
    await heading("Right superior pulmonary vein");
    const outside = await camera(),
      t = await beat.inputValue();
    await click("Inlets");
    await p.locator('canvas[data-extent=la-right][data-vein-position="0.5"]').waitFor();
    await p.locator(".atriumRates").waitFor();
    assert.equal(await beat.inputValue(), t);
    assert.equal(await p.getByLabel("Inspect the atrium").inputValue(), "rightUpper");
    await click("Left pair");
    await heading("Inside the left atrium");
    await p.locator("canvas[data-extent=la-left]").waitFor();
    const left = await camera();
    await beat.fill("240");
    await p.locator('.chamberDial[data-stage=Filling][data-phase="0.24"]').waitFor();
    assert.ok(+(await p.locator(".atriumRates b").first().innerText()) > 0);
    assert.equal(await p.locator(".atriumRates b").last().innerText(), "0");
    const position = await travel.boundingBox(),
      clock = await beat.boundingBox();
    assert.ok(position && clock && position.y > clock.y + clock.height);
    const point = await p.locator(".headMarks [data-destination=leftLower] circle").boundingBox();
    assert.ok(point);
    await p.mouse.click(point.x + point.width / 2, point.y + point.height / 2);
    await heading("Left inferior pulmonary vein");
    assert.equal(await camera(), left);
    await click("Left upper");
    await heading("Left superior pulmonary vein");
    assert.equal(await camera(), left);
    await travel.fill("128");
    await p.locator('canvas[data-vein-position="0.128"]').waitFor();
    assert.equal(await beat.inputValue(), "240");
    await beat.fill("710");
    await p.locator('.chamberDial[data-stage=Emptying][data-phase="0.71"]').waitFor();
    const rates = await p.locator(".atriumRates b").allInnerTexts();
    assert.ok(+rates[1] > +rates[0]);
    assert.equal(await travel.inputValue(), "128");
    await click("Mitral");
    await p.locator('canvas[data-extent="in-la-mitral"]').waitFor();
    await heading("Left atrium");
    assert.equal(await beat.inputValue(), "710");
    await click("Back to inlets");
    await heading("Left superior pulmonary vein");
    assert.equal(await travel.inputValue(), "128");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.keyboard.press("Escape");
    await click("Back to pulmonary veins");
    await heading("Right superior pulmonary vein");
    await p.locator('canvas[data-extent="lung-veins"]').waitFor();
    assert.equal(await camera(), outside);
    await p.goto(link);
    await ready();
    await heading("Left superior pulmonary vein");
    await p.locator('canvas[data-extent=la-left][data-vein-position="0.128"]').waitFor();
    await dial.waitFor();
    assert.equal(await beat.inputValue(), "710");
    assert.equal(await camera(), left);
    await click("Center");
    await click("Right pair");
    await click("Right lower");
    await heading("Right inferior pulmonary vein");
    assert.equal(await travel.inputValue(), "500");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=lung-loop~chambers&beat=.22&still=1");
    await ready();
    await heading("Through the lungs");
    const cv = p.locator(".bodyScene canvas"),
      beat = p.getByLabel("Scrub one heartbeat");
    await p.locator(".chamberDial[data-stage]").waitFor();
    await p.getByLabel("Inspect pulmonary circulation").selectOption("trunk");
    await heading("Pulmonary trunk");
    await click("At split");
    const eye = () => cv.getAttribute("data-camera");
    const pose = (side: string, u: string) =>
      p.locator('canvas[data-extent="' + side + '"][data-trunk-position="' + u + '"]').waitFor();
    await pose("lung-split", "0.5");
    const split = await eye();
    await click("Right artery");
    await heading("Right pulmonary artery");
    assert.equal(await eye(), split);
    await click("Left artery");
    await heading("Left pulmonary artery");
    assert.equal(await eye(), split);
    await p.getByLabel("Move along a lung artery").fill("891");
    await pose("lung-split", "0.891");
    await click("Air sac");
    await heading("Inside an air sac");
    await click("Back to the split");
    await heading("Left pulmonary artery");
    await pose("lung-split", "0.891");
    await click("Face valve");
    await pose("pulmonary-root", "0.5");
    await click("Relax");
    await p.locator(".chamberDial[data-stage=Closed]").waitFor();
    const eyeAtValve = await eye(),
      rates = p.locator(".lungRates b");
    assert.equal(await rates.first().innerText(), "0");
    assert.ok(+(await rates.last().innerText()) > 0);
    for (const label of ["Right anterior", "Left anterior", "Posterior"]) {
      await click(label);
      await heading(label + " cusp");
      assert.equal(await eye(), eyeAtValve);
    }
    const tag = p.locator("[data-destination=FJ2427] circle"),
      rest = await tag.getAttribute("cy");
    await click("Eject");
    await p.locator(".chamberDial[data-stage=Ejecting]").waitFor();
    assert.notEqual(await tag.getAttribute("cy"), rest);
    const t = await beat.inputValue();
    await p.getByLabel("Approach the pulmonary valve").fill("733");
    await pose("pulmonary-root", "0.733");
    await click("Ventricle");
    await p.locator('canvas[data-extent=in-rv-pulmonary][data-target="FJ2427"]').waitFor();
    await heading("Posterior pulmonary cusp");
    assert.equal(await beat.inputValue(), t);
    await click("Back to pulmonary outlet");
    await heading("Posterior cusp");
    await pose("pulmonary-root", "0.733");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.keyboard.press("Escape");
    await click("Back to lung vessels");
    await heading("Pulmonary trunk");
    await p.locator("canvas[data-extent=lung-arteries]").waitFor();
    await p.goto(link);
    await ready();
    await pose("pulmonary-root", "0.733");
    await heading("Posterior cusp");
    await p.locator(".chamberDial[data-stage=Ejecting]").waitFor();
    assert.equal(await beat.inputValue(), t);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin");
    await ready();
    const values = () => p.locator(".signalRow strong").allTextContents();
    const bars = () => p.locator(".comparison .bar .ends").allTextContents();
    const time = p.getByLabel("Experiment time");
    assert.deepEqual(await values(), ["2.90×", "2.90×", "3.71×", "2.35×"]);
    assert.match((await bars())[0], /Usual sensitivity.*131\.5/);
    assert.match((await bars())[1], /Half sensitivity.*157\.2/);
    assert.match(await p.locator(".comparison p").innerText(), /1\.28 g less/);
    assert.equal(await p.locator(".intro .entryViews").count(), 0);
    await click("Compare blood insulin");
    await click("Compare both");
    await p.locator("canvas[data-paired=true]").waitFor();
    await click("Compare muscle response");
    await p.locator("canvas[data-highlight=action]").waitFor();
    assert.equal(await time.inputValue(), "120");
    assert.match((await bars())[0], /Half sensitivity.*2\.35/);
    assert.match((await bars())[1], /Usual sensitivity.*2\.90/);
    assert.match(await p.locator(".comparison p").innerText(), /halfway.*3\.71×.*2\.35×/);
    await time.fill("0");
    assert.deepEqual(await values(), ["1.00×", "1.00×", "1.00×", "1.00×"]);
    await time.fill("120");
    await click("Usual");
    await ready();
    await click("Digestion");
    await ready();
    assert.equal(await time.inputValue(), "120");
    assert.equal(await p.locator(".signalRow").count(), 0);
    assert.match((await bars())[0], /Mixed meal/);
    assert.match((await bars())[1], /Carbs only/);
  }
  {
    // A bookmark that opens the two local samples needs neither the
    // body meshes nor the vessel graph until a body view is requested.
    const urls = new Set<string>();
    const track = (r: { url: () => string }) => {
      const path = new URL(r.url()).pathname;
      if (/\/models\/(?:body-\d+\.bin|vessel-graph\.json|lung-surfaces\.bin)/.test(path)) urls.add(path);
    };
    p.on("request", track);
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&compare=sensitivity&pair=1&trace=action",
    );
    await p.locator("canvas[data-paired=true][data-highlight=action]").waitFor();
    await p.locator(".trialParts button[aria-pressed=true]").waitFor();
    await ready();
    assert.equal(urls.size, 0);
    await p.getByLabel("Scrub both muscle membranes").waitFor();
    await click("New stores");
    await click("Enter usual muscle storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    await ready();
    assert.equal(urls.size, 0);
    assert.match(await p.locator(".measures b").first().innerText(), /4\.15/);
    await click("Whole body");
    await p.locator("canvas[data-paired=true]").waitFor();
    assert.equal(urls.size, 0);
    await click("Half sensitivity");
    await p.locator(".bodyScene[data-state=ready] canvas[data-paired=false][data-extent=insulin]").waitFor();
    await p.waitForFunction(() => document.querySelectorAll("[data-loupe][data-rect]").length === 2);
    assert.ok([...urls].some((path) => path.includes("/body-")));
    assert.ok(urls.has("/models/vessel-graph.json"));
    p.off("request", track);
    await click("Select pancreas");
    await p.locator("canvas[data-preview=pancreas]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=portalInsulin");
    await ready();
    await p.waitForFunction(
      () => Number(document.querySelector(".bodyScene")?.getAttribute("data-flow")) > 0,
    );
    await click("Freeze motion");
    const canvas = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-highlight=portalInsulin]").waitFor();
    const fixed = await canvas.getAttribute("data-camera");
    let before = await canvas.screenshot();
    for (const [input, key] of [
      ["Trace arterial insulin", "insulin"],
      ["Trace insulin action", "action"],
      ["Trace muscle storage", "mealMuscle"],
    ]) {
      await click(input);
      await p.locator("canvas[data-highlight=" + key + "]").waitFor();
      assert.equal(await canvas.getAttribute("data-camera"), fixed);
      const after = await canvas.screenshot();
      assert.ok(!after.equals(before), input);
      before = after;
    }
    await click("Select muscle");
    await p.locator("canvas[data-preview=muscle]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), fixed);
    await click("Select muscle");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=portalInsulin");
    await ready();
    await p.locator("canvas[data-highlight=portalInsulin]").waitFor();
    const c = p.locator(".bodyScene canvas"),
      time = p.getByLabel("Experiment time");
    const outside = await c.getAttribute("data-camera");
    await click("Trace insulin leaving the liver");
    await p.locator("[data-loupe=liver][data-rect]").waitFor();
    assert.match(await p.locator("[data-loupe=liver]").innerText(), /44\.4% removed/);
    await click("Select liver");
    await p.locator("canvas[data-preview=liver]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), outside);
    await click("Select liver");
    await click("Enter liver lobule");
    await p.locator("canvas[data-tissue=sinusoids]").waitFor();
    await ready();
    const start = await c.getAttribute("data-camera");
    assert.deepEqual(
      await p.locator(".measures b").evaluateAll((ns) => ns.map((n) => n.textContent?.split(" ")[0])),
      ["8.32", "7.48", "4.16", "44.4"],
    );
    await click("Liver cells");
    await p.locator("canvas[data-target=tissue]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), start);
    assert.equal(await p.locator(".readout b").innerText(), "Insulin removed");
    await time.fill("0");
    assert.match(await p.locator(".measures b").last().innerText(), /—/);
    await time.fill("120");
    await click("Half sensitivity");
    await ready();
    assert.match(await p.locator(".measures b").nth(2).innerText(), /5\.32/);
    await click("Back to insulin");
    await p.locator("canvas[data-highlight=liverInsulin]").waitFor();
    await p.locator("[data-loupe=liver][data-rect]").waitFor();
    assert.equal(await time.inputValue(), "120");
    assert.equal(await c.getAttribute("data-camera"), outside);
    await click("Trace arterial insulin");
    await p.locator("[data-loupe=pancreas][data-rect]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=liverInsulin&organ=liver&view=sinusoids~body",
    );
    await ready();
    const surface = p.locator(".bodyScene canvas");
    await click("Liver cells");
    await p.locator("canvas[data-target=tissue]").waitFor();
    const saved = await surface.getAttribute("data-camera");
    await click("Insulin uptake");
    const time = p.getByLabel("Scrub insulin capture");
    await time.fill("51");
    await p.locator("canvas[data-extent=whole-bud]").waitFor();
    const view = await surface.getAttribute("data-camera");
    await click("Receptor");
    await p.locator("canvas[data-target=receptor]").waitFor();
    assert.equal(await surface.getAttribute("data-camera"), view);
    await click("Receptor");
    await click("See coat");
    await p.locator("canvas[data-extent=outer-coat]").waitFor();
    assert.notEqual(await surface.getAttribute("data-camera"), view);
    assert.equal(await time.inputValue(), "51");
    await click("Follow receptor");
    await p.locator("canvas[data-extent=follow-receptor]").waitFor();
    await time.fill("4");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[4]) > 4,
    );
    await time.fill("88");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[4]) < -40,
    );
    await click("Back to lobule");
    await p.locator("canvas[data-tissue=sinusoids][data-target=tissue]").waitFor();
    assert.equal(await surface.getAttribute("data-camera"), saved);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=liverInsulin&organ=liver&view=insulin-capture~sinusoids!body!tissue&phase=.51&still=1&angle=whole-bud&pose=0,0,1,0,0,0",
    );
    await ready();
    assert.equal(await time.inputValue(), "51");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=liverInsulin&organ=liver&view=sinusoids~body~blood",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      scrub = p.getByLabel("Scrub sinusoid crossing");
    await click("Blood channel");
    await scrub.fill("49");
    await p.locator("canvas[data-extent=blood-channel]").waitFor();
    const original = await cv.getAttribute("data-camera");
    await click("Select crossing insulin");
    await p.locator("canvas[data-target=insulin]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), original);
    await click("One insulin");
    const open = p.getByLabel("Open blood channel", { exact: true });
    await open.fill("0");
    await p.waitForTimeout(280);
    const closed = await cv.screenshot();
    await open.fill("100");
    await p.waitForTimeout(280);
    assert.ok(!closed.equals(await cv.screenshot()));
    await click("At the pores");
    await p.locator("canvas[data-extent=sieve-plate]").waitFor();
    await click("Follow insulin");
    await p.locator("canvas[data-extent=with-insulin]").waitFor();
    assert.equal(await scrub.inputValue(), "49");
    await scrub.fill("96");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[4]) < -12,
    );
    const contact = await cv.getAttribute("data-camera");
    await click("Binding site");
    await p.locator("canvas[data-target=tip]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), contact);
    await click("Insulin uptake");
    await p.getByLabel("Scrub insulin capture").fill("38");
    await click("Back to channel");
    await p.locator("canvas[data-extent=with-insulin][data-target=tip]").waitFor();
    assert.equal(await scrub.inputValue(), "96");
    await click("Back to lobule");
    await p.locator("canvas[data-tissue=sinusoids][data-target=blood]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~body&swallow=156&pose=-.453,.069,.889,0,0,0&angle=chest&cut=88&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=swallow][data-extent=chest]");
    await cv.waitFor();
    await p.waitForTimeout(340);
    const position = await cv.getAttribute("data-camera"),
      stamp = p.getByLabel("Swallow time");
    const at = await cv.boundingBox();
    assert.ok(at);
    await cv.click({ position: { x: at.width * 0.5 + 0.122 * at.height, y: 0.41 * at.height } });
    await p.locator("canvas[data-target=bronchi],canvas[data-target=lungs]").waitFor();
    const part = await cv.getAttribute("data-target");
    assert.equal(await stamp.inputValue(), "156");
    assert.equal(await cv.getAttribute("data-camera"), position);
    await click(part === "lungs" ? "Lungs" : "Bronchi");
    await p.locator('canvas[data-target=""]').waitFor();
    const narrow = (p.viewportSize()?.width ?? 1000) <= 710;
    if (narrow) await stamp.fill("6");
    else await click("Before");
    await p.locator("footer[data-breathing=Exhale]").waitFor();
    await click(narrow ? "Breathing pause" : "During");
    await p.locator("footer[data-breathing=Paused]").waitFor();
    assert.equal(await stamp.inputValue(), "42");
    assert.ok(await p.getByText("Breath held", { exact: true }).first().isVisible());
    assert.equal(await cv.getAttribute("data-camera"), position);
    await click("Diaphragm");
    await p.locator("canvas[data-target=diaphragm]").waitFor();
    const held = await cv.screenshot();
    await click("After swallow");
    await p.locator("footer[data-breathing=Exhale]").waitFor();
    assert.equal(await stamp.inputValue(), "84");
    assert.equal(await cv.getAttribute("data-camera"), position);
    assert.ok(!held.equals(await cv.screenshot()));
    await click("Throat");
    await p.locator('canvas[data-extent=throat][data-target=""]').waitFor();
    assert.equal(await stamp.inputValue(), "84");
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=42&pose=-.453,.069,.889,0,0,0&angle=chest&cut=88&still=1",
    );
    await ready();
    await cv.waitFor();
    await click("Route");
    await p.locator("canvas[data-extent=route]").waitFor();
    await p.locator(".swallowStatus").filter({ hasText: "Paused" }).waitFor();
    assert.equal(await stamp.inputValue(), "42");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~body&swallow=148&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=swallow]"),
      ride = p.locator("canvas[data-extent=with-bite]");
    await ride.waitFor();
    await p.waitForTimeout(370);
    const stamp = p.getByLabel("Swallow time"),
      cut = p.getByLabel("Open the esophagus"),
      camera = () => cv.getAttribute("data-camera"),
      inside = await camera();
    assert.equal(await cut.count(), 0);
    assert.equal(await p.locator(".sites").getByRole("button", { name: "Tongue", exact: true }).count(), 0);
    await cv.click();
    await p.locator("canvas[data-target=bolus]").waitFor();
    assert.equal(await stamp.inputValue(), "148");
    assert.equal(await camera(), inside);
    await click("Outside");
    await p.locator("canvas[data-extent=follow][data-target=bolus]").waitFor();
    assert.equal(await cut.inputValue(), "87");
    assert.equal(await stamp.inputValue(), "148");
    assert.notEqual(await camera(), inside);
    await click("Bite");
    await click("Route");
    await p.locator("canvas[data-extent=route]").waitFor();
    await cut.fill("69");
    await p.waitForTimeout(320);
    const side = await camera();
    await click("Ride inside");
    await ride.waitFor();
    await stamp.fill("249");
    await p.locator(".sites").getByRole("button", { name: "Folds", exact: true }).waitFor();
    await p.waitForTimeout(400);
    const landed = await cv.screenshot();
    await click("Try late opening");
    await p.locator(".swallowPlayer .readout b").filter({ hasText: "Held above entry" }).waitFor();
    assert.equal(await stamp.inputValue(), "249");
    assert.ok(!landed.equals(await cv.screenshot()));
    await click("Outside");
    await p.locator("canvas[data-extent=route]").waitFor();
    assert.equal(await cut.inputValue(), "69");
    assert.equal(await camera(), side);
    assert.equal(await stamp.inputValue(), "249");
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=148&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1",
    );
    await ready();
    await ride.waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await ride.waitFor();
    assert.equal(await stamp.inputValue(), "148");
    await click("Outside");
    assert.equal(await cut.inputValue(), "87");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=58&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1",
    );
    await ready();
    const cv = p.locator('canvas[data-extent="with-bite"]'),
      stamp = p.getByLabel("Swallow time");
    await cv.waitFor();
    await p.waitForTimeout(360);
    const pose = await cv.getAttribute("data-camera");
    const readout = p.locator(".swallowPlayer .readout b");
    await readout.filter({ hasText: "Water around air" }).waitFor();
    const area = (await cv.boundingBox())!;
    await cv.click({ position: { x: area.width * 0.5 + area.height * 0.157, y: 0.51 * area.height } });
    await p.locator("canvas[data-target=bolus]").waitFor();
    assert.equal(await stamp.inputValue(), "58");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Slow replay");
    await p.waitForFunction(
      () => Number((document.querySelector('[aria-label="Swallow time"]') as HTMLInputElement)?.value) === 84,
    );
    assert.equal(await readout.textContent(), "Esophagus");
    await click("Jump to air ring");
    await readout.filter({ hasText: "Water around air" }).waitFor();
    assert.equal(await stamp.inputValue(), "58");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Jump to entry");
    await click("Try late opening");
    await readout.filter({ hasText: "Held above entry" }).waitFor();
    await click("Jump to arrival");
    await readout.filter({ hasText: "Stomach" }).waitFor();
    await click("Outside");
    await p.locator("canvas[data-extent=follow][data-target=bolus]").waitFor();
    assert.equal(await stamp.inputValue(), "330");
  }
  {
    const cv = p.locator(".bodyScene canvas"),
      pose = () => cv.getAttribute("data-camera"),
      time = p.getByLabel("Experiment time");
    const walls = p.getByLabel("Open stomach and intestine together");
    for (const q of [
      "case=meal&dose=75&food=mixed&t=48&still=1&cut=100&phase=.68&pose=0,.015,1,0,0,0",
      "case=drink&dose=600&t=48&still=1&cut=100&phase=.68&pose=0,.015,1,0,0,0",
    ]) {
      await p.goto(url + "?" + q);
      await ready();
      await walls.waitFor();
      await p.waitForTimeout(330);
      const camera = await pose(),
        box = (await cv.boundingBox())!;
      // Inspect only the two tissues. A moving thumb or a number in
      // the margin is insufficient evidence of an opening.
      const tissue = (top: number, left: number) =>
        p.screenshot({
          clip: {
            x: box.x + 0.5 * box.width + left * box.height,
            y: box.y + top * box.height,
            width: box.height * 0.149,
            height: box.height * 0.144,
          },
        });
      const stomach = () => tissue(0.193, 0.01),
        bowel = () => tissue(0.49, -0.058);
      const a = await stomach(),
        b = await bowel();
      if (q.startsWith("case=meal")) {
        const cargo = p.locator(".tag[aria-label='Portal vein'] .travelName");
        assert.equal(await cargo.textContent(), "Sugar → liver");
        await time.fill("0");
        await cargo.filter({ hasText: "No uptake yet" }).waitFor();
        await p.waitForTimeout(220);
        assert.ok(!a.equals(await stomach()), "The stomach changes with mixing and emptying");
        assert.ok(!b.equals(await bowel()), "The bowel changes after the meal arrives");
        await time.fill("48");
        await cargo.filter({ hasText: "Sugar → liver" }).waitFor();
        await click("Protein");
        await cargo.filter({ hasText: "Amino acids → liver" }).waitFor();
        await click("Carbs");
        await cargo.filter({ hasText: "Sugar → liver" }).waitFor();
        assert.equal(await pose(), camera);
        assert.equal(await walls.inputValue(), "100");
      }
      await click("Show outer wall");
      await p.waitForTimeout(240);
      assert.equal(await walls.inputValue(), "0");
      assert.ok(!a.equals(await stomach()));
      assert.ok(!b.equals(await bowel()));
      assert.equal(await pose(), camera);
      assert.equal(await time.inputValue(), "48");
      await click("Show contents");
      await walls.fill("46");
      await p.waitForTimeout(200);
      await click("Link to this view");
      const link = await p.getByLabel("View link", { exact: true }).inputValue();
      assert.equal(new URL(link).searchParams.get("phase"), "0.68");
      await p.goto(link);
      await ready();
      await walls.waitFor();
      assert.equal(await walls.inputValue(), "46");
      assert.equal(await pose(), camera);
      await click("Stomach");
      await p.locator("canvas[data-preview=stomach]").waitFor();
      assert.equal(await p.getByLabel("Open stomach in place").inputValue(), "46");
      await click("Show contents");
      await click("Clear");
      await walls.waitFor();
      assert.equal(await walls.inputValue(), "46");
      await click("Intestine");
      await p.locator("canvas[data-preview=gut]").waitFor();
      assert.equal(await p.getByLabel("Open intestine in place").inputValue(), "46");
      assert.equal(await pose(), camera);
      assert.equal(await time.inputValue(), "48");
    }
  }
  {
    const at = p.getByLabel("Experiment time"),
      camera = () => p.locator(".bodyScene canvas").getAttribute("data-camera");
    const point = async (name: string, value: number) => {
      const marker = p.getByRole("button", { name, exact: true });
      await marker.click();
      assert.equal(await at.inputValue(), String(value));
      await p.locator('.bodyMoments [aria-current="time"][data-moment="' + value + '"]').waitFor();
    };
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&still=1&cut=100&phase=.68&pose=0,.015,1,0,0,0&angle=surface",
    );
    await ready();
    await p.locator(".bodyScene[data-state=ready] canvas[data-camera]").waitFor();
    const initial = await camera(),
      cut = p.getByLabel("Open stomach and intestine together");
    await cut.fill("68");
    await point("Peak glucose · 31:30", 63);
    assert.ok((await p.locator(".intro p").first().textContent())?.includes("135.5"));
    await point("Most in gut · 48:00", 96);
    assert.ok((await p.locator(".intro p").first().textContent())?.includes("earlier"));
    assert.equal(await cut.inputValue(), "68");
    assert.equal(await camera(), initial);
    await click("Protein");
    await point("Most in gut · 51:00", 102);
    await point("Peak uptake · 59:00", 118);
    await point("Start · 0:00", 0);
    await p.goto(url + "?case=drink&dose=600&t=48");
    await ready();
    await point("Most in gut · 13:30", 27);
    await point("Peak urine · 54:30", 109);
    await point("2 h · 120:00", 240);
    await p.goto(url + "?case=heat&dose=36&t=48");
    await ready();
    await point("Half the sweat · 30:45", 123);
    assert.match((await p.locator(".intro p").first().textContent()) ?? "", /evaporated/);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&t=48&food=mixed&organ=liver&view=caval-return~draining!activity&beat=.24&still=1",
    );
    await ready();
    const bar = p.getByLabel("Scrub one heartbeat"),
      menu = p.getByLabel("Inspect venous return");
    const camera = () => p.locator(".bodyScene canvas").getAttribute("data-camera");
    await p.locator('canvas[data-extent=caval][data-beat="0.24"]').waitFor();
    await menu.selectOption("cava");
    await click("At inlet");
    await p.locator("canvas[data-extent=caval-inlet]").waitFor();
    const starting = await camera();
    await click("Inlets");
    await heading("Inferior vena cava");
    const chamber = p.locator(".chamberDial"),
      rate = chamber.locator(".atriumRates b");
    await p.locator('canvas[data-extent=ra-inlets][data-beat="0.24"]').waitFor();
    assert.equal(await rate.last().innerText(), "0");
    assert.ok(+(await rate.first().innerText()) > 0);
    const angle = await camera();
    await click("From above");
    await heading("Superior vena cava");
    assert.equal(await camera(), angle);
    const pt = await p.locator(".headMarks [data-destination=cava] circle").boundingBox();
    assert.ok(pt);
    await p.mouse.click(pt.x + pt.width / 2, pt.y + pt.height / 2);
    await heading("Inferior vena cava");
    assert.equal(await camera(), angle);
    await click("Below");
    await p.locator('canvas[data-vein-position="1"]').waitFor();
    await click("Above");
    await p.locator('canvas[data-vein-position="0"]').waitFor();
    await click("Both");
    await p.getByLabel("Move toward a vein").fill("720");
    await bar.fill("500");
    await p.locator('canvas[data-vein-position="0.72"][data-beat="0.5"]').waitFor();
    const out = await rate.last().innerText();
    assert.ok(+out > 0);
    await click("Tricuspid");
    await p.locator('canvas[data-extent=in-ra-tricuspid][data-beat="0.5"]').waitFor();
    await click("Back to inlets");
    await heading("Inferior vena cava");
    await p.locator('canvas[data-vein-position="0.72"][data-extent=ra-inlets]').waitFor();
    assert.equal(await rate.last().innerText(), out);
    await click("Back to venous return");
    await p.locator('canvas[data-extent=caval-inlet][data-target=cava][data-beat="0.5"]').waitFor();
    assert.equal(await camera(), starting);
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=kidneys&view=caval-return~surface!renalIVC!activity&beat=.47&still=1",
    );
    await ready();
    await click("Inlets");
    await heading("Inside the right atrium");
    await p.locator('canvas[data-extent=ra-inlets][data-beat="0.47"]').waitFor();
    await click("Back to venous return");
    await click("Back to kidneys");
    await p.locator('canvas[data-part="surface~renalIVC~activity"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=heart&view=caval-mouths~caval-return!draining%2521activity&beat=.24&still=1&angle=ra-inlets&pose=0,0,1,0,0,0&phase=.5",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Scrub one heartbeat");
    await p.locator('canvas[data-extent=ra-inlets][data-beat="0.24"]').waitFor();
    await click("Below");
    await p.locator('canvas[data-vein-position="1"]').waitFor();
    await click("Wall");
    await heading("The ridged wall");
    await p.locator('canvas[data-extent=ra-wall][data-vein-position="0"]').waitFor();
    const camera = () => cv.getAttribute("data-camera");
    const pose = await camera(),
      before = await cv.screenshot();
    const pt = await p.locator(".headMarks [data-destination=crest] circle").boundingBox();
    assert.ok(pt);
    await p.mouse.click(pt.x + pt.width / 2, pt.y + pt.height / 2);
    await heading("Terminal crest");
    assert.equal(await camera(), pose);
    await click("Muscle ridges");
    await heading("Pectinate muscles");
    assert.equal(await camera(), pose);
    await p.getByLabel("Inspect the atrium").selectOption("");
    await heading("The ridged wall");
    await click("Squeeze");
    await p.waitForFunction(
      () => Number(document.querySelector(".chamberDial")?.getAttribute("data-phase")) > 0.85,
    );
    assert.ok(+(await bar.inputValue()) > 850);
    assert.ok(+(await p.locator(".atriumRates b").last().innerText()) > 0);
    assert.ok(!before.equals(await cv.screenshot()));
    await click("Relaxed");
    await p.locator('canvas[data-beat="0.24"]').waitFor();
    const closer = p.getByLabel("Approach the atrial muscle");
    await closer.fill("731");
    await p.locator('canvas[data-vein-position="0.731"]').waitFor();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.keyboard.press("Escape");
    await click("Inlets");
    await p.locator('canvas[data-extent=ra-inlets][data-vein-position="1"]').waitFor();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent=ra-wall][data-vein-position="0.731"][data-beat="0.24"]').waitFor();
    await heading("The ridged wall");
    assert.equal(await closer.inputValue(), "731");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=heart&view=caval-mouths~caval-return!draining%2521activity&beat=.24&still=1&angle=ra-inlets&pose=0,0,1,0,0,0&phase=.5",
    );
    await ready();
    const frame = p.locator("canvas[data-beat]"),
      chart = p.locator(".beatTrace"),
      clock = p.getByLabel("Experiment time"),
      beat = p.getByLabel("Scrub one heartbeat");
    await p.locator('.beatTrace[data-reading="volume-ra"]').waitFor();
    await p.locator('canvas[data-beat="0.24"]').waitFor();
    const pose = await frame.getAttribute("data-camera"),
      body = await clock.inputValue();
    const a = await chart.locator(".beatLine").getAttribute("d");
    assert.ok(a && a.length > 300);
    await click("Play beat");
    await p.waitForFunction(
      () =>
        Math.abs(+(document.querySelector("canvas[data-beat]") as HTMLCanvasElement).dataset.beat! - 0.24) >
        0.04,
    );
    assert.equal(await clock.inputValue(), body);
    await click("Pause beat");
    await beat.fill("365");
    await p.locator('canvas[data-beat="0.365"]').waitFor();
    await click("Body time · 60 min");
    assert.equal(await clock.inputValue(), "120");
    assert.equal(await beat.inputValue(), "365");
    await click("Play timeline");
    await p.waitForFunction(
      () => +(document.querySelector('input[aria-label="Experiment time"]') as HTMLInputElement).value >= 123,
    );
    assert.equal(await beat.inputValue(), "365");
    await click("Play beat");
    const held = await clock.inputValue();
    await p.waitForTimeout(550);
    assert.equal(await clock.inputValue(), held);
    assert.notEqual(await beat.inputValue(), "365");
    await beat.fill("240");
    await p.getByRole("button", { name: "Play beat", exact: true }).waitFor();
    assert.equal(await frame.getAttribute("data-camera"), pose);
    const button = await p.locator(".beatToggle").boundingBox(),
      curve = await chart.boundingBox();
    assert.ok(button && curve && curve.width > 70 && button.height >= 30);
    assert.ok(button.x + button.width < curve.x || button.y + button.height <= curve.y);
    await click("Tricuspid");
    await p.locator("canvas[data-extent=in-ra-tricuspid]").waitFor();
    const menu = p.getByLabel("Inspect a heart structure");
    await menu.selectOption("tricuspid");
    await p.locator('.beatTrace[data-reading="difference-tricuspid"]').waitFor();
    assert.notEqual(await chart.locator(".beatLine").getAttribute("d"), a);
    assert.ok((await chart.locator(".beatZero").getAttribute("d"))?.includes("H240"));
    await menu.selectOption("wall");
    await p.locator('.beatTrace[data-reading="volume-ra"]').waitFor();
    await click("Back to inlets");
    await p.locator("canvas[data-extent=ra-inlets]").waitFor();
    assert.equal(await beat.inputValue(), "240");
    assert.equal(await clock.inputValue(), held);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew~body&phase=.82&angle=above-jaw&pose=0.0444581,0.9879585,0.1481938,0,0,0&still=1",
    );
    await ready();
    const jaw = p.locator("canvas[data-tissue=chew]"),
      slider = p.getByLabel("Scrub chewing");
    await p.locator('canvas[data-extent="above-jaw"]').waitFor();
    await p.waitForTimeout(700);
    const overhead = await jaw.getAttribute("data-camera");
    assert.equal(await slider.inputValue(), "82");
    await click("Tongue");
    await p.locator("canvas[data-target=tongue]").waitFor();
    assert.equal(await jaw.getAttribute("data-camera"), overhead);
    await click("Show step");
    assert.equal(await slider.inputValue(), "91");
    await click("Side view");
    await p.locator('canvas[data-tissue=chew]:not([data-extent="above-jaw"])').waitFor();
    assert.notEqual(await jaw.getAttribute("data-camera"), overhead);
    await click("From above");
    await p.locator('canvas[data-extent="above-jaw"]').waitFor();
    assert.equal(await jaw.getAttribute("data-camera"), overhead);
    await slider.fill("19");
    await click("Food");
    await p.locator('canvas[data-target="bite"]').waitFor();
    assert.equal(await slider.inputValue(), "19");
    assert.equal(await jaw.getAttribute("data-camera"), overhead);
    await click("Back to body");
    await p.locator('canvas[data-tissue=""]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew~body&phase=.82&angle=above-jaw&pose=0.0444581,0.9879585,0.1481938,0,0,0&still=1",
    );
    await ready();
    const scene = p.locator("canvas[data-tissue]"),
      chew = p.getByLabel("Scrub chewing"),
      bar = p.getByLabel("Swallow time");
    await p.locator('canvas[data-extent="above-jaw"]').waitFor();
    await chew.fill("51");
    await click("Saliva");
    await p.locator('canvas[data-target="saliva"]').waitFor();
    await p.waitForTimeout(460);
    const angle = await scene.getAttribute("data-camera");
    await click("Swallow this bite");
    await p.locator("canvas[data-extent=follow]").waitFor();
    await p.waitForTimeout(500);
    assert.equal(await bar.inputValue(), "0");
    const start = await scene.getAttribute("data-camera");
    await click("Bite");
    await p.locator("canvas[data-target=bolus]").waitFor();
    assert.equal(await scene.getAttribute("data-camera"), start);
    await bar.fill("117");
    await p.waitForTimeout(480);
    assert.notEqual(await scene.getAttribute("data-camera"), start);
    await click("Jump to arrival");
    assert.equal(await bar.inputValue(), "330");
    await click("Back to chewing");
    await p.locator('canvas[data-extent="above-jaw"][data-target="saliva"]').waitFor();
    await p.waitForTimeout(370);
    assert.equal(await chew.inputValue(), "51");
    assert.equal(await scene.getAttribute("data-camera"), angle);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&compare=scan&still=1");
    await ready();
    const pairs = p.getByLabel("Same effort in two coronary models"),
      time = p.getByLabel("Experiment time");
    const canvas = p.locator("canvas[data-extent=artery-pair]");
    await canvas.waitFor();
    await p.waitForTimeout(730);
    const angle = await canvas.getAttribute("data-camera");
    assert.equal(await pairs.locator("[data-branch-slot]").count(), 4);
    const row = pairs.locator(".branch-finding");
    assert.match(await row.innerText(), /16% area left/);
    assert.match(await row.innerText(), /64% of need/);
    const cross = pairs.locator('[data-branch-slot="finding-cross"]');
    const box = (await cross.boundingBox())!;
    const full = await cross.screenshot();
    await cross.click({ position: { x: 0.5 * box.width, y: 0.56 * box.height } });
    await p.locator("canvas[data-highlight=plaque]").waitFor();
    await p.getByRole("button", { name: "Plaque", exact: true, pressed: true }).waitFor();
    assert.ok(!full.equals(await cross.screenshot()));
    assert.equal(await canvas.getAttribute("data-camera"), angle);
    await time.fill("0");
    await row.filter({ hasText: "100% of need" }).waitFor();
    assert.match(await row.innerText(), /16% area left/);
    await time.fill("48");
    await click("Use LDL only");
    await ready();
    await pairs.getByText("Opening unknown").waitFor();
    assert.equal(await pairs.locator("[data-branch-slot]").count(), 2);
    assert.ok(await pairs.getByRole("button", { name: "Plaque", exact: true }).isDisabled());
    assert.equal(await time.inputValue(), "48");
    await click("Add example scan");
    await ready();
    await row.filter({ hasText: "64% of need" }).waitFor();
    await click("Full body");
    await p.locator("canvas[data-extent=surface]").waitFor();
    await click("Artery");
    await canvas.waitFor();
    assert.equal(await time.inputValue(), "48");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&compare=scan&angle=muscle-pair&pose=0,.015,1,0,0,0&still=1");
    await ready();
    const board = p.locator('.branchPair[data-stage="muscle"]'),
      clock = p.getByLabel("Experiment time");
    const lower = board.locator(".branch-finding"),
      upper = board.locator(".branch-open");
    const field = p.locator("canvas[data-extent=muscle-pair]");
    await field.waitFor();
    await p.waitForTimeout(620);
    const eye = await field.getAttribute("data-camera");
    await lower.getByText("Fully widened").waitFor();
    await upper.getByText("Room to widen").waitFor();
    const inlet = lower.locator("[data-branch-slot=finding-bed-cross]");
    const full = await inlet.screenshot();
    await clock.fill("0");
    await lower.getByText("Room to widen").waitFor();
    assert.ok(!full.equals(await inlet.screenshot()));
    assert.match(await lower.innerText(), /100% of need/);
    await clock.fill("48");
    await lower.getByText("Fully widened").waitFor();
    await click("Capillaries");
    await p.locator("canvas[data-highlight=capillary]").waitFor();
    assert.equal(await field.getAttribute("data-camera"), eye);
    await click("Venule");
    await p.locator("canvas[data-highlight=venule]").waitFor();
    await click("Back to artery");
    await p.locator("canvas[data-extent=artery-pair]").waitFor();
    assert.equal(await clock.inputValue(), "48");
    await click("Heart muscle");
    await field.waitFor();
    await click("Use LDL only");
    await board.getByText("Opening unknown").waitFor();
    assert.equal(await lower.count(), 0);
    assert.equal(await clock.inputValue(), "48");
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&compare=scan&angle=cell-pair&pose=0,.015,1,0,0,0&still=1&phase=.94",
    );
    await ready();
    const clock = p.getByLabel("Experiment time"),
      hand = p.getByLabel("Same interval");
    const field = p.locator("canvas[data-extent=cell-pair]");
    const lower = p.locator(".branch-finding span");
    await field.waitFor();
    await lower.getByText("60% across").waitFor();
    await hand.fill("0");
    await lower.getByText("0% across", { exact: true }).waitFor();
    await hand.fill("100");
    await lower.getByText("64% across").waitFor();
    await clock.fill("0");
    await lower.getByText("100% across").waitFor();
    await clock.fill("48");
    await lower.getByText("64% across").waitFor();
    await click("Play paired cells");
    await p.waitForFunction(() => {
      const x = document.querySelector<HTMLInputElement>('[aria-label="Same interval"]');
      return x && Number(x.value) > 4 && Number(x.value) < 99;
    });
    await click("Pause paired cells");
    const stopped = await hand.inputValue();
    await p.waitForTimeout(340);
    assert.equal(await hand.inputValue(), stopped);
    await hand.fill("58");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("phase"), "0.58");
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-cell-interval="0.58"]').waitFor();
    assert.equal(await hand.inputValue(), "58");
    await click("Finish tracing");
    await click("Trace cells");
    await field.waitFor();
    assert.equal(await clock.inputValue(), "48");
    await click("Back to artery");
    await p.locator("canvas[data-extent=artery-pair]").waitFor();
    assert.equal(await hand.count(), 0);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&still=1");
    await ready();
    await click("Paths");
    const board = p.locator(".pathsPanel");
    const offered = board.locator(".pathList .pathStop");
    await offered.first().waitFor();
    await board.getByText(new RegExp("\\b" + (await offered.count()) + " stops")).waitFor();
    assert.equal(
      await board.getByRole("button", { name: "Open follow portal blood", exact: true }).count(),
      1,
    );
    const mix = board.getByRole("button", { name: "Open mix the meal" });
    const line = board.getByLabel("Time across organs");
    const before = await mix.locator("strong").innerText();
    await line.fill("120");
    await ready();
    assert.notEqual(await mix.locator("strong").innerText(), before);
    const frame = mix.locator("img");
    if (await frame.count()) await frame.click();
    else await mix.click();
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Next stop");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await click("Paths");
    await board.locator("[aria-current=step]").getByText("Watch the outlet").waitFor();
    await click("Close paths");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~chew!body&swallow=330&angle=follow&pose=-.20396,.12335,.97118,0,0,0&cut=87&still=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      s = p.getByLabel("Swallow time"),
      display = p.locator(".whole");
    await p.locator("canvas[data-extent=follow]").waitFor();
    assert.match((await display.textContent()) ?? "", /rests on the folds/);
    await click("See filling →");
    const time = p.getByLabel("Stomach filling"),
      cut = p.getByLabel("Open stomach wall");
    await p.locator("canvas[data-extent=filling]").waitFor();
    assert.equal(await time.inputValue(), "0");
    await cut.fill("92");
    await p.waitForTimeout(540);
    const one = await cv.screenshot();
    await click("Next arrival");
    assert.equal(await time.inputValue(), "15");
    await time.fill("165");
    await p.waitForTimeout(350);
    assert.ok(!one.equals(await cv.screenshot()));
    const cam = await cv.getAttribute("data-camera");
    await p.locator(".sites").getByRole("button", { name: "Contents", exact: true }).click();
    await p.locator("canvas[data-target=meal]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), cam);
    assert.equal(await time.inputValue(), "165");
    await click("‹ One swallow");
    await p.locator("canvas[data-extent=follow]").waitFor();
    assert.equal(await s.inputValue(), "330");
    await click("See filling →");
    await time.fill("233");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("filling"), "233");
    assert.equal(new URL(saved).searchParams.get("fillFrom"), "follow");
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-extent=filling]").waitFor();
    assert.equal(await time.inputValue(), "233");
    assert.equal(await cut.inputValue(), "92");
    await click("Full meal");
    assert.equal(await time.inputValue(), "330");
    await click("Digestion at 0:00 →");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "0");
    assert.equal(await cut.inputValue(), "92");
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=330&filling=165&angle=filling&pose=0,.04,.9992,0,0,0&cut=98&still=1",
    );
    await ready();
    await p.locator("canvas[data-extent=filling]").waitFor();
    await click("One sip");
    await p.getByTitle("Play filling").click();
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>('[aria-label="Stomach filling"]')?.value) > 8,
    );
    await p.locator(".sites").getByRole("button", { name: "Folds", exact: true }).click();
    await p.locator("canvas[data-target=lining]").waitFor();
    const at = await time.inputValue();
    await p.waitForTimeout(390);
    assert.equal(await time.inputValue(), at);
    await click("Full drink");
    await click("Digestion at 0:00 →");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "0");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~chew!body&swallow=330&filling=165&angle=filling&pose=0,.04,.9992,0,0,0&cut=98&still=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      hand = p.getByLabel("Track a bite"),
      clock = p.getByLabel("Experiment time");
    await p.locator("canvas[data-extent=filling]").waitFor();
    await p.locator(".sites").getByRole("button", { name: "Contents", exact: true }).click();
    const camera = () => cv.getAttribute("data-camera"),
      atPool = await camera();
    await hand.selectOption("bite-1");
    await p.locator("canvas[data-target=bite-1]").waitFor();
    assert.equal(await camera(), atPool);
    await click("Full meal");
    await click("Digestion at 0:00 →");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-1]").waitFor();
    assert.equal(await clock.inputValue(), "0");
    const outside = await camera();
    await click("Follow this bite");
    await p.locator("canvas[data-extent=at-bite-1][data-target=bite-1]").waitFor();
    await p.waitForTimeout(490);
    const first = await camera();
    assert.notEqual(first, outside);
    await hand.selectOption("bite-6");
    await p.locator("canvas[data-target=bite-6]").waitFor();
    assert.equal(await camera(), first);
    await click("Follow this bite");
    await p.locator("canvas[data-extent=at-bite-6]").waitFor();
    await p.waitForTimeout(430);
    assert.notEqual(await camera(), first);
    await hand.selectOption("bite-1");
    await click("Follow this bite");
    await p.locator("canvas[data-extent=at-bite-1]").waitFor();
    await clock.fill("24");
    await p.waitForTimeout(480);
    assert.match((await p.locator(".intro p").first().textContent()) ?? "", /moving apart/);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("angle"), "at-bite-1");
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-extent=at-bite-1][data-target=bite-1]").waitFor();
    assert.equal(await clock.inputValue(), "24");
    await click("Face outlet");
    await p.locator("canvas[data-tissue=antrum][data-target=bite-1]").waitFor();
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-1]").waitFor();
    assert.equal(await clock.inputValue(), "24");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway!!bite-1~bite-1&phase=.52&still=1&angle=at-bite-1&pose=0,.605,.796,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      cut = p.getByLabel("One pepsin cut"),
      minute = p.getByLabel("Meal minute");
    const bar = p.getByLabel("Protein remaining in the stomach");
    await p.locator("canvas[data-extent=at-bite-1]").waitFor();
    await click("One protein cut");
    await cut.fill("42");
    await minute.selectOption("24");
    await click("See the link");
    await p.locator("canvas[data-extent=peptide-bond]").waitFor();
    await p.waitForTimeout(570);
    assert.match(await bar.innerText(), /9\.18 g/);
    const camera = await cv.getAttribute("data-camera");
    await p.locator(".sites").getByRole("button", { name: "Link", exact: true }).click();
    await p.locator("canvas[data-target=bond]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("pH 4");
    await ready();
    await bar.getByText("4.63 g", { exact: true }).waitFor();
    assert.equal(await cut.inputValue(), "42");
    assert.equal(await minute.inputValue(), "24");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    const bounds = await bar.boundingBox(),
      parts = await p.locator(".sites").boundingBox();
    assert.ok(bounds && parts && bounds.y >= parts.y + parts.height - 1);
    await cut.fill("62");
    await p.waitForTimeout(240);
    assert.match(await bar.innerText(), /4\.63 g/);
    await click("Back inside");
    await p.locator("canvas[data-extent=at-bite-1][data-target=bite-1]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=pepsin~gland!cutaway!protein&phase=.4&angle=peptide-bond&pose=0,-.521,.854,0,0,0&still=1",
    );
    await ready();
    await p.locator("canvas[data-extent=peptide-bond]").waitFor();
    await click("Back to gland");
    await p.locator("canvas[data-tissue=gland][data-target=protein]").waitFor();
    await click("One protein cut");
    await cut.waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=aorta~chambers&beat=.24&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      beat = p.getByLabel("Scrub one heartbeat"),
      camera = () => cv.getAttribute("data-camera");
    await p.locator("canvas[data-extent=aortic-arch]").waitFor();
    await click("Coronaries");
    await p.locator("canvas[data-extent=coronary-root]").waitFor();
    await click("Recoil");
    await p.waitForTimeout(630);
    const before = await camera(),
      at = await beat.inputValue();
    assert.equal(await p.locator(".flowRates b").first().innerText(), "0");
    const group = p.getByRole("group", { name: "Coronary openings" });
    for (const name of ["Left coronary", "Right coronary"]) {
      const button = group.getByRole("button", { name, exact: true });
      const label = (await button.boundingBox())!;
      for (const r of await p.locator(".flowRates span").all()) {
        const rate = (await r.boundingBox())!;
        assert.ok(
          label.x + label.width <= rate.x ||
            rate.x + rate.width <= label.x ||
            label.y + label.height <= rate.y ||
            rate.y + rate.height <= label.y,
        );
      }
      await button.click();
      await heading(name + " artery");
      await p.waitForTimeout(230);
      assert.equal(await camera(), before);
      assert.equal(await beat.inputValue(), at);
      await click("Look into opening");
      const zone = name.startsWith("Left") ? "left-mouth" : "right-mouth";
      await p.locator("canvas[data-extent=" + zone + "]").waitFor();
      await p.waitForTimeout(430);
      assert.notEqual(await camera(), before);
      assert.equal(await beat.inputValue(), at);
      if (zone === "left-mouth") {
        await click("Link to this view");
        const saved = await p.getByLabel("View link", { exact: true }).inputValue();
        assert.equal(new URL(saved).searchParams.get("angle"), zone);
        await p.goto(saved);
        await ready();
        await p.locator("canvas[data-extent=left-mouth][data-target=left-main]").waitFor();
        assert.equal(await beat.inputValue(), at);
      }
      await click("Both openings");
      await p.locator("canvas[data-extent=coronary-root]").waitFor();
    }
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Stretching"]').waitFor();
    const release = await beat.inputValue();
    assert.notEqual(release, at);
    await click("Look ahead");
    await p.locator('canvas[data-extent="in-aorta"]').waitFor();
    assert.equal(await beat.inputValue(), release);
    assert.equal(await cv.getAttribute("data-target"), "");
    await click("Back to arch");
    await p.locator("canvas[data-extent=aortic-arch]").waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=surface~coronary&beat=.74&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      camera = () => cv.getAttribute("data-camera"),
      menu = p.getByLabel("Heart structures"),
      beat = p.getByLabel("Scrub one heartbeat");
    await heading("Coronary arteries");
    await menu.waitFor();
    await p.waitForTimeout(490);
    const pose = await camera();
    await click("Front branch");
    await heading("Front coronary artery");
    assert.equal(await camera(), pose);
    await menu.selectOption("surface~circumflex");
    await heading("Circumflex artery");
    await click("Left main");
    for (const name of ["left-main", "right-coronary"]) {
      if (name === "right-coronary") await menu.selectOption("surface~" + name);
      const title = name === "left-main" ? "Left main coronary artery" : "Right coronary artery";
      await heading(title);
      await p.waitForTimeout(350);
      assert.equal(await camera(), pose);
      await click("See origin");
      await p.locator("canvas[data-extent=coronary-root][data-target=" + name + "]").waitFor();
      assert.equal(await beat.inputValue(), "740");
      await click("Look into opening");
      await p
        .locator("canvas[data-extent=" + (name === "left-main" ? "left-mouth" : "right-mouth") + "]")
        .waitFor();
      await p.waitForTimeout(450);
      const button = await p.getByRole("button", { name: "On heart", exact: true }).boundingBox();
      assert.ok(button && button.x > 0 && button.x + button.width <= p.viewportSize()!.width);
      await click("On heart");
      await p.locator('canvas[data-part="surface~' + name + '"][data-beat="0.74"]').waitFor();
      await heading(title);
      await p.waitForTimeout(380);
      assert.equal(await camera(), pose);
      assert.equal(await menu.inputValue(), "surface~" + name);
    }
    await click("See origin");
    await click("Back to heart");
    await menu.waitFor();
    assert.equal(await menu.inputValue(), "surface~right-coronary");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=surface~coronary&beat=.64&still=1");
    await ready();
    const field = p.locator(".supplyMarks[data-branches='4']"),
      canvas = p.locator(".bodyScene canvas"),
      beat = p.getByLabel("Scrub one heartbeat");
    await field.waitFor();
    const camera = () => canvas.getAttribute("data-camera");
    await p.locator('canvas[data-beat="0.64"]').waitFor();
    const outside = await camera();
    const mark = field.locator("[data-branch=lad] circle");
    const y = await mark.getAttribute("cy");
    for (const [id, name] of [
      ["right-coronary", "right artery"],
      ["circumflex", "circumflex"],
      ["lad", "front"],
      ["left-main", "left main"],
    ]) {
      const btn = field.getByRole("button", { name: "Locate " + name, exact: true });
      const box = (await btn.boundingBox())!;
      assert.ok(box.x >= 0 && box.width + box.x <= p.viewportSize()!.width);
      await btn.click();
      await p.locator('canvas[data-part="surface~' + id + '"]').waitFor();
      assert.equal(await camera(), outside);
      assert.equal(await beat.inputValue(), "640");
      assert.equal(await btn.getAttribute("aria-pressed"), "true");
    }
    await beat.fill("240");
    await p.locator('canvas[data-beat="0.24"]').waitFor();
    assert.notEqual(await mark.getAttribute("cy"), y);
    await click("Close-up");
    await p.locator('canvas[data-extent="close"]').waitFor();
    assert.notEqual(await camera(), outside);
    assert.equal(await beat.inputValue(), "240");
    await click("Back to position");
    await field.locator("[data-branch=lad] button").waitFor();
    assert.equal(await camera(), outside);
    await click("Play beat");
    await p.waitForFunction(
      () => document.querySelector(".bodyScene canvas")?.getAttribute("data-beat") !== "0.24",
    );
    await click("Pause beat");
    await p.waitForTimeout(310);
    const stopped = await beat.inputValue();
    await click("See origin");
    await p.locator('canvas[data-extent="coronary-root"]').waitFor();
    assert.equal(await beat.inputValue(), stopped);
    await click("On heart");
    await field.waitFor();
    assert.equal(await beat.inputValue(), stopped);
    await click("Locate left main");
    await heading("Coronary arteries");
    await click("Clear");
    await field.waitFor({ state: "detached" });
    assert.equal(await camera(), outside);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew~body&phase=.82&angle=above-jaw&pose=0.0444581,0.9879585,0.1481938,0,0,0&still=1",
    );
    await ready();
    await p.getByLabel("Scrub chewing").waitFor();
    const canvas = p.locator(".bodyScene canvas"),
      angle = () => canvas.getAttribute("data-camera"),
      clock = p.getByLabel("Scrub flavor");
    await p.locator("canvas[data-extent=above-jaw]").waitFor();
    const start = await angle();
    await click("Flavor");
    await clock.waitFor();
    await clock.fill("71");
    await p.locator("canvas[data-tissue=flavor]").waitFor();
    const active = p.locator(".flavorDial [data-sensing=true]");
    await p.locator('.flavorDial [aria-label="Smell responding"]').waitFor();
    assert.equal(await active.count(), 2);
    const pose = await angle();
    await click("Pinch nose");
    await heading("Still sweet");
    assert.equal(await active.count(), 1);
    assert.equal(await active.innerText(), "Sweet");
    assert.equal(await clock.inputValue(), "71");
    assert.equal(await angle(), pose);
    const wall = p.getByLabel("Open nasal passage");
    await wall.fill("54");
    await click("Tongue");
    await p.locator("canvas[data-target=tongue]").waitFor();
    assert.equal(await angle(), pose);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    const q = new URL(saved).searchParams;
    assert.equal(q.get("view"), "flavor~chew!body~tongue~pinched");
    assert.equal(q.get("phase"), "0.71");
    assert.equal(q.get("cut"), "54");
    await p.keyboard.press("Escape");
    await click("Back to chewing");
    await p.locator("canvas[data-extent=above-jaw]").waitFor();
    assert.equal(await angle(), start);
    assert.equal(await p.getByLabel("Scrub chewing").inputValue(), "82");
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-target=tongue]").waitFor();
    assert.equal(await active.count(), 1);
    assert.equal(await wall.inputValue(), "54");
    assert.equal(await clock.inputValue(), "71");
    await click("Open nose");
    await click("Smell lining");
    await p.locator("canvas[data-target=smell]").waitFor();
    assert.equal(await active.count(), 2);
    await clock.fill("32");
    await p.locator('.flavorDial [aria-label="Smell quiet"]').waitFor();
    assert.equal(await active.innerText(), "Sweet");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=flavor~chew!body~~pinched&phase=.71&cut=100&still=1&pose=.9922471,.0773953,.0972402,0,0,0&angle=surface",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      pose = () => canvas.getAttribute("data-camera");
    const clock = p.getByLabel("Scrub sweetness"),
      back = p.getByLabel("Scrub flavor");
    await back.waitFor();
    await click("Tongue");
    await p.locator("canvas[data-target=tongue]").waitFor();
    const atTongue = await pose();
    await click("Taste bud");
    await clock.waitFor();
    await clock.fill("27");
    await click("At pore");
    await p.locator("canvas[data-extent=taste-pore]").waitFor();
    const atPore = await pose();
    await click("Sugar");
    await p.locator("canvas[data-target=sugar]").waitFor();
    assert.equal(await pose(), atPore);
    await click("Sugar");
    await click("At nerve");
    await p.locator("canvas[data-extent=taste-fiber]").waitFor();
    const atNerve = await pose();
    assert.notEqual(atNerve, atPore);
    await clock.fill("61");
    await click("Hold ATP");
    await heading("A quiet nerve");
    assert.equal(await pose(), atNerve);
    assert.equal(await clock.inputValue(), "61");
    await click("Sensory nerve");
    await p.locator("canvas[data-target=fiber]").waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    const q = new URL(saved).searchParams;
    assert.match(q.get("view")!, /^taste-bud~.*~fiber~held$/);
    assert.equal(q.get("angle"), "taste-fiber");
    await p.keyboard.press("Escape");
    await click("Back to flavor");
    await p.locator("canvas[data-tissue=flavor][data-target=tongue]").waitFor();
    assert.equal(await pose(), atTongue);
    assert.equal(await back.inputValue(), "71");
    assert.equal(await p.locator(".flavorDial [data-sensing=true]").count(), 1);
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-target=fiber][data-extent=taste-fiber]").waitFor();
    assert.equal(await clock.inputValue(), "61");
    await click("Restore ATP");
    await click("Whole bud");
    await p.locator("canvas[data-extent=taste-bud]").waitFor();
    assert.equal(await canvas.getAttribute("data-target"), "fiber");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=flavor~chew!body~~pinched&phase=.71&cut=100&still=1&pose=.9922471,.0773953,.0972402,0,0,0&angle=surface",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas"),
      pose = () => canvas.getAttribute("data-camera");
    const clock = p.getByLabel("Scrub smell"),
      back = p.getByLabel("Scrub flavor");
    await back.waitFor();
    await click("Smell lining");
    await p.locator("canvas[data-target=smell]").waitFor();
    const rootPose = await pose();
    await click("Smell cells");
    await clock.waitFor();
    await heading("An interrupted breath");
    await clock.fill("46");
    await click("At cilia");
    await p.locator("canvas[data-extent=cilia]").waitFor();
    const fromAir = await pose();
    await click("Cilia");
    await p.locator("canvas[data-target=cilia]").waitFor();
    assert.equal(await pose(), fromAir);
    await click("Open nose");
    await p.getByRole("button", { name: "Pinch nose", exact: true }).waitFor();
    assert.equal(await pose(), fromAir);
    assert.equal(await clock.inputValue(), "46");
    await click("At bone");
    await p.locator("canvas[data-extent=cribriform]").waitFor();
    assert.notEqual(await pose(), fromAir);
    await clock.fill("81");
    await click("Nerve fibers");
    await p.locator("canvas[data-target=axon]").waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to flavor");
    await p.locator("canvas[data-tissue=flavor][data-target=smell]").waitFor();
    assert.equal(await pose(), rootPose);
    assert.equal(await back.inputValue(), "71");
    assert.equal(await p.locator(".flavorDial [data-sensing=true]").count(), 2);
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-target=axon][data-extent=cribriform]").waitFor();
    assert.equal(await clock.inputValue(), "81");
    await click("Pinch nose");
    await click("Back to flavor");
    await p.locator("canvas[data-target=smell]").waitFor();
    await back.fill("71");
    await p.locator('.flavorDial [aria-label="Smell quiet"]').waitFor();
    assert.equal(await p.locator(".flavorDial [data-sensing=true]").innerText(), "Sweet");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=75&still=1");
    await ready();
    const find = p.getByLabel("Search activities"),
      picker = p.getByLabel("Inspect an organ");
    const search = async (q: string) => {
      await click("Explore");
      await click("This experiment");
      await find.fill(q);
    };
    await search("taste bud");
    const bud = p.locator(".explorer .destination").filter({ hasText: "Inside a taste bud" });
    await bud.click();
    await p.getByLabel("Scrub sweetness").waitFor();
    assert.equal(
      await picker.evaluate((el: HTMLSelectElement) => el.selectedOptions[0].textContent),
      "Tongue",
    );
    await click("Explore Tongue activities");
    const list = p.locator(".explorer.fromSelection");
    await list
      .locator(".destination[aria-current=location]")
      .filter({ hasText: "Inside a taste bud" })
      .waitFor();
    await list.getByRole("button", { name: /How does smell work/ }).click();
    await p.getByLabel("Scrub smell").waitFor();
    assert.equal(await picker.evaluate((el: HTMLSelectElement) => el.selectedOptions[0].textContent), "Nose");
    await click("Pinch nose");
    await click("Explore Nose activities");
    await list.getByRole("button", { name: /Taste with your nose pinched/ }).click();
    await p.getByLabel("Scrub flavor").waitFor();
    await p.getByRole("button", { name: "Open nose", exact: true }).waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("t"), "75");
    await p.keyboard.press("Escape");
    await click("Paths");
    const board = p.getByRole("group", { name: "Follow a process" });
    await board.getByRole("button", { name: "Protein" }).click();
    await click("Open watch pepsin cut");
    await p.getByLabel("One pepsin cut").waitFor();
    await click("Link to this view");
    const share = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(share.searchParams.get("path"), "Protein.pepsin");
    assert.equal(share.searchParams.get("t"), "75");
    await p.keyboard.press("Escape");
    await click("Next stop");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await p.goto(url + "?case=meal&dose=75&t=75&still=1");
    await ready();
    await search("peptide bond");
    assert.equal(await p.locator(".explorer [data-scene=stomach-pepsin]").count(), 0);
    await click("Examples");
    await p.locator(".explorer [data-scene=stomach-pepsin]").waitFor();
    await click("Close explorer");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=75&still=1");
    await ready();
    await click("Paths");
    const options = p.getByRole("group", { name: "Follow a process" });
    await options.getByRole("button", { name: "Flavor", exact: true }).click();
    const trail = p.getByRole("navigation", { name: "Following a path" });
    const bind = p.getByLabel("Scrub flavor"),
      clock = p.getByLabel("Scrub sweetness");
    await click("Open compare both senses");
    await bind.waitFor();
    await bind.fill("71");
    await click("Pinch nose");
    await heading("Still sweet");
    assert.match(await trail.innerText(), /Flavor.*2 of 4/);
    await click("Next stop");
    await clock.waitFor();
    await clock.fill("61");
    await click("At nerve");
    await p.locator("canvas[data-extent=taste-fiber]").waitFor();
    await click("Hold ATP");
    await click("Sensory nerve");
    await p.locator("canvas[data-target=fiber]").waitFor();
    await click("Next stop");
    await p.getByLabel("Scrub smell").waitFor();
    await heading("An interrupted breath");
    assert.match(await trail.innerText(), /Flavor.*4 of 4/);
    await click("Open nose");
    await click("Previous stop");
    await p.locator("canvas[data-target=fiber][data-extent=taste-fiber]").waitFor();
    await p.getByRole("button", { name: "Restore ATP", exact: true }).waitFor();
    assert.equal(await clock.inputValue(), "61");
    await click("Previous stop");
    await bind.waitFor();
    await p.getByRole("button", { name: "Pinch nose", exact: true }).waitFor();
    assert.equal(await bind.inputValue(), "71");
    await click("Link to this view");
    const share = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(share.searchParams.get("t"), "75");
    assert.equal(share.searchParams.get("path"), "Flavor.2");
    await p.goto(share.href);
    await ready();
    await bind.waitFor();
    assert.match(await trail.innerText(), /Flavor.*2 of 4/);
    await click("Leave path");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48");
    await ready();
    const layers = p.getByRole("navigation", { name: "Body layers" });
    await layers.getByRole("button", { name: "Nerves", exact: true }).click();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=nerves]"),
      clock = p.getByLabel("Toe signal", { exact: true });
    await clock.fill("78");
    await cv.waitFor();
    await p.locator("canvas[data-extent=nerve-body]").waitFor();
    await cv.evaluate(async (el) => {
      // Wait for the entrance animation before measuring the projected calf.
      await Promise.all(
        el
          .getAnimations({ subtree: false })
          .filter((a) => a.effect?.getTiming().iterations === 1)
          .map((a) => a.finished.catch(() => {})),
      );
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    });
    await p.waitForFunction(() => {
      const c = document.querySelector("canvas[data-tissue=nerves]");
      return !!c && Math.abs(c.getBoundingClientRect().width - c.clientWidth) < 0.5;
    });
    const pose = async () => [await cv.getAttribute("data-camera"), await cv.boundingBox()];
    const inPlace = await pose();
    const sel = p.getByLabel("Inspect a nerve", { exact: true });
    assert.equal(await sel.locator("option").count(), 247);
    const box = (await cv.boundingBox())!;
    // Aim at the centre of the tibial trunk. The narrower sural
    // branch is also visible a few pixels medial to this position.
    await cv.click({ position: { x: box.width * 0.5 + box.height * 0.0485, y: box.height * 0.8 } });
    await p.locator("canvas[data-target=left-tibial-nerve]").waitFor();
    await heading("Left tibial nerve");
    assert.deepEqual(await pose(), inPlace);
    await click("Stop in calf");
    await p.locator('input[aria-valuetext="Stopped in calf"]').waitFor();
    await click("Right foot");
    await sel.selectOption("right-sciatic-nerve");
    await heading("Right sciatic nerve");
    assert.deepEqual(await pose(), inPlace);
    await click("Close-up");
    await p.locator("canvas[data-extent=nerve-on-right-sciatic-nerve]").waitFor();
    assert.notDeepEqual(await pose(), inPlace);
    assert.equal(await clock.inputValue(), "78");
    await click("Link to this view");
    const link = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(link.searchParams.get("view"), "nerves~body~right-sciatic-nerve~right-held");
    await p.goto(link.href);
    await ready();
    await clock.waitFor();
    await p.locator("canvas[data-extent=nerve-on-right-sciatic-nerve]").waitFor();
    assert.equal(await clock.getAttribute("aria-valuetext"), "Stopped in calf");
    await click("Let through");
    await p.locator('input[aria-valuetext="Crossed"]').waitFor();
    await click("Full body");
    await click("Clear");
    await p.getByLabel("Nerve viewpoint").selectOption("nerve-sole");
    await p.locator('canvas[data-extent="nerve-sole~right"]').waitFor();
    await clock.fill("9");
    await click("Follow finger");
    await p.getByLabel("Touch signal", { exact: true }).waitFor();
    await click("Back to nerves");
    await cv.waitFor();
    assert.equal(await clock.inputValue(), "9");
    await click("Back to Body");
    await layers.getByRole("button", { name: "Organs", exact: true, pressed: true }).waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.975&still=1&angle=nerve-body&pose=.11,.015,.994,0,0,0",
    );
    await ready();
    const track = p.getByLabel("Toe signal", { exact: true }),
      chooseSpot = p.getByLabel("Nerve viewpoint");
    const cv = p.locator("canvas[data-tissue=nerves]");
    await cv.waitFor();
    const lit = (id: string) =>
      p
        .locator('.touchTag[data-point="' + id + '"][data-lit=true]')
        .first()
        .waitFor();
    await lit("cortex");
    const camera = () => cv.getAttribute("data-camera");
    const full = await camera();
    await click("Inspect right cortex");
    await heading("Foot area of touch cortex");
    assert.equal(await camera(), full);
    await click("Clear");
    await click("Right foot");
    await p.getByRole("button", { name: "Inspect left cortex" }).waitFor();
    await lit("cortex");
    const active = await p.locator(".touchTag[data-point=cortex]").boundingBox();
    const box = await cv.boundingBox();
    assert.ok(active && box && active.x > box.x + 0.55 * box.width);
    assert.equal(await camera(), full);
    assert.equal(await track.getAttribute("aria-valuetext"), "left cortex");
    await chooseSpot.selectOption("nerve-cross");
    await track.fill("79");
    await lit("crossing");
    assert.equal(await track.getAttribute("aria-valuetext"), "Crossed");
    const before = await camera();
    await click("Stop in calf");
    assert.equal(await track.getAttribute("aria-valuetext"), "Stopped in calf");
    assert.equal(await camera(), before);
    await click("Let through");
    await chooseSpot.selectOption("nerve-cortex");
    await track.fill("89");
    await lit("relay");
    await click("Inspect thalamus");
    await heading("Thalamus");
    await click("Link to this view");
    const link = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(link.searchParams.get("angle"), "nerve-cortex");
    await p.goto(link.href);
    await ready();
    await lit("relay");
    await heading("Thalamus");
    assert.equal(await track.inputValue(), "89");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=brain&view=nerves~body&phase=.33&still=1&angle=nerve-cortex&pose=-.16,.42,-.92,0,0,0",
    );
    await ready();
    const toe = p.getByLabel("Toe signal", { exact: true }),
      axon = p.getByLabel("Scrub nerve impulse");
    await toe.waitFor();
    await click("Inside nerve");
    await axon.waitFor();
    const cv = p.locator("canvas[data-tissue=axon]");
    await cv.waitFor();
    const cut = p.getByLabel("Open nerve layers"),
      scope = p.getByLabel("Nerve magnification");
    await cut.fill("30");
    await axon.fill("52");
    await cut.fill("97");
    await scope.selectOption("axon-bundle");
    await p.locator("canvas[data-extent=axon-bundle]").waitFor();
    await click("See node");
    await p.locator("canvas[data-extent=axon-node]").waitFor();
    const camera = () => cv.getAttribute("data-camera");
    const here = await camera();
    await click("Inspect channels");
    await heading("Channels");
    assert.equal(await camera(), here);
    await click("Block node");
    await p.locator('[aria-valuetext="Pulse lost"]').waitFor();
    assert.equal(await axon.inputValue(), "52");
    assert.equal(await camera(), here);
    await click("Link to this view");
    const link = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(link.searchParams.get("angle"), "axon-node");
    assert.equal(link.searchParams.get("cut"), "97");
    assert.match(link.searchParams.get("view")!, /left-held~gates/);
    await p.goto(link.href);
    await ready();
    await axon.waitFor();
    await p.locator('[aria-valuetext="Pulse lost"]').waitFor();
    await click("See body effect");
    await toe.waitFor();
    await p.locator('[aria-valuetext="Stopped in calf"]').waitFor();
    assert.equal(await toe.inputValue(), "98");
    await click("Inside nerve");
    await click("Restore node");
    await click("Back to nerves");
    await p.locator('[aria-valuetext="right cortex"]').waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&angle=surface&pose=.274,.014,.961,0,0,0&phase=.74972&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const frame = () => cv.getAttribute("data-stride"),
      here = () => cv.getAttribute("data-camera");
    await p.locator('canvas[data-stride="0.74972"]').waitFor();
    await p.waitForTimeout(450);
    const c = (await cv.boundingBox())!,
      pose = await here(),
      x = c.x + c.width * 0.5 - c.height * 0.049,
      y = c.y + c.height * 0.617;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Right vastus medialis");
    await p.locator("canvas[data-part=FJ1443]").waitFor();
    assert.equal(await here(), pose);
    await click("Resume motion");
    await p.waitForTimeout(500);
    assert.equal(await frame(), "0.74972", "An inspection holds this step while the heart keeps beating");
    await click("Link to this view");
    const share = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(share.searchParams.get("phase"), "0.74972");
    assert.equal(share.searchParams.get("view"), "FJ1443");
    await p.goto(share.href);
    await ready();
    await heading("Right vastus medialis");
    await p.locator('canvas[data-stride="0.74972"]').waitFor();
    await click("Enter muscles");
    await click("Close-up");
    const posed = p.locator('canvas[data-extent=close][data-stride="0.74972"]');
    await posed.waitFor();
    const close = await here();
    assert.notEqual(close, pose);
    await click("Show walking example");
    await p.locator("canvas[data-extent=close]:not([data-stride])").waitFor();
    assert.notEqual(await here(), close);
    await click("Show walking example");
    await posed.waitFor();
    assert.equal(await here(), close);
    await click("Link to this view");
    const detail = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(detail.searchParams.get("angle"), "close");
    assert.equal(detail.searchParams.get("phase"), "0.74972");
    await p.keyboard.press("Escape");
    await click("Back to body");
    await p.locator('canvas[data-stride="0.74972"]').waitFor();
    assert.equal(await here(), pose);
    await click("Show all");
    await p.locator(".muscleChoice").getByRole("button", { name: "Full body", exact: true }).click();
    await click("Resume motion");
    await p.locator('canvas[data-stride]:not([data-stride="0.74972"])').waitFor();
    await click("See recovery · 20:30");
    await p.locator("canvas[data-camera]:not([data-stride])").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&angle=surface&pose=.274,.014,.961,0,0,0&phase=.74972&still=1&organ=muscle&scope=body&view=FJ1443",
    );
    await ready();
    await heading("Right vastus medialis");
    const list = p.locator(".explorer.fromSelection");
    const toe = list.getByRole("button", { name: /Follow a toe signal/ });
    const axon = list.getByRole("button", { name: /Open a nerve/ });
    await click("Explore Muscles activities");
    await toe.click();
    const impulse = p.getByLabel("Toe signal", { exact: true });
    await impulse.waitFor();
    await click("Right foot");
    await click("Stop in calf");
    await p.getByLabel("Inspect a nerve").selectOption("right-tibial-nerve");
    await click("Explore Nervous system activities");
    await list
      .locator(".destination[aria-current=location]")
      .filter({ hasText: "Follow a toe signal" })
      .waitFor();
    assert.equal(
      await list
        .locator(".destination")
        .filter({ hasText: /Light|Hearing/ })
        .count(),
      0,
    );
    await axon.click();
    await p.getByLabel("Scrub nerve impulse").waitFor();
    await p.getByRole("button", { name: "Restore node", exact: true }).waitFor();
    await click("Explore Tibial nerve activities");
    await toe.click();
    await impulse.waitFor();
    assert.equal(await p.getByLabel("Inspect a nerve").inputValue(), "right-tibial-nerve");
    assert.equal(
      await p.getByRole("button", { name: "Right foot", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
    await click("Let through");
    await click("Explore");
    await p.getByLabel("Search activities").fill("myelin");
    await p.locator(".explorer .destination").filter({ hasText: "Open a nerve" }).waitFor();
    await p.keyboard.press("Escape");
    await click("Link to this view");
    const shared = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(shared.searchParams.get("t"), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=24&organ=stomach&view=antrum~cutaway!!bite-1~bite-1&phase=.52&still=1&angle=at-bite-1&pose=0,.605,.796,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=at-bite-1][data-target=bite-1]"),
      time = p.getByLabel("Experiment time");
    await cv.waitFor();
    const phase = p.getByLabel("Scrub stomach contraction");
    const show = async (i: number) => {
      await time.fill(String(i));
      await p.waitForTimeout(490);
      assert.equal(await phase.inputValue(), "52");
      return cv.screenshot();
    };
    const soft = await show(24);
    assert.match(await p.locator(".intro p").first().innerText(), /Flakes/);
    assert.ok(!soft.equals(await show(2)));
    const smaller = await show(36);
    assert.ok(!smaller.equals(soft));
    const again = await show(24);
    assert.ok(again.equals(soft), "Rewinding restores the same material");
    await phase.fill("72");
    await p.waitForTimeout(440);
    assert.ok(!soft.equals(await cv.screenshot()));
    assert.equal(await time.inputValue(), "24");
    await click("Face outlet");
    await click("Back to cutaway");
    await p.locator("canvas[data-target=bite-1][data-tissue=cutaway]").waitFor();
    assert.equal(await time.inputValue(), "24");
    assert.equal(await phase.inputValue(), "72");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=24&organ=stomach&view=antrum~cutaway!!bite-1~bite-1&phase=.68&still=1&angle=at-bite-1&pose=0,.605,.796,0,0,0",
    );
    await ready();
    await click("Watch sorting");
    const ring = p.locator("canvas[data-extent=pylorus]");
    const clock = p.getByLabel("Experiment time"),
      wave = p.getByLabel("Scrub stomach contraction");
    await ring.waitFor();
    await p.waitForTimeout(1570);
    assert.equal(await wave.inputValue(), "68");
    const position = await ring.getAttribute("data-camera");
    await click("Coarse piece");
    await p.locator("canvas[data-target=coarse]").waitFor();
    await wave.fill("92");
    await p.waitForTimeout(470);
    const rebound = await ring.screenshot();
    await wave.fill("68");
    await p.waitForTimeout(440);
    assert.ok(!rebound.equals(await ring.screenshot()));
    await click("Small flake");
    await p.locator("canvas[data-target=flake]").waitFor();
    await p.waitForTimeout(460);
    assert.equal(await ring.getAttribute("data-camera"), position);
    await click("Follow food");
    await p.locator("canvas[data-extent=one-portion][data-target=flake]").waitFor();
    assert.match((await p.getByLabel("Follow one portion").getAttribute("aria-valuetext"))!, /open pylorus/);
    await click("Reach the duct opening");
    await click("Cross the pylorus");
    await click("Back inside stomach");
    await p.locator("canvas[data-target=bite-1][data-extent=at-bite-1]").waitFor();
    assert.equal(await clock.inputValue(), "24");
    assert.equal(await wave.inputValue(), "68");
    await clock.fill("0");
    await ready();
    assert.equal(await p.getByRole("button", { name: "Watch sorting" }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~~villus-5673&angle=gut-tip-wall&pose=.2105,.2009,.9569,0,0,0&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=gut-tip-wall]"),
      open = p.getByLabel("Open selected villus");
    await cv.waitFor();
    await p.waitForTimeout(670);
    const pose = () => cv.getAttribute("data-camera"),
      start = await pose();
    const full = await cv.screenshot();
    await open.fill("0");
    await p.waitForTimeout(550);
    assert.ok(!full.equals(await cv.screenshot()));
    await open.fill("100");
    await p.waitForTimeout(550);
    const b = (await cv.boundingBox())!;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(b.x + 0.5 * b.width, b.y + 0.5 * b.height);
    else await p.mouse.click(b.x + 0.5 * b.width, b.y + 0.5 * b.height);
    await heading("Central lacteal");
    assert.equal(await pose(), start);
    await click("Blood");
    await heading("Blood capillaries");
    await p.waitForTimeout(420);
    assert.equal(await pose(), start);
    await click("Lymph");
    await heading("Central lacteal");
    await open.fill("83");
    await p.waitForTimeout(310);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("cut"), "83");
    await p.keyboard.press("Escape");
    await click("Follow uptake");
    await heading("Food fat at the lining");
    const local = p.locator("canvas[data-extent=gut-contact-wall][data-target=villus-5673]");
    await local.waitFor();
    const phase = p.getByLabel("Scrub contact");
    await phase.fill("72");
    const material = p.getByLabel("Follow at the lining");
    await material.selectOption("glucose");
    await heading("Glucose at the lining");
    await local.waitFor();
    assert.equal(await phase.inputValue(), "72");
    await material.selectOption("fat");
    await click("Example section");
    await heading("Food fat into lymph");
    await click("Back inside");
    await heading("Food fat at the lining");
    await local.waitFor();
    assert.equal(await phase.inputValue(), "72");
    await click("Travel with it");
    await p.locator("canvas[data-extent=gut-contact-track-wall][data-target=villus-5673]").waitFor();
    await click("Link to this view");
    const trip = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to selected villus");
    await heading("Central lacteal");
    await cv.waitFor();
    assert.equal(await open.inputValue(), "83");
    await click("Back to lining");
    await p.locator("canvas[data-extent=gut-lining][data-target=villus-5673]").waitFor();
    await click("Inside this villus");
    await heading("Selected villus");
    await cv.waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(trip);
    await ready();
    await p.locator("canvas[data-extent=gut-contact-track-wall][data-target=villus-5673]").waitFor();
    assert.equal(await phase.inputValue(), "72");
    await click("Back to selected villus");
    await heading("Central lacteal");
    await cv.waitFor();
    assert.equal(await open.inputValue(), "83");
    await p.goto(saved);
    await ready();
    await cv.waitFor();
    await heading("Central lacteal");
    assert.equal(await open.inputValue(), "83");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel&still=1&phase=.46");
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await click("Where food crosses");
    await heading("Glucose at the lining");
    const phase = p.getByLabel("Scrub contact"),
      material = p.getByLabel("Follow at the lining");
    await phase.fill("8");
    await p.waitForTimeout(790);
    const start = await cv.screenshot();
    await phase.fill("74");
    await p.waitForTimeout(540);
    const inBlood = await cv.screenshot();
    assert.ok(!inBlood.equals(start));
    const angle = await cv.getAttribute("data-camera");
    await material.selectOption("fat");
    await heading("Food fat at the lining");
    await p.waitForTimeout(385);
    assert.equal(await phase.inputValue(), "74");
    assert.equal(await cv.getAttribute("data-camera"), angle);
    assert.ok(!inBlood.equals(await cv.screenshot()));
    await click("At cell scale");
    await heading("Food fat into lymph");
    await click("Back inside");
    await heading("Food fat at the lining");
    assert.equal(await phase.inputValue(), "74");
    await material.selectOption("amino");
    await heading("Amino acid at the lining");
    await phase.fill("37");
    await click("Link to this view");
    const url2 = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(url2);
    await ready();
    await heading("Amino acid at the lining");
    assert.equal(await phase.inputValue(), "37");
    await click("Back to folds");
    await p.locator('canvas[data-extent="gut-passage"]').waitFor();
    const time = p.getByLabel("Experiment time");
    assert.equal(await time.inputValue(), "48");
    await time.fill("0");
    await p.waitForTimeout(530);
    assert.equal(await p.getByRole("button", { name: "Where food crosses" }).count(), 0);
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=gut&view=tunnel~tunnel~uptake~water&angle=gut-contact&phase=.08&pose=.21,.2,.957,0,0,0&still=1",
    );
    await ready();
    await heading("Water at the lining");
    await phase.fill("73");
    assert.equal(await material.count(), 0);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&still=1");
    await ready();
    const go = (label: string) => p.getByRole("button", { name: "Go inside · " + label, exact: true });
    await go("Sugar uptake").waitFor();
    await click("Protein");
    await go("Amino acid").waitFor();
    await click("Fat");
    await go("Fat uptake").click();
    await heading("Food fat at the lining");
    const time = p.getByLabel("Experiment time");
    await p.waitForFunction(() => new URL(location.href).searchParams.get("trace") === "stomachFat");
    await click("Paths");
    const board = p.locator(".pathsPanel");
    await board.locator("[aria-current=step][aria-label='Open fat uptake']").waitFor();
    await click("Close paths");
    await click("Back to folds");
    await p.locator('canvas[data-extent="gut-passage"]').waitFor();
    assert.equal(await time.inputValue(), "48");
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=0&still=1");
    await ready();
    await go("Gut lining").waitFor();
    assert.equal(await go("Sugar uptake").count(), 0);
    await time.fill("52");
    await go("Sugar uptake").click();
    await heading("Glucose at the lining");
    await p.waitForFunction(() => new URL(location.href).searchParams.get("t") === "52");
    await p.goto(url + "?case=drink&dose=600&t=48&still=1");
    await ready();
    await click("Paths");
    await click("Open water uptake");
    await heading("Water at the lining");
    await click("Next stop");
    await p.locator('canvas[data-tissue="villus"]').waitFor();
    assert.equal(await time.inputValue(), "48");
    await click("Previous stop");
    await heading("Water at the lining");
    await p.waitForFunction(() => new URL(location.href).searchParams.get("path") === "Water.contact");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.775&still=1&angle=in-lv-mitral&cut=93&pose=.498348,-.496996,.710383,0,0,0",
    );
    await ready();
    const dial = p.locator(".chamberDial"),
      rate = dial.locator(".valveRates b");
    const beat = p.getByLabel("Scrub one heartbeat");
    const seat = p.getByLabel("Heart viewpoint");
    const cv = p.locator("canvas[data-tissue=chambers]");
    const changing = async (k: string, open: boolean) => {
      await p.waitForFunction(
        ([v, pos]) => {
          const el = document.querySelector(".chamberDial");
          const n = Number(el?.querySelector(".valveRates b")?.textContent);
          return el?.getAttribute("data-valve") === v && (pos ? n > 0 : n === 0);
        },
        [k, open],
      );
    };
    await changing("mitral", true);
    const initial = await rate.innerText();
    const before = await cv.getAttribute("data-camera");
    const entering = await cv.screenshot();
    await click("Ejection");
    await changing("mitral", false);
    const shut = await cv.screenshot();
    assert.ok(!entering.equals(shut));
    assert.equal(await cv.getAttribute("data-camera"), before);
    const phase = await beat.inputValue();
    await seat.selectOption("in-lv-aortic");
    await changing("aortic", true);
    assert.equal(await beat.inputValue(), phase);
    await click("Filling");
    await changing("aortic", false);
    await seat.selectOption("in-la-mitral");
    await beat.fill("775");
    await changing("mitral", true);
    assert.equal(await rate.innerText(), initial);
    await seat.selectOption("in-rv-tricuspid");
    await changing("tricuspid", true);
    await click("Ejection");
    await changing("tricuspid", false);
    await seat.selectOption("in-rv-pulmonary");
    await changing("pulmonary", true);
    await click("Filling");
    await changing("pulmonary", false);
    await click("Back to section");
    await p.getByLabel("Open the heart wall").waitFor();
    assert.equal(await rate.count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.24&still=1&angle=in-lv-aortic&cut=93&pose=0.514718,-0.854339,0.071900,0,0,0",
    );
    await ready();
    const seat = p.getByLabel("Heart viewpoint"),
      beat = p.getByLabel("Scrub one heartbeat");
    const cv = p.locator(".bodyScene canvas"),
      rate = p.locator(".flowRates b").first();
    const at = (name: string) => p.locator('canvas[data-extent="' + name + '"]').waitFor();
    for (const [before, after] of [
      ["in-lv-aortic", "aortic-root"],
      ["in-rv-pulmonary", "pulmonary-root"],
      ["in-rv-tricuspid", "in-ra-tricuspid"],
      ["in-lv-mitral", "in-la-mitral"],
    ]) {
      const out = after.endsWith("-root");
      await seat.selectOption(before);
      await at(before);
      const phase = out ? "231" : "742";
      await beat.fill(phase);
      await p.locator('.chamberDial[data-phase="0.' + phase + '"]').waitFor();
      const flow = await rate.innerText();
      assert.ok(+flow > 0);
      const eye = await cv.getAttribute("data-camera");
      await click("Other side");
      await at(after);
      assert.equal(await beat.inputValue(), phase);
      assert.equal(await rate.innerText(), flow);
      assert.notEqual(eye, await cv.getAttribute("data-camera"));
      if (out) {
        await click("Link to this view");
        const link = await p.getByLabel("View link", { exact: true }).inputValue();
        assert.equal(Number(new URL(link).searchParams.get("beat")) * 1000, +phase);
        await p.goto(link);
        await ready();
        await at(after);
        await p.locator('.chamberDial[data-phase="0.' + phase + '"]').waitFor();
        assert.equal(await beat.inputValue(), phase);
      }
      await click(out ? "Back to chambers" : "Other side");
      await at(before);
      assert.equal(await seat.inputValue(), before);
      assert.equal(await beat.inputValue(), phase);
      assert.equal(await rate.innerText(), flow);
    }
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=face&scope=body&still=1&angle=body-head&pose=0,.0149983,.9998875,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      menu = p.getByLabel("Face & throat structures");
    await p.locator('canvas[data-extent="body-head"][data-camera]').waitFor();
    const camera = await cv.getAttribute("data-camera");
    const tap = async (x: number, y: number, name: string) => {
      const b = (await cv.boundingBox())!,
        u = b.x + b.width / 2 + x * b.height,
        v = b.y + y * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await p.locator('canvas[data-part="surface~face-' + name + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await menu.inputValue(), "surface~face-" + name);
    };
    await tap(0.104, 0.572, "left-eye");
    await heading("Left eye");
    await tap(-0.106, 0.572, "right-eye");
    await tap(0, 0.79, "lips");
    await tap(-0.228, 0.58, "right-ear");
    await menu.selectOption("surface~face-left-drain");
    await heading("Left tear drainage");
    await click("Enter face & throat");
    const entered = p.locator(".outerPick select");
    await entered.waitFor();
    assert.equal(await entered.inputValue(), "surface~face-left-drain");
    const here = await cv.getAttribute("data-camera");
    await click("Isolate");
    await p.locator('canvas[data-part="surface~face-left-drain~solo"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), here);
    await click("In context");
    await click("Close-up");
    await click("Back to position");
    await click("Back to body");
    await p.locator('canvas[data-extent="body-head"][data-part="surface~face-left-drain"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=face&scope=body&still=1&angle=body-head&pose=0,.0149983,.9998875,0,0,0&view=surface~face-left-eye",
    );
    await ready();
    const menu = p.getByLabel("Face & throat structures"),
      cv = p.locator(".bodyScene canvas");
    const back = p.locator(".depthBack[aria-label='Back to face']");
    await p.locator("canvas[data-extent=body-head][data-part='surface~face-left-eye']").waitFor();
    const head = await cv.getAttribute("data-camera");
    for (const [part, label, name] of [
      ["left-eye", "Shine a light", "Why do both pupils shrink?"],
      ["right-ear", "Sound path", "How does sound reach fluid?"],
      ["molars", "Grind food", "Back teeth"],
      ["flap", "Watch it fold", "Epiglottis"],
      ["tongue", "Taste a bite", "Tongue"],
    ]) {
      const site = "surface~face-" + part;
      await menu.selectOption(site);
      await click(label);
      await back.waitFor();
      await heading(name);
      if (part === "left-eye")
        await p.getByRole("button", { name: "Left light", exact: true }).first().waitFor();
      if (part === "flap") await p.locator('canvas[data-extent="throat"]').waitFor();
      if (part === "tongue") {
        await click("Taste bud");
        await p.locator(".depthBack[aria-label='Back to flavor']").waitFor();
        await click("Back to flavor");
      }
      await back.click();
      await p.locator('canvas[data-extent="body-head"][data-part="' + site + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), head);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
    await click("Enter face & throat");
    await click("Isolate");
    await menu.selectOption("surface~face-nose~solo");
    await click("Smell a bite");
    await back.waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await back.click();
    await p.locator("canvas[data-part='surface~face-nose~solo']").waitFor();
    assert.equal(await menu.inputValue(), "surface~face-nose~solo");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=face&scope=body&still=1&angle=body-head&pose=0,.0149983,.9998875,0,0,0&view=surface~face-left-gland",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-part='surface~face-left-gland'][data-extent=body-head]").waitFor();
    const start = await cv.getAttribute("data-camera");
    await click("Follow tears");
    const bar = p.getByLabel("Scrub tear flow");
    await bar.fill("89");
    await p.locator('canvas[data-extent="tear-path"]').waitFor();
    await heading("Where tears go");
    const view = await cv.getAttribute("data-camera");
    await click("Close drains");
    await heading("When tears spill");
    assert.equal(await bar.inputValue(), "89");
    assert.equal(await cv.getAttribute("data-camera"), view);
    await click("At eye");
    await bar.fill("32");
    await p.locator('canvas[data-extent="tear-eye"]').waitFor();
    await click("Lids");
    await heading("Lids");
    await click("Lids");
    await heading("When tears spill");
    await click("At duct");
    await p.locator('canvas[data-extent="tear-duct"]').waitFor();
    await click("Tear duct");
    await heading("Tear duct");
    await click("Tear duct");
    await click("Full path");
    await p.locator('canvas[data-extent="tear-path"]').waitFor();
    await click("Back to face");
    await p.locator("canvas[data-part='surface~face-left-gland'][data-extent=body-head]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.getByLabel("Face & throat structures").selectOption("surface~face-right-drain");
    await click("Follow tears");
    await bar.fill("84");
    await click("Close drains");
    await click("At duct");
    await p.locator('canvas[data-extent="tear-duct"]').waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.ok(new URL(saved).searchParams.get("view")?.includes("right-drain"));
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-extent="tear-duct"]').waitFor();
    await heading("When tears spill");
    assert.equal(await bar.inputValue(), "84");
    await click("Open drains");
    await heading("Where tears go");
  }
  {
    if (p.viewportSize()!.width > 1000) {
      await p.goto(url + "?case=run&dose=60&t=48");
      await ready();
      const tag = p.locator('.tag[aria-label="Face & throat"]');
      await click("Show all organ labels");
      await tag.click();
      await p.getByLabel("Face & throat structures").waitFor();
      await heading("Face & throat");
    }
    await p.goto(
      url + "?case=meal&food=mixed&dose=75&t=48&organ=face&angle=surface&pose=0,.0149983,.9998875,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator('canvas[data-extent="surface"][data-camera]').waitFor();
    const start = await cv.getAttribute("data-camera");
    await p.locator(".outerPick select").selectOption("surface~face-right-lid");
    await heading("Right eyelids");
    await p.locator('canvas[data-part="surface~face-right-lid"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Follow tears");
    await heading("Where tears go");
    await click("Back to face");
    await p.locator('canvas[data-part="surface~face-right-lid"]').waitFor();
    await heading("Right eyelids");
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url + "?case=meal&food=mixed&dose=75&t=48&organ=face&angle=surface&pose=.8179,-.008,.5753,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      menu = p.getByLabel("Face & throat structures");
    await p.locator("canvas[data-extent=surface][data-camera]").waitFor();
    const start = await cv.getAttribute("data-camera");
    assert.equal(await menu.locator("optgroup").count(), 7);
    await menu.selectOption("surface~face-left-masseter");
    await heading("Left masseter");
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Beneath");
    await heading("Face & throat");
    assert.equal(await menu.locator("option").count(), 32);
    assert.equal(await menu.inputValue(), "");
    await menu.selectOption("surface~face-molars~beneath");
    await heading("Molars");
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Grind food");
    await heading("Back teeth");
    await click("Back to face");
    await p.locator('canvas[data-part="surface~face-molars~beneath"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("In context");
    await menu.selectOption("surface~face-left-parotid-duct");
    await click("Add saliva");
    await heading("Saliva");
    await click("Back to face");
    await p.locator('canvas[data-part="surface~face-left-parotid-duct"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), start);
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&view=ZA-left-masseter&still=1");
    await ready();
    await heading("Left masseter");
    await p.locator('canvas[data-part="ZA-left-masseter"]').waitFor();
    const whole = await cv.getAttribute("data-camera");
    await p.getByLabel("Inspect one structure").selectOption("ZA-right-temporalis");
    await heading("Right temporalis");
    assert.equal(await cv.getAttribute("data-camera"), whole);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=face&angle=surface&pose=.8179,-.008,.5753,0,0,0&view=surface~face-left-masseter",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-part='surface~face-left-masseter'][data-camera]").waitFor();
    const face = await cv.getAttribute("data-camera");
    await click("Watch chewing");
    await p.locator("canvas[data-extent=cheek][data-target=masseter]").waitFor();
    const bar = p.getByLabel("Scrub chewing");
    await bar.fill("8");
    const jaw = await cv.getAttribute("data-camera");
    await click("Show step");
    assert.equal(await bar.inputValue(), "20");
    await click("Temporalis");
    await heading("Temporalis");
    assert.equal(await cv.getAttribute("data-camera"), jaw);
    await click("At teeth");
    await p.locator("canvas[data-tissue=chew]:not([data-extent=cheek])").waitFor();
    assert.equal(await bar.inputValue(), "20");
    await click("Saliva");
    await bar.fill("56");
    await click("Jaw muscles");
    await heading("Saliva");
    await p.locator("canvas[data-extent=cheek][data-target=saliva]").waitFor();
    assert.equal(await bar.inputValue(), "56");
    await click("Back to face");
    await p.locator("canvas[data-part='surface~face-left-masseter']").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), face);
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=chew~body~~cheek&phase=.2&angle=cheek&pose=.966,-.0869,.2444,0,0,0&still=1",
    );
    await ready();
    await heading("What closes the jaw?");
    await p.locator("canvas[data-extent=cheek]").waitFor();
    await click("Buccinator");
    await heading("Buccinator");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=cheek][data-target=cheek]").waitFor();
    assert.equal(await bar.inputValue(), "20");
    assert.equal(new URL(link).searchParams.get("t"), "48");
    await click("Back to body");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=50&t=48&organ=lungs&view=air-entry~activity&phase=.2&angle=air-profile&cut=100&pose=.9974,.0329,.0638,0,0,0&still=1",
    );
    await ready();
    const bar = p.getByLabel("Upper airway breath phase"),
      cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-extent=air-profile][data-camera]").waitFor();
    assert.equal(await bar.inputValue(), "20");
    await click("At nose");
    await p.locator("canvas[data-extent=air-nose]").waitFor();
    const camera = await cv.getAttribute("data-camera");
    await click("Smell lining");
    await heading("Smell lining");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await p.getByLabel("Open the airway wall").fill("47");
    await bar.fill("71");
    await click("Voice box");
    await p.locator("canvas[data-extent=air-throat]").waitFor();
    await click("Vocal folds");
    await heading("Vocal folds");
    assert.equal(await bar.inputValue(), "71");
    await click("Whole breath");
    await click("Bronchi");
    await p.locator("canvas[data-extent=air-chest][data-target=bronchi]").waitFor();
    assert.equal(await bar.inputValue(), "71");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=air-chest][data-target=bronchi]").waitFor();
    await click("Inspect lungs");
    assert.equal(await p.getByLabel("Scrub one breath").inputValue(), "71");
    await click("Follow air");
    assert.equal(await bar.inputValue(), "71");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=50&t=48&organ=lungs&view=air-entry~activity&phase=.2&angle=air-profile&cut=100&pose=.9974,.0329,.0638,0,0,0&still=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const travel = p.getByLabel("Travel from nose to bronchi");
    const breath = p.getByLabel("Upper airway breath phase");
    const wall = p.getByLabel("Open the airway wall");
    await click("Voice box");
    await p.locator("canvas[data-extent=air-throat][data-camera]").waitFor();
    await wall.fill("58");
    await click("Epiglottis");
    const section = await cv.getAttribute("data-camera");
    await click("Travel inside");
    await p.locator("canvas[data-extent=air-inside]").waitFor();
    assert.equal(await travel.inputValue(), "61");
    const at = await cv.getAttribute("data-camera");
    await click("Vocal folds");
    await heading("Vocal folds");
    await breath.fill("71");
    assert.equal(await cv.getAttribute("data-camera"), at);
    await click("Back to section");
    await p.locator("canvas[data-extent=air-throat][data-target=flap]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), section);
    assert.equal(await wall.inputValue(), "58");
    await click("Travel inside");
    await click("Entry");
    await travel.fill("34");
    await click("Throat");
    assert.equal(await breath.inputValue(), "71");
    await click("Fork");
    assert.equal(await travel.inputValue(), "100");
    await cv.scrollIntoViewIfNeeded();
    const size = await cv.boundingBox();
    assert.ok(size);
    for (const [side, label] of [
      [-0.33, "Right bronchus"],
      [0.33, "Left bronchus"],
    ] as const) {
      await cv.click({ position: { x: size.width / 2 + size.height * 0.54 * side, y: size.height / 2 } });
      await heading(label);
      assert.equal(await cv.getAttribute("data-camera"), at);
    }
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await heading("Left bronchus");
    assert.equal(await travel.inputValue(), "100");
    assert.equal(await breath.inputValue(), "71");
    await click("Inspect lungs");
    await p.locator("canvas[data-part=FJ2450]").waitFor();
    assert.equal(await p.getByLabel("Scrub one breath").inputValue(), "71");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    const cv = p.locator(".bodyScene canvas");
    for (const [q, region, door, tissue] of [
      ["case=run&dose=40&t=52&compare=hemoglobin", "lungs", "Air passage", "air-entry"],
      ["case=meal&dose=75&food=mixed&t=48", "stomach", "Mixing", "cutaway"],
      ["case=heat&dose=36&t=150", "skin", "Sweat duct", "sweat-duct"],
      ["case=drink&dose=650&t=105", "kidneys", "Water return", "collecting"],
    ] as const) {
      await p.goto(url + "?" + q + "&organ=" + region + "&scope=body");
      await ready();
      await p.locator("canvas[data-camera][data-preview=" + region + "]").waitFor();
      const pose = await cv.getAttribute("data-camera");
      const cards = p.getByRole("group", { name: "Look inside", exact: true });
      const shortcut = cards.getByRole("button", { name: "Go inside · " + door, exact: true });
      await shortcut.waitFor();
      assert.equal(await cards.getByRole("button").count(), 2);
      if (await cards.locator("img").count())
        await cards
          .locator("img")
          .evaluateAll((imgs) => Promise.all(imgs.map((x) => (x as HTMLImageElement).decode())));
      const pos = await shortcut.boundingBox();
      assert.ok(pos && pos.x >= 0 && pos.x + pos.width <= (p.viewportSize()?.width ?? 0));
      await shortcut.click();
      await p.locator("canvas[data-tissue=" + tissue + "]").waitFor();
      if (region === "lungs")
        assert.equal(await p.getByLabel("Travel from nose to bronchi").inputValue(), "61");
      const params = new URL(p.url()).searchParams;
      for (const [k, v] of new URLSearchParams(q)) assert.equal(params.get(k), v);
      await click("Back to body");
      await p.locator("canvas[data-preview=" + region + "]").waitFor();
      await p.waitForFunction(
        (v) => document.querySelector("canvas[data-camera]")?.getAttribute("data-camera") === v,
        pose,
      );
      assert.equal(await p.getByLabel("Experiment time").inputValue(), new URLSearchParams(q).get("t"));
    }
  }
  {
    await p.goto(url + "?case=heat&dose=36&t=192&still=1&pose=0,0,1,0,0,0");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    const key = (label: string) => p.locator(".shares button").filter({ hasText: label });
    const now = p.locator(".sweatNow");
    await p.locator("canvas[data-droplets]").waitFor();
    const camera = await cv.getAttribute("data-camera");
    const sites = async () => Number(await cv.getAttribute("data-droplets"));
    const n = await sites();
    assert.match(await now.innerText(), /75% evaporates · 157 W/);
    await key("Evaporated").click();
    await p.locator("canvas[data-highlight=vapor]").waitFor();
    const mist = await sites();
    assert.ok(Math.abs(mist / n - 0.75) < 0.01);
    assert.match(await now.innerText(), /Mist only/);
    const a = await cv.screenshot();
    await key("Runoff").click();
    await p.locator("canvas[data-highlight=runoff]").waitFor();
    assert.equal(await sites(), n - mist);
    assert.match(await now.innerText(), /Runoff only · 1\.3 mL/);
    assert.ok(!a.equals(await cv.screenshot()));
    await key("Runoff").click();
    await p.locator("canvas[data-highlight=sweat]").waitFor();
    assert.equal(await sites(), n);
    const menu = p.locator(".quick [aria-controls=experiment]");
    const mobile = await menu.isVisible();
    if (mobile) await menu.click();
    await click("Try 25% evaporation");
    await ready();
    if (mobile) await menu.click();
    assert.match(await now.innerText(), /25% evaporates · 57 W/);
    await key("Runoff").click();
    await p.locator("canvas[data-highlight=runoff]").waitFor();
    assert.ok((await sites()) > 2 * (n - mist));
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&scope=body&still=1&phase=.47&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    const at = p.getByLabel("Open stomach in place");
    await at.fill("48");
    const before = await cv.getAttribute("data-camera");
    await click("Enter stomach");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    const wall = p.getByLabel("Open stomach wall"),
      squeeze = p.getByLabel("Scrub stomach contraction");
    assert.equal(await wall.inputValue(), "48");
    await wall.fill("83");
    await squeeze.fill("68");
    const cut = await cv.getAttribute("data-camera");
    for (const [pick, here, there] of [
      ["Gastric juice", "juice", "juice"],
      ["Contents", "meal", "meal"],
      ["Wall", "muscle", "wall"],
      ["Outlet", "gate", "gate"],
    ]) {
      await click(pick);
      await p.locator("canvas[data-target=" + here + "]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), cut);
      await click("Step inside");
      await p.locator("canvas[data-tissue=antrum][data-target=" + there + "]").waitFor();
      if (here === "juice") assert.equal(await cv.getAttribute("data-extent"), "gastric-pits");
      else assert.notEqual(await cv.getAttribute("data-extent"), "gastric-pits");
      assert.equal(await squeeze.inputValue(), "68");
      await click("Back to cutaway");
      await p.locator("canvas[data-tissue=cutaway][data-target=" + here + "]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), cut);
      assert.equal(await wall.inputValue(), "83");
    }
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await at.inputValue(), "48");
    assert.equal(await cv.getAttribute("data-camera"), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await at.fill("0");
    await click("Enter stomach");
    assert.equal(await wall.inputValue(), "0");
    await p.getByRole("button", { name: "Cutaway", exact: true }).waitFor();
  }
  {
    let downloads = 0;
    const record = (r: import("@playwright/test").Request) => {
      if (new URL(r.url()).pathname.startsWith("/models/")) downloads++;
    };
    p.on("request", record);
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway!!juice~pit-1&phase=.3&still=1&angle=gastric-pits&pose=-.92358,.29555,.24937,0,0,0",
    );
    await ready();
    const cv = p.locator(
        '.bodyScene[data-state=ready] canvas[data-extent="gastric-pits"][data-target="pit-1"]',
      ),
      map = p.getByRole("dialog", { name: "Where in the body?" }),
      trigger = p.getByRole("button", { name: "Where in the body?" }),
      wave = p.getByLabel("Scrub gastric secretion");
    await cv.waitFor();
    await wave.fill("42");
    const camera = await cv.getAttribute("data-camera");
    await trigger.click();
    await map.waitFor();
    assert.match(await map.innerText(), /Stomach · Below the diaphragm/);
    await map.getByRole("button", { name: "Pancreas", exact: true }).click();
    assert.match(await map.innerText(), /Pancreas · Behind the stomach/);
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await p.keyboard.press("Escape");
    await map.waitFor({ state: "hidden" });
    assert.ok(await trigger.evaluate((el) => document.activeElement === el));
    await trigger.click();
    await map.getByRole("button", { name: "Show stomach on body" }).waitFor();
    assert.equal(downloads, 0, "Opening the map should not load large models");
    await map.getByRole("button", { name: "Pancreas", exact: true }).click();
    await click("Show pancreas on body");
    await heading("Pancreas");
    await p.locator('.bodyScene[data-state=ready] canvas[data-tissue=""]').waitFor();
    await click("Previous view");
    await cv.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await wave.inputValue(), "42");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.ok(await p.locator(".camera").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    p.off("request", record);
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=72&still=1&organ=pancreas&view=islet&phase=.36&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=islet]"),
      choices = p.getByLabel("Inspect a beta cell");
    await cv.waitFor();
    await p.waitForTimeout(350);
    const camera = await cv.getAttribute("data-camera");
    const hit = async (x: number, y: number, i: number) => {
      const box = (await cv.boundingBox())!,
        u = box.x + box.width / 2 + box.height * x,
        v = box.y + box.height * y;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
      await heading("Beta cell " + i);
      assert.equal(await choices.inputValue(), "beta-" + i);
      assert.equal(await cv.getAttribute("data-camera"), camera);
    };
    await hit(0, 0.39, 5);
    await hit(0.04, 0.7, 14);
    await hit(-0.16, 0.38, 4);
    await choices.selectOption("beta-5");
    await heading("Beta cell 5");
    await click("Half sensitivity");
    await ready();
    assert.equal(await cv.getAttribute("data-target"), "beta-5");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("phase"), "0.36");
    await p.goto(link);
    await ready();
    await cv.waitFor();
    await heading("Beta cell 5");
    assert.equal(await choices.inputValue(), "beta-5");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "72");
    await choices.selectOption("beta");
    await heading("Beta cells");
    await click("Granules");
    await heading("Granules");
    await click("Granules");
    await p.locator('canvas[data-target=""]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=72&still=1&organ=pancreas&view=islet~~beta-5&phase=.36&pose=0,0,1,0,0,0",
    );
    await ready();
    const islet = p.locator('.bodyScene[data-state=ready] canvas[data-tissue=islet][data-target="beta-5"]');
    await islet.waitFor();
    await p.waitForTimeout(550);
    const start = await islet.getAttribute("data-camera");
    await click("One release");
    const step = p.getByLabel("One insulin release", { exact: true }),
      cv = p.locator('canvas[data-tissue="beta-release"]');
    await heading("Cell 5 · one release");
    await cv.waitFor();
    await step.fill("24");
    await p.waitForTimeout(550);
    const camera = await cv.getAttribute("data-camera");
    await click("Calcium");
    await cv.and(p.locator("canvas[data-target=trigger]")).waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("Calcium");
    await step.fill("47");
    await p.waitForTimeout(250);
    const released = await cv.screenshot();
    await click("Hold this sac");
    await p.getByRole("button", { name: "Allow fusion" }).first().waitFor();
    await p.waitForTimeout(250);
    assert.equal(await step.inputValue(), "47");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.ok(!released.equals(await cv.screenshot()));
    await click("Allow fusion");
    await click("Ride along");
    await p.locator('canvas[data-extent="insulin-release-ride"]').waitFor();
    await p.waitForTimeout(300);
    const near = await cv.getAttribute("data-camera");
    assert.notEqual(near, camera);
    await step.fill("64");
    await p.waitForTimeout(350);
    const atWall = await cv.getAttribute("data-camera");
    assert.notEqual(atWall, near);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to islet");
    await islet.waitFor();
    await p.waitForTimeout(520);
    assert.equal(await islet.getAttribute("data-camera"), start);
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-extent="insulin-release-ride"]').waitFor();
    await p.waitForTimeout(520);
    assert.equal(await step.inputValue(), "64");
    assert.equal(await cv.getAttribute("data-camera"), atWall);
    await click("See route to liver");
    await p.locator('.bodyScene[data-state=ready] canvas[data-extent="insulin"]').waitFor();
    await click("Previous view");
    await cv.waitFor();
    assert.equal(await step.inputValue(), "64");
    await click("Back to islet");
    await islet.waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "72");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=portalInsulin");
    await ready();
    const entry = p.locator(".entryMix");
    const time = p.getByLabel("Experiment time");
    await p.locator("canvas[data-highlight=portalInsulin]").waitFor();
    await p.locator("[data-loupe=pancreas][data-rect]").waitFor();
    await p.locator("[data-loupe=liver][data-rect]").waitFor();
    assert.match(await entry.innerText(), /85% of liver blood flow/);
    assert.deepEqual(await entry.locator("strong").allTextContents(), ["8.32×", "2.90×", "7.48×"]);
    await click("Select liver");
    await p.locator("canvas[data-preview=liver]").waitFor();
    await click("Select liver");
    await click("Enter liver lobule");
    await p.locator("canvas[data-tissue=sinusoids][data-target=portal]").waitFor();
    await ready();
    await click("Back to insulin");
    await p.locator("canvas[data-highlight=portalInsulin]").waitFor();
    await p.locator("[data-loupe=pancreas][data-rect]").waitFor();
    await p.locator("[data-loupe=liver][data-rect]").waitFor();
    assert.match(await entry.innerText(), /7\.48×/);
    assert.equal(await time.inputValue(), "120");
    await click("Inspect artery in the liver");
    await p.locator("canvas[data-tissue=sinusoids][data-target=artery]").waitFor();
    await ready();
    await click("Back to insulin");
    await p.locator("canvas[data-highlight=portalInsulin]").waitFor();
    await click("Trace insulin leaving the liver");
    await p.locator("canvas[data-highlight=liverInsulin]").waitFor();
    assert.match(await entry.locator(".removed").innerText(), /44\.4%/);
    await click("Inspect insulin removal in liver cells");
    await p.locator("canvas[data-tissue=sinusoids][data-target=tissue]").waitFor();
    await ready();
    await click("Back to insulin");
    await p.locator("canvas[data-highlight=liverInsulin]").waitFor();
    await time.fill("0");
    await p.getByText("No elapsed interval", { exact: false }).waitFor();
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=20&organ=liver&view=lobule");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=lobule]");
    await cv.waitFor();
    const clock = p.getByLabel("Experiment time"),
      picker = p.getByLabel("Inspect a liver cell");
    const turnover = p.locator(".liverTurnover");
    assert.match(await turnover.innerText(), /10\.7 mg[\s\S]*22\.1 mg[\s\S]*11\.4 mg lost/);
    await p.waitForTimeout(450);
    const camera = await cv.getAttribute("data-camera");
    const before = await cv.screenshot();
    const hit = async (u: number) => {
      const box = (await cv.boundingBox())!;
      await p.mouse.click(box.x + u * box.width, box.y + 0.265 * box.height);
    };
    await hit(0.493);
    await heading("Liver cell 4");
    assert.equal(await picker.inputValue(), "hepatocyte-4");
    await hit(0.645);
    await heading("Liver cell 5");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.ok(!before.equals(await cv.screenshot()));
    await picker.selectOption("hepatocyte-11");
    await heading("Liver cell 11");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("Inspect broken down");
    await heading("Using glycogen");
    assert.equal(await clock.inputValue(), "20");
    await click("See a net gain →");
    await p.locator("canvas[data-target='']").waitFor();
    assert.match(await turnover.innerText(), /mg gained/);
    assert.equal(await turnover.locator(".breaking b").innerText(), "0 mg");
    await click("See both at once →");
    assert.equal(await clock.inputValue(), "20");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("Inspect stored");
    await heading("Building glycogen");
    await clock.fill("0");
    assert.deepEqual(await turnover.locator("b").allTextContents(), ["—", "—"]);
    await p.goto(url + "?case=run&dose=65&t=120&organ=liver&view=lobule");
    await ready();
    await cv.waitFor();
    assert.match(await turnover.innerText(), /mg lost/);
    assert.equal(await turnover.locator(".netFuel button").count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=20&organ=liver&view=branch-tip~lobule!!hepatocyte-4&phase=.414&still=1&angle=glycogen-end&pose=.0139,-.119,.993,0,0,0",
    );
    await ready();
    const cv = p.locator('.bodyScene[data-state=ready] canvas[data-tissue="branch-tip"]');
    await cv.waitFor();
    const step = p.getByLabel("One glycogen link");
    assert.equal(await step.inputValue(), "41");
    await p.waitForTimeout(430);
    const view = await cv.getAttribute("data-camera");
    const added = await cv.screenshot();
    await click("Show breakdown");
    await heading("Cell 4 · free one sugar");
    await p.waitForTimeout(420);
    assert.equal(await step.inputValue(), "41");
    assert.equal(await cv.getAttribute("data-camera"), view);
    assert.ok(
      !added.equals(await cv.screenshot()),
      "Switching directions at a paused frame must redraw the enzyme and sugar",
    );
    await click("Phosphorylase");
    await p.locator("canvas[data-target=enzyme]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), view);
    await click("Phosphorylase");
    await click("Follow sugar");
    await p.locator('canvas[data-extent="glycogen-unit"]').waitFor();
    await p.waitForTimeout(520);
    const before = await cv.getAttribute("data-camera");
    await step.fill("92");
    await p.waitForTimeout(390);
    const after = await cv.getAttribute("data-camera");
    assert.notEqual(after, before);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await p.goto(saved);
    await ready();
    await cv.waitFor();
    await heading("Cell 4 · free one sugar");
    await p.waitForTimeout(530);
    assert.equal(await step.inputValue(), "92");
    assert.equal(await cv.getAttribute("data-camera"), after);
    await click("Back to storage");
    await p.locator('canvas[data-target="hepatocyte-4"]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "20");
    await click("One branch");
    await cv.waitFor();
    await heading("Cell 4 · free one sugar");
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&organ=muscle&view=reserve~inside");
    await ready();
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    await click("One branch");
    await cv.waitFor();
    await heading("Muscle · add one sugar");
    await click("Show breakdown");
    await heading("Muscle · free one sugar");
    await click("Back to storage");
    await p.locator("canvas[data-tissue=reserve]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.775&still=1&angle=in-lv-mitral&cut=93&pose=0.498348,-0.496996,0.710383,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=chambers][data-camera]");
    await cv.waitFor();
    const pose = () => cv.getAttribute("data-camera"),
      menu = p.getByLabel("Inspect a heart structure");
    const beat = p.getByLabel("Scrub one heartbeat"),
      dial = p.locator(".chamberDial");
    await p.waitForTimeout(540);
    const start = await pose(),
      box = (await cv.boundingBox())!;
    const tap = async (x: number, y: number) => {
      const px = box.x + box.width / 2 + x * box.height,
        py = box.y + box.height / 2 + y * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(px, py);
      else await p.mouse.click(px, py);
    };
    await tap(-0.337, -0.017);
    await p.locator('canvas[data-target="mitral-outer"]').waitFor();
    await heading("Mitral cords · head B");
    assert.equal(await pose(), start);
    await tap(0.266, -0.241);
    await p.locator('canvas[data-target="mitral-inner"]').waitFor();
    assert.equal(await menu.inputValue(), "mitral-inner");
    assert.equal(await pose(), start);
    assert.equal(await beat.inputValue(), "775");
    assert.equal(await dial.getAttribute("data-stage"), "Open");
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    const phase = await beat.inputValue();
    assert.equal(await pose(), start);
    assert.match(await dial.locator("output").innerText(), /^-.+mmHg/);
    await click("Other side");
    await p.locator('canvas[data-camera^="-6.000,-12.000"]').waitFor();
    assert.equal(await menu.inputValue(), "mitral-inner");
    assert.equal(await beat.inputValue(), phase);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await p.goto(saved);
    await ready();
    await p.locator('canvas[data-camera^="-6.000,-12.000"][data-target=mitral-inner]').waitFor();
    assert.equal(await beat.inputValue(), phase);
    await p.getByLabel("Heart viewpoint").selectOption("in-rv-tricuspid");
    await p.locator('canvas[data-camera^="-1.000,-39.000"]').waitFor();
    const right = await pose();
    assert.equal(await menu.locator('[value="mitral-inner"]').count(), 0);
    for (const id of ["tricuspid-back", "tricuspid-front", "tricuspid-septal"]) {
      await menu.selectOption(id);
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await pose(), right);
      assert.equal(await beat.inputValue(), phase);
      assert.match((await beat.getAttribute("aria-valuetext")) ?? "", /Tricuspid valve/);
    }
  }
  await inspectWorkingStructures(p, click, ready, heading);
  await followThroughTissues(p, click, ready, heading);
  await inspectSharedControls(p, click, ready, heading);
  {
    await p.goto(
      url + "?case=drink&dose=600&t=48&organ=kidneys&still=1&angle=surface&pose=0,0,1,0,0,0&cut=57&jetAt=.42",
    );
    await ready();
    const menu = p.getByLabel("Kidneys & vessels"),
      cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Open the kidneys"),
      pulse = p.getByLabel("Scrub renal drainage");
    await menu.waitFor();
    await p.waitForTimeout(400);
    const pose = () => cv.getAttribute("data-camera"),
      origin = await pose(),
      box = (await cv.boundingBox())!;
    for (const control of await p
      .locator(
        ".balance button:visible,.wallCycle :is(input,button),.opening :is(input,button),.camera button:visible",
      )
      .all()) {
      assert.ok(
        await control.evaluate((e) => {
          const r = e.getBoundingClientRect();
          return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        }),
      );
    }
    const tap = async () => {
      const x = box.x + 0.5 * box.width - 0.29 * box.height,
        y = box.y + 0.48 * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.waitForTimeout(360);
    };
    await bar.fill("30");
    await p.waitForTimeout(310);
    await tap();
    assert.equal(await menu.inputValue(), "surface~kidney-right");
    await click("Clear");
    await bar.fill("70");
    await p.waitForTimeout(380);
    await tap();
    assert.equal(await menu.inputValue(), "surface~ureter-right");
    await heading("Right collecting system");
    assert.equal(await pose(), origin);
    assert.deepEqual(await cv.boundingBox(), box);
    assert.equal(await pulse.inputValue(), "42");
    const stream = await cv.screenshot();
    await pulse.fill("79");
    await p.waitForTimeout(330);
    assert.ok(!stream.equals(await cv.screenshot()));
    await pulse.fill("42");
    await p.waitForTimeout(350);
    assert.ok(stream.equals(await cv.screenshot()));
    await click("Open tube");
    await p.locator("canvas[data-tissue=ureter]").waitFor();
    await click("Follow into bladder");
    await p.locator("canvas[data-tissue=reservoir][data-target=right-inlet]").waitFor();
    await click("Back to ureter");
    await click("Back to kidneys");
    await bar.waitFor();
    await p.waitForTimeout(520);
    assert.equal(await pose(), origin);
    assert.equal(await bar.inputValue(), "70");
    assert.equal(await menu.inputValue(), "surface~ureter-right");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await pulse.fill("66");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await bar.waitFor();
    await p.waitForTimeout(370);
    assert.equal(await bar.inputValue(), "70");
    assert.equal(await pulse.inputValue(), "66");
    assert.equal(await menu.inputValue(), "surface~ureter-right");
    await click("Close both kidneys");
    await p.waitForTimeout(300);
    assert.equal(await menu.inputValue(), "surface~kidney-right");
    assert.equal(await menu.locator("option").count(), 9);
    await click("Show both collecting systems");
    await menu.selectOption("surface~ureter-left");
    await click("Ride wave");
    await p.locator('canvas[data-extent=urine-ride][data-part="surface~ureter-left~activity"]').waitFor();
  }
  {
    const side = p.viewportSize()!.width < 711 ? "right" : "left",
      initial =
        "case=drink&dose=600&t=48&organ=kidneys&still=1&view=surface~ureter-left~activity&angle=urine-ride&pose=.425,-.055,.903,0,0,0&phase=1";
    const q = side === "right" ? initial.replace("-left", "-right").replace(".425", "-.425") : initial;
    await p.goto(url + "?" + q);
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      ride = p.getByLabel("Travel down ureter");
    await ride.waitFor();
    await p.waitForTimeout(450);
    const pose = () => cv.getAttribute("data-camera"),
      before = await pose(),
      box = (await cv.boundingBox())!;
    assert.equal(await ride.inputValue(), "100");
    const frame = await cv.screenshot();
    await ride.fill("77");
    await p.waitForTimeout(480);
    assert.notEqual(await pose(), before);
    assert.ok(!frame.equals(await cv.screenshot()));
    await ride.fill("100");
    await p.waitForTimeout(500);
    assert.equal(await pose(), before);
    assert.ok(frame.equals(await cv.screenshot()));
    const x = box.x + 0.5 * box.width,
      y = box.y + 0.5 * box.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    const inlet = p.locator('canvas[data-extent="inlet-view"][data-target="' + side + '-inlet"]');
    await inlet.waitFor();
    await p.waitForTimeout(450);
    await click("Back to wave");
    await ride.waitFor();
    await p.waitForTimeout(520);
    assert.equal(await pose(), before);
    assert.equal(await ride.inputValue(), "100");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("At inlet");
    await inlet.waitFor();
    await p.waitForTimeout(450);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await inlet.waitFor();
    await p.waitForTimeout(480);
    await click("Back to wave");
    await ride.waitFor();
    await p.waitForTimeout(510);
    assert.equal(await ride.inputValue(), "100");
    assert.equal(await cv.getAttribute("data-part"), "surface~ureter-" + side + "~activity");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&still=1");
    await ready();
    const clock = p.getByRole("group", { name: "Experiment clock" });
    await clock.waitFor();
    const scene = p.locator(".bodyScene canvas"),
      time = p.getByLabel("Experiment time");
    assert.match(await clock.innerText(), /Time paused/);
    await click("Resume motion");
    await p.waitForTimeout(570);
    const step = await scene.screenshot();
    await p.waitForTimeout(640);
    assert.ok(!step.equals(await scene.screenshot()));
    assert.equal(await time.inputValue(), "48");
    await click("Freeze motion");
    await p.waitForTimeout(400);
    const held = await scene.screenshot();
    await p.waitForTimeout(430);
    assert.ok(held.equals(await scene.screenshot()));
    await click("Play timeline");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>('[aria-label="Experiment time"]')!.value) > 48,
    );
    assert.match(await clock.innerText(), /Time running/);
    await click("Pause timeline");
    const later = await time.inputValue();
    assert.ok(Number(later) > 48);
    await p.waitForTimeout(350);
    assert.equal(await time.inputValue(), later);
    await p.getByRole("button", { name: "Resume motion", exact: true }).waitFor();
    assert.match(await clock.innerText(), /Time paused/);
  }
  {
    await p.goto(url);
    await ready();
    const live = p.getByRole("group", { name: "Live experiments", exact: true });
    await live.waitFor();
    const pair = p.locator(".fieldGlass[data-rect]"),
      cv = p.locator(".bodyScene canvas");
    const clock = p.getByLabel("Experiment time");
    await pair.last().waitFor();
    assert.equal(await pair.count(), 2);
    for (const btn of await p.locator(".watchExperiments button").all()) {
      assert.ok(
        await btn.evaluate((b) => {
          const d = b.getBoundingClientRect();
          return b.contains(document.elementFromPoint(d.x + d.width / 2, d.y + d.height / 2));
        }),
      );
    }
    for (const [name, sample] of [
      ["Water", "Bladder"],
      ["Heat", "Skin surface"],
      ["Meal", "Intestinal villus"],
    ]) {
      await live.getByRole("button", { name, exact: true }).click();
      await ready();
      await pair.filter({ hasText: sample }).waitFor();
      assert.equal(await clock.inputValue(), "48");
      assert.ok(new URL(p.url()).searchParams.get("live") === "1");
    }
    await clock.fill("51");
    await p.waitForTimeout(570);
    const pose = () => cv.getAttribute("data-camera"),
      origin = await pose(),
      rect = await cv.boundingBox();
    await click("Select in place · Stomach");
    const target = p.locator("canvas[data-preview=stomach]");
    await target.waitFor();
    await p.waitForTimeout(490);
    assert.equal(await pose(), origin);
    assert.deepEqual(await cv.boundingBox(), rect);
    await click("Enter · Stomach");
    await p.locator(".maximized canvas[data-tissue=cutaway]").waitFor();
    if (p.viewportSize()!.width <= 390) assert.ok((await cv.boundingBox())!.height > 310);
    await click("Step inside");
    await p.locator("canvas[data-tissue=antrum]").waitFor();
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    await click("Back to body");
    await target.waitFor();
    await pair.last().waitFor();
    await p.waitForTimeout(900);
    assert.equal(await pose(), origin);
    assert.deepEqual(await cv.boundingBox(), rect);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await live.waitFor();
    await target.waitFor();
    assert.equal(await clock.inputValue(), "51");
    await click("All controls");
    await p.locator(".bodyScene:not(.maximized) canvas[data-preview=stomach]").waitFor();
    assert.equal(await clock.inputValue(), "51");
    assert.equal(await p.locator(".fieldGlass").count(), 0);
    assert.equal(new URL(p.url()).searchParams.get("live"), null);
    await p.reload();
    await ready();
    await target.waitFor();
    assert.equal(await live.count(), 0);
  }
  {
    await p.goto(url + "?case=heat&dose=38&t=48&live=1&still=1");
    await ready();
    await p.locator(".fieldGlass[data-rect]").last().waitFor();
    await p.waitForTimeout(480);
    const cv = p.locator(".bodyScene canvas"),
      pose = () => cv.getAttribute("data-camera"),
      start = await pose(),
      box = await cv.boundingBox();
    const selected = () => p.locator(".fieldGlass.focused").getAttribute("data-loupe");
    const reading = p.locator(".readout b").first(),
      summary = p.locator(".spotInfo summary"),
      about = p.locator(".spotInfo section");
    for (const [part, key, metric] of [
      ["Sweat gland", "gland", "Sweat rate"],
      ["Skin surface", "evaporation", "Sweat cooling"],
    ]) {
      await click("Select in place · " + part);
      await p.waitForTimeout(380);
      assert.equal(await selected(), key);
      assert.equal(await reading.innerText(), metric);
      assert.equal(await p.locator(".fieldGlass button[aria-pressed=true]").count(), 1);
      assert.equal(await pose(), start);
      assert.deepEqual(await cv.boundingBox(), box);
      assert.equal(await summary.getAttribute("aria-label"), "About " + part);
    }
    await summary.click();
    await about.waitFor();
    assert.match(await about.innerText(), /Evaporation draws heat/);
    const cooling = () => p.locator(".readout strong").innerText().then(parseFloat),
      before = await cooling();
    const water = await cv.screenshot();
    await click("Evaporates · 25%");
    await ready();
    await p.waitForTimeout(450);
    assert.ok((await cooling()) < before);
    assert.equal(await pose(), start);
    const compared = about.locator(".sameTime");
    assert.equal(await compared.locator(".alternative span").innerText(), "75%");
    assert.equal(await compared.locator(".chosen span").innerText(), "25%");
    assert.equal(await compared.locator(".chosen b").innerText(), (await cooling()) + " W");
    assert.ok(!water.equals(await cv.screenshot()));
    await summary.click();
    await click("Enter · Skin surface");
    await p.locator('canvas[data-extent="sweat-pore"]').waitFor();
    assert.equal(await reading.innerText(), "Sweat cooling");
    await click("Back to body");
    await p.locator(".fieldGlass.focused").waitFor();
    assert.equal(await selected(), "evaporation");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator(".fieldGlass.focused").waitFor();
    assert.equal(await selected(), "evaporation");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.ok((await cooling()) < before);
    await click("Select in place · Skin surface");
    await p.waitForTimeout(360);
    assert.equal(await p.locator(".fieldGlass.focused").count(), 0);
    await click("Evaporates · 75%");
    await ready();
    await p.waitForTimeout(420);
    await click("Select in place · Skin surface");
    await p.waitForTimeout(360);
    assert.equal(await cooling(), before);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=brain&still=1&angle=surface&pose=0,0,1,0,0,0");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      menu = p.getByLabel("Brain regions"),
      bar = p.getByLabel("Slice through the brain"),
      pulse = p.getByLabel("Scrub the fluid pulse");
    await menu.waitFor();
    await p.waitForTimeout(480);
    assert.equal(await menu.locator("option").count(), 61);
    const box = (await cv.boundingBox())!,
      origin = await cv.getAttribute("data-camera");
    await click("Cut through fluid spaces");
    await p.waitForTimeout(405);
    assert.equal(await menu.locator("option").count(), 86);
    assert.equal(await bar.inputValue(), "52");
    await pulse.fill("26");
    await p.locator('canvas[data-csf="0.26"]').waitFor();
    await p.waitForTimeout(740);
    const fluid = () =>
      p.screenshot({
        clip: {
          x: Math.round(box.x + box.width / 2 - 0.17 * box.height),
          y: Math.round(box.y + 0.31 * box.height),
          width: Math.round(0.34 * box.height),
          height: Math.round(0.3 * box.height),
        },
      });
    const first = await fluid();
    await pulse.fill("72");
    await p.locator('canvas[data-csf="0.72"]').waitFor();
    await p.waitForTimeout(280);
    assert.ok(!first.equals(await fluid()));
    await pulse.fill("26");
    await p.locator('canvas[data-csf="0.26"]').waitFor();
    await p.waitForTimeout(280);
    assert.ok(first.equals(await fluid()));
    for (const [x, y, id] of [
      [8, 1647, 1767],
      [7, 1634, 1782],
      [25, 1615, 1759],
      [34, 1663, 1758],
      [-8, 1647, 1814],
    ]) {
      const sx = box.x + 0.5 * box.width + ((x + 0.72) * box.height) / 238.6,
        sy = box.y + 0.5 * box.height - ((y - 1625.56) * box.height) / 238.6;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(sx, sy);
      else await p.mouse.click(sx, sy);
      await p.waitForTimeout(420);
      assert.equal(await menu.inputValue(), "surface~FJ" + id);
      assert.equal(await cv.getAttribute("data-camera"), origin);
      assert.deepEqual(await cv.boundingBox(), box);
    }
    await heading("Right lateral ventricle");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await menu.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await menu.inputValue(), "surface~FJ1814");
    assert.equal(await bar.inputValue(), "52");
    assert.equal(await pulse.inputValue(), "26");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Close the brain");
    await p.waitForTimeout(440);
    assert.equal(await menu.locator("option").count(), 61);
    assert.equal(await bar.inputValue(), "0");
    await heading("Brain");
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=brain&still=1&angle=surface&pose=0,0,1,0,0,0&cut=52&phase=.26",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      menu = p.getByLabel("Brain regions");
    const bar = p.getByLabel("Scrub the fluid pulse"),
      output = p.locator(".csfSpeed output");
    const zone = (name: string) => p.locator('canvas[data-extent="' + name + '"]').waitFor();
    await zone("surface");
    await p.waitForTimeout(460);
    const pose = () => cv.getAttribute("data-camera"),
      origin = await pose();
    await click("See fluid spaces in 3D");
    await zone("ventricles");
    await heading("Brain fluid spaces");
    await p.waitForTimeout(450);
    const box = (await cv.boundingBox())!,
      wide = await pose();
    assert.equal(await menu.locator("option").count(), 9);
    assert.notEqual(wide, origin);
    for (const [x, y, id] of [
      [-28, -26, 1814],
      [-7, -29, 1767],
      [22, 0, 1755],
      [6, 18, 1731],
    ]) {
      const point = {
        position: { x: 0.5 * box.width + (x * box.height) / 100, y: (0.5 + y / 100) * box.height },
      };
      if (p.viewportSize()!.width < 711) await cv.tap(point);
      else await cv.click(point);
      await p.waitForTimeout(370);
      assert.equal(await menu.inputValue(), "surface~FJ" + id);
      assert.equal(await pose(), wide);
      assert.deepEqual(await cv.boundingBox(), box);
    }
    await click("Select cerebral aqueduct");
    await heading("Cerebral aqueduct");
    assert.equal(await pose(), wide);
    await click("Close-up");
    await zone("close");
    await p.waitForTimeout(660);
    const zoomed = await pose();
    assert.notEqual(zoomed, wide);
    const scene = () =>
      p.screenshot({
        clip: {
          x: Math.round(box.x + box.width / 2 - 0.1 * box.height),
          y: Math.round(box.y + 0.18 * box.height),
          width: Math.round(0.2 * box.height),
          height: Math.round(0.64 * box.height),
        },
      });
    await bar.fill("18");
    await p.waitForTimeout(320);
    assert.equal(await output.innerText(), "Toward fourth");
    const here = await scene();
    await bar.fill("62");
    await p.waitForTimeout(370);
    assert.equal(await output.innerText(), "Toward third");
    assert.ok(!here.equals(await scene()));
    await bar.fill("18");
    await p.waitForTimeout(380);
    assert.ok(here.equals(await scene()));
    await click("Play pulse at heart rate");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to position");
    await zone("ventricles");
    assert.equal(await pose(), wide);
    await click("Back to cut");
    await zone("surface");
    await p.waitForTimeout(470);
    assert.equal(await pose(), origin);
    assert.equal(await menu.inputValue(), "surface~FJ1738");
    assert.equal(await p.getByLabel("Slice through the brain").inputValue(), "52");
    await p.goto(link);
    await ready();
    await zone("close");
    await p.waitForTimeout(550);
    assert.equal(await pose(), zoomed);
    assert.equal(await bar.inputValue(), "18");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Slow the pulse to quarter speed");
    await click("Back to position");
    await zone("ventricles");
    await click("Select choroid plexus");
    await heading("Left choroid plexus");
    await click("Back to cut");
    await zone("surface");
  }
  {
    // Both close-ups, the two scrubbers and the meal controls must work at once.
    const prior = p.viewportSize()!;
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&live=1&still=1");
    await ready();
    await p.locator(".fieldGlass[data-rect]").last().waitFor();
    for (const [width, height] of [
      [1120, 600],
      [1280, 720],
      [360, 800],
      [320, 600],
      [802, 625],
      [768, 1024],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(520);
      const bad = await p.evaluate(() => {
        const missed: string[] = [];
        const controls = Array.from(
          document.querySelectorAll(".fieldGlass button,.fieldScrub input,.mealPeek input"),
        ).filter((el) => el.getBoundingClientRect().width > 0);
        if (controls.length !== 7) missed.push("control count " + controls.length);
        for (const el of controls) {
          const { x, y, width, height } = el.getBoundingClientRect();
          if (!el.contains(document.elementFromPoint(x + width / 2, y + height / 2)))
            missed.push(el.getAttribute("aria-label") || el.tagName);
        }
        const boxes = Array.from(document.querySelectorAll(".fieldCaption,.balance,.mealPeek")).filter(
          (el) => el.getBoundingClientRect().width > 0,
        );
        for (const el of boxes.filter((b) => b.matches(".fieldCaption"))) {
          const a = el.getBoundingClientRect();
          for (const other of boxes) {
            if (el === other) continue;
            const b = other.getBoundingClientRect();
            if (a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom)
              missed.push(other.className);
          }
        }
        return missed;
      });
      assert.deepEqual(bad, [], width + "×" + height + " unreachable " + bad.join(", "));
    }
    await p.setViewportSize(prior);
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&view=air-sac~activity&still=1&phase=.22&full=1");
    await ready();
    const cv = p.locator('.bodyScene canvas[data-tissue="air-sac"]');
    await p.locator('.bodyScene[data-state=ready] canvas[data-tissue="air-sac"]').waitFor();
    await p.waitForTimeout(400);
    const shown = (name: string) => p.getByLabel("About " + name, { exact: true }).waitFor();
    const box = (await cv.boundingBox())!,
      pose = () => cv.getAttribute("data-camera"),
      start = await pose();
    const scale = Math.min(box.width / 11.5, box.height / 8.7);
    const choose = async (x: number, y: number, id: number) => {
      await p.mouse.click(box.x + box.width / 2 + x * scale, box.y + box.height / 2 + (0.47 - y) * scale);
      await p.locator("canvas[data-target=space-" + id + "]").waitFor();
      await shown("Air space " + id);
      assert.equal(await pose(), start);
      assert.equal(await p.getByLabel("Inspect air space").inputValue(), "space-" + id);
    };
    await choose(0.6, 1.1, 1);
    await choose(3.55, 0.85, 2);
    await click("At wall");
    await p.locator("canvas[data-extent=gas-wall]").waitFor();
    await p.waitForTimeout(400);
    const at = await pose();
    assert.ok(Number(at!.split(",")[3]) > 2.5);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=gas-wall][data-target=space-2]").waitFor();
    assert.equal(await pose(), at);
    await click("Air spaces");
    await p.locator('canvas[data-extent="surface"]').waitFor();
    await p.waitForTimeout(400);
    await choose(0.45, -2.16, 7);
    await p.getByLabel("Inspect air space").selectOption("space-5");
    await shown("Air space 5");
    assert.equal(await pose(), start);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    assert.equal(await p.getByLabel("Air sac breath phase").inputValue(), "22");
    await p.getByLabel("Inspect air space").selectOption("");
    await shown("Inside an air sac");
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=lungs&view=air-sac~activity&still=1&phase=.22&full=1&cut=82",
    );
    await ready();
    await p.locator(".bodyScene[data-state=ready] canvas[data-tissue=air-sac]").waitFor();
    const cv = p.locator(".bodyScene canvas"),
      camera = () => cv.getAttribute("data-camera");
    const step = p.getByLabel("Gas crossing", { exact: true }),
      cue = p.locator(".gasLoad");
    const clock = p.getByLabel("Experiment time"),
      time = await clock.inputValue();
    await p.waitForTimeout(400);
    const start = await camera();
    for (const [gas, from, to, wall] of [
      ["O₂", "air", "blood", "71"],
      ["CO₂", "blood", "air", "28"],
    ]) {
      await click(gas);
      assert.equal(await camera(), start);
      await cue.getByText("One crossing", { exact: true }).click();
      await step.waitFor();
      await step.fill("0");
      await p.locator(".gasLoad[data-at=" + from + "]").waitFor();
      const close = await camera();
      assert.notEqual(close, start);
      const before = await cv.screenshot();
      await step.fill(wall);
      await p.locator(".gasLoad[data-at=wall]").waitFor();
      assert.ok(!before.equals(await cv.screenshot()));
      assert.equal(await clock.inputValue(), time);
      assert.equal(await camera(), close);
      await click("Link to this view");
      const link = await p.getByLabel("View link", { exact: true }).inputValue();
      await p.goto(link);
      await ready();
      await p.locator(".gasLoad[data-at=wall]").waitFor();
      assert.equal(await step.inputValue(), wall);
      assert.equal(await camera(), close);
      await step.fill("93");
      await cue.getByText("Play", { exact: true }).click();
      await p
        .locator(".gasLoad[data-at=" + to + "]")
        .getByText("Play", { exact: true })
        .waitFor();
      assert.equal(await step.inputValue(), "100");
      await step.fill("0");
      await p.locator(".gasLoad[data-at=" + from + "]").waitFor();
      await click("Step back");
      await p.locator("canvas[data-extent=surface]").waitFor();
      await p.waitForTimeout(380);
      assert.equal(await clock.inputValue(), time);
      assert.equal(await camera(), start);
      assert.equal(await p.getByLabel("Open air sac wall").inputValue(), "82");
    }
    await p.goto(url + "?case=run&dose=60&t=0&organ=lungs&view=air-sac~activity&still=1&phase=.22&full=1");
    await ready();
    await click("CO₂");
    await cue.getByText("No transfer this interval").waitFor();
    assert.equal(await cue.locator("button").count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&t=120&watch=insulin&organ=muscle&view=uptake~reserve!inside&still=1&full=1&angle=cycle&phase=.24&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator('.bodyScene[data-state=ready] canvas[data-tissue="uptake"]');
    await cv.waitFor();
    await p.waitForTimeout(400);
    const box = (await cv.boundingBox())!,
      cam = () => cv.getAttribute("data-camera"),
      before = await cam();
    const z = Number(before!.split(",")[2]);
    const px = (Math.min(box.width / 88, box.height / 76) * (z + 1)) / (z + 15);
    const slider = p.getByLabel("Scrub transporter delivery");
    await p.mouse.click(box.x + 0.5 * box.width - 26 * px, box.y + 0.5 * box.height + 13.6 * px);
    await p.locator('canvas[data-target="actin"]').waitFor();
    const layer = p.getByLabel("Muscle cell environment");
    assert.equal(await layer.inputValue(), "actin");
    for (const id of ["matrix", "membrane", "glycogen"]) {
      await layer.selectOption(id);
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await cam(), before);
    }
    await slider.fill("96");
    const full = await cv.screenshot();
    await click("Half sensitivity");
    await ready();
    await p.waitForTimeout(380);
    assert.equal(await slider.inputValue(), "96");
    assert.equal(await layer.inputValue(), "glycogen");
    assert.ok(!full.equals(await cv.screenshot()));
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-target="glycogen"]').waitFor();
    assert.equal(await slider.inputValue(), "96");
    assert.equal(await cam(), before);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await layer.selectOption("");
    await click("Glucose");
    await p.locator('canvas[data-target="glucose"]').waitFor();
    assert.equal(await cam(), before);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&t=120&watch=insulin&organ=muscle&view=uptake~reserve!inside&still=1&full=1&angle=cycle&phase=.99&pose=0,0,1,0,0,0&compare=sensitivity",
    );
    await ready();
    const cv = p.locator('.bodyScene[data-state=ready] canvas[data-tissue="uptake"]');
    await cv.waitFor();
    await p.waitForTimeout(400);
    const box = (await cv.boundingBox())!,
      cam = () => cv.getAttribute("data-camera"),
      before = await cam();
    const z = Number(before!.split(",")[2]);
    const px = (Math.min(box.width / 88, box.height / 76) * (z + 1)) / z;
    const slider = p.getByLabel("Scrub transporter delivery");
    const x = box.x + 0.5 * box.width + 16.94 * px,
      y = box.y + 0.5 * box.height - 16.4 * px;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-target="ring-6"]').waitFor();
    const menu = p.getByLabel("Inspect glucose sample"),
      level = p.getByLabel("Magnify muscle membrane");
    assert.equal(await cam(), before);
    assert.equal(await menu.inputValue(), "ring-6");
    await p.locator('[aria-valuetext="Stays outside"]').waitFor();
    await level.selectOption("ring-6");
    await p.locator('canvas[data-extent="ring-6"]').waitFor();
    const detail = await cam();
    assert.notEqual(detail, before);
    await click("Usual");
    await ready();
    await p.locator('[aria-valuetext="Inside cell"]').waitFor();
    assert.equal(await slider.inputValue(), "99");
    assert.equal(await cam(), detail);
    await slider.fill("88");
    await p.locator('[aria-valuetext="Crossing"]').waitFor();
    await level.selectOption("cycle");
    await p.locator('canvas[data-extent="cycle"]').waitFor();
    assert.equal(await cam(), before);
    await level.selectOption("ring-6");
    await p.locator('canvas[data-extent="ring-6"]').waitFor();
    assert.equal(await cam(), detail);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-target="ring-6"]').waitFor();
    assert.equal(await slider.inputValue(), "88");
    assert.equal(await cam(), detail);
    await slider.fill("57");
    await p.locator('[aria-valuetext="Outside"]').waitFor();
    await level.selectOption("cycle");
    await p.locator('canvas[data-extent="cycle"]').waitFor();
    const reset = await cam();
    await menu.selectOption("ring-9");
    await p.locator('canvas[data-target="ring-9"]').waitFor();
    assert.equal(await cam(), reset);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&pair=1&compare=sensitivity&still=1&trace=action&phase=.99&pose=0,.015,1,0,0,0&angle=insulin&match=uptake.ring-6",
    );
    await ready();
    const menu = p.getByLabel("Match a structure in both rows");
    const cells = p.locator('[data-tissue-slot="uptake"]');
    await p.locator('canvas[data-match="uptake.ring-6"]').waitFor();
    assert.equal(await menu.inputValue(), "uptake.ring-6");
    assert.equal(await cells.first().locator("strong").innerText(), "Carrier arrives");
    assert.equal(await cells.last().locator("strong").innerText(), "Stays outside");
    assert.equal(await p.getByLabel("Scrub both muscle membranes").inputValue(), "99");
    await menu.selectOption("uptake.ring-2");
    await p.locator('canvas[data-match="uptake.ring-2"]').waitFor();
    assert.equal(await cells.last().locator("strong").innerText(), "Carrier arrives");
    await menu.selectOption("uptake.ring-6");
    await click("Enter half sensitivity muscle uptake");
    await p.locator('canvas[data-tissue="uptake"][data-target="ring-6"]').waitFor();
    assert.equal(await p.getByLabel("Scrub transporter delivery").inputValue(), "99");
    await p.locator('[aria-valuetext="Stays outside"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=26&organ=stomach&view=antrum~cutaway!!bite-1~bite-1&phase=.52&still=1&angle=at-bite-1&pose=0,.605,.796,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=antrum][data-extent=at-bite-1]");
    await cv.waitFor();
    await p.waitForTimeout(420);
    const range = p.getByLabel("Experiment time"),
      phase = p.getByLabel("Scrub stomach contraction");
    const buttons = p.locator(".bodyMoments button");
    assert.deepEqual(await buttons.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-moment"))), [
      "0",
      "26",
      "47",
      "159",
    ]);
    const bounds = await cv.boundingBox();
    const jump = async (index: number, time: string) => {
      await buttons.nth(index).click();
      await ready();
      await p.waitForTimeout(460);
      assert.equal(await range.inputValue(), time);
      assert.equal(await phase.inputValue(), "52");
      assert.equal(await p.getByLabel("Track a bite").inputValue(), "bite-1");
      assert.deepEqual(await cv.boundingBox(), bounds);
      return cv.screenshot();
    };
    const whole = await jump(0, "0"),
      splitting = await jump(1, "26"),
      fragments = await jump(2, "47"),
      last = await jump(3, "159");
    assert.ok(!whole.equals(splitting) && !splitting.equals(fragments) && !fragments.equals(last));
    assert.ok((await jump(1, "26")).equals(splitting));
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await cv.waitFor();
    await p.waitForTimeout(520);
    assert.equal(await buttons.nth(1).getAttribute("aria-current"), "time");
    assert.equal(await phase.inputValue(), "52");
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-1]").waitFor();
    assert.equal(await range.inputValue(), "26");
    const outside = await p.locator(".bodyScene canvas").getAttribute("data-camera");
    await p.getByLabel("Track a bite").selectOption("bite-7");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-7]").waitFor();
    assert.notEqual(await buttons.nth(1).getAttribute("data-moment"), "26");
    assert.equal(await range.inputValue(), "26");
    assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), outside);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=26&organ=stomach&view=antrum~cutaway!!bite-1~bite-1&phase=.52&still=1&angle=at-bite-1&pose=0,.605,.796,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const wave = p.getByLabel("Scrub stomach contraction");
    await click("Watch sorting");
    await p.locator("canvas[data-extent=pylorus][data-target=sorting]").waitFor();
    assert.equal(await wave.inputValue(), "52");
    await p.waitForTimeout(350);
    const position = await cv.getAttribute("data-camera");
    const seek = async (name: string, phase: string) => {
      await click(name);
      await p.getByRole("button", { name, exact: true, pressed: true }).waitFor();
      await p.waitForFunction(
        (value) =>
          document.querySelector<HTMLInputElement>('[aria-label="Scrub stomach contraction"]')?.value ===
          value,
        phase,
      );
      assert.equal(await wave.inputValue(), phase);
      assert.equal(await cv.getAttribute("data-camera"), position);
      return cv.screenshot();
    };
    const start = await seek("Both pieces approach the outlet", "39");
    const pass = await seek("The small flake crosses the outlet", "68");
    const back = await seek("The coarse piece rolls back", "92");
    assert.ok(!start.equals(pass) && !pass.equals(back));
    await seek("The small flake crosses the outlet", "68");
    await click("Coarse piece");
    await p.locator("canvas[data-target=coarse]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), position);
    await click("Both pieces");
    await p.locator("canvas[data-target=sorting]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), position);
    await click("Follow food");
    await p.locator("canvas[data-extent=one-portion][data-target=flake]").waitFor();
    const travel = p.getByLabel("Follow one portion");
    assert.match((await travel.getAttribute("aria-valuetext"))!, /open pylorus/);
    await click("Step inside");
    await p.locator("canvas[data-extent=in-bend][data-target=flake]").waitFor();
    await click("Reach the duct opening");
    await p.waitForTimeout(420);
    const at = await travel.inputValue(),
      camera = await cv.getAttribute("data-camera");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await p.locator("canvas[data-extent=in-bend][data-target=flake]").waitFor();
    assert.equal(await travel.inputValue(), at);
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "26");
    await click("Reach the downstream folds");
    await p.waitForTimeout(350);
    assert.equal(await travel.inputValue(), "1000");
    await click("Show section");
    await p.locator("canvas[data-extent=one-portion][data-target=flake]").waitFor();
    assert.equal(await travel.inputValue(), "1000");
  }
  {
    const cv = p.locator(".bodyScene canvas");
    const glass = p.locator("[data-loupe=villus][data-rect]");
    for (const q of [
      "case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~flake&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100",
      "case=drink&dose=600&t=24&organ=gut&view=bend~cutaway&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100",
    ]) {
      await p.goto(url + "?" + q);
      await ready();
      await p.locator("canvas[data-extent=in-bend][data-camera]").waitFor();
      await p.waitForTimeout(350);
      const before = await cv.boundingBox(),
        cam = await cv.getAttribute("data-camera");
      await click("Villi");
      await glass.waitFor();
      await p.locator('canvas[data-extent=in-bend][data-target^="leaf-"]').waitFor();
      await glass.locator("i").waitFor();
      const site = await cv.getAttribute("data-target");
      assert.match(site!, /^leaf-\d+$/);
      assert.equal(await cv.getAttribute("data-camera"), cam);
      assert.deepEqual(await cv.boundingBox(), before);
      const box = (await glass.boundingBox())!;
      assert.ok(
        box.x >= before!.x &&
          box.x + box.width <= before!.x + before!.width &&
          box.y >= before!.y &&
          box.y + box.height <= before!.y + before!.height,
      );
      await click("Open the magnified villus");
      await p.getByLabel("Open selected villus").waitFor();
      await p.locator('canvas[data-extent=bend-tip][data-target="' + site + '"]').waitFor();
      assert.equal(await glass.count(), 0);
      await click("Back to folds");
      await glass.waitFor();
      await p.locator('canvas[data-extent=in-bend][data-target="' + site + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), cam);
      assert.equal(await p.getByLabel("Follow one portion").inputValue(), "1000");
      await click("Reach the duct opening");
      await glass.waitFor({ state: "detached" });
    }
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-27321~open&angle=bend-tip&pose=.209,.2,.957,0,0,0&phase=1&still=1&cut=100",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const at = p.getByLabel("Scrub contact");
    await p.locator(".bodyScene[data-state=ready] canvas[data-extent=bend-tip][data-camera]").waitFor();
    await p.getByLabel("Open selected villus").waitFor();
    await p.waitForTimeout(650);
    const pose = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    await cv.click({ position: { x: box.width / 2 - box.height * 0.33, y: box.height * 0.304 } });
    await heading("Glucose at the lining");
    await p.locator("canvas[data-extent=gut-contact-bend][data-target=leaf-27321]").waitFor();
    assert.equal(await at.inputValue(), "8");
    await at.fill("76");
    await p.waitForTimeout(470);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    const blood = await cv.screenshot();
    await p.getByLabel("Follow at the lining").selectOption("fat");
    await heading("Food fat at the lining");
    await p.waitForTimeout(350);
    assert.equal(await at.inputValue(), "76");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.ok(!blood.equals(await cv.screenshot()));
    await click("Back to selected villus");
    await click("Lymph");
    await heading("Central lacteal");
    await click("Follow uptake");
    await heading("Food fat at the lining");
    assert.equal(await at.inputValue(), "76");
    await click("Back to selected villus");
    await heading("Central lacteal");
    await p.goto(
      url +
        "?case=meal&dose=75&t=48&organ=gut&view=bend~antrum!cutaway~leaf-27321-lymph~open&angle=bend-tip&pose=.209,.2,.957,0,0,0&phase=1&still=1&cut=100",
    );
    await ready();
    await p.locator('canvas[data-extent="bend-tip"][data-target="leaf-27321-lymph"]').waitFor();
    await heading("Central lacteal");
    assert.equal(await p.getByRole("button", { name: "Follow uptake", exact: true }).count(), 0);
    await click("Blood");
    await click("Follow uptake");
    await heading("Glucose at the lining");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&live=1&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      lab = p.getByRole("group", { name: "Live experiments" });
    const callout = p.locator(".fieldGlass.focused .sampleCue");
    const t = p.getByLabel("Experiment time");
    const cases = [
      ["Exercise", "Air sac", "Muscle fibres", "blood", "oxygen", "lungs"],
      ["Meal", "Stomach", "Intestinal villus", "outlet", "Glucose", "stomach"],
      ["Water", "Kidney tubule", "Bladder", "tubule", "urine", "kidneys"],
      ["Heat", "Sweat gland", "Skin surface", "pore", "evaporates", "skin"],
    ];
    for (const [exp, a, b, first, second, organ] of cases) {
      await lab.getByRole("button", { name: exp, exact: true }).click();
      await p.getByRole("button", { name: "Select in place · " + a }).waitFor();
      await p.waitForTimeout(550);
      const pose = await cv.getAttribute("data-camera");
      for (const [name, hint] of [
        [a, first],
        [b, second],
      ]) {
        await click("Select in place · " + name);
        await callout.filter({ hasText: hint }).waitFor();
        await p.waitForTimeout(400);
        assert.equal(await cv.getAttribute("data-camera"), pose);
        const obscured = await callout.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return Array.from(document.querySelectorAll("button,input,select,footer")).some((e) => {
            if (!e.getClientRects().length || e.contains(el)) return false;
            const b = e.getBoundingClientRect();
            return (
              Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 3 &&
              Math.min(r.right, b.right) - Math.max(r.left, b.left) > 3
            );
          });
        });
        assert.ok(!obscured, name);
        if (name === a) {
          const enter = p.getByRole("button", { name: "Enter " + organ, exact: true });
          assert.ok((await enter.innerText()).includes(organ));
          assert.match(
            await p.getByRole("button", { name: "Enter · " + a, exact: true }).innerText(),
            /Open/,
          );
        }
      }
      if (exp === "Meal") {
        await t.fill("0");
        await callout.filter({ hasText: "No uptake" }).waitFor();
        await t.fill("48");
        await callout.filter({ hasText: "Glucose" }).waitFor();
      }
    }
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&still=1&organ=heart&beat=.715");
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]"),
      camera = () => cv.getAttribute("data-camera"),
      bar = p.getByLabel("Open the heart wall"),
      rooms = p.getByLabel("Blood in the chambers", { exact: true }),
      seat = p.getByLabel("Heart viewpoint"),
      menu = p.getByLabel("Inspect a heart structure"),
      beat = p.getByLabel("Scrub one heartbeat");
    await cv.waitFor();
    await bar.waitFor();
    await p.waitForTimeout(360);
    const front = await camera();
    await bar.fill("48");
    await menu.waitFor();
    assert.ok(!(await rooms.isVisible()));
    await bar.fill("93");
    await rooms.waitFor();
    assert.equal(await rooms.locator("button").count(), 4);
    const rv = rooms.locator('[data-room="rv"] button');
    if (p.viewportSize()!.width < 711) await rv.tap();
    else await rv.click();
    await heading("Right ventricle");
    assert.equal(await camera(), front);
    assert.equal(await beat.inputValue(), "715");
    await p.locator(".roomMenu").getByRole("button", { name: "Enter", exact: true }).click();
    const turns = p.getByRole("group", { name: "View from the right ventricle", exact: true });
    await turns.waitFor();
    const dial = (await beat.boundingBox())!,
      row = (await turns.boundingBox())!;
    assert.ok(row.y > dial.y + dial.height && row.x + row.width <= p.viewportSize()!.width);
    for (const [action, where] of [
      ["Muscle tip", "apex"],
      ["Outlet", "pulmonary"],
      ["Inlet", "tricuspid"],
    ]) {
      await turns.getByRole("button", { name: action, exact: true }).click();
      const zone = "in-rv-" + where;
      await p.locator('canvas[data-extent="' + zone + '"]').waitFor();
      assert.equal(await seat.inputValue(), zone);
      assert.equal(await menu.inputValue(), "rv");
      assert.equal(await beat.inputValue(), "715");
      assert.equal(
        await turns.getByRole("button", { name: action, exact: true }).getAttribute("aria-pressed"),
        "true",
      );
      if (where === "apex") await p.getByLabel("Blood left after ejection").waitFor();
      else await p.locator('.chamberDial[data-valve="' + where + '"]').waitFor();
    }
    // Turning away from a selected flap clears the local inspection.
    // The section it came from still belongs to the surface slider.
    await menu.selectOption("tricuspid");
    await turns.getByRole("button", { name: "Muscle tip", exact: true }).click();
    await p.locator('canvas[data-extent="in-rv-apex"]').waitFor();
    assert.equal(await menu.inputValue(), "");
    await click("Back to section");
    await rooms.waitFor();
    assert.equal(await bar.inputValue(), "93");
    assert.equal(await camera(), front);
    await bar.fill("28");
    await rooms.waitFor({ state: "hidden" });
    await click("Four chambers");
    await rooms.waitFor();
    assert.notEqual(await camera(), front);
    assert.equal(await bar.inputValue(), "93");
    assert.equal(await beat.inputValue(), "715");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&angle=surface&pose=0,0,1,0,0,0&live=1&still=1");
    await ready();
    const pair = p.locator(".fieldGlass[data-rect]"),
      cv = p.locator("canvas[data-together=air][data-camera]"),
      legs = p.getByRole("group", { name: "Follow blood in the legs" }),
      list = p.getByLabel("Inspect a leg vessel");
    await pair.last().waitFor();
    await cv.waitFor();
    const view = await cv.getAttribute("data-camera");
    const check = async () => {
      await cv.waitFor();
      await pair.last().waitFor();
      assert.equal(await pair.count(), 2);
      assert.equal(await cv.getAttribute("data-camera"), view);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      for (const button of await legs.locator("button").all()) {
        assert.ok(
          await button.evaluate((button) => {
            const r = button.getBoundingClientRect();
            return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }),
        );
      }
    };
    await check();
    assert.deepEqual(await legs.locator("b").allTextContents(), ["193", "78"]);
    await click("To legs");
    await p.locator("canvas[data-leg-trace=supply]").waitFor();
    await check();
    await p.waitForTimeout(320);
    const img = await cv.screenshot();
    await click("To heart");
    await p.locator("canvas[data-leg-trace=return]").waitFor();
    await check();
    await p.waitForTimeout(320);
    assert.ok(!img.equals(await cv.screenshot()));
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("leg"), "return");
    assert.equal(new URL(link).searchParams.get("windows"), null);
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-leg-trace=return]").waitFor();
    await check();
    await list.selectOption("FJ2102");
    await p.getByLabel("Open Calf pump").waitFor();
    assert.equal(await pair.count(), 0);
    assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), view);
    await click("To legs");
    await p.getByLabel("Open O₂ exchange").waitFor();
    assert.equal(await list.inputValue(), "FJ2074");
    await click("Clear");
    await check();
    await click("Done");
    await p.locator("canvas[data-leg-trace]").waitFor({ state: "detached" });
    await check();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&angle=surface&pose=0,0,1,0,0,0&live=1&still=1&leg=supply");
    await ready();
    const body = p.locator("canvas[data-leg-trace][data-camera]"),
      bar = p.getByLabel("Scrub heartbeat on the blood route"),
      list = p.getByLabel("Inspect a leg vessel"),
      lens = p.locator(".pumpGlass[data-rect]");
    await body.waitFor();
    const camera = await body.getAttribute("data-camera"),
      stride = await body.getAttribute("data-stride");
    const checkPump = async (direction: "supply" | "return") => {
      const left = direction === "supply";
      await lens.waitFor();
      await p.locator("canvas[data-leg-trace=" + direction + '][data-beat="0.22"]').waitFor();
      assert.equal(await list.inputValue(), left ? "FJ3413" : "FJ3441");
      assert.equal(await body.getAttribute("data-camera"), camera);
      assert.equal(await body.getAttribute("data-stride"), stride);
      assert.equal(await bar.inputValue(), "220");
      assert.equal(await lens.locator("small").textContent(), left ? "83 mL" : "75 mL");
      assert.equal(
        await lens.locator("output").textContent(),
        left ? "To aorta 936 mL/s" : "From body 150 mL/s",
      );
    };
    await click("At heart");
    await lens.waitFor();
    assert.equal(await lens.locator("output").textContent(), "To aorta 0 mL/s");
    await bar.fill("220");
    await checkPump("supply");
    await click("Isolate left ventricle");
    await lens.locator('.glass[aria-pressed="true"]').waitFor();
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("beat"), "0.22");
    assert.equal(new URL(link).searchParams.get("isolateRoom"), "1");
    await p.goto(link);
    await ready();
    await checkPump("supply");
    await lens.locator('.glass[aria-pressed="true"]').waitFor();
    await click("To heart");
    await checkPump("return");
    await click("Open right atrium");
    await p.getByLabel("Scrub one heartbeat").waitFor();
    assert.equal(await p.getByLabel("Scrub one heartbeat").inputValue(), "220");
    assert.equal(await p.getByLabel("Inspect a heart structure").inputValue(), "ra");
    await click("Back to blood route");
    await checkPump("return");
    await click("Clear");
    await p.locator("canvas[data-together=air]").waitFor();
    assert.equal(await p.locator(".fieldGlass").count(), 2);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&angle=surface&pose=0,0,1,0,0,0&live=1&still=1");
    await ready();
    const bar = p.getByLabel("Absorption in the villus window"),
      body = p.locator(".bodyScene canvas[data-camera]"),
      share = p.locator(".balance .shares button").filter({ hasText: "Blood + tissue" }),
      intake = p.locator('.fieldGlass[data-loupe="absorb"][data-rect]'),
      liver = p.locator('.fieldGlass[data-loupe="lobule"][data-rect]');
    await intake.waitFor();
    await bar.fill("82");
    const where = await body.getAttribute("data-camera"),
      here = await intake.getAttribute("data-rect");
    const same = async () => {
      await liver.waitFor();
      await intake.waitFor();
      assert.equal(await body.getAttribute("data-camera"), where);
      assert.equal(await intake.getAttribute("data-rect"), here);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      assert.equal(await bar.inputValue(), "82");
    };
    await share.click();
    await same();
    assert.match(await liver.innerText(), /73\.6 mg\/dL/);
    assert.match(await intake.innerText(), /0\.61 g\/min/);
    await click("Select in place · Liver lobule");
    await p.locator('.fieldGlass.focused[data-loupe="lobule"]').waitFor();
    await same();
    await click("Enter · Liver lobule");
    await p.locator("canvas[data-tissue=sinusoids]").waitFor();
    await click("Full lobule");
    await click("Central vein");
    await p.locator('canvas[data-target="central"]').waitFor();
    await click("Back to absorption");
    await same();
    await click("Protein");
    await p.locator("canvas[data-nutrient=Protein]").waitFor();
    await share.click();
    await liver.waitFor();
    assert.match(await liver.innerText(), /9\.9 mg\/dL/);
    assert.match(await intake.innerText(), /0\.10 g\/min/);
    await click("Beyond the liver");
    await p.locator("canvas[data-extent=meal-route]").waitFor();
    assert.equal(await liver.count(), 0);
    await click("Into liver");
    await liver.waitFor();
    await p.getByLabel("Experiment time").fill("0");
    await intake.getByText("No uptake now").waitFor();
    assert.match(await liver.innerText(), /0\.0 mg\/dL/);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&angle=surface&pose=0,0,1,0,0,0&live=1&still=1&trace=mealCirculating",
    );
    await ready();
    await p.locator('.fieldGlass[data-loupe="lobule"][data-rect]').waitFor();
    await click("Enter · Liver lobule");
    await click("Track glucose");
    const cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Scrub nutrient crossing");
    await bar.fill("49");
    await p.locator("canvas[data-extent=blood-channel]").waitFor();
    const original = await cv.getAttribute("data-camera");
    await click("Select crossing glucose");
    await p.locator("canvas[data-target=cargo]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), original);
    await click("Glucose");
    await click("Follow glucose");
    await p.locator("canvas[data-extent=with-solute]").waitFor();
    await bar.fill("84");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[4]) < -14,
    );
    assert.equal(await bar.getAttribute("aria-valuetext"), "Through GLUT2");
    const pose = await cv.getAttribute("data-camera");
    await click("GLUT2");
    await p.locator("canvas[data-target=carrier]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Storage");
    await p.locator("canvas[data-tissue=lobule]").waitFor();
    await click("Back to channel");
    await p.locator("canvas[data-extent=with-solute][data-target=carrier]").waitFor();
    assert.equal(await bar.inputValue(), "84");
    await bar.fill("99");
    await p.waitForFunction(
      () =>
        Number(document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[4]) < -17,
    );
    await click("Back to lobule");
    await click("Back to absorption");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=8&trace=mealCirculating&organ=liver&view=sinusoid-wall~sinusoids!portal-glucose!blood&cut=100&phase=.16&still=1&angle=with-solute&pose=.035,.0856,.9957,0,0,0&full=1",
    );
    await ready();
    await p.locator("canvas[data-extent=with-solute]").waitFor();
    await bar.fill("99");
    assert.equal(await bar.getAttribute("aria-valuetext"), "In blood");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&trace=proteinCirculating&organ=liver&view=sinusoid-wall~sinusoids!portal-amino!blood&cut=100&phase=.84&still=1&angle=with-solute&pose=.035,.0856,.9957,0,0,0&full=1",
    );
    await ready();
    await bar.fill("98");
    assert.equal(await bar.getAttribute("aria-valuetext"), "Beside a cell");
    assert.equal(await p.getByRole("button", { name: "GLUT2", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&trace=mealCirculating&organ=liver&view=sinusoids~portal-glucose&phase=.134&still=1&angle=portal-tract&pose=.074,-.16,.984,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Red cell passage", { exact: true });
    await p.locator("canvas[data-extent=portal-tract]").waitFor();
    const where = await cv.getAttribute("data-camera");
    await click("One red cell");
    await p.locator("canvas[data-target=cell-0]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), where);
    assert.equal(await bar.inputValue(), "7");
    await click("Travel with selected red cell");
    const aimAt = async (min: number, max: number) =>
      p.waitForFunction(
        ([a, b]) => {
          const x = Number(
            document.querySelector(".bodyScene canvas")?.getAttribute("data-camera")?.split(",")[3],
          );
          return x > a && x < b;
        },
        [min, max],
      );
    await aimAt(48, 52);
    await bar.fill("48");
    await aimAt(30, 32);
    const there = await cv.getAttribute("data-camera");
    assert.equal(await bar.getAttribute("aria-valuetext"), "In the channel");
    await bar.fill("99");
    await aimAt(3, 7);
    assert.equal(await bar.getAttribute("aria-valuetext"), "Drainage");
    await bar.fill("48");
    await aimAt(30, 32);
    assert.equal(await cv.getAttribute("data-camera"), there);
    await click("Via artery");
    await bar.fill("5");
    await p.locator("canvas[data-target=cell-1]").waitFor();
    await aimAt(46, 51);
    assert.equal(await bar.getAttribute("aria-valuetext"), "Artery");
    await click("Track glucose");
    await p.locator("canvas[data-tissue=sinusoid-wall]").waitFor();
    await click("Back to lobule");
    await p.locator("canvas[data-target=cell-1][data-extent=lobule-ride]").waitFor();
    await aimAt(46, 51);
    assert.equal(await bar.inputValue(), "5");
    await click("Pull back");
    await p.locator("canvas[data-extent=portal-tract]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), where);
    await click("All channels");
    await p.locator('canvas[data-target=""]').waitFor();
    await click("Back to absorption");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&angle=surface&pose=0,0,1,0,0,0&live=1&still=1&trace=lymphFat&across=.78&junctionAt=.47",
    );
    await ready();
    const cv = p.locator("canvas[data-together=junction]"),
      gut = p.locator(".fieldGlass[data-loupe=absorb][data-rect]"),
      vein = p.locator(".fieldGlass[data-loupe=junction][data-rect]");
    const passage = p.getByLabel("Passage into the vein"),
      uptake = p.getByLabel("Absorption in the villus window");
    await vein.waitFor();
    await gut.waitFor();
    assert.match(await vein.innerText(), /0\.110 g\/min/);
    assert.match(await gut.innerText(), /0\.17 g\/min/);
    const before = await cv.getAttribute("data-camera");
    await click("Fit duct");
    await p.locator("canvas[data-extent=duct-route]").waitFor();
    await p.waitForTimeout(370);
    const eye = await cv.getAttribute("data-camera");
    assert.notEqual(eye, before);
    assert.equal(await passage.inputValue(), "47");
    await passage.fill("29");
    await click("Select in place · Lymph into blood");
    await p.locator(".fieldGlass.focused[data-loupe=junction]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await cv.getAttribute("data-nutrient"), "Fat");
    assert.equal(await uptake.inputValue(), "78");
    await click("Enter · Lymph into blood");
    await p.locator('canvas[data-tissue="lymph-valve"]').waitFor();
    const local = p.getByLabel("One lymph pulse");
    assert.equal(await local.inputValue(), "29");
    await local.fill("85");
    await click("Back to absorption");
    await vein.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await passage.inputValue(), "85");
    assert.equal(await uptake.inputValue(), "78");
    await click("Link to this view");
    const share = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(share).searchParams.get("junctionAt"), "0.85");
    await p.goto(share);
    await ready();
    await vein.waitFor();
    assert.equal(await passage.inputValue(), "85");
    assert.equal(await uptake.inputValue(), "78");
    const clock = p.getByLabel("Experiment time");
    assert.equal(await clock.inputValue(), "120");
    await clock.fill("0");
    await vein.getByText("No meal fat now").waitFor();
    await gut.getByText("No uptake now").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&trace=lymphFat&organ=vessels&view=lymph-valve~fat-pair&angle=lymph-mouth&phase=.47&still=1&cut=87",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      dial = p.getByLabel("One lymph pulse"),
      cut = p.getByLabel("Open junction wall");
    await p.locator("canvas[data-extent=lymph-mouth]").waitFor();
    const front = await cv.getAttribute("data-camera");
    await click("From the vein");
    await p.locator("canvas[data-extent=from-vein]").waitFor();
    assert.equal(await cut.count(), 0);
    const eye = await cv.getAttribute("data-camera");
    assert.notEqual(eye, front);
    await p.waitForTimeout(430);
    const box = (await cv.boundingBox())!;
    const x = box.x + 0.5 * box.width,
      y = box.y + 0.5 * box.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=fat]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Package");
    await dial.fill("5");
    await p.waitForTimeout(260);
    const closed = await cv.screenshot();
    await dial.fill("35");
    await p.waitForTimeout(270);
    assert.ok(!closed.equals(await cv.screenshot()));
    await click("Right flap");
    await p.locator("canvas[data-target=far]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Back to section");
    await p.locator("canvas[data-extent=lymph-mouth]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), front);
    assert.equal(await cut.inputValue(), "87");
    assert.equal(await dial.inputValue(), "35");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=0&trace=lymphFat&organ=vessels&view=lymph-valve~fat-pair&angle=from-vein&phase=.47&still=1&cut=100&full=1",
    );
    await ready();
    await p.locator("canvas[data-extent=from-vein]").waitFor();
    assert.equal(await dial.getAttribute("aria-valuetext"), "Open passage");
    assert.equal(await p.getByRole("button", { name: "Package", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=180&organ=vessels&view=adipose~transit~~site-5&angle=lipase-site-5&pose=0,0,1,0,0,0&trace=fatCirculating&still=1&phase=.54&full=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      dial = p.getByLabel("Release of fatty acids");
    await p.locator("canvas[data-extent=lipase-site-5]").waitFor();
    await p.waitForTimeout(460);
    const eye = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    const x = box.x + 0.5 * box.width,
      y = box.y + 0.5 * box.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=lipase]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Support");
    await p.locator("canvas[data-target=anchor]").waitFor();
    await click("Package");
    await p.locator("canvas[data-target=cargo]").waitFor();
    await dial.fill("38");
    assert.equal(await dial.getAttribute("aria-valuetext"), "Contact");
    await p.waitForTimeout(300);
    const contact = await cv.screenshot();
    await click("Fatty acids");
    await p.locator("canvas[data-target=uptake]").waitFor();
    assert.equal(await dial.getAttribute("aria-valuetext"), "Release");
    await click("Package");
    await dial.fill("85");
    await p.waitForTimeout(270);
    assert.equal(await dial.getAttribute("aria-valuetext"), "Separate");
    assert.ok(!contact.equals(await cv.screenshot()));
    await click("Back to tissue");
    await p.locator("canvas[data-target=lipase-5]").waitFor();
    assert.notEqual(await cv.getAttribute("data-camera"), eye);
    await click("Open lipase site");
    await p.locator("canvas[data-extent=lipase-site-5]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await dial.inputValue(), "85");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=0&organ=vessels&view=adipose~transit~cargo~site-2&angle=lipase-site-2&pose=0,0,1,0,0,0&trace=fatCirculating&still=1&phase=.54&full=1",
    );
    await ready();
    await p.locator("canvas[data-extent=lipase-site-2]").waitFor();
    assert.equal(await dial.count(), 0);
    assert.equal(await p.getByRole("button", { name: "Package", exact: true }).count(), 0);
    await click("Back to tissue");
    await p.locator("canvas[data-target=lipase-2]").waitFor();
    await click("Back to meal fat");
    await ready();
    assert.equal(await p.getByRole("button", { name: "Open lipase site", exact: true }).count(), 0);
  }
  {
    const cv = p.locator(".bodyScene canvas"),
      clock = p.getByLabel("Experiment time");
    const link = p.locator(".bodyScene .followBody:visible");
    const phone = p.viewportSize()!.width < 711;
    for (const [query, from, to] of [
      ["case=run&dose=60&t=48&organ=heart&scope=body&live=1&still=1", "heart", "muscle"],
      ["case=meal&dose=75&food=mixed&t=48&organ=pancreas&scope=body&live=1&still=1", "pancreas", "liver"],
      ["case=heat&dose=38&t=126&organ=kidneys&scope=body&live=1&still=1", "kidneys", "skin"],
      ["case=drink&dose=600&t=60&organ=gut&scope=body&live=1&still=1", "gut", "kidneys"],
    ]) {
      await p.goto(url + "?" + query);
      await ready();
      await p.locator("canvas[data-preview=" + from + "]").waitFor();
      await link.waitFor();
      await p.waitForTimeout(460);
      const box = (await link.boundingBox())!;
      const scene = (await p.locator(".bodyScene").boundingBox())!;
      assert.ok(box.x >= scene.x - 1 && box.x + box.width <= scene.x + scene.width + 1 && box.height >= 28);
      const time = await clock.inputValue(),
        eye = await cv.getAttribute("data-camera");
      const cue = phone ? link.locator("small") : p.locator(".bodyScene .spotInfo p").first();
      await cue.waitFor();
      assert.match(await cue.innerText(), /[0-9]/);
      if (from === "pancreas") {
        const old = await cue.innerText();
        await clock.fill("0");
        await p.waitForTimeout(320);
        assert.notEqual(await cue.innerText(), old);
        await clock.fill(time);
        await p.waitForTimeout(290);
      }
      if (phone) await link.tap();
      else await link.click();
      await p.locator("canvas[data-preview=" + to + "]").waitFor();
      await p.waitForTimeout(360);
      assert.equal(await clock.inputValue(), time);
      assert.equal(await cv.getAttribute("data-camera"), eye);
    }
  }
  {
    const cv = p.locator(".bodyScene canvas"),
      slot = p.locator(".workingOrgan[data-rect]");
    const phone = p.viewportSize()!.width < 711;
    for (const [query, kind] of [
      ["case=run&dose=60&t=48&organ=heart&scope=body&live=1&still=1&beat=.725", "chambers"],
      ["case=meal&dose=75&food=mixed&t=48&organ=pancreas&scope=body&live=1&still=1", "islet"],
      ["case=meal&dose=75&food=mixed&t=48&organ=liver&scope=body&live=1&still=1", "lobule"],
    ]) {
      await p.goto(url + "?" + query);
      await ready();
      await slot.waitFor();
      await p.waitForTimeout(400);
      const eye = await cv.getAttribute("data-camera");
      const clock = p.getByLabel("Experiment time"),
        at = await clock.inputValue();
      const hit = async (u: number, v: number) => {
        const b = (await slot.boundingBox())!,
          x = b.x + u * b.width,
          y = b.y + v * b.height;
        if (phone) await p.touchscreen.tap(x, y);
        else await p.mouse.click(x, y);
        await p.waitForTimeout(300);
      };
      const heart = kind === "chambers";
      if (heart) {
        for (const [x, y, id] of [
          [0.365, 0.63, "rv"],
          [0.62, 0.374, "la"],
          [0.375, 0.38, "ra"],
          [0.592, 0.64, "lv"],
        ] as const) {
          await hit(x, y);
          assert.equal(await cv.getAttribute("data-inset"), "chambers." + id);
          assert.equal(await cv.getAttribute("data-beat"), "0.725");
        }
      } else await hit(0.5, 0.5);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      const key = (await cv.getAttribute("data-inset"))!;
      assert.ok(key.startsWith(kind + ".") && key.length > kind.length + 1);
      const entry = slot.locator("button");
      if (phone) await entry.tap();
      else await entry.click();
      await p.locator('canvas[data-target="' + key.split(".")[1] + '"]').waitFor();
      if (heart) assert.equal(await cv.getAttribute("data-beat"), "0.725");
      await click("Back to body");
      await slot.waitFor();
      await p.waitForTimeout(450);
      assert.equal(await cv.getAttribute("data-inset"), key);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.equal(await clock.inputValue(), at);
      if (heart) {
        await click("Link to this view");
        const link = await p.getByLabel("View link", { exact: true }).inputValue();
        assert.equal(new URL(link).searchParams.get("sampleAt"), key);
        await p.goto(link);
        await ready();
        await slot.waitFor();
        assert.equal(await cv.getAttribute("data-inset"), key);
      }
    }
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gastric-fluid~antrum!cutaway!juice&phase=.39&angle=surface&pose=0,.166,.986,0,0,0&still=1&full=1",
    );
    await ready();
    const cut = p.getByLabel("Open the mucus layer");
    assert.equal(await cut.inputValue(), "0");
    await cut.fill("100");
    const cv = p.locator(".bodyScene canvas");
    const flow = p.getByLabel("Scrub the current");
    await flow.fill("53");
    await p.waitForTimeout(470);
    const pose = await cv.getAttribute("data-camera");
    const tap = async (at: number, key: string) => {
      const b = (await cv.boundingBox())!,
        scale = Math.min(1, (85 * b.width) / (116 * b.height));
      const x = b.x + b.width * 0.51,
        y = b.y + b.height * (0.5 + at * scale);
      if (p.viewportSize()!.width <= 710) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.waitForTimeout(390);
      assert.equal(await cv.getAttribute("data-target"), key);
      assert.equal(await cv.getAttribute("data-camera"), pose);
    };
    await tap(0.375, "blood");
    await tap(0.255, "lining");
    await click("Probe mucus");
    const acid = p.getByLabel("Surface acid challenge");
    await acid.waitFor();
    assert.equal(await acid.inputValue(), "53");
    await acid.fill("92");
    await click("Back to juice");
    await cut.waitFor();
    await p.waitForTimeout(480);
    assert.equal(await flow.inputValue(), "53");
    assert.equal(await cut.inputValue(), "100");
    assert.equal(await cv.getAttribute("data-target"), "lining");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await cut.fill("0");
    await p.locator("canvas[data-tissue=gastric-fluid]:not([data-target=lining])").waitFor();
    assert.equal(await cut.inputValue(), "0");
    assert.equal(await p.getByRole("button", { name: "Surface cells", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gastric-fluid~antrum!cutaway!juice&phase=.63&angle=surface&pose=0,.166,.986,0,0,0&still=1&cut=100&full=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-tissue=gastric-fluid]");
    const flow = p.getByLabel("Scrub the current");
    await p.waitForTimeout(340);
    const home = await cv.getAttribute("data-camera");
    await click("Loose edge");
    await p.waitForTimeout(360);
    assert.equal(await cv.getAttribute("data-camera"), home);
    await click("Follow edge");
    await p.locator('canvas[data-extent="with-flake"]').waitFor();
    const focus = async (n: number) => {
      await flow.fill(String(n));
      await p.waitForTimeout(480);
      const frame = (await cv.getAttribute("data-camera"))!;
      const coords = frame.split(",").map(Number);
      assert.ok(
        coords[3] > 5 && coords[3] < 83 && Math.abs(coords[4]) < 36 && Math.abs(coords[5]) < 25,
        frame,
      );
      return frame;
    };
    const before = await focus(11);
    const after = await focus(78);
    assert.ok(Number(after.split(",")[3]) > Number(before.split(",")[3]) + 25);
    assert.equal(await focus(11), before);
    await click("One protein cut");
    await p.getByLabel("One pepsin cut").waitFor();
    await click("Back to juice");
    await cv.waitFor();
    await p.waitForTimeout(470);
    assert.equal(await flow.inputValue(), "11");
    assert.equal(await cv.getAttribute("data-camera"), before);
    assert.equal(await cv.getAttribute("data-target"), "flake");
    await click("Whole sample");
    await p.waitForTimeout(420);
    assert.equal(await cv.getAttribute("data-camera"), home);
  }
  {
    await p.goto(
      url + "?case=meal&food=mixed&dose=75&t=48&still=1&organ=stomach&view=cutaway&cut=68&phase=.36&full=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const wall = p.getByLabel("Open stomach wall");
    const squeeze = p.getByLabel("Scrub stomach contraction");
    await wall.waitFor();
    await p.waitForTimeout(370);
    const before = await cv.getAttribute("data-camera");
    await squeeze.fill("43");
    for (const [pick, action, key, open] of [
      ["Gastric juice", "In the juice", "juice", "0"],
      ["Folds", "Acid in mucus", "lining", "100"],
      ["Contents", "Watch food tear", "meal", "0"],
    ]) {
      await click(pick);
      await p.locator("canvas[data-target=" + key + "]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), before);
      await click(action);
      const flow = p.getByLabel("Scrub the current");
      await flow.waitFor();
      if (key === "meal") {
        await p.locator('canvas[data-extent="with-flake"][data-target=flake]').waitFor();
        const init = await flow.inputValue();
        await p.waitForTimeout(650);
        assert.notEqual(await flow.inputValue(), init);
        await click("Whole sample");
      }
      assert.equal(await p.getByLabel("Open the mucus layer").inputValue(), open);
      if (key === "lining") assert.equal(await flow.inputValue(), "62");
      await click("Back to cutaway");
      await p.locator("canvas[data-tissue=cutaway][data-target=" + key + "]").waitFor();
      await p.waitForTimeout(340);
      assert.equal(await cv.getAttribute("data-camera"), before);
      assert.equal(await wall.inputValue(), "68");
      assert.equal(await squeeze.inputValue(), "43");
    }
    await click("Outlet");
    await click("Past the outlet");
    await p.locator("canvas[data-tissue=bend]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&still=1&phase=.38&view=activity~FJ2444~wall&cut=75&angle=surface&pose=0,0,1,0,0,0&full=1",
    );
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await p.locator("canvas[data-part=FJ2444]").waitFor();
    await p.waitForTimeout(390);
    const eye = await cv.getAttribute("data-camera");
    await click("Enter branch");
    const map = p.getByRole("button", { name: "Branch map" });
    const step = p.getByLabel("Travel along the bronchus");
    await map.waitFor();
    assert.equal(await step.inputValue(), "95");
    assert.equal(await p.getByLabel("Upper airway breath phase").inputValue(), "38");
    assert.equal(await map.locator("polygon").count(), 5);
    const from = (await map.boundingBox())!;
    await click("Branch map");
    assert.match(await map.innerText(), /Left upper lobe/);
    assert.ok((await map.boundingBox())!.width > from.width + 42);
    const side = await map.locator("circle").getAttribute("cx");
    await click("Fork");
    assert.notEqual(await map.locator("circle").getAttribute("cx"), side);
    const routes = p.getByLabel("Travel to a lung branch");
    await routes.selectOption("FJ2442");
    assert.equal(await step.inputValue(), "0");
    await click("Split");
    assert.match(await map.innerText(), /Left lower lobe/);
    await click("Branch map");
    await step.fill("95");
    await p.waitForTimeout(440);
    const b = (await cv.boundingBox())!,
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    if (p.viewportSize()!.width <= 710) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=FJ2442]").waitFor();
    assert.equal(await step.inputValue(), "95");
    await click("Back to lungs");
    await p.locator("canvas[data-part=FJ2444]").waitFor();
    await p.waitForTimeout(540);
    assert.equal(await cv.getAttribute("data-camera"), eye);
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=air-sac~bronchiole!activity%2521FJ2458!sacs&narrow=40&still=1&phase=.45&angle=surface&pose=0,0,1,0,0,0&cut=85",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=air-sac][data-camera]");
    await cv.waitFor();
    const eye = await cv.getAttribute("data-camera");
    const phase = p.getByLabel("Air sac breath phase");
    const aim = p.getByLabel("Experiment time");
    const time = await aim.inputValue();
    await click("Compare air");
    const labels = p.locator(".fillingLabels b");
    await labels.nth(1).waitFor();
    const loss = p.getByLabel("Airway diameter loss");
    assert.equal(await phase.inputValue(), "45");
    assert.deepEqual(await labels.allTextContents(), ["Emptying", "Filling"]);
    await click("See delay");
    await p.waitForTimeout(370);
    assert.equal(await phase.inputValue(), "48");
    const box = (await cv.boundingBox())!;
    for (const right of [true, false]) {
      const x = box.x + box.width * (right ? 0.75 : 0.25);
      const y = box.y + box.height * 0.482;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator(right ? "canvas[data-target=space-1]" : "canvas[data-target='']").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), eye);
    }
    await loss.fill("0");
    await p.locator(".fillingLabels b[data-action=Emptying]").nth(1).waitFor();
    const walls = p.locator(".fillingLabels svg polygon:last-child");
    assert.equal(await walls.nth(0).getAttribute("points"), await walls.nth(1).getAttribute("points"));
    await click("Try 40%");
    await p.locator(".fillingLabels b[data-action=Filling]").waitFor();
    assert.notEqual(await walls.nth(0).getAttribute("points"), await walls.nth(1).getAttribute("points"));
    await click("One view");
    await cv.and(p.locator("[data-extent=surface]")).waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Back to airway");
    await p.locator("canvas[data-tissue=bronchiole]").waitFor();
    assert.equal(await loss.inputValue(), "40");
    assert.equal(await p.getByLabel("Airway breath phase").inputValue(), "48");
    assert.equal(await aim.inputValue(), time);
  }

  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&pair=1&compare=sensitivity&still=1&trace=action&phase=.88&pose=0,.015,1,0,0,0&angle=insulin",
    );
    await ready();
    const menu = p.getByLabel("Match a structure in both rows");
    const scrub = p.getByLabel("Scrub both muscle membranes");
    const slots = p.locator('[data-tissue-slot="uptake"]');
    const probe = p.locator('canvas[data-paired-site="ring-6"]');
    const matched = p.locator('canvas[data-match="uptake.ring-6"]');
    await click("Follow sugar");
    await probe.waitFor();
    await matched.waitFor();
    assert.equal(await menu.inputValue(), "uptake.ring-6");
    assert.equal(await scrub.inputValue(), "88");
    assert.deepEqual(await slots.locator("strong").allTextContents(), ["Crossing", "Stays outside"]);
    await click("Replay crossing");
    await p.locator('[aria-valuetext="Usual: Inside cell. Half sensitivity: Stays outside"]').waitFor();
    await p.getByRole("button", { name: "Replay crossing", exact: true }).waitFor();
    assert.equal(await scrub.inputValue(), "100");
    for (const [i, y] of [0.892, 0.273].entries()) {
      await click("Clear glucose 6 in both rows");
      await matched.waitFor({ state: "hidden" });
      const box = (await slots.nth(i).boundingBox())!;
      await p.mouse.click(box.x + box.width / 2, box.y + y * box.height);
      await matched.waitFor();
    }
    await click("All sites");
    await probe.waitFor({ state: "hidden" });
    assert.equal(await menu.inputValue(), "uptake.ring-6");
    assert.equal(await slots.first().locator("strong").innerText(), "Carrier arrives");
    await menu.selectOption("uptake.ring-2");
    await click("Follow sugar");
    await p.locator('canvas[data-paired-site="ring-2"]').waitFor();
    assert.deepEqual(await slots.locator("strong").allTextContents(), ["Inside cell", "Inside cell"]);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&pair=1&compare=sensitivity&still=1&trace=action&phase=.88&pose=0,.015,1,0,0,0&angle=insulin&match=uptake.ring-6&site=ring-6",
    );
    await ready();
    await probe.waitFor();
    assert.equal(await scrub.inputValue(), "88");
    await click("Enter half sensitivity muscle uptake");
    await p.locator('canvas[data-tissue="uptake"][data-target="ring-6"]').waitFor();
    assert.equal(await p.getByLabel("Scrub transporter delivery").inputValue(), "88");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&live=1&still=1");
    await ready();
    const cv = p.locator(".maximized canvas[data-camera]");
    await cv.waitFor();
    await p.locator(".fieldGlass[data-rect]").last().waitFor();
    const viewport = p.viewportSize()!;
    for (const size of [320, 360, 390, 768, viewport.width]) {
      await p.setViewportSize({ width: size, height: viewport.height });
      await p.waitForTimeout(230);
      assert.ok(
        await p.locator(".home").evaluate((el) => {
          const controls = [...el.querySelectorAll<HTMLElement>(":scope > button")];
          const rects = controls.map((c) => c.getBoundingClientRect());
          return (
            rects.length === 3 &&
            rects.every(
              (r, i) =>
                r.width > 22 &&
                r.height > 20 &&
                (!i || rects[i - 1].right < r.left) &&
                controls[i].contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) &&
                r.x >= 0 &&
                r.right <= window.innerWidth &&
                controls[i].scrollWidth <= r.width + 2,
            )
          );
        }),
        "Watch navigation at " + size,
      );
    }
    await p.waitForTimeout(800);
    const box = await cv.boundingBox();
    const before = await cv.getAttribute("data-camera");
    await click("Explore");
    await click("Locate");
    const field = p.getByLabel("Search activities");
    await field.fill("lungs");
    await p.locator(".locationRow").waitFor();
    await field.press("Enter");
    await p.locator('canvas[data-preview="lungs"]').waitFor();
    await p.waitForTimeout(650);
    assert.deepEqual(await cv.boundingBox(), box);
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Enter lungs");
    await p.locator('canvas[data-preview=""][data-lens=Surface]').waitFor();
    await click("Back to body");
    await p.locator('canvas[data-preview="lungs"]').waitFor();
    await click("Paths");
    await click("Open cross an air sac");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    await heading("Inside an air sac");
    if (viewport.width <= 710 && viewport.height >= 800) {
      const cell = (await p.locator('canvas[data-tissue="air-sac"]').boundingBox())!;
      assert.ok(cell.height >= 260);
      assert.ok(cell.y + cell.height <= (await p.locator(".bodyScene .sites").boundingBox())!.y);
      assert.ok((await p.locator(".quick").boundingBox())!.y < viewport.height - 42);
    }
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Leave path");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=activity&still=1&beat=.24");
    await ready();
    const cv = p.locator('canvas[data-extent="pump"]');
    const slider = p.getByLabel("Scrub one heartbeat");
    await p.locator('.beatControl[data-phase="0.24"]').waitFor();
    await p.waitForTimeout(480);
    const camera = () => cv.getAttribute("data-camera");
    const front = await camera();
    const box = (await cv.boundingBox())!;
    await p.mouse.click(box.x + box.width * 0.51, box.y + box.height * 0.56);
    await p.waitForTimeout(200);
    await heading("Right ventricle");
    await slider.fill("48");
    await p.locator('.beatControl[data-phase="0.48"][data-part=rv]').waitFor();
    assert.equal(await camera(), front);
    await p.getByLabel("Inspect circulation").selectOption("pulmonary");
    await heading("Pulmonary arteries");
    assert.equal(await camera(), front);
    await click("Turn heart around");
    await p.waitForTimeout(420);
    assert.notEqual(await camera(), front);
    await click("To lungs");
    await p.locator('canvas[data-extent="lung-arteries"]').waitFor();
    await p.locator('.chamberDial[data-phase="0.48"]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&live=1&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      share = (n: string) => p.locator(".shares button").filter({ hasText: n }),
      wave = p.getByLabel("Contraction in the stomach window"),
      wall = p.getByLabel("Absorption in the villus window"),
      clock = p.getByLabel("Experiment time"),
      downstream = p.locator('[data-loupe="filter"][data-rect] .glass');
    await downstream.waitFor();
    await p.waitForTimeout(460);
    const pose = await cv.getAttribute("data-camera");
    for (const [part, amount, place] of [
      ["Stomach", "81 mL", "water"],
      ["Intestine", "199 mL", "intestinalWater"],
      ["Absorbed", "320 mL", "absorbed"],
    ]) {
      assert.ok((await share(part).innerText()).includes(amount));
      await share(part).click();
      await p.locator("canvas[data-drink-place=" + place + "]").waitFor();
      await wall.waitFor();
      await p.waitForTimeout(290);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await clock.inputValue(), "48");
    }
    await wave.fill("37");
    await wall.fill("62");
    await click("Enter · Intestinal villus");
    await p.locator("canvas[data-crossing=water]").waitFor();
    const slide = p.getByLabel("Scrub absorption");
    assert.equal(await slide.inputValue(), "62");
    await slide.fill("78");
    await p.waitForTimeout(270);
    await click("Back to body");
    await wall.waitFor();
    await p.waitForTimeout(370);
    assert.equal(await wall.inputValue(), "78");
    assert.equal(await wave.inputValue(), "37");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("trace"), "absorbed");
    await p.goto(link);
    await ready();
    await wall.waitFor();
    assert.equal(await wall.inputValue(), "78");
    assert.equal(await wave.inputValue(), "37");
    assert.equal(await cv.getAttribute("data-preview"), "gut");
    await share("Stomach").click();
    await p.locator("canvas[data-drink-place=water]").waitFor();
    await p.locator(".sum").getByRole("button", { name: "Kidneys", exact: true }).click();
    await downstream.waitFor();
    await share("Intestine").click();
    await wall.waitFor();
    await clock.fill("0");
    await ready();
    await p.getByText("No uptake now", { exact: true }).waitFor();
    assert.equal(await wall.count(), 0);
    await share("Intestine").click();
    await downstream.waitFor();
  }
  {
    await p.goto(
      url + "?case=drink&dose=600&t=48&organ=kidneys&view=nephron~kidney&still=1&full=1&cut=100&phase=.31",
    );
    await ready();
    const water = p.getByLabel("Filtrate along the tubule"),
      loop = p.getByLabel("Filtrate around the loop"),
      cv = p.locator(".bodyScene canvas"),
      time = p.getByLabel("Experiment time");
    await water.waitFor();
    await p.waitForTimeout(540);
    const original = await cv.getAttribute("data-camera"),
      rates = await p.locator(".kidneySplit").innerText();
    assert.equal(await water.inputValue(), "31");
    await click("Explore the loop");
    await p.locator('canvas[data-extent="henle"]').waitFor();
    await p.waitForTimeout(520);
    assert.equal(await loop.inputValue(), "24");
    const pose = await cv.getAttribute("data-camera");
    assert.notEqual(pose, original);
    const box = (await cv.boundingBox())!;
    const controls = (await p.locator(".filteredWater").boundingBox())!;
    assert.ok(controls.y + controls.height <= box.y + 1);
    for (const [x, target] of [
      [-14, "descending"],
      [9, "ascending"],
      [-3, "interstitium"],
    ] as const) {
      const at = { x: box.width * 0.5 + x * Math.min(box.height / 71, box.width / 63), y: box.height * 0.5 };
      if (p.viewportSize()!.width < 711) await cv.tap({ position: at });
      else await cv.click({ position: at });
      await p.waitForTimeout(350);
      assert.equal(await cv.getAttribute("data-target"), target);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await loop.inputValue(), "24");
    }
    await click("↑ Salt leaves");
    await p.locator('canvas[data-target="ascending"]').waitFor();
    await p.waitForTimeout(380);
    assert.equal(await loop.inputValue(), "84");
    const layer = await cv.screenshot();
    await loop.fill("28");
    await p.waitForTimeout(410);
    assert.ok(!layer.equals(await cv.screenshot()));
    await click("↓ Water leaves");
    await p.locator('canvas[data-target="descending"]').waitFor();
    await loop.fill("20");
    await p.waitForTimeout(360);
    assert.equal(await time.inputValue(), "48");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="henle"][data-target="descending"]').waitFor();
    await p.waitForTimeout(430);
    assert.equal(await loop.inputValue(), "20");
    await click("Whole unit");
    await water.waitFor();
    await p.waitForTimeout(560);
    assert.equal(await water.inputValue(), "30");
    assert.equal(await cv.getAttribute("data-camera"), original);
    assert.equal(await p.locator(".kidneySplit").innerText(), rates);
    const small = new URL(link);
    small.searchParams.set("dose", "300");
    await p.goto(small.href);
    await ready();
    await loop.waitFor();
    await p.waitForTimeout(400);
    assert.equal(await loop.inputValue(), "20");
    await click("Whole unit");
    await water.waitFor();
    assert.match(await p.locator(".kidneySplit").innerText(), /1\.8\b/);
    assert.match(rates, /3\.4\b/);
  }
  await inspectTransfersAndMovement(p, click, ready, heading);
  // Simulate a proxy returning HTML instead of the compressed brain.
  await p.route("**/models/surfaces/brain.bin.gz", (route) =>
    route.fulfill({ status: 200, body: "<html/>" }),
  );
  await p.goto(new URL("?case=run&organ=brain", url).href);
  await p.locator(".bodyScene[data-state=ready]").waitFor();
  await heading("Brain");
  assert.deepEqual(await p.locator(".lenses button").allTextContents(), [
    "Surface",
    "Activity",
    "Touch",
    "Balance",
    "Hearing",
    "Pupils",
  ]);
  await click("Activity");
  await p.locator('canvas[data-lens="Activity"]').waitFor();
  await click("Touch");
  await p.locator("canvas[data-tissue=touch]").waitFor();
  await p.getByLabel("Touch signal", { exact: true }).fill("96");
  await p.locator("canvas[data-touch=right]").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Body scenarios, surface modes, interiors, asset fallback, all regions, flow, heart handoff, valves, time, and responsive layout passed.",
  );
} finally {
  await browser.close();
}
const fallback = await chromium.launch({ args: ["--disable-webgl"] });
try {
  const p = await fallback.newPage();
  await p.goto(url);
  await p.locator(".listOnly").getByText("Brain").click();
  await p.getByText("Brain flow", { exact: true }).first().waitFor();
  console.log("Organ readings available without WebGL.");
} finally {
  await fallback.close();
}

async function inspectSharedControls(
  p: import("@playwright/test").Page,
  click: (name: string) => Promise<void>,
  ready: () => Promise<unknown>,
  heading: (name: string) => Promise<void>,
) {
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1478M&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    await p.locator("canvas[data-part=FJ1478M]").waitFor();
    const search = p.getByLabel("Search activities");
    const card = (key: string) =>
      p.locator(".explorer .destination").filter({ has: p.locator('[data-scene="' + key + '"]') });
    await click("Explore");
    await search.fill("elbow");
    await card("muscle-elbow").waitFor();
    assert.match((await card("muscle-elbow").getAttribute("href")) ?? "", /FJ1478/);
    await click("This experiment");
    await card("muscle-elbow").click();
    const slider = p.getByLabel("Elbow flexion", { exact: true });
    await slider.fill("85");
    await p.locator("canvas[data-target=biceps]").waitFor();
    assert.match(await p.locator(".whole").innerText(), /Left elbow/i);
    await click("Explore");
    await click("This experiment");
    await search.fill("palm");
    await card("muscle-palm").click();
    await p.getByLabel("Turn from starting pose").waitFor();
    assert.match(await p.locator(".whole").innerText(), /Left forearm/i);
    await click("Back to elbow");
    await slider.waitFor();
    assert.equal(await slider.inputValue(), "85");
    await click("Back to body");
    await p.locator("canvas[data-part=FJ1478M]").waitFor();
    await click("Explore");
    await search.fill("lipase");
    assert.equal(await card("pancreas-lipase-cut").count(), 1);
    await click("This experiment");
    assert.equal(await card("pancreas-lipase-cut").count(), 0);
    await click("Examples");
    await search.fill("sodium");
    const href = await card("gut-crossing").getAttribute("href");
    assert.ok(href);
    await p.goto(new URL(href, url).href);
    await ready();
    await p.locator("canvas[data-extent=one-crossing]").waitFor();
    await click("Explore");
    await click("This experiment");
    await search.fill("glands");
    await card("gut-colon-wall").click();
    await p.locator("canvas[data-tissue=colon-wall]:not([data-extent=one-crossing])").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("later"), "360");
    await click("Explore");
    await click("This experiment");
    await search.fill("droplets");
    assert.equal(await card("pancreas-drops").count(), 0);
    await click("Examples");
    const paired = await card("pancreas-drops").getAttribute("href");
    assert.ok(paired);
    await p.goto(new URL(paired, url).href);
    await ready();
    await p.locator("canvas[data-extent=paired-drops]").waitFor();
    await click("Explore");
    await click("This experiment");
    await search.fill("droplets");
    await card("pancreas-drops").waitFor();
    await click("Close explorer");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1",
    );
    await ready();
    const room = p.locator(".bodyScene"),
      canvas = room.locator("canvas[data-camera]");
    await canvas.waitFor();
    const shot = () => canvas.getAttribute("data-camera"),
      travel = p.getByLabel("Approach the stomach outlet"),
      wave = p.getByLabel("Scrub stomach contraction");
    await travel.waitFor();
    await p.waitForTimeout(380);
    const before = await shot(),
      oldFrame = (await canvas.boundingBox())!;
    const time = p.getByLabel("Experiment time");
    const t = await time.inputValue();
    await click("Expand anatomy");
    await p.locator(".bodyScene.immersed").waitFor();
    await p.waitForTimeout(480);
    const after = (await canvas.boundingBox())!;
    const screen = p.viewportSize()!;
    assert.ok(after.height > oldFrame.height + 80, JSON.stringify([oldFrame, after]));
    assert.equal(after.width, screen.width);
    assert.equal(await shot(), before);
    await click("Hide controls");
    await p.locator(".sceneOnly").waitFor();
    assert.ok(await time.isVisible());
    assert.ok(!(await travel.isVisible()));
    await p.keyboard.press("h");
    await travel.waitFor();
    await p.keyboard.press("h");
    await p.locator(".sceneOnly").waitFor();
    await canvas.click({ position: { x: after.width * 0.305, y: after.height * 0.244 } });
    const note = room.locator(".spotInfo[open] section");
    await note.waitFor();
    await p.waitForTimeout(320);
    assert.ok(await travel.isVisible());
    assert.equal(await shot(), before);
    assert.equal(await wave.inputValue(), "68");
    assert.equal(await time.inputValue(), t);
    assert.deepEqual(await canvas.boundingBox(), after);
    const r = (await note.boundingBox())!,
      links = (await room.locator(".depthTop").boundingBox())!;
    assert.ok(r.y >= links.y + links.height - 1 || r.x + r.width <= links.x, JSON.stringify([r, links]));
    assert.ok(r.y + r.height <= (await travel.boundingBox())!.y);
    await room.locator(".sites").getByRole("button", { name: "Contents", exact: true }).click();
    await p.locator("canvas[data-target=meal]").waitFor();
    await note.waitFor();
    assert.match(await note.innerText(), /Large pieces/);
    assert.equal(await shot(), before);
    await click("Hide controls");
    await p.keyboard.press("Escape");
    await travel.waitFor();
    assert.ok(await room.evaluate((e) => e.classList.contains("maximized")));
    await p.keyboard.press("Escape");
    await click("Expand anatomy");
    await click("Restore panels");
    await p.locator(".bodyScene:not(.maximized) canvas").waitFor();
    assert.equal(await shot(), before);
    assert.equal(await time.inputValue(), t);
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=gut&view=tunnel&angle=gut-lining&pose=.718,.573,.395,0,0,0&still=1&full=1",
    );
    await ready();
    const room = p.locator(".bodyScene.immersed"),
      cv = room.locator('canvas[data-extent="gut-lining"]');
    await cv.waitFor();
    await click("Hide controls");
    await p.waitForTimeout(420);
    const before = await cv.getAttribute("data-camera"),
      clock = p.getByLabel("Experiment time");
    const b = (await cv.boundingBox())!;
    // This point is a streak in the liquid, downstream of the visible fold.
    // Project it relative to the camera axis and vertical field of view.
    const x = b.x + b.width / 2 - b.height * 0.185,
      y = b.y + b.height * 0.59;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await room.locator("canvas[data-target=uptake]").waitFor();
    const note = room.locator(".spotInfo[open] section");
    assert.match(await note.innerText(), /Enlarged symbols/);
    assert.match(await note.innerText(), /Whole intestine/);
    assert.equal(await cv.getAttribute("data-camera"), before);
    assert.equal(await clock.inputValue(), "48");
    await room.locator(".sites").getByRole("button", { name: "Uptake", exact: true }).click();
    await room.locator("canvas[data-target='']").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await clock.fill("0");
    await ready();
    await p.waitForTimeout(420);
    await click("Hide controls");
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.waitForTimeout(450);
    assert.notEqual(await cv.getAttribute("data-target"), "uptake");
    assert.equal(await clock.inputValue(), "0");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=2&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=0.68&still=1&full=1",
    );
    await ready();
    const scene = p.locator(".bodyScene.immersed"),
      camera = scene.locator("canvas[data-camera]");
    const distance = p.getByLabel("Approach the stomach outlet"),
      time = p.getByLabel("Experiment time");
    await distance.waitFor();
    await p.waitForTimeout(340);
    const start = Number(await distance.inputValue()),
      eye = async () => camera.getAttribute("data-camera"),
      before = await eye();
    const phase = p.getByLabel("Scrub stomach contraction");
    await click("Travel forward");
    await p.waitForFunction(
      (n) => Number(document.querySelector<HTMLInputElement>(".opening input")?.value) > n + 2,
      start,
    );
    await click("Stop travel");
    await p.waitForTimeout(290);
    const held = await eye(),
      offset = Number(await distance.inputValue());
    assert.ok(offset > start);
    assert.notEqual(before, held);
    await p.waitForTimeout(400);
    assert.equal(await eye(), held);
    await p.keyboard.down("s");
    await p.waitForFunction(
      (n) => Number(document.querySelector<HTMLInputElement>(".opening input")?.value) < n - 2,
      offset,
    );
    await p.keyboard.up("s");
    await p.waitForTimeout(360);
    const back = await eye();
    assert.notEqual(back, held);
    assert.equal(await phase.inputValue(), "68");
    assert.equal(await time.inputValue(), "2");
    await click("Travel forward");
    await p.waitForTimeout(470);
    await click("Hide controls");
    const a = (await camera.boundingBox())!;
    await camera.click({ position: { x: a.width * 0.305, y: a.height * 0.244 } });
    await scene.locator(".spotInfo[open] section").waitFor();
    assert.equal(await p.getByRole("button", { name: "Stop travel", exact: true }).count(), 0);
    await p.waitForTimeout(275);
    const picked = await eye();
    await p.waitForTimeout(500);
    assert.equal(await eye(), picked);
    assert.equal(await phase.inputValue(), "68");
    assert.equal(await time.inputValue(), "2");
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await distance.waitFor();
    await p.waitForTimeout(475);
    assert.equal(await eye(), picked);
    assert.equal(await phase.inputValue(), "68");
    await click("Restore panels");
    assert.equal(await p.getByRole("button", { name: "Travel forward", exact: true }).count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=17&organ=stomach&view=antrum~cutaway&pose=0,0,0.757,0,0,0&angle=surface&phase=.72&still=1&full=1",
    );
    await ready();
    const stage = p.locator(".bodyScene.immersed"),
      cv = p.locator(".bodyScene canvas[data-camera]"),
      phase = p.getByLabel("Scrub stomach contraction");
    await phase.waitFor();
    await p.waitForTimeout(360);
    const before = await cv.getAttribute("data-camera");
    for (const [label, id] of [
      ["Wave", "wall"],
      ["Contents", "meal"],
      ["Outlet", "gate"],
      ["Duodenum", "duodenum"],
      ["Juice", "juice"],
    ]) {
      await stage.locator(".sites").getByRole("button", { name: label, exact: true }).click();
      await stage.locator("canvas[data-target=" + id + "]").waitFor();
      const info = await stage.locator(".spotInfo[open] section").boundingBox(),
        a = (await cv.boundingBox())!;
      if (info)
        assert.ok(
          info.x + info.width < a.x + a.width / 2 || info.y + info.height < a.y + a.height / 2,
          label + " covers the passage",
        );
      assert.equal(before, await cv.getAttribute("data-camera"));
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "17");
      assert.equal(await phase.inputValue(), "72");
    }
    await click("At the pits");
    await p.getByRole("button", { name: "Face outlet", exact: true }).waitFor();
    await p.waitForTimeout(420);
    assert.notEqual(before, await cv.getAttribute("data-camera"));
    assert.equal(await cv.getAttribute("data-target"), "juice");
    assert.equal(await phase.inputValue(), "72");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&pair=1&compare=sensitivity&still=1&trace=action&phase=.31&pose=0,.015,1,0,0,0&angle=insulin",
    );
    await ready();
    const scene = p.locator(".bodyScene"),
      bar = p.getByLabel("Scrub both muscle membranes"),
      menu = p.getByLabel("Match a structure in both rows"),
      cv = scene.locator("canvas[data-match]");
    await bar.waitFor();
    await cv.waitFor();
    await p.waitForTimeout(400);
    const cells = scene.locator('[data-tissue-slot="uptake"]'),
      pancreas = scene.locator('[data-tissue-slot="islet"]');
    const verify = async (key: string) => {
      await scene.locator('canvas[data-match="' + key + '"]').waitFor();
      assert.equal(await menu.inputValue(), key);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
      assert.equal(await bar.inputValue(), "31");
      assert.equal(await scene.locator(".matchName").count(), key ? 2 : 0);
    };
    const tap = async (row: typeof cells, u: number, v: number) => {
      const a = (await row.boundingBox())!;
      const x = a.x + u * a.width,
        y = a.y + v * a.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    const frame = await cells.first().boundingBox();
    // At this matched instant a purple carrier sits on the vesicle
    // in the upper sample. The lower sample has no carrier here.
    await tap(cells.first(), 0.501, 0.694);
    await verify("uptake.ring-7");
    assert.match(await p.locator(".intro").innerText(), /fewer carriers/);
    assert.deepEqual(await cells.first().boundingBox(), frame);
    await tap(cells.last(), 0.501, 0.694);
    await verify("uptake.vesicle");
    await tap(cells.last(), 0.501, 0.694);
    await verify("");
    await tap(pancreas.last(), 0.34, 0.28);
    await verify("islet.beta-5");
    await menu.selectOption("uptake.carrier");
    await verify("uptake.carrier");
    await click("Enter half sensitivity muscle uptake");
    await scene.locator("canvas[data-tissue=uptake][data-target=carrier]").waitFor();
    assert.equal(await p.getByLabel("Scrub transporter delivery").inputValue(), "31");
    await click("Whole body");
    await verify("uptake.carrier");
    await click("See stores");
    await menu.selectOption("reserve.glycogen");
    await scene.locator('canvas[data-match="reserve.glycogen"]').waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("match"), "reserve.glycogen");
    await p.goto(saved);
    await ready();
    await scene.locator('canvas[data-match="reserve.glycogen"]').waitFor();
    assert.equal(await menu.inputValue(), "reserve.glycogen");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    assert.equal(await scene.locator(".matchName").count(), 2);
    await scene.locator(".matchName").first().click();
    await scene.locator('canvas[data-match=""]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=50&t=48&organ=lungs&view=air-entry~air-entry!activity~~inside&phase=.71&angle=air-inside&cut=100&pose=0,0,1,0,0,0&still=1&full=1",
    );
    await ready();
    const room = p.locator(".bodyScene.immersed"),
      cv = room.locator("canvas[data-camera]");
    const travel = p.getByLabel("Travel from nose to bronchi"),
      phase = p.getByLabel("Upper airway breath phase"),
      arm = p.getByLabel("Travel along the bronchus");
    await travel.waitFor();
    await phase.waitFor();
    await p.waitForTimeout(370);
    const before = await cv.getAttribute("data-camera");
    const touch = async (sign: number) => {
      const a = (await cv.boundingBox())!;
      const x = a.x + a.width / 2 + sign * Math.min(0.3 * a.width, 0.31 * a.height);
      const y = a.y + a.height / 2;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    await click("Hide controls");
    await touch(1);
    await room.locator("canvas[data-target=left-main]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await touch(-1);
    await room.locator("canvas[data-target=right-main]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Enter branch");
    await room.locator(".bronchialMap[data-bronchus=FJ2458]").waitFor();
    assert.equal(await phase.inputValue(), "71");
    assert.equal(await arm.inputValue(), "0");
    await touch(1);
    await room.locator("canvas[data-target=FJ2450]").waitFor();
    await click("Follow branch");
    await room.locator(".bronchialMap[data-bronchus=FJ2443]").waitFor();
    assert.equal(await arm.inputValue(), "0");
    const position = () => room.locator(".bronchialMap circle").getAttribute("cy");
    const fork = await position();
    await click("Travel forward");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".opening input")?.value) > 3,
    );
    await click("Stop travel");
    await p.waitForTimeout(300);
    assert.notEqual(await position(), fork);
    const held = await position();
    await phase.fill("20");
    await p.waitForTimeout(340);
    assert.equal(held, await position());
    await click("Branch");
    await p.keyboard.down("s");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".opening input")?.value) < 97,
    );
    await p.keyboard.up("s");
    await p.waitForTimeout(300);
    assert.equal(await phase.inputValue(), "20");
    await click("Back to fork");
    await travel.waitFor();
    assert.equal(await travel.inputValue(), "100");
    assert.equal(await phase.inputValue(), "20");
    await click("Travel backward");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".opening input")?.value) < 95,
    );
    await click("Stop travel");
    await click("Folds");
    assert.equal(await travel.inputValue(), "61");
    assert.equal(await phase.inputValue(), "20");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Restore panels");
    assert.ok(await travel.isVisible());
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40&angle=lining&phase=.34&still=1&pose=.2685,.091,0.959,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=lining][data-camera]");
    await cv.waitFor();
    const before = await cv.getAttribute("data-camera");
    const b = (await cv.boundingBox())!;
    // One trapped fleck above a ridge at this instant, in view on a phone too.
    const x = b.x + b.width / 2 - 0.5643 * b.height,
      y = b.y + b.height * 0.667;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await cv.and(p.locator("[data-target=dust-33]")).waitFor();
    const phase = p.getByLabel("Airway breath phase");
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Ride this fleck");
    const riding = p.locator("canvas[data-extent=dust-33][data-camera]");
    await riding.waitFor();
    await p.waitForTimeout(420);
    const eye = await riding.getAttribute("data-camera");
    assert.notEqual(eye, before);
    await click("Stop cilia");
    await p.getByRole("button", { name: "Restart cilia" }).waitFor();
    await p.waitForTimeout(370);
    const frozen = await riding.screenshot();
    await phase.fill("72");
    await p.locator(".airwayFlow[data-flow=out]").waitFor();
    await p.waitForTimeout(290);
    assert.equal(await riding.getAttribute("data-camera"), eye);
    assert.ok(
      frozen.equals(await riding.screenshot()),
      "air can reverse while the cilia and mucus stay still",
    );
    await click("Restart cilia");
    await p.waitForTimeout(330);
    assert.equal(await phase.inputValue(), "72");
    assert.ok(!frozen.equals(await riding.screenshot()), "the lining moves past the trapped grain again");
    await click("Back to lining");
    await cv.waitFor();
    await phase.fill("34");
    await click("Cilia");
    await cv.and(p.locator("[data-target=cilia]")).waitFor();
    await p.waitForTimeout(300);
    const still = await cv.screenshot();
    await phase.fill("72");
    await p.locator(".airwayFlow[data-flow=out]").waitFor();
    await p.waitForTimeout(240);
    assert.ok(!still.equals(await cv.screenshot()));
    await phase.fill("34");
    await p.locator(".airwayFlow[data-flow=in]").waitFor();
    await p.waitForTimeout(240);
    assert.ok(still.equals(await cv.screenshot()), "same stroke, dust and fluid on rewind");
    assert.equal(await cv.getAttribute("data-camera"), before);
    assert.equal(await p.getByLabel("Airway diameter loss").inputValue(), "40");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=air-entry~activity!FJ2458~~to-FJ2458&phase=.45&angle=air-inside&cut=83&pose=0,0,1,0,0,0&still=1&narrow=40&full=1",
    );
    await ready();
    await click("Small airway");
    const room = p.locator(".immersed.ductBranch"),
      cv = room.locator("canvas[data-camera][data-extent=bore]");
    const travel = p.getByLabel("Travel through the small airway"),
      narrow = p.getByLabel("Airway diameter loss"),
      breath = p.getByLabel("Airway breath phase");
    await cv.waitFor();
    await room.locator(".airwayFlow[data-phase='0.45'][data-flow=in] .openFlow[data-flow=out]").waitFor();
    assert.equal(await travel.inputValue(), "0");
    assert.equal(await narrow.inputValue(), "40");
    await p.waitForTimeout(310);
    const start = await cv.getAttribute("data-camera");
    const image = await cv.screenshot();
    await narrow.fill("0");
    await room.locator(".airwayFlow[data-flow=out] .openFlow[data-flow=out]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.ok(!image.equals(await cv.screenshot()));
    await narrow.fill("40");
    await click("Travel forward");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".boreTravel input")?.value) > 3,
    );
    await click("Stop travel");
    await travel.fill("0");
    // A click may be processed between the frame timestamp and the
    // animation callback, so that the first elapsed interval is zero.
    const startInFrame = async (name: string) => {
      await p.getByRole("button", { name, exact: true }).evaluate((e) => {
        const next = window.requestAnimationFrame,
          time = performance.now();
        window.requestAnimationFrame = (fn) => next.call(window, () => fn(time));
        try {
          (e as HTMLButtonElement).click();
        } finally {
          window.requestAnimationFrame = next;
        }
      });
    };
    await startInFrame("Travel forward");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".boreTravel input")?.value) > 3,
    );
    await click("Stop travel");
    await travel.fill("100");
    await p.waitForTimeout(300);
    await startInFrame("Travel backward");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".boreTravel input")?.value) < 97,
    );
    await click("Stop travel");
    await travel.fill("100");
    await p.waitForTimeout(350);
    assert.ok(!image.equals(await cv.screenshot()));
    assert.equal(await breath.inputValue(), "45");
    const b = (await cv.boundingBox())!,
      x = b.x + b.width * 0.5,
      mid = b.y + b.height * 0.5 - (b.width <= 740 ? 72 : 0);
    for (const [sign, target] of [
      [-1, "upper"],
      [1, "lower"],
      [-1, "upper"],
    ] as const) {
      const y = mid + sign * b.height * (b.width <= 740 ? 0.13 : 0.18);
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await room.locator("canvas[data-target=" + target + "]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), start);
      assert.equal(await travel.inputValue(), "100");
    }
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("cut"), "100");
    await p.keyboard.press("Escape");
    await click("Back to branch");
    await p.locator(".bronchialMap").waitFor();
    assert.equal(await p.getByLabel("Travel along the bronchus").inputValue(), "83");
    await p.goto(link);
    await ready();
    await cv.waitFor();
    assert.equal(await travel.inputValue(), "100");
    assert.equal(await narrow.inputValue(), "40");
    assert.equal(await breath.inputValue(), "45");
    assert.equal(await p.getByLabel("Inspect airway branch").inputValue(), "upper");
    if (p.viewportSize()!.width < 741) {
      await p.getByLabel("About Upper branch", { exact: true }).click();
      await room.locator(".spotInfo[open] p").waitFor();
    }
    await p.getByLabel("Airway viewpoint").selectOption("lining");
    await p.locator("canvas[data-extent=lining]").waitFor();
    await p.getByLabel("Airway viewpoint").selectOption("bore");
    await cv.waitFor();
    assert.equal(await travel.inputValue(), "100");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=air-entry~activity!FJ2458~~to-FJ2458&phase=.45&angle=air-inside&cut=83&pose=0,0,1,0,0,0&still=1&narrow=40&full=1",
    );
    await ready();
    await click("Small airway");
    const airway = p.getByLabel("Travel through the small airway"),
      travel = p.getByLabel("Travel along the alveolar duct"),
      camera = p.locator(".bodyScene canvas[data-camera]"),
      picker = p.getByLabel("Inspect air pocket");
    const eye = async () => camera.getAttribute("data-camera");
    await airway.fill("90");
    await click("Duct");
    await travel.waitFor();
    await travel.fill("28");
    await p.waitForTimeout(440);
    const start = await eye(),
      b = (await camera.boundingBox())!;
    const tap = async (x: number, y: number) =>
      p.viewportSize()!.width < 711 ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    await tap(x + b.height * (b.width <= 740 ? 0.15 : 0.24), y - (b.width <= 740 ? 72 : 0));
    await p.locator("canvas[data-target^=pocket-]").waitFor();
    assert.equal(await eye(), start);
    await picker.selectOption("pocket-17");
    await click("At rim");
    await p.locator("canvas[data-extent=at-rim-end-17]").waitFor();
    await p.waitForTimeout(470);
    const rim = await eye();
    await tap(x, y - (b.width <= 740 ? 31 : 0));
    await p.locator("canvas[data-target=pocket-17-red-2]").waitFor();
    assert.equal(await eye(), rim);
    const sample = p.locator(".cellLoad");
    const oxygen = await sample.getAttribute("data-content");
    assert.ok(Number(oxygen) > 0);
    await click("Enlarge");
    await p.locator("canvas[data-extent=gas-wall]").waitFor();
    await p.waitForTimeout(520);
    assert.equal(await sample.getAttribute("data-content"), oxygen);
    const wall = await eye(),
      cell = p.getByLabel("Inspect red cell");
    await cell.selectOption("red-3");
    await p.locator("canvas[data-target=red-3]").waitFor();
    await p.waitForTimeout(400);
    assert.equal(await eye(), wall);
    await cell.selectOption("red-2");
    await click("Follow");
    await p.getByLabel("Red cell passage").waitFor();
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.getByLabel("Red cell passage").waitFor();
    assert.equal(await sample.getAttribute("data-content"), oxygen);
    await click("Back to duct");
    await p.locator("canvas[data-target=pocket-17-red-2][data-extent=at-rim-end-17]").waitFor();
    assert.equal(await p.getByLabel("Duct breath phase").inputValue(), "45");
    await click("Back out");
    await travel.waitFor();
    assert.equal(await travel.inputValue(), "28");
    await click("Back to airway");
    await airway.waitFor();
    assert.equal(await airway.inputValue(), "90");
    await click("Back to branch");
    await p.locator(".bronchialMap").waitFor();
    assert.equal(await p.getByLabel("Travel along the bronchus").inputValue(), "83");
    assert.equal(await p.getByLabel("Upper airway breath phase").inputValue(), "45");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    const original = p.viewportSize()!;
    const phone = original.width < 711;
    const screen = p.locator(".mealStage canvas[data-camera]"),
      action = p.locator(".organActions .enterOrgan");
    const select = async (label: string) => {
      const tag = p.getByRole("button", { name: label, exact: true }).and(p.locator(".tag"));
      await tag.waitFor();
      if (phone) await tag.tap();
      else await tag.click();
    };
    for (const [experiment, label, region, next, related] of [
      ["case=meal&food=mixed&dose=75&t=90", "Stomach", "stomach", "Liver", "gut"],
      ["case=drink&dose=600&t=48", "Kidneys", "kidneys", "Bladder", "bladder"],
      ["case=run&dose=60&t=48", "Lungs", "lungs", "Heart", "heart"],
      ["case=heat&dose=36&t=192", "Skin", "skin", "Heart", "kidneys"],
    ]) {
      await p.goto(url + "?" + experiment + "&still=1");
      await ready();
      await screen.waitFor();
      await p.waitForTimeout(610);
      const prior = (await screen.boundingBox())!,
        angle = await screen.getAttribute("data-camera");
      if (original.width === 390) assert.ok(prior.height >= 314, JSON.stringify({ experiment, prior }));
      const time = p.getByLabel("Experiment time"),
        current = await time.inputValue();
      await select(label);
      await p.locator("canvas[data-preview=" + region + "]").waitFor();
      const active = p.locator(".mealStage .tag[aria-pressed=true]");
      assert.equal(await active.getAttribute("aria-label"), label);
      await p.waitForTimeout(290);
      assert.deepEqual(await screen.boundingBox(), prior);
      assert.equal(await screen.getAttribute("data-camera"), angle);
      if (phone) {
        const button = (await action.boundingBox())!,
          clock = (await p.locator("footer").boundingBox())!;
        assert.ok(
          button.height >= 39 &&
            button.y >= prior.y + prior.height - 1 &&
            button.y + button.height <= clock.y + 1 &&
            clock.y + clock.height <= original.height,
          JSON.stringify({ label, button, prior, clock }),
        );
      }
      const note = p.locator(".intro p.organNow");
      assert.ok((await note.innerText()).match(/[0-9]/));
      const relatedButton = p.locator(".organActions .alsoInspect");
      if (phone) await relatedButton.tap();
      else await relatedButton.click();
      await p.locator("canvas[data-preview=" + related + "]").waitFor();
      await p.waitForTimeout(350);
      assert.deepEqual(await screen.boundingBox(), prior);
      assert.equal(await time.inputValue(), current);
      assert.equal(await screen.getAttribute("data-camera"), angle);
      if (region === "stomach") {
        const before = await note.innerText();
        await time.fill("120");
        await p.waitForTimeout(230);
        assert.notEqual(await note.innerText(), before);
        await time.fill(current);
      }
      if (related !== next.toLowerCase()) await select(next);
      await p.locator('.mealStage .tag[aria-pressed=true][aria-label="' + next + '"]').waitFor();
      assert.deepEqual(await screen.boundingBox(), prior);
      await select(next);
      await p.locator("canvas[data-preview='']").waitFor();
      assert.equal(await time.inputValue(), current);
      assert.equal(await screen.getAttribute("data-camera"), angle);
      assert.deepEqual(await screen.boundingBox(), prior);
    }
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=90&still=1");
    await ready();
    await p.locator(".mealStage canvas[data-camera]").waitFor();
    await click("Fat");
    await p.locator(".tag[aria-label=Stomach]").click();
    const select = p.locator(".organActions .alsoInspect"),
      cam = p.locator(".mealStage canvas");
    await select.waitFor();
    await p.waitForTimeout(390);
    const start = await cam.getAttribute("data-camera");
    await select.click();
    await heading("Intestine");
    assert.match(await p.locator("p.organNow").innerText(), /fat.*lymph/);
    await click("Select lymph duct in place");
    await heading("Lymph duct");
    assert.equal(await cam.getAttribute("data-camera"), start);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "90");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.775&still=1&angle=in-lv-apex&pose=-.365,.764,-.531,0,0,0&cut=93&full=1",
    );
    await ready();
    const dial = p.locator(".chamberDial"),
      beat = p.getByLabel("Scrub one heartbeat"),
      seat = p.getByLabel("Heart viewpoint"),
      panel = p.locator("canvas[data-tissue=chambers][data-camera]"),
      cut = p.getByLabel("Open the heart wall");
    await seat.waitFor();
    await panel.waitFor();
    await p.waitForTimeout(400);
    const pos = () => panel.getAttribute("data-camera");
    const start = await pos(),
      b = (await panel.boundingBox())!;
    assert.equal(await seat.inputValue(), "in-lv-apex");
    assert.equal(await beat.inputValue(), "775");
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(b.x + b.width * 0.5, b.y + b.height * 0.5);
    else await panel.click({ position: { x: b.width * 0.5, y: b.height * 0.5 } });
    // A red cell passes the centre at this phase. Check both ends
    // of this chamber's trace with the same cell sample in view.
    await p.locator('canvas[data-target="lv"]').waitFor();
    const fullStop = p.getByLabel("When the ventricle is full");
    const after = p.getByLabel("Blood left after ejection");
    const out = dial.locator("output").first();
    const sample = p.getByLabel("Inspect a heart structure");
    assert.equal(await sample.inputValue(), "lv");
    assert.equal(await pos(), start);
    assert.equal(await beat.inputValue(), "775");
    await fullStop.click();
    await p.waitForTimeout(320);
    const peak = parseInt(await out.innerText());
    assert.equal(peak, Number(await fullStop.locator("b").innerText()));
    const chamber = await panel.screenshot();
    await after.click();
    await p.waitForTimeout(380);
    const left = parseInt(await out.innerText());
    assert.equal(left, Number(await after.locator("b").innerText()));
    assert.ok(left > 0 && peak > left);
    assert.equal(await dial.locator(".ventricleStops i").innerText(), peak - left + " mL to body");
    assert.equal(await pos(), start);
    assert.ok(!chamber.equals(await panel.screenshot()));
    assert.equal(await sample.inputValue(), "lv");
    await beat.fill("775");
    await p.waitForTimeout(390);
    const box = (await panel.boundingBox())!;
    await panel.click({ position: { x: box.width * 0.5, y: box.height * 0.56 } });
    await p.locator('canvas[data-target="ridges"]').waitFor();
    assert.equal(await p.getByLabel("Inspect a heart structure").inputValue(), "ridges");
    assert.equal(await pos(), start);
    assert.equal(await dial.locator("small").first().innerText(), "Left ventricle");
    const volume = async () => parseInt(await dial.locator("output").first().innerText());
    const full = await volume(),
      before = await panel.screenshot();
    await beat.fill("313");
    await p.waitForTimeout(410);
    assert.ok((await volume()) < full);
    assert.equal(await pos(), start);
    assert.ok(!before.equals(await panel.screenshot()));
    await seat.selectOption("in-rv-apex");
    await p.waitForTimeout(390);
    assert.equal(await dial.locator("small").first().innerText(), "Right ventricle");
    assert.equal(await panel.getAttribute("data-target"), "ridges");
    assert.equal(await dial.getAttribute("data-valve"), null);
    assert.equal(await beat.inputValue(), "313");
    await after.click();
    await p.waitForTimeout(340);
    assert.equal(parseInt(await out.innerText()), Number(await after.locator("b").innerText()));
    await beat.fill("313");
    await p.waitForTimeout(320);
    const right = await pos();
    assert.notEqual(right, start);
    // Ejection used to put a papillary muscle in front of the right tip.
    // Tap through a recess to the lining, then touch its raised edge.
    const rb = (await panel.boundingBox())!;
    const touch = (y: number) => panel.click({ position: { x: rb.width * 0.5, y: rb.height * y } });
    await touch(0.4);
    await p.locator('canvas[data-target="wall"]').waitFor();
    await touch(0.5);
    await p.locator('canvas[data-target="ridges"]').waitFor();
    assert.equal(await pos(), right);
    assert.equal(await beat.inputValue(), "313");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "in-rv-apex");
    await p.goto(link);
    await ready();
    await seat.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await pos(), right);
    assert.equal(await panel.getAttribute("data-target"), "ridges");
    await click("To valve");
    await p.locator('.chamberDial[data-valve="tricuspid"]').waitFor();
    assert.equal(await seat.inputValue(), "in-rv-tricuspid");
    await click("Back to section");
    await cut.waitFor();
    assert.equal(await cut.inputValue(), "93");
    assert.equal(await beat.inputValue(), "313");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers~~mitral-inner&beat=.775&still=1&angle=in-lv-mitral&cut=93&pose=.498348,-.496996,.710383,0,0,0&full=1",
    );
    await ready();
    const dial = p.locator(".chamberDial"),
      beat = p.getByLabel("Scrub one heartbeat"),
      seat = p.getByLabel("Heart viewpoint"),
      parts = p.getByLabel("Inspect a heart structure"),
      scene = p.locator("canvas[data-tissue=chambers][data-camera]"),
      pose = () => scene.getAttribute("data-camera"),
      flaps = p.getByRole("group", { name: "Flaps held by this muscle" });
    await seat.waitFor();
    await scene.waitFor();
    await p.waitForTimeout(410);
    const start = await pose();
    await parts.selectOption("mitral-outer");
    await p.locator('canvas[data-target="mitral-outer"]').waitFor();
    assert.equal(await pose(), start);
    await click("See both ends");
    await flaps.waitFor();
    await p.waitForTimeout(460);
    const angle = await pose();
    assert.notEqual(angle, start);
    assert.equal(await seat.inputValue(), "cord-mitral-outer");
    assert.equal(await beat.inputValue(), "775");
    assert.deepEqual(await flaps.locator("button").allInnerTexts(), ["Anterior", "Posterior"]);
    await click("Inspect posterior mitral leaflet");
    await p.locator('canvas[data-target="FJ2432"]').waitFor();
    assert.equal(await pose(), angle);
    await beat.fill("315");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    await click("Prior view");
    await p.waitForTimeout(480);
    assert.equal(await pose(), start);
    assert.equal(await parts.inputValue(), "FJ2432");
    assert.equal(await beat.inputValue(), "315");
    await seat.selectOption("in-rv-tricuspid");
    await parts.selectOption("tricuspid-back");
    await click("See both ends");
    await flaps.waitFor();
    await p.waitForTimeout(370);
    assert.deepEqual(await flaps.locator("button").allInnerTexts(), ["Posterior", "Septal"]);
    const rear = await pose();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "cord-tricuspid-back");
    await p.goto(link);
    await ready();
    await flaps.waitFor();
    await scene.waitFor();
    await p.waitForTimeout(440);
    assert.equal(await pose(), rear);
    await click("Inspect septal tricuspid leaflet");
    await p.locator('canvas[data-target="FJ2436"]').waitFor();
    assert.equal(await beat.inputValue(), "315");
    assert.equal(await pose(), rear);
    await click("Prior view");
    assert.equal(await seat.inputValue(), "in-rv-tricuspid");
    assert.equal(await dial.getAttribute("data-valve"), "tricuspid");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=trypsin-start~proteolysis!passage&phase=.37&still=1&pose=0,0,1,0,0,0&angle=activation-site",
    );
    await ready();
    const cv = p.locator('canvas[data-tissue="trypsin-start"][data-camera]'),
      bar = p.getByLabel("Activating trypsin"),
      pose = () => cv.getAttribute("data-camera");
    await cv.waitFor();
    await p.waitForTimeout(410);
    await click("At the link");
    await p.waitForTimeout(400);
    const angle = await pose(),
      box = (await cv.boundingBox())!,
      px = box.width * 0.5 - 0.24 * Math.min(box.width / 6.86, box.height / 4.31),
      py = box.height * 0.5 + 0.28 * Math.min(box.width / 6.86, box.height / 4.31);
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(box.x + px, box.y + py);
    else await cv.click({ position: { x: px, y: py } });
    await p.locator('canvas[data-target="tail"]').waitFor();
    assert.equal(await pose(), angle);
    await bar.fill("76");
    await p.waitForTimeout(370);
    const released = await cv.screenshot();
    await click("Keep link");
    await p.locator(".scenePlayer").filter({ hasText: "Still inactive" }).waitFor();
    assert.equal(await bar.inputValue(), "76");
    assert.equal(await pose(), angle);
    assert.ok(!released.equals(await cv.screenshot()));
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue(),
      params = new URL(link).searchParams;
    assert.equal(params.get("t"), "48");
    assert.ok(params.get("view")?.endsWith("~tail~held"));
    await p.goto(link);
    await ready();
    await cv.waitFor();
    await p.waitForTimeout(470);
    assert.equal(await pose(), angle);
    assert.equal(await p.getByRole("button", { name: "Keep link" }).getAttribute("aria-pressed"), "true");
    await click("Allow the cut");
    await p.locator(".scenePlayer").filter({ hasText: "Folding in" }).waitFor();
    assert.equal(await bar.inputValue(), "76");
    await click("Cut food protein");
    await p.getByLabel("Scrub protein digestion").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Activate trypsin");
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "76");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=acinus~pancreas-cut!!tissue&phase=.74&still=1",
    );
    await ready();
    const origin = p.locator("canvas[data-tissue=acinus]"),
      ducts = p.locator("canvas[data-tissue=biliary][data-target=juice]"),
      cv = p.locator("canvas[data-tissue=juice-path][data-camera]"),
      bar = p.getByLabel("Pancreatic juice journey"),
      pose = () => cv.getAttribute("data-camera");
    await origin.waitFor();
    await click("Follow juice");
    await ducts.waitFor();
    await click("Follow duct");
    await cv.waitFor();
    await bar.fill("20");
    await p.waitForTimeout(400);
    const before = await pose();
    await bar.fill("58");
    await p.waitForTimeout(380);
    assert.equal(await pose(), before);
    await click("With juice");
    await p.waitForTimeout(410);
    const here = await pose(),
      box = (await cv.boundingBox())!;
    assert.notEqual(here, before);
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    else await cv.click({ position: { x: box.width / 2, y: box.height / 2 } });
    await p.locator("canvas[data-target=sample]").waitFor();
    assert.equal(await pose(), here);
    assert.equal(await bar.inputValue(), "58");
    await bar.fill("98");
    await p.waitForTimeout(460);
    const end = await pose();
    assert.notEqual(end, here);
    await click("At opening");
    const gut = p.locator("canvas[data-tissue=bend][data-target=pancreas]");
    await gut.waitFor();
    assert.equal(await p.getByLabel("Magnify duodenum").inputValue(), "face-ducts");
    await click("Activate trypsin");
    await p.locator("canvas[data-tissue=trypsin-start]").waitFor();
    await click("Back to bend");
    await gut.waitFor();
    await click("Back to juice");
    await cv.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await pose(), end);
    assert.equal(await bar.inputValue(), "98");
    await click("Back to ducts");
    await ducts.waitFor();
    await click("Back to acinus");
    await origin.waitFor();
    assert.equal(await p.getByLabel("Acinar release").inputValue(), "74");
    await p.goto(url + "?case=drink&dose=600&t=40&organ=gut&scope=body");
    await ready();
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    assert.match(await p.locator(".intro p").first().innerText(), /Blue pockets.*224 mL.*263 mL/);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~juice-path!biliary%2521%2521juice!pancreas~pancreas&angle=face-ducts&pose=0,0,1,0,0,0&phase=.642&still=1&cut=100",
    );
    await ready();
    const cv = p.locator('canvas[data-extent="face-ducts"][data-camera]'),
      time = p.getByLabel("Follow one portion");
    await cv.waitFor();
    await click("Papilla");
    await p.waitForTimeout(417);
    const position = await cv.getAttribute("data-camera");
    const selectStream = async (x: number, y: number, id: string) => {
      const box = (await cv.boundingBox())!,
        s = box.height * 0.5;
      const q = { x: box.width * 0.5 + s * x, y: s * (1 - y) };
      if (p.viewportSize()!.width <= 710) await p.touchscreen.tap(box.x + q.x, box.y + q.y);
      else await cv.click({ position: q });
      await p.locator('canvas[data-target="' + id + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), position);
      assert.equal(await time.inputValue(), "642");
    };
    await selectStream(-0.033, 0.17, "pancreas");
    await selectStream(-0.09, 0.023, "bile");
    const still = await cv.screenshot();
    await time.fill("857");
    await p.waitForTimeout(462);
    assert.ok(!still.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), position);
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await cv.waitFor();
    assert.equal(await time.inputValue(), "857");
    assert.equal(await cv.getAttribute("data-target"), "bile");
    await click("Follow food");
    await p.locator("canvas[data-extent=in-bend]").waitFor();
    assert.equal(await time.inputValue(), "857");
    await p.getByLabel("Magnify duodenum").selectOption("face-ducts");
    await cv.waitFor();
    assert.equal(await time.inputValue(), "857");
    await click("Back to juice");
    await p.locator("canvas[data-tissue=juice-path]").waitFor();
    await click("Back to ducts");
    await p.locator("canvas[data-tissue=biliary][data-target=juice]").waitFor();
  }
  {
    const original = p.viewportSize()!;
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=cutaway][data-camera]"),
      hand = p.getByLabel("Track a bite"),
      cut = p.getByLabel("Open stomach wall"),
      wave = p.locator(".gastricCycle input");
    await cv.waitFor();
    for (const dims of [
      original,
      { width: 320, height: 640 },
      { width: 360, height: 740 },
      { width: 414, height: 896 },
      { width: 768, height: 994 },
    ]) {
      await p.setViewportSize(dims);
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.waitForTimeout(435);
      const camera = await cv.getAttribute("data-camera");
      const layout = async () => Promise.all([cv, cut, wave].map((element) => element.boundingBox()));
      const before = await layout();
      for (const id of ["bite-3", "meal", "juice", "lining"]) {
        if (id === "bite-3" || id === "meal") await hand.selectOption(id);
        else await click(id === "juice" ? "Gastric juice" : "Folds");
        await p.locator("canvas[data-target=" + id + "]").waitFor();
        await p.waitForTimeout(280);
        assert.deepEqual(
          await layout(),
          before,
          "A stomach selection moved the view or playback controls at " + dims.width + " for " + id,
        );
        assert.equal(await cv.getAttribute("data-camera"), camera);
        if (dims.width < 711) {
          const box = (await p.locator(".mealCaption").boundingBox())!;
          assert.ok(
            box.y >= before[0]!.y + before[0]!.height && box.y + box.height <= dims.height,
            "Read the selected part at " + dims.width + " for " + id + " " + JSON.stringify(box),
          );
        }
      }
      await click("Folds");
    }
    await p.setViewportSize(original);
    assert.equal(await cut.inputValue(), "100");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway~~bite-3&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=cutaway][data-camera]"),
      lens = p.locator("[data-loupe=bite]"),
      hand = p.getByLabel("Track a bite"),
      clock = p.getByLabel("Experiment time");
    await lens.locator("i").waitFor();
    const camera = await cv.getAttribute("data-camera"),
      box = (await cv.boundingBox())!;
    const view = async (time: number) => {
      await clock.fill(String(time));
      await p.waitForTimeout(540);
      await ready();
      await p.waitForTimeout(280);
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.deepEqual(await cv.boundingBox(), box);
      return cv.screenshot();
    };
    const b = (await lens.boundingBox())!;
    assert.ok(
      b.x > box.x &&
        b.y > box.y &&
        b.width >= 72 &&
        b.x + b.width < box.x + box.width &&
        b.y + b.height < box.y + box.height,
    );
    const spread = await view(48),
      first = await view(0);
    assert.ok(!spread.equals(first));
    await view(240);
    assert.ok(await lens.isHidden());
    assert.ok((await view(48)).equals(spread), "Rewinding restores the same fragments and liquid");
    await hand.selectOption("bite-7");
    const enter = p.getByRole("button", { name: "Follow Bite 7 inside the stomach" });
    await enter.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await enter.click();
    await p.locator("canvas[data-extent=at-bite-7][data-target=bite-7]").waitFor();
    assert.equal(await clock.inputValue(), "48");
    assert.equal(await lens.count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway~~juice&cut=100&still=1&phase=.62&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=cutaway][data-target=juice]"),
      wave = p.getByLabel("Scrub stomach contraction");
    await cv.waitFor();
    // The reading and experiment panels overlap the outer edges of this canvas.
    // Compare the entire organ without picking up text antialiasing from those panels.
    const organFrame = async () => {
      const rect = (await cv.boundingBox())!;
      return p.screenshot({ clip: { ...rect, x: rect.x + 0.078 * rect.width, width: rect.width * 0.844 } });
    };
    const view = async (phase: number) => {
      await wave.fill(String(phase));
      await p.waitForTimeout(580);
      return organFrame();
    };
    const eye = await cv.getAttribute("data-camera"),
      before = await view(11);
    assert.ok(!before.equals(await view(74)));
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Through inlet");
    await p.locator("canvas[data-extent=gastric-cavity][data-target=juice]").waitFor();
    await click("By folds");
    const along = await view(74);
    assert.ok(!along.equals(await view(11)));
    assert.equal(await p.getByLabel("Travel inside stomach").inputValue(), "57");
    await click("Back to cutaway");
    await p.getByLabel("Open stomach wall").waitFor();
    await p.waitForTimeout(620);
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await wave.inputValue(), "11");
    assert.ok(before.equals(await organFrame()), "The same liquid and streaks return after travel");
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=90&still=1");
    await ready();
    const cv = p.locator("canvas[data-nutrient][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(580);
    const eye = await cv.getAttribute("data-camera"),
      box = (await cv.boundingBox())!;
    const pick = async (label: string, stage: string) => {
      const button = p.locator(".balance .shares button").filter({ hasText: label });
      await button.click();
      await p.locator("canvas[data-meal-place=" + stage + "]").waitFor();
      await p.waitForTimeout(500);
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.deepEqual(await cv.boundingBox(), box);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "90");
      return p.screenshot({ clip: { ...box, x: box.x + 0.3 * box.width, width: 0.4 * box.width } });
    };
    const food = await pick("Digesting", "digesting");
    assert.equal(await p.locator(".tag[data-meal-pin=contents]:visible").count(), 2);
    const blood = await pick("Blood + tissue", "portal");
    assert.ok(!food.equals(blood));
    assert.equal(await p.locator(".tag[data-meal-pin=route]").getAttribute("aria-label"), "Portal vein");
    await click("Protein");
    const protein = await pick("Blood + tissue", "portal");
    assert.ok(!protein.equals(blood));
    await click("Fat");
    const fat = await pick("Lymph", "lymph");
    assert.ok(!protein.equals(fat));
    assert.equal(await p.locator(".tag[data-meal-pin=route]").getAttribute("aria-label"), "Lymph duct");
    await click("Show outer wall");
    await p.locator("canvas[data-meal-place=digesting][data-nutrient=Fat]").waitFor();
    assert.equal(await p.getByLabel("Open stomach and intestine together").inputValue(), "0");
    await p.locator(".shares button").filter({ hasText: "Digesting" }).click();
    await p.locator("canvas[data-nutrient=Fat]:not([data-meal-place])").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealStored");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      clock = p.getByLabel("Experiment time"),
      liver = p.getByRole("button", { name: "Enter liver glycogen stores" }),
      muscle = p.getByRole("button", { name: "Enter muscle glycogen stores" });
    await p.locator("canvas[data-meal-place=glycogen]").waitFor();
    await p.locator("[data-loupe=muscle-store][data-rect]").waitFor();
    await p.waitForTimeout(550);
    const pose = await cv.getAttribute("data-camera"),
      bounds = await cv.boundingBox();
    assert.match(await liver.innerText(), /5\.62 g/);
    assert.match(await muscle.innerText(), /2\.17 g/);
    const sample = await muscle.screenshot();
    await clock.fill("0");
    await ready();
    await p.waitForTimeout(540);
    assert.match(await liver.innerText(), /0\.00 g/);
    assert.match(await muscle.innerText(), /0\.00 g/);
    assert.ok(!sample.equals(await muscle.screenshot()));
    await clock.fill("90");
    await ready();
    await p.waitForTimeout(560);
    for (const [place, kind] of [
      [liver, "lobule"],
      [muscle, "reserve"],
    ] as const) {
      await place.click();
      await p.locator("canvas[data-tissue=" + kind + "]").waitFor();
      await click("Back to stores");
      await p.locator("[data-loupe=liver-store][data-rect]").waitFor();
      await p.waitForTimeout(550);
      assert.equal(await clock.inputValue(), "90");
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.deepEqual(await cv.boundingBox(), bounds);
    }
    await p.locator(".shares button").filter({ hasText: "Stored" }).click();
    await p.locator("canvas[data-nutrient=Carbs]:not([data-meal-place])").waitFor();
    assert.equal(await p.locator(".storeGlass").count(), 0);
    assert.equal(await cv.getAttribute("data-camera"), pose);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=90&still=1&trace=mealUsed");
    await ready();
    await heading("Who used the sugar?");
    const cv = p.locator("canvas[data-meal-place=used]"),
      clock = p.getByLabel("Experiment time"),
      pins = p.locator('.tag[data-meal-pin="used"]:visible'),
      brain = pins.filter({ hasText: "Brain" }),
      muscle = pins.filter({ hasText: "Muscles" });
    await cv.waitFor();
    await p.waitForTimeout(610);
    const camera = await cv.getAttribute("data-camera");
    assert.equal(await pins.count(), 6);
    assert.match(await brain.innerText(), /1\.21 g/);
    assert.match(await muscle.innerText(), /254 mg/);
    const beforeWalk = await cv.screenshot();
    if (!(await p.getByRole("button", { name: "Add a walk", exact: true }).isVisible()))
      await p.locator(".quick button[aria-controls=experiment]").click();
    await click("Add a walk");
    await ready();
    await p.waitForTimeout(660);
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.equal(await clock.inputValue(), "90");
    assert.match(await muscle.innerText(), /1\.44 g/);
    assert.ok(!beforeWalk.equals(await cv.screenshot()));
    assert.ok(
      await muscle.evaluate(
        (el) =>
          parseFloat(el.querySelector<HTMLElement>(".level span")!.style.width) >
          parseFloat(el.querySelector<HTMLElement>(".level b")!.style.left),
      ),
    );
    await click("Full body");
    await p.waitForTimeout(970);
    assert.equal(await brain.getAttribute("data-beyond"), null);
    const wide = await cv.getAttribute("data-camera");
    assert.notEqual(wide, camera);
    const part = async (name: string) => {
      await click(name);
      await p.locator(".shares button").filter({ hasText: "Used" }).click();
      await cv.waitFor();
      await p.waitForTimeout(465);
      assert.equal(await cv.getAttribute("data-camera"), wide);
    };
    await part("Protein");
    await heading("Making sugar");
    assert.equal(await pins.count(), 1);
    assert.match(await pins.first().innerText(), /Liver\s+2 mg/);
    assert.match(await p.locator(".shares button[aria-pressed=true]").innerText(), /2 mg/);
    await part("Fat");
    assert.equal(await pins.count(), 6);
    assert.match(await brain.innerText(), /0 g/);
    assert.match(await muscle.innerText(), /56 mg/);
    await clock.fill("0");
    await p.waitForTimeout(395);
    assert.match(await muscle.innerText(), /0 g/);
    await clock.fill("90");
    await p.waitForTimeout(415);
    await click("Go inside · Muscle energy");
    await p.locator("canvas[data-tissue=mitochondrion]").waitFor();
    assert.equal(await clock.inputValue(), "90");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=180&still=1&organ=gut&view=adipose~lymph&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=adipose]"),
      clock = p.getByLabel("Experiment time");
    await cv.waitFor();
    await p.waitForTimeout(560);
    const eye = await cv.getAttribute("data-camera"),
      b = (await cv.boundingBox())!;
    await p.mouse.click(b.x + 0.48 * b.width, b.y + 0.59 * b.height);
    await heading("Droplet 9");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.deepEqual(await cv.boundingBox(), b);
    assert.equal(await p.locator(".readout b").innerText(), "Stored so far");
    assert.match(await p.locator(".readout strong").first().innerText(), /33\.1 mg/);
    const inside = {
      x: b.x + 0.44 * b.width,
      y: b.y + 0.59 * b.height,
      width: 0.15 * b.width,
      height: 0.13 * b.height,
    };
    const now = await p.screenshot({ clip: inside });
    await clock.fill("0");
    await p.waitForTimeout(530);
    assert.equal(await cv.getAttribute("data-target"), "droplet-9");
    assert.match(await p.locator(".readout strong").first().innerText(), /0\.0 mg/);
    assert.ok(!now.equals(await p.screenshot({ clip: inside })));
    await clock.fill("180");
    await p.waitForTimeout(450);
    assert.ok(now.equals(await p.screenshot({ clip: inside })));
    await click("Droplet");
    await heading("Inside fat tissue");
    await p.mouse.click(b.x + 0.746 * b.width, b.y + 0.54 * b.height);
    await heading("Droplet 10");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Back to lymph");
    await p.locator("canvas[data-tissue=lymph]").waitFor();
    assert.equal(await clock.inputValue(), "180");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=180&still=1&trace=fatCirculating");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      clock = p.getByLabel("Experiment time");
    const sample = (key: string) => p.locator('[data-loupe="' + key + '"][data-rect] button');
    await sample("fat-blood").waitFor();
    await p.waitForTimeout(520);
    const eye = await cv.getAttribute("data-camera"),
      b = await cv.boundingBox();
    const enter = async (key: string, title: string, amount: string, value: string) => {
      const door = sample(key);
      assert.ok((await door.innerText()).includes(amount), await door.innerText());
      await door.click();
      await p.locator("canvas[data-tissue=adipose]").waitFor();
      await heading(title);
      assert.ok(
        (await p.locator(".readout strong").first().innerText()).includes(value),
        await p.locator(".readout strong").first().innerText(),
      );
      await click("Back to meal fat");
      await door.waitFor();
      await p.waitForTimeout(520);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.deepEqual(await cv.boundingBox(), b);
      assert.equal(await clock.inputValue(), "180");
    };
    await enter("fat-blood", "Capillary", "1.69 g", "30.11 mg");
    await enter("fat-field", "Fatty acids", "3.88 g", "399.80 mg");
    await p.locator(".shares button").filter({ hasText: "Stored" }).click();
    await sample("fat-oil").waitFor();
    await enter("fat-transfer", "Inside fat tissue", "0.95 mg/min", "0.95 mg/min");
    await enter("fat-oil", "Droplet 9", "33.1 mg", "33.1 mg");
    await clock.fill("0");
    await p.waitForTimeout(450);
    assert.match(await sample("fat-oil").innerText(), /0\.0 mg/);
    assert.match(await sample("fat-transfer").innerText(), /—/);
    await click("Carbs");
    await p.locator("canvas[data-nutrient=Carbs]").waitFor();
    assert.equal(await p.locator(".storeGlass").count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=180&organ=muscle&view=ribosome~protein-body&phase=.345&cut=100&still=1&angle=ribosome&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=ribosome]"),
      phase = p.getByLabel("One amino acid", { exact: true }),
      open = p.getByLabel("Open the ribosome");
    await cv.waitFor();
    await p.waitForTimeout(640);
    const eye = await cv.getAttribute("data-camera");
    await open.fill("0");
    await p.waitForTimeout(470);
    const closed = await cv.screenshot();
    await open.fill("100");
    await p.waitForTimeout(510);
    assert.ok(!closed.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Follow amino acid");
    await p.locator("canvas[data-extent=amino-ride]").waitFor();
    await phase.fill("34");
    await p.waitForTimeout(720);
    const before = await cv.screenshot();
    await phase.fill("52");
    await p.waitForTimeout(460);
    assert.ok(!before.equals(await cv.screenshot()));
    await phase.fill("72");
    await p.waitForTimeout(530);
    const b = (await cv.boundingBox())!;
    const angle = await cv.getAttribute("data-camera");
    await p.mouse.click(b.x + 0.5 * b.width, b.y + 0.5 * b.height);
    await heading("Amino acid");
    assert.equal(await cv.getAttribute("data-camera"), angle);
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(href);
    await ready();
    await heading("Amino acid");
    await p.locator("canvas[data-extent=amino-ride][data-target=amino]").waitFor();
    assert.equal(await phase.inputValue(), "72");
    await click("Back to protein");
    await p.locator("canvas[data-nutrient=Protein]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "180");
    assert.equal(
      await p.locator(".shares button").filter({ hasText: "Stored" }).getAttribute("aria-pressed"),
      "true",
    );
    await click("Go inside · Build protein");
    await heading("One more amino acid");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=180&still=1&trace=proteinStored");
    await ready();
    const sample = (key: string) => p.locator('[data-loupe="muscle-' + key + '"][data-rect] button');
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      clock = p.getByLabel("Experiment time");
    await sample("blood").waitFor();
    await p.waitForTimeout(780);
    assert.equal(await p.getByLabel("Open stomach and intestine together").count(), 0);
    assert.match(await sample("blood").innerText(), /170\.1 mg/);
    assert.match(await sample("protein").innerText(), /9\.43 mg\/min/);
    const whole = await cv.getAttribute("data-camera");
    await sample("blood").click();
    await heading("Capillary");
    assert.match(await p.locator(".readout strong").first().innerText(), /170\.1 mg/);
    await click("Back to protein");
    await sample("protein").waitFor();
    await p.waitForTimeout(720);
    assert.equal(await cv.getAttribute("data-camera"), whole);
    await sample("protein").click();
    await heading("From blood to muscle");
    await p.locator("canvas[data-tissue=muscle-amino]").waitFor();
    await p.waitForTimeout(670);
    const b = (await cv.boundingBox())!,
      pose = await cv.getAttribute("data-camera"),
      fed = await cv.screenshot();
    await clock.fill("0");
    await p.waitForTimeout(430);
    assert.ok(!fed.equals(await cv.screenshot()));
    await clock.fill("180");
    await p.waitForTimeout(570);
    await p.mouse.click(b.x + 0.5 * b.width, b.y + 0.55 * b.height);
    await heading("Ribosomes");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Open a ribosome");
    await heading("One more amino acid");
    await click("Back to fibre");
    await heading("Ribosomes");
    await p.locator("canvas[data-tissue=muscle-amino][data-target=factory]").waitFor();
    await p.waitForTimeout(650);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to protein");
    await sample("protein").waitFor();
    assert.equal(await clock.inputValue(), "180");
    await clock.fill("0");
    await p.waitForTimeout(460);
    assert.match(await sample("blood").innerText(), /0\.0 mg/);
    assert.match(await sample("protein").innerText(), /—/);
    await click("Carbs");
    await p.locator("canvas[data-nutrient=Carbs]").waitFor();
    assert.equal(await sample("protein").count(), 0);
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=180&still=1&trace=proteinCirculating");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await click("Beyond the liver");
    await p.locator("canvas[data-extent=meal-route]").waitFor();
    await p.waitForTimeout(800);
    const pins = p.locator(".tag[data-meal-pin=blood]:visible");
    assert.equal(await pins.count(), 5);
    const liver = pins.filter({ hasText: "Liver out" }),
      arm = pins.filter({ hasText: "Muscle" });
    assert.match(await liver.innerText(), /64\.8 mg\/dL/);
    assert.match(await arm.innerText(), /48\.9 mg\/dL/);
    const eye = await cv.getAttribute("data-camera"),
      clock = p.getByLabel("Experiment time");
    await liver.click();
    for (const [title, amount, next] of [
      ["Liver", "64.8", "heart"],
      ["Heart", "56.5", "lungs"],
      ["Lungs", "56.4", "muscles"],
      ["Muscles", "48.9", ""],
    ]) {
      await heading(title);
      await p.waitForTimeout(370);
      const value = await p.locator(".measures button").first().innerText();
      assert.ok(value.includes(amount + " mg/dL"), value);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      if (next) await click("Select " + next + " in place");
    }
    assert.ok((await p.locator(".measures").innerText()).includes("Protein stored"));
    await click("Whole body");
    await liver.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=meal-route]").waitFor();
    await arm.waitFor();
    const fed = await cv.screenshot();
    await clock.fill("0");
    await p.waitForTimeout(550);
    for (const pin of await pins.allInnerTexts()) assert.match(pin, /0\.0 mg\/dL/);
    assert.ok(!fed.equals(await cv.screenshot()));
    await clock.fill("180");
    await click("Carbs");
    await p.locator(".shares button").filter({ hasText: "Blood + tissue" }).click();
    await liver.waitFor();
    assert.match(await liver.innerText(), /87\.4 mg\/dL/);
    await click("Into liver");
    await p.locator("canvas[data-meal-place=portal]:not([data-extent=meal-route])").waitFor();
    assert.equal(await pins.count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=180&organ=liver&view=liver-cut~protein-body~portal&path=Protein.liver&still=1",
    );
    await ready();
    const trail = p.getByRole("navigation", { name: "Following a path" });
    await trail.waitFor();
    await click("Next stop");
    await p.locator("canvas[data-extent=meal-route][data-meal-place=portal]").waitFor();
    assert.match(await trail.innerText(), /Beyond the liver/);
    await click("Next stop");
    await heading("From blood to muscle");
    assert.match(await trail.innerText(), /Reach muscle/);
    await click("Next stop");
    await heading("One more amino acid");
    await p.locator("canvas[data-tissue=ribosome]").waitFor();
    assert.match(await trail.innerText(), /Join the chain/);
    await click("Previous stop");
    await heading("From blood to muscle");
    await click("Previous stop");
    await p.locator("canvas[data-extent=meal-route][data-meal-place=portal]").waitFor();
    await click("Previous stop");
    await p.locator("canvas[data-tissue=liver-cut]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "180");
  }

  {
    const width = p.viewportSize()!.width;
    if (width >= 1120) {
      for (const [settings, one, two, tissue, site, left, right] of [
        [
          "case=run&dose=60",
          "Air sac",
          "Muscle fibres",
          "fibres",
          "muscle",
          "O₂ into blood",
          "O₂ used in muscle",
        ],
        [
          "case=drink&dose=600",
          "Kidney tubule",
          "Bladder",
          "reservoir",
          "bladder",
          "Urine made",
          "Urine held",
        ],
        ["case=heat&dose=38", "Sweat gland", "Skin surface", "sweat", "skin", "Sweat made", "Sweat cooling"],
        [
          "case=meal&food=mixed&dose=75",
          "Stomach",
          "Intestinal villus",
          "villus",
          "gut",
          "Carbs remaining",
          "Carbs absorbed",
        ],
      ]) {
        await p.goto(url + "?" + settings + "&t=48&still=1");
        await ready();
        await p.locator(".bodyScene[data-state=ready]").waitFor();
        await click("Watch together");
        const panel = p.locator(".fieldGlass[data-rect]"),
          cv = p.locator(".bodyScene canvas");
        await panel.nth(1).waitFor();
        const pose = () => cv.getAttribute("data-camera");
        const t = p.getByLabel("Experiment time");
        await p.waitForTimeout(430);
        const body = await pose();
        assert.equal(await panel.count(), 2);
        assert.ok((await panel.first().innerText()).includes(left));
        assert.ok((await panel.last().innerText()).includes(right));
        await click("Select in place · " + two);
        await p.locator("canvas[data-preview=" + site + "]").waitFor();
        assert.equal(await pose(), body);
        await click("Hide close-ups");
        await panel.last().waitFor({ state: "detached" });
        await click("Show close-ups");
        await panel.last().waitFor();
        await click("Enter · " + two);
        await p.locator("canvas[data-tissue=" + tissue + "]").waitFor();
        if (tissue === "sweat") await p.locator("canvas[data-extent=sweat-pore]").waitFor();
        await click("Back to body");
        await panel.last().waitFor();
        await p.waitForTimeout(900);
        assert.equal(await pose(), body);
        await click("Select in place · " + one);
        assert.equal(await t.inputValue(), "48");
        assert.equal(await pose(), body);
        await click("Restore panels");
        assert.equal(await panel.count(), 0);
      }
    }
  }
  {
    const initial = p.viewportSize()!;
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&still=1");
    await ready();
    const clock = p.getByLabel("Experiment time");
    const launch = p.locator(".camera button.showPairButton");
    await launch.waitFor();
    assert.match(await launch.innerText(), /Live views/);
    await launch.click();
    const cv = p.locator(".bodyScene canvas");
    const panels = p.locator(".fieldGlass[data-rect]");
    const caption = p.locator(".fieldCaption");
    await panels.nth(1).waitFor();
    const check = async () => {
      assert.equal(await panels.count(), 2);
      const rect = await cv.boundingBox();
      for (const b of await caption.all()) {
        const r = (await b.boundingBox())!;
        assert.ok(
          r.x >= rect!.x - 1 && r.x + r.width <= rect!.x + rect!.width + 1,
          JSON.stringify([r, rect]),
        );
        assert.ok(r.y + r.height < rect!.y + rect!.height);
      }
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), p.viewportSize()!.width);
    };
    await check();
    const pose = () => cv.getAttribute("data-camera");
    await p.waitForTimeout(490);
    const body = await pose();
    await click("Select in place · Stomach");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(body, await pose());
    await click("Enter · Stomach");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    await click("Back to body");
    await panels.last().waitFor();
    await p.waitForTimeout(880);
    assert.equal(await pose(), body);
    assert.equal(await clock.inputValue(), "48");
    await click("Hide close-ups");
    await panels.last().waitFor({ state: "detached" });
    await p.getByLabel("Change anatomy").selectOption("");
    await click("Show close-ups");
    await panels.last().waitFor();
    assert.equal(body, await pose());
    const before = await caption.first().innerText();
    await clock.press("Home");
    await p.waitForTimeout(460);
    assert.equal(await clock.inputValue(), "0");
    assert.notEqual(await caption.first().innerText(), before);
    await p.setViewportSize({ width: 320, height: 600 });
    await p.waitForTimeout(550);
    await check();
    await p.setViewportSize({ width: 1024, height: 768 });
    await p.waitForTimeout(600);
    await check();
    await click("Restore panels");
    await p.setViewportSize(initial);
  }
  {
    for (const [input, original, other, name, value] of [
      ["case=heat&dose=38", "Evaporates · 75%", "Evaporates · 25%", "compare", "runoff"],
      ["case=run&dose=60", "Effort · 60%", "Effort · 30%", "compare", "60"],
      ["case=drink&dose=600", "Water (mL) · 600", "Water (mL) · 300", "compare", "600"],
      ["case=meal&dose=75", "75 g carbs · Alone", "75 g carbs · Mixed", "food", "mixed"],
    ]) {
      await p.goto(url + "?" + input + "&t=48&still=1&full=1");
      await ready();
      const pair = p.locator(".fieldGlass[data-rect]"),
        now = p.locator(".fieldCaption b"),
        control = p.locator(".pairCondition");
      await pair.nth(1).waitFor();
      const pos = () => p.locator(".bodyScene canvas").getAttribute("data-camera"),
        clock = p.getByLabel("Experiment time");
      await p.waitForTimeout(350);
      const baseline = await now.allInnerTexts(),
        site = await pos();
      assert.equal(await control.locator("[aria-pressed=true]").getAttribute("aria-label"), original);
      await click(other);
      await ready();
      const groups = p.locator(".fieldCaption .sameTime");
      await groups.nth(1).waitFor();
      assert.equal(await pos(), site);
      assert.equal(await clock.inputValue(), "48");
      assert.equal(new URL(p.url()).searchParams.get(name), value);
      assert.equal(await control.locator("[aria-pressed=true]").getAttribute("aria-label"), other);
      const readings = await now.allInnerTexts();
      assert.equal(readings.length, 2);
      assert.deepEqual(await groups.locator(".alternative em").allInnerTexts(), baseline);
      const conditionLabel = (s: string) => s.split(" · ")[1] + (input.includes("drink") ? " mL" : "");
      for (const [i, current] of readings.entries()) {
        assert.ok(!current.includes("\n"));
        const pair = groups.nth(i);
        assert.equal(await pair.locator(".alternative span").innerText(), conditionLabel(original));
        assert.equal(await pair.locator(".chosen span").innerText(), conditionLabel(other));
        assert.equal(await pair.locator(".chosen b").innerText(), current);
        const box = (await pair.boundingBox())!;
        assert.ok(box.x >= 0 && box.x + box.width <= p.viewportSize()!.width + 1);
      }
      if (value === "runoff") {
        assert.deepEqual(baseline, ["5.8 mL/min", "175 W"]);
        assert.deepEqual(readings, ["6.0 mL/min", "61 W"]);
      }
      await click(original);
      await ready();
      await groups.first().waitFor({ state: "detached" });
      assert.deepEqual(await now.allInnerTexts(), baseline);
      assert.equal(await pos(), site);
    }
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&still=1&angle=surface&full=1&windows=off&pose=0,0,1,0,0,0");
    await ready();
    const cv = p.locator('canvas[data-stride="0.08"]');
    await cv.waitFor();
    const box = (await cv.boundingBox())!;
    const camera = await cv.getAttribute("data-camera");
    for (const [dx, dy, label] of [
      [0, 0.097, "frontalis"],
      [-0.053, 0.594, "Right rectus femoris"],
      [0, 0.097, "frontalis"],
    ] as const) {
      const x = box.x + 0.5 * box.width + dx * box.height,
        y = box.y + dy * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator(".spotInfo summary").filter({ hasText: label }).waitFor();
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      if (dx) await p.locator("canvas[data-part=FJ1433][data-preview=muscle]").waitFor();
    }
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&still=1&angle=surface&full=1&windows=off&pose=0,0,1,0,0,0");
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const arrows = p.locator(".legChoice button");
    await arrows.first().waitFor();
    const camera = await cv.getAttribute("data-camera");
    const pose = await cv.getAttribute("data-stride");
    const shot = async () => {
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await cv.getAttribute("data-stride"), pose);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      await p.waitForTimeout(270);
      return cv.screenshot();
    };
    const original = await shot();
    await click("To legs");
    await p.locator("canvas[data-leg-trace=supply]").waitFor();
    assert.equal(await arrows.first().getAttribute("aria-pressed"), "true");
    const out = await shot();
    assert.ok(!original.equals(out));
    await click("To heart");
    await p.locator("canvas[data-leg-trace=return]").waitFor();
    const back = await shot();
    assert.ok(!back.equals(out));
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("leg"), "return");
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-leg-trace=return]").waitFor();
    await shot();
    await click("To heart");
    await p.locator("canvas[data-leg-trace]").waitFor({ state: "detached" });
    await shot();
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&still=1&angle=surface&full=1&windows=off&pose=0,0,1,0,0,0&leg=supply",
    );
    await ready();
    const cv = p.locator("canvas[data-leg-trace]"),
      list = p.getByLabel("Inspect a leg vessel");
    await cv.waitFor();
    const site = async (id: string) => {
      await p.locator('canvas[data-leg-wall="' + id + '"][data-stride="0.08"]').waitFor();
      assert.equal(await list.inputValue(), id);
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    };
    const camera = await cv.getAttribute("data-camera");
    const hit = async (dx: number, dy: number) => {
      const c = (await cv.boundingBox())!,
        x = c.x + c.width / 2 + c.height * dx,
        y = c.y + c.height * dy;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    assert.equal(await list.locator("option").count(), 17);
    await hit(-0.031, 0.6);
    await site("FJ2143");
    assert.match(await p.locator(".legExplanation").innerText(), /thigh/);
    await click("To heart");
    await site("FJ2144");
    assert.equal(await list.locator("option").count(), 15);
    await hit(-0.05, 0.72);
    await site("FJ2171");
    assert.match(await p.locator(".legExplanation").innerText(), /knee/);
    await hit(0.002, 0.4);
    await site("FJ3659");
    await list.selectOption("FJ2118");
    await site("FJ2118");
    await click("To legs");
    await site("FJ2087");
    const area = (await p.locator(".legExplanation").boundingBox())!;
    const controls = (await p.locator(".legChoice").boundingBox())!;
    assert.ok(area.y + area.height < controls.y, "Small-screen labels must leave both directions available");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("legWall"), "FJ2087");
    await p.goto(link);
    await ready();
    await site("FJ2087");
    await click("Resume motion");
    await p.waitForTimeout(320);
    await site("FJ2087");
    await p.locator(".legInspection").getByRole("button", { name: "Clear" }).click();
    await p.locator('canvas[data-stride]:not([data-stride="0.08"]):not([data-leg-wall])').waitFor();
    await p.locator(".legInspection").getByRole("button", { name: "Done" }).click();
    await cv.waitFor({ state: "detached" });
  }
  {
    const cv = p.locator(".bodyScene canvas"),
      bar = p.locator(".legGlass input"),
      spot = p.locator(".legGlass .glass");
    const clock = p.getByLabel("Experiment time");
    for (const [q, part, value, kind, inside] of [
      [
        "case=run&dose=60&t=48&still=1&angle=surface&full=1&windows=off&pose=0,0,1,0,0,0&leg=supply&legWall=FJ2143&legPass=.41",
        "FJ2143",
        "41",
        "fibres",
        "Follow oxygen from blood into the fibre",
      ],
      [
        "case=run&dose=60&t=48&still=1&angle=surface&full=1&windows=off&pose=0,0,1,0,0,0&leg=return&legWall=FJ2102&phase=.36",
        "FJ2102",
        "86",
        "calf-section",
        "Scrub one stride",
      ],
    ]) {
      await p.goto(url + "?" + q);
      await ready();
      await p.locator(".legGlass[data-rect]").waitFor();
      const pose = await cv.getAttribute("data-camera"),
        step = async () => Number(await cv.getAttribute("data-stride"));
      assert.equal(await bar.inputValue(), value);
      await bar.fill("33");
      await p.waitForTimeout(230);
      const phase = kind === "fibres" ? 0.08 : 0.83;
      assert.ok(Math.abs((await step()) - phase) < 1e-6);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      if (p.viewportSize()!.width < 711) await spot.tap();
      else await spot.click();
      await p.locator("canvas[data-tissue=" + kind + "]").waitFor();
      const slider = p.getByLabel(inside);
      await slider.waitFor();
      assert.equal(await slider.inputValue(), "33");
      if (kind === "calf-section") assert.match(await p.locator(".stepControl").innerText(), /Left leg/);
      assert.equal(await clock.inputValue(), "48");
      await slider.fill("57");
      await p.waitForTimeout(260);
      await click("Back to leg vessel");
      await p.locator(".legGlass[data-rect]").waitFor();
      assert.equal(await cv.getAttribute("data-leg-wall"), part);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await bar.inputValue(), "57");
      assert.ok(Math.abs((await step()) - (kind === "fibres" ? 0.08 : 0.07)) < 1e-6);
      await click("Link to this view");
      const link = await p.getByLabel("View link", { exact: true }).inputValue();
      assert.equal(new URL(link).searchParams.get("legWall"), part);
      await p.goto(link);
      await ready();
      await p.locator(".legGlass[data-rect]").waitFor();
      assert.equal(await bar.inputValue(), "57");
      assert.equal(await clock.inputValue(), "48");
    }
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=fibres~leg&angle=fibre-wall&pose=.0583,.1384,.9887,0,0,0&cut=100&still=1&phase=.33&full=1&leg=supply&legWall=FJ2143&stride=.08&windows=off",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=fibre-wall][data-tissue=fibres]");
    const slide = p.getByLabel("Slide red cell along the muscle"),
      cell = p.getByLabel("Inspect muscle red cell");
    await cv.waitFor();
    await p.waitForTimeout(480);
    const a = await cv.getAttribute("data-camera"),
      bounds = (await cv.boundingBox())!;
    const small = p.viewportSize()!.width < 711,
      x = bounds.x + bounds.width * 0.54,
      y = bounds.y + bounds.height * (small ? 0.365 : 0.3);
    if (small) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await cell.waitFor();
    assert.equal(await cell.inputValue(), "carrier-1");
    assert.equal(await slide.inputValue(), "47");
    assert.equal(await cv.getAttribute("data-camera"), a);
    const tally = p.locator(".cellCargo b");
    const values = await tally.allTextContents();
    assert.ok(parseInt(values[1]) > parseInt(values[0]));
    await click("Follow red cell");
    const ride = p.locator("canvas[data-extent=along-wall]");
    await ride.waitFor();
    await slide.fill("54");
    await p.waitForTimeout(310);
    assert.equal(await slide.getAttribute("aria-valuetext"), "Releasing");
    const near = await ride.getAttribute("data-camera");
    const sample = await ride.screenshot();
    await slide.fill("72");
    await p.waitForTimeout(290);
    assert.equal(await slide.getAttribute("aria-valuetext"), "Passed on");
    assert.notEqual(await ride.getAttribute("data-camera"), near);
    assert.ok(!sample.equals(await ride.screenshot()));
    await slide.fill("54");
    await p.waitForTimeout(310);
    assert.equal(await ride.getAttribute("data-camera"), near);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("phase"), "0.54");
    await p.goto(link);
    await ready();
    await ride.waitFor();
    await p.waitForTimeout(290);
    assert.equal(await cell.inputValue(), "carrier-1");
    assert.equal(await slide.inputValue(), "54");
    assert.equal(await ride.getAttribute("data-camera"), near);
    await p.getByLabel("Experiment time").fill("123");
    await ready();
    await p.waitForTimeout(390);
    assert.ok(parseInt((await tally.allTextContents())[1]) < parseInt(values[1]));
    assert.equal(await slide.inputValue(), "54");
    await click("Step back");
    await cv.waitFor();
    await click("Back to leg vessel");
    await p.locator(".legGlass[data-rect]").waitFor();
    assert.equal(await p.locator(".legGlass input").inputValue(), "54");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "123");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&still=1&phase=.13&airAt=.39&fibreAt=.61",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const air = p.getByLabel("Breath in the air sac window"),
      use = p.getByLabel("Oxygen in the muscle window");
    const images = p.locator(".fieldGlass[data-rect] .glass");
    const hold = async (a: string, b: string) => {
      await images.last().waitFor();
      await p.waitForTimeout(425);
      assert.equal(await air.inputValue(), a);
      assert.equal(await use.inputValue(), b);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      assert.equal(await cv.getAttribute("data-stride"), "0.13");
    };
    await hold("39", "61");
    const before = await cv.getAttribute("data-camera");
    const first = await images.first().screenshot(),
      last = await images.last().screenshot();
    await use.fill("42");
    await hold("39", "42");
    assert.ok(!(await images.last().screenshot()).equals(last));
    assert.ok((await images.first().screenshot()).equals(first));
    await air.fill("27");
    await hold("27", "42");
    assert.ok(!(await images.first().screenshot()).equals(first));
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(saved).searchParams.get("still"), "1");
    await p.goto(saved);
    await ready();
    await hold("27", "42");
    await click("Enter · Muscle fibres");
    const muscle = p.getByLabel("Follow oxygen from blood into the fibre");
    await muscle.waitFor();
    assert.equal(await muscle.inputValue(), "42");
    await muscle.fill("71");
    await click("Back to body");
    await hold("27", "71");
    await click("Enter · Air sac");
    const breathe = p.getByLabel("Air sac breath phase");
    await breathe.waitFor();
    await p.waitForTimeout(260);
    assert.equal(await breathe.inputValue(), "27");
    await breathe.fill("60");
    await click("Back to body");
    await hold("60", "71");
    assert.equal(await cv.getAttribute("data-camera"), before);
  }
  {
    await p.goto(url + "?case=heat&dose=38&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&still=1&phase=.54");
    await ready();
    const outside = p.getByLabel("Wetting in the skin window"),
      clock = p.getByLabel("Experiment time"),
      cv = p.locator(".bodyScene canvas");
    await p.locator(".fieldGlass[data-loupe=evaporation][data-rect]").waitFor();
    await p.waitForTimeout(360);
    const home = await cv.getAttribute("data-camera");
    assert.equal(await outside.inputValue(), "54");
    await outside.fill("9");
    await p.waitForTimeout(280);
    await click("Enter · Skin surface");
    const surface = p.getByLabel("Wetting at this pore");
    await p.locator("canvas[data-extent=sweat-pore]").waitFor();
    await p.waitForTimeout(580);
    const pose = await cv.getAttribute("data-camera"),
      a = await cv.screenshot();
    assert.equal(await surface.inputValue(), "9");
    await surface.fill("54");
    await p.waitForTimeout(360);
    assert.equal(await surface.getAttribute("aria-valuetext"), "Draining");
    const spread = await cv.screenshot();
    assert.ok(!a.equals(spread));
    const box = (await cv.boundingBox())!,
      small = p.viewportSize()!.width < 711;
    if (small) await p.touchscreen.tap(box.x + box.width * 0.433, box.y + box.height * 0.542);
    else await p.mouse.click(box.x + box.width * 0.416, box.y + box.height * 0.48);
    await p.locator("canvas[data-target=drop]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Sweat");
    await p.waitForTimeout(210);
    await click("25%");
    await ready();
    await p.waitForTimeout(480);
    assert.equal(await clock.inputValue(), "48");
    assert.equal(await surface.inputValue(), "54");
    assert.ok(!spread.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await surface.fill("88");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("phase"), "0.88");
    await p.keyboard.press("Escape");
    await click("Back to body");
    await outside.waitFor();
    await p.waitForTimeout(680);
    assert.equal(await cv.getAttribute("data-camera"), home);
    assert.equal(await outside.inputValue(), "88");
    await p.goto(link);
    await ready();
    await surface.waitFor();
    assert.equal(await surface.inputValue(), "88");
    assert.equal(await clock.inputValue(), "48");
    assert.equal(
      await p.getByRole("button", { name: "25%", exact: true }).getAttribute("aria-pressed"),
      "true",
    );
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&still=1&trace=fatDigest&phase=.42&across=.36",
    );
    await ready();
    const cargo = p.getByLabel("Absorption in the villus window"),
      wave = p.getByLabel("Contraction in the stomach window"),
      cv = p.locator(".bodyScene canvas");
    const gut = p.locator('[data-loupe="absorb"][data-rect] .glass'),
      stomach = p.locator('[data-loupe="mix"][data-rect] .glass');
    await gut.waitFor();
    await p.waitForTimeout(390);
    const pose = await cv.getAttribute("data-camera");
    assert.equal(await wave.inputValue(), "42");
    assert.equal(await cargo.inputValue(), "36");
    const image = async (slot: typeof gut) => {
      const { x, y, width: w, height: h } = (await slot.boundingBox())!;
      return p.screenshot({ clip: { x: x + w * 0.17, y: y + h * 0.17, width: w * 0.66, height: h * 0.66 } });
    };
    const wall = await image(gut),
      pool = await image(stomach);
    await cargo.fill("84");
    await p.waitForTimeout(270);
    assert.match((await cargo.getAttribute("aria-valuetext")) ?? "", /lacteal/);
    assert.ok(!wall.equals(await image(gut)));
    assert.ok(pool.equals(await image(stomach)));
    const parcel = await image(gut);
    await wave.fill("61");
    await p.waitForTimeout(320);
    assert.ok(!pool.equals(await image(stomach)));
    assert.ok(parcel.equals(await image(gut)));
    await click("Enter · Intestinal villus");
    const slide = p.getByLabel("Scrub absorption");
    await p.locator("canvas[data-extent=with-nutrient][data-crossing=fat]").waitFor();
    assert.equal(await slide.inputValue(), "84");
    await slide.fill("78");
    await p.waitForTimeout(280);
    await click("Back to body");
    await gut.waitFor();
    await p.waitForTimeout(440);
    assert.equal(await cargo.inputValue(), "78");
    assert.equal(await wave.inputValue(), "61");
    await click("Enter · Stomach");
    const bar = p.getByLabel("Scrub stomach contraction");
    await bar.waitFor();
    await p.waitForTimeout(350);
    assert.equal(await bar.inputValue(), "61");
    await bar.fill("84");
    await p.waitForTimeout(310);
    await click("Back to body");
    await gut.waitFor();
    await click("Protein");
    await p.waitForTimeout(450);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await wave.inputValue(), "84");
    assert.equal(await cargo.inputValue(), "78");
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(shared);
    await ready();
    await gut.waitFor();
    await p.waitForTimeout(340);
    assert.equal(await wave.inputValue(), "84");
    assert.equal(await cargo.inputValue(), "78");
    await click("Enter · Intestinal villus");
    await p.locator("canvas[data-crossing=amino]").waitFor();
    assert.equal(await slide.inputValue(), "78");
    await click("Back to body");
    await gut.waitFor();
    await p.getByLabel("Experiment time").fill("0");
    await ready();
    await p.getByText("No uptake now", { exact: true }).waitFor();
    assert.equal(await cargo.count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&angle=with-nutrient&pose=0,0,1,0,0,0&full=1&still=1&organ=gut&view=villus~~~fat&phase=.36",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=with-nutrient][data-crossing=fat]"),
      bar = p.getByLabel("Scrub absorption");
    await cv.waitFor();
    await p.waitForTimeout(350);
    const hit = async () => {
      const { x, y, width, height } = (await cv.boundingBox())!;
      await p.mouse.click(x + width / 2, y + height / 2);
    };
    for (const [v, label] of [
      [8, "Mixed micelle"],
      [27, "Pack inside a cell"],
      [79, "Into lymph"],
    ] as const) {
      await bar.fill(String(v));
      await p.waitForTimeout(320);
      const pose = await cv.getAttribute("data-camera");
      await hit();
      await p.waitForURL(/villus~passage~uptake~fat/);
      await p.locator(".currentStep").filter({ hasText: label }).waitFor({ state: "attached" });
      assert.equal(await bar.inputValue(), String(v));
      assert.equal(await cv.getAttribute("data-camera"), pose);
      await hit();
      await p.waitForURL(/villus~passage~~fat/);
    }
    await bar.fill("52");
    await click("Play replay");
    await p.waitForTimeout(240);
    await hit();
    await p.waitForURL(/villus~passage~uptake~fat/);
    await p.getByRole("button", { name: "Play replay", exact: true }).waitFor();
    const stopped = await bar.inputValue();
    await p.waitForTimeout(410);
    assert.equal(await bar.inputValue(), stopped);
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&still=1&jetAt=.25");
    await ready();
    const input = p.getByLabel("Inflow in the bladder window"),
      cv = p.locator(".bodyScene canvas"),
      clock = p.getByLabel("Experiment time");
    await input.waitFor();
    const hold = async (t: number) => {
      await p.locator('canvas[data-inlet="' + (t / 100).toFixed(4) + '"]').waitFor();
      await p.waitForTimeout(300);
      assert.equal(await clock.inputValue(), "48");
    };
    await hold(25);
    assert.equal(await input.inputValue(), "25");
    const baseline = await cv.getAttribute("data-camera");
    const glass = p.locator("[data-loupe=filling] .glass");
    const caption = p.locator("[data-loupe=filling] .fieldCaption b");
    const amount = await caption.innerText();
    const right = await glass.screenshot();
    await input.fill("75");
    await hold(75);
    assert.ok(!right.equals(await glass.screenshot()));
    assert.match((await input.getAttribute("aria-valuetext")) ?? "", /Left jet/);
    assert.equal(await caption.innerText(), amount);
    await click("Enter · Bladder");
    await p.locator("canvas[data-extent=inlet-view]").waitFor();
    await hold(75);
    assert.equal(await p.getByLabel("Compare inlet pulses").inputValue(), "75");
    await click("Right jet");
    await hold(25);
    await click("Back to body");
    await input.waitFor();
    await hold(25);
    assert.equal(await input.inputValue(), "25");
    assert.equal(await cv.getAttribute("data-camera"), baseline);
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(shared).searchParams.get("jetAt"), "0.25");
    await p.goto(shared);
    await ready();
    await input.waitFor();
    await hold(25);
    assert.equal(await caption.innerText(), amount);
    await clock.fill("0");
    await ready();
    await p.locator("[data-loupe=filling] .notCrossing").waitFor();
    assert.equal(await input.count(), 0);
  }
  {
    await p.goto(
      url + "?case=drink&dose=600&t=48&angle=surface&pose=0,0,1,0,0,0&full=1&still=1&jetAt=.25&filterAt=.27",
    );
    await ready();
    const bar = p.getByLabel("Filtrate in the kidney window"),
      jet = p.getByLabel("Inflow in the bladder window");
    const cv = p.locator(".bodyScene canvas"),
      clock = p.getByLabel("Experiment time");
    await bar.waitFor();
    await p.waitForTimeout(380);
    assert.equal(await bar.inputValue(), "27");
    assert.equal(await jet.inputValue(), "25");
    const patch = p.locator("[data-loupe=filter] .glass");
    const eye = await cv.getAttribute("data-camera"),
      down = await patch.screenshot();
    await bar.fill("41");
    await p.waitForTimeout(270);
    assert.match((await bar.getAttribute("aria-valuetext")) ?? "", /Up the loop/);
    assert.ok(!down.equals(await patch.screenshot()));
    await jet.fill("75");
    await p.waitForTimeout(320);
    await click("Enter · Kidney tubule");
    await p.locator('canvas[data-extent="with-filtrate"]').waitFor();
    const slide = p.getByLabel("Filtrate along the tubule"),
      numbers = p.locator(".kidneySplit");
    const held = await numbers.innerText();
    await p.waitForTimeout(450);
    assert.equal(await slide.inputValue(), "41");
    assert.match(held, /Back to blood/);
    await slide.fill("89");
    await p.waitForTimeout(420);
    assert.match((await slide.getAttribute("aria-valuetext")) ?? "", /Collecting duct/);
    assert.equal(await numbers.innerText(), held);
    await click("Whole unit");
    await p.waitForTimeout(500);
    const box = (await cv.boundingBox())!,
      ui = (await p.locator(".filteredWater").boundingBox())!;
    assert.ok(box.y >= ui.y + ui.height - 1);
    const view = await cv.getAttribute("data-camera"),
      out = await cv.screenshot();
    await slide.fill("6");
    await p.waitForTimeout(450);
    assert.ok(!out.equals(await cv.screenshot()));
    assert.equal(await cv.getAttribute("data-camera"), view);
    await slide.fill("89");
    await p.waitForTimeout(430);
    assert.ok(out.equals(await cv.screenshot()));
    await click("Back to body");
    await bar.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await bar.inputValue(), "89");
    assert.equal(await jet.inputValue(), "75");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await bar.waitFor();
    await p.waitForTimeout(380);
    assert.equal(await bar.inputValue(), "89");
    assert.equal(await jet.inputValue(), "75");
    assert.equal(await clock.inputValue(), "48");
  }
  {
    for (const organ of ["liver", "pancreas"]) {
      await p.goto(
        url + "?case=meal&food=mixed&dose=75&t=48&still=1&organ=" + organ + "&pose=0,0,1,0,0,0&angle=surface",
      );
      await ready();
      const bar = p.getByLabel("Dissect the " + organ),
        cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
      await bar.waitFor();
      // The controls can mount before the first atlas frame. Capture a
      // real baseline before starting the continuous pointer drag.
      await cv.waitFor();
      const eye = await cv.getAttribute("data-camera"),
        bounds = await cv.boundingBox(),
        r = (await bar.boundingBox())!;
      const finger = r.y + r.height * 0.5,
        drag = (u: number) => p.mouse.move(r.x + u * r.width, finger, { steps: 5 });
      await p.mouse.move(r.x + 8, finger);
      await p.mouse.down();
      await drag(0.35);
      await p.waitForTimeout(500);
      assert.ok(Math.abs(Number(await bar.inputValue()) - 35) < 6);
      await drag(0.96);
      await p.waitForTimeout(340);
      assert.ok(Number(await bar.inputValue()) > 94);
      assert.deepEqual(await cv.boundingBox(), bounds);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      await drag(0.43);
      await p.mouse.up();
      await p.waitForTimeout(220);
      assert.ok(Math.abs(Number(await bar.inputValue()) - 43) < 5);
      await bar.fill(organ === "liver" ? "78" : "97");
      await p.waitForTimeout(400);
      if (organ === "liver") {
        if (bounds!.width > 600) {
          await cv.click({
            position: { x: bounds!.width * 0.5 + 0.1 * bounds!.height, y: 0.22 * bounds!.height },
          });
          await p.locator("canvas[data-target=FJ2404]").waitFor();
        }
        await p.getByLabel("Inspect liver branch").selectOption("FJ3074");
      } else {
        await p.getByRole("button", { name: "Islets", exact: true }).first().click();
        await p.getByLabel("Illustrative islet").selectOption("cluster-12");
      }
      const target = organ === "liver" ? "FJ3074" : "cluster-12";
      await p.locator('canvas[data-target="' + target + '"]').waitFor();
      await p.waitForTimeout(360);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.deepEqual(await cv.boundingBox(), bounds);
      await click("Link to this view");
      const link = await p.getByLabel("View link", { exact: true }).inputValue();
      assert.match(new URL(link).searchParams.get("view") ?? "", /~wall$/);
      await p.goto(link);
      await ready();
      await p.locator('canvas[data-target="' + target + '"]').waitFor();
      assert.equal(await bar.inputValue(), organ === "liver" ? "78" : "97");
      await click("Close " + organ + " wall");
      await p.waitForTimeout(500);
      assert.equal(await bar.inputValue(), "0");
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.deepEqual(await cv.boundingBox(), bounds);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
  }
  {
    // Start a genuine wall drag before the ventricular surface can arrive.
    // A replacement range can have the same dimensions but lose capture.
    let deliver!: () => void;
    const hold = new Promise<void>((ready) => {
      deliver = ready;
    });
    let pending = false;
    const asset = "**/*ventricularMuscle*";
    await p.route(asset, async (route) => {
      pending = true;
      await hold;
      await route.continue();
    });
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&beat=.715&still=1");
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Open the heart wall"),
      dial = p.getByLabel("Scrub one heartbeat"),
      menu = p.getByLabel("Inspect a heart structure");
    await bar.waitFor();
    await dial.waitFor();
    await p.waitForTimeout(500);
    const eye = await cv.getAttribute("data-camera"),
      bounds = await cv.boundingBox(),
      r = (await bar.boundingBox())!;
    const dialBox = (await dial.boundingBox())!;
    assert.ok(dialBox.y + dialBox.height < r.y);
    await dial.fill("425");
    await p.locator('canvas[data-beat="0.425"]').waitFor();
    await p.mouse.move(r.x + 8, r.y + r.height / 2);
    await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.22, r.y + r.height / 2, { steps: 4 });
    try {
      assert.ok(pending);
      const n = Number(await bar.inputValue());
      assert.ok(n > 13 && n < 29, "Drag did not reach the first fifth: " + n);
    } finally {
      deliver();
    }
    await menu.waitFor();
    await p.unroute(asset);
    await p.waitForTimeout(320);
    await p.mouse.move(r.x + 0.9 * r.width, r.y + r.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(400);
    assert.ok(Number(await bar.inputValue()) >= 90);
    assert.equal(await dial.inputValue(), "425");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.deepEqual(await cv.boundingBox(), bounds);
    await bar.fill("93");
    await click("Four chambers");
    await p.locator(".chamberLabels:visible").waitFor();
    await menu.selectOption("lv");
    await p.waitForTimeout(350);
    const turned = await cv.getAttribute("data-camera");
    assert.notEqual(turned, eye);
    await dial.fill("314");
    await p.locator('canvas[data-beat="0.314"]').waitFor();
    await p.locator(".roomMenu").getByRole("button", { name: "Enter", exact: true }).click();
    const view = p.getByLabel("Heart viewpoint");
    await view.waitFor();
    await p.waitForTimeout(440);
    assert.equal(await view.inputValue(), "in-lv-mitral");
    assert.equal(await dial.inputValue(), "314");
    assert.equal(await bar.count(), 0);
    assert.notEqual(await cv.getAttribute("data-camera"), turned);
    await menu.selectOption("mitral");
    await click("Back to section");
    await bar.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await bar.inputValue(), "93");
    assert.equal(await dial.inputValue(), "314");
    assert.equal(await cv.getAttribute("data-camera"), turned);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await menu.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await menu.inputValue(), "mitral");
    assert.equal(await dial.inputValue(), "314");
    assert.equal(await cv.getAttribute("data-camera"), turned);
    assert.equal(await bar.inputValue(), "93");
    await click("Close heart wall");
    await bar.waitFor();
    await p.waitForTimeout(480);
    assert.equal(await bar.inputValue(), "0");
    assert.equal(await dial.inputValue(), "314");
    assert.equal(await cv.getAttribute("data-camera"), turned);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&still=1&phase=.38&view=activity~~wall&cut=65&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const wall = p.getByLabel("Open the lungs"),
      menu = p.getByLabel("Inspect breathing structure"),
      cv = p.locator(".bodyScene canvas"),
      breath = p.getByLabel("Scrub one breath");
    await menu.waitFor();
    await p.waitForTimeout(420);
    const start = await cv.getAttribute("data-camera"),
      box = (await cv.boundingBox())!;
    await wall.fill("0");
    await p.waitForTimeout(420);
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.deepEqual(await cv.boundingBox(), box);
    const b = (await wall.boundingBox())!,
      y = b.y + b.height * 0.5;
    await p.mouse.move(b.x + 8, y);
    await p.mouse.down();
    await p.mouse.move(b.x + 0.72 * b.width, y, { steps: 8 });
    await p.mouse.up();
    assert.ok(Number(await wall.inputValue()) > 70);
    const tap = async () => {
      const x = box.x + 0.5 * box.width + 0.126 * box.height,
        y = box.y + 0.285 * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    };
    await wall.fill("32");
    await p.waitForTimeout(350);
    await tap();
    await p.waitForTimeout(450);
    assert.equal(await menu.inputValue(), "tree-7370");
    await menu.selectOption("");
    await p.waitForTimeout(180);
    await wall.fill("75");
    await p.waitForTimeout(350);
    await tap();
    await p.waitForTimeout(420);
    assert.equal(await menu.inputValue(), "FJ2444");
    assert.deepEqual(await cv.boundingBox(), box);
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.equal(await breath.inputValue(), "38");
    await click("Enter branch");
    await p.locator('canvas[data-extent="air-inside"]').waitFor();
    await heading("Left upper · apical");
    await click("Back to lungs");
    await menu.waitFor();
    await p.waitForTimeout(510);
    assert.equal(await menu.inputValue(), "FJ2444");
    assert.equal(await wall.inputValue(), "75");
    assert.equal(await breath.inputValue(), "38");
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await menu.waitFor();
    await p.waitForTimeout(370);
    assert.equal(await menu.inputValue(), "FJ2444");
    assert.equal(await wall.inputValue(), "75");
    assert.equal(await breath.inputValue(), "38");
    await menu.selectOption("");
    await p.waitForTimeout(320);
    const inhale = await cv.screenshot();
    await breath.fill("90");
    await p.waitForTimeout(360);
    const exhale = await cv.screenshot();
    await breath.fill("38");
    await p.waitForTimeout(430);
    // The narrow edges of five cut lobes can differ at a few antialiased
    // pixels. Require substantial movement and compare it with a return to
    // the same phase. A second, unrelated animation must not pass.
    const [out, back] = await p.evaluate(
      async (images) => {
        const frames = await Promise.all(
          images.map(async (src) => {
            const img = new Image();
            img.src = "data:image/png;base64," + src;
            await img.decode();
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            return ctx.getImageData(0, 0, img.width, img.height).data;
          }),
        );
        return frames
          .slice(1)
          .map((frame) => frame.reduce((sum, n, i) => sum + Math.abs(n - frames[0][i]), 0) / frame.length);
      },
      [inhale, exhale, await cv.screenshot()].map((b) => b.toString("base64")),
    );
    assert.ok(out > 1 && back < out * 0.015, JSON.stringify({ out, back }));
    await click("Close lung wall");
    await p.waitForTimeout(420);
    assert.equal(await wall.inputValue(), "0");
    assert.equal(await breath.inputValue(), "38");
  }
  {
    await p.goto(
      url + "?case=meal&food=mixed&dose=75&t=48&organ=gut&still=1&phase=.43&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const bar = p.getByLabel("Open intestine in place"),
      mix = p.getByLabel("Scrub intestinal mixing"),
      sect = p.getByLabel("Bowel sections"),
      cv = p.locator(".bodyScene canvas");
    await sect.waitFor();
    await p.waitForTimeout(420);
    const camera = () => cv.getAttribute("data-camera");
    const first = await camera(),
      box = await cv.boundingBox();
    assert.equal(await bar.inputValue(), "0");
    assert.equal(await mix.inputValue(), "43");
    await sect.selectOption({ label: "Jejunum" });
    await p.waitForTimeout(360);
    assert.equal(await camera(), first);
    assert.deepEqual(await cv.boundingBox(), box);
    await click("Close-up");
    await p.waitForTimeout(640);
    const near = await camera(),
      wall = await cv.screenshot();
    assert.notEqual(near, first);
    const b = (await bar.boundingBox())!,
      y = b.y + b.height * 0.5;
    await p.mouse.move(b.x + 8, y);
    await p.mouse.down();
    await p.mouse.move(b.x + 0.8 * b.width, y, { steps: 9 });
    await p.mouse.up();
    await p.waitForTimeout(430);
    assert.ok(Number(await bar.inputValue()) > 77);
    assert.equal(await sect.inputValue(), "surface~jejunum~activity");
    assert.equal(await camera(), near);
    await bar.fill("93");
    await p.waitForTimeout(330);
    const pool = await cv.screenshot();
    assert.ok(!pool.equals(wall));
    await mix.fill("77");
    await p.waitForTimeout(360);
    assert.ok(!pool.equals(await cv.screenshot()));
    await mix.fill("43");
    await p.waitForTimeout(360);
    assert.ok(pool.equals(await cv.screenshot()));
    await click("See uptake");
    await p.locator("canvas[data-target=uptake][data-tissue=passage]").waitFor();
    await click("Back to intestine");
    await sect.waitFor();
    await p.waitForTimeout(610);
    assert.equal(await camera(), near);
    assert.equal(await bar.inputValue(), "93");
    assert.equal(await mix.inputValue(), "43");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Back to position");
    await p.waitForTimeout(650);
    assert.equal(await camera(), first);
    await click("Show outer wall");
    await mix.fill("71");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await sect.waitFor();
    assert.equal(await mix.inputValue(), "71");
    assert.equal(await bar.inputValue(), "0");
    await sect.selectOption({ label: "Large intestine" });
    assert.equal(await bar.count(), 0);
    assert.equal(await mix.count(), 0);
  }
}

async function followThroughTissues(
  p: import("@playwright/test").Page,
  click: (name: string) => Promise<void>,
  ready: () => Promise<unknown>,
  heading: (name: string) => Promise<void>,
) {
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~antrum!cutaway~~below&phase=.08&still=1&angle=meal-current&pose=0,0,1,0,0,0&cut=72",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-extent=meal-current]"),
      height = p.getByLabel("Move below the meal surface");
    await cv.waitFor();
    await p.waitForTimeout(540);
    const start = await cv.getAttribute("data-camera");
    const b = (await cv.boundingBox())!;
    const at = { position: { x: b.width * 0.5 - b.height * 0.209, y: b.height * 0.486 } };
    if (p.viewportSize()!.width < 711) await cv.tap(at);
    else await cv.click(at);
    await p.locator("canvas[data-target=flake]").waitFor({ timeout: 4700 });
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Ride flake");
    await p.locator("canvas[data-target=flake][data-extent=in-bend]").waitFor();
    const path = p.getByLabel("Follow one portion");
    assert.match((await path.getAttribute("aria-valuetext"))!, /Approaching/);
    await click("Reach the duct opening");
    await p.waitForTimeout(450);
    const before = await p.locator(".bodyScene canvas").screenshot();
    await click("Cross the pylorus");
    await p.waitForTimeout(450);
    assert.ok(!before.equals(await p.locator(".bodyScene canvas").screenshot()));
    await click("Back inside stomach");
    await cv.waitFor();
    assert.equal(await cv.getAttribute("data-target"), "flake");
    assert.equal(await height.inputValue(), "72");
    assert.equal(await p.getByLabel("Scrub stomach contraction").inputValue(), "68");
    await p.getByLabel("Experiment time").fill("0");
    await ready();
    await heading("No food crossing");
    assert.equal(await p.getByRole("button", { name: "Ride flake" }).count(), 0);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=90&t=34&still=1&pose=0,.015,1,0,0,0&angle=surface");
    await ready();
    await click("Go inside · Inside stomach");
    const height = p.getByLabel("Travel inside stomach"),
      dive = p.getByLabel("Move below the meal surface");
    const cv = p.locator(".bodyScene canvas"),
      wave = p.getByLabel("Scrub stomach contraction");
    await height.fill("81");
    await wave.fill("17");
    await p.waitForTimeout(480);
    const seat = await cv.getAttribute("data-camera");
    await click("Under surface");
    await dive.waitFor({ timeout: 4500 });
    assert.equal(await wave.inputValue(), "17");
    await dive.fill("78");
    await wave.fill("29");
    await click("Back above");
    await height.waitFor({ timeout: 5000 });
    await p.waitForTimeout(425);
    assert.equal(await height.inputValue(), "81");
    assert.equal(await cv.getAttribute("data-camera"), seat);
    assert.equal(await wave.inputValue(), "29");
    await click("Explore Stomach activities");
    const list = p.locator(".explorer.fromSelection");
    const card = list.locator(".destination").filter({ hasText: "Below the meal surface" });
    assert.equal(await card.count(), 1);
    await card.click();
    await dive.waitFor({ timeout: 4800 });
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "34");
    assert.equal(new URL(p.url()).searchParams.get("dose"), "90");
    await click("Explore Stomach activities");
    assert.equal(await card.getAttribute("aria-current"), "location");
    await click("Close explorer");
    await click("Back above");
    await height.waitFor({ timeout: 4500 });
    await click("Explore");
    await p.getByLabel("Search activities").fill("pale flake");
    const example = p.locator(".explorer a.destination").filter({ hasText: "Below the meal surface" });
    const href = await example.getAttribute("href");
    assert.ok(href);
    await p.goto(new URL(href, url).href);
    await ready();
    await dive.waitFor();
    assert.equal(await dive.inputValue(), "72");
    assert.equal(await wave.inputValue(), "8");
    await click("Back above");
    await height.waitFor({ timeout: 4200 });
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&angle=close&pose=-.966,.022,.251,0,0,0&phase=.74972&still=1&organ=muscle&view=FJ1443",
    );
    await ready();
    await heading("Right vastus medialis");
    const cv = p.locator(".bodyScene canvas");
    const step = p.getByRole("slider", { name: "Move through one stride" });
    const view = async () => (await cv.getAttribute("data-camera"))!.split(",").map(Number);
    const axis = (pose: number[]) => pose.slice(0, 3).map((n, i) => n - pose[i + 3]);
    await p.locator('canvas[data-stride="0.74972"]').waitFor();
    const bent = await view();
    assert.match((await step.getAttribute("aria-valuetext"))!, /Right knee 68°/);
    const handle = (await step.boundingBox())!;
    const x = handle.x + handle.width / 2,
      y = handle.y + handle.height - 3;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-part=FJ1443][data-stride="0"]').waitFor();
    assert.match((await step.getAttribute("aria-valuetext"))!, /Heel contact · Right knee 4°/);
    const straight = await view();
    assert.ok(
      axis(bent).every((n, i) => Math.abs(n - axis(straight)[i]) < 0.01),
      "Follow the muscle at the same angle and magnification",
    );
    assert.ok(Math.abs(straight[4] - bent[4]) > 10);
    await click("Link to this view");
    const next = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(next.searchParams.get("t"), "48");
    assert.equal(next.searchParams.get("phase"), "0");
    await p.goto(next.href);
    await ready();
    await p.locator('canvas[data-part=FJ1443][data-stride="0"]').waitFor();
    const restored = await view();
    assert.ok(straight.every((n, i) => Math.abs(n - restored[i]) < 0.15));
    await click("Back to position");
    await p.locator("canvas[data-part=FJ1443]:not([data-extent=close])").waitFor();
    const held = await view();
    await step.press("ArrowUp");
    await p.locator('canvas[data-stride="0.001"]').waitFor();
    assert.deepEqual(await view(), held);
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&angle=close&pose=-.966,.022,.251,0,0,0&phase=.82&still=1&organ=muscle&view=FJ1442",
    );
    await ready();
    await heading("Right vastus lateralis");
    const cv = p.locator(".bodyScene canvas");
    const held = (t: number) => p.locator('canvas[data-extent=close][data-stride="' + t + '"]').waitFor();
    await held(0.82);
    await click("Show peak");
    await held(0.08);
    const pose = await cv.getAttribute("data-camera");
    await click("Walk");
    await heading("Outer thigh");
    await p.locator('.stepControl[data-phase="8"]').waitFor();
    await click("Back to muscles");
    await held(0.08);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Show low");
    await held(0.82);
    await click("Show walking example");
    assert.equal(await p.locator(".walkingTrace").count(), 0);
    await click("Show walking example");
    await held(0.82);
    const parts = p.getByRole("combobox", { name: "Inspect one structure" });
    await parts.selectOption("FJ1443");
    await heading("Right vastus medialis");
    assert.equal(await p.locator(".walkingTrace").count(), 0, "Keep an unmeasured neighbour unlit");
    await parts.selectOption("FJ1394M");
    await p.getByText("Mirrored signal", { exact: true }).waitFor();
    await click("Show peak");
    await p.locator('canvas[data-stride="0.96"]').waitFor();
    assert.match(
      (await p.getByRole("slider", { name: "Move through one stride" }).getAttribute("aria-valuetext"))!,
      /Heel rises · Left knee/,
    );
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=lungs&scope=body&still=1&angle=chest&pose=0,0,1,0,0,0&phase=.42",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const bar = p.getByLabel("Scrub one breath");
    await p.locator("canvas[data-extent=chest]").waitFor();
    const camera = await cv.getAttribute("data-camera");
    await click("Ribs");
    await heading("Chest wall");
    const parts = p.getByLabel("Choose a chest structure");
    assert.equal(await parts.locator("option").count(), 42);
    const touchPart = async (x: number, y: number) => {
      const b = (await cv.boundingBox())!;
      const u = b.x + 0.5 * b.width + x * b.height,
        v = b.y + (0.5 + y) * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(u, v);
      else await p.mouse.click(u, v);
    };
    await touchPart(-0.176, -0.023);
    await heading("Right fifth rib");
    await touchPart(-0.176, -0.09);
    await heading("Right fourth rib");
    await touchPart(0.063, -0.015);
    await heading("Left fifth costal cartilage");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await touchPart(0.13, 0.023);
    await heading("Left upper lobe");
    await click("Ribs");
    await parts.selectOption("FJ3251");
    await heading("Left fifth costal cartilage");
    await bar.fill("71");
    await click("Enter lungs");
    await heading("Diaphragm");
    await click("Back to body");
    await heading("Left fifth costal cartilage");
    await p.locator("canvas[data-extent=chest]").waitFor();
    assert.equal(await bar.inputValue(), "71");
    assert.equal(await cv.getAttribute("data-camera"), camera);
    assert.ok((await parts.boundingBox())!.y >= 0);
    await click("Step back");
    await p.locator("canvas[data-extent=surface][data-stride]").waitFor();
    const step = await cv.getAttribute("data-stride");
    await click("Link to this view");
    const link = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(link.searchParams.get("phase"), "0.71");
    assert.equal(link.searchParams.get("stride"), step);
    await p.goto(link.href);
    await ready();
    await heading("Left fifth costal cartilage");
    assert.equal(await bar.inputValue(), "71");
    assert.equal(await cv.getAttribute("data-stride"), step);
    await click("Branches");
    await p.getByLabel("Choose an airway").waitFor();
    assert.equal(await bar.inputValue(), "71");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&scope=body&still=1&angle=chest&pose=0,0,1,0,0,0&phase=.42&view=chest-wall",
    );
    await ready();
    await heading("Chest wall");
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-extent=chest][data-camera]").waitFor();
    await p.getByLabel("Choose a chest structure").locator("option").last().waitFor({ state: "attached" });
    const pose = await cv.getAttribute("data-camera");
    await click("Rib muscles");
    await heading("External intercostals");
    const layer = p.getByLabel("Choose a rib muscle");
    assert.equal(await layer.locator("option").count(), 9);
    const b = (await cv.boundingBox())!;
    for (const side of [-1, 1]) {
      const x = b.x + b.width / 2 + side * 0.176 * b.height,
        y = b.y + 0.443 * b.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await heading((side < 0 ? "Right" : "Left") + " external intercostals");
      assert.equal(await cv.getAttribute("data-camera"), pose);
    }
    await layer.selectOption("middle");
    await heading("Internal intercostals");
    await layer.selectOption("FJ1454M");
    await heading("Left innermost intercostals");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Show ribs");
    await heading("Chest wall");
    assert.equal(await p.getByLabel("Scrub one breath").inputValue(), "42");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-26947&angle=in-bend&pose=0,0,1,0,0,0&phase=1&still=1&cut=100",
    );
    await ready();
    const cvTip = p.locator('canvas[data-tissue="bend"]');
    const camera = () => cvTip.getAttribute("data-camera");
    const target = () => cvTip.getAttribute("data-target");
    const cut = p.getByLabel("Open selected villus");
    await cvTip.waitFor();
    await p.waitForTimeout(450);
    const start = await camera();
    const inPlace = (await cvTip.boundingBox())!;
    await click("Villi");
    await heading("The first bend");
    await p.waitForTimeout(350);
    assert.deepEqual(await cvTip.boundingBox(), inPlace);
    await click("Villi");
    await heading("Selected villus");
    await p.waitForTimeout(320);
    assert.equal(await camera(), start);
    const site = await target();
    assert.match(site!, /^leaf-\d+$/);
    await click("Open this villus");
    await cut.waitFor();
    await p.waitForTimeout(500);
    const near = await camera(),
      box = (await cvTip.boundingBox())!;
    assert.notEqual(near, start);
    assert.equal(await target(), site);
    const tap = (u: number, v: number) =>
      cvTip.click({ position: { x: box.width * 0.5 + (u - 0.5) * box.height, y: box.height * v } });
    await tap(0.481, 0.52);
    await heading("Central lacteal");
    await tap(0.423, 0.4);
    await heading("Blood capillaries");
    assert.equal(await camera(), near);
    await cut.fill("0");
    await p.waitForTimeout(300);
    await tap(0.5, 0.5);
    await heading("Absorptive cells");
    await click("Goblet");
    await heading("Goblet cells");
    // The canvas applies the selection on its next animation frame.
    await p.locator('canvas[data-tissue="bend"][data-target="' + site + '-goblet"]').waitFor();
    assert.equal(await target(), site + "-goblet");
    await cut.fill("37");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to folds");
    await p.getByLabel("Follow one portion").waitFor();
    await p.waitForTimeout(460);
    assert.equal(await camera(), start);
    assert.equal(await target(), site);
    assert.equal(await p.getByLabel("Follow one portion").inputValue(), "1000");
    await click("Show section");
    assert.equal(await p.getByLabel("Open the duodenum").inputValue(), "100");
    await p.goto(link);
    await ready();
    await heading("Goblet cells");
    await cut.waitFor();
    await p.waitForTimeout(430);
    assert.equal(await cut.inputValue(), "37");
    assert.equal(await target(), site + "-goblet");
    assert.equal(await camera(), near);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~antrum!cutaway~leaf-26947~open&angle=bend-tip&pose=.209,.2,.957,0,0,0&phase=1&still=1&cut=64",
    );
    await ready();
    const view = p.locator(".bodyScene canvas");
    const phase = p.getByLabel("Scrub contact"),
      what = p.getByLabel("Follow at the lining");
    const camera = async () => {
      await p.waitForTimeout(520);
      return view.getAttribute("data-camera");
    };
    const site = "leaf-26947";
    await p.locator('canvas[data-extent="bend-tip"]').waitFor();
    const start = await camera();
    await click("Follow uptake");
    await heading("Glucose at the lining");
    await phase.fill("31");
    await click("Travel with it");
    await p.locator('canvas[data-extent="gut-contact-track-bend"]').waitFor();
    const cell = await camera();
    assert.notEqual(cell, start);
    await what.selectOption("amino");
    await heading("Amino acid at the lining");
    assert.equal(await camera(), cell);
    await phase.fill("76");
    const inBlood = await camera();
    assert.notEqual(cell, inBlood);
    await what.selectOption("fat");
    await heading("Food fat at the lining");
    const inLymph = await camera();
    assert.notEqual(inLymph, inBlood);
    assert.equal(await phase.inputValue(), "76");
    await click("See lymph route");
    await heading("Lymph duct");
    await click("Back to uptake");
    await heading("Food fat at the lining");
    assert.equal(await phase.inputValue(), "76");
    assert.equal(await camera(), inLymph);
    await click("Back to selected villus");
    await heading("Selected villus");
    assert.equal(await p.getByLabel("Open selected villus").inputValue(), "64");
    assert.equal(await camera(), start);
    await click("Back to folds");
    assert.equal(await p.getByLabel("Follow one portion").inputValue(), "1000");
    await p.waitForTimeout(370);
    assert.equal(await view.getAttribute("data-target"), site);
    await p.goto(
      url +
        "?case=drink&dose=600&t=24&organ=gut&view=bend~bend!cutaway!leaf-26947!open~leaf-26947~water-1000000&angle=gut-contact-track-bend&phase=.31&still=1&pose=-.108,.121,.986,0,0,0",
    );
    await ready();
    await heading("Water at the lining");
    await phase.fill("51");
    assert.equal(await what.count(), 0);
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(shared);
    await ready();
    await heading("Water at the lining");
    assert.equal(await phase.inputValue(), "51");
    await click("Back to selected villus");
    await click("Back to folds");
    assert.equal(await p.getByLabel("Follow one portion").inputValue(), "1000");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "24");
    await p.waitForTimeout(390);
    assert.equal(await view.getAttribute("data-target"), site);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway~pit-1&phase=.3&still=1&angle=gastric-pits&pose=-.924,.296,.249,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const start = p.locator('canvas[data-extent="gastric-pits"][data-target=pit-5]');
    const bar = p.getByLabel("Scrub gastric secretion");
    const camera = async () => {
      await p.waitForTimeout(460);
      return cv.getAttribute("data-camera");
    };
    const which = p.getByLabel("Trace a gastric pit");
    const initial = await bar.inputValue();
    await which.selectOption("pit-5");
    await start.waitFor();
    await heading("Juice · Pit 5");
    assert.notEqual(await bar.inputValue(), initial);
    await bar.fill("42");
    const pose = await camera();
    await click("One gland");
    await heading("Gastric gland · Pit 5");
    const scope = p.getByRole("button", { name: "Return to Pit 5" });
    await scope.waitFor();
    const gland = await camera(),
      box = await scope.boundingBox();
    assert.equal(await bar.inputValue(), "42");
    assert.notEqual(gland, pose);
    await click("Parietal");
    await p.locator("canvas[data-target=parietal]").waitFor();
    assert.equal(await camera(), gland);
    assert.deepEqual(await scope.boundingBox(), box);
    await bar.fill("76");
    await click("Return to Pit 5");
    await start.waitFor();
    assert.equal(await camera(), pose);
    assert.equal(await bar.inputValue(), "76");
    await click("One gland");
    await scope.waitFor();
    await click("Link to this view");
    const saved = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(saved);
    await ready();
    await scope.waitFor();
    await heading("Gastric gland · Pit 5");
    assert.equal(await bar.inputValue(), "76");
    await click("Back inside");
    await start.waitFor();
    assert.equal(await bar.inputValue(), "76");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gland~antrum!cutaway!pit-1&angle=surface&phase=.12&still=1&pose=0,0,1,0,0,0&cut=0",
    );
    await ready();
    const bar = p.getByLabel("Open gastric gland");
    const phase = p.getByLabel("Scrub gastric secretion");
    const cv = p.locator("canvas[data-tissue=gland]");
    await cv.waitFor();
    assert.equal(await bar.inputValue(), "0");
    const pos = await cv.getAttribute("data-camera");
    const image = await cv.screenshot();
    await bar.fill("44");
    await p.waitForTimeout(260);
    assert.equal(await cv.getAttribute("data-camera"), pos);
    const partial = await cv.screenshot();
    assert.notDeepEqual(image, partial);
    await bar.fill("100");
    await p.waitForTimeout(220);
    assert.notDeepEqual(partial, await cv.screenshot());
    await bar.fill("27");
    await click("Over pit");
    await p.locator("canvas[data-extent=gland-mouth]").waitFor();
    await p.waitForTimeout(390);
    const upper = await cv.getAttribute("data-camera");
    assert.notEqual(pos, upper);
    await click("Chief");
    await p.locator("canvas[data-extent=gland-mouth][data-target=chief]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), upper);
    assert.equal(await phase.inputValue(), "12");
    await click("Acid cell");
    await p.locator("canvas[data-tissue=parietal]").waitFor();
    await click("Back to gland");
    await cv.waitFor();
    await p.waitForTimeout(490);
    assert.equal(await cv.getAttribute("data-camera"), upper);
    assert.equal(await bar.inputValue(), "27");
    assert.equal(await phase.inputValue(), "12");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("cut"), "27");
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=gland-mouth][data-target=chief]").waitFor();
    assert.equal(await bar.inputValue(), "27");
    assert.equal(await phase.inputValue(), "12");
    await click("Whole gland");
    await p.locator("canvas[data-extent=surface]").waitFor();
    await click("Back inside");
    await p.locator("canvas[data-extent=gastric-pits][data-target=pit-1]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=gland~antrum!cutaway!pit-1&angle=food-level&phase=.12&still=1&pose=-.082,.131,.988,0,0,0&cut=59&compare=acidity",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=food-level]"),
      sample = p.getByLabel("Inspect a protein sample");
    await cv.waitFor();
    await p.waitForTimeout(540);
    const pose = await cv.getAttribute("data-camera");
    const bounds = (await cv.boundingBox())!;
    const hit = { position: { x: 0.452 * bounds.width, y: bounds.height / 2 - 0.125 * bounds.width } };
    if (p.viewportSize()!.width < 711) await cv.tap(hit);
    else await cv.click(hit);
    await heading("Protein · Sample 5");
    assert.equal(await sample.inputValue(), "5");
    const ref = p.locator("[data-loupe=coil2] .glass"),
      actual = p.locator("[data-loupe=coil4] .glass");
    await actual.waitFor();
    assert.match(await ref.innerText(), /Split/);
    assert.match(await actual.innerText(), /Joined/);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await p.getByLabel("Experiment time").fill("0");
    await ready();
    await ref.filter({ hasText: "Joined" }).waitFor();
    await p.getByLabel("Experiment time").fill("48");
    await ready();
    await ref.filter({ hasText: "Split" }).waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await actual.click();
    await p.getByLabel("One pepsin cut").fill("64");
    await click("Back to gland");
    await actual.waitFor();
    await p.waitForTimeout(470);
    assert.equal(await sample.inputValue(), "5");
    assert.equal(await p.getByLabel("Scrub gastric secretion").inputValue(), "12");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await sample.selectOption("10");
    await actual.filter({ hasText: "Split" }).waitFor();
    await sample.selectOption("5");
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(shared);
    await ready();
    await actual.filter({ hasText: "Joined" }).waitFor();
    assert.equal(await sample.inputValue(), "5");
    await click("pH 2");
    await ready();
    await actual.waitFor({ state: "detached" });
    assert.match(await ref.innerText(), /Split/);
    await click("Whole gland");
    assert.equal(await p.getByLabel("Open gastric gland").inputValue(), "59");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=75&t=48&still=1&pose=0,.015,1,0,0,0&angle=surface");
    await ready();
    const wave = p.getByLabel(/Scrub stomach contraction|Scrub gastric secretion/);
    const height = p.getByLabel("Travel inside stomach");
    await click("Go inside · Inside stomach");
    await height.fill("73");
    await wave.fill("38");
    await p.waitForTimeout(460);
    const cv = p.locator(".bodyScene canvas");
    const origin = await cv.getAttribute("data-camera");
    await click("One gland");
    await heading("Gastric gland · Pit 1");
    await p.locator('[data-loupe="pit"][data-rect]').waitFor();
    assert.equal(await wave.inputValue(), "38");
    assert.equal(await p.getByRole("button", { name: "Food level", exact: true }).count(), 0);
    await click("pH 4");
    await ready();
    await click("Add protein & fat");
    await ready();
    await click("Food level");
    await p.getByLabel("Inspect a protein sample").selectOption("5");
    await p.locator("[data-loupe=coil4]").filter({ hasText: "Joined" }).waitFor();
    assert.equal(await wave.inputValue(), "38");
    await click("Whole gland");
    await click("See Pit 1");
    await p.locator("canvas[data-extent=gastric-pits][data-target=pit-1]").waitFor();
    assert.equal(await wave.inputValue(), "38");
    await click("Juice reaches the meal");
    await click("Back inside");
    await p.locator("canvas[data-extent=gastric-cavity]").waitFor();
    assert.equal(await wave.inputValue(), "76");
    assert.equal(await height.inputValue(), "73");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.waitForTimeout(410);
    assert.equal(await cv.getAttribute("data-camera"), origin);
    await click("One gland");
    await click("Back inside");
    await height.waitFor();
    assert.equal(await height.inputValue(), "73");
  }
  {
    // The magnified drawing is itself pickable. The body remains in
    // place, including while changing the tissue depth.
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=pancreas&scope=body&view=surface~tail&pose=0,.015,1,0,0,0&angle=surface&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-preview=pancreas][data-camera]");
    const wall = p.getByLabel("Open pancreas in place");
    const lens = p.locator("[data-loupe=section][data-rect]");
    const menu = p.getByLabel("Inspect open pancreas");
    await cv.waitFor();
    const eye = await cv.getAttribute("data-camera");
    await click("Open pancreas section");
    await lens.waitFor();
    const rect = (await lens.boundingBox())!;
    const x = rect.x + 0.7793 * rect.width,
      y = rect.y + 0.31865 * rect.height;
    if (p.viewportSize()!.width < 600) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Islet 12 · tail");
    await lens.locator("[data-crosshair]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await menu.inputValue(), "cluster-12");
    await wall.fill("82");
    await click("Enter pancreas");
    await p.locator("canvas[data-tissue=pancreas-cut][data-target=cluster-12]").waitFor();
    assert.equal(await p.getByLabel("Dissect the pancreas").inputValue(), "82");
    await p.getByLabel("Dissect the pancreas").fill("58");
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await wall.inputValue(), "82");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Open islet");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await menu.inputValue(), "cluster-12");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("cut"), "82");
    await p.goto(link);
    await ready();
    await lens.waitFor();
    assert.equal(await menu.inputValue(), "cluster-12");
    assert.equal(await wall.inputValue(), "82");
    await menu.selectOption("juice");
    await click("Follow ducts");
    await p.locator("canvas[data-tissue=biliary][data-target=juice]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await menu.inputValue(), "juice");
    await click("Show outer wall");
    await p.locator('canvas[data-part="surface~tail"]').waitFor();
    assert.equal(await p.getByLabel("Pancreas regions").inputValue(), "surface~tail");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=liver&scope=body&view=liver-cut~surface!lateral~FJ3126&pose=0,.015,1,0,0,0&angle=surface&still=1&cut=100",
    );
    await ready();
    const cv = p.locator("canvas[data-section=liver-cut]");
    const menu = p.getByLabel("Inspect open liver");
    const lens = p.locator("[data-loupe=section][data-rect]");
    const wall = p.getByLabel("Open liver in place");
    await lens.waitFor();
    const eye = await cv.getAttribute("data-camera");
    assert.equal(await menu.inputValue(), "FJ3126");
    await click("Clear");
    await p.locator('canvas[data-section=liver-cut][data-part=""]').waitFor();
    const r = (await lens.boundingBox())!;
    const x = r.x + 0.505 * r.width,
      y = r.y + 0.47 * r.height;
    if (p.viewportSize()!.width < 600) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Portal vein");
    assert.equal(await menu.inputValue(), "FJ2404");
    await lens.locator("[data-crosshair]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("One lobule");
    await p.locator("canvas[data-tissue=sinusoids][data-target=portal]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await menu.inputValue(), "FJ2404");
    await wall.fill("78");
    for (const [branch, title, slot] of [
      ["FJ3117", "Artery", "artery"],
      ["FJ3119", "Outflow", "central"],
      ["FJ3123", "Bile ducts", "bile"],
    ]) {
      await menu.selectOption(branch);
      await heading(title);
      await p.locator("canvas[data-part=" + branch + "]").waitFor();
      const duct = slot === "bile";
      if (duct)
        await p
          .locator(".readingScope")
          .filter({ hasText: "Gallbladder and intestine" })
          .first()
          .waitFor({ state: "attached" });
      await click(duct ? "Follow bile" : "One lobule");
      await p
        .locator("canvas[data-tissue=" + (duct ? "biliary" : "sinusoids") + "][data-target=" + slot + "]")
        .waitFor();
      await click("Back to body");
      await lens.waitFor();
      assert.equal(await menu.inputValue(), branch);
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.equal(await wall.inputValue(), "78");
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
    await click("Show outer wall");
    await p.locator('canvas[data-part="surface~lateral"]').waitFor();
    assert.equal(await p.getByLabel("Liver regions").inputValue(), "surface~lateral");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=kidneys&scope=body&view=surface~kidney-right&pose=0,.015,1,0,0,0&angle=surface&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-preview=kidneys][data-camera]");
    const lens = p.locator("[data-loupe=section][data-rect]");
    const wall = p.getByLabel("Open kidney reference");
    await cv.waitFor();
    const eye = await cv.getAttribute("data-camera");
    await click("Show kidney reference");
    await lens.waitFor();
    const right = p.getByLabel("Inspect right kidney"),
      left = p.getByLabel("Inspect left kidney");
    assert.equal(await right.locator("option[value^=pyramid-]").count(), 10);
    const r = (await lens.boundingBox())!;
    const x = r.x + 0.304 * r.width,
      y = r.y + 0.359 * r.height;
    if (p.viewportSize()!.width < 600) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Pyramid 3");
    assert.equal(await right.inputValue(), "pyramid-3");
    const rate = async (locator: ReturnType<typeof p.locator>) =>
      Number((await locator.innerText()).match(/[\d.]+/)![0]);
    const split = p.locator(".balance .shares button");
    const whole = await rate(p.locator(".balance .sum b"));
    const out = await rate(split.last()),
      back = await rate(split.first());
    assert.ok(out > 0 && back > out && Math.abs(back + out - whole) < 0.07);
    await split.first().click();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await wall.fill("79");
    await click("Follow urine");
    await p.locator("canvas[data-tissue=ureter]").waitFor();
    await click("Follow into bladder");
    await p.locator("canvas[data-tissue=reservoir][data-target=right-inlet]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await right.inputValue(), "pyramid-3");
    assert.equal(await wall.inputValue(), "79");
    await right.selectOption("swap");
    await left.waitFor();
    assert.equal(await left.inputValue(), "");
    assert.equal(await left.locator("option[value^=pyramid-]").count(), 11);
    await left.selectOption("pyramid-4");
    await heading("Pyramid 4");
    await click("Follow urine");
    await click("Follow into bladder");
    await p.locator("canvas[data-tissue=reservoir][data-target=left-inlet]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    await left.selectOption("cortex");
    await click("One nephron");
    await p.locator("canvas[data-tissue=nephron][data-target=filter]").waitFor();
    await click("Back to body");
    await lens.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), eye);
    await click("Show outer wall");
    await p.locator('canvas[data-part="surface~kidney-left"]').waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&scope=body&view=reservoir~surface&still=1&angle=surface&pose=0,.015,1,0,0,0&cut=100",
    );
    await ready();
    const menu = p.getByLabel("Inspect open bladder"),
      lens = p.locator("[data-loupe=section][data-rect]");
    const bar = p.getByLabel("Open illustrated bladder");
    const view = p.locator("canvas[data-section=reservoir]");
    const clock = p.getByLabel("Experiment time");
    const split = p.locator(".balance .shares b");
    async function volumes(stored: number, emptied: number) {
      await ready();
      await lens.waitFor();
      await split
        .first()
        .filter({ hasText: stored.toFixed(1) + " mL" })
        .waitFor();
      assert.equal(parseFloat(await split.last().innerText()), emptied);
      assert.ok(
        (await p.locator(".balance .sum b").innerText()).includes((stored + emptied).toFixed(1) + " mL"),
      );
    }
    await volumes(304.7, 0);
    const eye = await view.getAttribute("data-camera");
    const r = (await lens.boundingBox())!;
    const x = r.x + 0.5 * r.width,
      y = r.y + 0.48 * r.height;
    if (p.viewportSize()!.width < 600) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Urine");
    assert.equal(await menu.inputValue(), "urine");
    await menu.selectOption("");
    await bar.fill("87");
    await click("Outlet replay");
    await p.getByLabel("Emptying example").selectOption("weak");
    await p.getByLabel("One bladder emptying").fill("100");
    await click("Apply emptying");
    await volumes(115.8, 188.9);
    assert.equal(await view.getAttribute("data-camera"), eye);
    assert.equal(await bar.inputValue(), "87");
    await clock.fill("119");
    await ready();
    assert.equal(parseFloat(await split.last().innerText()), 0);
    await clock.fill("120");
    await volumes(115.8, 188.9);
    await click("Undo · 60:00");
    await volumes(304.7, 0);
    await click("Empty now");
    await volumes(0, 304.7);
    await clock.fill("200");
    await volumes(115.7, 304.7);
    await menu.selectOption("right-inlet");
    await click("See ureter");
    await p.locator("canvas[data-tissue=ureter]").waitFor();
    await click("Follow into bladder");
    await volumes(115.7, 304.7);
    assert.equal(await menu.inputValue(), "right-inlet");
    assert.equal(await clock.inputValue(), "200");
    await click("Undo · 60:00");
    await volumes(420.4, 0);
  }
  {
    const canvas = p.locator(".bodyScene canvas");
    const check = async (side: "left" | "right", kind = "inlet-view") => {
      const phase = side === "right" ? "0.2500" : "0.7500";
      await p
        .locator(
          'canvas[data-inlet="' +
            phase +
            '"]' +
            (kind === "inlet-view" ? '[data-extent="inlet-view"]' : '[data-section="reservoir"]'),
        )
        .waitFor();
      await p.waitForTimeout(420);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
      assert.equal(await canvas.getAttribute("data-inlet"), phase);
    };
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&view=reservoir&angle=inlet-view&pose=.084,.01,1,0,0,0&cut=100&still=1&phase=.25",
    );
    await ready();
    await check("right");
    const pose = await canvas.getAttribute("data-camera"),
      right = await canvas.screenshot();
    await click("Right inlet");
    await click("See right ureter");
    await p.locator("canvas[data-tissue=ureter]").waitFor();
    await click("Back to bladder");
    await check("right");
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&view=reservoir&angle=inlet-view&pose=.084,.01,1,0,0,0&cut=100&still=1&phase=.75",
    );
    await ready();
    await check("left");
    const left = await canvas.screenshot();
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.ok(!left.equals(right));
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("phase"), "0.75");
    await p.goto(link);
    await ready();
    await check("left");
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&scope=body&view=reservoir~surface&still=1&angle=surface&pose=0,.015,1,0,0,0&cut=100&phase=.25",
    );
    await ready();
    await check("right", "body");
    await p.getByLabel("Inspect open bladder").selectOption("right-inlet");
    await p.getByLabel("Open illustrated bladder").fill("67");
    await check("right", "body");
    await click("Link to this view");
    const here = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(here).searchParams.get("phase"), "0.25");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&view=reservoir&angle=reservoir&pose=.084,.01,1,0,0,0&cut=100&still=1&phase=.25",
    );
    await ready();
    await click("At inlets");
    const here = p.locator('canvas[data-extent="inlet-view"]'),
      bar = p.getByLabel("Compare inlet pulses"),
      clock = p.getByLabel("Experiment time");
    const hold = async (phase: string) => {
      await p.locator('canvas[data-extent="inlet-view"][data-inlet="' + phase + '"]').waitFor();
      await p.waitForTimeout(280);
      assert.equal(await clock.inputValue(), "120");
      assert.equal(await here.getAttribute("data-inlet"), phase);
    };
    await hold("0.2500");
    const before = await here.getAttribute("data-camera");
    const bounds = (await here.boundingBox())!;
    const panel = (await p.getByRole("group", { name: "Compare bladder inlets" }).boundingBox())!;
    assert.ok(
      panel.y + panel.height < bounds.y + bounds.height * 0.3 &&
        panel.x >= 0 &&
        panel.x + panel.width <= p.viewportSize()!.width,
    );
    await click("Left jet");
    await hold("0.7500");
    assert.equal(await bar.inputValue(), "75");
    await click("Left inlet");
    await bar.fill("25");
    await hold("0.2500");
    await heading("Left inlet");
    await click("Right jet");
    await heading("Right inlet");
    await click("Play inflow");
    await p.waitForFunction(
      () => Number(document.querySelector("canvas[data-inlet]")?.getAttribute("data-inlet")) > 0.27,
    );
    await click("Pause inflow");
    await bar.fill("53");
    await hold("0.5300");
    const cut = p.getByLabel("Open bladder wall");
    await cut.fill("12");
    await click("Open wall to see inflow");
    assert.equal(await cut.inputValue(), "100");
    await click("Left jet");
    await hold("0.7500");
    await heading("Left inlet");
    assert.equal(await here.getAttribute("data-camera"), before);
    await clock.fill("0");
    await ready();
    await p.getByText("This view shows jets above 6 mL").waitFor();
    assert.equal(await bar.count(), 0);
    await clock.fill("120");
    await ready();
    await hold("0.7500");
    await bar.waitFor();
    await click("Full organ");
    await p.getByRole("button", { name: "At inlets" }).waitFor();
    assert.equal(await bar.count(), 0);
  }
  {
    const cards = p.getByRole("group", { name: "Look inside", exact: true });
    const distinct = async () => {
      await p.waitForFunction(
        () => {
          const pictures = [...document.querySelectorAll<HTMLImageElement>(".entryViews img")];
          return pictures.length === 2 && pictures.every((x) => x.complete && x.naturalWidth >= 320);
        },
        null,
        { timeout: 45000 },
      );
      const images = await cards
        .locator("img")
        .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).currentSrc));
      assert.equal(new Set(images).size, 2);
    };
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48");
    await ready();
    await distinct();
    await click("Go inside · Sugar uptake");
    await p.locator('canvas[data-tissue="tunnel"]').waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "48");
    await p.goto(url + "?case=drink&dose=600&t=120");
    await ready();
    await distinct();
    await click("Go inside · Kidney tubule");
    await p.locator('canvas[data-tissue="nephron"]').waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "120");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=48&pose=0,.015,1,0,0,0&still=1");
    await ready();
    const scene = p.locator('.bodyScene[data-state="ready"]');
    const canvas = scene.locator("canvas[data-camera]");
    await canvas.waitFor({ timeout: 50000 });
    await p.waitForTimeout(350);
    const eye = await canvas.getAttribute("data-camera");
    await scene.getByRole("button", { name: "Stomach", exact: true }).first().click();
    await p.locator("canvas[data-preview=stomach]").waitFor();
    await p.waitForTimeout(380);
    assert.equal(await canvas.getAttribute("data-camera"), eye);
    await click("Clear");
    await p.locator('canvas[data-preview=""]').waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), eye);
    await click("Go inside · Inside stomach");
    await p.locator("canvas[data-extent=gastric-cavity]").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "48");
    await click("Previous view");
    await p.locator('canvas[data-preview=""][data-tissue=""]').waitFor();
    await p.waitForTimeout(400);
    assert.equal(await canvas.getAttribute("data-camera"), eye);
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=830&still=1&compare=sensitivity",
    );
    await ready();
    const rail = p.getByLabel("Follow insulin through blood");
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await p.locator('canvas[data-signal-at="0.83"]').waitFor();
    const pose = await cv.getAttribute("data-camera");
    for (const [at, label, kind, target] of [
      [830, "Glucose uptake", "uptake", ""],
      [947, "Muscle storage", "reserve", ""],
      [30, "Islet release", "islet", ""],
      [112, "Liver inflow", "sinusoids", "portal"],
      [238, "Liver uptake", "insulin-capture", ""],
      [345, "Right ventricle", "chambers", "rv"],
      [438, "Lung arteries", "lung-loop", "trunk"],
      [530, "Left atrium", "lung-loop", "la"],
      [720, "Left ventricle", "chambers", "lv"],
      [864, "Enter glucose uptake", "uptake", ""],
      [226, "Enter liver uptake", "insulin-capture", ""],
    ] as const) {
      await rail.fill(String(at));
      const stop = p.locator('canvas[data-signal-at="' + at / 1000 + '"]');
      await stop.waitFor();
      await click(label);
      await p
        .locator('canvas[data-tissue="' + kind + '"]' + (target ? '[data-target="' + target + '"]' : ""))
        .waitFor();
      await click("Back to insulin route");
      await stop.waitFor();
      assert.equal(await rail.inputValue(), String(at));
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
      assert.equal(new URL(p.url()).searchParams.get("compare"), "sensitivity");
    }
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=867&still=1&compare=sensitivity",
    );
    await ready();
    const rail = p.getByLabel("Follow insulin through blood");
    const at = async (n: number) => {
      await rail.fill(String(n));
      await p.locator('canvas[data-signal-at="' + n / 1000 + '"]').waitFor();
    };
    for (const [n, end, key, entry, slider, phase] of [
      [825, 873, "muscle", "Glucose uptake", "Scrub transporter delivery", 60],
      [215, 267, "liver", "Liver uptake", "Scrub insulin capture", 66],
    ] as const) {
      await at(n);
      const glass = p.locator('[data-loupe="' + key + '"] .glass');
      const first = await glass.screenshot();
      await at(end);
      assert.ok(!first.equals(await glass.screenshot()), key + " close-up changed shape");
      if (key === "muscle")
        assert.match(await p.locator("[data-loupe=muscle]").innerText(), /2\.35× response\s*↓ 19% vs usual/);
      const expectPhase = () =>
        p.waitForFunction(
          ([label, value]) =>
            (document.querySelector('[aria-label="' + label + '"]') as HTMLInputElement)?.value === value,
          [slider, String(phase)],
        );
      await click(entry);
      const local = p.getByLabel(slider);
      await expectPhase();
      await local.fill("33");
      assert.equal(await local.inputValue(), "33");
      await click("Back to insulin route");
      await p.locator('canvas[data-signal-at="' + end / 1000 + '"]').waitFor();
      await click(entry);
      await expectPhase();
      await click("Back to insulin route");
    }
    await at(943);
    assert.match(await p.locator("[data-loupe=muscle]").innerText(), /2\.87 g stored/);
    await at(38);
    await click("Islet release");
    await p.locator("canvas[data-tissue=islet]").waitFor();
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("phase"), "0.5");
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=901&still=1&compare=sensitivity",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const rail = p.getByLabel("Follow insulin through blood");
    const step = p.locator('canvas[data-signal-at="0.901"][data-highlight=action]');
    await step.waitFor();
    const pose = await cv.getAttribute("data-camera");
    const verify = async (half: boolean) => {
      await ready();
      await step.waitFor();
      const choice = p.getByRole("group", { name: "Insulin sensitivity", exact: true });
      await choice
        .getByRole("button", { name: half ? "Half sensitivity" : "Usual", exact: true, pressed: true })
        .waitFor();
      assert.equal(await rail.inputValue(), "901");
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
      assert.equal(await p.locator(".signalHeadline b").innerText(), half ? "2.35×" : "2.90×");
    };
    await verify(true);
    const glass = p.locator('[data-loupe="muscle"] .glass');
    const half = await glass.screenshot();
    await click("Usual");
    await verify(false);
    assert.ok(!half.equals(await glass.screenshot()), "transporters change with sensitivity");
    await click("Compare both");
    await p.locator("canvas[data-paired=true]").waitFor();
    await click("New stores");
    await click("Back to route");
    await verify(false);
    await click("Compare both");
    await p.locator("canvas[data-paired=true]").waitFor();
    await click("Half sensitivity");
    await verify(true);
    await rail.fill("347");
    await p.locator('canvas[data-signal-at="0.347"][data-beat]').waitFor();
    await click("Compare both");
    await p.locator("canvas[data-paired=true]").waitFor();
    await click("Usual");
    await p.locator('canvas[data-signal-at="0.347"][data-beat]').waitFor();
    await click("Resume insulin route");
    await click("Half sensitivity");
    await p.getByRole("button", { name: "Resume insulin route" }).waitFor();
    const held = await rail.inputValue();
    await p.waitForTimeout(330);
    assert.equal(await rail.inputValue(), held);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&pair=1&compare=sensitivity&trace=action&phase=.88&still=1&pose=0,.015,1,0,0,0&angle=insulin",
    );
    await ready();
    const bars = p.getByLabel("Scrub both muscle membranes");
    const check = async (n: number) => {
      await p.waitForFunction(
        (value) =>
          (document.querySelector('input[aria-label="Scrub both muscle membranes"]') as HTMLInputElement)
            ?.value === String(value),
        n,
      );
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    };
    await check(88);
    await click("See stores");
    await p.locator('canvas[data-highlight="mealMuscle"]').waitFor();
    assert.equal(await p.locator('[data-tissue-slot="reserve"]').count(), 2);
    await click("See carriers");
    await check(88);
    const panel = p.locator('[data-tissue-slot="uptake"]');
    assert.equal(await panel.count(), 2);
    const first = await panel.first().screenshot(),
      second = await panel.last().screenshot();
    await bars.fill("55");
    await p
      .locator('input[aria-label="Scrub both muscle membranes"][aria-valuetext="Membranes join"]')
      .waitFor();
    assert.ok(!first.equals(await panel.first().screenshot()));
    assert.ok(!second.equals(await panel.last().screenshot()));
    for (const label of ["usual", "half sensitivity"]) {
      await click("Enter " + label + " muscle uptake");
      await p.locator("canvas[data-tissue=uptake]").waitFor();
      assert.equal(await p.getByLabel("Scrub transporter delivery").inputValue(), "55");
      await click("Whole body");
      await check(55);
    }
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("phase"), "0.55");
    await p.goto(href);
    await check(55);
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=901&still=1&compare=sensitivity",
    );
    await ready();
    await click("Compare both");
    await check(89);
    await bars.fill("27");
    await click("Back to route");
    await p.locator('canvas[data-signal-at="0.901"]').waitFor();
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=68&phase=.36&still=1",
    );
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=cutaway]");
    await cv.waitFor();
    await ready();
    const cut = p.getByLabel("Open stomach wall");
    assert.equal(await cut.inputValue(), "68");
    const link = new URL(p.url()).searchParams;
    assert.equal(link.get("still"), "1");
    assert.equal(link.has("pose"), false);
    assert.equal(link.get("phase"), "0.36");
    const frame = await cv.screenshot();
    await p.waitForTimeout(380);
    assert.ok(frame.equals(await cv.screenshot()), "a short paused link holds the gastric surface");
    await click("Resume motion");
    await p.waitForTimeout(510);
    assert.ok(!frame.equals(await cv.screenshot()), "the same surface moves on resume");
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=901&still=1&compare=sensitivity",
    );
    await p.locator('canvas[data-signal-at="0.901"]').waitFor();
    await p.reload();
    await ready();
    await p.locator('canvas[data-signal-at="0.901"]').waitFor();
    assert.equal(await p.getByLabel("Follow insulin through blood").inputValue(), "901");
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=heart&view=aorta~chambers&beat=.74&still=1&angle=coronary-root",
    );
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-extent=coronary-root]");
    await cv.waitFor();
    await ready();
    const beat = p.getByLabel("Scrub one heartbeat");
    assert.equal(await beat.inputValue(), "740");
    const flow = p.locator(".flowRates b").first();
    await p.waitForFunction(() => document.querySelector(".flowRates b")?.textContent === "0");
    await p.waitForTimeout(450);
    const pose = await cv.getAttribute("data-camera");
    assert.equal(await flow.innerText(), "0");
    const closed = await cv.screenshot();
    await beat.fill("240");
    await p.waitForTimeout(380);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.ok(Number(await flow.innerText()) > 0);
    assert.ok(!closed.equals(await cv.screenshot()), "the coronary view changes when the ventricle ejects");
    await beat.fill("740");
    await p.waitForTimeout(380);
    assert.ok(closed.equals(await cv.screenshot()), "closing the valve restores the same view");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=alveoli~bronchiole!activity%2521FJ2458!sacs~pocket-17&narrow=40&cut=100&phase=.45&still=1&angle=at-rim-side-17&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-extent=at-rim-side-17]");
    await cv.waitFor();
    const slider = p.getByLabel("Duct breath phase"),
      narrow = p.getByLabel("Airway diameter loss");
    const seek = async (n: string) => {
      await slider.fill(n);
      await p.locator('.airwayFlow[data-phase="' + Number(n) / 100 + '"]').waitFor();
      await p.waitForTimeout(250);
      return cv.screenshot();
    };
    const past = await seek("15");
    const pos = await cv.getAttribute("data-camera");
    const future = await seek("61");
    assert.ok(!past.equals(future), "the pocket responds to the breath slider");
    assert.ok(past.equals(await seek("15")), "a held breath restores the same capillary bed");
    assert.equal(await cv.getAttribute("data-camera"), pos);
    assert.equal(await narrow.inputValue(), "40");
    const frame = await seek("45");
    await click("Air sac ›");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    assert.equal(await p.getByLabel("Air sac breath phase").inputValue(), "45");
    await click("Back to duct");
    await cv.waitFor();
    await p.waitForTimeout(650);
    assert.equal(await slider.inputValue(), "45");
    assert.ok(frame.equals(await cv.screenshot()), "air pocket, turn and moving blood survive the trip");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=alveoli~bronchiole!activity%2521FJ2458!sacs~pocket-17&narrow=40&cut=100&phase=.45&still=1&angle=at-rim-side-17&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-extent=at-rim-side-17]");
    const pose = () => cv.getAttribute("data-camera");
    const sample = p.locator(".cellLoad");
    const reading = () => sample.getAttribute("data-content");
    const duct = p.getByLabel("Duct breath phase");
    await cv.waitFor();
    await p.waitForTimeout(540);
    const before = await pose();
    await cv.click();
    await heading("Cell 2 · pocket 17");
    await sample.locator("output").waitFor();
    const oxygen = await reading(),
      transit = await sample.getAttribute("data-transit");
    assert.ok(Number(oxygen) > 0);
    assert.equal(await pose(), before);
    assert.equal(await p.getByLabel("Inspect air pocket").inputValue(), "pocket-17");
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(shared);
    await cv.waitFor();
    await ready();
    await heading("Cell 2 · pocket 17");
    await p.waitForTimeout(450);
    assert.equal(await reading(), oxygen);
    await click("Enlarge");
    await heading("Red cell 2");
    assert.equal(await p.getByLabel("Inspect red cell").inputValue(), "red-2");
    assert.equal(await sample.getAttribute("data-transit"), transit);
    assert.equal(await reading(), oxygen);
    await click("Back to duct");
    await cv.waitFor();
    await p.waitForTimeout(430);
    assert.equal(await reading(), oxygen);
    assert.equal(await pose(), before);
    await duct.fill("69");
    await p.waitForFunction(
      (value) => Number(document.querySelector(".cellLoad")?.getAttribute("data-content")) > value,
      Number(oxygen),
    );
    await click("Blood");
    await heading("Air pocket 17");
    assert.equal(await pose(), before);
    await click("Blood");
    await heading("Cell 10 · pocket 17");
    await click("Back out");
    await heading("Air pocket 17");
    await p.locator('canvas[data-extent="air-pockets"]').waitFor();
    assert.equal(await sample.count(), 0);
  }
  {
    const trail = p.getByRole("navigation", { name: "Following a path" }),
      clock = p.getByLabel("Experiment time");
    const at = async (tissue: string, name: string) => {
      await p.locator('canvas[data-tissue="' + tissue + '"]').waitFor();
      await trail.getByText(name, { exact: true }).first().waitFor();
      assert.equal(await clock.inputValue(), "48");
    };
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed");
    await ready();
    await click("Follow this meal");
    await at("cutaway", "Mix the meal");
    assert.match(await trail.innerText(), /Carbs/);
    await click("Next stop");
    await at("antrum", "Watch the outlet");
    await click("Next stop");
    await at("bend", "Round the bend");
    await click("Next stop");
    await at("tunnel", "Enter the intestine");
    await click("Next stop");
    await p.locator("canvas[data-tissue=tunnel][data-target=uptake]").waitFor();
    await heading("Glucose at the lining");
    await click("Previous stop");
    await at("tunnel", "Enter the intestine");
    await click("Leave path");
    assert.equal(await trail.count(), 0);
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed");
    await ready();
    await click("Protein");
    await click("Follow the protein");
    await at("cutaway", "Mix the meal");
    await click("Next stop");
    await at("gland", "Release acid and enzyme");
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed");
    await ready();
    await click("Fat");
    await click("Follow the fat");
    await at("cutaway", "Mix the meal");
    await click("Next stop");
    await at("bend", "Meet the ducts");
    await p.goto(url + "?case=meal&dose=75&t=48");
    await ready();
    await click("Go inside · Inside stomach");
    await p.locator("canvas[data-extent=gastric-cavity]").waitFor();
    assert.equal(await trail.count(), 0, "the direct interior still allows free exploration");
  }
  {
    const trail = p.getByRole("navigation", { name: "Following a path" });
    const at = async (label: string, title: string, trace: string) => {
      await heading(title);
      await trail.waitFor();
      await p.waitForFunction(
        ([label, trace]) => {
          const query = new URL(location.href).searchParams;
          return (
            query.get("path") === label + ".drainage" &&
            query.get("trace") === trace &&
            query.get("scope") === "body"
          );
        },
        [label, trace],
      );
      assert.ok((await trail.innerText()).includes(label));
      assert.ok(!(await trail.innerText()).includes("Resume here"));
    };
    await p.goto(url + "?case=meal&dose=75&t=48&food=mixed&organ=gut&view=villus~passage&path=Carbs.7");
    await ready();
    await click("Next stop");
    await at("Carbs", "Portal vein", "taggedPortal");
    await click("Fat");
    await at("Fat", "Lymph duct", "lymphFat");
    await click("Follow the duct");
    await p.locator("canvas[data-tissue=lymph]").waitFor();
    assert.match(await trail.innerText(), /Return to veins/);
    await click("Back to route");
    await at("Fat", "Lymph duct", "lymphFat");
    await click("Protein");
    await at("Protein", "Portal vein", "proteinPortal");
    await click("Open liver branches");
    await p.locator("canvas[data-tissue=liver-cut]").waitFor();
    assert.match(await trail.innerText(), /Enter the liver/);
    await click("Back to route");
    await at("Protein", "Portal vein", "proteinPortal");
    await click("Ileum");
    await heading("Ileum");
    await click("Next stop");
    await p.locator("canvas[data-tissue=liver-cut]").waitFor();
    await click("Previous stop");
    await at("Protein", "Ileum", "proteinPortal");
    await click("Previous stop");
    await p.locator("canvas[data-tissue=villus]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(
      url +
        "?case=drink&dose=600&t=24&organ=vessels&scope=body&trace=waterUptake&view=absorption-route&path=Water.drainage",
    );
    await ready();
    await at("Water", "Gut veins", "waterUptake");
    await click("Next stop");
    await p.locator("canvas[data-tissue=nephron]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "24");
    await click("Previous stop");
    await at("Water", "Gut veins", "waterUptake");
    await click("Previous stop");
    await p.locator("canvas[data-tissue=villus]").waitFor();
  }
  {
    const approach = p.getByLabel("Approach the stomach outlet"),
      ride = p.getByLabel("Follow one portion"),
      wave = p.getByLabel("Scrub stomach contraction"),
      clock = p.getByLabel("Experiment time");
    const bend = async () => p.locator("canvas[data-extent=in-bend]").waitFor();
    const level = async (label: string, n: number) =>
      p.waitForFunction(
        ([label, n]) =>
          document.querySelector<HTMLInputElement>('input[aria-label="' + label + '"]')?.value === n,
        [label, String(n)],
      );
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&phase=.68&still=1&angle=surface&pose=0,0,1,0,0,0&path=Carbs.3",
    );
    await ready();
    await wave.waitFor();
    await click("Next stop");
    await level("Approach the stomach outlet", 78);
    assert.equal(await wave.inputValue(), "68");
    await approach.fill("61");
    await click("Next stop");
    await bend();
    assert.match((await ride.getAttribute("aria-valuetext"))!, /open pylorus/);
    await click("Reach the duct opening");
    await p.locator('input[aria-label="Follow one portion"][aria-valuetext*="duct"]').waitFor();
    const atDuct = await ride.inputValue();
    assert.match((await ride.getAttribute("aria-valuetext"))!, /duct/i);
    await click("Previous stop");
    await level("Approach the stomach outlet", 61);
    await click("Next stop");
    await bend();
    await level("Follow one portion", Number(atDuct));
    await click("Reach the downstream folds");
    await level("Follow one portion", 1000);
    await click("Next stop");
    await p.locator("canvas[data-tissue=tunnel]").waitFor();
    assert.equal(await clock.inputValue(), "48");
    await p.goto(url + "?case=drink&dose=600&t=24&organ=stomach&view=cutaway&path=Water.2&still=1");
    await ready();
    await wave.waitFor();
    await click("Next stop");
    await bend();
    await ride.waitFor();
    assert.equal(await clock.inputValue(), "24");
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=0&organ=stomach&view=antrum~cutaway&path=Carbs.4&still=1",
    );
    await ready();
    await approach.waitFor();
    await click("Next stop");
    await p.locator("canvas[data-tissue=bend][data-extent=duodenum]").waitFor();
    assert.equal(await ride.count(), 0);
    assert.equal(await clock.inputValue(), "0");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&trace=fatUptake&view=cutaway&path=Fat.1&still=1",
    );
    await ready();
    await click("Next stop");
    const at = p.locator("canvas[data-extent=papilla][data-camera]");
    await at.waitFor();
    await heading("Papilla");
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    // Allow the switch from stomach to the intestine to settle on narrow screens.
    await p.waitForTimeout(1050);
    const shot = await at.getAttribute("data-camera");
    await click("Bile duct");
    await heading("Bile duct");
    await p.locator("canvas[data-target=bile]").waitFor();
    assert.equal(await at.getAttribute("data-camera"), shot);
    await click("Pancreas");
    await heading("Pancreas");
    await p.locator("canvas[data-target=pancreas]").waitFor();
    await p.waitForTimeout(460);
    assert.equal(await at.getAttribute("data-camera"), shot);
    await click("Next stop");
    await p.locator("canvas[data-tissue=biliary]").waitFor();
    await click("Previous stop");
    await at.waitFor();
    assert.equal(await at.getAttribute("data-target"), "pancreas");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    const view = p.locator("canvas[data-extent=papilla][data-target=papilla]"),
      oil = p.getByLabel("Scrub fat digestion"),
      clock = p.getByLabel("Experiment time");
    const status = async (path: string) =>
      p.waitForFunction((path) => new URL(location.href).searchParams.get("path") === path, path);
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&trace=fatUptake&view=bend~cutaway~papilla&path=Fat.2&still=1&angle=papilla&phase=.55&pose=-.304,-.056,.951,0,0,0&cut=100",
    );
    await ready();
    await view.waitFor();
    await click("Split fat");
    await oil.waitFor();
    await status("Fat.6");
    await oil.fill("72");
    await click("Half lipase");
    await ready();
    await click("Back to opening");
    await view.waitFor();
    await status("Fat.2");
    await click("Split fat");
    await oil.waitFor();
    await status("Fat.6");
    assert.equal(await oil.inputValue(), "72");
    await p.locator("button.launch:visible").filter({ hasText: "Fat uptake" }).first().click();
    await p.locator("canvas[data-extent=gut-contact]").waitFor();
    await status("Fat.contact");
    await click("Previous stop");
    await oil.waitFor();
    await status("Fat.6");
    assert.equal(new URL(p.url()).searchParams.get("organ"), "gut");
    assert.equal(new URL(p.url()).searchParams.get("compare"), "lipase");
    await click("Back to opening");
    await view.waitFor();
    assert.equal(await clock.inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=mixing~biliary&trace=fatUptake&path=Fat.6&still=1&phase=.78&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      pair = p.locator("canvas[data-extent=paired-drops]"),
      bar = p.getByLabel("Scrub fat digestion");
    const at = async (v: number) =>
      p.waitForFunction(
        (n) =>
          document.querySelector<HTMLInputElement>('input[aria-label="Scrub fat digestion"]')?.value === n,
        String(v),
      );
    await bar.fill("20");
    await click("Compare both");
    await ready();
    await pair.waitFor();
    const labels = p.locator(".dropLabels[data-bounds] span b");
    await labels.first().waitFor();
    const amounts = await labels.allInnerTexts();
    assert.equal(amounts.length, 2);
    assert.ok(parseFloat(amounts[0]) > parseFloat(amounts[1]));
    await p.waitForTimeout(740);
    const pose = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    for (const [x, target] of [
      [0.25, "oil"],
      [0.75, ""],
    ] as const) {
      await cv.click({ position: { x: x * box.width, y: 0.585 * box.height } });
      await p.locator('canvas[data-extent=paired-drops][data-target="' + target + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), pose);
    }
    await click("See split");
    await at(76);
    assert.deepEqual(await labels.allInnerTexts(), amounts);
    await click("Products");
    await p.locator("canvas[data-target=products]").waitFor();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await pair.waitFor();
    await at(76);
    assert.equal(await pair.getAttribute("data-target"), "products");
    await click("Half lipase");
    await p.locator("canvas[data-extent=surface]").waitFor();
    await click("Usual");
    await ready();
    assert.equal(await labels.count(), 0);
    await click("Compare both");
    await ready();
    await pair.waitFor();
    await click("Next stop");
    await p.locator("canvas[data-extent=gut-contact]").waitFor();
    await click("Previous stop");
    await pair.waitFor();
    await at(76);
    assert.deepEqual(await labels.allInnerTexts(), amounts);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=mixing~biliary~~pair&trace=fatUptake&path=Fat.6&still=1&phase=.78&angle=paired-drops&pose=0,0,1,0,0,0&compare=lipase",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Scrub fat digestion"),
      replay = p.getByLabel("Two lipase cuts");
    const side = p.locator("canvas[data-extent=paired-drops]");
    await side.waitFor();
    await p.locator(".dropLabels[data-bounds]").waitFor();
    const controls = await p.locator(".depthTop").boundingBox(),
      labels = await p.locator(".dropLabels").boundingBox();
    assert.ok(labels && controls && labels.y >= controls.y + controls.height - 2);
    await bar.fill("62");
    await click("Lipase");
    await click("Open lipase");
    await p.locator("canvas[data-extent=lipase-fold]").waitFor();
    await replay.fill("48");
    await click("At the pocket");
    await p.locator("canvas[data-extent=lipase-pocket]").waitFor();
    await p.waitForTimeout(650);
    const pose = await cv.getAttribute("data-camera");
    await click("Outer chains");
    await p.locator("canvas[data-target=outer]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to drop");
    await side.waitFor();
    assert.equal(await side.getAttribute("data-target"), "lipase");
    assert.equal(await bar.inputValue(), "62");
    await click("Open lipase");
    await replay.fill("92");
    await p.locator("canvas[data-extent=lipase-pocket]").waitFor();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=lipase-pocket]").waitFor();
    assert.equal(await replay.inputValue(), "92");
    await click("Back to drop");
    await side.waitFor();
    assert.equal(await side.getAttribute("data-target"), "lipase");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=mixing~biliary~~pair&trace=fatUptake&path=Fat.6&still=1&phase=.78&angle=paired-drops&pose=0,0,1,0,0,0&compare=lipase",
    );
    await ready();
    await click("Open lipase");
    await p.getByLabel("Two lipase cuts").fill("92");
    await click("Travel with fat");
    await ready();
    const phase = p.getByLabel("Scrub contact");
    const canvas = p.locator("canvas[data-extent=gut-contact-track]");
    await canvas.waitFor();
    assert.ok(Number(await phase.inputValue()) <= 8);
    await p.locator(".currentStep").filter({ hasText: "Mixed micelle" }).waitFor();
    await phase.fill("19");
    await p.locator(".currentStep").filter({ hasText: "Leave the carrier" }).waitFor();
    await phase.fill("40");
    await p.locator(".currentStep").filter({ hasText: "Pack inside a cell" }).waitFor();
    await phase.fill("76");
    await p.locator(".currentStep").filter({ hasText: "Into lymph" }).waitFor();
    assert.equal(new URL(p.url()).searchParams.get("path"), "Fat.contact");
    assert.equal(new URL(p.url()).searchParams.get("compare"), "lipase");
    await click("Previous stop");
    await p.locator("canvas[data-extent=paired-drops]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=bend~bend!antrum%2521cutaway!leaf-26947!open~leaf-26947~fat-1000000&angle=gut-contact-track-bend&pose=-.108,.121,.986,0,0,0&phase=.19&still=1&cut=100",
    );
    await ready();
    await p.locator(".currentStep").filter({ hasText: "Leave the carrier" }).waitFor();
    await phase.fill("81");
    await p.locator(".currentStep").filter({ hasText: "Into lymph" }).waitFor();
    await click("Back to selected villus");
    await p.locator("canvas[data-extent=bend-tip][data-target=leaf-26947]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel!passage~uptake~fat&trace=fatUptake&path=Fat.contact&still=1&phase=.075&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&compare=lipase",
    );
    await ready();
    await click("See lymph route");
    await heading("Lymph duct");
    const overview = p.locator("canvas[data-extent=duct-route]"),
      cv = p.locator(".bodyScene canvas");
    await overview.waitFor();
    await p.waitForTimeout(550);
    const pos = await cv.getAttribute("data-camera");
    await click("Jejunum");
    await p.locator("canvas[data-territory=jejunum]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pos);
    await click("All branches");
    await click("Follow the duct");
    await click("Junction view");
    await p.locator("canvas[data-extent=junction]").waitFor();
    await p.waitForTimeout(530);
    const junction = await cv.getAttribute("data-camera");
    await click("Junction");
    await p.locator("canvas[data-target=angle]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), junction);
    await click("Back to route");
    await overview.waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pos);
    await click("Digestion");
    await p.waitForTimeout(600);
    assert.notEqual(await cv.getAttribute("data-camera"), pos);
    await click("Fit duct");
    await overview.waitFor();
    await click("Link to this view");
    const shared = await p.locator(".viewUrl input").inputValue();
    await p.goto(shared);
    await ready();
    await overview.waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url + "?case=meal&dose=75&food=mixed&t=120&trace=lymphOutflow&organ=gut&view=lymph~fat-body&path=Fat.8",
    );
    await ready();
    await click("Junction view");
    await click("Junction");
    await click("Open junction");
    const cv = p.locator(".bodyScene canvas"),
      wall = p.getByLabel("Open junction wall"),
      bar = p.getByLabel("One lymph pulse");
    await p.locator("canvas[data-extent=lymph-wall]").waitFor();
    await bar.fill("6");
    await wall.fill("0");
    await p.waitForTimeout(380);
    const whole = await cv.screenshot();
    await wall.fill("98");
    await p.waitForTimeout(350);
    assert.ok(!whole.equals(await cv.screenshot()));
    await click("At the valve");
    await p.locator("canvas[data-extent=lymph-mouth]").waitFor();
    await p.waitForTimeout(420);
    const pose = await cv.getAttribute("data-camera");
    await click("Left flap");
    await p.locator("canvas[data-target=near]").waitFor();
    await bar.fill("47");
    await click("Right flap");
    await p.locator("canvas[data-target=far]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Package");
    await p.locator("canvas[data-target=fat]").waitFor();
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-extent=lymph-mouth][data-target=fat]").waitFor();
    assert.equal(await bar.inputValue(), "47");
    assert.equal(await wall.inputValue(), "98");
    await click("Back to duct");
    await p.locator("canvas[data-tissue=lymph][data-target=angle]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Open junction");
    await bar.fill("83");
    await click("See fat storage");
    await p.locator("canvas[data-tissue=adipose]").waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&still=1");
    await ready();
    const expand = p.getByRole("button", { name: "Show all organ labels" });
    await expand.waitFor();
    const canvas = p.locator(".bodyScene canvas");
    const camera = await canvas.getAttribute("data-camera");
    const visible = () =>
      p
        .locator(".bodyScene .tag:visible")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")).sort());
    assert.deepEqual(await visible(), ["Heart", "Lungs", "Muscles"]);
    const leg = p.locator(".bodyScene .tag[aria-label=Muscles]");
    const muscle = leg.locator(".pumpRate");
    const split = (a: number, b: number) =>
      p.locator(".pumpSplit").evaluateAll(
        (bars, s) => {
          return (
            bars.length === 2 &&
            bars.every((bar, i) => {
              const width = parseFloat(bar.querySelector("i")!.style.width);
              return Math.round(width) === s[i] && bar.querySelector("b")?.textContent === s[i] + "%";
            })
          );
        },
        [a, b],
      );
    assert.equal(await muscle.innerText(), "62% of output");
    assert.equal(await p.locator(".tag[aria-label=Heart] .pumpRate").innerText(), "12.46 L/min");
    assert.ok(await split(62, 19));
    await p.locator("canvas[data-stride]").waitFor();
    await click("Rest before exercise");
    await p.locator("canvas[data-camera]:not([data-stride])").waitFor();
    assert.equal(await muscle.innerText(), "19% of output");
    assert.ok(await split(19, 19));
    assert.equal(await canvas.getAttribute("data-camera"), camera);
    await click("Exercise at 8:00");
    await p.locator("canvas[data-stride]").waitFor();
    assert.ok(await split(62, 19));
    if (p.viewportSize()!.width >= 1120) {
      await click("Try lighter effort");
      await ready();
      await p.locator(".pumpSplit b").first().filter({ hasText: "49%" }).waitFor();
      assert.ok(await split(49, 62));
      await click("Undo · back to 60 %");
      await ready();
      await p.locator(".pumpSplit b").first().filter({ hasText: "62%" }).waitFor();
      assert.ok(await split(62, 19));
    }
    await expand.click();
    assert.equal((await visible()).length, 10);
    await p.waitForTimeout(260);
    const clashes = await p.locator(".bodyScene .tag:visible,.labelChoice:visible").evaluateAll((els) =>
      els.flatMap((a, i) => {
        const r = a.getBoundingClientRect();
        const name = a.getAttribute("aria-label");
        if (r.left < 0 || r.right > innerWidth) return [name + " outside"];
        return els.slice(i + 1).flatMap((b) => {
          const s = b.getBoundingClientRect();
          return r.left + 1 < s.right && s.left + 1 < r.right && r.top + 1 < s.bottom && s.top + 1 < r.bottom
            ? [name + " over " + b.getAttribute("aria-label")]
            : [];
        });
      }),
    );
    assert.deepEqual(clashes, []);
    await expand.click();
    assert.deepEqual(await visible(), ["Heart", "Lungs", "Muscles"]);
    await expand.press("Enter");
    await p.locator(".bodyScene .tag[aria-label=Stomach]").click();
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await canvas.getAttribute("data-camera"), camera);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Clear");
    await expand.waitFor();
    assert.equal((await visible()).length, 10);
    await expand.click();
    assert.deepEqual(await visible(), ["Heart", "Lungs", "Muscles"]);
    assert.equal(await canvas.getAttribute("data-camera"), camera);
  }
  {
    // The moving liquid is in the projected tissue. Exclude labels,
    // slider thumbs and clocks from comparison. Hold the model instant.
    for (const [organ, q, i] of [
      [
        "stomach",
        "case=drink&dose=600&t=7&organ=stomach&scope=body&still=1&pose=0,.103,.393,.047,.082,.023&angle=surface&cut=100",
        "7",
      ],
      [
        "intestine",
        "case=drink&dose=600&t=27&organ=gut&scope=body&still=1&pose=0,.103,.393,.007,-.043,.02&angle=surface&cut=100",
        "27",
      ],
    ] as const) {
      await p.goto(url + "?" + q);
      await ready();
      const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
      const cut = p.getByLabel("Open " + organ + " in place");
      await cut.waitFor();
      await cv.waitFor();
      await p.waitForTimeout(380);
      const camera = await cv.getAttribute("data-camera");
      const box = (await cv.boundingBox())!;
      const tissue = () =>
        p.screenshot({
          clip: {
            x: box.x + 0.5 * box.width - 0.14 * box.height,
            y: box.y + 0.418 * box.height,
            width: 0.21 * box.height,
            height: 0.131 * box.height,
          },
        });
      const held = await tissue();
      await p.waitForTimeout(260);
      assert.ok(held.equals(await tissue()), "The held pool stays still in the " + organ);
      await click("Resume motion");
      await p.waitForTimeout(940);
      await click("Freeze motion");
      await p.waitForTimeout(240);
      const moved = await tissue();
      assert.ok(!held.equals(moved), "Motion reaches the " + organ + " at the same experiment time");
      await cut.fill("0");
      await p.waitForTimeout(325);
      assert.ok(!moved.equals(await tissue()), "The wall closes over the same pool");
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), i);
    }
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=27&still=1");
    await ready();
    const key = p.locator(".rateLegend");
    await key.waitFor();
    const time = p.getByLabel("Experiment time");
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]");
    await cv.waitFor();
    const pose = await cv.getAttribute("data-camera");
    const pair = async (input: string, output: string) => {
      const uptake = key.locator(".intoBlood strong"),
        urine = key.locator(".toUrine strong");
      assert.equal(await uptake.textContent(), input);
      assert.equal(await urine.textContent(), output);
      const cursor = await p
        .locator(".waterRates .sampleDot")
        .evaluateAll((dots) => dots.map((d) => parseFloat((d as HTMLElement).style.top)));
      assert.equal(cursor.length, 2);
      assert.equal(cursor[0] < cursor[1], Number(input) > Number(output));
      assert.ok(
        (await time.getAttribute("aria-valuetext"))?.includes(
          input + " mL/min · Urine " + output + " mL/min",
        ),
      );
      assert.equal(await cv.getAttribute("data-camera"), pose);
    };
    await pair("16.4", "1.67");
    assert.match(await p.locator(".intro p").first().innerText(), /41 min later/);
    await click("Peak urine · 54:30");
    await pair("3.2", "10.23");
    assert.match(await p.locator(".intro p").first().innerText(), /41 min ago/);
    const w = p.viewportSize()!;
    for (const width of [711, 768, 960, 961]) {
      await p.setViewportSize({ width, height: 800 });
      await p.waitForTimeout(180);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      const legend = (await key.boundingBox())!;
      assert.ok(legend.x + legend.width <= width);
    }
    await p.setViewportSize(w);
    await p.waitForTimeout(310);
    await click("Gut veins");
    await heading("Gut veins");
    assert.equal(await key.count(), 0);
    assert.equal(await time.inputValue(), "109");
    await click("Gut veins");
    await key.waitFor();
    await pair("3.2", "10.23");
    assert.equal(await time.inputValue(), "109");
  }
  {
    // The same patch of the chest should change hue as the estimated
    // flow changes. Capture the scene, so a label alone cannot pass.
    await p.goto(url + "?case=heat&dose=36&t=192&still=1&angle=surface&pose=0,.03,1,0,0,0");
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera][data-droplets]"),
      rates = p.locator(".tag .skinRates");
    await rates.waitFor();
    await cv.waitFor();
    const pose = await cv.getAttribute("data-camera");
    const chest = async () => {
      await p.waitForTimeout(320);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      const bounds = (await rates.boundingBox())!;
      assert.ok(bounds.x + bounds.width <= p.viewportSize()!.width);
      return p.evaluate(
        async (src) => {
          const img = new Image();
          img.src = "data:image/png;base64," + src;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = c.height = 40;
          const ctx = c.getContext("2d")!;
          const side = img.height * 0.088;
          ctx.drawImage(img, img.width / 2 - side / 2, img.height * 0.257, side, side, 0, 0, 40, 40);
          const px = ctx.getImageData(0, 0, 40, 40).data;
          let delta = 0;
          for (let i = 0; i < px.length; i += 4) delta += px[i] - px[i + 2];
          return delta / (px.length / 4);
        },
        (await cv.screenshot()).toString("base64"),
      );
    };
    assert.match(await rates.innerText(), /Blood 0\.36 L\/min\s+Sweat 5\.2 mL\/min/);
    assert.ok((await chest()) > 24);
    const menu = p.locator(".quick [aria-controls=experiment]");
    const phone = await menu.isVisible();
    if (phone) await menu.click();
    await p.locator("#dose").fill("24");
    await p.locator(".skinRates").filter({ hasText: "Blood 0.32" }).waitFor({ state: "attached" });
    await ready();
    if (phone) await menu.click();
    assert.ok((await chest()) < -24);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "192");
    await click("Skin");
    await p.locator('canvas[data-preview="skin"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.775&still=1&angle=in-lv-mitral&cut=93&pose=0.498348,-0.496996,0.710383,0,0,0",
    );
    await ready();
    const menu = p.getByLabel("Inspect a heart structure"),
      seat = p.getByLabel("Heart viewpoint"),
      beat = p.getByLabel("Scrub one heartbeat"),
      cv = p.locator(".bodyScene canvas[data-camera]"),
      clock = p.getByLabel("Experiment time");
    const part = (id: string) => p.locator('canvas[data-target="' + id + '"]').waitFor();
    const camera = () => cv.getAttribute("data-camera");
    await click("Ejection");
    await p.locator('.chamberDial[data-stage="Closed"]').waitFor();
    await p.waitForTimeout(440);
    const start = await camera(),
      at = await beat.inputValue(),
      box = (await cv.boundingBox())!;
    const tap = async (dx: number, dy: number, id: string) => {
      const x = box.x + box.width / 2 + dx * box.height,
        y = box.y + box.height / 2 + dy * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await part(id);
      assert.equal(await camera(), start);
      assert.equal(await beat.inputValue(), at);
      assert.equal(await menu.inputValue(), id);
      assert.match(await p.locator(".valveRates").innerText(), /Hinge.+Free edge/);
    };
    await tap(-0.046, -0.035, "FJ2420");
    await heading("Anterior mitral leaflet");
    const anterior = await cv.screenshot();
    await tap(0.049, 0.045, "FJ2432");
    await heading("Posterior mitral leaflet");
    assert.ok(!anterior.equals(await cv.screenshot()));
    await click("Filling");
    await p.locator('.chamberDial[data-stage="Open"]').waitFor();
    assert.equal(await menu.inputValue(), "FJ2432");
    assert.equal(await camera(), start);
    const phase = await beat.inputValue();
    await click("Other side");
    await p.locator('canvas[data-extent="in-la-mitral"][data-target="FJ2432"]').waitFor();
    assert.equal(await beat.inputValue(), phase);
    assert.equal(await menu.locator('option[value="FJ2431"]').count(), 0);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator('canvas[data-extent="in-la-mitral"][data-target="FJ2432"]').waitFor();
    assert.equal(await beat.inputValue(), phase);
    await click("Other side");
    await p.locator('canvas[data-extent="in-lv-mitral"]').waitFor();
    for (const [valve, first, second, across] of [
      ["in-rv-tricuspid", "FJ2421", "FJ2436", "in-ra-tricuspid"],
      ["in-lv-aortic", "FJ2426", "FJ2431", "aortic-root"],
      ["in-rv-pulmonary", "FJ2434", "FJ2427", "pulmonary-root"],
    ]) {
      await seat.selectOption(valve);
      await p.locator('canvas[data-extent="' + valve + '"]').waitFor();
      await menu.selectOption(first);
      await part(first);
      await click("Other side");
      await p.locator('canvas[data-extent="' + across + '"][data-target="' + first + '"]').waitFor();
      const reverse = await camera();
      await p.locator(".chamberDial select").selectOption(second);
      await part(second);
      assert.equal(await camera(), reverse);
      await click(across.endsWith("-root") ? "Back to chambers" : "Other side");
      await p.locator('canvas[data-extent="' + valve + '"][data-target="' + second + '"]').waitFor();
      assert.equal(await beat.inputValue(), phase);
      assert.equal(await clock.inputValue(), "48");
    }
    await click("Back to section");
    await part("pulmonary");
    assert.equal(await menu.locator('option[value^="FJ"]').count(), 0);
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers~~FJ2420&beat=.279&still=1&angle=in-lv-mitral&cut=93&pose=0.498348,-0.496996,0.710383,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene[data-state=ready] canvas[data-camera]"),
      hint = p.locator(".pointName span");
    await p.locator('canvas[data-target="FJ2420"]').waitFor();
    await p.waitForTimeout(410);
    const camera = () => cv.getAttribute("data-camera");
    const at = async (dx: number, dy: number) => {
      const box = (await cv.boundingBox())!;
      return [box.x + 0.5 * box.width + dx * box.height, box.y + dy * box.height] as const;
    };
    const [x, y] = await at(0.049, 0.545),
      initial = await camera();
    const phone = await p.evaluate(() => navigator.maxTouchPoints > 0);
    const name = async (title: string) => {
      await hint.waitFor();
      assert.equal(await hint.innerText(), title);
      const box = (await hint.boundingBox())!;
      assert.ok(box.y > 0 && box.x >= 0 && box.x + box.width <= p.viewportSize()!.width);
    };
    if (phone) {
      const client = await p.context().newCDPSession(p);
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
      await name("Posterior mitral leaflet");
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await client.detach();
    } else {
      await p.mouse.move(x, y);
      await name("Posterior mitral leaflet");
    }
    assert.equal(await cv.getAttribute("data-target"), "FJ2420");
    assert.equal(await camera(), initial);
    if (phone) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-target="FJ2432"]').waitFor();
    assert.equal(await camera(), initial);
    await hint.waitFor({ state: "hidden" });
    assert.equal(await p.getByLabel("Scrub one heartbeat").inputValue(), "279");
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&angle=surface&still=1&pose=0,.015,1,0,0,0");
    await ready();
    await cv.waitFor();
    await p.waitForTimeout(420);
    const pose = await camera();
    const first = await at(-27 / 463, 0.486),
      second = await at(-29 / 463, 0.536);
    await p.mouse.move(...first);
    await name("Right sartorius");
    await p.mouse.click(...first);
    await heading("Right sartorius");
    await p.mouse.move(...second);
    await name("Right rectus femoris");
    await heading("Right sartorius");
    assert.equal(await camera(), pose);
    await p.mouse.down();
    await p.mouse.move(second[0] + 42, second[1] - 9, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(380);
    assert.notEqual(await camera(), pose);
    await heading("Right sartorius");
    await hint.waitFor({ state: "hidden" });
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    if (!phone) {
      await p.goto(
        url +
          "?case=run&dose=50&t=48&organ=lungs&view=activity~FJ2458&narrow=40&angle=surface&phase=.34&still=1&cut=100&pose=0,0,1,0,0,0",
      );
      await ready();
      await cv.waitFor();
      await p.waitForTimeout(420);
      const airway = await at(0.1, 0.46),
        view = await camera();
      await p.mouse.move(...airway);
      await name("Left superior segmental bronchial tree");
      assert.equal(await cv.getAttribute("data-part"), "FJ2458");
      await p.mouse.click(...airway);
      await heading("Left superior segmental bronchial tree");
      assert.equal(await camera(), view);
    }
  }
  {
    const map = p.getByRole("dialog", { name: "Where in the body?" }),
      path = p.getByRole("navigation", { name: "Following a path" });
    for (const [q, tissue, where, piece, region, control] of [
      [
        "case=meal&dose=75&food=mixed&t=48&organ=pancreas&view=lipase-cut~mixing!biliary!!pair&trace=fatUptake&path=Fat.6&still=1&phase=.26&angle=lipase-fold&pose=0,0,1,0,0,0&compare=lipase",
        "lipase-cut",
        "Duodenum",
        "Pancreatic duct",
        "pancreas",
        "Two lipase cuts",
      ],
      [
        "case=meal&dose=75&food=mixed&t=120&trace=lymphOutflow&organ=gut&view=lymph-valve~lymph!fat-body!angle&path=Fat.8&phase=.47&still=1&cut=100&angle=lymph-wall&pose=.045,-.05,.998,0,0,0",
        "lymph-valve",
        "Left collarbone",
        "Left venous angle",
        "blood vessels",
        "One lymph pulse",
      ],
    ]) {
      await p.goto(url + "?" + q);
      await ready();
      const detail = p.locator('.bodyScene[data-state=ready] canvas[data-tissue="' + tissue + '"]');
      await detail.waitFor();
      await p.waitForTimeout(550);
      const phase = p.getByLabel(control, { exact: true });
      await phase.fill("44");
      const pos = await detail.getAttribute("data-camera"),
        time = new URL(p.url()).searchParams.get("t"),
        stop = await path.locator("small").innerText();
      assert.equal(time, new URLSearchParams(q).get("t"));
      await click("Where in the body?");
      await map.waitFor();
      assert.ok((await map.locator("h2").innerText()).startsWith(where));
      assert.ok(await map.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
      assert.match(await map.innerText(), /Gold · /);
      await map.getByRole("button", { name: piece, exact: true }).click();
      assert.equal(await detail.getAttribute("data-camera"), pos);
      await click("Show " + region + " on body");
      await ready();
      await p.locator('.bodyScene[data-state=ready] canvas[data-tissue=""]').waitFor();
      assert.equal(await path.locator("small").innerText(), stop);
      await click("Previous view");
      await detail.waitFor();
      assert.equal(await detail.getAttribute("data-camera"), pos);
      assert.equal(await phase.inputValue(), "44");
      assert.equal(new URL(p.url()).searchParams.get("t"), time);
      assert.equal(await path.locator("small").innerText(), stop);
    }
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=acid-gate~parietal!gland%2521cutaway%2521parietal!pump&phase=.32&still=1&pose=0,0,1,0,0,0",
    );
    await ready();
    const gate = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=acid-gate]"),
      bar = p.getByLabel("Acid pump exchange"),
      cut = p.getByLabel("Cut through acid pump");
    await gate.waitFor();
    await bar.fill("73");
    await cut.fill("61");
    await p.waitForTimeout(360);
    const camera = await gate.getAttribute("data-camera");
    await click("Where in the body?");
    const map = p.getByRole("dialog", { name: "Where in the body?" });
    const steps = map.getByRole("navigation", { name: "Surrounding views" });
    await steps.waitFor();
    assert.deepEqual(await steps.getByRole("button").allInnerTexts(), ["Acid cell", "Gland", "Stomach"]);
    await map.evaluate(async (el) => Promise.all([...el.querySelectorAll("img")].map((img) => img.decode())));
    assert.ok(
      await map.evaluate((el) => {
        const buttons = el.querySelectorAll(".outerLevels button, .whereFoot button");
        return (
          buttons.length === 4 &&
          Array.from(buttons).every((b) => {
            const box = b.getBoundingClientRect();
            return b.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
          }) &&
          el.scrollWidth <= el.clientWidth + 1
        );
      }),
    );
    await click("Step out to Gland");
    await p.locator("canvas[data-tissue=gland][data-target=parietal]").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "48");
    await click("Previous view");
    await gate.waitFor();
    assert.equal(await bar.inputValue(), "73");
    assert.equal(await cut.inputValue(), "61");
    assert.equal(await gate.getAttribute("data-camera"), camera);
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=kidneys&view=filter-wall~nephron!kidney!filter&angle=renal-slit&pose=.043,.066,.997,0,0,0&phase=.46&still=1",
    );
    await ready();
    await p.locator("canvas[data-tissue=filter-wall]").waitFor();
    await click("Where in the body?");
    await click("Step out to Nephron");
    await p.locator("canvas[data-tissue=nephron][data-target=filter]").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("t"), "120");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon&later=360&still=1&cut=94&pose=0,0,1,0,0,0",
    );
    await ready();
    const clock = p.getByLabel("Time after meal"),
      scene = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=colon]"),
      numbers = p.getByLabel("Colon sample");
    await scene.waitFor();
    await p.waitForTimeout(400);
    const pose = await scene.getAttribute("data-camera");
    await click("Fluid");
    await p.locator("canvas[data-target=water]").waitFor();
    assert.match(await p.locator(".intro p").first().innerText(), /14.4 mL per hour/);
    const menu = p.getByRole("button", { name: "Fibre & transit ▾" }),
      phone = await menu.isVisible();
    if (phone) await menu.click();
    await click("Remove fibre");
    if (phone) await click("Hide controls");
    await p.waitForTimeout(200);
    assert.match(await numbers.innerText(), /129.9 mL/);
    const wet = await scene.screenshot();
    await clock.fill("1560");
    await p.waitForTimeout(300);
    assert.match(await p.locator(".intro p").first().innerText(), /16.3 mL/);
    const late = await scene.screenshot();
    await click("8 hours");
    await p.waitForTimeout(330);
    assert.match(await p.locator(".intro p").first().innerText(), /61.7 mL/);
    assert.ok(!wet.equals(late) && !late.equals(await scene.screenshot()));
    assert.equal(await scene.getAttribute("data-camera"), pose);
    await clock.fill("240");
    await p.locator(".intro p").filter({ hasText: "yet to arrive" }).waitFor();
    await click("20 hours");
    await clock.fill("360");
    await p.waitForTimeout(400);
    assert.equal(await clock.inputValue(), "360");
    assert.equal(await scene.getAttribute("data-camera"), pose);
    assert.match(await p.locator(".intro p").first().innerText(), /14.4 mL per hour/);
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon&later=360&still=1&cut=94&pose=0,0,1,0,0,0",
    );
    await ready();
    const time = p.getByLabel("Time after meal");
    const sample = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=colon]");
    await sample.waitFor();
    await click("Fluid");
    await p.locator("canvas[data-target=water]").waitFor();
    const pose = await sample.getAttribute("data-camera");
    await click("Water uptake");
    const wall = p.locator(".bodyScene[data-state=ready] canvas[data-tissue=colon-wall]"),
      cut = p.getByLabel("Open colon glands");
    await wall.waitFor();
    await cut.fill("100");
    await p.waitForTimeout(460);
    assert.equal(await time.inputValue(), "360");
    assert.match(await p.locator(".intro p").first().innerText(), /14.4 mL per hour/);
    const camera = await wall.getAttribute("data-camera"),
      opened = await wall.screenshot();
    const box = (await wall.boundingBox())!;
    const here = async (dx: number, target: string) => {
      const x = box.x + box.width * 0.5 + Math.min(box.height / 124, box.width / 186) * dx,
        y = box.y + box.height * 0.5;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator('canvas[data-tissue=colon-wall][data-target="' + target + '"]').waitFor();
      assert.equal(await wall.getAttribute("data-camera"), camera);
      assert.equal(await time.inputValue(), "360");
    };
    await here(0, "crypt");
    await heading("Crypts");
    await here(21, "blood");
    await heading("Blood");
    await click("Blood");
    await cut.fill("0");
    await p.waitForTimeout(360);
    assert.ok(!opened.equals(await wall.screenshot()));
    await cut.fill("84");
    await click("Water");
    await time.fill("960");
    await click("8 hours");
    await p.locator(".intro p").filter({ hasText: "sample has passed" }).waitFor();
    assert.equal(await time.inputValue(), "960");
    await click("Go to 6h");
    assert.equal(await time.inputValue(), "360");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-tissue=colon-wall][data-target=water]").waitFor();
    assert.equal(await time.inputValue(), "360");
    assert.equal(await cut.inputValue(), "84");
    assert.equal(new URL(link).searchParams.get("transit"), "8");
    await click("Microbes");
    await p.locator("canvas[data-tissue=flora]").waitFor();
    await click("Water uptake");
    await wall.waitFor();
    assert.equal(await cut.inputValue(), "84");
    await click("Colon");
    await p.locator("canvas[data-tissue=colon][data-target=water]").waitFor();
    assert.equal(await sample.getAttribute("data-camera"), pose);
    assert.equal(await time.inputValue(), "360");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon-path~colon-path!large!transverse~~inside&later=720&still=1&cut=23&angle=in-colon&pose=0,0,1,0,0,0",
    );
    await ready();
    await click("Fluid");
    const passage = p.locator('canvas[data-target="fluid"][data-extent="in-colon"]'),
      time = p.getByLabel("Time after meal");
    await passage.waitFor();
    const camera = await passage.getAttribute("data-camera");
    await click("Water uptake");
    await p.locator("canvas[data-tissue=colon-wall]").waitFor();
    assert.equal(await time.inputValue(), "720");
    await click("Inside colon");
    await passage.waitFor();
    await p.waitForTimeout(240);
    assert.equal(await passage.getAttribute("data-camera"), camera);
    assert.equal(await time.inputValue(), "720");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon-wall~colon!!water&later=360&still=1&cut=100&pose=0,0,1,0,0,0",
    );
    await ready();
    const wall = p.locator("canvas[data-tissue=colon-wall]"),
      cut = p.getByLabel("Open colon glands"),
      time = p.getByLabel("Time after meal");
    await cut.fill("74");
    await click("Salt");
    await wall.waitFor();
    await p.waitForTimeout(300);
    const home = await wall.getAttribute("data-camera");
    await click("One crossing");
    const step = p.getByLabel("Trace water across the lining", { exact: true });
    await step.fill("17");
    await p.locator("canvas[data-extent=one-crossing]").waitFor();
    await p.waitForTimeout(330);
    const close = await wall.getAttribute("data-camera"),
      start = await wall.screenshot();
    assert.notEqual(home, close);
    assert.equal(await step.getAttribute("aria-valuetext"), "Salt absorption");
    await step.fill("57");
    await p.waitForTimeout(250);
    assert.equal(await step.getAttribute("aria-valuetext"), "Water follows");
    assert.ok(!start.equals(await wall.screenshot()));
    await click("Water");
    await p.locator("canvas[data-target=water][data-extent=one-crossing]").waitFor();
    await step.fill("94");
    assert.equal(await step.getAttribute("aria-valuetext"), "Water reaches blood");
    assert.equal(await time.inputValue(), "360");
    assert.equal(await wall.getAttribute("data-camera"), close);
    await click("Glands");
    await cut.waitFor();
    await p.locator("canvas[data-target=salt]").waitFor();
    assert.equal(await cut.inputValue(), "74");
    assert.equal(await wall.getAttribute("data-camera"), home);
    await click("One crossing");
    await step.fill("62");
    await click("Blood");
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-target=blood][data-extent=one-crossing]").waitFor();
    assert.equal(await step.inputValue(), "62");
    await time.fill("960");
    await click("8 hours");
    assert.ok(await step.isDisabled());
    await click("Go to 6h");
    assert.ok(await step.isEnabled());
    assert.equal(await step.inputValue(), "62");
    await click("Glands");
    await p.locator("canvas[data-target=salt]").waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&view=knee~FJ1433&bend=72&cuff=2&still=1");
    await ready();
    const leg = p.locator("canvas[data-tissue=knee]"),
      selector = p.getByLabel("Inspect leg structure"),
      angle = p.getByLabel("Knee flexion");
    await leg.waitFor();
    await p.waitForTimeout(350);
    const side = await leg.getAttribute("data-camera"),
      box = (await leg.boundingBox())!;
    const s = Math.min(box.height / 813, box.width / 1160),
      x = box.x + box.width * 0.5 - s * 185,
      y = box.y + box.height * 0.5 - s * 117;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=long-head]").waitFor();
    assert.equal(await selector.inputValue(), "long-head");
    assert.equal(await leg.getAttribute("data-camera"), side);
    const bent = await leg.screenshot();
    await angle.fill("0");
    await p.waitForTimeout(330);
    assert.ok(!bent.equals(await leg.screenshot()));
    await selector.selectOption("outer-calf");
    await p.locator("canvas[data-target=outer-calf]").waitFor();
    await click("Joint view");
    await p.locator("canvas[data-tissue=joint][data-target=outer-calf]").waitFor();
    await angle.fill("64");
    await click("Full leg");
    await leg.waitFor();
    await selector.selectOption("achilles");
    await p.locator("canvas[data-target=achilles]").waitFor();
    assert.equal(await leg.getAttribute("data-camera"), side);
    await click("Tap tendon");
    await p.locator("canvas[data-tissue=tap]").waitFor();
    await selector.selectOption("soleus");
    await click("Reflex at 24 ms");
    await p.locator("canvas[data-tissue=tap][data-target=soleus]").waitFor();
    await click("Back to extension");
    await p.locator("canvas[data-tissue=knee][data-target=achilles]").waitFor();
    assert.equal(await angle.inputValue(), "64");
    assert.equal(await leg.getAttribute("data-camera"), side);
    await click("Link to this view");
    const link = await p.locator(".viewUrl input").inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-tissue=knee][data-target=achilles]").waitFor();
    assert.equal(await angle.inputValue(), "64");
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=muscle&view=knee~FJ1433&bend=45&cuff=2&still=1");
    await ready();
    const k = p.getByLabel("Knee flexion");
    const mark = p.locator("svg.cuffMeasure"),
      bar = mark.locator(".span");
    await mark.waitFor();
    const extent = async () => bar.evaluate((n) => (n as SVGGraphicsElement).getBBox().width);
    const read = async (bend: number, reach: string, moment: string) => {
      await k.fill(String(bend));
      await p.waitForTimeout(270);
      await p
        .getByRole("img", { name: "Horizontal reach " + reach + " cm. Gravity pulls the cuff down." })
        .waitFor();
      assert.equal(await p.locator(".kneeTime .readout strong").innerText(), moment + " N·m");
      return extent();
    };
    const wide = await read(0, "32.0", "6.3");
    assert.ok(wide > 62);
    assert.ok(Math.abs((await read(60, "16.0", "3.1")) / wide - 0.5) < 0.03);
    assert.ok((await read(82, "4.5", "0.9")) < 0.18 * wide);
    const choose = p.getByLabel("Inspect leg structure");
    await choose.selectOption("tibia");
    await mark.waitFor({ state: "hidden" });
    await choose.selectOption("cuff");
    await mark.waitFor();
    await click("Remove cuff");
    await mark.waitFor({ state: "hidden" });
    await click("Add 2 kg");
    await mark.waitFor();
    assert.equal(await k.inputValue(), "82");
    await click("Joint view");
    await mark.waitFor({ state: "hidden" });
    await click("Full leg");
    await mark.waitFor();
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=knee~FJ1433&bend=45&cuff=2&still=1&angle=surface&pose=1,0,.03,0,0,0",
    );
    await ready();
    await mark.waitFor({ state: "attached" });
    await p.waitForTimeout(300);
    assert.ok(await mark.isHidden());
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1394&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    const body = p.locator('canvas[data-part=FJ1394][data-stride="0.4"]');
    await body.waitFor();
    await p.waitForTimeout(420);
    const pose = await body.getAttribute("data-camera");
    const menu = p.getByLabel("Choose a muscle", { exact: true });
    const jump = p.getByRole("button", { name: "Bend knee", exact: true });
    await jump.waitFor();
    assert.equal(await p.locator(".bodyScene .tag:visible").count(), 0);
    await click("Bend knee");
    await p.locator("canvas[data-tissue=knee][data-target=outer-calf]").waitFor();
    const angle = p.getByLabel("Knee flexion");
    await angle.fill("58");
    await p.getByLabel("Inspect leg structure").selectOption("deep");
    await p.locator("canvas[data-target=deep]").waitFor();
    await p.waitForTimeout(290);
    const here = (await p.locator("canvas[data-tissue=knee]").boundingBox())!,
      scale = Math.min(here.height / 813, here.width / 1160);
    const x = here.x + here.width * 0.5 - scale * 184,
      y = here.y + here.height * 0.5 - scale * 163;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=deep]").waitFor({ state: "hidden" });
    assert.equal(await p.getByLabel("Inspect leg structure").inputValue(), "");
    await angle.fill("76");
    await click("Back to body");
    await body.waitFor();
    await p.waitForTimeout(270);
    assert.equal(await body.getAttribute("data-camera"), pose);
    assert.equal(await menu.inputValue(), "FJ1394");
    await menu.selectOption("FJ1395");
    await click("Bend knee");
    await p.locator("canvas[data-tissue=knee][data-target=long-head]").waitFor();
    assert.equal(await angle.inputValue(), "76");
    await click("Joint view");
    await p.locator("canvas[data-tissue=joint][data-target=long-head]").waitFor();
    await click("Back to body");
    await p.locator('canvas[data-part=FJ1395][data-stride="0.4"]').waitFor();
    await menu.selectOption("FJ1395M");
    await jump.waitFor({ state: "hidden" });
    await click("Show all");
    await p.locator(".bodyScene .tag:visible").first().waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1478M&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    const body = p.locator('canvas[data-part=FJ1478M][data-stride="0.4"]');
    await body.waitFor();
    await p.waitForTimeout(330);
    const pose = await body.getAttribute("data-camera");
    const menu = p.getByLabel("Choose a muscle", { exact: true });
    await click("Bend elbow");
    const arm = p.locator("canvas[data-tissue=elbow]");
    await p.locator("canvas[data-tissue=elbow][data-target=biceps]").waitFor();
    assert.match(await p.locator(".whole").innerText(), /Left elbow/i);
    const angle = p.getByLabel("Elbow flexion", { exact: true }),
      structure = p.getByLabel("Inspect arm structure");
    await angle.fill("93");
    await p.waitForTimeout(300);
    const profile = await arm.getAttribute("data-camera");
    await click("Elbow joint");
    await p.waitForFunction(
      (previous) =>
        document.querySelector("canvas[data-tissue=elbow]")?.getAttribute("data-camera") !== previous,
      profile,
    );
    await p.waitForTimeout(315);
    const zoom = await arm.getAttribute("data-camera");
    assert.equal(await angle.inputValue(), "93");
    await structure.selectOption("triceps");
    await p.locator("canvas[data-target=triceps]").waitFor();
    await p.getByLabel("Fade arm muscles").fill("100");
    await angle.fill("110");
    await p.waitForTimeout(280);
    assert.equal(await arm.getAttribute("data-camera"), zoom);
    await click("Move elbow");
    await p.waitForTimeout(555);
    await click("Hold elbow");
    assert.notEqual(await angle.inputValue(), "110");
    await angle.fill("77");
    await click("Full arm");
    await p.waitForTimeout(370);
    await arm.waitFor();
    assert.equal(await structure.inputValue(), "triceps");
    assert.equal(await angle.inputValue(), "77");
    await click("Back to body");
    await body.waitFor();
    await p.waitForTimeout(280);
    assert.equal(await body.getAttribute("data-camera"), pose);
    assert.equal(await menu.inputValue(), "FJ1478M");
    await menu.selectOption("FJ1479");
    await click("Bend elbow");
    await p.locator("canvas[data-tissue=elbow][data-target=triceps]").waitFor();
    assert.match(await p.locator(".whole").innerText(), /Right elbow/i);
    assert.equal(await angle.inputValue(), "77");
    await click("Back to body");
    await p.locator('canvas[data-part=FJ1479][data-stride="0.4"]').waitFor();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1478M&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    await p.locator("canvas[data-part=FJ1478M]").waitFor();
    await click("Bend elbow");
    await p.locator("canvas[data-tissue=elbow][data-target=biceps]").waitFor();
    const flex = p.getByLabel("Elbow flexion", { exact: true });
    await flex.fill("96");
    await click("Elbow joint");
    await p.waitForTimeout(650);
    const cv = p.locator("canvas[data-tissue=elbow]"),
      start = await cv.getAttribute("data-camera");
    await click("Turn palm");
    const angle = p.getByLabel("Turn from starting pose"),
      menu = p.getByLabel("Inspect arm structure");
    await angle.fill("0");
    await p.waitForTimeout(440);
    const pose = await cv.getAttribute("data-camera");
    assert.notEqual(pose, start);
    await click("Thumb");
    await p.locator("canvas[data-target=thumb]").waitFor();
    const image = await cv.screenshot();
    await angle.fill("148");
    await p.waitForTimeout(280);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(image.equals(await cv.screenshot()), false);
    await menu.selectOption("quadratus");
    await p.locator("canvas[data-target=quadratus]").waitFor();
    await p.getByLabel("Fade forearm tissues").fill("94");
    await click("Radius");
    await p.locator("canvas[data-target=radius]").waitFor();
    await click("Ulna");
    await p.locator("canvas[data-target=ulna]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    const q = new URL(p.url()).searchParams;
    assert.equal(q.get("curl"), "96");
    assert.equal(q.get("palm"), "148");
    assert.ok(q.get("view")?.endsWith("~ulna~turn"));
    await click("Back to elbow");
    await p.locator("canvas[data-target=biceps]").waitFor();
    await p.waitForTimeout(360);
    assert.equal(await flex.inputValue(), "96");
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Back to body");
    await p.locator('canvas[data-part=FJ1478M][data-stride="0.4"]').waitFor();
  }
}

// These scenarios use the same page and worker. A separate function keeps
// TypeScript's control flow analysis local to the inspection scenarios.
async function inspectWorkingStructures(
  p: import("@playwright/test").Page,
  click: (name: string) => Promise<void>,
  ready: () => Promise<unknown>,
  heading: (name: string) => Promise<void>,
) {
  {
    // Several translucent organs overlap in the front view, particularly
    // the pancreas and colon. Test both the surface and the projected dot.
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body&still=1");
    await ready();
    await p.locator(".bodyScene[data-state=ready]").waitFor();
    const cv = p.locator(".bodyScene canvas");
    const eye = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    const tap = (x: number, y: number) =>
      p.viewportSize()!.width <= 710 ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    const tag = (name: string) => p.locator('button.tag[aria-label="' + name + '"]');
    const check = async (name: string) => {
      await heading(name);
      await tag(name).locator("i").waitFor();
      assert.equal(await tag(name).getAttribute("aria-pressed"), "true");
      assert.equal(await cv.getAttribute("data-camera"), eye);
    };
    await check("Stomach");
    for (const [x, y, name] of [
      [-0.112, 0.205, "Liver"],
      [0.01, 0.62, "Intestine"],
      [0.092, 0.277, "Stomach"],
    ] as const) {
      await tap(box.x + box.width / 2 + x * box.height, box.y + y * box.height);
      await check(name);
    }
    const [x, y] = await tag("Pancreas")
      .locator("i")
      .evaluate((node) => {
        const t = node.getBoundingClientRect(),
          m = new DOMMatrix(getComputedStyle(node).transform);
        return [m.a > 0 ? t.right : t.left, m.b > 0 ? t.bottom : t.top];
      });
    await tap(x, y);
    await check("Pancreas");
    await tag("Liver").press("Enter");
    await check("Liver");
  }
  {
    // A tap on the moving C-shaped wall selects it on the body.
    // Only the explicit action below moves to the detailed bend.
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body&still=1&phase=.7&angle=surface&pose=0,.015,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-preview=stomach][data-camera]").waitFor();
    const before = await cv.getAttribute("data-camera");
    const b = (await cv.boundingBox())!,
      x = b.x + b.width / 2 - 0.082 * b.height,
      y = b.y + 0.405 * b.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await heading("Duodenum");
    assert.equal(await cv.getAttribute("data-camera"), before);
    const selected = p.getByLabel("Bowel sections");
    assert.equal(await selected.inputValue(), "surface~duodenum~activity");
    await click("Open bend");
    const wave = p.getByLabel("Scrub stomach contraction");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    assert.equal(await wave.inputValue(), "70");
    await wave.fill("94");
    await click("Back to body");
    await p.locator("canvas[data-preview=gut]").waitFor();
    await heading("Duodenum");
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Open bend");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    assert.equal(await wave.inputValue(), "94");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    // Expanded anatomy keeps the selected organ, an explanation and an
    // explicit way inside. Its action must clear the experiment controls.
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&scope=body&still=1&phase=.7&angle=surface&pose=0,.015,1,0,0,0&full=1",
    );
    await ready();
    const menu = p.getByLabel("Change anatomy"),
      cv = p.locator(".bodyScene canvas");
    const active = (id: string) => p.locator('canvas[data-preview="' + id + '"][data-camera]').waitFor();
    const accessible = async () => {
      for (const e of await p
        .locator(".spot button:visible,.spot summary:visible,.spot select:visible,button.tag:visible")
        .all()) {
        assert.ok(
          await e.evaluate((target) => {
            const r = target.getBoundingClientRect(),
              mid = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && target.contains(mid);
          }),
          "Visible anatomy control " + (await e.getAttribute("aria-label")),
        );
      }
    };
    await active("stomach");
    assert.equal(await menu.inputValue(), "stomach");
    await accessible();
    const eye = await cv.getAttribute("data-camera");
    for (const key of ["liver", "pancreas", "gut"]) {
      await menu.selectOption(key);
      await active(key);
      assert.equal(await menu.inputValue(), key);
      assert.equal(await cv.getAttribute("data-camera"), eye);
    }
    await p.getByLabel("Bowel sections").selectOption({ label: "Duodenum" });
    await click("Open bend");
    await p.locator("canvas[data-tissue=bend]").waitFor();
    await click("Back to body");
    await active("gut");
    assert.equal(await p.getByLabel("Bowel sections").inputValue(), "surface~duodenum~activity");
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.locator(".spotInfo summary").click();
    assert.match(await p.locator(".spotInfo p").innerText(), /first bend/);
    await menu.selectOption("stomach");
    await active("stomach");
    assert.ok(!(await p.locator(".spotInfo p").isVisible()));
    await click("Enter stomach");
    await p.locator("canvas[data-tissue=cutaway]").waitFor();
    await click("Back to body");
    await active("stomach");
    await p.keyboard.press("Escape");
    await p.locator(".maximized").waitFor({ state: "hidden" });
    await heading("Stomach");
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=lungs&scope=body&still=1&angle=surface&pose=0,.015,1,0,0,0&full=1",
    );
    await ready();
    await active("lungs");
    await accessible();
    await click("Enter lungs");
    await p.locator("canvas[data-extent=surface]").waitFor();
    await p.locator(".spot .toBody").click();
    await active("lungs");
  }
  {
    // A surface selection on the same body can refer to the inside of an
    // organ or an adjacent passage. Both must keep the way back.
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=pancreas&scope=body&view=surface~tail&pose=0,.015,1,0,0,0&angle=surface&still=1",
    );
    await ready();
    const sel = p.getByLabel("Pancreas regions"),
      cv = p.locator(".bodyScene canvas[data-camera]");
    await cv.waitFor();
    const eye = await cv.getAttribute("data-camera");
    for (const [key, action, kind, target] of [
      ["tail", "Find islet", "pancreas-cut", "cluster-12"],
      ["head", "Open ducts", "pancreas-cut", "juice"],
      ["pancreaticBend", "Open outlet", "bend", ""],
    ]) {
      await sel.selectOption("surface~" + key);
      await click(action);
      await p
        .locator("canvas[data-tissue=" + kind + "]" + (target ? '[data-target="' + target + '"]' : ""))
        .waitFor();
      await click("Back to body");
      await p.locator("canvas[data-preview=pancreas]").waitFor();
      assert.equal(await cv.getAttribute("data-camera"), eye);
      assert.equal(await sel.inputValue(), "surface~" + key);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    }
  }
  {
    await p.goto(
      url +
        "?case=run&dose=50&t=48&organ=lungs&view=activity~FJ2458&narrow=40&angle=surface&phase=.34&still=1&cut=100&pose=0,0,1,0,0,0",
    );
    await ready();
    const ui = p.getByLabel("Travel to a lung branch"),
      travel = p.getByLabel("Travel along the bronchus");
    const phase = p.getByLabel("Upper airway breath phase");
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await p.locator("canvas[data-part=FJ2458]").waitFor();
    const before = await cv.getAttribute("data-camera");
    await click("Enter branch");
    await p.locator(".bronchialMap[data-bronchus=FJ2458]").waitFor();
    assert.equal(await ui.inputValue(), "FJ2458");
    assert.equal(await phase.inputValue(), "34");
    await click("Split");
    const u = await travel.inputValue();
    const position = () => p.locator(".bronchialMap circle").getAttribute("cy");
    const split = await position();
    const inhale = await cv.screenshot();
    await phase.fill("72");
    await p.waitForTimeout(200);
    assert.equal(await position(), split);
    assert.ok(!inhale.equals(await cv.screenshot()));
    await click("Branch");
    assert.notEqual(await position(), split);
    await click("Small airway");
    await p.locator("canvas[data-tissue=bronchiole]").waitFor();
    await click("Back to branch");
    await p.locator(".bronchialMap[data-bronchus=FJ2458]").waitFor();
    assert.equal(await travel.inputValue(), "100");
    assert.equal(await phase.inputValue(), "72");
    await ui.selectOption("FJ2444");
    await click("Split");
    assert.notEqual(await travel.inputValue(), u);
    await travel.fill("63");
    await cv.scrollIntoViewIfNeeded();
    const rect = await cv.boundingBox();
    assert.ok(rect);
    await cv.click({ position: { x: rect.width * 0.53, y: rect.height * 0.53 } });
    await p.locator("canvas[data-target=FJ2443]").waitFor();
    assert.equal(await ui.inputValue(), "FJ2444");
    assert.equal(await travel.inputValue(), "63");
    await click("Follow branch");
    assert.equal(await ui.inputValue(), "FJ2443");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator(".bronchialMap[data-bronchus=FJ2443]").waitFor();
    assert.equal(await travel.inputValue(), "63");
    assert.equal(await phase.inputValue(), "72");
    await click("Back to lungs");
    await p.locator("canvas[data-part=FJ2458]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await p.goto(
      url +
        "?case=run&dose=50&t=48&organ=lungs&view=air-entry~air-entry!activity~left-main~inside&narrow=40&angle=air-inside&phase=.34&still=1&cut=100&pose=0,0,1,0,0,0",
    );
    await ready();
    await click("Enter branch");
    await p.locator(".bronchialMap[data-bronchus=FJ2443]").waitFor();
    await click("Back to fork");
    await p.locator("canvas[data-target=left-main]").waitFor();
    assert.equal(await p.getByLabel("Travel from nose to bronchi").inputValue(), "100");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~~villus-5673&angle=gut-tip-wall&pose=.2105,.2009,.9569,0,0,0&still=1&cut=0",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=gut-tip-wall]"),
      open = p.getByLabel("Open selected villus");
    await cv.waitFor();
    await p.waitForTimeout(740);
    const pose = () => cv.getAttribute("data-camera"),
      start = await pose();
    const b = (await cv.boundingBox())!;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(b.x + 0.5 * b.width, b.y + 0.5 * b.height);
    else await p.mouse.click(b.x + 0.5 * b.width, b.y + 0.5 * b.height);
    await p
      .locator("h1")
      .filter({ hasText: /Absorptive cells|Goblet cells/ })
      .waitFor();
    const choose = async (name: string) => {
      const item = p.getByRole("button", { name, exact: true }).first();
      if ((await item.getAttribute("aria-pressed")) !== "true") await item.click();
    };
    await choose("Lining");
    await heading("Absorptive cells");
    await p.waitForTimeout(340);
    const intact = await cv.screenshot();
    await choose("Goblet");
    await heading("Goblet cells");
    await p.waitForTimeout(450);
    assert.ok(!intact.equals(await cv.screenshot()));
    assert.equal(await pose(), start);
    assert.equal(await p.getByRole("button", { name: "Follow uptake", exact: true }).count(), 0);
    await open.fill("29");
    await p.waitForTimeout(530);
    await click("See cells");
    await heading("Goblet cell");
    await click("Back inside");
    await heading("Goblet cells");
    await cv.waitFor();
    assert.equal(await open.inputValue(), "29");
    await click("Link to this view");
    const key = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.match(new URL(key).searchParams.get("view") ?? "", /villus-5673-goblet/);
    await p.goto(key);
    await ready();
    await cv.waitFor();
    await heading("Goblet cells");
    assert.equal(await open.inputValue(), "29");
    await click("Back to lining");
    await heading("Selected villus");
    await p.locator("canvas[data-extent=gut-lining][data-target=villus-5673]").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=gut&view=tunnel~tunnel~uptake~glucose&angle=gut-contact&phase=0.33&pose=.21,.2,.957,0,0,0&still=1",
    );
    await ready();
    await heading("Glucose at the lining");
    const wide = p.locator('canvas[data-extent="gut-contact"]'),
      ride = p.locator('canvas[data-extent="gut-contact-track"]');
    const phase = p.getByLabel("Scrub contact"),
      food = p.getByLabel("Follow at the lining");
    const where = async () => ride.getAttribute("data-camera");
    await wide.waitFor();
    await click("Travel with it");
    await ride.waitFor();
    await p.waitForTimeout(420);
    assert.equal(await phase.inputValue(), "33");
    const cell = await where();
    await phase.fill("71");
    await p.waitForTimeout(520);
    const inBlood = await where();
    assert.notEqual(inBlood, cell);
    await food.selectOption("fat");
    await heading("Food fat at the lining");
    await p.waitForTimeout(500);
    assert.equal(await phase.inputValue(), "71");
    assert.notEqual(inBlood, await where());
    await phase.fill("33");
    await p.waitForTimeout(510);
    assert.equal(await where(), cell);
    await click("At cell scale");
    await heading("Food fat into lymph");
    await click("Back inside");
    await ride.waitFor();
    await heading("Food fat at the lining");
    assert.equal(await phase.inputValue(), "33");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("angle"), "gut-contact-track");
    await p.goto(href);
    await ready();
    await ride.waitFor();
    await heading("Food fat at the lining");
    await p.waitForTimeout(365);
    assert.equal(await phase.inputValue(), "33");
    await click("See whole fold");
    await wide.waitFor();
    assert.equal(await phase.inputValue(), "33");
    await click("Back to folds");
    await p.locator("canvas[data-extent=gut-passage]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=36&organ=stomach&view=cutaway&cut=69&phase=.36&still=1&angle=surface&pose=0,.01,1,0,0,0",
    );
    await ready();
    const distance = p.getByLabel("Travel inside stomach"),
      open = p.getByLabel("Open stomach wall"),
      wave = p.getByLabel("Scrub stomach contraction");
    const cv = p.locator("canvas[data-extent=gastric-cavity]");
    const old = p.locator(".bodyScene canvas[data-camera]");
    await old.waitFor();
    await p.waitForTimeout(450);
    const original = await old.getAttribute("data-camera");
    await click("Through inlet");
    await heading("Through the stomach");
    await cv.waitFor();
    await p.waitForTimeout(410);
    assert.equal(await wave.inputValue(), "36");
    await click("At top");
    await p.waitForTimeout(500);
    const inlet = await cv.screenshot();
    await click("By folds");
    await p.waitForTimeout(410);
    const folds = await cv.screenshot();
    assert.ok(!inlet.equals(folds));
    assert.equal(await distance.inputValue(), "57");
    const eye = await cv.getAttribute("data-camera");
    const bounds = (await cv.boundingBox())!;
    await click("Gastric juice");
    await heading("Gastric juice");
    await wave.fill("72");
    await p.waitForTimeout(530);
    const streams = await cv.screenshot();
    await wave.fill("25");
    await p.waitForTimeout(540);
    assert.ok(!streams.equals(await cv.screenshot()));
    await click("Contents");
    await heading("Contents");
    await p.waitForTimeout(405);
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.deepEqual(await cv.boundingBox(), bounds);
    assert.equal(await distance.inputValue(), "57");
    await click("Over pool");
    await p.waitForTimeout(490);
    assert.equal(await distance.inputValue(), "95");
    const close = await cv.screenshot();
    assert.ok(!folds.equals(close));
    await click("Outlet view");
    await p.getByLabel("Approach the stomach outlet").waitFor();
    await click("Back inside");
    await cv.waitFor();
    assert.equal(await distance.inputValue(), "95");
    assert.equal(await wave.inputValue(), "25");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to cutaway");
    await open.waitFor();
    await p.waitForTimeout(600);
    assert.equal(await old.getAttribute("data-camera"), original);
    assert.equal(await open.inputValue(), "69");
    assert.equal(await wave.inputValue(), "25");
    await p.goto(href);
    await ready();
    await cv.waitFor();
    assert.equal(await distance.inputValue(), "95");
    assert.equal(await wave.inputValue(), "25");
    await heading("Contents");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "36");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~chew!body&swallow=330&filling=165&angle=filling&pose=0,.04,.9992,0,0,0&cut=98&still=1",
    );
    await ready();
    const filling = p.getByLabel("Stomach filling"),
      tilt = p.getByLabel("Look around the filling stomach");
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      wall = p.getByLabel("Open stomach wall");
    await wall.fill("77");
    await p.waitForTimeout(555);
    const outside = await cv.getAttribute("data-camera");
    await click("Watch inside");
    await p.locator("canvas[data-extent=inside-filling]").waitFor();
    await p.waitForTimeout(540);
    const eye = await cv.getAttribute("data-camera"),
      bounds = (await cv.boundingBox())!;
    assert.notEqual(eye, outside);
    assert.equal(await filling.inputValue(), "165");
    assert.equal(await tilt.inputValue(), "58");
    await p.mouse.click(bounds.x + 0.428 * bounds.width, bounds.y + 0.502 * bounds.height);
    await heading("Bite 7");
    await p.locator("canvas[data-target=bite-7]").waitFor();
    await p.waitForTimeout(380);
    assert.equal(await cv.getAttribute("data-camera"), eye);
    assert.deepEqual(await cv.boundingBox(), bounds);
    await tilt.fill("97");
    await filling.fill("171");
    await p.waitForTimeout(505);
    const landing = await cv.screenshot();
    await click("Cutaway");
    await wall.waitFor();
    await p.waitForTimeout(430);
    assert.equal(await wall.inputValue(), "77");
    assert.equal(await filling.inputValue(), "171");
    assert.equal(await cv.getAttribute("data-camera"), outside);
    await click("Watch inside");
    await tilt.waitFor();
    await p.waitForTimeout(530);
    assert.equal(await tilt.inputValue(), "97");
    await heading("Bite 7");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Full meal");
    await click("Digestion at 0:00 →");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-7]").waitFor();
    await p.waitForTimeout(535);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "0");
    assert.equal(await wall.inputValue(), "77");
    assert.equal(await cv.getAttribute("data-camera"), outside);
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-extent=inside-filling]").waitFor();
    await heading("Bite 7");
    assert.equal(await tilt.inputValue(), "97");
    assert.equal(await filling.inputValue(), "171");
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=stomach&view=swallow~body&swallow=330&filling=165&angle=inside-filling&pose=0,0,1,0,0,0&cut=55&still=1",
    );
    await ready();
    await tilt.fill("97");
    await filling.fill("171");
    await p.waitForTimeout(540);
    const sip = await cv.screenshot();
    assert.ok(!landing.equals(sip));
    await p.getByTitle("Play filling").click();
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>('[aria-label="Stomach filling"]')?.value) > 175,
    );
    await p.locator(".sites").getByRole("button", { name: "Folds", exact: true }).click();
    const paused = await filling.inputValue();
    await p.waitForTimeout(455);
    assert.equal(await filling.inputValue(), paused);
    await click("‹ One swallow");
    assert.equal(await p.getByLabel("Swallow time").inputValue(), "330");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=0&organ=stomach&view=cutaway~cutaway~~inside&angle=gastric-cavity&pose=0,0,1,0,0,0&phase=.61&still=1&cut=95",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      tilt = p.getByLabel("Travel inside stomach"),
      time = p.getByLabel("Experiment time");
    await cv.waitFor();
    await p.waitForTimeout(530);
    const pose = await cv.getAttribute("data-camera"),
      box = (await cv.boundingBox())!;
    await p.mouse.click(box.x + 0.5 * box.width - 0.154 * box.height, box.y + 0.5 * box.height);
    await heading("Bite 7");
    await p.waitForTimeout(490);
    assert.deepEqual(await cv.boundingBox(), box);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    const pick = p.getByLabel("Track a bite");
    assert.equal(await pick.inputValue(), "bite-7");
    const at = async (n: number) => {
      await time.fill(String(n));
      await p.waitForTimeout(650);
      await ready();
      await p.waitForTimeout(210);
      assert.equal(await pick.inputValue(), "bite-7");
      assert.equal(await cv.getAttribute("data-camera"), pose);
      return cv.screenshot();
    };
    const start = await at(0),
      half = await at(24),
      spread = await at(48);
    assert.match((await time.getAttribute("aria-valuetext"))!, /^24:00/);
    assert.ok(!spread.equals(half) && !half.equals(start));
    const end = await at(240);
    assert.ok(!spread.equals(end));
    const rewind = await at(24);
    assert.ok(rewind.equals(half), "At twelve minutes the same wet pieces return");
    await click("Follow this bite");
    await p.locator("canvas[data-extent=at-bite-7]").waitFor();
    await click("Face outlet");
    await click("Back inside");
    await tilt.waitFor();
    assert.equal(await tilt.inputValue(), "95");
    assert.equal(await time.inputValue(), "24");
    await heading("Bite 7");
  }
  {
    const cv = p.locator(".bodyScene canvas[data-camera]");
    await p.goto(url + "?case=meal&food=mixed&dose=60&t=32&still=1&pose=0,0,1,0,0,0");
    await ready();
    await click("Go inside · Inside stomach");
    await p.locator("canvas[data-extent=gastric-cavity]").waitFor();
    await heading("Through the stomach");
    const time = p.getByLabel("Experiment time"),
      rail = p.getByLabel("Travel inside stomach");
    assert.equal(await rail.inputValue(), "95");
    assert.equal(await time.inputValue(), "32");
    await click("Explore Stomach activities");
    const list = p.locator(".explorer.fromSelection");
    await list.locator(".destination[aria-current=location] [data-scene=stomach-cavity]").waitFor();
    await list.getByRole("button", { name: /Watch the stomach fill/ }).click();
    const fill = p.getByLabel("Stomach filling"),
      tilt = p.getByLabel("Look around the filling stomach");
    await p.locator("canvas[data-extent=inside-filling]").waitFor();
    assert.equal(await fill.inputValue(), "165");
    assert.equal(await tilt.inputValue(), "58");
    await fill.fill("122");
    await click("Explore Stomach activities");
    const here = list.locator(".destination[aria-current=location]");
    await here.locator("[data-scene=stomach-filling]").waitFor();
    await here.click();
    assert.equal(await fill.inputValue(), "122");
    await click("Back to body");
    assert.equal(await time.inputValue(), "32");
    const current = new URL(p.url()).searchParams;
    assert.equal(current.get("dose"), "60");
    assert.equal(current.get("food"), "mixed");
    await p.goto(
      url + "?case=drink&dose=550&t=26&organ=stomach&scope=body&still=1&pose=0,.015,1,0,0,0&angle=surface",
    );
    await ready();
    await p.waitForTimeout(700);
    const pose = await cv.getAttribute("data-camera");
    await click("Go inside · Sip arriving");
    await p.locator("canvas[data-extent=inside-filling]").waitFor();
    await heading("From sip to drink");
    assert.equal(await fill.inputValue(), "165");
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    await p.waitForTimeout(540);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await time.inputValue(), "26");
    assert.equal(new URL(p.url()).searchParams.get("dose"), "550");
    await click("Go inside · Inside stomach");
    await rail.waitFor();
    assert.equal(await rail.inputValue(), "95");
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    await click("Explore");
    const area = p.getByLabel("Browse by area");
    await area.selectOption("Stomach");
    const arrival = p.locator(".explorer a.destination").filter({ hasText: "Watch the stomach fill" });
    const link = await arrival.getAttribute("href");
    assert.ok(link);
    await p.goto(new URL(link, url).href);
    await ready();
    await heading("From bite to meal");
    assert.equal(await fill.inputValue(), "165");
    assert.equal(await tilt.inputValue(), "58");
  }
  {
    const previous = p.viewportSize()!,
      cv = p.locator(".bodyScene canvas[data-camera]"),
      time = p.getByLabel("Experiment time");
    const seeInside = async () => {
      await p.locator(".entryViews > button").first().waitFor();
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), p.viewportSize()!.width);
      // Check the actual label and chevron. An absolutely positioned menu
      // can obscure them while the thumbnail still passes a visibility check.
      const hits = await p.locator(".entryViews > button").evaluateAll((buttons) =>
        buttons.map((btn) => {
          const r = btn.getBoundingClientRect();
          return (
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.top >= 0 &&
            r.bottom <= innerHeight &&
            r.height >= 44 &&
            [0.2, 0.8].every((f) => btn.contains(document.elementFromPoint(r.x + f * r.width, r.bottom - 14)))
          );
        }),
      );
      assert.deepEqual(hits, [true, true]);
    };
    const open = p.locator(".quick button[aria-controls=experiment]");
    await p.setViewportSize({ width: 320, height: 640 });
    await p.goto(url + "?case=drink&dose=600&t=48&still=1");
    await ready();
    await cv.waitFor();
    await seeInside();
    await open.click();
    await p.locator("#experiment.open").waitFor();
    const options = await p.locator("#experiment .cases").boundingBox();
    assert.ok(options && options.y >= 0 && options.y + options.height <= 640);
    await click("Hide controls");
    assert.equal(await p.evaluate(() => scrollY), 0);
    await seeInside();
    await open.click();
    await p.locator("#experiment .cases").getByRole("button", { name: "Heat", exact: true }).click();
    await ready();
    await seeInside();
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=12&still=1&pose=0,.015,1,0,0,0&angle=surface");
    await ready();
    await cv.waitFor();
    await p.waitForTimeout(570);
    await seeInside();
    const pos = await cv.boundingBox(),
      camera = await cv.getAttribute("data-camera");
    await p.locator(".bodyScene .tag[aria-label=Stomach]").click();
    await p.locator("canvas[data-preview=stomach]").waitFor();
    await seeInside();
    assert.deepEqual(await cv.boundingBox(), pos);
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("Go inside · Mixing");
    await p.locator("canvas[data-extent=gastric-cavity]").waitFor();
    assert.match((await p.locator(".camera").textContent()) ?? "", /Drag to look around/);
    await click("Back to body");
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.equal(await time.inputValue(), "12");
    await seeInside();
    await p.setViewportSize(previous);
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=75&t=12&still=1&pose=-.18,.05,1.1,0,0,0&angle=surface");
    await ready();
    const scene = p.locator(".bodyScene canvas[data-camera]"),
      picker = p.getByLabel("Inspect an organ");
    await scene.waitFor();
    await p.waitForTimeout(520);
    const outside = await scene.getAttribute("data-camera"),
      bounds = await scene.boundingBox();
    const stationary = async (organ: string) => {
      await p.locator("canvas[data-preview=" + organ + "]").waitFor();
      assert.equal(await scene.getAttribute("data-camera"), outside, organ);
      assert.deepEqual(await scene.boundingBox(), bounds);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "12");
      assert.equal(await p.evaluate(() => scrollY), 0);
    };
    for (const organ of ["stomach", "pancreas", "heart", "lungs", "brain"]) {
      await picker.selectOption(organ);
      await p.waitForTimeout(460);
      await stationary(organ);
      if (organ === "heart" || organ === "lungs") {
        const dial = (await p.locator(".bodyScene .lungPhase").boundingBox())!;
        const bar = (await p.locator(".balance").boundingBox())!;
        assert.ok(dial.y + dial.height < bar.y);
      }
    }
    await click("Show brain");
    await p.locator("canvas[data-extent=body-head]").waitFor();
    await p.waitForTimeout(540);
    assert.notEqual(await scene.getAttribute("data-camera"), outside);
    await click("Step back");
    await p.waitForTimeout(540);
    await stationary("brain");
    await picker.selectOption("stomach");
    await stationary("stomach");
    await click("Enter stomach");
    await p.locator("canvas[data-preview='']").waitFor();
    await p.waitForTimeout(540);
    assert.notEqual(await scene.getAttribute("data-camera"), outside);
    await click("Back to body");
    await p.waitForTimeout(530);
    await stationary("stomach");
    await click("Whole body");
    assert.equal(await scene.getAttribute("data-camera"), outside);
  }
  {
    // The route is a second timeline. Hold the meal and compare two
    // positions within the same arterial stage on the actual canvas.
    const root = url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin";
    await p.goto(root);
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      time = p.getByLabel("Experiment time");
    await p.waitForFunction(
      () => Number(document.querySelector(".bodyScene")?.getAttribute("data-flow")) > 0,
    );
    const pose = await cv.getAttribute("data-camera");
    await click("Play insulin route");
    const rail = p.getByLabel("Follow insulin through blood"),
      val = p.locator(".signalHeadline b");
    await p.waitForFunction(
      () => Number(document.querySelector("canvas")?.getAttribute("data-signal-at")) > 0.025,
    );
    await click("Pause insulin route");
    const held = await rail.inputValue();
    await p.waitForTimeout(280);
    assert.equal(await rail.inputValue(), held);
    const at = async (n: number) => {
      await rail.fill(String(n));
      await p.locator('canvas[data-signal-at="' + String(n / 1000) + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await time.inputValue(), "120");
    };
    for (const [pos, metric, value] of [
      [25, "release", "2.69×"],
      [137, "portalInsulin", "8.32×"],
      [237, "liverInsulin", "4.16×"],
      [367, "venousInsulin", "3.01×"],
      [449, "venousInsulin", "3.01×"],
      [513, "lungInsulin", "2.97×"],
      [659, "insulin", "2.90×"],
      [876, "action", "2.90×"],
      [965, "mealMuscle", "4.15 g"],
    ] as const) {
      await at(pos);
      assert.equal(await cv.getAttribute("data-highlight"), metric);
      assert.equal(await val.innerText(), value);
    }
    await at(658);
    const trunk = await cv.screenshot();
    await at(742);
    assert.ok(!trunk.equals(await cv.screenshot()), "blood reaches more distal vessels");
    await click("Previous signal stop");
    assert.equal(await rail.inputValue(), "492");
    await click("Next signal stop");
    assert.equal(await rail.inputValue(), "592");
    await at(548);
    await click("Select lungs on route");
    await p.locator("canvas[data-preview=lungs]").waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Whole body");
    await rail.waitFor();
    assert.equal(await rail.inputValue(), "548");
    await click("Select lungs on route");
    await click("Back to insulin route");
    await rail.waitFor();
    assert.equal(await rail.inputValue(), "548");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("signalAt"), "548");
    await p.goto(href);
    await ready();
    await rail.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await rail.inputValue(), "548");
    assert.equal(await val.innerText(), "2.97×");
    await click("Close insulin route");
    await click("Half sensitivity");
    await ready();
    await click("Play insulin route");
    await at(820);
    assert.equal(await val.innerText(), "2.35×");
    await at(946);
    assert.equal(await val.innerText(), "2.87 g");
    await click("Resume insulin route");
    await p.getByRole("button", { name: "Replay insulin route" }).waitFor();
    assert.equal(await rail.inputValue(), "1000");
    assert.equal(await time.inputValue(), "120");
    await click("Close insulin route");
    await click("Compare both");
    await p.locator("canvas[data-paired=true]").waitFor();
    assert.equal(await rail.count(), 0);
  }
  {
    // The close-ups and full-size anatomy must show the same solved
    // moment. A missing stencil in the lens used to flood it with red.
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&watch=insulin&signalAt=427&still=1");
    await ready();
    const rail = p.getByLabel("Follow insulin through blood"),
      cv = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-beat][data-signal-at]").waitFor();
    const pose = await cv.getAttribute("data-camera");
    const heart = p.locator('[data-loupe="heart"] .glass');
    const colors = async () =>
      p.evaluate(
        async (src) => {
          const img = new Image();
          img.src = "data:image/png;base64," + src;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = c.height = 80;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(img, 0, 0, 80, 80);
          const pixels = ctx.getImageData(0, 0, 80, 80).data;
          let tissue = 0,
            shade = 0,
            teal = 0;
          for (let y = 6; y < 74; y++)
            for (let x = 6; x < 74; x++) {
              if (Math.hypot(x - 40, y - 40) > 32) continue;
              const i = (y * 80 + x) * 4;
              if (pixels[i] > pixels[i + 2] * 1.35 && pixels[i] > 68) tissue++;
              if (pixels[i] < pixels[i + 2] && pixels[i] < 65) shade++;
              if (pixels[i + 1] > pixels[i] * 1.07 && pixels[i + 1] > 100 && pixels[i + 2] > 95) teal++;
            }
          return { tissue, shade, teal };
        },
        (await heart.screenshot()).toString("base64"),
      );
    const inside = await colors();
    assert.ok(inside.tissue > 120 && inside.shade > 125, JSON.stringify(inside));
    const ml = async (n: number) => {
      await rail.fill(String(n));
      await p.locator('canvas[data-beat][data-signal-at="' + n / 1000 + '"]').waitFor();
      const text = await p.locator("[data-ventricle]").innerText();
      return Number(text.match(/(\d+) mL/)?.[1]);
    };
    assert.ok((await ml(317)) < (await ml(364)));
    assert.ok((await ml(402)) > (await ml(465)));
    for (const [n, label, kind, target] of [
      [337, "right heart", "chambers", "rv"],
      [427, "right heart", "chambers", "rv"],
      [342, "hepatic veins", "caval-return", "hepatic"],
      [433, "lung vessels", "lung-loop", "trunk"],
      [528, "lung vessels", "lung-loop", "la"],
      [520, "left heart", "chambers", "lv"],
      [688, "left heart", "chambers", "lv"],
    ] as const) {
      await rail.fill(String(n));
      await p.locator('canvas[data-beat][data-signal-at="' + n / 1000 + '"]').waitFor();
      const phase = await cv.getAttribute("data-beat");
      if (kind === "chambers") {
        await p.waitForTimeout(340);
        const seen = await colors();
        assert.ok(
          seen.teal > 60 && seen.tissue > 520 && seen.shade > 125,
          "signal in blood, surrounding tissue and open background at " + n + " " + JSON.stringify(seen),
        );
      }
      await click("Enter " + label);
      await p.locator('canvas[data-tissue="' + kind + '"][data-target="' + target + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-beat"), phase);
      if (kind === "chambers") {
        const slider = p.getByLabel("Open the heart wall");
        assert.equal(await slider.inputValue(), n === 427 ? "62" : n === 688 ? "77" : "93");
      }
      await click("Back to insulin route");
      await p.locator('canvas[data-beat][data-signal-at="' + n / 1000 + '"]').waitFor();
      assert.equal(await cv.getAttribute("data-beat"), phase);
      assert.equal(await cv.getAttribute("data-camera"), pose);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    }
  }
  {
    // Stay on the fitted passage, meet the sample and return through
    // the same transverse selection. Buttons and actual geometry agree.
    await p.goto(
      url + "?case=meal&food=mixed&dose=75&t=120&organ=gut&view=colon-path~large&later=720&still=1",
    );
    await ready();
    const cv = p.locator('canvas[data-tissue="colon-path"][data-camera]'),
      time = p.getByLabel("Time after meal");
    await cv.waitFor();
    await click("Transverse");
    const cut = p.getByLabel("Open the large intestine");
    await cut.fill("81");
    const home = await cv.getAttribute("data-camera");
    await click("Ride inside");
    const travel = p.getByLabel("Travel along the sample");
    await travel.waitFor();
    await p.locator('canvas[data-extent="in-colon"]').waitFor();
    await heading("Inside the transverse colon");
    const pose = await cv.getAttribute("data-camera");
    assert.notEqual(pose, home);
    const box = (await cv.boundingBox())!;
    const xy: [number, number] = [box.x + box.width * 0.5, box.y + box.height * 0.72];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...xy);
    else await p.mouse.click(...xy);
    await p
      .locator('canvas:is([data-target="sample"],[data-target="fibre"],[data-target="fluid"])')
      .waitFor({ timeout: 6000 });
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Folds");
    await p.locator('canvas[data-target="folds"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Lining");
    await travel.fill("37");
    await click("Microbes");
    await p.locator('canvas[data-tissue="flora"]').waitFor();
    await click("Butyrate");
    await click("Remove fibre");
    await click("Inside colon");
    await p.locator('canvas[data-target="lining"][data-extent="in-colon"]').waitFor();
    assert.equal(await travel.inputValue(), "37");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await time.inputValue(), "720");
    assert.equal(await p.getByRole("button", { name: "Fibre", exact: true }).count(), 0);
    await click("Lining");
    await time.fill("240");
    assert.equal(await p.getByRole("button", { name: "Fluid", exact: true }).count(), 0);
    await time.fill("480");
    await p.waitForTimeout(260);
    const location = p.locator(".colonLocator circle");
    const where = await location.getAttribute("cx");
    const early = await cv.screenshot();
    await time.fill("1000");
    await p.waitForTimeout(260);
    assert.notEqual(await location.getAttribute("cx"), where);
    assert.ok(!early.equals(await cv.screenshot()));
    await click("Fluid");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const qs = new URL(href).searchParams;
    assert.equal(qs.get("cut"), "37");
    assert.equal(qs.get("angle"), "in-colon");
    assert.equal(qs.get("fibre"), "0");
    await p.goto(href);
    await ready();
    await p.locator('canvas[data-target="fluid"][data-extent="in-colon"]').waitFor();
    assert.equal(await time.inputValue(), "1000");
    assert.equal(await travel.inputValue(), "37");
    await click("Return to colon overview");
    await p.locator('canvas[data-target="transverse"]').waitFor();
    await cut.fill("67");
    await click("Ride inside");
    await time.fill("1280");
    await click("Whole colon");
    // Both views reuse the same canvas. Wait for the outside frame
    // before comparing the exact camera and the retained opening.
    await p.locator('canvas[data-tissue="colon-path"][data-extent="surface"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), home);
    assert.equal(await cut.inputValue(), "67");
    assert.equal(await time.inputValue(), "1280");
  }
  {
    // Pick real folded surfaces, switch from the far side of the tuft to the
    // overlying cell and return at both magnifications without camera drift.
    await p.goto(url + "?case=drink&dose=600&t=45&organ=kidneys&view=nephron~kidney~filter");
    await ready();
    const cv = p.locator('canvas[data-tissue="glomerulus"][data-camera]');
    await click("Glomerulus");
    await cv.waitFor();
    const pose = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    const xy: [number, number] = [box.x + box.width * 0.5, box.y + box.height * 0.5];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...xy);
    else await p.mouse.click(...xy);
    await p.locator('canvas:is([data-target^="loop-"],[data-target^="cell-"])').waitFor({ timeout: 7000 });
    const cells = p.getByLabel("Wrapping cell");
    await cells.selectOption("1");
    await heading("Podocyte 1");
    await click("Under cell");
    await heading("Loops by cell 1");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Show cell");
    await p.locator('canvas[data-target="cell-1"]').waitFor();
    const cut = p.getByLabel("Open Bowman’s capsule");
    await cut.fill("84");
    await click("Filter wall");
    await click("At the slit");
    await p.locator('canvas[data-extent="renal-slit"]').waitFor();
    await click("Back to filter");
    await p.locator('canvas[data-target="cell-1"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await cut.inputValue(), "84");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(href);
    await ready();
    await cv.waitFor();
    assert.equal(await cells.inputValue(), "1");
    await click("Filtrate");
    await heading("Filtrate");
    await click("Back to nephron");
    await p.locator('canvas[data-tissue="nephron"][data-target="filter"]').waitFor();
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=45&organ=kidneys&view=glomerulus~nephron!kidney!filter");
    await ready();
    await click("See blood");
    const cv = p.locator('canvas[data-extent="filter-blood"]');
    await cv.waitFor();
    const pose = await cv.getAttribute("data-camera"),
      first = await cv.screenshot();
    await p.waitForTimeout(400);
    assert.ok(!first.equals(await cv.screenshot()));
    const box = (await cv.boundingBox())!;
    const scale = box.height / 422;
    const xy: [number, number] = [box.x + box.width / 2 + 149 * scale, box.y + box.height * 0.39];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...xy);
    else await p.mouse.click(...xy);
    await p.locator('canvas[data-target="inlet"]').waitFor({ timeout: 5500 });
    await click("Blood out");
    await p.locator('canvas[data-target="exit"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Freeze motion");
    await p.waitForTimeout(260);
    const frozen = await cv.screenshot();
    await p.waitForTimeout(300);
    assert.ok(frozen.equals(await cv.screenshot()));
    const cut = p.getByLabel("Open Bowman’s capsule");
    await cut.fill("60");
    await p.waitForTimeout(250);
    assert.ok(!frozen.equals(await cv.screenshot()));
    await cut.fill("100");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(href);
    await ready();
    await cv.waitFor();
    assert.equal(await cv.getAttribute("data-target"), "exit");
    await click("Full filter");
    await cv.waitFor({ state: "detached" });
    await p.locator('canvas[data-tissue="glomerulus"][data-target="exit"]').waitFor();
  }
  {
    await p.goto(url + "?case=drink&dose=600&t=48&organ=kidneys&view=nephron~kidney");
    await ready();
    const n = p.locator('canvas[data-tissue="nephron"]'),
      cut = p.getByLabel("Open nephron");
    await n.waitFor();
    await cut.fill("78");
    const pose = await n.getAttribute("data-camera");
    await click("Glomerulus");
    await click("Filtrate");
    await click("To tubule");
    await p.locator('canvas[data-target="proximal"]').waitFor();
    assert.equal(await cut.inputValue(), "78");
    assert.equal(await n.getAttribute("data-camera"), pose);
    await click("Glomerulus");
    await p.locator('canvas[data-tissue="glomerulus"][data-target="fluid"]').waitFor();
    await click("Blood out");
    await click("See blood");
    await click("To vessels");
    await p.locator('canvas[data-tissue="nephron"][data-target="blood"]').waitFor();
    assert.equal(await n.getAttribute("data-camera"), pose);
    await click("Glomerulus");
    await p.locator('canvas[data-tissue="glomerulus"][data-target="exit"]').waitFor();
    await click("Back to nephron");
    await p.locator('canvas[data-tissue="nephron"][data-target="blood"]').waitFor();
    assert.equal(await cut.inputValue(), "78");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&organ=kidneys&view=proximal~nephron!kidney!proximal&angle=brush-crossing&pose=0,.04495,.999,0,0,0&phase=.31&still=1",
    );
    await ready();
    const cv = p.locator('canvas[data-extent="brush-crossing"]');
    await cv.waitFor();
    const phase = p.getByLabel("Follow filtered glucose");
    const rate = p.getByRole("group", { name: "Glucose entering the tubules" });
    const read = async () => parseFloat(await rate.locator("b").innerText());
    assert.equal(await phase.inputValue(), "31");
    const camera = await cv.getAttribute("data-camera"),
      box = (await cv.boundingBox())!;
    const xy: [number, number] = [
      box.x + box.width / 2 - (1.65 * box.height) / 40,
      box.y + box.height * (0.5 - 6 / 40),
    ];
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(...xy);
    else await p.mouse.click(...xy);
    await p
      .locator('canvas:is([data-target="glucose"],[data-target="entry"],[data-target="sodium"])')
      .waitFor({ timeout: 6000 });
    await click("GLUT2");
    await p.locator('canvas[data-target="export"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), camera);
    await click("GLUT2");
    await p.locator('canvas[data-target=""]').waitFor();
    const base = await read(),
      before = await cv.screenshot();
    await click("Half insulin response");
    await ready();
    await click("Usual response");
    await ready();
    await p.getByRole("button", { name: "Half insulin response", exact: true }).first().waitFor();
    assert.equal(await read(), base);
    await click("Half insulin response");
    await ready();
    await p.getByRole("button", { name: "Usual response", exact: true }).first().waitFor();
    assert.ok((await read()) > base);
    assert.ok(!before.equals(await cv.screenshot()));
    assert.equal(await phase.inputValue(), "31");
    await phase.fill("66");
    await click("Sodium");
    await p.locator('canvas[data-target="sodium"]').waitFor();
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(href);
    await ready();
    await cv.waitFor();
    assert.equal(await phase.inputValue(), "66");
    assert.equal(await cv.getAttribute("data-target"), "sodium");
    await click("Back to nephron");
    await p.locator('canvas[data-target="proximal"]').waitFor();
    await click("Recover glucose");
    await cv.waitFor();
    assert.equal(await phase.inputValue(), "66");
  }
  {
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&trace=glucose&compare=sensitivity");
    await ready();
    const canvas = p.locator(".bodyScene canvas[data-camera]");
    await canvas.waitFor();
    const time = p.getByLabel("Experiment time");
    const pose = await canvas.getAttribute("data-camera");
    await click("Body inputs");
    await click("Meal samples");
    const record = p.getByRole("group", { name: "Fictional meal samples" });
    assert.match(await record.innerText(), /No insulin result/);
    await click("Read 90 minute sample");
    assert.match(await record.innerText(), /Glucose missing/);
    await click("Visit 90 min");
    const points = p.locator(".sampleMeasure");
    assert.equal(await points.count(), 4);
    assert.equal(await time.inputValue(), "180");
    assert.match(await p.locator(".testedNow").innerText(), /Missing/);
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    await points.nth(1).click();
    assert.equal(await time.inputValue(), "60");
    await p.getByRole("button", { name: /Visit sample at 60 minutes/ }).click();
    assert.equal(await time.inputValue(), "120");
    assert.match(await p.locator(".testedNow").innerText(), /137/);
    assert.match(await p.locator(".readout strong").first().innerText(), /157.2/);
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const q = new URL(href).searchParams;
    assert.equal(q.get("compare"), "sensitivity");
    assert.equal(q.get("samples"), "meal");
    await p.goto(href);
    await ready();
    await points.first().waitFor();
    await click("Body inputs");
    await click("Hide samples");
    assert.equal(await points.count(), 0);
    assert.equal(await time.inputValue(), "120");
    for (const dose of [80, 90]) {
      await p.goto(url + "?case=meal&dose=" + dose + "&food=mixed&t=120&trace=glucose&samples=meal");
      await ready();
      assert.equal(await points.count(), 0);
    }
    await click("Body inputs");
    await click("Meal samples");
    await p.getByRole("link", { name: "Open 75 g meal" }).click();
    await ready();
    await points.first().waitFor();
    assert.equal(await time.inputValue(), "120");
  }
  {
    // The in-place shortcuts preserve an active, non-default meal.
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=60&t=45&compare=sensitivity&organ=kidneys&scope=body&still=1&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    await p.locator("canvas[data-preview=kidneys]").waitFor();
    await click("Go inside · Recover glucose");
    await p.locator("canvas[data-extent=brush-crossing]").waitFor();
    const minute = () => new URL(p.url()).searchParams.get("t");
    assert.equal(minute(), "45");
    await click("Explore Kidneys activities");
    const explorer = p.locator(".explorer.fromSelection");
    const here = explorer.locator(".destination[aria-current=location]");
    await here.locator("[data-scene=kidneys-proximal]").waitFor();
    await explorer.getByRole("button", { name: /Watch blood cross the glomerulus/ }).click();
    await p.locator("canvas[data-tissue=glomerulus]").waitFor();
    assert.equal(minute(), "45");
    const query = new URL(p.url()).searchParams;
    assert.equal(query.get("compare"), "sensitivity");
    assert.equal(query.get("dose"), "60");
    await click("Back to body");
    await p.locator("canvas[data-preview=kidneys]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "45");
    await p.goto(
      url + "?case=meal&food=mixed&dose=60&t=45&organ=gut&view=colon-path~large~ascending&later=360&still=1",
    );
    await ready();
    const clock = p.getByLabel("Time after meal");
    const pick = async (name: RegExp) => {
      await click("Explore Colon activities");
      await explorer.getByRole("button", { name }).click();
    };
    await pick(/Ride inside the colon/);
    await p.locator("canvas[data-extent=in-colon]").waitFor();
    assert.equal(await clock.inputValue(), "360");
    await clock.fill("870");
    await click("Explore Colon activities");
    await here.locator("[data-scene=gut-ride]").waitFor();
    await explorer.getByRole("button", { name: /See the whole colon in motion/ }).click();
    await p.locator("canvas[data-target=ascending]").waitFor();
    assert.equal(await clock.inputValue(), "870");
    await click("Explore");
    await p.getByLabel("Browse by area").selectOption("Kidneys");
    const link = await p
      .locator(".explorer a.destination")
      .filter({ hasText: "Recover glucose in the kidney" })
      .getAttribute("href");
    assert.ok(link);
    await p.goto(new URL(link, url).href);
    await ready();
    await p.locator("canvas[data-extent=brush-crossing]").waitFor();
    assert.equal(minute(), "120");
    assert.equal(await p.getByLabel("Follow filtered glucose").inputValue(), "31");
  }
  {
    // Four branches reuse the surface clock. Click on the blood and
    // stretch the cut independently of the camera, beat and body time.
    await p.goto(url + "?case=run&dose=60&t=48&organ=heart&view=surface~lad&beat=.64&still=1");
    await ready();
    const beat = p.getByLabel("Scrub one heartbeat"),
      canvas = p.locator(".bodyScene canvas");
    await p.locator("canvas[data-beat='0.64'][data-part='surface~lad']").waitFor();
    const camera = () => canvas.getAttribute("data-camera"),
      home = await camera();
    const cut = p.getByLabel("Open the coronary artery");
    await click("Open branch");
    await p.locator("canvas[data-extent=coronary-bend][data-beat='0.64']").waitFor();
    await p.waitForTimeout(400);
    assert.equal(await beat.inputValue(), "640");
    const pose = await camera();
    assert.notEqual(pose, home);
    const box = (await canvas.boundingBox())!,
      x = box.x + box.width / 2,
      y = box.y + box.height * 0.52;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=blood]").waitFor({ timeout: 4000 });
    await click("Muscle");
    await p.locator("canvas[data-target=muscle]").waitFor();
    assert.equal(await camera(), pose);
    await cut.fill("59");
    await beat.fill("240");
    await p.locator("canvas[data-beat='0.24'][data-wall-opening='59']").waitFor();
    await click("On heart");
    await p.locator('canvas[data-part="surface~lad"]').waitFor();
    assert.equal(await camera(), home);
    for (const [name, key] of [
      ["right artery", "right-coronary"],
      ["circumflex", "circumflex"],
      ["left main", "left-main"],
    ]) {
      await click("Locate " + name);
      const surface = p.locator('canvas[data-part="surface~' + key + '"]');
      await surface.waitFor();
      assert.equal(await camera(), home);
      await click("Open branch");
      await cut.waitFor();
      await p.locator("canvas[data-extent=coronary-bend]").waitFor();
      assert.equal(await beat.inputValue(), "240");
      assert.equal(await cut.inputValue(), "59");
      assert.ok(new URL(p.url()).searchParams.get("view")?.includes("!" + key));
      await click("On heart");
      await surface.waitFor();
    }
    await click("Open branch");
    await click("Lining");
    await p.locator("canvas[data-target=lining]").waitFor();
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("beat"), "0.24");
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-extent=coronary-bend][data-target=lining]").waitFor();
    assert.equal(await cut.inputValue(), "59");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await click("Play beat");
    await p.waitForFunction(
      () => document.querySelector(".bodyScene canvas")?.getAttribute("data-beat") !== "0.24",
    );
    await click("Pause beat");
    await p.waitForTimeout(350);
    const paused = await beat.inputValue();
    await p.waitForTimeout(240);
    assert.equal(await beat.inputValue(), paused);
  }
  {
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=heart&view=coronary-slice~surface!lad&beat=.64&still=1&compare=ldl",
    );
    await ready();
    const c = p.locator("canvas[data-extent=coronary-bend]");
    await c.waitFor();
    await p.waitForTimeout(510);
    const frame = () => c.getAttribute("data-camera");
    const home = await frame(),
      pose = await c.boundingBox();
    const fast = p.getByRole("group", { name: "Local narrowing example" }),
      toggle = fast.locator("button");
    const numbers = async () => fast.locator("b").allInnerTexts();
    const time = p.getByLabel("Experiment time");
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    assert.deepEqual(await numbers(), ["100%", "100%"]);
    assert.equal(await p.getByRole("button", { name: "Plaque", exact: true }).count(), 0);
    const before = await c.screenshot();
    await toggle.click();
    await p.getByRole("button", { name: "Plaque", exact: true }).waitFor();
    assert.deepEqual(await numbers(), ["16%", "64%"]);
    await p.waitForTimeout(380);
    assert.equal(await frame(), home);
    assert.deepEqual(await c.boundingBox(), pose);
    assert.ok(!before.equals(await c.screenshot()));
    assert.equal(new URL(p.url()).searchParams.get("compare"), "ldl");
    const x = pose!.x + pose!.width * 0.488,
      y = pose!.y + pose!.height * 0.562;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.waitForTimeout(260);
    assert.equal(await c.getAttribute("data-target"), "plaque");
    assert.equal(await frame(), home);
    await click("Cap");
    await c.and(p.locator("canvas[data-target=cap]")).waitFor();
    await time.fill("0");
    await p.waitForTimeout(210);
    assert.deepEqual(await numbers(), ["16%", "100%"]);
    assert.equal(await p.getByLabel("Scrub one heartbeat").inputValue(), "640");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(href).searchParams.get("view"), "coronary-slice~surface!lad~cap~narrow");
    await p.goto(href);
    await ready();
    await c.waitFor();
    assert.deepEqual(await numbers(), ["16%", "100%"]);
    await toggle.click();
    await p.locator("canvas[data-target='']").waitFor();
    assert.deepEqual(await numbers(), ["100%", "100%"]);
    await click("On heart");
    await p.locator('canvas[data-part="surface~lad"]').waitFor();
    assert.equal(await time.inputValue(), "0");
  }
  {
    // Travel follows the actual narrowed lumen without moving the body clock.
    await p.goto(
      url + "?case=run&dose=60&t=48&organ=heart&view=coronary-slice~surface!lad~~narrow&beat=.64&still=1",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas");
    const cut = p.getByLabel("Open the coronary artery"),
      go = p.getByLabel("Travel along the coronary artery");
    const beat = p.getByLabel("Scrub one heartbeat"),
      test = p.locator(".branchExample button");
    const where = () => cv.getAttribute("data-camera");
    await p.locator("canvas[data-extent=coronary-bend][data-beat='0.64']").waitFor();
    await cut.fill("71");
    await p.waitForTimeout(360);
    const home = await where();
    await click("Ride inside");
    await p.locator("canvas[data-extent=coronary-stream]").waitFor();
    await go.fill("36");
    await p.waitForTimeout(450);
    const pose = await where();
    assert.notEqual(home, pose);
    const narrow = await cv.screenshot();
    await test.click();
    await p.waitForTimeout(350);
    assert.equal(await go.inputValue(), "36");
    assert.equal(await where(), pose);
    assert.equal(await beat.inputValue(), "640");
    assert.ok(!narrow.equals(await cv.screenshot()));
    await test.click();
    await go.fill("100");
    await p.waitForTimeout(320);
    assert.ok(!narrow.equals(await cv.screenshot()));
    await go.fill("50");
    const rect = (await cv.boundingBox())!,
      x = rect.x + rect.width * 0.24,
      y = rect.y + rect.height * 0.46;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas:is([data-target=blood],[data-target=lining])").waitFor({ timeout: 5500 });
    assert.equal(await where(), pose);
    await click("Open wall");
    await p.locator("canvas[data-extent=coronary-bend]").waitFor();
    assert.equal(await cut.inputValue(), "71");
    assert.equal(await where(), home);
    await click("Ride inside");
    await go.waitFor();
    assert.equal(await go.inputValue(), "50");
    await beat.fill("360");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const keep = new URL(href).searchParams;
    assert.equal(keep.get("angle"), "coronary-stream");
    assert.equal(keep.get("t"), "48");
    assert.ok(keep.get("view")?.endsWith("~through-narrow"));
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-extent=coronary-stream][data-beat='0.36']").waitFor();
    assert.equal(await go.inputValue(), "50");
    assert.equal(await test.getAttribute("aria-pressed"), "true");
    await click("On heart");
    await p.locator('canvas[data-part="surface~lad"]').waitFor();
    assert.equal(await beat.inputValue(), "360");
  }
  {
    // Carry this artery and its local what-if to muscle and back. The
    // moving mark remains on the cell, and the clock survives a reload.
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=coronary-slice~surface!lad~~through-narrow&beat=.64&still=1&angle=coronary-stream&pose=0,0,1,0,0,0&cut=28",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      phase = p.getByLabel("Scrub one heartbeat");
    const test = p.locator(".branchExample button"),
      go = p.getByLabel("Travel along the coronary artery");
    const where = () => cv.getAttribute("data-camera");
    await go.fill("41");
    await phase.fill("940");
    await click("To muscle");
    await p.locator("canvas[data-extent=coronary-bed][data-beat='0.94']").waitFor();
    await p.waitForTimeout(450);
    const home = await where(),
      narrow = await cv.screenshot();
    const box = (await test.boundingBox())!,
      area = (await p.locator(".bedParts").boundingBox())!;
    assert.ok(box.y + box.height <= area.y + 2);
    assert.match(await p.locator(".branchExample").innerText(), /64%/);
    await test.click();
    await p.waitForTimeout(450);
    assert.ok(!narrow.equals(await cv.screenshot()));
    assert.equal(await where(), home);
    assert.equal(await phase.inputValue(), "940");
    await test.click();
    await p.waitForTimeout(280);
    const r = (await cv.boundingBox())!,
      x = r.x + 0.5 * r.width,
      y = r.y + 0.5 * r.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=myocardium]").waitFor({ timeout: 5400 });
    assert.equal(await where(), home);
    await p.locator(".bedParts button").filter({ hasText: "Red cell" }).click();
    await p.locator("canvas[data-target=erythrocyte]").waitFor();
    await click("To artery");
    await go.waitFor();
    assert.equal(await go.inputValue(), "41");
    assert.equal(await phase.inputValue(), "940");
    await click("To muscle");
    await test.click();
    await phase.fill("360");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const keep = new URL(href).searchParams;
    assert.equal(keep.get("angle"), "coronary-bed");
    assert.equal(keep.get("t"), "48");
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-extent=coronary-bed][data-beat='0.36']").waitFor();
    assert.equal(await test.getAttribute("aria-pressed"), "false");
    await click("To artery");
    await go.waitFor();
    assert.equal(await test.getAttribute("aria-pressed"), "false");
    await click("On heart");
    await p.locator('canvas[data-part="surface~lad"]').waitFor();
    assert.equal(await phase.inputValue(), "360");
  }
  {
    // Follow the same recording to the replay and preserve a missing
    // reading across the switch to the independently observed surface.
    await p.goto(url + "?case=drink&dose=550&t=94&organ=stomach&view=cutaway~~entry&still=1");
    await ready();
    const panel = p.locator("dialog.inputsPanel");
    await click("Body inputs");
    await click("Reflux inputs");
    await panel.locator(".probeChoice").waitFor();
    assert.equal(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth), true);
    const trace = panel.getByLabel("Choose a pH sample");
    assert.equal(await trace.inputValue(), "24");
    await click("Symptom");
    assert.equal(await trace.count(), 0);
    await click("pH only");
    await trace.fill("14");
    await click("+ Endoscopy");
    assert.equal(await trace.inputValue(), "14");
    await click("Inspect esophagus");
    const cv = p.locator('canvas[data-tissue="reflux"]');
    await p.locator("canvas[data-esophagus=finding]").waitFor();
    const ph = p.locator(".acidTrace b"),
      local = p.getByLabel("Reflux event");
    assert.equal(await ph.innerText(), "2.6");
    assert.equal(await local.inputValue(), "35");
    const pose = await cv.getAttribute("data-camera");
    const samples = p.getByLabel("Choose a pH sample");
    await samples.scrollIntoViewIfNeeded();
    const box = (await samples.boundingBox())!,
      x = box.x + box.width * 0.6,
      y = box.y + box.height * 0.45;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    assert.equal(await ph.innerText(), "2.7");
    assert.equal(await local.inputValue(), "60");
    await samples.press("ArrowRight");
    assert.equal(await local.inputValue(), "65");
    await local.fill("63");
    assert.match(await p.locator(".probeValue").innerText(), /Between samples/);
    await click("Body inputs");
    await panel.locator(".probeChoice").waitFor();
    await click("pH only");
    await trace.fill("34");
    await click("Inspect esophagus");
    await p.locator("canvas[data-esophagus=probe]").waitFor();
    assert.equal(await ph.innerText(), "No sample");
    assert.equal(await local.inputValue(), "85");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Back to cutaway");
    await p.locator("canvas[data-target=entry]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "94");
    await p.goto(url + "?case=run&dose=60&t=48&still=1");
    await ready();
    await click("Body inputs");
    await click("Reflux inputs");
    await click("+ Endoscopy");
    await trace.fill("32");
    await panel.getByRole("link", { name: "Start meal replay" }).click();
    await ready();
    await p.locator("canvas[data-esophagus=finding]").waitFor();
    assert.equal(await ph.innerText(), "5.2");
    assert.equal(await local.inputValue(), "80");
  }
  {
    // Look across the same patch before and after the swallowing wave.
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=reflux~cutaway!!entry~~finding&still=1&angle=inlet-cut&pose=-.137,.171,1,0,0,0&phase=.6",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas"),
      where = () => cv.getAttribute("data-camera");
    const local = p.getByLabel("Reflux event"),
      cut = p.getByLabel("Open lower esophagus"),
      film = p.getByLabel("Look beneath the liquid");
    const record = p.getByLabel("Esophagus example");
    await cut.fill("83");
    await p.waitForTimeout(450);
    const before = await where();
    await click("Wall detail");
    await p.locator("canvas[data-extent=reflux-wall]").waitFor();
    await p.waitForTimeout(330);
    assert.equal(await local.inputValue(), "60");
    const pose = await where();
    assert.notEqual(pose, before);
    const box = (await cv.boundingBox())!,
      x = box.x + box.width * 0.5,
      y = box.y + box.height * 0.5;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=break]").waitFor({ timeout: 5500 });
    assert.equal(await where(), pose);
    await click("Break");
    await local.fill("35");
    await p.waitForTimeout(310);
    const gold = await cv.screenshot();
    await film.fill("97");
    await p.waitForTimeout(300);
    assert.ok(!gold.equals(await cv.screenshot()));
    await record.selectOption("probe");
    await p.locator("canvas[data-esophagus=probe]").waitFor();
    assert.equal(await local.inputValue(), "35");
    assert.equal(await where(), pose);
    assert.equal(await p.getByRole("button", { name: "Break", exact: true }).count(), 0);
    await click("Body inputs");
    await click("+ Endoscopy");
    await click("Inspect esophagus");
    await p.locator("canvas[data-esophagus=finding][data-extent=reflux-wall]").waitFor();
    assert.equal(await film.inputValue(), "97");
    await click("Section");
    await cut.waitFor();
    assert.equal(await cut.inputValue(), "83");
    assert.equal(await where(), before);
    await click("Wall detail");
    await film.waitFor();
    await click("Break");
    await local.fill("85");
    await p.waitForTimeout(400);
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const keep = new URL(href).searchParams;
    assert.ok(keep.get("view")?.endsWith("~break~finding-wall"));
    assert.equal(keep.get("t"), "48");
    await p.goto(href);
    await ready();
    await p.locator("canvas[data-target=break][data-extent=reflux-wall]").waitFor();
    assert.equal(await film.inputValue(), "97");
    assert.equal(await local.inputValue(), "85");
    assert.equal(await p.locator(".acidTrace b").innerText(), "No sample");
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=entry]").waitFor();
  }
  {
    // A raw vascular shell without its cycle would otherwise be a
    // mostly white frame in a saved view or an automatically captured tile.
    const pattern = "**/beat.worker*";
    let release!: () => void,
      requested = false;
    const permit = new Promise<void>((yes) => {
      release = yes;
    });
    await p.route(pattern, async (route) => {
      requested = true;
      await permit;
      await route.continue();
    });
    try {
      await p.goto(
        url + "?case=run&dose=60&t=48&beat=.24&still=1&organ=heart&view=lung-outlet~lung-loop!chambers!trunk",
        { waitUntil: "domcontentloaded" },
      );
      await p.locator(".bodyScene canvas").waitFor({ state: "attached" });
      await p.getByText("Preparing the heartbeat…", { exact: true }).waitFor({ timeout: 20500 });
      assert.ok(requested);
      assert.equal(await p.locator(".bodyScene").getAttribute("data-state"), "loading");
      assert.equal(await p.locator(".bodyScene canvas").getAttribute("data-camera"), null);
    } finally {
      release();
    }
    await p
      .locator('.bodyScene[data-state=ready] canvas[data-extent=lung-split][data-beat="0.24"]')
      .waitFor();
    await p.unroute(pattern);
  }
  {
    // An explicit example can show an abnormality. Local navigation
    // preserves the branch and the evidence in the body being explored.
    await p.goto(
      url + "?case=run&dose=70&t=37&compare=ldl&organ=heart&view=surface~right-coronary&beat=.64&still=1",
    );
    await ready();
    const dialog = p.locator(".explorer");
    const card = (key: string) =>
      dialog
        .locator(".destination")
        .filter({ has: p.locator('[data-scene="' + key + '"]') })
        .first();
    const query = () => new URL(p.url()).searchParams;
    const current = async () => {
      await click("Explore Heart activities");
      await dialog.waitFor();
    };
    const local = p.locator(".branchExample button");
    await current();
    const stream = card("heart-coronary-slice");
    await stream.click();
    await p.locator("canvas[data-extent=coronary-stream]").waitFor();
    assert.match(query().get("view")!, /surface!right-coronary~~through$/);
    assert.equal(await local.getAttribute("aria-pressed"), "false");
    assert.equal(query().get("compare"), "ldl");
    await local.click();
    await current();
    assert.equal(await stream.getAttribute("aria-current"), "location");
    await card("heart-coronary-bed").click();
    await p.locator("canvas[data-extent=coronary-bed]").waitFor();
    assert.equal(await local.getAttribute("aria-pressed"), "true");
    await click("To artery");
    await p.locator("canvas[data-extent=coronary-stream]").waitFor();
    assert.match(query().get("view")!, /surface!right-coronary~~through-narrow$/);
    assert.equal(query().get("dose"), "70");
    assert.equal(query().get("t"), "37");
    await p.goto(url + "?case=drink&dose=400&t=73&organ=stomach&view=reflux~cutaway!!entry~~symptom&still=1");
    await ready();
    const clock = p.getByLabel("Reflux event");
    await clock.fill("80");
    await click("Explore Esophagus activities");
    const patch = card("stomach-reflux-wall");
    await patch.click();
    await p.locator("canvas[data-extent=reflux-wall][data-esophagus=symptom]").waitFor();
    assert.equal(await p.getByRole("button", { name: "Break", exact: true }).count(), 0);
    assert.equal(await p.locator(".acidTrace b").count(), 0);
    assert.equal(await clock.inputValue(), "80");
    assert.equal(query().get("t"), "73");
    await click("Explore Esophagus activities");
    assert.equal(await patch.getAttribute("aria-current"), "location");
    await card("stomach-reflux").click();
    await p.locator("canvas[data-extent=inlet-cut][data-esophagus=symptom]").waitFor();
    await click("Explore");
    await p.getByLabel("Browse by area").selectOption("Stomach");
    const href = await patch.getAttribute("href");
    assert.ok(href);
    await p.goto(new URL(href, url).href);
    await ready();
    await p.locator("canvas[data-extent=reflux-wall][data-esophagus=finding]").waitFor();
    assert.equal(await clock.inputValue(), "60");
    await click("Explore");
    await p.getByLabel("Browse by area").selectOption("Heart");
    const from = await card("heart-coronary-bed").getAttribute("href");
    assert.ok(from);
    await p.goto(new URL(from, url).href);
    await ready();
    await p.locator("canvas[data-extent=coronary-bed][data-beat='0.94']").waitFor();
    assert.equal(await local.getAttribute("aria-pressed"), "true");
  }
  {
    // One tap to switch, a second tap on the current case changes settings.
    // Check the real hit area even when the screen barely fits the overview.
    const original = p.viewportSize()!;
    await p.setViewportSize({ width: 320, height: 640 });
    await p.goto(url + "?case=meal&food=mixed&dose=120&t=30&still=1");
    await ready();
    const switches = p.locator(".mobileExperiments");
    const active = switches.locator("button[aria-pressed=true]");
    const body = p.locator(".bodyScene canvas");
    const fits = async () => {
      await p.locator(".bodyScene[data-state=ready]").waitFor();
      const hits = await p.locator(".entryViews > button,.quick button").evaluateAll((btns) =>
        btns.flatMap((btn) => {
          const r = btn.getBoundingClientRect();
          const fits =
            r.width >= 40 &&
            r.height >= 40 &&
            r.left >= 0 &&
            r.right <= innerWidth &&
            r.top >= 0 &&
            r.bottom <= innerHeight &&
            [0.18, 0.82].every((f) =>
              btn.contains(document.elementFromPoint(r.x + f * r.width, r.y + r.height / 2)),
            ) &&
            Array.from(btn.querySelectorAll("strong, span")).every((child) => {
              const a = child.getBoundingClientRect();
              return a.left >= r.left - 1 && a.right <= r.right + 1;
            });
          return fits ? [] : [[btn.textContent, r.x, r.width, r.height, r.bottom]];
        }),
      );
      assert.equal(await switches.locator("button").count(), 4);
      assert.deepEqual(hits, []);
    };
    await fits();
    assert.match((await active.getAttribute("aria-label")) || "", /Mixed meal.*120 g carbs/);
    const before = await body.boundingBox();
    await p.locator(".bodyScene .tag[aria-label=Stomach]").click();
    await p.locator("canvas[data-preview=stomach]").waitFor();
    assert.deepEqual(await body.boundingBox(), before);
    assert.equal(await switches.count(), 0);
    await p.goto(url + "?case=meal&dose=75&t=48&still=1");
    await ready();
    for (const [name, c] of [
      ["Water", "drink"],
      ["Heat", "heat"],
      ["Exercise", "run"],
      ["Meal", "meal"],
    ]) {
      const target = switches.getByRole("button", { name: "Start " + name, exact: true });
      if (original.width < 711) await target.tap();
      else await target.click();
      await active.filter({ hasText: name }).waitFor();
      await ready();
      await p.waitForFunction((id) => new URL(location.href).searchParams.get("case") === id, c);
      await fits();
    }
    await p.setViewportSize({ width: 360, height: 800 });
    await fits();
    await p.setViewportSize({ width: 390, height: 825 });
    await fits();
    await active.click();
    await p.locator("#experiment.open").waitFor();
    const opts = await p.locator("#experiment .cases").boundingBox();
    assert.ok(opts && opts.y >= 0 && opts.y + opts.height <= 825);
    await click("Hide controls");
    assert.equal(await p.evaluate(() => scrollY), 0);
    await fits();
    await p.setViewportSize(original);
  }

  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&compare=ldl&organ=heart&view=coronary-slice~surface!right-coronary~~through-narrow&beat=.64&still=1&angle=coronary-stream&pose=0,0,1,0,0,0&cut=28",
    );
    await ready();
    const cv = p.locator("canvas[data-extent=coronary-stream][data-beat='0.64']");
    const bend = p.getByRole("link", { name: "Vary narrowing" }).first();
    await cv.waitFor();
    const pos = p.getByLabel("Travel along the coronary artery");
    await pos.fill("35");
    await p.waitForTimeout(460);
    const pose = await cv.getAttribute("data-camera");
    assert.match(await p.locator(".branchExample").innerText(), /64%/);
    await bend.click();
    const artery = p.locator('canvas[data-view="Artery"]');
    await artery.waitFor();
    const narrow = p.locator(p.viewportSize()!.width > 710 ? "#narrow" : "#localNarrow");
    await narrow.waitFor();
    await p.locator(".snapshot").filter({ hasText: "8:00" }).waitFor({ state: "attached" });
    assert.equal(await narrow.inputValue(), "60");
    assert.equal(await p.locator(".coronary h1").innerText(), "Right artery");
    assert.equal(await p.locator(".branchNumbers strong").first().innerText(), "16%");
    assert.match((await p.locator(".finding").textContent()) || "", /Straight model/);
    await narrow.fill("47");
    await p.waitForFunction(() => location.hash === "#artery/47/inside");
    await p.reload();
    await artery.waitFor();
    assert.equal(await narrow.inputValue(), "47");
    assert.equal(await p.locator(".branchNumbers strong").first().innerText(), "28.1%");
    await p.getByRole("link", { name: "Body" }).click();
    await ready();
    await cv.waitFor();
    await p.waitForTimeout(400);
    assert.equal(await pos.inputValue(), "35");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await p.locator(".branchExample button").getAttribute("aria-pressed"), "true");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    // Even a scan at an unspecified site must leave this local branch open.
    await p.goto(
      url +
        "?case=run&dose=60&t=48&compare=scan&organ=heart&view=coronary-slice~surface!lad&beat=.64&still=1",
    );
    await ready();
    await p.locator("canvas[data-extent=coronary-bend]").waitFor();
    await bend.click();
    await artery.waitFor();
    await narrow.waitFor();
    assert.equal(await narrow.inputValue(), "0");
    assert.match((await p.locator(".finding").textContent()) || "", /open branch/);
    assert.ok(await p.getByRole("button", { name: "Plaque", exact: true }).isDisabled());
  }

  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=smell-cells&phase=.808&cut=100&still=1&pose=.227,.618,.752,0,0,0&angle=cribriform",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const at = (zone: string) => p.locator("canvas[data-extent=" + zone + "]").waitFor();
    await at("cribriform");
    const pose = () => canvas.getAttribute("data-camera");
    const prior = await pose(),
      old = p.getByLabel("Scrub smell");
    const arrival = await old.inputValue();
    await click("To bulb");
    await at("smell-bulb");
    const slider = p.getByLabel("Scrub olfactory signal");
    await slider.fill("23");
    await p.waitForTimeout(530);
    const home = await pose(),
      env = await canvas.boundingBox();
    const active = await canvas.screenshot();
    await click("Pinch nose");
    await heading("No aroma");
    await p.waitForTimeout(260);
    assert.ok(!active.equals(await canvas.screenshot()));
    assert.equal(await slider.inputValue(), "23");
    assert.equal(await pose(), home);
    assert.deepEqual(await canvas.boundingBox(), env);
    await click("Open nose");
    await slider.fill("52");
    await click("At bulb");
    await at("bulb-detail");
    const open = p.getByLabel("Open the olfactory bulb");
    await open.fill("0");
    await p.waitForTimeout(470);
    const detail = await pose(),
      box = (await canvas.boundingBox())!;
    assert.notEqual(detail, home);
    if (p.viewportSize()!.width < 711)
      await canvas.tap({ position: { x: box.width * 0.5, y: box.height * 0.46 } });
    else await canvas.click({ position: { x: box.width * 0.5, y: box.height * 0.46 } });
    await p.locator("canvas[data-target=bulb]").waitFor({ timeout: 5000 });
    assert.equal(await pose(), detail);
    await open.fill("93");
    await click("Glomeruli");
    await p.locator("canvas[data-target=relay]").waitFor();
    assert.equal(await pose(), detail);
    assert.equal(await slider.inputValue(), "52");
    await click("Pinch nose");
    await click("Back to smell cells");
    await at("cribriform");
    assert.equal(await pose(), prior);
    assert.equal(await old.inputValue(), arrival);
    await p.getByRole("button", { name: "Open nose" }).waitFor();
    await click("To bulb");
    await at("bulb-detail");
    assert.equal(await open.inputValue(), "93");
    assert.equal(await slider.inputValue(), "52");
    await click("Tract");
    await slider.fill("77");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const keep = new URL(href).searchParams;
    assert.equal(keep.get("angle"), "bulb-detail");
    assert.equal(keep.get("phase"), "0.77");
    assert.equal(keep.get("t"), "48");
    assert.match(keep.get("view") || "", /pinched.*~tract/);
    await p.goto(href);
    await ready();
    await at("bulb-detail");
    assert.equal(await slider.inputValue(), "77");
    assert.equal(await open.inputValue(), "93");
    await click("Open nose");
    await p.locator("canvas[data-target=tract]").waitFor();
    await click("Back to smell cells");
    await click("Back to flavor");
    await p.getByLabel("Scrub flavor").waitFor();
    await p.getByRole("button", { name: "Pinch nose" }).waitFor();
  }

  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=smell-bulb~smell-cells&phase=.52&cut=100&still=1&pose=.178,.175,.969,0,0,0&angle=smell-bulb",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const at = (zone: string) => p.locator("canvas[data-extent=" + zone + "]").waitFor();
    await at("smell-bulb");
    const pose = () => canvas.getAttribute("data-camera");
    await click("Glomeruli");
    await click("At bulb");
    await at("bulb-detail");
    await p.waitForTimeout(450);
    const old = await pose();
    await click("One relay");
    await at("smell-relay");
    const slider = p.getByLabel("Scrub smell relay"),
      open = p.getByLabel("Reveal branches in the glomerulus");
    await slider.fill("39");
    await open.fill("100");
    await p.waitForTimeout(560);
    const shown = await canvas.screenshot(),
      pos = await pose();
    await click("Pinch nose");
    await heading("No signal from");
    await p.waitForTimeout(380);
    assert.notEqual(shown.compare(await canvas.screenshot()), 0);
    assert.equal(await pose(), pos);
    assert.equal(await slider.inputValue(), "39");
    await click("Open nose");
    const box = (await canvas.boundingBox())!;
    const hit = { position: { x: box.width * 0.498, y: box.height * 0.611 } };
    if (p.viewportSize()!.width < 711) await canvas.tap(hit);
    else await canvas.click(hit);
    await p.locator("canvas[data-target=contact]").waitFor({ timeout: 5000 });
    assert.equal(await pose(), pos);
    await click("Mitral cell");
    await slider.fill("68");
    await click("Output fiber");
    await slider.fill("84");
    assert.equal(await pose(), pos);
    await open.fill("58");
    await click("Pinch nose");
    await click("Back to bulb");
    await at("bulb-detail");
    assert.equal(await pose(), old);
    await p.locator("canvas[data-target=relay]").waitFor();
    assert.equal(await p.getByLabel("Scrub olfactory signal").inputValue(), "52");
    await p.getByRole("button", { name: "Open nose" }).waitFor();
    await click("One relay");
    await at("smell-relay");
    assert.equal(await slider.inputValue(), "84");
    assert.equal(await open.inputValue(), "58");
    await click("Tuft");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.match(new URL(href).searchParams.get("view") || "", /pinched.*~tuft/);
    await p.goto(href);
    await ready();
    await at("smell-relay");
    await click("Open nose");
    await p.locator("canvas[data-target=tuft]").waitFor();
    assert.equal(await slider.inputValue(), "84");
    assert.equal(await open.inputValue(), "58");
    await click("Back to bulb");
    await click("Back to smell cells");
    await click("Back to flavor");
    await p.getByRole("button", { name: "Pinch nose" }).waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=smell-relay~smell-bulb!smell-cells&phase=.39&cut=100&still=1&pose=.077,.069,.995,0,0,0&angle=smell-relay",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const at = (zone: string) => p.locator("canvas[data-extent=" + zone + "]").waitFor();
    await at("smell-relay");
    const pose = () => canvas.getAttribute("data-camera");
    await click("Nerve endings");
    await p.waitForTimeout(420);
    const prior = await pose();
    await click("At contact");
    await at("smell-contact");
    const slider = p.getByLabel("Scrub synaptic release"),
      open = p.getByLabel("Open the synaptic vesicle");
    await slider.fill("76");
    await open.fill("100");
    await p.waitForTimeout(520);
    const active = await canvas.screenshot(),
      near = await pose();
    await click("Hold packet");
    await heading("One vesicle held");
    await p.waitForTimeout(250);
    assert.ok(!active.equals(await canvas.screenshot()));
    assert.equal(await pose(), near);
    await slider.fill("18");
    const incoming = await canvas.screenshot();
    await click("Pinch nose");
    await heading("No incoming");
    await p.waitForTimeout(250);
    assert.ok(!incoming.equals(await canvas.screenshot()));
    assert.equal(await slider.inputValue(), "18");
    assert.equal(await pose(), near);
    await click("Open nose");
    await click("Let go");
    await slider.fill("56");
    const box = (await canvas.boundingBox())!;
    const hit = { position: { x: box.width * 0.5, y: box.height * 0.384 } };
    if (p.viewportSize()!.width < 711) await canvas.tap(hit);
    else await canvas.click(hit);
    await p.locator("canvas[data-target=gate]").waitFor({ timeout: 4600 });
    assert.equal(await pose(), near);
    await click("Hold packet");
    await click("Vesicle");
    await open.fill("73");
    await click("Pinch nose");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back to relay");
    await at("smell-relay");
    assert.equal(await pose(), prior);
    const params = new URL(href).searchParams;
    assert.match(params.get("view") || "", /pinched.*~sac~held/);
    assert.equal(params.get("t"), "48");
    await p.goto(href);
    await ready();
    await at("smell-contact");
    await p.locator("canvas[data-target=sac]").waitFor();
    assert.equal(await slider.inputValue(), "56");
    assert.equal(await open.inputValue(), "73");
    await p.getByRole("button", { name: "Let go" }).waitFor();
    await click("Back to relay");
    await at("smell-relay");
    await p.locator("canvas[data-target=contact]").waitFor();
    await click("Open nose");
    await click("At contact");
    await at("smell-contact");
    await p.getByRole("button", { name: "Hold packet" }).waitFor();
    assert.equal(await slider.inputValue(), "56");
    assert.equal(await open.inputValue(), "73");
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=taste-bud~flavor!chew%2521body!tongue!pinched&phase=.844&cut=100&still=1&pose=.176,.127,.976,0,0,0&angle=taste-bud",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const at = (zone: string) => p.locator("canvas[data-extent=" + zone + "]").waitFor();
    await at("taste-bud");
    await click("At nerve");
    await at("taste-fiber");
    await click("Sensory nerve");
    const pose = () => canvas.getAttribute("data-camera"),
      sweet = p.getByLabel("Scrub sweetness");
    const prior = await pose(),
      phase = await sweet.inputValue();
    await click("Follow taste nerve");
    await ready();
    await at("taste-path");
    const slider = p.getByLabel("Scrub taste pathway"),
      cut = p.getByLabel("Open the right jaw and temporal bone");
    await slider.fill("47");
    await cut.fill("100");
    await p.waitForTimeout(470);
    const active = await canvas.screenshot(),
      before = await pose();
    await click("Hold ATP");
    await heading("A quiet taste fiber");
    await p.waitForTimeout(260);
    assert.ok(!active.equals(await canvas.screenshot()));
    assert.equal(await pose(), before);
    await click("Restore ATP");
    await click("At ear");
    await at("taste-ear");
    const near = await pose();
    assert.notEqual(near, before);
    await click("Chorda tympani");
    await p.locator("canvas[data-target=chorda]").waitFor();
    assert.equal(await pose(), near);
    await slider.fill("75");
    await click("Facial nerve");
    await cut.fill("92");
    await click("Hold ATP");
    await click("Back to taste bud");
    await at("taste-fiber");
    assert.equal(await pose(), prior);
    assert.equal(await sweet.inputValue(), phase);
    await p.locator("canvas[data-target=fiber]").waitFor();
    await p.getByRole("button", { name: "Restore ATP" }).waitFor();
    await click("Follow taste nerve");
    await ready();
    await at("taste-ear");
    assert.equal(await cut.inputValue(), "92");
    assert.equal(await slider.inputValue(), "75");
    await click("Brainstem");
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    const saved = new URL(href).searchParams;
    assert.equal(saved.get("angle"), "taste-ear");
    assert.equal(saved.get("t"), "48");
    assert.match(saved.get("view") || "", /pinched.*held.*~stem/);
    await p.goto(href);
    await ready();
    await at("taste-ear");
    await click("Restore ATP");
    await p.locator("canvas[data-target=stem]").waitFor();
    await click("Whole route");
    await at("taste-path");
    assert.equal(await slider.inputValue(), "75");
    await click("Back to taste bud");
    await click("Back to flavor");
    await p.getByRole("button", { name: "Open nose" }).waitFor();
  }
  {
    await p.goto(url + "?case=meal&food=mixed&dose=60&t=75&still=1");
    await ready();
    const search = p.getByLabel("Search activities");
    const picker = p.getByLabel("Inspect an organ");
    const area = () => picker.evaluate((el: HTMLSelectElement) => el.selectedOptions[0]?.textContent);
    await click("Explore");
    await click("This experiment");
    await p.getByLabel("Browse by area").selectOption("Taste & smell");
    const all = p.locator(".explorer .destination");
    assert.equal(await all.count(), 7);
    await search.fill("chorda");
    await all.filter({ hasText: "Follow taste to the brainstem" }).click();
    const path = p.getByLabel("Scrub taste pathway");
    await path.waitFor();
    await ready();
    assert.equal(await area(), "Taste nerve");
    await click("Hold ATP");
    await click("Explore Taste nerve activities");
    const list = p.locator(".explorer.fromSelection");
    await list
      .locator(".destination[aria-current=location]")
      .filter({ hasText: /Follow taste/ })
      .waitFor();
    await list.getByRole("button", { name: /Inside a taste bud/ }).click();
    await p.getByLabel("Scrub sweetness").waitFor();
    await p.getByRole("button", { name: "Restore ATP" }).waitFor();
    await click("Explore Tongue activities");
    await list.getByRole("button", { name: /Follow taste to the brainstem/ }).click();
    await path.waitFor();
    await p.getByRole("button", { name: "Restore ATP" }).waitFor();
    await click("Explore Taste nerve activities");
    await list.getByRole("button", { name: /Open the olfactory bulb/ }).click();
    await p.getByLabel("Scrub olfactory signal").waitFor();
    await ready();
    await p.getByRole("button", { name: "Pinch nose" }).waitFor();
    assert.equal(await area(), "Olfactory bulb");
    await click("Pinch nose");
    await click("Explore Olfactory bulb activities");
    await list.getByRole("button", { name: /Where smell changes cells/ }).click();
    await p.getByLabel("Scrub smell relay").waitFor();
    await p.getByRole("button", { name: "Open nose" }).waitFor();
    await click("Explore Olfactory bulb activities");
    await list.getByRole("button", { name: /Watch a smell signal cross a gap/ }).click();
    await p.getByLabel("Scrub synaptic release").waitFor();
    assert.equal(await area(), "Smell synapse");
    await click("Expand anatomy");
    const label = await p
      .getByLabel("Change anatomy")
      .evaluate((el: HTMLSelectElement) => el.selectedOptions[0].textContent);
    assert.equal(label, "Smell synapse");
    await click("Restore panels");
    await p.getByRole("button", { name: "Open nose" }).waitFor();
    const q = new URL(p.url()).searchParams;
    assert.equal(q.get("t"), "75");
    assert.equal(q.get("dose"), "60");
    assert.equal(q.get("food"), "mixed");
    assert.equal(q.get("case"), "meal");
    await click("Explore Smell synapse activities");
    await list.getByRole("button", { name: /Taste with your nose pinched/ }).click();
    await p.getByLabel("Scrub flavor").waitFor();
    await p.getByRole("button", { name: "Open nose" }).waitFor();
  }
  {
    // Wide inspection leaves both the chamber dial and local selections usable.
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=heart&view=chambers&beat=.775&still=1&angle=in-lv-mitral&cut=93&pose=0.498348,-0.496996,0.710383,0,0,0",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const menu = p.getByLabel("Inspect a heart structure"),
      beat = p.getByLabel("Scrub one heartbeat");
    await click("Expand anatomy");
    await p.waitForTimeout(410);
    await menu.selectOption("mitral-inner");
    await beat.fill("777");
    await click("Other side");
    await p.locator('canvas[data-camera^="-6.000,-12.000"]').waitFor();
    await click("Restore panels");
    assert.equal(await menu.inputValue(), "mitral-inner");
    assert.equal(await beat.inputValue(), "777");
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=smell-contact~smell-relay!smell-bulb%2521smell-cells!contact&phase=.556&cut=100&still=1&pose=.071,.064,.995,0,0,0&angle=smell-contact",
    );
    await ready();
    await click("Expand anatomy");
    await p.waitForTimeout(470);
    const box = (await canvas.boundingBox())!;
    assert.ok(box.height > p.viewportSize()!.height * 0.66);
    await click("Receptor");
    await p.locator("canvas[data-target=gate]").waitFor();
    await p.locator(".spotInfo p").first().waitFor({ timeout: 4000 });
    const explanation = p.locator(".spotInfo[open] section");
    assert.match(await explanation.innerText(), /Slowed and enlarged/);
    assert.doesNotMatch(await explanation.innerText(), /Carbs in stomach/);
    const about = (await explanation.boundingBox())!;
    assert.ok(about.x + about.width <= box.x + 1);
    assert.deepEqual(await canvas.boundingBox(), box);
    const slider = p.getByLabel("Scrub synaptic release");
    await slider.fill("76");
    await p.keyboard.press("Escape");
    await p.locator(".bodyScene:not(.maximized)").waitFor({ timeout: 4000 });
    assert.equal(await slider.inputValue(), "76");
    assert.equal(await canvas.getAttribute("data-target"), "gate");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("t"), "48");
    await p.keyboard.press("Escape");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=lungs&view=bronchiole~activity!FJ2458&narrow=40&angle=lining&phase=.34&still=1&pose=.2685,.091,0.959,0,0,0&full=1",
    );
    await ready();
    const room = p.locator(".maximized");
    const cv = room.locator("canvas[data-camera]");
    const rail = room.locator(".airwayFlow");
    await cv.waitFor();
    await p.waitForTimeout(360);
    const start = await cv.boundingBox(),
      pose = await cv.getAttribute("data-camera");
    await click("Air sacs");
    const choose = p.getByLabel("Inspect airway branch");
    await choose.waitFor();
    await choose.selectOption("upper");
    await p.locator("canvas[data-target=upper]").waitFor();
    await p.waitForTimeout(340);
    assert.deepEqual(await cv.boundingBox(), start);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    if (p.viewportSize()!.width >= 1120) {
      const menu = (await choose.boundingBox())!,
        flow = (await rail.boundingBox())!;
      assert.ok(menu.x >= flow.x + flow.width, "the branch list leaves the breath slider clear");
    }
    await click("Duct");
    await p.getByLabel("Inspect air pocket").selectOption("pocket-17");
    await click("At rim");
    await p.locator("canvas[data-extent=at-rim-side-17]").waitFor();
    await p.getByLabel("Duct breath phase").fill("54");
    await p.locator(".airwayFlow[data-phase='0.54']").waitFor();
    await click("Back to airway");
    assert.equal(await choose.inputValue(), "upper");
    assert.equal(await p.getByLabel("Airway breath phase").inputValue(), "54");
  }
  {
    const original = p.viewportSize()!;
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(url + "?case=run&dose=60&t=48&still=1&pose=0,.015,1,0,0,0&angle=surface&full=1");
    await ready();
    const cv = p.locator(".maximized canvas[data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(520);
    const box = (await cv.boundingBox())!,
      before = await cv.getAttribute("data-camera");
    assert.ok(box.height > 525 && box.y + box.height < 700);
    await click("Hide close-ups");
    await p.locator('button.tag[aria-label="Heart"]').click({ timeout: 5000 });
    await p.locator('canvas[data-preview="heart"]').waitFor();
    await p.getByLabel("About Heart", { exact: true }).click({ timeout: 4000 });
    await p.locator(".spotInfo p").first().waitFor();
    await p.getByLabel("About Heart", { exact: true }).click();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await p.getByLabel("Change anatomy").selectOption("lungs");
    await p.locator('canvas[data-preview="lungs"]').waitFor();
    assert.equal(await cv.getAttribute("data-camera"), before);
    await click("Enter lungs");
    await p.locator("canvas[data-extent=surface]").waitFor();
    await p.locator(".spot .toBody").click();
    await p.locator('canvas[data-preview="lungs"]').waitFor();
    await click("Restore panels");
    await p.locator('.bodyScene:not(.maximized) canvas[data-preview="lungs"]').waitFor();
    await p.locator(".whole>header").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
    await p.setViewportSize(original);
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=antrum~cutaway&phase=.52&still=1&angle=surface&pose=0,0,1,0,0,0",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      eye = () => cv.getAttribute("data-camera");
    const approach = p.getByLabel("Approach the stomach outlet"),
      wave = p.getByLabel("Scrub stomach contraction");
    await approach.fill("34");
    await p.waitForTimeout(460);
    const above = await eye();
    await click("Under surface");
    const height = p.getByLabel("Move below the meal surface");
    await height.waitFor();
    await p.waitForTimeout(450);
    assert.equal(await wave.inputValue(), "52");
    const near = await eye();
    assert.notEqual(near, above);
    await height.fill("0");
    await p.waitForTimeout(230);
    const top = await cv.screenshot();
    await height.fill("72");
    await wave.fill("5");
    await p.waitForTimeout(420);
    assert.ok(!top.equals(await cv.screenshot()));
    const r = (await cv.boundingBox())!;
    const where = { position: { x: r.width * 0.5 + r.height * 0.104, y: r.height * 0.55 } };
    if (p.viewportSize()!.width < 711) await cv.tap(where);
    else await cv.click(where);
    await p.locator("canvas[data-target=returning]").waitFor({ timeout: 4200 });
    assert.equal(await eye(), near);
    await wave.fill("78");
    await click("Small flakes");
    await p.locator("canvas[data-target=suspension]").waitFor({ timeout: 4000 });
    assert.equal(await eye(), near);
    await click("Link to this view");
    const href = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await click("Back above");
    await approach.waitFor();
    await p.waitForTimeout(480);
    assert.equal(await eye(), above);
    assert.equal(await wave.inputValue(), "78");
    await p.goto(href);
    await ready();
    await height.waitFor();
    assert.equal(await height.inputValue(), "72");
    assert.equal(await wave.inputValue(), "78");
    await p.locator("canvas[data-target=suspension]").waitFor({ timeout: 4000 });
  }
}

async function inspectTransfersAndMovement(
  p: import("@playwright/test").Page,
  click: (name: string) => Promise<void>,
  ready: () => Promise<unknown>,
  heading: (name: string) => Promise<void>,
) {
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=FJ1394&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    const stage = p.locator(".bodyScene canvas[data-part=FJ1394][data-camera]");
    await stage.waitFor();
    const camera = () => stage.getAttribute("data-camera");
    const attachments = p.getByRole("group", { name: "Muscle attachments" });
    const select = (name: string) => attachments.getByRole("button", { name, exact: true }).click();
    const leg = p.getByLabel("Move through one stride");
    await p.waitForTimeout(450);
    const wide = await camera();
    await select("Achilles");
    await heading("Achilles tendon");
    assert.equal(await camera(), wide);
    await select("Achilles");
    await click("Close-up");
    await attachments.getByRole("button", { name: "Heel" }).waitFor();
    await p.waitForTimeout(580);
    const near = await camera();
    assert.notEqual(near, wide);
    const point = async () =>
      attachments
        .getByRole("button", { name: "Achilles" })
        .locator("i")
        .evaluate((el) => {
          const s = getComputedStyle(el),
            m = new DOMMatrix(s.transform),
            b = el.getBoundingClientRect();
          return { x: m.a < 0 ? b.left : b.right, y: m.b < 0 ? b.top : b.bottom };
        });
    const hit = async () => {
      const { x, y } = await point();
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await heading("Achilles tendon");
    };
    const flat = await point();
    await hit();
    assert.equal(await camera(), near);
    await select("Heel");
    await heading("Heel bone");
    await leg.fill("712");
    await p.waitForTimeout(440);
    const swing = await point();
    assert.ok(Math.hypot(flat.x - swing.x, flat.y - swing.y) > 8);
    await hit();
    await select("Thigh bone");
    await heading("Back of the femur");
    await click("Link to this view");
    const shared = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.keyboard.press("Escape");
    await select("Thigh bone");
    await heading("Lateral head of right gastrocnemius");
    await click("Back to position");
    await p.waitForTimeout(620);
    assert.equal(await camera(), wide);
    assert.equal(await leg.inputValue(), "712");
    await click("Show all");
    assert.equal(await attachments.count(), 0);
    await p.goto(shared);
    await ready();
    await heading("Back of the femur");
    await p.locator("canvas[data-part=FJ1394][data-extent=close]").waitFor();
    assert.equal(await leg.inputValue(), "712");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=FJ1512&phase=0.4&pose=-.615,.022,.788,0,0,0&still=1&angle=close",
    );
    await ready();
    const cv = p.locator("canvas[data-part=FJ1512][data-extent=close]");
    await cv.waitFor();
    const parts = p.getByRole("group", { name: "Muscle attachments" });
    const pick = (name: string) => parts.getByRole("button", { name, exact: true }).click();
    await p.waitForTimeout(410);
    const pose = await cv.getAttribute("data-camera");
    await pick("Tendon");
    await heading("Distal biceps tendon");
    await pick("Radius");
    await heading("Radius near the elbow");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Elbow");
    await p.locator("canvas[data-tissue=elbow][data-target=radius]").waitFor();
    const angle = p.getByLabel("Elbow flexion", { exact: true });
    await angle.fill("89");
    await click("Back to muscles");
    await heading("Radius near the elbow");
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=FJ1478M&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1&scope=body",
    );
    await ready();
    await p.locator("canvas[data-part=FJ1478M]").waitFor();
    await pick("Tendon");
    await heading("Distal biceps tendon");
    await click("Bend elbow");
    await p.locator("canvas[data-tissue=elbow][data-target=biceps]").waitFor();
    assert.match(await p.locator(".whole").innerText(), /Left elbow/i);
    await click("Back to body");
    await heading("Distal biceps tendon");
    await p.getByLabel("Choose a muscle", { exact: true }).selectOption("FJ1479M");
    await pick("Elbow");
    await heading("Tip of the elbow");
    await click("Bend elbow");
    await p.locator("canvas[data-tissue=elbow][data-target=ulna]").waitFor();
    await click("Back to body");
    await heading("Tip of the elbow");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=FJ1394&angle=close&pose=-.454,.0267,-.891,0,0,0&phase=.4&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-part=FJ1394][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(460);
    const frames = () => cv.getAttribute("data-stride");
    const slider = p.getByRole("slider", { name: "Move through one stride" });
    const time = p.getByLabel("Experiment time", { exact: true });
    const play = p.getByRole("button", { name: "Play stride", exact: true });
    const hold = async () => {
      await play.waitFor();
      await p.waitForTimeout(220);
      const stopped = await frames();
      await p.waitForTimeout(325);
      assert.equal(await frames(), stopped);
      assert.equal(await time.inputValue(), "48");
    };
    const start = await cv.screenshot();
    await play.click();
    await p.waitForFunction(
      () => Number(document.querySelector("canvas[data-stride]")?.getAttribute("data-stride")) > 0.55,
    );
    await click("Pause stride");
    await hold();
    assert.ok(!start.equals(await cv.screenshot()), "The posed muscle moves while the effort clock holds");
    const rail = (await p.locator(".strideRange").boundingBox())!;
    for (const choice of await p.locator(".pullLabels button:visible").all()) {
      const end = (await choice.boundingBox())!;
      assert.ok(end.x + end.width < rail.x, "the attachment buttons leave the stride controls clear");
    }
    await play.click();
    await click("Freeze motion");
    await hold();
    await play.click();
    await p.getByRole("group", { name: "Muscle attachments" }).getByRole("button", { name: "Heel" }).click();
    await heading("Heel bone");
    await hold();
    await play.click();
    await slider.fill("625");
    await hold();
    assert.equal(await frames(), "0.625");
    await click("Link to this view");
    const link = new URL(await p.getByLabel("View link", { exact: true }).inputValue());
    assert.equal(link.searchParams.get("phase"), "0.625");
    assert.equal(link.searchParams.get("t"), "48");
    await p.keyboard.press("Escape");
  }
  {
    for (const scene of [
      "case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=96&phase=0.63&still=1&full=1&angle=surface&pose=-.15,-.13,.356,-.15,-.13,0",
      "case=drink&dose=600&food=mixed&t=15&organ=stomach&view=cutaway&cut=96&phase=0.84&still=1&full=1&angle=surface&pose=-.15,-.13,.356,-.15,-.13,0",
    ]) {
      await p.goto(url + "?" + scene);
      await ready();
      const cv = p.locator("canvas[data-tissue=cutaway][data-camera]");
      await cv.waitFor();
      await p.waitForTimeout(460);
      const phase = p.getByLabel("Scrub stomach contraction");
      const time = p.getByLabel("Experiment time");
      const at = await time.inputValue();
      const pose = await cv.getAttribute("data-camera");
      const show = async (t: number) => {
        await phase.fill(String(t));
        await p.waitForTimeout(395);
        assert.equal(await time.inputValue(), at);
        assert.equal(await cv.getAttribute("data-camera"), pose);
        return cv.screenshot();
      };
      const open = await show(68),
        leaving = await show(96),
        closed = await show(34);
      assert.ok(!open.equals(leaving) && !leaving.equals(closed));
      assert.ok((await show(68)).equals(open), "The same liquid section returns on a seek");
    }
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=96&phase=0.68&still=1&angle=surface&pose=-.15,-.13,.356,-.15,-.13,0",
    );
    await ready();
    const cv = p.locator("canvas[data-tissue=cutaway][data-camera]");
    await cv.waitFor();
    await p.waitForTimeout(545);
    const menu = p.getByLabel("Track a bite");
    const phase = p.getByLabel("Scrub stomach contraction");
    const wall = p.getByLabel("Open stomach wall");
    const clock = p.getByLabel("Experiment time");
    const pose = await cv.getAttribute("data-camera");
    const box = (await cv.boundingBox())!;
    const hit = async (x: number, y: number) => {
      const where = { position: { x: box.width * 0.5 + box.height * x, y: box.height * (0.5 + y) } };
      if (p.viewportSize()!.width < 711) await cv.tap(where);
      else await cv.click(where);
    };
    await hit(0.127, -0.152);
    await heading("Small flake");
    assert.equal(await menu.inputValue(), "flake");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await hit(0.261, -0.114);
    await heading("Coarse piece");
    assert.equal(await menu.inputValue(), "coarse");
    const stop = async (name: string, at: string) => {
      await click(name);
      await p.getByRole("button", { name, exact: true, pressed: true }).waitFor();
      await p.waitForFunction(
        (value) =>
          document.querySelector<HTMLInputElement>('[aria-label="Scrub stomach contraction"]')?.value ===
          value,
        at,
      );
    };
    await stop("The coarse piece rolls back", "92");
    assert.equal(await phase.inputValue(), "92");
    await menu.selectOption("flake");
    await stop("The small flake crosses the outlet", "68");
    assert.equal(await phase.inputValue(), "68");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    await click("Watch sorting");
    await p.locator("canvas[data-extent=pylorus][data-target=flake]").waitFor();
    assert.equal(await phase.inputValue(), "68");
    await phase.fill("74");
    await click("Back to cutaway");
    await cv.waitFor();
    await p.waitForTimeout(385);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.equal(await menu.inputValue(), "flake");
    assert.equal(await wall.inputValue(), "96");
    assert.equal(await phase.inputValue(), "74");
    assert.equal(await clock.inputValue(), "48");
    await clock.fill("0");
    await heading("No food crossing");
    assert.equal(await p.getByRole("button", { name: "Watch sorting" }).count(), 0);
    await clock.fill("48");
    await heading("Small flake");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await cv.waitFor();
    assert.equal(await menu.inputValue(), "flake");
    assert.equal(await phase.inputValue(), "74");
  }
  {
    // Pick a real pit mouth in the cutaway. Only travel changes the camera.
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=cutaway&cut=96&phase=0.63&still=1&full=1&pose=.1,.1243,.467,.1,.1243,0&angle=surface",
    );
    await ready();
    const cv = p.locator(".bodyScene canvas[data-camera]"),
      wave = p.getByLabel("Scrub gastric secretion"),
      picker = p.getByLabel("Trace a gastric pit");
    await cv.waitFor();
    await p.waitForTimeout(560);
    const start = await cv.getAttribute("data-camera");
    const b = (await cv.boundingBox())!;
    // Project the fifth opening for either aspect ratio.
    const [cx, cy, cz] = start!.split(",").map(Number),
      px = b.height / (2 * Math.tan((13.5 * Math.PI) / 180) * (cz + 25.763));
    const x = b.x + b.width / 2 + (35.575 - cx) * px,
      y = b.y + b.height / 2 - (44.266 - cy) * px;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=pit-5]").waitFor();
    assert.equal(await p.locator("h1").textContent(), "Juice · Pit 5");
    assert.equal(await picker.inputValue(), "pit-5");
    assert.equal(await cv.getAttribute("data-camera"), start);
    await click("Juice on the fold");
    await p.waitForFunction(
      () => document.querySelector<HTMLInputElement>(".gastricCycle input")?.value === "42",
    );
    await click("One gland");
    await p.locator("canvas[data-tissue=gland]").waitFor();
    assert.equal(await p.locator("h1").textContent(), "Gastric gland · Pit 5");
    assert.equal(await wave.inputValue(), "42");
    await click("Parietal");
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=pit-5]").waitFor();
    await p.waitForTimeout(500);
    assert.equal(await cv.getAttribute("data-camera"), start);
    assert.equal(await wave.inputValue(), "42");
    await click("At the pits");
    await p.locator("canvas[data-extent=gastric-pits][data-target=pit-5]").waitFor();
    assert.equal(await wave.inputValue(), "42");
    await click("Juice reaches the meal");
    await click("Back to cutaway");
    await p.locator("canvas[data-target=pit-5][data-tissue=cutaway]").waitFor();
    assert.equal(await wave.inputValue(), "76");
    await picker.selectOption("pit-2");
    await p.locator("canvas[data-target=pit-2]").waitFor();
    assert.equal(await p.locator("h1").textContent(), "Juice · Pit 2");
    assert.notEqual(await wave.inputValue(), "76");
    await picker.selectOption("pit-5");
    assert.equal(await wave.inputValue(), "76");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    for (const protein of [false, true]) {
      await p.goto(
        url +
          "?case=meal&food=mixed&dose=75&still=1&" +
          (protein ? "trace=proteinStored&t=180" : "trace=mealStored&t=90"),
      );
      await ready();
      const canvas = p.locator(".bodyScene canvas[data-camera]"),
        clock = p.getByLabel("Experiment time");
      await canvas.waitFor();
      await p
        .locator("[data-loupe=" + (protein ? "muscle-protein" : "muscle-store") + "][data-rect]")
        .waitFor();
      await p.waitForTimeout(550);
      const camera = await canvas.getAttribute("data-camera"),
        box = (await canvas.boundingBox())!,
        t = await clock.inputValue();
      const x = box.x + box.width / 2 - 0.158 * box.height,
        y = box.y + 0.636 * box.height;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator("canvas[data-part=FJ1452][data-preview=muscle]").waitFor();
      await heading("Right external oblique");
      await p.waitForTimeout(520);
      assert.equal(await canvas.getAttribute("data-camera"), camera);
      assert.deepEqual(await canvas.boundingBox(), box);
      const now = await canvas.screenshot();
      await clock.fill("0");
      await ready();
      await p.waitForTimeout(500);
      assert.ok(!now.equals(await canvas.screenshot()));
      await clock.fill(t);
      await ready();
      await p.waitForTimeout(470);
      await click(protein ? "Build protein" : "See glycogen");
      await p.locator("canvas[data-tissue=" + (protein ? "muscle-amino" : "reserve") + "]").waitFor();
      await click("Back to body");
      await p.locator("canvas[data-part=FJ1452][data-preview=muscle]").waitFor();
      assert.equal(await p.getByLabel("Choose a muscle", { exact: true }).inputValue(), "FJ1452");
      await p.locator(".muscleChoice").getByRole("button", { name: "Full body", exact: true }).click();
      await p
        .locator("[data-loupe=" + (protein ? "muscle-protein" : "muscle-store") + "][data-rect]")
        .waitFor();
      await p.waitForTimeout(500);
      assert.equal(await canvas.getAttribute("data-camera"), camera);
      assert.deepEqual(await canvas.boundingBox(), box);
      assert.equal(await clock.inputValue(), t);
    }
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ1452&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-camera]"),
      menu = p.getByLabel("Choose a muscle", { exact: true });
    await menu.waitFor();
    await p.waitForTimeout(500);
    const here = await cv.getAttribute("data-camera");
    for (const [id, text] of [
      ["FJ1488", "pull brings the arm forward"],
      ["FJ1406", "four smaller toes"],
      ["FJ1492", "straighten the four fingers"],
      ["FJ2782", "vocal folds apart"],
      ["FJ1557", "bend your neck"],
      ["FJ1294", "lift your gaze"],
    ]) {
      await menu.selectOption(id);
      await p.locator("canvas[data-part=" + id + "]").waitFor();
      await p.getByText(text, { exact: false }).first().waitFor();
      assert.equal(await cv.getAttribute("data-camera"), here);
    }
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&scope=body&view=FJ2782&angle=surface&pose=.10,.015,.995,0,0,0&phase=.4&still=1",
    );
    await ready();
    const cv = p.locator("canvas[data-camera]");
    const glass = p.locator(".muscleLens[data-rect]");
    const walk = p.getByLabel("Move through one stride"),
      menu = p.getByLabel("Choose a muscle", { exact: true });
    await glass.waitFor();
    await p.waitForTimeout(550);
    const pose = await cv.getAttribute("data-camera"),
      rect = await cv.boundingBox();
    assert.doesNotMatch((await walk.getAttribute("aria-valuetext"))!, /knee/i);
    const first = await glass.screenshot();
    await menu.selectOption("FJ1394");
    await p.locator("canvas[data-part=FJ1394]").waitFor();
    await p.waitForTimeout(340);
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.deepEqual(await cv.boundingBox(), rect);
    assert.match((await walk.getAttribute("aria-valuetext"))!, /Right knee/);
    assert.ok(!first.equals(await glass.screenshot()));
    const circle = (await glass.boundingBox())!,
      bend = (await p.getByRole("button", { name: "Bend knee", exact: true }).boundingBox())!;
    assert.ok(circle.y + circle.height + 14 <= bend.y, JSON.stringify({ circle, bend }));
    await click("Show peak");
    await p.waitForTimeout(400);
    const peak = await glass.screenshot();
    await click("Show low");
    await p.waitForTimeout(400);
    assert.ok(!peak.equals(await glass.screenshot()));
    await menu.selectOption("FJ2782");
    await p.locator("canvas[data-part=FJ2782]").waitFor();
    await p.waitForTimeout(400);
    const at = await walk.inputValue();
    await glass.click();
    await p.locator("canvas[data-part=FJ2782][data-extent=close]").waitFor();
    assert.equal(await p.getByRole("button", { name: "Knee", exact: true }).count(), 0);
    await click("Back to body");
    await glass.waitFor();
    await p.waitForTimeout(430);
    assert.equal(await menu.inputValue(), "FJ2782");
    assert.equal(await cv.getAttribute("data-camera"), pose);
    assert.deepEqual(await cv.boundingBox(), rect);
    assert.equal(await walk.inputValue(), at);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
  {
    await p.goto(
      url +
        "?case=meal&food=mixed&dose=75&t=48&organ=stomach&view=swallow~body&swallow=148&angle=with-bite&pose=0,0,1,0,0,0&cut=87&still=1&full=1",
    );
    await ready();
    const canvas = p.locator(".bodyScene canvas");
    const place = p.locator('select[aria-label="Change anatomy"]:visible option:checked');
    const t = p.getByLabel("Swallow time");
    const check = async (name: string) => {
      await place.filter({ hasText: name }).waitFor({ state: "attached" });
      assert.equal((await place.textContent())!.trim(), name);
    };
    await check("Esophagus");
    await t.fill("249");
    await check("Stomach");
    await click("Try late opening");
    await check("Esophagus");
    await t.fill("330");
    await check("Stomach");
    await p.waitForTimeout(460);
    const pose = await canvas.getAttribute("data-camera");
    const tilt = p.getByLabel("Look around the filling stomach");
    const filling = p.getByLabel("Stomach filling");
    await click("See filling →");
    await p.locator("canvas[data-extent=inside-filling]").waitFor();
    assert.equal(await filling.inputValue(), "0");
    assert.equal(await tilt.inputValue(), "78");
    await check("Stomach");
    await click("Next arrival");
    assert.equal(await filling.inputValue(), "15");
    await click("‹ One swallow");
    await p.locator("canvas[data-extent=with-bite]").waitFor();
    await p.waitForTimeout(420);
    assert.equal(await canvas.getAttribute("data-camera"), pose);
    assert.equal(await t.inputValue(), "330");
    await click("See filling →");
    await filling.fill("165");
    await tilt.fill("58");
    await p.waitForTimeout(560);
    const box = (await canvas.boundingBox())!;
    const x = box.x + 0.428 * box.width,
      y = box.y + 0.502 * box.height;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator("canvas[data-target=bite-7]").waitFor();
    await click("Full meal");
    await click("Digestion at 0:00 →");
    await p.locator("canvas[data-target=bite-7][data-extent=gastric-cavity]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "0");
    await click("Back to cutaway");
    await p.locator("canvas[data-tissue=cutaway][data-target=bite-7]").waitFor();
    await p.getByLabel("Open stomach wall").waitFor();
  }
  {
    // The faded muscle over the liver has a visible opening at this meal
    // time. Both the liver and the part of the pancreas below it can be
    // picked here. Away from the opening muscle must still win.
    await p.goto(url + "?case=meal&dose=75&t=48&trace=mealStored&still=1");
    await ready();
    for (const [dx, dy, target] of [
      [-0.069, 0.401, "pancreas"],
      [-0.108, 0.226, "liver"],
      [-0.158, 0.636, "muscle"],
    ] as const) {
      await p.locator("[data-loupe=muscle-store][data-rect]").waitFor();
      const cv = p.locator(".bodyScene canvas[data-camera]");
      await cv.waitFor();
      await p.waitForTimeout(570);
      const box = (await cv.boundingBox())!,
        camera = await cv.getAttribute("data-camera");
      const x = box.x + box.width / 2 + dx * box.height,
        y = box.y + dy * box.height;
      if (p.viewportSize()!.width < 710) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.locator("canvas[data-preview=" + target + "]").waitFor();
      await p.waitForTimeout(460);
      assert.equal(await cv.getAttribute("data-camera"), camera);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
      if (target === "muscle") assert.equal(await cv.getAttribute("data-part"), "FJ1452");
      else {
        await click("Whole body");
        await p.locator('canvas[data-preview=""]').waitFor();
      }
    }
  }
  {
    // A continuous action from binding to carrier delivery at one meal time.
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&organ=muscle&view=uptake~reserve!inside&still=1&full=1&angle=cell-signal&phase=.2&pose=0,0,1,0,0,0",
    );
    await ready();
    const scene = p.locator(".bodyScene canvas[data-extent=cell-signal]");
    await scene.waitFor();
    await p.waitForTimeout(630);
    const cam = await scene.getAttribute("data-camera");
    const dial = p.getByLabel("Scrub transporter delivery"),
      selector = p.getByLabel("Choose a signaling protein");
    const phase = async (value: number, name: string) => {
      await p.locator('.deliveryBar input[aria-valuetext="' + name + '"]').waitFor();
      assert.equal(await dial.inputValue(), String(value));
      assert.equal(await scene.getAttribute("data-camera"), cam);
      assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    };
    await phase(20, "TBC1D4 changes");
    const [x, y, z] = cam!.split(",").map(Number),
      box = (await scene.boundingBox())!;
    // In order, hit each visible molecular surface at the same phase.
    for (const [id, px, py, pz] of [
      ["akt", -13.4, -18.2, -1.6],
      ["tbc", -8.3, -23, -3.8],
      ["rab", -4.1, -26.3, -6.1],
    ] as const) {
      const scale = box.height / (2 * Math.tan((13.5 * Math.PI) / 180) * (z - pz));
      const a = box.x + box.width / 2 + (px - x) * scale,
        b = box.y + box.height / 2 - (py - y) * scale;
      if (p.viewportSize()!.width < 711) await p.touchscreen.tap(a, b);
      else await p.mouse.click(a, b);
      await p.locator("canvas[data-target=" + id + "]").waitFor();
      await p.waitForTimeout(140);
      assert.equal(await selector.inputValue(), id);
      await phase(20, "TBC1D4 changes");
    }
    await selector.selectOption("signal");
    await click("Previous delivery step");
    await phase(16, "Akt switches on");
    await click("Next delivery step");
    await phase(20, "TBC1D4 changes");
    await click("Next delivery step");
    await phase(24, "Rab active");
    await click("Half sensitivity");
    await ready();
    await p.waitForTimeout(540);
    await phase(24, "Rab active");
    await selector.selectOption("rab");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await p.locator("canvas[data-target=rab][data-extent=cell-signal]").waitFor();
    await phase(24, "Rab active");
    await selector.selectOption("");
    await click("Next delivery step");
    await phase(41, "Docking");
    await click("Next delivery step");
    await phase(53, "Membranes join");
    await click("Play carrier delivery");
    await p.waitForFunction(
      () => Number(document.querySelector<HTMLInputElement>(".deliveryBar input")!.value) > 55,
    );
    await click("Pause carrier delivery");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await dial.fill("89");
    await phase(89, "Sugar crosses");
    await p.getByLabel("Experiment time").fill("0");
    await ready();
    await p.locator('.deliveryBar input[aria-valuetext="At rest"]').waitFor();
  }
  {
    // Distinguish the membrane's response from stored sugar at one meal time.
    await p.goto(url + "?case=meal&dose=75&food=mixed&t=120&live=1&still=1");
    await ready();
    await click("Insulin response");
    const outside = p.locator(".bodyScene.maximized canvas[data-extent=insulin]");
    await outside.waitFor();
    await click("Trace insulin action");
    const tissue = p.locator("[data-loupe=muscle][data-rect]");
    await tissue.waitFor();
    assert.match(await tissue.innerText(), /Glucose entry\s+2\.90× response/);
    const pose = await outside.getAttribute("data-camera");
    await click("Trace muscle storage");
    assert.match(await tissue.innerText(), /4\.15 g stored/);
    await click("Trace insulin action");
    await click("Select muscle");
    await p.locator("canvas[data-preview=muscle]").waitFor();
    assert.equal(await outside.getAttribute("data-camera"), pose);
    assert.equal(
      await p.getByRole("button", { name: "Trace insulin action" }).getAttribute("aria-pressed"),
      "true",
    );
    await click("Enter muscles");
    const dial = p.getByLabel("Scrub transporter delivery");
    await dial.fill("89");
    await p.locator('.deliveryBar input[aria-valuetext="Sugar crosses"]').waitFor();
    await click("Previous view");
    await outside.waitFor();
    assert.equal(await outside.getAttribute("data-camera"), pose);
    await click("Select muscle");
    await p.locator(".bodyScene:not(:has(canvas[data-preview=muscle]))").waitFor();
    await click("Half sensitivity");
    await ready();
    assert.match(await tissue.innerText(), /2\.35× response/);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("phase"), "0.89");
    await p.goto(link);
    await ready();
    await outside.waitFor();
    await click("Enter glucose uptake");
    await p.locator("canvas[data-tissue=uptake]").waitFor();
    assert.equal(await dial.inputValue(), "89");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Previous view");
    await outside.waitFor();
    await click("Restore panels");
    await p.locator(".bodyScene:not(.maximized)").waitFor();
    await click("Digestion");
    await p.locator(".bodyScene:not(.maximized)").waitFor();
  }
  {
    await p.goto(
      url +
        "?case=meal&dose=75&food=mixed&t=120&watch=insulin&trace=action&full=1&still=1&phase=.89&compare=sensitivity",
    );
    await ready();
    await click("Compare both");
    await p.locator("canvas[data-paired=true][data-highlight=action]").waitFor();
    const dial = p.getByLabel("Scrub both muscle membranes");
    const carriers = p.locator('[data-tissue-slot="uptake"] strong');
    assert.equal(await dial.inputValue(), "89");
    assert.deepEqual(await carriers.allTextContents(), ["8 extra carriers", "5 extra carriers"]);
    const header = await p.locator(".spot").boundingBox(),
      choice = await p.locator(".mealSwitch").boundingBox(),
      row = await p.locator(".trialLabel").first().boundingBox();
    assert.ok(
      header && choice && row && Math.max(header.y + header.height, choice.y + choice.height) <= row.y + 1,
    );
    await click("Follow sugar");
    await p.locator("canvas[data-paired-site=ring-6]").waitFor();
    assert.deepEqual(await carriers.allTextContents(), ["Crossing", "Stays outside"]);
    await dial.fill("100");
    await p.locator('[aria-valuetext="Usual: Inside cell. Half sensitivity: Stays outside"]').waitFor();
    await click("All sites");
    await click("Usual");
    await ready();
    await p.locator("[data-loupe=muscle][data-rect]").waitFor();
    await click("Trace muscle storage");
    await click("Compare both");
    await ready();
    await p.locator("canvas[data-paired=true][data-highlight=mealMuscle]").waitFor();
    assert.deepEqual(await p.locator("[data-tissue-slot=reserve] strong").allTextContents(), [
      "4.15 g stored",
      "2.87 g stored",
    ]);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&view=reservoir&angle=inlet-view&pose=.084,.01,1,0,0,0&cut=100&still=1&phase=.25&full=1",
    );
    await ready();
    const cut = p.locator("canvas[data-extent=inlet-view][data-inlet='0.2500']");
    await cut.waitFor();
    await p.waitForTimeout(480);
    const pose = await cut.getAttribute("data-camera");
    const box = (await cut.boundingBox())!;
    const press = () => p.mouse.click(box.x + box.width * 0.507, box.y + box.height * 0.597);
    await press();
    await p.locator("canvas[data-target=trigone]").waitFor();
    assert.equal(await cut.getAttribute("data-camera"), pose);
    const info = p.locator('summary[aria-label="About Trigone"]');
    await info.click();
    assert.match(await p.locator(".spotInfo[open] section").innerText(), /lower corner leads to the outlet/);
    await info.click();
    await press();
    await p.locator("canvas[data-target=trigone]").waitFor({ state: "hidden" });
    await click("Trigone");
    await click("Left jet");
    const held = p.locator("canvas[data-target=trigone][data-inlet='0.7500']");
    await held.waitFor();
    assert.equal(await held.getAttribute("data-camera"), pose);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await held.waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
    await click("Outlet replay");
    await p.locator("canvas[data-tissue=voiding]").waitFor();
    await click("Back to filling");
    await p.locator("canvas[data-target=trigone]").waitFor();
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=120&organ=bladder&view=reservoir&angle=inlet-view&pose=.084,.01,1,0,0,0&cut=81&still=1&phase=.25&full=1",
    );
    await ready();
    const section = p.locator("canvas[data-extent=inlet-view]");
    await section.waitFor();
    const opening = p.getByLabel("Open bladder wall");
    assert.equal(await opening.inputValue(), "81");
    await click("Step inside bladder");
    await p.locator("canvas[data-extent=bladder-floor]").waitFor();
    await click("Look at the right opening");
    const right = p.locator("canvas[data-extent=bladder-right]");
    await right.waitFor();
    await p.waitForTimeout(380);
    const camera = await right.getAttribute("data-camera");
    const box = (await right.boundingBox())!;
    const press = () => p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await press();
    await p.locator("canvas[data-target=right-inlet]").waitFor();
    assert.equal(await right.getAttribute("data-camera"), camera);
    await click("Left jet");
    await click("Look at the left opening");
    const held = p.locator("canvas[data-extent=bladder-left][data-target=left-inlet][data-inlet='0.7500']");
    await held.waitFor();
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await held.waitFor();
    await click("Look at the bladder neck");
    await p.locator("canvas[data-extent=bladder-neck]").waitFor();
    await p.waitForTimeout(450);
    await press();
    await p.locator("canvas[data-target=outlet]").waitFor();
    await click("Back to bladder section");
    await section.waitFor();
    assert.equal(await section.getAttribute("data-target"), "outlet");
    assert.equal(await section.getAttribute("data-inlet"), "0.7500");
    assert.equal(await opening.inputValue(), "81");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "120");
  }
  {
    await p.goto(
      url +
        "?case=drink&dose=600&t=48&organ=kidneys&view=nephron~kidney&still=1&full=1&cut=81&phase=.31&angle=henle&pose=0,.0149983,.9998875,0,0,0",
    );
    await ready();
    const section = p.locator("canvas[data-extent=henle]");
    await section.waitFor();
    const loop = p.getByLabel("Filtrate around the loop");
    const elapsed = p.getByLabel("Experiment time");
    await click("Ride through the kidney loop");
    const ride = p.locator("canvas[data-extent=loop-ride]");
    await ride.waitFor();
    assert.equal(await loop.inputValue(), "24");
    await click("Face wall");
    await loop.fill("18");
    const wall = p.locator("canvas[data-extent=loop-wall]");
    await wall.waitFor();
    await p.waitForTimeout(450);
    const box = (await wall.boundingBox())!;
    const aim = await wall.getAttribute("data-camera");
    const press = async () => {
      const position = { x: box.width * 0.51, y: box.height * 0.55 };
      if (p.viewportSize()!.width < 711) await wall.tap({ position });
      else await wall.click({ position });
    };
    await press();
    await p.locator("canvas[data-target=descending]").waitFor();
    assert.equal(await wall.getAttribute("data-camera"), aim);
    await click("At bend");
    await p.waitForTimeout(390);
    assert.equal(await loop.inputValue(), "40");
    await click("↑ Salt leaves");
    const fixed = p.locator("canvas[data-target=ascending][data-extent=loop-wall]");
    await fixed.waitFor();
    await p.waitForTimeout(320);
    assert.equal(await loop.inputValue(), "82");
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    await p.goto(link);
    await ready();
    await fixed.waitFor();
    assert.equal(await loop.inputValue(), "82");
    await click("Ahead");
    await ride.waitFor();
    await loop.fill("98");
    await click("Resume motion");
    await p.waitForFunction(
      () =>
        document.querySelector<HTMLInputElement>('input[aria-label="Filtrate around the loop"]')?.value ===
        "100",
    );
    await p.getByRole("button", { name: "Resume motion", exact: true }).first().waitFor();
    await loop.fill("82");
    await click("Back to loop section");
    await section.waitFor();
    assert.equal(await section.getAttribute("data-target"), "ascending");
    assert.equal(await p.getByLabel("Open nephron").inputValue(), "81");
    assert.equal(await loop.inputValue(), "82");
    assert.equal(await elapsed.inputValue(), "48");
  }
  {
    await p.goto(url + "?case=meal&dose=45&food=mixed&t=78&still=1");
    await ready();
    const area = p.getByLabel("Search activities");
    const time = p.getByLabel("Experiment time");
    for (const [q, key, zone] of [
      ["loop of Henle", "kidney-loop", "loop-ride"],
      ["trigone", "bladder-floor", "bladder-floor"],
      ["dust", "riding-dust", "dust-33"],
      ["Akt2", "cell-signal", "cell-signal"],
      ["papillary muscle", "chamber-tip", "in-lv-apex"],
      ["gastric pit", "acid-release", "gastric-pits"],
    ] as const) {
      if (await p.getByRole("button", { name: "Restore panels", exact: true }).first().isVisible())
        await click("Restore panels");
      await click("Explore");
      await area.fill(q);
      const choice = p.locator(`.explorer .destination:has([data-scene="${key}"])`);
      assert.ok(await choice.getAttribute("href"), key);
      await click("This experiment");
      await choice.click();
      await p.locator(`canvas[data-extent="${zone}"]`).waitFor();
      await ready();
      await p.waitForTimeout(380);
      assert.equal(await time.inputValue(), "78", key);
      const link = new URL(p.url());
      assert.equal(link.searchParams.get("case"), "meal");
      assert.equal(link.searchParams.get("dose"), "45");
      assert.equal(link.searchParams.get("food"), "mixed");
    }
    await p.locator("canvas[data-target=pit-5]").waitFor();
  }
  {
    await p.goto(url + "?case=drink&dose=450&t=68&still=1");
    await ready();
    await click("Explore");
    const shelf = p.locator(".explorer .insideShelf");
    await click("Step inside");
    assert.equal(await shelf.locator("a.destination").count(), 16);
    const query = p.getByLabel("Search activities");
    await query.fill("gastric pit");
    assert.equal(await shelf.locator(".destination").count(), 1);
    await click("This experiment");
    await shelf.getByText("No matching scenes").waitFor();
    await query.fill("");
    assert.equal(await shelf.locator("a.destination").count(), 0);
    const kidney = shelf.locator('button:has([data-scene="kidney-loop"])');
    await kidney.click();
    await p.locator('canvas[data-extent="loop-ride"]').waitFor();
    await ready();
    await p.waitForTimeout(420);
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "68");
    assert.equal(new URL(p.url()).searchParams.get("dose"), "450");
    if (await p.getByRole("button", { name: "Restore panels", exact: true }).first().isVisible())
      await click("Restore panels");
    await click("Explore");
    assert.equal(await shelf.count(), 0);
    await click("Step inside");
    await click("Locate");
    await click("Examples");
    await p.locator(".explorer .systems").waitFor();
    await click("Step inside");
    await query.fill("papillary muscle");
    await query.press("Enter");
    await p.locator('canvas[data-extent="in-lv-apex"]').waitFor();
    await ready();
  }
  {
    await p.goto(
      url +
        "?case=run&dose=60&t=48&organ=muscle&view=fibres~leg~carrier-1&angle=fibre-wall&pose=.0583,.1384,.9887,0,0,0&cut=100&still=1&phase=.46&full=1&leg=supply&legWall=FJ2143&stride=.08&windows=off",
    );
    await ready();
    const ride = p.locator('canvas[data-extent="behind-wall-1"]');
    const bar = p.getByLabel("Slide red cell along the muscle");
    await click("Ride inside");
    await ride.waitFor();
    await p.waitForTimeout(350);
    assert.equal(await bar.inputValue(), "46");
    const a = await ride.getAttribute("data-camera");
    const box = (await ride.boundingBox())!;
    const x = box.x + box.width * 0.125,
      y = box.y + box.height * 0.55;
    if (p.viewportSize()!.width < 711) await p.touchscreen.tap(x, y);
    else await p.mouse.click(x, y);
    await p.locator('canvas[data-target="vessel"][data-extent="behind-wall-1"]').waitFor();
    assert.equal(await ride.getAttribute("data-camera"), a);
    await bar.fill("54");
    await p.waitForTimeout(360);
    await click("Link to this view");
    const link = await p.getByLabel("View link", { exact: true }).inputValue();
    assert.equal(new URL(link).searchParams.get("angle"), "behind-wall-1");
    assert.equal(new URL(link).searchParams.get("phase"), "0.54");
    await p.goto(link);
    await ready();
    await ride.waitFor();
    assert.equal(await ride.getAttribute("data-target"), "vessel");
    assert.equal(await bar.inputValue(), "54");
    await bar.fill("96");
    const controls = p.locator(".cellCargo");
    await controls.getByRole("button", { name: "Play" }).click();
    await controls.getByRole("button", { name: "Play" }).waitFor();
    assert.equal(await bar.inputValue(), "97");
    await bar.fill("54");
    await p.waitForTimeout(290);
    await click("Step outside");
    await p.locator('canvas[data-extent="along-wall"][data-target="carrier-1"]').waitFor();
    assert.equal(await bar.inputValue(), "54");
    await click("Step back");
    await p.locator('canvas[data-extent="fibre-wall"]').waitFor();
    await click("Back to leg vessel");
    await p.locator(".legGlass[data-rect]").waitFor();
    assert.equal(await p.locator(".legGlass input").inputValue(), "54");
    assert.equal(await p.getByLabel("Experiment time").inputValue(), "48");
  }
}
