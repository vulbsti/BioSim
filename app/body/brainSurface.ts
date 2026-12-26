import type * as T from "three";
import type { Part } from "../anatomy";
import { partOf, jobsOf } from "../brain/regions";
import { surfaceRanges } from "./surfaceRanges";
import { atlasVolume } from "./atlasVolume";
import type { Site } from "./surfaceParts";
import tags from "./brainRegions.json";
import { address } from "./depth";

const pairs: Record<string, string> = {
  FJ1769: "FJ1831",
  FJ1770: "FJ1817",
  FJ1775: "FJ1822",
  FJ1781: "FJ1830",
};
const keys = tags.keys.map((n) => "FJ" + n);
export function brainRegion(id: string) {
  return Object.keys(pairs).find((key) => pairs[key] === id) ?? id;
}
export const brainParts = [...keys, ...Object.values(pairs)];
export function brainBlock(structures: Map<string, T.BufferGeometry>, code: string) {
  const ids = pairs[code] ? [code, pairs[code]] : [code];
  return atlasVolume(structures, ids, code === "FJ1781" ? 7 : pairs[code] ? 8 : 6);
}
function describe(p: Part): Site {
  const left = p.id === "FJ1793" || /left/i.test(p.name);
  const side = left ? "Left" : "Right";
  const part = partOf(p.name)!;
  const name =
    part.id === "orbital"
      ? side + " orbital gyrus"
      : part.id === "white-matter"
        ? side + " white matter"
        : part.id === "superior-temporal"
          ? side + " superior temporal gyrus · " + (p.name.startsWith("Anterior") ? "front" : "back")
          : p.name;
  const scope = "Whole brain and circulation";
  switch (part.id) {
    case "medulla":
      return {
        name: "Medulla",
        scope,
        text: "This lower part of the brainstem continues into the spinal cord. Some signals from the hands change sides here on their way to the brain.",
      };
    case "pons":
      return {
        name,
        scope,
        text: "This rounded part of the brainstem helps turn the eyes together. Follow the rapid correction that keeps your gaze steady when you turn your head.",
      };
    case "midbrain":
      return {
        name,
        scope,
        text: "This upper part of the brainstem helps control pupil size. Watch one light trigger a response in both eyes.",
      };
    case "cerebellum":
      return {
        name,
        scope,
        text: "At the back of the brain, this densely folded structure helps fine-tune movement and balance. Try a head turn and watch the eyes compensate.",
      };
    case "postcentral":
      return {
        name,
        scope,
        text:
          "This fold sits just behind the central groove. It receives touch signals from the " +
          (left ? "right" : "left") +
          " side of the body. Neighboring patches represent different areas of skin.",
      };
    case "precentral":
      return {
        name,
        scope,
        text:
          "A region here sends commands for voluntary movement, largely to the " +
          (left ? "right" : "left") +
          " side of the body. The fold just behind it receives touch signals.",
      };
    case "superior-temporal":
      return {
        name,
        scope,
        text: "Sound processing involves areas here and in folds inside the groove above. Follow the earlier steps in the ear, from vibrating bones to sensory cells.",
      };
    case "occipital":
      return {
        name,
        scope,
        text:
          "Visual areas at the back of this hemisphere receive information about the " +
          (left ? "right" : "left") +
          " half of your visual field. See how light is focused before the signal reaches the brain.",
      };
    case "white-matter":
      return {
        name,
        scope,
        text: "Fibres run beneath the outer folds and carry signals within the brain and to other parts of the nervous system. The atlas groups them by hemisphere.",
      };
  }
  const jobs = jobsOf(part)
    .sort((a, b) => a.role.localeCompare(b.role))
    .slice(0, 2);
  const location =
    part.id === "inferior-frontal" ? "This low frontal fold lies above the temple." : part.gloss;
  return {
    name,
    scope,
    text:
      location +
      " This area works with others in " +
      jobs.map(({ job }) => job.name.toLowerCase()).join(" and ") +
      ".",
  };
}

export function brainSite(site: Site, code: string, parent: string): Site {
  if (code === "FJ1797" || code === "FJ1798" || code === "FJ1769")
    return {
      ...site,
      action: ["Trace touch", address("touch", parent) + (code === "FJ1797" ? "~~right" : "")],
    };
  if (["FJ1837", "FJ1838", "FJ1839", "FJ1840"].includes(code))
    return { ...site, action: ["Ear bones", address("ear", parent)] };
  if (code === "FJ1791" || code === "FJ1792")
    return { ...site, action: ["Eye optics", address("focus", parent)] };
  if (code === "FJ1770") return { ...site, action: ["Light reflex", address("eyes", parent)] };
  if (code === "FJ1775" || code === "FJ1781")
    return { ...site, action: ["Turn head", address("balance", parent)] };
  return site;
}
export function brainRanges(g: T.BufferGeometry, atlas: Part[]) {
  if (!g.hasAttribute("kind") || tags.faces.length * 3 !== g.index!.count) return [];
  const parts = new Map(atlas.map((p) => [p.id, p]));
  const sites = Object.fromEntries(keys.map((key) => [key, describe(parts.get(key)!)]));
  // A single smooth hemisphere has thousands of short runs of triangles
  // between folds. Group triangles once, preserving order within a region.
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const buckets = keys.map(() => [] as number[]),
    index = g.index!;
  for (let i = 0; i < tags.faces.length; i++) {
    const k = alphabet.indexOf(tags.faces[i]);
    buckets[k].push(index.getX(3 * i), index.getX(3 * i + 1), index.getX(3 * i + 2));
  }
  let offset = 0;
  const ends = buckets.map((bucket) => {
    index.array.set(bucket, offset);
    offset += bucket.length;
    return offset / 3;
  });
  let current = 0;
  return surfaceRanges(
    g,
    "brain",
    (_, face) => {
      while (face >= ends[current]) current++;
      return keys[current];
    },
    sites,
  );
}
