import type { Series } from "./model";

// Observations are on a meal clock, not baseline model parameters. Only the
// fictional record id belongs in links. Concentrations do not set tissue
// sensitivity or replace the body's calculated trajectory.
export type SampleReading = {
  second: number;
  source: "fictional";
  value: number | null;
} & ({ name: "glucose"; unit: "mg/dL" } | { name: "insulin"; unit: "µIU/mL" });
type Pair = { second: number; glucose: number | null; insulin: number | null };
export function mealReadings(rows: readonly SampleReading[]) {
  const pairs = new Map<number, Pair>();
  const seen = new Set<string>();
  for (const row of rows) {
    const { second, value, name, unit } = row;
    if (row.source !== "fictional" || !Number.isInteger(second) || second < 0 || second > 7200)
      throw Error("Expected a fictional observation in the two-hour meal");
    if (!((name === "glucose" && unit === "mg/dL") || (name === "insulin" && unit === "µIU/mL")))
      throw Error("Unknown meal observation or unit");
    if (value !== null && (!Number.isFinite(value) || value < 0)) throw Error("Invalid concentration");
    const id = second + "/" + name;
    if (seen.has(id)) throw Error("Ambiguous reading at this second");
    seen.add(id);
    const pair = pairs.get(second) ?? { second, insulin: null, glucose: null };
    pair[name] = value;
    pairs.set(second, pair);
  }
  return Array.from(pairs.values()).sort((a, b) => a.second - b.second);
}

const rows: SampleReading[] = [];
for (const [second, glucose, insulin] of [
  [0, 92, 9],
  [1800, 148, 46],
  [3600, 137, null],
  [5400, null, 24],
  [7200, 108, 14],
] as const) {
  rows.push(
    { source: "fictional", name: "glucose", unit: "mg/dL", second, value: glucose },
    { source: "fictional", name: "insulin", unit: "µIU/mL", second, value: insulin },
  );
}
export const mealSamples = mealReadings(rows);
export const comparable = (data: Pick<Series, "id" | "recipe" | "dose">) =>
  data.id === "meal" && data.recipe === "mixed" && data.dose === 75;
export function sampledTimes(data: Series) {
  if (!comparable(data)) return [];
  return mealSamples
    .map((row) => ({ ...row, index: data.frames.findIndex((f) => f.time === row.second) }))
    .filter((s) => s.index >= 0);
}
export const mealRecordLink = (second: number) =>
  "/body/?case=meal&food=mixed&dose=75&t=" + second / 30 + "&trace=glucose&samples=meal";
