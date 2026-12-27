import type { Site, Study } from "./depth";
import { indicator, type SalivaSample } from "../simulation/parotid";

const sites: (Site & { at: number })[] = [
  {
    id: "bite",
    name: "Food",
    color: "#f0a555",
    at: 0.447,
    note: "The molars squeeze the food and slide past one another. Cracks open. The smaller pieces mix with saliva and can gather into a soft mass called a bolus.",
  },
  {
    id: "back",
    name: "Back teeth",
    color: "#eedcbc",
    at: 0.21,
    note: "Premolars and molars have broad, uneven chewing surfaces. The lower row carries the food up against the fixed upper row.",
  },
  {
    id: "front",
    name: "Front teeth",
    color: "#efdbbf",
    at: 0.055,
    note: "The incisors cut off a bite. The pointed canines help tear food. This example starts just after a piece has been bitten off.",
  },
  {
    id: "jaw",
    name: "Mandible",
    color: "#d6b48d",
    at: 0.325,
    note: "The lower jaw swings and slides at the joints just in front of the ears. Muscles move its teeth together as a single row.",
  },
  {
    id: "tongue",
    name: "Tongue",
    color: "#df837b",
    at: 0.91,
    note: "The tongue helps position food between the molars, then collects the moistened pieces. In the next step it presses the bite against the roof of the mouth.",
  },
  {
    id: "buccal",
    name: "Cheek lining",
    at: 0.2,
    color: "#df8279",
    note: "The cheek curves back onto the gums. A little opening beside the upper molars delivers saliva. As the jaw closes, the cheek and tongue help keep the bite between the teeth.",
  },
  {
    id: "saliva",
    name: "Saliva",
    color: "#99dffa",
    at: 0.56,
    note: "The duct beside the upper back teeth delivers saliva from the parotid gland. Other glands open under the tongue. Saliva wets the pieces and contains amylase, which begins to split starch.",
  },
];
const jawSites: (Site & { at: number })[] = [
  {
    id: "masseter",
    name: "Masseter",
    color: "#ef8667",
    at: 0.2,
    note: "The cheekbone stays still. The lower end of the masseter pulls the jaw up as the back teeth press into the food. Try At teeth at this instant.",
  },
  {
    id: "fan",
    name: "Temporalis",
    color: "#e59476",
    at: 0.43,
    note: "This broad fan converges on the lower jaw. Its narrow end comes up under the bony arch as you close your mouth.",
  },
  {
    id: "cheek",
    name: "Buccinator",
    color: "#df766c",
    at: 0.32,
    note: "This thin cheek wall keeps the bite on the chewing surfaces. The tongue works against it from inside. The duct crosses the jaw and turns through the cheek.",
  },
  ...sites.filter((s) => s.id === "jaw" || s.id === "saliva"),
];
const wetSites: (Site & { at: number })[] = [
  {
    id: "papilla",
    name: "Opening",
    at: 0.308,
    color: "#f09f8d",
    note: "The parotid papilla is a little rise in the inner cheek beside the second upper molar. The duct from the gland by the ear opens here.",
  },
  {
    id: "saliva",
    name: "Saliva",
    at: 0.561,
    color: "#88dfff",
    note: "Watch the liquid touch the moving piece. It wets the food and carries an enzyme that begins to break starch apart.",
  },
  {
    id: "bite",
    name: "Food",
    at: 0.527,
    color: "#f1ac54",
    note: "The film spreads over the torn surface. The back teeth crush and shift the pieces while the cheek keeps them close.",
  },
  {
    id: "back",
    name: "Molars",
    at: 0.455,
    color: "#efdbbb",
    note: "The lower molars bring the food up. The upper molars stay fixed beside the opening.",
  },
];
export function chewStudy(
  parent: string,
  target: string,
  cheek = false,
  papilla = false,
  collection: SalivaSample = "example",
): Study {
  const options = papilla
    ? wetSites
    : cheek
      ? [...jawSites, ...sites.filter((s) => s.id === target && s.id !== "saliva" && s.id !== "jaw")]
      : sites;
  const site = options.find((s) => s.id === target);
  return {
    kind: "chew",
    parent: parent || "esophagus",
    target: site?.id ?? "",
    sites: options,
    cheek,
    papilla,
    collection,
    title: papilla
      ? site?.id === "papilla"
        ? "Parotid papilla"
        : (site?.name ?? "Inside the cheek")
      : (site?.name ?? (cheek ? "What closes the jaw?" : "How a bite holds together")),
    back:
      parent === "body"
        ? "Back to body"
        : parent.startsWith("swallow")
          ? "Back to swallow"
          : parent.startsWith("cutaway")
            ? "Back to cutaway"
            : "Back to stomach",
    note:
      site?.note ??
      (papilla
        ? "The cheek is on your right. Follow saliva from the opening beside the back teeth to the rough edge of the moving bite. Move slowly between steps 3 and 5."
        : cheek
          ? "Look at the muscle between the cheekbone and jaw. It thickens as the teeth come together. Follow the blue duct from the gland by the ear, then choose At teeth to see where the saliva goes."
          : "Watch the back teeth crush the bite. Look from above to see how the tongue gathers the wet pieces. The upper teeth fade to reveal the transfer."),
    scope: "Before the meal",
    metrics: ["stomach", "emptying"],
    replay: {
      name: "Scrub chewing",
      start: 0.12,
      span: 14,
      label: (t) =>
        t < 0.14
          ? "Placement"
          : t < 0.3
            ? "Crush"
            : t < 0.5
              ? "Grind"
              : t < 0.76
                ? "Moisten"
                : t < 0.93
                  ? "Gather"
                  : "Ready",
      moment: site?.at,
    },
    reading: () =>
      collection !== "example"
        ? `Fictional left duct ${indicator(collection).label}. Only the local saliva contribution changes. Open Inputs for the collection.`
        : papilla
          ? "Duct flow compares two fictional samples on the same bite. With no sample this is an illustration."
          : "One illustrated bite before minute zero. Shapes follow reference anatomy. The movements and saliva are illustrative. Chewing does not change the amount of food in the experiment.",
  };
}
