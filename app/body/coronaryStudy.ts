import type { Study, Site } from "./depth";
import { supplyMap } from "./coronarySurface";
import { reach } from "./coronaryProfile";
import { display } from "./model";

export function coronaryStudy(parent: string, target: string, narrow = false, inside = false): Study {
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
  if (narrow)
    sites.splice(
      2,
      0,
      {
        id: "cap",
        name: "Cap",
        color: "#ffcca0",
        note: "A thin fibrous cap covers the fatty material. The cap is intact in this example. Open the wall and look for a pale band under the lining.",
      },
      {
        id: "plaque",
        name: "Plaque",
        color: "#f6bb48",
        note: "Here a deposit pushes the lining inward. A 60% loss of diameter leaves 40% across, or 16% of the original area. The location and shape are hypothetical.",
      },
    );
  const visible = inside ? sites.filter((s) => s.id === "blood" || s.id === "lining") : sites;
  const site = visible.find((s) => s.id === target);
  const name = branch.id === "lad" ? "Front artery" : branch.name;
  return {
    kind: "coronary-slice",
    coronaryExample: narrow,
    parent: "surface~" + branch.id,
    target: site?.id ?? "",
    sites: visible,
    lumen: inside,
    opening: inside ? "Travel along the coronary artery" : "Open the coronary artery",
    back: "On heart",
    scope: name + (narrow ? " · what if" : " · enlarged model"),
    title: site?.name ?? (inside ? "Through the " : "Inside the ") + name.toLowerCase(),
    note:
      site?.note ??
      (inside
        ? narrow
          ? "The wall rises ahead. Pass through the gap, then switch off the narrowing. The cap and plaque are under the lining in the open section."
          : "Look through the artery. Drag to look around or move along it with the slider. Compare the same bend with a narrower opening."
        : narrow
          ? "Suppose plaque narrowed this branch by 60% across. Watch the cells speed up in the gap. How much blood can reach the muscle during effort?"
          : "This bend comes from the selected artery. Flow starts on the left of this view. " +
            (right
              ? "Watch the stream during ejection."
              : "Watch the stream slow during ejection and pick up during filling.")),
    metrics: ["heartRate", "output"],
    reading: (f) =>
      narrow
        ? (reach(f.output, true).met < 0.9999
            ? "Here the branch cannot supply all the modeled demand. Try rest at 0:00."
            : "Here the model can still meet demand. Compare with hard exercise.") +
          " This local example is independent of any LDL test or scan."
        : display(f, "heartRate") +
          " bpm in the body. One replay takes four seconds. The layers and cell size are illustrative.",
  };
}
