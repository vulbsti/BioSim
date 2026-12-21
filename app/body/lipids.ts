import { dropletId } from "./adipocytes";
import type { Site, Study } from "./depth";
import { display, type Frame } from "./model";

// Scaled for visual contrast. These are never amounts assigned to one vessel
// or to a single cell. Each view reads the same whole-body meal tracer.
export function fatState(f: Frame) {
  const mark = (x: number, scale: number) => 1 - Math.exp(-Math.max(0, x) / scale);
  return {
    intoLymph: mark(f.fatUptake, 0.1),
    chyle: mark(f.lymphFat, 2.5),
    intoBlood: mark(f.lymphOutflow, 0.085),
    delivered: mark(f.fatBlood, 27),
    pericellular: mark(f.fatTissue, 230),
    storing: mark(f.fatChange, 0.7),
    deposit: mark(f.fatReserve, 38),
  };
}
const lymph: Site[] = [
  {
    id: "intestinal",
    trace: "fatUptake",
    name: "Collectors",
    color: "#a4e4b6",
    note: "Fat leaves intestinal villi in tiny packages called chylomicrons. Small lymph vessels join to collect the milky fluid, called chyle.",
  },
  {
    id: "sac",
    trace: "lymphFat",
    name: "Sac",
    note: "Here the intestinal and lumbar trunks meet in a reservoir called the cisterna chyli. Its shape and even its presence vary.",
  },
  {
    id: "duct",
    trace: "lymphFat",
    name: "Thoracic duct",
    color: "#c1ffc7",
    note: "This duct carries lymph up through the chest. The green vessel is a widened illustration. Cream streams show the fat from this meal.",
  },
  {
    id: "angle",
    trace: "lymphOutflow",
    name: "Junction",
    note: "Near the left collarbone the duct empties into a vein. The flow into blood can continue after fat uptake in the gut slows.",
  },
  {
    id: "vein",
    trace: "fatReturn",
    name: "Veins",
    color: "#82caff",
    note: "Blood from this junction returns to the right heart. After it passes the lungs and left heart, it can carry fat to muscles and fat cells.",
  },
];
const storage: Site[] = [
  {
    id: "blood",
    trace: "fatBlood",
    name: "Capillary",
    note: "Blood brings fat packages to a web of fine vessels around fat cells. Red cells passing alongside carry oxygen.",
  },
  {
    id: "cargo",
    trace: "fatBlood",
    name: "Packages",
    color: "#fff0ba",
    note: "Lining cells in the intestine packed fat into chylomicrons. The packages reach this capillary via lymph and blood. They are enlarged here.",
  },
  {
    id: "lipase",
    trace: "fatTissue",
    name: "Lipase",
    color: "#8bead6",
    note: "The enzyme lipoprotein lipase sits at the blood-facing surface. It releases fatty acids from the fat carried in passing packages.",
  },
  {
    id: "uptake",
    trace: "fatTissue",
    name: "Fatty acids",
    color: "#ffc669",
    note: "Fatty acids can pass into fat cells. Some become part of stored fat. Other tissues can use fatty acids for energy.",
  },
  {
    id: "cell",
    trace: "fatChange",
    name: "Fat cell",
    note: "A white fat cell stores energy in one large droplet. Its nucleus lies near the edge. Tap the droplet to see the contribution from this meal.",
  },
  {
    id: "reserve",
    trace: "fatReserve",
    name: "Droplet",
    color: "#ffd282",
    note: "The amber layer marks stored fat from this meal, enlarged so it can be seen against a much larger existing reserve. Cell size stays illustrative.",
  },
];
export function fatStudy(
  kind: "lymph" | "adipose",
  gut: boolean,
  mixed: boolean,
  parent: string,
  target: string,
): Study {
  const droplet = kind === "adipose" && dropletId(target);
  const route = kind === "lymph",
    sites = route ? lymph : storage,
    site = sites.find((s) => s.id === (droplet ? "reserve" : target));
  const upstream = gut ? "villus~passage~lymph" : "";
  return {
    kind,
    sites,
    parent: parent || (route ? upstream : "lymph"),
    target: droplet ? target : (site?.id ?? ""),
    targetGroup: droplet ? "reserve" : undefined,
    title: droplet ? "Droplet " + droplet : (site?.name ?? (route ? "Lymph to blood" : "Inside fat tissue")),
    back:
      !route && (parent === "storage" || parent === "transit")
        ? "Back to meal fat"
        : route && parent === "fat-body"
          ? "Back to route"
          : route
            ? gut
              ? "Back to villus"
              : "Back to vessels"
            : "Back to lymph",
    note: droplet
      ? "The large pale center was here before this meal. The orange rim shows new storage across all fat cells, magnified for visibility. Try the clock at the start and at minute 90."
      : (site?.note ??
        (route
          ? "Follow the pale stream from the intestine up to the left collarbone, where fat enters the bloodstream."
          : "A passing fat package loses cargo at the capillary wall. Watch the released fatty acids cross toward a fat cell.")),
    scope: route ? "Meal fat · whole route" : "Meal fat · all fat tissue",
    metrics: route
      ? ["fatUptake", "lymphFat", "lymphOutflow", "fatReturn"]
      : ["fatBlood", "fatTissue", "fatChange", "fatReserve"],
    reading: (f) =>
      !mixed
        ? "No added fat. Select a mixed meal to make the route active."
        : !f.time
          ? "The meal is still in the stomach. Advance time to see fat arrive."
          : route
            ? display(f, "lymphOutflow") +
              " g/min entered blood. " +
              display(f, "lymphFat") +
              " g remain in intestinal lymph."
            : display(f, "fatReserve") +
              " mg from this meal are stored. The enlarged amber layer tracks that amount across all fat cells.",
  };
}
