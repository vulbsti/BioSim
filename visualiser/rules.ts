/**
 * The mechanism library and how dials move a body state. Readable version: paper spec, section 6.
 *
 * The document's strengths are the analyser's and are never recomputed. Rules only say how far a
 * finding moves from there when a dial moves: each finding keeps its strength scaled by how the
 * rules' push on it changed. So the unchanged dials give back the document exactly, and every dial
 * at its typical value gives a body with no findings.
 *
 * NOT REVIEWED: every curve here is a placeholder for the demo, with no source yet.
 */
import type {BodyState, Finding} from './document';
import type {Change, Place} from './language';

export type Rule = {
  /** `dial:<id>`, or a finding as `place|site|change` (site may be empty). */
  cause: string;
  effect: string;
  /** Cause value where the push starts and where it is full. For a finding cause these are strengths. */
  from: number;
  to: number;
  /** adds: independent damage. worsens: only scales what other causes already produced. */
  mode: 'adds' | 'worsens';
  /** Whether lowering the cause undoes the effect when running forward from now. */
  reverses: 'fully' | 'partly' | 'no';
  source: string;
  reviewed: boolean;
};
export const key = (place: Place, site: string | undefined, change: Change) => `${place}|${site ?? ''}|${change}`;
export const keyOf = (f: Finding) => key(f.place, f.site, f.change);

const dial = (id: string, effect: string, from: number, to: number, reverses: Rule['reverses'] = 'partly', mode: Rule['mode'] = 'adds'): Rule =>
  ({cause: `dial:${id}`, effect, from, to, mode, reverses, source: 'placeholder', reviewed: false});
const chain = (cause: string, effect: string, reverses: Rule['reverses'] = 'partly', mode: Rule['mode'] = 'adds'): Rule =>
  ({cause, effect, from: 0, to: 1, mode, reverses, source: 'placeholder', reviewed: false});

const sticky = key('blood', undefined, 'stickier-fluid'), coat = key('blood', undefined, 'sugar-coating'),
  pressure = key('artery-wall', 'all', 'pressure-high'), deposit = key('artery-wall', 'coronary', 'deposit'),
  stiff = key('artery-wall', 'coronary', 'stiffening'), narrow = key('artery-channel', 'coronary', 'narrowing'),
  lowFlow = key('heart-muscle', undefined, 'reduced-flow'), kidneyScar = key('kidney-filters', undefined, 'scarring'),
  bellyFat = key('fat-around-organs', undefined, 'fat-build-up'), liverFat = key('liver-tissue', undefined, 'fat-build-up'),
  islets = key('pancreas-islets', undefined, 'cell-loss'), stain = key('airway-lining', undefined, 'staining'),
  airwayRed = key('airway-lining', undefined, 'inflammation'), sacLoss = key('air-sacs', 'all lobes', 'wall-loss'),
  lobeFluid = key('air-sacs', 'right lower', 'fluid-filling');

export const RULES: Rule[] = [
  dial('hba1c', sticky, 5.7, 12, 'fully'),
  dial('hba1c', coat, 5.7, 12, 'fully'),
  dial('hba1c', islets, 5.7, 12, 'no'),
  chain(liverFat, sticky, 'fully', 'worsens'),
  chain(islets, sticky, 'no', 'worsens'),
  dial('pressure', pressure, 120, 190, 'fully'),
  chain(coat, deposit), dial('ldl', deposit, 100, 250), dial('smoking', deposit, 0, 45),
  chain(pressure, stiff, 'no'), chain(coat, stiff, 'no'),
  chain(deposit, narrow), chain(narrow, lowFlow),
  chain(pressure, key('heart-muscle', undefined, 'wall-thickening')),
  chain(coat, key('small-vessels', 'retina', 'wall-thickening'), 'no'),
  chain(coat, kidneyScar, 'no'), chain(kidneyScar, key('kidney-filters', undefined, 'filters-less'), 'no'),
  chain(coat, key('nerves', 'leg', 'signal-slowed'), 'no'),
  dial('waist', bellyFat, 94, 130, 'fully'), chain(bellyFat, liverFat, 'fully'),
  dial('smoking', stain, 0, 45), dial('smoking', airwayRed, 0, 45),
  chain(airwayRed, key('airway-channel', undefined, 'narrowing')),
  dial('smoking', sacLoss, 0, 45, 'no'), chain(sacLoss, key('air-sacs', 'all lobes', 'filters-less'), 'no'),
  // Weeks since pneumonia: 26 means fully recovered or never had it.
  dial('recovery', lobeFluid, 26, 0, 'fully'),
  dial('recovery', key('air-sacs', 'right lower', 'healing'), 26, 6, 'fully'),
  dial('recovery', key('air-sacs', 'right lower', 'scarring'), 26, 20, 'no'),
  chain(stain, lobeFluid, 'partly', 'worsens'), chain(sticky, lobeFluid, 'partly', 'worsens'),
  chain(bellyFat, key('whole-body', undefined, 'inflammation'), 'fully'), dial('smoking', key('whole-body', undefined, 'inflammation'), 0, 45),
  dial('smoking', key('bone', 'spine, hip', 'thinning'), 0, 45, 'no'),
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * What the rules alone would give each finding for these dial values. Several causes on one finding
 * combine as independent damage, 1 - product(1 - s); a "worsens" cause only scales that up.
 */
export function push(dials: Record<string, number>, rules: Rule[] = RULES): Map<string, number> {
  const out = new Map<string, number>(), effects = [...new Set(rules.map((r) => r.effect))];
  const visiting = new Set<string>();
  const of = (effect: string): number => {
    if (out.has(effect)) return out.get(effect)!;
    if (visiting.has(effect)) throw new Error(`Rules loop at ${effect}.`);
    visiting.add(effect);
    let healthy = 1, worse = 1;
    for (const r of rules) {
      if (r.effect !== effect) continue;
      const x = r.cause.startsWith('dial:') ? dials[r.cause.slice(5)] : effects.includes(r.cause) ? of(r.cause) : 0;
      if (x === undefined) throw new Error(`No value for ${r.cause}.`);
      const s = clamp01((x - r.from) / (r.to - r.from));
      if (r.mode === 'adds') healthy *= 1 - s;
      else worse += 0.5 * s;
    }
    visiting.delete(effect);
    const value = clamp01((1 - healthy) * worse);
    out.set(effect, value);
    return value;
  };
  effects.forEach(of);
  return out;
}

/**
 * The body state with these "who he is" dial values: each finding's strength scaled by how the
 * rules' push on it changed from the document's own dial values.
 */
export function withDials(doc: BodyState, values: Record<string, number>, rules: Rule[] = RULES): BodyState {
  const now = Object.fromEntries(doc.dials.map((d) => [d.id, d.now])), next = {...now, ...values};
  for (const d of doc.dials) if (next[d.id] < d.range[0] || next[d.id] > d.range[1]) throw new Error(`Dial ${d.id} is outside its range.`);
  const before = push(now, rules), after = push(next, rules);
  return {
    ...doc,
    dials: doc.dials.map((d) => ({...d, now: next[d.id]})),
    findings: doc.findings.map((f) => {
      const b = before.get(keyOf(f)), a = after.get(keyOf(f));
      // A finding no rule reaches stays as the analyser wrote it.
      if (b === undefined || a === undefined || a === b) return f;
      return {...f, strength: clamp01(b > 0 ? (f.strength * a) / b : a)};
    }),
  };
}

/** Sets one finding's strength by hand (a direct dial). Findings further down its chain do not follow yet. */
export const withStrength = (doc: BodyState, id: string, strength: number): BodyState =>
  ({...doc, findings: doc.findings.map((f) => (f.id === id ? {...f, strength: clamp01(strength)} : f))});

/** Every dial at its typical value: a healthy man. */
export const healthy = (doc: BodyState) => withDials(doc, Object.fromEntries(doc.dials.filter((d) => d.kind === 'who').map((d) => [d.id, d.typical])));
