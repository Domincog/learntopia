/** End-of-session screens for lessons and reviews. */
import { h, cx, announce } from '../core/dom.js';
import { href, reviewHref } from '../core/router.js';
import { store } from '../core/store.js';
import { clock, relativeDays, formatMinutes } from '../core/dates.js';
import { todayRecord, streakStatus } from '../core/progress.js';
import { icon } from '../ui/icon.js';
import { mascot } from '../ui/mascot.js';
import { ring, pct, plural } from '../ui/components.js';
import { mdInline } from '../core/markdown.js';
import { confetti } from '../core/confetti.js';
import { play } from '../core/audio.js';
import { config, editLink, supportLink } from '../config.js';

function statBox(value, label, ic, hue) {
  return h('div', { class: cx('summary-stat', `hue-${hue}`) },
    h('div.summary-stat-icon', icon(ic, 20)),
    h('div.summary-stat-value', value),
    h('div.summary-stat-label', label),
  );
}

function worldUpdate({ lesson, first, repaired, quiet }) {
  const settings = store.state.settings;
  if (settings.world === false || (lesson ? settings.worldLessons : settings.worldReviews) === false) return null;
  if (!lesson && !repaired.length) return null;
  const link = h('a.summary-card.world-postcard', {
    href: href('/world'), 'data-world-update': lesson ? 'worldLessons' : 'worldReviews',
  }, icon('globe'), 'My World');
  import('../world/postcard.js').then(({ fillPostcard }) => {
    fillPostcard(link, { lesson, first, repaired, quiet });
  }).catch(() => link.remove());
  return link;
}

function achievementRows(earned) {
  if (!earned || !earned.length) return null;
  return h('div.summary-card',
    h('div.eyebrow', earned.length === 1 ? 'Achievement unlocked' : 'Achievements unlocked'),
    earned.map((a) => h('div', { class: cx('ach-row', `hue-${a.hue}`) },
      h('div.ach-icon', icon(a.icon, 22)),
      h('div', h('div.ach-title', a.title), h('div.small.muted', a.desc)),
    )),
  );
}

function goalRow() {
  const state = store.state;
  const now = clock.now();
  const rec = todayRecord(state, now);
  const goal = state.profile.goal || 40;
  const streak = streakStatus(state, now);
  const met = rec.xp >= goal;
  return h('div.summary-card.summary-goal',
    ring({ pct: rec.xp / goal, size: 64, stroke: 8, hue: met ? 'green' : 'orange', label: met ? icon('check', { size: 24, stroke: 3 }) : h('strong', String(rec.xp)) }),
    h('div.grow',
      h('div.summary-goal-title', met ? 'Daily goal reached' : `${rec.xp} of ${goal} XP today`),
      h('div.small.muted', met ? 'Anything more today is a bonus. Rest is part of learning too.' : `${goal - rec.xp} XP to reach today’s goal.`),
    ),
    streak.current > 0 ? h('div.summary-streak', icon('flame', { size: 22, filled: true }), h('strong', String(streak.current)), h('span.tiny', streak.current === 1 ? 'day' : 'days')) : null,
  );
}

/**
 * The main action is available on the very first frame, independent of
 * effects, art and dynamic imports. Ignore a held Enter or double click.
 */
function actionBar(primary, heading) {
  const bar = h('footer.summary-bar', h('div.summary-bar-inner', primary));
  primary.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.repeat) ev.preventDefault(); });
  primary.addEventListener('click', (ev) => { if (ev.detail > 1) ev.preventDefault(); });
  announce(heading);
  requestAnimationFrame(() => {
    if (!bar.isConnected) return;
    // unless the reader has already moved on to a link or a button of the page
    const active = document.activeElement;
    if (!active || !active.matches('a, button, input, textarea, select, summary')) primary.focus({ preventScroll: true });
  });
  return bar;
}

/**
 * Returns the two parts of the end-of-lesson screen: the page and the bar under it.
 * @param {object} p
 * @param p.course, p.lesson (meta), p.lessonData ({ recap }), p.summary (from player),
 *        p.outcome (from finishLesson), p.bonusXp, p.earned (achievements), p.next (lesson meta|null),
 *        p.nextCourse (the course that follows in the learning path, offered after the last lesson)
 */
export function lessonSummary({ course, lesson, lessonData, summary, outcome, bonusXp, earned, next, nextCourse = null, rotation = null, onReplay, warmupRepairs = [] }) {
  const totalXp = summary.xp + bonusXp;
  // Lessons marked tone: 'sober' (war, slavery, genocide) end quietly: no cheering, no confetti, no mascot.
  const sober = lessonData.tone === 'sober';
  const title = sober ? 'Lesson complete' : summary.perfect ? 'Flawless!' : summary.accuracy >= 0.65 ? 'Lesson complete!' : 'You made it through!';
  const sub = sober ? 'Thank you for giving this your full attention.' : summary.perfect
    ? 'Every answer right first time.'
    : summary.accuracy >= 0.65 ? 'Strong work. The ideas you wrestled with are the ones that will stick.'
      : 'That one fought back — which is exactly when the most learning happens.';

  setTimeout(() => {
    if (!page.isConnected) return;
    if (sober) play('step');
    else { play('complete'); confetti({ count: summary.perfect ? 180 : 110 }); }
  }, 250);

  const recap = lessonData.recap && lessonData.recap.length
    ? h('div.summary-card',
      h('div.eyebrow', 'What you learned'),
      h('ul.summary-recap', lessonData.recap.map((r) => h('li', icon('check', { size: 18, stroke: 3 }), h('span', { html: mdInline(r) })))),
    ) : null;

  const memory = outcome.scheduled > 0
    ? h('div.summary-card.summary-memory',
      h('div.summary-memory-icon', icon('review', 24)),
      h('div',
        h('div.summary-goal-title', `${plural(outcome.scheduled, 'key idea')} saved for review`),
        h('div.small.muted', `First check-in ${relativeDays(outcome.nextDueDays || 1)}. Recalling an idea just as it starts to fade is what moves it into long-term memory.`),
      ),
    ) : null;

  const upcoming = rotation ? rotation.progress.next : next;
  const upcomingCourse = rotation ? rotation.course : course;
  const forward = upcoming
    ? h('a.btn.btn-primary.btn-lg', { href: href(`/learn/${upcomingCourse.id}/${upcoming.id}`) },
      upcomingCourse.id === course.id ? `Next: ${upcoming.title}` : `Up next: ${upcomingCourse.title}`, icon('arrow-right', 20))
    : nextCourse
      ? h('a.btn.btn-primary.btn-lg', { href: href(`/course/${nextCourse.id}`) }, `Next course: ${nextCourse.title}`, icon('arrow-right', 20))
      : h('a.btn.btn-primary.btn-lg', { href: href(`/course/${course.id}`) }, 'Course complete — see overview', icon('trophy', 20));

  const page = h('div.summary.rise-in',
    h('div.summary-hero',
      sober ? null : mascot(summary.perfect ? 'proud' : 'cheer', { size: 170 }),
      h('h1', title),
      h('p.muted', sub),
      h('p.small.faint', `${course.title} · ${lesson.title}`),
    ),
    h('div.summary-stats',
      statBox(`+${totalXp}`, 'XP earned', 'zap', 'yellow'),
      statBox(summary.graded ? pct(summary.accuracy) : '—', 'right first time', 'target', 'green'),
      statBox(formatMinutes(Math.max(1, summary.ms / 60000)), 'focused', 'clock', 'blue'),
    ),
    worldUpdate({
      lesson: course.id + '/' + lesson.id, first: outcome.firstTime, quiet: sober,
      repaired: [...warmupRepairs, ...(outcome.restored || [])],
    }),
    goalRow(),
    recap,
    memory,
    achievementRows(earned),
    lessonData.next && (!rotation || rotation.course.id === course.id) ? h('p.summary-teaser', { html: mdInline(lessonData.next) }) : null,
    h('div.summary-actions',
      h('div.row.row-wrap', { style: { justifyContent: 'center' } },
        rotation || next || nextCourse ? h('a.btn.btn-ghost', { href: href(`/course/${course.id}`) }, 'Back to course') : null, // otherwise the main button already goes there
        h('a.btn.btn-ghost', { href: href('/') }, 'Home'),
        onReplay ? h('button.btn.btn-ghost', { type: 'button', onclick: onReplay }, icon('reset', 18), 'Practise again') : null,
      ),
      suggestEdit(course, lesson),
    ),
    next ? null : supportNote(course),
  );
  return [page, actionBar(forward, `${title} ${sub}`)];
}

/**
 * One quiet note about supporting the project, shown the first time the
 * learner reaches the end of a course and never in the middle of one. It sits
 * below every button, can be switched off for good on the spot (or in
 * Settings), and is absent when no support address is configured.
 */
function supportNote(course) {
  if (!supportLink() || course.starter) return null;
  const state = store.state;
  const flag = `supportNote:${course.id}`;
  if (state.settings.supportNote === false || (state.flags && state.flags[flag])) return null;
  store.update((s) => { s.flags = s.flags || {}; s.flags[flag] = clock.now(); }, { silent: true });
  const el = h('aside.support-note', { 'aria-label': `Support ${config.name}` },
    h('span.support-note-icon', icon('heart', 20)),
    h('p', h('strong', `You finished ${course.title}. `), `${config.name} is free, with no ads. If it helped, you can help keep it going.`),
    h('div.support-note-actions',
      h('a.btn.btn-sm', { href: href('/support') }, 'See how'),
      h('button.btn.btn-sm.btn-ghost', {
        type: 'button',
        onclick: () => { store.update((s) => { s.settings.supportNote = false; }, { silent: true }); el.remove(); },
      }, 'Don’t show again'),
    ),
  );
  return el;
}

/** "Spotted a mistake?" link to this lesson's source file (only when a repository is configured). */
function suggestEdit(course, lesson) {
  const link = editLink(`content/courses/${course.id}/lessons/${lesson.id}.js`);
  if (!link) return null;
  return h('p.small.faint.center.summary-edit',
    'Spotted a mistake or a confusing step? ',
    h('a', { href: link, target: '_blank', rel: 'noopener noreferrer' }, 'Suggest an edit'), '.');
}

/**
 * Returns the two parts of the end-of-review screen: the page and the bar under it.
 * @param {object} p
 * @param p.summary (from player), p.reviewed (lesson details and correctness), p.earned, p.remaining (due count left)
 */
export function reviewSummary({ summary, reviewed, earned, remaining, practice, courseId, lessonId }) {
  const assisted = summary.results.filter((r) => r.graded && r.firstTry && (r.hints || r.confidence === 'guess')).length;
  const recalled = summary.firstTry - assisted;
  const total = summary.graded;
  const title = total && recalled === total ? 'Everything recalled!' : 'Review complete';
  const missed = new Map();
  for (const r of reviewed) if (!r.correct) missed.set(`/course/${r.courseId}/${r.lessonId}`, r);

  setTimeout(() => {
    if (!page.isConnected) return;
    play('complete');
    if (total && recalled / total >= 0.7) confetti({ count: 90 });
  }, 250);

  const sub = practice
    ? 'Correct early answers keep their schedule. Missed questions return tomorrow.'
    : assisted ? 'Questions you got right with a hint or a guess will return tomorrow for another try.'
      : 'Your next review dates are based on your first attempt at each question.';
  const forward = remaining > 0
    ? h('a.btn.btn-violet.btn-lg', { href: reviewHref(courseId, { more: true, lessonId }) }, `Keep going (${remaining} more)`, icon('arrow-right', 20))
    : h('a.btn.btn-primary.btn-lg', { href: href('/') }, 'Done', icon('check', 20));

  const page = h('div.summary.rise-in',
    h('div.summary-hero',
      mascot(recalled === total ? 'proud' : 'happy', { size: 150 }),
      h('h1', title),
      h('p.muted', sub),
    ),
    h('div.summary-stats',
      statBox(`${recalled}/${total}`, 'recalled unaided', 'review', 'violet'),
      statBox(String(assisted), 'with hints or guesses', 'lightbulb', 'blue'),
      statBox(`+${summary.xp}`, 'XP earned', 'zap', 'yellow'),
    ),
    worldUpdate({ repaired: reviewed.map(r => r.repaired).filter(Boolean) }),
    goalRow(),
    missed.size ? h('div.summary-card',
      h('div.eyebrow', 'Back tomorrow'),
      h('p.small.muted', 'You can revisit these lessons before the missed questions come back.'),
      h('ul.summary-recap', Array.from(missed, ([path, r]) => h('li',
        icon('courses', 18), h('a', { href: href(path) }, `${r.courseTitle} · ${r.lessonTitle}`)))),
    ) : null,
    achievementRows(earned),
    h('div.summary-actions',
      h('div.row.row-wrap', { style: { justifyContent: 'center' } },
        h('a.btn.btn-ghost', { href: href('/review') }, 'Review overview'),
        remaining > 0 ? h('a.btn.btn-ghost', { href: href('/') }, 'Home') : null, // otherwise "Done" already goes there
      ),
    ),
  );
  return [page, actionBar(forward, `${title} ${sub}`)];
}
