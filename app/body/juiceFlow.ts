import * as T from "three";
import { noise, pi, sin, cos, sheet, tissue, v3 } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";

// The visible boundary of the gel. The two examples and the fine
// streamlines above it use this surface at the current replay instant.
export function gelLevel(x: number, z: number, t: number) {
  const r = 0.09 * x - 3.75 * t;
  const rising = Math.max(0, -z - 24);
  return (
    -21.4 +
    0.0057 * rising * rising +
    2.48 * sin(r + 0.75 * cos(z * 0.122)) +
    0.97 * cos(0.14 * z - 0.085 * x + 2.34 * t) +
    0.47 * sin(0.47 * x - 0.36 * z - 0.65 * t)
  );
}
export function juiceFlow(s: Section) {
  const gel = sheet(123, 171),
    back = sheet(85, 121);
  const coat = tissue(0xbe604c, "mucosa", 0.213, 0.66, 0.029);
  const wet = tissue(0xe4bc82, "edge", 0.14, 0.57, 0.014);
  wet.transparent = true;
  wet.opacity = 0.43;
  wet.depthWrite = false;
  s.add("gel", new T.Mesh(gel.g, coat));
  const film = s.add("gel", new T.Mesh(gel.g, wet));
  film.position.y = 1.45;
  const wall = tissue(0x934b35, "mucosa", 0.42, 0.38, 0.185);
  const wave = { value: 0 };
  for (const mat of [wall, coat, wet]) {
    const compile = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => "gastric-liquid-light";
    mat.onBeforeCompile = (sh, renderer) => {
      compile.call(mat, sh, renderer);
      sh.uniforms.currentWave = wave;
      sh.fragmentShader =
        "uniform float currentWave;\n" +
        sh.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
       vec3 r=.033*posLocal+vec3(-currentWave*1.8,.13*currentWave,.49*currentWave);
       float caustic=1.-smoothstep(.026,.166,abs(tissueField(r+.24*medium)-.49));
       float shade=smoothstep(-72.,11.,posLocal.z);
       diffuseColor.rgb*=.61+.28*shade+.36*caustic;
       diffuseColor.rgb=mix(vec3(.17,.062,.013),diffuseColor.rgb,.66+.32*shade);
       #include <roughnessmap_fragment>`,
        );
    };
  }
  s.add("gel", new T.Mesh(back.g, wall));
  for (let i = 0, k = 0; i <= back.rows; i++)
    for (let j = 0; j <= back.columns; j++, k++) {
      const x = 560 * (i / back.rows - 0.5),
        y = 300 * (j / back.columns - 0.5);
      const ridge = sin(0.081 * x - 0.035 * y + 0.85 * cos(0.057 * y) + 0.27 * sin(0.19 * x));
      back.points.setXYZ(k, x, y, -83 + 16 * ridge + 2.6 * sin(0.14 * y + 0.33 * x));
      const c = 0.55 + 0.23 * ridge - 0.18 * Math.abs(y / 110);
      back.color.setXYZ(k, c, c * 0.85, c * 0.79);
    }
  back.finish();
  // Long folds in the mucin layer ride on the same waves. Their profile
  // stays registered when a visitor rewinds the current.
  const threads = sheet(106, 44);
  const mesh = new T.BufferGeometry();
  const point = threads.points,
    colors = threads.color;
  mesh.setAttribute("position", point);
  mesh.setAttribute("color", colors);
  const edges: number[] = [];
  for (let i = 0; i <= threads.rows; i++)
    for (let j = 1; j <= threads.columns; j++) {
      const to = i * (threads.columns + 1) + j;
      edges.push(to - 1, to);
    }
  mesh.setIndex(edges);
  const linePaint = new T.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  });
  const line = new T.LineSegments(mesh, linePaint);
  line.frustumCulled = false;
  line.raycast = () => {};
  film.add(line);
  const haze = tissue(0xffcf85, "fluid", 0.25, 3, 0.04);
  haze.transparent = true;
  haze.opacity = 0.39;
  haze.depthWrite = false;
  const drift = scatter(s, "juice", smallBall(), haze, 430);
  const small = tissue(0xffdfaa, "fluid", 0.21, 1.69, 0.012);
  small.opacity = 0.22;
  small.transparent = true;
  small.depthWrite = false;
  const liquid = scatter(s, "juice", new T.SphereGeometry(1, 12, 7), small, 118);
  function draw(t: number, load: number, edge: number) {
    wave.value = t;
    for (let i = 0, k = 0; i <= gel.rows; i++)
      for (let j = 0; j <= gel.columns; j++, k++) {
        const x = (j / gel.columns - 0.5) * 380,
          z = -115 + ((115 + edge) * i) / gel.rows,
          y = gelLevel(x, z, t);
        gel.points.setXYZ(k, x, y, z);
        const warm =
          (0.76 + 0.051 * (y + 21) + 0.074 * cos(z * 0.31 + x * 0.22)) *
          Math.max(0.35, Math.min(1, (z + 80) * 0.013));
        gel.color.setXYZ(k, warm, 0.78 * warm, 0.87 * warm);
      }
    gel.finish();
    for (let i = 0, k = 0; i <= threads.rows; i++) {
      const z0 = -42 + Math.min(edge + 36, 84) * noise(i + 24.15),
        x0 = 139 * (noise(i + 3) - 0.5),
        seed = 7 * noise(i + 82);
      for (let j = 0; j <= threads.columns; j++, k++) {
        const u = j / threads.columns;
        const x = x0 + (u - 0.5) * 39 + 2.3 * sin(u * 9 + seed + 1.8 * t) + t * 5;
        const z = z0 + 3.5 * cos(i + u * 8 - t) + 2 * sin(4 * u + seed);
        point.setXYZ(
          k,
          x,
          gelLevel(x, z, t) + 0.05 + sin(pi * u) * (1.1 + 0.93 * sin(11 * u + i * 2 + t * 3)),
          z,
        );
        colors.setXYZ(k, 0.98, 0.46 + 0.34 * sin(seed), 0.37 + 0.21 * cos(seed));
      }
    }
    point.needsUpdate = true;
    colors.needsUpdate = true;
    linePaint.opacity = wet.opacity * 0.68;
    for (let i = 0; i < 430; i++) {
      const f = noise(i + 4.7),
        z = -56 + Math.min(edge + 56, 90) * noise(i + 13),
        r = noise(i + 70.54);
      const x = (noise(801 + i) - 0.66) * 226 + t * (13 + 61 * f) + 2.8 * sin(6 * t + i);
      const y = gelLevel(x, z, t) + 4 + 75 * f;
      const w = (0.068 + 0.33 * r * r) * (0.71 + 0.35 * load);
      drift.put(x, y, z, w * (1.43 + 1.29 * f), w * 0.8, w, 0.13 * cos(i + 6 * t));
      if (i < 118)
        liquid.put(
          x - 7,
          y + 2,
          z,
          2.72 + 0.67 * sin(t * 3 + i),
          0.12 + 0.09 * r,
          0.38,
          0.19 * sin(i + 7 * t),
        );
    }
    liquid.end();
    drift.end();
  }
  return {
    draw,
    dispose() {
      mesh.dispose();
      linePaint.dispose();
      threads.g.dispose();
    },
  };
}
