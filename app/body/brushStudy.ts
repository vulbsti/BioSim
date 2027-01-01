import type { Moment } from "./replaySteps";
import type { Study, Site } from "./depth";
import { address, unpackStudy } from "./studyAddress";
import { cameraOrbit } from "./beat";

// The molecular example has its own clock. Keep the cell face that opened it
// in the parent address so a direct link also returns to the held cell.
export function brushEntry(
  view: string,
  phase: number,
  close: boolean | "cell",
  orbit?: string | null,
  wall = false,
  exit = false,
) {
  const pair = !exit && unpackStudy(view).sample?.split("-")[0] === "amino";
  return address(
    exit ? "glut2" : pair ? "pept1" : "brush",
    view +
      (exit ? "~exit-" : pair ? "~pair-" : "~entry-") +
      (wall ? "wall-" : "") +
      cellPosition(phase, close, orbit),
  );
}
function cellPosition(phase: number, close: boolean | "cell", orbit?: string | null) {
  const pose = cameraOrbit(orbit ?? null);
  return (
    (close === "cell" ? "fixed-" : close ? "cell-" : "whole-") +
    Math.round(phase * 1e7) +
    (pose ? "_" + pose.join(",") : "")
  );
}

// A motor has a separate replay. Preserve the angle and sample in
// its parent so that a saved motor view can return to the same cell.
export function villusFold(view: string, phase: number, close: boolean | "cell", orbit?: string | null) {
  return address("crista", view + "~power-" + cellPosition(phase, close, orbit));
}

export function heldFold(parent: string) {
  const stop = /~power-(cell|whole|fixed)-(\d{1,8})(?:_([\d.e,+-]{1,130}))?$/.exec(parent);
  if (!stop || Number(stop[2]) > 1e7) return;
  const view = parent.slice(0, stop.index),
    { name, target, sample, parent: wall } = unpackStudy(view);
  if (
    name !== "villus" ||
    target !== "mitochondria" ||
    (sample !== "glucose" && sample !== "amino" && sample !== "fat" && sample !== "water")
  )
    return;
  return {
    view,
    transfer: sample,
    pump: sample === "glucose" ? address("villus", wall, "sodium") + "~glucose" : undefined,
    phase: Number(stop[2]) / 1e7,
    close: stop[1] !== "whole",
    ...(stop[1] === "fixed" && { framed: true as const }),
    pose: cameraOrbit(stop[3] ?? null),
  } as const;
}

export function heldBrush(parent: string) {
  const stop = /~(?:entry|exit|pair)-(?:wall-)?(cell|whole|fixed)-(\d{1,8})(?:_([\d.e,+-]{1,130}))?$/.exec(
    parent,
  );
  if (!stop || Number(stop[2]) > 1e7) return;
  const view = parent.slice(0, stop.index);
  const { name, parent: source, target, sample } = unpackStudy(view);
  const exit = stop[0].startsWith("~exit-");
  const pair = stop[0].startsWith("~pair-");
  const wall = stop[0].includes("-wall-");
  if (wall && name !== "tunnel") return;
  if (stop[1] === "fixed" && name !== "villus") return;
  // Only these three study kinds can be parents. The study reader
  // checks the villus and the held wave against the active scenario.
  const face = exit ? "base" : "brush";
  const material = pair ? "amino" : "glucose";
  const bend = /^(amino|glucose)-\d{1,7}-(brush|base)$/.exec(sample ?? "");
  const atCarrier =
    (name === "villus" && target === face && sample === material) ||
    (name === "tunnel" && sample === material + "-" + face) ||
    (name === "bend" && bend?.[1] === material && bend[2] === face);
  if (!atCarrier) return;
  return {
    view,
    ...(pair && { pair: true as const }),
    // Only a validated glucose exit has an onward stop. In a villus
    // the pore is a site. On a fold it is a part of the same contact,
    // including the exact held wave and leaf in the source address.
    ...(exit && {
      exit: true,
      poreView:
        name === "villus" ? address("villus", source, "pore") + "~glucose" : view.replace(/-base$/, "-entry"),
    }),
    ...(wall && { wall: true }),
    phase: Number(stop[2]) / 1e7,
    close: stop[1] !== "whole",
    ...(stop[1] === "fixed" && { framed: true }),
    pose: cameraOrbit(stop[3] ?? null),
  };
}

// The molecular demonstration and the cut villus have separate
// replays. A visit through the transporter keeps the entry face and
// its presentation, but never carries the isolated site into the cell.
export function beyondBrush(view: string, phase: number, cut: number, zone: string, orbit?: string | null) {
  const pose = cameraOrbit(orbit ?? null);
  const hold =
    [Math.round(phase * 1e6), Math.round(cut), zone].join("-") + (pose ? "_" + pose.join(",") : "");
  return address("villus", view + "~from-entry-" + hold) + "~~glucose";
}
export function entryAtCell(parent: string) {
  const mark = /~from-entry-(\d{1,7})-(\d{1,3})-(lining-cell|maltase|sglt)(?:_([\d.e,+-]{1,130}))?$/.exec(
    parent,
  );
  if (!mark || +mark[1] > 1e6 || +mark[2] > 100) return;
  const view = parent.slice(0, mark.index);
  const from = unpackStudy(view);
  if (from.name !== "brush" || from.sample || !from.parent.startsWith("pan-amylase~")) return;
  return { view, phase: +mark[1] / 1e6, cut: +mark[2], zone: mark[3], pose: cameraOrbit(mark[4] ?? null) };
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

// A local illustration. The meal tracks whole-organ uptake, not the
// concentration on either face of an individual cell.
export function exitStudy(parent: string, target: string, inward: boolean): Study {
  const sites: Site[] = [
    {
      id: "sugar",
      name: "Glucose",
      color: "#ffbf52",
      note: "Follow the bright ring. The smaller rings show which side has more glucose in this example.",
    },
    {
      id: "carrier",
      name: "GLUT2",
      color: "#76d8ff",
      note: "The pocket in this carrier takes turns facing the cell and the tissue fluid. It carries glucose without sodium.",
    },
    {
      id: "membrane",
      name: "Membrane",
      color: "#e9a18c",
      note: "Two layers of lipids separate the cell from tissue fluid. GLUT2 spans both layers.",
    },
    {
      id: "cell",
      name: "Cell interior",
      color: "#f6ba7d",
      note: "This side faces the inside of the intestinal cell. Glucose can arrive here from the brush border.",
    },
    {
      id: "fluid",
      name: "Tissue fluid",
      color: "#79b1ea",
      note: "Fluid surrounds the cell on this side. Glucose released here still needs to cross the wall of a small blood vessel.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "glut2",
    parent,
    target: site?.id ?? "",
    sites,
    richerSide: inward ? "fluid" : "cell",
    title: site?.name ?? (inward ? "Glucose into the cell" : "Glucose out of the cell"),
    scope: "One carrier · example",
    metrics: ["absorption", "gut"],
    note:
      site?.note ??
      "Change which side has more glucose. GLUT2 allows movement both ways. More glucose tends to move from the richer side to the other.",
    reading: () =>
      "A local example with an assumed concentration difference. Reversing it leaves the whole meal and the held cell unchanged. The movement of the protein is illustrative.",
    opening: "Open GLUT2",
    back: heldBrush(parent)?.close ? "Back to cell" : "Back to villus",
    replay: {
      name: "Scrub GLUT2 transport",
      start: 0.16,
      span: 8.4,
      label: (t) =>
        t < 0.27 ? "Approach" : t < 0.41 ? "Bind" : t < 0.59 ? "Enclosed" : t < 0.77 ? "Open" : "Release",
    },
  };
}
export function exitMoments(inward: boolean): Moment[] {
  const source = inward ? "tissue fluid" : "the cell",
    end = inward ? "the cell" : "tissue fluid";
  return [
    {
      start: 0,
      at: 0.11,
      name: inward ? "More in tissue" : "More in the cell",
      what:
        "Assume more glucose in " +
        source +
        ". Rings move on both sides. Follow one crossing in the direction of net movement.",
    },
    {
      start: 0.27,
      at: 0.33,
      name: "Bind glucose",
      what:
        "The gold ring settles into the pocket. The opening faces " + source + ". No sodium accompanies it.",
    },
    {
      start: 0.41,
      at: 0.5,
      name: "Both sides shut",
      what: "GLUT2 holds the ring while access to both sides closes. This motion illustrates how the carrier works.",
    },
    {
      start: 0.59,
      at: 0.67,
      name: "Change sides",
      what: "The pocket opens to " + end + ". The side that took in glucose stays closed.",
    },
    {
      start: 0.77,
      at: 0.91,
      name: inward ? "Into the cell" : "Into tissue fluid",
      what: inward
        ? "The ring leaves on the cell side. This local comparison keeps the original meal unchanged."
        : "Glucose has left the cell. It has yet to cross into blood. Switch which side has more glucose to try the reverse.",
    },
  ];
}
