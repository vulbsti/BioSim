import * as T from "three";
import { v3, sheet, tissue, diorama, sin, cos, pi, bump, noise, smooth, type InteriorScene } from "./tissue";
import { contour, section } from "./incision";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { liquidSip, waterSurface, wetProfile } from "./swallowWater";
import { carryBite } from "./carryBite";
import { enamel, sectionMaxilla } from "./jaw";
import { swallowingPalate, palateHeight } from "./swallowPalate";
import { foldsAt, swallowLining, sectionThroughWall, markLevel } from "./swallowLining";
import { bodyIntake, fillingPass, releaseAtInlet } from "./bodyIntake";
import type { Frame } from "./model";
import { swallowAt, swallowSpan } from "./swallow";
import { swallowingChest } from "./swallowChest";
import { passageEye } from "./insideBend";
import { voiceBox } from "./larynx";
import { swallowBasin, coatRadius, mouthRadius } from "./swallowBasin";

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
  if (s < 0) {
    const p = oral.getPointAt(Math.max(0, 1 + s / 112));
    p.z -= 6.8 * smooth(-64, -23, s);
    return p;
  }
  // Carry the swallow beyond the lesser curvature into the open
  // body of the stomach before it settles on the dependent surface.
  const p = route.getPointAt(Math.min(1, s / 340)),
    inward = smooth(268, 294, s);
  p.x += inward * 17;
  p.z += inward * 8 - 6.8 * (1 - smooth(12, 98, s));
  return p;
}
const sideViewAngle = -1.07;
const inBody = (p: T.Vector3) => p.applyAxisAngle(v3(0, 1, 0), sideViewAngle);
function mouthful(place: number, drink: boolean, openness: number) {
  const { center, length, width } = swallowSpan(place, drink, openness);
  const radius = (t: number) => {
    // The lower sphincter admits a narrower leading edge.
    const u = center + length * t;
    const neck = 1 - (0.24 + 0.6 * (1 - openness)) * bump((u - 255) / 9);
    return width * neck * (drink ? wetProfile(t, center) : Math.sqrt(Math.max(0, 1 - t * t)));
  };
  return { center, length, radius };
}
const settlement = (water: boolean) => (water ? v3(27, 1129, 70) : v3(30, 1129.52, 70));

// A straight fall to the dependent wall passes through the lesser
// curvature. Turn toward the body of this stomach and back to its floor.
function aroundCurve(p: T.Vector3) {
  p.x += 11.6 * smooth(1206, 1180, p.y) * smooth(1139, 1166, p.y);
  return p;
}
function landmark(s: number, water: boolean) {
  const wet = smooth(281, 309, s),
    end = smooth(285, 319, s);
  const top = 1121.7 + 9.3 * Math.sqrt(smooth(298, 320, s)) - 0.37 + 5 * (1 - smooth(298, 320, s));
  return aroundCurve(point(s).lerp(water ? v3(25, top, 71) : settlement(false), water ? wet : end));
}

export function wallPoint(level: number) {
  return inBody(point(level));
}
// The two lenses see the same moving meshes. Use the centre of the mouthful,
// including its descent in the stomach, for both the pin and the follow camera.
export function followSwallow(place: number, water: boolean, open = 1) {
  const s = mouthful(place, water, open).center;
  return inBody(landmark(s, water));
}
export function swallowWindows(place: number, water: boolean, open = 1) {
  const at = followSwallow(place, water, open);
  const junction = inBody(point(266));
  const turn = smooth(145, 253, place);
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
// Stay behind the same trailing edge that deforms the wall. The turn
// into the stomach ends just inside the collar, leaving a view down
// toward the material on the folds. Dimensions share the atlas mm frame.
export function bolusEye(place: number, water: boolean, open = 1) {
  const { center: s, length } = mouthful(place, water, open);
  const trail = s - length - (water ? 4.8 : 5.5) + 2.68 * bump((s + 56) / 16);
  const u = trail;
  const eye = aroundCurve(point(u));
  const drop = smooth(294, 321, s);
  eye.lerp(v3(47, 1153, 58), drop);
  eye.x += 10 * sin(pi * drop);
  if (u < -112) eye.addScaledVector(point(-112).sub(point(-109)), (-112 - u) / 3);
  const end = smooth(265, 308, s);
  const ahead = aroundCurve(point(u + 13)).lerp(landmark(s, water), end);
  if (s < 0) ahead.lerp(point(s - 0.6 * length), 0.45 * bump((s + 55) / 24));
  const back = eye.clone().sub(ahead).normalize();
  const up = back
    .clone()
    .cross(v3(1, 0, 0))
    .normalize();
  const right = up.clone().cross(back);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert();
  return { eye, frame, u };
}

function swallowTurn(place: number) {
  return -0.934 * smooth(145, 253, place);
}
function axes(s: number, whole = false) {
  const center = point(s),
    dir = point(s + 0.45)
      .sub(point(s - 0.45))
      .normalize();
  const angle = whole ? 1.07 * smooth(-12, -55, s) : 1.07 + swallowTurn(s);
  const across = v3(sin(angle), 0, cos(angle)).cross(dir).normalize(),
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

// A flattened opening leaves room in front for the moving larynx.
function flatten(v: T.Vector3, p: T.Vector3, u: number) {
  const f = smooth(-66, -26, u) * (1 - smooth(47, 101, u));
  v.z += (p.z - v.z) * 0.28 * f;
  v.x *= 1 + 0.19 * f;
}
function passageLayers(add: ReturnType<typeof diorama>["add"], root: T.Group, whole = false, throat = false) {
  // Tissue from the throat through the lower sphincter. The cut edge,
  // mucosa and outer coat use the same cross sections at every time.
  const spans = [
    [-78, -12, "tube"],
    [-12, 14, "upper"],
    [14, 246, "tube"],
    [246, 268, "inlet"],
  ] as const;
  const marker = { value: -1 };

  const layers = spans
    .filter(([a]) => (throat ? a < -12 : !whole || a >= -12))
    .map(([start, b, name]) => {
      const a = start;
      const n = Math.ceil((b - a) / (whole ? 2.3 : 1.05));
      const rings = Array.from({ length: n + 1 }, (_, i) => {
        const s = a + ((b - a) * i) / n;
        return { s, ...axes(s, whole) };
      });
      const make = (m: T.MeshStandardMaterial, segs = whole ? 32 : 56) => {
        const surface = sheet(n, segs);
        // Only the close-up can pin a level along the tube. In the body
        // all three spans can share the same wall programs.
        if (!whole && a === 14) markLevel(m, marker);
        const mesh = add(name, new T.Mesh(surface.g, m), root);
        if (a === 14) mesh.userData.wallSpan = [a, b];
        return { ...surface, mesh };
      };
      const { lining, frame } = swallowLining(a, b);
      const inside = make(lining);
      inside.mesh.userData.lining = true;
      const outside = make(tissue(name === "inlet" ? 0xb85446 : 0x99413c, "muscle", 0.39, 1.4));
      const edges = [make(sectionThroughWall(), 10), make(sectionThroughWall(), 10)];
      return { rings, inside, outside, edges, frame };
    });
  const loc = v3();
  function move(
    opening: number,
    q: ReturnType<typeof swallowAt>,
    drink: boolean,
    shape: ReturnType<typeof mouthful>,
  ) {
    const { center: s, length, radius: extent } = shape;
    const closed = opening < 0.005;
    const cut = opening * 1.58;
    for (const { rings, inside, outside, edges, frame } of layers) {
      frame.z = cut;
      for (let i = 0; i < rings.length; i++) {
        const { s: u, center, across, out } = rings[i];
        const squeeze = bump((u - s + length + 11) / 13),
          around = bump((u - s) / (length * 1.06));
        const lower = smooth(242, 254, u);
        const rise = smooth(257, 268, u);
        const relax = lower * q.open + bump(u / 11) * q.upper;
        const pharynx = 1 - smooth(-41, -7, u);
        const resting = 1.52 + 2.6 * pharynx + 5.03 * relax - 0.94 * squeeze;
        const pressure = around * (1 - lower * (1 - q.open));
        const stretch = 1.74 + (drink ? 5.87 : 6.78) * pressure - 0.67 * squeeze;
        const contact = 1.19 + extent((u - s) / length) * (drink ? 1.052 : 1.095);
        // Flare the upper pharynx into the sides of the mouth. Start
        // inside the lining so an open tube never hangs above the tongue.
        const join = smooth(-48, -78, u);
        const openRadius = (1 - rise) * Math.max(resting, stretch, contact) + rise * mouthRadius;
        const inner = openRadius + join * (30.8 - openRadius);
        const outer =
          inner +
          (4.59 + 1.87 * squeeze + 2.43 * lower + 0.38 * lower * cos(u * 1.14)) * (1 - rise) +
          (coatRadius - mouthRadius) * rise;
        const pleat = foldsAt(u, inner, rise);
        const insert = (surface: typeof inside, j: number, a: number, r: number, light: number) => {
          const k = i * (surface.columns + 1) + j;
          loc
            .copy(center)
            .addScaledVector(across, r * sin(a))
            .addScaledVector(out, r * cos(a));
          flatten(loc, center, u);
          if (join > 0) {
            loc.y += (center.y - loc.y) * join * 0.41;
            light *= 1 - 0.31 * join;
          }
          surface.points.setXYZ(k, loc.x, loc.y, loc.z);
          if (whole && u < 6) light *= 0.29 + 0.71 * smooth(-12, 6, u);
          surface.color.setXYZ(k, light, light * (1 - 0.31 * squeeze), light * (1 - 0.31 * squeeze));
        };
        for (let j = 0; j <= inside.columns; j++) {
          const a = cut + ((2 * pi - 2 * cut) * j) / inside.columns;
          const ridge = pleat(a);
          insert(inside, j, a, inner + ridge, 0.94 + 0.24 * ridge);
          insert(
            outside,
            j,
            a,
            outer + 0.1 * (1 - rise) * cos(a * 4 + u * 0.32),
            0.95 + 0.12 * sin(0.63 * u + a),
          );
        }
        edges.forEach((edge, j) => {
          edge.mesh.visible = !closed;
          const a = j ? -cut : cut;
          const radius = inner + pleat(a);
          for (let t = 0; t <= edge.columns; t++)
            insert(edge, t, a, radius + ((outer - radius) * t) / edge.columns, 1);
        });
      }
      inside.finish();
      outside.finish();
      edges.forEach((e) => e.finish());
    }
  }
  return { marker, move };
}

function landing(
  s: number,
  drink: boolean,
  end: number,
  fillHeight: number,
  pooled: number,
  elapsed: number,
) {
  // Leave the tubular shape behind as the mouthful settles against the
  // lower wall. A sip spreads into a shallow basin, a bite stays cohesive.
  const settled = v3(),
    base = settlement(drink);
  const restAtBottom = (v: T.Vector3, r: number, a: number, t: number) => {
    if (!drink && !end) {
      aroundCurve(v);
      return;
    }
    const wave = (1 - t * t) * sin(t * 9 + 3 * cos(a) - 15 * elapsed);
    if (drink) {
      // The leading end lands first. As the rest pours in, shorten
      // the jet into the rising surface instead of flattening a ball.
      const fall = smooth(271 + (1 - t) * 10, 298 + (1 - t) * 11, s);
      const spread = 0.49 * r;
      const rise = smooth(1132, 1198, fillHeight);
      settled.set(
        25 + 27 * rise + spread * sin(a),
        fillHeight - 0.37 + (1 - t) * (1 - pooled) * 5 + 0.6 * wave,
        71 - 29 * rise + spread * cos(a),
      );
      aroundCurve(v.lerp(settled, fall));
      return;
    }
    settled.set(
      1.28 * r * sin(a) - 2.7 * t,
      -8.6 * t + 0.26 * (1 - end) * wave + 0.3 * sin(a * 3 + 4 * t) * (1 - t * t),
      0.97 * r * cos(a) + 1.1 * t,
    );
    aroundCurve(v.lerp(settled.add(base), end));
  };
  return restAtBottom;
}

function solid(color: number, kind: "muscle" | "mucosa" | "morsel" | "fluid" = "mucosa", scale = 1) {
  const m = tissue(color, kind, 0.36, scale);
  m.vertexColors = false;
  return m;
}
// Both the full figure and side section use the same moving atlas surfaces.
function upperPassage(scene: ReturnType<typeof diorama>, root: T.Group, meshes?: BodyMeshes) {
  const { add } = scene;
  const dentalArch = new T.Group();
  root.add(dentalArch);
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
  // Open the near lip at the same sagittal plane as the jaw. Leaving
  // the near half in place obscures the contact of the tongue and palate.
  const lipCut = new T.Plane(v3(-1, 0, 0).applyAxisAngle(v3(0, 1, 0), root.rotation.y), 0.25);
  function sagittal(id: number, color: number, edgeColor: number, alpha = 1) {
    const g = meshes?.structures.get("FJ" + id);
    if (!g) return;
    const gum = id === 1252 || id === 1253;
    const material = solid(color, id === 3289 ? "muscle" : "mucosa", gum ? 2.4 : 1.5);
    material.opacity = alpha;
    material.transparent = alpha < 1;
    material.depthWrite = alpha === 1;
    const form = refine(g, gum ? 2 : 1);
    const side = add("", new T.Mesh(form, material), dentalArch);
    side.userData.reference = "FJ" + id;
    const edge = add(
      "",
      new T.Mesh(
        section(contour(form, "x", 0.25))
          .rotateY(-pi / 2)
          .translate(0.25, 0, 0),
        solid(edgeColor, "muscle"),
      ),
      dentalArch,
    );
    return (riding: boolean) => {
      material.clippingPlanes = riding ? null : [lipCut];
      material.needsUpdate = true;
      edge.visible = !riding;
    };
  }
  const cheekEdges = [
    sagittal(2814, 0xb9615b, 0xde8975, 0.93),
    sagittal(1252, 0xb35755, 0xe58372),
    sagittal(1253, 0xb35755, 0xe58372),
    sagittal(3289, 0xdfbe98, 0xd1aa8a, 0.4),
  ];
  const arch = atlas(3375, "", 0xcba887, 0.63, dentalArch);
  if (arch) sectionMaxilla(arch.geometry);
  const toothPaint = new T.MeshStandardMaterial({ color: 0xfff2d9, roughness: 0.263, vertexColors: true });
  const nearCheek: T.Mesh[] = [];
  for (let id = 1254; id <= 1281; id++) {
    const src = meshes?.structures.get("FJ" + id);
    if (!src) continue;
    const g = refine(src, 1);
    enamel(g, id <= 1260 || (id >= 1268 && id <= 1274));
    const m = add("", new T.Mesh(g, toothPaint), dentalArch);
    m.userData.reference = "FJ" + id;
    if (id < 1268) nearCheek.push(m);
  }
  const pharynx = [2752, 2754, 2759].map((id) => atlas(id, "tube", 0xa5524d, 0.55));
  const roof = swallowingPalate(scene, root);
  for (const cheekSide of [-1, 1]) {
    const g = sheet(28, 34);
    for (let i = 0; i <= g.rows; i++)
      for (let j = 0; j <= g.columns; j++) {
        const u = i / g.rows,
          t = j / g.columns,
          k = i * (g.columns + 1) + j;
        const width = 13 + 19 * sin(0.28 + u * 2.52);
        const x = (1 - 0.64 * Math.pow(Math.abs(2 * t - 1), 1.67)) * width;
        g.points.setXYZ(k, cheekSide * x, 1517 + 40 * t, 12 + 64 * u);
        g.color.setXYZ(k, 0.78 + 0.11 * cos(19 * t), 0.58, 0.61);
      }
    g.finish();
    nearCheek.push(add("", new T.Mesh(g.g, tissue(0xdb7969, "mucosa", 0.35, 2.7, 0.12)), root));
  }
  const protect = voiceBox(add, atlas, root);
  let wasInside: boolean | undefined;
  function pose(
    elapsed: number,
    q: ReturnType<typeof swallowAt>,
    drink: boolean,
    travelling: boolean,
    collected?: typeof relaxed,
  ) {
    if (wasInside !== travelling) {
      wasInside = travelling;
      for (const section of cheekEdges) section?.(travelling);
      for (const m of nearCheek) if (m) m.visible = travelling;
      for (const m of pharynx) if (m) m.visible = !travelling;
    }
    const { center: s, length, radius: extent } = mouthful(q.place, drink, q.open);
    const raised = smooth(0.51, 1.08, elapsed) * (1 - smooth(1.57, 2.14, elapsed));
    roof(raised, travelling);
    if (tongue && relaxed && actual) {
      // The tip makes the first seal. Progress toward the pharynx only
      // once the trailing edge has passed each part of the hard palate.
      const behindBite = point(Math.min(0, s - length - 7.5)).z;
      const pressing = smooth(-95, -83, s) * (1 - smooth(1.21, 1.82, elapsed));
      // Let the contact wave rise around the mouthful. Constrain the top
      // of the tongue under its lower surface and release the groove as
      // the trailing edge passes. Both views share this deformation.
      const floor: Array<{ p: T.Vector3; bottom: number }> = [];
      if (s < 0) {
        for (let u = -112; u <= -44; u += 2) {
          const p = point(u);
          const behind = s - u;
          const r = Math.max(
            1.06 * extent(-behind / length),
            3.15 * (1 - smooth(length + 6, length + 15, behind)),
          );
          if (r > 0 && behind >= -length - 4) floor.push({ p, bottom: p.y - r - 0.5 });
        }
      }
      for (let i = 0; i < tongue.count; i++) {
        const x = relaxed.getX(i),
          y = relaxed.getY(i),
          z = relaxed.getZ(i);
        const u = (70 - z) / 60;
        const lift = (10 * bump((elapsed - 0.31 - 0.84 * u) / 0.42) + 3 * q.tongue) * smooth(1516, 1540, y);
        const nextZ = z - q.tongue * 3.5 * smooth(0.3, 0.99, u);
        const freeY = y + lift - 0.85;
        let limit = Infinity;
        if (Math.abs(x) < 17 && freeY > 1513)
          for (const { p, bottom } of floor) {
            limit = Math.min(limit, bottom + 0.057 * x * x + 0.092 * (nextZ - p.z) ** 2);
          }
        const d = freeY - limit;
        const press = Number.isFinite(d) ? 0.5 * (d + Math.sqrt(d * d + 2.2)) : 0;
        let moving = freeY - press * smooth(1513, 1529, y);
        const seal =
          pressing *
          smooth(18, 30, nextZ) *
          smooth(1520, 1539, y) *
          smooth(17, 7, Math.abs(x)) *
          smooth(0, 9, nextZ - behindBite);
        if (seal > 0) {
          const roofY = palateHeight(x, nextZ, raised);
          moving += seal * Math.max(0, roofY - 0.23 - moving);
        }
        const initial = collected && !drink ? 1 - smooth(0.045, 0.39, elapsed) : 0;
        tongue.setXYZ(i, x, moving + initial * ((collected?.getY(i) ?? moving) - moving), nextZ);
      }
      tongue.needsUpdate = true;
      actual.geometry.computeVertexNormals();
      actual.geometry.boundingSphere = null;
    }
  }
  return { pose, actual, protect, dentalArch };
}
export function swallowScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama();
  const { add, focus, dispose, group, firstHit } = scene;
  const root = new T.Group();
  root.rotation.y = sideViewAngle;
  group.add(root);
  const chest = swallowingChest(root, meshes);
  const shared: T.Material[] = [];
  for (const [name, alpha] of [
    ["skin", 0.24],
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
  let level = 0;
  const stomach = meshes?.get("stomach")?.geometry;
  const basin = stomach && swallowBasin({ add }, root, stomach, axes(268));
  const g = basin?.bowl;
  const { actual, protect, pose } = upperPassage(scene, root, meshes);
  const { marker, move } = passageLayers(add, root);
  let atWall = false;
  const lights = group.children.filter((m): m is T.Light => m instanceof T.Light);
  const normal = lights.map((m) => m.intensity);
  const beam = new T.PointLight(0xffdcc6, 19, 57, 1.57);
  beam.position.set(-0.23, 0.32, 0.22);
  const bounce = new T.PointLight(0xffcfaa, 330, 88, 1.57);
  bounce.position.set(45, 1154, 57);
  root.add(bounce);
  bounce.visible = false;
  group.add(beam);
  beam.visible = false;
  const body = sheet(42, 32);
  const binding = tissue(0xebbf79, "chyme", 0.34, 1.6, 0.081);
  const filler = binding.onBeforeCompile;
  binding.customProgramCacheKey = () => "gathered-core";
  binding.onBeforeCompile = function (sh, r) {
    filler.call(this, sh, r);
    sh.vertexShader = sh.vertexShader.replace(
      "posLocal=position;",
      `
      float azimuth=uv.y*6.2831853;
      float axis=uv.x*3.1415926;
      posLocal=vec3(cos(azimuth)*sin(axis),sin(azimuth)*sin(axis),1.75*cos(axis))*6.;
    `,
    );
  };
  const food = add("bolus", new T.Mesh(body.g, binding), root);
  const water = liquidSip();
  const film = waterSurface(),
    basinSurface = waterSurface(true);
  const sip = add("bolus", new T.Mesh(water.geometry, film.material), root);
  const flecks = add(
    "bolus",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), solid(0xfff9ec, "morsel"), 1260),
    root,
  );
  const crust = new T.Color(0xffe6ab),
    brown = new T.Color(0xe0a56b),
    mix = new T.Color();
  for (let i = 0; i < flecks.count; i++)
    flecks.setColorAt(
      i,
      mix.copy(i % 12 ? brown : new T.Color(0x874a11)).lerp(crust, noise(i * 7 + 3) ** 0.58),
    );
  const horizontal = g?.clone().rotateX(Math.PI / 2);
  const glaze = basinSurface.material;
  glaze.polygonOffset = true;
  glaze.polygonOffsetFactor = -1;
  glaze.polygonOffsetUnits = -1;
  const pool = add("bolus", new T.Mesh(new T.BufferGeometry(), glaze), root);
  pool.userData.pool = true;
  const crumbs = actual && carryBite(scene, root, actual.geometry, body);
  const collected = actual?.geometry.getAttribute("position").clone();
  const dot = new T.Object3D();
  const loc = v3();
  let last = -1,
    prevWater = false,
    prevLate = false,
    prevCut = -1,
    under = false;
  function update(
    f: Parameters<InteriorScene["update"]>[0],
    _dt: number,
    _breath: number,
    target: string,
    opening: number,
    elapsed = 0,
    late = false,
    study?: import("./depth").Study,
  ) {
    focus(target);
    const drink = f.water + f.intestinalWater + f.absorbed > 0;
    const inside = !!study?.lumen;
    const view = study?.swallowView ?? (inside ? "under-folds" : "route");
    atWall = view === "at-wall";
    marker.value = study?.wallLevel === undefined ? -1 : (study.wallLevel - 14) / 232;
    const travelling = view === "with-bite";
    if (travelling) opening = 0;
    const q = swallowAt(elapsed, late);
    chest.update(q.breathing, view, target, opening);
    protect(
      q.airway,
      q.cords,
      inside ? 0 : opening,
      inside,
      view === "route" || view === "chest" ? q.breathing : undefined,
      atWall,
    );
    const changed = travelling !== beam.visible;
    beam.visible = bounce.visible = travelling;
    if (changed) lights.forEach((m, i) => (m.intensity = normal[i] * (travelling ? 0.19 : 1)));
    if (travelling) {
      const { frame, u } = bolusEye(q.place, drink, q.open);
      root.matrixAutoUpdate = false;
      root.matrix.copy(frame);
      root.matrixWorldNeedsUpdate = true;
      beam.intensity = 14 + 60 * smooth(255, 291, u);
    } else if (changed) {
      root.matrixAutoUpdate = true;
      root.updateMatrix();
    }
    if (
      !changed &&
      last === elapsed &&
      prevWater === drink &&
      prevLate === late &&
      opening === prevCut &&
      under === inside
    )
      return;
    under = inside;
    for (const m of shared) m.visible = !inside && !travelling;
    last = elapsed;
    prevWater = drink;
    prevLate = late;
    prevCut = opening;
    const { center: s, length, radius: extent } = mouthful(q.place, drink, q.open);
    pose(elapsed, q, drink, travelling, collected);
    basin?.move(opening);
    move(opening, q, drink, { center: s, length, radius: extent });
    crumbs?.show(!drink);
    food.visible = flecks.visible = !drink && (!crumbs || elapsed > 0.12);
    const end = smooth(285, 319, s);
    const pooled = drink ? smooth(298, 320, s) : 0;
    const fillHeight = 1121.7 + 9.3 * Math.sqrt(pooled);
    sip.visible = drink && (!g || pooled < 0.999);
    pool.visible = !!g && pooled > 0;
    if (pool.visible && horizontal && g && pooled !== level) {
      level = pooled;
      pool.geometry.dispose();
      pool.geometry = poolBelow(g, horizontal, fillHeight);
    }
    const restAtBottom = landing(s, drink, end, fillHeight, pooled, elapsed);
    if (drink) {
      const clock = late ? elapsed - Math.min(2, Math.max(0, elapsed - 6.95)) : elapsed;
      film.time.value = basinSurface.time.value = clock;
      if (sip.visible) water.move(s, length, extent, clock, axes, flatten, restAtBottom);
      return;
    }
    function envelope(t: number, a: number) {
      const irregular =
        1 +
        0.054 * sin(6 * t + 5 * a + 0.7 * sin(3 * a)) +
        0.05 * sin(2 * a - 9 * t) +
        0.028 * cos(7 * a + 11 * t);
      return extent(t) * irregular;
    }
    for (let i = 0, k = 0; i <= 42; i++) {
      const t = -cos((i * pi) / 42),
        u = s + t * length * (1 - 0.34 * end),
        { center, across, out } = axes(u);
      if (crumbs) restAtBottom(crumbs.spine[i].copy(center), 0, 0, t);
      for (let j = 0; j <= 32; j++, k++) {
        const a = (j / 16) * pi,
          r = envelope(t, a) * (1 + 0.3 * end);
        loc
          .copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        flatten(loc, center, u);
        restAtBottom(loc, r, a, t);
        body.points.setXYZ(k, loc.x, loc.y, loc.z);
        const tint = 1 - 0.14 * sin(a * 3 + 8 * t + 0.6 * sin(5 * a));
        body.color.setXYZ(k, tint, tint, tint);
      }
    }
    const core = crumbs?.move(elapsed) ?? 1;
    body.finish();
    // Average around the collapsed rings of the two poles. The grid
    // has no angular derivative there, particularly visible from behind.
    const normalAtTip = body.g.getAttribute("normal");
    for (const i of [0, 42]) {
      const row = i ? 41 : 1;
      const tip = v3();
      for (let j = 0; j < 32; j++) tip.add(loc.fromBufferAttribute(normalAtTip, 33 * row + j));
      tip.normalize();
      for (let j = 0; j <= 32; j++) normalAtTip.setXYZ(33 * i + j, tip.x, tip.y, tip.z);
    }
    for (let i = 0; i < flecks.count; i++) {
      if (crumbs) crumbs.grain(i, dot);
      else {
        const t = noise(i * 137.5) * 1.87 - 0.94,
          a = noise(412 + i * 2) * pi * 2;
        const { center, across, out } = axes(s + t * length * (1 - 0.34 * end));
        const r = core * (envelope(t, a) * (1 + 0.3 * end) - 0.155);
        dot.position
          .copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        flatten(dot.position, center, s + t * length);
        restAtBottom(dot.position, r, a, t);
        dot.rotation.set(i * 0.2, i * 2, i);
      }
      const scale = core * (0.124 + noise(i * 0.8) ** 2 * 0.416);
      dot.scale.set(scale * (1.24 + noise(i + 9)), scale * (0.39 + 0.46 * noise(i)), scale * 0.84);
      dot.updateMatrix();
      flecks.setMatrixAt(i, dot.matrix);
    }
    flecks.instanceMatrix.needsUpdate = true;
    flecks.boundingSphere = null;
  }
  return {
    group,
    pick(ray) {
      const hit = firstHit(ray);
      const span = hit?.object.userData.wallSpan;
      if (!under && !atWall && span && hit?.uv)
        return "tube:" + Math.round(span[0] + (span[1] - span[0]) * hit.uv.x);
      const key = hit?.object.name ?? chest.pick(ray);
      return under && key && !["cords", "flap", "airway"].includes(key) ? undefined : key;
    },
    update,
    dispose: () => {
      dispose();
      chest.dispose();
      horizontal?.dispose();
      basin?.dispose();
      shared.forEach((m) => m.dispose());
    },
  };
}

// Follow the first swallow down the open wall. At the inlet look
// slightly down onto the landing area. Follow that surface through
// the quicker series of subsequent swallows, including a backward seek.
function arrivalWindow(
  s: number,
  drink: boolean,
  filling: boolean,
  level: number,
  held?: T.Vector4,
  fromMouth = false,
) {
  const bend = filling ? 1 : smooth(221, 304, s);
  const settle = filling ? 1 : smooth(287, 319, s);
  const rise = smooth(1131, 1191, level);
  const landing = held
    ? v3(held.x, held.y, held.z)
    : v3(30 + 25 * rise, level + 6.8 - 11 * rise, 70 - 24 * rise);
  const anchor = filling ? landing.clone() : landmark(s, drink);
  const center = anchor.clone();
  if (fromMouth && !filling && s < 31) {
    const turn = smooth(31, -24, s);
    const angle = 1.07 * turn;
    const axis = v3(sin(angle), 0.024 * turn, cos(angle));
    const scale = (drink ? 86 : 65) + turn * (drink ? 12 : 28) + 17 * smooth(-47, -95, s);
    center.y -= 3 * turn;
    return { key: "mouthful", kind: "swallow", scale, point: anchor.toArray(), axis, center } as const;
  }
  center.y = Math.min(1447, center.y);
  center.lerp(landing, settle);
  const scale = held
    ? Math.max(35, 4.1 * held.w)
    : (drink ? 86 : 65) + (drink ? 8 : 18) * bend + (-25 + 26 * rise) * settle;
  const axis = v3(-0.125 * bend, 0.49 * settle, 1);
  return { key: "mouthful", kind: "swallow", scale, point: anchor.toArray(), axis, center } as const;
}

// The same wall in the body's coordinates. Turn the cut to the front,
// along with the stomach cut. A single example runs only while selected.
// Keep the meal totals independent of this local replay.
export function bodyEsophagus(stomach: T.BufferGeometry, meshes?: BodyMeshes) {
  const scene = diorama();
  const { add, group, hits, dispose } = scene;
  let intake: ReturnType<typeof bodyIntake> | undefined;
  const wall = passageLayers(add, group, true);
  const head = new T.Group();
  group.add(head);
  let mouth: ReturnType<typeof upperPassage> | undefined;
  let throat: ReturnType<typeof passageLayers> | undefined;
  let lastMouth = "";
  let activePart = "",
    aboveThroat = false;
  const overlying = new Map<
    T.Material,
    { opacity: number; transparent: boolean; depthWrite: boolean; name: string }
  >();
  // Look through the tongue and voice box from the front. Keep the
  // original materials for the separate side view through the cheek.
  function front(cosine: number) {
    if (!head.visible || !mouth) return;
    mouth.dentalArch.visible = false;
    if (activePart) return;
    if (!overlying.size)
      head.traverse((o) => {
        if (o instanceof T.Mesh && o.name) {
          const m = o.material as T.Material;
          overlying.set(m, { opacity: 0, transparent: false, depthWrite: true, name: o.name });
        }
      });
    const axial = smooth(0.24, 0.94, Math.abs(cosine));
    for (const [m, state] of overlying) {
      state.opacity = m.opacity;
      state.transparent = m.transparent;
      state.depthWrite = m.depthWrite;
      const wall = state.name === "tube";
      const oral = state.name === "tongue" || state.name === "palate" || wall;
      m.opacity *= wall ? 0.18 : (oral ? 0.72 : 0.95) * (1 - axial * (oral ? 0.71 : 0.76));
      m.transparent = true;
      m.depthWrite = false;
    }
  }
  function side() {
    if (!head.visible || !mouth) return;
    mouth.dentalArch.visible = true;
    if (activePart) return;
    for (const [m, state] of overlying) {
      m.opacity = state.opacity;
      m.transparent = state.transparent;
      m.depthWrite = state.depthWrite;
    }
  }
  let receiver: ReturnType<typeof swallowBasin> | undefined, horizontal: T.BufferGeometry | undefined;
  const pocket = new T.Group();
  group.add(pocket);
  const surface = waterSurface(true);
  const pool = add("bolus", new T.Mesh(new T.BufferGeometry(), surface.material), pocket);
  pool.userData.pool = true;
  let level = -1;
  const bolus = sheet(28, 26),
    spine = Array.from({ length: bolus.rows + 1 }, () => v3()),
    skin = tissue(0xeabb65, "chyme", 0.32, 1.6, 0.085);
  const food = add("bolus", new T.Mesh(bolus.g, skin));
  const water = liquidSip(),
    film = waterSurface();
  const sip = add("bolus", new T.Mesh(water.geometry, film.material));
  const loc = v3();
  let windowAt: ReturnType<typeof arrivalWindow> | undefined;
  let last = "";
  function update(
    opening: number,
    frame: number | null,
    drink: boolean,
    late = false,
    initial?: Frame,
    filling = !!initial,
    target = "",
    fromMouth = false,
  ) {
    group.visible = true;
    const key = [
      opening,
      frame,
      drink,
      late,
      filling,
      target,
      initial?.water,
      initial?.stomach,
      initial?.stomachProtein,
      initial?.stomachFat,
      fromMouth,
    ].join("/");
    if (last === key) return;
    last = key;
    const path = initial && filling && frame !== null ? fillingPass(frame, late) : null;
    const seconds = path?.seconds ?? (frame ?? 0) / 30,
      phase = path?.phase ?? swallowAt(seconds, late);
    const shape = mouthful(phase.place, drink, phase.open);
    wall.move(opening, phase, drink, shape);
    // The first swallow begins on the tongue. Later arrivals repeat
    // only the last part of the trip through the stomach entrance.
    head.visible = !!(fromMouth && meshes && frame !== null);
    if (head.visible) {
      const at = path ? 3 : Math.min(3, seconds);
      const key = [at, drink, opening].join("/");
      if (key !== lastMouth) {
        lastMouth = key;
        mouth ??= upperPassage(scene, head, meshes);
        throat ??= passageLayers(add, head, true, true);
        const q = swallowAt(at);
        mouth.pose(at, q, drink, false);

        throat.move(opening, q, drink, mouthful(q.place, drink, q.open));
      }
    }
    const { center: s, length, radius } = shape;
    pocket.visible = frame !== null;
    if (pocket.visible && !receiver) {
      receiver = swallowBasin({ add }, pocket, stomach, axes(268, true), 1);
      horizontal = receiver.bowl.clone().rotateX(Math.PI / 2);
    }
    if (pocket.visible) receiver!.move(opening);
    let liquidLevel: number | undefined;
    const first = !!initial && !path && !drink;
    if (initial && (path || first)) {
      intake ??= bodyIntake(scene, receiver!.cavity);
      liquidLevel = intake.move(
        initial,
        path ?? fillingPass(0, false),
        aroundCurve(point(s)),
        first ? s : undefined,
      );
    } else if (intake) intake.root.visible = false;
    const part = fromMouth && !filling && opening > 0 ? target : "";
    scene.focus(part);
    if (head.visible && mouth) {
      const q = path ? swallowAt(3) : phase;
      const dimAir = part && part !== "airway";
      mouth.protect(
        q.airway,
        q.cords,
        opening,
        false,
        q.breathing,
        false,
        (dimAir ? 0.13 : 0.91) * (1 - smooth(-13, 5, q.place)),
      );
    }
    const held = intake?.focus(filling && opening > 0 ? target : "");
    activePart = part;
    aboveThroat = s < 0;
    windowAt =
      frame === null || opening === 0
        ? undefined
        : arrivalWindow(s, drink, !!path, liquidLevel ?? 1131, held, fromMouth);
    const inView =
      frame !== null && (fromMouth || s + length > 0) && (drink || !initial || s < releaseAtInlet);
    food.visible = inView && !drink;
    sip.visible = inView && drink;
    if (!inView) {
      pool.visible = false;
      return;
    }
    const width = (t: number) => radius(t) * (fromMouth ? 1 : smooth(-3, 3, s + length * t));
    const end = smooth(285, 319, s),
      pooled = drink ? smooth(298, 320, s) : 0;
    const fillHeight = liquidLevel ?? 1121.7 + 9.3 * Math.sqrt(pooled);
    const settle = landing(s, drink, end, fillHeight, pooled, seconds);
    pool.visible = !path && pooled > 0;
    if (drink) {
      const flowTime = late ? seconds - Math.min(2, Math.max(0, seconds - 6.95)) : seconds;
      surface.time.value = film.time.value = flowTime;
      if (pool.visible && horizontal && level !== pooled) {
        level = pooled;
        pool.geometry.dispose();
        pool.geometry = poolBelow(receiver!.bowl, horizontal, fillHeight);
      }
      sip.visible = pooled < 0.999;
      if (sip.visible) water.move(s, length, width, flowTime, axes, flatten, settle);
      return;
    }
    for (let i = 0, k = 0; i <= bolus.rows; i++) {
      const t = -cos((pi * i) / bolus.rows),
        u = s + length * t * (1 - 0.34 * end);
      const { center, across, out } = axes(u);
      flatten(spine[i].copy(center), center, u);
      for (let j = 0; j <= bolus.columns; j++, k++) {
        const a = (2 * pi * j) / bolus.columns;
        const grain = sin(8 * t + 5 * a + 0.6 * sin(4 * a));
        const r = width(t) * (1 + 0.064 * grain + 0.047 * sin(2 * a - 9 * t)) * (1 + 0.3 * end);
        loc
          .copy(center)
          .addScaledVector(across, r * sin(a))
          .addScaledVector(out, r * cos(a));
        flatten(loc, center, u);
        settle(loc, r, a, t);
        bolus.points.setXYZ(k, loc.x, loc.y, loc.z);
        bolus.color.setXYZ(k, 1 + 0.16 * grain, 0.94 + 0.13 * grain, 0.82 + 0.14 * grain);
      }
    }
    if (initial && intake) {
      intake.bend(bolus, spine, s);
      // The wet centre fills the gaps. Keep it under the fractured crust
      // at both ends, then draw just the pieces as they spread at the ring.
      const core = 0.72 * (1 - smooth(249, releaseAtInlet, s));
      const inner = v3();
      for (let i = 0, k = 0; i <= bolus.rows; i++) {
        const t = bolus.rows * 0.5 + (i - bolus.rows * 0.5) * core * 0.91;
        const index = Math.floor(t);
        inner.copy(spine[index]).lerp(spine[index + 1], t - index);
        for (let j = 0; j <= bolus.columns; j++, k++) {
          loc.fromBufferAttribute(bolus.points, k).sub(spine[i]).multiplyScalar(core).add(inner);
          bolus.points.setXYZ(k, loc.x, loc.y, loc.z);
        }
      }
    }
    bolus.finish();
  }
  return {
    group,
    // The main view has already positioned this exact tissue for the frame.
    posed: { group, update() {} },
    front,
    side,
    get windowAt() {
      return windowAt;
    },
    update,
    dispose() {
      intake?.dispose();
      horizontal?.dispose();
      receiver?.dispose();
      dispose();
    },
    pickPassage(ray: T.Raycaster, sites: { id: string }[], body = false) {
      if (!head.visible || !group.visible) return;
      const intersections = hits(ray);
      if (
        body &&
        aboveThroat &&
        (!activePart || activePart === "bolus") &&
        sites.some((site) => site.id === "bolus") &&
        intersections.some((h) => h.object === food || h.object === sip)
      )
        return "bolus";
      // Ignore inactive batches and the clipped side of the mouth.
      for (const h of intersections) {
        const name = h.object.name;
        if (!sites.some((s) => s.id === name)) continue;
        let item: T.Object3D | null = h.object;
        while (item && item !== group && item.visible) item = item.parent;
        if (item !== group) continue;
        const mat = (h.object as T.Mesh).material as T.Material;
        if (mat.clippingPlanes?.some((plane) => plane.distanceToPoint(h.point) < 0)) continue;
        return name;
      }
    },
    pickIntake(ray: T.Raycaster) {
      if (group.visible && pocket.visible) return intake?.pick(ray);
    },
    pick(ray: T.Raycaster) {
      if (!group.visible) return;
      return hits(ray).find((h) => h.object.parent === group);
    },
  };
}
