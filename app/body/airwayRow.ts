import { tufts, columns, type Tuft } from "./ciliaryStroke";
import { fleck } from "./clearance";

// A cut exposes one cell body in each column. Follow the nearest
// ciliated site in that column when there is one, not a uniform picket
// fence of invented tufts. The rest of the wall continues behind them.
const cache = new Map<number, ReturnType<typeof section>>();
function section(id: number) {
  const arc = Math.PI * 0.536,
    width = 0.244;
  const { u, a } = fleck(id, 0.5, arc);
  const mid = Math.max(0.128, Math.min(0.842, u));
  const low = Math.max(0.006, mid - 0.176),
    high = Math.min(0.993, mid + 0.176);
  const front = Math.max(-arc, Math.min(arc - width, a - 0.048));
  const byColumn = new Map<number, Tuft>();
  let middle: Tuft | undefined;
  for (const site of tufts) {
    if (
      site.u < low ||
      site.u > high ||
      Math.abs(site.theta) > arc - 0.03 ||
      site.theta < front ||
      site.theta > front + width
    )
      continue;
    const prior = byColumn.get(site.column);
    if (!prior || prior.theta > site.theta) byColumn.set(site.column, site);
  }
  for (const site of byColumn.values()) {
    if (!middle || Math.abs(site.u - mid) < Math.abs(middle.u - mid)) middle = site;
  }
  const cell = (site: Tuft) => "tuft-" + id + "-" + site.column;
  return { low, high, mid, front, width, byColumn, cell, nearest: middle ? cell(middle) : "" };
}
export function airwayRow(id: number) {
  let row = cache.get(id);
  if (!row) {
    row = section(id);
    cache.set(id, row);
  }
  return row;
}
export function cellOnFilm(target: string) {
  const m = /^tuft-([1-9]\d?)-([1-9]\d?)$/.exec(target);
  if (!m || +m[1] > 84 || +m[2] >= columns) return;
  const id = +m[1],
    site = airwayRow(id).byColumn.get(+m[2]);
  if (site) return { id, site };
}
