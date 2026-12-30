import * as T from "three";
import { sin, cos, sheet, noise, smooth, pi, v3 } from "./tissue";
import { crumbFinish } from "./softCrumb";
import type { Section } from "./cells";

// One illustrative contraction in the straightened antrum. A large
// piece approaches the narrowing ring and returns through the centre.
// Its own motion never continues into the next digestive time step.
export function coarsePath(f: number, rollAt = f) {
  const forward = smooth(0.02, 0.55, f),
    back = smooth(0.54, 0.93, f);
  const mid = forward - back;
  const strain = smooth(0.04, 0.233, f) * (1 - smooth(0.23, 0.45, f));
  return {
    pull: smooth(0.098, 0.334, f),
    strain,
    across: 1.07,
    height: 0.42 + 0.16 * strain,
    z: 36.77 - 10.1 * mid,
    u: 0.073 - 0.157 * mid - 0.136 * sin(pi * back),
    d: 0.41 + 0.025 * mid,
    spin: 2 * pi * (0.33 * smooth(0.02, 0.55, rollAt) + 0.67 * back),
  };
}
export function crustSize(load: { broken: number; fill: number }) {
  return 3.37 * (1 - 0.34 * load.broken) * smooth(0.06, 0.68, load.fill);
}
export function rollCrust(
  piece: T.Object3D,
  f: number,
  { spin, strain }: ReturnType<typeof coarsePath>,
  size: number,
) {
  piece.rotation.set(-0.34 + 0.31 * sin(2 * pi * f), spin + 0.31, 0.18 + spin);
  piece.scale.set(1.25 * size * (1 + 0.08 * strain), size * (1 - 0.116 * strain), 0.94 * size);
}

// Pick actual points on the two faces once. Carry the attachments
// through every rotation, even on a seek directly into the tear.
function anchor(g: T.BufferGeometry, x: number, y: number, z: number) {
  const xyz = g.getAttribute("position"),
    p = v3();
  let best = Infinity;
  for (let i = 0; i < xyz.count; i++) {
    const cost = (xyz.getX(i) - x) ** 2 + (xyz.getY(i) - y) ** 2 + (xyz.getZ(i) - z) ** 2;
    if (cost < best) {
      best = cost;
      p.fromBufferAttribute(xyz, i);
    }
  }
  return p;
}

export function tearAnchors(g: T.BufferGeometry, flake: T.Mesh) {
  return Array.from({ length: 7 }, (_, i) => {
    const u = i / 6 - 0.5;
    return {
      base: anchor(g, -0.421 + 0.477 * u, 0.498 + 0.246 * u, -0.641 + 0.051 * sin(1.3 * i)),
      tip: anchor(flake.geometry, 0.69 * u, 0.089 + 0.096 * cos(1.9 * i), 0.6 - 0.115 * u),
    };
  });
}

// A softened edge between two moving faces. Both halves start on
// the same irregular cross section. It opens across the width as the
// flake peels back. The two remnants belong to different pick targets.
export function softJoin(
  scene: Section,
  anchors: { base: T.Vector3; tip: T.Vector3 }[],
  coarse = "returning",
) {
  const rows = 16,
    around = 48;
  const roots = anchors.map(() => ({ a: v3(), b: v3() }));
  const crest = v3(),
    curl = v3();
  const middle = v3(),
    far = v3();
  const faces = ([coarse, "flake"] as const).map((id, side) => {
    const grid = sheet(rows, around);
    const { paint, age } = crumbFinish();
    paint.vertexColors = true;
    paint.emissive.setHex(0x925c20);
    // Pores and baked spots belong to the material, even when it stretches.
    const coat = paint.onBeforeCompile;
    paint.customProgramCacheKey = () => "torn-crumb";
    paint.onBeforeCompile = (sh, r) => {
      coat.call(paint, sh, r);
      sh.vertexShader = sh.vertexShader.replace(
        "posLocal=position;",
        "posLocal=vec3(uv.x,.71*cos(uv.y),.34*sin(uv.y));",
      );
    };
    const fleck = new T.BufferAttribute(new Float32Array(grid.points.count), 1);
    grid.g.setAttribute("fleck", fleck);
    const uv = grid.g.getAttribute("uv");
    for (let i = 0; i <= rows; i++) {
      const along = i / rows;
      for (let j = 0; j <= around; j++) {
        const k = i * (around + 1) + j,
          theta = (2 * pi * j) / around;
        uv.setXY(k, (1 - along) * (side ? 1 : -1), theta);
        const q = noise((i + 2) * 71 + (j % around));
        const wheat = 0.82 + 0.15 * q + 0.03 * Math.sin(5 * theta - 7 * along);
        grid.color.setXYZ(k, wheat, wheat * (0.68 + 0.138 * q), wheat * (0.29 + 0.127 * q));
        fleck.setX(k, 0.87 + 0.13 * q);
      }
    }
    const mesh = scene.add(id, new T.Mesh(grid.g, paint));
    mesh.visible = false;
    return { grid, mesh, age };
  });
  // Work entirely from the held phase and the current face transforms,
  // so that rewinding also puts both halves and all loose grains back.
  const show = (
    size: number,
    phase: number,
    contact: number,
    base: T.Matrix4,
    tip: T.Matrix4,
    basis?: T.Quaternion,
  ) => {
    const weight = contact * (1 - smooth(0.295, 0.474, phase));
    for (const face of faces) face.mesh.visible = weight > 0.001 && size > 0.02;
    if (!faces[0].mesh.visible) return;
    crest.set(-0.72, -0.31, 1);
    curl.set(-1, 0, 0.76);
    if (basis) {
      crest.applyQuaternion(basis);
      curl.applyQuaternion(basis);
    }
    anchors.forEach((sample, k) => {
      roots[k].a.copy(sample.base).applyMatrix4(base);
      roots[k].b.copy(sample.tip).applyMatrix4(tip);
    });
    for (let j = 0; j <= around; j++) {
      const a = (2 * pi * j) / around,
        u = 0.5 + 0.5 * Math.cos(a);
      const spot = u * (roots.length - 1),
        l = Math.min(roots.length - 2, Math.floor(spot));
      middle.lerpVectors(roots[l].a, roots[l + 1].a, spot - l);
      far.lerpVectors(roots[l].b, roots[l + 1].b, spot - l);
      const start = 0.132 + 0.058 * u + 0.012 * Math.sin(21 * u);
      const free = smooth(start, start + 0.062, phase);
      const cut = 0.5 + 0.108 * Math.sin(12 * u + 0.3) + 0.056 * Math.sin(49 * u);
      const lip = Math.sin(a) * (0.204 + 0.038 * Math.sin(a * 7));
      for (let side = 0; side < 2; side++) {
        const { points } = faces[side].grid;
        for (let i = 0; i <= rows; i++) {
          const w = i / rows;
          const torn = free * smooth(0.66, 1, w);
          const length = (side ? 1 - cut : cut) * (1 - 0.81 * free) * weight;
          const t = side ? 1 - w * length : w * length;
          const grain = 0.23 * Math.sin(19 * w + 11 * a) * Math.cos(5 * a - 8 * w);
          const width = size * weight * (0.82 + grain - 0.13 * free);
          const surface = width * lip * (1 - torn);
          const bow =
            size * weight * (0.206 + 0.091 * Math.sin(15 * u) + 0.026 * Math.cos(31 * u)) * Math.sin(pi * t);
          points.setXYZ(
            i * (around + 1) + j,
            middle.x + (far.x - middle.x) * t + crest.x * surface + curl.x * bow,
            middle.y + (far.y - middle.y) * t + crest.y * surface + curl.y * bow,
            middle.z + (far.z - middle.z) * t + crest.z * surface + curl.z * bow,
          );
        }
      }
    }
    for (const { grid, age } of faces) {
      age.value = 0.15 + 0.21 * smooth(0.07, 0.29, phase);
      grid.finish();
    }
  };
  return Object.assign(show, { materials: faces.map((f) => f.mesh.material) });
}
