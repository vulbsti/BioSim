import * as T from "three";
import { exteriorSkin, magnifiedDrops } from "./skinSurface";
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
  const outer = exteriorSkin(skin);
  const sites = Array.from({ length: n }, (_, i) => outer.drop(i));
  const near = magnifiedDrops(outer);
  near.group.visible = false;
  root.add(near.group);
  const m = new T.Object3D();
  let elapsed = 0;
  return {
    root,
    outer,
    near,
    drops,
    update(
      id: Case,
      focus: Region | null,
      f: Frame,
      dt: number,
      active: boolean,
      selected?: T.Vector3,
      close?: T.Vector3,
    ) {
      const live = !focus ? id === "heat" : focus === "skin" && active;
      if (live) elapsed = (elapsed + dt * 0.43) % 1;
      near.update(live ? close : undefined, elapsed, f.sweat, f.efficiency);
      drops.visible = live && !close;
      if (!drops.visible) return;
      drops.count = 0;
      const total = Math.min(n, Math.round(f.sweat * 52));
      for (let i = 0; i < total; i++) {
        const t = (elapsed + i * 0.3917) % 1,
          { point, normal } = sites[i];
        const vapor = (i * 0.754877666) % 1 < f.efficiency;
        m.position.copy(point).addScaledVector(normal, 4 + (vapor ? 58 : 13) * t * t);
        m.position.y += (vapor ? 26 : -122) * t * t;
        const radius =
          Math.sin(t * Math.PI) ** 0.65 *
          (selected && point.distanceToSquared(selected) > 65 ** 2 ? 0.29 : 1);
        if (vapor) m.scale.setScalar(radius * (1.2 - 0.69 * t));
        else m.scale.set(radius, radius * (1 + 1.86 * t), radius);
        m.updateMatrix();
        drops.setMatrixAt(drops.count++, m.matrix);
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
