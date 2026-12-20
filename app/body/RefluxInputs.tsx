import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { duration, esophagealInput, type AcidExample } from "../simulation/reflux";
import { ProbeReading } from "./AcidTrace";

export type ProbeControl = {
  current?: AcidExample;
  moment?: number;
  open?: (example: AcidExample, t: number) => void;
};
const options = [
  ["symptom", "Symptom"],
  ["probe", "pH only"],
  ["finding", "+ Endoscopy"],
] as const;
export function RefluxInputs({
  control,
  close,
  pending,
}: {
  control: ProbeControl;
  close: () => void;
  pending: boolean;
}) {
  const [kind, select] = useState<AcidExample>(
    control.current === "held" ? "probe" : (control.current ?? "probe"),
  );
  const [t, seek] = useState(control.moment ?? 24 / duration);
  const input = esophagealInput(kind);
  const href =
    "/body/?case=meal&dose=75&food=mixed&t=48&organ=stomach&view=reflux~cutaway!!entry~~" +
    kind +
    "&still=1&angle=inlet-cut&pose=-.137,.171,1,0,0,0&phase=" +
    t;
  return (
    <div className="inputFocus probeChoice">
      <div className="inputMoment">
        {control.open ? "Here · same experiment" : "New meal · 75 g carbs + protein and fat"} · 40 s replay
      </div>
      <h3>What can we see from a pH reading?</h3>
      <div className="inputOptions" role="group" aria-label="Esophagus records">
        {options.map(([key, label]) => (
          <button key={key} aria-pressed={kind === key} onClick={() => select(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="caseEvidence">
        <ProbeReading {...{ input, t, seek }} />
        <p>
          {kind === "symptom"
            ? "Heartburn was reported. No probe or image was supplied. Explore the reference wall and a saliva swallow."
            : kind === "probe"
              ? "Pick 24 seconds. The liquid has gone down in the replay. Why is the sensor still reading acidic?"
              : "The same sensor record now comes with a separate report of a break in the lining. Look for it before the liquid rises."}
        </p>
        <a
          className="inputSource"
          href="https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/diagnosis"
          target="_blank"
          rel="noreferrer"
        >
          How the tests differ <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="inputApply">
        {control.open ? (
          <button
            type="button"
            disabled={pending}
            className="inputGo"
            onClick={() => {
              control.open!(kind, t);
              close();
            }}
          >
            Inspect esophagus <ArrowRight size={15} />
          </button>
        ) : (
          <a className="inputGo" href={href}>
            Start meal replay <ArrowRight size={15} />
          </a>
        )}
      </div>
      <small className="inputHint">
        {control.open
          ? "The body clock stays where it is. The replay shows one possible sequence."
          : "Use Back to return to this experiment. The replay shows one possible sequence."}
      </small>
    </div>
  );
}
