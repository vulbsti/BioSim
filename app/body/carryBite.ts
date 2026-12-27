import * as T from "three";
import { bite } from "./bite";
import { chewingAt, readyTongue } from "./jaw";
import type { Section } from "./cells";
import { v3, pi, smooth, noise, type sheet } from "./tissue";

// Each food vertex has a fixed location relative to the bolus skin.
// The same narrowing, bend and settling used by the wall and camera
// then carry the fragments all the way onto the floor of the stomach.
export function carryBite(
  scene: Section,
  parent: T.Group,
  tongue: T.BufferGeometry,
  body: ReturnType<typeof sheet>,
) {
  const support = readyTongue(tongue);
  const solids = bite(scene, parent, undefined, support, "bolus")(chewingAt(1));
  const { points, rows, columns } = body,
    stride = columns + 1;
  const pieces = solids.map(({ surface, pos }, i) => {
    surface.userData.fragment = i;
    const start = pos.clone();
    const bind = Array.from({ length: pos.count }, (_, j) => {
      // Long axis first. At the mouth the seam runs along the cheek.
      const t = T.MathUtils.clamp((49.6 - pos.getZ(j)) / 13.93, -0.984, 0.984);
      const x = (pos.getX(j) + 0.32) / 7.76,
        y = (pos.getY(j) - 1549.44) / 7.85;
      const col = ((Math.atan2(y, x) / (2 * pi) + 1) % 1) * columns;
      const row = (Math.acos(-t) * rows) / pi;
      const r = Math.floor(row),
        c = Math.floor(col);
      // Limit protrusion near both poles, retaining the irregular skin.
      const ratio = Math.hypot(x, y) / Math.sqrt(1 - t * t);
      const radius = ratio > 0.9 ? 0.9 + 0.155 * Math.tanh((ratio - 0.9) / 0.155) : ratio;
      return { r, k: r * stride + c, across: col - c, along: row - r, radius };
    });
    return { surface, pos, start, bind };
  });
  const spine = Array.from({ length: rows + 1 }, () => v3());
  const a = v3(),
    b = v3(),
    c = v3(),
    d = v3(),
    m = v3(),
    tangent = new T.Matrix4();
  return {
    spine,
    // Surface crumbs ride the actual deformed fragment, including
    // the turn at the lower sphincter and contact with the folds.
    grain(i: number, fleck: T.Object3D) {
      // Bind to a triangle so its tangent plane
      // turns with the torn face under compression.
      const { surface, pos } = pieces[i % pieces.length];
      const face = surface.geometry.index!.array;
      const k = 3 * Math.floor(noise(71 * i + 437) * (face.length / 3));
      a.fromBufferAttribute(pos, face[k]);
      b.fromBufferAttribute(pos, face[k + 1]).sub(a);
      c.fromBufferAttribute(pos, face[k + 2]).sub(a);
      const r = Math.sqrt(noise(i + 906)),
        u = noise(i + 91) * r;
      fleck.position
        .copy(a)
        .addScaledVector(b, r - u)
        .addScaledVector(c, u);
      m.crossVectors(b, c);
      if (m.lengthSq() < 1e-12) {
        fleck.quaternion.identity();
        return;
      }
      b.normalize();
      m.normalize();
      d.crossVectors(b, m);
      fleck.quaternion.setFromRotationMatrix(tangent.makeBasis(b, m, d));
    },
    show(show: boolean) {
      for (const { surface } of pieces) surface.visible = show;
    },
    move(elapsed: number) {
      const gather = smooth(0.053, 0.39, elapsed);
      for (const { surface, pos, start, bind } of pieces) {
        for (let i = 0; i < pos.count; i++) {
          const { r, k, along, across, radius } = bind[i];
          a.fromBufferAttribute(points, k).lerp(b.fromBufferAttribute(points, k + 1), across);
          c.fromBufferAttribute(points, k + stride).lerp(
            d.fromBufferAttribute(points, k + stride + 1),
            across,
          );
          m.copy(spine[r])
            .lerp(spine[r + 1], along)
            .lerp(a.lerp(c, along), radius);
          if (gather < 1) m.lerp(b.fromBufferAttribute(start, i), 1 - gather);
          pos.setXYZ(i, m.x, m.y, m.z);
        }
        pos.needsUpdate = true;
        surface.geometry.computeVertexNormals();
        surface.geometry.boundingSphere = null;
      }
      // Keep the cohesive interior behind the visible crumbs. It fills
      // the spaces between pieces as they are pressed against the palate.
      // Inset the ends too. At either tip, shrinking only the radius
      // would leave a smooth cap in front of all the chewed surfaces.
      const core = 0.887 * smooth(0.12, 0.73, elapsed);
      for (let i = 0, k = 0; i <= rows; i++) {
        const u = rows * 0.5 + (i - rows * 0.5) * 0.51;
        const index = Math.floor(u);
        a.copy(spine[index]).lerp(spine[index + 1], u - index);
        for (let j = 0; j <= columns; j++, k++) {
          m.fromBufferAttribute(points, k).sub(spine[i]).multiplyScalar(core).add(a);
          points.setXYZ(k, m.x, m.y, m.z);
        }
      }
      return core;
    },
  };
}
