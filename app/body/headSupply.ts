import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import type { InteriorScene } from "./tissue";
import { neckWall, neckInlets } from "./cranialBase";
import { refine } from "../pulse/refine";
import { atPhase } from "../simulation/heart";
import { headRoute } from "./cerebralArteries";
import { stations, alongRoute, perfusion, highlight } from "./vascular";
import { headArteries, onSupplyPath } from "./headSupplyStudy";
import { outflowAt } from "./arterialCycle";

function silhouette(g: T.BufferGeometry) {
  const m = new T.ShaderMaterial({
    uniforms: { strength: { value: 0.1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
  varying vec3 n,v;
  varying float y;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*p;
   n=normalMatrix*normal;
   v=-p.xyz;
   y=position.y;
  }`,
    fragmentShader: `
  uniform float strength;
  varying vec3 n,v;
  varying float y;
  void main(){
   vec3 N=normalize(n);
   float rim=pow(1.-abs(dot(N,normalize(v))),2.);
   float lit=.55+.45*dot(N,normalize(vec3(-.55,.84,.6)));
   float fade=smoothstep(1180.,1275.,y);
   gl_FragColor=vec4(vec3(.28,.52,.68)*(.38+.61*lit+.47*rim),fade*strength*(.3+.86*rim));
  }`,
  });
  const skin = new T.Mesh(g, m);
  skin.renderOrder = 8;
  return skin;
}

export function headSupply(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing head and neck atlas");
  const group = new T.Group(),
    skin = silhouette(body.get("skin")!.geometry);
  group.add(skin);
  const context = (["heart", "brain", "lungs"] as const).map((name) => {
    const ref = body.get(name)!;
    const material = ref.material.clone();
    material.uniforms.tissueCells = ref.material.uniforms.tissueCells;
    material.side = T.FrontSide;
    const part = new T.Mesh(ref.geometry, material);
    part.renderOrder = name === "lungs" ? 4 : 3;
    part.name = name;
    group.add(part);
    return part;
  });
  const meshIds = new Map(
    Object.entries(headArteries).flatMap(([id, parts]) => parts.map((p) => [p, id] as const)),
  );
  const walls = new Map<string, ReturnType<typeof perfusion>>();
  for (const [id, source] of body.structures) {
    const route = meshIds.get(id) ?? headRoute(id);
    if (!route) continue;
    const g = neckInlets.some((n) => n[0] === id)
      ? neckWall(body, id)
      : refine(source, meshIds.has(id) ? 2 : 1);
    const p = g.attributes.position;
    g.setAttribute("station", new T.BufferAttribute(new Float32Array(p.count), 1));
    const mesh = perfusion(g, true, 88, true);
    mesh.name = route;
    mesh.userData.atlas = id;
    // Fade the lower ends into the rest of the body. Allow the descending
    // aorta to turn down behind the heart before it leaves this view.
    mesh.material.uniforms.lower.value = id === "FJ3427" ? 1284 : 1195;
    group.add(mesh);
    walls.set(id, mesh);
  }
  const parts = [...walls.values()];
  return {
    group,
    connect(graph) {
      const paths = stations(graph),
        v = new T.Vector3();
      for (const [id, mesh] of walls) {
        const route = paths.get(id);
        if (!route?.length) continue;
        const { position, station } = mesh.geometry.attributes;
        for (let i = 0; i < position.count; i++)
          station.setX(i, alongRoute(v.fromBufferAttribute(position, i), route));
        station.needsUpdate = true;
        mesh.userData.supplied = true;
      }
    },
    pick(ray) {
      const outer = context.filter((m) => m.name !== "lungs");
      const hit = ray
        .intersectObjects(parts, false)
        .find((h) => h.point.y >= (h.object as (typeof parts)[number]).material.uniforms.lower.value + 5);
      if (hit) return hit.object.name;
      return ray.intersectObjects(outer, false)[0]?.object.name;
    },
    update(f, _time, _breath, target, opening, phase = 0.25, _late, study) {
      const c = study?.pulse;
      const flow = c ? outflowAt(c, phase) : undefined;
      const speed = flow ? Math.min(1, Math.sqrt(flow.beds.flux / 215)) : 0;
      for (const [id, m] of walls) {
        const active = onSupplyPath(target, m.name);
        const u = m.material.uniforms;
        const origin = id === "FJ3413";
        const rate = origin && flow ? Math.min(1, Math.sqrt(flow.valve.flux / 350)) : speed;
        u.speed.value = m.userData.supplied ? rate : 0;
        u.course.value = m.userData.supplied && flow ? flow.beds.progress : 0;
        u.sweep.value = flow ? (origin ? flow.valve.progress : flow.beds.progress) : 0;
        u.oxygen.value = Math.min(1.3, f.brainDelivery / 155);
        const select = m.name === target;
        highlight(m.material, select, !active);
        u.accent.value = select ? 1.4 : active && target ? 0.52 : 0;
        if (id === "FJ3427" || id === "FJ2271" || id === "FJ2219") {
          m.material.transparent = true;
          m.material.depthWrite = false;
        }
      }
      for (const m of context) {
        const u = m.material.uniforms;
        const use = m.name === target,
          related = onSupplyPath(target, m.name);
        const a = m.name === "lungs" ? 0.09 : m.name === "brain" ? 0.245 : 0.62;
        const low = use ? 0.86 : !related ? 0.033 : target ? a * 0.64 : a;
        const alpha = low + (1 - opening) * (1 - low);
        u.shell.value = alpha;
        u.beat.value = c
          ? (c.summary.endDiastolic.lv - atPhase(c.volume.lv, phase)) / Math.max(1, c.summary.strokeVolume)
          : 0;
        m.material.transparent = alpha < 1;
        m.material.depthWrite = alpha === 1;
      }
      skin.material.uniforms.strength.value = (target ? 0.2 : 0.32) + 0.38 * (1 - opening);
    },
    dispose() {
      for (const m of parts) {
        m.geometry.dispose();
        m.material.dispose();
      }
      skin.material.dispose();
      for (const m of context) m.material.dispose();
    },
  };
}
