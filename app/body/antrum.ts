import { followingAllowed } from "./outletPortion";
import { entryAt } from "./inlet";
import { underMeal } from "./underMeal";
import * as T from "three";
import { pitSites, pitNumber, releaseAt } from "./gastricPits";
import { biteAnchor, boluses, mixingPool } from "./bolus";
import { gastricState, gastricMotion, gatePulse, pulseSpan } from "./gastric";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  smooth,
  bump,
  pi,
  sin,
  cos,
  sqrt,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import type { Frame } from "./model";
import { instancedEnd } from "./intestine";

// A folded gastric passage in local coordinates, looking from the lower
// body of the stomach, across the antrum to the pylorus at z=0. The
// passage is straightened to give a continuous line of sight to the gate.
// Distances and the fluid surface are for illustration.
type Load = ReturnType<typeof gastricState>;
type Motion = ReturnType<typeof gastricMotion>;
const TAU = 2 * pi;
function section(z: number, m: Motion) {
  const distal = smooth(0, -16, z),
    body = smooth(0, 98, z);
  const pinch = bump(z / 7.1);
  const radius = 14 + 39 * body + 7 * smooth(0, 36, z) + 2.65 * distal;
  const wave = bump((z - (14 - m.wave) * 10.9) / 9.3) * smooth(0, 15, z) * smooth(103, 61, z);
  const r = radius * (1 - m.strength * 1.85 * wave) * (1 - (0.93 - 0.58 * m.gate) * pinch);
  return {
    x: -4 * sin(z * 0.047) + 5 * body - 25 * distal,
    y: 2.8 - 11 * body + 1.9 * sin(0.086 * z) - distal * 3,
    r,
    ry: r * (0.94 + 0.08 * cos(0.1 * z)),
    wave,
    pinch,
    body,
    z,
    distal,
  };
}
type Ring = ReturnType<typeof section>;
function relief(z: number, a: number) {
  const k =
    a + 0.068 * sin(3 * a + 0.095 * z) + 0.048 * cos(5 * a - 0.073 * z) + 0.031 * sin(0.18 * z + 8 * a);
  const low = sin(8 * k + 0.46 * sin(z * 0.078 + 4 * a) + 0.022 * z);
  const f = (0.5 + 0.5 * low) ** 2;
  const ribs = (0.5 + 0.5 * cos(16 * k - 0.02 * z + 1.8 * sin(5 * a + 0.13 * z))) ** 3;
  const branch = (0.5 + 0.5 * sin(27 * a + 3 * sin(3 * a + z * 0.088) + 0.125 * z)) ** 4;
  const radial = smooth(0, 26, z);
  const lip = 1 - smooth(2, 24, Math.abs(z));
  return (
    (0.18 * f + 0.067 * ribs + 0.031 * branch) * radial +
    0.099 * lip * (0.5 + 0.5 * sin(a * 9 + 0.1 * z)) +
    0.103 * smooth(-4, -11, z) * (0.5 + 0.5 * sin(z * 1.1 + sin(4 * a + 0.4 * z))) ** 3 +
    0.036 * sin(3 * a + 0.64 * z) * sin(a * 2 + z * 0.051) +
    0.024 * cos(z * 0.21 + 3 * a + 0.39 * sin(6 * a))
  );
}
function wall(s: Ring, a: number, p: T.Vector3, delta = 0) {
  const scale = 1 - relief(s.z, a) - delta / s.r;
  return p.set(s.x + s.r * cos(a) * scale, s.y + s.ry * sin(a) * scale, s.z);
}

// The free surface moves with the local muscle. Water, residual food and
// the short pulse leaving the stomach use separate states.
function poolHeight(s: Ring, u: number, load: Load, m: Motion) {
  const surface = 0.88 - 0.7 * load.fill;
  const tide = sin(m.phase * TAU - 0.1 * s.z);
  const pulse = gatePulse(m.phase, -s.z);
  const stream = load.out > 0 ? min(1.0, (0.38 + 0.62 * sqrt(load.out)) * pulse) : 0;
  const wave =
    0.11 * s.wave +
    0.04 * tide +
    0.036 * sin(6 * u + 3 * tide + 0.12 * s.z) +
    0.011 * sin(17 * u - 0.49 * s.z + m.phase * TAU * 2);
  const t = smooth(1, 32, s.z);
  const along = (1 - t) * (1.17 - 1.06 * stream) + t * (surface - wave);
  const meniscus = 0.039 * u ** 6;
  const depth = along - meniscus;
  return { y: s.y - s.ry * depth, half: s.r * sqrt(max(0, 1 - depth ** 2)), stream };
}
function surface(s: Ring, u: number, load: Load, m: Motion, p: T.Vector3) {
  const { y, half } = poolHeight(s, u, load, m);
  return p.set(s.x + u * half, y, s.z);
}
const panels = [
  ["duodenum", -55, -7, 50, 0xe18859],
  ["gate", -7, 12, 42, 0xe07161],
  ["wall", 12, 43, 52, 0xe3766a],
  ["lining", 43, 124, 94, 0xde7063],
] as const;

// Light catches a thin wet coating on the folds and pit mouths.
function gastricLining(color: number, pit = false, area?: T.Vector3) {
  const coat = tissue(color, "mucosa", pit ? 0.225 : 0.248, 1.23, 0.042);
  const prepare = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => (area ? "gastric-panel" : "gastric-lining");
  coat.onBeforeCompile = (s, renderer) => {
    prepare.call(coat, s, renderer);
    if (area) {
      s.uniforms.inspectBand = { value: area };
      s.fragmentShader =
        "uniform vec3 inspectBand;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        // Feather the transition at a shared ring. A sharp change in
        // opacity reads as the edge of a second, much larger opening.
        if(inspectBand.z>0.){
          float away=max(inspectBand.x-posLocal.z,posLocal.z-inspectBand.y);
          float edge=1.-smoothstep(.0,7.,away);
          float centre=1.-smoothstep(-3.,4.,away);
          diffuseColor.a=mix(diffuseColor.a,1.,edge);
          outgoingLight*=.82+.28*centre;
          outgoingLight+=vec3(.084,.039,.013)*centre;
        }
        #include <opaque_fragment>
      `,
        );
    }
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      vec3 atTissue=posLocal*vec3(1.,.88,1.53);
      float fieldAt=tissueField(.26*atTissue+.71*medium);
      float paths=tissueField(atTissue*.125+.39*fieldAt+.029*pores);
      float capillary=(1.-smoothstep(.004,.026,abs(paths-.455)))*smoothstep(.27,.69,marbling);
      float bays=tissueField(atTissue*1.58+.41*medium+.059*speck);
      float hollow=1.-smoothstep(.072,.265,bays);
      float edge=1.-smoothstep(.038,.167,abs(bays-.315));
      float lacquer=smoothstep(.35,.74,fieldAt+.12*speck);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.021,.026),.27*capillary);
      diffuseColor.rgb*=.94+.132*fieldAt+.095*edge-.25*hollow;
      diffuseColor.rgb+=vec3(.14,.071,.045)*lacquer*medium;
      bumpHeight+=.14*edge-.34*hollow+.37*fieldAt;
      #include <roughnessmap_fragment>
      roughnessFactor-=.061*lacquer;
    `,
    );
  };
  return coat;
}

function gastricFilm(wash: boolean) {
  const material = tissue(0xede4c2, "fluid", 0.108, 0.64, 0.013);
  material.vertexColors = true;
  material.transparent = true;
  material.depthWrite = false;
  const compile = material.onBeforeCompile;
  material.customProgramCacheKey = () => (wash ? "gastric-spread" : "gastric-film");
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float u=surfaceUV.x;
    float x=2.*surfaceUV.y-1.;
    float d=abs(x);
    float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    float glare=pow(max(0.,dot(normal,normalize(vec3(-.32,.52,.87)))),24.);
    float wobble=tissueField(vec3(posLocal.z*.76,posLocal.y*1.17,medium));
    float veinlet=sin(8.*u+surfaceUV.y*2.)*.183+.25*(wobble-.5)+.15*(pores-.5);
    float rim=1.-smoothstep(.26,1.,d);
    float lip=1.-smoothstep(.02,.175,abs(abs(x+veinlet)-.58));
    float silver=.023+.87*glare+.195*sheen+lip*(.053+1.13*wobble*wobble);
    ${
      wash
        ? `
      float curl=u+.135*sin(3.74*x+6.*u)+x*x*.29+.043*wobble;
      float ripple=pow(.5+.5*cos(24.*curl),3.);
      float cover=rim*(1.-smoothstep(.17,1.,u));
      diffuseColor.a*=cover*(.39+.49*ripple+.17*medium);
      outgoingLight+=vec3(1.,.85,.52)*(.31+.91*ripple+.42*glare+.16*sheen);
      `
        : `
      float core=1.-smoothstep(.18,.74,abs(x+veinlet));
      float lens=smoothstep(.68,.88,u)*(1.-smoothstep(.94,1.,u));
      float glint=pow(max(0.,dot(normal,normalize(vec3(.17,.63,.77)))),46.);
      float bulge=smoothstep(.2,.72,wobble+.17*medium);
      float wet=glare+.66*sheen+.49*bulge*lip;
      diffuseColor.a*=rim*(.08+.164*core+.141*bulge+.41*wet+.20*lens);
      outgoingLight=outgoingLight*.41+vec3(1.,.94,.77)*(silver+1.8*glint+.45*wet+.45*lens*bulge);
      `
    }
    #include <opaque_fragment>
  `,
    );
  };
  return material;
}

function streak(scene: ReturnType<typeof diorama>, j: number) {
  const [z0, a0, scale, side = 1] = pitSites[j];
  const rim = sheet(24, 52),
    strand = sheet(43, 10),
    pool = sheet(23, 12);
  const lips = scene.add("juice", new T.Mesh(rim.g, gastricLining(0xdf7468, true)));
  lips.userData.pit = j;
  const landing = v3();
  lips.userData.landing = landing;
  const liquid = gastricFilm(false);
  const trail = scene.add("juice", new T.Mesh(strand.g, liquid));
  trail.renderOrder = 2;
  trail.userData.trail = j;
  const wash = gastricFilm(true);
  const contact = scene.add("juice", new T.Mesh(pool.g, wash));
  contact.renderOrder = 3;
  contact.userData.contact = j;
  const p = v3(),
    tmp = v3(),
    theta = (a: number) => (side > 0 ? a : pi - a);
  for (const piece of [lips, trail, contact]) piece.userData.pitNumber = j + 1;
  const bend = side * (2.5 + 2 * noise(196 + j));
  const pathZ = (u: number) => z0 - bend * u + 0.49 * u * sin(8 * u + 3 * j);
  const lip = new Float32Array(rim.points.count * 4);
  // A low scalloped rim closes onto the darker pit at its center.
  for (let i = 0, k = 0; i <= rim.rows; i++)
    for (let c = 0; c <= rim.columns; c++, k++) {
      const a = (TAU * c) / rim.columns;
      const q = i / rim.rows;
      const r = 0.85 * scale * q * (1 + 0.091 * sin(3 * a + z0) + 0.057 * cos(6 * a - j));
      const z = z0 + 1.72 * r * cos(a);
      const angle = theta(a0 + ((2.36 * sin(a) + 0.31 * cos(a)) * r) / (24 + 0.295 * z));
      const ridge =
        0.15 +
        0.063 * cos(19 * a + 1.75 * q) * bump((q - 0.48) / 0.22) +
        0.54 * scale * bump((q - 0.5) / 0.225) +
        0.059 * sin(7 * a + 0.7 * q) * bump((q - 0.52) / 0.31);
      const h = 1 - relief(z, angle);
      lip.set(
        [z, h * cos(angle), h * sin(angle), ridge * (1 - smooth(0.83, 1, q)) - 0.115 * smooth(0.87, 1, q)],
        k * 4,
      );
      const d =
        (0.1 + smooth(0.15, 0.54, q) * 0.84) *
        (0.78 + 0.095 * cos(9 * a + 2.8 * q) + 0.18 * bump((q - 0.58) / 0.21));
      const seam = (0.5 - 0.5 * cos(19 * a + 1.75 * q)) ** 4 * bump((q - 0.47) / 0.27);
      rim.color.setXYZ(
        k,
        d * (1.08 - 0.24 * seam),
        d * (0.52 + 0.41 * q - 0.33 * seam),
        d * (0.45 + 0.4 * q - 0.22 * seam),
      );
    }
  // Use the moving liquid surface even when the stomach is nearly
  // empty. The last point on the wall is the first point on the pool.
  function join(s: Ring, load: Load, m: Motion) {
    let low = -1.52,
      high: number = a0,
      u = 0;
    for (let k = 0; k < 11; k++) {
      const a = (low + high) / 2;
      wall(s, theta(a), p, 0.24);
      const half = poolHeight(s, 0.89, load, m).half;
      u = max(-1, min(1, (p.x - s.x) / max(0.01, half)));
      const q = poolHeight(s, u, load, m);
      u = max(-1, min(1, (p.x - s.x) / max(0.01, q.half)));
      if (p.y > q.y) high = a;
      else low = a;
    }
    return { a: (low + high) / 2, u };
  }
  return (load: Load, m: Motion) => {
    const t = releaseAt(j + 1, m.phase);
    for (let k = 0; k < rim.points.count; k++) {
      const s = section(lip[4 * k], m),
        h = 1 - lip[4 * k + 3] / s.r;
      rim.points.setXYZ(k, s.x + s.r * h * lip[4 * k + 1], s.y + s.ry * h * lip[4 * k + 2], s.z);
    }
    rim.finish();
    const z1 = pathZ(1),
      end = section(z1, m);
    const edge = load.amountVisible ? join(end, load, m) : { a: -0.7, u: 1 };
    // Keep a landmark at the foot of each rivulet even between pulses.
    if (load.amountVisible) surface(end, edge.u, load, m, landing);
    else wall(end, theta(edge.a), landing, 0.24);
    // Successive bulges stretch out into a thin, still-wet film.
    const front = smooth(0.045, 0.615, t);
    // The leading bead moves. Its thinning wake still wets the lip.
    const pulse = 0.5 + 0.5 * cos(11.4 * t + 1.6 * j);
    const joinPool = load.amountVisible ? smooth(0.56, 0.72, t) : 0;
    const alive = smooth(0.0, 0.061, t) * (1 - smooth(0.72, 0.87, t));
    trail.visible = alive > 0.012;
    if (trail.visible) {
      for (let i = 0, k = 0; i <= strand.rows; i++) {
        const v = i / strand.rows,
          u = front * v;
        const z = pathZ(u),
          a = a0 + (edge.a - a0) * u;
        const head =
            (1 - 0.77 * joinPool) * bump((v - 0.902) / 0.102) +
            0.43 * bump((v - 0.41 - 0.19 * sin(8 * t + j)) / 0.11),
          w =
            (0.66 +
              1.05 * head +
              0.21 * cos(17 * u + 2 * j) +
              0.16 * sin(9 * u + 3 * t + j) +
              (0.23 + 0.35 * pulse) * bump((u - 0.14) / 0.147) +
              0.44 * joinPool * bump((v - 0.97) / 0.085)) *
            scale *
            alive *
            Math.pow(max(0, 4 * v * (1 - v)), 0.27);
        for (let c = 0; c <= strand.columns; c++, k++) {
          const across = (c / strand.columns) * 2 - 1;
          const h = sqrt(max(0, 1 - across * across));
          const depth = 0.158 + 0.62 * scale * bump((u - 0.042) / 0.058) + (0.158 + head * 0.39) * w * h;
          const row = section(z + across * w, m);
          wall(row, theta(a), p, depth);
          if (i === 0) p.fromBufferAttribute(rim.points, 0);
          if (load.amountVisible && u > 0.92) {
            const amount = smooth(0.92, 1, u);
            const q = poolHeight(row, edge.u, load, m);
            p.lerp(tmp.set(row.x + edge.u * q.half, q.y + 0.19 + h * w * 0.19, row.z), amount);
          }
          strand.points.setXYZ(k, p.x, p.y, p.z);
          const f = 0.23 + 0.45 * h + 0.56 * head;
          strand.color.setXYZ(k, f, f, 0.93 * f);
        }
      }
      strand.finish();
    }
    const spreading = smooth(0.615, 0.686, t) * (1 - smooth(0.803, 1, t));
    contact.visible = load.amountVisible && spreading > 0.003;
    if (contact.visible) {
      wash.opacity = 0.93 * spreading * liquid.opacity;
      for (let i = 0, k = 0; i <= pool.rows; i++) {
        const along = i / pool.rows;
        const w = along * (t - 0.615) * 2.82;
        for (let c = 0; c <= pool.columns; c++, k++) {
          const cross = (2 * c) / pool.columns - 1;
          const drift = sin(7 * along + 1.5 * j + cross);
          const x = edge.u * (1 - 0.72 * w + 0.046 * drift * along + 0.041 * cross * along);
          const z =
            z1 - 8.7 * w + cross * (0.81 + 8.4 * w) * scale + 1.63 * w * drift + 1.9 * cross * cross * along;
          const s = section(z, m);
          surface(s, x, load, m, p);
          const v = (1 - cross * cross) * (1 - along);
          pool.points.setXYZ(
            k,
            p.x,
            p.y +
              0.19 +
              (0.31 + 0.17 * cos(4 * cross * cross + along * 19 - 37 * t)) * v * smooth(0, 0.15, along),
            p.z,
          );
          const f = (0.8 + 0.98 * v) * (0.8 + 0.26 * cos(8.3 * cross + j + 9 * w));
          pool.color.setXYZ(k, f, f, f);
        }
      }
      pool.finish();
    }
  };
}

export function gastricVista(): InteriorScene {
  const scene = diorama();
  const { group, add, dispose } = scene;
  // The lumen has its own soft, near-axis light, in the style of a scope.
  for (const l of group.children) if (l instanceof T.Light) l.intensity *= 0.34;
  const scope = new T.PointLight(0xffe9d8, 1250, 162, 1.85);
  scope.position.set(-9, 8, 56);
  const glow = new T.PointLight(0xffecd8, 230, 66, 1.88);
  glow.position.set(2, 7, 15);
  const far = new T.PointLight(0xffccba, 180, 47, 1.93);
  far.position.set(-11, 2, -12);
  group.add(scope, glow, far);
  const tmp = v3(),
    obj = new T.Object3D(),
    cols = 204;
  // Cache circumferential detail once. Only the silhouette at each
  // distance changes during a contraction.
  const band = new T.Vector3();
  const layers = panels.map(([part, start, stop, rows, color]) => {
    const grid = sheet(rows, cols);
    const geom = grid.g;
    const skin = add(part, new T.Mesh(geom, gastricLining(color, false, band)));
    const offsets = new Float32Array((rows + 1) * (cols + 1) * 2);
    let n = 0;
    for (let i = 0; i <= rows; i++) {
      const z = start + ((stop - start) * i) / rows;
      for (let j = 0; j <= cols; j++) {
        const a = (j * TAU) / cols;
        const r = 1 - relief(z, a);
        const layer = 0.63 + 0.42 * bump((z - 19) / 45) + 0.2 * smooth(43, 97, z);
        const d = (0.54 + 1.79 * (1 - r) + 0.17 * sin(9 * a + 0.08 * z) ** 2) * layer;
        grid.color.setXYZ(
          n,
          d,
          d * (0.84 + 0.12 * cos(11 * a + 0.37 * z)),
          d * (0.68 + 0.19 * cos(4 * a + 0.72 * z)),
        );
        offsets[2 * n] = r * cos(a);
        offsets[2 * n + 1] = r * sin(a);
        n++;
      }
    }
    return { grid, offsets, start, stop, skin };
  });
  // The far surface sits beyond the distal opening, so the viewer never
  // sees the background through the pylorus.
  const end = add("duodenum", new T.Mesh(new T.SphereGeometry(24, 32, 18), tissue(0x80251c, "fluid", 0.6)));
  end.position.set(-24, 0, -66);
  const pool = sheet(158, 95);
  const { coat: sauce, move, wake, spots } = mixingPool(true),
    water = tissue(0x62b6c4, "fluid", 0.15, 0.54, 0.035);
  const immersed = { value: 0 };
  const finish = sauce.onBeforeCompile;
  sauce.customProgramCacheKey = () => "antral-surface";
  sauce.onBeforeCompile = function (sh, r) {
    finish.call(this, sh, r);
    sh.uniforms.underMeal = immersed;
    sh.fragmentShader =
      "uniform float underMeal;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    if(underMeal>0.){
      float lens=1.-smoothstep(0.,10.,length(vViewPosition));
      outgoingLight=outgoingLight/(1.+outgoingLight*vec3(.71,1.23,2.46));
      outgoingLight=mix(outgoingLight,vec3(.32,.136,.044)*(.77+.5*froth),.48*lens);
    }
    #include <opaque_fragment>
   `,
      );
  };
  water.transparent = true;
  water.opacity = 0.78;
  water.depthWrite = false;
  const food = add("meal", new T.Mesh(pool.g, sauce)),
    drink = add("meal", new T.Mesh(pool.g, water));
  // In a selection the lining and the fluid are both transparent.
  // Keep the far wall behind the surface, then draw secretion on it.
  food.renderOrder = 1;
  function shape(load: Load, m: Motion) {
    for (const { grid, offsets, start, stop } of layers) {
      let n = 0;
      for (let i = 0; i <= grid.rows; i++) {
        const z = start + ((stop - start) * i) / grid.rows,
          s = section(z, m);
        for (let j = 0; j <= cols; j++, n++)
          grid.points.setXYZ(n, s.x + s.r * offsets[n * 2], s.y + s.ry * offsets[n * 2 + 1], z);
      }
      grid.finish();
    }
    food.visible = load.amountVisible && !load.water;
    drink.visible = load.amountVisible && load.water;
    if (!load.amountVisible) return;
    let n = 0;
    for (let i = 0; i <= pool.rows; i++) {
      const z = (load.out > 0.001 ? -38 : 16) + ((load.out > 0.001 ? 154 : 100) * i) / pool.rows;
      const s = section(z, m);
      for (let j = 0; j <= pool.columns; j++) {
        const u = 2.18 * (j / pool.columns - 0.5);
        surface(s, u, load, m, tmp);
        const shade =
          (0.54 + 0.45 * (1 - u * u)) * (0.82 + 0.22 * sin(5.1 * u + 0.18 * z - TAU * m.phase) ** 2);
        pool.points.setXYZ(n, tmp.x, tmp.y, tmp.z);
        pool.color.setXYZ(n++, shade, shade, shade);
      }
    }
    pool.finish();
  }

  const seed = new T.SphereGeometry(1, 26, 17);
  const points = seed.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    tmp.fromBufferAttribute(points, i);
    const { x, y, z } = tmp;
    tmp.multiplyScalar(
      1 +
        0.15 * sin(5 * x - 4 * z) * cos(6 * y + 4 * z) +
        0.079 * cos(8 * z + 4 * y) +
        0.11 * sin(7 * y + 3 * z + 4 * x),
    );
    points.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  seed.computeVertexNormals();
  const chunks = add("meal", new T.InstancedMesh(seed, tissue(0xffedd7, "morsel", 0.42, 5, 0.07), 224));
  const palette = [0xffd486, 0xd38b3b, 0xe8b96b, 0xe3c698, 0xbc6831, 0x9c471d, 0xf59470, 0xd88777].map(
    (c) => new T.Color(c),
  );
  const sphere = new T.SphereGeometry(1, 14, 9);
  const foam = add("meal", new T.InstancedMesh(sphere, tissue(0xffdc98, "fluid", 0.17, 3), 282));
  const liquid = add("meal", new T.InstancedMesh(sphere, tissue(0xacedef, "fluid", 0.14), 280));
  const oil = add("meal", new T.InstancedMesh(sphere, tissue(0xffb22c, "fluid", 0.16), 112));
  const glands = pitSites.map((_, i) => streak(scene, i));
  function churn(load: Load, m: Motion) {
    const { water: clear, amountVisible: visible, fill, particles, mix, protein, fat, amount } = load;
    let n = 0,
      film = 0,
      froth = 0;
    const air = clear ? liquid : foam;
    if (visible) {
      const floating = min(176, Math.round(particles * 1.66));
      const small = min(266, Math.round((clear ? 94 : 251) * sqrt(fill)));
      for (let i = 0; i < floating + small; i++) {
        const solid = i < floating;
        const sizeSeed = noise(i + 275);
        // Pull material toward a narrowing outlet. The larger pieces return
        // instead of passing through. Small fragments cross during opening.
        const z0 = 18 + 55 * noise(i * 3 + 33);
        const angle = TAU * (m.phase + 0.0091 * z0 - 0.15) + 0.56 * sin(i * 53);
        const z = z0 + (clear ? 6 : 11) * sin(angle) + 2.4 * cos(2 * angle + i);
        const s = section(z, m);
        const u = (noise(i + 442) - 0.5) * 1.57 + 0.098 * sin(angle + i * 0.71);
        surface(s, u, load, m, tmp);
        const size = solid
          ? (0.26 + 1.44 * sizeSeed ** 2) * (1.22 - 0.63 * mix)
          : 0.09 + 0.76 * sizeSeed ** 3;
        const w = size * (0.5 + 0.61 * fill) * min(1, 0.23 + 0.026 * z);
        obj.position.copy(tmp);
        obj.position.y += w * (0.065 + 0.18 * sin(angle + i)) + 0.5 * s.wave;
        obj.rotation.set(0.18 + sin(i + angle) * 0.56, i + angle, cos(angle + 4 * i) * 0.36);
        const oily = !solid && fat > 0 && noise(i + 159) < fat / amount;
        obj.scale.set(w * (oily ? 2.15 : 1.16), w * (solid ? 0.72 : 0.75), w * (oily ? 1.57 : 0.98));
        obj.updateMatrix();
        if (solid) {
          const p = protein > 0 && noise(i + 216) < protein / amount;
          chunks.setColorAt(n, palette[p ? 6 + (i % 2) : i % 6]);
          chunks.setMatrixAt(n++, obj.matrix);
        } else if (oily && film < 112) oil.setMatrixAt(film++, obj.matrix);
        else air.setMatrixAt(froth++, obj.matrix);
      }
      if (!clear && load.out > 0)
        for (let j = 0; j < 36; j++) {
          const u = (m.phase + 0.5 - 0.67 + 0.12 * (noise(8 + j) - 0.5) + 1) % 1;
          const z = pulseSpan * (0.5 - u);
          const s = section(z, m);
          const v = 0.79 * (noise(62 + j) - 0.5);
          surface(s, v, load, m, obj.position);
          const size =
            (0.16 + 0.53 * noise(j + 5)) * sat(load.out * 8) * smooth(0.94, 0.69, u) * smooth(0.02, 0.19, u);
          obj.scale.set(size * 0.85, size * 0.64, size * 1.6);
          obj.rotation.set(0, j, u);
          obj.updateMatrix();
          chunks.setColorAt(n, palette[j % 6]);
          chunks.setMatrixAt(n++, obj.matrix);
        }
    }
    if (chunks.instanceColor) chunks.instanceColor.needsUpdate = true;
    instancedEnd(chunks, n);
    instancedEnd(oil, film);
    instancedEnd(foam, clear ? 0 : froth);
    instancedEnd(liquid, clear ? froth : 0);
  }
  let current: Load, wave: Motion;
  const follow = v3();
  let tracked = 0,
    lastPit = 0;
  const bites = boluses(
    scene,
    true,
    (b, _i, out) => {
      const s = section(b.z, wave);
      surface(s, b.u, current, wave, out);
      out.y += b.scale * (0.13 + 0.09 * sin(b.spin));
      return Math.min(1, (s.r * (1 - Math.abs(b.u)) * 0.74) / b.scale);
    },
    {
      wake,
      spots,
      height: (p) => {
        const s = section(p.z, wave);
        const half = poolHeight(s, 0, current, wave).half;
        const u = T.MathUtils.clamp((p.x - s.x) / Math.max(0.1, half), -1, 1);
        return poolHeight(s, u, current, wave).y;
      },
    },
  );
  const below = underMeal(scene, scope);
  let lastDive = -1;
  let time = 0,
    previous: Frame | undefined,
    clock = -1;
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    _opening: number,
    elapsed?: number,
    _late?: boolean,
    study?: import("./depth").Study,
  ) {
    const dive = study?.submerged ? _opening : -1;
    const flowing = dive >= 0 && followingAllowed(entryAt(f, elapsed ?? time + dt));
    if (dive >= 0 && target === "flake" && !flowing) target = "";
    const pit = pitNumber(target),
      juice = pit > 0 || target === "juice";
    const picked = bites.focus(pit ? "juice" : target) || pit !== lastPit;
    lastPit = pit;
    if (picked || lastDive < 0 !== dive < 0) {
      const focus = dive < 0 ? layers.find((l) => l.skin.name === target) : undefined;
      if (focus) band.set(focus.start, focus.stop, 1);
      else band.set(0, 0, 0);
      if (dive < 0 && (focus || target === "meal")) {
        for (const { skin } of layers) {
          if (skin.name === target) continue;
          // Leave enough of the moving outlet and its contents to judge
          // the opening. Keep the far wall visible through a selected exit.
          skin.material.opacity =
            target === "duodenum" && skin.name === "gate" ? 0.39 : target === "meal" ? 0.55 : 0.71;
          skin.material.depthWrite = target !== "duodenum";
        }
        if (target !== "meal") {
          food.material.opacity = 0.64;
          drink.material.opacity = 0.53;
          food.material.depthWrite = true;
          chunks.material.opacity = 0.43;
          foam.material.opacity = 0.32;
          oil.material.opacity = 0.42;
        }
      }
    }
    if (picked && !juice)
      for (const part of group.children) {
        if (part instanceof T.Mesh && part.userData.pitNumber) part.material.emissive.setHex(0);
      }
    if (picked && juice) {
      for (const { skin } of layers)
        if (skin.name === "gate" || skin.name === "duodenum") {
          skin.material.opacity = 0.6;
          skin.material.depthWrite = true;
        }
      // Keep the surfaces that carry the secretion readable, including
      // both sides of the meniscus, while the nearby pieces fade.
      for (const part of group.children) {
        if (!(part instanceof T.Mesh) || part instanceof T.InstancedMesh) continue;
        if (part.name === "lining" || part.name === "wall") {
          // An opening sits *on* a folded surface. Keep this backdrop
          // solid when the neighbouring glands and contents recede.
          part.material.opacity = pit ? 1 : 0.57;
          part.material.transparent = !pit;
          part.material.depthWrite = !!pit;
          part.material.needsUpdate = true;
        }
        if (part === food || part === drink) {
          part.material.opacity = pit ? (part === food ? 0.82 : 0.7) : 0.53;
          part.material.depthWrite = !!pit;
        }
        if (part.userData.pitNumber) {
          const dim = !!pit && part.userData.pitNumber !== pit;
          const mouth = part.userData.pit !== undefined;
          part.material.transparent = dim || !mouth;
          part.material.depthWrite = !dim && mouth;
          part.material.opacity = dim ? 0.135 : 1;
          part.material.emissive.setHex(!dim && pit ? (mouth ? 0x491e06 : 0x573512) : 0);
          part.material.needsUpdate = true;
        }
      }
    }
    if (picked && dive >= 0 && ["flake", "suspension", "returning"].includes(target)) {
      for (const o of group.children) {
        if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh) continue;
        if (o.name === "wall" || o.name === "lining" || o.name === "gate") o.material.opacity = 0.42;
        if (o === food) o.material.opacity = 0.31;
      }
    }
    time = elapsed ?? time + dt;
    if (
      !picked &&
      lastDive === dive &&
      f === previous &&
      clock === time &&
      tracked === (study?.followBite ?? 0)
    )
      return;
    tracked = study?.followBite ?? 0;
    immersed.value = dive >= 0 ? 1 : 0;
    lastDive = dive;
    previous = f;
    clock = time;
    const load = gastricState(f),
      m = gastricMotion(load, time);
    move(load, m.phase);
    shape(load, m);
    current = load;
    wave = m;
    bites(load, m.phase);
    if (tracked) {
      const b = biteAnchor(tracked, load, m.phase);
      surface(section(b.z, wave), b.u, load, wave, follow);
      follow.y += b.scale * (0.13 + 0.09 * sin(b.spin));
    }
    churn(load, m);
    for (const secrete of glands) secrete(load, m);
    below(dive >= 0, dive, load, m.phase, flowing, (z, u, d, out) => {
      const row = section(z, m);
      const { y, half } = poolHeight(row, u, load, m);
      const x = u * half;
      const floor = row.y - row.ry * Math.sqrt(Math.max(0, 1 - (x / row.r) ** 2)) * 0.913;
      const depth = Math.max(0, y - floor);
      out.set(row.x + x, y - d * depth, z);
      return depth;
    });
  }
  return { group, update, follow, dispose, pick: bites.pick };
}
