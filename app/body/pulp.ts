import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { pi, cos, sin, noise, tissue, v3 } from "./tissue";
import { scatter, type Section } from "./cells";

type Point = [number, number];
const route = (points: Point[], z: number) => new T.CatmullRomCurve3(points.map(([x, y]) => v3(x, y, z)));
function trim(plane: T.Plane, m: T.MeshStandardMaterial) {
  m.clippingPlanes = [plane];
  m.vertexColors = false;
  return m;
}
export function pulpMaterial(t: { value: number }) {
  const m = tissue(0x972442, "vessel", 0.41, 1.24, 0.16),
    init = m.onBeforeCompile;
  m.customProgramCacheKey = () => "splenic-red";
  m.onBeforeCompile = (shader, renderer) => {
    init.call(m, shader, renderer);
    shader.uniforms.pulse = t;
    shader.fragmentShader =
      "uniform float pulse;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     // Short, tortuous channels under the cut surface. The pulse
     // modulates their light. It is never integrated as an organ flow.
     vec3 pCell=vec3(q.x*.82,q.y,0.)+vec3(2.4*medium+pores*.65,marbling,speck*.34);
     float sinus=tissueField(pCell);
     float rim=1.-smoothstep(.026,.084,abs(sinus-.51));
     float grain=tissueField(pCell*4.1+medium*.91);
     float pass=.5+.5*cos(.32*length(q.xy-vec2(-6.,5.))+medium*1.76-pulse*6.283185);
     float cord=abs(tissueField(pCell*.48+medium*.28+vec3(.45*grain))-.54);
     float dark=(1.-smoothstep(.018,.064,cord));
     float shadeFactor=smoothstep(.26,.87,marbling);
     diffuseColor.rgb*=.38+.46*medium+.28*grain+.17*pores+.16*shadeFactor;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.076,.006,.024),.69*dark);
     diffuseColor.rgb+=vec3(.25,.043,.045)*pass*dark*(.42+.5*grain);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.113,.008,.027),.51*rim);
     diffuseColor.rgb+=vec3(.18,.04,.052)*(.32*pass+.51*speck+.17)*smoothstep(.51,.83,grain);
     bumpHeight+=.19*rim+.135*grain-.21*dark;
     #include <roughnessmap_fragment>`,
      );
  };
  return m;
}

function movingBed(returning: boolean, t: { value: number }) {
  const m = tissue(returning ? 0x722e59 : 0xc83431, "vessel", 0.32, 1.4, 0.09),
    init = m.onBeforeCompile;
  m.customProgramCacheKey = () => (returning ? "splenic-v" : "splenic-a");
  m.onBeforeCompile = (shader, renderer) => {
    init.call(m, shader, renderer);
    shader.uniforms.travel = t;
    shader.fragmentShader =
      "uniform float travel;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    float u=fract(surfaceUV.x*${returning ? "-.044" : ".044"}-travel);
    float burst=smoothstep(.17,.84,u)*(1.-smoothstep(.84,1.,u));
    float pool=sin(surfaceUV.x*.38+pores*1.3);
    diffuseColor.rgb+=${returning ? "vec3(.179,.174,.36)" : "vec3(.5,.203,.097)"}*burst*(.9+.1*pool);
    diffuseColor.rgb*=.87+.13*medium;
    #include <roughnessmap_fragment>`,
      );
  };
  return m;
}
export function pulp(scene: Section, border: T.Vector2[], plane: T.Plane, pulse: { value: number }) {
  const out = { value: 0 },
    back = { value: 0 };
  const artery: T.BufferGeometry[] = [],
    vein: T.BufferGeometry[] = [],
    support: T.BufferGeometry[] = [];
  const parts: T.Mesh[] = [];
  const nodule = trim(plane, tissue(0xcf8893, "mucosa", 0.62, 3.5));
  const grain = new T.SphereGeometry(1, 18, 13),
    v = v3();
  const seeds = grain.getAttribute("position");
  for (let i = 0; i < seeds.count; i++) {
    v.fromBufferAttribute(seeds, i);
    v.multiplyScalar(
      0.97 +
        0.087 * sin(v.x * 5 + v.y * 4 + v.z * 2) +
        0.09 * sin(6 * v.z - 2 * v.y) +
        0.06 * cos(9 * v.x - 6 * v.y),
    );
    seeds.setXYZ(i, v.x, v.y, v.z);
  }
  grain.computeVertexNormals();
  const white = scatter(scene, "white", grain, nodule, 960);
  const band = trim(plane, tissue(0xdda28e, "edge", 0.39, 1.2));
  const path = new T.CatmullRomCurve3(
    border.map((p) => v3(p.x, p.y, 0.04)),
    true,
  );
  parts.push(
    scene.add("capsule", new T.Mesh(new T.TubeGeometry(path, 580, 0.34, 8, true), band)),
    white.mesh,
  );
  // The arterial and venous stems start near the projected hilar
  // openings. The finer branching within the section is illustrative.
  const inside = (x: number, y: number) => {
    let ok = false;
    for (let i = 0, j = border.length - 1; i < border.length; j = i++) {
      const a = border[i],
        b = border[j];
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) ok = !ok;
    }
    return ok;
  };
  function tube(dst: T.BufferGeometry[], c: T.CatmullRomCurve3, width: number, end: number, base = 0) {
    const length = c.getLength(),
      n = Math.max(6, Math.ceil(length * 1.4)),
      g = new T.TubeGeometry(c, n, 1, width > 0.38 ? 10 : 6);
    const p = g.getAttribute("position"),
      uv = g.getAttribute("uv"),
      v = v3(),
      center = v3();
    let prev = -1;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i);
      if (u !== prev) c.getPointAt(u, center);
      prev = u;
      const r = width + (end - width) * u;
      v.fromBufferAttribute(p, i).sub(center).multiplyScalar(r).add(center);
      p.setXYZ(i, v.x, v.y, v.z);
      uv.setX(i, base + length * u);
    }
    dst.push(g);
  }
  for (let i = 0; i < 26; i++) {
    const u = (i + 0.8 * noise(i * 3)) / 26,
      p = path.getPointAt(u),
      t = path.getTangentAt(u);
    const dir = v3(t.y, -t.x, 0);
    if (!inside(p.x + dir.x, p.y + dir.y)) dir.negate();
    const size = 2.4 + 5.4 * noise(i * 5.42);
    const mid = p
      .clone()
      .addScaledVector(dir, size * 0.67)
      .addScaledVector(t, 0.5);
    const tip = p.clone().addScaledVector(dir, size);
    if (inside(tip.x, tip.y) && inside(mid.x, mid.y))
      tube(support, new T.CatmullRomCurve3([p, mid, tip]), 0.36, 0.046);
  }
  const arteries: Point[][] = [
    [
      [-8, 2],
      [-16, 1],
      [-25, 4],
      [-36, 3],
      [-48, 1],
    ],
    [
      [-8, 2],
      [-12, -5],
      [-22, -8],
      [-31, -7],
    ],
    [
      [-8, 2],
      [-6, -5],
      [-9, -12],
      [-8, -24],
    ],
    [
      [-8, 2],
      [0, 1],
      [10, 6],
      [23, 10],
      [32, 17],
    ],
    [
      [0, 1],
      [9, 0],
      [17, 2],
      [32, 2],
      [46, -1],
    ],
    [
      [0, 1],
      [9, -6],
      [14, -11],
      [26, -17],
      [30, -24],
    ],
  ];
  const veins: Point[][] = [
    [
      [-4, 0],
      [-16, -3],
      [-26, -1],
      [-43, -1],
    ],
    [
      [-4, 0],
      [-7, -6],
      [-14, -13],
      [-15, -20],
    ],
    [
      [-4, 0],
      [0, -8],
      [2, -14],
      [10, -18],
    ],
    [
      [-4, 0],
      [6, -3],
      [21, -5],
      [32, -10],
      [37, -18],
    ],
    [
      [-4, 0],
      [8, 2],
      [17, 5],
      [31, 9],
      [42, 10],
    ],
  ];
  let seed = 2;
  const rnd = () => noise(seed++ * 4.29);
  for (const [dst, layout] of [
    [artery, arteries],
    [vein, veins],
  ] as const) {
    const hot = dst === artery;
    const z = hot ? 0.33 : 0.16;
    function twig(
      start: T.Vector3,
      direction: number,
      len: number,
      thick: number,
      base: number,
      depth: number,
    ) {
      const dir = v3(cos(direction), sin(direction), 0);
      const end = start.clone().addScaledVector(dir, len);
      const mid = start
        .clone()
        .addScaledVector(dir, len * 0.51)
        .addScaledVector(v3(-dir.y, dir.x, 0), len * (rnd() - 0.5) * 0.37);
      if (!inside(end.x, end.y) || !inside(mid.x, mid.y)) return;
      const curve = new T.CatmullRomCurve3([start, mid, end]);
      tube(dst, curve, thick, thick * 0.38, base);
      if (hot && depth === 1) {
        const at = curve.getPointAt(0.56);
        const w = 0.26 + 0.56 * rnd();
        white.put(at.x + dir.y * w * 0.28, at.y - dir.x * w * 0.28, 0.035, 1.55 * w, w, 0.38 * w, direction);
        white.put(
          at.x + dir.x * w * 1.48,
          at.y + dir.y * w * 1.48,
          0.02,
          0.68 * w,
          0.53 * w,
          0.43 * w,
          direction - 0.3,
        );
      }
      if (depth)
        for (const s of [-1, 1])
          twig(
            end,
            direction + s * (0.31 + 0.57 * rnd()),
            len * (0.52 + 0.23 * rnd()),
            thick * 0.56,
            base + curve.getLength(),
            depth - 1,
          );
    }
    for (const line of layout) {
      const guide = route(line, z),
        dist = guide.getLength();
      const samples = guide.getSpacedPoints(Math.round(dist / 2.26));
      for (const [i, p] of samples.entries()) {
        if (i === 0 || i === samples.length - 1) continue;
        p.y += 0.36 * sin(i * 1.52 + line[1][1]) + 0.16 * sin(3.17 * i);
        p.x += 0.24 * sin(i * 1.58);
        p.z += 0.12 * cos(1.7 * i);
      }
      const c = new T.CatmullRomCurve3(samples),
        len = c.getLength(),
        base = hot && line[0][0] === 0 ? 8 : 0;
      tube(dst, c, hot ? 0.62 : 0.72, 0.14, base);
      if (hot) tube(support, new T.CatmullRomCurve3(samples.map((p) => v3(p.x, p.y, 0.025))), 0.85, 0.21);
      const count = Math.floor(len / 2.8);
      for (let j = 1; j <= count; j++) {
        const u = (j - 0.38 * rnd()) / count;
        const v = c.getTangentAt(u);
        twig(
          c.getPointAt(u),
          Math.atan2(v.y, v.x) + (j % 2 ? 1 : -1) * (0.65 + 0.62 * rnd()),
          2.25 + 4.1 * rnd(),
          0.19 + 0.113 * rnd(),
          base + len * u,
          2,
        );
      }
    }
  }
  white.end();
  for (const [label, set, paint] of [
    ["capsule", support, band],
    ["vein", vein, movingBed(true, back)],
    ["artery", artery, movingBed(false, out)],
  ] as const) {
    const g = mergeGeometries(set);
    for (const item of set) item.dispose();
    parts.push(scene.add(label, new T.Mesh(g, trim(plane, paint))));
  }
  return {
    parts,
    update(beat: number) {
      out.value = beat;
      back.value = beat * 0.48;
      pulse.value = beat;
    },
  };
}
