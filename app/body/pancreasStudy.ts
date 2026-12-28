import { isletAt } from "./pancreasSites";
import type { Study, Site } from "./depth";
import { display, type Case } from "./model";
export function pancreasStudy(parent: string, target: string, id: Case): Study {
  const sites: Site[] = [
    {
      id: "surface",
      name: "Surface",
      note: "The head sits in the curve of the small intestine. The narrow tail bends back towards the spleen. The curved slice follows this bend.",
    },
    {
      id: "tissue",
      name: "Gland",
      color: "#f69f71",
      trace: "lipaseSupply",
      note: "Most of the pancreas is made of small clusters of digestive cells. Open Acinus to watch them release proteins into a duct. The reading follows the model’s lipase supply before it acts on fat in the intestine.",
    },
    {
      id: "ductule",
      name: "Small ducts",
      color: "#a0f1d6",
      trace: "lipaseSupply",
      note: "Small groups of digestive cells empty into the fine green branches. The bright fork near the middle feeds the main duct. Open Acinus to see the release. The small branches are enlarged examples.",
    },
    {
      id: "juice",
      name: "Main duct",
      color: "#5fe1cc",
      trace: "lipaseSupply",
      note: "Enzymes enter through small side branches. The main duct runs from the tail through the head. The short join at the bowel wall is illustrated. Follow the duct to see where the juices meet food.",
    },
    {
      id: "accessory",
      name: "Accessory duct",
      color: "#abfff0",
      note: "A smaller branch in this atlas reaches a second opening higher in the intestine. This route varies between people. We do not know how much flows through it.",
    },
    {
      id: "bile",
      name: "Bile duct",
      color: "#cedf6d",
      note: "The lower part of the bile duct passes through or behind the head of the pancreas. It carries bile from the liver and gallbladder to the intestine.",
    },
    {
      id: "hormone",
      name: "Islets",
      color: "#ffcd65",
      trace: "release",
      note: "The small gold clusters are enlarged examples of islets. Their beta cells release insulin directly to blood. Open Islet to inspect a cluster and its capillary.",
    },
    {
      id: "artery",
      name: "Arteries",
      color: "#f26455",
      note: "These arteries bring blood to the gland. Branches around its broad head also feed the nearby intestine.",
    },
    {
      id: "vein",
      name: "Veins",
      color: "#839ffe",
      trace: "insulin",
      note: "Small veins collect insulin from the gland. Look behind the tail for the splenic vein. It carries blood towards the portal vein and liver. The small connecting branches are examples.",
    },
    {
      id: "outlet",
      name: "Duodenum",
      color: "#eda98d",
      note: "The first bend of the small intestine receives food from the stomach and fluids from the ducts. The two streams meet food here.",
    },
  ];
  const sample = isletAt(target);
  const site = sites.find((s) => s.id === (sample ? "hormone" : target));
  return {
    kind: "pancreas-cut",
    parent,
    back: parent === "inside" ? "Back to connections" : "Back to pancreas",
    sites,
    target: sample?.id ?? site?.id ?? "",
    targetGroup: sample ? site?.id : undefined,
    title: sample?.label ?? site?.name ?? "One gland, two routes",
    note: sample
      ? "Follow the red vessel into this enlarged islet. Teal shows insulin leaving in blood. " +
        (sample.x > 0
          ? "The small vein leads to the splenic vein behind the gland."
          : "The small vein joins a larger vein at the head of the gland.") +
        " Tiny branches are illustrated. Open the islet to see the release."
      : (site?.note ??
        "Tap a teal duct to follow digestive enzymes to the intestine, or a gold cluster to see insulin enter the blood. The enlarged gold clusters are examples."),
    scope: "Pancreas and blood",
    opening: "Dissect the pancreas",
    metrics: ["lipaseSupply", "release", "insulin"],
    reading: (f) =>
      id === "meal"
        ? "Insulin release is " +
          display(f, "release") +
          "× baseline across the gland. Duct highlights follow lipase supply. Speeds and islet locations are illustrative."
        : "Try a mixed meal to compare hormone release and enzyme supply. The islets are enlarged examples.",
  };
}
