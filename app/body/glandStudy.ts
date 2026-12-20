import { pitNumber } from "./gastricPits";
import { display, type Case } from "./model";
import type { Site, Study } from "./depth";

export function glandStudy(id: Case, mixed: boolean, parent: string, target: string): Study {
  const meal = id === "meal";
  const pit = parent.startsWith("antrum~") ? pitNumber(parent.split("~")[2] ?? "") : 0;
  const sites: Site[] = [
    {
      id: "mucus",
      name: "Mucus",
      color: "#9de5cd",
      note: "Surface cells release slippery mucus. Bicarbonate held in it helps protect the cells from acid and active pepsin.",
    },
    {
      id: "pit",
      name: "Pit",
      note: "This opening leads down to several glands in the stomach body. Gastric juice travels up to the food. The outlet of the stomach is farther away.",
    },
    {
      id: "parietal",
      trace: "activePepsin",
      name: "Parietal",
      color: "#ff9b74",
      note: "Parietal cells release hydrogen ions into the gland. Together with chloride they acidify its contents. Amber highlights show the route. Acid itself is clear.",
    },
    {
      id: "chief",
      trace: mixed ? "stomachPeptides" : "pepsin",
      name: "Chief",
      color: "#b7a5fa",
      note: "Chief cells near the base release an inactive enzyme precursor, pepsinogen. It travels up the gland. Acid helps convert it to pepsin.",
    },
    {
      id: "enzyme",
      trace: "activePepsin",
      name: "Pepsin",
      color: "#fcd978",
      note: "Active pepsin cuts proteins into shorter chains. At the higher of these two pH settings it works more slowly. The intestinal enzymes can continue digesting protein.",
    },
  ];
  if (mixed)
    sites.push({
      id: "protein",
      trace: "intactProtein",
      name: "Protein",
      color: "#f8b6ac",
      note: "The pink strand opens up. Pepsin cuts it into shorter gold chains. Only the intestinal step puts amino acids into the blood. The strand is enlarged.",
    });
  const choice = sites.find((s) => s.id === target);
  return {
    kind: "gland",
    opening: "Open gastric gland",
    gastricPit: pit || undefined,
    parent: parent || "cutaway",
    back: parent.startsWith("antrum") ? "Back inside" : "Back to cutaway",
    target: choice?.id ?? "",
    sites,
    title: choice?.name ?? (pit ? "Gastric gland · Pit " + pit : "Gastric gland"),
    note:
      choice?.note ??
      (pit
        ? "Watch juice rise through the opening. The round view shows Pit " +
          pit +
          " from inside the stomach at the same instant. Tap it to return to the fold. The cells below are an enlarged example."
        : mixed
          ? "Compare two fixed pH settings. Follow the pink strand above the lining. Gold marks shorter chains after pepsin cuts the protein."
          : meal
            ? "The glands are working, but the meal contains no protein. Add protein and fat to see what pepsin acts on."
            : "This is a gland in the stomach body. Choose Meal and add protein to watch it break down."),
    scope: "Model · stomach and intestine",
    metrics: mixed
      ? ["activePepsin", "intactProtein", "stomachPeptides", "proteinUptake"]
      : ["pepsin", "activePepsin", "stomachProtein"],
    reading: (f) =>
      !mixed
        ? "No protein in this experiment. The glands can still secrete."
        : f.time === 0
          ? "The protein just arrived. Move the clock forward to see shorter chains accumulate."
          : display(f, "cutProtein") +
            " g of the original " +
            f.proteinIn +
            " g has been partly split so far. " +
            display(f, "stomachPeptides") +
            " g of that is still here.",
  };
}
