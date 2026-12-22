// Independent checks of "Acceptance and Commitment Therapy", lessons 4 to 6
// (acceptance, present-moment, observing-self).
//
// 1. Structure: ids and order match course.js, step counts, a teaching screen before every graded step,
//    review steps that stand alone, steps where the learner does more than pick an option, recap and closing line.
// 2. A second, separately typed table of the key numbers (each with its source) is compared with the tables in
//    content/courses/act/helpers-aware.js, with the sentences the lessons show, and (for the review of
//    mindfulness trials) with the Sleep, Stress and Mental Health course.
// 3. Every generated question is re-solved from its own wording, with this file's own keyword tables.
// 4. The interact steps are fed states built here, from the widget's model worked out again in this file.
// 5. Care (the course brief's list): no step asks for the learner's own mood, symptoms, history or thoughts, nothing
//    totals a score, every "try it" step is ungraded, optional, mild and (for attention) outward first and eyes
//    open, the adverse-effects evidence is stated, tone on the sober steps, the edges of acceptance in lesson 4,
//    every study named in a lesson in the study table, no telephone number, only this part's made-up names and
//    Noor, and the skill names of the shared helper.
// 6. Unit tests of the two-dials widget's logic.
//
//   node --test tests/act-aware.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/act/course.js';
import * as S from '../content/courses/act/helpers.js';
import * as H from '../content/courses/act/helpers-aware.js';
import { MINDFULNESS as SLEEP_MIND_MINDFULNESS } from '../content/courses/sleep-mind/helpers.js';
import { TOTAL, WILLING, DEFAULT_SERIES, cleanSeries, feelingAt, view, afterPush, describe, examples } from '../src/widgets/two-dials.js';

const SEEDS = 200;
const COURSE_IDS = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
const LESSONS = ['acceptance', 'present-moment', 'observing-self'];
/** Every generated step. Each one is re-derived by a test below; a later test keeps this list complete. */
const GENERATED = {
  acceptance: ['willing', 'edges-sort', 'not'],
  'present-moment': ['where', 'wandered', 'mixed'],
  'observing-self': ['sort-three', 'have-sort', 'not-check'],
};
const REVIEW = GENERATED;
/** Steps about panic disorder, distress in a laboratory, mistreatment, abuse, harm from meditation or dissociation. */
const SOBER = {
  acceptance: ['edges', 'edges-sort', 'co2', 'lab', 'kohl'],
  'present-moment': ['side', 'unpleasant', 'claims'],
  'observing-self': ['not', 'not-check'],
};
/** The "try it" steps; `attention` marks exercises that move attention, `inward` the ones that turn it inward. */
const TRY_IT = {
  acceptance: [{ id: 'try-urge', inward: true }],
  'present-moment': [{ id: 'try-outward', attention: true }, { id: 'try-inward', attention: true, inward: true }],
  'observing-self': [{ id: 'try-notice', attention: true, inward: true }],
};
const tested = new Set();

const lessons = {};
const rawLessons = {};
const sources = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/act/lessons/${id}.js`);
  rawLessons[id] = mod.default;
  lessons[id] = normalizeLesson(mod.default, 'act', id);
  sources[id] = readFileSync(new URL(`../content/courses/act/lessons/${id}.js`, import.meta.url), 'utf8');
}
const helperSource = readFileSync(new URL('../content/courses/act/helpers-aware.js', import.meta.url), 'utf8');

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const fixed = (lesson, id, seed = 1) => resolveStep(raw(lesson, id), makeRng(seed), id);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const classify = (table, text, what) => {
  const hits = Object.keys(table).filter((k) => table[k].test(text));
  assert.equal(hits.length, 1, `${what}: expected exactly one match, got [${hits.join(', ')}] for: ${text}`);
  return hits[0];
};
/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'mode', 'kind', 'tone', 'era', 'shape', 'colors', 'controls', 'span', 'who', 'feeling']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
const stepText = (lesson, id, seed = 1) => visible(fixed(lesson, id, seed)).map(flat).join(' \n ');
function lessonText(lesson, seeds = [1, 2, 3, 4, 5, 6, 7, 8], { lines = false } = {}) {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (const seed of (step.gen ? seeds : [1])) out.push(...visible(resolveStep(step, makeRng(seed), step.id)));
  }
  out.push(...rawLessons[lesson].recap, rawLessons[lesson].next);
  // with `lines`, a line break (the end of a list item or paragraph) counts as the end of a sentence
  return out.map((t) => flat(lines ? String(t).replace(/\s*\n\s*/g, '. ') : t));
}
const allText = (lesson) => lessonText(lesson).join(' \n ');

/** Run a generated step with many seeds and hand each concrete step to `verify`. */
function eachVariant(lesson, id, verify, count = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < count; k++) {
    const seed = 7001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    texts.add(flat(s.text) + JSON.stringify((s.items || s.options || []).map((o) => o.text).sort()));
    assert.ok(s.explain && flat(s.explain).length > 30, `${lesson}/${id} seed ${seed}: has an explanation`);
    verify(s, seed);
  }
  assert.ok(texts.size >= 4, `${lesson}/${id}: at least four different variants (got ${texts.size})`);
}
const oneCorrect = (s, what) => {
  const right = s.options.filter((o) => o.correct);
  assert.equal(right.length, 1, `${what}: exactly one correct option`);
  assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, `${what}: options are all different`);
  for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${what}: wrong option "${o.text}" says why`);
  return right[0];
};
/** A bucket step sorted by this file's own rule: every item is in the bucket the rule gives, and each says why. */
function checkSort(s, rule, what) {
  for (const item of s.items) {
    assert.equal(s.buckets[item.bucket], s.buckets[rule(item.text)], `${what}: "${item.text}"`);
    assert.ok(item.why && item.why.length > 20, `${what}: "${item.text}" says why`);
  }
  assert.equal(new Set(s.items.map((i) => i.text)).size, s.items.length, `${what}: no item twice`);
}
/** The quoted items of an explanation, in order. */
const quoted = (text) => [...flat(text).matchAll(/"([^"]+?)"(?=[,;.]|\s(?:and)\s)/g)].map((m) => m[1]);

/* This file's own record of who is who (typed separately from the helper). */
const NAMES = ['Yusuf', 'Daniela', 'Leilani', 'Piotr'];
const PRONOUN = { Yusuf: 'he', Daniela: 'she', Leilani: 'she', Piotr: 'he' };

/* ------------------------------------------------------------------------------------------- 1. structure */

test('the three lessons are lessons 4 to 6 of the course, in order, in the chapters the syllabus gives', () => {
  assert.deepEqual(COURSE_IDS.slice(3, 6), LESSONS);
  const open = course.chapters.find((c) => c.title === 'Open up');
  const here = course.chapters.find((c) => c.title === 'Be here');
  assert.deepEqual(open.lessons.map((l) => l.id), ['defusion', 'acceptance']);
  assert.deepEqual(here.lessons.map((l) => l.id), ['present-moment', 'observing-self']);
  for (const id of LESSONS) assert.equal(rawLessons[id].id, id);
});

test('step counts, no three info screens in a row, recap and closing line', () => {
  for (const id of LESSONS) {
    const L = rawLessons[id];
    assert.ok(L.steps.length >= 12 && L.steps.length <= 18, `${id}: ${L.steps.length} steps`);
    let run = 0;
    for (const s of L.steps) { run = s.type === 'info' ? run + 1 : 0; assert.ok(run < 3, `${id}: three info steps in a row at ${s.id}`); }
    assert.ok(L.recap.length >= 3 && L.recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    assert.match(L.next, /^Next: /, `${id}: the closing line points on`);
    assert.equal(new Set(L.steps.map((s) => s.id)).size, L.steps.length, `${id}: step ids are unique`);
    assert.notEqual(L.steps[L.steps.length - 1].type, 'info', `${id}: ends on a check or a reflection`);
    assert.notEqual(L.tone, 'sober', `${id}: the lesson as a whole is not sober`);
  }
  // each closing line names what the next lesson is about
  assert.match(rawLessons.acceptance.next, /attention/);
  assert.match(rawLessons['present-moment'].next, /notices/);
  assert.match(rawLessons['observing-self'].next, /Values/);
});

test('a teaching screen comes before every graded step, and every graded step has feedback', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(3), s.id));
    const firstGraded = steps.findIndex((s) => s.graded);
    assert.ok(firstGraded > 0, `${id}: has graded steps`);
    assert.ok(steps.filter((s) => s.type === 'info').length >= 3, `${id}: at least three teaching screens`);
    for (const s of steps.filter((x) => x.graded)) {
      assert.ok(s.explain && flat(s.explain).length > 30, `${id}/${s.id}: has an explanation`);
      const before = steps.slice(0, steps.indexOf(s));
      assert.ok(before.some((x) => x.type === 'info' || (x.type === 'interact' && !x.graded)), `${id}/${s.id}: a teaching screen or exploration comes before it`);
    }
    const predictions = steps.filter((s) => s.mode === 'predict');
    assert.ok(predictions.length <= 2, `${id}: at most two predictions`);
    assert.ok(steps.filter((s) => s.graded).length >= 4, `${id}: at least four graded steps`);
  }
});

test('every lesson has at least two steps where the learner does more than pick an option', () => {
  for (const id of LESSONS) {
    const doing = rawLessons[id].steps.filter((s) => ['bucket', 'match', 'fill', 'order', 'interact'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.length} doing steps`);
  }
});

test('review steps: two to four in each lesson, each standing alone and restating its idea', () => {
  for (const id of LESSONS) {
    const marked = rawLessons[id].steps.filter((s) => s.review).map((s) => s.id);
    assert.deepEqual(marked, REVIEW[id], `${id}: review steps`);
    assert.ok(marked.length >= 2 && marked.length <= 4);
    for (const sid of marked) {
      for (const seed of [1, 2, 3]) {
        const s = fixed(id, sid, seed);
        const text = flat(s.text);
        assert.doesNotMatch(text, /as we (just )?saw|above|earlier|previous|the diagram|the last screen|this lesson|lesson \d/i, `${id}/${sid}: does not lean on its neighbours`);
        assert.ok(s.graded && s.mode !== 'predict', `${id}/${sid}: is a graded step`);
        assert.match(text, /^In ACT|^ACT uses|^Attention can be/, `${id}/${sid}: opens by restating the idea it tests`);
      }
    }
  }
});

test('every figure has alt text; only drawn diagrams and this course\'s widgets; no web picture', () => {
  for (const id of LESSONS) {
    for (const s of lessons[id].steps) {
      const r = resolveStep(s, makeRng(1), s.id);
      for (const f of [...(r.figures || []), ...(r.widget ? [r.widget] : [])]) {
        assert.ok(f.alt && f.alt.length > 20, `${id}/${s.id}: figure of type ${f.type} has alt text`);
        assert.ok(['svg', 'two-dials', 'grid', 'timeline'].includes(f.type), `${id}/${s.id}: figure type ${f.type}`);
        if (f.type === 'svg') assert.match(f.caption || f.alt, /diagram|map/i, `${id}/${s.id}: says it is a diagram`);
      }
    }
    assert.doesNotMatch(sources[id], /body-map|photo\(|MEDIA\[/);
    // lessons import only the kit and this course's helpers
    for (const m of sources[id].matchAll(/from '([^']+)'/g)) assert.match(m[1], /^\.\.\/helpers(-aware)?\.js$|^\.\.\/\.\.\/\.\.\/kit\.js$/, `${id}: imports ${m[1]}`);
  }
});

test('plain punctuation and spelling: no long dashes, British spelling, ACT named in full once', () => {
  for (const id of LESSONS) {
    const text = allText(id);
    assert.doesNotMatch(text, /[—–]/, `${id}: no em or en dashes`);
    assert.doesNotMatch(text, /behavior|\bpracticing|\bcenter\b|\bcolor\b|counseling/, `${id}: British spelling`);
    assert.match(text, /[Aa]cceptance and commitment therapy \(ACT/, `${id}: names ACT in full`);
  }
});

/* --------------------------------------------------------------------------------- 2. the second fact table */

// Typed here from the sources (December 2026), not copied from the helper.
const KEY = {
  // Levitt, Brown, Orsillo and Barlow (2004), Behav Ther 35(4):747-766, abstract
  levitt: { people: 60, tapeMinutes: 10, co2Minutes: 15 },
  // Eifert and Heffner (2003), J Behav Ther Exp Psychiatry 34:293-312, full text
  eifert: { people: 60, perGroup: 20, droppedBreathing: 4, droppedNothing: 5, droppedAcceptance: 0 },
  // Kohl, Rief and Glombiewski (2012), J Behav Ther Exp Psychiatry 43(4):988-1001, abstract
  kohl: { studies: 30 },
  // Killingsworth and Gilbert (2010), Science 330(6006):932, full text: 2250 adults, 46.9% of samples, 73.9% US, mean age 34, b = -8.79
  killingsworth: { people: 2250, exact: 46.9, us: 73.9, meanAge: 34, slope: -8.79 },
  // Poerio, Totterdell and Miles (2013), Conscious Cogn 22(4):1412-1421, full text
  poerio: { people: 24, days: 7 },
  // Gross, Raynes, Schooler, Guo and Dobkins (2025), Emotion 25(3):671-682, abstract
  gross: { people: 337 },
  // Goyal and 14 others (2014), JAMA Intern Med 174(3):357-368, abstract
  goyal: { trials: 47, people: 3515 },
  // Farias, Maraldi, Wallenkampf and Lucchetti (2020), Acta Psychiatr Scand 142(5):374-393, abstract
  farias: { studies: 83, people: 6703, withAny: 55, rate: 8.3, experimental: 3.7, observational: 33.2 },
  // Britton, Lindahl, Cooper, Canby and Palitsky (2021), Clin Psychol Sci 9(6):1185-1204, abstract and full text
  britton: { people: 96, weeks: 8, items: 44, any: 83, unpleasant: 58, functioning: 37, day: 14.10, week: 8.97, month: 6.41 },
  // Levin, Hildebrandt, Lillis and Hayes (2012), Behav Ther 43(4):741-756, abstract
  levin: { studies: 66 },
  // Godbee and Kangas (2020), Behav Ther 51(6):917-932, abstract
  godbee: { studies: 20, papers: 14, lab: 7, trials: 2, questionnaire: 11 },
  // Stockton and colleagues (2021), Int J Cogn Ther 14:704-723
  stockton: { people: 16, sessions: 8 },
  years: { levitt2004: 2004, eifert2003: 2003, kohl2012: 2012, killingsworth2010: 2010, poerio2013: 2013, gross2025: 2025, goyal2014: 2014, farias2020: 2020, britton2021: 2021, levin2012: 2012, godbee2020: 2020, stockton2021: 2021, zettle2025: 2025 },
};

test('the helper\'s facts agree with this file\'s second table, rounded as the lessons state them', () => {
  const F = H.FACTS;
  assert.deepEqual(F.levitt, KEY.levitt);
  assert.deepEqual(F.eifert, KEY.eifert);
  assert.equal(F.eifert.perGroup * 3, F.eifert.people);
  assert.deepEqual(F.kohl, KEY.kohl);
  assert.equal(F.killingsworth.people, KEY.killingsworth.people);
  assert.equal(F.killingsworth.exactPercent, KEY.killingsworth.exact);
  assert.equal(F.killingsworth.elsewherePercent, Math.round(KEY.killingsworth.exact));
  assert.equal(F.killingsworth.usPercent, Math.round(KEY.killingsworth.us));
  assert.equal(F.killingsworth.meanAge, KEY.killingsworth.meanAge);
  assert.equal(F.killingsworth.pointsLower, Math.round(-KEY.killingsworth.slope));
  assert.deepEqual(F.poerio, KEY.poerio);
  assert.deepEqual(F.gross, KEY.gross);
  assert.deepEqual(F.goyal, KEY.goyal);
  assert.equal(F.farias.studies, KEY.farias.studies);
  assert.equal(F.farias.people, KEY.farias.people);
  assert.equal(F.farias.studiesWithAny, KEY.farias.withAny);
  assert.equal(F.farias.per100, Math.round(KEY.farias.rate));
  assert.equal(F.farias.per100Experiments, Math.round(KEY.farias.experimental));
  assert.equal(F.farias.per100Surveys, Math.round(KEY.farias.observational));
  for (const [k, v] of Object.entries({ people: 'people', weeks: 'weeks', items: 'items', any: 'any', unpleasant: 'unpleasant', inTheWay: 'functioning' })) assert.equal(F.britton[k], KEY.britton[v], `britton.${k}`);
  assert.equal(F.britton.lastingDay, Math.round(KEY.britton.day));
  assert.equal(F.britton.lastingWeek, Math.round(KEY.britton.week));
  assert.equal(F.britton.lastingMonth, Math.round(KEY.britton.month));
  assert.deepEqual(F.levin, KEY.levin);
  assert.deepEqual(F.godbee, KEY.godbee);
  assert.equal(F.godbee.lab + F.godbee.trials + F.godbee.questionnaire, F.godbee.studies);
  assert.deepEqual(F.stockton, KEY.stockton);
  for (const [key, year] of Object.entries(KEY.years)) {
    assert.ok(H.STUDIES[key], `study row ${key}`);
    assert.equal(H.STUDIES[key].year, year, `${key}: year`);
    assert.ok(H.STUDIES[key].cite.endsWith(String(year)), `${key}: the short name ends with the year`);
  }
  assert.equal(Object.keys(H.STUDIES).length, Object.keys(KEY.years).length, 'no study row is missing from the second table');
});

test('the review of mindfulness trials has the same figures as the Sleep, Stress and Mental Health course', () => {
  assert.deepEqual(H.MINDFULNESS, SLEEP_MIND_MINDFULNESS);
  assert.equal(H.MINDFULNESS.goyalTrials, KEY.goyal.trials);
  const ev = stepText('present-moment', 'evidence');
  assert.match(ev, new RegExp(`\\*\\*${KEY.goyal.trials} trials\\*\\* with 3,515 adults \\(Goyal and colleagues, 2014\\)`));
  assert.match(ev, /only trials with random assignment in which the comparison group was also given something to do/);
  assert.match(ev, /Anxiety, low mood, pain \| Moderate evidence that mindfulness courses eased them, by a \*\*small to moderate\*\* amount/);
  assert.match(ev, /\*\*No evidence that it did better\*\*/);
  // the same words as the sister course: small to moderate, and not better than other active treatments
  assert.doesNotMatch(allText('present-moment'), /better than (other )?(therapy|therapies|treatment)s? \(?(as|and)|outperform|superior/i);
});

test('every study row is complete: authors, year, journal, sample, comparison, result, what is known since, how checked', () => {
  for (const [key, row] of Object.entries(H.STUDIES)) {
    for (const field of ['authors', 'cite', 'journal', 'sample', 'comparison', 'result', 'since', 'checked']) {
      assert.ok(typeof row[field] === 'string' && row[field].length >= 5, `${key}.${field}`);
    }
    assert.ok(Number.isInteger(row.year) && row.year >= 1990 && row.year <= 2026, `${key}.year`);
    assert.match(row.checked, /^\[(P|R)\]/, `${key}: says how it was checked`);
    assert.equal(H.cite(key), row.cite);
  }
  assert.throws(() => H.cite('nobody2000'));
  for (const [key, src] of Object.entries(H.SOURCES)) {
    assert.ok(src.cite && src.what && src.checked, `source ${key} is complete`);
    assert.match(src.checked, /^\[(P|R)\]/, `source ${key}: says how it was checked`);
  }
  // the rows state the numbers of the second table
  assert.match(H.STUDIES.levitt2004.comparison, /10-minute recording.*5\.5% carbon dioxide for 15 minutes/);
  assert.match(H.STUDIES.levitt2004.result, /did not differ in the panic symptoms they reported or in the bodily measures/);
  assert.match(H.STUDIES.eifert2003.result, /4 of the 20 in the breathing group and 5 of the 20/);
  assert.match(H.STUDIES.kohl2012.result, /no reliable difference/);
  assert.match(H.STUDIES.killingsworth2010.result, /46\.9%/);
  assert.match(H.STUDIES.farias2020.result, /55 of the 83 studies.*8 in every 100.*4 in 100 in experiments.*33 in 100 in surveys/);
  assert.match(H.STUDIES.britton2021.result, /58 in 100 \(56 of 96\).*37 in 100 \(30 of the 81 asked\).*more than a day for 14, more than a week for 9, more than a month for 6/);
  assert.match(H.STUDIES.britton2021.sample, /^96 adults with depression/);
  assert.match(H.STUDIES.britton2021.sample, /psychosis.*post-traumatic stress disorder/);
  assert.match(H.STUDIES.levin2012.result, /Self-as-context is not among/);
  assert.match(H.STUDIES.godbee2020.sample, /^20 studies, reported in 14 papers: 7 single-session laboratory studies, 2 trials of a treatment, and 11 questionnaire studies/);
  // details the finishing check could not confirm stay out of the rows and the lessons
  assert.doesNotMatch(H.STUDIES.kohl2012.sample + H.STUDIES.kohl2012.since, /healthy volunteers/);
  assert.doesNotMatch(H.STUDIES.levin2012.sample, /students/);
  assert.ok(H.STUDIES.kohl2012.leftOut);
});

test('the lessons state the studies as they were, with who took part, what was compared and what is known since', () => {
  const co2 = stepText('acceptance', 'co2');
  assert.match(co2, /Levitt and colleagues, 2004\)\. 60 patients with panic disorder were put by chance into three groups\. For 10 minutes/);
  assert.match(co2, /accept\*\* their feelings, advice to \*\*suppress\*\* them, or a neutral story/);
  assert.match(co2, /extra carbon dioxide for 15 minutes/);
  assert.match(co2, /says nothing about weeks of therapy/);
  const lab = stepText('acceptance', 'lab');
  assert.match(lab, /Eifert and Heffner, 2003 \| 60 women students with a strong fear of bodily sensations\. None was a patient/);
  assert.match(lab, /\*\*none\*\* of 20 trained in acceptance, 4 of 20 trained to control their breathing, 5 of 20 with no training/);
  assert.match(lab, /Kohl, Rief and Glombiewski, 2012 \| A review of 30 experiments/);
  assert.match(lab, /They test an instruction, not a therapy/);
  assert.doesNotMatch(allText('acceptance'), /healthy volunteers/, 'not confirmed, so not stated');
  // the honest summary: not less hurt, more done with it
  assert.match(allText('acceptance'), /people can do more with the same hurt/);
  assert.match(oneCorrect(fixed('acceptance', 'kohl'), 'kohl').text, /^People kept going longer\. They did not reliably report less pain/);
  // lesson 5
  const hook = fixed('present-moment', 'hook');
  assert.equal(hook.mode, 'predict');
  assert.equal(hook.answer, Math.round(KEY.killingsworth.exact));
  const study = stepText('present-moment', 'study');
  assert.match(study, /74 in every 100 lived in the United States, and their average age was 34/);
  assert.match(study, /about \*\*9 points lower\*\*, on a scale from 0 to 100/);
  assert.match(study, /no comparison group, so it is a link and not a proven cause/);
  assert.match(study, /A study of 24 people found sadness coming first \(Poerio, Totterdell and Miles, 2013\)/);
  assert.match(study, /A study of 337 people found the link again/);
  const fig = fixed('present-moment', 'study').figures[0];
  assert.equal(fig.on.length, Math.round(KEY.killingsworth.exact));
  assert.equal(fig.rows * fig.cols, 100);
  assert.match(oneCorrect(fixed('present-moment', 'what-follows'), 'what-follows').text, /Which causes which is not settled/);
  // the adverse-effects evidence, stated exactly, with what counted
  const side = stepText('present-moment', 'side');
  assert.match(side, /96 adults with depression, most of it mild to moderate, had finished a mindfulness course of 8 weeks/);
  assert.match(side, /asked about 44 possible effects of meditating, one at a time/);
  assert.match(side, /\*\*58 in every 100\*\* reported at least one effect of meditating that was unpleasant while it lasted\. For 37 in 100, an effect got in the way of daily life for a time\. For 6 in 100, a bad effect lasted more than a month/);
  assert.match(side, /One study, from one research group/);
  assert.equal(oneCorrect(fixed('present-moment', 'side'), 'side').text, `About ${KEY.britton.unpleasant}`);
  const unp = stepText('present-moment', 'unpleasant');
  assert.match(unp, /A review of 83 studies of meditation counted whatever each study had recorded as an unwanted effect \(Farias and colleagues, 2020\)\. About \*\*8 in every 100\*\* people had one, most often anxiety or depression\. Some had no earlier mental health problem/);
  assert.match(unp, /Why so far below 58\? The more carefully a study asks, the more it finds/);
  assert.match(unp, /Healthdirect Australia.*advises anyone who has experienced psychosis to talk to a doctor or mental health professional before practising mindfulness/);
  assert.match(unp, /Veterans Affairs advises people with schizophrenia or post-traumatic stress disorder to talk with their health care team before meditating/);
  assert.match(unp, /stopping is a sensible response, not a failure/);
  // lesson 6: the least tested idea, said at the start and in the evidence step
  assert.match(flat(fixed('observing-self', 'hook').text), /^This lesson holds the hardest idea in the course, and the least tested one/);
  const ev = stepText('observing-self', 'evidence');
  assert.match(ev, /Less than any of the other five skills, as ACT researchers themselves say \(Zettle and colleagues, 2025\)/);
  assert.match(ev, /66 laboratory studies.*This skill was not among those \(Levin and colleagues, 2012\)/);
  assert.match(ev, /found 20 studies, most of them questionnaires or single sessions, and only provisional, very limited evidence \(Godbee and Kangas, 2020\)/);
  assert.match(ev, /had 16 people: too few to show a difference \(Stockton and colleagues, 2021\)/);
  assert.match(ev, /ACT's developers hold that it supports the other skills, and it was part of the whole therapy that the trials in lesson 9 tested/);
  assert.doesNotMatch(allText('observing-self'), /relational frame theory/, 'a term the lesson does not explain stays out');
  assert.match(oneCorrect(fixed('observing-self', 'evidence-check'), 'evidence-check').text, /least tested of the six/);
});

/* ---------------------------------------------------------------------------- 3. generated steps, re-solved */

// This file's own key: who each scene is about, and the one response in which the feeling stays and the
// thing that matters is done.
const WILLING_KEY = {
  Daniela: { scene: /hands shake before her solo/, willing: /lets her hands shake, and sings/i },
  Piotr: { scene: /stomach knots when he thinks of phoning his brother/, willing: /feels the knot in his stomach, and dials/i },
  Leilani: { scene: /shyness at the door of her first evening class/, willing: /walks in with the shyness/i },
  Yusuf: { scene: /face burns when he thinks of apologising/, willing: /knocks on the door with his face burning/i },
};
const NOT_WILLING = { fight: /grips|orders|over and over that there is nothing|arguing herself out|cool his face/, avoid: /sore throat|two-word text|went home|goes home|different route/, wait: /next year|when he can think|once she feels|when the embarrassment/ };

test('acceptance/willing: the willing response is the one where the feeling stays and the thing that matters is done', () => {
  const seen = new Set();
  eachVariant('acceptance', 'willing', (s, seed) => {
    const text = flat(s.text);
    assert.match(text, /^In ACT, \*\*willingness\*\* \(also called acceptance\) means making room for a feeling as it is, for the sake of something that matters/);
    const who = NAMES.find((n) => WILLING_KEY[n].scene.test(text));
    assert.ok(who, `seed ${seed}: a known scene`);
    seen.add(who);
    const right = oneCorrect(s, `willing seed ${seed}`);
    assert.match(right.text, WILLING_KEY[who].willing, `seed ${seed}`);
    const kinds = s.options.filter((o) => !o.correct).map((o) => classify(NOT_WILLING, o.text, `willing seed ${seed}`)).sort();
    assert.deepEqual(kinds, ['avoid', 'fight', 'wait'], `seed ${seed}: one of each misreading`);
    for (const o of s.options.filter((x) => !x.correct)) {
      const kind = classify(NOT_WILLING, o.text, 'why');
      assert.match(o.why, { fight: /fight/, avoid: /experiential avoidance/, wait: /gatekeeper/ }[kind], `seed ${seed}: the why fits the ${kind} option`);
    }
    assert.ok(flat(s.explain).includes(right.text), `seed ${seed}: the explanation quotes the right answer`);
    assert.ok(flat(s.explain).includes(who), `seed ${seed}: and names the person`);
  });
  assert.equal(seen.size, 4, 'all four scenes appear');
});

const INSIDE_RE = /stomach|urge|Sadness|hot face|Nerves|memory/;
const OUTSIDE_RE = /landlord|manager who|colleague who|Wages|partner who|broken light/;
test('acceptance/edges-sort: what happens inside the skin against situations that call for action', () => {
  eachVariant('acceptance', 'edges-sort', (s, seed) => {
    assert.match(flat(s.text), /^In ACT, acceptance is for what happens \*\*inside the skin\*\*.*call for \*\*action\*\*, never for acceptance/);
    assert.equal(s.items.length, 6);
    checkSort(s, (t) => { const inside = INSIDE_RE.test(t); assert.notEqual(inside, OUTSIDE_RE.test(t), t); return inside ? 0 : 1; }, `edges-sort seed ${seed}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
    assert.match(s.buckets[0], /Inside the skin/);
    assert.match(s.buckets[1], /act to change it/);
    const named = quoted(s.explain.split('.')[0] + '.');
    assert.deepEqual(named.sort(), s.items.filter((i) => i.bucket === 0).map((i) => i.text).sort(), `seed ${seed}: the explanation lists the three inside items`);
    for (const item of s.items.filter((i) => i.bucket === 1)) assert.match(item.why, /change|action|danger|mistreatment|discrimination|safety/i, `seed ${seed}: ${item.text}`);
  });
  // the partner who controls: support and safety, never acceptance
  const partner = H.OUTSIDE.find((o) => /partner/.test(o.text));
  assert.match(partner.why, /never for acceptance/);
});

const WILLING_YES_RE = /makes the call|stays to say goodbye|goes on reading|heart racing, because/;
test('acceptance/not: willingness against resignation, gritted teeth, wallowing, the trick and liking', () => {
  const kindsSeen = new Set();
  eachVariant('acceptance', 'not', (s, seed) => {
    assert.match(flat(s.text), /^In ACT, \*\*willingness\*\* means making room for a feeling as it is, in order to do something that matters/);
    checkSort(s, (t) => (WILLING_YES_RE.test(t) ? 0 : 1), `not seed ${seed}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
    for (const item of s.items.filter((i) => i.bucket === 1)) {
      const kind = classify({ resignation: /no point/, gritted: /clenched jaw/, wallowing: /over and over/, trick: /"I accept it"/, liking: /ought to enjoy/ }, item.text, 'lookalike');
      kindsSeen.add(kind);
      assert.match(item.why, { resignation: /Resignation/, gritted: /gritted teeth/, wallowing: /Wallowing/, trick: /in order to get rid of it, it is not acceptance/, liking: /not liking or wanting/ }[kind]);
    }
    const yes = flat(s.explain).match(/^Willingness: (.*?)\. In each/)[1];
    for (const item of s.items.filter((i) => i.bucket === 0)) assert.ok(yes.includes(item.text), `seed ${seed}: explanation names "${item.text}"`);
  });
  assert.equal(kindsSeen.size, 5, 'every lookalike turns up');
});

const WHEN_KEY = { past: /Replaying|should never have|last week|went so badly/, now: /weight of the cup|rain on the window|person opposite|feet on the floor|shoulders are tight/, future: /tomorrow|What if|Planning|next month/ };
test('present-moment/where: replays, rehearsals and what is here now', () => {
  eachVariant('present-moment', 'where', (s, seed) => {
    assert.deepEqual(s.buckets, ['In the past', 'Here, now', 'In the future']);
    checkSort(s, (t) => ['past', 'now', 'future'].indexOf(classify(WHEN_KEY, t, 'when')), `where seed ${seed}`);
    for (let b = 0; b < 3; b++) assert.equal(s.items.filter((i) => i.bucket === b).length, 2);
    const now = s.items.filter((i) => i.bucket === 1).map((i) => i.text);
    for (const t of now) assert.ok(flat(s.explain).includes(`"${t}"`), `seed ${seed}: explanation names "${t}"`);
  });
});

const COUNT = { 2: 'twice', 3: 'three times', 4: 'four times' };
test('present-moment/wandered: each time the mind left and came back is one go at the skill', () => {
  const counts = new Set();
  eachVariant('present-moment', 'wandered', (s, seed) => {
    const text = flat(s.text);
    const who = NAMES.find((n) => text.includes(`${n} `));
    assert.ok(who, `seed ${seed}: names a person`);
    // count the places the mind went, from the sentence the learner reads
    const list = text.match(/In two minutes (?:her|his) mind goes to (.+?)\. Each time/)[1];
    const n = list.split(/, | and /).length;
    counts.add(n);
    const right = oneCorrect(s, `wandered seed ${seed}`);
    assert.match(right.text, new RegExp(`did the exercise ${COUNT[n]}`), `seed ${seed}: ${n} returns`);
    assert.match(right.text, new RegExp(`^${PRONOUN[who] === 'he' ? 'He' : 'She'} `), `seed ${seed}: the right pronoun`);
    assert.ok(flat(s.explain).includes(`left ${COUNT[n]} and was brought back ${COUNT[n]}`), `seed ${seed}: explanation counts ${n}`);
    for (const o of s.options) if (!o.correct) assert.doesNotMatch(o.text, /did the exercise/);
    assert.match(text, /^ACT uses short attention exercises/);
  });
  assert.deepEqual([...counts].sort(), [2, 3, 4]);
});

const MISUNDERSTANDING = /empty mind|means failure|way to relax|long sessions|switches unwanted thoughts off|suits everyone/;
test('present-moment/mixed: how ACT uses attention exercises against the common misunderstandings', () => {
  eachVariant('present-moment', 'mixed', (s, seed) => {
    assert.match(flat(s.text), /^In ACT, "Coming back to now" is the skill of noticing where attention is and bringing it back/);
    checkSort(s, (t) => (MISUNDERSTANDING.test(t) ? 1 : 0), `mixed seed ${seed}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
  });
  const relax = H.NOW_NO.find((o) => /relax/.test(o.text));
  assert.match(relax.why, /Feeling calmer sometimes follows\. It is not the aim/);
});

const STORY_RE = /^"I'm (hopeless|the funny|the strong|not a creative|someone who)|^"I've never/;
test('observing-self/sort-three: a story about yourself against a report of this moment', () => {
  eachVariant('observing-self', 'sort-three', (s, seed) => {
    assert.match(flat(s.text), /^In ACT, a \*\*story about yourself\*\* sums up many past moments as what you are\. \*\*Noticing\*\* reports what is being experienced at this moment/);
    checkSort(s, (t) => (STORY_RE.test(t) ? 0 : 1), `sort-three seed ${seed}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
    for (const item of s.items.filter((i) => i.bucket === 0)) assert.ok(flat(s.explain).includes(item.text));
  });
});

const HAVE_RE = /I notice |having the thought|is here|story again|shown up/;
// This file's own key to the three wrong kinds: the opposite claim, a smaller claim, the same claim again.
const HAVE_WRONG = {
  argue: /I'm not |good at plenty|calm|braver/,
  soften: /\bonly\b/,
  still: /always been|gets everything wrong|worries about everything|made that way|all my life|an anxious person/,
};
const HAVE_NOTE = { argue: /argues with the sentence/, soften: /Smaller, but still something he is/, still: /nobody left over to notice/ };
test('observing-self/have-sort: the one sentence that says it as something he has or notices', () => {
  const seen = new Set();
  eachVariant('observing-self', 'have-sort', (s, seed) => {
    const what = `have-sort seed ${seed}`;
    const thought = flat(s.text).match(/Yusuf thinks: ("I(?:'m| am) [^"]+")/);
    assert.ok(thought, `${what}: a thought that says what he is`);
    seen.add(thought[1]);
    assert.doesNotMatch(thought[1], HAVE_RE);
    const right = oneCorrect(s, what);
    assert.equal(s.options.length, 4);
    for (const o of s.options) assert.equal(HAVE_RE.test(o.text), Boolean(o.correct), `${what}: "${o.text}"`);
    // the wrong sentences are one of each kind, and each note fits its kind
    const kinds = s.options.filter((o) => !o.correct).map((o) => {
      const kind = classify(HAVE_WRONG, o.text, what);
      assert.match(o.why, HAVE_NOTE[kind], `${what}: "${o.text}"`);
      return kind;
    });
    assert.deepEqual(kinds.sort(), ['argue', 'soften', 'still'], what);
    assert.ok(s.options.every((o) => o.text !== thought[1]), `${what}: no option repeats the thought`);
    assert.ok(s.explain.includes(right.text), `${what}: the explanation names the answer`);
  });
  assert.equal(seen.size, 6, 'six different thoughts');
});

const SELF_YES_RE = /getting on with the day|not the whole of you|summary of the past|are not the worry/;
test('observing-self/not-check: what ACT means, against numbness, a soul, "every belief is false" and dissociation', () => {
  eachVariant('observing-self', 'not-check', (s, seed) => {
    assert.match(flat(s.text), /^In ACT, "the part of you that notices" is the place from which thoughts and feelings are noticed\. It is an everyday observation, not a claim about a soul/);
    checkSort(s, (t) => (SELF_YES_RE.test(t) ? 0 : 1), `not-check seed ${seed}`);
    for (const item of s.items.filter((i) => /unreal or cut off/.test(i.text))) assert.match(item.why, /doctor or mental health professional/);
  });
});

test('every generated step of these lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const generated = rawLessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated, GENERATED[id], `${id}: generated steps`);
    for (const sid of generated) assert.ok(tested.has(`${id}/${sid}`), `${id}/${sid} has a test`);
  }
});

test('the fixed questions have the keys this file expects', () => {
  assert.equal(fixed('acceptance', 'hook').options.find((o) => o.correct).text, 'The anxiety, and the fight with the anxiety');
  // Daniela's embarrassment, taken apart by this file's own rule
  const parts = fixed('acceptance', 'parts');
  assert.deepEqual(parts.buckets, ['Sensation', 'Urge', 'Thought']);
  for (const item of parts.items) assert.equal(item.bucket, /^"/.test(item.text) ? 2 : /pull to/.test(item.text) ? 1 : 0, item.text);
  // Noor's plan: make room, in order to speak, and still pounding means it worked
  const noor = fixed('acceptance', 'noor');
  assert.deepEqual(noor.blanks.map((b) => b.answer), ['make room for', 'in order to speak', 'worked']);
  // the torch: inward is inside the person, narrow is one thing
  for (const [moment, setting] of fixed('present-moment', 'torch-match').pairs) {
    const inward = /jaw|body/.test(moment);
    const narrow = /needle|jaw/.test(moment);
    assert.equal(setting, `${narrow ? 'Narrow' : 'Wide'} and ${inward ? 'inward' : 'outward'}`, moment);
  }
  assert.deepEqual(fixed('present-moment', 'noor').items.map((t) => t.split(' ')[0]), ['Her', 'It', 'She', 'She']);
  assert.match(fixed('present-moment', 'noor').items[2], /notices/);
  const claims = fixed('present-moment', 'claims');
  assert.deepEqual(claims.options.filter((o) => o.correct).map((o) => o.text), ['Courses eased anxiety and low mood by a small to moderate amount', 'Some people have unpleasant effects from meditating']);
  // the pictures: what comes and goes, and what holds it
  const fill = fixed('observing-self', 'image-fill');
  assert.deepEqual(fill.blanks.map((b) => b.answer), ['weather', 'the sky', 'a piece', 'the board']);
  assert.match(oneCorrect(fixed('observing-self', 'trap'), 'trap').text, /^See it as a story he has/);
  assert.match(oneCorrect(fixed('observing-self', 'noor'), 'noor').text, /There is the 'quiet person' story again/);
  const map = fixed('observing-self', 'map');
  assert.deepEqual(map.pairs.map((p) => p[1]), ['defusion', 'acceptance', 'present', 'self'].map((id) => S.PROCESSES.find((p) => p.id === id).name));
});

/* ----------------------------------------------------------------------------------- 4. the interact steps */

// The widget's model, worked out again here: the struggle is the feeling scaled by how unwilling the person is.
const myStruggle = (f, w) => Math.round((f * (10 - w)) / 10);

test('acceptance/dials: only the three things it asks for finish it, whatever order they come in', () => {
  const step = raw('acceptance', 'dials');
  assert.equal(step.graded, false, 'an exploration, not a test');
  assert.equal(step.widget.type, 'two-dials');
  const st = (o) => ({ ...view(feelingAt(step.widget.series, o.ticks || 0), o.willingness ?? 1), ticks: 0, pushes: 0, willingTicks: 0, ...o });
  assert.match(step.check(st({})), /push/i);
  assert.match(step.check(st({ pushes: 1, willingness: 5 })), /willingness up to 8/);
  assert.match(step.check(st({ pushes: 2, willingness: 9, ticks: 1, willingTicks: 1 })), /two hours/);
  assert.equal(step.check(st({ pushes: 1, willingness: 8, ticks: 2, willingTicks: 2 })), true);
  assert.equal(step.check(st({ pushes: 3, willingness: 10, ticks: 7, willingTicks: 5 })), true);
  assert.equal(step.check(st(step.solution)), true, 'the solution passes');
  assert.match(flat(step.text), /no handle/);
  assert.match(flat(step.explain), /ACT does not say that willingness turns a feeling down/);
});

test('acceptance/room: only clean discomfort is left when the sadness is at its peak and nothing is added', () => {
  const step = raw('acceptance', 'room');
  const series = step.widget.series;
  const peak = Math.max(...series);
  assert.equal(peak, 9, 'the text says the highest is 9');
  assert.match(flat(step.text), /at its highest, 9/);
  assert.deepEqual(step.widget.controls, ['time'], 'no push button here');
  for (let ticks = 0; ticks < 2 * series.length; ticks++) {
    for (let w = 0; w <= 10; w++) {
      const f = series[ticks % series.length];
      const s = { ...view(f, w), ticks, pushes: 0, willingTicks: 0 };
      const ok = f === peak && myStruggle(f, w) === 0;
      assert.equal(step.check(s) === true, ok, `ticks ${ticks}, willingness ${w}`);
      if (!ok) assert.equal(typeof step.check(s), 'string', 'a sentence that says what is still missing');
    }
  }
  const sol = step.solution;
  assert.equal(step.check({ ...view(feelingAt(series, sol.ticks), sol.willingness), ...sol }), true);
  // the explanation's "nearly as much as the sadness" is true of the start of the day
  const start = view(series[0], step.widget.willingness);
  assert.ok(start.struggle >= start.feeling - 1, 'at the start the struggle takes nearly as much as the sadness');
});

test('observing-self/ages: the exploration ends when all three ages have been read, and the line is Daniela\'s', () => {
  const step = raw('observing-self', 'ages');
  assert.equal(step.graded, false);
  assert.equal(step.widget.events.length, 3);
  assert.deepEqual(step.widget.events.map((e) => e.year), [10, 30, 55]);
  assert.match(flat(step.text), /Daniela is 55/);
  for (let n = 0; n < 3; n++) assert.equal(typeof step.check({ seenCount: n, seen: [] }), 'string');
  assert.equal(step.check({ seenCount: 3 }), true);
  // every note covers body, roles, a thought and a feeling, and each one differs from the others
  for (const e of step.widget.events) assert.match(e.note, /body.*thought.*feeling/i, e.id);
  assert.equal(new Set(step.widget.events.map((e) => e.note)).size, 3);
});

/* ---------------------------------------------------------------------------------------------- 5. care */

test('no telephone number is typed into a lesson file or into this part\'s helper', () => {
  for (const [name, file] of [...Object.entries(sources), ['helpers-aware', helperSource]]) {
    for (const line of S.CRISIS_LINES) assert.ok(!file.includes(`'${line.number}'`) && !file.includes(` ${line.number} `), `${name}: ${line.number} is not typed in`);
    const src = file.replace(/viewBox: '[\d .]+'/g, '').replace(/\b\d+(\(\d+\))?, \d+-\d+\b/g, '').replace(/d="[^"]*"/g, '').replace(/(x|y|cx|cy|rx|ry|width|height|r|x1|x2|y1|y2)="[\d.]+"/g, '');
    assert.doesNotMatch(src, /\b\d{3}[ -]\d{3}[ -]?\d{0,4}\b|\b\d{2} \d{2} \d{2}\b|\+\d{6,}/, `${name}: nothing shaped like a telephone number`);
    assert.doesNotMatch(src, /findahelpline/, `${name}: the directory comes from the shared helper`);
  }
});

test('the learner is never assessed: nothing about themselves is typed, and nothing totals a score', () => {
  for (const id of LESSONS) {
    for (const s of lessons[id].steps) {
      assert.ok(!['numeric', 'short', 'expr', 'code'].includes(s.type), `${id}/${s.id}: no typed answer`);
      if (s.type === 'slider') {
        assert.equal(s.mode, 'predict', `${id}/${s.id}: a slider is only a guess`);
        assert.match(flat(s.text), /This is a guess/);
        assert.match(flat(s.text), /\(Killingsworth and Gilbert, 2010\)/, 'about a study, not about the learner');
      }
      if (s.type === 'fill') for (const m of s.template.matchAll(/\[\[(.+?)\]\]/g)) assert.ok(m[1].includes('|'), `${id}/${s.id}: every blank is a dropdown`);
      if (s.type === 'reflect') {
        assert.equal(s.personal, true, `${id}/${s.id}: a reflection is personal and never judged`);
        assert.match(flat(s.text), /Nothing you write here is checked or kept/);
        assert.doesNotMatch(flat(s.text), /\byour (own )?(mood|symptom|feeling|thought|fear|worry|anxiety|history|diagnos|medic|past|childhood|memor)/i, `${id}/${s.id}`);
      }
      if (s.mode === 'predict' && s.type === 'choice') assert.doesNotMatch(flat(s.text), /\byou (feel|felt|have felt)|your (mood|feelings)/i, `${id}/${s.id}: a guess about an idea, not about the learner`);
    }
    const text = allText(id);
    assert.doesNotMatch(text, /your score|you scored|your result|your level|your type|your total|points out of|how (willing|mindful|aware) are you/i, `${id}: nothing scores the learner`);
    assert.doesNotMatch(text, /\byou (have|may have|might have|suffer from) (depression|anxiety|a disorder|psychosis|dissociation)/i, `${id}: no diagnosis of the learner`);
    assert.doesNotMatch(text, /stop (taking|your) (medic|tablets|treatment)|instead of (therapy|seeing a)/i, `${id}: nothing against treatment`);
    // the widgets measure nothing about the learner and say so
    for (const s of lessons[id].steps.filter((x) => x.widget && x.widget.type === 'two-dials')) assert.match(flat(s.widget.alt), /a made-up person/);
  }
});

test('every "try it" step is ungraded, optional, mild and offers a made-up alternative; attention goes outward first, eyes open', () => {
  for (const id of LESSONS) {
    const found = rawLessons[id].steps.filter((s) => /^Try it/.test(s.title || '')).map((s) => s.id);
    assert.deepEqual(found, TRY_IT[id].map((t) => t.id), `${id}: try-it steps`);
    for (const t of TRY_IT[id]) {
      const s = raw(id, t.id);
      const text = stepText(id, t.id);
      assert.equal(s.type, 'info', `${id}/${t.id}: an info step, never graded`);
      assert.ok(!s.review);
      assert.ok(text.includes(H.TRY_OPTIONAL), `${id}/${t.id}: optional and stoppable`);
      assert.ok(text.includes(`**${H.TRY_MILD}**`), `${id}/${t.id}: mild and everyday`);
      assert.ok(NAMES.some((n) => text.includes(`picture ${n}`)) || /count ten sounds instead/.test(text), `${id}/${t.id}: offers a made-up or outward alternative`);
      assert.doesNotMatch(text, /\btype\b|write (it )?down|enter your/i, `${id}/${t.id}: nothing is typed`);
      assert.match(text, /under a minute|about a minute/, `${id}/${t.id}: short`);
      if (t.attention) assert.match(text, /eyes open/i, `${id}/${t.id}: eyes may stay open`);
      if (t.inward && t.attention) assert.ok(text.includes(H.TRY_UNSETTLING), `${id}/${t.id}: some find inward attention unsettling, and stopping is sensible`);
      assert.doesNotMatch(text, /childhood|as a child|trauma(?!, or anything)/i, `${id}/${t.id}: no childhood memories asked for`);
    }
    // once per lesson: not the place for painful memories
    const count = rawLessons[id].steps.filter((s) => (s.text || '').includes(H.TRY_NOT_THE_PLACE)).length;
    assert.equal(count, 1, `${id}: says once what a lesson is not the place for`);
  }
  assert.match(H.TRY_OPTIONAL, /optional.*stop at any point/);
  assert.equal(H.TRY_MILD, 'mild and everyday');
  assert.match(H.TRY_NOT_THE_PLACE, /not the place for painful memories, trauma, or anything that feels overwhelming.*trained professional/);
  assert.match(H.TRY_UNSETTLING, /unsettling.*stopping is a sensible response, not a failure/);
  // outward first: the room, sounds and feet before the breath
  const ids = rawLessons['present-moment'].steps.map((s) => s.id);
  assert.ok(ids.indexOf('try-outward') < ids.indexOf('try-inward'));
  const out = stepText('present-moment', 'try-outward');
  assert.match(out, /five things you can see.*sound \*\*near\*\*.*\*\*feet on the floor\*\*/);
  assert.match(out, /"grounding" \(World Health Organization, 2020\)/);
  assert.match(stepText('present-moment', 'try-inward'), /Plenty of people skip this one/);
  // lesson 6: breakfast and a thought from a minute ago, nothing older
  assert.match(stepText('observing-self', 'try-notice'), /what you had for breakfast.*a thought from a minute ago/);
});

test('tone: sober on every step about panic, laboratory distress, mistreatment, harm from meditation or dissociation', () => {
  const HEAVY = /suicid|self-harm|psychosis|schizophrenia|post-traumatic|panic disorder|abuse|mistreat|belittle|discrimination|dissociation|unreal or cut off|adverse|unwanted effect|unpleasant effect|bereave|chronic pain|addict|shouts at staff|decides who the other may see/i;
  for (const id of LESSONS) {
    const marked = rawLessons[id].steps.filter((s) => s.tone === 'sober').map((s) => s.id);
    assert.deepEqual(marked, SOBER[id], `${id}: sober steps`);
    for (const s of lessons[id].steps) {
      for (const seed of (s.gen ? [1, 2, 3, 4, 5, 6, 7, 8] : [1])) {
        const text = visible(resolveStep(s, makeRng(seed), s.id)).map(flat).join(' ').replace(H.TRY_NOT_THE_PLACE, '');
        if (HEAVY.test(text)) assert.equal(s.tone, 'sober', `${id}/${s.id} mentions a heavy subject and must be sober`);
      }
    }
    assert.doesNotMatch(allText(id), /suicid|self-harm|\bkill(s|ed|ing)?\b|overdose/i, `${id}: suicide is not a subject of these lessons`);
  }
});

test('lesson 4 states the edges of acceptance: inside the skin only, never mistreatment, never ignoring a symptom', () => {
  const edges = stepText('acceptance', 'edges');
  assert.match(edges, /about what happens \*\*inside the skin\*\*: thoughts, feelings, sensations, urges, memories/);
  assert.match(edges, /It is \*\*never\*\* about putting up with mistreatment, abuse, discrimination, danger, or a situation that can and should be changed\. Those call for action/);
  assert.match(edges, /a partner or relative is controlling or frightening you, the first action is support: a domestic abuse service can help you plan safely/);
  assert.match(edges, /Nothing in ACT says to accept that/);
  assert.ok(edges.includes(H.STRUCTURAL), 'the structural line (rule 12)');
  assert.match(H.STRUCTURAL, /Poverty, unsafe housing, discrimination and illness are real causes of distress\. A skill for handling feelings is no answer to them/);
  const ids = rawLessons.acceptance.steps.map((s) => s.id);
  assert.ok(ids.indexOf('edges') <= 5, 'the edges come early');
  const define = stepText('acceptance', 'define');
  assert.match(define, /something you \*\*do\*\* \| something you feel/);
  assert.match(define, /liking it, wanting it or approving of it/);
  assert.match(define, /giving up, or "thinking positive"/);
  assert.match(define, /still dislike it/);
  assert.ok(stepText('acceptance', 'anatomy').includes(H.SYMPTOMS));
  assert.match(H.SYMPTOMS, /cannot tell you what a sensation in your own body means.*chest pain or trouble breathing is a reason to call your local emergency number/);
  assert.match(allText('acceptance'), /if you are accepting it in order to get rid of it, it is not acceptance/);
  assert.match(rawLessons.acceptance.recap.join(' '), /never means putting up with mistreatment.*never means ignoring a symptom that needs a doctor/);
  for (const id of LESSONS) {
    for (const s of lessons[id].steps) {
      for (const seed of (s.gen ? [1, 2, 3, 4] : [1])) {
        const text = visible(resolveStep(s, makeRng(seed), s.id)).map(flat).join(' ');
        if (/chest pain|trouble breathing|suicid/i.test(text)) assert.match(text, /call your local emergency number/, `${id}/${s.id}`);
        assert.doesNotMatch(text, /only anxiety|just anxiety|just nerves, so|nothing to worry about/i, `${id}/${s.id}: never asks anyone to judge a sensation harmless`);
      }
    }
  }
  // the misreading is on offer and answered: "So ACT just tells people to put up with things"
  assert.match(stepText('acceptance', 'reflect'), /put up with things/);
  assert.match(flat(raw('acceptance', 'reflect').model), /If something in your life is wrong, ACT says change it/);
});

test('lesson 6: secular, not dissociation, not numbness, and stories are not called false', () => {
  const not = stepText('observing-self', 'not');
  assert.match(not, /\*\*Not a soul\*\*, and nothing supernatural/);
  assert.match(not, /\*\*Not detachment or numbness\.\*\*/);
  assert.match(not, /\*\*Not a rule that your stories are false\.\*\*/);
  assert.match(not, /professionals call dissociation\. If it is frequent or distressing, it is something to raise with a doctor or mental health professional/);
  for (const id of LESSONS) {
    // the only religious word is the one clause on mindfulness's roots, and "soul" and "spiritual" only in a denial
    const text = allText(id);
    assert.doesNotMatch(text, /spiritual|God\b|divine|sacred|enlighten|chakra|energy field/i, `${id}: secular`);
    for (const m of text.matchAll(/[^.]*\bsoul\b[^.]*/gi)) assert.match(m[0], /not|Nothing|Not/, `${id}: "soul" only in a denial: ${m[0]}`);
  }
  assert.equal((allText('present-moment').match(/Buddhis/g) || []).length, 1, 'one clause on the roots of mindfulness');
  assert.match(allText('present-moment'), /roots in Buddhist practice, and is taught here in a secular form/);
});

test('honest size, fair comparison, no blame, no promise of calm', () => {
  for (const id of LESSONS) {
    const text = allText(id);
    assert.doesNotMatch(text, /(better|more effective|superior) (than|to) (CBT|cognitive)|works for everything|revolutionary|breakthrough|life-changing|change your life|rewire|amygdala|\bcure[sd]?\b/i, `${id}: no overclaiming`);
    assert.doesNotMatch(text, /weak-willed|lazy|cowardly|should be ashamed|your fault|failing to accept|not accepting (it )?properly/i, `${id}: no blame`);
    assert.doesNotMatch(text, /will (make|leave) you (feel )?calm|guaranteed|proven to work/i, `${id}: no promises`);
    assert.doesNotMatch(text, /Hedges|effect size|\bd = |\bg = |standard deviation/i, `${id}: no pooled effect sizes (lesson 9 owns those)`);
  }
  assert.match(allText('acceptance'), /this is not a way to relax: feeling calmer sometimes follows and is not the aim/);
  assert.match(allText('present-moment'), /It is not a way to relax\. Feeling calmer sometimes follows and is not the aim/);
  assert.match(allText('acceptance'), /none of the four is something a person is failing at/);
  // checking a thought against the evidence (CBT) is called respected, never wrong
  assert.match(allText('observing-self'), /checking a thought against the evidence is a respected method/i);
});

test('every study a lesson names is in the study table, and every year in a lesson belongs to a checked source', () => {
  const rows = [...Object.values(H.STUDIES), ...Object.values(H.SOURCES)];
  const years = new Set([...Object.values(H.STUDIES).map((r) => r.year), ...Object.values(H.SOURCES).map((r) => Number((r.cite.match(/\d{4}$/) || [])[0])).filter(Boolean)]);
  years.add(1999);   // the 1999 book, in SOURCES.hayes1999
  for (const id of LESSONS) {
    const text = allText(id);
    for (const m of text.matchAll(/\b(19\d\d|20\d\d)\b/g)) assert.ok(years.has(Number(m[1])), `${id}: the year ${m[1]} belongs to a checked source`);
    for (const m of text.matchAll(/\(([A-Z][^()]*?, (?:19|20)\d\d)\)/g)) {
      assert.ok(rows.some((r) => r.cite === m[1]), `${id}: "${m[1]}" is in the study table or the sources`);
    }
    assert.match(sources[id], /cite\('|SOURCES\./, `${id}: names its sources through the helper`);
  }
  // each lesson's named studies, by the words the learner sees
  const NAMED = {
    acceptance: ['levitt2004', 'eifert2003', 'kohl2012'],
    'present-moment': ['killingsworth2010', 'poerio2013', 'gross2025', 'goyal2014', 'britton2021', 'farias2020'],
    'observing-self': ['zettle2025', 'levin2012', 'godbee2020', 'stockton2021'],
  };
  for (const id of LESSONS) for (const key of NAMED[id]) assert.ok(allText(id).includes(H.STUDIES[key].cite), `${id} names ${key}`);
  assert.deepEqual(Object.values(NAMED).flat().sort(), Object.keys(H.STUDIES).sort(), 'every row is named by some lesson');
  // the ideas and exercises are attributed (rule 10)
  assert.match(allText('acceptance'), /\(Hayes, Strosahl and Wilson, 1999\), where it is two scales/);
  assert.match(allText('acceptance'), /The 1999 book has two names/);
  assert.match(allText('acceptance'), /"urge surfing", a name from the psychologist Alan Marlatt/);
  assert.match(allText('observing-self'), /made widely known in ACT by the trainer Russ Harris/);
  assert.match(allText('observing-self'), /\*\*The chessboard\*\* \(Hayes, Strosahl and Wilson, 1999\)/);
  assert.match(allText('observing-self'), /"observer exercise" in Hayes, Strosahl and Wilson, 1999/);
  assert.match(allText('present-moment'), /\(after Kabat-Zinn, 1994\)/);
});

test('made-up people: only this part\'s names and Noor, and Noor keeps to the shared facts', () => {
  assert.deepEqual(S.CAST.aware, NAMES);
  assert.deepEqual([H.YUSUF, H.DANIELA, H.LEILANI, H.PIOTR], NAMES);
  const others = [...S.CAST.idea, ...S.CAST.doing];
  const REAL = ['Hayes', 'Strosahl', 'Wilson', 'Levitt', 'Eifert', 'Heffner', 'Campbell-Sills', 'Kohl', 'Rief', 'Glombiewski', 'Killingsworth', 'Gilbert', 'Poerio', 'Totterdell', 'Miles', 'Gross', 'Goyal', 'Farias', 'Britton', 'Levin', 'Godbee', 'Kangas', 'Stockton', 'Francis', 'Dawson', 'Golijani-Moghaddam', 'Golijani', 'Zettle', 'Kabat-Zinn', 'Kabat', 'Russ', 'Harris', 'Alan', 'Marlatt', 'Johns', 'Hopkins', 'University', 'Healthdirect', 'Australia', 'United', 'States', 'Department', 'Veterans', 'Affairs', 'World', 'Health', 'Organization', 'Buddhist', 'Sunday', 'Thursday', 'Monday', 'Tuesday', 'Friday', 'ACT', 'CBT', 'Noor', 'I', 'Science', 'Open', 'Be', 'Do', 'Willingness'];
  for (const id of LESSONS) {
    let text = lessonText(id, undefined, { lines: true }).join(' \n ').replace(/:::\w*/g, '.');
    for (const n of [...S.PROCESSES, ...S.PARTS].map((x) => x.name)) text = text.split(n).join('the skill');
    for (const n of others) assert.ok(!new RegExp(`\\b${n}\\b`).test(text), `${id}: ${n} belongs to another part of the course`);
    assert.match(text, /Noor/, `${id}: returns to Noor`);
    for (const m of text.matchAll(/(?<=[a-z,;] )([A-Z][a-zà-ÿ-]+)(?:'s)?(?![A-Za-zà-ÿ])/g)) {
      const w = m[1];
      assert.ok(NAMES.includes(w) || REAL.includes(w) || /^(I'm|I've|I'll)$/.test(w), `${id}: unexpected name "${w}"`);
    }
  }
  assert.ok(allText('acceptance').includes(S.NOOR.feeling));
  assert.ok(allText('acceptance').includes(S.NOOR.value));
  assert.ok(allText('present-moment').includes(`"${S.NOOR.thought}"`));
  assert.ok(allText('observing-self').includes(`"${S.NOOR.story}."`));
  assert.ok(allText('observing-self').includes(S.NOOR.work));
  for (const id of LESSONS) {
    const text = allText(id);
    assert.doesNotMatch(text, /Noor (has|is diagnosed|suffers|was diagnosed)[^.]*(disorder|anxiety|phobia|depression)/i, `${id}: Noor is never given a diagnosis`);
    assert.doesNotMatch(text, /Noor('s)? (fear|heart|anxiety|nerves) (is|was|has) (gone|calm)|no longer (afraid|nervous)/i, `${id}: Noor is not "cured"`);
    assert.doesNotMatch(text, /Noor (asks|asked) (her|a|one) question/i, `${id}: the question itself is lesson 8's`);
    assert.doesNotMatch(text, /when she is about to speak[^.]*when she is about to speak/, `${id}: no doubled phrase from the shared facts`);
  }
});

test('the skill names are the shared helper\'s, each technical term is taught by its own lesson, and "skills" in running text', () => {
  const P = Object.fromEntries(S.PROCESSES.map((p) => [p.id, p]));
  assert.match(stepText('acceptance', 'define'), new RegExp(`\\*\\*acceptance\\*\\*.*\\*\\*willingness\\*\\*.*"${P.acceptance.name}"`));
  assert.match(stepText('present-moment', 'time-travel'), new RegExp(`\\*\\*${P.present.term}\\*\\*.*"${P.present.name}"`));
  assert.match(stepText('observing-self', 'three'), new RegExp(`\\*\\*${P.self.term}\\*\\*.*"${P.self.name}"`));
  assert.match(stepText('present-moment', 'mindfulness'), /\*\*Mindfulness\*\* means paying attention to the present moment, on purpose, without judging what turns up/);
  // a term is not used before its own lesson
  assert.doesNotMatch(allText('acceptance'), /self-as-context|contact with the present moment|committed action/i);
  assert.doesNotMatch(allText('present-moment'), /self-as-context|committed action/i);
  assert.doesNotMatch(allText('observing-self'), /committed action/i);
  // later skills are named by their plain names only
  for (const id of LESSONS) {
    const text = allText(id);
    // "self as process" is ACT's term for the noticing, taught as a term in lesson 6's table
    assert.doesNotMatch(text.replace(/self as process/g, ''), /\bprocess(es)?\b/, `${id}: "skills", not "processes", in running text`);
    assert.doesNotMatch(text, /the observing self|unhook/i, `${id}: one word for one thing`);
  }
  // the map at the end of lesson 6 shows the shared names and ticks exactly the four met so far
  const map = fixed('observing-self', 'map-so-far').figures[0];
  for (const p of S.PROCESSES) {
    const words = p.name.split(' ');
    for (const w of words) assert.ok(map.content.includes(w), `the map shows "${p.name}"`);
    assert.ok(map.alt.includes(p.name.toLowerCase()), `the map's alt text names "${p.name}"`);
  }
  assert.equal((map.content.match(/✓/g) || []).length, 4);
  assert.match(map.alt, /Still to come, drawn as dashed outlines: knowing what matters, doing what matters\./);
  assert.deepEqual(H.P.self, P.self);
});

/* ---------------------------------------------------------------------------------- 6. the two-dials widget */

test('two-dials: a series is cleaned to whole numbers from 0 to 10, and the feeling follows it round and round', () => {
  assert.deepEqual(cleanSeries([7, 8.4, -2, 13, 'x', null]), [7, 8, 0, 10, 0]);
  assert.deepEqual(cleanSeries([]), DEFAULT_SERIES);
  assert.deepEqual(cleanSeries('nonsense'), DEFAULT_SERIES);
  assert.notEqual(cleanSeries([]), DEFAULT_SERIES, 'a copy, so the default cannot be changed by a caller');
  const series = [6, 8, 7, 9, 6];
  for (let t = 0; t < 20; t++) assert.equal(feelingAt(series, t), series[t % series.length]);
  assert.equal(feelingAt(series, -3), 6, 'time never runs backwards');
  assert.equal(feelingAt(series, 2.9), 7, 'whole hours');
});

test('two-dials: the bar always adds up to 20, the struggle shrinks with willingness and the feeling never changes with it', () => {
  assert.equal(TOTAL, 20);
  for (let f = 0; f <= 10; f++) {
    let last = Infinity;
    for (let w = 0; w <= 10; w++) {
      const v = view(f, w);
      assert.equal(v.feeling, f, 'willingness does nothing to the feeling');
      assert.equal(v.struggle, myStruggle(f, w), `struggle for feeling ${f}, willingness ${w}`);
      assert.equal(v.feeling + v.struggle + v.room, TOTAL);
      assert.ok(v.room >= 0);
      assert.ok(v.struggle <= last, 'more willingness never means more struggle');
      last = v.struggle;
      assert.equal(v.free, v.struggle === 0);
    }
    assert.equal(view(f, 0).struggle, f, 'no willingness: the fight costs as much again as the feeling');
    assert.equal(view(f, 10).struggle, 0, 'full willingness: no struggle');
  }
  assert.deepEqual(view(14, -3), view(10, 0), 'out-of-range values are clamped');
});

test('two-dials: pushing the feeling turns willingness down, never below 0', () => {
  assert.equal(afterPush(10), 7);
  assert.equal(afterPush(2), 0);
  assert.equal(afterPush(5, 1), 4);
  assert.equal(afterPush(5, -4), 5, 'a negative push does nothing');
  assert.equal(WILLING, 8);
});

test('two-dials: the sentence a screen reader hears states the two dials and the bar, with the right numbers', () => {
  const v = view(7, 1);
  const line = describe(v, { who: 'Yusuf', feeling: 'anxiety', span: 'evening' });
  assert.equal(line, `Yusuf's anxiety is at 7 and willingness at 1: a struggle of ${myStruggle(7, 1)} on top of it, and ${20 - 7 - myStruggle(7, 1)} of the 20 squares of the evening left for everything else.`);
  assert.match(describe(view(9, 10), { who: 'Piotr', feeling: 'sadness', span: 'Sunday' }), /no struggle on top of it, and 11 of the 20 squares of the Sunday/);
  assert.match(describe(view(3, 3)), /^This person's feeling/);
});

test('two-dials: the gallery examples are valid specs, and the lessons\' uses are among the kinds shown', () => {
  assert.ok(examples.length >= 2);
  for (const ex of examples) {
    assert.equal(ex.spec.type, 'two-dials');
    assert.ok(ex.title && ex.spec.alt && ex.spec.alt.length > 20);
    assert.ok(cleanSeries(ex.spec.series).length >= 1);
    assert.ok(ex.spec.willingness >= 0 && ex.spec.willingness <= 10);
  }
  assert.ok(examples.some((e) => e.spec.static), 'a static picture');
  assert.ok(examples.some((e) => !e.spec.static), 'an interactive one');
  // the widget's header documents what it is and that it measures nothing
  const src = readFileSync(new URL('../src/widgets/two-dials.js', import.meta.url), 'utf8');
  assert.match(src, /State: \{ feeling, willingness, struggle, room, free, ticks, pushes, willingTicks, top, peak \}/);
  assert.match(src, /measures nothing/);
  assert.match(src, /Hayes, Strosahl and Wilson's 1999 book/);
  assert.doesNotMatch(src, /Math\.random|fetch\(|eval\(/, 'no randomness, network or eval');
  assert.doesNotMatch(src.replace(/#1D1B26/g, ''), /#[0-9a-fA-F]{3,6}\b/, 'colours from the palette only');
});
