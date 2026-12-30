import * as T from "three";
import { betaEvent, packetPoint, source, floor, windowY } from "./betaPacket";
import { diorama, tissue, noise, smooth, sin, cos, sat, min, type InteriorScene } from "./tissue";
import { scatter, fringe, spot, smallBall, channel } from "./cells";
import type { Frame } from "./model";
import { betaDock, isletCells, isletPoint, isletVessel, type IsletCell } from "./isletSection";
import { buildCells } from "./isletCells";
import { isletBed } from "./isletBed";
import type { Study } from "./depth";
import { betaNumber, releaseCount, releasingCell } from "./isletSites";

export { releaseCount } from "./isletSites";
export function dockPoint(c: IsletCell, j: number) {
  return betaDock(c, j < 18 ? 0 : 0.94 * sin(19.4 * j));
}
export function isletScene(): InteriorScene {
  const scene = diorama(),
    { group, focus, dispose } = scene;
  group.rotation.set(0.11, -0.095, 0.12);
  const flow = channel(scene, "blood", isletVessel, 9.4, 17, true);
  fringe(scene, "islet", 0x682939);
  const cells = isletCells(),
    betas = cells.filter((c) => c.contact);
  const { allBetas, byCell, paints } = buildCells(scene, cells);
  const sectionEdges = group.children.filter((o) => o.name === "islet");
  let bed: ReturnType<typeof isletBed> | undefined,
    wide = false;
  const ball = smallBall(),
    round = new T.SphereGeometry(1, 19, 12);
  const ring = scatter(scene, "insulin", new T.TorusGeometry(1, 0.13, 6, 18), spot(0x63eccf, 0.16), 72);
  const granule = scatter(scene, "granules", round, tissue(0x45c5b9, "fluid", 0.26), 72);
  const secreted = scatter(scene, "insulin", ball, spot(0x64e1cc, 0.21), 720);
  const glow = new T.MeshBasicMaterial({
    color: 0x52efde,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const halo = scatter(scene, "insulin", round, glow, 72);
  halo.mesh.raycast = () => {};
  // The two panels reuse this scene. Rebuild the packet-to-cell
  // lookup along with the visible instances before picking either row.
  const sources = new Map<T.Object3D, string[]>([
    [granule.mesh, []],
    [ring.mesh, []],
    [secreted.mesh, []],
  ]);
  const sugars = scatter(scene, "glucose", ball, spot(0xefbb53, 0.2), 120);
  for (const paints of byCell.values()) {
    for (const item of [ring, granule, secreted, halo]) paints.add(item.mesh.material as T.Material);
  }
  const context = new Set<T.Material>(byCell.get("beta-5"));
  for (const part of group.children) {
    if (part instanceof T.Mesh && part.name === "blood") context.add(part.material);
  }
  let single = false;
  let previousFrom: number | undefined;
  let at = 0,
    prev: Frame | undefined,
    lastSite = "";
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    _cut: number,
    phase?: number,
    _delayed?: boolean,
    study?: Study,
  ) {
    const network = !!study?.isletNetwork;
    if (network && !bed) {
      bed = isletBed(scene);
      // Reapply an existing selection to the newly built materials.
      focus("");
    }
    const one = byCell.get(target);
    const burst = !!study?.isletBurst;
    if (single !== burst) focus("");
    focus(target, burst ? context : target === "beta" ? allBetas : one);
    const bloodTime = phase ?? (at + dt / 9.2) % 1;
    const from = study?.releaseFrom;
    const paired = from !== undefined;
    if (
      at === bloodTime &&
      prev === f &&
      target === lastSite &&
      wide === network &&
      single === burst &&
      previousFrom === from
    )
      return;
    previousFrom = from;
    for (const list of sources.values()) list.length = 0;
    single = burst;
    if (wide !== network) for (const edge of sectionEdges) edge.visible = !network;
    wide = network;
    bed?.(wide, bloodTime, target);
    at = bloodTime;
    prev = f;
    lastSite = target;
    const flowAt = burst ? 0.21 * bloodTime : paired ? bloodTime / 3 : bloodTime;
    flow(flowAt);
    const n = Math.round(20 + 95 * sat((f.glucose - 69) / 117));
    for (let i = 0; i < n; i++) {
      const u = (noise(i + 4.4) + flowAt) % 1,
        p = isletVessel(u);
      const r = (0.47 + 0.26 * noise(i + 4)) * sat(90 * min(u, 1 - u));
      sugars.put(p.x, p.y + 7 * sin(24 * u + 61 * i), p.z + 2.7 + 0.65 * sin(78 * i), r);
    }
    for (const [id, paint] of paints) {
      paint.emissive.setHex(id === target ? 0xf6975c : 0xe84b42);
      paint.emissiveIntensity = id === target ? 0.145 : 0.008;
    }
    // In the paired route both magnifications follow one release. Map
    // the enlarged gap and capillary lining onto the cell contact.
    // The ordinary islet continues to show the secretion rate instead.
    if (burst && f.release > 0) {
      const c = betas.find((c) => c.id === target)!;
      const x = betaDock(c, 0),
        edge = isletPoint(x, c.side, 0);
      const event = betaEvent(bloodTime);
      const radius = 1.85 * Math.cbrt(event.stored);
      if (radius > 0.03)
        granule.put(x, edge.y + c.side * (1.9 + 3.1 * (1 - event.dock)), edge.z + 1.26, radius);
      if (event.radius > 0.01) {
        ring.put(x, edge.y, edge.z + 1.28, event.radius * 1.42, event.radius * 0.66, event.radius);
        halo.put(x, edge.y, edge.z + 1.05, 4.6 * event.radius, 2.54 * event.radius, 2.3);
      }
      for (let i = 0; i < 25; i++) {
        const p = packetPoint(bloodTime, i / 24, i * 2.39996 + 0.64 * sin(6.4 * bloodTime));
        if (p.scale <= 0.01) continue;
        const xx = x + (p.x - source) * 1.76;
        const atPore = isletPoint(xx, c.side, 0);
        const offset =
          p.y >= windowY ? (1.67 * (p.y - floor)) / (floor - windowY) : -1.67 + 2.3 * (p.y - windowY);
        secreted.put(xx, atPore.y + c.side * offset, atPore.z + 0.8 + p.z * 0.42, 0.57 * p.scale);
      }
    }
    const count = burst ? 0 : releaseCount(f.release);
    // In the comparison show one short group of releases. Keep each
    // cell, docking site and delay identical across both rows. Omitting
    // their common events must never renumber the remaining packets.
    for (let j = from ?? 0; j < count; j++) {
      const c = betas[releasingCell(j)];
      if (one && c.id !== target) continue;
      const offset = noise(j * 2 + 129);
      const t = paired ? sat((bloodTime - 0.26 * offset) / 0.74) : (offset + bloodTime * 3) % 1;
      const x = dockPoint(c, j),
        u = x / 224 + 0.5;
      const edge = isletPoint(x, c.side, 0);
      const fusion = smooth(0.085, 0.47, t);
      const r = (wide || paired ? 1.62 : 1.29) * (1 - smooth(0.46, 0.62, t)) * smooth(0, 0.145, t);
      if (r > 0.02) {
        // Flatten the emptying sac against its own edge. Its lower
        // wall stays at the mouth while the contents leave it.
        const spreading = paired ? smooth(0.38, 0.57, t) : 0;
        const ry = r * (1.04 - 0.57 * spreading);
        const granulePos = isletPoint(
          x + 0.71 * sin(9 * t + j) * (1 - fusion),
          c.side,
          (paired ? ry : 1.25) + 4.3 * (1 - fusion),
        );
        granule.put(
          granulePos.x,
          granulePos.y,
          granulePos.z + 0.91,
          r * (1 + 0.27 * spreading),
          ry,
          r * 0.93,
        );
        if (paired) sources.get(granule.mesh)!.push(c.id);
      }
      const open = smooth(0.34, 0.49, t) * (1 - smooth(0.52, 0.81, t));
      if (open > 0.001) {
        const tangent = isletPoint(x + 1, c.side, 0).sub(edge);
        ring.put(
          x,
          edge.y,
          edge.z + 0.73,
          open * 1.54,
          open * 0.77,
          open,
          Math.atan(tangent.y),
          0.36 * c.side,
        );
        if (paired) sources.get(ring.mesh)!.push(c.id);
        const pulse = wide || paired ? open * 1.4 : open;
        halo.put(x, edge.y, edge.z + 0.91, pulse * 4.6, pulse * 3.1, pulse * 2.6);
        const paint = paints.get(c.id)!;
        paint.emissiveIntensity = Math.max(paint.emissiveIntensity, open * 0.16);
      }
      if (t < 0.46) continue;
      const phase = (t - 0.46) / 0.54;
      const mouth = paired ? edge.y - isletVessel(u).y : c.side * 10.91;
      for (let k = 0; k < 10; k++) {
        const step = sat((phase - 0.019 * k) * 1.18);
        if (step <= 0) continue;
        const a = u + 0.097 * step * step + 0.021 * step * sin(j + k * 39);
        if (a > 1) continue;
        const w = isletVessel(a);
        const size = (wide || paired ? 1.48 : 1) * (0.43 + 0.43 * noise(k + j * 27));
        const scale = size * (1 - smooth(0.62, 1, phase)) * smooth(0, 0.07, step);
        if (scale < 0.01) continue;
        const spread = 2.22 * step * cos(32 * k + j);
        secreted.put(
          w.x,
          w.y + mouth * (1 - step) - c.side * 0.69 * step + spread,
          edge.z + 0.86 + step * (w.z - edge.z + 1.44 + 1.67 * sin(k + j * 33)),
          scale,
          scale * 1.19,
          scale,
        );
        if (paired) sources.get(secreted.mesh)!.push(c.id);
      }
    }
    for (const a of [sugars, ring, granule, secreted, halo]) a.end();
  }
  function pick(ray: T.Raycaster) {
    const hit = scene.firstHit(ray);
    if (!hit) return;
    if (previousFrom !== undefined && hit.instanceId !== undefined) {
      const source = sources.get(hit.object)?.[hit.instanceId];
      if (source) return source;
    }
    const id = hit.object.userData.cell ?? hit.object.name;
    return betaNumber(id) ? id : hit.object.name;
  }
  return { group, update, pick, dispose };
}
