import test from 'node:test';
import assert from 'node:assert/strict';
import { flow, step, mark, range, MARKS } from '../app/read/chapter.js';

test('flow skips empty verses and keeps numbering', () => {
  // Empty strings are dropped, later verses keep their original numbers.
  assert.deepEqual(flow(['a', '', 'c'], 'JHN'), [
    { v: 1, text: 'a', line: false },
    { v: 3, text: 'c', line: false },
  ]);
});

test('flow uses line breaks for poetry books', () => {
  // Poetry and wisdom books start every verse on a new line.
  assert.equal(flow(['a'], 'PSA')[0].line, true);
  assert.equal(flow(['a'], 'GEN')[0].line, false);
});

test('step crosses book boundaries and stops at the ends', () => {
  // Steps move inside a book, then into the adjacent book, then return null.
  const books = [{ id: 'GEN', n: 2 }, { id: 'EXO', n: 1 }];
  assert.deepEqual(step(books, { b: 'GEN', c: 2 }, 1), { b: 'EXO', c: 1 });
  assert.deepEqual(step(books, { b: 'EXO', c: 1 }, -1), { b: 'GEN', c: 2 });
  assert.equal(step(books, { b: 'GEN', c: 1 }, -1), null);
  assert.equal(step(books, { b: 'EXO', c: 1 }, 1), null);
  assert.deepEqual(step(books, { b: 'GEN', c: 1 }, 1), { b: 'GEN', c: 2 });
});

test('flow does not change its input', () => {
  // The chapter array is read only.
  const chapter = ['a', '', 'c'];
  const before = JSON.stringify(chapter);
  flow(chapter, 'JHN');
  assert.equal(JSON.stringify(chapter), before);
});

test('MARKS lists the eight mark numbers', () => {
  // Mark numbers run from 1 to 8: four fills then four underlines.
  assert.deepEqual(MARKS, [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('mark fills, underlines, switches and untoggles', () => {
  // Tapping the same mark again clears it; a different kind or colour replaces it.
  assert.equal(mark(0, 'fill', 2), 2);
  assert.equal(mark(2, 'fill', 2), 0);
  assert.equal(mark(2, 'line', 2), 6);
  assert.equal(mark(6, 'line', 2), 0);
  assert.equal(mark(6, 'fill', 1), 1);
});

test('range compresses runs and handles unsorted input', () => {
  // Consecutive verses become a hyphenated run, separated by commas and spaces.
  assert.equal(range([16, 17, 18, 20]), '16-18, 20');
  assert.equal(range([20, 16, 18, 17]), '16-18, 20');
  assert.equal(range([3]), '3');
  assert.equal(range([3, 3]), '3');
  assert.equal(range([]), '');
});
