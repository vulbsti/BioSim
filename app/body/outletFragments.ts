import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { crumbFinish } from "./softCrumb";
import { sin, cos, smooth, pi, type diorama } from "./tissue";

// Use one pair of fragments in the cut face and at the bend. Only their
// local fit to the illustrated wall differs between these two views.
export function returningAt(phase: number) {
  const approach = smooth(0.11, 0.75, phase) * (1 - smooth(0.76, 0.996, phase));
  const rebound = sin(pi * smooth(0.75, 1, phase));
  return { approach, rebound, distance: -22 + 13 * approach };
}
export function rollCoarse(
  coarse: T.Mesh,
  { approach, rebound }: ReturnType<typeof returningAt>,
  size: number,
) {
  coarse.rotation.set(
    -0.76 + 0.9 * approach + 1.55 * rebound,
    0.1 + 0.8 * approach,
    0.48 + 0.75 * approach - 1.42 * rebound,
  );
  coarse.scale.set(size * (1.29 - 0.22 * approach), size * (0.95 + 0.12 * approach), size * 0.81);
}
// Keep the porous pale fracture face and the folded brown crust distinct
// even as the larger fragment rolls over in the returning current.
export function morsel(scene: ReturnType<typeof diorama>, name: "coarse" | "flake") {
  const { g, paint } = morselShape(name === "coarse");
  return scene.add(name, new T.Mesh(g, paint));
}

export function morselShape(large: boolean, detail = large ? 23 : 14) {
  const raw = new T.IcosahedronGeometry(1, detail);
  raw.deleteAttribute("uv");
  raw.deleteAttribute("normal");
  const g = mergeVertices(raw, 0.00001);
  raw.dispose();
  const p = g.getAttribute("position");
  const tints = new T.BufferAttribute(new Float32Array(3 * p.count), 3);
  const fleck = new T.BufferAttribute(new Float32Array(p.count), 1);
  const c = new T.Color(),
    crust = new T.Color(large ? 0x913212 : 0xd67e24);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    // A coarse wedge with part of the crust attached, and a thin
    // torn shard. Most pores belong to the material, not to the
    // silhouette. Preserve the uneven fracture when the flake rolls.
    const ridge = sin(5 * x - 3 * y + 2 * z) * cos(3 * y + 5 * z);
    const grain = sin(15 * x + 2 * z) * cos(18 * y + 4 * x) * sin(17 * z - 5 * y);
    const split = 0.092 * ridge + 0.044 * sin(10 * z + 4 * x) * cos(9 * x - 7 * y) + 0.025 * grain;
    const corner = Math.pow(x ** 4 + y ** 4 + z ** 4, -0.2);
    const r = (0.86 + split) * corner;
    const edge = 0.79 - 0.25 * x + 0.18 * y + split;
    const cut = Math.min(r * z, edge);
    const lip = smooth(0.35, 0.8, -y + 0.18 * x + 0.1 * ridge);
    if (large) {
      p.setXYZ(
        i,
        r * x * (1 - 0.14 * y) + 0.13 * z,
        r * y * (0.81 + 0.12 * x) + 0.084 * z,
        cut * (1 - 0.18 * x),
      );
    } else {
      p.setXYZ(
        i,
        r * x * (0.94 - 0.18 * z) + 0.11 * y,
        r * y * 0.48 + 0.21 * x * x - 0.12 * z + 0.35 * split,
        cut * (0.78 - 0.31 * x),
      );
    }
    const band = large ? smooth(0.03, 0.79, lip) : 0.49 * smooth(0.52, 1, lip);
    c.setHex(large ? 0xffcb83 : 0xfff4c7)
      .lerp(crust, band)
      .multiplyScalar(0.96 + 0.08 * grain + 0.13 * ridge);
    fleck.setX(i, 0.98 + 0.16 * grain + 0.065 * ridge);
    tints.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute("color", tints);
  g.setAttribute("fleck", fleck);
  g.computeVertexNormals();
  const { paint, age } = crumbFinish();
  paint.vertexColors = true;
  age.value = large ? 0.62 : 0.19;
  // Retain the dark crust on the rolling piece even when the wet face
  // points into the light. The thinnest side of the flake stays pale.
  if (large) paint.color.setHex(0x6b3727);
  else paint.emissive.setHex(0xc59849);
  return { g, paint, age };
}

// A single flake is visible from the pool, at the gate and from
// inside the first bend. Each view fits it to its own cross-section.
export function flakeAcross(turn: number) {
  return 0.43 + 0.12 * cos(8 * turn);
}
export function rollFlake(flake: T.Mesh, turn: number, size: number) {
  flake.visible = size > 0.015;
  flake.rotation.set(0.3 + turn * 3.4, 0.22 + turn * 6.8, turn * 4.1);
  flake.scale.set(1.29 * size, 0.85 * size, 0.78 * size);
}
