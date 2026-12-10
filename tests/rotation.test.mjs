import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, migrate } from '../src/core/store.js';
import { pack, unpack, mergeStates, describe } from '../src/core/sync.js';
import { finishLesson, saveResume, resetLessons } from '../src/core/progress.js';
import { nextActiveCourse, yourCourses, setCoursePaused, canRemoveCourse, removeCourse, restoreCourse } from '../src/core/rotation.js';

const courses = ['algebra', 'chance', 'ai'].map(id => ({
  id, chapters: [{ lessons: Array.from({ length: 20 }, (_, i) => ({ id: String(i + 1) })) }],
}));

function learner(weights) {
  const s = defaultState(1);
  s.rotation = { updatedAt: 100, weights, paused: [] };
  return s;
}

function turns(s, n) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const { course, progress } = nextActiveCourse(s, courses, 101 + i);
    ids.push(course.id);
    finishLesson(s, 101 + i, { courseId: course.id, lessonId: progress.next.id });
  }
  return ids;
}

test('equal priorities rotate in order, independent of earlier study and page visits', () => {
  const s = learner({ algebra: 3, chance: 3, ai: 3 });
  finishLesson(s, 50, { courseId: 'algebra', lessonId: '1' });
  saveResume(s, 'algebra', '2', { pos: 1, at: 101 });
  for (let i = 0; i < 3; i++) assert.equal(nextActiveCourse(s, courses, 101).progress.next.id, '2');
  assert.deepEqual(turns(s, 6), ['algebra', 'chance', 'ai', 'algebra', 'chance', 'ai']);
});

test('4:3:1 spreads eight turns across the courses and repeats in those proportions', () => {
  const ids = turns(learner({ algebra: 4, chance: 3, ai: 1 }), 24);
  for (const start of [0, 8, 16]) {
    const cycle = ids.slice(start, start + 8);
    for (const [id, count] of Object.entries({ algebra: 4, chance: 3, ai: 1 })) {
      assert.equal(cycle.filter(c => c === id).length, count);
    }
  }
});

test('finished, removed and missing courses leave the rotation', () => {
  const s = learner({ ai: 2, missing: 5 });
  assert.deepEqual(turns(s, 20), Array(20).fill('ai'));
  assert.equal(nextActiveCourse(s, courses, 200), null);
  s.rotation = { weights: { chance: 1 }, updatedAt: 200 };
  assert.equal(nextActiveCourse(s, courses, 201).course.id, 'chance');
});

test('old backups default to normal recommendations and invalid weights are discarded', () => {
  assert.equal(nextActiveCourse(migrate({}), courses, 100), null);
  const s = migrate(learner({ algebra: 6, ai: 2, chance: '4' }), 101);
  assert.deepEqual(s.rotation.weights, { ai: 2 });
});

test('sync transfers the latest plan, including clearing the final course', () => {
  const s = learner({ ai: 5 });
  assert.equal(describe(s).empty, false);
  assert.deepEqual(unpack(pack(s), 101).rotation, s.rotation);
  const cleared = learner({});
  cleared.rotation.updatedAt = 105;
  assert.deepEqual(mergeStates(s, cleared, 110).state.rotation, cleared.rotation);
  assert.deepEqual(mergeStates(cleared, s, 110).state.rotation, cleared.rotation);
  const ahead = unpack(pack(cleared), 102);
  assert.equal(ahead.rotation.updatedAt, 105);
  const merged = mergeStates(s, ahead, 102);
  assert.equal(mergeStates(merged.state, cleared, 103).summary.changed, false);
});

test('started courses join automatically alongside earlier picks, without catching up on old lessons', () => {
  const s = learner({ ai: 2 });
  for (let i = 1; i < 10; i++) finishLesson(s, 100 + i, { courseId: 'algebra', lessonId: String(i) });
  saveResume(s, 'chance', '1', { at: 200, pos: 1 });
  assert.deepEqual(yourCourses(s, courses, 200).map(e => [e.course.id, e.status, e.weight]),
    [['algebra', 'active', 3], ['chance', 'active', 3], ['ai', 'active', 2]]);
  const first = nextActiveCourse(s, courses, 200);
  finishLesson(s, 201, { courseId: first.course.id, lessonId: first.progress.next.id });
  assert.equal(nextActiveCourse(s, courses, 202).course.id, 'chance');
});

test('pausing keeps the card and its priority through backup and sync; resuming restores its turns', () => {
  const s = learner({ ai: 5 });
  saveResume(s, 'algebra', '1', { at: 110, pos: 2 });
  setCoursePaused(s, 'ai', true, 120);
  setCoursePaused(s, 'algebra', true, 121);
  for (const copy of [migrate(s, 130), mergeStates(defaultState(1), unpack(pack(s), 130), 130).state]) {
    assert.equal(nextActiveCourse(copy, courses, 130), null);
    assert.ok(yourCourses(copy, courses, 130).every(e => e.status === 'paused'));
    setCoursePaused(copy, 'ai', false, 131);
    const pick = nextActiveCourse(copy, courses, 131);
    assert.equal(pick.course.id, 'ai');
    assert.equal(pick.weight, 5);
    setCoursePaused(copy, 'algebra', false, 132);
    assert.equal(yourCourses(copy, courses, 132).filter(e => e.status === 'active').length, 2);
  }
});

test('zero-progress and fully reset courses can be removed from Your courses, undone, and synced', () => {
  const [algebra, chance, ai] = courses;
  const s = learner({ ai: 4, algebra: 3 });

  // Unstarted added courses can be removed outright.
  assert.equal(canRemoveCourse(s, ai), true);
  assert.equal(canRemoveCourse(s, algebra), true);

  // Starting a lesson (finished or half-finished) or holding review cards blocks removal until reset.
  finishLesson(s, 110, {
    courseId: 'algebra', lessonId: '1',
    stepResults: [{ id: 'q1', review: true, correct: true, attempts: 1 }],
  });
  saveResume(s, 'chance', '1', { at: 112, pos: 2 });
  assert.equal(canRemoveCourse(s, algebra), false);
  assert.equal(canRemoveCourse(s, chance), false);

  // Removing an unstarted course drops it from Your courses and Up Next, and Undo puts back its priority.
  const prevAi = removeCourse(s, 'ai', 115);
  assert.deepEqual(prevAi, { weight: 4, paused: false });
  assert.ok(!yourCourses(s, courses, 116).some(e => e.course.id === 'ai'));
  restoreCourse(s, 'ai', prevAi, 117);
  assert.equal(yourCourses(s, courses, 118).find(e => e.course.id === 'ai').weight, 4);

  // Pausing and then fully resetting a course makes it removable; removing clears both weight and paused flag.
  setCoursePaused(s, 'algebra', true, 120);
  resetLessons(s, 125, 'algebra', ['1']);
  assert.equal(canRemoveCourse(s, algebra), true);
  const prevAlg = removeCourse(s, 'algebra', 130);
  assert.deepEqual(prevAlg, { weight: 3, paused: true });
  assert.ok(!yourCourses(s, courses, 131).some(e => e.course.id === 'algebra'));
  assert.ok(!s.rotation.paused.includes('algebra'));
  assert.equal(s.rotation.weights.algebra, undefined);

  // Sync propagates the removal, including when the final course is removed.
  const other = learner({ ai: 4, algebra: 3 });
  removeCourse(s, 'ai', 135);
  const synced = mergeStates(other, unpack(pack(s), 140), 140).state;
  assert.deepEqual(synced.rotation.weights, {});
  assert.deepEqual(synced.rotation.paused, []);
  assert.equal(yourCourses(synced, courses, 141).length, 0);

  // Undo restores both paused state and priority weight.
  restoreCourse(s, 'algebra', prevAlg, 145);
  const entry = yourCourses(s, courses, 146).find(e => e.course.id === 'algebra');
  assert.equal(entry.status, 'paused');
  assert.equal(entry.weight, 3);
});
