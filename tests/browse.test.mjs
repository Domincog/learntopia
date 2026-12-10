import test from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../content/index.js';
import { normalizeLesson } from '../src/player/normalize.js';
import { lessonsOf } from '../src/core/content.js';
import {
  lessonSeed,
  browseShuffle,
  stepKind,
  isKeyIdeaStep,
  hasRevealableAnswer,
  revealLabels,
  formatSimpleAnswer,
  resolveLessonSteps,
  lessonDestination,
  lessonNeighbors,
} from '../src/player/browse-model.js';
import { makeRng } from '../src/core/rng.js';

test('lessonDestination sends finished lessons (not mid-replay) to look-through, others to player', () => {
  assert.deepEqual(lessonDestination('algebra', 'lines', null), {
    browse: false,
    path: '/learn/algebra/lines',
  });
  assert.deepEqual(lessonDestination('algebra', 'lines', { done: 0, resume: { pos: 3 } }), {
    browse: false,
    path: '/learn/algebra/lines',
  });
  assert.deepEqual(lessonDestination('algebra', 'lines', { done: 1 }), {
    browse: true,
    path: '/course/algebra/lines',
  });
  assert.deepEqual(lessonDestination('algebra', 'lines', { done: 2, resume: { pos: 4 } }), {
    browse: false,
    path: '/learn/algebra/lines',
  });
});

test('lessonNeighbors finds previous, current and next lessons across boundaries', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(lessonNeighbors(list, 'a'), { index: 0, total: 3, current: list[0], prev: null, next: list[1] });
  assert.deepEqual(lessonNeighbors(list, 'b'), { index: 1, total: 3, current: list[1], prev: list[0], next: list[2] });
  assert.deepEqual(lessonNeighbors(list, 'c'), { index: 2, total: 3, current: list[2], prev: list[1], next: null });
  assert.deepEqual(lessonNeighbors([{ id: 'only' }], 'only'), {
    index: 0, total: 1, current: { id: 'only' }, prev: null, next: null,
  });
});

test('stepKind, isKeyIdeaStep, hasRevealableAnswer and revealLabels classify every role', () => {
  const teach = { type: 'info', teach: true, text: 'Hi' };
  const closing = { type: 'info', teach: false, text: 'Bye' };
  const explore = { type: 'interact', graded: false, explain: 'Shows x.' };
  const exploreSilent = { type: 'interact', graded: false, explain: '' };
  const poll = { type: 'choice', mode: 'predict', options: [{ text: 'A' }, { text: 'B' }], explain: 'Note' };
  const predict = { type: 'choice', mode: 'predict', options: [{ text: 'A', correct: true }, { text: 'B' }], explain: 'Why' };
  const reflect = { type: 'reflect', model: 'Answer', personal: false };
  const reflectPersonal = { type: 'reflect', model: 'One view', personal: true };
  const code = { type: 'code', graded: true, solution: 'print(1)' };
  const graded = { type: 'numeric', graded: true, answer: 5 };

  assert.equal(stepKind(teach), 'teach');
  assert.equal(stepKind(closing), 'closing');
  assert.equal(stepKind(explore), 'explore');
  assert.equal(stepKind(poll), 'poll');
  assert.equal(stepKind(predict), 'predict');
  assert.equal(stepKind(reflect), 'reflect');
  assert.equal(stepKind(graded), 'question');

  assert.equal(isKeyIdeaStep(teach), true);
  assert.equal(isKeyIdeaStep(closing), true);
  assert.equal(isKeyIdeaStep(explore), true);
  assert.equal(isKeyIdeaStep(graded), false);
  assert.equal(isKeyIdeaStep(predict), false);

  assert.equal(hasRevealableAnswer(teach), false);
  assert.equal(hasRevealableAnswer(closing), false);
  assert.equal(hasRevealableAnswer(explore), true);
  assert.equal(hasRevealableAnswer(exploreSilent), false);
  assert.equal(hasRevealableAnswer(poll), true);
  assert.equal(hasRevealableAnswer(reflect), true);
  assert.equal(hasRevealableAnswer(graded), true);

  assert.equal(revealLabels(explore).show, 'Show explanation');
  assert.equal(revealLabels(poll).show, 'Show note');
  assert.equal(revealLabels(reflect).show, 'Show model answer');
  assert.equal(revealLabels(reflectPersonal).show, 'One way to look at it');
  assert.equal(revealLabels(code).show, 'Show solution');
  assert.equal(revealLabels(graded).show, 'Show answer');
});

test('formatSimpleAnswer formats numeric, short, expr and slider answers cleanly', () => {
  assert.deepEqual(
    formatSimpleAnswer({ type: 'numeric', answer: 12.5, prefix: '$x =$', unit: 'kg' }),
    { prefix: '$x =$', value: '12.5', unit: 'kg', isExpr: false },
  );
  assert.deepEqual(
    formatSimpleAnswer({ type: 'numeric', answer: 0.5, display: '1/2' }),
    { prefix: '', value: '1/2', unit: '', isExpr: false },
  );
  assert.deepEqual(
    formatSimpleAnswer({ type: 'short', answers: [/watt/i, 'watt'] }),
    { prefix: '', value: 'watt', unit: '', isExpr: false },
  );
  const ex = formatSimpleAnswer({ type: 'expr', answer: '2x + 1', vars: ['x'], prefix: '$y =$' });
  assert.equal(ex.isExpr, true);
  assert.equal(ex.prefix, '$y =$');
  assert.equal(ex.value, '2x + 1');
  assert.ok(ex.tex && ex.tex.includes('x'));

  const sl = formatSimpleAnswer({ type: 'slider', min: 0, max: 10, step: 0.5, answer: 3.5, unit: '%', labels: ['Low', 'High'] });
  assert.equal(sl.value, '3.5');
  assert.equal(sl.min, '0');
  assert.equal(sl.max, '10');
  assert.deepEqual(sl.labels, ['Low', 'High']);
});

test('browseShuffle is deterministic and avoids identity for n >= 2', () => {
  const a = browseShuffle(4, makeRng(42), true);
  const b = browseShuffle(4, makeRng(42), true);
  assert.deepEqual(a, b);
  assert.ok(a.some((v, i) => v !== i));
  assert.deepEqual([...a].sort(), [0, 1, 2, 3]);
});

test('every published lesson resolves deterministically for look-through with valid answers', async () => {
  let lessonCount = 0;
  let stepCount = 0;
  for (const course of courses) {
    const list = lessonsOf(course);
    for (const meta of list) {
      lessonCount += 1;
      const mod = await import(`../content/courses/${course.id}/lessons/${meta.id}.js`);
      const lesson = normalizeLesson(mod.default, course.id, meta.id);
      const first = resolveLessonSteps(lesson, course.id, meta.id);
      const second = resolveLessonSteps(lesson, course.id, meta.id);

      assert.equal(first.length, lesson.steps.length, `${course.id}/${meta.id}: step count`);
      assert.ok(lessonSeed(course.id, meta.id) > 0);
      assert.ok(first.filter((e) => e.isKeyIdea).length >= 3, `${course.id}/${meta.id}: at least 3 key idea steps`);

      for (let i = 0; i < first.length; i++) {
        stepCount += 1;
        const e = first[i];
        assert.equal(e.error, null, `${course.id}/${meta.id} step ${e.number} threw: ${e.error}`);
        assert.equal(e.step.text, second[i].step.text, `${course.id}/${meta.id} step ${e.number} must be deterministic`);

        if (['numeric', 'short', 'expr', 'slider'].includes(e.step.type)) {
          const ans = formatSimpleAnswer(e.step);
          assert.ok(ans && ans.value !== '', `${course.id}/${meta.id} step ${e.number} missing formatted answer`);
        }
        if (e.step.type === 'interact' && e.step.graded) {
          assert.notEqual(e.solutionState, null, `${course.id}/${meta.id} step ${e.number} missing interact solutionState`);
        }
      }
    }
  }
  assert.ok(lessonCount >= 300, `expected >= 300 lessons, saw ${lessonCount}`);
  assert.ok(stepCount >= 5000, `expected >= 5000 steps, saw ${stepCount}`);
});
