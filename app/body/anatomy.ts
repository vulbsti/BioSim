import { skinTint } from "./heatControl";
import { portraitShade } from "./portraitShade";
import { strideJointCount } from "./strideRig";
import boneFits from "./boneFit.json" with { type: "json" };
import muscleFits from "./muscleFit.json" with { type: "json" };
import { sacScale } from "./gallbladderProfile";
import { attachChestMotion, ribIndex, layerNumber } from "./chestWall";
import { expressionParts } from "./expressionAtlas";
import {
  attachTubeMotion,
  bladderJoin,
  setTransit,
  tubeVertex,
  ureterSurface,
  urinaryTube,
} from "./urinaryTransit";
import { hasOrganPath, organPaths } from "./organVessels";
import { foodLight, tracerScale } from "./mealBlood";
import { insulinLight, insulinStep } from "./insulinRoute";
import { renalWall, renalVeins, renalContext } from "./renalConnections";
import { type LiverMode, onTree, hepaticTree, underLiver, liverPiece, liverLinks } from "./liverConnections";
import { pancreasConnection, glandRelief, juiceSignal } from "./pancreasConnections";
import { workingMuscle, muscleDeposit, exerciseWindow, exerciseBones, exerciseDepth } from "./perfusion";
import { bowelVolume } from "./bowelVolume";
import { bowelInterior } from "./bowelInterior";
import { intestinalState } from "./intestine";
import { gastricVolume } from "./stomachVolume";
import { returningAt } from "./outletFragments";
import { mealCurrent } from "./gastricTiming";
import { mouthfuls } from "./bolus";
import { mealInterior, mealSeats } from "./mealInterior";
import { drinkIntake, mealLocation } from "./balance";
import { mappedBed, mealFuel, used } from "./mealUse";
import { glandEntries } from "./glandSurface";
import { onForehead, type chosenSkin } from "./skinSite";
import { isMusclePart } from "./inspect";
import { hepaticBranches } from "./hepaticBranches";
import { gastricState, gastricMotion } from "./gastric";
import { isLandmark, landmarks, landmark } from "./landmarks";
import { deliveryIds } from "./trails";
import { thoraxIds } from "./pump";
import { papillary } from "../pulse/section";
import { headArteries } from "./headSupplyStudy";
import { inBrain, arteryParts } from "./cerebralArteries";
import { brainRanges, brainParts } from "./brainSurface";
import { deepBrainIds } from "./brainSection";
import { pancreaticRanges } from "./pancreasSites";
import { liverParts, liverRanges } from "./liverSurface";
import { heartRanges } from "./heartSurface";
import { bowelRanges, kidneyRanges, surfaceParts, lobeSupply } from "./surfaceParts";
import { airwaySurface, type Breath } from "./breathing";
import { pleuralLight } from "./lungSurface";
import { opticIds } from "./visualStudy";
import { armIds } from "./elbowStudy";
import { rightLegIds } from "./movement";
import { loadLayers, loadSurface, surfaces, type Surface } from "../surfaces/data";
import { exposedFace, faceDetails, faceMember, faceMeshes, faceShade, fitPortrait } from "./faceAssets";
import { bowelCoordinates, gutVertex } from "./gutWaves";
import { muscleStages } from "./recruitment";
import { abdominalSignal, transportLight, transportDefines } from "./abdominal";
import { atlasField, pigmentVolume } from "./atlasField";
import { archLight } from "./chestArch";
import { lightResponse, motion } from "../surfaces/light";
import * as T from "three";
import { mergeAttributes, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loadAtlas } from "../atlas-loader";
import type { Part } from "../anatomy";
import { createAnatomyIndex } from "../physical/anatomy-view";
import { decodeModelResponse } from "../model-download";
import { type Region } from "./organs";
import {
  interior,
  region,
  connections,
  sections,
  activity,
  catalog,
  direction,
  isLayer,
  type SourceRange,
  type Lens,
  type Interior,
  type Piece,
  type Detail,
} from "./explore";
import { refine } from "../pulse/refine";
import type { Frame, Case } from "./model";

const colors: Record<Exclude<Region, import("./landmarks").Landmark>, string> = {
  face: "#d69e82",
  brain: "#e9ae94",
  heart: "#fc5f4b",
  lungs: "#ce8178",
  liver: "#af4b41",
  pancreas: "#d7965c",
  gut: "#d48469",
  stomach: "#bd735c",
  bladder: "#d39973",
  kidneys: "#a44636",
  muscle: "#a44a39",
  skin: "#86c4e7",
  bones: "#d5c7ac",
  vessels: "#f75043",
};
export function classify(p: Part, index: ReturnType<typeof createAnatomyIndex>): Piece | undefined {
  const { name: n, id } = p;
  const extra = landmark(id);
  if (extra) return extra;
  if (id.startsWith("BP3D3-")) return "lungs";
  if (id === "FJ2810") return "skin";
  if (["FJ2428", "FJ2438", "FJ2439"].includes(id)) return "heart";
  if (index.groups.liver.has(id)) return "liver";
  if (index.groups.brain.has(id)) return "brain";
  if (/^(left |right )?(main bronchus( proper)?|trachea)$/i.test(n)) return "airway";
  if (n === "Pancreas") return "pancreas";
  if (n === "Stomach") return "stomach";
  if (n === "Urinary bladder") return "bladder";
  if (/ kidney$/i.test(n)) return "kidneys";
  if (/ ureter$/i.test(n)) return "ureters";
  if (/colon|rectum|ileum|jejunum|duodenum|cecum/i.test(n) && p.system === "digestive") return "gut";
  if (p.system === "arterial") return "vessels";
  if (p.system === "venous") return "veins";
  if (p.system === "muscular" || isMusclePart(id)) return "muscle";
  if (p.system === "skeletal" || p.system === "connective") return "bones";
}
function innerPart(p: Part, k: Piece): Interior | undefined {
  if (k === "liver") return; // Mapped once from hepaticBranches below.
  if (k === "brain") {
    if (/ventricle|cerebral aqueduct/i.test(p.name)) return "ventricles";
    if (/hippocampus/i.test(p.name)) return "hippocampi";
  }
  if (p.id === "FJ1742") return "callosum";
}
const vert = `
#ifdef CHEST
attribute vec4 chestShift;
uniform vec3 chestMotion;
varying float chestPart;
#endif
#ifdef STEP
attribute vec3 strideLink;
uniform bool takingStep;
uniform mat4 walkingJoints[${strideJointCount}];
#endif
${motion}
${tubeVertex}
#ifdef ORGAN_PATH
 attribute vec3 organPath;
 varying vec3 bloodway;
#endif
#ifdef CIRCULATION
 uniform vec4 transit;
 uniform float portalDetail;
 attribute vec4 channel;
 varying float signalPosition;
 attribute vec4 traffic;
 varying float onPath,caliber,covered;
 varying vec4 circulation;
#endif
#ifdef BRONCHUS
 #ifndef WINDPIPE
attribute vec2 airPath;
#endif
 varying float airwayTravel,airConnection;
#endif
#ifdef SURFACE
attribute float kind,contact,fat;
#ifdef CORONARY
#ifdef ARCH_OUTER
      attribute float archStation;
      varying float archAlong;
    #endif
    attribute float coronaryPath;
varying float mainSupply;
#endif
varying vec3 detail;
#endif
uniform float beat,breath,fill,meal,travel,workload;
uniform bool showPortrait;
#ifdef EPIDERMIS
attribute vec2 portraitShift;
varying float behindEar;
#endif
uniform bool underRibs;
uniform vec3 deform;
uniform vec4 stomachWave;
varying float squeeze;
#ifdef FACIAL
attribute vec4 faceTissue;
varying float facial;
#endif
#ifdef BONE
attribute float limbBone;
varying float support;
#endif
attribute float lobe;
#ifdef LUNG
 varying float atLobe, beltLevel;
#endif
#ifdef SHADED
 attribute float contact;
 varying float ao;
#endif
#ifdef MUSCLE
 attribute vec3 axis;
 varying vec3 along;
 varying vec2 openingUV;
#endif
varying vec3 N,E,P;
${gutVertex}
void main(){
 vec3 p=position;P=p;vec3 n=normal;
  #ifdef BONE
  support=limbBone;
  #endif
 #ifdef LUNG
 atLobe=(2.+lobe)*sign(position.x);
 #endif
 #ifdef URINARY_TUBE
 pulseWall(p,n);
 #endif
 #ifdef CEREBRAL
 // Enlarge the change in radius while keeping the atlas branches in place.
 p+=normal*(.088*beat+.021);
 #endif
 #ifdef FACIAL
 facial=faceTissue.x;
 #endif
 squeeze=0.;
 #ifdef CIRCULATION
 circulation=vec4(channel.xyz,traffic.x);
 signalPosition=channel.w;
 onPath=traffic.y;caliber=traffic.z;covered=traffic.w;
 #endif
 #ifdef ORGAN_PATH
 bloodway=organPath;
 #endif
 #ifdef BRONCHUS
 #ifdef WINDPIPE
 airwayTravel=position.y>1369.?1474.-position.y:105.+length(position-vec3(0.,1369.,-13.));
 airConnection=0.;
 #else
 airwayTravel=airPath.x;
 airConnection=airPath.y;
 #endif
 #endif
 #ifdef SURFACE
 detail=vec3(kind,contact,fat);
#ifdef CORONARY
mainSupply=coronaryPath;
      #ifdef ARCH_OUTER
      archAlong=archStation;
      #endif
#endif
 #endif
 #ifdef SHADED
 ao=contact;
 #endif
 #ifdef MUSCLE
 along=axis;
 openingUV=uv;
 #endif
 if(deform.x>0.5){
 vec3 origin=vec3(20.,1332.,22.);
 p-=origin;P=p;contract(p,n,beat,1.-beat);p+=origin;
 }
 if(deform.y>0.5){
 float w=1.-smoothstep(1200.,1430.,p.y);
 // The diaphragm's outer attachments move less than its dome.
 if(deform.y>1.5)w=smoothstep(1070.,1235.,p.y);
 float expansion=breath*(1.+lobe*.054);
 p.xz*=1.+(.014+.032*w)*expansion*(1.-smoothstep(1370.,1450.,p.y));p.y-=w*expansion*16.;
 if(underRibs){
  // The separate lung surfaces cross the inner arch near the first ribs.
  // Allow a visual clearance in this layered view only.
  float apex=smoothstep(1300.,1412.,p.y);
  p.xz*=.893-.062*apex;
  p.z-=apex*21.*smoothstep(-46.,24.,p.z);
  p.z+=apex*4.*(1.-smoothstep(-29.,8.,p.z));
 }
 }
 if(deform.z>2.5){
 #ifdef BOWEL
 alongGut(p,n);
 #endif
 }else if(deform.z>1.5){
 // Approximate position along the oblique bend of FJ2564. The wave
 // index and amplitude match the section. Keep the two joins quiet.
 float d=.84*(1176.-p.y)+.54*(p.z-22.);
 float s=5.76+3.68*atan(d,p.x-14.);
 float attach=smoothstep(-21.,4.,p.x)*smoothstep(12.,49.,length(vec2(p.x-15.,p.z-17.)));
 float ratio=(s-stomachWave.x)/.81;
 float crest=exp(-ratio*ratio)*smoothstep(5.3,8.8,s)*(1.-smoothstep(13.55,14.41,s));
 squeeze=stomachWave.y*crest*attach;
 vec3 axis=mix(vec3(61.,1199.,27.),vec3(48.,1151.,62.),smoothstep(5.,9.,s));
 axis=mix(axis,vec3(-9.,1140.,63.),smoothstep(8.7,13.4,s));
 p+=(p-axis)*((.19*stomachWave.w-.109)*attach-squeeze);
 }else if(deform.z>.5){
 // Preserve the neck of the bladder while the dome expands.
 float dome=smoothstep(868.,901.,p.y);
 p.xz=vec2(0.,-7.)+(p.xz-vec2(0.,-7.))*(1.+(fill-1.)*dome*.63);
 p.y+=(p.y-868.)*(fill-1.)*1.45;
 }
 #ifdef CIRCULATION
 if((workload>0.|| (transit.x>=3.&&traffic.y>.5))&&traffic.x>0.){
   // Consistent display width even at low flow. This only makes
   // the named atlas walls legible at the scale of the body.
   float width=workload>0.?smoothstep(.7,2.9,traffic.z):1.;
   if(transit.x==1. && abs(transit.w)>0. && traffic.y>.04) {
     // Magnify the chosen wall for the body view without moving its centerline.
     // In the chest, keep the smaller lung branches distinct. On
     // the pulmonary side vein/artery and oxygenation flags differ.
     float lung=abs(channel.y-channel.z);
     p+=normal*mix(2.7+1.1*(1.-smoothstep(514.,875.,p.y)),.69,lung);
   } else if(transit.x==1. && traffic.y>.5) {
       float lung=abs(channel.y-channel.z);
       p+=normal*mix(1.24+1.56*(1.-smoothstep(640.,1180.,p.y))+.79*(1.-channel.y),.42,lung);
    } else if(transit.x==3.) {
       // The pancreatic tributaries are subpixel at whole-body scale.
       // Expand the mapped wall itself. Its branch points and route
       // order are shared with the anatomical flow scene.
       float small=1.-smoothstep(1.,5.,traffic.z);
       float portal=1.-smoothstep(1.,1.49,traffic.y);
       float hepatic=smoothstep(5.3,6.,traffic.y);
       // Split normals can separate coincident vertices if displaced.
       // Keep the atlas wall intact when it is already large enough.
       if(portalDetail==0.)p+=normal*mix(.6+.72*(1.-smoothstep(742.,1220.,p.y)),1.32+1.28*small,max(portal,hepatic));
    } else p+=normal*(.51+.82*(1.-smoothstep(742.,1220.,p.y)))*width;
 }
 #endif
 #ifdef LUNG
 beltLevel=p.y;
 #endif
 #ifdef CHEST
 p+=chestShift.xyz*(chestMotion.x/16.);
 chestPart=chestShift.w;
 #endif
 #ifdef EPIDERMIS
 behindEar=0.;
 if(showPortrait){
   p.xz+=portraitShift;
   if(p.y>1540.)behindEar=abs(portraitShift.x)/6.6;
 }
 #endif
 #ifdef STEP
 if(takingStep){
   float w=strideLink.z/255.;
   mat4 pose=(1.-w)*walkingJoints[int(strideLink.x)]+w*walkingJoints[int(strideLink.y)];
   p=(pose*vec4(p,1.)).xyz;
   n=mat3(pose)*n;
 }
#endif
vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
  #ifdef CIRCULATION
  if(workload>0. && transit.x==1. && transit.w==0.){
    // Test against nearby tissue only. Keep the same screen position,
    // apparent width, wall lighting and projected flow at every scale.
    float depth=max(2.,-mv.z-${exerciseDepth}.);
    gl_Position.z=gl_Position.w*(projectionMatrix[3].z/depth-projectionMatrix[2].z);
  }
  #endif
 N=normalMatrix*n;E=-mv.xyz;
}`;
const frag = `
#ifdef CHEST
uniform vec3 chestMotion;
varying float chestPart;
#endif
${atlasField}
${lightResponse}
${transportLight}
#ifndef WALL_ONLY
${mealInterior}
${bowelInterior}
#endif
${workingMuscle}
#ifdef CORONARY
varying float mainSupply;
    #ifdef ARCH_OUTER
    varying float archAlong;
    uniform vec4 archOutflow;
    ${archLight}
    #endif
    uniform vec4 vesselNow;
#endif
#ifdef ORGAN_PATH
varying vec3 bloodway;
 uniform vec4 vesselNow;
#endif
#ifdef CIRCULATION
uniform vec4 transit;
uniform float ejection,vesselFocus;
uniform vec3 viaRight;
varying float onPath,caliber,covered;
varying vec4 circulation;
#endif
${insulinLight}
${foodLight}
uniform vec3 air;
#ifdef BRONCHUS
 varying float airwayTravel,airConnection;
#endif
#ifdef SURFACE
varying vec3 detail;
#endif
#ifdef SHADED
 varying float ao;
#endif
#ifdef MUSCLE
 varying vec3 along;
 varying vec2 openingUV;
#endif
uniform float coat;
#ifdef ORGAN
uniform float capsuleScale;
#endif
#ifdef EPIDERMIS
varying float behindEar;
uniform vec4 skinSpot;
uniform vec3 skinHeat;
#endif
#ifdef BONE
varying float support;
#endif
uniform vec3 base;
#ifdef MUSCLE
uniform vec4 mealPatch;
#endif
#ifdef FACIAL
varying float facial;
#endif
uniform vec2 foodTissue;
uniform float ghost,signal,beat,shell,context,workload,nearby,walkSignal;
uniform bool showPortrait, quietPortrait, showPituitary, showInlet;
uniform float mouthSection;
#ifdef PULL
 uniform vec4 landmark;
 uniform float chosen;
#endif
#ifdef LUNG
${pleuralLight}
uniform float lungCut,servedLobe;
varying float atLobe, beltLevel;
#endif
#ifdef CRANIAL
uniform float brainClip;
#ifdef CERVICAL
uniform float neckOpacity;
#endif
#endif
#ifdef KIDNEY
uniform vec2 renalClip;
#endif
#if defined(LUNG) || defined(BRONCHUS)
uniform vec4 belt;
#endif
uniform vec2 signalCue;
#ifdef PANCREAS
uniform vec3 isletSource;
#endif
uniform float fuelUse;
#ifdef BOWEL
uniform float drained;
uniform bool atOutlet;
#endif
#ifdef URINARY_TUBE
 uniform bool openShaft;
#endif
 varying vec3 N,E,P;
void main(){
 vec3 n=normalize(N),v=normalize(E);
 #ifdef URINARY_TUBE
 if(openShaft&&surge.z>.02&&surge.z<.978) discard;
 #endif
 float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
 #ifdef CRANIAL
 if(P.z>brainClip)discard;
 #endif
 #ifdef KIDNEY
 if(P.z>(P.x>0.?renalClip.x:renalClip.y))discard;
 #endif
 #ifdef LUNG
 if(belt.w>.5){
   // One soft band at the chest plane. Pigment follows the deformed
   // surface. It carries a single value on each side, no local pixels.
   bool right=P.x<0.;
   float rise=right?belt.x:belt.y;
   float plane=abs(beltLevel-1277.);
   float band=1.-smoothstep(7.,31.,plane);
   vec3 hue=right?vec3(.20,.93,.92):vec3(1.,.65,.18);
   float light=clamp(.60+.4*dot(n,normalize(vec3(-.35,.63,.57))),.25,1.);
   float grain=field(.28*P+.35*field(.95*P));
   float rim=smoothstep(.68,1.,edge);
   vec3 wall=vec3(.87,.40,.38)*(light*(.65+.5*grain)+.35*edge);
   vec3 tint=mix(vec3(.07,.13,.20), hue, .10+.90*rise)*(.57*light+.38*grain+.38);
   vec3 paint=mix(wall,tint,band)+hue*.61*exp(-abs(plane-23.)*1.2)+rim*.14;
   float focus=belt.z*sign(P.x)<-.5?.21:1.;
   float cover=mix(.21+.18*light+.38*edge,.41+.3*light,band);
   gl_FragColor=vec4(paint,cover*focus);
   return;
 }
 if(context<0.&&abs(atLobe-servedLobe)<.25){
  // Tissue served by the chosen bronchus. Keep the whole lobe in
  // context, with no estimate of a segment's share of ventilation.
  float light=clamp(.52+.42*dot(n,normalize(vec3(-.35,.63,.57))),.25,1.);
  float grain=field(.31*P+.29*field(.82*P));
  vec3 wall=vec3(1.,.48,.38)*(light*(.68+.47*grain)+.46*edge);
  float opacity=.16+.19*light+.39*edge;
  if(P.z>lungCut)opacity=.06+.48*edge;
  gl_FragColor=vec4(wall,opacity);
  return;
 }
 if(P.z>lungCut){
    // Near the back of the cut, bring back only an outline of each
    // lobe to keep a visible boundary around the fully exposed tree.
    if(!gl_FrontFacing || lungCut>-50.) discard;
    float outline=smoothstep(50.,84.,-lungCut);
    gl_FragColor=vec4(vec3(.87,.52,.48),outline*(.045+.38*edge));
    return;
  }
 #endif
 #ifdef CHEST
 #ifdef MUSCLE
 if(chestMotion.y>1.5){
   float sheet=chestMotion.y-1.;
   if(abs(abs(chestPart)-sheet)>.25)discard;
   float facing=clamp(dot(n,normalize(vec3(-.41,.73,.63))),0.,1.);
   float arc=atan(P.z,abs(P.x)+.5)*110.;
   float crossFibre=P.y+(sheet<1.5?1.:-1.)*arc*.78;
   float light=.53+.47*facing+.17*edge;
   float thread=field(vec3(crossFibre*.41,arc*.026,P.x*.063));
   float bundle=field(vec3(crossFibre*.147,P.z*.012,P.x*.023));
   float weight=1.-smoothstep(.15,.35,abs(chestPart-chestMotion.z));
   float alpha=abs(chestMotion.z)<.5?.94:.14+.85*weight;
   vec3 tissue=mix(vec3(.47,.13,.08),vec3(1.,.55,.30),.71*thread+.42*bundle);
   tissue+=weight*vec3(.28,.21,.075)+.08*pow(thread,3.);
   gl_FragColor=vec4(tissue*light,alpha);
   return;
 }
 #endif
 if(chestMotion.y>.5&&abs(chestPart)>.5) {
   float shade=max(0.,dot(n,normalize(vec3(-.45,.73,.58))));
   vec3 hue=chestPart<0.?vec3(.47,.76,.81):vec3(.96,.85,.67);
   float surface=.45+.52*shade+.19*edge;
   #ifdef SHADED
   surface*=1.-.42*ao;
   #endif
   vec3 tissue=hue*surface+.064*field(.54*P);
   float chosen=step(.5,abs(chestMotion.z));
   float activePart=1.-step(.25,abs(chestPart-chestMotion.z));
   tissue=mix(tissue,vec3(1.,.61,.24)*surface+vec3(.19,.073,.019),activePart);
   gl_FragColor=vec4(tissue, mix(.82+.15*edge, .16+.83*activePart,chosen));
   return;
 }
 #endif
 #ifdef CEREBRAL
 if(context>=0.){
    float l=max(dot(n,normalize(vec3(-.4,.76,.64))),0.);
    float rim=pow(clamp(dot(n,v),0.,1.),.6);
    float spec=pow(max(dot(n,normalize(v+vec3(-.4,.76,.64))),0.),18.);
    vec3 red=vec3(.37,.046,.046)+vec3(.46,.138,.112)*l;
    red*=.78+.42*rim;
    red+=vec3(.32,.265,.23)*spec+vec3(.083,.044,.022)*beat;
    if(transfer.x>.5){
      // A visual pulse, timed to one heartbeat. Offset by position
      // relative to the base. This isn't a wave speed or a flow field.
      float advance= .54*smoothstep(1490.,1610.,P.y)+.46*clamp(distance(P,vec3(0.,1610.,-5.))/112.,0.,1.)*smoothstep(1550.,1610.,P.y);
      float crest=fract(transfer.z-.52*advance+.12);
      float flash=exp(-82.*(crest-.34)*(crest-.34));
      float gain=transfer.y;
      red*=.64+.31*gain;
      red+=vec3(.4,.38,.16)*gain*flash;
    }
    #ifdef CERVICAL
  gl_FragColor=vec4(red,neckOpacity*smoothstep(1453.,1481.,P.y));
  #else
  gl_FragColor=vec4(red,1.);
  #endif
    return;
 }
 #endif
 #ifdef EPIDERMIS
if(showPortrait && context>=0.){
  // A muted, continuous contour keeps the limbs and head readable.
  // The torso stays transparent over the working heart and lung.
  float area=max(1.-smoothstep(801.,1020.,P.y),smoothstep(133.,202.,abs(P.x)));
  float head=smoothstep(1434.,1491.,P.y);
  float light=max(0.,dot(n,normalize(vec3(-.41,.68,.77))));
  float edgeLight=pow(edge,.73);
  vec3 shade=mix(vec3(.105,.186,.252),vec3(.545,.71,.76),light*.63+edgeLight*.41);
  vec3 warm=mix(vec3(.41,.194,.143),vec3(.955,.727,.576),.14+.82*light);
  // The cutaway follows the slope of each shoulder. Preserve the
  // opening from the airway to the chest, including a front view.
  float side=smoothstep(18.,106.,abs(P.x));
  float back=1.-smoothstep(-46.,5.,P.z);
  float collar=smoothstep(1308.,1496.,P.y+.24*min(168.,abs(P.x)))*max(side,back);
  float mantle=max(collar,smoothstep(1374.,1492.,P.y));
  shade=mix(shade,warm,mantle*.79);
  ${portraitShade}
    shade*=1.-.54*ao;
    shade*=1.-.56*smoothstep(.46,.98,behindEar);
  float alpha=mix(.054,.04,area)+.22*edgeLight;
  alpha+=.44*collar*(.77+.23*edgeLight);
  if(workload>0.){
    // Stay in rest coordinates through swing and push-off.
    float hand=smoothstep(193.,230.,abs(P.x))*(1.-smoothstep(836.,945.,P.y));
    float foot=1.-smoothstep(55.,162.,P.y);
    float distal=max(hand,foot);
    shade=mix(shade,warm*(.96+.11*field(.52*P)),.82*distal);
    alpha+=distal*(.44+.12*edgeLight);
  }
 // Resting limbs have no bright exercise layer beneath the skin.
 if(workload<=0.)alpha+=.047+.123*area;
 if(quietPortrait) {
   // Keep the head as one silhouette while attention moves to the torso.
   vec3 muted=mix(shade,vec3(.093,.17,.235)+vec3(.29,.36,.408)*dot(shade,vec3(.26,.59,.15)),.83);
   // Keep the face intact when selecting sweat above the eyes.
   if(skinSpot.w>0.){
     float d=distance(P,skinSpot.xyz)/skinSpot.w;
     shade=mix(shade,muted,smoothstep(.81,1.08,d));
     shade=mix(shade,vec3(.54,1.,.89),.8*(1.-smoothstep(.012,.082,abs(d-.94))));
   }else shade=muted;
   alpha*=.61+.21*area;
 }
  float cover=mix(alpha,.988+.012*edgeLight,head);
  if(mouthSection>0.){
   vec3 dir=normalize(cameraPosition-P);
   vec3 p=P-vec3(0.,1536.,-4.);
   vec3 depth=vec3(0.,0.,1.)-dir.z*dir;
   vec3 down=vec3(0.,-1.,0.)+dir.y*dir;
   vec3 ray=p-dot(p,dir)*dir;
   float mouth=length(ray-depth*clamp(dot(ray,depth)/max(.001,dot(depth,depth)),0.,71.));
   float throat=length(ray-down*clamp(dot(ray,down)/max(.001,dot(down,down)),0.,93.));
   float opening=1.-smoothstep(15.,39.,min(mouth,throat));
   cover=mix(cover,.088+.12*edgeLight,opening*mouthSection);
 }
 if(showInlet) {
    float throat=1.-smoothstep(1558.,1595.,P.y);
    cover=mix(cover,.17+.19*edgeLight,throat*head);
  }
  if(showPituitary) {
    // Fade above the orbits while retaining the lids, cheeks and jaw.
    // The pituitary lies behind the bridge of the nose.
    float crown=smoothstep(1572.,1610.,P.y-.56*abs(P.x));
    cover=mix(cover,.086+.24*edgeLight,crown);
  }
  gl_FragColor=vec4(shade+vec3(.10,.15,.17)*edgeLight,cover);
  return;
 }
 if(skinHeat.x>=0.){
   float spot=distance(P,skinSpot.xyz)/max(.1,skinSpot.w);
   float fade=skinSpot.w>0.?smoothstep(.72,1.,spot):0.;
   float rim=skinSpot.w>0.?1.-smoothstep(.006,.052,abs(spot-.837)):0.;
   vec3 light=normalize(vec3(-.49,.56,.68));
   float d=dot(n,light);
   // Whole-skin perfusion sets one color over the body. The change in
   // hue starts in the usual heat run and continues under low evaporation.
   // Neither the grain nor the lighting is a local temperature reading.
   float perfusion=skinHeat.x;
   vec3 flush=mix(vec3(.097,.529,.757),vec3(.917,.417,.322),smoothstep(.096,.388,perfusion));
   flush=mix(flush,vec3(.864,.175,.138),smoothstep(.30,.791,perfusion));
   float band=field(.035*P+.35*field(.086*P));
   float grain=field(P*1.44+.45*field(.287*P));
   float diffuse=smoothstep(-.167,.997,d);
   vec3 paint=flush*(.207+.756*diffuse)*(.835+.253*band+.096*grain);
   paint+=vec3(.082,.014,.009)*min(1.,perfusion*3.)*smoothstep(-.68,.12,d);
   if(skinHeat.y>.5){
     // At arm's length the heat tint is a locator. In the close view
     // let the tint pass through a warmer, softly creased skin surface.
     // All relief is illustrative and stationary in atlas millimetres.
     float rough=field(.56*P+2.*band);
     float furrowA=field(vec3(P.x*.43,P.y*1.25,P.z*.56)+rough);
     float furrowB=field(vec3(.87*P.x+.44*P.y,.21*P.y,1.09*P.z)+.92*rough);
     float crease=1.-smoothstep(.008,.098,min(abs(furrowA-.53),abs(furrowB-.46)));
     float pore=smoothstep(.679,.924,field(2.68*P+.61*rough));
     float micro=smoothstep(.21,.55,grain);
     float relief=.113*rough+.059*grain-.027*crease-.058*pore;
     vec3 dx=dFdx(-E),dy=dFdy(-E),a=cross(dy,n),b=cross(n,dx);
     float det=dot(dx,a);
     vec3 skinNormal=normalize(n-sign(det)*(dFdx(relief)*a+dFdy(relief)*b)/max(abs(det),.00001));
     float face=clamp(dot(skinNormal,light),0.,1.);
     float warm=smoothstep(.018,.69,perfusion);
     vec3 baseTone=mix(vec3(.607,.346,.26),vec3(.92,.445,.306),warm);
     vec3 translucent=mix(vec3(.224,.105,.097),vec3(.47,.156,.102),band);
     paint=mix(translucent,baseTone,.265+.64*face+.08*rough);
     paint*=.92+.105*grain+.051*micro+.07*band-.091*crease-.148*pore;
     float glint=pow(max(0.,dot(skinNormal,normalize(light+v))),41.);
     paint+=vec3(.72,.786,.867)*(.021+.15*skinHeat.z)*glint*(1.-.63*pore);
     if(skinHeat.y>1.5){
       // A fine lip and depression mark the selected emission at its
       // exact origin after the drop has slid away or dried.
       float radius=distance(P,skinSpot.xyz)*(1.+.23*(grain-.5));
       float pit=1.-smoothstep(.085,.264,radius);
       float lip=1.-smoothstep(.0,.097,abs(radius-.29));
       paint=paint*(1.-.55*pit)+lip*vec3(.115,.081,.074);
     }
     // The request to view this area already gives it the frame.
     // Keep a soft falloff at the edge so the drops are legible.
     fade=skinSpot.w>0.?smoothstep(.91,1.65,spot):0.;
     rim=0.;
   }
   // Damped highlights on convex regions and a cool reflected light
   // along the far edge. Sweat controls the sheen separately from flow.
   float wet=skinHeat.z;
   float front=max(0.,dot(n,normalize(light+v)));
   float gloss=(.024+.066*wet)*pow(front,18.)+(.022+.19*wet)*pow(front,96.);
   float back=pow(max(0.,dot(n,normalize(vec3(.786,.52,-.196)))),3.);
   paint+=vec3(.87,.94,1.)*(gloss+.15*edge)+vec3(.195,.397,.482)*back;
   // Retain the lit silhouette around one bead. A flat, nearly
      // transparent tint loses the hand and fingers at body scale.
      paint=mix(paint,vec3(.20,.359,.487)+.218*edge,fade*(skinHeat.y>.5?1.:.58));
   bool seeInside=skinHeat.y<-.5;
   float strength=skinHeat.y>.5?1.:(seeInside?.19+.37*edge+.13*diffuse:.57+.35*edge+.111*diffuse);
   if(skinHeat.y< -1.5)strength=.73+.20*edge+.054*diffuse;
   if(skinHeat.y<.5&&skinSpot.w>0.)strength=1.;
   gl_FragColor=vec4(mix(paint,vec3(.55,.99,.951),rim),mix(strength,skinHeat.y>.5?.126+.239*edge:.361+.32*edge,fade));return;
 }
 #endif
 #ifdef CORONARY
// Three left-hand trunks meet at a single fork. Keep that geometry in
// view when one short segment is picked. The time runs in the same
// direction on each branch but compression differs between ventricles.
float sweep=0.;
if(vesselNow.x>0. && abs(mainSupply)>.5){
 float progression=mainSupply>0.?vesselNow.y:vesselNow.z;
 float d=abs(mainSupply)-1.;
 sweep=pow(.5+.5*cos(6.283185*(d/81.-progression)),4.);
 if(context<0.&&vesselNow.x>1.5&&vesselNow.w<.5){
  vec3 red=mix(vec3(.77,.32,.22),vec3(1.,.79,.39),sweep);
  float shade=.73+.31*clamp(dot(n,normalize(vec3(-.29,.56,.85))),0.,1.);
  gl_FragColor=vec4(red*shade,.38+.29*sweep);
  return;
 }
}
#endif
#ifdef MUSCLE
if(transfer.x==6.&&transfer.w>0.){
  vec4 fibre=mealFibres(P,n,v,normalize(along),ao,transfer.y,transfer.w==1.);
  if(transfer.z>0.){
    // Reveal the destination. The gold in these fibres belongs to the
    // same frame, irrespective of the position on the dial.
    float leg=1.-smoothstep(789.,1015.,P.y);
    float arm=smoothstep(137.,223.,abs(P.x))*(1.-smoothstep(1340.,1440.,P.y));
    float visible=max(leg,arm)*smoothstep(.82,.982,transfer.z);
    if(visible<.012)discard;
    fibre.a*=.87*visible;
  }
  gl_FragColor=fibre;
  return;
}
#endif
#ifdef BOWEL
// The modeled passage replaces the atlas duodenum in both the
// open digestive overview and its translucent neighbours.
if(atOutlet&&detail.x<14.5)discard;
#endif
#ifdef BONE
  // The same articulated skeleton supports the working limbs. Omit
  // the torso before writing depth so the organ window stays clear.
  if(workload>0. && shell>0. && context>=0.){
    if(support<.5)discard;
    float grain=field(.16*P+.45*field(.48*P));
    float light=max(0.,dot(n,normalize(vec3(-.41,.68,.77))));
    vec3 bone=mix(vec3(.30,.19,.145),vec3(.965,.842,.663),.17+.7*light+.17*edge);
    gl_FragColor=vec4(bone*(1.-.62*ao)*(.88+.21*grain),.85+.09*edge);
    return;
  }
  #endif
  if(context<0.){
  float l=clamp(dot(n, normalize(vec3(.25,.55,.85))),0.,1.);
 #ifdef ORGAN_PATH
  // Keep the connected trunk visible when one branch is isolated, or
  // the two blood vessels serving a selected kidney. The same signed
  // distance carries the moving light through the junction.
  if(bloodway.y>9.5&&abs(vesselNow.y)>.5){
    float link=vesselNow.y;
    bool trunk=abs(bloodway.z)<.5;
    bool joins=abs(link)>2.5?(trunk||link*bloodway.z>0.):link>1.5?!trunk:trunk;
    if(joins){
      bool feed=bloodway.y<10.5;
      float pace=feed?vesselNow.w*6.283185:travel*4.5;
      float wave=vesselNow.x>0.?pow(max(0.,.54+.46*cos(.235*bloodway.x-pace)),4.)*vesselNow.z:0.;
      vec3 hue=feed?vec3(1.,.429,.285):vec3(.365,.659,1.);
      float fade=smoothstep(1030.,1059.,P.y)*(1.-smoothstep(1150.,1176.,P.y));
      gl_FragColor=vec4(hue*(.54+.45*l+.31*edge)+wave*vec3(.36,.33,.26),
        fade*(.53+.13*edge+.19*wave)*(trunk&&abs(link)>2.5?.63:1.));
      return;
    }
  }
 #endif
 #ifdef BONE
 // The cranium and jaw hold the eyes and teeth in context. Keep a
 // translucent foreground so a nerve or a duct remains visible behind it.
 if(context<=-3.){
   float strength=context < -3.5?.19:.72;
   float ambient=1.-.72*ao;
   vec3 skull=mix(vec3(.23,.221,.205),vec3(.88,.79,.66),l*.81+.12*edge);
   float fade=smoothstep(1420.,1510.,P.y);
   fade*=1.-.62*smoothstep(44.,79.,P.z)*(1.-smoothstep(0.,41.,abs(P.y-1537.)));
   gl_FragColor=vec4(skull*ambient,strength*fade*(.52+.21*edge+.18*l));return;
 }
 #endif
  if(nearby>0.){
   // Preserve the organ's own color and curved surface through focus.
   float shade=.6+.53*l;
   vec3 tissue=base;
   #ifdef SURFACE
     shade*=1.-.57*detail.y;
     tissue=pigment(detail.x);
   #elif defined(SHADED)
     shade*=1.-.58*ao;
   #endif
   vec3 shape=mix(vec3(.27,.44,.54),tissue,.77)*shade+edge*vec3(.122,.175,.18);
   #ifdef MUSCLE
    shape=mix(vec3(.18,.25,.32),vec3(.50,.61,.66),.57*l+.48*edge);
    shape*=1.-.36*ao;
   #endif
   if(fuelUse>0.) {
        // A brighter violet surface marks a larger share of this meal.
        vec3 violet=vec3(.68,.39,.98)*(.22+.90*l)+vec3(.19,.11,.33)*edge;
        float strong=smoothstep(.13,.84,fuelUse);
        shape=mix(shape,violet,.06+.9*strong);
        shape+=vec3(.32,.16,.42)*strong*strong*(.18+.81*edge);
      }
      float opacity=nearby*(.54+.32*l+.59*edge);
#if defined(BOWEL) && !defined(WALL_ONLY)
    // Follow the actual first turn from the bend. Coils that cross
    // it in projection or lie against it stay in the background.
    if(atOutlet&&bowelCut>=0.&&contour>=.5&&contour<52.){
      float connected=1.-smoothstep(17.,52.,contour);
      float grain=field(.165*P+.22*field(.7*P));
      vec3 wall=mix(vec3(.37,.122,.094),vec3(.964,.532,.433),.68*l+.34*grain);
      float cover=1.;
      vec3 loop=alongCoil(P,normalize(v*mat3(viewMatrix)),wall,edge,cover);
      shape=mix(shape,loop,connected);
      opacity=mix(opacity,.97*cover,connected)*smoothstep(.95,9.2,contour);
    }
#endif
    gl_FragColor=vec4(shape,opacity);
   return;
 }
 // Tissue adjacent to a selected piece keeps a trace of its own
  // material. Distant organs recede further into the body.
  if(context>-.55){
    vec3 shape=mix(vec3(.38,.49,.56),base,.64)*(.56+.57*l)+edge*vec3(.23,.29,.31);
    gl_FragColor=vec4(shape,.145+.103*l+.25*edge);
    return;
  }
  float fade=(.043+.068*l+.205*edge)*(nearby<0.?.39:context< -1.5?.40:1.);
  // The heart is double sided with multiple nested vessel surfaces.
  #ifdef SURFACE
  if(detail.x<5.5)fade*=.39;
  #ifdef BOWEL
  if(drained>0.&&detail.x>=14.5&&detail.x<16.5){
    if(drained==14.||abs(detail.x-drained)<.5){
      float strong=step(14.5,drained);
      float grain=field(.108*P+.18*field(.67*P));
      vec3 wall=mix(vec3(.335,.167,.254),vec3(.894,.508,.528),.68*l+.37*grain);
      gl_FragColor=vec4(wall+edge*vec3(.098,.167,.177),(.156+.244*edge+.16*l)*(.79+.99*strong));
      return;
    }
    fade*=.58;
  }
  #endif
  #endif
  #ifdef LUNG
  if(context>-.9){
  gl_FragColor=vec4(mix(vec3(.41,.19,.23),vec3(.98,.65,.59),.56*l+.33*edge),.086+.23*edge+.051*l);
  return;}
  #endif
  #ifdef BRONCHUS
  if(airConnection>.01) {
    float phase=airwayTravel*.098-air.y*15.+field(.21*P)*.56;
    float wave=pow(.5+.5*cos(phase),3.)*sqrt(min(1.,.76*abs(air.z)));
    vec3 fresh=air.z>0.?vec3(.13,.78,1.):vec3(1.,.68,.28);
    vec3 wall=vec3(.89,.695,.54)*(.52+.51*l+.18*edge);
    vec3 light=mix(wall,fresh*(.79+.24*l),wave);
    gl_FragColor=vec4(light,airConnection*(.74+.09*edge+.17*wave));
    return;
  }
  if(air.x>2.5) discard;
  if(context>-.9){gl_FragColor=vec4(vec3(.82,.713,.574)*(.45+.66*l),.16+.19*edge);return;}
  #endif
  gl_FragColor=vec4(mix(vec3(.28,.4,.5),vec3(.65,.78,.85),.15*l+.7*edge),fade);
  return;
 }
 #ifdef CIRCULATION
 if(transit.x==4.){ gl_FragColor=mealStream(base,edge,n); return; }
 if(transit.x==3.){ gl_FragColor=insulinVessel(base,edge,n); return; }
 if(transit.x>0.){
  vec3 key=normalize(vec3(-.42,.63,.57));
  float d=clamp(.33+.65*dot(n,key),0.,1.);
  float glint=pow(max(0.,dot(n,normalize(key+v))),27.);
  // Red includes pulmonary veins, blue includes pulmonary arteries.
     // Keep both sides at the same instant with different outflow,
     // downstream and return traces. Distances indicate direction.
     vec3 gate=vec3(ejection,transit.yz);
     if(viaRight.x>=0.&&circulation.y<.5)gate=viaRight;
     float cadence=mix(gate.z,gate.y,circulation.z);
     if(gate.x>=0. && circulation.z>.5) {
     // From the root into the distributing arteries, ease from the
     // valve's ejected fraction toward flow through the tissue beds.
     cadence=mix(gate.x,gate.y,smoothstep(28.,200.,circulation.x));
   }
   float spacing=viaRight.x>=0.?243.:142.;
     float u=fract(circulation.x/spacing-cadence);
  // A narrow leading shoulder and a long wake make the direction visible.
  float wave=smoothstep(.16,.89,u)*(1.-smoothstep(.89,1.,u));
  float line=pow(.5+.5*cos(6.2832*(u-.87)),22.);
  float amount=circulation.w;
  vec3 blood=mix(vec3(.06,.23,.42),vec3(.57,.116,.071),circulation.y);
  vec3 light=mix(vec3(.23,.78,1.),vec3(1.,.52,.26),circulation.y);
  vec3 c=blood*(.65+.62*d)+light*((.18+.8*wave+.5*line)*amount+.12*edge)+.23*glint;
  if(transit.x<1.5){
   if(abs(transit.w)>0.){
     if(onPath<.04)discard;
     float chosen=smoothstep(1.15,2.16,onPath);
     float through=smoothstep(.25,.90,onPath-2.*chosen);
     vec3 hot=circulation.y>.5 ? vec3(1.,.31,.084):vec3(.037,.638,.991);
     vec3 flash=circulation.y>.5 ? vec3(1.,.837,.323):vec3(.527,.99,1.);
     float ridge=pow(wave,1.45);
     vec3 tone=hot*(.52+.53*d+.16*edge)+.16*glint;
     tone=mix(tone,flash,through*(.58*ridge+.32*line))+.13*light*amount;
     float emphasis=transit.w<0. ? mix(ejection>=0.?.32:.22,1.,chosen) : 1.;
     tone+=flash*chosen*(.31+.22*edge);
     float lung=abs(circulation.y-circulation.z);
       float opacity=mix(1.,.37+.56*smoothstep(.7,3.2,caliber),lung);
       gl_FragColor=vec4(tone,(.89+.11*wave)*emphasis*opacity);
     return;
   }
   float gain=workload>0.?1.:0.;
   float limbs=max(1.-smoothstep(854.,1130.,P.y),smoothstep(145.,220.,abs(P.x)));
   float work=smoothstep(0.9,10.,workload);
   float shoulder=pow(wave,1.8);
   c+=gain*light*(.27+.34*limbs*work)*amount*shoulder;
   float visible=(.04+.83*amount)*(.37+.52*d+.39*edge);
   // Surrounding branches are useful landmarks. Keep the
   // dense thoracic network quiet over the beating chambers.
   float chest=smoothstep(1130.,1220.,P.y)*(1.-smoothstep(1395.,1474.,P.y));
   float central=1.-smoothstep(17.,51.,abs(P.x));
   float core=(.42-.24*chest)+central*(.2+.12*shoulder);
   float alpha=mix(visible,visible*mix(core,1.,limbs)+limbs*amount*(.084+.15*work),gain);
   if(gain>.5){
     float primary=smoothstep(.67,2.98,caliber);
     float torso=smoothstep(1.24,4.31,caliber);
     float strength=mix(torso,primary,limbs);
     float head=1.-.77*smoothstep(1380.,1505.,P.y);
     alpha=head*mix(alpha*.075,max(.94*alpha,visible*.73),strength);
     c=mix(blood*.72,c,.48+.43*strength);
     c+=light*.32*line*strength;
       if(onPath>.5){
         float lung=abs(circulation.y-circulation.z);
         vec3 deep=mix(vec3(.014,.098,.217),vec3(.43,.046,.039),circulation.y);
         vec3 rim=mix(vec3(.138,.614,.96),vec3(.972,.32,.151),circulation.y);
         vec3 gleam=mix(vec3(.54,1.,1.),vec3(1.,.818,.445),circulation.y);
         float broad=smoothstep(.18,.935,u)*(1.-smoothstep(.935,1.,u));
         float heat=.32+.68*work;
         float pulse=(.71*broad+.36*line)*heat;
         float nap=field(.41*P+.15*field(.87*P));
         float roundness=smoothstep(.08,.88,dot(n,v));
         vec3 tissue=deep*(.48+.87*d)+rim*(.13+.19*amount);
         tissue=mix(tissue,gleam*vec3(1.,.93,.89),pulse*.88);
         tissue*=.50+.27*roundness+.32*d+.26*(nap-.46);
         c=tissue+.34*glint+.135*edge*rim;
         float strength=mix(.83+.16*wave,.51+.33*wave,circulation.y);
         alpha=mix(strength,.13+.26*smoothstep(1.3,4.8,caliber),lung);
         alpha*=1.-.96*covered;
       }
       // On rotation the posterior muscles come forward over the central vessels.
       float front=smoothstep(-.4,.61,(v*mat3(viewMatrix)).z);
       float leg=1.-smoothstep(745.,938.,P.y);
       // A selected heart exposes the vessels through the translucent back.
      if(abs(vesselFocus)<.5)alpha*=mix(.032+.968*front,1.,max(leg,smoothstep(132.,204.,abs(P.x))));
    }
    if(vesselFocus>.5){
      float selected=smoothstep(1.35,2.15,onPath);
      alpha*=mix(.135,1.,selected);
      c+=selected*(.15+.24*edge)*light;
    }
    gl_FragColor=vec4(c,alpha);
  }else{
   float strength=smoothstep(.0,.31,amount);
   vec3 low=mix(blood*(.53+.28*d),vec3(.18,.32,.5)*(.64+.35*d),transit.w);
   low=mix(low,blood*(.59+.54*d)+.055*edge,onPath);
   gl_FragColor=vec4(mix(low,c,strength),mix(1.-.81*transit.w,1.,max(.69*onPath,strength)));
  }
  return;
 }
 #endif
 #ifdef MUSCLE
 float muscleDistance=mealPatch.w>0.?distance(P,mealPatch.xyz)/mealPatch.w:0.;
 if(muscleDistance>=1.)discard;
 if(workload>0.){
   float exposed=effortTone.x!=0.?1.:smoothstep(.0,1.,max(openingUV.x,openingUV.y));
   if(exposed<.06&&context<=0.)discard;
   gl_FragColor=perfusion(P,n,v,normalize(along),ao,workload,exposed,step(.05,context));
   if(effortTone.x<0.){gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.23,.37,.47),.7);gl_FragColor.a*=.34;}
    gl_FragColor.rgb*=1.-.24*smoothstep(785.,968.,P.y)*(1.-smoothstep(146.,198.,abs(P.x)));
   // The separate temple and jaw surfaces can poke through the face at the top of the stride.
   if(context<=0.){
     if(P.y>1494.)discard;
     gl_FragColor.a*=1.-smoothstep(1442.,1494.,P.y);
   }
   return;
 }
 #endif
 if(ghost>0.&&shell<0.){
 vec3 shade=base+vec3(.35,.045,0.)*max(0.,signal);
 float alpha=ghost*(.09+.63*edge);
 if(transfer.x==6.) {
   float leg=1.-smoothstep(720.,1040.,P.y);
   alpha*=.08+leg*(2.+3.8*sqrt(transfer.y));
   shade=mix(shade,vec3(1.,.76,.25),.71*sqrt(transfer.y));
 }
 gl_FragColor=vec4(shade,alpha);return;
 }
 // The insulin overview renders every translucent muscle and vessel.
 // Shade those layers directly instead of doing opaque tissue lighting
 // and texture work behind every other surface.
 #if defined(MUSCLE) || defined(CARRIER)
 if(transfer.x>8.5){
  float side=clamp(dot(n,normalize(vec3(-.34,.58,.87))),0.,1.);
  float a=0.;
  vec3 fibreAxis=vec3(0.,1.,0.);
  float shade=0.;
  #ifdef MUSCLE
    fibreAxis=normalize(along);
    shade=ao;
  #endif
  vec3 c=hormoneLayer(base*(.52+.47*side),P,edge,fibreAxis,shade,context>0.,a);
  gl_FragColor=vec4(c,a*signalCue.x);
  return;
 }
 #endif
 #ifdef SURFACE
 vec3 color=pigment(detail.x);
 if(abs(detail.x-13.)<.4){
   float grain=field(.48*P+field(.17*P)*.52);
   color*=.916+.106*smoothstep(.22,.76,grain);
 }
 #ifdef PANCREAS
 float coarse=field(.42*P+.45*field(.13*P));
 float fine=field(.59*P+.47*field(.24*P));
 float seam=1.-smoothstep(.01,.089,abs(coarse+.14*(fine-.5)-.49));
 color=color*(.81+.32*fine-.17*seam)+.09*vec3(1.,.79,.64)*seam;
 float strand=field(P*vec3(.12,.55,.45)+field(P*.24)*.57);
 color=mix(color,vec3(1.,.80,.57),.24*smoothstep(.57,.86,strand));
 color=mix(color,vec3(.68,.16,.11),.30*(1.-smoothstep(.0,.042,abs(strand-.51)))*smoothstep(.24,.73,coarse));
 vec3 dx=dFdx(P),dy=dFdy(P),qx=cross(dy,n),qy=cross(n,dx);
 float det=dot(dx,qx),height=.23*fine-.09*seam;
 vec3 rind=normalize(max(1.e-7,abs(det))*n-sign(det)*(dFdx(height)*qx+dFdy(height)*qy));
 vec3 c=illuminate(P,E,rind,color,.35,detail.y,detail.z,detail.x);
 #else
 vec3 c=illuminate(P,E,N,color,coat,detail.y,detail.z,detail.x);
#ifdef CORONARY
#ifdef ARCH_OUTER
    // The two sides follow separate volumes. At valve closure the
    // incoming cue stops, while blood continues to reach the tissues.
    c+=pulseLight(archAlong,archOutflow)*(1.-smoothstep(56.,72.,P.y));
    #endif
    if(vesselNow.x>0.&&abs(mainSupply)>.5){
 if(vesselNow.w>.5){
   float rind=field(P*.99+field(P*.29)*.9);
   c*=vec3(.96,.81,.78)*(.71+.43*rind);
   c+=vec3(.21,.39,.085)*sweep;
 }else{
   c+=vec3(.34,.45,.16)*sweep+.14*vec3(1.,.56,.2);
   if(vesselNow.x>1.5)c+=vec3(.071,.062,.014);
 }
}
#endif
 #endif
 #else
 vec3 color=base;
 float shadow=0.;
 #ifdef FACIAL
 ${faceShade}
 if(showPortrait && context==0.){
      if(mouthSection>.4 && P.y<1556. && abs(P.x)<37.)discard;
  if(type<=2){
        // Soften the upper iris under the rim of the moving lid.
        float r=abs(P.x+.65)-30.4;
        float upper=P.y-1595.85+.019*r*r;
        color*=vec3(.92,.89,.87)*(.97-.51*smoothstep(-1.,4.2,upper));
      } else if(type==4){
        float lip=1.-smoothstep(1544.,1567.,P.y);
        color=mix(mix(color,vec3(.68,.436,.335),.83),vec3(.659,.407,.354)*(.88+.25*tissue),lip);
      }else if(type==9){
        color=mix(color,vec3(.65,.446,.39),.77);
      }
    }
 #endif
 #ifdef SHADED
 shadow=ao;
 #endif
 #ifdef ORGAN
 // Fine soft tissue mottling. The atlas does not resolve capillaries.
 float surface=field(.13*P+.42*field(.39*P));
 float grain=field(P*1.4+.44*field(P*.25));
 color*=.84+.23*surface+.12*grain;
 color+=vec3(.061,.027,.024)*smoothstep(.49,.81,surface);
// Shallow illustrative relief in atlas millimetres. Filter out the
// tiny folds before they become moving specks in the body view.
vec3 rind=N;
if(capsuleScale>0.){
  vec3 u=P*capsuleScale;
  vec3 dx=dFdx(u),dy=dFdy(u),qx=cross(dy,n),qy=cross(n,dx);
  float weight=1.-smoothstep(.16,.89,length(fwidth(u)));
  float clusters=field(.97*u+.46*field(.42*u));
  float grain2=field(3.14*u+.83*clusters);
  float boundary=abs(clusters-.5+.13*(grain2-.5));
  float fold=1.-smoothstep(.0,.096,boundary);
  float det=dot(dx,qx),height=.122*clusters+.031*grain2-.024*fold;
  rind=normalize(max(1.e-7,abs(det))*n-weight*sign(det)*(dFdx(height)*qx+dFdy(height)*qy));
  vec3 hue=vec3(1.,.78,.51)*smoothstep(.51,.84,clusters+.21*(grain2-.5));
  color+=weight*(.098*hue-color*vec3(.065,.19,.18)*fold*(.24+.95*grain2)+color*.28*(grain2-.52));
}
 #endif
 #ifdef MUSCLE
 vec3 axis=normalize(along);
 vec3 transverse=P-axis*dot(P,axis);
 float bundles=field(transverse*.26+P*.014);
 float fibres=field(transverse*.92+P*.024+bundles*.27);
 float fine=field(transverse*3.31+P*.044+fibres*.51);
 float detailWeight=1.-smoothstep(.12,1.33,length(fwidth(P)));
 float streak=smoothstep(.63,.91,fibres*.51+fine*.49);
 color=mix(color,vec3(.91,.67,.50),.45*smoothstep(.58,.89,bundles)+detailWeight*.34*streak);
 color*=.54+.39*fibres+.36*bundles+.3*detailWeight*(fine-.41);
 #endif
 #ifdef BONE
 color=mix(color,vec3(.64,.435,.282),.36*field(.095*P)+.22*shadow);
 #endif
 #ifdef LUNG
 vec3 c=lungSurface(P,E,N,shadow);
#elif defined(ORGAN)
vec3 c=illuminate(P,E,rind,color,coat,shadow,0.,-1.);
 #else
 vec3 c=illuminate(P,E,N,color,coat,shadow,0.,-1.);
 #endif
 #endif

 #ifdef BRONCHUS
 if(air.x>0.){
  // Moving highlights stay on the atlas wall. Their speed encodes
  // direction and phase only, never a per-branch velocity estimate.
  float speed=min(1.,.76*abs(air.z));
  float along=airwayTravel*.098-air.y*15.+field(.21*P)*.56;
  float crest=pow(.5+.5*cos(along),3.);
  float fringe=pow(.5+.5*cos(2.*along+.56),8.);
  vec3 fresh=air.z>0.?vec3(.13,.78,1.):vec3(1.,.68,.28);
  if(air.x>1.5){
   // A selected bronchus uses the same phase band as the tree.
   // Keep contrast around the cylinder even at peak flow.
   float grain=field(.86*P+.8*field(.23*P));
   float patches=field(.37*P+.5*grain);
   float rim=smoothstep(.28,.76,patches+.1*grain);
   vec3 rind=mix(vec3(.74,.36,.32),vec3(.95,.78,.62),rim);
   float light=clamp(.53+.49*dot(n,normalize(vec3(-.41,.68,.55))),.24,1.);
   vec3 gloss=normalize(normalize(vec3(-.41,.68,.55))+v);
   float reflection=pow(max(0.,dot(gloss,n)),23.);
   float wave=(.14+.84*crest+.12*fringe)*sqrt(speed);
   vec3 wash=mix(rind,fresh,.72*wave);
   vec3 detailColor=wash*(light+.18*edge)*(.88+.2*grain)+
     .39*reflection*vec3(.9,.82,.69)+fresh*(.35*wave+.05*edge);
   gl_FragColor=vec4(detailColor,1.);
   return;
  }
  // Let the near crest run over a warm wall. A continuous blue or
 // gold wash would hide the cast and make the tubes look solid.
 float fleck=field(.76*P);
 float patches=field(.36*P+.41*fleck);
 float proximal=1.-smoothstep(118.,204.,airwayTravel);
 float plate=smoothstep(.29,.75,patches+.1*fleck);
 vec3 wall=mix(vec3(.79,.407,.32),vec3(.972,.809,.638),
      .35*proximal+.48*plate+.13);
 vec3 key=normalize(vec3(-.43,.56,.81));
 float light=clamp(.48+.57*dot(n,key),.28,1.);
 float reflection=pow(max(0.,dot(n,normalize(v+key))),37.);
 float wave=sqrt(speed)*(.11+.92*crest+.105*fringe);
 vec3 rind=wall*(.90+.18*fleck);
 c=mix(rind,fresh,.82*wave)*(light+.10*edge);
 c+=vec3(.285,.246,.206)*reflection+fresh*wave*(.24-.11*edge);
 }
 #endif
 #ifdef DIAPHRAGM
 if(air.x>0.){
  float t=field(vec3(atan(P.z,P.x)*32.,P.y*.035,length(P.xz)*.05));
  t*=.52+.58*field(vec3(atan(P.z,P.x)*116.,P.y*.075,length(P.xz)*.06));
  c=mix(c,vec3(.73,.31,.24)*(.32+length(c)*.55),.85)*(.58+.71*t);
  float tendon=1.-smoothstep(26.,81.,length(P.xz));
  c=mix(c,vec3(.94,.69,.52)*length(c),.86*tendon);
  c+=vec3(.12,.05,.01)*air.y*(.52+t*.48);
 }
 #endif
 #ifdef GLAND_LINK
 if(transfer.x>.5){
  float green=step(1.5,transfer.x);
  float k=1.-smoothstep(-29.,-20.,P.x);
  float side=k*smoothstep(1116.,1119.,P.y);
  float path=mix(-P.x-(.32+.36*k)*(P.y-1112.)+side*(P.y-1118.),-P.y,green);
  float front=pow(.5+.5*cos(path*.44-travel*4.4),3.5);
  c*=.71+.3*transfer.y;
  c+=mix(vec3(.19,.89,.75),vec3(.68,.73,.21),green)*(.11+.79*front)*transfer.y;
 }
 #endif
 #ifdef ORGAN_PATH
 if(vesselNow.x>0.&&bloodway.y>.5){
   float bed=bloodway.y;
   bool portal=bed<2.5;
   bool renal=bed>9.5;
   bool artery=abs(bed-6.)<.5||abs(bed-10.)<.5;
   bool bile=bed>6.5&&!renal;
   float glucose=portal?vesselNow.y:0.;
   float pace=artery?vesselNow.w*6.283185:travel*(bile?2.4:4.5);
   float phase=bloodway.x*(bile?.34:.235)-pace;
   float front=pow(max(0.,.54+.46*cos(phase)),4.);
   float amount=bile?vesselNow.z:1.;
   if(bed>8.5)amount=renal?vesselNow.z:0.;
   vec3 hue=portal?vec3(.35,.94,.82):artery?vec3(1.,.49,.28):bile?vec3(.81,.95,.22):vec3(.36,.57,1.);
   hue=mix(hue,vec3(1.,.51,.038),glucose);
   c=mix(c,hue*(.29+.42*length(c)),.35+.65*glucose);
   c+=hue*front*amount*.43;
 }
 #endif
 float activity=transfer.x>.5||air.x>0.?0.:abs(signal);
 c=mix(c,signal>0.?vec3(1.,.39,.18):vec3(.18,.46,.97),activity*(.2+.25*edge+.08*beat));
 if(foodTissue.x>0.){
  float arrival=foodTissue.y;
  float alpha=foodTissue.x*(.55+.56*edge+.77*arrival);
  #ifdef LUNG
    alpha*=.42+.58*smoothstep(28.,66.,abs(P.x));
  #endif
  vec3 color=c*(1.+.14*arrival)+vec3(.093,.038,.02)*arrival;
  gl_FragColor=vec4(color,clamp(alpha,0.,.93));
  return;
 }
 float alpha=shell<0.?1.:clamp(shell*(.54+1.35*edge)+.43*shell*shell,0.,1.);
 float kind=-1.;
 #ifdef SURFACE
 kind=detail.x;
 #endif
 #if defined(STOMACH) && !defined(WALL_ONLY)
 if(transfer.x>.5)c=contents(P,normalize(v*mat3(viewMatrix)),c,edge);
 #elif defined(BOWEL) && !defined(WALL_ONLY)
 if(bowelCut>=0.){
   if(kind>16.5){
     float over=1.-smoothstep(62.,106.,abs(P.x-12.));
     alpha=(1.-.79*bowelCut*over)*(showKidneys?.22:1.);
   }else{
     float gap=abs(contour-ringAt);
     float outer=ringAt>0.?smoothstep(10.,16.,gap):0.;
     if(outer<1.)c=alongCoil(P,normalize(v*mat3(viewMatrix)),c,edge,alpha);
      if(atOutlet&&contour>=.5)alpha*=smoothstep(.95,9.2,contour);
     if(ringAt>0.){
       float band=1.-smoothstep(.42,1.35,abs(gap-10.5));
       c=mix(c,vec3(.37,.91,.79)*(.73+.44*edge),.79*band);
       c=mix(c,vec3(.27,.49,.62)*(.34+.62*length(c)),outer);
       alpha*=1.-.83*outer;
     }
   }
 }else c=paintTransfer(c,P,edge,kind,alpha,n);
 #else
 c=paintTransfer(c,P,edge,kind,alpha,n);
 #endif
 #ifdef LUNG
 if(air.x>0.){c=mix(c,vec3(.31,.65,.78),.29*air.y); alpha*=.78+.28*edge;}
 #endif
 #ifdef MUSCLE
 if(mealPatch.w>0.){
   float coverage=1.-smoothstep(.56,1.,muscleDistance);
   vec3 tissue=c*vec3(1.19,1.03,.98)+vec3(.134,.052,.036);
   gl_FragColor=vec4(tissue+.06*edge,coverage*.96);
   return;
 }
 // Warm the visible fibre bundles with the same envelope as the
 // example trace. This is a timing cue, not contraction strength.
 if(walkSignal>0.){
    float strength=walkSignal*(.27+.6*fibres+.33*bundles);
    vec3 activeMuscle=c*vec3(1.35,1.06,.94)+vec3(.17,.055,.028);
    gl_FragColor=vec4(activeMuscle+vec3(.93,.62,.075)*strength+edge*vec3(.11,.085,.028),signalCue.x);
    return;
 }
 // A selected muscle can be only a few pixels across or covered by
 // several translucent neighbours. Keep the fibres warm and opaque.
 if(context>.4){
   vec3 lit=c*vec3(1.24,1.04,1.)+vec3(.218,.063,.018);
   gl_FragColor=vec4(lit+vec3(.18,.19,.085)*edge,signalCue.x);
   return;
 }
 #endif
 #ifdef ORGAN_PATH
 if(abs(vesselNow.x)>1.5&&bloodway.y>9.5)
    alpha*=smoothstep(1030.,1059.,P.y)*(1.-smoothstep(1150.,1176.,P.y));
 if(vesselNow.x<0.&&bloodway.y>1.5&&bloodway.y<2.5&&shell>0.)alpha*=smoothstep(1030.,1110.,P.y);
 #endif
 #if defined(SURFACE) || defined(LUNG)
 if(workload>0.&&context>=0.) {
   #ifdef CORONARY
    c=c*vec3(1.32,1.02,.91)+beat*vec3(.14,.058,.035);
   #else
    float luma=dot(c,vec3(.32,.52,.16));
    vec3 cool=vec3(.47,.758,.91)*luma;
    c=mix(c,cool,.21);
    #ifdef LUNG
     // Leave a view through the medial lung border to the heart.
     float outside=smoothstep(35.,76.,abs(P.x));
     c=c*vec3(1.09,1.32,1.40)+vec3(.07,.134,.179)*(.65+air.y);
     alpha*=.25+.81*outside;
    #endif
   #endif
 }
 #endif
 #ifdef PULL
 float l=max(0.,dot(n,normalize(vec3(-.47,.49,.81))));
 bool tendon=landmark.w<.5;
 float falloff=tendon?1.:1.-smoothstep(.32,1.,distance(P,landmark.xyz)/landmark.w);
 #ifdef BICEPS_END
 falloff*=1.-smoothstep(1130.,1160.,P.y);
 #endif
 if(falloff<.005) discard;
 if(tendon){
   float strand=field(P*vec3(1.47,.035,1.16)+vec3(.15*sin(.093*P.y)));
   c=mix(c,vec3(.92,.84,.62)*(.71+.33*l+.21*strand),.72);
 }else c=mix(c,vec3(.91,.82,.65)*(.5+.61*l),.51);
 if(chosen>.5)c=mix(c,vec3(.27,.94,.80)*(.60+.61*l+.2*edge),.82);
 gl_FragColor=vec4(c,falloff*(chosen<-.5?.14:chosen>.5?.94:tendon?.87:.42));
 return;
 #endif
 #ifdef FACIAL
 if(showPortrait && context==0.){
   // In the portrait the outer ear and lid plates share the light
   // and skin of the surrounding face. Keep tissue colors inside.
   float light=max(0.,dot(n,normalize(vec3(-.41,.68,.77))));
   vec3 skin=mix(vec3(.37,.191,.144),vec3(.955,.725,.603),.14+.82*light)*(.935+.14*tissue);
   if(type==4){
     float lip=1.-smoothstep(1544.,1567.,P.y);
     float lidShade=smoothstep(1593.,1599.,P.y);
     vec3 lid=mix(c,skin*(.865-.134*lidShade),.81);
     float seam=1535.25-.004*P.x*P.x;
     float crease=1.-smoothstep(.4,2.1,abs(P.y-seam));
     vec3 mouth=mix(c,skin*vec3(.924,.715,.715),.82)*(.98-.178*crease);
     c=mix(lid,mouth,lip);
   }else if(type==9)c=mix(c,skin*vec3(1.,.89,.86),.52);
   else if(type==2){
     float highlight=pow(max(0.,dot(n,normalize(v+vec3(-.52,.52,.82)))),146.);
     c+=vec3(.74,.81,.83)*highlight;
   }
 }
 if(quietPortrait)c=mix(c,vec3(.073,.13,.181)+vec3(.29,.36,.408)*dot(c,vec3(.26,.59,.15)),.83);
 #endif
 #ifdef PANCREAS
 // An enlarged source area stays on the gland as the body turns.
 // Keep the splenic and mesenteric walls visible behind the rest.
 if(isletSource.z>0.){
   float site=1.-smoothstep(3.,13.,length(P.xy-isletSource.xy));
   float lit=site*isletSource.z;
   gl_FragColor=vec4(mix(c,vec3(.16,1.,.81)*(.76+.54*edge),lit),alpha*(.31+.69*lit));
   return;
 }
 #endif
 #ifdef BRONCHUS
 if(belt.w>.5){
   // Keep the visible branches in the background of the observation.
   float other=1.-smoothstep(-22.,-5.,P.x*belt.z);
   c=mix(c*.72,vec3(.108,.148,.186)+c*.11,other);
 }
 #endif
 if(signalCue.y>0.){
   vec3 light=vec3(.09,.93,.82)*(.26+.32*max(0.,dot(n,normalize(vec3(-.43,.6,.74))))+.5*edge);
   c=mix(c,c*.85+light,signalCue.y);
 }
 gl_FragColor=vec4(mix(c,vec3(.26,.94,.84)*(.65+.6*length(c)),context),alpha*signalCue.x);
}`;
function surfaceProgram(k: Piece, special: boolean, shaded: boolean): T.ShaderMaterialParameters {
  return {
    defines: {
      ...transportDefines(k),
      ...(k === "kidneys" ? { KIDNEY: 1 } : {}),
      ...(urinaryTube(k) ? { URINARY_TUBE: 1 } : {}),
      ...(k === "face" ? { FACIAL: 1 } : {}),
      ...(k === "stomach" ? { STOMACH: 1 } : {}),
      ...(k === "skin" ? { EPIDERMIS: 1 } : {}),
      ...(["skin", "muscle", "bones"].includes(k) ? { CHEST: 1 } : {}),
      ...(k === "brain" || k === "cerebral" ? { CRANIAL: 1 } : {}),
      ...(k === "cerebral" ? { CEREBRAL: 1 } : {}),
      ...(hasOrganPath(k) ? { ORGAN_PATH: 1 } : {}),
      ...(pancreasConnection(k)
        ? { GLAND_LINK: 1, ...(k === "pancreaticBend" || k === "pancreaticPouch" ? { ORGAN: 1 } : {}) }
        : {}),
      ...(special
        ? {
            SURFACE: 1,
            ...(k === "heart" ? { CORONARY: 1 } : {}),
            ...(k === "pancreas" ? { PANCREAS: 1 } : {}),
            ...(k === "gut" ? { BOWEL: 1 } : {}),
          }
        : {
            ...(shaded ? { SHADED: 1 } : {}),
            ...(isLandmark(k) ? { ORGAN: 1 } : {}),
            ...(k === "muscle" ? { MUSCLE: 1 } : {}),
            ...(k === "bones" ? { BONE: 1 } : {}),
            ...(k === "lungs" ? { LUNG: 1 } : {}),
            ...(k === "bronchi" ? { BRONCHUS: 1 } : k === "airway" ? { BRONCHUS: 1, WINDPIPE: 1 } : {}),
            ...(k === "diaphragm" ? { DIAPHRAGM: 1 } : {}),
          }),
    },
    side: k === "heart" ? T.DoubleSide : T.FrontSide,
    vertexShader: vert,
    fragmentShader: frag,
  };
}

// Only meal and water render a cut through the digestive contents.
// Keep the same wall and its vertex motion in the other experiments.
function showDigestiveInterior(m: T.ShaderMaterial, id: Case) {
  if (!m.defines.BOWEL && !m.defines.STOMACH) return;
  const off = id === "run" || id === "heat";
  if (off === !!m.defines.WALL_ONLY) return;
  if (off) m.defines.WALL_ONLY = 1;
  else delete m.defines.WALL_ONLY;
  m.needsUpdate = true;
}
export function initialPaint(k: Piece, transparent: boolean) {
  const special = (surfaces as readonly string[]).includes(k);
  const shaded = ["bones", "skin", "muscle", "lungs"].includes(k);
  return new T.ShaderMaterial({ ...surfaceProgram(k, special, shaded), transparent });
}
// Start linking programs while the atlas is still downloading. These
// meshes are never drawn. They share the renderer cache with the real
// materials, which take over the references on the first paint.
export function startBodyPrograms(
  renderer: T.WebGLRenderer,
  camera: T.Camera,
  id: Case,
  stride?: ReadonlySet<Piece>,
) {
  const scene = new T.Scene(),
    geometry = new T.BufferGeometry();
  const materials: T.ShaderMaterial[] = [];
  function prepare(k: Piece, transparent = true) {
    const m = initialPaint(k, transparent);
    // Match the flags added on first use, including insertion order in
    // Three's cache key. The unfitted wall is never drawn during a step.
    if (stride?.has(k)) m.defines.STEP = 1;
    if (id === "run" && k === "vessels") m.defines.CIRCULATION = 1;
    showDigestiveInterior(m, id);
    materials.push(m);
    scene.add(new T.Mesh(geometry, m));
  }
  const full = id === "run" || id === "heat";
  prepare("skin");
  prepare("bones");
  prepare("liver");
  prepare("gut");
  prepare("stomach", full);
  if (id === "meal") {
    prepare("portal", false);
    prepare("pancreas", false);
  }
  if (id === "drink") {
    prepare("renalA");
    prepare("renalV");
    prepare("ureters");
    prepare("kidneys", false);
    prepare("bladder", false);
  }
  if (full) {
    prepare("muscle");
    prepare("lungs");
    prepare("pancreas");
    prepare("vessels");
    prepare("brain");
    prepare("kidneys");
    prepare("face");
    for (const key of ["airway", "thyroid", "pituitary", "ureters", "heart"] as const)
      prepare(key, id === "heat");
  }
  renderer.compile(scene, camera);
  return () => {
    for (const material of materials) material.dispose();
    geometry.dispose();
  };
}
// These layers contain millions of indices. Keep the source order for
// picking and concatenate directly into the final GPU buffer. Three's
// general merge grows an intermediate number[] and scans it a second time.
export function mergeBodyParts(parts: T.BufferGeometry[]) {
  if (parts.length === 1) return parts[0];
  if (parts.some((g) => !g.index)) return mergeGeometries(parts);
  const size = parts.reduce((sum, g) => sum + g.index!.count, 0);
  const vertices = parts.reduce((sum, g) => sum + g.attributes.position.count, 0);
  const index = vertices < 65536 ? new Uint16Array(size) : new Uint32Array(size);
  let base = 0,
    offset = 0;
  for (const g of parts) {
    const src = g.index!.array;
    for (let i = 0; i < src.length; i++) index[offset++] = base + src[i];
    base += g.attributes.position.count;
  }
  const merged = new T.BufferGeometry().setIndex(new T.BufferAttribute(index, 1));
  for (const name of Object.keys(parts[0].attributes)) {
    merged.setAttribute(name, mergeAttributes(parts.map((g) => g.getAttribute(name) as T.BufferAttribute)));
  }
  return merged;
}
export async function loadBody(signal: AbortSignal, progress?: (n: number) => void) {
  const [a, display, shadows, faceAtlas] = await Promise.all([
      loadAtlas(signal),
      Promise.all(surfaces.map((k) => loadSurface(k, signal))),
      loadLayers(signal),
      import("./expressionAtlas.json"),
    ]),
    replacements = new Map<Surface, T.BufferGeometry | null>(surfaces.map((k, i) => [k, display[i]])),
    index = createAnatomyIndex(a);
  const bins = new Map<Piece, T.BufferGeometry[]>();
  const sources = new Map<Piece, SourceRange[]>();
  // A replacement can leave a whole source chunk unused. Classify once
  // before downloading and count only the chunks this view actually uses.
  // Retain the small atlas pieces used only in close views. They share
  // the chunk request with the body and never become a layer of their own.
  const structures = new Map<string, T.BufferGeometry>();
  const retained = new Set([
    ...Object.values(headArteries).flat(),
    "FJ3139",
    "FJ3148",
    ...hepaticBranches.map(([id]) => id),
    ...renalVeins,
    "FJ3438",
    "FJ3647",
    "FJ3415",
    "FJ3440",
    ...liverParts,
    ...brainParts,
    ...deepBrainIds,
    "FJ3401",
    "FJ3409",
    "FJ3419",
    "FJ3433",
    "FJ3444",
    "FJ3546",
    "FJ3557",
    "FJ3545",
    "FJ3646",
    ...rightLegIds,
    ...armIds,
    "FJ2541",
    "FJ3673",
    "FJ3674",
    "FJ3675",
    "FJ3676", // trachea and parathyroids in the neck section
    "FJ3178", // body of sternum, red marrow section
    "FJ3129",
    "FJ3480",
    "FJ3467",
    "FJ3472", // left adrenal gland and the adjoining vessels
    "FJ3130",
    "FJ3580",
    "FJ3584",
    "FJ3586", // right adrenal gland, vein and two arteries
    "FJ2562",
    "FJ3640",
    "FJ3641",
    ...thoraxIds,
    ...Array.from(papillary.keys(), (id) => "FJ" + id),
    "FJ2428",
    "FJ2438",
    "FJ2439", // Ventricular and atrial walls
    ...Array.from({ length: 107 }, (_, i) => "FJ" + (2631 + i)), // Coronary vessels
    ...deliveryIds,
    ...opticIds,
    "FJ3274",
    "FJ3380",
    "FJ3281",
    "FJ3386",
    "FJ3309",
    "FJ1775",
    "FJ1822", // skull and pons in the balance reflex
    "FJ2811", // external ears for the taste pathway
    "FJ1760",
    "FJ1808", // left and right hypothalamus, adjacent to FJ1796
    "FJ1742",
    "FJ1830",
    "FJ1831",
    "FJ4654",
    "FJ4690",
    "FJ4705", // deep venous route at the pineal gland
    "FJ3158", // first thoracic vertebra in the sympathetic pathway
    ...[3160, 3163, 3166, 3169, 3228, 3229, 3230, 3231, 3334, 3336, 3338, 3340, 3362, 1769, 1782, 1827].map(
      (n) => "FJ" + n,
    ),
    "FJ3176",
    "FJ3177",
    "FJ3161",
    "FJ3164",
    "FJ3167",
    "FJ3170",
    "FJ3172",
    "FJ1682",
    "RECON-ICA-R",
    "FJ3564", // sagittal landmarks and right carotid segments
    // Bile storage, extrahepatic ducts and the first bend of the intestine.
    "FJ2817",
    "FJ1896",
    "FJ3079",
    "FJ3080",
    "FJ3096",
    "FJ3123",
    "FJ2573",
    // Veins at the left venous angle and into the chest.
    "FJ2217",
    "FJ2269",
    "FJ3585",
    "FJ3482",
    // Left-leg venous return past the groin and up to the right atrium.
    "FJ2102",
    "FJ2103",
    "FJ3484",
    "FJ3465",
    "FJ3659",
    "FJ3441",
    "FJ3485",
    "FJ3486",
    "FJ3583",
    "FJ3587",
    "FJ3645",
    "FJ3416",
    "FJ3427",
    "FJ1252",
    "FJ1253", // gingiva
    "FJ2765",
    "FJ2766",
    "FJ2767",
    "FJ2768", // sublingual and submandibular pairs
    "FJ3269", // left maxilla
    "FJ2761",
    "FJ2814",
    "FJ2770",
    "FJ2775",
    "FJ2792", // paired arytenoid cartilages
    "FJ2440",
    "FJ2808",
    "FJ2772",
    "FJ3289",
    "FJ3375",
    "FJ1556",
    "FJ1580",
    "FJ1583", // digastric, geniohyoid and mylohyoid
    "FJ2750",
    "FJ2751", // genioglossus and hyoglossus
    "FJ2752",
    "FJ2754",
    "FJ2759",
  ]);
  const channels = new Map<string, T.BufferGeometry>();
  const chunks = a.chunks.map((ch) => ({ ch, parts: [] as [Part, Piece | null][] }));
  for (const part of a.parts) {
    if (
      retained.has(part.id) ||
      inBrain(part) ||
      /hepatic biliary tree/i.test(part.name) ||
      /^(Right|Left) .*tooth$/.test(part.name)
    )
      chunks[part.chunk].parts.push([part, null]);
    if (faceMember(part.id)) chunks[part.chunk].parts.push([part, "face"]);
    const link = liverPiece(part.id);
    if (link) chunks[part.chunk].parts.push([part, link]);
    for (const extra of connections(part)) if (extra !== link) chunks[part.chunk].parts.push([part, extra]);
    if (inBrain(part)) chunks[part.chunk].parts.push([part, "cerebral"]);
    let key = classify(part, index);
    // The liver inventory also owns artery and vein meshes. Keep a copy
    // in the general vessel layer so a trace from the aorta or gut
    // reaches branches inside the liver. Exclude segment volumes.
    if (key === "liver" && /artery|vein/i.test(part.name)) {
      if (part.system === "arterial") chunks[part.chunk].parts.push([part, "vessels"]);
      if (part.system === "venous") chunks[part.chunk].parts.push([part, "veins"]);
    }
    if (part.id === "FJ1742" && replacements.get("brain")) key = "brain";
    if (key && replacements.get(key as Surface)) key = innerPart(part, key);
    if (key) chunks[part.chunk].parts.push([part, key]);
  }
  const needed = chunks.filter(({ parts }) => parts.length);
  const bytes = needed.reduce((sum, { ch }) => sum + ch.bytes, 0);
  // Give the browser a turn between batches. An early visitor can
  // enter an activity while the rest of the body is being assembled.
  let resumeBy = typeof window === "undefined" ? Infinity : performance.now() + 36;
  async function yieldBatch() {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    signal.throwIfAborted();
    resumeBy = performance.now() + 36;
  }
  let done = 0;
  await Promise.all(
    needed.map(async ({ ch, parts }) => {
      const zipped = !!ch.gzip && typeof DecompressionStream !== "undefined";
      const data = await decodeModelResponse(
        await fetch(zipped ? ch.gzip! : ch.url, { signal }),
        ch.bytes,
        zipped,
      );
      done += ch.bytes;
      if (!signal.aborted) progress?.(Math.round((done * 100) / bytes));
      for (const [p, k] of parts) {
        if (performance.now() >= resumeBy) await yieldBatch();
        const g = new T.BufferGeometry();
        // Source metres to atlas mm. A positive uniform scale leaves
        // normals unchanged. Keep their packed source precision.
        const xyz = new Float32Array(data, p.positions, p.vertexCount * 3).slice();
        for (let i = 0; i < xyz.length; i++) xyz[i] *= 1000;
        g.setAttribute("position", new T.BufferAttribute(xyz, 3));
        g.setAttribute(
          "normal",
          new T.Int16BufferAttribute(new Int16Array(data, p.normals, p.vertexCount * 3), 3, true),
        );
        g.setIndex(new T.BufferAttribute(new Uint32Array(data, p.indices, p.indexCount), 1));
        if (k === null) {
          structures.set(p.id, g);
          continue;
        }
        if (k === "face") {
          if (!bins.has(k)) bins.set(k, []);
          if (!sources.has(k)) sources.set(k, []);
          for (const { source, geo } of faceMeshes(p.id, g)) {
            const { min, max } = geo.boundingBox!;
            sources.get(k)!.push({
              ...p,
              id: source,
              indexCount: geo.index!.count,
              bounds: [
                min.clone().multiplyScalar(0.001).toArray(),
                max.clone().multiplyScalar(0.001).toArray(),
              ],
            });
            bins.get(k)!.push(geo);
          }
          continue;
        }
        if (urinaryTube(k)) {
          let m = channels.get(p.id);
          if (!m) {
            m = ureterSurface(g, p.id === "FJ3144" ? "left" : "right");
            channels.set(p.id, m);
          }
          if (k === "ureters") {
            if (!sources.has(k)) sources.set(k, []);
            sources.get(k)!.push({ ...p, indexCount: m.index!.count });
          }
          if (!bins.has(k)) bins.set(k, []);
          bins.get(k)!.push(m);
          continue;
        }
        if (k === "lungs") {
          const weight = /lower/i.test(p.name) ? 1 : /upper/i.test(p.name) ? -1 : 0;
          g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(p.vertexCount).fill(weight), 1));
        }
        if (k === "muscle" || k === "bones" || k === "lungs" || k === "skin") {
          const ao = shadows.get(p.id);
          g.setAttribute(
            "contact",
            new T.BufferAttribute(ao?.length === p.vertexCount ? ao : new Uint8Array(p.vertexCount), 1, true),
          );
        }
        if (k === "muscle") g.setAttribute("axis", direction(g));
        if (k === "bronchi") {
          const branch = airwaySurface(g, p.id);
          if (!sources.has(k)) sources.set(k, []);
          branch.computeBoundingBox();
          const { min, max } = branch.boundingBox!;
          sources.get(k)!.push({
            ...p,
            indexCount: branch.index!.count,
            bounds: [
              min.clone().multiplyScalar(0.001).toArray(),
              max.clone().multiplyScalar(0.001).toArray(),
            ],
          });
          if (!bins.has(k)) bins.set(k, []);
          bins.get(k)!.push(branch);
          continue;
        }
        if (hasOrganPath(k)) {
          const m = refine(g, renalWall(k) && g.getAttribute("position").count < 500 ? 2 : 1);
          if (!sources.has(k)) sources.set(k, []);
          sources.get(k)!.push({ ...p, indexCount: m.index!.count });
          if (!bins.has(k)) bins.set(k, []);
          bins.get(k)!.push(m);
          continue;
        }
        if (isLandmark(k) || pancreasConnection(k)) {
          const m = refine(
            g,
            k === "pancreaticDuct" || k === "pancreaticBend" || k === "pancreaticPouch" || isLandmark(k)
              ? 2
              : 1,
          );
          if (pancreasConnection(k) || landmarks[k].ids.length > 1) {
            if (!sources.has(k)) sources.set(k, []);
            m.computeBoundingBox();
            const bb = m.boundingBox!;
            sources.get(k)!.push({
              ...p,
              indexCount: m.index!.count,
              bounds: [
                bb.min.clone().multiplyScalar(0.001).toArray(),
                bb.max.clone().multiplyScalar(0.001).toArray(),
              ],
            });
          }
          if (!bins.has(k)) bins.set(k, []);
          bins.get(k)!.push(m);
          continue;
        }
        if (isLayer(region(k)) || k === "cerebral" || k === "lungs" || k === "airway") {
          if (!sources.has(k)) sources.set(k, []);
          sources.get(k)!.push(p);
        }
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k)!.push(["pancreas", "kidneys", "stomach", "bladder"].includes(k) ? refine(g, 1) : g);
      }
    }),
  );
  for (const [k, g] of replacements) if (g) bins.set(k, [g]);
  // Reference the same vertices for the section view. Each section has
  // its own triangles so picking, hiding, and depth testing agree.
  const gut = replacements.get("gut");
  if (gut) {
    gut.setAttribute("bowelArc", bowelCoordinates(gut));
    const kind = gut.getAttribute("kind");
    for (const [i, name] of sections.entries()) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", gut.getAttribute("position"));
      g.setAttribute("normal", gut.getAttribute("normal"));
      g.setIndex(
        new T.BufferAttribute(
          (gut.index!.array as Uint16Array).filter((j) => kind.getX(j) === 14 + i),
          1,
        ),
      );
      bins.set(name, [g]);
    }
  }
  // The outer facial tissues stay contiguous. Removing that layer takes
  // those triangles out of hit testing without changing the frame.
  // Put the features at skin openings first. A single draw range
  // then clips the deeper tissue for both rendering and ray hits.
  const shapes = bins.get("face")!;
  const inventory = sources.get("face")!;
  const entries = inventory.map((part, i) => ({ part, g: shapes[i], visible: exposedFace(part.id) }));
  entries.sort((a, b) => Number(b.visible) - Number(a.visible));
  bins.set(
    "face",
    entries.map((e) => e.g),
  );
  sources.set(
    "face",
    entries.map((e) => e.part),
  );
  const exposedFaceCount = entries.reduce((n, e) => n + (e.visible ? e.part.indexCount : 0), 0);
  const innerFaceCount = sources.get("face")!.reduce((n, p) => n + p.indexCount, 0);
  for (const { g, muscle, source } of expressionParts(faceAtlas.default)) {
    bins.get("face")!.push(g);
    sources.get("face")!.push(source);
    if (!muscle) continue;
    const normals = g.getAttribute("normal");
    const m = new T.BufferGeometry();
    m.setIndex(g.index!);
    m.setAttribute("position", g.getAttribute("position"));
    m.setAttribute(
      "normal",
      new T.Int16BufferAttribute(
        Int16Array.from(normals.array, (x) => Math.round(x * 32767)),
        3,
        true,
      ),
    );
    m.setAttribute("contact", new T.BufferAttribute(new Uint8Array(normals.count), 1, true));
    m.setAttribute("axis", direction(m));
    bins.get("muscle")!.push(m);
    sources.get("muscle")!.push(source);
  }
  const pieces = new Map<Piece, T.Mesh<T.BufferGeometry, T.ShaderMaterial>>();
  const tissueCells = pigmentVolume();
  for (const [k, gs] of bins) {
    if (performance.now() >= resumeBy) await yieldBatch();
    const special = !!replacements.get(k as Surface);
    const g = mergeBodyParts(gs);
    if (sources.has(k)) {
      const groups = catalog(sources.get(k)!, k);
      // Some source bounds include unused vertices or detached specks.
      // Fit the marker and magnifier to the visible part.
      // All original indices stay in the drawing and picking range.
      const fits: Record<string, number[][]> | undefined =
        k === "muscle" ? muscleFits : k === "bones" ? boneFits : undefined;
      if (fits)
        for (const part of groups) {
          const box = fits[part.id];
          if (!box) continue;
          part.bounds.min.fromArray(box[0]);
          part.bounds.max.fromArray(box[1]);
        }
      if (hasOrganPath(k)) organPaths(g, groups);
      if (k === "bones") exerciseBones(g, groups);
      g.userData.details =
        k === "face"
          ? faceDetails(groups)
          : hepaticTree(k)
            ? liverLinks(groups)
            : k === "cerebral"
              ? arteryParts(groups)
              : isLandmark(k)
                ? glandEntries(k, groups)
                : surfaceParts(k, groups);
    }
    if (k === "face") {
      g.userData.innerFaceCount = innerFaceCount;
      g.userData.exposedFaceCount = exposedFaceCount;
    }
    if (k === "ureters")
      g.userData.tubes = Object.fromEntries(gs.map((m) => [m.userData.side, m.userData.axis]));
    if (k === "kidneys") g.userData.details = kidneyRanges(g);
    if (k === "gut") g.userData.details = bowelRanges(g);
    if (k === "muscle") exerciseWindow(g);
    if (k === "heart") {
      g.userData.details = heartRanges(g);
      if (special)
        g.setAttribute(
          "coronaryPath",
          new T.BufferAttribute(new Float32Array(g.getAttribute("position").count), 1),
        );
    }
    if (k === "liver") g.userData.details = liverRanges(g);
    if (k === "pancreas") {
      glandRelief(g);
      g.userData.details = pancreaticRanges(g);
    }
    if (k === "brain") g.userData.details = brainRanges(g, a.parts);
    if (k !== "lungs")
      g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(g.getAttribute("position").count), 1));
    g.computeBoundingSphere();
    const hex =
      k in interior
        ? interior[k as Interior][1]
        : k === "veins"
          ? "#4f92f5"
          : k === "airway" || k === "ureters"
            ? "#ebc69d"
            : isLandmark(k)
              ? landmarks[k].color
              : colors[region(k) as keyof typeof colors];
    const m = new T.ShaderMaterial({
      ...surfaceProgram(k, special, g.hasAttribute("contact")),
      uniforms: {
        tissueCells: { value: tissueCells },
        ...(urinaryTube(k)
          ? {
              openShaft: { value: false },
              leftJoin: { value: new T.Vector3() },
              rightJoin: { value: new T.Vector3() },
            }
          : {}),
        ...(k === "gut"
          ? {
              bowelMap: { value: null },
              bowelCut: { value: -1 },
              ringAt: { value: 0 },
              showKidneys: { value: false },
              pocket: { value: new T.Vector4() },
              passage: { value: new T.Vector2() },
            }
          : {}),
        ...(k === "stomach"
          ? {
              gastricMap: { value: gastricVolume(g) },
              mealView: { value: new T.Vector4() },
              mealCurrent: { value: new T.Vector4() },
              mouthful: { value: Array.from({ length: mouthfuls }, () => new T.Vector4()) },
              biteTurn: { value: Array.from({ length: mouthfuls }, () => new T.Vector4()) },
              mealCut: { value: 1 },
            }
          : {}),
        ...(k === "skin"
          ? { skinSpot: { value: new T.Vector4() }, skinHeat: { value: new T.Vector3(-1, 0, 0) } }
          : {}),
        air: { value: new T.Vector3() },
        coat: {
          value:
            k === "bones"
              ? 0.13
              : k === "muscle"
                ? 0.27
                : k === "brain"
                  ? 0.4
                  : k === "lungs"
                    ? 0.36
                    : k === "liver"
                      ? 0.85
                      : 0.65,
        },
        base: { value: new T.Color(hex).convertLinearToSRGB() },
        ...(isLandmark(k)
          ? {
              capsuleScale: {
                value:
                  k === "pituitary" || k === "pineal"
                    ? 1.62
                    : k === "parathyroids"
                      ? 2.63
                      : k === "thymus"
                        ? 0.245
                        : k === "adrenals"
                          ? 0.32
                          : k === "thyroid"
                            ? 0.46
                            : 0,
              },
            }
          : {}),
        ghost: { value: 0 },
        nearby: { value: 0 },
        foodTissue: { value: new T.Vector2() },
        fuelUse: { value: 0 },
        walkSignal: { value: 0 },
        chestMotion: { value: new T.Vector3() },
        underRibs: { value: false },
        shell: { value: -1 },
        lungCut: { value: 200 },
        servedLobe: { value: 0 },
        belt: { value: new T.Vector4(0, 0, 0, 0) },
        brainClip: { value: 200 },
        renalClip: { value: new T.Vector2(200, 200) },
        context: { value: 0 },
        vesselNow: { value: new T.Vector4() },
        workload: { value: 0 },
        ...(k === "muscle" ? { mealPatch: { value: new T.Vector4(0, 0, 0, 0) } } : {}),
        showPortrait: { value: false },
        quietPortrait: { value: false },
        showInlet: { value: false },
        mouthSection: { value: 0 },
        showPituitary: { value: false },
        legFocus: { value: 0 },
        effortTone: { value: new T.Vector2() },
        drained: { value: 0 },
        atOutlet: { value: false },
        signal: { value: 0 },
        transfer: { value: new T.Vector4(0, 0, 0, 0) },
        signalCue: { value: new T.Vector2(1, 0) },
        musclePhase: { value: new T.Vector4(0, 0, 0, -1) },
        extraStore: { value: 0 },
        isletSource: { value: new T.Vector3() },
        portion: { value: 0 },
        beat: { value: 0 },
        breath: { value: 0 },
        fill: { value: 1 },
        meal: { value: 0 },
        stomachWave: { value: new T.Vector4() },
        travel: { value: 0 },
        deform: {
          value: new T.Vector3(
            +(k === "heart"),
            k === "diaphragm" ? 2 : +(region(k) === "lungs"),
            region(k) === "gut"
              ? 3
              : k === "stomach" || k === "gastricA" || k === "gastricV"
                ? 2
                : +(k === "bladder"),
          ),
        },
      },
    });
    const mesh = new T.Mesh(g, m);
    mesh.name = k;
    if (m.defines.CHEST) attachChestMotion(mesh);
    if (k === "ureters") attachTubeMotion(mesh);
    pieces.set(k, mesh);
  }
  const skinDepth = outerSkin(pieces.get("skin"));
  return Object.assign(pieces, {
    skinDepth,
    structures,
    releaseField: () => {
      skinDepth?.material.dispose();
      tissueCells.dispose();
      pieces.get("stomach")?.material.uniforms.gastricMap.value.dispose();
      pieces.get("gut")?.material.uniforms.bowelMap.value?.dispose();
    },
  });
}
// The atlas skin has thickness. Depending on triangle order, alpha
// blending also picked up patches of the far, inward-facing surface.
// Find the nearest surface first, after the anatomy beneath it has drawn.
// Both passes use the same breathing, neck and stride deformation.
function outerSkin(skin?: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  if (!skin) return;
  fitPortrait(skin);
  const surface = skin.material;
  const depth = new T.ShaderMaterial({
    uniforms: surface.uniforms,
    defines: surface.defines,
    vertexShader: surface.vertexShader,
    fragmentShader: "void main(){ gl_FragColor=vec4(0.); }",
    transparent: true,
    colorWrite: false,
  });
  const front = new T.Mesh(skin.geometry, depth);
  front.visible = false;
  front.raycast = () => {};
  let version = surface.version;
  front.onBeforeRender = () => {
    if (surface.version !== version) {
      version = surface.version;
      depth.needsUpdate = true;
    }
  };
  skin.add(front);
  return front;
}
export type BodyMeshes = Awaited<ReturnType<typeof loadBody>>;

// The front door always opens on the whole body. Start this one request
// while the first experiment is being calculated. Direct tissue links
// keep using the on-demand path and need no surrounding anatomy.
let opening: ReturnType<typeof beginOpening> | undefined;
function beginOpening() {
  const ctl = new AbortController();
  const status = { value: 0, notify: undefined as ((n: number) => void) | undefined };
  const promise = loadBody(ctl.signal, (n) => {
    status.value = n;
    status.notify?.(n);
  });
  // The component that will handle the result may not be mounted yet.
  promise.catch(() => {});
  return { ctl, status, promise };
}
export function warmBody() {
  opening ??= beginOpening();
}
export function cancelWarmBody() {
  opening?.ctl.abort();
  opening = undefined;
}
export function loadStageBody(signal: AbortSignal, progress: (n: number) => void) {
  if (!opening) return loadBody(signal, progress);
  const { ctl, status, promise } = opening;
  opening = undefined;
  status.notify = progress;
  progress(status.value);
  const stop = () => ctl.abort();
  if (signal.aborted) stop();
  else signal.addEventListener("abort", stop, { once: true });
  return promise.finally(() => {
    status.notify = undefined;
    signal.removeEventListener("abort", stop);
  });
}

// Mark the actual silhouette of a selected wall, retaining the depth
// between its own branches. Faded neighbours skip just these fragments.
export function protectSelection(m: T.Material) {
  m.stencilWrite = true;
  m.stencilRef = 1;
  m.stencilFunc = T.AlwaysStencilFunc;
  m.stencilZPass = T.ReplaceStencilOp;
}
// Surround a whole-body selection with the organs it touches or feeds.
// Keep this separate from an isolated close-up and the route overlays.
const neighbors: Partial<Record<Region, readonly Piece[]>> = {
  heart: ["lungs", "airway", "pulmonaryA", "pulmonaryV"],
  lungs: ["heart", "liver"],
  stomach: ["liver", "pancreas", "gut", "esophagus", "spleen"],
  gut: ["stomach", "liver", "pancreas", "bladder"],
  liver: ["stomach", "gut", "pancreas", "gallbladder"],
  pancreas: ["stomach", "liver", "gut", "spleen"],
  kidneys: ["bladder", "adrenals", "liver", "spleen"],
  bladder: ["kidneys", "ureters", "gut"],
  brain: ["face", "heart"],
};
const neighborsWithPortrait: readonly Region[] = [
  "lungs",
  "heart",
  "liver",
  "stomach",
  "pancreas",
  "gut",
  "kidneys",
  "bladder",
  "gallbladder",
  "adrenals",
  "spleen",
  "thymus",
];
export function paint(
  pieces: BodyMeshes,
  focus: Region | null,
  f: Frame,
  rest: Frame,
  beat: number,
  breath: number,
  stage = -1,
  id: Case = "run",
  detail = false,
  lens: Lens = "Activity",
  reveal = !focus && detail && (id === "meal" || id === "drink") ? 100 : 75,
  isolate: Interior | null = null,
  selection: Detail | null = null,
  travel = 0,
  close = false,
  preview: Region | null = null,
  signal: boolean | { metric: "action" | "mealMuscle"; at: number; shared: number } = false,
  ventilation?: Breath,
  supply?: import("./flow").FlowRegion,
  alone = false,
  waterResponse = false,
  oxygenResponse = false,
  gastricTime = travel,
  emptying?: string,
  selectedSkin?: ReturnType<typeof chosenSkin>,
  nutrient?: import("./mealRoute").Intake,
  territory?: import("./mealRoute").Territory,
  showPump = false,
  pulsePhase = 0,
  liverMode: LiverMode = "activity",
  signalMetric?: import("./model").Metric,
  signalAt = -1,
  rib?: string,
  delivery = false,
  bloodAt = -1,
  source?: { x: number; y: number },
  musclePatch?: T.Vector4,
  walkingMeal = false,
  heartRoutes = false,
) {
  const insulinView = !!signal;
  if (typeof signal === "object") {
    signalMetric = signal.metric;
    signalAt = signal.at;
  }
  const heatMap = lens === "Activity" && id === "heat" && !focus && !preview && !waterResponse && stage < 0;
  const lungWindow = preview === "lungs" && !oxygenResponse;
  const chestWall = lungWindow && rib !== undefined;
  const chestCycle =
    !focus && stage < 0 && (lungWindow || (!preview && (id === "run" || walkingMeal) && !detail));
  const airways = lungWindow && (isolate === "bronchi" || isolate === "diaphragm");
  const breathing =
    airways || oxygenResponse || stage === 0 || (focus === "lungs" && lens === "Activity" && stage < 0);
  const abdomen = stage < 0 && (id === "meal" || id === "drink") && lens === "Activity";
  const portalBed =
    preview === "vessels" &&
    abdomen &&
    !focus &&
    (signalMetric === "taggedPortal" ||
      signalMetric === "proteinPortal" ||
      mealLocation(signalMetric) === "portal");
  const tracerKind = nutrient === "Protein" ? "aminoAcids" : "glucose";
  const blood = f.mealBlood[tracerKind];
  const accent = (at: number) => Math.exp(-(((bloodAt - at) / 0.095) ** 2));
  const overview = abdomen && !focus && !preview;
  const tract = overview && detail && !insulinView && !waterResponse;
  const receiving =
    abdomen &&
    emptying === "body" &&
    (preview === "stomach" || (preview === "gut" && selection?.id === "surface~duodenum~activity"));
  const location =
    overview && id === "meal" && !insulinView && nutrient ? mealLocation(signalMetric) : undefined;
  // Inspection keeps the variable that was visible on the limbs.
  const selectedResponse = insulinView && preview === "muscle" && insulinStep(signalMetric) >= 4;
  const stored = location === "glycogen" || location === "proteinStore";
  const consumed = location === "used" ? mealFuel(signalMetric) : undefined;
  const drinkMap = overview && id === "drink" && !waterResponse && detail;
  const drinking = overview && id === "drink" && !waterResponse && drinkIntake(signalMetric);
  const exercising =
    (id === "run" || walkingMeal) &&
    !focus &&
    stage < 0 &&
    !detail &&
    !oxygenResponse &&
    (!preview || preview === "muscle");
  const supportLimbs = exercising && !preview && !selection && f.muscleFlow > 0;
  // A selection below the neck should leave the head in the same pose.
  // The brain, throat, skin and outer layers have their own cutaways.
  const torsoPreview = !!preview && neighborsWithPortrait.includes(preview);
  const browPreview =
    id === "run" && preview === "skin" && onForehead(selectedSkin?.point) && !selectedSkin?.anchor;
  const portrait =
    !focus &&
    !close &&
    stage < 0 &&
    !supply &&
    (preview
      ? torsoPreview ||
        browPreview ||
        selectedResponse ||
        (oxygenResponse && preview === "muscle") ||
        (waterResponse && preview === "pituitary")
      : !selection &&
        (exercising || insulinView || waterResponse || oxygenResponse || (overview && !detail && !consumed)));
  const around: readonly string[] | undefined =
    !focus && preview && stage < 0 && !close && !oxygenResponse && !waterResponse && !supply && !insulinView
      ? isLandmark(preview)
        ? landmarks[preview].neighbors
        : neighbors[preview]
      : undefined;
  // Keep a clear window exactly where the selected surface was drawn.
  // A stencil respects the beating silhouette even when the surrounding
  // portrait and several layers of muscle render in front of it.
  const supplying = lungWindow && !close && !chestWall && !!lobeSupply(selection);
  const protectedAirway =
    supplying || (!close && selection?.key === "bronchi" && (lungWindow || focus === "lungs"));
  const selectedHeart = preview === "heart" && selection?.key === "heart";
  const protect = !!around && (!selection || selectedHeart) && !airways && !chestWall && !showPump;
  // In Digestion the liver lies across the upper folds. Leave the
  // stomach visible as a whole, from its outside wall to its contents.
  // A deliberate liver or storage view keeps the normal overlap.
  const gastricWindow = tract && id === "meal" && (!location || location === "digesting");
  const reservoir = gastricState(f),
    pump = gastricMotion(reservoir, gastricTime);
  for (const [k, obj] of pieces) {
    const r = region(k),
      m = obj.material,
      u = m.uniforms,
      active = focus === r;
    showDigestiveInterior(m, id);
    let ghost = active
      ? 0
      : focus
        ? 0
        : r === "skin"
          ? 0.65
          : r === "bones"
            ? 0.16
            : r === "muscle"
              ? 0.16
              : r === "vessels"
                ? 0.34
                : 0;
    obj.visible = active || (!focus && (r !== "muscle" || f.muscleFlow > rest.muscleFlow * 1.1));

    if (focus === "kidneys" && r === "bladder" && lens === "Activity") {
      obj.visible = true;
      ghost = 0.76;
    }
    if (detail) {
      const important =
        id === "meal" ? ["stomach", "gut", "liver", "pancreas"] : ["kidneys", "bladder", "stomach"];
      obj.visible = important.includes(r) || r === "bones" || r === "skin" || (id === "drink" && r === "gut");
      ghost = important.includes(r) ? 0 : r === "skin" ? 0.46 : r === "gut" ? 0.18 : 0.095;
    }
    if (lens === "Activity" && id === "heat" && (!focus || focus === "skin")) {
      if (r === "skin") {
        ghost = 0.93;
        const t = skinTint(f.skinFlow, rest.skinFlow);
        u.base.value.setRGB(0.29 + 0.71 * t, 0.64 - 0.38 * t, 0.93 - 0.82 * t);
      } else if (obj.visible)
        ghost = heatMap
          ? r === "bones"
            ? 0.045
            : r === "vessels"
              ? 0.14
              : 0.105
          : r === "bones"
            ? 0.22
            : r === "vessels"
              ? 0.34
              : 0.23;
    } else if (r === "skin") u.base.value.set(colors.skin).convertLinearToSRGB();
    if (k === "esophagus") u.base.value.set(interior.esophagus[1]).convertLinearToSRGB();
    const inside = lens === "Inside";
    if (isLayer(r)) {
      if (inside && focus === "skin") {
        const target = isolate === "underBones" ? "bones" : isolate === "underVessels" ? "vessels" : "muscle";
        obj.visible = r === target;
        ghost = 0;
      }
    }
    // The atlas supplies only a few cranial muscles. Show the skeleton
    // underneath to give those and the limb attachments spatial context.
    if (focus === "muscle" && r === "bones" && !close && stage < 0) {
      obj.visible = true;
      ghost = 0;
    }
    if (k === "ureters" && focus === "kidneys") obj.visible = lens === "Activity";
    if (k === "airway" && inside && focus === "lungs") obj.visible = false;
    let shell = -1;
    if (k in interior) {
      const external =
        k === "renalA" || k === "renalV" || k === "gastricA" || k === "gastricV" || pancreasConnection(k);
      obj.visible =
        (active && stage < 0 && (inside || external)) ||
        (preview === "kidneys" && !waterResponse && (k === "renalA" || k === "renalV"));
      ghost = 0;
      if (k === "diaphragm" && !isolate) {
        ghost = 1;
        shell = 0.48;
      }
    } else if (active && inside && !isLayer(r)) {
      ghost = 1;
      shell = 1 - reveal / 100;
      if (r === "gut" && !isolate) obj.visible = false;
    }
    if (k === "bladder" && focus === "kidneys" && inside && (!isolate || isolate === "drainage")) {
      obj.visible = true;
      ghost = 1;
      shell = 0.57;
    }
    if (k === "kidneys" && focus === "bladder" && inside && (!isolate || isolate === "inflow")) {
      obj.visible = true;
      ghost = 1;
      shell = 0.56;
    }
    // Real vessels and neighboring walls remain at their atlas positions.
    // In the activity view the near layers fade to show the underlying work.
    obj.renderOrder = 0;
    if (overview) {
      if (k === "esophagus" && !detail) obj.visible = true;
      if (drinkMap) {
        if (renalWall(k)) {
          obj.visible = true;
          ghost = 1;
          shell = 1;
          obj.renderOrder = -1;
        }
        if (k === "liver") {
          obj.visible = true;
          ghost = 1;
          shell = 0.23;
          obj.renderOrder = 1;
        }
        if (k === "ureters") {
          // Leave the inlets in the bladder but show the active urine
          // wave through the coils in front of the two tubes.
          obj.visible = true;
          ghost = 1;
          shell = 1;
          // Keep the moving wall visible over the fine gut vessels.
          obj.renderOrder = drinking ? 4 : 8;
        }
      }
      if (id === "meal") {
        if (k === "portal" || k === "mesenteric") obj.visible = true;
        if (!detail && !walkingMeal && !insulinView && !location && k === "lungs") {
          ghost = 1;
          shell = 0.32;
        }
        if (k === "muscle" && !detail && f.mealMuscle > 0) obj.visible = true;
      }
      if (k === "gut" || (k === "liver" && id === "meal")) {
        ghost = 1;
        shell = 1;
        obj.renderOrder = k === "gut" ? 2 : 1;
      }
    }
    if (focus === "kidneys" && stage < 0 && !inside) {
      if (k === "kidneys" && lens === "Activity" && reveal > 0) {
        ghost = 1;
        shell = 1 - (0.96 * reveal) / 100;
        obj.renderOrder = 2;
      }
      if (renalWall(k)) {
        ghost = 1;
        shell = 1;
        obj.renderOrder = -1;
      }
    }
    if (focus === "liver" && stage < 0) {
      if (hepaticTree(k)) obj.visible = true;
      if (underLiver(k)) {
        obj.visible = true;
        ghost = 1;
        shell = k === "pancreaticPouch" ? 0.82 : lens === "Surface" ? 0.43 : 0.23;
        obj.renderOrder = 1;
      }
      if (lens === "Activity" && k === "liver" && reveal > 0) {
        ghost = 1;
        shell = 1 - (0.96 * reveal) / 100;
        obj.renderOrder = 2;
      }
    }
    if (waterResponse && !focus) {
      // The water response spans the head and abdomen. Keep the gland and
      // urine route visible through the rest of the body.
      obj.visible = [
        "pituitary",
        "kidneys",
        "ureters",
        "bladder",
        "skin",
        "bones",
        "brain",
        "heart",
        "lungs",
        "vessels",
        "veins",
        "renalA",
      ].includes(k);
      if (k === "pituitary" || k === "kidneys" || k === "bladder" || k === "ureters") {
        ghost = 0;
        shell = -1;
      } else if (k === "vessels" || k === "renalA" || k === "veins") {
        ghost = 1;
        shell = k === "veins" ? 0.09 : 1;
        obj.renderOrder = 1;
      } else if (k === "skin" || k === "bones") {
        ghost = k === "skin" ? 0.5 : 0.16;
      } else {
        ghost = 1;
        shell = k === "heart" ? 0.54 : k === "brain" ? 0.28 : 0.18;
      }
    }
    if (exercising) {
      if (k === "muscle") {
        obj.visible = true;
        ghost = 1;
        shell = 1;
        obj.renderOrder = 1;
      } else if (k === "vessels" || k === "veins") {
        obj.visible = true;
        ghost = 1;
        shell = 1;
        obj.renderOrder = k === "veins" ? 3 : 4;
      } else if (k === "skin" && preview) {
        // Draw the translucent contour last. Its own depth separates the
        // near and far surfaces as the head, arms and legs turn.
        ghost = 1;
        shell = 1;
        obj.renderOrder = 5;
      } else if (k === "lungs") {
        ghost = 1;
        shell = 0.7;
      } else if (["gut", "stomach", "liver", "pancreas", "kidneys", "bladder", "brain"].includes(k)) {
        ghost = 1;
        shell = k === "brain" ? 0.88 : 0.76;
      } else if (k === "bones") {
        ghost = supportLimbs ? 1 : 0.096;
        if (supportLimbs) shell = 1;
      }
    }
    if (oxygenResponse && !focus) {
      // Keep both ends of the route visible at once. Thigh vessels and
      // active muscle surfaces use the same rendering as the delivery step.
      obj.visible = [
        "lungs",
        "heart",
        "vessels",
        "veins",
        "muscle",
        "bones",
        "skin",
        "pulmonaryA",
        "pulmonaryV",
      ].includes(k);
      ghost =
        k === "heart"
          ? 0
          : k === "skin"
            ? 0.52
            : k === "muscle"
              ? 0.089
              : k === "bones"
                ? 0.115
                : k === "pulmonaryA" || k === "pulmonaryV"
                  ? 0.54
                  : 0.12;
      obj.renderOrder = k === "heart" ? 1 : 0;
    }
    if (insulinView && !focus) {
      // The oriented vessel atlas already includes the veins at the
      // pancreas and liver. Their organ meshes would draw over the trace.
      if (["pancreaticV", "portal", "mesenteric", "hepatic"].includes(k)) obj.visible = false;
      if (k === "vessels" || k === "veins") {
        obj.visible = true;
        ghost = 1;
        shell = 1;
        // A signal map shows incoming blood through the muscle wall.
        // Keep its vessels over the responding fibres until a visitor
        // chooses to isolate the response or the resulting storage.
        obj.renderOrder = !preview && insulinStep(signalMetric) < 4 ? 4 : 2;
      } else if (k === "muscle") {
        obj.visible = true;
        ghost = 1;
        shell = 1;
        obj.renderOrder = 3;
      } else if (
        k === "gut" ||
        k === "stomach" ||
        k === "kidneys" ||
        k === "bladder" ||
        k === "lungs" ||
        k === "heart"
      ) {
        ghost = 1;
        shell = k === "heart" ? 0.73 : 0.32;
        obj.renderOrder = 1;
      } else if (k === "pancreas" && (source || signalAt >= 0) && !preview) {
        // Respect the replay's upstream fade even without a picked
        // islet. An opaque gland occludes the veins after release.
        ghost = 1;
        shell = 0.91;
        obj.renderOrder = 1;
      } else if (k === "liver") {
        ghost = 1;
        shell = 0.69;
      } else if (k === "skin") {
        ghost = 0.54;
      } else if (!preview && (k === "ureters" || k === "esophagus" || k === "airway")) {
        ghost = 1;
        shell = 0.15;
        obj.renderOrder = 1;
      }
    }
    if (breathing) {
      if (k === "airway") obj.visible = false;
      if (k === "lungs") {
        ghost = 1;
        shell = 0.36;
        obj.renderOrder = 2;
      }
      if (k === "bronchi" || k === "diaphragm") {
        obj.visible = true;
        ghost = 0;
        shell = -1;
        if (k === "diaphragm" && !isolate) {
          ghost = 1;
          shell = oxygenResponse ? 0.29 : 0.61;
          obj.renderOrder = 1;
        }
      }
    }
    let dim = false;
    // Keep the venous inlet in the context of the bowel it drains.
    if (
      focus === "liver" &&
      stage < 0 &&
      (k === "pancreas" || k === "spleen" || (lens !== "Surface" && ["jejunum", "ileum"].includes(k)))
    ) {
      obj.visible = true;
      dim = true;
    }
    if (emptying !== undefined && abdomen && focus === "stomach") {
      // Keep the marked stomach and the first bend in atlas coordinates.
      // The live bend replaces the corresponding static gut surface.
      obj.visible = [
        "stomach",
        "esophagus",
        "bones",
        "liver",
        "skin",
        "jejunum",
        "gastricA",
        "gastricV",
      ].includes(k);
      dim = emptying === "bend" || !["stomach", "esophagus"].includes(k);
      if (k === "esophagus") u.base.value.set("#ce806b").convertLinearToSRGB();
    }
    if (lungWindow && k === "airway") obj.visible = !airways;
    // Only the upstream wall shares the selected lobe's cut. Its own
    // branches are already rendered by lobeWindow with full contrast.
    if (supplying && k === "bronchi") obj.visible = true;
    if (preview && !lungWindow && k === "airway" && !oxygenResponse) dim = true;
    if (preview && preview !== "kidneys" && preview !== "bladder" && k === "ureters") dim = true;
    if (
      preview &&
      !(k in interior) &&
      k !== "airway" &&
      !(airways && k === "lungs") &&
      (k !== "ureters" || waterResponse)
    ) {
      if (r === preview || (waterResponse && k === "ureters" && preview === "kidneys")) {
        obj.visible = true;
        ghost = 0;
      } else dim = true;
    }
    if (preview === "gut" && k in interior && r !== "gut") dim = true;
    if (preview === "vessels" && nutrient && (r === "vessels" || k === "mesenteric" || k === "portal"))
      obj.visible = false;
    if (oxygenResponse && preview && k in interior && region(k) !== preview) dim = true;
    if (waterResponse && preview && k === "renalA" && preview !== "kidneys") dim = true;
    if (focus === "liver" && stage < 0 && !selection) {
      if (lens === "Activity" && (hepaticTree(k) || underLiver(k)) && !onTree(k, liverMode)) dim = true;
      if (lens === "Surface" && k === "mesenteric") {
        ghost = 1;
        shell = 0.73;
      }
      if (inside && isolate && underLiver(k) && isolate !== "ducts") dim = true;
    }
    if (inside && isolate && focus !== "skin" && k in interior && isolate !== k) dim = true;
    if (breathing && isolate === "diaphragm" && k !== "diaphragm") dim = true;
    if (airways && k === "lungs") {
      // Abdominal experiments normally hide the lung shells. Keep them
      // when inspecting the airways or a chest belt during that meal.
      obj.visible = true;
      shell = 0.238;
    }
    if (airways && k === "diaphragm" && isolate !== "diaphragm") {
      ghost = 1;
      shell = 0.54;
      obj.renderOrder = 1;
    }
    if (focus === "pancreas" && stage < 0 && !selection) {
      if (k === "pancreaticPouch" || k === "pancreaticBend") {
        if (!inside || !isolate) {
          ghost = 1;
          shell = inside ? 0.27 : lens === "Activity" ? 0.43 : k === "pancreaticPouch" ? 0.58 : 0.78;
          obj.renderOrder = 1;
        }
      } else if (k === "pancreas" && lens === "Activity" && reveal > 0) {
        ghost = 1;
        shell = 1 - (0.96 * reveal) / 100;
        obj.renderOrder = 2;
      }
    }
    if (k === "cerebral") {
      obj.visible =
        (focus === "brain" && !inside && stage < 0) ||
        (preview === "brain" && !waterResponse && !oxygenResponse);
    }
    if (k === "brain" && focus === "brain" && lens === "Activity" && !selection) {
      shell = 1 - (0.96 * reveal) / 100;
      ghost = reveal === 0 ? 0 : 1;
      if (reveal === 0) shell = -1;
      obj.renderOrder = 1;
    }
    if (selection) {
      if (close && selection.key === "muscle" && (k === "muscle" || k === "bones")) {
        obj.visible = true;
        dim = true;
      } else if (
        close &&
        !(k === "heart" && selection.key === "heart" && selection.id === "surface~left-main")
      )
        obj.visible = false;
      else if (obj.visible) dim = true;
    }
    const headFrame = !close && (preview === "face" || (focus === "face" && !alone));
    if (headFrame && (k === "bones" || k === "skin" || k === "esophagus" || k === "airway")) {
      obj.visible = true;
      dim = true;
    }
    if (isLandmark(focus) && !alone && !close && landmarks[focus].neighbors.includes(k)) {
      obj.visible = true;
      dim = true;
    }
    u.nearby.value = 0;
    u.foodTissue.value.set(0, 0);
    // A faint abdominal layer keeps the blood route and the two
    // kidneys in context without obscuring vessels behind the bowel.
    if (
      !focus &&
      !close &&
      !supply &&
      (waterResponse || oxygenResponse) &&
      r !== preview &&
      (k === "liver" || k === "stomach" || k === "gut" || (oxygenResponse && k === "kidneys"))
    ) {
      obj.visible = true;
      dim = true;
      u.nearby.value = (preview ? 0.42 : 1) * (k === "gut" ? 0.14 : k === "stomach" ? 0.26 : 0.34);
      obj.renderOrder = -2;
    }
    if (around) {
      const portal = detail && (k === "portal" || k === "mesenteric");
      if (around.includes(k) || portal) {
        obj.visible = true;
        dim = true;
        // Short connections read through the surrounding walls. Nested
        // surfaces (the heart and bowel in particular) accumulate opacity.
        const strength =
          preview === "brain"
            ? k === "heart"
              ? 0.42
              : 0.21
            : portal
              ? 0.36
              : k === "heart"
                ? 0.21
                : k === "gut"
                  ? 0.28
                  : k === "pancreas"
                    ? 0.76
                    : k === "lungs"
                      ? 0.39
                      : k in interior || k === "ureters"
                        ? 0.6
                        : 0.51;
        u.nearby.value = (selection?.site ? 0.63 : 1) * strength;
        obj.renderOrder = portal ? 0 : k === "pancreas" ? -1 : -2;
      } else if (dim && r !== preview) {
        u.nearby.value =
          k === "bones" || k === "muscle" || k === "skin" || k === "vessels" || k === "veins"
            ? -1
            : k === "heart"
              ? 0.068
              : k === "gut"
                ? 0.14
                : 0.23;
      }
    }
    // Isolate the selected stage on the same body. The lumen belongs
    // to the first stage, the collecting vessels to the next.
    u.fuelUse.value = 0;
    if (consumed && signalMetric && mappedBed(k)) {
      const total = f[signalMetric],
        grams = used(f, k, consumed);
      const light = total > 0 ? Math.min(1, grams / (0.47 * total)) : 0;
      dim = true;
      obj.visible = true;
      u.fuelUse.value = light;
      u.nearby.value = k === "muscle" ? 0.035 + 0.12 * light : grams > 0 ? 0.52 + 0.43 * light : 0.16;
      if (k === "muscle" || k === "gut" || k === "liver") obj.renderOrder = 1;
    } else if ((location === "fatTransit" || location === "fatStore") && (k === "veins" || k === "vessels")) {
      obj.visible = true;
      dim = true;
      u.nearby.value =
        (location === "fatTransit" ? 0.46 : 0.22) + 0.37 * (1 - Math.exp(-f.fatInBlood / 0.64));
    } else if (location === "proteinStore" && (k === "vessels" || k === "veins")) {
      obj.visible = true;
      dim = true;
      const reached = 1 - Math.exp(-f.muscleAminoBlood / 123);
      u.nearby.value = 0.16 + 0.31 * reached;
    } else if (stored && k === "muscle") {
      obj.visible = true;
      ghost = 1;
      shell = 1;
      dim = false;
      obj.renderOrder = 2;
    } else if (location === "glycogen" && k === "liver") {
      dim = false;
      // Occlude deeper muscle, including the layers behind the liver.
      ghost = 0;
      shell = 1;
    } else if (location && obj.visible && k !== "skin" && k !== "bones") {
      if (location !== "digesting" || (k !== "stomach" && k !== "gut")) {
        dim = true;
        u.nearby.value =
          k === "gut" ? 0 : k === "liver" && location === "portal" ? 0.43 : k === "pancreas" ? 0.24 : 0.17;
      }
    }
    if (drinking && obj.visible && k !== "skin" && k !== "bones") {
      const here = signalMetric === "water" ? "stomach" : signalMetric === "intestinalWater" ? "gut" : "";
      if (k !== here) {
        dim = true;
        u.nearby.value = k === "gut" ? 0.035 : k === "stomach" || k === "liver" ? 0.26 : 0.085;
      }
    }
    if (
      (portalBed || delivery) &&
      (k === "gut" || k === "liver" || (delivery && (k === "lungs" || k === "heart")))
    ) {
      const level =
        k === "gut" || k === "liver"
          ? blood.portal
          : k === "lungs"
            ? blood.lungs
            : bloodAt < 0.532
              ? blood.returning
              : blood.arterial;
      const near =
        bloodAt < 0
          ? k === "gut" || k === "liver"
            ? 0.71
            : 0
          : k === "gut"
            ? accent(0.067)
            : k === "liver"
              ? accent(0.256)
              : k === "lungs"
                ? accent(0.57)
                : accent(0.43) + accent(0.69);
      const amount = near * (1 - Math.exp(-level / tracerScale[tracerKind]));
      u.foodTissue.value.set(k === "gut" ? 0.22 : k === "liver" ? 0.53 : k === "heart" ? 0.57 : 0.41, amount);
      dim = false;
      ghost = 1;
      shell = 1;
      obj.visible = true;
      obj.renderOrder = 1;
    }
    if (delivery) {
      if (k === "vessels" || k === "veins") {
        obj.visible = true;
        dim = false;
        ghost = 1;
        shell = 1;
        u.nearby.value = 0;
        obj.renderOrder = 3;
      } else if (k === "muscle") {
        obj.visible = true;
        dim = true;
        u.nearby.value = 0.067;
        obj.renderOrder = 1;
      } else if (k === "portal" || k === "hepatic" || k === "mesenteric" || k === "pancreaticV")
        obj.visible = false;
    }
    if (close && selection?.key === "muscle") {
      if (k === "bones") u.nearby.value = 0.28;
      if (k === "muscle") u.nearby.value = 0.13;
    }
    if (k === "muscle") {
      if (musclePatch) {
        obj.visible = true;
        dim = false;
        ghost = 1;
        shell = 1;
        obj.renderOrder = 3;
        u.mealPatch.value.copy(musclePatch);
      } else if (u.mealPatch) u.mealPatch.value.w = 0;
    }
    const linkedWall = heartRoutes && (k === "vessels" || k === "veins");
    if (linkedWall) {
      obj.visible = true;
      dim = false;
      ghost = 1;
      shell = 1;
      obj.renderOrder = k === "veins" ? 3 : 4;
    }
    if (dim) {
      // The supplying bronchus belongs to the dimmed atlas. Let the
      // lit portion of its wall emerge through the translucent lobe.
      if (protectedAirway && k === "bronchi") obj.renderOrder = 4;
      ghost = 1;
      shell = -1;
    }
    if (showPump && (k === "heart" || k === "lungs")) {
      obj.visible = true;
      ghost = k === "heart" ? 0.065 : 0.4;
      if (k === "lungs") dim = false;
      shell = -1;
    }
    if (stage === 2 || (focus === "heart" && lens === "Activity")) {
      obj.visible = k === "heart" || k === "lungs";
      ghost = k === "heart" ? 0.065 : 0.41;
      shell = -1;
    }
    if (stage === 3) {
      obj.visible =
        k === "heart" ||
        k === "lungs" ||
        k === "bones" ||
        k === "skin" ||
        k === "muscle" ||
        k === "vessels" ||
        k === "veins";
      ghost =
        k === "heart"
          ? 0
          : k === "skin"
            ? 0.45
            : k === "muscle"
              ? 0.11
              : k === "lungs"
                ? 0.32
                : k === "bones"
                  ? 0.21
                  : 0.15;
      shell = -1;
    }
    if (supply) {
      // Leave an anatomical landmark at either end of a selected route.
      if (supply === "peripheral" && k === "muscle") {
        // This is a combined bed. Show the whole muscle layer as context,
        // without attributing an individual rate to any one muscle.
        obj.visible = true;
        ghost = 0.21;
        shell = -1;
        obj.renderOrder = -1;
      }
      if (k === "heart" || k === supply || (k === "liver" && supply === "gut")) {
        obj.visible = true;
        ghost = 1;
        shell =
          k === "heart"
            ? supply === "heart"
              ? 0.25
              : 0.095
            : k === "brain"
              ? 0.27
              : k === "lungs"
                ? 0.28
                : k === "gut"
                  ? 0.18
                  : k === "liver"
                    ? 0.26
                    : 0.42;
        obj.renderOrder = -1;
      }
      if (k === "skin") {
        obj.visible = true;
        ghost = supply === "all" ? 0.35 : 0.74;
        obj.renderOrder = -2;
      }
      if ((k === "veins" || k === "vessels") && supply !== "all") {
        ghost = 1;
        shell = 0;
      }
    }
    if (
      focus === "skin" &&
      !inside &&
      !selectedSkin?.anchor &&
      (k === "bones" || k === "vessels" || k === "veins")
    ) {
      obj.visible = true;
      ghost = (selectedSkin?.point ? 0.18 : lens === "Activity" ? 1 : 0.54) * (k === "bones" ? 0.39 : 0.96);
      shell = -1;
      obj.renderOrder = -1;
    }
    if (isLandmark(k) && (stage >= 0 || insulinView)) obj.visible = false;
    // The isolated triangles still use the original mesh's deformation.
    const selectedSurface = selection?.site && selection.key === k;
    u.underRibs.value = chestWall;
    if (m.defines.CHEST) {
      const layer = chestWall ? layerNumber(rib) : 0;
      const sheet = layer && k === "muscle" ? layer : 0;
      const wall = chestWall && k === "bones";
      u.chestMotion.value.set(
        chestCycle ? breath * Math.min(2, f.tidal / 500) : 0,
        sheet ? 1 + sheet : +wall,
        wall && layer ? 99 : (wall || sheet) && rib ? ribIndex(obj.geometry, rib) : 0,
      );
      if (wall || sheet) {
        obj.visible = true;
        obj.renderOrder = wall ? 4 : 3;
        ghost = 1;
        shell = 0;
      }
    }
    if (chestWall && k === "diaphragm") {
      obj.visible = true;
      dim = false;
      shell = -1;
      ghost = 0;
    }
    if (chestWall && layerNumber(rib) && (k === "lungs" || k === "diaphragm")) {
      dim = true;
      ghost = 1;
      shell = 0;
    } else if (chestWall && k === "lungs" && rib) {
      ghost = 1;
      shell = 0.47;
    }
    m.depthTest = true;
    u.workload.value = (exercising && !selection) || linkedWall ? f.muscleFlow : 0;
    // Looking across a patch of real skin can bring the lids, lips or
    // ears back into view. Keep the surfaces that close these openings.
    const faceInPatch = k === "face" && focus === "skin" && !inside && !!selectedSkin?.anchor;
    u.showPortrait.value = faceInPatch || (portrait && (k === "skin" || k === "face"));
    u.quietPortrait.value = u.showPortrait.value && !!preview;
    u.showPituitary.value = u.showPortrait.value && waterResponse;
    u.showInlet.value = u.showPortrait.value && lungWindow && !chestWall;
    if (u.showPortrait.value) {
      // Open eyelids need opaque eyes behind them. Draw the translucent
      // skin last, over the organ layers but behind the selected detail.
      obj.visible = true;
      dim = false;
      ghost = k === "skin" ? 1 : 0;
      shell = k === "skin" ? 1 : -1;
      obj.renderOrder = k === "skin" ? 5 : 0;
    }
    if (!obj.visible && !selectedSurface) continue;
    // Both pieces show FJ2817. Contract the body and isolated views
    // around the same fixed neck used when looking past the pancreas.
    if (k === "pancreaticPouch" || k === "gallbladder") {
      const scale = sacScale(f.bileStore);
      obj.scale.setScalar(scale);
      obj.position.set(-29, 1168, 37).multiplyScalar(1 - scale);
    }
    if (k === "gut")
      u.drained.value =
        (preview === "vessels" && nutrient) || location === "portal" || location === "lymph"
          ? territory === "jejunum"
            ? 15
            : territory === "ileum"
              ? 16
              : 14
          : 0;
    if (k === "gut" && (receiving || (focus === "gut" && !inside) || u.drained.value > 0)) {
      abdominalSignal(u.transfer.value, k, id, f);
      // Keep the same contractions without the explanatory overlay.
      if (lens === "Surface") u.transfer.value.x *= -1;
    } else if (waterResponse && !dim) {
      if (k === "vessels" || k === "renalA") u.transfer.value.set(10, Math.min(1, f.adh / 2.25), 0, 0);
      else if (k === "pituitary")
        u.transfer.value.set(3, Math.min(1, f.adhRelease / 2.4), Math.min(1, f.adhRelease / 2.4), 0);
      else abdominalSignal(u.transfer.value, k, "drink", f);
    } else if (!supply && abdomen && (!preview || r === preview) && (!dim || selectedSurface))
      abdominalSignal(u.transfer.value, k, id, f, insulinView && (!preview || selectedResponse));
    else u.transfer.value.set(0, 0, 0, 0);
    if (insulinView && (!preview || selectedResponse) && k === "muscle") {
      u.transfer.value.w = insulinStep(signalMetric);
      u.extraStore.value =
        typeof signal === "object" && signalMetric === "mealMuscle" && f.mealMuscle > signal.shared + 0.00005
          ? 1 - signal.shared / f.mealMuscle
          : 0;
      const phase = u.musclePhase.value;
      if (!preview && signalAt >= 0) {
        const motion = muscleStages(f, signalAt * 1000);
        phase.set(motion.signal, motion.carriers, motion.crossed, motion.stores);
      } else phase.set(0, 0, 0, -1);
      if (selectedResponse) ghost = 1;
    }
    if (k === "pancreas") {
      const site = u.isletSource.value;
      site.z = 0;
      if (source && insulinView && !preview && signalAt >= 0) {
        u.transfer.value.set(0, 0, 0, 0);
        site.set(source.x, source.y, 1 - 0.93 * T.MathUtils.smoothstep(signalAt, 0.078, 0.144));
      }
    }
    const cue = u.signalCue.value;
    cue.set(1, 0);
    if (insulinView && !preview && signalAt >= 0) {
      // The tissue emphasis brackets the light on incoming and outgoing
      // vessels. It does not change any simulated level or organ motion.
      const near = (at: number, span: number) => 1 - T.MathUtils.smoothstep(Math.abs(signalAt - at), 0, span);
      let strength = 0;
      if (k === "pancreas") {
        strength = near(0.036, 0.111);
        // Show the source as the transfer begins. Release in the model
        // is unchanged after the replay moves downstream.
        u.transfer.value.y *= strength;
        u.transfer.value.z *= strength;
      }
      if (k === "liver") strength = near(0.222, 0.156);
      if (k === "gut" || k === "stomach" || k === "kidneys" || k === "bladder") cue.x = 0.47;
      if (k === "heart") strength = near(0.39, 0.065) + near(0.584, 0.065);
      if (k === "lungs") strength = near(0.49, 0.084);
      if (k === "muscle") cue.x = 0.095 + 0.905 * T.MathUtils.smoothstep(signalAt, 0.738, 0.84);
      else if (k === "liver" || k === "pancreas" || k === "heart" || k === "lungs")
        cue.set(0.29 + 0.71 * strength, strength);
    }
    if (k === "cerebral")
      u.transfer.value.set(
        lens === "Activity" || preview === "brain" ? 1 : 0,
        Math.min(1.5, f.brainDelivery / 160),
        pulsePhase,
        0,
      );
    // The full-body comparison still shows the hormone signal. In
    // the organ, keep the tissue visible around the two real outlets.
    if (focus === "pancreas" && k === "pancreas" && stage < 0) u.transfer.value.set(0, 0, 0, 0);
    if (focus === "pancreas" && pancreasConnection(k) && lens === "Activity" && stage < 0) {
      if (k === "pancreaticDuct") u.transfer.value.set(1, juiceSignal(f), 0, 0);
      if (k === "pancreaticBile") u.transfer.value.set(2, Math.min(1, f.bileRelease / 1.45), 0, 0);
    }
    if (renalWall(k)) {
      const show = drinkMap || (focus === "kidneys" && stage < 0 && !inside);
      const link = show && selection && focus === "kidneys" && !close ? renalContext(k, selection.id) : 0;
      u.vesselNow.value.set(
        show ? ((lens === "Activity" || link) && obj.geometry.userData.traced ? 2 : -2) : 0,
        link,
        Math.sqrt(Math.min(1, f.kidneyFlow / 1.25)),
        pulsePhase,
      );
      if (show) u.transfer.value.set(0, 0, 0, 0);
    }
    if (hepaticTree(k)) {
      const open = focus === "liver" && stage < 0;
      u.vesselNow.value.set(
        open && lens === "Activity" && obj.geometry.userData.traced ? 1 : open && lens === "Surface" ? -1 : 0,
        Math.sqrt(Math.min(1, f.taggedPortal / 157)),
        Math.min(1, f.bileRelease / 1.45),
        pulsePhase,
      );
      if (open) u.transfer.value.set(0, 0, 0, 0);
    }
    if (k === "liver" && focus === "liver" && stage < 0) u.transfer.value.set(0, 0, 0, 0);
    u.portion.value = nutrient === "Fat" ? 2 : nutrient === "Protein" ? 1 : 0;
    if (nutrient && nutrient !== "Carbs" && nutrient !== "Water") {
      if (k === "liver")
        u.transfer.value.set(4, nutrient === "Fat" ? 0 : Math.min(1, f.proteinLiver / 850), 0, 0);
      if (k === "muscle" || k === "pancreas") u.transfer.value.set(0, 0, 0, 0);
      if (k === "gut")
        u.transfer.value.y = Math.min(1, nutrient === "Fat" ? f.gutFat / 7 : f.gutProtein / 11);
    }
    const arriving =
      delivery &&
      bloodAt > 0.82 &&
      k === "muscle" &&
      f.mealBlood[nutrient === "Protein" ? "aminoAcids" : "glucose"].muscle > 0;
    if (stored && k === "muscle") {
      muscleDeposit(u.transfer.value, f, location === "glycogen");
    } else if (arriving) {
      muscleDeposit(u.transfer.value, f, nutrient !== "Protein", true);
      u.transfer.value.z = bloodAt;
    }
    if (k === "skin") {
      const activeSkin = (focus === "skin" && lens !== "Inside") || preview === "skin";
      const patch = activeSkin ? selectedSkin?.point : undefined;
      u.skinHeat.value.set(
        activeSkin || heatMap || portrait ? skinTint(f.skinFlow, rest.skinFlow) : -1,
        heatMap ? -2 : selectedSkin?.anchor ? 1 : lens === "Activity" && focus === "skin" ? -1 : 0,
        Math.min(1, f.sweat / 7.5),
      );
      u.skinSpot.value.set(
        patch?.x ?? 0,
        patch?.y ?? 0,
        patch?.z ?? 0,
        patch ? (browPreview ? 19 : selectedSkin?.anchor ? 48 : 68) : 0,
      );
      if (activeSkin || heatMap) {
        ghost = 1;
        shell = 0.99;
      }
    }
    u.air.value.set(
      supplying && k === "bronchi"
        ? 3
        : breathing || (chestWall && k === "diaphragm") || (lungWindow && !chestWall && k === "airway")
          ? 1
          : 0,
      breath,
      ventilation?.flow ?? 0,
    );
    u.shell.value = shell;
    u.context.value =
      headFrame && k === "bones"
        ? selection
          ? -4
          : -3
        : dim
          ? selection?.site && preview && preview !== "lungs" && preview !== "heart"
            ? r === preview
              ? -0.45
              : -2
            : preview === "heart"
              ? r === "heart"
                ? -0.8
                : -2
              : lungWindow
                ? r !== "lungs"
                  ? -2
                  : -0.8
                : -1
          : lungWindow
            ? 0
            : preview === r || isolate === k
              ? 0.16
              : 0;
    const target = !ghost && ((protect && k === preview) || (gastricWindow && k === "stomach"));
    m.stencilWrite =
      target ||
      (!!ghost &&
        (protectedAirway ||
          (gastricWindow && k === "liver") ||
          (protect && (r !== preview || selectedHeart))));
    if (m.stencilWrite) {
      m.stencilRef = 1;
      m.stencilFunc = target ? T.AlwaysStencilFunc : T.NotEqualStencilFunc;
      m.stencilZPass = target ? T.ReplaceStencilOp : T.KeepStencilOp;
    }
    if (target) u.context.value = 0;
    m.transparent = !!ghost;
    m.depthWrite =
      !ghost ||
      ((!!musclePatch ||
        stored ||
        (insulinView && insulinStep(signalMetric) >= 4 && (!preview || selectedResponse))) &&
        k === "muscle") ||
      arriving ||
      (renalWall(k) && shell === 1 && !dim) ||
      (k === "skin" && (u.skinHeat.value.x >= 0 || portrait)) ||
      (supportLimbs && k === "bones") ||
      (exercising && !selection && (k === "muscle" || k === "lungs" || !!m.defines.SURFACE));
    if (k === "skin" && pieces.skinDepth) {
      const front = pieces.skinDepth;
      front.visible = m.transparent && m.depthWrite;
      front.renderOrder = obj.renderOrder - 0.01;
      front.material.stencilWrite = m.stencilWrite;
      front.material.stencilRef = m.stencilRef;
      front.material.stencilFunc = m.stencilFunc;
    }
    m.blending = ghost && shell < 0 && !dim ? T.AdditiveBlending : T.NormalBlending;
    u.ghost.value = ghost;
    u.signal.value =
      lens !== "Activity" || k in interior || (focus === "pancreas" && k === "pancreas")
        ? 0
        : Math.max(-1, Math.min(1, activity(r, id, f, rest)));
    u.beat.value = beat;
    u.breath.value = breath * Math.min(2, f.tidal / 500);
    u.fill.value = 0.7 + Math.min(1.1, Math.cbrt(f.bladder / 600));
    if (urinaryTube(k)) {
      u.leftJoin.value.copy(bladderJoin("left", u.fill.value));
      u.rightJoin.value.copy(bladderJoin("right", u.fill.value));
      if (
        u.transfer.value.x === 7 ||
        focus === "kidneys" ||
        focus === "bladder" ||
        (preview === "kidneys" && id === "drink" && k === "ureters")
      )
        setTransit(u.transfer.value, f.urine, travel);
    }
    if (k === "stomach") {
      u.mealCut.value = tract || preview === "stomach" ? reveal / 100 : 1;
      // Use the same push, return jet and cross flow as the open stomach.
      const { approach, rebound } = returningAt(pump.phase);
      const { drive, jet, turn } = mealCurrent(approach, rebound, reservoir.water ? 0 : reservoir.fill);
      u.mealCurrent.value.set(drive, jet, turn, 2 * Math.PI * pump.phase);
      if (reservoir.amountVisible && !reservoir.water && u.mealCut.value > 0)
        mealSeats(u.mouthful.value, reservoir, pump.phase, u.biteTurn.value);
      else for (const bite of u.mouthful.value) bite.w = 0;
      u.mealView.value.set(
        +reservoir.amountVisible,
        reservoir.broken,
        +(reservoir.protein > 0 || reservoir.fat > 0),
        emptying === "body" ? 2 : +(emptying !== undefined),
      );
    }
    if (r === "stomach") u.stomachWave.value.set(pump.wave, pump.strength, pump.gate, reservoir.fill);
    if (k === "gut") {
      u.atOutlet.value = emptying === "body";
      if (receiving && preview === "gut") u.nearby.value = 0.14;
      u.stomachWave.value.set(0, 0, reservoir.out, 0);
      const open =
        abdomen &&
        (tract || receiving || preview === "gut" || focus === "gut") &&
        !waterResponse &&
        !!m.defines.BOWEL;
      u.bowelCut.value = open ? reveal / 100 : -1;
      u.showKidneys.value = drinkMap && !drinking && !receiving;
      if (open) {
        u.bowelMap.value ??= bowelVolume(obj.geometry);
        const state = intestinalState(f);
        u.passage.value.set(state.delivered, state.taken);
        u.pocket.value.set(
          state.load,
          Math.min(1, f.gutProtein / 2),
          Math.min(1, f.gutFat),
          Number(state.visible),
        );
        if (!dim) {
          // The last triangles are the colon. Let its arch recede
          // without losing depth between successive small-bowel loops.
          // The water overview keeps the urinary tract visible behind it.
          m.transparent = true;
          m.depthWrite = !drinkMap || drinking;
          m.blending = T.NormalBlending;
          u.context.value = 0;
        }
      }
    }
    u.travel.value = r === "stomach" || r === "gut" ? gastricTime : travel;
    u.meal.value = Math.min(
      1,
      r === "gut" ? f.gut / 30 + f.intestinalWater / 300 : f.stomach / 75 + f.water / 600,
    );
  }
}
