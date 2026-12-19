// One temporary, off-screen context draws the same tissue scenes used by
// the viewer. No atlas reload, camera mutation or separate preview assets.
import * as T from "three";
import { timeline, settings, parseTrial, type Frame } from "./model";
import { recipeFor } from "./recipe";
import { destinations, sampleFor } from "./activities";
import { stomachScene } from "./gastric";
import { sweatScene } from "./skin";
import { exchangeScene as airSac } from "./gasExchange";
import { isletScene } from "./islet";
import { villusScene } from "./villus";
import { filtrationScene } from "./filtration";
import { sarcomereScene } from "./sarcomere";
import { islandScene } from "./erythroblasts";
import { earScene } from "./ear";
import type { InteriorScene } from "./tissue";
import type { Picture } from "./gallery";

type Shot = { make: () => InteriorScene; height: number; focus?: number[]; eye?: number[]; at?: number };
const shots: Record<Picture, Shot> = {
  cutaway: { make: stomachScene, height: 145, focus: [0, -8, 0], at: 2.9 },
  "air-sac": { make: airSac, height: 8.19, focus: [0, 0.47, 0] },
  slit: { make: filtrationScene, height: 15.3, eye: [0.08, 0.094, 1], at: 0.41 },
  ear: { make: () => earScene(false), height: 19.2, eye: [0.36, 0.22, 1] },
  islet: { make: isletScene, height: 132 },
  sweat: { make: sweatScene, height: 138 },
  sarcomere: { make: sarcomereScene, height: 16.4, eye: [0.14, 0.184, 1], at: 0.52 },
  villus: { make: villusScene, height: 124 },
  island: { make: islandScene, height: 24, eye: [0.02, 0.09, 1], at: 0.46 },
};
function illustrate(renderer: T.WebGLRenderer, key: Picture, frame: Frame) {
  const shot = shots[key],
    d = shot.make();
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(27, 2.04, 0.045, 2500);
  const center = new T.Vector3(...(shot.focus ?? [0, 0, 0]));
  const eye = new T.Vector3(...(shot.eye ?? [0, 0, 1]));
  camera.position
    .copy(eye)
    .setLength(shot.height / (2 * Math.tan((27 * Math.PI) / 360)))
    .add(center);
  camera.lookAt(center);
  scene.add(d.group);
  try {
    d.update(frame, 0.32, 0.38, "", 1, shot.at);
    renderer.render(scene, camera);
  } finally {
    d.dispose();
  }
}
self.onmessage = async ({ data }: MessageEvent<Picture[]>) => {
  const canvas = new OffscreenCanvas(426, 209);
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const cache = new Map<string, Frame[]>();
  try {
    for (const key of data) {
      let blob: Blob | undefined;
      try {
        const d = destinations.find((row) => row.view.split("~")[0] === key)!;
        const q = new URL(sampleFor(d).href, self.location.href).searchParams;
        const { id, dose, index } = settings(q),
          trial = parseTrial(id, q),
          recipe = recipeFor(id, q);
        const name = [id, dose, trial, recipe].join("/");
        if (!cache.has(name)) cache.set(name, timeline(id, dose, false, trial, recipe));
        illustrate(renderer, key, cache.get(name)![index]);
        blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.89 });
      } catch {
        /* Keep the system illustration if this preview is unavailable. */
      }
      self.postMessage({ key, blob });
    }
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
    self.postMessage({ done: true });
  }
};
