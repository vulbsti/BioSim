import * as T from "three";
import { diorama, sheet, tissue, noise, pi, smooth, sin, cos, bump, type InteriorScene } from "./tissue";
import { urineWave, ureterRing } from "./urineWave";

type Grid = ReturnType<typeof sheet>;
type Band = ReturnType<typeof ureterRing>;
// Cut the wall around a gently curved axis. The circumferential and
// longitudinal folds on the far surface are attached at every opening.
function axis(u: number) {
  const s = pi * (u - 0.5);
  return {
    x: 21.4 * (u - 0.5),
    y: 0.39 * cos(2 * s + 0.8) + 0.27 * sin(3 * s + 0.2) - 0.44 * s,
    z: 0.31 * sin(s * 2.37),
  };
}
function layer(b: Band, theta: number, u: number) {
  const later = 5 * theta + 0.31 * sin(u * 9 + theta) + 0.23 * cos(13 * u + 3);
  const fold = 0.62 * cos(later) + 0.32 * cos(7 * theta - 0.72 * u) + 0.19 * cos(2 * later + 0.38);
  const lining = b.radius + b.fold * fold + 0.017 * sin(21 * theta + 16 * u);
  const edge = b.outer + 0.048 * cos(11 * theta + 4 * sin(6 * u)) + 0.022 * sin(38 * u + theta * 3);
  return { lining, edge, fold };
}
function wallPoint(g: Grid, k: number, p: ReturnType<typeof axis>, a: number, r: number) {
  g.points.setXYZ(k, p.x, p.y + cos(a) * r, p.z + sin(a) * r);
}
function surfaceSkin() {
  const m = tissue(0xc87758, "muscle", 0.32, 1.85, 0.065);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "ureter-outer";
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
   #include <roughnessmap_fragment>
   float run=posLocal.x,ring=atan(posLocal.z,posLocal.y);
   float strands=cos(42.*ring+.87*run+medium*4.);
   float stem=sin(3.*ring+.32*sin(run*.94)+.19*run+medium*.65);
   float nerve=1.-smoothstep(.01,.077,abs(stem));
   float branch=1.-smoothstep(.01,.056,abs(sin(run*.99+.38*sin(ring*6.)+5.*ring+marbling*1.8)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.024,.027),.7*nerve+.34*branch*(1.-abs(stem)));
   diffuseColor.rgb*=1.+.057*strands;
   `,
    );
  };
  return m;
}
export function fluidPaint() {
  const m = tissue(0xf9ab22, "fluid", 0.164, 1.55, 0.026);
  m.emissive.set(0x713201);
  m.emissiveIntensity = 0.53;
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "ureter-pocket";
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    #include <roughnessmap_fragment>
    vec3 v=normalize(vViewPosition);
    float edgeWash=pow(1.-abs(dot(normalize(vNormal),v)),1.8);
    float caustic=1.-smoothstep(.01,.07,abs(tissueField(posLocal*vec3(.37,1.6,1.6)+.38*medium)-.48));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.81,.17),.37*caustic+.57*edgeWash);
    diffuseColor.rgb*=vec3(.93,.73,.49)+.23*pores;
  `,
    );
  };
  return m;
}
export function ureterScene(): InteriorScene {
  const scene = diorama(),
    n = 138,
    m = 82,
    wall = sheet(n, m),
    inside = sheet(n, m),
    lips = [sheet(n, 17), sheet(n, 17)],
    ends = [sheet(m, 16), sheet(m, 16)],
    liquid = sheet(64, 52);
  const muscle = surfaceSkin(),
    lining = tissue(0xe69577, "mucosa", 0.297, 2.8, 0.106);
  scene.add("muscle", new T.Mesh(wall.g, muscle));
  scene.add("lining", new T.Mesh(inside.g, lining));
  const cut = tissue(0xbe534d, "edge", 0.39, 4.4, 0.097);
  const sides = lips.map((g) => scene.add("muscle", new T.Mesh(g.g, cut)));
  ends.forEach((g) => scene.add("muscle", new T.Mesh(g.g, cut)));
  const pocket = scene.add("urine", new T.Mesh(liquid.g, fluidPaint()));
  // Reference striations run across the outer layer and along the lining.
  function edge(g: Grid, i: number, p: ReturnType<typeof axis>, angle: number, u: number, b: Band) {
    const { lining, edge } = layer(b, angle, u);
    for (let j = 0; j <= g.columns; j++) {
      const k = i * (g.columns + 1) + j,
        v = j / g.columns;
      const light = 0.67 + 0.31 * noise(k) + 0.11 * sin(i * 0.81 + j * 0.64) + 0.14 * cos(j * 2.22);
      const wet = 1 - smooth(0.11, 0.28, v);
      const coat = smooth(0.78, 1, v);
      wallPoint(g, k, p, angle, lining + (edge - lining) * v);
      const c = light * (1 - 0.19 * b.pressed);
      g.color.setXYZ(
        k,
        c * (1.26 + 0.4 * wet + 0.5 * coat),
        c * (0.94 + 1.8 * wet + 1.77 * coat),
        c * (0.92 + 1.37 * wet + 0.97 * coat),
      );
    }
  }
  let old = "";
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick: scene.pick,
    update(f, _dt, _breath, target, opening, t = 0, _delay, d) {
      scene.focus(target);
      const held = !!d?.blocked;
      const label = [t, opening, f.urine, held].join("/");
      if (label === old) return;
      old = label;
      const wave = urineWave(f.urine, t, held);
      const arc = pi * (2 - opening),
        start = (pi / 2) * (1 + opening);
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          p = axis(u),
          b = ureterRing(wave, u);
        for (let j = 0; j <= m; j++) {
          const k = i * (m + 1) + j,
            a = start + (j / m) * arc;
          const q = layer(b, a, u);
          wallPoint(wall, k, p, a, q.edge);
          wallPoint(inside, k, p, a, q.lining);
          const grain = 0.83 + 0.21 * noise(k) + 0.07 * sin(3.5 * i + 0.58 * cos(a * 9));
          wall.color.setXYZ(
            k,
            grain * (1 + 0.21 * b.pressed),
            grain * (1 - 0.56 * b.pressed),
            grain * (0.89 - 0.54 * b.pressed),
          );
          const shine = grain * (1.01 - 0.23 * q.fold + 0.057 * cos(19 * a + 2 * u));
          inside.color.setXYZ(
            k,
            shine * (1 + 0.18 * b.pressed),
            shine * (0.95 - 0.31 * b.pressed),
            shine * (0.87 - 0.31 * b.pressed),
          );
          if (i === 0 || i === n) edge(ends[i === 0 ? 0 : 1], j, p, a, u, b);
        }
        edge(lips[0], i, p, start, u, b);
        edge(lips[1], i, p, start + arc, u, b);
      }
      sides.forEach((x) => (x.visible = opening > 0.002));
      for (const g of [inside, wall, ...lips, ...ends]) g.finish();
      const a = Math.max(0, wave.center - wave.extent),
        b = Math.min(1, wave.center + wave.extent);
      pocket.visible = wave.water > 0 && b > a + 0.001;
      if (!pocket.visible) return;
      for (let i = 0; i <= liquid.rows; i++) {
        const u = a + ((b - a) * i) / liquid.rows,
          p = axis(u),
          section = ureterRing(wave, u);
        for (let j = 0; j <= liquid.columns; j++) {
          const k = i * (liquid.columns + 1) + j,
            theta = (j / liquid.columns) * pi * 2;
          // Follow the surrounding folds without piercing the lining.
          const r = layer(section, theta, u).lining - 0.024;
          const cap = smooth(0.015, 0.53, section.filled);
          const flicker = 0.982 + 0.009 * sin(8 * theta + u * 31 - t * 16) + 0.008 * cos(61 * u + theta * 5);
          wallPoint(liquid, k, p, theta, r * cap * flicker);
        }
      }
      liquid.finish();
    },
  };
}
