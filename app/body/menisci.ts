import * as T from "three";
import { padTravel, type KneePose } from "../simulation/knee";
import { loopGrid } from "./jointSection";
import { cos, diorama, pi, sheet, sin, tissue } from "./tissue";

// Sample the joint surfaces along the long axis of the tibia. Only the
// projection of the opposing condyles changes as the leg turns.
export function jointProfile(geo: T.BufferGeometry, upper: boolean, offset = 28, height = 75) {
  const width = 97,
    field = new Float32Array(width * height);
  const p = geo.getAttribute("position"),
    index = geo.index!.array;
  const v = Array.from({ length: p.count }, () => new T.Vector3());
  function project(a = 0, dx = 0) {
    const co = Math.cos(a),
      si = Math.sin(a);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      v[i].set(x * co - y * si - dx, x * si + y * co + offset, p.getZ(i) + 52);
    }
    field.fill(upper ? -100 : 100);
    for (let i = 0; i < index.length; i += 3) {
      const a = v[index[i]],
        b = v[index[i + 1]],
        c = v[index[i + 2]];
      const by = b.y - a.y,
        bz = b.z - a.z,
        cy = c.y - a.y,
        cz = c.z - a.z;
      const det = by * cz - bz * cy;
      if (Math.abs(det) < 0.00001) continue;
      const ymin = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y))),
        ymax = Math.min(height - 1, Math.max(a.y, b.y, c.y)),
        zmin = Math.max(0, Math.ceil(Math.min(a.z, b.z, c.z))),
        zmax = Math.min(width - 1, Math.max(a.z, b.z, c.z));
      for (let y = ymin; y <= ymax; y++)
        for (let z = zmin; z <= zmax; z++) {
          const u = ((y - a.y) * cz - (z - a.z) * cy) / det,
            w = ((z - a.z) * by - (y - a.y) * bz) / det;
          if (u < 0 || w < 0 || u + w > 1) continue;
          const x = a.x + u * (b.x - a.x) + w * (c.x - a.x);
          const j = y * width + z;
          if (upper ? field[j] < x : field[j] > x) field[j] = x;
        }
    }
  }
  function at(y: number, z: number) {
    const iy = Math.floor(y),
      iz = Math.floor(z),
      u = y - iy,
      w = z - iz;
    const j = (iy + offset) * width + iz + 52;
    return (
      ((1 - u) * field[j] + u * field[j + width]) * (1 - w) +
      ((1 - u) * field[j + 1] + u * field[j + width + 1]) * w
    );
  }
  return { project, at };
}

// A guided bend, not a pressure calculation. Rims glide posteriorly,
// more on the lateral side and at the front. Leave the roots in place.
// At every point across each wedge, seat its base on the tibial surface
// and let the opposing condyle limit its height.
export function menisci(d: ReturnType<typeof diorama>, femur: T.Mesh, shin: T.Mesh, above: boolean) {
  const tibia = jointProfile(shin.geometry, false),
    thigh = jointProfile(femur.geometry, true);
  tibia.project();
  const pads = [-1, 1].map((side) => {
    const s = sheet(92, 32);
    const outer = side > 0;
    const mat = tissue(outer ? 0x80c5d0 : 0xd8a987, "edge", 0.31, 0.73, 0.06);
    const area = outer ? "lateral" : "medial";
    const pad = d.add(above ? area : "meniscus", new T.Mesh(s.g, mat), shin.parent!);
    if (!above) pad.userData.sectionGeometry = loopGrid(s.g, s.rows, s.columns);
    pad.userData.compartment = area;
    const samples: { y: number; z: number; travel: number; height: number; top: number }[] = [];
    for (let i = 0; i <= s.rows; i++) {
      const u = i / s.rows,
        arc = (u - 0.5) * (outer ? 5.66 : 5.1);
      const front = sin(arc),
        edge = cos(arc);
      const span = i === s.rows ? 0 : Math.sqrt(sin(u * pi));
      const taper = 0.2 + 0.8 * span;
      const travel = span * (1 + 0.235 * front);
      for (let j = 0; j <= s.columns; j++) {
        const b = (j * 2 * pi) / s.columns;
        const w = cos(b),
          across = w * taper;
        const rim = (1 + w) * 0.5;
        const y = outer
          ? 8.6 + front * (14 + across * 4.8)
          : 8.8 + front * (15.1 + across * 4.7) - 1.7 * edge * Math.max(0, front);
        const z = outer ? 14.4 + edge * (8.2 + across * 4) : -23.4 + 2 * front - edge * (9.4 + across * 4.5);
        const height = (0.58 + 6.8 * rim) * span;
        // Rounded rim, thin free edge. Use the same thickness for the
        // upper and lower vertices at each horizontal position.
        const top = 0.5 + 0.5 * Math.sign(sin(b)) * Math.abs(sin(b)) ** 0.48;
        samples.push({ y, z, travel, height, top });
        const tone = 0.82 + 0.12 * cos(46 * rim + 1.2 * arc) + 0.043 * sin(83 * rim + 2 * arc);
        s.color.setXYZ(i * (1 + s.columns) + j, tone, tone, tone);
      }
    }
    if (above) {
      // Put a broken line at the straight-leg footprint along the outside
      // edge of each pad. Keep it on the cartilage as the rims move away.
      const edge = sheet(s.rows, 1);
      for (let i = 0; i <= s.rows; i++) {
        const a = samples[i * (1 + s.columns)];
        for (let j = 0; j <= 1; j++) {
          const b = samples[(i === s.rows ? i - 1 : i + 1) * (1 + s.columns)];
          const len = Math.hypot(a.y - b.y, a.z - b.z);
          const w = ((j - 0.5) * (i === s.rows ? -1 : 1) * 0.64) / len;
          const y = a.y + (b.z - a.z) * w,
            z = a.z - (b.y - a.y) * w;
          edge.points.setXYZ(i * 2 + j, tibia.at(y, z) - 0.48, y, z);
        }
      }
      edge.g.setIndex(
        [...edge.g.index!.array].filter((_, i) => Math.floor(i / 6) > 55 && Math.floor(i / 6) % 5 < 3),
      );
      edge.finish();
      d.add(
        "",
        new T.Mesh(edge.g, new T.MeshBasicMaterial({ color: 0x3c3744, side: T.DoubleSide })),
        shin.parent!,
      );
    }
    return (k: KneePose) => {
      const bend = padTravel(outer, k.extension);
      for (let i = 0; i < samples.length; i++) {
        const sample = samples[i],
          y = sample.y - bend * sample.travel,
          z = sample.z;
        const base = tibia.at(y, z);
        const room = base - thigh.at(y, z);
        const thickness = Math.min(sample.height, Math.max(0.1, room - 0.12));
        s.points.setXYZ(i, base - 0.05 - thickness * sample.top, y, z);
      }
      s.finish();
      s.g.computeBoundingSphere();
    };
  });
  let prior = -1;
  return (k: KneePose) => {
    if (prior === k.flexion) return;
    prior = k.flexion;
    thigh.project(k.angle, k.shift - 8);
    for (const update of pads) update(k);
  };
}
