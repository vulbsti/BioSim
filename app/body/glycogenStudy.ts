import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import type { Frame } from "./model";
import { mg } from "./hepaticFuel";
import { unpackStudy } from "./studyAddress";
import { liverCellNumber, storedCell } from "./liverSites";

export function glycogenSteps(split: boolean): Moment[] {
  return split
    ? [
        {
          start: 0,
          at: 0.045,
          name: "At the end",
          what: "One gold sugar is still linked to the last ring in this chain. Find the short bright bridge.",
        },
        {
          start: 0.18,
          at: 0.29,
          name: "Phosphate",
          what: "A free phosphate group approaches the chain end. The enzyme uses this phosphate to release the last sugar.",
        },
        {
          start: 0.37,
          at: 0.416,
          name: "Meet",
          what: "The small blue group sits by the last link. The side branch above it stays attached.",
        },
        {
          start: 0.442,
          at: 0.558,
          name: "Split",
          what: "The end link breaks. The sugar leaves with a phosphate on carbon 1.",
        },
        {
          start: 0.612,
          at: 0.903,
          name: "One shorter",
          what: "A glucose 1-phosphate moves away. Other steps can convert it to glucose 6-phosphate. The branch now has one fewer sugar.",
        },
      ]
    : [
        {
          start: 0,
          at: 0.06,
          name: "Ready",
          what: "Inside the cell a sugar has already been prepared for storage. Glucose and its green carrier UDP arrive together.",
        },
        {
          start: 0.18,
          at: 0.298,
          name: "Approach",
          what: "Follow the gold glucose toward the end of the chain. Glycogen synthase helps transfer it.",
        },
        {
          start: 0.37,
          at: 0.415,
          name: "Meet",
          what: "The gold sugar is still linked to UDP. The red oxygen on the older sugar is next to it.",
        },
        {
          start: 0.442,
          at: 0.558,
          name: "Join",
          what: "The sugar separates from UDP. The bright link joins it to the end of the chain.",
        },
        {
          start: 0.612,
          at: 0.903,
          name: "One longer",
          what: "UDP moves away. The gold sugar stays put. A different enzyme makes the forks in glycogen.",
        },
      ];
}
export function releasingAt(f: Frame, muscle: boolean, part: string) {
  const flow = muscle ? f.muscleFuel : f.liverFuel;
  if (part === "breaking") return true;
  if (part === "making" || (part === "glycogen" && flow?.made)) return false;
  return !!flow && flow.split > flow.made;
}
export function glycogenStudy(muscle: boolean, parent: string, target: string, split: boolean): Study {
  const cell = !muscle && liverCellNumber(storedCell(parent) ?? storedCell(unpackStudy(parent).parent) ?? "");
  const name = muscle ? "Muscle" : cell ? "Cell " + cell : "Liver";
  const enzyme = split ? "Phosphorylase" : "Synthase";
  const sites: Site[] = [
    {
      id: "unit",
      name: "Gold sugar",
      color: "#ffc942",
      note: split
        ? "Follow the gold glucose at the tip. It leaves with a phosphate. It still needs processing before the body can use it."
        : "This glucose arrives attached to a carrier. After transfer it stays linked to the chain.",
    },
    {
      id: "glycogen",
      name: "Chain",
      color: "#d69e8d",
      note: "Each ring stands for one linked glucose unit. Most neighbours join through carbon 1 of one sugar and carbon 4 of the next.",
    },
    {
      id: "branch",
      name: "Fork",
      color: "#d5aae8",
      note: "A fork uses carbon 6. Branches provide many ends where cells can add or release sugar. Here we only change one outer end.",
    },
    {
      id: "partner",
      name: split ? "Phosphate" : "UDP",
      color: split ? "#b4caff" : "#74d8bc",
      note: split
        ? "The free phosphate becomes part of glucose 1-phosphate. This removal step uses no UDP."
        : "Uridine diphosphate is part of the prepared donor UDP-glucose. The glucose stays on the chain and UDP leaves.",
    },
    {
      id: "link",
      name: "End link",
      color: "#ffefac",
      note: "The bright bridge marks the link changing in this replay. Pause at Meet and switch directions to see which side it starts on.",
    },
    {
      id: "enzyme",
      name: enzyme,
      note: split
        ? "Glycogen phosphorylase helps free glucose units from the ends. The ribbon shows a subunit of the human liver enzyme."
        : "Glycogen synthase adds prepared sugar to an existing end. " +
          (muscle
            ? "The ribbon shows a subunit of human muscle synthase."
            : "The ribbon shows the predicted shape of liver glycogen synthase (GYS2)."),
    },
  ];
  const site = sites.find((s) => s.id === target);
  const steps = glycogenSteps(split);
  return {
    kind: "branch-tip",
    parent: parent || (muscle ? "reserve" : "lobule"),
    back: "Back to storage",
    target: site?.id ?? "",
    sites,
    glycogen: { split, muscle },
    title: site?.name ?? name + " · " + (split ? "free one sugar" : "add one sugar"),
    note:
      site?.note ??
      (split
        ? "Watch the gold sugar break away with a phosphate. Compare the same end during storage."
        : "Follow the gold sugar onto a glycogen branch. Watch which part stays behind as the green carrier leaves."),
    scope: muscle ? "Skeletal muscle" : "Whole liver",
    metrics: muscle ? ["muscleStore", "mealMuscle", "action"] : ["stored", "mealLiver", "action"],
    reading: (f) => {
      const a = muscle ? f.muscleFuel : f.liverFuel,
        amount = split ? a?.split : a?.made;
      return (
        (a && amount
          ? mg(amount) +
            (split ? " broken down" : " stored") +
            " across " +
            (muscle ? "muscle" : "the liver") +
            " in " +
            Number(a.seconds.toFixed(1)) +
            " s. "
          : a
            ? "This direction is idle in this interval. "
            : "No elapsed interval. ") +
        "One enlarged example. " +
        (split ? "Liver" : muscle ? "Muscle" : "Predicted liver") +
        " enzyme shown."
      );
    },
    replay: {
      name: "One glycogen link",
      span: 11.5,
      start: 0.416,
      label: (t) => steps.filter((s) => t >= s.start).at(-1)!.name,
    },
  };
}
