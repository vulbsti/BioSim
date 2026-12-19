import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { motionAt, type MotionCue } from "../simulation/inertia";

export function gravityStudy(parent: string, target: string, motion: MotionCue): Study {
  const lift = motion === "lift";
  const sites: Site[] = [
    {
      id: "stones",
      name: "Crystals",
      color: "#ffeabc",
      note: "These tiny grains of calcium carbonate are called otoconia. They add mass to the soft sheet above the hair cells. Watch them shift together when the head accelerates or tilts.",
    },
    {
      id: "gel",
      name: "Gel",
      color: "#89dcd3",
      note: "Hair bundles reach into a gelatinous membrane under the crystals. Its upper layer can slip slightly relative to the cells below it. That shearing motion bends the bundles.",
    },
    {
      id: "bundle",
      name: "Hair bundles",
      color: "#f2ad60",
      note: "Each staircase of fine projections tilts at its base. Motion toward the tall blue-green kinocilium tends to increase this cell’s signal. Bending away decreases it.",
    },
    {
      id: "first",
      name: "Cell group A",
      color: "#7adccc",
      note: lift
        ? "The lower cells have their tall hairs toward the bottom. When the elevator starts upward the crystals lag downward. These cells respond more."
        : "These cells sit on the left of the dividing region. Their tall hairs point right. A shift to the left reduces their signal.",
    },
    {
      id: "second",
      name: "Cell group B",
      color: "#f5ad72",
      note: lift
        ? "These cells have their tall hairs toward the top. Downward shear reduces their activity. Try the braking phase to reverse the effect."
        : "The tall hairs on this side point left. A shift to the left raises the signal from this group while the cells opposite it signal less.",
    },
    {
      id: "support",
      name: "Support cells",
      color: "#c37587",
      note: "These cells fill the gaps around the hair cells. Their tops remain in the sensory surface while the overlying sheet shifts.",
    },
    {
      id: "nerve",
      name: "Nerve fibres",
      color: "#eea673",
      note: "Nerve fibres are active even when the head rests. Watch for a change in pulse spacing as the hairs bend. Bright pulses illustrate activity relative to rest.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "otolith",
    motion,
    parent,
    back: "Back to canals",
    sites,
    target: site?.id ?? "",
    metrics: [],
    title: site?.name ?? (lift ? "Can you feel a steady climb?" : "Tilt or acceleration?"),
    note:
      site?.note ??
      (lift
        ? "This upright patch belongs to the saccule. Watch the crystals lag as the lift starts, settle during steady travel and shift the other way as it brakes."
        : "On the floor of the utricle, weighted gel bends two groups of hairs. Compare tilting left with speeding up to the right. At first, both push the gel the same way."),
    scope: lift ? "Saccule · vertical" : "Utricle · horizontal",
    reading: () =>
      lift
        ? "The vertical shift is shown relative to standing still. Gravity is already present at rest. All tiny motions are enlarged."
        : "A single patch can give the same signal for tilt and sideways acceleration. Rotation signals from the canals and vision give the brain more clues.",
    replay: {
      name: "Move the head",
      span: 13,
      start: 0.215,
      label: (t) => {
        const s = motionAt(t, motion);
        return (lift ? "Saccule" : "Utricle") + " · " + s.seconds.toFixed(2) + " s";
      },
    },
  };
}

export function gravitySteps(motion: MotionCue): Moment[] {
  const tilt = motion === "tilt",
    up = motion === "lift";
  return [
    {
      start: 0,
      at: 0.025,
      name: "At rest",
      what: "The crystals sit in a soft layer. Both groups are already sending a steady signal.",
    },
    {
      start: 0.058,
      at: 0.215,
      name: tilt ? "Tilt left" : up ? "Lift starts" : "Speed up",
      what: tilt
        ? "Gravity pulls the weighted layer downhill to the left. Switch to Slide right here. Look for the same bend."
        : up
          ? "The floor of the lift pushes up. The weighted layer lags downward. The lower cells signal more."
          : "The head accelerates to the right. The crystals lag to the left, just as they do during a left tilt.",
    },
    {
      start: 0.345,
      at: 0.5,
      name: tilt ? "Hold the tilt" : "Steady speed",
      what: tilt
        ? "The head stopped turning, but gravity still pulls the gel downhill. Try the sideways ride at this instant."
        : "The head is still travelling. With no change in speed the extra shear vanishes and the signals settle.",
    },
    {
      start: 0.656,
      at: 0.785,
      name: tilt ? "Level out" : "Brake",
      what: tilt
        ? "As the head returns upright the sideways component of gravity becomes smaller."
        : up
          ? "Upward motion slows. The crystals shift up relative to the cells. The stronger group swaps sides."
          : "The head slows down. The weighted layer carries on to the right. Now the opposite cells signal more.",
    },
    {
      start: 0.915,
      at: 0.966,
      name: "Settle",
      what: tilt
        ? "The head is level again. Both signals return to their starting activity."
        : "The ride ends in a new place. The patch senses acceleration, so position alone leaves no extra bend.",
    },
  ];
}
