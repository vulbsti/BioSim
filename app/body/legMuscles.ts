import * as T from "three";
import { refine } from "../pulse/refine";
import { v3, noise, tissue, smooth, cos, sin, type diorama } from "./tissue";
import type { KneePose } from "../simulation/knee";
import { attachments } from "./legAttachments";

// The same right-side sources as in the standing atlas. The ankle is
// fixed. Only muscles spanning the knee need to deform with the angle.
export function legMuscles(
  d: ReturnType<typeof diorama>,
  raw: (id: number) => T.BufferGeometry | undefined,
  seated: T.Matrix4,
  rotateHip: (v: T.Vector3) => T.Vector3,
  lower: T.Group,
) {
  const layers = attachments.flatMap<{ mesh: T.Mesh; bend?: (pose: KneePose) => void }>(
    ({ id, source, pigment, span }) => {
      const g = raw(source);
      if (!g) return [];
      const across = span === "ham" || span === "calf" || span === "short" || span === "inside",
        calf = span === "calf";
      const shank = span === "shin" || span === "heel";
      const geo = refine(g, across || !shank ? 2 : 1).applyMatrix4(seated);
      const pos = geo.getAttribute("position") as T.BufferAttribute;
      const paint = new T.BufferAttribute(new Float32Array(3 * pos.count), 3);
      const v = v3(),
        w = v3();
      const origin = span === "ham" ? -390 : -249;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const x = v.x;
        // Turn the pelvic end with the hip while leaving the insertions
        // on the femur in the seated thigh frame.
        if (span === "ham" || span === "inside") v.lerp(rotateHip(w.copy(v)), smooth(225, 354, -x));
        if (span === "seat") {
          const pelvic =
            id === "maximus" ? smooth(310, 471, -x) : 1 - smooth(22, 56, v.z) * (1 - smooth(431, 495, -x));
          v.lerp(rotateHip(w.copy(v)), pelvic);
        }
        if (span === "thigh") v.lerp(rotateHip(w.copy(v)), smooth(247, 354, -x) * smooth(16, 45, -v.z));
        if (shank) v.x += 8;
        pos.setXYZ(i, v.x, v.y, v.z);
        const cord =
          span === "heel" || span === "seat" || span === "thigh"
            ? 0
            : calf
              ? smooth(102, 247, x)
              : across
                ? Math.max(
                    smooth(id === "semitendinosus" ? -205 : -118, 15, x),
                    1 - smooth(origin, origin + 90, x),
                  )
                : smooth(id === "soleus" ? 261 : 194, id === "soleus" ? 345 : 319, x);
        const stripe = 0.85 + 0.08 * sin(v.y * 1.49 + v.z * 1.86 + 0.023 * x) + 0.055 * noise(i);
        paint.setXYZ(i, stripe + 0.45 * cord, stripe + 2.98 * cord, stripe + 3.48 * cord);
      }
      geo.setAttribute("color", paint);
      geo.computeVertexNormals();
      const mat = tissue(pigment, "muscle", 0.4, 0.32, 0.16);
      const mesh = d.add(id, new T.Mesh(geo, mat), shank ? lower : d.group);
      if (!across) return [{ mesh }];
      const base = pos.clone();
      let last = -1;
      function bend(k: KneePose) {
        if (last === k.angle) return;
        last = k.angle;
        const a = k.angle,
          c = cos(a),
          s = sin(a);
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(base, i);
          const u = calf ? smooth(-9, 108, v.x) : smooth(-94, 32, v.x);
          if (u === 0) continue;
          const x = v.x + k.shift,
            y = v.y;
          w.set(c * x + s * y, c * y - s * x, v.z);
          v.lerp(w, u);
          pos.setXYZ(i, v.x, v.y, v.z);
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
      }
      return [{ mesh, bend }];
    },
  );
  return (k: KneePose, detail: boolean, selected: string) => {
    for (const layer of layers) {
      const show = !detail || layer.mesh.name === selected;
      layer.mesh.visible = show;
      if (show) layer.bend?.(k);
    }
  };
}
