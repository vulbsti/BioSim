import { gastricLining, liningCoordinates } from "./gastricLining";
import { followingAllowed } from "./outletPortion";
import { entryAt } from "./inlet";
import { underMeal } from "./underMeal";
import * as T from "three";
import { pitSites, pitNumber, releaseAt } from "./gastricPits";
import { mealPulp } from "./mealPulp";
import { biteId } from "./receiving";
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
  const pinch = bump(z / 6.1);
  const lip = bump((z - 3) / 10.6);
  const radius = 14 + 39 * body + 7 * smooth(0, 36, z) + 2.65 * distal;
  const lead = z - (14 - m.wave) * 10.9;
  const wave =
    bump(lead / (10.1 + 3.5 * smooth(-8, 8, lead))) *
    smooth(3, 17, z) *
    smooth(102, 61, z) *
    smooth(0, 0.075, m.phase) *
    smooth(1, 0.92, m.phase);
  const r = radius * (1 - m.strength * 1.81 * wave) * (1 - (0.94 - 0.58 * m.gate) * pinch);
  return {
    x: -4 * sin(z * 0.047) + 5 * body - 25 * distal + lip * (2.56 - 0.49 * m.gate) - 0.91 * wave,
    y: 2.8 - 11 * body + 1.9 * sin(0.086 * z) - distal * 3 - 1.68 * lip + 0.76 * wave,
    r,
    ry: r * (0.94 + 0.08 * cos(0.1 * z) - (0.45 - 0.16 * m.gate) * lip),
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
  // The longitudinal folds in the body flatten into a smoother antrum.
  // Leave two unequal lips around the pyloric canal. The broad moving
  // contraction is independent of the small opening at the far end.
  const radial = smooth(22, 83, z);
  const lip = 1 - smooth(0, 18, Math.abs(z - 2.4));
  const fan = 0.5 + 0.5 * cos(2 * a + 0.23 * z + 0.43 * sin(3 * a + 0.15 * z));
  return (
    (0.166 * f + 0.057 * ribs + 0.026 * branch) * radial +
    lip * (0.054 + 0.13 * fan ** 2 + 0.043 * cos(4 * a - 0.141 * z) + 0.069 * sin(a + 0.144 * z)) +
    0.103 * smooth(-4, -11, z) * (0.5 + 0.5 * sin(z * 1.1 + sin(4 * a + 0.4 * z))) ** 3 +
    0.018 * sin(3 * a + 0.31 * z) * sin(a * 2 + z * 0.051) +
    0.034 * cos(z * 0.126 + 3 * a + 0.39 * sin(6 * a)) +
    0.0058 * sin(13 * a + 0.47 * z + 1.2 * cos(2 * a - 0.14 * z))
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
const liningEnd = 172;
const panels = [
  ["duodenum", -55, -7, 50, 0xe18859],
  ["gate", -7, 12, 42, 0xe48271],
  ["wall", 12, 43, 52, 0xe48069],
  ["lining", 43, liningEnd, 150, 0xdf7566],
] as const;

// A wet edge appears only where the surface reaches a fold. Sample the
// same lining rendered by the scope, including a crest in shallow liquid.
function wetContact(mat: T.MeshStandardMaterial, clear: boolean) {
  const prepare = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => (clear ? "antral-water" : "antral-surface");
  mat.onBeforeCompile = function (sh, r) {
    prepare.call(mat, sh, r);
    sh.vertexShader =
      "attribute float shore; varying float toBank;\n" +
      sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n toBank=shore;");
    sh.fragmentShader =
      "varying float toBank;\n" +
      sh.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      float rimWet=1.-smoothstep(.0,1.56,abs(toBank));
      float lipWet=1.-smoothstep(.0,.57,abs(toBank-.22));
      float splash=smoothstep(.63,.81,.58*medium+.42*speck+.17*pores);
      vec3 glossWet=${clear ? "vec3(.41,.81,.91)" : "vec3(.94,.68,.36)"};
      diffuseColor.rgb=mix(diffuseColor.rgb,glossWet*(.164+.418*medium),.69*rimWet);
      diffuseColor.rgb+=vec3(.77,.64,.46)*splash*rimWet+.072*glossWet*lipWet;
      bumpHeight+=.72*rimWet+.31*lipWet+.18*splash*rimWet;
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.105,.8*rimWet);
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 wetEye=normalize(vViewPosition);
      // The reflection of the warm wall sweeps over the ripples.
      vec3 shine=reflect(-wetEye,normal);
      float halo=pow(max(0.,dot(shine,normalize(vec3(.51,.68,-.48)))),17.);
      float white=pow(max(0.,dot(shine,normalize(vec3(-.43,.28,-.81)))),69.);
      float litBank=smoothstep(.56,.95,abs(shine.x)+.08*medium);
      outgoingLight+=vec3(.51,.145,.073) * litBank * ${clear ? ".46" : ".26"} +
        vec3(.96,.69,.55) * (halo * .176 + white * (.36+.67*medium));
      float slant=pow(1.-clamp(dot(normal,wetEye),0.,1.),3.);
      float sparkle=pow(max(0.,dot(reflect(-wetEye,normal),normalize(vec3(-.32,.81,-.55)))),43.);
      outgoingLight+=vec3(.91,.81,.69)*((.13+.36*speck)*lipWet*(.088+.46*slant)+sparkle*(.42+.51*rimWet)+.066*slant);
      #include <opaque_fragment>
    `,
        );
  };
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
      float front=exp(-73.*(curl-.89)*(curl-.89));
       float cover=rim*(1.-smoothstep(.28,1.,u));
      diffuseColor.a*=cover*(.23+.42*ripple+.14*medium+.48*front);
      outgoingLight+=vec3(1.,.85,.58)*(.27+.83*ripple+.52*glare+.21*sheen+.6*front);
      `
        : `
      float core=1.-smoothstep(.18,.74,abs(x+veinlet));
      float lens=smoothstep(.68,.88,u)*(1.-smoothstep(.94,1.,u));
      float glint=pow(max(0.,dot(normal,normalize(vec3(.17,.63,.77)))),46.);
      float bulge=smoothstep(.2,.72,wobble+.17*medium);
      float wet=glare+.66*sheen+.49*bulge*lip;
      diffuseColor.a*=rim*(.092+.19*core+.146*bulge+.47*wet+.34*lens);
      outgoingLight=outgoingLight*.41+vec3(1.,.94,.77)*(silver+1.8*glint+.59*wet+.93*lens*bulge);
      `
    }
    #include <opaque_fragment>
  `,
    );
  };
  return material;
}

function streak(scene: ReturnType<typeof diorama>, j: number, tracks: T.Vector4[]) {
  const ends = tracks[2 * j],
    turn = tracks[2 * j + 1];
  const [z0, a0, scale, side = 1] = pitSites[j];
  const rim = sheet(24, 52),
    strand = sheet(43, 10),
    pool = sheet(24, 12);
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
    ends.set(0, 0, 0, 0);
    turn.set(0, 0, 0, 0);
    contact.visible = load.amountVisible && spreading > 0.003;
    if (contact.visible) {
      wash.opacity = spreading * liquid.opacity;
      for (let i = 0, k = 0; i <= pool.rows; i++) {
        const along = i / pool.rows;
        const w = along * (t - 0.615) * 2.82;
        for (let c = 0; c <= pool.columns; c++, k++) {
          const cross = (2 * c) / pool.columns - 1;
          const drift = sin(7 * along + 1.5 * j + cross);
          const x = edge.u * (1 - w * (0.72 - 0.046 * drift - 0.041 * cross));
          const z =
            z1 - 8.7 * w + cross * (0.81 + 8.4 * w) * scale + 1.63 * w * drift + 1.9 * cross * cross * w;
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
      // Feed the same curved contact into the food shader as the
      // cutaway does. Use the moving sheet in this view, since the
      // two views straighten the stomach differently.
      if (!load.water) {
        const a = pool.columns / 2,
          b = pool.rows * (pool.columns + 1) + a,
          mid = (a + b) / 2;
        const p = pool.points;
        ends.set(p.getX(a), p.getZ(a), p.getX(b), p.getZ(b));
        turn.set(p.getX(mid), p.getZ(mid), t - 0.615, spreading * liquid.opacity);
      }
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
  const homeLight = scope.position.clone(),
    homePower = scope.intensity;
  const keyOffset = v3(-9, 15, 8);
  const glow = new T.PointLight(0xffded1, 151, 66, 1.88);
  glow.position.set(2, 7, 15);
  const far = new T.PointLight(0xffccba, 33, 47, 1.93);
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
    const rest = liningCoordinates(grid);
    const offsets = new Float32Array((rows + 1) * (cols + 1) * 2);
    const radii = new Float32Array(grid.points.count);
    let n = 0;
    for (let i = 0; i <= rows; i++) {
      const z = start + ((stop - start) * i) / rows;
      for (let j = 0; j <= cols; j++) {
        const a = (j * TAU) / cols;
        const r = 1 - relief(z, a);
        const radius = (14 + 39 * smooth(0, 98, z) + 7 * smooth(0, 36, z)) * r;
        rest.setXYZ(n, radius * cos(a), radius * sin(a), z);
        const layer = 0.63 + 0.42 * bump((z - 19) / 45) + 0.2 * smooth(43, 97, z);
        const d =
          (0.626 + 1.22 * (1 - r) + 0.089 * sin(7 * a + 0.125 * z) ** 2) *
          layer *
          (0.64 + 0.36 * smooth(-2, 8, z));
        grid.color.setXYZ(
          n,
          d,
          d * (0.84 + 0.12 * cos(11 * a + 0.37 * z)),
          d * (0.68 + 0.19 * cos(4 * a + 0.72 * z)),
        );
        radii[n] = r;
        offsets[2 * n] = r * cos(a);
        offsets[2 * n + 1] = r * sin(a);
        n++;
      }
    }
    return { grid, offsets, radii, start, stop, skin };
  });
  // The far surface sits beyond the distal opening, so the viewer never
  // sees the background through the pylorus.
  const end = add("duodenum", new T.Mesh(new T.SphereGeometry(24, 32, 18), tissue(0x80251c, "fluid", 0.6)));
  end.position.set(-24, 0, -66);
  // The most proximal bites and the eye following them can pass the
  // old end of the surface. Carry the liquid all the way to the last
  // fold, keeping roughly one axial sample per unit at the outlet.
  const beyondGate = -38;
  const pool = sheet(liningEnd - beyondGate, 95);
  const wetEdge = (group.userData.wetEdge = { lining: v3(), juice: v3() });
  const tracks = pitSites.flatMap(() => [new T.Vector4(), new T.Vector4()]);
  const { coat: sauce, move, wake, spots, outlet } = mixingPool(true, tracks),
    water = tissue(0x65b9c7, "fluid", 0.132, 0.54, 0.062);
  const immersed = { value: 0 };
  const pickedEdge = { value: new T.Vector4(0, 0, 0, 0) };
  const finish = sauce.onBeforeCompile;
  sauce.onBeforeCompile = function (sh, r) {
    finish.call(this, sh, r);
    sh.uniforms.underMeal = immersed;
    sh.uniforms.pickedEdge = pickedEdge;
    sh.fragmentShader =
      "uniform float underMeal; uniform vec4 pickedEdge;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    // The moving meniscus can cover a whole fragment. Thin this view
// through the liquid only over the selected piece and its wet edge.
if(pickedEdge.w>0.){
  float reach=length(posLocal.xz-pickedEdge.xz)/max(.38,pickedEdge.w);
  diffuseColor.a*=mix(.11,1.,smoothstep(1.25,2.85,reach));
}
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
  water.opacity = 0.64;
  water.depthWrite = false;
  const food = add("meal", new T.Mesh(pool.g, sauce)),
    drink = add("meal", new T.Mesh(pool.g, water));
  // In a selection the lining and the fluid are both transparent.
  // Keep the far wall behind the surface, then draw secretion on it.
  food.renderOrder = 1;
  const shore = new T.BufferAttribute(new Float32Array(pool.points.count), 1).setUsage(T.DynamicDrawUsage);
  pool.g.setAttribute("shore", shore);
  wetContact(sauce, false);
  wetContact(water, true);
  // Use material coordinates of each panel. The folded cross-section
  // scales in X and Y as the wave passes, keeping its angular positions.
  const bankAt = (s: Ring) => {
    const layer = layers.find(({ stop }) => stop >= s.z)!;
    const { start, stop, grid, radii } = layer;
    const row = (grid.rows * (s.z - start)) / (stop - start);
    const i = min(grid.rows - 1, Math.floor(row)),
      t = row - i;
    const side = cols + 1;
    return (x: number, y: number) => {
      const r2 = x * x + y * y;
      if (s.ry > 8 && r2 < 0.24) return s.ry * 0.39;
      const angle = Math.atan2(y, x) / TAU;
      const j = (angle < 0 ? 1 + angle : angle) * cols;
      const k = min(cols - 1, Math.floor(j)),
        fraction = j - k,
        index = i * side + k;
      const a = radii[index] + fraction * (radii[index + 1] - radii[index]);
      const b = radii[index + side] + fraction * (radii[index + side + 1] - radii[index + side]);
      return (a + t * (b - a) - sqrt(r2)) * s.ry;
    };
  };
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
    const start = load.out > 0.001 ? beyondGate : 16;
    for (let i = 0; i <= pool.rows; i++) {
      const z = start + ((liningEnd - start) * i) / pool.rows;
      const s = section(z, m);
      const bank = bankAt(s);
      for (let j = 0; j <= pool.columns; j++) {
        const u = 2.18 * (j / pool.columns - 0.5);
        surface(s, u, load, m, tmp);
        const edge = bank((tmp.x - s.x) / s.r, (tmp.y - s.y) / s.ry);
        shore.setX(n, edge);
        tmp.y += min(0.35, 0.017 * s.ry) * (1 - smooth(0.06, 1.42, Math.abs(edge)));
        const shade =
          (0.54 + 0.45 * (1 - u * u)) * (0.82 + 0.22 * sin(5.1 * u + 0.18 * z - TAU * m.phase) ** 2);
        pool.points.setXYZ(n, tmp.x, tmp.y, tmp.z);
        pool.color.setXYZ(n++, shade, shade, shade);
      }
    }
    shore.needsUpdate = true;
    pool.finish();
    const crossSection = section(73, m);
    surface(crossSection, 0.937, load, m, wetEdge.lining);
    surface(crossSection, 0.48, load, m, wetEdge.juice);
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
  const chunks = add("meal", new T.InstancedMesh(seed, tissue(0xffedd7, "morsel", 0.42, 5, 0.07), 276));
  const palette = [0xffd486, 0xd38b3b, 0xe8b96b, 0xe3c698, 0xbc6831, 0x9c471d, 0xf59470, 0xd88777].map(
    (c) => new T.Color(c),
  );
  const sphere = new T.SphereGeometry(1, 14, 9);
  const foam = add("meal", new T.InstancedMesh(sphere, tissue(0xffdc98, "fluid", 0.17, 3), 282));
  const liquid = add("meal", new T.InstancedMesh(sphere, tissue(0xacedef, "fluid", 0.14), 280));
  const oil = add("meal", new T.InstancedMesh(sphere, tissue(0xffb22c, "fluid", 0.16), 112));
  const glands = pitSites.map((_, i) => streak(scene, i, tracks));
  // Project a piece on the surface into each approaching wash. The
  // curved front can carry it towards the centre or part it to
  // either side. Follow the same path when another pit is selected.
  function carry(load: Load, m: Motion, s: Ring, u: number) {
    surface(s, u, load, m, tmp);
    let dx = 0,
      dz = 0;
    for (let j = 0; j < tracks.length; j += 2) {
      const ends = tracks[j],
        turn = tracks[j + 1];
      if (turn.z <= 0) continue;
      const vx = ends.z - ends.x,
        vz = ends.w - ends.y;
      const length = sqrt(vx * vx + vz * vz);
      if (length < 0.01) continue;
      const x = tmp.x - ends.x,
        z = tmp.z - ends.y;
      const span = (vx * x + vz * z) / length;
      if (span < -1 || span > length + 3) continue;
      const t = sat(span / length),
        k = 4 * t * (1 - t);
      const bendX = turn.x - 0.5 * (ends.x + ends.z);
      const bendZ = turn.y - 0.5 * (ends.y + ends.w);
      const side = ((z - k * bendZ) * vx - (x - k * bendX) * vz) / length;
      const across = side / (1 + min(5.4, length * 0.24) * (0.35 + 0.65 * t));
      const weight =
        bump(across / 1.27) *
        smooth(-1, 2, span) *
        smooth(-3, 4, length - span) *
        smooth(0, 0.071, turn.z) *
        (1 - smooth(0.188, 0.385, turn.z));
      dx += (weight * (5.6 * vx - 3.7 * across * vz)) / length;
      dz += (weight * (5.6 * vz + 3.7 * across * vx)) / length;
    }
    if (dx || dz) {
      const at = section(s.z + dz, m);
      const width = poolHeight(at, u, load, m).half;
      surface(at, max(-0.95, min(0.95, (tmp.x + dx - at.x) / max(0.1, width))), load, m, tmp);
    }
  }
  function churn(load: Load, m: Motion) {
    const { water: clear, amountVisible: visible, fill, particles, mix, protein, fat, amount } = load;
    let n = 0,
      film = 0,
      froth = 0;
    const air = clear ? liquid : foam;
    if (visible) {
      const floating = min(176, Math.round(particles * 1.66));
      const small = min(266, Math.round((clear ? 94 : 251) * sqrt(fill)));
      // Small scraps trapped near the wet edge make the current
      // visible where the folds meet the churning contents.
      const scraps = min(64, Math.round(0.93 * particles));
      for (let i = -scraps; i < floating + small; i++) {
        const solid = i < floating;
        const sizeSeed = noise(i + 275);
        // Pull material toward a narrowing outlet. The larger pieces return
        // instead of passing through. Small fragments cross during opening.
        const z0 = i < 0 ? 43 + 55 * noise(479 - i) : 18 + 55 * noise(i * 3 + 33);
        const angle = TAU * (m.phase + 0.0091 * z0 - 0.15) + 0.56 * sin(i * 53);
        const z = z0 + (i < 0 ? 2.6 : clear ? 6 : 11) * sin(angle) + 2.4 * cos(2 * angle + i);
        const s = section(z, m);
        const u =
          i < 0
            ? (i % 3 ? 1 : -1) * (0.48 + 0.43 * noise(930 - i) + 0.025 * sin(angle + i))
            : (noise(i + 442) - 0.5) * 1.57 + 0.098 * sin(angle + i * 0.71);
        if (clear) surface(s, u, load, m, tmp);
        else carry(load, m, s, u);
        const size = solid
          ? (0.26 + 1.44 * sizeSeed ** 2) * (1.22 - 0.63 * mix)
          : 0.09 + 0.76 * sizeSeed ** 3;
        const w = (i < 0 ? 0.58 * size + 0.15 : size) * (0.5 + 0.61 * fill) * min(1, 0.23 + 0.026 * z);
        obj.position.copy(tmp);
        obj.position.y += w * ((i < 0 ? -0.135 : 0.065) + 0.18 * sin(angle + i)) + 0.5 * s.wave;
        obj.rotation.set(0.18 + sin(i + angle) * 0.56, i + angle, cos(angle + 4 * i) * 0.36);
        const oily = !solid && fat > 0 && noise(i + 159) < fat / amount;
        obj.scale.set(w * (oily ? 2.15 : 1.16), w * (solid ? 0.72 : 0.75), w * (oily ? 1.57 : 0.98));
        obj.updateMatrix();
        if (solid) {
          const p = protein > 0 && noise(i + 216) < protein / amount;
          chunks.setColorAt(n, palette[p ? 6 + Math.abs(i % 2) : Math.abs(i % 6)]);
          chunks.setMatrixAt(n++, obj.matrix);
        } else if (oily && film < 112) oil.setMatrixAt(film++, obj.matrix);
        else air.setMatrixAt(froth++, obj.matrix);
      }
      if (!clear && load.out > 0)
        for (let j = 0; j < 36; j++) {
          const u = (m.phase + 0.5 - 0.67 + 0.12 * (noise(8 + j) - 0.5) + 1) % 1;
          const z = pulseSpan * (0.5 - u);
          const s = section(z, m);
          // A broad scatter of finer debris goes with the liquid.
          // Avoid stacking it over the larger pale edge at the gate.
          const v = 1.29 * (noise(62 + j) - 0.5);
          surface(s, v, load, m, obj.position);
          const size =
            (0.08 + 0.31 * noise(j + 5)) * sat(load.out * 8) * smooth(0.94, 0.69, u) * smooth(0.02, 0.19, u);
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
  const height = (p: T.Vector3) => {
    const s = section(p.z, wave);
    const half = poolHeight(s, 0, current, wave).half;
    const u = T.MathUtils.clamp((p.x - s.x) / Math.max(0.1, half), -1, 1);
    return poolHeight(s, u, current, wave).y;
  };
  const pulp = mealPulp(scene, { height });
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
      height,
      pickedEdge: pickedEdge.value,
      release: pulp.release,
    },
  );
  const below = underMeal(scene, scope, outlet[0]);
  let lastDive = -1,
    lastCrust = false,
    lastAspect = 1;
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
    const inlet = entryAt(f, elapsed ?? time + dt);
    const flowing = !inlet.water && followingAllowed(inlet);
    if (target === "flake" && !flowing) target = "";
    const pit = pitNumber(target),
      juice = pit > 0 || target === "juice";
    chunks.renderOrder = pit ? 2 : 0;
    const picked = bites.focus(pit ? "juice" : target, study?.bitePiece) || pit !== lastPit;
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
      // Draw the exposed tips after the translucent surface has
      // written depth. Submerged faces stay behind the meal.
      chunks.material.opacity = pit ? 0.77 : 0.43;
      chunks.material.depthWrite = !!pit;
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
    if (picked && dive < 0 && target === "flake") {
      // Keep the open ring and liquid visible around the flake.
      // Earlier in the squeeze it is still beneath the surface.
      for (const { skin } of layers) {
        skin.material.opacity = skin.name === "gate" ? 0.92 : skin.name === "duodenum" ? 0.76 : 0.68;
        skin.material.depthWrite = true;
      }
      food.material.opacity = 0.51;
      food.material.depthWrite = true;
      chunks.material.opacity = 0.23;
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
      lastCrust === !!study?.followCrust &&
      lastAspect === (group.userData.viewportAspect ?? 1) &&
      f === previous &&
      clock === time &&
      tracked === (study?.followBite ?? 0)
    )
      return;
    tracked = study?.followBite ?? 0;
    immersed.value = dive >= 0 ? 1 : 0;
    lastDive = dive;
    lastCrust = !!study?.followCrust;
    lastAspect = group.userData.viewportAspect ?? 1;
    previous = f;
    clock = time;
    const { load, motion: m } = inlet;
    move(load, m.phase);
    shape(load, m);
    current = load;
    wave = m;
    pulp.start(dive < 0 && !load.water && load.amountVisible ? load.fill : 0, m.phase, biteId(target));
    bites(load, m.phase);
    pulp.seal();
    if (biteId(target)) food.material.depthWrite = true;
    if (study?.bitePiece && biteId(target) && load.amountVisible)
      pickedEdge.value.copy(spots[study.bitePiece - 1]);
    else pickedEdge.value.w = 0;
    if (tracked) {
      const b = biteAnchor(tracked, load, m.phase);
      surface(section(b.z, wave), b.u, load, wave, follow);
      follow.y += b.scale * (0.13 + 0.09 * sin(b.spin));
    }
    for (const secrete of glands) secrete(load, m);
    churn(load, m);
    below(
      dive >= 0,
      dive,
      load,
      m.phase,
      flowing,
      (z, u, d, out) => {
        const row = section(z, m);
        const { y, half } = poolHeight(row, u, load, m);
        const x = u * half;
        const floor = row.y - row.ry * Math.sqrt(Math.max(0, 1 - (x / row.r) ** 2)) * 0.913;
        const depth = Math.max(0, y - floor);
        out.set(row.x + x, y - d * depth, z);
        return depth;
      },
      lastCrust,
      lastAspect,
    );
    // In Follow this bite the observer moves with the fragment. A fixed
    // scope would flare as it passed and then leave the food in shadow.
    if (dive < 0) {
      if (tracked) {
        scope.position.copy(follow).add(keyOffset);
        scope.intensity = 380;
      } else {
        scope.position.copy(homeLight);
        scope.intensity = homePower;
      }
    }
  }
  return { group, update, follow, dispose, pick: (ray) => bites.pick(ray, undefined, tracked) };
}
