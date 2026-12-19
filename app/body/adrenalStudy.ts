import { display, type Case } from "./model";
import type { Site, Study } from "./depth";

const sites: Site[] = [
  {
    id: "capsule",
    name: "Capsule",
    color: "#f2cc9b",
    note: "The left adrenal gland sits above the left kidney. A thin protective capsule encloses the outer cortex and the central medulla.",
  },
  {
    id: "salt",
    name: "Salt layer",
    trace: "aldoRelease",
    color: "#c58d50",
    note: "The zona glomerulosa is a thin band just inside the capsule. It releases aldosterone, which helps the kidneys hold on to sodium.",
  },
  {
    id: "cords",
    name: "Cords",
    trace: "cortisol",
    color: "#ffbf52",
    note: "Long cords of cells form the zona fasciculata. They make cortisol. Its level in the blood changes over a longer time than adrenaline.",
  },
  {
    id: "net",
    name: "Network",
    color: "#bb653b",
    note: "The zona reticularis sits between the cords and the center. Its cells form a network and make adrenal androgens. Their levels are outside this model.",
  },
  {
    id: "core",
    name: "Medulla",
    trace: "epinephrineRelease",
    color: "#f68a66",
    note: "In the center, groups of chromaffin cells respond to nerve impulses. They release adrenaline into small vessels. Watch for warm flashes when exercise starts.",
  },
  {
    id: "nerve",
    name: "Nerve",
    trace: "epinephrineRelease",
    color: "#d8adf1",
    note: "A branch of a sympathetic nerve brings the command to release. The model represents the total stimulus to the gland. This enlarged branch illustrates one route.",
  },
  {
    id: "supply",
    name: "Artery",
    color: "#f35a54",
    note: "Small arteries supply blood to the gland. Some vessels pass through the cortex and others feed the center more directly.",
  },
  {
    id: "vein",
    name: "Vein",
    trace: "adrenaline",
    color: "#ce7293",
    note: "The left adrenal vein carries hormones away toward the left renal vein. The reading is from circulating arterial blood after mixing. It can stay high after release subsides.",
  },
];
export function adrenalStudy(id: Case, parent: string, target: string): Study {
  const right = parent.split("~")[1] === "FJ3130";
  const members = right
    ? sites.map((p) =>
        p.id === "capsule"
          ? {
              ...p,
              note: "The right adrenal gland sits above the right kidney. Lift the capsule to see the cortex around the medulla.",
            }
          : p.id === "vein"
            ? {
                ...p,
                note: "The right adrenal vein empties into the inferior vena cava, which returns blood toward the heart. The chart shows circulating hormone after mixing.",
              }
            : p,
      )
    : sites;
  const site = members.find((x) => x.id === target);
  const salt = target === "salt" || (!target && (id === "heat" || id === "drink"));
  const fast = id === "run";
  return {
    kind: "adrenal",
    sites: members,
    glandSide: right ? "right" : "left",
    target: site?.id ?? "",
    parent,
    title: site?.name ?? (salt ? "Conserving salt" : "Above the kidney"),
    note:
      site?.note ??
      (salt
        ? "Find the narrow outer band under the capsule. Compare the drive to release aldosterone with the slower change in blood."
        : fast
          ? "The purple branch stimulates cells in the center. Compare adrenaline release with its level in blood. Watch both when exercise stops at 20 minutes."
          : "Inspect the center for adrenaline or the outer layers for salt and cortisol. Try Exercise for a rapid change."),
    metrics: salt
      ? ["aldoRelease", "aldo", "saltResponse", "kidneySodium"]
      : target === "cords"
        ? ["cortisol", "adrenaline", "heartRate"]
        : ["epinephrineRelease", "adrenaline", "heartRate"],
    back: parent.startsWith("sweat") ? "Back to sweat" : "Back to adrenals",
    scope: salt ? "Both glands and kidneys" : "Both glands and circulation",
    opening: "Open the adrenal gland",
    reading: (f) =>
      salt
        ? "Aldosterone release is " +
          display(f, "aldoRelease") +
          " times baseline. The hormone travels in blood. The kidneys adjust more slowly. Watch the response catch up over time."
        : "Adrenaline can speed the heart. Exercise and nerves also act directly in this model. " +
          (fast
            ? f.time > 1200
              ? "Compare release now with the level still circulating."
              : "Check again at 20:30, just after stopping."
            : "Choose Exercise to see a large change."),
  };
}
