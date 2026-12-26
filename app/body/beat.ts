import { atPhase, type Chamber, type HeartCycle } from "../simulation/heart";
export const pumpSteps = {
  toLeft: {
    name: "Pulmonary veins",
    text: "These red branches return oxygen-rich blood from both lungs to the left atrium. The reading combines all the veins entering that chamber.",
    label: "From lungs",
  },
  la: {
    name: "Left atrium",
    text: "This chamber receives blood from the lungs. When the mitral valve opens, the blood flows down into the left ventricle.",
    label: "Left atrium",
  },
  lv: {
    name: "Left ventricle",
    text: "Blood enters through the mitral valve. When pressure rises enough, the aortic valve opens. The volume falls as blood leaves for the body.",
    label: "Left ventricle",
  },
  aortic: {
    name: "Aorta",
    text: "The left ventricle drives blood into this arch. Watch the volume crossing the aortic valve. Between beats, the arteries keep supplying the body.",
    label: "To body",
  },
  toRight: {
    name: "Venae cavae",
    text: "These large veins bring blood back after tissues have used some oxygen. The amount shown is the combined return to the right atrium.",
    label: "From body",
  },
  ra: {
    name: "Right atrium",
    text: "Returning blood collects here. The tricuspid valve lets it flow into the right ventricle as the ventricle relaxes.",
    label: "Right atrium",
  },
  rv: {
    name: "Right ventricle",
    text: "This chamber pumps blood through the pulmonary valve. Compare it with the left ventricle. They eject nearly the same amount at different pressures.",
    label: "Right ventricle",
  },
  pulmonary: {
    name: "Pulmonary arteries",
    text: "The right ventricle sends blood toward the lungs through these branches. The number tracks blood crossing the pulmonary valve.",
    label: "To lungs",
  },
} as const;
export type PumpPick = keyof typeof pumpSteps;
export type Current = Exclude<PumpPick, Chamber>;
export const pumpKeys = Object.keys(pumpSteps) as PumpPick[];
export const pumpKey = (v: string) => (Object.hasOwn(pumpSteps, v) ? (v as PumpPick) : undefined);
export const pumpName = (k: string) => {
  const key = pumpKey(k);
  return key ? pumpSteps[key] : undefined;
};
export const pumpIntro =
  "Blue shows blood travelling to the lungs. Red follows it back to the heart and out to the body. Tap either lower chamber and scrub the beat to see it empty and refill.";
export function crossed(trace: Float32Array, phase: number) {
  const steps = trace.length - 1;
  const t = Math.min(1, Math.max(phase, 0)) * steps;
  const i = Math.min(steps - 1, Math.floor(t));
  return trace[i] + (trace[i + 1] - trace[i]) * (t - i);
}
export function transport(cycle: HeartCycle, key: keyof HeartCycle["passed"], phase: number) {
  const a = cycle.passed[key];
  const i = Math.max(0, Math.min(a.length - 2, Math.floor(phase * cycle.samples)));
  const value = crossed(a, phase);
  const delta = a[i + 1] - a[i];
  return {
    value,
    progress: value / Math.max(1, a[a.length - 1]),
    flux: (delta * cycle.samples * cycle.point.heartRate) / 60,
  };
}
// Three phases for the light on the connected vessel walls. Use
// the volume that has actually passed each boundary since beat start.
// Ejection stops at valve closure. Downstream flow can continue.
export function routeBeat(c: HeartCycle, phase: number, room: "ra" | "lv") {
  const out = room === "lv";
  const valve = transport(c, out ? "aortic" : "pulmonary", phase);
  const beds = transport(c, out ? "systemic" : "lungs", phase);
  const veins = transport(c, out ? "toLeft" : "toRight", phase);
  const amount = atPhase(c.volume[room], phase);
  const rate = out ? valve.flux : veins.flux;
  return { amount, rate, valve: valve.progress, beds: beds.progress, veins: veins.progress };
}

export function pumpReading(c: HeartCycle, phase: number, key?: PumpPick) {
  const id = key ?? "lv";
  const point = Math.min(c.samples - 1, Math.floor(phase * c.samples));
  const right = id === "ra" || id === "rv" || id === "pulmonary" || id === "toRight";
  const outlet = right ? "pulmonary" : "aortic",
    inlet = right ? "tricuspid" : "mitral";
  const state = c.open[outlet][point]
    ? "Ejection"
    : c.open[inlet][point]
      ? "Filling"
      : phase < c.events[outlet].opens || phase >= c.events[inlet].closes
        ? "Tensing"
        : "Relaxing";
  if (id === "lv" || id === "rv" || id === "la" || id === "ra") {
    const volume = atPhase(c.volume[id], phase);
    const pressure = atPhase(c.pressure[id], phase);
    return { state, label: pumpSteps[id].name, detail: Math.round(pressure) + " mmHg", value: volume };
  }
  const current = transport(c, id, phase);
  return {
    state,
    label: pumpSteps[id].label + " this beat",
    detail:
      current.flux < -0.5 ? "↶ " + Math.round(-current.flux) + " mL/s" : Math.round(current.flux) + " mL/s",
    value: current.value,
  };
}
// A link into the existing wall view may carry the exact instant the
// visitor was looking at. Keep this independent of the body experiment.
export function beatAt(params: URLSearchParams) {
  if (!params.has("beat") || !params.get("beat")?.trim()) return;
  const value = Number(params.get("beat"));
  if (Number.isFinite(value) && value >= 0 && value <= 1) return value;
}
export function beatOrbit(params: URLSearchParams) {
  if (beatAt(params) === undefined) return;
  return cameraOrbit(params.get("orbit"));
}
export function cameraOrbit(value: string | null) {
  if (!value || value.split(",").some((n) => !n.trim())) return;
  const v = value.split(",").map(Number);
  if (!v || v.length !== 6 || v.some((x) => !Number.isFinite(x) || Math.abs(x) > 6)) return;
  const distance = Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]);
  return distance > 0.2 && distance < 2 ? v : undefined;
}
