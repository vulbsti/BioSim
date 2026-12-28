// Matched to the atlas on disk. The middle hepatic vein and several
// named tributaries are missing from its aggregate "liver" concept.
// Exclude duplicate or overlapping branches FJ1913, 2386, 2394 and 3082.
// FJ3079 includes the common bile duct below the cystic junction.
export type Tree = "portal" | "supply" | "hepatic" | "ducts";
export const hepaticBranches: readonly [string, Tree, string][] = [
  ["FJ1853", "portal", "Hepatic portal vein"],
  ["FJ1867", "hepatic", "Tributary of middle hepatic vein"],
  ["FJ1874", "supply", "Left lobe branch of left hepatic artery"],
  ["FJ1883", "ducts", "Caudate lobe tributary of left hepatic biliary tree"],
  ["FJ1893", "portal", "Left portal vein"],
  ["FJ1914", "portal", "Caudate lobe branch of right portal vein"],
  ["FJ1916", "supply", "Caudate lobe branch of right hepatic artery"],
  ["FJ1924", "supply", "Right lobe branch of right hepatic artery"],
  ["FJ2404", "portal", "Left portal vein"],
  ["FJ2405", "portal", "Right portal vein"],
  ["FJ2414", "hepatic", "Middle hepatic vein"],
  ["FJ2415", "hepatic", "Left hepatic vein"],
  ["FJ2416", "hepatic", "Right hepatic vein"],
  ["FJ3071", "ducts", "Anterior superior tributary of right hepatic biliary tree"],
  ["FJ3072", "ducts", "Anterior inferior tributary of right hepatic biliary tree"],
  ["FJ3073", "portal", "Anterior superior segmental branch of right portal vein"],
  ["FJ3074", "portal", "Anterior inferior segmental branch of right portal vein"],
  ["FJ3075", "supply", "Anterior inferior segmental hepatic artery"],
  ["FJ3076", "supply", "Anterior superior segmental hepatic artery"],
  ["FJ3077", "supply", "Caudate lobe branch of left hepatic artery"],
  ["FJ3078", "supply", "Common hepatic artery"],
  ["FJ3079", "ducts", "Shared duct toward the bowel"],
  ["FJ3081", "supply", "Hepatic artery proper"],
  ["FJ3083", "hepatic", "Anterior inferior segmental tributary of middle hepatic vein"],
  ["FJ3084", "hepatic", "Medial inferior segmental tributary of middle hepatic vein"],
  ["FJ3085", "hepatic", "Medial inferior segmental tributary of middle hepatic vein"],
  ["FJ3086", "hepatic", "Anterior inferior segmental tributary of middle hepatic vein"],
  ["FJ3088", "ducts", "Lateral superior tributary of left hepatic biliary tree"],
  ["FJ3089", "ducts", "Lateral inferior tributary of left hepatic biliary tree"],
  ["FJ3090", "ducts", "Lateral superior tributary of left hepatic biliary tree"],
  ["FJ3091", "supply", "Lateral superior segmental hepatic artery"],
  ["FJ3092", "supply", "Lateral inferior segmental hepatic artery"],
  ["FJ3093", "supply", "Lateral superior segmental hepatic artery"],
  ["FJ3095", "supply", "Trunk of left hepatic artery"],
  ["FJ3096", "ducts", "Left hepatic duct"],
  ["FJ3097", "hepatic", "Lateral inferior segmental tributary of left hepatic vein"],
  ["FJ3098", "hepatic", "Lateral superior segmental tributary of left hepatic vein"],
  ["FJ3099", "hepatic", "Lateral inferior segmental tributary of left hepatic vein"],
  ["FJ3100", "hepatic", "Lateral inferior segmental tributary of left hepatic vein"],
  ["FJ3101", "hepatic", "Medial superior segmental tributary of left hepatic vein"],
  ["FJ3102", "portal", "Trunk of left portal vein"],
  ["FJ3103", "ducts", "Medial inferior tributary of left hepatic biliary tree"],
  ["FJ3104", "ducts", "Medial superior tributary of left hepatic biliary tree"],
  ["FJ3105", "ducts", "Medial superior tributary of left hepatic biliary tree"],
  ["FJ3106", "supply", "Medial inferior segmental hepatic artery"],
  ["FJ3107", "supply", "Medial superior segmental hepatic artery"],
  ["FJ3108", "ducts", "Posterior inferior tributary of right hepatic biliary tree"],
  ["FJ3109", "ducts", "Posterior superior tributary of right hepatic biliary tree"],
  ["FJ3110", "ducts", "Posterior superior tributary of right hepatic biliary tree"],
  ["FJ3111", "portal", "Posterior inferior segmental branch of right portal vein"],
  ["FJ3112", "portal", "Posterior superior segmental branch of right portal vein"],
  ["FJ3113", "portal", "Posterior superior segmental branch of right portal vein"],
  ["FJ3114", "supply", "Posterior inferior segmental hepatic artery"],
  ["FJ3115", "supply", "Posterior superior segmental hepatic artery"],
  ["FJ3116", "supply", "Posterior superior segmental hepatic artery"],
  ["FJ3117", "supply", "Trunk of right hepatic artery"],
  ["FJ3118", "hepatic", "Posterior inferior segmental tributary of right hepatic vein"],
  ["FJ3119", "hepatic", "Posterior superior segmental tributary of right hepatic vein"],
  ["FJ3120", "hepatic", "Posterior inferior segmental tributary of right hepatic vein"],
  ["FJ3121", "hepatic", "Anterior superior segmental tributary of right hepatic vein"],
  ["FJ3122", "portal", "Trunk of right portal vein"],
  ["FJ3123", "ducts", "Right hepatic duct"],
  ["FJ3124", "portal", "Caudate lobe branch of left portal vein"],
  ["FJ3125", "portal", "Lateral inferior segmental branch of left portal vein"],
  ["FJ3126", "portal", "Lateral superior segmental branch of left portal vein"],
  ["FJ3127", "portal", "Medial superior segmental branch of left portal vein"],
  ["FJ3128", "portal", "Medial inferior segmental branch of left portal vein"],
];
export const namedBranch = (id: string) => hepaticBranches.find(([key]) => key === id);

// Named vessels in the same anatomical subdivision. Only compare
// the portal inflow, artery and duct. Hepatic veins cross boundaries.
// A group is not evidence that two selected ends physically meet.
const bundles = [
  ["Anterior inferior", 3074, 3075, 3072],
  ["Anterior superior", 3073, 3076, 3071],
  ["Posterior inferior", 3111, 3114, 3108],
  ["Posterior superior", 3112, 3113, 3115, 3116, 3109, 3110],
  ["Lateral inferior", 3125, 3092, 3089],
  ["Lateral superior", 3126, 3091, 3093, 3088, 3090],
  ["Medial inferior", 3128, 3106, 3103],
  ["Medial superior", 3127, 3107, 3104, 3105],
  ["Caudate lobe", 3124, 1914, 3077, 1916, 1883],
] as const;
export const portalGroups = bundles.map(([name, ...ids]) => ({
  name,
  entries: ids.map((n) => namedBranch("FJ" + n)!),
}));
export function portalGroup(id: string) {
  return portalGroups.find((g) => g.entries.some((e) => e[0] === id));
}
