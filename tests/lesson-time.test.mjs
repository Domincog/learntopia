/** Check the effort behind each estimate and the learner's local adjustment. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { allLessons, courseMinutes, getCourse, lessonsOf, loadLesson } from '../src/core/content.js';
import { coursePace, lessonTime, paceSample, stepTimer } from '../src/core/lesson-time.js';
import { finishLesson, resetLessons, todayRecord } from '../src/core/progress.js';
import { defaultState } from '../src/core/store.js';
import { normalizeStep } from '../src/player/normalize.js';
import { estimateLesson, stepTime } from '../tools/lesson-time.mjs';

test('all full-lesson midpoints reflect the current exercises within a minute of rounding', async () => {
  for (const { course, lesson } of allLessons()) {
    const key = course.id + '/' + lesson.id;
    const model = estimateLesson(await loadLesson(course.id, lesson.id));
    assert.ok(Number.isInteger(lesson.minutes) && lesson.minutes > 0, key);
    assert.ok(Math.abs(lesson.minutes - model.minutes) <= 1,
      `${key} lists ${lesson.minutes} min. Recheck with node tools/lesson-time.mjs --lesson ${key}`);
    const [low, high] = lessonTime(lesson).match(/\d+/g).map(Number);
    assert.ok(low <= model.minutes && model.minutes <= high, key);
  }
});

test('count what the learner reads, including feedback and choices, excluding hints and hidden answers', () => {
  const timing = (spec) => stepTime(normalizeStep(spec));
  const question = {
    type: 'choice', title: 'Compare', text: 'Which costs less?', explain: 'Compare unit prices.',
    options: [{ text: 'One litre', correct: true }, { text: 'Two litres', why: 'Check the price per litre.' }],
    hints: ['Will not be shown on a clean pass.'],
  };
  assert.equal(timing(question).words, 11);
  assert.equal(timing({ type: 'info', text: String.raw`$(4 + 6) \times 5$` }).words, 5);
  assert.equal(timing({ type: 'info', text: String.raw`$\sin x + \cos x$` }).words, 5);
  assert.equal(timing({ type: 'fill', text: 'Fill in', template: 'One [[answer;also]] and [[*two|three]]' }).words, 6);
  assert.equal(timing({ type: 'match', text: 'Pair', pairs: [['hot', 'warm'], ['cold', 'cool']] }).words, 5);
  assert.ok(timing({ ...question, figure: { type: 'plot' } }).seconds > timing(question).seconds);
  const code = { type: 'code', solution: 'a = 1\nb = 2\nprint(a+b)', expect: '3' };
  assert.ok(timing(code).seconds > timing({ ...code, starter: 'a = 1\nb = 2' }).seconds);
  assert.ok(timing({ ...question, stretch: true }).seconds > timing(question).seconds);
  const activity = (widget) => timing({ type: 'interact', widget, target: { done: true } }).seconds;
  const quiz = (n) => timing({ type: 'interact', target: { done: true }, widget: { type: 'calibration',
    items: Array(n).fill({ text: 'True or false?', why: 'Read this explanation.' }) } });
  assert.equal(quiz(8).words - quiz(6).words, 12);
  assert.ok(quiz(8).seconds > quiz(6).seconds);
  assert.ok(activity({ type: 'paced-breathing', breaths: 6 }) >= 60);
  assert.ok(activity({ type: 'thought-count', seconds: 90 }) >= 90);
  assert.ok(activity({ type: 'memory-span', rounds: [{ seconds: 12 }, { seconds: 16 }] }) > 28);
});

test('the generator samples different examples and does not depend on a lucky run', () => {
  const seen = new Set();
  const lesson = { recap: ['Explain the answer'], steps: [{ type: 'info', gen(rng) {
    const n = rng.int(1, 2500);
    seen.add(n);
    return { text: 'word '.repeat(n) };
  } }] };
  const first = estimateLesson(lesson);
  assert.ok(seen.size > 6 && first.words > 1 && first.words < 2501);
  assert.deepEqual(estimateLesson(lesson), first);
});

test('visible reading after Check is credited once, hidden tabs never, including across the step cap', () => {
  const timer = stepTimer(10, true);
  timer.update(6010, false);
  timer.update(1000010, true);
  assert.equal(timer.take(1010010), 16000);
  assert.equal(timer.take(1013010), 3000);
  assert.equal(timer.take(1013010), 0);
  assert.equal(timer.take(1500010), 161000);
  assert.equal(timer.take(1600010), 0);
  const hidden = stepTimer(0, false);
  assert.equal(hidden.take(300000), 0);
  hidden.update(301000, true);
  assert.equal(hidden.take(304000), 3000);
});

test('a stable pace needs three first completions in this course, without inflating daily time', () => {
  const state = defaultState();
  const now = Date.now();
  const c = getCourse('algebra');
  const lessons = lessonsOf(c);
  function finish(i, factor) {
    const { id, minutes } = lessons[i];
    finishLesson(state, now, { courseId: c.id, lessonId: id,
      timing: factor && { ms: minutes * factor * 60000, minutes } });
  }
  assert.equal(paceSample(100, 10), null);
  assert.equal(paceSample(5000000, 10), null);
  finish(0, 1.25); finish(1, 1.3); finish(2, 0.1); finish(3, 8);
  finish(0, 0.7); // replay
  finish(4, null); // partial session or old save
  assert.equal(coursePace(c, state), null);
  finish(5, 0.6);
  assert.equal(coursePace(c, state), 1.25);
  assert.equal(coursePace(getCourse('number-sense'), state), null);
  assert.equal(todayRecord(state, now).ms, 0);
  assert.equal(lessonTime({ minutes: 16 }, 1.25), '16–25 min');
  assert.equal(courseMinutes(c, 1.25), Math.round(lessons.reduce((sum, l) => sum + l.minutes, 0) * 1.25));
  finish(6, 1.45);
  assert.equal(coursePace(c, state), 1.275);
  resetLessons(state, now, c.id, [lessons[0].id, lessons[1].id]);
  assert.equal(coursePace(c, state), null);
});

test('outliers and malformed imports cannot drive the pace beyond its bounds', () => {
  const c = getCourse('geometry');
  const set = (value) => ({ lessons: Object.fromEntries(lessonsOf(c).map((l) => [
    c.id + '/' + l.id, { done: 1, pace: value },
  ])) });
  assert.equal(coursePace(c, set('1.3')), null);
  assert.equal(coursePace(c, set(2)), 1.5);
  assert.equal(coursePace(c, set(0.5)), 0.7);
});
