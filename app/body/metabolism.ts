import { liverCellNumber, storedCell } from "./liverSites";
import { mg } from "./hepaticFuel";
import { sampleAtSite, fibreOutcome } from "./recruitment";
import { betaNumber } from "./isletSites";
import { stripeAt } from "./striatedSample";
import { powerSite } from "./muscleNetwork";
import type { Study, Site } from "./depth";
import { type Case, display, mealStoreLabel } from "./model";
export function metabolicStudy(
  kind: "islet" | "lobule" | "reserve",
  id: Case,
  parent: string,
  target: string,
  network = false,
): Study {
  const muscle = kind === "reserve",
    islet = kind === "islet",
    meal = id === "meal";
  const organ = muscle ? "Muscles" : islet ? "Pancreas" : "Liver";
  const stored = muscle ? "mealMuscle" : "mealLiver";
  const sites: Site[] = islet
    ? [
        {
          id: "beta",
          trace: "release",
          name: "Beta cells",
          note: "These cells sense glucose. They respond by releasing insulin into nearby blood vessels.",
        },
        {
          id: "granules",
          trace: "release",
          name: "Granules",
          color: "#82bcac",
          note: "A beta cell packs insulin into tiny sacs. Watch them move to the cell edge, fuse with it and release their contents.",
        },
        {
          id: "insulin",
          trace: "insulin",
          name: "Insulin",
          color: "#5ff1d6",
          note: "Teal bursts show insulin entering blood. Secretion can slow while insulin already in the blood continues to act.",
        },
        {
          id: "glucose",
          trace: "glucose",
          name: "Glucose",
          color: "#ffd360",
          note: "Gold shows blood glucose. It stimulates beta cells. A signal from the gut also helps them respond.",
        },
        {
          id: "blood",
          trace: "insulin",
          name: "Blood",
          note: "This capillary carries insulin toward the liver. Digestive enzymes leave the pancreas along a separate duct.",
        },
        {
          id: "islet",
          name: "Islet",
          note: "An islet is a cluster of hormone-producing cells in the pancreas. This enlarged section focuses on its beta cells.",
        },
      ]
    : [
        {
          id: "blood",
          trace: muscle ? "glucose" : "portal",
          name: muscle ? "Blood" : "Sinusoid",
          note: muscle
            ? "Blood reaches the surface of a muscle fibre. The gold sugar in the blood comes from the meal."
            : "A sinusoid is a small channel between liver cells. Here blood arriving from the gut mixes with blood from the hepatic artery.",
        },
        {
          id: "tissue",
          trace: meal ? stored : muscle ? "muscleStore" : "stored",
          name: muscle ? "Fibre" : "Liver cells",
          note: muscle
            ? "Each long thread is a myofibril. Tap a stripe for one contraction or an orange structure for the machinery that supplies ATP."
            : "These liver cells can store glucose as glycogen and release sugar when needed. The dark rounded structures are nuclei.",
        },
        {
          id: "action",
          trace: "action",
          name: muscle ? "Transport" : "Action",
          color: muscle ? "#c8a1ff" : "#6ee2ce",
          note: muscle
            ? "Insulin brings more GLUT4 transporters to the surface. Purple marks the extra carriers in this example. Exercise can also help sugar enter."
            : "Insulin favours storage. Teal ripples show the response inside the cell. Glucose can cross through GLUT2 even when the signal is weak.",
        },
        {
          id: "glucose",
          trace: muscle ? "glucose" : "portal",
          name: "Sugar",
          color: "#ffd66b",
          note: muscle
            ? "Gold rings trace meal sugar. Watch them cross at purple carriers on the fibre. Several chemical steps between entry and storage are condensed here."
            : "Gold flecks in blood trace the meal. Rings crossing the lining show net sugar movement. A cell can take in glucose while its glycogen falls.",
        },
        {
          id: "glycogen",
          trace: meal ? stored : muscle ? "muscleStore" : "stored",
          name: "New stores",
          color: "#f6aa3d",
          note: muscle
            ? "The fibre links glucose into branches of glycogen. Gold shows fuel retained from this meal. Move the timeline to see how much has accumulated."
            : "Gold marks sugar from this meal stored as glycogen. Move the clock to watch the clusters grow. Each cluster contains many branched chains. The amounts cover the whole liver.",
        },
        {
          id: "reserve",
          trace: meal ? (muscle ? stored : "otherLiver") : muscle ? "muscleStore" : "stored",
          name: muscle ? "Other" : "Other stores",
          color: "#ae8eae",
          note: muscle
            ? "Muted clusters show the remaining glycogen from other sources. The gold and muted clusters have different magnifications. Compare the amounts in grams."
            : "Violet marks glycogen from other sources. Gold marks this meal. The two colours use different magnifications. Use the grams to compare amounts across the whole liver.",
        },
      ];
  const inside = kind === "lobule" ? storedCell(parent) : undefined;
  const fromSection = !!inside && parent.startsWith("sinusoids~");
  if (inside) {
    const body = sites.find((s) => s.id === "tissue")!;
    body.name = "Cell body";
    body.note =
      "The cut surface shows the inside of one hepatocyte. Dark nuclei and folded membranes share the space with clusters of stored fuel. The blood channel runs along its edge.";
    sites.splice(
      2,
      0,
      {
        id: "nucleus",
        name: "Nucleus",
        color: "#c681b1",
        note: "The nucleus holds DNA. Some liver cells have two nuclei. Look for the denser bodies inside each one, where parts of ribosomes are made.",
      },
      {
        id: "mitochondria",
        name: "Mitochondria",
        color: "#f08f60",
        note: "These small bodies release energy from fuel. Folds of the inner membrane provide room for the machinery that makes ATP.",
      },
      {
        id: "reticulum",
        name: "Rough ER",
        color: "#dd91ab",
        note: "The layered membranes near the nucleus carry ribosomes. These make proteins, including proteins the liver releases into blood.",
      },
      {
        id: "brush",
        name: "Microvilli",
        color: "#efb183",
        note: "Short projections reach into fluid beside the blood channel. They increase the surface available for exchange.",
      },
    );
  }
  if (islet && network) {
    sites.push({
      id: "pericytes",
      name: "Pericytes",
      color: "#da95be",
      note: "These cells rest against the outside of capillaries. Their long arms wrap the vessel wall. Some can help adjust its width. The branches here illustrate one possible layout.",
    });
    const blood = sites.find((s) => s.id === "blood")!;
    blood.note =
      "The opened capillaries carry red cells between clusters of cells. Follow insulin into blood in the middle channel. The illustrated branches show possible connections, with one example of flow at each fork.";
    const other = sites.find((s) => s.id === "islet")!;
    other.name = "Neighbors";
    other.note =
      "An islet includes several kinds of hormone-producing cells. This section identifies the beta cells along one channel. The surrounding profiles show the rest of the cluster without assigning a hormone to each cell.";
  }
  const cell = islet ? betaNumber(target) : 0;
  const hepatocyte = kind === "lobule" && !inside ? liverCellNumber(target) : 0;
  const turnover = kind === "lobule" && (target === "making" || target === "breaking");
  const ring = muscle && meal ? sampleAtSite(target) : undefined;
  const stripe = muscle ? stripeAt(target) : undefined;
  const power = muscle ? powerSite(target) : 0;
  const site = sites.find(
    (s) => s.id === (ring ? "action" : cell ? "beta" : hepatocyte || stripe || power ? "tissue" : target),
  );
  return {
    kind,
    parent,
    sites,
    hepatocyte: inside,
    isletNetwork: (islet && network) || undefined,
    target: ring || cell || hepatocyte || turnover || stripe || power ? target : (site?.id ?? ""),
    targetGroup: ring ? "action" : cell ? "beta" : hepatocyte || stripe || power ? "tissue" : undefined,
    title: power
      ? "Mitochondrion " + power
      : stripe
        ? "Sarcomere " + (stripe.column + 1)
        : ring
          ? ring.name
          : fromSection
            ? (site?.name ??
              (turnover
                ? target === "making"
                  ? "Building glycogen"
                  : "Using glycogen"
                : "Inside a liver cell"))
            : inside
              ? site || turnover
                ? "Cell " +
                  liverCellNumber(inside) +
                  " · " +
                  (site?.name ?? (target === "making" ? "Building glycogen" : "Using glycogen"))
                : "Inside cell " + liverCellNumber(inside)
              : hepatocyte
                ? "Liver cell " + hepatocyte
                : turnover
                  ? target === "making"
                    ? "Building glycogen"
                    : "Using glycogen"
                  : cell
                    ? "Beta cell " + cell
                    : (site?.name ?? (islet ? "Pancreatic islet" : organ)),
    back: fromSection
      ? "Back to lobule"
      : inside
        ? "Back to storage"
        : parent === "blood-trip"
          ? "Back to blood map"
          : parent === "body" && !islet && meal
            ? "Back to stores"
            : parent.startsWith("store-glucose~")
              ? "Back to sugar"
              : parent.startsWith("sinusoid-wall")
                ? "Back to channel"
                : parent.startsWith("sinusoids")
                  ? "Back to lobule"
                  : parent.startsWith("liver-cut") || parent.startsWith("pancreas-cut")
                    ? "Back to section"
                    : "Back to " + organ.toLowerCase(),
    note: power
      ? "Look for the folds inside this orange structure. Their membranes carry tiny motors that make ATP, which muscle can use to pull. Open it and follow one fold to a motor."
      : stripe
        ? "This is one of the short units that pull a muscle fibre. Find its two dark end lines on thread " +
          (stripe.row + 1) +
          ". Open the example to see filaments slide past one another and draw the ends together."
        : ring
          ? "This sample lines up with a single site on the muscle surface. Switch sensitivity while keeping the same site in view."
          : inside && !target
            ? fromSection
              ? "This enlarged example shows how a liver cell handles fuel. Select its nucleus or the clusters of stored sugar. The amounts describe the whole liver."
              : "Select a structure in this liver cell. Follow sugar from the blood channel, or compare gold glycogen from the meal with violet stores from other sources. Amounts are for the whole liver."
            : hepatocyte
              ? "This hepatocyte sits between two blood channels. Gold marks stores from the meal. Violet marks other stores. The readings cover the whole liver."
              : turnover
                ? target === "making"
                  ? "Pale gold trails run into the granules as cells link sugar into glycogen. The amount stored includes sugar from all sources."
                  : "Violet trails leave the granules as cells break down glycogen. Some sugar can stay in the cell. Some can return to blood."
                : cell
                  ? "Watch the edge next to the vessel. Teal storage sacs release insulin here. The reading covers the whole pancreas. These cell numbers identify the illustrated sample."
                  : (site?.note ??
                    (islet
                      ? network
                        ? "Follow red cells through branches between hormone-producing cells. The teal bursts show where beta cells release insulin. Select a cell by the central channel, then open that channel. The layout and direction of flow are illustrative."
                        : "Tap a cell beside the vessel. When blood sugar rises, more teal packets of insulin leave the cells and enter the blood."
                      : meal
                        ? muscle
                          ? "Follow sugar through the purple carriers. Tap an orange fold for energy or a stripe to see how the fibre shortens."
                          : "Tap a liver cell by the blood channel. Gold stores grow with this meal. Can the liver still lose stored fuel?"
                        : muscle
                          ? "The muted clusters are stored fuel. Choose Meal to follow newly absorbed sugar into these cells."
                          : "Watch liver cells draw down their violet stores. Follow sugar back toward the blood channel. Choose Meal to see both directions.")),
    scope: muscle ? "All skeletal muscles" : islet ? "Pancreas and blood" : "Whole liver",
    metrics: islet
      ? ["glucose", "release", "insulin"]
      : meal
        ? !muscle && target === "reserve"
          ? ["otherLiver", "mealLiver", "stored"]
          : [stored, muscle ? "glucose" : "portal", "action"]
        : muscle
          ? ["muscleStore", "glucose", "action"]
          : ["stored", "portal", "action"],
    reading: (f) => {
      if (power)
        return "One illustrated section of the network. The model estimates oxygen use across all skeletal muscles. The activity of an individual fold is illustrative.";
      if (stripe)
        return "One illustrated contraction. The meal model tracks sugar stored across all muscles. It cannot tell which of these units is active.";
      if (ring) return fibreOutcome(f, ring).note;
      if (islet)
        return (
          "Release is " +
          display(f, "release") +
          "× baseline. After transport and clearance the blood level is " +
          display(f, "insulin") +
          "× baseline."
        );
      if (kind === "lobule") {
        const fuel = f.liverFuel;
        if (target === "reserve" && meal)
          return (
            display(f, "otherLiver") +
            " g from other sources, plus " +
            mealStoreLabel(f.mealLiver) +
            " from this meal."
          );
        if (!fuel) return "Move time forward to compare storage with breakdown.";
        if (target === "breaking" && !fuel.split)
          return "This interval has no breakdown. Violet clusters still show glycogen from other sources.";
        if (target === "making" && !fuel.made)
          return "No glycogen is being built in this interval. The total can fall as cells draw down existing reserves.";
        if (target === "glucose" || target === "blood")
          return (
            mg(Math.abs(fuel.exchange)) +
            (fuel.exchange >= 0 ? " net from blood into liver cells." : " net from liver cells to blood.") +
            " Exchange and storage are separate steps."
          );
        if (fuel.made > 0 && fuel.net < 0)
          return (
            (f.liverChange > 0
              ? "Sugar from this meal is entering storage. "
              : "The liver is adding some sugar. ") +
            "It is breaking down glycogen faster, so total stores fall."
          );
        return (
          (meal ? mealStoreLabel(f.mealLiver) + " from this meal. " : "") +
          display(f, "stored") +
          " g stored in total. " +
          (fuel.net > 0
            ? "The liver stores more than it breaks down."
            : fuel.net < 0
              ? "Cells draw on glycogen for sugar."
              : "Glycogen is steady.")
        );
      }
      const total = muscle ? f.muscleStore : f.stored;
      if (!meal) return total.toFixed(1) + " g of glycogen is stored here. This run adds no carbohydrate.";
      return (
        mealStoreLabel(f[stored]) +
        " from the meal and " +
        (total - f[stored]).toFixed(1) +
        " g from other sources. Blood insulin is " +
        display(f, "insulin") +
        "× baseline."
      );
    },
  };
}
