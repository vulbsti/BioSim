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
  await page.locator(".legend").getByText("Right atrium").click();
  await matches(".readout", "Right atrium");
  await page.locator(".readout button").click();
  await page.locator(".readout").filter({ hasText: "mmHg" }).waitFor();
  await click("Chest");
  await view("Chest");
  await page.locator("#narrow").fill("72");
  await view("Artery");
  await click("Compare with open artery");
  await matches("output", "^0%");
  await click("Return to 72% narrowing");
  await matches("output", "72%");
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
  assert.deepEqual(errors, []);
  console.log("Walkthrough, scrub, chambers, comparison, reset and responsive views passed");
} finally {
  await browser.close();
}
