import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section, scatter, smallBall, spot } from "./cells";
import { type InteriorScene, diorama, noise, sheet, tissue, v3, sin, cos, pi, smooth } from "./tissue";
import { gastricSurface, top, half } from "./foveolar";
import { gastricState } from "./gastric";
import { chipMesh } from "./mealBreak";
import { barrierAt, bins, sampleLayer, acidPulse, type Barrier } from "../simulation/gastricBarrier";

const boundary = (x: number) => 23.6 + 1.59 * sin(0.14 * x) + 0.5 * sin(0.44 * x);
const height = (x: number, z: number) => z * top(x) + (1 - z) * boundary(x);
function meshwork(d: Section) {
  // Tangled mucin fibres embedded through the adherent layer. The mesh
  // remains in place when bicarbonate delivery changes.
  const strands: T.BufferGeometry[] = [];
  const nodules = scatter(d, "gel", smallBall(), spot(0x6a8886, 0.1), 1368);
  for (let i = 0; i < 92; i++) {
    const x = (2 * noise(i) - 1) * half,
      z = noise(12 * i + 1);
    const points = Array.from({ length: 10 }, (_, j) => {
      const px = half * Math.tanh((x + 7 * sin(i + j * 0.61) + 2.8 * cos(i * 0.41 + 1.85 * j)) / 41);
      const h = height(px, 0.14 + 0.72 * z + 0.11 * sin(j * 0.65 + 2 * i) + 0.025 * cos(j * 3 + i));
      const p = v3(px, h, 0.2 + 1.55 * noise(i * 371 + j));
      if (j % 2 === 1) nodules.put(p.x, p.y, p.z, 0.197, 0.11, 0.135, i + j);
      return p;
    });
    strands.push(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 31, 0.068 + 0.057 * noise(i + 34), 5, false),
    );
  }
  const paint = spot(0xafdfc9, 0.13);
  paint.transparent = true;
  paint.opacity = 0.36;
  paint.depthWrite = false;
  const network = d.add("gel", new T.Mesh(mergeGeometries(strands), paint));
  network.renderOrder = 3;
  for (const p of strands) p.dispose();
  nodules.end();
}

// Use identical fields and tints in the wall under the moving food and in
// the magnified sample. The brightness of the band follows local reaction.
export function colorBufferSection(
  film: ReturnType<typeof sheet>,
  state: Barrier,
  radius: number,
  level: (x: number, z: number) => number,
) {
  const t = state.t;
  for (let i = 0, k = 0; i <= film.rows; i++) {
    const z = i / film.rows;
    const a = Math.pow(Math.min(1, state.acid[i] * 1.78), 0.53);
    const b = Math.pow(Math.min(1, state.base[i] * 1.4), 0.6);
    const mix = Math.min(1, state.reaction[i] * 24);
    for (let j = 0; j <= film.columns; j++, k++) {
      const x = radius * ((2 * j) / film.columns - 1),
        y = level(x, z);
      const filaments = cos(0.85 * x + sin(0.49 * y + t * 16) + 0.27 * cos(x)) + sin(0.49 * x + 0.35 * y);
      const mag = 0.77 + 0.078 * filaments + 0.09 * sin(4 * x + 10 * z);
      const gold = a * mag * (0.79 + 0.17 * sin(z * 23 - 28 * t + filaments));
      const aqua = b * mag * (0.78 + 0.2 * sin(z * 27 + 26 * t + filaments));
      film.points.setXYZ(k, x, y, (0.15 * filaments + 0.125 * cos(0.52 * y - 6 * t)) * sin(pi * z));
      film.color.setXYZ(
        k,
        0.044 + gold + 0.055 * aqua + 0.78 * mix,
        0.083 + 0.33 * gold + 0.56 * aqua + 0.58 * mix,
        0.095 + 0.024 * gold + 0.47 * aqua + 0.32 * mix,
      );
    }
  }
  film.finish();
}

function mucusLayer(d: Section) {
  const film = sheet(bins - 1, 124),
    surface = sheet(18, 124);
  // Wrap both cut layers around the sides and back of the same patch.
  // Copy each border exactly so rotating reveals the same sampled depth.
  function wrap(front: ReturnType<typeof sheet>, mat: T.Material, id: string) {
    const side = sheet(front.rows, front.columns + 48);
    const mesh = d.add(id, new T.Mesh(side.g, mat));
    const fill = () => {
      for (let j = 0; j <= side.columns; j++) {
        const q = Math.min(front.columns, Math.max(0, 24 + front.columns - j));
        const depth = Math.min(j, side.columns - j, 24) / 24;
        for (let i = 0; i <= side.rows; i++) {
          const k = i * (side.columns + 1) + j,
            f = i * (front.columns + 1) + q;
          side.points.setXYZ(
            k,
            front.points.getX(f),
            front.points.getY(f) - 0.54 * depth,
            front.points.getZ(f) * (1 - depth) - 17 * depth,
          );
          side.color.setXYZ(
            k,
            front.color.getX(f) * 0.82,
            front.color.getY(f) * 0.82,
            front.color.getZ(f) * 0.82,
          );
        }
      }
      side.finish();
    };
    return { mesh, fill };
  }
  const material = tissue(0xffffff, "edge", 0.22, 2.23, 0.061);
  const face = d.add("gel", new T.Mesh(film.g, material));
  const juice = d.add("juice", new T.Mesh(surface.g, tissue(0xffedce, "edge", 0.17, 2.23, 0.046)));
  const gelSide = wrap(film, material, "gel");
  const fluidSide = wrap(surface, juice.material, "juice");
  const crumbs = scatter(d, "juice", chipMesh(1), tissue(0xf4bc78, "morsel", 0.36, 3.2), 100);
  crumbs.mesh.userData.suspended = true;
  const back = sheet(36, 124);
  for (let i = 0, k = 0; i <= back.rows; i++)
    for (let j = 0; j <= back.columns; j++, k++) {
      const x = half * ((2 * j) / back.columns - 1),
        u = i / back.rows;
      back.points.setXYZ(k, x, boundary(x) + 9.37 + 0.65 * cos(x * 0.26) - 0.54 * u, -u * 17);
      back.color.setXYZ(k, 0.64, 0.31, 0.095);
    }
  back.finish();
  d.add("juice", new T.Mesh(back.g, juice.material));
  function update(state: Barrier, stomach: ReturnType<typeof gastricState>) {
    const t = state.t;
    const load = acidPulse(t);
    // The challenge holds the incoming pulse constant across samples.
    // Changing the meal only changes material carried above the gel.
    const solids = stomach.amountVisible && !stomach.water ? stomach.fill : 0;
    for (let i = 0, k = 0; i <= surface.rows; i++)
      for (let j = 0; j <= surface.columns; j++, k++) {
        const x = half * ((2 * j) / surface.columns - 1),
          u = i / surface.rows;
        const wave =
          cos(22 * u - 7 * t + sin(x * 0.32 + 23 * t)) +
          sin(0.23 * x - 25 * t + 0.89 * sin(0.38 * x + 6 * u));
        const shade = 0.64 + 0.116 * wave;
        surface.points.setXYZ(
          k,
          x,
          boundary(x) + (9.37 + 0.65 * cos(0.26 * x)) * u,
          0.26 * wave * sin(pi * u),
        );
        surface.color.setXYZ(
          k,
          shade * (0.16 + 0.14 * solids + 0.72 * load),
          shade * (0.065 + 0.047 * solids + 0.24 * load),
          shade * (0.04 + 0.028 * solids),
        );
      }
    surface.finish();
    for (let i = 0; i < Math.round(95 * solids); i++) {
      const h = noise(i * 16);
      const u = (noise(i + 30) + (0.23 + 0.4 * h) * t) % 1,
        x = half * (2 * u - 1);
      const y = boundary(x) + 1.7 + 6 * h;
      const r =
        (0.32 + 1.01 * noise(i + 71) ** 2) *
        (1.07 - 0.52 * stomach.broken) *
        smooth(0, 0.04, u) *
        smooth(1, 0.96, u);
      crumbs.put(x, y, 0.56 + 0.29 * sin(i), 1.16 * r, r * 0.71, r * 0.6, 3 * t + i, 1.6 * t + i * 0.62);
    }
    crumbs.end();
    colorBufferSection(film, state, half, height);
    gelSide.fill();
    fluidSide.fill();
  }
  return { update, faces: [face, gelSide.mesh] };
}

function indicator(d: Section) {
  const ring = d.add("gel", new T.Mesh(new T.TorusGeometry(1.65, 0.22, 10, 39), spot(0xffffff, 0.87)));
  const stem = d.add("gel", new T.Mesh(new T.CylinderGeometry(0.25, 0.28, 42, 12), spot(0xb9cacf, 0.51)));
  stem.rotation.z = pi / 2;
  const core = d.add("gel", new T.Mesh(smallBall(), spot(0xffffff, 0.58)));
  const rim = d.add("gel", new T.Mesh(new T.CylinderGeometry(0.73, 0.49, 10, 16), spot(0x98bcc5, 0.31)));
  rim.rotation.z = pi / 2;
  for (const m of [ring, stem, rim, core]) m.raycast = () => {};
  return (s: Barrier, depth: number) => {
    const y = height(0, depth);
    ring.position.set(0, y, 3.19);
    stem.position.set(22.7, y, 3.19);
    rim.position.set(40.28, y, 3.19);
    core.position.copy(ring.position);
    const p = sampleLayer(s, depth);
    core.material.color.set(p.acid > 0.038 ? 0xffb242 : p.base > 0.038 ? 0x79efd4 : 0xcee0f4);
    core.material.emissive.copy(core.material.color);
  };
}

export function barrierScene(): InteriorScene {
  const d = diorama();
  const surface = gastricSurface(d);
  const gel = mucusLayer(d);
  meshwork(d);
  const mark = indicator(d);
  return {
    ...d,
    pick(ray) {
      const picked = d.pick(ray);
      if (picked !== "gel") return picked;
      const hit = ray.intersectObjects(gel.faces, false)[0];
      if (hit?.uv) return "gel-" + Math.round(100 * hit.uv.x);
      return picked;
    },
    update(f, _dt, _breath, target, depth, t = 0.974, _late, study) {
      const limited = !!study?.blocked;
      const s = barrierAt(t, limited);
      surface(t, limited);
      gel.update(s, gastricState(f));
      mark(s, depth);
      d.focus(target);
    },
  };
}
