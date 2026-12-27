import * as T from "three";
import { smooth, pi } from "./tissue";
import type { gastricState } from "./gastric";

// A section through turbid liquid would normally hide the outlet.
// Grade the loss of contrast with the path through the meal and keep
// the far opening legible. The colour and clarity are illustrative.
const suspensionLight = `
if(mealHaze.x>0.) {
  float path=length(vViewPosition);
  vec3 eye=(mealFrame*vec4(cameraPosition,1.)).xyz;
  vec3 ray=mat3(mealFrame)*inverseTransformDirection(-vViewPosition,viewMatrix);
  float wave=mealHaze.y;
  // Sample in passage coordinates. A wider return flow carries
  // suspended matter back as the outlet closes.
  vec3 samplePoint=eye+ray*min(12.,.52*path);
  float turn=wave+.128*samplePoint.z;
  vec3 p=samplePoint+vec3(2.*sin(turn+samplePoint.y*.24),
    1.9*cos(turn+.47*samplePoint.x),5.*sin(wave+.31*samplePoint.x));
  vec3 bed=p*vec3(.24,.29,.095);
  float soft=tissueField(bed);
  float silt=tissueField(bed*2.3+.63*soft);
  float current=smoothstep(.3,.78,.52*soft+.48*silt);
  float depth=mealHaze.x*max(0.,path-2.6);
  float murk=(.016+.006*mealHaze.z+.012*current)*depth;
  float overhead=smoothstep(-.72,.89,ray.y);
  vec3 veil=mix(vec3(.054,.018,.008),vec3(.37,.155,.038),.49*current+.49*overhead);
  vec3 through=exp(-murk*vec3(.92,1.11,1.47));
  outgoingLight=mix(veil,outgoingLight,through*.89+.11);

  // A wash of finer material is released between the two moving torn
  // faces. Limit its extent to the light path in front of this fragment.
  if(tornFrom.w>0.){
    vec3 axis=tornTo.xyz-tornFrom.xyz;
    vec3 edge=tornFrom.xyz-eye;
    float along=dot(ray,axis);
    float u=clamp((dot(edge,ray)*along-dot(axis,edge))/max(.01,dot(axis,axis)-along*along),0.,1.);
    vec3 stem=tornFrom.xyz+axis*u;
    float d=dot(stem-eye,ray);
    float radius=tornTo.w*(.32+.57*sin(u*3.14159));
    vec3 nearPoint=eye+ray*clamp(d,0.,path);
    vec3 stream=nearPoint-stem;
    vec3 wisp=(nearPoint-tornFrom.xyz)/max(.2,tornTo.w)-vec3(.19,-.38,.95)*wave;
    wisp=vec3(.64*wisp.x,2.47*wisp.y+.26*sin(wisp.x*5.+wisp.z),wisp.z*1.24);
    float plume=tissueField(2.62*wisp+.69*tissueField(1.43*wisp));
    float floc=tissueField(8.2*wisp+plume);
    float scatter=tornFrom.w*smoothstep(.03,radius,d)*smoothstep(-radius,.5*radius,path-d)
      * (1.-smoothstep(.21,1.73,length(stream)/radius+.69*(.46-plume)));
    vec3 dust=mix(vec3(.59,.24,.07),vec3(1.14,.79,.39),.4*plume+.6*floc);
    outgoingLight=mix(outgoingLight,dust,.32*scatter*smoothstep(.41,.83,plume+.21*floc));
  }
}
#include <opaque_fragment>
`;

export function mealSuspension(group: T.Group) {
  const frame = new T.Matrix4(),
    haze = new T.Vector3(),
    from = new T.Vector4(0, 0, 0, 0),
    to = new T.Vector4();
  // Every exposed surface sees the same medium. Several small pieces
  // share one material, so install the shader only once on each.
  const seen = new Set<T.MeshStandardMaterial>();
  for (const obj of group.children) {
    if (!(obj instanceof T.Mesh)) continue;
    const m = obj.material;
    if (!(m instanceof T.MeshStandardMaterial) || seen.has(m)) continue;
    seen.add(m);
    const compile = m.onBeforeCompile,
      key = m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + "-under-meal";
    m.onBeforeCompile = function (shader, r) {
      compile.call(this, shader, r);
      const u = shader.uniforms;
      u.mealHaze = { value: haze };
      u.mealFrame = { value: frame };
      u.tornFrom = { value: from };
      u.tornTo = { value: to };
      shader.fragmentShader =
        "uniform vec3 mealHaze; uniform mat4 mealFrame; uniform vec4 tornFrom,tornTo;\n" +
        shader.fragmentShader.replace("#include <opaque_fragment>", suspensionLight);
    };
  }
  return {
    update(load: ReturnType<typeof gastricState>, f: number, immersion: number) {
      frame.copy(group.matrix).invert();
      const visible = load.amountVisible && !load.water;
      haze.set(visible ? smooth(0.03, 0.4, load.fill) * immersion : 0, f * 2 * pi, load.broken);
      from.w = 0;
    },
    tear(a: T.Vector3, b: T.Vector3, size: number, f: number, fraction: number) {
      const loosen = smooth(0.094, 0.207, f) * (1 - smooth(0.29, 0.51, f));
      from.set(a.x, a.y, a.z, loosen * fraction * haze.x);
      to.set(b.x, b.y, b.z, Math.max(0.46, 0.11 + size * (0.33 + 0.26 * loosen)));
    },
  };
}
