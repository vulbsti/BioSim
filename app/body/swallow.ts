import type { Study, Site } from "./depth";

// A single representative mouthful before the body clock starts. Times are
// for illustration. Along the centreline 0 is the upper sphincter, 266 is
// the distal junction. The model changes location, never meal inventory.
export const lastSwallowFrame = 330;
export function swallowAt(second: number, late = false) {
  const step = (a: number, b: number) => {
    const x = Math.max(0, Math.min(1, (second - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const u = Math.min(1, Math.max(0, (second - 1.85) / 5.1));
  const place =
    -112 +
    52 * step(0.12, 1.04) +
    60 * step(0.8, 1.96) +
    242 * (u + 0.098 * Math.sin(Math.PI * u)) +
    79 * step(late ? 8.95 : 6.95, late ? 10.72 : 8.72);
  // The distal zone relaxes ahead of the wave. In the fictional contrast
  // relaxation comes late, so material waits above it before being released.
  const open =
    step(late ? 8.5 : 1.46, late ? 9.27 : 2.42) * (1 - step(late ? 10.22 : 8.22, late ? 10.91 : 8.91));
  const airway = step(0.58, 1.04) * (1 - step(1.88, 2.28));
  const upper = step(1.06, 1.62) * (1 - step(2.18, 2.63));
  const waiting = late && second >= 6.95 && second < 8.95;
  const arrived = place >= 288;
  const phase =
    place < -63
      ? "Mouth"
      : place < 14
        ? "Throat"
        : waiting
          ? "Held above entry"
          : place < 244
            ? "Esophagus"
            : arrived
              ? "Stomach"
              : "Through the inlet";
  return {
    place,
    open,
    upper,
    airway,
    waiting,
    arrived,
    phase,
    tongue: step(0.1, 0.85) * (1 - step(1.27, 1.99)),
  };
}

export function swallowStudy(water: boolean, parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "tongue",
      name: "Tongue",
      color: "#f49391",
      note:
        "The tongue lifts against the roof of the mouth. A wave of contact pushes " +
        (water ? "water" : "chewed food mixed with saliva") +
        " back into the throat.",
    },
    {
      id: "airway",
      name: "Airway",
      color: "#8dcdd9",
      note: "The voice box lifts. The airway closes at several levels. The epiglottis folds back as the mouthful passes behind the airway.",
    },
    {
      id: "bolus",
      name: water ? "Sip" : "Bite",
      color: water ? "#7bd7fc" : "#ffc768",
      note: water
        ? "Blue marks one sip. The throat guides it into the esophagus. After the last sip, the water experiment starts with the whole drink in the stomach."
        : "The soft mass of food is called a bolus. Watch it stretch through the narrow entrance. This is one bite from the meal.",
    },
    {
      id: "tube",
      name: "Wall",
      color: "#de897b",
      note: "A band of muscle narrows the passage behind the mouthful. The wall stretches around it, then relaxes as the wave moves on. This is peristalsis.",
    },
    {
      id: "inlet",
      name: "Inlet",
      color: "#eeb29d",
      note: "The lower esophageal sphincter normally relaxes ahead of the wave. At 8.3 s, try a late opening. Watch the bite or sip wait above the stomach.",
    },
    {
      id: "folds",
      name: "Folds",
      color: "#eb9074",
      note: "These folds in the stomach lining are called rugae. They can flatten as the stomach fills. This replay shows the lining receiving one mouthful.",
    },
    {
      id: "stomach",
      name: "Stomach",
      note: "Open the wall to see the folds where the bite or sip lands. The experiment clock begins after all the food or water arrives.",
    },
  ];
  const pick = sites.find((s) => s.id === target);
  return {
    kind: "swallow",
    parent: parent || "esophagus",
    target: pick?.id ?? "",
    sites,
    title: pick?.name ?? (water ? "One sip" : "One bite"),
    back:
      parent === "body"
        ? "Back to body"
        : parent.startsWith("chew")
          ? "Back to chewing"
          : parent.startsWith("cutaway")
            ? "Back to cutaway"
            : "Back to stomach",
    note:
      pick?.note ??
      "Watch the tongue push back and the airway close. A squeeze travels down the esophagus behind the mouthful. Try delaying the opening at the lower end.",
    opening: "Open the esophagus",
    scope: "One swallow",
    metrics: water ? ["water"] : ["stomach"],
    reading: () => "Replay one mouthful. The full amount reaches the stomach by minute zero.",
  };
}
