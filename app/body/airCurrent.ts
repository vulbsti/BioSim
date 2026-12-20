import * as T from "three";
import type { Section } from "./cells";
import type { Breath } from "./breathing";
import { nasalStations } from "./flavor";
import { v3, smooth, bump } from "./tissue";

// Air path in the body frame. The nasal portion uses the same stations
// as the retronasal smell illustration, in the other direction.
export const noseOffset = v3(-0.6, 1590, 47);
export function inspiredPath(high = false) {
  const points = nasalStations(high).map((p) => p.add(noseOffset));
  // Leave space at the roof for the nerve endings in the overlaid atlas.
  if (high) for (const p of points) p.y -= 2.56 * bump((p.z - 35) / 11);
  points.unshift(v3(-10.7, 1552, 101), v3(-9.7, 1553.5, 96.8), v3(-8.8, 1556, 95));
  if (high) return new T.CatmullRomCurve3(points);
  points.push(
    v3(-5.8, 1565, -12),
    v3(-5.1, 1559, -15.9),
    v3(-4.8, 1546, -15.5),
    v3(-3.7, 1532, -11.5),
    v3(-2.6, 1517, -6.4),
    v3(-1.6, 1505, -3.2),
    v3(-0.8, 1495, 1.4),
    v3(-0.65, 1488, 4.3),
    v3(-0.65, 1482.5, 5.38),
    v3(-0.59, 1476, 6.9),
    v3(-0.43, 1466, 7.1),
    v3(0, 1454, 5.46),
    v3(0, 1432, 2.04),
    v3(0, 1405, -2.7),
    v3(0, 1382, -7.51),
    v3(0, 1362, -11.9),
  );
  return new T.CatmullRomCurve3(points);
}

// Semi-transparent layers through the lumen. Movement uses integrated
// filling, so changing direction retraces the same coordinates, and at
// the ends of a breath every layer comes to rest. This is a visual cue.
export function current(s: Section, root: T.Group, high = false) {
  const curve = inspiredPath(high),
    length = curve.getLength();
  const shell = new T.TubeGeometry(curve, high ? 134 : 318, 1, 17, false);
  const p = shell.getAttribute("position"),
    uv = shell.getAttribute("uv");
  const a = v3(),
    v = v3();
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i);
    curve.getPointAt(u, a);
    v.fromBufferAttribute(p, i).sub(a);
    const turn = high ? 0 : (1 - smooth(1542, 1566, a.y)) * (1 - smooth(0, 25, a.z));
    const pinch = bump((a.y - 1482.6) / 5.7);
    const radius = 3.96 + smooth(1490, 1510, a.y) * 1.18;
    const size = high ? 0.75 : 2.5;
    v.x *= (high ? 0.49 : 1.1) * (1 - turn) + turn * radius * (1 - 0.72 * pinch);
    v.y *= size * (1 - turn) + turn * radius;
    v.z *= size * (1 - turn) + turn * radius * (1 - 0.54 * pinch);
    v.add(a);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  shell.computeBoundingSphere();
  const state = { value: new T.Vector4() };
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { state, span: { value: length } },
    vertexShader: `
   varying vec2 at;
   varying float brightness;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    at=uv;brightness=pow(abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))),1.35);
    gl_Position=projectionMatrix*p;
   }`,
    fragmentShader: `
   varying vec2 at;
   varying float brightness;
   uniform vec4 state;
   uniform float span;
   void main(){
     float d=at.x*span;
     float w=6.283*at.y;
     float pos=d-152.*state.x;
     float whorl=sin(w*3.+.103*pos+sin(.067*pos-w))+.56*cos(.17*pos-2.*w);
     float pulse=pow(.5+.5*cos(.147*pos+.61*whorl),3.);
     float v=.5+.5*sin(w*5.+whorl+.035*pos);
     float alpha=smoothstep(0.,9.,d)*(1.-smoothstep(span-10.,span,d));
     float structure=.067+.29*v*v+.71*pulse;
     vec3 tone=mix(vec3(.09,.81,.94),vec3(1.,.49,.114),state.y);
     vec3 color=mix(tone,vec3(1.,.99,.9),pulse*.67+.091*v);
     gl_FragColor=vec4(color,alpha*brightness*structure*state.z*state.w);
   }`,
  });
  const flow = s.add("", new T.Mesh(shell, material), root);
  flow.renderOrder = 6;
  flow.raycast = () => {};
  flow.userData.current = high ? "roof" : "main";
  return (b: Breath, target: string) => {
    const brightness = smooth(0, 0.23, Math.abs(b.flow));
    const clear =
      !target ||
      (high
        ? ["passage", "nerve", "smell"]
        : ["passage", "throat", "flap", "airway", "cords", "bronchi"]
      ).includes(target);
    state.value.set(b.full, b.flow < 0 ? 1 : 0, brightness, (clear ? 1 : 0.14) * (high ? 0.55 : 0.9));
    flow.visible = brightness > 0.002;
  };
}
