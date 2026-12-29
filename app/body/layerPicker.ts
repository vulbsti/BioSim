import { wordMatch } from "./wordSearch";
import { sceneQuery } from "./sceneQuery";

export type Projection = { id: string; name: string; key: string; d: string };
// Quarter millimetres in the front projection. "Right" is the body's right.
export type Group = "Head & neck" | "Trunk" | "Arms" | "Legs";
const common: [RegExp, string][] = [
  [/biceps brachii/i, "Biceps · upper arm"],
  [/triceps brachii/i, "Triceps · upper arm"],
  [/deltoid/i, "Shoulder"],
  [/pectoralis/i, "Chest · pecs"],
  [/gastrocnemius|soleus/i, "Calf"],
  [/biceps femoris|semitendinosus|semimembranosus/i, "Hamstrings · back of thigh"],
  [/rectus femoris|vastus/i, "Quadriceps · quads · front of thigh"],
  [/tibialis anterior/i, "Shin"],
  [/gluteus/i, "Glutes · hip"],
  [/external oblique/i, "Side of abdomen"],
  [/frontalis/i, "Forehead"],
  [/masseter/i, "Jaw"],
  [/orbicularis oculi/i, "Eyelid"],
  [/trapezius/i, "Upper back"],
  [/intercostal/i, "Between ribs"],
];
export function indexParts(rows: Projection[]) {
  const counts = new Map<string, number>();
  for (const p of rows) counts.set(p.name, (counts.get(p.name) ?? 0) + 1);
  const seen = new Map<string, number>();
  return rows.map((p) => {
    const xy = Array.from(p.d.matchAll(/(-?\d+),(-?\d+)/g), ([, x, y]) => [+x, +y]);
    const xs = xy.map((c) => c[0]),
      ys = xy.map((c) => c[1]);
    const left = Math.min(...xs),
      top = Math.min(...ys);
    const width = Math.max(...xs) - left,
      height = Math.max(...ys) - top;
    const x = (left + width / 2) / 4,
      y = (top + height / 2) / 4;
    const part: Group = /sphincter|perineal/i.test(p.name)
      ? "Trunk"
      : y < 273
        ? "Head & neck"
        : (Math.abs(x - 450) > 164 && y <= 1000) || /deltoid|coracobrachialis/i.test(p.name)
          ? "Arms"
          : y > 882
            ? "Legs"
            : "Trunk";
    const rank = common.findIndex(([re]) => re.test(p.name));
    const alias = common[rank]?.[1];
    const n = (seen.get(p.name) ?? 0) + 1;
    seen.set(p.name, n);
    const label = counts.get(p.name)! > 1 ? p.name + " · " + n : p.name;
    const subtitle = alias ?? part;
    const lowerLeg = part === "Legs" && y > 1240 && y < 1600;
    const terms = [
      p.name,
      p.id,
      p.key,
      alias,
      part,
      lowerLeg ? "lower leg" : "",
      /forearm|carpi|ulnar|radialis/i.test(p.name) ? "forearm" : "",
    ].join(" ");
    const pad = Math.max(width, height) * 0.08;
    return {
      ...p,
      x,
      y,
      width: width / 4,
      height: height / 4,
      part,
      subtitle,
      label,
      terms,
      rank: rank < 0 ? 100 : rank,
      box: [left - pad, top - pad, width + 2 * pad, height + 2 * pad].join(" "),
    };
  });
}
export type MapPart = ReturnType<typeof indexParts>[number];
export function searchParts(items: MapPart[], q: string) {
  const { locating, terms } = sceneQuery(q);
  const phrase = ((locating && terms) || q)
    .trim()
    .toLowerCase()
    .replace(/\bcalves\b/g, "calf")
    .replace(/\bquads?\b/g, "quadriceps");
  const identifier = items.find((p) => p.id.toLowerCase() === phrase);
  if (identifier) return [identifier];
  const rank = (p: MapPart) =>
    phrase === p.name.toLowerCase() ? -2 : phrase && wordMatch(phrase, p.name) ? -1 : 0;
  return items
    .filter((p) => !phrase || wordMatch(phrase, p.terms))
    .sort((a, b) => rank(a) - rank(b) || a.rank - b.rank || a.label.localeCompare(b.label));
}
let index: Promise<MapPart[]> | undefined;
export function muscleIndex() {
  return (index ??= import("./muscleMap.json").then(({ default: data }) => indexParts(data)));
}
