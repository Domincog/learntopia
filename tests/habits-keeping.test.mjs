// Independent checks of "Habits and Motivation", lessons 5 to 8
// (built-to-hook, after-a-slip, willpower, goals-and-plans).
//
// 1. Structure: ids and order match course.js, step counts, a teaching screen before every graded step,
//    review steps that stand alone, recap and closing line.
// 2. A second, separately typed table of the key numbers (each with its source) is compared with the tables in
//    content/courses/habits/helpers-keeping.js, and with the sentences the lessons show.
// 3. Every generated question is re-solved from its own wording: numbers and scenarios are parsed out of the
//    text the learner sees, and the answer is worked out again here (by counting, by sorting, or from this
//    file's own keyword tables).
// 4. Every interact step is fed states built here and must accept exactly those that satisfy the instruction.
// 5. Care: no step asks for the learner's own data, nothing totals a score, tone on the sober steps, the plain
//    lines about dependence and eating, and every study a lesson names is in the study table with its authors,
//    year, sample and replication status.
// 6. Unit tests of the strategy-ladder widget's logic.
//
//   node --test tests/habits-keeping.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/habits/course.js';
import * as H from '../content/courses/habits/helpers-keeping.js';
import { DEFAULT_RUNGS, normalise, cleanPlaced, place, position, shift, summarise, describe, examples } from '../src/widgets/strategy-ladder.js';

const SEEDS = 200;
const LESSONS = ['built-to-hook', 'after-a-slip', 'willpower', 'goals-and-plans'];
/** Every generated step. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  'built-to-hook': ['sort-cues', 'which-vr', 'pick-change'],
  'after-a-slip': ['count-cost', 'sort-thoughts', 'next-step'],
  willpower: ['sort-legend', 'earliest'],
  'goals-and-plans': ['middle', 'sort-goals', 'bad-day-pick'],
};
const INTERACTS = { 'built-to-hook': ['refresh'], 'after-a-slip': ['loop'], willpower: ['place'], 'goals-and-plans': [] };
const REVIEW = {
  'built-to-hook': ['sort-cues', 'which-vr', 'why-not-cause', 'pick-change'],
  'after-a-slip': ['count-cost', 'sort-thoughts', 'next-step'],
  willpower: ['sort-legend', 'depletion-check', 'earliest'],
  'goals-and-plans': ['middle', 'sort-goals', 'bad-day-pick'],
};
/** Steps about addiction, relapse or eating problems: these must carry tone: 'sober'. */
const SOBER = {
  'built-to-hook': ['addiction-word', 'heavy-use'],
  'after-a-slip': ['milkshake', 'why-more', 'ave', 'kindness'],
  willpower: [],
  'goals-and-plans': [],
};
const tested = new Set();
const checked = new Set();

const lessons = {};
const rawLessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/habits/lessons/${id}.js`);
  rawLessons[id] = mod.default;
  lessons[id] = normalizeLesson(mod.default, 'habits', id);
}

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const fixed = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const number = (s) => Number(String(s).replace(/,/g, ''));
const grab = (re, text, msg) => { const m = re.exec(text); assert.ok(m, `${msg || 'pattern'} ${re} not found in: ${text}`); return m.slice(1); };
/** The one entry of a keyword table that a text matches. */
const classify = (table, text, what) => {
  const hits = Object.keys(table).filter((k) => table[k].test(text));
  assert.equal(hits.length, 1, `${what}: expected exactly one match, got [${hits.join(', ')}] for: ${text}`);
  return hits[0];
};

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'mode', 'kind', 'tone']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
/** All the text of a lesson that a learner can see: every step (one variant of each generated one), recap and closing line. */
function lessonText(lesson, seeds = [1, 2, 3, 4, 5, 6, 7, 8]) {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (const seed of (step.gen ? seeds : [1])) out.push(...visible(resolveStep(step, makeRng(seed), step.id)));
  }
  out.push(...rawLessons[lesson].recap, rawLessons[lesson].next);
  return out.map(flat);
}

/** Run a generated step with many seeds and hand each concrete step (and the generator's raw output) to `verify`. */
function eachVariant(lesson, id, verify, count = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < count; k++) {
    const seed = 9001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    const made = step.gen(makeRng(seed));
    const text = flat(s.text);
    texts.add(text + JSON.stringify(s.items || s.options || ''));
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object/.test(str), `stray value in: ${str}`);
      if (s.type === 'numeric') {
        const slips = (made.wrong || []).map((w) => Number(w[0]));
        const all = [s.answer, ...slips];
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.notEqual(all[i], all[j], `answer and slips must differ: ${all.join(', ')}`);
        assert.ok(Number.isInteger(s.answer) && s.answer > 0, 'a positive whole-number answer');
      }
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, 'exactly one correct option');
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, 'no duplicate options');
        for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 15, `"${o.text}" says why it is wrong`);
      }
      if (s.type === 'bucket') {
        assert.equal(new Set(s.items.map((it) => flat(it.text))).size, s.items.length, 'no duplicate items');
        for (const it of s.items) assert.ok(it.why && it.why.length > 15, `"${it.text}" has feedback`);
      }
      assert.ok(s.explain.length > 20, 'has an explanation');
      verify(s, text, made);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  return texts.size;
}
const correctText = (s) => flat(s.options.find((o) => o.correct).text);

/* ------------------------------------------------------------------ 1. structure */

test('the four lessons are lessons 5 to 8 of course.js, in order, with matching ids', () => {
  const listed = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(listed.slice(4, 8), LESSONS);
  for (const id of LESSONS) assert.equal(rawLessons[id].id, id);
});

test('each lesson has 12 to 18 steps, never three info screens in a row, a recap and a closing line', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps;
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    for (let i = 2; i < steps.length; i++) assert.ok(!(steps[i].type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}: three info screens in a row at ${steps[i].id}`);
    const recap = rawLessons[id].recap;
    assert.ok(recap.length >= 3 && recap.length <= 5, `${id}: recap of ${recap.length} lines`);
    assert.ok(rawLessons[id].next.length > 40, `${id}: closing line`);
    const last = steps[steps.length - 1];
    assert.ok(last.type === 'reflect' || last.graded, `${id}: ends with a reflection or a check`);
    // at least two steps where the learner does something other than pick an option
    const doing = steps.filter((s) => !['info', 'choice', 'multi'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.length} steps that are not picking an option`);
    assert.ok(steps.filter((s) => s.mode === 'predict').length <= 2, `${id}: at most two predictions`);
  }
});

test('a teaching screen comes before every graded step, and a hook opens each lesson', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(1), s.id));
    assert.equal(steps[0].mode, 'predict', `${id}: opens with a prediction`);
    let taught = 0;
    for (const s of steps) {
      if (s.type === 'info' || (s.type === 'interact' && !s.graded)) taught++;
      if (s.graded) {
        assert.ok(taught > 0, `${id}/${s.id}: graded before any teaching`);
        assert.ok(s.explain.length > 20, `${id}/${s.id}: explanation`);
      }
    }
    assert.ok(taught >= 3, `${id}: ${taught} teaching screens`);
  }
});

test('review steps: two to four per lesson, the listed ones, each standing alone', () => {
  for (const id of LESSONS) {
    const review = lessons[id].steps.filter((s) => s.review).map((s) => s.id);
    assert.deepEqual(review, REVIEW[id], `${id}: review steps`);
    assert.ok(review.length >= 2 && review.length <= 4);
    for (const sid of review) {
      for (const seed of [1, 2, 3]) {
        const s = resolveStep(raw(id, sid), makeRng(seed), sid);
        const text = flat(s.text);
        assert.ok(!/as we (just )?saw|above|the last screen|the previous|you have just seen|this lesson's first/i.test(text), `${id}/${sid} leans on context: ${text}`);
        assert.ok(s.explain.length > 20);
        assert.ok(text.length > 120, `${id}/${sid}: a review question restates what it needs`);
      }
    }
  }
});

test('the course ends by saying what the learner can now do, and that none of it is about trying harder', () => {
  const next = rawLessons['goals-and-plans'].next;
  assert.ok(next.length > 40);
  assert.match(next, /You can now/);
  assert.match(next, /trying harder/);
  assert.ok(!/^Next/.test(next), 'the last lesson of the course closes it, and does not open like a pointer to a next lesson');
  assert.match(next, /Acceptance and Commitment Therapy/, 'and it names the course that follows on the path');
  for (const id of LESSONS.slice(0, 3)) assert.match(rawLessons[id].next, /^Next/);
});

/* --------------------------------------------------------------- 2. double entry */

// Typed in from the sources, independently of helpers-keeping.js.
const SECOND = {
  // Schaffner et al. 2025 (arXiv 2412.16040): 76 users, 38 + 38, 10 to 17 days, 21.0 min/day, sessions 17.6 min shorter
  autoplay: { people: 76, perGroup: 38, minutesLess: 21, sessionShorter: 18, daysMin: 10, daysMax: 17 },
  // Orben & Przybylski 2019, Nat Hum Behav 3:173: n = 355,358 in three data sets; at most 0.4% of variation; bullying 4.3x
  orben: { people: 355358, surveys: 3, percentMost: 0.4, bullyingTimes: 4 },
  // Allcott, Braghieri, Eichmeyer & Gentzkow 2020, AER 110(3): 2,743 recruited, 1,661 randomised, $102, 4 weeks, 60 min/day
  facebook: { recruited: 2743, assigned: 1661, paid: 580, notPaid: 1081, payment: 102, weeks: 4, minutesFreed: 60 },
  // Allcott, Gentzkow & Song 2022, AER 112(7): about 2,000 adults, 12 weeks, limits -22 min/day (16%), 78% kept limits
  limits: { peopleAbout: 2000, weeks: 12, minutesLess: 22, inHundred: 16, keptInTen: 8 },
  // Fitz et al. 2019, Comput Hum Behav 101:84: 237 participants, 2 weeks, batches three times a day
  batching: { people: 237, weeks: 2, timesADay: 3 },
  // Lally et al. 2010, Eur J Soc Psychol 40:998: 96 volunteers, median 66 days, range 18 to 254
  lally: { people: 96, median: 66, shortest: 18, longest: 254 },
  // Kirchner, Shiffman & Wileyto 2012, J Abnorm Psychol 121:187: 203 smokers, 1,001 lapses
  kirchner: { smokers: 203, lapses: 1001 },
  // Wohl, Pychyl & Bennett 2010, Pers Individ Dif 48:803: 119 students analysed
  wohl: { analysed: 119 },
  // Adams & Leary 2007, J Soc Clin Psychol 26:1120: 84 women
  adams: { people: 84 },
  // Breines & Chen 2012, PSPB 38:1133, experiment 3: 86 analysed; 4 of 10 right; 306.5 s, 229.9 s, 203.2 s of study
  breines: { analysed: 86, right: 4, outOf: 10, kindMinutes: 5, praiseMinutes: 4, noneSeconds: 203 },
  // Kidd, Palmeri & Aslin 2013, Cognition 126:109: 28 children; 12 min 2 s vs 3 min 2 s; 9 of 14 vs 1 of 14 waited 15 min
  kidd: { children: 28, perGroup: 14, maxWait: 15, keptMinutes: 12, brokenMinutes: 3, keptFull: 9, brokenFull: 1 },
  // Watts, Duncan & Quan 2018, Psychol Sci 29:1159: 918 children, 7-minute wait, outcomes at 15
  watts: { children: 918, maxWait: 7, laterAge: 15 },
  // Baumeister et al. 1998, JPSP 74:1252, experiment 1: 67 students; 8.35, 18.90, 20.86 minutes
  radish: { students: 67, radish: 8, chocolate: 19, noFood: 21 },
  // Hagger et al. 2016, Perspect Psychol Sci 11:546: 23 labs, 2,141 participants
  hagger: { labs: 23, people: 2141 },
  // Vohs et al. 2021, Psychol Sci 32:1566: 36 labs, 3,531 participants
  vohs: { labs: 36, people: 3531 },
  // Dang et al. 2021, Soc Psychol Personal Sci 12:14: 12 labs, 1,775 participants, d = 0.10
  dang: { labs: 12, people: 1775 },
  // Hofmann et al. 2012, JPSP 102:1318: 205 adults, 7,827 desire reports
  hofmann: { adults: 205, reports: 7827 },
  // Galla & Duckworth 2015, JPSP 109:508: six studies, N = 2,274
  galla: { studies: 6, people: 2274 },
  // Buehler, Griffin & Ross 1994, JPSP 67:366, study 1: 37 students; 33.9 predicted, 55.5 actual, 27.4 best, 48.6 worst; 29.7% (11) on time
  thesis: { students: 37, predicted: 34, took: 56, best: 27, worst: 49, onTime: 11 },
  // same paper, study 4: 123 students; recall-relevant group predicted 7.0 days and took 7.0
  assignment: { students: 123, recallPredicted: 7, recallTook: 7 },
  // Locke & Latham 2002, Am Psychol 57:705: 35 years, over 100 tasks, more than 40,000 participants, at least 8 countries
  goals: { years: 35, tasks: 100, people: 40000, countries: 8 },
  // Oettingen & Mayer 2002, JPSP 83:1198, study 1: 83 students, 40 reached two years later
  jobs: { students: 83, reached: 40, yearsLater: 2 },
  // Wang, Wang & Gai 2021, Front Psychol 12:565202: 21 studies, 15,907 participants
  woop: { studies: 21, people: 15907 },
  // Teixeira et al. 2012, IJBNPA 9:78: 66 studies
  motives: { studies: 66 },
  // Lepper, Greene & Nisbett 1973, JPSP 28:129: 51 children
  lepper: { children: 51 },
  // Harkin et al. 2016, Psychol Bull 142:198: 138 studies, N = 19,951
  monitoring: { studies: 138, people: 19951 },
};
// Year of each study, typed in again.
const YEARS = {
  ferster1957: 1957, schaffner2025: 2025, orben2019: 2019, allcott2020: 2020, allcott2022: 2022, fitz2019: 2019,
  lally2010: 2010, herman1975: 1975, marlatt1985: 1985, curry1987: 1987, kirchner2012: 2012, wohl2010: 2010, tomiyama2009: 2009, dang2021: 2021,
  adams2007: 2007, breines2012: 2012, mischel1972: 1972, shoda1990: 1990, watts2018: 2018, kidd2013: 2013,
  baumeister1998: 1998, hagger2016: 2016, vohs2021: 2021, vadillo2016: 2016, hofmann2012: 2012, galla2015: 2015,
  duckworth2016: 2016, buehler1994: 1994, locke2002: 2002, oettingen2002: 2002, wang2021: 2021, ryan2000: 2000,
  teixeira2012: 2012, lepper1973: 1973, harkin2016: 2016,
};

test('the fact table agrees with a second table typed from the sources', () => {
  assert.deepEqual(H.FACTS, SECOND);
  assert.deepEqual(H.DESIGN, { infiniteScrollYear: 2006, darkPatternsReportYear: 2022, euDecisionYear: 2026 });
  assert.deepEqual(H.DIAGNOSES, { listed: ['gambling disorder', 'gaming disorder'], notListed: ['social media addiction'] });
  // rounding of the measured values that the lessons quote in whole numbers
  assert.equal(Math.round(21.0), SECOND.autoplay.minutesLess);
  assert.equal(Math.round(17.6), SECOND.autoplay.sessionShorter);
  assert.equal(Math.round(306.5 / 60), SECOND.breines.kindMinutes);
  assert.equal(Math.round(229.9 / 60), SECOND.breines.praiseMinutes);
  assert.ok(Math.abs(203.2 / 60 - 3.5) < 0.2, '"about 3 and a half minutes"');
  assert.deepEqual([8.35, 18.90, 20.86].map(Math.round), [SECOND.radish.radish, SECOND.radish.chocolate, SECOND.radish.noFood]);
  assert.deepEqual([33.9, 55.5, 27.4, 48.6].map(Math.round), [SECOND.thesis.predicted, SECOND.thesis.took, SECOND.thesis.best, SECOND.thesis.worst]);
  assert.equal(Math.round(0.297 * 37), SECOND.thesis.onTime);
  assert.ok(SECOND.thesis.worst < SECOND.thesis.took, 'even the worst-case guess was too short');
  assert.equal(Math.round(22 / 0.16 / 10) * 10, 140, 'limits: 22 minutes is 16 in every hundred of about 140 minutes');
});

test('every study row has authors, year, source, sample, finding and replication status, and the years agree', () => {
  assert.deepEqual(Object.keys(H.STUDIES).sort(), Object.keys(YEARS).sort());
  for (const [key, row] of Object.entries(H.STUDIES)) {
    for (const f of ['authors', 'cite', 'source', 'sample', 'finding', 'status', 'checked']) assert.ok(typeof row[f] === 'string' && row[f].length > 10, `${key}.${f}`);
    assert.equal(row.year, YEARS[key], `${key}: year`);
    assert.ok(row.cite.endsWith(`, ${YEARS[key]}`), `${key}: cite ends with the year`);
    assert.match(row.checked, /^\[[PR]\]/, `${key}: how it was checked`);
    assert.equal(H.cite(key), row.cite);
    // the first author's surname opens the cite
    const surname = row.authors.split(/,| and /)[0].trim().split(' ').pop();
    assert.ok(row.cite.startsWith(surname), `${key}: "${row.cite}" starts with ${surname}`);
  }
  assert.equal(new Set(Object.values(H.STUDIES).map((r) => r.cite)).size, Object.keys(H.STUDIES).length, 'cites are unique');
  assert.throws(() => H.cite('nobody1900'));
});

// Which studies each lesson names. Typed here from the syllabus, not read from the lessons.
const NAMED = {
  'built-to-hook': ['schaffner2025', 'ferster1957', 'orben2019', 'allcott2020', 'fitz2019', 'allcott2022'],
  'after-a-slip': ['lally2010', 'herman1975', 'tomiyama2009', 'marlatt1985', 'curry1987', 'kirchner2012', 'breines2012', 'wohl2010', 'adams2007'],
  willpower: ['kidd2013', 'shoda1990', 'watts2018', 'mischel1972', 'baumeister1998', 'hagger2016', 'dang2021', 'vohs2021', 'vadillo2016', 'hofmann2012', 'galla2015', 'duckworth2016'],
  'goals-and-plans': ['buehler1994', 'locke2002', 'oettingen2002', 'wang2021', 'ryan2000', 'teixeira2012', 'lepper1973', 'harkin2016'],
};
// Years a lesson may show that are not the year of a study it cites (design history, dates inside a study).
const OTHER_YEARS = { 'built-to-hook': [2006, 2026, 2018], 'after-a-slip': [], willpower: [1970], 'goals-and-plans': [] };

test('every study a lesson names is in the study table, and every row is named by a lesson', () => {
  const citeRe = /\b([A-Z][\p{L}'-]+(?:(?:, [A-Z][\p{L}'-]+)* and (?:[A-Z][\p{L}'-]+|colleagues))?), (\d{4})\b/gu;
  const all = Object.values(H.STUDIES).map((r) => r.cite);
  for (const id of LESSONS) {
    const text = lessonText(id).join(' \n ');
    const found = new Set();
    for (const m of text.matchAll(citeRe)) {
      assert.ok(all.includes(m[0]), `${id}: "${m[0]}" is not in the study table`);
      found.add(m[0]);
    }
    assert.deepEqual([...found].sort(), NAMED[id].map((k) => H.STUDIES[k].cite).sort(), `${id}: studies named`);
    const allowed = new Set([...NAMED[id].map((k) => YEARS[k]), ...OTHER_YEARS[id]]);
    for (const m of text.matchAll(/(?<![\d,.$])\b(19|20)\d\d\b(?![\d,])/g)) assert.ok(allowed.has(Number(m[0])), `${id}: the year ${m[0]} belongs to no study named in this lesson`);
  }
  assert.deepEqual(Object.values(NAMED).flat().sort(), Object.keys(H.STUDIES).sort(), 'no row without a lesson');
});

test('the sentences the lessons show carry the numbers of the second table', () => {
  const has = (lesson, id, ...res) => {
    const text = flat(visible(fixed(lesson, id)).join(' '));
    for (const re of res) assert.match(text, re, `${lesson}/${id}`);
  };
  const S = SECOND;
  // lesson 5
  has('built-to-hook', 'hook', /76 viewers were split at random/, /compared with the other group\?/, /about \*\*21 minutes a day less than the other group\*\*/, /about 18 minutes shorter/, /one small study/);
  has('built-to-hook', 'features', /Aza Raskin, who designed infinite scroll in 2006/, /regrets/);
  has('built-to-hook', 'match-features', /In December 2026 the European Commission fined/, /€1\.91 billion/, /infinite scroll and autoplay/, /says it will appeal/);
  has('built-to-hook', 'variable-ratio', /pigeons/, /\*\*variable-ratio schedule\*\*/, /slot machine/, /when every pull deals a fresh set of posts/);
  has('built-to-hook', 'correlation', /three surveys of 355,358 teenagers/, /at most 0\.4 per cent/, /In one of those surveys, being bullied had a link about 4 times as strong/, /\*\*correlation\*\*/);
  has('built-to-hook', 'experiment', /found 1,661 Facebook users/, /split them at random into two groups/, /Of these, 580 were paid \\\$102 to stay off for 4 weeks/, /The other 1,081 carried on/, /about an hour a day/, /\*\*slightly\*\* higher well-being/, /Researchers disagree/);
  has('built-to-hook', 'what-helps', /3 batches a day/, /237 phone owners in India, 2 weeks/, /About 2,000 adults/, /12 weeks/, /About 22 minutes a day less/, /About 21 minutes a day less than the group with autoplay on/, /About 8 in 10/, /modest effects/);
  has('built-to-hook', 'addiction-word', /Gambling disorder \| Yes/, /Gaming disorder \| Yes, since 2022/, /not a formal diagnosis/, /Heavy use on its own is not a diagnosis/);
  // lesson 6
  has('after-a-slip', 'cost', /96 people/, /no measurable difference/, /\$21 - 11 - 1 = 9\$/);
  has('after-a-slip', 'milkshake', /no milkshake, one milkshake or two/, /\*\*more\*\* ice cream after a milkshake than after none/, /"what-the-hell" effect/, /not in every group/, /in daily life, it did not show up \(Tomiyama and colleagues, 2009\)/);
  has('after-a-slip', 'ave', /203 smokers through 1,001 lapses/, /Reactions to the first lapse did not predict relapse/, /guilt on its own did not predict a quicker next lapse, but \*\*falling confidence\*\* \("I cannot do this"\) did/, /\*\*Global and fixed\*\*/, /\*\*Specific and changeable\*\*/);
  has('after-a-slip', 'kind-or-harsh', /4 right out of 10/, /about 5 minutes of study, against about 4 minutes after praise and about 3 and a half/, /86 students at one university/, /small study/);
  has('after-a-slip', 'kindness', /119 first-year students/, /84 female students/, /small studies/, /survey/);
  // lesson 7
  has('willpower', 'hook', /longest wait is 15 minutes/, /waited 12 minutes on average/, /About \*\*3 minutes\*\*, against 12/, /9 of 14/, /1 of 14/, /28 children in all/);
  assert.equal(fixed('willpower', 'hook').answer, S.kidd.brokenMinutes);
  has('willpower', 'test', /fewer than 100 children/, /around 1970/);
  has('willpower', 'replication', /918 children/, /up to 7 minutes/, /measured at 15/, /about half as strong/, /about two thirds/, /circumstances and early abilities/, /still debated/);
  has('willpower', 'depletion', /67 hungry students/, /\*\*ego depletion\*\*/);
  assert.deepEqual(fixed('willpower', 'depletion').figures[0].data.map((d) => d.value), [8, 19, 21]);
  has('willpower', 'registered', /\| 23 \| 2,141 \| Close to zero/, /\| 12 \| 1,775 \| Very small, but above zero/, /\| 36 \| 3,531 \| Very small/, /\*\*registered replication\*\*/, /not established/);
  has('willpower', 'depletion-check', /23 laboratories and 2,141 people/, /36 laboratories and 3,531 people/, /12 laboratories, found a very small effect/);
  has('willpower', 'who-resists', /205 adults a beeper for a week/, /\*\*less\*\* conflict and \*\*less\*\* resisting/, /not fewer/);
  // lesson 8
  has('goals-and-plans', 'hook', /37 university students/, /\*\*34 days\*\*/, /\*\*56 days\*\* on average/, /Only 11 of the 37/);
  assert.equal(fixed('goals-and-plans', 'hook').answer, S.thesis.took);
  has('goals-and-plans', 'fallacy', /worst-case guess, 49 days, was shorter than the 56 days/, /\*\*planning fallacy\*\*/);
  assert.deepEqual(fixed('goals-and-plans', 'fallacy').figures[0].data.map((d) => d.value), [27, 34, 49, 56]);
  has('goals-and-plans', 'outside', /123 students/, /predicted 7 days and took 7/, /five and a half days and took nearly seven/, /6, 7, 9/, /Plan for 7 days/);
  has('goals-and-plans', 'goals', /35 years of studies found that a \*\*specific, difficult\*\* goal/, /accepted it and could see how they were doing/, /less well for new, complicated tasks/, /\*\*Process goal\*\*/);
  has('goals-and-plans', 'fantasy', /83 students/, /2 years later the researchers reached 40 of them/, /small survey/);
  has('goals-and-plans', 'woop', /covered 21 studies with 15,907 people/, /small to medium/, /publication bias/, /Promising, not proven/);
  has('goals-and-plans', 'motives', /66 studies of exercise/, /with 51 nursery children who liked drawing, some were promised/, /about half as much/, /still debated/);
  has('goals-and-plans', 'bad-day', /138 experiments with 19,951 people/, /small to medium/, /not been tested as a rule/);
});

test('the worked example of the outside view is right: the middle of 6, 9 and 7 is 7', () => {
  assert.equal([6, 9, 7].sort((a, b) => a - b)[1], 7);
  assert.equal(21 - 11 - 1, 9);
  const cal = H.calendarFigure(11, 21);
  assert.equal((cal.content.match(/<rect /g) || []).length, 21);
  assert.equal((cal.content.match(/fill-green-soft/g) || []).length, 11);
  assert.equal((cal.content.match(/stroke-red"/g) || []).length, 1);
  assert.equal((cal.content.match(/stroke-dasharray/g) || []).length, 9);
  assert.match(cal.caption, /11 done, 1 missed, 9 still to come/);
});

/* ------------------------------------------------- 3. generated steps, re-derived */

// built-to-hook ------------------------------------------------------------------
const CUE_TABLE = {
  has: /nothing more|chapter that ends|ends with credits|stops after its last song|"next page" link to press|returns to its menu/,
  removed: /loads more posts|starts by itself|the moment one ends|next round by itself|carries on with|adds another article/,
};
test('built-to-hook/sort-cues: each item is sorted by whether more arrives without an action', () => {
  const variants = eachVariant('built-to-hook', 'sort-cues', (s) => {
    assert.deepEqual(s.buckets, ['Has a stopping cue', 'Stopping cue removed']);
    assert.equal(s.items.length, 6);
    const counts = [0, 0];
    for (const it of s.items) {
      const kind = classify(CUE_TABLE, it.text, 'cue item');
      assert.equal(it.bucket, kind === 'has' ? 0 : 1, it.text);
      counts[it.bucket]++;
    }
    assert.deepEqual(counts, [3, 3]);
  });
  assert.ok(variants > 50);
  for (const c of H.CUE_ITEMS) classify(CUE_TABLE, c.text, 'pool');
});

const VR_TABLE = {
  unpredictable: /door to door|Scratch cards|second-hand stalls|collectable cards/,
  everyTime: /for every coin/,
  fixedCount: /every tenth coffee|every 100 parcels/,
  byTheClock: /last day of every month|every hour, on the hour/,
};
test('built-to-hook/which-vr: exactly one option pays after an unpredictable number of tries, and it is the key', () => {
  const variants = eachVariant('built-to-hook', 'which-vr', (s) => {
    assert.equal(s.options.length, 4);
    const kinds = s.options.map((o) => classify(VR_TABLE, o.text, 'schedule'));
    assert.equal(kinds.filter((k) => k === 'unpredictable').length, 1);
    assert.equal(classify(VR_TABLE, correctText(s), 'key'), 'unpredictable');
    for (const o of s.options) {
      const kind = classify(VR_TABLE, o.text, 'schedule');
      if (kind === 'everyTime') assert.match(o.why, /every time/);
      if (kind === 'fixedCount') assert.match(o.why, /fixed count/);
      if (kind === 'byTheClock') assert.match(o.why, /predictable/);
    }
    assert.ok(flat(s.explain).startsWith(`"${correctText(s).split(':')[0]}"`), 'the explanation names the key');
  });
  assert.ok(variants > 30);
  // the two examples the teaching screen names are not among the answers
  for (const x of H.VR_YES) assert.ok(!/slot machine|refresh/i.test(x), x);
});

const CHANGE_TABLE = {
  advance: /three batches a day|daily time limit|into a folder|Switch off autoplay/,
  moment: /more self-control|stops being fun|Feel bad about it|Read more articles|check the clock/,
};
test('built-to-hook/pick-change: the key changes the phone in advance; the others rely on the moment', () => {
  const variants = eachVariant('built-to-hook', 'pick-change', (s, text) => {
    assert.equal(s.options.length, 4);
    const kinds = s.options.map((o) => classify(CHANGE_TABLE, o.text, 'change'));
    assert.equal(kinds.filter((k) => k === 'advance').length, 1);
    assert.equal(classify(CHANGE_TABLE, correctText(s), 'key'), 'advance');
    const [app] = grab(/less time on (a [a-z ]+ app) in the evenings/, text, 'app');
    if (/autoplay/.test(correctText(s))) assert.equal(app, 'a video app', 'autoplay is only offered for a video app');
    assert.ok(flat(s.explain).includes(correctText(s)));
  });
  assert.ok(variants > 50);
});

// after-a-slip -------------------------------------------------------------------
test('after-a-slip/count-cost: the days lost to stopping are counted again, day by day', () => {
  const variants = eachVariant('after-a-slip', 'count-cost', (s, text, made) => {
    const [total] = grab(/every day for \*\*(\d+) days\*\*/, text, 'plan').map(number);
    const [done] = grab(/The first \*\*(\d+) days\*\* go to plan/, text, 'done').map(number);
    assert.match(text, /The next day is missed, and \w+ never starts again/);
    // count the days one at a time
    let lost = 0;
    for (let day = 1; day <= total; day++) {
      if (day <= done) continue;        // done
      if (day === done + 1) continue;   // the missed day itself
      lost++;
    }
    assert.equal(s.answer, lost);
    assert.ok(lost >= 5, 'stopping costs clearly more than the one missed day');
    assert.ok(flat(s.explain).includes(`$${total} - ${done} - 1 = ${lost}$`));
    for (const [v, msg] of made.wrong) {
      assert.notEqual(v, lost);
      if (/counts the missed day/.test(msg)) assert.equal(v, lost + 1);
      if (/number of days done/.test(msg)) assert.equal(v, done);
      if (/days had passed/.test(msg)) assert.equal(v, done + 1);
    }
    assert.equal(s.unit, 'days');
  });
  assert.ok(variants > 40);
});

const THOUGHT_TABLE = {
  specific: /late shift|until bedtime|guests stayed late|reminder was in the other bag|a day like that one|still at work/,
  global: /never stick|just not a|no willpower|always happens|kind of person|ruin everything/,
};
test('after-a-slip/sort-thoughts: named causes are specific; "never", "always" and "the kind of person" are global', () => {
  const variants = eachVariant('after-a-slip', 'sort-thoughts', (s) => {
    assert.deepEqual(s.buckets, ['Specific and changeable', 'Global and fixed']);
    assert.equal(s.items.length, 6);
    const counts = [0, 0];
    for (const it of s.items) {
      const kind = classify(THOUGHT_TABLE, it.text, 'thought');
      assert.equal(it.bucket, kind === 'specific' ? 0 : 1, it.text);
      counts[it.bucket]++;
    }
    assert.deepEqual(counts, [3, 3]);
  });
  assert.ok(variants > 50);
  for (const t of H.THOUGHTS) classify(THOUGHT_TABLE, t.text, 'pool');
});

const AFTER_TABLE = {
  causeAndSmallStep: /what got in the way/,
  cleanStart: /next Monday/,
  double: /doing double/,
  harsh: /they are lazy/,
  proof: /proof that this habit is not for them/,
};
test('after-a-slip/next-step: the key names a cause and a small next step', () => {
  const variants = eachVariant('after-a-slip', 'next-step', (s, text) => {
    assert.equal(s.options.length, 4);
    const kinds = s.options.map((o) => classify(AFTER_TABLE, o.text, 'response'));
    assert.equal(new Set(kinds).size, 4);
    assert.equal(classify(AFTER_TABLE, correctText(s), 'key'), 'causeAndSmallStep');
    assert.match(correctText(s), /next chance/);
    assert.match(text, /yesterday missed a day for the first time/);
  });
  assert.ok(variants > 40);
});

// willpower ----------------------------------------------------------------------
const LEGEND_TABLE = {
  legend: /settles how their life|staring at the treat|fixed trait of the child|thousands of children/,
  study: /broken a promise|treat was covered|918 children|explained by family background|fewer than 100 children/,
};
test('willpower/sort-legend: the legend and the findings are told apart', () => {
  const variants = eachVariant('willpower', 'sort-legend', (s) => {
    assert.deepEqual(s.buckets, ['The legend', 'What the studies support']);
    assert.equal(s.items.length, 6);
    const counts = [0, 0];
    for (const it of s.items) {
      const kind = classify(LEGEND_TABLE, it.text, 'statement');
      assert.equal(it.bucket, kind === 'legend' ? 0 : 1, it.text);
      counts[it.bucket]++;
    }
    assert.deepEqual(counts, [3, 3]);
  });
  assert.ok(variants > 30);
  for (const x of H.LEGEND_ITEMS) classify(LEGEND_TABLE, x.text, 'pool');
});

// When each kind of move acts: this file's own reading of every option, by what the person does.
const RUNG_TABLE = {
  1: /in the library|at the library|in the bedroom with a book|community hall|in the spare room/,            // somewhere the temptation is not
  2: /door shut|switch itself off|on a high shelf|remote in a drawer|charge in the hall/,                        // changes the place they are in
  3: /eyes on the page|looks away from the screen|eyes on the course book|eyes on the music|looks at the page/,  // where they look
  4: /^Tells h(?:er|im)self/,                                                                                    // what they tell themselves
  5: /tries not to|make himself get up/,                                                                         // holds out
};
test('willpower/earliest: the key is the option that acts earliest, by this file\'s own reading of each option', () => {
  const seen = new Set();
  const variants = eachVariant('willpower', 'earliest', (s, text) => {
    assert.equal(s.options.length, 4);
    const rungs = s.options.map((o) => Number(classify(RUNG_TABLE, o.text, 'option')));
    assert.equal(new Set(rungs).size, 4, 'four different steps');
    const first = Math.min(...rungs);
    assert.equal(Number(classify(RUNG_TABLE, correctText(s), 'key')), first);
    assert.ok(first <= 2);
    seen.add(first);
    assert.match(text, /Which of these comes first in that order\?/);
    assert.match(text, /choose the situation, change the situation, direct attention, rethink, resist/);
    const names = ['', 'choose the situation', 'change the situation', 'direct attention', 'rethink', 'resist'];
    assert.ok(flat(s.explain).includes(`is "${names[first]}"`), 'the explanation names the step of the key');
    for (const o of s.options) if (!o.correct) assert.ok(o.why.includes(`"${names[Number(classify(RUNG_TABLE, o.text, 'option'))]}"`), `${o.text}: the feedback names its step`);
  });
  assert.ok(variants >= 12, `${variants} variants`);
  assert.deepEqual([...seen].sort(), [1, 2], 'sometimes the earliest step on offer is the second');
  // every option of every made-up person sits on the step this file reads it as
  for (const [key, c] of Object.entries(H.LADDER_CASES)) {
    H.RUNG_ORDER.forEach((id, i) => assert.equal(Number(classify(RUNG_TABLE, c.options[id], `${key}.${id}`)), i + 1, `${key}.${id}`));
  }
  assert.deepEqual(H.RUNG_ORDER, ['choose', 'change', 'attention', 'rethink', 'resist']);
  assert.deepEqual(H.RUNGS, DEFAULT_RUNGS, 'the lesson and the widget use the same five steps');
});

// goals-and-plans ----------------------------------------------------------------
test('goals-and-plans/middle: the middle of the three past times, found again by sorting', () => {
  const answers = new Set();
  const variants = eachVariant('goals-and-plans', 'middle', (s, text, made) => {
    const [a, b, c] = grab(/took \*\*(\d+), (\d+) and (\d+) days\*\*/, text, 'past times').map(number);
    const [feel] = grab(/will take (\d+) days?\./, text, 'feeling').map(number);
    const sorted = [a, b, c].sort((x, y) => x - y);
    assert.equal(new Set(sorted).size, 3, 'three different past times, so the middle one is clear');
    assert.equal(s.answer, sorted[1]);
    assert.ok(feel >= 1 && feel < sorted[0], 'the feeling is shorter than every past time');
    assert.ok(!/\b1 days\b/.test(text + flat(s.explain)), 'one day is "1 day"');
    assert.match(text, /Give the middle one of the three past times/);
    assert.ok(flat(s.explain).includes(`${sorted[0]}, ${sorted[1]} and ${sorted[2]}`));
    assert.ok(flat(s.explain).includes(`**${sorted[1]} days**`));
    assert.deepEqual(made.wrong.map((w) => w[0]), [feel, sorted[0], sorted[2]]);
    assert.ok(s.hints.some((h) => h.includes(`${sorted[0]}, ${sorted[1]}, ${sorted[2]}`)));
    answers.add(s.answer);
  });
  assert.ok(variants > 100);
  assert.ok(answers.size >= 6);
});

const GOAL_TABLE = {
  process: /minutes|each day/,
  outcome: /June concert|exam in the spring|twelve books|charity walk/,
  vague: /^(Get better at music|Be more organised|Read more|Do something about my languages|Get out more)$/,
};
test('goals-and-plans/sort-goals: results, actions and vague wishes are told apart', () => {
  const variants = eachVariant('goals-and-plans', 'sort-goals', (s) => {
    assert.deepEqual(s.buckets, ['Outcome goal', 'Process goal', 'Vague wish']);
    assert.equal(s.items.length, 6);
    const counts = [0, 0, 0];
    for (const it of s.items) {
      const kind = classify(GOAL_TABLE, it.text, 'goal');
      assert.equal(it.bucket, { outcome: 0, process: 1, vague: 2 }[kind], it.text);
      counts[it.bucket]++;
    }
    assert.deepEqual(counts, [2, 2, 2]);
  });
  assert.ok(variants > 50);
  for (const g of H.GOALS) classify(GOAL_TABLE, g.text, 'pool');
  // no item of the pool stands as an example on the teaching screen before
  const taught = flat(fixed('goals-and-plans', 'goals').text);
  for (const g of H.GOALS) assert.ok(!taught.includes(g.text), `"${g.text}" is on the teaching screen`);
});

// The cue of each plan and the tiny version that keeps it: this file's own pairs.
const BAD_DAY_TABLE = [
  { plan: /cello for 20 minutes after dinner/, cue: 'after dinner', tiny: /Two minutes of cello/ },
  { plan: /ten minutes of Spanish when he gets home/, cue: 'when he gets home', tiny: /One minute of Spanish/ },
  { plan: /walk for 30 minutes after lunch/, cue: 'after lunch', tiny: /to the corner and back/ },
  { plan: /read for 30 minutes before sleep/, cue: 'before sleep', tiny: /One page/ },
  { plan: /tidy her desk for ten minutes at the end of the day/, cue: 'at the end of the day', tiny: /three things away/ },
];
test('goals-and-plans/bad-day-pick: the key keeps the cue of the plan and shrinks the action', () => {
  const variants = eachVariant('goals-and-plans', 'bad-day-pick', (s, text) => {
    const [plan] = grab(/plans to (.+?)\. \*\*Which/, text, 'plan');
    const rows = BAD_DAY_TABLE.filter((r) => r.plan.test(plan));
    assert.equal(rows.length, 1, `one row for: ${plan}`);
    const key = correctText(s);
    assert.match(key, rows[0].tiny);
    assert.ok(key.includes(rows[0].cue), `"${key}" keeps the cue "${rows[0].cue}"`);
    assert.equal(s.options.length, 4);
    for (const o of s.options) if (!o.correct) assert.match(o.text, /double|full session|next month/, `"${o.text}" is not a small version at the cue`);
    assert.ok(flat(s.explain).includes(key));
  });
  assert.ok(variants > 15);
});

/* ------------------------------------------------------------- static graded steps */

test('matching steps: left and right sides are unique, and say what the lesson taught', () => {
  for (const [lesson, id, n] of [['built-to-hook', 'match-features', 4], ['willpower', 'claims-match', 4], ['goals-and-plans', 'motive-match', 4], ['goals-and-plans', 'repair', 5]]) {
    const s = fixed(lesson, id);
    assert.equal(s.pairs.length, n, `${lesson}/${id}`);
    assert.equal(new Set(s.pairs.map((p) => p[0])).size, n);
    assert.equal(new Set(s.pairs.map((p) => p[1])).size, n);
  }
  const want = (lesson, id, table) => {
    for (const [left, right] of fixed(lesson, id).pairs) {
      const row = table.find(([l]) => l.test(left));
      assert.ok(row, `${lesson}/${id}: no row for ${left}`);
      assert.match(right, row[1], left);
    }
  };
  want('built-to-hook', 'match-features', [[/^A streak/, /never go back to zero/], [/red dot/, /only once the person has opened the app/], [/^Autoplay/, /still screen until someone presses play/], [/^Infinite scroll/, /"more" button/]]);
  want('willpower', 'claims-match', [[/treat at four/, /918 children.+family background and early ability/], [/drains a store/, /23 laboratories and 2,141 people/], [/sugary drink/, /Too little evidence/], [/best at resisting/, /less resisting/]]);
  want('goals-and-plans', 'motive-match', [[/chose the cello herself/, /^Autonomy/], [/list grows/, /^Competence/], [/sees her friends/, /^Relatedness/], [/only for the prize/, /outside reward/]]);
  want('goals-and-plans', 'repair', [[/Get good at/, /^A process goal, an action/], [/loft/, /Less friction/], [/no exceptions/, /never two misses in a row/], [/feel like it/, /^A cue and a tiny start: "If /], [/willpower/, /Act earlier/]]);
  // every quoted part of Lena's plan is in the plan the learner reads
  const plan = flat(fixed('goals-and-plans', 'repair').text).toLowerCase();
  for (const [left] of H.LENA_PAIRS) assert.ok(plan.includes(left.replace(/"/g, '').toLowerCase()), `Lena's plan contains ${left}`);
});

test('built-to-hook/claims: small statements are supported, sweeping ones go beyond the studies', () => {
  const s = fixed('built-to-hook', 'claims');
  assert.deepEqual(s.buckets, ['These studies support it', 'Goes beyond them']);
  for (const it of s.items) {
    const sweeping = /main cause|harmless for everyone|anyone much happier/.test(it.text);
    assert.equal(it.bucket, sweeping ? 1 : 0, it.text);
    if (sweeping) assert.ok(it.why && it.why.length > 30);
  }
  assert.deepEqual([0, 1].map((b) => s.items.filter((it) => it.bucket === b).length), [3, 3]);
});

test('after-a-slip/rewrite: each dropdown has one right entry, and it is the flexible, small, specific one', () => {
  const s = fixed('after-a-slip', 'rewrite');
  const blanks = [...s.template.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].split('|'));
  assert.equal(blanks.length, 3);
  const keys = blanks.map((opts) => { const star = opts.filter((o) => o.startsWith('*')); assert.equal(star.length, 1); assert.equal(opts.length, 3); return star[0].slice(1); });
  assert.deepEqual(keys, ['on most days', 'two minutes next morning', 'something got in the way']);
  for (const opts of blanks) for (const o of opts) assert.ok(o.replace('*', '').length <= 26, `"${o}" is short enough for a phone`);
  // the right entry is not always in the same position
  assert.ok(new Set(blanks.map((opts) => opts.findIndex((o) => o.startsWith('*')))).size > 1);
});

test('goals-and-plans/woop-order: wish, outcome, obstacle, plan', () => {
  const s = fixed('goals-and-plans', 'woop-order');
  assert.equal(s.items.length, 4);
  assert.match(s.items[0], /by the summer/);       // wish: what he wants
  assert.match(s.items[1], /^Picture/);            // outcome: the picture of having it
  assert.match(s.items[2], /^Notice/);             // obstacle, in himself
  assert.match(s.items[3], /^"If .+, then /);      // plan: an if-then plan
  for (const it of s.items) assert.ok(!/wish|outcome|obstacle|plan/i.test(it), `no label gives the order away: ${it}`);
});

test('the fixed choice questions have one key, and feedback on every other option', () => {
  for (const [lesson, id, key] of [
    ['built-to-hook', 'why-not-cause', /other way, or something else could cause both/],
    ['built-to-hook', 'heavy-use', /not a diagnosis/],
    ['after-a-slip', 'why-more', /all or nothing/],
    ['after-a-slip', 'fear', /tried more afterwards/],
    ['willpower', 'sample', /So few children, from such similar families/],
    ['willpower', 'depletion-check', /close to zero/],
    ['goals-and-plans', 'fantasy-check', /^Jan/],
  ]) {
    const s = fixed(lesson, id);
    assert.equal(s.options.filter((o) => o.correct).length, 1, `${lesson}/${id}`);
    assert.match(correctText(s), key, `${lesson}/${id}`);
    for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${lesson}/${id}: "${o.text}" says why`);
    assert.ok(s.options.length >= 3);
  }
  // predictions: the option marked is the study's result
  assert.match(correctText(fixed('built-to-hook', 'hook')), /21 minutes a day less/);
  assert.match(correctText(fixed('after-a-slip', 'hook')), /told himself/);
  assert.match(correctText(fixed('after-a-slip', 'kind-or-harsh')), /kind message/);
  assert.match(correctText(fixed('willpower', 'who-resists')), /less inner conflict, and less resisting/);
});

/* ------------------------------------------------------------- 4. interact steps */

test('built-to-hook/refresh: done after twenty runs, whatever the runs showed', () => {
  const s = fixed('built-to-hook', 'refresh');
  checked.add('built-to-hook/refresh');
  assert.equal(s.graded, false);
  assert.equal(s.widget.type, 'wait-sim');
  assert.equal(s.widget.kind, 'first');
  assert.ok(Math.abs(1 / s.widget.p - 10) < 1e-9, 'about 1 pull in 10, as the text says');
  assert.match(flat(s.text), /1 pull in 10/);
  assert.match(flat(s.text), /at least 20 times/);
  for (let t = 0; t < 20; t++) assert.equal(typeof s.check({ trials: t, mean: 3, longest: 50 }), 'string', `${t} runs`);
  for (const t of [20, 21, 200]) assert.equal(s.check({ trials: t, mean: 30, longest: 1 }), true);
  assert.equal(s.check(s.solution), true);
  assert.match(s.check({ trials: 19 }), /1 more run\./);
});

test('after-a-slip/loop: done when all three thoughts have been followed', () => {
  const s = fixed('after-a-slip', 'loop');
  checked.add('after-a-slip/loop');
  assert.equal(s.graded, false);
  const ids = s.widget.thoughts.map((t) => t.id);
  assert.equal(ids.length, 3);
  for (let k = 0; k < 3; k++) assert.notEqual(s.check({ thought: ids[0], seen: ids.slice(0, k), seenCount: k }), true);
  assert.equal(s.check({ thought: ids[2], seen: ids, seenCount: 3 }), true);
  assert.deepEqual([...s.solution.seen].sort(), [...ids].sort());
  // the specific thought is the calm one and the only one that leads to day 13 being done
  const by = Object.fromEntries(s.widget.thoughts.map((t) => [t.id, t]));
  assert.ok(by.cause.level < by.ruined.level && by.ruined.level < by.person.level);
  assert.match(by.cause.next, /Day 13 is done/);
  assert.match(by.person.next, /missed too/);
});

test('willpower/place: of all 120 ways to put five cards on five steps one each, only the right one passes', () => {
  const s = fixed('willpower', 'place');
  checked.add('willpower/place');
  assert.equal(s.widget.type, 'strategy-ladder');
  const model = normalise(s.widget);
  assert.deepEqual(model.rungs.map((r) => r.id), ['choose', 'change', 'attention', 'rethink', 'resist']);
  assert.equal(model.cards.length, 5);
  // this file's own reading of Diego's cards
  const key = {};
  for (const c of model.cards) key[c.id] = model.rungs[Number(classify(RUNG_TABLE, c.text, 'card')) - 1].id;
  assert.equal(new Set(Object.values(key)).size, 5);
  assert.notDeepEqual(model.cards.map((c) => c.id), model.rungs.map((r) => r.id), 'the cards are not listed in the order of the answer');
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  let passed = 0;
  for (const p of perms(model.rungs.map((r) => r.id))) {
    let placed = cleanPlaced({}, model);
    model.cards.forEach((c, i) => { placed = place(placed, c.id, p[i], model); });
    const state = { ...summarise(placed, model), selected: null };
    const right = model.cards.every((c, i) => p[i] === key[c.id]);
    const got = s.check(state);
    if (right) { assert.equal(got, true); passed++; } else assert.equal(typeof got, 'string', `wrong placement accepted: ${JSON.stringify(placed)}`);
  }
  assert.equal(passed, 1);
  // unfinished and doubled-up placements are not accepted
  assert.match(s.check({ placed: cleanPlaced({}, model) }), /5 options are still waiting/);
  assert.match(s.check({ placed: { ...key, resist: null } }), /One option is still waiting/);
  assert.equal(typeof s.check({ placed: { ...key, resist: 'rethink' } }), 'string');
  assert.equal(typeof s.check({}), 'string');
  assert.equal(s.check(s.solution), true);
  assert.deepEqual(s.solution.placed, key);
  // the read-only ladder on the screen before uses another person
  const fig = fixed('willpower', 'ladder').figures[0];
  assert.equal(fig.type, 'strategy-ladder');
  assert.equal(fig.static, true);
  assert.match(fig.who, /^Mira/);
  for (const c of fig.cards) assert.equal(fig.placed[c.id], model.rungs[Number(classify(RUNG_TABLE, c.text, 'figure card')) - 1].id);
});

/* ----------------------------------------------------------------------- 5. care */

test('no step asks for the learner\'s own data, and nothing scores or labels the learner', () => {
  const own = /\b(how (much|many|long|often) (do|did|have) you(?! think)|your (own )?(weight|diet|income|savings|debts?|screen time|phone use|drinking|smoking|eating)|what do you (eat|drink|put off|spend)|how many hours (do|did) you)\b/i;
  const score = /\b(your score|you scored|your (result|type|level) is|points? for|you are (a|an) [a-z-]+ (type|person)|out of 10 for you)\b/i;
  for (const id of LESSONS) {
    for (const str of lessonText(id)) {
      assert.ok(!own.test(str), `${id}: asks for the learner's own data: ${str}`);
      assert.ok(!score.test(str), `${id}: scores or labels the learner: ${str}`);
    }
    for (const step of lessons[id].steps) {
      // typed or dragged answers are about made-up people or about studies, never about the learner
      if (['numeric', 'slider', 'short'].includes(step.type)) {
        const text = flat(resolveStep(step, makeRng(1), step.id).text);
        assert.ok(!/\byour\b/i.test(text), `${id}/${step.id}: a typed answer about the learner`);
      }
      if (step.type === 'reflect') {
        const aboutSelf = /you would like|your (own )?(life|week|day|habit|plan)/i.test(step.text);
        assert.equal(!!step.personal, aboutSelf, `${id}/${step.id}: personal: true exactly when the prompt is about the learner's own life`);
      }
      assert.ok(!('score' in step) && !('points' in step));
    }
  }
  const last = raw('goals-and-plans', 'reflect');
  assert.equal(last.personal, true);
  assert.match(last.text, /If you like/);
  assert.match(last.text, /do not need to write down what it is/);
});

test('steps about addiction, relapse or eating problems are sober, and carry the plain lines', () => {
  const heavy = /addict|relapse|abstinence|gambling disorder|restricting what they ate|"forbidden" food/i;
  for (const id of LESSONS) {
    const sober = lessons[id].steps.filter((s) => s.tone === 'sober').map((s) => s.id);
    assert.deepEqual(sober, SOBER[id], `${id}: sober steps`);
    for (const step of lessons[id].steps) {
      const text = visible(resolveStep(step, makeRng(1), step.id)).join(' ');
      if (heavy.test(text)) assert.equal(step.tone, 'sober', `${id}/${step.id} touches addiction, relapse or eating problems`);
    }
  }
  const text = (lesson, id) => flat(fixed(lesson, id).text);
  assert.ok(text('built-to-hook', 'addiction-word').includes(H.DEPENDENCE));
  assert.ok(text('after-a-slip', 'ave').includes(H.DEPENDENCE));
  assert.ok(text('after-a-slip', 'milkshake').includes(H.EATING));
  assert.ok(text('after-a-slip', 'kindness').includes(H.CARE_CLAUSE));
  assert.match(H.DEPENDENCE, /health condition/);
  assert.match(H.DEPENDENCE, /Effective help exists/);
  assert.match(H.EATING, /health matter with effective help/);
  assert.match(H.CARE_CLAUSE, /note at the start of this course/);
  assert.match(H.CARE_CLAUSE, /doctor or mental health professional/);
  assert.match(text('after-a-slip', 'milkshake'), /not advice about food/);
});

test('voice: no dashes as punctuation, no hype, no dopamine talk, nothing by Wansink, no diet talk, no product promoted', () => {
  for (const id of LESSONS) {
    for (const str of lessonText(id)) {
      assert.ok(!/[–—]/.test(str), `${id}: dash in: ${str}`);
      assert.ok(!/dopamine|Wansink/i.test(str), `${id}: ${str}`);
      assert.ok(!/calorie|lose weight|weight loss|slimming|\bdiet(s|ing)?\b/i.test(str), `${id}: diet talk in: ${str}`);
      assert.ok(!/life-changing|transform your|guaranteed|proven to work|secret|hack\b|superpower/i.test(str), `${id}: hype in: ${str}`);
      assert.ok(!/\b(lazy|weak-willed|no excuse)\b/i.test(str) || /"|lazy\b.*(why|so that it does not happen)/i.test(str) || /they are lazy/.test(str), `${id}: blame in: ${str}`);
      assert.ok(!/color|behavior\b|favorite|realize\b|organiz/.test(str), `${id}: spelling in: ${str}`);
    }
  }
  // the made-up people practise neutral habits
  for (const p of H.SLIP_PEOPLE) assert.match(p.does, /violin|walk|Spanish|read|clear her desk|glass of water/);
  for (const p of H.BAD_DAY) assert.match(p.plan, /cello|Spanish|walk|read|tidy/);
});

test('each lesson says how solid its evidence is, and corrects the legend where there is one', () => {
  const all = (id) => lessonText(id).join(' ');
  assert.match(all('built-to-hook'), /Researchers disagree/);
  assert.match(all('built-to-hook'), /modest effects from short studies with volunteers/);
  assert.match(all('after-a-slip'), /small studies with students/);
  assert.match(all('after-a-slip'), /rule of thumb. No study has tested it/);
  assert.match(all('willpower'), /not established/);
  assert.match(all('willpower'), /small study/);
  assert.match(all('goals-and-plans'), /Promising, not proven/);
  assert.match(all('goals-and-plans'), /has not been tested as a rule of its own/);
});

/* ------------------------------------------------------------- 6. widget logic */

test('strategy-ladder: a spec is tidied into steps, cards and a full placement map', () => {
  const m = normalise({ cards: ['one', { id: 'b', text: 'two' }, { id: 'b', text: 'again' }, { text: 'three' }], placed: { c1: 'change', b: 'nowhere' } });
  assert.deepEqual(m.rungs, DEFAULT_RUNGS);
  assert.deepEqual(m.cards, [{ id: 'c1', text: 'one' }, { id: 'b', text: 'two' }, { id: 'c4', text: 'three' }]);
  assert.deepEqual(m.placed, { c1: 'change', b: null, c4: null });
  const own = normalise({ rungs: [{ id: 'x', label: 'First' }, { label: 'Second', hint: 'h' }, { id: 'x', label: 'dup' }], cards: [] });
  assert.deepEqual(own.rungs, [{ id: 'x', label: 'First', hint: '' }, { id: 'r2', label: 'Second', hint: 'h' }]);
  assert.deepEqual(normalise().cards, []);
  assert.deepEqual(DEFAULT_RUNGS.map((r) => r.id), ['choose', 'change', 'attention', 'rethink', 'resist']);
});

test('strategy-ladder: placing, moving and summarising', () => {
  const model = normalise({ cards: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }, { id: 'c', text: 'C' }] });
  let p = model.placed;
  assert.deepEqual(summarise(p, model), { placed: { a: null, b: null, c: null }, byRung: { choose: [], change: [], attention: [], rethink: [], resist: [] }, count: 0, complete: false });
  const before = JSON.stringify(p);
  p = place(p, 'a', 'rethink', model);
  assert.equal(JSON.stringify(model.placed), before, 'place returns a new map');
  assert.equal(position(p, 'a', model), 3);
  assert.equal(position(p, 'b', model), -1);
  assert.deepEqual(place(p, 'zzz', 'choose', model), p, 'unknown card: no change');
  assert.deepEqual(place(p, 'a', 'zzz', model), p, 'unknown step: no change');
  // arrows: down moves later, up earlier; the tray sits before the first step
  p = shift(p, 'b', 1, model);
  assert.equal(p.b, 'choose');
  p = shift(p, 'b', 1, model);
  assert.equal(p.b, 'change');
  p = shift(p, 'b', -1, model);
  p = shift(p, 'b', -1, model);
  assert.equal(p.b, null, 'up from the first step returns the card to the tray');
  assert.equal(shift(p, 'b', -1, model).b, null, 'stops at the tray');
  let q = place(p, 'c', 'resist', model);
  assert.equal(shift(q, 'c', 1, model).c, 'resist', 'stops at the last step');
  assert.equal(shift(q, 'c', 5, model).c, 'resist');
  assert.equal(shift(q, 'c', -5, model).c, 'rethink', 'one step at a time');
  // two cards may share a step; byRung keeps the order of placing when one is given
  q = place(q, 'b', 'resist', model);
  assert.deepEqual(summarise(q, model, ['c', 'b']).byRung.resist, ['c', 'b']);
  assert.deepEqual(summarise(q, model, ['b', 'c']).byRung.resist, ['b', 'c']);
  const sum = summarise(q, model);
  assert.equal(sum.count, 3);
  assert.equal(sum.complete, true);
  assert.equal(summarise(place(q, 'a', null, model), model).complete, false);
  assert.equal(summarise({}, normalise({ cards: [] })).complete, false, 'an empty ladder is not complete');
  // the description names every step and what is left
  const text = describe(place(model.placed, 'a', 'choose', model), model);
  assert.match(text, /^Step 1, Choose the situation: A\. Step 2, Change the situation: empty\./);
  assert.match(text, /2 still to place\.$/);
  assert.ok(!/still to place/.test(describe(q, model)));
});

test('strategy-ladder: the examples are valid specs, and the lesson\'s check reads the state the widget reports', () => {
  assert.ok(examples.length >= 2);
  for (const ex of examples) {
    assert.equal(ex.spec.type, 'strategy-ladder');
    const m = normalise(ex.spec);
    assert.ok(m.cards.length >= 3, ex.title);
    for (const id of Object.keys(ex.spec.placed || {})) assert.ok(m.placed[id], `${ex.title}: placement of ${id} is valid`);
    JSON.stringify(summarise(m.placed, m));
  }
  // state → check, through the same functions the widget uses
  const s = fixed('willpower', 'place');
  const model = normalise(s.widget);
  let placed = model.placed;
  for (const c of model.cards) placed = shift(placed, c.id, 1, model);          // everything on step 1
  assert.equal(typeof s.check({ ...summarise(placed, model), selected: null }), 'string');
  for (const c of model.cards) while (placed[c.id] !== c.id) placed = shift(placed, c.id, 1, model);   // arrow each card down to its step
  assert.equal(s.check({ ...summarise(placed, model), selected: null }), true);
});

/* ------------------------------------------------------ joins between the two halves */

test('made-up people keep their stories across the two halves of the course', async () => {
  const early = {};
  for (const id of ['why-we-delay', 'now-and-later', 'how-habits-form', 'make-it-easy']) {
    early[id] = JSON.stringify((await import(`../content/courses/habits/lessons/${id}.js`)).default, (k, v) => (typeof v === 'function' ? undefined : v));
  }
  // lesson 4 gives Amara a desk to clear and Mateo a glass of water with breakfast; lesson 6 keeps both
  assert.match(early['make-it-easy'], /Amara means to clear her desk/);
  assert.match(early['make-it-easy'], /Mateo wants to drink a glass of water with his breakfast/);
  const slip = Object.fromEntries(H.SLIP_PEOPLE.map((p) => [p.who, p.does]));
  assert.match(slip.Amara, /clear her desk/);
  assert.match(slip.Mateo, /glass of water with breakfast/);
  // Tomás is the guitar learner of lesson 6 and nobody else
  for (const id of Object.keys(early)) assert.ok(!/Tomás/.test(early[id]), `${id}: Tomás belongs to lesson 6`);
  // inside lesson 8: Ines reads, Kofi does ten minutes of Spanish, Lena plays the cello, wherever they appear
  const pool = Object.fromEntries(H.BAD_DAY.map((p) => [p.who, p.plan]));
  assert.ok(!('Ines' in pool) || /read/.test(pool.Ines), 'Ines reads (lesson 8, woop and bad-day)');
  assert.ok(!('Lena' in pool) || /cello/.test(pool.Lena));
  assert.match(pool.Kofi, /ten minutes of Spanish/);
  assert.ok(H.WOOP_STEPS.some((x) => /ten minutes of Spanish/.test(x)));
  assert.match(flat(fixed('goals-and-plans', 'woop').text), /Ines, who wants to read more/);
  assert.match(flat(fixed('goals-and-plans', 'bad-day').text), /Ines's plan/);
});

test('later lessons point back to the lesson that taught the idea', () => {
  const says = (lesson, id, re) => assert.match(flat(visible(fixed(lesson, id)).join(' ')), re, `${lesson}/${id}`);
  says('built-to-hook', 'stopping-cue', /last lesson was about friction/);              // lesson 4
  says('built-to-hook', 'correlation', /Lesson 1 described an experiment/);
  says('built-to-hook', 'what-helps', /commitment device, from lesson 2/);
  says('after-a-slip', 'cost', /Lesson 3 described the study of 96 people/);
  says('after-a-slip', 'rules', /if-then plan, the tool from lesson 4/);
  says('willpower', 'sample', /replication: running the study again, as lesson 1 described/);
  says('willpower', 'registered', /Lesson 4 described publication bias/);
  says('goals-and-plans', 'goals', /if-then plan, from lesson 4/);
  says('goals-and-plans', 'bad-day', /Lesson 6 showed/);
});

/* ------------------------------------------------------------------ completeness */

test('every generated step has been re-derived and every interact check exercised', () => {
  for (const id of LESSONS) {
    const gen = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(gen, GENERATED[id], `${id}: generated steps`);
    for (const g of gen) assert.ok(tested.has(`${id}/${g}`), `${id}/${g} has no re-derivation`);
    const inter = lessons[id].steps.filter((s) => s.type === 'interact').map((s) => s.id);
    assert.deepEqual(inter, INTERACTS[id], `${id}: interact steps`);
    for (const i of inter) assert.ok(checked.has(`${id}/${i}`), `${id}/${i} has no check test`);
    // numeric practice is generated
    for (const s of lessons[id].steps) if (s.type === 'numeric') assert.equal(typeof s.gen, 'function', `${id}/${s.id}: numeric practice is generated`);
  }
});
