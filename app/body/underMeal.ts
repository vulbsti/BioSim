import * as T from "three";
import { sin, cos, smooth, noise, tissue, pi, v3 } from "./tissue";
import type { Section } from "./cells";
import { morsel, flakeAcross, rollFlake } from "./outletFragments";
import { portionDistance } from "./outletPortion";
import { passageEye } from "./insideBend";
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
    z: 38 - 10.6 * mid,
    u: 0.073 - 0.157 * mid - 0.136 * sin(pi * back),
    d: 0.41 + 0.025 * mid,
    spin: 2 * pi * (0.33 * forward + 0.67 * back),
  };
}

export function underMeal(s: Section, scope: T.PointLight) {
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
  const mealGeometry = new T.IcosahedronGeometry(1, 3);
  const pos = mealGeometry.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const { x, y, z } = p;
    p.multiplyScalar(
      1 +
        0.109 * sin(6 * x + 4 * z) * cos(8 * y - 2 * x) +
        0.064 * cos(11 * x + 4 * y + 8 * z) +
        0.03 * sin(25 * y + 6 * x),
    );
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  mealGeometry.computeVertexNormals();
  const flake = morsel(s, "flake");
  const piece = s.add(
    "returning",
    new T.InstancedMesh(mealGeometry, tissue(0xfff5c5, "morsel", 0.34, 3, 0.069), 38),
  );
  piece.material.emissive.setHex(0x681b01);
  const fines = s.add(
    "suspension",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xffedd5, "morsel", 0.36, 3, 0.06), 364),
  );
  const pale = new T.Color(0xffd693),
    gold = new T.Color(0xff9127),
    brown = new T.Color(0x9c4517),
    peach = new T.Color(0xff8457);
  for (let j = 0; j < 38; j++)
    piece.setColorAt(j, j === 0 ? brown : j % 4 === 0 ? peach : j % 5 === 0 ? pale : gold);
  for (let j = 0; j < 364; j++) fines.setColorAt(j, j % 7 === 0 ? peach : j % 4 === 0 ? gold : pale);
  const point = new T.Object3D();
  const dark = s.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(190, 18, 9),
      new T.MeshBasicMaterial({ color: 0x3d1309, side: T.BackSide }),
    ),
  );
  dark.renderOrder = -100;
  dark.raycast = () => {};
  flake.visible = piece.visible = fines.visible = dark.visible = false;
  function show(m: T.InstancedMesh, n: number) {
    m.visible = n > 0;
    m.count = n;
    m.boundingSphere = null;
    if (n) m.instanceMatrix.needsUpdate = true;
  }
  return (active: boolean, depth: number, l: Load, f: number, through: boolean, place: Place) => {
    const group = s.group;
    if (!active) {
      if (!group.matrixAutoUpdate) {
        group.matrixAutoUpdate = true;
        group.updateMatrix();
        scope.position.copy(start);
        scope.intensity = intensity;
        scope.decay = decay;
        flake.visible = piece.visible = fines.visible = dark.visible = false;
      }
      return;
    }
    const visible = l.amountVisible;
    const portion = smooth(0.06, 0.68, l.fill);
    const eyeZ = 54 - 7 * smooth(0.25, 1, depth);
    const dive = smooth(0, 1, depth);
    const under = (dive - 0.38) * 0.69;
    place(eyeZ, 0, visible ? under : 0.16, p);
    place(eyeZ - 21, -0.06, visible ? 0.04 + dive * 0.395 : 0.28, q);
    behind.copy(p).sub(q).normalize();
    right.set(0, 1, 0).cross(behind).normalize();
    up.crossVectors(behind, right);
    scope.position.copy(p);
    scope.position.x -= 4.8;
    scope.position.y += 4;
    scope.position.z -= 2.3;
    scope.intensity = 17 + 10 * (1 - dive);
    scope.decay = 1.12;
    dark.visible = true;
    dark.position.copy(p);
    group.matrixAutoUpdate = false;
    group.matrix
      .makeBasis(right, up, behind)
      .setPosition(p.addScaledVector(behind, -passageEye.radius))
      .invert();
    group.matrixWorldNeedsUpdate = true;
    const path = coarsePath(f);
    const height = place(path.z, path.u, path.d, point.position);
    const size = Math.min(3.37 * (1 - 0.34 * l.broken) * portion, 0.27 * height);
    point.rotation.set(-0.61 + 0.73 * sin(tau * f), path.spin + 0.3, 0.2 + path.spin);
    point.scale.setScalar(size);
    point.updateMatrix();
    for (let j = 0; j < 38 && size > 0; j++) {
      const angle = 2.39996 * j,
        y = (j - 1) / 18 - 1,
        r = Math.sqrt(Math.max(0, 1 - y * y));
      if (j === 0) {
        tmp.position.set(0, 0, 0);
        tmp.scale.set(1.1, 0.68, 0.84);
        tmp.rotation.set(0, 0, 0);
      } else {
        tmp.position.set(0.96 * r * cos(angle), 0.57 * y, 0.67 * r * sin(angle));
        tmp.rotation.set(j, 0.23 * j, angle);
        const a = 0.22 + 0.24 * noise(j * 31);
        tmp.scale.set(a * 1.24, a * 0.79, a);
      }
      tmp.updateMatrix();
      piece.setMatrixAt(j, tmp.matrix.premultiply(point.matrix));
    }
    show(piece, visible && size > 0.032 ? 38 : 0);
    let count = 0;
    for (let i = 0, n = Math.round(l.particles * 3.6); i < n && visible; i++) {
      const turn = tau * (f + 0.4 * noise(i + 4)),
        sway = sin(turn + i),
        t = noise(i * 7 + 5);
      const z = 15 + 36 * t + 5.4 * sway;
      const u = (2 * noise(i * 11 + 36) - 1) * 0.74 + 0.14 * cos(turn + i);
      const d = 0.47 + 0.29 * sin(i * 88) + 0.106 * cos(turn + 14 * i);
      const height = place(z, u, d, tmp.position);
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
    show(fines, count);
    flake.visible = false;
    if (through) {
      // Negative z runs downstream from the ring. The ring is at z=0
      // in this view and at pylorusAt along the reconstructed bend.
      const z = -portionDistance(f);
      const bank = flakeAcross(f) * (1 - 1.48 * smooth(0, 23, z));
      const span = place(z, bank, 0.32, flake.position);
      rollFlake(flake, f, Math.min(1.78, 0.22 * span));
    }
  };
}
