import type { Frame } from "./model";
import { cos, pi, sin, smooth, sat, sqrt } from "./tissue";

export const deliverySeconds = 13;

// The three changes inside the cell normally occupy less than two
// seconds on this local clock. Slow that interval while following.
// Scrubbing, links and the fixed magnifications keep the same phase.
export function advanceResponse(t: number, seconds: number) {
  if (t >= 1) return 0;
  const relay = smooth(0.05, 0.115, t) * (1 - smooth(0.25, 0.37, t));
  return Math.min(1, t + seconds / (deliverySeconds + relay * 30));
}

// One sample at each possible arrival site. Ordering determines which
// sites gain transporters first in the two sensitivity examples.
export const glucoseSamples = [
  [0.19, -Math.PI / 2],
  [0.54, Math.PI / 2],
  [0.87, -Math.PI / 2],
  [0.87, Math.PI / 2],
  [0.51, -0.13],
  [0.19, Math.PI / 2],
  [0.54, -Math.PI / 2],
  [0.82, -0.48],
  [0.8, 0.37],
  [0.36, 0.73],
].map(([t, angle], index) => ({
  id: "ring-" + (index + 1),
  name: "Glucose " + (index + 1),
  t,
  angle,
  index,
}));
export type GlucoseSample = (typeof glucoseSamples)[number];
export function sampleAtSite(id: string) {
  return glucoseSamples.find((s) => s.id === id);
}
// A ride follows its original glucose even when the visitor taps a neighbour.
export function trackedGlucose(zone: string) {
  return zone.startsWith("track-ring-") ? sampleAtSite(zone.slice(6)) : undefined;
}
export function finalSite({ t, angle }: GlucoseSample) {
  const r = 2 * vesicleRadius * t;
  return { x: dock + r * sin(angle), z: -r * cos(angle) };
}
const crossingStart = (i: number) => 0.785 + 0.018 * (i % 4);
// One turn on the fibre includes the approach and handoff to storage.
// The detailed cell shows just the passage through the surface. Align
// its binding and release with the ring at 0.40 and 0.59 of this turn.
export function fibreTurn(i: number, phase: number) {
  return 0.31 + (phase - crossingStart(i)) / 0.4;
}
export function fibrePhase(i: number, turn: number) {
  return Math.max(0.76, Math.min(1, crossingStart(i) + (turn - 0.31) * 0.4));
}
export function sugarTravel(i: number, phase: number) {
  const start = crossingStart(i);
  return smooth(start, start + 0.152, phase);
}
// Pause both samples at the same events, even when one has no carrier.
// The displayed ruler is in percent of the entire delivery animation.
export function crossingStops(site: string) {
  const ring = sampleAtSite(site);
  if (!ring) return [];
  const start = crossingStart(ring.index);
  return [0, 0.058, 0.076, 0.105, 0.152].map((dt) => Math.min(100, Math.round((start + dt) * 100)));
}
// The same action threshold gates the local replay, transporters and
// vesicle. Nothing turns on in a baseline frame, even when scrubbed.
export function relayStep(t: number, active: boolean) {
  const phase = active ? t : 0;
  return {
    recruit: smooth(0.11, 0.155, phase),
    pass: smooth(0.155, 0.203, phase),
    release: smooth(0.197, 0.24, phase),
    rest: smooth(0.262, 0.418, phase),
  };
}

export function sampleStage(f: Frame, phase: number, target: string) {
  const s = sampleAtSite(target),
    state = recruitment(f, phase);
  if (!s) {
    if (state.active && phase >= 0.83 && !state.sugar) return "Carriers ready";
    return deliveryStage(phase, state.active);
  }
  if (!state.sugar) return "No sample";
  if (s.index >= state.recruited) return "Stays outside";
  const progress = sugarTravel(s.index, phase);
  if (progress < 0.175) return "Outside";
  if (progress < 0.82) return "Crossing";
  return "Inside cell";
}
// At body scale the first hand-offs are too small to distinguish.
export function windowStep(f: Frame, phase: number, ring?: GlucoseSample) {
  if (ring && phase >= 0.81) return sampleStage(f, phase, ring.id);
  const step = sampleStage(f, phase, "");
  if (step === "At rest") return "At rest";
  if (phase < 0.27) return "Insulin signal";
  if (phase < 0.47) return "Carriers rise";
  if (phase < 0.75) return "Membranes join";
  if (phase < 0.83) return "Carriers arrive";
  return step;
}
export function crossingStage(f: Frame, phase: number, ring: GlucoseSample) {
  const state = recruitment(f, phase);
  if (!state.sugar) return "No sample";
  if (ring.index >= state.recruited) return "Stays outside";
  const u = sugarTravel(ring.index, phase);
  if (u < 0.12) return "Outside";
  if (u < 0.428) return "Binds";
  if (u < 0.58) return "Closed";
  if (u < 0.975) return "Opens";
  return "Inside cell";
}
// Label both sights on the same membrane at the held route time.
export function membraneSteps(f: Frame, phase: number) {
  const { active, sugar } = recruitment(f, phase);
  if (!active) return ["At rest", "No extra carriers"] as const;
  return [
    phase < 0.13 ? "Insulin binds" : phase < 0.245 ? "Signal inside" : "Insulin bound",
    phase < 0.235
      ? "Waiting"
      : phase < 0.47
        ? "Sac rises"
        : phase < 0.75
          ? "Membranes join"
          : phase < 0.83 || !sugar
            ? "Carriers added"
            : "Sugar crosses",
  ] as const;
}
const responseSteps = [
  { until: 0.13, site: "insulin", name: "Binding insulin" },
  { until: 0.175, site: "akt", name: "Akt switches on" },
  { until: 0.225, site: "tbc", name: "TBC1D4 changes" },
  { until: 0.27, site: "rab", name: "Rab active" },
  { until: 0.47, site: "vesicle", name: "Docking" },
  { until: 0.75, site: "membrane", name: "Membranes join" },
  { until: 0.83, site: "carrier", name: "GLUT4 arrives" },
  { until: Infinity, site: "glucose", name: "Sugar crosses" },
] as const;
function responseAt(phase: number) {
  return responseSteps.find((s) => phase < s.until) ?? responseSteps.at(-1)!;
}
export function deliveryStage(phase: number, active: boolean) {
  return active ? responseAt(phase).name : "At rest";
}
// A tap on the replay label inspects exactly the part named there.
// The membrane may receive carriers before meal glucose arrives.
export function responseSite(f: Frame, phase: number) {
  const state = recruitment(f, phase);
  if (!state.active) return "receptor";
  if (!state.sugar && phase >= 0.83) return "carrier";
  return responseAt(phase).site;
}
// Visual amplification of the *additional* response above rest. The scene
// illustrates a representative event. None of the displayed protein counts
// or time intervals are estimates for a real patch of muscle.
export function recruitment(f: Frame, phase: number) {
  const excess = Math.max(0, f.action - 1);
  const active = excess > 0.015;
  const signal = active ? smooth(0, 0.13, phase) : 0;
  const response = active ? smooth(0.115, 0.245, phase) : 0;
  const advance = active ? smooth(0.235, 0.47, phase) : 0;
  const opened = active && phase >= 0.47;
  const spread = opened ? smooth(0.47, 0.792, phase) : 0;
  const recruited = active ? Math.min(glucoseSamples.length, Math.max(1, Math.round(4 * excess))) : 0;
  const sugar = active && f.taggedArterial > 0.005 && f.taggedMuscle > 0.005 && f.muscleChange > 0.0001;
  return { active, signal, response, advance, opened, spread, recruited, sugar };
}
// These two stops share one instant in the meal. The first replay
// illustrates the membrane response. The second reveals the accumulated
// pool at that instant. Seeking does not add sugar to the simulation.
export const uptakeStop = 816,
  storeStop = 911;
export function uptakeCue(f: Frame, phase: number) {
  const { active, sugar } = recruitment(f, phase);
  if (!active) return { name: "At rest", colour: "inherit" };
  if (phase < 0.27) return { name: "Insulin signal", colour: "#7aeee1" };
  if (phase < 0.83 || !sugar)
    return { name: phase < 0.75 ? "Carriers move" : "Carriers added", colour: "#ddb1ff" };
  return { name: "Glucose enters", colour: "#ffd279" };
}
export function muscleStages(f: Frame, position: number) {
  const phase = sat((position - uptakeStop) / (storeStop - uptakeStop));
  const { signal, response, advance, spread, sugar, recruited } = recruitment(f, phase);
  let crossed = 0;
  if (sugar && phase >= 0.785) {
    for (let i = 0; i < recruited; i++) crossed += sugarTravel(i, phase);
    // Keep the denominator fixed. Fewer recruited sites must not
    // brighten the limb because a greater fraction happened to turn.
    crossed /= glucoseSamples.length;
  }
  return {
    signal,
    carriers: 0.14 * response + 0.24 * advance + 0.62 * spread,
    crossed,
    stores: smooth(storeStop, storeStop + 28, position),
  };
}

// The fibre map and the magnified membrane share the same ten sites.
// A gap describes one additional carrier in the illustration, never the
// absence of background glucose transport across the whole muscle.
export function fibreOutcome(f: Frame, s: GlucoseSample) {
  const state = recruitment(f, 1);
  if (!state.sugar)
    return {
      present: false,
      crossing: false,
      label: "No sample",
      note: "There is no extra ring to follow here at this minute. Move the meal forward to see a delivery. Background transport continues.",
    };
  if (s.index >= state.recruited)
    return {
      present: true,
      crossing: false,
      label: "Stays outside",
      note: "No extra GLUT4 carrier reaches this spot. The ring stays outside during this pass. Other parts of the fibre can still take up glucose.",
    };
  return {
    present: true,
    crossing: true,
    label: "GLUT4 here",
    note: "An extra GLUT4 carrier reaches this spot. Watch it close around the gold ring and open into the fibre. Once the ring is inside you can follow it into storage.",
  };
}
export const vesicleRadius = 13,
  neckRadius = 2.45,
  dock = 12,
  halfThickness = 1.68;
export type Profile = { r: number; y: number; theta: number };
// The mid-surface of a section through a spherical vesicle flattens
// continuously after pore opening. Equal t intervals in t² have equal
// area throughout. Embedded proteins keep the same (t, azimuth) address.
export function membraneProfile(
  { advance, opened, spread }: Pick<ReturnType<typeof recruitment>, "advance" | "opened" | "spread">,
  radius = vesicleRadius,
) {
  const R = neckRadius,
    d = 2 * radius;
  const a = opened ? (pi - (0.35 * vesicleRadius) / radius) * (1 - spread) : pi;
  const s = sin(0.5 * a),
    gap = (1 - advance) * 10;
  const rim = opened ? d * cos(0.5 * a) : 0;
  const end = rim + R * sin(a);
  const base = R * (cos(a) - 1);
  function cap(t: number): Profile {
    const l = sat(t) * s;
    return {
      r: d * t * sqrt(Math.max(0, 1 - l * l)),
      y: base - gap - d * s * (1 - t * t),
      theta: 2 * Math.asin(l),
    };
  }
  function neck(u: number): Profile {
    const theta = (1 - u) * a;
    return { r: end - R * sin(theta), y: R * (cos(theta) - 1), theta };
  }
  return { cap, neck, opened, diameter: d, edge: opened ? end : 0 };
}
export type Membrane = ReturnType<typeof membraneProfile>;
