import type { BodyState } from "../simulation/types";

// Follow the two reactions independently. The change in glycogen alone
// cannot tell us how much is being added while some is being mobilised.
export function fuelBoundary(s: BodyState) {
  let made = 0,
    split = 0,
    exchange = 0,
    muscleMade = 0,
    muscleSplit = 0;
  for (const v of s.transport.cumulativeFluxes) {
    if (v.substance !== "glucose") continue;
    if (v.mechanism === "reaction") {
      if (v.from === "muscle-tissue" && v.to === "muscle glycogen") muscleMade += v.amount;
      if (v.from === "muscle glycogen" && v.to === "oxidized substrate") muscleSplit += v.amount;
      if (v.from === "liver-tissue" && v.to === "hepatic glycogen") made += v.amount;
      if (v.to === "liver-tissue" && v.from === "hepatic glycogen") split += v.amount;
    } else if (v.mechanism === "exchange") {
      if (v.from === "liver-blood" && v.to === "liver-tissue") exchange += v.amount;
      if (v.to === "liver-blood" && v.from === "liver-tissue") exchange -= v.amount;
    }
  }
  return { made, split, exchange, muscleMade, muscleSplit, time: s.time };
}
// Whole liver and all skeletal muscles. Amounts in grams of glucose equivalent, positive exchange
// points into the liver cells. No individual cell flux can be inferred.
export function fuelInterval(s: BodyState, prior: ReturnType<typeof fuelBoundary>) {
  const end = fuelBoundary(s);
  const made = end.made - prior.made,
    split = end.split - prior.split;
  const muscleGain = end.muscleMade - prior.muscleMade,
    muscleUse = end.muscleSplit - prior.muscleSplit;
  const seconds = end.time - prior.time;
  return {
    liverFuel: { seconds, made, split, net: made - split, exchange: end.exchange - prior.exchange },
    muscleFuel: { seconds, made: muscleGain, split: muscleUse, net: muscleGain - muscleUse },
  };
}
export type FuelInterval = ReturnType<typeof fuelInterval>;

export function mg(grams: number) {
  const m = grams * 1000;
  return (m > 0 && m < 0.05 ? "<0.1" : Number(m.toFixed(1))) + " mg";
}
