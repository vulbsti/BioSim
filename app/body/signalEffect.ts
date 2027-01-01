import { pairedStudy, type Sample } from "./pairedMeal";
import { unpackStudy, address } from "./studyAddress";
import { extraPackets } from "./isletSites";
import type { Study } from "./depth";
import { uptakeStudy } from "./uptakeStudy";
import type { Moment } from "./replaySteps";
import { sampleAtSite, recruitment } from "./recruitment";
import type { Frame } from "./model";

export const feedbackSteps: Moment[] = [
  {
    start: 0,
    at: 0.069,
    name: "Blood passes",
    what: "Compare the gold glucose in the vessel and the readings below. Beta cells respond to glucose and signals from the gut.",
  },
  {
    start: 0.165,
    at: 0.32,
    name: "Sacs approach",
    what: "Look for pale sacs moving toward the blood. Tap a beta cell to see which releases come from it.",
  },
  {
    start: 0.41,
    at: 0.515,
    name: "Fusion",
    what: "Sacs spread against the cell edge. Choose Differences to hide releases shared by the two examples.",
  },
  {
    start: 0.575,
    at: 0.66,
    name: "Insulin leaves",
    what: "Teal insulin leaves the beta cells. These are the pancreas’s own releases. The added insulin enters elsewhere.",
  },
  {
    start: 0.74,
    at: 0.85,
    name: "Into blood",
    what: "A stronger signal in blood can accompany less release from the pancreas. Compare the glucose readings at the same minute.",
  },
];

export function comparisonOrgan(name: string) {
  if (name === "insulin-feedback") return "pancreas";
  if (name === "insulin-effect" || name === "insulin-stores") return "muscle";
}
export type ResponsePair = { cell: Sample; at: number; detail: boolean };
export function withLimbs(pair?: ResponsePair) {
  return !!pair && !pair.detail && pair.cell !== "islet";
}
// The address holds the selected transporter and the paused phase of the
// parent. The islet replay and the meal clock can then move independently.
export function pairedView(from: string, other: "islet" | "reserve", phase: number) {
  const kind = other === "islet" ? "insulin-feedback" : "insulin-stores";
  return address(kind, from) + "~~at-" + Math.round(phase * 1e6);
}
export function resumePair(pair: ResponsePair, detail = pair.detail) {
  return "at-" + Math.round(pair.at * 1e6) + (detail ? "-detail" : "");
}
export function pairedOutcome(
  kind: "insulin-feedback" | "insulin-stores",
  parent: string,
  target: string,
  sample = "",
): Study | null {
  const source = unpackStudy(parent);
  if (source.name !== "insulin-effect" || (source.parent && source.parent !== "insulin-route")) return null;
  const info = /^at-(\d{1,7})(-detail)?$/.exec(sample);
  if (!info || +info[1] > 1e6) return null;
  const islet = kind === "insulin-feedback",
    cell = islet ? "islet" : "reserve";
  const detail = !!info[2];
  const base = pairedStudy(
    cell,
    !islet && detail && target !== "glycogen" && target !== "reserve" ? "" : target,
  );
  const included =
    !islet && detail
      ? ["glycogen", "reserve"]
      : islet
        ? ["beta", "granules", "insulin", "blood"]
        : ["glucose", "action", "glycogen", "reserve"];
  return {
    ...base,
    kind,
    parent,
    back: "Back to comparison",
    effect: { cell, at: +info[1] / 1e6, detail },
    title:
      base.target === "reserve"
        ? "Older chains"
        : base.target === "glycogen"
          ? "Meal sugar"
          : base.target
            ? base.title
            : islet
              ? "Insulin release"
              : detail
                ? "Glycogen"
                : "Muscle stores",
    sites: base.sites
      .filter((s) => included.includes(s.id))
      .map((s) =>
        s.id === "glycogen"
          ? { ...s, name: detail ? "Meal sugar" : "New" }
          : s.id === "reserve"
            ? { ...s, name: detail ? "Older chains" : "Earlier" }
            : s.id === "action"
              ? { ...s, name: "GLUT4" }
              : s,
      ),
    scope: "Two meal runs · fictional added input",
    metrics: ["insulin", "release", "glucose", "mealMuscle"],
    note:
      base.target === "reserve"
        ? "The muted branches represent the store already present before the meal. Hold it selected and advance meal time to see where additions appear."
        : base.target === "glycogen"
          ? "Gold marks where the two examples agree. Cyan marks extra growth in one run. The rings show portions of a store, not individual measured molecules."
          : base.targetGroup === "action"
            ? "Each gold ring lines up with a transporter site. Insulin can change how many sites receive a purple carrier."
            : base.target
              ? base.note
              : islet
                ? "Watch insulin leave the cells that make it. One body also receives a separate signal in the blood. The pancreas responds to each body's own changing glucose level."
                : "Watch the gold branches grow as meal time advances. Cyan marks what only one run has stored. A crossing is one instant. This is the amount retained from the whole meal so far.",
    reading: () =>
      islet
        ? "Teal marks releases from the pancreas. The number of releases illustrates a rate for the organ. Both rows use the same set of cells. The fictional input never appears as a packet here."
        : "The amounts cover all skeletal muscles. The shapes illustrate storage at five sites. Earlier stores and meal glucose use different magnifications.",
    replay: islet
      ? {
          name: "Scrub paired release",
          start: 0.56,
          span: 9.2,
          label: (t) =>
            feedbackSteps.reduce((name, m) => (t >= m.start ? m.name : name), feedbackSteps[0].name),
        }
      : undefined,
  };
}
export function matchedRelease(a: Frame, b: Frame, d: Study) {
  const left = extraPackets(a.release, b.release, d.target),
    right = extraPackets(b.release, a.release, d.target);
  if (!d.effect?.detail) return "";
  if (!left && !right)
    return "No unmatched releases in this sample. Switch back to All releases or move the meal clock.";
  return "Only releases left after matching the two samples are visible. The counts illustrate the difference in pancreatic release.";
}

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
    effect: { cell: "uptake", at: 0, detail: !!ring },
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

export function secondResponse(run: import("./model").Series, f: Frame) {
  const paired = run.peripheral;
  if (run.id === "meal" && paired && paired.trial === run.trial)
    return paired.frames.find((v) => v.time === f.time);
}
