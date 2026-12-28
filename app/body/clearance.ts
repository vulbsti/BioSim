import * as T from "three";
import { brush } from "./ciliaryStroke";
export { sweep } from "./ciliaryStroke";
import { type Section, scatter, spot } from "./cells";
import { v3, noise, smooth, sin, cos, pi, sheet, tissue } from "./tissue";

export type Inside = (u: number, a: number) => number;
export type Surface = (u: number, a: number, r: number, point: T.Vector3) => T.Vector3;

// Dust travels with the mucus regardless of the direction of air.
export const upstream = (seed: number, breaths: number) => 1 - ((seed + breaths / 6) % 1);

// Mostly advect on each effective stroke. Other cilia still beat while
// one patch resets. Over the five strokes the film advances one spacing.
export function filmTravel(phase: number) {
  const beat = 5 * phase;
  const f = beat - Math.floor(beat);
  return (Math.floor(beat) + 0.58 * f + 0.42 * smooth(0, 0.48, f)) / 5;
}

export function fleck(id: number, travel: number, arc: number) {
  const lane = (id - 1) % 12;
  // Seven positions cover the six spacings and the one arriving at
  // the far edge. A selected particle exits instead of wrapping around.
  const at = 1 - ((6 * noise(lane * 4 + 402)) % 1);
  return {
    u: (at + Math.floor((id - 1) / 12) - travel) / 6,
    a: (noise(lane + 71) * 1.96 - 0.98) * arc,
    lane,
  };
}

// Radius at the moving surface. Keep dust in contact with the film,
// including on a folded, narrowed airway and when transport is stopped.
export function filmHeight(u: number, a: number, travel: number) {
  const x = 2 * pi * (6 * u + travel);
  return 1.59 + 0.077 * cos(11 * a + x) + 0.054 * sin(3 * a + 2 * x);
}
export function lining(scene: Section, point: Surface, include?: (u: number, a: number) => boolean) {
  const { mat, move } = brush(scene, point, include);
  // Irregular specks embedded at the top of the film. These are the
  // only free grains here, so a tap and a dragged breath track the same dust.
  function dustShape(detail: number) {
    const grain = new T.IcosahedronGeometry(1, detail),
      grit = grain.getAttribute("position");
    for (let i = 0; i < grit.count; i++) {
      const x = grit.getX(i),
        y = grit.getY(i),
        z = grit.getZ(i);
      const r =
        0.89 +
        0.15 * sin(15 * x + 2 * y + 7 * z) +
        0.14 * cos(3 * x + 9 * y - 3 * z) +
        0.064 * sin(19 * y + 23 * z - 13 * x);
      grit.setXYZ(i, r * x, r * y, r * z);
    }
    grain.computeVertexNormals();
    return grain;
  }
  const grain = dustShape(3);
  const dirt = spot(0x79411e, 0.009);
  dirt.roughness = 0.69;
  const dust = scatter(scene, "mucus", grain, dirt, 84);
  const highlight = tissue(0xe59443, "morsel", 0.58, 6.9, 0.126);
  highlight.emissive.setHex(0x562101);
  const selected = scene.add("mucus", new T.Mesh(dustShape(13), highlight));
  selected.renderOrder = 4;
  dust.mesh.renderOrder = 3;
  const o = new T.Object3D();
  return (phase: number, arc: number, r: Inside, target: string, chosen: number, close: boolean) => {
    // Keep the other half of the mechanism legible under selection.
    if (target === "mucus") mat.opacity = 0.56;
    if (target === "cilia") dirt.opacity = 0.74;
    if (chosen) {
      mat.opacity = 0.94;
      mat.depthWrite = true;
      dirt.opacity = 0.25;
      dirt.transparent = true;
      dirt.depthWrite = false;
    } else if (target === "mucus") {
      mat.depthWrite = false;
      dirt.opacity = 1;
      dirt.transparent = false;
      dirt.depthWrite = true;
    }
    move(phase, arc, r, close);
    // Six successive spacings per lane. A breath advances the film
    // by one spacing, so the full pattern is continuous across replay.
    for (let i = 0; i < 84; i++) {
      const travel = filmTravel(phase),
        { u, a, lane } = fleck(i + 1, travel, arc);
      if (u <= 0 || u >= 0.97 || (include && !include(u, a))) {
        dust.put(0, 0, 0, 0);
        continue;
      }
      const p = point(u, a, r(u, a) - filmHeight(u, a, travel), o.position);
      const size = 0.245 + 0.27 * noise(lane + 1);
      const k = size * smooth(0, 0.04, u) * (1 - smooth(0.84, 0.97, u));
      dust.put(p.x, p.y, p.z, k * 1.32, k * 0.85, 0.82 * k, 2.1 * lane);
    }
    dust.end();
    selected.visible = !!chosen;
    if (chosen) {
      dust.mesh.getMatrixAt(chosen - 1, o.matrix);
      if (o.matrix.elements[0] === 0 && o.matrix.elements[1] === 0) {
        selected.visible = false;
        return;
      }
      o.matrix.decompose(selected.position, selected.quaternion, selected.scale);
      selected.scale.multiplyScalar(1.014);
      selected.userData.grain = chosen;
    }
  };
}

// Tapered streaks show the direction of air in the open space.
// Their travel reverses with regional filling and slows near a turn.
export function air(scene: Section, point: Surface, fork: Surface) {
  const data = Array.from({ length: 26 }, (_, i) => {
    const g = sheet(23, 3);
    const m = new T.MeshBasicMaterial({
      color: 0x8debff,
      transparent: true,
      opacity: 0.4,
      side: T.DoubleSide,
      depthWrite: false,
    });
    const o = scene.add("stream", new T.Mesh(g.g, m));
    o.renderOrder = 3;
    return { o, g, m, i };
  });
  const p = v3();
  return (fill: number, flow: number, r: Inside, bore: boolean, selected: string) => {
    // The cutaway also appears inside a small circular lens. Keep
    // directional streaks legible at this scale as the current wanes.
    // Scale the streaks down in the throat and again in the fork.
    const strength = Math.min(1, Math.abs(flow) * 0.33);
    for (const { o, g, m, i } of data) {
      const peak = (fill * 1.23 + noise(i + 369)) % 1;
      m.color.set(flow > 0 ? 0x86efff : 0xffbf6b);
      m.opacity =
        (bore ? 0.23 * strength : 0.83 * Math.pow(strength, 0.37)) *
        (0.46 + 0.54 * noise(170 + i)) *
        (selected && selected !== "stream" ? 0.1 : 1);
      o.visible = strength > 0.008;
      if (!o.visible) continue;
      for (let j = 0; j <= g.rows; j++) {
        const t = j / g.rows;
        const u = 1.5 * peak + (t - 0.73) * (bore ? 0.224 : 0.33) * Math.sign(flow);
        const a = i * 2.37 + 0.38 * sin(i + Math.min(1, u) * 6);
        const space = r(Math.max(0, Math.min(1, u)), a) - 2;
        const d = (0.29 + 0.39 * noise(i * 5 + 239)) * space;
        const width = bore ? 0.52 : Math.min(space * 0.18, 2.1 - 1.53 * smooth(1, 1.28, u));
        const v = Math.min(1, smooth(0, 0.055, u), smooth(0, 0.068, 1.5 - u));
        const k = Math.pow(sin(pi * t), 0.82) * (0.12 + 0.88 * t) * v * (selected === "stream" ? 1.35 : 1);
        if (u > 1) fork(Math.min(1, 2 * (u - 1)), a, d, p);
        else point(Math.max(0, u), a, d, p);
        for (let l = 0; l <= g.columns; l++) {
          const offset = (l / g.columns) * 2 * pi;
          g.points.setXYZ(
            j * (g.columns + 1) + l,
            p.x,
            p.y + k * width * sin(offset),
            p.z + k * width * cos(offset),
          );
        }
      }
      g.finish();
    }
  };
}
