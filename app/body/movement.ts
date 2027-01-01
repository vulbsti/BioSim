import type { Site, Study } from "./depth";
import { attachments } from "./legAttachments";
import { address, unpackStudy } from "./studyAddress";

// A saved selection is available before the first geometry download.
// Only the atlas can supply its label and pickable surfaces. The address
// is sufficient to keep a way back while a local activity opens.
export function muscleAddress(view: string) {
  return /^FJ\d{4}M?$/.test(view) ? view : "";
}

function withinMuscle(name: string) {
  return (
    name === "sarcomere" ||
    name === "mitochondrion" ||
    name === "crista" ||
    name === "synthase" ||
    name === "insulin-arrival" ||
    name === "uptake" ||
    name === "branch-tip" ||
    name === "store-glucose"
  );
}

export function muscleSource(view: string) {
  while (view.includes("~")) {
    const { name, parent } = unpackStudy(view);
    if (name === "fibres" || name === "reserve") return muscleAddress(parent);
    if (!withinMuscle(name)) return "";
    view = parent;
  }
  return muscleAddress(view);
}

// Rebuild the example around the chosen muscle, keeping the part the
// visitor asked to see at each scale. This does not apply to a specific
// joint, tendon or stride, which have their own attachment rules.
export function muscleDestination(example: string, muscle: string): string | undefined {
  if (!muscleAddress(muscle)) return;
  const { name, parent, target, sample } = unpackStudy(example);
  if (name === "fibres" || name === "reserve") return address(name, muscle, target);
  if (!withinMuscle(name)) return;
  const source = muscleDestination(parent, muscle);
  if (source) return address(name, source, target) + (sample ? "~" + sample : "");
}

export const rightLegIds = [
  ...attachments.map((s) => "FJ" + s.source),
  "FJ1433",
  "FJ1441",
  "FJ1442",
  "FJ1443",
  "FJ3152",
  "FJ3365",
  "FJ3366",
  "FJ3381",
  "FJ3387",
  "FJ3189",
  "FJ3190",
  "FJ3191",
  "FJ3192",
  "FJ3195",
  "FJ3300",
  "FJ3301",
  "FJ3302",
  "FJ3305",
  "FJ3308",
  "FJ3310",
  "FJ3319",
  "FJ3320",
  "FJ3321",
  "FJ3324",
  "FJ3351",
  "FJ3353",
  "FJ3355",
  "FJ3357",
  "FJ3359",
  "FJ3360",
  "FJ3364",
  "FJ3370",
  "FJ3372",
  "FJ3373",
  "FJ3376",
  "FJ3377",
  "FJ3385",
];
const muscles: Record<string, string> = {
  ...Object.fromEntries(attachments.map((s) => ["FJ" + s.source, s.id])),
  FJ1433: "rectus",
  FJ1442: "outer",
  FJ1443: "inner",
  FJ1441: "deep",
  FJ3387: "tibia",
  FJ3365: "femur",
  FJ3381: "patella",
  FJ3366: "fibula",
  FJ3152: "hip",
};
export function bodyMuscle(parent: string) {
  if (!parent.endsWith("~body")) return "";
  const id = parent.slice(0, -5);
  return inRightLeg(id) ? id : "";
}
export function inRightLeg(part: string) {
  return (
    (Object.hasOwn(muscles, part) ? muscles[part] : undefined) ?? (rightLegIds.includes(part) ? "foot" : "")
  );
}
const structures: Site[] = [
  {
    id: "rectus",
    name: "Rectus",
    color: "#cf6154",
    note: "Rectus femoris runs from the front of the pelvis over the middle of the thigh. It helps straighten the knee and can also bend the hip.",
  },
  {
    id: "outer",
    name: "Outer quad",
    color: "#ad5049",
    note: "Vastus lateralis begins on the outer femur. Its fibres join the broad tendon above the kneecap.",
  },
  {
    id: "inner",
    name: "Inner quad",
    color: "#c76751",
    note: "Vastus medialis is on the inner side of the thigh. It helps extend the knee and guide the kneecap.",
  },
  {
    id: "deep",
    name: "Deep quad",
    color: "#b76755",
    note: "Vastus intermedius lies under rectus femoris. All four heads of the quadriceps pull on the kneecap.",
  },
  {
    id: "tendon",
    name: "Tendon",
    color: "#f7d79f",
    note: "The quadriceps tendon joins the thigh muscles to the upper kneecap. Follow the pull around the front of the joint.",
  },
  {
    id: "patella",
    name: "Kneecap",
    color: "#ebcca3",
    note: "The patella slides in the groove of the femur. It holds the tendon away from the joint centre to give the thigh muscles leverage.",
  },
  {
    id: "ligament",
    name: "Patellar ligament",
    color: "#e4c69a",
    note: "This band connects the lower kneecap to the bump at the top of the tibia. It carries the pull of the quadriceps to the shin.",
  },
  {
    id: "quad-pad",
    name: "Quadriceps fat pad",
    color: "#eab86a",
    note: "This small wedge sits behind the quadriceps tendon, just above the kneecap. A narrow pocket of the joint separates it from the pad on the thigh bone.",
  },
  {
    id: "prefemoral",
    name: "Prefemoral fat pad",
    color: "#dca85d",
    note: "This pad rests on the front of the thigh bone. Follow the narrow space between it and the pad behind the tendon as the knee bends.",
  },
  {
    id: "hoffa",
    name: "Fat below kneecap",
    color: "#e6ab5c",
    note: "The infrapatellar fat pad sits behind the band running from the kneecap to the shin. When the knee bends that space narrows and soft tissue shifts up and back.",
  },
  {
    id: "side",
    name: "Outer ligament",
    color: "#c5a472",
    note: "The lateral collateral ligament connects the femur and fibula. It resists sideways opening of the joint.",
  },
  {
    id: "meniscus",
    name: "Menisci",
    color: "#c9cca7",
    note: "The two menisci are wedges of fibrocartilage that spread the load over the shin. Watch them slide back as the knee bends. The outer meniscus travels farther.",
  },
  {
    id: "cartilage",
    name: "Cartilage",
    color: "#cee0d4",
    note: "A smooth layer covers the ends of the bones. The surfaces slide and roll over one another as the leg moves.",
  },
  {
    id: "acl",
    name: "ACL",
    color: "#c9ae93",
    note: "The anterior cruciate ligament helps restrain forward movement of the shin relative to the thigh.",
  },
  {
    id: "pcl",
    name: "PCL",
    color: "#c9ae93",
    note: "The posterior cruciate ligament helps restrain backward movement of the shin relative to the thigh.",
  },
  {
    id: "medial",
    name: "Inner ligament",
    color: "#c9ae93",
    note: "The broad medial collateral ligament connects the femur to the inner side of the tibia and helps limit sideways opening.",
  },
  {
    id: "femur",
    name: "Femur",
    color: "#ffe8be",
    note: "The thigh bone stays still here. Its rounded end meets the tibia, and the kneecap travels along the front.",
  },
  {
    id: "tibia",
    name: "Tibia",
    color: "#ffe8be",
    note: "The shin bone turns with the foot as the knee straightens. The patellar ligament pulls at its upper front surface.",
  },
  {
    id: "fibula",
    name: "Fibula",
    color: "#dcc491",
    note: "The slender bone on the outside of the leg supports the outer ankle. A side ligament anchors to its head.",
  },
  {
    id: "hip",
    name: "Pelvis",
    color: "#ffdda6",
    note: "The femoral head sits in the hip socket. This study holds the hip bent throughout the movement.",
  },
  {
    id: "foot",
    name: "Foot",
    color: "#e9d9c1",
    note: "The ankle position is held steady in this seated example. Follow the arc of the foot as the knee straightens.",
  },
  {
    id: "cuff",
    name: "Cuff",
    color: "#7eacb5",
    note: "The optional cuff weighs 2 kg. The horizontal distance to the knee determines how strongly gravity tries to bend the knee.",
  },
];
export function kneeStudy(zoom: boolean, fromBone: boolean, parent: string, target: string): Study {
  const sites = zoom
    ? [
        ...structures.filter((site) => !["foot", "cuff", "hip"].includes(site.id)),
        ...attachments.filter((s) => ["calf", "ham", "short", "inside"].includes(s.span)),
      ]
    : [...structures, ...attachments];
  const s = sites.find((s) => s.id === target);
  return {
    kind: zoom ? "joint" : "knee",
    opening: zoom ? "Open the knee" : undefined,
    parent: parent || "inside",
    target: s?.id ?? "",
    sites,
    back: bodyMuscle(parent) ? "Back to body" : fromBone ? "Back to bones" : "Back to muscles",
    title: s?.name ?? (zoom ? "Inside the knee" : "Straighten the knee"),
    note:
      (zoom && (target === "tibia" || target === "femur")
        ? (target === "tibia"
            ? "The shin turns beneath the thigh. "
            : "The thigh bone stays still as the knee bends. ") +
          "Slide through the dense rim. Choose Bone tissue to follow one of the fine struts between marrow spaces as it renews."
        : s?.note) ??
      (zoom
        ? "Cut at pads shows the golden tissue above and below the kneecap. Select a pad and bend the knee. The pale outline shows what was cut away. The bone interior is illustrated."
        : "Watch the right thigh pull the lower leg forward. Add an ankle weight, then stop at two angles. Where is the weight hardest to hold?"),
    metrics: ["muscleFlow", "muscleUse", "glucose"],
    scope: "All skeletal muscles",
    reading: () => "A seated extension with a fixed hip. The movement is separate from the body experiment.",
  };
}

export function padStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "lateral",
      name: "Outer pad",
      color: "#80c5cc",
      note: "The lateral meniscus forms a nearly closed ring. Its front sweeps back across the shin as the knee bends. The ends stay anchored.",
    },
    {
      id: "medial",
      name: "Inner pad",
      color: "#d7a27d",
      note: "The medial meniscus makes a wider C. Its ties to the joint capsule and inner ligament limit its travel.",
    },
    {
      id: "cartilage",
      name: "Cartilage",
      color: "#c0d4c9",
      note: "This smooth covering follows the contours of the shin. The two wedges slide across it as the thigh turns.",
    },
    {
      id: "tibia",
      name: "Shin",
      color: "#e1bd98",
      note: "The broad top of the shin bone forms a shelf for both pads. The camera follows this shelf through the bend.",
    },
  ];
  const pick = sites.find((s) => s.id === target);
  return {
    kind: "menisci",
    parent,
    back: "Inside the knee",
    target: pick?.id ?? "",
    sites,
    title: pick?.name ?? "Above the shin",
    note:
      pick?.note ??
      "Look down on the right shin. The front is up. Bend the knee to slide both pads back from their dashed starting edges. Which moves further?",
    metrics: ["muscleFlow", "muscleUse", "glucose"],
    scope: "Right knee",
    reading: () => "The thigh is hidden. The bend and pad travel are illustrative.",
  };
}
