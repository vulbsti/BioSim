import * as T from "three";
import { pi, cos, sin, smooth, tissue } from "./tissue";
import { tintShader } from "./filtrate";

// Both surfaces and the exposed thickness sample one sheet of cells.
// Cell indices wrap exactly once around the tube. Flat cells extend
// around the bend. Only the upper part of the rising limb is thick.
export function loopCell(t: number, theta: number, thin: number) {
  const warp = 0.16 * sin(3 * theta + 0.71 * t) + 0.071 * sin(5 * theta - t * 0.87);
  const rise = smooth(14.92, 16.5, t);
  const x = 1.95 * (t - 10) + 1.79 * Math.max(t - 15, 0) * rise + warp;
  const turn = theta / (2 * pi);
  const y = (turn + 0.017 * sin(3.3 * t) + 0.012 * cos(3 * theta - 1.27 * t)) * (thin > 0.5 ? 6 : 11);
  const dome = sin(pi * x) ** 2 * sin(pi * y) ** 2;
  // Blend out relief at the change in cell height, with no open seam.
  const pad = dome * (1 - 4 * thin * (1 - thin));
  return { x, y, pad };
}

export function loopWall(clock: { value: number }, rising: boolean) {
  const paint = tissue(rising ? 0xc97461 : 0xe59274, "mucosa", 0.364, 1.01, 0.103);
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "renal-loop-wall";
  paint.onBeforeCompile = function (shader, r) {
    base.call(this, shader, r);
    tintShader(shader, clock);
    shader.vertexShader =
      "attribute vec2 layer; varying vec2 tubule;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n tubule=layer;");
    shader.fragmentShader =
      "varying vec2 tubule;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      float radial=tubule.x, thin=tubule.y;
      vec2 coord=surfaceUV+vec2(medium-.5,pores-.5)*.13;
      vec2 cell=fract(coord)-.5;
      float border=smoothstep(.395,.52,max(abs(cell.x),abs(cell.y)));
      float cutFace=smoothstep(.012,.106,radial)*(1.-smoothstep(.92,.99,radial));
      float body=length(vec2(cell.x*1.1,mix(cell.y*.91,(radial-.48)*.87,cutFace)));
      float nucleus=1.-smoothstep(.147+.046*thin,.251+.034*thin,body+.035*(pores-.5));
      float stripes=sin(86.*coord.x+1.46*medium+radial*2.4);
      float saltSide=(1.-thin)*smoothstep(.38,.9,radial);
      diffuseColor.rgb*=1.19-.25*border-.125*length(cell)+.16*stripes*saltSide;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.033,.061),nucleus*(.49+.32*cutFace+.13*thin));
      diffuseColor.rgb+=vec3(.104,.036,.018)*smoothstep(.88,.99,radial);
      bumpHeight+=.39*nucleus-.37*border+.18*stripes*saltSide;
      // Begin at the lumen, then at the outside edge, as the wash
      // reaches the two transport regions on this same wall.
      float t=arrival*29./.78;
      float water=smoothstep(10.12,10.55,t)*(1.-smoothstep(11.4,11.77,t));
      float salt=smoothstep(16.28,16.58,t)*(1.-smoothstep(17.52,17.86,t));
      float dt=filtratePhase-arrival-.012*radial+.009*(medium-.5);
      float crossing=smoothstep(-.011,.008,dt)*(1.-smoothstep(.021,.064,dt));
      vec3 tint=vec3(.08,.77,.96)*water+vec3(1.,.47,.015)*salt;
      totalEmissiveRadiance+=tint*crossing*(.51+.27*medium-.34*nucleus);
      #include <roughnessmap_fragment>
      `,
      );
  };
  return paint;
}

// Look through the bluish tracer at the cells underneath it. The liquid
// has no extra depth layer at the edge of each named segment.
export function permeableTint(paint: T.MeshStandardMaterial) {
  paint.transparent = true;
  paint.depthWrite = true;
  paint.side = T.FrontSide;
  const base = paint.onBeforeCompile,
    key = paint.customProgramCacheKey();
  paint.customProgramCacheKey = () => key + "-open-loop";
  paint.onBeforeCompile = function (shader, r) {
    base.call(this, shader, r);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float rim=1.-abs(dot(normal,normalize(vViewPosition)));
      float ribbon=pow(.5+.5*cos(12.*turn+3.1*sin(turn*3.+a*5.3)+5.2*medium+.5*a),5.);
      float exposed=smoothstep(.269,.293,arrival)*(1.-smoothstep(.462,.485,arrival));
      outgoingLight=mix(outgoingLight,outgoingLight*.83+vec3(.02,.41,.67)*(.28+.17*ribbon+.27*front+.16*rim),exposed);
      diffuseColor.a*=mix(1.,min(.96,.535+.16*liquid+.155*front+.2*rim+.115*ribbon),exposed);
      #include <opaque_fragment>
      `,
    );
  };
}
