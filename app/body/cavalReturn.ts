import { renalVeins } from "./renalConnections";
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { smooth, type InteriorScene } from "./tissue";
import { transport } from "./beat";
import { chamberCasts } from "./pump";
import { moveCast } from "../pulse/chambers";
import { refine } from "../pulse/refine";
import { hepaticBranches } from "./hepaticBranches";
import { stations, alongRoute, perfusion, highlight } from "./vascular";
import { atPhase } from "../simulation/heart";

type Mesh = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
// Atlas boundaries are closed caps. Tuck them into the chamber and let the
// last few mm accompany its contraction. Always start from the same rest
// vertices when rewinding. Use the atrial shader's small twist as well.
function joinAtrium(g: T.BufferGeometry, ra: Mesh, upper: boolean) {
  const p = g.getAttribute("position"),
    rest = p.clone(),
    v = new T.Vector3(),
    q = new T.Vector3();
  const inv = ra.matrixWorld.clone().invert();
  const cuff: { i: number; w: number }[] = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const w = upper ? 1 - smooth(1354, 1375, y) : smooth(1246, 1267, y);
    if (w > 0) cuff.push({ i, w });
  }
  return () => {
    for (const { i, w } of cuff) {
      v.fromBufferAttribute(rest, i);
      q.copy(v);
      q.y += upper ? -8 : 8;
      q.applyMatrix4(inv);
      const turn = ra.material.uniforms.turn.value * q.z;
      const c = Math.cos(turn),
        s = Math.sin(turn);
      q.set(c * q.x - s * q.y, s * q.x + c * q.y, q.z).applyMatrix4(ra.matrixWorld);
      v.lerp(q, w);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
}

export function cavalReturn(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing atlas for venous return");
  const group = new T.Group();
  const { grain, chambers } = chamberCasts(body.structures, group, ["ra", "rv"]);
  group.updateMatrixWorld(true);
  const ra = chambers.get("ra")!;
  const current = new T.Vector2();
  ra.material.defines.INLET_CURRENT = 1;
  ra.material.uniforms.current = { value: current };
  const veins = new Map<string, Mesh>();
  const seams: (() => void)[] = [];
  function vein(key: string, name: string) {
    const g = refine(body!.structures.get(key)!);
    const p = g.getAttribute("position");
    g.setAttribute("station", new T.BufferAttribute(new Float32Array(p.count), 1));
    const mesh = perfusion(g, false, 50);
    if (key === "FJ3441" || key === "FJ3645") seams.push(joinAtrium(g, ra, key === "FJ3645"));
    if (key === "FJ3659") mesh.material.uniforms.lower.value = 1115;
    veins.set(key, mesh);
    mesh.name = name;
    group.add(mesh);
  }
  vein("FJ3441", "cava");
  vein("FJ3659", "cava");
  vein("FJ3645", "upper");
  for (const [id, tree] of hepaticBranches) if (tree === "hepatic") vein(id, "hepatic");
  for (const id of renalVeins) vein(id, id === "FJ3477" || id === "FJ3478" ? "left" : "right");
  let bottom = 1115;
  const surround = (["liver", "heart", "kidneys"] as const).map((id) => {
    const source = body.get(id)!;
    // Share texture volumes and geometry with the body. Isolate uniforms.
    const material = source.material.clone();
    material.uniforms.tissueCells = source.material.uniforms.tissueCells;
    material.side = T.FrontSide;
    const m = new T.Mesh(source.geometry, material);
    m.name = id;
    m.renderOrder = 5;
    group.add(m);
    return m;
  });
  const inside = [...veins.values(), ...chambers.values()];
  return {
    group,
    connect(graph) {
      const paths = stations(graph);
      const v = new T.Vector3();
      for (const [key, m] of veins) {
        const g = m.geometry,
          route = paths.get(key);
        if (!route?.length) continue;
        const p = g.attributes.position,
          d = g.attributes.station;
        for (let i = 0; i < p.count; i++) d.setX(i, alongRoute(v.fromBufferAttribute(p, i), route));
        d.needsUpdate = true;
        m.userData.mapped = true;
      }
    },
    pick(ray) {
      const hit = ray
        .intersectObjects(
          [
            ...inside.filter((m) => m.visible),
            ...surround.filter((m) => m.visible && m.material.uniforms.shell.value > 0.48),
          ],
          false,
        )
        .find((h) => h.point.y >= bottom);
      return hit?.object.name;
    },
    update(_f, _time, _breath, target, opening, phase = 0.72, _late, study) {
      const extended = !!study?.renalReturn;
      bottom = extended ? 1031 : 1115;
      const c = study?.pulse;
      const wave = c ? transport(c, "toRight", phase) : undefined;
      const speed = wave ? Math.min(1, Math.sqrt(Math.abs(wave.flux) / 240)) : 0;
      current.set(wave?.progress ?? 0, speed);
      for (const [key, m] of chambers) {
        if (c) moveCast(m, key, c, phase, key === target);
        const dim = !!target && key !== target;
        m.material.transparent = dim;
        m.material.depthWrite = !dim;
        m.material.uniforms.alpha.value = dim
          ? key === "ra" && ["cava", "upper"].includes(target)
            ? 0.44
            : 0.1
          : 1;
      }
      ra.updateWorldMatrix(true, false);
      for (const move of seams) move();
      for (const [key, m] of veins) {
        m.visible = extended || !renalVeins.includes(key);
        const u = m.material.uniforms;
        u.speed.value = m.userData.mapped ? speed : 0;
        u.sweep.value = wave?.progress ?? 0;
        highlight(m.material, m.name === target, !!target && m.name !== target);
        if (key === "FJ3659") {
          u.lower.value = bottom;
          m.material.transparent = true;
          m.material.depthWrite = false;
        }
        if (
          (m.name === "cava" && ["hepatic", "ra", "left", "right"].includes(target)) ||
          (m.name === "upper" && target === "ra")
        )
          u.alpha.value = 0.52;
      }
      for (const m of surround) {
        m.visible = extended || m.name !== "kidneys";
        const alpha =
          m.name === target
            ? 1
            : Math.min(
                1,
                (!!target ? 0.045 : m.name === "liver" ? 0.235 : 0.18) +
                  (1 - opening) * (target ? 0.22 : 0.87),
              );
        const u = m.material.uniforms;
        u.shell.value = alpha;
        u.beat.value = c
          ? (c.summary.endDiastolic.lv - atPhase(c.volume.lv, phase)) / Math.max(1, c.summary.strokeVolume)
          : 0;
        m.material.transparent = alpha < 1;
        m.material.depthWrite = alpha === 1;
      }
    },
    dispose() {
      grain.dispose();
      for (const m of inside) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (const m of surround) m.material.dispose();
    },
  };
}
