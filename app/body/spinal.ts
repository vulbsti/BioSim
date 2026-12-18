import * as T from "three";
import {
  diorama,
  pi,
  v3,
  sheet,
  sin,
  cos,
  tissue,
  sat,
  bump,
  noise,
  smooth,
  type InteriorScene,
} from "./tissue";
import { scatter, smallBall, spot } from "./cells";
type Section = ReturnType<typeof diorama>;
type Point = [number, number, number];

// Transverse, dorsal side up. Neural structures and muscle are enlarged
// separately. The separation between roots is exaggerated for tracing.
const cx = -86;
function cord(d: Section) {
  const surface = sheet(40, 132);
  for (let i = 0, k = 0; i <= surface.rows; i++)
    for (let j = 0; j <= surface.columns; j++, k++) {
      const u = i / surface.rows,
        a = (j * pi * 2) / surface.columns;
      const ventral = smooth(-0.85, -1, sin(a));
      const rim = smooth(0.46, 0.54, u);
      const r = sin(u * pi) * (1 + 0.018 * sin(3 * a) + 0.024 * cos(5 * a));
      const fissure = bump(cos(a) / (ventral > 0.5 ? 0.087 : 0.048));
      const height = 41 - (ventral > 0.5 ? 14 : 3) * fissure - 2.6 * bump((Math.abs(cos(a)) - 0.75) / 0.12);
      surface.points.setXYZ(
        k,
        cx + 39 * r * cos(a),
        r * height * sin(a),
        -40 + Math.min(u / 0.5, 1) * 40 + rim * 1.4,
      );
      const light = 0.66 + 0.14 * r + 0.21 * rim + 0.06 * noise(k);
      surface.color.setXYZ(k, light, light * 0.97, light * 0.94);
    }
  surface.finish();
  d.add("cord", new T.Mesh(surface.g, tissue(0xe0bf96, "edge", 0.4, 1.1)));
  const points: number[][] = [
    [0, 5],
    [7, 10],
    [15, 21],
    [26, 29],
    [21, 15],
    [16, 7],
    [21, -2],
    [26, -15],
    [21, -21],
    [13, -25],
    [8, -16],
    [4, -7],
    [0, -5],
  ];
  const path = [
    ...points,
    ...points
      .slice(1, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  const border = new T.CatmullRomCurve3(
    path.map(([x, y]) => v3(cx + x, y, 2)),
    true,
  );
  const layer = new T.Shape(border.getSpacedPoints(96).map((p) => new T.Vector2(p.x, p.y)));
  const horns = d.add(
    "cord",
    new T.Mesh(
      new T.ExtrudeGeometry(layer, { depth: 1.9, bevelThickness: 0.9, bevelSize: 0.8, bevelSegments: 4 }),
      tissue(0xac5b4e, "morsel", 0.41, 0.9),
    ),
  );
  horns.position.z = 2;
  const canal = d.add("cord", new T.Mesh(new T.SphereGeometry(1.8, 16, 12), spot(0x55272a)));
  canal.position.set(cx, 0, 5);
  const process = scatter(d, "cord", smallBall(), tissue(0x9a554c, "vessel", 0.45), 220);
  for (let i = 0; i < 175; i++) {
    const x = noise(i + 19) * 33 - 16,
      y = noise(i + 54) * 30 - 15;
    process.put(cx + x, y, 4, 0.28 + 0.36 * noise(i), 0.59, 1.1, 2 * pi * noise(40 + i));
  }
  process.end();
}
// An action potential changes the membrane along the axon. Nothing is
// carried from the cord to the muscle by the travelling colour itself.
function nerve(d: Section, id: string, path: Point[], r: number, tint: number, insulated: boolean) {
  const curve = new T.CatmullRomCurve3(path.map((p) => v3(...p)));
  const n = 124,
    sides = 12;
  const geo = new T.TubeGeometry(curve, n, r, sides, false);
  const color = new T.BufferAttribute(new Float32Array((n + 1) * (sides + 1) * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  geo.setAttribute("color", color);
  const m = new T.MeshStandardMaterial({ roughness: 0.29, vertexColors: true });
  d.add(id, new T.Mesh(geo, m));
  const bright = new T.Color(tint),
    dim = new T.Color(0xb49869).lerp(bright, 0.16),
    c = new T.Color();
  const sheaths: T.MeshStandardMaterial[] = [];
  if (insulated) {
    const count = Math.round(curve.getLength() / 11);
    for (let i = 0; i < count; i++) {
      const mat = tissue(0xffd995, "vessel", 0.35, 0.8);
      mat.emissive.copy(bright);
      const path = new T.CatmullRomCurve3(
        Array.from({ length: 5 }, (_, j) => curve.getPointAt((i + 0.06 + (0.88 * j) / 4) / count)),
      );
      d.add(id, new T.Mesh(new T.TubeGeometry(path, 9, r * 1.46, 12, false), mat));
      sheaths.push(mat);
    }
  }
  return (pulse: number, active: number) => {
    for (let i = 0, k = 0; i <= n; i++) {
      const glow = active * bump((i / n - pulse) / 0.097);
      c.copy(dim)
        .lerp(bright, 0.1 + 0.9 * glow)
        .multiplyScalar(0.8 + 1.8 * glow);
      for (let j = 0; j <= sides; j++, k++) color.setXYZ(k, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
    sheaths.forEach((m, i) => {
      const u = (i + 0.5) / sheaths.length;
      const w = active * bump((u - pulse) / 0.095);
      m.color.copy(dim).lerp(bright, 0.38 + 0.6 * w);
      m.emissiveIntensity = w * 1.23;
    });
  };
}

// A muscle spindle lies parallel to the surrounding contractile fibres.
function spindle(d: Section) {
  const capsule = d.add(
    "spindle",
    new T.Mesh(
      new T.SphereGeometry(1, 48, 32),
      new T.MeshPhysicalMaterial({
        color: 0x88ceda,
        roughness: 0.16,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.21,
        depthWrite: false,
      }),
    ),
  );
  capsule.position.set(83, 19, 5);
  capsule.scale.set(40, 11, 11);
  const intrafusal = scatter(
    d,
    "spindle",
    new T.CapsuleGeometry(1, 20, 6, 12),
    tissue(0xe0a57b, "vessel", 0.4),
    7,
  );
  const coil = Array.from({ length: 218 }, (_, i) => {
    const t = i / 217,
      a = t * pi * 16;
    return v3(69 + 28 * t, 19 + 6 * cos(a), 5 + 6 * sin(a));
  });
  const ending = d.add(
    "spindle",
    new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coil), 226, 0.8, 7), spot(0x49c2dc, 0.14)),
  );
  // Longitudinal striations, alternating transverse bands and irregular
  // cross-sections reveal the shortening and thickening of each fibre.
  const shaft = sheet(123, 28);
  for (let i = 0, k = 0; i <= shaft.rows; i++)
    for (let j = 0; j <= shaft.columns; j++, k++) {
      const u = i / shaft.rows,
        a = (2 * pi * j) / shaft.columns;
      const r = 1 + 0.046 * sin(a * 7 + u * 3) + 0.055 * sin(12 * u + a * 2) + 0.083 * cos(a * 3);
      const taper = Math.sin(u * pi) ** 0.13;
      shaft.points.setXYZ(k, r * cos(a) * taper, 16 * (u - 0.5), r * sin(a) * taper + 0.21 * sin(u * 5.7));
      const band = 0.69 + 0.18 * cos(pi * i + 0.34 * cos(a * 3)) + 0.08 * sin(a * 11) + 0.12 * noise(k);
      shaft.color.setXYZ(k, band, band * 0.91, band * 0.84);
    }
  shaft.finish();
  const bundle = scatter(d, "fibre", shaft.g, tissue(0xc45744, "muscle", 0.4, 2.3, 0.23), 24);
  const nuclei = scatter(d, "fibre", smallBall(), spot(0x93403f, 0.06), 96);
  return (stretch: number, active: number, extension: number) => {
    capsule.scale.x = 40 + 4 * stretch;
    for (let i = 0; i < 6; i++)
      intrafusal.put(
        83,
        19 + 2.8 * cos((i * pi) / 3),
        5 + 2.8 * sin((i * pi) / 3),
        1.75,
        3.46 + 0.39 * stretch,
        1.8,
        pi / 2,
      );
    intrafusal.end();
    ending.scale.x = 1 + 0.17 * stretch;
    ending.position.x = -0.17 * 83 * stretch;
    ending.material.emissiveIntensity = 0.14 + 1.7 * stretch;
    const len = 1 + 0.038 * stretch - 0.05 * active - 0.147 * extension;
    const shade = new T.Color();
    for (let i = 0; i < 18; i++) {
      const y = (i < 6 ? 37 + 9.36 * (i % 2) : -2.25 - 10 * ((i - 6) % 4)) + 0.97 * sin(i);
      const z = i < 6 ? -11 + Math.floor(i / 2) * 9 : -12 + Math.floor((i - 6) / 4) * 10;
      const x = 89 + 2.45 * sin(i * 3);
      const radius = (5.61 + 0.48 * cos(i)) / Math.sqrt(len);
      const length = (6.67 + noise(i + 49)) * len;
      const tilt = 0.027 * cos(i) - 0.035;
      shade.setRGB(0.78 + 0.23 * noise(75 + i) + 0.55 * active, 0.74 + 0.58 * active, 0.71 + 0.07 * active);
      bundle.mesh.setColorAt(i, shade);
      bundle.put(x, y, z, radius, length, radius, pi / 2 + tilt, 0, 0.023 * sin(i));
      for (let j = 0; j < 4; j++) {
        const dx = (noise(678 + i * 4 + j) - 0.5) * length * 12;
        nuclei.put(x + dx, y + dx * tilt + 1.5 * sin(2 * j + i), z + radius * 0.9, 2.5, 1, 0.86, tilt);
      }
    }
    bundle.end();
    nuclei.end();
    bundle.mesh.instanceColor!.needsUpdate = true;
    (bundle.mesh.material as T.MeshStandardMaterial).emissive.setRGB(active * 0.35, active * 0.08, 0);
  };
}
export function spinalScene(): InteriorScene {
  const d = diorama();
  cord(d);
  const movement = spindle(d);
  const blue = 0x39ccff,
    orange = 0xff7524;
  const sensory = nerve(
    d,
    "sensory",
    [
      [69, 25, 5],
      [42, 29, 5],
      [15, 34, 5],
      [-11, 36, 4],
      [-35, 34, 5],
      [-59, 28, 6],
      [-71, 12, 7],
      [-66, -9, 7],
    ],
    1.48,
    blue,
    true,
  );
  const motor = nerve(
    d,
    "motor",
    [
      [-69, -14, 7],
      [-54, -19, 6],
      [-35, -25, 4],
      [-8, -28, 3],
      [17, -27, 7],
      [32, -20, 13],
      [51, -13, 18],
      [68, -10, 19],
    ],
    1.63,
    orange,
    true,
  );
  const body = d.add(
    "sensory",
    new T.Mesh(new T.SphereGeometry(1, 26, 18), tissue(0xddb679, "vessel", 0.38, 2)),
  );
  body.scale.set(10, 5, 5);
  body.position.set(-29, 35, 3);
  const neuron = d.add(
    "motor",
    new T.Mesh(new T.SphereGeometry(1, 22, 14), tissue(0xe3a667, "morsel", 0.34, 2)),
  );
  neuron.scale.set(5, 4, 3.5);
  neuron.position.set(-69, -14, 7);
  const roots = Array.from({ length: 11 }, (_, i) => {
    const a = i * 2.4,
      x = -69 + cos(a) * 5,
      y = -14 + sin(a) * 4;
    return nerve(
      d,
      "motor",
      [
        [-69, -14, 7],
        [x, y, 7],
        [x + cos(a) * 6, y + sin(a) * 7, 6],
        [x + cos(a + 0.55) * 10, y + sin(a + 0.55) * 10, 5],
      ],
      0.54,
      orange,
      false,
    );
  });
  const branches = Array.from({ length: 7 }, (_, i) => {
    const x = 77 + 3.9 * i;
    return nerve(
      d,
      "endplate",
      [
        [68, -10, 19],
        [73, -11 + sin(i) * 2, 18],
        [x - 1, -11 + cos(i * 3) * 6, 17],
        [x, -11.6 + cos(i * 3) * 4, 14.8],
      ],
      0.63,
      orange,
      false,
    );
  });
  const boutons = scatter(d, "endplate", smallBall(), spot(0xffb65a, 0.17), 24);
  for (let i = 0; i < 7; i++) boutons.put(77 + 3.9 * i, -11.6 + cos(i * 3) * 4, 14.8, 1.45);
  boutons.end();
  return {
    ...d,
    update(_f, _dt, _b, target, _op, _t, _delay, study) {
      const r = study?.reflex;
      if (!r) return;
      const { time, relay: enabled } = r;
      const synapse = smooth(7, 8.5, time) * (1 - smooth(9, 11, time));
      const terminal = enabled ? smooth(15, 16, time) * (1 - smooth(25, 69, time)) : 0;
      const afferent = smooth(0, 1, time) * (1 - smooth(8, 10, time));
      const efferent = enabled ? smooth(8, 9, time) * (1 - smooth(16, 25, time)) : 0;
      movement(r.stretch, r.muscle, (82 - r.knee.flexion) / 24);
      sensory(r.sensory, afferent);
      motor(r.motor, efferent);
      roots.forEach((t) => t(0, enabled ? synapse : 0));
      branches.forEach((t) => t(smooth(15, 16.8, time), terminal));
      body.material.emissive.setHex(blue);
      body.material.emissiveIntensity = afferent * bump((r.sensory - 0.58) / 0.12);
      neuron.material.emissive.setHex(orange);
      neuron.material.emissiveIntensity = enabled ? synapse : 0;
      (boutons.mesh.material as T.MeshStandardMaterial).emissiveIntensity = 0.07 + terminal * 2.4;
      d.focus(target);
    },
  };
}
