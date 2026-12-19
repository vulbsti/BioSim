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
export function openings(seed = 0): Tile[] {
  const sites = Array.from({ length: rings * rows }, (_, i): Pair => {
    const j = Math.floor(i / rings);
    return [
      j + 0.33 + 0.32 * noise(i + seed + 0.74),
      (i % rings) + 0.21 + 0.44 * (j % 2) + 0.34 * (noise(4 * i + seed + 0.17) - 0.5),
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
    (1 - smooth(0.91, 1, u)) *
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
// A deliberate move to the lip of one opening. Keep the entrance in the
// same place while the wall changes size, preserving its actual neighbors.
export function mouthFrame() {
  const tiles = openings(),
    point = new T.Vector3(),
    normal = new T.Vector3();
  return (seed: number, scale: number, group: T.Group) => {
    const tile = tiles.find((t) => t.seed === seed);
    if (!tile) return;
    const [x, y] = tile.site;
    project(x, y, 1.07, point);
    project(x, y, 0, normal);
    normal.subVectors(point, normal);
    group.rotation.set(-Math.atan2(normal.y, -normal.z), 0, 0);
    point.x -= ductLength * 0.5;
    group.position.copy(point).applyQuaternion(group.quaternion).multiplyScalar(-scale);
  };
}

type Batch = T.BufferGeometry[];
// Join by structure for picking. Ordering whole pockets by depth allows
// the slider to peel off their front rows without cutting a blind hole in
// the far wall. The entrance ridges and pocket lining move together.
// Keep the merged draw calls. One extra range per layer is enough to
// isolate the actual opening under a hit, including through the cut.
// The small vessels here are a moving texture on this pocket's lining.
// Unroll one wall into a disc. Vary lane spacing and add short bridges.
// The cells below this film carry no independent flow measurement.
const closeBed = `
 float a=surfaceUV.y*6.283185+.51;
 vec2 net=vec2(cos(a),sin(a))*cos(1.571*surfaceUV.x)*5.65;
 vec2 bend=vec2(tissueField(posLocal*2.45+marbling*.23),tissueField(posLocal.yzx*2.65+.85));
 net+=1.3*(bend-.5);
 net.x+=.37*sin(net.y*1.37+.52*net.x)+.87*(medium-.5);
 net.y+=.41*sin(net.x*1.26-net.y*.57)+.42*(marbling-.5)+.53*(medium-.5);
 float strand=floor(net.y);
 float across=fract(net.y)-.5;
 float tie=abs(fract(.77*net.x+.17*cos(3.*net.y)+.41*sin(floor(net.y+.5)*27.71))-.5);
 float corner=1.-smoothstep(.056,.192,abs(across));
 float bridge=(1.-smoothstep(.019,.14,tie))*(.39+.51*medium);
 float network=max(corner,bridge);
 float rowTime=passage*(.77+.19*sin(strand*13.2));
 float cellX=fract(net.x*1.47-rowTime+strand*.734)-.5;
 float cell=length(vec2(cellX*1.23,across*2.23));
 float disc=(1.-smoothstep(.26,.42,cell))*(.44+.56*smoothstep(.06,.25,cell));
 float mask=(1.-smoothstep(.22,.48,fwidth(net.y)))*smoothstep(.018,.31,surfaceUV.x);
 vec3 film=mix(vec3(.28,.068,.088),vec3(.69,.114,.089),.48+.52*sin(.45*net.x+.26*strand));
 outgoingLight=mix(outgoingLight,outgoingLight*(.36+film*.61)+film*.11,mask*(.44*network+.66*disc));
 outgoingLight+=mask*disc*.06*vec3(.75,.08,.035);
`;
function spotlight(d: Section, parent: T.Group, g: T.BufferGeometry, id: string) {
  const m = id === "rims" ? tissue(0xffe9af, "edge", 0.31, 19, 0.006) : vascular(false);
  const base = m.onBeforeCompile,
    key = m.customProgramCacheKey();
  const tint = { value: new T.Color() },
    phase = { value: 0 },
    band = { value: 0 },
    pulse = { value: 0 };
  m.customProgramCacheKey = () => key + "-active-" + id;
  m.onBeforeCompile = (s, renderer) => {
    base.call(m, s, renderer);
    s.uniforms.passage = pulse;
    s.uniforms.breathTint = tint;
    s.uniforms.unitFill = phase;
    s.uniforms.strength = band;
    s.fragmentShader =
      "uniform vec3 breathTint;uniform float unitFill,strength,passage;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    ${id === "pockets" ? closeBed : ""}
    float passing=exp(-pow(abs(surfaceUV.x-unitFill)*3.28,2.));
    outgoingLight+=breathTint*strength*(.021+.167*passing)+vec3(.045,.016,.006);
    #include <opaque_fragment>`,
      );
  };
  const slice = new T.BufferGeometry();
  for (const [k, a] of Object.entries(g.attributes)) slice.setAttribute(k, a);
  slice.setIndex(g.index);
  const mesh = d.add("selected-pocket", new T.Mesh(slice, m), parent);
  mesh.visible = false;
  return (seed: number, first: number, last: number, fill: number, flow: number, time: number) => {
    pulse.value = time;
    mesh.visible = !!seed;
    mesh.userData.seed = seed;
    if (!seed) return;
    slice.setDrawRange(first, last - first);
    tint.value.set(flow >= 0 ? 0x63eaff : 0xffac41);
    phase.value = fill;
    band.value = Math.sqrt(smooth(0.01, 1.95, Math.abs(flow)));
  };
}

export function pocketAt(hit: T.Intersection) {
  const fixed = hit.object.userData.seed as number | undefined;
  if (fixed) return "pocket-" + fixed;
  const ranges = hit.object.userData.openings as { tiles: Tile[]; sizes: number[] } | undefined;
  if (!ranges || hit.faceIndex == null) return hit.object.name;
  const index = hit.faceIndex * 3;
  const slot = ranges.sizes.findIndex((n) => n > index) - 1;
  return slot < 0 ? hit.object.name : "pocket-" + ranges.tiles[slot].seed;
}
function join(
  d: Section,
  parent: T.Group,
  id: string,
  all: Batch,
  m: T.MeshStandardMaterial,
  tiles?: Tile[],
) {
  const g = mergeGeometries(all)!;
  const obj = d.add(id, new T.Mesh(g, m), parent);
  const sizes = [0];
  for (const piece of all) {
    sizes.push(sizes.at(-1)! + piece.index!.count);
    piece.dispose();
  }
  const one = tiles ? spotlight(d, parent, g, id) : undefined;
  if (tiles) obj.userData.openings = { tiles, sizes };
  return (count: number, visible: boolean, selected: number, fill: number, flow: number, time: number) => {
    obj.visible = visible;
    g.setDrawRange(0, sizes[count]);
    if (tiles && one) {
      const index = tiles.findIndex((s) => s.seed === selected);
      one(index < 0 || !visible ? 0 : selected, sizes[index], sizes[index + 1], fill, flow, time);
    }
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
export function sleeve(d: Section, parent: T.Group, reduced = false, overview = reduced, variant = 0) {
  const tiles = openings(variant);
  const rings: Batch = [],
    pockets: Batch = [],
    surfaces: Batch = [];
  for (const t of tiles) {
    const n = t.vertices.length * (reduced ? (overview ? 5 : 3) : 9);
    rings.push(face(t, n, reduced ? 3 : 8, ring));
    pockets.push(face(t, n, reduced ? 7 : 19, pocket));
    surfaces.push(face(t, n, reduced ? 8 : 20, shell));
  }
  const sites = reduced ? undefined : tiles;
  const wall = join(d, parent, overview ? "sacs" : "pockets", pockets, vascular(reduced), sites);
  const cover = join(d, parent, overview ? "sacs" : "sleeve", surfaces, vascular(reduced), sites);
  const mouths = join(
    d,
    parent,
    overview ? "sacs" : "rims",
    rings,
    tissue(0xffffff, "edge", 0.35, 19, 0.006),
    sites,
  );
  return (cut: number, visible = true, selected = 0, fill = 0, flow = 0, time = 0) => {
    const n = tiles.length - Math.round(cut * tiles.length * 0.5);
    wall(n, visible, selected, fill, flow, time);
    cover(n, visible, selected, fill, flow, time);
    mouths(n, visible, selected, fill, flow, time);
    return n;
  };
}
// Faint bands move along the lumen and turn into the mouths during
// filling. Their course reverses when the local volume starts to fall.
// They only encode flow direction in a schematic group of alveoli.
export function airCue(d: Section, parent: T.Group) {
  const channels = openings();
  const paint = new T.Color();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { tint: { value: paint }, strength: { value: 0 }, single: { value: 0 }, turn: { value: 0 } },
    vertexShader: `
    varying float alpha;
    uniform float single,turn;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      float edge=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
      alpha=(.325+.675*edge)*pow(max(0.,sin(uv.x*3.14159265)),.66)*(.42+.58*uv.x);
      if(single>.5){
       float wave=pow(.5+.5*cos(10.4*(uv.x-turn)),2.);
       alpha*=pow(edge,3.35)*(.068+.48*wave);
      }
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
  return (fill: number, flow: number, cut: number, target: string, selected = 0) => {
    const speed = Math.sqrt(smooth(0.008, 1.95, Math.abs(flow)));
    paint.set(flow >= 0 ? 0x90efff : 0xffbc5a);
    mat.uniforms.single.value = +!!selected;
    mat.uniforms.turn.value = fill;
    mat.uniforms.strength.value = speed * (selected || target === "stream" ? 0.98 : target ? 0.055 : 0.7);
    for (const { tile, form, mesh, i } of pieces) {
      mesh.visible =
        speed > 0.005 &&
        (selected ? tile.seed === selected : i % 2 === 0 && i < Math.ceil((1 - 0.5 * cut) * channels.length));
      if (!mesh.visible) continue;
      mesh.userData.seed = selected;
      const [x, y] = tile.site;
      const jolt = (fill * 1.48 + noise(2.87 * i + 0.77)) % 1;
      for (let k = 0; k <= form.rows; k++) {
        const t = k / form.rows,
          u = selected ? t : jolt + (t - 0.5) * 0.31 * (flow > 0 ? 1 : -1);
        const s = smooth(0.02, 0.96, u),
          h = 0.22 + 0.4 * noise(i * 6.42);
        const v = x - Math.min(x * 0.95, selected ? 0.78 : 1.56 + noise(i + 2.98)) * (1 - s) ** 1.32;
        const fade = smooth(0, 0.08, u) * smooth(1, 0.85, u) * smooth(0.01, 0.45, v);
        const radius = h + (1.396 - h) * s * s;
        const width = selected
          ? (0.104 + 0.294 * t * t) * Math.pow(sin(pi * t), 0.43)
          : 0.072 * fade * sin(pi * t) * (0.22 + 0.78 * t) * (target === "stream" ? 1.33 : 1);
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
