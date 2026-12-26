import { display, type Case, type Metric } from "./model";
import type { Site, Study } from "./depth";

export function lobularStudy(parent: string, target: string, id: Case): Study {
  const meal = id === "meal";
  const signal = parent === "body" && meal;
  const amino = parent === "portal-amino";
  const inlet = meal && (amino || parent === "portal-glucose");
  const solute = amino ? "amino acids" : "glucose";
  const incoming = amino ? "proteinPortal" : "taggedPortal";
  const outgoing = amino ? "proteinHepatic" : "liverTracer";
  const artery = amino ? "proteinArterial" : "taggedArterial";
  const tissue = amino ? "proteinLiver" : "mealLiver";
  const sites: Site[] = [
    {
      id: "portal",
      name: "Portal vein",
      color: "#b57f91",
      trace: "portal",
      note: "Look for the largest opening in each group at the edge. It brings blood from the gut. Follow the red cells into the channels between liver cells.",
    },
    {
      id: "artery",
      name: "Artery",
      color: "#fa6c56",
      note: "A smaller vessel with a muscular wall brings oxygenated blood. It joins the blood from the portal vein in the channels beside liver cells.",
    },
    {
      id: "blood",
      name: "Sinusoids",
      color: "#df394b",
      trace: "portal",
      note: "These tiny channels carry mixed blood inwards. Follow a red cell toward the middle. The cells at the sides can take up sugar from the blood.",
    },
    {
      id: "central",
      name: "Central vein",
      color: "#bd99d4",
      note: "Blood converges here. These outlets connect to larger veins that take blood out of the liver and back toward the heart.",
    },
    {
      id: "tissue",
      name: "Liver cells",
      color: "#f2a96c",
      trace: meal ? "mealLiver" : "stored",
      note: "These cells face blood on one surface. Between adjacent cells a fine groove collects bile. Choose Storage to see how sugar leaves blood and builds a reserve.",
    },
    {
      id: "bile",
      name: "Bile",
      color: "#b5df5f",
      note: "Green light follows bile outwards. Fine grooves between cells called canaliculi feed small ductules and then a ring of cells around a bile duct at the edge. Follow Secretions to see where it goes.",
    },
  ];
  if (signal) {
    const notes: Record<string, [Metric, string]> = {
      portal: [
        "portalInsulin",
        "Insulin from the pancreas enters with blood from the gut. Compare the portal reading with the lower level once arterial blood joins it.",
      ],
      artery: [
        "liverIn",
        "The smaller red opening brings arterial blood. Both the flow and the insulin level in each inlet determine the concentration after mixing.",
      ],
      blood: [
        "liverIn",
        "These fine blood channels run between liver cells. Follow the teal signal from the two inlets toward the central vein. Some insulin leaves the blood along the way.",
      ],
      central: [
        "liverInsulin",
        "This vein collects blood after it has passed between the liver cells. Blood leaving the liver mixes with blood from other organs on the way back to the heart.",
      ],
      tissue: [
        "removedInsulin",
        "Liver cells take up insulin through receptors and can break it down. Watch teal appear at the cell edges facing blood. The reading covers the whole liver.",
      ],
      bile: [
        "liverInsulin",
        "Green marks bile flowing out toward ducts. It travels separately from the blood that carries insulin toward the central vein.",
      ],
    };
    for (const s of sites) [s.trace, s.note] = notes[s.id];
  }
  if (inlet) {
    const notes: Record<string, [Metric, string]> = {
      portal: [
        incoming,
        "The large opening at each corner brings " +
          solute +
          " from the intestine in portal blood. Look for the smaller arterial opening beside it.",
      ],
      artery: [
        artery,
        "Arterial blood brings oxygen. It can also bring back " +
          solute +
          " from the meal after a trip around the body.",
      ],
      blood: [
        outgoing,
        "The two supplies mix in these narrow channels. Follow the blood between rows of liver cells toward the centre.",
      ],
      central: [outgoing, "The central vein collects the mixture. Larger veins carry it toward the heart."],
      tissue: [
        tissue,
        amino
          ? "Amino acids can leave the small channels and enter the fluid around liver cells. The amount in that fluid covers the whole liver."
          : "Liver cells can store some of the incoming glucose as glycogen. Open storage to see the branching reserve.",
      ],
      bile: [
        outgoing,
        "Green marks bile moving in the opposite direction. It drains to ducts near the corners.",
      ],
    };
    for (const s of sites) [s.trace, s.note] = notes[s.id];
  }
  const site = sites.find((s) => s.id === target);
  return {
    kind: "sinusoids",
    parent,
    back: inlet
      ? "Back to absorption"
      : signal
        ? "Back to insulin"
        : parent.startsWith("liver-cut")
          ? "Back to section"
          : "Back to liver",
    sites,
    target: site?.id ?? "",
    title:
      site?.name ??
      (inlet ? "From gut to liver" : signal ? "Where does insulin go?" : "Two directions in one lobule"),
    note:
      site?.note ??
      (inlet
        ? "Follow " +
          (amino ? "coral" : "gold") +
          " from the edges into the liver. This marks " +
          solute +
          " from the meal. Green bile travels out toward the edges."
        : signal
          ? "Follow the teal signal inward. It fades as liver cells take up insulin. Select a blood channel, a cell or the central vein to inspect that step."
          : "Red blood cells travel toward the central vein. Green bile travels the other way. Zoom to the edge to see two blood vessels beside a bile duct."),
    scope: inlet ? "From this meal · whole liver" : signal ? "Whole liver · insulin" : "Whole liver",
    metrics: inlet
      ? [incoming, artery, outgoing, tissue]
      : signal
        ? ["portalInsulin", "liverIn", "liverInsulin", "removedInsulin"]
        : meal
          ? ["portal", "mealLiver", "stored"]
          : ["portal", "glucose", "stored"],
    reading: (f, m) =>
      inlet
        ? "Portal blood brings " +
          display(f, incoming) +
          " mg/dL of " +
          solute +
          " from this meal. Arterial blood adds a second supply at " +
          display(f, artery) +
          " mg/dL. The mixture leaving the liver carries " +
          display(f, outgoing) +
          " mg/dL."
        : signal
          ? insulinReading(f, m)
          : (meal
              ? display(f, "mealLiver") +
                " g from this meal is stored across the liver. Gold in the blood marks incoming sugar. "
              : "No meal is arriving. ") +
            "Sizes, colours and speeds are exaggerated. Bile here is made by the liver. Its flow is separate from gallbladder emptying.",
  };
}
function insulinReading(f: import("./model").Frame, m?: Metric) {
  if (m === "liverIn" || m === "portalInsulin")
    return (
      "The portal vein brings " +
      display(f, "gutFlow") +
      " L/min at " +
      display(f, "portalInsulin") +
      "×. The artery adds " +
      display(f, "hepaticArtery") +
      " L/min at " +
      display(f, "insulin") +
      "×. The mixture enters at " +
      display(f, "liverIn") +
      "×."
    );
  const b = f.insulinBalance;
  if (!b)
    return "Move forward to measure insulin removal over the preceding interval. All concentrations use resting arterial insulin as 1×.";
  if (m === "removedInsulin") {
    const change = (100 * b.change) / b.entering;
    const held =
      Math.abs(change) < 0.05
        ? "The amount held hardly changed."
        : (change > 0 ? "The blood here gained another " : "Blood here released an extra ") +
          Math.abs(change).toFixed(1) +
          "%.";
    return (
      "Over " +
      Math.round(b.seconds) +
      " seconds, the liver cleared " +
      display(f, "removedInsulin") +
      "% of inflow. The veins carried out " +
      ((100 * b.out) / b.entering).toFixed(1) +
      "%. " +
      held
    );
  }
  return (
    "Mixed blood enters at " +
    display(f, "liverIn") +
    "× and leaves at " +
    display(f, "liverInsulin") +
    "×. Over " +
    Math.round(b.seconds) +
    " seconds, the liver removed " +
    display(f, "removedInsulin") +
    "% of incoming insulin."
  );
}
