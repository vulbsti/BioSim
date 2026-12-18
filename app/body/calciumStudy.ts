import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { calciumAt, type CalciumMode } from "../simulation/mineral";
export const parathyroids = [
  ["upper-left", "Left upper", 3674, -16.72, 13.21, 5.02],
  ["lower-left", "Left lower", 3673, -14.37, -4.3, 5.84],
  ["upper-right", "Right upper", 3676, 16.39, 14.21, 5.24],
  ["lower-right", "Right lower", 3675, 14.46, -5.43, 6.36],
] as const;
const sites: Site[] = [
  ...parathyroids.map(([id, name]) => ({
    id,
    name,
    color: "#f2c575",
    note: "One of four glands in this neck. Each senses ionized calcium in nearby blood. In the open section, look for pink groups of cells, pale fat and winding capillaries.",
  })),
  {
    id: "chief",
    name: "Chief cells",
    color: "#f0856b",
    note: "These cells detect free calcium in blood. Falling calcium removes a brake on the release of parathyroid hormone (PTH). The gold tint shows secretion.",
  },
  {
    id: "fat",
    name: "Fat cells",
    color: "#fad8ab",
    note: "Pale clusters of fat cells lie among groups of hormone-producing cells. They are part of the illustrated tissue. Their number stays fixed.",
  },
  {
    id: "bed",
    name: "Capillaries",
    color: "#bb6791",
    note: "Vessels bring calcium to the cells and carry PTH away. The violet tint tracks PTH in blood. Its level takes time to catch up with secretion.",
  },
  {
    id: "thyroid",
    name: "Thyroid",
    color: "#c46556",
    note: "The thyroid lies in front of these glands. It has its own hormone-producing cells. PTH comes from the small parathyroid glands behind it.",
  },
];
export function calciumStudy(parent: string, target: string, calcium: CalciumMode): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "parathyroid",
    parent,
    sites,
    calcium,
    target: site?.id ?? "",
    title: site?.name ?? "Who senses a calcium drop?",
    note:
      site?.note ??
      "Look behind the thyroid. These small glands release more parathyroid hormone (PTH) when ionized calcium falls. Select a gland, then open it to see its cells.",
    scope: "Parathyroid glands · one hour",
    back: parent.startsWith("thyroid") ? "Back to thyroid" : "Back to glands",
    metrics: [],
    opening: "Open parathyroid glands",
    reading: () =>
      "The same fictional calcium readings drive both examples. PTH is relative to its starting level. Kidney loss is a percentage of filtered calcium. The input stays fixed when PTH changes.",
    replay: {
      name: "Calcium response",
      span: 17,
      start: 20 / 60,
      label: (t) => {
        const v = calciumAt(t, calcium);
        return (
          Math.floor(v.minute) +
          " min · " +
          (calcium === "fixed"
            ? "PTH held"
            : v.minute < 4
              ? "before drop"
              : v.minute < 10
                ? "falling calcium"
                : v.minute < 24
                  ? "lower calcium"
                  : v.minute < 32
                    ? "rising calcium"
                    : "recovery")
        );
      },
    },
  };
}
export function calciumSteps(mode: CalciumMode): Moment[] {
  const on = mode === "responsive";
  return [
    {
      start: 0,
      at: 2 / 60,
      name: "At the start",
      what: "Ionized calcium is the free portion in blood. In this example it starts at 1.25 mmol/L. The glands release PTH at their usual rate.",
    },
    {
      start: 4 / 60,
      at: 8 / 60,
      name: "Calcium falls",
      what: on
        ? "The gold tint grows in the chief cells as PTH release rises. The circulating level follows with a delay."
        : "The same drop reaches the glands. Holding PTH release at its starting rate stops this response.",
    },
    {
      start: 10 / 60,
      at: 12 / 60,
      name: "PTH in blood",
      what: on
        ? "The violet capillaries show PTH in blood. The release rate has stopped rising, but PTH in blood is still building up."
        : "Calcium is still low. The violet capillary tint stays at its initial strength because release is held.",
    },
    {
      start: 15 / 60,
      at: 21 / 60,
      name: "What the kidney keeps",
      what: on
        ? "The kidney recovers a larger share of the calcium it filters. Choose Hold PTH. How much of that same filtered amount now escapes?"
        : "Two percent of a fixed filtered amount still escapes. Allow PTH to respond to the same calcium reading.",
    },
    {
      start: 24 / 60,
      at: 31 / 60,
      name: "Calcium returns",
      what: on
        ? "As the supplied calcium reading rises again, release slows. Some extra PTH remains in circulation. The kidney response lags behind."
        : "The supplied calcium reading returns on the same schedule. PTH stayed at its original level throughout.",
    },
    {
      start: 35 / 60,
      at: 48 / 60,
      name: "After the drop",
      what: "Compare release, circulating PTH and the kidney response. This short experiment leaves bone remodeling and vitamin D outside the calculation.",
    },
  ];
}
