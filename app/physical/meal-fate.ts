import { NUTRIENTS, type BodyState, type Nutrient } from "../simulation/types";

/** Where a marked meal can be, in the order it travels. */
export const fates = ["stomach", "intestine", "blood", "tissues", "stored", "burned", "excreted"] as const;
export type Fate = (typeof fates)[number];

/** Grams of each of the meal's nutrients in each place. Every row sums to what the meal contained. */
export const mealFate = (s: BodyState) => {
  const p = s.transport.mark.pools,
    sum = (kind: "blood" | "tissue", key: Nutrient) =>
      Object.values(s.transport.compartments).reduce(
        (a, c) => a + ((kind === "blood" ? c.kind !== "tissue" : c.kind === "tissue") ? p[c.id][key] : 0),
        0,
      );
  return Object.fromEntries(
    NUTRIENTS.map((key) => [
      key,
      {
        stomach: p.stomach[key],
        intestine: p["intestinal lumen"][key],
        blood: sum("blood", key),
        tissues: sum("tissue", key),
        stored:
          p["hepatic glycogen"][key] +
          p["muscle glycogen"][key] +
          p["fat reserve"][key] +
          p["protein reserve"][key],
        burned: p["oxidized substrate"][key] + p.gluconeogenesis[key],
        excreted: p.urine[key],
      },
    ]),
  ) as Record<Nutrient, Record<Fate, number>>;
};
