import assert from 'node:assert/strict';
import test from 'node:test';
import man from '../visualiser/people/default-man.json' with {type: 'json'};
import {check, type BodyState} from '../visualiser/document';
import {CHANGES, PLACES, validPair} from '../visualiser/language';
import {healthy, keyOf, push, RULES, withDials, withStrength} from '../visualiser/rules';

const doc = man as BodyState, strength = (d: BodyState, id: string) => d.findings.find((f) => f.id === id)!.strength;

test('the language has the sizes the spec states', () => {
  assert.equal(Object.keys(PLACES).length, 52);
  const kinds = Object.values(CHANGES).map((c) => c.kind);
  assert.equal(kinds.filter((k) => k === 'structure').length, 25);
  // Eight function changes; output-low and output-high are one in the spec and two words here.
  assert.equal(kinds.filter((k) => k === 'function').length, 9);
  assert.ok(validPair('artery-wall', 'deposit') && !validPair('blood', 'deposit') && !validPair('bone', 'pumps-weaker'));
});

test("the default man's document is valid", () => {
  assert.deepEqual(check(doc), []);
  assert.equal(doc.findings.length, 25);
  assert.equal(doc.links.length, 19);
});

test('a document outside the language is refused with the reason', () => {
  const bad = structuredClone(doc);
  bad.findings[0].change = 'glowing' as never;
  bad.findings[1].place = 'bone';
  bad.links[0].to = 'f99';
  bad.links.push({...bad.links[0], id: 'L20', from: 'f7', to: 'f4'});
  const reasons = check(bad).join('\n');
  for (const part of ['unknown change "glowing"', 'sugar-coating makes no sense at bone', 'to "f99" does not exist', 'links form a loop']) assert.match(reasons, new RegExp(part));
});

test('every finding of his can be moved by a dial, and every dial move is backed by a rule', () => {
  const effects = new Set(RULES.map((r) => r.effect));
  for (const f of doc.findings) assert.ok(effects.has(keyOf(f)), `${f.id} has no rule`);
  for (const d of doc.dials) for (const id of d.moves) {
    const f = doc.findings.find((x) => x.id === id)!;
    assert.ok(RULES.some((r) => r.cause === `dial:${d.id}` && r.effect === keyOf(f)), `${d.id} -> ${id} has no rule`);
  }
});

test('unchanged dials give back the document exactly', () => {
  assert.deepEqual(withDials(doc, {}).findings, doc.findings);
});

test('every dial at typical gives a healthy man with no findings', () => {
  const h = healthy(doc);
  for (const f of h.findings) assert.equal(f.strength, 0, `${f.id} ${f.place} ${f.change}`);
  assert.deepEqual(check(h), []);
});

test('one dial moves its own chain and leaves the rest alone', () => {
  const lowLdl = withDials(doc, {ldl: 90});
  assert.ok(strength(lowLdl, 'f4') < strength(doc, 'f4') && strength(lowLdl, 'f4') > 0, 'deposit falls but sugar and smoke still feed it');
  assert.ok(strength(lowLdl, 'f6') < strength(doc, 'f6') && strength(lowLdl, 'f7') < strength(doc, 'f7'), 'narrowing and flow follow');
  assert.equal(strength(lowLdl, 'f16'), strength(doc, 'f16'));
  const sugar = withDials(doc, {hba1c: 11});
  for (const id of ['f1', 'f2', 'f4', 'f9', 'f10', 'f12', 'f21']) assert.ok(strength(sugar, id) > strength(doc, id), `${id} should rise with sugar`);
  assert.equal(strength(sugar, 'f19'), strength(doc, 'f19'));
  const never = withDials(doc, {smoking: 0});
  for (const id of ['f16', 'f17', 'f18', 'f19', 'f20', 'f25']) assert.equal(strength(never, id), 0);
  assert.ok(strength(never, 'f4') > 0 && strength(never, 'f21') > 0 && strength(never, 'f21') < strength(doc, 'f21'));
});

test('causes combine as independent damage and never pass 1', () => {
  const worst = push({hba1c: 12, ldl: 250, pressure: 190, smoking: 45, waist: 130, recovery: 0});
  for (const [k, v] of worst) assert.ok(v >= 0 && v <= 1, k);
  const all = withDials(doc, {hba1c: 12, ldl: 250, pressure: 190, smoking: 45, waist: 130, recovery: 0});
  for (const f of all.findings) assert.ok(f.strength <= 1 && f.strength >= strength(doc, f.id), f.id);
});

test('a direct dial sets one strength by hand', () => {
  const d = withStrength(doc, 'f4', 0.9);
  assert.equal(strength(d, 'f4'), 0.9);
  assert.equal(strength(d, 'f5'), strength(doc, 'f5'));
  assert.throws(() => withDials(doc, {ldl: 999}), /outside its range/);
});
