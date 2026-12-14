import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, migrate } from '../src/core/store.js';
import { starterCourse, lessonsOf, getCategories } from '../src/core/content.js';
import { saveResume } from '../src/core/progress.js';
import { homeCourses } from '../src/views/home.js';
import { reviewEstimate } from '../src/ui/components.js';

const starter = starterCourse();

test('Home and Review show how many questions the time estimate covers when a session is capped', () => {
  const ids = Array(19).fill('old/retired/item');
  assert.equal(reviewEstimate(ids, 5), 'Next session · 5 questions · about 5 min');
  assert.equal(reviewEstimate(ids), 'Next session · 10 questions · about 10 min');
  assert.equal(reviewEstimate(ids.slice(0, 5), 5), 'About 5 min');
  assert.equal(reviewEstimate(ids.slice(0, 1), 5), 'About 1 min');
  const programs = Array(5).fill('python/loops/code-sum');
  const questions = Array(5).fill('learning/retrieval/errors');
  const withCap = (items) => reviewEstimate(items, 5).split(' · ').at(-1);
  assert.equal(withCap([...programs, ...questions]), reviewEstimate(programs).toLowerCase());
  assert.ok(parseInt(reviewEstimate(programs).split(' ')[1]) > parseInt(reviewEstimate(questions).split(' ')[1]));
});

test('Home still offers the tour by default, including for existing profiles', () => {
  const state = migrate({ profile: { onboarded: true, interests: ['cs'] } }, 1);
  assert.equal(homeCourses(state, 1).pick.course.id, starter.id);
});

test('skipping the tour keeps it out of Home suggestions after reload and honours each interest', () => {
  const state = defaultState(1);
  state.profile.onboarded = true;
  state.flags.skippedTour = true;
  for (const category of getCategories().filter(c => c.id !== 'meta')) {
    state.profile.interests = [category.id];
    const { pick, fresh } = homeCourses(migrate(state, 2), 2);
    assert.equal(pick.course.category, category.id);
    assert.ok(!fresh.includes(starter));
  }
  assert.deepEqual(state.lessons, {});
});

test('skipping without interests suggests How to Learn Anything and still allows a manual tour', () => {
  const state = defaultState(1);
  state.profile.onboarded = true;
  state.flags.skippedTour = true;
  assert.equal(homeCourses(state, 1).pick.course.id, 'learning');
  const first = lessonsOf(starter)[0];
  saveResume(state, starter.id, first.id, { pos: 1, at: 2 });
  const { pick } = homeCourses(state, 3);
  assert.equal(pick.course.id, starter.id);
  assert.equal(pick.progress.next.id, first.id);
});
