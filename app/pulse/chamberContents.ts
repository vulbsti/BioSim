import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { atPhase, crossed, type Valve, type HeartCycle, type Chamber } from "../simulation/heart";
import { chamberMotion, valveFor } from "./chambers";
import { valveOrigin, valveNormal, seamOffset } from "./valveSeat";
import { valveFlow } from "./streams";
import { refine } from "./refine";
import {
  chamberCenters,
  fourChamberNormal,
  sliceVertex,
  partId,
  pickGLSL,
  cutGLSL,
  sectionMotion,
} from "./section";

// The two shades are a teaching cue. Body supplies sample saturations
// as percentages. The independent Pulse model has no gas transport
// samples and uses a fixed dark / bright pair.
export type OxygenSides = { venousSaturation: number; saturation: number };
export function oxygenShades(pair: T.Vector2, sample?: OxygenSides) {
  if (!sample) return pair.set(0.21, 0.946);
  const shade = (pct: number) => 0.04 + 0.94 * T.MathUtils.smoothstep(pct, 31, 99);
  return pair.set(shade(sample.venousSaturation), shade(sample.saturation));
}

// The four closed blood-space meshes are distinct from the wall and
// from the independently scaled volume comparison. In section, use the
// same local deformation as the surrounding tissue. Count intersections
// in the stencil and paint *only* the fluid exposed at the moving cut.
export function chamberState(c: HeartCycle, chamber: Chamber, phase: number) {
  const [av, out] = valveFor(chamber);
  const ventricular = chamber[1] === "v";
  const inlet = valveFlow(c, av, phase);
  const outlet = ventricular ? valveFlow(c, out, phase) : null;
  return {
    roll: chamberMotion(c, chamber, phase).roll,
    fraction: atPhase(c.volume[chamber], phase) / c.summary.endDiastolic[chamber],
    inlet,
    outlet,
  };
}

// A short history of blood admitted through this inlet, in fractions of
// its stroke. Looking back in the solved cycle also works when a visitor
// scrubs backwards or the last filling interval straddles beat zero.
// The two windows and roll rate set illustration timing, not velocity.
export function inletWake(c: HeartCycle, key: Valve, phase: number) {
  const t = phase === 1 ? 0 : phase;
  const passed = c.passed[key];
  const total = passed[c.samples];
  if (total <= 0) return { fresh: 0, older: 0, turn: 0 };
  const span = Math.min(0.16, (0.076 * c.point.heartRate) / 60);
  const at = (u: number) => (u < 0 ? crossed(passed, 1 + u) - total : crossed(passed, u));
  const now = at(t),
    prior = at(t - span);
  return {
    fresh: (now - prior) / total,
    older: (prior - at(t - 2 * span)) / total,
    turn: 2 * Math.PI * (0.26 * t + (0.74 * now) / total),
  };
}

const bloodSheet = `
${lighting}
${pickGLSL}
uniform vec3 centre,entry,exitValve;
uniform vec2 side,oxygenShade,tracerKeys;
uniform vec3 tracerTint;
uniform vec4 through;
uniform float current;
varying vec3 flowStart,flowAxis;
uniform vec3 cycle,wake;
uniform float keyId;
varying vec3 samplePos;

mat2 turn(float a){
 float c=cos(a),s=sin(a);
 return mat2(c,s,-s,c);
}
vec2 roll(vec2 p,vec2 axis,float r,float angle){
  vec2 q=p-axis;
  float distance2=dot(q,q)/(r*r);
  return axis+turn(angle*exp(-distance2))*q;
}

// A long-axis cut meets the two sides of the rolling inflow.
// At the middle of the opening both sides move away from the
// leaflet tips. On the outside they entrain blood back toward them.
vec2 shearLayer(vec2 spot, float hand, float radius, float angle, float layer) {
  vec2 rel=spot/vec2(radius,radius*1.18);
  rel.y+=.21*hand*rel.x*rel.x+.33*hand*rel.x;
  rel+=.26*(vec2(field(vec3(rel*1.47,layer)),field(vec3(rel.yx,layer+1.3)))-.5);
  float d=length(rel);
  vec2 q=turn(hand*(4.7*exp(-d*d)+angle))*rel;
  float wash=field(vec3(q*2.4,layer));
  float radiusWarp=d+.32*(wash-.5);
  vec2 lane=q/max(d,.08);
  vec3 flow=vec3(lane*3.16+wash*.72,radiusWarp*4.1);
  float threads=field(flow+vec3(.31*layer));
  float fringe=field(2.3*flow+.52*threads);
  float mask=smoothstep(.0,.32,d)*(1.-smoothstep(.57,1.36,d));
  return mask*vec2(.31+.69*wash,smoothstep(.37,.83,.66*threads+.34*fringe));
}

void main(){
 // The sheet shares its plane with the wall. Leave picking to the
 // actual lining, cords and valve tissue visible through it.
 if(picking>.5||!gl_FrontFacing){gl_FragColor=vec4(0.);return;}
 float left=side.x,ventricle=side.y;
 float theta=cycle.x;
 float fill=through.x,openIn=through.y,outflow=through.z,openOut=through.w;
 vec3 pos=samplePos;
 pos.y-=cycle.z*9.*(1.-smoothstep(-47.,22.,pos.y));
 vec3 delta=pos-centre;
 vec3 along=normalize(mix(vec3(32.,-16.,31.),vec3(29.,-24.,32.),left));
 vec3 width=normalize(cross(along,vec3(.259,.905,.338)));
 vec2 uv=vec2(dot(delta,width),dot(delta,along));
 uv.x*=mix(-1.,1.,left);
 uv*=1.+(1.-cycle.y)*vec2(.44,.22);
 // Map the oblique section onto the long axis of each chamber.
 // A pair of curls skirts the inflow. A broad turn fills each atrium.
 // Move these patterns continuously around the cycle. Gating only
 // their contrast avoids a backward jet when the leaflets close.
 vec2 primary=mix(vec2(1.,1.),vec2(mix(-1.,-6.,left),4.),ventricle);
 vec2 secondary=vec2(10.,-.9);
 vec2 offset=vec2(1.2*cos(theta),1.7*sin(theta));
 vec2 q=roll(uv,primary+offset,mix(22.,14.,ventricle),1.17+(1.1*left+.3)*ventricle);
 q=roll(q,secondary-offset*.7,9.,-1.92*ventricle*left);
 float layer=dot(delta,vec3(.259,.905,.338));
 float large=field(vec3(q*.127,layer*.12+.57*cos(theta)));
 vec2 coord=q+vec2(1.83,1.12)*(large-.5);
 vec2 swirl=turn(theta*(2.*left-1.))*coord;
 float churn=field(vec3(swirl*.276,layer*.11+large));
 float curl=field(vec3(swirl*vec2(1.13,.76),layer*.15+churn*1.39));
 // Anchored to the inflow and outflow tracts. Keep some transmitted
 // light from the valve and its cords at the base of each ventricle.
 // Project each valve in the chamber's own plane. Measure from the
 // moving section to the actual seat, including the mirrored right side.
 vec3 seatDelta=mix(entry,exitValve,step(.001,ventricle*openOut))-centre;
 vec2 seat=vec2(dot(seatDelta,width),dot(seatDelta,along));
 vec2 axis=seat/max(1.,length(seat));
 vec2 lateral=vec2(-axis.y,axis.x);
 vec2 spot=vec2(dot(delta,width),dot(delta,along));
 float advance=dot(spot,axis);
 float lateralPos=dot(spot,lateral);
 float jet=exp(-lateralPos*lateralPos/58.)*smoothstep(-13.,10.,advance);
 float drive=jet*max(openIn,openOut*ventricle);
 // In an atrium, filling draws blood toward the valve.
 // In a ventricle it travels away from that same seat.
 // Wrap the sampling coordinates through one stroke even
 // when an open interval crosses beat zero.
 float towards=(1.-2.*ventricle)*fill+ventricle*outflow;
 float path=advance*.164-6.2831853*towards;
 vec2 sweepDir=vec2(cos(path),sin(path));
 vec3 st=vec3(lateralPos*.58+layer*.12,sweepDir*1.57)+large*.89;
 float streak=field(st);
 float spark=field(st*2.72+.88*streak);
 float drift=mix(curl,.69*streak+.31*spark,drive);
 float tone=.39*large+.29*churn+.24*drift+.08*curl;
 float velvet=smoothstep(.23,.82,tone);
 float gloss=smoothstep(.64,.85,.56*drift+.44*churn);
  // A longer highlight follows the turn of the cut at each inlet.
  vec2 sweep=coord-primary;
  float d=length(sweep);
  vec2 across=sweep/max(d,1.);
  vec2 orbit=turn(theta*(2.*left-1.))*across;
  // Carry the turn beyond the sampled cells with long, bending
 // crests across the exposed liquid.
 float slope=d+.92*(large-.5)+1.7*(churn-.5);
 float sheen=field(vec3(slope*.42,orbit*1.72)+large*.58);
  float band=field(vec3(slope*1.12,orbit*3.72)+sheen*.53);
  float rim=smoothstep(1.,6.,d)*(1.-smoothstep(16.,31.,d));
 float motion=smoothstep(.46,.82,.65*sheen+.35*band)*rim;
 float fibre=smoothstep(.52,.81,.58*band+.22*curl+.2*sheen)*rim;
 float thread=smoothstep(.66,.89,.58*streak+.42*spark);
 float tint=mix(oxygenShade.x,oxygenShade.y,left);
 vec3 wine=mix(vec3(.057,.001,.038),vec3(.16,.005,.022),tint);
 vec3 rose=mix(vec3(.342,.035,.139),vec3(.706,.052,.072),tint);
 vec3 glint=mix(vec3(.93,.44,.57),vec3(1.,.68,.55),tint);
 vec3 blood=mix(wine,rose,.04+.69*velvet);
 blood+=mix(rose,glint,.29)*(.14*motion+.105*fibre);
 blood*=.79+.29*sheen;
 blood+=glint*(.15*gloss+.13*motion*fibre+.032*curl+(.22*thread+.1*streak)*drive);
 float roots=ventricle*(1.-smoothstep(-13.,10.,uv.y));
 // Leave a window onto the moving current where the section crosses
 // an open valve. The cords behind it are still visible.
 float passage=(ventricle>.5 ? (1.-smoothstep(-6.,19.,uv.y)) : smoothstep(-14.,12.,uv.y));
 float strength=(.61+.17*drift+.08*motion)*(1.-.4*roots)*(1.-.33*drive*passage);
 // Project from the actual inlet, including during early ejection.
 // The valve closes immediately. Fluid already downstream keeps turning.
 if (ventricle>.5 && wake.x+wake.y>0.) {
   vec3 attachment=entry-centre;
   vec2 base=vec2(dot(attachment,width),dot(attachment,along));
   vec2 fromInlet=spot-base;
   fromInlet.x+=3.8*smoothstep(6.,29.,fromInlet.y);
   fromInlet.x*=mix(-1.,1.,left);
   float carried=wake.x+wake.y;
   float aging=wake.y/max(.001,carried);
   float rollAt=10.+mix(5.,8.,left)*min(1.,carried*1.4)+6.*aging;
   vec2 region=fromInlet-vec2(0.,rollAt);
   float nearInlet=1.-smoothstep(12.,25.,abs(dot(pos-entry,vec3(.259,.905,.338))));
   float exposure=smoothstep(.0,.29,wake.x+.48*wake.y)*nearInlet;
   vec2 towards=shearLayer(region-vec2(7.6,1.8),1.,11.2,wake.z,layer*.078);
   vec2 back=shearLayer(region-vec2(-7.,-1.6),-1.,7.7,wake.z,layer*.09);
   vec2 plume=(towards+.78*back)*exposure*smoothstep(3.,10.,fromInlet.y);
   // Continuous mixing between the free edges and the widening turn.
   float pastTip=smoothstep(2.,17.,fromInlet.y);
   vec2 course=fromInlet+vec2(2.2*(large-.5),0.);
   float arrival=course.y*.163-6.2831853*fill;
   float head=field(vec3(course.x*.32+layer*.13,vec2(cos(arrival),sin(arrival)))+.68*large);
   float reach=(1.-smoothstep(rollAt-3.,rollAt+8.,fromInlet.y));
   float channel=exp(-course.x*course.x/(30.+66.*pastTip)) * reach*openIn*nearInlet;
   blood*=1.-.47*plume.x;
   blood+=mix(rose,glint,.56)*(.12*plume.x+.78*plume.y);
   blood+=mix(rose,glint,.31)*channel*(.16+.77*head);
   strength+=.19*plume.x+.12*channel;
 }
 // Look through the cut towards the 3D jet beneath the slice. Project
 // in the direction of the cut, then soften with distance from it.
 // The direction of travel is shared across adjoining chambers.
 if(current>0. && tracerKeys.y!=keyId) {
    vec3 normal=normalize(vec3(.259,.905,.338));
    vec3 v=samplePos-flowStart;
    vec3 span=flowAxis-normal*dot(flowAxis,normal);
    float run=dot(v,span)/max(.12,dot(span,span));
    float across=dot(v,normalize(cross(flowAxis,normal)));
    float depth=dot(v-flowAxis*run,normal);
    float outlet=step(.0001,openOut);
    float aperture=max(openIn,openOut);
    float wide=aperture*mix(5.6,4.7,outlet);
    float f=mix(fill,outflow,outlet);
    float alongJet=run*mix(.1083,.1122,outlet)-12.56637*f;
    vec2 pulse=vec2(cos(alongJet),sin(alongJet));
    float spread=smoothstep(2.,23.,abs(run));
    float width=(1.+.67*spread)*max(.7,wide);
    float volume=1.-smoothstep(11.,26.,abs(depth));
    float edge=1.-smoothstep(12.,31.,abs(run));
    float bank=across/width+(.21+.3*spread)*(large-.5);
    vec3 window=vec3(bank*1.6,pulse*1.65);
    float fold=field(window+.21*large);
    float wash=field(vec3(bank*4.2,pulse*1.32)+fold*.61);
    float crest=field(vec3(bank*8.2,pulse*2.4)+wash*.51);
    float reach=1.-smoothstep(.13,1.48,abs(bank+.51*(fold-.5))+.32*(wash-.5));
    float light=aperture*volume*edge*reach*min(1.,current*1.42);
    float beam=smoothstep(.31,.74,.36*fold+.42*wash+.22*crest);
    vec3 wet=mix(vec3(.78,.036,.17),vec3(1.,.112,.055),tint)*(.64+.61*fold);
    wet+=glint*(.84*beam*beam+.25*beam*crest+.58*beam*beam*beam*crest);
    blood=mix(blood,wet,light);
    // Leave the cord fans visible through the moving highlights.
    strength=mix(strength,.39+.43*beam,light);
 }
 if(tracerKeys.y==keyId){
      float extent=max(1.,length(seat));
      float gap=length(spot-axis*clamp(advance,0.,extent));
      float course=advance/extent+(openIn>0.?fill:-outflow);
      float stream=field(vec3(gap*.34,course*4.3,1.6*large)+.33*curl);
      float signal=exp(-.0067*gap*gap)*max(openIn,openOut);
      float transport=signal*(.58+.41*smoothstep(.22,.74,stream));
      blood=mix(blood,tracerTint+vec3(.29,.12,.18)*gloss,transport);
    }
    gl_FragColor=vec4(blood,strength*emphasis(keyId));
}
`;

export function chamberContents(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  // The section can also be mounted in the body's frame. Keep the
  // texture tied to the tissue when an ancestor translates or rotates it.
  const plane = new T.PlaneGeometry(265, 265).applyQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), fourChamberNormal),
  );
  // The source casts extend into the venous mouths beyond the cropped
  // atrial walls. Reserve one stencil bit for visible backing tissue so
  // those extensions cannot float outside the heart silhouette.
  const backing = new T.ShaderMaterial({
    uniforms: shared,
    side: T.DoubleSide,
    transparent: true,
    colorWrite: false,
    depthWrite: false,
    depthTest: false,
    stencilWrite: true,
    stencilWriteMask: 128,
    stencilRef: 128,
    stencilFunc: T.AlwaysStencilFunc,
    stencilZPass: T.ReplaceStencilOp,
    vertexShader: `
      ${motion}
      ${sectionMotion}
      uniform float squeeze,atrium;
      attribute float kind,wallSide;
      varying float tissue;
      varying vec3 local;
      void main(){
        vec3 p=position,n=normal;
        wallPose(p,n,squeeze,atrium,wallSide);
        tissue=kind;local=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      ${cutGLSL}
      varying float tissue;
      varying vec3 local;
      void main(){
        if(tissue>.5 || acrossCut(local)>0.)discard;
        gl_FragColor=vec4(0.);
      }`,
  });
  backing.forceSinglePass = true;
  function lining(g: T.BufferGeometry) {
    const shell = new T.Mesh(g, backing);
    shell.renderOrder = 4;
    group.add(shell);
  }
  const count = (back: boolean) => {
    const op = back ? T.IncrementWrapStencilOp : T.DecrementWrapStencilOp;
    return new T.ShaderMaterial({
      uniforms: shared,
      side: back ? T.BackSide : T.FrontSide,
      transparent: true,
      colorWrite: false,
      depthWrite: false,
      depthTest: false,
      stencilWrite: true,
      stencilWriteMask: 127,
      stencilFuncMask: 128,
      stencilRef: 128,
      stencilFunc: T.EqualStencilFunc,
      stencilZPass: op,
      stencilZFail: op,
      stencilFail: T.KeepStencilOp,
      vertexShader: `
        ${motion}
        ${sectionMotion}
        uniform float squeeze,atrium;
        varying vec3 local;
        void main(){
          vec3 p=position,n=normal;
          deform(p,n,squeeze,atrium);
          local=p;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader: `
        ${cutGLSL}
        varying vec3 local;
        void main(){
          if(acrossCut(local)>0.)discard;
          gl_FragColor=vec4(0.);
        }
      `,
    });
  };
  const front = count(false),
    back = count(true);
  const fields = new Map<Chamber, { g: T.BufferGeometry; face: T.Mesh<T.PlaneGeometry, T.ShaderMaterial> }>();
  function add(id: Chamber, source: T.BufferGeometry) {
    const g = refine(source, 1);
    const order = 5 + partId(id) * 3;
    const material = new T.ShaderMaterial({
      uniforms: {
        ...shared,
        centre: { value: chamberCenters[id] },
        entry: { value: valveOrigin(valveFor(id)[0]) },
        exitValve: { value: valveOrigin(valveFor(id)[1]) },
        side: { value: new T.Vector2(+(id[0] === "l"), +(id[1] === "v")) },
        keyId: { value: partId(id) },
        cycle: { value: new T.Vector3() },
        wake: { value: new T.Vector3() },
        entryAxis: { value: valveNormal(valveFor(id)[0]) },
        exitAxis: { value: valveNormal(valveFor(id)[1]) },
        entryShift: { value: seamOffset(valveFor(id)[0]) },
        exitShift: { value: seamOffset(valveFor(id)[1]) },
        current: { value: 0 },
        through: { value: new T.Vector4() },
      },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      stencilWrite: true,
      stencilFunc: T.NotEqualStencilFunc,
      stencilRef: 0,
      stencilWriteMask: 127,
      stencilFuncMask: 127,
      stencilZPass: T.ReplaceStencilOp,
      stencilFail: T.ReplaceStencilOp,
      stencilZFail: T.ReplaceStencilOp,
      vertexShader: `
       uniform float plane;
       uniform vec3 planeNormal;
       ${sliceVertex}
       ${motion}
       ${sectionMotion}
       uniform vec3 entry,exitValve,entryAxis,exitAxis,entryShift,exitShift;
       uniform vec4 through;
       uniform float squeeze,atrium;
       varying vec3 samplePos,flowStart,flowAxis;
       void main(){
         // Reuse the moving valve centre, seam and tangent of the jet.
         // Both faces of an inlet meet in the same frame.
         bool outlet=through.w>0.;
         float open=outlet?through.w:through.y;
         vec3 seam=(outlet?exitValve:entry)+(outlet?exitShift:entryShift)*(1.-open);
         vec3 dir=outlet?exitAxis:entryAxis;
         vec3 end=seam+dir*8.;
         deform(seam,dir,squeeze,atrium);
         deform(end,dir,squeeze,atrium);
         flowStart=seam;
         flowAxis=normalize(end-seam);
         vec3 here=onCut(position);
         samplePos=here+cutAxis*(plane-.12);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(here,1.);
       }`,
      fragmentShader: bloodSheet,
    });
    material.forceSinglePass = true;
    const face = new T.Mesh(plane, material);
    const a = new T.Mesh(g, back),
      b = new T.Mesh(g, front);
    a.renderOrder = order;
    b.renderOrder = order + 1;
    face.renderOrder = order + 2;
    group.add(a, b, face);
    fields.set(id, { g, face });
  }
  return {
    group,
    add,
    lining,
    update(c: HeartCycle, phase: number, height: number) {
      for (const [id, { face }] of fields) {
        const u = face.material.uniforms;
        const { fraction, inlet, outlet, roll } = chamberState(c, id, phase);
        u.cycle.value.set(roll, fraction, shared.squeeze.value);
        if (id === "lv" || id === "rv") {
          const { fresh, older, turn } = inletWake(c, valveFor(id)[0], phase);
          u.wake.value.set(fresh, older, turn);
        }
        u.current.value = Math.max(inlet?.light ?? 0, outlet?.light ?? 0);
        u.through.value.set(
          inlet?.travel ?? 0,
          inlet?.aperture ?? 0,
          outlet?.travel ?? 0,
          outlet?.aperture ?? 0,
        );
        face.position.copy(fourChamberNormal).multiplyScalar(height - 0.12);
      }
    },
    dispose() {
      for (const { g, face } of fields.values()) {
        g.dispose();
        face.material.dispose();
      }
      front.dispose();
      back.dispose();
      backing.dispose();
      plane.dispose();
    },
  };
}
