import * as T from "three";
import { spot, type Section } from "./cells";
import { place } from "./lipidPatch";
import { protein } from "./muscleProteins";
import { type Membrane, relayStep } from "./recruitment";
import { v3 } from "./tissue";

// Three independent structures. Movement and changes in brightness
// stage the order of events, not an observed complex or a trajectory.
// Insulin never crosses. IRS, PI3K and lipid intermediates between the
// insulin receptor and Akt are compressed into the first highlighted step.
export function insulinRelay(scene: Section) {
  const paint = new Set<T.Material>();
  function part(which: "akt" | "tbc" | "rab", color: number) {
    const mat = spot(color, 0.12);
    mat.side = T.DoubleSide;
    paint.add(mat);
    return scene.add(which, new T.Mesh(protein(which), mat));
  }
  const akt = part("akt", 0x5aaaff),
    tbc = part("tbc", 0xea689b),
    rab = part("rab", 0x9bcf50);
  const outward = v3();
  return {
    paint,
    proteins: [akt, tbc, rab],
    update(m: Membrane, phase: number, active: boolean) {
      const { recruit, pass, release, rest } = relayStep(phase, active);
      // Keep the small Rab switch on the cytosolic face while the same
      // patch of vesicle membrane rises, opens and joins the surface.
      place(m.cap(0.739), -1.21, -4.25, rab.position, outward);
      rab.rotation.set(0.12, 1.17, 0.55 * release + Math.atan2(outward.y, outward.x));
      rab.material.emissiveIntensity = 0.07 + 0.61 * release * (1 - rest);
      // Pull the GAP domain away to show loss of restraint. Its separate
      // regulatory sites are outside the displayed experimental fragment.
      tbc.position.set(-8.21 - 4.4 * release, -22.94 - 3.15 * release, -3.86 + 4.7 * release);
      tbc.rotation.set(0.05 + 0.61 * release, -0.74, 0.34 - 1.1 * release);
      tbc.material.emissiveIntensity = 0.11 + 0.54 * pass * (1 - release);
      // The activated kinase is blue, distinct from the teal insulin
      // bound above the bilayer. Its path indicates which step comes next.
      akt.position.set(
        -20.1 + recruit + 5.8 * pass - 4.2 * rest,
        -14.65 + 8.4 * recruit - 12.1 * pass + 5.65 * rest,
        1.9 - 3.55 * pass + 2.8 * rest,
      );
      akt.rotation.set(0.2, 0.71 * recruit + 0.7 * pass, 0.27 - 0.53 * recruit + 0.43 * rest);
      akt.material.emissiveIntensity = 0.09 + 0.52 * recruit * (1 - rest);
    },
  };
}
