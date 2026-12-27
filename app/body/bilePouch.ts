import * as T from "three";
import profiles from "./gallbladderProfiles.json" with { type: "json" };
import { diorama, tissue, sheet, pi, v3, sin, cos, smooth, sat, type InteriorScene } from "./tissue";
import { ductState } from "./biliary";

// FJ2817 sections in millimetres, from the neck to the rounded end.
// Each row holds the axial distance, two centre offsets and 16 radii.
// FJ3080 turns down toward the bile duct. Look along the pouch with
// its opening at the right. See public/ATTRIBUTION.md for the local axes.
const stalk = [
  [-12, 32, -10.6, -7.25, 1.04],
  [-10, 32.41, -8.69, -5.73, 1],
  [-8, 32.19, -6, -3.87, 0.974],
  [-5, 31.57, -3.1, -2.07, 1.04],
  [-3, 31.26, -2, -1.01, 1.08],
  [-1.4, 30.77, -0.73, 0.17, 1.102],
  [-0.68, 30.48, -0.13, 0.92, 1.162],
];
const rails = [
  ...stalk.map(([h, x, y, z, r]) => [h, x, y, z, ...Array(16).fill(r)] as number[]),
  ...profiles.map(([h, y, z, ...rr]) => [h, 30 - h, y, z, ...rr]),
  [59.61, -29.61, -3.13, 1.78, ...Array(16).fill(0.018)] as number[],
];
function blend(a: number, b: number, c: number, d: number, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
function ring(h: number) {
  let i = 1;
  while (i < rails.length - 1 && h > rails[i][0]) i++;
  const a = rails[Math.max(0, i - 2)],
    b = rails[i - 1],
    c = rails[i],
    e = rails[Math.min(i + 1, rails.length - 1)];
  const t = sat((h - b[0]) / (c[0] - b[0]));
  const q = b.map((v, j) => blend(a[j], v, c[j], e[j], t));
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
    const fold = sin(6 * a + 1.58 * sin(0.43 * h + 4 * a) + 2 * sin(3 * a - 0.71 * h));
    const ridge = Math.abs(
      sin(3.9 * h * 0.273 + 6 * alpha + 1.18 * fold) + sin(17 * alpha + 0.57 * h + 1.3 * sin(0.96 * h)),
    );
    const edge = 1 - smooth(0.04, 0.86, ridge);
    const pitch =
      (1 - neck) * (0.216 + 0.74 * edge + 0.22 * sin(h * 2.23 + 19 * a) + 0.13 * cos(29 * a - 2.52 * h)) +
      neck * (0.22 + 0.68 * Math.max(0, cos(h * 2.93 + alpha + sin(1.2 * h))) ** 3);
    const depth = Math.min(radius * 0.29, height * Math.max(0.035, pitch));
    const dir = v3(across * cos(alpha), vertical * cos(alpha), sin(alpha));
    const pos = (v: number, w = 0) =>
      dir
        .clone()
        .multiplyScalar(radius - v * wall - w * depth)
        .add(center);
    return { pos, edge, depth, wall, dir, pitch };
  }
  return { profile, center };
}
export function storagePoint(distance: number, angle: number) {
  return ring(distance).profile(angle).pos(0);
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

type Film = { time: { value: number }; discharge: { value: number } };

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
  const slices = 244;
  const skin = panel(d, id, sheet(slices, count), coat(lo, hi));
  const inside = panel(d, lining, sheet(slices, count), tissue(0xc67947, "edge", 0.298, 1.02, 0.058));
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
      const m = (0.276 + 0.43 * Math.max(0, f.pitch) + 0.217 * f.edge) * gloss;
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
  let previous = -1,
    oldCut = -1;
  return {
    fluid,
    paint(cut: number, amount: number, scale: number) {
      inside.mesh.morphTargetInfluences![0] = id === "cystic" ? 1 - scale : amount;
      if (id === "cystic") skin.mesh.morphTargetInfluences![0] = 1 - scale;
      const opening = Math.round(cut * slices * 0.245);
      if (oldCut === opening && previous === amount) return;
      oldCut = opening;
      previous = amount;
      for (const side of [skin, inside])
        side.g.g.setDrawRange(opening * 6 * count, (slices - 2 * opening) * 6 * count);
      const gap = (opening * 2 * pi) / slices,
        angle = pi * 0.5 + gap,
        section = 2 * pi - 2 * gap;
      inside.mesh.visible = opening > 0;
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
    film = { time: { value: 0 }, discharge: { value: 0 } };
  const wall = layers(d, 8, 59.61, 176, "wall", film);
  const neck = layers(d, 0, 8, 40, "neck", film);
  const stalk = layers(d, -12, 0, 51, "cystic", film);
  const pieces = [wall, neck, stalk];
  const end = ring(0).center;
  const shape = new T.Group();
  for (const m of [...d.group.children]) if (m instanceof T.Mesh) shape.add(m);
  d.group.add(shape);
  const outlet = new T.Group();
  for (const m of [...shape.children]) if (m.name === "cystic") outlet.add(m);
  d.group.add(outlet);
  const light = new T.PointLight(0xffcf9b, 34, 36, 1.46);
  light.position.set(-8, 1, 5);
  d.group.add(light);
  return {
    group: d.group,
    dispose: d.dispose,
    pick: d.pick,
    update(f, dt, _breath, target, opening, elapsed) {
      const state = ductState(f);
      // Reveal contents through the faded coat even after a fully
      // closed view. Clearing selection restores the original cut.
      const displayCut = target === "bile" || target === "folds" ? Math.max(opening, 0.56) : opening;
      film.discharge.value = state.bile;
      film.time.value =
        elapsed === undefined ? film.time.value + dt * state.bile * 3.28 : elapsed * state.bile * 3.28;
      // The overall response shares the pouch scaling in the ducts view.
      // The neck holds still. The lumen stays filled as its wall shrinks.
      const scale = state.pouch;
      const aspect = d.group.userData.viewportAspect ?? 1.45;
      shape.rotation.z = outlet.rotation.z = aspect < 0.92 ? 1.209 : 0.274;
      shape.scale.setScalar(scale);
      shape.position
        .copy(end)
        .multiplyScalar(1 - scale)
        .applyQuaternion(shape.quaternion);
      const amount = sat(1 - f.bileStore * 0.01);
      for (const piece of pieces) piece.paint(displayCut, amount, scale);
      d.focus(target);
      for (const { fluid } of pieces) {
        const chosen = fluid.mesh.name === target;
        fluid.m.opacity =
          (0.955 - 0.211 * smooth(0.38, 1, displayCut)) * (chosen ? 1.04 : target ? 0.164 : 1);
      }
    },
  };
}
