import * as T from "three";
import { tissue, diorama, sheet, v3, sin, cos, pi, noise, type InteriorScene } from "./tissue";
import { nerveSurfaces } from "./nasalPassage";
import { type Section, scatter, smallBall } from "./cells";
import { processes } from "./neurite";
import { roofPlate, lining, bed } from "./nasalRoof";
import { bulbAt } from "./bulbSignal";

// In this view anterior is left. This is the same right tract and
// the same six fiber bundles as in Flavor, rotated and translated.
function nervePaint(g: T.BufferGeometry, tract: boolean) {
  const mat = tissue(tract ? 0xdd9559 : 0x79ba95, "vessel", 0.46, 2.5, 0.034);
  const front = { value: -1 },
    finish = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => (tract ? "smell-output" : "smell-input");
  mat.onBeforeCompile = (shader, renderer) => {
    finish(shader, renderer);
    shader.uniforms.travel = front;
    shader.fragmentShader =
      "uniform float travel;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    #include <emissivemap_fragment>
    float fromPulse=${tract ? "(posLocal.x-1.)/36." : "(posLocal.y+14.)/(21.-.18*posLocal.x)"}-travel;
    float band=exp(-fromPulse*fromPulse*${tract ? "59." : "78."});
    totalEmissiveRadiance+=${tract ? "vec3(2.,.84,.08)" : "vec3(.16,2.,1.12)"}*band;
  `,
      );
  };
  const obj = new T.Mesh(g, mat);
  obj.userData.front = front;
  return obj;
}

export function bulbPoint(u: number, a: number, scale = 1) {
  const x = 1.38 - 8.43 * cos(u * pi),
    r = scale * Math.pow(Math.max(0.00002, sin(pi * u)), 0.67);
  return v3(
    x,
    6.55 - 0.236 * x + (2.78 + 0.25 * cos(pi * u)) * cos(a) * r,
    -0.31 - 0.085 * x + 3.12 * r * sin(a),
  );
}
function mantle(s: Section) {
  const walls = [0, 1].map((inside) => {
    const m = sheet(92, 58);
    s.add("bulb", new T.Mesh(m.g, tissue(inside ? 0xb6574f : 0xe69a7e, "mucosa", 0.43, 2.1, 0.049)));
    return m;
  });
  const lips = [0, 1].map(() => {
    const lip = sheet(92, 5);
    s.add("bulb", new T.Mesh(lip.g, tissue(0xffc299, "edge", 0.54, 2.3, 0.068)));
    return lip;
  });
  let old = -1;
  return (open: number) => {
    if (old === open) return;
    old = open;
    const a0 = pi * 0.55 + open * 1.39,
      span = pi * 2 - open * 2.78;
    for (const [inside, m] of walls.entries()) {
      for (let i = 0; i <= m.rows; i++)
        for (let j = 0; j <= m.columns; j++) {
          const u = i / m.rows,
            a = a0 + (span * j) / m.columns,
            k = i * (m.columns + 1) + j;
          const relief = 0.023 * cos(6 * a + 17 * u) + 0.011 * sin(11 * a + 46 * u);
          const p = bulbPoint(u, a, 1 + relief - 0.074 * inside);
          const tone = 0.86 + 0.079 * sin(21 * u - 2 * a) + 0.059 * cos(18 * a + u * 76);
          m.points.setXYZ(k, p.x, p.y, p.z);
          m.color.setXYZ(k, tone, tone * 0.92, tone * 0.91);
        }
      m.finish();
    }
    for (const [side, lip] of lips.entries()) {
      for (let i = 0; i <= lip.rows; i++)
        for (let j = 0; j <= lip.columns; j++) {
          const u = i / lip.rows,
            a = a0 + side * span,
            k = i * (lip.columns + 1) + j;
          const relief = 0.023 * cos(6 * a + 17 * u) + 0.011 * sin(11 * a + 46 * u);
          const p = bulbPoint(u, a, 1 + relief - (0.074 * j) / lip.columns);
          lip.points.setXYZ(k, p.x, p.y, p.z);
        }
      lip.finish();
    }
  };
}

// Sampled glomeruli lie just inside the near face. A few respond to
// this bite. The locations do not encode a specific odor or receptor.
function clusters(s: Section) {
  const layer = sheet(95, 56);
  for (let i = 0; i <= layer.rows; i++)
    for (let j = 0; j <= layer.columns; j++) {
      const t = i / layer.rows,
        a = (2 * pi * j) / layer.columns,
        k = i * (layer.columns + 1) + j;
      const p = bulbPoint(t, a, 0.69 + 0.014 * sin(43 * t + 10 * a));
      layer.points.setXYZ(k, p.x, p.y, p.z);
      const shade = 0.63 + 0.096 * cos(44 * t + 4 * a) + 0.06 * sin(13 * a + t * 39);
      layer.color.setXYZ(k, shade, shade * 0.96, shade * 0.83);
    }
  layer.finish();
  s.add("bulb", new T.Mesh(layer.g, tissue(0xcd705d, "mucosa", 0.49, 3, 0.032)));
  const wires = processes(s, "relay", tissue(0xe8a67c, "vessel", 0.48, 2, 0.038), 5620);
  const active = tissue(0x57b99e, "vessel", 0.42, 3, 0.021);
  active.emissive.set(0x55ffb1);
  const muted = tissue(0xc66957, "vessel", 0.51, 3, 0.022);
  const hot = scatter(s, "relay", smallBall(), active, 200);
  const cold = scatter(s, "relay", smallBall(), muted, 4800);
  for (let col = 0; col < 29; col++)
    for (let row = 0; row < 9; row++) {
      const key = col * 13 + row,
        u = 0.132 + (0.744 * (col + 0.92 * noise(key + 33))) / 29;
      const a = 0.43 + (2.42 * (row + 0.94 * noise(key + 51))) / 9 + 0.057 * cos(key * 131.51);
      const p = bulbPoint(u, a, 0.761 + 0.024 * sin(23 * u + 3 * a));
      const glow = [82, 150, 201, 227, 277, 317, 95, 224, 228].includes(key);
      const clump = glow ? hot : cold;
      const r = (0.143 + 0.124 * noise(key + 1)) * Math.pow(sin(pi * u), 0.51);
      // Branches approaching from the underside and deeper tissue.
      const reach = bulbPoint(u + 0.035, a + 0.17, 0.64);
      wires.join([reach, bulbPoint(u + 0.016, a + 0.21, 0.74), p], 0.038, 6);
      wires.join(
        [
          bulbPoint(u - 0.027, 3.04, 0.63),
          bulbPoint(u - 0.013, a + 0.55 * (3.04 - a), 0.785),
          bulbPoint(u + 0.011, a + 0.12, 0.77),
          p,
        ],
        0.023,
        13,
        0.14,
      );
      clump.put(p.x, p.y, p.z, 1.04 * r, r, 0.86 * r);
      for (let j = 0; j < 9; j++) {
        const seed = 321 * key + j;
        const q = p
          .clone()
          .addScaledVector(
            v3(noise(seed) - 0.5, noise(seed + 11) - 0.5, noise(seed + 123) - 0.5).normalize(),
            r * 0.91,
          );
        clump.put(q.x, q.y, q.z, 0.47 * r, 0.49 * r, 0.42 * r);
      }
    }
  cold.end();
  hot.end();
  hot.mesh.userData.example = true;
  return (response: number) => {
    active.emissiveIntensity = 1.66 * response;
  };
}

export function olfactoryBulb(): InteriorScene {
  const s = diorama();
  const [tract, ...bundles] = nerveSurfaces().map((g) => g.rotateY(-pi / 2).translate(0, -20, 4.2));
  const out = s.add("tract", nervePaint(tract, true));
  out.userData.reference = "FJ4012";
  const nerves = bundles.map((g, i) => {
    const mesh = s.add(["front", "middle", "rear"][Math.floor(i / 2)], nervePaint(g, false));
    mesh.userData.reference = "FJ" + (4013 + i);
    return mesh;
  });
  roofPlate(s, bundles);
  bed(s);
  lining(s);
  const shell = mantle(s),
    relay = clusters(s);
  return {
    group: s.group,
    dispose: s.dispose,
    pick: s.pick,
    update(_frame, _dt, _breath, target, opening, phase = 0.52, _delay, d) {
      const q = bulbAt(phase, !!d?.blocked);
      nerves.forEach((m, i) => (m.userData.front.value = q.nerve + 0.033 * cos(3.5 * i)));
      out.userData.front.value = q.tract;
      relay(q.relay);
      shell(opening);
      s.focus(target);
    },
  };
}
