import type * as T from "three";
import { v3 } from "./tissue";
import { markerY } from "./bloodCapacity";
import { globinField, cluster, type Lane } from "./capacityStudy";
import type { Frame, Series } from "./model";
import { heldSac } from "./circuitStudy";
import { sampleAddress, targetAddress, type Study } from "./depth";

export function CapacityLabels({
  trial,
  study,
  frame,
  change,
}: {
  trial: Series["trial"];
  study: Study;
  frame: Frame;
  change: (next: string) => void;
}) {
  const row = (lane: Lane, line: Frame) => {
    const info = globinField(line, study.sample, study.tripAt);
    const picked = cluster(study.target);
    const on = picked?.lane === lane;
    // When no finding is applied the model uses rest as its comparison.
    const label =
      lane === "current"
        ? trial === "ferritin"
          ? "Assumed"
          : trial === "hemoglobin"
            ? "Lower Hb"
            : "This run"
        : trial === null
          ? "At rest"
          : typeof trial === "number"
            ? trial + "% effort"
            : "Usual Hb";
    return (
      <button
        key={lane}
        className="sampleBar"
        data-blood={lane}
        aria-pressed={on}
        aria-label={lane === "current" ? "Select this run" : "Select reference"}
        onClick={() => change(targetAddress(study, on ? study.target : lane))}
      >
        <strong>
          {label} <span>{line.hemoglobin.toFixed(1)} g/dL</span>
        </strong>
        <span>{info.saturation.toFixed(1)}% full</span>
        <b>{info.content.toFixed(0)} mL/L</b>
      </button>
    );
  };
  return (
    <>
      {row("reference", study.equalBlood ?? frame)}
      {row("current", frame)}
    </>
  );
}
export function alignSamples(board: HTMLElement, canvas: HTMLCanvasElement, camera: T.Camera) {
  const box = board.getBoundingClientRect(),
    area = canvas.getBoundingClientRect();
  const span = Math.abs(v3(0, 0.5, 0).project(camera).y - v3(0, -0.5, 0).project(camera).y) * area.height;
  const front = camera.position.clone().normalize().z > 0.67;
  for (const label of board.querySelectorAll<HTMLElement>("[data-blood]")) {
    const y = markerY(label.dataset.blood as Lane);
    const loc = v3(0, y, 0).project(camera);
    const top = area.top - box.top + (1 - loc.y) * 0.5 * area.height;
    label.style.top = Math.round(top) + "px";
    label.style.left = Math.round(area.left - box.left + area.width * 0.5) + "px";
    label.style.visibility =
      !front || span < 0.74 || top < area.top - box.top + 10 || top > area.bottom - box.top - 8 || loc.z > 1
        ? "hidden"
        : "visible";
  }
}
export function sampleLink(d: Study, view: string) {
  return sampleAddress({ ...d, kind: "hemoglobin", parent: view, target: "" }, d.sample === "venous");
}
export function CapacityControl({
  opening,
  cut,
  d,
  view,
  change,
  trial,
  compare,
}: {
  opening: number;
  cut: (value: number) => void;
  d: Study;
  view: string;
  change: (next: string) => void;
  trial: string;
  compare: (known: boolean) => void;
}) {
  const back = d.sample === "venous";
  return (
    <>
      {d.tripAt === undefined && (
        <div className="responseChoice heatChoice" role="group" aria-label="Blood sample">
          <button aria-pressed={!back} onClick={() => change(sampleAddress(d, false))}>
            From lungs
          </button>
          <button aria-pressed={back} onClick={() => change(sampleAddress(d, true))}>
            After tissues
          </button>
        </div>
      )}
      <button className="depthBack" onClick={() => compare(trial !== "hemoglobin")}>
        {trial === "hemoglobin" ? "Ferritin alone" : heldSac(d.parent) ? "Lower Hb" : "With hemoglobin"}
      </button>
      {opening < 40 ? (
        <button className="depthBack" onClick={() => cut(100)}>
          Open cells
        </button>
      ) : (
        <button className="depthBack" onClick={() => change(sampleLink(d, view))}>
          Open protein
        </button>
      )}
      <span className="scaleCell">
        {d.tripAt !== undefined ? d.scope + " · equal volumes" : "Enlarged symbols per equal blood volume"}
      </span>
    </>
  );
}
