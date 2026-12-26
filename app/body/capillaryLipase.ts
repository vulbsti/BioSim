import * as T from "three";
import { v3, sin, smooth, tissue, sat, noise } from "./tissue";
import { type Section, scatter, smallBall, spot } from "./cells";
import { lipidCoat } from "./fatParcel";
import type { fatState } from "./lipids";
import complex from "./lplSurface.json" with { type: "json" };

import { enzymeSite } from "./lipids";
// Smoothed envelopes from the same coordinate frame in PDB 6E7K.
// The pair is deliberately enlarged on the rim of the opened vessel.
function protein(part: "A" | "C") {
  const geometry = new T.BufferGeometry();
  const { points, tri } = complex[part];
  const xyz: number[] = [],
    shade: number[] = [];
  for (let i = 0; i < points.length; i += 4) {
    xyz.push(0.0043 * points[i], 0.0043 * points[i + 1], 0.0043 * points[i + 2]);
    const h = points[i + 3] * 0.01;
    shade.push(h, h, h);
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(shade, 3));
  geometry.setIndex(tri);
  geometry.computeVertexNormals();
  return geometry;
}

const axis = v3(0, 0, 1);
export function packageAt(v: number) {
  const cleaved = smooth(0.39, 0.72, v);
  const radius = 2.56 - 1.12 * cleaved;
  const before = 1 - smooth(0.045, 0.385, v),
    after = smooth(0.602, 0.984, v);
  const x = 8.31 * after - 8.42 * before - 0.23;
  const y = 3.65 + radius + 2.03 * (before + after);
  return { x, y, radius };
}
export function capillaryLipase(s: Section) {
  const surfaces = [protein("A"), protein("C")];
  const sites = Array.from({ length: 9 }, (_, j) => {
    const { p, angle } = enzymeSite(j + 1);
    const members = surfaces.map((g, k) => {
      const mat = tissue(k ? 0xb689ec : 0x4bd4cb, "edge", 0.31, 5, 0.015);
      const m = s.add(k ? "anchor" : "lipase", new T.Mesh(g, mat));
      m.position.copy(p);
      m.rotation.z = angle;
      m.userData.station = j + 1;
      return mat;
    });
    return { p, angle, members: new Set<T.Material>(members), offset: noise(j * 7.17 + 2) };
  });
  const packages = scatter(
    s,
    "cargo",
    new T.SphereGeometry(0.895, 36, 24),
    tissue(0xe18228, "fluid", 0.35, 3, 0.046),
    9,
  );
  const coat = scatter(s, "cargo", lipidCoat(112, 0.92), spot(0xffcd67, 0.155), 9);
  const fatty = scatter(s, "uptake", smallBall(), spot(0xfca536, 0.21), 9 * 3 * 10);
  const positions = new T.Vector3(),
    local = new T.Vector3();
  const station = new Uint8Array(9);
  const chosenBody = s.add(
    "picked-package",
    new T.Mesh(packages.mesh.geometry, tissue(0xe18228, "fluid", 0.35, 3, 0.046)),
  );
  const chosenCoat = s.add("picked-package", new T.Mesh(coat.mesh.geometry, spot(0xffcd67, 0.155)));
  let selected: number | undefined;
  function pick(hit: T.Intersection, close?: number) {
    const { object, instanceId } = hit;
    if (object === chosenBody || object === chosenCoat) return "cargo-" + selected;
    const site: number =
      object.userData.station ??
      (object.name === "cargo" && instanceId !== undefined ? station[instanceId] : 0);
    if (!site) return object.name;
    if (close) return object.name;
    return (object.name === "anchor" ? "lipase" : object.name) + "-" + site;
  }
  function draw(q: ReturnType<typeof fatState>, cycle: number, active?: number, phase = 0, picked?: number) {
    selected = picked;
    chosenBody.visible = chosenCoat.visible = false;
    let count = 0;
    for (const [i, { p, angle, offset }] of sites.entries()) {
      const chosen = active === i + 1;
      const v = chosen ? phase : (cycle + offset) % 1;
      const position = (x: number, y: number, z: number) =>
        positions.set(x, y, z).applyAxisAngle(axis, angle).add(p);
      const density = chosen ? +(q.delivered > 0) : sat(q.delivered * 9 - ((i * 5 + 2) % 9) * 0.74);
      const { x, y, radius } = packageAt(v);
      const r = radius * density * (chosen ? 1 : smooth(0, 0.12, v) * (1 - smooth(0.865, 1, v)));
      if (r > 0.001 && picked === i + 1) {
        for (const mesh of [chosenBody, chosenCoat]) {
          mesh.visible = true;
          mesh.position.copy(position(x, y, 0.31));
          mesh.scale.setScalar(r);
          mesh.rotation.set(1, 0, 2 * v, "ZYX");
        }
      } else if (r > 0.001) {
        const a = position(x, y, 0.31);
        packages.put(a.x, a.y, a.z, r, r, r, v * 2, 1);
        coat.put(a.x, a.y, a.z, r, r, r, v * 2, 1);
        station[count++] = i + 1;
      }
      for (let j = 0; j < 3; j++) {
        const t = (v - 0.401 - j * 0.061) / 0.459;
        if (t <= 0 || t >= 1 || !density) continue;
        // The tiny chains are teaching symbols. No molecular trajectory
        // is inferred from the orientation of the crystallographic pair.
        const bend = smooth(0.01, 0.42, t),
          leave = smooth(0.075, 0.98, t),
          down = smooth(0.49, 0.99, t);
        const size = density * Math.min(1, t * 19, (1 - t) * 10);
        const rx = -0.225 + (2.4 + 0.43 * j) * bend + (j - 1) * 4.33 * leave;
        const ry = 3.65 - 5.54 * leave - 9.2 * down;
        const rz = 0.49 + 1.29 * bend - 9.6 * down;
        for (let k = 0; k < 9; k++) {
          local.set(
            rx + 0.097 * (k % 2) + 0.16 * k * sin(4.1 * t + j * 0.47),
            ry + 0.196 * k,
            rz + 0.069 * k,
          );
          const w = position(local.x, local.y, local.z);
          const rad = size * (k === 0 ? 0.223 : 0.123);
          fatty.put(w.x, w.y, w.z, rad, rad, rad);
        }
      }
    }
    packages.end();
    coat.end();
    fatty.end();
  }
  return { pick, draw, sites };
}
