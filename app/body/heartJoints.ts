import * as T from "three";
import { smooth, v3 } from "./tissue";
import { valveOrigin, valveNormal } from "../pulse/valveSeat";

type ChamberMesh = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;

const pulmonaryFit = v3(2, 7, 0);

// The atlas stores closed ends for heart and vessels. Fit the final
// rings to the resting cast, then follow that chamber's scale and twist.
// Keep only the affected vertices, including on a merged pulmonary tree.
// The offsets are atlas-local in mm, independent of flow or clinical state.
export function joinVessel(
  g: T.BufferGeometry,
  room: ChamberMesh,
  kind: "pulmonary" | "toLeft" | "toRight",
  inverseRest = room.matrixWorld.clone().invert(),
) {
  const p = g.getAttribute("position"),
    station = g.getAttribute("station");
  const cuff: { i: number; w: number; rest: T.Vector3; local: T.Vector3 }[] = [];
  const out = kind === "pulmonary",
    caval = kind === "toRight";
  const origin = valveOrigin("pulmonary").add(v3(20, 1332, 22)),
    axis = valveNormal("pulmonary");
  const offset = v3();
  for (let i = 0; i < p.count; i++) {
    // The atlas caps of the two cavae are separated by the atrium.
    const y = p.getY(i),
      upper = y > 1310;
    let w;
    if (caval) w = upper ? 1 - smooth(1354, 1375, y) : smooth(1246, 1267, y);
    else if (out) {
      // Station distance varies across the sloping end cap. Grip the
      // whole disk in the pulmonary valve frame to avoid peeling a rim
      // away from the ventricle as the outflow tract twists.
      offset.fromBufferAttribute(p, i).sub(origin);
      const level = offset.dot(axis);
      w = (1 - smooth(5, 32, level)) * (1 - smooth(21, 34, offset.length()));
    } else w = 1 - smooth(4, 21, Math.abs(station.getX(i)));
    if (!w) continue;
    const rest = v3().fromBufferAttribute(p, i),
      local = rest.clone();
    if (caval) local.y += upper ? -8 : 8;
    else if (out) local.sub(pulmonaryFit);
    else {
      local.x += local.x < 0 ? 9.8 : -6.3;
      local.z += 2.7;
    }
    local.applyMatrix4(inverseRest);
    cuff.push({ i, w, rest, local });
  }
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 24;
  const q = v3();
  return () => {
    for (const { i, w, rest, local } of cuff) {
      const angle = room.material.uniforms.turn.value * local.z;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      q.set(c * local.x - s * local.y, s * local.x + c * local.y, local.z)
        .applyMatrix4(room.matrixWorld)
        .lerp(rest, 1 - w);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    p.needsUpdate = true;
    if (caval) g.computeVertexNormals();
  };
}

export function seatAorta(lv: ChamberMesh) {
  return seatOutlet(lv, v3());
}

// On the body map the many vessels share one fixed geometry. Seat the
// cast against it with the inverse of the fit used by joinVessel.
export function seatPulmonary(rv: ChamberMesh) {
  return seatOutlet(rv, valveOrigin("pulmonary"), pulmonaryFit);
}

function seatOutlet(room: ChamberMesh, origin: T.Vector3, shift?: T.Vector3) {
  // Keep the neck of the ventricular blood space seated against the
  // fixed root during contraction. The chamber and the wall retain
  // their own pressure and volume signals.
  const positions = room.geometry.getAttribute("position");
  const initial = positions.clone();
  const cuff: { index: number; w: number }[] = [];
  room.updateMatrix();
  const rest = room.matrix.clone(),
    inv = new T.Matrix4(),
    q = v3();
  for (let i = 0; i < positions.count; i++) {
    q.fromBufferAttribute(initial, i).applyMatrix4(rest);
    const w = 1 - smooth(19, 42, q.distanceTo(origin));
    if (w > 0) cuff.push({ index: i, w });
  }
  if (shift) rest.setPosition(v3().setFromMatrixPosition(rest).add(shift));
  return () => {
    room.updateMatrix();
    inv.copy(room.matrix).invert().multiply(rest);
    for (const { index: i, w } of cuff) {
      q.fromBufferAttribute(initial, i).applyMatrix4(inv);
      // Undo the twist which the cast shader will apply after this step.
      const theta = -room.material.uniforms.turn.value * q.z,
        c = Math.cos(theta),
        s = Math.sin(theta);
      q.set(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
      positions.setXYZ(
        i,
        T.MathUtils.lerp(initial.getX(i), q.x, w),
        T.MathUtils.lerp(initial.getY(i), q.y, w),
        T.MathUtils.lerp(initial.getZ(i), q.z, w),
      );
    }
    positions.needsUpdate = true;
  };
}
