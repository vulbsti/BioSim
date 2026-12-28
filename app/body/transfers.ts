import * as T from "three";
import { skinWater } from "./skinWater";
import { exteriorSkin, magnifiedDrops } from "./skinSurface";
import type { Case, Frame } from "./model";
import type { BodyMeshes } from "./anatomy";
import type { Region } from "./organs";

// Food, water and urine activity is rendered on the organ and vessel
// surfaces. Only sweat leaves the surface as discrete drops.
export function transfers(meshes: BodyMeshes) {
  const root = new T.Group();
  const skin = meshes.get("skin")!.geometry;
  const outer = exteriorSkin(skin);
  const water = skinWater(outer);
  const { drops, trails, vapor } = water;
  root.add(water.group);
  const near = magnifiedDrops(outer);
  near.group.visible = false;
  root.add(near.group);
  let elapsed = 0;
  return {
    root,
    outer,
    water,
    near,
    drops,
    trails,
    vapor,
    update(
      id: Case,
      focus: Region | null,
      f: Frame,
      dt: number,
      active: boolean,
      selected?: T.Vector3,
      close?: T.Vector3,
      only?: string,
      closeAt?: number,
      bead?: number,
      source?: number,
    ) {
      const live = !focus ? id === "heat" : focus === "skin" && active;
      if (live)
        elapsed =
          source !== undefined && closeAt !== undefined
            ? (closeAt + 1 - ((source * 0.3917) % 1)) % 1
            : (elapsed + dt * 0.43) % 1;
      near.update(
        live && close && source !== undefined ? water.sites[source]?.point : live ? close : undefined,
        closeAt ?? elapsed,
        f.sweat,
        f.efficiency,
        bead,
        source,
      );
      drops.visible = water.group.visible = live && !close;
      if (drops.visible) water.update(elapsed, f.sweat, f.efficiency, selected, only, source);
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
