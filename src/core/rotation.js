import { DAY_MS } from './dates.js';
import { courseProgress, courseHasProgress } from './progress.js';

export const DEFAULT_PRIORITY = 3;
const courseIdPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;
export function readRotation(raw, now) {
  const entries = raw?.weights && typeof raw.weights === 'object' && !Array.isArray(raw.weights)
    ? Object.entries(raw.weights) : [];
  const weights = Object.fromEntries(entries.filter(([id, weight]) =>
    courseIdPattern.test(id) && Number.isInteger(weight) && weight >= 1 && weight <= 5));
  const at = raw?.updatedAt;
  const updatedAt = Number.isSafeInteger(at) && at > 0 && at <= now + DAY_MS ? at : 0;
  const paused = Array.isArray(raw?.paused)
    ? [...new Set(raw.paused.filter(id => typeof id === 'string' && courseIdPattern.test(id)))] : [];
  return { updatedAt, weights, paused };
}

/** The same membership rule drives the Home cards and the next-lesson recommendation. */
export function courseStatus(rotation, id, progress) {
  if (progress.complete) return null;
  if (rotation?.paused?.includes(id)) return 'paused';
  return progress.started || rotation?.weights[id] ? 'active' : null;
}

export function yourCourses(state, courses, now, progressOf) {
  const shelf = [];
  for (const course of courses) {
    const progress = progressOf?.get(course.id) ?? courseProgress(state, course, now);
    const status = courseStatus(state.rotation, course.id, progress);
    if (status) shelf.push({ course, progress, status, weight: state.rotation.weights[course.id] ?? DEFAULT_PRIORITY });
  }
  return shelf;
}

export function setCoursePaused(state, id, paused, now) {
  const ids = new Set(state.rotation.paused);
  if (paused) ids.add(id);
  else {
    ids.delete(id);
    // A synced device may have the pause preference before it has lesson progress.
    state.rotation.weights[id] ??= DEFAULT_PRIORITY;
  }
  state.rotation.paused = [...ids];
  state.rotation.updatedAt = now;
}

/** Whether a course has zero saved progress and can be removed from Your courses instead of paused. */
export function canRemoveCourse(state, course) {
  return !courseHasProgress(state, course);
}

/** Remove an unstarted course from Your courses; returns its previous rotation entry for Undo. */
export function removeCourse(state, id, now) {
  const weight = state.rotation.weights[id];
  const paused = state.rotation.paused.includes(id);
  delete state.rotation.weights[id];
  state.rotation.paused = state.rotation.paused.filter(x => x !== id);
  state.rotation.updatedAt = now;
  return { weight, paused };
}

/** Put back a course removed by `removeCourse`. */
export function restoreCourse(state, id, previous, now) {
  if (previous.weight != null) state.rotation.weights[id] = previous.weight;
  if (previous.paused && !state.rotation.paused.includes(id)) state.rotation.paused = [...state.rotation.paused, id];
  state.rotation.updatedAt = now;
}

/** Weighted round robin, derived from first completions since the last plan edit.
 * Give the next lesson to the course furthest below its share of the next total.
 * Looking at a recommendation never consumes it. Break ties in favour of the course waiting longest.
 */
export function nextActiveCourse(state, courses, now, shelf = yourCourses(state, courses, now)) {
  const active = shelf.filter(entry => entry.status === 'active' && entry.progress.next);
  const totalWeight = active.reduce((sum, entry) => sum + entry.weight, 0);
  // Start counting turns when the current mix came together. A newly started course
  // should not need to catch up on months of work in the learner's other courses.
  let since = state.rotation?.updatedAt || 0;
  const rounds = active.map(entry => {
    const records = entry.course.chapters.flatMap(chapter => chapter.lessons)
      .map(lesson => state.lessons[`${entry.course.id}/${lesson.id}`]).filter(Boolean);
    if (!state.rotation.weights[entry.course.id] && records.length) {
      const starts = records.map(rec => rec.first || rec.resume?.at).filter(Boolean);
      if (starts.length) since = Math.max(since, Math.min(...starts));
    }
    return { entry, completions: records.filter(rec => rec.done > 0).map(rec => rec.first) };
  });
  let lessons = 0;
  for (const round of rounds) {
    const turns = round.completions.filter(at => at >= since);
    round.taken = turns.length;
    round.last = Math.max(0, ...turns);
    lessons += turns.length;
  }
  let pick = null;
  let best = -Infinity;
  for (const round of rounds) {
    const score = (lessons + 1) * round.entry.weight - round.taken * totalWeight;
    if (score > best || (score === best && round.last < pick.last)) {
      pick = round;
      best = score;
    }
  }
  return pick?.entry || null;
}
