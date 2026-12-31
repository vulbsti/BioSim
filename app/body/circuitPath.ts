import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import type { HeartCycle, Valve } from "../simulation/heart";
import { midpoint } from "../pulse/valveTiming";
import { valveOrigin } from "../pulse/valveSeat";
import { circuitAt, course } from "./circuitStudy";

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const unit = (t: number) => Math.max(0, Math.min(1, t));
const origin = v(20, 1332, 22);
const ring = (name: Valve) => valveOrigin(name).add(origin);
const lerp = T.MathUtils.lerp;
export const atrialCross = 0.29,
  ejection = 0.85;

// Map the two crossings of each heart to actual open valve frames. In
// between, interpolate monotonically across the wrap of the repeated beat.
// Time spent in a vascular bed is an illustration, not cardiac output.
export function circuitBeat(c: HeartCycle, t: number) {
  const events = (
    [
      ["mitral", 1, atrialCross],
      ["aortic", 1, ejection],
      ["tricuspid", 5, atrialCross],
      ["pulmonary", 5, ejection],
    ] as const
  ).map(([key, i, f]) => ({
    at: lerp(course[i].start, course[i + 1].start, f),
    phase: midpoint(c, key) ?? 0,
  }));
  let n = events.findIndex((e) => t < e.at);
  if (n === -1) n = events.length;
  const prev = events[(n + 3) % 4],
    next = events[n % 4];
  const step = (t - prev.at + (n === 0 ? 1 : 0)) / (next.at - prev.at + (n % 4 === 0 ? 1 : 0));
  const travel = ((next.phase - prev.phase + 1) % 1) + (n % 2 ? 0 : n === 2 ? 3 : 1);
  return (prev.phase + step * travel) % 1;
}

// Choose the closest *sample* of each named centreline in the atlas.
// Segments begin at their parent even on the venous side. Follow each
// parent to the heart, then reverse the returning tracks once.
export function vessel(g: VesselGraph, id: string, spot: T.Vector3) {
  let end = -1,
    offset = 0,
    dist = Infinity;
  const point = new T.Vector3();
  g.segments.forEach((s, i) => {
    if (s.part !== id) return;
    for (let j = 3; j < s.points.length; j += 3) {
      point.fromArray(s.points, j).multiplyScalar(0.1);
      const d = point.distanceToSquared(spot);
      if (d < dist) {
        end = i;
        offset = j;
        dist = d;
      }
    }
  });
  if (end < 0) throw Error("Missing vessel path " + id);
  const chain: number[] = [];
  for (let i: number | null = end; i !== null; i = g.segments[i].parent) {
    const j = g.segments[i].junction;
    if (j !== "source" && j !== "contact") throw Error("Unconfirmed vessel junction " + id);
    chain.push(i);
  }
  chain.reverse();
  const line: T.Vector3[] = [],
    mm: number[] = [];
  for (const [ix, k] of chain.entries()) {
    const s = g.segments[k];
    for (let j = 0; j < (k === end ? offset + 3 : s.points.length); j += 3) {
      const q = new T.Vector3().fromArray(s.points, j).multiplyScalar(0.1);
      const last = line.at(-1);
      const gap = last ? q.distanceTo(last) : 0;
      if (!j && ix > 0 && gap > 0.25) throw Error("Disconnected vessel " + s.part);
      if (last && gap < 1e-5) continue;
      mm.push((mm.at(-1) ?? 0) + gap);
      line.push(q);
    }
  }
  const returning = !g.segments[end].away;
  const length = mm.at(-1)!;
  const parts = Array.from(new Set(chain.map((i) => g.segments[i].part)));
  function at(f: number) {
    const s = unit(returning ? 1 - f : f) * length;
    let j = 1;
    while (j < mm.length - 1 && mm[j] < s) j++;
    return line[j - 1].clone().lerp(line[j], (s - mm[j - 1]) / (mm[j] - mm[j - 1]));
  }
  return { parts, chain, length, at };
}

export function oxygenPath(graph: VesselGraph) {
  const artery = vessel(graph, "FJ2063", v(90, 832, 14));
  const vein = vessel(graph, "FJ2099", v(70.2, 833.9, 24.4));
  const trunk = vessel(graph, "FJ2911", v(69, 1379, -23));
  const veinFromLung = vessel(graph, "FJ2926", v(71, 1374, -8));
  const tracks = { artery, vein, trunk, veinFromLung };
  // The atlas stops short of capillaries. Never draw a tube joining these
  // ends. This anchor only locates the magnified exchange on the body.
  function point(t: number) {
    const { id, part: u } = circuitAt(t);
    switch (id) {
      case "lung":
        if (u < 0.82) return trunk.at(1).lerp(veinFromLung.at(0), u / 0.82);
        return veinFromLung.at((0.3 * (u - 0.82)) / 0.18);
      case "artery":
        return artery.at(lerp(0.016, 1, u));
      case "muscle":
        return artery.at(1).lerp(vein.at(0), u);
      case "vein":
        return vein.at(u);
      case "pulmonary":
        return trunk.at(u);
      default: {
        const left = id === "left";
        const inlet = ring(left ? "mitral" : "tricuspid"),
          outlet = ring(left ? "aortic" : "pulmonary");
        if (left && u < 0.151) return veinFromLung.at(0.3 + (0.7 * u) / 0.151);
        if (u < atrialCross) {
          const start = left ? veinFromLung.at(1) : vein.at(1);
          const centre = left ? v(18, 1316, -4) : v(-17, 1307, 18);
          return new T.QuadraticBezierCurve3(start, centre, inlet).getPoint(
            left ? (u - 0.151) / (atrialCross - 0.151) : u / atrialCross,
          );
        }
        if (u < ejection) {
          const apex = left ? v(54, 1282, 28) : v(14, 1283, 54);
          const line = new T.CatmullRomCurve3([inlet, apex, outlet]);
          return line.getPoint((u - atrialCross) / (ejection - atrialCross));
        }
        return outlet.lerp(left ? artery.at(0.016) : trunk.at(0), (u - ejection) / (1 - ejection));
      }
    }
  }
  return { tracks, point };
}
