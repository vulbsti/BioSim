import * as T from "three";
import { passageEye } from "./insideBend";
import { capillaryRadius } from "./capillaryCell";
import { axis } from "./myofibrils";
import { cos, sin, pi, smooth, sheet, tissue, v3 } from "./tissue";
import type { Section } from "./cells";

export function muscleStream(x: number) {
  return v3(x, axis(x) + 2.266 + 0.048 * sin(x * 2.4), 0.57 + 0.162 * cos(x * 1.13));
}

// Flattened, overlapping fields along one continuous wall. Keep the
// elongated nuclei in this sheet and let a few reach the section face.
// Positions and the thickness of the rim are enlarged illustrations.
const nuclei = [
  [-4.9, 1.45],
  [-4.1, -0.18],
  [-4.27, 2.89],
  [-3.1, 1.28],
  [-2.22, 3.32],
  [-1.91, 0.51],
  [-1.35, 2.02],
  [-0.45, -0.17],
  [0.11, 2.95],
  [0.62, 1.19],
  [1.63, 3.32],
  [2.11, 0.04],
  [2.76, 1.8],
  [3.65, 3.21],
  [4.26, 0.79],
  [4.95, 2.34],
  [5.3, -0.12],
];
export function muscleVessel(scene: Section) {
  const pigment = tissue(0xd87064, "vessel", 0.345, 4.6, 0.016);
  pigment.vertexColors = true;
  const cut = tissue(0xf5aa85, "vessel", 0.42, 5, 0.022);
  cut.vertexColors = true;
  const lip = -0.145,
    far = pi - lip;
  // Preserve all 216 intervals of the original sample. The outer rows
  // continue the capillary while the observer rides near an end.
  const central = 216,
    extra = 88;
  function patch(side: "inside" | "outside" | "upper" | "lower" | "whole") {
    const edge = side === "upper" || side === "lower",
      outer = side === "outside";
    const closed = side === "whole";
    const surface = closed ? sheet(368, 110) : sheet(central + 2 * extra, edge ? 7 : outer ? 17 : 38);
    const { points, color, rows, columns } = surface;
    for (let i = 0, k = 0; i <= rows; i++) {
      const x = closed ? 14.4 * (i / rows - 0.5) : 10.96 * ((i - extra) / central - 0.5);
      const mid = muscleStream(x);
      for (let j = 0; j <= columns; j++, k++) {
        const u = j / columns;
        const theta = closed
          ? 2 * pi * u
          : side === "upper"
            ? lip
            : side === "lower"
              ? far
              : lip + (far - lip) * u;
        const w = edge ? u : outer ? 1 : 0;
        const a = x + 0.085 * cos(4 * theta + 3 * x) + 0.042 * sin(9 * x + 3 * theta);
        const b = theta + 0.13 * sin(4 * x + theta) + 0.062 * sin(8 * x - theta);
        let d1 = 100,
          d2 = 100;
        for (const [nx, na] of nuclei) {
          const dist = (a - nx) ** 2 + 0.72 * (1 - cos(b - na));
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
          } else if (dist < d2) d2 = dist;
        }
        const cell = Math.exp(-d1 * 11);
        const seam = 1 - smooth(0, 0.088, d2 - d1);
        const ripple =
          0.0035 * sin(7 * b + 13 * a) +
          0.002 * cos(11 * theta - 32 * x) +
          (closed ? 0.0022 * sin(31 * theta + 3 * sin(18 * a) + 24 * x) * cos(39 * x + theta) : 0);
        const inner = capillaryRadius(x) + ripple - 0.011 * cell + (closed ? 0.01 : 0.005) * seam;
        const r = inner + w * (0.041 + 0.066 * cell + 0.004 * cos(8 * a));
        points.setXYZ(k, x, mid.y + r * cos(theta), mid.z - r * sin(theta));
        const nucleus = cell * (edge ? 1.15 * sin(w * pi) : 0.82);
        const lamina = edge ? smooth(0.75, 0.95, w) : 0;
        const base = (1 - (closed ? 0.44 : 0.22) * seam) * (0.93 + 0.115 * cos(3 * a + 4 * b) + 20 * ripple);
        color.setXYZ(
          k,
          base * (1 - 0.72 * nucleus) + 0.17 * lamina,
          base * (1 - 0.65 * nucleus) + 0.04 * lamina,
          base * (0.96 + 0.45 * nucleus) - 0.17 * lamina,
        );
      }
    }
    surface.finish();
    const paint = closed ? tissue(0xa8423b, "vessel", 0.362, 63, 0.005) : edge ? cut : pigment;
    paint.vertexColors = true;
    return scene.add("vessel", new T.Mesh(surface.g, paint));
  }
  const opened = [patch("inside"), patch("outside"), patch("upper"), patch("lower")];
  let sleeve: ReturnType<typeof patch> | undefined;
  return (on: boolean, target: string, following = false) => {
    for (const face of opened) {
      const g = face.geometry,
        count = g.index!.count;
      const trim = following ? 0 : extra * (count / (central + 2 * extra));
      g.setDrawRange(trim, count - 2 * trim);
      face.visible = !on;
    }
    if (!on && !sleeve) return;
    sleeve ??= patch("whole");
    sleeve.visible = on;
    if (on) {
      // The wall surrounds the observer even in isolation. Shade it
      // without exposing the outside of the neighbouring fibre.
      const m = sleeve.material;
      if (m.transparent) {
        m.transparent = false;
        m.depthWrite = true;
        m.opacity = 1;
        m.needsUpdate = true;
      }
      m.color.setHex(target === "vessel" ? 0xdc7868 : 0xb35953);
    }
  };
}

// A cutaway has a missing wall. On an explicit ride, restore the whole
// lining and place the eye in the plasma gap behind this very cell.
// Transform the local frame after the fibre's existing shortening.
export function rideInMuscle(group: T.Group, path: T.CatmullRomCurve3) {
  const lamps = group.children.filter((c) => c instanceof T.Light);
  const brightness = lamps.map((l) => l.intensity);
  const key = new T.PointLight(0xffe9cf, 0.28, 1.82, 1.2);
  key.visible = false;
  group.add(key);
  const eye = v3(),
    back = v3(),
    up = v3(),
    right = v3(),
    pivot = v3(),
    ahead = v3();
  return (t: number | undefined) => {
    if (t === undefined) {
      if (!key.visible) return;
      key.visible = false;
      lamps.forEach((l, i) => (l.intensity = brightness[i]));
      group.matrixAutoUpdate = true;
      group.updateMatrix();
      return;
    }
    if (!key.visible) {
      key.visible = true;
      group.matrixAutoUpdate = false;
      lamps.forEach((l, i) => (l.intensity = brightness[i] * (l instanceof T.HemisphereLight ? 0.47 : 0.16)));
    }
    path.getPointAt(t, ahead);
    const x = ahead.x - 0.535;
    eye.copy(muscleStream(x));
    eye.z += 0.245;
    eye.y -= 0.089;
    key.position.copy(eye);
    key.position.y += 0.14;
    key.position.z -= 0.155;
    eye.multiply(group.scale);
    ahead.y -= 0.035;
    ahead.z += 0.074;
    ahead.multiply(group.scale);
    back.subVectors(eye, ahead).normalize();
    right.set(0, 1, 0).cross(back).normalize();
    up.crossVectors(back, right);
    pivot.copy(eye).addScaledVector(back, -passageEye.radius);
    group.matrix.makeBasis(right, up, back).setPosition(pivot).invert().scale(group.scale);
    group.matrixWorldNeedsUpdate = true;
  };
}
