import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { refine } from "../pulse/refine";
import { type BodyMeshes } from "./anatomy";
import { type Section } from "./cells";
import { hepaticBranches, type Tree } from "./hepaticBranches";
import { stations, locate, wallIndex, connectedSegments } from "./vascular";
import { tipGeometry, type Branch } from "./arbor";
import { sat, v3 } from "./tissue";
import type { Frame } from "./model";

const pigment: Record<Tree, number> = {
  portal: 0x247c84,
  supply: 0xc5402d,
  hepatic: 0x495b99,
  ducts: 0xa8b448,
};
const light: Record<Tree, number> = {
  portal: 0x6ad6ba,
  supply: 0xff9c64,
  hepatic: 0x8b99f4,
  ducts: 0xcee86d,
};

type Segment = VesselGraph["segments"][number];
function portalTrunk(graph: VesselGraph, valid: Uint8Array) {
  return graph.segments.find((s, i) => s.part === "FJ1853" && valid[i] && s.parent === null && !s.away);
}
// The two directions meet at the same station. The portal trunk ends
// here and the lobar branches point away from the split.
function joinsTrunk(q: Segment, main: Segment) {
  return (
    q.parent === null &&
    q.away &&
    q.circuit === "portal" &&
    q.junction === "contact" &&
    q.points.slice(0, 3).every((x, k) => x === main.points[k])
  );
}

// Keep one endpoint through rotation, changes of time and sharing. Prefer
// a superficial tip on the viewer's right. A named branch can only point
// to one of its own connected downstream ends.
export function portalEnds(
  graph: VesselGraph,
  valid: Uint8Array,
  tips: readonly { at: T.Vector3; segment: number }[],
) {
  const ends = new Map<string, T.Vector3>(),
    main = portalTrunk(graph, valid);
  const front = v3(0.8, -0.55, 1);
  for (const { at, segment } of [...tips].sort((a, b) => b.at.dot(front) - a.at.dot(front))) {
    if (!ends.has("portal")) ends.set("portal", at);
    for (let j: number | null = segment; j !== null && valid[j]; j = graph.segments[j].parent) {
      const part = graph.segments[j].part;
      if (!ends.has(part)) ends.set(part, at);
      if (main && !ends.has(main.part) && joinsTrunk(graph.segments[j], main)) ends.set(main.part, at);
    }
  }
  return ends;
}

// Trace the actual parents of a selected segment. A neighbouring wall
// in the same atlas mesh can take a different route at a bifurcation.
function approach(graph: VesselGraph, valid: Uint8Array, id: string) {
  const { segments } = graph;
  const path = new Set<number>();
  if (!id.startsWith("FJ")) return path;
  let portal = false;
  const main = portalTrunk(graph, valid);
  for (const [i, s] of segments.entries()) {
    if (!valid[i] || s.part !== id) continue;
    for (let j: number | null = i; j !== null && !path.has(j); j = segments[j].parent) {
      path.add(j);
      const q = segments[j];
      if (main && joinsTrunk(q, main)) portal = true;
    }
  }
  if (portal && main)
    for (const [i, s] of segments.entries()) {
      if (
        valid[i] &&
        s.part === main.part &&
        !s.away &&
        (s === main || (s.parent !== null && path.has(s.parent)))
      )
        path.add(i);
    }
  return path;
}

// Show flow only on a branch with a centerline in the atlas graph.
// Co-located walls belong to different vessels and can run in
// opposite directions. Never project a vertex onto a nearby tree.
export function hepaticFlow(s: Section, body: BodyMeshes) {
  const elapsed = { value: 0 },
    sugar = { value: 0 },
    tint = { value: new T.Vector3(1, 0.528, 0.036) },
    beat = { value: 0 };
  const bottom = new T.Plane(v3(0, 1, 0), -1133);
  const routes = hepaticBranches.flatMap(([id, role]) => {
    const source = body.structures.get(id);
    if (!source) return [];
    const g = refine(source, 1),
      position = g.getAttribute("position");
    const path = new T.BufferAttribute(new Float32Array(position.count), 1);
    g.setAttribute("pathMm", path);
    const state = new T.BufferAttribute(new Float32Array(position.count * 2), 2);
    const segment = new Int32Array(position.count).fill(-1);
    g.setAttribute("routeState", state);
    const mat = new T.MeshStandardMaterial({ color: pigment[role], roughness: 0.32, side: T.DoubleSide });
    if (id === "FJ3079") mat.clippingPlanes = [bottom];
    mat.customProgramCacheKey = () => "liver-" + role;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        elapsed,
        sugar,
        tint,
        beat,
        accent: { value: new T.Color(light[role]) },
      });
      shader.vertexShader =
        "attribute float pathMm;attribute vec2 routeState;varying vec2 activePath;varying float mm;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nmm=pathMm;activePath=routeState;",
        );
      shader.fragmentShader =
        "varying vec2 activePath;uniform float elapsed,sugar,beat;uniform vec3 accent,tint;varying float mm;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
       #include <color_fragment>
       float enabled=smoothstep(.97,.999,activePath.x);
       float connected=enabled*smoothstep(.32,.92,activePath.y);
       diffuseColor.a=max(diffuseColor.a,.54*connected);
       vec3 hue=accent;
       float speed=elapsed*4.6;
       ${role === "supply" ? "speed=beat*6.283185;" : ""}
       ${role === "portal" ? "hue=mix(hue,tint,sugar);diffuseColor.rgb=mix(diffuseColor.rgb,tint*.38,sugar*.58*enabled);" : ""}
       float wave=pow(max(0.,.59+.41*cos(mm*.225-speed)),5.);
       diffuseColor.rgb+=hue*(.063+(.84+.22*connected)*wave*enabled);
${
  role === "portal"
    ? `
// A wider highlight shows the direction of delivery on a small screen.
// The registered trunk runs from about -52 mm to the first split at
// zero. Its two trees continue to positive stations. The sweep is a
// visual aid. Timing and spacing do not represent a measured bolus.
float behind=mod((elapsed*40.-41.)-mm+60.,226.)-60.;
float lead=smoothstep(-5.,0.,behind)*(1.-smoothstep(0.,34.,behind));
float streak=enabled*lead*sugar;
diffuseColor.rgb*=1.-.31*sugar*enabled;
diffuseColor.rgb+=tint*streak*2.25;
`
    : ""
}
      `,
        );
    };
    const branch = s.add(id, new T.Mesh(g, mat));
    branch.userData.tree = role;
    return [{ id, role, branch, position, path, state, segment }];
  });
  const extensions: T.Mesh[] = [];
  function grow(id: string, additions: Branch[], visit: (at: T.Vector3, mm: number, leaf: boolean) => void) {
    const route = routes.find((r) => r.id === id);
    if (!route) return;
    const { branch } = route;
    const geometry = tipGeometry(branch.geometry, additions, 1, "pathMm", visit);
    const count = geometry.getAttribute("position").count;
    const state = new T.BufferAttribute(new Float32Array(count * 2), 2);
    for (let i = 0; i < count; i++) state.setX(i, 1);
    geometry.setAttribute("routeState", state);
    // Share the registered material, even if a branch was selected before
    // the graph arrived. Don't re-register a faded paint as its default.
    const twigs = new T.Mesh(geometry, branch.material);
    twigs.name = id;
    twigs.userData.illustration = true;
    s.group.add(twigs);
    extensions.push(twigs);
  }
  function clear() {
    for (const mesh of extensions) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    extensions.length = 0;
  }
  const p = v3();
  let selected = "";
  let mark: ((target: string) => void) | undefined;
  function connect(graph: VesselGraph) {
    clear();
    const paths = stations(graph),
      valid = connectedSegments(graph);
    for (const { id, position, path, state, segment, branch } of routes) {
      const seq = paths.get(id);
      if (!seq?.length) continue;
      const index = wallIndex(seq);
      for (let j = 0; j < position.count; j++) {
        const spot = locate(p.fromBufferAttribute(position, j), seq, index);
        path.setX(j, spot.mm);
        segment[j] = spot.segment;
        state.setX(j, valid[spot.segment] ?? 0);
      }
      path.needsUpdate = state.needsUpdate = true;
      branch.userData.traced = true;
    }
    mark = (target) => {
      const path = approach(graph, valid, target);
      for (const { state, segment, branch } of routes) {
        if (!branch.userData.traced) continue;
        for (let j = 0; j < segment.length; j++) state.setY(j, path.has(segment[j]) ? 1 : 0);
        state.needsUpdate = true;
      }
    };
    if (selected) mark(selected);
    return valid;
  }
  function select(id: string) {
    if (selected === id) return;
    selected = id;
    mark?.(id);
  }
  function update(f: Frame, dt: number, protein = false) {
    elapsed.value += dt;
    beat.value = (beat.value + (dt * f.heartRate) / 60) % 100;
    tint.value.set(1, protein ? 0.193 : 0.528, protein ? 0.136 : 0.036);
    sugar.value = Math.sqrt(sat(protein ? f.proteinPortal / 69 : f.taggedPortal / 157));
  }
  return { routes, connect, select, grow, clear, update, sugar, tint, elapsed };
}
