// Run after npm run build and npx vite preview, or set BIOSIM_URL.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const url = process.env.BIOSIM_URL || "http://localhost:4173/pulse/";
const browser = await chromium.launch({
  args: ["--use-angle=" + (process.env.BIOSIM_GL || "gl-egl"), "--enable-unsafe-swiftshader"],
});
try {
  const errors: string[] = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(18000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error" && /shader|webgl|gl_invalid/i.test(e.text()))
      errors.push(e.text().slice(0, 256));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(url);
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).click();
  const view = async (name: string) => page.locator('canvas[data-view="' + name + '"]').waitFor();
  const matches = async (selector: string, text: string) =>
    assert.match(await page.locator(selector).innerText(), new RegExp(text));
  await view("Heart");
  await click("Try a narrowed artery");
  await view("Artery");
  await matches(".supply", "Meets need");
  await click("Start running");
  await view("Heart");
  await matches(".supply", "56% of need");
  await click("Open the artery");
  await matches(".supply", "Meets need");
  await click("Finish");
  await click("Pause");
  const rail = page.getByLabel("Scrub one heartbeat");
  await rail.fill("340");
  await page.waitForTimeout(200);
  const t = await rail.inputValue();
  await page.waitForTimeout(200);
  assert.equal(await rail.inputValue(), t);
  assert.equal(t, "340");
  await click("Chambers");
  await view("Chambers");
  const wall = page.getByLabel("Reveal heart wall");
  const scene = page.locator("canvas");
  await page.waitForTimeout(520);
  const camera = await scene.getAttribute("data-camera");
  await page.locator(".heartParts").getByText("Supports").click();
  await page.locator('canvas[data-focus="supports"]').waitFor();
  await matches(".intro h1", "Papillary muscles");
  const selected = await scene.screenshot();
  await click("Ridges");
  await page.locator('canvas[data-focus="ridges"]').waitFor();
  await matches(".intro h1", "Muscle ridges");
  assert.equal(await scene.getAttribute("data-camera"), camera);
  assert.equal(await rail.inputValue(), t);
  assert.ok(!selected.equals(await scene.screenshot()));
  await click("Clear heart selection");
  await page.locator('canvas[data-focus=""]').waitFor();
  const exposed = await scene.screenshot();
  assert.ok(!selected.equals(exposed));
  await rail.fill("720");
  await page.waitForTimeout(260);
  assert.ok(!exposed.equals(await scene.screenshot()));
  await rail.fill(t);
  await page.waitForTimeout(260);
  assert.equal(await scene.getAttribute("data-camera"), camera);
  await click("Blood volumes");
  await page.locator('canvas[data-mode="volumes"]').waitFor();
  assert.equal(await page.locator(".heartParts").count(), 0);
  assert.ok(!exposed.equals(await scene.screenshot()));
  await click("Back to section");
  await page.locator('canvas[data-mode="cut"]').waitFor();
  assert.equal(await rail.inputValue(), t);
  assert.equal(await scene.getAttribute("data-camera"), camera);
  await wall.fill("50");
  await page.locator('canvas[data-wall="50"]').waitFor();
  const split = await scene.screenshot();
  await wall.fill("100");
  await page.locator('canvas[data-wall="100"]').waitFor();
  const exterior = await scene.screenshot();
  assert.ok(!split.equals(exposed) && !split.equals(exterior) && !exposed.equals(exterior));
  assert.equal(await rail.inputValue(), t);
  await wall.fill("0");
  await page.locator('canvas[data-wall="0"]').waitFor();
  await click("Play");
  const samples = await page.evaluate(async () => {
    const values = [];
    for (let frame = 0; frame < 30; frame++) {
      await new Promise(requestAnimationFrame);
      values.push([
        document.querySelector(".valves .heading output")!.textContent,
        document.querySelector(".readout b")!.textContent,
      ]);
    }
    return values;
  });
  assert.ok(new Set(samples.map(([volume]) => volume)).size > 1);
  for (const [volume, readout] of samples) assert.equal(volume, readout);
  await click("Pause");
  await page.locator(".legend").getByText("Right atrium").click();
  await matches(".readout", "Right atrium");
  await page.locator(".readout button").click();
  await page.locator(".readout").filter({ hasText: "mmHg" }).waitFor();
  for (const valve of ["tricuspid", "pulmonary", "mitral", "aortic"]) {
    if (valve === "mitral") await page.locator(".legend").getByText("Left ventricle").click();
    const gate = valve === "mitral" || valve === "tricuspid" ? 0 : 1;
    await page.locator(".gateSeek").nth(gate).click();
    const cut = String(gate ? (valve === "aortic" ? 23 : 38) : 7);
    await page.locator('canvas[data-wall="' + cut + '"]').waitFor();
    const savedPhase = await rail.inputValue();
    await page.getByTitle("Zoom in").click();
    await page.waitForTimeout(210);
    const previousCamera = await scene.getAttribute("data-camera");
    await page.getByTitle("Enlarge " + valve + " valve").click();
    await page.locator('canvas[data-valve="' + valve + '"][data-swing="1.0000"]').waitFor();
    await page.locator(".gatePressure[data-open=true]").waitFor();
    const time = await rail.inputValue();
    assert.equal(time, savedPhase);
    const canvas = page.locator("canvas");
    await page.waitForTimeout(500);
    const open = await canvas.screenshot();
    const picker = page.locator(".leafPicks button");
    assert.equal(await picker.count(), valve === "tricuspid" ? 6 : 5);
    const cameraOnValve = await canvas.getAttribute("data-camera");
    for (const part of await picker.all()) {
      await part.click();
      assert.equal(await part.getAttribute("aria-pressed"), "true");
      assert.equal(await rail.inputValue(), time);
      assert.equal(await canvas.getAttribute("data-camera"), cameraOnValve);
    }
    await click("Muscle");
    await page.locator('canvas[data-detail="0"]').waitFor();
    await page
      .locator(".gateSeek")
      .nth(valve === "mitral" || valve === "tricuspid" ? 1 : 0)
      .click();
    await page.locator(".gatePressure[data-open=false]").waitFor();
    await page.locator('canvas[data-swing="0.0000"]').waitFor();
    assert.ok(!open.equals(await canvas.screenshot()));
    await rail.fill(time);
    await page.locator(".gatePressure[data-open=true]").waitFor();
    await page.locator('canvas[data-swing="1.0000"]').waitFor();
    await page.locator(".valveBack").click();
    await page.locator('canvas[data-valve=""]').waitFor();
    assert.equal(await scene.getAttribute("data-camera"), previousCamera);
    assert.equal(await wall.inputValue(), cut);
    await page.getByTitle("Reset camera").click();
  }
  await click("Chest");
  await view("Chest");
  await page.locator("#narrow").fill("72");
  await view("Artery");
  const instant = await rail.inputValue();
  const lat = page.getByLabel("Open artery wall");
  await lat.fill("0");
  await page.locator('canvas[data-aperture="0"]').waitFor();
  await page.waitForTimeout(550);
  const wallOnly = await scene.screenshot();
  await lat.fill("95");
  await page.locator('canvas[data-aperture="95"]').waitFor();
  assert.ok(!wallOnly.equals(await scene.screenshot()));
  const savedVessel = await scene.getAttribute("data-camera");
  await click("Cross section");
  await page.locator('canvas[data-direction="cross"]').waitFor();
  const crossPose = await scene.getAttribute("data-camera");
  const bounds = (await scene.boundingBox())!;
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height * 0.58);
  await page.locator('canvas[data-structure="plaque"]').waitFor();
  await matches(".coronary h1", "Lipid-rich plaque");
  assert.equal(await scene.getAttribute("data-camera"), crossPose);
  await click("Compare with open artery");
  await matches("output", "^0%");
  await matches(".branchNumbers", "100%");
  assert.ok(await page.getByRole("button", { name: "Plaque", exact: true }).isDisabled());
  await click("Return to 72% narrowing");
  await matches("output", "72%");
  await matches(".branchNumbers", "7\\.8%");
  await page.locator('canvas[data-structure="plaque"]').waitFor();
  await click("Plaque");
  await click("From inside");
  await page.locator('canvas[data-direction="inside"]').waitFor();
  assert.notEqual(await scene.getAttribute("data-camera"), crossPose);
  const narrowed = await scene.screenshot();
  await page.locator("#narrow").fill("60");
  await matches(".branchNumbers", "6\\.25×");
  assert.ok(!narrowed.equals(await scene.screenshot()));
  assert.ok(page.url().endsWith("#artery/60/inside"));
  await click("Along");
  await page.locator('canvas[data-direction="length"]').waitFor();
  assert.equal(await scene.getAttribute("data-camera"), savedVessel);
  assert.equal(await lat.inputValue(), "95");
  assert.equal(await rail.inputValue(), instant);
  await click("Reset experiment");
  await click("Play");
  await click("0.1×");
  await click("Guide");
  await click("Close");
  for (const width of [1440, 1024, 768, 390, 350]) {
    await page.setViewportSize({ width, height: 820 });
    for (const name of ["Chest", "Heart", "Chambers", "Artery"]) {
      await page.locator("nav button").getByText(name, { exact: true }).click();
      await view(name);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url.split("#")[0] + "?case=run&dose=60&t=48#mitral");
  await page.locator('canvas[data-valve=mitral][data-swing="1.0000"]').waitFor();
  // Finish the entrance scale animation before checking later taps against this pose.
  await scene.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  const model = await page.locator("canvas").boundingBox(),
    bar = await rail.boundingBox();
  assert.ok(model && bar && bar.y > model.y + model.height && bar.y + bar.height <= 844);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  const phonePose = await scene.getAttribute("data-camera");
  const phoneTime = await rail.inputValue();
  // The moving cords are visible through the current. The same tap
  // reaches a different surface after closure.
  const cord = { x: model.width * 0.498, y: model.height * 0.299 };
  await scene.click({ position: cord });
  await page.getByRole("button", { name: "Cords", pressed: true }).waitFor();
  await matches(".valveIntro p", "link the leaflets");
  await rail.fill("330");
  await page.locator('canvas[data-detail="4"][data-swing="0.0000"]').waitFor();
  await scene.click({ position: cord });
  await page.locator('canvas[data-detail="1"],canvas[data-detail="2"]').waitFor();
  assert.equal(await scene.getAttribute("data-camera"), phonePose);
  assert.deepEqual(await scene.boundingBox(), model);
  await page.locator(".leafPicks [aria-pressed=true]").click();
  await rail.fill(phoneTime);
  await click("Play");
  await page.locator(".gatePressure[data-open=false]").waitFor();
  await click("Pause");
  await page.locator(".valveBack").click();
  assert.ok(page.url().endsWith("#chambers"));
  await page.goto(url.split("#")[0] + "?case=run&dose=60&t=48&compare=ldl#artery");
  await view("Artery");
  await matches(".finding", "No scan");
  await matches("output", "^0%");
  assert.ok(await page.getByRole("button", { name: "Plaque", exact: true }).isDisabled());
  await page.locator("#narrow").fill("60");
  await matches(".finding", "what-if");
  await click("Open fully");
  await matches(".branchQuick label", "Assumed");
  await click("Restore 60%");
  await matches(".branchQuick label", "What-if");
  await click("Restore assumption");
  await matches("output", "^0%");
  {
    await page.setViewportSize({ width: 350, height: 740 });
    await page.goto(url.split("#")[0] + "?case=run&dose=60&t=48&beat=.64&still=1#artery/60/inside");
    const depth = page.getByLabel("Move through the artery");
    const tunnel = page.locator("canvas[data-direction=inside]");
    await tunnel.waitFor();
    await matches(".stationSpeed", "100% area · 1×");
    await matches(".branchNumbers", "16%");
    await page.waitForTimeout(720);
    const inlet = await tunnel.screenshot();
    const box = await tunnel.boundingBox();
    await click("At gap");
    await page.locator("canvas[data-tunnel='60']").waitFor();
    await matches(".stationSpeed", "16% area · 6\\.25×");
    assert.deepEqual(await tunnel.boundingBox(), box);
    assert.ok(!inlet.equals(await tunnel.screenshot()));
    await page.locator("#localNarrow").fill("80");
    await matches(".stationSpeed", "4% area · 25×");
    assert.equal(await depth.inputValue(), "60");
    await click("Lining");
    assert.deepEqual(await tunnel.boundingBox(), box);
    await page.waitForFunction(() => location.hash === "#artery/80/inside/lining/at60");
    await page.reload();
    await page.locator("canvas[data-tunnel='60'][data-structure=lining]").waitFor();
    await click("Lining");
    await click("Outlet");
    await matches(".stationSpeed", "^Here · 95");
    await click("Open fully");
    await matches(".stationSpeed", "100% area · 1×");
    await click("Inlet");
    assert.equal(await depth.inputValue(), "0");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 350);
  }
  assert.deepEqual(errors, []);
  console.log("Walkthrough, scrub, chambers, comparison, reset and responsive views passed");
} finally {
  await browser.close();
}
