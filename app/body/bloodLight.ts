import * as T from "three";
import { motion } from "../surfaces/light";
import { pickGLSL, sectionMotion } from "../pulse/section";

// In the room, accumulate a soft patch of optical density at each
// sample. Share the instance buffer so the light has exactly the same
// motion, valve timing and visibility as the blood it makes visible.
// A patch represents unresolved blood around a sample, never a clot,
// a second population of measured cells or a separate transport path.
export function bloodLight(source: T.InstancedMesh<T.BufferGeometry, T.ShaderMaterial>) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("samplePose", source.instanceMatrix);
  const m = new T.ShaderMaterial({
    uniforms: source.material.uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      ${motion}
      ${sectionMotion}
      attribute mat4 samplePose;
      uniform float squeeze,atrium,onRide;
      varying vec2 uvp, offset;
      varying float signal;
      void main(){
        vec3 p=samplePose[3].xyz;
        vec3 n=vec3(0.,1.,0.);
        deform(p,n,squeeze,atrium);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float r=length(samplePose[0].xyz);
        float d=length(eye.xyz);
        // Keep the immediate foreground clear on the moving ride.
        signal=smoothstep(2.+onRide,10.+onRide*3.,d)*(1.-.38*onRide);
        signal*=smoothstep(.03,.28,r)*(1.-.62*smoothstep(12.,38.,d));
        uvp=position.xy;
        vec3 axis=samplePose[2].xyz/max(r,.00001);
        vec2 turn=vec2(cos(axis.x*3.),sin(axis.x*3.));
        offset=axis.yz;
        vec2 spread=mat2(turn,vec2(-turn.y,turn.x))*(position.xy*vec2(1.,.78));
        eye.xy+=spread*r*6.5;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      ${pickGLSL}
      uniform vec2 oxygenShade;
      uniform float left;
      varying vec2 uvp, offset;
      varying float signal;
      void main(){
        if(picking>.5) discard;
        float dye=mix(oxygenShade.x,oxygenShade.y,left);
        vec2 p=uvp+.12*offset;
        float envelope=max(0.,1.-dot(uvp,uvp));
        float curl=p.y+.16*sin(4.*p.x+offset.y*5.);
        float light=.5+.5*sin(8.*curl+2.*offset.x);
        // Attenuate fine variations before they alias at a distance.
        float detail=1.-smoothstep(.013,.061,length(fwidth(uvp)));
        float fleck=detail*smoothstep(.57,.99,cos(26.*curl+5.*offset.y)*sin(17.*p.x+offset.x*4.));
        vec3 wine=mix(vec3(.21,.002,.048),vec3(.42,.012,.009),dye);
        vec3 glow=mix(vec3(.56,.068,.112),vec3(.79,.237,.139),dye);
        vec3 c=wine*(.44+.63*light)+glow*(.39*light*light+.61*fleck);
        gl_FragColor=vec4(c,signal*envelope*envelope*(.124+.096*light+.156*fleck));
      }`,
  });
  const layer = new T.Mesh(g, m);
  layer.frustumCulled = false;
  layer.renderOrder = 3;
  layer.name = "Light in " + source.name;
  source.add(layer);
  return {
    update(inside: boolean) {
      layer.visible = inside;
      g.instanceCount = source.count;
    },
    dispose() {
      m.dispose();
      g.dispose();
    },
  };
}
