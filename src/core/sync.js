/**
 * Syncing progress between devices without a server.
 *
 * There is nowhere to upload progress to, so two devices sync by handing each
 * other a snapshot: as a link (the snapshot rides in the part after the "#",
 * which browsers never send to a server), as a pasted code, or as a file. The
 * receiving device MERGES it: every lesson, review item and day keeps whichever
 * side is further along. Merging the same snapshot twice changes nothing, and
 * it does not matter which device merges first, so it is safe to do in either
 * direction as often as you like.
 *
 *   const code = await encodeSync(store.state);            // "lt1.…"
 *   const theirs = await decodeSync(linkOrCodeOrFileText); // a clean state document
 *   const { state, summary } = mergeStates(store.state, theirs, now);
 *
 * Everything here is a plain function of its arguments, so it runs in Node for
 * the tests. A snapshot comes from outside, so `sanitize` rebuilds it field by
 * field and keeps only what has the right shape.
 */
import { readRotation } from './rotation.js';
import { defaultState, migrate } from './store.js';
import { addDays } from './dates.js';
import { MAX_REST_DAYS, levelInfo } from './progress.js';
import { DAY_MS } from './srs.js';

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const DAY_FIELDS = ['xp', 'lessons', 'reviews', 'answered', 'correct', 'ms', 'puzzles'];
const CALIB = ['guess', 'think', 'sure'];
const MAX_BYTES = 8 * 1024 * 1024;   // a snapshot larger than this is not a snapshot

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo = 0, hi = 1e9) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const num = (v, lo, hi, fallback) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback; };
const validKey = (key, parts) => { const segs = String(key).split('/'); return segs.length >= parts && (parts > 2 || segs.length === parts) && segs.every((s) => ID.test(s)); };

/* ------------------------------------------------------------- sanitising */

/**
 * A clean state document made from untrusted data. Unknown fields are dropped,
 * numbers are forced into range, and a time well in the future is pulled back to
 * now (so that a wrong clock on one device cannot win every later merge).
 * Half-finished lessons and one-off interface flags belong to a device and are
 * not carried over.
 */
export function sanitize(raw, now = Date.now()) {
  const out = defaultState(now);
  if (!isObj(raw)) return out;
  // Clocks on two devices differ by a little, and that is left alone (so that reading the same snapshot twice gives
  // the same times). A time more than a day ahead means a wrong clock, and is pulled back.
  const time = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? (n > now + DAY_MS ? now : Math.round(n)) : null; };

  out.rotation = readRotation(raw.rotation, now);
  out.createdAt = time(raw.createdAt) || now;
  out.xp = int(raw.xp);

  const p = isObj(raw.profile) ? raw.profile : {};
  out.profile.name = typeof p.name === 'string' ? p.name.trim().slice(0, 24) : '';
  if (typeof p.avatar === 'string' && ID.test(p.avatar)) out.profile.avatar = p.avatar;
  out.profile.goal = int(p.goal || 40, 5, 500);
  out.profile.interests = Array.isArray(p.interests) ? p.interests.filter((x) => typeof x === 'string' && ID.test(x)).slice(0, 30) : [];
  out.profile.onboarded = p.onboarded === true;

  const s = isObj(raw.settings) ? raw.settings : {};
  out.settings.retention = num(s.retention, 0.7, 0.97, 0.9);
  out.settings.reviewSize = int(s.reviewSize || 10, 5, 50);
  out.settings.confidence = s.confidence !== false;
  out.settings.warmup = s.warmup !== false;

  if (isObj(raw.days)) {
    for (const key of Object.keys(raw.days)) {
      const rec = raw.days[key];
      if (!DAY_KEY.test(key) || !isObj(rec)) continue;
      out.days[key] = Object.fromEntries(DAY_FIELDS.map((f) => [f, int(rec[f])]));
    }
  }

  const st = isObj(raw.streak) ? raw.streak : {};
  out.streak.current = int(st.current, 0, 100000);
  out.streak.best = Math.max(out.streak.current, int(st.best, 0, 100000));
  out.streak.last = typeof st.last === 'string' && DAY_KEY.test(st.last) ? st.last : null;
  out.streak.rest = int(st.rest, 0, MAX_REST_DAYS);
  out.streak.rested = Array.isArray(st.rested) ? st.rested.filter((k) => typeof k === 'string' && DAY_KEY.test(k)).slice(-90) : [];

  if (isObj(raw.lessons)) {
    for (const key of Object.keys(raw.lessons)) {
      const rec = raw.lessons[key];
      if (!validKey(key, 2) || !isObj(rec)) continue;
      const done = int(rec.done, 0, 100000);
      if (!done) continue;                               // only a half-finished attempt: stays on its device
      const last = time(rec.last) || time(rec.first) || now;
      out.lessons[key] = { done, first: time(rec.first) || last, last, best: num(rec.best, 0, 1, 0) };
    }
  }

  if (isObj(raw.cards)) {
    for (const key of Object.keys(raw.cards)) {
      const c = raw.cards[key];
      if (!validKey(key, 3) || !isObj(c)) continue;
      const last = time(c.last);
      const reps = int(c.reps, 0, 100000);
      if (!last || !reps) continue;
      const ivl = int(c.ivl, 1, 36500);
      const due = Number(c.due);
      out.cards[key] = {
        s: num(c.s, 0.05, 36500, 1),
        d: num(c.d, 1, 10, 5),
        last,
        due: Number.isFinite(due) && due > 0 ? Math.round(due) : last + ivl * DAY_MS,
        ivl,
        reps,
        lapses: int(c.lapses, 0, 100000),
      };
    }
  }

  if (isObj(raw.calib)) {
    for (const level of CALIB) {
      const pair = raw.calib[level];
      if (!Array.isArray(pair)) continue;
      const answered = int(pair[0]);
      out.calib[level] = [answered, int(pair[1], 0, answered)];
    }
  }

  if (isObj(raw.ach)) {
    for (const id of Object.keys(raw.ach)) {
      const at = time(raw.ach[id]);
      if (ID.test(id) && at) out.ach[id] = at;
    }
  }

  if (isObj(raw.puzzles)) {
    for (const id of Object.keys(raw.puzzles)) {
      const rec = raw.puzzles[id];
      if (id === 'daily' || !ID.test(id) || !isObj(rec)) continue;
      out.puzzles[id] = { solved: int(rec.solved, 0, 1e6) };
      if ((typeof rec.level === 'string' && ID.test(rec.level)) || (typeof rec.level === 'number' && Number.isFinite(rec.level))) out.puzzles[id].level = rec.level;
    }
    if (isObj(raw.puzzles.daily)) {
      for (const day of Object.keys(raw.puzzles.daily)) {
        const rec = raw.puzzles.daily[day];
        if (!DAY_KEY.test(day) || !isObj(rec) || typeof rec.id !== 'string' || !ID.test(rec.id)) continue;
        out.puzzles.daily[day] = { id: rec.id, moves: int(rec.moves, 0, 1e6), seconds: int(rec.seconds, 0, 1e6) };
      }
    }
  }

  if (isObj(raw.resets)) {
    for (const key of Object.keys(raw.resets)) {
      const at = time(raw.resets[key]);
      if (at && (validKey(key, 1) || validKey(key, 2))) out.resets[key] = at;
    }
  }
  return out;
}

/* ------------------------------------------------------------ the snapshot */

/**
 * The compact form that travels: the same facts as the state document, with
 * lists in place of named fields and the keys nested by course and lesson, so
 * that a link stays as short as it can.
 */
export function pack(state) {
  const lessons = {};
  for (const key of Object.keys(state.lessons)) {
    const rec = state.lessons[key];
    if (!(rec.done > 0)) continue;
    const [course, lesson] = key.split('/');
    (lessons[course] || (lessons[course] = {}))[lesson] = [rec.done, rec.first || 0, rec.last || 0, Math.round((rec.best || 0) * 1000) / 1000];
  }
  const cards = {};
  for (const key of Object.keys(state.cards)) {
    const c = state.cards[key];
    const [course, lesson, ...rest] = key.split('/');
    const byLesson = cards[course] || (cards[course] = {});
    (byLesson[lesson] || (byLesson[lesson] = {}))[rest.join('/')] = [c.s, c.d, c.last, c.due, c.ivl, c.reps, c.lapses || 0];
  }
  const days = {};
  for (const key of Object.keys(state.days)) days[key] = DAY_FIELDS.map((f) => state.days[key][f] || 0);
  const puzzles = {};
  for (const id of Object.keys(state.puzzles)) if (id !== 'daily') puzzles[id] = [state.puzzles[id].solved || 0, state.puzzles[id].level ?? null];
  const daily = {};
  for (const day of Object.keys(state.puzzles.daily || {})) { const r = state.puzzles.daily[day]; daily[day] = [r.id, r.moves || 0, r.seconds || 0]; }
  const p = state.profile;
  const s = state.settings;
  const k = state.streak;
  return {
    v: 1,
    c: state.createdAt,
    ...(state.rotation?.updatedAt ? { rotation: state.rotation } : {}),
    x: state.xp,
    p: [p.name || '', p.avatar, p.goal, p.interests || [], p.onboarded ? 1 : 0],
    s: [s.retention, s.reviewSize, s.confidence ? 1 : 0, s.warmup !== false ? 1 : 0],
    k: [k.current, k.best, k.last, k.rest, k.rested || []],
    q: CALIB.map((level) => state.calib[level] || [0, 0]),
    d: days,
    l: lessons,
    r: cards,
    a: state.ach,
    z: puzzles,
    zd: daily,
    e: state.resets || {},
  };
}

/** The reverse of `pack`, for data from outside: whatever it holds goes through `sanitize`. */
export function unpack(packed, now = Date.now()) {
  if (!isObj(packed) || packed.v !== 1) throw new Error('This sync link was made by a newer version of the site. Update this device (reload the page) and try again.');
  const arr = (v) => (Array.isArray(v) ? v : []);
  const obj = (v) => (isObj(v) ? v : {});
  const raw = { rotation: packed.rotation, createdAt: packed.c, xp: packed.x, lessons: {}, cards: {}, days: {}, puzzles: { daily: {} }, ach: obj(packed.a), resets: obj(packed.e), calib: {} };
  const [name, avatar, goal, interests, onboarded] = arr(packed.p);
  raw.profile = { name, avatar, goal, interests, onboarded: onboarded === 1 };
  const [retention, reviewSize, confidence, warmup] = arr(packed.s);
  raw.settings = { retention, reviewSize, confidence: confidence !== 0, warmup: warmup !== 0 };
  const [current, best, last, rest, rested] = arr(packed.k);
  raw.streak = { current, best, last, rest, rested };
  CALIB.forEach((level, i) => { raw.calib[level] = arr(arr(packed.q)[i]); });
  for (const day of Object.keys(obj(packed.d))) {
    const list = arr(packed.d[day]);
    raw.days[day] = Object.fromEntries(DAY_FIELDS.map((f, i) => [f, list[i]]));
  }
  for (const course of Object.keys(obj(packed.l))) {
    for (const lesson of Object.keys(obj(packed.l[course]))) {
      const [done, first, lastAt, bestScore] = arr(packed.l[course][lesson]);
      raw.lessons[`${course}/${lesson}`] = { done, first, last: lastAt, best: bestScore };
    }
  }
  for (const course of Object.keys(obj(packed.r))) {
    for (const lesson of Object.keys(obj(packed.r[course]))) {
      for (const step of Object.keys(obj(packed.r[course][lesson]))) {
        const [s, d, lastAt, due, ivl, reps, lapses] = arr(packed.r[course][lesson][step]);
        raw.cards[`${course}/${lesson}/${step}`] = { s, d, last: lastAt, due, ivl, reps, lapses };
      }
    }
  }
  for (const id of Object.keys(obj(packed.z))) { const [solved, level] = arr(packed.z[id]); raw.puzzles[id] = { solved, level }; }
  for (const day of Object.keys(obj(packed.zd))) { const [id, moves, seconds] = arr(packed.zd[day]); raw.puzzles.daily[day] = { id, moves, seconds }; }
  return sanitize(raw, now);
}

/* ---------------------------------------------------------- text encoding */

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function pump(bytes, transform) {
  const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) { try { await reader.cancel(); } catch { /* ignore */ } throw new Error('too large'); }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
  return out;
}

/** The sync code for a state: "lt1." and the compressed snapshot, or "lt0." and the plain one where the browser cannot compress. */
export async function encodeSync(state) {
  const bytes = new TextEncoder().encode(JSON.stringify(pack(state)));
  if (typeof CompressionStream === 'function') {
    try { return `lt1.${toBase64Url(await pump(bytes, new CompressionStream('deflate-raw')))}`; } catch { /* fall through to the plain form */ }
  }
  return `lt0.${toBase64Url(bytes)}`;
}

/** The address that opens the sync page on another device with this code in hand. */
export const syncLink = (code, base) => `${String(base).replace(/#.*$/, '')}#/sync?d=${code}`;

const CODE = /lt([01])\.([A-Za-z0-9_-]{8,})/;

/**
 * Read a snapshot from whatever the learner has: a sync link, a bare code, or
 * the text of a backup file. Resolves to a clean state document; rejects with a
 * message fit to show.
 */
export async function decodeSync(text, now = Date.now()) {
  const input = String(text == null ? '' : text).trim();
  if (!input) throw new Error('There is nothing to read yet. Paste a sync link, or choose a file.');
  if (input.startsWith('{')) {
    let parsed;
    try { parsed = JSON.parse(input); } catch { throw new Error('That file is not a progress file from this site.'); }
    const data = isObj(parsed) && isObj(parsed.data) ? parsed.data : parsed;
    if (!isObj(data) || !('xp' in data) || !isObj(data.lessons)) throw new Error('That file is not a progress file from this site.');
    return sanitize(migrate(data, now), now);
  }
  const found = CODE.exec(input);
  const cut = new Error('That sync link could not be read. It may have been cut short when it was copied or sent: try copying it again, or use a file instead.');
  if (!found) throw cut;
  let bytes;
  try {
    bytes = fromBase64Url(found[2]);
    if (found[1] === '1') {
      if (typeof DecompressionStream !== 'function') throw new Error('This browser is too old to read a sync link. Use a file instead.');
      bytes = await pump(bytes, new DecompressionStream('deflate-raw'));
    }
  } catch (err) {
    throw /too old/.test(err.message) ? err : cut;
  }
  let packed;
  try { packed = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw cut; }
  return unpack(packed, now);
}

/* ------------------------------------------------------------------ merging */

const clone = (v) => JSON.parse(JSON.stringify(v));

/** When this lesson was last reset on a device, or 0. */
const resetAt = (resets, course, lesson) => Math.max(resets[course] || 0, resets[`${course}/${lesson}`] || 0);

/**
 * Merge two state documents. `local` is this device and is not changed; the
 * result starts from it, so everything that belongs to a device (theme, sound,
 * a half-finished lesson) stays as it is here.
 *
 * - a lesson is finished if it is finished on either side; counts, dates and best score take the further-along value
 * - a review item takes the side that practised it most recently
 * - a day takes the larger number in each column; XP is at least the sum of the days
 * - a lesson that was reset on one device after it was last studied is cleared on both
 *
 * @returns {{ state: object, summary: object }}
 */
export function mergeStates(local, remote, now = Date.now()) {
  const out = clone(local);
  if (!isObj(out.resets)) out.resets = {};
  const theirs = sanitize(remote, now);
  const summary = { lessons: 0, cards: 0, cardsUpdated: 0, days: 0, xp: 0, achievements: 0, puzzles: 0, cleared: 0, profile: false, changed: false };
  const before = JSON.stringify(out);

  if (theirs.rotation.updatedAt > (out.rotation?.updatedAt || 0)) {
    out.rotation = theirs.rotation;
    summary.rotation = true;
  }

  // resets first: they decide which records on either side still count
  for (const key of Object.keys(theirs.resets)) out.resets[key] = Math.max(out.resets[key] || 0, theirs.resets[key]);
  const survives = (key, at) => { const [course, lesson] = key.split('/'); const reset = resetAt(out.resets, course, lesson); return !reset || (at || 0) > reset; };
  for (const key of Object.keys(out.lessons)) {
    const rec = out.lessons[key];
    // a half-finished lesson carries no date of its own: the moment it was last touched stands in
    const at = rec.last || rec.first || (rec.resume && rec.resume.at) || 0;
    if (!survives(key, at)) { if (rec.done > 0) summary.cleared++; delete out.lessons[key]; }
  }
  for (const key of Object.keys(out.cards)) if (!survives(key, out.cards[key].last)) delete out.cards[key];

  for (const key of Object.keys(theirs.lessons)) {
    const b = theirs.lessons[key];
    if (!survives(key, b.last)) continue;
    const a = out.lessons[key];
    if (!a || !(a.done > 0)) summary.lessons++;
    out.lessons[key] = {
      ...(a || {}),
      done: Math.max((a && a.done) || 0, b.done),
      first: a && a.first ? Math.min(a.first, b.first) : b.first,
      last: Math.max((a && a.last) || 0, b.last),
      best: Math.max((a && a.best) || 0, b.best),
    };
  }

  for (const key of Object.keys(theirs.cards)) {
    const b = theirs.cards[key];
    if (!survives(key, b.last)) continue;
    const a = out.cards[key];
    if (!a) { out.cards[key] = b; summary.cards++; }
    else if (b.last > a.last || (b.last === a.last && b.reps > a.reps)) { out.cards[key] = b; summary.cardsUpdated++; }
  }

  for (const key of Object.keys(theirs.days)) {
    const b = theirs.days[key];
    const a = out.days[key];
    if (!a) { out.days[key] = b; if (b.xp > 0) summary.days++; continue; }
    for (const f of DAY_FIELDS) a[f] = Math.max(a[f] || 0, b[f]);
  }
  const xpBefore = out.xp;
  const fromDays = Object.values(out.days).reduce((sum, rec) => sum + (rec.xp || 0), 0);
  out.xp = Math.max(out.xp, theirs.xp, fromDays);
  summary.xp = out.xp - xpBefore;

  // the streak: the side that was active most recently, lengthened if the merged days now join up
  {
    const a = out.streak;
    const b = theirs.streak;
    const rested = Array.from(new Set([...(a.rested || []), ...b.rested])).sort().slice(-90);
    const last = [a.last, b.last].filter(Boolean).sort().pop() || null;
    let current = 0;
    let rest = a.rest;
    if (last) {
      const sides = [a, b].filter((side) => side.last === last);
      current = Math.max(...sides.map((side) => side.current));
      rest = Math.max(...sides.map((side) => side.rest));
      const restedSet = new Set(rested);
      let run = 0;
      for (let key = last; (out.days[key] && out.days[key].xp > 0) || restedSet.has(key); key = addDays(key, -1)) run++;
      current = Math.max(current, run);
    }
    out.streak = { current, best: Math.max(a.best, b.best, current), last, rest, rested };
  }

  for (const level of CALIB) {
    const a = out.calib[level] || [0, 0];
    const b = theirs.calib[level];
    out.calib[level] = b[0] > a[0] ? b : a;
  }
  for (const id of Object.keys(theirs.ach)) {
    if (!out.ach[id]) summary.achievements++;
    out.ach[id] = out.ach[id] ? Math.min(out.ach[id], theirs.ach[id]) : theirs.ach[id];
  }
  for (const id of Object.keys(theirs.puzzles)) {
    if (id === 'daily') continue;
    const a = out.puzzles[id];
    const b = theirs.puzzles[id];
    out.puzzles[id] = a ? { ...b, ...a, solved: Math.max(a.solved || 0, b.solved) } : b;
  }
  for (const day of Object.keys(theirs.puzzles.daily)) {
    if (!out.puzzles.daily[day]) { out.puzzles.daily[day] = theirs.puzzles.daily[day]; summary.puzzles++; }
  }

  out.createdAt = Math.min(out.createdAt || now, theirs.createdAt);

  // A device that has not been set up yet takes the name, goal and learning preferences of the other one.
  if (!out.profile.onboarded && theirs.profile.onboarded) {
    out.profile = { ...out.profile, ...theirs.profile };
    for (const f of ['retention', 'reviewSize', 'confidence', 'warmup']) out.settings[f] = theirs.settings[f];
    summary.profile = true;
  } else {
    out.profile.interests = Array.from(new Set([...(out.profile.interests || []), ...theirs.profile.interests])).slice(0, 30);
  }

  summary.changed = JSON.stringify(out) !== before;
  return { state: out, summary };
}

/** The headline facts of a state document, for showing what a snapshot holds. */
export function describe(state) {
  const lessons = Object.values(state.lessons).filter((rec) => rec.done > 0).length;
  const days = Object.keys(state.days).filter((key) => state.days[key].xp > 0).sort();
  return {
    name: state.profile.name || '',
    lessons,
    cards: Object.keys(state.cards).length,
    xp: state.xp,
    level: levelInfo(state.xp).level,
    lastDay: days.length ? days[days.length - 1] : null,
    empty: lessons === 0 && state.xp === 0 && Object.keys(state.cards).length === 0 && !state.rotation?.updatedAt,
  };
}
