import * as T from "three";
import { lighting } from "../surfaces/light";
import { diorama, smooth } from "./tissue";
import { inletMouth } from "./bladderInlets";
import { bladderJoin, inletPhase, timeForWave, type UreterSide } from "./urinaryTransit";
import type { Frame } from "./model";
import { waterState } from "./water";

// The upper ends and bends differ. The side-specific displacement is
// the same one used to anchor the final rings of the BodyParts3D tubes.
export function inletPosition(path: T.CatmullRomCurve3, side: UreterSide, fill: number) {
  return path.getPointAt(1).add(bladderJoin(side, fill));
}

// The atlas supplies a closed bladder surface. Use its near rim and
// inner contour as a cutaway during the last part of the ride. The
// folds, the margins of the opening and the jet are illustrations.
export function urinaryArrival(bladder: T.BufferGeometry, tubes: T.BufferGeometry) {
  const scene = diorama();
  const tips = { left: inletMouth(scene, 1), right: inletMouth(scene, -1) };
  const wet = new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      fill: { value: 1 },
      reveal: { value: 0 },
      outlet: { value: new T.Vector3() },
      pulse: { value: 0 },
    },
    vertexShader: `
      uniform float fill;
      uniform vec3 outlet;
      varying vec3 pos,eye,facing;
      void main(){
        vec3 p=position;
        float dome=smoothstep(868.,901.,p.y);
        p.xz=vec2(0.,-7.)+(p.xz-vec2(0.,-7.))*(1.+(fill-1.)*dome*.63);
        p.y+=(p.y-868.)*(fill-1.)*1.45;
        // Fold a small patch around the mouth of this tube. Anchor
        // the illustrated collar at the deformed centreline endpoint.
        vec3 d=p-outlet;
        float r=length(d.xy);
        float join=(1.-smoothstep(3.,16.,r))*(1.-smoothstep(-2.,0.,d.z));
        vec2 slope=vec2(sign(outlet.x)*.61,-.315);
        float height=outlet.z-1.1+dot(slope,d.xy);
        float t=clamp((r-3.)/13.,0.,1.);
        vec2 grad=-6.*t*(1.-t)/13.*d.xy/max(.01,r);
        vec3 rear=normalize(mix(-normal,vec3(-slope,1.),join)-vec3(grad*(height-p.z)*step(.0001,join),0.));
        p.z=mix(p.z,height,join);
        vec4 q=modelViewMatrix*vec4(p,1.);
        eye=-q.xyz;facing=normalMatrix*rear;pos=p;
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader: `
      ${lighting}
      varying vec3 pos,eye,facing;
      uniform vec3 outlet;
      uniform float fill,reveal,pulse;
      float ridge(vec3 p){
        float s=field(.143*p);
        vec3 d=p-outlet;
        float ring=length(d.xy);
        float wave=.5+.5*cos(1.05*ring+.15*d.z+2.5*s);
        float furrow=abs(field(p*vec3(.078,.155,.083)+.28*s)-.51);
        float wrinkle=1.-smoothstep(.018,.11,furrow);
        return mix(.7+.3*wave,.24*wave+.76*(1.-wrinkle),smoothstep(2.3,12.,ring));
      }
      void main(){
        vec3 d=pos-outlet,v=normalize(eye);
        float r=ridge(pos);
        vec3 diff=vec3(ridge(pos+vec3(.45,0.,0.)),ridge(pos+vec3(0.,.45,0.)),ridge(pos+vec3(0.,0.,.45)))-r;
        float around=exp(-dot(d.xy,d.xy)*.0036);
        vec3 n=normalize(normalize(facing)-mat3(viewMatrix)*diff*mix(2.31,.62,smoothstep(.75,1.62,fill)));
        vec3 light=normalize(vec3(-.47,.61,.72)+.77*v);
        float gloss=pow(max(0.,dot(n,normalize(light+v))),26.);
        vec3 flesh=mix(vec3(.32,.058,.052),vec3(.9,.466,.29),.63*r+.37*field(.52*pos));
        float edge=pow(1.-clamp(dot(normalize(facing),v),0.,1.),2.);
        vec3 color=flesh*(.52+.41*max(0.,dot(n,light)))+.23*gloss;
        color+=vec3(.121,.081,.014)*around*pulse;
        gl_FragColor=vec4(color,reveal*(.68+.18*around+.14*edge));
      }`,
  });
  const wall = new T.Mesh(bladder, wet);
  wall.frustumCulled = false;
  wall.renderOrder = 0;
  scene.group.add(wall);
  const ends = {
    left: tubes.userData.tubes.left as T.CatmullRomCurve3,
    right: tubes.userData.tubes.right as T.CatmullRomCurve3,
  };
  let current: UreterSide = "left";
  function update(side: UreterSide, progress: number, f: Frame) {
    current = side;
    const reveal = smooth(0.7, 0.91, progress);
    scene.group.visible = reveal > 0;
    if (!scene.group.visible) return;
    const tip = tips[side];
    const fill = 0.7 + Math.min(1.1, Math.cbrt(f.bladder / 600));
    const at = inletPosition(ends[side], side, fill);
    const phase = inletPhase(timeForWave(progress, side));
    const state = waterState(f);
    for (const s of ["left", "right"] as const) {
      const end = tips[s];
      end.jet.visible = false;
      end.lip.visible = end.cap.visible = end.mouth.visible = s === side;
    }
    tip.join(at.x, at.y, at.z);
    tip.update(phase, state.outflow, state.stored, 1);
    wet.uniforms.reveal.value = reveal;
    wet.uniforms.fill.value = fill;
    wet.uniforms.outlet.value.copy(at);
    wet.uniforms.pulse.value = tip.jet.visible ? tip.jet.scale.y : 0;
    return tip;
  }
  function pick(ray: T.Raycaster) {
    if (!scene.group.visible) return false;
    const t = tips[current];
    return (
      ray.intersectObjects(
        [t.jet, t.mouth, t.lip, t.cap].filter((m) => m.visible),
        false,
      ).length > 0
    );
  }
  return {
    group: scene.group,
    update,
    pick,
    dispose() {
      wet.dispose();
      scene.dispose();
    },
  };
}
