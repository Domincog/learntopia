// Independent checks for the "Welcome to Learntopia" starter mini-course
// and onboarding starter helpers.
//
//   node --test tests/getting-started-course.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { simulate } from '../src/widgets/memory-curve.js';
import { findPronunciations } from '../src/core/pronunciation.js';
import { config } from '../src/config.js';
import {
  getCourse, getCourses, courseMinutes, starterCourse, nextAfterStarter,
} from '../src/core/content.js';
import course from '../content/courses/getting-started/course.js';

const lessons = {};
for (const chapter of course.chapters) {
  for (const meta of chapter.lessons) {
    const mod = await import(`../content/courses/getting-started/lessons/${meta.id}.js`);
    lessons[meta.id] = normalizeLesson(mod.default, course.id, meta.id);
  }
}

const raw = (lessonId, stepId) => {
  const step = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(step, `step ${lessonId}/${stepId} exists`);
  return step;
};

const variants = (lessonId, stepId, n = 100) =>
  Array.from({ length: n }, (_, k) => resolveStep(raw(lessonId, stepId), makeRng(1000 + k * 7919), stepId));

test('Welcome to Learntopia is the expected first course (5–15 min) ahead of How to Learn Anything in Start here', () => {
  const all = getCourses();
  assert.equal(all[0].id, 'getting-started');
  assert.equal(all[0].starter, true);
  assert.equal(all[0].category, 'meta');
  assert.equal(starterCourse().id, 'getting-started');

  const learning = getCourse('learning');
  assert.ok(learning, 'How to Learn Anything remains in the catalog');
  assert.equal(learning.category, 'meta', 'How to Learn Anything stays in Start here');
  assert.equal(all[1].id, 'learning', 'How to Learn Anything sits right after the tour');

  const mins = courseMinutes(course);
  assert.ok(mins >= 5 && mins <= 15, `expected 5–15 minutes, got ${mins}`);
  assert.deepEqual(Object.keys(lessons), ['how-learning-works-here', 'habits-progress-and-saving']);
});

test('nextAfterStarter suggests a chosen interest first, then falls back to How to Learn Anything', () => {
  assert.equal(nextAfterStarter(['math']).id, 'number-sense');
  assert.equal(nextAfterStarter(['cs']).id, 'python');
  assert.equal(nextAfterStarter(['world']).id, 'world-geography');
  assert.equal(nextAfterStarter([]).id, 'learning');

  // Skips completed courses and respects prerequisites.
  const done = new Set(['number-sense']);
  assert.equal(nextAfterStarter(['math'], (c) => done.has(c.id)).id, 'algebra');

  // If every non-starter course is complete, returns null.
  assert.equal(nextAfterStarter(['math'], () => true), null);
});

test('both lessons follow teach-before-you-ask structure with four review steps and crisp recaps', () => {
  for (const [id, lesson] of Object.entries(lessons)) {
    assert.equal(lesson.steps.length, 12, `${id} has 12 steps`);
    const resolved = lesson.steps.map((s) => resolveStep(s, makeRng(42), s.id));
    const teach = resolved.filter((s) => s.type === 'info' && s.teach);
    const graded = resolved.filter((s) => s.graded);
    const review = resolved.filter((s) => s.review);

    assert.ok(teach.length >= 3, `${id}: at least 3 teaching screens`);
    assert.ok(graded.length >= 4, `${id}: at least 4 graded steps`);
    assert.equal(review.length, 4, `${id}: standalone review coverage`);
    assert.ok(lesson.recap.length >= 3 && lesson.recap.length <= 4, `${id}: 3–4 recap takeaways`);
    assert.ok(typeof lesson.next === 'string' && lesson.next.length > 20, `${id}: has closing next line`);

    // Never two info steps in a row in this brisk tour.
    let infoRun = 0;
    for (const s of resolved) {
      infoRun = s.type === 'info' ? infoRun + 1 : 0;
      assert.ok(infoRun <= 2, `${id}: too many consecutive info screens`);
    }

    // Teaching comes before the first graded step.
    const firstTeach = resolved.findIndex((s) => s.type === 'info' || (s.type === 'interact' && !s.graded));
    const firstGraded = resolved.findIndex((s) => s.graded);
    assert.ok(firstTeach >= 0 && firstTeach < firstGraded, `${id}: teaches before first graded question`);

    // Every figure/widget has alt text.
    for (const s of resolved) {
      for (const fig of s.figures || []) assert.ok(fig.alt && fig.alt.length > 10, `${id}/${s.id}: figure alt`);
      if (s.widget) assert.ok(s.widget.alt && s.widget.alt.length > 10, `${id}/${s.id}: widget alt`);
    }
  }
});

test('no generated variant contains undefined, NaN or duplicate choice options', () => {
  for (const [id, lesson] of Object.entries(lessons)) {
    for (const step of lesson.steps) {
      for (let k = 0; k < 50; k++) {
        const s = resolveStep(step, makeRng(99 + k * 131), step.id);
        const blob = JSON.stringify(s, (_, v) => (typeof v === 'function' ? undefined : v));
        assert.ok(!/undefined|NaN|\[object Object\]/.test(blob), `${id}/${step.id} seed ${k}`);
        if (s.type === 'choice') {
          assert.equal(s.options.filter((o) => o.correct).length, 1, `${id}/${step.id} has 1 correct option`);
          assert.equal(new Set(s.options.map((o) => o.text)).size, s.options.length, `${id}/${step.id} unique options`);
        }
        if (s.type === 'multi') {
          assert.ok(s.options.filter((o) => o.correct).length >= 2, `${id}/${step.id} has >=2 correct options`);
        }
        if (!step.gen) break;
      }
    }
  }
});

test('Lesson 1 try-balance accepts solved state and guides unsolved states', () => {
  const step = raw('how-learning-works-here', 'try-balance');
  assert.equal(step.check({ left: { x: 1, ones: 0 }, right: { x: 0, ones: 4 }, solved: true }), true);
  assert.equal(typeof step.check({ left: { x: 1, ones: 2 }, right: { x: 0, ones: 6 }, solved: false }), 'string');
  assert.equal(typeof step.check({ left: { x: 1, ones: 1 }, right: { x: 0, ones: 5 }, solved: false }), 'string');
});

test('Lesson 1 try-curve check matches the memory-curve model for every day 1..13', () => {
  const step = raw('how-learning-works-here', 'try-curve');
  assert.match(step.check({ reviews: [], lowest: 0.23, final: 0.23, ok: false }), /Tap somewhere/);

  const passing = [];
  for (let day = 1; day <= 13; day++) {
    const sim = simulate([day], 14, 1);
    const state = { reviews: [day], lowest: sim.lowest, final: sim.final, ok: sim.lowest >= 0.6 };
    const verdict = step.check(state);
    if (sim.lowest >= 0.6) {
      passing.push(day);
      assert.equal(verdict, true, `day ${day} stays above 60% and should pass`);
    } else if (day <= 2) {
      assert.match(verdict, /Too soon/, `day ${day} should report too soon`);
    } else {
      assert.match(verdict, /Too late/, `day ${day} should report too late`);
    }
  }
  assert.deepEqual(passing, [3, 4], 'days 3 and 4 are the exact passing days');
  assert.ok(passing.includes(step.solution.reviews[0]), 'declared solution passes');
});

test('the tour varies review histories and teaches the date the scheduler actually sets', () => {
  const seen = new Set();
  for (const s of variants('how-learning-works-here', 'check-spacing')) {
    seen.add(s.text);
    const right = s.options.find((o) => o.correct);
    const repeated = s.text.includes('several review days');
    assert.equal(right.text, repeated ? 'After a gap that can grow longer' : 'Tomorrow');
    for (const o of s.options.filter((x) => !x.correct)) assert.ok(o.why?.length > 15);
    assert.ok(s.explain.length > 15);
  }
  assert.equal(seen.size, 4);
});

test('link, export, import and automatic sync solve different problems', () => {
  const seen = new Set();
  for (const s of variants('habits-progress-and-saving', 'check-backup')) {
    const right = s.options.find((o) => o.correct).text;
    seen.add(right);
    const task = s.text.includes('keep both') ? /Sync link/ : s.text.includes('USB') ? /Export/
      : s.text.includes('empty browser') ? /Import/ : /Dropbox/;
    assert.match(right, task);
    assert.ok(s.explain.length > 15);
  }
  assert.equal(seen.size, 4);
});

test('help that keeps an answer is separated from starting over', () => {
  const step = raw('how-learning-works-here', 'check-lessons');
  const right = step.options.filter((o) => o.correct).map((o) => o.text);
  const wrong = step.options.filter((o) => !o.correct);
  assert.equal(right.length, 3);
  for (const help of [/Look back/, /hint/i, /speaker/]) assert.ok(right.some((t) => help.test(t)), `${help} keeps the answer`);
  assert.equal(wrong.length, 1);
  assert.match(wrong[0].text, /Start the lesson over/);
  assert.match(wrong[0].why, /clears your answer/);
});

test('a second device needs the Dropbox account the first one uses', () => {
  const step = raw('habits-progress-and-saving', 'order-dropbox');
  assert.equal(step.type, 'choice');
  assert.ok(raw('habits-progress-and-saving', 'teach-dropbox').text.includes('same Dropbox account'), 'taught before it is asked');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].text, /same Dropbox account/);
  for (const o of step.options.filter((x) => !x.correct)) assert.ok(o.why?.length > 15);
});

test('tour details match the real app (pronunciation demo word and Dropbox folder name)', () => {
  const teachLessons = raw('how-learning-works-here', 'teach-lessons');
  assert.ok(teachLessons.text.includes('alveoli'));
  assert.ok(findPronunciations('alveoli').length > 0, 'alveoli is in the live pronunciation lexicon');

  const folder = `Apps/${config.dropbox.folderName}`;
  const teachDropbox = raw('habits-progress-and-saving', 'teach-dropbox');
  const checkPrivacy = raw('habits-progress-and-saving', 'check-privacy');
  assert.ok(teachDropbox.text.includes(folder), `Lesson 2 names real folder ${folder}`);
  assert.ok(checkPrivacy.options.some((o) => o.text.includes(folder)), `Privacy check names real folder ${folder}`);
});
