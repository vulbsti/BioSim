import type { Metric } from "./model";
export const organs = {
  pineal: [
    "Pineal gland",
    "This small structure deep in the brain releases melatonin. Light information reaches it indirectly, helping coordinate daily rhythms.",
    [],
  ],
  pituitary: [
    "Pituitary gland",
    "Below the brain, the pituitary sends hormones to several other glands. Its back portion releases the water signal ADH made in the hypothalamus.",
    [],
  ],
  thyroid: [
    "Thyroid",
    "Two lobes wrap the front and sides of the windpipe. Thyroid hormones help set how quickly tissues use energy.",
    [],
  ],
  parathyroids: [
    "Parathyroid glands",
    "These small glands sit behind the thyroid. They release parathyroid hormone to help raise blood calcium when it falls. This atlas shows four.",
    [],
  ],
  thymus: [
    "Thymus",
    "T cells mature here behind the breastbone. The thymus is most prominent early in life and much of its tissue gives way to fat with age.",
    [],
  ],
  gallbladder: [
    "Gallbladder",
    "This pouch under the liver stores and concentrates bile. It squeezes after a meal to help deliver bile to the small intestine.",
    [],
  ],
  spleen: [
    "Spleen",
    "Behind the stomach on the body’s left, the spleen filters blood, removes worn red cells and helps immune cells respond to what passes through.",
    [],
  ],
  adrenals: [
    "Adrenal glands",
    "Each kidney has a gland above it. The outer cortex makes hormones including cortisol and aldosterone. The centre releases adrenaline during stress.",
    [],
  ],
  face: [
    "Face & throat",
    "Turn the head to follow the saliva duct across the cheek. Choose Beneath to reach the teeth, or try an eyelid to follow a blink.",
    [],
  ],
  brain: [
    "Brain",
    "Slide from front to back. Tap the cut face to inspect a region. Blue marks fluid spaces. Pulse illustrates motion at the heart rate. Readings cover the whole brain.",
    ["brainFlow", "output", "map"],
  ],
  lungs: [
    "Lungs",
    "Tap a lobe, then choose Branches to see where air goes. In Activity, drag through one breath.",
    ["breaths", "tidal", "saturation"],
  ],
  heart: [
    "Heart",
    "Multiply the beats per minute by the blood moved per beat to get the amount pumped each minute.",
    ["output", "heartRate", "strokeVolume"],
  ],
  liver: [
    "Liver",
    "Sugar from the gut reaches the liver through the portal vein. Follow the liver’s fuel reserve as glycogen.",
    ["portal", "stored", "glucose"],
  ],
  stomach: [
    "Stomach",
    "Watch the wall squeeze toward the outlet. Select the wall or slide it open to follow the contents. Connections shows the atlas vessels.",
    ["stomach", "water", "gut"],
  ],
  pancreas: [
    "Pancreas",
    "As glucose changes, this gland adjusts its insulin signal. Look for the response in the liver and muscles.",
    ["insulin", "glucose", "stored"],
  ],
  gut: [
    "Intestine",
    "Digested carbohydrate enters the blood here. Follow the sugar into the portal vein on its way to the liver.",
    ["gut", "portal", "gutFlow"],
  ],
  kidneys: [
    "Kidneys",
    "Compare fluid filtered each minute with the much smaller amount leaving as urine. ADH helps the model conserve water.",
    ["urine", "gfr", "adh"],
  ],
  bladder: [
    "Bladder",
    "Urine produced by the kidneys accumulates here. Compare this running total with the rate of production.",
    ["bladder", "urine", "plasma"],
  ],
  muscle: [
    "Muscles",
    "Working muscles use more oxygen. Compare their blood supply with the total pumped by the heart.",
    ["muscleFlow", "muscleUse", "output"],
  ],
  skin: [
    "Skin",
    "Heat and effort change sweat and circulation at the surface. Watch how plasma volume changes with time.",
    ["skinFlow", "sweat", "plasma"],
  ],
  vessels: [
    "Blood vessels",
    "Arteries carry blood away from the heart and veins return it. Compare total flow with the share reaching different organs.",
    ["output", "brainFlow", "muscleFlow"],
  ],
  bones: [
    "Skeleton",
    "Rotate the frame to see how the ribs surround the chest and how the pelvis supports the spine. Open Knee to see how the thigh muscles straighten the lower leg.",
    [],
  ],
} satisfies Record<string, [string, string, Metric[]]>;
export type Region = keyof typeof organs;
export const regions = Object.keys(organs) as Region[];
export const layers = ["Organs", "Vessels", "Muscles", "Bones"] as const;
export type Layer = (typeof layers)[number];
export function studyText(focus: Region | null, view: string) {
  if (focus === "liver" && view === "activity")
    return "Two supplies meet in the liver. The portal vein brings blood from the gut. Gold shows sugar from a meal. The red artery delivers oxygenated blood. Choose Blood out to see where the two streams go.";
  if (focus === "liver" && view === "draining~activity")
    return "After mixing in small channels, blood gathers in blue hepatic veins. These drain into the large vein behind the liver on the way to the heart. Follow a branch back into the tissue.";
  if (focus === "liver" && view === "secreting~activity")
    return "Green ducts collect bile from liver cells and carry it toward the intestine. Watch the gallbladder empty after a mixed meal. Select it to follow the stored bile.";
  if (focus === "pancreas" && view === "activity")
    return "Watch the first bend squeeze food past the duct opening. Teal follows enzyme supply. Yellow-green follows bile released from storage. Pick the bend to look inside. The final join is illustrated.";
  if (!focus || !view || view === "activity") return;
  switch (focus) {
    case "liver":
      if (view === "mesenteric")
        return "These veins collect blood from the intestine. Follow the larger vessel upward to the portal vein. Only some tributaries are available here.";
      if (view === "portal")
        return "The portal vein brings sugar from the gut to the liver. Open Storage to see a small vessel between liver cells.";
      if (view === "ducts")
        return "These ducts carry bile out of the liver. Incoming sugar travels through blood vessels.";
      if (view === "supply") return "Branches of the hepatic artery bring oxygenated blood into the liver.";
      if (view === "hepatic") return "Hepatic veins carry blood from the liver back toward the heart.";
      return "Isolate the portal vein or the veins from the gut. Open Storage to see the tissue receiving the sugar.";
    case "lungs":
      return view === "diaphragm"
        ? "Watch the dome descend as the lungs expand. Compare the size of each breath at rest and during a run."
        : "Follow the airway branches in gold. The blue arteries approach the lungs from the heart. The red veins return toward it.";
    case "kidneys":
      return view === "drainage"
        ? "Trace the two ureters down to the bladder. Open Activity to see the model’s urine production along this path."
        : "Separate the vessels from the ureters. Compare the filtration rate with the much smaller flow that leaves as urine.";
    case "bladder":
      return "The two ureters enter from above. The urethra leaves below. Switch to Activity and scrub the water experiment to see the bladder fill.";
    case "stomach":
      return "Follow the esophagus down to the stomach and the green duodenum beyond it. Choose a vessel to see how it curves around the stomach.";
    case "gut":
      return "Trace the duodenum, jejunum and ileum in order, then find the large intestine around them. The readings combine the sections.";
    case "pancreas":
      return "The head sits inside the bend of the duodenum. Teal ducts carry digestive juice. The green duct brings bile. Insulin leaves in blood through the blue veins.";
    case "skin":
      return "Switch between muscles, bones and blood vessels under the same surface. Drag the slider to see how close they lie to the skin.";
    case "muscle":
    case "bones":
    case "vessels":
      return view === "inside"
        ? "Hover or hold still for a name. Tap to inspect in place, or search below. Choose Close-up to move closer."
        : "Select a neighboring part to compare its position, or choose Close-up for a closer look.";
  }
}
