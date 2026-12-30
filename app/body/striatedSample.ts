import * as T from "three";
import { cos, sin, noise, pi, sheet, tissue, v3 } from "./tissue";
import type { Section } from "./cells";

// A cut through ten neighbouring myofibrils. Each repeat has its own
// address in the same lattice as the rendered Z discs.
const columns = 16,
  rows = 10,
  steps = 18,
  arc = 16;
export function stripeAt(value: string) {
  const m = /^unit-([1-9]|10)-([1-9]|1[0-6])$/.exec(value);
  return m ? { row: Number(m[1]) - 1, column: Number(m[2]) - 1 } : undefined;
}
export function stripeId(hit?: T.Intersection) {
  const row = hit?.object.userData.fibril;
  if (typeof row !== "number" || !hit?.uv) return;
  return "unit-" + (row + 1) + "-" + (Math.min(columns - 1, Math.floor(hit.uv.x * columns)) + 1);
}

function bandMaterial() {
  const m = tissue(0xba554a, "muscle", 0.48, 1.15, 0.11);
  const paint = m.onBeforeCompile;
  m.customProgramCacheKey = () => "resting-myofibril";
  m.onBeforeCompile = (s, r) => {
    paint.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      // One interval from one Z disc to the next. Use the resting
      // thick and thin filament spans from the enlarged example.
      float longAxis = surfaceUV.x*${columns.toFixed(1)};
      float edge = min(.18, .57*fwidth(longAxis));
      float grain = surfaceUV.y*96. + 1.24*sin(2.*longAxis+posLocal.y*.61) + .8*medium;
      float axial = longAxis + .011*sin(grain*1.6) + .024*(medium-.5);
      float fromMid=abs(fract(axial)-.5);
      float iBand=smoothstep(.245-edge,.32+edge,fromMid);
      float zDisc=smoothstep(.461-edge,.49+edge,fromMid);
      float hZone=1.-smoothstep(.078-edge,.135+edge,fromMid);
      float mLine=1.-smoothstep(.006,.025+edge,fromMid);
      float detail=1.-smoothstep(.18,.92,fwidth(longAxis));
      float fine=1.-smoothstep(1.75,5.9,fwidth(grain));
      vec3 filaments = mix(vec3(.57,.53,.65),vec3(1.16,1.33,1.31),iBand);
      filaments*=1.+.33*hZone-.32*mLine-.72*zDisc;
      diffuseColor.rgb*= mix(vec3(.84),filaments,detail)
                    * (1.+fine*(.125*sin(grain)+.061*cos(2.*grain+3.1*pores)));
      #include <roughnessmap_fragment>
    `,
    );
  };
  return m;
}
// The adjacent membranes follow the same irregular Z discs as the threads.
export function fibreAxis(surface: (x: number) => number, column: number, j: number) {
  const u = column / columns;
  const warp = 2.7 * sin(7 * u + j * 0.19) + sin(17 * u + 0.36 * j);
  const x = (u - 0.5) * 220 + sin(pi * u) * (0.69 * warp + 0.39 * sin(24 * u + 0.63 * j));
  const y = surface(x) - 5.65 - 6.53 * j + warp * 0.196 * j;
  return { x, y, warp, z: 0.75 + 1.06 * cos(21 * u + j * 0.55) };
}
export function stripedTissue(scene: Section, surface: (x: number) => number, inspect: boolean) {
  const paint = bandMaterial();
  const point = v3(0, 0, 0);
  const strips = Array.from({ length: rows }, (_, j) => {
    const strip = sheet(columns * steps, arc);
    for (let i = 0; i <= strip.rows; i++) {
      const u = i / strip.rows;
      const { x, y, warp, z: base } = fibreAxis(surface, u * columns, j);
      for (let k = 0; k <= arc; k++) {
        const a = pi * ((1.41 * k) / arc - 0.205),
          idx = i * (arc + 1) + k;
        const r =
          3.39 +
          0.11 * cos(26 * u + 22 * j) +
          0.1 * sin(105 * u + 3 * j) +
          0.063 * cos(8 * a + warp + 24 * j);
        const z = base + r * sin(a);
        strip.points.setXYZ(idx, x + 0.26 * cos(a + warp) * sin(pi * u), y + r * cos(a), z);
        const lum =
          (0.85 + 0.06 * noise(i * 51 + j) + 0.07 * cos(38 * u + 0.37 * j)) *
          (0.65 + 0.34 * sin(a)) *
          (1.04 - 0.023 * j);
        strip.color.setXYZ(idx, lum, lum * 0.91, lum * 0.98);
      }
    }
    strip.finish();
    const layer = scene.add("tissue", new T.Mesh(strip.g, paint));
    if (inspect) layer.userData.fibril = j;
    return strip;
  });
  if (!inspect) return;
  // Draw the actual selected triangles again at full opacity. The original
  // material fades with the rest of the cell. No recentering or scaling.
  const focus = bandMaterial();
  focus.color.setHex(0xff8d69);
  focus.emissive.setHex(0x391004);
  const unit = scene.add("sarcomere", new T.Mesh(new T.BufferGeometry(), focus));
  unit.visible = false;
  let last = "";
  return (target: string) => {
    if (target === last) return unit.visible;
    last = target;
    const band = stripeAt(target);
    unit.visible = !!band;
    if (!band) return false;
    const { row, column } = band;
    const strip = strips[row];
    unit.userData.fibril = row;
    for (const key of ["position", "normal", "uv", "color"])
      unit.geometry.setAttribute(key, strip.g.getAttribute(key));
    unit.geometry.setIndex(strip.g.index);
    const count = steps * arc * 6;
    unit.geometry.setDrawRange(column * count, count);
    unit.geometry.boundingSphere = null;
    const mid = (column * steps + steps / 2) * (arc + 1) + arc / 2;
    point.fromBufferAttribute(strip.points, mid);
    scene.group.userData.stripePoint = point;
    return true;
  };
}
