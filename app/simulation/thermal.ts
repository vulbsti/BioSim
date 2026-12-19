// A stated fraction of the sweat leaves the skin as vapour. This is an
// experiment input, not a relative humidity or a climate estimate. Approx.
// 1 g/mL and 2426 J/g. https://pmc.ncbi.nlm.nih.gov/articles/PMC6397408/
export const usualEvaporation = 0.75,
  reducedEvaporation = 0.25;
const latentHeat = 2426;
export function sweatFate(sweat: number, efficiency: number) {
  const vapor = sweat * efficiency;
  return { vapor, runoff: sweat - vapor, watts: (vapor * latentHeat) / 60 };
}

// Retain the previous resting calibration and exercise gain at 22 °C.
// The air and cooling gains are illustrative. The old air gain (0.015)
// was smaller than the sweat term per °C in warm air, inverting the
// response. There is no humidity, wind, clothing or radiant energy model.
const resting = sweatFate(0.3, usualEvaporation).watts;
const degreePerWatt = 0.05 / ((usualEvaporation * latentHeat) / 60);
export function temperatureTarget(air: number, exercise: number, coolingWatts: number) {
  return 37 + 0.75 * exercise + 0.03 * (air - 22) - degreePerWatt * (coolingWatts - resting);
}

// Each component is an illustrative contribution to whole-body sweat
// output in mL/min. Air temperature is an input, not a skin reading.
export function sweatDrive(air: number, exercise: number, core: number) {
  const base = 0.3,
    effort = exercise * 12,
    ambient = Math.max(0, air - 25) * 0.4,
    feedback = Math.max(0, core - 37) * 3;
  return { base, effort, ambient, feedback, total: base + effort + ambient + feedback };
}
