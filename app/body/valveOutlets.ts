import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Chamber, HeartCycle } from "../simulation/heart";
import { motion, lighting } from "../surfaces/light";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import { sectionMotion, partId, pickGLSL } from "../pulse/section";
import { arterialPanels } from "./arteryWalls";
import { pulmonaryLining } from "./pulmonaryOutlet";
import { outflowAt } from "./arterialCycle";
import { lungFlowAt } from "./pulmonaryFlow";
import { sheet, smooth } from "./tissue";

type Outlet = "aortic" | "pulmonary";
// Both inspection views use the same atlas coordinate frame. Reuse
// their rest and expanded shapes, then apply the beat in this camera.
function aorticLining() {
  const rows: T.BufferGeometry[] = [];
  arterialPanels((name, n, m, _ink, layer, point) => {
    if (layer !== "vessel") return new T.BufferAttribute(new Float32Array(), 3);
    const { g, points, color, finish } = sheet(n, m);
    const full = points.clone();
    for (let i = 0, k = 0; i <= n; i++)
      for (let j = 0; j <= m; j++, k++) {
        const a = point(i, j, 0, 0),
          b = point(i, j, 0, 1);
        points.setXYZ(k, a.x, a.y, a.z);
        full.setXYZ(k, b.x, b.y, b.z);
      }
    finish();
    g.setAttribute("full", full);
    g.name = name;
    rows.push(g);
    return color;
  });
  const mesh = mergeGeometries(rows);
  for (const g of rows) g.dispose();
  return mesh;
}
export function outflowShape(k: Outlet) {
  if (k === "aortic") return aorticLining();
  const { g } = pulmonaryLining();
  g.setAttribute("full", g.morphAttributes.position[0]);
  g.morphAttributes = {};
  return g;
}
function build(k: Outlet, shared: Record<string, T.IUniform>) {
  const g = outflowShape(k);
  const m = new T.ShaderMaterial({
    uniforms: {
      ...shared,
      keyId: { value: partId(k) },
      axis: { value: valveNormal(k) },
      origin: { value: valveOrigin(k) },
      stretch: { value: 0 },
    },
    side: T.DoubleSide,
    transparent: true,
    vertexShader: `
    ${motion}
    ${sectionMotion}
    attribute vec3 full;
    uniform float stretch,squeeze,atrium;
    varying vec3 P,N,E;
    void main(){
      P=position;
      vec3 p=position+stretch*(full-position),n=normal;
      deform(p,n,squeeze,atrium);
      vec4 q=modelViewMatrix*vec4(p,1.);
      E=-q.xyz;N=normalMatrix*n;gl_Position=projectionMatrix*q;
    }`,
    fragmentShader: `
    ${lighting}
    ${pickGLSL}
    varying vec3 P,N,E;
    uniform vec3 axis,origin;
    uniform float keyId;
    void main(){
      float h=dot(P-origin,axis);
      float lower=${k === "pulmonary" ? "-15.2" : "-11.8"};
      if(h<lower)discard;
      if(picking>.5){gl_FragColor=idColor(keyId);return;}
      vec3 v=normalize(E),n=normalize(N);
      if(dot(n,v)<0.)n=-n;
      float u=abs(dot(n,v)),d=length(E);
      float base=field(P*.31),fine=field(P*2.3+.92*base);
      float thread=field(vec3(P.x*.73,P.y*.227,P.z*.74)+fine*.27);
      float ridge=smoothstep(.67,.87,thread);
      float lip=1.-smoothstep(.8,3.1,abs(h)+.44*fine);
      vec3 c=mix(vec3(.43,.051,.071),vec3(.895,.328,.227),
       .49*base+.22*fine+.36*thread);
      c=mix(c,vec3(.97,.55,.38),lip*.6);
      c*=.57+.56*u+.11*ridge;
      c+=vec3(1.,.82,.67)*pow(u,8.)*(.22+.18*ridge)*(.7+.61*fine);
      c+=vec3(.97,.35,.2)*pow(1.-u,3.)*.13;
      vec3 softKey=normalize(vec3(-.25,.37,.82));
      float sparkle=pow(max(0.,dot(n,normalize(v+softKey))),26.);
      c*=.54+.42*max(0.,dot(n,softKey))+.11*base;
      c+=vec3(.94,.67,.5)*sparkle*(.22+.18*fine);
      float reach=distance(P,origin);
      c=mix(c,vec3(.088,.008,.017),.89*smoothstep(11.,44.,reach));
      c=mix(c,vec3(.135,.015,.025),.57*smoothstep(47.,103.,d));
      float blend=smoothstep(lower,-3.2,h);
      c=mix(vec3(.208,.036,.043),c,.53+.47*blend);
      float overlap=smoothstep(lower,${k === "pulmonary" ? "-11.2" : "-3.2"},h);
      gl_FragColor=vec4(c,emphasis(keyId)*overlap);
    }`,
  });
  const mesh = new T.Mesh(g, m);
  mesh.name = k + " outflow";
  mesh.frustumCulled = false;
  return mesh;
}
export function valveOutlets(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  const roots = new Map<Outlet, ReturnType<typeof build>>();
  return {
    group,
    update(c: HeartCycle, t: number, room: Chamber | undefined, focus: string) {
      group.visible = !!room;
      if (!room) return;
      const k = room[0] === "l" ? "aortic" : "pulmonary";
      let m = roots.get(k);
      if (!m) {
        m = build(k, shared);
        roots.set(k, m);
        group.add(m);
      }
      for (const mesh of group.children) mesh.visible = mesh === m;
      const paint = m.material;
      paint.uniforms.stretch.value =
        k === "aortic" ? outflowAt(c, t).stretch : smooth(7, 48, lungFlowAt(c, t).pressure);
      paint.depthWrite = !focus || focus === k || focus === room;
    },
    dispose() {
      for (const mesh of roots.values()) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
    },
  };
}
