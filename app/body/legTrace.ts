import { iliacStudy, iliacAddress } from "./iliacStudy";
import { namedVessels, pulmonaryBranch } from "./pulmonaryBranches";
import type { VesselGraph } from "../physical/vessel-flow";

export type LegTrace = "supply" | "return";

// The anterior and posterior tibial vessels in BodyParts3D. Walk the
// source graph back to its roots. An unrelated side branch in the
// same mesh must not light up just because it has the same part ID.
const shin = new Set(["FJ2130", "FJ2172", "FJ2065", "FJ2087", "FJ2193", "FJ2173", "FJ2183", "FJ2118"]);

// Other representative beds seen from the heart. Follow one artery
// and one vein on each side to avoid drawing over the entire limb.
// Radial arteries and cephalic veins, common carotids and internal
// jugulars, renal trunks and veins. Only the connected spans count.
const branches = new Set([
  "FJ2242",
  "FJ2294",
  "FJ2220",
  "FJ2272",
  "FJ3483",
  "FJ3564",
  "FJ3485",
  "FJ3585",
  "FJ3476",
  "FJ3576",
  "FJ3478",
  "FJ3578",
]);
export function legSegments(graph: VesselGraph, valid: Uint8Array) {
  return toRoot(graph, valid, shin);
}
export function upperAndRenalSegments(graph: VesselGraph, valid: Uint8Array) {
  return toRoot(graph, valid, branches);
}
function toRoot(graph: VesselGraph, valid: Uint8Array, ends: Set<string>) {
  const route = new Uint8Array(valid.length);
  for (let i = valid.length - 1; i >= 0; i--) {
    const s = graph.segments[i];
    if (!valid[i] || (!route[i] && !ends.has(s.part))) continue;
    // Parents precede children in the flow graph. Stop at the
    // named routes. The atlas does not resolve capillary crossings.
    const direction = s.circuit === "arterial" ? 1 : s.circuit === "venous" ? 2 : 0;
    if (!direction) continue;
    route[i] = direction;
    if (s.parent !== null) route[s.parent] = direction;
  }
  return route;
}

// The lung side of each path is the opposite vessel type. The
// pulmonary veins meet the left heart, which supplies the arteries.
// Blood returning from muscle reaches the pulmonary arteries via the
// right heart. Keep the two pumps distinct, with no synthetic shunt.
export function lungSide(graph: VesselGraph, valid: Uint8Array) {
  return valid.map((ok, i) => {
    const circuit = graph.segments[i].circuit;
    return ok ? (circuit === "pulmonary-venous" ? 1 : circuit === "pulmonary-arterial" ? 2 : 0) : 0;
  });
}

type Wall = {
  id: string;
  name: string;
  note: string;
  side: "left" | "right" | "";
  other?: string;
  lung?: string;
  pelvis?: boolean;
};
export const lungEnd = { supply: "FJ2925", return: "FJ2966" } as const;
export const pulmonaryWalls: Record<LegTrace, Wall[]> = { supply: [], return: [] };
for (const b of [...namedVessels, pulmonaryBranch("FJ2966")!]) {
  const trunk = b.group === "trunk",
    outward = trunk || b.group.endsWith("A");
  const d = outward ? "return" : "supply";
  const repeated = namedVessels.some((a) => a.name === b.name && a.group !== b.group);
  const route = b.group.endsWith("Upper") ? "upper" : "lower";
  const name = repeated ? b.name + " · " + route + " return" : b.name;
  const side = b.group.startsWith("left") ? "left" : "right";
  const note = trunk
    ? "Blood from the legs has crossed the right heart. This trunk splits toward the two lungs."
    : outward
      ? "The right ventricle sends blood toward the air sacs in the " + side + " lung."
      : "Blood has picked up oxygen in the " +
        side +
        " lung. It reaches the left atrium through the " +
        route +
        " inlet.";
  pulmonaryWalls[d].push({ id: b.parts[0], name, note, side: "", lung: b.id });
}
export function pulmonaryWall(trace: LegTrace, id: string) {
  const piece = pulmonaryBranch(id)?.parts[0];
  return piece ? pulmonaryWalls[trace].find((w) => w.id === piece) : undefined;
}
export const legWalls: Record<LegTrace, Wall[]> = { supply: [], return: [] };
function trunk(direction: LegTrace, id: string, name: string, note: string, other?: string) {
  legWalls[direction].push({ id, name, note, side: "", ...(other ? { other, pelvis: true } : {}) });
}
trunk("supply", "FJ3413", "Ascending aorta", "Blood leaves the left ventricle here with each beat.");
trunk("supply", "FJ3411", "Aortic arch", "The aorta curves over the heart. Follow the bend into the chest.");
trunk(
  "supply",
  "FJ1931",
  "Descending thoracic aorta",
  "This part of the aorta runs down the chest toward the diaphragm.",
);
trunk(
  "supply",
  "FJ1932",
  "Abdominal aorta",
  "Here the aorta divides. Each branch serves one side of the pelvis and leg.",
  "FJ3659",
);
trunk(
  "return",
  "FJ3441",
  "Inferior vena cava · upper",
  "Blood from below the diaphragm enters the right atrium here.",
);
trunk(
  "return",
  "FJ3659",
  "Inferior vena cava · lower",
  "The two common iliac veins merge here, returning blood toward the heart.",
  "FJ1932",
);
function pair(
  name: string,
  arteries: [string, string],
  veins: [string, string],
  out: string,
  back: string,
  pelvis = false,
) {
  for (const [i, side] of (["right", "left"] as const).entries()) {
    const label = (i ? "Left " : "Right ") + name;
    legWalls.supply.push({
      id: arteries[i],
      name: label + " artery",
      note: out,
      side,
      other: veins[i],
      pelvis,
    });
    legWalls.return.push({
      id: veins[i],
      name: label + " vein",
      note: back,
      side,
      other: arteries[i],
      pelvis,
    });
  }
}
pair(
  "common iliac",
  ["FJ3565", "FJ3464"],
  ["FJ3566", "FJ3465"],
  "This branch of the aorta carries blood toward the pelvis and leg.",
  "Pelvic blood joins blood from the leg before the two sides meet.",
  true,
);
pair(
  "external iliac",
  ["FJ3567", "FJ3466"],
  ["FJ3568", "FJ3484"],
  "This artery continues into the thigh as the femoral artery.",
  "The femoral vein continues here after it leaves the thigh.",
);
pair(
  "femoral",
  ["FJ2143", "FJ2074"],
  ["FJ2144", "FJ2102"],
  "Branches supply the thigh. The main artery continues behind the knee.",
  "This deep vein carries blood up the thigh into the pelvis.",
);
pair(
  "popliteal",
  ["FJ2170", "FJ2086"],
  ["FJ2171", "FJ2117"],
  "Behind the knee, this artery branches to supply the lower leg.",
  "Lower-leg veins feed this vein behind the knee. It continues up the thigh.",
);
pair(
  "anterior tibial",
  ["FJ2130", "FJ2065"],
  ["FJ2193", "FJ2183"],
  "Blood travels down the front of the lower leg toward the top of the foot.",
  "Blood from the front of the lower leg travels toward the knee.",
);
pair(
  "posterior tibial",
  ["FJ2172", "FJ2087"],
  ["FJ2173", "FJ2118"],
  "Blood reaches the back of the lower leg and the sole of the foot.",
  "Blood from the sole and deep calf travels toward the knee.",
);
export function legWall(direction?: LegTrace, id?: string) {
  return direction && id
    ? (legWalls[direction].find((wall) => wall.id === id) ?? pulmonaryWall(direction, id))
    : undefined;
}

// A single lung branch can contain more than one source mesh. The trace
// follows the named branch, but Done returns to the exact original mesh.
export function vesselRoute(id: string) {
  for (const direction of ["supply", "return"] as const) {
    const wall = legWall(direction, id);
    if (wall) return { wall, direction };
  }
}
// The trunk is shared. Its two cutaways show the left ventricle
// feeding the aorta and the right atrium receiving systemic return.
export const heartEnd = { supply: "FJ3413", return: "FJ3441" } as const;
export function routeChamber(trace?: LegTrace, site?: string) {
  const wall = legWall(trace, site);
  return wall && !wall.side && !wall.lung && !wall.pelvis
    ? trace === "supply"
      ? ("lv" as const)
      : ("ra" as const)
    : undefined;
}

// Past the pelvic junction the link ends at representative muscle.
// A gastrocnemius sinus drains toward the popliteal vein. The two named
// tibial veins have an exchange sample instead of that particular sinus.
export function legSample(trace: LegTrace | undefined, site: string, walking: boolean) {
  const selected = legWall(trace, site);
  if (selected?.pelvis) {
    const side = selected.side || "left",
      vein = trace === "return";
    const view = iliacAddress("leg", { side, vein });
    const study = iliacStudy("leg", "", (vein ? "from-" : "to-") + side);
    // Anchor the glass to the selected branch a few mm beyond the junction.
    const point = !selected.side
      ? vein
        ? [-10, 1038, 17]
        : [5, 1037, 23]
      : vein
        ? side === "left"
          ? [-3, 1020.5, 9.5]
          : [-14.8, 1020.5, 12.3]
        : side === "left"
          ? [13.8, 1019, 16.2]
          : [-7, 1019, 22.2];
    return { left: side === "left", kind: "iliac" as const, point, view, study, vein };
  }
  if (!selected?.side) return;
  const left = selected.side === "left",
    sign = left ? 1 : -1;
  const tibial = shin.has(site);
  const lower = tibial || site === "FJ2086" || site === "FJ2170";
  const anterior = site === "FJ2193" || site === "FJ2183" || site === "FJ2065" || site === "FJ2130";
  const pump = walking && trace === "return" && !tibial;
  return {
    left,
    kind: pump ? ("calf-section" as const) : ("fibres" as const),
    point:
      pump || (lower && !anterior)
        ? [sign * 92, 342, -75]
        : lower
          ? [sign * 99, 292, 26]
          : [sign * 104, 681, 34],
  };
}
export function calfMoment(t: number, left: boolean) {
  // The walking example repeats the same stride half a cycle apart.
  return left ? (t + 0.5) % 1 : t;
}
