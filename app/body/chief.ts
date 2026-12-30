import * as T from "three";
import { diorama, sheet, tissue, pi, sin, cos, noise, smooth, type InteriorScene } from "./tissue";
import { scatter, spot, smallBall, cell, type Section } from "./cells";
import { chiefEvent } from "./chiefStudy";

const tau = 2 * pi;
type Event = ReturnType<typeof chiefEvent>;

// A section taken along the length of a chief cell. The open face is
// towards the viewer, with neighbouring cells continuing around the lumen.
const width = (y: number) => 39 - 7 * smooth(-38, 22, y) - 8 * smooth(-39, -51, y) + 1.35 * sin(0.18 * y);
function tissueBed(s: Section) {
  const back = sheet(86, 120);
  s.add("cell", new T.Mesh(back.g, tissue(0x6a698e, "mucosa", 0.56, 2.8, 0.13)));
  const border = scatter(s, "cell", smallBall(), spot(0xc49c92, 0.03), 442);
  const vesicles = scatter(
    s,
    "stores",
    new T.SphereGeometry(1, 20, 14),
    tissue(0x9677b8, "fluid", 0.28, 4, 0.11),
    90,
  );
  const granules = scatter(s, "stores", smallBall(), spot(0xdcaedc, 0.08), 2300);
  const dust = scatter(s, "cell", smallBall(), spot(0x746585, 0.04), 2800);
  for (let i = 0, k = 0; i <= back.rows; i++) {
    const y = -51 + (74 * i) / back.rows;
    const w = width(y);
    for (let j = 0; j <= back.columns; j++, k++) {
      const angle = (tau * j) / back.columns;
      const arc = (a: number) => Math.sign(a) * Math.abs(a) ** 0.52;
      const x = w * arc(cos(angle));
      const z =
        -18 +
        16.6 * arc(sin(angle)) +
        0.45 * cos(0.63 * x + 0.24 * y) +
        0.25 * sin(y * 0.96) -
        11 * smooth(14, 5, Math.abs(x)) * smooth(-15, 2, y);
      const shade =
        (0.64 + 0.18 * cos(0.17 * x + 0.25 * y) + 0.09 * sin(0.37 * x - 0.31 * y)) *
        (0.66 + 0.43 * sin(angle));
      back.points.setXYZ(k, x, y + 0.25 * sin(x * 0.42), z);
      back.color.setXYZ(k, shade, shade, shade);
    }
  }
  back.finish();
  for (let side of [-1, 1]) {
    // The two neighbours share the curved side wall. Continue the tissue
    // around the channel behind the section rather than floating it in air.
    const band = sheet(70, 63);
    s.add("cell", new T.Mesh(band.g, tissue(0x957296, "mucosa", 0.55, 2.4, 0.15)));
    for (let i = 0, k = 0; i <= band.rows; i++) {
      const u = i / band.rows,
        h = -51 + 74 * u;
      const w = width(h);
      for (let j = 0; j <= band.columns; j++, k++) {
        const v = j / band.columns;
        const x = w - 2 + v * (75 - w + 3 * cos(7 * u + side));
        const y = h + (1.6 * sin(11 * v + side) + 2.2 * sin(5 * u)) * v;
        const z =
          -10.5 -
          16 * v * v +
          1.6 * sin(v * 8 + 3 * u) +
          0.52 * cos(14 * u - 9 * v) +
          0.18 * sin(54 * u + 15 * v);
        const b = (0.43 + 0.1 * cos(9 * u + 16 * v)) * (1 - 0.75 * v);
        band.points.setXYZ(k, side * x, y, z);
        band.color.setXYZ(k, b, b, b);
      }
    }
    band.finish();
    const nucleus = s.add("cell", new T.Mesh(cell(49 + side), tissue(0x614b73, "edge", 0.57, 1.4)));
    nucleus.position.set(54 * side, -24 + side * 4, -13);
    nucleus.scale.set(12, 14, 9);
    for (let i = 0; i < 780; i++) {
      const u = noise(i * 43 + side * 53),
        y = -48 + 68 * noise(333 * i);
      const x = side * (width(y) + u * 31);
      dust.put(x, y, -8.8 - u * u * 14, 0.17 + 0.32 * noise(890 * i));
    }
    for (let i = 0; i < 155; i++) {
      const y = -50 + i * 0.47;
      const x = side * width(y);
      border.put(x, y, -0.7 + 0.24 * sin(i * 0.23), 0.54, 0.47, 0.57);
    }
    for (let i = 0; i < 17; i++) {
      const seed = i * 493 + side;
      const y = 16 - (i % 4) * 7.94 + 2.7 * sin(seed),
        col = Math.floor(i / 4);
      const x = side * (38 + col * 7.94 + 1.8 * cos(87 * seed)),
        z = -9.8 - col * col * 0.96 + 0.98 * cos(i * 7);
      const r = 3.7 + 1.1 * noise(seed);
      vesicles.put(x, y, z, r, 1.04 * r, r, seed);
      for (let j = 0; j < 31; j++) {
        const a = noise(i * 41 + j) * tau,
          u = Math.sqrt(noise(j * 3 + seed));
        granules.put(
          x + r * u * cos(a),
          y + r * u * sin(a),
          z + r * Math.sqrt(1 - u * u),
          0.16 + noise(j * 65 + 17) * 0.19,
        );
      }
    }
  }
  for (let i = 0; i <= 96; i++)
    border.put((i / 48 - 1) * width(-51), -51 + 0.31 * cos(i * 0.41), -0.4, 0.56, 0.43, 0.6);
  const bed = sheet(35, 168);
  s.add("cell", new T.Mesh(bed.g, tissue(0xb88179, "mucosa", 0.47, 2.5)));
  for (let i = 0, k = 0; i <= bed.rows; i++)
    for (let j = 0; j <= bed.columns; j++, k++) {
      const a = (tau * i) / bed.rows,
        x = (j / bed.columns - 0.5) * 147;
      const d = 1 + 0.12 * sin(0.21 * x + 0.58 * a) + 0.08 * cos(1.81 * x - 3 * a);
      const c = 0.48 + 0.21 * cos(a) - 0.18 * Math.abs(x / 76);
      bed.points.setXYZ(
        k,
        x,
        -54 + 6.7 * d * sin(a) + 1.03 * cos(x * 0.28),
        -16.6 + 16 * d * cos(a) - 0.002 * x * x,
      );
      bed.color.setXYZ(k, c, c, c);
    }
  bed.finish();
  for (let i = 0; i < 1040; i++) {
    const y = -50 + noise(41 * i + 64) * 72,
      x = (noise(21 * i + 7) * 2 - 1) * width(y);
    if (Math.abs(x) < 13 && y > -14) continue;
    dust.put(x, y, -0.84 + 0.78 * sin(i * 47), 0.09 + noise(11 * i) * 0.24);
  }
  // Densely packed reserve granules sit below the apical surface.
  for (const [x, y, r] of [
    [-25, 15, 6.2],
    [-15, 17, 4.1],
    [-28, 4, 5.2],
    [-18, 6, 5.3],
    [-26, -6, 4.3],
    [-15, -4, 5.1],
    [-7, -10, 3.7],
    [17, 15, 5.7],
    [27, 16, 4.4],
    [27, 6, 5.1],
    [14, 4, 4.7],
    [20, -4, 5.6],
    [30, -5, 3.9],
    [9, -6, 4.2],
  ]) {
    const z = 0.95 * cos(x * y);
    vesicles.put(x, y, z, r, r * 1.04, r * 0.75, 0.2 * sin(x));
    for (let j = 0; j < 85; j++) {
      const u = 2 * noise(j * 41 + 99 * x) - 1,
        v = noise(105 * j + y);
      const d = Math.sqrt(1 - u * u);
      granules.put(
        x + r * u,
        y + 1.03 * r * d * cos(pi * v),
        z + 0.76 * r * d * sin(pi * v),
        0.09 + noise(j * 32 + 11) * 0.33,
      );
    }
  }
  border.end();
  granules.end();
  vesicles.end();
  dust.end();
}

function factory(s: Section) {
  const n = s.add("nucleus", new T.Mesh(cell(11), tissue(0x9874ae, "mucosa", 0.41, 0.61, 0.13)));
  n.position.set(-6, -25.5, 2.5);
  n.scale.set(13.9, 13.8, 9);
  const grain = scatter(s, "nucleus", smallBall(), tissue(0x562f75, "fluid", 0.35), 460);
  grain.put(-9, -24, 5.7, 4.12, 3.49, 3.65);
  for (let i = 0; i < 410; i++) {
    const a = tau * noise(42 * i),
      r = Math.sqrt(noise(i * 27 + 33)) * 12.6;
    grain.put(
      -6 + r * cos(a),
      -25.5 + r * sin(a),
      4.97 + 0.26 * cos(i * 43),
      0.15 + 0.53 * noise(i * 3),
      0.49,
      0.41,
      a,
    );
  }
  grain.end();

  // Flattened rough ER cisternae wind around the basal nucleus.
  const stud = scatter(s, "er", smallBall(), spot(0x99b3de, 0.09), 3400);
  const sheets = scatter(s, "er", new T.SphereGeometry(1, 16, 10), tissue(0x617fb7, "fluid", 0.38, 2), 1460);
  for (let i = 0; i < 7; i++) {
    const start = -0.65 + 0.16 * sin(3 * i),
      end = pi + 0.51 + 0.08 * sin(i * 37);
    for (let j = 0; j <= 138; j++) {
      const a = start + ((end - start) * j) / 138;
      const r = 16.2 + 2.5 * i + 0.68 * cos(6 * a + 2 * i) + 0.6 * sin(12 * a + 0.57 * i);
      const x = -5 + r * cos(a),
        y = -25.4 - r * sin(a) * (1 - i * 0.054);
      if (Math.abs(x) > width(y) - 2.4 || y < -48 || y > -8 || cos(7.4 * a + i) > 0.986) continue;
      const z = 1.9 + 1.42 * cos(3 * a + 0.71 * i);
      sheets.put(x, y, z, 0.85, 0.57, 2.25, pi * 0.5 - a);
      for (let side of [-1, 1])
        if (noise(i * 82 + 3 * j + side) > 0.15)
          stud.put(
            x + side * 0.7 * cos(a),
            y - side * 0.7 * sin(a),
            z + 1.06 + 0.78 * noise(j + 40),
            0.17 + 0.21 * noise(j * 34 + side),
          );
    }
  }
  sheets.end();
  stud.end();
}

function opening(s: Section) {
  const cap = sheet(29, 78),
    bowl = sheet(44, 42),
    rim = sheet(22, 42);
  const upper = tissue(0xffb580, "edge", 0.28, 3.4);
  s.add("pore", new T.Mesh(cap.g, upper));
  s.add("sac", new T.Mesh(bowl.g, tissue(0xdfaba3, "edge", 0.3, 3.9)));
  const throat = s.add("pore", new T.Mesh(rim.g, upper));
  const edge = scatter(s, "pore", smallBall(), spot(0xffc58c, 0.24), 550);
  const envelope = scatter(s, "sac", smallBall(), spot(0xffdbb5, 0.17), 390);
  const fringes = scatter(s, "cell", new T.SphereGeometry(1, 11, 9), tissue(0xc28f84, "fluid", 0.43, 4), 440);
  for (let j = 0; j < 360; j++) {
    const x = 62 * (noise(j + 19) - 0.5),
      z = 2.2 - 24 * noise(j + 268);
    if (Math.hypot(x, z - 3) < 9.5) continue;
    const h = 0.94 + 1.35 * noise(j * 47);
    fringes.put(x, 23 + h * 0.72, z, 0.41, h, 0.44, 0.23 * cos(j));
  }
  fringes.end();
  const front = 3;
  return ({ y, top, pore, radius, open }: Event) => {
    // The surface and the vesicle have matching half-disc openings, joined by
    // a rounded neck. At rest each sheet closes independently on its axis.
    const start = Math.asin((0.83 * pore) / radius);
    const lip = y + radius * cos(start);
    for (let j = 0; j <= cap.columns; j++) {
      const a = (pi * j) / cap.columns;
      const x = cos(a),
        z = sin(a);
      const r = Math.min(width(top) / Math.max(0.001, Math.abs(x)), 33 / Math.max(0.001, z));
      for (let i = 0; i <= cap.rows; i++) {
        const u = i / cap.rows,
          k = i * (cap.columns + 1) + j;
        const d = pore + (r - pore) * u ** 1.55;
        const light = 1.04 - 0.49 * z - 0.12 * u;
        cap.points.setXYZ(
          k,
          d * x,
          top + 0.47 * sin(d * x * 0.54) * smooth(0, 6, d - pore) + 0.38 * cos(0.46 * d * z) * u,
          front - d * z,
        );
        cap.color.setXYZ(k, light, light, light);
      }
    }
    cap.finish();
    for (const sign of [-1, 1]) {
      for (let j = 0; j <= 94; j++) {
        const d = ((width(top) - pore) * j) / 94;
        const x = sign * (pore + d);
        edge.put(x, top + 0.47 * sin(x * 0.54) * smooth(0, 6, d), front, 0.32, 0.45, 0.37);
      }
    }
    for (let i = 0; i <= bowl.rows; i++) {
      const a = start + ((pi - start) * i) / bowl.rows;
      for (let j = 0; j <= bowl.columns; j++) {
        const angle = (pi * j) / bowl.columns,
          k = i * (bowl.columns + 1) + j;
        const r = radius * (1 + 0.021 * sin(5 * a) * sin(angle * 9) * sin((pi * i) / bowl.rows));
        bowl.points.setXYZ(k, r * sin(a) * cos(angle), y + r * cos(a), front - r * sin(angle) * sin(a));
        const shade = 0.93 - 0.61 * sin(angle) * sin(a) - 0.21 * cos(a);
        bowl.color.setXYZ(k, shade, shade, shade);
      }
    }
    for (const side of [-1, 1])
      for (let j = 0; j <= 88; j++) {
        const a = start + ((pi - start) * j) / 88;
        envelope.put(side * radius * sin(a), y + radius * cos(a), front, 0.29, 0.32, 0.35);
      }
    bowl.finish();
    throat.visible = open > 0;
    if (open > 0)
      for (let i = 0; i <= rim.rows; i++) {
        const u = i / rim.rows;
        const r = pore * (0.83 + 0.17 * u - 0.16 * sin(pi * u));
        const h = lip + (top - lip) * u;
        for (let j = 0; j <= rim.columns; j++) {
          const a = (pi * j) / rim.columns,
            k = i * (rim.columns + 1) + j;
          const shade = 0.88 - 0.42 * sin(a) + 0.17 * sin(pi * u);
          rim.points.setXYZ(k, r * cos(a), h, front - r * sin(a));
          rim.color.setXYZ(k, shade, shade, shade);
        }
        for (const side of [-1, 1]) edge.put(side * r, h, front, 0.32, 0.24, 0.37);
      }
    if (open > 0) rim.finish();
    edge.end();
    envelope.end();
  };
}

function fluid(s: Section) {
  const water = sheet(48, 128);
  const mat = tissue(0x338187, "edge", 0.13, 0.65);
  mat.transparent = true;
  mat.opacity = 0.84;
  const shade = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "chief-juice";
  mat.onBeforeCompile = (shader, renderer) => {
    shade.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5);
      float flow=smoothstep(0.,.18,surfaceUV.y)*(1.-smoothstep(.82,1.,surfaceUV.y))
        *(1.-smoothstep(.56,1.,surfaceUV.x));
      diffuseColor.a*=flow;
      outgoingLight+=vec3(.29,.77,.76)*(.21*edge+.16*pow(medium,4.0));
      #include <opaque_fragment>
    `,
    );
  };
  mat.depthWrite = false;
  s.add("juice", new T.Mesh(water.g, mat));
  const folds = scatter(s, "juice", smallBall(), spot(0x459692, 0.12), 182);
  const material = spot(0xc996ff, 0.29);
  const grain = scatter(s, "cargo", new T.IcosahedronGeometry(1, 1), material, 340);
  const body = s.add("cargo", new T.Mesh(cell(28), tissue(0xad65cb, "mucosa", 0.33, 1.2, 0.14)));
  const plume = sheet(70, 18);
  const discharge = tissue(0xc996ff, "edge", 0.22, 2.68, 0.065);
  discharge.transparent = true;
  discharge.depthWrite = false;
  // The compact store breaks into thin, transparent folds as it mixes.
  const light = discharge.onBeforeCompile;
  discharge.customProgramCacheKey = () => "chief-cargo";
  discharge.onBeforeCompile = (shader, renderer) => {
    light.call(discharge, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float up=smoothstep(0.17,.98,surfaceUV.x);
      float strip=pow(0.5+0.5*cos(69.115*surfaceUV.y+4.*medium+3.*surfaceUV.x),1.6);
      float mist=smoothstep(.2,.85,medium+.3*strip-.05);
      diffuseColor.a*=mix(.84,.11+.58*mist,up)*(1.-smoothstep(.83,1.,surfaceUV.x));
      outgoingLight+=vec3(.29,.15,.42)*(.18+.56*strip);
      #include <opaque_fragment>
    `,
    );
  };
  const streak = s.add("cargo", new T.Mesh(plume.g, discharge));
  streak.renderOrder = 1;
  return ({ y, top, radius, released, t, pore }: Event) => {
    for (let i = 0, k = 0; i <= water.rows; i++) {
      const u = i / water.rows;
      for (let j = 0; j <= water.columns; j++, k++) {
        const a = j / water.columns;
        const swirl =
          sin(12 * u + 8 * a - 16 * t) +
          0.47 * sin(15 * u - 4 * a + 11 * t) +
          0.16 * cos(35 * u + 45 * a - 20 * t) +
          0.13 * sin(44 * u - 55 * a + 17 * t);
        const w = 0.38 + 0.15 * swirl + 0.22 * sin(pi * a);
        water.points.setXYZ(
          k,
          (a - 0.5) * (172 + 15 * u),
          top - 4 + 43 * u + 2.32 * u * swirl,
          -10 - 5 * u + 2.6 * swirl,
        );
        water.color.setXYZ(k, w, w, w);
      }
    }
    water.finish();
    for (let j = 0; j < 177; j++) {
      const u = noise(8 * j + 34),
        a = (t * 0.58 + noise(4 * j + 253)) % 1;
      const x = (a - 0.5) * (117 - 28 * u);
      const wave = sin(33 * u + 9 * a + 4 * t);
      const r = (0.07 + 0.33 * noise(4 * j + 23)) * smooth(0, 0.2, a) * smooth(1, 0.8, a);
      folds.put(x, top + 3.3 + 20 * u + wave, -9 + 3 * cos(57 * u), r * 3.24, r * 0.42, r * 0.8, 0.36 * wave);
    }
    folds.end();
    // A cohesive discharge through the membrane narrows at the pore and
    // unfurls into the moving liquid. The vesicle envelope stays attached.
    const amount = Math.cbrt(1 - released);
    const stored = amount * (radius - 0.85);
    const base = y + 0.32 * (1 - amount);
    body.visible = stored > 0.01;
    body.scale.set(stored, stored, stored * 0.77);
    body.position.set(0, base, 2.4);
    if (stored > 0.01)
      for (let j = 0; j < 195; j++) {
        const a = 2.39 * j + 0.49 * (noise(8 * j) - 0.5),
          r = stored * Math.sqrt((j + 0.5) / 195) * (0.85 + 0.16 * noise(j * 59));
        const size = (0.13 + 0.52 * noise(12 * j)) * amount;
        grain.put(
          r * cos(a),
          base + r * sin(a),
          2.5 + stored * (0.2 + 0.18 * noise(j + 141)),
          size,
          0.91 * size,
          size,
          a,
        );
      }
    const rise = smooth(0.426, 0.78, t);
    const leave = smooth(0.75, 1, t);
    discharge.opacity = 0.77 - 0.77 * leave;
    const breadth = Math.min(pore * 0.6, 3.05) * smooth(0.409, 0.48, t);
    const low = base + (top - base + 17) * leave;
    const high = top + 17.8 * rise + 6 * leave;
    const sweep = (u: number) => {
      const h = low + (high - low) * u;
      const out = smooth(top, top + 17, h);
      const spread = smooth(top + 1, top + 12, h);
      const g = (h - top) / 20;
      const x = out * (4.2 + 32 * leave + 1.84 * sin(10 * g - 15 * t)) + 12.1 * smooth(0.61, 1.08, g) * rise;
      const z = 2 + 2.2 * out * sin(18 * g + 14 * t);
      const w =
        breadth *
        (1 + spread * (0.84 + 0.37 * sin(29 * g - 17 * t))) *
        (1 - smooth(0.79, 1, u)) *
        smooth(-0.01, 0.14, u);
      return { h, x, z, w };
    };
    streak.visible = breadth > 0.01 && leave < 1;
    if (streak.visible) {
      for (let i = 0, k = 0; i <= plume.rows; i++) {
        const u = i / plume.rows;
        const { x, h, z, w } = sweep(u);
        for (let j = 0; j <= plume.columns; j++, k++) {
          const a = (tau * j) / plume.columns;
          const wrinkle = sin(6 * a + 21 * u - 24 * t) + 0.6 * cos(11 * a - 13 * u + 7 * t);
          const r = w * (1 + 0.19 * wrinkle) * (1 - 0.56 * leave);
          plume.points.setXYZ(k, x + r * cos(a), h, z + 0.59 * r * sin(a));
          const light = 0.92 + 0.24 * wrinkle;
          plume.color.setXYZ(k, light, light, light);
        }
      }
      plume.finish();
      for (let i = 0; i < 130; i++) {
        const u = (t * 2.2 + noise(i + 10)) % 1;
        const { x, h, z, w } = sweep(u);
        const a = i * 2.41;
        const d = w * (0.28 + 0.85 * noise(i * 7 + 18)) * (1 + smooth(top + 3, top + 18, h) * 1.22);
        const size = Math.min(0.68, 0.22 * w) * (0.55 + 0.61 * noise(i * 14 + 5)) * (1 - 0.99 * leave);
        grain.put(x + d * cos(a), h, z + d * 0.75 * sin(a), size, size * 1.23, size, a);
      }
    }
    grain.end();
  };
}

export function chiefScene(): InteriorScene {
  const d = diorama();
  tissueBed(d);
  factory(d);
  const move = opening(d);
  const flow = fluid(d);
  return {
    ...d,
    update(_frame, _dt, _breath, target, _cut, t = 0.62, _delay, study) {
      const state = chiefEvent(t, study?.blocked);
      move(state);
      flow(state);
      d.focus(target);
    },
  };
}
