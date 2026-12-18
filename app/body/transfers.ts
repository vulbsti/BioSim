import * as T from "three";
import type { Case, Frame } from "./model";
import type { BodyMeshes } from "./anatomy";
import type { Region } from "./organs";

// Food, water and urine activity is rendered on the organ and vessel
// surfaces. Only sweat leaves the surface as discrete drops.
export function transfers(meshes: BodyMeshes) {
  const root = new T.Group();
  const skin = meshes.get("skin")!.geometry;
  const n = 360;
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(4.8, 8, 6),
    new T.MeshBasicMaterial({ color: 0x81edff, transparent: true, opacity: 0.88, depthWrite: false }),
    n,
  );
  drops.frustumCulled = false;
  drops.renderOrder = 6;
  root.add(drops);
  const sites = Array.from({ length: n }, (_, i) => {
    const ix = Math.floor(((i * 0.618033989) % 1) * skin.attributes.position.count);
    return [
      new T.Vector3().fromBufferAttribute(skin.attributes.position, ix),
      new T.Vector3().fromBufferAttribute(skin.attributes.normal, ix).normalize(),
    ];
  });
  const m = new T.Object3D();
  let elapsed = 0;
  return {
    root,
    update(id: Case, focus: Region | null, f: Frame, dt: number, active: boolean) {
      drops.visible = id === "heat" && (!focus || (active && focus === "skin"));
      if (!drops.visible) return;
      elapsed = (elapsed + dt * 0.6) % 1;
      drops.count = Math.min(n, Math.round(f.sweat * 52));
      for (let i = 0; i < drops.count; i++) {
        const t = (elapsed + i * 0.3917) % 1,
          [point, normal] = sites[i];
        m.position.copy(point).addScaledVector(normal, 4 + 58 * t * t);
        m.position.y += 26 * t * t;
        m.scale.setScalar(Math.sin(t * Math.PI) ** 0.65);
        m.updateMatrix();
        drops.setMatrixAt(i, m.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
  };
}
