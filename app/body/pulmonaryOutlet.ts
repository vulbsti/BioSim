import * as T from "three";
import shell from "./trunkShell.json";
import { packedSurface } from "./packedSurface";
import { scatter, type Section } from "./cells";
import { diorama, smooth, v3, type InteriorScene } from "./tissue";
import { lumen, enlargedCells, vesselCells } from "./bloodSpace";
import type { OxygenSides } from "../pulse/chamberContents";
import { semilunar } from "./semilunar";
import { trunkFrame } from "./trunkView";
import { valveOrigin, valveNormal, outletHinge } from "../pulse/valveSeat";
import { contraction, rightWallOffset } from "../pulse/section";
import { swing } from "../pulse/valveTiming";
import { lungFlowAt } from "./pulmonaryFlow";
import { branchSamples, streamSpin, pulmonaryCells } from "./pulmonaryCells";
export { trunkFraction } from "./pulmonaryCells";

const regions = ["trunk", "rightA", "leftA", "rv"];
const origin = valveOrigin("pulmonary"),
  normal = valveNormal("pulmonary");

// Use the same three scallops on the valve and the arterial wall.
const horizontal = v3(0, 1, 0).cross(normal).normalize();
const vertical = normal.clone().cross(horizontal);

export function pulmonaryLining() {
  const g = packedSurface(shell.trunk);
  const p = g.attributes.position,
    region = new Uint8Array(p.count);
  const tone = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const open = p.clone(),
    narrowed = p.clone(),
    color = new T.Color(),
    muscle = new T.Color(0x963d30),
    red = new T.Color(0xbd605e),
    ring = new T.Color(0xfaa48c),
    v = v3(),
    delta = v3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = delta.copy(v).sub(origin).dot(normal);
    if (d > -16 && d < 13) {
      const x = delta.dot(horizontal),
        y = delta.dot(vertical),
        r = Math.hypot(x, y);
      const hinge = outletHinge("pulmonary", (Math.atan2(y, x) * 180) / Math.PI);
      const fit = smooth(-16, -11.9, d) * smooth(13, 4.2, d) * smooth(5.5, 3.2, Math.abs(r - hinge.r));
      // A pocket behind each cusp fades back into the measured trunk.
      const pocket = smooth(hinge.z, hinge.z + 7.2, d) * smooth(13, 5, d);
      const radius =
        hinge.r - 0.12 + pocket * (0.25 + 1.86 * hinge.bell ** 2) + 1.65 * smooth(-10.6, -14.5, d);
      if (fit > 0 && r > 0) {
        v.addScaledVector(delta.addScaledVector(normal, -d), fit * (radius / r - 1));
        p.setXYZ(i, v.x, v.y, v.z);
      }
    }
    const branch = v.z < -13 || (v.x < -10 && v.z < 0);
    const right = v.x < 4;
    region[i] = branch ? (right ? 1 : 2) : d < -6 && v.z > 0 ? 3 : 0;
    color
      .copy(red)
      .lerp(muscle, 1 - smooth(-10, 1, d))
      .lerp(ring, (1 - smooth(0.4, 5, Math.abs(d))) * 0.58)
      .multiplyScalar(0.94 + 0.06 * Math.sin(v.z * 0.54 + Math.sin(v.x * 0.65) * 2 + Math.sin(v.y * 0.35)));
    tone.setXYZ(i, color.r, color.g, color.b);
    // Leave both sides of the hinge fixed. Behind it the muscle
    // narrows as the ventricle empties, separately from arterial stretch.
    const taper = smooth(-12, -24, d) * smooth(0, 8, v.z);
    rightWallOffset(v, delta).multiplyScalar(taper);
    narrowed.setXYZ(i, v.x - delta.x, v.y - delta.y, v.z - delta.z);
    // Allow a modest expansion downstream. Keep cusp attachments fixed.
    const weight = smooth(4, 18, d) * 0.084;
    const axis = v3(9, 26, -1);
    if (branch) axis.copy(right ? v3(v.x, 24, -24) : v3(14, 26, v.z));
    v.addScaledVector(delta.copy(v).sub(axis), weight);
    open.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.setAttribute("color", tone);
  g.morphAttributes.position = [open, narrowed];
  return { g, region };
}

function lining() {
  const { g, region } = pulmonaryLining();
  const m = lumen(g, region, regions.length);
  m.name = "Pulmonary lining";
  return m;
}
type Flow = ReturnType<typeof lungFlowAt>;
function column(d: Section, body: T.Group) {
  const shape = enlargedCells();
  const streams = [true, false].map((right, k) => {
    const { paint, stain } = vesselCells();
    const cloud = scatter(d, right ? "rightA" : "leftA", shape, paint, branchSamples);
    body.add(cloud.mesh);
    return { cloud, stain, k };
  });
  const point = v3(),
    sample = pulmonaryCells();

  return (flow: Flow, aperture: number, eye: T.Vector3, gases: OxygenSides) => {
    for (const { cloud, stain, k } of streams) {
      stain(gases, "right");
      for (let i = 0; i < branchSamples; i++) {
        const r = sample(flow, aperture, k, i, point) * smooth(5, 13, point.distanceTo(eye));
        if (r <= 0.03) continue;
        const spin = streamSpin(k, i, point);
        cloud.put(point.x, point.y, point.z, r, r, r, spin * 4, spin * 0.89, spin * 0.41);
      }
      cloud.end();
    }
  };
}

export function pulmonaryOutlet(): InteriorScene {
  const d = diorama(0.265),
    group = d.group;
  for (const l of group.children) if (l instanceof T.Light) l.intensity *= 0.22;
  const body = new T.Group(),
    wall = lining();
  body.name = "Pulmonary outlet";
  body.matrixAutoUpdate = false;
  const lamp = new T.PointLight(0xffd8c8, 196, 56, 1.47);
  lamp.position.set(-1.5, 2.7, 1.8);
  const far = new T.Mesh(
    new T.SphereGeometry(140, 16, 12),
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x30061b }),
  );
  group.add(body, lamp, far);
  // The near light cannot reach the opposite wall of the ventricle.
  // Keep the second light inside that cavity as the camera approaches.
  const fill = new T.PointLight(0xffc8b8, 94, 41, 1.53);
  fill.position.set(1, -27, 26);
  body.add(wall, fill);
  const valve = semilunar(d, "pulmonary", body),
    cells = column(d, body);
  return {
    group,
    update(f, _time, _breath, target, _opening, phase = 0.22, _late, study) {
      const c = study?.pulse;
      if (!c) return;
      const { side, position } = study.outletView ?? { side: "lung-split", position: 0.5 };
      const flow = lungFlowAt(c, phase),
        aperture = swing(c, "pulmonary", phase);
      const { frame, eye } = trunkFrame(side, position);
      body.matrix.copy(frame);
      body.matrixWorldNeedsUpdate = true;
      lamp.intensity = side === "pulmonary-root" ? 190 - 92 * position : 184;
      wall.morphTargetInfluences![0] = smooth(7, 48, flow.pressure);
      wall.morphTargetInfluences![1] = contraction(c, phase, "rv");
      valve(aperture, target);
      cells(flow, aperture, eye, f);
      for (const [i, m] of wall.material.entries()) {
        const dim = !!target && target !== regions[i];
        m.opacity = dim ? 0.28 : 1;
        m.transparent = dim;
        m.depthWrite = !dim;
      }
      d.focus(target);
    },
    pick(ray) {
      const hit = ray.intersectObject(body, true)[0];
      if (hit) return hit.object === wall ? regions[hit.face!.materialIndex] : hit.object.name;
    },
    dispose() {
      d.dispose();
      wall.material.forEach((m) => m.dispose());
      wall.geometry.dispose();
      far.geometry.dispose();
      far.material.dispose();
    },
  };
}
