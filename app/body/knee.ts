import * as T from "three";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import {
  diorama,
  tissue,
  sheet,
  pi,
  sin,
  cos,
  smooth,
  sat,
  noise,
  bump,
  v3,
  type InteriorScene,
} from "./tissue";
import { legMuscles, movementFocus } from "./legMuscles";
import { kneeSection, capLayer, loopGrid } from "./jointSection";
import { jointPads } from "./jointPads";
import { menisci } from "./menisci";
import type { KneePose } from "../simulation/knee";

// BodyParts3D millimetres. The transverse knee axis is near (−80,466,−26).
// Rotate into right lateral view with a horizontal femur. Reorient pelvis
// around the centre of the femoral head so that the hip is flexed too.
const seated = new T.Matrix4().set(0, -1, 0, 466, 0, 0, 1, 26, -1, 0, 0, -80, 0, 0, 0, 1);
const rotateHip = (v: T.Vector3) => v.set(v.y - 9 - 425, 9 - (v.x + 425), v.z);
const foot = [
  3189, 3190, 3191, 3192, 3195, 3300, 3301, 3302, 3305, 3308, 3310, 3319, 3320, 3321, 3324, 3351, 3353, 3355,
  3357, 3359, 3360, 3364, 3370, 3372, 3373, 3376, 3377, 3385,
];
type Section = ReturnType<typeof diorama>;

export function legScene(parts?: BodyMeshes) {
  return buildLeg(parts, false);
}
export function plateauScene(parts?: BodyMeshes) {
  return buildLeg(parts, true);
}
function buildLeg(parts: BodyMeshes | undefined, above: boolean): InteriorScene {
  const d = diorama();
  const femoral = d.group,
    lower = new T.Group(),
    patella = new T.Group();
  femoral.add(lower, patella);
  const paints = new Map<string, T.MeshStandardMaterial>();
  const raw = (id: number) => parts?.structures.get("FJ" + id);
  function bone(name: string, id: number, parent = femoral) {
    const g = raw(id);
    if (!g) return;
    const geo = refine(g, foot.includes(id) ? 1 : 2).applyMatrix4(seated);
    const pos = geo.getAttribute("position"),
      v = v3(),
      paint = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (id === 3152) rotateHip(v);
      if (id === 3381) v.sub(v3(6, 37, 1));
      if (parent === lower) v.x += 8;
      pos.setXYZ(i, v.x, v.y, v.z);
      const shade = 0.88 + 0.04 * sin(0.25 * v.x + 0.1 * v.z) + 0.067 * noise(i);
      paint.setXYZ(i, shade, shade, shade);
    }
    geo.computeVertexNormals();
    geo.setAttribute("color", paint);
    if (!paints.has(name)) {
      const bone = tissue(0xe0c9a9, "vessel", 0.49, 0.38, 0.13);
      bone.vertexColors = true;
      paints.set(name, bone);
    }
    return d.add(name, new T.Mesh(geo, paints.get(name)!), parent);
  }
  bone("hip", 3152);
  const femur = bone("femur", 3365),
    shin = bone("tibia", 3387, lower);
  const thigh = femur && cartilage(d, femur, false, false, above);
  const tibia = shin && cartilage(d, shin, true, false, above);
  const glide = thigh && tibia ? menisci(d, thigh, tibia, above) : undefined;
  if (above) {
    if (femur) femur.visible = false;
    if (thigh) thigh.visible = false;
    lower.rotation.y = pi / 2;
    return {
      ...d,
      update(_f, _dt, _breath, target, _cut, _t, _, study) {
        if (study?.knee) glide?.(study.knee);
        d.focus(target);
      },
    };
  }
  bone("fibula", 3366, lower);
  const cap = bone("patella", 3381, patella);
  const capCoat = cap && cartilage(d, cap, false, true);
  for (const id of foot) bone("foot", id, lower);
  const stack = legMuscles(d, raw, seated, rotateHip, lower);
  const cuff = weight(d, lower),
    hammer = reflexHammer(d);
  const tissueMotion = [
    [1433, "rectus", 0xac473e],
    [1442, "outer", 0x953832],
    [1443, "inner", 0xb95746],
    [1441, "deep", 0x833731],
  ].map(([id, name, color]) => muscle(d, raw(Number(id)), String(name), Number(color)));
  const lift = strap(d, "tendon", 22),
    pull = strap(d, "ligament", 14);
  const lateral = strap(d, "side", 7),
    medial = strap(d, "medial", 12),
    anterior = strap(d, "acl", 10),
    posterior = strap(d, "pcl", 11);
  // The cartilage and its bone share their vertices. Restore the
  // complete outline for sampling where the coating tapers off.
  const envelope = (bone: T.Mesh, coat: T.Mesh) =>
    new T.BufferGeometry()
      .setAttribute("position", coat.geometry.getAttribute("position"))
      .setIndex(bone.geometry.index);
  const pads =
    femur && shin && cap && thigh && tibia && capCoat
      ? jointPads(d, envelope(femur, thigh), envelope(shin, tibia), envelope(cap, capCoat), lower)
      : undefined;
  const slice = kneeSection(d);
  const { focus, pick } = movementFocus(d);
  const upper = v3(),
    lowerTip = v3(),
    tubercle = v3();
  const under = v3(-84, 53.5, 6),
    condyle = v3(-6, 2, 28);
  return {
    ...d,
    pick,
    update(_f, _dt, _breath, target, _opening, _t, _, study) {
      const k = study?.knee;
      if (!k) return;
      // Rigid segment motion, never deform the bones.
      // Turn the seated local axes into a right-side view of the
      // walking leg. The joint centre stays at the camera target.
      const step = study.kneeStep;
      femoral.rotation.z = step ? step.hip - pi / 2 : 0;
      lower.rotation.z = -k.angle;
      lower.position.set((k.shift - 8) * cos(k.angle), -(k.shift - 8) * sin(k.angle), 0);
      patella.position.set(k.px, k.py, 1);
      patella.rotation.z = k.rotation;
      glide?.(k);
      stack(k, study.kind === "joint", target);
      cuff(k);
      hammer(study?.reflex?.impact);
      tissueMotion.forEach((move) => move?.(k, study.reflex?.muscle, step?.quad));
      upper.set(k.px - 14 * cos(k.rotation), k.py - 14 * sin(k.rotation) + 2, 1);
      lowerTip.set(k.px + 12 * cos(k.rotation), k.py + 12 * sin(k.rotation) - 1, 1);
      tubercle.set(k.tx - 4 * sin(k.angle), k.ty - 4 * cos(k.angle), 1);
      const bow = 3 + 17 * (1 - k.extension);
      pads?.(k, under, upper, lowerTip, bow);
      lift(under, upper, bow, 3, 26);
      pull(lowerTip, tubercle, 3.5, 0.7, 19, (study?.reflex?.stretch ?? 0) * -3);
      const angle = k.angle;
      lateral(
        condyle,
        v3((36 + k.shift) * cos(angle) - 13 * sin(angle), -13 * cos(angle) - (36 + k.shift) * sin(angle), 31),
        2,
        3,
        7,
      );
      const tibial = (x: number, y: number, z: number) => {
        return v3(
          (x + k.shift) * cos(angle) + y * sin(angle),
          y * cos(angle) - (x + k.shift) * sin(angle),
          z,
        );
      };
      medial(v3(-3, 4, -40), tibial(65, 5, -26), 0.2, -7.5, 13);
      anterior(v3(1, 1, 12), tibial(19, 18, -4), -1, 1, 9);
      posterior(v3(1, 10, -19), tibial(23, -7, -6), 1, -1, 10);
      slice(study.kind === "joint" ? _opening : 0, k.flexion, k.cuff, target);
      focus(target === "cuff" && !k.cuff ? "" : target);
    },
  };
}

function weight(d: Section, p: T.Group) {
  const strap = tissue(0x3d535e, "vessel", 0.6, 0.36);
  const iron = tissue(0x384c58, "vessel", 0.41, 0.52);
  const seam = new T.MeshStandardMaterial({ color: 0xe5af62, metalness: 0.23 });
  const pieces: T.Mesh[] = [];
  const cuff = d.add("cuff", new T.Mesh(new T.CylinderGeometry(44, 40, 66, 40, 1, true), strap), p);
  cuff.rotateZ(-pi * 0.5);
  pieces.push(cuff);
  for (let i = 0; i < 10; i++) {
    const a = (i * 2 * pi) / 10;
    const w = d.add("cuff", new T.Mesh(new T.CapsuleGeometry(11, 44, 4, 12), iron), p);
    w.rotation.z = -pi * 0.5;
    w.position.set(0, 6 + 44 * cos(a), 5 + 44 * sin(a));
    pieces.push(w);
  }
  for (const x of [-19, 19]) {
    const ring = d.add("cuff", new T.Mesh(new T.TorusGeometry(55, 3.5, 8, 44), seam), p);
    ring.rotation.y = pi / 2;
    ring.position.set(x, 6, 5);
    pieces.push(ring);
  }
  return (k: KneePose) => {
    cuff.position.y = 6;
    cuff.position.z = 5;
    for (let i = 0; i < pieces.length; i++) {
      pieces[i].visible = k.cuff > 0;
      pieces[i].position.x = 320 - (k.shift - 8) + (i === 11 ? -19 : i === 12 ? 19 : 0);
    }
  };
}

// Follow the atlas bellies down to the quadriceps tendon. Several atlas
// muscle parts include overlapping portions of the same distal attachment.
// Taper those into a common moving insertion rather than duplicating it.
function muscle(d: Section, source: T.BufferGeometry | undefined, name: string, color: number) {
  if (!source) return;
  const g = refine(source, 2).applyMatrix4(seated);
  const pos = g.getAttribute("position") as T.BufferAttribute;
  const base = pos.clone(),
    paint = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  const v = v3(),
    w = v3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (name === "rectus") {
      const pelvis = smooth(360, 479, -v.x);
      w.copy(v);
      rotateHip(w);
      v.lerp(w, pelvis);
    }
    base.setXYZ(i, v.x, v.y, v.z);
    const tendon = smooth(-141, -47, v.x);
    const fibres = 0.89 + 0.06 * sin(v.z * 3.7 + 2 * sin(0.06 * v.x) + 1.2 * v.y) + 0.06 * noise(i);
    paint.setXYZ(i, fibres, fibres + tendon * 1.64, fibres + tendon * 1.98);
  }
  g.setAttribute("color", paint);
  const material = tissue(color, "muscle", 0.4, 0.32, 0.17);
  material.emissive.setHex(0x9d2817);
  d.add(name, new T.Mesh(g, material));
  return (k: KneePose, activation = 0, walking?: number) => {
    const flex = 1 - k.extension;
    const load = k.moment / 6.28;
    // Recorded electrical activity colours only the matched muscle.
    // It does not prescribe muscle shortening, tendon force or pressure.
    material.emissive.setHex(walking !== undefined ? 0xde7828 : 0x9d2817);
    material.emissiveIntensity =
      walking !== undefined
        ? name === "outer"
          ? 0.32 * walking
          : 0
        : 0.07 + 0.14 * k.extension + 0.28 * load + 0.86 * activation;
    const topX = k.px - 14 * cos(k.rotation),
      topY = k.py - 14 * sin(k.rotation);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(base, i);
      const x = v.x;
      const u = smooth(-114, -18, x);
      const belly = bump((x + 233) / 108);
      const lift = (0.073 * k.extension + 0.021 * load + 0.052 * activation) * belly;
      v.y += (v.y - 18) * lift;
      v.z += (v.z - 18) * lift;
      v.x -= 19 * k.extension * belly;
      if (u > 0) {
        const p = sat((x + 114) / 140),
          curve = sin(pi * p);
        const y = topY * p + 54 * (1 - p) + (11 + 16 * flex) * curve;
        const z = 1 + (0.4 + 0.6 * (1 - p)) * (v.z - 4);
        v.x += (topX * p - 114 * (1 - p) - v.x) * u;
        v.y += (y - v.y) * u;
        v.z += (z * (1 - p) + p - v.z) * u;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
    g.boundingBox = null;
  };
}

// The broad tendon is made of parallel longitudinal bundles. Refit its
// cross sections between moving endpoints; keep the ends buried in bone.
function strap(d: Section, name: string, width: number) {
  const band = sheet(40, 60);
  const material = tissue(name === "side" ? 0xe2c69f : 0xf4ddbd, "edge", 0.38, 0.42, 0.1);
  d.add(name, new T.Mesh(band.g, material)).userData.sectionGeometry = loopGrid(
    band.g,
    band.rows,
    band.columns,
  );
  const axis = v3(),
    a = v3(),
    b = v3(),
    out = v3(0, 0, 1);
  return (from: T.Vector3, to: T.Vector3, bow: number, rise: number, proximal: number, indent = 0) => {
    axis.subVectors(to, from);
    a.crossVectors(out, axis).normalize();
    b.crossVectors(axis, a).normalize();
    for (let i = 0, k = 0; i <= band.rows; i++) {
      const u = i / band.rows;
      // Broader attachments, with the proximal tendon tapering into the muscle.
      const blend = name === "tendon" ? smooth(0, 0.29, u) : 1;
      const edge = name === "side" ? 1 + 0.33 * (1 - smooth(0, 0.16, u) + smooth(0.79, 1, u)) : 1;
      const cx = from.x + axis.x * u + indent * sin(pi * u),
        cy = from.y + axis.y * u + bow * sin(pi * u),
        cz = from.z + axis.z * u + rise * sin(pi * u);
      for (let j = 0; j <= band.columns; j++, k++) {
        const angle = (pi * 2 * j) / band.columns;
        const wave = sin(41 * sin(angle) + 0.66 * sin(pi * u));
        const w = (proximal + (width - proximal) * u) * 0.57 * edge;
        const sx = (1.7 + width * 0.096 + 0.21 * wave) * cos(angle) * (0.51 + 0.49 * blend) * edge,
          sz = w * sin(angle);
        band.points.setXYZ(k, cx + a.x * sx + b.x * sz, cy + a.y * sx + b.y * sz, cz + a.z * sx + b.z * sz);
        const shade = (0.87 + 0.095 * wave + 0.03 * cos(angle * 17)) * (0.84 + 0.16 * sin(pi * u));
        band.color.setXYZ(
          k,
          shade * (0.68 + 0.32 * blend),
          shade * (0.24 + 0.76 * blend),
          shade * (0.18 + 0.82 * blend),
        );
      }
    }
    band.finish();
  };
}
// Shells anchored to the condyles and plateau. Embed the non-articular
// triangles just inside the bone so the overlay tapers off without a seam.
function cartilage(d: Section, bone: T.Mesh, tibia: boolean, cap = false, above = false) {
  const g = bone.geometry.clone(),
    p = g.getAttribute("position"),
    n = g.getAttribute("normal");
  const v = v3(),
    normal = v3();
  const faces: number[] = [];
  const thickness = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    normal.fromBufferAttribute(n, i);
    const extent = cap
      ? smooth(0.25, 0.89, -normal.y)
      : tibia
        ? (1 - smooth(27, 37, v.x)) * smooth(0.1, 0.7, -normal.x)
        : smooth(-25, 1, v.x) *
          smooth(0, 0.53, Math.max(normal.x, -normal.y)) *
          Math.max(smooth(2, 11, Math.abs(v.z + 4)), smooth(12, 22, v.y));
    thickness[i] = extent;
    v.addScaledVector(normal, (cap ? 3.4 : 2.47) * extent - 0.53);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const index = g.getIndex()!.array;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2];
    if (thickness[a] + thickness[b] + thickness[c] > 0.03) faces.push(a, b, c);
  }
  g.setIndex(faces);
  g.computeVertexNormals();
  const coat = d.add("cartilage", new T.Mesh(g, tissue(0xe4e6d8, "vessel", 0.27, 0.33, 0.04)), bone.parent!);
  if (!above) coat.userData.sectionGeometry = capLayer(g, bone.geometry);
  return coat;
}
// A lateral tendon tap from in front of the flexed knee. Use the ligament
// midpoint for contact and withdraw the mallet before the lower leg moves.
function reflexHammer(d: Section) {
  const body = new T.Group();
  d.group.add(body);
  const steel = new T.MeshStandardMaterial({ color: 0xa6b5c4, metalness: 0.48, roughness: 0.29 });
  const rubber = tissue(0xb94839, "vessel", 0.61, 0.45);
  const mallet = d.add("hammer", new T.Mesh(new T.CylinderGeometry(19, 11, 58, 28), rubber), body);
  mallet.rotation.z = pi * 0.5;
  mallet.position.x = 30;
  const grip = d.add(
    "hammer",
    new T.Mesh(new T.CapsuleGeometry(7.8, 51, 7, 16), tissue(0x344c5b, "vessel", 0.43)),
    body,
  );
  grip.position.set(31, 145, 0);
  const bar = d.add("hammer", new T.Mesh(new T.CylinderGeometry(3, 5, 146, 16), steel), body);
  bar.position.set(31, 72, 0);
  const head = d.add("hammer", new T.Mesh(new T.CylinderGeometry(17.5, 17.5, 14, 28), steel), body);
  head.rotation.z = pi * 0.5;
  head.position.set(31, 0, 0);
  return (amount: number | undefined) => {
    for (const part of [mallet, grip, bar, head]) part.visible = amount !== undefined;
    const swing = 0.62 * (1 - (amount ?? 0));
    body.rotation.z = swing - 0.21;
    body.position.set(40 + 145 * sin(swing), -34 + 145 * (1 - cos(swing)), 3);
  };
}
