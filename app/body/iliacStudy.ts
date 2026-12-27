import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { address } from "./studyAddress";

export type IliacView = { vein: boolean; side: "left" | "right" };
export function iliacAddress(parent: string, s: IliacView, target = "") {
  return address("iliac", parent, target) + (target ? "~" : "~~") + (s.vein ? "from-" : "to-") + s.side;
}
export function iliacSteps(view: IliacView): Moment[] {
  const { side, vein } = view;
  return vein
    ? [
        {
          start: 0,
          at: 0.15,
          name: "From the " + side + " side",
          what: "The camera travels with returning blood, looking back toward the legs. These cells are still red.",
        },
        {
          start: 0.29,
          at: 0.43,
          name: "Two streams meet here",
          what: "Blood arriving from both common iliac veins enters one larger channel.",
        },
        {
          start: 0.53,
          at: 0.62,
          name: "Look back at the join",
          what: "Trace the flow toward you. Choose the other side to compare the two paths.",
        },
        {
          start: 0.78,
          at: 0.93,
          name: "Toward the heart",
          what: "The inferior vena cava collects more blood on its way up the abdomen.",
        },
      ]
    : [
        {
          start: 0,
          at: 0.1,
          name: "Down the aorta",
          what: "Look toward the pelvis. The vessel ahead feeds both sides of the lower body.",
        },
        {
          start: 0.23,
          at: 0.39,
          name: "Two openings",
          what: "Blood divides at the ridge. Tap an opening to inspect it. Press play to go " + side + ".",
        },
        {
          start: 0.53,
          at: 0.72,
          name: "Round the ridge",
          what:
            "The camera follows blood into the " +
            side +
            " common iliac artery. Cells continue into the other opening too.",
        },
        {
          start: 0.77,
          at: 0.94,
          name: "Toward the " + side + " leg",
          what: "Farther on, an internal branch feeds the pelvis. The external branch continues toward the thigh.",
        },
      ];
}
export function iliacStudy(parent: string, target: string, sample?: string): Study {
  const vein = sample === "from-right" || sample === "from-left",
    side = sample?.endsWith("-right") ? "right" : "left";
  const iliac: IliacView = { vein, side };
  const sites: Site[] = [
    {
      id: "stem",
      name: vein ? "Vena cava" : "Aorta",
      color: vein ? "#97c4ff" : "#ff9274",
      note: vein
        ? "This large vein carries the combined return upward to the right atrium. The camera faces back toward the pelvis."
        : "The abdominal aorta carries blood away from the left ventricle. Its last division sends blood toward both sides of the pelvis.",
    },
    ...(["Left", "Right"] as const).map((name, i) => ({
      id: name.toLowerCase(),
      name: name + " " + (vein ? "vein" : "artery"),
      color: i ? "#a5d5ff" : "#ffc674",
      note:
        name +
        " common iliac " +
        (vein
          ? "vein. It collects blood from the leg and pelvis and joins its partner to form the inferior vena cava."
          : "artery. Blood entering this branch continues to the pelvis and leg. Both branches receive blood whichever one you follow."),
    })),
    {
      id: "ridge",
      name: "Ridge",
      note: vein
        ? "The wall separating the two returning streams ends here. One continuous vessel leads up toward the heart."
        : "The wall between the two arteries forms a ridge. Blood passes around it through two open passages.",
    },
    {
      id: "blood",
      name: "Red cells",
      color: "#ff7277",
      note: "The cells are enlarged so you can see the two streams. Exercise changes their pace here. The number on screen does not measure a cell count.",
    },
  ];
  const chosen = sites.find((s) => s.id === target);
  const title = vein ? "Two veins join" : "Where the aorta divides";
  return {
    kind: "iliac",
    iliac,
    sites,
    parent: parent || "oxygen-loop~exercise~~held-" + (vein ? "716000" : "400000"),
    target: chosen?.id ?? "",
    back: parent === "leg" ? "Back to blood route" : "Back to trip",
    title: chosen?.name ?? title,
    scope: "Pelvis · reconstructed lining",
    note:
      chosen?.note ??
      (vein
        ? "Look back at both legs as you travel toward the heart. Watch the two flows come together."
        : "Look down the aorta. Tap an opening to inspect it in place, then choose which side to follow through the split."),
    reading: () =>
      "Travel on the " +
      side +
      " side. The paths and widths come from the atlas. The lining, timing and enlarged cells illustrate the flow. Smaller branches are omitted.",
    metrics: ["muscleFlow", "output", "heartRate"],
    replay: {
      name: "Travel through the pelvis",
      start: vein ? 0.62 : 0.39,
      span: 14,
      label: (t) =>
        vein
          ? t < 0.3
            ? "Coming from " + side
            : t < 0.6
              ? "Iliac veins"
              : "Inferior vena cava"
          : t < 0.5
            ? "Abdominal aorta"
            : t < 0.7
              ? "At the split"
              : (side === "left" ? "Left" : "Right") + " iliac artery",
    },
  };
}
