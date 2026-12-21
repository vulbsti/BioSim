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
const route: Site[] = [
  {
    id: "sinus",
    name: "Calf",
    note: "Small veins within the calf feed a wider space called a sinus. It opens briefly near heel rise and flattens again. Use Calf view to follow it.",
  },
  {
    id: "popliteal",
    name: "Knee",
    note: "The popliteal vein behind the knee receives blood from the calf. Watch the bend as the leg swings. Choose Valve to compare two local velocity traces.",
  },
  {
    id: "femoral",
    name: "Thigh",
    note: "Above the knee, the route continues as the femoral vein. It passes toward the groin on the inner side of the thigh.",
  },
  {
    id: "iliac",
    name: "Pelvis",
    note: "The external iliac vein carries blood past the hip into the common iliac vein. The two sides meet in the abdomen.",
  },
  {
    id: "cava",
    name: "Chest",
    note: "The inferior vena cava brings blood from the lower body to the right atrium. Blood keeps returning between steps.",
  },
];
export function walkingStudy(parent: string, target: string, sample: string | undefined): Study {
  const veins = /^veins-[234]$/.test(sample ?? "");
  const speed = veins ? sample!.slice(-1) : sample;
  const pace: Pace = speed === "2" ? 2 : speed === "3" ? 3 : 4;
  if (veins) {
    const pick = route.find((s) => s.id === target);
    return {
      kind: "stride",
      pace,
      veins,
      parent: parent || "activity",
      target: pick?.id ?? "",
      sites: route,
      title: pick?.name === "Calf" ? "In the calf" : (pick?.name ?? "Back to the heart"),
      back: parent === "body" ? "Back to body" : "Back to muscles",
      note:
        pick?.note ??
        "Follow the blue vein from the right calf up behind the knee to the heart. Choose Calf view and scrub through heel rise.",
      scope: "Whole body",
      metrics: ["muscleFlow", "heartRate", "muscleUse"],
      reading: (f) =>
        f.exercise > 0
          ? "The glow shows direction. Branches inside the calf are drawn in. The readings cover the whole body and all skeletal muscles."
          : "The leg is still. The calf passage is wider in this standing illustration. Blood continues to return to the heart.",
    };
  }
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
const transverse: Site[] = [
  {
    id: "muscle",
    name: "Fibres",
    note: "The surrounding calf works as the heel rises. The vein changes shape within that moving tissue.",
  },
  {
    id: "lining",
    name: "Wall",
    note: "The two sides come close together in swing. Watch the narrow slit open near heel rise, then flatten once more.",
  },
  {
    id: "blood",
    name: "Blood",
    note: "Blood passes briefly toward a deep vein behind the knee. These red cells are enlarged to make the direction visible.",
  },
];
export function calfStudy(parent: string, target: string, sample?: string): Study {
  const saved = parent.startsWith("stride~") ? parent : "stride~body~~veins-4";
  const raw = sample ?? saved.split("~")[3];
  const pace: Pace = raw === "veins-2" ? 2 : raw === "veins-3" ? 3 : 4;
  const back = saved.split("~").slice(0, 3);
  const picked = transverse.find((s) => s.id === target);
  return {
    kind: "calf-section",
    pace,
    veins: true,
    title: picked?.name ?? "Inside a calf vein",
    back: parent === "leg" ? "Back to leg vessel" : "Back to calf",
    target: picked?.id ?? "",
    sites: transverse,
    parent: parent === "leg" ? "leg" : [back[0], back[1] ?? "body", back[2] ?? "", "veins-" + pace].join("~"),
    note:
      picked?.note ??
      (parent === "leg"
        ? "This section illustrates a small vein in the calf muscle. Scrub the step to see its walls approach and separate."
        : "Look across one venous sinus inside the right calf. Follow the changing gap between the walls. Scrub from heel rise into swing."),
    metrics: ["muscleFlow", "heartRate", "muscleUse"],
    scope: "All skeletal muscles",
    reading: (f) =>
      f.exercise > 0
        ? "Cells and wall motion are enlarged. Different studies provide muscle signals and the order of changes in the vein. The illustrated opening has no measured scale."
        : "Standing still. The passage is wider here than during walking. Muscle blood flow is a whole-body reading.",
  };
}
