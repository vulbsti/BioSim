// Run against a local, uncached BioSim dev server. Write only the small
// WebP previews produced inside the specimen worker, never the page or UI.
import { chromium } from "@playwright/test";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { featured } from "../app/body/gallery";

const out = process.argv[2];
if (!out) throw new Error("Supply an output path outside the checkout");
const browser = await chromium.launch({
  args: ["--use-angle=" + (process.env.BIOSIM_GL || "gl-egl"), "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.BIOSIM_URL || "http://localhost:3016/body/");
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  const tiles = page.locator(".sceneStill img");
  await tiles.nth(featured.length - 1).waitFor({ timeout: 180000 });
  const pictures = await tiles.evaluateAll(async (nodes) => {
    const result: Record<string, string> = {};
    for (const node of nodes) {
      const key = node.parentElement!.dataset.scene!;
      const src = (node as HTMLImageElement).src;
      if (!src.startsWith("blob:")) throw new Error("Run against a server started without BIOSIM_GALLERY");
      const image = await (await fetch(src)).blob();
      result[key] = await new Promise<string>((resolve, reject) => {
        const read = new FileReader();
        read.onload = () => resolve(read.result as string);
        read.onerror = reject;
        read.readAsDataURL(image);
      });
    }
    return result;
  });
  for (const k of featured)
    if (!pictures[k]?.startsWith("data:image/webp;base64,") || pictures[k].length < 1000)
      throw new Error("Missing preview " + k);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(pictures) + "\n");
  console.log(
    "Prepared",
    Object.keys(pictures).length,
    "scene previews",
    JSON.stringify(pictures).length,
    "bytes",
  );
} finally {
  await browser.close();
}
