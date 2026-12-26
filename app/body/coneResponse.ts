import * as T from "three";
import { coneResponse, type ConeResponse } from "../simulation/coneResponse";
import { focusAt } from "../simulation/focus";
import { onStripe } from "../simulation/coneLight";
import { signalCone } from "./coneSignalStudy";
import { diorama, noise, pi, sheet, smooth, tissue, v3, type InteriorScene } from "./tissue";

type Paint = T.MeshStandardMaterial;
type Station = [x: number, y: number, radius: number];

// The folds and the ribbon are enlarged at opposite ends. The long
// connection between them is shortened so both contacts stay in view.
export function coneSignalScene(): InteriorScene {
  const d = diorama(),
    unit = new T.SphereGeometry(1, 24, 16),
    bead = new T.SphereGeometry(1, 10, 9);
  const paint = (c: number, shine = 0.38) => tissue(c, "vessel", shine, 1.63, 0.032);
  function ball(name: string, m: Paint, x: number, y: number, z: number, a: number, b = a, c = a) {
    const o = d.add(name, new T.Mesh(a < 0.15 ? bead : unit, m));
    o.position.set(x, y, z);
    o.scale.set(a, b, c);
    return o;
  }
  function thread(name: string, points: T.Vector3[], r: number, m: Paint) {
    const path = new T.CatmullRomCurve3(points);
    return d.add(name, new T.Mesh(new T.TubeGeometry(path, Math.max(8, points.length * 3), r, 8, false), m));
  }
  const edge = () => paint(0xe59b84),
    wall = paint(0x944958),
    outside = paint(0xb26b63);
  // A real section: lipid membrane and two continuous raised cut edges.
  function section(name: string, stations: Station[], mat: Paint, rim: Paint) {
    const n = stations.length * 7,
      tangent = new T.CatmullRomCurve3(stations.map(([x, y, r]) => v3(x, y, r)));
    const a = sheet(n, 32),
      upper = [],
      lower = [];
    for (let i = 0; i <= n; i++) {
      const p = tangent.getPoint(i / n);
      for (let k = 0; k <= 32; k++) {
        const v = k / 32,
          t = pi * (v * 1.04 - 0.02);
        const r = p.z * (1 + 0.018 * Math.sin(p.x * 6.2 + t * 2) + 0.009 * Math.cos(p.x * 4.8 - t * 5));
        const q = v3(p.x, p.y + r * Math.cos(t), -r * Math.sin(t));
        a.points.setXYZ(i * 33 + k, q.x, q.y, q.z);
        a.g.getAttribute("uv").setXY(i * 33 + k, i / n, v);
        if (!k) upper.push(q);
        if (k === 32) lower.push(q);
      }
    }
    a.finish();
    d.add(name, new T.Mesh(a.g, mat));
    thread(name, upper, 0.065, rim);
    thread(name, lower, 0.065, rim);
  }
  section(
    "sensor",
    [
      [-11.2, 0.55, 0.02],
      [-11, 0.55, 0.77],
      [-10.6, 0.55, 1.36],
      [-9.7, 0.55, 1.52],
      [-6, 0.55, 1.52],
      [-5.5, 0.55, 1.26],
      [-5.28, 0.55, 0.29],
    ],
    outside,
    edge(),
  );
  const folds = paint(0xae7154, 0.31),
    thin = paint(0xffb675, 0.28);
  for (let j = 0; j < 23; j++) {
    const x = -10.72 + j * 0.228,
      r = 1.29 - 0.16 * Math.pow(Math.abs(j - 11) / 11, 4);
    const lamella = ball("sensor", folds, x, 0.55, -0.32, 0.094, r, 0.59);
    lamella.rotation.z = 0.026 * Math.sin(j * 0.66);
    const side = lamella.rotation.z;
    thread(
      "sensor",
      [-1, -0.5, 0, 0.5, 1].map((t) => v3(x - t * side, 0.55 + t * r, 0.14 + 0.21 * (1 - t * t))),
      0.029,
      thin,
    );
  }
  // Cilium, inner segment, nucleus and a shortened axon.
  const core = paint(0xe0ae8a),
    rod = paint(0xa74e52);
  for (let k = 0; k < 5; k++)
    thread(
      "body",
      [v3(-5.5, 0.37 + k * 0.09, 0), v3(-5, 0.34 + k * 0.1, 0.05), v3(-4.2, 0.29 + k * 0.13, 0)],
      0.049,
      core,
    );
  section(
    "body",
    [
      [-4.88, 0.55, 0.21],
      [-4.6, 0.54, 1.15],
      [-3.64, 0.53, 1.58],
      [-2.24, 0.49, 1.67],
      [-1.08, 0.34, 1.39],
      [0.28, 0.16, 1.72],
      [1.69, 0.12, 1.46],
      [2.74, 0.53, 0.58],
      [3.72, 0.97, 0.36],
      [4.99, 1.2, 0.34],
      [5.92, 1.25, 0.68],
      [6.2, 1.26, 0.89],
    ],
    wall,
    edge(),
  );
  for (let i = 0; i < 4; i++) {
    const y = -0.4 + i * 0.6;
    const m = ball("body", rod, -3.01 + 0.12 * noise(i), y, -0.12, 1.34, 0.285, 0.49);
    m.rotation.z = 0.08 * Math.sin(i * 4);
    const knots = Array.from({ length: 13 }, (_, j) =>
      v3(
        -4.07 + j * 0.183,
        y + (j % 2 ? 0.13 : -0.11) + 0.07 * Math.sin(5 * i + j),
        0.352 - 0.165 * Math.pow((j - 6) / 6, 2),
      ),
    );
    thread("body", knots, 0.032, core);
  }
  const nuclear = paint(0x80588e, 0.36),
    nucleolus = paint(0x633e6f);
  ball("body", nuclear, 0.51, 0.17, -0.28, 1.36, 1.39, 1.12);
  ball("body", nucleolus, 0.74, 0.17, 0.68, 0.45, 0.4, 0.18);
  for (let k = 0; k < 27; k++) {
    const t = k * 2.407,
      r = 0.4 + 0.77 * noise(k + 31);
    ball(
      "body",
      nucleolus,
      0.51 + r * Math.cos(t),
      0.17 + r * Math.sin(t),
      -0.28 + 1.12 * Math.sqrt(1 - (r / 1.38) ** 2),
      0.044 + 0.081 * noise(k),
    );
  }
  for (let j = -1; j <= 1; j++)
    thread(
      "body",
      [
        v3(1.87, 0.19 + 0.16 * j, -0.1),
        v3(2.92, 0.65 + 0.16 * j, -0.15),
        v3(4.37, 1.12 + 0.13 * j, 0.02),
        v3(6.12, 1.3 + 0.16 * j, -0.06),
      ],
      0.034,
      core,
    );

  // One presynaptic ribbon and the contact beneath it. Only a single
  // postsynaptic dendrite is shown, omitting adjacent horizontal cells.
  const ending = paint(0xb46857),
    contact = paint(0x538092, 0.36);
  section(
    "terminal",
    [
      [5.73, 1.22, 0.58],
      [6.32, 1.32, 1.27],
      [6.92, 1.22, 1.81],
      [7.73, 1.23, 1.89],
      [8.97, 1.15, 1.79],
      [9.61, 1.13, 1.43],
      [10.04, 1.22, 0.88],
      [10.24, 1.25, 0.02],
    ],
    ending,
    edge(),
  );
  const ribbon = paint(0x692f45),
    neck = paint(0xd58468);
  ball("terminal", ribbon, 7.98, 0.73, -0.06, 0.145, 1.21, 0.32);
  ball("terminal", neck, 8, -0.49, 0.07, 0.28, 0.13, 0.24);
  thread(
    "bipolar",
    [v3(7.98, -1.82, -0.03), v3(8.5, -3, -0.24), v3(9.58, -3.8, -0.52), v3(10.25, -5.47, -1)],
    0.61,
    contact,
  );
  const head = ball("bipolar", contact, 8.08, -2.18, -0.12, 1.96, 0.8, 0.92);
  head.rotation.z = 0.05;
  const receptors: ReturnType<typeof ball>[] = [];
  for (let k = 0; k < 12; k++) {
    const x = 6.69 + k * 0.247;
    const y = -1.44 - 0.29 * ((x - 8.1) / 1.36) ** 2 + 0.04 * (x - 8);
    receptors.push(ball("bipolar", paint(0x86c2c3, 0.31), x, y, 0.2, 0.099, 0.168, 0.155));
  }

  const ionPaint = () => new T.MeshStandardMaterial({ color: 0xc4ffe9, emissive: 0x238273, roughness: 0.23 });
  const packets = paint(0xd88f47, 0.29),
    cargo = new T.MeshStandardMaterial({ color: 0xffbe5f, emissive: 0xaf5310 });
  const active: Array<(s: ConeResponse, t: number) => void> = [];
  // The adjacent proteins rotate together as a gate narrows. Moving ions
  // only cross during the open portion, including in a scrubbed frame.
  function gate(x: number, y: number, side: number, k: number, terminal = false) {
    const name = terminal ? "terminal" : "gates";
    const gateMat = paint(0x469d98, 0.23),
      gateLip = paint(0xa6e3cd, 0.26),
      ions = ionPaint();
    const sides = [-1, 1].map((sign) => {
      const hinge = ball(name, gateMat, x + 0.33 * sign, y, 0.24, 0.205, 0.39, 0.32);
      const tooth = ball(name, gateLip, x + 0.22 * sign, y + 0.24 * side, 0.27, 0.14, 0.23, 0.27);
      return { hinge, tooth, sign };
    });
    const stream = Array.from({ length: 3 }, () => ball(name, ions, x, y, 0.27, 0.075));
    active.push((s, t) => {
      const loss = terminal ? s.calciumLoss : s.closure;
      const gate = smooth(0.04 + k * 0.145, 0.38 + k * 0.145, loss);
      for (const { hinge, tooth, sign } of sides) {
        hinge.rotation.z = side * sign * (0.08 + gate * 0.48);
        tooth.position.x = x + sign * (0.286 - 0.174 * gate);
        tooth.rotation.z = side * sign * gate * 0.55;
      }
      for (const [i, q] of stream.entries()) {
        const p = (t * 7 + 0.531 * k + i / 3) % 1;
        const r = 0.103 * (1 - gate) * Math.sin(pi * p) ** 0.47;
        q.position.set(
          x + 0.125 * Math.sin(p * 2 * pi) * Math.abs(2 * p - 1),
          y + side * (0.55 - p) * 2.65,
          0.31,
        );
        q.scale.setScalar(Math.max(0.0001, r));
        q.visible = r > 0.01;
      }
    });
  }
  for (let j = 0; j < 4; j++) gate(-9.73 + j * 1.19, j % 2 ? -0.96 : 2.05, j % 2 ? -1 : 1, j);
  gate(6.85, -0.53, -1, 0, true);
  gate(9.25, -0.48, -1, 2, true);
  // Tethered vesicles feed two fusion sites. The released material crosses
  // only the local cleft. Suppression removes successive fusion events.
  for (const sign of [-1, 1]) {
    const slots = Array.from({ length: 6 }, (_, k) => {
      const x = 7.98 + sign * (0.44 + 0.03 * Math.sin(k));
      const tether = thread("terminal", [v3(7.98, 0, 0), v3(x, 0, 0.11)], 0.022, neck);
      return { tether, packet: ball("terminal", packets, x, 0, 0.14, 0.17) };
    });
    const glutamate = Array.from({ length: 12 }, () => ball("terminal", cargo, 0, 0, 0, 0.061));
    const vesicle = ball("terminal", packets, 0, 0, 0.17, 0.17);
    active.push((s, t) => {
      const p = (t * 9 + (sign === 1 ? 0.47 : 0)) % 1;
      const x = 7.98 + sign * 0.43;
      const fuse = 1 - smooth(sign === 1 ? 0.14 : 0.38, sign === 1 ? 0.63 : 0.97, s.quiet);
      for (const [k, slot] of slots.entries()) {
        slot.packet.position.y = slot.tether.position.y = 0.03 + 0.4 * k - 0.4 * p * fuse;
        slot.packet.scale.setScalar(0.168 * (k === slots.length - 1 ? 0.4 + 0.6 * p * fuse : 1));
      }
      vesicle.position.set(x, -0.28 - 0.38 * smooth(0, 0.29, p) * fuse, 0.17);
      vesicle.scale.set(
        0.17 + 0.087 * fuse * smooth(0, 0.34, p),
        Math.max(0.01, 0.17 * (1 - fuse * smooth(0.12, 0.47, p))),
        0.16,
      );
      for (let i = 0; i < glutamate.length; i++) {
        const q = glutamate[i],
          f = (p - 0.2 - 0.12 * noise(i)) / 0.66;
        const end = receptors[(sign < 0 ? 2 : 6) + (i % 4)].position;
        const flight = smooth(0, 0.8, f);
        q.visible = f > 0 && f < 1 && fuse > 0.01;
        q.position.set(
          x + (end.x - x) * flight + 0.15 * (noise(i) - 0.5) * Math.sin(pi * flight),
          -0.68 + (end.y + 0.89) * flight,
          0.21 + 0.1 * noise(77 + i),
        );
        q.scale.setScalar(0.075 * fuse * (0.15 + 0.85 * Math.max(0, Math.sin(pi * f))));
        if (i < 4)
          receptors[(sign < 0 ? 2 : 6) + i].material.emissive
            .setRGB(0.65, 0.23, 0.02)
            .multiplyScalar(smooth(0.6, 0.9, f) * (1 - smooth(0.96, 1.09, f)) * fuse);
      }
    });
  }
  for (let i = 0; i < 32; i++) {
    const x = 6.67 + 2.91 * noise(134 + i),
      y = 0.28 + 2.27 * noise(413 + i);
    if (Math.abs(x - 8) > 0.78 || y > 2.33)
      ball("terminal", packets, x, y, -0.28 - 0.35 * noise(i), 0.13 + 0.033 * noise(40 + i));
  }
  const standard = focusAt(true, 100, 5.4),
    blueWall = new T.Color(0x4e638b),
    blueEnd = new T.Color(0x705e86);
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(_, dt, b, selection, cut, t = 0, delayed, study) {
      const s = coneResponse(study ? signalCone(study).id : onStripe.id, study?.optics ?? standard, t);
      d.focus(selection);
      const light = Math.sqrt(s.light);
      folds.emissive.setRGB(0.62 * light, 0.21 * light, 0.014 * light);
      thin.emissive.setRGB(light, 0.83 * light, 0.32 * light);
      outside.emissive.setRGB(0.52 * light, 0.2 * light, 0);
      wall.color.set(0x944958).lerp(blueWall, s.negative);
      ending.color.set(0xb46857).lerp(blueEnd, s.negative);
      for (const f of active) f(s, t);
    },
  };
}
