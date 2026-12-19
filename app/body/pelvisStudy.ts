import type { Study, Site } from "./depth";

const sites: Site[] = [
  {
    id: "uterus",
    name: "Uterus",
    color: "#e57870",
    note: "The uterus is a muscular organ between the bladder and rectum. Turn the pelvis sideways and bring the bladder back into view to see how they fit.",
  },
  {
    id: "ovary-l",
    name: "Left ovary",
    color: "#f8c984",
    note: "This ovary is on the person’s left. Follicles can mature within it. Its hormones travel in blood and change the lining of the uterus.",
  },
  {
    id: "ovary-r",
    name: "Right ovary",
    color: "#f8c984",
    note: "Both ovaries can release eggs. The side can vary between cycles. Look just above this ovary for the fringed opening of the right tube.",
  },
  {
    id: "tube-l",
    name: "Left tube",
    color: "#ffb490",
    note: "The uterine tube curves from the uterus toward the ovary. Its fringed end opens into the pelvic cavity. There is a gap between the tube and the ovary.",
  },
  {
    id: "tube-r",
    name: "Right tube",
    color: "#ffb490",
    note: "Cilia on the lining and muscle in the wall help move an egg toward the uterus. The wide part of this tube narrows as it approaches the uterine wall.",
  },
  {
    id: "fringe",
    name: "Fimbriae",
    color: "#ff9086",
    note: "These folds fringe the open ends of the tubes. Currents produced by beating cilia help guide a released egg into an opening.",
  },
  {
    id: "fundus",
    name: "Fundus",
    color: "#ffa38a",
    note: "The dome of the uterus lies above where the tubes enter. It tips forward, over the bladder, in this reference.",
  },
  {
    id: "cervix",
    name: "Cervix",
    color: "#e79ca1",
    note: "The narrow lower end of the uterus projects into the vagina. The cervical canal links the uterine cavity with the vagina.",
  },
  {
    id: "canal",
    name: "Vagina",
    color: "#da9395",
    note: "This muscular canal extends below the cervix, behind the bladder and in front of the rectum. Menstrual fluid passes through it.",
  },
  {
    id: "artery",
    name: "Uterine arteries",
    color: "#ff6662",
    note: "Two arteries approach the sides of the uterus near the cervix. The red pulse follows this run’s heart rate. Fine branches in the uterine wall are beyond this view.",
    trace: "heartRate",
  },
  {
    id: "vein",
    name: "Uterine veins",
    color: "#99afff",
    note: "Blood drains through veins on each side of the uterus into the internal iliac veins. Only the local vessels are shown.",
  },
  {
    id: "cords",
    name: "Ovarian ligaments",
    color: "#efc29f",
    note: "Short ligaments connect the ovaries to the uterus. The upper bands suspend the ovaries from the pelvic wall and carry their blood vessels.",
  },
  {
    id: "folds",
    name: "Peritoneal folds",
    color: "#eda673",
    note: "Thin sheets support the tubes and ovaries. These portions of the broad ligament are called the mesosalpinx and mesovarium.",
  },
  {
    id: "supports",
    name: "Uterine ligaments",
    color: "#e5bd97",
    note: "Cardinal and uterosacral ligaments support the cervix. The round ligaments travel forward and help maintain the tilt of the uterus.",
  },
  {
    id: "bladder",
    name: "Bladder",
    color: "#edb58d",
    note: "Urine collects in this sac in front of the uterus. This reference holds its shape. Open Filling to experiment with bladder volume in the main model.",
  },
  {
    id: "rectum",
    name: "Rectum",
    color: "#e08276",
    note: "The last part of the large intestine descends behind the uterus and vagina, in front of the sacrum.",
  },
  {
    id: "sacrum",
    name: "Sacrum & coccyx",
    color: "#e8cea8",
    note: "The wedge at the base of the spine forms the back of the pelvis. The small tailbone sits below it.",
  },
  {
    id: "hips",
    name: "Iliac bones",
    color: "#e8cea8",
    note: "These are the two broad upper wings of the hip bones. Choose Pelvis to see their full span. This reference shows only part of the bony ring.",
  },
];

export function pelvisStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "pelvis",
    parent,
    back: parent.startsWith("reservoir") ? "Back to filling" : "Back to bladder",
    target: site?.id ?? "",
    sites,
    title: site?.name ?? "Where do the tubes open?",
    note:
      site?.note ??
      "Find the two gold ovaries. Follow each pink tube from the uterus to its open fringe. Rotate the view and slide toward Surroundings to see the bladder in front and rectum behind.",
    scope: "Pelvic anatomy",
    metrics: ["heartRate"],
    opening: "Fade pelvic surroundings",
    reading: () =>
      "Separate female reference from the Human Reference Atlas. The red pulse illustrates heart rate. Organ shapes belong to this reference.",
  };
}
