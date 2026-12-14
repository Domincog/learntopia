/**
 * Estimate the work of a first visit. All timings are planning assumptions,
 * in seconds. See docs/LESSON-TIME.md. Nothing here runs in the browser.
 *
 *   node tools/lesson-time.mjs [--course python | --lesson algebra/lines]
 */
import { resolveStep } from '../src/player/normalize.js';
import { mdText } from '../src/core/markdown.js';
import { makeRng } from '../src/core/rng.js';
import { run } from '../src/lang/minipy.js';
import { tableOf } from '../src/widgets/dp-grid.js';
import { merge, mergeSortCounts } from '../content/courses/algorithms/helpers.js';
import { queensFirst, runRule, subsetFirst } from '../content/courses/algorithms-2/helpers.js';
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
    case 'py-run': return 12 + 4 * lines(w.code).length;
    case 'py-trace': {
      // A loop may revisit the same line many times. Use the widget's limits
      // and charge more for predicting each next line than for watching it.
      const { trace } = run(w.code, { trace: true, maxTrace: 400, maxSteps: 100000 });
      const actions = Math.max(0, trace.length - 1 - (w.start || 0));
      return 5 + 2 * lines(w.code).length + (w.ask === 'next' ? 4 : 2) * actions;
    }
    case 'merge-lab': {
      // Draining the last pile is automatic. Only the comparisons need a decision.
      const counts = w.values ? mergeSortCounts(w.values) : merge(...w.piles);
      return 7 + 3 * counts.comparisons + 4 * (counts.levels || 1);
    }
    case 'dp-grid': {
      const own = tableOf(w).cells.filter((c) => !c.given);
      return 8 + own.reduce((t, c) => t + 4 + c.reads.length, 0);
    }
    case 'queens-board': {
      // Use the same leftmost-first route as the lesson. A different route
      // can vary widely. Keep the solver confined to the two playable sizes.
      if (w.n !== 4 && w.n !== 6) return 50;
      const { puts, backs } = queensFirst(w.n);
      return 12 + 3 * puts + 2 * backs;
    }
    case 'take-or-skip': {
      if (w.items.length > 12) return 50;
      const { steps, backs } = subsetFirst(w.items, w.target);
      return 8 + 3 * steps + 2 * backs;
    }
    case 'meeting-picker': {
      // Some screens ask for a single selection, others run all three rules.
      const runs = w.rules?.length ? w.rules : ['finish'];
      return 2 * w.meetings.length + runs.reduce((t, rule) => t + 4 + 5 * runRule(w.meetings, rule).length, 0);
    }
    case 'hash-table': return w.mode === 'place' ? 6 + 10 * w.keys.length : 25;
    case 'dijkstra-map': {
      if (w.mode === 'pick') return 14;
      if (w.mode === 'path') return 50;
      return 10 + 6 * Object.keys(w.nodes).length + (w.relax === 'tap' ? 3 * w.edges.length : 0);
    }
    case 'pendulum-lab': {
      // Comparing mass at fixed angle and angle at fixed mass needs
      // at least three releases. Allow a full trace and setup per run.
      if (w.angleRange && w.massRange) return 12 + 3 * (4 + (w.window ?? 6));
      return 25;
    }
    case 'rope-wave': {
      // Compare the same flick on two ropes. Their stopwatch times
      // are in simulated seconds. At half speed they take twice as long.
      if (w.wave !== 'pulse' || !w.ropes?.length) return 25;
      const seconds = (v) => (w.length ?? 12) / v + (w.flick ?? 0.5) / 2;
      return 22 + (seconds(w.speed) + seconds(Math.max(...w.ropes))) / (w.timeScale ?? 0.5);
    }
    // Budget for the controls the learner actually tunes. A second
    // parameter needs another adjustment and a check of the result.
    case 'fit-line': return w.train ? 25 : w.b ? 35 : 25;
    case 'neuron-lab': return 10 + 10 * (3 - (w.lock?.length || 0));
    case 'tiny-net': return w.train ? 25 : 10 + 10 * 3 * (w.edit?.length || 1);
    case 'descent-lab': return w.restartOnRate ? 35 : 25;
    case 'next-word': {
      if (!w.restartOnTemperature) return 30;
      const start = w.start?.trim().split(/\s+/).length || 1;
      return 10 + 2 * Math.max(0, (w.maxWords ?? 12) - start);
    }
    // Two fresh batches per model, with each row read in both columns.
    case 'overfit-lab': return w.compare?.length ? 10 + w.compare.length * (5 + 2 * 7) : 25;
    // The diagram collects one answer at a time. Budget as for a numeric
    // fill question, including every blank in the pass through the network.
    case 'backprop-net': return w.ask?.length ? 6 + 11 * w.ask.length : 25;
    case 'softmax-bars': return w.compareLoss ? 40 : 25;
    case 'loss-curves': {
      if (w.stop) return 25;
      // Allow setup, reading the result, and comparing two or more runs.
      return 10 + 12 * (w.rate?.values ? 3 : 2);
    }
    case 'logic-grid': return 50;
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
      // A line in the starter can only supply one matching line in the solution.
      const unused = [...given];
      let added = 0;
      for (const line of lines(s.solution)) {
        const i = unused.indexOf(line);
        if (i < 0) added++;
        else unused.splice(i, 1);
      }
      const examples = s.showGoal === false ? 0 : (s.tests?.length || 0) + Number(s.expect != null);
      // Read starter and visible cases, plan, write the missing lines and test.
      return 35 + 3 * given.length + 4 * examples + 18 * Math.max(1, added);
    }
    default: throw new Error('No timing for ' + s.type);
  }
}

export function stepTime(step) {
  const count = stepWords(step);
  const figures = [...step.figures, ...(step.options || []).flatMap((o) => o.figure || [])];
  const inspect = figures.reduce((t, f) => {
    if (f.type === 'py-trace') return t + interactiveSeconds(f);
    if (f.type === 'code' || f.type === 'py-run') return t + 4 * lines(f.code).length;
    return t + 7;
  }, 0);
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
