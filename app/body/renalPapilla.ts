import * as T from "three";
import type { Section } from "./cells";
import { sheet, tissue, sin, cos, pi, smooth, v3 } from "./tissue";
import { ductLumen, ductSize, collectingFlow } from "./nephronDuct";
import { tintAt, tintOn } from "./filtrate";
import type { waterState } from "./water";

// In this unfolded section the terminal duct is enlarged relative to
// the receiving cup. Its last ring and the start of the wash use one
// frame on a continuous path, so rolling the view reveals no air gap.
export const mouthAt = 0.9;

function surface(tip: boolean) {
  const paint = tissue(tip ? 0xd17d62 : 0xd27a6b, "mucosa", 0.32, 1.06, 0.087);
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => (tip ? "papillary-rays" : "calyx-lining");
  paint.onBeforeCompile = (s, r) => {
    base.call(paint, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    #include <roughnessmap_fragment>
    float a=surfaceUV.y*6.283185;
    float ray=surfaceUV.x;
    float band=sin(a*17.+1.3*medium+sin(a*4.-ray*6.)+.28*sin(ray*21.));
    float stripe=sin(a*39.+band*.81+1.72*pores+1.7*medium);
    float grain=.62*band+.38*stripe;
    ${
      tip
        ? `
     diffuseColor.rgb*=1.+.15*grain;
     diffuseColor.rgb+=vec3(.096,.054,.037)*smoothstep(.27,.84,grain);
     bumpHeight+=.22*grain;
     // Neighboring duct mouths on the underside of the papilla.
     float around=fract(surfaceUV.y*13.+.16*cos(4.*a)+.29)-.5;
     float pit=length(vec2(around,(ray-.478)*3.3+.052*sin(6.*a)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.50,.31),.69*(1.-smoothstep(.20,.28,pit)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.137,.024,.010),1.-smoothstep(.134,.187,pit));
     bumpHeight+=.37*exp(-840.*pow(abs(pit-.20),2.))-1.45*(1.-smoothstep(.11,.188,pit));
    `
        : `
     float branch=1.-smoothstep(.015,.054,abs(tissueField(posLocal*.096+.115*medium)-.48));
     diffuseColor.rgb*=1.+.086*grain;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.009,.019),.41*branch);
     bumpHeight+=.112*grain-.15*branch;
    `
    }
    `,
    );
  };
  return paint;
}

// Sweep a closed thickness profile about the same local axis as the
// example duct. The exposed ends are real selectable faces.
function lining(scene: Section, tip: boolean, center: T.Vector3) {
  const tag = tip ? "papilla" : "calyx";
  const material = surface(tip);
  const profile = tip
    ? [
        [11.2, 24],
        [13, 21],
        [14.4, 15],
        [15.3, 10],
        [14.2, 5],
        [11.9, 0.03],
        [9.8, -0.3],
        [7.2, -0.28],
        [6.42, -0.04],
        [8, 2],
        [9.5, 7],
        [10.1, 16],
        [10.4, 23.7],
        [11.2, 24],
      ]
    : [
        [17.4, 14],
        [19.3, 16],
        [21.1, 13],
        [21.6, 5.7],
        [21.4, -1],
        [19, -7],
        [13.4, -12.2],
        [10, -18],
        [9.7, -25],
        [7, -25],
        [6.8, -21],
        [7.1, -17.8],
        [10.6, -11.7],
        [16.7, -5.1],
        [18.2, 2],
        [18.1, 8.8],
        [17.4, 14],
      ];
  const curve = new T.CatmullRomCurve3(profile.map(([r, y]) => v3(r, y, 0)));
  const rows = (profile.length - 1) * 6,
    around = 90,
    rims = 14;
  const arc = sheet(rows, around);
  const part = scene.add(tag, new T.Mesh(arc.g, material));
  const face = tissue(tip ? 0xf3a46b : 0xee9a78, "edge", 0.38, 1.18);
  if (tip) {
    const base = face.onBeforeCompile;
    face.customProgramCacheKey = () => "papilla-cut";
    face.onBeforeCompile = (s, r) => {
      base.call(face, s, r);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
       #include <roughnessmap_fragment>
       // The cut exposes neighboring lengthwise lumina. Only the
       // enlarged central duct carries the illustrated band.
       float t=surfaceUV.x,v=surfaceUV.y;
       float lane=v+.023*sin(12.*t+1.4*medium)+.024*(pores-.5);
       float split=.168*(1.-smoothstep(.27,.62,t));
       float dist=min(abs(lane-.63),abs(abs(lane-.314)-split));
       float taper=smoothstep(.093,.38,t)*(1.-smoothstep(.83,.966,t));
       float rim=taper*(1.-smoothstep(.075,.112,dist));
       float inner=taper*(1.-smoothstep(.031,.062,dist));
       float nuclei=smoothstep(.8,.975,sin(164.*t+10.*v+3.6*medium+3.*pores));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.59,.35),rim*.83);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.041,.05),rim*nuclei*.7);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.125,.035),inner);
       bumpHeight+=.45*rim-.7*inner-.14*nuclei;
     `,
      );
    };
  }
  const cuts = [-1, 1].map((sign) => {
    const lip = sheet(rows, rims);
    const piece = scene.add(tag, new T.Mesh(lip.g, face));
    return { lip, sign, piece };
  });
  const spine = Array.from({ length: rows + 1 }, (_, i) => curve.getPoint(i / rows));
  let last = -1;
  function shape(open: number) {
    const angle = 1.09 * open;
    if (last === angle) return;
    last = angle;
    for (let i = 0; i <= rows; i++) {
      const { x: r, y } = spine[i];
      const top = i / rows;
      const fold = tip ? 0.22 : 0.46;
      const under = tip ? smooth(0.1, 0.6, top) : 1 - smooth(0.04, 0.82, top);
      const radius = (theta: number) =>
        r +
        fold *
          (0.87 * cos(7 * theta + 0.111 * y) +
            0.51 * sin(4 * theta - 0.14 * y) +
            0.36 * sin(14 * theta + 0.25 * y));
      for (let j = 0; j <= around; j++) {
        const theta = angle + ((2 * pi - 2 * angle) * j) / around;
        const k = i * (around + 1) + j;
        const a = radius(theta);
        arc.points.setXYZ(
          k,
          center.x + a * sin(theta) + 0.02 * y,
          center.y + y + fold * sin(theta * 5 + 0.09 * r),
          center.z + a * cos(theta),
        );
        const c = 0.79 + 0.22 * under + 0.076 * cos(11 * theta + sin(y * 0.38));
        arc.color.setXYZ(k, c, c * 0.98, c * 0.92);
        arc.g.getAttribute("uv").setXY(k, top, theta / (2 * pi));
      }
    }
    arc.g.getAttribute("uv").needsUpdate = true;
    arc.finish();
    for (const { lip, sign, piece } of cuts) {
      piece.visible = angle > 0.01;
      if (!piece.visible) continue;
      // Bridge the exposed radial profile to its inner surface.
      const split = 8 * 6;
      const column = sign === 1 ? 0 : around;
      for (let i = 0; i <= rows; i++) {
        const start = (i / rows) * split;
        const end = rows - (i / rows) * (rows - split);
        const point = (row: number) => {
          const k = Math.floor(row),
            p = arc.points;
          const at = (j: number) => v3().fromBufferAttribute(p, j * (around + 1) + column);
          return at(k).lerp(at(Math.min(k + 1, rows)), row - k);
        };
        const a = point(start),
          b = point(end);
        for (let j = 0; j <= rims; j++) {
          const v = j / rims,
            k = i * (rims + 1) + j;
          lip.points.setXYZ(
            k,
            T.MathUtils.lerp(a.x, b.x, v),
            T.MathUtils.lerp(a.y, b.y, v),
            T.MathUtils.lerp(a.z, b.z, v) + 0.38 * sin(pi * v) * sin((pi * i) / rows),
          );
          const c = 0.82 + 0.12 * cos(v * 15 + 0.62 * sin(i * 0.5));
          lip.color.setXYZ(k, c, c * 0.98, c * 0.87);
        }
      }
      lip.finish();
    }
  }
  return { part, shape };
}

export function renalPapilla(scene: Section, path: T.CatmullRomCurve3) {
  const tip = path.getPoint(mouthAt),
    disk = lining(scene, true, tip),
    cup = lining(scene, false, tip);
  const fluid = sheet(53, 24);
  const tracer = { value: -1 };
  const stream = collectingFlow(tracer);
  const paint = stream.paint,
    base = paint.onBeforeCompile;
  const span = (1 - tintAt(mouthAt, true)).toFixed(8);
  paint.customProgramCacheKey = () => "renal-collection";
  paint.onBeforeCompile = (s, r) => {
    base.call(paint, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      // Lines widen into little eddies as the duct opens into the cup.
      float u=clamp(1.+(arrival-1.)/${span},0.,1.);
      float eddy=tissueField(vec3(cos(turn),sin(turn),u*3.1-flowTime*.61)+.38*medium);
      float trail=sin(7.*turn+eddy*4.6+u*6.+sin(turn*2.+u*19.-flowTime*4.));
      float wave=sin(u*17.-flowTime*6.+2.04*eddy+1.65*trail);
      float flicker=pow(.5+.5*cos(turn*12.+.75*wave+1.7*trail),5.);
      float d=(filtratePhase-arrival)/${span}+.096*(eddy-.52)+.037*trail;
      float crest=smoothstep(-.13,.04,d)*(1.-smoothstep(.12,.71,d))*step(.0,filtratePhase);
      vec3 amber=mix(vec3(.27,.07,.013),vec3(.86,.41,.055),.42*flowAmount+.31*eddy+.16*wave+.12);
      vec3 collected=mix(vec3(.062,.035,.027),amber,.18+.82*core)+
        vec3(1.,.84,.55)*(.47*skim+.21*flicker+crest*(.61+.31*trail)*(.14+.86*core));
      outgoingLight=mix(outgoingLight,collected,smoothstep(.003,.285,u));
      #include <opaque_fragment>
    `,
    );
  };
  const liquid = scene.add("calyx", new T.Mesh(fluid.g, paint));
  const along = path.getLengths((path.points.length - 1) * 12),
    total = along[along.length - 1];
  tintOn(fluid.g, (i) =>
    tintAt(mouthAt + ((1 - mouthAt) * Math.floor(i / (fluid.columns + 1))) / fluid.rows, true),
  );
  const points = Array.from({ length: fluid.rows + 1 }, (_, i) => {
    const u = i / fluid.rows,
      t = mouthAt + u * (1 - mouthAt);
    const p = path.getPoint(t),
      d = path.getTangent(t);
    return { u, p, left: v3(-d.y, d.x, 0).normalize() };
  });
  let last = -1;
  return (state: ReturnType<typeof waterState>, cut: number, phase: number | undefined, dt: number) => {
    const opening = smooth(0.81, 0.99, cut);
    disk.shape(opening);
    cup.shape(opening);
    tracer.value = state.leaving > 0 && state.filtered > 0 ? (phase ?? -1) : -1;
    stream.advance(dt, phase, state.outflow);
    liquid.visible = state.leaving > 0;
    if (!liquid.visible || last === state.outflow) return;
    last = state.outflow;
    const lastRing = mouthAt * (path.points.length - 1);
    const r0 = ductSize(lastRing) * (ductLumen(lastRing) - 0.016) * (0.83 + 0.17 * last);
    for (let i = 0; i <= fluid.rows; i++) {
      const { u, p, left } = points[i];
      const widen = smooth(0.01, 0.33, u) * (1 - smooth(0.32, 0.77, u));
      const r = r0 + (6.25 - r0) * smooth(0.27, 0.72, u) + widen * (6.4 + 1.85 * last);
      for (let j = 0; j <= fluid.columns; j++) {
        const a = (j * 2 * pi) / fluid.columns,
          k = i * (fluid.columns + 1) + j;
        const b = r * (1 + 0.071 * sin(pi * u) * cos(6 * a + 5 * u));
        fluid.points.setXYZ(
          k,
          p.x + left.x * b * sin(a),
          p.y + left.y * b * sin(a),
          p.z + r0 * cos(a) + 0.48 * widen * sin(3 * a),
        );
        const m = (mouthAt + u * (1 - mouthAt)) * (along.length - 1),
          n = Math.floor(m);
        fluid.g
          .getAttribute("uv")
          .setXY(k, T.MathUtils.lerp(along[n], along[n + 1] ?? along[n], m - n) / total, j / fluid.columns);
      }
    }
    fluid.finish();
  };
}
