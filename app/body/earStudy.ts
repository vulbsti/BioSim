import type { Site, Study } from "./depth";
const middle: Site[] = [
  {
    id: "canal",
    name: "Canal",
    color: "#d6917f",
    note: "Air pressure varies with the tone. The changing tint shows compression along the canal. Movement is enlarged and slowed.",
  },
  {
    id: "drum",
    name: "Eardrum",
    color: "#c1dbe1",
    note: "A thin membrane vibrates with pressure differences. Its edge stays anchored. The first bone is attached along its handle.",
  },
  {
    id: "malleus",
    name: "Hammer",
    color: "#f5c48a",
    note: "The malleus is the first small bone. Its handle follows the eardrum. Its larger head turns against the anvil.",
  },
  {
    id: "incus",
    name: "Anvil",
    color: "#d9ba88",
    note: "The incus passes movement to the stirrup through the joint at its long tip. Interrupt this joint and compare the motion on either side.",
  },
  {
    id: "stapes",
    name: "Stirrup",
    color: "#f1d795",
    note: "The stapes rocks and pushes its footplate into the oval window. Pressure travels through fluid in the inner ear.",
  },
];
const spiral: Site[] = [
  {
    id: "vestibuli",
    name: "Upper space",
    color: "#77c3d9",
    note: "The scala vestibuli is a fluid space that receives pressure from the vestibule. The loops beside it are balance organs.",
  },
  {
    id: "tympani",
    name: "Lower space",
    color: "#6299d0",
    note: "The scala tympani is the fluid space on the other side of the partition. The flexible round window near its base allows fluid displacement.",
  },
  {
    id: "partition",
    name: "Membrane",
    color: "#f6c45c",
    note: "The basilar membrane varies in stiffness and width. High tones peak closer to its base. Lower tones travel farther around the spiral before peaking.",
  },
  {
    id: "nerve",
    name: "Nerve",
    color: "#d8b765",
    note: "Sensory cells drive fibres in the cochlear nerve. The displayed bundle also contains balance fibres. Only the hearing pathway is illustrated.",
  },
];
export function earStudy(coil: boolean, parent: string, target: string): Study {
  const sites = coil
    ? spiral
    : [
        ...middle,
        {
          id: "coil",
          name: "Inner ear",
          color: "#6ccfe8",
          note: "The snail-shaped part is the cochlea. Enter it to see how changing pitch moves the strongest response along the spiral.",
        },
      ];
  const s = sites.find((s) => s.id === target);
  return {
    kind: coil ? "cochlea" : "ear",
    parent: coil ? (parent.split("~")[0] === "ear" ? parent : "ear") : parent,
    target: s?.id ?? "",
    sites,
    metrics: ["brainFlow"],
    back: coil ? "Back to ear" : "Back to brain",
    title: s?.name ?? (coil ? "Where does pitch land?" : "How does sound reach fluid?"),
    note:
      s?.note ??
      (coil
        ? "A wave runs along the coiled partition. Gold shows the strongest vibration. Move from a low tone to a high one. The peak moves toward the entrance."
        : "Follow pressure from the canal on the left into three tiny bones. Watch the last one push on the fluid of the inner ear. Compare the same cycle with a gap in the chain."),
    scope: "One illustrative vibration",
    reading: () => "",
  };
}
