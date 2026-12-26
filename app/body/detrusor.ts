import * as T from "three";
import { noise, pi, sin, cos, tissue } from "./tissue";

// A small illustrated vessel bed in circumferential and longitudinal
// coordinates. The colours and relief follow the same piece of wall as
// the bladder distends and when the near half opens.
function vascularBed() {
  const width = 1024,
    height = 512;
  const data = new Uint8Array(width * height * 4);
  function dab(x: number, y: number, r: number, channel: number) {
    const radius = Math.ceil(r + 1.31);
    for (let j = Math.floor(y) - radius; j <= Math.ceil(y) + radius; j++) {
      if (j < 0 || j >= height) continue;
      for (let i = Math.floor(x) - radius; i <= Math.ceil(x) + radius; i++) {
        const level = Math.max(0, Math.min(1, (r + 0.95 - Math.hypot(i - x, j - y)) * 0.69));
        if (!level) continue;
        const k = 4 * (j * width + (((i % width) + width) % width)) + channel;
        data[k] = Math.max(data[k], Math.round(level * 255));
      }
    }
  }
  let seed = 0;
  const rnd = () => noise(++seed);
  function branch(x: number, y: number, a: number, reach: number, w: number, order: number, kind: number) {
    const step = Math.max(10, Math.floor(reach * 1.32)),
      phi = rnd() * 11,
      freq = 7 + rnd() * 12;
    let sign = rnd() < 0.5 ? -1 : 1;
    const off = step * (0.16 + 0.1 * rnd());
    const gap = step * (0.22 + 0.1 * rnd());
    let next = Math.floor(off);
    const tilt = (rnd() - 0.5) * 0.53;
    for (let i = 0; i < step; i++) {
      const f = i / step;
      const t = a + tilt * f + 0.32 * sin(phi + f * freq) + 0.19 * sin(phi + f * 34);
      x += (cos(t) * reach) / step;
      y += (sin(t) * reach) / step;
      if (y < 12 || y > 499) break;
      const th = w * (1 - 0.83 * f) * (0.96 + 0.06 * cos(f * 31));
      dab(x, y, th, kind);
      if (i === next && order > 0 && th > 0.45) {
        sign *= -1;
        const turn = sign * (0.42 + rnd() * 0.49);
        branch(x, y, t + turn, reach * (0.36 + 0.31 * rnd()) * (1 - 0.31 * f), th * 0.66, order - 1, kind);
        next += Math.floor(gap);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const u = 512 + side * (131 + 90 * rnd()),
        v = 84 + rnd() * 117;
      branch(u, v, pi / 2 - side * (1.31 - j * 0.276), 238 + 180 * rnd(), 1.89 + 1.3 * rnd(), 4, j % 2);
    }
  }
  // The finer vessels lie under the lining. Use the other two channels
  // of the same atlas so they stretch with the folds, independently of the
  // larger branches on the outer muscle.
  for (let j = 0; j < 64; j++) {
    const x = (width * (j + rnd())) / 64,
      y = height * (0.15 + 0.65 * rnd());
    for (const sign of [-1, 1]) {
      branch(
        x,
        y,
        (sign * pi) / 2 + 1.13 * (rnd() - 0.5),
        64 + 110 * rnd(),
        0.65 + 0.86 * rnd(),
        3,
        2 + (j % 2),
      );
    }
  }
  for (const side of [-1, 1]) {
    const road = 512 + side * 108;
    for (let i = 0; i < 9; i++) {
      branch(
        road + side * (rnd() * 23 - 11),
        146 + 34 * rnd(),
        pi / 2 + side * (0.62 + 0.22 * i),
        57 + 66 * rnd(),
        0.68 + 0.64 * rnd(),
        3,
        (i % 2) + 2,
      );
    }
  }
  const field = new T.DataTexture(data, width, height);
  field.wrapS = T.RepeatWrapping;
  field.minFilter = T.LinearMipMapLinearFilter;
  field.magFilter = T.LinearFilter;
  field.generateMipmaps = true;
  field.needsUpdate = true;
  return field;
}
export function detrusor() {
  const bed = vascularBed(),
    opening = { value: 0 },
    tension = { value: 0 };
  function muscle() {
    const paint = tissue(0xb86a57, "muscle", 0.46, 0.63, 0.092);
    // MeshStandardMaterial shader injection. A second material permits
    // in-place selection of the dome without a seam in the mesh.
    const base = paint.onBeforeCompile;
    paint.customProgramCacheKey = () => "bladder-muscle-branch";
    paint.onBeforeCompile = function (s, r) {
      base.call(this, s, r);
      Object.assign(s.uniforms, { vesicalTree: { value: bed }, tension, opening });
      s.fragmentShader =
        "uniform sampler2D vesicalTree;uniform float tension,opening;\n" +
        s.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
    float u=mix(.25*opening,1.-.25*opening,surfaceUV.y);
    vec2 st=vec2(u,surfaceUV.x);
    vec2 vessels=texture2D(vesicalTree,st).rg;
    float relief=max(vessels.x,vessels.y);
    float lat=st.y*3.14159265,lon=6.2831853*st.x;
    float folds=sin(posLocal.y*.29+cos(5.*lon)+1.53*medium);
    float strands=sin(sin(lon*6.)*.74+.76*posLocal.y+2.15*folds+sin(7.*lon)*2.);
    float thread=sin(1.41*posLocal.y+sin(lon*11.)*1.54+strands+medium*2.);
    float pole=smoothstep(.04,.36,sin(lat));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.21,.18),.29*tension);
    diffuseColor.rgb*=.97+pole*(.085*strands+.047*thread+.06*folds)*(1.-.46*tension);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.014,.023),.86*vessels.r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.081,.009,.046),.71*vessels.g);
    bumpHeight+=.292*strands*pole+.093*thread*pole+.94*relief;
    #include <roughnessmap_fragment>
   `,
        );
    };
    return paint;
  }
  const lining = tissue(0xcd7365, "mucosa", 0.295, 0.82, 0.068);
  const wet = lining.onBeforeCompile;
  const region = { value: 0 };
  lining.customProgramCacheKey = () => "bladder-mucosa";
  lining.onBeforeCompile = function (s, r) {
    wet.call(this, s, r);
    Object.assign(s.uniforms, { vesicalTree: { value: bed }, tension, opening, region });
    s.vertexShader =
      "attribute float floorGap; varying float gapToFloor;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n gapToFloor=floorGap;");
    s.fragmentShader =
      "uniform sampler2D vesicalTree; uniform float tension, opening;uniform int region; varying float gapToFloor;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      // Coordinates in the wall, independent of cut depth and filling.
      float u=mix(.25*opening,1.-.25*opening,surfaceUV.y);
      vec2 st=vec2(u,surfaceUV.x);
      vec2 plexus=texture2D(vesicalTree,st).ba;
      float lat=3.14159265*st.y, lon=6.2831853*st.x;
      float avoidPole=smoothstep(.09,.51,sin(lat));
      float field=tissueField(vec3(31.*st.x,21.*st.y,1.));
      float zig=sin(19.*lon+sin(9.*lat+6.*lon)*2.2+1.35*field);
      float detail=sin(47.*lon+4.*lat+1.86*zig+sin(12.*lat)+1.9*field);
      float shadow=pow(.5+.5*detail,6.)*avoidPole*(1.-.81*tension);
      float wetness=avoidPole*(.47*zig+.32*detail);
      diffuseColor.rgb*=1.02-.24*shadow+.074*wetness+.09*field;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.008,.031),.71*plexus.x);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.129,.013,.046),.57*plexus.y);
      bumpHeight+=.42*wetness-.55*shadow+.16*max(plexus.x,plexus.y);
      if(region>1){
        float band=region==2 ? st.y-7.5/70. : 44./70.-st.y;
        diffuseColor.a=mix(1.,.14,smoothstep(0.,.017,band));
      }else if(region==1){
        float edge=1.-smoothstep(.0,.045,abs(gapToFloor));
        diffuseColor.a=mix(.12,1.,1.-smoothstep(.0,.06,gapToFloor));
        diffuseColor.rgb+=vec3(.19,.068,.011)*edge;
      }
      #include <roughnessmap_fragment>
    `,
      );
  };
  return {
    outer: muscle(),
    upper: muscle(),
    lining,
    tension,
    opening,
    region,
    dispose: () => bed.dispose(),
  };
}
