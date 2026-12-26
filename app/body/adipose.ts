import * as T from "three";
import { channel, disc, scatter, smallBall } from "./cells";
import { capillaryLipase } from "./capillaryLipase";
import { capillaryPoint as path, lipaseTarget } from "./lipids";
import { v3, sin, cos, diorama, pi, tissue, noise, smooth, type InteriorScene } from "./tissue";
import { fatState } from "./lipids";
import { adipocytes, adipocyte } from "./adipocytes";

// Enlarged cut through a cluster of white adipocytes. The membrane and
// nucleus surround an existing droplet. A scaled surface band shows only
// this meal's contribution. Local geometry never sets the measured amount.
export function adiposeScene(): InteriorScene {
  const scene = diorama(),
    { group, focus, add, dispose } = scene;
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
      const branchAt = (seam[0].x + 109) / 218;
      // Join at the lower wall so no branch cuts through the open lumen.
      const inlet = path(branchAt);
      inlet.y -= 10 * (1 + 0.05 * sin(22 * branchAt));
      inlet.z -= 0.81;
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
  const cells = channel(scene, "blood", path, 10, 23, "lipase");
  const collagen = tissue(0xac3f42, "vessel", 0.36, 1.2);
  const smallFlow = scatter(
    scene,
    "blood",
    disc(12),
    tissue(0xda3432, "fluid", 0.31, 4),
    branches.length * 16,
  );
  for (const curve of branches) add("blood", new T.Mesh(new T.TubeGeometry(curve, 93, 1.53, 9), collagen));
  const enzyme = capillaryLipase(scene);
  let cycle = 0,
    close: number | undefined;
  return {
    group,
    pick(ray) {
      const hit = scene.firstHit(ray);
      return hit ? enzyme.pick(hit, close) : undefined;
    },
    dispose,
    update(f, dt, _breath, target, _opening, phase, _late, study) {
      const selected = lipaseTarget(target);
      close = study?.lipaseSite;
      const protein = target.startsWith("lipase-") && selected,
        cargo = target.startsWith("cargo-") && selected;
      focus(
        cargo ? "picked-package" : target,
        target === "reserve" ? droplets : protein ? enzyme.sites[protein - 1].members : undefined,
      );
      const q = fatState(f);
      gain.value = q.deposit;
      if (!close) cycle = (cycle + 0.21 * dt) % 3;
      const moment = close ? (phase ?? 0.465) : 0;
      const now = close ? moment : cycle;
      cells(now / 3);
      for (const curve of branches)
        for (let j = 0; j < 16; j++) {
          const t = (now / 3 + (j + 0.27 * noise(9 * j)) / 16) % 1;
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
      enzyme.draw(q, now, close, moment, cargo || undefined);
    },
  };
}
