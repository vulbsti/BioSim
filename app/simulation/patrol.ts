// One illustrative pass through a lymph node. Blood and lymph keep
// moving in both cases. Only the selected cell's firm arrest changes.
export type Patrol = "enter" | "pass";
export function patrolAt(u: number, mode: Patrol = "enter") {
  const t = Math.min(1, Math.max(0, u));
  const ramp = (a: number, b: number) => {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const enter = mode === "enter";
  const crossing = enter ? ramp(0.194, 0.351) : 0;
  const exit = enter ? ramp(0.663, 0.738) : 0;
  const grip = enter ? ramp(0.113, 0.158) * (1 - ramp(0.251, 0.355)) : 0;
  const where = !enter
    ? "blood"
    : exit >= 1
      ? "lymph"
      : exit > 0
        ? "sinus"
        : crossing >= 1
          ? "tissue"
          : crossing > 0
            ? "wall"
            : grip > 0.7
              ? "arrest"
              : "blood";
  return {
    t,
    where,
    crossing,
    exit,
    grip,
    compression: 4 * crossing * (1 - crossing),
    blood: 1 - crossing,
    tissue: crossing - exit,
    lymph: exit,
  } as const;
}
