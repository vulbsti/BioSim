import { atPhase, type HeartCycle } from "../simulation/heart";
export type View = "Chest" | "Heart" | "Chambers" | "Artery";
// Synthetic steady operating points. Model controls, not observations.
export const activities = [
  { name: "Rest", heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.15, breaths: 12 },
  { name: "Walk", heartRate: 104, strokeVolume: 81, map: 98, sympathetic: 0.39, breaths: 18 },
  { name: "Run", heartRate: 152, strokeVolume: 94, map: 108, sympathetic: 0.75, breaths: 29 },
] as const;
export type Settings = { effort: number; narrowing: number };
export const initial: Settings = { effort: 0, narrowing: 0 };
export type Snapshot = {
  name: string;
  heartRate: number;
  strokeVolume: number;
  map: number;
  sympathetic: number;
  breaths: number;
  output: number;
};
export function circulation({ effort, narrowing }: Settings, snapshot?: Snapshot) {
  const point = snapshot ?? activities[effort] ?? activities[0];
  const output = snapshot?.output ?? (point.heartRate * point.strokeVolume) / 1000;
  // Illustrative demand proxy. Resistances at full dilation: 96% downstream,
  // 4% in the segment. At fixed pressure drop, its resistance scales as r^-4.
  const demand = output / 5.04;
  const radius = 1 - Math.min(0.8, Math.max(0, narrowing / 100));
  const capacity = 4 / (0.96 + 0.04 / radius ** 4);
  const supply = Math.min(demand, capacity);
  return { point, output, demand, radius, capacity, supply, met: supply / demand };
}
export type Circulation = ReturnType<typeof circulation>;
export function stroke(cycle: HeartCycle, phase: number) {
  return atPhase(cycle.volume.lv, phase) / cycle.summary.endDiastolic.lv;
}
// A periodic display pulse biased towards relaxation. Its cycle mean is 1.
export function pulse(phase: number, cycle: HeartCycle) {
  return 1 + 0.52 * Math.cos(2 * Math.PI * (phase - cycle.events.aortic.closes - 0.14));
}
// One-sided plaque, with round cross sections and a fixed opposite wall.
export function radiusAt(x: number, radius: number) {
  return 1 - (1 - radius) * Math.exp(-((x / 1.18) ** 2));
}
// Sample at fixed fractions of lumen volume. dV = area * dx, so constant
// movement through volume gives the same flux across each section.
export const start = -5,
  end = 4;
export function passage(radius: number) {
  const table = [0],
    n = 400,
    dx = (end - start) / n;
  for (let i = 1; i <= n; i++) table.push(table[i - 1] + dx * radiusAt(start + (i - 0.5) * dx, radius) ** 2);
  const total = table[n];
  return {
    total,
    position(fraction: number) {
      let a = 0,
        b = n;
      const v = fraction * total;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (table[m] > v) b = m;
        else a = m;
      }
      return start + dx * (a + (v - table[a]) / (table[b] - table[a]));
    },
  };
}

// Integral of the display pulse makes seeking and playback agree, even in reverse.
export function drift(from: number, to: number, cycle: HeartCycle, model: Circulation) {
  const angle = (p: number) => 2 * Math.PI * (p - cycle.events.aortic.closes - 0.14);
  return (
    (((to - from + (0.52 * (Math.sin(angle(to)) - Math.sin(angle(from)))) / (2 * Math.PI)) * 60) /
      model.point.heartRate) *
    model.supply *
    1.65
  );
}

export const rooms = {
  ra: {
    label: "Right atrium",
    note: "Blood returning from the body enters here. This chamber tops up the right ventricle before it squeezes.",
  },
  la: {
    label: "Left atrium",
    note: "Freshly oxygenated blood returns from the lungs here. This upper chamber passes it to the left ventricle.",
  },
  rv: {
    label: "Right ventricle",
    note: "This blue lower chamber pumps blood to the lungs to pick up oxygen. Slow down to see when it empties.",
  },
  lv: {
    label: "Left ventricle",
    note: "This red lower chamber pumps blood out to the body. Select any chamber to follow its curve below.",
  },
} as const;
