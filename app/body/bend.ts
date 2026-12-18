import * as T from "three";
import { refine } from "../pulse/refine";
import { diorama, sheet, tissue, v3, noise, bump, smooth, pi, sin, cos, type InteriorScene } from "./tissue";
import { conduit, current } from "./ducts";
import { outerPaint } from "./biliary";
import { instancedEnd } from "./intestine";
import type { BodyMeshes } from "./anatomy";
import { crossSection, entryAt, passing, pylorusAt, papillaAt, type Ring, type Inlet } from "./inlet";

const count = 332,
  tau = 2 * pi;
type Grid = ReturnType<typeof sheet>;
function put(grid: Grid, i: number, j: number, r: Ring, x: number, z: number) {
  const { p, side: u, front: w } = r;
  grid.points.setXYZ(
    i * (grid.columns + 1) + j,
    p.x + x * u.x + z * w.x,
    p.y + x * u.y + z * w.y,
    p.z + x * u.z + z * w.z,
  );
}
const lip = new T.Color(0xa64339),
  fat = new T.Color(0xffcd87),
  layer = new T.Color(0xd46f56),
  cut = new T.Color(0xfdb276);
// A thick moving wall. Cut surfaces stay attached to both the contracting
// outside and folded inside, including the thick sphincter.
function wallSection(
  g: Grid,
  r: Ring,
  i: number,
  j: number,
  a: number,
  out: number,
  inner: number,
  lining: boolean,
) {
  const s = r.s,
    d = s - pylorusAt,
    along = s - papillaAt;
  const f = sin(11 * a + s * 0.35) + 0.53 * sin(19 * a - s * 0.57) + 0.64 * cos(6 * a + s * 0.17);
  const w = sin(a),
    z = cos(a);
  const base = out + 0.18 * f;
  if (!lining) {
    put(g, i, j, r, base * w, base * z);
    return base;
  }
  const h = 1.31 * s + 0.57 * f + 0.34 * cos(6 * a) + 0.91 * cos(2 * a + 0.42 * s) + 1.2 * sin(0.33 * s);
  const ridge = (0.5 + 0.5 * cos(h)) ** 3;
  const longitudinal = (0.5 + 0.5 * sin(15 * a + 0.25 * s + f * 0.6)) ** 1.6;
  const landing = bump(along / 4) * bump((a - 1.69) / 0.55);
  const ring =
    smooth(17, 55, d) * (0.23 + ridge * (0.86 + 0.37 * sin(4 * a - s * 0.24))) * (1 - 0.8 * landing);
  const pad = (1.24 * longitudinal + 0.32 * f) * smooth(-1, -12, d);
  const fold = ring + pad;
  const groove = (0.5 + 0.5 * sin(18 * a + f * 0.63)) * r.gate;
  const radius = inner * (1 - 0.119 * groove) - 1.22 * fold - 0.12 * f * (1 - r.gate);
  const value = 1 - 0.19 * ridge - 0.29 * landing + 0.064 * f;
  const k = i * (g.columns + 1) + j;
  g.color.setXYZ(k, value + 0.23 * r.gate, value * (1 - 0.31 * r.gate), value * 0.89);
  put(g, i, j, r, radius * w, radius * z);
  return radius;
}

export function bendScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama(),
    { add } = scene;
  const rows = Array.from({ length: count + 1 }, (_, i) => crossSection(i / count));
  const wall = sheet(count, 40),
    lining = sheet(count, 72),
    cuts = [sheet(count, 13), sheet(count, 13)],
    caps = [sheet(7, 72), sheet(7, 72)],
    liquid = sheet(count, 32);
  const outside = tissue(0xbe5540, "muscle", 0.39, 1.9, 0.15),
    mucosa = tissue(0xe78e75, "mucosa", 0.3, 2.3, 0.24);
  const edge = tissue(0xffffff, "edge", 0.47, 1.6, 0.11);
  // Share the moving vertex buffers. The sphincter has its own picking
  // range, so the surrounding lining can fade without losing the ring.
  function section(g: Grid, name: string, paint: T.MeshStandardMaterial) {
    const start = rows.findIndex((r) => r.s >= pylorusAt - 5);
    const end = rows.findIndex((r) => r.s >= pylorusAt + 5);
    const stride = g.columns * 6;
    const indices = g.g.index!.array;
    const ringPaint = paint.clone();
    ringPaint.onBeforeCompile = paint.onBeforeCompile;
    ringPaint.customProgramCacheKey = paint.customProgramCacheKey;
    const region = new T.BufferGeometry();
    for (const [k, attr] of Object.entries(g.g.attributes)) region.setAttribute(k, attr);
    region.setIndex(new T.BufferAttribute(indices.slice(start * stride, end * stride), 1));
    g.g.setIndex(
      new T.BufferAttribute(
        new Uint32Array([...indices.slice(0, start * stride), ...indices.slice(end * stride)]),
        1,
      ),
    );
    add("gate", new T.Mesh(region, ringPaint));
    add(name, new T.Mesh(g.g, paint));
  }
  section(wall, "bowel", outside);
  section(lining, "folds", mucosa);
  for (const c of cuts) section(c, "bowel", edge);
  for (const g of caps) add("bowel", new T.Mesh(g.g, edge));
  const currentPaint = tissue(0xffffff, "chyme", 0.23, 1.77, 0.152);
  const stream = add("portion", new T.Mesh(liquid.g, currentPaint));
  const waterPaint = tissue(0xffffff, "fluid", 0.17, 1.7, 0.15);
  waterPaint.vertexColors = true;
  const debris = add(
    "portion",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xffffff, "morsel", 0.35, 2), 320),
  );
  const scratch = new T.Object3D(),
    tone = new T.Color();
  const anchor = rows.findIndex((r) => r.s >= papillaAt);
  const fold = add(
    "papilla",
    new T.Mesh(new T.TorusGeometry(1.61, 0.87, 18, 40), tissue(0xa44a33, "vessel", 0.29, 2)),
  );
  const lipMesh = add(
    "papilla",
    new T.Mesh(new T.TorusGeometry(1.16, 0.55, 16, 36), tissue(0xff9876, "vessel", 0.27, 2)),
  );
  const mouth = add("papilla", new T.Mesh(new T.SphereGeometry(1.15, 24, 16), tissue(0x531615, "vessel")));
  const context = meshes?.get("pancreas")?.geometry;
  const shell = outerPaint(true, 0xf0a469);
  shell.side = T.FrontSide;
  shell.transparent = true;
  shell.depthWrite = false;
  shell.opacity = 0.39;
  if (context) add("pancreas", new T.Mesh(context.clone(), shell)).renderOrder = 2;
  const ducts = ["FJ3079", "FJ1896"].map((id, i) => {
    const source = meshes?.structures.get(id);
    const key = i ? "pancreas" : "bile";
    const light = current(i ? 0x4eaa98 : 0x9fa342, i ? 0x89ffec : 0xd3f859, 3.6);
    if (source) add(key, new T.Mesh(refine(source, 1), tissue(i ? 0x56bda9 : 0xbec844, "vessel", 0.38, 1.5)));
    add(
      key,
      new T.Mesh(
        conduit(
          i
            ? [
                [-39.9, 1100.7, 20],
                [-42.4, 1100.5, 19],
                [-44, 1100, 17.4],
                [-45.8, 1099.6, 15.3],
              ]
            : [
                [-40.6, 1102, 18.9],
                [-42, 1100, 18.4],
                [-43.7, 1099.9, 16.7],
                [-45.7, 1099.6, 15.2],
              ],
          i ? 0.81 : 1.17,
          32,
        ),
        light.paint,
      ),
    );
    const jet = sheet(58, 12);
    const fluid = tissue(i ? 0x92eedb : 0xd6e75e, "vessel", 0.19, 1.35, 0.16);
    fluid.emissive.setHex(i ? 0x155549 : 0x697213);
    const tube = add(key, new T.Mesh(jet.g, fluid));
    return { light, jet, tube };
  });
  const temp = new T.Color(),
    pale = new T.Color(0xf6dd88),
    rich = new T.Color(0xd78a37),
    aqua = new T.Color(0x328dac),
    sky = new T.Color(0xb4f8ff);
  const crumb = new T.Color(0x79311c);
  let time = 0;
  function contents(i: number, r: Ring, state: Inlet, h: ReturnType<typeof passing>) {
    const s = r.s,
      d = s - papillaAt;
    const phase = s * 0.26 - time * 4.9;
    const blend = smooth(-1, 33, d) * (state.bile + state.enzymes) * 0.45;
    const wide = h.fluid;
    for (let j = 0; j <= liquid.columns; j++) {
      const a = (tau * j) / liquid.columns;
      const ridge =
        sin(phase + sin(4 * a + phase * 0.37) + cos(7 * a - phase * 0.32)) + 0.33 * cos(phase * 2.7 + 9 * a);
      const y = wide * (1 + 0.091 * ridge + 0.053 * cos(5 * a + phase));
      const variation = 0.5 + 0.45 * sin(phase * 0.79 + 2 * a + 1.97 * sin(phase * 0.39 + 3 * a));
      const mix = blend * (0.2 + 0.8 * variation);
      const light = 0.97 + 0.17 * ridge;
      if (state.water) temp.copy(aqua).lerp(sky, 0.07 + 0.27 * variation);
      else temp.copy(rich).lerp(pale, mix + 0.1 * variation);
      liquid.color.setXYZ(i * (liquid.columns + 1) + j, temp.r * light, temp.g * light, temp.b * light);
      put(
        liquid,
        i,
        j,
        r,
        sin(a) * y * 1.1 - 0.09 * wide + 0.1 * wide * sin(phase),
        h.depth + cos(a) * y * 0.89 - 0.06 * wide,
      );
    }
  }
  const origin = v3();
  function secretion(a: Inlet) {
    const r = rows[anchor];
    const inner = passing(r, a).inside;
    origin
      .copy(r.p)
      .addScaledVector(r.side, inner - 0.94)
      .addScaledVector(r.front, -1.64);
    const normal = r.side
      .clone()
      .negate()
      .addScaledVector(r.front, 0.61)
      .addScaledVector(r.along, 0.27)
      .normalize();
    for (const [idx, m] of [fold, lipMesh, mouth].entries()) {
      m.position.copy(origin).addScaledVector(normal, [0, 0.6, 0.22][idx]);
      m.quaternion.setFromUnitVectors(v3(0, 0, 1), normal);
      m.scale.set(1, 1.19, idx === 2 ? 0.47 : 1);
    }
    for (const [idx, duct] of ducts.entries()) {
      const level = idx ? a.enzymes : a.bile;

      duct.tube.visible = level > 0.001;
      if (!duct.tube.visible) continue;
      const { jet } = duct;
      for (let i = 0; i <= jet.rows; i++) {
        const u = i / jet.rows;
        const row = crossSection((anchor + u * 34) / count);
        const h = passing(row, a);
        const phase = 5 * u - time * 2.4 + idx * 0.34;
        const q = 1 - (1 - u) ** 6;
        const angle = 1.11 - 3.2 * u + idx * 0.52 + 0.38 * sin(phase);
        const x = (1 - q) * (inner - 1.52) + q * h.fluid * (0.93 * sin(angle) - 0.06);
        const z = (1 - q) * (-1.51 + idx * 0.66) + q * (h.depth + h.fluid * (0.89 * cos(angle) - 0.05));
        const radius =
          (0.71 + idx * 0.058) *
          Math.sqrt(level) *
          (1 + 0.14 * sin(phase * 3.7)) *
          (1 - smooth(0.35, 0.95, u));
        for (let j = 0; j <= jet.columns; j++) {
          const b = (j * tau) / jet.columns;
          put(jet, i, j, row, x + radius * (1 + 0.75 * q) * sin(b), z + radius * (1 - 0.5 * q) * cos(b));
        }
      }
      jet.finish();
    }
  }
  function particles(a: Inlet) {
    let n = 0;
    if (!a.water) {
      for (let k = 0; k < 320; k++) {
        const u = (noise(k + 9914) + (time * 83) / (4.4 * rows[count].s)) % 1;
        const r = crossSection(u);
        const h = passing(r, a);
        if (h.fluid < 0.51) continue;
        const size =
          Math.min(0.32 + 0.87 * noise(k + 563), 0.36 * h.fluid) *
          (0.86 + 0.25 * sin(k * 1.4 + time)) *
          (1 - 0.33 * smooth(papillaAt, papillaAt + 57, r.s));
        const angle =
          k * 17.31 + 0.66 * sin(5 * u + time * 0.85 + k) - smooth(papillaAt, papillaAt + 64, r.s) * 2.2;
        const d = h.fluid * (0.76 + 0.29 * noise(k * 52));
        scratch.position
          .copy(r.p)
          .addScaledVector(r.side, d * (1.08 * sin(angle) - 0.07))
          .addScaledVector(r.front, h.depth + d * (0.9 * cos(angle) - 0.045));
        scratch.rotation.set(time * 0.74 + k, 1.1 * k + time * 0.35, k);
        scratch.scale.set(size * 1.22, size * 0.68, size);
        scratch.updateMatrix();
        debris.setMatrixAt(n, scratch.matrix);
        debris.setColorAt(n++, tone.copy(crumb).lerp(pale, noise(k + 5021)));
      }
    }
    if (debris.instanceColor) debris.instanceColor.needsUpdate = true;
    instancedEnd(debris, n);
  }
  return {
    group: scene.group,
    dispose() {
      scene.dispose();
      waterPaint.dispose();
      currentPaint.dispose();
    },
    pick: scene.pick,
    update(f, dt, _breath, target, opening, elapsed) {
      time = elapsed ?? time + dt;
      const a = entryAt(f, time);
      const max = opening * 1.32;
      scene.focus(target);
      shell.opacity = target ? (target === "pancreas" ? 0.81 : 0.053) : 0.72 - 0.49 * opening;
      for (const d of ducts) d.light.update(dt, d === ducts[0] ? a.bile : a.enzymes, 1.35);
      stream.material = a.water ? waterPaint : currentPaint;
      if (a.water) {
        waterPaint.transparent = currentPaint.transparent;
        waterPaint.opacity = currentPaint.opacity;
        waterPaint.depthWrite = currentPaint.depthWrite;
      }
      stream.visible = a.load.amountVisible || a.amount > 0.01;
      for (let i = 0; i <= count; i++) {
        const r = rows[i],
          h = passing(r, a);
        const gap = max * (0.91 + 0.078 * sin(0.118 * r.s));

        for (let j = 0; j <= wall.columns; j++) {
          const a = gap + ((tau - 2 * gap) * j) / wall.columns;
          wallSection(wall, r, i, j, a, h.outside, h.inside, false);
        }
        for (let j = 0; j <= lining.columns; j++) {
          const a = gap + ((tau - 2 * gap) * j) / lining.columns;
          const inner = wallSection(lining, r, i, j, a, h.outside, h.inside, true);

          if (j !== 0 && j !== lining.columns && i !== 0 && i !== count) continue;
          const base =
            h.outside +
            0.18 *
              (sin(11 * a + r.s * 0.35) + 0.53 * sin(19 * a - r.s * 0.57) + 0.64 * cos(6 * a + r.s * 0.17));
          const fill = (g: Grid, u: number, v: number, s: number) => {
            const radius = inner + s * (base - inner);
            put(g, u, v, r, radius * sin(a), radius * cos(a));
            const hue =
              s < 0.12 ? lip : s < 0.35 ? cut : s < 0.46 ? fat : s < 0.8 ? layer : s < 0.95 ? lip : cut;
            const c = 0.91 + 0.075 * cos(r.s * 0.43 + s * 19);
            g.color.setXYZ(u * (g.columns + 1) + v, c * hue.r, c * hue.g, c * hue.b);
          };
          if (j === 0 || j === lining.columns) {
            const g = cuts[j === 0 ? 0 : 1];
            for (let v = 0; v <= g.columns; v++) fill(g, i, v, v / g.columns);
          }
          if (i === 0 || i === count) {
            const g = caps[i === 0 ? 0 : 1];
            for (let u = 0; u <= g.rows; u++) fill(g, u, j, u / g.rows);
          }
        }
        if (stream.visible) contents(i, r, a, h);
      }
      for (const g of [wall, lining, ...cuts, ...caps]) g.finish();
      if (stream.visible) liquid.finish();
      particles(a);
      secretion(a);
    },
  };
}
