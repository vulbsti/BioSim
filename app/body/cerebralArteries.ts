import type { Part } from "../anatomy";
import type { Detail } from "./explore";

// BodyParts3D 4.0. FJ1672 and FJ1844 occupy the same basilar trunk.
// Use FJ1672, whose branch registration is in the vessel graph. Leave
// the spinal and ophthalmic branches in the general vessel layer.
const families = [
  [
    "carotid",
    "internal carotid",
    [1682],
    "This artery ascends through the skull and splits into the anterior and middle cerebral arteries. One internal carotid enters on each side.",
  ],
  [
    "middle",
    "middle cerebral",
    [
      1659, 1660, 1662, 1663, 1664, 1665, 1666, 1667, 1668, 1669, 1670, 1673, 1685, 1686, 1692, 1693, 1694,
      1712, 1716, 1717, 1718, 1724, 1729,
    ],
    "Follow this tree out to the side of the brain. It supplies much of the outer hemisphere, including regions involved in movement and touch.",
  ],
  [
    "anterior",
    "anterior cerebral",
    [1654, 1671, 1676, 1677, 1678, 1681, 1690, 1696, 1697, 1698, 1699, 1722],
    "Branches turn up between the hemispheres and run above the corpus callosum. They supply much of the medial frontal and parietal lobes.",
  ],
  [
    "bridge",
    "Anterior communicating artery",
    [1655],
    "This short bridge joins the two anterior cerebral arteries. The path can support flow between sides. Its direction depends on pressures that this model does not resolve.",
  ],
  [
    "link",
    "posterior communicating",
    [1713, 1679],
    "This link connects the internal carotid and posterior cerebral circulation. It is part of the arterial circle at the base of the brain.",
  ],
  [
    "choroidal",
    "anterior choroidal",
    [1658, 1674],
    "A smaller branch of the internal carotid supplies several deep structures, including part of the internal capsule.",
  ],
  [
    "vertebral",
    "vertebral",
    [1725],
    "The paired vertebral arteries ascend behind the carotids. They come together at the base of the brain to form the basilar artery.",
  ],
  [
    "basilar",
    "Basilar artery",
    [1672, 1684, 1689],
    "The vertebral arteries meet here. This trunk runs up the front of the pons, gives off smaller branches and divides into the posterior cerebral arteries.",
  ],
  [
    "posterior",
    "posterior cerebral",
    [1661, 1675, 1680, 1687, 1691, 1714, 1719, 1720, 1721, 1723, 1727],
    "Branches curve around the midbrain and reach the back of the brain. They supply the visual cortex and parts of the temporal lobe.",
  ],
  [
    "cerebellar",
    "cerebellar branches",
    [
      1656, 1683, 1688, 1700, 1701, 1702, 1703, 1704, 1705, 1706, 1707, 1708, 1709, 1710, 1711, 1715, 1726,
      1728,
    ],
    "These branches of the vertebral and basilar systems wrap around the brainstem. Together they supply the cerebellum and nearby regions.",
  ],
] as const;
const entries = new Map<number, (typeof families)[number]>();
for (const family of families) for (const n of family[2]) entries.set(n, family);
const group = (id: string) => entries.get(Number(id.slice(2).replace(/M$/, "")));
export function headRoute(id: string) {
  const family = group(id)?.[0];
  if (!family || family === "bridge" || family === "link") return undefined;
  if (family === "vertebral") return id.endsWith("M") ? "leftBack" : "rightBack";
  if (["basilar", "posterior", "cerebellar"].includes(family)) return "rear";
  return id.endsWith("M") ? "leftHead" : "rightHead";
}
export function inBrain(p: Part) {
  return p.system === "arterial" && !!group(p.id);
}
export function arteryParts(details: Detail[]): Detail[] {
  return details.map((part) => {
    const [key, label, , text] = group(part.id)!;
    const side = key === "bridge" || key === "basilar" ? "" : part.id.endsWith("M") ? "Left" : "Right";
    const name = side ? side + " " + label + (key === "cerebellar" ? "" : " artery") : label;
    return {
      ...part,
      id: "surface~" + key + side,
      name,
      site: { name, organ: "brain", text, scope: "Whole brain and arterial blood" },
    };
  });
}
