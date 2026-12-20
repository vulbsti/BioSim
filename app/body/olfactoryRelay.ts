import * as T from "three";
import { tissue, diorama, sheet, v3, sin, cos, pi, noise, bump, type InteriorScene } from "./tissue";
import { type Section, scatter, smallBall } from "./cells";
import { processes } from "./neurite";
import { relayAt } from "./relaySignal";
import { contactPair, contactCenter } from "./nerveContact";

type Point = T.Vector3;
const offset = (p: Point, x: number, y: number, z: number) => v3(p.x + x, p.y + y, p.z + z);

// Carry a band of light *in* the incoming fibers or the receiving cell.
// Each compartment has its own phase and direction, even where they meet.
function signalPaint(stage: "input" | "tuft" | "axon", color: number) {
  const mat = tissue(color, "vessel", 0.43, 1.25, 0.05);
  const front = { value: -1 },
    previous = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "relay-" + stage;
  mat.userData.front = front;
  mat.onBeforeCompile = (shader, r) => {
    previous(shader, r);
    shader.uniforms.wave = front;
    shader.vertexShader = shader.vertexShader.replace(
      "posLocal=position;",
      `
  posLocal=position;
  #ifdef USE_INSTANCING
    posLocal=(instanceMatrix*vec4(position,1.)).xyz;
  #endif
  `,
    );
    shader.fragmentShader =
      "uniform float wave;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
  #include <emissivemap_fragment>
  float loc=${stage === "input" ? "(posLocal.y+20.)/20." : stage === "axon" ? "(posLocal.x+1.)/21." : "(posLocal.y+4.)/17."};
  float light=smoothstep(-.03,.06,wave)*(1.-smoothstep(.98,1.18,wave))*exp(-pow(abs((clamp(loc,.0,1.)-wave)*6.),2.));
  totalEmissiveRadiance+=${stage === "input" ? "vec3(.13,2.46,1.57)" : "vec3(2.8,1.12,.07)"}*light;
  `,
      );
  };
  return mat;
}
function curved(s: Section, id: string, mat: T.MeshStandardMaterial, r: number, ...points: Point[]) {
  return s.add(id, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 48, r, 12, false), mat));
}

function outputCell(s: Section) {
  const axon = signalPaint("axon", 0xe29b56),
    tuft = signalPaint("tuft", 0xf39738);
  const soma = tissue(0xe68145, "vessel", 0.41, 1.32, 0.05);
  soma.emissive.setHex(0xf78e17);
  const patch = sheet(64, 44);
  for (let i = 0; i <= 64; i++) {
    const u = i / 64,
      y = 5 + u * 12.7,
      c = bump((u - 0.637) / 0.198);
    for (let j = 0; j <= 44; j++) {
      const a = (2 * pi * j) / 44,
        r = (0.56 - 0.31 * u + 2.29 * c) * (1 + 0.08 * cos(3 * a + u * 6) + 0.043 * sin(a + 11 * u));
      patch.points.setXYZ(
        i * 45 + j,
        -0.55 - 0.82 * u + 0.38 * sin(u * 5) + r * cos(a),
        y,
        -0.22 + 0.91 * r * sin(a),
      );
    }
  }
  patch.finish();
  s.add("mitral", new T.Mesh(patch.g, soma));
  const nucleus = s.add(
    "mitral",
    new T.Mesh(new T.SphereGeometry(1.24, 26, 19), tissue(0x9f4943, "vessel", 0.37, 2.2, 0.05)),
  );
  nucleus.scale.set(0.98, 1.2, 0.94);
  nucleus.position.set(-1.7, 12.95, 1.09);
  curved(
    s,
    "axon",
    axon,
    0.247,
    v3(-1.75, 17.52, -0.22),
    v3(-1, 19.2, -0.04),
    v3(1.64, 19.68, -0.2),
    v3(5.8, 19.45, 0.45),
    v3(10.3, 20.24, 0.69),
    v3(15, 19.91, 0.13),
    v3(19.97, 19.85, -0.18),
  );
  // Lateral dendrites run out of the field in different planes.
  const lateral = processes(s, "mitral", tissue(0xd08043, "vessel", 0.46, 1.55, 0.052), 3000);
  function diverge(p: Point, dir: Point, r: number, level: number, seed: number) {
    const end = p.clone().add(dir);
    const mid = p.clone().lerp(end, 0.55);
    mid.x += noise(seed + 52) * 0.71;
    mid.y += 0.67 * cos(seed + 5);
    mid.z += sin(2 * seed);
    lateral.join(
      [
        p,
        p
          .clone()
          .lerp(mid, 0.54)
          .addScaledVector(v3(0, sin(seed), cos(seed)), 0.4),
        mid,
        end,
      ],
      r,
      14,
      0.49,
    );
    if (!level) return;
    for (let k = 0; k < 2; k++) {
      const n = seed * 3 + k,
        scale = 0.79 + 0.21 * noise(n + 41);
      diverge(
        end,
        v3(
          dir.x * scale,
          dir.y * 0.36 + (k ? 1 : -1) * (0.76 + 2.32 * noise(n + 6)),
          dir.z * 0.37 + 4.44 * (noise(n + 21) - 0.5),
        ),
        r * (k ? 0.49 : 0.66),
        level - 1,
        n,
      );
    }
  }
  diverge(v3(-1.68, 12.51, -0.56), v3(-5.12, -2.66, 0.13), 0.77, 2, 7);
  diverge(v3(-1.54, 12.94, -0.56), v3(6.08, -2.67, -1.96), 0.81, 2, 11);
  diverge(v3(-1.64, 12.16, -0.31), v3(2.78, -1.46, 5.79), 0.51, 2, 17);
  diverge(v3(-1.34, 12.43, -0.67), v3(-3.8, -1.18, -5.28), 0.54, 2, 43);
  const top = v3(-0.55, 5.3, -0.24);
  curved(s, "tuft", tuft, 0.56, top, v3(-0.41, 4.2, -0.38), v3(-0.24, 3.71, -0.15), v3(-0.37, 2.4, 0.11));
  return { axon, tuft, soma };
}

function arbor(s: Section, tuft: T.MeshStandardMaterial) {
  const input = signalPaint("input", 0x58a797);
  const down = processes(s, "tuft", tuft, 7000),
    up = processes(s, "input", input, 8000);
  const tips = tissue(0x4ebfa8, "vessel", 0.42, 2.4, 0.04);
  tips.emissive.setHex(0x5affe0);
  const swell = scatter(s, "contact", smallBall(), tips, 400);
  const branches = scatter(s, "tuft", smallBall(), tuft, 400);
  // Make the endpoints as pairs. Each route belongs to a real branch
  // throughout, including the turns at the edges of the glomerulus.
  for (let n = 0; n < 11; n++) {
    const angle = n * 2.4 + 0.51,
      h = n * 0.36;
    const x = cos(angle),
      z = sin(angle);
    const a = v3(x * (3.37 + 0.77 * sin(h)), -9.43 + h * 0.53, z * 4.21);
    const b = v3(x * 3.71, 1.16 + 0.9 * cos(h), z * 3.19);
    up.join(
      [
        v3(-3.83 + x * 4.22, -20.3 + 0.46 * z, z * 3.73),
        v3(-2.9 + x * 3.88, -16.83, z * 3.54),
        v3(-0.59 + x * 3.06, -13.4, z * 3.88),
        a,
      ],
      0.41,
      24,
      0.29,
    );
    down.join([v3(-0.39, 2.93, 0.01), v3(x * 1.69, 2.73 + 0.31 * cos(h), z * 1.83), b], 0.31, 18, 0.3);
    for (let i = 0; i < 5; i++) {
      const seed = n * 89 + i * 7,
        theta = angle + 0.73 * (noise(seed) - 0.5);
      const y = -6.69 + 1.79 * i + noise(seed + 1),
        r = 2.12 + 4.74 * noise(seed + 7);
      const c = v3(r * cos(theta), y, r * sin(theta));
      const in1 = offset(c, -0.33, -1.86, 0.27),
        out = offset(c, 0.53, 1.47, -0.26);
      up.join(
        [a, offset(a, 2.6 * (noise(seed + 8) - 0.51), 0.7 + 0.53 * i, noise(seed) - 0.61), in1],
        0.187,
        13,
      );
      down.join(
        [b, offset(b, 2 * (noise(seed + 1) - 0.52), -1.33 + 1.05 * cos(i), noise(seed) - 0.74), out],
        0.216,
        15,
      );
      for (let j = 0; j < 5; j++) {
        const m = seed * 72 + j * 31;
        const p = offset(c, 3.4 * noise(m) - 1.7, 1.63 * noise(m + 2) - 0.81, 3.1 * noise(m + 9) - 1.55);
        const v = 0.122 + 0.115 * noise(m + 3);
        const bouton = offset(p, 0, -v * 0.9, 0),
          twig = offset(p, 0, v * 0.61, 0);
        up.join([in1, offset(bouton, 0.91 * (noise(m + 6) - 0.5), -0.62, 0.32), bouton], v * 0.59, 8);
        down.join([out, offset(twig, 0.7 * (noise(m + 8) - 0.5), 0.75, -0.3), twig], v * 0.59, 9);
        swell.put(bouton.x, bouton.y, bouton.z, v * 1.31, v, v * 0.91, cos(m) * 0.43);
        branches.put(twig.x, twig.y, twig.z, v * 1.13, 0.65 * v, v, cos(m) * 0.43);
      }
    }
  }
  swell.end();
  branches.end();
  // Keep one face of the demonstration contact near the viewer.
  const p = contactCenter;
  curved(
    s,
    "input",
    input,
    0.32,
    v3(-5, -20, 2.66),
    v3(-5.7, -17, 2.81),
    v3(-4.91, -12, 3.63),
    v3(-3.74, -9.48, 5.55),
    v3(-1.38, -7.23, 7.09),
    offset(p, -0.22, -1.31, 0),
  );
  curved(
    s,
    "tuft",
    tuft,
    0.36,
    v3(-0.55, 4.24, -0.23),
    v3(0.57, 3.77, 2.8),
    v3(2.27, 2.61, 5.22),
    v3(2.53, 0.51, 7.38),
    offset(p, 0.21, 1.24, 0),
  );
  return { input, tips };
}

function neighbors(s: Section) {
  const locals = processes(s, "local", tissue(0xa25170, "vessel", 0.51, 1.31, 0.031), 5200);
  const paint = tissue(0x9c4860, "vessel", 0.44, 1.34, 0.03);
  const body = scatter(s, "local", new T.SphereGeometry(1, 20, 12), paint, 160);
  const dark = scatter(s, "local", smallBall(), tissue(0x603350, "vessel", 0.41, 2.1, 0.033), 160);
  const entries = Array.from({ length: 134 }, (_, n) => {
    const a = 2.39996 * n,
      y = 1.8 * noise(n + 8) - 0.91,
      r = (9.66 + noise(n + 4) * 1.2) * Math.sqrt(1 - y * y);
    return { n, p: v3(r * cos(a), 9.52 * y - 3.03, 0.91 * r * sin(a)) };
  })
    .filter(({ p }) => p.y < 4.6 && !(p.y < -9 && Math.abs(p.x) < 4.7))
    .sort((a, b) => a.p.z - b.p.z);
  entries.forEach(({ n, p }) => {
    const sz = 0.72 + noise(n + 9) * 0.61;
    body.put(p.x, p.y, p.z, 1.05 * sz, sz, 0.89 * sz, 2 * cos(n), n * 0.61);
    dark.put(p.x, p.y, p.z + 0.41 * sz, 0.58 * sz, 0.76 * sz, 0.51 * sz, 2 * cos(n), n * 0.61);
    for (let j = 0; j < 3; j++) {
      const radial = p.clone().sub(v3(0, -3, 0));
      const mid = p.clone().addScaledVector(radial, -0.14);
      locals.join(
        [
          p,
          offset(mid, 1.38 * cos(n * 3 + j), 0.64 * sin(n + j), 0.76 * sin(n)),
          offset(
            p.clone().addScaledVector(radial, -0.47),
            1.18 * sin(n * 2 + j),
            0.67 * cos(j + n),
            0.72 * sin(n + j),
          ),
        ],
        0.17,
        12,
        0.71,
      );
    }
  });
  body.end();
  dark.end();
  // Changing the draw count must not narrow the ray test to a prior peel.
  for (const obj of [body.mesh, dark.mesh, locals.mesh]) obj.computeBoundingSphere();
  let count = -1;
  return (opening: number) => {
    const left = entries.findIndex(({ p }) => p.z > 11.8 - opening * 11.92);
    const remaining = left < 0 ? entries.length : left;
    if (remaining === count) return;
    count = remaining;
    body.mesh.count = dark.mesh.count = count;
    locals.mesh.count = 36 * count;
  };
}
export function olfactoryRelay(): InteriorScene {
  const s = diorama();
  const { tuft, axon, soma } = outputCell(s);
  const { input, tips } = arbor(s, tuft);
  const around = neighbors(s),
    show = contactPair(s);
  return {
    group: s.group,
    dispose: s.dispose,
    pick: s.pick,
    update(_f, _dt, _breath, target, opening, t = 0.39, _delay, d) {
      const q = relayAt(t, !!d?.blocked);
      input.userData.front.value = q.input;
      tuft.userData.front.value = q.receiving;
      axon.userData.front.value = q.axon;
      soma.emissiveIntensity = q.soma * 1.37;
      tips.emissiveIntensity = q.release * 0.64;
      show(q.release, q.receiving);
      around(opening);
      s.focus(target);
    },
  };
}
