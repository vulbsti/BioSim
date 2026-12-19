import * as T from "three";
import { glia } from "./brainGlia";
import { cerebralWall, atWall, axisY, axisZ, lumen } from "./cerebralWall";
import { scatter, smallBall, type Section } from "./cells";
import { diorama, tissue, sheet, sin, cos, pi, v3, sat, smooth, bump, type InteriorScene } from "./tissue";
import type { Frame } from "./model";

// Stylised compliant cup rather than a rigid sphere. The closed rim
// narrows as it passes the constriction. Oxygen markers are paired.
function erythrocyte() {
  const ring = sheet(38, 51);
  for (let i = 0; i <= ring.rows; i++) {
    const t = (pi * i) / ring.rows,
      r = sin(t),
      front = cos(t);
    const axial = 0.6 * front * (1 - 0.793 * front * front) - 0.52 * r * r;
    for (let j = 0; j <= ring.columns; j++) {
      const a = (j / ring.columns) * 2 * pi;
      const index = i * (ring.columns + 1) + j;
      const radius = r * (1 + 0.032 * sin(3 * a + 0.43 * t) + 0.026 * sin(5 * a + 2 * t));
      ring.points.setXYZ(index, axial + 0.078 * r * sin(3 * a), radius * cos(a), radius * sin(a));
      const l = 0.68 + 0.35 * r + 0.035 * cos(14 * a);
      ring.color.setXYZ(index, l, 0.82 * l, 0.92 * l);
    }
  }
  ring.finish();
  return ring.g;
}
export const carrierX = 1.15;
export function redAt(f: Frame, t: number) {
  return (t - 0.5) * 94 * Math.max(0.79, Math.min(1.18, f.brainFlow / 0.705));
}
// One enlarged glucose molecule docks on two opposite endothelial faces.
// At t=0 no preceding interval exists. A reversed net transport reverses
// this demonstration, without changing which membrane contains a carrier.
export function crossingAt(f: Frame, t: number) {
  const progress = f.brainUptake < 0 ? 1 - t : t;
  const gate = smooth(0.08, 0.36, progress),
    leave = smooth(0.67, 0.98, progress);
  const x = carrierX - 26 * (1 - gate) + leave * 6.8;
  const a = pi - 0.066 - (1 - gate) * 0.64;
  const d = -1.36 + 0.97 * gate + 3.21 * smooth(0.26, 0.72, progress) + 10 * leave;
  return atWall(x, a, d);
}
function glucose(s: Section) {
  const grab: T.Mesh[] = [];
  // Sets of lobes represent alternating access. No protein coordinates.
  const lobes = tissue(0x9269bf, "vessel", 0.31, 0.84, 0.062);
  const sphere = new T.SphereGeometry(1, 21, 15);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 8; i++) {
      const m = s.add("carrier", new T.Mesh(sphere, lobes));
      const a = (i / 8) * 2 * pi;
      m.position.copy(atWall(carrierX, pi - 0.066, 2.47 * j));
      m.position.x += 1.49 * cos(a);
      m.position.z += 1.45 * sin(a);
      m.scale.set(0.54, 0.96, 0.51);
      m.rotation.y = -a;
      if (sin(a) > 0.13) {
        m.material = lobes.clone();
        m.material.transparent = true;
        m.material.opacity = 0.24;
        m.material.depthWrite = false;
        m.raycast = () => {};
      }
      grab.push(m);
    }
  const ring = new T.Group();
  s.group.add(ring);
  const sugar = new T.MeshStandardMaterial({
    color: 0xffc035,
    emissive: 0xb55005,
    emissiveIntensity: 0.52,
    roughness: 0.26,
  });
  const link = new T.CylinderGeometry(0.155, 0.155, 1, 7);
  for (let j = 0; j < 6; j++) {
    const t = (pi * j) / 3;
    const part = s.add("glucose", new T.Mesh(sphere, sugar), ring);
    part.position.set(0.85 * cos(t), 0.86 * sin(t), j % 2 ? 0.16 : -0.16);
    part.scale.setScalar(j === 1 ? 0.43 : 0.34);
    const bond = s.add("glucose", new T.Mesh(link, sugar), ring);
    bond.position.set(0.73 * cos(t + pi / 6), 0.73 * sin(t + pi / 6), 0);
    bond.rotation.z = t + pi / 6;
  }
  const shine = new T.PointLight(0xffac4c, 12, 13, 1.51);
  ring.add(shine);
  const tracers = scatter(s, "glucose", new T.IcosahedronGeometry(0.72, 0), sugar, 9);
  return (f: Frame, t: number) => {
    const active = f.time > 0 && Math.abs(f.brainUptake) > 0.01;
    ring.visible = active;
    for (const m of ring.children) if (m instanceof T.Mesh) m.visible = active;
    const p = f.brainUptake < 0 ? 1 - t : t;
    ring.position.copy(crossingAt(f, t));
    ring.rotation.set(0.67 * sin(4 * t), 0.51 * sin(6 * t), 4 * t);
    for (const [i, m] of grab.entries()) {
      const phase = p - (i < 8 ? 0.36 : 0.635);
      m.rotation.z = cos((pi * i) / 4) * 0.7 * sin(10 * phase) * bump(phase / 0.21);
    }
    const marks = Math.min(8, Math.floor(Math.abs(f.brainUptake) / 17));
    for (let j = 0; j < marks; j++) {
      const u = (t + j * 0.3187) % 1;
      const pos = atWall(-71 + 134 * u, 2.41 + 0.19 * cos(j * 4 + 0.08 * u), -0.72);
      const r = 0.49 + 0.19 * sin(j * 7);
      tracers.put(pos.x, pos.y, pos.z, r, r, r, t * 3);
    }
    tracers.end();
    return ring.position;
  };
}
function redBlood(s: Section) {
  const g = erythrocyte();
  const cells = Array.from({ length: 9 }, () =>
    s.add("cells", new T.Mesh(g, tissue(0xc6192a, "edge", 0.32, 1.6, 0.104))),
  );
  const o2 = new T.MeshStandardMaterial({
    color: 0x80e4ef,
    emissive: 0x2296ac,
    emissiveIntensity: 0.49,
    roughness: 0.2,
  });
  const oxygen = scatter(s, "oxygen", smallBall(), o2, 184);
  return (f: Frame, t: number) => {
    const middle = redAt(f, t);
    for (const [i, m] of cells.entries()) {
      const x = middle + (i - 4) * 18.9;
      m.visible = Math.abs(x) < 75;
      if (!m.visible) continue;
      const r = lumen(x) * 0.752;
      m.position.set(x, axisY(x) + 0.32 * cos(i + 6 * t), axisZ(x) + 0.25 * sin(4 * t + i));
      m.scale.set(Math.min(8.34, (8.37 * 54) / (r * r)), r * 0.97, r * 0.97);
      m.rotation.set(
        0.56 + 0.21 * i + 0.68 * t,
        0.195 * sin(0.095 * x + 0.3) + 0.79,
        0.15 + 0.146 * cos(0.077 * x - 0.45),
        "ZYX",
      );
      m.updateMatrix();
      const unload = smooth(-19, 22, x);
      m.material.color.setRGB(0.347 - 0.195 * unload, 0.009 - 0.005 * unload, 0.016 + 0.013 * unload);
      // Each enlarged pair stays on the turning cup until it leaves.
      // The two concentrations scale the incoming and retained marks.
      const incoming = Math.max(0, f.content / 29);
      const retained = Math.max(0, Math.min(incoming, f.brainOutlet / 29));
      for (let j = 0; j < Math.ceil(incoming); j++) {
        const held = sat(retained - j);
        const leaving = sat(incoming - j) - held;
        const seed = (i * 7 + j * 13) % 17;
        const angle = (0.15 + 0.416 * ((j * 3 + i) % 7) - 0.55 - 0.21 * i - 0.27 + 4 * pi) % (2 * pi);
        const row = 38 - Math.round(((0.318 + 0.31 * (j % 3) + 0.009 * seed) * 38) / pi);
        const col = Math.round((angle * 51) / (2 * pi));
        const origin = v3()
          .fromBufferAttribute(g.getAttribute("position"), row * 52 + col)
          .applyMatrix4(m.matrix);
        origin.z += 0.59;
        const start = -21 + 32 * (seed / 17);
        const t1 = smooth(start, start + 24, x);
        const t2 = 1 - smooth(start + 21, start + 32, x);
        const end = atWall(start + 10 + 2.45 * sin(j + 0.8 * i), j % 2 ? pi - 0.197 : 0.214, 8.1);
        const mark = (p: T.Vector3, scale: number) => {
          if (scale <= 0) return;
          const bearing = 0.061 * x + 2.27 * j;
          for (const h of [-1, 1])
            oxygen.put(
              p.x + h * scale * 0.72 * cos(bearing),
              p.y + h * scale * 0.72 * sin(bearing),
              p.z,
              scale,
            );
        };
        mark(origin, 0.62 * held);
        if (leaving > 0) mark(origin.lerp(end, t1), 0.67 * leaving * t2);
      }
    }
    oxygen.end();
    return cells[4].position;
  };
}

export function brainBarrierScene(): InteriorScene {
  const s = diorama();
  const wall = cerebralWall(s);
  glia(s);
  const blood = redBlood(s),
    sugar = glucose(s);
  const follow = v3();
  const sun = new T.PointLight(0xffd6b6, 2800, 158, 1.86);
  sun.position.set(-12, 18, 38);
  for (const lamp of s.group.children) if (lamp instanceof T.Light) lamp.intensity *= 0.61;
  s.group.add(sun);
  return {
    ...s,
    follow,
    update(f, seconds, breath, target, opening, t = 0.49) {
      wall(opening);
      s.focus(target);
      follow.copy(blood(f, t));
      sugar(f, t);
    },
  };
}
