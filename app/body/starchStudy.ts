import { flakeOrigin } from "./flakeStarch";
import type { Site, Study } from "./depth";

export function starchStudy(pancreas: boolean, parent: string, target: string, inactive: boolean): Study {
  const sites: (Site & { moment: number })[] = [
    {
      id: "enzyme",
      name: "Amylase",
      color: "#72b1ce",
      moment: 0.31,
      note: pancreas
        ? "The pancreas releases this enzyme into the small intestine. It can cut starch chains left after chewing and stomach mixing."
        : "A gland releases this enzyme into saliva. A starch segment can settle across the groove on its surface.",
    },
    {
      id: "site",
      name: "Active site",
      color: inactive ? "#869aaa" : "#50dcae",
      moment: 0.42,
      note: "Three amino acids in the groove help break the link. The green tips mark the side chains of Asp197, Glu233 and Asp300. In the comparison they turn gray.",
    },
    {
      id: "link",
      name: "Bond",
      color: "#fe6053",
      moment: 0.455,
      note: "The bright bridge connects the first carbon of one glucose to the fourth carbon of the next. Amylase can split this internal α-1,4 link. It leaves the α-1,6 junctions of branched starch intact.",
    },
    {
      id: "water",
      name: "Water",
      color: "#75d8fa",
      moment: 0.524,
      note: "The net change uses one water molecule. H and OH complete the two new ends. The intermediate steps on the enzyme are condensed here.",
    },
    {
      id: "trio",
      name: "Three rings",
      color: "#ffc05a",
      moment: 0.91,
      note: "These three glucose units are still joined. If the red link breaks they leave together as maltotriose. Enzymes at the intestinal surface can release individual glucose units.",
    },
    {
      id: "pair",
      name: "Two rings",
      color: "#ff8854",
      moment: 0.91,
      note: "If the red link breaks, this pair leaves as maltose. One more bond has to break before either glucose unit can pass through a glucose transporter.",
    },
    {
      id: "oxygen",
      name: "Other links",
      color: "#eb8276",
      moment: 0.68,
      note: "The other oxygen bridges remain intact in this example. Even after one cut there is no free glucose.",
    },
  ];
  const site = sites.find((x) => x.id === target);
  const source = pancreas ? flakeOrigin(parent) : undefined;
  const mouth = !pancreas,
    back = source
      ? "Back to flake"
      : parent.startsWith("amylase")
        ? "Back to saliva"
        : parent.startsWith("villus")
          ? "Back to villus"
          : parent.startsWith("biliary")
            ? "Back to ducts"
            : "Back to intestine";
  return {
    kind: mouth ? "amylase" : "pan-amylase",
    parent: parent || (mouth ? "chew~body~saliva" : "passage"),
    target: site?.id ?? "",
    sites,
    blocked: inactive,
    title:
      site?.name ??
      (inactive
        ? "One unbroken chain"
        : mouth
          ? "What saliva can cut"
          : source
            ? "A chain of five sugars"
            : "A second source of amylase"),
    note:
      site?.note ??
      (inactive
        ? "The chain can still approach the same groove. With the chemistry switched off, all five glucose rings leave together."
        : source
          ? "Pancreatic amylase cuts one link in this example of starch from the food. The five rings leave in two groups. The pair is maltose. Both sugars are still joined."
          : "Count the gold rings as the chain fits into the groove. One link breaks. Do any single glucose units come free?"),
    scope: mouth ? "Saliva" : "Duodenum",
    metrics: mouth ? ["stomach", "emptying"] : ["gut", "absorption"],
    back: mouth ? "Back to chewing" : back,
    replay: {
      name: "Scrub starch digestion",
      start: source?.phase ?? 0.32,
      span: 10.6,
      moment: site?.moment,
      label: (t) =>
        t < 0.3 ? "5 linked" : t < 0.45 ? "Bound" : inactive ? "5 linked" : t < 0.51 ? "Splitting" : "3 + 2",
    },
    reading: () =>
      "One illustrative starch fragment. Only the enzyme fold and site positions come from human structures. This example leaves the meal totals unchanged.",
  };
}
