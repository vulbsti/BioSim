import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { detailsFor, groupBranches, closeUp } from "./explore";
import { respiratoryHits } from "./breathing";
import type { Study } from "./depth";
import { branches } from "./bronchialRoutes";

// The two sets of original meshes share atlas coordinates. Reuse the
// grouped airway walls and the same shader and hit pose as Lungs.
export function neighbouringAirway(body: BodyMeshes, group: T.Group) {
  const source = body.get("bronchi")!;
  const parts = groupBranches(detailsFor(source.geometry));
  const tubes = Array.from({ length: 3 }, () => {
    const coating = source.material.clone();
    coating.uniforms.ghost.value = 0;
    coating.uniforms.shell.value = -1;
    coating.uniforms.signal.value = 0;
    coating.uniforms.context.value = 0.04;
    coating.uniforms.underRibs.value = false;
    const mesh = new T.Mesh(new T.BufferGeometry(), coating);
    mesh.name = "bronchi";
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  });
  return {
    update(pair: Study["airPair"]) {
      for (const mesh of tubes) mesh.visible = !!pair?.cycle;
      if (!pair?.cycle) return;
      const { cycle } = pair;
      const ids = [pair.id, branches.find((b) => b.id === pair.id)!.main, "FJ2541"];
      for (const [i, mesh] of tubes.entries()) {
        const id = ids[i];
        if (mesh.userData.branch !== id) {
          const selected = parts.find((b) => b.id === id)!;
          mesh.geometry.dispose();
          mesh.geometry = closeUp(source.geometry, selected, false);
          mesh.userData.branch = id;
        }
        const coating = mesh.material,
          selected = pair.picked === id;
        coating.transparent = !selected;
        coating.depthWrite = selected;
        const u = coating.uniforms;
        u.signalCue.value.x = selected ? 1 : i === 0 ? 0.6 : pair.air ? 0.42 : 0.24;
        u.breath.value = cycle.full;
        u.air.value.set(1, cycle.full, cycle.flow);
      }
    },
    hit(ray: T.Raycaster) {
      if (!tubes[0].visible) return;
      const point = respiratoryHits(ray, tubes, 0)[0];
      if (point) return { id: point.object.userData.branch as string, distance: point.distance };
    },
    dispose() {
      for (const m of tubes) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}
