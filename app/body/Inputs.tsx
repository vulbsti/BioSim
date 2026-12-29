import { bloodSaturation, type BloodSample } from "./bloodStudy";
import { useState, useRef, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { FlaskConical } from "lucide-react";
import { Conditions, type ConditionsProps } from "./Conditions";
import { condition } from "./inputScenes";
import { emptyingPair, type Frame } from "./model";

export function Inputs({ pause, ...props }: Omit<ConditionsProps, "close"> & { pause: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (host) panel.current?.showModal();
  }, [host]);
  return (
    <>
      <button
        type="button"
        aria-label="Body inputs"
        className="inputButton"
        data-sample={
          props.record.shown ||
          !!props.probe.current ||
          !!props.breath.reading?.sample ||
          emptyingPair(props.series.trial) ||
          !!condition(props.series.trial)
        }
        aria-haspopup="dialog"
        onClick={(e) => {
          pause();
          setHost(e.currentTarget.closest<HTMLElement>(".whole"));
        }}
      >
        <FlaskConical size={16} aria-hidden />
        <span>Inputs</span>
        {(props.record.shown ||
          !!props.probe.current ||
          !!props.breath.reading?.sample ||
          emptyingPair(props.series.trial) ||
          condition(props.series.trial)) && <i />}
      </button>
      {host &&
        createPortal(
          <dialog
            className="inputsPanel"
            aria-label="Body inputs"
            ref={panel}
            onClose={() => {
              if (!panel.current?.open) setHost(null);
            }}
          >
            <Conditions {...props} close={() => panel.current?.close()} />
          </dialog>,
          host,
        )}
    </>
  );
}
export function BloodScale({
  current,
  other,
  sample,
  tripAt,
}: {
  current: Frame;
  other: Frame;
  sample?: BloodSample;
  tripAt?: number;
}) {
  const maximum = Math.max(current.capacity, other.capacity);
  return (
    <div className="bindingKey">
      <small>Binding capacity · filled %</small>
      {[current, other].map((f, j) => (
        <div key={j}>
          <span>{f.hemoglobin.toFixed(1)} g/dL</span>
          <i
            style={{ width: (100 * f.capacity) / maximum + "%" }}
            title={f.capacity.toFixed(0) + " mL/L capacity"}
          >
            <i style={{ width: bloodSaturation(f, sample, tripAt) + "%" }} />
          </i>
          <b>{bloodSaturation(f, sample, tripAt).toFixed(1)}%</b>
        </div>
      ))}
    </div>
  );
}
