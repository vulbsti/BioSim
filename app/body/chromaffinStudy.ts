import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

const places: Site[] = [
  {
    id: "nerve",
    name: "Nerve",
    color: "#d79bdf",
    note: "A sympathetic nerve ending sits close to this adrenal cell. As an impulse arrives, the nerve releases a chemical messenger across the narrow gap.",
  },
  {
    id: "ach",
    name: "Messenger",
    color: "#9ae9ac",
    note: "Green marks acetylcholine. It binds receptors on the receiving cell and helps start an electrical response. This is one way the adrenal medulla is stimulated.",
  },
  {
    id: "membrane",
    name: "Membrane",
    color: "#8dc5ed",
    note: "The boundary of the cell carries an electrical change away from the receptors. Watch the bright rim reach the lower surface.",
  },
  {
    id: "cell",
    name: "Cell",
    color: "#d58267",
    note: "This chromaffin cell in the adrenal medulla stores adrenaline in membrane-bound granules. The purple structure contains the nucleus.",
  },
  {
    id: "calcium",
    name: "Calcium",
    color: "#5bf6f6",
    note: "The electrical response opens channels. Calcium enters the cell from outside. Stop its entry and look for the granule that stays closed.",
  },
  {
    id: "vesicle",
    name: "Granule",
    color: "#83b7d8",
    note: "With calcium, the membrane around a stored packet can fuse with the cell surface. The two openings become one. Magnify Release to see the pore.",
  },
  {
    id: "hormone",
    name: "Adrenaline",
    color: "#ffc661",
    trace: "adrenaline",
    note: "Gold marks adrenaline. It leaves the cell through the fusion pore, spreads between cells and enters a nearby capillary. It travels dissolved in plasma.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#e45d59",
    trace: "adrenaline",
    note: "Red cells pass through the capillary. Look for the gold cloud spreading alongside them. The blood level is the mixed arterial signal in the body.",
  },
];
export function chromaffinStudy(parent: string, target: string, blocked: boolean): Study {
  const site = places.find((s) => s.id === target);
  return {
    kind: "chromaffin",
    parent: parent || "adrenal~~core",
    sites: places,
    target: site?.id ?? "",
    blocked,
    title: site?.name ?? (blocked ? "Calcium stays out" : "One nerve impulse"),
    note:
      site?.note ??
      (blocked
        ? "The nerve can still release its messenger. Check the lower surface of the cell. The gold packet stays inside."
        : "Follow the green signal at the top. Blue calcium enters below. Watch the cell open a packet and release adrenaline into the blood."),
    scope: "One chromaffin cell",
    back: "Back to adrenal",
    metrics: ["epinephrineRelease", "adrenaline", "heartRate"],
    replay: {
      name: "Adrenaline secretion",
      span: 11,
      start: 0.26,
      label: (t) =>
        t < 0.18
          ? "Nerve fires"
          : t < 0.31
            ? "Signal spreads"
            : blocked
              ? "No fusion"
              : t < 0.45
                ? "Calcium enters"
                : t < 0.554
                  ? "Granule docks"
                  : t < 0.73
                    ? "Pore opens"
                    : "Into plasma",
    },
    reading: () =>
      "One enlarged, slowed release. Blocking calcium here leaves the experiment and the whole-body readings unchanged.",
  };
}
export function impulseSteps(blocked: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.127,
      name: "Contact the cell",
      what: "The nerve releases acetylcholine. Watch it reach the green receptors.",
    },
    {
      start: 0.169,
      at: 0.243,
      name: "Spread the signal",
      what: "An electrical change spreads along the membrane from the top toward the base.",
    },
    ...(blocked
      ? [
          {
            start: 0.305,
            at: 0.412,
            name: "Stop calcium",
            what: "Blue stays outside even after the electrical signal arrives.",
          },
          {
            start: 0.53,
            at: 0.785,
            name: "Keep the granule shut",
            what: "The granule never fuses. Allow calcium at this same step and compare the capillary.",
          },
        ]
      : [
          {
            start: 0.305,
            at: 0.406,
            name: "Let calcium enter",
            what: "Blue calcium crosses the open channels and helps trigger secretion.",
          },
          {
            start: 0.458,
            at: 0.542,
            name: "Meet the membrane",
            what: "Look at the membrane around the gold granule. It has reached the cell surface.",
          },
          {
            start: 0.554,
            at: 0.693,
            name: "Open a pore",
            what: "The two membranes fuse. The granule releases its contents.",
          },
          {
            start: 0.73,
            at: 0.826,
            name: "Leave in plasma",
            what: "The signal spreads into the capillary. The red cells pass through the same blood.",
          },
        ]),
  ];
}
