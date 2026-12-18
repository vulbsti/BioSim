import * as T from "three";
import proteins from "./transferrin.json" with { type: "json" };
import { traceProtein } from "./ferroportin";
import { v3, pi, sin, cos, smooth, noise, sheet, tissue } from "./tissue";
import { type Section, scatter, spot, smallBall } from "./cells";

const radius = 6.84,
  xc = -8.3,
  level = 5.44;
// The binding sites on the soluble receptor follow 3S9L, in 0.1 Å.
// Stalks, transport and relative dimensions are illustrative.
const scale = 0.588;
const stations = proteins.fe.map(([x, y, z]) => v3(x, y, z).multiplyScalar(0.01 * scale));
export function uptakeAt(t: number) {
  const take = smooth(0.16, 0.373, t),
    give = smooth(0.72, 0.959, t);
  const angle = pi * (take - give);
  const slide = 2.94 * smooth(0.373, 0.43, t) * (1 - smooth(0.66, 0.72, t));
  const bottom = level - radius * (1 - cos(angle)) - slide;
  const origin = v3(xc, bottom + 2.47, 0.1);
  const absent = 1 - smooth(0, 0.146, t) + smooth(0.952, 1, t);
  const loaded = stations.map((p, i) =>
    origin
      .clone()
      .add(p)
      .add(v3((i === 0 ? 1 : -1) * absent * 4.42, absent * 3.64, 0.23 * absent)),
  );
  const acid = smooth(0.382, 0.458, t) * (1 - smooth(0.65, 0.762, t));
  const free = smooth(0.424, 0.49, t);
  const next = loaded[0].clone().lerp(v3(-4.2, -4.49, 0.78), free);
  next.lerp(v3(0.91, -4.39, 0.5), smooth(0.485, 0.624, t));
  next.lerp(v3(4.37, -6.49, 0.42), smooth(0.624, 0.7, t));
  const second = loaded[1].clone().lerp(v3(-13.2, -6.35, 0.43), free);
  second.lerp(v3(-17.68, -5.96, 0.61), smooth(0.51, 0.64, t));
  return { angle, acid, slide, bottom, origin, loaded, next, second, absent };
}
export type Transfer = ReturnType<typeof uptakeAt>;

function surface(s: Section) {
  const skin = sheet(64, 72);
  const water = tissue(0xf7ac8b, "edge", 0.39, 5, 0.031);
  const membrane = s.add("membrane", new T.Mesh(skin.g, water));
  const patches = [-1, 1].map((side) => {
    const outer = sheet(22, 38);
    s.add("membrane", new T.Mesh(outer.g, tissue(0xd97777, "edge", 0.43, 6, 0.028)));
    return { side, outer };
  });
  const heads = scatter(s, "membrane", new T.SphereGeometry(1, 10, 7), spot(0xec9a75, 0.095), 1050);
  const inner = scatter(s, "membrane", new T.SphereGeometry(1, 10, 7), spot(0xb45164, 0.06), 1050);
  const filling = scatter(s, "membrane", smallBall(), spot(0xab6650, 0.033), 2200);
  const c = new T.Color(0xbf706e),
    warm = new T.Color(0xc76826);
  const acidTint = new T.Color(0xff9828);
  return ({ angle, bottom, acid, slide }: Transfer) => {
    const size = radius * sin(angle);
    const seam = bottom + radius;
    water.color.copy(c).lerp(warm, acid);
    water.emissive.copy(acidTint).multiplyScalar(acid * 0.086);
    membrane.visible = angle > 0.003;
    for (let i = 0; i <= skin.rows; i++) {
      const v = i / skin.rows,
        a = angle * v;
      const r = radius * sin(a);
      for (let j = 0; j <= skin.columns; j++) {
        const b = (pi * j) / skin.columns;
        const k = i * (skin.columns + 1) + j;
        const z = -r * sin(b),
          x = r * cos(b),
          y = seam - radius * cos(a);
        const q = 0.33 + 0.74 * (1 + z / radius) + 0.2 * cos(36 * a + 0.4 * cos(b * 12)) * sin(b) ** 2;
        skin.points.setXYZ(k, xc + x, y, z);
        skin.color.setXYZ(k, q, q, q);
      }
    }
    skin.finish();
    // Project the rim into the surrounding membrane so the hole closes
    // exactly when the compartment separates.
    for (const { side, outer } of patches) {
      for (let j = 0; j <= outer.columns; j++) {
        const z = -(j / outer.columns) * 10.8;
        const edge = Math.sqrt(Math.max(0, size ** 2 - z ** 2));
        for (let i = 0; i <= outer.rows; i++) {
          const u = i / outer.rows,
            k = i * (outer.columns + 1) + j;
          const span = side < 0 ? 13.3 : 29.47;
          const x = xc + side * (edge + (span - edge) * u);
          const grain = 0.9 + 0.2 * noise(k);
          outer.points.setXYZ(k, x, level + 0.21 * u * sin(x * 1.7 + z), z);
          outer.color.setXYZ(k, grain, grain, grain);
        }
      }
      outer.finish();
    }
    const lip = (x: number, y: number, nx: number, ny: number, z: number, k: number) => {
      const r = 0.174 + 0.017 * noise(k);
      const q = 0.35 + 0.038 * cos(x * 4 + z * 3);
      heads.put(x - q * nx, y + q * ny, z, r);
      inner.put(x + q * nx, y - q * ny, z, r);
      filling.put(x, y, z, 0.138, 0.33, 0.118, Math.atan2(nx, ny));
    };
    for (let i = 0; i < 116; i++) {
      const x = -21.28 + i * 0.368;
      if (Math.abs(x - xc) < size - 0.08) continue;
      for (let j = 0; j < 3; j++) {
        const y = level + 0.12 * sin(x * 1.7 - j * 0.38) * Math.min(1, (Math.abs(x - xc) - size) / 7);
        lip(x, y, 0, 1, -j * 0.374, i * 3 + j);
      }
    }
    const n = Math.round((angle * radius) / 0.36);
    for (let i = -n; i <= n && n > 0; i++) {
      const a = (angle * i) / n;
      const x = xc + radius * sin(a),
        y = level + radius * (cos(angle) - cos(a)) - slide;
      for (let j = 0; j < 3; j++) lip(x, y, sin(a), cos(a), -j * 0.394, 300 + i * 3 + j);
    }
    heads.end();
    inner.end();
    filling.end();
  };
}

export function uptake(s: Section) {
  const fold = surface(s);
  const root = new T.Group();
  s.group.add(root);
  const arms = proteins.chains.map((p, i) => {
    const m = s.add(
      i < 2 ? "receptor" : "carrier",
      new T.Mesh(traceProtein(p, 1.64), spot([0x3da380, 0x50cdac, 0x7197ff, 0x9480e1][i], 0.175)),
      root,
    );
    m.scale.setScalar(scale);
    return m;
  });
  const tether = spot(0x479e84, 0.14);
  proteins.chains.slice(0, 2).forEach((p, i) => {
    const first = v3(...p[0].trace[0]).multiplyScalar(0.01 * scale);
    const dir = i ? -1 : 1;
    const path = new T.CatmullRomCurve3([
      first,
      first.clone().add(v3(-0.6 * dir, -0.99, 0)),
      v3(0.74 * dir, -2.5, 0.15 * dir),
      v3(0.69 * dir, -3.32, 0.34 * dir),
    ]);
    s.add("receptor", new T.Mesh(new T.TubeGeometry(path, 26, 0.213, 11), tether), root);
  });
  const extra = s.add("iron", new T.Mesh(new T.SphereGeometry(1, 20, 14), spot(0xf2a821, 0.55)));
  const flag = tissue(0x6cd7ac, "vessel", 0.36, 7, 0.027);
  const transport = scatter(s, "membrane", new T.SphereGeometry(1, 19, 12), flag, 10);
  const haze = scatter(s, "membrane", smallBall(), spot(0xffbe4b, 0.38), 107);
  return (t: number, d: Transfer) => {
    fold(d);
    root.position.copy(d.origin);
    arms.slice(2).forEach((a, i) => a.position.copy(d.loaded[i]).sub(stations[i]).sub(d.origin));
    extra.position.copy(d.second);
    extra.scale.setScalar(0.329 * (1 - smooth(0.658, 0.74, t)));
    extra.visible = t < 0.74;
    const seal = smooth(0.38, 0.415, t) * (1 - smooth(0.66, 0.716, t));
    if (seal > 0.01) {
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const a = (2 * pi * i) / 5;
          transport.put(
            xc + side * radius,
            d.bottom + radius - (side > 0 ? 0.07 : 1.64) + 0.73 * cos(a),
            0.49 + 0.65 * sin(a),
            seal * 0.92,
            seal * 0.39,
            seal * 0.4,
            side * 0.17,
          );
        }
    }
    transport.end();
    if (d.acid > 0.012)
      for (let i = 0; i < 97; i++) {
        const a = noise(i) * 2 * pi + t * 0.5;
        const r = (2 + 4 * Math.sqrt(noise(i + 0.26))) * 0.97;
        haze.put(
          xc + r * cos(a),
          d.bottom + radius + r * sin(a),
          -0.6 - 2.4 * noise(i + 0.4),
          d.acid * (0.038 + 0.073 * noise(i + 0.71)),
        );
      }
    haze.end();
  };
}
