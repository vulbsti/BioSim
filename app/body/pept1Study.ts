import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { heldBrush } from "./brushStudy";

// The two illustrations run at different speeds. Match the approach,
// closure, release and cut without advancing the meal clock.
const contact = [
  [0, 0],
  [0.14, 0.11],
  [0.21, 0.326],
  [0.247, 0.45],
  [0.277, 0.73],
  [0.293, 0.83],
  [0.362, 0.985],
  [1, 1],
];
export function pairPhase(t: number, toCell = false) {
  const x = toCell ? 1 : 0,
    y = 1 - x;
  for (let i = 1; i < contact.length; i++) {
    const a = contact[i - 1],
      b = contact[i];
    if (t <= b[x]) return a[y] + (b[y] - a[y]) * Math.max(0, (t - a[x]) / (b[x] - a[x]));
  }
  return 1;
}
export function peptideStudy(parent: string, target: string, blocked: boolean): Study {
  const sites: Site[] = [
    {
      id: "carrier",
      name: "PepT1",
      color: "#3897b5",
      note: "This transporter faces the food in the small intestine. It can take in a pair or a trio of amino acids with a proton. Its opening alternates between the two sides.",
    },
    {
      id: "proton",
      name: "Proton",
      color: "#b888fa",
      note: "The purple plus stands for H⁺. A downhill movement of protons helps drive peptide entry. The path here only shows the direction.",
    },
    {
      id: "gates",
      name: "Gates",
      color: "#7df4c7",
      note: "The two halves of this protein move together. Turn the surface toward you and open the cut to watch the pocket close over the peptide.",
    },
    {
      id: "membrane",
      name: "Cell surface",
      color: "#dc8c72",
      note: "This is a small patch of membrane at the brush border. Food is above. The interior of a lining cell is below.",
    },
    {
      id: "ala",
      name: "Alanine",
      color: "#ffe783",
      note: "The smaller amino acid enters together with its partner. Free amino acids can enter through other carriers.",
    },
    {
      id: "phe",
      name: "Phenylalanine",
      color: "#ff7864",
      note: "The larger partner has a six-membered ring. Follow it before and after the red bond breaks.",
    },
    {
      id: "link",
      name: "Bond",
      color: "#f36c56",
      note: "The two amino acids in this example stay attached through the crossing. The red link breaks only inside the cell.",
    },
    {
      id: "peptidase",
      name: "Peptidase",
      color: "#ad596d",
      note: "The rose-colored enzyme represents one of the enzymes inside a lining cell that can release free amino acids. Other carriers then export them toward portal blood.",
    },
  ];
  const site = sites.find((a) => a.id === target);
  return {
    kind: "pept1",
    parent: parent || "villus~passage~uptake",
    target: site?.id ?? "",
    sites,
    blocked,
    title: site?.name ?? (blocked ? "What stays inside?" : "Two cross together"),
    note:
      site?.note ??
      (blocked
        ? "Hold the pocket closed. The peptide fits, but it cannot reach the enzyme in the cell. Let it open again at the same point in the replay."
        : "Look for the red bond between the gold and peach amino acids. The carrier takes both in from above. Watch where the bond breaks."),
    back: heldBrush(parent)?.pair
      ? "Back to cell"
      : parent.startsWith("proteolysis")
        ? "Back to trypsin"
        : "Back to villus",
    scope: "Brush border",
    metrics: ["proteinReady", "proteinUptake"],
    opening: "Cut through PepT1",
    replay: {
      name: "Dipeptide entry",
      start: 0.326,
      span: 13,
      label: (t) =>
        t < 0.27
          ? "Above the cell"
          : t < 0.415
            ? "In the pocket"
            : blocked
              ? "Held"
              : t < 0.63
                ? "Turning inward"
                : t < 0.83
                  ? "In the cell"
                  : "Two free",
    },
    reading: () =>
      "One illustrative pair at the intestinal surface. The earlier shapes come from PepT1 structures. The inward swing and release are drawn. This local replay leaves meal amounts unchanged.",
  };
}
export function peptideSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.087,
      name: "Arrive as a pair",
      what: "The larger peach amino acid carries a ring. A red bond joins it to its smaller gold partner.",
    },
    {
      start: 0.23,
      at: 0.29,
      name: "Fit the pocket",
      what: "The transporter can accept both together. Purple marks a proton moving in the same direction.",
    },
    {
      start: 0.32,
      at: 0.45,
      name: "Close the entrance",
      what: "The outside of the carrier closes while the two amino acids stay joined.",
    },
    ...(held
      ? [
          {
            start: 0.5,
            at: 0.73,
            name: "Keep the gate shut",
            what: "The enzyme below cannot reach the peptide. Try opening the carrier at the same step.",
          },
        ]
      : [
          {
            start: 0.5,
            at: 0.605,
            name: "Open inward",
            what: "The carrier changes shape. Follow the pair down into the cell.",
          },
          {
            start: 0.652,
            at: 0.77,
            name: "Release the pair",
            what: "See the red link as the pair reaches the rose-colored peptidase.",
          },
          {
            start: 0.83,
            at: 0.996,
            name: "Separate inside",
            what: "An enzyme cuts the bond. Other transporters can take the free amino acids toward blood.",
          },
        ]),
  ];
}
