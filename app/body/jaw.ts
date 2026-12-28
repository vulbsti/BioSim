import * as T from "three";
import { contour } from "./incision";
import { type BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { type Section } from "./cells";
import { tissue, v3, cos, sin, pi, smooth, bump } from "./tissue";

// Millimeters in the aligned atlas. The pivot is between the posterior
// condylar surfaces. This is an illustrated working-side chew, with a
// little forward translation on opening and lateral motion on closing.
export const pivot = v3(-0.61, 1579.5, -4.91);
export function chewingAt(t: number) {
  const progress = smooth(0.028, 0.21, t) + smooth(0.225, 0.44, t) + smooth(0.474, 0.673, t);
  const collect = smooth(0.741, 0.959, t);
  const phase = ((t - 0.085) * 3) / 0.7;
  const strength = smooth(0, 0.08, t) * (1 - smooth(0.707, 0.852, t));
  const pressure = (0.5 - 0.5 * cos(2 * pi * phase)) * strength;
  const opening = (0.237 - 0.196 * pressure) * (1 - collect);
  const lateral = 1.89 * sin(2 * pi * phase - 0.63) * strength;
  const forward = 14 * opening;
  const wet = 0.08 + 0.91 * smooth(0.07, 0.75, t);
  return { progress, collect, pressure, opening, lateral, forward, wet, t };
}
export type Chewing = ReturnType<typeof chewingAt>;
const backIds = [
  1254, 1255, 1256, 1257, 1261, 1262, 1263, 1264, 1268, 1269, 1270, 1271, 1275, 1276, 1277, 1278,
];

// Cut across both maxillae just above the roots. Clip the boundary
// triangles to the very same plane used to fill each open ring.
export function sectionMaxilla(g: T.BufferGeometry) {
  keepBelow(g, 1563.8);
}
export function rightHalf(g: T.BufferGeometry, x = -0.6) {
  g.rotateZ(Math.PI / 2);
  keepBelow(g, x);
  g.rotateZ(-Math.PI / 2);
}
function keepBelow(g: T.BufferGeometry, archPlane: number) {
  const loops = contour(g, "y", archPlane);
  const idx = g.index!.array,
    p = g.getAttribute("position"),
    n = g.getAttribute("normal");
  const positions = Array.from(p.array),
    normals = Array.from(n.array),
    triangles: number[] = [];
  function crossing(a: number, b: number) {
    const u = (archPlane - p.getY(a)) / (p.getY(b) - p.getY(a));
    const mix = T.MathUtils.lerp;
    const k = positions.length / 3;
    positions.push(mix(p.getX(a), p.getX(b), u), archPlane, mix(p.getZ(a), p.getZ(b), u));
    normals.push(mix(n.getX(a), n.getX(b), u), mix(n.getY(a), n.getY(b), u), mix(n.getZ(a), n.getZ(b), u));
    return k;
  }
  const face: number[] = [];
  for (let i = 0; i < idx.length; i += 3) {
    face.length = 0;
    for (let j = 0; j < 3; j++) {
      const a = idx[i + j],
        b = idx[i + ((j + 1) % 3)],
        below = p.getY(a) < archPlane;
      if (below) face.push(a);
      if (below !== p.getY(b) < archPlane) face.push(crossing(a, b));
    }
    for (let j = 2; j < face.length; j++) triangles.push(face[0], face[j - 1], face[j]);
  }
  for (const loop of loops) {
    const offset = positions.length / 3;
    const faces = T.ShapeUtils.triangulateShape(loop, []);
    for (const pt of loop) {
      positions.push(pt.x, archPlane, pt.y);
      normals.push(0, 1, 0);
    }
    for (const [a, b, c] of faces) triangles.push(offset + a, offset + c, offset + b);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  g.setIndex(triangles);
}

export function enamel(g: T.BufferGeometry, bottom: boolean) {
  const pos = g.getAttribute("position");
  const shades = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  g.computeBoundingBox();
  const box = g.boundingBox!;
  for (let i = 0; i < pos.count; i++) {
    const d = bottom ? box.max.y - pos.getY(i) : pos.getY(i) - box.min.y;
    const root = smooth(2.8, 9.5, d);
    const w = (0.956 - 0.422 * root) * (0.9 + 0.1 * smooth(-18, 22, pos.getX(i)));
    shades.setXYZ(i, w, w ** 1.39, w ** 2.4);
  }
  g.setAttribute("color", shades);
}
const crownHeight = (y: number, z: number) => bump((z - 45) / 23) * smooth(1516, 1542, y);
const groove = (x: number) => 1.2 - 3.3 * bump(x / 6.5);
// Shared final pose of chewing and first pose of swallowing.
export function readyTongue(g: T.BufferGeometry) {
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setY(i, y + crownHeight(y, pos.getZ(i)) * groove(pos.getX(i)));
  }
  const support = tongueSupport();
  support.register(g, true);
  support.bridge();
  return support.at;
}
const tongueSupport = () => refSurface(-15, 24, 3);
export function jaws(s: Section, group: T.Group, meshes?: BodyMeshes) {
  const mandible = new T.Group(),
    moving = new T.Group();
  group.add(mandible);
  moving.position.copy(pivot).negate();
  mandible.add(moving);
  const bones = tissue(0xcba887, "vessel", 0.54, 1.82, 0.093);
  const enamelPaint = new T.MeshStandardMaterial({ color: 0xfff2d9, roughness: 0.263, vertexColors: true });
  const front = enamelPaint.clone();
  const gum = tissue(0xb35755, "mucosa", 0.31, 2.4, 0.036);
  gum.vertexColors = false;
  const upperBone = tissue(0xcba887, "vessel", 0.54, 1.82, 0.093),
    upperGum = tissue(0xb35755, "mucosa", 0.31, 2.4, 0.036);
  upperGum.vertexColors = false;
  const back = refSurface(),
    base = refSurface();
  function asset(id: number, site: string, material: T.Material, bottom = false, iterations = 1) {
    const src = meshes?.structures.get("FJ" + id);
    if (!src) return;
    const g = refine(src, iterations);
    const m = s.add(site, new T.Mesh(g, material), bottom ? moving : group);
    m.userData.reference = "FJ" + id;
    return m;
  }
  asset(3289, "jaw", bones, true, 2);
  for (const id of [3269, 3375]) {
    const arch = asset(id, "jaw", upperBone);
    if (!arch) continue;
    sectionMaxilla(arch.geometry);
  }
  asset(1252, "jaw", upperGum, false, 2);
  asset(1253, "jaw", gum, true, 2);
  const crown = backIds;
  // Fade the fixed upper arch while the tongue carries the bite behind it.
  const upperBack = enamelPaint.clone(),
    upperFront = front.clone();
  const seeThrough = [
    { paint: upperBone, site: "jaw" },
    { paint: upperGum, site: "jaw" },
    { paint: upperBack, site: "back" },
    { paint: upperFront, site: "front" },
  ];
  for (let id = 1254; id <= 1281; id++) {
    const lower = id <= 1260 || (id >= 1268 && id <= 1274);
    const rear = crown.includes(id);
    const tooth = asset(
      id,
      rear ? "back" : "front",
      lower ? (rear ? enamelPaint : front) : rear ? upperBack : upperFront,
      lower,
      1,
    );
    if (tooth) {
      enamel(tooth.geometry, lower);
      if (id < 1268 && rear) (lower ? base : back).register(tooth.geometry, lower);
    }
  }
  const tonguePaint = tissue(0xcd6365, "mucosa", 0.334, 3.1, 0.081);
  tonguePaint.vertexColors = false;
  const tongue = asset(2761, "tongue", tonguePaint, false, 2);
  const support = tongueSupport();
  const pos = tongue?.geometry.getAttribute("position");
  const rest = pos?.clone();
  const height = rest
    ? Float32Array.from({ length: rest.count }, (_, i) => crownHeight(rest.getY(i), rest.getZ(i)))
    : null;
  const glands = tissue(0xd49a74, "vessel", 0.41, 1.61, 0.044);
  for (const id of [2765, 2766, 2767, 2768]) asset(id, "saliva", glands, true, 2);
  base.blend(true);
  back.blend(false);
  return {
    reveal(t: number, focus: string, above = false) {
      for (const { paint, site } of seeThrough) {
        const dim = !!focus && site !== focus;
        const alpha = above
          ? 0.016
          : (dim ? 0.135 : 1) * (focus === site ? 1 : 1 - 0.964 * smooth(0.745, 0.857, t));
        // Once the upper teeth retreat to show the transfer, rays can
        // reach the food. Merely dimming a neighbour keeps it selectable.
        paint.userData.receded = above || (t >= 0.805 && focus !== site);
        paint.opacity = alpha;
        if (paint.transparent !== alpha < 1) {
          paint.transparent = alpha < 1;
          paint.depthWrite = alpha === 1;
          paint.needsUpdate = true;
        }
      }
    },
    tongueAt: support.at,
    gap(x: number, z: number, q: Chewing) {
      const c = cos(q.opening),
        w = sin(q.opening);
      const upper = back.at(x, z) ?? 1537.2 - 0.23 * (z - 47);
      const sourceZ = pivot.z + (z - pivot.z - q.forward + 44 * w) / c;
      const floor = base.at(x - q.lateral, sourceZ) ?? 1535.4 - 0.28 * (sourceZ - 47);
      const lower = pivot.y + (floor - pivot.y) * c - (sourceZ - pivot.z) * w;
      return { upper, lower: Math.min(lower, upper - 1.05) };
    },
    update(q: Chewing) {
      mandible.position.copy(pivot).add(v3(q.lateral, 0, q.forward));
      mandible.rotation.x = q.opening;
      if (!tongue || !pos || !rest || !height) return;
      const raise = sin(pi * q.collect),
        sideways =
          (2.25 * sin(q.t * 24) - 3.7 * (1 - smooth(0.66, 0.759, q.t))) * (1 - q.collect) + 2.5 * raise;
      for (let i = 0; i < pos.count; i++) {
        const x = rest.getX(i),
          y = rest.getY(i),
          z = rest.getZ(i);
        const arch = height[i];
        const low = (z + 4) * q.opening;
        // Turn the working edge toward the molars. A shallow central groove
        // receives the pieces as the tongue returns to the midline.
        const lift = arch * (2.74 * raise * smooth(-1, 14, x) + q.collect * groove(x));
        pos.setXYZ(
          i,
          x + arch * sideways * smooth(-10, 20, x),
          y - low * (0.68 - 0.31 * q.collect) + lift + arch * 1.3 * q.pressure,
          z - q.opening * (24 + 22 * smooth(47, 66, z)),
        );
      }
      if (q.t > 0.665) {
        support.clear();
        support.register(tongue.geometry, true);
        support.bridge();
      }
      pos.needsUpdate = true;
      tongue.geometry.computeVertexNormals();
      tongue.geometry.boundingSphere = null;
    },
  };
}

// Rasterize the actual working surfaces once. Keep the highest point on
// lower crowns and the lowest on uppers, then sample at moving bite sites.
function refSurface(x0 = 5, z0 = 27, scale = 4) {
  const side = 144;
  const image = new Float32Array(side * side);
  const sx = (x: number) => scale * (x - x0),
    sz = (z: number) => scale * (z - z0);
  return {
    clear() {
      image.fill(0);
    },
    // Bridge the steep free edge as the soft bite moves off the teeth.
    // Propagate a slope limit in both directions so two neighbours on
    // the same crumb don't drop to opposite sides of a vertical wall.
    bridge() {
      const step = 0.94 / scale;
      for (const dir of [1, -1]) {
        const row = side * dir;
        for (let z = dir === 1 ? 1 : side - 2; z >= 1 && z < side - 1; z += dir) {
          for (let x = dir === 1 ? 1 : side - 2; x >= 1 && x < side - 1; x += dir) {
            const k = z * side + x;
            image[k] = Math.max(
              image[k],
              Math.max(image[k - dir], image[k - row]) - step,
              Math.max(image[k - row - dir], image[k - row + dir]) - 1.414 * step,
            );
          }
        }
      }
    },
    register(g: T.BufferGeometry, lower: boolean) {
      const pos = g.getAttribute("position"),
        index = g.index!.array;
      for (let j = 0; j < index.length; j += 3) {
        const a = index[j],
          b = index[j + 1],
          c = index[j + 2];
        const ax = sx(pos.getX(a)),
          bx = sx(pos.getX(b)),
          cx = sx(pos.getX(c));
        const az = sz(pos.getZ(a)),
          bz = sz(pos.getZ(b)),
          cz = sz(pos.getZ(c));
        const det = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
        if (Math.abs(det) < 1e-5) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
          x1 = Math.min(side - 1, Math.max(ax, bx, cx));
        const z0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))),
          z1 = Math.min(side - 1, Math.max(az, bz, cz));
        for (let z = z0; z <= z1; z++)
          for (let x = x0; x <= x1; x++) {
            const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / det,
              v = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / det;
            if (u < 0 || v < 0 || u + v > 1) continue;
            const y = pos.getY(a) * (1 - u - v) + pos.getY(b) * u + pos.getY(c) * v;
            const k = x + side * z;
            if (!image[k] || (lower ? y > image[k] : y < image[k])) image[k] = y;
          }
      }
    },
    // A soft bite bridges fissures. Limit the support to a few mm of
    // cusp relief about the sloping occlusal plane. Extrapolate the
    // plane between crowns, then smooth over a crumb's contact patch.
    blend(lower: boolean) {
      const copy = image.slice();
      for (let k = 0; k < image.length; k++) {
        const z = Math.floor(k / side) / scale + z0;
        const table = lower ? 1535.1 - 0.31 * (z - 47) : 1538.26 - 0.23 * (z - 47);
        image[k] = copy[k] ? Math.max(table - 1.69, Math.min(table + 1.69, copy[k])) : table;
      }
      for (let step = 0; step < 2; step++) {
        copy.set(image);
        for (let j = 4; j < side - 4; j++)
          for (let i = 4; i < side - 4; i++) {
            let d = 0;
            const k = j * side + i;
            for (let p = -4; p <= 4; p++) d += copy[k + p * (step ? side : 1)];
            image[k] = d / 9;
          }
      }
    },
    at(x: number, z: number) {
      const a = sx(x),
        b = sz(z),
        u = Math.floor(a),
        v = Math.floor(b);
      if (u < 0 || v < 0 || u >= side - 1 || v >= side - 1) return;
      const i = u + side * v;
      if (!image[i] || !image[i + 1] || !image[i + side] || !image[i + side + 1]) return;
      return (
        ((1 - a + u) * image[i] + (a - u) * image[i + 1]) * (1 - b + v) +
        ((1 - a + u) * image[i + side] + (a - u) * image[i + side + 1]) * (b - v)
      );
    },
  };
}
