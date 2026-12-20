import type { Valve } from "../simulation/heart";

// BodyParts3D names in assets/heart/valves.json. Keep each ID with
// its anatomical name in valveSeat's order around the ring. Looking
// from the other side reverses the image, never the identity.
export const valveParts = {
  mitral: [
    ["FJ2420", "Anterior"],
    ["FJ2432", "Posterior"],
  ],
  tricuspid: [
    ["FJ2421", "Anterior"],
    ["FJ2433", "Posterior"],
    ["FJ2436", "Septal"],
  ],
  aortic: [
    ["FJ2426", "Left posterior"],
    ["FJ2431", "Right posterior"],
    ["FJ2435", "Anterior"],
  ],
  pulmonary: [
    ["FJ2434", "Right anterior"],
    ["FJ2417", "Left anterior"],
    ["FJ2427", "Posterior"],
  ],
} as const satisfies Record<Valve, readonly (readonly [string, string])[]>;

export type Leaflet = (typeof valveParts)[Valve][number][0];
export const leafletIds = Object.values(valveParts)
  .flat()
  .map(([id]) => id);
export const idsFor = (k: Valve): string[] => valveParts[k].map(([id]) => id);
const group = new Map<string, Valve>();
for (const k of Object.keys(valveParts) as Valve[]) for (const [id] of valveParts[k]) group.set(id, k);
export const leafletGroup = (id: string) => group.get(id);
export const isLeaflet = (id: string): id is Leaflet => group.has(id);
