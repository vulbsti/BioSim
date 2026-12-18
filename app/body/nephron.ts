import * as T from "three";
import { diorama, tissue, sheet, v3, sin, cos, pi, sat, noise, type InteriorScene } from "./tissue";
import { type Point, conduit, current, channelWall } from "./ducts";
import { scatter, smallBall, spot, disc, type Section } from "./cells";
import { waterState } from "./water";

function capsule(scene: Section) {
  const wrap = sheet(32, 85);
  for (let i = 0; i <= wrap.rows; i++) {
    const s = i / wrap.rows,
      theta = 0.95 * pi * (1 - s) + 0.39 * pi * s;
    for (let j = 0; j <= wrap.columns; j++) {
      const k = i * (wrap.columns + 1) + j,
        a = (j / wrap.columns) * 2 * pi;
      const open = Math.pow(Math.abs(cos(a)), 19);
      const radius = (26 + 1.1 * sin(a * 6) + 0.75 * cos(a * 3)) * (1 - 0.066 * open);
      const ripple = 1 + 0.023 * sin(13 * a + theta * 4);
      wrap.points.setXYZ(
        k,
        -58 + radius * ripple * sin(theta) * cos(a),
        23 + radius * 0.92 * sin(theta) * sin(a),
        -2 + 26 * cos(theta) - 10 * open,
      );
      wrap.color.setXYZ(k, 0.87 + 0.17 * noise(k), 0.88 + 0.13 * sin(a * 13), 0.75 + 0.2 * s);
    }
  }
  wrap.finish();
  scene.add("filter", new T.Mesh(wrap.g, tissue(0xe59e70, "mucosa", 0.42, 0.61)));
  const edge = new T.CatmullRomCurve3(
    Array.from({ length: 85 }, (_, i) => v3().fromBufferAttribute(wrap.points, wrap.rows * 86 + i)),
    true,
  );
  scene.add(
    "filter",
    new T.Mesh(new T.TubeGeometry(edge, 95, 1.4, 12, true), tissue(0xf8c287, "vessel", 0.3, 0.56)),
  );
}

function tubule(
  scene: Section,
  id: string,
  points: Point[],
  radius: number,
  count: number,
  paint: T.MeshStandardMaterial,
) {
  const path = new T.CatmullRomCurve3(points.map((p) => v3(...p)));
  const g = channelWall(path, radius, count * 2, 0.66);
  scene.add(id, new T.Mesh(g, tissue(0xd59559, "vessel", 0.37, 0.64)));
  const lining = scatter(
    scene,
    id,
    new T.SphereGeometry(1, 9, 8),
    tissue(0xf3bb82, "vessel", 0.34, 0.58),
    count * 2,
  );
  const dots = scatter(scene, id, smallBall(), tissue(0x924643, "vessel", 0.35, 0.64), count * 2);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      p = path.getPointAt(t),
      d = path.getTangentAt(t);
    for (const s of [-1, 1]) {
      const seed = i * 5 + s,
        r = radius * (0.89 + 0.04 * noise(seed + 17)) * s;
      const x = p.x + d.y * r,
        y = p.y - d.x * r,
        z = p.z + radius * 0.38;
      const w = radius * (0.19 + noise(seed) * 0.12);
      lining.put(x, y, z, (path.getLength() / count) * 0.65, w, w * 1.5, Math.atan2(d.y, d.x));
      dots.put(x + 0.15, y, z + w * 1.18, w * 0.49, w * 0.48, w * 0.32);
    }
  }
  lining.end();
  dots.end();
  const core = scene.add(id, new T.Mesh(conduit(points, radius * 0.67, count * 2, 14), paint));
  return { core, path };
}

function curls() {
  const loops: Point[][] = [];
  // Each capillary arc starts at an incoming division and rejoins a
  // smaller outgoing vessel. Open gaps show filtrate entering the cup.
  for (let i = 0; i < 6; i++) {
    const angle = (i - 2.4) * 0.94;
    const x = cos(angle),
      y = sin(angle);
    const mid: Point = [-59 + 10 * x, 23 + 10 * y, 6 + 3.9 * cos(i * 4)];
    const points: Point[] = [
      [-72, 28, 2],
      [-65, 27, 3],
    ];
    for (let j = 0; j <= 16; j++) {
      const a = 2 * pi * (j / 16 - 0.5);
      points.push([
        mid[0] + x * (7.6 * cos(a) + 2 * sin(a * 4 + i)) - y * 5.8 * sin(a),
        mid[1] + y * (7.1 * cos(a) + 2 * sin(a * 4 + i)) + x * (6.1 + 1.25 * sin(i)) * sin(a),
        mid[2] + 3.35 * sin(a * 3 + i),
      ]);
    }
    points.push([-64, 20, 1], [-71, 19, 3]);
    loops.push(points);
  }
  return loops;
}

export function nephronScene(): InteriorScene {
  const scene = diorama();
  const filter = current(0xaa1a2a, 0xef412d, 3.2),
    blood = current(0x861c2a, 0xd13c30, 7.2);
  const liquid = current(0x4497aa, 0x93fafc, 9),
    urine = current(0xad6521, 0xffcd57, 4);
  const cellFlow = scatter(scene, "blood", disc(), tissue(0xe62c32, "vessel", 0.32, 0.88), 224);
  const water = scatter(scene, "recovery", smallBall(), spot(0x7ff2fc, 0.4), 80);
  const filtered = scatter(scene, "filter", smallBall(), spot(0x82d9e7, 0.32), 64);
  const channels = scatter(
    scene,
    "gate",
    new T.TorusGeometry(1, 0.28, 6, 11),
    tissue(0x64efff, "vessel", 0.22, 0.77),
    26,
  );
  capsule(scene);
  const supply: Point[] = [
    [-99, 37, 3],
    [-86, 32, 4],
    [-72, 28, 2],
  ];
  const drainage: Point[] = [
    [-71, 19, 3],
    [-83, 17, 2],
    [-90, 4, 1],
    [-76, -10, 0.4],
    [-51, -14, 0],
    [-32, -25, 0],
    [-29, -48, 0],
    [-21, -57, -2],
    [1, -59, 1],
    [24, -54, 0],
    [29, -37, 0],
    [32, -20, -1],
    [42, -11, -1],
    [50, -24, -1],
    [47, -49, -1],
    [61, -58, -2],
    [84, -53, 1],
    [86, -33, 0.1],
    [84, -17, 0.3],
    [89, 4, -0.2],
    [85, 23, 1],
    [92, 51, 1],
  ];
  const vessels = [supply, ...curls(), drainage].map((points, i, list) => {
    const distal = i === list.length - 1;
    const radius = i === 0 ? 3.4 : distal ? 2.76 : 2.26;
    const geo = conduit(points, radius, distal ? 198 : 55, 13);
    scene.add(distal || i === 0 ? "blood" : "filter", new T.Mesh(geo, distal ? blood.paint : filter.paint));
    const path = geo.parameters.path;
    return { path, radius, n: Math.ceil(path.getLength() / 8) };
  });
  const convoluted: Point[] = [
    [-37, 24, 1],
    [-28, 25, 1],
    [-23, 36, 2],
    [-26, 46, 3],
    [-15, 51, 1],
    [-5, 45, 0],
    [-8, 34, 1],
    [-16, 28, 2],
    [-14, 13, 1],
    [-20, 4, 2],
    [-15, -11, 1],
    [-17, -34, 1],
    [-14, -45, 1],
    [-4, -48, 1],
    [8, -43, 0.3],
    [11, -26, 1],
    [10, -11, 1],
    [6, 7, 1],
    [1, 19, 1],
    [17, 26, 2],
    [12, 41, 1],
    [22, 50, 1],
    [34, 44, 3],
    [30, 30, 0],
    [42, 23, 1],
    [50, 35, 0],
    [58, 33, 1],
    [66, 23, 1],
  ];
  const tub = tubule(scene, "tubule", convoluted, 5.3, 96, liquid.paint);
  const collect: Point[] = [
    [67, 56, 1],
    [67, 27, 1],
    [68, 13, 1],
    [67, -10, 1],
    [69, -33, 1],
    [67, -55, 1],
  ];
  const duct = tubule(scene, "duct", collect, 9, 32, urine.paint);
  const core = duct.core.geometry,
    original = core.attributes.position.array.slice();
  const takeBack = Array.from({ length: 22 }, (_, i) => {
    const t = 0.254 + 0.163 * (i / 22);
    const here = tub.path.getPointAt(t),
      there = drainage[i < 7 ? 4 : i < 17 ? 5 : 6];
    return { here, end: v3(...there) };
  });
  const pores = Array.from({ length: 20 }, (_, i) => {
    const f = 0.38 + 0.52 * (i / 20),
      p = duct.path.getPointAt(f);
    const side = i % 2 === 1 ? -1 : 1;
    return { p, side, threshold: noise(215 + i) };
  });
  // A continuation of the surrounding tissue, recessed behind the
  // exposed loop. Keep its lobules quieter than the active epithelium.
  const bed = scatter(scene, "", new T.SphereGeometry(1, 12, 9), tissue(0x4e252c, "vessel", 0.63, 0.4), 180);
  for (let i = 0; i < 17; i++)
    for (let j = 0; j < 10; j++) {
      const k = i * 11 + j;
      const x = (i - 8) * 10.3 + 6 * noise(11 + k),
        y = (j - 4.5) * 10.5 + 4 * noise(71 + k);
      if (Math.hypot(x / 96, y / 55) > 1) continue;
      bed.put(
        x,
        y,
        -18 + 6 * noise(k + 60),
        6.5 + 3.8 * noise(k),
        7.1 + noise(817 + k) * 3.9,
        4.6 + noise(k + 100),
        4 * noise(k + 6),
      );
    }
  bed.end();
  let pulse = 0,
    drift = 0,
    returnFlow = 0;
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    update(f, dt, _, focus) {
      const state = waterState(f);
      scene.focus(focus);
      const inflow = state.filtered / 120;
      const residual = state.outflow;
      pulse += (dt * f.heartRate) / 60;
      drift += dt * 0.67 * inflow;
      returnFlow += dt * state.signal * 1.85;
      liquid.update(dt, 0.82, 1.7 * inflow);
      filter.update(dt, 0.32, 0.79 * inflow);
      blood.update(dt, 0.36, (1.4 * f.heartRate) / 60);
      urine.update(dt, 0.15 + 0.85 * residual, 2.35 * residual);
      for (const { path, n, radius } of vessels) {
        for (let i = 0; i < n; i++) {
          const t = ((i + pulse * 3.7 + 0.48 * noise(i)) % n) / n;
          const p = path.getPointAt(t),
            r = radius * 0.59;
          cellFlow.put(
            p.x,
            p.y,
            p.z + 0.9 * radius,
            r,
            r,
            r,
            sin(i),
            1.23 + 0.4 * sin(5 * pulse + i),
            i * 1.23,
          );
        }
      }
      cellFlow.end();
      for (let i = 0; i < 48; i++) {
        const t = (drift + noise(47 + i)) % 1,
          a = -2.24 + 4.48 * noise(i);
        const r = 16 + t * 6.9;
        const size = 0.86 * sin(t * pi) ** 0.5;
        filtered.put(-58 + r * cos(a), 23 + 0.9 * r * sin(a), 7 + sin(a * 4), size);
      }
      filtered.end();
      for (let i = 0; i < takeBack.length; i++) {
        const { here, end } = takeBack[i],
          t = (drift + noise(234 + i)) % 1;
        const p = here.clone().lerp(end, t);
        water.put(p.x, p.y, p.z + 3.1 + 2 * sin(t * pi), 1.02 * sin(pi * t) * state.fraction);
      }
      for (const { p, side, threshold } of pores) {
        const open = threshold < Math.sqrt(state.signal);
        if (open) {
          channels.put(p.x + side * 7.7, p.y, p.z + 6, 1.53, 1.5, 1.65);
          for (let j = 0; j < 2; j++) {
            const t = (returnFlow + threshold * 38 + j * 0.5) % 1,
              size = 1.33 * sin(pi * t) ** 0.5;
            water.put(p.x + side * (2 + 16 * t), p.y - 2 * t, p.z + 6.4 - 3 * t * t, size, size * 0.85, size);
          }
        }
      }
      channels.end();
      water.end();
      // The vertical passage retains a small gold core at low output.
      // Its cross-section emphasizes the changing fraction left after recovery.
      for (let i = 0; i <= 64; i++) {
        const center = duct.path.getPointAt(i / 64);
        const r = 0.32 + residual * 0.74;
        for (let j = 0; j <= 14; j++) {
          const k = i * 15 + j;
          core.attributes.position.setXYZ(
            k,
            center.x + (original[3 * k] - center.x) * r,
            center.y + (original[3 * k + 1] - center.y) * r,
            center.z + (original[3 * k + 2] - center.z) * r,
          );
        }
      }
      core.attributes.position.needsUpdate = true;
    },
  };
}
