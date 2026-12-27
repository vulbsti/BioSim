import * as T from "three";
import { glucoseShapes } from "./starch";
import { packedSurface } from "./packedSurface";
import albuminShell from "./albuminShell.json" with { type: "json" };
import { spot, type Section } from "./cells";
import { sin, cos, tissue, smooth } from "./tissue";
import { along, arc } from "./glomerularLining";

// Two independently enlarged examples. Do not infer clearance from
// the apparent ratio of their sizes to the drawn pore.
export function plasmaProtein(t: number) {
  const x = -4.65 + 16.55 * t;
  const d = 2.42 + 0.94 * cos(5.68 * t + 0.47) + 0.19 * sin(18 * t);
  return along(x, arc * 0.37 + 0.043 * cos(7 * t), -d);
}
export function constituents(scene: Section, atPore: (t: number, x: number) => T.Vector3) {
  const fold = packedSurface(albuminShell);
  const surface = tissue(0xc0aeff, "vessel", 0.32, 4.6, 0.04);
  const albumin = scene.add("albumin", new T.Mesh(fold, surface));
  albumin.scale.setScalar(0.293);
  const ring = glucoseShapes(2.45);
  const sugar = scene.add("glucose", new T.Mesh(ring.skeleton, spot(0xffcf40, 0.58)));
  const oxygen = scene.add("glucose", new T.Mesh(ring.oxygen, spot(0xf45f25, 0.34)));
  const light = new T.PointLight(0xffc03a, 1, 3.65, 1.4);
  scene.group.add(light);
  return (t: number, load: number, target: string) => {
    albumin.position.copy(plasmaProtein(t));
    albumin.rotation.set(-0.51 + 1.72 * t, 0.15 + 3.27 * t, -0.36 + 0.53 * sin(6 * t));
    sugar.visible = oxygen.visible = load > 0;
    // The same gold ring appears at the brush border in the first coil.
    // Narrow the ring's projection edge-on as it threads the slit.
    const narrow = smooth(0.48, 0.59, t) * smooth(0.78, 0.65, t);
    sugar.position.copy(atPore(t, -4));
    sugar.rotation.set(0.2 * sin(8 * t), 0.27 * cos(t * 9) + narrow * 1.04, -0.47 + 0.57 * sin(t * 4.1));
    oxygen.rotation.copy(sugar.rotation);
    oxygen.position.copy(sugar.position);
    light.position.copy(sugar.position);
    light.position.z += 0.42;
    light.intensity = load <= 0 ? 0 : target && target !== "glucose" ? 0.04 : 0.92;
  };
}
