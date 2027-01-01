import * as T from "three";
import { bodyFragments, pylorusPieces, streamRidge, streamRadius, meniscus, surfaceAt } from "./pylorus";
import { washAtWall } from "./washAtWall";
import { wallCurrent } from "./wallCurrent";
import { bendVillus, wallVessels } from "./bendVillus";
import { movingBend, besideVillus } from "./insideBend";
import { mucosalLeaves, duodenalPapilla } from "./duodenalLining";
import { extendedBend, followingAllowed, portionRing, portionSeconds } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
import { jejunum } from "./gutWaves";
import { refine } from "../pulse/refine";
import { diorama, sheet, tissue, v3, noise, bump, smooth, pi, sin, cos, type InteriorScene } from "./tissue";
import { conduit, current } from "./ducts";
import { outerPaint } from "./biliary";
import { instancedEnd } from "./intestine";
import type { BodyMeshes } from "./anatomy";
import {
  crossSection,
  ductEnds,
  ductOpening,
  taperToOpening,
  entryAt,
  passing,
  pylorusAt,
  papillaAt,
  type Ring,
  type Inlet,
} from "./inlet";
import { bendGrid, bendIndex, bendRoot } from "./villusSite";

// Local current in the two colored bands. Advect the highlights down
// the moving surface. The transparent edge thins where the stream
// spreads over the food. Both the shader and mesh use the replay clock.
function tintStream(fluid: T.MeshStandardMaterial, time: { value: number }) {
  const base = fluid.onBeforeCompile;
  fluid.customProgramCacheKey = () => "entering-stream";
  fluid.onBeforeCompile = (sh, r) => {
    base.call(fluid, sh, r);
    sh.uniforms.travel = time;
    sh.fragmentShader =
      "uniform float travel;\n" +
      sh.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      float angle=surfaceUV.y*6.283185;
      float flow=8.*surfaceUV.x-travel*7.;
      float stripe=tissueField(vec3(cos(angle),sin(angle),.32*flow)*3.2);
      float ripple=sin(flow*4.2+1.4*sin(3.*angle)+stripe*3.);
      float running=tissueField(vec3(.63*cos(angle)+stripe,.8*sin(angle),flow*1.7));
      float fibre=tissueField(vec3(11.*cos(angle+.113*ripple),9.*sin(angle+.21*running),flow*2.16));
      bumpHeight=.22*stripe+.11*ripple+.13*running+.09*fibre;
      diffuseColor.rgb*=.79+.23*running+.12*stripe+.15*fibre;
      #include <roughnessmap_fragment>
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      float glisten=smoothstep(.54,.91,.36*stripe+.64*running+.12*ripple);
      outgoingLight+=vec3(1.,.96,.79)*(.18*glisten+.36*rim+.16*smoothstep(.68,.88,.65*fibre+.35*stripe));
      diffuseColor.a*=(.27+.21*stripe+.29*rim+.22*glisten)*(1.-smoothstep(.52,.827,surfaceUV.x+.073*(running-.5)+.043*(fibre-.5)));
      #include <opaque_fragment>
      `,
        );
  };
}

// A film spreads from the two contact points and is carried
// downstream with the visible portion. Cells in the wall remain still.
function tintSurface(mat: T.MeshStandardMaterial, time: { value: number }, supply: T.Vector4) {
  const base = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "meal-and-juice";
  mat.onBeforeCompile = (sh, r) => {
    base.call(mat, sh, r);
    Object.assign(sh.uniforms, { travel: time, opening: { value: supply } });
    sh.fragmentShader =
      "uniform float travel;uniform vec4 opening;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
       float angle=surfaceUV.y*6.283185;
       float d=(surfaceUV.x-opening.z)*opening.w;
       // Move the suspended material with the leading wave. The
       // coordinates wrap around the top of the column without a seam.
       float sweep=6.283185*(d/83.-travel/${squeezeSeconds.toFixed(2)});
       vec2 current=vec2(cos(sweep),sin(sweep))*1.26;
       vec2 bank=vec2(cos(angle),sin(angle));
       vec3 tilted=vec3(current+.29*bank,4.7*bank.y+sin(.113*d));
       float stir=tissueField(tilted);
       float island=tissueField(tilted*2.47+.72*stir);
       float remnant=tissueField(tilted*7.14+.52*island+.33*stir);
       float soft=smoothstep(.23,.82,.5*stir+.36*island+.14*remnant);
       float torn=smoothstep(.66,.81,.54*island+.46*remnant);
       float exposed=smoothstep(-.6,.26,bank.x);
       // Finer suspended material travels with the crest and stretches
       // as it mixes. The large colour patches alone looked tiled.
       vec3 warp=vec3(current+bank*.11,bank.y)*vec3(35.,31.,26.)+vec3(1.37*island,1.15*remnant,2.3*stir);
       float pulp=tissueField(warp);
       float specks=tissueField(vec3(warp.z,warp.x,warp.y)*2.46+1.4*pulp);
       float flecks=smoothstep(.64,.78,.52*pulp+.33*specks+.15*remnant);
       float swirls=smoothstep(.28,.68,.51*pulp+.23*specks+.26*remnant);
       diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,.73*exposed);
       diffuseColor.rgb*=.55+.33*soft+.19*swirls+.18*island;
       diffuseColor.rgb+=exposed*(.029*soft+.17*torn+.127*flecks)*vec3(1.,.66,.32);
       bumpHeight=.18*bumpHeight+.40*stir+.22*island+.15*remnant+.084*pulp+.025*specks;

       if(d>1. && d<22. && cos(angle)>.0){
          float s=d-5.9*travel;
          float hit=sin(angle)-.410;
          float phase=6.-2.4*travel;
          float wave=smoothstep(4.,11.,d);
          float q=hit-.064*sin(phase-1.45)-wave*(.046*sin(.84*s)+.023*sin(9.*hit+.83*s));
          float reach=smoothstep(1.1,3.7,d)*(1.-smoothstep(9.,22.,d));
          float swirl=tissueField(vec3(9.*q,.61*s,2.*hit+.49*sin(.39*s)));
          float w=.039+.007*d;
          float under=q+.023*sin(13.*q+s*2.1)+(.06+.14*wave)*(swirl-.5);
          float gold=exp(-pow(abs((under+.074)/w),2.))*opening.x;
          float mint=exp(-pow(abs((under-.093)/w),2.))*opening.y;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.08),reach*gold*(.54+.35*swirl));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.78,.55),reach*mint*(.52+.37*swirl));
          // Rivulets meet the surface a little downstream of the lip.
         float drift=length(vec2(1.76*(d-3.7),22.*q));
         float rings=sin(drift*3.3-7.2*travel+2.4*swirl+3.7*pulp)*(1.-smoothstep(.48,5.,drift));
         float wet=clamp(opening.x+opening.y,0.,1.)*reach;
         diffuseColor.rgb+=vec3(.53,.44,.27)*wet*(.19+.74*pulp)*smoothstep(.14,.67,rings);
         bumpHeight+=.16*reach*(gold+mint)*(.3+swirl)+.195*rings*wet;
       }
       #include <roughnessmap_fragment>
       roughnessFactor=mix(roughnessFactor,.164+.122*island,exposed);
      `,
      );
  };
}

// Cast a soft contact shadow and bend highlights onto the current.
// The label and the wet rim on the epithelium still use the actual
// liquid triangles in washAtWall. This approximates only reflected light.
function wetReflection(
  mat: T.MeshStandardMaterial,
  inverse: T.Matrix4,
  time: { value: number },
  water: boolean,
) {
  const base = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => (water ? "water-at-leaf" : "meal-at-leaf");
  mat.onBeforeCompile = (shader, renderer) => {
    base.call(mat, shader, renderer);
    shader.uniforms.leafFrame = { value: inverse };
    shader.uniforms.flowTime = time;
    shader.fragmentShader =
      "uniform mat4 leafFrame; uniform float flowTime;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      if(leafFrame[3].w>0. && vViewPosition.z<5.) {
        vec3 p=(leafFrame*vec4(posLocal,1.)).xyz;
        float t=clamp(p.z,0.,1.);
        // Elliptical tip and the same lateral bend as projection().
        float w=sqrt(max(.0,1.-t*t))*(.94+.13*t);
        float gap=length(vec3(p.x-.21*t*t,1.78*p.y,2.*(p.z-t)))-w;
        float closeUp=1.-smoothstep(2.,5.,vViewPosition.z);
        float nearLeaf=1.-smoothstep(.1,1.6,max(0.,gap));
        // Advect the film in passage coordinates. The unwrapped upper
        // sector crosses the UV seam of the stream at the centre.
        vec2 st=vec2(surfaceUV.x*455.-flowTime*5.2,sin(6.283185*surfaceUV.y)*5.);
        float wash=tissueField(vec3(3.*st.x,8.*st.y,1.8*st.x+.45*flowTime));
        vec2 drift=st+vec2(.077,.054)*(wash-.5);
        float swirl=tissueField(vec3(drift*vec2(9.,21.),drift.y*7.+3.1*wash));
        float meniscus=1.-smoothstep(.0,.29,abs(gap+.055*(wash-.5)));
        float shadow=1.-smoothstep(.0,1.21,gap);
        diffuseColor.rgb*=1.-vec3(.31,.61,.64)*shadow*closeUp;
        diffuseColor.rgb+=closeUp*nearLeaf*vec3(.11,.022,.013)*(.4+.79*wash);
        float lip=exp(-70.*pow(abs(gap-.12+.04*swirl),2.));
        float glint=smoothstep(.54,.83,swirl+.18*wash);
        bumpHeight+=closeUp*(meniscus*.124+.036*wash+.024*swirl);
        totalEmissiveRadiance+=closeUp*glint*(.017+.19*lip)*vec3(1.,.81,.67);
        if(finishStyle==3){
          float fleck=tissueField(vec3(29.*drift.x,43.*drift.y,12.*drift.x+2.3*swirl));
          float grain=smoothstep(.51,.76,fleck+.24*(swirl-.5));
          diffuseColor.rgb*=mix(1.,.34+.64*wash+.52*swirl,closeUp);
          diffuseColor.rgb+=closeUp*(vec3(.41,.244,.092)*grain-vec3(.06,.039,.022)*(1.-smoothstep(.13,.38,fleck)));
          bumpHeight+=.026*closeUp*grain;
        }else{
          diffuseColor.rgb*=1.+closeUp*(.49*(wash-.5)+.35*(swirl-.5));
          diffuseColor.rgb+=closeUp*vec3(.049,.11,.14)*glint;
        }
      }
      #include <roughnessmap_fragment>
      `,
      );
  };
}
const tau = 2 * pi;
type Grid = ReturnType<typeof sheet>;
function put(grid: Grid, i: number, j: number, r: Ring, x: number, z: number) {
  const { p, side: u, front: w } = r;
  grid.points.setXYZ(
    i * (grid.columns + 1) + j,
    p.x + x * u.x + z * w.x,
    p.y + x * u.y + z * w.y,
    p.z + x * u.z + z * w.z,
  );
}
const lip = new T.Color(0xa64339),
  fat = new T.Color(0xffcd87),
  layer = new T.Color(0xd46f56),
  cut = new T.Color(0xfdb276);
// A thick moving wall. Cut surfaces stay attached to both the contracting
// outside and folded inside, including the thick sphincter.
function wallSection(
  g: Grid,
  r: Ring,
  i: number,
  j: number,
  a: number,
  table: Float32Array,
  lining: boolean,
) {
  const s = r.s,
    d = s - pylorusAt,
    along = s - papillaAt;
  const f = sin(11 * a + s * 0.35) + 0.53 * sin(19 * a - s * 0.57) + 0.64 * cos(6 * a + s * 0.17);
  const w = sin(a),
    z = cos(a);
  const k = i * (g.columns + 1) + j;
  const offset = k * 5;
  table[offset] = w;
  table[offset + 1] = z;
  table[offset + 2] = 0.18 * f;
  if (!lining) return;
  const h = 1.31 * s + 0.57 * f + 0.34 * cos(6 * a) + 0.91 * cos(2 * a + 0.42 * s) + 1.2 * sin(0.33 * s);
  const ridge = (0.5 + 0.5 * cos(h)) ** 3;
  const longitudinal = (0.5 + 0.5 * sin(15 * a + 0.25 * s + f * 0.6)) ** 1.6;
  const landing = bump(along / 6.5) * bump((a - 1.28) / 0.66);
  const ring =
    smooth(17, 55, d) * (0.23 + ridge * (0.86 + 0.37 * sin(4 * a - s * 0.24))) * (1 - 0.8 * landing);
  const pad = (1.24 * longitudinal + 0.32 * f) * smooth(-1, -12, d);
  const fold = ring + pad;
  const groove = (0.5 + 0.5 * sin(18 * a + f * 0.63)) * r.gate;
  table[offset + 3] = 1 - 0.119 * groove;
  table[offset + 4] = -1.22 * fold - 0.12 * f * (1 - r.gate);
  const value = 1 - 0.19 * ridge - 0.29 * landing + 0.064 * f;
  g.color.setXYZ(k, value + 0.23 * r.gate, value * (1 - 0.31 * r.gate), value * 0.89);
}

export function bendScene(meshes?: BodyMeshes): InteriorScene {
  return makeBend(meshes, false);
}

// At body scale keep the wall, gate and moving fluid registered to
// their inspection view. The individual villi belong in the close-up.
export function bodyBend(): InteriorScene {
  return makeBend(undefined, true);
}
function makeBend(meshes: BodyMeshes | undefined, atBodyScale: boolean): InteriorScene {
  const innerRows = atBodyScale ? 157 : bendGrid.along,
    pad = atBodyScale ? 0 : bendGrid.extension,
    count = innerRows + pad * 2;
  const scene = diorama(),
    { add } = scene;
  const rows = extendedBend(innerRows, pad);
  if (atBodyScale) {
    // The guide points coincide but their end planes meet at 45°.
    // Turn the last few frames into the first jejunal contour. Allow
    // slight overlap so a contracting rim cannot open a visible gap.
    const overlap = v3(...jejunum[3]).sub(rows[innerRows].p);
    const tangent = v3(...jejunum[4])
      .sub(v3(...jejunum[2]))
      .normalize();
    const end = rows[innerRows].s;
    for (const r of rows) {
      const match = smooth(end - 20, end, r.s);
      if (!match) continue;
      r.along.lerp(tangent, match).normalize();
      r.side.set(0, 0, 1).cross(r.along).normalize();
      r.front.crossVectors(r.along, r.side);
      // Overlap the first few rings so the cut wall and current
      // are still visible as the atlas takes over.
      r.p.addScaledVector(overlap, match);
      r.radius += (12.6 - r.radius) * match;
    }
  }
  const last = innerRows + pad;
  const end = rows[last].s;
  const around = atBodyScale ? 36 : bendGrid.across,
    thickness = atBodyScale ? 5 : 13;
  const wall = sheet(count, atBodyScale ? 18 : 40),
    lining = sheet(count, around),
    cuts = [sheet(count, thickness), sheet(count, thickness)],
    caps = [sheet(7, around), sheet(7, around)],
    liquid = sheet(count, atBodyScale ? 24 : 64);
  // The cut angle sets the folds and ridges. Reuse those directions and
  // local offsets while only the radius of the wall changes with the wave.
  let lastCut = -1;
  const outsideForm = new Float32Array(5 * wall.points.count),
    insideForm = new Float32Array(5 * lining.points.count);
  const outside = tissue(atBodyScale ? 0xa04a41 : 0xbe5540, "muscle", 0.39, 1.9, 0.15),
    mucosa = tissue(0xe78e75, "mucosa", 0.27, 1.62, 0.109);
  const edge = tissue(atBodyScale ? 0xc1a199 : 0xffffff, "edge", 0.47, 1.6, 0.11);
  // Share the moving vertex buffers. The sphincter has its own picking
  // range, so the surrounding lining can fade without losing the ring.
  const external: T.Mesh[] = [];
  function section(g: Grid, name: string, paint: T.MeshStandardMaterial) {
    const start = rows.findIndex((r) => r.s >= pylorusAt - 5);
    const end = rows.findIndex((r) => r.s >= pylorusAt + 5);
    const stride = g.columns * 6;
    const indices = g.g.index!.array;
    const ringPaint = paint.clone();
    ringPaint.onBeforeCompile = paint.onBeforeCompile;
    ringPaint.customProgramCacheKey = paint.customProgramCacheKey;
    const region = new T.BufferGeometry();
    for (const [k, attr] of Object.entries(g.g.attributes)) region.setAttribute(k, attr);
    region.setIndex(new T.BufferAttribute(indices.slice(start * stride, end * stride), 1));
    g.g.setIndex(
      new T.BufferAttribute(
        new Uint32Array([...indices.slice(0, start * stride), ...indices.slice(end * stride)]),
        1,
      ),
    );
    const inlet = add("gate", new T.Mesh(region, ringPaint));
    const wall = add(name, new T.Mesh(g.g, paint));
    if (g !== lining) external.push(inlet, wall);
    return ringPaint;
  }
  section(wall, "bowel", outside);
  const innerRing = section(lining, "folds", mucosa);
  const backdrop = new Set<T.Material>([mucosa, innerRing]);
  const ringEdges = cuts.map((c) => section(c, "bowel", edge));
  const ends = caps.map((g) => add("bowel", new T.Mesh(g.g, edge)));
  const currentPaint = tissue(
    0xffffff,
    "chyme",
    0.23,
    atBodyScale ? 1.77 : 1.33,
    atBodyScale ? 0.152 : 0.078,
  );
  const stream = add("portion", new T.Mesh(liquid.g, currentPaint));
  const waterPaint = tissue(0xffffff, "fluid", 0.17, 1.7, 0.15);
  waterPaint.vertexColors = true;
  const fragments = new T.IcosahedronGeometry(1, atBodyScale ? 1 : 2);
  const grains = fragments.getAttribute("position");
  for (let i = 0; i < grains.count; i++) {
    const x = grains.getX(i),
      y = grains.getY(i),
      z = grains.getZ(i);
    const husk =
      1 + 0.23 * sin(x * 7.2 + y * 3.8 + z * 2.1) * cos(y * 5.1 - z * 3.4) + 0.106 * sin(x * 4.7 - z * 9);
    grains.setXYZ(i, x * husk + 0.125 * y * y, y * husk, z * husk * (1 - 0.2 * x));
  }
  fragments.computeVertexNormals();
  const debris = add("portion", new T.InstancedMesh(fragments, tissue(0xffffff, "morsel", 0.32, 1.37), 320));
  // At the lining a passing fragment can be larger than the surface
  // under inspection. Soften only the ones that approach the lens.
  // Keep the same paths and projected size as in the travelling view.
  const atWall = new T.Uniform(false);
  if (!atBodyScale) {
    const base = debris.material.onBeforeCompile;
    debris.material.customProgramCacheKey = () => "food-beside-villus";
    debris.material.onBeforeCompile = function (shader, renderer) {
      base.call(this, shader, renderer);
      shader.uniforms.atWall = atWall;
      shader.fragmentShader =
        "uniform bool atWall;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `if(atWall) diffuseColor.a*=smoothstep(.85,1.50,length(vViewPosition));
        #include <opaque_fragment>`,
        );
    };
  }
  const scratch = new T.Object3D(),
    tone = new T.Color();
  const anchor = rows.findIndex((r) => r.s >= papillaAt);
  const leaves = atBodyScale ? undefined : mucosalLeaves(scene, rows, lining);
  const vessels = leaves ? wallVessels(scene, leaves) : undefined;
  const film = leaves ? wallCurrent(scene, stream, liquid, rows) : undefined;
  const wash = leaves ? washAtWall(leaves.pinned, rows, liquid, lining.columns + 1) : undefined;
  const travel = { value: 0 },
    supply = new T.Vector4(0, 0, anchor / count, (end * count) / innerRows);
  const inverseTip = new T.Matrix4();
  tintSurface(currentPaint, travel, supply);
  if (!atBodyScale) {
    wetReflection(currentPaint, inverseTip, travel, false);
    wetReflection(waterPaint, inverseTip, travel, true);
  }
  const orifice = atBodyScale ? undefined : add("papilla", duodenalPapilla());
  const context = meshes?.get("pancreas")?.geometry;
  const shell = outerPaint(true, 0xf0a469);
  shell.side = T.FrontSide;
  shell.transparent = true;
  shell.depthWrite = false;
  shell.opacity = 0.39;
  if (context) {
    const m = add("pancreas", new T.Mesh(context.clone(), shell));
    m.renderOrder = 2;
    external.push(m);
  }
  const ducts = (atBodyScale ? [] : ["FJ3079", "FJ1896"]).map((id, i) => {
    const source = meshes?.structures.get(id);
    const key = i ? "pancreas" : "bile";
    const light = current(i ? 0x4eaa98 : 0x9fa342, i ? 0x89ffec : 0xd3f859, 3.6);
    if (source)
      external.push(
        add(key, new T.Mesh(refine(source, 1), tissue(i ? 0x56bda9 : 0xbec844, "vessel", 0.38, 1.5))),
      );
    external.push(
      add(
        key,
        new T.Mesh(
          conduit(i ? ductEnds.juice : ductEnds.bile, taperToOpening(i ? 0.81 : 1.17), 32),
          light.paint,
        ),
      ),
    );
    const jet = sheet(78, 22);
    const fluid = tissue(i ? 0x97e4c4 : 0xd7dd61, "fluid", 0.16, 2.6, 0.065);
    fluid.emissive.setHex(i ? 0x0c352a : 0x303805);
    tintStream(fluid, travel);
    fluid.transparent = true;
    fluid.opacity = 0.76;
    fluid.depthWrite = false;
    const tube = add(key, new T.Mesh(jet.g, fluid));
    return { light, jet, tube };
  });
  const temp = new T.Color(),
    pale = new T.Color(atBodyScale ? 0xecab52 : 0xf6dd88),
    rich = new T.Color(atBodyScale ? 0x763910 : 0xd78a37),
    aqua = new T.Color(atBodyScale ? 0x216890 : 0x328dac),
    sky = new T.Color(atBodyScale ? 0x84e0f2 : 0xb4f8ff);
  const crumb = new T.Color(0xb4501e);
  const bileColor = new T.Color(0xc0bf38),
    fluidColor = new T.Color(0x95d8aa);
  const pieces = atBodyScale ? undefined : pylorusPieces(scene, currentPaint);
  const arrivals = atBodyScale ? bodyFragments(scene) : undefined;
  const turn = atBodyScale ? undefined : movingBend(scene.group);
  let patch: ReturnType<typeof bendVillus> | undefined;
  let held: { site: number; time: number; frame: import("./model").Frame; atWall?: boolean } | undefined;
  let aboard = false;
  let time = 0;
  function contents(i: number, r: Ring, state: Inlet, h: ReturnType<typeof passing>) {
    const s = r.s,
      d = s - papillaAt;
    const phase = s * 0.26 - time * 4.9;
    const blend = smooth(-1, 33, d) * (state.bile + state.enzymes) * 0.45;
    const wide = h.fluid;
    const spread = smooth(0, 25, d),
      trail = smooth(0.1, 2.3, d) * smooth(43, 10, d);
    const eddy = d * 0.29 - time * 2.2;
    const trailX =
      (aboard ? 0.346 : 0.63) * (1 - spread) + 0.105 * sin(eddy) + 0.187 * sin(0.71 * eddy) * spread;
    for (let j = 0; j <= liquid.columns; j++) {
      const a = (tau * j) / liquid.columns;
      const ridge = streamRidge(phase, a);
      const y = streamRadius(wide, phase, a, ridge);
      const variation = 0.5 + 0.45 * sin(phase * 0.79 + 2 * a + 1.97 * sin(phase * 0.39 + 3 * a));
      const mix = blend * (0.2 + 0.8 * variation);
      const crest = state.fed ? 0.13 * h.pulse ** 2 * (0.5 + 0.5 * cos(2 * a + phase * 0.15)) : 0;
      const light = 0.95 + 0.16 * ridge + crest;
      const arrival = atBodyScale && state.fed && s > pylorusAt - 4 ? h.pulse * Math.sqrt(state.load.out) : 0;
      if (state.water) temp.copy(aqua).lerp(sky, 0.07 + 0.27 * variation);
      else temp.copy(rich).lerp(pale, mix + 0.1 * variation);
      if (arrival > 0) temp.lerp(state.water ? sky : pale, (state.water ? 0.56 : 0.76) * arrival);
      if (!atBodyScale && trail > 0 && cos(a) > 0) {
        // The streams spread into the passing surface. Leave the colors
        // only long enough to show where the secretions entered.
        const x = sin(a) - trailX + 0.049 * ridge;
        const radius = 0.113 + 0.38 * spread;
        temp.lerp(bileColor, trail * state.bile * bump(x / radius) * (0.95 - 0.45 * spread));
        temp.lerp(
          fluidColor,
          trail *
            state.enzymes *
            bump((x - 0.16 - 0.095 * cos(eddy * 2)) / (radius * 0.77)) *
            (0.78 - 0.55 * spread),
        );
      }
      liquid.color.setXYZ(i * (liquid.columns + 1) + j, temp.r * light, temp.g * light, temp.b * light);
      if (aboard) {
        const [x, surface] = meniscus(h, sin(a));
        const z = surface + 0.058 * wide * ridge - 1.72 * wide * Math.max(0, -cos(a));
        put(liquid, i, j, r, x, z);
        continue;
      }
      put(
        liquid,
        i,
        j,
        r,
        sin(a) * y * 1.1 - 0.09 * wide + 0.1 * wide * sin(phase),
        h.depth + cos(a) * y * 0.89 - 0.06 * wide,
      );
    }
  }
  const { normal, horizontal } = ductOpening;
  const outlet = v3(),
    point = v3(),
    lastPoint = v3(),
    lateral = v3(),
    up = v3(),
    axis = v3(),
    drop = v3(),
    sample = v3();
  // Match the very triangle beneath the landing stream, including the
  // travelling crests. The grid is split along its 00 to 11 diagonal.
  function landing(row: number, column: number) {
    const i = Math.floor(row),
      j = Math.floor(column);
    const x = row - i,
      y = column - j;
    const width = liquid.columns + 1,
      k = i * width + j;
    const { points } = liquid;
    drop
      .fromBufferAttribute(points, k)
      .multiplyScalar(1 - Math.max(x, y))
      .addScaledVector(sample.fromBufferAttribute(points, k + width + 1), Math.min(x, y))
      .addScaledVector(sample.fromBufferAttribute(points, k + (x > y ? width : 1)), Math.abs(x - y));
  }
  // Keep the visible outlet attached when either stream is selected.
  const sharedOpening = new Set<T.Material>([
    ...backdrop,
    currentPaint,
    debris.material,
    ...ducts.map((d) => d.tube.material),
  ]);
  // From inside, the neighbouring wall is a continuous background.
  // Darken it without exposing hidden tissue through the lip.
  const passage = new Set(backdrop);
  if (orifice) {
    sharedOpening.add(orifice.material);
    passage.add(orifice.material);
  }
  if (leaves) {
    passage.add(leaves.leaves.material);
    sharedOpening.add(leaves.leaves.material);
  }
  const withCrust = new Set([...passage, ...(pieces?.pair ?? [])]);
  function secretion(a: Inlet) {
    if (!orifice) return;
    orifice.position.copy(ductOpening.origin);
    orifice.quaternion.copy(ductOpening.rotation);
    for (const [idx, duct] of ducts.entries()) {
      const level = idx ? a.enzymes : a.bile;

      duct.tube.visible = level > 0.001;
      if (!duct.tube.visible) continue;
      const { jet } = duct;
      // Follow the same recess from either side. Source colours share
      // one opening. Each band spreads into the moving food surface.
      const sign = idx ? 1 : -1;
      outlet.fromArray((idx ? ductEnds.juice : ductEnds.bile).at(-1)!);
      lastPoint.copy(outlet).addScaledVector(normal, -0.1);
      for (let i = 0; i <= jet.rows; i++) {
        const u = i / jet.rows;
        const phase = 6 * u - time * 2.4 + idx * 0.34;
        const row = crossSection((anchor - pad + u * (aboard ? 8 : 21)) / innerRows);
        const sink = smooth(0.73, 0.97, u);
        const q = smooth(0.08, aboard ? 0.88 : 1.01, u);
        if (aboard && stream.visible) {
          const bank = 0.316 + 0.184 * idx + 0.066 * sin(phase);
          landing(anchor + 8 * u, (Math.asin(bank) * liquid.columns) / tau);
          drop.addScaledVector(row.front, 0.075 - 0.165 * sink);
        } else {
          const h = passing(row, a);
          const angle = 0.93 - 1.07 * u + idx * 0.42 + 0.24 * sin(phase);
          drop
            .copy(row.p)
            .addScaledVector(row.side, h.fluid * (0.97 * sin(angle) - 0.06))
            .addScaledVector(
              row.front,
              h.depth + h.fluid * (0.93 * cos(angle) - 0.05) + 0.18 - 0.47 * smooth(0.84, 1, u),
            );
        }
        point
          .copy(outlet)
          .addScaledVector(normal, 2.33 * (1 - Math.exp(-7 * u)))
          .addScaledVector(horizontal, sign * 0.16 * Math.sin(pi * u))
          .lerp(drop, q);
        axis.copy(point).sub(lastPoint).normalize();
        lateral.copy(horizontal).addScaledVector(axis, -axis.dot(horizontal)).normalize();
        up.crossVectors(axis, lateral);
        const radius =
          (0.201 + 0.045 * smooth(0.08, 0.51, u)) *
          Math.sqrt(level) *
          (1 + 0.11 * sin(phase * 3.7) + 0.045 * sin(phase * 9.8)) *
          (1 - smooth(0.72, 1, u));
        for (let j = 0; j <= jet.columns; j++) {
          const b = (j * tau) / jet.columns;
          const wave = 1 + 0.081 * sin(phase * 5.2 + 3 * b) + 0.039 * sin(6 * b + phase * 4.1);
          const across = wave * radius * (1 + (aboard ? 1.31 : 2.19) * q * q) * sin(b),
            above = wave * radius * (1 - 0.67 * q) * cos(b);
          drop.copy(point).addScaledVector(lateral, across).addScaledVector(up, above);
          jet.points.setXYZ(i * (jet.columns + 1) + j, drop.x, drop.y, drop.z);
        }
        lastPoint.copy(point);
      }
      jet.finish();
    }
  }
  const follow = v3();
  const fleck = new T.Color(0xffdd9e),
    husk = new T.Color(0xb4602b);
  function particles(a: Inlet) {
    let n = 0;
    const through = followingAllowed(a);
    const carrier = portionRing(time / squeezeSeconds);
    const flow = passing(carrier, a);
    follow.copy(carrier.p).addScaledVector(carrier.front, 0.6 * flow.depth);
    if (!a.water) {
      // A moving patch of small fragments follows the passing crest. Each
      // starts at a slightly different instant in the open interval. A
      // smaller delivery thins this patch without re-seeding the survivors.
      const putCrumb = (r: Ring, k: number, travel: number, carried: boolean) => {
        const h = passing(r, a);
        if (h.fluid < 0.19) return;
        const u = r.s / end;
        const bank = k * 2.4 + 0.39 * sin(6.1 * travel + k) - smooth(papillaAt, papillaAt + 64, r.s) * 1.44;
        const angle = carried
          ? 0.81 * sin(bank)
          : k * 17.31 + 0.66 * sin(5 * u + travel * 5 + k) - smooth(papillaAt, papillaAt + 64, r.s) * 2.2;
        const w = 0.74 + 0.27 * noise(k * 52);
        const radius =
          Math.min(carried ? 0.27 + 0.51 * noise(k + 563) : 0.32 + 0.82 * noise(k + 563), 0.31 * h.fluid) *
          (0.87 + 0.19 * sin(k * 1.4 + travel * 6.28)) *
          (1 - 0.24 * smooth(papillaAt, papillaAt + 57, r.s)) *
          smooth(0.19, 0.8, h.fluid);
        // Settle passing fragments into the same moving relief as the
        // flake. Pieces in the mixing pool circulate beneath it.
        const [x, z] = aboard
          ? meniscus(h, (carried ? 1 : Math.min(0.85, w)) * sin(angle))
          : carried
            ? surfaceAt(r.s, time, h, sin(angle), radius * 0.4)
            : [h.fluid * (1.08 * w * sin(angle) - 0.07), h.depth + h.fluid * (0.91 * w * cos(angle) - 0.045)];
        const rise = carried
          ? 0.058 * h.fluid * streamRidge(r.s * 0.26 - time * 4.9, angle)
          : 0.24 * h.fluid * (cos(angle) - 1);
        scratch.position
          .copy(r.p)
          .addScaledVector(r.side, x)
          .addScaledVector(r.front, z + (aboard ? rise : 0));
        scratch.rotation.set(travel * 3.71 + k, 1.1 * k + travel * 1.32, k);
        scratch.scale.set(
          (0.89 + 0.51 * noise(k + 71)) * radius,
          (0.38 + 0.35 * noise(k + 929)) * radius,
          (0.64 + 0.41 * noise(k + 97)) * radius,
        );
        scratch.updateMatrix();
        debris.setMatrixAt(n, scratch.matrix);
        debris.setColorAt(
          n++,
          carried
            ? tone.copy(k % 3 === 0 ? husk : fleck).lerp(crumb, 0.52 * noise(k + 5021))
            : tone.copy(crumb).lerp(pale, noise(k + 5021)),
        );
      };
      if (through)
        for (let beat = 0; beat <= 2; beat++) {
          const p = beat + a.motion.phase;
          const groupSize = Math.ceil((atBodyScale ? 28 : 56) * a.load.carried);
          for (let k = 0; k < groupSize; k++) {
            // Small fragments arrive ahead of the example flake. The
            // space behind it carries pieces coming off its rim.
            const turn = p + ((k * 0.618034) % 1) * 0.158;
            const ring = portionRing(turn);
            if (ring.s < 1 || ring.s >= end) continue;
            putCrumb(ring, k, p, true);
          }
        }
      // Other pieces circulate on their side of the gate. Coarse
      // contents get pushed back and residue mixes between pulses.
      if (!atBodyScale)
        for (let k = 0; k < 145; k++) {
          const upstream = k < 45;
          if (!(upstream ? a.load.amountVisible : a.amount > 0)) continue;
          const s = upstream
            ? 5 + (pylorusAt - 15) * noise(k + 91)
            : pylorusAt + 13 + (end - pylorusAt - 19) * noise(k + 11);
          const movement = upstream ? 4.7 : 6.9;
          const turn = time / squeezeSeconds;
          const r = crossSection((s + movement * sin(tau * turn + k * 1.36)) / end);
          putCrumb(r, k + 149, turn, false);
        }
    }
    if (debris.instanceColor) debris.instanceColor.needsUpdate = true;
    instancedEnd(debris, n);
  }
  return {
    group: scene.group,
    follow,
    dispose() {
      patch?.dispose();
      scene.dispose();
      waterPaint.dispose();
      currentPaint.dispose();
    },
    atLiquid(camera, projectedTip) {
      if (aboard && stream.visible && !patch?.group.visible)
        return leaves?.atLiquid(liquid, camera, projectedTip);
    },
    pick(ray) {
      if (patch?.group.visible) return patch.pick(ray);
      // Match the softened grains beside the lens so that a tap can
      // reach the selected tissue or the film beneath a faded fragment.
      const hits = scene.hits(ray).filter((h) => !atWall.value || h.object !== debris || h.distance >= 1.1);
      let hit = hits[0];
      if (leaves?.pinned.visible && leaves.close.material.transparent && hit?.object === leaves.close) {
        // A faint neighbouring leaf can pass in front of the inspection.
        // Give the pinned surface precedence only within its silhouette,
        // never through liquid or an intervening opaque wall.
        const behind = hits.find((h) => h.object !== leaves.close);
        if (behind?.object === leaves.pinned) hit = behind;
      }
      if (hit && hit.object === leaves?.pinned) {
        const part = vessels?.pick(ray, hit.point);
        if (part) return part;
      }
      return hit ? (leaves?.site(hit) ?? hit.object.name) : undefined;
    },
    update(f, dt, _breath, target, opening, elapsed, _late, info) {
      time = info?.portionPhase !== undefined ? info.portionPhase * portionSeconds : (elapsed ?? time + dt);
      const site = info?.lumen ? bendIndex(target) : undefined;
      // Hold the fold and passing meal still while the local circulation runs.
      if (held && held.site === site && held.time === time && held.frame === f) {
        if (info?.atTip && !held.atWall && patch) {
          patch.draw(f, dt, opening, info, elapsed ?? 0, follow);
          scene.group.userData.entryAim = patch.group.userData.entryAim;
          return;
        }
        if (held.atWall && info?.followPortion && !info.atTip && info.wallSeat === site) {
          vessels?.draw(opening, f, time + (info.wallFlow ?? 0), info.tipFlow, true);
          return;
        }
      }
      held = undefined;
      if (patch) patch.group.visible = false;
      const extended = !!info?.followPortion;
      const a = entryAt(f, time, extended);
      // In the outlet close-up carry the wall and stream back into
      // the stomach. Keep the short wave on its own repeating clock.
      const approach = !!info?.atPylorus;
      const upstream = approach ? { ...a, continued: true } : a;
      const downstream = atBodyScale ? { ...a, continued: true } : a;
      for (const g of [wall, lining, ...cuts, liquid]) {
        const end = extended ? 0 : pad * g.columns * 6;
        const start = approach ? 0 : end;
        g.g.setDrawRange(start, g.g.index!.count - start - end);
      }
      ends[0].visible = !extended && !approach;
      ends[1].visible = !extended && !atBodyScale;
      // The wall sits between the eye and the other organs inside
      // the lumen. Refresh the ordinary fade when crossing into section.
      if (aboard !== !!info?.lumen) scene.focus("");
      aboard = !!info?.lumen;
      travel.value = time;
      supply.x = aboard ? a.bile : 0;
      supply.y = aboard ? a.enzymes : 0;
      const observer = aboard ? (info?.atTip ? site : info?.wallSeat) : undefined;
      for (const m of external) m.visible = !aboard;
      const max = aboard ? 0 : opening * 1.32;
      const recut = lastCut !== max;
      lastCut = max;
      const compare = target === "sorting" && !aboard;
      const atDuct = !!orifice && (target === "papilla" || target === "bile" || target === "pancreas");
      scene.focus(
        site !== undefined ? "selected-villus" : target === "villi" ? "folds" : target,
        compare
          ? pieces?.pair
          : atDuct
            ? sharedOpening
            : site !== undefined
              ? backdrop
              : aboard
                ? target === "flake"
                  ? withCrust
                  : passage
                : undefined,
      );
      if (atDuct) {
        // Keep enough of the neighbouring wall and the moving meal to
        // see the point of contact when one contributor is selected.
        currentPaint.color.setHex(0xd7b99d);
        if (orifice) orifice.material.color.setHex(target === "papilla" ? 0xffffff : 0xd5b5a3);
        debris.material.opacity = 0.52;
        debris.material.transparent = true;
        for (const duct of ducts) {
          const selected = target === "papilla" || duct.tube.name === target;
          duct.tube.material.opacity = selected ? 0.98 : 0.24;
          duct.tube.renderOrder = selected ? 5 : 4;
        }
      } else {
        currentPaint.color.setHex(0xffffff);
        if (orifice) orifice.material.color.setHex(0xffffff);
        for (const duct of ducts) duct.tube.renderOrder = 0;
      }
      // Seen from inside, these surfaces also form the entire background.
      // Keep the ring and the two ducts visible as the pale flake passes.
      const atLeaf = site !== undefined;
      // Give the eye a continuous lining. Mute its colour to let the
      // selected object stand out without exposing hidden ducts and
      // adjacent turns of bowel through the wall.
      const lookingThrough = aboard && !!target;
      const quiet = atLeaf || atDuct || lookingThrough;
      mucosa.color.setHex(quiet && target !== "folds" ? 0x96554d : atBodyScale ? 0xc06c5e : 0xe78e75);
      innerRing.color.setHex(quiet && target !== "gate" ? 0x96554d : atBodyScale ? 0xc26c59 : 0xe78e75);
      if (site !== undefined) {
        // Only the neighbouring projections compete with this one.
        // Keep the far lining opaque and the character of the passing meal.
        currentPaint.opacity = a.water ? 0.79 : 0.9;
        currentPaint.depthWrite = true;
        debris.material.opacity = 0.67;
        debris.material.depthWrite = true;
      }
      // Keep the exposed muscle ring continuous around both moving
      // pieces. A uniform fade would erase the opening while bringing
      // the ducts on the far side of the wall into the meal.
      const heldFood = !aboard && (target === "flake" || target === "coarse");
      if (pieces) {
        pieces.coarse.renderOrder = pieces.flake.renderOrder = 0;
      }
      if (compare || heldFood) {
        const amount = smooth(0.28, 0.82, opening);
        mucosa.opacity = 0.28 + amount * (compare ? 0.55 : 0.39);
        innerRing.opacity = 0.37 + 0.59 * amount;
        edge.opacity = 0.45 + amount * 0.5;
        edge.depthWrite = true;
        for (const m of ringEdges) {
          m.opacity = 0.99;
          m.depthWrite = true;
        }
        outside.opacity = 0.13 + 0.13 * amount;
        currentPaint.color.setHex(compare ? 0xdebc8d : 0xcca777);
        currentPaint.opacity = (compare ? 0.89 : 0.47) * (0.45 + 0.55 * amount);
        currentPaint.depthWrite = true;
        debris.material.opacity = compare ? 0.53 : 0.35;
        for (const duct of ducts) duct.tube.material.opacity = 0.116;
        if (heldFood && pieces) {
          const other = target === "coarse" ? pieces.flake : pieces.coarse;
          other.material.opacity = 0.64;
          other.renderOrder = 2;
        }
      }
      if (lookingThrough && !atDuct && !atLeaf && target !== "portion") {
        currentPaint.color.setHex(0xcea677);
        currentPaint.opacity = a.water ? 0.52 : 0.76;
        currentPaint.depthWrite = true;
        debris.material.opacity = target === "flake" ? 0.56 : 0.33;
        if (orifice) orifice.material.color.setHex(0xbe9785);
        for (const duct of ducts) duct.tube.material.opacity = 0.54;
      }
      // The selected pancreatic duct runs through the shell.
      shell.opacity = target ? (target === "pancreas" ? 0.2 : 0.053) : 0.72 - 0.49 * opening;
      for (const d of ducts) d.light.seek(time, d === ducts[0] ? a.bile : a.enzymes, 1.35);
      stream.material = a.water ? waterPaint : currentPaint;
      if (a.water) {
        waterPaint.transparent = currentPaint.transparent;
        waterPaint.opacity = currentPaint.opacity;
        waterPaint.depthWrite = currentPaint.depthWrite;
      }
      stream.visible = a.load.amountVisible || a.amount > 0.01;
      for (let i = 0; i <= count; i++) {
        const r = rows[i],
          h = passing(r, r.s < pylorusAt ? upstream : downstream);
        if (atBodyScale && r.s < 23) {
          // Tuck the near cap under the atlas stomach. The moving gate
          // itself is clear of the overlap.
          const inset = 1 - 0.34 * smooth(23, 0, r.s);
          h.inside *= inset;
          h.outside *= inset;
          h.fluid *= inset;
        }
        // Leave the wall behind the duct opening attached to the cut.
        const gap =
          max *
          (0.91 + 0.078 * sin(0.118 * r.s)) *
          (1 - (atBodyScale ? 0 : 0.35) * bump((r.s - papillaAt) / 10));

        for (let j = 0; j <= wall.columns; j++) {
          if (recut)
            wallSection(wall, r, i, j, gap + ((tau - 2 * gap) * j) / wall.columns, outsideForm, false);
          const k = 5 * (i * (wall.columns + 1) + j);
          const radius = h.outside + outsideForm[k + 2];
          put(wall, i, j, r, radius * outsideForm[k], radius * outsideForm[k + 1]);
        }
        for (let j = 0; j <= lining.columns; j++) {
          if (recut)
            wallSection(lining, r, i, j, gap + ((tau - 2 * gap) * j) / lining.columns, insideForm, true);
          const k = 5 * (i * (lining.columns + 1) + j);
          const w = insideForm[k],
            z = insideForm[k + 1];
          const inner = h.inside * insideForm[k + 3] + insideForm[k + 4];
          put(lining, i, j, r, inner * w, inner * z);
          if (j !== 0 && j !== lining.columns && i !== pad && i !== last) continue;
          const base = h.outside + insideForm[k + 2];
          const fill = (g: Grid, u: number, v: number, s: number) => {
            const radius = inner + s * (base - inner);
            put(g, u, v, r, radius * w, radius * z);
            if (!recut) return;
            const hue =
              s < 0.12 ? lip : s < 0.35 ? cut : s < 0.46 ? fat : s < 0.8 ? layer : s < 0.95 ? lip : cut;
            const c = 0.84 + 0.084 * cos(r.s * 0.61 + s * 19) + 0.053 * sin(1.57 * r.s + 13 * s);
            g.color.setXYZ(u * (g.columns + 1) + v, c * hue.r, c * hue.g, c * hue.b);
          };
          if (j === 0 || j === lining.columns) {
            const g = cuts[j === 0 ? 0 : 1];
            for (let v = 0; v <= g.columns; v++) fill(g, i, v, v / g.columns);
          }
          if (i === pad || i === last) {
            const g = caps[i === pad ? 0 : 1];
            for (let u = 0; u <= g.rows; u++) fill(g, u, j, u / g.rows);
          }
        }
        if (stream.visible) contents(i, r, a, h);
      }
      for (const g of [wall, lining, ...cuts, ...caps]) g.finish();
      if (stream.visible) liquid.finish();
      particles(a);
      pieces?.(a, aboard, upstream);
      arrivals?.(a);
      const row =
        observer === undefined ? undefined : rows[Math.floor(bendRoot(observer) / (lining.columns + 1))];
      // In the side view the food moves past us. Keep the detailed
      // neighbourhood rooted at the lip throughout the replay.
      const lead = info?.atOpening ? rows[anchor].s : portionRing(time / squeezeSeconds).s;
      const angle = leaves?.move(row?.s ?? lead, aboard, site, observer);
      if (row && !angle) leaves?.move(lead, aboard, site);
      const closeWall = !!(angle && leaves?.pinned.visible && !info?.atTip);
      atWall.value = closeWall;
      if (closeWall) {
        debris.material.transparent = true;
        debris.material.depthWrite = false;
      }
      // Replay circulation against the same wave, wet edge and lining.
      vessels?.draw(closeWall ? opening : 0, f, time + (info?.wallFlow ?? 0), info?.tipFlow, closeWall);
      if (closeWall && extended && site !== undefined && observer === site)
        held = { site, time, frame: f, atWall: true };
      if (closeWall && stream.visible && leaves) inverseTip.copy(leaves.pinned.matrix).invert();
      else inverseTip.elements[15] = 0;
      const band = film?.(
        angle && !info?.atTip && observer !== undefined
          ? Math.floor(bendRoot(observer) / (lining.columns + 1))
          : undefined,
        time,
        inverseTip,
      );
      scene.group.userData.contact = wash?.(
        closeWall && stream.visible && site !== undefined ? bendRoot(site) : undefined,
        band,
      );
      turn?.(a, aboard, false, info?.atOpening, angle && row ? besideVillus(a, row, angle) : undefined);
      if (leaves && lookingThrough && target !== "villi" && target !== "folds" && !atLeaf) {
        leaves.leaves.material.depthWrite = true;
        leaves.leaves.material.opacity = 1;
        leaves.leaves.material.color.setHex(0xe3ada0);
      }
      secretion(a);
      if (info?.atTip && leaves?.pinned.visible && site !== undefined) {
        if (!patch) {
          patch = bendVillus(leaves, lining);
          scene.group.add(patch.group);
        }
        turn?.(a, true, true);
        patch.group.visible = true;
        patch.fit(site);
        patch.draw(f, dt, opening, info, elapsed ?? 0, follow);
        scene.group.userData.entryAim = patch.group.userData.entryAim;
        held = { site, time, frame: f };
      }
    },
  };
}
