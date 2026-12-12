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
  const ready = () => p.waitForSelector(".comparison[aria-busy=false]");
  const heading = async (text: string) => p.locator("h1").filter({ hasText: text }).waitFor();
  await p.goto(new URL("/", url).href);
  await p.waitForFunction(() => Number(document.querySelector(".bodyScene")?.getAttribute("data-flow")) > 0);
  await click("Freeze motion");
  const canvas = p.locator(".bodyScene canvas");
  const first = await canvas.screenshot();
  await click("Vessels");
  await heading("Blood vessels");
  assert.ok(!first.equals(await canvas.screenshot()));
  await click("Organs");
  for (const r of regions) {
    await p.getByLabel("Inspect an organ").selectOption(r);
    await heading(organs[r][0]);
    await click("Whole body");
  }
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
    if (title === "Kidneys") {
      await p.locator(".shares button").first().click();
      assert.equal(await p.locator(".readout b").innerText(), "Reabsorbed");
    }
  }
  await click("Heat");
  await ready();
  const loss = await p.locator(".balance .sum b").innerText();
  await p.locator("#dose").fill("26");
  await ready();
  assert.notEqual(await p.locator(".balance .sum b").innerText(), loss);
  await click("Meal");
  await ready();
  await p.locator(".timeline .ends button").click();
  assert.notEqual(await p.getByLabel("Experiment time").inputValue(), "48");
  await p.getByLabel("Experiment time").fill("48");
  await p.locator(".shares button").nth(2).click();
  assert.equal(await p.locator(".readout b").innerText(), "Stored from meal");
  for (const width of [961, 710, 390, 350]) {
    await p.setViewportSize({ width, height: 844 });
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    assert.ok(await p.locator(".shares").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  for (const title of ["Stomach", "Intestine", "Liver", "Pancreas", "Muscles"]) {
    await p.locator(".follow").click();
    await heading(title);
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
  await p.waitForSelector(".valves button:first-of-type output[data-open=true]");
  assert.equal(await valve.last().innerText(), "Closed");
  const c = p.locator("canvas");
  await p.waitForTimeout(500);
  const fill = await c.screenshot();
  await p.getByText("Inspect ejection", { exact: false }).click();
  await p.waitForSelector(".valves button:last-of-type output[data-open=true]");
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
    await p.setViewportSize({ width, height: 820 });
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await click("Play timeline");
  await p.waitForTimeout(430);
  await click("Pause timeline");
  assert.ok(Number(await p.getByLabel("Experiment time").inputValue()) > 92);
  await click("Guide");
  await p.getByRole("link", { name: "Original atlas" }).click();
  await p.locator('[data-testid="physical-scene"][data-ready="true"]').waitFor({ timeout: 60000 });
  assert.deepEqual(errors, []);
  console.log(
    "Body scenarios, all regions, flow, heart handoff, valves, time, and responsive layout passed.",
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
