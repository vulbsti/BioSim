import * as T from "three";
import { portalVeinId } from "./insulinRoute";
import { returnTime } from "./carbonStudy";
import type { BodyMeshes } from "./anatomy";
import type { InteriorScene } from "./tissue";
import { chamberCasts } from "./pump";
import { seatAorta, joinVessel } from "./heartJoints";
import { moveCast } from "../pulse/chambers";
import { fitWall, type WallSample } from "./wallSample";
import type { VesselGraph } from "../physical/vessel-flow";
import { circuitAtlas } from "./circuitNetwork";
import { heartPaths } from "./heartPaths";
import { detailsFor, picked } from "./explore";
import { atPhase, transport } from "../simulation/heart";
import { perfusion, wallsOn, stations, highlight } from "./vascular";
import { thighs } from "./trails";
import { circuitAt } from "./circuitStudy";
import { oxygenPath, circuitBeat } from "./circuitPath";

/** Subdued walls give the selected path its branches and opposite limb.
 * No motion is assigned to an untraced connection. Reuse the source
 * vertices and omit the walls drawn by the route itself. */
export function circuitBranches(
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
    uniforms: {
      fade: { value: 0 },
      chosen: { value: 0 },
      closeWall: { value: 0 },
      slice: { value: new T.Vector4() },
      segment: { value: new T.Vector4() },
      direction: { value: new T.Vector4() },
    },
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
  uniform float fade,closeWall;
  uniform vec4 slice,segment,direction;
  varying float selected;
  void main(){
   vec3 n=normalize(normalHere);
   float rim=pow(1.-max(0.,dot(n,normalize(view))),2.);
   float light=max(0.,dot(n,normalize(vec3(-.42,.67,.71))));
   vec3 pigment=mix(vec3(.126,.38,.595),vec3(.72,.22,.13),red);
   vec3 c=pigment*(.59+.47*light)+vec3(.17,.17,.15)*rim;
   float torso=1.-smoothstep(128.,202.,abs(place.x));
   float opacity=fade*mix(.52,1.,torso)*(.68+.23*light+.14*rim);
   if(closeWall>.5){
     float farSide=smoothstep(.48,1.68,distance(place,slice.xyz)/slice.w);
     opacity*=1.-.935*farSide;
   }
   vec3 glow=mix(vec3(.23,.81,1.),vec3(1.,.49,.18),red);
   vec3 key=normalize(vec3(-.61,.47,.84));
   float glint=pow(max(0.,dot(n,normalize(key+normalize(view)))),28.);
   float fiber=sin(1.2*place.x+.28*place.y+.73*place.z+1.3*sin(.54*place.z));
   float variation=sin(dot(place,vec3(.47,.18,.25))+.61*fiber);
   vec3 deep=mix(vec3(.058,.19,.34),vec3(.466,.068,.051),red);
   vec3 wall=deep*(.48+.82*light+.105*fiber+.12*variation)+glow*(.24+.46*rim+.18*light)+vec3(.49,.52,.56)*glint;
   vec3 focus=mix(c+glow*(.38+.32*rim),wall,closeWall);
   if(selected>.5&&segment.w>0.){
      vec3 delta=place-segment.xyz;
      float along=dot(delta,direction.xyz);
      float edge=abs(along)/segment.w;
      float inside=1.-smoothstep(1.65,2.1,length(delta-along*direction.xyz)/direction.w);
      float band=(1.-smoothstep(.96,1.06,edge))*.33+.59*(1.-smoothstep(.0,.105,abs(1.-edge)));
      focus=mix(focus,vec3(1.,.83,.41)*(.64+.56*light),inside*band);
    }
    gl_FragColor=vec4(mix(c,focus,selected),mix(opacity,1.,selected));
  }`,
  });
  const branches = new T.Mesh(g, material);
  branches.name = "branches";
  branches.renderOrder = 3;
  return branches;
}

// Keep nearby tissue visible even when a selected branch is only a few
// millimetres across. Use the body vertices and original triangle ranges.
function nearbyTissue(body: BodyMeshes, bounds: T.Box3) {
  const pivot = bounds.getCenter(new T.Vector3());
  const radius = Math.max(55, bounds.getSize(new T.Vector3()).length() * 0.8);
  const box = bounds.clone().expandByScalar(radius * 0.83);
  const context: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  for (const key of [
    "bones",
    "muscle",
    "kidneys",
    "liver",
    "stomach",
    "pancreas",
    "gut",
    "brain",
    "airway",
  ] as const) {
    const source = body.get(key)?.geometry;
    if (!source?.index) continue;
    const pieces = detailsFor(source).filter((d) => d.bounds.intersectsBox(box));
    if (!pieces.length) continue;
    const index = new Uint32Array(pieces.reduce((n, p) => n + p.count, 0));
    let offset = 0;
    for (const p of pieces) {
      index.set(source.index.array.subarray(p.start, p.start + p.count), offset);
      offset += p.count;
    }
    const g = new T.BufferGeometry();
    for (const attribute of ["position", "normal"]) g.setAttribute(attribute, source.getAttribute(attribute));
    g.setIndex(new T.BufferAttribute(index, 1));
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        pivot: { value: pivot },
        radius: { value: radius },
        hue: {
          value:
            key === "muscle"
              ? new T.Vector3(0.58, 0.231, 0.17)
              : key === "bones"
                ? new T.Vector3(0.78, 0.688, 0.542)
                : new T.Vector3(0.68, 0.33, 0.24),
        },
        shell: { value: key === "muscle" ? 0.123 : key === "bones" ? 0.26 : 0.31 },
      },
      vertexShader: `
      varying vec3 p,n,eye;
      void main(){
        p=position;n=normalMatrix*normal;
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;eye=-v.xyz;
      }`,
      fragmentShader: `
      varying vec3 p,n,eye;
      uniform vec3 pivot,hue;
      uniform float radius,shell;
      void main(){
       vec3 v=normalize(eye),N=normalize(n);
       float lit=max(0.,dot(N,normalize(vec3(-.6,.62,.58))));
       float rim=pow(1.-clamp(dot(v,N),0.,1.),2.);
       float range=1.-smoothstep(.64,1.57,length(p-pivot)/radius);
       float strands=sin(p.x*1.31+.26*p.y+.81*p.z+.66*sin(dot(.22*p,vec3(1.,.46,.56))));
       vec3 tissue=hue*(.36+.57*lit+.15*rim+.064*strands)+vec3(.105,.123,.173)*rim;
       gl_FragColor=vec4(tissue,shell*range*(.49+.58*rim+.42*lit));
      }`,
    });
    const mesh = new T.Mesh(g, m);
    mesh.renderOrder = 1;
    mesh.name = "nearby-" + key;
    context.push(mesh);
  }
  return context;
}

// A direct link to a wall and the main circuit use exactly the same
// set of branches. Fit just the selected segment and reuse that result.
export function circuitWalls(body: BodyMeshes, graph: VesselGraph, route?: ReadonlySet<string>) {
  const main = route ?? new Set(Object.values(oxygenPath(graph).tracks).flatMap((t) => t.parts));
  const parts = (["vessels", "veins"] as const).flatMap((k) => {
    const m = body.get(k);
    return m ? detailsFor(m.geometry) : [];
  });
  // The oxygen tour draws its main trunks separately. In the whole body
  // these walls are touchable too. Keep the tour's contact list intact.
  const atlas = circuitAtlas(
    graph,
    parts.filter((d) => !main.has(d.id)),
  );
  const samples = new Map<string, WallSample | null>();
  const section = (id: string, portal = false) => {
    if (id === portalVeinId && !portal) return;
    if (!samples.has(id)) samples.set(id, fitWall(body, graph, id, portal) ?? null);
    return samples.get(id) ?? undefined;
  };
  for (const branch of atlas.values()) branch.section = (portal = false) => section(branch.id, portal);
  let walls: ReturnType<typeof heartPaths> | undefined;
  atlas.bodySection = (id) => {
    walls ??= heartPaths(graph, parts);
    const name = walls.get(id)?.name;
    if (!name) return;
    const cut = section(id);
    if (cut && cut.name !== name) return { ...cut, name };
    return cut;
  };
  return atlas;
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
  let around: ReturnType<typeof nearbyTissue> = [],
    lastWall = "";
  function releaseTissue() {
    for (const m of around) {
      group.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
    around = [];
  }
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
      this.branches = circuitWalls(atlas, graph, onRoute);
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
      const frame = study?.branchFrame ?? "";
      if (frame !== lastWall) {
        releaseTissue();
        lastWall = frame;
        const wall = frame && branches.flatMap((m) => detailsFor(m.geometry)).find((p) => p.id === frame);
        if (wall) {
          around = nearbyTissue(atlas, wall.bounds);
          for (const m of around) group.add(m);
          const center = wall.bounds.getCenter(new T.Vector3());
          const radius = Math.max(38, wall.bounds.getSize(new T.Vector3()).length() * 0.69);
          for (const m of branches) m.material.uniforms.slice.value.set(center.x, center.y, center.z, radius);
        }
      }
      follow.copy(path.point(t));
      const section = this.branches?.get(target)?.section?.();
      const drive = Math.min(1, Math.sqrt(Math.max(0, f.muscleFlow - 0.85) / 10));
      for (const m of branches) {
        const u = m.material.uniforms;
        if (section) {
          const { axis, center, half, radius } = section;
          u.segment.value.set(center.x, center.y, center.z, half);
          u.direction.value.set(axis.x, axis.y, axis.z, radius);
        } else u.segment.value.w = 0;
        u.closeWall.value = +!!frame;
        u.fade.value = target ? (frame ? 0.24 : 0.092) : 0.48;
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
      releaseTissue();
      grain.dispose();
      for (const m of [...branches, ...tubes, ...chambers.values(), leg]) {
        m?.geometry.dispose();
        m?.material.dispose();
      }
      for (const m of contours) m.material.dispose();
    },
  };
}
