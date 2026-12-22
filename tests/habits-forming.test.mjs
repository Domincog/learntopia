// Independent checks of "Habits and Motivation", lessons 1 to 4 (why-we-delay, now-and-later, how-habits-form,
// make-it-easy).
//
// 1. A second, separately typed table of the key numbers (each with its source) is compared with the tables in
//    content/courses/habits/helpers-forming.js, and the numbers are looked for in the text the learner reads.
// 2. Every generated question is re-solved from its own wording with this file's own keyword tables.
// 3. Every interact step is fed the states its widget can reach, built here from the stated model, and must
//    accept exactly those that satisfy the instruction.
// 4. Care: the course's note, no question about the learner's own data, no score or label, the sober tone on
//    the steps about smoking and dependence, and every study named in a lesson present in the study table.
// 5. Unit tests of the discount-curve widget's logic.
//
//   node --test tests/habits-forming.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/habits/course.js';
import * as H from '../content/courses/habits/helpers-forming.js';
import { worth, crossing, preference, view, describe, examples } from '../src/widgets/discount-curve.js';

const SEEDS = 200;
const LESSONS = ['why-we-delay', 'now-and-later', 'how-habits-form', 'make-it-easy'];
/** Every generated step. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  'why-we-delay': ['sort-cases', 'which-task'],
  'now-and-later': ['spot-reversal', 'sort-structures', 'spot-bias', 'spot-device'],
  'how-habits-form': ['loop-parts'],
  'make-it-easy': ['sort-room', 'repair-plan'],
};
/** Every interact step. */
const INTERACTS = { 'why-we-delay': [], 'now-and-later': ['find-crossing'], 'how-habits-form': ['curve'], 'make-it-easy': [] };
const tested = new Set();
const checked = new Set();

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/habits/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'habits', id);
}

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const fixed = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} expected ${b}, got ${a}`);
/** The one entry of a keyword table that a text matches. */
const classify = (table, text, what) => {
  const hits = Object.keys(table).filter((k) => table[k].test(text));
  assert.equal(hits.length, 1, `${what}: expected exactly one match, got [${hits.join(', ')}] for: ${text}`);
  return hits[0];
};
const isGraded = (s) => !['info', 'reflect'].includes(s.type) && s.mode !== 'predict' && s.graded !== false;

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'expr', 'mode', 'kind', 'tone', 'xLabelKey']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
/** A lesson's steps as the learner meets them (generated steps with one seed), plus recap and next. */
const resolved = (lesson, seed = 1) => lessons[lesson].steps.map((s) => resolveStep(s, makeRng(seed), s.id));
const lessonText = (lesson, seed = 1) => flat([...resolved(lesson, seed).flatMap(visible), ...(lessons[lesson].recap || []), lessons[lesson].next || ''].join(' '));

/** Run a generated step with many seeds and hand each concrete step to `verify`. */
function eachVariant(lesson, id, verify, n = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < n; k++) {
    const seed = 9001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    const text = flat(s.text);
    texts.add(text + JSON.stringify(s.items || s.options || ''));
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object/.test(str), `stray value in: ${str}`);
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, 'exactly one correct option');
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, 'no duplicate options');
        for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 15, `"${o.text}" says why it is wrong`);
      }
      assert.ok(flat(s.explain).length > 20, 'has an explanation');
      verify(s, text);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  return texts.size;
}
const correctText = (s) => flat(s.options.find((o) => o.correct).text);
const itemsOf = (s) => s.items.map((it) => (Array.isArray(it) ? { text: it[0], bucket: it[1] } : it));

/* ------------------------------------------------------- 1. double entry */

// Typed in from the sources, independently of helpers-forming.js.
const FACTS = {
  steel: { students: [80, 95], sayTheyDo: 75, problem: 50, adults: [15, 20], year: 2007 },   // Steel 2007, Psychological Bulletin 133
  kirby: { switched: 34, of: 36, year: 1995 },                                                // Kirby & Herrnstein 1995, abstract
  snacks: { people: 200, fruitAhead: 99, toJunk: 70, toFruit: 5, year: 1998 },                // Read & van Leeuwen 1998, Table 1
  seed: { clients: 1777, offered: 710, opened: 202, takeUp: 28, growth: 80, year: 2006 },     // Ashraf, Karlan & Yin 2006; J-PAL summary
  cares: { smokers: 2000, takeUp: 11, points: 3, year: 2010 },                                // Giné, Karlan & Zinman 2010
  bundle: { people: 226, more: 51, pay: 61, year: 2014 },                                     // Milkman, Minson & Volpp 2014
  popcorn: { cinema: 98, room: 60, staleDays: 7, year: 2011 },                                // Neal, Wood, Wu & Kurlander 2011, Study 1
  diary: { people: [70, 209], share: [35, 43], year: 2002 },                                  // Wood, Quinn & Kashy 2002
  lally: { volunteers: 96, analysed: 82, fitted: 39, median: 66, range: [18, 254], weeks: 12, year: 2010 },
  review: { studies: 20, people: 2601, medians: [59, 66], means: [106, 154], range: [4, 335], year: 2024 },   // Singh et al. 2024
  maltz: { days: 21, year: 1960 },
  transfer: { students: 115, year: 2005 },                                                    // Wood, Tam & Witt 2005
  donors: {                                                                                   // Johnson & Goldstein 2003, figure
    optIn: { Denmark: 4.25, Germany: 12, 'United Kingdom': 17.17, Netherlands: 27.5 },
    optOut: { Sweden: 85.9, Belgium: 98, Poland: 99.5, Portugal: 99.64, France: 99.91, Hungary: 99.97, Austria: 99.98 },
    experiment: { people: 161, optIn: 42, optOut: 82, neutral: 79 }, donationGain: 16, year: 2003,
  },
  pension: { rise: 48, year: 2001 },                                                          // Madrian & Shea 2001, as quoted by Choi et al.
  nudges: { studies: 200, years: [2022, 2022] },                                              // Mertens et al. 2022; Maier et al. 2022
  ifThen: { studies: 94, people: 8000, later: 642, gym: 877, years: [2006, 2024, 2018] },   // Gollwitzer & Sheeran 2006; Sheeran et al. 2024; Carrera et al. 2018
};
// First author and year of every study a lesson may name, typed separately from the helper.
const STUDY_YEARS = {
  steel2007: ['Steel', 2007], sirois2013: ['Sirois', 2013], tice2001: ['Tice', 2001], pronin2008: ['Pronin', 2008],
  ariely2002: ['Ariely', 2002], hyndman2026: ['Hyndman', 2026], kirby1995: ['Kirby', 1995], read1998: ['Read', 1998],
  read1999: ['Read', 1999], zauberman2005: ['Zauberman', 2005], ashraf2006: ['Ashraf', 2006], gine2010: ['Giné', 2010],
  milkman2014: ['Milkman', 2014], neal2011: ['Neal', 2011], wood2002: ['Wood', 2002], lally2010: ['Lally', 2010],
  singh2024: ['Singh', 2024], buyalskaya2023: ['Buyalskaya', 2023], maltz1960: ['Maltz', 1960], wood2005: ['Wood', 2005],
  johnson2003: ['Johnson', 2003], madrian2001: ['Madrian', 2001], mertens2022: ['Mertens', 2022], maier2022: ['Maier', 2022],
  gollwitzer2006: ['Gollwitzer', 2006], sheeran2024: ['Sheeran', 2024],
  quinn2010: ['Quinn', 2010], dallacker2024: ['Dallacker', 2024], choi2024: ['Choi', 2024], carrera2018: ['Carrera', 2018],
};
// Which studies each lesson is expected to name (by citation), typed from the syllabus.
const NAMED = {
  'why-we-delay': ['steel2007', 'sirois2013', 'tice2001', 'pronin2008', 'hyndman2026'],
  'now-and-later': ['kirby1995', 'read1998', 'read1999', 'zauberman2005', 'ashraf2006', 'gine2010', 'milkman2014'],
  'how-habits-form': ['neal2011', 'wood2002', 'lally2010', 'singh2024', 'buyalskaya2023', 'wood2005', 'quinn2010'],
  'make-it-easy': ['johnson2003', 'dallacker2024', 'madrian2001', 'choi2024', 'mertens2022', 'maier2022', 'gollwitzer2006', 'sheeran2024', 'carrera2018'],
};

test('the helper\'s numbers agree with a second table typed from the sources', () => {
  const F = H.FACTS;
  assert.deepEqual(F.studentsWhoDelay, FACTS.steel.students);
  assert.equal(F.studentsWhoSaySo, FACTS.steel.sayTheyDo);
  assert.equal(F.studentsProblem, FACTS.steel.problem);
  assert.deepEqual(F.adultsChronic, FACTS.steel.adults);
  assert.deepEqual([F.kirbySwitched, F.kirbyAll], [FACTS.kirby.switched, FACTS.kirby.of]);
  assert.deepEqual([F.snackPeople, F.snackFruitFirst, F.snackSwitchedToJunk, F.snackSwitchedToFruit], [FACTS.snacks.people, FACTS.snacks.fruitAhead, FACTS.snacks.toJunk, FACTS.snacks.toFruit]);
  assert.deepEqual([F.seedClients, F.seedOffered, F.seedOpened, F.seedTakeUp, F.seedSavings], [FACTS.seed.clients, FACTS.seed.offered, FACTS.seed.opened, FACTS.seed.takeUp, FACTS.seed.growth]);
  assert.equal(Math.round((100 * FACTS.seed.opened) / FACTS.seed.offered), FACTS.seed.takeUp, '202 of 710 is 28 in every 100');
  assert.equal(Math.round((10 * FACTS.snacks.toJunk) / FACTS.snacks.fruitAhead), 7, '70 of 99 is about 7 in 10');
  assert.deepEqual([F.caresSmokers, F.caresTakeUp, F.caresPoints], [FACTS.cares.smokers, FACTS.cares.takeUp, FACTS.cares.points]);
  assert.equal(F.caresFailedShare, 'two thirds');
  assert.deepEqual([F.bundlePeople, F.bundleMore, F.bundlePay], [FACTS.bundle.people, FACTS.bundle.more, FACTS.bundle.pay]);
  assert.deepEqual([F.popcornCinema, F.popcornRoom, F.popcornStaleDays], [FACTS.popcorn.cinema, FACTS.popcorn.room, FACTS.popcorn.staleDays]);
  assert.deepEqual(F.diaryPeople, FACTS.diary.people);
  assert.deepEqual(F.diaryShare, FACTS.diary.share);
  assert.deepEqual([F.habitVolunteers, F.habitAnalysed, F.habitFitted, F.habitMedian, F.habitWeeks], [FACTS.lally.volunteers, FACTS.lally.analysed, FACTS.lally.fitted, FACTS.lally.median, FACTS.lally.weeks]);
  assert.deepEqual(F.habitRange, FACTS.lally.range);
  assert.deepEqual([F.reviewStudies, F.reviewPeople], [FACTS.review.studies, FACTS.review.people]);
  assert.deepEqual(F.reviewMedians, FACTS.review.medians);
  assert.deepEqual(F.reviewMeans, FACTS.review.means);
  assert.deepEqual(F.reviewRange, FACTS.review.range);
  assert.deepEqual([F.mythDays, F.mythYear], [FACTS.maltz.days, FACTS.maltz.year]);
  assert.equal(F.transferStudents, FACTS.transfer.students);
  assert.deepEqual(Object.fromEntries(F.donorOptIn), FACTS.donors.optIn);
  assert.deepEqual(Object.fromEntries(F.donorOptOut), FACTS.donors.optOut);
  assert.deepEqual(F.donorExperiment, FACTS.donors.experiment);
  assert.equal(F.donationGain, FACTS.donors.donationGain);
  assert.equal(F.pensionRisePoints, FACTS.pension.rise);
  assert.equal(F.nudgeStudies, FACTS.nudges.studies);
  assert.deepEqual([F.ifThenStudies, F.ifThenPeople, F.ifThenLaterTests, F.gymPlanners], [FACTS.ifThen.studies, FACTS.ifThen.people, FACTS.ifThen.later, FACTS.ifThen.gym]);
  // every opt-in country lies below every opt-out country, as the lesson says
  assert.ok(Math.max(...Object.values(FACTS.donors.optIn)) < 30 && Math.min(...Object.values(FACTS.donors.optOut)) > 85);
});

test('the study table is complete: authors, year, source, sample, finding and replication status for every row', () => {
  assert.deepEqual(Object.keys(H.STUDIES).sort(), Object.keys(STUDY_YEARS).sort(), 'the same studies in both tables');
  for (const [id, [first, year]] of Object.entries(STUDY_YEARS)) {
    const row = H.STUDIES[id];
    assert.equal(row.year, year, `${id}: year`);
    assert.ok(row.authors.includes(first), `${id}: first author ${first}`);
    assert.ok(row.cite.includes(String(year)), `${id}: the citation gives the year`);
    for (const field of ['authors', 'cite', 'source', 'sample', 'finding', 'status', 'checked']) {
      assert.ok(typeof row[field] === 'string' && row[field].length >= (field === 'authors' || field === 'cite' ? 6 : 20), `${id}: ${field} is filled in`);
    }
  }
  // the retracted paper is marked as such and is never offered to a lesson under its authors' names
  assert.match(H.STUDIES.ariely2002.status, /^RETRACTED/);
  assert.match(H.STUDIES.ariely2002.source, /RETRACTED/);
  assert.ok(!/Ariely/.test(H.STUDIES.ariely2002.cite));
});

test('the numbers a lesson states are the sourced ones', () => {
  const has = (lesson, ...needles) => { const text = lessonText(lesson); for (const n of needles) assert.ok(text.includes(n), `${lesson} states "${n}"`); };
  has('why-we-delay', '15 to 20 in every 100', '80% to 95%', 'about half', 'eight studies');
  has('now-and-later', '34 of the 36', '99 of the 200', '7 in every 10', '28 in every 100**',
    '11 in every 100', '3 more in every 100', 'two thirds', '226 students and staff', '51% more', '61 in every 100');
  has('how-habits-form', '98 people', '60 more people', '35 in every 100', '43 in every 100', '70 students', '209 students', '96 volunteers',
    '82 people', '**39**', 'from 18 to 254 days', '66 days', '12 weeks', 'self-help book of 1960', '20 studies', '2,601 people', '4 to 335 days', '115 students');
  has('make-it-easy', '12 in every 100', '99.98 in every 100', '16% higher', '161 people', '42 in every 100', '82 in every 100',
    '48 in every 100', 'more than 200 studies', '94 studies', '8,000 people', '642 tests', '877 gym members');
  // "per cent" is explained where the course first uses the sign
  assert.match(lessonText('why-we-delay'), /"per cent" means "in every hundred"/);
});

/* ------------------------------------------------------- 2. structure */

test('the four lessons are the first four of the course, in order, and well formed', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(0, 4), LESSONS);
  for (const id of LESSONS) {
    const L = lessons[id];
    assert.equal(L.id, id);
    assert.ok(L.steps.length >= 12 && L.steps.length <= 18, `${id}: ${L.steps.length} steps`);
    assert.equal(new Set(L.steps.map((s) => s.id)).size, L.steps.length, `${id}: step ids are unique`);
    // never three info screens in a row
    for (let i = 2; i < L.steps.length; i++) assert.ok(!(L.steps[i].type === 'info' && L.steps[i - 1].type === 'info' && L.steps[i - 2].type === 'info'), `${id}: three info screens in a row at ${L.steps[i].id}`);
    // a teaching screen before every graded step
    const firstInfo = L.steps.findIndex((s) => s.type === 'info');
    L.steps.forEach((s, i) => { if (isGraded(s)) assert.ok(firstInfo >= 0 && firstInfo < i, `${id}/${s.id}: a teaching screen comes first`); });
    // at least two steps where the learner does something other than pick an option
    const doing = L.steps.filter((s) => ['bucket', 'order', 'match', 'fill', 'interact', 'slider', 'numeric', 'short'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.length} doing steps`);
    // review steps: two to four, graded, with an id and an explanation, and able to stand alone
    const review = L.steps.filter((s) => s.review);
    assert.ok(review.length >= 2 && review.length <= 4, `${id}: ${review.length} review steps`);
    for (const s of review) {
      const r = resolveStep(s, makeRng(5), s.id);
      assert.ok(isGraded(s) && !/^s\d+$/.test(s.id), `${id}/${s.id}: review steps are graded and named`);
      assert.ok(flat(r.explain).length > 20, `${id}/${s.id}: review step explains`);
      assert.ok(!/as (we|you) (just )?saw|above|earlier step|the chart|the diagram/i.test(flat(r.text)), `${id}/${s.id}: stands alone`);
    }
    assert.equal(L.steps[L.steps.length - 1].type, 'reflect', `${id}: ends on a reflection`);
    assert.ok(L.recap.length >= 3 && L.recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    assert.ok(/^Next: /.test(L.next) && L.next.length > 40, `${id}: a next line`);
  }
});

test('every fixed graded step can be answered and explains itself', () => {
  for (const id of LESSONS) {
    for (const s of resolved(id)) {
      if (s.type === 'info') continue;
      assert.ok(flat(s.explain || s.model || '').length > 20, `${id}/${s.id}: explains`);
      if (s.type === 'choice' && s.mode !== 'predict') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, `${id}/${s.id}: one correct option`);
        for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 15, `${id}/${s.id}: "${o.text}" says why it is wrong`);
      }
      if (s.type === 'choice' && s.mode === 'predict' && !s.options.some((o) => o.correct)) assert.equal(s.graded, false, `${id}/${s.id}: a poll is not graded`);
    }
  }
  // the order steps are stored in the right order
  assert.match(fixed('why-we-delay', 'loop-order').items[0], /knot of doubt/);
  assert.match(fixed('why-we-delay', 'loop-order').items[4], /Thursday night/);
  // four evenings: the steps before the drawing grow, and only the last asks for a big action as well
  const evenings = fixed('make-it-easy', 'order-sizes').items;
  const before = evenings.map((t) => [/take it out/, /fetch a chair/, /lift the box down/, /find a pencil/].filter((re) => re.test(t)).length);
  const minutes = evenings.map((t) => (/one small thing$/.test(t) ? 1 : /for an hour$/.test(t) ? 60 : NaN));
  assert.deepEqual(before, [0, 2, 3, 3]);
  assert.deepEqual(minutes, [1, 1, 1, 60]);
  // the plan the learner builds: one starred piece per gap, and it is the concrete one
  const template = fixed('make-it-easy', 'build-plan').template;
  const gaps = [...template.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].split('|'));
  assert.equal(gaps.length, 3);
  for (const gap of gaps) assert.equal(gap.filter((o) => o.startsWith('*')).length, 1);
  const pieces = gaps.map((gap) => gap.find((o) => o.startsWith('*')).slice(1));
  assert.deepEqual(pieces, ['put a glass by my plate', 'sit down to breakfast', 'drink that glass first']);
  // the example on the teaching screen is a different plan, so the pieces cannot be copied from it
  assert.ok(!/breakfast|glass|water/.test(flat(fixed('make-it-easy', 'teach-if-then').text)));
  // the two opening guesses with a slider
  assert.equal(fixed('why-we-delay', 'how-common').answer, 20);
  assert.ok(Math.abs(fixed('how-habits-form', 'how-much').answer - FACTS.diary.share[0]) <= 10 && Math.abs(fixed('how-habits-form', 'how-much').answer - FACTS.diary.share[1]) <= 10);
  assert.ok(Math.abs(fixed('make-it-easy', 'hook').answer - FACTS.donors.optOut.Austria) <= 5);
  // matching: the four evidence words and the five kinds of cue
  const KINDS = { place: /corner of the kitchen/, time: /o'clock/, action: /Having just finished/, feeling: /boredom/, people: /colleague/ };
  const LABELS = { place: /^A place$/, time: /^A time$/, action: /^The action just before$/, feeling: /^A feeling$/, people: /^Other people$/ };
  for (const [left, right] of fixed('how-habits-form', 'cue-kinds').pairs) assert.equal(classify(LABELS, left, 'kind of cue'), classify(KINDS, right, 'cue example'));
  const WORDS = { Experiment: /sends some members a message and measures/, 'Random assignment': /coin toss decides/, 'Control group': /get no message/, Replication: /whole test again/ };
  const words = fixed('why-we-delay', 'evidence-words').pairs;
  assert.equal(words.length, 4);
  for (const [left, right] of words) assert.equal(classify(WORDS, right, 'evidence word'), left);
  // Elif's evening: two ideas in each of three groups
  const BREAK = { 0: /Turns the sofa|armchair in the other room/, 1: /book on the sofa|read one page/, 2: /tries not to|be stronger/ };
  const elif = itemsOf(fixed('how-habits-form', 'sort-break'));
  assert.equal(elif.length, 6);
  for (const it of elif) assert.equal(Number(classify(BREAK, it.text, 'way of dropping a habit')), it.bucket);
});

/* ------------------------------------------------------- 3. generated steps, solved again */

test('why-we-delay/sort-cases: procrastination needs a chosen delay, an intention and an expected cost', () => {
  const n = eachVariant('why-we-delay', 'sort-cases', (s) => {
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    assert.deepEqual(s.buckets, ['Procrastination', 'Not procrastination']);
    let yes = 0;
    for (const it of items) {
      const intends = /\b(means to|planned to|has meant to|wants to|intends to)\b/.test(it.text);
      const expectsCost = /\b(knows|expects)\b/.test(it.text) && !/price drops/.test(it.text);
      const involuntary = /\bcannot\b/.test(it.text);
      const is = intends && expectsCost && !involuntary;
      assert.equal(it.bucket, is ? 0 : 1, it.text);
      if (!is) assert.ok(it.why && /not|no longer|better off/.test(it.why), `says which part is missing: ${it.text}`);
      yes += is ? 1 : 0;
    }
    assert.equal(yes, 3, 'three of each');
  });
  assert.ok(n >= 50, `varied enough (${n})`);
});

test('why-we-delay/which-task: the task most at risk is unpleasant and far off, not merely unpleasant', () => {
  const n = eachVariant('why-we-delay', 'which-task', (s) => {
    assert.equal(s.options.length, 3);
    let nastyButNear = 0;
    for (const o of s.options) {
      const unpleasant = /\b(dull|dreads|boring|unpleasant|dislikes|smelly|awkward)\b/.test(o.text);
      const farOff = /\b(weeks|months)\b/.test(o.text);
      assert.equal(!!o.correct, unpleasant && farOff, o.text);
      if (!o.correct) assert.ok(!farOff, `nothing far off about it: ${o.text}`);
      if (!o.correct && unpleasant) { nastyButNear += 1; assert.match(o.text, /\b(tonight|today|this evening|by noon)\b/, 'unpleasant, but due today'); }
    }
    assert.equal(nastyButNear, 1, 'one of the others is unpleasant too, so the deadline has to be weighed');
  });
  assert.equal(n, 4);
});

test('now-and-later/spot-reversal: the one person who chooses differently from far off and from close up', () => {
  const REVERSES = /\b(Sami|Lena|Dev|Halima)\b/;
  const STEADY = /\b(Noor|Kwame|Rosa|Pavel|Greta)\b/;
  const n = eachVariant('now-and-later', 'spot-reversal', (s) => {
    assert.equal(s.options.length, 4);
    for (const o of s.options) {
      assert.ok(REVERSES.test(o.text) !== STEADY.test(o.text), `one of this file's names: ${o.text}`);
      assert.equal(!!o.correct, REVERSES.test(o.text), o.text);
      // where money is named, read the picks: a reversal has two different picks from two offers
      const picks = [...o.text.matchAll(/(?:picks|takes) the \\\$(\d+)/g)].map((m) => Number(m[1]));
      if (picks.length === 2) assert.equal(picks[0] !== picks[1], !!o.correct, `picks ${picks.join(' and ')}`);
    }
  });
  assert.ok(n >= 30, `varied enough (${n})`);
});

test('now-and-later/sort-structures: what comes now, the effort or the pleasure', () => {
  const NOW = {
    0: /\b(run before work|Revising|pension|Practising scales|long form)\b/,
    1: /\b(one more episode|on credit|snooze|weekend away|washing-up)\b/,
  };
  const n = eachVariant('now-and-later', 'sort-structures', (s) => {
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    assert.deepEqual(s.buckets, ['Effort now, benefit later', 'Pleasure now, cost later']);
    for (const it of items) assert.equal(Number(classify(NOW, it.text, 'structure')), it.bucket, it.text);
    assert.equal(items.filter((it) => it.bucket === 0).length, 3);
  });
  assert.ok(n >= 50, `varied enough (${n})`);
});

test('now-and-later/spot-bias: going by the snack study, an early choice helps only if it still holds on the day', () => {
  // each way of asking, read from its wording: when the choice is made, and whether it binds
  const WAYS = { early: /^A week ahead, and then the choice stands$/, open: /^A week ahead, and anyone may still change/, late: /^On the day/, same: /^It makes no difference/ };
  // of the people in the study, how many end up with fruit: those who chose it early, less those who switched when they could
  const early = FACTS.snacks.fruitAhead;
  const afterChange = FACTS.snacks.fruitAhead - FACTS.snacks.toJunk + FACTS.snacks.toFruit;
  assert.ok(early > 2 * afterChange, 'a choice that stands keeps far more fruit than one that can be changed');
  assert.equal(Math.round((2 * early) / FACTS.snacks.people), 1, '99 of 200 is about half');
  const n = eachVariant('now-and-later', 'spot-bias', (s, text) => {
    assert.match(text, /about half of the people .* asked for fruit/);
    assert.match(text, /7 in every 10 of those switched/);
    assert.match(text, /\bwants (?:its|more) .*\. \*\*Going by that study, when should it ask people to choose\?/);
    assert.deepEqual(s.options.map((o) => classify(WAYS, o.text, 'way of asking')).sort(), Object.keys(WAYS).sort());
    assert.equal(classify(WAYS, correctText(s), 'way of asking'), 'early');
  });
  assert.ok(n >= 6, `varied enough (${n})`);
});

test('now-and-later/spot-device: something done earlier that changes the later choice, with no money staked', () => {
  const BINDS = /\b(Sara|Emil|Yuki|Amal)\b/;
  const LEAVES_OPEN = /\b(Jonas|Wanjiru|Felix|Dora|Tomasz)\b/;
  const n = eachVariant('now-and-later', 'spot-device', (s) => {
    assert.equal(s.options.length, 4);
    for (const o of s.options) {
      assert.ok(BINDS.test(o.text) !== LEAVES_OPEN.test(o.text), `one of this file's names: ${o.text}`);
      assert.equal(!!o.correct, BINDS.test(o.text), o.text);
      assert.ok(!/\b(bets?|stakes?|forfeit|fine)\b/i.test(o.text), `no device that stakes money: ${o.text}`);
    }
  });
  assert.ok(n >= 30, `varied enough (${n})`);
});

test('how-habits-form/loop-parts: cue, action and reward of five small habits', () => {
  const PARTS = {
    Rahel: { cue: /kettle/, action: /Stretching/, reward: /looser/ },
    Marek: { cue: /bus/, action: /exercise/, reward: /tune/ },
    Imani: { cue: /plate/, action: /Wiping/, reward: /clear table/ },
    Jo: { cue: /alarm/, action: /Laying out/, reward: /seeing them ready/ },
    Chen: { cue: /restless/, action: /Watering/, reward: /refreshed/ },
  };
  const seen = new Set();
  const n = eachVariant('how-habits-form', 'loop-parts', (s, text) => {
    const who = classify(Object.fromEntries(Object.keys(PARTS).map((name) => [name, new RegExp(`\\b${name}\\b`)])), text, 'person');
    const asked = /Which is the (cue|action|reward)\?/.exec(text)[1];
    seen.add(`${who}/${asked}`);
    assert.equal(s.options.length, 3);
    for (const o of s.options) {
      const part = classify(PARTS[who], o.text, `part of ${who}'s habit`);
      assert.equal(!!o.correct, part === asked, `${o.text} is the ${part}`);
      if (!o.correct) assert.ok(o.why.includes(`the ${part}`) && o.why.includes(`the ${asked}`), 'the feedback names both parts');
    }
    // the cue comes before the action in the story, and the reward after it
    const story = text.slice(text.indexOf('follows.') + 8, text.indexOf('Which is'));
    assert.ok(PARTS[who].cue.test(story) || /kettle|bus|plate|alarm|restless/.test(story));
  });
  assert.equal(n, 15);
  assert.equal(seen.size, 15, 'every person with every part');
});

test('make-it-easy/sort-room: what each change does to the first step', () => {
  const EFFECT = {
    0: /\b(guitar stands|music book|tuner)\b/,
    1: /\b(console is unplugged|controller lives|logs out)\b/,
    2: /\b(poster|promises himself|reads about)\b/,
  };
  const n = eachVariant('make-it-easy', 'sort-room', (s) => {
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    assert.deepEqual(s.buckets, ['Makes practising easier to start', 'Makes gaming harder to start', 'Changes the effort of neither']);
    for (const it of items) {
      assert.equal(Number(classify(EFFECT, it.text, 'effect on the first step')), it.bucket, it.text);
      if (it.bucket === 2) assert.ok(it.why && it.why.length > 20, `says why nothing changes: ${it.text}`);
    }
    for (const b of [0, 1, 2]) assert.equal(items.filter((it) => it.bucket === b).length, 2);
  });
  assert.ok(n >= 50, `varied enough (${n})`);
});

test('make-it-easy/repair-plan: the fault of each if-then plan, found from its wording', () => {
  const LABEL = { cue: /^The cue is vague/, action: /^The action is too big/, place: /^The action cannot be done where/, none: /^Nothing/ };
  const faults = new Set();
  const n = eachVariant('make-it-easy', 'repair-plan', (s, text) => {
    const plan = /writes this plan: "([^"]+)"/.exec(text)[1];
    const m = /^(?:If|When) (.+?), (?:then )?I will (.+)\.$/.exec(plan);
    assert.ok(m, `the plan has the if-then form: ${plan}`);
    const [, cue, action] = m;
    const vagueCue = /free time|feel motivated|get round to it/.test(cue);
    const bigAction = /get fit|whole piece|entire flat/.test(action);
    const wrongPlace = (/train/.test(cue) && /piano/.test(action)) || (/shower/.test(cue) && /write/.test(action));
    assert.ok(vagueCue + bigAction + wrongPlace <= 1, 'at most one fault');
    const fault = vagueCue ? 'cue' : bigAction ? 'action' : wrongPlace ? 'place' : 'none';
    faults.add(fault);
    assert.equal(s.options.length, 4);
    assert.equal(classify(LABEL, correctText(s), 'fault'), fault, plan);
    assert.deepEqual(s.options.map((o) => classify(LABEL, o.text, 'option')), ['cue', 'action', 'place', 'none'], 'the options keep their order');
    if (fault === 'none') assert.match(flat(s.explain), /sound/);
  });
  assert.equal(n, 10);
  assert.deepEqual([...faults].sort(), ['action', 'cue', 'none', 'place']);
});

/* ------------------------------------------------------- 4. the steps the learner answers by doing */

// The teaching model, written out again here: a reward of A that is D days away feels worth A / (1 + D/100).
const felt = (amount, days) => amount / (1 + days / 100);

test('now-and-later: the model behind the curve says what the lesson says', () => {
  const text = flat(fixed('now-and-later', 'teach-discounting').text);
  near(felt(60, 100), 30, 1e-9, 'a wait of 100 days halves the value:');
  assert.match(text, /a wait of 100 days halves the value/);
  assert.equal(Math.round(60 - felt(60, 30)), 14, 'the first 30 days take off about $14');
  assert.match(text, /first 30 days of waiting take off about \\\$14/);
  assert.ok(felt(60, 360) - felt(60, 390) < 1, 'the 30 days from 360 to 390 take off less than $1');
  assert.match(text, /take off less than \\\$1\b/);
  const plot = fixed('now-and-later', 'teach-discounting').figures[0];
  assert.equal(plot.fns[0].expr.replace(/\s/g, ''), '60/(1+0.01*x)');
  assert.equal(H.K, 0.01);
  near(H.feltWorth(60, 30), felt(60, 30));
  // the two polls of the lesson, in the same model: the $50 wins today, the $60 wins a year out
  assert.ok(felt(50, 0) > felt(60, 30) && felt(50, 360) < felt(60, 390));
});

test('now-and-later/find-crossing: only the day on which the two rewards are level is accepted, after the swap has been seen', () => {
  const step = fixed('now-and-later', 'find-crossing');
  checked.add('now-and-later/find-crossing');
  const { soon, late, k, step: stride } = step.widget;
  assert.deepEqual([soon.amount, soon.day, late.amount, late.day, k, stride], [500, 90, 600, 120, 0.01, 5]);
  const stateAt = (today, seen) => {
    const a = felt(soon.amount, soon.day - today);
    const b = felt(late.amount, late.day - today);
    const prefers = Math.abs(a - b) < 0.005 ? 'equal' : a > b ? 'soon' : 'late';
    return { today, soon: a, late: b, prefers, seen, swapped: seen.includes('late') && seen.includes('soon') };
  };
  const accepted = [];
  for (let today = 0; today <= soon.day; today += stride) {
    const full = step.check(stateAt(today, ['late', 'equal', 'soon']));
    if (full === true) accepted.push(today);
    else assert.ok(typeof full === 'string' && full.includes(`day ${today}`), `day ${today} gets feedback that names the day`);
    // whole dollars shown on neighbouring days never tie except on the day itself
    const s = stateAt(today, []);
    assert.equal(Math.round(s.soon) === Math.round(s.late), today === 40, `rounded values on day ${today}`);
    // before the swap has been seen, nothing is accepted
    assert.notEqual(step.check(stateAt(today, ['late'])), true);
  }
  assert.deepEqual(accepted, [40]);
  assert.match(step.check(stateAt(40, ['late', 'equal'])), /day 90/);
  assert.match(step.check(stateAt(20, ['late'])), /still feels worth more/);
  assert.match(step.check(stateAt(60, ['late', 'soon'])), /already ahead/);
  // the solution the player shows, run through the widget's own logic
  const shown = { ...view(soon, late, k, step.solution.today), seen: step.solution.seen, swapped: true };
  assert.equal(step.check(shown), true);
  assert.equal(Math.round(felt(500, 50)), 333);
  assert.match(flat(step.explain), /day 40\*\* both feel worth about \\\$333/);
});

test('how-habits-form/curve: day 21 is below half-way exactly when the action takes about 94 days or more to level off', () => {
  const step = fixed('how-habits-form', 'curve');
  checked.add('how-habits-form/curve');
  const d = step.widget.params.d;
  assert.deepEqual([d.min, d.max, d.value], [FACTS.lally.range[0], FACTS.lally.range[1], FACTS.lally.range[0]]);
  assert.equal(step.widget.fns[0].expr.replace(/\s/g, ''), '100*(1-exp(-3*x/d))');
  assert.equal(step.widget.points[0].x, FACTS.maltz.days);
  const model = (day, days) => 100 * (1 - Math.E ** ((-3 * day) / days));
  near(model(66, 66), 95, 0.05, 'the curve reaches 95% of its ceiling after d days:');
  const passing = [];
  for (let days = d.min; days <= d.max; days += d.step) {
    const shown = Math.round(model(21, days));
    const result = step.check({ d: days });
    assert.equal(result === true, shown < 50, `${days} days: readout ${shown}%`);
    if (result === true) passing.push(days); else assert.ok(result.includes(`${shown}%`), 'the feedback quotes the readout');
  }
  assert.equal(passing[0], 94);
  assert.equal(passing[passing.length - 1], d.max);
  assert.equal(step.check(step.solution), true);
  // the three figures in the explanation
  const explain = flat(step.explain);
  for (const days of [18, 66, 254]) assert.ok(explain.includes(`about ${Math.round(model(21, days))}%`), `day 21 for ${days} days`);
  near(H.automaticity(21, 66), model(21, 66));
});

/* ------------------------------------------------------- 5. care */

// The course's note, typed from the course brief.
const NOTE = '> **A note before we start.** This course is general education. Long-lasting difficulty getting started, concentrating or feeling any interest can be part of a treatable health condition, such as depression or ADHD. If that sounds familiar, the right person to talk to is a doctor or mental health professional, and nothing here replaces them.';

test('lesson 1 carries the care note, word for word, on its first or second step', () => {
  assert.equal(H.NOTE, NOTE);
  const first = lessons['why-we-delay'].steps.slice(0, 2).map((s) => resolveStep(s, makeRng(1), s.id));
  assert.ok(first.some((s) => s.text.includes(NOTE)), 'the note is on step 1 or 2');
  // the closing reflection points back to it in a clause
  assert.match(flat(fixed('why-we-delay', 'reflect').model), /health matter, and a doctor/);
});

test('no step asks for the learner\'s own data, and nothing scores or labels the learner', () => {
  const OWN_DATA = /\b(your|you) (own )?(weight|income|salary|savings|debts?|diet|health|sleep|phone|screen time|drinking|smoking)\b|\bhow (much|often|long|many) do you (?!think)|\bwhat do you (put off|eat|drink|spend|weigh)\b|\bdo you (smoke|drink|gamble|procrastinate)\b|\bwhat (have|did) you put off\b/i;
  const SCORE = /\byour (score|result|type|level|profile)\b|\byou (scored|are a|are an)\b|\bpoints? out of\b|\b(procrastinat\w+|self-control|willpower) (score|level|type|quiz|test)\b/i;
  for (const id of LESSONS) {
    for (const seed of [1, 2, 3]) {
      for (const s of resolved(id, seed)) {
        for (const str of visible(s)) {
          assert.ok(!OWN_DATA.test(str), `${id}/${s.id} asks for the learner's own data: ${str}`);
          assert.ok(!SCORE.test(str), `${id}/${s.id} scores or labels the learner: ${str}`);
        }
        // a reflection is about a made-up person, or it is marked personal
        if (s.type === 'reflect') assert.ok(s.personal === true || !/\byour (own )?(life|week|day|habits?|plans?)\b/i.test(flat(s.text)), `${id}/${s.id}: a reflection on the learner's life is personal`);
      }
    }
  }
  // the two choices the learner makes for themselves are polls: no right answer, not graded, nothing said about the person
  for (const id of ['poll-now', 'poll-later']) {
    const poll = fixed('now-and-later', id);
    assert.equal(poll.mode, 'predict');
    assert.ok(poll.options.every((o) => !o.correct && !o.why), `${id}: no option is right or commented on`);
    assert.equal(poll.graded, false);
  }
  assert.match(flat(fixed('now-and-later', 'poll-now').text), /no right answer, and nothing is scored or kept/);
  assert.match(flat(fixed('now-and-later', 'poll-later').explain), /no choice is the wrong one/);
});

test('steps about smoking and dependence are sober and say that dependence is a health condition with help', () => {
  const SOBER = { 'now-and-later': ['teach-stakes'], 'how-habits-form': ['teach-break'] };
  const TOPIC = /\b(smok\w+|nicotine|alcohol\w*|gambl\w+|drugs?|addict\w+|relapse|eating disorder|binge\w*)\b/i;
  for (const id of LESSONS) {
    for (const seed of [1, 2, 3]) {
      for (const s of resolved(id, seed)) {
        const text = flat(visible(s).join(' '));
        if (TOPIC.test(text)) {
          // the one graded question that looks back at the smoking study does so in a clause
          if (id === 'now-and-later' && s.id === 'stake') continue;
          assert.equal(s.tone, 'sober', `${id}/${s.id} mentions ${TOPIC.exec(text)[0]} and is sober`);
          assert.ok((SOBER[id] || []).includes(s.id), `${id}/${s.id} is one of the expected sober steps`);
          assert.match(text, /health condition/);
          assert.match(text, /Effective help exists, and a doctor is the place to start/);
        }
      }
    }
  }
  for (const [id, steps] of Object.entries(SOBER)) for (const sid of steps) assert.equal(raw(id, sid).tone, 'sober');
  assert.match(H.DEPENDENCE, /health condition, not a habit problem/);
  // nothing recommends staking money, and the lesson says so
  assert.match(flat(fixed('now-and-later', 'teach-stakes').text), /Nothing in this course recommends staking money/);
  assert.match(flat(fixed('now-and-later', 'reflect').text), /puts no money at stake/);
});

test('every study a lesson names is in the study table, and the lessons name the studies of the syllabus', () => {
  const known = new Map(Object.entries(H.STUDIES).map(([id, row]) => [row.cite, id]));
  // "Surname, Surname and Surname, 2001" or "Surname and colleagues (2010)"
  const CITATION = /((?:\p{Lu}[\p{L}'-]+)(?:(?:, | and )(?:van )?\p{Lu}[\p{L}'-]+)*(?: and colleagues)?)(?:, | \()((?:19|20)\d{2})\)?/gu;
  for (const id of LESSONS) {
    const named = new Set();
    for (const seed of [1, 2, 3, 4]) {
      for (const m of lessonText(id, seed).matchAll(CITATION)) {
        const key = `${m[1]}, ${m[2]}`;
        assert.ok(known.has(key), `${id} names "${m[0]}", which is not in the study table`);
        named.add(known.get(key));
      }
    }
    assert.deepEqual([...named].sort(), [...NAMED[id]].sort(), `${id}: the studies named`);
    for (const study of named) {
      const row = H.STUDIES[study];
      assert.ok(row.authors && row.year && row.sample && row.status, `${study} has authors, year, sample and status`);
    }
  }
  // the helper's two forms of a citation
  assert.equal(H.cite('tice2001'), 'Tice, Bratslavsky and Baumeister, 2001');
  assert.equal(H.who('tice2001'), 'Tice, Bratslavsky and Baumeister (2001)');
  assert.equal(H.grouped(1777), '1,777');
  // Maltz is named as the source of a saying, not as a study
  assert.match(lessonText('how-habits-form'), /self-help book of 1960 by a plastic surgeon, Maxwell Maltz/);
  assert.match(lessonText('how-habits-form'), /an observation, not a study/);
  // the retracted deadlines study is told as a retraction and its result is not taught
  const one = lessonText('why-we-delay');
  assert.ok(!/Ariely|Wertenbroch/.test(one));
  assert.match(one, /the journal withdrew the paper/);
  assert.match(one, /this course does not teach that result/);
});

test('each study is told with who took part and how far it can be trusted', () => {
  const told = (lesson, id, ...patterns) => { const text = flat(visible(fixed(lesson, id)).join(' ')); for (const p of patterns) assert.match(text, p, `${lesson}/${id}`); };
  told('why-we-delay', 'how-common', /people's own reports/, /older surveys in North America/);
  told('why-we-delay', 'mood-frozen', /one laboratory's result with small groups of students/, /not proven/);
  told('why-we-delay', 'teach-future-self', /four small experiments with students/, /not a settled fact/);
  told('now-and-later', 'teach-snacks', /200 employees/, /It is one study/);
  told('now-and-later', 'teach-next-month', /series of seven experiments/);
  told('now-and-later', 'teach-next-month', /people's own ratings, collected by one research group/);
  told('now-and-later', 'teach-commitment', /one experiment with one bank/, /paid nothing more into it/);
  told('now-and-later', 'teach-bundling', /After a holiday break it had gone/, /the help often fades/);
  told('how-habits-form', 'meeting-room', /Two studies from one laboratory, with students/);
  told('how-habits-form', 'how-much', /students' own/, /one university in the United States/);
  told('how-habits-form', 'teach-lally', /small study/, /volunteers' own/, /estimates that run past its 12 weeks/);
  told('how-habits-form', 'teach-break', /one study, with the students' own reports/);
  told('make-it-easy', 'teach-default', /Being counted as a donor is not the same as donating/, /five countries that switched to the second kind of rule found no rise/);
  told('make-it-easy', 'teach-friction', /one large company in the United States/, /Other companies saw the same jump in joining/, /the lasting gain in savings was small/);
  told('make-it-easy', 'teach-nudges', /Little evidence of any \*average\* effect was left/);
  told('make-it-easy', 'teach-evidence', /short and used students/, /clear signs of publication bias/, /a small effect was left/, /went no more often/);
  told('make-it-easy', 'teach-tiny', /Neither has been proved as a law/);
});

test('house style: no dashes as punctuation, no folk neuroscience, no diet talk, no withdrawn sources, no country in a graded answer', () => {
  const COUNTRY = /\b(Germany|Austria|Denmark|Sweden|Belgium|Poland|Portugal|France|Hungary|Netherlands|United Kingdom)\b/;
  for (const id of LESSONS) {
    for (const seed of [1, 2, 3]) {
      for (const s of resolved(id, seed)) {
        for (const str of visible(s)) {
          assert.ok(!/[–—]/.test(str), `${id}/${s.id}: a dash used as punctuation in: ${str}`);
          assert.ok(!/dopamine/i.test(str), `${id}/${s.id}: dopamine`);
          assert.ok(!/Wansink/i.test(str), `${id}/${s.id}: a withdrawn source`);
          assert.ok(!/\b(calories?|weight loss|lose weight|slimming|dieting)\b/i.test(str), `${id}/${s.id}: diet talk in: ${str}`);
          assert.ok(!/\b(lazy people|weak-willed|no excuses|life-changing|transform your|hack)\b/i.test(str), `${id}/${s.id}: blame or hype in: ${str}`);
        }
        if (isGraded(s)) assert.ok(!COUNTRY.test(flat(s.text) + JSON.stringify(s.options || '')), `${id}/${s.id}: a country's figure in a graded step`);
      }
    }
    for (const line of [...lessons[id].recap, lessons[id].next]) assert.ok(!/[–—]/.test(line), `${id}: a dash in the recap or next line`);
  }
  // the chart of countries names them and the period, and sits on an ungraded screen
  const chartStep = fixed('make-it-easy', 'teach-default');
  assert.equal(chartStep.type, 'info');
  const chart = chartStep.figures[0];
  assert.match(chart.alt, /eleven European countries around the year 2000/);
  assert.match(chart.caption, /Johnson and Goldstein, 2003/);
  for (const name of [...Object.keys(FACTS.donors.optIn), ...Object.keys(FACTS.donors.optOut)]) assert.ok(chart.content.includes(`>${name}<`), `${name} is on the chart`);
  // every figure has a description
  for (const id of LESSONS) for (const s of resolved(id)) for (const fig of [...(s.figures || []), ...(s.widget ? [s.widget] : [])]) assert.ok(fig.alt && fig.alt.length > 40, `${id}/${s.id}: the figure is described`);
});

/* ------------------------------------------------------- 6. the discount-curve widget */

test('discount-curve: what a delayed reward feels worth', () => {
  near(worth(60, 0, 0.01), 60);
  near(worth(60, 100, 0.01), 30);
  near(worth(60, 300, 0.01), 15);
  near(worth(60, -5, 0.01), 60, 1e-9, 'a reward that has arrived keeps its full value:');
  // steep first, then flat: the same extra month costs less the further away it is
  assert.ok(worth(60, 0, 0.01) - worth(60, 30, 0.01) > 10 * (worth(60, 360, 0.01) - worth(60, 390, 0.01)));
  for (const days of [0, 10, 45, 200]) near(worth(500, days, 0.01), felt(500, days));
});

test('discount-curve: where the two curves cross', () => {
  const soon = { amount: 500, day: 90 };
  const late = { amount: 600, day: 120 };
  assert.equal(crossing(soon, late, 0.01), 40);
  near(worth(500, 50, 0.01), worth(600, 80, 0.01));
  // brute force over every tenth of a day agrees
  let best = null;
  for (let t = 0; t <= 90; t += 0.1) { const gap = Math.abs(worth(500, 90 - t, 0.01) - worth(600, 120 - t, 0.01)); if (!best || gap < best.gap) best = { t, gap }; }
  near(best.t, 40, 0.11);
  assert.equal(crossing({ amount: 200, day: 40 }, { amount: 300, day: 60 }, 0.05), 20);
  // no crossing between day 0 and the sooner reward: too flat a curve, a reward that is not larger, or one that is not later
  assert.equal(crossing(soon, late, 0.001), null);
  assert.equal(crossing(soon, { amount: 500, day: 120 }, 0.01), null);
  assert.equal(crossing(soon, { amount: 600, day: 90 }, 0.01), null);
  assert.equal(crossing(soon, late, 0), null);
  assert.equal(crossing({ amount: 500, day: 20 }, { amount: 600, day: 50 }, 0.01), null, 'the crossing would lie before day 0');
});

test('discount-curve: which reward looks better from each day, and what the widget reports', () => {
  const soon = { amount: 500, day: 90 };
  const late = { amount: 600, day: 120 };
  for (let today = 0; today <= 90; today += 5) {
    const want = today < 40 ? 'late' : today === 40 ? 'equal' : 'soon';
    assert.equal(preference(soon, late, 0.01, today), want, `day ${today}`);
    const v = view(soon, late, 0.01, today);
    assert.deepEqual([v.today, v.prefers, v.cross], [today, want, 40]);
    near(v.soon, felt(500, 90 - today), 0.006);
    near(v.late, felt(600, 120 - today), 0.006);
  }
  assert.equal(view(soon, late, 0.01, 90).soon, 500);
  const far = describe(view(soon, late, 0.01, 0), soon, late);
  assert.equal(far, 'Seen from day 0, the $500 feels worth about $263 and the $600 about $273: the larger, later reward looks better.');
  assert.match(describe(view(soon, late, 0.01, 40), soon, late), /about \$333 and the \$600 about \$333: the two feel worth the same\.$/);
  assert.match(describe(view(soon, late, 0.01, 60), soon, late), /the smaller, sooner reward looks better\.$/);
  assert.match(describe(view(soon, late, 0.01, 60), soon, late, '€'), /the €500 feels worth about €385/);
});

test('discount-curve: the examples are complete specs, and the lesson uses the documented one', () => {
  assert.ok(examples.length >= 2);
  for (const ex of examples) {
    assert.equal(ex.spec.type, 'discount-curve');
    assert.ok(ex.title && ex.spec.alt && ex.spec.alt.length > 40);
    assert.ok(ex.spec.late.amount > ex.spec.soon.amount && ex.spec.late.day > ex.spec.soon.day);
    assert.notEqual(crossing(ex.spec.soon, ex.spec.late, ex.spec.k), null, 'the example shows a crossing');
  }
  assert.deepEqual(H.CURVE, { soon: { amount: 500, day: 90 }, late: { amount: 600, day: 120 }, step: 5 });
  assert.deepEqual([examples[0].spec.soon, examples[0].spec.late, examples[0].spec.k], [H.CURVE.soon, H.CURVE.late, H.K]);
});

/* ------------------------------------------------------- 7. nothing left out */

test('every generated step and every interact step of these lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const gen = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(gen.sort(), [...GENERATED[id]].sort(), `${id}: generated steps`);
    for (const g of gen) assert.ok(tested.has(`${id}/${g}`), `${id}/${g} was re-derived`);
    const acts = lessons[id].steps.filter((s) => s.type === 'interact').map((s) => s.id);
    assert.deepEqual(acts.sort(), [...INTERACTS[id]].sort(), `${id}: interact steps`);
    for (const a of acts) assert.ok(checked.has(`${id}/${a}`), `${id}/${a} was checked`);
  }
});
