import * as T from "three";
import { hearAt, type Hearing } from "../simulation/hearing";
import { organOfCorti } from "./organOfCorti";
import { diorama, tissue, smooth, v3, sheet, noise, sin, cos, pi, type InteriorScene } from "./tissue";
import { scatter, smallBall } from "./cells";

type Point = [number, number];
const wall: Point[] = [
  [-154, -19],
  [-141, 58],
  [-110, 98],
  [-52, 120],
  [28, 125],
  [107, 109],
  [147, 69],
  [159, 11],
  [147, -62],
  [110, -104],
  [40, -120],
  [-45, -116],
  [-107, -100],
  [-143, -61],
];
const opening: Point[] = [
  [-127, -9],
  [-121, 42],
  [-88, 80],
  [-24, 100],
  [43, 102],
  [93, 85],
  [124, 45],
  [132, -4],
  [119, -52],
  [81, -82],
  [22, -93],
  [-41, -90],
  [-94, -73],
  [-118, -45],
];
const span = 95;
function ring(points: Point[], count = 112) {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, y]) => v3(x, y, 0)),
    true,
  );
  return curve.getPoints(count).map((p) => new T.Vector2(p.x, p.y));
}

// Local radial cut through one turn. The duct, cells and displacements
// are enlarged and do not have a common physical scale.
export function cochlearDuct(): InteriorScene {
  const d = diorama();
  const tissuePieces: T.Mesh[] = [],
    liquids: T.Mesh[] = [];
  const parts = (key: string, geo: T.BufferGeometry, mat: T.Material) => {
    const obj = d.add(key, new T.Mesh(geo, mat));
    tissuePieces.push(obj);
    return obj;
  };
  function block(name: string, points: Point[], color: number, cut?: Point[]) {
    const outline = new T.Shape(ring(points));
    if (cut) outline.holes.push(new T.Path(ring(cut)));
    const g = new T.ExtrudeGeometry(outline, {
      depth: span,
      steps: 15,
      bevelSize: 0.73,
      bevelThickness: 0.9,
      bevelSegments: 3,
    });
    g.translate(0, 0, -span);
    const pos = g.attributes.position;
    const tones = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const level = smooth(-span, 0, z);
      const grain =
        0.47 * sin(0.12 * x - 0.14 * y + 0.13 * z) +
        0.31 * cos(0.24 * y - 0.21 * x) +
        0.25 * sin(0.63 * x - 0.6 * z);
      const shade = (0.42 + 0.44 * level) * (1 + 0.15 * grain);
      pos.setXYZ(i, x + grain * 0.6, y + 0.4 * grain, z);
      tones.setXYZ(i, shade, shade * 0.92, shade * 0.88);
    }
    g.setAttribute("color", tones);
    return parts(name, g, tissue(color, "edge", 0.44, 0.62, 0.12));
  }
  block("bone", wall, 0xe4c59d, opening);
  // The osseous spiral lamina projects out of the central core.
  block(
    "bone",
    [
      [-146, -17],
      [-129, 9],
      [-103, 21],
      [-72, 19],
      [-47, 10],
      [-26, -0.8],
      [-20, -17],
      [-49, -24],
      [-96, -27],
      [-125, -39],
    ],
    0xd3aa82,
  );
  block(
    "stria",
    [
      [84, 79],
      [103, 77],
      [123, 49],
      [133, 14],
      [128, -22],
      [115, -57],
      [99, -46],
      [96, -14],
      [103, 22],
      [88, 63],
    ],
    0xbd6e68,
  );
  const blood = tissue(0x963437, "vessel", 0.35, 0.61, 0.07);
  const ductCells = scatter(d, "stria", smallBall(), tissue(0xe59887, "vessel", 0.45, 1.3, 0.08), 160);
  // A vascular strip along the outside wall of the middle chamber.
  for (let lane = 0; lane < 7; lane++) {
    const line = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const x = 102 + 14 * sin(pi * t) - 10 * t + 4.8 * cos(21 * t + lane) + 0.84 * lane;
      const y = -14 + 81 * t,
        z = 2 - 13 * lane;
      line.push(v3(x, y, z));
      if (lane < 2 || i % 4 === 0)
        ductCells.put(x - 5 - noise(i) * 4, y, z - 0.3, 2.6, 1 + noise(i), 1.6, 0.53 * t);
    }
    parts("stria", new T.TubeGeometry(new T.CatmullRomCurve3(line), 54, 1.3, 9), blood);
  }
  ductCells.end();
  tissuePieces.push(ductCells.mesh);
  // Layers of the sensory partition get narrower toward the base.
  const floor = sheet(106, 42);
  parts("partition", floor.g, tissue(0xd18863, "edge", 0.48, 0.67, 0.09));
  const face = sheet(106, 5);
  parts("partition", face.g, tissue(0xf9b766, "edge", 0.39, 0.73, 0.115));
  const slope = sheet(84, 33);
  const roof = tissue(0x8bcaba, "fluid", 0.32, 0.47);
  roof.transparent = true;
  roof.opacity = 0.68;
  roof.depthWrite = false;
  parts("slope", slope.g, roof);
  const roofBulbs = scatter(d, "slope", smallBall(), tissue(0x94d3ba, "vessel", 0.32, 0.84), 57);
  const cap = new T.MeshStandardMaterial({ color: 0x95d6c4, roughness: 0.33 });
  const roofAt = (u: number) => v3(-51 + 139 * u, 10 + 65 * u - 3 * sin(pi * u), 0);
  const edge = [];
  for (let i = 0; i <= slope.rows; i++) {
    const u = i / slope.rows,
      p = roofAt(u);
    edge.push(p.clone());
    for (let j = 0; j <= slope.columns; j++) {
      const z = (-span * j) / slope.columns;
      slope.points.setXYZ(i * (slope.columns + 1) + j, p.x, p.y + 0.47 * sin(0.19 * z + u * 5), z);
    }
    if (i % 4 === 2) roofBulbs.put(p.x, p.y, 0, 2.6, 0.95, 1.43, 0.45);
  }
  slope.finish();
  roofBulbs.end();
  tissuePieces.push(roofBulbs.mesh);
  parts("slope", new T.TubeGeometry(new T.CatmullRomCurve3(edge), 60, 0.89, 8), cap);

  const patch = organOfCorti();
  patch.group.traverse((o) => {
    if (o instanceof T.Light) o.visible = false;
  });
  const stage = new T.Group();
  d.group.add(stage);
  stage.add(patch.group);
  stage.scale.set(0.7, 0.64, 0.84);
  // Keep the contact and the same three rows that the next view opens.
  const gel = sheet(54, 20);
  const hood = tissue(0x75a8c8, "fluid", 0.36, 0.55);
  hood.transparent = true;
  hood.opacity = 0.59;
  hood.depthWrite = false;
  parts("gel", gel.g, hood);

  // Perilymph above and below the endolymph in the duct. The cut faces
  // are tinted so the three fluid spaces can be inspected individually.
  function pool(id: string, points: Point[], color: number, opacity: number) {
    // Columns keep the liquid boundary against the moving floor.
    // A triangulated polygon would skip the intermediate points.
    const g = sheet(124, 4);
    const min = Math.min(...points.map((p) => p[0])),
      max = Math.max(...points.map((p) => p[0]));
    for (let i = 0; i <= g.rows; i++) {
      const x = min + 0.001 + ((max - min - 0.002) * i) / g.rows;
      const ys: number[] = [];
      for (const [j, [a, b]] of points.entries()) {
        const [c, e] = points[(j + 1) % points.length];
        if (a <= x !== c <= x) ys.push(b + ((x - a) / (c - a)) * (e - b));
      }
      const bottom = Math.min(...ys),
        top = Math.max(...ys);
      for (let j = 0; j <= 4; j++) {
        g.points.setXYZ(i * 5 + j, x, j === 1 || j === 2 ? top : bottom, j === 2 || j === 3 ? -span : -0.35);
      }
    }
    g.finish();
    const base = g.points.clone();
    const mat = tissue(color, "fluid", 0.29, 0.37, 0.04);
    mat.transparent = true;
    mat.depthWrite = false;
    mat.opacity = opacity;
    const pool = d.add(id, new T.Mesh(g.g, mat));
    liquids.push(pool);
    return { base, mat, g };
  }
  const high = pool(
    "vestibuli",
    [
      [-123, 13],
      [-116, 51],
      [-82, 81],
      [-26, 99],
      [44, 102],
      [93, 83],
      [87, 75],
      [16, 39],
      [-51, 10],
      [-99, 20],
    ],
    0x469ece,
    0.29,
  );
  const low = pool(
    "tympani",
    [
      [-112, -31],
      [-74, -26],
      [-23, -21.32],
      [96, -21.32],
      [104, -58],
      [78, -82],
      [22, -92],
      [-44, -89],
      [-93, -70],
    ],
    0x4067b1,
    0.28,
  );
  const middle = pool(
    "duct",
    [
      [-51, 10],
      [19, 40],
      [88, 75],
      [102, 33],
      [103, 10],
      [95, -18.6],
      [-20, -18.6],
      [-29, 1],
    ],
    0x38b8aa,
    0.15,
  );

  const nerve = tissue(0x58c391, "edge", 0.38, 0.82, 0.055);
  const strands = Array.from({ length: 11 }, () => {
    const strand = sheet(65, 11);
    parts("nerve", strand.g, nerve);
    return strand;
  });
  const bodies = scatter(d, "nerve", smallBall(), tissue(0x46ac91, "vessel", 0.38, 0.58), 20);
  const nuclei = scatter(d, "nerve", smallBall(), tissue(0x603457, "vessel", 0.36, 0.84), 20);
  tissuePieces.push(bodies.mesh, nuclei.mesh);
  for (let i = 0; i < 14; i++) {
    const x = -135 + 22 * noise(i),
      y = -21 + 28 * noise(i + 0.37);
    bodies.put(x, y, 3, 5.7, 3.67, 2.2, -0.18);
    nuclei.put(x, y, 5.06, 1.65, 1.39, 0.84);
  }
  bodies.end();
  nuclei.end();
  let old: Hearing | undefined;
  function pulse(f: Hearing) {
    const level = f.displacement(f.site),
      lift = 10 * level;
    const x0 = -18 - 10 * f.site,
      x1 = 94 + 15 * f.site;
    const at = (x: number) => smooth(x0, -7, x) * (1 - smooth(68, x1, x));
    const height = (x: number, z: number) =>
      -18.6 + at(x) * 10 * f.displacement(Math.min(1, f.site + Math.max(0, -z - 30) * 0.00039));
    stage.position.set(31, -1.21 + lift - 0.64 * 1.85 * level, -7.95);
    for (let i = 0; i <= floor.rows; i++) {
      const u = i / floor.rows,
        x = x0 + (x1 - x0) * u;
      const grain = 0.85 + 0.11 * cos(2.3 * i);
      for (let j = 0; j <= floor.columns; j++) {
        const k = i * (1 + floor.columns) + j;
        const z = (-span * j) / floor.columns;
        const r = 0.12 * sin(0.62 * z + i * 0.2);
        floor.points.setXYZ(k, x, height(x, z) + r, z);
        floor.color.setXYZ(k, grain, grain, grain);
      }
      for (let j = 0; j <= face.columns; j++) {
        const k = i * (1 + face.columns) + j;
        const a = grain * (0.97 + 0.13 * sin(j * 2));
        face.points.setXYZ(k, x, height(x, 0) - (2.72 * j) / face.columns, 0.15);
        face.color.setXYZ(k, a, a * 0.95, a * 0.92);
      }
    }
    floor.finish();
    face.finish();
    for (let i = 0; i <= gel.rows; i++) {
      const u = i / gel.rows;
      for (let j = 0; j <= gel.columns; j++) {
        const z = (-45 * j) / gel.columns;
        gel.points.setXYZ(
          i * (1 + gel.columns) + j,
          -55 + 56 * u + level * 1.4 * u,
          9 + 8.9 * u + 3 * sin(pi * u) + lift * 0.91 * u + 0.34 * sin(z * 0.42 + u * 13),
          z,
        );
      }
    }
    gel.finish();
    for (const layer of [low, middle]) {
      const { base, g } = layer,
        p = g.points;
      for (let i = 0; i < p.count; i++) {
        const y = base.getY(i);
        if (Math.abs(y + 18.6) > 4.5) continue;
        p.setY(i, y + height(base.getX(i), base.getZ(i)) + 18.6);
      }
      g.finish();
    }
    high.mat.emissive.setRGB(0.015, 0.1, 0.25).multiplyScalar(Math.max(0, level));
    low.mat.emissive.setRGB(0.014, 0.12, 0.27).multiplyScalar(Math.max(0, -level));
    const out = f.hair.output;
    nerve.emissive.setRGB(0.075, 1, 0.69).multiplyScalar(0.84 * out);
    for (const [m, line] of strands.entries()) {
      const delta = m === 0 ? 0 : noise(m + 0.577) * 12 - 6;
      for (let i = 0; i <= line.rows; i++) {
        const u = i / line.rows,
          root = 1 - smooth(0, 0.47, u),
          x = -10.3 - u * 143 + (m === 0 ? 0 : 3.2 * root);
        const arch = smooth(0.012, 0.235, u);
        const z =
          m === 0
            ? -2.47 + 4.9 * smooth(0, 0.066, u)
            : -6.65 + (8.4 + 1.4 * sin(m)) * arch - 2 * m * sin(pi * arch);
        const y =
          -12.4 +
          lift * root +
          delta * (1.2 - root * 1.19) +
          (m === 0 ? 0 : 0.94 * root) +
          4.55 * sin(u * pi) +
          1.8 * sin(u * 15 + 0.68 * m) * u;
        const radius = m === 0 ? 1.42 : (0.59 + 0.4 * noise(m)) * (1 - 0.55 * root);
        const tint = m === 0 ? 1 : 0.65 + 0.25 * sin(u * 5 + m);
        for (let j = 0; j <= line.columns; j++) {
          const b = (2 * pi * j) / line.columns,
            k = i * (1 + line.columns) + j;
          line.points.setXYZ(k, x, y + radius * cos(b), z + radius * sin(b));
          line.color.setXYZ(k, tint, tint, tint);
        }
      }
      line.finish();
    }
  }
  return {
    group: d.group,
    pick(ray) {
      const part = patch.pick(ray);
      const selected = ray.intersectObjects(tissuePieces, false)[0];
      if (part) {
        const closest = ray.intersectObject(patch.group, true).find((h) => h.object.visible && h.object.name);
        if (!selected || (closest && closest.distance < selected.distance)) {
          return part === "roof" ? "gel" : part === "fibre" ? "nerve" : "organ";
        }
      }
      const fluid = ray.intersectObjects(liquids, false)[0];
      if (fluid && (!selected || selected.distance > fluid.distance + 23)) return fluid.object.name;
      return selected?.object.name ?? fluid?.object.name;
    },
    update(frame, dt, breath, target, op, time, delay, study) {
      const f = study?.ear ?? hearAt(500, 0.25, true);
      const patchTarget =
        !target || target === "organ"
          ? ""
          : target === "gel"
            ? "roof"
            : target === "nerve"
              ? "fibre"
              : target;
      patch.update(frame, dt, breath, patchTarget, op, time, delay, study);
      if (old !== f) {
        pulse(f);
        old = f;
      }
      d.focus(target);
    },
    dispose() {
      patch.dispose();
      d.dispose();
    },
  };
}
