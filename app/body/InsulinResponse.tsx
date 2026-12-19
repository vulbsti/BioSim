import { display, type Frame, type Metric, type Series } from "./model";

// Both directions use the same two timelines. A normal mixed-meal run
// would compare with carbs alone and a carb-only run would compare with rest.
export function usualSensitivity(run: Series): Series {
  if (run.id !== "meal" || run.trial !== "sensitivity") return run;
  return { ...run, trial: null, frames: run.reference, reference: run.frames };
}

export function responseNote(usual: Frame, half: Frame, metric: Metric, both: boolean) {
  if (metric === "portalInsulin")
    return "Follow the teal branches from the pancreas into the liver. Choose Liver out to see what continues into the veins.";
  if (metric === "liverInsulin")
    return "Watch the teal signal fade as liver cells take up insulin. Select the liver to locate it, or choose its name to enter one lobule.";
  if (metric === "insulin" && !both)
    return "After the liver, insulin travels through the heart and lungs and out into the arteries. Choose Effect to see how muscle responds.";
  if (metric === "action")
    return "Purple carriers help sugar cross into muscle. Watch how many reach the surface as insulin action changes. Gold branches show sugar stored from this meal.";
  if (metric === "release")
    return "Teal packets leave the pancreas. The release rate can fall while insulin is still travelling in blood. Compare release with the signal in the arteries.";
  if (metric === "mealMuscle")
    return "Gold branches grow as muscle stores sugar from this meal. The reading adds up new stores across all skeletal muscles.";
  if (both) {
    if (
      half.insulin > usual.insulin + 0.005 &&
      half.action < usual.action - 0.005 &&
      half.mealMuscle < usual.mealMuscle - 0.005
    )
      return "The lower row has more insulin in blood, yet muscle responds less. Compare the purple carriers, then the gold stores.";
    return "Same meal, same minute. Compare insulin released by the pancreas with the response in muscle. Enter any sample to see it up close.";
  }
  return "Follow teal insulin from the pancreas to muscle. Choose Compare both to see how sensitivity changes the purple carriers and gold stores.";
}

export function responseDifference(usual: Frame, half: Frame, metric: Metric) {
  const gap = (key: "mealMuscle" | "glucose") => Number(display(half, key)) - Number(display(usual, key));
  const grams = gap("mealMuscle"),
    glucose = gap("glucose");
  if (metric === "liverInsulin") {
    if (!half.insulinBalance || !usual.insulinBalance)
      return "At the start there is no preceding interval. Scrub ahead to measure how much insulin the liver removes.";
    const gain = half.insulinBalance.entering / usual.insulinBalance.entering - 1;
    const duration = Math.round(half.insulinBalance.seconds);
    if (gain > 0.01 && Math.abs(half.removedInsulin - usual.removedInsulin) < 0.1)
      return (
        "At half sensitivity " +
        Math.round(100 * gain) +
        "% more insulin entered the liver in " +
        duration +
        " seconds. It removed about the same fraction in both runs."
      );
    return (
      "In " +
      duration +
      " seconds the liver removed " +
      display(usual, "removedInsulin") +
      "% of incoming insulin at usual sensitivity and " +
      display(half, "removedInsulin") +
      "% at half sensitivity."
    );
  }
  if (metric === "portalInsulin")
    return "Portal and arterial insulin use the same baseline, the resting arterial level. Blood mixes on this route, so the difference alone cannot measure liver clearance.";
  if (metric === "release" || metric === "insulin")
    return half.release > usual.release + 0.005 && glucose > 0.05
      ? "More glucose remains in blood at half sensitivity. The pancreas responds by releasing more insulin."
      : "The pancreas adjusts release as blood glucose changes. Both runs start with the same meal.";
  if (metric === "action") {
    if (Math.abs(half.insulin - 1) < 0.005)
      return "At rest the signal and response are both 1×. Scrub forward to see the gap open.";
    return (
      "At half sensitivity, action sits halfway between 1× and the blood signal of " +
      display(half, "insulin") +
      "×. That gives " +
      display(half, "action") +
      "× action."
    );
  }
  if (metric === "mealMuscle" && Math.abs(glucose) > 0.05)
    return (
      "At half sensitivity, blood glucose is " +
      Math.abs(glucose).toFixed(1) +
      " mg/dL " +
      (glucose > 0 ? "higher" : "lower") +
      " at this minute. The liver also handles sugar."
    );
  if (Math.abs(grams) >= 0.005)
    return (
      "At half sensitivity, muscle holds " +
      Math.abs(grams).toFixed(2) +
      " g " +
      (grams < 0 ? "less" : "more") +
      " sugar from this meal at this minute."
    );
  return "Both runs use the same meal. Scrub forward to compare sugar stored by muscle as insulin rises.";
}

const levels = [
  ["insulin", "Blood insulin"],
  ["action", "Muscle response"],
] as const;
export function InsulinResponse({
  usual,
  half,
  trace,
  metric,
}: {
  usual: Frame;
  half: Frame;
  metric: Metric;
  trace: (metric: Metric) => void;
}) {
  // Hold the scale steady through the peak, even for a 120 g mixed meal.
  const scale = Math.max(5, Math.ceil(half.insulin), Math.ceil(usual.insulin));
  return (
    <div className="signalPlot" role="group" aria-label="Blood signal and response on the same scale">
      <div className="signalKey">
        {levels.map(([key, title]) => (
          <button
            key={key}
            className={key}
            onClick={() => trace(key)}
            aria-label={"Compare " + title.toLowerCase()}
            aria-pressed={metric === key}
          >
            {title}
          </button>
        ))}
      </div>
      {[usual, half].map((frame, i) => (
        <div className="signalRow" key={i}>
          <span>{i ? "Half" : "Usual"}</span>
          {levels.map(([key, title]) => (
            <div key={key} className={key}>
              <div aria-hidden="true">
                <i style={{ width: (frame[key] * 100) / scale + "%" }} />
                <b style={{ left: 100 / scale + "%" }} />
              </div>
              <strong aria-label={title + " " + display(frame, key) + " times baseline"}>
                {display(frame, key)}×
              </strong>
            </div>
          ))}
        </div>
      ))}
      <div className="signalHint">
        White marks rest (1×). Half sensitivity halves only the change from rest.
      </div>
    </div>
  );
}
