// Independent checks of "Acceptance and Commitment Therapy", lessons 1 to 3
// (what-act-is, the-struggle, defusion).
//
// 1. Structure: ids and order match course.js, step counts, a teaching screen before every graded step,
//    review steps that stand alone, steps where the learner does more than pick an option, recap and closing line.
// 2. A second, separately typed table of the key numbers (each with its source) is compared with the tables in
//    content/courses/act/helpers-idea.js, and with the sentences the lessons show.
// 3. Every generated question is re-solved from its own wording, with this file's own keyword tables.
// 4. The one interact step is fed states built here and must accept every finished state, whatever the tally.
// 5. Care (the course brief's list): the care note and the crisis pointers, no telephone number typed into a
//    lesson, no step that asks for the learner's own thoughts or feelings to be typed, nothing that totals a
//    score, every "try it" step ungraded with the words that make it optional and mild, tone on the sober
//    steps, the edges of acceptance, the fair evidence sentence, every study named in a lesson present in the
//    study table, only this part's made-up names, and the skill names of the shared helper.
// 6. Unit tests of the thought-count widget's logic.
//
//   node --test tests/act-idea.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/act/course.js';
import * as S from '../content/courses/act/helpers.js';
import * as H from '../content/courses/act/helpers-idea.js';
import { plural, durationText, normalise, secondsLeft, shareLeft, perMinute, summarise, endLine, examples } from '../src/widgets/thought-count.js';

const SEEDS = 200;
/** The course's lessons in order, read from its chapters. */
const COURSE_IDS = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
const LESSONS = ['what-act-is', 'the-struggle', 'defusion'];
/** Every generated step. Each one is re-derived by a test below; a later test keeps this list complete. */
const GENERATED = {
  'what-act-is': ['flex', 'sort-pain', 'fair-test'],
  'the-struggle': ['sort-control', 'workable'],
  defusion: ['fusion-check', 'sort-thoughts'],
};
const REVIEW = {
  'what-act-is': ['flex', 'sort-pain', 'fair-test'],
  'the-struggle': ['sort-control', 'forms', 'workable'],
  defusion: ['fusion-check', 'sort-thoughts', 'repair'],
};
/** Steps about suicide, psychosis, hospital care, abuse or a person in danger: these must carry tone: 'sober'. */
const SOBER = {
  'what-act-is': ['care', 'teach-name', 'bach-predict', 'bach-result', 'evidence-check'],
  'the-struggle': [],
  defusion: ['teach-not', 'misuse'],
};
/** Steps that ask the learner to try something. `own` marks the ones that offer the use of a thought of the learner's own. */
const TRY_IT = {
  'what-act-is': [],
  'the-struggle': [{ id: 'bear' }],
  defusion: [{ id: 'arm' }, { id: 'milk', own: true }],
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

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const fixed = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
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
const stepText = (lesson, id, seed = 1) => visible(resolveStep(raw(lesson, id), makeRng(seed), id)).map(flat).join(' \n ');
/** All the text of a lesson that a learner can see: every step (several variants of each generated one), recap and closing line. */
function lessonText(lesson, seeds = [1, 2, 3, 4, 5, 6, 7, 8], pre = (t) => t) {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (const seed of (step.gen ? seeds : [1])) out.push(...visible(resolveStep(step, makeRng(seed), step.id)));
  }
  out.push(...rawLessons[lesson].recap, rawLessons[lesson].next);
  return out.map((t) => flat(pre(t)));
}
/** The same text with each callout's title line (":::warn Where acceptance stops") made a sentence of its own, and the fences dropped. */
const calloutSentences = (str) => String(str).replace(/^[ \t]*:::\w*[ \t]*([^\n]*)$/gm, (m, title) => (title ? `${title}.` : ''));
const allText = (lesson) => lessonText(lesson).join(' \n ');

/** Run a generated step with many seeds and hand each concrete step to `verify`. */
function eachVariant(lesson, id, verify, count = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < count; k++) {
    const seed = 9001 + k * 7919;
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

/* This file's own record of who is who (typed separately from the helper). */
const NAMES = ['Tomás', 'Ingrid', 'Kwame', 'Mei'];
const PRONOUN = { Tomás: ['he', 'him', 'his'], Ingrid: ['she', 'her', 'her'], Kwame: ['he', 'him', 'his'], Mei: ['she', 'her', 'her'] };
const nameIn = (text, what) => {
  const hits = NAMES.filter((n) => text.includes(n));
  assert.equal(hits.length, 1, `${what}: names exactly one made-up person (got ${hits.join(', ') || 'none'})`);
  return hits[0];
};

/* ------------------------------------------------------------------------------------------- 1. structure */

test('the three lessons are lessons 1 to 3 of the course, in order, with their files', () => {
  assert.deepEqual(COURSE_IDS.slice(0, 3), LESSONS);
  assert.deepEqual(course.chapters[0].lessons.map((l) => l.id), LESSONS.slice(0, 2), 'lessons 1 and 2 make the first chapter');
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
    const last = L.steps[L.steps.length - 1];
    assert.ok(last.type !== 'info', `${id}: ends on a check or a reflection`);
  }
  assert.match(rawLessons['what-act-is'].next, /white bear/);
  assert.match(rawLessons['the-struggle'].next, /step back from a thought/);
  assert.match(rawLessons.defusion.next, /feeling/);
});

test('a teaching screen comes before the first graded step, and every graded step has feedback', () => {
  for (const id of LESSONS) {
    // whether a step is graded is settled when it is resolved (a poll or a `graded: false` activity is not)
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(3), s.id));
    const firstTeach = steps.findIndex((s) => s.type === 'info' || (s.type === 'interact' && s.graded === false));
    const firstGraded = steps.findIndex((s) => s.graded);
    assert.ok(firstGraded > 0, `${id}: has graded steps`);
    assert.ok(firstTeach >= 0 && firstTeach < firstGraded, `${id}: teaching before the first graded step`);
    assert.ok(steps.filter((s) => s.type === 'info').length >= 3, `${id}: at least three teaching screens`);
    for (const s of steps.filter((x) => x.graded)) {
      assert.ok(s.explain && flat(s.explain).length > 30, `${id}/${s.id}: has an explanation`);
      // each graded step comes after at least one teaching screen
      assert.ok(steps.slice(0, steps.indexOf(s)).some((x) => x.type === 'info'), `${id}/${s.id}: a teaching screen comes before it`);
    }
    const predictions = steps.filter((s) => s.mode === 'predict' && (s.options || []).some((o) => o.correct));
    assert.ok(predictions.length <= 2, `${id}: at most two predictions`);
  }
});

test('every lesson has at least two steps where the learner does more than pick an option', () => {
  for (const id of LESSONS) {
    const doing = rawLessons[id].steps.filter((s) => ['bucket', 'match', 'fill', 'order', 'interact'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.length} doing steps`);
  }
});

test('review steps: two to four in each lesson, each standing alone', () => {
  for (const id of LESSONS) {
    const marked = rawLessons[id].steps.filter((s) => s.review).map((s) => s.id);
    assert.deepEqual(marked, REVIEW[id], `${id}: review steps`);
    assert.ok(marked.length >= 2 && marked.length <= 4);
    for (const sid of marked) {
      for (const seed of [1, 2, 3]) {
        const s = resolveStep(raw(id, sid), makeRng(seed), sid);
        const text = flat(s.text);
        assert.ok(s.explain, `${id}/${sid}: has an explanation`);
        assert.doesNotMatch(text, /as we (just )?saw|above|earlier|previous|the diagram|the last screen|this lesson/i, `${id}/${sid}: does not lean on its neighbours`);
        assert.ok(!['info', 'reflect'].includes(s.type) && s.mode !== 'predict' && s.graded !== false, `${id}/${sid}: is a graded step`);
      }
    }
  }
  // each review step restates the term it tests, so that it makes sense months later
  assert.match(flat(fixed('what-act-is', 'flex').text), /psychological flexibility\*\* means/);
  assert.match(flat(fixed('what-act-is', 'sort-pain').text), /\*\*pain\*\*, the difficult thoughts and feelings that life brings.*\*\*struggle\*\*, which is what a person adds by fighting them/);
  assert.match(flat(fixed('the-struggle', 'forms').text), /Experiential avoidance\*\* means working to get rid of/);
  assert.match(flat(fixed('the-struggle', 'workable').text), /workability\*\* asks: does what a person is doing/);
  assert.match(flat(fixed('defusion', 'fusion-check').text), /Fusion\*\* means being so caught up in a thought/);
  assert.match(flat(fixed('defusion', 'sort-thoughts').text), /stepping back from a thought\*\* \(defusion\) means seeing it as a thought/);
  assert.match(flat(fixed('defusion', 'repair').text), /Stepping back from a thought \(defusion\) means seeing it as a thought/);
});

test('every figure has alt text, and no lesson uses a switched-off or web picture', () => {
  for (const id of LESSONS) {
    for (const s of lessons[id].steps) {
      const r = resolveStep(s, makeRng(1), s.id);
      for (const f of [...(r.figures || []), ...(r.widget ? [r.widget] : [])]) {
        assert.ok(f.alt && f.alt.length > 20, `${id}/${s.id}: figure of type ${f.type} has alt text`);
        assert.ok(['svg', 'thought-count'].includes(f.type), `${id}/${s.id}: figure type ${f.type}`);
      }
    }
    assert.doesNotMatch(sources[id], /body-map|photo\(|MEDIA\[/);
  }
});

test('plain punctuation and spelling: no long dashes, no American "behavior" in what the learner reads', () => {
  for (const id of LESSONS) {
    const text = allText(id);
    assert.doesNotMatch(text, /[—–]/, `${id}: no em or en dashes`);
    assert.doesNotMatch(text, /behavior|practice[ds]? (it|this|that) /, `${id}: British spelling`);
  }
});

/* --------------------------------------------------------------------------------- 2. the second fact table */

// Typed here from the sources, not copied from the helper.
const KEY = {
  // Bach and Hayes (2002), J Consult Clin Psychol 70(5):1129-1139, full text
  bach: { people: 80, perGroup: 40, followed: 35, sessions: 4, months: 4, backAct: 7, backUsual: 14, symptomsAct: 21, symptomsUsual: 11 },
  // Brown, Shrestha and Gray (2021), Braz J Psychiatry 43(3):324-336, abstract
  brown: { trials: 6, people: 274 },
  // Jansen, Gleeson, Bendall, Rice and Alvarez-Jimenez (2020), Schizophr Res 215:25-37, abstract
  jansen: { studies: 16, people: 1268 },
  // Wegner, Schneider, Carter and White (1987), JPSP 53(1):5-13, Table 1 and text
  wegner: { students: 34, perGroup: 17, minutes: 5, suppressionMean: 6.78, afterSuppression: [8.00, 7.71, 6.35], fromStart: [6.96, 4.86, 4.56] },
  // Wang, Hagger and Chatzisarantis (2020), Perspect Psychol Sci 15(3):778-793
  wang: { studies: 31 },
  // Mamat and Anderson (2023), Sci Adv 9(38):eadh5292, abstract
  mamat: { adults: 120, days: 3 },
  // Masuda, Hayes, Sackett and Twohig (2004), Behav Res Ther 42(4):477-485, full text
  masuda: { students: 8, perExperiment: 4, seconds: 30, scaleTop: 100 },
  // Levin, Hildebrandt, Lillis and Hayes (2012), Behav Ther 43(4):741-756, abstract
  levin: { studies: 66 },
  years: { hayes1999: 1999, hayes2006: 2006, bach2002: 2002, bach2012: 2012, gaudiano2006: 2006, brown2021: 2021, jansen2020: 2020, atjak2015: 2015, wegner1987: 1987, abramowitz2001: 2001, wang2020: 2020, mamat2023: 2023, niczyporuk2025: 2025, hayes1996: 1996, titchener1915: 1915, masuda2004: 2004, levin2012: 2012, webb2012: 2012 },
};
const sum = (list) => list.reduce((a, b) => a + b, 0);

test('the helper\'s facts agree with this file\'s second table', () => {
  const F = H.FACTS;
  for (const k of Object.keys(KEY.bach)) assert.equal(F.bach[k], KEY.bach[k], `bach.${k}`);
  assert.equal(F.bach.per100Act, (KEY.bach.backAct / KEY.bach.followed) * 100);
  assert.equal(F.bach.per100Usual, (KEY.bach.backUsual / KEY.bach.followed) * 100);
  assert.equal(F.bach.perGroup * 2, F.bach.people);
  assert.deepEqual(F.brown, KEY.brown);
  assert.deepEqual(F.jansen, KEY.jansen);
  assert.equal(F.wegner.students, KEY.wegner.students);
  assert.equal(F.wegner.perGroup * 2, KEY.wegner.students);
  assert.equal(F.wegner.minutes, KEY.wegner.minutes);
  assert.equal(F.wegner.whileSuppressing, Math.round(KEY.wegner.suppressionMean));
  assert.equal(F.wegner.afterSuppressing, Math.round(sum(KEY.wegner.afterSuppression)));
  assert.equal(F.wegner.fromTheStart, Math.round(sum(KEY.wegner.fromStart)));
  assert.ok(KEY.wegner.suppressionMean / KEY.wegner.minutes > 1, '"more than once a minute" is true of the paper\'s mean');
  assert.equal(F.wang.studies, KEY.wang.studies);
  assert.deepEqual(F.mamat, KEY.mamat);
  assert.deepEqual(F.masuda, KEY.masuda);
  assert.equal(F.masuda.perExperiment * 2, F.masuda.students);
  assert.equal(F.levin.studies, KEY.levin.studies);
  assert.equal(F.act.bookYear, KEY.years.hayes1999);
  for (const [key, year] of Object.entries(KEY.years)) {
    assert.ok(H.STUDIES[key], `study row ${key}`);
    assert.equal(H.STUDIES[key].year, year, `${key}: year`);
    assert.ok(H.STUDIES[key].cite.endsWith(String(year)), `${key}: the short name ends with the year`);
  }
  assert.equal(Object.keys(H.STUDIES).length, Object.keys(KEY.years).length, 'no study row is missing from the second table');
});

test('every study row is complete: authors, year, journal, sample, comparison, result, what is known since, how checked', () => {
  for (const [key, row] of Object.entries(H.STUDIES)) {
    for (const field of ['authors', 'cite', 'journal', 'sample', 'comparison', 'result', 'since', 'checked']) {
      assert.ok(typeof row[field] === 'string' && row[field].length >= 5, `${key}.${field}`);
    }
    assert.ok(Number.isInteger(row.year) && row.year >= 1900 && row.year <= 2026, `${key}.year`);
    assert.match(row.checked, /^\[(P|R)\]/, `${key}: says how it was checked`);
    assert.throws(() => H.cite('nobody2000'));
    assert.equal(H.cite(key), row.cite);
  }
  // the rows state the numbers of the second table
  assert.match(H.STUDIES.bach2002.result, /7 of 35.*20%.*14 of 35.*40%/);
  assert.match(H.STUDIES.bach2002.result, /21 of 35.*11 of 35/);
  assert.match(H.STUDIES.bach2002.sample, /^80 inpatients/);
  assert.match(H.STUDIES.wegner1987.result, /6\.78.*19\.22/);
  assert.match(H.STUDIES.wegner1987.sample, /34 undergraduates/);
  assert.match(H.STUDIES.wang2020.sample, /^31 studies/);
  assert.match(H.STUDIES.wang2020.result, /not significantly different from zero/);
  assert.match(H.STUDIES.masuda2004.sample, /^Eight female undergraduates/);
  assert.match(H.STUDIES.levin2012.sample, /^66 laboratory-based studies/);
  assert.match(H.STUDIES.brown2021.sample, /Six randomised trials with 274 participants/);
  assert.match(H.STUDIES.atjak2015.sample, /39 randomised trials with 1,821 patients/);
  // details the finishing check corrected against the sources
  assert.match(H.STUDIES.niczyporuk2025.journal, /^The effectiveness and adaptiveness of suppressing unwanted thoughts\. Psychonomic Bulletin and Review 33\(1\)/);
  assert.match(H.STUDIES.masuda2004.comparison, /breathing exercise/);
  assert.match(H.STUDIES.bach2002.comparison, /45 to 50 minutes/);
});

test('lesson 1 states the Bach and Hayes trial as it was, with its limits and what came after', () => {
  const predict = stepText('what-act-is', 'bach-predict');
  assert.match(predict, /In 2002 Patricia Bach and Steven Hayes/);
  assert.match(predict, /state psychiatric hospital in Nevada/);
  assert.match(predict, /The 80 patients/);
  assert.match(predict, /each of 45 to 50 minutes/);
  assert.match(predict, /psychotic symptoms\*\* when they came into hospital/);
  assert.match(predict, /By chance, 40 got the hospital's usual care, which included medicine\. The other 40 got the same care and \*\*4 sessions of ACT\*\*/);
  assert.match(predict, /4 months after leaving hospital, 35 people in each group/);
  assert.match(predict, /21 of the 35 said they still had symptoms, against 11 of the 35/);
  const p = fixed('what-act-is', 'bach-predict');
  assert.equal(p.mode, 'predict');
  assert.equal(p.options.find((o) => o.correct).text, 'The ACT group', '21 of 35 is more than 11 of 35');
  assert.ok(KEY.bach.symptomsAct > KEY.bach.symptomsUsual);
  const result = stepText('what-act-is', 'bach-result');
  assert.match(result, /\*\*7 of the 35\*\* people in the ACT group were back in hospital \(20 in every 100\), against \*\*14 of the 35\*\* with usual care \(40 in every 100\): half the rate \(Bach and Hayes, 2002\)/);
  assert.equal(KEY.bach.backAct * 2, KEY.bach.backUsual, '"half the rate"');
  assert.match(result, /One small trial, run by ACT's developer and a trainee, with symptoms measured only by what patients said/);
  assert.match(result, /second small trial leaned the same way, but its difference could have been chance/);
  assert.match(result, /a 2021 review of 6 trials of ACT alone found no clear effect on symptoms and rated the trials as weak/);
  // the wider review (Jansen and colleagues, 2020) is told too, as a review of more than ACT
  assert.match(result, /Reviews disagree: a 2020 review of ACT and mindfulness-based therapies together reported benefits, while/);
  // chance is taught before a result is put down to chance
  assert.match(stepText('what-act-is', 'teach-trial'), /much alike at the start\. So a difference at the end that is too big to be luck can be put down to the treatment\. In a small trial, luck can do a lot/);
  const fig = fixed('what-act-is', 'bach-result').figures[0];
  assert.equal((fig.content.match(/class="fill-orange stroke-ink" stroke-width="2" cx="[\d.]+" cy="(38|61\.5|85|108\.5|132)"/g) || []).length, 7 + 14, 'the figure fills 7 and 14 dots');
  assert.equal((fig.content.match(/<circle/g) || []).length, 35 * 2 + 1, '35 dots for each group and one in the key');
  assert.match(fig.alt, /Of 35 people who had ACT as well as usual care, 7 dots are filled.*Of 35 people who had usual care alone, 14 dots are filled/);
});

test('lesson 1 states who developed ACT, its aim, the map, CBT and the fair evidence sentence', () => {
  const text = allText('what-act-is');
  assert.match(text, /said as one word, "act"/);
  assert.match(text, /Steven Hayes began developing it in the early 1980s, and set it out in full in a 1999 book with Kirk Strosahl and Kelly Wilson/);
  assert.match(text, /do what matters to them while having those thoughts and feelings/);
  assert.match(text, /\*\*psychological flexibility\*\*\. In plain words, it is being able to stay in contact with the present, and with what you think and feel, and to change or keep up what you are doing, in the service of what matters to you/);
  assert.match(text, /\*\*Pain\*\* is what life brings/);
  assert.match(text, /\*\*Struggle\*\* is what we add by fighting the pain/);
  assert.match(text, /\*\*hexaflex\*\*/);
  assert.match(text, /A \*\*trial\*\* is a planned test/);
  assert.match(text, /\*\*comparison group\*\*/);
  assert.match(text, /decided by chance, like the toss of a coin\. This is \*\*random assignment\*\*/);
  // CBT, fairly
  const cbt = stepText('what-act-is', 'teach-cbt');
  assert.match(cbt, /relatives in the same family/);
  assert.match(cbt, /Both are legitimate, and modern CBT uses acceptance methods too\. In trials the two come out about equally helpful\. Which one suits a person is a matter for them and a professional/);
  // the fair sentence, word for word, pointing to lesson 9
  const last = stepText('what-act-is', 'evidence-check');
  assert.ok(flat(fixed('what-act-is', 'evidence-check').explain).includes(H.FAIR_SUMMARY), 'the fair evidence sentence');
  assert.ok(!flat(fixed('what-act-is', 'evidence-check').text).includes('about as well'), 'the question does not print its own answer');
  assert.match(last, /Lesson 9/);
  assert.equal(H.FAIR_SUMMARY, 'ACT does better than no treatment, a waiting list or usual care for a range of problems, and about as well as established therapies such as cognitive behavioural therapy (CBT), not better');
  // what ACT is not: all six of the brief's list
  const not = stepText('what-act-is', 'teach-not');
  for (const re of [/positive thinking/, /giving up, or "just accept it"/, /relaxation/, /a religion/, /a claim that thoughts do not matter/]) assert.match(not, re);
  assert.match(not, /Feeling calmer sometimes follows, and it is not the aim/);
});

test('lesson 1: the fixed questions have the keys this file expects', () => {
  const nameCheck = fixed('what-act-is', 'name-check');
  assert.match(oneCorrect(nameCheck, 'name-check').text, /^Change the situation/);
  const notCheck = fixed('what-act-is', 'not-check');
  assert.deepEqual(notCheck.options.filter((o) => o.correct).map((o) => o.text.slice(0, 20)).sort(), ['Its acceptance is ab', 'Its aim is to help a']);
  for (const o of notCheck.options) if (!o.correct) assert.ok(o.why, 'each wrong statement says why');
  const evidence = fixed('what-act-is', 'evidence-check');
  assert.match(oneCorrect(evidence, 'evidence-check').text, /^Across many trials, ACT and CBT come out about equally helpful$/);
  assert.match(flat(evidence.explain), /^A single small trial, however striking, is a beginning\./);
  // the map sort: this file's own key, by a word in each item
  const MAP_KEY = [[/as a thought/, 0], [/heart pound/, 0], [/attention back/, 1], [/watches her worries/, 1], [/what kind of colleague/, 2], [/Asking one question/, 2]];
  const map = fixed('what-act-is', 'map-sort');
  assert.deepEqual(map.buckets, S.PARTS.map((p) => p.name));
  assert.equal(map.items.length, 6);
  for (const item of map.items) {
    const hit = MAP_KEY.filter(([re]) => re.test(item.text));
    assert.equal(hit.length, 1, `map-sort item matches one key: ${item.text}`);
    assert.equal(item.bucket, hit[0][1], item.text);
  }
});

test('lesson 2 states the white bear study and what has happened to it since', () => {
  const w = stepText('the-struggle', 'wegner');
  assert.match(w, /published in 1987 by the psychologist Daniel Wegner and three colleagues/);
  assert.match(w, /34 university students in Texas/);
  assert.match(w, /rang a bell at every thought of a white bear/);
  assert.match(w, /By chance, half were first told \*\*not\*\* to think of a white bear for 5 minutes/);
  assert.match(w, /about 7 times: more than once a minute/);
  assert.match(w, /thought of it \*\*more\*\* \(about 22 times\) than those who were free from the start \(about 16\)/);
  assert.match(w, /called the \*\*rebound\*\*/);
  const fig = fixed('the-struggle', 'wegner').figures[0];
  assert.match(fig.alt, /about 7 times.*about 22 times.*about 16 times/);
  for (const n of [7, 22, 16]) assert.ok(fig.content.includes(`width="${n * 13}"`), `a bar of length ${n}`);
  const since = stepText('the-struggle', 'since');
  assert.match(since, /In 2020 a \*\*meta-analysis\*\* \(a review that pools the results of many studies\) put 31 studies of this kind together/);
  assert.match(since, /\*\*Afterwards\*\* there was a small rebound\. After correcting for the way striking results get published more easily, it could not be told apart from zero/);
  assert.match(since, /unless they are mentally busy with something else: then it comes more often/);
  assert.match(since, /2023 study, 120 adults practised for 3 days: about half pushed away thoughts of events they feared, the others neutral thoughts/);
  assert.match(since, /"a thought you push away always comes back stronger" is not established/);
  // the two checks: the popular misreadings are on offer and marked wrong
  const rebound = fixed('the-struggle', 'rebound-check');
  assert.match(oneCorrect(rebound, 'rebound-check').text, /^After a spell of holding the thought off/);
  assert.ok(rebound.options.some((o) => !o.correct && /more while trying not to than while trying to/.test(o.text)));
  const sinceCheck = fixed('the-struggle', 'since-check');
  assert.match(oneCorrect(sinceCheck, 'since-check').text, /a strong rebound afterwards is not established/);
  assert.ok(sinceCheck.options.some((o) => !o.correct && /always comes back stronger/.test(o.text)));
});

test('lesson 2 teaches experiential avoidance, workability and their limits in the agreed words', () => {
  const text = allText('the-struggle');
  assert.match(text, /\*\*experiential avoidance\*\*\. It means working to escape or get rid of inner experiences \(thoughts, feelings, body sensations, memories\) even when doing so costs you/);
  assert.match(text, /1996 paper by Steven Hayes and colleagues/);
  for (const form of ['Avoiding a situation', 'Distraction', 'Numbing', 'Putting off', 'Seeking reassurance', 'Arguing with a thought']) assert.ok(stepText('the-struggle', 'teach-ea').includes(form), form);
  assert.match(text, /That relief acts as a reward, and what is rewarded gets repeated/);
  // a feeling can be eased by other means than pushing it away (Webb, Miles and Sheeran, 2012), and not ordered
  assert.match(stepText('the-struggle', 'teach-control'), /seeing the situation another way, can ease a feeling\. Neither is a switch/);
  assert.match(text, /Nobody is weak for learning it/);
  assert.match(text, /calls it \*\*workability\*\*/);
  assert.match(text, /Does what I am doing about it work, \*\*over time\*\*, for the life I want\?/);
  assert.match(text, /Not by asking "Is this thought true\?" or "Is this feeling bad\?"/);
  assert.match(text, /\*\*the life shrinks\*\*, \*\*the feeling comes back\*\*, and there is now \*\*a struggle on top of the pain\*\*/);
  const limits = stepText('the-struggle', 'limits');
  assert.match(limits, /costly, useless or distorts a life/);
  assert.match(limits, /\*\*rigid\*\*.*\*\*costly\*\*/);
  assert.match(limits, /They cannot show which causes which\. Lesson 9 returns/);
  const images = stepText('the-struggle', 'images');
  assert.match(images, /1999 book by Hayes, Strosahl and Wilson/);
  assert.match(images, /\*\*drop the rope\*\*/);
  assert.match(images, /The image is not evidence/);
  // the pairs of "forms": this file's own key
  const FORM_KEY = { 'Avoiding a situation': /stays away/, Distraction: /television/, 'Putting off': /tomorrow/, 'Seeking reassurance': /asks her partner/, 'Arguing with a thought': /trying to prove/ };
  const forms = fixed('the-struggle', 'forms');
  assert.equal(forms.pairs.length, 5);
  for (const [left, right] of forms.pairs) assert.equal(classify(FORM_KEY, left, 'forms'), right);
  // the fill: every blank is a dropdown with one starred option, and the starred ones are the ledger
  const blanks = [...fixed('the-struggle', 'ledger').template.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]);
  assert.equal(blanks.length, 5);
  for (const b of blanks) assert.equal((b.match(/\*/g) || []).length, 1, `one starred option in [[${b}]]`);
  assert.deepEqual(blanks.map((b) => b.split('|').find((o) => o.startsWith('*')).slice(1)), ['experiential avoidance', 'eases', 'reward', 'keeps coming back', 'unanswered']);
  const LIMIT_KEY = [[/takes blood/, 0], [/fight has started/, 0], [/toothache/, 0], [/every invitation for a year/, 1], [/letters from the bank/, 1], [/doctor's appointment for months/, 1]];
  const sort = fixed('the-struggle', 'limits-sort');
  assert.equal(sort.items.length, 6);
  for (const item of sort.items) {
    const hit = LIMIT_KEY.filter(([re]) => re.test(item.text));
    assert.equal(hit.length, 1, item.text);
    assert.equal(item.bucket, hit[0][1], item.text);
    assert.ok(item.why.length > 20);
  }
  assert.match(oneCorrect(fixed('the-struggle', 'rope-check'), 'rope-check').text, /stops trying to get rid of the fear first/);
});

test('lesson 3 states the word-repetition study and the component review as they were', () => {
  const milk = stepText('defusion', 'teach-milk');
  assert.match(milk, /More than a century ago the psychologist Edward Titchener/);
  assert.match(milk, /In 2004 a small study tested it \(Masuda and colleagues, 2004\)/);
  assert.match(milk, /\*\*Eight\*\* female students each cut two negative thoughts about herself down to one word each/);
  assert.match(milk, /One word she said aloud, as fast as she could, for \*\*30 seconds\*\*\. The other thought got a comparison task, such as reading about something else/);
  assert.match(milk, /For all eight, both ratings were lower after repetition than after the comparison task/);
  assert.match(milk, /Eight students, rating themselves, with one of ACT's developers among the researchers/);
  assert.match(milk, /does not show the technique helps in therapy/);
  const check = fixed('defusion', 'masuda-check');
  assert.match(flat(check.explain), /66 studies, pooled in 2012 by ACT researchers\) points the same way, for short tests/);
  assert.match(oneCorrect(check, 'masuda-check').text, /^In a very small study/);
  assert.ok(check.options.some((o) => !o.correct && /proven treatment/.test(o.text)));
});

test('lesson 3 teaches fusion and defusion in the shared helper\'s words, and what defusion is not', () => {
  const skill = S.PROCESSES.find((p) => p.id === 'defusion');
  assert.equal(skill.name, 'Stepping back from thoughts');
  assert.equal(fixed('defusion', 'teach-defusion').title, skill.name);
  const text = allText('defusion');
  assert.match(text, /\*\*Fusion\*\* is being so caught up in a thought that you treat it as the plain truth, or as an order to be obeyed/);
  assert.match(text, /\*\*stepping back from thoughts\*\*\. Its technical name is \*\*defusion\*\*: seeing a thought as a thought, an event in the mind, so that it has less power over what you do/);
  assert.match(text, /does not have to change, go away, or be proved wrong/);
  assert.match(text, /\*\*having\*\* a thought against \*\*buying\*\* it/);
  const fig = fixed('defusion', 'teach-defusion').figures[0];
  assert.equal((fig.content.match(/I'll sound stupid\./g) || []).length, 3, 'the thought appears in all three forms');
  assert.equal((fig.content.match(/I'm having the thought that/g) || []).length, 2);
  assert.equal((fig.content.match(/I notice/g) || []).length, 1);
  const widths = [...fig.content.matchAll(/class="fill-orange-soft stroke-ink" stroke-width="[\d.]+" x="\d+" y="\d+" width="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(widths.length, 3);
  assert.ok(widths[0] > widths[1] && widths[1] > widths[2], 'the thought takes up less of the view at each step back');
  // the fill: the stepped-back phrases are the starred ones, and the disputing and suppressing phrases are wrong
  const blanks = [...fixed('defusion', 'forms').template.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]);
  assert.deepEqual(blanks.map((b) => b.split('|').find((o) => o.startsWith('*')).slice(1)), ['I\'m having the thought that', 'I notice', 'not changed', 'his distance from it']);
  for (const b of blanks) assert.equal((b.match(/\*/g) || []).length, 1);
  // techniques, with sources
  const tech = stepText('defusion', 'teach-techniques');
  for (const t of ['"I\'m having the thought that…"', 'Naming the story', 'Thanking the mind', 'A slow or silly voice']) assert.ok(tech.includes(t), t);
  assert.match(tech, /Hayes, Strosahl and Wilson's 1999 book/);
  assert.match(tech, /Russ Harris/);
  const TECH_KEY = { '"I\'m having the thought that…"': /I'm having the thought that they/, 'Naming the story': /story is on again/, 'Thanking the mind': /thanks, mind/, 'A slow or silly voice': /snail's pace/ };
  for (const [left, right] of fixed('defusion', 'match-techniques').pairs) assert.equal(classify(TECH_KEY, left, 'match-techniques'), right);
  // what it is not: the five points of the syllabus, and fairness to CBT
  const not = stepText('defusion', 'teach-not');
  for (const re of [/arguing with the thought/, /mocking yourself/, /pretending the thought is false/, /a way to get rid of thoughts/, /for a thought you need to act on/]) assert.match(not, re);
  assert.match(not, /Checking a thought against the evidence is a legitimate method, and the heart of classic CBT/);
  assert.match(not, /it has become avoidance again/);
  assert.match(not, /"The pan is on fire\." "This person is hurting me\."/);
  assert.match(not, /is this thought helpful to act on, here, now\?/);
  // a thought of harming oneself is for telling someone, with the pointers beside it
  assert.match(not, /:::note If a thought is about harming yourself Do not handle it alone\. Tell someone you trust, or call your local emergency number or a crisis line\. Help works/);
  assert.ok(raw('defusion', 'teach-not').text.includes(S.crisisPointers()), 'with the crisis pointers from the shared helper');
  // the fixed questions
  assert.match(oneCorrect(fixed('defusion', 'arm-check'), 'arm-check').text, /^The thought can go on running while she opens her mouth and sings$/);
  assert.match(oneCorrect(fixed('defusion', 'repair'), 'repair').text, /^Drop the aim of making the thought go/);
  const MISUSE_KEY = [[/asks her question with it still there/, 0], [/keeps singing/, 0], [/to make the thought disappear/, 1], [/cartoon voice/, 1], [/partner frightens them/, 1]];
  const misuse = fixed('defusion', 'misuse');
  assert.equal(misuse.items.length, 5);
  for (const item of misuse.items) {
    const hit = MISUSE_KEY.filter(([re]) => re.test(item.text));
    assert.equal(hit.length, 1, item.text);
    assert.equal(item.bucket, hit[0][1], item.text);
  }
});

/* ------------------------------------------------------------------------- 3. generated steps, re-derived */

test('what-act-is/flex: the flexible response is the one where the feeling stays and the thing that matters is done', () => {
  // this file's own description of the four kinds of response
  const KIND = {
    yes: /because .+ matters to (him|her)$/,
    wait: /\b(once|until)\b/,
    fight: /telling himself|ordering herself|orders herself|keeps busy/,
    calm: /no nervousness|nothing but calm|feels cheerful|perfectly steady/,
  };
  const seen = new Set();
  eachVariant('what-act-is', 'flex', (s, seed) => {
    const text = flat(s.text);
    const who = nameIn(text, `flex seed ${seed}`);
    seen.add(who);
    assert.equal(s.options.length, 4);
    const kinds = s.options.map((o) => classify(KIND, o.text, `flex option (${who})`));
    assert.deepEqual([...kinds].sort(), ['calm', 'fight', 'wait', 'yes'], 'one response of each kind');
    const right = oneCorrect(s, `flex seed ${seed}`);
    assert.equal(classify(KIND, right.text, 'flex key'), 'yes');
    assert.match(right.text, /with (his|her|the) .+ (tight|there|shaking)/, 'the feeling is still present in the right answer');
    assert.ok(right.text.endsWith(`matters to ${PRONOUN[who][1]}`), 'the pronoun fits the person');
    assert.ok(flat(s.explain).includes(who));
  });
  assert.equal(seen.size, 4, 'all four people come up');
});

test('what-act-is/sort-pain: three people, one pain and one struggle each, sorted by what arrived and what was done about it', () => {
  // struggle is something the person does so as not to feel: this file's own list of those actions
  const DOING = /deleting the message|staying away|cancelling a lesson|lying awake ordering|leaving his emails unopened|spent angry with himself|missing the rehearsals|going over the memory/;
  const expected = (text) => (DOING.test(text) ? 1 : 0);
  // every item in the pool, not only the sampled ones
  for (const c of H.PAIN_CASES) {
    for (const t of c.pain) assert.equal(expected(t), 0, `pool: ${t}`);
    for (const t of c.struggle) assert.equal(expected(t), 1, `pool: ${t}`);
    for (const t of [...c.pain, ...c.struggle]) assert.ok(t.startsWith(`${H.PEOPLE[c.who].name}: `), `pool item names its person: ${t}`);
  }
  eachVariant('what-act-is', 'sort-pain', (s, seed) => {
    assert.deepEqual(s.buckets, ['Pain: what life brings', 'Struggle: what fighting it adds']);
    assert.equal(s.items.length, 6);
    const byName = {};
    for (const item of s.items) {
      assert.equal(item.bucket, expected(item.text), `sort-pain seed ${seed}: ${item.text}`);
      const who = nameIn(item.text, 'sort-pain item');
      (byName[who] = byName[who] || []).push(item.bucket);
      assert.ok(item.why.length > 20);
    }
    assert.equal(Object.keys(byName).length, 3, 'three people');
    for (const who of Object.keys(byName)) assert.deepEqual(byName[who].sort(), [0, 1], `${who}: one of each`);
  });
});

test('what-act-is/fair-test: only the plan with chance and a second group is a trial', () => {
  const sizes = new Set();
  eachVariant('what-act-is', 'fair-test', (s, seed) => {
    const text = flat(s.text);
    const [n] = grab(/It has (\d+) people willing to take part/, text, 'the number of people').map(Number);
    sizes.add(n);
    assert.equal(n % 2, 0, 'the people can be split in half');
    assert.equal(s.options.length, 4);
    // this file's own test of each plan: two groups, formed by chance
    const isTrial = (plan) => /by chance/.test(plan) && /two groups/.test(plan) && !/choose/.test(plan);
    const right = oneCorrect(s, `fair-test seed ${seed}`);
    for (const o of s.options) assert.equal(!!o.correct, isTrial(o.text), o.text);
    assert.ok(right.text.includes(`two groups of ${n / 2}`), 'the groups are half each');
    for (const o of s.options) assert.ok(o.text.includes(String(n)), `every plan uses the ${n} people`);
    const months = new Set(s.options.map((o) => grab(/(\d+) months/, o.text, 'months')[0]));
    assert.equal(months.size, 1, 'every plan runs for the same time');
    assert.ok(flat(s.explain).includes(`two groups of ${n / 2}`));
  });
  assert.ok(sizes.size >= 3);
});

test('the-struggle/sort-control: what hands, feet and voice do against what happens inside the skin', () => {
  // inside the skin: a feeling, a memory, a thought, sleep, a blush, the heart, a worry
  const INSIDE = /feel|memory|thought|asleep|blush|heart|worry/;
  const expected = (text) => (INSIDE.test(text) ? 1 : 0);
  for (const t of H.CONTROL_ITEMS.direct) assert.equal(expected(t), 0, `pool: ${t}`);
  for (const t of H.CONTROL_ITEMS.not) assert.equal(expected(t), 1, `pool: ${t}`);
  assert.ok(H.CONTROL_ITEMS.direct.length >= 6 && H.CONTROL_ITEMS.not.length >= 6);
  eachVariant('the-struggle', 'sort-control', (s, seed) => {
    assert.deepEqual(s.buckets, ['Can be controlled directly', 'Cannot be controlled directly']);
    assert.equal(s.items.length, 6);
    assert.equal(new Set(s.items.map((i) => i.text)).size, 6, 'no item twice');
    for (const item of s.items) assert.equal(item.bucket, expected(item.text), `sort-control seed ${seed}: ${item.text}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
  });
});

test('the-struggle/workable: the verdict follows where the action has led, not how it feels', () => {
  // this file's own reading of each story: what the person wants, and whether they are getting nearer
  const STORY = {
    Ingrid: { verdict: 'Unworkable', nearer: /four lessons/ },
    Kwame: { verdict: 'Unworkable', nearer: /missed two invitations/ },
    Tomás: { verdict: 'Unworkable', nearer: /A year has passed/ },
    Mei: { verdict: 'Workable', nearer: /sung the lines eight times/ },
  };
  const seen = new Set();
  eachVariant('the-struggle', 'workable', (s, seed) => {
    const text = flat(s.text);
    const who = nameIn(text, `workable seed ${seed}`);
    seen.add(who);
    assert.match(text, STORY[who].nearer, `${who}: the story says where it has led`);
    assert.equal(s.options.length, 4);
    const right = oneCorrect(s, `workable seed ${seed}`);
    assert.ok(right.text.startsWith(`${STORY[who].verdict}: `), `${who}: ${STORY[who].verdict}`);
    assert.match(right.text, /over time it takes (him|her) (towards|away from) the life (he|she) wants/);
    assert.equal(/towards/.test(right.text), STORY[who].verdict === 'Workable');
    const [he, him] = PRONOUN[who];
    assert.ok(right.text.includes(` ${him} `) && right.text.includes(` ${he} wants`), 'the pronouns fit the person');
    // the tempting wrong answer judges by the feeling
    assert.ok(s.options.some((o) => !o.correct && /that is the test|means it has failed/.test(o.text)), 'the "how it feels" misreading is on offer');
    assert.ok(s.options.some((o) => !o.correct && /feeling is reasonable/.test(o.text)));
    assert.ok(flat(s.explain).startsWith(STORY[who].verdict));
  }, 120);
  assert.equal(seen.size, 4);
});

test('defusion/fusion-check: fusion is the response in which the thought is taken as fact and decides', () => {
  const KIND = {
    fused: /^(He|She) takes that as (settled|a fact|the answer|certain), and /,
    noticed: /notices the thought turn up, and .+ with it still there$/,
    checked: /treats it as a guess, and /,
    absent: /does not come to mind/,
  };
  const seen = new Set();
  eachVariant('defusion', 'fusion-check', (s, seed) => {
    const text = flat(s.text);
    const who = nameIn(text, `fusion-check seed ${seed}`);
    seen.add(who);
    assert.match(text, /(His|Her) mind says: \*".+"\*/);
    const kinds = s.options.map((o) => classify(KIND, o.text, `fusion option (${who})`));
    assert.deepEqual([...kinds].sort(), ['absent', 'checked', 'fused', 'noticed']);
    assert.equal(classify(KIND, oneCorrect(s, `fusion-check seed ${seed}`).text, 'fusion key'), 'fused');
  });
  assert.equal(seen.size, 4);
  // each person's thought is the same in every lesson
  const THOUGHT = { Tomás: 'He won\'t want to hear from me', Ingrid: 'I\'m too old to learn this', Kwame: 'They\'ll only say no', Mei: 'My voice will shake and everyone will hear' };
  for (const c of H.FUSION_CASES) assert.ok(c.setup.includes(`*"${THOUGHT[H.PEOPLE[c.who].name]}."*`), `${c.who}: the thought`);
  for (const p of Object.values(H.PEOPLE)) assert.equal(p.thought, THOUGHT[p.name]);
});

test('defusion/sort-thoughts: a thought with something to do now, against a verdict with nothing to do but stop', () => {
  // a thought to step back from is a sweeping verdict or a guess about other minds: this file's own markers
  const VERDICT = /only say no|too old|Everyone|never|hopeless|will shake|don't belong|out of kindness/;
  const expected = (text) => (VERDICT.test(text) ? 1 : 0);
  for (const set of H.THOUGHT_SETS) {
    for (const t of set.act) assert.equal(expected(t), 0, `pool: ${t}`);
    for (const t of set.step) assert.equal(expected(t), 1, `pool: ${t}`);
    assert.ok(set.act.length >= 4 && set.step.length >= 4);
  }
  const seen = new Set();
  eachVariant('defusion', 'sort-thoughts', (s, seed) => {
    const text = flat(s.text);
    seen.add(nameIn(text, `sort-thoughts seed ${seed}`));
    assert.deepEqual(s.buckets, ['Useful to act on now', 'One to step back from']);
    assert.equal(s.items.length, 6);
    assert.equal(new Set(s.items.map((i) => i.text)).size, 6);
    for (const item of s.items) assert.equal(item.bucket, expected(item.text), `sort-thoughts seed ${seed}: ${item.text}`);
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3);
    // no thought in a graded sort reports harm or danger to a person: those belong on the sober screens
    for (const item of s.items) assert.doesNotMatch(item.text, /hurt|hit|afraid of (him|her)|suicid|die/i);
  });
  assert.equal(seen.size, 3);
});

test('every generated step of these lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const generated = rawLessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated, GENERATED[id], `${id}: generated steps`);
    for (const sid of generated) assert.ok(tested.has(`${id}/${sid}`), `${id}/${sid} has a test`);
  }
});

/* ----------------------------------------------------------------------------------- 4. the interact step */

test('the-struggle/bear: any finished state is accepted, whatever the tally, and only an unfinished one is sent back', () => {
  const step = raw('the-struggle', 'bear');
  assert.equal(step.type, 'interact');
  assert.equal(step.graded, false, 'the white bear step is never graded');
  assert.equal(step.widget.type, 'thought-count');
  const cfg = normalise(step.widget);
  assert.equal(cfg.seconds, 30);
  assert.equal(cfg.skip, true, 'the timer can be skipped');
  const state = (rawState) => summarise(rawState, cfg.seconds);
  for (const s of [
    state({ phase: 'done', taps: 0, elapsedMs: 30000 }),
    state({ phase: 'done', taps: 1, elapsedMs: 30000 }),
    state({ phase: 'done', taps: 25, elapsedMs: 30000 }),
    state({ phase: 'done', taps: 2, elapsedMs: 9000 }),      // stopped early
    state({ phase: 'done', skipped: true }),                  // skipped
  ]) assert.equal(step.check(s), true, JSON.stringify(s));
  for (const s of [state({ phase: 'ready' }), state({ phase: 'running', taps: 3, elapsedMs: 12000 })]) {
    const verdict = step.check(s);
    assert.equal(typeof verdict, 'string', 'an unfinished state gets a sentence, not a mark');
    assert.match(verdict, /Skip the timer/, 'and the sentence says how to leave it out');
  }
  assert.equal(step.check(state({ phase: 'done', skipped: true, ...step.solution })), true);
  assert.equal(step.solution.skipped, true, '"show answer" skips the timer and invents no tally');
  // the figure it is shown beside is the paper's, and the words say it is not a score
  assert.match(cfg.compare.value, /more than once a minute/);
  assert.match(cfg.compare.label, /1987 study/);
  assert.match(cfg.after, /a count, not a score/);
  assert.match(flat(step.text), /Nothing here is scored, and there is no good or bad number/);
});

/* ---------------------------------------------------------------------------------------------- 5. care */

test('lesson 1 carries the care note word for word and the crisis pointers, on its second step, in a sober tone', () => {
  const care = rawLessons['what-act-is'].steps[1];
  assert.equal(care.id, 'care');
  assert.equal(care.tone, 'sober');
  assert.ok(care.text.includes(S.CARE_NOTE), 'the care note, word for word');
  assert.ok(care.text.includes(S.crisisPointers()), 'the crisis pointers from the shared helper');
  assert.match(care.text, /:::note Help at any hour/);
  assert.match(care.text, /With support, most people come through such a time/);
  for (const line of S.CRISIS_LINES) assert.ok(care.text.includes(`**${line.number}**`), `shows ${line.name}`);
  assert.match(sources['what-act-is'], /import \{[^}]*CARE_NOTE[^}]*crisisPointers[^}]*\} from '\.\.\/helpers\.js'/);
});

test('no telephone number is typed into a lesson file or into this part\'s helper', () => {
  const helper = readFileSync(new URL('../content/courses/act/helpers-idea.js', import.meta.url), 'utf8');
  for (const [name, file] of [...Object.entries(sources), ['helpers-idea', helper]]) {
    for (const line of S.CRISIS_LINES) assert.ok(!file.includes(line.number), `${name}: ${line.number} is not typed in`);
    // drawing coordinates ("0 0 360 136") and a citation's volume, issue and pages ("44(1), 1-25") are not telephone numbers
    const src = file.replace(/viewBox: '[\d .]+'/g, '').replace(/\b\d+\(\d+\), \d+-\d+\b/g, '');
    assert.doesNotMatch(src, /\b\d{3}[ -]\d{3}[ -]?\d{0,4}\b|\b\d{2} \d{2} \d{2}\b|\+\d{6,}/, `${name}: nothing shaped like a telephone number`);
    assert.doesNotMatch(src, /findahelpline/, `${name}: the directory comes from the shared helper`);
  }
});

test('the learner is never assessed: nothing about themselves is typed, and nothing totals a score', () => {
  for (const id of LESSONS) {
    for (const s of rawLessons[id].steps) {
      assert.ok(!['numeric', 'short', 'slider', 'expr', 'code'].includes(s.type), `${id}/${s.id}: no typed or estimated answer`);
      if (s.type === 'fill') {
        for (const m of s.template.matchAll(/\[\[(.+?)\]\]/g)) assert.ok(m[1].includes('|'), `${id}/${s.id}: every blank is a dropdown about a made-up person`);
      }
      if (s.type === 'reflect') {
        // a reflection asks about the lesson's ideas, with a made-up person or a friend: never about the learner's own mind
        assert.doesNotMatch(flat(s.text), /\byour (own )?(mood|symptom|feeling|thought|fear|worry|worries|anxiety|history|diagnos|medic|past|childhood|memor)/i, `${id}/${s.id}`);
        assert.doesNotMatch(flat(s.text), /\b(you|your) (feel|felt|struggle|avoid)/i, `${id}/${s.id}`);
      }
    }
    const text = allText(id);
    assert.doesNotMatch(text, /your score|you scored|your result|your level|your type|your total|points out of|how (flexible|fused|avoidant) (are|were) you/i, `${id}: nothing scores the learner`);
    assert.doesNotMatch(text, /\byou (have|may have|might have|suffer from) (depression|anxiety|a disorder|psychosis)/i, `${id}: no diagnosis of the learner`);
    assert.doesNotMatch(text, /stop (taking|your) (medic|tablets|treatment)|instead of (therapy|seeing a)/i, `${id}: nothing against treatment`);
  }
  // the polls have no right answer, so nothing the learner says about their own view is marked
  for (const [id, sid] of [['what-act-is', 'hook'], ['defusion', 'hook']]) {
    const s = fixed(id, sid);
    assert.equal(s.mode, 'predict');
    assert.ok(!s.options.some((o) => o.correct), `${id}/${sid}: a poll with no correct option`);
  }
});

test('every "try it" step is ungraded, optional, stoppable and mild, and the lesson says once what it is not the place for', () => {
  for (const id of LESSONS) {
    // completeness: any step that asks the learner to try something on themselves is in the list
    const found = rawLessons[id].steps.filter((s) => /Something to try|something to try|try not to think of a white bear\.\*\*/.test(flat(s.text || ''))).map((s) => s.id);
    assert.deepEqual(found, TRY_IT[id].map((t) => t.id), `${id}: try-it steps`);
    for (const t of TRY_IT[id]) {
      const s = raw(id, t.id);
      const text = stepText(id, t.id);
      assert.ok(s.type === 'info' || (s.type === 'interact' && s.graded === false), `${id}/${t.id}: an info step or an ungraded widget`);
      assert.ok(!s.review, `${id}/${t.id}: never comes back as a review card`);
      assert.ok(text.includes(H.OPTIONAL), `${id}/${t.id}: says it is optional and can be stopped`);
      assert.match(H.OPTIONAL, /optional/);
      assert.match(H.OPTIONAL, /stop at any point/);
      assert.doesNotMatch(text, /type|write down|enter your/i, `${id}/${t.id}: nothing is typed in`);
      if (t.own) {
        assert.ok(text.includes(`**${H.MILD}**`), `${id}/${t.id}: asks only for something mild and everyday`);
        assert.equal(H.MILD, 'mild and everyday');
        assert.ok(text.includes(H.NOT_THE_PLACE), `${id}/${t.id}: says what it is not the place for`);
        assert.match(text, /"this queue will never move"/, 'a neutral thought is offered');
        assert.match(text, /Nothing is recorded/);
      } else {
        assert.doesNotMatch(text, /thought of your own|your own (thought|worry|memory)/, `${id}/${t.id}: uses only neutral material`);
      }
      for (const f of [...(resolveStep(s, makeRng(1), t.id).figures || []), ...(s.widget ? [s.widget] : [])]) {
        if (f.type === 'thought-count') assert.ok(normalise(f).seconds <= 120, 'under two minutes');
      }
    }
  }
  assert.match(H.NOT_THE_PLACE, /not the place for painful memories, trauma, or anything that feels overwhelming/);
  assert.match(H.NOT_THE_PLACE, /work with a trained professional/);
  const count = (id) => rawLessons[id].steps.filter((s) => (s.text || '').includes(H.NOT_THE_PLACE)).length;
  assert.equal(count('defusion'), 1, 'said once in the lesson that offers the use of a thought of the learner\'s own');
  // the word-repetition timer counts nothing, and the neutral word is the default
  const milk = normalise(fixed('defusion', 'milk').figures[0]);
  assert.equal(milk.count, false);
  assert.equal(milk.compare, null);
  assert.match(stepText('defusion', 'milk'), /Say the word \*\*milk\*\* once/);
  assert.match(stepText('defusion', 'arm'), /"I can't lift my arm\."/);
});

test('tone: sober on every step about psychosis, hospital care, a crisis, abuse or a person being hurt', () => {
  const HEAVY = /suicid|self-harm|psychosis|psychotic|hallucinat|in hospital|back in hospital|abuse|is hurting me|frightens them|bereave|chronic pain|addict|crisis line/i;
  for (const id of LESSONS) {
    const marked = rawLessons[id].steps.filter((s) => s.tone === 'sober').map((s) => s.id);
    assert.deepEqual(marked, SOBER[id], `${id}: sober steps`);
    assert.notEqual(rawLessons[id].tone, 'sober', `${id}: the lesson as a whole is not sober`);
    for (const s of lessons[id].steps) {
      for (const seed of (s.gen ? [1, 2, 3, 4, 5, 6] : [1])) {
        const text = visible(resolveStep(s, makeRng(seed), s.id)).map(flat).join(' ').replace(H.NOT_THE_PLACE, '');
        if (HEAVY.test(text)) assert.equal(s.tone, 'sober', `${id}/${s.id} mentions a heavy subject and must be sober`);
      }
    }
  }
  // no method, no detail, and never as common or as a solution: these lessons do not go beyond the care note
  for (const id of LESSONS) assert.doesNotMatch(allText(id).replace(S.CARE_NOTE, ''), /suicid|self-harm|\bkill(s|ed|ing)?\b|overdose/i, `${id}: suicide is mentioned nowhere but through the care note`);
});

test('the edges of acceptance are stated wherever lessons 1 to 3 teach acceptance', () => {
  const name = stepText('what-act-is', 'teach-name');
  assert.ok(name.includes(H.EDGES) && name.includes(H.SYMPTOMS));
  for (const re of [/inside the skin/, /never about putting up with mistreatment, abuse, discrimination, danger, or a situation that can and should be changed/, /what the "commit" half is for/]) assert.match(H.EDGES, re);
  assert.match(name, /It does not mean liking them, wanting them, approving of them, giving up, or "thinking positive"/);
  assert.match(H.SYMPTOMS, /never means ignoring a symptom that needs medical attention/);
  for (const id of LESSONS) {
    for (const s of lessons[id].steps) {
      const text = visible(resolveStep(s, makeRng(1), s.id)).map(flat).join(' ');
      if (/chest pain|trouble breathing/i.test(text)) assert.match(text, /call your local emergency number/, `${id}/${s.id}: says to call the local emergency number`);
      // no step asks anyone to decide that a bodily sensation is "only anxiety"
      assert.doesNotMatch(text, /only anxiety|just anxiety|just nerves, so/i, `${id}/${s.id}`);
    }
  }
  // the misreading "acceptance means putting up with it" is on offer in lesson 1 and marked wrong, kindly
  const check = fixed('what-act-is', 'name-check');
  const trap = check.options.find((o) => /^Accept the shouting/.test(o.text));
  assert.ok(trap && !trap.correct && /most common misreading/.test(trap.why));
});

test('honest size, fair comparison, no blame, no promise of calm', () => {
  for (const id of LESSONS) {
    const text = allText(id);
    assert.doesNotMatch(text, /(better|more effective|superior) (than|to) (CBT|cognitive)|works for everything|revolutionary|breakthrough|life-changing|change your life|rewire|amygdala|\bcure[sd]?\b/i, `${id}: no overclaiming`);
    assert.doesNotMatch(text, /weak-willed|lazy people|cowardly|should be ashamed|your fault|failing to accept/i, `${id}: no blame`);
    assert.doesNotMatch(text, /will (make|leave) you (feel )?calm|guaranteed|proven to work/i, `${id}: no promises`);
  }
  assert.match(allText('the-struggle'), /All of these are normal and human/);
  assert.match(allText('the-struggle'), /This is not a judgement of (Ingrid|Kwame|Tomás)/);
  // lessons 1 to 3 give no pooled effect sizes: those are lesson 9's
  for (const id of LESSONS) assert.doesNotMatch(allText(id), /Hedges|effect size|\bd = |\bg = |standard deviation/i, `${id}: no pooled effect sizes`);
});

test('every study a lesson names is in the study table, and every year in a lesson belongs to a checked source', () => {
  const years = new Set(Object.values(H.STUDIES).map((r) => r.year));
  years.add(2009);   // Masuda and colleagues (2009), recorded under masuda2004.since (not named in a lesson, allowed if it is)
  for (const id of LESSONS) {
    const text = allText(id);
    for (const m of text.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)) assert.ok(years.has(Number(m[1])), `${id}: the year ${m[1]} belongs to a row of STUDIES`);
    // short names in brackets are the helper's
    for (const m of text.matchAll(/\(([A-Z][^()]*?, (?:1[89]|20)\d\d)\)/g)) {
      assert.ok(Object.values(H.STUDIES).some((r) => r.cite === m[1]), `${id}: "${m[1]}" is a study in the table`);
    }
    assert.match(sources[id], /cite\('/, `${id}: names its studies through cite()`);
  }
  // each lesson's named studies, by the words the learner sees
  const NAMED = {
    'what-act-is': [[/Bach and Hayes, 2002/, 'bach2002'], [/second small trial leaned the same way/, 'gaudiano2006'], [/2021 review of 6 trials of ACT alone/, 'brown2021'], [/2020 review of ACT and mindfulness-based therapies/, 'jansen2020'], [/1999 book with Kirk Strosahl and Kelly Wilson/, 'hayes1999']],
    'the-struggle': [[/published in 1987 by the psychologist Daniel Wegner/, 'wegner1987'], [/In 2020 a \*\*meta-analysis\*\*/, 'wang2020'], [/2023 study, 120 adults/, 'mamat2023'], [/Hayes and colleagues, 1996/, 'hayes1996'], [/1999 book by Hayes, Strosahl and Wilson/, 'hayes1999']],
    defusion: [[/Edward Titchener/, 'titchener1915'], [/Masuda and colleagues, 2004/, 'masuda2004'], [/66 studies, pooled in 2012 by ACT researchers/, 'levin2012'], [/Hayes, Strosahl and Wilson's 1999 book/, 'hayes1999']],
  };
  for (const id of LESSONS) {
    const text = allText(id);
    for (const [re, key] of NAMED[id]) { assert.match(text, re, `${id} names ${key}`); assert.ok(H.STUDIES[key], key); }
  }
});

test('made-up people: only this part\'s names and Noor, and Noor keeps to the shared facts', () => {
  assert.deepEqual(S.CAST.idea, NAMES);
  assert.deepEqual(Object.values(H.PEOPLE).map((p) => p.name), NAMES);
  const others = [...S.CAST.aware, ...S.CAST.doing];
  // real people named in these lessons (researchers and therapists)
  const REAL = ['Steven', 'Hayes', 'Kirk', 'Strosahl', 'Kelly', 'Wilson', 'Patricia', 'Bach', 'Daniel', 'Wegner', 'Edward', 'Titchener', 'Russ', 'Harris', 'Masuda'];
  // capitalised words that are not names
  const WORDS = /^(ACT|CBT|CV|I|I'm|I'll|Noor|Noor's|Monday|Tuesday|Wednesday|Thursday|Thursday's|Friday|Nevada|Texas|United|States|American|Lesson|Lessons|Canada|Kingdom|Ireland|Australia|Samaritans|Lifeline)$/;   // places and services in the crisis pointers
  for (const id of LESSONS) {
    // a callout's title (":::note Help at any hour") is a line of its own, not the middle of a sentence
    // the names of the skills and parts are the course's own proper names, and may start with a capital anywhere
    let text = lessonText(id, undefined, calloutSentences).join(' \n ');
    for (const n of [...S.PROCESSES, ...S.PARTS].map((x) => x.name)) text = text.split(n).join('the skill');
    for (const n of others) assert.ok(!new RegExp(`\\b${n}\\b`).test(text), `${id}: ${n} belongs to another part of the course`);
    assert.match(text, /Noor/, `${id}: returns to Noor`);
    // any capitalised word in the middle of a sentence must be a known name or an ordinary proper noun
    for (const m of text.matchAll(/(?<=[a-z,;] )([A-Z][a-zà-ÿ]+(?:'s)?)(?![A-Za-zà-ÿ])/g)) {
      const w = m[1].replace(/'s$/, '');
      assert.ok(NAMES.includes(w) || REAL.includes(w) || WORDS.test(m[1]) || WORDS.test(w), `${id}: unexpected name "${m[1]}"`);
    }
  }
  const l1 = allText('what-act-is');
  assert.ok(l1.includes(`Noor ${S.NOOR.work}`));
  assert.ok(l1.includes(`*"${S.NOOR.thought}."*`));
  assert.ok(l1.includes(S.NOOR.feeling));
  assert.ok(l1.includes(`"${S.NOOR.story}"`));
  assert.ok(allText('the-struggle').includes(S.NOOR.value));
  assert.match(allText('the-struggle'), /She was passed over to lead a project she wanted/);
  assert.match(allText('the-struggle'), /Sends the idea to one colleague by message afterwards, or not at all/);
  assert.ok(allText('defusion').includes(`*"${S.NOOR.thought}."*`));
  // Noor is never given a diagnosis, and is not "cured"
  for (const id of LESSONS) assert.doesNotMatch(allText(id), /Noor (has|is diagnosed|suffers|was diagnosed)[^.]*(disorder|anxiety|phobia|depression)|Noor('s)? (fear|anxiety) (is|was|has) gone/i);
});

test('the skill names are the shared helper\'s, and each technical term is taught only by its own lesson', () => {
  const map = fixed('what-act-is', 'teach-map').figures[0];
  for (const p of S.PROCESSES) {
    assert.ok(map.content.includes(`>${p.name}<`), `the map shows "${p.name}"`);
    assert.ok(map.alt.includes(p.name), `the map's alt text names "${p.name}"`);
    assert.ok(map.content.includes(`>lesson ${H.LESSON_NUMBER[p.lesson]}<`));
    assert.equal(H.LESSON_NUMBER[p.lesson], COURSE_IDS.indexOf(p.lesson) + 1, `${p.lesson}: its number in the course`);
    assert.ok(H.SKILL_GLOSS[p.id] && H.SKILL_GLOSS[p.id].length <= 50, `${p.id}: a short gloss that fits the map`);
  }
  for (const part of S.PARTS) assert.ok(map.content.includes(`>${part.name}<`) && map.content.includes(`>${part.plain}<`), `the map shows "${part.name}"`);
  assert.deepEqual(fixed('what-act-is', 'map-sort').buckets, S.PARTS.map((p) => p.name));
  assert.equal(S.FLEXIBILITY, 'psychological flexibility');
  // a map with some skills picked out (for the lessons that gather the skills met so far)
  const lit = H.skillsMap({ lit: ['defusion', 'acceptance'] });
  assert.equal((lit.content.match(/opacity="0\.4"/g) || []).length, 4);
  assert.match(lit.alt, /Picked out: Stepping back from thoughts, Making room for feelings\./);
  // lessons 1 to 3 teach "defusion" and "experiential avoidance" only; the other terms wait for their lessons
  for (const id of LESSONS) {
    const text = allText(id);
    for (const term of ['self-as-context', 'committed action', 'contact with the present moment', 'cognitive defusion', 'unhook', 'the observing self']) {
      assert.ok(!text.toLowerCase().includes(term), `${id}: does not use "${term}"`);
    }
    assert.doesNotMatch(text, /\bprocess(es)?\b/, `${id}: "skills", not "processes", in running text`);
  }
  assert.doesNotMatch(allText('what-act-is'), /defusion/, 'lesson 1 uses the plain name; lesson 3 teaches the term');
  assert.match(S.PROCESSES.find((p) => p.id === 'acceptance').opposite, /^experiential avoidance/);
  assert.match(S.PROCESSES.find((p) => p.id === 'defusion').opposite, /^fusion/);
  // "ACT" is named in full once in each lesson before the short form carries on
  assert.match(allText('what-act-is'), /\*\*Acceptance and commitment therapy\*\* is one of them\. It is written \*\*ACT\*\*/);
});

/* ---------------------------------------------------------------------------- 6. the thought-count widget */

test('thought-count: the spec is filled in and kept inside its limits', () => {
  const d = normalise({});
  assert.equal(d.seconds, 30);
  assert.equal(d.count, true);
  assert.equal(d.skip, true);
  assert.equal(d.startLabel, 'Start the 30 seconds');
  assert.equal(d.mine, 'in 30 seconds');
  assert.equal(d.compare, null);
  assert.match(d.after, /a count, not a score/, 'by default the widget says the tally is not a score');
  assert.equal(normalise({ seconds: 2 }).seconds, 5);
  assert.equal(normalise({ seconds: 900 }).seconds, 180);
  assert.equal(normalise({ seconds: 'x' }).seconds, 30);
  assert.equal(normalise({ seconds: 44.6 }).seconds, 45);
  assert.equal(normalise({ skip: false }).skip, false);
  assert.deepEqual(normalise({ compare: { value: 7, label: 'in the study' } }).compare, { value: '7', label: 'in the study' });
  assert.equal(normalise({ compare: { value: 7 } }).compare, null, 'a comparison needs its caption');
  const timer = normalise({ count: false, compare: { value: 7, label: 'x' } });
  assert.equal(timer.count, false);
  assert.equal(timer.compare, null, 'a plain timer has nothing to compare');
  assert.equal(timer.after, '');
  assert.equal(timer.heading, 'A timer');
  assert.equal(normalise({ seconds: 60 }).startLabel, 'Start the 1 minute');
});

test('thought-count: words for counts and lengths of time', () => {
  assert.equal(plural(1, 'tap', 'taps'), '1 tap');
  assert.equal(plural(0, 'tap', 'taps'), '0 taps');
  assert.equal(plural(4, 'tap', 'taps'), '4 taps');
  assert.equal(durationText(30), '30 seconds');
  assert.equal(durationText(1), '1 second');
  assert.equal(durationText(60), '1 minute');
  assert.equal(durationText(90), '90 seconds');
  assert.equal(durationText(120), '2 minutes');
  assert.equal(durationText(0), '0 seconds');
});

test('thought-count: the clock counts down and reads zero only when the time is up', () => {
  assert.equal(secondsLeft(0, 30), 30);
  assert.equal(secondsLeft(1, 30), 30);
  assert.equal(secondsLeft(999, 30), 30);
  assert.equal(secondsLeft(1000, 30), 29);
  assert.equal(secondsLeft(29001, 30), 1);
  assert.equal(secondsLeft(29999, 30), 1);
  assert.equal(secondsLeft(30000, 30), 0);
  assert.equal(secondsLeft(45000, 30), 0);
  assert.equal(secondsLeft(-50, 30), 30);
  let last = Infinity;
  for (let ms = 0; ms <= 31000; ms += 137) { const left = secondsLeft(ms, 30); assert.ok(left <= last && left >= 0); last = left; }
  assert.equal(shareLeft(0, 30), 1);
  assert.equal(shareLeft(15000, 30), 0.5);
  assert.equal(shareLeft(30000, 30), 0);
  assert.equal(shareLeft(99000, 30), 0);
  assert.equal(shareLeft(-10, 30), 1);
  assert.equal(shareLeft(100, 0), 0);
  // with reduced motion the bar moves once a second
  assert.equal(shareLeft(14200, 30, true), 16 / 30);
  assert.equal(shareLeft(14900, 30, true), 16 / 30);
  assert.equal(shareLeft(15000, 30, true), 0.5);
});

test('thought-count: taps per minute, and the state a lesson sees', () => {
  assert.equal(perMinute(3, 30), 6);
  assert.equal(perMinute(7, 300), 1.4);
  assert.equal(perMinute(0, 30), 0);
  assert.equal(perMinute(1, 9), 6.7);
  assert.equal(perMinute(5, 0), null);
  assert.deepEqual(summarise({}, 30), { phase: 'ready', done: false, skipped: false, stopped: false, taps: 0, seconds: 30, elapsed: 0, perMinute: null });
  assert.deepEqual(summarise({ phase: 'running', taps: 2, elapsedMs: 12400 }, 30), { phase: 'running', done: false, skipped: false, stopped: false, taps: 2, seconds: 30, elapsed: 12, perMinute: null });
  assert.deepEqual(summarise({ phase: 'done', taps: 3, elapsedMs: 30000 }, 30), { phase: 'done', done: true, skipped: false, stopped: false, taps: 3, seconds: 30, elapsed: 30, perMinute: 6 });
  assert.deepEqual(summarise({ phase: 'done', taps: 3, elapsedMs: 31234 }, 30).elapsed, 30, 'never longer than the timer');
  const early = summarise({ phase: 'done', taps: 2, elapsedMs: 10000 }, 30);
  assert.equal(early.stopped, true);
  assert.equal(early.elapsed, 10);
  assert.equal(early.perMinute, 12);
  const skipped = summarise({ phase: 'done', taps: 9, elapsedMs: 5000, skipped: true }, 30);
  assert.deepEqual(skipped, { phase: 'done', done: true, skipped: true, stopped: false, taps: 0, seconds: 30, elapsed: 0, perMinute: null }, 'a skipped run has no tally');
  assert.equal(summarise({ phase: 'done', taps: -4, elapsedMs: 30000 }, 30).taps, 0);
  // stopped within the first half second: the run still lasted a second, never "0 seconds"
  const instant = summarise({ phase: 'done', taps: 3, elapsedMs: 300 }, 30);
  assert.equal(instant.elapsed, 1);
  assert.equal(endLine(instant, normalise({})), 'Stopped after 1 second. 3 taps.');
  // nothing in the state is a rating: only counts and times
  assert.deepEqual(Object.keys(summarise({ phase: 'done', taps: 1, elapsedMs: 30000 }, 30)).sort(), ['done', 'elapsed', 'perMinute', 'phase', 'seconds', 'skipped', 'stopped', 'taps']);
});

test('thought-count: what a screen reader hears at the end states the count and nothing more', () => {
  const cfg = normalise({});
  assert.equal(endLine(summarise({ phase: 'done', taps: 3, elapsedMs: 30000 }, 30), cfg), 'Time is up. 3 taps.');
  assert.equal(endLine(summarise({ phase: 'done', taps: 1, elapsedMs: 30000 }, 30), cfg), 'Time is up. 1 tap.');
  assert.equal(endLine(summarise({ phase: 'done', taps: 0, elapsedMs: 30000 }, 30), cfg), 'Time is up. 0 taps.');
  assert.equal(endLine(summarise({ phase: 'done', taps: 2, elapsedMs: 10000 }, 30), cfg), 'Stopped after 10 seconds. 2 taps.');
  assert.equal(endLine(summarise({ phase: 'done', skipped: true }, 30), cfg), 'Timer skipped.');
  assert.equal(endLine(summarise({ phase: 'done', elapsedMs: 30000 }, 30), normalise({ count: false })), 'Time is up.');
  for (const taps of [0, 1, 5, 40]) assert.doesNotMatch(endLine(summarise({ phase: 'done', taps, elapsedMs: 30000 }, 30), cfg), /good|bad|well done|too many|only|score/i);
});

test('thought-count: the gallery examples are valid specs, and the lessons\' two uses are among the kinds shown', () => {
  assert.ok(Array.isArray(examples) && examples.length >= 2);
  for (const ex of examples) {
    assert.ok(ex.title && ex.spec && ex.spec.type === 'thought-count' && ex.spec.alt);
    const cfg = normalise(ex.spec);
    assert.ok(cfg.seconds >= 5 && cfg.seconds <= 180);
  }
  assert.ok(examples.some((ex) => normalise(ex.spec).count) && examples.some((ex) => !normalise(ex.spec).count));
  assert.equal(normalise(H.BEAR_WIDGET).count, true);
  assert.equal(normalise(H.MILK_WIDGET).count, false);
});
