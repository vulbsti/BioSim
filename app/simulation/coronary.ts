// This branch reads the simulated pump output. Its limited supply is local.
// Output and heartbeat events in the full-body model remain unchanged.
const segment = 0.04,
  downstream = 0.96,
  drive = 4;
export function coronarySupply(output: number, narrowing: number) {
  // Demand proxy relative to a resting 5.04 L/min. Resistances at full
  // dilation are assumed to be 96% downstream, 4% in this segment.
  const demand = output / 5.04;
  const radius = 1 - Math.min(0.8, Math.max(0, narrowing / 100));
  const capacity = drive / (downstream + segment / radius ** 4);
  const supply = Math.min(demand, capacity);
  return { demand, radius, capacity, supply, met: demand > 0 ? supply / demand : 1 };
}

// Convert the effective resistance of the downstream bed back to
// one illustrative radius. At capacity all available dilation is used.
// This is a teaching equivalent of many vessels, never a measurement.
export function downstreamOpening({ radius, supply, capacity }: ReturnType<typeof coronarySupply>) {
  if (supply <= 0) return 0;
  if (supply >= capacity) return 1;
  const needed = drive / supply - segment / radius ** 4;
  return Math.min(1, (downstream / needed) ** 0.25);
}
