import { chosenSkin } from "./skinSite";
import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { patchId, type PatchId } from "./sweatPatch";

function parts(id: PatchId): Site[] {
  const missing = id === "incomplete";
  return [
    {
      id: "duct",
      name: "Duct",
      note: "The coil sends fluid into a narrow tube with two cell layers. Look along the opening. Channels sit on the inside, pumps on the tissue side.",
    },
    {
      id: "water",
      name: "Water",
      color: "#80eafe",
      note: "Most water stays inside as salt leaves. The blue wave marks one part of the flow. This example keeps the volume constant within the duct.",
    },
    {
      id: "sodium",
      name: "Sodium",
      color: "#ffa44c",
      note: missing
        ? "Sodium was not reported here. We keep the channels and pumps visible but leave out the orange trace. Chloride cannot supply that number."
        : "Sodium enters through ENaC channels on the inside. Sodium pumps on the outside help move it back to tissue. Follow the orange marks.",
    },
    {
      id: "chloride",
      name: "Chloride",
      color: "#d4a1ff",
      note: "Violet marks chloride crossing the lining through CFTR channels. Some stays in the sweat. Its concentration comes from a separate reading.",
    },
    {
      id: "tissue",
      name: "Tissue",
      note: "The recovered ions rejoin fluid around the duct. The winding red vessel sits in this tissue. More salt can return in total even as a smaller fraction is recovered.",
    },
  ];
}
export function sweatDuctStudy(parent: string, target: string, sample?: string): Study {
  const patch = patchId(sample),
    sites = parts(patch),
    picked = sites.find((s) => s.id === target);
  const fromCoil = parent.startsWith("sweat-coil~");
  const fromSkin = !!chosenSkin(parent);
  return {
    kind: "sweat-duct",
    patch,
    parent: fromSkin || fromCoil || parent.split("~")[0] === "sweat" ? parent : "sweat~~passage",
    target: picked?.id ?? "",
    sites,
    title: picked?.name ?? "Where does salt go?",
    back: fromSkin ? "Back to skin" : fromCoil ? "Back to coil" : "Back to gland",
    opening: "Open the sweat duct",
    scope: "Fictional forearm patch",
    metrics: [],
    note:
      picked?.note ??
      (patch === "incomplete"
        ? "Only chloride and volume are available for this patch. A missing sodium result leaves the orange path unknown."
        : "As water moves right, salt returns through the wall. Compare A and B near the outlet. Which patch catches more salt in each drop?"),
    reading: () =>
      patch === "incomplete"
        ? "Missing sodium does not mean zero. This example preserves the chloride result for patch B. The whole-skin model stays separate."
        : "The patch supplies the final readings. To illustrate recovery we assume an inlet of 140 mmol/L sodium, 120 mmol/L chloride and little water transfer. Only this example changes.",
    replay: {
      name: "Sweat duct transit",
      span: 11,
      start: 0.55,
      label: (t) =>
        t < 0.19
          ? "From coil"
          : t < 0.4
            ? "Into cells"
            : t < 0.63
              ? "Through wall"
              : t < 0.83
                ? "Back to tissue"
                : "To the skin",
    },
  };
}
export function sweatDuctSteps(id: PatchId): Moment[] {
  const missing = id === "incomplete";
  return [
    {
      start: 0,
      at: 0.088,
      name: "From the coil",
      what: "The blue crest follows one portion of the fluid. The inlet values are assumed. The patch collected sweat at the other end.",
    },
    {
      start: 0.19,
      at: 0.32,
      name: "Into cells",
      what: missing
        ? "The violet marks show chloride leaving the stream. No sodium concentration was supplied."
        : "Watch orange sodium and violet chloride turn toward separate channels along the wall.",
    },
    {
      start: 0.4,
      at: 0.532,
      name: "Through the wall",
      what: "Two layers of cells carry salt outward. The fluid stays in the duct. The returning ions light up the paths through the wall.",
    },
    {
      start: 0.63,
      at: 0.736,
      name: "Back to tissue",
      what: missing
        ? "We know how much chloride the patch collected. The sodium result is still unknown."
        : "Salt returns to surrounding tissue. Compare recovered amounts in the same 15 minutes. More can return even if a smaller fraction is recovered.",
    },
    {
      start: 0.83,
      at: 0.938,
      name: "To the skin",
      what: missing
        ? "Chloride alone cannot tell us how much sodium this patch caught."
        : "Compare A and B here. The patch with more fluid also has more salt in each drop. This result applies only to the local examples.",
    },
  ];
}
