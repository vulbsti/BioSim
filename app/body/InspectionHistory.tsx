import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metric } from "./model";
import type { Region } from "./organs";
import type { StudyKind } from "./depth";

// A visit records what was being inspected. Time and inputs belong to
// the live experiment. The viewer already owns its cuts, zoom and pose.
export type Inspection = {
  focus: Region | null;
  stage: number;
  preview: boolean;
  // The selected body region can differ from the internal owner of a view.
  entered: Region | "body" | null;
  view: string;
  watch: boolean;
  metric: Metric | null;
  wholeMetric: Metric | null;
  name: string;
  kind?: StudyKind;
};
export type Visits = {
  here: Inspection;
  returnTo: (v: Inspection) => void;
  available: (v: Inspection) => boolean;
};
type Visit = Inspection & { close: boolean };
export function destination(v: Inspection) {
  if (v.stage >= 0) return "oxygen/" + v.stage + "/" + (v.kind ?? "");
  if (!v.focus || v.preview) return v.watch ? "overview" : "body";
  const section =
    v.kind ??
    (v.focus === "skin" && v.view.split("~")[2]
      ? "skin-near"
      : ["activity", "delivery"].includes(v.view.split("~")[0])
        ? v.view.split("~")[0]
        : "anatomy");
  return v.focus + "/" + section;
}
export function InspectionHistory({
  visits,
  close,
  restore,
}: {
  visits: Visits;
  close: boolean;
  restore: (close: boolean) => void;
}) {
  const { here, returnTo, available } = visits;
  const entries = useRef<Visit[]>([]);
  const [at, setAt] = useState(-1);
  // Replace the last selection in place. Selecting a neighbour, adjusting
  // a slider or comparing an input should never fill the back list.
  useLayoutEffect(() => {
    const current = entries.current[at];
    const now = { ...here, close };
    if (current && destination(current) === destination(here)) {
      entries.current[at] = now;
      return;
    }
    entries.current = entries.current.slice(0, at + 1).concat(now);
    setAt(at + 1);
  }, [here, close, at]);
  function button(back: boolean) {
    const direction = back ? -1 : 1;
    let i = at + direction;
    while (entries.current[i] && !available(entries.current[i])) i += direction;
    const target = entries.current[i];
    const name = back ? "Previous view" : "Next view";
    return (
      <button
        type="button"
        disabled={!target}
        aria-label={name}
        aria-description={target?.name}
        title={target ? name + " · " + target.name : name}
        onClick={() => {
          if (!target) return;
          setAt(i);
          restore(target.close);
          returnTo(target);
        }}
      >
        {back ? <ArrowLeft /> : <ArrowRight />}
      </button>
    );
  }
  if (entries.current.length < 2) return null;
  return (
    <div className="viewHistory" role="group" aria-label="Recent views">
      {button(true)}
      {button(false)}
    </div>
  );
}
