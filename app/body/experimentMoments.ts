import { display, timeLabel, type Frame, type Series, type Metric } from "./model";

// Jump within this experiment. A frame index is a position on the body
// clock. It is not a local replay time or an assumed time to absorption.
export type ExperimentMoment = { at: number; name: string; clock: string; note: string };
export function experimentMoments(data: Series, metric: Metric): ExperimentMoment[] {
  const { id, frames, trial } = data;
  const end = frames.length - 1;
  const result: ExperimentMoment[] = [];
  const stamp = (i: number) => timeLabel(frames[i].time);
  function add(at: number, name: string, note: string) {
    if (at < 0 || result.some((p) => p.at === at)) return;
    result.push({ at, name, clock: stamp(at), note });
  }
  function highest(key: Metric) {
    const best = frames.reduce((at, f, i) => (f[key] > frames[at][key] ? i : at), 0);
    if (best === 0 || best === end || display(frames[best], key) === display(frames[0], key)) return -1;
    return best;
  }
  if (id === "meal" && (metric === "bileRelease" || metric === "bileStore")) {
    const peak = highest("bileRelease");
    if (peak < 0) return [];
    add(
      0,
      "Start",
      "The model starts with a full store. Compare the size of the pouch with its shape later in this meal.",
    );
    add(
      peak,
      "Peak release",
      `Bile leaves fastest now. The gallbladder still has ${display(frames[peak], "bileStore")}% of its starting store.`,
    );
    add(
      end,
      "2 h",
      `The gallbladder has ${display(frames[end], "bileStore")}% of its starting store left. Compare its size with the start of the meal.`,
    );
    return result;
  }
  // Preserve the before/during/after comparison in the walking trial.
  if (id === "meal" && trial !== "walk" && ["glucose", "stomachProtein", "stomachFat"].includes(metric)) {
    const carb = metric === "glucose",
      protein = metric === "stomachProtein";
    const what = carb ? "carbohydrate" : protein ? "protein" : "fat";
    const stomach = carb ? "stomach" : protein ? "stomachProtein" : "stomachFat";
    const intestine = carb ? "gut" : protein ? "gutProtein" : "gutFat";
    const other = carb ? "glucose" : protein ? "proteinUptake" : "fatUptake";
    const label = carb ? "Peak glucose" : "Peak uptake";
    const gut = highest(intestine),
      peak = highest(other);
    const left = (f: Frame) => (f[stomach] + f[intestine]).toFixed(1);
    add(
      0,
      "Start",
      `The stomach holds the meal. Watch the first portions leave through the outlet. The labels follow ${what}.`,
    );
    add(
      end,
      "2 h",
      `The stomach and intestine still hold ${left(frames[end])} g of the meal’s ${what}. Use the bar under the body to see where the rest went.`,
    );
    if (gut >= 0) {
      const here = frames[gut];
      const amount = `The intestine holds its largest amount of ${what}, ${display(here, intestine)} g.`;
      const contrast =
        peak < 0
          ? ""
          : peak === gut
            ? carb
              ? " Blood glucose peaks at this time too."
              : " Uptake peaks at this time too."
            : ` ${carb ? "Blood glucose" : "Uptake"} peaks ${peak < gut ? "earlier" : "later"}, at ${stamp(peak)}.`;
      add(gut, "Most in gut", amount + contrast);
    }
    if (peak >= 0) {
      const here = frames[peak];
      const whatPeaks = carb
        ? `Blood glucose peaks at ${display(here, other)} mg/dL.`
        : `Uptake peaks at ${display(here, other)} g/min.`;
      add(
        peak,
        label,
        `${whatPeaks} The stomach still holds ${display(here, stomach)} g of ${what}. Look at how much has reached the intestine.`,
      );
    }
  } else if (id === "drink" && trial === "filtration" && (metric === "urine" || metric === "bladder")) {
    const usual = data.reference;
    const atUsual = usual.reduce((best, f, i) => (f.urine > usual[best].urine ? i : best), 0);
    const atLower = highest("urine");
    const compare = (i: number) => {
      const a = frames[i],
        b = usual[i];
      return (
        "At 70% capacity the kidneys make " +
        display(a, "urine") +
        " mL/min compared with " +
        display(b, "urine") +
        " at usual capacity. The bladder holds " +
        display(a, "bladder") +
        " mL compared with " +
        display(b, "bladder") +
        "."
      );
    };
    add(0, "Start", "The two runs start with the same drink and an empty bladder.");
    if (atUsual > 0 && atUsual < end && display(usual[atUsual], "urine") !== display(usual[0], "urine")) {
      add(atUsual, atUsual === atLower ? "Both peak" : "Usual peak", compare(atUsual));
    }
    if (atLower > 0) add(atLower, "70% peak", compare(atLower));
    add(end, "2 h", compare(end));
  } else if (id === "drink" && metric === "urine") {
    const gut = highest("intestinalWater"),
      uptake = highest("waterUptake"),
      peak = highest("urine");
    const lag = uptake >= 0 && peak > uptake ? (frames[peak].time - frames[uptake].time) / 60 : undefined;
    add(
      0,
      "Start",
      "The drink starts in the stomach. The kidneys are already making urine from water in the body. Watch the green curve rise as the intestine absorbs the drink.",
    );
    add(
      end,
      "2 h",
      `${display(frames[end], "absorbed")} mL of the drink has been absorbed. The bladder collects urine from all body water, including water already present before the drink.`,
    );
    if (gut >= 0)
      add(
        gut,
        "Most in gut",
        `The intestine holds ${display(frames[gut], "intestinalWater")} mL of the drink. ` +
          (gut === uptake && lag !== undefined
            ? `Uptake peaks at ${display(frames[gut], "waterUptake")} mL/min. Urine production peaks ${lag} min later.`
            : `The kidneys make ${display(frames[gut], "urine")} mL/min of urine.`),
      );
    if (peak >= 0)
      add(
        peak,
        "Peak urine",
        (lag !== undefined
          ? `Uptake peaked ${lag} min ago and is now ${display(frames[peak], "waterUptake")} mL/min. `
          : "") +
          `The kidneys now make ${display(frames[peak], "urine")} mL/min of urine. The gold tubes carry it to the bladder.`,
      );
  } else if (id === "heat" && metric === "sweat") {
    const total = (f: Frame) => f.vapor + f.runoff;
    const half = frames.findIndex((f) => total(f) >= total(frames[end]) / 2);
    const note = (f: Frame) =>
      `${display(f, "vapor")} mL has evaporated, cooling the skin. Another ${display(f, "runoff")} mL has run off.`;
    add(
      0,
      "Start",
      "Watch the skin and the first droplets. Compare the sweat that evaporates with the drops that run off.",
    );
    add(end, "1 h", note(frames[end]));
    if (half > 0 && half < end)
      add(
        half,
        "Half the sweat",
        "The glands have released about half the hour’s sweat. " + note(frames[half]),
      );
  }
  return result.sort((a, b) => a.at - b.at);
}
