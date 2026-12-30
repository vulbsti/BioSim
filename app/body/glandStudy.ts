import { glandCell } from "./glandCells";
import { address, unpackStudy } from "./studyAddress";
import { pitNumber, cutPit, trackedPit } from "./gastricPits";
import { display, type Case, type Frame } from "./model";
import type { Site, Study } from "./depth";

// Ten equal portions represent the share of the current stomach
// protein in each pool. The rank is illustrative and held fixed when
// changing the assumed pH. The local wave only moves these examples.
export const samples = 10;
export function portionNumber(target: string) {
  const i = Number(target.slice(5));
  return Number.isInteger(i) && i > 0 && i <= samples && target === "coil-" + i ? i : 0;
}
export function cutShare(f: Frame) {
  return f.stomachProtein > 0.025 ? Math.max(0, Math.min(1, f.stomachPeptides / f.stomachProtein)) : 0;
}
export function splitAt(share: number, portion: number) {
  return share * samples >= samples - portion + 0.5;
}

// Keep the position in the full cavity as the direct way back.
// Its lining and the straightened fold have different coordinates.
// Only explicitly linked numbered pits share their release between the two.
// Otherwise show Pit 1 as an example.
export function pitOnFold(d: Study) {
  const prev = unpackStudy(d.parent);
  return prev.name === "antrum" && pitNumber(prev.target)
    ? d.parent
    : address("antrum", prev.name === "antrum" ? prev.parent : d.parent, "pit-" + d.gastricPit);
}
export function glandStudy(id: Case, mixed: boolean, parent: string, target: string): Study {
  const meal = id === "meal";
  const from = unpackStudy(parent);
  const inCavity = from.name === "cutaway" && (from.sample === "inside" || from.sample === "pool");
  const selected =
    from.name === "antrum" ? pitNumber(from.target) : from.name === "cutaway" ? cutPit(from.target) : 0;
  const onStream = from.name === "cutaway" ? trackedPit(from.sample) : 0;
  const pit = selected || onStream || (inCavity || from.name === "antrum" ? 1 : 0);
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
      color: "#68d8d4",
      note: "Teal pepsin cuts proteins into shorter chains. At the higher of these two pH settings it works more slowly. The intestinal enzymes can continue digesting protein.",
    },
    {
      id: "juice",
      name: "Juice",
      note: "Juice flows up the pit. The pale swirls show mixing above the green mucus. The enlarged microbe is an example that travelled in with a swallow. The colours and thickness are illustrative.",
    },
  ];
  if (mixed)
    sites.push({
      id: "protein",
      trace: "intactProtein",
      name: "Protein",
      color: "#f8b6ac",
      note: "Pink coils are intact. Gold pairs are shorter chains after pepsin acts. Their share follows the protein still here. Try pH 4, then pH 2 at the same minute.",
    });
  const coil = meal && mixed ? portionNumber(target) : 0;
  const cell = glandCell(target);
  const choice = sites.find((s) => s.id === (coil ? "protein" : (cell?.kind ?? target)));
  const destination = pit ? "Pit " + pit : "the pit";
  return {
    kind: "gland",
    opening: "Open gastric gland",
    gastricPit: pit || undefined,
    parent: parent || "cutaway",
    back: onStream
      ? "Back to stream"
      : inCavity || from.name === "antrum"
        ? "Back inside"
        : "Back to cutaway",
    target: cell || coil ? target : (choice?.id ?? ""),
    targetGroup: coil ? "protein" : cell?.kind,
    sites,
    title: cell
      ? choice!.name + " cell " + cell.number
      : coil
        ? "Protein · Sample " + coil
        : (choice?.name ?? (pit ? "Gastric gland · Pit " + pit : "Gastric gland")),
    note: cell
      ? (cell.side === -1 ? "Left" : "Right") +
        " branch. " +
        (cell.kind === "chief"
          ? "This cell releases pepsinogen. The violet stream traces its route to " +
            destination +
            ". Acid helps turn the inactive precursor into pepsin, which cuts proteins."
          : "This cell pumps hydrogen ions into the gland. The amber stream traces their route to " +
            destination +
            ". Together with chloride they make the juice acidic. Acid itself is clear.")
      : coil
        ? "Ten enlarged samples illustrate the protein still here. This one is pink when joined and gold when split. Choose pH 4 to compare both settings at the same minute."
        : (choice?.note ??
          (pit
            ? (selected
                ? "Juice rises from these glands to Pit " + pit + ". The cells are enlarged. "
                : "The circle follows juice from an example pit along a fold. Tap it to inspect the opening. ") +
              (mixed
                ? "At food level, try Sample 5 at 24 min. Compare pH 2 and 4."
                : meal
                  ? "Add protein and fat to watch digestion."
                  : "The lining can still secrete without food.")
            : mixed
              ? "Choose Food level and compare two fixed pH settings. Gold marks shorter chains formed by pepsin. Tap a pink coil or a gold pair to inspect it."
              : meal
                ? "The glands are working, but the meal contains no protein. Add protein and fat to see what pepsin acts on."
                : "This is a gland in the stomach body. Choose Meal and add protein to watch it break down.")),
    scope: "Model · stomach and intestine",
    metrics: mixed
      ? ["activePepsin", "intactProtein", "stomachPeptides", "proteinUptake"]
      : ["pepsin", "activePepsin", "stomachProtein"],
    reading: (f) =>
      cell
        ? cell.kind === "parietal"
          ? "Open Acid cell to see the pumps. The selected cell stays in view as you cut."
          : mixed
            ? Math.round(100 * cutShare(f)) +
              "% of the protein still here is in shorter chains. Open Food level to see them."
            : "This sample contains no protein for pepsin to cut."
        : coil
          ? (splitAt(cutShare(f), coil) ? "Two shorter pieces. " : "Still joined. ") +
            Math.round(100 * cutShare(f)) +
            "% of the protein still here is in shorter chains."
          : !mixed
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
