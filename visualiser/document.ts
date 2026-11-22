/**
 * The body state document: what the analyser writes and the visualiser draws.
 * `check` refuses a document that uses words outside the shared language; nothing is partly drawn.
 * Readable version: paper spec, section 5.
 */
import {BASES, CARRIERS, CHANGES, PATTERNS, PLACES, SPANS, SURE, validPair, type Change, type Place} from './language';

export type Finding = {
  id: string;
  place: Place;
  site?: string;
  change: Change;
  /** 0 none to 1 as severe as it gets. Under 0.05 is not drawn. */
  strength: number;
  since: string;
  pattern: (typeof PATTERNS)[number];
  basis: (typeof BASES)[number];
  evidence: string[];
  sure: (typeof SURE)[number];
  says: string;
};
export type Link = {
  id: string;
  /** A finding id, or `dial:<id>` for a cause that is not a finding. */
  from: string;
  to: string;
  carrier: (typeof CARRIERS)[number];
  over: (typeof SPANS)[number];
  strength: number;
  sure: (typeof SURE)[number];
  says: string;
};
export type Dial = {
  id: string;
  label: string;
  unit: string;
  /** who: sets the person's state outright. from-now: runs forward from the current state. */
  kind: 'who' | 'from-now';
  now: number;
  range: [number, number];
  /** The value at which this dial pushes nothing: a typical healthy person. */
  typical: number;
  /** Finding ids this dial moves directly; the rules carry the change onward. */
  moves: string[];
};
export type BodyState = {
  person: {name: string; age: number; sex: 'male'; height: number; weight: number; waist: number; summary: string};
  findings: Finding[];
  links: Link[];
  dials: Dial[];
  live: {stream: string; drives: string; source: string}[];
  tour: {show: string[]; zoom: 'body' | 'organ' | 'tissue'; says: string}[];
  notYetDrawable: {place: Place; says: string; why: string}[];
};

/** Every reason this document must be refused; empty when it can be drawn. */
export function check(doc: BodyState): string[] {
  const bad: string[] = [], has = <T extends string>(list: readonly T[], v: string) => (list as readonly string[]).includes(v);
  const ids = new Set<string>(), dials = new Set(doc.dials.map((d) => d.id));
  for (const f of doc.findings) {
    const at = `finding ${f.id}`;
    if (ids.has(f.id)) bad.push(`${at}: id used twice`);
    ids.add(f.id);
    if (!(f.place in PLACES)) {bad.push(`${at}: unknown place "${f.place}"`); continue;}
    if (!(f.change in CHANGES)) {bad.push(`${at}: unknown change "${f.change}"`); continue;}
    const sites = (PLACES[f.place] as {sites?: readonly string[]}).sites;
    if (f.site && !sites?.includes(f.site)) bad.push(`${at}: "${f.site}" is not a site of ${f.place}`);
    if (!validPair(f.place, f.change)) bad.push(`${at}: ${f.change} makes no sense at ${f.place}`);
    if (!(f.strength >= 0 && f.strength <= 1)) bad.push(`${at}: strength must be 0 to 1`);
    if (!has(PATTERNS, f.pattern)) bad.push(`${at}: unknown pattern "${f.pattern}"`);
    if (!has(BASES, f.basis)) bad.push(`${at}: unknown basis "${f.basis}"`);
    if (!has(SURE, f.sure)) bad.push(`${at}: unknown sure "${f.sure}"`);
    if (!f.says?.trim()) bad.push(`${at}: needs a sentence`);
  }
  const next = new Map<string, string[]>();
  for (const l of doc.links) {
    const at = `link ${l.id}`, cause = l.from.startsWith('dial:') ? dials.has(l.from.slice(5)) : ids.has(l.from);
    if (!cause) bad.push(`${at}: from "${l.from}" does not exist`);
    if (!ids.has(l.to)) bad.push(`${at}: to "${l.to}" does not exist`);
    if (!has(CARRIERS, l.carrier)) bad.push(`${at}: unknown carrier "${l.carrier}"`);
    if (!has(SPANS, l.over)) bad.push(`${at}: unknown time scale "${l.over}"`);
    if (!l.says?.trim()) bad.push(`${at}: needs a sentence`);
    next.set(l.from, [...(next.get(l.from) ?? []), l.to]);
  }
  // Links may not loop, or a turned dial would never settle.
  const state = new Map<string, 1 | 2>();
  const loops = (id: string): boolean => {
    if (state.get(id) === 2) return false;
    if (state.get(id) === 1) return true;
    state.set(id, 1);
    const found = (next.get(id) ?? []).some(loops);
    state.set(id, 2);
    return found;
  };
  if ([...next.keys()].some(loops)) bad.push('links form a loop');
  for (const d of doc.dials) {
    if (!(d.range[0] <= d.now && d.now <= d.range[1])) bad.push(`dial ${d.id}: now is outside its range`);
    if (!(d.range[0] <= d.typical && d.typical <= d.range[1])) bad.push(`dial ${d.id}: typical is outside its range`);
    for (const m of d.moves) if (!ids.has(m)) bad.push(`dial ${d.id}: moves "${m}", which does not exist`);
  }
  for (const stop of doc.tour) for (const s of stop.show) if (!ids.has(s) && !doc.links.some((l) => l.id === s)) bad.push(`tour: "${s}" does not exist`);
  for (const n of doc.notYetDrawable) if (!(n.place in PLACES)) bad.push(`not yet drawable: unknown place "${n.place}"`);
  return bad;
}
