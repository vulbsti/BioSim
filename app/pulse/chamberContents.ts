import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { atPhase, type HeartCycle, type Chamber } from "../simulation/heart";
import { valveFor } from "./chambers";
import { valveFlow } from "./streams";
import { refine } from "./refine";
import { chamberCenters, fourChamberNormal, partId, pickGLSL, cutGLSL, sectionMotion } from "./section";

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
uniform vec3 centre;
uniform vec2 side;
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
 // Illustrate recirculation during inflow, then motion toward the
 // outflow tract. The pressure and opening come from the valve model,
 // the appearance is qualitative, with no estimate of local velocity.
 vec2 q=uv;
 float drive=sin(theta-.5)*.42+openIn*fill;
 float entering=exp(-uv.x*uv.x/76.)*openIn;
 float leaving=exp(-pow(abs(uv.x+9.)/9.,2.))*openOut;
 vec2 offset=vec2(0.,sin(theta)*2.);
 q.y+=openOut*outflow*26.*ventricle;
 q=roll(q,vec2(-7.,3.)+offset,14.,(1.24+2.83*drive)*ventricle);
 q=roll(q,vec2(9.,0.)+offset,9.,(-1.16-2.47*drive)*ventricle);
 q=roll(q,vec2(0.,0.),21.,(1.-ventricle)*(.98*cos(theta)+.84*drive));
 q.y-=openIn*fill*(16.+9.*entering);
 float layer=dot(delta,vec3(.259,.905,.338));
 float coarse=field(vec3(q*.159,layer*.21+.37*cos(theta)));
 vec3 st=vec3(q*vec2(.77,.183),layer*.13)+coarse*1.72;
 float filament=field(st);
 float fine=field(st*2.67+.56*filament);
 float sparkle=smoothstep(.66,.91,fine*.56+filament*.44);
 float light=.48+.32*coarse+.27*filament+.18*fine;
 float motion=.49*entering+.42*leaving;
 vec3 pigment=mix(vec3(.39,.014,.077),vec3(.64,.015,.031),left);
 vec3 gleam=mix(vec3(.91,.28,.31),vec3(1.,.46,.27),left);
 vec3 blood=pigment*light+gleam*(sparkle*.52+.55*motion*filament+.07*fine);
 float roots=ventricle*(1.-smoothstep(-6.,12.,uv.y));
 float strength=(.43+.146*filament+.061*motion)*(1.-.33*roots);
 gl_FragColor=vec4(blood,strength*emphasis(keyId));
}
`;

export function chamberContents(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  const plane = new T.PlaneGeometry(265, 265);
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
       varying vec3 samplePos;
       void main(){
         samplePos=(modelMatrix*vec4(position,1.)).xyz;
         gl_Position=projectionMatrix*viewMatrix*vec4(samplePos,1.);
       }`,
      fragmentShader: bloodSheet,
    });
    material.forceSinglePass = true;
    const face = new T.Mesh(plane, material);
    face.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), fourChamberNormal);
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
          inlet?.elapsed ?? 0,
          inlet?.aperture ?? 0,
          outlet?.elapsed ?? 0,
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
