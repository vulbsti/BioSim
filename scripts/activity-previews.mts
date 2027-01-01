// Capture the transparent 3D canvas of each built-in example. No app UI,
// page screenshots, local storage, custom queries or personal inputs.
import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { sep, resolve, relative } from "node:path";
import { destinations, sampleFor, referenceView } from "../app/body/activities";
import { previewId, stopPicture, localPicture } from "../app/body/gallery";
import { ids, experiments } from "../app/body/model";
import { pathsFor } from "../app/body/paths";

function captures() {
  const entries: { key: string; view: string; href: string }[] = destinations.map((d) => ({
    key: previewId(d),
    view: d.view,
    href: sampleFor(d).href,
  }));
  // In-place Water shortcuts must show the drink, even though the
  // corresponding standalone examples open the meal.
  for (const d of destinations) {
    const key = localPicture(d, "drink");
    if (key === previewId(d)) continue;
    const reference = referenceView(d);
    if (reference) {
      const url = new URL(sampleFor(d).href, "http://localhost");
      url.searchParams.set("view", reference);
      if (d.preset === "coating") url.searchParams.set("phase", "0");
      entries.push({ key, view: reference, href: url.pathname + url.search });
      continue;
    }
    const q =
      d.preset === "filling"
        ? "angle=inside-filling&swallow=330&filling=165&cut=58"
        : "angle=gastric-cavity&cut=86&phase=.61";
    entries.push({
      key,
      view: d.view,
      href:
        "/body/?case=drink&dose=600&t=12&organ=stomach&still=1&pose=0,0,1,0,0,0&view=" +
        encodeURIComponent(d.view) +
        "&" +
        q,
    });
  }
  const samples = {
    meal: "dose=75&food=mixed&t=48",
    drink: "dose=600&t=24",
    heat: "dose=36&t=192",
    run: "dose=60&t=48",
  };
  for (const id of Object.keys(samples) as (keyof typeof samples)[]) {
    for (const path of pathsFor(id, true))
      for (const stop of path.stops) {
        const key = stopPicture(id, stop);
        if (entries.some((entry) => entry.key === key)) continue;
        const { region } = stop;
        const bead = id === "heat" && (stop.view === "sweat~~mist" || stop.view === "sweat~~drop");
        const view = bead ? (stop.view.endsWith("mist") ? "sweat~~~drying" : "sweat~~~sliding") : stop.view;
        const location = region
          ? "&organ=" + region + "&view=" + encodeURIComponent(view)
          : view
            ? "&watch=" + view
            : "";
        const route = bead
          ? "&angle=sweat-pore&cut=100&phase=" + (view.endsWith("drying") ? ".57" : ".73")
          : stop.key === "pore"
            ? "&angle=sweat-pore&cut=100&phase=.16"
            : stop.view.startsWith("sweat~~vessel")
              ? "&angle=skin-loop-9&cut=100&skinPass=.47"
              : stop.key === "delivery"
                ? "&angle=meal-route&pose=0,0,1,0,0,0&trace=" + stop.metric
                : view === "absorption-route"
                  ? "&scope=body&trace=" + stop.metric
                  : "";
        const swallow = view.startsWith("swallow") ? "&swallow=102" : "";
        entries.push({
          key,
          view,
          href: "/body/?case=" + id + "&" + samples[id] + location + swallow + route + "&still=1",
        });
      }
  }
  // The round close-ups have different framing from the Explore cards.
  // Render those exact lenses with the built-in examples, including the
  // different material entering the villus. The live key is checked below.
  function pair(query: string, ...keys: string[]) {
    for (const key of keys)
      entries.push({ key: "live-" + key, view: "#live", href: "/body/?case=" + query + "&live=1&still=1" });
  }
  pair("run&" + samples.run, "air", "use");
  pair("heat&" + samples.heat, "gland", "evaporation");
  pair("drink&" + samples.drink, "filter", "filling");
  pair("drink&" + samples.drink + "&trace=intestinalWater", "mix-water", "absorb-waterUptake");
  pair("meal&" + samples.meal + "&phase=.66&across=.37", "mix", "absorb-absorption");
  pair("meal&dose=75&food=mixed&t=0", "absorb-idle");
  pair("drink&dose=100&t=200&trace=intestinalWater", "mix-empty");
  pair("meal&" + samples.meal + "&trace=proteinCirculating&across=.37", "lobule", "absorb-proteinUptake");
  pair(
    "meal&dose=75&food=mixed&t=120&trace=lymphFat&across=.37&junctionAt=.47",
    "junction",
    "absorb-fatUptake",
  );
  for (const id of ids)
    entries.push({
      key: "first-" + id,
      view: "#body",
      href: "/body/?case=" + id + "&dose=" + experiments[id].start + "&t=48&live=1&still=1",
    });
  return entries;
}

const out = process.argv[2];
if (!out || !relative(process.cwd(), resolve(out)).startsWith(".." + sep))
  throw new Error("Supply an output path outside the checkout");
const dir = out + ".frames";
await mkdir(dir, { recursive: true });
const base = new URL(process.env.BIOSIM_URL || "http://localhost:3016");
const browser = await chromium.launch({
  args: ["--use-angle=" + (process.env.BIOSIM_GL || "gl-egl"), "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 836 }, reducedMotion: "reduce" });
  await page.addInitScript(() => {
    // Keep the final frame available even when the scene has gone idle.
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, canvas, args) {
        if (args[0] === "webgl2" || args[0] === "webgl")
          args[1] = { ...args[1], preserveDrawingBuffer: true };
        return Reflect.apply(target, canvas, args);
      },
    });
  });
  const shots: Record<string, string> = {};
  const missed: string[] = [];
  // A partially rendered specimen can still have a nonempty bounding box.
  // Reject a failed material or a runtime exception before caching its card.
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (entry) => {
    if (entry.type() === "error") failures.push(entry.text());
  });
  for (const [index, d] of captures().entries()) {
    const { key } = d;
    const path = dir + "/" + key + ".webp";
    if (key in shots) throw Error("Duplicate scene key " + key);
    const existing = await readFile(path).catch(() => null);
    if (existing) {
      shots[key] = "data:image/webp;base64," + existing.toString("base64");
      continue;
    }
    failures.length = 0;
    const url = new URL(d.href, base);
    const live = d.view === "#live",
      body = d.view === "#body";
    try {
      if ((live || body) && page.viewportSize()?.width !== 1920)
        await page.setViewportSize({ width: 1920, height: 1120 });
      await page.goto(url.href, { waitUntil: "domcontentloaded" });
      const target =
        !live && !body && d.view.startsWith("#")
          ? 'canvas[data-view="' + (d.view === "#chambers" ? "Chambers" : "Artery") + '"]'
          : ".whole[data-updating=false] .bodyScene[data-state=ready] canvas[data-camera]";
      const canvas = page.locator(target);
      await canvas.waitFor({ timeout: 60000 });
      if (body) {
        await page.getByRole("button", { name: "Hide close-ups", exact: true }).click();
        await page.locator(".fieldGlass").first().waitFor({ state: "detached" });
        await page.waitForFunction(
          () => !document.querySelector<HTMLCanvasElement>(".bodyScene canvas")?.dataset.together,
        );
      }
      if (live)
        await page
          .locator('.fieldGlass[data-rect][data-preview="' + key + '"]:not(:has(.sampleStill))')
          .waitFor({ timeout: 17000 });
      await page.waitForTimeout(360);
      const picture = await canvas.evaluate(
        (node, section) => {
          const c = node as HTMLCanvasElement,
            read = document.createElement("canvas");
          const width = (read.width = c.width),
            height = (read.height = c.height);
          const r = read.getContext("2d")!;
          if (section?.startsWith("first-")) {
            // Keep the full canvas height and centre line. The viewer uses
            // these to align a still with the arriving full-resolution pose.
            if (width < height) throw Error("Expected a wide capture");
            const abdomen = section === "first-meal" || section === "first-drink";
            read.width = Math.round(height * (abdomen ? 1.42 : 0.55));
            r.drawImage(c, (read.width - width) / 2, 0);
            if (r.getImageData(read.width / 2, height * 0.34, 1, 1).data[3] < 50) throw Error("Missing body");
            return read.toDataURL("image/webp", 0.91);
          }
          if (section) {
            const box = c.getBoundingClientRect();
            const bounds = document
              .querySelector('.fieldGlass[data-preview="' + section + '"]')!
              .getBoundingClientRect();
            const sx = width / box.width,
              sy = height / box.height;
            const size = Math.round(bounds.width * sx);
            if (size < 240 || Math.abs(bounds.height * sy - size) > 2)
              throw Error("Unexpected close-up size");
            read.width = read.height = size;
            r.beginPath();
            r.arc(size / 2, size / 2, size * 0.495, 0, 2 * Math.PI);
            r.clip();
            r.drawImage(
              c,
              (bounds.x - box.x) * sx,
              (bounds.y - box.y) * sy,
              bounds.width * sx,
              bounds.height * sy,
              0,
              0,
              size,
              size,
            );
            if (r.getImageData(size / 2, size / 2, 1, 1).data[3] < 245) throw Error("Missing close-up");
            return read.toDataURL("image/webp", 0.94);
          }
          r.drawImage(c, 0, 0);
          const data = r.getImageData(0, 0, width, height).data;
          let left = width,
            right = 0,
            top = height,
            bottom = 0;
          for (let y = 0; y < height; y += 2)
            for (let x = 0; x < width; x += 2) {
              const k = 4 * (width * y + x);
              if (data[k + 3] < 54) continue;
              left = Math.min(left, x);
              right = Math.max(right, x);
              top = Math.min(top, y);
              bottom = Math.max(bottom, y);
            }
          if (bottom - top < 22 || right - left < 22) throw Error("Empty scene");
          const card = document.createElement("canvas");
          const w = (card.width = 416),
            h = (card.height = 232);
          const paint = card.getContext("2d")!;
          paint.imageSmoothingQuality = "high";
          const s = Math.min((w - 16) / (right - left), (h - 10) / (bottom - top));
          paint.drawImage(
            read,
            (w - s * (left + right)) / 2,
            (h - s * (top + bottom)) / 2,
            s * width,
            s * height,
          );
          return card.toDataURL("image/webp", 0.83);
        },
        body || live ? key : null,
      );
      if (failures.length) throw Error(failures[0]);
      if (!picture.startsWith("data:image/webp;base64,") || picture.length < 950) throw Error("No WebP");
      await writeFile(path, Buffer.from(picture.split(",")[1], "base64"));
      shots[key] = picture;
      console.log(index + 1, key, picture.length);
    } catch (e) {
      missed.push(key);
      console.warn(index + 1, key, String(e).slice(0, 204));
    }
  }
  if (missed.length) throw Error("Missing previews, rerun to resume " + missed.join(" "));
  await writeFile(out, JSON.stringify(shots) + "\n");
  console.log("Prepared", Object.keys(shots).length, "previews", JSON.stringify(shots).length, "bytes");
} finally {
  await browser.close();
}
