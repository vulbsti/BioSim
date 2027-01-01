import { biteId } from "./receiving";
import { bendIndex, villusPart, describeVillus } from "./villusSite";
import type { Site, Study } from "./depth";
import { display, rateLabel, type Case } from "./model";

export function bendStudy(id: Case, mixed: boolean, parent: string, target: string, open = false): Study {
  const water = id === "drink",
    meal = id === "meal";
  const [from, , held] = parent.split("~");
  const fromPiece = meal && from === "gastric-fluid" && (held === "crumb" || held === "flake");
  const bite = meal && from === "cutaway" ? biteId(held ?? "") : 0;
  const followed = meal && from === "antrum" && biteId(held ?? "");
  const rate = water ? "drinkOutflow" : "emptying";
  const sites: Site[] = [
    {
      id: "gate",
      name: "Pylorus",
      color: "#ffbe94",
      trace: rate,
      note: "The muscular ring at the end of the stomach opens briefly. Look for a pulse of material slipping through, then the ring closing again.",
    },
    {
      id: "bowel",
      name: "Wall",
      color: "#d87464",
      note: "The first part of the small intestine curves around the head of the pancreas. Follow the bend down, across and back up toward the jejunum.",
    },
    {
      id: "folds",
      name: "Folds",
      color: "#ffad89",
      note: "Beyond the smoother first stretch, folds in the lining add surface for digestion and absorption. Each fold carries much smaller villi.",
    },
    {
      id: "villi",
      name: "Villi",
      trace: water ? "waterUptake" : "absorption",
      color: "#ffc087",
      note: "Choose Folds on the replay to reach the lining. Tap a projection and choose Stay at wall to see its vessels.",
    },
    {
      id: "portion",
      name: water ? "Water" : "Food",
      color: water ? "#86dbfc" : "#ffc057",
      trace: rate,
      note: water
        ? "Water passes the stomach outlet in pulses. Choose Follow water to ride one pulse toward the intestinal lining."
        : "Each squeeze pushes a little of the mixture, called chyme, through the outlet. Watch the smaller fragments ride the surge. A denser group means more food is leaving per minute.",
    },
    {
      id: "papilla",
      name: "Papilla",
      color: "#ff9562",
      note: "The ducts meet inside this mound on the intestinal wall. Two colors show where the fluids came from. Choose Bile duct or Pancreas to trace one stream.",
    },
    {
      id: "bile",
      name: "Bile duct",
      color: "#d2e669",
      trace: "bileRelease",
      note: "The yellow-green stream marks bile from the liver and gallbladder. Bile helps keep fat in small droplets. Select Papilla to see where the streams meet.",
    },
    {
      id: "pancreas",
      name: "Pancreas",
      trace: mixed ? "lipaseSupply" : undefined,
      color: "#8af1d8",
      note: "The pancreatic duct brings enzymes and bicarbonate to the intestine. Mint shows their direction. Bicarbonate helps neutralize incoming acid. Here the colors are illustrative.",
    },
  ];
  if (meal)
    sites.push(
      {
        id: "sorting",
        name: "Both pieces",
        trace: rate,
        note: fromPiece
          ? "Compare two example sizes at the same meal minute. A small flake slips through the opening. The larger piece turns back. The model does not trace individual crumbs."
          : bite
            ? "The pale flake slips through the ring. The larger piece turns back as it closes. These are two examples from the meal. Choose Follow food to travel with the flake."
            : "Watch the pale flake slip through the stomach outlet. As the ring closes, the larger brown piece rolls back for more mixing. Choose Follow food to stay with the flake.",
      },
      {
        id: "coarse",
        name: "Coarse piece",
        trace: rate,
        color: "#c47546",
        note: "Watch the brown crust roll toward the ring. As the outlet narrows, the current carries this piece back for more grinding. Follow flake switches to the smaller piece.",
      },
      {
        id: "flake",
        name: "Small flake",
        trace: rate,
        color: "#ffeaad",
        note: followed
          ? "This example could come from any bite. It passes the outlet and the ducts. From inside at Folds, choose Meet the lining to see where dissolved nutrients can cross. The flake itself stays inside the gut."
          : "Watch the pale edge shed crumbs. Step inside. At Folds, choose Meet the lining or tap a villus. Dissolved nutrients can cross this surface. The flake stays in the intestine.",
      },
    );
  const single = bendIndex(target) !== undefined;
  const part = villusPart(target);
  const detail = single ? describeVillus(part, water, mixed) : undefined;
  const site = sites.find((s) => s.id === (single ? "villi" : target));
  const uptake = site?.id === "villi";
  const lacteal = single && part.flow === "lymph";
  if (lacteal && site) site.trace = "fatUptake";
  const ducts = mixed && (target === "papilla" || target === "pancreas" || target === "bile");
  return {
    kind: "bend",
    atTip: single && open,
    sites,
    parent,
    target: single ? target : (site?.id ?? ""),
    targetGroup: single ? "villi" : undefined,
    scope:
      (bite || fromPiece) && target === "sorting"
        ? "Two example pieces · whole meal rate"
        : uptake
          ? "Whole intestine"
          : mixed
            ? "Outlet and bile release"
            : "Stomach and gut",
    opening: "Open the duodenum",
    back: fromPiece
      ? held === "flake"
        ? "Back to loose edge"
        : "Back to fragment"
      : bite
        ? "Back to Bite " + bite
        : parent.startsWith("surface~pancreaticBend")
          ? "Back to pancreas"
          : from === "bile-route"
            ? "Back to bile"
            : from === "juice-path"
              ? "Back to juice"
              : from === "biliary"
                ? "Back to ducts"
                : from === "activity"
                  ? "Back to transfer"
                  : from === "antrum"
                    ? "Back inside stomach"
                    : from === "cutaway"
                      ? "Back to cutaway"
                      : from === "passage"
                        ? "Back to passage"
                        : "Back to intestine",
    tipFlow: single ? part.flow : undefined,
    tipCell: single ? part.cell : undefined,
    title:
      target === "sorting" && meal
        ? "Which piece gets through?"
        : followed && target === "flake"
          ? "Example flake"
          : (detail?.title ?? site?.name ?? "The first bend"),
    note:
      detail?.note ??
      (single && open
        ? "Tap the liquid at the edge or choose Follow uptake. Slide toward Surface to close the lining. This film illustrates how a nutrient or water can reach the cell."
        : single
          ? (water
              ? "Water can cross this lining into small blood vessels."
              : mixed
                ? "Sugar and amino acids can enter blood here. Much of the fat takes a different route through lymph."
                : "Sugar can cross this lining into small blood vessels on its way to the liver.") +
            " Watch the wave reach the villus. Uptake is for the whole intestine."
          : (site?.note ??
            (water
              ? "Water passes through the outlet in pulses. Follow one through the first bend of the intestine to the folds in its lining."
              : meal
                ? "Watch the pale flake pass through while the coarse piece rolls back. Follow the food around the bend to see where bile and pancreatic juice arrive."
                : "The duodenum is the first bend of the small intestine. Select a duct or open the wall. Try a mixed meal for the meeting of the fluids."))),
    metrics: ducts
      ? ["bileRelease", "lipaseSupply", "lipase", "fatOutflow"]
      : lacteal
        ? ["fatUptake", "lymphFat"]
        : uptake
          ? water
            ? ["waterUptake", "intestinalWater"]
            : mixed
              ? ["absorption", "proteinUptake", "fatUptake"]
              : ["absorption", "gut"]
          : water
            ? ["drinkOutflow", "water", "intestinalWater"]
            : mixed
              ? ["emptying", "proteinOutflow", "fatOutflow", "bileRelease"]
              : ["emptying", "stomach", "gut"],
    reading: (f, metric) =>
      ducts
        ? !f.time || (!f.fatOutflow && !f.gutFat)
          ? "No meal is arriving at this opening. The streams appear as food enters the intestine."
          : "Yellow-green shows release from the gallbladder. Mint tracks enzyme supply. The active share of lipase helps split fat. These readings cover the whole model."
        : lacteal
          ? !mixed
            ? "This run adds no food fat. The lymph vessel shows no incoming fat droplets."
            : rateLabel(f, "fatUptake") +
              " g/min of food fat enters lymph across the intestine. " +
              display(f, "lymphFat") +
              " g remains in lymph on the way to blood."
          : uptake
            ? (water
                ? rateLabel(f, "waterUptake") + " mL of water"
                : metric === "fatUptake"
                  ? rateLabel(f, "fatUptake") + " g of food fat"
                  : metric === "proteinUptake"
                    ? rateLabel(f, "proteinUptake") + " g of digested protein"
                    : rateLabel(f, "absorption") + " g of carbohydrate") +
              " per minute crosses the intestinal lining in this run. The simulation gives no rate for one villus."
            : !meal && !water
              ? "No added meal or drink in this experiment."
              : !f.time
                ? "No material has crossed yet. Advance time to see the first transfer."
                : (water ? display(f, rate) + " mL of water" : display(f, rate) + " g of carbohydrate") +
                  " per minute arrived from the stomach over the last interval. The local waves and fluid colors illustrate the route.",
  };
}

// The outlet belongs to more than one meal guide. Match its plot, units
// and explanation to the material being followed. Leave the readings of a
// selected gland, villus or duct local to that structure.
export function showMealProtein(d: Study) {
  if (d.target || d.submerged || d.arrival !== undefined) return;
  const gut = d.kind === "bend";
  if (!gut && d.kind !== "cutaway" && d.kind !== "antrum") return;
  d.scope = "Meal protein";
  d.metrics = gut
    ? ["gutProtein", "proteinOutflow", "gutPeptides", "proteinReady"]
    : d.kind === "cutaway"
      ? ["stomachProtein", "stomachPeptides", "intactProtein", "proteinOutflow"]
      : ["proteinOutflow", "stomachProtein", "stomachPeptides", "intactProtein"];
  d.reading = (f) => {
    if (!f.time) return "The meal starts in the stomach. Advance time to see protein pass the outlet.";
    const crossing =
      display(f, "proteinOutflow") +
      " g/min of meal protein passed through the outlet over the last interval. ";
    return (
      crossing +
      (gut
        ? display(f, "gutProtein") +
          " g remains in the small intestine. More cuts make smaller fragments available for uptake."
        : display(f, "stomachProtein") +
          " g remains in the stomach, including " +
          display(f, "stomachPeptides") +
          " g in shorter chains.")
    );
  };
}
