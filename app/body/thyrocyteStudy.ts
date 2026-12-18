import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { thyroidAt, type ThyroidCase } from "../simulation/thyroid";

const sites: Site[] = [
  {
    id: "tg",
    name: "Stored protein",
    color: "#ffd376",
    note: "Thyroglobulin folds into two linked halves. Thyroxine is still part of this large protein when it enters the cell.",
  },
  {
    id: "wall",
    name: "Pocket",
    color: "#f99879",
    note: "At the upper surface a pocket of membrane folds around material from the store. It pinches off as a small bag inside the cell.",
  },
  {
    id: "enzymes",
    name: "Lysosome",
    color: "#df9ef6",
    note: "This compartment brings enzymes that cut proteins into smaller pieces. Cutting the stored protein can free T4. Hold this step and look for T4 below.",
  },
  {
    id: "t4",
    name: "Thyroxine",
    color: "#ffdc84",
    note: "T4 is named for its four iodine atoms, shown in amber. Follow a freed molecule to the carrier below. Until it separates, the gold protein stays highlighted. Watch the step Across the outer edge to see the freed molecule.",
  },
  {
    id: "carrier",
    name: "MCT8",
    color: "#72d5d3",
    note: "A membrane protein helps thyroid hormone cross the outer surface. The cut shows a bound T4 site. This example follows one exit. Other carriers can also transport hormone.",
  },
  {
    id: "blood",
    name: "Plasma",
    color: "#e76161",
    note: "After leaving the cell, T4 crosses the space and capillary wall below. Blood carries it away in plasma, mostly on proteins. Red cells show flow.",
  },
  {
    id: "cell",
    name: "Cell body",
    color: "#d98979",
    note: "The nucleus lies within the cell. The upper surface touches the store. The lower surface faces the fluid next to blood.",
  },
];
export function thyrocyteStudy(
  parent: string,
  target: string,
  blocked: boolean,
  releaseDay: number,
  mode: ThyroidCase,
): Study {
  const site = sites.find((s) => s.id === target);
  const { day, output } = thyroidAt(releaseDay, mode);
  return {
    kind: "thyrocyte",
    parent,
    back: "Back to follicle",
    blocked,
    releaseDay,
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "How does T4 get out?",
    note:
      site?.note ??
      "Watch the gold protein enter from the store above. Follow the purple lysosome. What must happen before any hormone can leave through the blue carrier below?",
    scope: "Single thyroid cell · illustration",
    metrics: [],
    reading: () =>
      "Gland paused on day " +
      Math.floor(day) +
      " at " +
      output.toFixed(2) +
      "× release. One example with enlarged molecules and compressed distances. Holding cleavage here leaves the gland experiment unchanged.",
    replay: {
      name: "Free a thyroid hormone",
      span: 15,
      start: 0.48,
      label: (t) =>
        blocked
          ? "Cleavage held"
          : t < 0.26
            ? "Uptake"
            : t < 0.58
              ? "Protein breakdown"
              : t < 0.87
                ? "Cell exit"
                : "Into blood",
    },
  };
}
export function releaseSteps(hold: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.055,
      name: "Still attached",
      what: "Thyroxine (T4) is part of the folded gold protein in the store. The upper cell membrane dips below it.",
    },
    {
      start: 0.11,
      at: 0.178,
      name: "Take it inside",
      what: "The cell wraps membrane around the protein. A narrow neck closes, trapping it inside a small compartment.",
    },
    {
      start: 0.25,
      at: 0.335,
      name: "Enzymes arrive",
      what: "A lysosome joins the compartment. Its enzymes now have access to the large protein inside.",
    },
    {
      start: 0.414,
      at: 0.516,
      name: hold ? "Still attached inside" : "Cut T4 free",
      what: hold
        ? "The protein is inside, but without cleavage T4 stays attached. Continue to see what reaches the carrier."
        : "Enzymes cut the backbone, freeing a small T4 molecule with four iodine atoms. Other fragments remain behind.",
    },
    {
      start: 0.586,
      at: 0.755,
      name: hold ? "A vacant carrier" : "Across the outer edge",
      what: hold
        ? "The carrier is still present. It has no free T4 from this particular protein to transport."
        : "After leaving the digestive compartment, T4 reaches MCT8 at the lower surface. Look inside the blue protein to see its binding site.",
    },
    {
      start: 0.866,
      at: 0.967,
      name: hold ? "No T4 from this protein" : "Carried in plasma",
      what: hold
        ? "Red cells still pass, but this protein contributes no T4. Choose Allow cleavage and replay to compare."
        : "T4 enters the fluid beside the vessel, then the plasma. Most T4 in circulation travels bound to proteins.",
    },
  ];
}
