import * as T from "three";
import { v3, noise, pi, sin, cos, sat, tissue, sheet, diorama } from "./tissue";
import { instancedEnd } from "./intestine";

// A section through a capillary bed. Coordinates belong to the representative
// view. Cells and blood are enlarged differently for legibility.
export type Section = ReturnType<typeof diorama>;
export function scatter(scene: Section, id: string, g: T.BufferGeometry, m: T.Material, limit: number) {
  const mesh = scene.add(id, new T.InstancedMesh(g, m, limit));
  const o = new T.Object3D();
  let count = 0;
  function put(
    x: number,
    y: number,
    z: number,
    rx: number,
    ry = rx,
    rz = rx,
    rotation = 0,
    tilt = 0,
    turn = 0,
  ) {
    o.position.set(x, y, z);
    o.scale.set(rx, ry, rz);
    o.rotation.set(tilt, turn, rotation, "ZYX");
    o.updateMatrix();
    mesh.setMatrixAt(count++, o.matrix);
  }
  function end() {
    instancedEnd(mesh, count);
    count = 0;
  }
  return { put, end, mesh };
}
export const smallBall = () => new T.SphereGeometry(1, 10, 7);
export const spot = (color: number, shine = 0.2) =>
  new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: shine, roughness: 0.32 });
// Slice a slightly irregular rounded cell along its equator, retaining
// a convex textured face, darker cortex and a narrow glistening edge.
export function cell(seed: number) {
  const g = sheet(23, 33);
  for (let i = 0; i <= g.rows; i++) {
    const t = i / g.rows;
    const angle = pi * Math.min(0.5, t * 0.79);
    for (let j = 0; j <= g.columns; j++) {
      const k = i * (g.columns + 1) + j;
      const a = (j / g.columns) * 2 * pi;
      const roll = t > 0.63 ? (t - 0.63) / 0.37 : 0;
      const taper = 1 - roll ** 1.05;
      const d = sin(angle) * Math.sqrt(Math.max(0, 1 - roll * roll));
      const r =
        d * (1 + 0.045 * sin(3 * a + seed) + 0.035 * sin(6 * a - 2.1 * seed) + 0.012 * cos(19 * a - 9 * t));
      const sq = (c: number) => Math.sign(c) * Math.abs(c) ** 0.81;
      const x = sq(cos(a)) * r,
        y = sq(sin(a)) * r;
      const z =
        -cos(angle) +
        0.28 * roll +
        0.07 * Math.sin(roll * pi) +
        0.02 * sin(15 * x + seed) * cos(y * 13 + seed);
      const shade =
        0.88 +
        0.11 * noise(seed) +
        0.04 * cos(27 * roll + seed) +
        0.13 * roll -
        0.26 * sat((taper - 0.75) * 5);
      g.points.setXYZ(k, x, y, z);
      g.color.setXYZ(k, shade, shade * (0.85 + 0.15 * roll), shade * (0.8 + 0.2 * roll));
    }
  }
  g.finish();
  return g.g;
}
// Unit radius, centred on the y axis. Both scales of the intestinal
// crossing use the same Evans and Fung profile as the splenic view.
export function biconcaveDisc(sides: number, rows: number) {
  const disc = new T.SphereGeometry(1, sides, rows);
  const points = disc.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i),
      q = 1 - y * y;
    points.setY(i, (y * (0.81 + q * (7.83 - 4.39 * q))) / 7.82);
  }
  disc.computeVertexNormals();
  return disc;
}
export function disc(sides = 18) {
  const shape = [
    [0, 0.15],
    [0.22, 0.175],
    [0.42, 0.24],
    [0.63, 0.342],
    [0.8, 0.35],
    [0.955, 0.27],
    [1, 0],
    [0.955, -0.27],
    [0.8, -0.35],
    [0.63, -0.342],
    [0.42, -0.24],
    [0.22, -0.175],
    [0, -0.15],
  ];
  return new T.LatheGeometry(
    shape.map(([x, y]) => new T.Vector2(x, y)),
    sides,
  );
}
export function channel(
  scene: Section,
  id: string,
  path: (u: number) => T.Vector3,
  r: number,
  n = 22,
  close: boolean | "lipase" = false,
) {
  // Open trough facing the viewer, with raised edges and exposed blood.
  const rim = close === "lipase";
  const wall = sheet(rim ? 184 : 92, rim ? 48 : 28);
  for (let i = 0; i <= wall.rows; i++) {
    const t = i / wall.rows,
      p = path(t);
    for (let j = 0; j <= wall.columns; j++) {
      const a = pi * (0.05 + (1.9 * j) / wall.columns);
      const k = i * (wall.columns + 1) + j;
      const radius = r * (1 + 0.05 * sin(22 * t) + 0.025 * sin(17 * t + a * 5));
      const c = 0.38 + 0.56 * Math.abs(cos(a * 0.5)) ** 3;
      wall.points.setXYZ(k, p.x, p.y + radius * cos(a * 0.5), p.z - 0.8 * radius * sin(a * 0.5));
      wall.color.setXYZ(k, c, c * 0.65, c * 0.73);
    }
  }
  wall.finish();
  scene.add(id, new T.Mesh(wall.g, tissue(0xc4363b, "mucosa", 0.24, 1.6)));
  const lip = tissue(0xba4342, "vessel", 0.29);
  for (const side of [-1, 1]) {
    const edge = new T.CatmullRomCurve3(
      Array.from({ length: 56 }, (_, i) => {
        const t = i / 55,
          p = path(t);
        p.y += side * (r * (1 + 0.05 * sin(22 * t)));
        return p;
      }),
    );
    scene.add(id, new T.Mesh(new T.TubeGeometry(edge, rim ? 172 : 82, 0.132 * r, rim ? 19 : 7, false), lip));
  }
  const red = close ? tissue(0xb7202c, "fluid", 0.33, 1.45, 0.024) : tissue(0xd61e26, "vessel", 0.32, 6.5);
  const blood = scatter(scene, id, disc(), red, n);
  const endothelium = scatter(scene, id, smallBall(), tissue(0x932735, "vessel", 0.35), 28);
  for (let j = 0; j < 28; j++) {
    const u = (j + 0.65 * noise(j)) / 28,
      p = path(u),
      side = j % 2 ? 1 : -1;
    endothelium.put(
      p.x,
      p.y + side * r * (0.89 + 0.05 * sin(22 * u)),
      p.z + 0.11,
      1.8,
      0.5,
      0.44,
      0.17 * sin(j),
    );
  }
  endothelium.end();
  return (time: number) => {
    for (let i = 0; i < n; i++) {
      const u = (time + (i + 0.36 * noise(37 + i)) / n) % 1;
      const p = path(u);
      const size = r * (0.35 + 0.17 * noise(31 + i)) * sat(54 * Math.min(u, 1 - u));
      blood.put(
        p.x,
        // Keep the red cells in the deeper half of the opened capillary.
        p.y + r * ((rim ? 0.18 : 0) + (rim ? 0.16 : 0.38) * sin(i * 38.1 + 6 * u)),
        p.z + 0.35 * cos(2 * i + 13 * u) - (rim ? 0.293 : 0.04) * r,
        size,
        size * 0.94,
        size,
        0.35 * sin(i * 32 + u * 14),
        close ? 0.86 + 0.5 * sin(13 * i + 8 * u) : 1.35 + 0.82 * sin(32 * i + u * 14),
        0.22 * cos(34 * i + u * 12),
      );
    }
    blood.end();
  };
}

export function fringe(scene: Section, id: string, color: number) {
  const shade = tissue(color, "mucosa", 0.55, 10);
  const shell = cell(7);
  const lobes = scatter(scene, id, shell, shade, 105);
  for (let j = -3; j < 4; j++)
    for (let i = -7; i <= 7; i++) {
      const seed = 350 + 31 * j + i;
      lobes.put(
        i * 17 + 6 * sin(j),
        j * 17 + 3 * sin(i),
        -20 + noise(seed) * 4,
        10,
        11,
        12,
        0.42 * sin(seed),
        0.09 * noise(15 + seed),
      );
    }
  lobes.end();
}
