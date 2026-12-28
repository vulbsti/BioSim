import * as T from "three";
import { diorama, type InteriorScene, sin, cos, pi, noise, v3, sheet, bump, smooth } from "./tissue";
import { type Section, spot, scatter, smallBall } from "./cells";
import { supports, calcium } from "./sarcomere";
import { lattice } from "./actomyosin";
import { heartBandAt } from "./heartBandStudy";

type Moment = ReturnType<typeof heartBandAt>;

// A cut through the transverse tubule at a Z disc. Signal is a colour
// change of the wall. The lumen stays continuous with extracellular fluid.
function tubule(s: Section, side: number) {
  const g = sheet(72, 48);
  const mat = new T.MeshStandardMaterial({ roughness: 0.37, vertexColors: true, side: T.DoubleSide });
  const mesh = s.add("tubule", new T.Mesh(g.g, mat));
  const lip = spot(0x6ac8ea, 0.18);
  const edges: T.Mesh[] = [];
  const pt = (u: number, j: number) => {
    const a = pi * (0.29 + j * 1.42);
    const r = 0.74 + 0.36 * Math.pow(u, 13) + 0.055 * sin(u * 33 + 2 * a);
    return v3(side * (2.33 + r * sin(a) + 0.09 * sin(u * 10)), -5.63 + 12.08 * u, 0.76 + r * cos(a));
  };
  for (let i = 0; i <= g.rows; i++)
    for (let j = 0; j <= g.columns; j++) {
      const p = pt(i / g.rows, j / g.columns);
      g.points.setXYZ(i * (g.columns + 1) + j, p.x, p.y, p.z);
    }
  g.finish();
  for (const j of [0, 1]) {
    const curve = new T.CatmullRomCurve3(Array.from({ length: 37 }, (_, k) => pt(k / 36, j)));
    edges.push(s.add("tubule", new T.Mesh(new T.TubeGeometry(curve, 60, 0.078, 7), lip)));
  }
  return (b: Moment) => {
    mesh.position.x = side * b.span * 5;
    for (const edge of edges) edge.position.x = mesh.position.x;
    for (let i = 0, k = 0; i <= g.rows; i++) {
      const u = i / g.rows;
      const flash = bump((1 - u - b.wave) * 4.35);
      const glow = smooth(1 - u - 0.13, 1 - u + 0.05, b.wave) * b.entry;
      for (let j = 0; j <= g.columns; j++, k++) {
        const filigree =
          0.74 + 0.15 * sin(2.27 * j + 11.3 * u) + 0.114 * cos(j * 4 + u * 17) + 0.069 * sin(2.13 * i);
        g.color.setXYZ(
          k,
          0.038 * filigree + 1.24 * flash + 0.14 * glow,
          0.28 * filigree + 0.75 * flash + 0.35 * glow,
          0.61 * filigree + 0.12 * glow - 0.3 * flash,
        );
      }
    }
    g.color.needsUpdate = true;
  };
}

// A scalloped cisterna joins small longitudinal branches above and
// behind the filaments. Folds brighten as calcium returns to the store.
function stores(s: Section) {
  const membrane = spot(0x347e6b, 0.18);
  const beads = spot(0x7dd69f, 0.16);
  const bags = scatter(s, "store", new T.SphereGeometry(1, 28, 15), membrane, 18);
  const paths: T.Mesh[] = [];
  const branches: T.BufferGeometry[] = [];
  for (let j = 0; j < 10; j++) {
    const row = j % 2 === 0 ? 1 : -1;
    const behind = j >= 4;
    const path = Array.from({ length: 53 }, (_, k) => {
      const u = k / 52;
      const y = behind ? (1 + (j - 4) * 0.63) * row : row * (5.39 + (j < 2 ? 0.38 : 0));
      return v3(
        u,
        y + 0.21 * sin(u * 13 + j) + 0.16 * cos(u * 27 + 3 * j),
        (behind ? -3.32 : j < 2 ? 0.14 : -1.72) + 0.32 * cos(u * 18 + j),
      );
    });
    const points = path.map((p) => v3(p.x * 14, p.y, p.z));
    branches.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 86, j < 2 ? 0.305 : 0.207, 9));
  }
  for (let j = 0; j < 26; j++) {
    const row = j % 2 === 0 ? 1 : -1;
    const x = 1 + (j % 13);
    const path = Array.from({ length: 15 }, (_, k) => {
      const a = (k / 14) * pi * 0.5;
      return v3(
        x + 0.53 * sin(3 * a + j * 11),
        row * (5.6 * cos(a) + 0.28 * sin(7 * a + j)),
        0.21 - 3.55 * sin(a),
      );
    });
    branches.push(new T.TubeGeometry(new T.CatmullRomCurve3(path), 27, 0.103 + 0.09 * noise(j), 7));
  }
  for (const side of [-1, 1])
    for (const g of branches) {
      const obj = s.add("store", new T.Mesh(g, membrane));
      if (side < 0) obj.rotation.y = pi;
      paths.push(obj);
    }
  const lumen = scatter(s, "store", smallBall(), beads, 240);
  return (b: Moment) => {
    const d = 5 * b.span;
    const full = 1 - 0.75 * smooth(0.43, 1.34, b.early) * (1 - smooth(0.68, 1.44, b.e));
    membrane.emissiveIntensity = 0.11 + 0.35 * full;
    beads.emissiveIntensity = 0.2 + 0.6 * full;
    for (const obj of paths) {
      // Mirror the two halves without reflecting front and back.
      obj.scale.set(d / 14, 1, obj.rotation.y === 0 ? 1 : -1);
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const y = -4.2 + j * 2.8;
        bags.put(
          side * (d - 0.06),
          y,
          1.07,
          0.69 + 0.11 * full,
          1.4 + 0.21 * full,
          0.42 + 0.14 * full,
          0.07 * cos(j),
        );
        bags.put(side * (d + 0.02), y, -1.89, 0.75, 1.85, 1.6);
        for (let k = 0; k < 18; k++) {
          const a = k * 2.39 + j;
          const r = Math.sqrt((k + 0.5) / 18);
          const z = 1.09 + (0.42 + 0.15 * full) * Math.sqrt(1 - r * r);
          lumen.put(
            side * (d - 0.06 + 0.83 * r * sin(a)),
            y + 1.52 * r * cos(a),
            z,
            0.06 + 0.071 * full,
            0.094 + 0.09 * full,
            0.06 + 0.084 * full,
            a,
          );
        }
      }
    }
    bags.end();
    lumen.end();
  };
}

// Small channels on the entrance side face larger, four-lobed release
// channels. The latter open to the cytosol. Separate pumps sit farther
// along the store. Marker sizes and the junctional space are exaggerated.
function channels(s: Section) {
  const blue = spot(0x94bbff, 0.17),
    violet = spot(0xbb98ea, 0.19),
    yellow = spot(0xc7da79, 0.18);
  const entrances = scatter(s, "trigger", smallBall(), blue, 48);
  const gates = scatter(s, "gate", smallBall(), violet, 48);
  const pumps = scatter(s, "pump", smallBall(), yellow, 68);
  const ions = scatter(s, "calcium", smallBall(), spot(0x66ffac, 1.1), 444);
  const pulse = spot(0x43ffbc, 0.58);
  pulse.transparent = true;
  pulse.opacity = 0.28;
  pulse.blending = T.AdditiveBlending;
  pulse.depthWrite = false;
  const flash = scatter(s, "calcium", new T.SphereGeometry(1, 23, 13), pulse, 24);
  flash.mesh.raycast = () => {};
  return (b: Moment) => {
    const d = b.span * 5;
    pulse.emissiveIntensity = 0.32 * b.release;
    blue.emissiveIntensity = 0.075 + 1.15 * b.entry;
    violet.emissiveIntensity = 0.09 + 1.44 * b.release;
    yellow.emissiveIntensity = 0.042 + 0.96 * b.uptake;
    for (const side of [-1, 1]) {
      for (let row = 0; row < 4; row++) {
        const y = -4.2 + row * 2.8;
        const entry = b.entry * smooth(0.9 - row * 0.234, 1.23 - row * 0.234, b.wave + 0.48);
        const open = b.release * smooth(0.93 - row * 0.234, 1.25 - row * 0.234, b.wave + 0.12);
        for (let j = 0; j < 4; j++) {
          const a = pi * 0.5 * j + 0.78;
          const r = 0.16 + 0.16 * entry;
          entrances.put(
            side * (d + 1.62),
            y + r * sin(a),
            1.29 + r * cos(a),
            0.355,
            0.153,
            0.156,
            0.15 * cos(a),
          );
          const g = 0.22 + 0.22 * open;
          gates.put(
            side * (d + 0.51),
            y + g * sin(a),
            1.56 + g * cos(a),
            0.466,
            0.269,
            0.227,
            0.19 * sin(a),
            0,
            -side * 0.33,
          );
        }
        if (entry > 0.01)
          for (let j = 0; j < 3; j++) {
            const u = (j / 3 + 2.1 * b.early) % 1;
            ions.put(side * (d + 2.16 - u * 1.17), y, 1.26 + 0.46 * u, 0.135 * entry);
          }
        if (open > 0.002) {
          flash.put(side * (d - 2.03 * open), y, 1.12, 3.28 * open, 1.25 * open, 0.92);
          for (let k = 0; k < 27; k++) {
            const n = noise(62 * row + k);
            const q = (k / 27 + 1.15 * b.early) % 1;
            const x = side * (d + 1.06 - 6.46 * q * q);
            const size = (0.116 + 0.097 * n) * open * Math.sin(pi * q);
            ions.put(
              x,
              y + (0.89 + q) * sin(7 * n) * q,
              1.66 + 0.88 * sin(q * 4) + (0.91 * n - 0.75) * q,
              size,
            );
          }
        }
      }
      for (let k = 0; k < 8; k++) {
        const row = k % 2 === 0 ? 1 : -1;
        const x = side * d * (0.15 + 0.207 * Math.floor(k / 2));
        const y = row * 5.64 + 0.18 * sin(((x * side) / d) * 13 + (row === 1 ? 0 : 1));
        for (const j of [-1, 1]) {
          const n = 0.18 + b.uptake * 0.14 * cos(26 * b.phase + k);
          pumps.put(x + j * n, y - 0.26 * row, 0.42, 0.177, 0.43, 0.28, 0.23 * j * row + 0.32 * b.uptake);
          pumps.put(x + j * n * 1.42, y - 0.68 * row, 0.49, 0.241, 0.283, 0.28, 0.45 * j);
        }
        if (b.uptake > 0.015)
          for (let j = 0; j < 6; j++) {
            const t = (j / 6 + noise(k) + b.e * 2.54) % 1;
            const r = 0.221 * b.uptake * sin(t * pi);
            ions.put(x + 0.82 * (1 - t) * sin(j + k), y - 2.14 * row * (1 - t), 0.65 + 0.5 * (1 - t), r);
          }
      }
    }
    gates.end();
    entrances.end();
    pumps.end();
    ions.end();
    flash.end();
  };
}
export function heartBand(): InteriorScene {
  const s = diorama();
  const pull = lattice(s),
    mount = supports(s),
    bind = calcium(s);
  const tubes = [tubule(s, -1), tubule(s, 1)],
    fill = stores(s),
    fire = channels(s);
  return {
    ...s,
    update(_f, _seconds, _breath, target, _opening, t = 0, _delayed, d) {
      if (!d?.pulse) return;
      const b = heartBandAt(d.pulse, t, d.parent.includes("right-coronary"));
      pull(b, target);
      mount(b);
      bind(b);
      for (const tube of tubes) tube(b);
      fill(b);
      fire(b);
      s.focus(target);
    },
  };
}
