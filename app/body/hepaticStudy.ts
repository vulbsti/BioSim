import { regionalName } from "./liverSurface";
import { namedBranch } from "./hepaticBranches";
import type { Study, Site } from "./depth";
import { display, type Case } from "./model";
export function hepaticStudy(parent: string, target: string, id: Case): Study {
  const meal = id === "meal";
  const sites: Site[] = [
    {
      id: "capsule",
      name: "Surface",
      color: "#e1967d",
      note: "The thin capsule encloses the liver. Open the front to expose the branches inside. The large vessels and ducts remain in position as the tissue around them is cut away.",
    },
    {
      id: "tissue",
      name: "Tissue",
      color: "#e47961",
      trace: meal ? "mealLiver" : "stored",
      note: "Cells between small blood channels receive nutrients and make bile. Warm highlights suggest the liver’s growing store of sugar from this meal. Open Storage for a sample.",
    },
    {
      id: "portal",
      name: "Portal vein",
      color: "#59d8ce",
      trace: "portal",
      note: "Blood rich in nutrients arrives from the gut. A gold tint after a meal marks incoming sugar. Smaller portal branches deliver it toward the liver cells.",
    },
    {
      id: "supply",
      name: "Artery",
      color: "#f6755a",
      note: "The hepatic artery brings oxygenated blood. Its fine branches accompany the portal vein and bile ducts. Blood from the two sources mixes in small channels called sinusoids.",
    },
    {
      id: "hepatic",
      name: "Outflow",
      color: "#8dacf9",
      note: "After passing between liver cells, blood drains toward central veins. These larger hepatic veins collect it and carry it to the vena cava behind the liver.",
    },
    {
      id: "ducts",
      name: "Bile ducts",
      color: "#d4e87d",
      note: "Liver cells secrete bile into very fine passages. Green ducts collect it toward the underside of the liver. Follow Secretions to the gallbladder and intestine.",
    },
  ];
  const part = namedBranch(target),
    area = regionalName(target);
  const site = sites.find((s) => s.id === (part?.[1] ?? target));
  return {
    kind: "liver-cut",
    parent,
    back: parent === "inside" ? "Back to connections" : "Back to liver",
    sites,
    target: site ? target : "",
    title: site?.name ?? (meal ? "Where does the meal go?" : "Inside the liver"),
    note:
      area && part
        ? part[2] +
          ". The amber outline marks the " +
          area.toLowerCase() +
          (area === "Caudate lobe" ? "" : " region") +
          ". Blood from the gut travels toward this area. Choose One lobule to see where it meets liver cells."
        : part
          ? part[2] + ". " + site!.note
          : (site?.note ??
            "Slide the cut through the liver. Blood arrives through two branching trees. It leaves through blue veins. Green ducts carry bile separately. Tap an individual branch to trace it."),
    scope: "Whole liver and portal blood",
    opening: "Dissect the liver",
    metrics: meal ? ["portal", "mealLiver", "stored"] : ["portal", "glucose", "stored"],
    reading: (f) =>
      meal
        ? display(f, "mealLiver") +
          " g of sugar from this meal is stored across the liver. The colors show routes. We do not estimate the flow in an individual branch."
        : "No meal is entering. Stored fuel is available across the liver. Choose a meal to follow tagged sugar.",
  };
}
