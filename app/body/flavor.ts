import * as T from "three";
import { type BodyMeshes } from "./anatomy";
import { type Section } from "./cells";
import { diorama, v3, smooth, type InteriorScene } from "./tissue";
import { flavorAt, type FlavorState } from "./flavorReplay";
import { nasalPassage, panelZ } from "./nasalPassage";
import { tasting, softPalate, facialMargins } from "./palate";

// Stations inspected in sections of the Carleton air space (mm).
// These depict two possible routes in exhalation, without a fluid solver.
const upper = [
  [-5.3, -21, -53.9],
  [-5.8, -18, -45],
  [-5, -15, -37],
  [-4, -7, -32],
  [-3.9, -3, -27],
  [-2.5, 3, -22],
  [-2.18, 6, -16],
  [-2.67, 7, -10],
  [-2.86, 6, -4],
  [-2.46, 6, 2],
  [-2.84, 4, 7],
  [-3.1, 1, 12],
  [-3.58, -4, 18],
  [-4.4, -7, 23],
  [-3.9, -9, 27],
  [-2.9, -16, 32],
  [-3.62, -21, 37],
  [-5.65, -24, 41],
  [-6.5, -27, 46],
  [-7.7, -30.8, 47],
];
const main = [
  [-5.3, -21, -53.9],
  [-5, -20, -45],
  [-4.5, -19, -37],
  [-3.2, -18, -31],
  [-3.8, -16, -26],
  [-4, -14, -21],
  [-4.1, -14, -18],
  [-4.4, -13, -12],
  [-4.3, -13, -6],
  [-3.9, -13, 0],
  [-3.8, -15, 6],
  [-4.6, -15, 12],
  [-4.5, -16, 18],
  [-4.2, -17, 24],
  [-3.7, -20, 29],
  [-3.7, -21, 35],
  [-5.7, -24, 41],
  [-6.5, -27, 46],
  [-7.7, -30.8, 47],
];
// The same two paths serve inspired air and retronasal aroma.
export function nasalStations(high: boolean) {
  return (high ? upper : main).map(([x, y, z]) => v3(x, y, z)).reverse();
}
const release = [
  [-0.8, -37, -10],
  [-1, -36, -17],
  [-2, -38.5, -23],
  [-2.5, -44.2, -32],
  [-3.6, -44, -43],
  [-4.4, -40.1, -52.6],
  [-5.2, -32, -57],
  [-5.6, -26.5, -57.6],
];
export function aromaRoute(high: boolean) {
  const points = [...release, ...(high ? upper : main)];
  return new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
}

// Transparent shells give the invisible vapor a moving, wispy boundary.
// The narrowing near the roof follows the sampled width of the recess.
function vapor(s: Section, root: T.Group, high: boolean) {
  const path = aromaRoute(high);
  const geo = new T.TubeGeometry(path, 168, 1, 16, false);
  const p = geo.getAttribute("position"),
    a = geo.getAttribute("uv");
  for (let i = 0; i < p.count; i++) {
    const u = a.getX(i),
      center = path.getPointAt(u);
    const v = v3().fromBufferAttribute(p, i).sub(center);
    const throat = 1 - smooth(0.26, 0.49, u);
    const r = high ? 0.48 + throat * 1.46 : 1.31 + throat * 0.85;
    const flare = 1 + 0.52 * smooth(0.81, 0.94, u);
    p.setXYZ(
      i,
      center.x + r * v.x,
      center.y + r * v.y * (high ? 3.5 : 2.16) * flare,
      center.z + r * v.z * 1.17,
    );
  }
  geo.computeVertexNormals();
  const state = { value: new T.Vector4() };
  const mat = new T.ShaderMaterial({
    uniforms: { state, dim: { value: 1 } },
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec2 place;
    varying float shade;
    uniform vec4 state;
    void main(){
      place=uv;
      vec3 q=position;
      float pulse=uv.x*45.-state.x*31.;
      q.y+=.35*sin(pulse+uv.y*6.28)+.2*cos(pulse*1.7);
      vec3 n=normalMatrix*normal;
      vec4 eye=modelViewMatrix*vec4(q,1.);
      shade=abs(dot(normalize(n),normalize(eye.xyz)));
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader: `
    varying vec2 place;
    varying float shade;
    uniform vec4 state;
    uniform float dim;
    void main(){
      float t=state.x, u=place.x, spin=place.y*6.283;
      float curl=sin(18.*u-t*16.+sin(spin+u*21.))*1.14;
      float fog=sin(2.*spin+u*35.-t*31.+1.3*curl);
      fog=.35+.65*smoothstep(-.8,.77,fog+.47*cos(5.*spin+u*57.-t*49.));
      float wave=smoothstep(-.08,.02,state.w-u);
      float dose=mix(state.y*.67,state.z,smoothstep(.08,.28,u));
      float alpha=wave*dose*fog*pow(shade,.52)*dim;
      vec3 light=mix(vec3(1.,.19,.012),vec3(1.,.79,.32),fog*fog);
      gl_FragColor=vec4(light,alpha*${high ? ".74" : ".44"});
    }`,
  });
  const vapor = s.add("", new T.Mesh(geo, mat), root);
  vapor.renderOrder = 6;
  return (f: FlavorState, target: string) => {
    state.value.set(f.t, f.release, f.airflow, smooth(0.08, 0.8, f.t));
    mat.uniforms.dim.value =
      target && target !== "throat" && target !== "smell" && target !== "passage" ? 0.17 : 1;
    vapor.visible = f.release > 0 || f.airflow > 0;
  };
}
export function flavorScene(meshes?: BodyMeshes): InteriorScene {
  const s = diorama(),
    root = new T.Group();
  s.group.add(root);
  root.position.y = 26;
  const nose = nasalPassage(s, root),
    mouth = tasting(s, meshes!, root);
  softPalate(s, root);
  facialMargins(s, root);
  const top = vapor(s, root, true),
    bottom = vapor(s, root, false);
  let edge = 0;
  const point = v3();
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      for (const hit of ray.intersectObject(root, true)) {
        if (!hit.object.name || !hit.object.visible) continue;
        if (hit.object.userData.septum && hit.object.worldToLocal(point.copy(hit.point)).z > edge) continue;
        return hit.object.name;
      }
    },
    update(_f, _dt, _air, target, open, t = 0.71, _b, study) {
      const f = flavorAt(t, study?.blocked);
      s.focus(target);
      edge = panelZ(open);
      nose(f, open);
      mouth(f);
      top(f, target);
      bottom(f, target);
    },
  };
}
