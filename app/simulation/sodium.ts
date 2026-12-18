import type { BodyState } from "./types";

export const sodiumMg = 22.99;
export const restingSodium = 1960; // mmol in 14 L extracellular water
export const sweatConcentration = 25; // fictional whole-body mean, mmol/L
// At the reference filtered load (120 mL/min x 0.14 mmol/mL) the
// previous reference loss of 0.07 mmol/min corresponds to 1 in 240.
// This fraction applies to the entire kidney. No single segment is
// assigned the rest of the filtered load.
const renalLoss = (filtered: number, effect: number) =>
  filtered * Math.min(1, 1 / (240 * Math.max(0.1, effect)));
export function startSalt(gfr: number) {
  const filtered = gfr * 0.14;
  return {
    ingested: 0,
    urine: 0,
    sweat: 0,
    effect: 1,
    steady: false,
    filtered,
    rate: renalLoss(filtered, 1),
  };
}
export type SodiumBalance = ReturnType<typeof startSalt>;

// Sweating removes sodium before evaporation. Other evaporative water
// loss carries no sodium. A water diuresis dilutes urinary sodium rather
// than directly multiplying the loss by the volume of dilute urine.
export function loseSodium(s: BodyState, dt: number, urine: number, sweat: number) {
  const store = s.salt;
  // An illustrative gradual response, with slower kinetics than ADH.
  store.effect = store.steady
    ? 1
    : store.effect + (s.hormones.aldosterone - store.effect) * -Math.expm1(-dt / 30);
  store.filtered = (s.sodium * s.gfr) / (s.plasma + s.interstitial);
  const kidney = urine > 0 ? renalLoss(store.filtered, store.effect) * dt : 0;
  const skin = (sweat * sweatConcentration) / 1000;
  const scale = kidney + skin > s.sodium ? s.sodium / (kidney + skin) : 1;
  store.urine += kidney * scale;
  store.sweat += skin * scale;
  store.rate = (kidney * scale) / dt;
  const loss = scale * (kidney + skin);
  s.sodium -= loss;
  s.sodiumExcreted += loss;
}
export function sodiumResidual(s: BodyState) {
  return restingSodium + s.salt.ingested - s.sodium - s.salt.sweat - s.salt.urine;
}
