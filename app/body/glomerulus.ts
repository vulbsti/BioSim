import * as T from "three";
import type { Frame } from "./model";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import { cos, sin, pi, smooth, diorama, tissue, sheet, type InteriorScene } from "./tissue";
import { packedSurface } from "./packedSurface";
import { filterBlood } from "./filterBlood";
import { podocytes } from "./glomerulusStudy";

let data: typeof import("./glomerulusAtlas.json") | undefined;
let pending: Promise<void> | undefined;
export const glomerulusReady = () => !!data;
export function prepareGlomerulus() {
  return (pending ??= import("./glomerulusAtlas.json").then((mod) => {
    data = mod.default;
  }));
}

function vessel(color: number, heart: { value: number }, direction: number) {
  const mat = tissue(color, "vessel", 0.34, 1.4, 0.12);
  const tissueShader = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "glomerular-blood";
  mat.onBeforeCompile = (s, r) => {
    tissueShader(s, r);
    s.uniforms.beat = heart;
    s.uniforms.way = { value: direction };
    s.fragmentShader =
      "uniform float beat,way;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    // A travelling pulse marks the two opposite directions at the vascular pole.
    // No measured flow field exists for the capillary bed.
    float pulse=.5+.5*cos(6.283185*(beat-way*length(posLocal)*.069));
    float light=pow(pulse,6.)*(.07+.52*abs(way));
    diffuseColor.rgb*=.87+light;
    diffuseColor.rgb+=vec3(.19,.084,.028)*light;
  `,
      );
  };
  return mat;
}

// Group faces by nearest reference cell. Keep normals continuous across the
// resulting regions so the unselected knot reads as a single vessel surface.
function patches(g: T.BufferGeometry, adjacent: string) {
  const map = unzlibSync(Uint8Array.from(atob(adjacent), (c) => c.charCodeAt(0)));
  const count = g.getAttribute("position").count;
  if (map.length !== count * 2) throw Error("Glomerulus index mismatch");
  const groups = podocytes.map(() => [] as number[]);
  const faces = g.getIndex()!;
  for (let i = 0; i < faces.count; i += 3) {
    const a = faces.getX(i),
      b = faces.getX(i + 1),
      c = faces.getX(i + 2);
    const x = map[a * 2],
      y = map[b * 2],
      z = map[c * 2];
    const near =
      x === y || x === z
        ? x
        : y === z
          ? y
          : [a, b, c].sort((p, q) => map[2 * p + 1] - map[2 * q + 1]).map((p) => map[2 * p])[0];
    groups[near - 1].push(a, b, c);
  }
  return groups.map((f) => {
    const patch = new T.BufferGeometry();
    for (const attr of ["position", "normal"]) patch.setAttribute(attr, g.getAttribute(attr));
    patch.setIndex(f);
    return patch;
  });
}

function clearFluid(drain: { value: number }) {
  const mat = tissue(0x64bdcd, "fluid", 0.21, 0.6, 0.045);
  mat.transparent = true;
  mat.opacity = 0.74;
  mat.depthWrite = false;
  const layer = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "filtration";
  mat.onBeforeCompile = (s, r) => {
    layer(s, r);
    s.uniforms.drain = drain;
    s.fragmentShader =
      "uniform float drain;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     #include <roughnessmap_fragment>
     float h=surfaceUV.x,arc=surfaceUV.y*6.283185;
     float u=h*4.3-drain+.23*medium+.26*sin(4.*arc+5.*h)+.21*sin(9.*arc-h*4.);
     float glint=pow(.5+.5*cos(6.283185*u),7.);
     float tail=smoothstep(.54,.91,h);
     diffuseColor.rgb+=glint*vec3(.16,.28,.34)+tail*vec3(.012,.078,.09);
     diffuseColor.a*=.64+.35*glint+.22*tail;
   `,
      );
  };
  return mat;
}

// An illustrated cup wraps the atlas. The cut edge runs from the paired
// blood vessels down to a continuous, hollow outlet at the opposite pole.
type Mouth = (cut: number, u: number, fluid: boolean) => T.Vector3;
function capsule(scene: ReturnType<typeof diorama>, drain: { value: number }, mouth?: Mouth) {
  const rows = 83,
    cols = 104;
  const outside = sheet(rows, cols),
    fluid = sheet(rows, cols);
  const edges = [sheet(rows, 9), sheet(rows, 9)];
  scene.add("cup", new T.Mesh(outside.g, tissue(0xc58169, "mucosa", 0.45, 0.56, 0.29)));
  for (const lip of edges) scene.add("cup", new T.Mesh(lip.g, tissue(0xe4b07e, "edge", 0.4, 0.97)));
  const water = scene.add("fluid", new T.Mesh(fluid.g, clearFluid(drain)));
  water.renderOrder = 1;
  let prev = -1;
  return (cut: number) => {
    if (cut === prev) return;
    prev = cut;
    const width = pi * 0.495 * cut;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        v = Math.min(t / 0.82, 1),
        out = Math.max(0, (t - 0.82) / 0.18);
      const theta = 0.4 + 2.52 * v,
        radius = 29.4 * sin(theta) - 1.23 * smooth(0.82, 1, v),
        top = 1 - smooth(0, 0.3, v);
      const cx = -3.2 * top + 8 * out * out,
        cy = 29.4 * cos(theta) - 9.8 * out,
        cz = 8.6 * top + 2.1 * out;
      const a = width * (0.93 + 0.035 * sin(theta * 4) + 0.1 * top - 0.43 * out);
      for (let j = 0; j <= cols; j++) {
        const u = j / cols,
          b = a + u * (2 * pi - a * 2);
        const ripple =
          (0.56 * sin(5 * b + theta * 4) + 0.36 * sin(9 * b - theta * 6) + 0.17 * cos(22 * b + theta * 2)) *
          (1 - 0.74 * out);
        const dx = sin(b),
          dz = cos(b),
          k = i * (cols + 1) + j;
        const r = radius + ripple;
        let x = cx + r * dx,
          z = cz + r * dz,
          y = cy + 0.45 * cos(b * 5 + theta) + out * dx * 3.6;
        const space = 1.12 + 0.32 * sin(theta * 4 + b * 6) + 0.025 * cos(b * 23 + v * 40);
        let fx = x - space * dx,
          fy = y - 0.32 * cos(theta),
          fz = z - space * dz;
        if (mouth && out > 0) {
          const w = smooth(0.03, 1, out);
          // Keep the centreline moving smoothly toward the proximal coil.
          const offsetX = cx - 8,
            offsetY = cy - (29.4 * cos(2.92) - 9.8),
            offsetZ = cz - 2.1;
          const wall = mouth(cut, u, false);
          x += w * (wall.x + offsetX - x);
          y += w * (wall.y + offsetY - y);
          z += w * (wall.z + offsetZ - z);
          const stream = mouth(cut, u, true);
          fx += w * (stream.x + offsetX - fx);
          fy += w * (stream.y + offsetY - fy);
          fz += w * (stream.z + offsetZ - fz);
        }
        outside.points.setXYZ(k, x, y, z);
        const tone = 0.91 + 0.075 * sin(b * 19 + v * 7) + 0.071 * cos(b * 7 + v * 14);
        outside.color.setXYZ(k, tone, tone, tone);
        fluid.points.setXYZ(k, fx, fy, fz);
        if (j === 0 || j === cols) {
          const lip = edges[j === 0 ? 0 : 1];
          for (let n = 0; n <= lip.columns; n++) {
            const l = i * (lip.columns + 1) + n;
            const rot = (2 * pi * n) / lip.columns;
            const w = 0.78 * cos(rot),
              h = 0.75 * sin(rot);
            lip.points.setXYZ(l, x + dx * w + dz * h, y, z + dz * w - dx * h);
          }
        }
      }
    }
    for (const part of [outside, fluid, ...edges]) part.finish();
  };
}

export function mountFilter(scene: ReturnType<typeof diorama>, mouth?: Mouth) {
  if (!data) throw Error("Load the reference before opening a glomerulus");
  const atlas = new T.Group();
  atlas.rotation.y = -1.42;
  scene.group.add(atlas);
  const pulse = { value: 0.21 },
    drain = { value: 0 };
  const cells = new Set<T.Material>(),
    loops = new Set<T.Material>();
  const vessels = [] as ReturnType<typeof filterBlood>[];
  for (const [name, encoded, dir, color] of [
    ["inlet", data.inlet, -1, 0xd9503a],
    ["exit", data.exit, 1, 0xb32d3c],
  ] as const) {
    const wall = scene.add(name, new T.Mesh(packedSurface(encoded, 0), vessel(color, pulse, dir)), atlas);
    vessels.push(filterBlood(scene, atlas, name, wall.geometry, wall.material));
  }
  const bed = packedSurface(data.bed, 0);
  patches(bed, data.adjacent).forEach((g, i) => {
    const mat = vessel(0xb5373a, pulse, 0);
    loops.add(mat);
    scene.add("loop-" + (i + 1), new T.Mesh(g, mat), atlas);
  });
  data.cells.forEach((cell, i) => {
    const mat = tissue([0x9d739f, 0xa47cad, 0xab81a8, 0x906f9e][i % 4], "vessel", 0.4, 1.3, 0.19);
    cells.add(mat);
    scene.add("cell-" + (i + 1), new T.Mesh(packedSurface(cell, 0), mat), atlas);
  });
  const open = capsule(scene, drain, mouth);
  let selected = "";
  return (f: Frame, dt: number, target: string, opening: number, heldSeconds?: number) => {
    const delta = heldSeconds ?? dt;
    pulse.value = (heldSeconds === undefined ? pulse.value : 0) + (delta * f.heartRate) / 60;
    drain.value = (heldSeconds === undefined ? drain.value : 0) + (delta * f.gfr) / 138;
    open(opening);
    for (const show of vessels) show(pulse.value, opening);
    if (selected === target) return;
    selected = target;
    if (!mouth) scene.focus(target, target === "loops" ? loops : target === "cells" ? cells : undefined);
    // A back-facing cell can be behind dozens of vessel surfaces.
    for (const m of cells) if (m.transparent) m.opacity = 0.067;
    for (const m of loops) if (m.transparent) m.opacity = 0.026;
  };
}
export function glomerulusScene(): InteriorScene {
  const scene = diorama(),
    update = mountFilter(scene);
  return {
    ...scene,
    update(f, dt, _b, target, opening) {
      update(f, dt, target, opening);
    },
  };
}
