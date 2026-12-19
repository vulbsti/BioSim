import * as T from "three";
import { v3, pi, sin, cos, sheet, tissue, bump, noise } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";

// The vessel, red cells and both faces of each carrier share a centreline.
// Coordinates are in scene units. Wall thickness and molecules are enlarged.
export function axisY(x: number) {
  return 2.8 + 0.155 * x + 1.95 * sin(0.077 * x - 0.45);
}
export function axisZ(x: number) {
  return 2.13 * sin(0.06 * x + 0.82);
}
export function lumen(x: number) {
  return 10.46 + 0.39 * cos(0.119 * x) - 0.92 * bump((x - 11) / 12);
}
export function atWall(x: number, a: number, h = 0) {
  const r = lumen(x) + h;
  return v3(x, axisY(x) + r * cos(a), axisZ(x) + r * sin(a));
}
const outer = (x: number, a: number) => {
  const l = cos(a);
  const cellNucleus = (x0: number, sign: number) => bump((x - x0) / 6) * bump((l - sign) / 0.22);
  return (
    2.34 +
    0.16 * sin(a * 11.7 + 0.32 * x) +
    0.092 * sin(2.3 * x - 0.9 * a) +
    1.2 * (cellNucleus(-22, -1) + cellNucleus(32, 1))
  );
};
function sleeve(s: Section, side: "blood" | "tissue" | "base" | "cut", end = 0) {
  const cut = side === "cut",
    surface = sheet(184, cut ? 9 : 74);
  const m = tissue(
    side === "blood" ? 0xae434b : cut ? 0xffb996 : side === "base" ? 0xd38772 : 0xc46264,
    cut ? "edge" : "mucosa",
    0.26,
    1.36,
    0.048,
  );
  s.add(side === "base" ? "basement" : "lining", new T.Mesh(surface.g, m));
  return (angle: number) => {
    const { rows, columns } = surface;
    for (let i = 0; i <= rows; i++) {
      const x = 156 * (i / rows - 0.5),
        y = axisY(x),
        z = axisZ(x),
        R = lumen(x);
      for (let j = 0; j <= columns; j++) {
        // The section passes behind the two carriers in the lower wall.
        const back = angle + (0.19 * bump((x - 1.15) / 3.63) * (angle - pi / 2)) / 1.535;
        const a = cut ? (end ? back : 3 * pi - angle) : back + (j / columns) * (3 * pi - angle - back);
        const shell = outer(x, a);
        const d =
          side === "base" ? shell + 0.22 : cut ? (j / columns) * (shell + 0.2) : side === "blood" ? 0 : shell;
        const ring = sin(0.176 * x + 0.51 * sin(2.3 * a + 0.25 * x) + 2.1 * a);
        const r = R + d + 0.103 * ring + 0.062 * cos(0.55 * x - 3 * a);
        const k = i * (columns + 1) + j;
        surface.points.setXYZ(k, x, y + r * cos(a), z + r * sin(a));
        const border = bump(13 * sin(0.117 * x - 0.47 * sin(a * 2 + 0.2 * x) + 0.11 * a));
        const shadow =
          0.885 +
          0.074 * ring +
          0.056 * noise(k + 21) -
          0.22 * border -
          (cut ? 0.31 * bump((d - 1.15) / 0.23) : 0);
        surface.color.setXYZ(k, shadow, shadow * (0.92 + 0.08 * cos(x * 0.37)), shadow);
      }
    }
    surface.finish();
  };
}
// Paired tight junctions run along a meeting edge of the endothelial
// cells. Carriers are on the faces of the wall, away from this seam.
export function cerebralWall(s: Section) {
  const pieces = [sleeve(s, "blood"), sleeve(s, "tissue"), sleeve(s, "base")];
  const lips = [sleeve(s, "cut", -1), sleeve(s, "cut")];
  const links = scatter(s, "junction", smallBall(), tissue(0xf5a894, "vessel", 0.18, 1, 0.02), 340);
  for (let j = 0; j < 2; j++) {
    const points = [];
    for (let i = 0; i < 160; i++) {
      const x = -78 + (156 * i) / 159;
      const a = 1.49 * pi + 0.125 * sin(0.128 * x) + 0.058 * cos(0.44 * x) + 0.065 * (j - 0.5);
      const p = atWall(x, a, -0.27);
      links.put(p.x, p.y, p.z, 0.42 + 0.13 * noise(x), 0.36, 0.41, 0, 0, 0.25 * sin(x));
      points.push(p);
    }
    s.add(
      "junction",
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 210, 0.21, 8),
        tissue(0x7c2944, "vessel", 0.23),
      ),
    );
  }
  links.end();
  const nuclei = scatter(s, "lining", new T.SphereGeometry(1, 22, 14), tissue(0x7e405b, "vessel", 0.24), 5);
  for (const [x, sign] of [
    [-22, -1],
    [32, 1],
    [62, -1],
    [-55, 1],
    [-5, 1],
  ]) {
    const p = atWall(x, sign > 0 ? 0 : pi, 1.13);
    nuclei.put(x, p.y, p.z, 4.8, 1.13, 1.45, 0.155 + 0.12 * cos(0.077 * x));
  }
  nuclei.end();
  let old = -1;
  return (open: number) => {
    if (open === old) return;
    const angle = 0.5 * pi + 1.535 * open;
    for (const redraw of pieces) redraw(angle);
    for (const redraw of lips) redraw(angle);
    old = open;
  };
}
