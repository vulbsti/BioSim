import type { Study, Site } from "./depth";
import { unpackStudy } from "./studyAddress";
import { bulbStudy } from "./olfactoryBulbStudy";
import type { Moment } from "./replaySteps";

const sites: Site[] = [
  {
    id: "input",
    name: "Sensory fibers",
    color: "#66e7cb",
    note: "The mint fibers are axons from smell cells in the nose. They divide into fine branches. Many endings bring signals into this cluster.",
  },
  {
    id: "contact",
    name: "Nerve endings",
    color: "#92edcf",
    note: "Each swelling sits against another cell. An arriving pulse can make an ending release glutamate. This chemical carries the message across a tiny gap.",
  },
  {
    id: "tuft",
    name: "Tuft",
    color: "#ffbb55",
    note: "The gold tips are part of a second cell. Glutamate can excite these tips. Trace their branches back to the thick stem, the main dendrite.",
  },
  {
    id: "mitral",
    name: "Mitral cell",
    color: "#ff9452",
    note: "The stem leads to the cell body. This neuron combines many inputs. When they excite it enough, it sends a new electrical pulse along its own axon.",
  },
  {
    id: "axon",
    name: "Output fiber",
    color: "#ffce61",
    note: "This is the mitral cell’s axon. It joins other output fibers in the tract that leads to the brain’s smell centers.",
  },
  {
    id: "local",
    name: "Neighbors",
    color: "#d380a4",
    note: "Other cells around this glomerulus help shape its response. Here you can see their position. The replay isolates one excitatory route through the cluster.",
  },
];
export function relayStudy(parent: string, target: string): Study {
  const a = unpackStudy(parent);
  const valid = a.name === "smell-bulb";
  const bulb = bulbStudy(valid ? a.parent : "", valid ? a.target : "");
  const blocked = !!bulb.blocked,
    site = sites.find((s) => s.id === target);
  return {
    kind: "smell-relay",
    parent: valid ? parent : "smell-bulb",
    sites,
    target: site?.id ?? "",
    blocked,
    scope: "One glomerulus · illustrated",
    title: site?.name ?? (blocked ? "No signal from this bite" : "Inside a glomerulus"),
    note:
      site?.note ??
      (blocked
        ? "The fibers are still here. This breath brings no new aroma to the nose. Open the nose at this same moment to bring the signal back."
        : "Watch the mint fibers from the nose meet gold branches. A chemical crosses the gap. Follow the new signal up to the cell body and out to the right."),
    back: "Back to bulb",
    opening: "Reveal branches in the glomerulus",
    metrics: ["stomach"],
    replay: {
      name: "Scrub smell relay",
      span: 9,
      start: 0.39,
      label: (t) =>
        blocked
          ? "Nose pinched"
          : t < 0.25
            ? "From nose"
            : t < 0.445
              ? "Release"
              : t < 0.695
                ? "Receiving cell"
                : "Toward tract",
    },
    reading: () =>
      "One excitatory route, enlarged and slowed. This is a representative mammalian circuit. The colors show activity and the spacing is exaggerated.",
  };
}
export function relaySteps(pinched: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.166,
      name: "From the nose",
      what: pinched
        ? "No new response to this bite reaches the glomerulus."
        : "Electrical activity runs up the mint fibers and into their fine branches.",
    },
    {
      start: 0.25,
      at: 0.39,
      name: "At the endings",
      what: pinched
        ? "The endings stay quiet in this example."
        : "The enlarged tips brighten as they release glutamate next to the gold branches.",
    },
    {
      start: 0.445,
      at: 0.565,
      name: "Across the tuft",
      what: pinched
        ? "The receiving branches get no added excitation from this bite."
        : "The receiving cell responds. Follow its many branches up to one stem.",
    },
    {
      start: 0.695,
      at: 0.836,
      name: "Out to the tract",
      what: pinched
        ? "Open the nose to compare the same axon at the same time."
        : "In this example enough inputs arrive together for a fresh pulse to travel along the output fiber.",
    },
  ];
}
