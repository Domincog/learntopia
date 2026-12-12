/** A world is made from ordinary, synchronisable learning facts. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, migrate, store } from '../src/core/store.js';
import { DAY_MS } from '../src/core/dates.js';
import { applyReview, resetLessons, undoReset, finishLesson, dueCount, reviewCandidates } from '../src/core/progress.js';
import { pack, unpack, mergeStates } from '../src/core/sync.js';
import { getCourses, allLessons } from '../src/core/content.js';
import { buildWorld, frameAt, locate, weather } from '../src/world/model.js';
import { nearest, overview, project, zoomAt, constrain } from '../src/world/camera.js';
import { REVIEW_STEPS } from '../src/core/review-steps.js';
import { reviewHref } from '../src/core/router.js';
import { buildings } from '../src/world/atlas.js';

const time = Date.UTC(2026, 10, 7, 8);
const stepResults = ['first', 'second', 'group/third'].map(id => ({ id, review: true, correct: true }));
const finish = (state, key, at = time, steps = stepResults) => {
  const [courseId, lessonId] = key.split('/');
  return finishLesson(state, at, { courseId, lessonId, stepResults: steps });
};
const snapshot = world => world.islands.map(i =>
  [i.x, i.y, i.parent, i.seed, i.places.map(p => [p.key, p.x, p.y, p.art])]);

test('old saves, partial lessons, lessons without cards and retired content', () => {
  const s = migrate({ lessons: {
    'other/old': { done: 1, last: time }, 'other/new': { done: 0, resume: { at: time } },
  } });
  assert.ok(s.settings.world && s.settings.worldLessons && s.settings.worldReviews);
  assert.equal(frameAt(buildWorld(defaultState(), time)).places.length, 0);
  finish(s, 'algebra/lines', time + 1, []);
  const before = JSON.stringify(s);
  const world = buildWorld(s, time);
  assert.deepEqual(world.places.map(p => p.key), ['other/old', 'algebra/lines']);
  assert.equal(world.places[0].lesson, undefined);
  assert.equal(world.places[0].at, time);
  assert.equal(world.places[1].wear, 0);
  assert.equal(JSON.stringify(s), before);
});

test('stable landmarks after a replay, extra content, reordered catalog and tied timestamps', () => {
  const s = defaultState(time);
  for (const key of ['algebra/lines', 'algebra/variables', 'logic/foo', 'physics/foo']) finish(s, key);
  const a = buildWorld(s, time);
  s.lessons = Object.fromEntries(Object.entries(s.lessons).reverse());
  const b = buildWorld(s, time, getCourses().slice().reverse());
  assert.deepEqual(snapshot(a), snapshot(b));
  finish(s, 'algebra/lines', time + 3);
  finish(s, 'new-course/first', time + 4);
  const c = buildWorld(s, time + 4);
  assert.deepEqual(snapshot(a), snapshot(c).slice(0, -1));
  assert.equal(c.places.find(p => p.key === 'algebra/lines').visits, 1);
  const earlier = frameAt(c, 2);
  assert.ok(earlier.history);
  assert.deepEqual(earlier.places.map(p => p.key), c.places.slice(0, 2).map(p => p.key));
  assert.equal(earlier.islands.reduce((n, i) => n + i.places.length, 0), 2);
  assert.equal(frameAt(c, 0).islands[0].ports.length, 0);
});

test('weather uses each actual due time, is bounded and is reversed only by a due-to-future transition', () => {
  const s = defaultState(time);
  const key = 'algebra/lines';
  assert.deepEqual(finish(s, key).restored, []);
  finish(s, 'algebra/variables', time + 1);
  const id = key + '/first';
  const c = s.cards[id];
  const due = c.due;
  assert.equal(weather(c, due - 1), 0);
  assert.ok(weather(c, due) > 0 && weather(c, due) < 0.25);
  assert.ok(weather(c, due + DAY_MS) > weather(c, due));
  assert.ok(weather(c, due + 20 * DAY_MS) > weather(c, due + DAY_MS));
  assert.equal(weather(c, due + 10000 * DAY_MS), 1);
  assert.equal(applyReview(s, time + 1, id, { correct: true }).restored, false);
  const early = applyReview(s, time + 1, key + '/second', { correct: false });
  assert.ok(early.changed && !early.restored);
  const later = due + DAY_MS;
  const old = buildWorld(s, later);
  assert.equal(old.places[0].due, 3);
  assert.equal(old.places.reduce((sum, p) => sum + p.due, 0), dueCount(s, later));
  assert.ok(applyReview(s, later, id, { correct: false }).restored);
  const mixed = buildWorld(s, later);
  assert.equal(mixed.places[0].due, 2);
  assert.ok(mixed.places[0].wear > 0 && mixed.places[0].wear < old.places[0].wear);
  assert.deepEqual(mixed.places[1], old.places[1]);
  assert.deepEqual(finish(s, key, later).restored, [key + '/second', key + '/group/third']);
  const fresh = buildWorld(s, later);
  assert.equal(fresh.places[0].wear, 0);
  assert.deepEqual(snapshot(fresh), snapshot(old));
  assert.equal(applyReview(s, later, 'missing', { correct: true }), null);
});

test('the last lesson of a course celebrates once, and puzzle boats belong to the present', () => {
  const s = defaultState(time);
  const course = getCourses().find(c => c.starter);
  const lessons = course.chapters.flatMap(ch => ch.lessons).reverse();
  lessons.forEach((lesson, i) => finish(s, course.id + '/' + lesson.id, time + i));
  finish(s, course.id + '/' + lessons[0].id, time + 20);
  Object.values(s.days)[0].puzzles = 6;
  const world = buildWorld(s, time + 30);
  assert.equal(world.places.filter(p => p.completesCourse).length, 1);
  assert.equal(frameAt(world, lessons.length - 1).balloon, false);
  assert.equal(frameAt(world, lessons.length).balloon, true);
  assert.equal(frameAt(world, lessons.length).puzzles, 0);
  assert.equal(frameAt(world).puzzles, 6);
});

test('both sync directions, backup, reset and undo derive the same world without syncing device settings', () => {
  const a = defaultState(time);
  const b = defaultState(time);
  a.settings.world = false;
  a.settings.worldLessons = false;
  const steps = key => REVIEW_STEPS[key].map(id => ({ id, review: true, correct: true }));
  finish(a, 'algebra/lines', time, steps('algebra/lines'));
  finish(b, 'algebra/both-sides', time + 1, steps('algebra/both-sides'));
  finish(b, 'algebra/lines', time + 2, steps('algebra/lines'));
  const now = time + 11 * DAY_MS;
  applyReview(b, now, 'algebra/lines/read-line', { correct: true });
  const merged = mergeStates(a, unpack(pack(b), now), now).state;
  const other = mergeStates(b, unpack(pack(a), now), now).state;
  assert.equal(merged.settings.world, false);
  assert.equal(other.settings.world, true);
  const world = buildWorld(merged, now);
  assert.deepEqual(buildWorld(other, now), world);
  store._set(merged);
  const backup = store.exportData();
  store.importData(backup);
  assert.equal(store.state.settings.worldLessons, false);
  assert.deepEqual(buildWorld(store.state, now), world);
  const removed = resetLessons(merged, now + 1, 'algebra', ['lines']);
  assert.equal(buildWorld(mergeStates(merged, other, now + 2).state, now + 2).places.length, 1);
  undoReset(merged, removed);
  assert.deepEqual(buildWorld(merged, now), world);
});

test('all catalog lessons and a 500th completion are addressable, even in one subject', () => {
  const real = allLessons().map(({ course, lesson }) => course.id + '/' + lesson.id);
  for (const wide of [false, true]) {
    const s = defaultState(time);
    for (let i = 0; i < 501; i++) finish(s, (wide && real[i]) || 'future/topic-' + i, time + i);
    const world = buildWorld(s, time + 501);
    const frame = frameAt(world);
    assert.equal(frame.places.length, 501);
    assert.equal(new Set(frame.islands.map(i => [i.q, i.r].join())).size, frame.islands.length);
    for (const island of frame.islands) {
      assert.ok(island.parent < island.index);
      assert.ok(island.places.length > 0 && island.places.length <= 7);
      assert.equal(new Set(island.places.map(p => p.art)).size, island.places.length);
      for (const neighbour of island.ports) assert.ok(frame.islands[neighbour].ports.includes(island.index));
    }
    const camera = overview(frame, 320, 350);
    for (const place of frame.places) {
      assert.ok(buildings[place.art]);
      const { x, y } = project(camera, locate(frame, place));
      assert.ok(x > 0 && x < 320 && y > 0 && y < 350);
      assert.equal(nearest(frame, camera, x, y), place);
    }
    assert.equal(frameAt(world, 499).places.length, 499);
    assert.equal(frameAt(world, 500).places[499].index, 499);
  }
});

test('zoom keeps the pointer anchored and pans stay in reach of the map', () => {
  const frame = frameAt(buildWorld(defaultState(), time));
  const camera = overview(frame, 800, 600);
  const point = { x: 65, y: -55 };
  const start = project(camera, point);
  zoomAt(camera, 1.3, start.x, start.y);
  assert.deepEqual(project(camera, point), start);
  camera.x = -1e6;
  camera.y = 1e6;
  constrain(camera, frame);
  assert.ok(camera.x > frame.bounds.left && camera.y < frame.bounds.bottom);
  zoomAt(camera, 100);
  assert.equal(camera.zoom, camera.max);
});

test('fit all leaves the controls over water when they would cover an island', () => {
  const frame = {
    bounds: { left: -500, right: 500, top: -250, bottom: 250 },
    islands: [{ x: -400, y: -190, rx: 50, ry: 28 }, { x: 400, y: 190, rx: 50, ry: 28 }],
  };
  const tools = [{ left: 0, top: 0, right: 160, bottom: 64 }];
  const camera = overview(frame, 1000, 500, tools);
  const first = project(camera, frame.islands[0]);
  assert.ok(camera.zoom < 1);
  assert.ok(first.x - 50 * camera.zoom >= 160 || first.y - 73 * camera.zoom >= 64);
});

test('reviewing one landmark keeps later batches within that lesson', () => {
  const s = defaultState(time);
  finish(s, 'algebra/lines');
  finish(s, 'algebra/both-sides');
  const now = time + 20 * DAY_MS;
  assert.equal(dueCount(s, now, 'algebra'), 6);
  const ids = reviewCandidates(s, now, { courseId: 'algebra', lessonId: 'lines' });
  assert.equal(ids.length, 3);
  assert.ok(ids.every(id => id.startsWith('algebra/lines/')));
  applyReview(s, now, ids[0], { correct: true });
  assert.equal(dueCount(s, now, 'algebra', 'lines'), 2);
  assert.match(reviewHref('algebra', { lessonId: 'lines', more: true }), /course=algebra&lesson=lines&t=/);
});
