import * as T from "three";
import { createVesselFlow, type VesselGraph } from "../physical/vessel-flow";
import type { Frame } from "./model";
// The physical atlas provides paths and organ shares. These marks show
// direction and relative movement, not individual cells or particle counts.
export function flowLayer(graph: VesselGraph) {
  const network = createVesselFlow(graph, new Map());
  const capacity = 6000,
    geometry = new T.BufferGeometry(),
    position = new T.BufferAttribute(new Float32Array(capacity * 3), 3),
    color = new T.BufferAttribute(new Float32Array(capacity * 3), 3);
  geometry.setAttribute("position", position);
  geometry.setAttribute("color", color);
  const material = new T.PointsMaterial({
    vertexColors: true,
    size: 2.4,
    sizeAttenuation: false,
    opacity: 0.65,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 6;
  let previous: Frame | undefined;
  return {
    points,
    draw(f: Frame, dt: number, beat: number, full: boolean) {
      if (previous !== f) {
        network.setFlows(f.beds);
        previous = f;
      }
      network.advance(dt * (0.55 + beat * 1.8), dt);
      let n = 0;
      const threshold = full ? 0.00165 : 0.0038;
      network.beads(
        (s) => s.radius >= threshold,
        (x, y, z, s) => {
          position.setXYZ(n, x * 1000, y * 1000, z * 1000);
          if (s.circuit === "arterial" || s.circuit === "pulmonary-venous") color.setXYZ(n, 1, 0.48, 0.2);
          else color.setXYZ(n, 0.19, 0.72, 1);
          n++;
        },
        capacity,
      );
      geometry.setDrawRange(0, n);
      position.needsUpdate = color.needsUpdate = true;
      material.size = full ? 2.2 : 1.6;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
