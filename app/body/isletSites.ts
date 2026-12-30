export const betaPerBank = 9;
export const betaNames = Array.from({ length: 2 * betaPerBank }, (_, i) => "beta-" + (i + 1));
export function betaNumber(id: string) {
  return betaNames.indexOf(id) + 1;
}

// Amounts belong to the whole pancreas. The selected magnification,
// cell layout, number of visible packets and cycle length are illustrative.
export const releaseCount = (release: number) => Math.round(18 * Math.min(4, Math.max(0, release)));

// The event number fixes the source even when one row has fewer
// events or a visitor hides the ones present in both.
export function releasingCell(j: number) {
  return (j * 7) % betaNames.length;
}

export function extraPackets(release: number, other: number, target = "") {
  const first = releaseCount(other),
    last = releaseCount(release);
  const cell = betaNumber(target);
  if (!cell) return Math.max(0, last - first);
  let extra = 0;
  for (let j = first; j < last; j++) if (releasingCell(j) === cell - 1) extra++;
  return extra;
}
