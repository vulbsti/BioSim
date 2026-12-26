import { indicator, parotidSamples, sampleOf, type SalivaSample } from "../simulation/parotid";

export function ParotidChoice({
  mode,
  select,
}: {
  mode: SalivaSample;
  select: (value: SalivaSample) => void;
}) {
  return (
    <select
      className="microscope parotidChoice"
      aria-label="Left parotid collection"
      value={mode}
      onChange={(e) => select(sampleOf(e.target.value))}
    >
      {(["example", "a", "b"] as const).map((id) => (
        <option value={id} key={id}>
          {id === "example" ? "Duct flow" : indicator(id).label}
        </option>
      ))}
    </select>
  );
}
export function ParotidRecord({ mode }: { mode: SalivaSample }) {
  const sample = parotidSamples[mode];
  return (
    <section className="parotidRecord" aria-label="Stimulated left parotid flow">
      <div>
        <small>Left parotid · fictional collection</small>
        <b>{indicator(mode).label}</b>
      </div>
      <p>
        {sample
          ? `The left duct supplied ${sample.volumeMl.toFixed(2)} mL over ${sample.minutes} minutes with stimulation. The strand and local wet area show that relative amount.`
          : "No collection is selected. The flow beside the molars is an illustration. At the opening, use Duct flow to compare two samples."}{" "}
        This measures one duct. Whole-mouth output, enzyme concentration and the cause of any difference are
        unknown.
      </p>
    </section>
  );
}
