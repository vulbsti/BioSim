import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { detailsFor, closeUp } from "./explore";
import { refine } from "../pulse/refine";
import { packedSurface } from "./packedSurface";
import { v3, sat } from "./tissue";

type Atlas = typeof import("./touchAtlas.json");
let atlas: Atlas | undefined;
export const touchReady = () => !!atlas;
export async function prepareTouch() {
  atlas ??= (await import("./touchAtlas.json")).default;
}
export function spinalCord() {
  const obj = atlas!["4426"];
  return packedSurface(obj.mesh, 1).translate(0, obj.y, 0);
}
export type Point = [number, number, number];
export type Builder = (
  id: string,
  g: T.BufferGeometry,
  side: number,
  at: (x: number, y: number, z: number, u: number) => number,
  weight?: number,
  highlight?: number,
) => void;
export const endpoint = (s: number): Point => [-0.7 - 47 * s, 1686, -37.8];
const pos = (s: number, y: number, x: number, z: number): Point => [-0.7 + s * x, y, z];

// Longitudinal coordinate on each real nerve. Local timing is chosen
// for legibility, with a separate delay at each relay.
export function nerves(build: Builder) {
  const parts = atlas!;
  for (const [key, obj] of Object.entries(parts)) {
    const i = Number(key);
    if (i === 4426) {
      build("cord", spinalCord(), 0, () => 2, 0);
      continue;
    }
    const g = packedSurface(obj.mesh, 1);
    g.translate(0, obj.y, 0);
    const finger = i === 4284,
      median = i === 4224,
      plexus = i === 4274 || i === 4276 || i === 4266;
    for (const s of [-1, 1]) {
      const volume = s === 1 ? g : g.clone();
      if (finger) build("finger", volume, s, (_x, y) => 0.036 + 0.149 * sat((y - 742) / 121), 1);
      else if (median)
        build("median", volume, s, (x, y) => 0.185 + 0.209 * sat((y - 863 + 0.25 * (262 - x)) / 596.75), 1);
      else if (plexus) build("plexus", volume, s, (x) => 0.394 + 0.081 * sat((88 - x) / 83), 1);
      else build("", volume, s, () => 2, 0.22);
    }
  }
}

function strand(points: Point[], width: number) {
  const curve = new T.CatmullRomCurve3(points.map((q) => v3(...q)));
  return new T.TubeGeometry(curve, Math.max(24, points.length * 8), width, 9);
}
export function central(build: Builder, body: BodyMeshes) {
  for (const s of [1, -1]) {
    const line = (id: string, pts: Point[], width: number, start: number, end: number) =>
      build(id, strand(pts, width), s, (_x, _y, _z, u) => start + (end - start) * u, 0.77);
    const relay = pos(s, 1563, 4.1, -39),
      deep = pos(s, 1628, -13.8, -27);
    // The afferent ascends in the posterior cord to the cuneate nucleus.
    // Cord and brainstem surfaces are from the atlas. All paths INSIDE
    // them are illustrative, including the cortical spread.
    line(
      "cord",
      [
        pos(s, 1464, 6.25, -31),
        pos(s, 1465, 4.9, -33.1),
        pos(s, 1479, 3.22, -31.6),
        pos(s, 1497, 3.15, -33.1),
        pos(s, 1513, 3.2, -36.8),
        pos(s, 1528, 3.1, -39.4),
        pos(s, 1542, 3.27, -40.6),
        pos(s, 1556, 3.62, -40.4),
        relay,
      ],
      0.92,
      0.475,
      0.586,
    );
    const station = new T.SphereGeometry(1, 23, 19);
    station.scale(1.76, 2.95, 1.78).translate(...relay);
    build("crossing", station, s, () => 0.594, 0.46);
    const mid = pos(s, 1568, 0, -30);
    line("crossing", [relay, pos(s, 1565, 6, -36), pos(s, 1567, 4.6, -31.9), mid], 0.85, 0.605, 0.64);
    line(
      "crossing",
      [
        mid,
        pos(s, 1570, -2.9, -29.6),
        pos(s, 1579, -3.5, -25),
        pos(s, 1596, -5.7, -21),
        pos(s, 1610, -8.5, -19.6),
        pos(s, 1622, -10.8, -24.3),
        deep,
      ],
      0.99,
      0.64,
      0.757,
    );
    build(
      "relay",
      refine(body.structures.get(s === 1 ? "FJ1827" : "FJ1782")!, 1),
      s,
      (x, y, z) => 0.755 + 0.002 * Math.hypot(x - deep[0], y - deep[1], z - deep[2]),
      0,
      1,
    );
    const end = endpoint(s);
    for (let i = -3; i <= 3; i++) {
      const b = i * 0.92;
      line(
        "relay",
        [
          deep,
          pos(s, 1633, -20, -25.9 + b * 0.21),
          pos(s, 1646, -25, -25.6 + b * 0.27),
          pos(s, 1662, -34 + b * 0.31, -29.4 + b * 0.48),
          pos(s, 1676, -42 + b * 0.62, -34.4 + b * 0.96),
          [end[0] + s * b * 1.11, end[1] + b * 0.74, end[2] + b * 1.45],
        ],
        i === 0 ? 0.7 : 0.3,
        0.79,
        0.895,
      );
    }
    const cortex = refine(body.structures.get(s === 1 ? "FJ1798" : "FJ1797")!, 1);
    build(
      "cortex",
      cortex,
      s,
      (x, y, z) => {
        const r = Math.hypot(x - end[0], y - end[1], z - end[2]);
        return r < 15 ? 0.891 + r * 0.005 : 1.3;
      },
      0,
      2,
    );
  }
}

export function context(body: BodyMeshes, build: Builder) {
  const brain = body.get("brain")!.geometry;
  build("brain", brain.clone(), 0, () => 2, 0);
  const skin = body.get("skin")!.geometry;
  build("skin", skin.clone(), 0, () => 2, 0);
  for (const id of ["FJ1769", "FJ1831", "FJ1775", "FJ1822", "FJ1770", "FJ1817"]) {
    build("stem", refine(body.structures.get(id)!, 1), 0, () => 2, 0);
  }
  const g = body.get("bones")!.geometry;
  const parts = detailsFor(g).filter(
    (p) =>
      p.bounds.max.y > 723 &&
      p.bounds.min.y < 1502 &&
      (Math.abs(p.bounds.getCenter(new T.Vector3()).x) > 110 || p.bounds.min.y > 1312),
  );
  if (parts.length) build("bones", closeUp(g, { ...parts[0], pieces: parts }, false), 0, () => 2, 0);
}
