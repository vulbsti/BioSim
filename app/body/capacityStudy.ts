import type { Study, Site } from "./depth";
import type { Frame, Series } from "./model";
import { heldCircuit } from "./circuitStops";
import { circuitAt, heldSac, tripAtCell } from "./circuitStudy";
import { progressOfCell } from "./oxygenCarrier";
import { unpackStudy } from "./studyAddress";
import { sampleOxygen, type BloodSample } from "./bloodStudy";
import { bloodInput } from "../simulation/prepared";
import { referenceHemoglobin } from "../simulation/transport";

export type Lane = "reference" | "current";
export type Cluster = { lane: Lane; protein?: number };
export function cluster(target: string): Cluster | undefined {
  const m = /^(reference|current)(?:-([0-9]))?$/.exec(target);
  return m ? { lane: m[1] as Lane, protein: m[2] ? Number(m[2]) : undefined } : undefined;
}

// One compact field represents hemoglobin per equal volume of blood.
// At the supported baselines 15 and 10.5 g/dL that gives 10 and 7 models.
// Spread vacancies across proteins. The result is an illustration of
// the fraction of occupied sites, not a distribution of binding states.
export function globinField(f: Frame, sample: BloodSample = "arterial", tripAt?: number) {
  const count = Math.max(0, Math.min(10, Math.round((f.hemoglobin * 10) / referenceHemoglobin)));
  const { saturation, content } = sampleOxygen(f, sample, tripAt);
  const total = 4 * count,
    occupied = Math.round((total * saturation) / 100);
  const amounts = Array.from({ length: count }, (_, i) => Math.floor((occupied + i) / count));
  return { count, total, occupied, saturation, content, amounts };
}
export function capacityStudy(parent: string, target: string, returned: boolean): Study {
  const sample = returned ? "venous" : "arterial";
  const sites: Site[] = [
    {
      id: "reference",
      name: "Reference",
      trace: "hemoglobin",
      note: "At 15 g/dL, ten enlarged proteins represent the amount of hemoglobin in the reference volume. Each protein can bind four O₂ molecules.",
    },
    {
      id: "current",
      name: "This run",
      trace: "hemoglobin",
      note: "The enlarged symbols show hemoglobin per volume of blood. Ferritin alone leaves it unknown, so the model keeps the same reference amount.",
    },
    {
      id: "oxygen",
      name: "Bound O₂",
      trace: returned ? "venousSaturation" : "saturation",
      color: "#70f6ff",
      note: "Blue pairs show occupied sites. Watch some pairs leave when you switch from arterial blood to blood returning from tissues. This illustration rounds the number of occupied sites.",
    },
  ];
  const item = cluster(target);
  const which = sites.find((s) => s.id === (item?.lane ?? target));
  return {
    kind: "capacity",
    opening: "Open red cell samples",
    parent: parent === "body" ? "body" : parent || "activity",
    sample,
    sites,
    target: which ? target : "",
    targetGroup: item?.lane,
    title: item?.protein !== undefined ? "One hemoglobin" : (which?.name ?? "Equal blood volumes"),
    scope: returned ? "Mixed venous blood" : "Systemic arterial blood",
    note:
      which?.note ??
      "Move from Cells to Proteins. Count enlarged hemoglobin models in equal blood volumes, then compare the blue oxygen pairs. Nearly the same percentage can be full while one sample carries less oxygen.",
    back: parent === "body" ? "Back to body" : "Back to vessels",
    metrics: [
      returned ? "venousContent" : "content",
      returned ? "venousSaturation" : "saturation",
      "hemoglobin",
      "capacity",
    ],
    reading(f) {
      const row = globinField(f, sample);
      return (
        row.count +
        " protein symbols in this run. " +
        row.occupied +
        " of " +
        row.total +
        " sites shown filled. The oxygen reading also includes dissolved gas."
      );
    },
  };
}

export function setBloodExample(d: Study, data: Series, index: number) {
  const current = data.frames[index],
    reference = data.reference[index];
  const sample = d.sample ?? "arterial";
  const viaCells = d.kind === "hemoglobin" && d.parent.startsWith("capacity~");
  const origin = viaCells ? unpackStudy(d.parent).parent : d.parent;
  const sac = heldSac(origin);
  const at =
    data.id === "run" && (viaCells || d.kind === "capacity")
      ? sac
        ? tripAtCell(sac.cell, sac.phase)
        : heldCircuit(origin)?.at
      : undefined;
  if (at !== undefined) {
    d.tripAt = at;
    const { id } = circuitAt(at);
    const station = (
      {
        lung: "Lung",
        left: "Left heart",
        artery: "Arteries",
        muscle: "Thigh",
        vein: "From thigh",
        right: "Right heart",
        pulmonary: "To lung",
      } as Record<string, string>
    )[id];
    d.scope = sac
      ? "Cell " + sac.cell + " · " + Math.round(100 * progressOfCell(sac.cell, sac.phase)) + "% of passage"
      : station + " · " + Math.round(at * 100) + "% of trip";
    // No time-series trace for an intermediate point in this local replay.
    d.metrics = ["hemoglobin", "capacity"];
    d.sites = d.sites.map((s) =>
      s.id === "oxygen"
        ? {
            ...s,
            trace: "capacity",
            note: "The blue pairs show oxygen on hemoglobin here. Each pair occupies one site. Their number is rounded.",
          }
        : s,
    );
    if (d.target === "oxygen") d.note = d.sites.find((s) => s.id === "oxygen")!.note;
  }
  if (d.kind === "capacity") {
    d.equalBlood = reference;
    let picked = cluster(d.target);
    const line = picked?.lane === "reference" ? reference : current;
    const field = globinField(line, sample, at);
    if (picked?.protein !== undefined) {
      const value = field.amounts[picked.protein];
      if (value === undefined) {
        d.target = d.targetGroup = "";
        d.title = "Equal blood volumes";
        picked = undefined;
        d.note = "This run shows fewer proteins. Choose a visible molecule to inspect its sites.";
      } else {
        d.note =
          (picked.lane === "reference" ? "Reference" : "This run") +
          " · " +
          value +
          " of 4 sites filled on this protein. Choose Open protein to inspect its iron and oxygen. The readings cover the whole sample.";
      }
    }
    if (!d.target && data.trial === "ferritin")
      d.note =
        "Ferritin is known. Hemoglobin is missing. Both samples use 15 g/dL, so their proteins and oxygen match. Add a hemoglobin result to see the difference.";
    else if (!d.target && !bloodInput(data.trial))
      d.note =
        (data.trial === null
          ? "Compare the same point in the passage at rest and in this run. "
          : "Compare the same point at two effort levels. ") +
        "Both samples use the usual concentration. Choose " +
        (sac ? "Lower Hb" : "With hemoglobin") +
        " to change hemoglobin at the same effort.";
    d.referenceReadings = picked?.lane === "reference";
    const tag = d.referenceReadings ? "Reference" : "This run";
    if (at !== undefined) {
      d.back = sac ? "Back to red cell" : "Back to oxygen trip";
      if (!d.target && data.trial === "hemoglobin")
        d.note =
          "At the same effort, the lower sample has less hemoglobin per litre. Count the protein symbols in equal volumes. Compare the percentage of sites filled with the oxygen each volume carries.";
    }
    d.reading = () =>
      tag +
      " · " +
      field.occupied +
      " of " +
      field.total +
      " sites shown filled. " +
      field.content.toFixed(0) +
      " mL/L includes dissolved oxygen.";
  } else if (viaCells) {
    const choice = cluster(unpackStudy(d.parent).target);
    const ref = choice?.lane === "reference";
    const f = ref ? reference : current;
    const shape = globinField(f, sample, at);
    const n = shape.amounts[choice?.protein ?? shape.count - 1] ?? shape.amounts[0];
    if (at !== undefined) d.scope += " · " + (ref ? "Ref " : "") + shape.content.toFixed(0) + " mL/L";
    d.loadedSites = n;
    d.referenceReadings = ref;
    d.back = "Back to samples";
    if (!d.target)
      d.note =
        "The blue pairs show oxygen bound in the protein. Fade the outer surface to see the ribbons and the four iron sites. The shape comes from a structure of oxygenated hemoglobin.";
    d.reading = () =>
      n +
      " of 4 sites on this protein. " +
      shape.saturation.toFixed(1) +
      "% occupied across the illustrated sample.";
  }
}
