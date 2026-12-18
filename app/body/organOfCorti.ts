import * as T from "three";
import { hearAt } from "../simulation/hearing";
import { v3, pi, cos, sin, diorama, tissue, sheet, noise, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot } from "./cells";

// A radial section through the organ of Corti. Anterior faces are open
// on the central inner cell and nerve contact. Distances, link thickness
// and the entire synaptic cleft are deliberately exaggerated.
export function organOfCorti(): InteriorScene {
  const d = diorama();
  const sphere = new T.SphereGeometry(1, 28, 18);
  const film = (tint: number, alpha: number) => {
    const m = tissue(tint, "fluid", 0.35, 1.25, 0.08);
    m.transparent = true;
    m.opacity = alpha;
    m.depthWrite = false;
    return m;
  };
  const body = tissue(0xe39060, "vessel", 0.42, 2.3, 0.11);
  const support = tissue(0x9e6166, "vessel", 0.48, 1.7, 0.12);
  const outside = tissue(0x52a5ac, "vessel", 0.36, 1.4, 0.088);
  const deep = tissue(0x7f6466, "vessel", 0.43, 0.9, 0.04);
  const nerve = tissue(0x39867d, "vessel", 0.39, 2.2, 0.062);
  const basal = tissue(0x8f5562, "edge", 0.5, 2, 0.075);
  const core = tissue(0x864665, "vessel", 0.39, 13, 0.11);
  const chromatin = tissue(0x642c52, "vessel", 0.37, 1.7, 0.08);
  const packet = film(0xeb9b45, 0.76);
  packet.emissive.setHex(0xe59435);
  const fibres = film(0x92c5df, 0.33);
  const gel = film(0x80bed0, 0.27);
  const pillar = film(0xb16c79, 0.8);
  function ell<M extends T.Material>(
    id: string,
    m: M,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    b: number,
    slant = 0,
  ) {
    const q = d.add(id, new T.Mesh(sphere, m));
    q.position.set(x, y, z);
    q.scale.set(w, h, b);
    q.rotation.z = slant;
    return q;
  }
  function cord(id: string, m: T.Material, points: number[][], radius: number, segments = 22) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
    return d.add(id, new T.Mesh(new T.TubeGeometry(path, segments, radius, 12, false), m));
  }
  // Two curved membranes with a layered cut edge and fine radial fibres.
  function roofOrFloor(top: boolean) {
    const s = sheet(80, 64);
    for (let i = 0, k = 0; i <= s.rows; i++)
      for (let j = 0; j <= s.columns; j++, k++) {
        const u = i / s.rows,
          a = (j / s.columns) * pi * 2,
          x = (top ? -54 : -55) + (top ? 101 : 110) * u;
        const r = Math.pow(Math.max(0, sin(pi * u)), 0.23);
        const round = (value: number) => Math.sign(value) * Math.abs(value) ** 0.34;
        const z = -11 + (top ? 16 : 22) * round(cos(a)) * r;
        const h = top ? 4.55 + 2.6 * (1 - u) ** 3 : 2.3 - 0.7 * u;
        const y =
          (top ? 27.8 + 4 * (1 - u) ** 2 : -27 + 1.15 * cos(2 * pi * u)) +
          h * r * round(sin(a)) +
          0.115 * cos(3 * z - 0.3 * x) +
          0.24 * sin(x * 0.41 + z * 0.12);
        s.points.setXYZ(k, x, y, z);
        const c = 0.95 + 0.07 * sin(3.7 * z + x * 0.14) + 0.03 * cos(x * 0.5) - 0.15 * u;
        s.color.setXYZ(k, c, c * 0.95, c * 0.96);
      }
    s.finish();
    return d.add(top ? "roof" : "base", new T.Mesh(s.g, top ? gel : basal));
  }
  roofOrFloor(false);
  const cover = roofOrFloor(true);
  const ridges: T.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const z = 3 - i * 2.91;
    ridges.push(
      cord(
        "roof",
        fibres,
        [
          [-51, 31, z * 0.91],
          [-35, 31, z],
          [-10, 27.8, z - 0.81],
          [23, 26, z + 0.92],
          [44, 27, z * 0.87],
        ],
        0.15 + 0.12 * noise(1 + i),
      ),
    );
  }

  // Flask-shaped inner cell. Open a sector of the near cell, leaving
  // a rolled rim around visible cytoplasm and the lower pole.
  const outline = [
    [-15.2, 0.1, -28],
    [-14.8, 3.7, -27.8],
    [-13.7, 6.15, -27.7],
    [-10, 8.7, -27.5],
    [-4, 9.2, -26.7],
    [1, 8.5, -26.3],
    [5.4, 6.6, -25],
    [10.7, 5.55, -24],
    [13.9, 5.91, -23.5],
    [15.1, 5.5, -23.5],
    [15.4, 0.08, -23.5],
  ];
  const shape = new T.CatmullRomCurve3(outline.map(([y, r, x]) => v3(x, y, r)));
  function flask(z: number, opened: boolean) {
    const g = sheet(52, 52),
      edge = [[], []] as number[][][];
    for (let i = 0, k = 0; i <= g.rows; i++) {
      const w = shape.getPoint(i / g.rows);
      for (let j = 0; j <= g.columns; j++, k++) {
        const a = opened ? 0.38 * pi + (1.24 * pi * j) / g.columns : (2 * pi * j) / g.columns;
        const r = w.z * (1 + 0.015 * cos(5 * a + 0.22 * w.y) + 0.009 * cos(17 * a));
        const point = [w.x + r * sin(a), w.y, z + 0.85 * r * cos(a)];
        g.points.setXYZ(k, point[0], point[1], point[2]);
        if (!j || j === g.columns) edge[Number(j !== 0)].push(point);
      }
    }
    g.finish();
    d.add("inner", new T.Mesh(g.g, opened ? body : deep));
    if (opened) {
      for (const e of edge) cord("inner", body, e, 0.33, 56);
      ell("inner", film(0xf48a56, 0.22), -26, 0, z - 0.4, 7.9, 14.8, 3.42, -0.12);
      ell("inner", core, -26.5, -2.2, z + 0.42, 5.32, 5.8, 4.1);
      ell("inner", chromatin, -27.65, -1.7, z + 4.19, 1.32, 1.45, 0.58);
      const speck = scatter(d, "inner", smallBall(), film(0xd68c94, 0.48), 320);
      for (let j = 1; j <= 300; j++) {
        const r = Math.sqrt(noise(j * 3.345)),
          a = 2 * pi * noise(j + 4.8),
          k = 0.053 + noise(j * 7.21) ** 3 * 0.22;
        speck.put(
          -26.5 + 5.32 * r * cos(a),
          -2.2 + 5.8 * r * sin(a),
          0.43 + 4.14 * Math.sqrt(1 - r * r),
          k,
          k * 0.88,
          k * 0.84,
        );
      }
      speck.end();
    }
  }
  flask(0, true);
  const granules = scatter(d, "inner", smallBall(), tissue(0xbf6740, "vessel", 0.41, 2, 0.058), 60);
  for (let i = 0; i < 46; i++) {
    const y = -10.45 + noise(2 + i) * 22.55,
      side = i % 2 === 0 ? -1 : 1;
    const x = -26.1 + 0.154 * y + side * ((y < 4.6 ? 5.9 : 3.2) + 0.9 * noise(i * 12));
    granules.put(
      x,
      y,
      0.9 + noise(i * 4.8) * 1.2,
      0.19 + 0.25 * noise(72 * i),
      0.44 + 0.54 * noise(i * 7),
      0.38,
      (noise(i - 12) - 0.5) * 1.6,
    );
  }
  granules.end();
  for (let i = 1; i <= 2; i++) flask(-i * 13.9, false);

  const farther = tissue(0x446872, "vessel", 0.4, 1, 0.03),
    outerNucleus = film(0x513d62, 0.76);
  const outerCells: T.Mesh[] = [];
  const nuclei: T.Mesh[] = [];
  // Pillars forming the arch, and Deiters' cells under the three outer rows.
  const outerShape = new T.LatheGeometry(
    [
      [0.03, -1],
      [0.55, -0.98],
      [0.86, -0.9],
      [0.96, -0.78],
      [1, -0.45],
      [0.9, 0.23],
      [0.99, 0.86],
      [0.92, 0.984],
      [0.14, 1],
    ].map(([x, y]) => new T.Vector2(x, y)),
    24,
  );
  for (let plane = 0; plane < 4; plane++) {
    const z = -plane * 9.9;
    ell("base", support, -33.2, -19.8, z - 1, 11.7, 6.1, 6.2, 0.33);
    ell("base", pillar, -18, -9, z - 0.7, 2.7, 17.9, 4.15, -0.26);
    cord(
      "base",
      support,
      [
        [-17, -24.5, z],
        [-13.2, -2.7, z],
        [-9.3, 12, z],
        [1.8, 15.1, z],
      ],
      2.3,
    );
    cord(
      "base",
      support,
      [
        [6, -24.9, z],
        [-2.75, -3.3, z],
        [-7.4, 11.5, z],
        [-10.7, 14.3, z],
      ],
      2.14,
    );
    ell("base", support, -8.1, 14.5, z, 11.7, 1.65, 4.76);
    for (let i = 0; i < 3; i++) {
      const x = 5.4 + i * 12.3;
      ell("base", support, x + 5, -16.7, z - 1, 5.8, 12.8, 4.8, 0.23);
      ell("base", core, x + 5, -19, z + 2.54, 2.75, 3.73, 1.37, 0.35);
      const m = d.add("outer", new T.Mesh(outerShape, plane === 0 ? outside : farther));
      m.scale.set(4.43, 13.42, 4.42);
      m.position.set(x + 1, 1.66, z);
      m.rotation.z = 0.096;
      outerCells.push(m);
      nuclei.push(ell("outer", outerNucleus, x + 1.8, -6.8, z + 3.74, 2.64, 3.21, 1.26, 0.12));
      ell("base", pillar, x + 6, 1.1, z - 2.14, 1.08, 15.2, 2, 0.09);
    }
    ell("base", support, 39.5, -5.75, z + 0.1, 6, 20.95, 5.4, 0.2);
    ell("base", support, 47, -9, z - 1, 5.7, 16, 5.5, 0.23);
  }

  // Shorter ranks carry the mechanically gated channels. Each tip link
  // runs from one short tip to the flank of the next taller stereocilium.
  const hairShape = new T.LatheGeometry(
    [
      [0.11, 0],
      [0.55, 0.05],
      [0.9, 0.19],
      [1, 0.72],
      [0.9, 0.96],
      [0.53, 0.99],
      [0, 1],
    ].map(([x, y]) => new T.Vector2(x, y)),
    8,
  );
  const stems = scatter(d, "bundle", hairShape, tissue(0xe5b060, "vessel", 0.42, 2, 0.038), 99);
  const outer = scatter(d, "outer", hairShape, tissue(0xa9dfd1, "vessel", 0.34, 1.6, 0.025), 450);
  const gatesMaterial = spot(0xf8a546, 0.25);
  const gates = scatter(d, "bundle", smallBall(), gatesMaterial, 68);
  const links = scatter(d, "bundle", new T.CylinderGeometry(1, 1, 1, 6), spot(0xfdd391, 0.08), 70);
  const flux = scatter(d, "bundle", smallBall(), spot(0xfff6b2, 1.3), 30);
  const cuticle = ell("inner", body, -23.5, 15.05, 0, 6.1, 0.74, 5.6);
  function hairBundles(angle: number, outerBend: number, gate: number, rootShift: number) {
    const c = cos(angle),
      s = sin(angle);
    for (let row = 0; row < 3; row++)
      for (let rank = 0; rank < 3; rank++)
        for (let j = 0; j < 11; j++) {
          const u = j / 5 - 1,
            x = -25.4 + 1.69 * rank + 1.21 * (1 - u * u),
            z = 4.35 * u - row * 13.9,
            h = 4.82 + 1.93 * rank + 0.36 * cos((u * pi) / 2);
          stems.put(x, 15.25, z, 0.33, h, 0.34, -angle);
          if (rank === 2) continue;
          const tx = x + h * s,
            ty = 15.25 + h * c,
            dx = 1.69 + 0.93 * s,
            dy = 0.93 * c;
          const radius = 0.25 + gate * 0.26;
          gates.put(tx, ty, z, radius, 0.25, radius);
          links.put(tx + 0.5 * dx, ty + 0.5 * dy, z, 0.064, Math.hypot(dx, dy), 0.064, -Math.atan2(dx, dy));
          if (!row && gate > 0.075) {
            const light = 0.32 * gate;
            flux.put(tx - s * 1.69, ty - c * 1.69, z + 0.26, light, 1.94 * gate, light, -angle);
          }
        }
    // Three ranks of stereocilia form a chevron on each outer cell.
    for (let plane = 0; plane < 4; plane++)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 11; j++) {
          const u = j / 5 - 1;
          for (let rank = 0; rank < 3; rank++) {
            outer.put(
              5 + i * 12.3 + 1.16 * rank - 2.25 * Math.abs(u),
              14.88 + rootShift,
              3.33 * u - 9.9 * plane,
              0.262,
              5.32 + rank * 1.64 + 0.29 * cos(2 * u),
              0.267,
              -outerBend,
            );
          }
        }
    for (const batch of [stems, gates, links, flux, outer]) batch.end();
  }
  // A single enlarged ribbon above a type I afferent. Other synapses
  // and the stochastic spike pattern are outside the section.
  const ending = sheet(39, 64);
  for (let i = 0, k = 0; i <= ending.rows; i++)
    for (let j = 0; j <= ending.columns; j++, k++) {
      const t = i / ending.rows,
        a = (j / ending.columns) * 2 * pi,
        w = Math.max(0.003, sin(t * pi)) ** 0.61,
        r = w * (1 + 0.04 * cos(5 * a + t * 8) + 0.02 * sin(11 * a - t * 5));
      ending.points.setXYZ(
        k,
        -28.2 + 6.28 * r * cos(a) - 2.18 * t * t,
        -20.56 + 3.41 * cos(pi * t) - 0.64 * t + 0.48 * (w * Math.cos(a)) ** 2,
        5.42 + 3.38 * r * sin(a),
      );
    }
  ending.finish();
  const bouton = d.add("fibre", new T.Mesh(ending.g, nerve));

  cord(
    "fibre",
    nerve,
    [
      [-26, -20.3, 5.4],
      [-34, -21.9, 6],
      [-41, -21.7, 6.4],
      [-50, -18.9, 6.5],
      [-60, -17.5, 6.52],
    ],
    1.85,
  );
  cord(
    "fibre",
    nerve,
    [
      [-32, -22, 4.7],
      [-37, -23, 3.25],
      [-45, -18.65, 2.4],
      [-58, -16, 1.54],
    ],
    0.93,
  );
  // A corrugated release face. Two fusion openings indent the surface
  // above the receiving membrane. They illustrate release probability.
  const floor = sheet(44, 25);
  const docking = d.add("ribbon", new T.Mesh(floor.g, tissue(0xc96f52, "edge", 0.38, 1.7, 0.083)));
  function apertures(strength: number) {
    for (let i = 0, k = 0; i <= floor.rows; i++)
      for (let j = 0; j <= floor.columns; j++, k++) {
        const u = i / floor.rows,
          x = (u - 0.5) * 10.2,
          z = (j / floor.columns - 0.5) * 6.8 * Math.max(0, sin(pi * u)) ** 0.4;
        const distance = (Math.abs(x) - 1.59) ** 2 + (z - 1.6) ** 2;
        const bend = strength * Math.exp(-distance / 0.44);
        floor.points.setXYZ(
          k,
          -28 + x,
          -15.21 + 0.054 * x * x + 0.072 * z * z + 0.04 * sin(4 * x + z) + 1.22 * bend,
          4.89 + z,
        );
        const shade = 0.91 - 0.87 * bend + 0.12 * cos(7 * x + 4 * z);
        floor.color.setXYZ(k, shade, shade, shade);
      }
    floor.finish();
  }
  ell("ribbon", chromatin.clone(), -28, -11.61, 4.9, 1.5, 2.36, 1.15);
  const packets = scatter(d, "ribbon", smallBall(), packet, 50);
  for (let j = 0; j < 27; j++) {
    const a = j * 2.4,
      depth = (j % 3) - 0.95;
    packets.put(
      -28 + cos(a) * 2.07,
      -11.56 + sin(a) * 2.12,
      5.4 + depth * 0.74,
      0.43 + noise(j * 14.88) * 0.14,
    );
  }
  packets.end();
  const caMaterial = spot(0x6acbfe, 0.24);
  const channel = scatter(d, "ribbon", smallBall(), caMaterial, 10);
  for (let i = 0; i < 9; i++)
    channel.put(-31.5 + 0.87 * i, -14.68 + 0.057 * i, 7.18 - 0.095 * (i - 4) ** 2, 0.23, 0.51, 0.35);
  channel.end();
  const transmitter = scatter(d, "ribbon", smallBall(), spot(0xffcf5a, 1.12), 40);
  const post = spot(0x5dbea9, 0.18);
  const receptors = scatter(d, "fibre", smallBall(), post, 12);
  for (let j = 0; j < 12; j++)
    receptors.put(
      -32 + 0.72 * j,
      -16.97 - 0.029 * (j - 6) ** 2 + 0.26 * cos(j * 0.41),
      6.35,
      0.27,
      0.48,
      0.4,
      0.08 * cos(j),
    );
  receptors.end();
  let previous: ReturnType<typeof hearAt> | undefined;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObject(d.group, true).filter((h) => h.object.visible);
      const solid = hits.find((h) => h.object.name && h.object.name !== "roof");
      return solid?.object.name ?? hits.find((h) => h.object.name)?.object.name;
    },
    update(_, dt, b, target, opening, elapsed, delayed, study) {
      const f = study?.ear ?? hearAt(500, 147 / 360, true);
      if (f !== previous) {
        previous = f;
        const h = f.hair,
          lift = f.displacement(f.site),
          bend = 0.54 * h.bend;
        const root = -0.86 * lift;
        d.group.position.y = 1.85 * lift;
        cover.position.set(2.36 * lift, -0.86 * lift, 0);
        for (const ridge of ridges) ridge.position.copy(cover.position);
        for (let i = 0; i < outerCells.length; i++) {
          outerCells[i].scale.y = 13.42 + 0.5 * root;
          outerCells[i].position.y = 1.66 + 0.5 * root;
          nuclei[i].position.y = -6.8 + 0.18 * root;
        }
        hairBundles(bend, 0.28 * lift, h.gates, root);
        gatesMaterial.emissiveIntensity = 0.08 + h.gates * 0.81;
        apertures(h.output);
        cuticle.material.emissive.setRGB(0.39, 0.12, 0.012).multiplyScalar(h.voltage);
        docking.material.emissive.setRGB(0.28, 0.095, 0.013).multiplyScalar(h.calcium);
        caMaterial.emissiveIntensity = 0.07 + h.calcium * 1.7;
        packet.emissiveIntensity = 0.09 + h.calcium * 0.77;
        for (let i = 0; i < Math.round(36 * h.output); i++) {
          const r = noise(i * 31.9 + 1),
            u = (noise(i + 184) + f.phase) % 1;
          transmitter.put(
            -28 + (i % 2 === 0 ? -1 : 1) * 1.59 + (r - 0.5) * (0.65 + 4.8 * u),
            -14.54 - 2.84 * u + 0.066 * (r - 0.5),
            5.88 + 1.25 * noise(i * 0.22),
            0.085 + 0.062 * sin(pi * u),
          );
        }
        transmitter.end();
        post.emissiveIntensity = 0.1 + 1.39 * h.output;
        bouton.material.emissive.setRGB(0.013, 0.286, 0.19).multiplyScalar(h.output);
      }
      d.focus(target);
    },
  };
}
