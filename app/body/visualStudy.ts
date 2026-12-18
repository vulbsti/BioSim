import type { Study, Site } from "./depth";
import type { LightResponse } from "../simulation/lightResponse";

export const opticIds = [
  1313, 1364, 1771, 1818, 1773, 1820, 1770, 1817, 1288, 1339, 1319, 1370, 1316, 1367, 3199, 3200, 3265, 3269,
  3272, 3287, 3371, 3375, 3378, 3392, 3394, 1294, 1295, 1304, 1308, 1322, 1323, 1345, 1346, 1355, 1359, 1373,
  1374,
].map((n) => "FJ" + n);
const cornea: Site = {
  id: "cornea",
  name: "Cornea",
  color: "#9cdeff",
  note: "The cornea is the clear dome in front of the iris. Light bends as it enters the eye here.",
};
const iris: Site = {
  id: "iris",
  name: "Iris",
  color: "#6ec2b2",
  note: "The coloured ring of the eye contains a circular muscle. As it contracts, the opening in the centre narrows.",
};
const pupil: Site = {
  id: "pupil",
  name: "Pupil",
  color: "#9897b4",
  note: "The dark circle is an opening. Halving its diameter leaves one quarter of the area for light to pass through.",
};
const sclera: Site = {
  id: "sclera",
  name: "Sclera",
  color: "#e8e0d7",
  note: "This tough outer coat helps the eye hold its shape. It continues into the clear cornea at the front.",
};
const sockets: Site = {
  id: "orbit",
  name: "Orbit",
  color: "#d4b896",
  note: "Several bones form a protective socket around the eye. The ring of bone gives a fixed reference as the opening in each iris changes.",
};
const movers: Site = {
  id: "motion",
  name: "Eye muscles",
  color: "#d6725a",
  note: "Six muscles on the outside of each eye aim it. Both eyes face forward here. The much smaller muscle inside the iris controls the pupil.",
};
const pathway: Site[] = [
  {
    id: "retina",
    name: "Retina",
    color: "#ff9c6f",
    note: "Light reaches a sensitive layer at the back of one eye. Retinal ganglion cells carry the signal into the optic nerve.",
  },
  {
    id: "optic",
    name: "Optic nerve",
    color: "#77dfef",
    note: "The blue path starts at the lit eye. Switch off the right input and shine the light on that side. Neither pupil receives a command to narrow.",
  },
  {
    id: "cross",
    name: "Chiasm",
    color: "#efbd6b",
    note: "Here fibres from the nasal half of each retina cross the midline. Others stay on the same side. A broad patch of light can therefore reach both sides of the midbrain.",
  },
  {
    id: "brain",
    name: "Midbrain",
    color: "#d9a9ba",
    note: "The pretectal region sends a signal to both Edinger–Westphal nuclei. This shared control is why the unlit eye responds too.",
  },
  {
    id: "motor",
    name: "Return nerves",
    color: "#ff9853",
    note: "On each side the command travels with the third cranial nerve, relays at the ciliary ganglion and reaches the iris through short nerves. Turn off the right return to isolate one pupil.",
  },
];
export function setLight(d: Study, light: LightResponse) {
  d.light = light;
  if (d.target || light.block === "none") return;
  d.title = light.block === "input" ? "Right input off" : "Right return off";
  d.note =
    light.block === "input"
      ? light.lit === "right"
        ? "The right retina cannot send a signal in this example. Try the left light. Its signal can still reach both pupils."
        : "The left input is intact. It reaches both sides of the midbrain and both pupils can narrow. Switch back to the right light."
      : "Both inputs work. The right iris receives no command to narrow, even when the light is on the left. Switch between eyes at 1.45 seconds.";
}
export function visualStudy(inside: boolean, parent: string, target: string): Study {
  const sites = inside ? pathway : [iris, pupil, cornea, sclera, movers, sockets];
  const site = sites.find((s) => s.id === target);
  return {
    kind: inside ? "optic" : "eyes",
    parent,
    target: site?.id ?? "",
    sites,
    metrics: ["brainFlow"],
    scope: "Illustrative light response",
    back: "Back to brain",
    title: site?.name ?? (inside ? "One input, two returns" : "Why do both pupils shrink?"),
    note:
      site?.note ??
      (inside
        ? "Looking down from above. Follow the blue signal from the lit retina to the midbrain. The orange paths carry the response back to both eyes."
        : "Light falls on just one eye. Watch the opening in the other eye too. The two sides share a control circuit in the midbrain. Right and left refer to the person facing you."),
    reading: () => "",
  };
}
