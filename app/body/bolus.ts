import * as T from "three";
import { arrivalPoint, receiving, batches, biteId } from "./receiving";
import { portions } from "./bite";
import { noise, smooth, sin, cos, pi, sat, tissue, v3, type diorama } from "./tissue";
import type { gastricState } from "./gastric";

type Load = ReturnType<typeof gastricState>;
// A representative set of bites built from the same 19 surfaces as Chew.
// Coarse pieces carry back toward the body at closure. Smaller particles
// travel with the separate outlet stream. No particle represents a gram.
const packed = [
  // distance from the outlet, across the pool, initial bulk, first separating
  [30, 0.06, 4.3, 0.01],
  [43, -0.56, 5.5, 0.16],
  [47, 0.46, 6, 0.29],
  [59, -0.17, 7.4, 0.21],
  [66, 0.52, 5.5, 0.115],
  [60, -0.64, 6, 0.33],
  [78, 0.13, 6.7, 0.44],
  [83, -0.4, 7.2, 0.34],
  [88, 0.56, 6.2, 0.53],
  [94, -0.6, 4.4, 0.47],
  [101, 0.0, 8, 0.58],
  [110, 0.61, 6.8, 0.61],
];
// Start in the body of the stomach. As new mouthfuls come in,
// settle some closer to the outlet. Each uses its normal seat at t=0.
const arrivalOrder = [11, 9, 8, 6, 1, 5, 0, 4, 2, 10, 3, 7];
export function mouthfulAt(i: number, load: Load, phase: number) {
  const [start, across, size, when] = packed[i];
  const t = 2 * pi * (phase - 0.714 + noise(i + 32) * 0.038) + 0.017 * (start - 27);
  const drive = smooth(0.18, 0.82, load.fill);
  const away = (1 - cos(t)) * 0.5;
  const z = start + (away - 0.5) * (i === 0 ? 31 : 22) + 1.44 * sin(2 * t + i);
  const u = across + 0.16 * sin(t + i * 0.7) + 0.05 * cos(2 * t + 2 * i);
  const spread = smooth(when, when + 0.35, load.broken);
  const mass = sat((load.fill * 1.25 - 0.09 - i * 0.017) * 1.19);
  const scale =
    load.water || !load.amountVisible
      ? 0
      : size *
        mass *
        (1 - 0.45 * load.broken) *
        (0.63 + 0.37 * drive) *
        (1 - 0.26 * spread) *
        (0.52 + 0.48 * smooth(12, 32, z)) *
        (0.95 + 0.14 * noise(33 + i));
  return { z, u, spread, scale, spin: t, away };
}
export function biteAnchor(id: number, load: Load, phase: number) {
  return mouthfulAt(Math.max(0, arrivalOrder.indexOf(id - 1)), load, phase);
}
export function biteState(load: Load, id: number) {
  const slot = arrivalOrder.indexOf(id - 1);
  if (slot < 0 || !load.amountVisible || load.water) return;
  const b = mouthfulAt(slot, load, 0);
  if (b.scale < 0.39) return;
  if (b.scale < 0.96 && b.spread > 0.94) return "traces";
  return b.spread < 0.06 ? "together" : b.spread < 0.94 ? "separating" : "apart";
}
export type Mouthful = ReturnType<typeof mouthfulAt>;
type Project = (bite: Mouthful, k: number, out: T.Vector3) => number;
// The two cameras face different sides of the same load. Their surfaces
// are fitted separately. Longitudinal order, mixing and phase are shared.
export function boluses(scene: ReturnType<typeof diorama>, inside: boolean, project: Project) {
  const paint = tissue(0xffffff, "chyme", 0.38, 10.6, 0.047);
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "wetted-bread";
  paint.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float bread=smoothstep(.49,.75,.31*medium+.53*pores+.16*speck);
      float wet=.35*tissueField(q*3.68)+.65*tissueField(q*1.64);
      diffuseColor.rgb*=.8+.4*wet;
      bumpHeight-=2.32*bread;
      diffuseColor.rgb*=1.-.81*bread;
      #include <roughnessmap_fragment>`,
    );
  };
  const lit = paint.clone();
  lit.onBeforeCompile = paint.onBeforeCompile;
  lit.customProgramCacheKey = paint.customProgramCacheKey;
  const slots: number[] = [];
  const transform = new T.Matrix4(),
    tint = new T.Color();
  let selected = 0;
  const pieces = portions().map(({ g, p }, j) => {
    g.translate(-p.x, -p.y, -p.z);
    const pos = g.getAttribute("position");
    // Round the chewed edges and roughen the exposed faces.
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const f =
        1.06 -
        0.31 * Math.sqrt(x * x + y * y + z * z) +
        0.072 * sin(17 * x + 9 * z) * cos(13 * y - 11 * z) +
        0.061 * sin(22 * y + 13 * z);
      pos.setXYZ(i, f * x, f * y + 0.033 * sin(13 * x + 5 * z), f * z);
    }
    g.computeVertexNormals();
    const m = scene.add("meal", new T.InstancedMesh(g, paint, packed.length));
    m.userData.crumb = j + 1;
    const sample = scene.add("chosen-bite", new T.InstancedMesh(g, lit, 1));
    sample.visible = false;
    return { p, m, j, sample };
  });
  const motion = new T.Object3D(),
    site = v3(),
    axis = v3(),
    drag = new T.Quaternion();
  // Crust and a pale interior. A few darker folded inclusions distinguish
  // the synthetic mixed meal. Their size does not report peptide length.
  const dry = [0xffecc5, 0xfef6df, 0xffdf9a, 0xfbdca4, 0xffeda7].map((k) => new T.Color(k));
  const inclusion = new T.Color(0xc55531),
    hydrated = new T.Color(0xd69144),
    color = new T.Color();
  // The selected pieces share their position, scale and spin with
  // the meal. They keep their opacity while surrounding material fades.
  function isolate() {
    const slot = slots.indexOf(selected);
    for (const { m, sample } of pieces) {
      sample.visible = slot >= 0;
      if (slot < 0) continue;
      m.getMatrixAt(slot, transform);
      m.getColorAt(slot, tint);
      sample.setMatrixAt(0, transform);
      sample.setColorAt(0, tint);
      sample.instanceMatrix.needsUpdate = true;
      sample.instanceColor!.needsUpdate = true;
      sample.boundingSphere = null;
    }
    scene.focus(slot >= 0 ? "chosen-bite" : selected ? "meal" : active);
    if (slot >= 0) {
      // Nineteen touching solids would otherwise stack to almost full
      // opacity when seen through the transparent wall.
      paint.opacity = inside ? 0.018 : 0.036;
      if (inside)
        for (const part of scene.group.children) {
          if (
            part instanceof T.Mesh &&
            ["wall", "lining", "gate", "duodenum", "meal"].includes(part.name) &&
            !part.userData.crumb
          ) {
            part.material.opacity =
              part.name === "meal" ? (part instanceof T.InstancedMesh ? 0.042 : 0.33) : 0.64;
          }
        }
    }
  }
  let active = "";
  function focus(target: string) {
    if (target === active) return;
    active = target;
    selected = biteId(target);
    isolate();
  }
  function pick(ray: T.Raycaster) {
    const hit = scene.firstHit(ray);
    if (!hit) return;
    if (hit.object.name === "chosen-bite") return "bite-" + selected;
    if (hit.object.userData.crumb && hit.instanceId !== undefined) {
      const id = slots[hit.instanceId];
      if (id) return "bite-" + id;
    }
    return hit.object.name;
  }
  function draw(load: Load, phase: number, arrival?: number) {
    slots.length = 0;
    let count = 0;
    const intake = arrival === undefined ? null : receiving(arrival);
    for (let i = 0; i < packed.length; i++) {
      const rank = arrivalOrder[i];
      if (intake && rank > intake.batch + 1) continue;
      const incoming = intake && rank === intake.batch + 1 ? intake.through : undefined;
      const b = mouthfulAt(i, load, phase);
      if (b.scale < 0.39 && !intake) continue;
      let size = project(b, i, site) * b.scale;
      if (intake) {
        const fresh = 1 - smooth(0.1, 0.82, intake.landed / (batches - 1));
        const y = -63 + 52 * load.fill;
        site.x *= 1 - 0.51 * fresh;
        site.y += (y + 1.76 - site.y) * fresh * 0.68;
        site.z += fresh * 3.8;
        size += (8.4 + 1.3 * sin(i * 1.24) - size) * fresh;
        if (b.scale < 0.39) size *= 1 - smooth(0.85, 0.99, intake.landed / (batches - 1));
      }
      if (incoming !== undefined && incoming < 0.98) {
        // Take this same group of nineteen pieces from the open inlet
        // down to its seat in the pool, where digestion will continue.
        const y = -63 + 52 * load.fill;
        const landing = smooth(0.58, 0.98, incoming);
        arrivalPoint(axis, incoming / 0.78, y);
        site.lerp(axis, 1 - landing);
        const inletSize = (4.68 + 1.92 * smooth(0.26, 0.44, incoming)) * smooth(0, 0.094, incoming);
        size = size * landing + inletSize * (1 - landing);
      }
      if (size < 0.17) continue;
      const { spin, spread } = b;
      drag.setFromEuler(
        motion.rotation.set(0.22 * sin(spin + i), 0.66 * sin(spin) + i * 0.93, 0.39 * cos(spin) + i * 0.67),
      );
      const contact = smooth(32, 14, b.z);
      for (const { p, m, j } of pieces) {
        const seed = j + 19 * i;
        const split = spread * smooth(0.0, 0.74, load.broken + 0.17 * noise(seed + 33));
        // Pieces pull apart along their shared fracture planes. Add a
        // return current near the outlet without letting large bits escape.
        const tilt = 0.42 + 1.54 * split;
        const chip = load.protein > 0 && noise(seed + 401) < (0.68 * load.protein) / load.amount;
        const shrink = size * (1.08 - split * (0.54 + 0.19 * noise(seed + 76)));
        const loose = 0.74 + 0.12 * noise(seed + 63) + split * (0.73 + 0.56 * noise(seed * 3));
        axis.copy(p).multiplyScalar(loose).applyQuaternion(drag);
        axis.x += 0.21 * split * sin(2 * spin + seed);
        axis.y *= 0.79 - 0.24 * contact;
        axis.z *= 0.8 + 0.22 * split;
        if (!inside) axis.set(axis.z, axis.x, axis.y);
        motion.position.copy(site).addScaledVector(axis, size);
        motion.rotation.set(
          tilt * sin(seed + spin),
          tilt * cos(seed * 19 + spin),
          tilt * sin(seed * 9 - spin),
        );
        motion.quaternion.premultiply(drag);
        motion.scale.set(shrink, shrink * (chip ? 0.5 : 0.88), shrink * (1.18 - 0.2 * contact));
        motion.updateMatrix();
        m.setMatrixAt(count, motion.matrix);
        color.copy(chip ? inclusion : dry[(j + i) % dry.length]).lerp(hydrated, load.broken * 0.7);
        m.setColorAt(count, color.multiplyScalar((inside ? 0.89 : 1.08) * (0.86 + 0.2 * noise(seed + 51))));
      }
      slots.push(rank + 1);
      count++;
    }
    for (const { m } of pieces) {
      m.visible = !!count;
      m.count = count;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.boundingSphere = null;
    }
    if (selected) isolate();
  }
  return Object.assign(draw, { pick, focus });
}

// Pigment stays in passage coordinates. A surge toward the ring, a wider
// return current and streaks of oil make the motion of the surface visible.
export function mixingPool(inside: boolean) {
  const state = new T.Vector4();
  const coat = tissue(
    inside ? 0xc39857 : 0xca782f,
    "chyme",
    0.254,
    inside ? 0.72 : 1.04,
    inside ? 0.045 : 0.108,
  );
  const compile = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => "food-pool-" + Number(inside);
  coat.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.uniforms.mixture = { value: state };
    sh.fragmentShader =
      "uniform vec4 mixture;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
       float t=6.2831853*mixture.x;
       float along=${inside ? "1.-" : ""}surfaceUV.x;
       float side=surfaceUV.y-.5;
       float h=2.9*along+cos(side*12.);
       float sway=sin(t-2.1*h);
       float layer=cos(t-1.17*along+.66*sin(side*8.)+1.6);
       float eddy=layer*layer*sin(side*17.+4.3*along)*.061;
       float lane=side+.026*sway+.13*sin(3.7*along)+eddy;
       float shift=(.047+.033*mixture.w)*layer+.019*sin(t+lane*6.);
       vec3 sampleAt=vec3(21.*(along-shift),14.*lane,1.1+.34*sway);
       float ribbons=tissueField(sampleAt+.38*tissueField(2.4*sampleAt));
       float froth=smoothstep(.32,.82,tissueField(2.3*sampleAt+ribbons));
       float oil=mixture.z*smoothstep(.62,.93,.71*ribbons+.29*froth+.058*medium);
       float swirl=.38*ribbons+.62*froth;
       vec3 sauce=diffuseColor.rgb*(.57+.59*swirl+.22*mixture.y);
       vec3 pale=vec3(.31,.165,.066)*froth*smoothstep(.54,.79,ribbons);
       diffuseColor.rgb=mix(sauce+pale,vec3(1.,.56,.059)*(.59+.63*swirl),.64*oil);
       bumpHeight=.25*medium+.29*pores+.14*speck+1.04*swirl+.52*oil;
       #include <roughnessmap_fragment>
       roughnessFactor=mix(roughnessFactor,.124,oil);`,
      );
  };
  return {
    coat,
    move: (q: Load, phase: number) =>
      state.set(phase, q.broken, q.fat ? sat((q.fat * 4.9) / q.amount) : 0, q.out),
  };
}
