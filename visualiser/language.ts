/**
 * The words the analyser and the visualiser share. A body state document may only use these.
 * Readable version: "BioSim visualiser: paper spec", sections 2 to 4.
 */
export const FAMILIES = ['tube', 'sacs', 'filter', 'cells', 'fibres', 'fluid', 'lattice', 'brain', 'lining', 'valve', 'body'] as const;
export type Family = (typeof FAMILIES)[number];

/** Each place and the scene family that draws its close-up. `sites` are the allowed site words, if any. */
export const PLACES = {
  blood: {family: 'fluid'},
  'artery-wall': {family: 'tube', sites: ['all', 'coronary', 'carotid', 'brain', 'kidney', 'leg', 'aorta']},
  'artery-channel': {family: 'tube', sites: ['all', 'coronary', 'carotid', 'brain', 'kidney', 'leg', 'aorta']},
  'vein-wall': {family: 'tube'},
  'small-vessels': {family: 'tube', sites: ['retina', 'kidney', 'nerve', 'skin', 'brain']},
  'vein-valves': {family: 'valve'},
  'heart-muscle': {family: 'fibres'},
  'heart-chambers': {family: 'fibres'},
  'heart-valves': {family: 'valve'},
  'heart-wiring': {family: 'fibres'},
  'airway-lining': {family: 'tube'},
  'airway-channel': {family: 'tube'},
  'upper-airway': {family: 'tube'},
  'air-sacs': {family: 'sacs', sites: ['all lobes', 'right upper', 'right middle', 'right lower', 'left upper', 'left lower']},
  'lung-lining': {family: 'sacs'},
  'gullet-lining': {family: 'lining'},
  'stomach-lining': {family: 'lining'},
  'gut-wall': {family: 'tube'},
  'gut-channel': {family: 'tube'},
  'bile-ducts': {family: 'tube'},
  'liver-tissue': {family: 'cells'},
  'pancreas-islets': {family: 'cells'},
  'pancreas-tissue': {family: 'cells'},
  'belly-cavity': {family: 'fluid'},
  'kidney-filters': {family: 'filter'},
  'kidney-tubes': {family: 'tube'},
  'urine-ducts': {family: 'tube'},
  'bladder-wall': {family: 'tube'},
  thyroid: {family: 'cells'},
  adrenals: {family: 'cells'},
  pituitary: {family: 'cells'},
  'brain-cortex': {family: 'brain', sites: ['frontal', 'parietal', 'temporal', 'occipital']},
  hippocampus: {family: 'brain'},
  'deep-brain-cells': {family: 'brain'},
  'brain-white-matter': {family: 'brain'},
  'spinal-cord': {family: 'fibres'},
  nerves: {family: 'fibres', sites: ['leg', 'arm', 'vagus']},
  retina: {family: 'fibres'},
  muscle: {family: 'fibres', sites: ['leg', 'arm', 'trunk']},
  bone: {family: 'lattice', sites: ['spine', 'hip', 'wrist', 'spine, hip']},
  'joint-cartilage': {family: 'lining', sites: ['knee', 'hip', 'hand', 'foot']},
  'joint-lining': {family: 'lining', sites: ['knee', 'hip', 'hand', 'foot']},
  'joint-space': {family: 'fluid', sites: ['knee', 'hip', 'hand', 'foot']},
  'fat-under-skin': {family: 'cells'},
  'fat-around-organs': {family: 'cells'},
  skin: {family: 'lining'},
  'lymph-nodes': {family: 'cells'},
  'bone-marrow': {family: 'cells'},
  spleen: {family: 'cells'},
  prostate: {family: 'cells'},
  testes: {family: 'cells'},
  'whole-body': {family: 'body'},
} as const satisfies Record<string, {family: Family; sites?: readonly string[]}>;
export type Place = keyof typeof PLACES;

const ANY: readonly Family[] = FAMILIES.filter((f) => f !== 'body');
const WALLED: readonly Family[] = ['tube', 'fibres', 'valve', 'sacs', 'lining'];
/**
 * Each change, whether it is about structure or function, the scene families it makes sense in, and
 * three described anchor levels: mild (about 0.2), moderate (about 0.5), severe (about 0.8).
 */
export const CHANGES = {
  deposit: {kind: 'structure', families: ['tube', 'brain'], levels: ['a thin fatty streak under the lining', 'a raised plaque taking a third of the channel', 'a large plaque leaving a slit']},
  narrowing: {kind: 'structure', families: ['tube'], levels: ['channel a little smaller', 'channel about half open', 'channel nearly shut']},
  blockage: {kind: 'structure', families: ['tube'], levels: ['partly plugged', 'mostly plugged', 'fully shut']},
  clot: {kind: 'structure', families: ['tube', 'fibres', 'fluid'], levels: ['a small plug on the wall', 'a plug filling half the space', 'a plug filling the space']},
  'wall-thickening': {kind: 'structure', families: WALLED, levels: ['wall slightly thicker', 'wall half as thick again', 'wall about double']},
  stiffening: {kind: 'structure', families: WALLED, levels: ['flexes a little less', 'flexes about half as much', 'barely flexes']},
  inflammation: {kind: 'structure', families: [...ANY, 'body'], levels: ['faintly red, a few white cells', 'red and swollen, many white cells', 'angry red, swollen and rough']},
  scarring: {kind: 'structure', families: ANY, levels: ['a few pale strands', 'pale patches through the tissue', 'mostly pale, tight scar']},
  'fat-build-up': {kind: 'structure', families: ['cells', 'fibres'], levels: ['small droplets in some cells', 'droplets in most cells', 'cells swollen with fat']},
  'fluid-filling': {kind: 'structure', families: ['sacs', 'fluid', 'fibres'], levels: ['a film of fluid', 'half filled', 'filled']},
  'cell-loss': {kind: 'structure', families: ['cells', 'filter', 'brain', 'fibres'], levels: ['a few gaps', 'about half the cells gone', 'few cells left']},
  shrinkage: {kind: 'structure', families: ['brain', 'cells', 'fibres'], levels: ['slightly smaller', 'clearly smaller', 'much smaller']},
  enlargement: {kind: 'structure', families: ['fibres', 'cells', 'tube', 'valve'], levels: ['slightly larger', 'clearly larger', 'much larger and stretched']},
  'wall-loss': {kind: 'structure', families: ['sacs', 'lining', 'tube'], levels: ['a few walls broken', 'many spaces merged', 'large empty spaces']},
  thinning: {kind: 'structure', families: ['lattice', 'lining'], levels: ['slightly thinner', 'clearly thinner, gaps opening', 'thin and fragile']},
  staining: {kind: 'structure', families: ['tube', 'sacs'], levels: ['scattered dark specks', 'dark patches', 'mostly darkened']},
  'sugar-coating': {kind: 'structure', families: ['fluid', 'tube'], levels: ['a faint amber film', 'a clear amber film', 'a heavy amber coat']},
  'stickier-fluid': {kind: 'structure', families: ['fluid'], levels: ['flows a little slower', 'cells start to clump', 'slow, with clumps']},
  'fewer-or-paler-cells': {kind: 'structure', families: ['fluid'], levels: ['slightly fewer or paler', 'clearly fewer or paler', 'sparse and pale']},
  'stones-or-crystals': {kind: 'structure', families: ['tube', 'fluid', 'lining'], levels: ['fine grains', 'several stones or crystals', 'large or many']},
  growth: {kind: 'structure', families: ANY, levels: ['a small new lump', 'a lump crowding its neighbours', 'a large lump']},
  bleeding: {kind: 'structure', families: ['brain', 'fibres', 'tube', 'lining'], levels: ['pinpoint spots', 'patches of blood', 'a large bleed']},
  infection: {kind: 'structure', families: ANY, levels: ['a few microbes', 'many microbes', 'overrun']},
  healing: {kind: 'structure', families: ANY, levels: ['repair just starting', 'repair well under way', 'nearly back to normal']},
  'new-vessels': {kind: 'structure', families: ['fibres', 'tube'], levels: ['a few fine sprouts', 'a net of fragile vessels', 'a dense tangle']},
  'pumps-weaker': {kind: 'function', places: ['heart-muscle', 'heart-chambers'], levels: ['a slightly smaller squeeze', 'pushes out about two thirds', 'pushes out under half']},
  'irregular-rhythm': {kind: 'function', places: ['heart-wiring', 'heart-chambers'], levels: ['an odd beat now and then', 'often uneven', 'never even']},
  'reduced-flow': {kind: 'function', places: ['heart-muscle', 'artery-channel', 'small-vessels', 'brain-cortex', 'muscle', 'kidney-filters', 'nerves', 'retina', 'skin'], levels: ['less only under effort', 'less at rest', 'a trickle']},
  'pressure-high': {kind: 'function', places: ['artery-wall', 'small-vessels', 'retina', 'brain-cortex'], levels: ['a little raised', 'clearly raised', 'very high']},
  backflow: {kind: 'function', places: ['vein-valves', 'heart-valves', 'gullet-lining'], levels: ['a little leaks back', 'much leaks back', 'most flows back']},
  'filters-less': {kind: 'function', places: ['kidney-filters', 'air-sacs'], levels: ['slightly less gets through', 'about two thirds gets through', 'under half gets through']},
  'signal-slowed': {kind: 'function', places: ['nerves', 'heart-wiring', 'spinal-cord', 'brain-white-matter', 'deep-brain-cells'], levels: ['slightly slow or weak', 'clearly slow or weak', 'almost none']},
  'output-low': {kind: 'function', places: ['thyroid', 'adrenals', 'pituitary', 'pancreas-islets', 'bone-marrow', 'testes'], levels: ['a little low', 'about half', 'very little']},
  'output-high': {kind: 'function', places: ['thyroid', 'adrenals', 'pituitary', 'pancreas-islets', 'bone-marrow'], levels: ['a little high', 'clearly high', 'far too much']},
} as const satisfies Record<string, {kind: 'structure' | 'function'; families?: readonly Family[]; places?: readonly Place[]; levels: readonly [string, string, string]}>;
export type Change = keyof typeof CHANGES;

export const CARRIERS = ['blood', 'hormone-in-blood', 'nerve-signal', 'air', 'lymph', 'immune-cells', 'direct'] as const;
export const PATTERNS = ['steady', 'getting-worse', 'healing', 'in-episodes'] as const;
export const BASES = ['measured', 'inferred', 'typical'] as const;
export const SPANS = ['minutes', 'hours', 'days', 'weeks', 'months', 'years'] as const;
export const SURE = ['high', 'medium', 'low'] as const;

/** The coverage chart: does this change make sense at this place? */
export function validPair(place: Place, change: Change): boolean {
  const c = CHANGES[change] as {families?: readonly Family[]; places?: readonly Place[]};
  return c.places ? c.places.includes(place) : c.families!.includes(PLACES[place].family);
}
