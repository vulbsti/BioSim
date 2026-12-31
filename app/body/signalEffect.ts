import type { Study } from "./depth";
import { uptakeStudy } from "./uptakeStudy";
import type { Moment } from "./replaySteps";
import { sampleAtSite, recruitment } from "./recruitment";
import type { Frame } from "./model";

export const effectSteps: Moment[] = [
  {
    start: 0,
    at: 0.088,
    name: "Binding",
    what: "Teal insulin binds outside the muscle cell. The two sections show the same meal. Only one receives extra insulin in blood.",
  },
  {
    start: 0.13,
    at: 0.205,
    name: "Signal inside",
    what: "The red receptor signals across the membrane. Proteins inside the muscle help release a sac carrying glucose transporters.",
  },
  {
    start: 0.24,
    at: 0.389,
    name: "Carriers rise",
    what: "Look for purple GLUT4 proteins on the rising sac. The number shown depends on how strongly the model responds to insulin.",
  },
  {
    start: 0.47,
    at: 0.685,
    name: "Surfaces join",
    what: "The sac joins the surface. Its carriers spread into the membrane, where they can take up glucose.",
  },
  {
    start: 0.752,
    at: 0.789,
    name: "At the surface",
    what: "Compare the two circled glucose rings. Is there a purple carrier at the same spot on both cells?",
  },
  {
    start: 0.829,
    at: 0.894,
    name: "Crossing",
    what: "A carrier can turn and release glucose inside. At a site with no carrier the matching glucose waits outside.",
  },
  {
    start: 0.947,
    at: 0.992,
    name: "After entry",
    what: "Compare where the two rings ended up. The muscle can store some of the glucose it takes up as glycogen.",
  },
];

export function effectStudy(parent: string, target: string, sample: string | undefined): Study {
  const d = uptakeStudy("", target);
  const ring = sampleAtSite(sample ?? "");
  return {
    ...d,
    kind: "insulin-effect",
    parent: parent === "insulin-route" ? parent : "",
    back: parent === "insulin-route" ? "Back to route" : "Back to muscle",
    title: d.target ? d.title : ring ? ring.name : "Insulin at muscle",
    effectSite: ring?.id,
    sites: d.sites.filter((s) => ["receptor", "vesicle", "carrier", "glucose"].includes(s.id)),
    note:
      d.target === "glucose"
        ? "The gold rings show matching positions. A transporter can carry glucose through the membrane. One dimmer carrier shows background uptake."
        : d.target === "carrier"
          ? "This purple protein opens outward, encloses glucose, then opens inward. Compare how many of these transporters reach the surface in each run."
          : d.target
            ? d.note
            : "Same meal, same minute. The second body also receives a fictional pulse of insulin in returning blood. Use the meal clock to change the input, then replay one response at the surface.",
    scope: "Original meal · fictional comparison",
    metrics: ["insulin", "release", "glucose", "mealMuscle"],
    reading: () =>
      "The readings here describe the original meal. Only the second section includes the extra signal. Insulin and pancreatic release are multiples of resting values. The carrier count is illustrative. This comparison cannot predict a dose or treatment response.",
    replay: {
      name: "Scrub muscle response",
      start: 0.789,
      span: 13,
      label: (t) => effectSteps.reduce((name, m) => (t >= m.start ? m.name : name), effectSteps[0].name),
    },
  };
}
export function matchingSignalNote(a: Frame, b: Frame) {
  const left = recruitment(a, 1),
    right = recruitment(b, 1);
  if (!left.sugar || !right.sugar) {
    if (a.time <= 360)
      return "No meal glucose to follow yet. Both cells start alike. Choose At peak input to see what changes.";
    return "No matching pair of rings at this minute. Try an earlier meal time or choose At peak input.";
  }
  return "";
}

export function secondMuscle(run: import("./model").Series, f: Frame) {
  const paired = run.peripheral;
  if (run.id === "meal" && paired && paired.trial === run.trial)
    return paired.frames.find((v) => v.time === f.time);
}
