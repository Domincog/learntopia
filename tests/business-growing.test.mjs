// Independent checks of "Starting a Small Business", lessons 7 to 10 (records, finding-customers, testing,
// funding): content/courses/business/lessons/ and content/courses/business/helpers-growing.js.
//
// 1. Structure: the lesson ids match course.js, the step counts, a teaching screen before every graded
//    step, recap and closing lines.
// 2. A second, separately typed table of the real-world facts and of the worked examples is compared with
//    the helper, and the helper's arithmetic is re-derived by another route.
// 3. Every generated question is re-solved from its own wording: the numbers are parsed out of the text
//    the learner sees and the answer is worked out again here, over many seeds.
// 4. Every interact step is fed the states its controls can reach and must accept exactly the right ones.
// 5. Care: no step asks for the learner's own figures, no company or product is named, every real-world
//    figure is in the helper's fact tables with a source and a year, no advice, no dashes as punctuation.
// 6. Unit tests of the sales-funnel widget's logic.
//
//   node --test tests/business-growing.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/business/course.js';
import * as H from '../content/courses/business/helpers-growing.js';
import { funnelCounts, funnelFacts, examples as funnelExamples } from '../src/widgets/sales-funnel.js';

const SEEDS = 200;
const LESSONS = ['records', 'finding-customers', 'testing', 'funding'];
/** Every generated step. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  records: ['cash-book', 'build-pnl', 'margin', 'sales-tax', 'not-yours'],
  'finding-customers': ['conversion', 'winning'],
  testing: ['which-first', 'ladder'],
  funding: ['compare', 'which-kind'],
};
/** For every graded step: the teaching screen (an info step above it) that it relies on. */
const TAUGHT_BY = {
  records: {
    mixed: 'what-for', 'cash-book': 'teach-cashbook', 'sort-expenses': 'teach-sort', 'build-pnl': 'teach-pnl', margin: 'teach-margins',
    'sales-tax': 'teach-sales-tax', 'not-yours': 'teach-set-aside', traps: 'what-for',
  },
  'finding-customers': {
    assemble: 'teach-positioning', repair: 'teach-positioning', 'channel-costs': 'teach-channels', conversion: 'teach-funnel',
    'repeat-signal': 'teach-repeat', winning: 'teach-cost', 'make-it-pay': 'teach-cost', 'three-of-ten': 'teach-small', claims: 'teach-honest',
  },
  testing: {
    'known-or-assumed': 'teach-assumptions', 'which-first': 'teach-first', 'match-tests': 'teach-tests', ladder: 'teach-ladder',
    'one-thing': 'teach-pass-mark', 'four-of-five': 'teach-pass-mark', sunk: 'teach-sunk', design: 'teach-ethics',
  },
  funding: {
    'match-sources': 'teach-sources', guarantee: 'teach-loan', compare: 'teach-equity', 'same-cost': 'teach-equity', 'which-kind': 'teach-crowd',
    liability: 'teach-forms', 'match-forms': 'teach-purpose', mixed: 'teach-rules',
  },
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
/** Every amount of money written in a piece of lesson text ("\$1,234.50"), in order. */
const dollars = (text) => [...String(text).matchAll(/\\\$([\d,]+(?:\.\d+)?)/g)].map((m) => number(m[1]));
const isGraded = (s) => s.type !== 'info' && s.type !== 'reflect' && s.mode !== 'predict' && s.graded !== false;

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'colors', 'expr', 'mode', 'kind', 'customers', 'template']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  if (typeof step.template === 'string') out.push(step.template);
  return out;
}
const allText = (lesson) => {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (let k = 0; k < (step.gen ? 25 : 1); k++) out.push(...visible(resolveStep(step, makeRng(100 + k * 31), step.id)).map((t) => ({ step, t })));
  }
  for (const t of lessons[lesson].recap) out.push({ step: { id: 'recap' }, t });
  if (lessons[lesson].next) out.push({ step: { id: 'next' }, t: lessons[lesson].next });
  return out;
};
const textOfStep = (lesson, id) => visible(resolveStep(raw(lesson, id), makeRng(1), id)).map(flat).join(' ');

/** Run a generated step with many seeds and hand each concrete step to `verify`. */
function eachVariant(lesson, id, verify, min = 3) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < SEEDS; k++) {
    const seed = 7001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    const made = step.gen(makeRng(seed));
    const text = flat(s.text);
    texts.add(text + (s.template || '') + (s.items ? JSON.stringify(s.items) : ''));
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object|Infinity/.test(str), `stray value in: ${str}`);
      if (s.type === 'numeric') {
        // the slips that survive (one equal to the answer is dropped by the player) are all different
        const slips = (made.wrong || []).map((w) => Number(w[0])).filter((v) => Math.abs(v - s.answer) > 1e-9);
        assert.equal(new Set(slips).size, slips.length, `the listed slips differ from each other: ${slips.join(', ')}`);
        assert.ok(Number.isFinite(s.answer));
      }
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, 'exactly one correct option');
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, 'no duplicate options');
      }
      assert.ok(s.explain.length > 20, 'has an explanation');
      verify(s, text, made);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  assert.ok(texts.size >= min, `${lesson}/${id} has at least ${min} variants (${texts.size})`);
  return texts.size;
}
const blanksOf = (s) => s.blanks.map((b) => (b.kind === 'select' ? b.answer : b.numbers[0]));
/** The explanation quotes this amount of money. */
const quotes = (s, amount) => assert.ok(dollars(s.explain).some((v) => Math.abs(v - amount) < 0.006), `the explanation states ${amount}: ${flat(s.explain)}`);

/* ------------------------------------------------------------ 1. structure */

test('the four lessons are lessons 7 to 10 of the course, in order, and each file carries its id', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(6, 10), LESSONS);
  assert.equal(ids.length, 10);
  for (const id of LESSONS) assert.equal(lessons[id].id, id);
});

test('lesson shape: step counts, teaching before asking, review, recap and the lines that lead on', () => {
  for (const id of LESSONS) {
    const all = lessons[id].steps;
    assert.ok(all.length >= 12 && all.length <= 18, `${id}: ${all.length} steps`);
    assert.equal(new Set(all.map((s) => s.id)).size, all.length, `${id}: step ids are unique`);
    // never three information screens in a row
    for (let i = 2; i < all.length; i++) assert.ok(!(all[i].type === 'info' && all[i - 1].type === 'info' && all[i - 2].type === 'info'), `${id}: three info steps in a row at ${all[i].id}`);
    // the lesson opens with a prediction and the first graded step comes after a teaching screen
    assert.equal(all[0].mode, 'predict', `${id} opens with a prediction`);
    assert.ok(all.filter((s) => s.mode === 'predict').length <= 2);
    // a teaching screen before every graded step: the screen named in TAUGHT_BY is an info step above it
    const graded = all.filter(isGraded);
    assert.deepEqual(graded.map((s) => s.id).sort(), Object.keys(TAUGHT_BY[id]).sort(), `${id}: TAUGHT_BY lists every graded step`);
    for (const g of graded) {
      const t = all.findIndex((s) => s.id === TAUGHT_BY[id][g.id]);
      assert.ok(t >= 0 && all[t].type === 'info', `${id}/${g.id}: ${TAUGHT_BY[id][g.id]} is a teaching screen`);
      assert.ok(t < all.indexOf(g), `${id}/${g.id} comes after its teaching screen`);
      // and no graded step is further than three steps from an information screen above it
      const nearest = all.slice(0, all.indexOf(g)).map((s) => s.type).lastIndexOf('info');
      assert.ok(all.indexOf(g) - nearest <= 3, `${id}/${g.id} is close to a teaching screen`);
    }
    assert.ok(all.filter((s) => s.type === 'info').length >= 5, `${id}: teaching screens`);
    // review steps: two to four, each with its own id, each able to stand alone
    const review = all.filter((s) => s.review);
    assert.ok(review.length >= 2 && review.length <= 4, `${id}: ${review.length} review steps`);
    for (const s of review) {
      assert.ok(isGraded(s), `${id}/${s.id}: a review step is graded`);
      for (let k = 0; k < 10; k++) {
        const t = flat(resolveStep(s, makeRng(k + 1), s.id).text);
        assert.ok(!/\b(above|as before|the last step|the previous|again from|Back to)\b/.test(t), `${id}/${s.id} stands alone: ${t}`);
        assert.ok(t.length > 40, `${id}/${s.id} carries its own context`);
      }
    }
    // at least two steps where the learner does something other than pick an option
    const doing = all.filter((s) => ['numeric', 'fill', 'order', 'match', 'bucket', 'interact', 'short', 'slider'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.length} steps that are not a choice`);
    assert.ok(all.filter((s) => s.type === 'choice' && isGraded(s)).length <= 5, `${id}: at most five graded choices`);
    // the end: a reflection or a mixed check, a recap of three to five lines, a line that leads on
    const last = all[all.length - 1];
    assert.ok(last.type === 'reflect' || isGraded(last), `${id} ends with a reflection or a check`);
    assert.ok(lessons[id].recap.length >= 3 && lessons[id].recap.length <= 5, `${id}: recap of ${lessons[id].recap.length} lines`);
    assert.ok(typeof lessons[id].next === 'string' && lessons[id].next.length > 40, `${id}: next line`);
    for (const s of all) if (s.type === 'reflect') assert.equal(s.personal, true, `${id}/${s.id} is marked personal`);
  }
  for (const id of LESSONS.slice(0, 3)) assert.ok(/^Next/.test(lessons[id].next), `${id}: the next line leads to the next lesson`);
  // the last lesson of the course and of the path closes it: what the learner can now do, and no promise
  const closing = lessons.funding.next;
  assert.ok(!/^Next/.test(closing) && closing.length > 40);
  assert.ok(/You can now/.test(closing) && /see what you are deciding/.test(closing));
  assert.ok(/None of it tells you whether to start a business/.test(closing));
});

test('choices have one right answer; multis, matches, buckets and orders are well formed', () => {
  for (const id of LESSONS) {
    for (const step of lessons[id].steps) {
      for (let k = 0; k < (step.gen ? 30 : 1); k++) {
        const s = resolveStep(step, makeRng(5 + k), step.id);
        if (s.type === 'choice') {
          assert.equal(s.options.filter((o) => o.correct).length, 1, `${id}/${s.id}: one correct option`);
          assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, `${id}/${s.id}: no duplicate options`);
          if (isGraded(step) && !step.gen) for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${id}/${s.id}: "${o.text}" says why it is wrong`);
        }
        if (s.type === 'multi') {
          assert.ok(s.options.some((o) => o.correct) && s.options.some((o) => !o.correct), `${id}/${s.id}`);
          for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${id}/${s.id}: "${o.text}" says why it is wrong`);
        }
        if (s.type === 'match') {
          assert.equal(new Set(s.pairs.map((p) => flat(p[1]))).size, s.pairs.length, `${id}/${s.id}: right-hand items are distinct`);
          assert.equal(new Set(s.pairs.map((p) => flat(p[0]))).size, s.pairs.length, `${id}/${s.id}: left-hand items are distinct`);
        }
        if (s.type === 'bucket') {
          for (let b = 0; b < s.buckets.length; b++) assert.ok(s.items.some((it) => it.bucket === b), `${id}/${s.id}: bucket ${b} is used`);
          assert.equal(new Set(s.items.map((it) => flat(it.text))).size, s.items.length);
        }
        if (s.type === 'fill') for (const b of s.blanks) if (b.kind === 'select') {
          assert.ok(b.options.includes(b.answer));
          for (const o of b.options) assert.ok(o.length <= 28, `${id}/${s.id}: dropdown option fits a phone: ${o}`);
        }
        if (isGraded(step)) assert.ok((s.explain || '').length > 20, `${id}/${s.id} has an explanation`);
      }
    }
  }
});

/* ------------------------------------------------- 2. facts and worked examples */

// Typed in from the sources, independently of helpers-growing.js.
const FACTS = {
  verdia: { name: 'Verdia', salesTax: 10, setAside: 20 },                 // invented
  // HM Revenue & Customs, VAT thresholds (2026-27); Australian Taxation Office, Registering for GST (2026);
  // Canada Revenue Agency, small supplier limit (2026)
  thresholds: { 'United Kingdom': ['VAT', '90,000 pounds'], Australia: ['GST', '75,000 Australian dollars'], Canada: ['GST/HST', '30,000 Canadian dollars'] },
  // gov.uk, Business records if you're self-employed; ATO, record keeping rules for business (both 2026)
  recordYears: { 'United Kingdom': 5, Australia: 5 }, companyRecordYears: 6,
  taxNames: ['sales tax', 'VAT', 'GST'],
  // US Census Bureau, Annual Survey of Entrepreneurs, reference year 2014: personal or family savings
  startupCapital: { country: 'United States', year: 2014, pct: 63.9, said: 'about 64 in every 100' },
  // UK Financial Conduct Authority; European Commission, Crowdfunding explained
  crowdfunding: ['Donation', 'Reward', 'Equity', 'Loan'],
  // gov.uk; US Small Business Administration; German GmbH Act; India, Companies Act 2013
  legalForms: {
    'United Kingdom': ['sole trader', /private limited company \(Ltd\)/],
    'United States': ['sole proprietorship', /LLC or corporation/],
    Germany: ['Einzelunternehmen', /GmbH/],
    India: ['sole proprietorship', /private limited company/],
  },
  // invented worked examples, typed again
  // Amara's December (not a month of lesson 6's spring forecast): 200 jars, and the 300 of fixed costs of lesson 3
  amaraDecember: { month: 'December', revenue: 1200, costOfSold: 480, gross: 720, running: 300, net: 420, grossMargin: 60, netMargin: 35 },
  cashBook: { opening: 150, balances: [60, 300, 240, 400], totalIn: 400, totalOut: 150 },
  // the cart's coffee costs the 3 dollars of lessons 5 and 6, before tax
  coffee: { price: 3, taxCents: 30, cups: 200, takings: 660, taxTotal: 60, revenue: 600 },
  quarter: { profit: 1500, aside: 300 },
  funnel: { people: [500, 100, 50, 25], conversion: 5, ofTasters: 50, repeat: 40 },
  priya: { spend: 120, visitors: 600, customers: 12, cost: 10, contribution: 8, firstSales: 96, three: 24 },
  hours: { buyers: [1, 0, 3, 1, 0, 2, 1, 0, 1, 1], total: 10, of: 100, rate: 10, best: 3, empty: 3 },
  passMark: { go: 8, stop: 4, offered: 100, price: 40 },
  sofia: { spent: 2000, more: 1500, months: 6, leaflets: 1000, passMark: 10, bookings: 2 },
  offers: { amount: 4000, loanPct: 10, sharePct: 25, interest: 400, owed: 4400, good: [8000, 2000], bad: [400, 100], same: 1600 },
  dara: { borrowed: 5000, owing: 3000, oven: 1000, left: 2000 },
};

test('the helper tables agree with an independent table of the facts', () => {
  assert.equal(H.VERDIA.name, FACTS.verdia.name);
  assert.equal(H.VERDIA.salesTaxPct, FACTS.verdia.salesTax);
  assert.equal(H.VERDIA.incomeTaxSetAsidePct, FACTS.verdia.setAside);

  assert.deepEqual(H.REGISTRATION_THRESHOLDS.map((t) => t.country).sort(), Object.keys(FACTS.thresholds).sort());
  for (const t of H.REGISTRATION_THRESHOLDS) {
    assert.deepEqual([t.tax, t.threshold], FACTS.thresholds[t.country], t.country);
    assert.ok(t.source && t.source.length > 10 && /^20\d\d$/.test(String(t.asOf)) && t.mark === 'S', `${t.country}: source, year and a confirmed mark`);
  }
  for (const rk of H.RECORD_KEEPING) {
    assert.equal(rk.years, FACTS.recordYears[rk.country], rk.country);
    assert.ok(rk.source && /^20\d\d$/.test(String(rk.asOf)) && rk.mark === 'S');
  }
  assert.equal(H.RECORD_KEEPING.length, 2);
  assert.equal(H.RECORD_KEEPING[0].companyYears, FACTS.companyRecordYears);
  assert.equal(H.SALES_TAX_NAMES.length, 3);
  FACTS.taxNames.forEach((n, i) => assert.ok(H.SALES_TAX_NAMES[i].name.startsWith(n), n));
  assert.ok(/United States/.test(H.SALES_TAX_NAMES[0].where) && /United Kingdom/.test(H.SALES_TAX_NAMES[1].where) && /European Union/.test(H.SALES_TAX_NAMES[1].where));
  for (const c of ['Australia', 'Canada', 'India', 'New Zealand']) assert.ok(H.SALES_TAX_NAMES[2].where.includes(c), c);

  const sc = H.STARTUP_CAPITAL;
  assert.deepEqual([sc.country, sc.year, sc.savingsPct], [FACTS.startupCapital.country, FACTS.startupCapital.year, FACTS.startupCapital.pct]);
  assert.ok(/Census Bureau/.test(sc.source) && sc.mark === 'S');
  assert.equal(Math.round(sc.savingsPct), 64, 'the lesson rounds it to "about 64 in every 100"');

  assert.equal(H.CROWDFUNDING_KINDS.length, 4);
  FACTS.crowdfunding.forEach((k, i) => assert.ok(H.CROWDFUNDING_KINDS[i].kind.startsWith(k), k));
  assert.ok(/money back, with interest/.test(H.CROWDFUNDING_KINDS[3].gives) && /repayments/.test(H.CROWDFUNDING_KINDS[3].owed));

  assert.deepEqual(H.LEGAL_FORMS.map((f) => f.country), Object.keys(FACTS.legalForms));
  for (const f of H.LEGAL_FORMS) {
    const [one, company] = FACTS.legalForms[f.country];
    assert.equal(f.one, one, f.country);
    assert.ok(company.test(f.company), f.country);
  }
  assert.ok(H.LEGAL_FORMS_YEAR >= 2026);
  assert.ok(H.MISLEADING_ADS_LAW.examples.length >= 3);
});

test('the arithmetic helpers and the worked examples agree with a second derivation', () => {
  // money and table helpers
  assert.equal(H.money(1500), '\\$1,500');
  assert.equal(H.money(4.4), '\\$4.40');
  assert.equal(H.money(4, 2), '\\$4.00');
  assert.equal(H.thousands(1234567), '1,234,567');

  // Amara's December: built up line by line instead of by the helper's subtraction
  const A = H.AMARA_DECEMBER;
  let sold = 0; for (const [, v] of A.sold) sold += v;
  let running = 0; for (const [, v] of A.running) running += v;
  const F = FACTS.amaraDecember;
  assert.equal(A.jars * A.price, F.revenue);
  assert.equal(sold, F.costOfSold);
  assert.equal(Math.round(A.jars * A.unitCost), F.costOfSold, 'the cost of the jars sold is 200 times the unit cost of lesson 3');
  assert.equal(running, F.running);
  const p = H.profitAndLoss(F.revenue, sold, running);
  assert.deepEqual([p.gross, p.net, p.grossMargin, p.netMargin], [F.gross, F.net, F.grossMargin, F.netMargin]);
  assert.equal(F.costOfSold + F.running + F.net, F.revenue, 'the three parts of the bar make up the revenue');
  const pnl = textOfStep('records', 'teach-pnl');
  for (const v of [F.revenue, F.costOfSold, F.gross, F.running, F.net]) assert.ok(dollars(pnl).includes(v), `teach-pnl shows ${v}`);
  // the month is named, it is not one of lesson 6's forecast months, and the running costs are tied to lesson 3
  assert.equal(A.month, F.month);
  assert.ok(pnl.includes(`Amara's ${F.month}`) && /pitch, insurance, phone/.test(pnl), 'teach-pnl names the month and says what the running costs are');
  const margins = textOfStep('records', 'teach-margins');
  assert.ok(margins.includes(`Amara's ${F.month}`));
  for (const { step, t } of allText('records')) assert.ok(!/\b(March|April|May|June)\b/.test(t), `records/${step.id} does not re-use a month of lesson 6's forecast: ${t}`);
  assert.ok(margins.includes('**60%**') && margins.includes('**35%**') && margins.includes('0.60') && margins.includes('0.35'));

  // the worked cash book: a running sum kept here
  const CB = H.CASH_BOOK_EXAMPLE;
  let bal = CB.opening; const bals = []; let tin = 0; let tout = 0;
  for (const row of CB.rows) { assert.ok(!(row.in && row.out)); bal = bal + (row.in || 0) - (row.out || 0); bals.push(bal); tin += row.in || 0; tout += row.out || 0; }
  assert.deepEqual([CB.opening, bals, tin, tout], [FACTS.cashBook.opening, FACTS.cashBook.balances, FACTS.cashBook.totalIn, FACTS.cashBook.totalOut]);
  const done = H.cashBook(CB.opening, CB.rows);
  assert.deepEqual([done.balances, done.totalIn, done.totalOut, done.closing], [bals, tin, tout, CB.opening + tin - tout]);
  const cbText = textOfStep('records', 'teach-cashbook');
  for (const v of [...bals, tin, tout]) assert.ok(dollars(cbText).includes(v), `teach-cashbook shows ${v}`);
  assert.ok(/first week of September/.test(cbText) && CB.rows.every((row) => / Sep$/.test(row.date)), 'the worked cash book is a week of September');

  // the coffee cart's Saturday and the quarter's profit, in cents
  const C = FACTS.coffee;
  assert.equal(C.price * 100 * FACTS.verdia.salesTax / 100, C.taxCents);
  assert.equal(C.cups * (C.price * 100 + C.taxCents), C.takings * 100);
  assert.equal(C.takings - C.revenue, C.taxTotal);
  const hook = textOfStep('records', 'hook');
  assert.ok(dollars(hook).includes(C.takings));
  const st = textOfStep('records', 'teach-sales-tax');
  for (const v of [C.price, C.taxCents / 100, C.price + C.taxCents / 100, C.takings, C.taxTotal, C.revenue]) assert.ok(dollars(st).some((x) => Math.abs(x - v) < 1e-9), `teach-sales-tax shows ${v}`);
  const aside = textOfStep('records', 'teach-set-aside');
  assert.ok(dollars(aside).includes(FACTS.quarter.profit) && dollars(aside).includes(FACTS.quarter.aside));
  assert.equal(FACTS.quarter.profit / 100 * FACTS.verdia.setAside, FACTS.quarter.aside);

  // the funnel, by counting people one at a time
  const AF = H.AMARA_FUNNEL;
  const people = [AF.reach];
  for (const stg of AF.stages) { let kept = 0; for (let i = 1; i <= people[people.length - 1]; i++) if ((i * stg.rate) % 100 === 0) kept = (i * stg.rate) / 100; people.push(kept); }
  assert.deepEqual(people, FACTS.funnel.people);
  assert.deepEqual(funnelCounts(AF.reach, AF.stages.map((x) => x.rate)), FACTS.funnel.people);
  assert.equal(people[3] * 100 / people[0], FACTS.funnel.conversion);
  assert.equal(people[3] * 100 / people[2], FACTS.funnel.ofTasters);
  assert.equal(AF.repeat.buyers, people[3]);
  assert.equal(AF.repeat.back * 100 / AF.repeat.buyers, FACTS.funnel.repeat);
  const fun = textOfStep('finding-customers', 'teach-funnel');
  assert.ok(fun.includes('**5%**') && fun.includes('50%') && fun.includes('25 buyers ÷ 500 passers-by = 0.05'));
  assert.ok(textOfStep('finding-customers', 'teach-repeat').includes('10 ÷ 25 = 0.40, which is **40%**'));

  // Priya's adverts
  const P = H.PRIYA_ADVERT; const FP = FACTS.priya;
  assert.deepEqual([P.spend, P.visitors, P.contribution, P.price - P.variableCost], [FP.spend, FP.visitors, FP.contribution, FP.contribution]);
  assert.equal(P.visitors / 100 * P.buyPct, FP.customers);
  assert.equal(FP.customers * FP.cost, FP.spend);
  assert.equal(FP.customers * FP.contribution, FP.firstSales);
  assert.equal(P.purchasesLater * P.contribution, FP.three);
  const hookF = textOfStep('finding-customers', 'hook');
  assert.ok(dollars(hookF).includes(FP.firstSales) && dollars(hookF).includes(FP.customers * 3 * FP.contribution) && FP.firstSales < FP.spend);
  const cost = textOfStep('finding-customers', 'teach-cost');
  assert.ok(dollars(cost).includes(FP.cost) && dollars(cost).includes(FP.three));

  // ten hours at the stall
  const HB = H.HOURLY_BUYERS; const FH = FACTS.hours;
  assert.deepEqual(HB, FH.buyers);
  assert.equal(HB.reduce((a, b) => a + b, 0), FH.total);
  assert.equal(HB[2], FH.best);
  assert.equal(Math.max(...HB), FH.best);
  assert.equal(HB.filter((v) => v === 0).length, FH.empty);
  const small = textOfStep('finding-customers', 'teach-small');
  assert.ok(small.includes('10 of 100 bought: a conversion rate of 10%') && small.includes('In the third hour 3 of 10 bought') && small.includes('"30%"') && small.includes('In 3 other hours nobody did'));

  // testing: the pass mark and the sunk-cost case
  assert.deepEqual([H.PASS_MARK.go, H.PASS_MARK.stop, H.PASS_MARK.offered, H.PASS_MARK.price], [FACTS.passMark.go, FACTS.passMark.stop, FACTS.passMark.offered, FACTS.passMark.price]);
  assert.ok(H.PASS_MARK.stop < H.PASS_MARK.go);
  assert.deepEqual(H.SOFIA, FACTS.sofia);
  assert.ok(H.SOFIA.bookings < H.SOFIA.passMark);
  assert.ok(H.SOFIA.passMark / H.SOFIA.leaflets <= 0.01, 'a pass mark that a leaflet drop can reach');
  assert.ok(textOfStep('testing', 'teach-sunk').includes('1,000 leaflets, and a written pass mark of 10 bookings. She got 2.'));
  // the question asks for the same idea in a new case: only the option about the days still to come counts
  const sunk = resolveStep(raw('testing', 'sunk'), makeRng(1), 'x');
  for (const o of sunk.options) assert.equal(!!o.correct, /\bcoming\b/.test(o.text), o.text);
  assert.ok(!/Sofia/.test(sunk.text));

  // funding: Amara's two offers
  const O = FACTS.offers;
  assert.deepEqual([H.AMARA_OFFERS.amount, H.AMARA_OFFERS.loanPct, H.AMARA_OFFERS.sharePct, H.AMARA_OFFERS.goodYear, H.AMARA_OFFERS.badYear], [O.amount, O.loanPct, O.sharePct, O.good[0], O.bad[0]]);
  assert.equal(O.amount / 100 * O.loanPct, O.interest);
  assert.equal(O.amount + O.interest, O.owed);
  assert.deepEqual(H.offerCosts(H.AMARA_OFFERS, O.good[0]), { loan: O.interest, share: O.good[1] });
  assert.deepEqual(H.offerCosts(H.AMARA_OFFERS, O.bad[0]), { loan: O.interest, share: O.bad[1] });
  assert.equal(O.bad[0], O.interest, 'in the bad year the interest is the whole profit');
  // the profit at which they cost the same, found by search instead of by division
  let same = null; for (let profit = 0; profit <= 20000; profit += 100) if (profit * O.sharePct === O.interest * 100) same = profit;
  assert.equal(same, O.same);
  assert.equal(H.sameCostProfit(H.AMARA_OFFERS), O.same);
  const loan = textOfStep('funding', 'teach-loan');
  assert.ok(dollars(loan).includes(O.interest) && dollars(loan).includes(O.owed) && dollars(loan).includes(40));
  const eq = textOfStep('funding', 'teach-equity');
  for (const v of [O.interest, ...O.good, ...O.bad]) assert.ok(dollars(eq).includes(v), `teach-equity shows ${v}`);
  const bars = resolveStep(raw('funding', 'teach-equity'), makeRng(1), 'x').figures[0];
  assert.deepEqual(bars.series.map((s) => s.values), [[O.interest, O.interest], [O.good[1], O.bad[1]]]);
  const D = FACTS.dara;
  assert.equal(D.owing - D.oven, D.left);
  const g = resolveStep(raw('funding', 'guarantee'), makeRng(1), 'x');
  assert.deepEqual(dollars(g.text), [D.borrowed, D.owing, D.oven, D.left]);
  assert.ok(/still owes it/.test(g.options.find((o) => o.correct).text));
});

test('records: every combination of the cash-book and statement pools gives whole, sensible figures', () => {
  const combos = (lists) => lists.reduce((acc, list) => acc.flatMap((a) => list.map((x) => [...a, x])), [[]]);
  for (const c of H.CASH_BOOKS) {
    assert.equal(c.rows.length, 4);
    assert.ok(c.rows.some((row) => row[2] === 'in') && c.rows.some((row) => row[2] === 'out'));
    for (const opening of c.openings) for (const pick of combos(c.rows.map((row) => row[3]))) {
      let bal = opening;
      pick.forEach((v, i) => { bal += c.rows[i][2] === 'in' ? v : -v; assert.ok(bal >= 0 && Number.isInteger(bal), `${c.owner}: the balance never goes below zero (${opening}; ${pick})`); });
    }
  }
  for (const c of H.PNL_CASES) {
    for (const revenue of c.revenue) for (const s of combos(c.sold.map((x) => x[1]))) for (const run of combos(c.running.map((x) => x[1]))) {
      const cost = s.reduce((a, b) => a + b, 0); const rc = run.reduce((a, b) => a + b, 0);
      assert.ok(revenue - cost - rc > 0, `${c.owner}: a profit in every variant`);
      assert.ok(revenue - cost > rc);
    }
  }
  // the sorting step: each bucket holds what the teaching screen put there
  const sort = resolveStep(raw('records', 'sort-expenses'), makeRng(1), 'x');
  const want = { 0: /beans|cups/i, 1: /pitch|insurance|card reader/i, 2: /present|own account/i };
  for (const it of sort.items) assert.ok(want[it.bucket].test(it.text), it.text);
  const traps = resolveStep(raw('records', 'traps'), makeRng(1), 'x');
  for (const it of traps.items) assert.equal(it.bucket, /unrecorded|from memory|as the week's profit/.test(it.text) ? 1 : 0, it.text);
});

/* ------------------------------------------------------- 3. generated steps */

test('records: generated steps', () => {
  eachVariant('records', 'cash-book', (s) => {
    // read the table the learner sees, line by line
    const lines = s.template.split('\n').slice(2).map((line) => line.split('|').slice(1, -1).map((c) => c.trim()));
    const opening = dollars(lines[0][4])[0];
    let bal = opening; let tin = 0; let tout = 0; const want = [];
    for (const cells of lines.slice(1, -1)) {
      const cin = dollars(cells[2])[0]; const cout = dollars(cells[3])[0];
      assert.ok((cin == null) !== (cout == null), 'each line moves money one way');
      bal += (cin || 0) - (cout || 0); tin += cin || 0; tout += cout || 0;
      assert.ok(bal >= 0);
      want.push(bal);
    }
    assert.deepEqual(blanksOf(s), [...want, tin, tout]);
    assert.equal(opening + tin - tout, want[want.length - 1], 'the check at the end holds');
    quotes(s, want[want.length - 1]);
    assert.ok(/Fill in the balance/.test(s.text));
  }, 20);

  eachVariant('records', 'build-pnl', (s, text) => {
    const [rev] = grab(/Sales came to \*\*\\\$([\d,]+)\*\*/, text).map(number);
    const rows = s.text.split('\n').filter((l) => /^\|/.test(l.trim())).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
    let sold = 0; let run = 0;
    for (const [, category, amount] of rows) {
      if (category === 'cost of what was sold') sold += dollars(amount)[0];
      else if (category === 'other running cost') run += dollars(amount)[0];
      else assert.fail(`unknown category ${category}`);
    }
    assert.ok(rows.length >= 4);
    assert.deepEqual(blanksOf(s), [sold, rev - sold, run, rev - sold - run]);
    assert.equal(dollars(s.template)[0], rev, 'the template starts from the revenue in the question');
    quotes(s, rev - sold - run);
  }, 20);

  eachVariant('records', 'margin', (s, text, made) => {
    const [rev] = grab(/\| Revenue \| \\\$([\d,]+) \|/, text).map(number);
    const [gross] = grab(/\| Gross profit \| \\\$([\d,]+) \|/, text).map(number);
    const [net] = grab(/\| Net profit \(before tax\) \| \\\$([\d,]+) \|/, text).map(number);
    const [which] = grab(/What is the (net|gross) margin\?/, text);
    const part = which === 'net' ? net : gross;
    assert.equal(s.answer * rev, part * 100, 'margin is the profit out of every hundred of revenue');
    assert.equal(s.unit, '%');
    assert.ok(Number.isInteger(s.answer) && net < gross && gross < rev);
    assert.ok([8, 10, 20, 30, 40, 50].includes(rev / 100), 'by hand: a division by 8 or by a whole number of tens');
    // the three slips: the other margin, the profit in dollars, the share used up
    const slips = made.wrong.map((w) => w[0]);
    const otherMargin = (which === 'net' ? gross : net) * 100 / rev;
    assert.ok(slips.includes(otherMargin) && slips.includes(part), 'the other margin and the profit in dollars are named slips');
    if (100 - s.answer !== s.answer && 100 - s.answer !== otherMargin) assert.ok(slips.includes(100 - s.answer), 'the share used up is a named slip');
    assert.ok(!slips.includes(s.answer));
    assert.equal(new Set(slips).size, slips.length);
    assert.ok(flat(s.explain).includes(`**${s.answer}%**`));
  }, 20);

  eachVariant('records', 'sales-tax', (s, text, made) => {
    const [rate] = grab(/tax on sales is \*\*(\d+)%\*\*/, text).map(number);
    const [price] = grab(/at \*\*\\\$([\d,.]+) before tax\*\*/, text).map(number);
    const [n] = grab(/This month (\d+) /, text).map(number);
    assert.equal(rate, FACTS.verdia.salesTax);
    assert.ok(text.includes('In Verdia, an invented country'));
    // in cents: what the customers paid, less the revenue
    const paidCents = n * (price * 100 + price * rate);
    const taxCents = paidCents - n * price * 100;
    assert.equal(s.answer * 100, taxCents);
    assert.ok(Number.isInteger(s.answer), 'a whole number of dollars');
    const slips = made.wrong.map((w) => w[0]);
    assert.ok(slips.includes(n * price) && slips.some((v) => Math.abs(v * 100 - paidCents) < 1e-6) && slips.some((v) => Math.abs(v * 100 - price * rate) < 1e-6));
    quotes(s, s.answer);
    // the ungraded table of real thresholds sits in the explanation, with its year
    for (const [country, [tax, threshold]] of Object.entries(FACTS.thresholds)) assert.ok(s.explain.includes(`| ${country} | ${tax} | ${threshold} a year |`), country);
    assert.ok(s.explain.includes('Register above (2026)') && /national tax authority/.test(s.explain));
  }, 20);

  eachVariant('records', 'not-yours', (s, text) => {
    const [rate] = grab(/sets? aside \*\*(\d+)%\*\* of the profit for the tax on profit/, text).map(number);
    const [account] = grab(/account holds \*\*\\\$([\d,]+)\*\*/, text).map(number);
    const [salesTax] = grab(/includes \*\*\\\$([\d,]+)\*\* of sales tax/, text).map(number);
    const [profit] = grab(/profit for the three months was \*\*\\\$([\d,]+)\*\*/, text).map(number);
    assert.equal(rate, FACTS.verdia.setAside);
    const aside = profit / 100 * rate;
    assert.deepEqual(blanksOf(s), [aside, salesTax + aside, account - salesTax - aside]);
    assert.ok(account - salesTax - aside > 0 && Number.isInteger(aside));
  }, 20);
});

test('finding-customers: generated steps', () => {
  eachVariant('finding-customers', 'conversion', (s, text, made) => {
    const [n, b] = [...text.matchAll(/\*\*([\d,]+)\*\*/g)].slice(0, 2).map((m) => number(m[1]));
    assert.ok(b < n && b >= 2 && Number.isInteger(b));
    assert.equal(s.answer * n, b * 100, 'the rate is buyers out of every hundred offered');
    assert.equal(s.unit, '%');
    assert.ok(/conversion rate/.test(text));
    const kept = made.wrong.map((w) => w[0]).filter((v) => v !== s.answer);
    assert.ok(kept.includes(s.answer / 100), 'the decimal form is a named slip');
    assert.ok(flat(s.explain).includes(`**${s.answer}%**`));
  }, 20);

  eachVariant('finding-customers', 'winning', (s, text) => {
    const [spend] = grab(/spent \*\*\\\$([\d,]+)\*\*/, text).map(number);
    const [won] = grab(/won \*\*(\d+)\*\* new customers/, text).map(number);
    const [per] = grab(/contribution of \*\*\\\$([\d,]+)\*\*/, text).map(number);
    const [times] = grab(/buys about \*\*(\d+)\*\* times?/, text).map(number);
    // cost to win: found by repeated subtraction instead of division
    let cost = 0; let left = spend; while (left > 0) { left -= won; cost++; }
    assert.equal(left, 0, 'the cost per customer is a whole number of dollars');
    let worth = 0; for (let i = 0; i < times; i++) worth += per;
    assert.notEqual(cost, worth, 'never a tie');
    assert.deepEqual(blanksOf(s), [cost, worth, worth > cost ? 'more' : 'less']);
    quotes(s, Math.abs(worth - cost));
  }, 20);
});

test('testing: generated steps', () => {
  // the test's own key: in each plan, the assumption that nobody has tried and that the plan cannot do without
  const KEY = { Mei: /Parents will pay/, 'Kofi and Lena': /Enough commuters will stop/, Priya: /will pay \\\$45 for a hoodie/, Amara: /never tasted it will order/ };
  const seenWho = new Set();
  eachVariant('testing', 'which-first', (s, text) => {
    const who = Object.keys(KEY).find((w) => text.startsWith(w));
    assert.ok(who, 'the case is one of the four');
    seenWho.add(who);
    const right = s.options.find((o) => o.correct);
    assert.ok(KEY[who].test(right.text), right.text);
    assert.equal(s.options.length, 4);
    // the text gives the evidence for each and leaves the "how bad if wrong" to the learner:
    // two lines are untried, the right one and one that would not sink the plan, and no line says which
    const bullets = s.text.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('- *'));
    assert.equal(bullets.length, 4);
    for (const o of s.options) {
      const line = bullets.find((l) => l.includes(`*${o.text}.*`));
      assert.ok(line, `the question lists "${o.text}"`);
      const untried = /Never tried|Nobody has been/.test(line);
      const harmless = /plan survives either way/.test(o.why || '');
      assert.equal(untried, !!o.correct || harmless, line);
      if (!o.correct) assert.ok(o.why && o.why.length > 15);
    }
    assert.equal(bullets.filter((l) => /Never tried|Nobody has been/.test(l)).length, 2);
    const fatal = /Without it|depends on it|change little/;
    assert.ok(!fatal.test(s.text), 'the question does not give the verdict away');
    assert.ok(fatal.test(s.explain), 'the explanation says why it is fatal');
  }, 20);
  assert.equal(seenWho.size, H.FIRST_TESTS.length);

  // the ladder: the test's own reading of each rung
  const RUNG = [/\b(cousin|friend|neighbour|brother)\b/, /\b(asks|picks it up)\b/, /\b(email|phone number|waiting list|signs up)\b/, /\b(pays|deposit)\b/, /\b(second|two more)\b/];
  eachVariant('testing', 'ladder', (s) => {
    assert.equal(s.items.length, 5);
    s.items.forEach((item, i) => {
      assert.ok(RUNG[i].test(item), `rung ${i + 1}: ${item}`);
      if (i < 3) assert.ok(!/\bpays\b|deposit|buys/.test(item), `rung ${i + 1} is before any money: ${item}`);
      if (i === 3) assert.ok(!RUNG[4].test(item), `rung 4 is a first payment: ${item}`);
    });
    assert.ok(/weakest evidence .* to the strongest/.test(flat(s.text)));
  }, 4);
  assert.equal(H.LADDERS.length, 4);
  assert.equal(H.LADDER_RUNGS.length, 5);
});

test('funding: generated steps', () => {
  eachVariant('funding', 'compare', (s, text) => {
    const [amount] = grab(/A loan of \\\$([\d,]+) at/, text).map(number);
    const [loanPct] = grab(/at \*\*(\d+)%\*\* interest a year/, text).map(number);
    const [paid, sharePct] = grab(/An investor pays \\\$([\d,]+) for \*\*(\d+)%\*\* of the business/, text).map(number);
    const [profit] = grab(/a profit of \*\*\\\$([\d,]+)\*\*/, text).map(number);
    assert.equal(paid, amount, 'both offers are for the same sum');
    // per hundred: count the hundreds, then multiply
    const interest = (amount / 100) * loanPct;
    const part = (profit / 100) * sharePct;
    assert.ok(Number.isInteger(interest) && Number.isInteger(part) && interest !== part);
    assert.deepEqual(blanksOf(s), [interest, part, interest > part ? 'loan' : 'share']);
    quotes(s, Math.abs(interest - part));
  }, 20);

  // the test's own reading of each scenario
  const kindOf = (text) => {
    if (/ask for nothing in return/.test(text)) return 'donation';
    if (/owns? \d+% of the business|owner of a small part|a fifth of each year's profit is hers/.test(text)) return 'equity';
    if (/now for a (T-shirt|set of sauces)/.test(text)) return 'reward';
    if (/never pays it back|repays nothing/.test(text)) return 'grant';
    if (/with interest|pays him \\\$1,100/.test(text)) return 'loan';
    return null;
  };
  const LABEL = { grant: /^A grant$/, loan: /^A loan$/, equity: /^Equity/, reward: /^Reward crowdfunding/, donation: /^A donation$/ };
  const seen = new Set();
  eachVariant('funding', 'which-kind', (s, text) => {
    const kind = kindOf(text);
    assert.ok(kind, 'the scenario can be read');
    seen.add(kind);
    assert.equal(s.options.length, 5);
    assert.ok(LABEL[kind].test(s.options.find((o) => o.correct).text), `${kind}: ${s.options.find((o) => o.correct).text}`);
  }, 8);
  assert.deepEqual([...seen].sort(), ['donation', 'equity', 'grant', 'loan', 'reward']);
  assert.ok(H.MONEY_CASES.length >= 10);
  for (const c of H.MONEY_CASES) assert.equal(kindOf(c.text), c.kind, c.text);
});

/* ------------------------------------------------------- 4. interact steps */

test('finding-customers: the funnel exercise accepts exactly the settings that reach the target', () => {
  const step = raw('finding-customers', 'make-it-pay');
  const w = step.widget;
  assert.equal(w.type, 'sales-funnel');
  const [rmin, rmax] = w.stages[0].range; const [pmin, pmax] = w.value.range;
  let ok = 0; let total = 0;
  for (let rate = rmin; rate <= rmax; rate++) for (let times = pmin; times <= pmax; times++) {
    // worked out here in cents: customers, what each cost, what each is worth
    const customers = Math.round(w.reach * rate / 100);
    const want = customers > 0 && w.value.perPurchase * times * customers >= 2 * w.spend;
    const f = funnelFacts({ reach: w.reach, rates: [rate], spend: w.spend, perPurchase: w.value.perPurchase, purchases: times });
    const verdict = step.check({ rates: { buy: rate }, purchases: times, customers: f.customers, costPerCustomer: f.costPerCustomer, worth: f.worth, gain: f.gain });
    assert.equal(verdict === true, want, `rate ${rate}%, buys ${times} times: ${verdict}`);
    if (verdict !== true) assert.ok(typeof verdict === 'string' && verdict.length > 20);
    total++; if (want) ok++;
  }
  // in whole numbers: 6 customers for each point of the rate, so the target is rate x times >= 5
  assert.equal(ok, 22, `${ok} of ${total} settings pass`);
  assert.equal(total, 30);
  // the starting position fails and the stated solution passes
  const at = (rate, times) => { const f = funnelFacts({ reach: w.reach, rates: [rate], spend: w.spend, perPurchase: w.value.perPurchase, purchases: times }); return step.check({ ...f, purchases: times }); };
  assert.notEqual(at(w.stages[0].rate, w.value.purchases), true);
  assert.equal(at(step.solution.rates.buy, step.solution.purchases), true);
  assert.equal(at(5, 1), true, 'the other road in the explanation: 5 buyers in every 100');
  assert.ok(typeof step.check({ costPerCustomer: null, worth: 8 }) === 'string');
});

test('testing: the sampling model and its statement about samples of five', () => {
  const step = raw('testing', 'small-sample');
  assert.equal(step.graded, false);
  assert.equal(step.widget.type, 'sampler');
  assert.equal(step.widget.share, 0.4);
  assert.deepEqual(step.widget.rows.map((x) => x.n), [5, 50]);
  assert.notEqual(step.check({ counts: [0, 0] }), true);
  assert.notEqual(step.check({ counts: [19, 30] }), true);
  assert.notEqual(step.check({ counts: [20, 9] }), true);
  assert.equal(step.check({ counts: [20, 10] }), true);
  assert.equal(step.check(step.solution), true);
  // "about 9 samples of 5 in every 100 show 80% or more": drawn without replacement from 400 buyers in 1,000
  const choose = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = v * (n - k + i) / i; return v; };
  const hyper = (k) => choose(400, k) * choose(600, 5 - k) / choose(1000, 5);
  const p = hyper(4) + hyper(5);
  assert.equal(Math.round(p * 100), 9);
  // and with replacement, as a second route
  const binom = 5 * 0.4 ** 4 * 0.6 + 0.4 ** 5;
  assert.equal(Math.round(binom * 100), 9);
  assert.ok(flat(step.explain).includes('About 9 samples of 5 in every 100 show 80% or more'));
  assert.ok(flat(step.text).includes('4 of them buy a jar: 80%') && flat(step.text).includes('40 of every 100'));
  // the final design step: the test's own answers
  const design = resolveStep(raw('testing', 'design'), makeRng(1), 'x');
  assert.deepEqual(blanksOf(design), ['Price', 'One-week pilot', '15 or more order each day']);
  assert.equal(15 * 100 / 60, 25, 'the pass mark is a quarter of the office of 60');
  // the fixed sorting and matching steps
  const plan = resolveStep(raw('testing', 'known-or-assumed'), makeRng(1), 'x');
  for (const it of plan.items) assert.equal(it.bucket, /quote|invoices|contract/.test(it.text) ? 0 : 1, it.text);
  const match = resolveStep(raw('testing', 'match-tests'), makeRng(1), 'x');
  const pairKey = [[/buy breakfast/, /what they ate this morning/], [/like this roll/, /bite-sized pieces/], [/pay \\\$5/, /paid orders/], [/make 40 rolls/, /one week only/]];
  match.pairs.forEach(([a, b], i) => assert.ok(pairKey[i][0].test(a) && pairKey[i][1].test(b), `${a} / ${b}`));
});

test('funding: the crossing-point graph accepts only the profit at which the two offers cost the same', () => {
  const step = raw('funding', 'same-cost');
  const p = step.widget.params.profit;
  assert.equal(step.widget.type, 'plot');
  let hits = 0;
  for (let profit = p.min; profit <= p.max; profit += p.step) {
    const quarter = profit / 4;
    const verdict = step.check({ profit });
    assert.equal(verdict === true, quarter === FACTS.offers.interest, `profit ${profit}`);
    if (verdict !== true) {
      assert.ok(verdict.includes(quarter > 400 ? 'smaller' : 'larger'), verdict);
      assert.ok(dollars(verdict).includes(quarter), `the message states the quarter at ${profit}: ${verdict}`);
    } else hits++;
  }
  assert.equal(hits, 1);
  assert.equal(step.solution.profit, FACTS.offers.same);
  assert.notEqual(step.check({ profit: p.value }), true, 'the starting position is not the answer');
  assert.deepEqual(step.widget.fns.map((f) => f.expr), ['400', '0.25*x']);
  // the fixed steps of the lesson, by the test's own key
  const liab = resolveStep(raw('funding', 'liability'), makeRng(1), 'x');
  for (const it of liab.items) assert.equal(it.bucket, /sole trader|ordinary partnership|signed a personal guarantee/.test(it.text) ? 0 : 1, it.text);
  const mixed = resolveStep(raw('funding', 'mixed'), makeRng(1), 'x');
  for (const o of mixed.options) assert.equal(!!o.correct, /even in a year with no profit|every future year|personal guarantee can make/.test(o.text), o.text);
  const forms = resolveStep(raw('funding', 'match-forms'), makeRng(1), 'x');
  const formKey = { 'Sole trader': /same in law/, 'Ordinary partnership': /debts the others ran up/, 'Limited company': /separate legal person/, 'Co-operative': /members/, 'Charity or non-profit': /purpose/ };
  for (const [a, b] of forms.pairs) assert.ok(formKey[a].test(b), `${a} / ${b}`);
  const src = resolveStep(raw('funding', 'match-sources'), makeRng(1), 'x');
  const srcKey = [[/profits/, /Nothing owed/], [/grant/, /Not repaid, but spent as agreed/], [/loan/, /Repaid with interest/], [/Equity/, /share of all future profit/]];
  src.pairs.forEach(([a, b], i) => assert.ok(srcKey[i][0].test(a) && srcKey[i][1].test(b), `${a} / ${b}`));
});

/* ------------------------------------------------------------------ 5. care */

test('care: no request for the learner\'s own figures, no named company, no advice, no promise', () => {
  const personal = /\b(your|enter your|type your|tell us your) (own )?(business|idea|income|salary|wage|wages|pay|savings|debt|debts|rent|spending|balance|sales|revenue|profit|prices?|costs?|customers|bank details)\b|how much do you (earn|owe|save|spend|charge)|enter your|what is your (price|profit|revenue)/i;
  const brands = /\b(Etsy|eBay|Amazon|Shopify|Alibaba|PayPal|Stripe|Square|SumUp|Zettle|Venmo|Visa|Mastercard|QuickBooks|Xero|FreshBooks|Sage|Wave|Excel|Kickstarter|Indiegogo|GoFundMe|Crowdcube|Seedrs|Patreon|Kiva|Facebook|Instagram|TikTok|Google|YouTube|WhatsApp|Zoom|Uber|Airbnb|Starbucks|Barclays|HSBC|Chase|Wells Fargo|Shark Tank|Dragons' Den)\b/;
  const advice = /\b(you should|you must|you need to|we recommend|I recommend|our pick|the best (bank|app|site|platform|marketplace|loan|way to (fund|borrow))|always (borrow|incorporate|register)|never borrow|quit your job|be your own boss|anyone can succeed|guaranteed|get rich|passive income|hustle)\b/i;
  for (const id of LESSONS) {
    for (const { step, t } of allText(id)) {
      // the only "you" sums are made-up people's; the personal reflections ask for a thought, not a figure
      assert.ok(!personal.test(t), `${id}/${step.id} asks for the learner's own figures: ${t}`);
      assert.ok(!brands.test(t), `${id}/${step.id} names a company or product: ${t}`);
      assert.ok(!advice.test(t.replace(/personally guaranteed|personal guarantee[sd]?/gi, '')), `${id}/${step.id} reads as advice or a promise: ${t}`);
      assert.ok(!/[–—]/.test(t), `${id}/${step.id}: a dash used as punctuation in: ${t}`);
      assert.ok(!/undefined|NaN|\[object/.test(t), `${id}/${step.id}: stray value in: ${t}`);
    }
    // no numeric, fill or short step is about "you": every sum belongs to a named, made-up person
    for (const step of lessons[id].steps) if (['numeric', 'fill', 'short', 'slider'].includes(step.type)) {
      for (let k = 0; k < 20; k++) assert.ok(!/\byou(r)?\b/i.test(flat(resolveStep(step, makeRng(k + 3), step.id).text)), `${id}/${step.id} is about a made-up person`);
    }
  }
  // debt and closing are discussed without judgement
  const g = flat(raw('funding', 'guarantee').explain);
  assert.ok(/not a reason to think badly of anyone/.test(g));
  assert.ok(/not a verdict on the person/.test(textOfStep('testing', 'teach-sunk')));
  assert.ok(/no general answer/.test(flat(raw('funding', 'same-cost').explain)));
  assert.ok(/No shape is the best one/.test(flat(raw('funding', 'match-forms').explain)));
  // where the rules live: the four places a person can ask
  const rules = textOfStep('funding', 'teach-rules');
  for (const w of ['national tax authority', 'local authority', 'small-business advice service', 'accountant']) assert.ok(rules.includes(w), w);
  for (const w of ['Registration', 'Licences', 'Insurance', 'Tax']) assert.ok(rules.includes(`**${w}`), w);
  // ethics of testing
  const ethics = textOfStep('testing', 'teach-ethics');
  assert.ok(/Never take payment for something you may not be able to deliver without saying so plainly/.test(ethics));
  for (const w of ['hygiene', 'safety', 'refunds']) assert.ok(ethics.includes(w), w);
});

test('care: every real-world figure in a lesson is in the helper\'s fact tables, with its source and year', () => {
  // real places are named only on these steps; everywhere else the lessons are about made-up people in no named country
  const REAL = { records: ['mixed', 'teach-sales-tax', 'sales-tax'], 'finding-customers': [], testing: [], funding: ['teach-sources', 'liability', 'teach-purpose'] };
  const place = /\b(United Kingdom|United States|Australia|Canada|Germany|India|New Zealand|European Union|UK|US|EU|Britain|America)\b/;
  for (const id of LESSONS) for (const { step, t } of allText(id)) {
    if (place.test(t)) assert.ok(REAL[id].includes(step.id), `${id}/${step.id} names a real place: ${t}`);
  }
  // records/mixed: the years for keeping records, with the source named beside them
  const mixed = flat(raw('records', 'mixed').explain);
  for (const rk of H.RECORD_KEEPING) assert.ok(mixed.includes(rk.source) && mixed.includes(String(rk.asOf)), rk.country);
  assert.ok(mixed.includes(`In the United Kingdom it is at least ${FACTS.recordYears['United Kingdom']} years after the tax return is due for a self-employed person. A company's records, and records of the tax on sales, are kept for at least ${FACTS.companyRecordYears} years.`));
  assert.ok(mixed.includes(`In Australia it is ${FACTS.recordYears.Australia} years (`));
  // records/teach-sales-tax: names only, no figure about a real country; the sums are Verdia's
  const st = textOfStep('records', 'teach-sales-tax');
  for (const n of H.SALES_TAX_NAMES) assert.ok(st.includes(n.where), n.where);
  assert.ok(st.includes('In Verdia, an invented country'));
  // records/sales-tax: the thresholds (checked row by row in the generated test above) are the helper's
  const tax = resolveStep(raw('records', 'sales-tax'), makeRng(3), 'x');
  for (const t of H.REGISTRATION_THRESHOLDS) assert.ok(tax.explain.includes(t.threshold) && tax.explain.includes(String(t.asOf)));
  assert.ok(!place.test(tax.text), 'the graded question itself is set in the invented country');
  // funding/teach-sources: the one statistic, with country, year and source in the sentence
  const src = textOfStep('funding', 'teach-sources');
  const sc = H.STARTUP_CAPITAL;
  assert.ok(src.includes(`In a ${sc.country} survey for ${sc.year}, ${FACTS.startupCapital.said}`) && src.includes(sc.source));
  // funding/teach-purpose: one real example of a purpose-built form, with its country (gov.uk)
  const forms = textOfStep('funding', 'teach-purpose');
  assert.ok(forms.includes('such as the community interest company in the United Kingdom'));
  // funding/liability: the names of the two basic forms, in the explanation only, each from the helper
  const liab = resolveStep(raw('funding', 'liability'), makeRng(1), 'x');
  for (const f of H.LEGAL_FORMS) assert.ok(liab.explain.includes(f.one) && liab.explain.includes(f.company) && liab.explain.includes(f.country), f.country);
  assert.ok(liab.explain.includes(String(H.LEGAL_FORMS_YEAR)));
  assert.ok(!place.test([liab.text, ...liab.items.map((it) => it.text), ...liab.buckets].join(' ')));
  // no other percentage or large figure is attached to the real world: every "%" outside the steps above
  // belongs to a made-up business or to Verdia
  for (const id of LESSONS) for (const step of lessons[id].steps) {
    if (REAL[id].includes(step.id)) continue;
    const t = visible(resolveStep(step, makeRng(2), step.id)).join(' ');
    assert.ok(!/\b(survey|study|statistics|according to|on average, businesses|per cent of (all )?(businesses|start-ups|firms))\b/i.test(t), `${id}/${step.id} cites something that is not in the fact tables: ${flat(t).slice(0, 200)}`);
  }
  // graded steps never depend on a real country's rules
  for (const id of LESSONS) for (const step of lessons[id].steps) if (isGraded(step)) {
    for (let k = 0; k < 10; k++) {
      const s = resolveStep(step, makeRng(40 + k), step.id);
      const asked = [s.text, s.template || '', ...(s.options || []).map((o) => o.text), ...(s.items || []).map((it) => (typeof it === 'string' ? it : it.text)), ...(s.pairs || []).flat()].join(' ');
      assert.ok(!place.test(asked), `${id}/${step.id}: a graded question names a real country`);
    }
  }
});

test('care: money is written as money, and figures have alt texts', () => {
  for (const id of LESSONS) {
    for (const { step, t } of allText(id)) {
      const rest = t.replace(/\\\$/g, '');
      assert.ok(!/\$\d/.test(rest), `${id}/${step.id}: an unescaped dollar amount in: ${t}`);
      assert.ok(!/\\\$-?\d[\d,]*\.\d(?!\d)/.test(t), `${id}/${step.id}: an amount with one decimal place in: ${t}`);
    }
    for (const step of lessons[id].steps) {
      const s = resolveStep(step, makeRng(1), step.id);
      for (const fig of [...(s.figures || []), ...(s.widget ? [s.widget] : [])]) {
        assert.ok(fig.alt && fig.alt.length > 40, `${id}/${step.id}: ${fig.type} has an alt text`);
        assert.ok(!/\$/.test(fig.alt), `${id}/${step.id}: the alt text spells out the currency`);
        assert.notEqual(fig.type, 'body-map');
        assert.notEqual(fig.type, 'photo');
        if (fig.type === 'svg') assert.ok(/^A diagram/.test(fig.alt), `${id}/${step.id}: a diagram says that it is one`);
      }
    }
  }
});

/* --------------------------------------------------------- 6. widget logic */

test('sales-funnel: the people at each stage', () => {
  assert.deepEqual(funnelCounts(500, [20, 50, 50]), [500, 100, 50, 25]);
  assert.deepEqual(funnelCounts(600, [2]), [600, 12]);
  assert.deepEqual(funnelCounts(100, []), [100]);
  assert.deepEqual(funnelCounts(0, [50, 50]), [0, 0, 0]);
  assert.deepEqual(funnelCounts(10, [25]), [10, 3], 'people are whole: 2.5 rounds to 3');
  assert.deepEqual(funnelCounts(250, [150, -20]), [250, 250, 0], 'rates are held between 0 and 100');
  assert.deepEqual(funnelCounts(undefined, [50]), [0, 0]);
  // a later stage is never larger than the one before it
  for (let reach = 0; reach <= 1000; reach += 37) for (const a of [0, 1, 7, 33, 50, 99, 100]) for (const b of [0, 2, 50, 100]) {
    const c = funnelCounts(reach, [a, b]);
    assert.ok(c[1] <= c[0] && c[2] <= c[1] && c.every((v) => Number.isInteger(v) && v >= 0));
  }
});

test('sales-funnel: conversion, cost to win a customer and what a customer is worth', () => {
  const f = funnelFacts({ reach: 600, rates: [2], spend: 120, perPurchase: 8, purchases: 1 });
  assert.deepEqual([f.people, f.customers, f.conversion, f.costPerCustomer, f.worth, f.gain, f.pays], [[600, 12], 12, 2, 10, 8, -2, false]);
  const g = funnelFacts({ reach: 600, rates: [2], spend: 120, perPurchase: 8, purchases: 3 });
  assert.deepEqual([g.worth, g.gain, g.pays], [24, 14, true]);
  // the customers stage need not be the last one
  const k = funnelFacts({ reach: 500, rates: [20, 50, 50, 40], customersAt: 3 });
  assert.deepEqual([k.people, k.customers, k.conversion], [[500, 100, 50, 25, 10], 25, 5]);
  assert.deepEqual([k.costPerCustomer, k.worth, k.gain, k.pays], [null, null, null, null]);
  // nobody buys: no cost per customer, and no verdict
  const z = funnelFacts({ reach: 40, rates: [1], spend: 50, perPurchase: 5 });
  assert.deepEqual([z.customers, z.costPerCustomer, z.gain, z.pays], [0, null, null, null]);
  // nobody reached: a rate of zero, not a division by zero
  assert.equal(funnelFacts({ reach: 0, rates: [50] }).conversion, 0);
  // rounding: to one decimal place for the rate, to the cent for the cost
  const r3 = funnelFacts({ reach: 300, rates: [1], spend: 100, perPurchase: 2.5, purchases: 3 });
  assert.deepEqual([r3.customers, r3.conversion, r3.costPerCustomer, r3.worth, r3.gain], [3, 1, 33.33, 7.5, -25.83]);
  assert.equal(funnelFacts({ reach: 700, rates: [1] }).conversion, 1);
  assert.equal(funnelFacts({ reach: 30, rates: [10] }).conversion, 10);
  // exactly even is not "pays"
  assert.equal(funnelFacts({ reach: 100, rates: [10], spend: 80, perPurchase: 8 }).pays, false);
  // against a plain derivation over a grid
  for (let reach = 100; reach <= 1000; reach += 150) for (let rate = 1; rate <= 30; rate += 7) for (let times = 1; times <= 4; times++) {
    const x = funnelFacts({ reach, rates: [rate], spend: 90, perPurchase: 6, purchases: times });
    const customers = Math.round(reach * rate / 100);
    assert.equal(x.customers, customers);
    assert.ok(Math.abs(x.costPerCustomer - 90 / customers) <= 0.005 + 1e-9);
    assert.equal(x.worth, 6 * times);
    assert.equal(x.pays, x.worth - x.costPerCustomer > 0);
  }
});

test('sales-funnel: the gallery examples and the lesson specs are well formed', () => {
  assert.ok(funnelExamples.length >= 2);
  const specs = [...funnelExamples.map((e) => e.spec), resolveStep(raw('finding-customers', 'teach-funnel'), makeRng(1), 'x').figures[0], raw('finding-customers', 'make-it-pay').widget];
  for (const spec of specs) {
    assert.equal(spec.type, 'sales-funnel');
    assert.ok(spec.alt && spec.alt.length > 40);
    assert.ok(spec.reach > 0 && spec.stages.length >= 1);
    assert.equal(new Set(spec.stages.map((st) => st.id)).size, spec.stages.length);
    for (const st of spec.stages) {
      assert.ok(st.rate >= 0 && st.rate <= 100 && st.label);
      if (st.range) assert.ok(st.range[0] <= st.rate && st.rate <= st.range[1] && st.range[0] >= 0 && st.range[1] <= 100);
    }
    if (spec.customers) assert.ok(spec.stages.some((st) => st.id === spec.customers));
    if (spec.value) assert.ok(spec.value.perPurchase > 0 && spec.value.range[0] <= spec.value.purchases && spec.value.purchases <= spec.value.range[1]);
  }
  for (const e of funnelExamples) assert.ok(e.title.startsWith('sales-funnel'));
});

/* -------------------------------------------------------------- completeness */

test('joins with lessons 3 to 6: the same people keep the same numbers', async () => {
  const numbers = await import('../content/courses/business/helpers-numbers.js');
  const offer = await import('../content/courses/business/helpers-offer.js');
  // the coffee cart: the price of a cup, and the fixed costs in the generated statement
  assert.equal(FACTS.coffee.price, numbers.CART.price, 'a coffee costs what it costs in lessons 5 and 6');
  const cart = H.PNL_CASES.find((c) => c.owner === 'Kofi and Lena');
  for (const pick of [0, 1]) assert.equal(cart.running.reduce((t, [, amounts]) => t + amounts[Math.min(pick, amounts.length - 1)], 0), numbers.CART.fixedMonth);
  // Amara: December is a month of its own (twice the market jars of the spring), with the fixed costs of lesson 3
  const D = H.AMARA_DECEMBER;
  assert.ok(!numbers.SPRING.months.includes(D.month), 'the profit and loss month is not a month of the cash forecast');
  assert.deepEqual(D.running, offer.AMARA.fixed.map((f) => [f.label, f.cost]), 'her running costs are the fixed costs of lesson 3');
  assert.equal(D.running.reduce((t, [, v]) => t + v, 0), numbers.AMARA.fixedMonth);
  const extra = H.FIRST_TESTS.find((c) => c.who === 'Amara').others[0];
  assert.equal(number(/(\d+) more jars/.exec(extra.a)[1]), D.jars - numbers.SPRING.marketJars);
  assert.equal(number(/made (\d+) extra last December/.exec(extra.note)[1]), D.jars - numbers.SPRING.marketJars, 'what December showed she can make');
  // the worked cash book: one Saturday of market jars, a quarter of the month's pitch, and the shop's 40 jars
  const rows = H.CASH_BOOK_EXAMPLE.rows;
  assert.equal(rows.find((row) => /Pitch fee/.test(row.what)).out * 4, offer.AMARA.fixed[0].cost);
  assert.equal(rows.find((row) => /Market sales/.test(row.what)).in % numbers.AMARA.price, 0);
  assert.equal(rows.find((row) => /Shop pays/.test(row.what)).in, numbers.AMARA.shopJars * numbers.AMARA.shopPrice);
  // Tomás's box of brake cables costs what one box of lesson 3 costs
  const [n, cost] = /box of (\d+) brake cables costs him \\\$(\d+)/.exec(H.VAN_PLAN[1].text).slice(1).map(number);
  assert.ok(offer.BULK.find((b) => b.who === 'Tomás').packs.some(([pn, pc]) => pn === n && pc === cost));
});

test('every generated step of the four lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const gen = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(gen.slice().sort(), GENERATED[id].slice().sort(), `${id}: the list of generated steps is complete`);
    for (const g of gen) assert.ok(tested.has(`${id}/${g}`), `${id}/${g} is re-derived by a test`);
    assert.ok(gen.length >= 2, `${id}: generated practice`);
  }
});
