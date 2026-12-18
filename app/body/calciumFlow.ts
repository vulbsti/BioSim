import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { arch, inside, cellX, half, face, rows, floor } from "./ductWall";
import { sheet, tissue, noise, cos, sin, pi, smooth, sat } from "./tissue";
import { distalSupply, type calciumAt } from "../simulation/mineral";
type State = ReturnType<typeof calciumAt>;
// A gold band in blue fluid shows the remaining fraction of the
// eight parts that reach this illustrative last segment. Fluid fills
// the entire lumen throughout. This is not a change in water output.
export const remaining = (s: State, f: number) => distalSupply - s.uptake * sat(f);
export function solute(scene: Section, open: T.Plane) {
  const liquid = sheet(168, 36);
  for (let i = 0, k = 0; i <= liquid.rows; i++)
    for (let j = 0; j <= liquid.columns; j++, k++) {
      const u = i / liquid.rows,
        x = (u * 2 - 1) * half,
        r = (j / liquid.columns) * 2 - 1;
      liquid.points.setXYZ(k, x, arch(x) + inside(x) * r, -0.43 * (1 - r * r));
    }
  liquid.finish();
  const m = tissue(0x34668a, "fluid", 0.28, 1.26, 0.038);
  const base = m.onBeforeCompile;
  m.clippingPlanes = [open];
  const travel = { value: 0 },
    tail = { value: 0 };
  m.customProgramCacheKey = () => "distal-solute";
  m.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    Object.assign(shader.uniforms, { travel, tail });
    shader.fragmentShader =
      "uniform float travel,tail;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
   #include <emissivemap_fragment>
   float x=surfaceUV.x;
   float s=2.*surfaceUV.y-1.;
   float wv=.021*sin(19.*x-travel)+.014*sin(32.*x-1.64*travel);
   float r=s+.08+wv;
   float warp=4.*s*s+1.2*sin(4.1*s-.35*travel)+.34*cos(5.*x+11.*s-.16*travel);
   float u=29.*x-travel+warp;
   float stripes=.5+.5*sin(83.*r+u+1.34*sin(19.*r+u*.52));
   float glint=.5+.5*sin(u+.91*sin(u*2.+24.*s)-stripes*.5);
   float width=.73*mix(1.,tail,x);
   float band=1.-smoothstep(width-.03,width+.034,abs(r));
   float grain=.32*stripes+.27*glint+.13*sin(r*180.+3.1*warp);
   diffuseColor.rgb*=.36+grain;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.256,.025)*(.65+grain),band);
   totalEmissiveRadiance+=vec3(.06,.119,.18)*(.27+grain)+vec3(1.,.59,.085)*band*(.105+.39*grain+.67*pow(glint*stripes,3.));
  `,
      );
  };
  const body = scene.add("lumen", new T.Mesh(liquid.g, m));
  return {
    body,
    update(t: number, v: State) {
      travel.value = t * 90;
      tail.value = remaining(v, 1) / distalSupply;
    },
  };
}
// A pore in the apical edge, the buffer inside and the exporter at
// the blood-facing base. All anchors use the curved shared cell face.
export function crossing(scene: Section, open: T.Plane) {
  const parts: T.Mesh[] = [];
  // Keep an interstitial space between basement membrane and capillary.
  const space = sheet(165, 9);
  for (let i = 0, k = 0; i <= space.rows; i++)
    for (let j = 0; j <= space.columns; j++, k++) {
      const x = half * ((i * 2) / space.rows - 1),
        u = j / space.columns;
      const y = (face(x, -1, 1) + 0.6) * (1 - u) + (floor(x) + 1.68) * u;
      space.points.setXYZ(k, x, y, -0.87 + 0.12 * sin(x + y));
      const s = 0.68 + 0.35 * noise(k);
      space.color.setXYZ(k, s, 0.94 * s, s);
    }
  space.finish();
  scene.add("wall", new T.Mesh(space.g, tissue(0x945257, "mucosa", 0.46, 5.1, 0.012)));

  const add = (id: string, paint: T.MeshStandardMaterial, n: number) => {
    paint.clippingPlanes = [open];
    const s = scatter(scene, id, new T.SphereGeometry(1, 14, 11), paint, n);
    parts.push(s.mesh);
    return s;
  };
  const blue = spot(0x25a6ab, 0.27);
  const pore = add("entry", blue, rows * 4);
  const embedded = add("entry", spot(0x156370, 0.22), rows * 6);
  const outer = add("exit", spot(0x4ab689, 0.27), rows * 7);
  const ion = add("entry", spot(0xffb731, 1.4), rows * 3);
  const core = add("cell", spot(0xffb731, 1.6), rows * 3);
  const released = add("exit", spot(0xffb731, 1.5), rows * 3);
  const buffer = add("cell", spot(0x8b6fd3, 0.32), rows * 12);
  const free = scatter(scene, "blood", smallBall(), spot(0xffad29, 1.05), rows * 3);
  const sites = Array.from({ length: rows }, (_, i) => {
    const mid = cellX(i);
    const side = i % 3 === 1 ? -1 : 1;
    const x = mid + side * 0.94,
      y = face(x, -1, 0),
      out = mid + side * 1.24;
    for (const hand of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        embedded.put(x + hand * (0.31 + 0.14 * j), y + 0.2 - 0.21 * j, 0.75, 0.19, 0.47, 0.25, hand * 0.32);
      for (let j = 0; j < 3; j++) {
        const a = out + hand * (0.26 + 0.16 * j);
        outer.put(
          a,
          face(a, -1, 1) + 0.21 - 0.16 * j,
          1.07,
          0.22,
          0.5 + 0.101 * cos(i + j),
          0.22,
          -hand * (0.16 + j * 0.17),
        );
      }
    }
    return { i, side, x, y, out };
  });
  embedded.end();
  outer.end();
  return {
    parts,
    update(v: State) {
      blue.emissiveIntensity = 0.16 + v.action * 0.94;
      for (const { i, side, x, y, out } of sites) {
        // Fixed pore count. The gap and glow emphasize higher open probability.
        const phase = v.relativeTransit * 5 + 0.81 * noise(7 * i + 1);
        const open = 0.14 + 0.18 * v.action;
        for (const hand of [-1, 1]) {
          const gap = hand * (0.11 + open);
          pore.put(x + gap, y + 0.14, 1.02, 0.173, 0.53, 0.18, hand * (0.23 - 0.22 * v.action));
          pore.put(x + gap * 1.66, y + 0.63, 1.04, 0.22, 0.34, 0.19, hand * 0.59);
        }
        const passes = 2;
        for (let j = 0; j < passes; j++) {
          const f = (phase + j / passes) % 1;
          const size = 0.224 * smooth(0, 0.05, f) * (1 - smooth(0.92, 1, f));
          if (f < 0.21) {
            const d = 1 - f / 0.21;
            ion.put(x - d * d * (3.1 + noise(i)), y + d * (6.28 - 0.17 * i), 1.14 - 0.95 * d * d, size);
          } else if (f < 0.72) {
            const u = (f - 0.21) / 0.51;
            const a =
              x + (out - x) * u + side * (1.24 + 0.18 * sin(i)) * sin(pi * u) + 0.09 * sin(u * 14 + i);
            const b = face(a, -1, u),
              z = 1.19 + 0.17 * sin(4 * pi * u);
            core.put(a, b, z, size);
            const hold = smooth(0.015, 0.16, u) * (1 - smooth(0.78, 0.99, u));
            const tilt = 0.34 * sin(i + u * 7);
            for (const h of [-1, 1]) {
              const r = 0.37 * hold;
              const q = a + h * r * cos(tilt),
                p = b + h * r * sin(tilt);
              if (hold > 0) {
                buffer.put(q, p, z - 0.05, 0.196 * hold, 0.393 * hold, 0.194 * hold, tilt);
                buffer.put(q - 0.14 * h, p + 0.297 * hold, z, 0.206 * hold, 0.149 * hold, 0.16 * hold, tilt);
                buffer.put(q - 0.14 * h, p - 0.29 * hold, z, 0.206 * hold, 0.149 * hold, 0.16 * hold, tilt);
              }
            }
          } else {
            const u = (f - 0.72) / 0.28;
            const a = out - Math.min(4.1, out + half - 0.31) * u * u * u;
            const b = (1 - u) * face(out, -1, 1) + u * floor(a);
            if (u < 0.52) released.put(a, b, 1.28, size);
            else free.put(a, b, 1.29, size);
          }
        }
      }
      for (const s of [pore, ion, core, released, buffer, free]) s.end();
    },
  };
}
