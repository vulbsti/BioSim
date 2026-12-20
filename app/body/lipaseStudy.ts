import type { Study, Site } from "./depth";
import { display } from "./model";
import type { Moment } from "./replaySteps";

export const lipaseSteps: Moment[] = [
  {
    start: 0,
    at: 0.06,
    name: "Arrive",
    what: "A triglyceride has three fatty chains attached to a small backbone. An outer link approaches lipase.",
  },
  {
    start: 0.18,
    at: 0.26,
    name: "Meet",
    what: "The pocket on lipase holds one outer link. The violet helper protein keeps the enzyme at the drop.",
  },
  {
    start: 0.32,
    at: 0.44,
    name: "First cut",
    what: "Water takes part in breaking the link. One fatty acid moves away. Two chains still share the pink backbone.",
  },
  {
    start: 0.51,
    at: 0.63,
    name: "Turn",
    what: "The other outer link comes within reach of the same kind of pocket. The second encounter can involve a different lipase molecule.",
  },
  {
    start: 0.7,
    at: 0.9,
    name: "Second cut",
    what: "Two fatty acids are now free. The middle chain stays attached to the backbone. Bile salts help all three products reach the lining.",
  },
];

const sites: Site[] = [
  {
    id: "enzyme",
    name: "Lipase",
    trace: "lipase",
    color: "#6edac9",
    note: "The pancreas sends this enzyme to the small intestine. It works where water meets fat. The teal fold follows a human lipase structure.",
  },
  {
    id: "anchor",
    name: "Colipase",
    trace: "lipase",
    color: "#bf9fea",
    note: "This small helper holds lipase at the surface of a drop coated with bile salts. This crystal structure pairs human lipase with pig colipase.",
  },
  {
    id: "site",
    name: "Pocket",
    trace: "splitting",
    color: "#ff8951",
    note: "The orange side chains belong to three parts of lipase. Serine 152 reacts at the outer link. Water helps release the fatty acid. The brief chemical steps are omitted.",
  },
  {
    id: "core",
    name: "Middle",
    trace: "lipidProducts",
    color: "#fcaacc",
    note: "Glycerol is the pink backbone. It keeps its middle chain after both cuts. Together they form a monoglyceride, also called 2-MAG.",
  },
  {
    id: "outer",
    name: "Outer chains",
    trace: "lipidProducts",
    color: "#ffb13d",
    note: "The two outer chains separate in turn. Each becomes a free fatty acid, shown in pale gold. The middle chain stays behind.",
  },
];
export function lipaseStudy(parent: string, target: string): Study {
  const selected = sites.find((s) => s.id === target);
  return {
    kind: "lipase-cut",
    parent: parent.split("~")[0] === "mixing" ? parent : "mixing~biliary~lipase",
    back: "Back to drop",
    target: selected?.id ?? "",
    sites,
    title: selected?.name ?? "Two cuts in fat",
    note:
      selected?.note ??
      "Watch the red links break one at a time. The protein shapes come from a crystal structure. The food, its motion and the two encounters are illustrated.",
    scope: "Model · whole intestine",
    metrics: ["lipase", "splitting", "lipidProducts", "fatSplit"],
    reading: (f) =>
      "At " +
      (f.time / 60).toFixed(f.time % 60 ? 1 : 0) +
      " min, " +
      display(f, "fatSplit") +
      " g of fat has been split across the meal. This close-up replays two successful cuts independently of the meal clock.",
    replay: {
      name: "Two lipase cuts",
      start: 0.26,
      span: 12,
      label: (t) =>
        t < 0.18
          ? "Three chains"
          : t < 0.32
            ? "First link"
            : t < 0.51
              ? "One fatty acid"
              : t < 0.7
                ? "Second link"
                : "Two fatty acids",
    },
  };
}
