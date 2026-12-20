import * as T from "three";
import { type Section, channel, smallBall, scatter } from "./cells";
import { diorama, type InteriorScene, tissue, sheet, pi, sin, cos, noise, v3 } from "./tissue";
import { transportSugar } from "./renalGlucose";

const length = 72;
const undulate = (x: number) => 0.43 * sin(x * 0.28) + 0.18 * cos(x * 1.24);

// Open the near half of a curved epithelium. The far half and the cells
// intersected at both cut edges remain in place as the wall opens.
function lining(scene: Section) {
  const layers = [sheet(106, 55), sheet(106, 46), sheet(106, 8), sheet(106, 8)];
  const far = sheet(125, 56),
    brush = sheet(125, 48);
  const face = tissue(0xb95b4b, "mucosa", 0.52, 0.86, 0.34);
  const border = tissue(0xbd7858, "mucosa", 0.43, 1.42, 0.26);
  const lower = tissue(0xeab18a, "edge", 0.37, 0.89);
  const outer = tissue(0xb26151, "muscle", 0.4, 0.9, 0.24);
  const edge = tissue(0xdc976a, "mucosa", 0.43, 0.68);
  const surfaces = layers.map((s, i) =>
    scene.add(i === 0 ? "brush" : "cell", new T.Mesh(s.g, [border, outer, edge, edge][i])),
  );
  scene.add("cell", new T.Mesh(far.g, face));
  scene.add("brush", new T.Mesh(brush.g, lower));
  const map = (s: typeof far, a: number, b: number, side: number) => {
    for (let i = 0; i <= s.rows; i++) {
      const x = length * (i / s.rows - 0.5);
      for (let j = 0; j <= s.columns; j++) {
        const u = j / s.columns,
          theta = side === 2 ? a : side === 3 ? b : a + u * (b - a);
        const depth = side === 0 ? 0 : side === 1 ? 1 : u;
        const k = i * (s.columns + 1) + j;
        const f = 0.59 * sin(x * 0.52 + theta) + 0.27 * sin(8 * theta + x * 0.42);
        const grooves = Math.pow(Math.abs(sin((x * pi) / 10.25 + 0.07 * sin(13 * theta))), 12);
        const r = 14 + 13.37 * depth + 0.44 * f + 0.46 * grooves;
        s.points.setXYZ(k, x, 15 - r * cos(theta) + undulate(x), r * sin(theta));
        const shade = 0.95 - 0.21 * grooves + 0.08 * f + 0.08 * noise(k);
        s.color.setXYZ(k, shade, shade, shade);
      }
    }
    s.finish();
  };
  map(far, -pi, 0, 1);
  map(brush, -pi, 0, 0);
  let prev = -1;
  return (opening: number) => {
    if (opening === prev) return;
    prev = opening;
    const a = opening * pi;
    for (let i = 0; i < 4; i++) {
      surfaces[i].visible = opening < 0.999;
      if (surfaces[i].visible) map(layers[i], a, pi, i);
    }
  };
}

function section(scene: Section, upper: boolean) {
  const seed = upper ? 38 : 11;
  const root = new T.Group();
  if (upper) {
    root.rotation.z = pi;
    root.position.set(0, 30, 0);
  }
  scene.group.add(root);
  function add(id: string, g: T.BufferGeometry, m: T.Material, n: number) {
    const s = scatter(scene, id, g, m, n);
    root.add(s.mesh);
    return s;
  }
  const nuclei = add("cell", new T.SphereGeometry(1, 22, 16), tissue(0x784668, "vessel", 0.36, 1.5), 7);
  const specks = add("cell", smallBall(), tissue(0xb38292, "vessel", 0.38, 2), 190);
  const mitochondria = add(
    "cell",
    new T.CapsuleGeometry(0.47, 1.9, 4, 10),
    tissue(0xb5483c, "vessel", 0.39, 2),
    120,
  );
  const ridges = add(
    "cell",
    new T.CapsuleGeometry(0.22, 3.5, 4, 7),
    tissue(0xb36c55, "vessel", 0.42, 2),
    140,
  );
  const bulbs = add(
    "brush",
    new T.CapsuleGeometry(0.17, 1.62, 3, 6),
    tissue(0xe7a866, "vessel", 0.34, 2),
    1450,
  );
  const wall = add("cell", new T.SphereGeometry(1, 20, 14), tissue(0xc57859, "vessel", 0.41, 1.33), 7);
  const base = sheet(120, 18);
  scene.add("cell", new T.Mesh(base.g, tissue(0xc08259, "edge", 0.49, 1.17)), root);
  for (let i = 0; i <= base.rows; i++) {
    const x = (i / base.rows - 0.5) * length;
    for (let j = 0; j <= base.columns; j++) {
      const t = j / base.columns;
      const f = 0.51 * sin(x * 0.61 + 0.9 * cos(t * 6)) + 0.21 * sin(1.4 * x + 2 * t);
      const z =
        -0.49 +
        1.39 * Math.pow(sin(pi * t), 0.41) +
        0.25 * f -
        0.47 * Math.pow(Math.abs(sin(0.306 * x + 0.06 * sin(t * 15))), 14);
      const k = i * (base.columns + 1) + j;
      base.points.setXYZ(k, x, -12.5 + 13.55 * t + undulate(x) + 0.38 * f, z);
      const shade = 0.78 + 0.13 * noise(k) + 0.19 * f;
      base.color.setXYZ(k, shade, shade, shade);
    }
  }
  base.finish();
  for (let j = -3; j <= 3; j++) {
    const x = j * 10.25 + 0.63 * sin(seed + j * 2);
    const q = noise(seed + j);
    wall.put(x, -5.9, -3.5, 5.45, 7.05, 3.8, 0.049 * sin(x));
    const cx = x + (!upper && j === 0 ? -2.12 : 0.8 * cos(j)),
      cy = -5.47 + 1.07 * sin(j + seed);
    nuclei.put(cx, cy, 1.11, 1.73 + 0.52 * q, 2.26 + 0.56 * noise(seed + j + 94), 1.15, 0.72 * sin(x * 3.5));
    for (let k = 0; k < 18; k++) {
      const u = k * 2.394 + j * 2;
      const r = Math.sqrt(noise(k + 21 * j + 31));
      const c = 0.11 + 0.25 * noise(k + j);
      specks.put(cx + 1.8 * r * cos(u), cy + 2.29 * r * sin(u), 2.19 - 0.49 * r * r, c, c * 0.8, c * 0.93);
    }
    for (let k = 0; k < 15; k++) {
      const n = 53 + k + 35 * j + seed;
      const a = x + 9.88 * (noise(n) - 0.5);
      if (!upper && Math.abs(a) < 4.81) continue;
      mitochondria.put(
        a,
        -8.8 - 1.69 * noise(5 * n),
        1.18,
        0.58 + 0.6 * noise(41 * n),
        0.6 + 0.62 * noise(n + 8),
        0.81,
        0.34 * sin(n),
      );
      ridges.put(
        x + (k - 7) * 0.65,
        -11.3 + undulate(x),
        0.56,
        0.61,
        0.64 + 0.4 * noise(n),
        0.86,
        0.09 * sin(n),
      );
    }
  }
  // A continuous carpet follows the curved luminal surface into the back
  // of the section. The first row leaves a gap at the enlarged carrier.
  for (let i = 0; i < 179; i++)
    for (let j = 0; j < 8; j++) {
      const k = seed + 8 * i + j;
      const x = length * ((i + 0.6 * noise(k)) / 179 - 0.5),
        a = (j * 0.45 + 0.22 * noise(81 * k)) / 14;
      if (!upper && Math.abs(x + 1.65) < 2.41 && j < 5) continue;
      const len = 0.62 + 0.87 * noise(2 * k);
      const y = 15 - (14 - 0.78 * len) * cos(a) + undulate(x) + 0.27 * sin(0.7 * x);
      bulbs.put(x, y, -13 * sin(a) + 0.57, 0.91, len, 0.9, 0.21 * sin(2 * k), a + 0.14 * cos(k));
    }
  const partition = tissue(0x8e4434, "vessel", 0.46, 1.7);
  const membrane = tissue(0xec955f, "vessel", 0.38, 1.4);
  for (let j = -3; j <= 2; j++) {
    const pts = Array.from({ length: 18 }, (_, i) => {
      const u = i / 17,
        x = 10.25 * (j + 0.5) + 0.39 * sin(14 * u + j) + 0.27 * cos(24 * u + 2 * j);
      return v3(x, -12.5 + 13.58 * u + undulate(x), 0.48 + 0.15 * cos(16 * u + j));
    });
    scene.add(
      "cell",
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 42, 0.18, 6), partition),
      root,
    );
  }
  for (const base of [false, true]) {
    const pts = Array.from({ length: 155 }, (_, i) => {
      const x = (i / 154 - 0.5) * length;
      return v3(x, (base ? -12.5 : 1) + undulate(x) + 0.31 * sin(x * 0.61) + 0.17 * sin(x * 1.44), 0.33);
    });
    scene.add(
      "cell",
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 264, base ? 0.31 : 0.21, 8), membrane),
      root,
    );
  }
  for (const item of [wall, nuclei, specks, ridges, mitochondria, bulbs]) item.end();
}

function lumen(scene: Section) {
  const fluid = sheet(91, 44);
  for (let i = 0; i <= fluid.rows; i++)
    for (let j = 0; j <= fluid.columns; j++) {
      const u = i / fluid.rows,
        v = j / fluid.columns,
        theta = pi * v;
      fluid.points.setXYZ(
        i * (fluid.columns + 1) + j,
        (u - 0.5) * length,
        15 - 12.6 * cos(theta),
        -11.97 * sin(theta),
      );
    }
  fluid.finish();
  const m = tissue(0x377f9b, "fluid", 0.25, 0.42, 0.051);
  const phase = { value: 0 };
  const layer = m.onBeforeCompile;
  m.customProgramCacheKey = () => "tubular-fluid";
  m.onBeforeCompile = (s, r) => {
    layer(s, r);
    s.uniforms.phase = phase;
    s.fragmentShader =
      "uniform float phase;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
   #include <roughnessmap_fragment>
   float forward=surfaceUV.x-phase;
   float line=surfaceUV.y*74.+1.8*sin(17.*forward+surfaceUV.y*27.)+.49*sin(64.*forward);
   float light=pow(.5+.5*cos(line),9.)*(.6+.4*sin(70.*forward+line));
   diffuseColor.rgb+=vec3(.028,.081,.098)*light;
   `,
      );
  };
  scene.add("brush", new T.Mesh(fluid.g, m));
  return (t: number) => {
    phase.value = t * 1.83;
  };
}

export function proximalScene(): InteriorScene {
  const scene = diorama();
  const open = lining(scene);
  section(scene, false);
  section(scene, true);
  const flow = lumen(scene);
  // Connect the basal folds to the vessel across a narrow tissue space.
  const interstitium = sheet(108, 14);
  for (let i = 0; i <= interstitium.rows; i++)
    for (let j = 0; j <= interstitium.columns; j++) {
      const u = i / interstitium.rows,
        w = j / interstitium.columns,
        x = length * (u - 0.5);
      const y = (1 - w) * (-11.51 + undulate(x)) + w * (-16.64 + 0.63 * sin(u * pi * 3.1));
      const k = i * (interstitium.columns + 1) + j;
      interstitium.points.setXYZ(k, x, y, -1.91 + 0.27 * sin(4 * x + w));
      const c = 0.75 + 0.24 * noise(k);
      interstitium.color.setXYZ(k, c, c, c);
    }
  interstitium.finish();
  scene.add("cell", new T.Mesh(interstitium.g, tissue(0x9a4449, "muscle", 0.57, 1.25)));
  const blood = channel(
    scene,
    "capillary",
    (u) => v3(length * (u - 0.5), -20.75 + 0.63 * sin(u * pi * 3.1), 0),
    5.08,
    19,
    true,
  );
  const sugar = transportSugar(scene);
  return {
    ...scene,
    update(f, _dt, _b, target, opening, t = 0.1) {
      open(opening);
      flow(t);
      blood(t * 1.43);
      sugar(t, f.filteredGlucose);
      scene.focus(target);
    },
  };
}
