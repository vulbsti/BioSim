import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, sin, cos, pi, noise, smooth, tissue } from "./tissue";
import { type Section, smallBall, spot, scatter } from "./cells";
import type { Band } from "./contraction";

// 10 world units / μm along the axis. Lateral distances, helix pitch,
// individual heads, calcium and ATP are enlarged for legibility.
export const layers = [0, -2.18];
const thinY = [-4.2, -1.4, 1.4, 4.2];
export const thickY = [-2.8, 0, 2.8];

function chainGeometry() {
  const beads: T.BufferGeometry[] = [],
    base = new T.IcosahedronGeometry(1, 1);
  for (let k = 0; k <= 31; k++) {
    const a = k * 2.83,
      s = (k * 10.54) / 31;
    const g = base
      .clone()
      .scale(0.209 + 0.04 * noise(k + 2), 0.207, 0.212)
      .rotateZ(0.35 * sin(k))
      .translate(0.217 + s, 0.142 * sin(a), 0.153 * cos(a));
    beads.push(g);
  }
  const strand = mergeGeometries(beads);
  for (const b of beads) b.dispose();
  base.dispose();
  return strand;
}
function cableGeometry() {
  const list: T.BufferGeometry[] = [];
  for (const sign of [-1, 1]) {
    const p = Array.from({ length: 68 }, (_, k) => {
      const a = k * 0.157;
      return v3((11 * k) / 67, 0.305 * sign * sin(a), 0.308 * sign * cos(a));
    });
    list.push(new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, 0.043, 5));
  }
  const cable = mergeGeometries(list);
  for (const g of list) g.dispose();
  return cable;
}

function actin(scene: Section) {
  const chain = chainGeometry();
  const coat = cableGeometry();
  const dye = spot(0xe6765e, 0.063),
    band = spot(0xffba8a, 0.07);
  const fibers: { sign: number; body: T.Mesh; cord: T.Mesh }[] = [];
  for (const sign of [-1, 1])
    for (const z of layers)
      for (const y of thinY) {
        const body = scene.add("actin", new T.Mesh(chain, dye));
        const cord = scene.add("actin", new T.Mesh(coat, band));
        for (const m of [body, cord]) {
          m.position.set(0, y, z);
          if (sign > 0) m.rotation.y = pi;
        }
        fibers.push({ sign, body, cord });
      }
  return (b: Band) => {
    for (const { sign, body, cord } of fibers) {
      body.position.x = cord.position.x = sign * b.span * 5;
      // A small roll represents tropomyosin moving off binding sites.
      cord.rotation.x = 0.38 * sign + (b.calcium ?? 0) * 0.8;
    }
  };
}
function thickFilament(scene: Section) {
  const material = tissue(0x548ba6, "vessel", 0.44, 5, 0.018);
  const shaft = new T.CapsuleGeometry(0.329, 15.342, 6, 18).rotateZ(pi * 0.5);
  const braid = spot(0x4c9db4, 0.08);
  const coils: T.BufferGeometry[] = [];
  for (let j = 0; j < 6; j++) {
    const path = Array.from({ length: 89 }, (_, i) => {
      const t = i / 88;
      const a = pi * (t * 4.3 + j / 3);
      return v3((t - 0.5) * 15.6, 0.317 * sin(a), 0.317 * cos(a));
    });
    coils.push(new T.TubeGeometry(new T.CatmullRomCurve3(path), 120, 0.045, 5));
  }
  const helix = mergeGeometries(coils);
  for (const g of coils) g.dispose();
  for (const z of layers)
    for (const y of thickY) {
      scene.add("myosin", new T.Mesh(shaft, material)).position.set(0, y, z);
      scene.add("myosin", new T.Mesh(helix, braid)).position.set(0, y, z);
    }
}

function bridges(scene: Section) {
  const necks = scatter(scene, "myosin", new T.CylinderGeometry(0.8, 1, 1, 6), spot(0x4797bb, 0.12), 276);
  const heads = scatter(scene, "myosin", smallBall(), spot(0x8cd8de, 0.054), 276);
  const gold = scatter(scene, "atp", smallBall(), spot(0xffcd52, 0.62), 96);
  const sites: { x: number; y: number; z: number; face: number; offset: number }[] = [];
  for (const z of layers)
    for (const y of thickY)
      for (const side of [-1, 1])
        for (const face of [-1, 1]) {
          for (let n = 0; n < 10; n++) {
            const x = (0.92 + n * 0.736 + 0.13 * face) * side;
            sites.push({ x, y, z, face, offset: noise(42 * sites.length + 1) });
          }
        }
  return (b: Band, selected: string) => {
    for (const { x, y, z, face, offset } of sites) {
      const s = Math.sign(x);
      // The tips reach actin only in the overlap region. A static joint
      // angle alone gives no information about a cross-bridge state.
      const on = (b.calcium ?? 0) * smooth(b.span * 5 - 11 - 0.08, b.span * 5 - 11 + 0.11, Math.abs(x));
      const t = (smooth(0.11, 0.47, b.phase) * 4.2 + offset) % 1;
      const engage = on * smooth(0.02, 0.16, t) * (1 - smooth(0.57, 0.75, t));
      const pull = smooth(0.16, 0.57, t);
      const dx = s * (0.36 - 0.68 * pull) * engage + 0.32 * s * (1 - engage);
      const length = 0.46 + 0.44 * engage;
      const base = y + face * 0.24;
      const yy = base + face * length;
      const a = Math.atan2(-dx, face * length);
      const zz = z + 0.139 * cos(pi * offset);
      necks.put(x + dx * 0.5, base + face * length * 0.5, zz, 0.064, Math.hypot(dx, length), 0.067, a);
      heads.put(x + dx, yy, zz, 0.193, 0.107, 0.155, -0.46 * s * face * (1 - engage));
      // An enlarged marker follows the end of a stroke to detachment.
      if (z === 0 && on > 0 && b.phase < 0.485 && t > 0.45 && t < 0.91) {
        const q = smooth(0.45, 0.65, t);
        const r =
          on * (selected === "atp" ? 0.196 : 0.1) * smooth(0.45, 0.57, t) * (1 - smooth(0.81, 0.91, t));
        gold.put(x + dx + 0.23 * s * (1 - q), yy - 0.12 * face, zz + 0.18 + 0.62 * (1 - q), r);
      }
    }
    necks.end();
    heads.end();
    gold.end();
  };
}
export function lattice(scene: Section) {
  const filaments = actin(scene),
    heads = bridges(scene);
  thickFilament(scene);
  return (b: Band, selected: string) => {
    filaments(b);
    heads(b, selected);
  };
}
