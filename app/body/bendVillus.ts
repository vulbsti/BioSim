import * as T from "three";
import { diorama, v3, tissue, sheet } from "./tissue";
import { villusCore, villusSleeve } from "./selectedVillus";
import { wallMaterial } from "./intestinalWall";
import { firstContact, tipCrossings } from "./absorptionStudy";
import { washContact } from "./villusContact";
import { surfaceCells, entryCell } from "./villusPatch";
import type { mucosalLeaves } from "./duodenalLining";
import type { Frame } from "./model";
import type { Study } from "./depth";

// Orient the selected projection upright and take the surrounding fold
// with it. The passage uses +Z for height, the cellular detail uses +Y.
// The taper, root, local width and depth constrain the illustrated section.
export function bendVillus(source: ReturnType<typeof mucosalLeaves>, lining: ReturnType<typeof sheet>) {
  const { pinned, leaves, ids } = source;
  const scene = diorama();
  const body = new T.Group();
  body.name = "bend-tissue";
  body.matrixAutoUpdate = false;
  scene.group.add(body);
  const sleeve = villusSleeve();
  const selected = scene.add(
    "selectedVillus",
    new T.InstancedMesh(sleeve.geometry, wallMaterial(true), 1),
    body,
  );
  const core = villusCore(scene, body);
  const layer = surfaceCells(scene, body);
  const width = lining.columns;
  const base = sheet(9, 9);
  const floor = tissue(0xa24a3f, "mucosa", 0.52, 3.7, 0.068);
  floor.transparent = true;
  floor.opacity = 0.39;
  floor.depthWrite = false;
  const pad = scene.add("fold base", new T.Mesh(base.g, floor), body);
  pad.raycast = () => {};
  const shade = tissue(0xb67770, "mucosa", 0.39, 10, 0.06);
  shade.transparent = true;
  shade.opacity = 0.27;
  shade.depthWrite = false;
  shade.side = T.FrontSide;
  const around = scene.add("adjacent villi", new T.InstancedMesh(pinned.geometry.clone(), shade, 81), body);
  around.raycast = () => {};
  const local = new T.Matrix4().makeBasis(v3(1.72, 0, 0), v3(0, 0, 1), v3(0, -1.24, 0));
  const m = new T.Matrix4();
  const point = v3(),
    n = new T.Matrix4(),
    color = new T.Color();
  function fit(site: number) {
    const row = Math.floor(site / (width + 1)),
      col = site % (width + 1);
    const root = pinned.matrix;
    const x = v3().setFromMatrixColumn(root, 0);
    const y = v3().setFromMatrixColumn(root, 2);
    const z = v3().setFromMatrixColumn(root, 1).negate();
    const mag = 2.5 / Math.max(y.length(), 1.56 * x.length());
    m.multiplyMatrices(root, local);
    const middle = v3(0.048, 0.445, 0).applyMatrix4(m);
    body.matrix.makeBasis(x.normalize(), y.normalize(), z.normalize()).setPosition(middle).invert();
    body.matrix.premultiply(n.makeScale(mag, mag, mag));
    body.matrixWorldNeedsUpdate = true;
    selected.setMatrixAt(0, m);
    selected.instanceMatrix.needsUpdate = true;
    selected.boundingSphere = null;
    selected.userData.site = site;
    // Read the same surface triangles that locate the short projection
    // in the passage. Wrap the seam and preserve the curvature of the fold.
    for (let i = 0; i <= base.rows; i++)
      for (let j = 0; j <= base.columns; j++) {
        const u = Math.max(0, Math.min(lining.rows, row - 4 + i));
        const v = (width + col - 4 + j) % width;
        point.fromBufferAttribute(lining.points, u * (width + 1) + v);
        const k = i * (base.columns + 1) + j;
        base.points.setXYZ(k, point.x, point.y, point.z);
        const light = 0.45 + 0.55 * Math.max(0, 1 - Math.hypot(i - 4.5, j - 4.5) / 4.5);
        base.color.setXYZ(k, light, light, light);
      }
    base.finish();
    let count = 0;
    for (let i = 0; i < leaves.count; i++) {
      const d = Math.abs((ids[i] % (width + 1)) - col);
      if (Math.abs(Math.floor(ids[i] / (width + 1)) - row) > 4 || Math.min(d, width - d) > 4) continue;
      leaves.getMatrixAt(i, n);
      leaves.getColorAt(i, color);
      around.setMatrixAt(count, n);
      around.setColorAt(count++, color);
    }
    around.count = count;
    around.instanceMatrix.needsUpdate = true;
    if (around.instanceColor) around.instanceColor.needsUpdate = true;
  }
  // The film and the enlarged cell use the scale of the long-passage
  // illustration. Transform both through this exact villus so the point
  // of exchange and the vessel path stay fixed even at a different tilt.
  const stream = new T.Group();
  stream.matrixAutoUpdate = false;
  body.add(stream);
  const units = new T.Matrix4().makeScale(7.6, 7.6, 7.6);
  const toFold = units.clone().invert();
  let contact: ReturnType<typeof washContact> | undefined;
  let time = 0;
  let preview = false;
  return {
    group: scene.group,
    dispose: scene.dispose,
    fit,
    draw(f: Frame, dt: number, opening: number, info: Study, phase: number, follow: T.Vector3) {
      const tracing = !!info.transfer;
      const material = info.transfer ?? tipCrossings(f, info)[0];
      preview = !!material && !tracing;
      if (!tracing) {
        time += dt;
        phase = info.tipPhase ?? firstContact;
      }
      stream.visible = !!material;
      selected.material.userData.exchange.value = Number(!!material);
      if (material) {
        if (tracing) opening = 1;
        selected.material.userData.cutCell.value.copy(entryCell().pose).invert();
        stream.matrix.multiplyMatrices(m, toFold);
        stream.matrixWorldNeedsUpdate = true;
        contact ??= washContact(scene, stream, undefined, undefined, core.paths);
        contact.draw(units, material, phase);
        stream.localToWorld(follow.copy(contact.active.userData.position));
      }
      sleeve.cut(opening);
      const flow = tracing ? (material === "fat" ? "lymph" : "blood") : info.tipFlow;
      core.move(m, f, tracing ? 3.2 * phase : time, flow, !!info.tipCell, tracing);
      layer.draw(m, opening, info.tipCell, !!material);
    },
    pick(ray: T.Raycaster) {
      const tissue = core.pick(ray, selected, layer.meshes);
      return tissue ?? (preview && contact?.touches(ray) ? "uptake" : undefined);
    },
  };
}
