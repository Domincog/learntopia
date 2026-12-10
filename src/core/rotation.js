import { DAY_MS } from './dates.js';
import { courseProgress } from './progress.js';

/** A missing plan is the default for learners who have never chosen courses. */
export function readRotation(raw, now) {
  const entries = raw?.weights && typeof raw.weights === 'object' && !Array.isArray(raw.weights)
    ? Object.entries(raw.weights) : [];
  const weights = Object.fromEntries(entries.filter(([id, weight]) =>
    /^[a-z0-9][a-z0-9-]{0,79}$/.test(id) && Number.isInteger(weight) && weight >= 1 && weight <= 5));
  const at = raw?.updatedAt;
  const updatedAt = Number.isSafeInteger(at) && at > 0 && at <= now + DAY_MS ? at : 0;
  return { updatedAt, weights };
}

/** Weighted round robin, derived from first completions since the last plan edit.
 * Give the next lesson to the course furthest below its share of the next total.
 * Looking at a recommendation never consumes it. Break ties in favour of the course waiting longest.
 */
export function nextActiveCourse(state, courses, now) {
  const plan = state.rotation;
  if (!plan) return null;
  const active = [];
  let totalWeight = 0;
  let lessons = 0;
  for (const course of courses) {
    const weight = plan.weights[course.id];
    if (!weight) continue;
    const progress = courseProgress(state, course, now);
    if (progress.complete || !progress.next) continue;
    let taken = 0;
    let last = 0;
    for (const chapter of course.chapters) {
      for (const lesson of chapter.lessons) {
        const rec = state.lessons[`${course.id}/${lesson.id}`];
        if (rec?.done > 0 && rec.first >= plan.updatedAt) {
          taken++;
          last = Math.max(last, rec.first);
        }
      }
    }
    active.push({ course, progress, weight, taken, last });
    totalWeight += weight;
    lessons += taken;
  }
  let pick = null;
  let best = -Infinity;
  for (const entry of active) {
    const score = (lessons + 1) * entry.weight - entry.taken * totalWeight;
    if (score > best || (score === best && entry.last < pick.last)) {
      pick = entry;
      best = score;
    }
  }
  return pick;
}
