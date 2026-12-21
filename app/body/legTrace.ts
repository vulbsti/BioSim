import type { VesselGraph } from "../physical/vessel-flow";

export type LegTrace = "supply" | "return";

// The anterior and posterior tibial vessels in BodyParts3D. Walk the
// source graph back to its roots. An unrelated side branch in the
// same mesh must not light up just because it has the same part ID.
const shin = new Set(["FJ2130", "FJ2172", "FJ2065", "FJ2087", "FJ2193", "FJ2173", "FJ2183", "FJ2118"]);

export function legSegments(graph: VesselGraph, valid: Uint8Array) {
  const route = new Uint8Array(valid.length);
  for (let i = valid.length - 1; i >= 0; i--) {
    const s = graph.segments[i];
    if (!valid[i] || (!route[i] && !shin.has(s.part))) continue;
    // Parents precede children in the flow graph. Stop at the
    // named routes. The atlas does not resolve capillary crossings.
    const direction = s.circuit === "arterial" ? 1 : s.circuit === "venous" ? 2 : 0;
    if (!direction) continue;
    route[i] = direction;
    if (s.parent !== null) route[s.parent] = direction;
  }
  return route;
}
