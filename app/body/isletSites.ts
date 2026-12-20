export const betaPerBank = 9;
export const betaNames = Array.from({ length: 2 * betaPerBank }, (_, i) => "beta-" + (i + 1));
export function betaNumber(id: string) {
  return betaNames.indexOf(id) + 1;
}
