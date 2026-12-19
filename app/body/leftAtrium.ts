import * as T from "three";
import shell from "./atriumShell.json";
import { packedSurface } from "./packedSurface";
import { disc, scatter } from "./cells";
import { atrialFlow, atrialFrame, ports } from "./atrialView";
import type { InteriorScene } from "./tissue";
import { diorama, noise, pi, sin, cos, smooth, v3, tissue } from "./tissue";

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
  const segments: number[][] = [[], [], [], [], []];
  const idx = g.index!.array;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2];
    segments[region[b] === region[c] ? region[b] : region[a]].push(a, b, c);
  }
  let start = 0;
  g.clearGroups();
  for (const [j, indices] of segments.entries()) {
    g.addGroup(start, indices.length, j);
    start += indices.length;
  }
  g.setIndex(segments.flat());
  const paints = segments.map(() => {
    const m = tissue(0xffffff, "muscle", 0.31, 1.55, 0.077);
    m.side = T.BackSide;
    return m;
  });
  const mesh = new T.Mesh(g, paints);
  mesh.name = "Atrial lining";
  return mesh;
}

export function fromAtrium(): InteriorScene {
  const scene = diorama(),
    group = scene.group;
  for (const light of group.children) if (light instanceof T.Light) light.intensity *= 0.29;
  group.name = "Inside left atrium";
  const background = new T.Mesh(
    new T.SphereGeometry(160, 16, 12),
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x320713 }),
  );
  const lamp = new T.PointLight(0xffcfba, 205, 56, 1.54);
  lamp.position.set(-0.7, 1.8, 1.4);
  const lining = lineChamber(),
    room = new T.Group();
  room.matrixAutoUpdate = false;
  room.name = "Atrial openings";
  room.add(lining);
  group.add(room, lamp, background);
  const spot = new T.PointLight(0xffba91, 0, 16, 1.35);
  room.add(spot);
  const ids = ["la", ...ports.map((p) => p.id)];
  const discShape = disc(26);
  const cells = discShape.attributes.position;
  const stain = new T.BufferAttribute(new Float32Array(cells.count * 3), 3);
  for (let j = 0; j < cells.count; j++) {
    const depth = smooth(0.1, 0.76, Math.hypot(cells.getX(j), cells.getZ(j)));
    stain.setXYZ(j, 0.52 + 0.48 * depth, 0.4 + 0.6 * depth, 0.63 + 0.37 * depth);
  }
  discShape.setAttribute("color", stain);
  const streams = ports.map((port, k) => {
    const blood = new T.MeshStandardMaterial({
      color: 0xdd3025,
      roughness: 0.46,
      vertexColors: true,
      side: T.DoubleSide,
    });
    const s = scatter(scene, port.id, discShape, blood, 39);
    room.add(s.mesh);
    // Follow the inlet axis into the chamber then curve toward its outlet.
    // The combined filling curve controls the pace along all four paths.
    const { origin, axis } = port;
    const into = v3(-4, -20, -34);
    const path = new T.CatmullRomCurve3([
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
      y = v3(0, 1, 0);
    function fill(progress: number, eye: T.Vector3, oxygen: number) {
      blood.color.set(0x96142c).lerp(new T.Color(0xe5321e), oxygen);
      for (let i = 0; i < 39; i++) {
        const n = 231 * k + i,
          t = ((i + noise(n + 9)) / 39 + progress + 2) % 1;
        path.getPoint(t, point);
        path.getTangent(t, tangent);
        across.crossVectors(tangent, y).normalize();
        up.crossVectors(across, tangent);
        const a = noise(n + 41) * pi * 2 + t;
        const spread = (1.2 + noise(n + 19) * 1.75) * (1 + 0.95 * smooth(0.38, 0.85, t));
        point.addScaledVector(across, spread * cos(a)).addScaledVector(up, spread * sin(a));
        const r =
          (0.43 + noise(n + 3) * 0.32) *
          smooth(0, 0.12, t) *
          (1 - smooth(0.72, 1, t)) *
          smooth(2.4, 6.5, eye.distanceTo(point));
        if (r > 0.02)
          s.put(point.x, point.y, point.z, r, r, r, n + t * 5, t * pi * 2 + n * 0.26, n * 0.83 + t * 2);
      }
      s.end();
    }
    return { fill, ...port };
  });
  return {
    group,
    update(f, _time, _breath, target, _opening, phase = 0.22, _late, study) {
      const c = study?.pulse;
      if (!c) return;
      const { side, position: at } = study.atrialView ?? { side: "la-left", position: 0.5 };
      const oxygen = Math.min(1, f.content / 210);
      const { inflow, stretch } = atrialFlow(c, phase);
      const { frame, eye } = atrialFrame(side, at, stretch);
      room.matrix.copy(frame);
      room.matrixWorldNeedsUpdate = true;
      for (const [i, m] of lining.material.entries()) {
        const dim = !!target && ids[i] !== target;
        m.opacity = dim ? (i === 0 ? 0.4 : 0.25) : 1;
        m.transparent = dim;
        m.depthWrite = !dim;
      }
      spot.intensity = 0;
      for (const inlet of streams) {
        inlet.fill(inflow.progress, eye, oxygen);
        if (inlet.id === target) {
          spot.position.copy(inlet.origin).addScaledVector(inlet.axis, -3.5);
          spot.intensity = 18;
        }
      }
      scene.focus(target);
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
