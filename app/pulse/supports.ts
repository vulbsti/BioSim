import { valveParts } from "./valveParts";

// Source heads in the order of the local landmarks in valveSeat.
// The cord paths are illustrative. The left atlas names overlap, so
// use A and B for the two visible examples there.
export const heads = {
  "mitral-inner": {
    mesh: 2429,
    valve: "mitral",
    room: "lv",
    name: "Mitral cords · head A",
    short: "Mitral A",
    note: "Pressure closes both mitral flaps. The cords from this papillary muscle keep them from flipping into the atrium.",
  },
  "mitral-outer": {
    mesh: 2418,
    valve: "mitral",
    room: "lv",
    name: "Mitral cords · head B",
    short: "Mitral B",
    note: "This papillary muscle also supports both flaps. Watch the cords straighten as the valve closes.",
  },
  "tricuspid-septal": {
    mesh: 2437,
    valve: "tricuspid",
    room: "rv",
    name: "Septal papillary muscle",
    short: "Septal head",
    note: "This small muscle supports the septal and front flaps. Some cords can attach directly to the wall between ventricles.",
  },
  "tricuspid-front": {
    mesh: 2419,
    valve: "tricuspid",
    room: "rv",
    name: "Anterior papillary muscle",
    short: "Front head",
    note: "The pale cords reach the front and rear flaps. They brace the flaps as pressure rises in the right ventricle.",
  },
  "tricuspid-back": {
    mesh: 2430,
    valve: "tricuspid",
    room: "rv",
    name: "Posterior papillary muscle",
    short: "Rear head",
    note: "The rear and septal flaps share this support. Their edges meet as pressure builds in the right ventricle.",
  },
} as const;
export type Head = keyof typeof heads;
export const headKeys = Object.keys(heads) as Head[];
export const isHead = (id?: string | null): id is Head => !!id && Object.hasOwn(heads, id);
export const headForMesh = (mesh: number) => headKeys.find((id) => heads[id].mesh === mesh);
// Each side of a leaflet meets a different fan at its edge.
export function attachmentPair(k: "mitral" | "tricuspid", i: number) {
  const sequence = headKeys.filter((id) => heads[id].valve === k);
  return [sequence[i], sequence[(i + 1) % sequence.length]] as const;
}

// Derive the destinations directly from the two fan origins used
// when drawing each moving leaflet.
export function supportedLeaves(head: Head) {
  const side = heads[head].valve;
  return valveParts[side].filter((_, i) => attachmentPair(side, i).includes(head));
}

// The red byte is the visible part id at each pixel in the depth-tested
// valve view. A small gap between cords can be a single pixel wide.
// Allow a nearby cord only over the muscle behind it. A leaflet or
// ring under the pointer always wins, including during closure.
export function valveHit(pixels: Uint8Array, radius: number) {
  const size = radius * 2 + 1;
  const center = pixels[4 * (radius * size + radius)];
  if (center !== 6 || !radius) return center;
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (x * x + y * y <= radius * radius && pixels[4 * ((y + radius) * size + x + radius)] === 4) return 4;
    }
  }
  return center;
}
