import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { eveningAt, readTime, type Evening } from "../simulation/evening";

const sites: Site[] = [
  {
    id: "retina",
    name: "Retina",
    color: "#83daf6",
    note: "Special cells in the back of the eye detect light for the body clock. The blue signal follows an illustrated input at the eye.",
  },
  {
    id: "clock",
    name: "Brain clock",
    color: "#8dbaff",
    note: "Above the optic crossing sits the suprachiasmatic nucleus, or SCN. It coordinates daily rhythms. Light at night can reduce the nerve signal to the pineal gland.",
  },
  {
    id: "relay",
    name: "Nerve route",
    color: "#fda956",
    note: "This path descends through the brainstem into the upper spinal cord. A sympathetic nerve carries the signal back up toward the neck.",
  },
  {
    id: "neck",
    name: "Neck relay",
    color: "#facb79",
    note: "The superior cervical ganglion is a group of nerve cells high in the neck. Its fibres release noradrenaline at the pineal gland.",
  },
  {
    id: "gland",
    name: "Pineal",
    color: "#f3bd95",
    note: "When the night signal reaches this gland, its cells make and release melatonin. Gold shows release. The violet color tracks melatonin in blood.",
  },
];
export function eveningStudy(parent: string, target: string, evening: Evening): Study {
  const site = sites.find((x) => x.id === target);
  return {
    kind: "night",
    parent,
    sites,
    evening,
    target: site?.id ?? "",
    metrics: [],
    title: site?.name ?? "Why does evening light matter?",
    note:
      site?.note ??
      "Follow blue from the eye and amber along the nerve route. Compare the same evening with the room dim or lit from 21:00 to 23:00.",
    back: "Back to Pineal",
    scope: "Eye to pineal · one day",
    reading: () =>
      "A fictional day, from noon to noon. The clock follows the same schedule in both rooms. Signals are relative, with 1 as the reference maximum. The sympathetic path is enlarged. Violet shows a relative level in nearby veins. Sleep and clock shifts are outside this model.",
    replay: {
      name: "Time of day",
      start: 10.5 / 24,
      moment: 10.5 / 24,
      span: 23,
      label: (t) => {
        const v = eveningAt(t, evening);
        return readTime(t) + " · " + (v.extra ? "room lit" : v.light === 1 ? "daylight" : "dim");
      },
    },
  };
}
export function nightSteps(mode: Evening): Moment[] {
  return [
    {
      start: 0,
      at: 3 / 24,
      name: "Daylight",
      what: "The eyes are receiving light. The daytime clock signal and the light signal both keep pineal output low.",
    },
    {
      start: 7 / 24,
      at: 8.8 / 24,
      name: "After dusk",
      what: "At 19:00 the room dims. The night signal builds. The sympathetic route down to the spinal cord and back to the gland brightens.",
    },
    {
      start: 9 / 24,
      at: 10.5 / 24,
      name: "Late evening",
      what:
        mode === "room"
          ? "Light at the eyes reduces the drive to the gland. Blood melatonin begins to fall while the clock still says night."
          : "The room stays dim. The gland produces more melatonin. Change the light at this same instant to compare.",
    },
    {
      start: 11 / 24,
      at: 11.25 / 24,
      name: "Lights out",
      what:
        mode === "room"
          ? "The extra light ends at 23:00. Release recovers before the circulating level catches up."
          : "There is no extra light to remove. Secretion remains high, and melatonin in the blood approaches it.",
    },
    {
      start: 12.5 / 24,
      at: 15 / 24,
      name: "Overnight",
      what: "The light is low in both examples. Melatonin circulates as a signal of biological night. This replay does not determine whether someone is asleep.",
    },
    {
      start: 16 / 24,
      at: 19 / 24,
      name: "Morning",
      what: "The internal night signal wanes. Daylight returns at 07:00. The body continues clearing the hormone already in blood.",
    },
  ];
}

const inside: Site[] = [
  {
    id: "shell",
    name: "Capsule",
    color: "#e49a77",
    note: "A thin layer surrounds the pineal gland. Move the cut across it to expose the tissue underneath.",
  },
  {
    id: "stroma",
    name: "Partitions",
    color: "#e1a696",
    note: "Fine folds of connective tissue carry vessels between groups of cells. The darker support cells sit among the pinealocytes.",
  },
  {
    id: "ending",
    name: "Nerve endings",
    color: "#fdc16b",
    note: "These branches come from the neck relay. Their swellings release noradrenaline near pinealocytes. A stronger night signal lights them up.",
  },
  {
    id: "cells",
    name: "Pinealocytes",
    color: "#ff9f68",
    note: "The nerve signal stimulates these cells to make melatonin from serotonin. Gold marks how much is being made. Melatonin diffuses out soon after the cells make it.",
  },
  {
    id: "vessel",
    name: "Capillary",
    color: "#c49cff",
    note: "Melatonin crosses into blood near the nerve endings. Gold at the wall follows release. The violet tint in plasma follows the slower circulating level. Red cells keep passing in both rooms.",
  },
];
export function pinealStudy(parent: string, target: string, mode: Evening): Study {
  const site = inside.find((x) => x.id === target);
  return {
    ...eveningStudy(parent, "", mode),
    kind: "pineal",
    target: site?.id ?? "",
    sites: inside,
    opening: "Open pineal gland",
    scope: "Pineal · gland section",
    title: site?.name ?? "Where does melatonin enter blood?",
    note:
      site?.note ??
      "Find the yellow nerve branches between the cells. When the room gets brighter, watch the ends dim, then the cells and finally the blood.",
    reading: () =>
      "An enlarged illustration inside the atlas outline. The cells, nerve branches and capillary are drawn at different scales. Purple shows the relative level in blood. Cell motion is slowed separately on this fictional day.",
    back: "Back to light path",
  };
}
