import * as T from "three";
import { tissue, sin, cos, noise, pi, v3, smooth, sheet } from "./tissue";
import { scatter, disc, type Section } from "./cells";
import { protein } from "./muscleProteins";
import { front, source, windowY, packetPoint, betaEvent } from "./betaPacket";

function capillaryLining() {
  // Front row of windows cut in half, the remaining rows uncut.
  const border = new T.Shape();
  border.moveTo(-16, 0);
  const pitch = 3.39;
  for (let k = -3; k <= 5; k++) {
    const x = source + k * pitch,
      r = k === 0 ? 1.13 : 0.72 + 0.21 * noise(154 + k);
    border.lineTo(x - r, 0);
    border.absarc(x, 0, r, pi, 0, true);
  }
  border.lineTo(16, 0);
  border.lineTo(16, 8);
  border.lineTo(-16, 8);
  border.closePath();
  for (let j = 0; j < 2; j++)
    for (let i = -4; i <= 4; i++) {
      const h = new T.Path(),
        seed = j * 46 + i;
      h.absarc(
        i * pitch - j + 0.36 * sin(seed),
        3.14 + j * 2.74 + 0.13 * sin(5 * seed),
        0.56 + 0.45 * noise(seed),
        0,
        2 * pi,
      );
      border.holes.push(h);
    }
  const g = new T.ExtrudeGeometry(border, {
    depth: 0.54,
    bevelSize: 0.107,
    bevelThickness: 0.126,
    bevelSegments: 4,
    curveSegments: 12,
  });
  g.rotateX(-pi / 2).translate(0, windowY - 0.27, front);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, pos.getY(i) + 0.154 * sin(0.76 * (x - source)) + 0.094 * cos(1.34 * z + 1.11 * x));
  }
  g.computeVertexNormals();
  return g;
}
// A window in a fenestrated capillary. Both examples share the
// tissue-fluid crossing and use their own enlarged hormone geometry.
export function isletCapillary(s: Section, vasopressin?: T.BufferGeometry) {
  s.add("wall", new T.Mesh(capillaryLining(), tissue(0xc95c4d, "vessel", 0.38, 4, 0.067)));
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
  // Sparse fibres behind the cut indicate the space between the
  // endocrine cell and endothelium. This is a scale break.
  const strand = tissue(0xbd8975, "vessel", 0.54, 3, 0.04);
  for (let j = 0; j < 36; j++) {
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 22 }, (_, k) => {
        const x = -16 + (32 * k) / 21;
        return v3(
          x,
          windowY + 1.36 + 1.17 * noise(j) + 0.54 * sin(k * 0.96 + j),
          -1.44 - 4 * noise(67 * j) + 0.86 * sin(k * 0.71 + j),
        );
      }),
    );
    s.add("wall", new T.Mesh(new T.TubeGeometry(path, 65, 0.026 + 0.049 * noise(59 + j), 6, false), strand));
  }
  const glass = tissue(0xc98d87, "fluid", 0.51, 6, 0.081);
  glass.transparent = true;
  glass.opacity = 0.245;
  glass.depthWrite = false;
  const diaphragm = s.add("wall", new T.Mesh(new T.CircleGeometry(1.09, 28, 0, pi), glass));
  diaphragm.rotation.x = -pi / 2;
  diaphragm.position.set(source, windowY, front);
  // Keep the layer behind the fibres and the curved back of the
  // vessel continuous when seen obliquely through the cut.
  const matrix = s.add(
    "wall",
    new T.Mesh(new T.BoxGeometry(32, 4.45, 0.37), tissue(0x633030, "vessel", 0.44, 3, 0.084)),
  );
  matrix.position.set(0, -1.52, -6.66);
  const lining = sheet(50, 121);
  for (let i = 0; i <= lining.rows; i++)
    for (let j = 0; j <= lining.columns; j++) {
      const a = (pi * i) / lining.rows,
        x = -16 + (32 * j) / lining.columns;
      const k = i * (lining.columns + 1) + j;
      const r = 3.5 + 0.26 * sin(0.68 * x) * sin(a) + 0.05 * cos(x * 3.29 + 7 * a);
      lining.points.setXYZ(k, x, -7.38 + r * cos(a), front - 7.63 * sin(a));
      const shade = 0.31 + 0.5 * cos(a) ** 2 + 0.095 * sin(0.91 * x + 5 * a);
      lining.color.setXYZ(k, shade, shade * 0.86, shade * 0.9);
    }
  lining.finish();
  s.add("blood", new T.Mesh(lining.g, tissue(0x9b2635, "mucosa", 0.46, 2.23, 0.1)));
  const cells = scatter(s, "blood", disc(29), tissue(0xb72632, "fluid", 0.29, 2, 0.017), 9);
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
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + 0.38 * time + 0.022 * noise(81 + i)) % 1;
      const r = 1.87 * smooth(0, 0.088, u) * (1 - smooth(0.912, 1, u));
      cells.put(
        32 * (u - 0.5),
        -7.54 + 0.83 * sin(11 * u + 8.26 * i),
        -2.08 + 1.09 * sin(i * 9.4 + u * 4),
        r,
        r,
        r,
        0.41 * cos(5 * i + u * 7),
        1.06 + 0.81 * sin(33 * i + 9 * u),
        0.41 * cos(4 * i + u * 5),
      );
    }
    cells.end();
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
