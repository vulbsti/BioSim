// Stable indices on the representative continuous passage. The cutaway
// has its own smaller sample, so only the full passage addresses a site.
export const passageGrid = { across: 108, along: 154 };
export function wallIndex(key: string) {
  if (!/^villus-(0|[1-9]\d{0,4})$/.test(key)) return;
  const i = Number(key.slice(7));
  if (i < passageGrid.across * passageGrid.along) return i;
}
