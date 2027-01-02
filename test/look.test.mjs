import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitVerse } from '../app/look/words.js';
import { SPOTS, BY_MOOD, spotOf } from '../app/look/spots.js';

const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const wordCount = (s) => s.split(' ').filter((w) => w.length > 0).length;

const SAMPLES = [
  '',
  null,
  'Hello',
  'And the number of them was 144,000 and they were sealed out of every tribe',
  'He said, \u201cCome with me,\u201d and they followed him at once down the road',
  'The road was long \u2014 very long \u2014 and it went on for many miles ahead',
  '  The   Lord   is  my  shepherd  and  I  shall  not   want  anything  ',
  '\u00bfQui\u00e9n eres t\u00fa? \u00a1Ven aqu\u00ed, amigo m\u00edo, y si\u00e9ntate con nosotros!',
  'Wait! What? Yes; no: maybe. Really \u2014 sure, go on, \u201cfriend.\u201d And more words follow here.',
  'Alpha, beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi',
  'One\u2014two\u2014three\u2014four and five and six and seven and eight and nine',
  'A long sentence with no punctuation at all that just keeps going on and on forever',
  '\u201cStop,\u201d she said, \u201cand listen to me,\u201d before the long silence fell on them',
  'Line one; line two: line three. Line four? Line five! Line six, line seven \u2014 line eight',
];

test('join rule holds on many strings and cut limits are respected', () => {
  for (const sample of SAMPLES) {
    const t = clean(sample);
    for (const max of [12, 20, 34, 60]) {
      const { key, rest } = splitVerse(sample, max);
      assert.equal((key + ' ' + rest).trim(), t, `join failed for ${JSON.stringify(sample)} max ${max}`);
      assert.equal(typeof key, 'string');
      assert.equal(typeof rest, 'string');
      if (rest !== '') {
        assert.ok(key.length >= 10, `key too short: ${key}`);
        assert.ok(key.length <= max, `key too long: ${key}`);
        assert.ok(wordCount(key) >= 2, `key needs 2 words: ${key}`);
        assert.ok(wordCount(rest) >= 2, `rest needs 2 words: ${rest}`);
      }
    }
  }
});

test('short text stays whole', () => {
  assert.deepEqual(splitVerse(''), { key: '', rest: '' });
  assert.deepEqual(splitVerse(null), { key: '', rest: '' });
  assert.deepEqual(splitVerse('Hello'), { key: 'Hello', rest: '' });
  const short = 'Hello, world! This is short.';
  assert.equal(short.length <= 34 + 8, true);
  assert.deepEqual(splitVerse(short), { key: short, rest: '' });
  const boundary = 'a'.repeat(20) + ', ' + 'b'.repeat(20); // 42 = 34 + 8
  assert.equal(boundary.length, 42);
  assert.deepEqual(splitVerse(boundary, 34), { key: boundary, rest: '' });
});

test('long text without punctuation stays whole', () => {
  const s = 'A long sentence with no punctuation at all that just keeps going on and on forever';
  assert.deepEqual(splitVerse(s), { key: s, rest: '' });
});

test('144,000 and em dash without space are never cut', () => {
  const s = 'And the number of them was 144,000 and they were sealed out of every tribe';
  assert.deepEqual(splitVerse(s), { key: s, rest: '' });
  const dash = 'One\u2014two\u2014three\u2014four and five and six and seven and eight and nine';
  assert.deepEqual(splitVerse(dash), { key: dash, rest: '' });
});

test('closing marks after punctuation and em dash with space allow cuts', () => {
  const quoted = 'He said, \u201cCome with me,\u201d and they followed him at once down the road';
  const a = splitVerse(quoted);
  assert.equal(a.key, 'He said, \u201cCome with me,\u201d');
  assert.equal((a.key + ' ' + a.rest).trim(), clean(quoted));

  const dashed = 'The road was long \u2014 very long \u2014 and it went on for many miles ahead';
  const b = splitVerse(dashed);
  assert.equal(b.key, 'The road was long \u2014 very long \u2014');
  assert.equal((b.key + ' ' + b.rest).trim(), clean(dashed));
});

test('longest good key wins', () => {
  const s = 'Alpha beta, gamma delta epsilon; zeta eta theta iota kappa lambda';
  const { key, rest } = splitVerse(s, 34);
  assert.equal(key, 'Alpha beta, gamma delta epsilon;');
  assert.equal(rest, 'zeta eta theta iota kappa lambda');
  assert.equal(key.length, 32);
});

test('Spanish punctuation is kept intact', () => {
  const s = '\u00bfQui\u00e9n eres t\u00fa? \u00a1Ven aqu\u00ed, amigo m\u00edo, y si\u00e9ntate con nosotros!';
  const { key, rest } = splitVerse(s);
  assert.equal((key + ' ' + rest).trim(), clean(s));
  assert.ok(key.includes('\u00bf') || key.includes('\u00a1'));
});

test('spotOf is repeatable', () => {
  for (const mood of Object.keys(BY_MOOD)) {
    const before = ['shore', 'rain', 'desert'];
    const first = spotOf('card-7', mood, before);
    for (let i = 0; i < 20; i++) {
      assert.equal(spotOf('card-7', mood, before), first);
    }
  }
  assert.equal(spotOf('x', 'unknown-mood'), spotOf('x', 'unknown-mood'));
});

test('spotOf avoids the last 3 places over 200 cards for every mood', () => {
  for (const mood of Object.keys(BY_MOOD)) {
    const before = [];
    for (let i = 0; i < 200; i++) {
      const place = spotOf('card-' + i, mood, before);
      assert.ok(SPOTS.includes(place), `bad place ${place}`);
      assert.ok(!before.slice(-3).includes(place), `repeat too soon for ${mood}: ${place}`);
      before.push(place);
    }
  }
});

test('spotOf ignores undefined entries when finding the last 3 defined', () => {
  const before = [undefined, 'shore', undefined, 'lake', undefined, 'rain'];
  for (let i = 0; i < 50; i++) {
    const place = spotOf('id-' + i, 'dawn', before);
    assert.ok(!['shore', 'lake', 'rain'].includes(place));
  }
});

test('unknown mood works and does not return undefined', () => {
  const before = [];
  for (let i = 0; i < 200; i++) {
    const place = spotOf('card-' + i, 'no-such-mood', before);
    assert.equal(typeof place, 'string');
    assert.ok(SPOTS.includes(place));
    assert.ok(!before.slice(-3).includes(place));
    before.push(place);
  }
});

test('spotOf does not change before', () => {
  const before = ['shore', undefined, 'lake', 'rain', 'road'];
  const copy = before.slice();
  spotOf('card-1', 'sea', before);
  spotOf('card-2', 'night', before);
  spotOf('card-3', 'missing', before);
  assert.deepEqual(before, copy);
});

test('a stop beats a comma, and no lone word of the next sentence hangs', () => {
  const s = 'Estén felices y celebren, pueblo de Sión! ¡Grita, pueblo de Jerusalén! Mira, tu rey viene hacia ti.';
  assert.equal(splitVerse(s, 56).key, 'Estén felices y celebren, pueblo de Sión!');
  const t = 'Be glad now! Shout, all you people of the city and of the hills around it';
  assert.equal(splitVerse(t, 34).key, 'Be glad now!');
});

test('each style keeps its colours in one sheet, and the sheets of a style come after ui.css', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const at = f => readFileSync(new URL('../app/' + f, import.meta.url), 'utf8');
  const all = ['app.css', 'hero/hero.css', ...readdirSync(new URL('../app/look/', import.meta.url)).filter(f => f.endsWith('.css')).map(f => 'look/' + f)];
  assert.deepEqual(all.filter(f => /--l-page:\s*#/.test(at(f))).sort(), ['look/neutral.css', 'look/ui.css']);
  assert.deepEqual([...at('index.html').matchAll(/rel="stylesheet" href="([^"]+)"/g)].slice(-3).map(m => m[1]), ['look/ui.css', 'look/neutral.css', 'look/cozy.css']);
});
