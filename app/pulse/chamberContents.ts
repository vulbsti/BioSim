import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { atPhase, type HeartCycle, type Chamber } from "../simulation/heart";
import { valveFor } from "./chambers";
import { valveOrigin } from "./valveSeat";
import { valveFlow } from "./streams";
import { refine } from "./refine";
import { chamberCenters, fourChamberNormal, partId, pickGLSL, cutGLSL, sectionMotion } from "./section";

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
    fraction: atPhase(c.volume[chamber], phase) / c.summary.endDiastolic[chamber],
    inlet,
    outlet,
  };
}

const bloodSheet = `
${lighting}
${pickGLSL}
uniform vec3 centre,entry,exitValve;
uniform vec2 side,oxygenShade,tracerKeys;
uniform vec3 tracerTint;
uniform vec4 through;
uniform vec3 cycle;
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

void main(){
 // The sheet shares its plane with the wall. Leave picking to the
 // actual lining, cords and valve tissue visible through it.
 if(picking>.5||!gl_FrontFacing){gl_FragColor=vec4(0.);return;}
 float left=side.x,ventricle=side.y;
 float theta=cycle.x*6.2831853;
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
 // Positive advance points toward the valve. Inflow travels away
 // from that seat and ejection travels toward it.
 vec2 p=vec2(lateralPos,advance+fill*30.-ventricle*outflow*27.);
 vec3 st=vec3(p*vec2(.975,.131),layer*.145)+large*1.68;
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
  float sheen=field(vec3(d*.79,orbit*1.9)+large*.64);
  float band=field(vec3(d*1.44,orbit*4.)+sheen*.84);
  float motion=smoothstep(.54,.84,.62*sheen+.38*band)*(smoothstep(1.,6.,d)-smoothstep(13.,24.,d));
 float thread=smoothstep(.66,.89,.58*streak+.42*spark);
 float tint=mix(oxygenShade.x,oxygenShade.y,left);
 vec3 wine=mix(vec3(.057,.001,.038),vec3(.16,.005,.022),tint);
 vec3 rose=mix(vec3(.342,.035,.139),vec3(.706,.052,.072),tint);
 vec3 glint=mix(vec3(.93,.44,.57),vec3(1.,.68,.55),tint);
 vec3 blood=mix(wine,rose,velvet);
 blood+=glint*(.29*gloss+.39*motion+.042*curl+(.73*thread+.25*streak)*drive);
 float roots=ventricle*(1.-smoothstep(-13.,10.,uv.y));
 // Leave a window onto the moving current where the section crosses
 // an open valve. The cords behind it are still visible.
 float passage=(ventricle>.5 ? (1.-smoothstep(-6.,19.,uv.y)) : smoothstep(-14.,12.,uv.y));
 float strength=(.49+.105*drift)*(1.-.43*roots)*(1.-.78*drive*passage);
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
      attribute float kind;
      varying float tissue;
      varying vec3 local;
      void main(){
        vec3 p=position,n=normal;
        deform(p,n,squeeze,atrium);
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
       varying vec3 samplePos;
       void main(){
         samplePos=position+planeNormal*(plane-.12);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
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
        const { fraction, inlet, outlet } = chamberState(c, id, phase);
        u.cycle.value.set(phase, fraction, shared.squeeze.value);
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
