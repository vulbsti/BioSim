// Three illustrative histories of a conventional T cell lineage.
// The replay orders events. It does not assign durations, population
// frequencies, or immune status to anyone.
export type SelectionCase = "survives" | "miss" | "strong";
function ramp(a: number, b: number, t: number) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
export function selectionAt(u: number, kind: SelectionCase = "survives") {
  const t = Math.max(0, Math.min(1, u));
  const cortex = ramp(0.28, 0.35, t) * (1 - ramp(0.415, 0.48, t));
  const medulla = kind === "miss" ? 0 : ramp(0.607, 0.678, t) * (1 - ramp(0.766, 0.82, t));
  const exit = kind === "survives" ? ramp(0.836, 0.916, t) : 0;
  const end = kind === "miss" ? 0.38 : kind === "strong" ? 0.702 : 1;
  const clearance = kind === "survives" ? 0 : ramp(end + 0.036, end + 0.207, t);
  const site =
    clearance >= 1
      ? "cleared"
      : clearance > 0
        ? "removal"
        : t < 0.091
          ? "entry"
          : t < 0.495
            ? "cortex"
            : exit === 1
              ? "blood"
              : exit > 0
                ? "exit"
                : "medulla";
  return {
    phase: Math.min(end, t),
    site,
    clearance,
    exit,
    contact: Math.max(cortex, medulla),
    signal: cortex * (kind === "miss" ? 0 : 0.52) + medulla * (kind === "strong" ? 1 : 0.195),
  } as const;
}
