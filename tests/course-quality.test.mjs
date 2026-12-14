import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRecords, choiceLengths } from '../tools/course-audit.mjs';

test('internal course records point to live teaching, practice and review steps for each goal', async () => {
  const { courses } = await checkRecords();
  for (const id of [
    'getting-started', 'learning', 'number-sense', 'algebra', 'geometry', 'functions',
    'trigonometry', 'calculus', 'calculus-2', 'probability', 'probability-2',
    'number-theory', 'linear-algebra', 'logic', 'proofs', 'aptitude',
    'python', 'algorithms', 'python-2', 'algorithms-2',
    'physics', 'physics-2', 'statistics', 'inference', 'ai', 'neural-networks',
    'world-geography',
  ]) assert.ok(courses.has(id), 'Missing course record for ' + id);
});

test('the answer-length check splits ties and flags large differences without scoring courses', () => {
  const lengths = (...strings) => choiceLengths(strings.map((text, i) => ({ text, correct: i === 0 })));
  assert.deepEqual(lengths('**ten**', 'one', '2'), { chance: 1 / 3, longest: 1 / 2, shortest: 0, inspect: false });
  assert.equal(lengths('one', 'two', 'three').longest, 0);
  assert.equal(lengths('one', 'two', 'three').shortest, 1 / 2);
  assert.equal(lengths('Yes', 'The answer we expected', 'The second long explanation').inspect, true);
  assert.deepEqual(lengths('1', '2', '3'), { chance: 1 / 3, longest: 1 / 3, shortest: 1 / 3, inspect: false });
  assert.equal(lengths('the answer with the only explanation', 'Yes', 'No').inspect, true);
});
