import { chromium, type Page } from "@playwright/test";
import assert from "node:assert/strict";
const url = process.env.BIOSIM_URL || "http://localhost:4173/body/";
const browser = await chromium.launch({
  args: ["--use-angle=" + (process.env.BIOSIM_GL || "gl-egl"), "--enable-unsafe-swiftshader"],
});
const errors: string[] = [];
async function walk(p: Page, mobile: boolean) {
  p.setDefaultTimeout(16000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 240));
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const press = async (name: string) => p.getByRole("button", { name, exact: true }).click();
  const stage = async (n: number) => {
    await p.locator('canvas[data-stage="' + n + '"]').waitFor();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), p.viewportSize()!.width);
    assert.equal(
      await p.locator(".steps button[aria-pressed=true]").innerText(),
      ["Breathe", "Exchange", "Pump", "Deliver", "Use", "Recover"][n],
    );
  };
  const ready = async () => p.locator(".whole[data-updating=false]").waitFor();
  const rail = p.getByLabel("Experiment time");
  await p.goto(url);
  await ready();
  await press("All controls");
  await p.locator(".bodyScene:not(.maximized) canvas").waitFor();
  await press("Follow oxygen");
  await stage(0);
  {
    const air = p.locator(".bodyScene canvas"),
      bar = p.getByLabel("Scrub one breath");
    const picker = p.getByLabel("Inspect breathing structure");
    const base = await air.getAttribute("data-camera");
    await bar.fill("21");
    await p.locator('.airControl[data-direction="in"][data-phase="0.21"]').waitFor();
    const half = await p.locator(".airControl output").textContent();
    assert.equal(half, "496 mL");
    await bar.fill("71");
    await p.locator('.airControl[data-direction="out"][data-phase="0.71"]').waitFor();
    assert.equal(half, await p.locator(".airControl output").textContent());
    await picker.selectOption("FJ2458");
    await p.locator('canvas[data-part="FJ2458"]').waitFor();
    await p.getByRole("heading", { name: "Right posterior segmental bronchial tree" }).waitFor();
    assert.equal(await air.getAttribute("data-camera"), base);
    const at = await rail.inputValue();
    await picker.selectOption("diaphragm");
    await p.locator("h1").filter({ hasText: "Diaphragm" }).waitFor();
    assert.equal(await air.getAttribute("data-camera"), base);
    assert.equal(await rail.inputValue(), at);
    await picker.selectOption("");
    await press("Resume motion");
  }
  await press("Enter an air sac");
  await stage(1);
  const c = p.locator(".bodyScene canvas");
  // Compare decoded pixels. WebGL compositing can dither an isolated
  // pixel in a static frame, changing the compressed PNG substantially.
  async function difference(a: Buffer, b: Buffer) {
    return p.evaluate(
      async ([left, right]) => {
        const [first, second] = await Promise.all(
          [left, right].map(async (png) => {
            const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0));
            const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
            const canvas = new OffscreenCanvas(bmp.width, bmp.height);
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(bmp, 0, 0);
            bmp.close();
            return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          }),
        );
        if (first.length !== second.length) throw Error("frame dimensions changed");
        let changes = 0;
        for (let i = 0; i < first.length; i += 4) {
          if (Math.max(...[0, 1, 2].map((j) => Math.abs(first[i + j] - second[i + j]))) > 6) changes++;
        }
        return changes / (first.length / 4);
      },
      [a.toString("base64"), b.toString("base64")],
    );
  }
  await p.waitForTimeout(600);
  const before = await c.screenshot();
  await p.waitForTimeout(310);
  const playing = await difference(before, await c.screenshot());
  assert.ok(playing > 0.003, "cells should move");
  await press("Freeze motion");
  await p.waitForTimeout(250);
  const stopped = await c.screenshot();
  await p.waitForTimeout(180);
  const frozen = await difference(stopped, await c.screenshot());
  console.log({ playing, frozen });
  assert.ok(frozen < 0.0001, "motion freeze should hold the same frame");
  {
    const angle = await c.getAttribute("data-camera");
    await press("Air sac wall");
    await p.locator('canvas[data-target="tissue"]').waitFor();
    assert.equal(await c.getAttribute("data-camera"), angle);
    const spaces = p.getByLabel("Inspect air space");
    await spaces.selectOption("space-2");
    await p.locator('canvas[data-target="space-2"]').waitFor();
    assert.equal(await c.getAttribute("data-camera"), angle);
    await spaces.selectOption("");
    await p.locator('canvas[data-target=""]').waitFor();
  }
  await press("Resume motion");
  if (mobile) await p.locator(".quick button").first().click();
  const old = await p.locator(".measures b").first().innerText();
  await p.locator("#dose").fill("40");
  await ready();
  assert.notEqual(old, await p.locator(".measures b").first().innerText());
  if (mobile) await press("Hide controls");
  await press("Follow to the heart");
  await stage(2);
  const bar = p.getByLabel("Scrub one heartbeat"),
    paths = p.getByLabel("Inspect circulation");
  await p.locator(".beatControl[data-rate]").waitFor();
  await bar.fill("2");
  await p.locator('.beatControl[data-phase="0.02"]').waitFor();
  const full = Number.parseInt(await p.locator(".beatControl output").innerText());
  const both = await c.screenshot(),
    rear = await c.getAttribute("data-camera");
  await paths.selectOption("toLeft");
  await p.locator('.beatControl[data-part="toLeft"]').waitFor();
  assert.equal(await c.getAttribute("data-camera"), rear);
  assert.ok(
    (await difference(both, await c.screenshot())) > 0.024,
    "vessel selection should dim surrounding surfaces",
  );
  await bar.fill("48");
  await p.locator('.beatControl[data-phase="0.48"]').waitFor();
  await paths.selectOption("lv");
  await p.locator('.beatControl[data-part="lv"]').waitFor();
  const after = Number.parseInt(await p.locator(".beatControl output").innerText());
  await paths.selectOption("aortic");
  await p.locator('.beatControl[data-part="aortic"]').waitFor();
  const into = Number.parseInt(await p.locator(".beatControl output").innerText());
  assert.ok(full > after + 40 && Math.abs(full - after - into) <= 1);
  await press("Turn heart around");
  await p.waitForTimeout(350);
  const front = await c.getAttribute("data-camera");
  assert.notEqual(front, rear);
  await paths.selectOption("lv");
  await bar.fill("24");
  await p.locator('.beatControl[data-part="lv"][data-phase="0.24"][data-stage=Ejection]').waitFor();
  const left = await p.locator(".beatControl output").innerText();
  console.log({ full, after, into, left });
  if (!mobile) {
    await p.getByText("Inspect this heartbeat").click();
    await p.waitForSelector("canvas[data-view=Heart]");
    assert.equal(await bar.inputValue(), "240");
    assert.ok((await p.locator("footer").innerText()).includes(left));
    await press("Chambers");
    await p.getByText("Inspect ejection", { exact: false }).click();
    // Force a resize before the atlas is available. An initial fit must
    // not consume the camera sent back by the chamber inspector.
    await p.route(
      "**/models/**",
      async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 320));
        await route.continue();
      },
      { times: 1 },
    );
    await p.getByRole("link", { name: "Body" }).click();
    await stage(2);
    await p.locator('.beatControl[data-part="lv"][data-phase="0.24"]').waitFor();
    assert.equal(await c.getAttribute("data-camera"), front);
    assert.equal(await p.locator(".beatControl output").innerText(), left);
    assert.equal(await p.locator("#dose").inputValue(), "40");
  }
  await press("Resume motion");
  await press("Follow the artery");
  await stage(3);
  {
    const route = p.getByLabel("Inspect oxygen route");
    await p.locator("[data-loupe=feed][data-rect]").waitFor();
    const camera = await c.getAttribute("data-camera");
    const box = (await c.boundingBox())!;
    await press("Freeze motion");
    await p.mouse.click(box.x + 0.5 * box.width - box.height * 0.094, box.y + 0.772 * box.height);
    await p.locator('canvas[data-target="muscle"]').waitFor();
    assert.equal(await route.inputValue(), "muscle");
    const input = p.locator("[data-loupe=feed] .glass"),
      output = p.locator("[data-loupe=drain] .glass");
    await input.click();
    await p.locator("canvas[data-target=feed]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), camera);
    await output.click();
    await p.locator("canvas[data-target=drain]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), camera);
    const before = p.locator("[data-loupe=feed] b"),
      after = p.locator("[data-loupe=drain] b");
    assert.ok(parseInt(await before.innerText()) > parseInt(await after.innerText()));
    if (!mobile) {
      await route.selectOption("");
      const old = await before.innerText();
      await press("Less hemoglobin");
      await ready();
      assert.notEqual(await before.innerText(), old);
      await press("Start");
      await p.getByText("Drawn from blood", { exact: false }).waitFor();
      await press("Recovery");
      await p.getByText("Added to blood", { exact: false }).waitFor();
      await press("Exercise");
      await press("Restore hemoglobin");
      await ready();
      assert.equal(await before.innerText(), old);
    }
    await press("Resume motion");
  }
  await press("Enter the muscle");
  await stage(4);
  {
    const bar = p.getByLabel("Open muscle fibre"),
      angle = await c.getAttribute("data-camera");
    await press("Freeze motion");
    await p.waitForTimeout(320);
    const opened = await c.screenshot();
    await bar.fill("0");
    await p.waitForTimeout(220);
    const reveal = await difference(opened, await c.screenshot());
    assert.ok(reveal > 0.06, "the cut should reveal the core of the fibre");
    await bar.fill("84");
    await p.waitForTimeout(200);
    const rect = (await c.boundingBox())!;
    await c.click({ position: { x: rect.width * 0.5, y: rect.height * 0.5 } });
    await p.locator('canvas:is([data-target="contractile"],[data-target="mitochondria"])').waitFor();
    if ((await c.getAttribute("data-target")) !== "mitochondria") await press("Mitochondria");
    await p.locator('canvas[data-target="mitochondria"]').waitFor();
    assert.equal(await c.getAttribute("data-camera"), angle);
    await press("Hemoglobin");
    await p.locator("canvas[data-tissue=hemoglobin]").waitFor();
    await press("After muscle");
    await p.locator('canvas[data-sample="muscle"]').waitFor();
    await press("Back to fibres");
    await p.locator('canvas[data-target="mitochondria"]').waitFor();
    assert.equal(await c.getAttribute("data-camera"), angle);
    assert.equal(await bar.inputValue(), "84");
    assert.equal(await rail.inputValue(), "48");
    await press("Inside mitochondria");
    const membrane = p.getByLabel("Open mitochondrion");
    assert.equal(await membrane.inputValue(), "100");
    await membrane.fill("78");
    await press("Cristae");
    await p.locator("canvas[data-target=fold]").waitFor();
    const innerAngle = await c.getAttribute("data-camera");
    await press("One fold");
    await p.locator("canvas[data-tissue=crista]").waitFor();
    const small = (await c.boundingBox())!;
    await press("Expand anatomy");
    await p.waitForTimeout(370);
    const big = (await c.boundingBox())!;
    assert.ok(big.height > small.height);
    await press("O₂ → water");
    await p.locator("canvas[data-target=water]").waitFor();
    const foldAngle = await c.getAttribute("data-camera");
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), p.viewportSize()!.width);
    if (!mobile) {
      const note = (await p.locator(".spotInfo section").boundingBox())!;
      assert.ok(note.x + note.width <= big.x + 1);
    }
    await press("Open motor");
    await p.locator("canvas[data-tissue=synthase][data-gradient=on]").waitFor();
    await press("Resume motion");
    await press("Rotor");
    await p.locator("canvas[data-target=rotor]").waitFor();
    await p.waitForTimeout(380);
    const a = await c.screenshot();
    await p.waitForTimeout(295);
    const spin = await difference(a, await c.screenshot());
    await press("Remove gradient");
    await p.locator("canvas[data-gradient=off][data-target=rotor]").waitFor();
    await p.waitForTimeout(230);
    const b = await c.screenshot();
    await p.waitForTimeout(280);
    const halt = await difference(b, await c.screenshot());
    assert.ok(spin > 0.002 && halt < 0.0001, "Expected motor motion only while the gradient is present");
    console.log({ spin, halt });
    await press("Restore gradient");
    await p.locator("canvas[data-gradient=on]").waitFor();
    await press("Back to fold");
    await p.locator("canvas[data-target=water]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), foldAngle);
    await press("Restore panels");
    await p.waitForTimeout(320);
    await press("Back to mitochondrion");
    // The panel resizes the phone canvas on the next animation frame.
    // Require the original pose *and* target once that resize has settled.
    await p.locator('canvas[data-target=fold][data-camera="' + innerAngle + '"]').waitFor({ timeout: 2500 });
    assert.equal(await c.getAttribute("data-camera"), innerAngle);
    assert.equal(await membrane.inputValue(), "78");
    await press("Back to fibres");
    await p.locator("canvas[data-target=mitochondria]").waitFor();
    assert.equal(await bar.inputValue(), "84");
    assert.equal(await rail.inputValue(), "48");
    await press("Contraction");
    await p.locator("canvas[data-tissue=sarcomere]").waitFor();
    const pull = p.getByLabel("Scrub contraction");
    await press("Relax");
    await p.waitForFunction(
      () => document.querySelector<HTMLInputElement>('[aria-label="Scrub contraction"]')?.value === "0",
    );
    const relaxed = await c.screenshot(),
      room = await c.getAttribute("data-camera");
    await press("Pull");
    await p.waitForTimeout(280);
    assert.equal(await pull.inputValue(), "47");
    const action = await difference(relaxed, await c.screenshot());
    assert.ok(action > 0.03, "A contraction should move the ends and increase overlap");
    await press("ATP");
    await press("Show ATP");
    await p.waitForTimeout(220);
    assert.equal(await pull.inputValue(), "31");
    await press("Myosin");
    await p.locator("canvas[data-target=myosin]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), room);
    await press("Back to fibres");
    await p.locator("canvas[data-target=mitochondria]").waitFor();
    assert.equal(await bar.inputValue(), "84");
    assert.equal(await c.getAttribute("data-camera"), angle);
    await press("Mitochondria");
    await press("Resume motion");
    console.log({ reveal, action });
  }
  const use = Number((await p.locator(".measures b").first().innerText()).split(" ")[0]);
  await press("See recovery");
  await stage(5);
  assert.ok(Number(await rail.inputValue()) > 120);
  assert.ok(Number((await p.locator(".measures b").first().innerText()).split(" ")[0]) < use);
  await press("Jump to exercise");
  assert.ok(Number(await rail.inputValue()) < 120);
  await press("Previous step");
  await stage(4);
  assert.equal(await rail.inputValue(), "48");
  await press("Recover");
  await press("Finish");
  await p.locator('canvas[data-stage="-1"]').waitFor();
  if (mobile) {
    await press("Start Meal");
    await ready();
    await press("Follow this meal");
    await p.locator("h1").filter({ hasText: "Stomach" }).waitFor();
  }
  {
    await p.goto(url + "?case=run&dose=60&t=48&organ=lungs&view=activity~FJ2458");
    await ready();
    await p.locator("canvas[data-part=FJ2458]").waitFor();
    const lungCam = await c.getAttribute("data-camera");
    await press("Small airway");
    const narrow = p.getByLabel("Airway diameter loss"),
      cam = p.getByLabel("Airway viewpoint"),
      bar = p.getByLabel("Airway breath phase");
    await bar.fill("45");
    await p.locator('.airwayFlow[data-flow=out][data-phase="0.45"]').waitFor();
    await cam.selectOption("bore");
    await p.locator("canvas[data-extent=bore]").waitFor();
    await p.waitForTimeout(280);
    const open = await c.screenshot();
    await narrow.fill("40");
    await p.locator('.airwayFlow[data-flow=in][data-phase="0.45"]').waitFor();
    await p.waitForTimeout(280);
    const delta = await difference(open, await c.screenshot());
    assert.ok(delta > 0.15, "folds should move into the airway");
    assert.match(await p.locator(".pinching small").innerText(), /70%/);
    await cam.selectOption("lining");
    await p.locator("canvas[data-extent=lining]").waitFor();
    const wallCamera = await c.getAttribute("data-camera");
    await press("Cilia");
    await p.locator("canvas[data-target=cilia]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), wallCamera);
    await press("Air sac ›");
    await p.locator('canvas[data-tissue="air-sac"]').waitFor();
    assert.ok(p.url().includes("narrow=40"));
    await press("Back to airway");
    await p.locator("canvas[data-target=cilia][data-extent=lining]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), wallCamera);
    assert.equal(await bar.inputValue(), "45");
    assert.equal(await narrow.inputValue(), "40");
    assert.equal(await rail.inputValue(), "48");
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), p.viewportSize()!.width);
    await press("Back to lungs");
    await p.locator("canvas[data-part=FJ2458]").waitFor();
    assert.equal(await c.getAttribute("data-camera"), lungCam);
    console.log({ delta });
  }
  console.log("Passed the complete oxygen journey at " + p.viewportSize()!.width + " px");
  await p.close();
}
try {
  await walk(await browser.newPage({ viewport: { width: 1366, height: 768 } }), false);
  await walk(
    await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    }),
    true,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
