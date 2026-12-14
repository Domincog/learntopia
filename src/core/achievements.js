/**
 * Achievements. Deliberately modest: they mark real milestones (showing up,
 * remembering, finishing) rather than nudging compulsive use.
 *
 * One-off achievements have a `test(ctx)` and optional `progress(ctx)` returning
 * `[have, need]`. Countable tracks use `scaling(...)`: they start low and step
 * up to higher milestones as each one is earned, storing every reached tier's
 * id in `state.ach` so saved progress and cross-device sync stay unchanged.
 */
import { totals, levelInfo } from './progress.js';
import { diffDays } from './dates.js';

const MAX_TIERS = 200;

/** Format whole numbers with thousands commas, independent of locale. */
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Next round increment in the 1–2–5 sequence (5 -> 10 -> 20 -> 50 -> 100 …). */
function nextStep(step) {
  const mag = 10 ** Math.floor(Math.log10(step));
  const lead = Math.round(step / mag);
  if (lead < 2) return 2 * mag;
  if (lead < 5) return 5 * mag;
  return 10 * mag;
}

/** Threshold for 0-based `tier` of a scaling track. */
function targetAt(track, tier) {
  const { base, step: baseStep } = track;
  if (tier < base.length) return base[tier].at;
  let n = base[base.length - 1].at;
  let step = baseStep;
  for (let i = base.length; i <= tier; i++) {
    while (n >= step * 10) step = nextStep(step);
    n += step;
  }
  return n;
}

/** Concrete achievement record for 0-based `tier` of a scaling track. */
function tierInfo(track, tier) {
  const at = targetAt(track, tier);
  const named = track.base[tier];
  const { fallback } = track;
  return {
    id: (named && named.id) || `${track.prefix}${at}`,
    title: (named && named.title) || `${fallback.title} · ${fmt(at)}`,
    desc: (named && named.desc) || track.desc(at),
    icon: (named && named.icon) || fallback.icon,
    hue: (named && named.hue) || fallback.hue,
    at,
  };
}

/** Define a scaling track whose top-level fields represent its initial tier. */
function scaling(spec) {
  let fallback = {};
  for (const b of spec.base) {
    fallback = {
      title: b.title || fallback.title,
      icon: b.icon || fallback.icon,
      hue: b.hue || fallback.hue,
    };
  }
  const track = { ...spec, fallback };
  const first = tierInfo(track, 0);
  return {
    ...first,
    test: (c) => (Number(track.value(c)) || 0) >= first.at,
    progress: first.at > 1 ? (c) => [Number(track.value(c)) || 0, first.at] : null,
    scale: track,
  };
}

/** Highest earned 0-based tier index (or -1) and total earned tiers for a track. */
function highestEarnedTier(track, state) {
  let maxTarget = 0;
  for (const id of Object.keys(state.ach || {})) {
    if (!state.ach[id] || !id.startsWith(track.prefix)) continue;
    const n = Number(id.slice(track.prefix.length));
    if (Number.isInteger(n) && n > maxTarget) maxTarget = n;
  }
  for (const b of track.base) {
    if (b.id && state.ach && state.ach[b.id] && b.at > maxTarget) maxTarget = b.at;
  }
  if (!maxTarget) return { best: -1, earnedCount: 0 };
  let best = -1;
  let earnedCount = 0;
  for (let t = 0; t < MAX_TIERS; t++) {
    const info = tierInfo(track, t);
    if (info.at > maxTarget) break;
    if (state.ach[info.id]) { best = t; earnedCount++; }
  }
  return { best, earnedCount };
}

function context(state, courses) {
  const t = totals(state);
  const goal = state.profile.goal || 40;
  const dayKeys = Object.keys(state.days).filter((k) => state.days[k].xp > 0).sort();
  let goalDays = 0;
  for (const k of dayKeys) if (state.days[k].xp >= goal) goalDays++;
  let longestGap = 0;
  for (let i = 1; i < dayKeys.length; i++) longestGap = Math.max(longestGap, diffDays(dayKeys[i - 1], dayKeys[i]));

  let coursesDone = 0;
  let totalCourses = 0;
  let totalLessons = 0;
  const categoriesTouched = new Set();
  for (const course of courses || []) {
    totalCourses++;
    let total = 0;
    let done = 0;
    for (const ch of course.chapters) {
      for (const l of ch.lessons) {
        total++;
        totalLessons++;
        const rec = state.lessons[`${course.id}/${l.id}`];
        if (rec && rec.done > 0) { done++; categoriesTouched.add(course.category); }
      }
    }
    if (total > 0 && done === total) coursesDone++;
  }

  const lessonRecs = Object.values(state.lessons).filter((l) => l.done > 0);
  const hours = lessonRecs.map((l) => new Date(l.last).getHours());
  let maxStability = 0;
  for (const id in state.cards) maxStability = Math.max(maxStability, state.cards[id].s || 0);
  const dailyPuzzles = Object.keys((state.puzzles && state.puzzles.daily) || {}).length;

  return {
    state, t, goalDays, longestGap, coursesDone, totalCourses, totalLessons,
    subjects: categoriesTouched.size,
    perfect: lessonRecs.some((l) => l.best >= 1),
    night: hours.some((hr) => hr >= 22 || hr < 4),
    early: hours.some((hr) => hr >= 4 && hr < 7),
    maxStability,
    dailyPuzzles,
    streak: Math.max(state.streak.best || 0, state.streak.current || 0),
    level: levelInfo(state.xp).level,
  };
}

export const ACHIEVEMENTS = [
  { id: 'first-lesson', title: 'First Step', desc: 'Finish your first lesson.', icon: 'footprints', hue: 'orange', test: (c) => c.t.lessons >= 1 },
  scaling({
    prefix: 'lessons-',
    value: (c) => c.t.lessons,
    max: (c) => c.totalLessons,
    step: 50,
    desc: (n) => `Finish ${fmt(n)} lessons.`,
    base: [
      { at: 5, title: 'Warming Up', icon: 'sprout', hue: 'green' },
      { at: 20, title: 'Bookworm', icon: 'library', hue: 'blue' },
      { at: 50, title: 'Scholar', icon: 'school', hue: 'violet' },
    ],
  }),
  { id: 'perfect', title: 'First try', desc: 'Finish a lesson with every scored answer right first time.', icon: 'gem', hue: 'teal', test: (c) => c.perfect },
  scaling({
    prefix: 'course-',
    value: (c) => c.coursesDone,
    max: (c) => c.totalCourses,
    step: 5,
    desc: (n) => (n === 1 ? 'Finish every lesson in a course.' : `Finish every lesson in ${fmt(n)} courses.`),
    base: [
      { at: 1, title: 'Completionist', icon: 'trophy', hue: 'yellow' },
      { at: 3 },
      { at: 5 },
    ],
  }),
  { id: 'explorer', title: 'Explorer', desc: 'Finish lessons in 3 different subjects.', icon: 'compass', hue: 'pink', test: (c) => c.subjects >= 3, progress: (c) => [c.subjects, 3] },
  scaling({
    prefix: 'streak-',
    value: (c) => c.streak,
    step: 100,
    desc: (n) => `Practise ${fmt(n)} days in a row.`,
    base: [
      { at: 3, title: 'Hat Trick', icon: 'flame', hue: 'orange' },
      { at: 7, title: 'Full Week', icon: 'calendar-check', hue: 'orange' },
      { at: 30, title: 'Habit Formed', icon: 'medal', hue: 'red' },
      { at: 100, title: 'Centurion', icon: 'crown', hue: 'yellow' },
    ],
  }),
  scaling({
    prefix: 'goal-',
    value: (c) => c.goalDays,
    step: 50,
    desc: (n) => (n === 1 ? 'Reach your daily goal.' : `Reach your daily goal on ${fmt(n)} different days.`),
    base: [
      { at: 1, title: 'Goal Getter', icon: 'target', hue: 'green' },
      { at: 7, title: 'On a Roll', icon: 'trending-up', hue: 'green' },
      { at: 14 },
      { at: 30 },
      { at: 60 },
      { at: 100 },
    ],
  }),
  scaling({
    prefix: 'review-',
    value: (c) => c.t.reviews,
    step: 500,
    desc: (n) => (n === 1 ? 'Finish your first review question.' : `Finish ${fmt(n)} review questions.`),
    base: [
      { at: 1, title: 'Memory Lane', icon: 'review', hue: 'violet' },
      { at: 50, title: 'Gardener', icon: 'leaf', hue: 'green' },
      { at: 250, title: 'Memory Palace', icon: 'key', hue: 'violet' },
      { at: 500 },
    ],
  }),
  { id: 'long-term', title: 'Built to Last', desc: 'Grow a memory strong enough to last a month.', icon: 'mountain', hue: 'teal', test: (c) => c.maxStability >= 30 },
  { id: 'calibrated', title: 'Know Thyself', desc: 'Be right 90% of the time when you say you are certain (20+ answers).', icon: 'scale', hue: 'blue', test: (c) => c.state.calib.sure[0] >= 20 && c.state.calib.sure[1] / c.state.calib.sure[0] >= 0.9 },
  { id: 'comeback', title: 'Welcome Back', desc: 'Return after a week or more away.', icon: 'door', hue: 'pink', test: (c) => c.longestGap >= 7 },
  { id: 'night-owl', title: 'Night Owl', desc: 'Finish a lesson after 10 pm.', icon: 'moon-star', hue: 'violet', test: (c) => c.night },
  { id: 'early-bird', title: 'Early Bird', desc: 'Finish a lesson before 7 am.', icon: 'sunrise', hue: 'yellow', test: (c) => c.early },
  { id: 'puzzle-1', title: 'Puzzler', desc: 'Solve a puzzle.', icon: 'puzzle', hue: 'teal', test: (c) => c.t.puzzles >= 1 },
  scaling({
    prefix: 'puzzle-daily-',
    value: (c) => c.dailyPuzzles,
    step: 50,
    desc: (n) => `Solve ${fmt(n)} daily puzzles.`,
    base: [
      { at: 5, title: 'Daily Habit', icon: 'calendar', hue: 'teal' },
      { at: 15 },
      { at: 30 },
      { at: 60 },
      { at: 100 },
    ],
  }),
  scaling({
    prefix: 'xp-',
    value: (c) => c.state.xp,
    step: 10000,
    desc: (n) => `Earn ${fmt(n)} XP.`,
    base: [
      { at: 1000, title: 'Four Digits', icon: 'zap', hue: 'yellow' },
      { at: 5000, title: 'High Voltage', icon: 'rocket', hue: 'red' },
      { at: 10000 },
    ],
  }),
];

/**
 * Award any newly met achievements. Mutates state.ach and returns the list of
 * achievements earned by this call.
 */
export function checkAchievements(state, now, courses) {
  const ctx = context(state, courses);
  const earned = [];
  for (const a of ACHIEVEMENTS) {
    if (a.scale) {
      let val = 0;
      try { val = Number(a.scale.value(ctx)) || 0; } catch { val = 0; }
      for (let t = 0; t < MAX_TIERS; t++) {
        const tier = tierInfo(a.scale, t);
        if (val < tier.at) break;
        if (!state.ach[tier.id]) {
          state.ach[tier.id] = now;
          earned.push(tier);
        }
      }
      continue;
    }
    if (state.ach[a.id]) continue;
    let ok = false;
    try { ok = !!a.test(ctx); } catch { ok = false; }
    if (ok) { state.ach[a.id] = now; earned.push(a); }
  }
  return earned;
}

/** All achievements with earned timestamps and progress, for the profile page. */
export function achievementList(state, courses) {
  const ctx = context(state, courses);
  return ACHIEVEMENTS.map((a) => {
    if (a.scale) {
      let val = 0;
      try { val = Number(a.scale.value(ctx)) || 0; } catch { val = 0; }
      const { best, earnedCount } = highestEarnedTier(a.scale, state);
      if (best < 0) {
        const first = tierInfo(a.scale, 0);
        return {
          ...first,
          earnedAt: null,
          progress: first.at > 1 ? [val, first.at] : null,
          next: null,
          tier: 0,
          earnedCount: 0,
        };
      }
      const current = tierInfo(a.scale, best);
      const nextTier = best + 1 < MAX_TIERS ? tierInfo(a.scale, best + 1) : null;
      let cap = null;
      if (a.scale.max) { try { cap = a.scale.max(ctx); } catch { cap = null; } }
      const showNext = nextTier && !(cap > 0 && nextTier.at > cap && val <= cap);
      return {
        ...current,
        earnedAt: state.ach[current.id],
        progress: null,
        next: showNext ? { ...nextTier, progress: [val, nextTier.at] } : null,
        tier: best + 1,
        earnedCount,
      };
    }
    let progress = null;
    if (a.progress) { try { progress = a.progress(ctx); } catch { progress = null; } }
    const earnedAt = state.ach[a.id] || null;
    return { ...a, earnedAt, progress, next: null, tier: earnedAt ? 1 : 0, earnedCount: earnedAt ? 1 : 0 };
  });
}
