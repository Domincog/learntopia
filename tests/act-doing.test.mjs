// Independent checks of "Acceptance and Commitment Therapy", lessons 7 to 9 (values, committed-action, evidence).
//
// 1. A second, separately typed table of the key numbers (each with its source) is compared with the tables in
//    content/courses/act/helpers-doing.js, and the numbers are looked for in the text the learner reads.
// 2. Structure: ids, step counts, a teaching screen before every graded step, steps that are done and not picked.
// 3. Every source a lesson names has a full row in the study table, with the year this file expects.
// 4. Every generated question is re-solved from its own wording with this file's own keyword tables.
// 5. The interact step is fed every state its widget can reach and must accept exactly the right one.
// 6. Care (the course brief's rules): crisis pointers and the emergency line in the getting-help steps, no
//    question about the learner's own state, no score, safe try-it steps, the sober tone, no telephone number,
//    only this part's names, the shared names of the six skills, and no overclaiming.
// 7. Unit tests of the choice-point widget's logic.
//
//   node --test tests/act-doing.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/act/course.js';
import { crisisPointers, CRISIS_LINES, PROCESSES, NOOR, CAST } from '../content/courses/act/helpers.js';
import * as H from '../content/courses/act/helpers-doing.js';
import { STUDIES as HABIT_STUDIES } from '../content/courses/habits/helpers-forming.js';
import { SIDES, normalise, cleanPlaced, place, summarise, describe, examples } from '../src/widgets/choice-point.js';

const SEEDS = 200;
const LESSONS = ['values', 'committed-action', 'evidence'];
/** Every generated step. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  values: ['sort-goal-value', 'kinds'],
  'committed-action': ['hands-feet', 'match-barriers', 'pick-next'],
  evidence: ['sort-comparisons', 'convincing'],
};
/** Every interact step. */
const INTERACTS = { values: ['choice-point'], 'committed-action': [], evidence: [] };
/** The optional try-it steps (rule 3 of the course brief). */
const TRY_IT = { values: ['look'], 'committed-action': ['try-willing'], evidence: [] };
const tested = new Set();
const checked = new Set();

const lessons = {};
const sources = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/act/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'act', id);
  sources[id] = readFileSync(new URL(`../content/courses/act/lessons/${id}.js`, import.meta.url), 'utf8');
}

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const isGraded = (s) => !['info', 'reflect'].includes(s.type) && s.mode !== 'predict' && s.graded !== false;
const isSober = (lesson, s) => (s.tone || lessons[lesson].tone) === 'sober';

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'mode', 'kind', 'tone', 'placed', 'to']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
const resolved = (lesson, seed = 1) => lessons[lesson].steps.map((s) => resolveStep(s, makeRng(seed), s.id));
const stepText = (s) => flat(visible(s).join(' '));
const lessonText = (lesson, seed = 1) => flat([...resolved(lesson, seed).map(stepText), ...(lessons[lesson].recap || []), lessons[lesson].next || ''].join(' '));
const fixed = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);

/** Run a generated step with many seeds and hand each concrete step to `verify`. Returns how many variants were seen. */
function eachVariant(lesson, id, verify, n = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const seen = new Set();
  for (let k = 0; k < n; k++) {
    const s = resolveStep(step, makeRng(9001 + k * 7919), id);
    const text = flat(s.text);
    seen.add(text + JSON.stringify(s.items || s.options || s.pairs || ''));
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
  return seen.size;
}
const itemsOf = (s) => s.items.map((it) => (Array.isArray(it) ? { text: it[0], bucket: it[1] } : it));
/** The one entry of a keyword table that a text matches. */
const classify = (table, text, what) => {
  const hits = Object.keys(table).filter((k) => table[k].test(text));
  assert.equal(hits.length, 1, `${what}: expected exactly one match, got [${hits.join(', ')}] for: ${text}`);
  return hits[0];
};

/* --------------------------------------------------------------------- 1. double entry */

// Typed in from the sources, independently of helpers-doing.js.
const FACTS = {
  chase: { students: 132 },                                   // Chase et al. 2013, J Contextual Behav Sci 2:79; via Rahal & Gon 2020, table
  cold: { students: 99, values: 34, acceptance: 30, none: 35 },   // Branstetter-Rost et al. 2009, J Pain 10:887
  levin: { studies: 66 },                                     // Levin et al. 2012, Behav Ther 43:741, abstract
  vlq: { areas: 10 },                                         // Wilson et al. 2010, Psychol Rec 60:249
  cobra: { adults: 440, activation: 221, cbt: 219, months: 12, score: 8.4 },   // Richards et al. 2016, Lancet 388:871, abstract
  wolitzky: { trials: 33 },   // Wolitzky-Taylor et al. 2008, Clin Psychol Rev 28:1021, abstract
  ifThen: { studies: 94, people: 8000 },                      // Gollwitzer & Sheeran 2006, as in the Habits course
  atjak: { trials: 39, patients: 1821 },                      // A-Tjak et al. 2015, Psychother Psychosom 84:30, abstract
  gloster: { metaAnalyses: 20, studies: 133, people: 12477 }, // Gloster et al. 2020, J Contextual Behav Sci 18:181
  nice: { age: 16, year: 2021 },                              // NICE NG193, recommendation 1.2.3 (nice.org.uk, read December 2026)
  div12: { criteria: [1998, 2015] },                          // Society of Clinical Psychology, ACT for chronic pain
  ost2008: { trials: 13 },                                    // Öst 2008, Behav Res Ther 46:296, abstract
  ost2014: { trials: 60, people: 4234, effect: 0.42 },        // Öst 2014, Behav Res Ther 61:105, abstract
  atkins: { errors: 91, authors: 10 },                        // Atkins et al. 2017, Behav Res Ther 97:259, abstract
  munder: { metaAnalyses: 30 },                               // Munder et al. 2013, Clin Psychol Rev 33:501, abstract
  aaq: { items: 7, low: 1, high: 7, item: 'I\'m afraid of my feelings.' },     // Bond et al. 2011, Behav Ther 42:676
  french: { trials: 13, people: 2580 },                       // French et al. 2017, J Contextual Behav Sci 6:360, abstract
  thompson: { trials: 25 },                                   // Thompson et al. 2021, Behav Ther 52:492, abstract
  tol: { women: 694, months: 3 },                             // Tol et al. 2020, Lancet Glob Health 8:e254, abstract
  purgato: { people: 459 },                                   // Purgato et al. 2021, Psychother Psychosom 90:403, abstract
  acarturk: { people: 642, with: 21.69, without: 40.73 },     // Acarturk et al. 2022, World Psychiatry 21:88, abstract
};
// A-Tjak et al. 2015: Hedges' g with its 95% interval, and the trials and people behind each comparison.
const POOLED = {
  waiting: { g: 0.82, low: 0.54, high: 1.09, trials: 9, people: 346 },
  usual: { g: 0.64, low: 0.28, high: 1.00, trials: 12, people: 457 },
  attention: { g: 0.51, low: 0.26, high: 0.77, trials: 5, people: 238 },
  therapy: { g: 0.32, low: -0.10, high: 0.74, trials: 9, people: 456 },
};
// The year each source appeared, typed here independently of the study table.
const STUDY_YEARS = {
  hayes2006: 2006, wilson2010: 2010, chase2013: 2013, branstetter2009: 2009, levin2012: 2012, bailey2014: 2014,
  richards2016: 2016, gollwitzer2006: 2006, atjak2015: 2015, gloster2020: 2020, nice2021: 2021, div12: 2026,
  acbs2026: 2026, ost2008: 2008, ost2014: 2014, atkins2017: 2017, ost2017: 2017, munder2013: 2013, bond2011: 2011,
  wolgast2014: 2014, tyndall2019: 2019, french2017: 2017, thompson2021: 2021, tol2020: 2020, purgato2021: 2021,
  acarturk2022: 2022, who2020: 2020, wolitzky2008: 2008,
};
// The fair summary of the trial evidence (rule 8 of the course brief), word for word.
const FAIR_SUMMARY = 'ACT does better than no treatment, a waiting list or usual care for a range of problems, and about as well as established therapies such as CBT, not better.';
const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

test('the helper\'s numbers equal this file\'s second table', () => {
  const F = H.FACTS;
  assert.equal(F.chase.students, FACTS.chase.students);
  assert.equal(F.cold.students, FACTS.cold.students);
  assert.deepEqual([F.cold.groups.values, F.cold.groups.acceptance, F.cold.groups.none], [FACTS.cold.values, FACTS.cold.acceptance, FACTS.cold.none]);
  assert.equal(FACTS.cold.values + FACTS.cold.acceptance + FACTS.cold.none, FACTS.cold.students, 'the three groups add up');
  assert.equal(F.levin.studies, FACTS.levin.studies);
  assert.equal(F.vlq.areas, FACTS.vlq.areas);
  for (const k of Object.keys(FACTS.cobra)) assert.equal(F.cobra[k], FACTS.cobra[k], `cobra.${k}`);
  assert.equal(FACTS.cobra.activation + FACTS.cobra.cbt, FACTS.cobra.adults, 'the two arms add up');
  assert.equal(F.wolitzky.trials, FACTS.wolitzky.trials);
  assert.deepEqual([F.ifThen.studies, F.ifThen.people], [FACTS.ifThen.studies, FACTS.ifThen.people]);
  assert.deepEqual([F.atjak.trials, F.atjak.patients], [FACTS.atjak.trials, FACTS.atjak.patients]);
  assert.deepEqual([F.gloster.metaAnalyses, F.gloster.studies, F.gloster.people], [FACTS.gloster.metaAnalyses, FACTS.gloster.studies, FACTS.gloster.people]);
  assert.deepEqual([F.nice.age, F.nice.year], [FACTS.nice.age, FACTS.nice.year]);
  assert.deepEqual(F.div12.criteria, FACTS.div12.criteria);
  assert.equal(F.ost2008.trials, FACTS.ost2008.trials);
  assert.deepEqual([F.ost2014.trials, F.ost2014.people, F.ost2014.effect], [FACTS.ost2014.trials, FACTS.ost2014.people, FACTS.ost2014.effect]);
  assert.deepEqual([F.atkins.errors, F.atkins.authors], [FACTS.atkins.errors, FACTS.atkins.authors]);
  assert.equal(F.munder.metaAnalyses, FACTS.munder.metaAnalyses);
  assert.deepEqual([F.aaq.items, ...F.aaq.scale, F.aaq.item], [FACTS.aaq.items, FACTS.aaq.low, FACTS.aaq.high, FACTS.aaq.item]);
  assert.deepEqual([F.french.trials, F.french.people], [FACTS.french.trials, FACTS.french.people]);
  assert.equal(F.thompson.trials, FACTS.thompson.trials);
  assert.deepEqual([F.tol.women, F.tol.months], [FACTS.tol.women, FACTS.tol.months]);
  assert.equal(F.purgato.people, FACTS.purgato.people);
  assert.equal(F.acarturk.people, FACTS.acarturk.people);
  // The lesson gives the two shares as whole numbers "in 100".
  assert.deepEqual([F.acarturk.with, F.acarturk.without], [Math.round(FACTS.acarturk.with), Math.round(FACTS.acarturk.without)]);
  assert.ok(F.tyndall.people < 524, 'the lesson says "more than" a round number below the 524 analysed');
  assert.ok(F.acbs.trials < 1633 && F.acbs.trials >= 1600, 'the lesson says "more than" a round number just below the 1,633 listed in November 2026');
  // The pooled effects, row by row.
  assert.deepEqual(H.COMPARISONS.map((c) => c.id), Object.keys(POOLED));
  for (const c of H.COMPARISONS) {
    const p = POOLED[c.id];
    assert.deepEqual([c.g, c.low, c.high, c.trials, c.people], [p.g, p.low, p.high, p.trials, p.people], c.id);
  }
});

test('the key numbers are in the text the learner reads', () => {
  const need = {
    values: [`${FACTS.chase.students} psychology students`, `${FACTS.cold.students} students`, `(${FACTS.cold.values})`, `(${FACTS.cold.acceptance})`, `(${FACTS.cold.none})`, `${FACTS.levin.studies} short laboratory studies`, `${FACTS.vlq.areas} such areas`],
    'committed-action': [`${FACTS.cobra.adults} adults with depression`, `${FACTS.cobra.activation} adults`, `${FACTS.cobra.cbt} had CBT`, `${FACTS.cobra.months} months`, `${FACTS.ifThen.studies} studies`, `more than ${grouped(FACTS.ifThen.people)} people`],
    evidence: [
      `${FACTS.atjak.trials} trials`, `${grouped(FACTS.atjak.patients)} patients`, `${FACTS.gloster.metaAnalyses} meta-analyses`, `${FACTS.gloster.studies} studies`, `${grouped(FACTS.gloster.people)} participants`,
      `aged ${FACTS.nice.age} years and over`, `its ${FACTS.div12.criteria[0]} criteria`, `its ${FACTS.div12.criteria[1]} criteria`, `the ${FACTS.ost2008.trials} trials of ACT published by then`, `With ${FACTS.ost2014.trials} trials`, `(${FACTS.ost2014.effect})`,
      `${FACTS.atkins.errors} errors`, 'Ten ACT researchers', `${FACTS.munder.metaAnalyses} meta-analyses`, `${FACTS.aaq.items} statements`, `from ${FACTS.aaq.low} ("never true") to ${FACTS.aaq.high} ("always true")`, `"${FACTS.aaq.item}"`,
      `${FACTS.french.trials} trials`, `${FACTS.thompson.trials} trials`, `${FACTS.tol.women} South Sudanese refugee women in Uganda`, `${FACTS.tol.months} months later`,
      `about ${Math.round(FACTS.acarturk.with)} in 100 with a disorder against ${Math.round(FACTS.acarturk.without)} in 100`, 'By November 2026, the list kept by ACT\'s own professional association held more than 1,600 randomised trials', 'more than 500 adults',
      ...Object.values(POOLED).map((p) => `**${p.g}**`),
    ],
  };
  for (const lesson of LESSONS) {
    const text = lessonText(lesson);
    for (const phrase of need[lesson]) assert.ok(text.includes(phrase), `${lesson}: "${phrase}" is in the lesson`);
  }
  // 91 errors "touching 80% of the trials" is said as four in every five.
  assert.ok(lessonText('evidence').includes('four in every five trials'));
});

test('an effect size in plain words: the normal curve at g', () => {
  // The share of the comparison group that the average treated person ends better off than is Φ(g), the area of
  // the normal curve below g (Cohen's U3). Φ is summed here from its series, not looked up.
  const phi = (x) => {
    let term = x;
    let sum = x;
    for (let k = 1; k < 60; k++) { term *= (x * x) / (2 * k + 1); sum += term; }
    return 0.5 + (sum * Math.exp(-(x * x) / 2)) / Math.sqrt(2 * Math.PI);
  };
  const words = { 0: 'none', 0.2: 'small', 0.5: 'medium', 0.8: 'large' };   // Cohen's rule of thumb
  assert.deepEqual(H.EFFECT_SIZES.map((e) => e.g), [0, 0.2, 0.5, 0.8]);
  for (const e of H.EFFECT_SIZES) {
    assert.equal(e.word, words[e.g]);
    assert.equal(e.better, Math.round(100 * phi(e.g)), `g = ${e.g}`);
  }
  const text = stepText(fixed('evidence', 'teach-effect'));
  for (const e of H.EFFECT_SIZES) assert.ok(text.includes(`| ${e.g} | ${e.word} | ${e.better} in 100 of the comparison group |`), `row for ${e.g}`);
  assert.ok(/If that range includes zero, \*\*no difference has been shown\*\*/.test(text));
});

test('the diagram of pooled effects draws what the table says', () => {
  const fig = H.forestFigure();
  assert.equal(fig.type, 'svg');
  for (const p of Object.values(POOLED)) {
    assert.ok(fig.alt.includes(`${p.g.toFixed(2)}, range ${p.low.toFixed(2)} to ${p.high.toFixed(2)}`), `alt gives ${p.g}`);
    assert.ok(fig.alt.includes(`${p.trials} trials and ${p.people} people`));
  }
  // Dots: one per row, further right for a larger effect, on a straight scale.
  const dots = [...fig.content.matchAll(/<circle class="([^"]+)"[^>]* cx="([\d.]+)"/g)].map((m) => ({ cls: m[1], x: Number(m[2]) }));
  assert.equal(dots.length, 4);
  const gs = Object.values(POOLED).map((p) => p.g);
  const perUnit = (dots[0].x - dots[3].x) / (gs[0] - gs[3]);
  dots.forEach((d, i) => assert.ok(Math.abs((d.x - dots[3].x) - (gs[i] - gs[3]) * perUnit) < 0.2, `dot ${i} is to scale`));
  // Only the row whose range includes zero has a hollow dot (so that colour is not the only signal).
  assert.deepEqual(dots.map((d) => d.cls.includes('fill-surface')), Object.values(POOLED).map((p) => p.low < 0));
  assert.deepEqual(Object.values(POOLED).map((p) => p.low < 0), [false, false, false, true]);
  // The zero line lies inside the last row's range and to the left of every other range.
  const zero = Number(fig.content.match(/<path class="stroke-ink fill-none" stroke-width="2.5" d="M([\d.]+) /)[1]);
  const ranges = [...fig.content.matchAll(/stroke-linecap="round" d="M([\d.]+) [\d.]+ L([\d.]+) /g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(ranges.length, 4);
  ranges.forEach(([lo, hi], i) => assert.equal(lo < zero && zero < hi, i === 3, `row ${i}`));
  assert.ok(/diagram/i.test(fig.caption) && /diagram/i.test(fig.alt), 'says it is a diagram');
  const dir = H.directionFigure();
  assert.ok(/diagram/i.test(dir.caption) && /ask one question on Thursday/i.test(dir.alt) && /west/.test(dir.alt));
});

/* ------------------------------------------------------------------------ 2. structure */

test('lesson ids, order and step counts', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(6), LESSONS, 'lessons 7 to 9 of the course, in order');
  for (const id of LESSONS) {
    const L = lessons[id];
    assert.equal(L.id, id);
    assert.ok(L.steps.length >= 12 && L.steps.length <= 18, `${id}: ${L.steps.length} steps`);
    assert.equal(new Set(L.steps.map((s) => s.id)).size, L.steps.length, `${id}: step ids are unique`);
    assert.ok(L.recap.length >= 3 && L.recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    const reviews = L.steps.filter((s) => s.review);
    assert.ok(reviews.length >= 2 && reviews.length <= 4, `${id}: ${reviews.length} review steps`);
    for (const s of reviews) assert.ok(isGraded(s) && s.id, `${id}/${s.id}: a review step is graded`);
    assert.ok(['reflect', 'choice', 'multi'].includes(L.steps.at(-1).type), `${id}: ends with a reflection or a check`);
  }
  assert.ok(lessons.values.next.startsWith('Next: ') && lessons['committed-action'].next.startsWith('Next: '));
  // The last line of the course and of the path (the course brief): long, not "Next", what the learner can do,
  // and that the aim was never to feel good first.
  const last = lessons.evidence.next;
  assert.ok(last.length > 40 && !/^Next/.test(last));
  assert.ok(/You can now/.test(last) && /The aim was never to feel good first/.test(last));
});

test('teach before ask: no three info screens in a row, and a teaching screen before the first graded step', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps;
    for (let i = 2; i < steps.length; i++) {
      assert.ok(!(steps[i].type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}: three info screens end at ${steps[i].id}`);
    }
    const firstGraded = steps.findIndex(isGraded);
    assert.ok(steps.slice(0, firstGraded).some((s) => s.type === 'info'), `${id}: a teaching screen comes before ${steps[firstGraded].id}`);
    assert.equal(steps[0].mode, 'predict', `${id}: opens with an ungraded prediction`);
    const doing = steps.filter((s) => ['bucket', 'match', 'fill', 'order', 'interact', 'slider', 'numeric', 'short'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: at least two steps where the learner does more than pick an option`);
    for (const s of steps.filter(isGraded)) {
      const r = resolveStep(s, makeRng(3), s.id);
      assert.ok(flat(r.explain).length > 20, `${id}/${s.id} explains its answer`);
      if (r.type === 'choice') for (const o of r.options) if (!o.correct) assert.ok(o.why, `${id}/${s.id}: "${o.text}" says why`);
    }
  }
});

test('graded steps ask only what an earlier screen taught', () => {
  // Each pair: a graded step, and a phrase that an earlier screen of the same lesson must already have shown.
  const taught = {
    values: [['sort-goal-value', 'A **goal** is a town on the way'], ['kinds', 'an **outcome**'], ['rewrite', 'being loving'], ['still-open', 'A goal can be failed'], ['choice-point', 'towards move'], ['what-shown', 'students held a hand'], ['caution-check', 'Not a stick']],
    'committed-action': [['build', '**When and where:**'], ['hands-feet', 'hands and feet'], ['match-barriers', 'The skill that meets it'], ['noor-thursday', 'I am willing to have the pounding heart'], ['inside-outside', 'problem-solving'], ['evidence-check', 'Behavioural activation'], ['pick-next', 'notice, be kind, choose again'], ['map', 'The skill that meets it']],
    evidence: [['read-forest', 'no difference has been shown'], ['sort-comparisons', 'Comparison group'], ['summary-check', 'The fair summary'], ['convincing', 'Allegiance'], ['limits-check', 'It has not been tested as a treatment'], ['help-check', 'reason enough to talk to someone']],
  };
  for (const id of LESSONS) {
    const steps = resolved(id);
    const graded = lessons[id].steps.filter(isGraded).map((s) => s.id);
    assert.deepEqual(taught[id].map(([s]) => s), graded, `${id}: every graded step is listed here`);
    for (const [stepId, phrase] of taught[id]) {
      const at = steps.findIndex((s) => s.id === stepId);
      const before = flat(steps.slice(0, at).map(stepText).join(' '));
      assert.ok(before.includes(phrase), `${id}/${stepId}: "${phrase}" is shown before it`);
    }
  }
});

/* ------------------------------------------------------------------------- 3. sources */

test('every source a lesson names has a full row in the study table', () => {
  const fields = ['kind', 'authors', 'cite', 'year', 'journal', 'sample', 'comparison', 'result', 'since', 'checked'];
  assert.deepEqual(Object.keys(H.STUDIES).sort(), Object.keys(STUDY_YEARS).sort(), 'the same sources in both tables');
  for (const [id, row] of Object.entries(H.STUDIES)) {
    for (const f of fields) assert.ok(row[f] !== undefined && String(row[f]).length > 3, `${id}.${f}`);
    assert.equal(row.year, STUDY_YEARS[id], `${id}: year`);
    assert.ok(row.cite.endsWith(`, ${row.year}`), `${id}: the citation ends with the year`);
    assert.ok(/^\[[PR]\]/.test(row.checked), `${id}: says how it was checked`);
    assert.equal(H.cite(id), row.cite);
  }
  // Every "(Name, 2015)" in the text is a row's citation, and the sources named in words have rows too.
  const cites = new Set(Object.values(H.STUDIES).map((r) => r.cite));
  const named = [];
  for (const lesson of LESSONS) {
    for (const seed of [1, 2, 3, 4, 5]) {
      const text = lessonText(lesson, seed);
      for (const m of text.matchAll(/[(;] ?((?:\p{Lu}[\p{L}'-]+)(?:(?:, | and |-)\p{Lu}[\p{L}'-]+)*(?: and colleagues)?, (?:19|20)\d{2})/gu)) {
        assert.ok(cites.has(m[1]), `${lesson}: "${m[1]}" is in the study table`);
        named.push(m[1]);
      }
    }
  }
  const expected = {
    values: ['hayes2006', 'wilson2010', 'bailey2014', 'chase2013', 'branstetter2009', 'levin2012'],
    'committed-action': ['gollwitzer2006', 'richards2016', 'wolitzky2008'],
    evidence: ['atjak2015', 'gloster2020', 'nice2021', 'munder2013', 'ost2008', 'ost2014', 'atkins2017', 'ost2017', 'bond2011', 'wolgast2014', 'tyndall2019', 'french2017', 'thompson2021', 'tol2020', 'purgato2021', 'acarturk2022'],
  };
  for (const lesson of LESSONS) {
    const text = lessonText(lesson);
    for (const id of expected[lesson]) assert.ok(text.includes(H.STUDIES[id].cite), `${lesson} cites ${id}`);
  }
  assert.ok(new Set(named).size >= 24, 'the lessons cite at least 24 different sources');
  // Named in words, not in brackets: the association's list of trials, the society's list, the WHO guide.
  const ev = lessonText('evidence');
  assert.ok(ev.includes('ACT\'s own professional association') && H.STUDIES.acbs2026);
  assert.ok(ev.includes('Society of Clinical Psychology') && H.STUDIES.div12.authors.includes('Society of Clinical Psychology'));
  assert.ok(ev.includes(H.WHO_GUIDE.title) && H.STUDIES.who2020.journal.includes(H.WHO_GUIDE.title));
});

test('studies shared with other courses are told the same way', () => {
  // If-then plans: the account in the Habits course's helper.
  const habits = HABIT_STUDIES.gollwitzer2006;
  assert.equal(H.STUDIES.gollwitzer2006.result, habits.finding);
  assert.equal(H.STUDIES.gollwitzer2006.sample, habits.sample);
  assert.equal(H.STUDIES.gollwitzer2006.year, habits.year);
  const text = stepText(fixed('committed-action', 'teach-willingness'));
  assert.ok(text.includes('those who made an if-then plan reached their goal more often than those who only held the goal: a medium to large difference'));
  assert.ok(text.includes('If it is Thursday\'s meeting and we reach item two, then I will ask my question.'));
  assert.ok(/short and used students/.test(text), 'the limit is said');
});

test('each study is told with its people, its comparison and its limits', () => {
  const v = lessonText('values');
  assert.ok(/one university in the United States/.test(v) && /waiting list/.test(v) && /put by chance into three groups/.test(v));
  assert.ok(/one study, at one university, with psychology students, and its authors include one of ACT's developers/.test(v));
  assert.ok(/The values group did not report less pain/.test(v) && /rated the pain lowest/.test(v));
  const c = lessonText('committed-action');
  assert.ok(/junior mental health workers/.test(c) && /psychological therapists/.test(c) && /There was no untreated group/.test(c));
  assert.ok(/work to do with a trained therapist/.test(c), 'planned exposure is therapist work');
  assert.ok(c.includes(`a review of ${FACTS.wolitzky.trials} trials found it did better than no treatment, a dummy treatment or other talking therapies (Wolitzky-Taylor and colleagues, 2008)`), 'the claim about exposure names a checked source');
  const e = lessonText('evidence');
  assert.ok(e.includes(FAIR_SUMMARY), 'the fair summary, word for word');
  assert.ok(e.includes('"Consider acceptance and commitment therapy (ACT) or cognitive behavioural therapy (CBT) for pain for people aged 16 years and over"'), 'the guideline\'s own words');
  assert.ok(H.STUDIES.nice2021.result.includes('Consider acceptance and commitment therapy (ACT) or cognitive behavioural therapy (CBT) for pain for people aged 16 years and over with chronic primary pain, delivered by healthcare professionals with appropriate training.'));
  assert.ok(e.includes('"not yet well-established for any disorder"') && e.includes('kept his verdict'));
  assert.ok(/Its authors are ACT researchers/.test(e) && /Many ACT trials were run by ACT researchers/.test(e));
  assert.ok(/Western Europe: fewer new disorders just after the course, but no difference at six months/.test(e) && /Türkiye: at six months, about 22 in 100/.test(e), 'the prevention trials are given as mixed, each with its timing');
  assert.ok(/It has not been tested as a treatment, and it is not one/.test(e));
});

/* ------------------------------------------------------------- 4. generated questions */

test('values/sort-goal-value: a goal has a finish line, a value has none', () => {
  // A goal names something that can be finished: a test, a date, a count, an amount.
  const finish = /\btest\b|by June|on Sunday|three times this week|by Friday|Save enough|in May|one book this month/;
  const way = /^(Being|Doing|Keeping|Looking|Treating|Speaking) /;
  const variants = eachVariant('values', 'sort-goal-value', (s) => {
    assert.deepEqual(s.buckets.map((b) => b.split(':')[0]), ['A value', 'A goal']);
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    assert.equal(new Set(items.map((i) => i.text)).size, 6, 'no duplicates');
    for (const it of items) {
      const isGoal = finish.test(it.text);
      assert.notEqual(isGoal, way.test(it.text), `"${it.text}" is clearly one or the other`);
      assert.equal(it.bucket, isGoal ? 1 : 0, `"${it.text}"`);
      assert.ok(it.why && it.why.length > 20);
    }
    assert.equal(items.filter((i) => i.bucket === 0).length, 3, 'three of each');
    for (const it of items) assert.ok(s.explain.includes(`"${it.text}"`), 'the explanation names every item');
  });
  assert.ok(variants > 50, `varied (${variants})`);
  for (const t of H.GOAL_ITEMS) assert.ok(finish.test(t) && !way.test(t), t);
  for (const t of H.VALUE_ITEMS) assert.ok(way.test(t) && !finish.test(t), t);
});

test('values/kinds: one value among a feeling, a rule and an outcome', () => {
  const kind = {
    feeling: /\bfeel(ing)?\b|nervous/i,
    rule: /\bshould\b|\bmust\b|\bought\b/i,
    outcome: /To be (loved|respected|thanked|popular)/,
    value: /To be a (patient|friend)|To do careful/,
  };
  const label = { value: /^A value/, feeling: /^A feeling/, rule: /^A rule from outside/, outcome: /^An outcome/ };
  const variants = eachVariant('values', 'kinds', (s) => {
    assert.equal(s.pairs.length, 4);
    const seen = new Set();
    for (const [statement, name] of s.pairs) {
      const k = classify(kind, statement, 'statement');
      assert.ok(label[k].test(name), `"${statement}" is matched with "${name}"`);
      seen.add(k);
    }
    assert.equal(seen.size, 4, 'one of each kind');
  });
  assert.ok(variants > 50, `varied (${variants})`);
  for (const [k, list] of Object.entries(H.KIND_ITEMS)) for (const t of list) assert.equal(classify(kind, t, 'pool'), k);
});

test('committed-action/hands-feet: a step can be filmed at a time or place', () => {
  // A step names when or where. The others name a feeling, a thought, other people's verdict, or nothing definite.
  const when = /on Monday at ten|tonight|before supper|at lunch|after breakfast|at seven/;
  const notDoable = /^Feel |^Stop having|^Be liked|somehow|^Not be nervous|^Be chosen/;
  const variants = eachVariant('committed-action', 'hands-feet', (s) => {
    assert.deepEqual(s.buckets, ['A step that can be taken', 'Not a step']);
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    for (const it of items) {
      const step = when.test(it.text);
      assert.notEqual(step, notDoable.test(it.text), `"${it.text}" is clearly one or the other`);
      assert.equal(it.bucket, step ? 0 : 1, `"${it.text}"`);
      assert.ok(it.why && it.why.length > 20);
    }
    assert.equal(items.filter((i) => i.bucket === 0).length, 3);
  });
  assert.ok(variants > 50, `varied (${variants})`);
});

test('committed-action/match-barriers: each inner barrier meets its skill', () => {
  const kind = {
    'Stepping back from thoughts': /^The thought /,
    'Making room for feelings': /feeling in his stomach|wave of dread|strong urge/,
    'Coming back to now': /keeps replaying|attention drifts|reliving/,
    'The part of you that notices': /^The story /,
  };
  const variants = eachVariant('committed-action', 'match-barriers', (s) => {
    assert.equal(s.pairs.length, 4);
    const seen = new Set();
    for (const [barrier, name] of s.pairs) {
      assert.equal(name, classify(kind, barrier, 'barrier'), `"${barrier}"`);
      seen.add(name);
    }
    assert.equal(seen.size, 4, 'one barrier for each of the four skills');
  });
  assert.ok(variants > 50, `varied (${variants})`);
  // The four names are the course's shared names, and the teaching table gives the same pairing.
  assert.deepEqual(Object.keys(kind), PROCESSES.slice(0, 4).map((p) => p.name));
  const table = stepText(fixed('committed-action', 'teach-barriers'));
  for (const row of table.matchAll(/\| ([^|]+) \| \*\*([^*]+)\*\* \(lesson (\d)\) \|/g)) {
    assert.equal(row[2], classify(kind, row[1], 'taught barrier'));
    assert.equal(Number(row[3]), PROCESSES.findIndex((p) => p.name === row[2]) + 3, 'the lesson number is the skill\'s own lesson');
  }
});

test('committed-action/pick-next: after stopping, a smaller step and no self-attack', () => {
  const people = { Sofia: /Saturday/, Chidi: /study|page/, Arjun: /bedtime/, Marta: /father|him/ };
  const variants = eachVariant('committed-action', 'pick-next', (s, text) => {
    const who = Object.keys(people).find((n) => text.includes(`${n} `));
    assert.ok(who && CAST.doing.includes(who), 'one of this part\'s people');
    const right = s.options.find((o) => o.correct);
    assert.ok(/smaller step/.test(right.text) && /Notice/.test(right.text));
    for (const o of s.options) if (!o.correct) assert.ok(/never to miss|double|never real|guilt has passed/.test(o.text), `"${o.text}" is one of the four slips`);
    assert.equal(s.options.length, 4);
    assert.ok(s.explain.includes(who) && people[who].test(s.explain), 'the smaller step fits the person');
    assert.ok(people[who].test(text), 'the story fits the person');
  });
  assert.ok(variants > 12, `varied (${variants})`);
});

test('evidence/sort-comparisons: what the comparison group was given', () => {
  const kind = {
    'A waiting list': /told they will get it in three months|on the clinic's list|promised a place on the next one/,
    'Usual care': /normally does|ordinary appointments|family doctor as they would have anyway/,
    'An attention group': /friendly counsellor|supportive meetings|general health talks/,
    'An established therapy': /sessions of CBT|already shown to help|guidelines already recommend/,
  };
  const variants = eachVariant('evidence', 'sort-comparisons', (s) => {
    assert.equal(s.pairs.length, 4);
    const seen = new Set();
    for (const [trial, name] of s.pairs) {
      assert.equal(name, classify(kind, trial, 'trial'), `"${trial}"`);
      seen.add(name);
    }
    assert.equal(seen.size, 4);
  });
  assert.ok(variants > 50, `varied (${variants})`);
  // The hook teaches the same four names, and asks which is the easiest test.
  const hook = fixed('evidence', 'hook');
  assert.deepEqual(hook.options.map((o) => o.text), Object.keys(kind));
  assert.equal(hook.options.find((o) => o.correct).text, 'A waiting list');
});

test('evidence/convincing: what makes a trial a harder test', () => {
  const stronger = /by chance|another established therapy|did not know who was in which group|Several hundred|two years|no stake/;
  const weaker = /only comparison was a waiting list|Twelve people|only measure was a questionnaire|invented the therapy|the week the therapy ended|chose for themselves/;
  const variants = eachVariant('evidence', 'convincing', (s) => {
    assert.deepEqual(s.buckets, ['More convincing', 'Less convincing']);
    const items = itemsOf(s);
    assert.equal(items.length, 6);
    for (const it of items) {
      assert.notEqual(stronger.test(it.text), weaker.test(it.text), `"${it.text}" is clearly one or the other`);
      assert.equal(it.bucket, stronger.test(it.text) ? 0 : 1, `"${it.text}"`);
      assert.ok(it.why && it.why.length > 20);
    }
    assert.equal(items.filter((i) => i.bucket === 0).length, 3);
  });
  assert.ok(variants > 50, `varied (${variants})`);
});

test('the fixed graded steps have the answers this file expects', () => {
  const correct = (lesson, id) => fixed(lesson, id).options.filter((o) => o.correct).map((o) => o.text);
  assert.deepEqual(correct('values', 'still-open'), ['Nothing: she can still act on it this week, in other ways']);
  assert.deepEqual(correct('values', 'what-shown'), ['Promising, and thin: a few small, short studies, mostly with students']);
  assert.deepEqual(correct('values', 'caution-check'), ['As information: it shows where his next small step is']);
  assert.deepEqual(correct('committed-action', 'noor-thursday'), ['She acted on her value with the fear still present']);
  assert.deepEqual(correct('committed-action', 'evidence-check'), ['A therapy of planned, valued activity did as well as CBT for these adults']);
  assert.deepEqual(correct('evidence', 'read-forest'), ['No difference between ACT and established therapies was shown']);
  assert.deepEqual(correct('evidence', 'help-check'), ['Talk to a doctor or mental health professional now. A book can go alongside']);
  assert.deepEqual(correct('evidence', 'summary-check').sort(), ['ACT does about as well as established therapies such as CBT', 'ACT does better than a waiting list', 'ACT does better than usual care']);
  assert.equal(correct('evidence', 'limits-check').length, 3);
  // The fill steps: the starred choice of each blank.
  const stars = (lesson, id) => [...raw(lesson, id).template.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].split('|').filter((o) => o.startsWith('*')).map((o) => o.slice(1)));
  assert.deepEqual(stars('values', 'rewrite'), [['loving'], ['speak up for what I care about'], ['choose']]);
  assert.deepEqual(stars('committed-action', 'build'), [['help at four training sessions'], ['message the coach tonight'], ['at seven, on the sofa']]);
  // Sorting inside barriers from outside ones: a thought, a feeling and a story are inside.
  const inside = /^The thought|knot in the stomach|^The story/;
  for (const it of itemsOf(fixed('committed-action', 'inside-outside'))) assert.equal(it.bucket, inside.test(it.text) ? 0 : 1, it.text);
  // Noor's Thursday on the six-part map: the six shared names, in the order of the map, each with its moment.
  const moment = { defusion: /lets it be a thought/, acceptance: /lets both be there/, present: /attention back/, self: /a story she has/, values: /what this is for/, action: /asks her one question/ };
  const map = fixed('committed-action', 'map');
  assert.deepEqual(map.pairs.map((p) => p[0]), PROCESSES.map((p) => p.name));
  map.pairs.forEach(([, text], i) => assert.ok(moment[PROCESSES[i].id].test(text), `${PROCESSES[i].name}: ${text}`));
});

/* ------------------------------------------------------------------ 5. the interact step */

test('values/choice-point accepts exactly the right sorting of Noor\'s six moves', () => {
  const step = raw('values', 'choice-point');
  checked.add('values/choice-point');
  // Typed here from the meaning of each move: what is it for?
  const key = { silent: 'away', message: 'away', ready: 'away', written: 'towards', ask: 'towards', add: 'towards' };
  const model = normalise(step.widget);
  assert.deepEqual(model.cards.map((c) => c.id).sort(), Object.keys(key).sort());
  for (const c of model.cards) {
    const awayWords = /to let the moment pass|so that she need not speak|when I feel ready/.test(c.text);
    assert.equal(awayWords ? 'away' : 'towards', key[c.id], c.text);
  }
  // The cards are not laid out in a pattern that gives the answer away (two columns in the tray).
  const order = model.cards.map((c) => key[c.id]);
  assert.ok(new Set(order.filter((_, i) => i % 2 === 0)).size === 2 && new Set(order.filter((_, i) => i % 2 === 1)).size === 2);
  const ids = model.cards.map((c) => c.id);
  let accepted = 0;
  for (let n = 0; n < 3 ** ids.length; n++) {            // every card: tray, away or towards
    const placed = {};
    ids.forEach((id, i) => { placed[id] = [null, 'away', 'towards'][Math.floor(n / 3 ** i) % 3]; });
    const state = { ...summarise(placed, model), selected: null };
    const verdict = step.check(state);
    const right = ids.every((id) => placed[id] === key[id]);
    if (right) { assert.equal(verdict, true); accepted++; }
    else assert.ok(verdict === false || (typeof verdict === 'string' && verdict.length > 10), `a wrong sorting gets feedback: ${JSON.stringify(placed)}`);
    if (!state.complete) assert.ok(/still to go/.test(verdict), 'an unfinished sorting is told how many are left');
  }
  assert.equal(accepted, 1);
  const solved = { ...summarise(cleanPlaced(step.solution.placed, model), model), selected: null };
  assert.equal(step.check(solved), true, 'the solution passes');
  // What shows up is on the diagram, in Noor's own words from the shared helper.
  assert.ok(model.hooks.some((t) => t.includes(NOOR.thought)));
  // The finished example in the teaching step before it is a read-only figure with one move on each path.
  const fig = fixed('values', 'teach-moves').figure;
  assert.equal(fig.type, 'choice-point');
  assert.equal(fig.static, true);
  const shown = summarise(normalise(fig).placed, normalise(fig));
  assert.deepEqual([shown.away.length, shown.towards.length, shown.complete], [1, 1, true]);
  assert.ok(fig.alt.length > 80);
});

/* ---------------------------------------------------------------------------- 6. care */

test('getting help: the crisis pointers, the emergency line and safe wording (lesson 9)', () => {
  assert.equal(lessons.evidence.tone, 'sober', 'the whole lesson is sober');
  const help = fixed('evidence', 'getting-help');
  const now = fixed('evidence', 'help-now');
  assert.equal(help.type, 'info');
  assert.equal(now.type, 'info');
  const steps = lessons.evidence.steps.map((s) => s.id);
  assert.equal(steps.indexOf('help-now'), steps.indexOf('getting-help') + 1, 'the two getting-help screens are together');
  const text = stepText(now);
  assert.ok(text.includes(crisisPointers()), 'the crisis pointers, from the shared helper');
  assert.ok(/:::note Help at any hour/.test(now.text));
  assert.ok(text.includes('call your local emergency number or a crisis line straight away'));
  assert.ok(/with support, most people come through such a time/.test(text), 'help works and people recover');
  assert.ok(/chest pain or trouble breathing: call your local emergency number/.test(text));
  assert.ok(!/method|overdose|pills|common|many people (have|think)/i.test(text), 'no method, no detail, not presented as common');
  // Suicide is mentioned in that step only (and, as "keep yourself safe", in the recap).
  for (const s of resolved('evidence')) if (s.id !== 'help-now') assert.ok(!/suicid|ending their life|self-harm/i.test(stepText(s)), `${s.id} does not mention it`);
  for (const lesson of ['values', 'committed-action']) assert.ok(!/suicid|ending their life|self-harm/i.test(lessonText(lesson)));
  assert.ok(lessons.evidence.recap.some((r) => r.includes('call your local emergency number or a crisis line')));
  // When, who, and the agreement with the Sleep and Mind course's account of getting help.
  const h = stepText(help);
  assert.ok(/last for weeks, get in the way of daily life, or frighten you/.test(h));
  assert.ok(/A doctor or a mental health professional/.test(h) && /differ by country/.test(h));
  assert.ok(/The first thing tried does not always fit/.test(h) && /most people who get help improve/.test(h));
  assert.ok(/ACT is one of several with good evidence/.test(h) && /training and which approach/.test(h));
  assert.ok(/poverty, unsafe housing, discrimination and illness are real causes of distress/.test(h), 'the structural line');
  assert.ok(/No list of symptoms is needed/.test(h), 'no checklist');
  // The source of the lesson calls the shared helper and holds no telephone number.
  assert.ok(sources.evidence.includes('${crisisPointers()}'));
});

test('no telephone number is typed into a lesson file', () => {
  for (const lesson of LESSONS) {
    for (const line of CRISIS_LINES) assert.ok(!sources[lesson].includes(line.number), `${lesson}: ${line.number}`);
    assert.ok(!/\b\d{2,3}[ -]\d{3,4}\b/.test(sources[lesson].replace(/\d{4}-\d{4}/g, '')), `${lesson}: nothing shaped like a telephone number`);
    assert.ok(!/\btel:|\bphone number\b/i.test(sources[lesson]));
  }
});

test('the learner is never assessed: no question about their own state, and no score', () => {
  const own = /\byour (own )?(mood|symptoms?|diagnos[ie]s|history|medicines?|medication|thoughts?|feelings?|worries|fears?|anxiety|sleep|weight|childhood|past)\b/i;
  for (const lesson of LESSONS) {
    for (const s of resolved(lesson)) {
      const ask = flat(`${s.title || ''} ${s.text || ''} ${s.template || ''}`);
      if (s.type !== 'info') assert.ok(!own.test(ask), `${lesson}/${s.id} does not ask for the learner's own state`);
      assert.ok(!/\byour (score|total|result|type|level|profile)\b/i.test(stepText(s)), `${lesson}/${s.id} gives no score`);
      assert.ok(!['numeric', 'slider', 'short'].includes(s.type), `${lesson}/${s.id}: nothing typed in or rated`);
      if (s.type === 'reflect' && /\byou(r)?\b/i.test(s.text) && /your (life|street)|matters to you/.test(s.text)) {
        assert.equal(s.personal, true, `${lesson}/${s.id}: a reflection on the learner's life is never judged`);
        assert.ok(/Nothing you write here is checked or judged/.test(s.text));
        assert.ok(/There is no right answer/.test(s.model));
      }
      // Every graded step is about a made-up person or about the studies.
      if (isGraded(s)) assert.ok(!/\b(you|your)\b/i.test(flat(s.text).replace(/"[^"]*"/g, '')), `${lesson}/${s.id} is not about the learner`);
    }
    assert.equal(lessons[lesson].steps.filter((s) => s.type === 'reflect').length, 1);
  }
  assert.equal(raw('values', 'reflect').personal, true);
  assert.equal(raw('committed-action', 'reflect').personal, true);
  // The questionnaires are described, never given: one item quoted, and the lesson says so.
  const m = stepText(fixed('evidence', 'mechanism'));
  assert.ok(/It is quoted as an example\. This course gives no questionnaire\./.test(m));
  assert.equal((lessonText('evidence').match(/afraid of my feelings/g) || []).length, 1, 'one item, once');
  assert.ok(/This course gives you no questionnaire/.test(stepText(fixed('values', 'look'))));
});

test('try-it steps are optional, mild, ungraded and offer another way', () => {
  const line = 'This is not the place for painful memories, trauma or anything that feels overwhelming. Those are for work with a trained professional.';
  for (const lesson of ['values', 'committed-action']) {
    assert.ok(TRY_IT[lesson].length >= 1 && TRY_IT[lesson].length <= 2, `${lesson} has one or two try-it steps`);
    for (const id of TRY_IT[lesson]) {
      const s = fixed(lesson, id);
      const text = stepText(s);
      assert.equal(s.type, 'info', `${lesson}/${id} is ungraded`);
      assert.ok(/optional/i.test(s.title) && /\*\*Optional/.test(s.text), 'says it is optional');
      assert.ok(/mild and everyday/.test(text), 'asks only for something mild and everyday');
      assert.ok(/Stop at any point/.test(text), 'can be stopped');
      assert.ok(/in your head/.test(text) && /Nothing is typed/.test(text), 'done in the head, nothing typed');
      assert.ok(/If you would rather not use (your own life|anything of your own), .*Noor/.test(text), 'offers a made-up alternative');
      assert.ok(text.includes(line), 'says what it is not the place for');
      assert.equal(s.tone, 'sober');
    }
    assert.equal(lessonText(lesson).split(line).length - 1, 1, `${lesson}: that line appears once`);
    // Every step whose title says "Try it" is in the list above.
    assert.deepEqual(lessons[lesson].steps.filter((s) => /^Try it/.test(s.title || '')).map((s) => s.id), TRY_IT[lesson]);
  }
  // The list of qualities in lesson 7 is the course's own, and nothing is done with a pick.
  assert.equal(H.QUALITIES.length, 12);
  assert.ok(/There are no right picks\. Nothing is typed, kept or scored\./.test(stepText(fixed('values', 'look'))));
});

test('the sober tone is set wherever the brief asks for it', () => {
  const heavy = /suicid|ending their life|self-harm|trauma|abuse|mistreat|psychosis|psychotic|chronic (primary )?pain|long-term pain|addiction|depression|refugee|bereave|serious illness/i;
  let found = 0;
  for (const lesson of LESSONS) {
    for (const s of resolved(lesson)) {
      if (!heavy.test(stepText(s))) continue;
      found++;
      assert.ok(isSober(lesson, s), `${lesson}/${s.id} is sober`);
    }
  }
  assert.ok(found >= 10);
  for (const id of ['teach-outside', 'inside-outside', 'evidence-action', 'evidence-check']) assert.equal(raw('committed-action', id).tone, 'sober');
});

test('acceptance has edges, and outside barriers are solved, not accepted (lesson 8)', () => {
  const t = stepText(fixed('committed-action', 'teach-outside'));
  assert.ok(/inside the skin/.test(t) && /never for putting up with mistreatment, danger, or a situation that can and should be changed/.test(t));
  assert.ok(/problem-solving/.test(t));
  const shout = itemsOf(fixed('committed-action', 'inside-outside')).find((i) => /shouts/.test(i.text));
  assert.equal(shout.bucket, 1);
  assert.ok(/mistreatment/.test(shout.why) && /never asks anyone to accept/.test(shout.why));
  // Lesson 9 says the structural line once, in its own words.
  assert.equal((lessonText('evidence').match(/poverty/g) || []).length, 1);
});

test('Noor keeps to her facts, and is not cured', () => {
  for (const lesson of ['values', 'committed-action']) assert.ok(lessonText(lesson).includes(NOOR.thought), `${lesson} returns to Noor`);
  assert.ok(lessonText('values').includes(NOOR.value) && lessonText('values').includes(NOOR.story));
  const thursday = fixed('committed-action', 'noor-thursday');
  assert.ok(/Her heart is still going as she sits back/.test(thursday.text));
  assert.ok(/This course does not say the fear went away/.test(thursday.explain));
  const wrong = thursday.options.find((o) => /overcome her fear/.test(o.text));
  assert.ok(wrong && !wrong.correct && wrong.why);
  for (const lesson of LESSONS) assert.ok(!/Noor('s| has| was)? (diagnos|disorder|social anxiety|cured)/i.test(lessonText(lesson)), 'Noor has no diagnosis');
  assert.ok(lessonText('committed-action').includes('If it is Thursday\'s meeting'));
});

test('only this part\'s names, the shared names of the skills, and the course\'s fixed words', () => {
  const others = [...CAST.idea, ...CAST.aware];
  const mine = [...CAST.doing, NOOR.name];
  const first = (lesson, seed) => lessonText(lesson, seed);
  for (const lesson of LESSONS) {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const text = first(lesson, seed);
      for (const n of others) assert.ok(!new RegExp(`\\b${n}\\b`).test(text), `${lesson}: ${n} belongs to another part`);
      // Anyone who does something in a sentence ("Xxx sits", "Xxx's plan") is one of this part's people.
      for (const m of text.matchAll(/\b(\p{Lu}\p{Ll}+)(?:'s (?:plan|value|week|season|question|father|Thursday|choice point)| (?:sits|plays|wants|knows|has felt|offered|planned|meant|expects|cannot play)\b)/gu)) {
        assert.ok(mine.includes(m[1]) || ['She', 'He'].includes(m[1]), `${lesson}: "${m[1]}" is one of this part's names`);
      }
    }
  }
  for (const n of CAST.doing) assert.ok(LESSONS.some((l) => lessonText(l).includes(n)), `${n} appears`);
  // Each name stands for one person: one fact each, wherever they appear.
  const all = LESSONS.map((l) => lessonText(l)).join(' ');
  assert.ok(/Arjun wants to be a father/.test(all) && /Marta's father/.test(all) && /Chidi failed an accountancy exam/.test(all) && /Sofia plays football/.test(all));
  // The six skills go by the shared names. The two of these lessons are named on the map in their own lesson.
  assert.ok(stepText(fixed('values', 'teach-values')).includes('**Knowing what matters**'));
  assert.ok(stepText(fixed('committed-action', 'teach-committed')).includes('**Doing what matters**'));
  assert.deepEqual(PROCESSES.map((p) => p.name), ['Stepping back from thoughts', 'Making room for feelings', 'Coming back to now', 'The part of you that notices', 'Knowing what matters', 'Doing what matters']);
  for (const lesson of LESSONS) {
    const text = lessonText(lesson);
    assert.ok(!/cognitive defusion|observing self|observer self|self as context|the six processes|hexaflex/i.test(text), `${lesson}: no other names for the skills`);
    assert.ok(!/—|–/.test(text), `${lesson}: no dashes as punctuation`);
    assert.ok(!/\bbehavior|\bpractice\b(?= (it|the|this|a)\b)/.test(text), `${lesson}: British or neutral spelling`);
    // "ACT" after the first full naming in each lesson.
    const full = text.indexOf('cceptance and commitment therapy (ACT)');
    const bare = text.search(/\bACT\b/);
    assert.ok(full >= 0 && bare > full, `${lesson}: named in full before "ACT" is used alone`);
  }
  assert.ok(/workability/.test(lessonText('values')), 'the yardstick word is used');
  assert.ok(lessonText('committed-action').includes('psychological flexibility'));
});

test('honest size: no claim that ACT beats CBT, works for everything, or changes the brain', () => {
  const over = /better than CBT|superior to CBT|beats? (CBT|all the others)|works for every(thing| problem)|rewire|amygdala|revolutionary|breakthrough|proven to|will change your life|cures?\b/i;
  for (const lesson of LESSONS) {
    for (const s of resolved(lesson)) {
      // Such a claim may appear only as a wrong option (with its correction) or in a quoted remark to be answered.
      const own = flat([s.type === 'reflect' ? '' : s.text, s.explain, s.model, ...(s.options || []).filter((o) => o.correct).map((o) => o.text)].filter(Boolean).join(' '));
      assert.ok(!over.test(own), `${lesson}/${s.id}: ${own.match(over)}`);
      for (const o of s.options || []) if (over.test(o.text)) assert.ok(!o.correct && o.why, `${lesson}/${s.id}: "${o.text}" is a wrong option with a reason`);
    }
    for (const r of lessons[lesson].recap) assert.ok(!over.test(r));
  }
  const e = lessonText('evidence');
  assert.ok(/no more than CBT/.test(e) && /about as well as established therapies such as CBT, not better/.test(e));
  // Fair to other therapies, and no advice to start, stop or change a treatment.
  for (const lesson of LESSONS) assert.ok(!/\b(stop|start|change|come off) (taking )?(your|the) (medicine|medication|tablets|therapy|treatment)/i.test(lessonText(lesson)));
  // One link to a free resource, on who.int, and no product, app or book recommended.
  const links = LESSONS.flatMap((l) => [...lessonText(l).matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1]));
  assert.deepEqual([...new Set(links)].sort(), ['https://findahelpline.com', 'https://www.who.int/publications/i/item/9789240003927']);
  assert.ok(!/The Weight Escape|Happiness Trap|\bapp\b/i.test(LESSONS.map((l) => lessonText(l)).join(' ')));
});

/* -------------------------------------------------------------- 7. the widget's logic */

test('choice-point: normalise fills in ids, drops duplicates and ignores unknown placements', () => {
  const m = normalise({ situation: 'S', hooks: ['a', '', 'b'], value: 'V', cards: ['one', { id: 'x', text: 'two' }, { id: 'x', text: 'again' }, { text: 'three' }], placed: { c1: 'towards', x: 'sideways', nobody: 'away' } });
  assert.deepEqual(m.cards, [{ id: 'c1', text: 'one' }, { id: 'x', text: 'two' }, { id: 'c4', text: 'three' }]);
  assert.deepEqual(m.placed, { c1: 'towards', x: null, c4: null });
  assert.deepEqual(m.hooks, ['a', 'b']);
  assert.equal(m.labels.towardsHint, 'V', 'the towards path is captioned with the value');
  assert.equal(normalise({ labels: { towardsHint: 'the swim' }, value: 'V' }).labels.towardsHint, 'the swim', 'unless the spec gives its own caption');
  assert.deepEqual(normalise().cards, []);
  assert.deepEqual(SIDES, ['away', 'towards']);
});

test('choice-point: place, summarise and describe', () => {
  const m = normalise({ situation: 'The alarm goes.', hooks: ['"Five more minutes"'], value: 'the early swim', cards: [{ id: 'a', text: 'Turns over' }, { id: 'b', text: 'Feet on the floor' }, { id: 'c', text: 'Checks messages' }] });
  let p = m.placed;
  assert.deepEqual(summarise(p, m), { placed: { a: null, b: null, c: null }, towards: [], away: [], count: 0, complete: false });
  p = place(p, 'c', 'away', m);
  p = place(p, 'a', 'away', m);
  p = place(p, 'b', 'towards', m);
  assert.deepEqual(p, { a: 'away', b: 'towards', c: 'away' });
  assert.deepEqual(place(p, 'zzz', 'away', m), p, 'an unknown card changes nothing');
  assert.deepEqual(place(p, 'a', 'up', m), p, 'an unknown path changes nothing');
  assert.notEqual(place(p, 'a', 'towards', m), p, 'a new map each time');
  const sum = summarise(p, m, ['c', 'a', 'b']);
  assert.deepEqual(sum.away, ['c', 'a'], 'in the order they were placed');
  assert.deepEqual(sum.towards, ['b']);
  assert.deepEqual([sum.count, sum.complete], [3, true]);
  assert.deepEqual(summarise(p, m).away, ['a', 'c'], 'card order when no order is given');
  p = place(p, 'a', null, m);
  assert.deepEqual([summarise(p, m).count, summarise(p, m).complete], [2, false]);
  assert.deepEqual(cleanPlaced({ a: 'towards' }, m), { a: 'towards', b: null, c: null }, 'cards not mentioned go back to the tray');
  assert.equal(summarise({}, normalise({})).complete, false, 'nothing to place is not complete');
  const words = describe(p, m);
  assert.equal(words, 'The situation: The alarm goes. What shows up: "Five more minutes". Away path: Checks messages. Towards path, the early swim: Feet on the floor. 1 still to place.');
  assert.ok(!/still to place/.test(describe(place(p, 'a', 'away', m), m)));
  assert.ok(/Away path: empty\./.test(describe({}, m)));
});

test('choice-point: the gallery examples are valid specs', () => {
  assert.ok(examples.length >= 2);
  for (const ex of examples) {
    assert.equal(ex.spec.type, 'choice-point');
    assert.ok(ex.title.startsWith('choice-point'));
    const m = normalise(ex.spec);
    assert.ok(m.cards.length >= 2 && m.situation);
    for (const side of Object.values(ex.spec.placed || {})) assert.ok(SIDES.includes(side));
    JSON.stringify(summarise(m.placed, m));
  }
  assert.ok(examples.some((ex) => ex.spec.static), 'one example is a finished figure');
  // The widget file names nobody from the lessons' cast in its interactive example (the gallery is not a lesson).
  assert.ok(examples[0].spec.cards.every((c) => !/Noor/.test(c.text)));
});

/* ----------------------------------------------------------------- nothing left out */

test('every generated step and every interact step has its own test above', () => {
  for (const lesson of LESSONS) {
    const gen = lessons[lesson].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(gen.sort(), [...GENERATED[lesson]].sort(), `${lesson}: generated steps`);
    for (const id of gen) assert.ok(tested.has(`${lesson}/${id}`), `${lesson}/${id} was re-derived`);
    const inter = lessons[lesson].steps.filter((s) => s.type === 'interact').map((s) => s.id);
    assert.deepEqual(inter, INTERACTS[lesson], `${lesson}: interact steps`);
    for (const id of inter) assert.ok(checked.has(`${lesson}/${id}`), `${lesson}/${id} was checked`);
    for (const s of lessons[lesson].steps.filter((x) => x.review)) assert.ok(s.id && (s.gen || s.explain), `${lesson}/${s.id}`);
  }
});
