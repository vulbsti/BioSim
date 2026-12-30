import * as T from "three";
import { cos, sin, pi, noise, smooth, tissue, v3, type diorama } from "./tissue";

// A torn face releases a few smaller, waterlogged scraps. Use the
// position of that face, even before the visitor selects the bite.
// These are details of a representative mouthful, not extra meal mass.
export function mealPulp(
  scene: ReturnType<typeof diorama>,
  { height, touch }: { height: (p: T.Vector3) => number; touch?: (p: T.Vector3, r: number) => void },
) {
  const shell = new T.IcosahedronGeometry(1, 1);
  const p = shell.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const edge = 0.86 + 0.16 * sin(17 * x + 7 * z + 9 * y) + 0.13 * cos(21 * z - 11 * x);
    p.setXYZ(
      i,
      x * edge,
      y * 0.58 + 0.24 * x * x + 0.11 * sin(6 * z + 3 * x),
      z * edge * (1 + 0.42 * x) + 0.35 * x * x,
    );
  }
  shell.computeVertexNormals();
  // Two scraps per fracture, with space for every piece in the meal.
  const max = 12 * 19 * 2;
  const coat = tissue(0xffffff, "morsel", 0.29, 2.1, 0.033);
  coat.emissive.setHex(0x402108);
  coat.emissiveIntensity = 0.24;
  const mesh = scene.add("meal", new T.InstancedMesh(shell, coat, max));
  const ids: Uint8Array = (mesh.userData.pulpFrom = new Uint8Array(max));
  const pose = new T.Object3D(),
    sample = v3(),
    tint = new T.Color();
  const grains = [0xf6c076, 0xe7a954, 0xf0ce99, 0xa65524, 0xffda94].map((x) => new T.Color(x));
  let count = 0,
    selected = 0,
    t = 0,
    weight = 0;
  mesh.visible = false;
  // Keep exposed edges above the transparent meal when a bite
  // is isolated. The pool still hides each submerged half.
  mesh.renderOrder = 2;
  return {
    start(amount: number, phase: number, held: number) {
      mesh.visible = false;
      count = 0;
      selected = held;
      t = 2 * pi * phase;
      weight = smooth(0.09, 0.44, amount);
    },
    release(origin: T.Vector3, r: number, id: number, j: number, split: number) {
      if (!weight || split <= 0.005 || r < 0.09) return;
      const seed = 41 * id + 2 * j;
      const a = 2 * pi * noise(seed + 305);
      const x = origin.x,
        z = origin.z;
      // A single wave rocks the scraps together. The slower meal
      // clock controls how far they have separated from their parent.
      const push = sin(t + 0.07 * z),
        roll = cos(t + 0.135 * x);
      const rotation = a + 0.47 * push - 0.56 * roll;
      for (let k = 0; k < 2; k++) {
        const grain = noise(seed + 611 + k);
        const loose = smooth(0.44 * grain + 0.12 * k, 0.76 + 0.14 * grain + 0.07 * k, split);
        const size =
          weight * Math.min(0.88, 0.63 * r) * smooth(0.0, 0.36, loose) * (0.69 + 0.52 * noise(73 + seed + k));
        if (size < 0.033) continue;
        const reach = (0.74 + 0.44 * loose) * r + loose * (0.58 + 4.9 * grain);
        const angle = rotation + 0.73 * k + 0.21 * loose;
        const dx = reach * cos(angle),
          dz = reach * sin(angle);
        pose.position.set(x + dx + loose * 2.95 * push, 0, z + dz + loose * 2.4 * roll);
        const px = pose.position.x,
          pz = pose.position.z;
        pose.position.y = height(pose.position);
        const nx = height(sample.set(px + 0.5, 0, pz)) - height(sample.set(px - 0.5, 0, pz));
        const nz = height(sample.set(px, 0, pz + 0.5)) - height(sample.set(px, 0, pz - 0.5));
        touch?.(pose.position, size * 0.91);
        pose.position.y += size * (0.014 + 0.088 * sin(2 * t + seed + k));
        pose.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, sample.set(-nx, 1, -nz).normalize());
        pose.rotateY(-angle + 0.84 * sin(t + grain * 9));
        pose.rotateX(0.29 * cos(t + seed + k));
        pose.scale.set(size * (0.78 + grain * 0.51), size * 0.63, size * (0.36 + 0.37 * grain));
        pose.updateMatrix();
        mesh.setMatrixAt(count, pose.matrix);
        tint.copy(grains[(j + id + k) % grains.length]);
        tint.multiplyScalar(selected ? (id === selected ? 0.97 : 0.19) : 1.02);
        mesh.setColorAt(count, tint);
        ids[count++] = id;
      }
    },
    seal() {
      mesh.count = count;
      mesh.visible = count > 0;
      if (!count) return;
      if (selected) {
        coat.opacity = 0.98;
        coat.depthWrite = true;
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
      mesh.boundingSphere = null;
    },
  };
}
