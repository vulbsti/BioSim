import type { Study, Site } from "./depth";
import { address, unpackStudy } from "./studyAddress";
import { cameraOrbit } from "./beat";

// The molecular example has its own clock. Keep the brush that opened it
// in the parent address so a direct link also returns to the held cell.
export function brushEntry(
  view: string,
  phase: number,
  close: boolean | "cell",
  orbit?: string | null,
  wall = false,
) {
  const pose = cameraOrbit(orbit ?? null);
  return address(
    "brush",
    view +
      "~entry-" +
      (wall ? "wall-" : "") +
      (close === "cell" ? "fixed-" : close ? "cell-" : "whole-") +
      Math.round(phase * 1e7) +
      (pose ? "_" + pose.join(",") : ""),
  );
}
export function heldBrush(parent: string) {
  const stop = /~entry-(?:wall-)?(cell|whole|fixed)-(\d{1,8})(?:_([\d.e,+-]{1,130}))?$/.exec(parent);
  if (!stop || Number(stop[2]) > 1e7) return;
  const view = parent.slice(0, stop.index);
  const { name, target, sample } = unpackStudy(view);
  const wall = stop[0].startsWith("~entry-wall-");
  if (wall && name !== "tunnel") return;
  if (stop[1] === "fixed" && name !== "villus") return;
  // Only these three study kinds can be parents. The study reader
  // checks the villus and the held wave against the active scenario.
  const atBrush =
    (name === "villus" && target === "brush" && sample === "glucose") ||
    (name === "tunnel" && sample === "glucose-brush") ||
    (name === "bend" && /^glucose-\d{1,7}-brush$/.test(sample ?? ""));
  if (!atBrush) return;
  return {
    view,
    ...(wall && { wall: true }),
    phase: Number(stop[2]) / 1e7,
    close: stop[1] !== "whole",
    ...(stop[1] === "fixed" && { framed: true }),
    pose: cameraOrbit(stop[3] ?? null),
  };
}

export function brushStudy(parent: string, target: string, blocked: boolean): Study {
  const list: (Site & { at: number })[] = [
    {
      id: "maltase",
      name: "Maltase",
      color: "#8a98fb",
      at: 0.2,
      note: "Part of a digestive enzyme anchored at the intestinal surface cuts maltose into two glucose units. This last step uses water, omitted here.",
    },
    {
      id: "glucose",
      name: "Glucose",
      color: "#ffb147",
      at: 0.61,
      note: "Track the gold ring. Once free of its partner, it can share a transporter with sodium. After entry it is inside a cell. There is another membrane on the way to blood.",
    },
    {
      id: "second",
      name: "Other half",
      color: "#ff905a",
      at: 0.38,
      note: "The orange ring is also glucose. It remains outside during this example of a single transport cycle.",
    },
    {
      id: "salt",
      name: "Sodium",
      color: "#85e2ff",
      at: 0.46,
      note: "Two sodium ions enter with one glucose. Their inward drive depends on the sodium gradient. A pump on the blood-facing side of this cell helps maintain it by using ATP.",
    },
    {
      id: "carrier",
      name: "SGLT1",
      color: "#63cdbc",
      at: 0.67,
      note: "This membrane protein alternates which side can reach the binding pocket. It uses sodium moving down its gradient to bring glucose into the cell.",
    },
    {
      id: "doors",
      name: "Gates",
      color: "#bc99e6",
      at: 0.71,
      note: "Two groups of amino acids block or uncover the pocket. Green indicates the more open side. Violet indicates closure. The markers move with the protein.",
    },
    {
      id: "membrane",
      name: "Cell surface",
      color: "#e2a085",
      at: 0.93,
      note: "The meal is above this membrane. The cell interior is below. Each cell carries many tiny projections called microvilli, with digestive enzymes and transporters on their surface.",
    },
  ];
  const sites = list.filter((s) => s.id !== "salt" || !blocked);
  const site = sites.find((s) => s.id === target);
  return {
    kind: "brush",
    parent: parent || "villus~passage~brush",
    target: site?.id ?? "",
    sites,
    blocked,
    title: site?.name ?? (blocked ? "Free sugar stays outside" : "How sugar gets inside"),
    note:
      site?.note ??
      (blocked
        ? "Maltase can still cut the pair. Look below the cell surface. Without sodium outside, this transporter delivers no glucose."
        : "A final cut releases two glucose units. Follow just the gold one through the green carrier into the cell. Try removing sodium at the same step."),
    scope: "One intestinal cell",
    back: heldBrush(parent)?.close
      ? "Back to cell"
      : parent.startsWith("pan-amylase")
        ? "Back to amylase"
        : "Back to villus",
    metrics: ["absorption", "gut"],
    opening: "Open carrier",
    replay: {
      name: "Scrub glucose entry",
      start: 0.15,
      moment: site?.at,
      span: 14.2,
      label: (t) =>
        t < 0.21
          ? "Maltose"
          : t < 0.43
            ? "Two free"
            : blocked
              ? "Outside"
              : t < 0.6
                ? "Loading"
                : t < 0.74
                  ? "Enclosed"
                  : t < 0.89
                    ? "Opening"
                    : "One inside",
    },
    reading: () =>
      "One enlarged event on a microvillus. The local sodium comparison leaves the whole meal unchanged. Glucose and sodium are enlarged relative to the proteins.",
  };
}
