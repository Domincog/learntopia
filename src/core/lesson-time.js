/* Planning estimates for a full lesson or a set of due questions. */
import { REVIEW_STEPS, REVIEW_SECONDS } from './review-steps.js';

/** Round the total once. A retired or unfamiliar item gets a minute until
 * it can be checked against the lesson when the session loads. */
export function reviewMinutes(ids) {
  let seconds = 0;
  for (const id of ids) {
    const split = id.lastIndexOf('/');
    const key = id.slice(0, split);
    const i = REVIEW_STEPS[key]?.indexOf(id.slice(split + 1));
    seconds += REVIEW_SECONDS[key]?.[i] ?? 60;
  }
  return Math.max(1, Math.round(seconds / 60));
}

// A session can be much shorter (skimming) or longer (a tab left open)
// than the time spent studying. Leave such runs out of the estimate.
export function paceSample(ms, minutes) {
  const ratio = ms / (60000 * minutes);
  return ratio >= 0.4 && ratio <= 2.5 ? Math.round(ratio * 100) / 100 : null;
}

// Compare like with like. Being fast at arithmetic says little about how
// long a new programming exercise takes. One unusual run cannot set the pace.
export function coursePace(course, state) {
  const samples = [];
  for (const chapter of course.chapters) {
    for (const lesson of chapter.lessons) {
      const rec = state.lessons[course.id + '/' + lesson.id];
      if (rec?.done > 0 && Number.isFinite(rec.pace) && rec.pace >= 0.4 && rec.pace <= 2.5) samples.push(rec.pace);
    }
  }
  if (samples.length < 3) return null;
  samples.sort((a, b) => a - b);
  const mid = Math.floor(samples.length / 2);
  const median = samples.length % 2 ? samples[mid] : (samples[mid - 1] + samples[mid]) / 2;
  return Math.min(1.5, Math.max(0.7, median));
}

export function lessonTime(lesson, pace) {
  const mins = lesson.minutes * (pace ?? 1);
  return `${Math.max(1, Math.round(mins * 0.8))}–${Math.ceil(mins * 1.25)} min`;
}

/**
 * Count visible study time from render through feedback. Drain at Check and
 * Continue so each part is credited once. Cap unbroken idle time, not an
 * entire exercise in which someone is still typing or working a control.
 */
export function stepTimer(start, visible) {
  const idleLimit = 180000;
  let remaining = idleLimit;
  let since = visible ? start : null;
  let elapsed = 0;
  let credited = 0;

  function update(now, showing) {
    if (since !== null) {
      const ms = Math.min(remaining, Math.max(0, now - since));
      elapsed += ms;
      remaining -= ms;
    }
    since = showing ? now : null;
  }

  return {
    update,
    interact(now) {
      if (since === null) return;
      update(now, true);
      remaining = idleLimit;
    },
    take(now) {
      update(now, since !== null);
      const ms = elapsed - credited;
      credited = elapsed;
      return ms;
    },
  };
}
