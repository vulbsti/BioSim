import * as T from "three";
import shell from "./trunkShell.json";
import { packedSurface } from "./packedSurface";
import { scatter, type Section } from "./cells";
import { diorama, noise, smooth, v3, type InteriorScene } from "./tissue";
import { lumen, enlargedCells } from "./bloodSpace";
import { semilunar } from "./semilunar";
import { trunkFrame } from "./trunkView";
import { valveOrigin, valveNormal } from "../pulse/valveSeat";
import { swing } from "../pulse/valveTiming";
import { lungFlowAt } from "./pulmonaryFlow";

const regions = ["trunk", "rightA", "leftA", "rv"];
const origin = valveOrigin("pulmonary"),
  normal = valveNormal("pulmonary");

export function pulmonaryLining() {
  const g = packedSurface(shell.trunk);
  const p = g.attributes.position,
    region = new Uint8Array(p.count);
  const tone = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const open = p.clone(),
    color = new T.Color(),
    muscle = new T.Color(0x963d30),
    red = new T.Color(0xbd605e),
    ring = new T.Color(0xfaa48c),
    v = v3(),
    delta = v3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = delta.copy(v).sub(origin).dot(normal);
    const branch = v.z < -13 || (v.x < -10 && v.z < 0);
    const right = v.x < 4;
    region[i] = branch ? (right ? 1 : 2) : d < -6 && v.z > 0 ? 3 : 0;
    color
      .copy(red)
      .lerp(muscle, 1 - smooth(-10, 1, d))
      .lerp(ring, (1 - smooth(0.4, 5, Math.abs(d))) * 0.58)
      .multiplyScalar(0.94 + 0.06 * Math.sin(v.z * 0.54 + Math.sin(v.x * 0.65) * 2 + Math.sin(v.y * 0.35)));
    tone.setXYZ(i, color.r, color.g, color.b);
    // Allow a modest expansion downstream. Keep cusp attachments fixed.
    const weight = smooth(4, 18, d) * 0.084;
    const axis = v3(9, 26, -1);
    if (branch) axis.copy(right ? v3(v.x, 24, -24) : v3(14, 26, v.z));
    v.addScaledVector(delta.copy(v).sub(axis), weight);
    open.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute("color", tone);
  g.morphAttributes.position = [open];
  return { g, region };
}

function lining() {
  const { g, region } = pulmonaryLining();
  const m = lumen(g, region, regions.length);
  m.name = "Pulmonary lining";
  return m;
}
type Flow = ReturnType<typeof lungFlowAt>;
// A repeating sample column per branch. Its length and the equal
// visual allocation of cells are illustrative, not measured regional flow.
export function trunkFraction(flow: Flow, offset: number) {
  const passed = offset + flow.valve.progress;
  const held = 1 + flow.valve.progress - flow.lungs.progress;
  return 1 / 6 + ((5 / 6) * passed) / (passed < 0 ? 1 : held);
}
function column(d: Section, body: T.Group) {
  const shape = enlargedCells();
  const streams = [true, false].map((right, k) => {
    const path = new T.CatmullRomCurve3([
      v3(1, -13, 24),
      origin.clone(),
      v3(9, 18, 13),
      v3(9, 25, 2),
      ...(right
        ? [v3(0, 27, -14), v3(-17, 23, -24), v3(-39, 20, -28)]
        : [v3(12, 28, -14), v3(16, 27, -27), v3(23, 22, -41)]),
    ]);
    const paint = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.41 });
    const cloud = scatter(d, right ? "rightA" : "leftA", shape, paint, 144);
    body.add(cloud.mesh);
    return { path, cloud, paint, k };
  });
  const point = v3(),
    tangent = v3(),
    side = v3(),
    up = v3(),
    axis = v3(1, 0, 0);
  const rich = new T.Color(0xe72d25),
    poor = new T.Color(0x7a0c28);
  return (flow: Flow, aperture: number, eye: T.Vector3, oxygen: number) => {
    for (const { path, cloud, paint, k } of streams) {
      paint.color.copy(poor).lerp(rich, oxygen * 0.69);
      // Express distance in fractions of one returned stroke. More
      // inflow than discharge packs extra cells behind the leading edge.
      // At the valve only inflow can advance a cell. At the far boundary
      // valve displacement cancels and the lung flow sets its exit.
      for (let i = 0; i < 48; i++)
        for (let beat = -1; beat < 2; beat++) {
          const n = 131 * k + i;
          const start = (i + noise(n + 20) * 0.97) / 48 + beat;
          const t = trunkFraction(flow, start);
          if (t <= 0 || t >= 1) continue;
          path.getPoint(t, point);
          path.getTangent(t, tangent);
          side.crossVectors(tangent, axis).normalize();
          up.crossVectors(side, tangent);
          const a = noise(n + 6) * Math.PI * 2 + t * 0.56;
          const spread =
            (1.2 + noise(n + 1) * 6.25) *
            (1 - 0.53 * (1 - aperture) * (1 - smooth(0, 0.16, Math.abs(t - 1 / 6))));
          point.addScaledVector(side, spread * Math.cos(a)).addScaledVector(up, spread * Math.sin(a));
          const valveFade = aperture + (1 - aperture) * smooth(0.026, 0.08, Math.abs(t - 1 / 6));
          const r =
            (0.44 + 0.425 * noise(n + 8)) *
            smooth(0, 0.1, t) *
            (1 - smooth(0.85, 1, t)) *
            smooth(5, 13, point.distanceTo(eye)) *
            valveFade;
          if (r > 0.03)
            cloud.put(point.x, point.y, point.z, r, r, r, n * 4 + t * 4, n * 0.89 + t * 7, n * 0.41 - t * 3);
        }
      cloud.end();
    }
  };
}

export function pulmonaryOutlet(): InteriorScene {
  const d = diorama(),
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
  body.add(wall);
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
      valve(aperture);
      cells(flow, aperture, eye, Math.min(1, f.venousContent / 210));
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
