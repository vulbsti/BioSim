import type { BodyState } from "../simulation/types";

// Follow the two reactions independently. The change in glycogen alone
// cannot tell us how much is being added while some is being mobilised.
export function fuelBoundary(s: BodyState) {
  let made = 0,
    split = 0,
    exchange = 0;
  for (const v of s.transport.cumulativeFluxes) {
    if (v.substance !== "glucose") continue;
    if (v.mechanism === "reaction") {
      if (v.from === "liver-tissue" && v.to === "hepatic glycogen") made += v.amount;
      if (v.to === "liver-tissue" && v.from === "hepatic glycogen") split += v.amount;
    } else if (v.mechanism === "exchange") {
      if (v.from === "liver-blood" && v.to === "liver-tissue") exchange += v.amount;
      if (v.to === "liver-blood" && v.from === "liver-tissue") exchange -= v.amount;
    }
  }
  return { made, split, exchange, time: s.time };
}
// Whole liver. Amounts in grams of glucose equivalent, positive exchange
// points into the liver cells. No individual cell flux can be inferred.
export function fuelInterval(s: BodyState, prior: ReturnType<typeof fuelBoundary>) {
  const end = fuelBoundary(s);
  const made = end.made - prior.made,
    split = end.split - prior.split;
  return {
    seconds: end.time - prior.time,
    made,
    split,
    net: made - split,
    exchange: end.exchange - prior.exchange,
  };
}
export type FuelInterval = ReturnType<typeof fuelInterval>;

export function mg(grams: number) {
  const m = grams * 1000;
  return (m > 0 && m < 0.05 ? "<0.1" : Number(m.toFixed(1))) + " mg";
}
