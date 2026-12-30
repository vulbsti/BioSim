import * as T from "three";
import { sheet, noise, smooth, pi, v3 } from "./tissue";
import { crumbFinish } from "./softCrumb";
import type { Section } from "./cells";

// A softened edge between two moving faces. Both halves start on
// the same irregular cross section. It opens across the width as the
// flake peels back. The two remnants belong to different pick targets.
export function softJoin(scene: Section, anchors: { base: T.Vector3; tip: T.Vector3 }[]) {
  const rows = 16,
    around = 48;
  const roots = anchors.map(() => ({ a: v3(), b: v3() }));
  const middle = v3(),
    far = v3();
  const faces = (["returning", "flake"] as const).map((id, side) => {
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
  return (size: number, phase: number, contact: number, base: T.Matrix4, tip: T.Matrix4) => {
    const weight = contact * (1 - smooth(0.295, 0.474, phase));
    for (const face of faces) face.mesh.visible = weight > 0.001 && size > 0.02;
    if (!faces[0].mesh.visible) return;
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
            middle.x + (far.x - middle.x) * t - 0.72 * surface - bow,
            middle.y + (far.y - middle.y) * t - 0.31 * surface,
            middle.z + (far.z - middle.z) * t + surface + 0.76 * bow,
          );
        }
      }
    }
    for (const { grid, age } of faces) {
      age.value = 0.15 + 0.21 * smooth(0.07, 0.29, phase);
      grid.finish();
    }
  };
}
