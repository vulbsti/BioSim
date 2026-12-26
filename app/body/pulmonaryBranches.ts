import type { Site } from "./depth";

// Names and piece numbers from BodyParts3D in public/models/atlas.json.
// Group by atlas name and connection in the vessel graph. A name may
// occur on more than one return. Tests compare every piece to the atlas.
const groups: [string, string, number[]][] = [
  ["leftA", "Left posterior basal segmental artery", [2881, 2892, 2903, 2914, 2919, 2920]],
  ["leftA", "Left lateral basal segmental artery", [2882, 2921, 2922, 2923]],
  ["leftA", "Left anterior basal segmental artery", [2883, 2886, 2887]],
  ["leftA", "Left medial basal segmental artery", [2884, 2885]],
  ["leftA", "Left superior segmental artery", [2888, 2889, 2890, 2891, 2893, 2894, 2895]],
  ["leftA", "Inferior lingular artery", [2896, 2897]],
  ["leftA", "Superior lingular artery", [2898, 2899, 2900, 2901]],
  ["leftA", "Left anterior segmental artery", [2902, 2904, 2905, 2906, 2907, 2908, 2909, 2910]],
  ["leftA", "Left posterior segmental artery", [2911, 2912, 2913]],
  ["leftA", "Left apical segmental artery", [2915, 2916, 2917, 2918]],
  ["leftA", "Left pulmonary artery", [2924]],
  ["leftUpper", "Left superior pulmonary vein", [2925, 2933]],
  ["leftUpper", "Left posterior segmental vein", [2926, 2927, 2928, 2929, 2965]],
  ["leftUpper", "Left anterior segmental vein", [2930, 2931, 2932]],
  ["leftUpper", "Inferior lingular vein", [2934, 2935]],
  ["leftUpper", "Left apical segmental vein", [2936, 2947, 2958, 2961, 2962, 2963, 2964]],
  ["leftUpper", "Superior lingular vein", [2937, 2938]],
  ["leftLower", "Left posterior segmental vein", [2939, 2940, 2941, 2942, 2943]],
  ["leftLower", "Left inferior pulmonary vein", [2944, 2950, 2955]],
  ["leftLower", "Left posterior basal segmental vein", [2945, 2946, 2948, 2949]],
  ["leftLower", "Left lateral basal segmental vein", [2951, 2952, 2953, 2954]],
  ["leftLower", "Left anterior basal segmental vein", [2956, 2957, 2959, 2960]],
  ["trunk", "Pulmonary trunk", [2966]],
  ["rightA", "Apical part of right apical segmental artery", [2967, 3015, 3016, 3017]],
  ["rightA", "Apical part of right posterior segmental artery", [2968, 2969, 3018]],
  ["rightA", "Posterior part of right posterior segmental artery", [2970, 2971, 2972]],
  ["rightA", "Right upper lobar artery", [2973]],
  ["rightA", "Posterior branch of right anterior segmental artery", [2974, 2980, 2981]],
  ["rightA", "Anterior branch of right anterior segmental artery", [2975, 2976, 2977, 2979]],
  ["rightA", "Anterior part of right apical segmental artery", [2978, 2989, 3000, 3011]],
  ["rightA", "Anterior branch of lateral segmental artery", [2982, 2985]],
  ["rightA", "Posterior branch of lateral segmental artery", [2983, 2984]],
  ["rightA", "Superior branch of medial segmental artery", [2986, 2990]],
  ["rightA", "Inferior branch of medial segmental artery", [2987, 2988]],
  ["rightA", "Lateral branch of right superior segmental artery", [2991, 2992, 2993]],
  ["rightA", "Medial branch of right superior segmental artery", [2994, 2995, 2996]],
  ["rightA", "Superior branch of right superior segmental artery", [2997, 2998, 2999]],
  ["rightA", "Lateral branch of right anterior basal segmental artery", [3001]],
  ["rightA", "Basal branch of right anterior basal segmental artery", [3002, 3003]],
  ["rightA", "Lateral branch of right lateral basal segmental artery", [3004, 3005, 3006, 3007]],
  ["rightA", "Mediobasal branch of right posterior basal segmental artery", [3008, 3012]],
  ["rightA", "Accessory subsuperior branch of right posterior basal segmental artery", [3009, 3010]],
  ["rightA", "Laterobasal branch of right posterior basal segmental artery", [3013, 3014]],
  ["rightA", "Right pulmonary artery", [3019]],
  ["rightUpper", "Right superior pulmonary vein", [3020]],
  ["rightUpper", "Inferior part of right anterior segmental vein", [3021]],
  ["rightUpper", "Right posterior segmental vein", [3022, 3023, 3024, 3025, 3026, 3069, 3070]],
  ["rightUpper", "Superior part of right anterior segmental vein", [3027]],
  ["rightUpper", "Right anterior segmental vein", [3028, 3029]],
  ["rightUpper", "Superior part of medial segmental vein", [3030]],
  ["rightUpper", "Trunk of right apical segmental vein", [3031]],
  ["rightUpper", "Inferior part of medial segmental vein", [3032, 3033]],
  ["rightUpper", "Anterior part of lateral segmental vein", [3034, 3035, 3036]],
  ["rightUpper", "Posterior part of lateral segmental vein", [3037, 3038, 3039]],
  ["rightLower", "Right inferior pulmonary vein", [3040]],
  [
    "rightLower",
    "Right posterior basal segmental vein",
    [3041, 3043, 3044, 3045, 3046, 3047, 3048, 3057, 3058],
  ],
  ["rightUpper", "Anterior part of right apical segmental vein", [3042, 3053]],
  ["rightLower", "Right anterior basal segmental vein", [3049, 3056]],
  ["rightLower", "Right superior segmental vein", [3050, 3051, 3052, 3063, 3065, 3066]],
  ["rightLower", "Right medial basal segmental vein", [3054, 3055]],
  ["rightLower", "Right lateral basal segmental vein", [3059, 3060, 3061, 3062]],
  ["rightUpper", "Apical part of right apical segmental vein", [3064, 3067, 3068]],
];
const vessels = groups.map(([group, name, ids]) => ({
  group,
  name,
  parts: ids.map((n) => "FJ" + n),
  id: group === "trunk" ? group : "FJ" + ids[0],
}));

const byPiece = new Map(vessels.flatMap((branch) => branch.parts.map((id) => [id, branch] as const)));
export function pulmonaryBranch(key: string) {
  return byPiece.get(key);
}
export function pulmonaryGroup(key: string) {
  return pulmonaryBranch(key)?.group ?? key;
}
export const namedVessels = vessels.filter((b) => b.group !== "trunk");

export function pulmonarySites(trees: Site[]): Site[] {
  return namedVessels.map(({ group, id, name }) => {
    const tree = trees.find((s) => s.id === group)!;
    const left = group.startsWith("left");
    const artery = group.endsWith("A");
    const side = left ? "left" : "right";
    const stem = tree.name === name;
    const organ = tree.name.toLowerCase();
    const note = artery
      ? (stem
          ? "The pulmonary trunk divides here."
          : "Blood reaches this branch through the " + organ + ".") +
        " It carries blood from the right ventricle toward air sacs in the " +
        side +
        " lung."
      : (stem
          ? "This vein drains into the left atrium."
          : "In this atlas this branch joins the " + organ + ".") +
        " It returns oxygen-rich blood from the " +
        side +
        " lung. Open Inlets to see where it arrives.";
    const repeated = namedVessels.some((b) => b.name === name && b.group !== group);
    const label = repeated ? name + (group.endsWith("Upper") ? " · upper return" : " · lower return") : name;
    return { id, name: stem ? "Stem of " + organ : label, note, trace: artery ? "venousContent" : "content" };
  });
}
