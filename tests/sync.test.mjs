import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState } from '../src/core/store.js';
import * as P from '../src/core/progress.js';
import { DAY_MS, dayKey } from '../src/core/dates.js';
import { sanitize, pack, unpack, encodeSync, decodeSync, syncLink, mergeStates, describe } from '../src/core/sync.js';

const T0 = new Date(2026, 2, 2, 10, 0, 0).getTime(); // a Monday
const day = (n) => T0 + n * DAY_MS;
const NOW = day(30);

/** Finish a lesson the way the player does: activity for the day, then the lesson and its review items. */
function study(state, at, courseId, lessonId, steps = ['a', 'b']) {
  P.addActivity(state, at, { xp: 20, lessons: 1, answered: steps.length, correct: steps.length });
  P.finishLesson(state, at, {
    courseId, lessonId, accuracy: 0.9,
    stepResults: steps.map((id) => ({ id, review: true, correct: true, attempts: 1, hints: 0, revealed: false })),
  });
}

function device(name, sessions) {
  const state = defaultState(T0);
  state.profile.name = name;
  state.profile.onboarded = true;
  for (const [n, course, lesson] of sessions) study(state, day(n), course, lesson);
  return state;
}

/** The parts of a state that a merge must agree on whichever device does the merging. */
const shared = (s) => ({ lessons: s.lessons, cards: s.cards, days: s.days, xp: s.xp, ach: s.ach, resets: s.resets, streak: s.streak });

test('a snapshot survives the round trip through a link, a bare code and a backup file', async () => {
  const a = device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations'], [2, 'logic', 'and-or']]);
  const code = await encodeSync(a);
  assert.match(code, /^lt1\.[A-Za-z0-9_-]+$/);
  const link = syncLink(code, 'https://example.org/app/#/settings');
  assert.equal(link, `https://example.org/app/#/sync?d=${code}`);

  const fromLink = await decodeSync(link, NOW);
  const fromCode = await decodeSync(`  ${code}\n`, NOW);
  const fromMessage = await decodeSync(`Here is my progress: ${link} (open on the laptop)`, NOW);
  const fromFile = await decodeSync(JSON.stringify({ app: 'learntopia', data: a }, null, 2), NOW);
  for (const got of [fromLink, fromCode, fromMessage, fromFile]) {
    assert.deepEqual(got.lessons, sanitize(a, NOW).lessons);
    assert.deepEqual(got.cards, sanitize(a, NOW).cards);
    assert.deepEqual(got.days, a.days);
    assert.equal(got.xp, a.xp);
    assert.equal(got.profile.name, 'Ada');
  }
  assert.deepEqual(unpack(pack(a), NOW), sanitize(a, NOW));
});

test('a damaged or foreign link is refused with a message, never half-read', async () => {
  const code = await encodeSync(device('Ada', [[0, 'algebra', 'variables']]));
  await assert.rejects(decodeSync('', NOW), /nothing to read/);
  await assert.rejects(decodeSync('hello there', NOW), /could not be read/);
  await assert.rejects(decodeSync(code.slice(0, code.length - 12), NOW), /could not be read/);
  await assert.rejects(decodeSync(`lt1.${'A'.repeat(40)}`, NOW), /could not be read/);
  await assert.rejects(decodeSync('{"some":"json"}', NOW), /not a progress file/);
  await assert.rejects(decodeSync('{broken', NOW), /not a progress file/);
  const newer = `lt0.${Buffer.from(JSON.stringify({ v: 2 })).toString('base64url')}`;
  await assert.rejects(decodeSync(newer, NOW), /newer version/);
});

test('sanitize keeps only well-formed records and pulls future times back to now', () => {
  const dirty = JSON.parse(`{
    "xp": "250", "createdAt": 1,
    "profile": { "name": "  A very long name that goes on and on  ", "avatar": "<img>", "goal": 99999, "interests": ["math", 7, "<b>"], "onboarded": true },
    "settings": { "theme": "dark", "retention": 5, "reviewSize": -3 },
    "lessons": {
      "algebra/variables": { "done": 2, "first": 10, "last": ${NOW + 5 * DAY_MS}, "best": 7 },
      "algebra/half": { "done": 0, "resume": { "pos": 3 } },
      "__proto__": { "done": 1 },
      "bad key/with space": { "done": 1 },
      "algebra": { "done": 1 }
    },
    "cards": {
      "algebra/variables/a": { "s": 3, "d": 5, "last": 1000, "due": 2000, "ivl": 1, "reps": 1, "lapses": 0 },
      "algebra/variables/<script>": { "s": 3, "d": 5, "last": 1000, "due": 2000, "ivl": 1, "reps": 1 },
      "algebra/variables/norep": { "s": 3, "d": 5, "last": 1000, "reps": 0 }
    },
    "days": { "2026-03-02": { "xp": 20, "lessons": "x" }, "yesterday": { "xp": 5 } },
    "ach": { "first-lesson": 1000, "<x>": 5 },
    "flags": { "seenTour": true },
    "resets": { "algebra/variables": 500, "nope nope": 5 },
    "evil": { "a": 1 }
  }`);
  const clean = sanitize(dirty, NOW);
  assert.equal(clean.xp, 250);
  assert.equal(clean.profile.name.length, 24);
  assert.notEqual(clean.profile.avatar, '<img>');
  assert.equal(clean.profile.goal, 500);
  assert.deepEqual(clean.profile.interests, ['math']);
  assert.equal(clean.settings.retention, 0.97);
  assert.equal(clean.settings.theme, defaultState(NOW).settings.theme);
  assert.deepEqual(Object.keys(clean.lessons), ['algebra/variables']);
  assert.equal(clean.lessons['algebra/variables'].last, NOW);
  assert.equal(clean.lessons['algebra/variables'].best, 1);
  assert.deepEqual(Object.keys(clean.cards), ['algebra/variables/a']);
  assert.deepEqual(Object.keys(clean.days), ['2026-03-02']);
  assert.equal(clean.days['2026-03-02'].lessons, 0);
  assert.deepEqual(Object.keys(clean.ach), ['first-lesson']);
  assert.deepEqual(clean.flags, {});
  assert.deepEqual(clean.resets, { 'algebra/variables': 500 });
  assert.equal(clean.evil, undefined);
  assert.equal({}.done, undefined, 'the shared object prototype is untouched');
  assert.deepEqual(sanitize(null, NOW), defaultState(NOW));
  assert.deepEqual(sanitize('junk', NOW).lessons, {});
});

test('merging keeps the further-along side of everything and loses nothing', () => {
  const phone = device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations'], [3, 'logic', 'and-or']]);
  const laptop = device('Ada', [[0, 'algebra', 'variables'], [2, 'geometry', 'angles'], [4, 'geometry', 'triangles']]);
  // the laptop practised one shared review item later than the phone did
  const sharedCard = 'algebra/variables/a';
  laptop.cards[sharedCard] = { ...laptop.cards[sharedCard], last: day(4), due: day(12), ivl: 8, reps: 2 };

  const { state, summary } = mergeStates(phone, laptop, NOW);
  assert.deepEqual(Object.keys(state.lessons).sort(), ['algebra/equations', 'algebra/variables', 'geometry/angles', 'geometry/triangles', 'logic/and-or']);
  assert.equal(summary.lessons, 2);
  assert.equal(summary.cards, 4);
  assert.equal(summary.cardsUpdated, 1);
  assert.equal(state.cards[sharedCard].reps, 2);
  assert.equal(state.cards[sharedCard].due, day(12));
  assert.equal(Object.keys(state.cards).length, 10);
  // five different days were active between the two devices
  assert.equal(Object.keys(state.days).length, 5);
  assert.equal(state.xp, 100);
  assert.equal(summary.xp, 100 - phone.xp);
  assert.ok(summary.changed);
  // days 0-4 now join up into one run
  assert.equal(state.streak.last, dayKey(day(4)));
  assert.equal(state.streak.current, 5);
  assert.equal(state.streak.best, 5);
  // the arguments are left as they were
  assert.equal(Object.keys(phone.lessons).length, 3);
  assert.equal(Object.keys(laptop.lessons).length, 3);
});

test('merging twice changes nothing, and both directions arrive at the same progress', () => {
  const phone = device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations'], [3, 'logic', 'and-or']]);
  const laptop = device('Ada', [[0, 'algebra', 'variables'], [2, 'geometry', 'angles'], [6, 'geometry', 'triangles']]);
  const onPhone = mergeStates(phone, laptop, NOW);
  const again = mergeStates(onPhone.state, laptop, NOW);
  assert.equal(again.summary.changed, false);
  assert.deepEqual(again.state, onPhone.state);

  const onLaptop = mergeStates(laptop, phone, NOW);
  assert.deepEqual(shared(onLaptop.state), shared(onPhone.state));
  // once level, neither has anything left to give the other
  assert.equal(mergeStates(onPhone.state, onLaptop.state, NOW).summary.changed, false);
  assert.equal(mergeStates(onLaptop.state, onPhone.state, NOW).summary.changed, false);
});

test('merging keeps what belongs to this device', () => {
  const phone = device('Ada', [[0, 'algebra', 'variables']]);
  phone.settings.theme = 'dark';
  phone.settings.sound = false;
  P.saveResume(phone, 'logic', 'and-or', { pos: 3, at: day(1), results: [] });
  const laptop = device('Grace', [[2, 'geometry', 'angles']]);
  laptop.settings.theme = 'light';
  laptop.profile.goal = 100;

  const { state } = mergeStates(phone, laptop, NOW);
  assert.equal(state.settings.theme, 'dark');
  assert.equal(state.settings.sound, false);
  assert.equal(state.profile.name, 'Ada', 'a set-up device keeps its own name');
  assert.equal(state.profile.goal, phone.profile.goal);
  assert.equal(state.lessons['logic/and-or'].resume.pos, 3, 'a half-finished lesson stays');
  assert.ok(state.lessons['geometry/angles'].done);
});

test('a device that has not been set up adopts the name, goal and learning settings', () => {
  const laptop = device('Grace', [[2, 'geometry', 'angles']]);
  laptop.profile.goal = 100;
  laptop.profile.interests = ['math'];
  laptop.settings.reviewSize = 20;
  const fresh = defaultState(NOW);
  const { state, summary } = mergeStates(fresh, laptop, NOW);
  assert.ok(summary.profile);
  assert.equal(state.profile.name, 'Grace');
  assert.equal(state.profile.goal, 100);
  assert.equal(state.profile.onboarded, true);
  assert.equal(state.settings.reviewSize, 20);
  assert.equal(state.createdAt, T0);
  assert.equal(state.xp, laptop.xp);
});

test('a reset is not undone by an older snapshot, and reaches the other device', () => {
  const phone = device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations']]);
  const laptop = JSON.parse(JSON.stringify(phone));           // both devices level
  P.resetLessons(phone, day(5), 'algebra', ['variables']);    // then one lesson is reset on the phone
  assert.equal(phone.lessons['algebra/variables'], undefined);

  // the laptop's old snapshot arrives on the phone: the reset lesson stays reset
  const onPhone = mergeStates(phone, laptop, NOW);
  assert.equal(onPhone.state.lessons['algebra/variables'], undefined);
  assert.ok(!Object.keys(onPhone.state.cards).some((id) => id.startsWith('algebra/variables/')));
  assert.ok(onPhone.state.lessons['algebra/equations'].done);
  assert.equal(onPhone.summary.changed, false);

  // the phone's snapshot arrives on the laptop: the lesson is cleared there too
  const onLaptop = mergeStates(laptop, phone, NOW);
  assert.equal(onLaptop.summary.cleared, 1);
  assert.equal(onLaptop.state.lessons['algebra/variables'], undefined);
  assert.ok(!Object.keys(onLaptop.state.cards).some((id) => id.startsWith('algebra/variables/')));
  assert.equal(onLaptop.state.xp, laptop.xp, 'XP earned is history and stays');

  // studying the lesson again after the reset counts, on either device
  study(laptop, day(8), 'algebra', 'variables');
  const later = mergeStates(phone, laptop, NOW);
  assert.equal(later.state.lessons['algebra/variables'].done, 2);
  assert.ok(later.state.cards['algebra/variables/a']);
});

test('a link stays a workable size for a learner who has finished everything', async () => {
  const state = defaultState(T0);
  state.profile.onboarded = true;
  for (let i = 0; i < 266; i++) study(state, day(i % 200) + i * 1000, `course-${i % 39}`, `lesson-number-${i}`, ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']);
  const code = await encodeSync(state);
  const back = await decodeSync(code, day(400));
  assert.equal(Object.keys(back.lessons).length, 266);
  assert.equal(Object.keys(back.cards).length, 266 * 8);
  assert.ok(code.length < 120000, `a full history made a link of ${code.length} characters`);
});

test('describe gives the headline facts of a snapshot', () => {
  assert.equal(describe(defaultState(T0)).empty, true);
  const info = describe(device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations']]));
  assert.deepEqual({ name: info.name, lessons: info.lessons, cards: info.cards, xp: info.xp, lastDay: info.lastDay, empty: info.empty },
    { name: 'Ada', lessons: 2, cards: 4, xp: 40, lastDay: dayKey(day(1)), empty: false });
});

test('a clock that is a little ahead on the other device does not make every merge look new', async () => {
  const laptop = device('Ada', [[0, 'algebra', 'variables']]);
  study(laptop, NOW + 5 * 60 * 1000, 'algebra', 'equations');   // the laptop clock runs five minutes fast
  const code = await encodeSync(laptop);
  const phone = defaultState(NOW);
  const first = mergeStates(phone, await decodeSync(code, NOW), NOW);
  const second = mergeStates(first.state, await decodeSync(code, NOW + 60 * 1000), NOW + 60 * 1000);
  assert.equal(second.summary.changed, false);
});
