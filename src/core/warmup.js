import { warmupLinks } from '../../content/warmups.js';
import { lessonsOf } from './content.js';
import { isLessonDone, lessonKey, parseCardKey, reviewCandidates } from './progress.js';
import { isDue, recallNow } from './srs.js';

/** Keep one slot for an earlier skill this particular lesson reuses.
 * Only borrow a card the learner has already earned and is due to see.
 * It stays on its original schedule. This never creates a second copy. */
function relatedCard(state, now, key) {
  let weakest;
  let recall = Infinity;
  for (const id of warmupLinks[key] || []) {
    const card = state.cards[id];
    if (!isDue(card, now)) continue;
    const { courseId, lessonId } = parseCardKey(id);
    if (state.rotation?.paused?.includes(courseId) || !isLessonDone(state, courseId, lessonId)) continue;
    const r = recallNow(card, now);
    if (r < recall) {
      weakest = id;
      recall = r;
    }
  }
  return weakest;
}

/** Offer at most one question from outside this course. Keep local
 * alternatives in order so a failed download can be skipped offline. */
export function warmupCandidates(state, now, course, lessonId) {
  if (state.settings.warmup === false) return [];
  const list = lessonsOf(course);
  const index = list.findIndex((l) => l.id === lessonId);
  if (index < 0) return [];
  const earlier = new Set(list.slice(0, index).filter((l) => isLessonDone(state, course.id, l.id)).map((l) => l.id));
  const ids = earlier.size ? reviewCandidates(state, now, { courseId: course.id })
    .filter((id) => earlier.has(parseCardKey(id).lessonId)) : [];
  const related = relatedCard(state, now, lessonKey(course.id, lessonId));
  if (related) ids.splice(1, 0, related);
  return ids;
}
