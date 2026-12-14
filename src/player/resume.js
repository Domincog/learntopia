import { DAY_MS } from '../core/dates.js';
import { GRADED_TYPES } from './normalize.js';

export const needsSecondLook = (r) => r.graded && !r.firstTry && !r.retried;

/**
 * Lesson edits can move a saved answer away from its old array position.
 * Keep the first attempt by step id. Reopen before a new question and its
 * explanation, even if the learner had worked past that point.
 */
export function resumePoint(steps, saved, now) {
  if (!saved || !Number.isInteger(saved.pos) || saved.pos < 1 || now - saved.at > 14 * DAY_MS) return null;
  const positions = new Map(steps.map((s, i) => [s.id, i]));
  const answers = new Map();
  for (const r of Array.isArray(saved.results) ? saved.results : []) {
    const origin = positions.get(r?.id);
    const step = steps[origin];
    if (!step || step.type === 'info' || step.type !== r.type) continue;
    const graded = GRADED_TYPES.has(step.type) && step.mode !== 'predict' && step.graded !== false;
    if (r.graded !== graded) continue;
    answers.set(origin, { ...r, origin });
  }

  let pos = saved.repeating ? steps.length : (positions.get(saved.stepId) ?? saved.pos);
  if (pos > steps.length || (pos === steps.length && !saved.repeating)) return null;
  for (let i = 0; i < pos; i++) {
    if (steps[i].type === 'info' || answers.has(i)) continue;
    pos = i;
    while (pos > 0 && steps[pos - 1].type === 'info') pos--;
    break;
  }
  const results = [...answers.values()];
  if (pos === steps.length && !results.some(needsSecondLook)) return null;
  return { pos, results, seed: saved.seed };
}
