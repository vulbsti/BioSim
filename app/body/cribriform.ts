import * as T from "three";
import { type Section, scatter, smallBall } from "./cells";
import { tissue, pi, sin, cos, noise, v3 } from "./tissue";

// Registration points are shared with the axons. The front edge
// intersects the holes so the bundles remain visible in section.
export const foramenAt = (n: number) => v3(24.6 * n, 29.8, 2.9);
export function plate(s: Section) {
  const block = new T.Shape();
  block.moveTo(-45, -4.19);
  for (let n = -1; n < 2; n++) {
    const { x, z } = foramenAt(n);
    const r = 5.49 + 0.26 * sin(n);
    const a = Math.asin(1.29 / r);
    for (let j = 0; j <= 50; j++) {
      const u = -a + ((pi + 2 * a) * j) / 50;
      block.lineTo(x - r * cos(u), -z + r * sin(u));
    }
  }
  block.lineTo(45, -4.19);
  block.lineTo(45, 16.74);
  block.lineTo(-45, 16.74);
  block.closePath();
  for (let n = -3; n <= 3; n++) {
    const hole = new T.Path();
    hole.absellipse(11.8 * n - 1, 9.52 + 1.25 * sin(n * 6.66), 2.08, 1.87 + 0.3 * cos(n), 0, pi * 2, true, n);
    block.holes.push(hole);
  }
  const cross = new T.ExtrudeGeometry(block, {
    depth: 4.83,
    bevelThickness: 0.61,
    bevelSize: 0.56,
    bevelSegments: 3,
    steps: 2,
    curveSegments: 22,
  });
  cross.rotateX(-pi / 2);
  cross.translate(0, 27.41, 0);
  const pos = cross.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, pos.getY(i) + 0.29 * sin(0.4 * x) + 0.29 * sin(x * 0.21 + z * 0.18));
  }
  cross.computeVertexNormals();
  const bone = tissue(0xe2c7a1, "vessel", 0.53, 1.45, 0.152);
  s.add("bone", new T.Mesh(cross, bone));
  const pores = scatter(s, "bone", smallBall(), tissue(0xbc906d, "vessel", 0.56, 2.33, 0.173), 210);
  for (let i = 0; i < 210; i++) {
    const x = (noise(i) - 0.5) * 89;
    if ([-1, 0, 1].some((n) => Math.abs(foramenAt(n).x - x) < 6.04)) continue;
    pores.put(
      x,
      28.17 + 3.14 * noise(i + 0.17),
      4.735,
      0.067 + 0.23 * noise(i + 0.511),
      0.077 + 0.24 * noise(i + 0.35),
      0.093,
      pi * noise(i + 0.41),
    );
  }
  pores.end();
}
