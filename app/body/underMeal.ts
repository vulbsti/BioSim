import * as T from "three";
import { sin, cos, smooth, noise, tissue, pi, v3 } from "./tissue";
import type { Section } from "./cells";
import { mealCurrent } from "./gastricTiming";
import { morsel, morselShape, flakeAcross, returningAt, rollFlake } from "./outletFragments";
import { portionDistance } from "./outletPortion";
import { passageEye } from "./insideBend";
import { softJoin } from "./softJoin";
import { mealSuspension } from "./mealSuspension";
import type { gastricState } from "./gastric";

type Load = ReturnType<typeof gastricState>;
type Place = (z: number, across: number, depth: number, out: T.Vector3) => number;

// One illustrative contraction in the straightened antrum. A large
// piece approaches the narrowing ring and returns through the centre.
// Its own motion never continues into the next digestive time step.
export function coarsePath(f: number) {
  const forward = smooth(0.02, 0.55, f),
    back = smooth(0.54, 0.93, f);
  const mid = forward - back;
  return {
    z: 36.77 - 10.1 * mid,
    u: 0.073 - 0.157 * mid - 0.136 * sin(pi * back),
    d: 0.41 + 0.025 * mid,
    spin: 2 * pi * (0.33 * forward + 0.67 * back),
  };
}

// Pick actual points on the two faces once. Carry the attachments
// through every rotation, even on a seek directly into the tear.
function anchor(g: T.BufferGeometry, x: number, y: number, z: number) {
  const xyz = g.getAttribute("position"),
    p = v3();
  let best = Infinity;
  for (let i = 0; i < xyz.count; i++) {
    const cost = (xyz.getX(i) - x) ** 2 + (xyz.getY(i) - y) ** 2 + (xyz.getZ(i) - z) ** 2;
    if (cost < best) {
      best = cost;
      p.fromBufferAttribute(xyz, i);
    }
  }
  return p;
}

export function underMeal(s: Section, scope: T.PointLight, contact: T.Vector4) {
  const p = v3(),
    q = v3(),
    behind = v3(),
    right = v3(),
    up = v3();
  const start = scope.position.clone();
  const intensity = scope.intensity,
    decay = scope.decay;
  const tmp = new T.Object3D(),
    tau = pi * 2;
  const flake = morsel(s, "flake");
  const { g, paint, age } = morselShape(true);
  paint.color.setHex(0xffd794);
  paint.emissive.setHex(0x351200);
  const attachments = Array.from({ length: 7 }, (_, i) => {
    const u = i / 6 - 0.5;
    return {
      base: anchor(g, -0.421 + 0.477 * u, 0.498 + 0.246 * u, -0.641 + 0.051 * sin(1.3 * i)),
      tip: anchor(flake.geometry, 0.69 * u, 0.089 + 0.096 * cos(1.9 * i), 0.6 - 0.115 * u),
    };
  });
  const piece = s.add("returning", new T.InstancedMesh(g, paint, 1));
  // The bulk population is capped at 105 groups times 3.6 samples.
  const perEdge = 32,
    capacity = Math.ceil(105 * 3.6) + 7 * perEdge;
  const fines = s.add(
    "suspension",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xffedd5, "morsel", 0.36, 3, 0.06), capacity),
  );
  const pale = new T.Color(0xffd693),
    gold = new T.Color(0xff9127),
    peach = new T.Color(0xff8457);

  for (let j = 0; j < capacity; j++) fines.setColorAt(j, j % 7 === 0 ? peach : j % 4 === 0 ? gold : pale);
  const crumb = morselShape(false, 3);
  crumb.paint.emissive.setHex(0x824625);
  crumb.age.value = 0.32;
  const strands = s.add("returning", new T.InstancedMesh(crumb.g, crumb.paint, 84));
  const core = new T.Color(0xfff1da);
  for (let j = 0; j < 84; j++) strands.setColorAt(j, j % 7 < 2 ? pale : core);
  const bankA = v3(),
    bankB = v3();
  const startEdge = v3(),
    tipEdge = v3();
  const point = new T.Object3D();
  const dark = s.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(190, 18, 9),
      new T.MeshBasicMaterial({ color: 0x3d1309, side: T.BackSide }),
    ),
  );
  const showEdge = softJoin(s, attachments);
  const suspension = mealSuspension(s.group);
  dark.renderOrder = -100;
  dark.raycast = () => {};
  strands.visible = flake.visible = piece.visible = fines.visible = dark.visible = false;
  function show(m: T.InstancedMesh, n: number) {
    m.visible = n > 0;
    m.count = n;
    m.boundingSphere = null;
    if (n) m.instanceMatrix.needsUpdate = true;
  }
  // The two anchor points use the current transformations of the real
  // pieces. Grains bridge the wet edge until strain pulls the layer
  // apart. Loose fragments peel off in the direction of the outflow.
  function drawEdge(size: number, f: number, join: number, flecks: number) {
    const span = join * (1 - smooth(0.36, 0.54, f));
    if (span <= 0) {
      show(strands, 0);
      return flecks;
    }
    let n = 0;
    for (let row = 0; row < 7; row++) {
      const u = row / 6 - 0.5;
      startEdge.copy(attachments[row].base).applyMatrix4(point.matrix);
      tipEdge.copy(attachments[row].tip).applyMatrix4(flake.matrix);
      if (row === 3) suspension.tear(startEdge, tipEdge, size, f, join);
      const split = smooth(0.083 + 0.039 * noise(row), 0.193 + 0.052 * noise(row * 6.4), f);
      // Bread-like fines come off the moving seam in a narrow wake.
      // Spread and curl increase with time since each small release.
      // Keep the thick inner grains attached longer than the dust.
      for (let i = 0; i < perEdge; i++) {
        const j = perEdge * row + i;
        const a = noise(7 * j + 41),
          b = noise(79 * j + 53);
        const age = (f - 0.102 - 0.112 * b) / (0.132 + 0.14 * a);
        if (age <= 0 || age >= 1) continue;
        const bulk =
          size *
          (0.011 + 0.04 * noise(j + 14) ** 1.6) *
          span *
          smooth(0, 0.104, age) *
          (1 - smooth(0.43, 1, age));
        if (bulk < 0.005) continue;
        const travel = age * (0.32 + age * 0.68);
        const eddy = 11.7 * travel + 6.28 * noise(row + 0.21) + 2 * b;
        const bend = travel * size;
        const start = 0.08 + 0.83 * a;
        tmp.position.copy(startEdge).lerp(tipEdge, start);
        tmp.position.x += bend * (-0.71 + 1.09 * cos(eddy) + 0.4 * u);
        tmp.position.y += bend * (0.4 + 0.78 * sin(eddy) + 0.51 * (b - 0.5));
        tmp.position.z += size * (0.162 + 0.11 * sin(eddy)) - bend * (3.49 + 1.09 * b);
        tmp.rotation.set(row * 0.4 + travel * 4, 0.76 - 1.47 * travel, eddy + 2 * a);
        tmp.scale.set(bulk * (0.47 + 0.8 * b), bulk * 0.63, bulk * (1.35 + 1.78 * a));
        tmp.updateMatrix();
        fines.setMatrixAt(flecks++, tmp.matrix);
      }
      const fly = smooth(0.16 + 0.07 * noise(row), 0.421 + 0.157 * noise(4 + row), f);
      for (let i = 0; i < 12; i++) {
        const j = row * 12 + i;
        const t = (i + 0.31 + 0.34 * noise(j)) / 12;
        const half = t < 0.55;
        const near = half ? t : 1 - t;
        const slip = split * (half ? -0.56 : 0.56) * near;
        const loose = i >= 4 && i <= 8;
        const drift = loose ? fly : 0;
        tmp.position.copy(startEdge).lerp(tipEdge, t + slip);
        tmp.position.x += 0.11 * sin(j * 15) - drift * (1.9 + 3.1 * noise(32 * j)) - 0.36 * sin(t * pi);
        tmp.position.y += 0.13 * cos(j * 6.7) + drift * (4.55 * noise(71 * j) - 0.52);
        tmp.position.z += 0.15 * cos(j * 18) + sin(t * pi) * 0.19 - drift * (3.4 + 6.7 * noise(j * 13));
        const a = size * (0.035 + 0.049 * noise(j + 71)) * span * (1 - 0.53 * split * near * 2);
        tmp.rotation.set(row * 4.6 + drift * j, j * 0.45 + drift * 6.7, j * 0.23 + f * 0.66);
        tmp.scale.set(a * (1.24 + 0.31 * split), a * 0.77, a * 0.68);
        tmp.updateMatrix();
        strands.setMatrixAt(n++, tmp.matrix);
      }
    }
    show(strands, n);
    return flecks;
  }
  return (
    active: boolean,
    depth: number,
    l: Load,
    f: number,
    through: boolean,
    place: Place,
    followCrust = false,
    aspect = 1,
  ) => {
    const group = s.group;
    // Both sides of the meal see the same flake. Carry the torn
    // edge up to the meniscus as the outgoing current catches it.
    const visible = l.amountVisible;
    const portion = smooth(0.06, 0.68, l.fill);
    const path = coarsePath(f);
    const height = place(path.z, path.u, path.d, point.position);
    const size = Math.min(3.37 * (1 - 0.34 * l.broken) * portion, 0.27 * height);
    const pull = smooth(0.098, 0.334, f),
      strain = smooth(0.04, 0.233, f) * (1 - smooth(0.23, 0.45, f));
    const join = smooth(0.41, 0.52, l.fill);
    strands.visible = flake.visible = false;
    contact.set(0, 0, 0, 0);
    if (through) {
      // Negative z runs downstream from the ring. The ring is at z=0
      // in this view and at pylorusAt along the reconstructed bend.
      const z = -portionDistance(f);
      const bank = flakeAcross(f) * (1 - 1.48 * smooth(0, 23, z));
      const span = place(z, bank, 0.32 - 0.359 * smooth(0.216, 0.545, f), flake.position);
      rollFlake(flake, f, Math.min(1.78, 0.326 * span));
      // As the wave begins the pale piece sits against the cooked edge.
      // Leave the axial path shared with the bend unchanged. The current
      // pulls the two pieces apart laterally before the gate opens.
      const edge = (1 - pull) * join;
      const separate = join * smooth(0.21, 0.323, f) * (1 - smooth(0.337, 0.49, f));
      flake.position.x += (point.position.x - 1.07 * size - flake.position.x) * edge - 2.1 * separate;
      flake.position.y += (point.position.y + (0.42 + 0.16 * strain) * size - flake.position.y) * edge;
      flake.material.emissive.setHex(active ? 0xaf7b32 : 0x714415);
      if (flake.visible)
        contact.set(flake.position.x, flake.position.y, flake.position.z, flake.scale.x * 0.86);
      flake.updateMatrix();
    }
    if (!active) {
      showEdge(0, f, 0, point.matrix, flake.matrix);
      if (!group.matrixAutoUpdate) {
        suspension.update(l, f, 0);
        group.matrixAutoUpdate = true;
        group.updateMatrix();
        scope.position.copy(start);
        scope.intensity = intensity;
        scope.decay = decay;
        piece.visible = fines.visible = dark.visible = false;
      }
      return;
    }

    let eyeZ = 54 - 7 * smooth(0.25, 1, depth);
    const dive = smooth(0, 1, depth);
    const under = (dive - 0.38) * 0.69;
    place(eyeZ, 0, visible ? under : 0.16, p);
    place(eyeZ - 21, -0.06, visible ? 0.04 + dive * 0.395 : 0.28, q);
    const near = followCrust && visible;
    if (near) {
      // Travel with the returning piece, facing the edge until the
      // outgoing fragment is clear. The wall and the meal keep moving.
      const lead = through
        ? (1 - smooth(0.26, 0.49, f) + smooth(0.85, 1, f)) * smooth(0.41, 0.52, l.fill)
        : 0;
      const fit = 1 - smooth(0.43, 0.92, aspect);
      const distance = Math.max(
        (2.71 + 2.36 * fit) * size * (1 - (0.08 + 0.064 * fit) * lead * (1 - smooth(0.13, 0.29, f))),
        3.2,
      );
      q.copy(point.position);
      q.x -= 0.77 * size * lead;
      q.y += (0.25 * lead - 0.33 * fit) * size;
      q.z -= 0.19 * size * lead;
      const rise = 0.66 - 0.82 * dive,
        yaw = -0.16 - 0.34 * lead;
      p.set(Math.sin(yaw) * Math.cos(rise), Math.sin(rise), Math.cos(yaw) * Math.cos(rise))
        .multiplyScalar(distance)
        .add(q);
      eyeZ = p.z;
      // A returning wave tilts the surface relative to the crust.
      // Keep the eye in the pool at its own axial and lateral station.
      place(eyeZ, -0.8, 0, bankA);
      place(eyeZ, 0.8, 0, bankB);
      const bank = T.MathUtils.clamp((p.x - bankA.x) / Math.max(0.001, bankB.x - bankA.x), 0, 1) * 1.6 - 0.8;
      const water = place(eyeZ, bank, 0, bankA);
      p.x = bankA.x;
      p.y = Math.max(bankA.y - 0.78 * water, Math.min(p.y, bankA.y - Math.min(0.12 * water, 1.1)));
    }
    behind.copy(p).sub(q).normalize();
    right.set(0, 1, 0).cross(behind).normalize();
    up.crossVectors(behind, right);
    scope.position.copy(p);
    scope.position.x -= 4.8;
    scope.position.y += 4;
    scope.position.z -= 2.3;
    scope.intensity = 17 + 10 * (1 - dive);
    scope.decay = 1.12;
    if (near) {
      scope.intensity = 11 + 2 * size;
      scope.position.z += 1.85;
    }
    dark.visible = true;
    dark.position.copy(p);
    group.matrixAutoUpdate = false;
    group.matrix
      .makeBasis(right, up, behind)
      .setPosition(p.addScaledVector(behind, -passageEye.radius))
      .invert();
    group.matrixWorldNeedsUpdate = true;
    suspension.update(l, f, near ? 1 : smooth(0.38, 0.55, dive));

    age.value = 0.2 + 0.61 * l.broken + 0.084 * strain;
    point.rotation.set(-0.34 + 0.31 * sin(tau * f), path.spin + 0.31, 0.18 + path.spin);
    point.scale.set(1.25 * size * (1 + 0.08 * strain), size * (1 - 0.116 * strain), 0.94 * size);
    point.updateMatrix();
    piece.setMatrixAt(0, point.matrix);
    show(piece, visible && size > 0.032 ? 1 : 0);
    let count = 0;
    const { approach, rebound } = returningAt(f);
    const current = mealCurrent(approach, rebound, l.fill);
    for (let i = 0, n = Math.round(l.particles * 3.6); i < n && visible; i++) {
      const turn = tau * (f + 0.4 * noise(i + 4)),
        sway = sin(turn + i),
        t = noise(i * 7 + 5);
      // In this straightened passage z decreases towards the pylorus.
      const bank = 0.5 + (noise(i * 11 + 36) - 0.5) * 0.74 + 0.05 * cos(turn + i);
      const along = current.along((45 - 36 * t - 3.9 * sway) / 54, bank);
      const z = 60 - 54 * along,
        u = 2 * current.across(bank, along) - 1;
      const d = 0.47 + 0.29 * sin(i * 88) + 0.106 * cos(turn + 14 * i);
      let height = place(z, u, d, tmp.position);
      // A suspended fleck cannot occupy the middle of the solid piece.
      // Divert the stream around it in the same local cross section.
      const clearance = tmp.position.distanceTo(point.position);
      if (size > 0 && clearance < 2.2 * size) {
        const around = (bank < 0.5 ? -1 : 1) * smooth(2.2, 0.7, clearance / size);
        height = place(z, T.MathUtils.clamp(u + 0.26 * around, -0.88, 0.88), d, tmp.position);
      }
      const a =
        Math.min(0.115 + 0.58 * noise(i + 77) ** 4, 0.09 * height) *
        (0.99 - 0.25 * l.mix) *
        smooth(2, 11, eyeZ - z);
      if (a < 0.026) continue;
      tmp.rotation.set(i + turn, i * 0.7, turn + i * 7);
      tmp.scale.set(a * 1.57, a * 0.52, a);
      tmp.updateMatrix();
      fines.setMatrixAt(count++, tmp.matrix);
    }
    showEdge(size, f, through && visible ? join : 0, point.matrix, flake.matrix);
    if (through) count = drawEdge(size, f, join, count);
    show(fines, count);
  };
}
