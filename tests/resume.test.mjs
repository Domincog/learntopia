import test from 'node:test';
import assert from 'node:assert/strict';
import { needsSecondLook, resumePoint } from '../src/player/resume.js';
import { DAY_MS } from '../src/core/dates.js';
import { loadLesson } from '../src/core/content.js';

const now = Date.UTC(2026, 4, 5, 12);
const { steps } = await loadLesson('learning', 'forgetting-curve');
const saved = { at: now, seed: 11, pos: 6, results: [
  { id: 'hook', origin: 0, type: 'choice', graded: false, firstTry: false },
  { id: 'read-curve', origin: 2, type: 'choice', graded: true, firstTry: false, attempts: 2 },
  { id: 'try-review', origin: 3, type: 'interact', graded: false },
  { id: 'timing', origin: 5, type: 'choice', graded: true, firstTry: true },
] };

test('an older first pass picks up the new material with original results and pending retries intact', () => {
  const before = structuredClone(saved);
  const point = resumePoint(steps, saved, now);
  assert.equal(steps[point.pos].id, 'teach-cues');
  assert.equal(point.seed, saved.seed);
  assert.equal(point.results.length, saved.results.length);
  for (const r of point.results) assert.equal(steps[r.origin].id, r.id);
  assert.deepEqual(point.results.filter(needsSecondLook).map((r) => r.id), ['read-curve']);
  assert.deepEqual(saved, before);
});

test('an unchanged resume point keeps its place by id, ignoring stale and incompatible results', () => {
  const stepId = 'try-review';
  const point = resumePoint(steps, {
    ...saved, stepId, pos: 4, results: [
      ...saved.results.slice(0, 2),
      { id: 'distinctive-cue', origin: 3, type: 'choice', graded: true, firstTry: true, lookedBack: true },
      { id: 'gone', type: 'choice', graded: true, firstTry: false },
      { id: 'timing', type: 'short', graded: true, firstTry: false },
    ],
  }, now);
  assert.equal(steps[point.pos].id, stepId);
  assert.equal(point.results.length, 3);
  assert.equal(point.results.find((r) => r.id === 'distinctive-cue').lookedBack, true);
  assert.equal(resumePoint(steps, saved, now + 15 * DAY_MS), null);
  for (const pos of [0, 1.5, NaN, -1, 200]) assert.equal(resumePoint(steps, { ...saved, pos }, now), null);
});

test('a reload during the second look restores only the remaining corrections', () => {
  const lesson = ['first', 'second', 'third'].map((id) => ({ id, type: 'numeric' }));
  const attempt = {
    at: now, repeating: true, pos: lesson.length,
    results: lesson.map((s, origin) => ({ ...s, origin, graded: true, firstTry: origin === 1, retried: origin === 0 })),
  };
  const point = resumePoint(lesson, attempt, now);
  assert.equal(point.pos, lesson.length);
  assert.deepEqual(point.results.filter(needsSecondLook).map((r) => r.id), ['third']);
  assert.equal(point.results.find((r) => r.id === 'first').firstTry, false);
});
