import { display, type Case } from "./model";
import type { Site, Study } from "./depth";

export function lobularStudy(parent: string, target: string, id: Case): Study {
  const meal = id === "meal";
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
  const site = sites.find((s) => s.id === target);
  return {
    kind: "sinusoids",
    parent,
    back: parent.startsWith("liver-cut") ? "Back to section" : "Back to liver",
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "Two directions in one lobule",
    note:
      site?.note ??
      "Red blood cells travel toward the central vein. Green bile travels the other way. Zoom to the edge to see two blood vessels beside a bile duct.",
    scope: "Whole liver",
    metrics: meal ? ["portal", "mealLiver", "stored"] : ["portal", "glucose", "stored"],
    reading: (f) =>
      (meal
        ? display(f, "mealLiver") +
          " g from this meal is stored across the liver. Gold in the blood marks incoming sugar. "
        : "No meal is arriving. ") +
      "Sizes, colours and speeds are exaggerated. Bile here is made by the liver. Its flow is separate from gallbladder emptying.",
  };
}
