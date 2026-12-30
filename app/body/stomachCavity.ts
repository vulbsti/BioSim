import * as T from "three";
import { v3, smooth, sin, cos, pi, noise, tissue, type sheet } from "./tissue";
import { airFilm } from "./gastricWater";
import type { gastricState } from "./gastric";
import type { Section } from "./cells";
import { passageEye } from "./insideBend";
type Load = ReturnType<typeof gastricState>;
type Grid = ReturnType<typeof sheet>;

export const poolLevel = (fill: number) => -63 + 52 * fill;

// The planes of the slice and the cavity share local organ coordinates.
// Keep above the current pool. Even an empty example has the same route.
export function stomachEye(u: number, fill: number, atFold?: T.Vector3) {
  const level = Math.max(-48, poolLevel(fill));
  const curve = (points: number[][]) =>
    new T.CatmullRomCurve3(
      points.map((x) => v3().fromArray(x)),
      false,
      "catmullrom",
      0.46,
    ).getPoint(u);
  const low = smooth(0.82, 0.35, fill);
  const eye = curve([
    [-35.8, 76, -4.8],
    [-29.8, 59, -4],
    [-23, 41, -3],
    [-10, 32, 0],
    [12, 26, 4],
    [30, 28, 14],
    [36, 27 + 6 * low, 16],
    [31, Math.max(11, level + 25), 9],
    [26, level + 25, 7],
    [24, level + 25, 17],
    [17, level + 17, 15],
  ]);
  const aim = curve([
    [-27, 51, -4],
    [-20, 32, -3],
    [0, 22, -3],
    [26, 16, -8],
    // Look down the face of the folds. Keep the opening above the
    // stream and its meeting with the pool within the same picture.
    [32, 12, -24],
    [6, 1, -27],
    [-3, -6.1 - 2.6 * low, -28],
    [4, level + 5, -21],
    [12, level + 1, -9],
    [12, level, -4],
    [4, level - 1, -3],
  ]);
  if (atFold) aim.lerp(atFold, smooth(0.32, 0.56, u) * (1 - smooth(0.61, 0.84, u)));
  return viewFrom(eye, aim);
}

// Look across the path of the arriving mouthful from the opposite wall.
export function intakeEye(u: number, fill: number) {
  const y = poolLevel(fill);
  const near = smooth(0.62, 1, u);
  const eye = v3(31 - 6 * near, 6 + near * (-8 + 6 * fill), -20 + near * 9);
  const aim = v3(-21, 39, -2).lerp(v3(14.5, y, 6), u);
  return viewFrom(eye, aim);
}
function viewFrom(eye: T.Vector3, aim: T.Vector3) {
  const back = eye.clone().sub(aim).normalize();
  const right = v3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const origin = eye.clone().addScaledVector(back, -passageEye.radius);
  const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(origin).invert();
  return { eye, aim, frame };
}

// Travel alongside a release without rotating with every small ridge.
// Aim at the film itself. Pull out toward the middle of the cavity, then
// lean forward over the meal as the stream crosses the liquid surface.
type Ride = { aim: T.Vector3; cycle: number; landed: boolean };
function filmEye({ aim, cycle, landed }: Ride, load: Load) {
  const spread = landed ? smooth(0.615, 0.84, cycle) : 0;
  const level = load.amountVisible ? poolLevel(load.fill) : -80;
  const slope = smooth(level + 19, level, aim.y);
  const inward = v3((20 - aim.x) * 0.78, 0, Math.max(16, -aim.z)).normalize();
  const lift = Math.min(6, Math.max(-4, (27 - aim.y) * 0.22));
  const eye = aim
    .clone()
    .addScaledVector(inward, 9.1 + 4.9 * smooth(0.06, 0.37, cycle) + 2 * slope - 7 * spread);
  eye.y += lift + 6 * slope + 5 * spread;
  const look = aim.clone();
  look.y += 0.45 * slope;
  return viewFrom(eye, look);
}

export function cavity(s: Section) {
  const lights = s.group.children.filter((o): o is T.Light => o instanceof T.Light);
  const original = lights.map((m) => m.intensity);
  const lamp = new T.PointLight(0xffe2c9, 30, 104, 1.57);
  const dark = s.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(186, 30, 22),
      new T.MeshBasicMaterial({ side: T.BackSide, color: 0x290b0b }),
    ),
  );
  // Selecting tissue can make even the backdrop transparent. It must
  // still draw behind the wall on each subsequent scrub.
  dark.renderOrder = -50;
  dark.raycast = () => {};
  lamp.visible = dark.visible = false;
  s.group.add(lamp);
  return (
    inside: boolean,
    progress: number,
    load: Load,
    arriving = false,
    ride?: Ride,
    atFold?: T.Vector3,
  ) => {
    const group = s.group;
    if (!inside && group.matrixAutoUpdate) return;
    lamp.visible = dark.visible = inside;
    const skylight = ride || arriving ? 0.33 : 0.081 + 0.249 * smooth(0.145, 0.28, progress);
    lights.forEach((l, i) => (l.intensity = original[i] * (inside ? skylight : 1)));
    if (!inside) {
      group.matrixAutoUpdate = true;
      group.updateMatrix();
      return;
    }
    const { eye, frame } = ride
      ? filmEye(ride, load)
      : arriving
        ? intakeEye(progress, load.fill)
        : stomachEye(progress, load.fill, atFold);
    group.matrixAutoUpdate = false;
    group.matrix.copy(frame);
    group.matrixWorldNeedsUpdate = true;
    dark.position.copy(eye);
    dark.material.opacity = 1;
    lamp.position.copy(eye);
    const overlook = !arriving && !ride ? smooth(0.35, 0.55, progress) * smooth(0.76, 0.62, progress) : 0;
    // Let the light reach the deeper pool without blowing out the near wall.
    lamp.position.lerp(v3(19, poolLevel(load.fill) + 31, 5), 0.62 * overlook);
    lamp.intensity = ride
      ? 53 + 29 * smooth(0.06, 0.37, ride.cycle)
      : arriving
        ? 397 - 218 * smooth(0.59, 1, progress) * smooth(0.6, 1, load.fill)
        : 56 +
          357 * smooth(0.16, 0.29, progress) -
          91 * smooth(0.4, 0.57, progress) -
          154 * smooth(0.69, 1, progress);
  };
}

// The same sheet feeds every view. Before clipping the near half of
// the liquid for the outer slice, use its complete surface to seat
// the floating ends of the mouthfuls.
export function floats(i: number) {
  return i === 3 || i >= 6;
}
export function mealSurface(top: Grid) {
  const step = top.columns + 1;
  const corner = v3();
  function sample(u: number, v: number, out: T.Vector3) {
    const x = u * top.columns,
      y = v * top.rows;
    const j = Math.min(top.columns - 1, Math.floor(x)),
      i = Math.min(top.rows - 1, Math.floor(y));
    const a = x - j,
      b = y - i,
      k = i * step + j;
    out.copy(corner.fromBufferAttribute(top.points, k)).multiplyScalar(1 - Math.max(a, b));
    out.addScaledVector(corner.fromBufferAttribute(top.points, k + (a > b ? 1 : step)), Math.abs(b - a));
    return out.addScaledVector(corner.fromBufferAttribute(top.points, k + step + 1), Math.min(a, b));
  }
  // Lookup by x,z after a flake parts from the cluster. Individual creases
  // can double back near the edge, so choose a local bracket rather than
  // extrapolating the plane of the centre through the whole piece.
  // The columns run left to right. The extension around the margin makes
  // the row spacing uneven. Look up the actual triangle in each cell.
  const data = top.points.array;
  let j = 0;
  function height(p: T.Vector3) {
    const stride = 3 * step;
    while (j > 0 && data[3 * j] > p.x) j--;
    while (j < top.columns - 1 && data[3 * j + 3] < p.x) j++;
    const x = data[3 * j];
    const u = Math.max(0, Math.min(1, (p.x - x) / Math.max(0.001, data[3 * j + 3] - x)));
    let lo = 0,
      hi = top.rows;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      const k = 3 * j + mid * stride;
      if (data[k + 2] * (1 - u) + data[k + 5] * u > p.z) lo = mid;
      else hi = mid;
    }
    const a = 3 * j + lo * stride,
      b = a + stride;
    const diagonal = data[a + 2] * (1 - u) + data[b + 5] * u;
    const front = p.z >= diagonal;
    const s = front ? a + 3 : a;
    const shift = (diagonal - p.z) / Math.max(0.001, data[s + 2] - data[s + stride + 2]);
    const v = Math.max(0, Math.min(1, u + shift));
    return (
      data[a + 1] * (1 - Math.max(u, v)) +
      data[b + 4] * Math.min(u, v) +
      data[front ? a + 4 : b + 1] * Math.abs(u - v)
    );
  }
  // Keep the stratification illustrative. The lower end is submerged
  // toward the outlet, while the groups nearer the inlet turn at the top.
  function seat(b: import("./bolus").Mouthful, i: number, out: T.Vector3) {
    const u = T.MathUtils.clamp(0.16 + 0.009 * (b.z - 47) + 0.036 * sin(i + b.spin), 0.12, 0.86);
    const v = i === 6 ? 0.413 + 0.018 * sin(b.spin) : 0.504 + 0.31 * b.u + 0.035 * cos(b.spin - i);
    sample(u, v, out);
    const r = 0.81 - 0.077 * Math.abs(b.u);
    out.y += b.scale * (-0.056 + 0.098 * sin(b.spin + 0.73 * i) - 0.095 * b.spread);
    return r;
  }
  // Darken the creases at contact, including the spreading fragments.
  // Sample the footprint of each piece while the sheet is still whole.
  function touch(p: T.Vector3, r: number) {
    if (r < 0.08) return;
    const rr = r * r;
    const limit = rr * 5;
    for (let j = 0; j <= top.columns; j++) {
      const dx = top.points.getX(j) - p.x;
      if (dx * dx > limit) continue;
      const a = top.points.getZ(j),
        b = top.points.getZ(j + step * top.rows);
      const rows = top.rows / Math.max(0.001, a - b);
      const end = Math.min(top.rows, Math.ceil((a - p.z + 2.3 * r) * rows));
      for (let i = Math.max(0, Math.floor((a - p.z - 2.3 * r) * rows)); i <= end; i++) {
        const k = i * step + j;
        const dy = top.points.getY(k) - p.y,
          dz = top.points.getZ(k) - p.z;
        const d = (dx * dx + dy * dy + dz * dz) / rr;
        if (d > 5) continue;
        const shade = Math.min(top.color.getX(k), 0.29 + 0.71 * smooth(0.05, 4.6, d));
        top.color.setXYZ(k, shade, shade, shade);
      }
    }
  }
  return { sample, seat, height, floats, touch };
}

// The outside cut follows a smoothed contour. Seen from the inlet,
// individual folds recede behind that contour and can expose the edge
// of the liquid. Continue the rim under the ridges on the closed wall.
export function underFolds(top: Grid) {
  for (let i = 0, k = 0; i <= top.rows; i++) {
    const v = i / top.rows;
    for (let j = 0; j <= top.columns; j++, k++) {
      const u = j / top.columns;
      const near = smooth(0.132, 0, u),
        far = smooth(0.887, 1, u);
      const side = near + far,
        t = 2 * v - 1;
      const rim = smooth(0.795, 1, Math.abs(t));
      if (side === 0 && rim === 0) continue;
      top.points.setX(k, top.points.getX(k) - 33 * near + 13 * far);
      top.points.setZ(k, top.points.getZ(k) - (15 * rim + 21 * side) * t);
      const shade = top.color.getX(k) * (1 - 0.52 * Math.max(side, rim));
      top.color.setXYZ(k, shade, shade, shade);
    }
  }
}

// A few illustrative pieces at the liquid surface, including streaks of
// gas and oil. Sample the animated surface so they cannot float in air.
export function onPool(s: Section, top: Grid) {
  const clumps = s.add(
    "meal",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xfdd387, "morsel", 0.37, 2.4, 0.07), 168),
  );
  const oil = s.add(
    "meal",
    new T.InstancedMesh(new T.SphereGeometry(1, 12, 7), tissue(0xffeab6, "fluid", 0.19), 204),
  );
  // Extend the cap just below the contact line, allowing for the
  // curvature of the sheet between neighbouring sample points.
  const caps = s.add(
    "meal",
    new T.InstancedMesh(new T.SphereGeometry(1, 24, 11, 0, 2 * pi, 0, pi * 0.56), airFilm(), 460),
  );
  caps.userData.airCaps = true;
  caps.renderOrder = 1;
  clumps.visible = oil.visible = caps.visible = false;
  const tmp = new T.Object3D(),
    up = v3(0, 1, 0),
    across = v3(),
    normal = v3(),
    scratch = v3(),
    color = new T.Color();
  const { sample } = mealSurface(top);
  function show(m: T.InstancedMesh, n: number) {
    m.visible = n > 0;
    m.count = n;
    if (n) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.boundingSphere = null;
    }
  }
  return (load: Load, active: boolean, t: number) => {
    let grains = 0,
      drops = 0,
      bubbles = 0;
    if (active && load.amountVisible) {
      const q = t * 2 * pi;
      const n = Math.round((load.water ? 44 : 147) * load.fill * smooth(0.058, 0.14, load.fill));
      for (let i = 0; i < n; i++) {
        const seed = noise(39 * i + 0.53);
        const r = Math.sqrt(noise(12 * i + 41));
        const start = noise(8 * i + 91) * 2 * pi;
        const angle = start + 0.28 * sin(q + start * 2) + 0.084 * cos(2 * q + start);
        const u = 0.5 + 0.35 * r * sin(angle) + 0.018 * sin(5 * angle + seed);
        const v = 0.5 + 0.361 * r * cos(angle) + 0.022 * cos(4 * angle + q);
        const chip = !load.water && seed < 0.39;
        const fat = load.fat > 0 && seed > 0.82;
        const size =
          (0.25 + 0.86 * noise(i + 13)) *
          smooth(0, 0.31, load.fill) *
          (chip ? 1.22 - 0.73 * load.broken : fat ? 1.06 : 0.69);
        if (!chip && !fat) {
          // Small groups drift with the larger parent. Fit the normal
          // again at each contact instead of tilting the whole group.
          const count = 1 + (seed > 0.55 ? 2 : 0);
          for (let j = 0; j < count; j++) {
            const a = angle + (j === 1 ? -0.36 : 0.39);
            const span = j === 0 ? 0 : size * (j === 1 ? 1.36 : 1.26);
            const x = u + (span * cos(a)) / 61,
              z = v + (span * sin(a)) / 51;
            sample(x, z, tmp.position);
            across.copy(sample(x + 0.001, z, scratch)).sub(tmp.position);
            normal.copy(sample(x, z + 0.001, scratch)).sub(tmp.position);
            normal.crossVectors(across, normal).normalize();
            if (normal.y < 0) normal.negate();
            const radius = size * (j === 0 ? 1 : j === 1 ? 0.34 : 0.25);
            tmp.quaternion.setFromUnitVectors(up, normal);
            tmp.scale.set(radius, radius * (0.56 + 0.29 * seed), radius);
            tmp.updateMatrix();
            caps.setMatrixAt(bubbles++, tmp.matrix);
          }
          continue;
        }
        sample(u, v, tmp.position);
        tmp.position.y -= size * 0.065;
        tmp.rotation.set(chip ? 0.32 * cos(angle * 2) : 0, angle + i, chip ? 0.27 * sin(angle) : 0);
        tmp.scale.set(size * (chip ? 1.43 : 1.34), size * (chip ? 0.51 : 0.125), size);
        tmp.updateMatrix();
        const mesh = chip ? clumps : oil;
        const index = chip ? grains++ : drops++;
        mesh.setMatrixAt(index, tmp.matrix);
        color.setHex(chip ? (load.protein && seed < 0.097 ? 0xdd8267 : 0xe6b778) : 0xe79f37);
        mesh.setColorAt(index, color);
      }
    }
    show(clumps, grains);
    show(oil, drops);
    show(caps, bubbles);
  };
}

// Couple the broad surge and the smaller returning ripples to one
// contraction. Heights vary in physical space across the pool and fade
// to the same waterline at either edge. This is an illustrative surface.
export function surfaceSurge(x: number, z: number, v: number, fill: number, phase: number) {
  const t = 2 * pi * phase;
  const surge = sin(0.124 * x + 0.073 * z + t + 0.48 * cos(z * 0.12 - t));
  const curl = sin(0.109 * x - 0.29 * z - 2 * t + 0.63 * surge);
  const ripple = cos(0.47 * x + 0.28 * z + 3 * t + 0.49 * curl);
  return sin(pi * v) * (0.39 + 0.61 * fill) * (0.27 + 0.69 * surge + 0.28 * curl + 0.123 * ripple);
}
