import * as T from "three";
import { ChevronRight } from "lucide-react";
import type { MouseEvent } from "react";
import { capacityField, bloodRow } from "./bloodCapacity";
import { capacityStudy, cluster, globinField, type Lane } from "./capacityStudy";
import { sampleAddress } from "./depth";
import type { Frame } from "./model";

const lanes: Lane[] = ["reference", "current"];
export function bloodLenses() {
  const field = capacityField(true);
  const cameras = lanes.map(() => new T.PerspectiveCamera());
  const sample = (returning: boolean) =>
    lanes.map(
      (lane, i) =>
        ({
          key: "oxygen-" + lane,
          kind: "capacity",
          region: "heart",
          point: returning ? [-17, 1346, 19] : [22, 1364, 24],
          scale: 285,
          offset: [0, bloodRow(lane), 0],
          saveLens: cameras[i],
        }) as const,
    );
  const fromHeart = sample(false),
    toHeart = sample(true);
  const arterial = capacityStudy("body", "", false);
  const venous = capacityStudy("body", "", true);
  return {
    views: (returning: boolean) => (returning ? toHeart : fromHeart),
    get: () => field,
    dispose: field.dispose,
    pose(f: Frame, ref: Frame, target: string, returned: boolean, dt: number) {
      const d = returned ? venous : arterial;
      d.equalBlood = ref;
      field.update(f, dt, 0, target, 1, undefined, false, d);
    },
    pick(i: number, u: number, v: number) {
      const r = new T.Raycaster();
      r.setFromCamera(new T.Vector2(2 * u - 1, 1 - 2 * v), cameras[i]);
      const id = field.pick(r);
      return id && cluster(id)?.lane === lanes[i] ? id : "";
    },
  };
}

export function BloodOverview({
  f,
  reference,
  known,
  returned,
  target,
  pending,
  toggle,
  change,
  select,
  hit,
  open,
}: {
  f: Frame;
  reference: Frame;
  known: boolean;
  returned: boolean;
  target: string;
  pending: boolean;
  toggle: () => void;
  change: (known: boolean) => void;
  select: (next: string) => void;
  hit: (index: number, x: number, y: number) => string;
  open: (view: string) => void;
}) {
  const pick = cluster(target);
  const sample = returned ? "venous" : "arterial";
  function inspect(e: MouseEvent<HTMLButtonElement>, i: number) {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const id = e.detail ? hit(i, (e.clientX - left) / width, (e.clientY - top) / height) : lanes[i] + "-0";
    select(id === target ? "" : id);
  }
  return (
    <>
      <p className="volumeCue">
        <strong>{returned ? "After tissues" : "From lungs"}</strong>
        <span>Equal volumes</span>
        <span>Blue pairs show O₂</span>
      </p>
      {lanes.map((lane, i) => {
        const current = lane === "current",
          frame = current ? f : reference;
        const blood = globinField(frame, sample);
        const selected = pick?.lane === lane;
        const active = selected ? pick.protein : undefined;
        const count = active === undefined ? undefined : blood.amounts[active];
        const label = current ? (known ? "This run" : "Assumed") : "Reference";
        const read = target && selected ? target : lane;
        return (
          <div
            key={lane}
            className={"liveTissue fieldGlass supplyGlass oxygenGlass" + (selected ? " focused" : "")}
            data-loupe={"oxygen-" + lane}
          >
            <i aria-hidden="true" />
            <button
              type="button"
              className="glass"
              onClick={(e) => inspect(e, i)}
              aria-label={"Inspect in place · " + label + " blood"}
              aria-pressed={selected}
            />
            <div className="fieldCaption">
              <button
                type="button"
                aria-label={"Enter · " + label + " blood"}
                onClick={() => open(sampleAddress(capacityStudy("body", read, returned), returned))}
              >
                <strong>{label}</strong>
                <span>
                  Open
                  <ChevronRight size={14} />
                </span>
              </button>
              {selected ? (
                <button
                  type="button"
                  className="supplyHint"
                  onClick={() => select("")}
                  aria-label="Clear blood selection"
                >
                  <strong>{count === undefined ? "Blood sample" : "Hemoglobin"} ×</strong>
                  {count === undefined ? "Blue pairs show bound oxygen." : count + " of 4 sites hold oxygen."}
                </button>
              ) : (
                <>
                  <div>
                    <span className="perVolume" title="Hemoglobin symbols per equal blood volume">
                      {blood.count} Hb symbols · {blood.saturation.toFixed(1)}% full
                    </span>
                    <b>{blood.content.toFixed(0)} mL O₂/L</b>
                  </div>
                </>
              )}
              <div className="hemoglobinValue">
                {current && !known ? "Hb unknown" : "Hb " + frame.hemoglobin.toFixed(1) + " g/dL"}
              </div>
              {current ? (
                <button
                  type="button"
                  className="effortJump"
                  disabled={pending}
                  onClick={() => change(!known)}
                >
                  {known ? "Ferritin alone" : "Add Hb result"}
                </button>
              ) : (
                <button type="button" className="changeFinding" onClick={toggle}>
                  {returned ? "From lungs" : "After tissues"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
