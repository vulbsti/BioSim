import * as T from "three";
import { v3, sheet, tissue, diorama, sin, cos, pi, bump, noise, smooth, type InteriorScene } from "./tissue";
import { contour, section } from "./incision";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { swallowAt } from "./swallow";

// Millimetres in the BodyParts3D frame. Centreline follows 20 mm bands
// of FJ2563. FJ2761, FJ2770 and FJ2541 locate the tongue, flap and airway.
// The intervening pharynx, changing calibres and swallow are illustrative.
const oral = new T.CatmullRomCurve3([
  v3(0, 1545, 69),
  v3(0, 1549, 56),
  v3(0, 1551, 36),
  v3(0, 1541, 8),
  v3(0, 1520, -4),
  v3(0, 1496, -7),
  v3(0, 1468, -6),
]);
const route = new T.CatmullRomCurve3([
  v3(0, 1468, -6),
  v3(0, 1453, -6),
  v3(0, 1434, -7),
  v3(0, 1414, -16),
  v3(0, 1394, -19),
  v3(0, 1374, -26),
  v3(0, 1354, -28),
  v3(0, 1334, -29),
  v3(0, 1314, -29),
  v3(0, 1294, -25),
  v3(1, 1274, -20),
  v3(4, 1254, -12),
  v3(6, 1234, -4),
  v3(12, 1214, 12),
  v3(17, 1201, 18),
  v3(32, 1182, 24),
  v3(46, 1155, 48),
]);
function point(s: number) {
  return s < 0 ? oral.getPointAt(Math.max(0, 1 + s / 112)) : route.getPointAt(Math.min(1, s / 340));
}
const sideViewAngle = -1.07;
const inBody = (p: T.Vector3) => p.applyAxisAngle(v3(0, 1, 0), sideViewAngle);
const pathDistance = (place: number) => (place < 0 ? place * 0.86 : place);
const settlement = (water: boolean) => (water ? v3(27, 1129, 70) : v3(30, 1128.7, 70));

// The two lenses see the same moving meshes. Use the centre of the mouthful,
// including its descent in the stomach, for both the pin and the follow camera.
export function followSwallow(place: number, water: boolean) {
  const s = pathDistance(place);
  return inBody(point(s).lerp(settlement(water), smooth(285, 319, s)));
}
export function swallowWindows(place: number, water: boolean) {
  const at = followSwallow(place, water);
  const junction = inBody(point(266));
  const turn = smooth(217, 296, place);
  return [
    {
      key: "travelling",
      kind: "swallow",
      scale: 78 + 32 * (1 - smooth(-48, 6, place)) + 54 * turn,
      point: at.toArray(),
      axis: v3(-1.28 * turn, 0, 1),
      center: at,
    },
    {
      key: "junction",
      kind: "swallow",
      scale: 141,
      point: junction.toArray(),
      axis: v3(-1.27, 0, 1),
      center: junction.clone().add(v3(-2, -9, 4)),
    },
  ] as const;
}
const eye = v3(0.877, 0, 0.48);
function axes(s: number) {
  const center = point(s),
    dir = point(s + 0.45)
      .sub(point(s - 0.45))
      .normalize();
  const across = eye.clone().cross(dir).normalize(),
    out = dir.clone().cross(across).normalize();
  return { center, dir, across, out };
}
// Use the actual stomach triangles below a horizontal cross-section, capped
// by the corresponding contour. Both the raycaster and fragment shading
// see the same bowl. This is an illustrative sip, not the full dose.
function poolBelow(g: T.BufferGeometry, horizontal: T.BufferGeometry, height: number) {
  const waterline = section(contour(horizontal, "z", height))
    .rotateX(-Math.PI / 2)
    .translate(0, height, 0);
  const p = g.getAttribute("position"),
    idx = g.index!.array;
  const x = v3(),
    y = v3(),
    z = v3(),
    out: number[] = [];
  const cap = waterline.getAttribute("position");
  for (const k of waterline.index!.array) out.push(cap.getX(k), height, cap.getZ(k));
  waterline.dispose();
  const add = (a: T.Vector3, b: T.Vector3, c: T.Vector3) =>
    out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  const edge = (a: T.Vector3, b: T.Vector3, c: T.Vector3) => {
    const u = a.clone().lerp(b, (height - a.y) / (b.y - a.y)),
      v = a.clone().lerp(c, (height - a.y) / (c.y - a.y));
    if (a.y < height) add(a, u, v);
    else {
      add(b, c, v);
      add(v, u, b);
    }
  };
  for (let i = 0; i < idx.length; i += 3) {
    x.fromBufferAttribute(p, idx[i]);
    y.fromBufferAttribute(p, idx[i + 1]);
    z.fromBufferAttribute(p, idx[i + 2]);
    const A = x.y < height,
      B = y.y < height,
      C = z.y < height;
    if (A === B && B === C) {
      if (A) add(x, y, z);
    } else if (B === C) edge(x, y, z);
    else if (A === C) edge(y, z, x);
    else edge(z, x, y);
  }
  const surface = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(out, 3));
  surface.computeVertexNormals();
  return surface;
}
export function swallowScene(meshes?: BodyMeshes): InteriorScene {
  const { add, focus, dispose, group, pick } = diorama();
  const root = new T.Group();
  root.rotation.y = sideViewAngle;
  group.add(root);
  const shared: T.Material[] = [];
  for (const [name, alpha] of [
    ["skin", 0.24],
    ["lungs", 0.115],
    ["bones", 0.043],
  ] as const) {
    const geometry = meshes?.get(name)?.geometry;
    if (!geometry) continue;
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 N,V;varying float y;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 N,V; varying float y;
    void main(){ float rim=pow(1.-abs(dot(normalize(N),normalize(V))),2.);
    gl_FragColor=vec4(vec3(.35,.71,.91),${alpha.toFixed(3)}*(.16+rim*1.6)*smoothstep(1075.,1140.,y));}`,
    });
    shared.push(mat);
    root.add(new T.Mesh(geometry, mat));
  }
  function solid(color: number, kind: "muscle" | "mucosa" | "morsel" | "fluid" = "mucosa", scale = 1) {
    const m = tissue(color, kind, 0.36, scale);
    m.vertexColors = false;
    return m;
  }
  let level = 0;
  const g = meshes?.get("stomach")?.geometry;
  if (g) {
    const wall = solid(0x973f3b, "muscle");
    wall.side = T.BackSide;
    add("stomach", new T.Mesh(g.clone(), wall), root);
    const coat = solid(0xd8896a, "muscle");
    coat.side = T.FrontSide;
    coat.transparent = true;
    coat.opacity = 0.28;
    coat.depthWrite = false;
    add("stomach", new T.Mesh(g.clone(), coat), root);
  }
  // These bones, teeth, cartilage and muscles are actual atlas surfaces.
  // Use the far side to retain the opening through the cheek.
  function atlas(id: number, label: string, c: number, alpha = 1, parent = root) {
    const g = meshes?.structures.get("FJ" + id);
    if (!g) return;
    const m = solid(c, id === 2761 ? "mucosa" : "muscle", id === 2761 ? 2 : 1);
    m.opacity = alpha;
    m.transparent = alpha < 1;
    m.depthWrite = alpha === 1;
    return add(label, new T.Mesh(refine(g, id === 2761 ? 2 : 1), m), parent);
  }
  const actual = atlas(2761, "tongue", 0xc75954);
  const tongue = actual?.geometry.getAttribute("position");
  const relaxed = tongue?.clone();
  atlas(2814, "", 0xb9615b, 0.83);
  const jaw = atlas(3289, "", 0xe7c5a0, 0.28);
  if (jaw) {
    const x = jaw.geometry.getAttribute("position");
    const ids = Array.from(jaw.geometry.index!.array).filter((_, i, a) => x.getX(a[i - (i % 3)]) <= 2);
    jaw.geometry.setIndex(ids);
  }
  atlas(3375, "", 0xe7c5a0, 0.19);
  for (let i = 1268; i <= 1281; i++) atlas(i, "", 0xf7e7c6, 0.9);
  for (const id of [2752, 2754, 2759]) atlas(id, "tube", 0xa5524d, 0.55);
  // The hard palate arches over the tongue. Its near half is open.
  const palate = sheet(34, 42);
  for (let i = 0, k = 0; i <= 34; i++)
    for (let j = 0; j <= 42; j++, k++) {
      const u = i / 34,
        v = j / 42,
        r = 19 * sin(0.09 + 2.83 * u);
      palate.points.setXYZ(
        k,
        r * (v - 1),
        1556 + 5 * sin(pi * u) - 6 * (1 - v) ** 2 - 8 * smooth(0.66, 1, u),
        79 - 68 * u,
      );
    }
  palate.finish();
  add("tongue", new T.Mesh(palate.g, tissue(0xdb927d, "mucosa")), root);
  // Windpipe and cartilage remain anterior to the bolus. A brief lift and
  // tilt of the larynx accompanies inversion of the epiglottis.
  const airway = new T.Group();
  root.add(airway);
  const trachea = new T.CatmullRomCurve3([
    v3(0, 1360, -12),
    v3(0, 1400, -4),
    v3(0, 1440, 5),
    v3(0, 1483, 11),
  ]);
  const tracheal = add(
    "airway",
    new T.Mesh(new T.TubeGeometry(trachea, 52, 8.8, 26, false), solid(0xb57f72, "muscle")),
    airway,
  );
  const cart = solid(0x90b9b5);
  for (let j = 0; j < 19; j++) {
    const u = j / 19,
      d = trachea.getTangentAt(u);
    const ring = add("airway", new T.Mesh(new T.TorusGeometry(9, 1.38, 9, 34, 1.71 * pi), cart), airway);
    ring.position.copy(trachea.getPointAt(u));
    ring.quaternion.setFromUnitVectors(v3(0, 0, 1), d);
    ring.rotateZ(0.28 * pi);
  }
  atlas(2440, "airway", 0x83aeae, 0.93, airway);
  atlas(2808, "airway", 0x90b9b5, 0.37, airway);
  atlas(2772, "airway", 0xdab69f, 0.25, airway);
  const tilt = new T.Group();
  airway.add(tilt);
  tilt.position.set(0, 1487, 14);
  const flap = atlas(2770, "airway", 0x8bd5c4, 1, tilt);
  flap?.geometry.translate(0, -1487, -14);
  // Tissue from the throat through the lower sphincter. The cut edge,
  // mucosa and outer coat use the same cross sections at every time.
  const spans = [
    [-78, -12, "tube"],
    [-12, 14, "tube"],
    [14, 246, "tube"],
    [246, 285, "inlet"],
  ] as const;
  const layers = spans.map(([a, b, name]) => {
    const n = Math.ceil((b - a) / 1.28);
    const rings = Array.from({ length: n + 1 }, (_, i) => {
      const s = a + ((b - a) * i) / n;
      return { s, ...axes(s) };
    });
    const make = (m: T.MeshStandardMaterial, segs = 32) => {
      const surface = sheet(n, segs);
      const mesh = add(name, new T.Mesh(surface.g, m), root);
      return { ...surface, mesh };
    };
    const inside = make(tissue(0xcf6d61, "mucosa", 0.35, 2.1));
    const outside = make(tissue(name === "inlet" ? 0xb85446 : 0x99413c, "muscle", 0.39, 1.4));
    const edges = [make(tissue(0xf6baa2, "edge", 0.39, 2), 5), make(tissue(0xf6baa2, "edge", 0.39, 2), 5)];
    return { rings, inside, outside, edges };
  });
  const body = sheet(42, 32);
  const food = add("bolus", new T.Mesh(body.g, tissue(0xeeaa48, "chyme", 0.38, 2, 0.14)), root);
  const water = tissue(0x65c3ed, "fluid", 0.18, 1, 0.05);
  const sip = add("bolus", new T.Mesh(body.g, water), root);
  const flecks = add(
    "bolus",
    new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), solid(0xffdb8d, "morsel"), 57),
    root,
  );
  const horizontal = g?.clone().rotateX(Math.PI / 2);
  const glaze = solid(0x58b8ea, "fluid");
  glaze.emissive.setHex(0x144969);
  glaze.polygonOffset = true;
  glaze.polygonOffsetFactor = -1;
  glaze.polygonOffsetUnits = -1;
  const pool = add("bolus", new T.Mesh(new T.BufferGeometry(), glaze), root);
  pool.userData.pool = true;
  const dot = new T.Object3D();
  const loc = v3();
  let last = -1,
    prevWater = false,
    prevLate = false,
    prevCut = -1;
  function update(
    f: Parameters<InteriorScene["update"]>[0],
    _dt: number,
    _breath: number,
    target: string,
    opening: number,
    elapsed = 0,
    late = false,
  ) {
    focus(target);
    const drink = f.water + f.intestinalWater + f.absorbed > 0;
    if (last === elapsed && prevWater === drink && prevLate === late && opening === prevCut) return;
    last = elapsed;
    prevWater = drink;
    prevLate = late;
    prevCut = opening;
    const q = swallowAt(elapsed, late);
    const s = pathDistance(q.place),
      flip = q.airway;
    airway.position.set(0, 7 * flip, 3 * flip);
    tilt.rotation.x = -1.24 * flip;
    tilt.scale.y = 1 - 0.51 * flip;
    tracheal.scale.x = 1 - 0.035 * flip;
    if (tongue && relaxed && actual) {
      for (let i = 0; i < tongue.count; i++) {
        const x = relaxed.getX(i),
          y = relaxed.getY(i),
          z = relaxed.getZ(i);
        const u = (70 - z) / 60;
        const lift = (10 * bump((elapsed - 0.31 - 0.84 * u) / 0.42) + 3 * q.tongue) * smooth(1516, 1540, y);
        tongue.setXYZ(i, x, y + lift - 0.85, z - q.tongue * 3.5 * smooth(0.3, 0.99, u));
      }
      tongue.needsUpdate = true;
      actual.geometry.computeVertexNormals();
      actual.geometry.boundingSphere = null;
    }
    const closed = opening < 0.005;
    const cut = opening * 1.58;
    for (const { rings, inside, outside, edges } of layers) {
      for (let i = 0; i < rings.length; i++) {
        const { s: u, center, across, out } = rings[i];
        const squeeze = bump((u - s + 27) / 13),
          around = bump((u - s) / 22);
        const lower = smooth(248, 263, u);
        const relax = lower * q.open + bump(u / 11) * q.upper;
        const pharynx = 1 - smooth(-41, -7, u);
        const inner =
          1.65 +
          3.3 * pharynx +
          Math.max((drink ? 7 : 8.2) * around * (1 - lower * (1 - q.open)), 6.3 * relax) -
          1.13 * squeeze +
          6 * smooth(264, 285, u);
        const outer =
          inner +
          (5.05 + 1.7 * squeeze + 2.2 * lower + 0.5 * lower * cos(u * 1.34)) *
            (1 - 0.87 * smooth(270, 285, u));
        const insert = (surface: typeof inside, j: number, a: number, r: number, light: number) => {
          const k = i * (surface.columns + 1) + j;
          loc
            .copy(center)
            .addScaledVector(across, r * sin(a))
            .addScaledVector(out, r * cos(a));
          surface.points.setXYZ(k, loc.x, loc.y, loc.z);
          surface.color.setXYZ(k, light, light * (1 - 0.31 * squeeze), light * (1 - 0.31 * squeeze));
        };
        for (let j = 0; j <= inside.columns; j++) {
          const a = cut + ((2 * pi - 2 * cut) * j) / inside.columns;
          const pleat = (0.26 + 0.31 * (1 - around)) * cos(8 * a + 0.3 * sin(0.16 * u));
          insert(inside, j, a, inner + pleat, 0.92 + 0.32 * pleat);
          insert(outside, j, a, outer + 0.1 * cos(a * 4 + u * 0.32), 0.95 + 0.12 * sin(0.63 * u + a));
        }
        edges.forEach((edge, j) => {
          edge.mesh.visible = !closed;
          const a = j ? -cut : cut;
          const radius = inner + (0.26 + 0.31 * (1 - around)) * cos(8 * a + 0.3 * sin(0.16 * u));
          for (let t = 0; t <= edge.columns; t++)
            insert(edge, t, a, radius + ((outer - radius) * t) / edge.columns, t === 3 ? 0.45 : 1);
        });
      }
      inside.finish();
      outside.finish();
      edges.forEach((e) => e.finish());
    }
    food.visible = flecks.visible = !drink;
    const length = (drink ? 24 : 17.25) * (0.65 + 0.35 * smooth(-82, -40, s));
    const end = smooth(285, 319, s);
    const pooled = drink ? smooth(298, 320, s) : 0;
    const fillHeight = 1120 + 11 * Math.sqrt(pooled);
    sip.visible = drink && (!g || pooled < 0.999);
    pool.visible = !!g && pooled > 0;
    if (pool.visible && horizontal && g && pooled !== level) {
      level = pooled;
      pool.geometry.dispose();
      pool.geometry = poolBelow(g, horizontal, fillHeight);
    }
    // Leave the tubular shape behind as the mouthful settles against the
    // lower wall. A sip spreads into a shallow basin, a bite stays cohesive.
    const settled = v3(),
      base = settlement(drink);
    const restAtBottom = (v: T.Vector3, r: number, a: number, t: number) => {
      if (!drink && !end) return;
      const wave = (1 - t * t) * sin(t * 9 + 3 * cos(a) - 15 * elapsed);
      if (drink) {
        // The leading end lands first. As the rest pours in, shorten
        // the jet into the rising surface instead of flattening a ball.
        const fall = smooth(271 + (1 - t) * 10, 298 + (1 - t) * 11, s);
        const spread = 0.49 * r;
        settled.set(
          25 + spread * sin(a),
          fillHeight - 0.37 + (1 - t) * (1 - pooled) * 5 + 0.6 * wave,
          71 + spread * cos(a),
        );
        v.lerp(settled, fall);
        return;
      }
      settled.set(1.28 * r * sin(a), -8 * t + 0.39 * wave, 0.93 * r * cos(a));
      v.lerp(settled.add(base), end);
    };
    function envelope(t: number, a: number) {
      const irregular = drink
        ? 1 + 0.04 * sin(8 * t + 3 * a)
        : 1 + 0.065 * sin(9 * t + 5 * a + 0.7 * sin(3 * a)) + 0.06 * sin(2 * a - 19 * t);
      return (drink ? 6.04 : 7.74) * Math.sqrt(Math.max(0, 1 - t * t)) * irregular;
    }
    for (let i = 0, k = 0; i <= 42; i++) {
      const t = i / 21 - 1,
        u = s + t * length * (1 - 0.34 * end),
        { center, across, out } = axes(u);
      for (let j = 0; j <= 32; j++, k++) {
        const a = (j / 16) * pi,
          r = envelope(t, a) * (1 + 0.3 * end);
        loc
          .copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        restAtBottom(loc, r, a, t);
        body.points.setXYZ(k, loc.x, loc.y, loc.z);
        const tint = 1 - 0.14 * sin(a * 3 + 8 * t + 0.6 * sin(5 * a));
        body.color.setXYZ(k, tint, tint, tint);
      }
    }
    body.finish();
    if (!drink) {
      for (let i = 0; i < flecks.count; i++) {
        const t = noise(i * 137.5) * 1.87 - 0.94,
          a = noise(412 + i * 2) * pi * 2;
        const { center, across, out } = axes(s + t * length * (1 - 0.34 * end));
        const r = envelope(t, a) * (1 + 0.3 * end);
        dot.position
          .copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        restAtBottom(dot.position, r, a, t);
        dot.rotation.set(i * 0.2, i * 2, i);
        dot.scale.setScalar(0.37 + noise(i * 0.8) * 0.62);
        dot.scale.x *= 1.4;
        dot.updateMatrix();
        flecks.setMatrixAt(i, dot.matrix);
      }
      flecks.instanceMatrix.needsUpdate = true;
      flecks.boundingSphere = null;
    }
  }
  return {
    group,
    pick,
    update,
    dispose: () => {
      dispose();
      horizontal?.dispose();
      shared.forEach((m) => m.dispose());
    },
  };
}
