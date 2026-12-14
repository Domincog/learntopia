/**
 * Estimate the work of a first visit. All timings are planning assumptions,
 * in seconds. See docs/LESSON-TIME.md. Nothing here runs in the browser.
 *
 *   node tools/lesson-time.mjs [--course python | --lesson algebra/lines]
 */
import { resolveStep } from '../src/player/normalize.js';
import { mdText } from '../src/core/markdown.js';
import { makeRng } from '../src/core/rng.js';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

// Count the terms being grouped. "Open bracket" and "close bracket" are
// instructions for a voice, not four extra words of prose on the screen.
const words = (parts) => (mdText(parts.filter(Boolean).join('\n'))
  .replace(/\b(?:open|close) bracket\b/g, '').match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || []).length;
const lines = (code = '') => code.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

// The successful route through a step, including the explanation. Never
// charge for reading a hidden answer key, every hint or every wrong answer.
function stepWords(s) {
  return words([
    s.title, s.text, s.explain, s.model, s.prefix, s.unit,
    ...(s.options || []).map((o) => o.text),
    ...(s.items || []).map((it) => typeof it === 'string' ? it : it.text),
    ...(s.pairs || []).flat(), ...(s.buckets || []),
    ...(s.parts || []).map((p) => p.text),
    ...(s.blanks || []).flatMap((b) => b.options || []),
    ...(s.widget?.type === 'calibration' ? s.widget.items.flatMap((q) => [q.text, q.why]) : []),
    ...s.figures.map((f) => f.caption), s.widget?.caption, s.widget?.intro,
  ]);
}

function interactiveSeconds(w) {
  switch (w.type) {
    case 'calibration': return 10 + 8 * w.items.length;
    case 'memory-span': {
      const rounds = w.rounds || (w.lengths || [4, 6, 8, 10]).map((n) => ({ seconds: Math.max(2, n * (w.perItem || 0.6)) }));
      return rounds.reduce((t, r) => t + (r.seconds || 5) + 8, 0);
    }
    case 'thought-count': return (w.seconds || 30) + 6;
    case 'paced-breathing': return (w.breaths || 6) * ((w.inhale || 4) + (w.exhale || 6)) + 6;
    case 'switch-cost': return 12 + 4 * (w.count || 8);
    case 'stroop-task': return 10 + 3 * (w.items || 8);
    case 'py-trace': return 15 + 3 * lines(w.code).length;
    case 'logic-grid': case 'dijkstra-map': case 'queens-board': return 50;
    case 'photo': case 'world-map': return 20;
    default: return 25;
  }
}

function taskSeconds(s) {
  switch (s.type) {
    case 'info': return 0;
    case 'choice': return s.mode === 'predict' ? 5 : 9;
    case 'multi': return 5 + 3 * s.options.length;
    case 'slider': return 12;
    case 'short': return 14;
    case 'numeric': return 24;
    case 'expr': return 36;
    case 'match': return 5 + 5 * s.pairs.length;
    case 'order': case 'bucket': return 5 + 4 * s.items.length;
    case 'fill': return 6 + s.blanks.reduce((t, b) => t + (b.kind === 'select' ? 5 : 11), 0);
    case 'interact': return interactiveSeconds(s.widget);
    case 'reflect': return 45;
    case 'code': {
      const given = lines(s.starter);
      const added = lines(s.solution).filter((l) => !given.includes(l));
      // Read the starter, plan and test the program, write the missing lines.
      return 35 + 3 * given.length + 18 * Math.max(1, added.length);
    }
    default: throw new Error('No timing for ' + s.type);
  }
}

export function stepTime(step) {
  const count = stepWords(step);
  const figures = [...step.figures, ...(step.options || []).flatMap((o) => o.figure || [])];
  const inspect = figures.reduce((t, f) => t + (f.type === 'code' ? 4 * lines(f.code).length : 7), 0);
  const work = taskSeconds(step) * (step.stretch ? 1.5 : 1);
  return { words: count, seconds: 2 + inspect + work };
}

function estimateSteps(steps, recap = []) {
  let count = words(recap);
  let seconds = 0;
  for (const raw of steps) {
    const samples = raw.gen ? 12 : 1;
    for (let i = 0; i < samples; i++) {
      const s = resolveStep(raw, makeRng(1000 + 7919 * i));
      const t = stepTime(s);
      count += t.words / samples;
      // Budget a shorter second look on about 15% of graded questions.
      seconds += t.seconds * (s.graded ? 1.1 : 1) / samples;
    }
  }
  return { count, seconds };
}

export function estimateReviewSeconds(raw) {
  const { count, seconds } = estimateSteps([raw]);
  return Math.round(count * 60 / 185 + seconds);
}

export function estimateLesson(lesson) {
  const { count, seconds } = estimateSteps(lesson.steps, lesson.recap);
  const minutes = Math.max(1, Math.round(count / 185 + seconds / 60));
  return { words: Math.round(count), seconds: Math.round(seconds), minutes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checkOptions } = await import('./check-options.mjs');
  const { loadLesson, lessonMeta } = await import('../src/core/content.js');
  const { lessons } = checkOptions({ flags: [], values: [] });
  for (const { course, lesson } of lessons) {
    const timing = estimateLesson(await loadLesson(course, lesson));
    console.log(`${course}/${lesson}  ${timing.words} words + ${timing.seconds}s activity  ${timing.minutes} min (listed ${lessonMeta(course, lesson).minutes})`);
  }
}
