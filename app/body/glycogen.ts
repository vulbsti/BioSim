import * as T from "three";
import { scatter, smallBall, spot, type Section } from "./cells";
import { v3, tissue, cos, sin, pi, noise, sat, min, max } from "./tissue";
import type { Frame } from "./model";

// Whole-muscle tracer mass controls coverage in this magnified sample.
// One symbol is a fraction of a gram in the display, never one molecule.
// Use the same conversion for every trial. The oldest part is shown at
// a different scale so that the much smaller new contribution can be seen.
export const unitsPerGram = 64;
export const sites = [v3(-80, -23, 8), v3(-41, -28, 9), v3(-1, -18, 8), v3(40, -26, 9), v3(80, -19, 8)];
type Unit = { site: number; p: T.Vector3; from: T.Vector3; r: number; angle: number };
function branch(site: number, spoke: number) {
  const center = sites[site],
    seed = 33.6 * site + 17.81 * spoke;
  const angle = ((spoke + 0.18 * sin(seed)) * pi) / 4 + 0.52 * site;
  const units: Unit[] = [];
  let at = center.clone().add(v3(4.2 * cos(angle), 4.2 * sin(angle), 3.95 + 0.6 * sin(seed * 2)));
  function extend(from: T.Vector3, n: number, dir: number, depth: number) {
    let p = from;
    for (let i = 0; i < n; i++) {
      const t = seed + units.length * 7.13;
      const a = dir + 0.36 * cos(i + seed) + 0.19 * sin(t);
      const d = 1.82 + 0.27 * cos(t * 3.17);
      const previous = p;
      p = p.clone().add(v3(d * cos(a), d * sin(a), depth + 0.51 * sin(1.7 * t)));
      units.push({ site, p, from: previous, r: 1.27 + 0.27 * noise(5 + t), angle: a });
    }
    return p;
  }
  // A radial stem forks into shorter, less ordered outer chains. Earlier
  // residues always keep their positions when a later one is drawn.
  at = extend(at, 2, angle, 0.37);
  for (const side of [1, -1]) {
    const arm = extend(at, 3, angle + side * 0.51, side * 0.74);
    for (const turn of [-1, 1]) extend(arm, 3, angle + side * 0.24 + 0.66 * turn, -0.64 * turn);
    extend(at, 5, angle + side * 0.17, 1.72);
  }
  return units;
}
// Extend a few chains together before starting the next set. The same
// granule and the same branch always stand for the same cumulative range.
export const chains = (() => {
  const blocks = Array.from({ length: 40 }, (_, i) =>
    branch([2, 1, 3, 4, 0][i % 5], (Math.floor(i / 5) * 3 + 2 * i + 1) % 8),
  );
  // Successive passes visit all eight spokes on each core.
  const order: Unit[] = [];
  for (let i = 0; i < blocks.length; i += 20)
    for (let j = 0; j < blocks[i].length; j++) for (let k = 0; k < 20; k++) order.push(blocks[i + k][j]);
  return order;
})();
export function granules(scene: Section, beneath?: T.Group) {
  const ball = smallBall();
  const cores = scatter(
    scene,
    beneath ? "glycogen" : "reserve",
    new T.SphereGeometry(1, 18, 12),
    tissue(0x755165, "vessel", 0.5, 9),
    sites.length,
  );
  const older = scatter(
    scene,
    beneath ? "glycogen" : "reserve",
    ball,
    tissue(beneath ? 0x744855 : 0xb18591, "vessel", 0.47, 7),
    sites.length * 106,
  );
  const grains = scatter(scene, "glycogen", ball, spot(beneath ? 0xbc6932 : 0xffb633, 0.26), chains.length);
  const edges = scatter(scene, "glycogen", ball, spot(beneath ? 0xd38445 : 0xffdb77, 0.39), chains.length);
  // In paired muscle samples the same cumulative amounts occupy the
  // same addresses. Tint only growth beyond the smaller of the two.
  const excess = beneath ? undefined : scatter(scene, "glycogen", ball, spot(0x32ddff, 0.62), chains.length);
  if (beneath) for (const layer of [cores, older, grains, edges]) beneath.add(layer.mesh);
  return (f: Frame, comparison?: import("./depth").Study["pairedStore"]) => {
    const reserve = Math.cbrt(max(0, f.muscleStore - f.mealMuscle) / 400);
    for (const [index, p] of sites.entries()) {
      if (comparison?.oneGranule && index !== 2) continue;
      cores.put(p.x, p.y, p.z, 5.5 * reserve, 5.5 * reserve, 4.8 * reserve);
      for (let i = 0; i < 106; i++) {
        const a = i * 2.39996 + index,
          h = (i / 105) * 1.84 - 0.84;
        const length = reserve * (5.24 + 1.15 * noise(index * 11 + i));
        const d = length * Math.sqrt(1 - h * h);
        older.put(
          p.x + d * cos(a),
          p.y + d * sin(a),
          p.z + length * h,
          1.24 * reserve,
          1.22 * reserve,
          1.31 * reserve,
          a,
        );
      }
    }
    const filled = min(chains.length, max(0, f.mealMuscle * unitsPerGram));
    const shared = comparison ? comparison.sharedGrams * unitsPerGram : filled;
    for (let i = 0; i < filled; i++) {
      const { p, r, angle, site } = chains[i];
      if (comparison?.oneGranule && site !== 2) continue;
      const radius = r * Math.cbrt(sat(filled - i));
      // A fractional tip keeps its true volume and takes the colour
      // that accounts for most of it. Never add a missing counterpart.
      const batch = excess && i + 0.5 * sat(filled - i) > shared ? excess : i % 3 === 1 ? edges : grains;
      batch.put(p.x, p.y, p.z, radius * 1.08, radius * 0.94, radius, angle);
    }
    for (const m of [cores, older, grains, edges]) m.end();
    excess?.end();
  };
}
