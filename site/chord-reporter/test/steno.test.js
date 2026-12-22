const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/steno.js');
const { WORDS, CASES, get } = require('../js/cases.js');

test('strokes survive a round trip', () => {
  for (const s of ['KAT', '-T', 'S', 'SKWRUPBLG', 'KWABG', 'APBD', 'TKPWAOS', '-FP', 'AOEU']) assert.equal(S.format(S.parse(s)), s);
});
test('out of order strokes are rejected', () => assert.throws(() => S.parse('TAK-S-K')));
test('every key can be typed', () => assert.deepEqual(S.sort(Object.values(S.PHYSICAL)), S.ORDER));
test('no two words share a stroke', () => {
  const seen = {};
  for (const w of Object.values(WORDS)) { assert.ok(!seen[w.stroke], `${w.word} and ${seen[w.stroke]}: ${w.stroke}`); seen[w.stroke] = w.word; }
});
test('the sounds of a word never fight over a key', () => {
  for (const w of Object.values(WORDS)) assert.equal(w.segs.flatMap(s => s.keys).length, w.keys.length, w.word);
});
test('trials only use words with a stroke', () => {
  for (const c of CASES) {
    for (const w of [...c.drill, ...c.lines.join(' ').split(' ')]) assert.ok(get(w), `${c.id}: ${w}`);
    c.sounds.forEach(([s]) => S.parse(s));
    assert.equal(c.quips.length, c.lines.length - 1, `${c.id} quips`);
  }
});
test('every word is practised before it is needed at trial', () => {
  const known = new Set();
  for (const c of CASES) {
    c.drill.forEach(w => known.add(w.toLowerCase()));
    for (const w of c.lines.join(' ').split(' ')) assert.ok(known.has(w.toLowerCase()), `${c.id}: ${w} was never taught`);
  }
});
