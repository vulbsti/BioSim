// The parts, the display adaptation and the packed atlas are CC BY-SA 4.0.
// See public/ATTRIBUTION.md and scripts/surfaces/face_muscles.py.
import * as T from "three";
import { packedSurface } from "./packedSurface";
import type { SourceRange } from "./explore";
import type plates from "./expressionAtlas.json";

type Key = keyof typeof plates;
type Entry = [code: string, name: string, action: string, tissue: number, label?: string, brief?: string];

// Names on the left are the labels in the conversion. The same part can
// be found on the face and on the full muscle layer with the same action.
const labels: Record<Key, Entry> = {
  Masseter: [
    "masseter",
    "masseter",
    "Press your fingers against your jaw as you bite. The thick outer part of this muscle shortens to raise the lower jaw.",
    16,
    "Masseter",
    "Closes jaw",
  ],
  "Masseter deep": [
    "deep-masseter",
    "deep masseter",
    "This shorter layer lies under the outer masseter. Together they lift the lower jaw toward the upper teeth.",
    16,
    "Masseter",
    "Closes jaw",
  ],
  Temple: [
    "temporalis",
    "temporalis",
    "A fan of muscle converges above the ear and pulls on the lower jaw. It closes the jaw and can draw it back.",
    19,
    "Temple",
    "Closes jaw",
  ],
  "Pterygoid medial": [
    "medial-pterygoid",
    "medial pterygoid",
    "On the inner side of the jaw, this muscle works with the masseter on the other side of the bone to bring the teeth together.",
    16,
    "Inner jaw",
    "Closes jaw",
  ],
  "Pterygoid inferior": [
    "lower-pterygoid",
    "lower lateral pterygoid",
    "The lower head helps draw the jaw forward as it opens. More pull from one side can direct the chin to the other side.",
    7,
    "Jaw",
    "Slides jaw forward",
  ],
  "Pterygoid superior": [
    "upper-pterygoid",
    "upper lateral pterygoid",
    "The upper head runs into the jaw joint, helping control the disc and the head of the jaw as you bite.",
    7,
    "Jaw joint",
    "Guides bite",
  ],
  Cheek: [
    "buccinator",
    "buccinator",
    "The cheek presses food back toward the molars. The tongue pushes from the other side so the bite stays between the teeth.",
    7,
    "Cheek",
    "Positions food",
  ],
  Lips: [
    "lip-ring",
    "orbicularis oris",
    "This muscle surrounds the mouth. It closes the lips to keep a mouthful inside and helps purse them for a whistle.",
    18,
    "Lip ring",
    "Closes lips",
  ],
  Orbit: [
    "eye-ring",
    "orbicularis oculi",
    "The outer ring squeezes the eye shut. A thinner part in the eyelid closes it gently when you blink. Here the outer ring is shown.",
    17,
    "Eye ring",
    "Closes eyelids",
  ],
  Smile: [
    "zygomatic-major",
    "zygomaticus major",
    "A band from the cheekbone draws the corner of the mouth up and outward in a smile.",
    20,
    "Cheek",
    "Lifts mouth corner",
  ],
  "Cheek lift": [
    "zygomatic-minor",
    "zygomaticus minor",
    "Closer to the nose than the larger band beside it, this muscle lifts the upper lip.",
    20,
    "Cheek",
    "Lifts upper lip",
  ],
  "Mouth corner out": [
    "risorius",
    "risorius",
    "This thin band draws the corner of the mouth sideways, widening the opening.",
    7,
    "Cheek",
    "Widens mouth",
  ],
  "Mouth corner down": [
    "mouth-down",
    "depressor anguli oris",
    "This band draws the corner of the mouth down toward the jaw.",
    20,
    "Mouth",
    "Draws corner down",
  ],
  "Mouth corner up": [
    "mouth-up",
    "levator anguli oris",
    "From the upper jaw, this muscle pulls up the corner of the mouth.",
    16,
    "Mouth",
    "Lifts corner",
  ],
  "Upper lip": [
    "upper-lip",
    "levator labii superioris",
    "A band below the eye lifts the upper lip, exposing the upper teeth.",
    16,
    "Upper lip",
    "Raises lip",
  ],
  "Lower lip": [
    "lower-lip",
    "depressor labii inferioris",
    "Pulling from the jaw, this muscle draws the lower lip down to expose the lower teeth.",
    16,
    "Lower lip",
    "Lowers lip",
  ],
  Chin: [
    "mentalis",
    "mentalis",
    "This small chin muscle pushes the lower lip upward and forward. It puckers the skin over the chin.",
    16,
    "Chin",
    "Lifts lower lip",
  ],
  "Nose bridge": [
    "procerus",
    "procerus",
    "A short pull over the bridge of the nose lowers the inner brow and wrinkles the skin between the eyes.",
    16,
    "Nose bridge",
    "Lowers brow",
  ],
  Nose: [
    "nasalis",
    "nasalis",
    "Different parts of this muscle can narrow or widen the nostril.",
    20,
    "Nose",
    "Shapes nostril",
  ],
  Nostril: [
    "nasolabial",
    "levator labii superioris alaeque nasi",
    "This narrow band runs beside the nose. It lifts the upper lip and widens the nostril.",
    16,
    "Nose",
    "Widens nostril",
  ],
  "Nose tip": [
    "nose-tip",
    "depressor septi nasi",
    "This small muscle pulls down the tissue between the nostrils.",
    16,
    "Nose",
    "Lowers nose tip",
  ],
  Frown: [
    "brow",
    "corrugator supercilii",
    "Pulling the eyebrow inward and down creates the vertical creases of a frown.",
    7,
    "Brow",
    "Pulls brow in",
  ],
  Forehead: [
    "frontalis",
    "frontalis",
    "The forehead muscle lifts the eyebrow and makes horizontal creases across the forehead.",
    16,
    "Forehead",
    "Raises brow",
  ],
  Scalp: [
    "occipitalis",
    "occipitalis",
    "At the back of the head this muscle pulls the scalp backward, tensioning the sheet over the skull.",
    16,
    "Scalp",
    "Pulls scalp back",
  ],
  Parotid: [
    "parotid",
    "parotid gland",
    "This gland sits in front of the ear. Its watery saliva travels across the jaw to the inside of the cheek.",
    5,
  ],
  Duct: [
    "parotid-duct",
    "parotid duct",
    "Follow the narrow tube across the masseter. It turns through the cheek to deliver saliva beside the second upper molar.",
    6,
  ],
};

export const expressions = (Object.keys(labels) as Key[]).flatMap((key) =>
  (["Left", "Right"] as const).map((side) => {
    const [slug, title, text, tissue, label, brief] = labels[key];
    const code = side.toLowerCase() + "-" + slug;
    return {
      id: "ZA-" + code,
      code,
      side,
      key,
      tissue,
      name: side + " " + title,
      text,
      cue: label && brief ? { name: label, action: brief } : undefined,
      muscle: tissue !== 5 && tissue !== 6,
    };
  }),
);
const byId = new Map(expressions.map((p) => [p.id, p]));
export const expressionCue = (id: string) => byId.get(id)?.cue;
export const expressionAction = (id: string) => byId.get(id)?.text;

export function expressionParts(data: typeof plates) {
  return expressions.map(({ id, key, name, tissue, muscle, side }) => {
    const g = packedSurface(data[key], key === "Temple" || key === "Forehead" || key === "Duct" ? 0 : 1);
    if (side === "Right") {
      g.scale(-1, 1, 1);
      const f = g.index!;
      for (let i = 0; i < f.count; i += 3) {
        const a = f.getX(i);
        f.setX(i, f.getX(i + 2));
        f.setX(i + 2, a);
      }
    }
    g.translate(-0.65, 1600, 0);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const source: SourceRange = {
      id,
      name,
      indexCount: g.index!.count,
      bounds: [min.clone().multiplyScalar(0.001).toArray(), max.clone().multiplyScalar(0.001).toArray()],
    };
    const count = g.getAttribute("position").count;
    const attr = new T.BufferAttribute(new Float32Array(4 * count), 4);
    for (let i = 0; i < count; i++) attr.setX(i, tissue);
    g.setAttribute("faceTissue", attr);
    return { g, muscle, source };
  });
}

const outer = new Set(expressions.map((e) => "surface~face-" + e.code));
export const beneathFace = (view: string) => view === "beneath" || view.endsWith("~beneath");
export const outerFace = (view: string) => outer.has(view.split("~").slice(0, 2).join("~"));
export function beneathView(view: string) {
  const part = view.split("~").slice(0, 2).join("~");
  return part.startsWith("surface~face-") && !outer.has(part) ? part + "~beneath" : "beneath";
}
export function showFaceLayer(g: T.BufferGeometry, beneath: boolean, covered = false) {
  g.setDrawRange(0, covered ? g.userData.exposedFaceCount : beneath ? g.userData.innerFaceCount : Infinity);
}
