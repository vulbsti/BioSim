import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import {
  tissue,
  diorama,
  v3,
  sin,
  cos,
  pi,
  sat,
  noise,
  sheet,
  bump,
  smooth,
  type InteriorScene,
} from "./tissue";
import { heatControl } from "./heatControl";

type Scene = ReturnType<typeof diorama>;
type XYZ = [number, number, number];
const cord: XYZ[] = [
  [-0.8, 1547, -41],
  [-0.8, 1529, -37],
  [-0.8, 1512, -35],
  [-0.8, 1497, -32],
  [-0.8, 1482, -30],
  [-0.8, 1464, -31],
  [-0.8, 1449, -35],
  [-0.8, 1431, -41],
  [-0.8, 1413, -48],
  [-0.8, 1397, -56],
  [-0.8, 1374, -65],
  [-0.8, 1357, -68],
];
function line(points: XYZ[], r: number, steps = 8) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
  return new T.TubeGeometry(curve, Math.max(steps * points.length, 16), r, 9);
}
const sphere = (d: Scene, id: string, m: T.Material, pos: XYZ, r: XYZ) => {
  const mesh = d.add(id, new T.Mesh(new T.SphereGeometry(1, 23, 17), m));
  mesh.position.fromArray(pos);
  mesh.scale.fromArray(r);
  return mesh;
};
function upperBody(d: Scene, meshes?: BodyMeshes) {
  const support = new Set<T.Material>();
  function context(color: number, opacity: number) {
    const m = tissue(color, "vessel", 0.56, 0.49, 0.023);
    m.opacity = opacity;
    m.transparent = true;
    m.depthWrite = false;
    m.side = T.FrontSide;
    support.add(m);
    return m;
  }
  function add(geo: T.BufferGeometry, m: T.Material) {
    const obj = d.add("", new T.Mesh(geo, m));
    obj.renderOrder = -2;
    return obj;
  }
  const name = (id: number) => meshes?.structures.get("FJ" + id);
  const coat = context(0xbdcdcf, 0.068),
    back = context(0xd8be96, 0.2),
    inside = context(0xbb8389, 0.36);
  function show(ids: number[], m: T.Material) {
    for (const id of ids) {
      const g = name(id);
      if (g) add(refine(g, 1), m);
    }
  }
  show(
    [3199, 3200, 3265, 3269, 3272, 3287, 3371, 3375, 3378, 3392, 3394, 3274, 3380, 3281, 3386, 3309, 3289],
    coat,
  );
  show([3176, 3177, 3161, 3164, 3167, 3170, 3172, 3158, 3160, 3163, 3166, 3169], back);
  show([3228, 3229, 3230, 3231, 3334, 3336, 3338, 3340, 3362], context(0xb4bcbf, 0.1));
  show([1775, 1822, 1831, 1769, 1817, 1770, 1782, 1827], inside);
  const brain = meshes?.get("brain")?.geometry;
  if (brain) add(brain.clone(), context(0xe5a69e, 0.124));
  add(line(cord, 5.37), context(0xffdfb4, 0.38));
  for (const [x, y, z] of cord.slice(1, -1)) {
    for (const side of [-1, 1]) {
      add(
        line(
          [
            [x, y, z],
            [x + side * 6, y, z + 1],
            [x + side * 14, y - 1, z + 4],
            [x + side * 20, y - 5, z + 6],
          ],
          1.1,
          4,
        ),
        back,
      );
    }
  }
  const outline = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
   varying vec3 pos; varying vec3 nor;varying float level;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    pos=p.xyz;nor=normalMatrix*normal;level=position.y;
    gl_Position=projectionMatrix*p;
   }`,
    fragmentShader: `
   varying vec3 pos;varying vec3 nor;varying float level;
   void main(){
    vec3 n=normalize(nor);
    float rim=1.-max(0.,dot(n,normalize(-pos)));
    float a=(.047+.47*pow(rim,2.45))*smoothstep(1315.,1390.,level);
    gl_FragColor=vec4(vec3(.2,.43,.54)*(.76+.24*rim),a);
    #include <colorspace_fragment>
   }`,
  });
  const skin = meshes?.get("skin")?.geometry;
  if (skin) {
    const surface = skin.clone(),
      tri = surface.index!.array,
      p = surface.getAttribute("position");
    const top: number[] = [];
    for (let j = 0; j < tri.length; j += 3)
      if (p.getY(tri[j]) > 1300) top.push(tri[j], tri[j + 1], tri[j + 2]);
    surface.setIndex(top);
    add(surface, outline).renderOrder = 1;
    support.add(outline);
  }
  return { support, skin };
}

// Use the posterior skin, not a floating label point, to place each
// enlarged cutaneous ending and pore. Keep the coil inside the dermis.
export function backSurface(geo?: T.BufferGeometry) {
  const ray = new T.Raycaster(v3(0, 0, -220), v3(0, 0, 1));
  const shape = geo ? new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide })) : null;
  const memo = new Map<string, number>();
  function at(x: number, y: number) {
    const key = x + "/" + y;
    const prior = memo.get(key);
    if (prior != null) return prior;
    ray.ray.origin.set(x, y, -220);
    const z = shape ? ray.intersectObject(shape)[0]?.point.z : undefined;
    const depth = z ?? -133 + 0.08 * (x + 52) + 0.12 * (y - 1390);
    memo.set(key, depth);
    return depth;
  }
  return { at, dispose: () => shape?.material.dispose() };
}
export function thermalPath(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const { support, skin } = upperBody(d, meshes);
  const signals: ((t: number, incoming: number, drive: number) => void)[] = [];
  const bright = (base: number, shine: number) => {
    const m = tissue(base, "vessel", 0.38, 1.72, 0.035);
    m.emissive.setHex(shine);
    return m;
  };
  const core = bright(0xf39844, 0xffb527);
  const back = backSurface(skin);
  // A translucent sample of dermis at the right upper back.
  const surface = sheet(10, 8);
  const px = -51,
    py = 1388;
  for (let i = 0; i <= surface.rows; i++) {
    for (let j = 0; j <= surface.columns; j++) {
      const u = i / surface.rows,
        v = j / surface.columns;
      const x = px + (u - 0.5) * 43,
        y = py + (v - 0.5) * 32,
        z = back.at(x, y);
      const k = i * 9 + j;
      surface.points.setXYZ(k, x, y, z - 0.41);
      const c = 0.65 + 0.3 * sin(pi * u) * sin(pi * v);
      surface.color.setXYZ(k, c, c * 0.58, c * 0.49);
    }
  }
  surface.finish();
  const skinPaint = tissue(0xffc29c, "mucosa", 0.48, 1.4, 0.023);
  skinPaint.transparent = true;
  skinPaint.opacity = 0.45;
  skinPaint.depthWrite = false;
  d.add("skin", new T.Mesh(surface.g, skinPaint));
  const sensory = 0x46ccef,
    motor = 0xffc156;
  // A flash passes along each fibre in its own section of the replay.
  // The skin to brain to skin order and colors carry the explanation.
  // The routes and timings are illustrative, never nerve recordings.
  function axon(id: string, pts: XYZ[], r: number, from: number, to: number, inward = false) {
    const g = line(pts, r, 11);
    const color = inward ? sensory : motor;
    const m = new T.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.43,
      vertexColors: true,
      emissive: color,
      emissiveIntensity: inward ? 0.62 : 0.38,
    });
    const uv = g.getAttribute("uv");
    const colors = new T.BufferAttribute(new Float32Array(uv.count * 3), 3).setUsage(T.DynamicDrawUsage);
    g.setAttribute("color", colors);
    const base = new T.Color(color),
      firing = new T.Color(inward ? 0xe6ffff : 0xffefcf).multiplyScalar(3.14);
    const mid = new T.Color();
    signals.push((t, input, drive) => {
      const gain = inward ? input : drive;
      const a = (t - from) / (to - from);
      for (let i = 0; i < uv.count; i += 10) {
        const p = uv.getX(i);
        const pulse = bump((p - a) / 0.156);
        const arrived = smooth(0, 0.05, a - p);
        const opacity = 0.302 + 0.34 * gain + 0.29 * arrived;
        mid
          .copy(base)
          .multiplyScalar(opacity)
          .lerp(firing, pulse * (0.52 + 0.47 * gain));
        for (let j = 0; j < 10; j++) colors.setXYZ(i + j, mid.r, mid.g, mid.b);
      }
      colors.needsUpdate = true;
    });
    return d.add(id, new T.Mesh(g, m));
  }
  const input = bright(0x38badc, 0x1c92c8);
  const output = bright(0xe99a47, 0xf1a929);
  const origin: XYZ = [-40, 1397, -119];
  const trunk: XYZ = [-11, 1403, -54];
  const fromCord: XYZ = [-3, 1408, -50];
  const ganglion: XYZ = [-24, 1406, -30];
  const end: XYZ = [-52, 1385, -119];
  for (let j = 0; j < 14; j++) {
    const x = px + 8 + 8 * cos(j * 3.88),
      y = py + 7 + 5.6 * sin(j * 3.88);
    const z = back.at(x, y);
    const tip: XYZ = [x, y, z + 0.1];
    const branch: XYZ = [-0.05 * j - 40, 1395 + 0.35 * j, -124];
    axon("skin", [tip, [x + 1.8 * cos(j * 5), y + 0.86, z + 2.4], branch, origin], 0.43, 0.018, 0.102, true);
    sphere(d, "skin", input, tip, [0.74, 0.64, 0.45]);
  }
  axon(
    "inward",
    [origin, [-38, 1397, -104], [-24, 1398, -90], [-17, 1402, -67], trunk, [-4, 1403, -56]],
    1.56,
    0.093,
    0.16,
    true,
  );
  sphere(d, "inward", input, [-14, 1403, -58], [3.39, 2.74, 3.67]).rotation.y = 0.45;
  sphere(d, "inward", input, [-4, 1403, -56], [1.96, 2.23, 2.13]);
  const ascending: XYZ[] = cord
    .slice(0, 9)
    .reverse()
    .map(([x, y, z]) => [x + 3.16, y, z + 2.31]);
  const relay: XYZ = [10.5, 1598, -29];
  axon(
    "inward",
    [[-4, 1403, -56], [-0.4, 1405, -49], ...ascending, [5, 1572, -34], relay],
    1.71,
    0.155,
    0.3,
    true,
  );
  sphere(d, "inward", input, relay, [3.81, 3.05, 3.44]);
  axon("inward", [relay, [10.1, 1608, -21], [5.8, 1616, -9], [2.4, 1623, 5.2]], 1.33, 0.291, 0.352, true);
  for (const id of [1760, 1808]) {
    const source = meshes?.structures.get("FJ" + id);
    if (source) d.add("control", new T.Mesh(refine(source, 2), core));
  }
  const preoptic = bright(0xffba44, 0xffda6e);
  sphere(d, "control", preoptic, [-0.6, 1624, 6.8], [4.67, 3.88, 3.82]);
  const descending: XYZ[] = cord.slice(0, 9).map(([x, y, z]) => [x - 3.42, y, z + 0.1]);
  axon(
    "cord",
    [[-2, 1623, 6], [-5, 1622, -7], [-9.4, 1602, -21], [-8.7, 1575, -35], ...descending, fromCord],
    1.81,
    0.44,
    0.607,
  );
  sphere(d, "cord", output, fromCord, [2.58, 3.8, 2.27]);
  axon("cord", [fromCord, [-8, 1406, -48], [-14, 1404, -44], [-20, 1403, -38], ganglion], 1.49, 0.602, 0.656);
  sphere(d, "outward", output, ganglion, [3.11, 5.11, 3.03]);
  for (let i = -1; i <= 1; i += 2) {
    axon(
      "outward",
      [ganglion, [-24.2, 1406 + 10 * i, -30 + 3 * i], [-23.7, 1406 + 25 * i, -30 + 6 * i]],
      0.81,
      0.64,
      0.74,
    );
    sphere(d, "outward", output, [-23.7, 1406 + 25 * i, -30 + 6 * i], [2.43, 4.7, 2.48]);
  }
  axon(
    "outward",
    [ganglion, [-23, 1400, -40], [-18, 1399, -53], [-24, 1393, -75], [-39, 1387, -95], end],
    1.8,
    0.655,
    0.807,
  );

  const sweatMat = new T.MeshPhysicalMaterial({
    color: 0x79dbfa,
    roughness: 0.11,
    clearcoat: 1,
    transparent: true,
    opacity: 0.89,
  });
  const secretory = bright(0xff9574, 0xee6b36);
  const pores = [
    [-56, 1386],
    [-43, 1379],
    [-64, 1394],
    [-63, 1380],
    [-49, 1387],
  ].map(([x, y], i) => {
    const z = back.at(x, y);
    const points: XYZ[] = [];
    for (let j = 0; j <= 72; j++) {
      const t = j / 72,
        a = t * 6.8 * pi;
      points.push([
        x + (2.6 + 0.67 * sin(2 * a)) * cos(a),
        y + 2.18 * sin(a),
        z + 8 + sin(a * 1.86) - 3.3 * t,
      ]);
    }
    points.push([x, y, z + 4.2], [x + 0.6, y + 0.5, z + 3], [x - 0.39, y - 0.19, z + 1.76], [x, y, z]);
    d.add("gland", new T.Mesh(line(points, 0.695, 2), secretory));
    axon(
      "outward",
      [end, [x + 4, y + 1, z + 10], [x + 3, y, z + 7.9], [x + 1.5, y - 1.38, z + 7.7]],
      0.57,
      0.788,
      0.838,
    );
    const bead = sphere(d, "gland", sweatMat, [x, y, z - 0.25], [1, 1, 1]);
    return { bead, i, x, y, z };
  });
  back.dispose();
  d.group.position.set(0, -1523, 0);
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(f, _dt, _b, target, _cut, t = 0.87) {
      const state = heatControl(f);
      const drive = sat(state.total / 6),
        warm = sat(state.ambient / 5);
      d.focus(target, support);
      for (const paint of signals) paint(t, warm, drive);
      skinPaint.emissive.setRGB(0.21 * warm + 0.38 * warm * bump((t - 0.085) / 0.055), 0.037, 0);
      input.emissiveIntensity = 0.167 + 0.22 * warm + 0.8 * bump((t - 0.17) / 0.124);
      output.emissiveIntensity = 0.21 + 0.19 * drive + 0.77 * bump((t - 0.655) / 0.071);
      core.emissiveIntensity = 0.17 + 0.28 * sat(state.feedback / 1.15) + 0.48 * bump((t - 0.402) / 0.052);
      preoptic.emissiveIntensity = 0.47 + 1.58 * bump((t - 0.412) / 0.052);
      secretory.emissiveIntensity = 0.086 + 0.62 * drive * smooth(0.8, 0.915, t);
      for (const { bead, z, i } of pores) {
        const onset = smooth(0.786 + 0.019 * i, 0.919 + 0.007 * i, t);
        const r = (0.14 + 2.94 * Math.sqrt(drive) * onset) * (0.52 + 0.53 * noise(i + 0.57));
        const den = 1 - ((0.6 * state.vapor) / Math.max(0.001, state.total)) * smooth(0.93, 1, t);
        bead.scale.set(r * den, r * den, r * 0.84 * den);
        bead.position.z = z - 0.41 - r * 0.49 * den;
      }
    },
  };
}
