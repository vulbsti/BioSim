import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";

const parts: Site[] = [
  {
    id: "nerve",
    name: "Nerve",
    color: "#f7b954",
    note: "An ending of a sympathetic nerve lies beside this coil. Watch a wave reach the swelling and a packet open toward the gland.",
  },
  {
    id: "ach",
    name: "Signal",
    color: "#ffd568",
    note: "Gold marks acetylcholine released by the nerve. It reaches muscarinic receptors on the outer side of the gland cell. It stays outside the cell.",
  },
  {
    id: "cell",
    name: "Clear cell",
    note: "The pale cells help make the watery part of sweat. They move salts toward the cavity in the centre of the coil. The darker cells beside them have a different appearance.",
  },
  {
    id: "calcium",
    name: "Calcium",
    color: "#b2fa75",
    note: "The receptor can trigger calcium release inside a clear cell. Green marks this signal spreading from internal stores. It helps open chloride channels.",
  },
  {
    id: "chloride",
    name: "Chloride",
    color: "#caadff",
    note: "Chloride leaves the cell through channels facing the cavity. Its movement favors sodium entry between cells. These paths are enlarged.",
  },
  {
    id: "sodium",
    name: "Sodium",
    color: "#ff9c57",
    note: "Sodium crosses through the narrow junction between neighboring cells. The two ions together draw water into the cavity.",
  },
  {
    id: "water",
    name: "Water",
    color: "#73eaff",
    note: "Water follows the salt movement by osmosis. The highlighted stream joins fluid already in the coil. The duct takes back some salt on the way to the skin.",
  },
];
export function coilStudy(parent: string, target: string, off: boolean): Study {
  const site = parts.find((s) => s.id === target);
  return {
    kind: "sweat-coil",
    parent: parent.split("~")[0] === "sweat" ? parent : "sweat~~coil",
    back: "Back to gland",
    target: site?.id ?? "",
    sites: parts,
    blocked: off,
    title: site?.name ?? "How sweat forms",
    note:
      site?.note ??
      (off
        ? "The nerve still sends its message. The clear cell cannot respond here. Compare the salt crossing and the new stream of sweat."
        : "Watch the nerve above the coil. Its signal changes the cell below it. Follow the salt and then the water as fresh sweat joins the fluid inside."),
    scope: "Whole skin · background",
    metrics: ["sweat", "cooling", "saltSweat"],
    reading: (f) =>
      "Whole skin produces " +
      f.sweat.toFixed(2) +
      " mL/min. This sets the background flow. The switch changes one response in this enlarged example.",
    replay: {
      name: "Sweat formation",
      start: 0.57,
      span: 12,
      label: (t) =>
        t < 0.12
          ? "At the nerve"
          : t < 0.285
            ? "Release"
            : off
              ? "No response"
              : t < 0.452
                ? "Calcium"
                : t < 0.59
                  ? "Chloride"
                  : t < 0.7
                    ? "Sodium"
                    : t < 0.86
                      ? "Water"
                      : "Into the duct",
    },
  };
}
export function coilSteps(off: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.067,
      name: "Nerve fires",
      what: "An impulse arrives at a swelling along a sympathetic fibre beside the secretory coil.",
    },
    {
      start: 0.12,
      at: 0.204,
      name: "Message crosses",
      what: "A packet releases acetylcholine. Follow the gold signal to the receiving surface of the cell.",
    },
    {
      start: 0.285,
      at: 0.375,
      name: off ? "Receiver held" : "Calcium rises",
      what: off
        ? "The same release reaches a silent receiver. No green wave spreads inside the cell."
        : "Calcium is released from storage inside the cell. The green signal spreads toward the fluid side.",
    },
    {
      start: 0.452,
      at: 0.545,
      name: off ? "Channels stay shut" : "Chloride crosses",
      what: off
        ? "This burst opens no chloride channels. The other cells can still contribute."
        : "Chloride moves out through channels facing the cavity of the coil. Look for the violet trail.",
    },
    {
      start: 0.59,
      at: 0.652,
      name: off ? "No extra salt" : "Sodium follows",
      what: off
        ? "This cell has added no driving force for sodium movement."
        : "Sodium takes a different route, between cells. Follow the orange trace on the right side of the clear cell.",
    },
    {
      start: 0.7,
      at: 0.789,
      name: off ? "No extra stream" : "Water follows",
      what: off
        ? "No new water is drawn in by this response. Fluid from elsewhere still moves."
        : "Salt draws water into the cavity. Blue highlights the new fluid joining the flow.",
    },
    {
      start: 0.86,
      at: 0.914,
      name: "Toward the duct",
      what: off
        ? "Restore the response at this same instant to see what the burst contributed."
        : "Fluid continues along the coil. In the duct, some salt will return to tissue before the sweat reaches the pore.",
    },
  ];
}
