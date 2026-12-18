import * as T from "three";
import { lipidPatch } from "./lipidPatch";
import { dock, membraneProfile } from "./recruitment";
import { sheet, noise, pi, sin, cos, smooth, tissue, v3 } from "./tissue";
import { smallBall, spot, scatter, type Section } from "./cells";

export function releaseAt(t: number, blocked = false) {
  const arrival = smooth(0.02, 0.154, t);
  const impulse = smooth(0.188, 0.28, t);
  const calcium = blocked ? 0 : smooth(0.278, 0.43, t);
  const advance = calcium * smooth(0.41, 0.54, t);
  const opened = advance >= 1 && t >= 0.554;
  const spread = opened ? smooth(0.565, 0.9, t) : 0;
  const empty = opened ? smooth(0.582, 0.792, t) : 0;
  const inBlood = opened ? smooth(0.724, 0.89, t) : 0;
  return { arrival, impulse, calcium, advance, opened, spread, empty, inBlood };
}
export type Fusion = ReturnType<typeof releaseAt>;
const scale = 0.132,
  base = -10.3;
export const mouthX = -dock * scale;
export const bed = (u: number) => v3(44 * u - 22, -16.5 + 0.44 * sin(u * 5.6), -0.54);
export function granule(s: Section) {
  const membrane = new T.Group();
  s.group.add(membrane);
  membrane.scale.setScalar(scale);
  membrane.position.y = base;
  membrane.rotation.z = pi;
  const layer = { ...s, add: <Mesh extends T.Mesh>(name: string, m: Mesh) => s.add(name, m, membrane) };
  const bilayer = lipidPatch(layer);
  const material = tissue(0xe97637, "morsel", 0.31, 4, 0.13);
  material.emissive.setHex(0xe4691e);
  material.emissiveIntensity = 0.25;
  const core = s.add("hormone", new T.Mesh(new T.IcosahedronGeometry(1, 3), material));
  const highlights = scatter(s, "hormone", smallBall(), spot(0xffd16a, 0.24), 170);
  // The granule opens onto the interstitium. A broadened cloud then
  // crosses the nearby endothelium and spreads downstream in plasma.
  const cloud = sheet(66, 24);
  const mist = scatter(s, "hormone", smallBall(), spot(0xffc759, 0.53), 475);
  const plume = tissue(0xffb936, "fluid", 0.49, 2.9, 0.12);
  plume.transparent = true;
  plume.depthWrite = false;
  plume.vertexColors = true;
  plume.side = T.DoubleSide;
  plume.emissive.setHex(0xad570c);
  const efflux = s.add("hormone", new T.Mesh(cloud.g, plume));
  const p = v3(),
    perp = v3(),
    dir = v3(),
    front = v3(0, 0, 1);
  let prev = -1;
  return (t: number, a: Fusion, target: string) => {
    const m = membraneProfile(a);
    const version = a.advance + Number(a.opened) + a.spread;
    if (version !== prev) {
      bilayer(m, []);
      prev = version;
    }
    const size = 1.39 * (1 - a.empty);
    const h = base - 0.5 * scale * (m.cap(0).y + m.cap(1).y);
    core.position.set(mouthX, h, 0);
    core.visible = size > 0.02;
    core.scale.set(size, size * 0.965, size);
    if (size > 0.02) {
      for (let k = 0; k < 100; k++) {
        const angle = k * 2.39996,
          u = (k + 0.5) / 50 - 1;
        const r = Math.sqrt(1 - u * u) * size;
        highlights.put(
          mouthX + r * cos(angle),
          h + u * size * 0.952,
          r * sin(angle),
          size * (0.038 + 0.049 * noise(k + 5599)),
        );
      }
    }
    const start = smooth(0.699, 0.993, t),
      end = smooth(0.566, 0.923, t);
    efflux.visible = a.opened && end > start;
    if (efflux.visible) {
      const stream = new T.CatmullRomCurve3([
        v3(mouthX, h, 0.25),
        v3(mouthX, base, 0.35),
        v3(mouthX + 0.21, -12, 0.45),
        v3(mouthX + 0.57, -13.66, 0.45),
        v3(0.55, -14.9, 1.03),
        v3(4.1, -15.48, 1.17),
        v3(8.7, -16.61, 1.4),
        v3(15, -16.86, 0.88),
      ]);
      const from = start;
      // Expand the early part of the replay so the pore stays legible.
      // Travel to the near wall of the capillary, then disperse downstream.
      const join = stream.getLengths(210)[90] / stream.getLength();
      const to = Math.max(
        from,
        join * Math.pow(smooth(0.566, 0.724, t), 2) + (1 - join) * smooth(0.724, 0.923, t),
      );
      for (let i = 0; i <= cloud.rows; i++) {
        const u = i / cloud.rows,
          v = from + (to - from) * u;
        stream.getPointAt(v, p);
        stream.getTangentAt(v, dir);
        perp.crossVectors(dir, front).normalize();
        const radius =
          (0.26 + smooth(0.063, 0.22, v) * 0.28 + smooth(0.16, 0.6, v) * 0.65) *
          Math.pow(Math.max(0, sin(pi * u)), 0.56) *
          smooth(0, 0.04, to - from);
        for (let j = 0; j < 7; j++) {
          const k = i * 7 + j;
          const aa = 2 * pi * noise(k + 18) + 0.68 * sin(t * 21 + noise(k) * 7);
          const rs = radius * Math.pow(noise(k + 9004), 0.59) * (2.03 + 0.4 * a.inBlood);
          const d = 0.033 + 0.054 * noise(k + 420);
          const rr = d * smooth(0, 0.28, radius) * smooth(1, 0.95, from);
          if (rr > 0.001)
            mist.put(p.x + perp.x * rs * cos(aa), p.y + perp.y * rs * cos(aa), p.z + rs * 0.71 * sin(aa), rr);
        }
        for (let j = 0; j <= cloud.columns; j++) {
          const angle = (2 * pi * j) / cloud.columns;
          const r =
            radius * (0.83 + 0.19 * sin(40 * v - 15 * t + sin(4 * angle)) + 0.092 * cos(7 * angle + 47 * v));
          const k = i * (cloud.columns + 1) + j;
          cloud.points.setXYZ(
            k,
            p.x + perp.x * r * cos(angle),
            p.y + perp.y * r * cos(angle),
            p.z + 0.79 * r * sin(angle),
          );
          cloud.color.setXYZ(k, 1, 0.66 + 0.32 * sin(3 * angle + u * 7), 0.68);
        }
      }
      cloud.finish();
    }
    mist.end();
    plume.opacity =
      (0.29 - 0.226 * a.inBlood) * (target && target !== "hormone" ? 0.11 : 1) * smooth(1, 0.94, start);
    highlights.end();
  };
}
