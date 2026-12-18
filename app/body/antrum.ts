import * as T from "three";
import { boluses, mixingPool } from "./bolus";
import { gastricState, gastricMotion, gatePulse, pulseSpan } from "./gastric";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  smooth,
  bump,
  pi,
  sin,
  cos,
  sqrt,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import type { Frame } from "./model";
import { instancedEnd } from "./intestine";

// A folded gastric passage in local coordinates, looking from the lower
// body of the stomach, across the antrum to the pylorus at z=0. The
// passage is straightened to give a continuous line of sight to the gate.
// Distances and the fluid surface are for illustration.
type Load = ReturnType<typeof gastricState>;
type Motion = ReturnType<typeof gastricMotion>;
const TAU = 2 * pi;
function section(z: number, m: Motion) {
  const distal = smooth(0, -16, z),
    body = smooth(0, 98, z);
  const pinch = bump(z / 7.1);
  const radius = 14 + 39 * body + 7 * smooth(0, 36, z) + 2.65 * distal;
  const wave = bump((z - (14 - m.wave) * 10.9) / 9.3) * smooth(0, 15, z) * smooth(103, 61, z);
  const r = radius * (1 - m.strength * 1.85 * wave) * (1 - (0.93 - 0.58 * m.gate) * pinch);
  return {
    x: -4 * sin(z * 0.047) + 5 * body - 25 * distal,
    y: 2.8 - 11 * body + 1.9 * sin(0.086 * z) - distal * 3,
    r,
    ry: r * (0.94 + 0.08 * cos(0.1 * z)),
    wave,
    pinch,
    body,
    z,
    distal,
  };
}
type Ring = ReturnType<typeof section>;
function relief(z: number, a: number) {
  const k =
    a + 0.068 * sin(3 * a + 0.095 * z) + 0.048 * cos(5 * a - 0.073 * z) + 0.031 * sin(0.18 * z + 8 * a);
  const low = sin(8 * k + 0.46 * sin(z * 0.078 + 4 * a) + 0.022 * z);
  const f = (0.5 + 0.5 * low) ** 2;
  const ribs = (0.5 + 0.5 * cos(16 * k - 0.02 * z + 1.8 * sin(5 * a + 0.13 * z))) ** 3;
  const branch = (0.5 + 0.5 * sin(27 * a + 3 * sin(3 * a + z * 0.088) + 0.125 * z)) ** 4;
  const radial = smooth(0, 26, z);
  const lip = 1 - smooth(2, 24, Math.abs(z));
  return (
    (0.18 * f + 0.067 * ribs + 0.031 * branch) * radial +
    0.099 * lip * (0.5 + 0.5 * sin(a * 9 + 0.1 * z)) +
    0.103 * smooth(-4, -11, z) * (0.5 + 0.5 * sin(z * 1.1 + sin(4 * a + 0.4 * z))) ** 3 +
    0.036 * sin(3 * a + 0.64 * z) * sin(a * 2 + z * 0.051) +
    0.024 * cos(z * 0.21 + 3 * a + 0.39 * sin(6 * a))
  );
}
function wall(s: Ring, a: number, p: T.Vector3, delta = 0) {
  const scale = 1 - relief(s.z, a) - delta / s.r;
  return p.set(s.x + s.r * cos(a) * scale, s.y + s.ry * sin(a) * scale, s.z);
}

// The free surface moves with the local muscle. Water, residual food and
// the short pulse leaving the stomach use separate states.
function poolHeight(s: Ring, u: number, load: Load, m: Motion) {
  const surface = 0.88 - 0.7 * load.fill;
  const tide = sin(m.phase * TAU - 0.1 * s.z);
  const pulse = gatePulse(m.phase, -s.z);
  const stream = load.out > 0 ? min(1.0, (0.38 + 0.62 * sqrt(load.out)) * pulse) : 0;
  const wave =
    0.11 * s.wave +
    0.04 * tide +
    0.036 * sin(6 * u + 3 * tide + 0.12 * s.z) +
    0.011 * sin(17 * u - 0.49 * s.z + m.phase * TAU * 2);
  const t = smooth(1, 32, s.z);
  const along = (1 - t) * (1.17 - 1.06 * stream) + t * (surface - wave);
  const meniscus = 0.039 * u ** 6;
  const depth = along - meniscus;
  return { y: s.y - s.ry * depth, half: s.r * sqrt(max(0, 1 - depth ** 2)), stream };
}
function surface(s: Ring, u: number, load: Load, m: Motion, p: T.Vector3) {
  const { y, half } = poolHeight(s, u, load, m);
  return p.set(s.x + u * half, y, s.z);
}
const panels = [
  ["duodenum", -55, -7, 50, 0xe18859],
  ["gate", -7, 12, 42, 0xe07161],
  ["wall", 12, 43, 52, 0xe3766a],
  ["lining", 43, 124, 94, 0xde7063],
] as const;

export function gastricVista(): InteriorScene {
  const scene = diorama();
  const { group, add, focus, pick, dispose } = scene;
  // The lumen has its own soft, near-axis light, in the style of a scope.
  for (const l of group.children) if (l instanceof T.Light) l.intensity *= 0.34;
  const scope = new T.PointLight(0xffe9d8, 1250, 162, 1.85);
  scope.position.set(-9, 8, 56);
  const glow = new T.PointLight(0xffecd8, 230, 66, 1.88);
  glow.position.set(2, 7, 15);
  const far = new T.PointLight(0xffccba, 180, 47, 1.93);
  far.position.set(-11, 2, -12);
  group.add(scope, glow, far);
  const tmp = v3(),
    obj = new T.Object3D(),
    cols = 204;
  // Cache circumferential detail once. Only the silhouette at each
  // distance changes during a contraction.
  const layers = panels.map(([part, start, stop, rows, color]) => {
    const grid = sheet(rows, cols);
    const geom = grid.g;
    add(part, new T.Mesh(geom, tissue(color, "mucosa", 0.265, 1.21, 0.051)));
    const offsets = new Float32Array((rows + 1) * (cols + 1) * 2);
    let n = 0;
    for (let i = 0; i <= rows; i++) {
      const z = start + ((stop - start) * i) / rows;
      for (let j = 0; j <= cols; j++) {
        const a = (j * TAU) / cols;
        const r = 1 - relief(z, a);
        const layer = 0.63 + 0.42 * bump((z - 19) / 45) + 0.2 * smooth(43, 97, z);
        const d = (0.54 + 1.79 * (1 - r) + 0.17 * sin(9 * a + 0.08 * z) ** 2) * layer;
        grid.color.setXYZ(
          n,
          d,
          d * (0.84 + 0.12 * cos(11 * a + 0.37 * z)),
          d * (0.68 + 0.19 * cos(4 * a + 0.72 * z)),
        );
        offsets[2 * n] = r * cos(a);
        offsets[2 * n + 1] = r * sin(a);
        n++;
      }
    }
    return { grid, offsets, start, stop };
  });
  // The far surface sits beyond the distal opening, so the viewer never
  // sees the background through the pylorus.
  const end = add("duodenum", new T.Mesh(new T.SphereGeometry(24, 32, 18), tissue(0x80251c, "fluid", 0.6)));
  end.position.set(-24, 0, -66);
  const pool = sheet(158, 95);
  const { coat: sauce, move } = mixingPool(true),
    water = tissue(0x62b6c4, "fluid", 0.15, 0.54, 0.035);
  water.transparent = true;
  water.opacity = 0.78;
  water.depthWrite = false;
  const food = add("meal", new T.Mesh(pool.g, sauce)),
    drink = add("meal", new T.Mesh(pool.g, water));
  function shape(load: Load, m: Motion) {
    for (const { grid, offsets, start, stop } of layers) {
      let n = 0;
      for (let i = 0; i <= grid.rows; i++) {
        const z = start + ((stop - start) * i) / grid.rows,
          s = section(z, m);
        for (let j = 0; j <= cols; j++, n++)
          grid.points.setXYZ(n, s.x + s.r * offsets[n * 2], s.y + s.ry * offsets[n * 2 + 1], z);
      }
      grid.finish();
    }
    food.visible = load.amountVisible && !load.water;
    drink.visible = load.amountVisible && load.water;
    if (!load.amountVisible) return;
    let n = 0;
    for (let i = 0; i <= pool.rows; i++) {
      const z = (load.out > 0.001 ? -38 : 16) + ((load.out > 0.001 ? 154 : 100) * i) / pool.rows;
      const s = section(z, m);
      for (let j = 0; j <= pool.columns; j++) {
        const u = 2.18 * (j / pool.columns - 0.5);
        surface(s, u, load, m, tmp);
        const shade =
          (0.54 + 0.45 * (1 - u * u)) * (0.82 + 0.22 * sin(5.1 * u + 0.18 * z - TAU * m.phase) ** 2);
        pool.points.setXYZ(n, tmp.x, tmp.y, tmp.z);
        pool.color.setXYZ(n++, shade, shade, shade);
      }
    }
    pool.finish();
  }

  const seed = new T.SphereGeometry(1, 26, 17);
  const points = seed.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    tmp.fromBufferAttribute(points, i);
    const { x, y, z } = tmp;
    tmp.multiplyScalar(
      1 +
        0.15 * sin(5 * x - 4 * z) * cos(6 * y + 4 * z) +
        0.079 * cos(8 * z + 4 * y) +
        0.11 * sin(7 * y + 3 * z + 4 * x),
    );
    points.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  seed.computeVertexNormals();
  const chunks = add("meal", new T.InstancedMesh(seed, tissue(0xffedd7, "morsel", 0.42, 5, 0.07), 224));
  const palette = [0xffd486, 0xd38b3b, 0xe8b96b, 0xe3c698, 0xbc6831, 0x9c471d, 0xf59470, 0xd88777].map(
    (c) => new T.Color(c),
  );
  const sphere = new T.SphereGeometry(1, 14, 9);
  const foam = add("meal", new T.InstancedMesh(sphere, tissue(0xffdc98, "fluid", 0.17, 3), 282));
  const liquid = add("meal", new T.InstancedMesh(sphere, tissue(0xacedef, "fluid", 0.14), 280));
  const oil = add("meal", new T.InstancedMesh(sphere, tissue(0xffb22c, "fluid", 0.16), 112));
  const light = tissue(0xffd2a4, "fluid", 0.16);
  light.transparent = true;
  light.opacity = 0.43;
  light.depthWrite = false;
  const rivulets = add("juice", new T.InstancedMesh(sphere, light, 22 * 22));
  const drops = add("juice", new T.InstancedMesh(sphere, tissue(0xffebcb, "fluid", 0.13), 22));
  const wetness = add("juice", new T.InstancedMesh(sphere, tissue(0x943c30, "fluid", 0.4), 22));
  function secrete(load: Load, m: Motion, f: Frame) {
    let trails = 0,
      n = 0;
    // The stream hugs the local fold on both sides of the passage.
    const count = min(22, 4 + Math.round(3 * max(0, f.pepsin - 1)));
    for (let j = 0; j < count; j++) {
      const right = j % 2 === 0;
      const origin = 0.62 * noise(j * 7 + 21) + 0.12;
      const z0 = 31 + 47 * noise(j * 11 + 18);
      const s = section(z0, m),
        a0 = right ? origin : pi - origin;
      const progress = (m.phase * 2 + noise(304 + j)) % 1;
      wall(s, a0, obj.position, 0.14);
      obj.rotation.set(0.2, a0, -0.2);
      obj.scale.set(0.46, 0.36, 0.52);
      obj.updateMatrix();
      wetness.setMatrixAt(n, obj.matrix);
      for (let i = 0; i < 22; i++) {
        const u = max(0, progress - 0.015 * i);
        const z = z0 - 3.1 * u + sin(10 * u + j) * 0.48;
        const row = section(z, m);
        const a = origin - u * (origin + 0.53 + 0.13 * (1 - load.fill));
        wall(row, right ? a : pi - a, obj.position, 0.24);
        const w = (i === 0 ? 0.78 : 0.45) * min(1, 10 * u, 10 * (1 - progress)) * sqrt(1 - i / 22);
        obj.scale.set(w, w * (i === 0 ? 1.25 : 2.3), w * 0.88);
        obj.rotation.z = right ? a : -a;
        obj.updateMatrix();
        if (i === 0) drops.setMatrixAt(n, obj.matrix);
        else rivulets.setMatrixAt(trails++, obj.matrix);
      }
      n++;
    }
    instancedEnd(wetness, n);
    instancedEnd(drops, n);
    instancedEnd(rivulets, trails);
  }
  function churn(load: Load, m: Motion) {
    const { water: clear, amountVisible: visible, fill, particles, mix, protein, fat, amount } = load;
    let n = 0,
      film = 0,
      froth = 0;
    const air = clear ? liquid : foam;
    if (visible) {
      const floating = min(176, Math.round(particles * 1.66));
      const small = min(266, Math.round((clear ? 94 : 251) * sqrt(fill)));
      for (let i = 0; i < floating + small; i++) {
        const solid = i < floating;
        const sizeSeed = noise(i + 275);
        // Pull material toward a narrowing outlet. The larger pieces return
        // instead of passing through. Small fragments cross during opening.
        const z0 = 18 + 55 * noise(i * 3 + 33);
        const angle = TAU * (m.phase + 0.0091 * z0 - 0.15) + 0.56 * sin(i * 53);
        const z = z0 + (clear ? 6 : 11) * sin(angle) + 2.4 * cos(2 * angle + i);
        const s = section(z, m);
        const u = (noise(i + 442) - 0.5) * 1.57 + 0.098 * sin(angle + i * 0.71);
        surface(s, u, load, m, tmp);
        const size = solid
          ? (0.26 + 1.44 * sizeSeed ** 2) * (1.22 - 0.63 * mix)
          : 0.09 + 0.76 * sizeSeed ** 3;
        const w = size * (0.5 + 0.61 * fill) * min(1, 0.23 + 0.026 * z);
        obj.position.copy(tmp);
        obj.position.y += w * (0.065 + 0.18 * sin(angle + i)) + 0.5 * s.wave;
        obj.rotation.set(0.18 + sin(i + angle) * 0.56, i + angle, cos(angle + 4 * i) * 0.36);
        const oily = !solid && fat > 0 && noise(i + 159) < fat / amount;
        obj.scale.set(w * (oily ? 2.15 : 1.16), w * (solid ? 0.72 : 0.75), w * (oily ? 1.57 : 0.98));
        obj.updateMatrix();
        if (solid) {
          const p = protein > 0 && noise(i + 216) < protein / amount;
          chunks.setColorAt(n, palette[p ? 6 + (i % 2) : i % 6]);
          chunks.setMatrixAt(n++, obj.matrix);
        } else if (oily && film < 112) oil.setMatrixAt(film++, obj.matrix);
        else air.setMatrixAt(froth++, obj.matrix);
      }
      if (!clear && load.out > 0)
        for (let j = 0; j < 36; j++) {
          const u = (m.phase + 0.5 - 0.67 + 0.12 * (noise(8 + j) - 0.5) + 1) % 1;
          const z = pulseSpan * (0.5 - u);
          const s = section(z, m);
          const v = 0.79 * (noise(62 + j) - 0.5);
          surface(s, v, load, m, obj.position);
          const size =
            (0.16 + 0.53 * noise(j + 5)) * sat(load.out * 8) * smooth(0.94, 0.69, u) * smooth(0.02, 0.19, u);
          obj.scale.set(size * 0.85, size * 0.64, size * 1.6);
          obj.rotation.set(0, j, u);
          obj.updateMatrix();
          chunks.setColorAt(n, palette[j % 6]);
          chunks.setMatrixAt(n++, obj.matrix);
        }
    }
    if (chunks.instanceColor) chunks.instanceColor.needsUpdate = true;
    instancedEnd(chunks, n);
    instancedEnd(oil, film);
    instancedEnd(foam, clear ? 0 : froth);
    instancedEnd(liquid, clear ? froth : 0);
  }
  let current: Load, wave: Motion;
  const bites = boluses(scene, true, (b, _i, out) => {
    const s = section(b.z, wave);
    surface(s, b.u, current, wave, out);
    out.y += b.scale * (0.13 + 0.09 * sin(b.spin));
    return Math.min(1, (s.r * (1 - Math.abs(b.u)) * 0.74) / b.scale);
  });
  let time = 0,
    previous: Frame | undefined,
    clock = -1;
  function update(f: Frame, dt: number, _breath: number, target: string, _opening: number, elapsed?: number) {
    focus(target);
    time = elapsed ?? time + dt;
    if (f === previous && clock === time) return;
    previous = f;
    clock = time;
    const load = gastricState(f),
      m = gastricMotion(load, time);
    move(load, m.phase);
    shape(load, m);
    current = load;
    wave = m;
    bites(load, m.phase);
    churn(load, m);
    secrete(load, m, f);
  }
  return { group, update, dispose, pick };
}
