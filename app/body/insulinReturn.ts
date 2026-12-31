import * as T from "three";
import type { InteriorScene } from "./tissue";
import type { BodyMeshes } from "./anatomy";
import type { VesselGraph } from "../physical/vessel-flow";
import { fitWall } from "./wallSample";
import { wallModel } from "./wallWindow";
import { vessel } from "./circuitPath";
import { circuitBranches } from "./oxygenCircuit";
import { stations, perfusion, wallsOn, highlight } from "./vascular";
import { chamberCasts } from "./pump";
import { moveCast } from "../pulse/chambers";
import { joinVessel } from "./heartJoints";
import { atPhase } from "../simulation/heart";

type Corridor = "skin" | "portal" | "hepatic";
const partSite: Record<string, string> = {
  FJ2103: "thigh",
  FJ2102: "pelvis",
  FJ3484: "pelvis",
  FJ3465: "pelvis",
  FJ3659: "cava",
  FJ3441: "cava",
  FJ3655: "pancreas",
  FJ1853: "portal",
  FJ2415: "liver",
};
function progress(t: number, a: number, b: number) {
  return T.MathUtils.clamp((t - a) / (b - a), 0, 1);
}
// Compute the stops from the ends of the named vessels in this atlas.
// No segment spans the capillary bed in fat or the hepatic sinusoids.
export function insulinPaths(graph: VesselGraph) {
  const tracks = {
    skin: vessel(graph, "FJ2103", new T.Vector3(18.5, 714.8, -0.6)),
    portal: vessel(graph, "FJ3655", new T.Vector3(-31.4, 1114.9, 13.4)),
    hepatic: vessel(graph, "FJ2415", new T.Vector3(40.5, 1208.9, 66.3)),
  };
  const paths = stations(graph);
  const ids = new Map<string, Corridor>();
  const used = new Set<number>();
  for (const k of ["skin", "portal", "hepatic"] as const) {
    const { chain, parts } = tracks[k];
    for (const segment of chain) {
      const s = graph.segments[segment];
      if (s.away || s.circuit !== (k === "portal" ? "portal" : "venous") || !partSite[s.part])
        throw Error("Unexpected insulin return junction " + s.part);
      used.add(segment);
    }
    for (const id of parts) if (!ids.has(id)) ids.set(id, k);
  }
  const rim = (id: string) =>
    Math.min(
      ...paths
        .get(id)!
        .filter((l) => used.has(l.segment))
        .map((l) => l.base),
    );
  const femoral = rim("FJ2103"),
    cava = rim("FJ3465"),
    join = rim("FJ2415"),
    inlet = rim("FJ3655");
  const lerp = T.MathUtils.lerp;
  function position(t: number) {
    const shared = lerp(-join, 0, progress(t, 0.884, 0.965));
    const skin =
      t >= 0.884
        ? shared
        : t >= 0.646
          ? lerp(-cava, -join, progress(t, 0.646, 0.884))
          : t >= 0.44
            ? lerp(-femoral, -cava, progress(t, 0.44, 0.646))
            : lerp(-tracks.skin.length, -femoral, progress(t, 0.214, 0.44));
    const portal =
      t < 0.315
        ? lerp(-tracks.portal.length, -inlet, progress(t, 0.214, 0.315))
        : lerp(-inlet, 0, progress(t, 0.315, 0.44));
    const hepatic = t >= 0.884 ? shared : lerp(-tracks.hepatic.length, -join, progress(t, 0.646, 0.884));
    return { skin, portal, hepatic };
  }
  return { paths, tracks, ids, join, used, position };
}

// These are representative venous sections. Keep the atlas coordinates
// on the body and the separately enlarged cells in the windows.
function bloodSample(
  source: "skin" | "pancreas" | "shared",
  section: NonNullable<ReturnType<typeof fitWall>>,
) {
  const model = wallModel(section, source);
  const follow = new T.Vector3();
  return {
    group: model.group,
    follow,
    update: () => {},
    pick: model.pick,
    dispose: model.dispose,
    pose(t: number) {
      model.pose("", 1, 0.21 + 0.58 * t, false, 1);
      model.group.rotation.z = source === "pancreas" ? 1.31 : 1.84;
      model.cell.getWorldPosition(follow);
      if (source === "shared") follow.add(new T.Vector3(0.17, 0.1, 0));
      follow.multiplyScalar(0.91);
      follow.z = 0;
    },
  };
}
export function sharedBlood(body: BodyMeshes, graph: VesselGraph) {
  const profile =
    fitWall(body, graph, "FJ3441") ?? fitWall(body, graph, "FJ2103") ?? fitWall(body, graph, "FJ3484");
  if (profile) return bloodSample("shared", profile);
}
function bloodWindows(body: BodyMeshes, graph: VesselGraph) {
  const local = fitWall(body, graph, "FJ2103") ?? fitWall(body, graph, "FJ3484");
  const trunk = fitWall(body, graph, "FJ1853", true);
  if (!local || !trunk) return;
  const skin = bloodSample("skin", local),
    pancreas = bloodSample("pancreas", trunk);
  const shared = bloodSample("shared", fitWall(body, graph, "FJ3441") ?? local);
  return {
    sample(left: boolean, t: number) {
      const view = t >= 0.884 ? shared : left ? pancreas : skin;
      view.pose(
        t >= 0.884
          ? progress(t, 0.884, 1)
          : left
            ? t < 0.44
              ? progress(t, 0.214, 0.44)
              : progress(t, 0.646, 0.884)
            : progress(t, 0.214, 0.884),
      );
      return view;
    },
    dispose() {
      skin.dispose();
      pancreas.dispose();
      shared.dispose();
    },
  };
}

export function returnScene(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing atlas for the insulin routes");
  const group = new T.Group();
  const { grain, chambers } = chamberCasts(body.structures, group);
  for (const m of chambers.values()) m.name = "heart";
  const contours = (["skin", "lungs", "heart", "liver", "pancreas"] as const).map((region) => {
    const source = body.get(region)!;
    const m = source.material.clone();
    m.uniforms.tissueCells = source.material.uniforms.tissueCells;
    m.uniforms.workload.value = 0;
    m.uniforms.ghost.value = 0;
    m.uniforms.lungCut.value = 200;
    m.uniforms.skinHeat?.value.set(-1, 0, 0);
    m.transparent = true;
    m.depthWrite = false;
    m.side = T.FrontSide;
    const organ = new T.Mesh(source.geometry, m);
    organ.name = region;
    organ.renderOrder = region === "skin" ? 9 : region === "lungs" ? 8 : 6;
    group.add(organ);
    return organ;
  });
  const veins: { object: ReturnType<typeof perfusion>; key: Corridor; id: string }[] = [];
  const tissue: NonNullable<ReturnType<typeof circuitBranches>>[] = [];
  let samples: ReturnType<typeof bloodWindows>;
  let map: ReturnType<typeof insulinPaths> | undefined;
  let dock: (() => void) | undefined;
  const wallNames = new Set(["liver", "pancreas"]);
  return {
    group,
    connect(graph) {
      if (map) return;
      map = insulinPaths(graph);
      samples = bloodWindows(body, graph);
      group.userData.sample = samples?.sample;
      const route = new Set(map.ids.keys());
      const warm = new Map(
        graph.segments.map((s) => [s.part, s.circuit === "arterial" || s.circuit === "pulmonary-venous"]),
      );
      for (const name of ["vessels", "veins"] as const) {
        const g = body.get(name)?.geometry;
        const m = g && circuitBranches(g, route, warm);
        if (m) {
          tissue.push(m);
          group.add(m);
        }
      }
      for (const [id, key] of map.ids) {
        const geometry = wallsOn(map.paths, body.structures, [id], false, map.used);
        if (!geometry) continue;
        const m = perfusion(geometry, false, key === "skin" ? 62 : 25);
        m.name = partSite[id];
        m.userData.wall = id;
        m.material.defines.INSULIN_PATH = 1;
        m.material.uniforms.passage = { value: new T.Vector4() };
        m.material.uniforms.spanMm = { value: new T.Vector2(-map.tracks[key].length, 0) };
        group.add(m);
        veins.push({ object: m, id, key });
      }
      group.updateMatrixWorld(true);
      const channel = veins.find((m) => m.id === "FJ3441"),
        atrium = chambers.get("ra");
      if (channel && atrium) dock = joinVessel(channel.object.geometry, atrium, "toRight");
    },
    pick(ray) {
      const main = ray.intersectObjects([...veins.map((v) => v.object), ...chambers.values()], false)[0];
      if (main) return main.object.name;
      const organ = ray.intersectObjects(
        contours.filter((o) => wallNames.has(o.name)),
        false,
      )[0];
      return organ?.object.name;
    },
    update(_f, _dt, breath, target, _cut, t = 0.08, _delay, d) {
      const cycle = d?.pulse;
      if (!cycle || !map) return;
      const p = map.position(t);
      const { skin, portal, hepatic } = map.tracks;
      group.userData.skin =
        t < 0.884 ? skin.at(1 + p.skin / skin.length) : new T.Vector3(-15.4, 1269.2, 12.7);
      group.userData.gland =
        t < 0.44
          ? portal.at(1 + p.portal / portal.length)
          : t < 0.646
            ? new T.Vector3(-63, 1200, 51)
            : hepatic.at(1 + Math.min(-map.join, p.hepatic) / hepatic.length);
      const phase = (0.05 + 6 * t) % 1;
      for (const m of tissue) m.material.uniforms.fade.value = target ? 0.065 : 0.36;
      for (const { object: m, id, key } of veins) {
        const u = m.material.uniforms;
        const started = t >= (key === "hepatic" ? 0.646 : 0.214);
        const arrived = t >= (key === "portal" ? 0.44 : 0.965);
        const front = started ? (arrived ? 80 : p[key]) : -1900;
        const width = key === "skin" && id !== "FJ3441" ? 47 : 20;
        u.passage.value.set(front, width, +(key !== "skin"), id === "FJ3441" && t >= 0.884 ? -map.join : 100);
        u.sweep.value = t * 12;
        u.speed.value = started && !arrived ? 0.67 : 0.18;
        highlight(m.material, target === m.name, !!target && m.name !== target);
      }
      for (const [key, m] of chambers) {
        const right = key === "ra";
        const lit = right && (t >= 0.907 || target === "heart");
        moveCast(m, key, cycle, phase, lit);
        const alpha = target && target !== "heart" ? 0.082 : lit ? 1 : right ? 0.73 : 0.32;
        m.material.uniforms.alpha.value = alpha;
        m.material.transparent = alpha < 1;
        m.material.depthWrite = alpha === 1;
      }
      group.updateMatrixWorld(true);
      dock?.();
      for (const m of contours) {
        const u = m.material.uniforms;
        const base =
          m.name === "skin"
            ? 0.138
            : m.name === "lungs"
              ? 0.258
              : m.name === "heart"
                ? 0.17
                : m.name === "liver"
                  ? t >= 0.44 && t < 0.646
                    ? 0.53
                    : 0.29
                  : t < 0.44
                    ? 0.68
                    : 0.34;
        u.shell.value = target ? (target === m.name ? (m.name === "heart" ? 0.24 : 0.71) : 0.041) : base;
        u.beat.value =
          (cycle.summary.endDiastolic.lv - atPhase(cycle.volume.lv, phase)) /
          Math.max(1, cycle.summary.strokeVolume);
        if (u.breath) u.breath.value = breath;
      }
    },
    dispose() {
      samples?.dispose();
      grain.dispose();
      for (const m of [...tissue, ...veins.map((v) => v.object), ...chambers.values()]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (const m of contours) m.material.dispose();
    },
  };
}
