import * as T from "three";
import { redCellWindow, gasExposure, exposedAt } from "./redCellWindow";
import { assembly } from "./hemoglobin";
import { globinGeometry } from "./globinSurface";
import { globinField, cluster, type Lane } from "./capacityStudy";
import { diorama, noise, sin, cos, smooth, v3, type InteriorScene } from "./tissue";

const row = (lane: Lane) => (lane === "reference" ? 80 : -118);
// The same ten positions for each sample. The first seven keep their
// positions when the measured example replaces the missing result.
export const order = [0, 3, 6, 8, 2, 5, 9, 1, 4, 7];
export const markerY = (lane: Lane) => row(lane) + 94;

export function capacityScene() {
  return capacityField(false);
}
// The body windows show equal blood volumes at the same scale. Spread
// the same protein symbols around the centre of each circular opening.
export const bloodRow = (lane: Lane) => (lane === "reference" ? 236 : -236);
export function capacityField(lenses: boolean): InteriorScene {
  const stage = diorama();
  const { group, add } = stage;
  const parts = assembly();
  const shells = parts.map((chain, i) => globinGeometry(i, chain.center));
  const sites = parts.map(({ oxygen }) => {
    const pair = oxygen[0].clone().add(oxygen[1]).multiplyScalar(0.5);
    const axis = oxygen[1].clone().sub(oxygen[0]).normalize();
    return { pair, axis, normal: pair.clone().normalize() };
  });
  const atom = new T.SphereGeometry(1, 12, 9);
  // Show positions through the globin. The oxygen symbol is enlarged
  // around the midpoint of the bound O2 and retreats towards the outside.
  const blue = new T.Color(0x59f4ff);
  function makeProtein(i: number, lane: Lane) {
    const tag = lane + "-" + i,
      index = order[i];
    const angle = ((index - 1) * 2 * Math.PI) / 9 + 0.18;
    const where = lenses
      ? v3(
          index ? 92 * cos(angle) : 0,
          bloodRow(lane) + (index ? 92 * sin(angle) : 0),
          -5 + noise(i + 4) * 11,
        )
      : v3(
          ((index % 5) - 2) * 61 + (index < 5 ? -3 : 3) + noise(i + 11) * 6 - 3,
          row(lane) + (index < 5 ? 27 : -27) + noise(i + 9) * 7 - 3,
          -5 + noise(i + 4) * 11,
        );
    const root = new T.Group();
    group.add(root);
    root.scale.setScalar(0.858);
    const envelope = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
    const pieces = shells.map((shape) => add(tag, new T.Mesh(shape, envelope), root));
    const gas = new T.MeshStandardMaterial({
      color: blue,
      emissive: 0x13bdda,
      roughness: 0.23,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const paired = add(tag, new T.InstancedMesh(atom, gas, 8), root);
    paired.renderOrder = 5;
    const temp = new T.Object3D();
    const bound = [-1, -1, -1, -1];
    const spin = noise(i + 18) * 6.28;
    function update(t: number, dt: number, target: string, count: number | undefined, open: number) {
      root.visible = count !== undefined && exposedAt(open, where.x);
      for (const piece of pieces) piece.visible = root.visible;
      if (count === undefined || !root.visible) return;
      const picked = cluster(target);
      const oxygen = target === "oxygen";
      const self =
        !picked || (picked.lane === lane && (picked.protein === undefined || picked.protein === i));
      const fade = oxygen || !self;
      if (envelope.transparent !== fade) {
        envelope.transparent = fade;
        envelope.depthWrite = !fade;
        envelope.needsUpdate = true;
      }
      envelope.opacity = self ? (oxygen ? 0.23 : 1) : 0.104;
      gas.opacity = (self ? 1 : 0.112) * gasExposure(open, where.x);
      root.position.copy(where);
      root.position.x += 1.94 * sin(0.68 * t + spin);
      root.position.y += 2.1 * cos(0.47 * t + spin * 4.43);
      root.position.z += 2.4 * sin(0.51 * t + spin * 1.8);
      root.rotation.set(
        spin + 0.28 * sin(0.55 * t),
        i + spin + 0.26 * sin(0.73 * t + i),
        0.63 * spin + 0.23 * cos(0.6 * t - spin),
      );
      let n = 0;
      for (let j = 0; j < 4; j++) {
        const site = sites[j],
          on = [0, 3, 2, 1][j] < count ? 1 : 0;
        if (bound[j] < 0 || !dt) bound[j] = on;
        else bound[j] += Math.sign(on - bound[j]) * Math.min((1.21 + 0.04 * i) * dt, Math.abs(on - bound[j]));
        if (!bound[j]) continue;
        const motion = smooth(0, 1, bound[j]);
        for (const side of [-1, 1]) {
          temp.position
            .copy(site.pair)
            .addScaledVector(site.axis, side * 3.07)
            .addScaledVector(site.normal, 27 * (1 - motion));
          temp.scale.setScalar(3.27 * smooth(0, 0.3, motion));
          temp.updateMatrix();
          paired.setMatrixAt(n++, temp.matrix);
        }
      }
      paired.count = n;
      paired.visible = n > 0;
      paired.instanceMatrix.needsUpdate = true;
      paired.boundingSphere = null;
    }
    return { pieces, update };
  }
  const lanes = (["reference", "current"] as const).map((lane) => {
    const proteins = order.map((_, i) => makeProtein(i, lane));
    const cell = redCellWindow();
    add(lane, cell.mesh);
    return { lane, proteins, cell };
  });
  const targets = lanes.flatMap((l) => l.proteins.flatMap((p) => p.pieces));
  let t = 0;
  return {
    group,
    dispose: stage.dispose,
    pick(ray) {
      // Each transparent protein remains pickable. Evaluate only its
      // actual surface, never an oxygen marker belonging to a hidden copy.
      const piece = ray.intersectObjects(
        targets.filter((m) => m.visible),
        false,
      )[0];
      const covering = lanes
        .map(({ cell }) => cell.hit(ray))
        .filter((x) => !!x)
        .sort((a, b) => a.distance - b.distance)[0];
      return covering && (!piece || covering.distance < piece.distance)
        ? covering.object.name
        : piece?.object.name;
    },
    update(f, dt, _b, target, open, _elapsed, _late, d) {
      t += dt;
      const picked = cluster(target);
      for (const { lane, proteins, cell } of lanes) {
        const frame = lane === "reference" && d?.equalBlood ? d.equalBlood : f;
        const field = globinField(frame, d?.sample, d?.tripAt);
        cell.update(lenses ? 0 : row(lane), t, open, field.saturation, !picked || picked.lane === lane);
        if (lenses) {
          cell.mesh.position.y = bloodRow(lane);
          cell.mesh.scale.set(1, 2.12, 1);
        }
        proteins.forEach(({ update }, i) => update(t, dt, target, field.amounts[i], open));
      }
    },
  };
}
