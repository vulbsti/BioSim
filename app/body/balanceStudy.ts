import { readTurn, turnAt, angleLabel, type Turn } from "../simulation/headTurn";
import type { Moment } from "./replaySteps";
import type { Site, Study } from "./depth";
const sites: Site[] = [
  {
    id: "skull",
    name: "Skull",
    note: "The inner ears turn with the skull. The eyes can rotate inside their sockets. The roof of the skull is faded so you can see the structures below it.",
  },
  {
    id: "right",
    name: "Right ear",
    color: "#91e8d5",
    note: "Looking at the face, you see the person’s right ear on your left. Its signal increases in a right turn. The partner on the other side responds less.",
  },
  {
    id: "left",
    name: "Left ear",
    color: "#91e8d5",
    note: "Looking at the face, the person’s left ear is on your right. A brief left turn increases the signal from this horizontal canal and reduces it on the right.",
  },
  {
    id: "relay",
    name: "Brainstem",
    color: "#efc775",
    note: "Signals from the two ears reach the brainstem. For a left turn it activates the right eye’s outer muscle and the left eye’s inner muscle. The gold paths illustrate that circuit.",
  },
  {
    id: "rectus",
    name: "Eye muscles",
    color: "#ff9079",
    note: "Two muscles pull the eyes in the same direction. The lateral rectus pulls away from the nose. The medial rectus pulls toward it. Watch which pair brightens.",
  },
  {
    id: "eyes",
    name: "Eyes",
    color: "#8bcbe7",
    note: "The eyes counter the head turn to hold a distant point in view. Halve that response and watch the sight move off target before a quick correction.",
  },
];
export function balanceStudy(parent: string, target: string, mode?: string): Study {
  const turn = readTurn(mode),
    site = sites.find((s) => s.id === target);
  return {
    kind: "balance",
    parent,
    turn,
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "Why does the world stay still?",
    note:
      site?.note ??
      "As the head turns, the eyes turn the other way. Watch the ring track a fixed dot. Try half the response to see the target slip away.",
    scope: "Illustrated balance reflex",
    metrics: ["brainFlow"],
    back: parent.startsWith("ear")
      ? "Back to hearing"
      : parent.startsWith("eyes")
        ? "Back to pupils"
        : "Back to brain",
    reading: () =>
      "This is the vestibulo-ocular reflex. Left and right refer to the person. Both inner ears are enlarged. The replay slows one turn and the correction.",
    replay: {
      name: "Head turn",
      span: 7.8,
      start: 0.36,
      label: (t) => {
        const v = turnAt(t, turn);
        if (t < 0.1) return "Eyes on target";
        if (t < 0.62) return "Head · " + angleLabel(v.head);
        if (turn.reduced && t < 0.89) return "Off by " + Math.abs(v.aim).toFixed(1) + "°";
        return "Gaze on target";
      },
    },
  };
}
export function turnSteps({ left, reduced }: Turn): Moment[] {
  const toward = left ? "left" : "right",
    away = left ? "right" : "left";
  return [
    {
      start: 0,
      at: 0.04,
      name: "Fix your gaze",
      what: "Both ears send a resting signal. The ring shows where the eyes point. The gold target stays still.",
    },
    {
      start: 0.1,
      at: 0.24,
      name: "Turn " + toward,
      what:
        "Fluid lags behind the turning head. The " +
        toward +
        " horizontal canal signals more strongly than its partner.",
    },
    {
      start: 0.283,
      at: 0.39,
      name: "Eyes move " + away,
      what:
        "A brainstem circuit recruits the " + away + " outer eye muscle and the " + toward + " inner one.",
    },
    {
      start: 0.59,
      at: 0.66,
      name: reduced ? "Miss the target" : "Hold the target",
      what: reduced
        ? "The head has turned 18°. The eyes have countered only 9°. Compare Full response at this instant."
        : "The eyes compensate for all 18°. Switch to Half response and watch the ring leave the central dot.",
    },
    {
      start: 0.73,
      at: 0.82,
      name: reduced ? "Catch up" : "Stay aligned",
      what: reduced
        ? "A quick correcting eye movement, or saccade, returns the target to the centre of vision."
        : "The head stays turned. The eyes hold their new angle and the target remains centred.",
    },
  ];
}
