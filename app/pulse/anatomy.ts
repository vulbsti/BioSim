import { loadSurface } from "../surfaces/data";
import { lighting, motion } from "../surfaces/light";
import { leaflets } from "./leaflets";
import { fitInnerRim, valveOrigin, valveNormal, leafletGroup, leafletIds } from "./valveSeat";
import { prepareRidges, trabeculae } from "./trabeculae";
import { chamberContents, oxygenShades, type OxygenSides } from "./chamberContents";
import { bloodStreams } from "./streams";
import {
  throughBlood,
  sectionMotion,
  pickGLSL,
  partId,
  type ChamberPart,
  chamberPartId,
  supportHit,
  contraction,
  atrialPull,
  cutAt,
  cutSurface,
  cutGLSL,
  papillary,
  chamberCenters,
  fourChamberNormal,
  outletNormal,
  outletDepthAt,
} from "./section";
import { headForMesh, valveHit } from "./supports";
import { vesselCut } from "./vesselCut";
import { refine } from "./refine";
import { cast, moveCast, markers } from "./chambers";
import * as T from "three";
import type { Atlas } from "../anatomy";
import { decodeModelResponse } from "../model-download";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { HeartCycle, Valve } from "../simulation/heart";
import { atPhase, transport, type Chamber } from "../simulation/heart";
import { inlets } from "./atrialInlets";
import { pulse, stroke, type Circulation } from "./model";

const vertexShader = `
${motion}
${sectionMotion}
attribute float kind,wallSide;
#ifdef PAPILLARY
attribute float papillaryId;
varying float muscleKey;
#endif
#ifdef TRABECULAE
attribute float attachment,exposure;
varying float rise,crest;
#endif
#ifdef SURFACE
attribute float contact,fat;
attribute vec3 rimShift;
attribute vec4 vesselAnchor;
uniform vec3 planeNormal;
varying float retreat;
uniform float roomKey;
varying vec2 baked;
#endif
varying vec3 pos,norm,eye,local;
varying float tissue;
uniform float squeeze,atrium,breath;
void main(){
 pos=position;
 tissue=kind;
 #ifdef PAPILLARY
 muscleKey=papillaryId;
 #endif
 #ifdef TRABECULAE
 rise=attachment;crest=exposure;
 #endif
 vec3 p=position;
 vec3 n=normal;
 #ifdef SURFACE
 baked=vec2(contact,fat);
 if(roomKey>0.)p+=rimShift;
 #endif
 wallPose(p,n,squeeze,atrium,wallSide);
 if(kind>5.5){p=position;n=normal;if(kind>6.5){p.xz*=1.+.025*breath;p.y-=breath*5.;}}
 #ifdef SURFACE
 retreat=0.;
 if(vesselAnchor.w>0.){
   vec3 root=vesselAnchor.xyz, rn=normal;
   wallPose(root,rn,squeeze,atrium,1.);
   retreat=max(0.,dot(root-p,planeNormal)+vesselAnchor.w);
 }
 #endif
 local=p;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 norm=normalMatrix*n;eye=-mv.xyz;
}`;
const fragmentShader = `
${lighting}
#ifdef SURFACE
varying float retreat;
varying vec2 baked;
#endif
varying vec3 pos,norm,eye,local;
varying float tissue;
${cutGLSL}
${pickGLSL}
${throughBlood}
vec4 chamberDistances(vec3 p){
 return vec4(${(["la", "lv", "ra", "rv"] as const).map((id) => "distance(p,vec3(" + chamberCenters[id].toArray().join(",") + "))").join(",")});
 }
float chamber(vec3 p){
 vec4 d=chamberDistances(p);
 float m=min(min(d.x,d.y),min(d.z,d.w));
 return m==d.x?3.:m==d.y?4.:m==d.z?5.:6.;
}
#ifdef PAPILLARY
varying float muscleKey;
#endif
#ifdef TRABECULAE
 varying float rise,crest;
#endif
// Close range from the blood side. Anchor the fine folds to
// undeformed muscle so the texture follows the contraction.
vec3 endocardium(vec3 p,vec3 E,vec3 N,float roomKey,bool fromOutside){
 vec3 v=normalize(E),n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 // Muscle grain follows the long axis of this ventricle. Filter
 // the finest fibres as their projection narrows at a grazing angle.
 vec3 axis=roomKey==${partId("rv")}. ? normalize(vec3(32.,-16.,31.)) : normalize(vec3(29.,-24.,32.));
 vec3 lateral=normalize(cross(axis,vec3(0.,1.,0.)));
 vec3 st=vec3(dot(p,lateral),dot(p,cross(lateral,axis)),dot(p,axis));
 float broad=field(p*.139);
 float cloud=field(st*vec3(.32,.42,.091)+broad*.57);
 vec2 lateralGrain=st.xy+vec2(.45*cloud+.14*sin(st.z*.49),.46*broad);
 float sinew=field(vec3(lateralGrain*1.69,st.z*.21)+cloud*.78);
 float ribbon=field(vec3(lateralGrain*4.35,st.z*.62)+sinew*.94);
 float pt=length(fwidth(p));
 float cuticle=1.-smoothstep(.081,.35,pt);
 float pores=mix(.5,field(p*12.7+.54*ribbon),cuticle);
 vec3 warp=vec3(lateralGrain+vec2(.29*sinew,.24*ribbon),st.z*.148);
 float braid=field(warp*8.62+vec3(.18*pores));
 float fibre=smoothstep(.55,.77,.42*braid+.39*ribbon+.19*sinew)*cuticle;
 float fold=smoothstep(.14,.86,.64*cloud+.36*sinew);
 float line=smoothstep(.56,.83,ribbon*.63+sinew*.37);
 float relief=.14*broad+.083*fold+.053*sinew+.017*ribbon+.005*pores+.009*fibre;
 #ifdef TRABECULAE
 relief+=.041*cloud+.011*sinew;
 #endif
 #ifdef PAPILLARY
 relief+=.061*cloud+.049*sinew;
 #endif
 vec3 dx=dFdx(-E),dy=dFdy(-E),a=cross(dy,n),b=cross(n,dx);
 float det=dot(dx,a);
 n=normalize(n-sign(det)*(a*dFdx(relief)+b*dFdy(relief))/max(abs(det),.000002));
 vec3 key=normalize(vec3(-.51,.75,.68)),rim=normalize(vec3(.7,.3,.54));
 float spark=pow(max(.0,dot(n,normalize(v+key))),48.);
 float second=pow(max(.0,dot(n,normalize(v+rim))),94.);
 float facing=clamp(dot(n,v),.0,1.);
 float diffuse=.285+.49*max(.0,dot(key,n))+.29*facing+.19*max(.0,dot(rim,n));
 float gloss=(.78+.37*pores)*(.68+.55*fold);
 vec3 c=mix(vec3(.19,.036,.042),vec3(.675,.206,.153),.46*broad+.32*cloud+.14*sinew+.08*ribbon);
 c=c*diffuse+vec3(.119,.068,.047)*line+vec3(.083,.012,.004)*pow(1.-facing,1.4);
 #ifdef PAPILLARY
 c=c*vec3(1.16,1.23,1.2)+vec3(.041,.019,.014)*sinew;
 #elif defined(TRABECULAE)
 // Exposure is baked from the space remaining between bundles,
 // so the crest stays bright and a tunnel beneath it stays dark.
 float sky=smoothstep(.05,.93,crest);
 float exposed=sky*(.69+.31*rise);
 float mottling=smoothstep(.23,.77,.26*cloud+.28*fold+.29*broad+.17*ribbon);
 vec3 body=mix(vec3(.38,.068,.055),vec3(.83,.36,.27),mottling);
 float film=clamp(.11+.115*fold+.23*line+.37*fibre+.073*pores,0.,.84);
 vec3 lining=mix(body,vec3(.97,.695,.558),film);
 // Suppress glitter in glancing, distant fibres, leaving a
 // continuous film over the larger folds.
 float cavity=.135+.86*exposed;
 c=lining*cavity*(.19+.17*facing+.54*max(0.,dot(n,key))+.21*max(0.,dot(n,rim)));
 c+=vec3(.141,.022,.013)*(.3+.7*sky)*(1.-facing);
 c+=vec3(.118,.064,.049)*exposed*fibre;
 gloss*=.055+.8*exposed;
 #else
 // The deep recesses between bundles receive little direct light.
 float apex=smoothstep(25.,55.,dot(p-vec3(8.,-27.,-18.),axis));
 c*=vec3(1.)-vec3(.43,.54,.57)*apex;
 c+=vec3(.074,.055,.043)*fibre*(1.-.6*apex);
 gloss*=1.-.84*apex;
 #endif
 // A broader wet reflection follows the crest as the wall rolls.
 float sheen=pow(max(0.,dot(n,normalize(v+vec3(-.36,.69,-.18)))),9.);
 c+=vec3(.86,.88,1.)*.115*sheen*gloss;
 c+=vec3(1.,.86,.81)*(.49*spark+.54*second+.068*pow(1.-facing,3.))*gloss;
 float depth=fromOutside ? .74*smoothstep(1.,36.,-acrossCut(local)) : smoothstep(9.,61.,length(E));
 #ifdef TRABECULAE
 c-=.38*max(c-.73,vec3(0.));
 return mix(c,vec3(.094,.012,.017),.64*depth);
 #else
 return mix(c,vec3(.083,.012,.016),.73*depth);
 #endif
}
uniform float deficit,highlight,chest,section,sideGlow,lensOn,roomKey,outletDepth,linedOutlet,sectionRoots;
uniform vec3 seatCenter,seatNormal;
uniform vec3 selectedCenter;

#ifdef SURFACE
uniform vec2 returning;
// Colour and pick the original moving wall at a vein mouth. Work
// in rest coordinates so the edge and the sample contract together.
void mouth(vec3 p,vec3 axis,float radius,float code,inout vec3 best){
 float along=dot(p,axis);
 float radial=length(p-along*axis);
 float d=length(vec2(radial,along*.66));
 float extent=radius+3.7;
 float glow=1.-smoothstep(extent*.77,extent*1.66,d);
 if(glow>best.x)best=vec3(glow,along,code);
}
vec3 arrival(vec3 p){
 vec3 closest=vec3(0.);
 ${inlets
   .map(
     ({ room, id, center, axis, radius }) =>
       `if(roomKey==${partId(room)}.)mouth(p-vec3(${center.join(",")}),vec3(${axis.join(",")}),${radius},${chamberPartId(id)}.,closest);`,
   )
   .join("\n")}
 return closest;
}
#endif
void main(){
 vec3 n=normalize(norm);
 vec3 view=normalize(eye);
 if(!gl_FrontFacing)n=-n;
 float edge=pow(1.-max(0.,dot(n,view)),2.);
 if(tissue>5.5){
 float bone=1.-step(6.5,tissue);
 float alpha=mix(.066+edge*.29,.038+edge*.17,bone)*chest;
 gl_FragColor=vec4(mix(vec3(.23,.54,.69),vec3(.58,.73,.86),bone),alpha);
 return;
 }
 // Great-vessel exteriors include closed ends. From within a
 // chamber use the continuous valve roots, never those end faces.
 if(roomKey>0.&&tissue>.5)discard;
 // From above the outlet, keep the inner arterial lining in place of
 // closed triangles on the outer atlas at the vessel attachment.
 if(outletDepth>.5&&dot(pos-seatCenter,seatNormal)>-outletDepth)discard;
 // The closed ends of the two original atlas shells run through
 // the working outlets. Only trim within the roots replaced in a cut.
 if(sectionRoots>.5 && tissue>.5 && tissue<2.5){
   bool left=tissue<1.5;
   vec3 delta=pos-(left?vec3(${valveOrigin("aortic").toArray().join(",")}):vec3(${valveOrigin("pulmonary").toArray().join(",")}));
   vec3 axis=left?vec3(${valveNormal("aortic").toArray().join(",")}):vec3(${valveNormal("pulmonary").toArray().join(",")});
   float z=dot(delta,axis);
   float r=length(delta-axis*z);
   if(left?z> -11.&&z<10.&&r<12.7:z> -4.&&z<8.&&r<14.7) discard;
 }
 // A second lining continues from this chamber into the artery. Trim
 // only the overlapping part of the simplified ventricular wall.
 if(linedOutlet>.5){
   vec3 delta=pos-seatCenter;
   float z=dot(delta,seatNormal);
   // The ventricular shell reaches past the valve, inside the
       // ascending aorta. Let its continuous lining bound that space.
       float r=length(delta-z*seatNormal);
       if(linedOutlet>1.5){
          if(z> -8.&&z<43.&&r<15.+.14*max(z-17.,0.))discard;
       }else if(z> -10.95&&z<20.&&r<18.9)discard;
 }
 #ifdef SURFACE
 if(section>.5&&acrossCut(local)+retreat>0.)discard;
 #elif defined(PAPILLARY)
 if(section>.5&&(roomKey>0.||lensOn>.5)&&acrossCut(local)>0.)discard;
 #else
 if(section>.5&&acrossCut(local)>0.)discard;
 #endif
 if(lensOn>.5&&(tissue>.5||dot(pos-seatCenter,seatNormal)>-4.))discard;
 #ifndef SURFACE
 if(tissue>.5&&tissue<2.5&&(pos.y>76.||pos.y< -81.||pos.x>60.||pos.x< -62.))discard;
 vec2 baked=vec2(0.);
 #endif
 #if defined(TRABECULAE)
 float keyId=${partId("ridges")}.;
 #elif defined(PAPILLARY)
 float keyId=focus==2.&&picking<.5?2.:muscleKey;
 #else
 float keyId=roomKey==0.&&plane<15.&&tissue<.5?chamber(pos):1.;
 #endif
 if(lensOn>.5)keyId=6.;
 vec3 mouthData=vec3(0.);
 #ifdef SURFACE
 if(roomKey==${partId("la")}.||roomKey==${partId("ra")}.){
  mouthData=arrival(pos);
  if(mouthData.x>.18)keyId=mouthData.z;
 }
 #endif
 if(picking>.5){gl_FragColor=idColor(keyId);return;}
 if(roomKey>0.){
    vec3 wall=endocardium(pos,eye,norm,roomKey,false);
   #ifdef SURFACE
   if(mouthData.x>0.){
     float curl=field(pos*.54)+.33*field(pos*1.66);
     float current=.5+.5*sin(.65*mouthData.y+curl*3.+returning.x*18.84956);
     float highlight=pow(current,3.)*smoothstep(0.,240.,abs(returning.y));
     float shine=mouthData.x*(.09+.19*curl+.24*highlight+.19*float(focus==mouthData.z));
     wall+=vec3(.961,.427,.267)*shine;
   }
   #endif
   float opacity=emphasis(keyId);
   if(mouthData.x>0. && focus>1. && focus==mouthData.z)
      opacity=mix(.17,1.,smoothstep(.0,1.,mouthData.x));
   gl_FragColor=vec4(inBlood(wall,eye,roomKey),opacity);
    return;
 }
 vec3 c=illuminate(pos,eye,norm,pigment(tissue),.65,baked.x,baked.y,tissue);
 if(tissue<.5){
 float local=1.-smoothstep(15.,56.,length(pos-vec3(36.,-55.,28.)));
 c=mix(c,vec3(.18,.105,.23),local*min(1.,deficit*1.95));
 }
 if(section>.5&&tissue<.5){
    vec3 outerColor=c;
    float depth=-acrossCut(local);
    float pocket=1.-smoothstep(16.,31.,distance(pos,selectedCenter));
    float mottled=field(1.27*pos);
    vec3 liveColor=mix(vec3(.42,.035,.036),vec3(.9,.28,.21),field(.38*pos)+.12*mottled);
    float light=.57+.44*clamp(dot(n,normalize(vec3(-.5,.76,.75))),0.,1.);
    c=mix(c,liveColor*light,.38);
    c*=.85+.18*mottled;
    c*=1.-.47*smoothstep(3.,33.,depth);
    c+=mix(vec3(.045,.19,.28),vec3(.27,.062,.017),sideGlow)*pocket;
    c+=vec3(.35,.135,.057)*(1.-smoothstep(.1,1.,depth));
    #ifdef SURFACE
      // At a shallow opening the outer muscle is still lit from the
      // outside. Introduce cavity shading as the plane reaches the heart.
      c=mix(c,outerColor,smoothstep(14.,49.,plane));
    #endif
    #ifdef PAPILLARY
      if(lensOn<.5){
        float side=muscleKey>=${partId("tricuspid-septal")}. ? ${partId("rv")}. : ${partId("lv")}.;
        vec3 lining=endocardium(pos,eye,norm,side,true);
        c=lining*vec3(1.07,1.13,1.13)+vec3(.043,.023,.012)*(.7+mottled);
      }else c=c*1.19+vec3(.14,.075,.026);
    #elif defined(TRABECULAE)
      float shine=pow(max(0.,dot(n,normalize(view+normalize(vec3(-.4,.61,.84))))),38.);
      c=c*(.78+.52*light)+vec3(.105,.035,.023)+vec3(.64,.4,.32)*shine;
    #endif
 }
 if(tissue>4.5)c+=vec3(.44,.27,.16)*highlight;
 #ifdef GHOST
 gl_FragColor=vec4(c,.047+.17*edge);
 #else
 float alpha=emphasis(keyId);
 #ifdef SURFACE
 // The picking IDs meet at a mathematical bisector. Keep it out
 // of the image. Let the tissue fade across the septum instead.
 if(roomKey==0. && lensOn<.5 && focus>=3. && focus<=6. && tissue<.5 && plane<15.){
   vec4 d=chamberDistances(pos);
   vec4 selected=1.-step(.5,abs(vec4(3.,4.,5.,6.)-focus));
   float localDistance=dot(d,selected);
   d+=1000.*selected;
   float other=min(min(d.x,d.y),min(d.z,d.w));
   float highlightRoom=smoothstep(-3.,13.,other-localDistance)*(1.-smoothstep(27.,44.,localDistance));
   alpha=.14+.76*highlightRoom;
   c+=vec3(.14,.053,.02)*highlightRoom;
 } else
 #endif
 if(focus>.5&&alpha==1.)c+=vec3(.14,.053,.02);
 #ifdef TRABECULAE
  c*=.32+.68*smoothstep(.06,.84,rise);
  if(focus==keyId)c*=.86;
 #else
  if(focus==${partId("ridges")}.&&tissue<.5)alpha+=.22*(1.-smoothstep(-60.,-30.,pos.y));
 #endif
 gl_FragColor=vec4(c,alpha);
 #endif
}`;

export async function anatomy(signal: AbortSignal) {
  const catalogue = async (file: string): Promise<Atlas> => {
    const res = await fetch("/models/" + file + ".json", { signal });
    if (!res.ok) throw Error(file);
    return res.json();
  };
  const [atlas, lungs, surface] = await Promise.all([
    catalogue("atlas"),
    catalogue("lung-surfaces"),
    loadSurface("heart", signal),
    prepareRidges(),
  ]);
  const model = prepareHeart(surface);
  await model.build(atlas, false, signal);
  return {
    ...model,
    loadChest: () => Promise.all([model.build(atlas, true, signal), model.build(lungs, true, signal)]),
  };
}

// Body has already decoded these surfaces in atlas mm. Work in a
// private copy so that opening a wall never translates the outside view.
export function sectionFromBody(exterior: T.BufferGeometry, sources: Map<string, T.BufferGeometry>) {
  const surface = exterior.clone();
  const model = prepareHeart(surface.getAttribute("fat") ? surface : null);
  for (const id of leafletIds) model.valves.add(id);
  for (const [sourceId, source] of sources) {
    const key = Number(sourceId.slice(2));
    if (!papillary.has(key) && !(key >= 2422 && key <= 2425)) continue;
    const g = source.clone().translate(-20, -1332, -22);
    model.addInside(sourceId, papillary.has(key) ? 10 : 8, g);
  }
  if (!surface.hasAttribute("kind"))
    surface.setAttribute(
      "kind",
      new T.BufferAttribute(new Float32Array(surface.attributes.position.count), 1),
    );
  // Fallback atlas surfaces need the same coordinate origin.
  if (!surface.getAttribute("fat")) surface.translate(-20, -1332, -22);
  model.present([surface], false);
  return model;
}

function prepareHeart(surface: T.BufferGeometry | null) {
  const noise = new Uint8Array(256 * 256);
  let seed = 47;
  for (let i = 0; i < noise.length; i++) noise[i] = (seed = (seed * 16807) % 2147483647) % 256;
  const grain = new T.DataTexture(noise, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = grain.minFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const uniforms = {
    picking: { value: 0 },
    lensOn: { value: 0 },
    outletDepth: { value: 0 },
    linedOutlet: { value: 0 },
    sectionRoots: { value: 0 },
    seatCenter: { value: new T.Vector3() },
    seatNormal: { value: new T.Vector3() },
    focus: { value: 0 },
    squeeze: { value: 0 },
    shortening: { value: new T.Vector2() },
    atrialDraw: { value: new T.Vector2() },
    atrium: { value: 0 },
    breath: { value: 0 },
    deficit: { value: 0 },
    highlight: { value: 0 },
    chest: { value: 1 },
    plane: { value: 200 },
    cutBack: { value: 0 },
    planeNormal: { value: fourChamberNormal.clone() },
    section: { value: 0 },
    sideGlow: { value: 1 },
    roomKey: { value: 0 },
    returning: { value: new T.Vector2() },
    // Only the insulin journey tags a valve and the receiving or ejecting chamber.
    tracerKeys: { value: new T.Vector2() },
    tracerTint: { value: new T.Vector3(0.095, 0.92, 0.81) },
    oxygenShade: { value: new T.Vector2() },
    selectedCenter: { value: new T.Vector3() },
  };
  const tissue = new T.ShaderMaterial({
    defines: surface ? { SURFACE: 1 } : {},
    vertexShader,
    fragmentShader,
    uniforms,
    side: T.DoubleSide,
  });
  const context = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const section = cutSurface(uniforms);
  const streams = bloodStreams(uniforms);
  const contents = chamberContents(uniforms);
  const muscles = new T.Group();
  // The selected head still writes depth when its neighbours fade.
  // Sharing a transparent draw state exposes the back of the muscle.
  const muscleMaterials = new Map<number, T.ShaderMaterial>();
  const bundle = tissue.clone();
  bundle.uniforms = uniforms;
  bundle.defines = { TRABECULAE: 1 };
  const valves = leaflets(grain, uniforms);
  const heart = new T.Group();
  const ribs = new T.Group();
  const cavities = new T.Group();
  const chambers: Record<number, Chamber> = { 2422: "lv", 2423: "rv", 2424: "ra", 2425: "la" };
  const blood = new Map<Chamber, ReturnType<typeof cast>>();
  const arrows = markers();
  cavities.add(arrows.group);
  const ghost = tissue.clone();
  ghost.uniforms = uniforms;
  ghost.transparent = true;
  ghost.depthWrite = false;
  ghost.blending = T.AdditiveBlending;
  ghost.side = T.FrontSide;
  ghost.defines = { ...tissue.defines, GHOST: 1 };
  const greatRed = [3413, 3411, 3417, 3483, 3479, 3427, 2925, 2933, 3020];
  const greatBlue = [2966, 3019, 2924, 3645, 3441];
  function type(id: string, name: string) {
    const i = Number(id.slice(2));
    if (leafletGroup(id)) return 9;
    if (papillary.has(i)) return 10;
    if (chambers[i]) return 8;
    if (/ rib$|thoracic vertebra$|clavicle$|sternum$|manubrium$/i.test(name)) return 6;
    if (id.startsWith("BP3D3")) return 7;
    if (surface) return -1;
    if ([2428, 2438, 2439].includes(i)) return 0;
    if (greatRed.includes(i)) return 1;
    if (greatBlue.includes(i)) return 2;
    if (i === 2631) return 5;
    if (i >= 2632 && i <= 2737) return /vein|sinus/i.test(name) ? 4 : 3;
    return -1;
  }
  function addInside(sourceId: string, k: number, g: T.BufferGeometry) {
    if (k === 10) {
      const mg = refine(g, 2);
      mg.setAttribute("kind", new T.BufferAttribute(new Float32Array(mg.getAttribute("position").count), 1));
      const id = headForMesh(Number(sourceId.slice(2)));
      mg.setAttribute(
        "papillaryId",
        new T.BufferAttribute(
          new Float32Array(mg.getAttribute("position").count).fill(partId(id ?? "supports")),
          1,
        ),
      );
      const pap = tissue.clone();
      pap.uniforms = uniforms;
      pap.defines = { PAPILLARY: 1 };
      muscleMaterials.set(partId(id ?? "supports"), pap);
      const muscle = new T.Mesh(mg, pap);
      muscle.name = sourceId;
      muscles.add(muscle);
      section.include(mg, "supports");
      g.dispose();
    } else if (k === 8) {
      const id = chambers[Number(sourceId.slice(2))];
      contents.add(id, g);
      if (id === "lv" || id === "rv") {
        const ridges = trabeculae(id);
        const relief = new T.Mesh(ridges, bundle);
        relief.name = id + " ridges";
        muscles.add(relief);
        section.include(ridges, "ridges");
      }
      const m = cast(g, id, grain);
      g.dispose();
      blood.set(id, m);
      cavities.add(m);
    }
  }
  async function build(a: Atlas, body: boolean, signal: AbortSignal) {
    const geometry: T.BufferGeometry[] = [];
    await Promise.all(
      a.chunks.map(async (chunk, ci) => {
        const selected = a.parts.filter(
          (p) => p.chunk === ci && type(p.id, p.name) >= 0 && [6, 7].includes(type(p.id, p.name)) === body,
        );
        if (!selected.length) return;
        const zip = !!chunk.gzip && typeof DecompressionStream !== "undefined";
        const data = await decodeModelResponse(
          await fetch(zip ? chunk.gzip! : chunk.url, { signal }),
          chunk.bytes,
          zip,
        );
        for (const p of selected) {
          const k = type(p.id, p.name);
          if (k === 9) {
            valves.add(p.id);
            continue;
          }
          const g = new T.BufferGeometry();
          const coords = new Float32Array(data, p.positions, p.vertexCount * 3).slice();
          for (let j = 0; j < coords.length; j += 3) {
            coords[j] = coords[j] * 1000 - 20;
            coords[j + 1] = coords[j + 1] * 1000 - 1332;
            coords[j + 2] = coords[j + 2] * 1000 - 22;
          }
          g.setAttribute("position", new T.BufferAttribute(coords, 3));
          g.setAttribute(
            "normal",
            new T.BufferAttribute(new Int16Array(data, p.normals, p.vertexCount * 3), 3, true),
          );
          g.setAttribute("kind", new T.BufferAttribute(new Float32Array(p.vertexCount).fill(k), 1));
          g.setIndex(new T.BufferAttribute(new Uint32Array(data, p.indices, p.indexCount), 1));
          if (k === 10 || k === 8) addInside(p.id, k, g);
          else geometry.push(g);
        }
      }),
    );
    if (signal.aborted) return;
    present(geometry, body);
  }
  function present(geometry: T.BufferGeometry[], body: boolean) {
    const combined =
      !body && surface
        ? surface.translate(-20, -1332, -22)
        : geometry.length === 1
          ? geometry[0]
          : mergeGeometries(geometry);
    const mesh = new T.Mesh(combined, body ? context : tissue);
    (body ? ribs : heart).add(mesh);
    if (!body) {
      if (surface) {
        fitInnerRim(combined);
        combined.setAttribute("vesselAnchor", vesselCut(combined));
      }
      heart.add(new T.Mesh(combined, ghost));
      section.include(combined, "wall");
      contents.lining(combined);
      heart.add(section.group, muscles, streams.group, contents.group);
    }
  }
  const selectionTarget = new T.WebGLRenderTarget(1, 1, { stencilBuffer: true });
  let partPixels = new Uint8Array(4);
  function fade(material: T.ShaderMaterial, active: boolean) {
    material.transparent = active;
    material.depthWrite = !active;
  }
  function emphasize(id: number) {
    uniforms.focus.value = id;
    valves.resolveSupports(uniforms.lensOn.value ? 0 : id);
    if (uniforms.lensOn.value) {
      for (const material of [tissue, ...muscleMaterials.values(), bundle])
        fade(material, id > 0 && id !== 6);
      fade(valves.lining, id > 0 && id !== 5);
      for (const mesh of valves.surfaces) fade(mesh.material, id > 0);
      return;
    }
    fade(tissue, id > 1);
    fade(section.material, id > 1);
    for (const [key, mat] of muscleMaterials) fade(mat, id > 0 && id !== key && id !== partId("supports"));
    fade(bundle, id > 0 && id !== partId("ridges"));
    for (const mesh of valves.surfaces)
      fade(
        mesh.material,
        id > 0 && id !== mesh.material.uniforms.keyId.value && id !== mesh.material.uniforms.flap.value,
      );
  }
  // A local pass through the actual clipped, moving geometry. Raycasts
  // alone would pick through the cut or hit last frame's valve position.
  function pick(
    renderer: T.WebGLRenderer,
    scene: T.Object3D,
    camera: T.PerspectiveCamera,
    x: number,
    y: number,
  ) {
    const aspect = camera.aspect,
      view = camera.view?.enabled ? { ...camera.view } : undefined,
      target = renderer.getRenderTarget(),
      focus = uniforms.focus.value;
    // A square tissue view and a full-viewport beat use different pixel grids.
    const w = target?.width ?? renderer.domElement.width,
      h = target?.height ?? renderer.domElement.height;
    try {
      emphasize(0);
      uniforms.focus.value = focus;
      uniforms.picking.value = 1;
      const room = uniforms.roomKey.value;
      const support =
        !uniforms.lensOn.value &&
        (room === partId("lv") ||
          room === partId("rv") ||
          (room === 0 && uniforms.section.value && uniforms.plane.value < 15));
      // In a small whole-body lens the cords are only a few pixels
      // apart. Scale the tolerance with the rendered section so a
      // nearby cord does not take a tap in the open chamber.
      const reach = (support ? 4 : uniforms.lensOn.value ? 2.5 : 0) * renderer.getPixelRatio();
      const radius = Math.ceil(support && target ? Math.min(reach, w / 140) : reach);
      const size = 2 * radius + 1;
      if (selectionTarget.width !== size) {
        selectionTarget.setSize(size, size);
        partPixels = new Uint8Array(4 * size * size);
      }
      // Crop the touch tile out of the existing image. On a portrait
      // display that image already frames the valve above the controls.
      const left = Math.floor(w * x) - radius,
        top = Math.floor(h * y) - radius;
      if (view) {
        const sx = view.width / w,
          sy = view.height / h;
        camera.setViewOffset(
          view.fullWidth,
          view.fullHeight,
          view.offsetX + sx * left,
          view.offsetY + sy * top,
          sx * size,
          sy * size,
        );
      } else camera.setViewOffset(w, h, left, top, size, size);
      renderer.setRenderTarget(selectionTarget);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(selectionTarget, 0, 0, size, size, partPixels);
      return support ? supportHit(partPixels, radius, room) : valveHit(partPixels, radius);
    } finally {
      renderer.setRenderTarget(target);
      camera.aspect = aspect;
      if (view) {
        camera.view = view;
        camera.updateProjectionMatrix();
      } else camera.clearViewOffset();
      uniforms.picking.value = 0;
      emphasize(focus);
    }
  }
  return {
    heart,
    bloodMotion: uniforms,
    pick,
    valves,
    ribs,
    cavities,
    blood,
    muscles,
    addInside,
    present,
    build,
    update(
      model: Pick<Circulation, "met"> & {
        gases?: OxygenSides;
        inRoom?: Chamber;
        outlet?: Valve;
        linedOutlet?: "aortic" | "pulmonary";
        rootCut?: number;
        externalRoot?: boolean;
      },
      cycle: HeartCycle,
      phase: number,
      breath: number,
      hot: boolean,
      inside: boolean,
      room: Chamber,
      wall: number,
      volumes: boolean,
      focus: ChamberPart,
      lens: Valve | null = null,
      detail = 0,
    ) {
      uniforms.lensOn.value = +!!lens;
      // The arch's intact sleeve ends 13 mm behind its valve. Stop
      // the adjacent ventricular surface just inside that lining.
      uniforms.outletDepth.value = model.outlet ? (model.externalRoot ? 12.5 : 5) : 0;
      uniforms.sectionRoots.value = +(model.rootCut !== undefined);
      uniforms.linedOutlet.value = model.linedOutlet === "aortic" ? 2 : +!!model.linedOutlet;
      const seat = lens ?? model.outlet ?? model.linedOutlet;
      if (seat) {
        uniforms.seatCenter.value.copy(valveOrigin(seat));
        uniforms.seatNormal.value
          .copy(valveNormal(seat))
          .multiplyScalar(seat === "mitral" || seat === "tricuspid" ? -1 : 1);
      }
      const sectional = inside && !volumes;
      emphasize(lens ? detail : sectional ? chamberPartId(focus) : 0);
      const planeHeight = sectional ? (model.rootCut ?? cutAt(wall)) : 200;
      uniforms.plane.value = planeHeight;
      outletNormal(model.rootCut ?? 200, uniforms.planeNormal.value);
      uniforms.cutBack.value = outletDepthAt(model.rootCut ?? 200);
      uniforms.section.value = +sectional;
      uniforms.selectedCenter.value.copy(chamberCenters[room]);
      uniforms.sideGlow.value = +(room[0] === "l");
      oxygenShades(uniforms.oxygenShade.value, model.gases);
      uniforms.roomKey.value = model.inRoom ? partId(model.inRoom) : 0;
      if (model.inRoom === "la" || model.inRoom === "ra") {
        const flow = transport(cycle, model.inRoom === "la" ? "toLeft" : "toRight", phase);
        uniforms.returning.value.set(flow.progress, flow.flux);
      }
      section.group.visible = sectional && wall < 100;
      section.update(planeHeight, !model.inRoom && !lens);
      muscles.visible = sectional;
      streams.group.visible = sectional && (wall < 100 || (!!model.inRoom && !model.outlet));
      if (streams.group.visible) streams.update(cycle, phase, model.inRoom);
      if (sectional) atrialPull(cycle, phase, uniforms.atrialDraw.value);
      else uniforms.atrialDraw.value.set(0, 0);
      uniforms.shortening.value.set(
        sectional ? contraction(cycle, phase, "lv") : 0,
        sectional ? contraction(cycle, phase, "rv") : 0,
      );
      heart.children[0].visible = !inside || !volumes;
      heart.children[1].visible = inside && volumes;
      cavities.visible = inside && volumes;
      arrows.group.visible = volumes;
      if (inside) {
        for (const [id, mesh] of blood) moveCast(mesh, id, cycle, phase, room === id);
        arrows.update(cycle, phase);
      }
      uniforms.squeeze.value = (1 - stroke(cycle, phase)) / 0.61;
      uniforms.atrium.value = 1 - atPhase(cycle.volume.la, phase) / cycle.summary.endDiastolic.la;
      contents.group.visible = sectional && planeHeight < 22;
      if (contents.group.visible) contents.update(cycle, phase, planeHeight);
      valves.group.visible = sectional;
      if (sectional)
        valves.inHeart(
          cycle,
          phase,
          uniforms.squeeze.value,
          uniforms.atrium.value,
          planeHeight,
          uniforms.planeNormal.value,
          uniforms.shortening.value,
          lens,
          model.externalRoot,
        );
      uniforms.breath.value = (1 - Math.cos(breath * 2 * Math.PI)) * 0.5;
      uniforms.deficit.value = 1 - model.met;
      uniforms.highlight.value = hot ? 1 : 0.2 * pulse(phase, cycle);
    },
    dispose() {
      selectionTarget.dispose();
      valves.dispose();
      section.dispose();
      streams.dispose();
      contents.dispose();
      for (const material of muscleMaterials.values()) material.dispose();
      bundle.dispose();
      muscles.children.forEach((m) => (m as T.Mesh).geometry.dispose());
      ghost.dispose();
      arrows.dispose();
      for (const m of blood.values()) {
        m.geometry.dispose();
        m.material.dispose();
      }
      grain.dispose();
      tissue.dispose();
      context.dispose();
      (heart.children[0] as T.Mesh | undefined)?.geometry.dispose();
      ribs.children.forEach((m) => (m as T.Mesh).geometry.dispose());
    },
  };
}
