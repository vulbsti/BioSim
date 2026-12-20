// Stable indices on the representative continuous passage. The cutaway
// has its own smaller sample, so only the full passage addresses a site.
export const passageGrid = { across: 108, along: 154 };
export type TipCell = "epithelium" | "goblet";
export function villusPart(site: string) {
  const parts = /^(villus-\d+)-(blood|lymph|epithelium|goblet)$/.exec(site);
  const part = parts?.[2];
  const flow: "blood" | "lymph" | undefined = part === "blood" || part === "lymph" ? part : undefined;
  const cell: TipCell | undefined = part === "epithelium" || part === "goblet" ? part : undefined;
  return { key: parts?.[1] ?? site, flow, cell };
}
export function wallIndex(key: string) {
  if (!/^villus-(0|[1-9]\d{0,4})$/.test(key)) return;
  const i = Number(key.slice(7));
  if (i < passageGrid.across * passageGrid.along) return i;
}

// On the duodenum each address belongs to a cell of the lining mesh.
// Only a moving window of this grid exists on the GPU at any one time.
export const bendGrid = { across: 72, along: 332, extension: 66 };
export function bendIndex(key: string) {
  if (!/^leaf-[1-9]\d{0,4}$/.test(key)) return;
  const i = Number(key.slice(5)),
    width = bendGrid.across + 1,
    row = Math.floor(i / width);
  if (row > 0 && row < bendGrid.along + 2 * bendGrid.extension - 1 && i % width < bendGrid.across) return i;
}
