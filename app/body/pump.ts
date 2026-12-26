import * as T from "three";
import { joinVessel, seatAorta } from "./heartJoints";
import { cast, moveCast } from "../pulse/chambers";
import type { Chamber, HeartCycle } from "../simulation/heart";
import type { VesselGraph } from "../physical/vessel-flow";
import { pumpKey, transport, type PumpPick, type Current } from "./beat";
import { stations, wallsOn, perfusion, highlight } from "./vascular";

const series = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const ids = (...ns: number[]) => ns.map((n) => "FJ" + n);
const paths: Record<Current, string[]> = {
  pulmonary: ids(...series(2881, 2924), ...series(2966, 3019)),
  toLeft: ids(...series(2925, 2965), ...series(3020, 3070)),
  aortic: ids(3413, 3411, 1931),
  toRight: ids(3645, 3441),
};
const rooms: Record<Chamber, string> = { lv: "FJ2422", rv: "FJ2423", ra: "FJ2424", la: "FJ2425" };
export const thoraxIds = [...Object.values(paths).flat(), ...Object.values(rooms)];

export function chamberCasts(
  structures: Map<string, T.BufferGeometry>,
  group: T.Group,
  keys = Object.keys(rooms) as Chamber[],
) {
  const cells = new Uint8Array(256 * 256);
  let x = 47;
  for (let i = 0; i < cells.length; i++) cells[i] = (x = (x * 16807) % 2147483647) % 256;
  const grain = new T.DataTexture(cells, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = grain.minFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const chambers = new Map<Chamber, ReturnType<typeof cast>>();
  const heart = new T.Group();
  heart.position.set(20, 1332, 22);
  group.add(heart);
  for (const k of keys) {
    const g = structures.get(rooms[k])?.clone().translate(-20, -1332, -22);
    if (!g) continue;
    const mesh = cast(g, k, grain);
    g.dispose();
    mesh.name = k;
    chambers.set(k, mesh);
    heart.add(mesh);
  }
  return { grain, chambers };
}
export function heartReturn(structures: Map<string, T.BufferGeometry>, graph: VesselGraph) {
  const registry = stations(graph);
  const group = new T.Group();
  const vessels = new Map<Current, ReturnType<typeof perfusion>>();
  for (const k of Object.keys(paths) as Current[]) {
    const g = wallsOn(registry, structures, paths[k]);
    if (!g) continue;
    const mesh = perfusion(g, k === "toLeft" || k === "aortic", k === "toLeft" ? 45 : 63);
    mesh.name = k;
    mesh.material.uniforms.lower.value = k === "aortic" || k === "toRight" ? 1212 : 0;
    vessels.set(k, mesh);
    group.add(mesh);
  }
  const { grain, chambers } = chamberCasts(structures, group);
  group.updateMatrixWorld(true);
  const joints: (() => void)[] = [];
  const lv = chambers.get("lv");
  if (lv) joints.push(seatAorta(lv));
  for (const [path, id] of [
    ["pulmonary", "rv"],
    ["toLeft", "la"],
    ["toRight", "ra"],
  ] as const) {
    const tube = vessels.get(path),
      room = chambers.get(id);
    if (tube && room) joints.push(joinVessel(tube.geometry, room, path));
  }
  const targets = [...chambers.values(), ...vessels.values()];
  return {
    group,
    pick(ray: T.Raycaster) {
      const h = ray.intersectObjects(targets, false).find((p) => p.point.y >= 1212);
      return h ? pumpKey(h.object.name) : undefined;
    },
    update(c: HeartCycle, phase: number, key?: PumpPick) {
      for (const [id, m] of vessels) {
        const u = m.material.uniforms;
        const v = transport(c, id, phase);
        u.sweep.value = v.progress;
        u.speed.value = Math.min(1, Math.sqrt(Math.abs(v.flux) / 300));
        highlight(m.material, id === key, !!key && id !== key);
        if (id === "aortic" || id === "toRight") {
          m.material.transparent = true;
          m.material.depthWrite = false;
          u.retreat.value = id === "aortic" && key !== "aortic" ? 0.8 : 0;
          if (id === "toRight" && !key) u.alpha.value = 0.58;
        }
      }
      // Leave the receiving or ejecting chamber visible through the fade.
      const connected =
        key === "toLeft"
          ? "la"
          : key === "toRight"
            ? "ra"
            : key === "aortic"
              ? "lv"
              : key === "pulmonary"
                ? "rv"
                : undefined;
      for (const [id, m] of chambers) {
        moveCast(m, id, c, phase, id === key);
        const dim = !!key && id !== key;
        m.material.uniforms.alpha.value = dim ? (id === connected ? 0.66 : 0.075) : 1;
        if (id === connected) m.material.uniforms.selected.value = 0.72;
        m.renderOrder = id === connected ? 2 : 0;
        m.material.transparent = dim;
        m.material.depthWrite = !dim;
      }
      group.updateMatrixWorld(true);
      for (const update of joints) update();
    },
    dispose() {
      grain.dispose();
      for (const m of targets) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}
