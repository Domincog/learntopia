/**
 * My World is a projection of progress. There is no second save file or wall
 * clock here. Process first completions in order, never catalog order. New
 * lessons can extend the coast without moving any earlier landmark.
 */
import { getCourses, getPaths, lessonsOf } from '../core/content.js';
import { DAY_MS } from '../core/dates.js';
import { parseCardKey, lessonKey } from '../core/progress.js';
import { isDue } from '../core/srs.js';
import { hashString, makeRng } from '../core/rng.js';

// Each course grows outwards from a subject-specific centre. A long course
// goes on to found as many neighbouring islands as it needs.
const SITES = [[0, 0], [119, 8], [-118, 5], [68, -78], [-71, -75], [-72, 82], [67, 83]];
const THEMES = {
  // first landmark, favourite landmark, two trees, flower bed
  meta:    [0, 9, 0, 2, 9],
  math:    [1, 13, 1, 0, 10],
  logic:   [6, 15, 2, 1, 10],
  cs:      [5, 8, 1, 6, 11],
  science: [3, 1, 0, 5, 11],
  data:    [13, 6, 2, 3, 9],
  world:   [4, 15, 6, 7, 11],
  health:  [2, 10, 5, 2, 9],
  people:  [10, 7, 4, 3, 10],
};
const STEPS = [[1, 0], [0, -1], [-1, 0], [-1, 1], [0, 1], [1, -1]];
const order = (a, b) => a < b ? -1 : a > b ? 1 : 0;
// Bend each row of the grid a little. Even at maximum jitter there is
// room for a fully grown island and a channel between its neighbours.
const position = (q, r) => ({
  x: (q + r / 2) * 636 + Math.sin(r * 1.46) * 67,
  y: r * 415 + Math.sin((q + r / 2) * 1.76) * 46,
});

/** A due bud starts to fade, then weathers over several days or a
 * fraction of a long interval. Recomputed from the live schedule on every
 * visit. Even years away can never cost a learner a building. */
export function weather(card, now) {
  if (!isDue(card, now)) return 0;
  const days = (now - card.due) / DAY_MS;
  const halfLife = Math.max(3, Math.min(30, (card.ivl || 1) / 2));
  return 0.16 + 0.84 * (1 - Math.pow(0.5, days / halfLife));
}

function memories(cards, now) {
  const groups = new Map();
  for (const [id, card] of Object.entries(cards)) {
    if (!(card?.reps > 0) || !Number.isFinite(card.due)) continue;
    const { courseId, lessonId } = parseCardKey(id);
    const key = lessonKey(courseId, lessonId);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ id, due: card.due, reps: card.reps, wear: weather(card, now) });
  }
  return groups;
}

// Choose an empty neighbour of a related island. The distance term keeps
// long chains compact. Axial coordinates make crossings impossible.
function berth(islands, occupied, course, path, rng) {
  let best = -Infinity;
  let site = { q: 0, r: 0, x: 0, y: 0, parent: -1 };
  for (const island of islands) {
    const kinship = island.course.id === course.id ? 8
      : course.requires?.includes(island.course.id) || (path && path === island.path) ? 5
      : course.category === island.course.category ? 3 : 0;
    for (const [dq, dr] of STEPS) {
      const q = island.q + dq;
      const r = island.r + dr;
      if (occupied.has(q + ',' + r)) continue;
      const { x, y } = position(q, r);
      const score = kinship + rng.next() * 1.56 - Math.hypot(x / 650, y / 350);
      if (score > best) {
        best = score;
        site = { q, r, x, y, parent: island.index };
      }
    }
  }
  occupied.add(site.q + ',' + site.r);
  return site;
}

function newIsland(islands, occupied, course, path, first, part) {
  const seed = hashString(first.key + ':' + first.at);
  const rng = makeRng(seed);
  const site = berth(islands, occupied, course, path, rng);
  const [hero, cousin, tree, accent, flowers] = THEMES[course.category] || THEMES.meta;
  const familiar = islands.some(i => i.course.category === course.category);
  const main = part ? rng.pick([cousin, 15, 3, 4]) : familiar && rng.bool() ? cousin : hero;
  const second = main === cousin ? hero : cousin;
  const options = [0, 2, 3, 5, 7, 8, 9, 10, 11, 12, 14].filter(id => id !== main && id !== second);
  const art = rng.sample(options, SITES.length - 2);
  art.splice(rng.int(0, 2), 0, second);
  return {
    ...site, seed, path, course, tree, accent, flowers, part, art: [main, ...art],
    index: islands.length, places: [], mirror: rng.sign(),
    x: site.x + (islands.length ? rng.int(-43, 43) : 0),
    y: site.y + (islands.length ? rng.int(-25, 25) : 0),
  };
}

/** One pass over all the review cards, including those in paused courses.
 * Keep retired lessons in the landscape, but never build links from unknown ids. */
export function buildWorld(state, now, courses = getCourses(), paths = getPaths()) {
  const catalog = new Map();
  const known = new Map(courses.map(course => [course.id, course]));
  const remaining = new Map();
  for (const course of courses) {
    const lessons = lessonsOf(course);
    remaining.set(course.id, lessons.length);
    for (const lesson of lessons) catalog.set(lessonKey(course.id, lesson.id), { course, lesson });
  }
  const routes = new Map(paths.flatMap(path => path.courses.map(id => [id, path.id])));
  const groups = memories(state.cards, now);
  const records = [];
  for (const [key, rec] of Object.entries(state.lessons)) {
    if (!(rec?.done > 0) || !/^[\w.-]+\/[\w.-]+$/.test(key)) continue;
    const saved = catalog.get(key);
    const id = key.split('/')[0];
    const course = known.get(id) || { id, title: 'Earlier course', category: 'meta' };
    const at = [rec.first, rec.last].find(t => Number.isFinite(t) && t > 0 && t <= 8.64e15) || 0;
    records.push({ key, at, course, lesson: saved?.lesson, runs: rec.done });
  }
  records.sort((a, b) => a.at - b.at || order(a.key, b.key));

  const islands = [];
  const occupied = new Set();
  const latest = new Map();
  const places = records.map((record, index) => {
    const { key, course } = record;
    let island = latest.get(course.id);
    if (!island || island.places.length === SITES.length) {
      island = newIsland(islands, occupied, course, routes.get(course.id), record, island ? island.part + 1 : 0);
      islands.push(island);
      latest.set(course.id, island);
    }
    const ideas = (groups.get(key) || []).sort((a, b) => order(a.id, b.id));
    const due = ideas.filter(c => c.wear > 0).length;
    const wear = ideas.reduce((n, c) => n + c.wear, 0) / (ideas.length || 1);
    const visits = ideas.reduce((n, c) => n + c.reps - 1, record.runs - 1);
    const slot = island.places.length;
    const [x, y] = SITES[slot];
    const rng = makeRng(key);
    if (record.lesson) remaining.set(course.id, remaining.get(course.id) - 1);
    const place = {
      ...record, ideas, due, wear, visits, index, island: island.index, art: island.art[slot],
      completesCourse: !!record.lesson && remaining.get(course.id) === 0,
      x: slot ? x * island.mirror + rng.int(-8, 8) : 0,
      y: slot ? y + rng.int(-6, 6) : 0,
      size: slot === 0 ? 126 : slot <= 2 ? 91 : 76,
    };
    island.places.push(place);
    return place;
  });
  const puzzles = Object.values(state.days).reduce((sum, d) => sum + (d?.puzzles || 0), 0);
  return { places, islands, puzzles };
}

/** A replay shows construction only. No attempts to invent past FSRS
 * schedules, repeat dates or puzzle times from today's snapshot. */
export function frameAt(world, step = null) {
  const history = step != null;
  const places = history ? world.places.slice(0, Math.max(0, step)) : world.places;
  const islands = [];
  for (const island of world.islands) {
    if (island.places[0].index >= places.length) break;
    const visible = island.places.filter(p => p.index < places.length);
    const n = visible.length;
    islands.push({
      ...island, places: visible, ports: [], rx: n === 1 ? 183 : n <= 3 ? 219 : 235,
      ry: n <= 3 ? 108 : n <= 5 ? 131 : 146,
    });
  }
  if (!islands.length) islands.push({
    x: 0, y: 0, seed: 132, index: 0, parent: -1, tree: 0, accent: 2, flowers: 9,
    places: [], ports: [], rx: 153, ry: 96,
  });
  const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const island of islands) {
    const { x, y, rx, ry, parent } = island;
    bounds.left = Math.min(bounds.left, x - rx - 36);
    bounds.right = Math.max(bounds.right, x + rx + 36);
    bounds.top = Math.min(bounds.top, y - ry - 70);
    bounds.bottom = Math.max(bounds.bottom, y + ry + 67);
    if (parent < 0) continue;
    island.ports.push(parent);
    islands[parent].ports.push(island.index);
  }
  const balloon = places.some(p => p.completesCourse);
  return { bounds, islands, places, history, balloon, puzzles: history ? 0 : world.puzzles };
}

export function locate(frame, place) {
  const island = frame.islands[place.island];
  return { x: island.x + place.x, y: island.y + place.y - place.size * 0.38 };
}
