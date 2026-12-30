import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ribbon } from "./hemoglobin";
import { v3, smooth, sin, cos, noise } from "./tissue";
import { type Section, spot, scatter } from "./cells";
import coords from "./brush.json" with { type: "json" };

const nano = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
export const carrierX = 3.32;
// Move each cross section of a reference ribbon to the same residue
// on the other two traces. Keeping the frame avoids twisting the strip.
export function carrierTrace(traces = coords.transporter, weight = 1.43) {
  const segments = traces.map((run) => {
    const [open, held, inner] = run.trace.map((pts) => pts.map(nano));
    const g = ribbon(
      held.map((p) => p.clone().multiplyScalar(10)),
      run.helices,
      4,
      8,
      weight,
    );
    g.scale(0.1, 0.1, 0.1);
    const poses = [open, held, inner].map((pts) => new T.CatmullRomCurve3(pts));
    const point = g.getAttribute("position");
    const states = [point.clone(), point.clone()];
    const n = (held.length - 1) * 4;
    for (let i = 0; i <= n; i++) {
      const mid = poses[1].getPoint(i / n);
      for (let k = 0; k < 2; k++) {
        const d = poses[2 * k].getPoint(i / n).sub(mid);
        for (let j = 0; j <= 8; j++) {
          const a = i * 9 + j;
          states[k].setXYZ(a, point.getX(a) + d.x, point.getY(a) + d.y, point.getZ(a) + d.z);
        }
      }
    }
    g.morphAttributes.position = states;
    return g;
  });
  const joined = mergeGeometries(segments);
  for (const g of segments) g.dispose();
  return joined;
}
export const carrierPose = (t: number, without: boolean) => {
  const lid = without ? 0 : smooth(0.532, 0.645, t);
  const release = without ? 0 : smooth(0.682, 0.79, t);
  const reopen = without ? 0 : smooth(0.979, 1, t);
  return { outer: 1 - lid + reopen, inner: release - (without ? 0 : smooth(0.946, 0.979, t)), release };
};
export function carrier(s: Section, plane: T.Plane) {
  const coat = spot(0x248f97, 0.106);
  coat.side = T.DoubleSide;
  coat.clippingPlanes = [plane];
  const protein = s.add("carrier", new T.Mesh(carrierTrace(), coat));
  protein.position.x = carrierX;
  const markers = Object.entries(coords.gates).map(([id, points]) => {
    const tip = spot(0x8befe4, 0.25);
    const geom = new T.SphereGeometry(0.198, 24, 18);
    tip.clippingPlanes = [plane];
    const mesh = s.add("doors", new T.Mesh(geom, tip));
    return { inside: [290, 396, 77, 296].includes(Number(id)), mesh, poses: points.map(nano) };
  });
  const shut = new T.Color(0x9f85df),
    open = new T.Color(0x8fe5bd);
  return (q: ReturnType<typeof carrierPose>) => {
    const blend = protein.morphTargetInfluences!;
    blend[0] = q.outer;
    blend[1] = q.inner;
    for (const {
      inside,
      mesh,
      poses: [a, b, c],
    } of markers) {
      mesh.position
        .copy(b)
        .multiplyScalar(1 - q.outer - q.inner)
        .addScaledVector(a, q.outer)
        .addScaledVector(c, q.inner);
      mesh.position.x += carrierX;
      mesh.material.color.copy(shut).lerp(open, inside ? q.inner : q.outer);
      mesh.material.emissive.copy(mesh.material.color);
    }
  };
}

// A small patch of one microvillus, cut toward the viewer. Marker
// spacing and waviness serve to distinguish the two leaflets.
export function brushMembrane(s: Section, plane: T.Plane, center = carrierX, radius2 = 7.92) {
  const lipid = (color: number) => {
    const p = spot(color, 0.045);
    p.clippingPlanes = [plane];
    return p;
  };
  const heads = scatter(s, "membrane", new T.IcosahedronGeometry(1, 2), lipid(0xbd7665), 1800);
  const tails = scatter(s, "membrane", new T.CylinderGeometry(1, 0.76, 1, 7), lipid(0x894f5a), 3600);
  for (const sign of [-1, 1])
    for (let i = -19; i <= 18; i++)
      for (let j = -13; j <= 6; j++) {
        const k = i * 147 + j * 27 + sign;
        const x = 0.517 * i + sign * 0.054 + 0.075 * noise(k);
        const z = 0.511 * j + 0.135 * (i % 2) + 0.112 * noise(k + 0.44);
        if ((x - center) ** 2 + z * z < radius2) continue;
        const y = 0.14 * sin(0.67 * x) + 0.11 * cos(0.73 * z) + sign * (1.826 + 0.054 * sin(k));
        const r = 0.222 + 0.04 * noise(k + 0.66);
        heads.put(x, y, z, r, r * 0.97, r);
        for (const dx of [-1, 1])
          tails.put(x + dx * 0.111, y - sign * 0.961, z, 0.092, 1.591, 0.096, dx * 0.088, 0.097 * sin(k));
      }
  heads.end();
  tails.end();
}
