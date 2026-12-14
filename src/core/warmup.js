import { lessonsOf } from './content.js';
import { isLessonDone, parseCardKey, reviewCandidates } from './progress.js';

/** Warm up with due questions from earlier lessons the learner finished.
 * Studying out of order must not send a later lesson into an earlier one. */
export function warmupCandidates(state, now, course, lessonId) {
  if (state.settings.warmup === false) return [];
  const list = lessonsOf(course);
  const index = list.findIndex((l) => l.id === lessonId);
  if (index < 1) return [];
  const earlier = new Set(list.slice(0, index).filter((l) => isLessonDone(state, course.id, l.id)).map((l) => l.id));
  return reviewCandidates(state, now, { courseId: course.id })
    .filter((id) => earlier.has(parseCardKey(id).lessonId));
}
