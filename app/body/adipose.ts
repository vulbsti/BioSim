import * as T from "three";
import { channel, scatter, cell, smallBall, spot } from "./cells";
import { v3, sin, cos, diorama, pi, tissue, sat, noise, smooth, type InteriorScene } from "./tissue";
import { fatState } from "./lipids";

// Enlarged cut through a cluster of white adipocytes. The membrane and
// nucleus surround an existing droplet. A scaled surface band shows only
// this meal's contribution. Local geometry never sets the measured amount.
export function adiposeScene(): InteriorScene {
  const scene = diorama(),
    { group, focus, pick, add, dispose } = scene;
  const wall = tissue(0xe99475, "mucosa", 0.38, 5);
  const lipid = tissue(0xf4d98e, "fluid", 0.26, 5, 0.028);
  const gain = { value: 0 };
  const base = lipid.onBeforeCompile;
  lipid.customProgramCacheKey = () => "meal-fat-layer";
  lipid.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    shader.uniforms.gain = gain;
    shader.fragmentShader =
      "uniform float gain;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    // Amplified rim on the oil droplet. The tracer is not a fill height.
    float band=length(posLocal.xy);
    float layer=band+.04*sin(posLocal.y*11.)+.14*(medium-.5);
    float meal=smoothstep(.985-.295*gain,1.04-.20*gain,layer)*smoothstep(.0,.12,gain);
    diffuseColor.rgb=mix(diffuseColor.rgb, vec3(1.,.255,.018)*(.82+.36*medium),meal);
    diffuseColor.rgb+=vec3(.25,.15,.025)*exp(-340.*pow(abs(layer-.96+.26*gain),2.))*smoothstep(.0,.13,gain);
  `,
      );
  };
  const body = cell(4);
  function droplet(seed: number) {
    const mesh = new T.SphereGeometry(1, 48, 32),
      vertices = mesh.getAttribute("position");
    const p = v3();
    for (let k = 0; k < vertices.count; k++) {
      p.fromBufferAttribute(vertices, k);
      const a = Math.atan2(p.y, p.x);
      const radius =
        1 +
        0.046 * cos(a * 3 + seed) * (1 - p.z * p.z) +
        0.021 * sin(p.x * 9 + p.y * 5) * cos(p.y * 8 + seed);
      vertices.setXYZ(k, p.x * radius, p.y * radius, p.z + (p.x * 0.032 + p.y * 0.038) * cos(a + seed));
    }
    mesh.computeVertexNormals();
    return mesh;
  }
  const nuclei = scatter(
    scene,
    "cell",
    new T.SphereGeometry(1, 18, 12),
    tissue(0x99465d, "vessel", 0.49, 6),
    20,
  );
  const edges = scatter(scene, "cell", smallBall(), tissue(0xeb9171, "vessel", 0.31), 1250);
  const lids = scatter(scene, "reserve", smallBall(), spot(0xffdf98, 0.12), 550);
  for (let j = -1; j <= 1; j++) {
    for (let i = -2; i <= 2; i++) {
      const seed = 25 + j * 5 + i * 1.1;
      const x = i * 63 + (j === 0 ? 0 : 31),
        y = -16 + 59 * j + 6 * sin(seed),
        z = j === 0 ? -2 : -17;
      const size = 30 + 5 * noise(seed),
        angle = sin(seed) * 0.31;
      const envelope = add("cell", new T.Mesh(body, wall));
      envelope.position.set(x, y, z);
      envelope.scale.set(size + 2, 33, 26);
      envelope.rotation.z = angle;
      const pool = add("reserve", new T.Mesh(droplet(seed), lipid));
      pool.position.set(x, y + 1, z + 8);
      pool.scale.set(size * (0.91 + 0.036 * cos(seed)), 27 + 2.8 * sin(seed), 13 + 2 * noise(seed));
      pool.rotation.z = 0.08 * cos(seed);
      const axis = -1.35 + 1.36 * cos(seed);
      const nx = x + cos(axis) * (size - 2),
        ny = y + sin(axis) * 29;
      nuclei.put(nx, ny, z + 13, 8.1, 2.97, 3.2, axis + pi / 2, 0.2);
      for (let n = 0; n < 72; n++) {
        const a = (n / 72) * 2 * pi,
          r = 0.965 + 0.025 * noise(n * 5 + seed);
        edges.put(
          x + r * (size + 1.6) * cos(a),
          y + 32 * r * sin(a),
          z + 8 + 0.98 * cos(4 * a + seed),
          1.65,
          0.32 + noise(n * 11 + seed) * 0.62,
          0.5,
          a + pi / 2,
        );
      }
      for (let n = 0; n < 30; n++) {
        const a = 2 * pi * noise(n + seed),
          r = 0.88 + 0.081 * noise(seed * 3 + n * 1.26);
        lids.put(
          x + size * 0.813 * r * cos(a),
          y + 25.8 * r * sin(a),
          z + 12.9,
          0.28 + 0.68 * noise(seed + n * 0.6),
        );
      }
    }
  }
  nuclei.end();
  edges.end();
  lids.end();
  const path = (t: number) =>
    v3(-109 + 218 * t, 26 + 3.3 * sin(14 * t) - 2.4 * cos(24 * t), 27 + 1.4 * sin(8 * t));
  const cells = channel(scene, "blood", path, 10, 23);
  const collagen = tissue(0xa9474a, "vessel", 0.32);
  for (const side of [-1, 1]) {
    const path2 = new T.CatmullRomCurve3([
      path(0.5 + side * 0.178),
      v3(32 * side, 10, 10),
      v3(31 * side, -12, 9),
      v3(35 * side, -35, 6),
      v3(52 * side, -49, 2),
      v3(99 * side, -44, 0),
    ]);
    add("blood", new T.Mesh(new T.TubeGeometry(path2, 45, 1.5, 10), collagen));
  }
  const enzyme = scatter(scene, "lipase", smallBall(), spot(0x4abcd1, 0.14), 78);
  const packages = scatter(scene, "cargo", new T.SphereGeometry(1, 15, 12), spot(0xffe6a8, 0.3), 30);
  const coat = scatter(scene, "cargo", smallBall(), spot(0xcda670, 0.11), 400);
  const fatty = scatter(scene, "uptake", smallBall(), spot(0xf9aa28, 0.28), 550);
  const count = 9;
  const stations = Array.from({ length: count }, (_, j) => {
    const t = 0.107 + 0.097 * j;
    const lip = path(t);
    lip.y -= 7.4;
    lip.z += 1.35;
    for (let k = 0; k < 6; k++)
      enzyme.put(
        lip.x + 1.43 * cos(k * 2.18),
        lip.y + 0.79 * sin(k) + 0.31 * k,
        lip.z + sin(k * 2.18),
        1.12,
        1.41,
        1.11,
        k,
      );
    return { lip, t };
  });
  enzyme.end();
  let cycle = 0;
  return {
    group,
    pick,
    dispose,
    update(f, dt, _breath, target) {
      focus(target);
      const q = fatState(f);
      gain.value = q.deposit;
      cycle = (cycle + 0.21 * dt) % 3;
      cells(cycle / 3);
      for (const [i, { t, lip }] of stations.entries()) {
        const v = (cycle + noise(i * 7.17 + 2)) % 1;
        const u = t + (v - 0.57) * 0.17;
        const receptor = smooth(0.2, 0.56, v) * (1 - smooth(0.63, 0.86, v));
        const p = path(u);
        p.y -= 1.4 + 2.7 * receptor;
        p.z += 2;
        const density = sat(q.delivered * count - ((i * 5 + 2) % count) * 0.74);
        const radius =
          (3.2 - 1.94 * smooth(0.49, 0.73, v)) * density * smooth(0, 0.12, v) * (1 - smooth(0.85, 1, v));
        if (radius > 0.01) {
          packages.put(p.x, p.y, p.z, radius);
          for (let j = 0; j < 13; j++) {
            const a = j * 2.4 + v * 3.6;
            coat.put(
              p.x + radius * 0.85 * cos(a),
              p.y + radius * 0.85 * sin(a),
              p.z + 0.38 * radius,
              radius * 0.23,
            );
          }
        }
        for (let j = 0; j < 3; j++) {
          const portion = (v + 0.46 - j * 0.083 + 1) % 1;
          const to = smooth(0.01, 0.95, portion);
          const size = density * sat(q.storing * 2.6) * Math.min(1, portion * 11, (1 - portion) * 7);
          if (size < 0.01) continue;
          const x = lip.x + (j - 1) * 6 * to + 1.8 * sin(9 * to + j),
            y = lip.y - 25 * to,
            z = lip.z - 13 * to;
          fatty.put(x, y, z, 1.45 * size);
          for (let k = 1; k < 6; k++)
            fatty.put(x + 0.8 * sin(k * 1.13 + 6 * to), y + k * 0.91, z + 0.47 * k, 0.63 * size);
        }
      }
      packages.end();
      coat.end();
      fatty.end();
    },
  };
}
