import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section } from "./cells";
import envelope from "./actinSurface.json" with { type: "json" };
import { cos, sin, noise, v3, sheet, tissue, smooth } from "./tissue";
import { granules } from "./glycogen";
import type { Frame } from "./model";

// A section across the muscle-cell surface. The active fusion site and
// receptor stay free at the front of the cut. Matrix outside, actin and
// glycogen inside rotate with that same surface.
export function muscleCortex(scene: Section) {
  const holder = new T.Group();
  scene.group.add(holder);
  holder.position.set(-5, -15, -43);
  holder.scale.setScalar(0.76);
  const store = granules(scene, holder);
  // A low resolution envelope of one deposited cytoplasmic beta-actin
  // subunit. Its neighbour in the experiment gives the rise and twist.
  const bead = new T.BufferGeometry();
  const positions: number[] = [],
    colors: number[] = [];
  for (let i = 0; i < envelope.p.length; i += 4) {
    const [x, y, z, shade] = envelope.p.slice(i, i + 4);
    positions.push(x * 0.01, y * 0.01, z * 0.01);
    const value = shade * 0.01;
    colors.push(value, value, value);
  }
  bead.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  bead.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  bead.setIndex(envelope.f);
  bead.computeVertexNormals();
  const paint = tissue(0x652537, "vessel", 0.6, 2.2, 0.011);
  paint.vertexColors = true;
  const actin = scene.add("actin", new T.InstancedMesh(bead, paint, 262));
  actin.count = 0;
  const tang = v3(),
    point = v3(),
    cross = v3(),
    normal = v3(),
    frame = new T.Matrix4(),
    spin = new T.Matrix4();
  // Orient each local filament axis along the illustrated muscle cortex.
  function cord(pts: number[][], seed: number) {
    const line = new T.CatmullRomCurve3(pts.map(([x, y, z]) => v3(x, y, z)));
    const end = Math.round(line.getLength() / envelope.rise);
    for (let i = 0; i <= end; i++) {
      const a = seed + i * envelope.twist;
      line.getPointAt(i / end, point);
      line.getTangentAt(i / end, tang);
      cross.set(0, 0, 1).cross(tang).normalize();
      normal.crossVectors(tang, cross);
      frame.makeBasis(cross, normal, tang).setPosition(point);
      frame.multiply(spin.makeRotationZ(a));
      actin.setMatrixAt(actin.count++, frame);
    }
  }
  cord(
    [
      [-87, -16, -7],
      [-51, -11, -12],
      [-26, -22, -15],
      [1, -19, -25],
      [43, -18, -23],
      [87, -17, -19],
    ],
    0.2,
  );
  cord(
    [
      [29, -52, -12],
      [35, -33, -11],
      [45, -18, -16],
      [62, -11, -7],
      [87, -13, -11],
    ],
    2,
  );
  cord(
    [
      [-88, -40, -25],
      [-60, -30, -24],
      [-32, -38, -14],
      [-11, -47, -12],
      [52, -55, -18],
    ],
    3,
  );
  cord(
    [
      [-87, -14, -34],
      [-57, -20, -35],
      [-44, -42, -37],
      [-16, -54, -32],
      [44, -47, -41],
      [87, -19, -33],
    ],
    5.7,
  );
  actin.instanceMatrix.needsUpdate = true;
  // A loose extracellular network behind the ligands. Thin branches
  // rise from the outer leaflet, on the other side of the receptor.
  const fibers: T.BufferGeometry[] = [];
  for (let i = 0; i < 27; i++) {
    const x = -78 + 158 * noise(i * 0.9),
      z = -13 - 26 * noise(i + 0.21);
    const len = (i % 2 ? -1 : 1) * (16 + 39 * noise(i + 0.04));
    const base = v3(x, 2, z),
      middle = v3(x + 0.29 * len, 13 + 6 * noise(i + 0.6), z - 6);
    for (let j = 0; j < 3; j++) {
      const end = v3(
        Math.max(-85, Math.min(85, x + (1 - j * 0.65) * len)),
        28 + 19 * noise(i * 3 + j + 0.66),
        z + 12 * sin(i - 0.41 * j) - 3,
      );
      const path = new T.CatmullRomCurve3(
        j
          ? [
              middle,
              middle
                .clone()
                .lerp(end, 0.49)
                .add(v3(2 * cos(i), -1, 2)),
              end,
            ]
          : [base, middle, end],
      );
      const curve = Array.from({ length: 19 }, (_, k) => {
        const p = path.getPoint(k / 18);
        return p.addScaledVector(
          v3(sin(0.77 * k + i), cos(k * 0.44 + 2 * i), sin(0.65 * k - i)),
          0.85 * sin((Math.PI * k) / 18),
        );
      });
      fibers.push(new T.TubeGeometry(new T.CatmullRomCurve3(curve), 28, j ? 0.19 : 0.34, 6));
    }
  }
  const webs = mergeGeometries(fibers);
  for (const g of fibers) g.dispose();
  scene.add("matrix", new T.Mesh(webs, tissue(0x325872, "vessel", 0.55, 4, 0.012)));
  // A softly shaded distal boundary of each fluid volume. The colours
  // distinguish the two sides at the small whole-body magnification.
  for (const outside of [true, false]) {
    const layer = sheet(64, 27),
      base = new T.Color(outside ? 0x1f4c5a : 0x56223a);
    const dye = new T.Float32BufferAttribute(new Float32Array(layer.points.count * 4), 4);
    layer.g.setAttribute("color", dye);
    for (let i = 0; i <= layer.rows; i++)
      for (let j = 0; j <= layer.columns; j++) {
        const u = i / layer.rows,
          v = j / layer.columns,
          k = i * (layer.columns + 1) + j;
        const x = (u - 0.5) * 174,
          y = (outside ? 63 : -80) * v;
        const a = 0.43 * sin(x * 0.28 + y * 0.2) * cos(0.44 * y) + 0.38 * cos(x * 0.11 - y * 0.14);
        const shade = 0.55 + 0.23 * a + 0.24 * sin(v * 6);
        layer.points.setXYZ(k, x, y, -43 - 5 * v + 3.6 * v * a);
        const alpha = smooth(0.96, 0.595, v) * smooth(0, 0.21, Math.min(u, 1 - u));
        dye.setXYZW(k, base.r * shade, base.g * shade, base.b * shade, alpha);
      }
    layer.finish();
    const deep = tissue(0xffffff, "vessel", 0.94, 0.91, 0.001);
    deep.vertexColors = true;
    deep.transparent = true;
    deep.depthWrite = false;
    deep.side = outside ? T.FrontSide : T.BackSide;
    scene.add("", new T.Mesh(layer.g, deep));
  }
  let lastStore = -1,
    lastNew = -1;
  return (f: Frame) => {
    if (f.muscleStore !== lastStore || f.mealMuscle !== lastNew) {
      store(f);
      lastStore = f.muscleStore;
      lastNew = f.mealMuscle;
    }
  };
}
