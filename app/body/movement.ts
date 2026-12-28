import type { Site, Study } from "./depth";
import { attachments } from "./legAttachments";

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
    id: "side",
    name: "Outer ligament",
    color: "#c5a472",
    note: "The lateral collateral ligament connects the femur and fibula. It resists sideways opening of the joint.",
  },
  {
    id: "meniscus",
    name: "Menisci",
    color: "#c9cca7",
    note: "Two crescent pads spread the load across the top of the tibia. Their thicker outer edges taper towards the joint centre.",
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
    back: fromBone ? "Back to bones" : bodyMuscle(parent) ? "Back to body" : "Back to muscles",
    title: s?.name ?? (zoom ? "Inside the knee" : "Straighten the knee"),
    note:
      (zoom && (target === "tibia" || target === "femur")
        ? (target === "tibia"
            ? "The shin turns beneath the thigh. "
            : "The thigh bone stays still as the knee bends. ") +
          "Open the side. A dense rim surrounds fine struts with marrow in the spaces between them."
        : s?.note) ??
      (zoom
        ? "Slide from Outside toward the inner pad, then bend the knee. The faint outline shows what was cut away. The bone interior is illustrated."
        : "Watch the right thigh pull the lower leg forward. Add an ankle weight, then stop at two angles. Where is the weight hardest to hold?"),
    metrics: ["muscleFlow", "muscleUse", "glucose"],
    scope: "All skeletal muscles",
    reading: () => "A seated extension with a fixed hip. The movement is separate from the body experiment.",
  };
}
