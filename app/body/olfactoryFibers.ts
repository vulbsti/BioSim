import * as T from "three";
import { type Section, scatter, smallBall } from "./cells";
import { v3, tissue, sheet, smooth, pi, cos, sin, bump, noise } from "./tissue";
import type { OdorState } from "./olfactionSignal";
import { foramenAt } from "./cribriform";

export const surface = (x: number, z: number) =>
  -18.31 + 1.15 * sin(0.13 * x + 0.035 * z) + 0.54 * sin(z * 0.3 - 0.3 * x);
export const bulbTip = (n: number) => {
  const x = n * 11.4,
    z = n === 0 ? 4.3 : 1.19 + 1.13 * cos(3.4 * n);
  return v3(x, surface(x, z) - 1.21, z);
};
export function odorCell(n: number, t: number) {
  const start = bulbTip(n);
  const x = start.x + sin(pi * t) * (2.46 * sin(n * 7.1 + t * 3.3) - 0.49 * t);
  const z = start.z + 1.25 * sin(t * 4 + n);
  return v3(x, start.y + t * (12.7 - start.y), z);
}
// A continuous dendrite, cell body and axon hillock. The nucleus
// is shown on the section face rather than floating outside the cell.
function sensoryCell(n: number) {
  const patch = sheet(n === 0 ? 72 : 45, n === 0 ? 38 : 23);
  const base = n === 0 ? new T.Color(0x63d7bc) : new T.Color(n % 2 ? 0xcb8a88 : 0xbb8081);
  const center = 0.63 + 0.059 * sin(n * 6.74),
    dark = new T.Color(n === 0 ? 0x285070 : 0x793852);
  const tone = new T.Color();
  for (let i = 0; i <= patch.rows; i++) {
    const t = i / patch.rows,
      q = odorCell(n, t);
    const body = bump((t - center) / 0.159);
    const r = 0.45 + 3.72 * body + 0.36 * (1 - t) + 0.26 * bump(t / 0.12);
    for (let j = 0; j <= patch.columns; j++) {
      const a = (j / patch.columns) * 2 * pi,
        k = i * (patch.columns + 1) + j;
      const wave = 1 + 0.046 * cos(6 * a + t * 3) + 0.025 * sin(9 * a - t * 7 + n);
      const u = Math.hypot((t - center) / 0.101, sin((a - 0.16) * 0.5) / 0.357);
      const nucleus = 1 - smooth(0.78, 1.01, u);
      const d = r * wave * (1 + nucleus * 0.136);
      patch.points.setXYZ(k, q.x + d * sin(a), q.y, q.z + d * cos(a) * 0.88);
      tone
        .copy(base)
        .lerp(dark, 0.847 * nucleus)
        .multiplyScalar(
          (1 + 0.08 * sin(14 * a + 15 * t + n)) * (0.854 + 0.19 * cos(a) + 0.17 * bump((u - 1.05) / 0.139)),
        );
      patch.color.setXYZ(k, tone.r, tone.g, tone.b);
    }
  }
  patch.finish();
  return patch.g;
}

function picturedSignal(m: T.MeshStandardMaterial, key: string, color: string) {
  const pos = { value: -1 },
    base = m.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.uniforms.front = pos;
    shader.fragmentShader =
      "uniform float front;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    #include <emissivemap_fragment>
    float along=surfaceUV.x-front;
    totalEmissiveRadiance+=${color}*exp(-along*along*69.);
   `,
      );
  };
  m.customProgramCacheKey = () => key;
  return pos;
}
export function fibers(s: Section) {
  const stem = tissue(0xffffff, "edge", 0.26, 2.2, 0.063);
  const other = tissue(0xeed4c4, "edge", 0.37, 2.2, 0.073);
  const nerve = tissue(0x91cfb4, "vessel", 0.28, 2.5, 0.073);
  const faded = tissue(0xe49e72, "vessel", 0.32, 2.5, 0.063);
  const spread = picturedSignal(stem, "odor-dendrite", "vec3(.288,.68,.338)");
  const pulse = picturedSignal(nerve, "odor-action-potential", "vec3(1.78,1.436,.39)");
  const tips = scatter(s, "soma", smallBall(), tissue(0xda8470, "vessel", 0.35, 2.15, 0.077), 10);
  const cap = tissue(0x5cd9be, "fluid", 0.24, 2.41, 0.072);
  const knob = s.add("soma", new T.Mesh(new T.SphereGeometry(1, 33, 20), cap));
  knob.position.copy(bulbTip(0));
  knob.scale.set(1.73, 1.369, 1.88);
  for (let n = -3; n <= 3; n++) {
    const front = n === 0;
    const cell = s.add("soma", new T.Mesh(sensoryCell(n), front ? stem : other));
    if (front) cell.userData.response = spread;
    const p = bulbTip(n);
    if (n) tips.put(p.x, p.y, p.z, 1.4, 1.2, 1.51);
    const from = odorCell(n, 1);
    const channel = Math.round(n * 0.408);
    const hole = foramenAt(channel);
    const wires = front ? 7 : 5;
    for (let w = 0; w < wires; w++) {
      const primary = front && w === 0,
        a = 2.39 * w + 3 * n;
      const x = primary ? 0 : cos(a) * (1.2 + 0.29 * (w % 3)),
        z = primary ? 2.46 : 1.32 * sin(a);
      const x0 = w === 0 ? from.x : from.x + 3.12 * cos(a);
      const z0 = w === 0 ? from.z : from.z - 6.95 + 4 * sin(a);
      const line = new T.CatmullRomCurve3([
        v3(x0, w === 0 ? from.y - 0.24 : 7, z0),
        v3(x0 + 1.1 * sin(a), 17.3, z0 + (primary ? 3.81 : 0.91)),
        v3(0.63 * x0 + 0.37 * hole.x + x, 21.4, 0.6 * z0 + 0.4 * hole.z + z + (primary ? 1.21 : 0)),
        v3(hole.x + x, 25.91, hole.z + z),
        v3(hole.x + x, 34, hole.z + z),
        v3(hole.x + x + 1.42 * sin(a), 38.4 + 1.25 * cos(a), hole.z + z - 0.16),
        v3(hole.x + 1.51 * x - 3.15, 43.15 - 0.85 * sin(a), hole.z + z - 0.8),
      ]);
      const wire = s.add(
        "axon",
        new T.Mesh(
          new T.TubeGeometry(
            line,
            primary ? 82 : 46,
            primary ? 0.647 : 0.286 + 0.11 * noise(n + w + 0.4),
            primary ? 16 : 9,
          ),
          primary ? nerve : faded,
        ),
      );
      if (primary) wire.userData.signal = pulse;
    }
  }
  tips.end();
  return (q: OdorState) => {
    spread.value = q.pinched ? -1 : -0.29 + 1.6 * smooth(0.426, 0.725, q.t);
    pulse.value = q.signal;
    nerve.emissive.set(0x46bb92);
    nerve.emissiveIntensity = q.response * 0.34;
    stem.emissive.set(0x43dcbf);
    stem.emissiveIntensity = q.response * 0.233;
    cap.emissive.set(0x43efbd);
    cap.emissiveIntensity = q.binding * 0.55;
  };
}
