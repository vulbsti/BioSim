// One temporary, off-screen context draws the same tissue scenes used by
// the viewer. No atlas reload, camera mutation or separate preview assets.
import * as T from "three";
import { timeline, settings, parseTrial, type Frame } from "./model";
import { recipeFor } from "./recipe";
import { destinations, sampleFor } from "./activities";
import { stomachScene, squeezeSeconds } from "./gastric";
import { passageEye } from "./insideBend";
import { studyFor } from "./depth";
import { fibreScene } from "./fibres";
import { storageScene } from "./storage";
import { mitochondrion } from "./mitochondrion";
import { intestineScene } from "./intestine";
import { prepareGlomerulus } from "./glomerulus";
import { nephronScene } from "./nephron";
import { bladderScene } from "./bladder";
import { sweatDuct } from "./sweatDuct";
import { collectingScene } from "./collecting";
import { pituitaryScene } from "./pituitary";
import { sweatScene } from "./skin";
import { exchangeScene as airSac } from "./gasExchange";
import { isletScene } from "./islet";
import { villusScene } from "./villus";
import { filtrationScene } from "./filtration";
import { sarcomereScene } from "./sarcomere";
import { islandScene } from "./erythroblasts";
import { earScene } from "./ear";
import type { InteriorScene } from "./tissue";
import type { PreviewKey } from "./gallery";

type Shot = { make: () => InteriorScene; height: number; focus?: number[]; eye?: number[]; at?: number };
const contact = { make: () => intestineScene(true), height: 3.28, eye: [0.18, 0.22, 0.96], at: 0.37 };
const shots: Record<PreviewKey, Shot> = {
  "stomach-cavity": {
    make: stomachScene,
    height: 2 * passageEye.radius * Math.tan((Math.PI * passageEye.fov) / 360),
    at: 0.61 * squeezeSeconds,
  },
  "path-gut-contact-glucose": contact,
  "path-gut-contact-fat": contact,
  "path-gut-contact-amino": contact,
  "muscle-fibres": {
    make: fibreScene,
    height: 7.7,
    eye: [0.51, 0.092, 1],
    focus: [0.45, -0.16, 0],
    at: 0.63,
  },
  "muscle-reserve": { make: () => storageScene(true), height: 136 },
  "muscle-mitochondrion": { make: mitochondrion, height: 6.16, eye: [0.22, 0.085, 1] },
  "kidneys-nephron": { make: nephronScene, height: 130 },
  "bladder-reservoir": { make: bladderScene, height: 117, eye: [0.084, 0.01, 1], at: 0.48 },
  "skin-sweat-duct": { make: sweatDuct, height: 8.54, eye: [0.101, 0.054, 1] },
  "kidneys-collecting": { make: collectingScene, height: 39, focus: [0, -3.22, 0], eye: [-0.13, 0.145, 1] },
  "pituitary-pituitary": { make: pituitaryScene, height: 30, focus: [-0.18, 0.19, 0], eye: [-0.23, 0.05, 1] },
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
function illustrate(
  renderer: T.WebGLRenderer,
  key: PreviewKey,
  frame: Frame,
  study?: import("./depth").Study,
) {
  const shot = shots[key],
    d = shot.make();
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(key === "stomach-cavity" ? passageEye.fov : 27, 2.04, 0.037, 2500);
  const center = new T.Vector3(...(shot.focus ?? [0, 0, 0]));
  const eye = new T.Vector3(...(shot.eye ?? [0, 0, 1]));
  camera.position
    .copy(eye)
    .setLength(shot.height / (2 * Math.tan((camera.fov * Math.PI) / 360)))
    .add(center);
  camera.lookAt(center);
  scene.add(d.group);
  try {
    d.update(frame, 0.32, 0.38, "", key === "stomach-cavity" ? 0.95 : 1, shot.at, false, study);
    renderer.render(scene, camera);
  } finally {
    d.dispose();
  }
}
self.onmessage = async ({ data }: MessageEvent<PreviewKey[]>) => {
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
        if (key === "kidneys-nephron") await prepareGlomerulus();
        const transfer = key.startsWith("path-gut-contact-")
          ? key.slice("path-gut-contact-".length)
          : undefined;
        const d = destinations.find((row) => {
          if (transfer) return row.view === "villus" || row.view.startsWith("villus~");
          if (key === "stomach-cavity") return row.preset === "cavity";
          const name = row.view.split("~")[0];
          return key === name || key === row.region + "-" + name;
        })!;
        const q = new URL(sampleFor(d).href, self.location.href).searchParams;
        const { id, dose, index } = settings(q),
          trial = parseTrial(id, q),
          recipe = recipeFor(id, q);
        const name = [id, dose, trial, recipe].join("/");
        if (!cache.has(name)) cache.set(name, timeline(id, dose, false, trial, recipe));
        const study = transfer
          ? studyFor("gut", "tunnel~tunnel!passage~uptake~" + transfer, "meal", true)
          : key === "stomach-cavity"
            ? studyFor(d.region, d.view, id, true)
            : null;
        illustrate(renderer, key, cache.get(name)![index], study ?? undefined);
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
