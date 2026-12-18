import { thyroidStudy } from "./thyroidStudy";
import type { Study, Site } from "./depth";
import type { ThyroidCase } from "../simulation/thyroid";
const sites: Site[] = [
  {
    id: "brain",
    name: "Hypothalamus",
    color: "#e69875",
    note: "This small area of brain helps control the pituitary below. Choose Pituitary section to see where its releasing signal enters tiny vessels.",
  },
  {
    id: "trh",
    name: "TRH",
    color: "#ffce8c",
    note: "These nerve cells release thyrotropin-releasing hormone (TRH). It goes to the pituitary through a short local blood supply. Its concentration is not calculated here.",
  },
  {
    id: "portal",
    name: "Portal vessels",
    color: "#fd735c",
    note: "Blood passes from a first capillary bed near the brain into a second bed around the front pituitary cells. This short route carries TRH.",
  },
  {
    id: "front",
    name: "Front lobe",
    color: "#d37476",
    note: "The front of the pituitary contains several kinds of hormone-producing cells. A subset responds to TRH by releasing thyroid-stimulating hormone (TSH).",
  },
  {
    id: "signal",
    name: "TSH cells",
    color: "#c3a1ff",
    note: "Violet marks TSH-producing cells and the vessels receiving their output. TSH circulates through the body. When feedback from thyroid hormone falls, this signal can rise.",
  },
  {
    id: "rear",
    name: "Rear lobe",
    color: "#b98088",
    note: "The rear lobe releases hormones including ADH, which affects water recovery in the kidneys. TSH comes from the front lobe.",
  },
  {
    id: "artery",
    name: "Blood",
    color: "#70e1d5",
    note: "The carotid carries circulating blood toward the brain. Teal compares free T4 with its initial value. Local conversion of T4 to T3 contributes to feedback.",
  },
  {
    id: "thyroid",
    name: "Thyroid",
    color: "#ffbd72",
    note: "TSH reaches the thyroid through the general circulation. Gold follows its release of T4 into blood. T4 already in circulation can change much more slowly.",
  },
];
export function axisStudy(parent: string, target: string, mode: ThyroidCase): Study {
  const site = sites.find((s) => s.id === target);
  return {
    ...thyroidStudy(parent, "", mode),
    kind: "thyroid-axis",
    opening: "Open pituitary section",
    sites,
    target: site?.id ?? "",
    back: "Back to gland",
    title: site?.name ?? "Where does TSH come from?",
    note:
      site?.note ??
      "The pituitary at the base of the brain sends TSH into blood. The thyroid in the neck releases T4. Compare their signals on day 21, then jump to day 28.",
    scope: "Thyroid feedback · 56 days",
    reading: () =>
      "The short portal vessels carry TRH only as far as the pituitary. TSH and T4 travel in general circulation. This model combines brain and pituitary feedback. The moving highlights show direction only.",
  };
}
