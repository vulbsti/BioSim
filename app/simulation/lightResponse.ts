// A fixed, illustrative light pulse. All sides use the subject's perspective.
// Times within the nerve path are staged so the branches can be inspected.
// No light intensity, nerve health or pupil size is inferred from the body experiment.
export type Eye = "left" | "right";
export type Block = "none" | "input" | "return";
export const lightOn = 300,
  lightOff = 1850,
  endOfPulse = 5000;
export const restingDiameter = 5.4;
export function pupilAt(ms: number, lit: Eye, block: Block) {
  const time = Math.min(endOfPulse, Math.max(0, Math.round(ms)));
  const step = (start: number, end: number) => {
    const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
    return x * x * (3 - 2 * x);
  };
  const lamp = time >= lightOn && time < lightOff;
  const received = lit === "left" || block !== "input";
  const nerve = received && time >= lightOn + 40 && time < lightOff + 40;
  const midbrain = received && time >= lightOn + 100 && time < lightOff + 100;
  const activation = step(lightOn + 250, lightOn + 1090) * (1 - step(lightOff + 290, lightOff + 3060));
  function side(eye: Eye) {
    const motor = received && (eye === "left" || block !== "return");
    const constriction = motor ? activation : 0;
    const diameter = restingDiameter * (1 - 0.5 * constriction);
    return {
      lit: lamp && lit === eye,
      sensory: lit === eye && nerve,
      motor: motor && time >= lightOn + 160 && time < lightOff + 160,
      constriction,
      diameter,
      opening: (diameter / restingDiameter) ** 2,
    };
  }
  return { time, lit, block, lamp, midbrain, left: side("left"), right: side("right") };
}
export type LightResponse = ReturnType<typeof pupilAt>;
