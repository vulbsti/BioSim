import * as T from "three";
import { diorama, tissue, sheet, v3, pi, sin, cos, smooth, noise, type InteriorScene } from "./tissue";
import { disc, spot, scatter, type Section } from "./cells";
import { lipidCoat } from "./fatParcel";

// Illustrative section at the left venous angle. The terminal duct opens
// obliquely into the venous lumen. Both linings meet at one elliptical rim.
// Dimensions and the forward pulse are chosen for legibility.
const cy = -1.6,
  R = 3.52,
  A = 1.74,
  B = 1.45;
const root = (z: number, r = R) => cy + Math.sqrt(Math.max(0, r * r - z * z));
const seam = (v: number) => Math.sqrt(Math.max(0, 1 - v * v));
const inv = (v: number) => Math.asin(Math.min(1, Math.max(0, v)));
type Point = (p: T.Vector3, u: number, v: number, slit: number, color: T.Color) => void;

function vesselWalls(room: Section) {
  const bands: ((gap: number) => void)[] = [];
  const p = v3(),
    color = new T.Color();
  function band(duct: boolean, rows: number, cols: number, draw: Point) {
    const s = sheet(rows, cols);
    const m = tissue(0xffffff, "edge", duct ? 0.359 : 0.394, 1.53, 0.043);
    const mesh = room.add(duct ? "duct" : "vein", new T.Mesh(s.g, m));
    bands.push((slit) => {
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j <= cols; j++) {
          const u = i / rows,
            v = j / cols,
            k = i * (cols + 1) + j;
          draw(p, u, v, slit, color);
          s.points.setXYZ(k, p.x, p.y, p.z);
          const run = duct ? p.y : p.x,
            around = duct ? p.x - 0.54 * p.y : p.y;
          const grain =
            0.847 +
            0.106 * sin(p.x * 2.77 + 1.7 * cos(1.82 * p.z) + p.y * 1.13) +
            0.107 * cos(9.54 * around + 1.17 * sin(2 * run) + 1.36 * p.z) +
            0.064 *
              sin(39 * around + 12 * p.z + 1.57 * cos(3.14 * run + around) + 2.87 * cos(8 * around + run));
          s.color.setXYZ(k, grain * color.r, grain * color.g, grain * color.b);
        }
      s.finish();
      mesh.geometry.boundingSphere = null;
    });
  }
  const layer = (t: number, k: number) => 0.59 + 0.33 * cos(24 * t) + 0.11 * sin(7 * k + 4 * t);
  function vein(p: T.Vector3, u: number, v: number, slit: number, t: number, end = 0) {
    const r = R + t * 0.44,
      half = A + t * 0.31;
    const x =
      u < 0.31
        ? -10.8 + ((10.8 - half) * u) / 0.31
        : u > 0.69
          ? half + ((10.8 - half) * (u - 0.69)) / 0.31
          : ((u - 0.5) * half) / 0.19;
    const outer = inv(slit / r),
      hole = inv(((B + t * 0.31) * seam(x / half)) / r);
    // Back, upper lip and lower lip. Collapse the upper lip where
    // the cut reaches the open mouth. Never bridge the duct with a cap.
    const angle =
      end === 1
        ? Math.max(hole, outer)
        : end === -1
          ? pi - outer
          : v < 0.74
            ? -hole - ((pi - hole) * v) / 0.74
            : -pi - (outer * (v - 0.74)) / 0.26;
    p.set(x, cy + r * cos(angle), r * sin(angle));
    return { hole, outer, r, x };
  }
  for (const t of [0, 1]) {
    band(false, 200, 100, (p, u, v, slit, c) => {
      vein(p, u, v, slit, t);
      c.setHex(t ? 0x5e7da4 : 0x903745);
    });
    band(false, 200, 25, (p, u, v, slit, c) => {
      const { hole, outer, r } = vein(p, u, v, slit, t, 1);
      const turn = hole + Math.max(0, outer - hole) * v;
      p.y = cy + r * cos(turn);
      p.z = r * sin(turn);
      c.setHex(t ? 0x5e7da4 : 0x903745);
    });
  }
  // Two separate upper edges end on the rim. A single strip here
  // would leave a thin bridge across the duct when the wall is open.
  for (const side of [-1, 0, 1])
    band(false, side ? 100 : 200, 9, (p, u, t, slit, c) => {
      const width = 0.19 * seam(slit / (B + 0.31 * t));
      const cut = side === 0 ? u : 0.5 + side * (width + u * (0.5 - width));
      vein(p, cut, 1, slit, t, side ? 1 : -1);
      c.setHex(0xee9e8e).multiplyScalar(0.64 + 0.36 * layer(t, u));
    });
  function duct(p: T.Vector3, u: number, v: number, slit: number, t: number) {
    const a = A + t * 0.31,
      b = B + t * 0.31;
    const angle = pi - inv(slit / b) + (pi + 2 * inv(slit / b)) * v;
    const z = b * sin(angle);
    const swell = 1 + 0.115 * Math.pow(sin(pi * u), 2);
    p.set(
      a * cos(angle) * swell + 3.87 * u - 0.46 * sin(pi * u),
      root(z, R + t * 0.44) + 6.08 * u,
      z * swell,
    );
  }
  for (const t of [0, 1])
    band(true, 44, 100, (p, u, v, gap, c) => {
      duct(p, u, v, gap, t);
      c.setHex(t ? 0x3c9686 : 0x327263);
    });
  for (const v of [0, 1])
    band(true, 44, 8, (p, u, t, gap, c) => {
      duct(p, u, v, gap, t);
      c.setHex(0x9ee7c6).multiplyScalar(0.74 + 0.24 * layer(t, u));
    });
  band(true, 100, 8, (p, v, t, gap, c) => {
    duct(p, 1, v, gap, t);
    c.setHex(0x95ddbe).multiplyScalar(0.6 + 0.32 * layer(t, v));
  });
  let old = -1;
  return (open: number) => {
    if (old === open) return;
    old = open;
    const slit = (R + 0.44) * (1 - open);
    for (const draw of bands) draw(slit);
  };
}

// Each cusp starts along an arch on the inner wall of the terminal
// duct. The two arches descend to common attachments on either side
// of the opening. Their free margins meet just inside the vein. A small
// recess remains between the back of the cusp and the inner lining.
function cusp(room: Section, side: number) {
  const s = sheet(48, 72),
    lip = sheet(72, 9);
  const id = side < 0 ? "near" : "far";
  const mat = tissue(0xffffff, "edge", 0.28, 2.58, 0.018);
  room.add(id, new T.Mesh(s.g, mat));
  room.add(id, new T.Mesh(lip.g, tissue(0xffd6af, "vessel", 0.28, 2.8, 0.011)));
  for (let j = 0; j <= s.columns; j++) {
    const a = j / s.columns;
    for (let i = 0; i <= s.rows; i++) {
      const k = i * (s.columns + 1) + j,
        t = i / s.rows;
      const strand =
        13 * a + 1.4 * sin(6 * a + side * 0.26) + 0.56 * sin(4 * t - 9 * a) + 0.46 * sin(6 * t + 5 * a);
      const crease = 0.5 + 0.5 * Math.cos(6.283 * strand);
      const fibres = 0.055 * sin(14 * strand + side * 31) + 0.054 * cos(49 * strand + side);
      const shade =
        (0.6 + 0.4 * smooth(0, 0.27, t)) * (0.85 + 0.12 * crease + fibres + 0.1 * sin(a * 31 + side * 0.4));
      const gold = 0.74 - 0.17 * smooth(0.28, 0.01, t) + 0.11 * t;
      s.color.setXYZ(k, shade, shade * gold, shade * (0.48 + 0.16 * t));
    }
  }
  let past = -1,
    prior = -1;
  return (open: number, gate: number) => {
    if (past === open && prior === gate) return;
    past = open;
    prior = gate;
    const cut = Math.min(1, ((R + 0.44) * (1 - open)) / B);
    for (let j = 0; j <= s.columns; j++) {
      const a = -pi / 2 + ((pi / 2 + Math.asin(cut)) * j) / s.columns;
      const z = B * sin(a),
        w = cos(a);
      const base = (0.351 + 0.021 * side + 0.016 * sin(a * 5 + side)) * w;
      const rootY = root(z);
      const lipY = rootY - w * (0.245 + 0.104 * cos(5 * a + 0.41) + 0.093 * gate);
      const edgeX =
        w * (-0.075 + 0.075 * sin(a * 4.63) + side * gate * (1.26 + 0.067 * side + 0.034 * cos(7 * a)));
      for (let i = 0; i <= s.rows; i++) {
        const t = i / s.rows,
          k = i * (s.columns + 1) + j;
        const bend = sin(pi * t);
        const fold = sin(a * 11.35 + side * 0.76 + t * 3.7) + 0.28 * cos(a * 19 + side * 2 + t * 4);
        const y =
          rootY + 6.08 * base * (1 - t) + (lipY - rootY) * t - w * bend * (0.46 + 0.064 * fold + 0.05 * side);
        // Match the exact oval section, tilt and dilation at the root
        // and stay on its luminal side as the pocket opens.
        const u = Math.max(0, (y - rootY) / 6.08);
        const swell = 1 + 0.115 * sin(pi * u) ** 2;
        const attachment = 3.87 * u - 0.46 * sin(pi * u) + side * A * w * swell * (1 - t);
        const x = attachment + edgeX * t + w * bend * side * (-0.214 + 0.105 * gate + 0.032 * fold);
        s.points.setXYZ(k, x, y, z * swell);
      }
      for (let r = 0; r <= lip.columns; r++) {
        const phi = (2 * pi * r) / lip.columns;
        const rad = 0.031 * w * (1 + 0.12 * sin(7 * a + side));
        lip.points.setXYZ(
          j * (lip.columns + 1) + r,
          edgeX + side * rad * (1 + cos(phi)),
          lipY + rad * sin(phi),
          z,
        );
      }
    }
    s.finish();
    lip.finish();
  };
}

export function lymphPass(t: number) {
  const gate = smooth(0.13, 0.314, t) * smooth(0.785, 0.546, t);
  const above = 1 - smooth(-0.07, 0.462, t),
    below = smooth(0.419, 0.74, t);
  const y = root(0) + above * 5.37 - 3.33 * below;
  const x = 0.507 * (y - root(0)) - 8.26 * smooth(0.59, 1.06, t);
  return { gate, x, y };
}

// The open section ends close to the inlet. From the venous side
// the same wall continues around a bend beyond the viewing plane.
function upstream(room: Section) {
  const s = sheet(76, 104);
  for (let i = 0; i <= s.rows; i++) {
    const u = i / s.rows;
    for (let j = 0; j <= s.columns; j++) {
      const k = i * (s.columns + 1) + j,
        theta = (2 * pi * j) / s.columns;
      const r = 1 + 0.063 * sin(17 * u);
      const x = A * cos(theta) * r,
        z = B * sin(theta) * r;
      s.points.setXYZ(
        k,
        x + 3.87 + 2.91 * sin(u * 3.34) + 3.2 * u * u,
        root(B * sin(theta)) + 6.08 + 11.2 * u,
        z - 6.4 * u * u,
      );
      const h = (1 - smooth(0.027, 0.94, u)) * (0.96 + 0.13 * cos(4.4 * u + 13 * theta)) + 0.035;
      s.color.setXYZ(k, h, h, h);
    }
  }
  s.finish();
  return room.add("duct", new T.Mesh(s.g, tissue(0x327263, "edge", 0.44, 1.4, 0.034)));
}

export function lymphValveScene(): InteriorScene {
  const room = diorama(),
    walls = vesselWalls(room),
    extra = upstream(room),
    a = cusp(room, -1),
    b = cusp(room, 1);
  const red = tissue(0xb5111d, "vessel", 0.36, 1, 0.017);
  const cells = scatter(room, "blood", disc(24), red, 60);
  const cargo = new T.Group();
  room.group.add(cargo);
  cargo.name = "arriving-fat";
  const core = room.add("fat", new T.Mesh(new T.SphereGeometry(0.86, 22, 16), spot(0xd76b0f, 0.12)), cargo);
  const gold = room.add("fat", new T.Mesh(lipidCoat(112, 0.92), spot(0xffc95e, 0.23)), cargo);
  // Deflect the upper stream around the swept volume of both flaps.
  // Each row gives vertical offset and depth at the mouth.
  const under = [
    [-2.23, -0.83],
    [-1.29, -2.08],
    [0.16, -2.52],
    [1.42, -2.02],
    [0.82, -0.86],
    [-0.51, -1.13],
  ];
  const update: InteriorScene["update"] = (f, _dt, _breath, target, open, t = 0.472) => {
    const { gate, x, y } = lymphPass(t);
    extra.visible = open === 0 && room.group.userData.zone === "from-vein";
    walls(open);
    a(open, gate);
    b(open, gate);
    cargo.position.set(x, y, 0.02);
    cargo.scale.setScalar(0.535);
    gold.rotation.set(0.7 * sin(7 * t), 4 * t, 2 * t);
    core.visible = gold.visible = f.lymphOutflow > 0;
    for (let lane = 0; lane < 6; lane++)
      for (let j = 0; j < 10; j++) {
        const i = 10 * lane + j;
        const pulse = t + 0.028 * sin(4 * pi * t);
        const u =
          (j + 0.47 * lane + 0.44 * noise(i + 43) + 12 - (3.3 + 1.92 * noise(lane + 78)) * pulse) % 10;
        const x = (u - 5) * 2.31;
        if (Math.abs(x) > 10.23) continue;
        const angle = (lane - 2) * 0.58 + 0.156 * sin(0.65 * x + 1.63 * t) + 0.083 * cos(1.22 * x + t * 5);
        const depth = 2.44 + 0.17 * sin(2.6 * i + t * 4);
        const z = lane === 5 ? -1.16 : -depth * cos(angle);
        const h = lane === 5 ? -0.01 + 0.26 * sin(i + 2 * t) : depth * sin(angle);
        const r = (0.468 + 0.17 * noise(0.16 * i)) * smooth(10.25, 9.66, Math.abs(x));
        const turn = smooth(6.75, 2.8, Math.abs(x + 0.35));
        cells.put(
          x,
          cy + h + turn * (under[lane][0] - h),
          z + turn * (under[lane][1] - z),
          r,
          r,
          r,
          0.35 * sin(i + x * 0.62),
          0.92 + sin(3 * u + i * 2.4) * 0.82,
          0.72 * cos(i * 0.72 + t * 2),
        );
      }
    cells.end();
    room.focus(target);
  };
  return { ...room, update };
}
