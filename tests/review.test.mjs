import test from 'node:test';
import assert from 'node:assert/strict';
import { allLessons, getCourses, loadLesson, loadReviewItems } from '../src/core/content.js';
import { defaultState, store } from '../src/core/store.js';
import { estimateReviewSeconds } from '../tools/lesson-time.mjs';
import { warmupLinks } from '../content/warmups.js';
import { warmupCandidates } from '../src/core/warmup.js';
import { REVIEW_STEPS, REVIEW_SECONDS } from '../src/core/review-steps.js';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { DAY_MS, Grade, dueAfter, schedule } from '../src/core/srs.js';
import {
  addMissingReviews, applyReview, calibration, dueCount, finishLesson, resetLessons, reviewCandidates, reviewForecast,
} from '../src/core/progress.js';

const now = new Date(2026, 4, 5, 12).getTime();
const last = now - 20 * DAY_MS;
const done = { done: 1, last, first: last, best: 1 };

test('every lesson schedules standalone, varied practice that can be retrieved by course', async () => {
  const state = defaultState(last);
  const index = {};
  for (const { course, lesson } of allLessons()) {
    const courseId = course.id;
    const lessonId = lesson.id;
    const key = courseId + '/' + lessonId;
    const { steps } = await loadLesson(courseId, lessonId);
    const reviews = steps.filter((s) => s.review);
    index[key] = reviews.map((s) => s.id);
    assert.deepEqual(REVIEW_SECONDS[key], reviews.map(estimateReviewSeconds), key + ' run npm run precache');
    assert.ok(reviews.length >= 3 && reviews.length <= 5, key);
    assert.ok(reviews.some((s) => !['choice', 'multi'].includes(s.type)), key);
    if (steps.some((s) => s.type === 'code' && s.graded !== false)) {
      assert.ok(reviews.some((s) => s.type === 'code'), key);
    }
    let varied = false;
    for (const step of reviews) {
      const forms = new Set();
      for (let seed = 1; seed <= (step.gen ? 12 : 1); seed++) {
        const q = resolveStep(step, makeRng(seed));
        assert.ok(q.graded && q.review && q.text.trim() && q.explain.trim(), key + '/' + step.id);
        assert.equal(q.id, step.id);
        forms.add(JSON.stringify([q.text, q.options, q.answer, q.template, q.figures, q.widget,
          q.items, q.pairs, q.buckets, q.solution]));
      }
      if (forms.size > 1) varied = true;
    }
    assert.ok(varied, key + ' needs at least one question that changes across attempts');
    const out = finishLesson(state, last, { courseId, lessonId,
      stepResults: steps.map(({ id, review }) => ({ id, review, correct: true })),
    });
    assert.equal(out.scheduled, reviews.length, key);
  }
  assert.deepEqual(REVIEW_STEPS, index, 'Refresh the review index with node tools/gen-precache.mjs');
  const remaining = new Set(Object.keys(state.cards));
  for (const course of getCourses()) {
    const ids = reviewCandidates(state, now, { courseId: course.id });
    assert.ok(ids.length, course.id);
    const { items, retired, unavailable } = await loadReviewItems(ids, ids.length);
    assert.deepEqual(retired, []);
    assert.equal(unavailable, 0);
    for (const { step, context } of items) {
      assert.equal(context.courseId, course.id);
      assert.equal(context.cardId, [course.id, context.lessonId, step.id].join('/'));
      assert.ok(remaining.delete(context.cardId), context.cardId);
    }
  }
  assert.equal(remaining.size, 0);
});

test('ungraded activities and predictions cannot become review cards', () => {
  const { steps } = normalizeLesson({ steps: [
    { id: 'free', type: 'interact', review: true, graded: false },
    { id: 'before', type: 'choice', review: true, mode: 'predict' },
    { id: 'journal', type: 'reflect', review: true },
  ] }, 'test', 'lesson');
  assert.ok(steps.every((s) => !s.review));
});

test('older saves get missing cards gradually, respecting resets, history and existing schedules', () => {
  const state = defaultState(last);
  state.settings.reviewSize = 5;
  state.xp = 300;
  const [a, b, c, d, e, f, g] = Object.keys(REVIEW_STEPS).filter((key) => key.startsWith('learning/'));
  state.lessons = { [a]: done, [b]: done, [c]: done, [d]: { done: 0, last },
    [e]: done, [f]: { done: 1 }, [g]: { done: 1, last: now }, 'old/gone': done };
  state.resets[e] = last + 1;
  const id = a + '/' + REVIEW_STEPS[a][0];
  const existing = schedule(null, Grade.Easy, now);
  state.cards[id] = { ...existing };
  addMissingReviews(state, now);
  const n = [a, b, c].reduce((sum, key) => sum + REVIEW_STEPS[key].length, 0) - 1;
  assert.equal(Object.keys(state.cards).length, n + 1 + REVIEW_STEPS[g].length);
  assert.equal(dueCount(state, now), Math.min(n, 5));
  assert.equal(dueCount(state, dueAfter(now, 1)), Math.min(n, 10) + REVIEW_STEPS[g].length);
  assert.deepEqual(state.cards[id], existing);
  assert.equal(state.xp, 300);
  assert.deepEqual(state.days, {});
  const before = structuredClone(state);
  addMissingReviews(state, dueAfter(now, 3));
  assert.deepEqual(state, before);
  resetLessons(state, now, 'learning', [a.split('/')[1]]);
  addMissingReviews(state, now);
  assert.ok(!Object.keys(state.cards).some((key) => key.startsWith(a + '/')));
});

test('import and merge restore missing cards without mutating the input or replacing answered cards', () => {
  const key = 'python/loops';
  const id = key + '/code-sum';
  const snapshot = defaultState(last);
  snapshot.lessons[key] = done;
  try {
    store.importData({ data: snapshot });
    assert.deepEqual(snapshot.cards, {});
    assert.equal(store.state.cards[id].last, last);
    applyReview(store.state, now, id, { correct: true });
    const answered = store.exportData().data.cards[id];
    store.replace(store.exportData().data);
    assert.deepEqual(store.state.cards[id], answered);
    store.replace({ ...snapshot, resets: { python: now } });
    assert.deepEqual(store.state.cards, {});
  } finally {
    store.reset();
  }
});

test('a large backlog cannot displace a second course or another lesson in short sessions', () => {
  const state = defaultState();
  for (let i = 0; i < 60; i++) {
    state.cards['a/one/' + i] = schedule(null, Grade.Again, last);
    state.cards['a/two/' + i] = schedule(null, Grade.Hard, now);
  }
  state.cards['a/three/x'] = schedule(null, Grade.Good, last);
  state.cards['b/one/y'] = schedule(null, Grade.Easy, last);
  state.cards['b/two/z'] = schedule(null, Grade.Good, now);
  assert.deepEqual(reviewCandidates(state, now).slice(0, 3), ['a/one/0', 'b/one/y', 'a/three/x']);
  assert.deepEqual(reviewCandidates(state, now, { courseId: 'a', excludeLesson: 'one' }), ['a/three/x']);
  assert.deepEqual(reviewCandidates(state, now, { courseId: 'b', practice: true }), ['b/two/z']);
  assert.equal(dueCount(state, now, 'b'), 1);
  assert.deepEqual(reviewForecast(state, now, 4, 'b'), [1, 0, 0, 1]);
});

test('a hint or lucky guess on a mature due card needs an unaided check tomorrow', () => {
  for (const answer of [{ hints: 1, confidence: 'sure' }, { confidence: 'guess' }]) {
    const state = defaultState();
    const card = schedule(null, Grade.Easy, last);
    state.cards.x = card;
    const out = applyReview(state, now, 'x', { correct: true, ...answer });
    assert.equal(out.grade, Grade.Hard);
    assert.equal(out.ivl, 1);
    assert.equal(out.card.s, card.s);
    assert.equal(out.card.lapses, 0);
    assert.equal(applyReview(state, now, 'x', { correct: true }).changed, false);
    assert.equal(applyReview(state, dueAfter(now, 1), 'x', { correct: true, confidence: 'sure' }).grade, Grade.Good);
  }
});

test('catch-up and ordinary reviews are due at local midnight through daylight saving changes', () => {
  const tz = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    for (const [month, day] of [[2, 8], [10, 1]]) {
      const date = new Date(2026, month, day, 12).getTime();
      const next = new Date(2026, month, day + 1).getTime();
      assert.equal(schedule(null, Grade.Again, date).due, next);
      assert.equal(dueAfter(date, 1), next);
    }
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});

test('unavailable lessons keep their schedule and other questions fill the session', async (t) => {
  const stale = await loadReviewItems(['python/loops/code-sum'], 1, async () => null);
  assert.equal(stale.unavailable, 1);
  assert.deepEqual(stale.retired, []);
  const calls = [];
  t.mock.method(console, 'warn', () => {});
  const { items, unavailable, retired } = await loadReviewItems(
    ['a/off/1', 'a/off/2', 'b/old/1', 'b/here/1', 'b/more/1'], 1, async (id) => {
      calls.push(id);
      if (id.startsWith('a/off/')) throw Error('offline');
      if (id.startsWith('b/old/')) return null;
      return { step: { id: '1' }, course: { id: 'b' }, lesson: { id: 'here' } };
    });
  assert.deepEqual(retired, ['b/old/1']);
  assert.equal(unavailable, 1);
  assert.deepEqual(calls, ['a/off/1', 'b/old/1', 'b/here/1']);
  assert.equal(items[0].context.cardId, 'b/here/1');
});

test('confidence totals report observed counts including zero and distinguish an unused rating', () => {
  const state = defaultState();
  state.calib = { guess: [2, 0], think: [0, 0], sure: [5, 4] };
  assert.deepEqual(calibration(state), [
    { key: 'guess', label: 'Guessing', n: 2, correct: 0, accuracy: 0 },
    { key: 'think', label: 'Fairly sure', n: 0, correct: 0, accuracy: null },
    { key: 'sure', label: 'Certain', n: 5, correct: 4, accuracy: 0.8 },
  ]);
});

test('early practice keeps an independent success on schedule and checks a hint or guess tomorrow', () => {
  for (const help of [{ hints: 1, confidence: 'sure' }, { confidence: 'guess' }]) {
    const state = defaultState();
    let card = schedule(null, Grade.Good, last);
    for (let i = 0; i < 3; i++) card = schedule(card, Grade.Good, card.due + DAY_MS / 2);
    const early = card.last + DAY_MS;
    assert.ok(card.due > early + 60 * DAY_MS);
    state.cards.x = card;
    const clean = applyReview(state, early, 'x', { correct: true, confidence: 'sure' });
    assert.equal(clean.changed, false);
    assert.deepEqual(clean.card, card);
    const out = applyReview(state, early, 'x', { correct: true, ...help });
    assert.equal(out.grade, Grade.Hard);
    assert.equal(out.changed, true);
    assert.equal(out.card.due, dueAfter(early, 1));
    assert.ok(out.card.s <= card.s);
    assert.equal(out.card.lapses, card.lapses);
    const repeat = applyReview(state, early + 60000, 'x', { correct: true, ...help });
    assert.equal(repeat.changed, false);
    assert.deepEqual(repeat.card, out.card);
    assert.equal(applyReview(state, out.card.due, 'x', { correct: true, confidence: 'sure' }).grade, Grade.Good);
  }
});

test('consulting notes, using hints and retrying in a lesson also shorten a long wait', () => {
  for (const help of [{ lookedBack: true }, { hints: 1 }, { attempts: 2 }]) {
    const state = defaultState();
    const id = 'course/lesson/item';
    const run = (at, answer) => finishLesson(state, at, {
      courseId: 'course', lessonId: 'lesson', stepResults: [{ id: 'item', review: true, correct: true, ...answer }],
    });
    assert.equal(run(last, help).nextDueDays, 1);
    const mature = schedule(null, Grade.Easy, now);
    state.cards[id] = mature;
    const early = now + DAY_MS;
    run(early, {});
    assert.deepEqual(state.cards[id], mature);
    assert.equal(run(early, help).nextDueDays, 1);
    assert.ok(state.cards[id].s <= mature.s);
    const checked = state.cards[id];
    run(early + 60000, help);
    assert.deepEqual(state.cards[id], checked);
  }
});

test('a warm-up offers due work from completed, earlier lessons even after studying out of order', () => {
  const state = defaultState();
  const course = { id: 'c', chapters: [
    { lessons: [{ id: 'a' }, { id: 'b' }] },
    { lessons: [{ id: 'c' }, { id: 'd' }] },
  ] };
  for (const id of ['c/a/x', 'c/b/y', 'c/c/z', 'c/d/w', 'other/a/x']) {
    state.cards[id] = schedule(null, Grade.Good, last);
    state.lessons[id.slice(0, -2)] = done;
  }
  state.cards['c/a/later'] = schedule(null, Grade.Good, now);
  state.lessons['c/b'] = { done: 0 };
  const snapshot = structuredClone(state);
  assert.deepEqual(warmupCandidates(state, now, course, 'c'), ['c/a/x']);
  assert.deepEqual(warmupCandidates(state, now, course, 'a'), []);
  assert.deepEqual(warmupCandidates(state, now, course, 'unknown'), []);
  assert.deepEqual(state, snapshot);
  state.settings.warmup = false;
  assert.deepEqual(warmupCandidates(state, now, course, 'c'), []);
});
test('every cross-course warm-up link resolves to a review in a different, completed lesson', async () => {
  const lessons = new Map(allLessons().map(({ course, lesson }) => [course.id + '/' + lesson.id, course]));
  for (const [key, sources] of Object.entries(warmupLinks)) {
    const course = lessons.get(key);
    assert.ok(course, key);
    const [, lessonId] = key.split('/');
    assert.ok(sources.length && sources.length === new Set(sources).size, key);
    const state = defaultState();
    for (const id of sources) {
      const [from, lesson, step] = id.split('/');
      assert.notEqual(from, course.id, id);
      assert.ok(REVIEW_STEPS[from + '/' + lesson]?.includes(step), id);
      state.cards[id] = schedule(null, Grade.Good, last);
      assert.deepEqual(warmupCandidates(state, now, course, lessonId), [], key + ' needs a completed source');
      state.lessons[from + '/' + lesson] = done;
      assert.deepEqual(warmupCandidates(state, now, course, lessonId), [id]);
      const { items } = await loadReviewItems([id], 2);
      assert.equal(items[0].context.cardId, id);
      assert.equal(items[0].step.review, true);
      delete state.cards[id];
      delete state.lessons[from + '/' + lesson];
    }
  }
});

test('related work can precede the first lesson, with no early, paused or unrelated cards', () => {
  const state = defaultState();
  const calculus = getCourses().find((c) => c.id === 'calculus');
  const get = () => warmupCandidates(state, now, calculus, 'average-vs-instant');
  const a = 'algebra/rate-of-change/two-points';
  const b = 'number-sense/ratios-rates/unit-rate';
  for (const id of [a, b, 'algebra/lines/read-line', 'calculus/the-derivative/signs']) {
    state.lessons[id.slice(0, id.lastIndexOf('/'))] = done;
    state.cards[id] = schedule(null, Grade.Good, id === a ? now : last);
  }
  assert.deepEqual(get(), [b]);
  state.cards[a] = schedule(null, Grade.Again, last);
  const snapshot = structuredClone(state);
  assert.deepEqual(get(), [a], 'weakest related card wins');
  assert.deepEqual(state, snapshot, 'opening or skipping leaves the schedules alone');
  state.rotation.paused.push('algebra');
  assert.deepEqual(get(), [b]);
  state.rotation.paused.push('number-sense');
  assert.deepEqual(get(), []);
  state.rotation.paused = [];
  state.settings.warmup = false;
  assert.deepEqual(get(), []);
  state.settings.warmup = true;
  applyReview(state, now, get()[0], { correct: false });
  assert.equal(state.cards[a].due, dueAfter(now, 1));
  assert.deepEqual(get(), [b]);
  assert.deepEqual(Object.keys(state.cards), Object.keys(snapshot.cards));
  assert.deepEqual(state.cards[b], snapshot.cards[b]);
});

test('a local question keeps its spot and another can fill in for an unavailable related card', async () => {
  const state = defaultState();
  const calculus = getCourses().find((c) => c.id === 'calculus');
  const local = ['calculus/average-vs-instant/avg-from-graph', 'calculus/average-vs-instant/settle'];
  const related = 'algebra/rate-of-change/read-slope';
  for (const id of [...local, related]) {
    state.lessons[id.slice(0, id.lastIndexOf('/'))] = done;
    state.cards[id] = schedule(null, Grade.Good, last);
  }
  const ids = warmupCandidates(state, now, calculus, 'the-derivative');
  assert.equal(ids.length, 3);
  assert.ok(local.includes(ids[0]));
  assert.equal(ids[1], related);
  const { items } = await loadReviewItems(ids, 2);
  assert.deepEqual(items.map((i) => i.context.cardId), ids.slice(0, 2));
  const fallback = await loadReviewItems(ids, 2, async (id) => id === related ? null : {
    course: calculus, lesson: { id: 'average-vs-instant' }, step: {},
  });
  assert.deepEqual(new Set(fallback.items.map((i) => i.context.cardId)), new Set(local));
  assert.equal(fallback.unavailable, 1);
  assert.deepEqual(fallback.retired, []);
});
