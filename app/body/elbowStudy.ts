import { unpackStudy } from "./studyAddress";
import type { Site, Study } from "./depth";

// Source pairs in the bundled BodyParts3D 4.0 atlas. The bones have
// separate left-side identifiers. The paired muscles use the M suffix.
type Pair = [number, number];
type Span = "shoulder" | "hand" | "arm" | "front" | "deep" | "back" | "elbow" | "wrist" | "bridge";
type Part = Site & { span: Span; ids: (Pair | number)[]; tone: number };
const bone = 0xefd7b1;
export const upperLimb: Part[] = [
  {
    id: "biceps",
    name: "Biceps · long head",
    span: "front",
    tone: 0xc55442,
    ids: [1478],
    note: "Follow this head from the shoulder down to the radius. It shortens as the elbow bends. Both heads also help turn the palm up.",
  },
  {
    id: "short-biceps",
    name: "Biceps · short head",
    span: "front",
    tone: 0xaf4234,
    ids: [1512],
    note: "This head starts on the front of the shoulder blade. Its fibres join the long head and pull through the same tendon.",
  },
  {
    id: "brachialis",
    name: "Brachialis",
    span: "deep",
    tone: 0xae3e3b,
    ids: [1486],
    note: "Under the biceps, this muscle pulls directly on the ulna. It can bend the elbow with the palm facing either way.",
  },
  {
    id: "brachioradialis",
    name: "Brachioradialis",
    span: "bridge",
    tone: 0xbc5943,
    ids: [1487],
    note: "This muscle crosses the outer elbow to reach the radius near the wrist. Follow it as the forearm rises.",
  },
  {
    id: "triceps",
    name: "Triceps · long head",
    span: "back",
    tone: 0xa33933,
    ids: [1479],
    note: "This head crosses both shoulder and elbow. Together the three triceps heads pull on the back of the ulna to straighten the arm.",
  },
  {
    id: "outer-triceps",
    name: "Triceps · lateral head",
    span: "back",
    tone: 0xb8493d,
    ids: [1477],
    note: "The outer head begins on the upper arm bone. Follow the pale tendon around the back of the elbow to the tip of the ulna.",
  },
  {
    id: "inner-triceps",
    name: "Triceps · medial head",
    span: "back",
    tone: 0x913730,
    ids: [1480],
    note: "The deepest triceps head starts on the humerus. It joins the other heads near the elbow and helps straighten it.",
  },
  {
    id: "anconeus",
    name: "Anconeus",
    span: "elbow",
    tone: 0x9c3d35,
    ids: [1485],
    note: "A small muscle behind the outer elbow. It assists the triceps as the forearm straightens.",
  },
  {
    id: "humerus",
    name: "Humerus",
    span: "shoulder",
    tone: bone,
    ids: [[3368, 3262]],
    note: "The lower end of the upper arm bone meets the radius and ulna. The humerus stays still throughout this example.",
  },
  {
    id: "ulna",
    name: "Ulna",
    span: "hand",
    tone: bone,
    ids: [[3391, 3286]],
    note: "The notch at its upper end wraps around the humerus. The triceps pulls on the point of the elbow, part of this bone.",
  },
  {
    id: "radius",
    name: "Radius",
    span: "hand",
    tone: bone,
    ids: [[3349, 3277]],
    note: "The forearm bone on the thumb side. The biceps pulls just below its round head. Here the palm keeps the same orientation relative to the arm.",
  },
  {
    id: "shoulder",
    name: "Shoulder blade",
    span: "shoulder",
    tone: bone,
    ids: [[3384, 3279]],
    note: "The shoulder blade forms a socket for the upper arm. Both biceps heads and the long head of triceps start on this bone.",
  },
  {
    id: "clavicle",
    name: "Collarbone",
    span: "shoulder",
    tone: bone,
    ids: [[3362, 3237]],
    note: "This bone joins the shoulder to the trunk. The shoulder is held steady in the elbow study.",
  },
  {
    id: "deltoid",
    name: "Deltoid",
    span: "arm",
    tone: 0xa54037,
    ids: [1467, 1468, 1513],
    note: "The deltoid wraps over the shoulder. Its three parts help raise and turn the upper arm. It does not cross the elbow.",
  },
  {
    id: "cuff-muscles",
    name: "Rotator cuff",
    span: "arm",
    tone: 0x862f31,
    ids: [1500, 1504, 1506, 1508],
    note: "A group of muscles around the shoulder joint. Their tendons help keep the upper arm in its socket.",
  },
  {
    id: "coracobrachialis",
    name: "Coracobrachialis",
    span: "arm",
    tone: 0xb25046,
    ids: [1488],
    note: "This slim muscle connects the shoulder blade to the humerus and helps bring the arm forward. Its ends stay still here.",
  },
  {
    id: "pronators",
    name: "Pronator teres",
    span: "bridge",
    tone: 0x863137,
    ids: [1474, 1516],
    note: "This muscle crosses obliquely to the radius. It helps turn the palm down. That rotation is held fixed here.",
  },
  {
    id: "supinator",
    name: "Supinator",
    span: "bridge",
    tone: 0xb15442,
    ids: [1505],
    note: "This muscle wraps around the upper radius. It helps turn your palm forward or up. Try Turn palm to follow it.",
  },
  {
    id: "quadratus",
    name: "Pronator quadratus",
    span: "bridge",
    tone: 0xb04837,
    ids: [1503],
    note: "This short sheet crosses the forearm near the wrist. It helps turn the palm down and holds the two bones together.",
  },
  {
    id: "membrane",
    name: "Interosseous membrane",
    span: "bridge",
    tone: 0xd8b49b,
    ids: [1476],
    note: "A strong sheet runs between the forearm bones. It helps transmit loads between them and gives muscles a place to attach.",
  },
  {
    id: "wrist-flexors",
    name: "Forearm flexors",
    span: "wrist",
    tone: 0xa74136,
    ids: [1473, 1475, 1496, 1497, 1498, 1499, 1502, 1518],
    note: "Muscles on the palm side send long tendons to the hand. They help bend the wrist and fingers. Look for these tendons near the wrist.",
  },
  {
    id: "wrist-extensors",
    name: "Forearm extensors",
    span: "wrist",
    tone: 0xb45240,
    ids: [1472, 1489, 1490, 1491, 1492, 1493, 1494, 1495, 1517],
    note: "These muscles run along the back of the forearm. Their tendons help straighten the wrist and fingers.",
  },
  {
    id: "wrist",
    name: "Wrist bones",
    span: "hand",
    tone: bone,
    ids: [
      [3361, 3257],
      [3367, 3261],
      [3374, 3268],
      [3382, 3276],
      [3383, 3278],
      [3388, 3283],
      [3389, 3284],
      [3390, 3285],
    ],
    note: "Two rows of small bones connect the hand to the forearm. The wrist travels with the forearm in this example.",
  },
  {
    id: "hand",
    name: "Hand and fingers",
    span: "hand",
    tone: bone,
    ids: [
      [3350, 3240],
      [3352, 3243],
      [3354, 3246],
      [3356, 3249],
      [3358, 3252],
      [3193, 3183],
      [3194, 3184],
      [3196, 3186],
      [3197, 3187],
      [3198, 3188],
      [3292, 3291],
      [3303, 3296],
      [3304, 3297],
      [3306, 3299],
      [3322, 3313],
      [3323, 3314],
      [3325, 3316],
      [3326, 3317],
      [3327, 3318],
    ],
    note: "The fingers travel farther than the elbow because they are farther from the pivot. Their own joints stay still.",
  },
];
export function limbSource(item: Pair | number, left: boolean) {
  return "FJ" + (typeof item === "number" ? item + (left ? "M" : "") : item[+left]);
}
const byId = new Map<string, { target: string; left: boolean }>();
for (const site of upperLimb)
  for (const item of site.ids)
    for (const left of [false, true]) {
      byId.set(limbSource(item, left), { target: site.id, left });
    }
export const armIds = [...byId.keys()];
export function inArm(id: string) {
  return byId.get(id);
}
export function elbowStudy(parent: string, target: string, zoom: boolean, fromBones: boolean): Study {
  const src = parent.split("~")[0],
    entry = inArm(src),
    left = entry?.left ?? false;
  const sites = zoom
    ? upperLimb.filter(
        (s) =>
          !["arm"].includes(s.span) && !["wrist", "hand", "shoulder", "clavicle", "quadratus"].includes(s.id),
      )
    : upperLimb;
  const s = sites.find((p) => p.id === target);
  return {
    kind: "elbow",
    parent: parent || "inside",
    sites,
    target: s?.id ?? "",
    elbow: { left, zoom, bend: 72 },
    title: s?.name ?? (zoom ? "Where does the pull land?" : "What bends the elbow?"),
    note:
      s?.note ??
      (zoom
        ? "The biceps pulls on the radius. The triceps pulls behind the joint on the ulna. Fade the muscles to see where these bones meet."
        : "Bend the arm. The biceps shortens in front while the triceps lengthens behind. Select either muscle to follow its attachments."),
    back:
      entry && parent.endsWith("~body") ? "Back to body" : fromBones ? "Back to bones" : "Back to muscles",
    opening: "Fade arm muscles",
    metrics: ["muscleUse"],
    scope: "All skeletal muscles",
    reading: () => "Guided movement. The shoulder, wrist and rotation of the forearm are held fixed.",
  };
}
const notes: Record<string, string> = {
  radius:
    "The round head turns near the elbow. Follow the wide end by the thumb as it carries the wrist around the ulna.",
  ulna: "Find the little finger and trace back to the ulna. The radius swings around this side of the wrist. For this demonstration the ulna stays still.",
  wrist: "These small bones move with the radius. The wrist keeps the same bend while the forearm turns.",
  hand: "Use the thumb to track the turn. As the radius crosses the ulna, this hand turns away from you. Its finger angles stay fixed.",
  humerus: "The upper arm stays still. Look at its rounded end just above the turning head of the radius.",
  pronators:
    "Pronator teres runs diagonally to the radius. It helps pull the thumb side of the forearm inward.",
  supinator:
    "Find this muscle wrapping around the radius just below the elbow. It helps turn the palm back toward you.",
};
const hand = upperLimb.find((s) => s.id === "hand")!;
const isThumb = (source: number | Pair) => Array.isArray(source) && [3350, 3198, 3327].includes(source[0]);
export const turnParts: Part[] = upperLimb
  .filter((s) => s.id in notes || s.id === "quadratus" || s.id === "membrane")
  .map((s) => ({
    ...s,
    ids: s.id === "hand" ? s.ids.filter((item) => !isThumb(item)) : s.ids,
    tone: s.id === "radius" ? 0xeab684 : s.tone,
    note: notes[s.id] ?? s.note,
  }));
turnParts.push({
  ...hand,
  id: "thumb",
  name: "Thumb",
  ids: hand.ids.filter(isThumb),
  tone: 0xf3c289,
  note: "Follow these three bones from the wrist to the end of the thumb. The radius moves this whole side of the hand. The thumb itself stays straight here.",
});
export function turnStudy(parent: string, target: string, bones: boolean): Study {
  const src = unpackStudy(parent);
  const root = src.name === "elbow" ? src.parent : parent;
  const s = turnParts.find((x) => x.id === target);
  const d = elbowStudy(root, "", false, bones);
  return {
    ...d,
    target: s?.id ?? "",
    sites: turnParts,
    parent: parent || "elbow",
    elbow: { ...d.elbow!, turn: 0 },
    title: s?.name ?? "What turns the palm?",
    note:
      s?.note ??
      "Follow your thumb. The radius on that side carries the hand around the ulna. Watch the two bones cross, then come apart again.",
    back: src.name === "elbow" ? "Back to elbow" : d.back,
    opening: "Fade forearm tissues",
    reading: () => "A guided turn from the starting pose. The elbow and wrist angles stay fixed.",
  };
}
