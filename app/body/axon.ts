import * as T from "three";
import { diorama, v3, type InteriorScene } from "./tissue";
import { axonAt } from "./axonSignal";
import { nerveBundle } from "./nerveBundle";
import { sensoryFibre } from "./sensoryFibre";
import { bundleCentre, axonCentre } from "./nerveWall";

export const nerveZoom = ["axon", "axon-bundle", "axon-fibre", "axon-node"];
export function viewAxon(where: string) {
  switch (where) {
    case "axon-bundle":
      return { center: bundleCentre(0), h: 1.69, w: 3.76, dir: v3(0.68, 0.18, 0.76) };
    case "axon-fibre":
      return { center: axonCentre(0.24), h: 1.11, w: 3.92, dir: v3(0.57, -0.214, 1) };
    case "axon-node":
      return { center: axonCentre(0), h: 0.309, w: 0.552, dir: v3(0.286, 0.264, 0.921) };
    default:
      return { center: v3(0.65, 0.05, 0), h: 5.39, w: 9.7, dir: v3(0.713, 0.214, 0.668) };
  }
}
export function axonScene(): InteriorScene {
  const kit = diorama();
  const open = nerveBundle(kit);
  const base = kit.group.children.filter((o) => o instanceof T.Mesh);
  const pulse = sensoryFibre(kit);
  const layers = kit.group.children.filter((o) => o instanceof T.Mesh && !base.includes(o as T.Mesh));
  const light = new T.DirectionalLight(0x79b3ff, 0.65);
  light.position.set(2, -1, 4);
  kit.group.add(light);
  return {
    ...kit,
    update(_f, _dt, _cycle, target, opening, t = 0, _slow, study) {
      const zone = kit.group.userData.zone;
      const close = zone === "axon-fibre" || zone === "axon-node";
      for (const m of base) m.visible = !close && (zone !== "axon-bundle" || m.name === "bundle");
      const isolated = target && ["axon", "node", "myelin", "gates"].includes(target);
      const u = axonAt(t, !!study?.blocked);
      const depth = close ? 0.39 + 0.61 * opening : opening;
      if (!close) open(depth);
      pulse(u, depth);
      for (const m of layers) m.visible = m.name !== "gates" || close || opening > 0.39;
      kit.focus(target);
      for (const m of base) m.renderOrder = isolated ? -1 : 0;
    },
  };
}
