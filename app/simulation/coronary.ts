// This branch reads the simulated pump output. Its limited supply is local.
// Output and heartbeat events in the full-body model remain unchanged.
export function coronarySupply(output: number, narrowing: number) {
  // Demand proxy relative to a resting 5.04 L/min. Resistances at full
  // dilation are assumed to be 96% downstream, 4% in this segment.
  const demand = output / 5.04;
  const radius = 1 - Math.min(0.8, Math.max(0, narrowing / 100));
  const capacity = 4 / (0.96 + 0.04 / radius ** 4);
  const supply = Math.min(demand, capacity);
  return { demand, radius, capacity, supply, met: demand > 0 ? supply / demand : 1 };
}
