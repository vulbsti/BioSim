import * as T from "three";
import { sheet, sin, cos, pi, smooth } from "./tissue";

// A representative thin swallow. CT shows an air core during part of the
// upper opening. Keep the ring local to that event. The downstream plug,
// meniscus, relative timing and surface motion are illustrative.
export const airCore = (s: number) => smooth(-21, -7, s) * smooth(24, 8, s);
export function wetProfile(t: number, s: number) {
  const f = Math.max(0, 1 - t * t);
  const extent = Math.sqrt(f);
  const cup = smooth(255, 211, s);
  return extent + cup * (Math.pow(f, 0.26) * (1.02 - 0.16 * t + 0.15 * airCore(s)) - extent);
}

// Highlights on the moving interface let the viewer see curvature against
// the lining. The blue wash is a locator. Lighting is not measured.
export function waterSurface(pool = false) {
  const material = new T.MeshPhongMaterial({
    color: 0x53bedd,
    specular: 0xeaffff,
    shininess: 76,
    side: T.DoubleSide,
    transparent: true,
    opacity: pool ? 0.62 : 0.49,
  });
  const time = { value: 0 };
  material.customProgramCacheKey = () => (pool ? "swallow-ripples" : "swallow-film");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sipClock = time;
    shader.vertexShader =
      "varying vec3 sipPoint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nsipPoint=position;");
    shader.fragmentShader =
      "varying vec3 sipPoint; uniform float sipClock;\n" +
      shader.fragmentShader
        .replace(
          "#include <normal_fragment_maps>",
          `
      #include <normal_fragment_maps>
      vec3 u=sipPoint;
      float clock=sipClock;
      ${
        pool
          ? `
        vec2 delta=u.xz-vec2(25.,71.);
        float d=length(delta);
        float age=max(0.,clock-8.17);
        float front=50.*age;
        float h=sin(1.12*(d-front))*.31*exp(-2.1*age-.028*d)*(1.-smoothstep(front-2.,front+8.,d));
        h+=.048*sin(.62*u.x+clock*2.4)*sin(.84*u.z-4.*clock);
      `
          : `
        float run=.69*u.y-.43*u.z+16.*clock;
        float h=.148*sin(run+sin(u.x*.94))*cos(.96*u.x+u.z*.67);
        h+=.061*sin(1.9*run-.84*u.x+1.17*u.z);
      `
      }
      vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);
      vec3 R=cross(Y,normal),S=cross(normal,X);
      float det=dot(X,R);
      normal=normalize(max(1e-8,abs(det))*normal-sign(det)*(dFdx(h)*R+dFdy(h)*S));
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 eye=normalize(vViewPosition);
      float rim=pow(1.-clamp(abs(dot(eye,normal)),0.,1.),2.5);
      vec3 r=reflect(-eye,normal);
      float streak=exp(-35.*abs(r.y-.52+.24*r.x))*smoothstep(-.4,.64,r.z);
      float broad=smoothstep(.65,.98,dot(r,normalize(vec3(-.54,.62,.35))));
      vec3 color=mix(vec3(.012,.064,.098),vec3(.025,.34,.55),.5+.5*r.y);
      outgoingLight=mix(color,min(outgoingLight,vec3(1.25)),.24)+vec3(.052,.085,.12)*r.z;
      outgoingLight+=vec3(.92,.975,1.)*(streak+.79*broad*broad+.47*rim);
      diffuseColor.a*=.84+.64*rim+.38*broad+streak;
      #include <opaque_fragment>
    `,
        );
  };
  return { material, time };
}
type Axes = (u: number) => { dir: T.Vector3; center: T.Vector3; across: T.Vector3; out: T.Vector3 };
type Flatten = (point: T.Vector3, center: T.Vector3, u: number) => void;
type Settle = (point: T.Vector3, r: number, a: number, t: number) => void;

// Travel from the back meniscus along the sheet to the nose, then
// return down the air-facing side. At closure the return strip disappears.
// Keeping real triangles here makes the aperture work for picking too.
export function liquidSip() {
  const outer = 60,
    back = 16,
    segments = 48;
  const surface = sheet(outer + 24, segments);
  const p = new T.Vector3(),
    endNormal = new T.Vector3();
  function move(
    s: number,
    length: number,
    width: (t: number) => number,
    seconds: number,
    axes: Axes,
    flatten: Flatten,
    settle: Settle,
  ) {
    const core = airCore(s),
      cup = smooth(255, 211, s);
    const rim = 0.61 * core;
    const rear = -0.723 + 0.055 * sin(seconds * 6.7);
    surface.g.setDrawRange(0, (outer + (rim > 0 ? 24 : 0)) * segments * 6);
    for (let i = 0, k = 0; i <= surface.rows; i++) {
      let t = 0,
        gain = 1;
      if (i < back) {
        const v = i / back;
        t = rear * (1 - v) - 0.76 * v - 0.145 * sin(pi * v);
        gain = rim + (1 - rim) * sin(pi * 0.5 * v);
      } else if (i <= outer - back) {
        t = -0.76 + (1.52 * (i - back)) / (outer - 2 * back);
      } else if (i <= outer) {
        const v = (outer - i) / back;
        t = 0.91 - 0.15 * v + 0.106 * sin(pi * v) - core * 0.21 * (1 - v);
        gain = rim + (1 - rim) * sin(0.5 * pi * v);
      } else {
        const v = (i - outer) / 24;
        t = (0.91 - core * 0.21) * (1 - v) + rear * v;
        gain = rim * (1 - 0.27 * sin(pi * v));
      }
      if (!rim && i > outer) {
        for (let j = 0; j <= segments; j++, k++) {
          p.fromBufferAttribute(surface.points, outer * (segments + 1) + j);
          surface.points.setXYZ(k, p.x, p.y, p.z);
        }
        continue;
      }
      if (i <= outer) {
        t = t * cup - (1 - cup) * cos((pi * i) / outer);
        gain += gain * (1 - gain) * (1 - cup);
      }
      const u = s + t * length;
      const { center, across, out, dir } = axes(u);
      for (let j = 0; j <= segments; j++, k++) {
        const a = (2 * pi * j) / segments;
        const ripple = sin(a * 3 + 7 * t - 5 * seconds);
        const r =
          width(t) *
          gain *
          (1 +
            0.039 * ripple +
            cup * (0.036 * cos(2 * a - 3 * t + 9 * seconds) + 0.024 * sin(5 * a - 8 * t + 7 * seconds)));
        p.copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        const drift =
          0.62 * sin(a * 2 + seconds * 7) +
          0.59 * cos(3 * a + 0.61 * sin(seconds * 4)) +
          1.36 * cos(a - 0.21 * seconds);
        p.addScaledVector(dir, cup * drift * gain * t * t * smooth(-89, -44, s));
        flatten(p, center, u);
        settle(p, r, a, t);
        surface.points.setXYZ(k, p.x, p.y, p.z);
      }
    }
    surface.finish();
    const normal = surface.g.attributes.normal;
    // Close the lighting seam around the tube and at each gathered pole.
    for (let i = 0; i <= surface.rows; i++) {
      const start = i * (segments + 1),
        end = start + segments;
      p.fromBufferAttribute(normal, start).add(endNormal.fromBufferAttribute(normal, end)).normalize();
      normal.setXYZ(start, p.x, p.y, p.z);
      normal.setXYZ(end, p.x, p.y, p.z);
    }
    if (!core)
      for (const i of [0, outer]) {
        const tip = new T.Vector3();
        for (let j = 0; j < segments; j++)
          tip.add(p.fromBufferAttribute(normal, (i ? outer - 1 : 1) * (segments + 1) + j));
        tip.normalize();
        for (let j = 0; j <= segments; j++) normal.setXYZ(i * (segments + 1) + j, tip.x, tip.y, tip.z);
      }
  }
  return { geometry: surface.g, move };
}
