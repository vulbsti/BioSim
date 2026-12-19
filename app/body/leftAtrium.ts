import { atrialStrength, lateralSites } from "./atrialMuscle";
import { cavae } from "./cavalView";
import { rightLining, venousPath } from "./rightAtrium";
import { lumen, enlargedCells } from "./bloodSpace";
import * as T from "three";
import shell from "./atriumShell.json";
import { packedSurface } from "./packedSurface";
import { scatter } from "./cells";
import { atrialFlow, atrialFrame, ports } from "./atrialView";
import type { InteriorScene } from "./tissue";
import { diorama, noise, pi, sin, cos, smooth, v3 } from "./tissue";

// One continuous lumen. Split the triangle index only, so the illuminated
// edge of an inlet keeps the same normals as its surroundings.
function lineChamber() {
  const g = packedSurface(shell.atrium, 1),
    p = g.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const wall = new T.Color(0xb7524b),
    rim = new T.Color(0xe18a72),
    dark = new T.Color(0x712021);
  const q = v3(),
    v = v3(),
    col = new T.Color(),
    region = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let closest = Infinity,
      station = 0;
    for (const [j, port] of ports.entries()) {
      q.copy(v).sub(port.origin);
      const s = q.dot(port.axis),
        d = q.addScaledVector(port.axis, -Math.max(0, s)).length();
      if (d < closest) {
        closest = d;
        station = s;
        region[i] = d < port.radius * 1.75 && s > -7 ? j + 1 : 0;
      }
    }
    const d = 1 - smooth(6, 13, closest);
    col
      .copy(wall)
      .lerp(rim, d * (1 - smooth(1, 8, Math.abs(station + 2))))
      .lerp(dark, d * smooth(1, 17, station))
      .multiplyScalar(0.94 + 0.06 * cos(v.y * 0.74 + sin(v.z * 1.15) + cos(v.x * 0.55)));
    colors.setXYZ(i, col.r, col.g, col.b);
  }
  g.setAttribute("color", colors);
  const mesh = lumen(g, region, ports.length + 1);
  mesh.name = "Atrial lining";
  return mesh;
}

export function fromAtrium(right = false): InteriorScene {
  const openings = right ? cavae : ports;
  const scene = diorama(),
    group = scene.group;
  for (const light of group.children) if (light instanceof T.Light) light.intensity *= 0.29;
  group.name = right ? "Inside right atrium" : "Inside left atrium";
  const background = new T.Mesh(
    new T.SphereGeometry(160, 16, 12),
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x320713 }),
  );
  const lamp = new T.PointLight(0xffcfba, right ? 453 : 205, right ? 85 : 56, 1.54);
  lamp.position.set(-0.7, 1.8, 1.4);
  const rightWall = right ? rightLining() : null;
  const lining = rightWall ?? lineChamber(),
    room = new T.Group();
  room.matrixAutoUpdate = false;
  room.name = "Atrial openings";
  room.add(lining);
  group.add(room, lamp, background);
  const spot = new T.PointLight(0xffba91, 0, right ? 30 : 16, 1.35);
  room.add(spot);
  const ids = [
    right ? "ra" : "la",
    ...openings.map((p) => p.id),
    ...(right ? lateralSites.map((s) => s.id) : []),
  ];
  const discShape = enlargedCells();
  const streams = openings.map((port, k) => {
    const blood = new T.MeshStandardMaterial({
      color: 0xdd3025,
      roughness: 0.46,
      vertexColors: true,
      side: T.DoubleSide,
    });
    const count = right ? 135 : 39;
    const s = scatter(scene, port.id, discShape, blood, count);
    room.add(s.mesh);
    // Follow the inlet axis into the chamber then curve toward its outlet.
    // Each pair shares the modeled chamber timing.
    const { origin, axis } = port;
    const into = v3(-4, -20, -34);
    const path = right
      ? venousPath(k === 0)
      : new T.CatmullRomCurve3([
          origin.clone().addScaledVector(axis, 12),
          origin.clone().addScaledVector(axis, 4),
          origin.clone().addScaledVector(axis, -3),
          origin.clone().lerp(into, 0.63),
          v3(6, -33, -24),
        ]);
    const point = v3(),
      tangent = v3(),
      across = v3(),
      up = v3(),
      y = right ? v3(1, 0, 0) : v3(0, 1, 0);
    function fill(progress: number, eye: T.Vector3, oxygen: number) {
      blood.color.set(0x96142c).lerp(new T.Color(0xe5321e), oxygen);
      for (let i = 0; i < count; i++) {
        const n = 231 * k + i,
          t = ((i + noise(n + 9)) / count + progress + 2) % 1;
        path.getPoint(t, point);
        path.getTangent(t, tangent);
        across.crossVectors(tangent, y).normalize();
        up.crossVectors(across, tangent);
        const a = noise(n + 41) * pi * 2 + t;
        const spread = right
          ? (1.2 + 5.6 * Math.sqrt(noise(n + 19))) * (1 - 0.61 * smooth(0.56, 0.94, t))
          : (1.2 + noise(n + 19) * 1.75) * (1 + 0.95 * smooth(0.38, 0.85, t));
        point.addScaledVector(across, spread * cos(a)).addScaledVector(up, spread * sin(a));
        const r =
          (right ? 0.54 + noise(n + 3) * 0.34 : 0.43 + noise(n + 3) * 0.32) *
          smooth(0, 0.12, t) *
          (1 - smooth(0.72, 1, t)) *
          smooth(right ? 4.5 : 2.4, right ? 10 : 6.5, eye.distanceTo(point));
        if (r > 0.02)
          s.put(point.x, point.y, point.z, r, r, r, n + t * 5, t * pi * 2 + n * 0.26, n * 0.83 + t * 2);
      }
      s.end();
    }
    return { fill, discs: s.mesh, ...port };
  });
  return {
    group,
    update(f, _time, _breath, target, _opening, phase = 0.22, _late, study) {
      const c = study?.pulse;
      if (!c) return;
      const { side, position: at } = study.atrialView ?? { side: "la-left", position: 0.5 };
      const oxygen = Math.min(1, (right ? f.venousContent : f.content) / 210);
      const { inflow, stretch } = atrialFlow(c, phase, right);
      const lateral = right && side === "ra-wall";
      const { frame, eye } = atrialFrame(right && !lateral ? "ra-inlets" : side, at, stretch);
      if (right) {
        lining.morphTargetInfluences![0] = atrialStrength(c, phase);
        lamp.intensity = lateral ? 236 - 166 * at : 453;
        lamp.position.set(lateral ? -3.1 : -0.7, lateral ? 5 : 1.8, lateral ? -0.9 : 1.4);
      }
      room.matrix.copy(frame);
      room.matrixWorldNeedsUpdate = true;
      const isolated = rightWall?.selectMuscle(target) ?? false;
      for (const [i, m] of lining.material.entries()) {
        const dim = !!target && ids[i] !== target && !(right && target === "ra" && i >= 3);
        m.opacity = dim && !isolated ? (i === 0 ? 0.4 : 0.25) : 1;
        m.color.setScalar(isolated ? 1.24 : 1);
        const transparent = isolated || dim;
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.depthWrite = !transparent;
      }
      spot.intensity = 0;
      for (const inlet of streams) {
        inlet.fill(inflow.progress, eye, oxygen);
        if (inlet.id === target) {
          spot.position.copy(inlet.origin).addScaledVector(inlet.axis, -3.5);
          spot.intensity = right ? 61 : 18;
        }
      }
      scene.focus(target);
      if (right) for (const stream of streams) stream.discs.visible = !lateral;
    },
    pick(ray: T.Raycaster) {
      const hit = ray.intersectObject(room, true)[0];
      if (hit) return hit.object === lining ? ids[hit.face!.materialIndex] : hit.object.name;
    },
    dispose() {
      scene.dispose();
      for (const m of lining.material) m.dispose();
      lining.geometry.dispose();
      background.geometry.dispose();
      background.material.dispose();
    },
  };
}
