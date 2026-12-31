import { unpackStudy } from "./studyAddress";
import { drainageOrigin } from "./renalDrain";
import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";
export const ureterSites: Site[] = [
  {
    id: "muscle",
    name: "Muscle",
    note: "A band of smooth muscle tightens just behind the fluid. This traveling squeeze is called peristalsis.",
  },
  {
    id: "lining",
    name: "Lining",
    note: "The pale inner lining folds when the passage is narrow. The folds flatten where fluid stretches the wall.",
  },
  {
    id: "urine",
    name: "Urine",
    color: "#ffd05c",
    trace: "urine",
    note: "This amber pocket represents urine already made by a kidney. The tube carries it to the bladder. The experiment rate combines both kidneys.",
  },
];
// Only a visit that started on a known side can identify one inlet.
// An unlocated example section still leads to the pair.
export function ureterDestination(scene: Study) {
  const source = unpackStudy(scene.parent);
  const located =
    (source.name === "kidney" && source.sample === "drain" && drainageOrigin(source.parent).located) ||
    scene.parent.startsWith("surface~ureter-") ||
    /^kidney~surface!(?:kidney|renalA|renalV|ureter)-(?:left|right)(?:!activity)?(?:~|$)/.test(scene.parent);
  return located && scene.kidneySide ? scene.kidneySide + "-inlet" : "ureters";
}
// Keep the two return clocks separate. The local muscle wave does
// not set the timing of either bladder jet or the volume stored.
export function upstreamUrine(scene: Study | null) {
  const ureter = scene?.kind === "reservoir" && scene.parent.startsWith("ureter~") ? scene.parent : undefined;
  const section = ureter ? unpackStudy(ureter).parent : scene?.kind === "ureter" ? scene.parent : "";
  const kidney =
    section.startsWith("kidney~") && unpackStudy(section).sample === "drain" ? section : undefined;
  return { ureter, kidney };
}
export function ureterStudy(parent: string, target: string, hold: boolean): Study {
  const inlet =
    parent.endsWith("-inlet") && ["reservoir", "surface", "activity"].includes(parent.split("~")[0]);
  const whole = /^surface~ureter-(?:left|right)(?:~activity)?$/.test(parent);
  const from = whole || inlet || parent.split("~")[0] === "kidney" ? parent : "kidney~~ureter";
  const side = (inlet ? from.endsWith("right-inlet") : from.includes("-right")) ? "right" : "left",
    site = ureterSites.find((s) => s.id === target);
  return {
    kind: "ureter",
    kidneySide: side,
    parent: from,
    target: site?.id ?? "",
    title: site?.name ?? "What pushes urine?",
    sites: ureterSites,
    scope: "Both kidneys",
    metrics: ["urine", "bladder"],
    opening: "Open ureter wall",
    back: whole ? "Back to kidneys" : inlet ? "Back to bladder" : "Back to kidney",
    blocked: hold,
    note:
      site?.note ??
      (hold
        ? "Here the wall stays relaxed. The pocket enters but loses its push. This local example sets aside gravity and other pressure differences."
        : "Follow the amber pocket from left to right. The wall squeezes behind it and opens ahead. Try the same moment without the squeeze."),
    reading: (f) =>
      display(f, "urine") +
      " mL/min from both kidneys. This enlarged piece of the " +
      side +
      " ureter shows one illustrative wave. Holding it leaves body totals unchanged.",
    replay: {
      name: "Ureter wave",
      span: 9.2,
      start: 0.54,
      label: (t) =>
        t < 0.19
          ? "From kidney"
          : hold
            ? "Wall held"
            : t < 0.38
              ? "Tightening"
              : t < 0.72
                ? "Moving"
                : t < 0.88
                  ? "Passing"
                  : "Onward",
    },
  };
}
export function ureterSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.14,
      name: "From the kidney",
      what: "A small pocket of urine arrives from the collecting funnel. Look at the narrow folds ahead of it.",
    },
    {
      start: 0.19,
      at: 0.31,
      name: held ? "Relaxed" : "Behind the fluid",
      what: held
        ? "The muscle stays relaxed after the pocket enters."
        : "Watch the ring of muscle tighten behind the pocket. This closes the passage on the kidney side.",
    },
    {
      start: 0.38,
      at: 0.546,
      name: held ? "No push" : "The wave travels",
      what: held
        ? "With no other force in this illustration, the pocket stays near the entrance. Restore the wave at this same instant."
        : "As the contraction moves, the lining unfolds around the amber pocket. Slide the wall closed to see the swelling from outside.",
    },
    {
      start: 0.72,
      at: 0.806,
      name: "After the wave",
      what: held
        ? "The pocket still stretches the lining near the entrance."
        : "The tube narrows behind the pocket as the lining settles back into folds.",
    },
    {
      start: 0.88,
      at: 0.933,
      name: "Toward the bladder",
      what: held
        ? "This switch isolates one local motion. The body clock and urine production are unchanged."
        : "The pocket leaves this section. Follow it toward the bladder, where urine accumulates between trips to the toilet.",
    },
  ];
}
