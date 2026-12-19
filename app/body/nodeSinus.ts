import * as T from "three";
import { mergeVertices, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, tissue, noise, sin, cos, pi, smooth, sheet } from "./tissue";
import { scatter, type Section, smallBall } from "./cells";
import { contains } from "./neurohypophysis";

// A representative bean-shaped node in local, enlarged units. One
// common surface places the incoming ducts just under the capsule.
export function capsulePoint(u: number, v: number, w = 0) {
  const slope = 1 + 0.017 * sin(5 * v + 4 * u) * sin(12 * v - 7 * u + 3 * w) + 0.026 * cos(5 * u + 2 * v);
  const x = 12.61 * u * slope - 5.3 * smooth(0.61, 0.99, u) * Math.exp(-6.55 * v * v - 3.52 * w * w);
  return v3(x, 9.31 * v * slope + 0.42 * u, 6.91 * w * slope);
}
export function nodeSurface(detail = 1) {
  const source = new T.SphereGeometry(1, Math.floor(138 * detail), Math.floor(94 * detail)).rotateY(0.017);
  source.deleteAttribute("normal");
  source.deleteAttribute("uv");
  const g = mergeVertices(source, 0.00001);
  source.dispose();
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const q = capsulePoint(p.getX(i), p.getY(i), p.getZ(i));
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
}
const edge = (a: number, f = 1) => capsulePoint(cos(a), sin(a)).multiplyScalar(f);
const curve = (points: T.Vector3[]) => new T.CatmullRomCurve3(points);
export const exitLymph = curve([
  v3(1.82, 1.04, 0.48),
  v3(3.59, 0.61, 0.52),
  v3(5.65, 0.74, 0.48),
  v3(7.23, 0.37, 0.37),
  v3(9.8, 0.62, 0.26),
  v3(13.4, 1.3, 0.22),
  v3(16, 1.32, 0.36),
]);
export function sinuses(d: Section) {
  const phase = { value: 0 };
  function fluid() {
    const m = tissue(0x89c5a6, "fluid", 0.27, 5.2, 0.007);
    const shade = m.onBeforeCompile;
    m.customProgramCacheKey = () => "lymph-node-sinus";
    m.onBeforeCompile = (s, r) => {
      shade.call(m, s, r);
      s.uniforms.phase = phase;
      s.fragmentShader =
        "uniform float phase;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
       float flow=pow(.5+.5*cos(21.*surfaceUV.x-68.*phase+.43*medium),2.6);
       outgoingLight=mix(outgoingLight,vec3(.28,.85,.63),.08+.32*flow);
       outgoingLight+=vec3(.12,.28,.19)*flow;
       #include <opaque_fragment>`,
        );
    };
    return m;
  }
  let supply = fluid(),
    collect = fluid();
  function vessel(id: string, line: T.Curve<T.Vector3>, r: number, n = 48) {
    return d.add(id, new T.Mesh(new T.TubeGeometry(line, n, r, 14), id === "sinus" ? collect : supply));
  }
  // Surface inlets remain attached while the cut moves. Their thin collars
  // are folds of the same conduit. Two separate paths meet at the hilum.
  for (const [i, theta] of [1.41, 2.28, 3.03, 3.83, 4.81].entries()) {
    const q = edge(theta, 0.95);
    q.z = 0.12;
    const norm = v3(cos(theta), sin(theta), 0),
      side = v3(-norm.y, norm.x, 0.44);
    const line = curve([
      q
        .clone()
        .addScaledVector(norm, 5.44)
        .addScaledVector(side, cos(i) * 1.57),
      q
        .clone()
        .addScaledVector(norm, 3.61)
        .addScaledVector(side, cos(i) * 1.31),
      q.clone().addScaledVector(norm, 2.18).addScaledVector(side, -0.28),
      q,
    ]);
    vessel("afferent", line, 0.421);
    const branch = line.getPoint(0.32);
    vessel(
      "afferent",
      curve([
        branch.clone().addScaledVector(side, 2.8).addScaledVector(norm, 1.26),
        branch.clone().addScaledVector(side, 1.23).addScaledVector(norm, 0.24),
        branch,
      ]),
      0.243,
    );
  }
  // The outlet is open toward the observer so that the travelling cell
  // can be seen within lymph. A rolled lip on either side meets a sinus.
  const lumen = sheet(112, 23);
  const rim = tissue(0x789983, "vessel", 0.27, 4.42, 0.009);
  const lip: T.Vector3[][] = [[], []];
  for (let i = 0; i <= lumen.rows; i++) {
    const u = i / lumen.rows;
    const p = exitLymph.getPointAt(u),
      r = 0.47 + 0.215 * smooth(0, 0.152, u) + 0.091 * sin(u * 24);
    for (let j = 0; j <= lumen.columns; j++) {
      const f = (2 * j) / lumen.columns - 1;
      const q = v3(p.x, p.y + r * f, p.z + 0.017 + 0.355 * f * f);
      if (j === 0 || j === lumen.columns) lip[j === 0 ? 0 : 1].push(q);
      lumen.points.setXYZ((lumen.columns + 1) * i + j, q.x, q.y, q.z);
    }
  }
  lumen.finish();
  d.add("sinus", new T.Mesh(lumen.g, collect));
  const lining = scatter(d, "sinus", smallBall(), tissue(0x537263, "fluid", 0.31, 2.86, 0.002), 42);
  for (const points of lip) {
    const c = curve(points);
    d.add("sinus", new T.Mesh(new T.TubeGeometry(c, 132, 0.101, 10), rim));
    for (let i = 0; i < 18; i++) {
      const u = (i + 0.45 + 0.41 * noise(i + points[0].y)) / 18;
      const q = c.getPointAt(u),
        a = c.getTangentAt(u);
      lining.put(q.x, q.y, q.z + 0.058, 0.29, 0.105, 0.081, Math.atan2(a.y, a.x));
    }
  }
  lining.end();
  for (const s of [-1, 1]) {
    const line = [
      v3(1.35, 1.04 + s * 1.55, 0.35),
      v3(1.46, 1.04 + s * 0.89, 0.324),
      lip[s < 0 ? 0 : 1][0],
      exitLymph.getPointAt(0.094),
    ];
    vessel("sinus", curve(line), 0.247);
  }
  return {
    update(t: number) {
      phase.value = t;
    },
    inner() {
      supply = fluid();
      collect = fluid();
      // Only the tissue behind the section is exposed. Flow runs from
      // the outside toward medullary sinuses and the single outgoing duct.
      for (const s of [-1, 1]) {
        const nodes = Array.from({ length: 94 }, (_, i) => {
          const a = pi + (s * (pi - 0.47) * i) / 93;
          const q = edge(a, 0.942 + 0.009 * sin(a * 13));
          q.z = 0.183;
          return q;
        });
        const root = v3(3.72, 0.77 * s + 0.63, 0.382);
        vessel("afferent", curve(nodes), 0.247, 168);
        for (const j of [33, 58, 76, 93]) {
          const start = nodes[j],
            mid = start.clone().lerp(root, 0.52);
          const first = start
            .clone()
            .lerp(root, 0.24)
            .add(v3(0.72 * s, 0.14 * sin(j * 2.34), 0.041));
          mid.y += 0.93 * s * sin(j + 0.3);
          vessel(
            "sinus",
            curve([
              start,
              first,
              mid,
              mid
                .clone()
                .lerp(root, 0.32)
                .add(v3(0.19, 0.32 * s, 0)),
              root,
              exitLymph.getPoint(0.224),
            ]),
            j === 93 ? 0.324 : 0.193,
          );
        }
      }
    },
  };
}
export function follicles(d: Section, loop: T.Vector2[]) {
  const centres: T.Vector3[] = [];
  const cores: T.BufferGeometry[] = [];
  const ring = scatter(d, "follicle", smallBall(), tissue(0x8d4b75, "vessel", 0.5, 2.4, 0.0017), 1800);
  const bCells = scatter(d, "follicle", smallBall(), tissue(0xdd9e98, "fluid", 0.39, 2.67, 0.003), 980);
  for (let i = 0; i < 11; i++) {
    const theta = 0.86 + 0.459 * i + 0.045 * sin(i);
    const c = edge(theta, 0.729 + 0.032 * cos(i * 4.3)),
      r = 1.426 + 0.278 * noise(i * 34.4 + 45);
    centres.push(c);
    cores.push(new T.SphereGeometry(1, 34, 23).scale(r, r * 0.894, 0.356).translate(c.x, c.y, 0.04));
    for (let n = 0; n < 143; n++) {
      const angle = n * 2.39993;
      const t = r * (0.754 + 0.296 * noise(i * 17 + n));
      ring.put(
        c.x + t * cos(angle),
        c.y + 0.9 * t * sin(angle),
        0.231 + 0.09 * sin(n * 7),
        0.183,
        0.166,
        0.151,
        n,
      );
      if (n >= 75) continue;
      const q = r * (0.691 * Math.sqrt(n / 75));
      bCells.put(c.x + q * cos(angle), c.y + 0.896 * q * sin(angle), 0.385 - 0.068 * q, 0.12, 0.117, 0.091);
    }
  }
  d.add("follicle", new T.Mesh(mergeGeometries(cores), tissue(0xb76470, "vessel", 0.36, 7, 0.015)));
  cores.forEach((g) => g.dispose());
  const web = scatter(d, "zone", smallBall(), tissue(0xb37984, "vessel", 0.48, 2.7, 0.0018), 7000);
  const nu = scatter(d, "zone", smallBall(), tissue(0x653858, "fluid", 0.46, 3.26, 0.002), 6800);
  for (let j = 0; j < 5200; j++) {
    const x = 24 * noise(j + 1) - 12,
      y = 17.75 * noise(j * 43 + 382) - 8.875;
    if (!contains(loop, x * 1.128, y * 1.128) || centres.some((c) => Math.hypot(x - c.x, y - c.y) < 1.58))
      continue;
    const z = 0.067 + 0.06 * noise(j * 29 + 14),
      r = 0.109 + 0.118 * noise(j + 519);
    web.put(x, y, z, r, r * 0.94, r * 0.89, j);
    nu.put(x + 0.034 * cos(j), y + 0.044 * sin(j), z + r * 0.63, r * 0.72, r * 0.66, r * 0.54, j);
  }
  for (const batch of [web, nu, ring, bCells]) batch.end();
}
