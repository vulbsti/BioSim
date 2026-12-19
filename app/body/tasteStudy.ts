import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "sugar",
    name: "Sugar",
    note: "Saliva carries dissolved sugar into a narrow pore. The gold shapes represent sugar molecules, enlarged so you can follow them.",
    color: "#ffcb6b",
  },
  {
    id: "pore",
    name: "Taste pore",
    note: "The visible bumps on the tongue are papillae. This sample opens one taste bud in a mushroom-shaped papilla. Only the tips of its taste cells reach the saliva.",
    color: "#eba58e",
  },
  {
    id: "tips",
    name: "Receptors",
    note: "Sweet receptors sit on tiny projections called microvilli. Sugar can bind here while it stays outside the cell.",
    color: "#a0f3dc",
  },
  {
    id: "sweet",
    name: "Sweet cell",
    note: "This is one Type II taste cell. Binding starts a chain of events inside it. The cell becomes electrically active and can release ATP near a nerve ending.",
    color: "#70ebc4",
  },
  {
    id: "neighbors",
    name: "Other cells",
    note: "Many elongated cells share this pore. They include supporting cells and taste cells with other sensitivities. The colors distinguish the example from its neighbors.",
    color: "#d393ae",
  },
  {
    id: "atp",
    name: "ATP",
    note: "This small gap separates the taste cell from the nerve. The purple sparks represent ATP released through channels in the taste cell. ATP can activate receptors on the nerve.",
    color: "#cfb3ff",
  },
  {
    id: "fiber",
    name: "Sensory nerve",
    note: "A nerve ending responds to ATP. A pulse travels along the fiber. In the front of the tongue, taste information goes toward the brainstem through a branch of the facial nerve.",
    color: "#ffbf74",
  },
];
export function tasteStudy(parent: string, target: string, blocked: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "taste-bud",
    parent: parent.startsWith("flavor") ? parent : "flavor~chew!body~tongue",
    target: site?.id ?? "",
    sites,
    blocked,
    title: site?.name ?? (blocked ? "A quiet nerve" : "How sweetness reaches a nerve"),
    note:
      site?.note ??
      (blocked
        ? "Sugar still touches the receptor. The cell responds in mint, but the purple ATP signal is missing. Compare the nerve ending at this same moment."
        : "Watch the gold sugar touch the pore. The mint cell responds, then releases a different molecule, ATP. Watch the nerve below."),
    back: "Back to flavor",
    scope: "One taste bud",
    opening: "Open taste bud",
    metrics: ["stomach"],
    replay: {
      name: "Scrub sweetness",
      start: 0.61,
      span: 11,
      label: (t) =>
        t < 0.18
          ? "Dissolved"
          : t < 0.34
            ? "Contact"
            : t < 0.51
              ? "Response"
              : blocked
                ? "ATP held"
                : t < 0.69
                  ? "ATP release"
                  : "Nerve signal",
    },
    reading: () =>
      "An enlarged sample on the front of the tongue. Colors show the order of events. Holding ATP is a local what-if. Pinching the nose affects the separate smell route.",
  };
}
export function tasteSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.08,
      name: "Sugar in saliva",
      what: "A little dissolved sugar approaches the opening above the bud.",
    },
    {
      start: 0.18,
      at: 0.28,
      name: "At the pore",
      what: "Sugar binds on the tips of taste cells. Watch the small mint projections above the long cell.",
    },
    {
      start: 0.34,
      at: 0.44,
      name: "A cell responds",
      what: "Receptor activity triggers changes inside this cell. The traveling color summarizes its response.",
    },
    {
      start: 0.51,
      at: 0.605,
      name: held ? "Release held" : "Across a tiny gap",
      what: held
        ? "The cell still responds to sugar. Its ATP cannot reach the nerve in this example."
        : "Purple marks a different molecule. ATP released by the cell reaches the nearby nerve ending.",
    },
    {
      start: 0.69,
      at: 0.845,
      name: held ? "No pulse here" : "Along the nerve",
      what: held
        ? "Restore ATP to see how the same cell response can excite this nerve ending."
        : "The nerve responds to ATP with an electrical signal. Sugar remains above the bud.",
    },
  ];
}
