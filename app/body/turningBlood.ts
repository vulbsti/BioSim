import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { cutGLSL, pickGLSL, sectionMotion } from "../pulse/section";
import {
  turnRadius,
  turns,
  type Ventricle,
  type retainedBlood,
  type ventricularCurrent,
} from "./ventricularBlood";

// Sample light within the same bend and cross-sections as the enlarged
// cells. The three radii are optical samples, not anatomical layers.
export function turningBlood(shared: Record<string, T.IUniform>, side: Ventricle) {
  const group = new T.Group();
  group.name = side + " turning blood";
  const state = new T.Vector3();
  const { arc, normals, binormals } = turns[side];
  const rings = normals.length - 1;
  const centre = new T.Vector3(),
    n = new T.Vector3(),
    point = new T.Vector3();
  const samples = [0.37, 0.68, 0.96].map((r) => {
    const g = new T.PlaneGeometry(1, 1, rings, 32);
    const { position, uv, normal } = g.attributes;
    for (let j = 0; j < position.count; j++) {
      const i = j % (rings + 1),
        s = i / rings;
      const a = uv.getY(j) * 2 * Math.PI;
      arc.getPointAt(s, centre);
      n.copy(normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(binormals[i], Math.sin(a));
      point.copy(centre).addScaledVector(n, turnRadius(s) * r);
      position.setXYZ(j, point.x, point.y, point.z);
      normal.setXYZ(j, n.x, n.y, n.z);
    }
    const m = new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
      uniforms: {
        ...shared,
        sampleRadius: { value: r },
        left: { value: +(side === "lv") },
        transported: { value: state },
      },
      vertexShader: `
     ${motion}
     ${sectionMotion}
     uniform float squeeze,atrium;
     uniform vec3 transported;
     uniform float sampleRadius;
     varying vec3 local,viewDir,radialDir;
     varying vec2 materialCoord;
     varying float u;
     void main(){
       u=uv.x;
       // Invert the cell equation. A fixed point in this coordinate
       // travels with a cell even while the ventricle changes volume.
       float station=uv.x*transported.y-transported.x;
       float angle=uv.y*6.283185-transported.z-2.8*uv.x;
       materialCoord=vec2(angle,station*6.283185);
       vec3 n=normal;
       float drift=.47*cos(angle*3.+station*12.566)+.31*sin(angle*5.-station*6.283+sampleRadius*8.);
       vec3 p=position+n*drift;
       deform(p,n,squeeze,atrium);
       local=p;
       vec4 eye=modelViewMatrix*vec4(p,1.);
       viewDir=-eye.xyz;
       radialDir=normalMatrix*n;
       gl_Position=projectionMatrix*eye;
     }`,
      fragmentShader: `
     ${lighting}
     ${cutGLSL}
     ${pickGLSL}
     uniform float left,sectionCells,sampleRadius,onRide;
     uniform vec2 oxygenShade,tracerKeys;
     uniform vec3 tracerTint;
     uniform float roomKey;
     varying vec3 local,viewDir,radialDir;
     varying vec2 materialCoord;
     varying float u;
     void main(){
       if(picking>.5 || (sectionCells>.5&&acrossCut(local)>0.))discard;
       float s=materialCoord.y;
       float a=materialCoord.x+.29*sin(s+sampleRadius*5.);
       // Both coordinates are periodic at the cycle seam and at the
       // angular seam. Stretch the highlights along the current.
       vec2 radial=vec2(cos(a),sin(a));
       vec2 course=vec2(cos(s),sin(s));
       vec3 uvw=vec3(radial*(1.8+sampleRadius*1.7),sampleRadius*4.3)+vec3(course*.42,course.x*.95);
       // Looking along the turn, the wall of a long, straight streak
       // would project right across the valve. Wrap the texture around
       // the stroke, keeping both axes moving even at a half turn.
       if(sectionCells<.5){
         vec2 ring=radial*(.72+sampleRadius*.86);
         uvw=vec3((2.78+ring.x)*course,ring.y+sampleRadius*3.7);
       }
       float broad=field(uvw);
       float tail=field(uvw*2.9+vec3(course.y,course.x,broad));
       float fine=field(uvw*5.6+vec3(course.x,course.y,tail)*1.9);
       float wet=smoothstep(.29,.73,.55*broad+.31*tail+.14*fine);
       float thread=smoothstep(.495,.77,.45*tail+.32*fine+.23*broad);
       float tint=mix(oxygenShade.x,oxygenShade.y,left);
       vec3 c=mix(vec3(.53,.012,.093),vec3(.89,.044,.039),tint);
       c*=.48+.68*wet;
       c+=mix(vec3(.71,.14,.21),vec3(1.,.35,.11),tint)*(.44*thread*thread+.16*wet*wet);
       float end=smoothstep(0.,.28,u)*(1.-smoothstep(.73,1.,u));
       float alpha=(.029+.17*wet+.39*thread)*.51*end;
       if(sectionCells<.5) {
         vec3 shade=mix(vec3(.26,.004,.035),vec3(.455,.014,.02),tint);
         vec3 glow=mix(vec3(.73,.094,.163),vec3(.99,.38,.157),tint);
         c=shade*(.53+.83*wet)+glow*(.17*wet+.34*thread+.25*thread*fine);
         // The eye lies in the stream. Fade sheets as they pass the
         // eye plane and at grazing incidence to avoid a bright rim.
         float facing=abs(dot(normalize(radialDir),normalize(viewDir)));
         float depth=smoothstep(2.,12.,viewDir.z);
         float mask=(.22+.78*smoothstep(.04,.91,facing))*depth;
         alpha=(.016+.085*wet+.18*thread)*mask*end*(1.-onRide*.34);
         if(roomKey>0. && tracerKeys.y==roomKey && onRide<.5){
           // Move with this parcel's station and spin. Keep both
           // ends clear of the separate jets at the valves.
           float strand=smoothstep(.37,.81,.41*wet+.25*thread+.34*tail);
           // Soften the edge near the eye when looking straight back
           // at a shut leaflet from within the turning stream.
           strand*=smoothstep(1.5,9.,length(viewDir));
           vec3 marked=tracerTint*(.64+.5*wet)+vec3(.46,.22,.15)*thread;
           c=mix(c,marked,.81*strand);
           alpha+=.105*strand*depth*end;
         }
       }
       gl_FragColor=vec4(c,alpha);
     }`,
    });
    const mesh = new T.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  });
  return {
    group,
    show({ incoming, held, roll }: ReturnType<typeof ventricularCurrent>) {
      group.visible = true;
      state.set(incoming, held, roll);
    },
    dispose() {
      for (const mesh of samples) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

// The turn above connects the two valves. A second, slower pool turns
// near the tip. Its space, compression and phase come from the very same
// sample as the cells. Three optical samples share a single draw call.
export function retainedLight(shared: Record<string, T.IUniform>) {
  const basis = new T.Matrix3(),
    centre = new T.Vector3(),
    state = new T.Vector3();
  const paint = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    uniforms: {
      ...shared,
      tipBasis: { value: basis },
      tipOrigin: { value: centre },
      tipState: { value: state },
    },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    uniform vec3 tipState,tipOrigin;
    uniform mat3 tipBasis;
    uniform float squeeze,atrium;
    varying vec3 place,eye;
    varying float through;
    void main(){
      float roll=tipState.x,empty=tipState.y,left=tipState.z;
      float r=.42+.275*float(gl_InstanceID);
      vec3 q=position*r;
      float cs=cos(roll),sn=sin(roll);
      place=q;
      place.xy=mat2(cs,-sn,sn,cs)*q.xy;
      // Taper towards the tip. Compression displaces the centre of
      // this sample in addition to the common wall deformation.
      float d=-2.+6.8*q.y;
      float w=6.6*q.x-1.-left;
      w*=1.-.08*left*max(0.,d);
      float lower=q.z*6.5+.36-left*1.99-(1.51+2.61*left)*empty;
      if(left>.5)lower=max(-7.22+.21*d,lower);
      vec3 p=tipOrigin+tipBasis*vec3(w,d,lower);
      vec3 n=tipBasis*position;
      deform(p,n,squeeze,atrium);
      vec4 localEye=modelViewMatrix*vec4(p,1.);
      eye=-localEye.xyz;
      through=abs(dot(normalize(normalMatrix*n),normalize(eye)));
      gl_Position=projectionMatrix*localEye;
    }`,
    fragmentShader: `
    ${lighting}
    ${pickGLSL}
    uniform vec3 tipState,tracerTint;
    uniform vec2 tracerKeys,oxygenShade;
    uniform float roomKey;
    varying vec3 place,eye;
    varying float through;
    void main(){
      if(picking>.5)discard;
      // Wind the highlights around the moving fluid instead of
      // projecting a pattern onto the lining or the red cells.
      vec3 p=place*vec3(1.7,1.7,2.4);
      float radial=length(p.xy);
      float eddy=field(p+vec3(1.22,.47,3.2));
      vec3 course=vec3(radial*2.,p.z,eddy*1.9)+.48*p;
      float curl=field(course*1.53+.62*eddy);
      float fine=field(course*vec3(4.6,3.1,2.4)+1.65*curl);
      float plume=smoothstep(.39,.79,.42*eddy+.32*curl+.26*fine);
      float shine=smoothstep(.58,.85,.38*curl+.62*fine);
      float dye=mix(oxygenShade.x,oxygenShade.y,tipState.z);
      vec3 deep=mix(vec3(.42,.014,.06),vec3(.63,.04,.04),dye);
      vec3 light=mix(vec3(.87,.11,.14),vec3(1.,.33,.13),dye);
      float tint=step(.5,roomKey)*(1.-step(.5,abs(tracerKeys.y-roomKey)));
      light=mix(light,tracerTint,tint);
      vec3 c=mix(deep,light,.32+.64*plume)+shine*vec3(.43,.31,.2);
      float weight=smoothstep(.08,.68,through)*smoothstep(1.7,6.,length(eye));
      // Leave the gaps in the near wall legible behind the sample.
 float alpha=weight*(.021+.105*plume+.14*shine)*(.72+.74*tint);
      gl_FragColor=vec4(c,alpha);
    }`,
  });
  const mesh = new T.InstancedMesh(new T.SphereGeometry(1, 36, 24), paint, 3);
  mesh.name = "Liquid near the ventricular tip";
  mesh.renderOrder = 3;
  mesh.frustumCulled = false;
  mesh.visible = false;
  return {
    mesh,
    show(sample: ReturnType<typeof retainedBlood>) {
      const { along: a, across: w, normal: n } = sample;
      basis.set(w.x, a.x, n.x, w.y, a.y, n.y, w.z, a.z, n.z);
      centre.copy(sample.centre);
      state.set(sample.roll, sample.empty, +sample.left);
      mesh.visible = true;
    },
    dispose() {
      mesh.dispose();
      mesh.geometry.dispose();
      paint.dispose();
    },
  };
}
