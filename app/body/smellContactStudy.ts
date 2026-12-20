import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { unpackStudy } from "./studyAddress";
import { relayStudy } from "./olfactoryRelayStudy";

const sites: Site[] = [
  {
    id: "ending",
    name: "Ending",
    color: "#7acbb1",
    note: "Below the gap is the tip of a sensory fiber from the nose. Electrical activity arriving here can open calcium channels.",
  },
  {
    id: "calcium",
    name: "Calcium",
    color: "#b2b0fc",
    note: "Calcium ions enter through channels on the lower side of the gap. The rise in calcium helps a small packet fuse with the cell surface.",
  },
  {
    id: "sac",
    name: "Vesicle",
    color: "#99ede0",
    note: "This packet contains glutamate. Follow its rim as it joins the cell surface. An opening forms and the contents can escape.",
  },
  {
    id: "glutamate",
    name: "Glutamate",
    color: "#fff2b6",
    note: "These pale shapes stand for a few molecules of glutamate. Some reach receptors. Others spread away in the gap between cells.",
  },
  {
    id: "gate",
    name: "Receptor",
    color: "#ff965c",
    note: "When glutamate binds to these receptors, channels can open. The gold movement through the membrane represents a net inward current of positive ions.",
  },
  {
    id: "branch",
    name: "Branch",
    color: "#ebb16a",
    note: "The cell above the gap is a branch of the mitral cell. Activity from many endings can add up to drive a new signal in its axon.",
  },
];
export function contactStudy(parent: string, target: string, held: boolean): Study {
  const a = unpackStudy(parent);
  const valid = a.name === "smell-relay";
  const blocked = valid && !!relayStudy(a.parent, a.target).blocked;
  const site = sites.find((s) => s.id === target);
  return {
    kind: "smell-contact",
    parent: valid ? parent : "smell-relay",
    target: site?.id ?? "",
    sites,
    blocked,
    held,
    scope: "One synapse · enlarged",
    title: site?.name ?? (blocked ? "No incoming pulse" : held ? "One vesicle held" : "Between two cells"),
    note:
      site?.note ??
      (blocked
        ? "The pinched nose prevents this bite from adding a signal. Open it to restore the pulse."
        : held
          ? "Calcium still enters below. This packet stays shut and cannot excite the branch above it. The other endings are unchanged."
          : "Follow the packet below. It opens into the gap. The pale molecules reach the orange gates above. Other ions pass through those gates."),
    back: "Back to relay",
    opening: "Open the synaptic vesicle",
    metrics: ["stomach"],
    replay: {
      name: "Scrub synaptic release",
      span: 9,
      start: 0.556,
      label: (t) =>
        blocked
          ? "Nose pinched"
          : t < 0.223
            ? "Calcium enters"
            : held
              ? "Packet held"
              : t < 0.403
                ? "Fusion"
                : t < 0.634
                  ? "Across the gap"
                  : "Ion current",
    },
    reading: () =>
      "Slowed and enlarged. Hold packet affects this vesicle alone. Molecular shapes, counts and spacing are illustrative.",
  };
}
export function contactSteps(blocked: boolean, held: boolean): Moment[] {
  const quiet = blocked ? "This breath adds no signal. Open the nose and replay the same moment." : "";
  return [
    {
      start: 0,
      at: 0.19,
      name: "Calcium enters",
      what: quiet || "A pulse arrives below. Purple channels open and calcium enters the ending.",
    },
    {
      start: 0.223,
      at: 0.346,
      name: held ? "Packet held" : "Packet opens",
      what:
        quiet ||
        (held
          ? "Calcium enters. This vesicle stays separate."
          : "The vesicle joins the surface of the nerve ending, opening a pore."),
    },
    {
      start: 0.403,
      at: 0.556,
      name: "Across the gap",
      what:
        quiet ||
        (held
          ? "The pale glutamate stays inside the packet."
          : "Glutamate escapes through the opening. Watch it spread up to the orange receptors."),
    },
    {
      start: 0.634,
      at: 0.771,
      name: "Receiving branch",
      what:
        quiet ||
        (held
          ? "The gates above stay closed. Release the packet to compare."
          : "Some receptors bind glutamate and open. Positive ions enter the branch above."),
    },
  ];
}
