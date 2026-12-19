import * as T from "three";
import { type Section, scatter, smallBall } from "./cells";
import { v3, tissue, sheet, smooth, pi, cos, sin, bump, noise } from "./tissue";
import type { TastePulse } from "./tasteSignal";

// The apical ends converge on a common pore. One cell is on the
// exposed face so its tip and its contact with a nerve can both be seen.
export function budCell(t: number, ring = 1, a = 0, n = 0) {
  const wave = Math.max(0, sin(pi * t)) ** 0.82;
  const r = [0.2, 2.1, 2.6, 3.1][ring] + [0.08, 4.9, 9.4, 14.8][ring] * wave + t * ring * 1.93;
  const axis = a + 0.065 * wave * sin(n + t * 4);
  const radius =
    (ring === 0 ? 3.45 : ring === 1 ? 3.16 : 2.85) *
    (0.11 + 0.97 * wave) *
    smooth(0, 0.055, t) *
    smooth(1, 0.908, t);
  return {
    center: v3(
      r * sin(axis) + wave * (n === 0 ? -1.84 : 0.63 * sin(n)),
      24.35 - 46.6 * t + (n ? 0.93 * sin(n) : 0),
      r * cos(axis),
    ),
    rx: radius,
    rz: radius * 0.86,
  };
}
function spindle(n: number, ring: number, a: number, primary: boolean) {
  const patch = sheet(primary ? 64 : 37, primary ? 30 : 16);
  const palette = primary
    ? new T.Color(0x70cab5)
    : new T.Color([0xdd928b, 0xca8a9c, 0xe7a47d, 0xb6818a, 0xc88976][n % 5]);
  const center = primary ? 0.45 : 0.42 + 0.18 * noise(n + 0.2);
  const base = new T.Color(0x6d344f);
  const color = new T.Color();
  for (let i = 0; i <= patch.rows; i++) {
    const t = i / patch.rows,
      { center: q, rx, rz } = budCell(t, ring, a, n);
    for (let j = 0; j <= patch.columns; j++) {
      const k = i * (patch.columns + 1) + j;
      const theta = (2 * pi * j) / patch.columns;
      const ridge =
        sin(8 * theta + 3 * t + n) * 0.052 +
        cos(5 * theta + 6 * t) * 0.044 +
        cos(11 * theta + 13 * t) * 0.025;
      const nucleus = bump((t - center) / 0.102) * bump(sin((theta - a) * 0.5) / 0.49);
      const scale = 1 + ridge + 0.13 * nucleus;
      patch.points.setXYZ(k, q.x + rx * scale * sin(theta), q.y, q.z + rz * scale * cos(theta));
      color
        .copy(palette)
        .lerp(base, nucleus * 0.89)
        .multiplyScalar(
          (0.79 + 0.18 * cos(theta - a) + 0.15 * noise(n + 0.4)) *
            (0.93 + 0.13 * sin(8 * theta + n + 10 * t)),
        );
      patch.color.setXYZ(k, color.r, color.g, color.b);
    }
  }
  patch.finish();
  return patch.g;
}
export function tasteCells(s: Section) {
  const active = tissue(0xffffff, "edge", 0.284, 2.6, 0.074);
  const other = tissue(0xffebea, "edge", 0.345, 2.8, 0.086);
  const tips = tissue(0x61e3c2, "fluid", 0.33, 4, 0.055);
  const hair = tissue(0xe89076, "vessel", 0.35, 3, 0.07);
  const cells: { body: T.Mesh; tuft: T.Mesh; phase: number; front: boolean }[] = [];
  const pulse = { value: 0 };
  const base = active.onBeforeCompile;
  active.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.uniforms.response = pulse;
    shader.fragmentShader =
      "uniform float response;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    #include <emissivemap_fragment>
    float dist=surfaceUV.x-response;
    float wake=exp(-dist*dist*51.);
    totalEmissiveRadiance+=vec3(.14,.59,.39)*wake;
    `,
      );
  };
  active.customProgramCacheKey = () => "responding-taste-cell";
  const highlights = scatter(s, "tips", smallBall(), tips, 24);
  const finish = v3(-0.17, 28.16, 1.26);
  let n = 1;
  for (let ring = 0; ring <= 3; ring++) {
    const count = [1, 7, 14, 22][ring];
    for (let i = 0; i < count; i++) {
      const primary = ring === 1 && i === 0;
      const a = ((i + (ring === 2 ? 0.46 : ring === 3 ? 0.18 : 0)) * pi * 2) / count;
      const seed = primary ? 0 : n++;
      const g = spindle(seed, ring, a, primary);
      const body = s.add(primary ? "sweet" : "neighbors", new T.Mesh(g, primary ? active : other));
      body.userData.cell = seed;
      const top = budCell(0.037, ring, a, seed).center;
      const end = primary ? finish : top.clone().multiplyScalar(0.66);
      if (!primary) end.y = 26.1 + 1.2 * noise(seed);
      const line = new T.CatmullRomCurve3([
        top,
        top
          .clone()
          .lerp(end, 0.46)
          .add(v3(0.24 * sin(seed), 0, 0.17 * cos(seed))),
        end,
      ]);
      const tuft = s.add(
        primary ? "tips" : "neighbors",
        new T.Mesh(new T.TubeGeometry(line, 12, primary ? 0.38 : 0.215, 9), primary ? tips : hair),
      );
      if (primary) {
        for (let j = 0; j < 4; j++) {
          const receptor = s.add(
            "tips",
            new T.Mesh(new T.TorusGeometry(0.32, 0.13, 8, 16, Math.PI * 1.23), tips),
          );
          receptor.position.copy(finish);
          receptor.position.y += j * 0.43 - 1.02;
          receptor.rotation.y = j * 1.53;
        }
        highlights.put(end.x, end.y, end.z, 0.42, 0.45, 0.4);
      }
      const angle = Math.abs(Math.atan2(sin(a), cos(a)));
      cells.push({ body, tuft, front: !primary && ring > 1 && angle < 1.52, phase: 0.35 + angle * 0.37 });
    }
  }
  highlights.end();
  return (q: TastePulse, open: number) => {
    for (const { body, tuft, front, phase } of cells) {
      body.visible = tuft.visible = !front || open < phase;
    }
    tips.emissive.set(0x32ffcc);
    tips.emissiveIntensity = q.contact * 0.58;
    active.emissive.set(0x2fc098);
    active.emissiveIntensity = q.receptor * 0.135;
    pulse.value = -0.45 + 1.87 * smooth(0.18, 0.62, q.t);
  };
}
