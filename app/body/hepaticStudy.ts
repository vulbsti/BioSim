import { branchContext } from "./liverConnections";
import { regionalName } from "./liverSurface";
import { namedBranch } from "./hepaticBranches";
import type { Study, Site } from "./depth";
import { display, mealStoreLabel, type Case } from "./model";
export function hepaticStudy(parent: string, target: string, id: Case): Study {
  const meal = id === "meal";
  const protein = meal && parent === "protein-body",
    fromBody = protein || parent === "sugar-body";
  const sites: Site[] = [
    {
      id: "capsule",
      name: "Surface",
      color: "#e1967d",
      note: "The thin capsule encloses the liver. Slide through the front to expose vessels and ducts. A translucent layer keeps the far side visible where the tissue is thin.",
    },
    {
      id: "tissue",
      name: "Tissue",
      color: "#e47961",
      trace: protein ? "proteinLiver" : meal ? "mealLiver" : "stored",
      note: protein
        ? "The liver receives amino acids from the intestine. A peach flush near small portal branches illustrates delivery. Choose One lobule to inspect exchange."
        : "Cells beside small blood channels receive nutrients and make bile. A local flush suggests delivery from portal branches. The slower change in warmth reflects stored sugar from this meal.",
    },
    {
      id: "portal",
      name: "Portal vein",
      color: "#59d8ce",
      trace: protein ? "proteinPortal" : fromBody ? "taggedPortal" : "portal",
      note: protein
        ? "Peach follows amino acids from this meal. The finest branches illustrate how blood spreads into tissue. The reading covers the portal vein before it divides."
        : "Gold tracks sugar arriving from the gut after a meal. The finest branches illustrate how blood spreads toward liver cells.",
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
      note: "Liver cells secrete bile into very fine passages. Follow the green ducts toward the bowel. The release reading covers bile from the gallbladder. We do not measure flow through this branch.",
    },
  ];
  const part = namedBranch(target),
    area = regionalName(target);
  const site = sites.find((s) => s.id === (part?.[1] ?? target));
  const context = meal && !fromBody ? branchContext(site?.id) : undefined;
  return {
    kind: "liver-cut",
    portalCargo: meal && fromBody ? (protein ? "amino" : "glucose") : undefined,
    parent,
    back: fromBody ? "Back to route" : parent === "inside" ? "Back to connections" : "Back to liver",
    sites,
    target: site ? target : "",
    targetGroup: part?.[1],
    title: site?.name ?? (meal ? "Where does the meal go?" : "Inside the liver"),
    note:
      area && part
        ? part[2] +
          ". Amber marks the " +
          area.toLowerCase() +
          (area === "Caudate lobe" ? "" : " region") +
          ". " +
          (part[1] === "ducts"
            ? "Bile leaves the tissue here, opposite the blood supply."
            : part[1] === "supply"
              ? "This artery brings oxygenated blood."
              : "Blood arrives from the gut. The finest branches are illustrative.") +
          " Use Same area in the branch list to compare."
        : part
          ? part[2] + ". " + site!.note
          : (site?.note ??
            "Slide the cut through the liver. Blood arrives through two branching trees. It leaves through blue veins. Green ducts carry bile separately. Tap an individual branch to trace it."),
    scope: context?.scope ?? "Whole liver and portal blood",
    opening: "Dissect the liver",
    metrics:
      context?.metrics ??
      (protein
        ? ["proteinPortal", "proteinUptake", "proteinLiver", "proteinCirculating"]
        : fromBody
          ? ["taggedPortal", "mealLiver", "portal"]
          : meal
            ? ["portal", "mealLiver", "stored"]
            : ["portal", "glucose", "stored"]),
    reading: (f) =>
      context?.note
        ? context.note
        : protein
          ? display(f, "proteinLiver") +
            " mg of amino acids from this meal are in the fluid between liver cells. The model has no branch-specific concentrations."
          : meal
            ? mealStoreLabel(f.mealLiver) +
              " of sugar from this meal is stored across the liver. The colors show routes. We do not estimate the flow in an individual branch."
            : "No meal is entering. Stored fuel is available across the liver. Choose a meal to follow tagged sugar.",
  };
}
