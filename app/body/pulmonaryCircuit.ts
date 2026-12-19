import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { chamberCasts } from "./pump";
import { moveCast } from "../pulse/chambers";
import type { VesselGraph } from "../physical/vessel-flow";
import { stations, wallsOn, perfusion, highlight } from "./vascular";
import { lungFlowAt } from "./pulmonaryFlow";
import { lungPath, lungSide, lungTarget } from "./pulmonaryStudy";
import { smooth, v3, type InteriorScene } from "./tissue";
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

// Drive the last rings of each vein with the atrium. The stationary
// end blends into the lung tree over the next few millimetres. The
// trunk takes its motion from the other chamber in the same way.
function attach(g: T.BufferGeometry, room: Mesh, out: boolean, rest: T.Matrix4) {
  const p = g.attributes.position,
    s = g.attributes.station,
    base = p.clone(),
    q = v3(),
    v = v3();
  const cuff: { i: number; w: number }[] = [];
  for (let i = 0; i < p.count; i++) {
    const d = Math.abs(s.getX(i)),
      w = 1 - smooth(out ? 3 : 4, out ? 28 : 21, d);
    if (w > 0) cuff.push({ i, w });
  }
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 24;
  return () => {
    for (const { i, w } of cuff) {
      v.fromBufferAttribute(base, i);
      q.copy(v);
      if (out) {
        q.y -= 7;
        q.x -= 2;
      } else {
        q.x += q.x < 0 ? 9.8 : -6.3;
        q.z += 2.7;
      }
      q.applyMatrix4(rest);
      const t = room.material.uniforms.turn.value * q.z,
        c = Math.cos(t),
        s = Math.sin(t);
      q.set(q.x * c - q.y * s, q.x * s + q.y * c, q.z).applyMatrix4(room.matrixWorld);
      v.lerp(q, w);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
  };
}
export function lungCircuit(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing pulmonary atlas");
  const group = new T.Group();
  const { grain, chambers } = chamberCasts(body.structures, group, ["rv", "la"]);
  const rv = chambers.get("rv")!,
    la = chambers.get("la")!;
  for (const m of [rv, la]) {
    m.material.defines.LUNG_BLOOD = 1;
    m.material.uniforms.oxygen = { value: 1 };
  }
  const tubes: Mesh[] = [],
    join: (() => void)[] = [];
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
      const paths = stations(graph);
      for (const [name, ids] of lungTrees(graph)) {
        const g = wallsOn(paths, body.structures, [...ids]);
        if (!g) continue;
        const trunk = name === "trunk",
          out = trunk || name.endsWith("A");
        const m = perfusion(g, !out, trunk ? 45 : 65);
        m.name = name;
        m.material.defines.LUNG_PATH = 1;
        m.material.uniforms.inflate = { value: 0 };
        m.userData.parts = [...ids];
        if (trunk || !out) {
          const chamber = out ? rv : la;
          join.push(attach(g, chamber, out, rest.get(chamber)!));
        }
        tubes.push(m);
        group.add(m);
      }
    },
    pick(ray) {
      const shell = ray
        .intersectObjects(tissues, false)
        .find((h) => (h.object as Mesh).material.uniforms.shell.value > 0.54);
      const first = ray.intersectObjects([...tubes, rv, la], false)[0];
      if (first && (!shell || shell.distance >= first.distance)) return first.object.name;
      if (shell?.object.name === "heart") return first?.object.name;
      const lung = ray.intersectObject(tissues[1], false)[0];
      if (lung) return lung.point.x < 0 ? "right" : "left";
      return first?.object.name;
    },
    update(f, _time, breath, target, opening, phase = 0.22, _late, study) {
      const c = study?.pulse;
      if (!c) return;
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
        highlight(m.material, target === m.name, !lungPath(target, m.name));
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
      for (const m of [...tubes, ...chambers.values()]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (const m of tissues) m.material.dispose();
    },
  };
}
