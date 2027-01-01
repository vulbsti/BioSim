import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { tissue, sin, cos, noise, pi, v3, smooth, sheet } from "./tissue";
import { scatter, biconcaveDisc, type Section } from "./cells";
import { protein } from "./muscleProteins";
import { front, source, windowY, packetPoint, betaEvent } from "./betaPacket";

// The scale break leaves a layer of tissue fluid between the cells.
// We see the supporting mesh behind this cut. Its folds lie against
// the capillary and recede behind the enlarged route at the front.
function vesselRise(x: number, z: number) {
  return (
    0.24 * sin(0.73 * (x - source)) + 0.085 * cos(1.34 * z + 1.11 * x) + 0.089 * sin(2.26 * x + 0.78 * z)
  );
}
function support(s: Section, id: string) {
  const recess = (x: number) => Math.exp(-((x - source) ** 2) / 5.2);
  const web = sheet(26, 192);
  for (let i = 0; i <= web.rows; i++)
    for (let j = 0; j <= web.columns; j++) {
      const u = i / web.rows,
        x = -16 + (32 * j) / web.columns,
        k = i * (web.columns + 1) + j;
      const w = 0.21 * sin(14 * u + 1.41 * x) + 0.13 * cos(x * 3.2 - 7 * u) + 0.1 * sin(0.85 * x + 3 * u);
      const z = -0.18 - 5.41 * u - 1.41 * recess(x) + w,
        y =
          windowY +
          0.53 +
          vesselRise(x, z) +
          0.23 * sin(1.9 * x + 7 * u) +
          w * 0.53 +
          0.22 * Math.abs(sin(6 * x + 12 * u));
      const light = 0.61 + 0.34 * w - 0.27 * u;
      web.points.setXYZ(k, x, y, z);
      web.color.setXYZ(k, light, light * 0.91, light * 0.82);
    }
  web.finish();
  s.add(id, new T.Mesh(web.g, tissue(0xd48b73, "mucosa", 0.57, 4, 0.1)));
  const ground = sheet(44, 164);
  for (let i = 0; i <= ground.rows; i++)
    for (let j = 0; j <= ground.columns; j++) {
      const u = i / ground.rows,
        x = -16 + (32 * j) / ground.columns,
        k = i * (ground.columns + 1) + j;
      const back = smooth(0.08, 0.61, u);
      const z =
        -7.19 +
        back * (3.19 - 1.44 * recess(x) + 0.43 * sin(1.35 * x + 6 * u) + 0.18 * sin(3.32 * x + 13 * u));
      const light = 0.29 + 0.27 * sin(pi * u) + 0.15 * cos(1.7 * x - 9 * u) + 0.095 * sin(3.5 * x + 25 * u);
      ground.points.setXYZ(k, x, windowY - 4.12 + 8.53 * u, z);
      ground.color.setXYZ(k, light, light * 0.82, light * 0.83);
    }
  ground.finish();
  s.add("", new T.Mesh(ground.g, tissue(0x904d48, "mucosa", 0.54, 4, 0.16)));

  // Branch points are shared. Each short segment joins its neighbours
  // instead of spanning the section from one side to the other.
  const fibers: T.TubeGeometry[] = [];
  const strand = tissue(0xce886e, "vessel", 0.48, 5, 0.065);
  const sites = Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 20 }, (_, i) => {
      const seed = 371 + 20 * row + i,
        x = (i + 0.78 * noise(seed)) * 1.58 - 15.7,
        z = -0.41 - 2.75 * noise(5 * seed) - 1.55 * recess(x);
      return v3(x, windowY + 0.71 + 0.67 * row + 1.21 * noise(43 * seed) + 0.46 * vesselRise(x, z), z);
    }),
  );
  for (const [row, nodes] of sites.entries())
    for (const [j, a] of nodes.entries()) {
      const seed = 47 * row + j;
      const b = j < 19 && noise(101 + seed) < 0.69 ? nodes[j + 1] : sites[row + 1]?.[j];
      if (!b) continue;
      const p = a
        .clone()
        .lerp(b, 0.43)
        .add(v3(0.21 * cos(seed), 0.28 * sin(1.71 * seed), -0.31 * noise(seed)));
      const path = new T.CatmullRomCurve3([a, p, b]);
      fibers.push(new T.TubeGeometry(path, 10, 0.023 + 0.044 * noise(7 * seed), 5, false));
    }
  s.add(id, new T.Mesh(mergeGeometries(fibers), strand));
}

// Wrap the upper and lower faces around each opening, then meet the
// neighbouring patch along a common edge. Front windows are bisected
// by the cut. The far edge meets the back of the vessel just once.
const joinAngle = 1.04;
const wallDepth = 7.63 * sin(joinAngle);
function lumen(x: number, a: number) {
  const radius = 3.5 + 0.26 * sin(0.68 * x) * sin(a) + 0.05 * cos(x * 3.29 + 7 * a);
  return -7.38 + radius * cos(a);
}
function capillaryLining() {
  const parts: T.BufferGeometry[] = [];
  const pitch = 3.39;
  for (let row = 0; row < 2; row++)
    for (let j = -3; j <= 5; j++) {
      const x0 = source + j * pitch,
        z0 = row ? (2.21 + wallDepth) * 0.5 : 0;
      const left = j === -3 ? -16 : x0 - pitch / 2,
        right = j === 5 ? 16 : x0 + pitch / 2;
      const seed = 35 + 48 * row + j;
      const cx = x0 + (row ? 0.38 * sin(1.47 * j) : 0.26 * sin(j)),
        radius = !row && j === 0 ? 1.05 : 0.52 + 0.36 * noise(seed);
      const ring = sheet(20, row ? 64 : 32);
      for (let k = 0; k <= ring.columns; k++) {
        const u = k / 8,
          a = (u * pi) / 4;
        const ex = u <= 1 || u >= 7 ? 1 : u < 3 ? 2 - u : u <= 5 ? -1 : u - 6;
        const ez = u <= 1 ? u : u <= 3 ? 1 : u < 5 ? 4 - u : u <= 7 ? -1 : u - 8;
        const edgeX = left + (right - left) * (0.5 + 0.5 * ex),
          edgeZ = z0 + ez * (row ? (wallDepth - 2.21) * 0.5 : 2.21);
        const px = cx + radius * cos(a),
          pz = z0 + radius * sin(a);
        for (let i = 0; i <= ring.rows; i++) {
          const q = (i - 10) / 10,
            t = Math.abs(q) ** 1.54,
            idx = i * (ring.columns + 1) + k;
          const x = px + (edgeX - px) * t,
            d = pz + (edgeZ - pz) * t;
          const z =
            front -
            d +
            (1 - d / wallDepth) * (0.135 * sin(0.69 * x - 1.14 * d) + 0.08 * cos(2.35 * x + 0.6 * d));
          const depth = d / wallDepth,
            y = windowY + vesselRise(x, z);
          const h =
            0.26 + 0.065 * sin(0.85 * x + 0.9 * z) + 0.05 * cos(3.47 * x + 0.59 * z) + 0.075 * (1 - t) ** 2;
          const bend = sin(pi * 0.5 * Math.min(1, Math.abs(q) * 2.5));
          const mid = y + (lumen(x, joinAngle) + h - y) * depth ** 2.65;
          const tone = 0.64 + 0.16 * cos(0.83 * x + 1.3 * z) + 0.25 * (1 - t) ** 2 + 0.07 * q;
          ring.points.setXYZ(idx, x, mid + h * bend * Math.sign(q), z);
          ring.color.setXYZ(idx, tone, tone * 0.95, tone * 0.93);
        }
      }
      ring.finish();
      parts.push(ring.g);
      if (row) continue;
      for (const k of [0, ring.columns]) {
        const lip = sheet(5, 10);
        for (let i = 0; i <= 5; i++)
          for (let m = 0; m <= 10; m++) {
            const stride = ring.columns + 1;
            const a = (10 + m) * stride + k,
              b = (10 - m) * stride + k,
              v = i / lip.rows,
              idx = i * (lip.columns + 1) + m,
              p = ring.points;
            lip.points.setXYZ(
              idx,
              p.getX(a),
              p.getY(a) * (1 - v) + p.getY(b) * v,
              p.getZ(a) + 0.075 * sin(pi * v) * smooth(0, 4, m),
            );
            const tone = 0.57 + 0.29 * sin(pi * v) + 0.17 * cos(0.5 * m);
            lip.color.setXYZ(idx, tone, tone * 0.83, tone * 0.76);
          }
        lip.finish();
        parts.push(lip.g);
      }
    }
  return mergeGeometries(parts);
}

// The centre of a soft disc bows downstream under confinement. Vary
// its lean along the path. Intersect the edge of the cut at full size,
// so cells never bud into existence or dissolve in the blood.
function redStream(s: Section) {
  const profile = biconcaveDisc(36, 22);
  profile.rotateZ(-pi / 2);
  const base = profile.getAttribute("position");
  const pigment = new T.BufferAttribute(new Float32Array(3 * base.count), 3);
  for (let k = 0; k < base.count; k++) {
    const radial = Math.hypot(base.getY(k), base.getZ(k));
    const tone = 0.58 + 0.42 * radial;
    pigment.setXYZ(k, tone, tone * 0.88, tone * 0.94);
  }
  profile.setAttribute("color", pigment);
  const skin = tissue(0xbb2433, "fluid", 0.27, 3, 0.019);
  skin.vertexColors = true;
  const spacing = [0, 4.37, 9.91, 13.98, 20.77, 25.21, 30.84, 35.16];
  const cells = spacing.map(() => s.add("blood", new T.Mesh(profile.clone(), skin)));
  return (time: number) => {
    for (let n = 0; n < cells.length; n++) {
      const dot = cells[n],
        p = dot.geometry.getAttribute("position");
      const x = ((spacing[n] + time * 18.9) % 40) - 20;
      dot.visible = Math.abs(x) < 18.8;
      if (!dot.visible) continue;
      const t = x * 0.28 + 2.44 * n,
        flex = 0.54 + 0.27 * sin(t * 0.76),
        lean = 0.24 * sin(t * 1.2) + 0.11 * cos(7.21 * n),
        turn = 0.31 + 0.64 * cos(4.71 * n + 0.58 * t),
        r = 2.11 + 0.23 * cos(n * 5.35),
        y = -7.49 + 0.54 * sin(0.89 * t),
        z = -2.37 + 0.51 * cos(1.24 * t);
      for (let k = 0; k < base.count; k++) {
        const a = base.getX(k),
          b = base.getY(k),
          c = base.getZ(k);
        const thrust = flex * (0.65 - b * b - c * c) + 0.23 * b * c;
        const depth = 1.14 * a + thrust,
          u = cos(lean) * depth - sin(lean) * b,
          v = sin(lean) * depth + cos(lean) * b,
          along = x + r * (cos(turn) * u + sin(turn) * c);
        p.setXYZ(k, Math.max(-16, Math.min(16, along)), y + r * v, z + r * (cos(turn) * c - sin(turn) * u));
      }
      p.needsUpdate = true;
      dot.geometry.computeVertexNormals();
      dot.geometry.computeBoundingSphere();
    }
  };
}

// A window in a fenestrated capillary. Both examples share the
// tissue-fluid crossing and use their own enlarged hormone geometry.
export function isletCapillary(s: Section, vasopressin?: T.BufferGeometry) {
  s.add("wall", new T.Mesh(capillaryLining(), tissue(0xd16c58, "edge", 0.42, 5.3, 0.104)));
  const nucleus = scatter(
    s,
    "wall",
    new T.SphereGeometry(1, 27, 17),
    tissue(0x9a414e, "vessel", 0.42, 8, 0.09),
    4,
  );
  for (const [x, z, tilt] of [
    [-11.33, -1.2, 0.28],
    [6.39, -0.9, -0.08],
    [0.34, -4.5, 0.19],
  ]) {
    nucleus.put(x, windowY, z, 2.4, 0.83, 1.23, 0.031, 0, tilt);
  }
  nucleus.end();
  support(s, vasopressin ? "wall" : "matrix");
  const glass = tissue(0xc98d87, "fluid", 0.51, 6, 0.081);
  glass.transparent = true;
  glass.opacity = 0.245;
  glass.depthWrite = false;
  const diaphragm = s.add("wall", new T.Mesh(new T.CircleGeometry(1.09, 28, 0, pi), glass));
  diaphragm.rotation.x = -pi / 2;
  diaphragm.position.set(source, windowY, front);
  const lining = sheet(50, 121);
  for (let i = 0; i <= lining.rows; i++)
    for (let j = 0; j <= lining.columns; j++) {
      const a = joinAngle + ((pi - joinAngle) * i) / lining.rows,
        x = -16 + (32 * j) / lining.columns;
      const k = i * (lining.columns + 1) + j;
      lining.points.setXYZ(k, x, lumen(x, a), front - 7.63 * sin(a));
      const shade = 0.31 + 0.42 * cos(a) ** 2 + 0.082 * sin(0.91 * x + 5 * a);
      lining.color.setXYZ(k, shade, shade * 0.86, shade * 0.9);
    }
  lining.finish();
  s.add("blood", new T.Mesh(lining.g, tissue(0x9b2635, "mucosa", 0.46, 2.23, 0.1)));
  // A rounded cut rim on the far side of the lumen.
  const lower = new T.CatmullRomCurve3(
    Array.from({ length: 88 }, (_, k) => {
      const x = -16 + (32 * k) / 87;
      return v3(x, -10.88 - 0.05 * cos(x * 3.29 + 7 * pi), front + 0.074 * cos(0.84 * x));
    }),
  );
  s.add(
    "wall",
    new T.Mesh(new T.TubeGeometry(lower, 156, 0.26, 14, false), tissue(0xa94440, "vessel", 0.43, 6, 0.084)),
  );
  const stream = redStream(s);
  // The insulin ribbon matches liver uptake. ADH matches the kidney view.
  // Orientations and spacing are illustrative. The path is not molecular dynamics.
  const fold = vasopressin ?? protein("D", true);
  const cargo = vasopressin ? "adh" : "insulin";
  fold.center();
  const tracer = tissue(vasopressin ? 0xffba49 : 0x46f3ce, "fluid", 0.3, 3, 0.006);
  tracer.emissive.setHex(vasopressin ? 0xde8027 : 0x1cbda5);
  tracer.emissiveIntensity = 0.24;
  const hormones = scatter(s, cargo, fold, tracer, 48);
  const tag = tissue(vasopressin ? 0xfff8bc : 0xbaffef, "fluid", 0.29, 1, 0.009);
  tag.emissive.setHex(vasopressin ? 0xffbc4d : 0x33e9c8);
  tag.emissiveIntensity = 0.92;
  const sample = s.add(cargo, new T.Mesh(fold, tag));
  return (time: number, held: boolean) => {
    stream(time);
    if (!held)
      for (let i = 0; i < 25; i++) {
        const pt = packetPoint(time, i / 24, 2.39996 * i + 0.64 * sin(time * 6.4));
        const scale = (0.149 + 0.06 * noise(11 + i)) * pt.scale * (pt.arrived ? 1.24 : 1);
        if (scale > 0.003)
          hormones.put(
            pt.x,
            pt.y,
            pt.z,
            scale,
            scale,
            scale,
            i * 0.77 + time * 6,
            2.3999 * i - time * 5,
            i * 0.83,
          );
      }
    hormones.end();
    const state = betaEvent(time, held);
    const packet = packetPoint(time, 0.45, -pi / 2);
    const moving = held ? 0 : smooth(0.38, 0.467, time);
    sample.position.lerpVectors(
      v3(source, state.center - 0.46, 2.61),
      v3(packet.x, packet.y, packet.z + 0.73),
      moving,
    );
    sample.scale.setScalar(0.49 - 0.147 * sin(moving * pi));
    sample.rotation.set(0.81 + moving * 2.3, 2.4 * time, 4.31 * time);
    return sample.position;
  };
}
