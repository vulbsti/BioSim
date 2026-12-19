import type { Patrol } from "./patrol";

// Ordered landmarks on a later trip from the example node. The same
// fraction indexes a different distance in the two routes. It is not
// elapsed time. Other venous and lymphatic return continues in both.
export function returnAt(t: number, mode: Patrol = "enter") {
  const n = Math.max(0, Math.min(1, t));
  const venous = mode === "pass";
  const segment = n < 0.146 ? "node" : venous ? "vein" : n < 0.491 ? "pelvis" : n < 0.844 ? "duct" : "angle";
  const divide = (start: number, end: number) => Math.max(0, Math.min(1, (n - start) / (end - start)));
  return {
    segment,
    venous,
    pelvis: divide(0.146, 0.491),
    vein: divide(0.146, 1),
    duct: divide(0.491, 0.844),
    angle: divide(0.844, 1),
    backInBlood: venous || n >= 0.844,
    t: n,
  } as const;
}
