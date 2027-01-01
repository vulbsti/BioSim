import * as T from "three";
import { diorama, v3, tissue, sheet } from "./tissue";
import { villusCore, villusSleeve } from "./selectedVillus";
import { wallMaterial } from "./intestinalWall";
import { firstContact, tipCrossings } from "./absorptionStudy";
import { columnFrame } from "./absorbingCell";
import { cellExit, tipContact } from "./villusContact";
import { surfaceCells, entryCell } from "./villusPatch";
import { bendRoot } from "./villusSite";
import { type mucosalLeaves, villusPeel, wallFrame as local } from "./duodenalLining";
import type { Frame } from "./model";
import type { Study } from "./depth";

// Share the section's axes and vessels with a transparent view at the
// living wall. The parent tip already carries all the motion of the fold.
export function wallVessels(
  scene: ReturnType<typeof diorama>,
  { pinned, peel }: ReturnType<typeof mucosalLeaves>,
) {
  const under = new T.Group();
  pinned.add(under);
  // Draw the back of the projection behind its capillary bed. Leaving
  // this layer in place gives a cut edge and keeps the vessels seated
  // in tissue as the near epithelium is progressively lifted away.
  const lining = tissue(0xb15b4b, "mucosa", 0.5, 11, 0.0018);
  lining.side = T.FrontSide;
  lining.transparent = true;
  lining.depthWrite = false;
  lining.emissive.setHex(0x571e1d);
  const backing = scene.add("villus interior", new T.Mesh(pinned.geometry, lining), under);
  backing.raycast = () => {};
  let vessels: ReturnType<typeof villusCore> | undefined;
  let visible = 0;
  let layer: ReturnType<typeof surfaceCells> | undefined;
  return {
    draw(amount: number, f: Frame, time: number, flow?: Study["tipFlow"], beside = false) {
      // Only resolve the row of cell tops from the close camera.
      // Picking and contact use the continuous surface underneath.
      peel.value = villusPeel(amount);
      if (beside && amount < 0.995) {
        if (!layer) {
          layer = surfaceCells(scene, pinned, true, peel);
          layer.draw(local, 0);
        }
        layer.shell.visible = true;
        for (const part of layer.meshes) {
          part.material.transparent = true;
          part.material.depthWrite = false;
          part.material.side = T.FrontSide;
          if (part.userData.lining === "goblet") part.material.emissive.setHex(0x9e4b1c);
          part.material.opacity =
            (part.userData.lining === "goblet" ? 0.65 : 0.43) * Math.min(1, (1 - amount) * 12);
          part.renderOrder = 5;
        }
      } else if (layer) layer.shell.visible = false;
      visible = amount;
      under.visible = amount > 0;
      const paint = pinned.material;
      // Retain geometric winding in the transparent pass so that
      // gl_FrontFacing can distinguish the two sides of this surface.
      paint.forceSinglePass = true;
      lining.opacity = 0.96;
      paint.opacity = 1 - 0.91 * amount;
      const opening = amount > 0;
      if (paint.transparent !== opening) {
        paint.transparent = opening;
        paint.needsUpdate = true;
      }
      paint.depthWrite = !amount;
      pinned.renderOrder = amount > 0 ? 4 : 0;
      if (!amount) return;
      vessels ??= villusCore(scene, under);
      vessels.move(local, f, time, flow);
    },
    pick(ray: T.Raycaster, hit: T.Vector3) {
      if (visible > 0 && pinned.worldToLocal(hit.clone()).z > peel.value) return vessels?.pick(ray);
    },
  };
}

// Orient the selected projection upright and take the surrounding fold
// with it. The passage uses +Z for height, the cellular detail uses +Y.
// The taper, root, local width and depth constrain the illustrated section.
export function bendVillus(source: ReturnType<typeof mucosalLeaves>, lining: ReturnType<typeof sheet>) {
  const { pinned, close: leaves, localIds: ids } = source;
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
  const core = villusCore(scene, body, cellExit());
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
  const around = scene.add(
    "adjacent villi",
    new T.InstancedMesh(leaves.geometry.clone(), shade, 4 * 13),
    body,
  );
  around.raycast = () => {};

  const m = new T.Matrix4();
  const point = v3(),
    n = new T.Matrix4(),
    color = new T.Color();
  function fit(site: number) {
    const rootIndex = bendRoot(site),
      row = Math.floor(rootIndex / (width + 1)),
      col = rootIndex % (width + 1);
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
      const index = bendRoot(ids[i]);
      const d = Math.abs((index % (width + 1)) - col);
      // Keep the nearest two rows around the magnified cell.
      // The close field contains four physical roots per patch.
      const di = Math.floor(index / (width + 1)) - row;
      if (di * di + Math.min(d, width - d) ** 2 > 4) continue;
      leaves.getMatrixAt(i, n);
      leaves.getColorAt(i, color);
      around.setMatrixAt(count, n);
      around.setColorAt(count++, color);
    }
    around.count = count;
    around.instanceMatrix.needsUpdate = true;
    if (around.instanceColor) around.instanceColor.needsUpdate = true;
  }
  const film = tipContact(scene, body, core.paths);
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
      film.draw(m, material, phase, follow, info.crossingPart);
      selected.material.color.setHex(info.crossingPart ? 0x995c55 : 0xf7a489);
      selected.material.userData.exchange.value = Number(!!material);
      if (material) {
        if (tracing) opening = 1;
        columnFrame(selected.material.userData.cutCell.value, m, entryCell().pose).invert().multiply(m);
      }
      sleeve.cut(opening, tracing);
      const flow = tracing ? (material === "fat" ? "lymph" : "blood") : info.tipFlow;
      core.move(m, f, tracing ? 3.2 * phase : time, flow, !!info.tipCell, tracing, info.crossingPart, phase, {
        opening,
        selected: info.tipCell === "stroma",
        tracking: info.trackingContact,
      });
      layer.draw(m, opening, info.tipCell, !!material);
    },
    pick(ray: T.Raycaster) {
      const part = preview ? undefined : film.pick(ray);
      if (part) return part;
      const tissue = core.pick(ray, selected, layer.meshes);
      return tissue ?? (preview && film.touches(ray) ? "uptake" : undefined);
    },
  };
}
