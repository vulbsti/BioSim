import { progress } from "./valveTiming";
import * as T from "three";
import { atPhase, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { refine } from "./refine";

// Rounded atlas coordinates in the same local millimetres used by anatomy.ts.
// Each side shares a pivot in the atrioventricular junction, between its two
// cavity centres. The long axes point from atrium toward the apex.
const left = new T.Vector3(29, -24, 32).normalize(),
  right = new T.Vector3(32, -16, 31).normalize();
const mitral = new T.Vector3(8, -27, -18),
  tricuspid = new T.Vector3(-20, -29, 10);
const z = new T.Vector3(0, 0, 1);
export const valveFor = (id: Chamber): [Valve, Valve] =>
  id[0] === "l" ? ["mitral", "aortic"] : ["tricuspid", "pulmonary"];
export function lengths(id: Chamber, fill: number) {
  const long = fill ** (id[1] === "v" ? 0.21 : 0.38);
  return { long, radial: Math.sqrt(fill / long) };
}
export function cast(source: T.BufferGeometry, id: Chamber, grain: T.Texture, reveal: { value: number }) {
  const g = refine(source),
    isLeft = id[0] === "l",
    axis = isLeft ? left : right,
    anchor = isLeft ? mitral : tricuspid;
  const orientation = new T.Quaternion().setFromUnitVectors(z, axis);
  g.translate(-anchor.x, -anchor.y, -anchor.z);
  g.applyQuaternion(orientation.clone().invert());
  const material = new T.ShaderMaterial({
    uniforms: {
      grain: { value: grain },
      reveal,
      sideTint: { value: +isLeft },
      selected: { value: 0 },
      turn: { value: 0 },
    },
    vertexShader: `
 uniform float turn;
 varying vec3 pos,norm,eye;
 void main(){
 pos=position;
 float theta=turn*position.z;
 mat2 rot=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
 vec3 p=position,n=normal;
 p.xy=rot*p.xy;
 n.z+=turn*(position.y*normal.x-position.x*normal.y);
 n.xy=rot*n.xy;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 norm=normalMatrix*n;eye=-mv.xyz;
 gl_Position=projectionMatrix*mv;
 }`,
    fragmentShader: `
 uniform sampler2D grain;
 uniform float selected,sideTint,reveal;
 varying vec3 pos,norm,eye;
 float noise(vec2 uv){return texture2D(grain,uv/256.).r;}
 void main(){
 if(gl_FragCoord.x<reveal)discard;
 vec3 v=normalize(eye),n=normalize(norm);
 vec2 uv=vec2(pos.x+.53*pos.y,pos.z-.31*pos.y);
 float coarse=noise(uv*.24)*.65+noise(pos.yz*.43)*.35;
 float stria=noise(vec2(uv.x*1.46+coarse*3.+sin(uv.y*.2),uv.y*.38));
 float rough=stria*.4+coarse*.6;
 vec3 key=normalize(vec3(-.6,.64,.5));
 float d=max(0.,(dot(n,key)+.28)/1.28);
 float edge=pow(1.-max(0.,dot(n,v)),2.);
 float gloss=pow(max(0.,dot(normalize(n+vec3(rough-.5,stria-.5,0.)*.105),normalize(key+v))),55.);
 vec3 base=mix(vec3(.068,.29,.56),vec3(.65,.12,.105),sideTint);
 vec3 rim=mix(vec3(.32,.68,.91),vec3(.92,.42,.28),sideTint);
 vec3 c=base*(.34+.63*d+.46*rough)+rim*(.03+.38*edge+.085*d*d);
 c*=.76+.24*selected;
 c+=rim*selected*(.065+.31*edge)+vec3(.9,.94,1.)*gloss*.32;
 gl_FragColor=vec4(c,1.);
 }`,
  });
  const mesh = new T.Mesh(g, material);
  mesh.position.copy(anchor);
  mesh.quaternion.copy(orientation);
  return mesh;
}
export function moveCast(
  mesh: ReturnType<typeof cast>,
  id: Chamber,
  cycle: HeartCycle,
  phase: number,
  selected: boolean,
) {
  const fill = atPhase(cycle.volume[id], phase) / cycle.summary.endDiastolic[id];
  const { long, radial } = lengths(id, fill);
  mesh.scale.set(radial, radial, long);
  mesh.material.uniforms.turn.value = (id[1] === "v" ? 0.004 : -0.001) * (1 - fill);
  mesh.material.uniforms.selected.value = +selected;
}
// Direction markers are illustrative. They move only while the corresponding
// valve passes flow. Derive position from phase so scrubbing rewinds exactly.
export function markers() {
  const group = new T.Group(),
    shape = new T.ConeGeometry(1.25, 3.7, 16),
    up = new T.Vector3(0, 1, 0);
  const paths = [
    ["mitral", [-5, -15, -33], [10, -32, -17], [29, -44, 2]],
    ["tricuspid", [-36, -18, -7], [-22, -31, 12], [0, -38, 29]],
    ["aortic", [23, -39, -2], [3, -15, -4], [-4, 15, -4]],
    ["pulmonary", [-5, -37, 28], [8, -12, 21], [4, 18, 17]],
  ] as const;
  const tracks = paths.map(([valve, a, b, c], i) => {
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(...a), new T.Vector3(...b), new T.Vector3(...c));
    const material = new T.MeshBasicMaterial({
      color: i % 2 ? 0xc2edff : 0xffebbb,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const arrows = Array.from({ length: 4 }, () => {
      const m = new T.Mesh(shape, material);
      group.add(m);
      m.renderOrder = 8;
      return m;
    });
    return { curve, arrows, valve, material };
  });
  return {
    group,
    update(cycle: HeartCycle, phase: number) {
      for (const { curve, arrows, valve, material } of tracks) {
        const t = progress(cycle, valve, phase);
        if (t === null) {
          arrows.forEach((m) => (m.visible = false));
          continue;
        }
        material.opacity = Math.min(1, t * 7, (1 - t) * 7) * 0.92;
        arrows.forEach((m, i) => {
          m.visible = true;
          const f = (t + i / 4) % 1;
          m.position.copy(curve.getPoint(f));
          m.quaternion.setFromUnitVectors(up, curve.getTangent(f));
          m.scale.setScalar(Math.min(1, 5 * f, 5 * (1 - f)));
        });
      }
    },
    dispose() {
      shape.dispose();
      tracks.forEach((t) => t.material.dispose());
    },
  };
}
