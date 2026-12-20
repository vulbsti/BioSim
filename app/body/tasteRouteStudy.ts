import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { unpackStudy } from "./studyAddress";
import { tasteAt } from "./tasteSignal";

const sites: Site[] = [
  {
    id: "tongue",
    name: "Tongue",
    color: "#ff9791",
    note: "A taste bud on the front of the tongue responds to sugar. The taste cell releases ATP onto a sensory ending. That ending is the start of this example.",
  },
  {
    id: "lingual",
    name: "Lingual nerve",
    color: "#f4d68c",
    note: "Follow the mint wave from the tongue. These taste fibers travel with a nerve that also carries touch. The taste fibers leave it where the gold paths divide.",
  },
  {
    id: "chorda",
    name: "Chorda tympani",
    color: "#92e1bb",
    note: "This branch carries taste signals from the front of the tongue. It crosses the middle ear and meets the facial nerve in the temporal bone. The short link inside the bone is illustrated.",
  },
  {
    id: "facial",
    name: "Facial nerve",
    color: "#fbd080",
    note: "Taste fibers are part of the facial nerve. Their cell bodies sit at a bend in the temporal bone, the geniculate ganglion. The same nerve also carries other signals, including those that move the face.",
  },
  {
    id: "stem",
    name: "Brainstem",
    color: "#ee968b",
    note: "The sensory fiber enters the brainstem and reaches the taste region of the solitary nucleus in the medulla. This is one early relay. The small gold region marks its approximate location.",
  },
  {
    id: "jaw",
    name: "Jaw",
    color: "#e8d5b9",
    note: "The lingual nerve runs close to the inner face of the lower jaw. Open the section to reveal the route beside the tongue.",
  },
  {
    id: "bone",
    name: "Temporal bone",
    color: "#efcaa6",
    note: "This bone surrounds part of the ear. The chorda tympani crosses the middle ear on its way between the facial and lingual nerves.",
  },
];
export function tasteRouteStudy(parent: string, target: string): Study {
  const path = unpackStudy(parent);
  const blocked = path.name === "taste-bud" && path.sample === "held";
  const site = sites.find((s) => s.id === target);
  return {
    kind: "taste-path",
    parent: path.name === "taste-bud" ? parent : "taste-bud",
    sites,
    target: site?.id ?? "",
    blocked,
    scope: "Right side · taste",
    title: site?.name ?? (blocked ? "A quiet taste fiber" : "From tongue to brainstem"),
    note:
      site?.note ??
      (blocked
        ? "The taste cell can still respond to sugar. In this example it releases no ATP, so the nerve receives no new signal."
        : "Watch where the bright wave turns away from the jaw. It passes through a nerve in the middle ear on its way to the brainstem. Sugar stays in the mouth."),
    back: "Back to taste bud",
    opening: "Open the right jaw and temporal bone",
    metrics: ["stomach"],
    replay: {
      name: "Scrub taste pathway",
      span: 10,
      start: 0.48,
      label: (t) =>
        blocked
          ? "ATP held"
          : t < 0.164
            ? "Taste bud"
            : t < 0.414
              ? "Beside the jaw"
              : t < 0.65
                ? "Middle ear"
                : t < 0.88
                  ? "Facial nerve"
                  : "Brainstem",
    },
    reading: () =>
      "An atlas of the head and a separate nerve atlas, fitted together. Nerve widths, small joins and the final relay are illustrative. This replay slows one response.",
  };
}
export function tasteRouteAt(t: number, held = false) {
  const source = tasteAt(0.64 + 0.36 * Math.min(1, t / 0.168), held);
  return {
    source,
    travel: source.nerve > 0 ? t : -1,
    activation: source.nerve,
    relay: source.nerve * Math.min(1, Math.max(0, (t - 0.894) * 13)),
  };
}
export function tasteRouteSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.12,
      name: "A taste bud",
      what: held
        ? "Sugar still reaches the taste cell. Its ATP release is held."
        : "The taste cell releases ATP onto the nerve ending in the tongue.",
    },
    {
      start: 0.164,
      at: 0.276,
      name: "Beside the jaw",
      what: held
        ? "Without ATP from this cell, this nerve fiber receives no added signal."
        : "The nerve carries electrical activity. Watch it curve around the inside of the jaw.",
    },
    {
      start: 0.414,
      at: 0.521,
      name: "Across the ear",
      what: held
        ? "The nerve takes the same path through the ear. Restore ATP to see the turn."
        : "The taste fibers turn onto the chorda tympani. Follow them into the temporal bone.",
    },
    {
      start: 0.65,
      at: 0.757,
      name: "Facial nerve",
      what: held
        ? "These other branches can still carry their own signals."
        : "The fibers continue with the facial nerve toward the brainstem.",
    },
    {
      start: 0.88,
      at: 0.954,
      name: "An early relay",
      what: held
        ? "This bite adds no response along the illustrated path."
        : "The first taste relay in the brainstem is in the medulla. Further signals can travel on to the thalamus.",
    },
  ];
}
