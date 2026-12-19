import type { Site, Study } from "./depth";
import { display } from "./model";
import type { Region } from "./organs";

const channels: Site[] = [
  {
    id: "hepatic",
    name: "Liver",
    color: "#d29f6e",
    note: "Liver cells make bile. Small branches join into larger ducts. Follow them down to where the storage pouch joins the route.",
  },
  {
    id: "reservoir",
    name: "Gallbladder",
    color: "#b1c65a",
    trace: "bileStore",
    note: "This pouch holds bile between meals. Watch it shrink as it empties through its narrow neck. The display uses a fictional starting store.",
  },
  {
    id: "bile",
    name: "Bile duct",
    color: "#daea6b",
    trace: "bileRelease",
    note: "The common duct carries bile toward the intestine. Bile salts help sustain small droplets and carry fat digestion products to the wall. The reading tracks only release from storage.",
  },
  {
    id: "pancreas",
    name: "Pancreas",
    color: "#f49f79",
    trace: "lipase",
    note: "Clusters of digestive cells release enzymes into ducts. The separate islets release hormones into blood. Try Islet back in the pancreas.",
  },
  {
    id: "juice",
    name: "Pancreatic duct",
    color: "#94f4da",
    trace: "lipase",
    note: "Pancreatic juice reaches the intestine through this branching duct. It contains enzymes, including lipase, and bicarbonate that helps neutralize acid. Light in the duct follows the enzyme supply. Half lipase reduces its activity in the intestine.",
  },
  {
    id: "outlet",
    name: "Duodenum",
    color: "#ef9063",
    trace: "fatUptake",
    note: "Stomach contents meet both fluids in this first part of the small intestine. Follow them to see what happens to dietary fat.",
  },
];
export function biliaryStudy(origin: Region, mixed: boolean, parent: string, target: string): Study {
  const site = channels.find((s) => s.id === target);
  return {
    kind: "biliary",
    parent,
    target: site?.id ?? "",
    sites: channels,
    back: parent.startsWith("acinus")
      ? "Back to acinus"
      : parent.startsWith("sinusoids")
        ? "Back to lobule"
        : parent.startsWith("liver-cut") || parent.startsWith("pancreas-cut")
          ? "Back to section"
          : parent.startsWith("bend")
            ? "Back to bend"
            : parent.startsWith("passage")
              ? "Back to passage"
              : origin === "gut"
                ? "Back to gut"
                : origin === "liver"
                  ? "Back to liver"
                  : origin === "gallbladder"
                    ? "Back to gallbladder"
                    : "Back to pancreas",
    title: site?.name ?? "Two fluids meet food",
    note:
      site?.note ??
      "Follow yellow-green bile from the liver and gallbladder, then pale pancreatic juice, into the first bend of the intestine. Tap a structure to isolate it.",
    scope: "Illustrated ducts",
    opening: "Reveal digestive ducts",
    metrics: ["bileStore", "bileRelease", "lipase", "fatUptake"],
    reading: (f) =>
      mixed
        ? (f.bileRelease > 0.005
            ? display(f, "bileStore") + "% of the model store remains. "
            : "Storage is full. ") +
          "The whole small intestine is taking up " +
          display(f, "fatUptake") +
          " g of fat per minute. Flow speed is illustrative."
        : "Use a mixed meal to see the gallbladder empty and pancreatic enzymes help break down fat. The ducts stay in place without food.",
  };
}
