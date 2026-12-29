import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Chamber, HeartCycle } from "../simulation/heart";
import { motion, lighting } from "../surfaces/light";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import { sectionMotion, partId, chamberPartId, pickGLSL, cutGLSL } from "../pulse/section";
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
      liningId: { value: partId(k) },
      axis: { value: valveNormal(k) },
      origin: { value: valveOrigin(k) },
      stretch: { value: 0 },
      projected: { value: -1 },
      inSection: { value: 0 },
    },
    side: T.DoubleSide,
    transparent: true,
    vertexShader: `
    ${motion}
    ${sectionMotion}
    attribute vec3 full;
    uniform float stretch,squeeze,atrium;
    varying vec3 P,N,E,local;
    void main(){
      P=position;
      vec3 p=position+stretch*(full-position),n=normal;
      deform(p,n,squeeze,atrium);
      local=p;
      vec4 q=modelViewMatrix*vec4(p,1.);
      E=-q.xyz;N=normalMatrix*n;gl_Position=projectionMatrix*q;
    }`,
    fragmentShader: `
    ${lighting}
    ${pickGLSL}
    varying vec3 P,N,E,local;
    uniform vec3 axis,origin;
    ${cutGLSL}
    uniform float keyId,liningId,projected,inSection;
    void main(){
      float h=dot(P-origin,axis);
      float lower=${k === "pulmonary" ? "-15.2" : "-11.8"};
      if(h<lower)discard;
      if(inSection>.5 && (acrossCut(local)>0. || h>18. || length(P-origin-h*axis)>${k === "pulmonary" ? "21." : "17."}))discard;
      // At the hinge, a tap still identifies the valve. Beyond
      // its root the lining belongs to the artery.
      float selected=h>5.?liningId:keyId;
      if(picking>.5){if(projected>=0.)discard;gl_FragColor=idColor(selected);return;}
      vec3 v=normalize(E),n=normalize(N);
      if(dot(n,v)<0.)n=-n;
      float d=length(E);
      float base=field(P*.31),fine=field(P*2.3+.92*base);
      float thread=field(vec3(P.x*.73,P.y*.227,P.z*.74)+fine*.27);
      float ridge=smoothstep(.67,.87,thread);
      // Grazing light catches the shallow grain of the moving lining.
      float height=.066*base+.053*thread+.028*fine+.014*ridge;
      vec3 dx=dFdx(-E),dy=dFdy(-E),a=cross(dy,n),b=cross(n,dx);
      float det=dot(dx,a);
      n=normalize(n-sign(det)*(a*dFdx(height)+b*dFdy(height))/max(abs(det),.000002));
      float u=clamp(dot(n,v),0.,1.);
      float lip=1.-smoothstep(.8,3.1,abs(h)+.44*fine);
      vec3 c=mix(vec3(.37,.036,.047),vec3(.862,.294,.226),
       .49*base+.22*fine+.36*thread);
      c=mix(c,vec3(.97,.55,.38),lip*.6);
      c*=.57+.56*u+.11*ridge;
      c+=vec3(1.,.82,.67)*pow(u,11.)*(.145+.18*ridge)*(.7+.61*fine);
      c+=vec3(.97,.35,.2)*pow(1.-u,3.)*.13;
      vec3 softKey=normalize(vec3(-.25,.37,.82));
      float sparkle=pow(max(0.,dot(n,normalize(v+softKey))),26.);
      c*=.54+.42*max(0.,dot(n,softKey))+.11*base;
      c+=vec3(.94,.67,.5)*sparkle*(.22+.18*fine);
      // In the cut, light the same root as in the chamber. Keep the cusps
      // attached to the wall through ejection and clip both at the same plane.
      if(inSection>.5){
        float depth=-acrossCut(local);
        float join=smoothstep(lower,lower+4.,h)*(1.-smoothstep(10.,18.,h));
        if(join<.02)discard;
        c*=.65+.35*exp(-depth*.074);
        c+=vec3(.33,.155,.086)*(1.-smoothstep(.07,.9,depth));
        gl_FragColor=vec4(c,emphasis(keyId)*join);
        return;
      }
      // During a section trace, reveal this same moving root beyond
      // the cut as the cell turns toward it. Let its far end fade.
      if(projected>=0.){
        float reach=distance(P,origin);
        float coat=smoothstep(lower,2.,h)*(1.-smoothstep(35.,59.,reach));
        vec3 dye=${k === "aortic" ? "vec3(.75,.17,.097)" : "vec3(.48,.078,.16)"};
        float edge=pow(1.-u,1.76);
        vec3 lining=mix(c,dye,.45)+vec3(.65,.46,.32)*(.67*edge+.52*lip);
        gl_FragColor=vec4(lining,projected*coat*(.275+.59*edge+.15*lip));
        return;
      }
      // As the eye leaves the heart a nearby wall is still close.
      // Absorb light along the line of sight through the blood.
      float depth=max(0.,d-8.);
      vec3 haze=${k === "aortic" ? "vec3(.184,.015,.021)" : "vec3(.133,.011,.027)"};
      c=mix(haze,c,exp(-depth*vec3(.022,.033,.031)));
      c=mix(c,vec3(.106,.007,.016),.68*smoothstep(38.,79.,d));
      float blend=smoothstep(lower,-3.2,h);
      c=mix(vec3(.208,.036,.043),c,.53+.47*blend);
      float overlap=smoothstep(lower,${k === "pulmonary" ? "-11.2" : "-3.2"},h);
      gl_FragColor=vec4(c,emphasis(selected)*overlap);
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
    update(
      c: HeartCycle,
      t: number,
      room: Chamber | undefined,
      focus: string,
      inspect = false,
      trace?: number,
      height?: number,
    ) {
      const inSection = height !== undefined && !room;
      group.visible = !!room || inSection;
      if (!group.visible) return;
      for (const mesh of roots.values()) mesh.visible = false;
      for (const k of ["aortic", "pulmonary"] as const) {
        if (room) {
          if ((room[0] === "l") !== (k === "aortic")) continue;
        } else if (height === undefined || height < (k === "aortic" ? -26 : -9) || height > 50) continue;
        let m = roots.get(k);
        if (!m) {
          m = build(k, shared);
          roots.set(k, m);
          group.add(m);
        }
        m.visible = true;
        const paint = m.material;
        paint.uniforms.inSection.value = +inSection;
        m.renderOrder = trace === undefined ? 0 : 57;
        paint.uniforms.projected.value = trace === undefined ? -1 : T.MathUtils.smoothstep(trace, 0.48, 0.76);
        paint.uniforms.stretch.value =
          k === "aortic" ? outflowAt(c, t).stretch : smooth(7, 48, lungFlowAt(c, t).pressure);
        const wall = k === "aortic" ? "aorta-lining" : "trunk-lining";
        paint.uniforms.liningId.value = inspect && room?.endsWith("v") ? chamberPartId(wall) : partId(k);
        paint.depthWrite = !focus || focus === k || focus === room || focus === wall;
      }
    },
    dispose() {
      for (const mesh of roots.values()) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
    },
  };
}
