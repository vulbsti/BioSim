import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { diorama, type InteriorScene } from "./tissue";
import { nerveGeometry } from "./nerveGeometry";
import { calfBlock, legPart, soleSignal } from "./plantarSignal";
import { wires } from "./nerveStudy";
import { ascendingTouch } from "./ascendingTouch";
import { spinalCord } from "./touchPath";

const vertex = `
 attribute float arrival;
 uniform float enlarge;
 varying float at;
 varying vec3 N,P,local;
 void main(){
   local=position;
   N=normalize(normalMatrix*normal);
   at=arrival;
   vec4 q=modelViewMatrix*vec4(position,1.);
   q.xyz+=N*min(3.8,-q.z*.00115)*enlarge;
   P=q.xyz;
   gl_Position=projectionMatrix*q;
 }`;
const focusFade = `
 uniform float sole;
 float visibleAt(vec3 p) {
  if(abs(sole)<.5)return 1.;
  return smoothstep(-12.,43.,p.x*sole)*(1.-smoothstep(65.,162.,p.y));
 }
`;
const fragment = `
 ${focusFade}
 varying float at;
 varying vec3 N,P,local;
 uniform float phase,cut,activeSide,alpha,selected,kind;
 void main(){
   vec3 n=normalize(N);
   float rim=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),2.);
   float shade=.28+.63*max(0.,dot(n,normalize(vec3(-.55,.75,1.))))+.16*rim;
   float strands=.94+.04*cos(dot(local,vec3(.9,.21,1.42)))+.02*sin(dot(local,vec3(2.55,.34,-3.8)));
   float hot=step(-.5,at)*activeSide;
   float lit=(1.-smoothstep(phase-.009,phase+.004,at))*hot;
   float fire=hot*exp(-pow(abs(at-phase)*82.,2.));
   float stop=hot*cut*(1.-smoothstep(.003,.011,abs(at-${calfBlock})));
   vec3 color=mix(vec3(.99,.60,.23),vec3(.25,.46,.52),hot);
   color=mix(color,vec3(1.,.87,.47),selected);
   color=mix(color,vec3(.082,.99,.77),lit);
   color*=shade*strands;
   color+=selected*vec3(.3,.19,.083)+lit*vec3(.015,.25,.17);
   color+=fire*vec3(1.3,.95,.41)*(1.-cut);
   color=mix(color,vec3(1.6,.069,.007),stop);
   float opacity=alpha;
   if(kind>0.){
     color=mix(vec3(.13,.21,.29)*shade,color,clamp(max(selected*.43,lit+fire),0.,1.));
     opacity*=mix(.36,1.,max(selected,max(lit,fire)));
     if(kind>1.5){
       float surface=step(2.5,kind);
       vec3 tissue=mix(vec3(.53,.31,.86),vec3(.84,.33,.29),surface);
       color=mix(tissue*shade,(tissue+vec3(.32,.052,.016))*(.38+.89*shade),lit);
       color+=vec3(.31,.18,.07)*fire;
       opacity=max(opacity*(.34+.32*rim),alpha*max(.83*selected,max(lit*.91,fire*.85)));
     }
   }
   gl_FragColor=vec4(color,opacity*visibleAt(local));
   #include <colorspace_fragment>
 }`;
const contextVertex = `
 varying vec3 N,P,local;
 void main(){
   local=position;
   N=normalize(normalMatrix*normal);
   vec4 q=modelViewMatrix*vec4(position,1.);
   P=q.xyz;
   gl_Position=projectionMatrix*q;
 }`;
const contextFragment = `
 ${focusFade}
 varying vec3 N,P,local;
 uniform float skin,side,phase;
 uniform vec3 pigment;
 uniform float alpha,selected;
 void main(){
  vec3 n=normalize(N);
  float rim=pow(1.-clamp(dot(n,normalize(-P)),0.,1.),2.);
  float shade=.29+.69*max(0.,dot(n,normalize(vec3(-.42,.55,1.))))+.18*rim;
  vec3 color=pigment*shade;
  float opacity=mix(alpha*(.38+1.65*rim),.94,selected);
  if (skin>.5) {
    float press=1.-smoothstep(.063,.198,phase);
    float r=length(local-vec3(side*110.,4.,123.6));
    float pad=press*(1.-smoothstep(3.,12.,r));
    float ring=press*exp(-pow(abs(r-5.-phase*52.)*.67,2.));
    color+=vec3(1.12,.47,.163)*(ring+pad);
    opacity=max(opacity,.79*pad+.57*ring);
  }
  gl_FragColor=vec4(color,opacity*visibleAt(local));
  #include <colorspace_fragment>
 }`;

export function nerveScene(body?: BodyMeshes): InteriorScene {
  const d = diorama();
  const phase = { value: 0 },
    cut = { value: 0 },
    sole = { value: 0 },
    side = { value: 1 };
  const pieces = (id: string, geometry: T.BufferGeometry, kind = 0, sign = 0) => {
    const mat = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        phase,
        cut,
        sole,
        kind: { value: kind },
        activeSide: { value: 0 },
        alpha: { value: 1 },
        selected: { value: 0 },
        enlarge: { value: 0.4 },
      },
    });
    const mesh = d.add(id, new T.Mesh(geometry, mat));
    mesh.userData.sign = sign;
    mesh.frustumCulled = true;
    return mesh;
  };
  const wiresMeshes = Object.keys(wires).map((id) => pieces(id, nerveGeometry(id)));
  ascendingTouch(body!, (id, g, kind, sign) => wiresMeshes.push(pieces(id, g, kind, sign)));
  const outline = (name: string, g: T.BufferGeometry, hex: number, opacity: number, skin = false) => {
    const mat = new T.ShaderMaterial({
      vertexShader: contextVertex,
      fragmentShader: contextFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        phase,
        side,
        sole,
        skin: { value: skin ? 1 : 0 },
        pigment: { value: new T.Color(hex) },
        alpha: { value: opacity },
        selected: { value: 0 },
      },
    });
    const mesh = d.add(name, new T.Mesh(g, mat));
    return { mesh, opacity };
  };
  const anatomy = [
    outline("", body!.get("skin")!.geometry.clone(), 0x75c8ed, 0.156, true),
    outline("", body!.get("bones")!.geometry.clone(), 0xe2ceb1, 0.084),
    outline("brain", body!.get("brain")!.geometry.clone(), 0xe6a9bf, 0.34),
    outline("cord", spinalCord(), 0xd5affa, 0.69),
  ];
  const direction = new T.Vector3();

  return {
    ...d,
    pick(ray) {
      // Find the nearest widened segment even when the true radius is
      // below a pixel. Skip the translucent body wall.
      const shown = (h: T.Intersection) =>
        h.object.visible && (!sole.value || (h.point.y < 136 && h.point.x * sole.value > 16));
      let best = Infinity,
        key: string | undefined;
      const nearStroke = (candidate: T.Raycaster) => {
        const hits = candidate.intersectObjects(wiresMeshes, false).filter(shown);
        if (hits.length) {
          key = hits[0].object.name;
          best = hits[0].distance;
        }
      };
      nearStroke(ray);
      if (!key && ray.camera instanceof T.PerspectiveCamera) {
        const original = ray.ray.direction.clone();
        const tryRay = new T.Raycaster(ray.ray.origin, direction);
        for (const a of [0.0017, 0.0034, 0.006]) {
          for (let k = 0; k < 8; k++) {
            const t = (k * Math.PI) / 4;
            direction
              .set(a * Math.cos(t), a * Math.sin(t), 0)
              .applyQuaternion(ray.camera.quaternion)
              .add(original)
              .normalize();
            tryRay.ray.direction.copy(direction);
            const hit = tryRay.intersectObjects(wiresMeshes, false).find(shown);
            if (hit && hit.distance < best) {
              key = hit.object.name;
              best = hit.distance;
            }
          }
          if (key) break;
        }
      }

      return key ?? (sole.value ? undefined : d.pick(ray));
    },
    update(_f, _dt, _breath, target, _i, t = 0, _late, study) {
      const s = soleSignal(t, study?.foot ?? "left", !!study?.blocked);
      side.value = s.side === "left" ? 1 : -1;
      const zone = d.group.userData.zone ?? "";
      sole.value =
        zone === "nerve-sole"
          ? side.value
          : zone.startsWith("nerve-on-") && zone.includes("plantar")
            ? zone.startsWith("nerve-on-right-")
              ? -1
              : 1
            : 0;
      phase.value = s.at;
      cut.value = s.stopped ? 1 : 0;
      for (const mesh of wiresMeshes) {
        const id = mesh.name;
        const path = mesh.userData.sign;
        mesh.visible = !path || path === side.value;
        if (!mesh.visible) continue;
        const active = !!path || (wires[id].side === s.side && legPart(id) >= 0);
        const detail =
          zone === "nerve-cross" ||
          zone === "nerve-cortex" ||
          zone === "nerve-roots" ||
          zone === "nerve-on-crossing" ||
          zone === "nerve-on-relay" ||
          zone === "nerve-on-cortex";
        const chosen = id === target,
          dim = !!target && !chosen;
        const u = mesh.material.uniforms;
        u.activeSide.value = Number(active);
        u.selected.value = Number(chosen);
        u.alpha.value = dim ? 0.113 : chosen || active ? 1 : detail ? 0.166 : 0.814;
        u.enlarge.value = u.kind.value > 1 ? 0 : chosen ? 1.38 : active ? 1.05 : 0.48;
        mesh.renderOrder = chosen ? 5 : active ? (u.kind.value > 1 ? 3 : 2) : 0;
      }
      for (const { mesh, opacity } of anatomy) {
        const u = mesh.material.uniforms;
        const chosen = !!target && mesh.name === target;
        u.selected.value = Number(chosen);
        u.alpha.value =
          opacity *
          (target ? 0.45 : zone === "nerve-cross" ? 0.65 : zone === "nerve-cortex" && !mesh.name ? 0.46 : 1);
        mesh.renderOrder = chosen ? 1 : -3;
      }
    },
  };
}
