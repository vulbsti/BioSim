import * as T from "three";
import { VALVES, type Valve, type HeartCycle } from "../simulation/heart";
import { motion, lighting } from "../surfaces/light";
import { cutGLSL, sectionMotion, partId, pickGLSL } from "./section";
import { valveLeaflet, valveSeat, leafletGroup, bladeNumber, currentSection } from "./valveSeat";
import { valveFlow } from "./streams";
import { swing } from "./valveTiming";

export function leaflets(
  grain: T.Texture,
  shared: { focus: T.IUniform; picking: T.IUniform; roomKey: T.IUniform },
) {
  const group = new T.Group();
  const sets = new Map(VALVES.map((k) => [k, new T.Group()] as const));
  const openings = new Map<Valve, { value: number }>(VALVES.map((k) => [k, { value: 0 }]));
  const pose = {
    closeView: { value: 0 },
    roomKey: shared.roomKey,
    squeeze: { value: 0 },
    atrium: { value: 0 },
    plane: { value: 200 },
    planeNormal: { value: new T.Vector3(0, 1, 0) },
    shortening: { value: new T.Vector2() },
  };
  const lining = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...pose, picking: shared.picking, focus: shared.focus, ring: { value: 5 } },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    attribute float rim;
    uniform float squeeze,atrium;
    varying float edge;
    varying vec3 P,E,N;
    void main(){
      vec3 p=position,n=normal;
      deform(p,n,squeeze,atrium);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      edge=rim;
      N=normalMatrix*n;
      P=position;E=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    ${lighting}
    varying float edge;
    varying vec3 P,E,N;
    uniform float ring,roomKey;
    ${pickGLSL}
    void main(){
     if(picking>.5){gl_FragColor=idColor(ring);return;}
     float noise=field(P*.72);
     float detail=field(P*2.24+noise);
     float tie=1.-smoothstep(.1,2.3,abs(edge)+.36*noise);
     float threads=.53+.47*cos(edge*8.+noise*3.+detail*1.6);
     float d=field(P*.29+noise*.49);
     vec3 color=mix(vec3(.28,.026,.046),vec3(.78,.275,.196),.53*d+.29*noise+.18*detail);
     color=mix(color,vec3(.96,.57,.41),tie*(.63+.26*threads));
     vec3 c=illuminate(P,E,N,color,.88,.15,0.,-1.);
     c*=.76+.33*smoothstep(-6.,.6,edge);
     c+=color*.32*(1.-smoothstep(-6.,2.,edge));
     c*=1.-.58*smoothstep(5.,12.,edge);
     if(roomKey>0.)c=mix(c*.85,vec3(.112,.009,.023),smoothstep(13.,71.,length(E))*.67+.27*smoothstep(8.,26.,edge));
     gl_FragColor=vec4(c,emphasis(ring));
    }`,
  });
  // Use the same pressure interval as the currents in the section.
  // Receding and approaching highlights indicate direction. Preserve
  // sight of the chamber wall through the current and temporarily
  // clear it when studying a structure.
  const fluid = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { ...pose, picking: shared.picking, passage: { value: new T.Vector4() } },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    uniform float squeeze,atrium;
    varying vec2 st;
    void main(){
      vec3 p=position,n=normal;
      deform(p,n,squeeze,atrium);
      st=2.*uv-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    ${lighting}
    uniform vec4 passage;
    uniform float picking;
    varying vec2 st;
    void main(){
      if(picking>.5)discard;
      float phase=passage.x,drive=passage.y,dir=passage.z;
      vec2 cp=st+vec2(.058,.063);
      float r=length(cp);
      float t=phase*3.3;
      float a=dir*t*.19*exp(-.9*r);
      vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*cp;
      p*=1.+dir*.37*(phase-.5);
      float curl=field(vec3(5.2*p,1.62*phase));
      float fibres=field(vec3(17.*p+.95*curl,t));
      float mist=field(vec3(43.*p+.58*curl,t*.7));
      float sheen=smoothstep(.62,.88,.36*curl+.36*fibres+.28*mist);
      float layer=1.-smoothstep(.64,.98,r+.065*curl);
      vec3 c=mix(vec3(.54,.011,.09),vec3(.76,.015,.045),passage.w);
      c*=.48+.44*curl+.29*fibres;
      c+=vec3(.97,.39,.21)*(.72*sheen+.08*mist);
      gl_FragColor=vec4(c,(.42+.18*fibres+.1*sheen)*layer*drive);
    }`,
  });
  fluid.forceSinglePass = true;
  const currents = new Map(
    VALVES.map((k) => {
      const m = new T.Mesh(currentSection(k), fluid);
      m.renderOrder = 2;
      m.visible = false;
      group.add(m);
      return [k, m] as const;
    }),
  );
  const collars = new Map(
    VALVES.map((k) => {
      const m = new T.Mesh(valveSeat(k), lining);
      m.visible = false;
      group.add(m);
      return [k, m] as const;
    }),
  );
  const rings = VALVES.filter((k) => k === "aortic" || k === "pulmonary").map((k) => {
    const m = lining.clone();
    m.uniforms = { ...lining.uniforms, ring: { value: partId(k) } };
    const root = new T.Mesh(valveSeat(k, true), m);
    root.visible = false;
    group.add(root);
    return root;
  });
  const surfaces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  for (const set of sets.values()) group.add(set);
  function add(id: string) {
    const k = leafletGroup(id);
    if (!k) return;
    const g = valveLeaflet(k, id);
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...pose,
        focus: shared.focus,
        picking: shared.picking,
        keyId: { value: partId(k) },
        blade: { value: bladeNumber(k, id) },
        amount: openings.get(k)!,
        grain: { value: grain },
        variation: { value: (surfaces.length % 3) * 0.045 },
      },
      vertexShader: `
${motion}
${sectionMotion}
 uniform float amount,squeeze,atrium;attribute vec3 opened,openNormal;
 attribute float rim;varying float contact;
 varying vec3 local;
 varying vec3 E,N,P;
 void main(){
 vec3 q=mix(position,opened,amount),normalAtPose=mix(normal,openNormal,amount);
 deform(q,normalAtPose,squeeze,atrium);
 local=q;contact=rim;
 vec4 p=modelViewMatrix*vec4(q,1.);
 E=-p.xyz;N=normalMatrix*normalAtPose;P=position;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
${cutGLSL}
${pickGLSL}
 uniform float keyId;
 varying vec3 local;
 uniform sampler2D grain;
 uniform float variation,closeView,blade,roomKey;
 varying float contact;
 varying vec3 E,N,P;
 void main(){
 if(focus!=keyId && (acrossCut(local)>0. || (keyId==8. && plane< -16.)))discard;
 float part=closeView>.5?(contact<0.?4.:blade):keyId;
 if(roomKey>0.&&contact<0.)part=2.;
 if(picking>.5){gl_FragColor=idColor(part);return;}
 vec3 n=normalize(N),v=normalize(E);
 if(dot(n,v)<0.)n=-n;
 vec3 light=normalize(vec3(-.45,.7,.56));
 vec2 uv=vec2(P.x+.5*P.y,P.z-.35*P.y);
 float fiber=texture2D(grain,vec2(uv.x*5.+sin(uv.y),uv.y*1.4)/256.).r;
 float soft=texture2D(grain,P.xy*.0035).r;
 float diffuse=clamp(.28+.72*dot(light,n),0.,1.);
 float spec=pow(max(0.,dot(normalize(light+v),normalize(n+vec3(.025*(fiber-.5))))),34.);
 float edge=pow(1.-dot(v,n),2.);
 vec3 base=mix(vec3(.46,.13,.12),vec3(1.,.76,.57),.32+.48*soft+.18*fiber-variation);
 vec3 c=base*(.43+.78*diffuse)+vec3(.82,.58,.53)*edge*.52+vec3(1.,.88,.78)*spec*.36;
 float crease=smoothstep(.75,1.,contact);
 c+=mix(vec3(.19,.13,.12),vec3(.079,.041,.026),closeView);
 c*=1.-.46*crease;
 if(roomKey>0.){
   float vein=texture2D(grain,vec2(uv.x+uv.y,.19*uv.y)*.061).r;
   vec3 tone=mix(vec3(.46,.19,.115),vec3(.97,.702,.509),.39*soft+.41*fiber+.2*vein);
   c=mix(c,tone*(.36+.64*diffuse)+vec3(.4,.36,.29)*(spec+.51*edge),.69);
   c*=1.-.54*crease;
   c*=1.-.65*smoothstep(32.,74.,length(E));
 }
 if(closeView>.5&&focus==part)c+=vec3(.11,.079,.039);
 // When the valve is selected, keep its own tethering cords in view.
 gl_FragColor=vec4(c,emphasis(roomKey>0.&&focus==keyId?keyId:part));
 }`,
    });
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.name = k;
    m.userData.part = id;
    sets.get(k)!.add(m);
    surfaces.push(m);
  }
  return {
    group,
    add,
    sets,
    surfaces,
    lining,
    inHeart(
      cycle: HeartCycle,
      phase: number,
      squeeze: number,
      atrium: number,
      height: number,
      normal: T.Vector3,
      shortening: T.Vector2,
      lens: Valve | null = null,
      outlet?: Valve,
    ) {
      pose.closeView.value = +!!lens;
      for (const r of rings) {
        // Looking back from above an outlet uses a short join. From inside
        // the chambers the body viewer supplies the complete artery walls.
        r.visible = !!outlet && shared.roomKey.value > 0 && r.material.uniforms.ring.value === partId(outlet);
        const fade = shared.focus.value > 0 && r.material.uniforms.ring.value !== shared.focus.value;
        r.material.transparent = fade;
        r.material.depthWrite = !fade;
      }
      const flow = lens ? valveFlow(cycle, lens, phase) : null;
      for (const [k, m] of currents) m.visible = k === lens && !!flow && !shared.focus.value;
      if (lens && flow) {
        const av = lens === "mitral" || lens === "tricuspid";
        const left = lens === "mitral" || lens === "aortic";
        fluid.uniforms.passage.value.set(
          flow.elapsed,
          flow.aperture * (0.66 + 0.34 * Math.min(1, flow.gradient / 4)),
          av ? 1 : -1,
          +left,
        );
      }
      for (const [k, m] of collars) m.visible = k === lens;
      pose.squeeze.value = squeeze;
      pose.atrium.value = atrium;
      pose.plane.value = height;
      pose.planeNormal.value.copy(normal);
      pose.shortening.value.copy(shortening);
      for (const [key, set] of sets) {
        set.visible = !lens || key === lens;
        openings.get(key)!.value = swing(cycle, key, phase);
      }
    },
    dispose() {
      rings.forEach((r) => {
        r.material.dispose();
        r.geometry.dispose();
      });
      for (const m of collars.values()) m.geometry.dispose();
      for (const m of currents.values()) m.geometry.dispose();
      fluid.dispose();
      lining.dispose();
      for (const m of surfaces) {
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}
