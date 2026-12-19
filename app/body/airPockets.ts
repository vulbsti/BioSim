import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section } from "./cells";
import { sin, cos, pi, noise, sheet, tissue, smooth } from "./tissue";

type Pair = [number, number];
type Tile = { site: Pair; vertices: Pair[]; order: number; seed: number };
const rings = 8,
  rows = 6;
export const ductLength = 5.02;
const tau = pi * 2;
const angle = (v: number) => (tau * v) / rings;
// Tile a cylinder rather than pushing individual closed sacs through
// a pipe. The mouth of each pocket is bounded by its actual neighbors.
// Clip on the unrolled coordinates and compare across the periodic seam.
export function openings(): Tile[] {
  const sites = Array.from({ length: rings * rows }, (_, i): Pair => {
    const j = Math.floor(i / rings);
    return [
      j + 0.33 + 0.32 * noise(i + 0.74),
      (i % rings) + 0.21 + 0.44 * (j % 2) + 0.34 * (noise(4 * i + 0.17) - 0.5),
    ];
  });
  return sites
    .map(([x, y], i): Tile => {
      let cell: Pair[] = [
        [0, y - 1.5],
        [rows, y - 1.5],
        [rows, y + 1.5],
        [0, y + 1.5],
      ];
      for (const [a, b] of sites) {
        const dx = a - x,
          dy = b - y - Math.round((b - y) / rings) * rings;
        const d2 = dx * dx + dy * dy;
        if (d2 === 0 || d2 > 8) continue;
        const side = ([u, v]: Pair) => dx * (u - x) + dy * (v - y) - d2 * 0.5;
        const next: Pair[] = [];
        for (let k = 0; k < cell.length; k++) {
          const p = cell[k],
            q = cell[(k + 1) % cell.length],
            s = side(p),
            t = side(q);
          if (s <= 0) next.push(p);
          if (s > 0 !== t > 0) {
            const f = s / (s - t);
            next.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
          }
        }
        cell = next;
      }
      return { site: [x, y], vertices: cell, order: cos(angle(y)), seed: i + 1 };
    })
    .sort((a, b) => b.order - a.order);
}
function project(x: number, y: number, r: number, out: T.Vector3) {
  const a = angle(y),
    u = x / rows;
  const shift = smooth(0, 0.21, u);
  const soft =
    shift *
    (0.036 * sin(3 * a + x * 0.8) +
      0.027 * sin(5 * a - x * 1.31) +
      0.034 * sin(2.55 * x) +
      0.012 * cos(9 * a + 4 * x));
  const radius = r * (1 + soft);
  return out.set(
    ductLength * u,
    0.13 * shift * sin(u * 5.6) + radius * sin(a),
    -0.08 * sin(u * 3.6) - radius * cos(a),
  );
}
type Batch = T.BufferGeometry[];
// Join by structure for picking. Ordering whole pockets by depth allows
// the slider to peel off their front rows without cutting a blind hole in
// the far wall. The entrance ridges and pocket lining move together.
function join(d: Section, parent: T.Group, id: string, all: Batch, m: T.MeshStandardMaterial) {
  const g = mergeGeometries(all)!;
  const obj = d.add(id, new T.Mesh(g, m), parent);
  const sizes = [0];
  for (const piece of all) {
    sizes.push(sizes.at(-1)! + piece.index!.count);
    piece.dispose();
  }
  return (count: number, visible: boolean) => {
    obj.visible = visible;
    g.setDrawRange(0, sizes[count]);
  };
}
function rimPoint(tile: Tile, fraction: number, smoothness: number): Pair {
  const points = tile.vertices,
    n = points.length;
  const x = fraction * n,
    i = Math.floor(x) % n,
    t = x - Math.floor(x);
  const a = points[i],
    b = points[(i + 1) % n],
    prev = points[(i + n - 1) % n],
    next = points[(i + 2) % n];
  const value = (k: number) => {
    const base = a[k] + (b[k] - a[k]) * t;
    // Round the corners inside the shared polygon, preserving the edge.
    const rounding = (prev[k] + b[k] - 2 * a[k]) * (1 - t) ** 3 + (a[k] + next[k] - 2 * b[k]) * t ** 3;
    return base + (smoothness * rounding) / 6;
  };
  return [value(0), value(1)];
}
type Profile = (t: number) => Pair;
const ring: Profile = (t) => [1 - 0.107 * (1 - cos(t * pi * 0.51)), 1 - 0.066 * sin(pi * t) + 0.075 * t * t];
const pocket: Profile = (t) => {
  const blend = smooth(0.26, 1, t);
  const spread = ring(1)[0] + 0.063 * sin(pi * t);
  return [spread * (1 - blend ** 1.52), ring(1)[1] + 0.475 * sin((pi / 2) * t) + 0.107 * blend];
};
const shell: Profile = (t) => {
  if (t <= 0.4) return [1 - 0.013 * sin((t / 0.8) * pi), 1 + 1.125 * t];
  const u = (t - 0.4) / 0.6;
  return [0.987 * (1 - u ** 1.6), 1.45 + 0.31 * sin(pi * 0.5 * Math.pow(u, 0.81))];
};
function face(tile: Tile, n: number, steps: number, profile: Profile) {
  const piece = sheet(steps, n),
    pt = new T.Vector3();
  const [x, y] = tile.site,
    wave = noise(tile.seed + 3.84);
  const entrance = profile === ring,
    outer = profile === shell;
  const sunk = 0.097 * (wave - 0.5);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      [reach, r] = profile(t);
    const scale = entrance ? 0.0 : outer ? 0.92 : 1;
    const round = entrance ? t : outer ? smooth(0.4, 0.68, t) : 1;
    for (let j = 0; j <= n; j++) {
      const [a, b] = rimPoint(tile, j / n, round);
      const u = x + (a - x) * reach,
        v = y + (b - y) * reach;
      const offset = scale * sunk * (1 - reach);
      const grain = cos(49 * u + 24 * v) * sin(7 * u - 53 * v) + 0.49 * sin(51 * u - 85 * v);
      const ridge = 0.012 * sin(37 * u) * sin(22 * v + 6 * t) * sin(t * pi);
      project(u, v, r + offset + ridge, pt);
      const k = i * (n + 1) + j;
      piece.points.setXYZ(k, pt.x, pt.y, pt.z);
      const blend = sin(t * pi);
      const hue = 0.83 + 0.17 * noise(tile.seed * 8.14) + 0.022 * grain + 0.042 * sin(12 * u + 2 * v);
      const shadow = outer
        ? 0.65 + 0.32 * smooth(0, 0.34, t)
        : entrance
          ? 0.71 + 0.26 * blend
          : 0.27 + 0.6 * (1 - t) ** 1.65 + 0.12 * blend;
      const base = hue * shadow;
      if (entrance) piece.color.setXYZ(k, 0.99 * base, 0.475 * base, 0.347 * base);
      else if (outer) piece.color.setXYZ(k, 0.72 * base, 0.218 * base, 0.215 * base);
      else piece.color.setXYZ(k, 0.79 * base, 0.226 * base, 0.156 * base);
    }
  }
  piece.finish();
  return piece.g;
}
// The capillary lace is a texture on the lining, so the folds cannot
// slide beneath it. It carries no modeled regional blood volume.
function vascular(coarse: boolean) {
  const m = tissue(0xffffff, "mucosa", 0.385, 13, 0.006);
  const edit = m.onBeforeCompile;
  m.onBeforeCompile = function (shader, r) {
    edit.call(m, shader, r);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    #include <roughnessmap_fragment>
    vec3 bed=posLocal*7.;
    float patches=tissueField(bed+1.15*tissueField(1.43*bed));
    float lace=1.-smoothstep(.014,.082,abs(patches-.52));
    float dense=1.-smoothstep(.016,.104,abs(tissueField(bed*1.61+patches)-.54));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.29,.31),.76*max(lace,.66*dense));
    roughnessFactor+=.11*lace;`,
    );
  };
  m.customProgramCacheKey = () => "alveolar-bed-" + Number(coarse);
  return m;
}
export function sleeve(d: Section, parent: T.Group, reduced = false, overview = reduced) {
  const tiles = openings();
  const rings: Batch = [],
    pockets: Batch = [],
    surfaces: Batch = [];
  for (const t of tiles) {
    const n = t.vertices.length * (reduced ? 3 : 9);
    rings.push(face(t, n, reduced ? 3 : 8, ring));
    pockets.push(face(t, n, reduced ? 7 : 19, pocket));
    surfaces.push(face(t, n, reduced ? 8 : 20, shell));
  }
  const wall = join(d, parent, overview ? "sacs" : "pockets", pockets, vascular(reduced));
  const cover = join(d, parent, overview ? "sacs" : "sleeve", surfaces, vascular(reduced));
  const mouths = join(
    d,
    parent,
    overview ? "sacs" : "rims",
    rings,
    tissue(0xffffff, "edge", 0.35, 19, 0.006),
  );
  return (cut: number, visible = true) => {
    const n = tiles.length - Math.round(cut * tiles.length * 0.5);
    wall(n, visible);
    cover(n, visible);
    mouths(n, visible);
    return n;
  };
}
// Faint bands move along the lumen and turn into the mouths during
// filling. Their course reverses when the local volume starts to fall.
// They only encode flow direction in a schematic group of alveoli.
export function airCue(d: Section, parent: T.Group) {
  const channels = openings().filter((_, k) => k % 2 === 0);
  const paint = new T.Color();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { tint: { value: paint }, strength: { value: 0 } },
    vertexShader: `
    varying float alpha;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      float edge=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
      alpha=(.325+.675*edge)*pow(max(0.,sin(uv.x*3.14159265)),.66)*(.42+.58*uv.x);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    uniform vec3 tint;uniform float strength; varying float alpha;
    void main(){gl_FragColor=vec4(tint,strength*alpha);
      #include <colorspace_fragment>
    }`,
  });
  const pieces = channels.map((tile, i) => {
    const form = sheet(26, 8);
    const mesh = d.add("stream", new T.Mesh(form.g, mat), parent);
    mesh.renderOrder = 3;
    return { tile, mesh, form, i };
  });
  const pt = new T.Vector3();
  return (fill: number, flow: number, cut: number, target: string) => {
    const speed = Math.sqrt(smooth(0.008, 1.95, Math.abs(flow)));
    paint.set(flow >= 0 ? 0x90efff : 0xffbc5a);
    mat.uniforms.strength.value = speed * (target === "stream" ? 0.98 : target ? 0.055 : 0.7);
    for (const { tile, form, mesh, i } of pieces) {
      mesh.visible = speed > 0.005 && i < Math.ceil((1 - 0.5 * cut) * channels.length);
      if (!mesh.visible) continue;
      const [x, y] = tile.site;
      const jolt = (fill * 1.48 + noise(2.87 * i + 0.77)) % 1;
      for (let k = 0; k <= form.rows; k++) {
        const t = k / form.rows,
          u = jolt + (t - 0.5) * 0.31 * (flow > 0 ? 1 : -1);
        const s = smooth(0.02, 0.96, u),
          h = 0.22 + 0.4 * noise(i * 6.42);
        const v = x - (1.56 + noise(i + 2.98)) * (1 - s) ** 1.32;
        const fade = smooth(0, 0.08, u) * smooth(1, 0.85, u) * smooth(0.01, 0.45, v);
        const radius = h + (1.396 - h) * s * s;
        const width = 0.072 * fade * sin(pi * t) * (0.22 + 0.78 * t) * (target === "stream" ? 1.33 : 1);
        for (let j = 0; j <= form.columns; j++) {
          const a = (tau * j) / form.columns;
          project(
            v + width * cos(a) * s,
            y + 0.21 * sin(s * 4) * (1 - s) + (width * sin(a)) / radius,
            radius + width * cos(a) * (1 - s),
            pt,
          );
          const b = k * (form.columns + 1) + j;
          form.points.setXYZ(b, pt.x, pt.y, pt.z);
        }
      }
      form.finish();
    }
  };
}
// In the axial view the lumen continues past the section into two
// daughter ducts. Join their lining to the final ring of the first duct.
export function branches(d: Section, parent: T.Group) {
  const p = new T.Vector3(),
    q = new T.Vector3(),
    children: T.Mesh[] = [];
  for (const side of [-1, 1]) {
    const g = sheet(28, 120);
    const group = new T.Group();
    parent.add(group);
    group.scale.set(0.45, side * 0.45, 0.45);
    group.position.set(ductLength + 0.92, side * 0.81, -0.02);
    sleeve(d, group, true, false)(0);
    for (const child of group.children) {
      const obj = child as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      obj.material.color.setScalar(0.31);
      children.push(obj);
    }
    for (let i = 0; i <= g.rows; i++) {
      const u = i / g.rows,
        w = smooth(0, 1, u);
      for (let j = 0; j <= g.columns; j++) {
        const a = (tau * j) / g.columns;
        project(rows, (side * a * rings) / tau, 1, p);
        if (a > pi) {
          project(rows, rings / 2, 1, p).lerp(project(rows, 0, 1, q), 0.5 + 0.5 * cos(a));
          p.x += 0.085 * sin(a) ** 2;
        }
        const k = i * (g.columns + 1) + j;
        const b = 0.88 - 0.56 * w + 0.083 * cos(11 * a + 4 * u) - 0.24 * sin(u * pi);
        p.x += (group.position.x - p.x) * u;
        p.y += (group.position.y + side * 0.45 * sin(a) - p.y) * w;
        p.z += (group.position.z - 0.45 * cos(a) - p.z) * w;
        g.points.setXYZ(k, p.x, p.y, p.z);
        g.color.setXYZ(k, b, 0.31 * b, 0.214 * b);
      }
    }
    g.finish();
    children.push(d.add("rims", new T.Mesh(g.g, tissue(0xffffff, "mucosa", 0.46, 14, 0.006)), parent));
    const cap = sheet(8, 60);
    for (let i = 0; i <= 8; i++)
      for (let j = 0; j <= 60; j++) {
        const a = (tau * j) / 60;
        project(rows, (a * rings) / tau, (1 - i / 8) * 1.16, p);
        const k = i * 61 + j;
        cap.points.setXYZ(k, p.x + 0.45 * sin((i * pi) / 16), p.y, p.z);
        const n = 0.084 + 0.023 * cos(a * 4);
        cap.color.setXYZ(k, n, 0.22 * n, 0.18 * n);
      }
    cap.finish();
    children.push(d.add("pockets", new T.Mesh(cap.g, tissue(0xffffff, "mucosa", 0.85, 13, 0.004)), group));
  }
  return (visible: boolean) => {
    for (const child of children) child.visible = visible;
  };
}
