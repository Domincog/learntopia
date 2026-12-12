/**
 * A spaced-review session: a short, interleaved run of items the scheduler
 * says are about to be forgotten.
 *
 *   #/review/session                  due items (up to the session size)
 *   #/review/session?mode=practice    nothing due? practise the weakest items anyway
 *   #/review/session?course=algebra   only items from one course
 *   #/review/session?course=algebra&lesson=lines   one landmark
 */
import { h, mount, toTop } from '../core/dom.js';
import { href, navigate, reviewHref } from '../core/router.js';
import { store } from '../core/store.js';
import { clock, relativeDays } from '../core/dates.js';
import { getCourse, getCourses, loadReviewItems } from '../core/content.js';
import { reviewCandidates, applyReview, dueCount, reviewForecast } from '../core/progress.js';
import { checkAchievements } from '../core/achievements.js';
import { createPlayer } from '../player/player.js';
import { reviewSummary } from '../player/summary.js';
import { mascot } from '../ui/mascot.js';
import { icon } from '../ui/icon.js';
import { loadingBlock } from '../ui/components.js';

function emptyScreen({ practice, courseId, unavailable }) {
  const state = store.state;
  const now = clock.now();
  const course = getCourse(courseId);
  const saved = Object.keys(state.cards).some((id) => !courseId || id.startsWith(`${courseId}/`));
  const fc = reviewForecast(state, now, 366, courseId);
  const next = fc.findIndex((n, i) => i > 0 && n > 0);
  let title = 'Nothing to review yet';
  let message = 'Finish a lesson to save its key ideas for review.';
  let action = null;
  if (unavailable) {
    title = 'Questions could not load';
    message = 'Your schedule is safe. Check your connection and try again.';
    action = h('button.btn', { type: 'button', onclick: () => window.location.reload() }, 'Try again');
  } else if (practice && fc[0]) {
    title = 'Ready for review';
    message = 'All your saved questions are due.';
    action = h('a.btn', { href: reviewHref(courseId) }, 'Start review');
  } else if (saved && !practice) {
    title = 'All caught up';
    message = next > 0 ? `Your next review is ${relativeDays(next)}.` : 'No reviews are scheduled soon.';
    action = h('a.btn', { href: reviewHref(courseId, { practice: true }) }, icon('dumbbell', 18), 'Practise anyway');
  }
  return h('div.page.page-narrow', h('div.empty',
    mascot(saved ? 'proud' : 'happy', { size: 160 }),
    course ? h('div.eyebrow', course.title) : null,
    h('h1', title),
    h('p', message),
    h('div.row.row-wrap', { style: { justifyContent: 'center' } },
      action,
      h('a.btn.btn-primary', { href: href(course ? `/course/${course.id}` : '/courses') }, course ? 'Back to course' : 'Learn something new', icon('arrow-right', 18)),
    ),
  ));
}

export default {
  title: 'Review',
  focus: true,
  async render(ctx) {
    const practice = ctx.query.mode === 'practice';
    const courseId = ctx.query.course || null;
    const lessonId = courseId && ctx.query.lesson || null;
    const root = h('div.lesson-root', loadingBlock('Gathering what is due…'));
    let player = null;
    ctx.d(() => { if (player) player.destroy(); });

    const ids = reviewCandidates(store.state, clock.now(), { practice, courseId, lessonId });
    const { items, retired, unavailable } = await loadReviewItems(ids, store.state.settings.reviewSize || 10);
    if (retired.length) {
      store.update((s) => { for (const id of retired) delete s.cards[id]; }, { silent: true });
    }
    if (!items.length) {
      document.body.classList.remove('mode-focus');
      return emptyScreen({ practice, courseId, unavailable });
    }

    const reviewed = [];
    player = createPlayer({
      mode: 'review',
      label: 'Review',
      confidence: store.state.settings.confidence !== false,
      items,
      onResult: (item, result) => {
        if (!result.graded || !item.context) return null;
        const out = store.update((s) => applyReview(s, clock.now(), item.context.cardId, {
          correct: result.firstTry, confidence: result.confidence, hints: result.hints,
        }));
        if (!out) return null;
        reviewed.push({ ...item.context, correct: result.firstTry, repaired: out.restored ? item.context.cardId : null });
        if (!out.changed) return { note: 'Not due yet — schedule unchanged' };
        return { note: result.firstTry ? `Next check-in ${relativeDays(out.ivl)}` : 'Back tomorrow' };
      },
      onExit: () => { store.flush(); navigate('/review'); },
      onFinish: (summary) => {
        const now = clock.now();
        const earned = store.update((s) => checkAchievements(s, now, getCourses()));
        if (player) { player.destroy(); player = null; }
        mount(root, h('div.player.is-summary', reviewSummary({
          summary, reviewed, earned, practice, courseId, lessonId,
          remaining: practice ? 0 : dueCount(store.state, now, courseId, lessonId),
        })));
        toTop();
      },
    });
    window.__lemmaPlayer = player;
    mount(root, player.el);
    return root;
  },
};
