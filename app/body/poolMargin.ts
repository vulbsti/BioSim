import * as T from "three";
import { type sheet, v3, smooth } from "./tissue";
type Grid = ReturnType<typeof sheet>;

// A cut plane has an exposed edge. Only fit the meniscus against the
// actual interior, after the hidden margins have reached behind the folds.
export function poolMargin(
  wall: Grid,
  pool: Grid,
  material: T.MeshStandardMaterial,
  height: (p: T.Vector3) => number,
) {
  const gap = new T.BufferAttribute(new Float32Array(wall.points.count), 1).setUsage(T.DynamicDrawUsage);
  wall.g.setAttribute("abovePool", gap);
  const visible = { value: 0 };
  const compile = material.onBeforeCompile;
  material.customProgramCacheKey = () => "gastric-wet-folds";
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.wetWall = visible;
    shader.vertexShader =
      "attribute float abovePool; varying float wallGap;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nwallGap=abovePool;");
    shader.fragmentShader =
      "uniform float wetWall; varying float wallGap;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      if (wetWall!=0.) {
        float level=wallGap+.25*(fieldAt-.5)+.14*(medium-.5);
        float wet=1.-smoothstep(.0,1.3+2.6*fieldAt,level);
        float line=1.-smoothstep(.0,.18+.72*fwidth(level),abs(level-.136));
        float gloss=smoothstep(.31,.72,.15*speck+.48*fieldAt+.37*medium);
        vec3 spill=wetWall>0.?vec3(.45,.18,.042):vec3(.055,.26,.37);
        outgoingLight=mix(outgoingLight,spill,.37*wet*(1.-.52*hollow));
        outgoingLight*=1.-.24*wet;
        outgoingLight+=vec3(1.,.815,.62)*line*(.01+.42*gloss*gloss+.032*rim);
      }
      #include <opaque_fragment>
    `,
      );
  };
  const near = new Float32Array(pool.points.count);
  const spot = v3();
  const step = pool.columns + 1,
    p = pool.points,
    w = wall.points;
  return (show: boolean, level: number, drink: boolean) => {
    if (!show) {
      if (visible.value !== 0) {
        gap.array.fill(100);
        gap.needsUpdate = true;
      }
      visible.value = 0;
      return;
    }
    visible.value = drink ? -1 : 1;
    near.fill(0);
    // The capillary rise is illustrative. Bound the search to the short
    // runs of each pool column beside a fold, without testing every pair.
    const range = 4.4,
      points = p.array,
      fold = w.array;
    let left = 0;
    for (let k = 0; k < fold.length; k += 3) {
      const y = fold[k + 1];
      if (Math.abs(y - level) > range + 3) continue;
      const x = fold[k],
        z = fold[k + 2];
      while (left > 0 && points[3 * left] > x - range) left--;
      while (left < pool.columns && points[3 * left] < x - range) left++;
      for (let j = left; j <= pool.columns; j++) {
        const dx = points[j * 3] - x;
        if (dx > range) break;
        for (let i = j; i < near.length; i += step) {
          const dz = points[i * 3 + 2] - z;
          if (dz > range) continue;
          if (dz < -range) break;
          const dy = points[i * 3 + 1] - y;
          const d2 = dx * dx + dz * dz + dy * dy;
          near[i] = Math.max(near[i], 1 - d2 / (range * range));
        }
      }
    }
    for (let i = 0; i < p.count; i++) {
      if (near[i] === 0) continue;
      const lift = near[i] ** 3;
      p.setY(i, p.getY(i) + (drink ? 0.68 : 0.61) * lift);
      const shade = pool.color.getX(i) * (1 - 0.49 * smooth(0, 1, near[i]));
      pool.color.setXYZ(i, shade, shade, shade);
    }
    // Use the final liquid surface including the squeeze and the landing
    // ripple. A flat reference plane would cut the ridges above the food.
    for (let k = 0; k < w.count; k++) {
      const dy = w.getY(k) - level;
      gap.setX(k, Math.abs(dy) > 7 ? dy : w.getY(k) - height(spot.fromBufferAttribute(w, k)));
    }
    gap.needsUpdate = true;
  };
}
