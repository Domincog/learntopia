/** Home dashboard: what to do next, today's goal, reviews, puzzle, courses. */
import { nextActiveCourse, yourCourses, canRemoveCourse } from '../core/rotation.js';
import { learningCourseCard } from '../ui/active-courses.js';
import { h, cx } from '../core/dom.js';
import { href } from '../core/router.js';
import { store } from '../core/store.js';
import { clock, greeting, formatDay, today, relativeDays, diffDays, dayKey } from '../core/dates.js';
import { getCourses, lessonsOf, nextCourseAfter, prerequisitesOf, missingPrerequisites, starterCourse } from '../core/content.js';
import { courseProgress, streakStatus, weekStrip, todayRecord, dueCount, reviewForecast, levelInfo } from '../core/progress.js';
import { icon } from '../ui/icon.js';
import { mascot } from '../ui/mascot.js';
import { cover } from '../ui/covers.js';
import { ring, bar, sectionHead, plural } from '../ui/components.js';
import { courseCard } from '../ui/course-card.js';
import { hashString } from '../core/rng.js';
import { dailyPuzzleInfo } from '../puzzles/registry.js';

const TIPS = [
  'Short and often beats long and rare. Ten focused minutes a day really adds up.',
  'Stuck on a question? Open one hint and see how far it gets you.',
  'Before you check an answer, try saying why you chose it.',
  'Before looking back at a lesson, jot down what you remember. Then check what you missed.',
  'Sleep helps memories settle. Try recalling one idea from today’s lesson tomorrow morning.',
  'Explain an idea out loud as if teaching a friend. The gaps show up fast.',
  'Mixing topics feels messy, but it trains you to pick the right tool for a problem.',
  'How good are your hunches? Rate your confidence in Review, then compare it with your results in Progress.',
  'When you miss a question, compare your steps with the explanation. Where did they first differ?',
  'Coming back after a break? Open Review to see which questions are due.',
];

/**
 * Courses the learner has not started, best suggestions first:
 *   1. the next course in a path they have just finished a course of;
 *   2. courses they are ready for (nothing required, or everything required is done),
 *      their chosen interests first, then one per subject in turn for variety;
 *   3. the rest, in catalog order.
 */
function suggestCourses(state, progressOf, shelf) {
  const courses = getCourses();
  const yours = new Set(shelf.map(entry => entry.course.id));
  const fresh = courses.filter(c => !yours.has(c.id) && !progressOf.get(c.id).complete
    && !(c.starter && state.flags.skippedTour));
  const isFresh = new Set(fresh.map((c) => c.id));
  const ready = (c) => prerequisitesOf(c).every((req) => progressOf.get(req.id).complete);

  const out = [];
  const take = (c) => { if (c && isFresh.has(c.id) && !out.includes(c)) out.push(c); };
  // The next course of a path may build on a course outside the path: offer what is missing first.
  for (const c of courses) {
    if (!progressOf.get(c.id).complete) continue;
    const following = nextCourseAfter(c.id);
    if (!following) continue;
    missingPrerequisites(following, (req) => progressOf.get(req.id).complete).forEach(take);
    take(following);
  }

  const open = fresh.filter(ready);
  const interests = state.profile.interests || [];
  const liked = open.filter((c) => interests.includes(c.category) || c.category === 'meta');
  const other = open.filter((c) => !liked.includes(c));
  for (const group of [liked, other]) {
    // one course per subject in turn, so the list is not six courses from the same shelf
    const bySubject = new Map();
    for (const c of group) (bySubject.get(c.category) || bySubject.set(c.category, []).get(c.category)).push(c);
    for (let round = 0; bySubject.size; round++) {
      for (const [subject, list] of bySubject) {
        take(list.shift());
        if (!list.length) bySubject.delete(subject);
      }
      if (round > 50) break;
    }
  }
  fresh.forEach(take);
  return out;
}

// A skipped tour stays in Courses and can still join the rotation if started manually.
export function homeCourses(state, now) {
  const courses = getCourses();
  const progressOf = new Map(courses.map(c => [c.id, courseProgress(state, c, now)]));
  const shelf = yourCourses(state, courses, now, progressOf);
  const active = shelf.filter(entry => entry.status === 'active');
  const paused = shelf.filter(entry => entry.status === 'paused');
  const fresh = suggestCourses(state, progressOf, shelf);
  const done = courses.filter(c => progressOf.get(c.id).complete);
  let pick = nextActiveCourse(state, courses, now, active);
  if (!shelf.length && fresh.length) {
    const starter = starterCourse();
    const starterFirst = !done.length && fresh.includes(starter);
    const course = starterFirst
      ? starter
      : fresh.find((c) => state.profile.interests.includes(c.category)) || fresh[0];
    pick = { course, progress: progressOf.get(course.id) };
  }
  return { shelf, active, paused, fresh, done, pick };
}

function heroCard(state, pick, pausedState) {
  if (pausedState) {
    return h('section.panel.paused-hero',
      icon('pause', 22), h('div', h('h2', 'Your courses are paused'),
        h('p.muted', pausedState.canResume
          ? 'Resume a course below to bring it back to Up Next.'
          : 'Remove a course below, or browse courses to start something new.')));
  }
  if (!pick) {
    return h('div.card.hero-card.hue-green',
      h('div.hero-card-body',
        h('div.eyebrow', 'All caught up'),
        h('h2', state.flags.skippedTour ? 'Time for a review?' : 'You have finished every course!'),
        h('p.muted', 'Keep your knowledge fresh with reviews and puzzles — and check back for new courses.'),
        h('div.row.row-wrap', h('a.btn.btn-primary', { href: href('/review') }, 'Go to reviews', icon('arrow-right', 18))),
      ),
      h('div.hero-card-art', mascot('proud', { size: 150 })),
    );
  }
  const { course, progress } = pick;
  const lesson = progress.next;
  const list = lessonsOf(course);
  const idx = list.findIndex((l) => l.id === lesson.id);
  const rec = state.lessons[`${course.id}/${lesson.id}`];
  const resuming = !!(rec && rec.resume);
  return h('div', { class: cx('card hero-card', `hue-${course.color}`) },
    h('div.hero-card-body',
      h('div.eyebrow', resuming ? 'Pick up where you left off' : progress.started || pick.weight ? 'Up next' : 'Start here'),
      h('h2', lesson.title),
      h('p.muted.hero-card-summary', lesson.summary),
      h('div.hero-card-meta',
        h('a.small', { href: href(`/course/${course.id}`) }, course.title),
        h('span.small.faint', ` · Lesson ${idx + 1} of ${list.length} · ${lesson.minutes || 8} min`),
      ),
      progress.started ? h('div', { style: { maxWidth: '20rem' } }, bar(progress.pct, { label: 'Course progress' })) : null,
      h('div.row.row-wrap', h('a.btn.btn-primary.btn-lg', { href: href(`/learn/${course.id}/${lesson.id}`) },
        resuming ? 'Resume lesson' : progress.started ? 'Continue' : 'Start learning', icon('arrow-right', 20))),
    ),
    h('div.hero-card-art', cover(course.cover)),
  );
}

function goalCard(state, now) {
  const rec = todayRecord(state, now);
  const goal = state.profile.goal || 40;
  const streak = streakStatus(state, now);
  const strip = weekStrip(state, now);
  const met = rec.xp >= goal;
  return h('div.panel.today-card',
    h('div.row', { style: { '--gap': 'var(--s4)' } },
      ring({
        pct: rec.xp / goal, size: 84, stroke: 10, hue: met ? 'green' : 'orange',
        title: `${rec.xp} of ${goal} XP today`,
        label: met ? icon('check', { size: 30, stroke: 3 }) : h('div', h('div.ring-num', String(rec.xp)), h('div.tiny.faint', `/ ${goal} XP`)),
      }),
      h('div.grow',
        h('div.eyebrow', 'Today'),
        h('div.today-title', met ? 'Daily goal reached!' : rec.xp > 0 ? `${goal - rec.xp} XP to go` : 'Ready when you are'),
        h('div.small.muted', streak.current > 0
          ? `${streak.current}-day streak${streak.doneToday ? '' : ' — practise today to keep it'}`
          : 'Start a streak with one lesson'),
      ),
    ),
    h('div.week-strip', { role: 'list', 'aria-label': 'Last seven days' }, strip.map((d) =>
      h('div', { class: cx('week-day', `is-${d.status}`), role: 'listitem', 'aria-label': `${formatDay(d.key)}: ${d.status === 'done' ? d.xp + ' XP' : d.status}` },
        h('div.week-dot',
          d.status === 'done' ? icon('flame', { size: 16, filled: true })
            : d.status === 'rest' ? icon('coffee', 15) : null),
        h('div.week-label', d.label),
      ))),
    streak.rest > 0 ? h('div.tiny.faint.row', { style: { '--gap': '0.3rem' } }, icon('coffee', 14),
      `${plural(streak.rest, 'rest day')} banked — a missed day won’t break your streak`) : null,
  );
}

function reviewCard(state, now) {
  const due = dueCount(state, now);
  const total = Object.keys(state.cards).length;
  if (total === 0) {
    return h('div.panel.today-card',
      h('div.today-icon.hue-violet', icon('review', 24)),
      h('div.eyebrow', 'Review'),
      h('div.today-title', 'Nothing to review yet'),
      h('p.small.muted', 'Finish a lesson and its key ideas will come back here just before you would forget them.'),
    );
  }
  if (due === 0) {
    const fc = reviewForecast(state, now, 30);
    const nextIdx = fc.findIndex((n, i) => i > 0 && n > 0);
    return h('div.panel.today-card',
      h('div.today-icon.hue-green', icon('circle-check', 24)),
      h('div.eyebrow', 'Review'),
      h('div.today-title', 'All caught up'),
      h('p.small.muted', nextIdx > 0 ? `Next review ${relativeDays(nextIdx)}. Your memory is doing fine without you.` : 'No reviews scheduled in the next month.'),
      h('div', h('a.btn.btn-sm', { href: href('/review') }, 'Practise anyway')),
    );
  }
  const size = Math.min(due, state.settings.reviewSize || 10);
  return h('div.panel.today-card.is-hot',
    h('div.today-icon.hue-violet', icon('review', 24)),
    h('div.eyebrow', 'Review'),
    h('div.today-title', `${plural(due, 'idea')} ready to strengthen`),
    h('p.small.muted', `About ${Math.max(1, Math.round(size * 0.6))} min. Recalling them now is what moves them into long-term memory.`),
    h('div', h('a.btn.btn-violet', { href: href('/review/session') }, 'Start review', icon('arrow-right', 18))),
  );
}

function puzzleCard(state) {
  const info = dailyPuzzleInfo(today());
  const done = !!(state.puzzles.daily && state.puzzles.daily[today()]);
  return h('div.panel.today-card',
    h('div.today-icon.hue-teal', icon(info.icon || 'puzzle', 24)),
    h('div.eyebrow', 'Daily puzzle'),
    h('div.today-title', done ? 'Solved — see you tomorrow' : info.title),
    h('p.small.muted', done ? 'A new puzzle unlocks at midnight.' : info.blurb),
    h('div', h('a', { class: cx('btn', done ? 'btn-sm' : 'btn-blue'), href: href(`/puzzles/${info.id}?daily=1`) },
      done ? 'Play again' : 'Play today’s puzzle', done ? null : icon('arrow-right', 18))),
  );
}

export default {
  title: 'Home',
  live: true,
  render() {
    const state = store.state;
    const now = clock.now();
    const { shelf, active, paused, fresh, done, pick } = homeCourses(state, now);
    const name = state.profile.name ? `, ${state.profile.name}` : '';
    const tip = TIPS[hashString(today()) % TIPS.length];
    const level = levelInfo(state.xp);

    return h('div.page.home',
      h('header.home-head',
        h('div',
          h('div.eyebrow', formatDay(today())),
          h('h1', `${greeting(now)}${name}`),
        ),
        h('a.level-badge', { href: href('/profile'), 'aria-label': `Level ${level.level}, ${level.title}` },
          h('span.level-num', String(level.level)),
          h('span', h('span.level-title', level.title), h('span.level-xp', `${state.xp} XP`)),
        ),
      ),

      heroCard(state, pick, paused.length > 0 && !active.length
        ? { canResume: paused.some(entry => !canRemoveCourse(state, entry.course)) }
        : null),

      shelf.length ? h('section.section',
        sectionHead('Your courses', h('a.small', { href: href('/courses') }, 'Browse courses')),
        active.length ? h('div.learning-course-grid', active.map(learningCourseCard)) : null,
        paused.length ? h('div.learning-course-grid', paused.map(learningCourseCard)) : null,
      ) : null,

      h('section.section',
        h('div.today-grid', goalCard(state, now), reviewCard(state, now), puzzleCard(state)),
      ),

      fresh.length ? h('section.section',
        sectionHead(shelf.length ? 'Explore something new' : 'Pick a course', h('a.small', { href: href('/courses') }, 'See all')),
        h('div.grid.grid-auto', fresh.slice(0, 6).map((c) => courseCard(c))),
      ) : null,

      done.length ? h('section.section',
        sectionHead('Completed'),
        h('div.grid.grid-auto', done.map((c) => courseCard(c, { compact: true }))),
      ) : null,

      h('section.section',
        h('div.tip-card',
          mascot('wink', { size: 74, variant: 'face' }),
          h('div', h('div.eyebrow', 'Lem’s learning tip'), h('p', tip)),
        ),
      ),
    );
  },
};
