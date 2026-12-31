import { smooth } from "./tissue";
import type { Study, Site } from "./depth";
import { inhaleShare, inspiration } from "../simulation/smallAirway";

// One pre-meal example. Integrate a smooth start and stop so the lung
// volume holds through closure and expiration resumes from that volume.
export function swallowingBreath(second: number) {
  const gate = (a: number, b: number) => {
    const u = Math.min(1, Math.max(0, (second - a) / (b - a)));
    return { speed: u * u * (3 - 2 * u), passed: (b - a) * u ** 3 * (1 - u * 0.5) + Math.max(0, second - b) };
  };
  const down = gate(0.34, 0.82),
    up = gate(2.055, 2.47);
  const speed = 1 - down.speed + up.speed;
  const phase = (0.51 + (second - down.passed + up.passed) / 4.4) % 1;
  const fill = inspiration(phase);
  const inhaling = phase < inhaleShare;
  const slope = Math.sin(Math.PI * (inhaling ? phase / inhaleShare : (1 - phase) / (1 - inhaleShare)));
  const flow = speed * slope * (inhaling ? 1 : -inhaleShare / (1 - inhaleShare));
  return { fill, flow, label: speed < 0.005 ? "Paused" : inhaling ? "Inhale" : "Exhale" };
}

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
  const cords = step(0.39, 0.85) * (1 - step(2.03, 2.49));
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
    breathing: swallowingBreath(second),
    place,
    open,
    upper,
    airway,
    cords,
    waiting,
    arrived,
    phase,
    tongue: step(0.1, 0.85) * (1 - step(1.27, 1.99)),
  };
}

// Give the waiting material room upstream. A long sip otherwise
// reaches across the still closed sphincter before its centre moves.
export function swallowSpan(place: number, drink: boolean, openness: number) {
  const blocked = (1 - openness) * smooth(195, 242, place) * (1 - smooth(246, 268, place));
  const center = place < 0 ? place * 0.86 : place - (drink ? 10 : 7.5) * blocked;
  const length = (drink ? 24 : 17.25) * (0.65 + 0.35 * smooth(-82, -40, center)) * (1 - 0.29 * blocked);
  const width = (drink ? 6.04 : 7.74) / Math.sqrt(1 - 0.29 * blocked);
  return { center, length, width };
}

// On the central sheet a tap gives a distance from the upper gate.
// Find the corresponding moments on this swallow, including when
// the lower gate opens late. The muscle wave trails the back edge.
export function wallMoments(level: number, drink: boolean, late: boolean) {
  const crossing = (offset: (length: number) => number) => {
    let lo = 0,
      hi = lastSwallowFrame;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      const q = swallowAt(mid / 30, late);
      const { center, length } = swallowSpan(q.place, drink, q.open);
      if (center + offset(length) < level) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const before = crossing((length) => length + 24);
  const passing = crossing(() => 0);
  const squeeze = crossing((length) => -length - 11);
  const after = crossing((length) => -length - 34);
  return { before, passing, squeeze, after };
}
export function sectionName(level: number) {
  return level < 92 ? "Upper esophagus" : level < 168 ? "Mid esophagus" : "Lower esophagus";
}

export function wallPhase(phase: ReturnType<typeof swallowAt>, level: number, drink: boolean) {
  const { center, length } = swallowSpan(phase.place, drink, phase.open);
  const past = center - level;
  if (past < -length - 10) return "Ahead of swallow";
  if (past < -length * 0.65) return "Opening";
  if (past < length * 0.75) return drink ? "Sip passing" : "Bite passing";
  if (past < length + 3) return "Drawing in";
  if (past < length + 22) return "Squeezing";
  return past < length + 32 ? "Relaxing" : "At rest";
}

// A fixed view names the scene. In Follow, the location travels
// with the mouthful even if the opening is delayed.
export function swallowLocation(view: string, phase: ReturnType<typeof swallowAt>) {
  if (view === "at-wall") return "Esophagus";
  if (view === "filling") return "Stomach";
  if (view === "entrance") return "Stomach inlet";
  if (view === "oral") return "Mouth";
  if (view === "chest") return "Chest";
  if (view === "follow" || view === "with-bite")
    return phase.waiting ? "Esophagus" : phase.phase === "Through the inlet" ? "Stomach inlet" : phase.phase;
  return view === "route" ? "Swallowing" : "Throat";
}

export function swallowPart(view: string, key: string, place?: number) {
  if (view === "at-wall") return key === "tube" || key === "bolus";
  if (view === "with-bite") {
    if (place === undefined)
      return ["bolus", "tongue", "palate", "tube", "upper", "inlet", "folds"].includes(key);
    if (key === "bolus" || key === "tube") return true;
    if (key === "tongue" || key === "palate") return place < 0;
    if (key === "upper") return place < 46;
    if (key === "inlet") return place > 180;
    return key === "folds" && place > 244;
  }
  if (view === "chest")
    return ["airway", "bronchi", "lungs", "diaphragm", "bolus", "tube", "inlet", "stomach"].includes(key);
  if (["bronchi", "lungs", "diaphragm"].includes(key)) return view === "route";
  if (view === "under-folds") return ["airway", "cords"].includes(key);
  if (view === "throat") return ["airway", "flap", "cords", "hyoid", "upper", "bolus"].includes(key);
  if (view === "entrance") return ["inlet", "bolus", "tube", "stomach", "folds"].includes(key);
  if (view === "oral") return ["tongue", "palate", "airway", "flap", "upper", "bolus", "tube"].includes(key);
  return !["flap", "cords", "hyoid", "upper"].includes(key);
}

// The rim of the moving window can hide a small part of a structure.
// Offer the keyboard route while its working region is in the section.
const firstSites = [false, true].map((water) => swallowStudy(water, "", "").sites);
export function firstSwallowParts(q: ReturnType<typeof swallowAt>, water: boolean) {
  const s = q.place;
  const gate = (open: number) => (open < 0.08 ? "Closed" : open > 0.94 ? "Open" : "Partly open");
  const parts: { id: string; name: string; note: string; action: string; view: string }[] = [];
  function add(id: string, when: boolean, action: string, view: string) {
    if (!when) return;
    const part = firstSites[Number(water)].find((site) => site.id === id)!;
    parts.push({ id, name: part.name, note: part.note ?? "", action, view });
  }
  add(
    "bolus",
    s < (water ? 311 : 276),
    s < -63
      ? "On the tongue"
      : s < 10
        ? "Behind airway"
        : q.waiting
          ? "Held above inlet"
          : s < 232
            ? "Moving down"
            : "At the inlet",
    s > 211 ? "entrance" : "follow",
  );
  add(
    "tongue",
    s < -27,
    q.tongue > 0.4 ? "Pushing back" : water ? "Holds the sip" : "Holds the bite",
    "oral",
  );
  add("palate", s < -41, s < -82 ? "Roof of mouth" : "Lifts at back", "oral");
  add("airway", s >= -69 && s < 0, q.airway > 0.9 ? "Entry closed" : "Entry closing", "throat");
  add("flap", s >= -63 && s < 0, q.airway > 0.9 ? "Folded back" : "Folding back", "throat");
  add("cords", s >= -57 && s < 0, q.cords > 0.9 ? "Closed" : "Closing", "throat");
  add("hyoid", s >= -73 && s < -8, q.airway > 0.9 ? "Lifted forward" : "Moving up", "throat");
  add("upper", s > -40 && s < 39, gate(q.upper), "throat");
  add(
    "tube",
    s > -54 && s < 274,
    s < 0 ? "Throat wall" : q.waiting ? "Stretched" : "Squeezes behind",
    "follow",
  );
  add("inlet", s > 207, gate(q.open), "entrance");
  add("folds", s > 232, "Receive the " + (water ? "sip" : "bite"), "entrance");
  return parts;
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
      id: "palate",
      name: "Palate",
      color: "#efb791",
      note: "The hard roof gives the tongue something to press against. Watch the gap close behind the mouthful from front to back. The soft part lifts at the rear to help close the way to the nose.",
    },
    {
      id: "airway",
      name: "Airway",
      color: "#8dcdd9",
      note: "The voice box lifts. The airway closes at several levels. The epiglottis folds back as the mouthful passes behind the airway.",
    },
    {
      id: "bronchi",
      name: "Bronchi",
      color: "#89e0d8",
      note: "At the fork the windpipe divides. One branch enters each lung. The blue-green bands track air movement and pause during the swallow.",
    },
    {
      id: "lungs",
      name: "Lungs",
      color: "#ed9b95",
      note: "As the mouthful passes the windpipe, the lungs briefly hold their volume. In this example exhalation resumes while the mouthful is still in the esophagus.",
    },
    {
      id: "diaphragm",
      name: "Diaphragm",
      color: "#ed886a",
      note: "This sheet of muscle moves down as you breathe in. The food tube passes through it to reach the stomach. Watch it pause while the airway closes.",
    },
    {
      id: "flap",
      name: "Epiglottis",
      color: "#edb68b",
      note: "This flexible leaf bends back over the entrance to the voice box as it rises. The vocal folds close underneath it. Follow the mouthful behind both.",
    },
    {
      id: "cords",
      name: "Vocal folds",
      color: "#ffe6c1",
      note: "Two folds meet across the windpipe during the swallow. The little cartilages at the back help draw them together. They part again for breathing.",
    },
    {
      id: "hyoid",
      name: "Hyoid",
      color: "#ffe0b4",
      note: "This bone below the tongue moves up and forward with the voice box. The movement helps open the upper esophagus while the airway is protected.",
    },
    {
      id: "upper",
      name: "Upper gate",
      color: "#fa9b84",
      note: "At the top of the esophagus, a band of muscle relaxes. The voice box moves forward, the gate opens behind it and a squeeze follows the mouthful down.",
    },
    {
      id: "bolus",
      name: water ? "Sip" : "Bite",
      color: water ? "#7bd7fc" : "#ffc768",
      note: water
        ? "Blue marks one sip. At the upper gate, water can flow in a ring around swallowed air. Watch it gather again farther down and spread out on arrival."
        : "Look for the pieces packed together on the tongue. This soft mouthful is called a bolus. Follow its changing shape through the throat and into the stomach.",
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
      (parent.startsWith("chew")
        ? "The bite is gathered on the tongue. Press play to follow the pieces as the tongue pushes back. Return to chewing to pick up where you left off."
        : "Watch the tongue push back and the airway close. A squeeze travels down the esophagus behind the mouthful. Try delaying the opening at the lower end."),
    opening: "Open the esophagus",
    scope: "One swallow",
    metrics: water ? ["water"] : ["stomach"],
    reading: () => "Replay one mouthful. The full amount reaches the stomach by minute zero.",
  };
}
export function passageNote(phase: ReturnType<typeof swallowAt>, water: boolean) {
  const item = water ? "sip" : "bite";
  if (phase.waiting)
    return (
      "The " + item + " is held above the closed inlet. Switch to usual opening and compare at this instant."
    );
  if (phase.place >= 318)
    return (
      (water
        ? "The sip has spread across the stomach lining."
        : "The bite rests on the folds in the stomach.") +
      " Watch the stomach fill as the rest arrives. At 0:00 you can follow the full " +
      (water ? "drink." : "meal.")
    );
  if (phase.arrived)
    return water
      ? "Water spreads along the folds as it reaches the stomach."
      : "The pieces reach the stomach together. Watch them settle against the folds.";
  if (phase.place > 244)
    return "The lower ring of muscle is relaxed. The " + item + " can pass into the stomach.";
  if (phase.place > 14)
    return (
      "A ring of muscle contracts behind the " +
      item +
      ". Watch the wall stretch ahead of it and close behind it."
    );
  if (phase.place > -63)
    return "The " + item + " passes behind the airway. The upper gate lets it into the esophagus.";
  if (phase.tongue > 0.035)
    return (
      "The tongue presses against the roof of the mouth. Follow the " +
      item +
      " as it moves back toward the throat."
    );
  return "";
}
