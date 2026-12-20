import * as T from "three";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { v3, diorama, tissue, type InteriorScene } from "./tissue";
import { contour, section } from "./incision";
import type { Section } from "./cells";
import { tasteFibers } from "./tasteFibers";
import { tasteRouteAt } from "./tasteRouteStudy";

// Keep the face legible in profile even after opening both bones.
// An orientation cue only. It must never intercept a tap on a fiber.
function reference(s: Section, g: T.BufferGeometry, color: number, strength: number) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { shade: { value: new T.Color(color) }, strength: { value: strength } },
    vertexShader: `varying vec3 N,P;void main(){vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 N,P;uniform vec3 shade;uniform float strength;
 void main(){
 vec3 n=normalize(N);
 float edge=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),2.);
 float light=.24+.65*max(0.,dot(n,normalize(vec3(-.41,.57,1.))));
 gl_FragColor=vec4(shade*(light+.39*edge),strength*(.41+1.91*edge));
 #include <colorspace_fragment>
 }`,
  });
  const m = s.add("", new T.Mesh(g, mat));
  m.renderOrder = 1;
  return (open: number, selected: boolean) => {
    mat.uniforms.strength.value = strength * open * (selected ? 0.31 : 1);
  };
}
function headOutline(s: Section, body?: BodyMeshes) {
  const g = body?.get("skin")?.geometry;
  if (!g) return;
  const shape = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { intensity: { value: 0.23 } },
    vertexShader: `varying vec3 N,P,xyz;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;N=normalMatrix*normal;xyz=position;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 N,P,xyz;uniform float intensity;
 void main(){
  vec3 n=normalize(N);
  float edge=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),2.);
  float shape=.24+.65*max(0.,dot(n,normalize(vec3(-.41,.57,1.))));
  float height=smoothstep(1483.,1504.,xyz.y)*(1.-smoothstep(1618.,1640.,xyz.y));
  vec3 tint=mix(vec3(.23,.42,.51),vec3(.81,.625,.45),smoothstep(28.,70.,xyz.z));
  gl_FragColor=vec4(tint*(shape+.44*edge),height*intensity*(.51+2.*edge));
  #include <colorspace_fragment>
 }`,
  });
  const skin = s.add("", new T.Mesh(g.clone(), shape));
  skin.renderOrder = 2;
  return (selected: boolean) => (shape.uniforms.intensity.value = selected ? 0.09 : 0.225);
}

// All pieces stay in the whole-body atlas frame. Only tissue between
// the right lateral viewpoint and the deep fibers is removed.
export function tasteRoute(body?: BodyMeshes): InteriorScene {
  const s = diorama(),
    outline = headOutline(s, body);
  const ghosts: ReturnType<typeof reference>[] = [];
  const ear = body?.structures.get("FJ2811");
  if (ear) {
    const right = ear.clone(),
      p = right.attributes.position,
      ix = right.index!,
      indices: number[] = [];
    for (let i = 0; i < ix.count; i += 3)
      if (p.getX(ix.getX(i)) < 0) indices.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
    right.setIndex(indices);
    ghosts.push(reference(s, right, 0xfecf94, 0.119));
  }
  const slices: ((x: number) => void)[] = [];
  function anatomy(id: string, ref: number, color: number, core: number, depth: number, level = 1) {
    const refId = "FJ" + ref,
      source = body?.structures.get(refId);
    if (!source) return;
    const g = refine(source, level);
    const mat = tissue(color, "vessel", id === "jaw" ? 0.56 : 0.42, 0.64, id === "tongue" ? 0.104 : 0.045);
    const m = s.add(id, new T.Mesh(g, mat));
    if (ref === 3289 || ref === 3386 || ref === 2761)
      ghosts.push(reference(s, g, ref === 2761 ? 0xeb7987 : 0xf9d9b5, ref === 3386 ? 0.073 : 0.118));
    m.userData.reference = refId;
    const boundary = new T.Plane(v3(1, 0, 0), 78);
    mat.clippingPlanes = [boundary];
    const edge = s.add(id, new T.Mesh(new T.BufferGeometry(), tissue(core, "vessel", 0.59, 0.97, 0.087)));
    const test = m.raycast.bind(m);
    m.raycast = (ray, out) => {
      const hits: T.Intersection[] = [];
      test(ray, hits);
      for (const h of hits) if (boundary.distanceToPoint(h.point) >= 0) out.push(h);
    };
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const first = min.x - 0.03;
    slices.push((u) => {
      const at = first + u * (depth - first);
      if (depth < first) return;
      boundary.constant = -at;
      m.visible = at < max.x;
      const loops = m.visible && at >= min.x ? contour(g, "x", at) : [];
      edge.visible = loops.length !== 0;
      if (edge.visible) {
        edge.geometry.dispose();
        edge.geometry = section(loops)
          .rotateY(-Math.PI / 2)
          .translate(at, 0, 0);
      }
    });
    return m;
  }
  for (const ref of [1775, 1822, 1769, 1831]) anatomy("stem", ref, 0xcc8072, 0xc58472, -3.68);
  anatomy("bone", 3386, 0xd3b292, 0x945e44, -21.4);
  anatomy("jaw", 3289, 0xe2c09c, 0xbc8563, -6.7, 2);
  anatomy("jaw", 1253, 0xb34b56, 0xae5852, -6.7);
  for (let i = 1254; i <= 1281; i++)
    if (i <= 1260 || (i >= 1268 && i <= 1274)) anatomy("jaw", i, 0xf5dfc7, 0xd8b899, -6.7);
  const tongue = anatomy("tongue", 2761, 0xc35458, 0xb94a4b, -6.76, 3);
  const down = new T.Raycaster(v3(-10.54, 1568, 54.21), v3(0, -1, 0));
  const bud = tongue ? down.intersectObject(tongue)[0]?.point : undefined;
  const route = tasteFibers(s, bud ?? v3(-10.54, 1542.22, 54.21));
  let lastCut = -1;
  return {
    group: s.group,
    dispose: s.dispose,
    pick: s.pick,
    update(_frame, _dt, _breath, target, opening, phase = 0.48, _wait, d) {
      if (opening !== lastCut) {
        lastCut = opening;
        for (const adjust of slices) adjust(opening);
      }
      route(tasteRouteAt(phase, !!d?.blocked));
      s.focus(target);
      outline?.(!!target);
      for (const ghost of ghosts) ghost(opening, !!target);
    },
  };
}
