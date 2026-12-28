import * as T from "three";
import { mouthAt } from "./renalPapilla";
import { collectingWall, collectingFlow, ductCell, ductSize, ductLumen } from "./nephronDuct";
import { loopCell, loopWall, permeableTint } from "./loopWall";
import { filtrateSeconds, tintAt, tintLumen, tintOn } from "./filtrate";
import { pi, cos, sin, smooth, tissue, sheet, v3 } from "./tissue";
import type { Section } from "./cells";
import { type Point, current } from "./ducts";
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
  [68, -79, 1],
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
  if (duct) return ductSize(t);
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
  const ring = 24;
  const pieces = duct
    ? [{ name: "duct" as const, start: 0, end: last * mouthAt }]
    : tubularSites.map((name, i) => ({ name, start: [0, 10, 13, 18][i], end: [10, 13, 18, last][i] }));
  const clock = { value: -1 },
    signal = { value: 0 },
    site = { value: new T.Vector2(-10, -10) },
    immersed = { value: false };
  const sections = pieces.map(({ name, start, end }) => {
    const limb = name === "ascending" || name === "descending";
    const wall = limb
      ? loopWall(clock, immersed)
      : duct
        ? collectingWall(clock, signal, site)
        : epithelium(name);
    const arc = limb ? 64 : duct ? 60 : 26,
      rim = limb || duct ? 10 : 3;
    const g = sheet((end - start) * (limb ? 34 : duct ? 44 : 11), 2 * (arc + rim));
    const layer = limb ? new T.BufferAttribute(new Float32Array(g.points.count * 2), 2) : null;
    const radial = duct ? new T.BufferAttribute(new Float32Array(g.points.count), 1) : null;
    if (radial) {
      g.g.setAttribute("wallDepth", radial);
      tintOn(g.g, (i) => tintAt((mouthAt * Math.floor(i / (g.columns + 1))) / g.rows, true));
    }
    if (layer) {
      g.g.setAttribute("layer", layer);
      tintOn(g.g, (i) => tintAt((start + (Math.floor(i / (g.columns + 1)) * (end - start)) / g.rows) / last));
    }
    scene.add(name, new T.Mesh(g.g, wall));
    const outlet = duct ? collectingFlow(clock) : null;
    const stream = outlet ?? current(0x27738a, 0x92ecf2, 10, 0.23);
    if (!duct) {
      parts.add(wall);
      parts.add(stream.paint);
    }
    // Lay the fluid and the exposed wall on the very same cross sections.
    // Distance drives texture motion. Spline time drives the replay and
    // the hand-off to the next tissue. Independent frames left open seams.
    const tube = new T.TubeGeometry(
      new T.CatmullRomCurve3(path.points.slice(start, end + 1)),
      g.rows,
      1,
      ring,
    );

    if (!duct) {
      tintLumen(stream.paint, clock, false);
      permeableTint(stream.paint);
    }
    const core = scene.add(name, new T.Mesh(tube, stream.paint));
    if (!duct) core.renderOrder = 1;
    const { position, normal, uv } = tube.attributes;
    const centers = Array.from({ length: g.rows + 1 }, (_, i) => {
      const t = start + (i * (end - start)) / g.rows;
      const center = path.getPoint(t / last),
        d = path.getTangent(t / last);
      const left = v3(-d.y, d.x, 0).normalize(),
        out = d.clone().cross(left);
      const radius = profile(t, duct) * (duct ? ductLumen(t) - 0.016 : 0.607 + 0.18 * thinWall(t, duct));
      const m = Math.floor(t * 12),
        w = t * 12 - m;
      const arc = (sampled[m] + w * ((sampled[m + 1] ?? sampled[m]) - sampled[m])) / sampled[last * 12];
      for (let j = 0; j <= ring; j++) {
        const k = i * (ring + 1) + j;
        const theta = (2 * pi * j) / ring;
        const n = out.clone().multiplyScalar(cos(theta)).addScaledVector(left, sin(theta));
        normal.setXYZ(k, n.x, n.y, n.z);
        position.setXYZ(k, center.x + n.x * radius, center.y + n.y * radius, center.z + n.z * radius);
        uv.setXY(k, arc, j / ring);
      }
      return center;
    });
    tintOn(tube, (i) => tintAt((start + (Math.floor(i / (ring + 1)) * (end - start)) / g.rows) / last, duct));

    const base = position.array.slice();
    return { name, start, end, stream, outlet, g, base, core, centers, layer, radial, arc, rim };
  });
  let previous = -1,
    prevSize = -1;
  function update(opening: number, state: Water, dt: number, phase?: number, inside = false) {
    immersed.value = inside;
    signal.value = state.recovered > 0 ? state.surface : 0;
    clock.value = phase === undefined || state.filtered <= 0 || (duct && state.leaving <= 0) ? -1 : phase;
    const side = duct ? 0.83 + 0.17 * state.outflow : 0.89 + (0.11 * state.filtered) / 120;
    for (const { g, start, end, stream, outlet, core, base, centers, layer, radial, arc, rim } of sections) {
      core.visible = !inside;
      if (outlet) outlet.advance(dt, phase, state.outflow);
      else
        (phase === undefined ? stream.update : stream.seek)(
          phase === undefined ? dt : phase * filtrateSeconds,
          0.72,
          (1.6 * state.filtered) / 120,
        );
      if (previous === opening && prevSize === side) continue;
      const p = core.geometry.getAttribute("position");
      for (let i = 0; i <= g.rows; i++) {
        const t = start + ((end - start) * i) / g.rows,
          u = t / last;
        if (prevSize !== side) {
          const v = centers[i];
          const size = duct ? 1 + (side - 1) * smooth(0.19, 0.88, u) : side;
          for (let j = 0; j <= ring; j++) {
            const k = i * (ring + 1) + j;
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
        const angle = (duct ? 1.09 : 1.24) * opened;
        // Open the near edge where the final coil joins this duct.
        // A continuous rim here would put a wall across the incoming fluid.
        const join = duct ? 1.61 * (1 - smooth(2.3, 10.6, Math.abs(c.y - 28.1))) * opened : 0;
        const radius = profile(t, duct),
          thin = thinWall(t, duct);
        for (let j = 0; j <= g.columns; j++) {
          const back = arc + rim;
          const h = j <= arc ? j / arc : j <= back ? 1 : j <= back + arc ? 1 - (j - back) / arc : 0;
          const outer =
            j <= arc ? 0 : j <= back ? (j - arc) / rim : j <= back + arc ? 1 : 1 - (j - back - arc) / rim;
          const theta = angle + h * (2 * pi - 2 * angle - join);
          const cellX = t * (duct ? 4 : 2.54),
            cellY = theta * (duct ? 2.65 : 2.14);
          const dome = sin(pi * (cellX + 0.128 * sin(cellY * 2.11))) ** 2 * sin(pi * cellY) ** 2;
          const lining = duct ? ductLumen(t) : 0.634 + 0.18 * thin;
          const k = i * (g.columns + 1) + j;
          const cell = layer ? loopCell(t, theta, thin) : undefined;
          const fade = smooth(10, 10.3, t) * (1 - smooth(17.61, 18, t));
          const column = duct ? ductCell(t, theta) : undefined;
          const regular = column
            ? column.cap * (0.086 * outer - 0.036)
            : 0.048 * outer * dome * smooth(0, 0.4, t);
          const nucleus = cell ? cell.pad * (0.041 * outer - (0.054 + 0.092 * thin) * (1 - outer)) : regular;
          const r = radius * (lining + (1 - lining) * outer + regular + (nucleus - regular) * fade);
          const point = c
            .clone()
            .addScaledVector(left, r * sin(theta))
            .addScaledVector(out, r * cos(theta));
          const shade = (0.81 + 0.19 * outer) * (1 - 0.06 * cos(theta * 7 + u * 41));
          g.points.setXYZ(k, point.x, point.y, point.z);
          g.color.setXYZ(k, shade, shade, shade);
          if (column && radial) {
            radial.setX(k, outer);
            g.g.getAttribute("uv").setXY(k, column.x, column.y);
          } else if (layer && cell) {
            layer.setXY(k, outer, thin);
            g.g.getAttribute("uv").setXY(k, cell.x, cell.y);
          } else g.g.getAttribute("uv").setXY(k, cellX, cellY + outer);
        }
      }
      p.needsUpdate = true;
      if (previous !== opening) {
        g.g.getAttribute("uv").needsUpdate = true;
        if (layer) layer.needsUpdate = true;
        if (radial) radial.needsUpdate = true;
        g.finish();
      }
    }
    if (!duct && previous !== opening && opening === 0) {
      // Closed walls meet at a shared longitude. A cut face has no
      // area here and must not determine the normals at either edge.
      const n = v3(),
        adj = v3();
      for (const { g, arc } of sections) {
        const normals = g.g.getAttribute("normal") as T.BufferAttribute;
        for (let i = 0; i <= g.rows; i++) {
          const k = i * (g.columns + 1);
          n.fromBufferAttribute(normals, k + 1)
            .add(adj.fromBufferAttribute(normals, k + arc - 1))
            .normalize();
          normals.setXYZ(k, n.x, n.y, n.z);
          normals.setXYZ(k + arc, n.x, n.y, n.z);
        }
      }
      const first = sections[1].g,
        second = sections[2].g;
      const a = first.g.getAttribute("normal") as T.BufferAttribute,
        b = second.g.getAttribute("normal") as T.BufferAttribute;
      for (let j = 0; j <= sections[1].arc; j++) {
        const k = first.rows * (first.columns + 1) + j;
        n.fromBufferAttribute(a, k).add(adj.fromBufferAttribute(b, j)).normalize();
        a.setXYZ(k, n.x, n.y, n.z);
        b.setXYZ(j, n.x, n.y, n.z);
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
  return { path, update, mouth, site: site.value };
}
