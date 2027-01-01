// The same index identifies one projection in cutaway and from inside.
export const passageGrid = { across: 108, along: 154 };
// Local height at which the exposed columns start above the fold.
export const epithelialBase = 0.032;
// The projected width approaches a limit as the cut rotates around
// the sides. Spend more of the slider travel on the visible opening.
export const villusAngle = (open: number) => 1.73 * open * (0.53 + 0.47 * open * open);
export type TipCell = "epithelium" | "goblet" | "stroma";
export function villusPart(site: string) {
  const parts = /^((?:villus|leaf)-\d+)-(blood|lymph|epithelium|goblet|stroma)$/.exec(site);
  const part = parts?.[2];
  const flow: "blood" | "lymph" | undefined = part === "blood" || part === "lymph" ? part : undefined;
  const cell: TipCell | undefined =
    part === "epithelium" || part === "goblet" || part === "stroma" ? part : undefined;
  return { key: parts?.[1] ?? site, flow, cell };
}
export function wallIndex(key: string) {
  if (!/^villus-(0|[1-9]\d{0,4})$/.test(key)) return;
  const i = Number(key.slice(7));
  if (i < passageGrid.across * passageGrid.along) return i;
}

// Keep the original address for the first villus in each patch.
// The close view resolves another three roots on those same triangles.
// A separate range lets a visitor select and share each one.
export const leafStride = 100000;
export const bendRoot = (site: number) => site % leafStride;
// Only a moving window of this grid exists on the GPU at any one time.
export const bendGrid = { across: 72, along: 332, extension: 66 };
export function bendIndex(key: string) {
  key = villusPart(key).key;
  if (!/^leaf-[1-9]\d{0,5}$/.test(key)) return;
  const site = Number(key.slice(5)),
    i = bendRoot(site),
    width = bendGrid.across + 1,
    row = Math.floor(i / width);
  if (
    site < 4 * leafStride &&
    row > 0 &&
    row < bendGrid.along + 2 * bendGrid.extension - 1 &&
    i % width < bendGrid.across
  )
    return site;
}

// Both levels of the intestinal passage open into the same illustration.
export function describeVillus(part: ReturnType<typeof villusPart>, water: boolean, mixed: boolean) {
  const { flow, cell } = part;
  if (cell === "stroma")
    return {
      title: "Villus core",
      note: "A soft mesh of connective tissue called the lamina propria supports the vessels. After crossing the lining, nutrients pass through fluid in this mesh on their way to blood or lymph.",
    };
  const title =
    flow === "lymph"
      ? "Central lacteal"
      : flow === "blood"
        ? "Blood capillaries"
        : cell === "epithelium"
          ? "Absorptive cells"
          : cell === "goblet"
            ? "Goblet cells"
            : "Selected villus";
  const note =
    flow === "lymph"
      ? mixed
        ? "The green lymph vessel collects fat packaged by lining cells. Look for pale droplets leaving through the base."
        : "The central lymph vessel carries much of the long-chain fat in a meal. No added meal fat enters in this example."
      : flow === "blood"
        ? water
          ? "Red cells circulate under the lining. Water that crosses the surface can join the liquid part of the blood."
          : "A small artery supplies the tip. The returning blood carries absorbed sugars and amino acids toward the liver. Red cells keep circulating between meals."
        : cell === "epithelium"
          ? "The tall cells form a continuous lining. Nutrients cross them on the way to blood or lymph."
          : cell === "goblet"
            ? "The pale pockets in the lining release mucins. These form part of the protective mucus that covers the cells."
            : undefined;
  return { title, note };
}
