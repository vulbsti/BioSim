import * as T from "three";
import { cellCount } from "./oxygenCarrier";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section } from "./cells";
import { sin, cos, pi, noise, sheet, tissue, smooth } from "./tissue";

type Pair = [number, number];
type Tile = { site: Pair; vertices: Pair[]; order: number; seed: number };
const rings = 8,
  rows = 6;
export const ductLength = 5.02;
// Use the same pocket centres at the fork, along its outlet and at the rim.
export const ductLayout = (arm: "upper" | "lower") => (arm === "upper" ? 0 : 73);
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
  // Shared edge points undergo the same displacement from both
  // pockets and on either side of the periodic seam.
  const interior = smooth(0, 0.5, x) * smooth(rows, rows - 0.5, x);
  const theta = a + interior * 0.025 * sin(8.2 * x - 5 * a) * cos(4.12 * x + 10 * a);
  return out.set(
    ductLength * u + interior * 0.021 * sin(6.62 * x + 14 * a) * cos(3.77 * x - 6 * a),
    0.13 * shift * sin(u * 5.6) + radius * sin(theta),
    -0.08 * sin(u * 3.6) - radius * cos(theta),
  );
}
// A deliberate move to the lip of one opening. Keep the entrance in the
// same place while the wall changes size, preserving its actual neighbors.
export function mouthFrame(arm: "upper" | "lower" = "upper") {
  const tiles = openings(ductLayout(arm)),
    point = new T.Vector3(),
    normal = new T.Vector3();
  return (seed: number, scale: number, group: T.Group) => {
    const tile = tiles.find((t) => t.seed === seed);
    if (!tile) return;
    const [x, y] = tile.site;
    project(x, y, 1.07, point);
    project(x, y, 0, normal);
    normal.subVectors(point, normal);
    if (arm === "lower") {
      point.y *= -1;
      normal.y *= -1;
    }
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
// Sample a continuous sheet over the curved wall of this one pocket.
// The enlarged cells only illustrate passage. Their count and speed
// are not regional blood-flow estimates.
const halfRow = 0.78,
  bend = 0.044,
  lift = 0.016;
export function bloodAtPoint(uv: T.Vector2) {
  const station = uv.x / (halfRow * 2) + 0.5;
  const offset = uv.y - bend * sin(uv.x * 8) - lift * cos(uv.x * 14);
  return station >= 0 && station <= 1 && Math.abs(offset) < 0.105 ? station : undefined;
}
const closeBed = `
// A network in the lining, drawn before the light and the wet film.
// Warp the center lines and join adjacent strands around tissue islands.
vec2 net=bedCoordinate*vec2(7.9,8.8);
vec2 bend=vec2(tissueField(posLocal*2.4+.2),tissueField(posLocal.yzx*3.4+.7));
net+=(bend-.5)*1.1;
net.y+=.37*sin(1.05*net.x+.41*net.y)+.36*sin(.69*net.x-.94*net.y)+.38*(marbling-.5);
net.x+=.33*sin(1.07*net.y+.30*net.x)+.127*sin(2.05*net.x+.68*net.y);
float row=floor(net.y+.5);
float side=net.y-row;
float crossRow=floor(net.y);
float width=.282+.083*(medium-.5)+.08*(bend.x-.5);
float tie=net.x*(.72+.12*sin(crossRow*5.13))+.37*cos(crossRow*1.93)+.36*sin(net.y*2.7+.7*net.x);
float crossLane=fract(tie)-.5;
float bridge=abs(crossLane)*1.29+.06;
float neck=max(0.,.13-abs(bridge-abs(side)));
float lane=min(abs(side),bridge)-neck*neck/.52;
float coverage=(1.-smoothstep(.12,.6,length(fwidth(net))))*smoothstep(.035,.29,surfaceUV.x);
float vessel=1.-smoothstep(width-.077,width+.036,lane);
float wallBand=1.-smoothstep(.012,.086,abs(lane-width));
// Integer periods close the replay at the end of a breath. Use
// different spacings and occasional gaps in the column of cells.
float pace=13.+floor(2.91*sin(1.63*row));
float path=net.x*.941-pace*passage+.77*sin(3.21*row);
float shift=path+.213*sin(path*6.283185*3./pace+7.1*row)+.194*cos(path*6.283185*2./pace-3.34*row);
float slot=mod(floor(shift),pace);
float occupied=fract(sin(21.5*slot+5.2*row)*127.71);
float center=fract(shift)-.5;
float radius=length(vec2(center*.96,side*1.60));
float disc=smoothstep(.09,.16,occupied)*(1.-smoothstep(.295,.448,radius))*(.19+.81*smoothstep(.035,.20,radius));
float top=exp(-23.*dot(vec2(center+.053,side+.08),vec2(center+.053,side+.08)));
float fill=smoothstep(-4.1,2.9,net.x+.23*row);
vec3 blood=mix(vec3(.305,.006,.047),vec3(.79,.018,.007),fill);
vec3 stain=mix(diffuseColor.rgb*vec3(.58,.24,.31),blood*.23+.11*diffuseColor.rgb, .85);
vec3 dyed=mix(diffuseColor.rgb*vec3(1.26,1.41,1.11),stain,vessel);
dyed=mix(dyed,blood,disc*.98);
dyed+=.184*top*disc+.028*wallBand*vec3(1.,.56,.26);
diffuseColor.rgb=mix(diffuseColor.rgb,dyed,coverage*.85);
roughnessFactor-=coverage*(vessel*.092+.043*disc);
bumpHeight+=coverage*(.67*vessel+.77*disc-.18*wallBand);
// One enlarged row remains in the sheet. Its sample spacing and
// oxygen curve agree with the cut through this capillary.
if(probeTrace.x>.5){
 float site=sampleUV.x/${halfRow * 2.0}+.5;
 float arc=sampleUV.y-${bend}*sin(sampleUV.x*8.)-${lift}*cos(sampleUV.x*14.);
 float wallDist=abs(arc);
 float cap=1.-smoothstep(.059,.088,wallDist);
 float inset=1.-smoothstep(.047,.065,wallDist);
 float fade=1.-smoothstep(.455,.53,abs(site-.5));
 float along=fract((site-passage)*${cellCount}.+.5)-.5;
 float range=length(vec2(along*.96,arc*7.9));
 float cell=(1.-smoothstep(.32,.425,range))*fade;
 float ring=smoothstep(.035,.23,range);
 float u=fract(site-along/${cellCount}.);
 float tint=mix(probeTrace.z,probeTrace.w,smoothstep(.22,.78,u));
 vec3 red=mix(vec3(.16,.004,.03),vec3(.92,.017,.008),smoothstep(.28,.99,tint));
 vec3 wet=mix(vec3(.48,.16,.105),vec3(.065,.002,.012),inset);
 vec3 face=red*(.38+.65*ring)+.38*vec3(1.,.59,.41)*exp(-108.*dot(vec2(along+.14,arc*7.+.19),vec2(along+.14,arc*7.+.19)));
 vec3 band=mix(wet,face,cell);
 float isolated=step(1.5,probeTrace.x);
 float distanceToCell=length(vec2((site-probeTrace.y)*${cellCount}.,arc*7.9));
 float cue=isolated*(1.-smoothstep(.066,.142,abs(distanceToCell-.615)));
 float activeArea=1.-smoothstep(.62,1.1,distanceToCell);
 diffuseColor.rgb*=mix(1.,.22,isolated);
 diffuseColor.rgb=mix(diffuseColor.rgb,band*mix(1.,.69+.71*activeArea,isolated),cap*fade);
 roughnessFactor=mix(roughnessFactor,.27,cap*fade);
 bumpHeight+=fade*(.41*cap+.64*cell*ring+.22*cell);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.05,.85,.25),cue);
}

`;
function spotlight(d: Section, parent: T.Group, g: T.BufferGeometry, id: string) {
  const m = id === "rims" ? tissue(0xef997d, "mucosa", 0.41, 40, 0.004) : vascular(false);
  const base = m.onBeforeCompile,
    key = m.customProgramCacheKey();
  const tint = { value: new T.Color() },
    phase = { value: 0 },
    band = { value: 0 },
    pulse = { value: 0 },
    probe = { value: new T.Vector4(0, 0, 0, 0) };
  m.customProgramCacheKey = () => key + "-active-" + id;
  m.onBeforeCompile = (s, renderer) => {
    base.call(m, s, renderer);
    s.uniforms.passage = pulse;
    if (id === "pockets") {
      s.uniforms.probeTrace = probe;
      s.vertexShader =
        "attribute vec2 sheetPoint; varying vec2 bedCoordinate,sampleUV;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n bedCoordinate=sheetPoint;sampleUV=uv1;",
        );
      s.fragmentShader =
        "varying vec2 bedCoordinate,sampleUV;uniform vec4 probeTrace;\n" +
        s.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          closeBed + "\n#include <normal_fragment_maps>",
        );
    }
    s.uniforms.breathTint = tint;
    s.uniforms.unitFill = phase;
    s.uniforms.strength = band;
    s.fragmentShader =
      "uniform vec3 breathTint;uniform float unitFill,strength,passage;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    float passing=exp(-pow(abs(surfaceUV.x-unitFill)*3.28,2.));
    outgoingLight+=breathTint*strength*(.009+.106*passing)+vec3(.009,.003,.001);
    #include <opaque_fragment>`,
      );
  };
  const slice = new T.BufferGeometry();
  for (const [k, a] of Object.entries(g.attributes)) slice.setAttribute(k, a);
  slice.setIndex(g.index);
  const mesh = d.add("selected-pocket", new T.Mesh(slice, m), parent);
  mesh.visible = false;
  return (
    seed: number,
    first: number,
    last: number,
    fill: number,
    flow: number,
    bloodPhase: number,
    trace?: T.Vector4,
  ) => {
    pulse.value = bloodPhase;
    if (trace) probe.value.copy(trace);
    else probe.value.x = 0;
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
  return (
    count: number,
    visible: boolean,
    selected: number,
    fill: number,
    flow: number,
    bloodPhase: number,
    trace?: T.Vector4,
  ) => {
    obj.visible = visible;
    g.setDrawRange(0, sizes[count]);
    if (tiles && one) {
      const index = tiles.findIndex((s) => s.seed === selected);
      one(
        index < 0 || !visible ? 0 : selected,
        sizes[index],
        sizes[index + 1],
        fill,
        flow,
        bloodPhase,
        trace,
      );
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
function face(tile: Tile, n: number, steps: number, profile: Profile, detail = false) {
  const piece = sheet(steps, n),
    pt = new T.Vector3();
  const [x, y] = tile.site,
    wave = noise(tile.seed + 3.84);
  const coords = detail ? new T.BufferAttribute(new Float32Array(piece.points.count * 2), 2) : undefined;
  const row = coords?.clone();
  if (coords && row) {
    piece.g.setAttribute("sheetPoint", coords);
    piece.g.setAttribute("uv1", row);
  }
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
      // Cartesian coordinates across the curved patch avoid a polar
      // seam and keep the moving cells on the same folds.
      if (coords) {
        const radius = 1.89 * reach + 0.3 * (1 - t);
        coords.setXY(k, radius * (a - x), radius * (b - y));
        // Normalize to this mouth's own rim for the enlarged row.
        // The raycaster interpolates uv1 over these same triangles.
        const extent = (0.84 * reach + 0.23 * (1 - t)) / Math.hypot(a - x, b - y);
        row!.setXY(k, extent * (a - x), extent * (b - y));
      }
      piece.points.setXYZ(k, pt.x, pt.y, pt.z);
      const blend = sin(t * pi);
      const hue = 0.83 + 0.17 * noise(tile.seed * 8.14) + 0.022 * grain + 0.042 * sin(12 * u + 2 * v);
      const shadow = outer
        ? 0.65 + 0.32 * smooth(0, 0.34, t)
        : entrance
          ? 0.27 + 0.51 * smooth(0.1, 0.56, t) - 0.21 * smooth(0.74, 1, t) + 0.16 * blend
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
    pockets.push(face(t, n, reduced ? 7 : 19, pocket, !reduced));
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
  return (
    cut: number,
    visible = true,
    selected = 0,
    fill = 0,
    flow = 0,
    bloodPhase = 0,
    trace?: T.Vector4,
  ) => {
    const n = tiles.length - Math.round(cut * tiles.length * 0.5);
    wall(n, visible, selected, fill, flow, bloodPhase, trace);
    cover(n, visible, selected, fill, flow, bloodPhase);
    mouths(n, visible, selected, fill, flow, bloodPhase);
    return n;
  };
}
export function outlet(side: number) {
  const group = new T.Group();
  const radius = side === 1 ? 0.464 : 0.412;
  group.scale.set(0.455, side * radius, radius);
  group.rotation.set(0.048 * side, side === 1 ? -0.19 : 0.135, side === 1 ? 0.182 : -0.142);
  group.position.set(
    ductLength + (side === 1 ? 0.82 : 1.017),
    side === 1 ? 0.752 : -0.837,
    side === 1 ? 0.142 : -0.103,
  );
  group.updateMatrix();
  return group;
}
// Faint bands move along the lumen and turn into the mouths during
// filling. Their course reverses when the local volume starts to fall.
// They only encode flow direction in a schematic group of alveoli.
export function airCue(d: Section, parent: T.Group, variant = 0) {
  const channels = openings(variant);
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
      }else{
        // A wave moves along the same curve in both directions. Its
  // phase follows local filling and fades out when flow stops.
  float moving=.5+.5*cos(6.2831853*(uv.x-turn*1.15+uv.y));
  float envelope=pow(max(0.,sin(uv.x*3.14159265)),.68);
  float brightness=uv.y>1.?1.32*pow(edge,.74):pow(edge,1.43)*(.52+.48*uv.x);
  alpha=brightness*envelope*(.153+.955*pow(moving,2.3));
      }
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    uniform vec3 tint;uniform float strength; varying float alpha;
    void main(){gl_FragColor=vec4(tint,strength*alpha);
      #include <colorspace_fragment>
    }`,
  });
  function band(form: ReturnType<typeof sheet>, offset: number) {
    const uv = form.g.getAttribute("uv");
    for (let k = 0; k < uv.count; k++) uv.setY(k, offset);
    const mesh = d.add("stream", new T.Mesh(form.g, mat), parent);
    mesh.renderOrder = 3;
    // Air is a viewing aid. A tap should reach the wall beneath it.
    mesh.raycast = () => {};
    return mesh;
  }
  const pt = new T.Vector3();
  const pieces = channels.map((tile, i) => {
    const form = sheet(32, 12);
    const mesh = band(form, noise(2.87 * i + 0.77));
    return { tile, mesh, form, i, narrow: undefined as boolean | undefined };
  });
  // Carry the directional cue around the ridge into both openings.
  // Sample the same two frames used to place the continuing tissue.
  const exits = [-1, 1].map((side) => {
    const form = sheet(46, 12);
    const frame = outlet(side);
    const path = new T.CatmullRomCurve3([
      new T.Vector3(ductLength - 2.1, 0.088 * side, -0.185 * side),
      new T.Vector3(ductLength - 0.38, 0.277 * side - 0.074, -0.22 * side),
      new T.Vector3(ductLength, 0.455 * side - 0.074, -0.08 * side),
      frame.position.clone(),
      new T.Vector3(2.54, 0, 0.05).applyMatrix4(frame.matrix),
    ]);
    for (let k = 0; k <= form.rows; k++) {
      const t = k / form.rows;
      path.getPointAt(t, pt);
      const r = 0.093 * Math.pow(sin(pi * t), 0.74);
      for (let j = 0; j <= form.columns; j++) {
        const a = (tau * j) / form.columns;
        form.points.setXYZ(k * (form.columns + 1) + j, pt.x, pt.y + r * sin(a), pt.z + r * cos(a));
      }
    }
    form.finish();
    const mesh = band(form, side === 1 ? 1.16 : 1.09);
    mesh.userData.continuation = true;
    return mesh;
  });
  return (fill: number, flow: number, cut: number, target: string, selected = 0, lumen = false) => {
    const speed = Math.sqrt(smooth(0.008, 1.95, Math.abs(flow)));
    paint.set(flow >= 0 ? 0x90efff : 0xffbc5a);
    mat.uniforms.single.value = +!!selected;
    mat.uniforms.turn.value = fill;
    mat.uniforms.strength.value =
      speed * (selected ? 0.98 : target === "stream" ? 0.97 : target ? 0.042 : 0.83);
    for (const mesh of exits) mesh.visible = lumen && !selected && speed > 0.005;
    for (const piece of pieces) {
      const { tile, form, mesh, i } = piece;
      mesh.visible =
        speed > 0.005 &&
        (selected ? tile.seed === selected : i % 2 === 0 && i < Math.ceil((1 - 0.5 * cut) * channels.length));
      if (!mesh.visible) continue;
      mesh.userData.seed = selected;
      if (piece.narrow === !!selected) continue;
      piece.narrow = !!selected;
      const [x, y] = tile.site;
      for (let k = 0; k <= form.rows; k++) {
        const t = k / form.rows,
          u = t;
        const s = smooth(0.02, 0.96, u),
          h = 0.22 + 0.4 * noise(i * 6.42);
        const v = x - Math.min(x * 0.95, selected ? 0.78 : 1.56 + noise(i + 2.98)) * (1 - s) ** 1.32;
        const fade = smooth(0, 0.08, u) * smooth(1, 0.85, u) * smooth(0.01, 0.45, v);
        const radius = h + (1.396 - h) * s * s;
        const width = selected
          ? (0.104 + 0.294 * t * t) * Math.pow(sin(pi * t), 0.43)
          : 0.103 * fade * Math.pow(sin(pi * t), 0.58) * (0.67 + 0.4 * t);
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
// The two sides share a curved ridge. Let the medial faces turn
// around it before extending forward into the two smaller ducts.
function crest(a: number, p: T.Vector3, q: T.Vector3) {
  project(rows, rings / 2, 1, p).lerp(project(rows, 0, 1, q), 0.5 + 0.5 * cos(a));
  const ridge = sin(a) ** 2;
  p.y += ridge * (0.092 * sin(3 * a + 0.6) + 0.054 * cos(5 * a + 1.1) + 0.017 * sin(9 * a));
  p.x += ridge * (0.085 + 0.042 * sin(4 * a + 1.2) + 0.018 * sin(11 * a));
}
function junction(group: T.Group, side: number) {
  const g = sheet(46, 144),
    p = new T.Vector3(),
    q = new T.Vector3(),
    dest = new T.Vector3();
  const tangent = new T.Vector3(0.68, 0, 0).applyQuaternion(group.quaternion);
  group.updateMatrix();
  for (let j = 0; j <= g.columns; j++) {
    const a = (tau * j) / g.columns,
      medial = a > pi ? sin(a) ** 2 : 0;
    if (a > pi) crest(a, p, q);
    else project(rows, (side * a * rings) / tau, 1, p);
    dest.set(0, sin(a), -cos(a)).applyMatrix4(group.matrix);
    const lip = 0.482 + 0.086 * cos(5 * a + side) + 0.031 * sin(11 * a);
    const angle = 8 * a + 0.47 * sin(4 * a) + 0.81 * side;
    for (let i = 0; i <= g.rows; i++) {
      const k = i * (g.columns + 1) + j,
        u = i / g.rows,
        w = smooth(0, 1, u);
      const start = u * (1 - u) ** 2,
        end = u * u * (1 - u);
      q.copy(p).lerp(dest, w).addScaledVector(tangent, -end);
      q.x += 0.885 * start * (1 - Math.sqrt(medial));
      q.y += side * 0.57 * start * medial;
      // Small bays and raised rims continue the pattern of openings
      // through the turn. Their relief disappears at both shared edges.
      const r = Math.hypot(1.22 * sin(0.5 * angle), 3.24 * (u - lip));
      const rim = Math.exp(-((r - 0.8) ** 2) / 0.031);
      const bay = 1 - smooth(0.21, 0.81, r);
      const curve = sin(pi * u) ** 2 * (0.105 * bay - 0.049 * rim + 0.019 * sin(10 * a + 7 * u));
      q.y += side * curve * sin(a);
      q.z -= curve * cos(a);
      g.points.setXYZ(k, q.x, q.y, q.z);
      const light = 0.76 - 0.338 * w + 0.064 * cos(11 * a + 4 * u) - 0.22 * bay + 0.15 * rim;
      g.color.setXYZ(k, light, light * (0.39 + 0.138 * rim), light * (0.294 + 0.11 * rim));
    }
  }
  g.finish();
  // Lay out the far half first so the same lining works for the axial
  // view and for a section through the middle of both outlets.
  const index = g.g.index!;
  const order: number[] = [];
  for (const near of [false, true]) {
    for (let j = 0; j < g.columns; j++) {
      if (cos((tau * (j + 0.5)) / g.columns) < 0 !== near) continue;
      for (let i = 0; i < g.rows; i++) {
        const start = (i * g.columns + j) * 6;
        for (let k = 0; k < 6; k++) order.push(index.getX(start + k));
      }
    }
  }
  g.g.setIndex(order);
  return g.g;
}
// Two smaller ducts share the final ring of the first duct.
export function branches(d: Section, parent: T.Group) {
  const p = new T.Vector3(),
    children: T.Mesh[] = [],
    split: T.BufferGeometry[] = [],
    cuts: ReturnType<typeof sleeve>[] = [];
  for (const side of [-1, 1]) {
    const group = outlet(side);
    parent.add(group);
    cuts.push(sleeve(d, group, true, false, side === 1 ? 87 : 126));
    for (const child of group.children) {
      const obj = child as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      obj.material.color.setScalar(0.368);
      children.push(obj);
    }
    const lining = junction(group, side);
    split.push(lining);
    children.push(d.add("rims", new T.Mesh(lining, vascular(true)), parent));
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
  return (visible: boolean, section = false) => {
    for (const child of children) child.visible = visible;
    for (const cut of cuts) cut(section ? 1 : 0, visible);
    for (const g of split) g.setDrawRange(0, g.index!.count / (section ? 2 : 1));
  };
}
