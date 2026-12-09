// Independent checks of "Starting a Small Business", lessons 1 to 3 (what a business is, customers, unit cost).
//
// 1. Structure: the lesson ids are the ones in course.js, each lesson has the shape the authoring rules
//    ask for, and every graded step comes after a teaching screen that defines the words it uses.
// 2. A second, separately typed table of the real-world facts (each with its source) is compared with the
//    tables in content/courses/business/helpers-offer.js, and the invented running examples are re-derived
//    here by another route (whole cents and loops, not the helper's formulas).
// 3. Every generated question is re-solved from its own wording: the numbers are parsed out of the text the
//    learner sees and the answer is worked out again here.
// 4. Every interact step is fed the states its controls can reach and must accept exactly those that
//    satisfy the instruction, as worked out here.
// 5. Care: the standard note, no request for the learner's own figures, no named company or product, no
//    recommendation, every real-world figure in a lesson traced to the fact table.
// 6. The logic of the unit-cost widget.
//
//   node --test tests/business-offer.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { parseNumber } from '../src/core/mathexpr.js';
import course from '../content/courses/business/course.js';
import * as H from '../content/courses/business/helpers-offer.js';
import { batchFacts, periodFacts, tileGrid, amount, niceTop, examples } from '../src/widgets/unit-cost.js';

const SEEDS = 200;
const LESSONS = ['what-a-business-is', 'customers', 'unit-cost'];
/** Every generated step of the three lessons. Each is re-derived by a test below; the last test keeps the list complete. */
const GENERATED = {
  'what-a-business-is': ['profit-calc', 'which-more'],
  customers: ['past-future'],
  'unit-cost': ['per-calc', 'list-fill', 'good-unit', 'time-calc'],
};
const tested = new Set();

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/business/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'business', id);
}

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const number = (s) => Number(String(s).replace(/,/g, ''));
const grab = (re, text, msg) => { const m = re.exec(text); assert.ok(m, `${msg || 'pattern'} ${re} not found in: ${text}`); return m.slice(1); };
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} expected ${b}, got ${a}`);
/** Every amount of money written in a piece of lesson text ("\$1,234.50"), in order. */
const dollars = (text) => [...String(text).matchAll(/\\\$([\d,]+(?:\.\d+)?)/g)].map((m) => number(m[1]));
/** n lots of v, by adding. */
const lots = (n, v) => { let t = 0; for (let k = 0; k < n; k++) t += v; return t; };
/** A whole number of cents c with c × n = the pack price: the cost of one, found by trying. */
const centsEach = (packDollars, n) => {
  const hits = [];
  for (let c = 1; c <= packDollars * 100; c++) if (c * n === packDollars * 100) hits.push(c);
  assert.equal(hits.length, 1, `${packDollars} dollars for ${n} is a whole number of cents each`);
  return hits[0];
};

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'expr', 'mode', 'kind', 'src', 'group', 'tone', 'template']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  if (step.template) out.push(step.template.replace(/\[\[[^\]]*\]\]/g, '…'));
  return out;
}

/** Run a generated step with many seeds and hand each concrete step (and the generator's raw output) to `verify`. */
function eachVariant(lesson, id, verify, n = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < n; k++) {
    const seed = 7001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    const made = step.gen(makeRng(seed));
    const text = flat(s.text);
    texts.add(text + (s.items ? JSON.stringify(s.items.map((i) => i.text)) : ''));
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object|Infinity/.test(str), `stray value in: ${str}`);
      if (s.type === 'numeric') {
        const all = [s.answer, ...(s.wrong || []).map((w) => Number(w[0]))];
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          assert.ok(Math.abs(all[i] - all[j]) > 1e-9, `answer and slips must differ: ${all.join(', ')}`);
        }
      }
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, 'exactly one correct option');
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, 'no duplicate options');
      }
      assert.ok((s.explain || '').length > 20, 'has an explanation');
      verify(s, text, made);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  assert.ok(texts.size >= 3, `${lesson}/${id} has at least three variants (${texts.size})`);
  return texts.size;
}
/** The explanation quotes this amount of money. */
const quotes = (s, v) => assert.ok(dollars(s.explain).some((x) => Math.abs(x - v) < 0.006), `the explanation states ${v}: ${flat(s.explain)}`);
const blank = (s, i) => { const b = s.blanks[i]; assert.ok(b && b.numeric && b.numbers.length === 1, `blank ${i} is one number`); return b.numbers[0]; };

const allText = (lesson) => {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (let k = 0; k < (step.gen ? 40 : 1); k++) out.push(...visible(resolveStep(step, makeRng(100 + k), step.id)).map((t) => ({ step, t })));
  }
  for (const t of lessons[lesson].recap) out.push({ step: { id: 'recap' }, t });
  if (lessons[lesson].next) out.push({ step: { id: 'next' }, t: lessons[lesson].next });
  return out;
};
const textOf = (lesson, id) => visible(resolveStep(raw(lesson, id), makeRng(1), id)).join('\n');

/* -------------------------------------------------------- 1. structure */

const asks = (s) => s.type !== 'info';
const graded = (s) => asks(s) && s.type !== 'reflect' && s.mode !== 'predict' && s.graded !== false;

test('the lessons are the first three of the course outline, in order', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(0, 3), LESSONS);
  for (const id of LESSONS) assert.equal(lessons[id].id, id);
});

test('lesson shape: length, hands-on steps, review, recap and what comes next', () => {
  const picking = new Set(['choice', 'multi']);
  for (const id of LESSONS) {
    const all = lessons[id].steps;
    assert.ok(all.length >= 12 && all.length <= 18, `${id}: ${all.length} steps`);
    assert.equal(new Set(all.map((s) => s.id)).size, all.length, `${id}: step ids are unique`);
    for (let i = 2; i < all.length; i++) assert.ok(!(all[i].type === 'info' && all[i - 1].type === 'info' && all[i - 2].type === 'info'), `${id}: three information screens in a row at ${all[i].id}`);
    const doing = all.filter((s) => asks(s) && !picking.has(s.type)).length;
    assert.ok(doing >= 2, `${id}: ${doing} steps where the learner does more than pick an option`);
    const review = all.filter((s) => s.review).length;
    assert.ok(review >= 2 && review <= 4, `${id}: ${review} review steps`);
    for (const s of all.filter((x) => x.review)) assert.ok(graded(s), `${id}/${s.id}: a review step is graded`);
    assert.ok(all.filter((s) => s.type === 'choice').length <= 5, `${id}: at most five choice steps`);
    const last = all[all.length - 1];
    assert.ok(last.type === 'reflect' || graded(last), `${id}: ends with a reflection or a check`);
    assert.ok(lessons[id].recap.length >= 3 && lessons[id].recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    assert.ok(lessons[id].next && /^Next: /.test(lessons[id].next), `${id}: says what comes next`);
    assert.ok(all.filter((s) => s.mode === 'predict').length >= 1, `${id}: opens a question with a prediction`);
  }
  assert.deepEqual(LESSONS.map((id) => lessons[id].steps.length), [15, 17, 16]);
  // the last of these lessons hands over to price and margin, by what it is about
  assert.match(lessons['unit-cost'].next, /gap/);
  assert.match(lessons['what-a-business-is'].next, /Who is it for/);
  assert.match(lessons.customers.next, /cost/);
});

// For each graded step: the words it relies on, each of which an earlier teaching screen of the same lesson
// must define (in bold).
const TERMS = {
  'what-a-business-is': {
    'four-mei': ['offer', 'customer', 'cost', 'price'], 'product-service': ['product', 'service'],
    'profit-calc': ['revenue', 'costs', 'profit', 'loss'], 'which-more': ['revenue', 'profit'], volume: ['loss', 'business'],
    'scale-check': ['closing is not always failing.'], map: ['who is it for?', 'what does one cost?', 'what does one earn?', 'will the money last?', 'how do more people find it?'],
  },
  customers: {
    'segment-sort': ['segment'], 'no-competition': ['alternative'], 'user-payer': [], 'past-future': ['past', 'future'],
    unlead: ['leading question'], 'evidence-order': ['kind words.', 'facts about the past.', 'a commitment.', 'coming back.'], survey: ['who?', 'how many?'],
  },
  'unit-cost': {
    'per-calc': ['unit', 'per'], 'list-fill': ['unit', 'per', 'card fee'], 'yield-goal': ['yield', 'good'], 'good-unit': ['yield', 'good'],
    'sort-costs': ['variable', 'fixed', 'one-off start-up'], 'time-calc': [], 'free-time': ['one-off start-up'], mixed: ['variable', 'fixed', 'one-off start-up', 'card fee'],
  },
};

test('teach before you ask: every graded step follows a teaching screen that defines its words', () => {
  for (const id of LESSONS) {
    const all = lessons[id].steps;
    assert.ok(!graded(all[0]), `${id}: does not open with a graded question`);
    const bold = new Set();
    let taught = false;
    for (const s of all) {
      if (graded(s)) {
        assert.ok(taught, `${id}/${s.id}: a teaching screen comes first`);
        assert.ok(s.id in TERMS[id], `${id}/${s.id}: its words are listed in TERMS`);
        for (const term of TERMS[id][s.id]) assert.ok(bold.has(term), `${id}/${s.id}: "${term}" is defined on an earlier teaching screen`);
      }
      if (s.type === 'info') {
        taught = true;
        for (const m of s.text.matchAll(/\*\*([^*]+)\*\*/g)) bold.add(m[1].toLowerCase());
      }
    }
    // each teaching screen is followed, within two steps, by something to do
    all.forEach((s, i) => { if (s.type === 'info') assert.ok(all.slice(i + 1, i + 3).some(asks), `${id}/${s.id} is followed by a question`); });
  }
  // the graded steps that rest on a worked example come straight after it
  const after = (lesson, step, teach) => { const ids = lessons[lesson].steps.map((s) => s.id); assert.ok(ids.indexOf(teach) >= 0 && ids.indexOf(teach) < ids.indexOf(step), `${lesson}: ${teach} before ${step}`); };
  after('what-a-business-is', 'profit-calc', 'teach-profit');
  after('unit-cost', 'per-calc', 'teach-unit-per');
  after('unit-cost', 'list-fill', 'teach-list');
  after('unit-cost', 'good-unit', 'teach-yield');
  after('unit-cost', 'time-calc', 'teach-time');
  for (const [l, s] of [['what-a-business-is', 'teach-profit'], ['unit-cost', 'teach-unit-per'], ['unit-cost', 'teach-yield'], ['unit-cost', 'teach-time']]) assert.match(raw(l, s).text, /:::example /, `${l}/${s} holds a worked example`);
});

test('choices have one right answer; matches, buckets and orders are well formed', () => {
  for (const id of LESSONS) {
    for (const step of lessons[id].steps) {
      const s = resolveStep(step, makeRng(5), step.id);
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, `${id}/${s.id}: one correct option`);
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, `${id}/${s.id}: no duplicate options`);
        if (!step.gen) for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${id}/${s.id}: "${o.text}" says why it is wrong`);
      }
      if (s.type === 'multi') {
        assert.ok(s.options.some((o) => o.correct) && s.options.some((o) => !o.correct), `${id}/${s.id}`);
        for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${id}/${s.id}: "${o.text}" says why`);
      }
      if (s.type === 'match') {
        assert.equal(new Set(s.pairs.map((p) => p[1])).size, s.pairs.length, `${id}/${s.id}: right-hand items are distinct`);
        assert.equal(new Set(s.pairs.map((p) => p[0])).size, s.pairs.length, `${id}/${s.id}: left-hand items are distinct`);
      }
      if (s.type === 'bucket') {
        for (const it of s.items) assert.ok(Number.isInteger(it.bucket) && it.bucket >= 0 && it.bucket < s.buckets.length && it.why && it.why.length > 20, `${id}/${s.id}: ${it.text}`);
        for (let b = 0; b < s.buckets.length; b++) assert.ok(s.items.filter((it) => it.bucket === b).length >= 2, `${id}/${s.id}: bucket ${b} has items`);
      }
      if (graded(step)) assert.ok((s.explain || '').length > 20, `${id}/${s.id} has an explanation`);
      if (s.type === 'reflect') assert.ok((s.model || '').length > 40, `${id}/${s.id} has a model answer`);
    }
  }
  // the order step: weakest to strongest, by what the answer costs the person who gives it
  const rank = (t) => (/comes back/.test(t) ? 4 : /pays for one|orders one in advance/.test(t) ? 3 : /what she bought|what she paid/.test(t) ? 2 : /Great idea/.test(t) ? 1 : 0);
  assert.deepEqual(raw('customers', 'evidence-order').items.map(rank), [1, 2, 3, 4]);
  for (const id of LESSONS) for (const s of lessons[id].steps) if (s.type === 'order') assert.equal(`${id}/${s.id}`, 'customers/evidence-order', 'every order step is checked here');
  // the two sorting tasks of lessons 1 and 3, by the test's own rule
  for (const it of raw('what-a-business-is', 'product-service').items) {
    const thing = /\b(jar|T-shirt|loaf|bicycle)\b/.test(it.text) && !/\b(Mending|tutoring|haircut|Cleaning)\b/.test(it.text);
    assert.equal(it.bucket, thing ? 0 : 1, it.text);
  }
  for (const it of raw('unit-cost', 'sort-costs').items) {
    const kind = /\b(each|every)\b/.test(it.text) && !/month/.test(it.text) ? 0 : /month/.test(it.text) ? 1 : /\b(Buying|bought)\b/.test(it.text) ? 2 : -1;
    assert.equal(it.bucket, kind, it.text);
  }
});

/* ------------------------------------------------------ 2. double entry */

// Typed in from the sources, independently of helpers-offer.js.
const FACTS = {
  // UK government, "Business population estimates for the UK and regions 2026" (5 November 2026)
  uk: { year: 2026, businessesMillion: 5.6, noEmployeesMillion: 4.1, pct: 74 },
  // US Small Business Administration, Office of Advocacy, FAQ of February 2026 (data for 2022)
  us: { year: 2022, businesses: 36207130, noEmployees: 29811495, pct: 82.3 },
  // US Bureau of Labor Statistics, Business Employment Dynamics, table 7: opened in the year to March 2021
  bls: { opened: 839297, oneYearPct: 79.1, fiveYearPct: 47.2, cohort: 2021, read: 2026 },
  // Office for National Statistics, "Business demography, UK: 2025" (19 November 2026)
  ons: { born: 2020, fiveYearPct: 37.6, year: 2025 },
  // Headd, Small Business Economics 21 (2003): 51-61
  headd: { year: 2003, share: 'about a third' },
  // Murphy, Allen, Stevens, Weatherhead, Environmental and Resource Economics 30 (2005): 313-325
  murphy: { year: 2005, studies: 28, observations: 83, median: 1.35 },
};
const FACT_YEARS = new Set([2026, 2022, 2021, 2020, 2025, 2003, 2005]);

test('the helper\'s tables of real-world facts agree with an independent table', () => {
  const N = H.NO_EMPLOYEES;
  assert.deepEqual([N.uk.year, N.uk.businessesMillion, N.uk.per100], [FACTS.uk.year, FACTS.uk.businessesMillion, FACTS.uk.pct]);
  near((FACTS.uk.noEmployeesMillion / FACTS.uk.businessesMillion) * 100, FACTS.uk.pct, 1.5, '4.1 of 5.6 million is about 74 in 100');
  assert.deepEqual([N.us.year, N.us.exact], [FACTS.us.year, FACTS.us.pct]);
  near((FACTS.us.noEmployees / FACTS.us.businesses) * 100, FACTS.us.pct, 0.05, 'the US share');
  assert.equal(N.us.per100, Math.round(FACTS.us.pct));
  assert.equal(N.us.businessesMillion, Math.round(FACTS.us.businesses / 1e5) / 10);
  const S = H.SURVIVAL;
  assert.deepEqual([S.us.oneYearExact, S.us.fiveYearsExact], [FACTS.bls.oneYearPct, FACTS.bls.fiveYearPct]);
  assert.deepEqual([S.us.oneYear, S.us.fiveYears], [Math.round(FACTS.bls.oneYearPct), Math.round(FACTS.bls.fiveYearPct)]);
  assert.ok(S.us.opened.includes(String(FACTS.bls.cohort)) && S.us.checked.includes(String(FACTS.bls.read)));
  assert.equal(FACTS.bls.read - FACTS.bls.cohort, 5, 'five years on');
  assert.deepEqual([S.uk.born, S.uk.fiveYearsExact, S.uk.fiveYears, S.uk.checked], [FACTS.ons.born, FACTS.ons.fiveYearPct, Math.round(FACTS.ons.fiveYearPct), FACTS.ons.year]);
  assert.equal(FACTS.ons.year - FACTS.ons.born, 5);
  assert.ok(S.us.fiveYears < 50 && S.uk.fiveYears < 50, '"fewer than half" holds in both counts');
  assert.deepEqual([H.CLOSURE.year, H.CLOSURE.share], [FACTS.headd.year, FACTS.headd.share]);
  assert.deepEqual([H.SAY_PAY.year, H.SAY_PAY.studies, H.SAY_PAY.comparisons, H.SAY_PAY.medianRatio], [FACTS.murphy.year, FACTS.murphy.studies, FACTS.murphy.observations, FACTS.murphy.median]);
  // every table names a source or an author, a country where it is a count of one country, and a year
  for (const row of [N.uk, N.us, S.us, S.uk]) assert.ok(row.country && row.source && row.source.length > 15, JSON.stringify(row));
  assert.ok(H.CLOSURE.author && H.CLOSURE.country && H.SAY_PAY.authors);
});

test('real figures appear in the lessons as the table has them, with the source beside them', () => {
  const hook = raw('what-a-business-is', 'hook');
  assert.equal(hook.answer, FACTS.uk.pct);
  assert.ok(hook.mode === 'predict' && hook.text.includes('5.6 million') && hook.text.includes('2026') && hook.text.includes('United Kingdom'));
  assert.ok(hook.explain.includes('Business Population Estimates 2026') && hook.explain.includes('82 out of every 100') && hook.explain.includes('Small Business Administration') && hook.explain.includes('2022'));
  const surv = raw('what-a-business-is', 'survival');
  assert.deepEqual(surv.solution.values, [[79, 47]]);
  assert.ok(surv.text.includes('United States') && surv.text.includes('March 2021') && /have employees/.test(surv.text), 'says what is counted, where and when');
  assert.ok(surv.explain.includes('Bureau of Labor Statistics') && surv.explain.includes('Office for National Statistics') && /about 38 of every 100/.test(surv.explain) && surv.explain.includes('2020') && surv.explain.includes('2025'));
  const scale = raw('what-a-business-is', 'teach-scale').text;
  assert.ok(scale.includes('about a third') && scale.includes('Headd, 2003') && scale.includes('United States'));
  assert.match(scale, /not a forecast/);
  const pay = raw('customers', 'hook');
  assert.equal(pay.answer, FACTS.murphy.median);
  assert.ok(pay.explain.includes('28') && pay.explain.includes('Murphy') && pay.explain.includes('2005'));
  // a real figure is never the answer of a graded step
  for (const s of [hook, surv, pay]) assert.ok(!graded(s), `${s.id} is a prediction, not a graded question`);
  // every year named in the lessons is a year of the fact table, and lesson 3 has no real-world figures at all
  for (const id of LESSONS) for (const { step, t } of allText(id)) {
    for (const m of t.matchAll(/\b(19|20)\d\d\b/g)) assert.ok(FACT_YEARS.has(Number(m[0])), `${id}/${step.id}: the year ${m[0]} is not in the fact table: ${t}`);
    if (/\b(United States|United Kingdom|UK|US)\b/.test(t)) assert.ok(id === 'what-a-business-is' && ['hook', 'survival', 'teach-scale', 'recap'].includes(step.id), `${id}/${step.id} names a country: ${t}`);
    if (/out of every 100|of every 100/.test(t)) assert.ok(['hook', 'survival'].includes(step.id), `${id}/${step.id} quotes a share: ${t}`);
  }
});

// The invented running example, typed here from the lesson's story, in grams and cents.
const JAR = { kgBought: 15, ingredientsCents: 6000, jarGrams: 250, sauceKg: 12, lost: 3, boxOf: 50, boxCents: 4000, rollOf: 100, rollCents: 2000, cardFeeCents: 10, priceCents: 600, fixedCents: [24000, 4000, 2000] };

test('Amara\'s jar is re-derived in whole cents, and agrees with the helper and the lesson text', () => {
  const A = H.AMARA;
  const planned = (JAR.kgBought * 1000) / JAR.jarGrams;
  const filled = (JAR.sauceKg * 1000) / JAR.jarGrams;
  const good = filled - JAR.lost;
  const jarEach = centsEach(JAR.boxCents / 100, JAR.boxOf);
  const labelEach = centsEach(JAR.rollCents / 100, JAR.rollOf);
  const batch = JAR.ingredientsCents + lots(filled, jarEach + labelEach);
  assert.deepEqual([planned, filled, good], [60, 48, 45]);
  assert.deepEqual([A.planned, A.filled, A.lost, A.good], [planned, filled, JAR.lost, good]);
  assert.deepEqual([jarEach, labelEach], [80, 20]);
  near(A.jarEach * 100, jarEach); near(A.labelEach * 100, labelEach); near(A.packEach * 100, 100);
  near(A.paperIngredients * 100, JAR.ingredientsCents / planned);
  near(A.paperUnit * 100, JAR.ingredientsCents / planned + jarEach + labelEach + JAR.cardFeeCents);
  assert.equal(batch, 10800);
  near(A.batchCost * 100, batch);
  // the cost of one good jar: the number of cents that, 45 times over, makes the batch
  assert.equal(lots(good, 240), batch);
  assert.equal(lots(filled, 225), batch);
  near(A.perGood * 100, 240); near(A.perFilled * 100, 225);
  near(A.unitCost * 100, 240 + JAR.cardFeeCents);
  near(A.price * 100, JAR.priceCents);
  near(A.fixedMonth * 100, JAR.fixedCents.reduce((t, c) => t + c, 0));
  assert.deepEqual(A.fixed.map((f) => f.cost * 100), JAR.fixedCents);
  assert.equal(A.pitchPerSaturday * 4, A.fixed[0].cost);
  assert.equal(A.lostJars.length, 3);

  // the hook, the worked examples and the screens that quote them
  const hook = raw('unit-cost', 'hook');
  near(hook.answer, 2.5);
  assert.ok(hook.answer > hook.min && hook.answer < hook.max && Math.abs((hook.answer - hook.min) / hook.step - Math.round((hook.answer - hook.min) / hook.step)) < 1e-9, 'the answer is a stop of the slider');
  assert.ok(flat(hook.text).includes('15 kg') && flat(hook.text).includes('250 g') && flat(hook.text).includes('four jars to the kilogram') && flat(hook.text).includes('60 jars'));
  assert.equal(1000 / JAR.jarGrams, 4);
  assert.ok(hook.explain.includes('\\$2.50') && hook.explain.includes('\\$1.50'));
  const per = flat(raw('unit-cost', 'teach-unit-per').text);
  for (const bit of ['\\$60 ÷ 60 = **\\$1.00**', '4,000 ÷ 50 = **80 cents**', '2,000 cents ÷ 100 = **20 cents**', '80 cents is written \\$0.80', '150 cents is \\$1.50']) assert.ok(per.includes(bit), `teach-unit-per: ${bit}`);
  const list = flat(raw('unit-cost', 'teach-list').text);
  assert.deepEqual(dollars(list).slice(0, 5), [1, 0.8, 0.2, 0.1, 2.1]);
  near(100 + 80 + 20 + 10, 210);
  assert.ok(100 < 210 / 2, '"less than half" of the paper cost is ingredients');
  assert.ok(list.includes('10 cents of a \\$6 sale'));
  const yieldText = flat(raw('unit-cost', 'teach-yield').text);
  for (const bit of ['\\$60 of ingredients + 48 jars, lids and labels at \\$1.00 = **\\$108**', '\\$108 ÷ 48 = \\$2.25', '10,800 ÷ 48 = 225', '\\$108 ÷ 45 = **\\$2.40**', '10,800 ÷ 45 = 240', '**\\$2.50**']) assert.ok(yieldText.includes(bit), `teach-yield: ${bit}`);
  assert.ok(flat(raw('unit-cost', 'yield-explore').explain).includes('**\\$2.40**') && flat(raw('unit-cost', 'yield-explore').explain).includes('On paper it was \\$2.00'));
  assert.ok(flat(raw('unit-cost', 'kinds-explore').text).includes('\\$240') && flat(raw('unit-cost', 'kinds-explore').explain).includes('\\$300'));
  assert.ok(flat(raw('unit-cost', 'mixed').text).includes('\\$2.50'));
  assert.ok(lessons['unit-cost'].next.includes('\\$2.50') && lessons['unit-cost'].next.includes('\\$6'));

  // Tomás's service and Mei's lesson
  const time = flat(raw('unit-cost', 'teach-time').text);
  assert.deepEqual([H.TOMAS.parts, H.TOMAS.hours, H.TOMAS.hourly], [8, 2, 15]);
  for (const bit of ['2 hours × \\$15 = \\$30', '\\$8 + \\$30 = **\\$38**', 'he charges \\$25', 'he made \\$17']) assert.ok(time.includes(bit), `teach-time: ${bit}`);
  assert.equal(8 + lots(2, 15), 38); assert.equal(25 - 8, 17); assert.ok(25 < 38);
  assert.ok(flat(raw('what-a-business-is', 'four-mei').pairs.map((p) => p[1]).join(' ')).includes('\\$25'), 'Mei charges 25 dollars a lesson');
  assert.ok(flat(raw('what-a-business-is', 'teach-four').text).includes('\\$6 a jar'));
});

test('lesson 1: the two Saturdays and the phone cases are re-derived', () => {
  const S = H.SATURDAYS;
  const jarCents = 250;   // what a jar costs Amara to make and sell (lesson 3)
  for (const day of [S.good, S.wet]) assert.equal(day.jarCosts * 100, lots(day.jars, jarCents));
  const t = flat(raw('what-a-business-is', 'teach-profit').text);
  for (const bit of ['40 × \\$6 = **\\$240**', '\\$100 + \\$60 = **\\$160**', '\\$240 − \\$160 = **\\$80**', '10 × \\$6 = **\\$60**', '\\$25 + \\$60 = **\\$85**', '**loss** of \\$25']) assert.ok(t.includes(bit), `teach-profit: ${bit}`);
  assert.equal(lots(40, 6) - (100 + 60), 80);
  assert.equal(lots(10, 6) - (25 + 60), -25);
  assert.equal(S.good.pitch, H.AMARA.pitchPerSaturday);
  const v = raw('what-a-business-is', 'volume');
  const [cost, price] = dollars(v.text);
  assert.deepEqual([cost, price], [9, 8]);
  assert.match(flat(v.options.find((o) => o.correct).text), /loses \\\$1/);
  assert.equal(price - cost, -1);
  for (const bit of ['\\$1,600', '\\$1,800', 'loss of \\$200']) assert.ok(flat(v.explain).includes(bit), bit);
  assert.equal(lots(200, 8) - lots(200, 9), -200);
});

test('the same cast and the same numbers as the other parts of the course', async () => {
  // The later lessons keep their own copies of the cast. Where those helpers are present, they must agree.
  const A = H.AMARA;
  let numbers = null; let growing = null;
  try { numbers = await import('../content/courses/business/helpers-numbers.js'); } catch { /* not written yet */ }
  try { growing = await import('../content/courses/business/helpers-growing.js'); } catch { /* not written yet */ }
  if (numbers && numbers.AMARA) {
    const B = numbers.AMARA;
    near(B.price, A.price); near(B.makeCost, A.perGood); near(B.cardFee, A.cardFee); near(B.unitCost, A.unitCost); near(B.fixedMonth, A.fixedMonth);
    assert.deepEqual(B.fixed, A.fixed.map((f) => [f.label, f.cost]));
  }
  if (numbers && numbers.TOMAS) assert.equal(numbers.TOMAS.hourly, H.TOMAS.hourly);
  if (numbers && numbers.MEI) { assert.equal(numbers.MEI.price, 25); assert.equal(numbers.MEI.hoursPerLesson, 2); }
  if (growing && growing.AMARA_DECEMBER) { near(growing.AMARA_DECEMBER.price, A.price); near(growing.AMARA_DECEMBER.unitCost, A.perGood); }
  // Priya's shirt: lesson 3 lists a blank shirt, ink, and a bag with postage; lesson 4 splits the same 12 dollars
  // into "shirt and ink" and "postage and a postal bag". The two splits must be one split.
  if (numbers && numbers.PRIYA) {
    const L = H.LISTS.find((l) => l.who === 'Priya');
    assert.equal(L.packs.length, 1); assert.ok(L.others.every(([, cents]) => cents.length === 1));
    const shirt = (L.packs[0][1] * 100) / L.packs[0][0];
    const ink = L.others.find(([label]) => /ink/.test(label))[1][0];
    const post = L.others.find(([label]) => /postage/.test(label))[1][0];
    assert.equal(shirt + ink, numbers.PRIYA.make * 100, 'blank shirt and ink');
    assert.equal(post, numbers.PRIYA.post * 100, 'postage and a postal bag');
  }
  assert.deepEqual(Object.keys(H.CAST), ['amara', 'tomas', 'mei', 'cart', 'priya']);
  assert.deepEqual(Object.values(H.CAST).map((c) => c.name), ['Amara', 'Tomás', 'Mei', 'Kofi and Lena', 'Priya']);
});

/* --------------------------------------------------- 3. generated steps */

test('what-a-business-is: generated steps', () => {
  const seen = { profit: 0, loss: 0 };
  eachVariant('what-a-business-is', 'profit-calc', (s, text) => {
    const [n] = grab(/\*\*(\d+) [A-Za-z-]+\*\*/, text, 'how many were sold').map(Number);
    const [price, first, second] = dollars(text);
    assert.equal(dollars(text).length, 3);
    const revenue = lots(n, price);
    const costs = first + second;
    assert.ok(first > 0 && second > 0 && revenue !== costs, 'two real cost lines, and never break-even');
    assert.equal(blank(s, 0), revenue);
    assert.equal(blank(s, 1), costs);
    const word = revenue > costs ? 'profit' : 'loss';
    assert.deepEqual([s.blanks[2].kind, s.blanks[2].answer, s.blanks[2].options], ['select', word, ['profit', 'loss']]);
    assert.equal(blank(s, 3), Math.abs(revenue - costs));
    assert.ok(blank(s, 3) > 0, 'the last blank is never negative');
    quotes(s, revenue); quotes(s, costs); quotes(s, Math.abs(revenue - costs));
    assert.ok(flat(s.explain).includes(`**${word}**`));
    assert.ok(!/Amara/.test(text), 'not the worked example again');
    seen[word]++;
  });
  assert.ok(seen.profit >= 30 && seen.loss >= 30, `profits and losses both come up (${seen.profit}, ${seen.loss})`);

  const first = { big: 0, small: 0 };
  eachVariant('what-a-business-is', 'which-more', (s) => {
    const rows = [...s.text.matchAll(/\| ([A-Z][^|]+?) \| \\\$([\d,]+) \| \\\$([\d,]+) \|/g)].map((m) => ({ name: m[1], revenue: number(m[2]), costs: number(m[3]) }));
    assert.equal(rows.length, 2);
    for (const row of rows) { row.profit = row.revenue - row.costs; assert.ok(row.profit > 0, 'both made a profit'); }
    const [a, b] = rows;
    assert.notEqual(a.profit, b.profit);
    const winner = a.profit > b.profit ? a : b;
    const loser = winner === a ? b : a;
    assert.ok(loser.revenue > winner.revenue, 'the busier one made less: the tempting answer is there');
    assert.deepEqual(s.options.map((o) => o.text), [a.name, b.name, 'They made the same profit']);
    assert.equal(s.options.find((o) => o.correct).text, winner.name);
    assert.ok(s.options.find((o) => o.text === loser.name).why.includes('revenue is not profit'));
    quotes(s, winner.profit); quotes(s, loser.profit);
    first[rows[0] === winner ? 'small' : 'big']++;
  });
  assert.ok(first.big >= 40 && first.small >= 40, 'the right answer is not always in the same row');
});

test('customers: generated step', () => {
  // The test's own rule: a question about the past says what somebody did, and makes no prediction.
  const isPast = (q) => /\b(did|happened|have you already)\b/i.test(q) && !/\b(would|will)\b/i.test(q);
  const used = new Set();
  eachVariant('customers', 'past-future', (s) => {
    assert.deepEqual(s.buckets, ['Asks what they did', 'Asks for a prediction or a compliment']);
    assert.equal(s.items.length, 6);
    assert.equal(new Set(s.items.map((i) => i.text)).size, 6, 'six different questions');
    for (const it of s.items) {
      assert.equal(it.bucket, isPast(it.text) ? 0 : 1, it.text);
      assert.ok(it.why && it.why.length > 30, `a reason for ${it.text}`);
      used.add(it.text);
    }
    assert.equal(s.items.filter((i) => i.bucket === 0).length, 3, 'three of each kind');
  });
  assert.equal(used.size, H.QUESTIONS.length, 'every question of the pool is used');
  assert.equal(H.QUESTIONS.filter((q) => q.past).length, 8);
  for (const q of H.QUESTIONS) {
    assert.equal(!!q.past, isPast(q.text), q.text);
    if (q.lead) assert.ok(!q.past && /would you not|Is this not/.test(q.text), `${q.text} is a leading question`);
  }
  // each kind of question in the pool appears, as an example, on the teaching screen before the step
  const taught = flat(raw('customers', 'teach-say-do').text);
  for (const bit of ['"Would you buy this?"', '"When did you last buy one?"', '"What did it cost you?"', '"Do you like it?"']) assert.ok(taught.includes(bit), bit);
});

test('unit-cost: generated steps', () => {
  eachVariant('unit-cost', 'per-calc', (s, text) => {
    const [n] = grab(/\*\*(\d+) [a-z ]+\*\*/, text, 'how many in the pack').map(Number);
    const [pack] = dollars(text);
    assert.equal(dollars(text).length, 1);
    const each = centsEach(pack, n);
    assert.equal(s.answer, each);
    assert.ok(each >= 2 && each < 100, 'a whole number of cents under a dollar');
    assert.equal(s.unit, 'cents');
    assert.match(text, /Give your answer in cents/);
    assert.match(text, /buys? a /);
    assert.equal(/ and /.test(text.split(' buy')[0]), / buy a /.test(text), 'the verb agrees with its subject');
    assert.ok(s.wrong.some((w) => Math.abs(w[0] - each / 100) < 1e-9), 'the answer in dollars is a listed slip');
    assert.ok(flat(s.explain).includes(`**${each} cents**`));
    assert.ok(!(n === 50 && pack === 40) && !(n === 100 && pack === 20) && !(n === 60 && pack === 60), 'not a sum of the worked example');
  });

  eachVariant('unit-cost', 'list-fill', (s) => {
    const lines = s.text.split('\n').filter((l) => l.startsWith('- '));
    assert.equal(lines.length, 3, 'a list of three lines');
    const [n, pack] = grab(/\*\*(\d+)[^*]*\*\*[^*]* for \*\*\\\$([\d,]+)\*\*/, lines[0], 'the line bought in bulk').map(number);
    const main = centsEach(pack, n);
    const rest = lines.slice(1).map((l) => {
      const c = /: (\d+) cents$/.exec(l);
      const d = /: \\\$(\d+(?:\.\d\d)?)$/.exec(l);
      assert.ok(c || d, `an amount at the end of: ${l}`);
      if (c) assert.ok(Number(c[1]) < 100, 'cents are used under a dollar only');
      return c ? Number(c[1]) : Math.round(Number(d[1]) * 100);
    });
    const total = main + rest.reduce((t, c) => t + c, 0);
    near(blank(s, 0) * 100, main, 1e-6);
    near(blank(s, 1) * 100, total, 1e-6);
    for (const b of s.blanks) assert.match(b.answers[0], /^\d+(\.\d\d)?$/, 'an answer is whole dollars or has two decimal places');
    assert.match(flat(s.text), /Write amounts in dollars: 60 cents is 0\.60/);
    quotes(s, main / 100); quotes(s, total / 100); quotes(s, (total - main) / 100);
    assert.ok(!/Amara/.test(s.text));
    if (/Priya/.test(s.text)) assert.equal(total, 1200, 'Priya\'s shirt costs the 12 dollars used later in the course');
  });

  const answers = new Set();
  eachVariant('unit-cost', 'good-unit', (s, text, made) => {
    const [units] = grab(/batch of \*\*(\d+) /, text, 'units made').map(Number);
    const [lost] = grab(/Then \*\*(\d+)\*\* /, text, 'units lost').map(Number);
    const [batch] = dollars(text);
    assert.equal(dollars(text).length, 1);
    const good = units - lost;
    assert.ok(lost >= 1 && good >= 10);
    const each = centsEach(batch, good);
    near(s.answer * 100, each, 1e-9);
    assert.equal(lots(good, each), batch * 100, 'the good units, at that cost, pay for the whole batch');
    assert.equal(s.display, (each / 100).toFixed(2));
    assert.match(s.prefix, /\$/);
    const naive = batch / units;
    assert.ok(Math.abs(naive - s.answer) > 0.05, 'dividing by all the units gives a visibly different answer');
    assert.match(made.feedback(naive), /divides by all/);
    assert.match(made.feedback(Math.round(naive * 100) / 100), /divides by all/);
    assert.equal(made.feedback(s.answer), null);
    assert.ok(s.wrong.some((w) => w[0] === each), 'the answer in cents is a listed slip');
    quotes(s, batch); quotes(s, each / 100);
    assert.ok(!(units === 48 && lost === 3), 'not the worked example again');
    answers.add(each);
  });
  assert.deepEqual([...answers].sort((a, b) => a - b), [150, 200, 250, 300]);
  for (const [made, lost, each] of H.BATCH_NUMBERS) {
    assert.ok([10, 20, 25, 40, 50].includes(made - lost), `${made} − ${lost} is an easy divisor`);
    assert.equal(((made - lost) * each) % 100, 0, 'the batch costs a whole number of dollars');
  }

  eachVariant('unit-cost', 'time-calc', (s, text) => {
    const [materials, rate] = dollars(text);
    assert.equal(dollars(text).length, 2);
    const [hours] = grab(/takes (\d+) hours? of/, text, 'the hours').map(Number);
    assert.match(text, hours === 1 ? /takes 1 hour of/ : /takes \d+ hours of/);
    const time = lots(hours, rate);
    assert.equal(blank(s, 0), materials);
    assert.equal(blank(s, 1), materials + time);
    assert.ok(time > materials, 'the time is the bigger cost');
    assert.ok(rate !== 15, 'not the rate of the worked example');
    assert.match(text, /(He counts an hour of his time|She counts an hour of her time)/);
    assert.match(text, /what (he|she) could earn working for someone else/);
    quotes(s, time); quotes(s, materials + time);
  });
});

/* ----------------------------------------------------- 4. interact steps */

test('interact steps accept exactly the states that satisfy the instruction', () => {
  // lesson 3: set the batch to what happened
  const explore = raw('unit-cost', 'yield-explore');
  const spec = explore.widget;
  assert.deepEqual([spec.type, spec.made, spec.lost, spec.madeRange, spec.lostMax, spec.planned], ['unit-cost', 60, 0, [44, 60], 6, 60]);
  let ok = 0;
  for (let made = spec.madeRange[0]; made <= spec.madeRange[1]; made++) for (let lost = 0; lost <= spec.lostMax; lost++) {
    const state = { mode: 'batch', made, lost, ...batchFacts({ ...spec, made, lost }) };
    const res = explore.check(state);
    const right = made === 48 && lost === 3;
    assert.equal(res === true, right, `made ${made}, lost ${lost}`);
    if (!right) assert.ok(typeof res === 'string' && res.length > 15, 'a wrong setting gets a message');
    if (right) { ok++; near(state.perGood, 2.4); near(state.batchCost, 108); }
  }
  assert.equal(ok, 1);
  assert.equal(explore.check({ ...explore.solution }), true);
  assert.equal(explore.graded, false);
  // at the start the widget shows the plan on paper: 2 dollars a jar before the card fee
  near(batchFacts(spec).perGood, 2);

  // lesson 3: the largest loss that keeps a good jar at 2.35 or less
  const goal = raw('unit-cost', 'yield-goal');
  const [limit] = dollars(goal.text);
  near(limit, 2.35);
  let most = -1;
  for (let lost = 0; lost <= goal.widget.lostMax; lost++) if (10800 <= limit * 100 * (48 - lost) + 1e-9) most = lost;
  assert.equal(most, 2);
  for (let lost = 0; lost <= goal.widget.lostMax; lost++) {
    const state = { mode: 'batch', made: 48, lost, ...batchFacts({ ...goal.widget, lost }) };
    const res = goal.check(state);
    assert.equal(res === true, lost === most, `lost ${lost}`);
    if (lost !== most) {
      assert.ok(typeof res === 'string');
      // the message quotes the cost of a good jar at that setting, to the cent
      assert.ok(dollars(res).some((v) => Math.abs(v - Math.round(10800 / (48 - lost)) / 100) < 1e-9), res);
      assert.equal(/more than/.test(res), lost > most, res);
    }
  }
  assert.deepEqual(goal.solution, { lost: most });
  assert.ok(goal.widget.made === 48 && goal.widget.lost === 3 && !goal.widget.madeRange, 'only the losses can be changed');
  // the widget shows the borderline setting as under the limit, and its neighbour as over it
  assert.ok(10800 / 46 < 235 && batchFacts({ ...goal.widget, lost: 2 }).exact === false);
  near(batchFacts({ ...goal.widget, lost: 3 }).perGood, 2.4);
  for (const bit of ['46 good jars share \\$108', 'just under \\$2.35', '\\$2.40', 'about \\$2.45']) assert.ok(flat(goal.explain).includes(bit), bit);
  near(Math.round(10800 / 44) / 100, 2.45);

  // lesson 3: a month with no sales
  const month = raw('unit-cost', 'kinds-explore');
  const [lo, hi, stepSize] = month.widget.soldRange;
  assert.deepEqual([lo, hi, stepSize, month.widget.sold, month.widget.mode], [0, 200, 10, 60, 'period']);
  for (let sold = lo; sold <= hi; sold += stepSize) {
    const state = { mode: 'period', ...periodFacts({ ...month.widget, sold }) };
    assert.equal(month.check(state) === true, sold === 0, `sold ${sold}`);
    near(state.total, sold * 2.5 + 300, 1e-9);
  }
  assert.equal(month.check({ ...month.solution }), true);
  near(periodFacts({ ...month.widget, sold: 0 }).total, 300);
  assert.deepEqual(month.widget.fixed, H.AMARA.fixed);
  near(month.widget.variable[0].cost, 2.5);

  // lesson 2: the conversation
  const talk = raw('customers', 'ask-explore');
  assert.equal(talk.graded, false);
  assert.equal(talk.check({ done: true, picks: ['would', 'better', 'fair'] }), true);
  assert.equal(typeof talk.check({ done: false, picks: ['when'] }), 'string');
  const turns = talk.widget.turns;
  assert.equal(turns.length, 3);
  for (const turn of turns) {
    assert.equal(turn.options.length, 2);
    assert.equal(turn.options.filter((o) => o.good).length, 1, 'one question of each pair asks about what happened, or asks for the sale');
    for (const o of turn.options) assert.ok(o.id && o.text && o.reply && o.note, 'each choice has a reply and a note');
  }
  assert.deepEqual(talk.solution.picks, turns.map((t) => t.options.find((o) => o.good).id));
  // the questions about the future get a kind answer, and the request to buy gets a no
  const byId = Object.fromEntries(turns.flatMap((t) => t.options).map((o) => [o.id, o]));
  assert.match(byId.would.reply, /definitely/i); assert.match(byId.fair.reply, /fair/); assert.match(byId.sell.reply, /not today/i);
  assert.ok(flat(talk.explain).includes('definitely') && flat(talk.explain).includes('half full'));

  // lesson 1: the prediction with two bars
  const surv = raw('what-a-business-is', 'survival');
  assert.equal(surv.mode, 'predict');
  assert.equal(surv.check({ values: surv.solution.values }), true);
  assert.equal(surv.widget.data.length, 2);
  assert.ok(surv.widget.yMax === 100 && surv.widget.adjust === true);
});

test('predictions with a slider: the answer can be reached, and the scale does not give it away', () => {
  for (const [lesson, id] of [['what-a-business-is', 'hook'], ['customers', 'hook'], ['unit-cost', 'hook']]) {
    const s = raw(lesson, id);
    assert.ok(s.type === 'slider' && s.mode === 'predict', `${lesson}/${id}`);
    const stops = (s.answer - s.min) / s.step;
    near(stops, Math.round(stops), 1e-9, `${lesson}/${id}: the answer is a stop of the slider;`);
    assert.ok(s.answer > s.min && s.answer < s.max);
    assert.ok(Math.abs((s.min + s.max) / 2 - s.answer) > s.tolerance, `${lesson}/${id}: the middle of the scale is not the answer`);
    assert.ok(s.start == null || Math.abs(s.start - s.answer) > s.tolerance, `${lesson}/${id}: the slider does not start on the answer`);
    assert.ok((s.explain || '').length > 60);
  }
});

/* --------------------------------------------------------------- 5. care */

const NOTE = '> **A note before we start.** This course is general education about how businesses work. Laws, taxes and licences differ from place to place and trade to trade, so it is not a substitute for advice from someone who knows your situation.';

test('care: the standard note, no request for the learner\'s own figures, no brand, no recommendation', () => {
  // the note appears once in these lessons, word for word, on the first or second step of lesson 1
  let count = 0;
  for (const id of LESSONS) for (const { t } of allText(id)) if (flat(t).includes(flat(NOTE))) count++;
  assert.equal(count, 1);
  assert.ok(lessons['what-a-business-is'].steps.slice(0, 2).some((s) => flat(s.text).includes(flat(NOTE))));

  // no step asks for the learner's own figures or plans
  const personal = /\b(enter|type|write down|tell us|list|give) your (own )?(income|salary|wage|wages|pay|savings|debts?|rent|spending|prices?|costs?|sales|revenue|profit|customers|business)\b|how much do you (earn|owe|save|spend|charge)|what (is|are) your (own )?(business|price|prices|costs?|income|revenue|profit)/i;
  for (const id of LESSONS) for (const { step, t } of allText(id)) assert.ok(!personal.test(t), `${id}/${step.id} asks for the learner's own figures: ${t}`);
  // the one reflection that draws on the learner's own life is marked personal; the other is about a made-up cart
  const reflects = LESSONS.flatMap((id) => lessons[id].steps.filter((s) => s.type === 'reflect').map((s) => `${id}/${s.id}:${s.personal === true}`));
  assert.deepEqual(reflects, ['what-a-business-is/your-example:true', 'customers/rewrite:false']);
  assert.match(raw('what-a-business-is', 'your-example').text, /where you have been a customer/);
  assert.ok(!/\byour\b/i.test(raw('customers', 'rewrite').text.replace(/"[^"]*"/g, '')), 'the second reflection is not about the learner');

  // no company, platform, payment firm or product is named, and nothing reads as a recommendation or a promise
  const brands = /\b(Amazon|Etsy|eBay|Shopify|Stripe|Square|PayPal|SumUp|Zettle|Facebook|Instagram|TikTok|WhatsApp|Google|YouTube|Apple|Microsoft|Excel|QuickBooks|Xero|Kickstarter|Uber|Airbnb|Starbucks|McDonald's|Tesco|Walmart|Visa|Mastercard)\b/;
  const advice = /\b(you should (start|buy|sell|charge|quit|borrow|invest|open|sign up)|we recommend|I recommend|our pick|the best (way|app|tool|platform|bank) (is|to))\b/i;
  const hype = /\b(hustle|side hustle|passive income|get rich|be your own boss|quit your job|guaranteed|crush it|six figures|scale fast|entrepreneurial mindset|winners?|losers?)\b/i;
  const shame = /\b(lazy|stupid|foolish|naive|should have known|only themselves to blame|no excuse)\b/i;
  const forecast = /\b(you will (make|earn|succeed|fail)|your business will|is bound to (succeed|fail))\b/i;
  for (const id of LESSONS) for (const { step, t } of allText(id)) {
    assert.ok(!brands.test(t), `${id}/${step.id} names a company or product: ${t}`);
    assert.ok(!advice.test(t), `${id}/${step.id} reads as a recommendation: ${t}`);
    assert.ok(!hype.test(t), `${id}/${step.id} has hustle talk: ${t}`);
    assert.ok(!shame.test(t), `${id}/${step.id} shames: ${t}`);
    assert.ok(!forecast.test(t), `${id}/${step.id} forecasts: ${t}`);
  }
  // survival is reported honestly: the figure, and that closing is not always failing
  const scale = flat(raw('what-a-business-is', 'teach-scale').text);
  assert.ok(/Closing is not always failing/.test(scale) && /record, not a forecast/.test(scale));
  const fail = raw('what-a-business-is', 'scale-check').options.find((o) => /has failed/.test(o.text));
  assert.ok(fail && !fail.correct && fail.why.length > 20, '"a business that closes has failed" is offered, and corrected');
});

test('care: wording a learner with whole-number arithmetic can read', () => {
  for (const id of LESSONS) for (const { step, t } of allText(id)) {
    assert.ok(!/[–—]/.test(t), `${id}/${step.id}: a dash used as punctuation in: ${t}`);
    assert.ok(!/%|\bper ?cent\b|percentage/i.test(t), `${id}/${step.id}: a percentage before the course has taught one: ${t}`);
    assert.ok(!/\b(color|labor|center|favorite|program|organize|realize|license)\b/.test(t), `${id}/${step.id}: spelling in: ${t}`);
    // every dollar sign is an escaped amount of money, with no or two decimal places
    const rest = t.replace(/\\\$/g, '');
    assert.ok(!rest.includes('$'), `${id}/${step.id}: a lone dollar sign in: ${t}`);
    assert.ok(!/\\\$\d[\d,]*\.\d(?!\d)/.test(t), `${id}/${step.id}: an amount with one decimal place in: ${t}`);
    assert.ok(!/\\\$-|-\\\$/.test(t), `${id}/${step.id}: a negative amount in: ${t}`);
  }
  // the words the three lessons introduce are each set in bold where they are defined
  const defined = (id) => new Set(lessons[id].steps.filter((s) => s.type === 'info').flatMap((s) => [...s.text.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1].toLowerCase())));
  for (const w of ['business', 'product', 'service', 'revenue', 'costs', 'profit', 'loss']) assert.ok(defined('what-a-business-is').has(w), `lesson 1 defines ${w}`);
  for (const w of ['segment', 'alternative', 'leading question']) assert.ok(defined('customers').has(w), `lesson 2 defines ${w}`);
  for (const w of ['unit', 'per', 'card fee', 'yield', 'variable', 'fixed', 'one-off start-up']) assert.ok(defined('unit-cost').has(w), `lesson 3 defines ${w}`);
  // figures carry a description for a reader who cannot see them
  for (const id of LESSONS) for (const step of lessons[id].steps) {
    const s = resolveStep(step, makeRng(1), step.id);
    for (const fig of [...(s.figures || []), ...(s.widget ? [s.widget] : [])]) assert.ok(fig.alt && fig.alt.length > 40, `${id}/${step.id}: the ${fig.type} figure has an alt text`);
  }
});

// The checker's own rules for a typed number (src/player/ui.js), restated so that the forms a learner might
// type can be tried without a browser.
const typedMatches = (step, typed) => {
  const unit = step.unit ? String(step.unit) : '';
  const tol = step.tolerance;
  const hit = (v) => Number.isFinite(v) && [step.answer, ...(step.accept || [])].some((a) => (tol != null ? Math.abs(v - a) <= tol + 1e-12 : Math.abs(v - a) <= 1e-6 * Math.max(1, Math.abs(a))));
  return hit(parseNumber(typed, { unit, percentAsNumber: unit === '%' }));
};

test('numeric answers accept the forms a learner types, and every listed slip is rejected', () => {
  let checked = 0;
  for (const id of LESSONS) for (const step of lessons[id].steps) {
    if (step.type !== 'numeric') continue;
    for (let k = 0; k < (step.gen ? 80 : 1); k++) {
      const s = step.gen ? resolveStep(step, makeRng(31 + k * 101), step.id) : step;
      const a = s.answer;
      const forms = [String(a), a.toFixed(2)];
      if (s.prefix && /\$/.test(s.prefix)) forms.push(`$${a}`, `$${a.toFixed(2)}`, `$ ${a}`);
      if (s.unit === 'cents') forms.push(`${a} cents`);
      for (const f of forms) assert.ok(typedMatches(s, f), `${id}/${s.id}: "${f}" should be accepted for ${a}`);
      for (const [w] of s.wrong || []) assert.ok(!typedMatches(s, String(w)), `${id}/${s.id}: the slip ${w} must not be accepted for ${a}`);
      checked++;
    }
  }
  assert.ok(checked >= 160, `${checked} numeric variants tried`);
});

/* ------------------------------------------------- 6. the unit-cost widget */

test('unit-cost widget: the sums of a batch', () => {
  const spec = H.amaraBatch();
  const f = batchFacts({ ...spec, lost: 3 });
  assert.deepEqual([f.made, f.lost, f.good, f.batchCost, f.perMade, f.perGood, f.exact], [48, 3, 45, 108, 2.25, 2.4, true]);
  near(f.lostShare, 0.15, 1e-12);
  // the parts of the bar add up to the cost of one good unit
  near(f.parts.reduce((t, p) => t + p.amount, 0) + f.lostShare, 108 / 45, 1e-9);
  assert.deepEqual(f.parts.map((p) => [p.label, p.kind]), [['Ingredients', 'batch'], ['Jar and lid', 'each'], ['Label', 'each']]);
  near(f.parts[0].amount, 1.25, 1e-12);
  // against a brute-force count, over every setting the lesson's sliders can reach
  for (let made = 1; made <= 64; made++) for (let lost = 0; lost < made; lost++) {
    const g = batchFacts({ batch: [{ cost: 60 }], each: [{ cost: 0.8 }, { cost: 0.2 }], made, lost });
    const cents = 6000 + lots(made, 100);
    assert.equal(g.good, made - lost);
    near(g.batchCost * 100, cents, 1e-6);
    near(g.perGood, Math.round(cents / (made - lost)) / 100, 1e-9, `made ${made}, lost ${lost}:`);
    assert.equal(g.exact, cents % (made - lost) === 0);
    assert.ok(g.perGood >= g.perMade - 1e-9, 'losing units never makes a good one cheaper');
  }
  // more lost, dearer good units
  let before = 0;
  for (let lost = 0; lost <= 8; lost++) { const v = 108 / (48 - lost); assert.ok(v > before); before = v; }
  // edges: nothing made, everything lost, a loss larger than the batch, numbers that are not whole
  assert.deepEqual([batchFacts().made, batchFacts().batchCost, batchFacts().perGood], [0, 0, null]);
  const all = batchFacts({ batch: [{ cost: 10 }], made: 5, lost: 5 });
  assert.deepEqual([all.good, all.perGood, all.exact, all.lostShare], [0, null, false, 0]);
  assert.equal(batchFacts({ batch: [{ cost: 10 }], made: 5, lost: 9 }).lost, 5);
  assert.equal(batchFacts({ batch: [{ cost: 10 }], made: 5, lost: -2 }).lost, 0);
  assert.equal(batchFacts({ batch: [{ cost: 10 }], made: 4.6, lost: 0.4 }).made, 5);
  // amounts are held in whole cents: three lines of 10 cents are 30 cents, not 30.000000000000004
  assert.equal(batchFacts({ each: [{ cost: 0.1 }, { cost: 0.1 }, { cost: 0.1 }], made: 1 }).batchCost, 0.3);
});

test('unit-cost widget: the costs of a period, the tiles and the labels', () => {
  const p = periodFacts({ variable: [{ cost: 2.5 }], fixed: H.AMARA.fixed, sold: 60 });
  assert.deepEqual(p, { sold: 60, perUnit: 2.5, variable: 150, fixed: 300, total: 450 });
  for (let sold = 0; sold <= 200; sold += 10) {
    const q = periodFacts({ variable: [{ cost: 2.5 }], fixed: H.AMARA.fixed, sold });
    near(q.variable * 100, lots(sold, 250), 1e-6);
    assert.equal(q.fixed, 300, 'the fixed costs do not move');
    near(q.total, q.variable + q.fixed, 1e-9);
  }
  assert.deepEqual(periodFacts(), { sold: 0, perUnit: 0, variable: 0, fixed: 0, total: 0 });
  assert.equal(periodFacts({ variable: [{ cost: 1 }], sold: -5 }).sold, 0);
  assert.equal(periodFacts({ variable: [{ cost: 0.1 }, { cost: 0.2 }], sold: 3 }).variable, 0.9);

  assert.deepEqual(tileGrid(60), { count: 60, cols: 16, rows: 4 });
  assert.deepEqual(tileGrid(48), { count: 48, cols: 16, rows: 3 });
  assert.deepEqual(tileGrid(5), { count: 5, cols: 5, rows: 1 });
  assert.deepEqual(tileGrid(0), { count: 1, cols: 1, rows: 1 });
  assert.equal(tileGrid(500).count, 64);
  for (let n = 1; n <= 64; n++) { const g = tileGrid(n); assert.ok(g.cols * g.rows >= n && g.cols * (g.rows - 1) < n && g.cols <= 16, `${n} tiles fit their grid`); }

  assert.equal(amount(1234.5), '1,234.50');
  assert.equal(amount(108), '108');
  assert.equal(amount(108, 2), '108.00');
  assert.equal(amount(2.4), '2.40');
  assert.equal(amount(0.1 + 0.2), '0.30');
  assert.equal(amount(1234567), '1,234,567');
  assert.equal(niceTop(2.25, 0.5), 2.5);
  assert.equal(niceTop(2.5, 0.5), 2.5);
  assert.equal(niceTop(0, 0.5), 0.5);
  assert.equal(niceTop(301, 100), 400);
});

test('unit-cost widget: the gallery examples and the lesson specs are well formed', () => {
  assert.equal(examples.length, 2);
  const specs = [...examples.map((e) => e.spec), raw('unit-cost', 'yield-explore').widget, raw('unit-cost', 'yield-goal').widget, raw('unit-cost', 'kinds-explore').widget];
  for (const e of examples) assert.ok(/^unit-cost — /.test(e.title) && e.spec.alt.length > 40, e.title);
  for (const spec of specs) {
    assert.equal(spec.type, 'unit-cost');
    assert.ok(spec.unit && spec.units && spec.alt);
    const lines = spec.mode === 'period' ? [...spec.variable, ...spec.fixed] : [...spec.batch, ...spec.each];
    for (const line of lines) assert.ok(line.label && Number.isFinite(line.cost) && line.cost > 0 && Math.abs(line.cost * 100 - Math.round(line.cost * 100)) < 1e-9, `${line.label} is an amount in whole cents`);
    if (spec.mode === 'period') {
      const [lo, hi, st] = spec.soldRange;
      assert.ok(lo === 0 && hi > lo && (hi - lo) % st === 0 && (spec.sold - lo) % st === 0, 'the slider can reach its start, its end and zero');
    } else {
      assert.ok(spec.made >= 1 && spec.made <= 64 && (spec.planned || spec.made) <= 64, 'the tiles fit');
      if (spec.madeRange) assert.ok(spec.madeRange[0] <= spec.made && spec.made <= spec.madeRange[1] && spec.madeRange[0] > (spec.lostMax || 0), 'losses can never empty the batch');
      assert.ok((spec.lost || 0) <= (spec.lostMax || spec.lost || 0));
      // the scale of the bar holds the dearest unit the sliders can make
      if (spec.scaleMax) {
        const fewest = spec.madeRange ? spec.madeRange[0] : spec.made;
        const worst = batchFacts({ ...spec, made: fewest, lost: spec.lostMax || spec.lost || 0 });
        assert.ok(worst.perGood <= spec.scaleMax, `the bar's scale of ${spec.scaleMax} holds ${worst.perGood}`);
      }
    }
  }
});

test('every generated step of the three lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const gen = lessons[id].steps.filter((s) => s.gen).map((s) => s.id);
    assert.deepEqual(gen, GENERATED[id], `${id}: the list of generated steps is complete`);
    for (const g of gen) assert.ok(tested.has(`${id}/${g}`), `${id}/${g} was re-derived`);
  }
  // every pool of the helper is drawn on by a lesson
  for (const pool of ['PROFIT_STORIES', 'PROFIT_GAPS', 'PAIRS', 'PAIR_NUMBERS', 'BULK', 'LISTS', 'BATCHES', 'BATCH_NUMBERS', 'SERVICES', 'HOURLY', 'QUESTIONS', 'EVIDENCE']) assert.ok(H[pool], `${pool} exists`);
  const reach = (lesson, id, pattern, n = 300) => {
    const seen = new Set();
    for (let k = 0; k < n; k++) { const m = pattern.exec(flat(resolveStep(raw(lesson, id), makeRng(11 + k * 37), id).text)); if (m) seen.add(m[1]); }
    return seen.size;
  };
  assert.equal(reach('what-a-business-is', 'profit-calc', /^Last (?:month|week) ([A-Z][a-zá]+)/), H.PROFIT_STORIES.length);
  assert.equal(reach('what-a-business-is', 'which-more', /\| (A [a-z]+ (?:stall|stand)) \|/), H.PAIRS.length);
  assert.equal(reach('unit-cost', 'per-calc', /of \*\*\d+ ([a-z ]+)\*\*/), H.BULK.length);
  assert.equal(reach('unit-cost', 'list-fill', /^([A-Z][a-z]+) /), H.LISTS.length);
  assert.equal(reach('unit-cost', 'good-unit', /^([A-Z][a-z]+) /), H.BATCHES.length);
  assert.equal(reach('unit-cost', 'time-calc', /^([A-Zá-ú][a-zá-ú]+ [a-z]+ [a-z]+)/), H.SERVICES.length);
});
