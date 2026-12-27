import * as T from "three";
import { returnTime } from "./carbonStudy";
import type { BodyMeshes } from "./anatomy";
import type { InteriorScene } from "./tissue";
import { chamberCasts } from "./pump";
import { seatAorta, joinVessel } from "./heartJoints";
import { moveCast } from "../pulse/chambers";
import { atPhase } from "../simulation/heart";
import { perfusion, wallsOn, stations, highlight } from "./vascular";
import { thighs } from "./trails";
import { circuitAt } from "./circuitStudy";
import { oxygenPath, circuitBeat } from "./circuitPath";

export function oxygenCircuit(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing atlas for oxygen route");
  const group = new T.Group(),
    follow = new T.Vector3();
  const { grain, chambers } = chamberCasts(body.structures, group);
  for (const [key, m] of chambers) m.name = key[0] === "l" ? "left" : "right";
  const leg = thighs(body.structures, true);
  if (leg) group.add(leg);
  const contours = (["skin", "lungs", "heart"] as const).map((region) => {
    const source = body.get(region)!;
    const material = source.material.clone();
    material.uniforms.tissueCells = source.material.uniforms.tissueCells;
    material.uniforms.workload.value = 0;
    material.uniforms.ghost.value = 0;
    material.uniforms.lungCut.value = 200;
    material.uniforms.skinHeat?.value.set(-1, 0, 0);
    material.side = T.FrontSide;
    material.transparent = true;
    material.depthWrite = false;
    const m = new T.Mesh(source.geometry, material);
    m.name = region === "lungs" ? "lung" : region;
    m.renderOrder = region === "skin" ? 7 : 5;
    group.add(m);
    return m;
  });
  const tubes: ReturnType<typeof perfusion>[] = [];
  const seams: (() => void)[] = [];
  let path: ReturnType<typeof oxygenPath> | undefined;
  const assets = body.structures;
  return {
    group,
    follow,
    connect(graph) {
      if (path) return;
      const map = stations(graph);
      path = oxygenPath(graph);
      for (const [k, line] of Object.entries(path.tracks)) {
        const g = wallsOn(map, assets, line.parts);
        if (!g) continue;
        const m = perfusion(g, k === "artery" || k === "veinFromLung", 76);
        m.name = k === "trunk" ? "pulmonary" : k === "veinFromLung" ? "lung" : k;
        // Illuminate the wall near the magnified sample, without connecting
        // the gaps in the atlas with invented vessel geometry.
        const mat = m.material;
        mat.uniforms.cursor = { value: follow };
        mat.uniforms.inPassage = { value: 0 };
        mat.fragmentShader =
          "uniform vec3 cursor;uniform float inPassage;\n" +
          mat.fragmentShader.replace(
            "float fade=",
            `
       float front=1.-smoothstep(6.,46.,distance(pos,cursor));
       c+=inPassage*(.13*lit+vec3(1.,.82,.5)*front*(.63+.47*d));
       float fade=`,
          );
        group.add(m);
        tubes.push(m);
      }
      group.updateMatrixWorld(true);
      const lv = chambers.get("lv");
      if (lv) seams.push(seatAorta(lv));
      for (const [name, room, kind] of [
        ["pulmonary", "rv", "pulmonary"],
        ["lung", "la", "toLeft"],
        ["vein", "ra", "toRight"],
      ] as const) {
        const wall = tubes.find((m) => m.name === name),
          cast = chambers.get(room);
        if (wall && cast) seams.push(joinVessel(wall.geometry, cast, kind));
      }
    },
    pick(ray) {
      const h = ray.intersectObjects([...tubes, ...chambers.values()], false)[0];
      if (h) return h.object.name;
      if (leg && ray.intersectObject(leg, false).length) return "muscle";
      if (ray.intersectObject(contours[1], false).length) return "lung";
      return;
    },
    update(f, _, breath, target, __, t = 0, _delayed, study) {
      const c = study?.pulse;
      if (!c || !path) return;
      if (study?.carbonLoop) t = returnTime(t);
      const { id } = circuitAt(t);
      const phase = circuitBeat(c, t);
      follow.copy(path.point(t));
      const drive = Math.min(1, Math.sqrt(Math.max(0, f.muscleFlow - 0.85) / 10));
      for (const m of tubes) {
        const u = m.material.uniforms;
        u.sweep.value = t * 12;
        u.speed.value = (0.26 + 0.45 * drive) * (id === m.name ? 1.7 : 1);
        u.inPassage.value = +(id === m.name);
        const behind =
          !target && ((id === "left" && m.name === "pulmonary") || (id === "right" && m.name === "artery"));
        highlight(m.material, m.name === target, behind || (!!target && target !== m.name));
        if (behind) u.alpha.value = 0.26;
      }
      for (const [key, m] of chambers) {
        const reveal =
          !target &&
          (id === "left" || id === "right" || id === "pulmonary" || id === "lung") &&
          m.name !== id;
        const dim = reveal || (!!target && target !== m.name);
        moveCast(m, key, c, phase, m.name === (target || id));
        m.material.uniforms.alpha.value = reveal ? 0.28 : dim ? 0.11 : 1;
        m.material.transparent = dim;
        m.material.depthWrite = !dim;
      }
      group.updateMatrixWorld(true);
      for (const update of seams) update();
      if (leg) {
        const u = leg.material.uniforms;
        u.phase.value = t * 9;
        u.drive.value = drive;
        u.focus.value = +(id === "muscle" || target === "muscle");
        u.alpha.value = target && target !== "muscle" ? 0.115 : 0.89;
      }
      for (const m of contours) {
        const u = m.material.uniforms;
        const alpha = m.name === "skin" ? 0.09 : m.name === "lung" ? (id === "lung" ? 0.39 : 0.24) : 0.17;
        u.shell.value = target ? (target === m.name ? 0.51 : 0.046) : alpha;
        u.beat.value =
          (c.summary.endDiastolic.lv - atPhase(c.volume.lv, phase)) / Math.max(1, c.summary.strokeVolume);
        if (u.breath) u.breath.value = breath;
      }
    },
    dispose() {
      grain.dispose();
      for (const m of [...tubes, ...chambers.values(), leg]) {
        m?.geometry.dispose();
        m?.material.dispose();
      }
      for (const m of contours) m.material.dispose();
    },
  };
}
