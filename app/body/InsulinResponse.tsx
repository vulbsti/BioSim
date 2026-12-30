import { betaNumber, extraPackets } from "./isletSites";
import { recruitment, sampleAtSite } from "./recruitment";
import type { TissueMatch } from "./pairedMeal";
import { display, type Frame, type Metric, type Series } from "./model";

// Both directions use the same two timelines. A normal mixed-meal run
// would compare with carbs alone and a carb-only run would compare with rest.
export function usualSensitivity(run: Series): Series {
  if (run.id !== "meal" || run.trial !== "sensitivity") return run;
  return { ...run, trial: null, frames: run.reference, reference: run.frames };
}

export function extraReleaseNote(usual: Frame, half: Frame, match?: TissueMatch) {
  const id = match?.kind === "islet" ? match.id : "";
  if (match && !betaNumber(id)) return;
  const more = Math.max(usual.release, half.release),
    less = Math.min(usual.release, half.release);
  const n = extraPackets(more, less, id);
  if (!n)
    return id
      ? "There is no extra packet at this cell. Turn off Extra only to see shared releases."
      : "Both rates give the same number of illustrated packets at this minute. Turn off Extra only to see all releases.";
  const where = half.release > usual.release ? "at half sensitivity" : "at usual sensitivity";
  return id
    ? "This cell shows " +
        n +
        " extra " +
        (n === 1 ? "packet " : "packets ") +
        where +
        ". Choose Pancreas, then One release to see a packet open."
    : "Shared releases are hidden. The " +
        n +
        " extra " +
        (n === 1 ? "packet illustrates" : "packets illustrate") +
        " the higher release " +
        where +
        ". Tap a teal packet to find its cell.";
}

export function matchNote(match: TissueMatch, usual: Frame, half: Frame, compareGrowth = false) {
  const ring = match.kind === "uptake" ? sampleAtSite(match.id) : undefined;
  if (ring) {
    const a = recruitment(usual, 1),
      b = recruitment(half, 1);
    if (!a.sugar || !b.sugar)
      return "Pick a minute when glucose from this meal is reaching muscle and storage is growing in both examples. Try minute 60.";
    const top = ring.index < a.recruited,
      bottom = ring.index < b.recruited;
    if (top && !bottom)
      return "At usual sensitivity a purple GLUT4 carrier arrives here and takes sugar into muscle. At half sensitivity this site gets no carrier. The same ring stays outside.";
    if (bottom && !top)
      return "Only the half sensitivity example has a transporter at this site. Scrub to the end to compare the two rings.";
    return top
      ? "Both cells get a transporter at this spot. Watch the purple protein close around a gold ring, then open inside the cell."
      : "Neither cell delivers a transporter to this spot. Both rings stay outside in this example. Try a different ring.";
  }
  if (match.key === "reserve.glycogen") {
    const a = display(usual, "mealMuscle"),
      b = display(half, "mealMuscle");
    if (a === "0.00" && b === "0.00")
      return "The muted cores were here before the meal. Move the clock forward to see muscle store sugar as branches of glycogen.";
    return (
      "Muscle links sugar into glycogen. " +
      (compareGrowth ? "Gold shows the amount in both examples. Blue marks any extra growth. " : "") +
      "All skeletal muscles together store " +
      a +
      " g at usual sensitivity and " +
      b +
      " g at half sensitivity."
    );
  }
  if (match.key === "reserve.action" || match.key === "uptake.carrier") {
    const a = recruitment(usual, 1).recruited,
      b = recruitment(half, 1).recruited;
    if (!(a || b))
      return "Muscle already has some carriers at rest. Move forward in the meal to see additional GLUT4 proteins arrive at the surface.";
    if (b < a && half.insulin > usual.insulin)
      return "Purple GLUT4 proteins carry sugar into muscle. With half sensitivity, more insulin circulates but the weaker response brings fewer carriers to the surface. Counts are illustrative.";
    return "Purple GLUT4 proteins carry sugar into muscle. Insulin helps move more to the surface. The number drawn illustrates the response and can look the same when the readings are close.";
  }
  return match.note;
}

export function muscleResponseNote(frame: Frame, stored: boolean) {
  if (stored)
    return (
      (frame.mealMuscle < 0.005
        ? "There is no visible store from this meal yet."
        : "Gold marks glucose from this meal now held as glycogen across all skeletal muscles.") +
      " Choose Response to see how the muscle is responding to insulin right now."
    );
  const { recruited } = recruitment(frame, 1);
  return !recruited
    ? "The muscle is near its resting response. Existing carriers still let glucose in. Move the meal clock forward to see more carriers arrive."
    : "Purple shows the muscle response to insulin. In this example, " +
        recruited +
        " extra " +
        (recruited === 1 ? "carrier reaches" : "carriers reach") +
        " the surface to let glucose in. Choose Stored to see how much has accumulated across all skeletal muscles.";
}

export function responseNote(usual: Frame, half: Frame, metric: Metric, both: boolean) {
  if (metric === "portalInsulin" && !both)
    return "Blood from the pancreas joins the portal vein. At the liver, arterial blood joins it. Open either inlet to see where they meet.";
  if (metric === "liverInsulin" && !both)
    return "Follow teal insulin towards the centre of the liver sample. Some enters liver cells. The rest passes into veins on the way to the heart.";
  if (metric === "insulin" && !both)
    return "After the liver, insulin travels through the heart and lungs and out into the arteries. Choose Response to see how muscle responds.";
  if (both && metric === "action")
    return usual.action <= 1.015 && half.action <= 1.015
      ? "The membranes already have some carriers at rest. Move the meal clock forward to see insulin recruit more."
      : "Move the slider to watch purple carriers reach the surface. When meal glucose arrives, the gold circle tracks one example in both cells. Choose Follow sugar to see it up close.";
  if (metric === "action")
    return "Purple carriers help sugar cross into muscle. Watch how many reach the surface as insulin action changes. Gold branches show sugar stored from this meal.";
  if (metric === "release" && both)
    return "Watch teal packets empty from beta cells into blood. Extra only hides releases shared by both examples. The timing and number of packets are illustrative.";
  if (metric === "release")
    return "Teal packets leave the pancreas. The release rate can fall while insulin is still travelling in blood. Compare release with the signal in the arteries.";
  if (both && metric === "mealMuscle")
    return "Muscle links meal sugar into branches of glycogen. Gold shows the amount stored in both examples. Blue marks extra growth. Move the clock to see how the gap changes across all skeletal muscles.";
  if (metric === "mealMuscle")
    return "Gold branches grow as muscle stores sugar from this meal. The reading adds up new stores across all skeletal muscles.";
  if (both) {
    if (
      half.insulin > usual.insulin + 0.005 &&
      half.action < usual.action - 0.005 &&
      half.mealMuscle < usual.mealMuscle - 0.005
    )
      return "With half sensitivity there is more insulin in blood, yet muscle responds less. Tap a purple carrier or a gold branch to find it in both samples.";
    return "Same meal, same minute. Touch either sample to compare a structure. Choose its arrow to step inside.";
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
  if (metric === "venousInsulin")
    return "Here the signal from the liver is mixed with blood returning from the other organs. Both readings use resting arterial insulin as 1×.";
  if (metric === "lungInsulin")
    return "Both values describe the blood in the lungs. They share the same reference as the veins and arteries. Differences at one instant cannot tell us how much insulin the lungs remove.";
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

type Branch = "portal" | "artery" | "blood" | "central" | "tissue";
// Both inlets are sampled at the current time. Withdrawal is an
// amount over the preceding interval, not a concentration difference.
export function LiverMix({
  frame,
  metric,
  open,
}: {
  frame: Frame;
  metric: "portalInsulin" | "liverInsulin";
  open: (key: Branch) => void;
}) {
  const total = frame.gutFlow + frame.hepaticArtery;
  const share = total > 0 ? frame.gutFlow / total : 0;
  const inflow = metric === "portalInsulin";
  const label = (part: Branch, name: string, k: Metric) => (
    <button
      type="button"
      className={part}
      onClick={() => open(part)}
      aria-label={"Inspect " + name.toLowerCase() + " in the liver"}
    >
      <span>
        {name} <span aria-hidden="true">↗</span>
      </span>
      <strong>{display(frame, k)}×</strong>
    </button>
  );
  return (
    <section
      className={"entryMix " + (inflow ? "inlets" : "leaving")}
      aria-label="Insulin passing through the liver"
    >
      {inflow ? (
        <div className="bloodConfluence">
          <div>
            {label("portal", "Portal vein", "portalInsulin")}
            {label("artery", "Artery", "insulin")}
          </div>
          <svg viewBox="0 0 60 94" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,23 C28,23 24,47 44,47 L60,47" stroke="#509d97" strokeWidth={18 * share} />
            <path d="M0,71 C28,71 24,47 44,47 L60,47" stroke="#cb7562" strokeWidth={18 * (1 - share)} />
            <path d="M36,47 H60" stroke="#5abbab" strokeWidth="18" />
            <path d="m46,42 5,5 -5,5" stroke="#d1fff4" strokeWidth="2" />
          </svg>
          {label("blood", "Mixed blood", "liverIn")}
        </div>
      ) : (
        <>
          <div className="bloodConfluence">
            {label("blood", "Mixed blood", "liverIn")}
            <svg viewBox="0 0 60 48" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,24H60" stroke="#437b78" strokeWidth="10" />
              <path d="m28,19 5,5 -5,5" stroke="#c6ece6" strokeWidth="2" />
            </svg>
            {label("central", "Outflow", "liverInsulin")}
          </div>
          <button
            type="button"
            className="removed"
            onClick={() => open("tissue")}
            aria-label="Inspect insulin removal in liver cells"
          >
            {frame.insulinBalance ? (
              <>
                <i style={{ width: Math.min(frame.removedInsulin, 100) + "%" }} />
                <span>
                  {display(frame, "removedInsulin")}% removed in {Math.round(frame.insulinBalance.seconds)} s
                  ↗
                </span>
              </>
            ) : (
              <span>No elapsed interval · See cells ↗</span>
            )}
          </button>
        </>
      )}
      <small>
        {inflow
          ? "The portal vein brings " + Math.round(share * 100) + "% of liver blood flow. "
          : "Removal uses amounts over time. "}
        1× is resting arterial insulin.
      </small>
    </section>
  );
}
