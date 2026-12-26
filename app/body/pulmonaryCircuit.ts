import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { chamberCasts } from "./pump";
import { moveCast } from "../pulse/chambers";
import type { VesselGraph } from "../physical/vessel-flow";
import { stations, wallsOn, perfusion, highlight } from "./vascular";
import { inspectWall, connectedWalls } from "./pulmonaryWall";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { neighbouringAirway } from "./bronchusOverlay";
import { lungFlowAt } from "./pulmonaryFlow";
import { lungPath, lungSide, lungTarget } from "./pulmonaryStudy";
import { joinVessel } from "./heartJoints";
import { type InteriorScene } from "./tissue";
import { atPhase } from "../simulation/heart";

type Mesh = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
// Group tributaries by the inlet they actually reach, including those
// which share a name but use different meshes at a junction.
export function lungTrees(graph: VesselGraph) {
  const paths = new Map<string, Set<string>>();
  const roots: string[] = [];
  const inlets: Record<string, string> = {
    FJ2925: "leftUpper",
    FJ2933: "leftUpper",
    FJ2944: "leftLower",
    FJ2955: "leftLower",
    FJ3020: "rightUpper",
    FJ3040: "rightLower",
  };
  for (const p of graph.segments) {
    const origin = p.parent === null ? p.part : roots[p.parent];
    roots.push(origin);
    if (!p.circuit.startsWith("pulmonary")) continue;
    const n = Number(p.part.slice(2));
    const id =
      p.circuit === "pulmonary-venous"
        ? inlets[origin]
        : n === 2966
          ? "trunk"
          : n < 2966
            ? "leftA"
            : "rightA";
    if (!id) continue;
    const entry = paths.get(id) ?? new Set<string>();
    entry.add(p.part);
    paths.set(id, entry);
  }
  return paths;
}

export function lungCircuit(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing pulmonary atlas");
  const group = new T.Group();
  let airway: ReturnType<typeof neighbouringAirway> | undefined;
  const { grain, chambers } = chamberCasts(body.structures, group, ["rv", "la"]);
  const rv = chambers.get("rv")!,
    la = chambers.get("la")!;
  for (const m of [rv, la]) {
    m.material.defines.LUNG_BLOOD = 1;
    m.material.uniforms.oxygen = { value: 1 };
  }
  const tubes: Mesh[] = [],
    join: (() => void)[] = [];
  const walls: ReturnType<typeof inspectWall>[] = [];
  let network: VesselGraph | undefined;
  let current: string | undefined;
  const tissues = (["heart", "lungs"] as const).map((id) => {
    const ref = body.get(id)!,
      mat = ref.material.clone();
    mat.uniforms.tissueCells = ref.material.uniforms.tissueCells;
    mat.side = T.FrontSide;
    if (id === "lungs") {
      mat.uniforms.fewer = { value: 0 };
      mat.fragmentShader =
        "uniform float fewer;\n" +
        mat.fragmentShader.replace("float kind=-1.;", "if(P.x*fewer>0.)alpha*=.21; float kind=-1.;");
    }
    const mesh = new T.Mesh(ref.geometry, mat);
    mesh.name = id;
    mesh.renderOrder = 4;
    group.add(mesh);
    return mesh;
  });
  group.updateMatrixWorld(true);
  // connect may run after the first frame when the graph arrives late.
  const rest = new Map([...chambers.values()].map((m) => [m, m.matrixWorld.clone().invert()]));
  return {
    group,
    connect(graph) {
      if (tubes.length) return;
      network = graph;
      const paths = stations(graph);
      for (const [name, ids] of lungTrees(graph)) {
        const g = wallsOn(paths, body.structures, [...ids], true);
        if (!g) continue;
        const trunk = name === "trunk",
          out = trunk || name.endsWith("A");
        const m = perfusion(g, !out, trunk ? 45 : 65);
        m.name = name;
        m.material.defines.LUNG_PATH = 1;
        m.material.uniforms.inflate = { value: 0 };
        m.userData.parts = g.userData.atlasPieces;
        const finder = inspectWall(m);
        walls.push(finder);
        group.add(finder.trace);
        if (trunk || !out) {
          const chamber = out ? rv : la;
          join.push(joinVessel(g, chamber, out ? "pulmonary" : "toLeft", rest.get(chamber)!));
        }
        tubes.push(m);
        group.add(m);
      }
    },
    pick(ray) {
      const opaque = tissues.filter((m) => m.material.uniforms.shell.value > 0.54);
      const shell = opaque.length ? ray.intersectObjects(opaque, false)[0] : undefined;
      const blood = ray.intersectObjects([rv, la], false)[0];
      let first = blood ? { distance: blood.distance, id: blood.object.name } : undefined;
      for (const wall of walls) {
        const hit = wall.hit(ray);
        if (hit && (!first || hit.distance < first.distance)) first = hit;
      }
      const neighbour = airway?.hit(ray);
      if (neighbour && (!first || neighbour.distance < first.distance)) first = neighbour;
      if (first && (!shell || shell.distance >= first.distance)) return first.id;
      if (shell?.object.name === "heart") return first?.id;
      const lung = ray.intersectObject(tissues[1], false)[0];
      if (lung) return lung.point.x < 0 ? "right" : "left";
      return first?.id;
    },
    update(f, _time, breath, target, opening, phase = 0.22, _late, study) {
      const c = study?.pulse;
      if (!c) return;
      if (study.airPair && !airway) airway = neighbouringAirway(body, group);
      airway?.update(study.airPair);
      const branch = pulmonaryBranch(target);
      const named = branch && branch.group !== "trunk";
      const air = !!study.airPair?.air;
      const key = air ? "air-" + target : target;
      if (network && key !== current) {
        current = key;
        const trace = connectedWalls(network, target);
        for (const wall of walls) wall.select(trace, air);
      }
      const flow = lungFlowAt(c, phase);
      for (const [id, m] of chambers) {
        moveCast(m, id, c, phase, target === id);
        const ghost = !lungPath(target, id);
        m.material.uniforms.alpha.value = ghost ? 0.085 : 1;
        m.material.uniforms.oxygen.value = Math.min(1, (id === "rv" ? f.venousContent : f.content) / 210);
        m.material.transparent = ghost;
        m.material.depthWrite = !ghost;
      }
      group.updateMatrixWorld(true);
      for (const link of join) link();
      for (const m of tubes) {
        const trunk = m.name === "trunk",
          out = trunk || m.name.endsWith("A");
        const v = trunk ? flow.valve : out ? flow.lungs : flow.returnFlow;
        const u = m.material.uniforms;
        u.sweep.value = v.progress;
        u.speed.value = Math.min(1, Math.sqrt(Math.abs(v.flux) / 245));
        u.oxygen.value = Math.min(1, (out ? f.venousContent : f.content) / 210);
        u.inflate.value = breath;
        highlight(m.material, target === m.name, !!named || !lungPath(target, m.name));
        if (named) u.alpha.value = branch.group === m.name ? 0.139 : 0.044;
      }
      for (const m of tissues) {
        const u = m.material.uniforms,
          heart = m.name === "heart";
        const end = heart ? (target ? 0.13 : 0.36) : lungTarget(target) ? 0.35 : 0.215;
        const alpha = end + (1 - end) * (1 - opening);
        u.shell.value = alpha;
        u.beat.value =
          (c.summary.endDiastolic.lv - atPhase(c.volume.lv, phase)) / Math.max(1, c.summary.strokeVolume);
        u.breath.value = breath;
        if (!heart) u.fewer.value = lungSide(target) === "right" ? 1 : lungSide(target) === "left" ? -1 : 0;
        m.material.transparent = alpha < 1;
        m.material.depthWrite = alpha === 1;
      }
    },
    dispose() {
      grain.dispose();
      airway?.dispose();
      for (const wall of walls) wall.dispose();
      for (const m of [...tubes, ...chambers.values()]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (const m of tissues) m.material.dispose();
    },
  };
}
