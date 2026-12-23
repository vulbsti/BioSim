// Capture the transparent 3D canvas of each built-in example. No app UI,
// page screenshots, local storage, custom queries or personal inputs.
import { chromium } from "@playwright/test";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { sep, resolve, relative } from "node:path";
import { destinations, sampleFor, referenceView } from "../app/body/activities";
import { previewId, stopPicture, localPicture } from "../app/body/gallery";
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
        const { region, view } = stop;
        const location = region
          ? "&organ=" + region + "&view=" + encodeURIComponent(view)
          : view
            ? "&watch=" + view
            : "";
        const route =
          stop.key === "delivery"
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
  return entries;
}

const out = process.argv[2];
if (!out || !relative(process.cwd(), resolve(out)).startsWith(".." + sep))
  throw new Error("Supply an output path outside the checkout");
const dir = out + ".frames";
await mkdir(dir, { recursive: true });
const base = new URL(process.env.BIOSIM_URL || "http://localhost:3016");
const browser = await chromium.launch({
  executablePath: process.env.BIOSIM_CHROME || undefined,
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
    try {
      await page.goto(url.href, { waitUntil: "domcontentloaded" });
      const target = d.view.startsWith("#")
        ? 'canvas[data-view="' + (d.view === "#chambers" ? "Chambers" : "Artery") + '"]'
        : ".whole[data-updating=false] .bodyScene[data-state=ready] canvas[data-camera]";
      const canvas = page.locator(target);
      await canvas.waitFor({ timeout: 60000 });
      await page.waitForTimeout(360);
      const picture = await canvas.evaluate((node) => {
        const c = node as HTMLCanvasElement,
          read = document.createElement("canvas");
        const width = (read.width = c.width),
          height = (read.height = c.height);
        const r = read.getContext("2d")!;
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
      });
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
