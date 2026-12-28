import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { cutGLSL, pickGLSL, sectionMotion } from "../pulse/section";
import { turnRadius, turns, type Ventricle, type ventricularCurrent } from "./ventricularBlood";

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
     varying vec3 local,viewDir;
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
       gl_Position=projectionMatrix*eye;
     }`,
      fragmentShader: `
     ${lighting}
     ${cutGLSL}
     ${pickGLSL}
     uniform float left,sectionCells,sampleRadius,onRide;
     uniform vec2 oxygenShade;
     varying vec3 local,viewDir;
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
       float broad=field(uvw);
       float tail=field(uvw*2.9+vec3(course.y,course.x,broad));
       float fine=field(uvw*5.6+vec3(course.x,course.y,tail)*1.9);
       float wet=smoothstep(.29,.73,.55*broad+.31*tail+.14*fine);
       float thread=smoothstep(.495,.77,.45*tail+.32*fine+.23*broad);
       float tint=mix(oxygenShade.x,oxygenShade.y,left);
       vec3 c=mix(vec3(.53,.012,.093),vec3(.89,.044,.039),tint);
       c*=.46+1.21*wet;
       c+=mix(vec3(.71,.14,.21),vec3(1.,.35,.11),tint)*(.99*thread+.37*wet*wet);
       float end=smoothstep(0.,.28,u)*(1.-smoothstep(.73,1.,u));
       float alpha=(.062+.43*wet+.52*thread)*.55*end;
       if(sectionCells<.5) {
         vec3 shade=mix(vec3(.26,.004,.035),vec3(.455,.014,.02),tint);
         vec3 glow=mix(vec3(.73,.094,.163),vec3(.99,.38,.157),tint);
         c=shade*(.53+.83*wet)+glow*(.17*wet+.34*thread+.25*thread*fine);
         float depth=smoothstep(1.2,9.,length(viewDir));
         alpha=(.045+.14*wet+.18*thread)*depth*end*(1.-onRide*.34);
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
