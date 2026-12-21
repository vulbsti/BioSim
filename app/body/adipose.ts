import * as T from "three";
import { channel, disc, scatter, smallBall, spot } from "./cells";
import { v3, sin, cos, diorama, pi, tissue, sat, noise, smooth, type InteriorScene } from "./tissue";
import { fatState } from "./lipids";
import { adipocytes, adipocyte } from "./adipocytes";

// Enlarged cut through a cluster of white adipocytes. The membrane and
// nucleus surround an existing droplet. A scaled surface band shows only
// this meal's contribution. Local geometry never sets the measured amount.
export function adiposeScene(): InteriorScene {
  const scene = diorama(),
    { group, focus, pick, add, dispose } = scene;
  const wall = tissue(0xf9b094, "mucosa", 0.38, 0.41);
  const gain = { value: 0 };
  function oilMaterial() {
    const lipid = tissue(0xf5e0a0, "fluid", 0.34, 0.32, 0.054);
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
    float lip=surfaceUV.x+.046*(medium-.5)+.032*(pores-.5);
    float start=1.02-.42*gain;
    float meal=smoothstep(start-.021,start+.024,lip)*smoothstep(.0,.065,gain);
    vec3 amber=vec3(.89,.205,.013)*(.7+.38*medium+.22*speck);
    diffuseColor.rgb*=1.-.26*smoothstep(.77,1.,surfaceUV.x);
    diffuseColor.rgb=mix(diffuseColor.rgb,amber,.91*meal);
    diffuseColor.rgb+=vec3(.82,.44,.09)*exp(-1800.*pow(abs(lip-start),2.))*smoothstep(.0,.14,gain);
  `,
        );
    };
    return lipid;
  }
  const droplets = new Set<T.Material>();
  const branches: T.CatmullRomCurve3[] = [];
  const path = (t: number) =>
    v3(-109 + 218 * t, 26 + 3.3 * sin(14 * t) - 2.4 * cos(24 * t), 27 + 1.4 * sin(8 * t));
  const nuclei = scatter(
    scene,
    "cell",
    new T.SphereGeometry(1, 20, 14),
    tissue(0x9e4869, "vessel", 0.43, 8),
    adipocytes.length,
  );
  const specks = scatter(
    scene,
    "cell",
    smallBall(),
    tissue(0x723349, "vessel", 0.53, 5),
    adipocytes.length * 18,
  );
  const edges = scatter(
    scene,
    "cell",
    smallBall(),
    tissue(0xf4b080, "vessel", 0.41),
    adipocytes.length * 114,
  );
  for (const [index, c] of adipocytes.entries()) {
    const { wall: wrap, oil, rim, nucleus: a } = adipocyte(c);
    const { x, y, z, seed } = c;
    if (seed === 32 || seed === 33 || seed === 31) {
      // A thin capillary curves through the gaps between fat cells.
      // Its ends turn down beneath the section rather than ending on oil.
      const side = seed === 31 ? -1 : 1;
      const seam = Array.from({ length: 32 }, (_, j) => {
        const angle = pi / 2 - (side * 3.78 * j) / 31;
        const { r, height } = rim(angle);
        return v3(x + (r + 1.02) * cos(angle), y + (r + 1.02) * sin(angle), z + height + 1.69);
      });
      const inlet = path((seam[0].x + 109) / 218);
      const outlet = seam.at(-1)!.clone();
      const curve = new T.CatmullRomCurve3([
        inlet,
        inlet.clone().lerp(seam[0], 0.72),
        ...seam,
        outlet.clone().add(v3(-2 * side, 1, -6)),
        outlet.add(v3(0, -1, -26)),
      ]);
      branches.push(curve);
    }
    const lipid = oilMaterial();
    droplets.add(lipid);
    const envelope = add("cell", new T.Mesh(wrap, wall));
    envelope.position.set(x, y, z);
    const film = add("droplet-" + (index + 1), new T.Mesh(oil, lipid));
    film.position.copy(envelope.position);
    const { r, height } = rim(a);
    const nx = x + (r - 2.45) * cos(a),
      ny = y + (r - 2.45) * sin(a);
    const axis = a + pi / 2,
      nz = z + height + 1.34;
    nuclei.put(nx, ny, nz, 6.7, 2.05, 1.64, axis, 0.18);
    for (let i = 0; i < 18; i++) {
      const t = (noise(seed * 38 + i) - 0.5) * 11.4;
      const v = 1.45 * sin(23 * i + seed) * Math.sqrt(1 - (t / 6.7) ** 2);
      specks.put(
        nx + cos(axis) * t + v * cos(a),
        ny + sin(axis) * t + v * sin(a),
        nz + 1.14,
        0.19 + 0.26 * noise(seed + i),
      );
    }
    for (let i = 0; i < 114; i++) {
      const t = 2 * pi * noise(seed * 96 + i * 1.4);
      const q = rim(t),
        d = q.r - 0.3 - 1.21 * noise(i + seed);
      if (q.pocket > 0.53) continue;
      edges.put(
        x + d * cos(t),
        y + d * sin(t),
        z + q.height + 0.64 + noise(i + seed),
        0.48 + noise(i * 2.31 + seed),
        0.18 + noise(8 * i + seed) * 0.24,
        0.32,
        t + pi / 2,
      );
    }
  }
  nuclei.end();
  specks.end();
  edges.end();
  const cells = channel(scene, "blood", path, 10, 23);
  const collagen = tissue(0xac3f42, "vessel", 0.36, 1.2);
  const smallFlow = scatter(
    scene,
    "blood",
    disc(12),
    tissue(0xda3432, "fluid", 0.31, 4),
    branches.length * 16,
  );
  for (const curve of branches) add("blood", new T.Mesh(new T.TubeGeometry(curve, 93, 1.53, 9), collagen));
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
      focus(target, target === "reserve" ? droplets : undefined);
      const q = fatState(f);
      gain.value = q.deposit;
      cycle = (cycle + 0.21 * dt) % 3;
      cells(cycle / 3);
      for (const curve of branches)
        for (let j = 0; j < 16; j++) {
          const t = (cycle / 3 + (j + 0.27 * noise(9 * j)) / 16) % 1;
          const p = curve.getPointAt(t);
          const d = curve.getTangentAt(t);
          const size = 1.21 * smooth(0, 0.12, t) * (1 - smooth(0.87, 1, t));
          smallFlow.put(
            p.x,
            p.y,
            p.z + 0.97,
            1.38 * size,
            0.84 * size,
            0.91 * size,
            Math.atan2(d.y, d.x),
            1.2 + 0.32 * sin(17 * j + 3 * t),
          );
        }
      smallFlow.end();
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
