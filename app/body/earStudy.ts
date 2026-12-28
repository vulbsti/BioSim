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
    note: "The basilar membrane is stiffer and narrower near the base. High tones peak there. Tap a spot on the ribbon and change pitch. Gold moves while the blue marker stays.",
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
        ? "Gold shows where this tone vibrates most. Tap the ribbon to hold a place, then raise the pitch. Does your place still vibrate?"
        : "Follow pressure from the canal on the left into three tiny bones. Watch the last one push on the fluid of the inner ear. Compare the same cycle with a gap in the chain."),
    scope: "One illustrative vibration",
    reading: () => "",
  };
}
const sensory: Site[] = [
  {
    id: "bundle",
    name: "Bundle",
    color: "#f8d07f",
    note: "Fluid bends the inner cell’s free tips. The fine links between steps pull on channels. Tilt toward the tallest step to let in more potassium.",
  },
  {
    id: "inner",
    name: "Inner cell",
    color: "#f59d76",
    note: "This inner hair cell is opened to show its nucleus and terminal. Potassium entry changes its voltage. The signal varies smoothly and opens calcium channels below.",
  },
  {
    id: "ribbon",
    name: "Ribbon",
    color: "#f7b345",
    note: "The dark ribbon holds vesicles near the membrane. Calcium entry helps them release glutamate onto a nerve ending. Switch off release and watch the gap.",
  },
  {
    id: "fibre",
    name: "Nerve",
    color: "#89eadc",
    note: "A branch receives glutamate. The green light shows drive to the nerve above its resting activity. Real nerve impulses vary from cycle to cycle.",
  },
  {
    id: "outer",
    name: "Outer cells",
    color: "#9dd7e0",
    note: "Three outer rows change length with voltage and help amplify small vibrations. Their longest tips meet the overlying gel. This section illustrates the motion without feeding it back into the wave.",
  },
  {
    id: "base",
    name: "Support",
    color: "#be8b9a",
    note: "Pillar cells arch above the basilar membrane. Other supporting cells cradle the sensory cells. The whole patch rides on the wave.",
  },
  {
    id: "roof",
    name: "Gel",
    color: "#7bb1c2",
    note: "The tectorial membrane covers the sensory cells. Relative movement bends the outer bundles and stirs the fluid around the inner bundle.",
  },
];
export function hairStudy(parent: string, target: string): Study {
  const s = sensory.find((x) => x.id === target);
  return {
    kind: "hair",
    parent: ["cochlea", "cochlear-duct"].includes(parent.split("~")[0]) ? parent : "cochlea~ear",
    target: s?.id ?? "",
    sites: sensory,
    metrics: ["brainFlow"],
    back: parent.startsWith("cochlear-duct") ? "Back to section" : "Back to cochlea",
    title: s?.name ?? "How does a nerve hear?",
    note:
      s?.note ??
      "Watch one patch of cells ride the wave. The gold tips bend, channels open and the inner cell signals a nerve. Change the pitch. The patch stays in place.",
    scope: "Representative sensory patch",
    reading: () => "",
  };
}

const turn: Site[] = [
  {
    id: "vestibuli",
    name: "Upper space",
    color: "#5cb5d1",
    note: "The scala vestibuli carries pressure changes from the oval window. Perilymph fills this space and the one below.",
  },
  {
    id: "duct",
    name: "Cochlear duct",
    color: "#4bd9b7",
    note: "The middle wedge is the scala media. Its potassium-rich fluid bathes the hair bundles. The sloping roof separates this fluid from the upper space.",
  },
  {
    id: "tympani",
    name: "Lower space",
    color: "#5294dc",
    note: "The scala tympani reaches the round window. A pressure difference across the partition moves the floor and its hair cells.",
  },
  {
    id: "slope",
    name: "Sloping roof",
    color: "#82d0bc",
    note: "Reissner’s membrane keeps the endolymph of the duct separate from the perilymph above.",
  },
  {
    id: "partition",
    name: "Moving floor",
    color: "#e69966",
    note: "The basilar membrane is narrow and stiff near the base. Toward the tip it widens and responds best to lower tones. Slide from base to tip and watch the motion rise and fall.",
  },
  {
    id: "organ",
    name: "Organ of Corti",
    color: "#ee9162",
    note: "The organ of Corti rides the floor. The inner row sends signals to nerve fibres. Three outer rows help amplify movement. Open Hair cells to look between the rows.",
  },
  {
    id: "gel",
    name: "Gel",
    color: "#7cbadb",
    note: "The tectorial membrane lies across the rows. The longest tips on outer cells touch it. Fluid motion bends the free tips of the inner cells.",
  },
  {
    id: "stria",
    name: "Outer wall",
    color: "#ec8899",
    note: "The stria vascularis is the richly supplied strip along the outer wall. It maintains the potassium-rich fluid and electrical potential in the duct.",
  },
  {
    id: "nerve",
    name: "Nerve fibres",
    color: "#6ff3c9",
    note: "Nerve endings beneath inner cells receive glutamate. Green shows the drive above rest. Open Hair cells to see the contact and try switching release off.",
  },
  {
    id: "bone",
    name: "Bony wall",
    color: "#e9b88b",
    note: "A canal in the temporal bone winds around the central core. A bony shelf projects from that core to support the inner edge of the partition.",
  },
];
export function cochlearStudy(parent: string, target: string): Study {
  const site = turn.find((s) => s.id === target);
  return {
    kind: "cochlear-duct",
    parent: parent.split("~")[0] === "cochlea" ? parent : "cochlea~ear",
    target: site?.id ?? "",
    sites: turn,
    metrics: ["brainFlow"],
    back: "Back to cochlea",
    scope: "Cochlea · one illustrated turn",
    title: site?.name ?? "Across one turn",
    note:
      site?.note ??
      "Slide along the spiral from base to tip. Where does the floor move most? The cell rows on it turn motion into a nerve signal. Try another tone at the same spot.",
    reading: () =>
      "This enlarged section uses the vibration at the selected place. Its shape and motion are illustrative.",
  };
}
