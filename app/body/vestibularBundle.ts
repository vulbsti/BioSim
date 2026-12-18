import * as T from "three";
import { cos, sin, v3, noise, pi, sheet, tissue } from "./tissue";
import { type Section, scatter, spot, smallBall } from "./cells";

function rod() {
  const outline = [
    [0, 0],
    [0.34, 0.008],
    [0.47, 0.036],
    [0.89, 0.09],
    [1, 0.32],
    [0.97, 0.85],
    [0.89, 0.968],
    [0.72, 0.987],
    [0.41, 0.996],
    [0, 1],
  ];
  return new T.LatheGeometry(
    outline.map(([x, y]) => new T.Vector2(x, y)),
    12,
  );
}

// One crista, viewed with the utricle on the right. All the tall
// kinocilia are on the same side. Tilt shafts about the narrow base,
// preserving their lengths and the insertion of each connecting link.
export function vestibularBundle(d: Section) {
  const shaft = rod();
  const stairs = scatter(d, "bundle", shaft, tissue(0xf0aa59, "vessel", 0.34, 7, 0.021), 96);
  const filament = scatter(d, "bundle", new T.CylinderGeometry(1, 1, 1, 7), spot(0xf9cb8b, 0.2), 96);
  const tall = scatter(d, "tall", shaft, tissue(0x3ad4c7, "fluid", 0.26, 5, 0.007), 1);
  const cap = scatter(d, "tall", smallBall(), spot(0x59d6c4), 1);
  const ring = scatter(d, "gate", smallBall(), tissue(0x8a4032, "fluid", 0.25, 8, 0.01), 96);
  const aperture = spot(0x80ffe5);
  const open = scatter(d, "gate", smallBall(), aperture, 96);
  const back = scatter(d, "ridge", shaft, tissue(0xbb795d, "vessel", 0.4, 4, 0.025), 256);
  const backTall = scatter(d, "ridge", shaft, tissue(0x3b9b91, "vessel", 0.35, 5, 0.02), 4);
  const matrix = sheet(45, 88),
    m = tissue(0xf0b95e, "fluid", 0.25, 0.9, 0.018);
  m.transparent = true;
  m.depthWrite = false;
  m.opacity = 0.125;
  const gel = d.add("cupula", new T.Mesh(matrix.g, m));
  gel.renderOrder = 5;
  const veil = matrix.color;
  const A = new T.Color(0xf8e59d),
    B = new T.Color(0xe99543);
  const shade = A.clone();
  m.vertexColors = true;
  for (let i = 0, k = 0; i <= matrix.rows; i++)
    for (let j = 0; j <= matrix.columns; j++, k++) {
      shade.copy(A).lerp(B, noise(j * 4.1) * 0.82);
      veil.setXYZ(k, shade.r, shade.g, shade.b);
    }
  const end = v3(),
    anchor = v3();
  function update(drive: number, activity: number) {
    const angle = 0.462 * drive,
      c = cos(angle),
      s = sin(angle);
    for (let row = -3; row <= 3; row++) {
      const z = row * 0.28,
        start = Math.abs(row) === 3 ? 2 : Math.abs(row) === 2 ? 1 : 0,
        last = 7 - Math.floor(0.51 * Math.abs(row));
      for (let j = start; j <= last; j++) {
        const x = (j - 3.85) * 0.315,
          h = 1.42 + 0.412 * j - 0.042 * row ** 2;
        stairs.put(x, 0.045, z, 0.123, h, 0.123, -angle);
        if (j === last) continue;
        end.set(x + s * h, 0.045 + c * h, z);
        anchor.set(x + 0.315 + s * (h + 0.26), 0.045 + c * (h + 0.26), z);
        const len = end.distanceTo(anchor);
        filament.put(
          (anchor.x + end.x) / 2,
          (anchor.y + end.y) / 2,
          z,
          0.014,
          len,
          0.014,
          -Math.atan2(anchor.x - end.x, anchor.y - end.y),
        );
        ring.put(end.x, end.y, z, 0.091, 0.069, 0.097, -angle);
        const size = 0.019 + activity * 0.052;
        open.put(end.x + 0.023, end.y + 0.036, z + 0.061, size, size * 0.88, size, -angle);
      }
    }
    stairs.end();
    ring.end();
    open.end();
    filament.end();
    aperture.emissiveIntensity = 0.24 + activity * 0.87;
    const h = 5.41;
    tall.put(1.405, 0, 0, 0.135, h, 0.135, -angle);
    cap.put(1.405 + h * s, h * c, 0, 0.147, 0.189, 0.145, -angle);
    tall.end();
    cap.end();
    for (let side of [-1, 1])
      for (let row = 0; row < 2; row++) {
        const px = side * (row ? 2.91 : 5.64),
          py = row ? -0.03 : -0.43,
          z = row ? -5.43 : -0.91;
        for (let i = -2; i <= 2; i++)
          for (let j = 0; j < 7; j++) {
            const h = 1.4 + 0.425 * j - 0.085 * i * i;
            back.put(px + (j - 3.4) * 0.32, py, z + i * 0.31, 0.115, h, 0.115, -angle);
          }
        backTall.put(px + 1.27, py, z, 0.127, 5.31, 0.127, -angle);
      }
    back.end();
    backTall.end();
    for (let i = 0, k = 0; i <= matrix.rows; i++) {
      const v = i / matrix.rows,
        h = 0.26 + 6.46 * v;
      for (let j = 0; j <= matrix.columns; j++, k++) {
        const theta = (2 * pi * j) / matrix.columns;
        const z = -3.56 + 5.5 * sin(theta);
        const x = (10.15 - 0.48 * v * v) * cos(theta) + s * h + 0.11 * sin(z + v * 6);
        const y =
          h * c -
          0.012 * x * x +
          0.17 * cos(z * 0.65) +
          0.17 * cos(2 * theta + v * 6) * v +
          0.155 * sin(3 * theta + 3 * v) +
          0.09 * sin(7 * theta + v * 5);
        matrix.points.setXYZ(k, x, y, z);
      }
    }
    matrix.finish();
  }
  return update;
}
