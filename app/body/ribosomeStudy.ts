import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { amount } from "./mealUse";

export const ribosomeSteps: Moment[] = [
  {
    start: 0,
    at: 0.03,
    name: "Arrival",
    what: "A green carrier brings one gold amino acid. The blue carrier holds the coral chain.",
  },
  {
    start: 0.2,
    at: 0.345,
    name: "Match",
    what: "The lower end of the green carrier meets a group of three bases on the message. Its cargo swings in beside the chain.",
  },
  {
    start: 0.396,
    at: 0.525,
    name: "Join",
    what: "The growing chain transfers from the blue carrier onto the gold amino acid. The green carrier now holds the longer chain.",
  },
  {
    start: 0.58,
    at: 0.719,
    name: "Shift",
    what: "The two upper ends move first. The empty blue carrier swings toward the exit.",
  },
  {
    start: 0.8,
    at: 0.972,
    name: "Next codon",
    what: "The message and both carriers advance. The ribosome is ready to read another group of three bases.",
  },
];
const sites: Site[] = [
  {
    id: "amino",
    name: "Amino acid",
    color: "#ffbf45",
    note: "Watch the gold unit. A carrier brings it to the growing chain. The new link holds even when the blue carrier moves away.",
  },
  {
    id: "chain",
    name: "Chain",
    color: "#ff936e",
    note: "The coral chain is part of a protein being made. At Join it moves onto the new amino acid. This short example is enlarged.",
    trace: "proteinStored",
  },
  {
    id: "carrier",
    name: "Incoming tRNA",
    color: "#60e6c5",
    note: "Transfer RNA has two jobs. One end reads three bases on the message. The other holds the matching amino acid.",
  },
  {
    id: "donor",
    name: "Earlier tRNA",
    color: "#99aeff",
    note: "This transfer RNA starts with the growing chain. It lets go during transfer and shifts toward the exit.",
  },
  {
    id: "message",
    name: "Message",
    color: "#ff9298",
    note: "Messenger RNA sets the order. The ribosome reads three bases at a time. Each group of three is called a codon.",
  },
  {
    id: "large",
    name: "Large subunit",
    color: "#df9c93",
    note: "The larger half of the ribosome forms the bond. The growing protein passes into a tunnel on this side.",
  },
  {
    id: "small",
    name: "Small subunit",
    color: "#79cfcf",
    note: "The smaller half holds the message in position. It helps check that the incoming carrier matches the next codon.",
  },
];
export function ribosomeStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "ribosome",
    parent: parent || "protein-body",
    target: site?.id ?? "",
    sites,
    back:
      !parent || parent === "protein-body"
        ? "Back to protein"
        : parent.startsWith("muscle-amino")
          ? "Back to fibre"
          : "Back to muscle",
    title: site?.name ?? "One more amino acid",
    note:
      site?.note ??
      "Inside a muscle cell, a ribosome builds a protein one link at a time. Watch the gold amino acid join the coral chain. Open the shell to see the handoff.",
    scope: "Meal protein · whole body",
    opening: "Open the ribosome",
    metrics: ["proteinStored", "proteinCirculating", "proteinUptake"],
    reading: (f) =>
      (f.proteinIn
        ? amount(f.proteinStored) + " from the meal has entered the muscle reserve. "
        : "No tagged meal protein. ") +
      "One illustrative link. Four human structures, with motion between them.",
    replay: {
      name: "One amino acid",
      span: 13.5,
      start: 0.345,
      label: (t) => ribosomeSteps.filter((s) => t >= s.start).at(-1)!.name,
    },
  };
}
