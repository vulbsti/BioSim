import * as T from "three";
import { cos, sin, pi, noise, sheet, v3 } from "./tissue";
import { scatter, type Section } from "./cells";
import { dock, halfThickness, neckRadius, type Profile, type Membrane } from "./recruitment";

const up = v3(0, 1, 0);
export function place(p: Profile, angle: number, offset: number, point: T.Vector3, n: T.Vector3) {
  const x = sin(angle),
    z = -cos(angle);
  n.set(-x * sin(p.theta), cos(p.theta), -z * sin(p.theta));
  return point.set(dock + x * p.r, p.y, z * p.r).addScaledVector(n, offset);
}
const lipid = (color: number) => new T.MeshStandardMaterial({ color, side: T.DoubleSide, roughness: 0.49 });
const capPath = (m: Membrane, u: number) => m.cap(sin(pi * u * 0.5));
const turnPath = (m: Membrane, u: number) => m.neck(u);
function planePath(m: Membrane, u: number, angle: number): Profile {
  const end = Math.min((angle < 0 ? 87 + dock : 87 - dock) / Math.abs(sin(angle)), 42 / cos(angle));
  return { r: m.edge + (end - m.edge) * u, y: 0, theta: 0 };
}
// Split longitudinally. The rim carries individually visible heads and
// paired tails on each leaflet. The material behind gives the bilayer depth.
export function lipidPatch(scene: Section) {
  const sphere = new T.IcosahedronGeometry(1, 1);
  const headG = new T.IcosahedronGeometry(1, 0);
  const stemG = new T.CylinderGeometry(0.104, 0.137, 1, 5);
  const pos = v3(),
    n = v3();
  const o = new T.Object3D();
  const head = (id: string, color: number, limit: number) => scatter(scene, id, sphere, lipid(color), limit);
  const tails = (id: string, limit: number) => scatter(scene, id, stemG, lipid(0x8c625d), limit * 2);
  const region = (
    id: string,
    rows: number,
    path: (m: Membrane, t: number, angle: number) => Profile,
    limit: number,
    pore = false,
  ) => {
    const faces = [-1, 1].map((sign) => {
      const data = sheet(rows, 54);
      const mesh = scene.add(id, new T.Mesh(data.g, lipid(sign === 1 ? 0x345568 : 0x253954)));
      return { data, mesh, sign };
    });
    const caps = [head(id, 0x8292bd, limit), head(id, 0x79cadd, limit)];
    const sticks = tails(id, 2 * limit);
    const grain = scatter(scene, id, headG, lipid(0x599caf), pore ? 800 : 5200);
    return (m: Membrane, proteins: T.Vector3[]) => {
      sticks.mesh.count = 0;
      const active = !pore || (m.opened && m.neck(0).theta > 0.00001);
      for (const { data, mesh, sign } of faces) {
        mesh.visible = active;
        if (!active) continue;
        for (let i = 0; i <= data.rows; i++) {
          const t = i / data.rows;
          for (let j = 0; j <= data.columns; j++) {
            const a = (j / data.columns - 0.5) * pi;
            const p = path(m, t, a);
            place(p, a, sign * 1.33, pos, n);
            data.points.setXYZ(i * (data.columns + 1) + j, pos.x, pos.y, pos.z);
          }
        }
        data.finish();
      }
      if (active) {
        for (let side = 0; side <= 1; side++) {
          const azimuth = pi * (side - 0.5);
          const A = path(m, 0, azimuth),
            B = path(m, 1, azimuth);
          const distance = pore
            ? A.theta * neckRadius
            : path === capPath
              ? m.diameter * (B.theta < 0.0001 ? 1 : B.theta / (2 * sin(0.5 * B.theta)))
              : B.r - A.r;
          for (let i = 0; i < 2; i++) {
            const sign = i * 2 - 1;
            const len = Math.max(0, distance + sign * (A.theta - B.theta) * halfThickness);
            const count = Math.round(len / 0.82);
            for (let j = 0; j < count; j++) {
              const idx = j + 171 * i + 411 * side;
              const u = (j + 0.5 + 0.08 * (noise(idx) - 0.5)) / count;
              // Equal arc spacing keeps the visible edge continuous as the
              // vesicle opens out and becomes part of the cell membrane.
              const point =
                path === capPath
                  ? m.cap(B.theta > 0.0001 ? sin(u * B.theta * 0.5) / sin(B.theta * 0.5) : u)
                  : path(m, u, azimuth);
              const h = 0.36 + 0.055 * noise(idx + 11);
              place(point, azimuth, sign * halfThickness, pos, n);
              if (proteins.some((p) => p.distanceToSquared(pos) < 7.2)) continue;
              caps[i].put(pos.x, pos.y, pos.z + 0.05, h, h, h);
              place(point, azimuth, sign * 0.805, pos, n);
              o.quaternion.setFromUnitVectors(up, n);
              o.scale.set(1, 1.39, 1);
              for (let k = -1; k <= 1; k += 2) {
                o.position.set(pos.x + k * 0.163 * n.y, pos.y - k * 0.163 * n.x, 0.09 + 0.06 * noise(idx));
                o.updateMatrix();
                sticks.mesh.setMatrixAt(sticks.mesh.count++, o.matrix);
              }
            }
          }
        }
        // A stippled distal surface reads in oblique and rotated views.
        const count = pore ? 740 : path === capPath ? 1340 : 4960;
        for (let j = 0; j < count; j++) {
          const a = (noise(33 + j * 5) - 0.5) * pi;
          const u = Math.sqrt(noise(908 + j * 7));
          const p = path === capPath ? m.cap(u) : path(m, u, a);
          if (-p.r * cos(a) > -0.55) continue;
          const sign = j % 2 === 0 ? 1 : -1;
          const scale = 0.26 + 0.145 * noise(485 + j);
          place(p, a, sign * 1.55, pos, n);
          grain.put(pos.x, pos.y, pos.z, scale);
        }
      }
      for (const h of caps) h.end();
      grain.end();
      sticks.mesh.instanceMatrix.needsUpdate = true;
      sticks.mesh.boundingSphere = null;
    };
  };
  const cap = region("vesicle", 42, capPath, 184);
  const bend = region("membrane", 12, turnPath, 40, true);
  const flat = region("membrane", 12, planePath, 228);
  return (m: Membrane, proteins: T.Vector3[]) => {
    cap(m, proteins);
    bend(m, proteins);
    flat(m, proteins);
  };
}
