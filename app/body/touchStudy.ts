import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { across, touchSignal, type Hand } from "./touchSignal";
export function touchStudy(parent: string, target: string, sample?: string): Study {
  const hand: Hand = sample?.startsWith("right") ? "right" : "left",
    other = across(hand);
  const held = sample?.endsWith("-held") ?? false;
  const sites: Site[] = [
    {
      id: "finger",
      name: "Index finger",
      color: "#ffbb6a",
      note: "A touch bends the skin. A sensory ending turns that movement into electrical activity. The two small branches join a nerve in the hand.",
    },
    {
      id: "median",
      name: "Median nerve",
      color: "#f4c470",
      note: "This nerve passes through a narrow space at the wrist. Stop the signal here, then check whether it reaches the brain.",
    },
    {
      id: "plexus",
      name: "Shoulder",
      color: "#ffe5b3",
      note: "Nerve fibres regroup above the arm in the brachial plexus. Follow one sensory fibre toward the neck. It has yet to hand the message to another cell.",
    },
    {
      id: "cord",
      name: "Spinal cord",
      color: "#5ee7dc",
      note:
        "The incoming fibre runs up the back of the spinal cord on the " +
        hand +
        " side. The fine touch pathway from the hand uses the cuneate fasciculus.",
    },
    {
      id: "crossing",
      name: "Medulla",
      color: "#bbabff",
      note:
        "The signal passes to another cell in the cuneate nucleus, low in the brainstem. The new fibre curves across to the " +
        other +
        " side.",
    },
    {
      id: "relay",
      name: "Thalamus",
      color: "#c4a9fa",
      note: "A relay in the thalamus receives the crossed signal. From here a third cell sends it to a fold near the top of the brain.",
    },
    {
      id: "cortex",
      name: "Touch cortex",
      color: "#ff9c8a",
      note:
        "On the " +
        other +
        " side of the brain, a region of the postcentral gyrus receives input from the " +
        hand +
        " hand. The bright patch illustrates the approximate location.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "touch",
    parent,
    target: site?.id ?? "",
    hand,
    blocked: held,
    sites,
    scope: "Slowed illustration",
    back: parent.startsWith("nerves~") ? "Back to nerves" : "Back to brain",
    metrics: ["brainFlow"],
    title: site?.name ?? "Which side feels touch?",
    note:
      site?.note ??
      (held
        ? "The fingertip still sends a signal. It stops at the wrist in this example. Let it through and watch what changes in the brain."
        : "Watch one touch on the " +
          hand +
          " index finger. The impulse travels along nerves, crosses low in the brainstem and reaches the " +
          other +
          " side of the brain. Try the other hand."),
    reading: () =>
      "Color lingers along the route reached. Fine fibres are enlarged. The right arm mirrors the left. Paths within the cord and brain are illustrated.",
    replay: {
      name: "Touch signal",
      span: 11.4,
      start: 0.93,
      label: (t) => {
        const s = touchSignal(t, hand, held);
        return s.stopped
          ? "Stopped at wrist"
          : s.cortex
            ? other + " cortex"
            : s.thalamus
              ? "Thalamus"
              : s.crossed
                ? "Crossed"
                : s.medulla
                  ? "Medulla"
                  : t > 0.475
                    ? "Cord"
                    : t > 0.394
                      ? "Shoulder"
                      : t > 0.17
                        ? "Median nerve"
                        : hand + " finger";
      },
    },
  };
}
export function touchSteps(hand: Hand, held: boolean): Moment[] {
  const other = across(hand);
  return [
    {
      start: 0,
      at: 0.085,
      name: "Touch the " + hand + " finger",
      what: "Pressure deforms the skin. An electrical signal starts in a sensory nerve.",
    },
    {
      start: 0.17,
      at: 0.295,
      name: held ? "Stopped at the wrist" : "Through the wrist",
      what: held
        ? "The ending still responds. With this route interrupted, nothing goes farther up the arm."
        : "The signal travels along a fibre of the median nerve from hand to arm.",
    },
    {
      start: 0.394,
      at: 0.435,
      name: "A network at the shoulder",
      what: held
        ? "The wrist interruption keeps this signal from the shoulder."
        : "Fibres group and separate in the brachial plexus. This example follows one branch to the neck.",
    },
    {
      start: 0.475,
      at: 0.536,
      name: "Up the " + hand + " side",
      what: held
        ? "The spinal cord receives no message along this route."
        : "The fibre ascends on the same side as the finger. Try the Crossing view to watch the next handoff.",
    },
    {
      start: 0.586,
      at: 0.664,
      name: "Change sides",
      what: held
        ? "With no input, the next cell in the medulla has nothing to send."
        : "A second cell takes over in the medulla. Its fibre crosses the midline and rises on the " +
          other +
          " side.",
    },
    {
      start: 0.757,
      at: 0.81,
      name: "Relay in the thalamus",
      what: held
        ? "The interruption at the wrist also prevents this relay from responding."
        : "One more cell takes the signal from the thalamus to the outer folds of the brain.",
    },
    {
      start: 0.895,
      at: 0.96,
      name: held ? "No arrival" : "The " + other + " cortex",
      what: held
        ? "Let the signal through at the same moment. Look for the fold that responds."
        : "A region on the " +
          other +
          " side responds to the " +
          hand +
          " finger. Switch hands here to compare.",
    },
  ];
}
