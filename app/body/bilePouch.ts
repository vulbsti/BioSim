import * as T from "three";
import { sacSection, sacLevel, blend } from "./gallbladderProfile";
import { diorama, tissue, sheet, pi, v3, sin, cos, smooth, sat, type InteriorScene } from "./tissue";
import { passageEye } from "./insideBend";
import { ductState } from "./biliary";

// A few offset shelves, irregular and only partway round the duct.
// In this example no single winding partition crosses the lumen.
const shelves = [
  [-10.27, 0.95, 0.37, 0.51],
  [-8.91, 4.25, 0.31, 0.18],
  [-7.45, 2.7, 0.62, 0.53],
  [-5.64, -0.36, 0.54, -0.53],
  [-4.3, 3.71, 0.35, 0.26],
  [-2.24, 1.46, 0.56, 0.43],
  [-0.64, 4.15, 0.42, 0.48],
  [1.76, 2.36, 0.23, -0.35],
  [3.17, 6.9, 0.39, 0.37],
];
function leaf(h: number, a: number) {
  let r = 0;
  for (const [level, side, width, tilt] of shelves) {
    if (Math.abs(h - level) > 1.41) continue;
    const u = a - side;
    const extent = smooth(-0.36, 0.86, cos(u) + 0.094 * sin(3 * u + 0.1 * h));
    const delta = h - level - tilt * sin(u) - 0.058 * cos(4 * u);
    const x = delta / (width * 0.54);
    r += extent * Math.exp(-x * x);
  }
  return r;
}
function ring(h: number) {
  const q = sacSection(h);
  const yaw = 1.493 * smooth(0.94, -3.34, h);
  const across = sin(yaw),
    vertical = cos(yaw),
    neck = 1 - smooth(1, 6, h);
  const center = v3(q[1], q[2], q[3]);
  function profile(alpha: number) {
    const u = (alpha * 8) / pi + 32;
    const k = Math.floor(u),
      s = u - k;
    const r = Math.max(
      0.016,
      blend(q[4 + ((k - 1) % 16)], q[4 + (k % 16)], q[4 + ((k + 1) % 16)], q[4 + ((k + 2) % 16)], s),
    );
    const a = alpha + 0.117 * cos(0.67 * h + sin(alpha * 3)) + 0.095 * sin(2 * alpha + 0.46 * h);
    const radius = r * (1 + 0.0065 * sin(a * 12 + h * 1.77) + 0.004 * cos(21 * a - 0.65 * h));
    const height = Math.min(1.43, radius * 0.26) * smooth(59.61, 58.5, h);
    const wall = Math.min(radius * 0.25, 0.285 + 0.93 * smooth(0.5, 16, h));
    // Mucosal folds divide a network of shallow recesses. Vary
    // their orientation as the surface narrows toward the outlet.
    const column = cos(a * 6 + 0.7 * sin(3 * a + 0.63 * h) + 0.94 * sin(0.64 * h + a));
    const series = 1.51 * h + 1.53 * sin(2 * a - 0.34 * h) + 0.73 * column;
    const edge =
      1 - smooth(0.05, 0.82, Math.abs(cos(series) + column + 0.51 * sin(3.1 * h + 3 * a + 0.6 * column)));
    const small =
      1 - smooth(0.051, 0.935, Math.abs(cos(9 * a - 0.6 * h + 0.88 * column) + sin(1.071 * series + 0.4)));
    const relief = 1 - (1 - edge) * (1 - 0.76 * small);
    const lip = neck > 0 ? leaf(h, alpha) : 0;
    const pitch =
      (1 - neck) * (0.123 + 0.88 * relief + 0.106 * sin(h * 2.34 + 9 * a) + 0.111 * cos(16 * a - 2.59 * h)) +
      neck *
        (0.091 +
          1.52 * lip +
          0.087 * sin(6 * a + 4.77 * h + cos(7 * h)) +
          0.065 * cos(3 * h - 5 * a) +
          0.088 * edge);
    const depth = Math.min(radius * (0.29 + 0.114 * neck), height * Math.max(0.035, pitch));
    const dir = v3(across * cos(alpha), vertical * cos(alpha), sin(alpha));
    const pos = (v: number, w = 0) =>
      dir
        .clone()
        .multiplyScalar(radius - v * wall - w * depth)
        .add(center);
    return { pos, edge: relief, pitch };
  }
  return { profile, center };
}
// Move the observer inside the same closing surface, with shorter
// steps in the narrow turn. The distance scale is illustrative.
function throughPouch(phase: number, scale: number) {
  const h = sacLevel(phase);
  const neck = ring(0).center;
  const center = (k: number) => {
    const p = ring(k).center;
    return p.lerp(neck, (1 - scale) * smooth(-3.096, 0, k));
  };
  const radius = 1.13 + 1.08 * smooth(-7, -11, h) + 5.1 * smooth(2, 20, h) + 3.21 * smooth(14, 40, h);
  const half = radius * 0.4;
  const middle = center(h);
  const eye = middle
    .clone()
    .multiplyScalar(0.68)
    .addScaledVector(center(h + half), 0.16)
    .addScaledVector(center(h - half), 0.16);
  const ahead = center(h - radius).lerp(center(h - 0.43 * radius), 0.28);
  ahead.lerp(v3(31.98, -11.69, -10.33), smooth(-8, -11.1, h));
  const back = eye.clone().sub(ahead).normalize();
  const right = v3(0, 0, 1).cross(back).normalize();
  const up = back.clone().cross(right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert();
  return { frame, eye, radius, h };
}

// The folds are seen through bile. Modulate their wet highlights with
// the current and attenuate the far wall with a yellow-green tint.
function wetLining(lo: number, hi: number, film: Film) {
  const m = tissue(0xc67947, "edge", 0.298, 1.02, 0.058);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "wet-pouch";
  m.onBeforeCompile = (s, r) => {
    base(s, r);
    s.uniforms.bileView = film.radius;
    s.uniforms.bileFlow = film.discharge;
    s.uniforms.bileTime = film.time;
    s.uniforms.ductSpan = { value: new T.Vector2(lo, hi) };
    s.fragmentShader =
      "uniform float bileView,bileFlow,bileTime;uniform vec2 ductSpan;\n" +
      s.fragmentShader
        .replace(
          "float bumpHeight=.4*medium+.7*pores+.35*speck;",
          `
        float bumpHeight=.4*medium+.7*pores+.35*speck;
        if(bileView>0.){
          float z=mix(ductSpan.x,ductSpan.y,surfaceUV.y);
          float u=smoothstep(2.,17.,z);
          vec3 span=posLocal*mix(19.,3.4,u);
          float stain=tissueField(span*.59+medium);
          float cell=tissueField(span*3.1+.51*stain);
          float fine=tissueField(span*13.);
          float crease=tissueField(span*1.1+.36*cell);
          float mesh=1.-smoothstep(.002,.042,abs(stain-.46+cell*.049));
          diffuseColor.rgb*=.95+.52*(cell-.5)+.17*(fine-.5)+.62*(stain-.5);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.031,.021),mesh*.21);
          diffuseColor.rgb+=vec3(.072,.073,.035)*smoothstep(.45,.72,crease);
          bumpHeight=(.36*stain+.27*crease+.13*cell+.033*fine)*mix(.084,.296,u);
        }
     `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      if (bileView>0.) {
        float h=mix(ductSpan.x,ductSpan.y,surfaceUV.y);
        float ax=6.283185307*surfaceUV.x;
        float travel=h+mix(.186,1.,smoothstep(.5,24.,h))*bileTime;
        float scatter=clamp(.82*length(vViewPosition)/(bileView+.39),0.,6.);
        float wave=sin(ax*3.+.53*h+.8*sin(.85*travel));
        vec3 q=vec3(cos(ax),sin(ax),mix(.97,.195,smoothstep(.5,18.,h))*travel);
        float vein=tissueField(7.*q+.22*wave);
        float veinlet=tissueField(18.*q+.31*vein);
        float slip=1.-smoothstep(.012,.108,abs(vein+.31*veinlet-.685));
        float wash=.28+.72*(.66*vein+.34*veinlet);
        float gloss=pow(max(0.,dot(normal,normalize(vec3(-.34,.23,1.)))),36.);
        outgoingLight=outgoingLight*vec3(.73,1.05,.63)*(.71+.41*wash)
           +vec3(.69,.63,.29)*gloss*(.36+.56*wash)
           +vec3(.056,.074,.024)*slip*bileFlow*wash*.21;
        vec3 haze=vec3(.032,.042,.0023)*(.86+.17*vein+.064*wave);
        outgoingLight=mix(haze,outgoingLight,exp(-.27*scatter*scatter));
      }
      #include <opaque_fragment>
      `,
        );
  };
  return m;
}

function panel(
  d: ReturnType<typeof diorama>,
  name: string,
  g: ReturnType<typeof sheet>,
  m: T.MeshStandardMaterial,
) {
  const mesh = d.add(name, new T.Mesh(g.g, m));
  return { mesh, m, g };
}

type Film = { radius: { value: number }; time: { value: number }; discharge: { value: number } };

// Illustrate small vessels on the outer coat. The same angles are
// exposed at every depth, so the network stays on the wall as it opens.
function coat(lo: number, hi: number) {
  const m = tissue(0x78995c, "edge", 0.26, 0.95, 0.052);
  if (lo < 0) return m;
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "pouch-coat";
  m.onBeforeCompile = (s, r) => {
    base(s, r);
    s.uniforms.pouchSpan = { value: new T.Vector2(lo, hi) };
    s.fragmentShader =
      "uniform vec2 pouchSpan;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      float h=mix(pouchSpan.x,pouchSpan.y,surfaceUV.x);
      float a=6.2831853*surfaceUV.y;
      float w=.81+.28*sin(.179*h)+.044*sin(.931*h)+.017*sin(2.53*h)+.19*sin(.051*h);
      float radius=mix(3.,12.,smoothstep(5.,36.,h));
      float row=radius*2.*sin(.5*(a-w))+.068*(pores-.5);
      float line=abs(row);
      float vessels=1.-smoothstep(.034,.232,line+.0014*h);
      float shadow=1.-smoothstep(.134,.49,line);
      for(int i=0;i<8;i++){
        float t=float(i);
        float u=h-8.-t*5.1-1.23*cos(4.*t);
        float len=8.54+4.*cos(t*4.);
        float side=mod(t,2.)*2.-1.;
        float branch=side*row-(.28+.73*abs(cos(5.24*t)))*u-.22*sin(1.124*u)-.148*sin(4.*u)-.089*pores;
        float fork=branch+(.832-.19*cos(3.*t))*(u-3.)+.17*sin(3.*u);
        float d=min(abs(branch),u>3.?abs(fork)+.031:20.);
        float fade=smoothstep(-.1,.6,u)*(1.-smoothstep(.48*len,len,u));
        vessels+=fade*(1.-smoothstep(.008,.19,d));
        shadow+=fade*(1.-smoothstep(.094,.38,d));
      }
      float extent=smoothstep(1.,9.,h)*(1.-smoothstep(46.,58.,h));
      diffuseColor.rgb*=1.-.22*extent*min(1.,shadow);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.298,.039,.031),.625*extent*min(1.,vessels));
    `,
      );
  };
  return m;
}
function bileSurface(lo: number, hi: number, film: Film) {
  const m = tissue(0x87ab28, "fluid", 0.154, 1.36, 0.016);
  m.vertexColors = true;
  m.transparent = true;
  m.opacity = 0.86;
  m.depthWrite = false;
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => "gallbladder-bile";
  m.onBeforeCompile = (s, r) => {
    base(s, r);
    s.uniforms.pouchTime = film.time;
    s.uniforms.pouchFlow = film.discharge;
    s.uniforms.pouchSpan = { value: new T.Vector2(lo, hi) };
    s.fragmentShader =
      "uniform float pouchTime,pouchFlow;uniform vec2 pouchSpan;\n" +
      s.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      #include <roughnessmap_fragment>
      float h=mix(pouchSpan.x,pouchSpan.y,surfaceUV.x);
      float movingAlong=h+pouchTime;
      float across=surfaceUV.y;
      float wake=.053*sin(.35*movingAlong+sin(13.*across))+.029*cos(.46*h+sin(pouchTime*.25));
      float ripple=tissueField(vec3(movingAlong*.086,7.*(across+wake),h*.033+.026*pouchTime));
      float grain=tissueField(vec3(movingAlong*.174+1.31*ripple,19.*(across+wake),h*.076+.6*ripple));
      float stream=smoothstep(.31,.79,ripple+.16*grain-.08);
      float edge=pow(abs(across*2.-1.),6.);
      float amber=edge+.22*grain+.355*stream+.071*sin(h*.36);
      float veil=(1.-smoothstep(.015,.045,abs(grain-.57)))*stream;
      diffuseColor.rgb=mix(vec3(.058,.099,.003),vec3(.24,.29,.014),smoothstep(.1,.95,amber));
      diffuseColor.rgb+=vec3(.27,.22,.012)*(.31*edge+pouchFlow*(.44*stream+.48*veil));
      diffuseColor.a*=.971+.077*stream;
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      float sheen=max(0.,dot(normal,normalize(vec3(-.23,.27,1.))));
      outgoingLight=.405*outgoingLight+.307*diffuseColor.rgb+
        vec3(.13,.126,.058)*(pow(sheen,59.)+.33*pow(sheen,19.))*(.38+.62*stream);
      #include <opaque_fragment>
    `,
        );
  };
  return m;
}

const slices = 244;
// FJ3079 at the join, in the same local coordinates as the sac.
// Connect the inner rim of the cystic duct to a side opening. Extend
// the lining in both directions past the junction, so that looking
// either way reveals the lining of the shared passage.
function meeting(d: ReturnType<typeof diorama>, film: Film) {
  const turn = 18,
    flare = 36,
    ends = 77;
  const count = turn + flare + ends;
  const panelMesh = panel(d, "common", sheet(slices, count), wetLining(-18, -8, film));
  // Centres of successive atlas sections. The leading bend is
  // shortened where the duct continues upstream into the liver.
  const course = new T.CatmullRomCurve3([
    v3(35.4, 1.78, 11.86),
    v3(33.62, -0.7, 9.14),
    v3(31.67, -3.77, 5.42),
    v3(32.38, -7.89, -0.05),
    v3(32.56, -10.9, -6.23),
    v3(31.42, -12.14, -12.96),
    v3(29.84, -12.9, -19.77),
    v3(28.5, -14.24, -26.16),
    v3(27.32, -16.31, -31.91),
    v3(25.86, -18.92, -36.71),
    v3(23.55, -21.74, -40.33),
    v3(20.27, -24.66, -42.76),
  ]);
  const at = (z: number, a: number) => {
    const t = sat((4 + z / 6.8) / 11);
    const tangent = course.getTangent(t);
    const x = tangent
      .clone()
      .cross(v3(0, 1, 0))
      .normalize();
    const y = x.clone().cross(tangent);
    const r =
      1.84 +
      0.082 * sin(5 * a + 0.42 * z + 0.8 * sin(a + 0.84 * z)) +
      0.037 * cos(13 * a - 0.86 * z) +
      0.022 * sin(2 * z);
    return course
      .getPoint(t)
      .addScaledVector(x, r * sin(a))
      .addScaledVector(y, r * cos(a));
  };
  const down = course.getTangent(4 / 11);
  const across = down
    .clone()
    .cross(v3(0, 1, 0))
    .normalize();
  const side = across.clone().cross(down);
  const collar = ring(-8);
  const { points, color } = panelMesh.g;
  for (let j = 0; j <= slices; j++) {
    const a = Math.PI * 0.5 + (2 * pi * j) / slices;
    const fold = collar.profile(a);
    const start = fold.pos(1, 0.759);
    const h = -1.24 * sin(a);
    const offset = -0.153 + 0.423 * cos(a);
    const end = at(h, offset);
    const first = start.clone().add(v3(0.06, -0.86, -0.54));
    const last = end
      .clone()
      .addScaledVector(side, 0.28)
      .addScaledVector(down, 0.11 * sin(a))
      .addScaledVector(across, -0.13 * cos(a));
    const approach = new T.CubicBezierCurve3(start, first, last, end);
    // Four matching sides in the unrolled cylinder. The left and
    // right edges meet on the far side, opposite the new opening.
    const top = j <= 30 || j >= 214;
    const bottom = j >= 92 && j <= 152;
    const wrap = top || bottom;
    const bound = top ? -6 : bottom ? 6 : j < 92 ? -6 + (12 * (j - 30)) / 62 : 6 - (12 * (j - 152)) / 62;
    const angle = top
      ? (pi * (j <= 30 ? -j : 244 - j)) / 30
      : bottom
        ? (pi * (j - 122)) / 30
        : j < 92
          ? -pi
          : pi;
    for (let i = 0; i <= count; i++) {
      const k = j * (count + 1) + i;
      const t = sat((i - turn) / flare);
      const remain = wrap ? Math.max(0, i - turn - flare) / ends : 0;
      const z = h + (bound - h) * t + (bound > 0 ? 41 : -21) * remain * remain;
      const theta = offset + (angle - offset) * t;
      const p = i <= turn ? approach.getPoint(i / turn) : at(z, theta);
      points.setXYZ(k, p.x, p.y, p.z);
      const tone = 0.52 + 0.078 * sin(z * 1.69 + 3 * theta) + 0.036 * sin(14 * theta - z * 0.39);
      color.setXYZ(k, tone * 0.63, tone * (1.12 + 0.29 * smooth(2, -6, z)), tone * 0.62);
    }
  }
  panelMesh.g.g.computeVertexNormals();
  return panelMesh.mesh;
}

function layers(
  d: ReturnType<typeof diorama>,
  lo: number,
  hi: number,
  count: number,
  id: string,
  film: Film,
) {
  const lining = id === "wall" ? "folds" : id;
  // Number triangles around the circumference first. Moving the cut
  // only changes the visible range of a pair of retained surfaces.

  const skin = panel(d, id, sheet(slices, count), coat(lo, hi));
  const inside = panel(d, lining, sheet(slices, count), wetLining(lo, hi, film));
  const sides = [0, 1].map(() =>
    panel(d, id, sheet(count, 10), tissue(0xb2694f, "edge", 0.344, 1.61, 0.073)),
  );
  const fluid = panel(d, id === "wall" ? "bile" : id, sheet(count, 38), bileSurface(lo, hi, film));
  const rows = Array.from({ length: count + 1 }, (_, i) => ring(lo + ((hi - lo) * i) / count));
  const sheets = [...sides, fluid];
  fluid.mesh.renderOrder = 3;
  const neckEnd = rows.at(-1)!.center;
  const change = inside.g.points.clone();
  const collar = id === "cystic" ? skin.g.points.clone() : undefined;
  for (let i = 0; i <= count; i++) {
    const p = rows[i],
      h = lo + ((hi - lo) * i) / count;
    for (let j = 0; j <= slices; j++) {
      const a = pi * 0.5 + (2 * pi * j) / slices,
        k = j * (count + 1) + i;
      const f = p.profile(a),
        outer = f.pos(0),
        inner = f.pos(1, 0.759);
      const contracted =
        id === "cystic"
          ? inner.clone().lerp(neckEnd, smooth(0.742, 1, i / count))
          : f.pos(1, 0.759 + 0.873 * smooth(0, 3, h));
      change.setXYZ(k, contracted.x, contracted.y, contracted.z);
      if (collar) {
        const close = outer.clone().lerp(neckEnd, smooth(0.742, 1, i / count));
        collar.setXYZ(k, close.x, close.y, close.z);
      }
      skin.g.points.setXYZ(k, outer.x, outer.y, outer.z);
      inside.g.points.setXYZ(k, inner.x, inner.y, inner.z);
      skin.g.g.getAttribute("uv").setXY(k, i / count, j / slices);
      const gloss = 0.83 + 0.056 * cos(a * 4 + h * 0.32) + 0.043 * sin(h * 1.27 - 6 * a);
      const m = (0.34 + 0.35 * Math.max(0, f.pitch) + 0.103 * f.edge) * gloss;
      inside.g.color.setXYZ(k, m, m * (0.836 + 0.196 * f.edge), m * 0.66);
      skin.g.color.setXYZ(k, gloss, gloss * 1.02, gloss * 0.83);
    }
  }
  for (const side of [skin, inside]) {
    side.g.finish();
    if (side === skin && id !== "cystic") continue;
    const g = side.g.g;
    const points = g.getAttribute("position"),
      normal = g.getAttribute("normal");
    g.morphAttributes.position = [side === skin ? collar! : change];
    g.setAttribute("position", g.morphAttributes.position[0]);
    g.setAttribute("normal", normal.clone());
    g.computeVertexNormals();
    g.morphAttributes.normal = [g.getAttribute("normal")];
    g.setAttribute("position", points);
    g.setAttribute("normal", normal);
    side.mesh.updateMorphTargets();
  }
  // Keep the same vertex data and trim the part of the atlas end
  // inside the junction only when looking out through the cystic duct.
  const full = inside.g.g.index!;
  const short =
    id === "cystic"
      ? new T.BufferAttribute(
          full.array.filter((_x, k) => Math.floor(k / 6) % count >= count / 3),
          1,
        )
      : full;
  let previous = -1,
    oldCut = -1;
  return {
    fluid,
    paint(cut: number, amount: number, scale: number) {
      inside.mesh.morphTargetInfluences![0] = id === "cystic" ? 1 - scale : amount;
      if (id === "cystic") skin.mesh.morphTargetInfluences![0] = 1 - scale;
      const opening = Math.round(cut * slices * 0.245);
      const indices = film.radius.value > 0 ? short : full;
      if (inside.g.g.index !== indices) inside.g.g.setIndex(indices);
      inside.mesh.visible = opening > 0 || film.radius.value > 0;
      skin.mesh.visible = film.radius.value === 0;
      if (oldCut === opening && previous === amount) return;
      oldCut = opening;
      previous = amount;
      for (const side of [skin, inside])
        side.g.g.setDrawRange(opening * 6 * count, (slices - 2 * opening) * 6 * count);
      const gap = (opening * 2 * pi) / slices,
        angle = pi * 0.5 + gap,
        section = 2 * pi - 2 * gap;
      for (let i = 0; i <= count; i++) {
        const p = rows[i],
          h = lo + ((hi - lo) * i) / count;
        const folding = 0.759 + 0.873 * amount * smooth(0, 3, h);
        const collapse = (1 - scale) * smooth(-3.096, 0, h) * (id === "cystic" ? 1 : 0);
        const bounds = [p.profile(angle), p.profile(angle + section)];
        for (const [index, lip] of sides.entries()) {
          const { columns, points, color } = lip.g;
          const f = bounds[index];
          for (let j = 0; j <= columns; j++) {
            const t = j / columns,
              k = i * (columns + 1) + j;
            const v = f.pos(Math.min(1, t * 1.29), folding * smooth(0.77, 1, t));
            if (collapse > 0) v.lerp(neckEnd, collapse);
            points.setXYZ(k, v.x, v.y, v.z);
            const fiber = 0.85 + 0.11 * sin(t * 39 + sin(h * 3.3)) + 0.094 * cos(h * 4.2 - t * 9);
            color.setXYZ(k, fiber, fiber * (0.64 + 0.61 * t), fiber * (0.77 - 0.114 * t));
          }
        }
        // The cut through the fluid advances a little further than
        // the cut through the wall, uncovering a strip of wet lining.
        const inset = smooth(-3, 16, h) * (0.14 * smooth(0, 0.38, cut) + 0.992 * smooth(0.39, 1, cut));
        const l = p.profile(angle + inset).pos(1, folding);
        const r = p.profile(angle + section - inset).pos(1, folding);
        const level = p.center.z + (p.profile(pi * 0.5).pos(1).z - p.center.z) * cos(gap + inset);
        const { columns, points, color } = fluid.g;
        for (let j = 0; j <= columns; j++) {
          const t = j / columns,
            k = i * (columns + 1) + j;
          const v = l.clone().lerp(r, t);
          const roll = sin(t * pi);
          const wave =
            0.083 * sin(h * 1.48 + cos(t * 13)) +
            0.045 * cos(t * 19 + sin(h * 0.7)) +
            0.037 * sin(27 * t + 0.46 * h);
          const depth = 0.34 * roll * smooth(0, 12, h);
          v.z += (level - v.z) * smooth(0, 0.59, roll) + wave * Math.min(1, roll * 4) - depth;
          if (collapse > 0) v.lerp(neckEnd, collapse);
          points.setXYZ(k, v.x, v.y, v.z);
          const m = 0.95 - 0.33 * roll + 0.109 * sin(13 * t + h * 0.47);
          color.setXYZ(k, m, m, m * 0.81);
        }
      }
      for (const { g, mesh } of sheets) {
        g.finish();
        mesh.visible = opening > 0;
      }
    },
  };
}

export function pouchScene(): InteriorScene {
  const d = diorama(),
    film = { radius: { value: 0 }, time: { value: 0 }, discharge: { value: 0 } };
  const wall = layers(d, 8, 59.61, 224, "wall", film);
  const neck = layers(d, 0, 8, 80, "neck", film);
  const stalk = layers(d, -12, 0, 138, "cystic", film);
  const pieces = [wall, neck, stalk];
  const end = ring(0).center;
  const shape = new T.Group();
  for (const m of [...d.group.children]) if (m instanceof T.Mesh) shape.add(m);
  d.group.add(shape);
  const outlet = new T.Group();
  for (const m of [...shape.children]) if (m.name === "cystic") outlet.add(m);
  const junction = meeting(d, film);
  const section = new T.Group();
  section.matrixAutoUpdate = false;
  section.add(shape, outlet, junction);
  d.group.add(section);
  const sun = d.group.children
    .filter((s): s is T.Light => s instanceof T.Light)
    .map((l) => ({ l, brightness: l.intensity }));
  const light = new T.PointLight(0xffcf9b, 34, 36, 1.46);
  light.position.set(-8, 1, 5);
  d.group.add(light);
  return {
    group: d.group,
    dispose: d.dispose,
    pick: d.pick,
    update(f, dt, _breath, target, opening, elapsed, _delayed, study) {
      const through = !!study?.lumen;
      junction.visible = through;
      const state = ductState(f);
      // Reveal contents through the faded coat even after a fully
      // closed view. Clearing selection restores the original cut.
      const displayCut = target === "bile" || target === "folds" ? Math.max(opening, 0.56) : opening;
      film.discharge.value = state.bile;
      film.time.value =
        elapsed === undefined
          ? film.time.value + dt * state.bile * 3.28
          : elapsed * state.bile * (through ? 51 : 3.28);
      // The overall response shares the pouch scaling in the ducts view.
      // The neck holds still. The lumen stays filled as its wall shrinks.
      const scale = state.pouch;
      const aspect = d.group.userData.viewportAspect ?? 1.45;
      shape.rotation.z = outlet.rotation.z = through ? 0 : aspect < 0.92 ? 1.209 : 0.274;
      if (through) {
        const { frame, radius } = throughPouch(elapsed ?? 0, scale);
        section.matrix.copy(frame);
        film.radius.value = radius;
        light.position.set(-0.11 * radius, 0.094 * radius, passageEye.radius - radius * 0.14);
        light.distance = radius * 5.4;
        light.intensity = 2.24 * radius ** 1.56;
      } else {
        section.matrix.identity();
        film.radius.value = 0;
        light.position.set(-8, 1, 5);
        light.distance = 36;
        light.intensity = 34;
      }
      for (const { l, brightness } of sun) l.intensity = brightness * (through ? 0.43 : 1);
      section.matrixWorldNeedsUpdate = true;
      shape.scale.setScalar(scale);
      shape.position
        .copy(end)
        .multiplyScalar(1 - scale)
        .applyQuaternion(shape.quaternion);
      const amount = sat(1 - f.bileStore * 0.01);
      for (const piece of pieces) piece.paint(through ? 0 : displayCut, amount, scale);
      d.focus(target);
      for (const { fluid } of pieces) {
        const chosen = fluid.mesh.name === target;
        fluid.m.opacity =
          (0.955 - 0.211 * smooth(0.38, 1, displayCut)) * (chosen ? 1.04 : target ? 0.164 : 1);
      }
    },
  };
}
