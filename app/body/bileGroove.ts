import * as T from "three";
import { scatter, smallBall, spot, type Section } from "./cells";
import { diorama, tissue, sheet, v3, pi, cos, sin, smooth, noise, type InteriorScene } from "./tissue";

// Looking along a sectioned bile canaliculus. Both faces continue around
// the bevel of the cut to become the membrane exposed to the same lumen.
function face(sign: number, a: number, z: number, extra = 0) {
  const r =
    1 +
    0.04 * sin(5 * a + 2.1 * z) +
    0.038 * cos(3 * a - 1.43 * z) +
    0.024 * sin(13 * a + z * 7) +
    0.021 * cos(8 * a - 3 * z) +
    0.014 * sin(22 * a + 5 * z) +
    0.054 * sin(1.42 * z);
  const x = 0.27 * sin(z * 0.86) + 0.17 * sin(z * 1.94) + 1.64 * smooth(-2.2, -7, z);
  const y = 0.24 * sin(z * 0.87) + 0.85 * smooth(-2, -5.6, z);
  return v3(x + sign * (0.014 + (1.2 * r + extra) * cos(a)), y + (0.98 * r + extra) * sin(a), z);
}
function membrane(d: Section, sign: number) {
  const id = sign === 1 ? "neighbour" : "source";
  const g = sheet(178, 136);
  for (let i = 0; i <= g.rows; i++) {
    const z = -10 * (i / g.rows) ** 1.55;
    for (let j = 0; j <= g.columns; j++) {
      const a = (j / g.columns - 0.5) * pi,
        k = i * (g.columns + 1) + j;
      const p = face(sign, a, z, 0.07 * (1 - smooth(0, 0.102, -z)) ** 2);
      const close = smooth(-4, 0.17, z);
      const depth = 0.034 + 0.92 * close * close;
      const m =
        (0.89 + 0.11 * sin(18 * a - 2.75 * z) + 0.046 * sin(37 * a + 18 * z)) *
        (0.4 + 0.6 * smooth(0, 0.48, cos(a)));
      g.points.setXYZ(k, p.x, p.y, p.z);
      g.color.setXYZ(k, m * depth, m * (depth * 0.55 + 0.19), m * (depth * 0.37 + 0.05));
    }
  }
  g.finish();
  d.add(id, new T.Mesh(g.g, tissue(0xe8b78d, "mucosa", 0.315, 7, 0.021)));
  const slab = sheet(104, 162);
  for (let i = 0; i <= slab.rows; i++)
    for (let j = 0; j <= slab.columns; j++) {
      const a = (j / slab.columns - 0.5) * pi,
        k = i * (slab.columns + 1) + j;
      const t = 4.15 * (i / slab.rows) ** 1.5;
      const p = face(sign, a, 0, 0.07 + t);
      p.x += 0.056 * sin(8 * t + 1.8 * a) * smooth(0.05, 0.29, t);
      const key = sin(11 * p.x + 4 * p.y) + cos(18 * p.y + 11 * p.x) + 0.47 * sin(30 * p.y - 15 * p.x);
      const ramp = smooth(0.09, 0.155, t);
      p.z = 0.011 * key * smooth(0, 0.19, t) + 0.009 * sin(t * 96) * (1 - ramp);
      const v =
        (0.65 + 0.085 * key + 0.25 * sin(63 * t) * (1 - ramp) + 0.37 * (1 - ramp)) *
        (0.32 + 0.68 * smooth(0, 0.145, Math.abs(p.x)));
      slab.points.setXYZ(k, p.x, p.y, p.z);
      slab.color.setXYZ(k, v, v * (0.93 - 0.26 * ramp), v * (0.7 + 0.038 * key));
    }
  slab.finish();
  d.add(id, new T.Mesh(slab.g, tissue(sign === 1 ? 0xb66a59 : 0xcf734f, "edge", 0.46, 14, 0.017)));
  // Surface profiles among the granules of the cut cytoplasm.
  const profiles = scatter(d, id, smallBall(), tissue(0xad5c44, "vessel", 0.32, 1.1, 0.043), 940);
  let drawn = 0;
  for (let i = 0; i < 940; i++) {
    const a = (noise(5 * i) - 0.5) * pi;
    const p = face(sign, a, 0, 0.24 + noise(5 * i + 1) * 2.9);
    if (Math.abs(p.x) < 0.11 || (sign === -1 && Math.abs(p.y) < 0.164 && p.x > -2.17)) continue;
    const scale = 0.016 + 0.073 * noise(5 * i + 3) ** 3;
    profiles.put(
      p.x,
      p.y,
      0.006 + noise(i + 4) * 0.016,
      scale * 1.38,
      scale * 0.69,
      scale * 0.63,
      a * sign + 0.65 * sin(4 * a + 5 * p.y),
    );
    const tone = noise(i + 11);
    profiles.mesh.setColorAt(
      drawn++,
      new T.Color().setRGB(0.62 + 0.4 * tone, 0.48 + 0.6 * tone, 0.56 + 0.16 * tone),
    );
  }
  profiles.end();
  const folds = scatter(
    d,
    id,
    new T.TorusGeometry(1, 0.038, 8, 36),
    spot(sign === 1 ? 0xba7768 : 0xde895e, 0.043),
    65,
  );
  for (let i = 0; i < 13; i++) {
    const a = (noise(i * 8 + 5) - 0.5) * pi * 0.9;
    const p = face(sign, a, 0, 0.55 + noise(22 * i) * 1.91);
    if (Math.abs(p.y) < 0.318 && sign === -1) continue;
    for (let j = 0; j < 5; j++)
      folds.put(
        p.x,
        p.y,
        0.022 + 0.014 * sin(j),
        0.19 + 0.018 * j,
        0.05 + 0.023 * j,
        0.31,
        a * sign + 0.28 * sin(i),
        0.18,
        0.18,
      );
  }
  folds.end();
}

function seams(d: Section) {
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      const pts: T.Vector3[] = [];
      for (let i = 0; i <= 74; i++) pts.push(face(side, end * pi * 0.5, (-4.8 * i) / 74, 0.021));
      const p = pts[0];
      pts.unshift(
        ...Array.from({ length: 19 }, (_, j) => {
          const s = (19 - j) * 0.025;
          return v3(
            p.x + side * 0.023 * sin(4 * s) + 0.027 * sin(39 * s),
            p.y + end * s,
            0.017 * sin(124 * s),
          );
        }),
      );
      d.add(
        "seam",
        new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts), 144, 0.047, 9),
          spot(side > 0 ? 0x458a82 : 0x70bfb4, 0.114),
        ),
      );
    }
  }
}

function brush(d: Section) {
  // A narrowed stalk, clubbed tip and flared root. Each instance grows
  // inward from the same surface that is used to construct its cell.
  const g = sheet(17, 9);
  for (let i = 0; i <= g.rows; i++)
    for (let j = 0; j <= g.columns; j++) {
      const k = i * (g.columns + 1) + j,
        t = i / g.rows,
        a = (pi * 2 * j) / g.columns;
      const r =
        (0.86 + 0.16 * sin(8 * t + 1.5) + 0.37 * (1 - smooth(0, 0.33, t))) *
        Math.sqrt(1 - smooth(0.76, 1, t));
      g.points.setXYZ(k, r * cos(a) + 0.57 * sin(3 * t), t, r * sin(a) + 0.65 * sin(5 * t));
      g.color.setXYZ(k, 0.29 + 0.74 * t, 0.32 + 0.69 * t, 0.19 + 0.75 * t);
    }
  g.finish();
  const hairs = d.add("brush", new T.InstancedMesh(g.g, tissue(0xe8af73, "edge", 0.34, 0.54, 0.006), 1350));
  const o = new T.Object3D();
  let n = 0;
  for (const side of [-1, 1])
    for (let i = 0; i < 648; i++) {
      const h = i + (side === 1 ? 700 : 0),
        u = h * 9;
      const a = pi * (((i % 22) + 0.17 + noise(u) * 0.71) / 22 - 0.5) * 0.96;
      const z = -0.09 - (5.7 * (Math.floor(i / 22) + noise(u + 1) * 0.82)) / 30;
      const p = face(side, a, z, 0.038);
      if (side === -1 && p.y < 0.178 && p.y > -0.18 && z > -0.415) continue;
      const r = 0.029 + 0.024 * noise(u + 2),
        length = 0.174 + 0.26 * noise(u + 3);
      const tip = face(side, a + 0.154 * (noise(u + 4) - 0.5), z, -length);
      tip.z += 0.15 * (noise(u + 5) - 0.28);
      o.position.copy(p);
      o.scale.set(r, p.distanceTo(tip), r);
      o.quaternion.setFromUnitVectors(v3(0, 1), tip.sub(p).normalize());
      o.rotateY(2 * pi * noise(u + 6));
      o.updateMatrix();
      hairs.setMatrixAt(n, o.matrix);
      const fade = (0.77 + 0.23 * noise(u + 7)) * smooth(-4.8, 0.53, z) ** 2;
      hairs.setColorAt(n++, new T.Color(0.026 + fade, 0.152 + 0.74 * fade, 0.031 + 0.65 * fade));
    }
  hairs.count = n;
}

export function crossingAt(t: number, held = false) {
  const dock = smooth(0.025, 0.23, t);
  const release = held ? 0 : smooth(0.343, 0.587, t);
  const travel = held ? 0 : smooth(0.56, 0.946, t);
  const swing = held ? 0 : smooth(0.275, 0.475, t) * (1 - smooth(0.524, 0.74, t));
  const position = v3(
    -1.813 + 0.482 * dock + 0.395 * release + 0.737 * travel + 0.055 * sin(travel * 13),
    0.027 * sin(9 * dock) + 0.121 * sin(1.64 * release) + 0.117 * sin(7 * travel) - 0.267 * travel,
    0.218 - 0.084 * dock + 0.035 * swing - 0.115 * release - 1.293 * travel,
  );
  return { position, dock, release, travel, swing };
}

// The channel-scale inset uses an enlarged symbol at the cut edge.
// A small gap between the lobes lets the salt remain visible.
function exporter(d: Section) {
  const halves = [-1, 1].map((side) => {
    const group = new T.Group();
    group.position.set(-1.26, 0, 0.062);
    d.group.add(group);
    const m = spot(side === 1 ? 0x35aac4 : 0x21999a, 0.23);
    for (let j = 0; j < 6; j++) {
      const piece = d.add("pump", new T.Mesh(new T.SphereGeometry(1, 16, 10), m), group);
      piece.position.set(0.018 * sin(j * 7), side * (0.066 + j * 0.016), -0.08 + j * 0.032);
      piece.scale.set(0.132 + 0.02 * sin(j * 2), 0.042, 0.039);
      piece.rotation.y = 0.11 * cos(j * 2);
      piece.rotation.z = side * 0.16 * sin(j * 2);
    }
    const foot = d.add("pump", new T.Mesh(new T.SphereGeometry(1, 24, 12), m), group);
    foot.scale.set(0.091, 0.07, 0.096);
    foot.position.set(-0.171, 0.109 * side, -0.021);
    return { side, group };
  });
  const salt = new T.Group();
  d.group.add(salt);
  const gold = spot(0xffb010, 0.68);
  const edge = spot(0xffed94, 0.86);
  for (let i = 0; i < 4; i++) {
    const bead = d.add(
      "salt",
      new T.Mesh(new T.TorusGeometry(i === 3 ? 0.035 : 0.038, 0.011, 7, i === 3 ? 5 : 6), gold),
      salt,
    );
    bead.position.set((i - 1.5) * 0.064, (i % 2) * 0.026 - 0.013, 0.02 * cos(i * 2.2));
    bead.rotation.z = -pi / 6;
  }
  const end = d.add("salt", new T.Mesh(smallBall(), edge), salt);
  end.position.set(0.145, 0.023, 0.015);
  end.scale.setScalar(0.024);
  const light = new T.PointLight(0xffbd10, 0.52, 0.69, 1.6);
  light.position.set(0, 0, 0.14);
  salt.add(light);
  return (q: ReturnType<typeof crossingAt>) => {
    for (const { side, group } of halves) {
      group.rotation.z = side * (-0.346 + 0.78 * q.swing);
    }
    salt.position.copy(q.position);
    salt.rotation.set(
      0.384 * sin(q.dock * 7),
      0.38 * sin(q.travel * 9),
      -0.18 + 0.42 * q.dock + q.travel * 4.5,
    );
  };
}

function fluid(d: Section) {
  const liquid = tissue(0x90af23, "fluid", 0.24, 9, 0.012);
  liquid.transparent = true;
  liquid.depthWrite = false;
  liquid.opacity = 0.223;
  const film = sheet(14, 92);
  for (let i = 0; i <= film.rows; i++)
    for (let j = 0; j <= film.columns; j++) {
      const a = (2 * pi * j) / film.columns - pi / 2,
        r = i / film.rows;
      const p = face(cos(a) > 0 ? 1 : -1, Math.asin(sin(a)), 0);
      film.points.setXYZ(
        i * (film.columns + 1) + j,
        p.x * r,
        p.y * r,
        -0.008 - 0.131 * (1 - r ** 4) + 0.011 * sin(a * 8) * r,
      );
    }
  film.finish();
  const surface = d.add("bile", new T.Mesh(film.g, liquid));
  const fragments = scatter(d, "bile", smallBall(), spot(0xd4d96f, 0.26), 105);
  const amber = new T.PointLight(0xd2ff58, 0.94, 2.7, 1.41);
  amber.position.set(0.21, 0.21, -0.84);
  d.group.add(amber);
  return {
    surface,
    advance(t: number) {
      for (let i = 0; i < 105; i++) {
        const u = 7 * i;
        const s = t * 9.7 + 57 * i;
        const z = -0.162 - 3.6 * noise(u) ** 1.72 + 0.051 * cos(s + i * 5);
        const p = face(
          i % 2 ? 1 : -1,
          pi * (noise(u + 1) - 0.5) + 0.074 * sin(s),
          z,
          -(0.3 + 0.64 * noise(u + 2)),
        );
        // Leave a corridor for the travelling lens. Small suspended
        // fragments close to the eye otherwise eclipse the salt.
        const r =
          (0.0037 + 0.019 * noise(u + 3) ** 4) *
          (0.045 + 0.955 * smooth(0.28, 0.51, Math.hypot(p.x + 0.21, p.y + 0.018)));
        fragments.put(p.x + 0.096 * sin(s * 0.88), p.y + 0.085 * cos(0.71 * s), p.z, r * 1.3, r, r, 0.5 * s);
      }
      fragments.end();
      surface.scale.z = 1 + 0.061 * sin(t * 13);
    },
  };
}

// Neighbouring sites release independently of the switch on the left.
function otherPumps(d: Section) {
  const sites = [
    [1, -0.29, -0.14],
    [1, 0.67, -0.38],
    [-1, -0.81, -0.19],
    [-1, 0.74, -0.87],
    [1, 0.19, -1.48],
    [-1, -0.55, -1.93],
  ];
  const halo = scatter(d, "bile", new T.SphereGeometry(1, 14, 10), spot(0xf6db65, 0.72), sites.length);
  const drops = scatter(d, "bile", smallBall(), spot(0xf1e796, 0.44), sites.length * 6);
  const m = halo.mesh.material as T.MeshStandardMaterial;
  m.transparent = true;
  m.depthWrite = false;
  m.opacity = 0.38;
  return (t: number) => {
    for (let j = 0; j < sites.length; j++) {
      const [side, a, z] = sites[j];
      const cycle = (t * 1.68 + 0.35 * j + 0.192) % 1;
      const p = face(side, a, z, -0.197);
      const s = Math.max(0.0001, sin(pi * cycle));
      halo.put(p.x, p.y, p.z, 0.187 * s * s, 0.123 * s * s, 0.13 * s * s);
      for (let i = 0; i < 6; i++) {
        const v = cycle * (0.32 + noise(i * 11 + j) * 0.32),
          r = 0.019 * s;
        const q = face(side, a + 0.27 * v * sin(i * 27), z, -0.16 - v);
        drops.put(
          q.x + 0.064 * v * cos(i),
          q.y + 0.12 * v * sin(i),
          q.z + 0.36 * v * cos(i * 32 + j),
          r * 1.67,
          r,
          r,
          i,
        );
      }
    }
    halo.end();
    drops.end();
  };
}

export function grooveScene(): InteriorScene {
  const d = diorama();
  membrane(d, -1);
  membrane(d, 1);
  seams(d);
  brush(d);
  const follow = v3(),
    secrete = exporter(d),
    mix = fluid(d),
    nearby = otherPumps(d);
  return {
    group: d.group,
    follow,
    dispose: d.dispose,
    pick(ray) {
      const hit = d.firstHit(ray);
      if (hit?.object === mix.surface) {
        mix.surface.visible = false;
        const below = d.firstHit(ray);
        mix.surface.visible = true;
        if (
          below &&
          (below.object.name === "salt" ||
            (below.object.name === "brush" && below.distance - hit.distance < 0.59))
        )
          return below.object.name;
      }
      return hit?.object.name;
    },
    update(_f, _seconds, _breath, target, _opening, t = 0.06, _delay, study) {
      const q = crossingAt(t, study?.blocked);
      follow.copy(q.position);
      follow.x += 0.098 * (1 - q.travel);
      secrete(q);
      mix.advance(t);
      nearby(t);
      d.focus(target);
    },
  };
}
