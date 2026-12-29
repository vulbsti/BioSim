// Centres and axes through the six venous openings in the display
// heart (millimetres relative to 20, 1332, 22). Fitted by intersecting
// rays from each atrium with the uncontracted endocardium and sampling
// cross sections around the clear path. These are landmarks for the
// enlarged blood sample, not measurements of human vessel calibre.
export const inlets = [
  { id: "leftUpper", room: "la", center: [22.3, 0.06, -34.53], axis: [0.921, 0.392, 0.015], radius: 2.02 },
  {
    id: "leftLower",
    room: "la",
    center: [22.67, -22.26, -45.47],
    axis: [0.891, -0.319, -0.325],
    radius: 1.49,
  },
  {
    id: "rightUpper",
    room: "la",
    center: [-39.69, -12.24, -30.18],
    axis: [-0.99, -0.007, 0.142],
    radius: 2.14,
  },
  {
    id: "rightLower",
    room: "la",
    center: [-37.74, -31.98, -39.52],
    axis: [-0.842, -0.53, -0.12],
    radius: 1.45,
  },
  { id: "upper", room: "ra", center: [-35.88, 19.63, -5.99], axis: [0.057, 0.993, -0.108], radius: 10.15 },
  { id: "cava", room: "ra", center: [-37.44, -54.39, -6.87], axis: [0.015, -0.991, -0.129], radius: 5.03 },
] as const;

export function inletRoom(id?: string) {
  return inlets.find((p) => p.id === id)?.room;
}
