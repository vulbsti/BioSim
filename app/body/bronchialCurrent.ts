import * as T from "three";
import { v3, smooth } from "./tissue";
import type { Section } from "./cells";
import type { Breath } from "./breathing";

type Station = { eye: T.Vector3; back: T.Vector3; clearance: number };
const runs = 12,
  steps = 168,
  tail = 18;

// A narrow sample through the selected bronchus. The route and the
// camera share a centre line. At the last bend continue along the same
// open ray the visitor can look down, even at the end of the slider.
function fillPath(g: T.BufferGeometry, at: (u: number) => Station) {
  const p = g.getAttribute("position"),
    uv = g.getAttribute("passage");
  const end = at(1),
    reach = Math.min(10, 3.7 * end.clearance);
  const points = Array.from({ length: steps + 1 }, (_, j) => {
    const u = j / (steps - tail);
    if (u <= 1) return at(u);
    const d = (j - steps + tail) / tail;
    return {
      eye: end.eye.clone().addScaledVector(end.back, -reach * d),
      clearance: end.clearance * (1 - 0.56 * d),
    };
  });
  const tangent = v3(),
    last = v3(),
    side = v3(1, 0, 0),
    up = v3(),
    q = new T.Quaternion();
  const pos = v3();
  let travel = 0;
  for (let j = 0; j <= steps; j++) {
    const { eye, clearance: r } = points[j];
    tangent.subVectors(points[Math.min(j + 1, steps)].eye, points[Math.max(j - 1, 0)].eye).normalize();
    if (!j) side.projectOnPlane(tangent).normalize();
    else {
      side.applyQuaternion(q.setFromUnitVectors(last, tangent));
      const prev = points[j - 1];
      travel += (2 * eye.distanceTo(prev.eye)) / (r + prev.clearance);
    }
    up.crossVectors(tangent, side);
    last.copy(tangent);
    const fade = smooth(0, 5, j) * (1 - smooth(steps - 9, steps, j));
    for (let lane = 0; lane < runs; lane++) {
      const angle = lane * 2.4 + 0.12 * travel + 0.31 * Math.sin(0.59 * travel + lane);
      const gap = r * (0.32 + 0.17 * (lane % 3) + 0.09 * Math.sin(0.81 * travel + lane));
      for (let i = 0; i < 2; i++) {
        const width = (i ? 1 : -1) * r * 0.172;
        const k = (lane * (steps + 1) + j) * 2 + i;
        pos
          .copy(eye)
          .addScaledVector(side, gap * Math.cos(angle) - width * Math.sin(angle))
          .addScaledVector(up, gap * Math.sin(angle) + width * Math.cos(angle));
        p.setXYZ(k, pos.x, pos.y, pos.z);
        uv.setXYZ(k, travel + lane * 1.71, i ? 1 : -1, fade);
      }
    }
  }
  p.needsUpdate = uv.needsUpdate = true;
}

// Use the same visual language for air on the two sides of the
// change in scale. Callers supply the route and the local rhythm.
export function airStrokes(s: Section, root: T.Group, runs: number, steps: number, scale: number) {
  const g = new T.BufferGeometry(),
    indices: number[] = [];
  const count = runs * (steps + 1) * 2;
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("passage", new T.BufferAttribute(new Float32Array(count * 3), 3));
  for (let lane = 0; lane < runs; lane++)
    for (let i = 0; i < steps; i++) {
      const k = (lane * (steps + 1) + i) * 2;
      indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
  g.setIndex(indices);
  const air = new T.Vector3();
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { air: { value: air }, depthScale: { value: scale } },
    vertexShader: `
      attribute vec3 passage;
      uniform float depthScale;
      varying vec3 stroke;
      varying float depth;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        depth=-p.z/depthScale;
        stroke=passage;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform vec3 air;
      varying vec3 stroke;
      varying float depth;
      void main(){
        float pos=stroke.x-air.x;
        float wave=pos*1.75+.43*sin(pos*1.09);
        float curl=.19*sin(pos*3.21+1.47*sin(1.3*pos));
        float y=stroke.y+curl;
        float taper=(1.-smoothstep(.03,.91,abs(y)))*(1.-smoothstep(.72,1.,abs(stroke.y)));
        // Vary the strands together and thin the edges of a turn.
        float turns=cos(wave)+.41*sin(wave*2.)*mix(1.,-1.,air.y);
        float wake=smoothstep(-.8,1.3,turns);
        float strand=13.*y+2.6*sin(2.1*pos+2.*y);
        float fibre=.53+.29*sin(strand)+.18*cos(1.84*strand-4.7*pos)+.1*sin(57.*y+2.63*pos);
        float tip=pow(wake,6.);
        float a=(.045+.26*wake+.21*tip)*(.49+.62*fibre)*taper*air.z*stroke.z;
        a*=smoothstep(.9,3.2,depth)*(1.-smoothstep(9.,27.,depth))*(1.-smoothstep(.085,.5,fwidth(stroke.y)));
        vec3 tint=mix(vec3(.1,.78,.84),vec3(.99,.57,.15),air.y);
        gl_FragColor=vec4(mix(tint,vec3(1.,.98,.85),tip*.54),a);
      }`,
  });
  const mesh = s.add("", new T.Mesh(g, m), root);
  mesh.raycast = () => {};
  mesh.visible = false;
  mesh.renderOrder = 6;
  return { mesh, air, g };
}

// Soft streaks indicate the sign of the whole breath. The visible
// displacement is enlarged and does not assign a flow rate to the branch.
export function bronchialCurrent(s: Section, root: T.Group) {
  const { mesh, air, g } = airStrokes(s, root, runs, steps, 1);
  mesh.userData.current = "bronchial";
  let path = "";
  return {
    hide() {
      mesh.visible = false;
    },
    update(b: Breath, id: string, selected: boolean, at: (u: number) => Station) {
      mesh.visible = !!id && Math.abs(b.flow) > 0.001;
      if (!mesh.visible) return;
      if (path !== id) {
        fillPath(g, at);
        path = id;
      }
      air.set(b.air * 0.009, b.flow < 0 ? 1 : 0, smooth(0, 0.26, Math.abs(b.flow)) * (selected ? 0.54 : 1));
    },
  };
}
