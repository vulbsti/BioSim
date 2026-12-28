import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import type { InteriorScene } from "./tissue";
import { neckWall, neckInlets } from "./cranialBase";
import { refine } from "../pulse/refine";
import { atPhase } from "../simulation/heart";
import { headRoute } from "./cerebralArteries";
import { stations, alongRoute, perfusion, highlight } from "./vascular";
import type { VesselGraph } from "../physical/vessel-flow";
import type { HeartCycle } from "../simulation/heart";
import { headArteries, onSupplyPath, fromBrainInlet } from "./headSupplyStudy";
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

function arterialTree(body: BodyMeshes, group: T.Group, overview: boolean) {
  const meshIds = new Map(
    Object.entries(headArteries).flatMap(([id, parts]) => parts.map((p) => [p, id] as const)),
  );
  const walls = new Map<string, ReturnType<typeof perfusion>>();
  for (const [id, source] of body.structures) {
    const route = meshIds.get(id) ?? headRoute(id);
    if (!route || (overview && (!meshIds.has(id) || route === "rightArm" || route === "leftArm"))) continue;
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
    parts,
    connect(graph: VesselGraph) {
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

    paint(flow: ReturnType<typeof outflowAt> | undefined, target: string, delivery: number, faint = false) {
      const speed = flow ? Math.min(1, Math.sqrt(flow.beds.flux / 215)) : 0;
      for (const [id, m] of walls) {
        const active = !faint && onSupplyPath(target, m.name);
        const u = m.material.uniforms;
        const origin = id === "FJ3413";
        const rate = origin && flow ? Math.min(1, Math.sqrt(flow.valve.flux / 350)) : speed;
        u.speed.value = m.userData.supplied ? rate : 0;
        u.course.value = m.userData.supplied && flow ? flow.beds.progress : 0;
        u.sweep.value = flow ? (origin ? flow.valve.progress : flow.beds.progress) : 0;
        u.oxygen.value = Math.min(1.3, delivery / 155);
        const select = m.name === target;
        highlight(m.material, select, !active);
        u.accent.value = select ? 1.4 : active && (target || overview) ? 0.52 : 0;
        if (id === "FJ3427" || id === "FJ2271" || id === "FJ2219") {
          m.material.transparent = true;
          m.material.depthWrite = false;
        }
      }
    },
    dispose() {
      for (const m of parts) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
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
  const tree = arterialTree(body, group, false);
  const parts = tree.parts;
  return {
    group,
    connect: tree.connect,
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
      tree.paint(flow, target, f.brainDelivery);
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
      tree.dispose();
      skin.material.dispose();
      for (const m of context) m.material.dispose();
    },
  };
}

// The arch moves with the chest, each top ring with the receiving
// artery in the head. Pose the intervening walls once per change in
// stance so the raycaster sees exactly the geometry on screen.
export function brainInPlace(body: BodyMeshes) {
  const group = new T.Group(),
    tree = arterialTree(body, group, true);
  const trunk = new T.Matrix4(),
    head = new T.Matrix4(),
    transition = new T.Matrix4();
  group.matrixAutoUpdate = false;
  const necks = neckInlets.map(([key, name]) => {
    const m = tree.parts.find((p) => p.userData.atlas === key)!;
    const g = m.geometry;
    g.computeBoundingBox();
    return {
      m,
      id: "surface~" + name,
      rest: g.getAttribute("position").clone(),
      y0: g.boundingBox!.min.y + 1,
      y1: g.boundingBox!.max.y - 6,
    };
  });
  const low = new T.Vector3(),
    high = new T.Vector3();
  function pose() {
    const chest = body.get("heart")!.matrix,
      brain = body.get("brain")!.matrix;
    if (trunk.equals(chest) && head.equals(brain)) return;
    trunk.copy(chest);
    head.copy(brain);
    group.matrix.copy(trunk);
    group.matrixWorldNeedsUpdate = true;
    transition.copy(trunk).invert().multiply(head);
    for (const { m, rest, y0, y1 } of necks) {
      const g = m.geometry,
        p = g.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        low.fromBufferAttribute(rest, i);
        high.copy(low).applyMatrix4(transition);
        low.lerp(high, T.MathUtils.smoothstep(low.y, y0, y1));
        p.setXYZ(i, low.x, low.y, low.z);
      }
      p.needsUpdate = true;
      g.computeBoundingBox();
      g.computeBoundingSphere();
      g.computeVertexNormals();
    }
  }
  const targets = necks.map((n) => n.m);
  return {
    group,
    connect: tree.connect,
    dispose: tree.dispose,
    update(c: HeartCycle | null, phase: number, delivery: number, view: string) {
      group.visible = true;
      pose();
      const source = fromBrainInlet(view);
      tree.paint(c ? outflowAt(c, phase) : undefined, source ?? "", delivery, !!view && !source);
    },
    pick(ray: T.Raycaster) {
      if (!group.visible) return;
      const hit = ray.intersectObjects(targets, false)[0];
      if (hit) return necks.find((n) => n.m === hit.object)?.id;
    },
  };
}
