import * as T from "three";
import { pi, sin, cos, smooth, tissue } from "./tissue";
import { current } from "./ducts";
import { tintShader, tintLumen, filtrateSeconds } from "./filtrate";

type Scalar = { value: number };

// Keep the unit of the cell the same on both sides of an evolving cut.
// The lining becomes taller toward the tip. The proportions of this
// unfolded duct are deliberately enlarged to read beside the whole tube.
export function ductCell(t: number, theta: number) {
  const x = t * 3.704 + 0.14 * sin(2 * theta + t * 1.77) + 0.071 * cos(5 * theta - 3.2 * t);
  const y = (12 * theta) / (2 * pi) + 0.13 * cos(4.2 * t + theta) + 0.11 * sin(t * 8.4 - 3 * theta);
  const cap = sin(pi * x) ** 2 * sin(pi * y) ** 2;
  return { x, y, cap };
}

export function ductSize(t: number) {
  return (8.2 + 0.73 * t) * (1 + 0.023 * sin(4.36 * t) - 0.016 * cos(t * 9));
}
export const ductLumen = (t: number) => 0.65 - 0.086 * smooth(2.35, 4.97, t);

export function collectingWall(clock: Scalar, signal: Scalar, site: { value: T.Vector2 }) {
  const m = tissue(0xe49075, "mucosa", 0.345, 0.88, 0.078);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "nephron-duct-cells";
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    tintShader(s, clock);
    s.uniforms.permeability = signal;
    s.uniforms.held = site;
    s.vertexShader =
      "attribute float wallDepth; varying float radial;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n radial=wallDepth;");
    s.fragmentShader =
      "uniform float permeability;uniform vec2 held;varying float radial;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      vec2 p=surfaceUV+.067*vec2(medium-.5,pores-.5);
      vec2 c=fract(p)-.5;
      // A selected opening and its cell stay visible together while
      // the surrounding tubule becomes translucent.
      float one=(1.-smoothstep(.45,.52,abs(surfaceUV.x-held.x)))*
                (1.-smoothstep(.64,1.25,abs(surfaceUV.y-held.y)));
      diffuseColor.a=mix(diffuseColor.a,1.,one);
      float cut=smoothstep(.0,.064,radial)*(1.-smoothstep(.93,1.,radial));
      float fence=max(abs(c.x),abs(c.y));
      float rim=mix(fence,abs(c.x),cut);
      float gap=smoothstep(.395,.5,rim);
      float basal=radial-.68-.048*sin(floor(p.x)*1.46);
      float nucleus=mix(length(c*vec2(.9,1.15)),length(vec2(c.x,basal*1.16)),cut);
      float dna=1.-smoothstep(.11,.202,nucleus+.045*(speck-.5));
      float grain=.5+.5*cos(60.*c.x+2.*medium+radial*4.);
      float membrane=1.-smoothstep(.02,.15,radial);
      float highlight=1.-smoothstep(.015,.039,abs(rim-.404));
      diffuseColor.rgb*=1.08-.40*gap+.14*highlight+.085*grain;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.021,.071)*(.88+.51*pores),.84*dna);
      diffuseColor.rgb+=vec3(.23,.09,.02)*membrane;
      bumpHeight+=.15*dna-.39*gap+.08*grain+.21*membrane;
      // The tracing wash reaches the inner border before the basal side.
      float elapsed=filtratePhase-arrival-.026*radial+.003*sin(12.*p.x)+.003*(medium-.5);
      float ray=smoothstep(-.003,.009,elapsed)*(1.-smoothstep(.008,.035,elapsed));
      float band=smoothstep(.817,.841,arrival)*(1.-smoothstep(.948,.972,arrival));
      float wet=ray*band*permeability*(.56+.44*grain);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.59,.72),.76*wet);
      totalEmissiveRadiance+=vec3(.09,.62,.74)*wet;`,
      );
  };
  return m;
}

// Crossed filaments and a narrow reflection reveal that the marked
// fluid is moving inside a curved lumen. The bright band still comes
// from the same replay sample as the coils on the other side of the join.
export function collectingFlow(clock: Scalar) {
  const stream = current(0xab581e, 0xffce62, 4, 0.23);
  tintLumen(stream.paint, clock, true);
  ductCurrent(stream.paint);
  return {
    ...stream,
    advance(dt: number, phase: number | undefined, outflow: number) {
      (phase === undefined ? stream.update : stream.seek)(
        phase === undefined ? dt : phase * filtrateSeconds,
        0.14 + 0.83 * outflow,
        2.3 * outflow,
      );
    },
  };
}
function ductCurrent(m: T.MeshStandardMaterial) {
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "nephron-collecting-flow";
  m.transparent = true;
  m.opacity = 0.91;
  m.side = T.FrontSide;
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float along=surfaceUV.x;
    float winding=turn+.057*sin(35.*along+turn*3.-flowTime*2.)+.12*cos(21.*along-2.*turn-flowTime);
    float wake=along*41.-flowTime*4.8;
    float glint=pow(.5+.5*cos(winding*14.+1.2*sin(wake*1.6+turn*4.)+1.8*medium),4.);
    float sparkle=pow(.5+.5*cos(wake+1.95*pores+.8*sin(winding*5.)),4.);
    float skim=pow(1.-min(1.,abs(dot(normal,normalize(vViewPosition)))),2.2);
    // Width of a gold tracing wash on the wet lumen. It stands for
    // urine production across the kidneys. Keep the physical duct,
    // transparent margins and timing of the tracer independent of it.
    float leaving=clamp((flowAmount-.14)/.83,0.,1.);
    float facing=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
    float across=sqrt(1.-facing*facing);
    float width=.052+.92*leaving+.032*sin(wake+turn*2.)+.054*(medium-.5);
    float core=(1.-smoothstep(width-.11,width+.09,across))*smoothstep(.0,.17,leaving);
    float lightWash=core*(.65+.52*glint+.31*medium+.19*sparkle);
    vec3 golden=mix(vec3(.065,.031,.024),vec3(1.12,.59,.068),min(1.,lightWash));
    vec3 under=golden*(.69+medium*.36+pores*.17+sparkle*.29);
    float lines=(.043+.58*core)*glint*(.33+.67*sparkle);
    float travel=front*(.17+.36*medium+.42*glint+.39*lightEdge)*(.12+.88*core);
    outgoingLight=.058*outgoingLight+under+vec3(1.,.84,.55)*(travel+lines)+vec3(.72,.83,.74)*.48*skim;
    // The last coil enters laterally. Blend its blue tint into the
    // shared gold stream over the first part of the collecting duct.
    float feed=along-.241+.033*sin(turn+1.8*medium)+.018*sin(3.*turn+.7*flowTime);
    float contact=(1.-smoothstep(.025,.15,abs(feed)))*smoothstep(-.14,.83,-sin(turn)+feed);
    float plume=smoothstep(.724,.762,filtratePhase)*(1.-smoothstep(.797,.863,filtratePhase));
    outgoingLight=mix(outgoingLight,vec3(.06,.43,.57)+vec3(.27,.55,.61)*(glint+.74*plume+sparkle*.24),contact*.93);
    diffuseColor.a*=clamp(.54+.38*core+.17*travel+.17*glint+.35*skim+.21*contact,0.,1.);
    #include <opaque_fragment>`,
    );
  };
}
