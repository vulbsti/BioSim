import * as T from "three";
import { acidPulse } from "../simulation/gastricBarrier";
import { type Section } from "./cells";
import { gelLevel } from "./juiceFlow";
import { sheet, sin, cos, smooth } from "./tissue";

// False color for the incoming part of the same challenge used in the
// mucus section. Distort the tint with the current. The patterns have
// no concentration scale and never change the values in the probe.
const drift = `
varying vec2 flow;
uniform float time;
uniform float amount;
uniform float offset;
float grain(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float field(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
             mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
}
void main(){
  vec2 uv=flow;
  float u=uv.x,v=uv.y;
  float front=1.-smoothstep(.67,1.,abs(u));
  float x=u*10.,y=v*4.;
  float r=offset;
  // Flow past the gel and roll back in weak eddies near the surface.
  vec2 p=vec2(.69*x-time*(2.+v*7.)+r*1.24,1.8*y+time*1.8);
  float a=field(p*.66);
  float b=field(p*.69+vec2(3.3+1.25*a,1.93+time));
  vec2 curl=vec2(b,a)-.5;
  float w=field(p+2.33*curl+vec2(time,.6));
  vec2 q=vec2(.66*p.x,p.y*1.95)+2.5*curl;
  q+=1.83*vec2(w-.5,b-.5);
  float wisps=.51*field(q)+.29*field(q*2.04)+.14*field(q*4.83)+.06*field(q*9.2);
  float layer=1.-smoothstep(.0,.87,v-.39*(a-.34)-.12*(w-.52));
  float weight=smoothstep(.19,.79,wisps)*(.42+.65*w)*layer;
  weight+=.35*exp(-16.*v);
  vec3 color=mix(vec3(.88,.24,.024),vec3(1.46,.89,.28),smoothstep(.35,.9,wisps));
  gl_FragColor=vec4(color,front*amount*weight);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
export function incomingJuice(d: Section) {
  const layers = Array.from({ length: 3 }, (_, i) => {
    const cloth = sheet(118, 18);
    const paint = new T.ShaderMaterial({
      uniforms: { amount: { value: 0 }, offset: { value: i * 0.79 }, time: { value: 0 } },
      vertexShader: `varying vec2 flow;
     void main(){
       flow=vec2(uv.x*2.-1.,uv.y);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
      fragmentShader: drift,
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
    });
    const m = d.add("juice", new T.Mesh(cloth.g, paint));
    // Use only the core of the middle ribbon for direct picks. The
    // thinner wisps above it should not hide the pair or food behind.
    m.raycast = (ray, hits) => {
      if (i !== 1 || paint.uniforms.amount.value < 0.012) return;
      const contacts: T.Intersection[] = [];
      T.Mesh.prototype.raycast.call(m, ray, contacts);
      for (const hit of contacts)
        if (hit.uv && hit.uv.y < 0.5 && hit.uv.x > 0.13 && hit.uv.x < 0.87) hits.push(hit);
    };
    m.renderOrder = 2 + i;
    return { cloth, m, paint };
  });
  return (t: number, open: number, near: boolean) => {
    const strength = acidPulse(t) * (0.21 + 0.58 * smooth(0, 0.83, open));
    for (const [i, { m, cloth, paint }] of layers.entries()) {
      m.visible = strength > 0;
      if (!m.visible) continue;
      paint.uniforms.time.value = t;
      paint.uniforms.amount.value = strength * paint.opacity * (i === 2 ? 0.41 : near ? 0.97 : 0.87);
      for (let a = 0, k = 0; a <= cloth.rows; a++) {
        const x = (a / cloth.rows - 0.5) * 182;
        const bend = 0.13 * x + 1.68 * i - 6.37 * t;
        for (let b = 0; b <= cloth.columns; b++, k++) {
          const u = b / cloth.columns;
          const z =
            -9 +
            i * 12.6 +
            (i === 2 ? 0.68 : 3.44) * cos(bend + u * 3.1) +
            u * 2.58 * sin(0.26 * x + 6 * u - 9 * t);
          const y =
            gelLevel(x, z, t) + 0.67 + u * (16.8 + 3.76 * sin(bend) + 2.84 * cos(1.65 * bend) + 3.1 * i);
          cloth.points.setXYZ(k, x + 0.47 * u * sin(3 * u + bend), y, z);
        }
      }
      // The shader uses UVs, never the normals of this moving sheet.
      cloth.points.needsUpdate = true;
      cloth.g.boundingSphere = null;
    }
  };
}
