import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { thyroidAt, type ThyroidCase } from "../simulation/thyroid";
const sites: Site[] = [
  {
    id: "right",
    name: "Right lobe",
    color: "#e9896d",
    note: "On the person’s right, one half of the thyroid lies alongside the windpipe. Its follicles store the raw material for thyroid hormones.",
  },
  {
    id: "left",
    name: "Left lobe",
    color: "#e9896d",
    note: "The left lobe wraps around the other side of the windpipe. Both lobes receive the same circulating signal from the pituitary.",
  },
  {
    id: "bridge",
    name: "Isthmus",
    color: "#e9896d",
    note: "This narrow bridge of gland tissue joins the two lobes across the front of the trachea.",
  },
  {
    id: "follicles",
    name: "Follicles",
    color: "#ffcc7b",
    note: "Each amber pool holds a protein called thyroglobulin. The surrounding cells recover it and release hormones into blood. Brighter rims show stronger release in the model.",
  },
  {
    id: "cartilage",
    name: "Larynx",
    note: "Above the windpipe, the cricoid and thyroid cartilages protect the voice box. The thyroid cartilage is separate from the thyroid gland.",
  },
  {
    id: "trachea",
    name: "Windpipe",
    note: "The trachea runs down between the lobes. Its wall leads air from the voice box toward the lungs.",
  },
  {
    id: "calcium",
    name: "Parathyroids",
    color: "#e5ad5e",
    note: "Four small glands sit at the back of this thyroid. They sense blood calcium and release a different hormone. Try the rear view.",
  },
];
export function thyroidStudy(parent: string, target: string, thyroid: ThyroidCase): Study {
  const site = sites.find((x) => x.id === target);
  return {
    kind: "thyroid",
    sites,
    target: site?.id ?? "",
    parent,
    thyroid,
    back: "Back to thyroid",
    title: site?.name ?? "Who tells the thyroid to release more?",
    note:
      site?.note ??
      "The pituitary sends a signal called TSH. When less thyroxine (T4) circulates, that signal rises. Compare the bright rims in the cut face with the curves below.",
    scope: "Thyroid · eight-week illustration",
    opening: "Open thyroid lobes",
    metrics: ["heartRate"],
    reading: () =>
      "A fictional eight-week experiment. Both lobes share one release rate. The follicles are enlarged and the curves are relative to each starting value. No lab result was used.",
    replay: {
      name: "Thyroid feedback",
      start: 0.375,
      span: 18,
      label: (t) => {
        const { day } = thyroidAt(t, thyroid);
        return (
          "Day " +
          Math.floor(day) +
          " · " +
          (thyroid === "steady"
            ? "steady"
            : day < 3
              ? "before drop"
              : day < 28
                ? "half capacity"
                : "restored")
        );
      },
    },
  };
}
export function feedbackSteps(mode: ThyroidCase): Moment[] {
  const low = mode === "reduced";
  return [
    {
      start: 0,
      at: 1 / 56,
      name: "Starting balance",
      what: "The thyroid releases T4 at the same rate it leaves circulation. Each trace starts at one times its own baseline.",
    },
    {
      start: 3 / 56,
      at: 4 / 56,
      name: low ? "Capacity drops" : "Capacity steady",
      what: low
        ? "From day 3, the gland has half its usual capacity to release hormone. The circulating pool falls more slowly."
        : "Both lobes keep their starting capacity. Compare Half capacity at this instant to see the first drop in release.",
    },
    {
      start: 6 / 56,
      at: 10 / 56,
      name: low ? "The pituitary responds" : "Signal steady",
      what: low
        ? "With less free T4, the pituitary sends more thyroid-stimulating hormone (TSH). The thyroid responds to that stronger signal."
        : "A steady T4 level holds the TSH signal near its original value. Switch to Half capacity here.",
    },
    {
      start: 15 / 56,
      at: 21 / 56,
      name: "Compare the outputs",
      what: low
        ? "Even with a stronger TSH signal, release stays below its starting rate. Switch to Usual capacity without moving time."
        : "TSH, release and circulating T4 stay level. Choose Half capacity and compare the three curves.",
    },
    {
      start: 28 / 56,
      at: 28 / 56,
      name: low ? "Capacity returns" : "Release stays level",
      what: low
        ? "On day 28 the gland regains capacity while TSH is still high. Release briefly rises above baseline. Circulating T4 takes longer to rise."
        : "The control gland never lost capacity. No surge in release is needed on day 28.",
    },
    {
      start: 35 / 56,
      at: 43 / 56,
      name: "Feedback settles",
      what: low
        ? "As free T4 recovers, the pituitary eases off. The thyroid needs less stimulation to maintain the circulating supply."
        : "All three signals stay near their starting values. The same anatomy appears in both experiments.",
    },
  ];
}
