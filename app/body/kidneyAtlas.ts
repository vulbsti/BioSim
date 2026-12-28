import * as T from "three";
import { diorama, tissue, type InteriorScene } from "./tissue";
import { waterState, kidneyBranch } from "./water";
import { joinRenal, renalFace, toPelvis, collectingPass } from "./renalCut";
import { packedSurface } from "./packedSurface";

let atlas: Record<string, string> | undefined;
let pending: Promise<void> | undefined;
let fallback = false;
export const renalReady = () => !!atlas || fallback;
export const renalIllustration = () => fallback;
export function prepareKidneys() {
  return (pending ??= import("./kidneyAtlas.json")
    .then((data) => {
      atlas = data.default;
    })
    .catch(() => {
      fallback = true;
    }));
}

type Material = T.MeshStandardMaterial;
type Paint = "coat" | "flesh" | "column" | "stripe" | "cup" | "pipe" | "artery";
type Time = {
  drainage: { value: number };
  flow: { value: number };
  travel: { value: number };
  beat: { value: number };
};
const color: Record<Paint, number> = {
  coat: 0x77292a,
  flesh: 0xa2392c,
  column: 0x8a332c,
  stripe: 0xe5916c,
  cup: 0xf4c895,
  pipe: 0xd59467,
  artery: 0xa32126,
};
function paint(kind: Paint, t: Time, tip?: T.Vector3, offset = { value: 0 }) {
  const collect = kind === "cup" || kind === "pipe",
    stripe = kind === "stripe";
  const m = tissue(
    color[kind],
    "vessel",
    collect ? 0.33 : kind === "coat" ? 0.36 : 0.51,
    kind === "coat" ? 0.45 : 1.14,
    collect ? 0.065 : 0.095,
  );
  const patch = m.onBeforeCompile;
  // Reuse the surface coordinate across both sides of each join. In
  // the selected route a single broad wash replaces the periodic glow.
  const band = `
   if(drainage>=0.){
     float reached=drainage-${stripe ? "(.17-.17*min(1.,radius/18.))" : "arrival"};
     reached+=(pores-.5)*.01+(medium-.5)*.016;
     float front=smoothstep(-.042,.002,reached)*(1.-smoothstep(.021,.15,reached));
     float rim=1.-smoothstep(.006,.032,abs(reached-.009));
     float strength=(.73+.4*flow)*step(.0001,flow)*step(.26,opacity);
     float mark=front*strength;

     diffuseColor.rgb*=vec3(.76,.63,.58)+.16*pores;
     diffuseColor.rgb=mix(diffuseColor.rgb, vec3(1.,.43,.029),.86*mark);
     totalEmissiveRadiance+=mark*(vec3(1.,.35,.015)*(.41+.51*medium)+vec3(1.,.94,.56)*rim*.94);
     roughnessFactor-=.08*mark;
   }
  `;
  m.customProgramCacheKey = () => "renal-" + kind;
  m.onBeforeCompile = (s, r) => {
    patch(s, r);
    Object.assign(s.uniforms, t, { outletDistance: offset, papilla: { value: tip ?? new T.Vector3() } });
    if (collect) {
      s.vertexShader =
        "attribute float route,renalAt;varying float dist,arrival;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\ndist=route;arrival=renalAt;",
        );
      s.fragmentShader = "varying float dist,arrival;\n" + s.fragmentShader;
    }
    s.fragmentShader =
      "uniform float drainage,flow,travel,beat,outletDistance;uniform vec3 papilla;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
 ${
   collect
     ? `
 float wave=abs(fract((dist+travel)/29.+.5)-.5);
 float trace=(1.-smoothstep(.028,.127+flow*.19,wave))*step(drainage,-.001);
 diffuseColor.rgb*=.69+.18*medium;
 diffuseColor.rgb+=vec3(.88,.42,.035)*trace*(.4+flow);
 totalEmissiveRadiance+=vec3(.45,.18,.007)*trace*(.15+flow);
 roughnessFactor-=.08*trace;
        ${band}
 `
     : stripe
       ? `
 vec3 radial=posLocal-papilla;
 float radius=length(radial);
 vec3 n=radial/max(radius,1.);
 float f=tissueField(n*9.2+.05*medium);
 float fiber=tissueField(n*23.+.043*medium);
 float thread=smoothstep(.24,.78,f*.65+fiber*.35);
 float track=drainage>=0.?0.:1.-smoothstep(.045,.21,abs(fract((radius+travel+outletDistance)/29.+.51)-.5));
 float pale=1.-smoothstep(2.,7.,radius);
 diffuseColor.rgb*=.42+.83*thread+.07*medium;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.64,.29),pale*.8);
 diffuseColor.rgb+=vec3(.39,.18,.038)*track*thread*(flow+.09);
 bumpHeight=.62*thread+.08*pores;
 totalEmissiveRadiance+=vec3(.3,.118,.003)*track*(pale+.28)*flow;
        ${band}
 `
       : kind === "artery"
         ? `
 float pulse=pow(.5+.5*cos(6.28318*beat+abs(posLocal.x)*.087),7.);
 diffuseColor.rgb*=.76+.56*pulse;
 totalEmissiveRadiance+=vec3(.11,.004,.002)*pulse;
 `
         : kind === "coat"
           ? `
 diffuseColor.rgb*=1.-.41*vein;
 diffuseColor.rgb+=vec3(.16,.032,.007)*smoothstep(.56,.73,marbling);
 `
           : `
 float tuft=smoothstep(.56,.81,tissueField(posLocal*1.36));
 diffuseColor.rgb*=.61+.27*pores+.49*medium;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.19,.10),.55*vein);
 diffuseColor.rgb+=vec3(.19,.084,.052)*tuft;
 bumpHeight+=.41*tuft;
 `
 }
 `,
      );
  };
  return m;
}

// These are two independent sections of the HRA female reference. Orient
// each block as one piece, facing the hilum and the long axis of the pelvis.
export function referenceKidney(right: boolean): InteriorScene {
  if (!atlas) throw Error("Load the kidney reference first");
  const source = atlas;
  const scene = diorama();
  scene.group.name = right ? "Right kidney" : "Left kidney";
  const side = right ? -1 : 1;
  const time: Time = {
    drainage: { value: -1 },
    flow: { value: 0 },
    travel: { value: 0 },
    beat: { value: 0 },
  };
  const raw = (i: number) => packedSurface(source[i], 0);
  const shell = raw(right ? 638 : 607);
  const center = (g: T.BufferGeometry) => {
    g.computeBoundingBox();
    return g.boundingBox!.getCenter(new T.Vector3());
  };
  const c = center(shell);
  const z = new T.Vector3(0.53 * side, 0.38, 0.76).normalize(),
    x = new T.Vector3(z.z, 0, -z.x).normalize(),
    y = z.clone().cross(x);
  const transform = new T.Matrix4()
    .makeTranslation(right ? -16 : 12, 0, 0)
    .multiply(new T.Matrix4().makeBasis(x, y, z).transpose())
    .multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  const part = (i: number) => raw(i).applyMatrix4(transform);
  const united = (ids: number[]) => joinRenal(ids.map((i) => source[i])).applyMatrix4(transform);
  const surfaces: T.Mesh<T.BufferGeometry, Material>[] = [];
  function place(name: string, g: T.BufferGeometry, m: Material) {
    const mesh = scene.add(name, new T.Mesh(g, m));
    surfaces.push(mesh);
    return mesh;
  }
  const blade = new T.Plane(new T.Vector3(0, 0, -1), 36);
  const layers = ["coat", "flesh", "column"] as const;
  const sources = [
    shell.applyMatrix4(transform),
    part(right ? 641 : 636),
    united(right ? [639, 642] : [608, 635]),
  ];
  const cuts = sources.map((g, i) => {
    const skin = paint(layers[i], time);
    skin.clippingPlanes = [blade];
    place("cortex", g, skin);
    const face = place("cortex", new T.BufferGeometry(), paint(layers[i], time));
    return (at: number) => {
      const cap = renalFace(g, at);
      face.visible = !!cap;
      face.geometry.dispose();
      face.geometry = cap ?? new T.BufferGeometry();
    };
  });
  const count = right ? 10 : 11;
  const first = right ? 670 : 689,
    major = right ? 681 : 700,
    pelvis = right ? 684 : 704;
  const collecting = united([
    ...Array.from({ length: 10 }, (_, i) => first + i),
    ...Array.from({ length: pelvis - major + 1 }, (_, i) => major + i),
  ]);
  const pipe = part(pelvis + 1);
  const p = pipe.getAttribute("position");
  const outlet = new T.Vector3();
  pipe.computeBoundingBox();
  const top = pipe.boundingBox!.max.y;
  let n = 0;
  for (let i = 0; i < p.count; i++)
    if (top - p.getY(i) < 1) {
      outlet.add(new T.Vector3().fromBufferAttribute(p, i));
      n++;
    }
  outlet.divideScalar(n);
  toPelvis(collecting, outlet, 3.5);
  collecting.setAttribute(
    "renalAt",
    new T.BufferAttribute(new Float32Array(collecting.getAttribute("position").count), 1),
  );
  // Each submesh keeps the common distance field along shared edges.
  const cups = collecting.groups.map(({ start, count }) => {
    const g = new T.BufferGeometry();
    for (const k of ["position", "normal", "route", "renalAt"]) g.setAttribute(k, collecting.getAttribute(k));
    g.setIndex(new T.BufferAttribute(collecting.index!.array.slice(start, start + count), 1));
    return place("cups", g, paint("cup", time));
  });
  const allPyramids = new Set<Material>();
  const routes = new Map<string, Set<Material>>();
  type Surface = (typeof surfaces)[number];
  const branches = new Map<number, Map<Surface, string>>();
  for (let i = 0; i < count; i++) {
    const tip = (right ? 645 : 611) + i,
      body = (right ? 656 : 623) + i;
    const end = part(tip),
      centerTip = center(end),
      key = "pyramid-" + (i + 1);
    const [minor, trunk] = kidneyBranch(right, i);
    const cup = cups[minor].geometry,
      q = cup.getAttribute("position"),
      route = cup.getAttribute("route");
    let closest = Infinity;
    const offset = { value: 0 },
      v = new T.Vector3();
    for (const id of cup.index!.array) {
      const distance = v.fromBufferAttribute(q, id).distanceToSquared(centerTip);
      if (distance < closest) {
        closest = distance;
        offset.value = route.getX(id);
      }
    }
    const surface = united([tip, body]);
    const ink = paint("stripe", time, centerTip, offset);
    const mesh = place(key, surface, ink);
    mesh.userData.pyramid = i + 1;
    const branch = new Map<Surface, string>();
    branches.set(i + 1, branch);
    mesh.userData.tip = centerTip;
    const lip = paint("stripe", time, centerTip, offset);
    const cut = place(key, new T.BufferGeometry(), lip);
    branch
      .set(mesh, "tip")
      .set(cut, "tip")
      .set(cups[minor], "minor")
      .set(cups[10 + trunk], "major")
      .set(cups.at(-1)!, "pelvis");
    const slice = new T.Plane(new T.Vector3(0, 0, -1), 40);
    ink.clippingPlanes = [slice];
    allPyramids.add(ink);
    allPyramids.add(lip);
    routes.set(key, new Set([cups[minor].material, cups[10 + trunk].material, cups.at(-1)!.material]));
    // Trim the near face without removing the papilla at its inner tip.
    const minZ = end.boundingBox!.max.z + 0.38;
    cuts.push((at) => {
      slice.constant = Math.max(at + 2.7, minZ);
      const g = renalFace(surface, slice.constant);
      cut.geometry.dispose();
      cut.visible = !!g;
      cut.geometry = g ?? new T.BufferGeometry();
    });
    end.dispose();
  }
  const conduit = paint("pipe", time);
  conduit.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), right ? 54 : 66)];
  const dist = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const q = new T.Vector3().fromBufferAttribute(p, i);
    dist[i] = -q.distanceTo(outlet);
  }
  pipe.setAttribute("route", new T.BufferAttribute(dist, 1));
  const outletWall = place("ureter", pipe, conduit);
  const visible = right ? 54 : 66;
  let limit = 0;
  for (let i = 0; i < p.count; i++) if (p.getY(i) >= -visible) limit = Math.max(limit, -dist[i]);
  pipe.setAttribute(
    "renalAt",
    new T.BufferAttribute(
      dist.map((d) => 0.76 + (0.24 * Math.max(0, -d - 3.5)) / (limit - 3.5)),
      1,
    ),
  );
  for (const branch of branches.values()) branch.set(outletWall, "ureter");
  for (const included of routes.values()) included.add(conduit);
  place("blood", part(right ? 765 : 766), paint("artery", time));
  let last = -1;
  let branch: Map<Surface, string> | undefined;
  let traced: Map<Surface, string> | undefined;
  const families = new Map<string, Set<Material>>();
  function show(selected: Map<Surface, string>) {
    const surfaces = [...selected.keys()];
    const [tip, , minor, major, pelvis] = surfaces;
    collectingPass(collecting, tip.userData.tip, minor.geometry, major.geometry, pelvis.geometry);
    families.clear();
    families.set("", new Set(surfaces.map((m) => m.material)));
    for (const [mesh, id] of selected) {
      if (!families.has(id)) families.set(id, new Set());
      families.get(id)!.add(mesh.material);
    }
    traced = selected;
  }
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const hit = ray
        .intersectObjects(
          surfaces.filter((m) => m.visible && (!branch || branch.has(m))),
          false,
        )
        .find((h) => {
          const m = (h.object as T.Mesh<T.BufferGeometry, Material>).material;
          return !m.clippingPlanes?.some((plane) => plane.distanceToPoint(h.point) < 0);
        })?.object as Surface | undefined;
      return hit && (branch ? branch.get(hit) : hit.name);
    },
    update(f, dt, _, target, opening, phase, _delay, study) {
      if (opening !== last) {
        last = opening;
        blade.constant = 35.01 - opening * 40;
        for (const cut of cuts) cut(blade.constant);
      }
      branch = branches.get(study?.renalTrip?.pyramid ?? 0);
      if (branch && branch !== traced) show(branch);
      if (branch) {
        scene.focus("route-" + target, families.get(target) ?? families.get(""));
      } else scene.focus(target, target === "medulla" ? allPyramids : routes.get(target));
      time.drainage.value = branch ? (phase ?? 0.26) : -1;
      const state = waterState(f);
      time.flow.value = state.outflow;
      time.travel.value = (time.travel.value + (3 + state.outflow * 19) * dt) % 4350;
      time.beat.value = (time.beat.value + (dt * f.heartRate) / 60) % 1;
    },
  };
}
