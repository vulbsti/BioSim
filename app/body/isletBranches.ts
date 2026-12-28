import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { VesselGraph } from "../physical/vessel-flow";
import { locate, stations, wallIndex } from "./vascular";
import { type IsletOutlet, releaseAt, veinAt, trunkAt } from "./insulinRoute";
import { conduit } from "./ducts";
import { depthAt } from "./pancreaticSlice";
import { samples } from "./pancreasSites";
import { noise, tissue, v3, sat } from "./tissue";
import type { Section } from "./cells";

type Wall = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
type Sample = (typeof samples)[number];

// These local beds are illustrations. A contact on a displayed vessel
// anchors each end, without assigning a real islet or measured branch
// to this atlas. The enlarged examples share the model's gland signal.
function contact(walls: Wall[], p: T.Vector3, side: "artery" | "vein") {
  let at = v3(),
    closest = Infinity,
    wall!: Wall;
  const point = v3();
  for (const m of walls) {
    if (m.name !== side) continue;
    if (side === "vein" && (m.userData.branch === "FJ3641") !== p.x > 0) continue;
    const positions = m.geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i);
      // Keep the last bend of the inferior collector in view. The
      // centerline ends near x = -9, just under the neck.
      if (m.userData.branch === "FJ3646" && point.x > -15) continue;
      const d = point.distanceToSquared(p);
      if (d < closest) {
        closest = d;
        at.copy(point);
        wall = m;
      }
    }
  }
  return { at, wall };
}

export const sampleScale = (x: number) => 0.95 + 0.47 * noise(x);
export const sampleCenter = (x: number, y: number) => v3(x, y, depthAt(x) - 0.93);
export const sampleSignal = (release: number) => sat((release - 0.63) / 2.12);

// Tube x coordinates express progress, with zero at the islet. Blood
// arrives along a fine red inlet. Only the return can carry a gold wave.
function tube(path: T.Vector3[], radius: number, end: number, from: number, to: number) {
  const g = conduit(
    path.map((p) => p.toArray()),
    (u) => radius + (end - radius) * u,
    24,
    7,
  );
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, from + (to - from) * uv.getX(i));
  return g;
}
function bed(sample: Sample, walls: Wall[]) {
  const { x, y } = sample;
  const c = sampleCenter(x, y),
    scale = sampleScale(x);
  const a = contact(walls, c, "artery");
  const v = contact(walls, c, "vein");
  const angle = (noise(y + x) - 0.5) * 1.32;
  const plane = (s: number, t: number, z: number) =>
    c.clone().addScaledVector(v3(s, t, z).applyAxisAngle(v3(0, 0, 1), angle), scale);
  const start = plane(-1.6, 0.38, 0.37);
  const finish = plane(1.53, -0.45, 0.38);
  // Curve each small tributary along the exposed face before turning
  // back into the gland. Do not put insulin in the nearby duct.
  function approach(p: T.Vector3, to: T.Vector3, hand: number) {
    const dir = to.clone().sub(p);
    const normal = v3(-dir.y, dir.x, 0).normalize();
    const length = Math.min(1.7, dir.length() * 0.1) * hand;
    const steps = [p];
    for (const [f, w] of [
      [0.21, 0.56],
      [0.46, 1],
      [0.72, 0.16],
      [0.89, 0.32],
    ]) {
      const q = p
        .clone()
        .lerp(to, f)
        .addScaledVector(normal, w * length);
      // The neck turns round a notch at the lower edge.
      if (sample.id === "cluster-6") {
        q.x -= 2.4 * w;
        q.y += 1.65 * w;
      }
      const onFace = depthAt(q.x) - 1.7 + 1.36 * f;
      q.z = T.MathUtils.lerp(onFace, q.z, f * f);
      steps.push(q);
    }
    steps.push(to);
    return steps;
  }
  const lower = plane(-0.11, -0.49, 1.19),
    upper = plane(0.12, 1.22, 0.28);
  const artery = mergeGeometries([
    tube(approach(start, a.at, -1).reverse(), 0.34, 0.18, -1.32, -0.23),
    tube([start, plane(-1.22, -0.29, 0.88), plane(-0.86, -0.81, 1), lower], 0.18, 0.119, -0.23, 0),
    tube([start, plane(-1.1, 1.04, 0.52), plane(-0.43, 0.85, 1.04), upper], 0.14, 0.105, -0.23, 0),
  ]);
  const vein = mergeGeometries([
    tube([lower, plane(0.46, -0.26, 1.2), plane(1, -0.73, 0.88), finish], 0.119, 0.21, 0, 0.23),
    tube([upper, plane(0.82, 1.12, 0.27), plane(1.16, 0.53, 0.95), finish], 0.105, 0.18, 0, 0.23),
    tube(approach(finish, v.at, 1), 0.21, 0.41, 0.23, 1.39),
  ]);
  return { artery: { g: artery, ...a }, vein: { g: vein, ...v } };
}

type Playback = { value: T.Vector2 };
// The highlighted release crosses the small bed first and reaches the
// same vein sample as the full figure at veinAt. Time is a replay fraction.
const arrival = `
  uniform vec2 replayAt;
  float pulseAt(float at){
    float age=replayAt.x-at;
    return (1.-smoothstep(.002,.012,abs(age)))+.48*smoothstep(-.007,0.,age)*(1.-smoothstep(.012,.047,age));
  }
`;
function vesselPaint(
  vein: boolean,
  clock: { value: number },
  signal: { value: number },
  x: number,
  replayAt: Playback,
) {
  const paint = tissue(vein ? 0x61507e : 0x9d2630, "vessel", 0.36, 1.32, 0.031);
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => (vein ? "islet-out" : "islet-in");
  paint.onBeforeCompile = (s, r) => {
    base.call(paint, s, r);
    Object.assign(s.uniforms, {
      bedTime: clock,
      bedSignal: signal,
      replayAt,
      offsetPhase: { value: noise(x) * 6.28 },
    });
    s.fragmentShader =
      arrival +
      "uniform float bedTime,bedSignal,offsetPhase;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      float crest=pow(max(0.,.5+.5*cos(surfaceUV.x*5.8-bedTime*3.+offsetPhase)),3.);
      ${
        vein
          ? `
        float insulin=bedSignal*(.13+.87*crest);
        if(replayAt.x>=0.)insulin=bedSignal*pulseAt(mix(${releaseAt},${veinAt},surfaceUV.x/1.39));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.76,.74),min(1.,insulin));
        totalEmissiveRadiance+=vec3(.16,1.,.80)*insulin;
      `
          : `
        diffuseColor.rgb*=.86+.42*crest;
      `
      }
    `,
      );
  };
  return paint;
}
// Project a selected return onto the same centerline that drives flow
// on the whole body. Never light the other limb at a venous fork.
function collector(wall: Wall, clock: { value: number }, signal: { value: number }, replayAt: Playback) {
  const mat = wall.material,
    base = mat.onBeforeCompile;
  const p = wall.geometry.getAttribute("position");
  const route = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  wall.geometry.setAttribute("outflow", route);
  const phase = { value: 0 };
  mat.customProgramCacheKey = () => "pancreatic-outflow";
  mat.onBeforeCompile = (s, r) => {
    base.call(mat, s, r);
    Object.assign(s.uniforms, { bedTime: clock, bedSignal: signal, replayAt, offsetPhase: phase });
    s.vertexShader =
      "attribute vec2 outflow;varying vec2 drain;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ndrain=outflow;");
    s.fragmentShader =
      arrival +
      "varying vec2 drain;uniform float bedTime,bedSignal,offsetPhase;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      float crest=pow(max(0.,.5+.5*cos(1.39*5.8+drain.x*.29-bedTime*3.+offsetPhase)),3.);
      float wave=.15+.85*crest;
      if(replayAt.x>=0.)wave=pulseAt(mix(${veinAt},${trunkAt},drain.x/max(1.,-replayAt.y)));
      float insulin=bedSignal*wave*smoothstep(.1,.97,drain.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.76,.74),min(1.,insulin));
      totalEmissiveRadiance+=vec3(.16,1.,.80)*insulin;
    `,
      );
  };
  return (graph: VesselGraph, paths: ReturnType<typeof stations>) => {
    const line = paths.get(wall.userData.branch);
    if (!line?.length) return;
    const index = wallIndex(line),
      u = v3();
    const points = Array.from({ length: p.count }, (_, j) =>
      locate(u.fromBufferAttribute(p, j), line, index),
    );
    return (from?: T.Vector3, x = 0) => {
      if (!from) route.array.fill(0);
      else {
        const start = locate(from, line);
        const way = new Set<number>();
        for (
          let i: number | null = start.segment;
          i !== null && i >= 0 && !way.has(i);
          i = graph.segments[i].parent
        )
          way.add(i);
        phase.value = noise(x) * 6.28;
        for (let j = 0; j < points.length; j++) {
          const q = points[j],
            mm = q.mm - start.mm;
          route.setXY(j, Math.max(0, mm), way.has(q.segment) && mm >= -0.001 ? 1 : 0);
        }
      }
      route.needsUpdate = true;
    };
  };
}
export function isletBranches(s: Section, walls: Wall[], clock: { value: number }, group: Set<T.Material>) {
  const signal = { value: 0 };
  const replayAt = { value: new T.Vector2(-1, 0) };
  const outlets = new Map<string, IsletOutlet>();
  const collectors = new Map(
    walls.filter((w) => w.name === "vein").map((w) => [w, collector(w, clock, signal, replayAt)]),
  );
  const paths = new Map<string, { materials: Set<T.Material>; at: T.Vector3; wall: Wall; x: number }>();
  for (const sample of samples) {
    const route = new Set<T.Material>(),
      piece = bed(sample, walls);
    for (const side of ["artery", "vein"] as const) {
      const { g, wall, at } = piece[side];
      const paint = vesselPaint(side === "vein", clock, signal, sample.x, replayAt);
      const m = s.add(side, new T.Mesh(g, paint));
      m.userData = { islet: sample.id, contact: at, wall: wall.userData.branch };
      group.add(paint);
      route.add(paint);
      route.add(wall.material);
    }
    paths.set(sample.id, { materials: route, at: piece.vein.at, wall: piece.vein.wall, x: sample.x });
  }
  const routes = new Map<Wall, (from?: T.Vector3, x?: number) => void>();
  let last: string | undefined;
  return {
    connect(graph: VesselGraph) {
      const lines = stations(graph);
      outlets.clear();
      for (const [id, { wall, at }] of paths) {
        const line = lines.get(wall.userData.branch);
        if (line?.length) outlets.set(id, locate(at, line));
      }
      for (const [wall, prepare] of collectors) {
        const show = prepare(graph, lines);
        if (show) routes.set(wall, show);
      }
      last = undefined;
    },
    traceIslet(id: string, at: number) {
      const outlet = outlets.get(id);
      if (outlet) replayAt.value.set(at, outlet.mm);
      return outlet;
    },
    update(release: number, target: string) {
      replayAt.value.x = -1;
      signal.value = sampleSignal(release);
      const here = paths.get(target);
      if (last !== target) {
        const old = last && paths.get(last);
        if (old) routes.get(old.wall)?.();
        if (here) routes.get(here.wall)?.(here.at, here.x);
        last = target;
      }
      return target === "hormone" ? group : here?.materials;
    },
  };
}
