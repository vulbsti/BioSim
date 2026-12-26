import * as T from "three";
import { filtrateSeconds, tintAt, tintLumen, tintOn } from "./filtrate";
import { pi, cos, sin, smooth, tissue, sheet, v3 } from "./tissue";
import type { Section } from "./cells";
import { type Point, conduit, current } from "./ducts";
import type { waterState } from "./water";

const turns: Point[] = [
  [-30.32, 23.69, 1.53],
  [-26.3, 27.3, 1.97],
  [-21, 31, 2],
  [-22, 45, 2],
  [-13, 51, 3],
  [-4, 44, 5],
  [-7, 31, 3],
  [-16, 17, 1],
  [-24, 9, 2],
  [-20, -2, 3],
  [-14, -11, 1],
  [-14, -28, 0.4],
  [-10, -46, 1],
  [-1, -51, 2],
  [8, -45, 0],
  [9, -34, -0.5],
  [9, -20, 0],
  [5, -7, 1],
  [9, 6, 3],
  [19, 14, 1],
  [21, 22, 1],
  [13, 33, 3],
  [15, 46, 3],
  [25, 50, 5],
  [34, 43, 3],
  [32, 28, 2],
  [41, 22, 1],
  [49, 32, 1],
  [58, 34, 1],
  [67, 26, 1],
];
const collecting: Point[] = [
  [67, 55, 1],
  [67, 27, 1],
  [68, 10, 1],
  [67, -10, 1],
  [69, -33, 1],
  [68, -55, 1],
];
export const tubularSites = ["proximal", "descending", "ascending", "distal"] as const;
type NamedSegment = (typeof tubularSites)[number] | "duct";
type Water = ReturnType<typeof waterState>;

function epithelium(name: NamedSegment) {
  const rich = name === "proximal",
    thin = name === "descending";
  const m = tissue(
    rich ? 0xc57355 : thin ? 0xd99877 : name === "duct" ? 0xd99569 : 0xcb7c6d,
    "mucosa",
    0.39,
    0.84,
    0.082,
  );
  const patch = m.onBeforeCompile;
  m.customProgramCacheKey = () => "cuboidal-" + name;
  m.onBeforeCompile = (s, r) => {
    patch(s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `#include <roughnessmap_fragment>
  vec2 grid=surfaceUV+vec2(medium-.5,pores-.5)*.135;
  grid.x+=.128*sin(grid.y*2.11);
  vec2 cell=fract(grid)-.5;
  float border=smoothstep(.395,.52,max(abs(cell.x),abs(cell.y)));
  float nucleus=1.-smoothstep(.128,.265,length(cell*vec2(.84,1.22)));
  diffuseColor.rgb*=1.-.29*border-.13*length(cell);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.138,.042,.064),.68*nucleus);
  bumpHeight+=.21*nucleus-.35*border;
  ${rich ? "bumpHeight+=.13*sin(59.*surfaceUV.x+pores*5.);" : ""}
  `,
    );
  };
  return m;
}
// The thin region rounds the bend before the tall cells of the
// thick ascending limb. Preserve a continuous lumen across both seams.
function thinWall(t: number, duct: boolean) {
  return duct ? 0 : smooth(9, 10.7, t) * (1 - smooth(15, 16.35, t));
}
function profile(t: number, duct: boolean) {
  if (duct) return 8.2 + 0.73 * t;
  const thin = smooth(9, 11, t),
    thick = smooth(15, 17, t);
  return (
    (4.46 + 1.69 * smooth(0, 2, t) - 0.58 * smooth(5, 9, t) - 2.8 * thin + 2.53 * thick) *
    (1 + 0.027 * sin(5.3 * t) + 0.018 * cos(3.15 * t))
  );
}

export function transport(scene: Section, duct: boolean, parts: Set<T.Material>) {
  const pts = duct ? collecting : turns,
    last = pts.length - 1;
  const path = new T.CatmullRomCurve3(pts.map((v) => v3(...v)));
  path.arcLengthDivisions = 600;
  const sampled = path.getLengths(12 * last);
  const at = (i: number) => sampled[i * 12] / sampled[12 * last];
  const pieces = duct
    ? [{ name: "duct" as const, start: 0, end: last }]
    : tubularSites.map((name, i) => ({ name, start: [0, 10, 13, 18][i], end: [10, 13, 18, last][i] }));
  const clock = { value: -1 };
  const sections = pieces.map(({ name, start, end }) => {
    const wall = epithelium(name);
    const g = sheet((end - start) * (name === "ascending" || name === "descending" ? 30 : 11), 58);
    scene.add(name, new T.Mesh(g.g, wall));
    const stream = current(duct ? 0xab581e : 0x27738a, duct ? 0xffce62 : 0x92ecf2, duct ? 4 : 10, 0.23);
    if (!duct) {
      parts.add(wall);
      parts.add(stream.paint);
    }
    const a = at(start),
      b = at(end);
    const seg = Array.from(
      { length: (end - start) * 8 + 1 },
      (_, i) => path.getPoint((start + i / 8) / last).toArray() as Point,
    );
    const tube = conduit(
      seg,
      (u) => {
        const t = path.getUtoTmapping(a + u * (b - a), 0) * last;
        return profile(t, duct) * (0.607 + 0.18 * thinWall(t, duct));
      },
      g.rows,
      18,
    );
    const core = scene.add(name, new T.Mesh(tube, stream.paint));
    const uv = tube.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setX(i, a + uv.getX(i) * (b - a));
    tintOn(tube, (i) => tintAt(path.getUtoTmapping(Math.min(1, uv.getX(i)), 0), duct));
    tintLumen(stream.paint, clock, duct);
    const base = tube.attributes.position.array.slice();
    const centers = Array.from({ length: g.rows + 1 }, (_, i) => tube.parameters.path.getPointAt(i / g.rows));
    return { name, start, end, stream, g, base, core, centers };
  });
  let previous = -1,
    prevSize = -1;
  function update(opening: number, state: Water, dt: number, phase?: number) {
    clock.value = phase === undefined || state.filtered <= 0 || (duct && state.leaving <= 0) ? -1 : phase;
    const side = duct ? 0.4 + 0.64 * state.outflow : 0.89 + (0.11 * state.filtered) / 120;
    for (const { g, start, end, stream, core, base, centers } of sections) {
      (phase === undefined ? stream.update : stream.seek)(
        phase === undefined ? dt : phase * filtrateSeconds,
        duct ? 0.14 + 0.83 * state.outflow : 0.72,
        duct ? 2.3 * state.outflow : (1.6 * state.filtered) / 120,
      );
      if (previous === opening && prevSize === side) continue;
      const p = core.geometry.getAttribute("position");
      for (let i = 0; i <= g.rows; i++) {
        const t = start + ((end - start) * i) / g.rows,
          u = t / last;
        if (prevSize !== side) {
          const v = centers[i];
          const size = duct ? 1 + (side - 1) * smooth(0.19, 0.88, u) : side;
          for (let j = 0; j <= 18; j++) {
            const k = i * 19 + j;
            p.setXYZ(
              k,
              v.x + (base[3 * k] - v.x) * size,
              v.y + (base[3 * k + 1] - v.y) * size,
              v.z + (base[3 * k + 2] - v.z) * size,
            );
          }
        }
        if (previous === opening) continue;
        const c = path.getPoint(u),
          d = path.getTangent(u);
        const left = v3(-d.y, d.x, 0).normalize(),
          out = d.clone().cross(left);
        const opened = smooth(0, 0.18, opening * 1.18 - (duct ? 0.78 + 0.22 * u : 0.78 * u));
        const angle = 1.24 * opened;
        const radius = profile(t, duct),
          thin = thinWall(t, duct);
        for (let j = 0; j <= g.columns; j++) {
          const h = j <= 26 ? j / 26 : j <= 29 ? 1 : j <= 55 ? 1 - (j - 29) / 26 : 0;
          const outer = j <= 26 ? 0 : j <= 29 ? (j - 26) / 3 : j <= 55 ? 1 : 1 - (j - 55) / 3;
          const theta = angle + h * (2 * pi - 2 * angle);
          const cellX = t * (duct ? 4 : 2.54),
            cellY = theta * (duct ? 2.65 : 2.14);
          const dome = sin(pi * (cellX + 0.128 * sin(cellY * 2.11))) ** 2 * sin(pi * cellY) ** 2;
          const lining = 0.634 + 0.18 * thin;
          const r = radius * (lining + (1 - lining) * outer + 0.048 * outer * dome * smooth(0, 0.4, t));
          const point = c
            .clone()
            .addScaledVector(left, r * sin(theta))
            .addScaledVector(out, r * cos(theta));
          const k = i * 59 + j,
            shade = (0.81 + 0.19 * outer) * (1 - 0.06 * cos(theta * 7 + u * 41));
          g.points.setXYZ(k, point.x, point.y, point.z);
          g.color.setXYZ(k, shade, shade, shade);
          g.g.getAttribute("uv").setXY(k, cellX, cellY + outer);
        }
      }
      p.needsUpdate = true;
      if (previous !== opening) {
        g.g.getAttribute("uv").needsUpdate = true;
        g.finish();
      }
    }
    previous = opening;
    prevSize = side;
  }
  // Supply the geometry of the first open rim to the cup, including the
  // moving cut. The unfolded view can now share that boundary exactly.
  function mouth(toLocal: T.Matrix4) {
    const center = path.getPoint(0),
      d = path.getTangent(0);
    const left = v3(-d.y, d.x, 0).normalize(),
      out = d.clone().cross(left);
    const point = v3();
    return (opening: number, u: number, fluid: boolean) => {
      const half = 1.24 * smooth(0, 0.18, 1.18 * opening);
      const angle = half + u * (2 * pi - 2 * half);
      const r = profile(0, false) * (fluid ? 0.607 : 1);
      return point
        .copy(center)
        .addScaledVector(left, r * sin(angle))
        .addScaledVector(out, r * cos(angle))
        .applyMatrix4(toLocal);
    };
  }
  return { path, update, mouth };
}
