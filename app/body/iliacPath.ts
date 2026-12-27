import * as T from "three";
import { passageEye } from "./insideBend";
import { v3, smooth } from "./tissue";

// Fitted in millimetres to BodyParts3D 4.0, via vessel-graph.json.
// Local origin on the parent at the two recorded iliac contacts.
// Artery (4,1027,21.9), FJ1932 to FJ3464 and FJ3565.
// Vein (-10.5,1028.5,15.4), FJ3659 to FJ3465 and FJ3566.
// Round off the three separately capped ends and extrapolate just
// beyond the visible common branches. Smaller tributaries are omitted.
const artery = {
  stem: [
    [2.9, 49, 3.48],
    [2.5, 36, 2.88],
    [2.43, 26, 2.53],
    [2, 18, 2.6],
    [1.33, 10, 1.61],
    [0.56, 4, 0.61],
    [0, 0, 0],
  ],
  left: [
    [0, 0, 0],
    [8, -4, -3.6],
    [9.8, -8, -5.67],
    [11.66, -12, -7.95],
    [17.38, -24, -14.6],
    [23.8, -36, -22.5],
    [30, -48, -30],
  ],
  right: [
    [0, 0, 0],
    [-7.8, -4, 1.32],
    [-11, -8, 0.32],
    [-13.9, -12, -0.6],
    [-24, -24, -4.47],
    [-33.7, -36, -10.2],
    [-43, -48, -16],
  ],
  radius: [7.2, 6.61, 5.46, 4.73],
};
const vein = {
  stem: [
    [-0.22, 49, 4.81],
    [0, 36, 5.19],
    [0.73, 26, 4.45],
    [0.99, 18, 3.76],
    [0.5, 10, 2.08],
    [0.22, 4, 0.8],
    [0, 0, 0],
  ],
  left: [
    [0, 0, 0],
    [5.57, -4, -3.45],
    [7.36, -8, -5.93],
    [9.41, -12, -8.25],
    [16, -24, -15.7],
    [23.55, -36, -23.5],
    [31, -48, -31],
  ],
  right: [
    [0, 0, 0],
    [-2.85, -4, -1.63],
    [-4.27, -8, -3.11],
    [-5.49, -12, -4.13],
    [-10.3, -24, -9.36],
    [-14.73, -36, -13.88],
    [-19, -48, -19],
  ],
  radius: [7.77, 6.95, 6.44, 6.09],
};
export type Limb = "left" | "right";
export type Segment = "stem" | Limb;
const curve = (a: number[][]) => new T.CatmullRomCurve3(a.map(([x, y, z]) => v3(x, y, z)));
const lerp = T.MathUtils.lerp;
export function iliacPaths(returning: boolean) {
  const site = returning ? vein : artery;
  const radius = (key: Segment, y: number) =>
    key === "stem"
      ? lerp(site.radius[1], site.radius[0], smooth(6, 34, y))
      : site.radius[key === "left" ? 2 : 3];
  const walls = (["stem", "left", "right"] as const).map((key) => {
    const path = curve(site[key]);
    return path.getSpacedPoints(24).map((c) => ({ c, r: radius(key, c.y) }));
  });
  function lumen(p: T.Vector3) {
    const dist = walls.map((track) => {
      let min = Infinity;
      for (let i = 1; i < track.length; i++) {
        const a = track[i - 1],
          b = track[i];
        const x = b.c.x - a.c.x,
          y = b.c.y - a.c.y,
          z = b.c.z - a.c.z;
        const u = p.x - a.c.x,
          v = p.y - a.c.y,
          w = p.z - a.c.z;
        const t = Math.max(0, Math.min(1, (x * u + y * v + z * w) / (x * x + y * y + z * z)));
        const d = (u - x * t) ** 2 + (v - y * t) ** 2 + (w - z * t) ** 2;
        min = Math.min(min, Math.sqrt(d) - lerp(a.r, b.r, t));
      }
      return min;
    });
    return -Math.min(...dist);
  }
  // A stream toward each limb occupies its own side before the junction.
  // Smooth the short turn at the ridge so that neither a cell nor the eye
  // can clip a corner where the independently segmented walls meet.
  function route(side: Limb) {
    const sign = side === "left" ? 1 : -1;
    const common = site.stem.slice(0, -1).map(([x, y, z]) => [x + sign * 1.74, y, z - sign * 0.4]);
    const path = curve([...common, [sign * (returning ? 2.4 : 3), 0.1, -0.54], ...site[side].slice(1)]);
    const length = path.getLength();
    let lower = 0,
      upper = 1;
    for (let n = 0; n < 14; n++) {
      const mid = (lower + upper) / 2;
      if (path.getPointAt(mid).y > 0) lower = mid;
      else upper = mid;
    }
    const fork = (lower + upper) * 0.5;
    const base = () => ({ center: v3(), dir: v3(), across: v3(), up: v3(), width: 0 });
    function section(s: number, target = base()) {
      const { center, dir, across, up } = target;
      path.getPointAt(s, center);
      path.getTangentAt(s, dir);
      across.set(-dir.y, dir.x, 0).normalize();
      up.crossVectors(across, dir).normalize();
      target.width =
        lerp(radius(side, center.y) * 0.54, radius("stem", center.y) * 0.34, smooth(-14, 5, center.y)) *
        (0.7 + 0.3 * smooth(0, 10, Math.abs(center.y)));
      return target;
    }
    function seat(u: number) {
      const x = returning ? 1 - u : u;
      const distance = x < 0.7 ? lerp(-29, 0, x / 0.7) : lerp(0, 24, (x - 0.7) / 0.3);
      const s = fork + distance / length;
      const eye = path.getPointAt(s);
      eye.x -= sign * 1.74 * smooth(5, 14, eye.y);
      eye.z += sign * 0.4 * smooth(5, 14, eye.y);
      // Look at both openings before committing to one branch.
      const ahead = path.getPointAt(s + 7 / length);
      const both = smooth(5, 14, eye.y);
      const split = site.left[2].map((v, i) => (v + site.right[2][i]) * 0.5);
      const junction = new T.Vector3().fromArray(split);
      const aim = ahead.clone().sub(eye).normalize().lerp(junction.sub(eye).normalize(), both).normalize();
      // With anterior up, turn to face down the aorta. The patient's
      // left side appears on the left when looking toward the feet.
      const right = v3()
        .crossVectors(aim, v3(0, 0, 1))
        .normalize();
      const up = v3().crossVectors(right, aim);
      const frame = new T.Matrix4().makeBasis(right, up, aim.clone().negate());
      frame.setPosition(eye.clone().addScaledVector(aim, passageEye.radius)).invert();
      return { frame, eye, aim };
    }
    return { length, section, seat };
  }
  return { walls, lumen, left: route("left"), right: route("right") };
}
