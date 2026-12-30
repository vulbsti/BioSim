import * as T from "three";
import { carrierTrace } from "./cotransport";
import { pumpAt, pumpOriginX } from "./principal";
import { v3, smooth } from "./tissue";
import shapes from "./principal.json" with { type: "json" };
import type { CrossingPart } from "./absorptionStudy";

// The same three structures used for the kidney pump. In this section the
// bristles are at +Y. The outer side of the lateral membrane is at -Z.
// Correct the long axis of the column for round ions and an undistorted pump.
const width = 0.395,
  span = 0.091;
const pumpSite = v3(-0.054, -0.225, -0.957);
const pose = new T.Matrix4()
  .makeRotationY(Math.PI / 2)
  .scale(v3(span, span * width, span))
  .setPosition(pumpSite);
const local = (p: T.Vector3) => v3(p.x - pumpOriginX, p.y, p.z).applyMatrix4(pose);
const held = pumpAt(0.41).na.map(local);

// Only two ions approach from the brush. The third starts inside this
// cell. The common transport cycle takes over at the binding pockets.
const approach = held.map(
  (site, i) =>
    new T.CatmullRomCurve3(
      i === 2
        ? [v3(0.23, -0.48, -0.18), v3(0.21, -0.445, -0.39), v3(0.11, -0.32, -0.57), site]
        : [
            v3(0.15, 1, i === 0 ? -0.19 : 0.19),
            v3(0.17, 0.82, i === 0 ? -0.36 : 0.32),
            v3(0.18, 0.36, i === 0 ? -0.6 : 0.26),
            v3(0.16, 0.04, i === 0 ? -0.61 : -0.19),
            v3(0.13, -0.09, i === 0 ? -0.67 : -0.47),
            v3(0.06, -0.16, i === 0 ? -0.76 : -0.67),
            site,
          ],
    ),
);
const waitAt = [v3(0.32, 1.38, -0.75), v3(0.12, 1.54, 0.61)];
export function intestinalIons(t: number) {
  const cycle = Math.min(1, Math.max(0, (t - 0.247) / 0.29));
  const q = pumpAt(cycle);
  const na = approach.map((trail, i) => {
    if (cycle >= 0.39) return local(q.na[i]);
    if (i < 2 && t <= 0.21)
      return waitAt[i].clone().lerp(trail.getPoint(0), smooth(0.095 + i * 0.019, 0.21, t));
    return trail.getPoint(smooth(i === 2 ? 0.286 : 0.21, 0.345 + 0.005 * i, t));
  });
  // Separate the released ions in the tissue, away from the two
  // potassium ions approaching the pump. Keep the bound sites exact.
  const k = q.k.map(local);
  for (let i = 0; i < 3; i++) na[i].y += (0.108 + 0.046 * (1 - i)) * smooth(0.574, 0.719, cycle);
  for (let i = 0; i < 2; i++) k[i].y -= 0.074 * (1 - smooth(0.52, 0.694, cycle));
  return { na, k, open: q.unbound, turn: q.e2 };
}

export function intestinalPump(add: <M extends T.Mesh>(mesh: M) => M) {
  const paint = new T.MeshStandardMaterial({
    color: 0x9057da,
    emissive: 0xbf7aff,
    roughness: 0.36,
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
  });
  // The whole-cell view is far smaller than a protein close-up.
  // Broaden the trace without moving any binding sites or ions.
  const pump = add(new T.Mesh(carrierTrace(shapes.pump, 2.58), paint));
  pump.matrixAutoUpdate = false;
  pump.matrix.copy(pose);
  pump.renderOrder = 4;
  pump.userData.transport = "NaK";
  const bead = new T.SphereGeometry(1, 16, 12);
  function ion(k: boolean) {
    const ink = new T.MeshStandardMaterial({
      color: k ? 0xffb2fa : 0x8eefff,
      emissive: k ? 0xf43aba : 0x28bfff,
      emissiveIntensity: 0.6,
      roughness: 0.18,
      transparent: true,
    });
    const item = add(new T.Mesh(bead, ink));
    item.userData.ion = k ? "K" : "Na";
    item.renderOrder = 6;
    return item;
  }
  const ions = [ion(false), ion(false), ion(false), ion(true), ion(true)];
  function draw(t: number, visible: boolean, part?: CrossingPart) {
    pump.visible = visible;
    if (!visible) {
      for (const ion of ions) ion.visible = false;
      return;
    }
    const selected = part === "sodium";
    // Keep docked ions visible in the transparent protein.
    const dim = part && !selected && part !== "cell";
    const { na, k, open, turn } = intestinalIons(t);
    pump.morphTargetInfluences![0] = open;
    pump.morphTargetInfluences![1] = turn;
    paint.opacity = dim ? 0.13 : selected ? 1 : 0.94;
    paint.depthWrite = false;
    paint.emissiveIntensity = selected ? 0.38 : 0.08 + 0.25 * turn;
    ions.forEach((ion, i) => {
      const potassium = i >= 3;
      const enter = i === 2 ? smooth(0.215, 0.272, t) : potassium ? smooth(0.377, 0.422, t) : 1;
      const leave = potassium ? smooth(0.626, 0.535, t) : smooth(0.525, 0.458, t);
      const amount = enter * leave;
      ion.visible = amount > 0.01;
      ion.position.copy(potassium ? k[i - 3] : na[i]);
      const dock = potassium
        ? smooth(0.536, 0.481, t) * smooth(0.427, 0.46, t)
        : smooth(0.417, 0.374, t) * smooth(0.314, 0.355, t);
      const radius = (potassium ? 0.123 : 0.109) * (1 - 0.53 * dock) * (selected ? 1.12 : 1);
      ion.scale.set(radius, width * radius, radius);
      ion.material.opacity = amount * (dim ? 0.17 : 1);
      ion.material.depthWrite = !dim && amount > 0.9;
    });
  }
  const hits: T.Intersection[] = [];
  function pick(ray: T.Raycaster) {
    if (!pump.visible) return false;
    hits.length = 0;
    for (const ion of ions) if (ion.visible) T.Mesh.prototype.raycast.call(ion, ray, hits);
    if (!hits.length) T.Mesh.prototype.raycast.call(pump, ray, hits);
    return hits.length > 0;
  }
  return { draw, pick };
}
