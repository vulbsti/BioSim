import type { Study, Site } from "./depth";
import { display } from "./model";
import type { Pace } from "./walking";

const sites: Site[] = [
  {
    id: "quad",
    name: "Outer thigh",
    note: "Vastus lateralis helps control knee bending as the foot takes weight. Look for its signal just after the heel lands.",
  },
  {
    id: "calf",
    name: "Calf",
    note: "The outer head of gastrocnemius pulls on the heel through the Achilles tendon. Look for the rise before the foot leaves the ground.",
  },
  {
    id: "shin",
    name: "Shin",
    note: "Tibialis anterior lifts the front of the foot in swing and helps lower it after heel contact. Compare landing with push-off.",
  },
  {
    id: "hamstring",
    name: "Back thigh",
    note: "Biceps femoris helps slow the swinging leg before the heel lands. Its surface signal is shown on the long head.",
  },
];
export function walkingStudy(parent: string, target: string, sample: string | undefined): Study {
  const pace: Pace = sample === "2" ? 2 : sample === "3" ? 3 : 4;
  const picked = sites.find((s) => s.id === target);
  return {
    kind: "stride",
    pace,
    parent: parent || "activity",
    target: picked?.id ?? "",
    sites,
    title: picked?.name ?? "What powers a step?",
    back: parent === "body" ? "Back to body" : "Back to muscles",
    note:
      picked?.note ??
      "Amber follows measured muscle signals during one reference stride. Choose a muscle and scrub the step. The left leg mirrors the right, half a stride later.",
    metrics: ["muscleUse", "muscleFlow", "heartRate"],
    scope: "All skeletal muscles",
    reading: (f) =>
      f.exercise > 0
        ? "Pace selects recordings. Each line shows one muscle’s signal over a stride on its own scale. Effort changes the body’s oxygen demand."
        : "Exercise has stopped. Muscle flow is " +
          display(f, "muscleFlow") +
          " L/min. Return to the first 20 minutes to inspect a step.",
  };
}
