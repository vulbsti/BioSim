import * as T from "three";
import { mouthSides, joinFeeders } from "./villusJunctions";
import { meeting, type Tributary } from "./villusDrain";
import { type Section, scatter, spot, biconcaveDisc } from "./cells";
import { noise, v3, smooth, sat, pi, sin, cos, min, tissue } from "./tissue";
import { villusLiquid, surfaceStream, fluidDrift } from "./villusLiquid";
import { edgePoint } from "./villusWall";
import { intestinalState } from "./intestine";
import type { Frame } from "./model";

// Continue each packet into a point on the rendered capillary loop.
// The two arcs join at the crown. Epithelium, interstitial space and
// plasma are distinct stages. Durations here only aid recognition.
export function destinationsOn(a: T.Curve<T.Vector3>, v: T.Curve<T.Vector3>) {
  const path = Array.from({ length: 221 }, (_, j) =>
    (j < 110 ? a : v).getPointAt(j < 110 ? j / 110 : (j - 110) / 110),
  );
  return Array.from({ length: 53 }, (_, i) => {
    const { p, n } = edgePoint(i, 1),
      cell = p.addScaledVector(n, -4);
    let best = 0;
    for (let j = 1; j < path.length; j++)
      if (cell.distanceToSquared(path[j]) < cell.distanceToSquared(path[best])) best = j;
    return best / 110;
  });
}
export function crossingPoint(start: { p: T.Vector3; n: T.Vector3 }, to: T.Vector3, t: number) {
  const cell = start.p.clone().addScaledVector(start.n, 10.7 - 14.82 * smooth(0.01, 0.574, t));
  return cell.lerp(to, smooth(0.55, 0.8, t));
}
export function fluidExchange(
  s: Section,
  a: T.Curve<T.Vector3>,
  v: T.Curve<T.Vector3>,
  branch?: Tributary,
  sideCell?: ReturnType<typeof feedingCell>,
) {
  const axis = v3(0, 1, 0);
  const lumen = villusLiquid(s);
  const endings = destinationsOn(a, v);
  const erythrocyte = biconcaveDisc(28, 22),
    face = erythrocyte.getAttribute("position");
  const tint = new T.BufferAttribute(new Float32Array(face.count * 3), 3);
  for (let i = 0; i < face.count; i++) {
    const r = face.getX(i) ** 2 + face.getZ(i) ** 2;
    const shade = 0.52 + 0.55 * smooth(0.03, 0.55, r);
    tint.setXYZ(i, shade, shade ** 2, shade ** 2);
  }
  erythrocyte.setAttribute("color", tint);
  const cellPaint = tissue(0xc82724, "fluid", 0.395, 1.81, 0.023);
  cellPaint.vertexColors = true;
  const red = scatter(s, "blood", erythrocyte, cellPaint, 53);
  const sugar = scatter(s, "uptake", new T.TorusGeometry(0.77, 0.234, 5, 6), spot(0xffce52, 0.53), 108);
  const water = scatter(s, "uptake", new T.SphereGeometry(1, 12, 8), spot(0x64d8ff, 0.36), 108);
  const amino = scatter(s, "uptake", new T.CapsuleGeometry(0.45, 0.83, 3, 7), spot(0xff805a, 0.44), 108);
  const food = tissue(0xffbd73, "morsel", 0.24, 1.42, 0.05);
  const carrier = scatter(s, "contents", new T.IcosahedronGeometry(1, 1), food, 38);
  const bloodPath = (u: number) => (u < 1 ? a : v);
  const locus = (u: number) => bloodPath(u).getPointAt(u < 1 ? u : u - 1);
  return (f: Frame, time: number, cut: number, tracing = false, plasma?: number) => {
    const state = intestinalState(f);
    lumen(state, time, cut);
    const pace = 0.064 + 0.047 * Math.sqrt(Math.max(0, f.gutFlow));
    const sample = Array.from({ length: 53 }, (_, i) => edgePoint(i, cut));
    for (let i = 0; i < 33; i++) {
      // A traced solute travels between erythrocytes. Keep one open
      // space in that moving train for the enlarged sample.
      const u =
        plasma === undefined
          ? ((2 * (i + 0.19 * sin(i * 2.83))) / 33 + time * pace) % 2
          : (1 + plasma + (2 * (i + 0.5 + 0.06 * sin(i * 2.83))) / 33) % 2;
      // The cell ahead of the sample enters from the side capillary.
      // Rejoin its original slot as it clears the turn into the return.
      const incoming = plasma !== undefined && i === 0 ? sideCell?.(u - 1) : undefined;
      const p = incoming?.p ?? locus(u);
      const direction = incoming?.direction ?? bloodPath(u).getTangentAt(u % 1);
      const q = new T.Quaternion().setFromUnitVectors(axis, direction);
      const squeeze = incoming?.squeeze ?? 0;
      const tilt = new T.Quaternion().setFromAxisAngle(
        v3(1, 0, 0),
        T.MathUtils.lerp(0.68 + 0.47 * sin(time + 8 * u + i), pi / 2, squeeze),
      );
      const e = new T.Euler().setFromQuaternion(q.multiply(tilt), "ZYX");
      const r = (u < 1 ? 1.6 : 1.84) * Math.min(1, u * 34, (2 - u) * 34);
      // Edge-on in the narrow passage. Preserve the volume of the
      // same biconcave mesh as it rounds out in the wider vessel.
      const radial = 1 - 0.35 * squeeze,
        thick = 1 + 0.28 * squeeze;
      red.put(p.x, p.y, p.z, r * radial, r * thick, r / (radial * thick), e.z, e.x, e.y);
    }
    // Alternate spaces in the moving column accept cells from a
    // neighbour. Leave the gap around the sample itself undisturbed.
    if (branch && plasma !== undefined) {
      for (let i = -10; i <= 14; i++) {
        if (!i) continue;
        const d = (plasma + (2 * i) / 33 - meeting) * v.getLength();
        if (d <= -branch.length || d >= branch.downstream) continue;
        const p = branch.location(d);
        const direction = branch
          .location(d + 0.08)
          .sub(branch.location(d - 0.08))
          .normalize();
        const q = new T.Quaternion().setFromUnitVectors(axis, direction);
        q.multiply(new T.Quaternion().setFromAxisAngle(v3(1, 0, 0), 0.52 + 0.4 * sin(i + 4 * time)));
        const e = new T.Euler().setFromQuaternion(q, "ZYX");
        const r = (1.57 + 0.16 * smooth(-3, 6, d)) * sat(min(branch.length + d, branch.downstream - d) / 5);
        red.put(p.x, p.y, p.z, r, r, r, e.z, e.x, e.y);
      }
    }
    red.end();
    const count = tracing ? 0 : Math.round(23 * state.flux);
    const share = state.uptake ? f.proteinUptake / state.uptake : 0;
    for (let i = 0; i < count; i++) {
      const t = (noise(i * 23) + time * 0.217) % 1;
      const k = 4 + Math.floor(noise(i + 8) * 45);
      // The packet joins the flow, then moves in the capillary's direction.
      const start = endings[k],
        to = locus(start);
      const p = crossingPoint(sample[k], to, t);
      if (t > 0.8) p.copy(locus(Math.min(1.999, start + (pace * (t - 0.8)) / 0.217)));
      const w = (0.95 + 0.39 * noise(i + 55)) * sat(9 * min(t, 1 - t));
      if (state.water)
        water.put(p.x, p.y, p.z, w * 0.76, w * (0.82 + 0.76 * sin(pi * t)), w * 0.73, t + i, 0.12, t * 6);
      else if (noise(i + 138) < share) amino.put(p.x, p.y, p.z, w, w, w, t * 6 + i, 0.35, t * 2);
      else sugar.put(p.x, p.y, p.z, w, w, w, t * 3 + i, 0.19 + 0.28 * sin(7 * t), 0.14 + (i % 3) * 0.16);
    }
    // Keep some dissolved material visible on the venous side.
    const n = tracing ? 0 : Math.round(7 * state.flux);
    for (let j = 0; j < n; j++) {
      const u = (j / n + time * pace) % 1;
      const p = v.getPointAt(u),
        r = 0.91 * sat(13 * min(u, 1 - u));
      p.z += 1.13;
      if (state.water) water.put(p.x, p.y, p.z, r, r * 1.43, r);
      else if (noise(j + 628) < share) amino.put(p.x, p.y, p.z, r, r, r, u * 6 + j, 0.23);
      else sugar.put(p.x, p.y, p.z, r, r, r, u * 8 + j, 0.38, 0.12);
    }
    sugar.end();
    amino.end();
    water.end();
    const circulating = state.visible ? Math.ceil(32 * state.load) : 0;
    food.color.set(state.water ? 0x91c9fb : 0xd08648);
    for (let i = 0; i < circulating; i++) {
      const v = 0.12 + 0.41 * noise(i * 5 + 9);
      const speed = 0.64 + 0.45 * smooth(0, 0.4, v);
      const u = (noise(i + 0.8) + (fluidDrift(time, state.source) * speed) / 23.1) % 1;
      const w = (0.38 + 0.94 * noise(i + 2)) * sat(14 * min(u, 1 - u));
      const p = surfaceStream(u, v + 0.03 * sin(42 * u + i));
      carrier.put(p.x, p.y, p.z + 1.7 + 2.8 * cos(25 * u + i), w, w * 1.46, w * 0.83, time + i, u, i);
    }
    carrier.end();
  };
}
// A single incoming capillary is enlarged where the glucose enters.
const exampleRow = 6;
function feedingCell(path: T.Curve<T.Vector3>, outlet: T.Curve<T.Vector3>, mouth: number) {
  const len = path.getLength(),
    total = outlet.getLength();
  const start = path.getPointAt(1 - 4.35 / len),
    centre = outlet.getPointAt(mouth),
    end = outlet.getPointAt(mouth + 4.35 / total);
  const bend = new T.QuadraticBezierCurve3(start, centre, end);
  function location(d: number) {
    if (d < -4.35) return path.getPointAt(sat(1 + d / len));
    if (d > 4.35) return outlet.getPointAt(mouth + d / total);
    return bend.getPoint((d + 4.35) / 8.7);
  }
  return (u: number) => {
    const d = (u - mouth) * total;
    if (d > 4.35) return;
    return {
      p: location(d),
      direction: location(d + 0.06)
        .sub(location(d - 0.06))
        .normalize(),
      squeeze: 1 - smooth(-1.67, 3.62, d),
    };
  };
}
// Cross branches open onto the inlet and outlet paths at matched
// heights. Interconnecting loops begin and end on those branches.
export function plexus(inlet: T.Curve<T.Vector3>, outlet: T.Curve<T.Vector3>) {
  function level(y: number, entry: boolean) {
    const curve = entry ? inlet : outlet;
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 18; i++) {
      const at = (lo + hi) / 2;
      const h = curve.getPointAt(at).y;
      if (h < y === entry) lo = at;
      else hi = at;
    }
    return (lo + hi) / 2;
  }
  let mouth = 0;
  const rows = Array.from({ length: 9 }, (_, i) => {
    const y = -39 + 8.32 * i;
    const u = level(y + 0.91 + cos(i * 7), false);
    if (i === exampleRow) mouth = u;
    const a = inlet.getPointAt(level(y - 1.7 + sin(i * 11), true)),
      b = outlet.getPointAt(u);
    const line = Array.from({ length: 10 }, (_, j) => {
      const t = j / 9,
        arc = sin(t * pi),
        p = a.clone().lerp(b, t);
      p.y +=
        arc * (i === exampleRow ? 0.25 : 1) * (1.24 * sin(4 * t * pi + i) + 2.05 * cos(2 * t * pi + i * 2));
      p.z += arc * (2.74 + 0.75 * sin(5 * t + i));
      return p;
    });
    return new T.CatmullRomCurve3(line);
  });
  const edges = rows.flatMap((path, i) =>
    i === rows.length - 1
      ? []
      : Array.from({ length: 3 }, (_, j) => {
          const u = 0.232 + 0.223 * j + noise(i + 8 * j) * 0.055,
            v = u + 0.105 * (noise(i * 2 + j * 7) - 0.5);
          const a = path.getPointAt(u),
            b = rows[i + 1].getPointAt(v);
          return new T.CatmullRomCurve3([
            a,
            a
              .clone()
              .lerp(b, 0.32)
              .add(v3(1.31 * sin(i + j), 0, 0.77)),
            a
              .clone()
              .lerp(b, 0.7)
              .add(v3(0.79 * cos(i + 2 * j), 0, 0.32)),
            b,
          ]);
        }),
  );
  return { rows, edges, mouth };
}
export function capillaries(s: Section, a: T.Curve<T.Vector3>, v: T.Curve<T.Vector3>) {
  const paths = plexus(a, v);
  const phase = { value: 0 };
  const tint = tissue(0xb93535, "vessel", 0.27, 1.1, 0.037),
    compile = tint.onBeforeCompile;
  tint.transparent = true;
  tint.depthWrite = false;
  tint.customProgramCacheKey = () => "villus-capillary-2";
  tint.onBeforeCompile = (shader, renderer) => {
    compile.call(tint, shader, renderer);
    shader.uniforms.transit = phase;
    shader.fragmentShader =
      "uniform float transit;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
     #include <color_fragment>
     float x=surfaceUV.x;
     float a=sin(22.*x-transit+2.5*sin(x*4.));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.017,.073),smoothstep(.0,.97,x));
     diffuseColor.rgb*=.88+.43*smoothstep(-.81,.6,a);
float meeting=max(1.-smoothstep(.0,.109,x),smoothstep(.891,1.,x));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.039,.072),meeting);
diffuseColor.a*=1.-.80*meeting;
   `,
      );
  };
  // The flow curves connect centre lines. The actual side branches
  // meet the translucent wall instead of continuing inside the blood.
  const up = a.getSpacedPoints(600),
    down = v.getSpacedPoints(600);
  function meet(g: T.TubeGeometry, trunk: T.Vector3[], radius: number, end: boolean) {
    const { tubularSegments: rows, radialSegments: sides, path } = g.parameters;
    const start = path.getPointAt(Number(end));
    const local = trunk.filter((p) => p.distanceToSquared(start) < 64);
    const pos = g.getAttribute("position");
    const idx = (j: number, i: number) => (end ? rows - i : i) * (sides + 1) + j;
    function distance(p: T.Vector3) {
      let near = Infinity;
      for (const q of local) near = min(near, p.distanceToSquared(q));
      return Math.sqrt(near) - radius;
    }
    for (let j = 0; j <= sides; j++) {
      const inner = v3(),
        outer = v3();
      let last = distance(inner.fromBufferAttribute(pos, idx(j, 0)));
      for (let i = 1; i <= rows / 2; i++) {
        const d = distance(outer.fromBufferAttribute(pos, idx(j, i)));
        if (d > 0) {
          inner.lerp(outer, -last / (d - last));
          // Spread the last few rings over the join, flush with the trunk.
          const to = Math.min(rows / 2, i + 2);
          outer.fromBufferAttribute(pos, idx(j, to));
          for (let k = 0; k < to; k++) {
            const at = inner.clone().lerp(outer, k / to);
            pos.setXYZ(idx(j, k), at.x, at.y, at.z);
          }
          break;
        }
        inner.copy(outer);
        last = d;
      }
    }
  }
  const feeders: T.TubeGeometry[] = [];
  const clear = tissue(0xb7485c, "vessel", 0.34, 1.8, 0.05);
  clear.transparent = true;
  clear.depthWrite = false;
  clear.opacity = 0.43;
  for (const [i, p] of paths.rows.entries()) {
    const showCell = i === exampleRow;
    const g = new T.TubeGeometry(p, 52, showCell ? 1.47 : 0.56 + 0.093 * sin(i), showCell ? 48 : mouthSides);
    meet(g, up, 2.08, false);
    meet(g, down, 2.8, true);
    g.computeVertexNormals();
    feeders.push(g);
    const vessel = s.add("blood", new T.Mesh(g, showCell ? clear : tint));
    vessel.userData.feeder = i + 1;
    vessel.renderOrder = 5;
  }
  const side = tissue(0xa0333b, "vessel", 0.31, 1.2, 0.045);
  const skin = paths.rows[exampleRow].getSpacedPoints(200);
  const connections: T.TubeGeometry[][] = [[], []];
  for (const [i, p] of paths.edges.entries()) {
    const tube = new T.TubeGeometry(p, 24, 0.385, 16);
    const source = Math.floor(i / 3);
    if (source === exampleRow || source + 1 === exampleRow) {
      meet(tube, skin, feeders[exampleRow].parameters.radius, source !== exampleRow);
      connections[Number(source === exampleRow)].push(tube);
    }
    const link = s.add("blood", new T.Mesh(tube, side));
    if (source === exampleRow || source + 1 === exampleRow)
      link.userData.adjoining = source === exampleRow ? "start" : "end";
  }
  const sample = feeders[exampleRow];
  connections.forEach((branches, k) =>
    joinFeeders(branches, [sample], sample.parameters.radialSegments, k === 1),
  );
  return {
    feeders,
    sideCell: feedingCell(paths.rows[exampleRow], v, paths.mouth),
    update(t: number) {
      phase.value = t;
    },
  };
}
