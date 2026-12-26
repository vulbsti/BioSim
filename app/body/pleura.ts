import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { diorama, tissue, sheet, sat, noise, sin, cos, pi, type InteriorScene } from "./tissue";
import { conduit, type Point } from "./ducts";

type Scene = ReturnType<typeof diorama>;
const halfWidth = 7.55,
  lip = 0.56;
// The cut is across a patch of lateral chest. Outward is up, toward the feet
// is right. The whole field, both lining thicknesses and the slide are
// representative. No pressure, excursion or local ventilation is inferred.
export function pleuralMotion(full: number, tidal: number) {
  const amount = sat(full) * Math.min(1.38, Math.sqrt(Math.max(0, tidal) / 620));
  return { lift: 0.83 * amount, wall: -0.21 * amount, lung: 1.03 * amount, stretch: 1 + 0.13 * amount };
}

function merged(parts: T.BufferGeometry[]) {
  const g = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return g;
}
function slab(width: number, height: number, depth: number, y: number, z: number) {
  const g = new T.BoxGeometry(width, height, depth, 76, 9, 14);
  const a = g.getAttribute("position");
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      v = a.getY(i),
      w = a.getZ(i);
    const t = sin(3.1 * x + w) * sin(6 * v - 0.9 * x);
    a.setXYZ(
      i,
      x + 0.014 * t,
      y + v + 0.043 * t + 0.054 * sin(1.65 * x + 0.42 * w),
      z + w + 0.04 * sin(4 * v - x) + 0.03 * t,
    );
  }
  g.computeVertexNormals();
  return g;
}
function bundle(curves: Point[][], radius: number, steps = 32) {
  return merged(curves.map((path) => conduit(path, (t) => radius * (0.92 + 0.11 * sin(t * 19)), steps, 7)));
}

// Rounded transverse cuts. A deep blood-rich bed shows between
// interconnected struts and the denser collar of cortical bone.
function rib(scene: Scene, wall: T.Group, x: number, s: number) {
  const root = new T.Group();
  root.position.set(x, 2.07, 0);
  root.scale.set(s, 0.91, 1);
  root.rotation.z = x < 0 ? -0.15 : 0.09;
  wall.add(root);
  const surface = sheet(104, 30);
  for (let i = 0; i <= surface.rows; i++) {
    const a = (i / surface.rows) * 2 * pi;
    for (let j = 0; j <= surface.columns; j++) {
      const t = j / surface.columns;
      const k = i * (surface.columns + 1) + j;
      const r = 1 + 0.029 * cos(3 * a) + 0.041 * sin(5 * a) + 0.014 * sin(11 * a + t * 2);
      const bend = Math.min(1, t * 3.5);
      const dist = r * (0.81 + 0.19 * sin(bend * pi * 0.65));
      const z = t < 0.23 ? 2.13 + 0.09 * sin((t / 0.23) * pi) : 2.13 - 4.43 * ((t - 0.23) / 0.77);
      surface.points.setXYZ(k, 1.24 * dist * cos(a), 1.45 * dist * sin(a), z + 0.057 * sin(3 * a + t));
      const color = 0.77 + 0.08 * cos(14 * a) + 0.12 * noise(i + j * 31);
      surface.color.setXYZ(k, color, color * 0.94, color * 0.8);
    }
  }
  surface.finish();
  scene.add("rib", new T.Mesh(surface.g, tissue(0xffcc92, "edge", 0.41, 0.072, 0.085)), root);
  const core = new T.CylinderGeometry(1, 1, 4.12, 44).rotateX(pi / 2).scale(1.1, 1.31, 1);
  scene.add("rib", new T.Mesh(core, tissue(0x80312a, "vessel", 0.47, 0.128)), root);
  const matrix: Point[][] = [];
  for (let i = 0; i < 198; i++) {
    const r = Math.sqrt(noise(i + 141)) * 0.875,
      a = noise(i + 755) * pi * 2;
    const u = r * cos(a),
      v = r * sin(a) * 1.22;
    const ang = pi * 2 * noise(i + 331);
    const q = u + 0.17 * cos(ang),
      p = v + 0.17 * sin(ang);
    if (q * q + p * p * 0.676 > 0.99) continue;
    matrix.push([
      [u, v, 2.075],
      [u + 0.095 * cos(ang + 0.51), v + 0.095 * sin(ang + 0.51), 2.077 + 0.082 * noise(i + 234)],
      [q, p, 2.096],
    ]);
  }
  scene.add("rib", new T.Mesh(bundle(matrix, 0.025, 4), tissue(0xe99e6b, "vessel", 0.46, 0.088)), root);
}

function chest(scene: Scene, wall: T.Group) {
  const backing = slab(2 * halfWidth, 2.92, 3.69, lip + 1.46, -0.21);
  scene.add("wall", new T.Mesh(backing, tissue(0x9a3533, "vessel", 0.51, 0.09)), wall);
  const flesh: Point[][] = [],
    perimysium: Point[][] = [];
  for (let i = 0; i < 117; i++) {
    const x = i * 0.133 - 7.44;
    const points: Point[] = [];
    const z = 1.713 + 0.04 * sin(61 * i) + 0.04 * noise(i + 3);
    for (let j = 0; j < 9; j++) {
      const t = j / 8;
      points.push([
        Math.min(halfWidth, x + 1.36 * t + 0.057 * sin(t * 8 + i * 0.5)),
        lip + 0.11 + t * 2.78,
        z + 0.05 * sin(t * 12 + x),
      ]);
    }
    if (x > 6.4) continue;
    flesh.push(points);
    if (i % 4 === 1) perimysium.push(points.map(([x, y, z]) => [x + 0.042, y, z + 0.077] as Point));
  }
  scene.add(
    "wall",
    new T.Mesh(bundle(flesh, 0.096, 16), tissue(0xc05144, "vessel", 0.42, 0.123, 0.09)),
    wall,
  );
  scene.add("wall", new T.Mesh(bundle(perimysium, 0.015, 17), tissue(0xf9a184, "vessel", 0.43, 0.074)), wall);
  rib(scene, wall, -4.38, 1.1);
  rib(scene, wall, 3.94, 1.2);
}

// A cut through the spongy parenchyma. Neighboring air spaces share
// irregular borders. Recess each pocket and build a rounded lip.
type XY = [number, number];
function space(seeds: XY[], u: number, v: number, w = halfWidth, low = -3.1, high = 0): XY[] {
  let edges: XY[] = [
    [-w, low],
    [w, low],
    [w, high],
    [-w, high],
  ];
  for (const [x, y] of seeds) {
    if (x === u && y === v) continue;
    const dx = x - u,
      dy = y - v;
    const side = ([a, b]: XY) => (a - (u + x) / 2) * dx + (b - (v + y) / 2) * dy;
    const clipped: XY[] = [];
    edges.forEach((a, i) => {
      const b = edges[(i + 1) % edges.length];
      const m = side(a),
        n = side(b);
      if (m <= 0) clipped.push(a);
      if (m <= 0 !== n <= 0)
        clipped.push([a[0] + ((b[0] - a[0]) * m) / (m - n), a[1] + ((b[1] - a[1]) * m) / (m - n)]);
    });
    edges = clipped;
  }
  return edges;
}
function parenchyma(scene: Scene, lung: T.Group) {
  scene.add(
    "lung",
    new T.Mesh(slab(halfWidth * 2, 3.13, 2.91, -1.56, -0.69), tissue(0x923745, "vessel", 0.47, 0.087)),
    lung,
  );
  const seeds: XY[] = [];
  // A mildly jittered lattice prevents needles at the cut edges.
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 25; col++) {
      const i = 25 * row + col;
      seeds.push([
        halfWidth * ((2 * (col + 0.5 + 0.75 * (noise(i + 545) - 0.5))) / 25 - 1),
        (-3.1 * (row + 0.5 + 0.78 * (noise(i + 917) - 0.5))) / 5,
      ]);
    }
  const pockets: T.BufferGeometry[] = [];
  const vessels: Point[][] = [];
  seeds.forEach(([sx, sy], id) => {
    const points = space(seeds, sx, sy);
    const x = points.reduce((a, p) => a + p[0], 0) / points.length;
    const y = points.reduce((a, p) => a + p[1], 0) / points.length;
    const mesh = sheet(points.length * 7, 11);
    const depth = 0.31 + 0.21 * noise(51 + id),
      shade = 0.68 + 0.31 * noise(id + 74);
    const loop: Point[] = [];
    for (let i = 0; i <= mesh.rows; i++) {
      const n = Math.floor(i / 7) % points.length;
      const a = points[(n + points.length - 1) % points.length],
        b = points[n],
        d = points[(n + 1) % points.length];
      const u = (i % 7) / 7;
      const arc = (axis: 0 | 1) =>
        0.5 * (1 - u) ** 2 * (a[axis] + b[axis]) +
        2 * u * (1 - u) * b[axis] +
        0.5 * u * u * (b[axis] + d[axis]);
      const dx = arc(0) - x,
        dy = arc(1) - y;
      const ridgeX = b[0] + 0.5 * (u < 0.5 ? (1 - 2 * u) * (a[0] - b[0]) : (2 * u - 1) * (d[0] - b[0]));
      const ridgeY = b[1] + 0.5 * (u < 0.5 ? (1 - 2 * u) * (a[1] - b[1]) : (2 * u - 1) * (d[1] - b[1]));
      const height = (x: number, y: number) =>
        1.64 + 0.032 * sin(7.3 * x + 2 * y) * sin(12 * y + 2 * x) + 0.023 * cos(11 * x + 7 * y);
      for (let j = 0; j <= mesh.columns; j++) {
        const k = i * (mesh.columns + 1) + j;
        const t = j / mesh.columns;
        const r = t * 0.38 + 0.62 * sin(t * 0.5 * pi);
        const ex = Math.max(0, (t - 0.78) / 0.22) ** 1.3;
        const X = (x + r * dx) * (1 - ex) + ex * ridgeX,
          Y = (y + r * dy) * (1 - ex) + ex * ridgeY;
        const z =
          height(X, Y) - depth * (1 - r ** 2.4) ** 0.95 + 0.078 * Math.exp(-(((t - 0.83) / 0.12) ** 2));
        mesh.points.setXYZ(k, X, Y, z);
        const c = shade * (0.065 + 0.89 * t * t + 0.48 * Math.exp(-(((t - 0.86) / 0.112) ** 2)));
        mesh.color.setXYZ(k, c, c * (0.63 + 0.33 * t), c * (0.65 + 0.32 * t));
        if (j === 9) loop.push([X, Y, z + 0.011]);
      }
    }
    if (noise(433 + id) > 0.42)
      vessels.push(loop.slice(1, Math.floor(loop.length * (0.34 + 0.62 * noise(14 + id)))));
    mesh.finish();
    pockets.push(mesh.g);
  });
  scene.add("lung", new T.Mesh(merged(pockets), tissue(0xf5918c, "mucosa", 0.55, 0.079, 0.083)), lung);
  scene.add(
    "lung",
    new T.Mesh(bundle(vessels, 0.016, 22), tissue(0xb72f42, "vessel", 0.33, 0.06, 0.07)),
    lung,
  );
}

// Both surfaces share the same contour normal to the wall. Sliding
// is tangent to it. They never pull apart as the chest expands.
function lining(scene: Scene, group: T.Group, sign: 1 | -1) {
  const key = sign === 1 ? "parietal" : "visceral";
  const edge = sheet(122, 36);
  for (let i = 0; i <= edge.rows; i++) {
    const x = ((2 * i) / edge.rows - 1) * halfWidth;
    for (let j = 0; j <= edge.columns; j++) {
      const t = j / edge.columns,
        k = i * (edge.columns + 1) + j;
      const a = Math.min(1, t * 3) * pi * 0.5;
      const z = t < 1 / 3 ? 1.71 + 0.185 * sin(a * 2) : 1.71 - (t - 1 / 3) * 5.84;
      const h = 0.251 + 0.35 * cos(a) + 0.008 * sin(6 * x + z) * cos(23 * t);
      edge.points.setXYZ(k, x, sign * h, z);
      const c = 0.79 + 0.15 * sin(17 * x + 2.4 * cos(x)) + 0.06 * noise(i + 311);
      edge.color.setXYZ(k, c, 0.87 * c, 0.81 * c);
    }
  }
  edge.finish();
  scene.add(
    key,
    new T.Mesh(edge.g, tissue(sign > 0 ? 0xf7aa7a : 0xff8e92, "mucosa", 0.19, 0.088, 0.061)),
    group,
  );
  const thread: Point[][] = [];
  for (let j = 0; j < 6; j++) {
    const path: Point[] = [];
    for (let i = 0; i < 49; i++) {
      const x = (i / 24 - 1) * halfWidth;
      path.push([
        x,
        sign * (0.32 + j * 0.041 + 0.027 * sin(x * 3 + j) + 0.019 * cos(9 * x + 0.5 * j)),
        1.874 + 0.005 * cos(x * 9),
      ]);
    }
    thread.push(path);
  }
  scene.add(
    key,
    new T.Mesh(
      bundle(thread, 0.012, 134),
      tissue(sign > 0 ? 0xe89955 : 0xf6998c, "vessel", 0.18, 0.09, 0.022),
    ),
    group,
  );
  const marker = scene.add(
    key,
    new T.Mesh(
      new T.TorusGeometry(0.156, 0.045, 9, 34),
      new T.MeshBasicMaterial({ color: sign > 0 ? 0xffdc85 : 0xfff4e9 }),
    ),
    group,
  );
  marker.position.set(-0.52, sign * 0.48, 1.989);
}

function film(scene: Scene, root: T.Group) {
  // A deliberately thickened, optically highlighted meniscus so the
  // film can be selected directly even between two moving edges.
  const g = new T.BoxGeometry(2 * halfWidth, 0.515, 4.04, 172, 15, 14);
  const points = g.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i);
    points.setZ(
      i,
      z - 0.295 + 0.12 * (1 - 14 * y * y) + 0.026 * cos(5 * x + 13 * y) + 0.014 * sin(25 * x + 7 * y),
    );
  }
  g.computeVertexNormals();
  const gloss = new T.MeshStandardMaterial({ color: 0x56aabe, roughness: 0.13, side: T.DoubleSide });
  const slip = { value: 0 };
  gloss.customProgramCacheKey = () => "pleural-film";
  gloss.onBeforeCompile = (shader) => {
    shader.uniforms.slide = slip;
    shader.fragmentShader =
      "uniform float slide;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      float s=vViewPosition.y;
      float spec=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),2.);
      float ribbon=pow(.5+.5*cos(21.*s+sin(1.5*vViewPosition.x-slide)),9.);
      diffuseColor.rgb*=.60+.25*ribbon;
      diffuseColor.rgb+=vec3(.014,.12,.18)*spec;
    `,
      );
  };
  const layer = scene.add("film", new T.Mesh(g, gloss), root);
  layer.matrixAutoUpdate = false;
  return (wall: number, lung: number) => {
    slip.value = lung - wall;
    // Keep each edge joined to its moving lining, including at the ends of the section.
    layer.matrix.identity();
    layer.matrix.elements[4] = (wall - lung) / 0.515;
    layer.matrix.elements[12] = (wall + lung) / 2;
    layer.matrixWorldNeedsUpdate = true;
  };
}

// Retain the front surface until the section reaches it. Opening the
// section exposes bone and air spaces without opening the pleural gap.
function facing(scene: Scene, parent: T.Group, wall: boolean) {
  const surface = sheet(100, 24);
  const end = wall ? 2.27 : 1.825;
  const toward = wall ? 1 : -1;
  const cover = scene.add(
    wall ? "wall" : "lung",
    new T.Mesh(surface.g, tissue(wall ? 0xb64c41 : 0xb4555c, wall ? "muscle" : "mucosa", 0.31, 0.13, 0.083)),
    parent,
  );
  let previous = -1;
  return (cut: number) => {
    if (cut === previous) return;
    previous = cut;
    cover.visible = cut < 0.9999;
    if (!cover.visible) return;
    for (let i = 0; i <= surface.rows; i++) {
      const u = i / surface.rows;
      for (let j = 0; j <= surface.columns; j++) {
        const v = j / surface.columns,
          k = i * (surface.columns + 1) + j;
        const edge = 2 * cut - 1 + 0.016 * sin(12 * v) * sin(pi * cut);
        const x = halfWidth * (edge + u * (1 - edge));
        const y = (wall ? lip : 0) + v * (wall ? 2.91 : 3.14) * toward;
        const wobble = 0.043 * sin(3.2 * x + v * 6) * sin(17 * v) + 0.017 * cos(8 * x + 3 * v);
        const z = end + wobble + 0.14 * Math.exp(-((u / 0.025) ** 2)) + 0.036 * cos(2.23 * x);
        surface.points.setXYZ(k, x, y, z);
        const light = 0.76 + 0.19 * sin(7 * v + 3 * x) + 0.16 * noise(i * 16 + j);
        surface.color.setXYZ(k, light, light * 0.84, light * 0.93);
      }
    }
    surface.finish();
    surface.g.boundingSphere = null;
  };
}

export function pleuralSection(): InteriorScene {
  const scene = diorama(),
    shared = new T.Group(),
    upper = new T.Group(),
    lower = new T.Group(),
    spongy = new T.Group();
  scene.group.add(shared);
  shared.add(upper, lower);
  lower.add(spongy);
  spongy.position.y = -lip;
  chest(scene, upper);
  parenchyma(scene, spongy);
  lining(scene, upper, 1);
  lining(scene, lower, -1);
  const slide = film(scene, shared);
  const top = facing(scene, upper, true),
    bottom = facing(scene, spongy, false);
  scene.group.rotation.set(0.065, -0.074, 0.034);
  return {
    ...scene,
    update(frame, _dt, breath, target, opening) {
      const move = pleuralMotion(breath, frame.tidal);
      shared.position.y = move.lift - 0.4;
      upper.position.x = move.wall;
      lower.position.x = move.lung;
      spongy.scale.y = move.stretch;
      slide(move.wall, move.lung);
      top(opening);
      bottom(opening);
      scene.focus(target);
    },
  };
}

// This camera rises with the patch. Only relative motion remains.
// Both monolayers face the fluid, with short projections on the wet side.
function mesothelium(scene: Scene, sign: 1 | -1) {
  const cells = new T.Group();
  scene.group.add(cells);
  const tissueName = sign > 0 ? "parietal" : "visceral";
  const seeds: XY[] = [];
  const base = sign === 1 ? 4000 : 1100;
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 10; j++) {
      const n = base + i * 10 + j;
      seeds.push([(i - 8) * 2.1 + 1.38 * (noise(n) - 0.5), 2.9 - j * 1.96 + 1.37 * (noise(n + 321) - 0.5)]);
    }
  const patches: T.BufferGeometry[] = [];
  const tufts: T.Matrix4[] = [];
  const cell = new T.Object3D();
  const color = sign === 1 ? 0xc1744a : 0xa84459;
  const surface = (x: number, z: number) =>
    sign *
      (1.55 +
        0.123 * sin(x * 1.31 + z * 0.77) +
        0.07 * cos(2.27 * z - 0.36 * x) +
        0.024 * sin(x * 6 + 1.24 * z)) +
    0.1 * sin(0.4 * x + 0.43 * z);
  seeds.forEach(([x, z], i) => {
    const edges = space(seeds, x, z, 18, -16, 4);
    const patch = sheet(edges.length * 4, 8);
    const shade = 0.67 + 0.36 * noise(i + 52 + base);
    const size = 0.117 + 0.11 * noise(i + 81 + base);
    const height = (u: number, v: number, t: number) => {
      const high = Math.exp(-(((u - x) * 0.96) ** 2 + ((v - z) * 1.22) ** 2));
      return (
        surface(u, v) -
        sign * ((size * high + 0.092 + 0.041 * sin(5 * v - 3 * u) * cos(u * 8)) * (1 - t ** 16))
      );
    };
    for (let j = 0; j <= patch.rows; j++) {
      const n = Math.floor(j / 4) % edges.length;
      const a = edges[n],
        b = edges[(n + 1) % edges.length];
      const f = (j % 4) / 4;
      const ex = a[0] + (b[0] - a[0]) * f,
        ez = a[1] + (b[1] - a[1]) * f;
      for (let k = 0; k <= patch.columns; k++) {
        const index = j * (patch.columns + 1) + k;
        const t = 1 - (1 - k / patch.columns) ** 1.43;
        const u = x * (1 - t) + ex * t,
          v = z * (1 - t) + ez * t;
        patch.points.setXYZ(index, u, height(u, v, t), v);
        const c = shade * (1 - 0.57 * t ** 28 + 0.07 * cos(7 * u + 8 * v));
        patch.color.setXYZ(index, c, c * (0.83 + 0.2 * t), c * (0.96 - 0.23 * t));
      }
      if (Math.abs(x) > 12 || z > 1.92 || z < -11.7) continue;
      for (let m = 0; m < 5; m++) {
        const code = base + 431 * i + 7 * j + m;
        const t = Math.sqrt(noise(327 + code)) * 0.973;
        const u = x * (1 - t) + ex * t,
          v = z * (1 - t) + ez * t;
        const len = 0.049 + 0.112 * noise(551 + code);
        cell.position.set(u, height(u, v, t) + sign * 0.054, v);
        cell.scale.setScalar(0.008 + 0.011 * noise(328 + code));
        cell.scale.y = len + 0.054;
        cell.rotation.set(
          0.52 * (noise(641 + code) - 0.5),
          0,
          (sign === 1 ? pi : 0) + 0.34 * sin(v * 1.24 + u) + 0.41 * (noise(773 + code) - 0.5),
        );
        cell.updateMatrix();
        tufts.push(cell.matrix.clone());
      }
    }
    patch.finish();
    patches.push(patch.g);
  });
  const m = tissue(color, "mucosa", 0.346, 3.93, 0.065);
  const compile = m.onBeforeCompile;
  m.customProgramCacheKey = () => "mesothelium";
  m.onBeforeCompile = (s, r) => {
    compile.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float edge=1.-abs(dot(normalize(vViewPosition),normal));
    vec2 wave=posLocal.xz+medium*.18;
    float granules=tissueField(posLocal*18.+vec3(speck*.32));
    float crease=abs(sin(9.*wave.x+2.35*sin(3.4*wave.y)+medium*3.)+sin(7.*wave.y+1.7*sin(4.*wave.x)+pores*2.2));
    float glint=(1.-smoothstep(0.,.18,crease))*(.68+.3*granules);
    outgoingLight*=vec3(.66,.77,.87)*(.44+.78*granules+.29*speck+.27*glint);
    outgoingLight+=vec3(.12,.35,.41)*edge*edge+vec3(.06,.096,.12)*glint;
    outgoingLight=mix(outgoingLight,vec3(.013,.082,.105),min(.49,.036*length(vViewPosition)));
    #include <opaque_fragment>
    `,
    );
  };
  scene.add(tissueName, new T.Mesh(merged(patches), m), cells);
  const filament = new T.CapsuleGeometry(1, 0.01, 2, 5).scale(1, 0.498, 1).translate(0, 0.5, 0);
  const brush = scene.add(
    "tips",
    new T.InstancedMesh(
      filament,
      new T.MeshStandardMaterial({
        color: sign === 1 ? 0xc48963 : 0xc5747e,
        roughness: 0.356,
      }),
      tufts.length,
    ),
    cells,
  );
  tufts.forEach((matrix, i) => brush.setMatrixAt(i, matrix));
  return cells;
}
export function wetPleura(): InteriorScene {
  const scene = diorama(),
    upper = mesothelium(scene, 1),
    lower = mesothelium(scene, -1);
  const film = scene.add(
    "film",
    new T.Mesh(
      new T.SphereGeometry(22, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: `varying vec3 fluid;void main(){fluid=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 fluid;
      void main(){
        vec3 p=normalize(fluid);
        float v=p.y+.008*sin(p.x*16.+p.z*7.)+.015*sin(7.*p.x);
        float glow=.57+.42*sin(p.x*3.-p.z);
        vec3 blue=vec3(.007,.062,.089)+vec3(.014,.121,.154)*glow*exp(-v*v*315.);
        gl_FragColor=vec4(blue,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      }),
    ),
  );
  const background = new Set<T.Material>([film.material]);
  const light = new T.PointLight(0xa4e7ff, 4.3, 9, 1.69);
  light.position.set(0, 0.03, -1);
  const back = new T.PointLight(0x78dce6, 10, 9, 1.7);
  back.position.set(-2, 0.1, -5.4);
  scene.group.add(light, back);
  return {
    ...scene,
    update(frame, _dt, breath, target) {
      const move = pleuralMotion(breath, frame.tidal);
      upper.position.x = move.wall * 2.24;
      lower.position.x = move.lung * 2.24;
      scene.focus(target, background);
    },
  };
}
