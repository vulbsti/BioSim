import type { Study, Site } from "./depth";
import { supplyMap } from "./coronarySurface";
import { display } from "./model";

export function coronaryStudy(parent: string, target: string): Study {
  const branch =
    supplyMap.find((b) => "surface~" + b.id === parent) ?? supplyMap.find((b) => b.id === "lad")!;
  const right = branch.id === "right-coronary";
  const sites: Site[] = [
    {
      id: "blood",
      name: "Blood",
      color: "#ff524d",
      note: right
        ? "Red cells move toward the heart muscle. The right ventricle usually compresses its small vessels less than the left, so forward flow continues through more of the beat."
        : "Cells slow during ejection as contracting heart muscle compresses smaller vessels downstream. Watch them move farther while the left ventricle relaxes.",
    },
    {
      id: "lining",
      name: "Lining",
      color: "#f7b0a2",
      note: "The endothelium is the smooth inner surface in contact with blood. The elongated nuclei along it are greatly enlarged.",
    },
    {
      id: "muscle",
      name: "Muscle",
      color: "#da6966",
      note: "Bands of smooth muscle wrap around the artery. They can change its opening. Watch the blood move past the banded edge.",
    },
    {
      id: "outer",
      name: "Outer wall",
      color: "#fabc91",
      note: "The tough outer layer supports the artery in the tissue around it. Close the wall to see its outside.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  const name = branch.id === "lad" ? "Front artery" : branch.name;
  return {
    kind: "coronary-slice",
    parent: "surface~" + branch.id,
    target: site?.id ?? "",
    sites,
    opening: "Open the coronary artery",
    back: "On heart",
    scope: name + " · enlarged model",
    title: site?.name ?? "Inside the " + name.toLowerCase(),
    note:
      site?.note ??
      "This bend comes from the selected artery. Flow starts on the left of this view. " +
        (right
          ? "Watch the stream during ejection."
          : "Watch the stream slow during ejection and pick up during filling."),
    metrics: ["heartRate", "output"],
    reading: (f) =>
      display(f, "heartRate") +
      " bpm in the body. One replay takes four seconds. The layers and cell size are illustrative.",
  };
}
