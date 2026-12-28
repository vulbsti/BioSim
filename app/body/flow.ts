import * as T from "three";
import { createVesselFlow, type VesselGraph } from "../physical/vessel-flow";
import type { Frame, Metric } from "./model";
import type { BodyMeshes } from "./anatomy";
import { connectedSegments, stations, locate, wallIndex } from "./vascular";
import { detailsFor } from "./explore";
import type { routeBeat } from "./beat";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { legSegments, lungSide, type LegTrace } from "./legTrace";
import { bloodSection } from "./mealBlood";
import { type IsletOutlet, insulinSections, insulinStep, signalStation } from "./insulinRoute";

// Fade two atlas walls where the heart sits in front of them in the
// overview. The dedicated blood routes expose their entire length.
function atHeart(id: string, y: number) {
  if (id === "FJ1931")
    return T.MathUtils.smoothstep(y, 1211, 1244) * (1 - T.MathUtils.smoothstep(y, 1355, 1382));
  if (id === "FJ3441") return T.MathUtils.smoothstep(y, 1225, 1265);
  return 0;
}

export const regionsOfFlow = {
  all: "All vessels",
  lungs: "Lungs",
  heart: "Heart muscle",
  brain: "Brain",
  kidneys: "Kidneys",
  liver: "Liver artery",
  gut: "Gut to liver",
  peripheral: "Muscle + other",
};
export type FlowRegion = keyof typeof regionsOfFlow;
export function traceRegion(view: string): FlowRegion {
  const region = view.split("~")[1];
  return Object.hasOwn(regionsOfFlow, region) ? (region as FlowRegion) : "all";
}
export const routeWindow: Record<FlowRegion, [number, number, number]> = {
  all: [855, 1890, 1040],
  kidneys: [1230, 422, 336],
  heart: [1317, 193, 201],
  lungs: [1315, 309, 343],
  liver: [1202, 455, 388],
  gut: [1165, 532, 427],
  brain: [1488, 456, 322],
  peripheral: [892, 1008, 780],
};
export function flowView(bed: FlowRegion, part = "", near = false) {
  return "activity~" + bed + (part || near ? "~" + part : "") + (near ? "~near" : "");
}
export function flowNote(key: FlowRegion) {
  switch (key) {
    case "lungs":
      return "The right heart sends the entire output through the lungs. Blue blood leaves for the lungs and returns to the left heart in red. This circuit is separate from the six shares.";
    case "heart":
      return "The coronary arteries feed the heart muscle itself. Follow blue veins back toward the right atrium. Shared vessels also serve other tissues.";
    case "brain":
      return "Two sets of arteries bring blood to the brain. The atlas lacks a continuous route for blood leaving it, so only supply lights up.";
    case "kidneys":
      return "See both kidneys draw blood from the aorta and return it to the large blue vein. Only a fraction of their plasma enters the filters.";
    case "liver":
      return "The hepatic artery takes one share of the pump’s output. Blood also comes to the liver through the gut. Select Gut to see the second source.";
    case "gut":
      return "Blood leaving the gut travels through the portal vein to the liver. The flow here covers the gut alone. The liver also has its own arterial supply.";
    case "peripheral":
      return "Muscle, skin, fat and other tissues share these vessels. The muscle reading is one part of the larger total. Try changing effort.";
    default:
      return "Choose a destination on the body. Each bar shows a share of pump output. The white mark shows the comparison. Muscle + includes skin, fat and other tissues.";
  }
}
export function flowVolume(f: Frame, key: FlowRegion) {
  return key === "all" ? f.output : 60000 * f.beds[key];
}

// A wall always uses the centerline traced on its own anatomy. Only atlas
// contact chains down from a source can carry a moving highlight. A missing
// branch is not repaired by jumping to another nearby vessel.
export function flowLayer(graph: VesselGraph, meshes: BodyMeshes) {
  const paths = stations(graph);
  const network = createVesselFlow(graph, new Map());
  const valid = connectedSegments(graph);
  const calf = legSegments(graph, valid),
    lungs = lungSide(graph, valid);
  const fibre = meshes.get("muscle")?.material.uniforms.legFocus;
  const clock = new T.Vector4(0, 0, 0, 0);
  const ejection = { value: -1 };
  // Lung veins, aorta and distributing arteries use the left side.
  // Venae cavae, lung outlet and pulmonary tree use the right side.
  const viaRight = new T.Vector3(-1, 0, 0);
  const hormoneLevels = new T.Vector4(),
    liverOut = { value: 0 },
    lungLevel = { value: 0 },
    signalTime = { value: -1 };
  const entryMm = { value: 0 };
  const pancreaticHead = insulinSections(graph, valid);
  let sections = pancreaticHead,
    source: IsletOutlet | undefined;
  const mealSections = graph.segments.map(bloodSection);
  // The cava wall has long triangles spanning both sides of this junction.
  // Locate the last hepatic inlet along the same axis as the surface samples.
  let cavaEntry = 0;
  for (const { segment, base, span } of paths.get("FJ3441") ?? [])
    if (valid[segment] && mealSections[segment] === 2) cavaEntry = Math.min(cavaEntry, -base - span);
  const foodBlood = new T.Vector4();
  const mapped = new Uint8Array(valid.length);
  const walls = (["vessels", "veins"] as const).flatMap((key) => {
    const wall = meshes.get(key);
    if (!wall) return [];
    const g = wall.geometry,
      points = g.getAttribute("position"),
      index = g.index!;
    const part = new Int32Array(points.count).fill(-1);
    const channel = new T.BufferAttribute(new Float32Array(4 * points.count), 4);
    const traffic = new T.BufferAttribute(new Float32Array(4 * points.count), 4).setUsage(T.DynamicDrawUsage);
    const p = new T.Vector3();
    for (const { id, start, count } of detailsFor(g)) {
      const route = paths.get(id);
      if (!route?.length) continue;
      const bounds = wallIndex(route);
      for (let j = start; j < start + count; j++) {
        const v = index.getX(j);
        if (part[v] !== -1) continue;
        const { segment, mm } = locate(p.fromBufferAttribute(points, v), route, bounds);
        part[v] = segment;
        // Static atlas caliber controls legibility only at whole-body scale.
        traffic.setZ(v, graph.segments[segment].radiusMm);
        traffic.setW(v, atHeart(id, p.y));
        const c = graph.segments[segment].circuit;
        mapped[segment] = 1;
        channel.setXYZW(
          v,
          mm,
          +(c === "arterial" || c === "pulmonary-venous"),
          +(c === "arterial" || c === "pulmonary-arterial"),
          signalStation(graph.segments[segment], mm),
        );
      }
    }
    g.setAttribute("channel", channel);
    g.setAttribute("traffic", traffic);
    wall.material.defines.CIRCULATION = 1;
    wall.material.uniforms.foodBlood = { value: foodBlood };
    wall.material.uniforms.transit = { value: clock };
    wall.material.uniforms.ejection = ejection;
    wall.material.uniforms.viaRight = { value: viaRight };
    wall.material.uniforms.hormoneLevels = { value: hormoneLevels };
    wall.material.uniforms.liverOut = liverOut;
    wall.material.uniforms.lungLevel = lungLevel;
    wall.material.uniforms.signalTime = signalTime;
    wall.material.uniforms.entryMm = entryMm;
    wall.material.uniforms.cavaEntry = { value: cavaEntry };
    wall.material.needsUpdate = true;
    return [{ part, traffic, channel }];
  });
  const levels = new Float32Array(valid.length);
  const onPath = new Float32Array(valid.length),
    parts = new Set<string>();
  let previous: Frame | undefined,
    route: FlowRegion | undefined,
    signal = 0,
    leg = 0,
    pickedWall = "",
    paired = false,
    count = 0;
  return {
    // Project the actual route through the stride rig. A long segment can
    // cross a joint, so bend short spans instead of just its endpoints.
    pickLeg(ray: T.Ray, tolerance: number, pose?: (p: T.Vector3, key: "veins" | "vessels") => void) {
      if (clock.x !== 1 || (!leg && !paired)) return;
      const start = new T.Vector3(),
        end = new T.Vector3(),
        along = new T.Vector3();

      let best = tolerance,
        hit = "";
      for (const id of parts)
        for (const { segment, from, dir, span } of paths.get(id) ?? []) {
          const direction = lungs[segment] || calf[segment];
          if (!direction || (!paired && direction !== leg) || !levels[segment]) continue;
          const chest = !!lungs[segment];
          const base = graph.segments[segment].radiusMm;
          // Keep the dim arbor over each lung available as lung tissue.
          // The isolated route still gives access to the fine branches.
          if (paired && chest && base < 2.8) continue;
          const poseKey = (direction === 1) !== chest ? "vessels" : "veins";
          const n = pose ? Math.ceil(span / 18) : 1;
          start.copy(from);
          pose?.(start, poseKey);
          for (let i = 1; i <= n; i++) {
            end.copy(from).addScaledVector(dir, (span * i) / n);
            pose?.(end, poseKey);
            const radius =
              base + (paired ? (chest ? 0.42 : 1.24 + (direction === 2 ? 0.79 : 0)) : chest ? 0.69 : 2.7);
            const distance = Math.sqrt(ray.distanceSqToSegment(start, end, along));
            const gap = (distance - radius) / Math.max(1, along.distanceTo(ray.origin));
            // Check the same rest height as the shader for a pick through
            // the heart, and leave the back available when turned around.
            const y = from.y + dir.y * ((span * (i - 0.5)) / n);
            if (gap < best && !(paired && (atHeart(id, y) > 0.5 || (ray.direction.z > 0.05 && y > 855)))) {
              best = gap;
              hit = id;
            }
            start.copy(end);
          }
        }
      return hit || undefined;
    },
    // At body scale a visible artery may be narrower than a fingertip.
    // Only use this fallback after testing exact hits on flowing walls.
    near(ray: T.Ray, tolerance: number) {
      if (clock.x !== 2) return;
      let best = tolerance,
        id: string | undefined;
      const end = new T.Vector3(),
        along = new T.Vector3();
      for (const [part, links] of paths) {
        for (const { segment, from, dir, span } of links) {
          if (!levels[segment]) continue;
          end.copy(from).addScaledVector(dir, span);
          const distance = Math.sqrt(ray.distanceSqToSegment(from, end, along));
          const gap =
            (distance - graph.segments[segment].radiusMm) / Math.max(1, ray.origin.distanceTo(along));
          if (gap < best) {
            best = gap;
            id = part;
          }
        }
      }
      return id;
    },
    draw(
      f: Frame,
      dt: number,
      pulse: number,
      mode: 0 | 1 | 2 | 3 | 4,
      key: FlowRegion = "all",
      metric?: Metric,
      cursor = -1,
      trace?: LegTrace,
      chosen = "",
      timing?: ReturnType<typeof routeBeat>,
      returning?: ReturnType<typeof routeBeat>,
      outlet?: IsletOutlet,
    ) {
      // In food mode the cursor covers gut to muscle only. The same
      // registered walls continue through to 0.85 in signalStation.
      signalTime.value = mode === 4 && cursor >= 0 ? 0.85 * cursor : mode === 3 ? cursor : -1;
      clock.x = mode;
      ejection.value = timing?.valve ?? -1;
      if (returning && mode === 1) viaRight.set(returning.valve, returning.beds, returning.veins);
      else viaRight.x = -1;
      const direction = mode === 1 && trace ? (trace === "supply" ? 1 : 2) : 0;
      const selected = direction ? chosen : "";
      const includeBoth = !!returning && mode === 1 && key === "all" && !direction;
      if (fibre) fibre.value = direction;
      if (!mode) return 0;
      const insulin = mode === 3;
      const via = insulin ? outlet : undefined;
      if (insulin) {
        liverOut.value = f.liverInsulin;
        lungLevel.value = f.lungInsulin;
      }
      if (insulin) hormoneLevels.set(f.portalInsulin, f.venousInsulin, f.insulin, insulinStep(metric));
      const food = mode === 4;
      if (food) {
        const levels = f.mealBlood[metric === "proteinCirculating" ? "aminoAcids" : "glucose"];
        foodBlood.set(levels.liver, levels.returning, levels.lungs, levels.arterial);
      }
      if (
        previous !== f ||
        via !== source ||
        route !== key ||
        signal !== mode ||
        direction !== leg ||
        selected !== pickedWall ||
        includeBoth !== paired
      ) {
        if (source !== via) {
          source = via;
          entryMm.value = via?.mm ?? 0;
          sections = via ? insulinSections(graph, valid, via) : pancreaticHead;
        }
        pickedWall = selected;
        paired = includeBoth;
        leg = direction;
        signal = mode;
        network.setFlows(f.beds);
        count = 0;
        parts.clear();
        for (const [i, s] of network.segments.entries()) {
          const on = key === "all" || graph.segments[i].share[key];
          const lit = on && mapped[i] && valid[i] && s.flow > 0;
          if (lit) {
            count++;
            if (
              key !== "all" ||
              (paired && (calf[i] || lungs[i])) ||
              (leg && (calf[i] === leg || lungs[i] === leg))
            )
              parts.add(graph.segments[i].part);
          }
          levels[i] = lit ? 0.32 + 0.68 * Math.sqrt(s.speed / (0.18 + s.speed)) : 0;
        }
        // Short stubs on the same named wall keep their anatomical color
        // at a junction even when they carry none of this region's flow.
        for (let i = 0; i < valid.length; i++)
          onPath[i] = leg
            ? (calf[i] === leg || lungs[i] === leg) && levels[i] > 0
              ? 1
              : parts.has(graph.segments[i].part) && valid[i]
                ? 0.25
                : 0
            : food
              ? mealSections[i]
              : insulin
                ? sections[i]
                : paired
                  ? +(!!(calf[i] || lungs[i]) && levels[i] > 0)
                  : +parts.has(graph.segments[i].part);
        // Keep the signed distance and flow cadence of each wall during
        // inspection. The extra bit of emphasis marks just the chosen wall.
        if (selected) {
          const group = pulmonaryBranch(selected)?.parts;
          for (let i = 0; i < valid.length; i++) {
            const id = graph.segments[i].part;
            if (onPath[i] && (id === selected || group?.includes(id))) onPath[i] += 2;
          }
        }
        for (const { part, traffic, channel } of walls) {
          for (let i = 0; i < part.length; i++) {
            const segment = part[i];
            if (segment < 0) continue;
            // A selected islet can join halfway down a long splenic
            // segment. Keep all upstream vertices dark on this replay.
            const before = via && segment === via.segment && channel.getX(i) < via.mm - 0.001;
            traffic.setXY(i, levels[segment], before ? 0 : onPath[segment]);
          }
          traffic.needsUpdate = true;
        }
        previous = f;
        route = key;
      }
      // Visual cadence is compressed for readability. Faster flow brightens
      // the corresponding branches. This is not a local velocity estimate.
      if (timing) {
        clock.y = timing.beds;
        clock.z = timing.veins;
      } else {
        const step = dt * Math.sqrt(Math.max(0, f.output) / 5);
        clock.y = (clock.y + step * (0.46 + 1.75 * pulse)) % 1;
        clock.z = (clock.z + step * 0.68) % 1;
      }
      clock.w =
        mode === 1
          ? selected
            ? -leg
            : leg
          : food
            ? +(metric === "proteinCirculating")
            : key === "all"
              ? 0
              : 1;
      return count;
    },
  };
}
export const systemicDestinations = ["heart", "brain", "kidneys", "gut", "liver", "peripheral"] as const;
export const routeMetric: Record<FlowRegion, Metric> = {
  all: "output",
  lungs: "output",
  heart: "heartFlow",
  brain: "brainFlow",
  kidneys: "kidneyFlow",
  gut: "gutFlow",
  liver: "hepaticArtery",
  peripheral: "peripheralFlow",
};
export function routeReadings(key: FlowRegion): Metric[] {
  if (key === "all") return ["output", "brainFlow", "muscleFlow"];
  if (key === "lungs") return ["output", "breaths", "ventilation"];
  return [
    routeMetric[key],
    "output",
    key === "peripheral"
      ? "muscleFlow"
      : key === "liver"
        ? "gutFlow"
        : key === "gut"
          ? "hepaticArtery"
          : "heartRate",
  ];
}
export function shareOfOutput(f: Frame, key: FlowRegion) {
  return f.output > 0 ? flowVolume(f, key) / f.output : 0;
}
export function splitReading(key: FlowRegion, f: Frame, ref: Frame, other: string) {
  if (key === "lungs")
    return "Every litre pumped to the body also passes through the lungs in this model. There is no extra lung share to add.";
  if (key === "all")
    return (
      "Muscles alone receive " +
      Math.round((100 * f.muscleFlow) / f.output) +
      "% of the total. Choose Muscle + to see the vessels they share with other tissues."
    );
  const share = (t: Frame) => (100 * shareOfOutput(t, key)).toFixed(1) + "%";
  const a = share(f),
    b = share(ref);
  const line = "Share of the total · " + a + " now, " + b + " for " + other + ". ";
  if (key === "peripheral")
    return (
      line +
      "Muscles get " +
      f.muscleFlow.toFixed(2) +
      " of these " +
      flowVolume(f, key).toFixed(2) +
      " L/min."
    );
  if (key === "gut" || key === "liver")
    return (
      line + "The two routes into the liver together carry " + (60000 * f.beds.hepatic).toFixed(2) + " L/min."
    );
  if (flowVolume(f, key) > flowVolume(ref, key) && shareOfOutput(f, key) < shareOfOutput(ref, key) && a !== b)
    return line + "Its rate rose, but the heart’s total output rose faster.";
  return line + "Compare litres per minute as well as the percentage.";
}
