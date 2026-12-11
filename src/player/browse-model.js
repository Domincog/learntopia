/**
 * Pure data helpers for the lesson look-through / preview view.
 * Kept free of DOM dependencies so every lesson and step type can be tested
 * directly with `node:test`.
 */
import { stepRng, hashString } from '../core/rng.js';
import { formatNumber } from '../core/mathexpr.js';
import { exprToTex } from '../core/mathtex.js';
import { resolveStep } from './normalize.js';

/** Stable unsigned 32-bit seed for one lesson so previews stay consistent across visits. */
export function lessonSeed(courseId, lessonId) {
  return hashString(`${courseId}/${lessonId}`) || 1;
}

/** Deterministic shuffled indices (avoids the solved identity order when possible). */
export function browseShuffle(n, rng, avoidIdentity = true) {
  const idx = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return idx;
  for (let attempt = 0; attempt < 12; attempt++) {
    const out = rng.shuffle(idx);
    if (!avoidIdentity || out.some((v, i) => v !== i)) return out;
  }
  return idx.slice().reverse();
}

/**
 * Learner-facing role of a resolved step:
 *   teach    — teaching info screen (labelled "Learn")
 *   closing  — closing info screen after the last task
 *   explore  — ungraded interactive exploration
 *   poll     — opinion poll (predict-mode choice with no correct option)
 *   predict  — prediction before teaching
 *   reflect  — self-explanation prompt with a model answer
 *   question — graded question
 */
export function stepKind(step) {
  if (step.type === 'info') return step.teach ? 'teach' : 'closing';
  if (step.type === 'interact' && !step.graded) return 'explore';
  if (step.mode === 'predict') {
    if (Array.isArray(step.options) && !step.options.some((o) => o.correct)) return 'poll';
    return 'predict';
  }
  if (step.type === 'reflect') return 'reflect';
  return 'question';
}

/** Teaching screens and ungraded explorations carry the core ideas of a lesson. */
export function isKeyIdeaStep(step) {
  const kind = stepKind(step);
  return kind === 'teach' || kind === 'closing' || kind === 'explore';
}

/** Whether a step has an answer, solution, model answer or explanation that can be toggled. */
export function hasRevealableAnswer(step) {
  const kind = stepKind(step);
  if (kind === 'teach' || kind === 'closing') return false;
  if (kind === 'explore' || kind === 'poll') return !!step.explain;
  return true;
}

/** Contextual labels for an individual step's answer disclosure button. */
export function revealLabels(step) {
  const kind = stepKind(step);
  if (kind === 'explore') return { show: 'Show explanation', hide: 'Hide explanation' };
  if (kind === 'poll') return { show: 'Show note', hide: 'Hide note' };
  if (kind === 'reflect') {
    return step.personal
      ? { show: 'One way to look at it', hide: 'Hide note' }
      : { show: 'Show model answer', hide: 'Hide model answer' };
  }
  if (step.type === 'code') return { show: 'Show solution', hide: 'Hide solution' };
  return { show: 'Show answer', hide: 'Hide answer' };
}

/** Target widget state for a graded `interact` step (matches `player/types/interact.js`). */
export function solutionStateOf(step) {
  if (step.type !== 'interact') return null;
  if (typeof step.solution === 'function') return step.solution(step.widget);
  if (step.solution !== undefined) return step.solution;
  return step.target !== undefined ? step.target : null;
}

/**
 * Structured display data for single-value answer types (`numeric`, `short`, `expr`, `slider`).
 * Returns null for other step types.
 */
export function formatSimpleAnswer(step) {
  if (step.type === 'numeric') {
    return {
      prefix: step.prefix || '',
      value: step.display != null ? String(step.display) : formatNumber(step.answer, 6),
      unit: step.unit || '',
      isExpr: false,
    };
  }
  if (step.type === 'short') {
    const first = step.answers.find((a) => typeof a === 'string');
    return {
      prefix: step.prefix || '',
      value: step.display != null ? String(step.display) : String(first != null ? first : ''),
      unit: step.unit || '',
      isExpr: false,
    };
  }
  if (step.type === 'expr') {
    const raw = step.display != null ? String(step.display) : String(step.answer);
    let tex = null;
    try { tex = exprToTex(raw, { vars: step.vars }); } catch { tex = null; }
    return {
      prefix: step.prefix || '',
      value: raw,
      tex,
      unit: step.unit || '',
      isExpr: true,
    };
  }
  if (step.type === 'slider') {
    const stepSize = step.step || 1;
    const digits = Math.max(0, (String(stepSize).split('.')[1] || '').length);
    return {
      prefix: step.prefix || '',
      value: formatNumber(step.answer, digits),
      unit: step.unit || '',
      min: formatNumber(step.min, digits),
      max: formatNumber(step.max, digits),
      labels: Array.isArray(step.labels) ? step.labels : null,
      isExpr: false,
    };
  }
  return null;
}

/**
 * Resolve every step of a normalised lesson deterministically for browsing.
 * A single broken step is captured in `error` instead of taking down the page.
 */
export function resolveLessonSteps(lesson, courseId, lessonId) {
  const seed = lessonSeed(courseId, lessonId);
  return lesson.steps.map((raw, index) => {
    const rng = stepRng(seed, index);
    try {
      const step = resolveStep(raw, rng, raw.id);
      const kind = stepKind(step);
      return {
        index,
        number: index + 1,
        raw,
        step,
        rng,
        kind,
        isKeyIdea: isKeyIdeaStep(step),
        revealable: hasRevealableAnswer(step),
        labels: revealLabels(step),
        solutionState: step.type === 'interact' && step.graded ? solutionStateOf(step) : null,
        error: null,
      };
    } catch (error) {
      return {
        index,
        number: index + 1,
        raw,
        step: null,
        rng,
        kind: 'question',
        isKeyIdea: false,
        revealable: false,
        labels: { show: 'Show answer', hide: 'Hide answer' },
        solutionState: null,
        error,
      };
    }
  });
}

/**
 * Where clicking a lesson row should go:
 *   - completed lessons (not currently mid-replay) open the quick look-through view
 *   - unstarted or in-progress lessons open the interactive player
 */
export function lessonDestination(courseId, lessonId, record) {
  const browse = !!(record && record.done > 0 && !record.resume);
  return {
    browse,
    path: browse ? `/course/${courseId}/${lessonId}` : `/learn/${courseId}/${lessonId}`,
  };
}

/** Position and neighbours of `lessonId` inside a course's flat lesson list. */
export function lessonNeighbors(list, lessonId) {
  const index = list.findIndex((l) => l.id === lessonId);
  return {
    index,
    total: list.length,
    current: index >= 0 ? list[index] : null,
    prev: index > 0 ? list[index - 1] : null,
    next: index >= 0 && index + 1 < list.length ? list[index + 1] : null,
  };
}

/** Keep an independent copy of the random stream before the figures consume it. */
export function lessonIdea(step, origin, rng) {
  const kind = stepKind(step);
  return kind === 'teach' || kind === 'explore' ? { step, origin, rng: rng.clone() } : null;
}

/**
 * Rebuild only the teaching and exploration screens before this question.
 * Use the learner's first-pass seed, including after a resume or a second look.
 * Never resolve a later screen, even if the player has queued retries at the end.
 */
export function earlierIdeas(items, origin, seed) {
  const ideas = [];
  for (let i = 0; i < origin; i++) {
    const raw = items[i].step;
    if (raw.type !== 'info' && raw.type !== 'interact') continue;
    const rng = stepRng(seed, i);
    try {
      const idea = lessonIdea(resolveStep(raw, rng, raw.id), i, rng);
      if (idea) ideas.push(idea);
    } catch { /* A broken screen the learner skipped must not block the rest. */ }
  }
  return ideas;
}
