import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { cycleDay, ovarianAt } from "../simulation/ovarian";

export const shownInCycle = (view: string, id: string) =>
  view === "ovary"
    ? ["egg", "ovary", "follicle"].includes(id)
    : view === "endometrium"
      ? ["arteries", "lining", "glands"].includes(id)
      : true;
export function ovarianStudy(parent: string, target: string, blocked: boolean): Study {
  const sites: Site[] = [
    {
      id: "follicle",
      name: "Follicle",
      color: "#ffc476",
      note: "In the ovary on the left, a fluid space grows around an egg. The cells lining this follicle produce estradiol, an estrogen that helps rebuild the uterine lining.",
    },
    {
      id: "egg",
      name: "Egg",
      color: "#fff4b0",
      note: "A ring of supporting cells surrounds the egg, also called an oocyte. This enlarged egg leaves the section after release. Choose Find egg to return to it.",
    },
    {
      id: "ovary",
      name: "Ovary",
      color: "#eda687",
      note: "The small circles in the outer part of the ovary show other follicles. This replay follows one that continues to grow while its neighbours stay small.",
    },
    {
      id: "lining",
      name: "Lining",
      color: "#ff9b9e",
      note: "A section from the inside of the uterus. The upper layer sheds and grows back. The darker muscle underneath stays in place.",
    },
    {
      id: "glands",
      name: "Glands",
      color: "#ffd0aa",
      note: "Uterine glands run through the lining. Estradiol supports their growth. After ovulation, progesterone makes them more coiled and secretory.",
    },
    {
      id: "arteries",
      name: "Spiral arteries",
      color: "#ff6b67",
      note: "Small arteries wind through the changing upper layer. Their coils lengthen with the tissue. The vessels and the glands are enlarged.",
    },
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "ovarian",
    target: site?.id ?? "",
    parent,
    blocked,
    sites,
    back: "Back to pelvis",
    title: site?.name ?? "How does an ovary change the uterus?",
    note:
      site?.note ??
      (blocked
        ? "The follicle on the left stays closed. Compare day 21. The uterine glands on the right grow but keep their relatively straight shape."
        : "On the left, watch a follicle release an egg. The tissue left behind makes progesterone. On the right, look for the glands that coil in response."),
    scope: "One illustrated cycle",
    metrics: [],
    reading: () =>
      blocked
        ? "One assumed cycle without a surge. The follicle shrinks without releasing an egg. Later lining changes vary."
        : "Two separate tissue sections, enlarged differently. Peaks and dates vary between cycles. These are relative signals in one example.",
    replay: {
      name: "Ovarian and uterine cycle",
      span: 29,
      start: cycleDay(20),
      label: (t) => "Day " + Math.round(ovarianAt(t).day) + " of 28",
    },
  };
}
export function ovarianSteps(noSurge: boolean): Moment[] {
  const at = cycleDay;
  return [
    {
      start: 0,
      at: at(2),
      name: "Shed",
      what: "Hormones fell at the end of the last cycle. Fragments of the upper lining come away. The base remains.",
    },
    {
      start: at(4.9),
      at: at(10),
      name: "Rebuild",
      what: "A follicle grows on the left. Rising estradiol helps rebuild the uterine lining on the right.",
    },
    {
      start: at(11.8),
      at: at(13),
      name: noSurge ? "No surge" : "LH rises",
      what: noSurge
        ? "The pituitary signal stays low in this example. The egg remains in the follicle."
        : "High estradiol can trigger a surge of luteinizing hormone (LH) from the pituitary. The follicle is about to open.",
    },
    {
      start: at(13.6),
      at: at(14.5),
      name: noSurge ? "Egg retained" : "Release",
      what: noSurge
        ? "The follicle stays intact. No egg leaves the ovary."
        : "The top of the follicle opens. The egg leaves with a cluster of cells. This is ovulation.",
    },
    {
      start: at(15.55),
      at: at(21),
      name: noSurge ? "No luteal rise" : "Glands coil",
      what: noSurge
        ? "The follicle recedes. With no corpus luteum, progesterone stays low and the long glands stay relatively straight."
        : "The folded yellow tissue is the corpus luteum. It makes progesterone. The glands coil and release fluid.",
    },
    {
      start: at(24.7),
      at: at(27.7),
      name: noSurge ? "Compare" : "Hormones fall",
      what: noSurge
        ? "Turn the surge back on and compare this same day. Bleeding and timing vary when ovulation is absent."
        : "Without a pregnancy, the corpus luteum shrinks. Hormone support falls. Replay to see the upper lining shed.",
    },
  ];
}
