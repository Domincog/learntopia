import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/core/store.js';
import * as P from '../src/core/progress.js';
import { checkAchievements, achievementList, ACHIEVEMENTS } from '../src/core/achievements.js';
import { DAY_MS } from '../src/core/dates.js';
import { makeRng } from '../src/core/rng.js';
import { cluesOf, lineSolvable } from '../src/puzzles/nonogram.js';
import { score } from '../src/puzzles/codebreaker.js';
import { dailyPuzzleInfo, PUZZLES } from '../src/puzzles/registry.js';
import { simulate } from '../src/widgets/memory-curve.js';

const T0 = new Date(2026, 4, 4, 15, 0, 0).getTime();
const COURSES = [
  { id: 'a', category: 'math', chapters: [{ lessons: [{ id: 'l1' }, { id: 'l2' }] }] },
  { id: 'b', category: 'logic', chapters: [{ lessons: [{ id: 'l1' }] }] },
  { id: 'c', category: 'cs', chapters: [{ lessons: [{ id: 'l1' }] }] },
];

test('achievements are awarded once, when their condition is met', () => {
  const s = defaultState(T0);
  assert.deepEqual(checkAchievements(s, T0, COURSES), []);
  P.finishLesson(s, T0, { courseId: 'a', lessonId: 'l1', accuracy: 1, bonusXp: 60, stepResults: [] });
  const first = checkAchievements(s, T0, COURSES).map((a) => a.id);
  assert.ok(first.includes('first-lesson'));
  assert.ok(first.includes('perfect'));
  assert.ok(first.includes('goal-1'));
  assert.ok(!first.includes('course-1'));
  assert.deepEqual(checkAchievements(s, T0, COURSES), [], 'not awarded twice');
  P.finishLesson(s, T0 + DAY_MS, { courseId: 'a', lessonId: 'l2', accuracy: 0.5, bonusXp: 20, stepResults: [] });
  assert.ok(checkAchievements(s, T0 + DAY_MS, COURSES).some((a) => a.id === 'course-1'));
  P.finishLesson(s, T0 + 2 * DAY_MS, { courseId: 'b', lessonId: 'l1', bonusXp: 20, stepResults: [] });
  P.finishLesson(s, T0 + 2 * DAY_MS, { courseId: 'c', lessonId: 'l1', bonusXp: 20, stepResults: [] });
  const later = checkAchievements(s, T0 + 2 * DAY_MS, COURSES).map((a) => a.id);
  assert.ok(later.includes('explorer'));
  assert.ok(later.includes('streak-3'));
});

test('achievementList reports progress and every achievement is well-formed', () => {
  const s = defaultState(T0);
  const list = achievementList(s, COURSES);
  assert.equal(list.length, ACHIEVEMENTS.length);
  assert.deepEqual(list.find((a) => a.id === 'lessons-5').progress, [0, 5]);
  const ids = new Set();
  for (const a of ACHIEVEMENTS) {
    assert.ok(a.id && a.title && a.desc && a.icon && a.hue && typeof a.test === 'function', a.id);
    assert.ok(!ids.has(a.id), `duplicate id ${a.id}`);
    ids.add(a.id);
  }
});

test('comeback and calibration achievements', () => {
  const s = defaultState(T0);
  P.addActivity(s, T0, { xp: 10 });
  P.addActivity(s, T0 + 9 * DAY_MS, { xp: 10 });
  s.calib.sure = [20, 19];
  const ids = checkAchievements(s, T0 + 9 * DAY_MS, COURSES).map((a) => a.id);
  assert.ok(ids.includes('comeback'));
  assert.ok(ids.includes('calibrated'));
});

test('scaling achievements step up as milestones are reached and keep history', () => {
  const s = defaultState(T0);
  // Start locked at 1,000 XP with progress bar
  const xpCard = (state) => achievementList(state, COURSES).find((a) => a.id.startsWith('xp-'));
  assert.equal(xpCard(s).id, 'xp-1000');
  assert.equal(xpCard(s).earnedAt, null);
  assert.deepEqual(xpCard(s).progress, [0, 1000]);
  assert.equal(xpCard(s).next, null);

  // Reach 1,000 XP: card unlocks at Four Digits and shows Next toward 5,000 XP
  s.xp = 1200;
  assert.deepEqual(checkAchievements(s, T0, COURSES).map((a) => a.id), ['xp-1000']);
  let card = xpCard(s);
  assert.equal(card.id, 'xp-1000');
  assert.equal(card.title, 'Four Digits');
  assert.equal(card.earnedAt, T0);
  assert.equal(card.tier, 1);
  assert.equal(card.earnedCount, 1);
  assert.equal(card.next.id, 'xp-5000');
  assert.deepEqual(card.next.progress, [1200, 5000]);

  // Reach 5,000 then 10,000 then 20,000 XP: continues scaling past legacy tiers
  s.xp = 5000;
  assert.deepEqual(checkAchievements(s, T0 + DAY_MS, COURSES).map((a) => a.id), ['xp-5000']);
  assert.equal(xpCard(s).title, 'High Voltage');
  assert.equal(xpCard(s).next.id, 'xp-10000');

  s.xp = 25000;
  const scaled = checkAchievements(s, T0 + 2 * DAY_MS, COURSES);
  assert.deepEqual(scaled.map((a) => a.id), ['xp-10000', 'xp-20000']);
  assert.equal(scaled[0].title, 'High Voltage · 10,000');
  assert.equal(scaled[0].desc, 'Earn 10,000 XP.');
  card = xpCard(s);
  assert.equal(card.id, 'xp-20000');
  assert.equal(card.earnedCount, 4);
  assert.equal(card.next.id, 'xp-30000');
  assert.deepEqual(card.next.progress, [25000, 30000]);

  // Step size widens smoothly along 1–2–5 at 10x boundaries (100k -> 120k)
  s.xp = 120000;
  const high = checkAchievements(s, T0 + 3 * DAY_MS, COURSES).map((a) => a.id);
  assert.ok(high.includes('xp-100000'));
  assert.ok(high.includes('xp-120000'));
  assert.equal(xpCard(s).next.id, 'xp-140000');

  // Extreme values stay bounded and never hang
  s.xp = 1e9;
  const huge = checkAchievements(s, T0 + 4 * DAY_MS, COURSES);
  assert.ok(huge.length > 0 && huge.length < 200);
});

test('scaling achievements retain earned tier after lesson reset and hide unreachable catalog targets', () => {
  const s = defaultState(T0);
  // Finish all 3 courses in COURSES (4 lessons total)
  P.finishLesson(s, T0, { courseId: 'a', lessonId: 'l1', bonusXp: 10, stepResults: [] });
  P.finishLesson(s, T0, { courseId: 'a', lessonId: 'l2', bonusXp: 10, stepResults: [] });
  checkAchievements(s, T0, COURSES);
  let courseCard = achievementList(s, COURSES).find((a) => a.id.startsWith('course-'));
  assert.equal(courseCard.id, 'course-1');
  assert.equal(courseCard.next.id, 'course-3');
  assert.deepEqual(courseCard.next.progress, [1, 3]);

  // Finish the remaining two courses -> reaches course-3, and next (5) exceeds the 3-course catalog
  P.finishLesson(s, T0, { courseId: 'b', lessonId: 'l1', bonusXp: 10, stepResults: [] });
  P.finishLesson(s, T0, { courseId: 'c', lessonId: 'l1', bonusXp: 10, stepResults: [] });
  assert.ok(checkAchievements(s, T0, COURSES).some((a) => a.id === 'course-3'));
  courseCard = achievementList(s, COURSES).find((a) => a.id.startsWith('course-'));
  assert.equal(courseCard.id, 'course-3');
  assert.equal(courseCard.title, 'Completionist · 3');
  assert.equal(courseCard.next, null);

  // Resetting a course does not downgrade the earned course-3 badge
  P.resetLessons(s, T0 + DAY_MS, 'c', ['l1']);
  courseCard = achievementList(s, COURSES).find((a) => a.id.startsWith('course-'));
  assert.equal(courseCard.id, 'course-3');
  assert.equal(courseCard.earnedAt, T0);
});

test('all scaling tracks advance past legacy milestones and round-trip through sync', async () => {
  const { pack, unpack } = await import('../src/core/sync.js');
  const s = defaultState(T0);
  // Seed enough progress to cross beyond legacy caps on every scaling track
  for (let i = 0; i < 110; i++) s.lessons[`c${Math.floor(i / 2)}/l${i}`] = { done: 1, first: T0, last: T0, best: 1 };
  for (let d = 0; d < 20; d++) {
    const key = new Date(T0 - d * DAY_MS).toISOString().slice(0, 10);
    s.days[key] = { xp: 60, lessons: 1, reviews: 30, answered: 30, correct: 30, ms: 60000, puzzles: 1 };
    s.puzzles.daily[key] = { id: 'lights', moves: 4, seconds: 15 };
  }
  s.streak.best = 210;
  s.xp = 12000;
  const bigCatalog = Array.from({ length: 10 }, (_, i) => ({
    id: `c${i}`, category: 'math', chapters: [{ lessons: [{ id: `l${i * 2}` }, { id: `l${i * 2 + 1}` }] }],
  }));

  const earnedIds = checkAchievements(s, T0, bigCatalog).map((a) => a.id);
  for (const id of ['lessons-100', 'course-10', 'streak-200', 'goal-14', 'review-500', 'puzzle-daily-15', 'xp-10000']) {
    assert.ok(earnedIds.includes(id), `expected ${id} to unlock`);
  }

  const unpacked = unpack(pack(s), T0);
  assert.deepEqual(unpacked.ach, s.ach);
});

test('nonogram clues and the line solver', () => {
  assert.deepEqual(cluesOf([1, 1, 0, 1, 0]), [2, 1]);
  assert.deepEqual(cluesOf([0, 0, 0]), [0]);
  assert.deepEqual(cluesOf([1, 1, 1]), [3]);
  // a plus sign is forced by its clues
  const plus = [[0, 1, 0], [1, 1, 1], [0, 1, 0]];
  const rows = plus.map(cluesOf);
  const cols = plus[0].map((_, c) => cluesOf(plus.map((row) => row[c])));
  assert.ok(lineSolvable(rows, cols));
  // a 2x2 checkerboard has two solutions, so line logic cannot finish it
  assert.ok(!lineSolvable([[1], [1]], [[1], [1]]));
  // contradictory clues are rejected
  assert.ok(!lineSolvable([[2], [2]], [[1], [0]]));
});

test('code breaker scoring handles repeats correctly', () => {
  assert.deepEqual(score([0, 1, 2, 3], [0, 1, 2, 3]), { exact: 4, near: 0 });
  assert.deepEqual(score([0, 1, 2, 3], [3, 2, 1, 0]), { exact: 0, near: 4 });
  assert.deepEqual(score([0, 0, 1, 1], [0, 1, 0, 1]), { exact: 2, near: 2 });
  assert.deepEqual(score([0, 0, 0, 1], [1, 1, 1, 0]), { exact: 0, near: 2 });
  assert.deepEqual(score([0, 1, 2, 3], [4, 4, 4, 4]), { exact: 0, near: 0 });
});

test('the daily puzzle is the same for everyone on a day and rotates', () => {
  const a = dailyPuzzleInfo('2026-05-04');
  const b = dailyPuzzleInfo('2026-05-04');
  assert.equal(a.id, b.id);
  assert.equal(a.seed, b.seed);
  const week = ['04', '05', '06', '07'].map((d) => dailyPuzzleInfo(`2026-05-${d}`).id);
  assert.equal(new Set(week).size, PUZZLES.length);
  assert.notEqual(dailyPuzzleInfo('2026-05-04').seed, dailyPuzzleInfo('2026-05-08').seed);
});

test('memory-curve model: spaced reviews beat crammed ones', () => {
  const spaced = simulate([3, 10, 28], 30, 1);
  const crammed = simulate([1, 2, 3], 30, 1);
  assert.ok(spaced.lowest >= 0.7, `spaced lowest ${spaced.lowest}`);
  assert.ok(crammed.lowest < 0.5, `crammed lowest ${crammed.lowest}`);
  assert.ok(simulate([], 30, 1).final < 0.1);
  // a later (harder) single review leaves the memory in better shape at the end
  assert.ok(simulate([5], 30, 1).final > simulate([1], 30, 1).final);
});

test('seeded rng helpers stay in range and are reproducible', () => {
  const a = makeRng(7);
  const b = makeRng(7);
  for (let i = 0; i < 200; i++) {
    const v = a.int(-3, 3);
    assert.equal(v, b.int(-3, 3));
    assert.ok(v >= -3 && v <= 3);
  }
  const rng = makeRng('seed');
  for (let i = 0; i < 100; i++) {
    assert.notEqual(rng.nonzero(-2, 2), 0);
    assert.ok(![3, 4].includes(rng.intExcept(1, 6, [3, 4])));
    const stepped = rng.step(0, 2, 0.5);
    assert.ok([0, 0.5, 1, 1.5, 2].includes(stepped));
  }
  assert.deepEqual(makeRng(1).shuffle([1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
  assert.equal(makeRng(1).sample([1, 2, 3, 4, 5], 3).length, 3);
});
