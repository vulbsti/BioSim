import type { PersonalBaseline } from "./types";
import { referenceHemoglobin } from "./transport";

// Only synthetic inputs are bundled. A source upstream of this app can
// supply a prepared observation or model parameter with the same metadata.
// A missing observation is never imputed here. The solver supplies defaults.
const fields = {
  ldl: { unit: "mg/dL", scope: "Blood", label: "LDL cholesterol", role: "context" },
  coronary: {
    unit: "% diameter loss",
    scope: "One coronary segment",
    label: "Local narrowing",
    role: "imaging",
  },
  hemoglobin: { unit: "g/dL", scope: "Whole blood", label: "Hemoglobin", role: "observation" },
  ferritin: { unit: "ng/mL", scope: "Serum", label: "Ferritin", role: "context" },
  insulin: { unit: "µIU/mL", scope: "Serum", label: "Insulin", role: "context" },
  sensitivity: {
    unit: "× reference",
    scope: "Model tissues",
    label: "Insulin sensitivity",
    role: "estimate",
  },
  filtration: { unit: "× reference", scope: "Both kidneys", label: "Filtration capacity", role: "estimate" },
} as const;
type Key = keyof typeof fields;
export type PreparedValue = {
  key: Key;
  value: number | null;
  unit: string;
  second: number;
  source: "fictional";
  uncertainty: string | null;
};
function synthetic(key: Key, value: number | null): PreparedValue {
  return { key, value, unit: fields[key].unit, second: 0, source: "fictional", uncertainty: null };
}
export function describeInput(row: PreparedValue) {
  return { ...fields[row.key], ...row };
}
export function prepare(rows: readonly PreparedValue[]) {
  const params: Partial<PersonalBaseline> = {};
  const seen = new Set<Key>();
  for (const row of rows) {
    const { key, value, unit, second } = row;
    if (!Object.hasOwn(fields, key) || unit !== fields[key].unit)
      throw Error("Unsupported measurement or unit");
    if (!Number.isFinite(second) || second !== 0) throw Error("This example expects baseline values");
    if (seen.has(key)) throw Error("Ambiguous baseline value");
    seen.add(key);
    if (value === null) continue;
    if (!Number.isFinite(value) || value < 0) throw Error("Invalid baseline number");
    if (key === "coronary" && value > 80) throw Error("Outside the supported coronary range");
    if (key === "hemoglobin") params.oxygenCarrying = value / referenceHemoglobin;
    if (key === "filtration") params.kidneyClearance = value;
    if (key === "sensitivity") params.insulinSensitivity = value;
  }
  return params;
}
export const samples = {
  hemoglobin: {
    label: "Less hemoglobin",
    title: "Oxygen carried per litre",
    rows: [synthetic("hemoglobin", 10.5), synthetic("ferritin", 12)],
    detail:
      "The model scales oxygen binding with hemoglobin, using 15 g/dL as its reference. Ferritin provides context. The model has no red cell count or cause for this example.",
    pair: ["Hb 10.5 g/dL", "Hb 15 g/dL"],
    url: "https://www.ncbi.nlm.nih.gov/books/NBK525974/",
    link: "Oxygen content and saturation",
  },
  ferritin: {
    label: "Ferritin alone",
    title: "Ferritin without hemoglobin",
    rows: [synthetic("hemoglobin", null), synthetic("ferritin", 12)],
    detail:
      "Ferritin gives context about iron storage and may be affected by inflammation. Hemoglobin is missing. Both runs therefore use the same assumed 15 g/dL. The oxygen curves coincide.",
    pair: ["Ferritin only", "Reference"],
    url: "https://medlineplus.gov/lab-tests/ferritin-blood-test/",
    link: "Ferritin test",
  },
  ldl: {
    title: "Cholesterol without imaging",
    label: "LDL alone",
    rows: [synthetic("ldl", 175), synthetic("coronary", null)],
    detail:
      "LDL informs risk. The position and extent of narrowing are unknown. Both runs use an open branch for comparison.",
    pair: ["LDL only", "Reference"],
    url: "https://www.nhlbi.nih.gov/health/blood-cholesterol/diagnosis",
    link: "Cholesterol testing",
  },
  scan: {
    title: "The same LDL with a scan",
    label: "Add a scan",
    rows: [synthetic("ldl", 175), synthetic("coronary", 60)],
    detail:
      "The fictional scan reports a 60% diameter loss in one branch. Only that finding changes its opening. Compare the supply with an assumed open branch. The plaque shape and tissue served are illustrated.",
    pair: ["60% narrower", "Open branch"],
    url: "https://www.nhlbi.nih.gov/health/atherosclerosis/diagnosis",
    link: "Imaging and blood tests",
  },
  sensitivity: {
    label: "Weaker insulin action",
    title: "How tissue responds to insulin",
    rows: [synthetic("insulin", 9), synthetic("sensitivity", 0.5)],
    detail:
      "A separate estimate halves the model’s response to changes in insulin. The serum result stays as context. The simulated signal is relative to baseline and cannot be compared directly with this lab unit.",
    pair: ["Half sensitivity", "Usual sensitivity"],
    url: "https://medlineplus.gov/lab-tests/insulin-in-blood-test/",
    link: "Blood insulin testing",
  },
  filtration: {
    label: "Less filtration",
    title: "Filtration across both kidneys",
    rows: [synthetic("filtration", 0.7)],
    detail:
      "A supplied estimate scales filtration to 70% of the reference capacity. Pressure and plasma volume also influence the rate. This example has no imaging or information about individual filters.",
    pair: ["70% capacity", "Usual capacity"],
    url: "https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work",
    link: "Kidney filtration",
  },
};
export type SampleId = keyof typeof samples;
export function sampleId(value: unknown): SampleId | undefined {
  return typeof value === "string" && Object.hasOwn(samples, value) ? (value as SampleId) : undefined;
}
export function choices(id: string): SampleId[] {
  return id === "run"
    ? ["hemoglobin", "ferritin", "ldl", "scan"]
    : id === "meal"
      ? ["sensitivity"]
      : id === "drink"
        ? ["filtration"]
        : [];
}
export const bloodInput = (t: unknown) => t === "hemoglobin" || t === "ferritin";

export const arteryInput = (t: unknown): t is "scan" | "ldl" => t === "scan" || t === "ldl";
export function coronaryFinding(t: unknown) {
  if (!arteryInput(t)) return null;
  const source = samples[t].rows;
  const value = (key: Key) => source.find((r) => r.key === key)?.value ?? null;
  return { loss: value("coronary"), ldl: value("ldl") };
}
