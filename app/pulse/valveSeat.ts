import * as T from "three";
import { idsFor } from "./valveParts";
export { leafletIds, leafletGroup } from "./valveParts";
import type { Valve } from "../simulation/heart";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Coordinate frames of the BodyParts3D attachments in local mm. The
// centres and flow axes come from the landmarks used in the Blender
// package. Radius and depth were sampled around the actual valve roots
// in 22.5 degree steps, starting at world up crossed with the axis.
// These are display guides. They do not determine pressure or flow.
// Each head has six illustrative starts, three for either leaflet.
// Coordinates in the valve frame sit just within the refined atlas
// mesh. The geometry test checks every start against its own muscle.
const roots = {
  mitral: {
    origin: [8.95, -35.62, -21.64],
    normal: [0.586, -0.491, 0.645],
    radius: [14.3, 15.6, 16.4, 16.6, 15.8, 13.2, 12.6, 14.4, 16.4, 19.9, 21.3, 19.6, 17.6, 15.6, 14.7, 14],
    z: [-7, -7, -7.5, -9, -9.4, -9.6, -9.4, -8.7, -7.5, -6.6, -5, -5.8, -6.6, -6.6, -7.6, -7.8],
    boundaries: [45, 225, 405],
    ids: idsFor("mitral"),
    muscles: [
      [
        [10, 8, 17.17],
        [9.1, 7.2, 17.4],
        [8.1, 6.3, 18.54],
        [9.4, 5.3, 17.14],
        [10.6, 5.8, 16.87],
        [11.4, 7.2, 16.9],
      ],
      [
        [-14.6, 1.8, 24.11],
        [-13.7, 1.6, 23.92],
        [-12.95, 2.25, 24.13],
        [-13.12, 3.4, 24.48],
        [-14.1, 3.6, 24.54],
        [-14.95, 2.9, 24.82],
      ],
    ],
  },
  tricuspid: {
    origin: [-20.18, -36.15, 11.36],
    normal: [0.679, -0.346, 0.648],
    radius: [13.7, 13.4, 14, 15.1, 15.9, 16.8, 18, 19.7, 20.8, 21.6, 21.1, 20.6, 19.7, 18.9, 17.8, 15.8],
    z: [
      -12.8, -12.9, -13.2, -12, -11.8, -10.5, -9, -9.2, -10.2, -10, -10.6, -11.8, -12.1, -11.4, -11.8, -12.5,
    ],
    boundaries: [91, 224, 326, 451],
    ids: idsFor("tricuspid"),
    muscles: [
      [
        [10.75, 11.7, 11.71],
        [10.18, 11.27, 11.26],
        [10.17, 10.44, 11.32],
        [10.85, 10.27, 12.19],
        [11.47, 10.47, 12.67],
        [11.55, 11.32, 12.38],
      ],
      [
        [-6.43, -8.7, 29.16],
        [-5.75, -8.89, 29.21],
        [-5.06, -8.45, 29.2],
        [-5.53, -7.25, 29.12],
        [-6.16, -7.15, 28.99],
        [-6.58, -7.81, 28.94],
      ],
      [
        [9.8, -19.53, 21.76],
        [8.96, -19.33, 21.47],
        [8.11, -19.59, 21.59],
        [8.1, -20.37, 21.28],
        [8.96, -20.77, 21.02],
        [9.82, -20.43, 21.33],
      ],
    ],
  },
  aortic: {
    origin: [0.66, -8.4, -1.4],
    normal: [-0.513, 0.852, 0.104],
    radius: [10.7, 9.7, 9.5, 10.5, 11.1, 12.2, 13.4, 14.3, 15.1, 15.6, 15.4, 14.9, 14, 13.4, 12.1, 11.3],
    boundaries: [39, 159, 267, 399],
    ids: idsFor("aortic"),
  },
  pulmonary: {
    origin: [7.07, 3.98, 21.44],
    normal: [0.279, 0.96, 0.003],
    radius: [15.1, 11.7, 13.3, 15.9, 17.4, 16.5, 15.7, 14.5, 14.8, 16.1, 16.4, 15.6, 15.1, 15.7, 16.9, 16.4],
    boundaries: [22, 156, 283, 382],
    ids: idsFor("pulmonary"),
  },
};
export type FillingValve = "mitral" | "tricuspid";
export const valveOrigin = (k: Valve) => new T.Vector3().fromArray(roots[k].origin);
export const valveNormal = (k: Valve) => new T.Vector3().fromArray(roots[k].normal).normalize();

const V = T.Vector3,
  pi = Math.PI;
function frame(k: Valve) {
  const Z = valveNormal(k),
    X = new V(0, 1, 0).cross(Z).normalize(),
    Y = Z.clone().cross(X);
  return new T.Matrix4().makeBasis(X, Y, Z).setPosition(valveOrigin(k));
}
function lineAt(r: number[], a: number) {
  const i = (a % 360) / 22.5,
    n = Math.floor(i),
    s = i - n;
  const value = (k: number) => r[(n + k + 16) % 16];
  const p = value(0),
    q = value(1),
    d = (q - value(-1)) / 2,
    e = (value(2) - p) / 2;
  return p + s * (d + s * (3 * (q - p) - 2 * d - e + s * (2 * (p - q) + d + e)));
}

function annulus(k: FillingValve, angle: number) {
  const data = roots[k];
  const r = lineAt(data.radius, angle);
  return new V(r * Math.cos((angle * pi) / 180), r * Math.sin((angle * pi) / 180), lineAt(data.z, angle));
}

// At full chamber scale a few triangles of the reduced wall extend
// through the moving AV sheets. Fit only that narrow rim to the measured
// hinge profile. Store the offset once, before applying the shared beat.
// The original sectional surface and the blood casts stay unchanged.
export function fitInnerRim(geometry: T.BufferGeometry) {
  const p = geometry.getAttribute("position"),
    kind = geometry.getAttribute("kind");
  const offset = new Float32Array(3 * p.count),
    v = new V();
  for (const k of ["mitral", "tricuspid"] as const) {
    const f = frame(k),
      inv = f.clone().invert();
    for (let i = 0; i < p.count; i++) {
      if (kind.getX(i) !== 0) continue;
      v.fromBufferAttribute(p, i).applyMatrix4(inv);
      const r = Math.hypot(v.x, v.y);
      if (r < 7 || r > 29 || v.z < -23 || v.z > 6) continue;
      const a = (Math.atan2(v.y, v.x) * 180) / pi;
      const dz = Math.abs(v.z - lineAt(roots[k].z, a));
      const dr = r - lineAt(roots[k].radius, a);
      if (dz >= 10 || dr > 4 || dr < -6) continue;
      const ease = T.MathUtils.smoothstep;
      const rim = 1 - ease(dz, 4, 10);
      const side = ease(dr, -6, -3) * (1 - ease(dr, 1, 4));
      // Leave a shallow overlap with the leaflet base at the hinge.
      const delta = (-0.66 + 0.81 * ease(dz, 0.5, 3.7) - dr) * rim * side;
      if (delta <= 0) continue;
      v.x *= 1 + delta / r;
      v.y *= 1 + delta / r;
      v.applyMatrix4(f);
      offset[3 * i] = v.x - p.getX(i);
      offset[3 * i + 1] = v.y - p.getY(i);
      offset[3 * i + 2] = v.z - p.getZ(i);
    }
  }
  geometry.setAttribute("rimShift", new T.BufferAttribute(offset, 3));
}

// Neighboring leaflets must land on the very same curve, including
// between samples. Mitral has one bowed line and tricuspid has a Y.
// The inward turn at the lip shows a band of apposition at closure.
function edge(k: FillingValve, i: number, s: number) {
  const data = roots[k],
    a = annulus(k, data.boundaries[i]),
    b = annulus(k, data.boundaries[i + 1]);
  if (k === "mitral") {
    const t = i ? 1 - s : s,
      w = Math.sin(t * pi);
    const line = annulus(k, 45).lerp(annulus(k, 225), t);
    return line
      .addScaledVector(new V(2.1, -2.1, 6.3), w)
      .addScaledVector(new V(-0.58, 0.58, 0.31), w * Math.sin(5 * pi * t));
  }
  const t = s < 0.5 ? 2 * s : 2 - 2 * s;
  return (s < 0.5 ? a : b)
    .lerp(new V(-2.4, -0.6, -3), t)
    .addScaledVector(new V(0.52, -0.49, 0.84), Math.sin(pi * t));
}

// The closed seams are eccentric. The free edges interpolate toward
// the annular centre as they open. Return their shared lateral offset
// in heart coordinates, leaving travel along the valve normal unchanged.
function cuspCenter(k: "aortic" | "pulmonary") {
  return new V(k === "aortic" ? -2.1 : 0, -0.44, 1.1);
}
export function seamOffset(k: Valve) {
  const center = k === "mitral" || k === "tricuspid" ? edge(k, 0, 0.5) : cuspCenter(k);
  center.z = 0;
  return center.applyMatrix4(frame(k)).sub(valveOrigin(k));
}
// Model the three uneven scallops of one posterior mitral leaflet.
// The smaller folds at other edges are illustrative. Each opposing
// pair still ends on exactly the same line when the valve shuts.
function marginProfile(k: FillingValve, i: number, s: number) {
  const valley = (center: number, width: number) => Math.exp(-(((s - center) / width) ** 2));
  if (i === 1 && k === "mitral")
    return 0.67 + 1.04 * valley(0.493, 0.166) - 1.91 * valley(0.287, 0.043) - 2.22 * valley(0.712, 0.051);
  if (i === 1) return 0.25 - 0.99 * valley(0.41, 0.049) - 0.67 * valley(0.72, 0.055);
  return 0.39 * Math.cos(4 * pi * s);
}

function patch(k: FillingValve, i: number, opened: boolean) {
  const data = roots[k],
    a = data.boundaries[i],
    b = data.boundaries[i + 1];
  return (s: number, t: number, atrial = false) => {
    const angle = a * (1 - s) + b * s,
      rad = (angle * pi) / 180;
    const root = annulus(k, angle),
      free = edge(k, i, s);
    const span = Math.sin(pi * s),
      extent = Math.sqrt(span);
    const pleat = Math.sin(6 * pi * s + 0.44) * 0.35 + Math.sin(14 * pi * s) * 0.14;
    const scallop = marginProfile(k, i, s);
    const fold = Math.cos(31 * s + 2.8 * t + 0.7 * i) + 0.61 * Math.sin(56 * s - 1.7 * t + 0.6);
    const margin = T.MathUtils.smoothstep(t, 0.42, 0.96);
    const radial = new V(Math.cos(rad), Math.sin(rad), 0);
    let p: T.Vector3;
    if (opened) {
      // Fold toward the ventricle. Keep both commissures attached.
      const depth = 0.8 * root.distanceTo(free);
      const r =
        extent *
        ((k === "mitral" ? 5.1 : 6.4) + 0.26 * scallop + pleat + 0.38 * fold * margin) *
        Math.sin(pi * t * 0.54);
      p = root.addScaledVector(radial, -r);
      p.z += t * depth - 0.7 * extent * Math.sin(pi * t) + extent * (scallop * t ** 3 + 0.21 * fold * margin);
    } else {
      const length = t + 0.73 * t * t * (1 - t);
      p = root.lerp(free, length);
      const billow = Math.sin(t * pi) * Math.pow(span, 0.65);
      p.z += billow * (-3.7 + 0.78 * scallop + pleat + 0.33 * fold * margin);
    }
    // The ventricular face swells where the cords join the rough
    // zone. Roll back around the free lip to the atrial face. Keep
    // the hinge, closing line and actual insertion vertices shared.
    if (!atrial && t > bandStart && t < 1) {
      const width =
        (0.67 + 0.109 * fold + 0.077 * scallop) *
        extent *
        T.MathUtils.smoothstep(t, bandStart, 0.86) *
        Math.sqrt(1 - ((t - bandStart) / (1 - bandStart)) ** 6);
      radial.z = opened ? 0.13 : 0.86;
      p.addScaledVector(radial.normalize(), width);
    }
    return p;
  };
}

const rows = 24,
  segments = 64,
  returnRows = 8;
const bandStart = (rows - returnRows) / rows;
function sheet(point: (s: number, t: number, atrial?: boolean) => T.Vector3, folded: boolean) {
  const pos: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= rows + (folded ? returnRows : 0); j++) {
    const row = j > rows ? 2 * rows - j : j;
    for (let m = 0; m <= segments; m++) {
      const p = point(m / segments, row / rows, j > rows);
      pos.push(p.x, p.y, p.z);
      const q = j * (segments + 1) + m;
      if (j && m) idx.push(q - segments - 2, q - segments - 1, q, q - segments - 2, q, q - 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Representative branching chordae. Forks follow the blade while the
// trunk remains at the tip of the corresponding atlas papillary muscle.
function support(
  k: FillingValve,
  i: number,
  point: (s: number, t: number) => T.Vector3,
  open: boolean,
  flap: T.BufferGeometry,
) {
  const contact = flap.getAttribute("tethers") as T.BufferAttribute;
  // Two weights on the moving sheet mark the actual insertions of the
  // two fans. A short, widening band blends each cord into the leaflet.
  function insert(x: number, y: number, side: number) {
    for (let row = Math.max(0, y - 6); row <= Math.min(rows, y + 3); row++) {
      for (let col = Math.max(0, x - 5); col <= Math.min(segments, x + 5); col++) {
        const offset = row * (segments + 1) + col;
        const distance =
          ((col - x) / (0.68 + 0.088 * Math.max(0, y - row))) ** 2 +
          ((row - y) / (row < y ? 3.9 : 0.86)) ** 2;
        const fade = Math.exp(-0.5 * distance);
        contact.setComponent(offset, side, Math.max(contact.getComponent(offset, side), fade));
      }
    }
  }
  const muscles = roots[k].muscles;
  const pieces: T.BufferGeometry[] = [];
  // Use the very same sample for a junction and the ring around it.
  const sample = (t: number) => t + 0.79 * t ** 3 * (1 - t);
  const trunkSteps = 32;
  function cord(path: T.CubicBezierCurve3, radius: number, side: number, from = 0) {
    const steps = from ? 16 : trunkSteps,
      sides = 12;
    const pts = [],
      cordUV = [],
      indices = [];
    const axis = new V(0, 1, 0);
    for (let n = 0; n <= steps; n++) {
      // Put the final ring close to its anchor, still wide enough to
      // meet the raised insertion. A long taper leaves a needle point.
      const t = sample(n / steps),
        p = path.getPoint(t),
        z = path.getTangent(t);
      const x = axis.clone().cross(z).normalize(),
        y = z.clone().cross(x);
      // Branching fibres thicken into the origin and flare slightly at
      // insertion. Match the same ring vertices through the full beat.
      const width =
        n === steps
          ? 0
          : radius *
            (from
              ? 0.93 - 0.15 * t + 1.25 * t ** 9
              : 1.19 + 1.31 * (1 - t) ** 10 - 0.51 * T.MathUtils.smoothstep(t, 0.27, 0.68) + 1.13 * t ** 12);
      for (let j = 0; j < sides; j++) {
        const q = (j * 2 * pi) / sides;
        const flare = T.MathUtils.smoothstep(t, from ? 0.61 : 0.8, 1);
        const fibre = 1 + 0.036 * Math.cos(3 * q + 1.7 * t) + 0.024 * Math.sin(5 * q - 2 * t);
        const v = p
          .clone()
          .addScaledVector(x, width * (1 + 0.32 * flare) * fibre * Math.cos(q))
          .addScaledVector(y, width * (0.94 - 0.38 * flare) * fibre * Math.sin(q));
        pts.push(v.x, v.y, v.z);
        // Intrinsic coordinates survive the opening and closing poses.
        cordUV.push(from + (1 - from) * t, Math.cos(q), Math.sin(q));
        if (n) {
          const l = n * sides + j,
            h = n * sides + ((j + 1) % sides);
          indices.push(l - sides, h - sides, l, h - sides, h, l);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    g.setAttribute("cordUV", new T.Float32BufferAttribute(cordUV, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const weights = new T.BufferAttribute(new Float32Array((pts.length / 3) * 2), 2);
    for (let j = 0; j < weights.count; j++) weights.setComponent(j, side, 1);
    g.setAttribute("tethers", weights);
    pieces.push(g);
  }
  // Each fan starts in a muscle head. Use actual vertices on the
  // moving sheet, including some nearer its base than the free edge.
  for (let j = 0; j < 6; j++) {
    const seed = i * 13 + j * 7.23;
    // Each head supplies a broad fan with staggered divisions.
    // A heavier strut reaches farther onto the anterior mitral body.
    const side = +(j >= 3);
    const strut = k === "mitral" && i === 0 && (j === 1 || j === 4);
    const centre = [6, 14, 26, 37, 48, 58][j] + Math.round(1.45 * Math.sin(seed));
    const spread = [4, 6, 5, 6, 4, 4][j];
    const start = new V().fromArray(muscles[(i + side) % muscles.length][j]);
    const destination = (m: number) => {
      const x = T.MathUtils.clamp(
          centre + m * (spread + Math.round(1.38 * Math.cos(seed + m))),
          1,
          segments - 1,
        ),
        y = m === 0 ? (strut ? 13 : 16 + ((i + 2 * j) % 5)) : 22 + ((j + i + (m > 0 ? 1 : 0)) % 2);
      insert(x, y, side);
      return point(x / segments, y / rows);
    };
    // One uninterrupted stem runs right into the body of the leaflet.
    // Let it bow during filling. On closure approach the sloping sheet
    // from its ventricular face so the final rings stay beneath it.
    const tip = destination(0);
    const bend = start
      .clone()
      .add(tip)
      .setZ(0)
      .normalize()
      .multiplyScalar(open ? (strut ? 2.31 : 4.1 + 1.72 * Math.sin(seed)) : 0.39);
    const skew = new V(-bend.y, bend.x, 0).multiplyScalar(0.54 * Math.cos(2 * seed));
    const approach = (a: T.Vector3, b: T.Vector3, w: number) => {
      const c = a.clone().lerp(b, 0.67).addScaledVector(bend, w);
      if (!open) c.z += k === "mitral" ? 2.44 : 1.64;
      return c;
    };
    const stem = new T.CubicBezierCurve3(
      start,
      start.clone().lerp(tip, 0.31).add(bend).add(skew),
      approach(start, tip, 0.87).sub(skew),
      tip,
    );
    const width = strut ? 0.353 : 0.222 + 0.067 * Math.cos(3 * seed + 0.27);
    cord(stem, width, side);
    // The finer marginal strands peel away at different heights. Bury
    // their roots within the stem and leave along its local tangent.
    for (const direction of [-1, 1]) {
      const ring = 12 + ((3 * j + 2 * i) % 6) + direction * (j % 2 ? -4 : 4);
      const t = sample(ring / trunkSteps);
      const a = stem.getPoint(t),
        b = destination(direction);
      const forward = stem
        .getPoint(sample((ring + 1) / trunkSteps))
        .sub(a)
        .normalize();
      const guide = a.clone().addScaledVector(forward, 0.357 * a.distanceTo(b));
      const terminal = approach(a, b, open ? 0.43 : 0.26);
      terminal.addScaledVector(skew, direction * (open ? 0.38 : 0.21));
      cord(
        new T.CubicBezierCurve3(a, guide, terminal, b),
        (strut ? 0.29 : width) * (0.59 + 0.065 * direction * Math.sin(seed)),
        side,
        t,
      );
    }
  }
  return pieces;
}
// The outlet cusps have a crescent-shaped attachment and a free
// edge on the arterial side. They share the central Y on closure.
// The cusps bulge into pockets against the root as the opening grows.
// Use the same hinge for the root lining and the three cusps.
export function aorticHinge(degrees: number) {
  return outletHinge("aortic", degrees);
}

export function outletHinge(k: "aortic" | "pulmonary", degrees: number) {
  const deg = ((degrees % 360) + 360) % 360;
  const bounds = roots[k].boundaries;
  const a = deg < bounds[0] ? deg + 360 : deg;
  const i = bounds.findIndex((x) => x > a) - 1;
  const u = (a - bounds[i]) / (bounds[i + 1] - bounds[i]);
  const bell = Math.sin(Math.PI * u);
  return {
    r: lineAt(roots[k].radius, deg) + 0.5,
    z: 3.4 - (k === "aortic" ? 11.5 : 14) * Math.pow(Math.max(0, bell), 0.73),
    bell,
  };
}
function pocket(k: "aortic" | "pulmonary", i: number, open: boolean) {
  const data = roots[k],
    a = data.boundaries[i],
    b = data.boundaries[i + 1];
  const span = k === "aortic" ? 11.5 : 14;
  const junction = (angle: number) => {
    const theta = (angle * pi) / 180,
      r = lineAt(data.radius, angle) + 0.5;
    return new V(r * Math.cos(theta), r * Math.sin(theta), 3.4);
  };
  return (s: number, t: number) => {
    const angle = a + (b - a) * s,
      theta = (angle * pi) / 180;
    const bell = Math.sin(pi * s),
      dir = new V(Math.cos(theta), Math.sin(theta), 0);
    const base = junction(angle);
    base.z = outletHinge(k, angle).z;
    const u = s < 0.5 ? 2 * s : 2 - 2 * s;
    const free = open
      ? junction(angle).addScaledVector(dir, -bell * (0.22 * span + 0.4))
      : junction(s < 0.5 ? a : b).lerp(cuspCenter(k), u);
    // Both pockets use the same curve along a closed seam. Its
    // end near the middle thickens slightly where the three tips meet.
    if (!open) {
      const arch = Math.sin(pi * u);
      free.applyAxisAngle(new V(0, 0, 1), (k === "pulmonary" ? 0.16 : 0.212) * arch);
      free.z += (k === "pulmonary" ? 0.91 : 1.07) * Math.pow(u, 8) - (k === "pulmonary" ? 1.4 : 1.57) * arch;
    } else free.z += 0.46 * bell;
    // Keep the belly on the blood side of the curved attachment in
    // both roots. Let it bow towards the ventricle during closure.
    const curve = Math.sin(pi * t) * bell;
    const z = T.MathUtils.lerp(base.z, free.z, t);
    const p = base.lerp(free, open ? t : t + 0.2 * curve);
    p.z = z;
    p.addScaledVector(dir, curve * span * (open ? 0.009 : 0.075));
    p.z += curve * span * (open ? -0.016 : -0.245);
    p.z += curve * (0.17 * Math.sin(29 * s + 2 * t) + 0.79 * Math.pow(t, 3));
    // Raised lunule just below the free margin. Give the central
    // nodule more relief. Neither the hinge nor the shared seam moves.
    const lip = Math.exp(-((t - 0.9) ** 2) * 213) * Math.sin(pi * t) * bell;
    const knot = Math.exp(-((s - 0.5) ** 2) * 198);
    const grain = Math.sin(46 * s + 4 * t + 2.2 * i) + 0.43 * Math.cos(87 * s - 3 * t);
    p.z -= lip * (0.52 + 1.04 * knot) + curve * 0.087 * grain;
    p.addScaledVector(dir, -lip * (open ? 0.98 : 0.3) - 0.063 * grain * curve);
    return p;
  };
}
// Close-up hit map. First three numbers are leaflets in atlas order,
// followed by cords, the attachment and ventricular muscle.
export const bladeNumber = (k: Valve, id: string) => roots[k].ids.indexOf(id) + 1;
export function valveLeaflet(k: Valve, id: string) {
  const i = roots[k].ids.indexOf(id);
  if (i === -1) throw Error("Unknown leaflet " + id);
  const pose = (open: boolean) => {
    const av = k === "mitral" || k === "tricuspid";
    const at = av ? patch(k, i, open) : pocket(k, i, open);
    const flap = sheet(at, av);
    flap.setAttribute(
      "tethers",
      new T.BufferAttribute(new Float32Array(flap.attributes.position.count * 2), 2),
    );
    flap.setAttribute(
      "cordUV",
      new T.BufferAttribute(new Float32Array(flap.attributes.position.count * 3), 3),
    );
    const parts = [flap, ...(av ? support(k, i, at, open, flap) : [])];
    const g = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return g.applyMatrix4(frame(k));
  };
  const g = pose(false),
    open = pose(true);
  const rim = new Float32Array(g.attributes.position.count).fill(-1);
  for (let j = 0; j <= rows; j++) rim.fill(j / rows, (segments + 1) * j, (segments + 1) * (j + 1));
  if (k === "mitral" || k === "tricuspid") {
    const w = segments + 1,
      weights = g.getAttribute("tethers") as T.BufferAttribute;
    for (let j = 1; j <= returnRows; j++) {
      const dst = (rows + j) * w,
        src = (rows - j) * w;
      rim.copyWithin(dst, src, src + w);
      weights.array.copyWithin(2 * dst, 2 * src, 2 * (src + w));
    }
  }
  g.setAttribute("rim", new T.BufferAttribute(rim, 1));
  const span = new Float32Array(rim.length);
  for (let i = 0; i < span.length; i++) span[i] = (i % (segments + 1)) / segments;
  g.setAttribute("span", new T.BufferAttribute(span, 1));
  g.setAttribute("opened", open.attributes.position);
  g.setAttribute("openNormal", open.attributes.normal);
  return g;
}

// A local enlargement can expose the caps on the simplified vessel
// meshes. Continue the measured mouth into a short, flared lining and
// keep the ventricular tissue visible through the opening.
export function valveSeat(k: Valve) {
  const sections = 128,
    depth = 38;
  const av = k === "mitral" || k === "tricuspid";
  const pos: number[] = [],
    indices: number[] = [],
    rim: number[] = [];
  for (let j = 0; j <= depth; j++) {
    const t = j / depth;
    for (let m = 0; m < sections; m++) {
      const a = m / sections,
        theta = a * 2 * pi;
      const surface = av ? annulus(k, a * 360).z : 0;
      const radius = lineAt(roots[k].radius, a * 360);
      const d = av ? (t - 0.33) * 19 : (t - 0.47) * 29;
      const curl = av ? 0.71 * Math.max(0, d) : 0.71 * Math.max(0, d - 3.6);
      const flare = av ? 0.28 * curl * curl : 0.44 * curl * curl;
      const basal = Math.max(0, -d);
      const wall = radius - (av ? 1 : 0.6) + flare + basal * (av ? 0.39 : 0.014);
      const fold =
        Math.sin(13 * theta + 0.8 * Math.sin(6 * theta) + t) * 0.11 + Math.sin(21 * theta - 1.8 * t) * 0.073;
      const R = wall + fold - 0.47 * Math.exp(-d * d * 0.43);
      const z = surface + (av ? -d : d);
      pos.push(Math.cos(theta) * R, Math.sin(theta) * R, z);
      rim.push(d);
      if (j) {
        const n = j * sections + m,
          b = j * sections + ((m + 1) % sections);
        indices.push(n - sections, n, b - sections, b - sections, n, b);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("rim", new T.Float32BufferAttribute(rim, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g.applyMatrix4(frame(k));
}

export function currentSection(k: Valve) {
  const filling = k === "mitral" || k === "tricuspid";
  return new T.PlaneGeometry(47, 47, 18, 18).translate(0, 0, filling ? 10.5 : -11.7).applyMatrix4(frame(k));
}
