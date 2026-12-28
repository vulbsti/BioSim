import * as T from "three";
import { packedSurface } from "./packedSurface";
import { tissue, smooth, sin, cos, bump, sheet, pi, v3 } from "./tissue";
import type { Section } from "./cells";
import type { FlavorState } from "./flavorReplay";

let source: { airway: string; olfactory: string[] } | undefined;
let request: Promise<void> | undefined;
export const noseReady = () => !!source;
export const prepareNose = () =>
  (request ??= import("./nasalShell.json").then((data) => {
    source = data.default;
  }));

// Return independent meshes. A visitor can open a bulb section while the
// larger nasal section retains its fitted camera and surface materials.
export const nerveSurfaces = () => source!.olfactory.map((part) => packedSurface(part, 1));

export const nasalCast = () => packedSurface(source!.airway, 0);
export const panelZ = (open: number) => 57 - 113 * open;
// Inward-facing wall from a standardized air space. Open the medial
// side of that space from the nostril back toward the throat.
export function nasalPassage(s: Section, g: T.Group, ending?: (sheet: ReturnType<typeof pharynx>) => void) {
  const wall = nasalCast();
  const pos = wall.getAttribute("position"),
    idx = wall.index!;
  const color = new T.BufferAttribute(new Float32Array(3 * pos.count), 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const shade =
      0.99 +
      0.095 * sin(z * 0.61 + cos(y * 1.21)) +
      0.07 * sin(0.98 * y - 0.47 * z) -
      0.27 * smooth(4, 14, -x);
    const light = 0.27 * bump((z + 8) / 10) * smooth(-3, 7, y);
    color.setXYZ(i, shade + light, shade + 0.96 * light, shade + 0.29 * light);
  }
  wall.setAttribute("color", color);
  const wallEnd = pharynx(s, g, pos);
  ending?.(wallEnd);
  const tissues = [[] as number[], [] as number[]];
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i),
      b = idx.getX(i + 1),
      c = idx.getX(i + 2);
    const z = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
    const y = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    const upper = ((y - 10.4) / 7.1) ** 2 + ((z + 6) / 15.8) ** 2 < 1;
    tissues[Number(upper)].push(a, b, c);
  }
  const passage = tissue(0xc86461, "mucosa", 0.315, 1.5, 0.12);
  const patch = tissue(0xcb8549, "mucosa", 0.25, 2.2, 0.12);
  for (const [i, mat] of [passage, patch].entries()) {
    const surface = wall.clone().setIndex(tissues[i]);
    mat.side = T.FrontSide;
    s.add(i ? "smell" : "passage", new T.Mesh(surface, mat), g);
  }
  const cover = tissue(0xc77368, "mucosa", 0.4, 1.2, 0.081);
  cover.side = T.BackSide;
  const cut = { value: 0 };
  const on = cover.onBeforeCompile;
  cover.onBeforeCompile = (shader, renderer) => {
    on(shader, renderer);
    shader.uniforms.stopZ = cut;
    shader.fragmentShader =
      "uniform float stopZ;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
   if(posLocal.z>stopZ)discard;
   #include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.61,.35),smoothstep(-.9,0.,posLocal.z-stopZ));
   `,
      );
  };
  cover.customProgramCacheKey = () => "nasal-section";
  const septum = s.add("passage", new T.Mesh(wall, cover), g);
  septum.userData.septum = true;
  const nerves = nerveSurfaces().map((n, i) => {
    const m = tissue(i ? 0xffcc7a : 0xf1af77, "vessel", 0.43, 1.85, 0.075);
    const bundle = s.add("nerve", new T.Mesh(n, m), g);
    bundle.userData.reference = "FJ" + (4012 + i);
    return m;
  });
  return (f: Pick<FlavorState, "t" | "roof" | "smell">, open: number) => {
    cut.value = panelZ(open);
    septum.visible = open < 0.999;
    patch.emissive.set(0xffae33);
    patch.emissiveIntensity = f.roof * 0.71;
    for (const [i, m] of nerves.entries()) {
      m.emissive.set(0xffbf3f);
      m.emissiveIntensity = f.smell * (i ? 1 : 0.63) * (0.84 + 0.16 * sin(36 * f.t - i * 0.61));
    }
  };
}
// The air cast ends on a plane. Extend its actual rim down the
// posterior throat. Leave the medial side open for the cutaway.
function pharynx(s: Section, root: T.Group, p: T.BufferAttribute | T.InterleavedBufferAttribute) {
  const wall = pharynxWall(p);
  const mesh = s.add("throat", new T.Mesh(wall.g, tissue(0xc97468, "mucosa", 0.36, 1.1, 0.14)), root);
  mesh.userData.rim = wall.columns + 1;
  return wall;
}
export function pharynxWall(p: T.BufferAttribute | T.InterleavedBufferAttribute) {
  const rim: T.Vector3[] = [];
  for (let i = 0; i < p.count; i++)
    if (p.getZ(i) < -53.95 && p.getX(i) < -1.9) rim.push(v3().fromBufferAttribute(p, i));
  const angle = (q: T.Vector3) => Math.atan2(q.y + 22.5, -q.x - 6);
  rim.sort((a, b) => angle(a) - angle(b));
  const wall = sheet(80, rim.length - 1);
  for (let i = 0; i <= wall.rows; i++) {
    const u = i / wall.rows,
      t = Math.min(1, u / 0.46) * pi * 0.5;
    const down = Math.max(0, (u - 0.46) / 0.54);
    for (const [j, q] of rim.entries()) {
      const v = j / wall.columns;
      const k = i * rim.length + j;
      const depth = smooth(0.02, 0.54, u);
      const x = q.x * (1 + 0.43 * depth) + 0.55 * sin(8 * u + 17 * v) * depth;
      const y = -35 + (35 + q.y) * cos(t) - down * (38 + 7 * sin(pi * v));
      const z = -54 - (35 + q.y) * sin(t) + down * (14 + 4 * cos(v * 3)) - 1.3 * sin(11 * v) * depth;
      wall.points.setXYZ(k, x, y, z);
      const shade = (0.59 + 0.39 * cos(pi * v) ** 2) * (1 - 0.43 * down);
      wall.color.setXYZ(k, shade, shade * 0.93, shade * 0.91);
    }
  }
  wall.finish();
  return wall;
}
