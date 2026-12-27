import * as T from "three";
import { returnTime } from "./carbonStudy";
import type { BodyMeshes } from "./anatomy";
import type { InteriorScene } from "./tissue";
import { chamberCasts } from "./pump";
import { seatAorta, joinVessel } from "./heartJoints";
import { moveCast } from "../pulse/chambers";
import { circuitAtlas } from "./circuitNetwork";
import { detailsFor, picked } from "./explore";
import { atPhase, transport } from "../simulation/heart";
import { perfusion, wallsOn, stations, highlight } from "./vascular";
import { thighs } from "./trails";
import { circuitAt } from "./circuitStudy";
import { oxygenPath, circuitBeat } from "./circuitPath";

/** Subdued walls give the selected path its branches and opposite limb.
 * No motion is assigned to an untraced connection. Reuse the source
 * vertices and omit the walls drawn by the route itself. */
function circuitBranches(
  source: T.BufferGeometry,
  route: ReadonlySet<string>,
  warm: ReadonlyMap<string, boolean>,
) {
  const index = source.index;
  if (!index) return;
  const ranges = detailsFor(source).filter((d) => !route.has(d.id) && warm.has(d.id));
  const size = ranges.reduce((n, d) => n + d.count, 0);
  if (!size) return;
  const g = new T.BufferGeometry();
  const points = source.getAttribute("position");
  const colors = new Uint16Array(points.count * 2);
  const visible: typeof ranges = [];
  const faces = new Uint32Array(size);
  let first = 0;
  for (const range of ranges) {
    const { id, start, count } = range;
    const isRed = Number(warm.get(id));
    const number = visible.push({ ...range, start: first });
    for (let j = start; j < start + count; j++) {
      const v = index.getX(j);
      colors[v * 2] = isRed;
      colors[2 * v + 1] = number;
      faces[first++] = v;
    }
  }
  g.setAttribute("position", points);
  g.setAttribute("normal", source.getAttribute("normal"));
  g.userData.details = visible;
  g.setAttribute("rich", new T.BufferAttribute(colors, 2));
  g.setIndex(new T.BufferAttribute(faces, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { fade: { value: 0 }, chosen: { value: 0 } },
    vertexShader: `
  attribute vec2 rich;
  uniform float chosen;
  varying float selected;
  varying float red;
  varying vec3 normalHere,place,view;
  void main(){
   red=rich.x; selected=1.-step(.5,abs(chosen-rich.y)); place=position; normalHere=normalMatrix*normal;
   vec4 p=modelViewMatrix*vec4(position,1.);
   view=-p.xyz;
   gl_Position=projectionMatrix*p;
  }`,
    fragmentShader: `
  varying vec3 normalHere,place,view;
  varying float red;
  uniform float fade;
  varying float selected;
  void main(){
   vec3 n=normalize(normalHere);
   float rim=pow(1.-max(0.,dot(n,normalize(view))),2.);
   float light=max(0.,dot(n,normalize(vec3(-.42,.67,.71))));
   vec3 pigment=mix(vec3(.126,.38,.595),vec3(.72,.22,.13),red);
   vec3 c=pigment*(.59+.47*light)+vec3(.17,.17,.15)*rim;
   float torso=1.-smoothstep(128.,202.,abs(place.x));
   float opacity=fade*mix(.52,1.,torso)*(.68+.23*light+.14*rim);
   vec3 glow=mix(vec3(.23,.81,1.),vec3(1.,.49,.18),red);
   gl_FragColor=vec4(c+selected*glow*(.55+.52*rim),mix(opacity,1.,selected));
  }`,
  });
  const branches = new T.Mesh(g, material);
  branches.name = "branches";
  branches.renderOrder = 3;
  return branches;
}

export function oxygenCircuit(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing atlas for oxygen route");
  const group = new T.Group(),
    follow = new T.Vector3();
  const atlas = body;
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
  const branches: NonNullable<ReturnType<typeof circuitBranches>>[] = [];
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
      const onRoute = new Set(Object.values(path.tracks).flatMap((line) => line.parts));
      const warm = new Map(
        graph.segments.map((s) => [s.part, s.circuit === "arterial" || s.circuit === "pulmonary-venous"]),
      );
      for (const region of ["vessels", "veins"] as const) {
        const g = atlas.get(region)?.geometry;
        const m = g && circuitBranches(g, onRoute, warm);
        if (m) {
          branches.push(m);
          group.add(m);
        }
      }
      this.branches = circuitAtlas(
        graph,
        branches.flatMap((m) => detailsFor(m.geometry)),
      );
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
        mat.uniforms.nearHeart = { value: new T.Vector2() };
        mat.defines.CIRCUIT_FLOW = 1;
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
      const side = ray.intersectObjects<T.Mesh>(branches, false)[0];
      if (side?.faceIndex != null) {
        const id = picked(side.object.geometry, side.faceIndex)?.id;
        if (id && this.branches?.has(id)) return id;
      }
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
      for (const m of branches) {
        const u = m.material.uniforms;
        u.fade.value = target ? 0.082 : 0.48;
        u.chosen.value = target ? 1 + detailsFor(m.geometry).findIndex((detail) => detail.id === target) : 0;
      }
      for (const m of tubes) {
        const u = m.material.uniforms;
        // Use each inlet and outlet's own progress through this beat.
        const flow = transport(
          c,
          m.name === "artery"
            ? "aortic"
            : m.name === "pulmonary"
              ? "pulmonary"
              : m.name === "lung"
                ? "toLeft"
                : "toRight",
          phase,
        );
        u.nearHeart.value.set(flow.progress, Math.min(1, Math.sqrt(Math.abs(flow.flux) / 300)));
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
        const alpha =
          m.name === "skin"
            ? 0.09
            : m.name === "lung"
              ? id === "lung"
                ? 0.47
                : 0.33
              : id === "left" || id === "right"
                ? 0.24
                : 0.54;
        u.shell.value = target ? (target === m.name ? 0.51 : 0.046) : alpha;
        u.beat.value =
          (c.summary.endDiastolic.lv - atPhase(c.volume.lv, phase)) / Math.max(1, c.summary.strokeVolume);
        if (u.breath) u.breath.value = breath;
      }
    },
    dispose() {
      grain.dispose();
      for (const m of [...branches, ...tubes, ...chambers.values(), leg]) {
        m?.geometry.dispose();
        m?.material.dispose();
      }
      for (const m of contours) m.material.dispose();
    },
  };
}
