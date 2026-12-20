import type { Site, Study } from "./depth";

const sites: Site[] = [
  {
    id: "gland",
    name: "Tear gland",
    color: "#edb579",
    note: "The lacrimal gland sits above the outer corner. The small amber lobes supply much of the water in tears.",
  },
  {
    id: "lids",
    name: "Lids",
    color: "#de8779",
    note: "As the upper lid comes down it meets the lower lid. On the way back up it spreads a fresh film over the eye.",
  },
  {
    id: "eyes",
    name: "Cornea",
    color: "#c5dedf",
    note: "This clear dome covers the iris and pupil. A wet, smooth surface helps light focus correctly.",
  },
  {
    id: "film",
    name: "Tear film",
    color: "#7aded5",
    note: "A thin layer clings to the front of the eye. Water wets the surface, mucus helps it stick and oil slows evaporation. Blue shows the water.",
  },
  {
    id: "corner",
    name: "Inner corner",
    color: "#57dacb",
    note: "Small openings called puncta sit on the edges of both lids, next to the nose. Short channels carry tears from here to the tear sac.",
  },
  {
    id: "duct",
    name: "Tear duct",
    color: "#64bad9",
    note: "From the tear sac, fluid moves down the nasolacrimal duct into the nose. Drainage is slow compared with a blink. The replay joins the two events.",
  },
  {
    id: "orbit",
    name: "Socket",
    color: "#ceb995",
    note: "The bony orbit surrounds the eye. The tear sac sits in a groove along the inner rim next to the nose.",
  },
  {
    id: "nose",
    name: "Nasal shelf",
    color: "#da9273",
    note: "The duct opens beneath this curved shelf in the nose. The landing area is enlarged to show the transfer.",
  },
];
export function tearStudy(parent: string, target: string, blocked: boolean): Study {
  const site = sites.find((p) => p.id === target);
  const left = parent.startsWith("surface~face-left-");
  return {
    kind: "tears",
    parent: parent || "surface~face-right-gland",
    target: site?.id ?? "",
    sites,
    blocked,
    glandSide: left ? "left" : "right",
    back: "Back to face",
    title: site?.name ?? (blocked ? "When tears spill" : "Where tears go"),
    note:
      site?.note ??
      (blocked
        ? "The same amount of water reaches the eye. With the openings closed, the lower lid holds a pool until a tear spills over."
        : "Follow the blue rim as the eye blinks. Watch the liquid gather by the nose and drain down the long duct. Close the openings to see what changes."),
    scope: (left ? "Left" : "Right") + " eye · enlarged fluid",
    metrics: [],
    opening: "Reveal tear drainage",
    reading: () =>
      "Illustrative blink and drainage. The liquid is magnified. Timing and amounts are examples.",
    replay: {
      name: "Scrub tear flow",
      start: 0.73,
      span: 10,
      label: (t) =>
        t < 0.15
          ? "Secretion"
          : t < 0.34
            ? "Closure"
            : t < 0.53
              ? "Spread"
              : t < 0.7
                ? "Collection"
                : blocked
                  ? "Overflow"
                  : "Drainage",
    },
  };
}
export function tearSteps(blocked: boolean) {
  return [
    {
      start: 0,
      at: 0.128,
      name: "Above the eye",
      what: "Water from the gland reaches the upper lid. The clear layer already on the eye remains in place.",
    },
    {
      start: 0.15,
      at: 0.31,
      name: "Lids meet",
      what: "The curved edges meet across the eye. Watch the film collect along the lid margins.",
    },
    {
      start: 0.34,
      at: 0.432,
      name: "Spread the film",
      what: "The lid opens and leaves a thin wet layer across the curved surface. Its glint moves up with the lid.",
    },
    {
      start: 0.53,
      at: 0.59,
      name: "At the corner",
      what: blocked
        ? "The two small openings are closed. Water builds up along the lower edge."
        : "Excess fluid collects beside the nose. The small openings lead into the tear sac.",
    },
    {
      start: 0.7,
      at: 0.89,
      name: blocked ? "Over the lid" : "Into the nose",
      what: blocked
        ? "The pool reaches the lid margin. A tear runs down the cheek as the duct stays empty of blue fluid."
        : "The blue front travels below the tear sac and emerges under the bony shelf inside the nose.",
    },
  ];
}
