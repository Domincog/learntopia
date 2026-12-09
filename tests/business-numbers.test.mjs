// Independent checks of lessons 4 to 6 of "Starting a Small Business" (price-and-margin, break-even, cash).
//
// 1. Structure: ids as in course.js, step counts, teaching before every graded step, review steps, alt texts.
// 2. A second, separately typed table of the real-world facts the lessons state is compared with the tables
//    in content/courses/business/helpers-numbers.js and with the words on the screen.
// 3. The invented cast: the numbers these lessons take over from lessons 3 and 8 still agree with the other
//    authors' helper files, and every worked sum on a teaching screen is re-derived here by another route.
// 4. Every generated question is re-solved from its own wording: the numbers are parsed out of the text the
//    learner sees and the answer is worked out again (by counting or by brute force, not by the lesson's formula).
// 5. Every interact step is fed all the states its sliders can reach and must accept exactly those that
//    satisfy the instruction, as worked out here.
// 6. Unit tests of the break-even widget's exported logic.
// 7. Care: no request for the learner's own figures, no named company or product, no advice wording, every
//    real-world figure sourced, no dashes used as punctuation.
//
//   node --test tests/business-numbers.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/business/course.js';
import * as H from '../content/courses/business/helpers-numbers.js';
import { unitsNeeded, breakEvenFacts, quotient, examples as widgetExamples } from '../src/widgets/break-even.js';

const SEEDS = 200;
const LESSONS = ['price-and-margin', 'break-even', 'cash'];
/** Every generated step of the three lessons. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  'price-and-margin': ['contribution', 'markup-margin', 'convert', 'trace-back'],
  'break-even': ['be-units', 'beyond', 'opportunity'],
  cash: ['forecast', 'big-order', 'runway'],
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
/** A step as the learner meets it (generated steps with a fixed seed). */
const shown = (lesson, id, seed = 1) => resolveStep(raw(lesson, id), makeRng(seed), id);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const number = (s) => Number(String(s).replace(/,/g, ''));
const grab = (re, text, msg) => { const m = re.exec(text); assert.ok(m, `${msg || 'pattern'} ${re} not found in: ${text}`); return m.slice(1); };
const near = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} expected ${b}, got ${a}`);
/** Every amount of money written in a piece of lesson text ("\$1,234.50"), in order. */
const dollars = (text) => [...String(text).matchAll(/\\\$([\d,]+(?:\.\d+)?)/g)].map((m) => number(m[1]));
const toCents = (v) => Math.round(v * 100);
const figuresOf = (step) => [].concat(step.figures || step.figure || [], step.widget ? [step.widget] : []);

/** Every string a learner can see in a step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'expr', 'mode', 'kind', 'fill', 'unit', 'units', 'period', 'targetLabel']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
/** Everything a learner can read in a lesson: every step (generated ones in several variants), the recap and the next line. */
function lessonText(id) {
  const out = [];
  for (const step of lessons[id].steps) {
    if (typeof step.gen === 'function') for (let k = 0; k < 12; k++) out.push(...visible(resolveStep(step, makeRng(11 + 97 * k), step.id)));
    else out.push(...visible(step));
  }
  out.push(...lessons[id].recap, lessons[id].next || '');
  return out;
}
const blankNumbers = (s) => s.blanks.map((b) => (b.kind === 'select' ? b.answer : b.numbers[0]));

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
    texts.add(text + (s.template || ''));
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object|Infinity|\d\.\d{3,}/.test(str.replace(/0\.\d{3}…/g, '')), `stray value in: ${str}`);
      if (s.type === 'numeric') {
        const slips = (made.wrong || []).map((w) => Number(w[0]));
        const all = [s.answer, ...slips];
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          assert.ok(Math.abs(all[i] - all[j]) > 2 * (s.tolerance || 0) + 1e-9, `answer and slips must differ: ${all.join(', ')}`);
        }
      }
      assert.ok(s.explain.length > 20, 'has an explanation');
      assert.ok((s.hints || []).length >= 1, 'has a hint');
      verify(s, text, made);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  assert.ok(texts.size >= 3, `${lesson}/${id} has at least three variants (${texts.size})`);
  return texts.size;
}
/** The explanation quotes this amount of money. */
const quotes = (s, amount) => assert.ok(dollars(s.explain).some((v) => Math.abs(v - amount) < 0.006), `the explanation states ${amount}: ${flat(s.explain)}`);

/* ------------------------------------------------------------ 1. structure */

test('the three lessons are the ones course.js lists, in its order', () => {
  const listed = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(listed.slice(3, 6), LESSONS);
  for (const id of LESSONS) assert.equal(lessons[id].id, id);
});

test('each lesson has 12 to 18 steps, a recap of 3 to 5 lines and a next line', () => {
  for (const id of LESSONS) {
    const L = lessons[id];
    assert.ok(L.steps.length >= 12 && L.steps.length <= 18, `${id}: ${L.steps.length} steps`);
    assert.ok(L.recap.length >= 3 && L.recap.length <= 5, `${id}: recap of ${L.recap.length}`);
    assert.ok(L.next && L.next.startsWith('Next: '), `${id}: next line`);
    assert.equal(new Set(L.steps.map((s) => s.id)).size, L.steps.length, `${id}: step ids are unique`);
  }
});

test('teaching comes before asking, never three teaching screens in a row, and the learner does things', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps;
    const isGraded = (s) => s.type !== 'info' && s.type !== 'reflect' && s.mode !== 'predict' && s.graded !== false;
    assert.equal(steps[0].mode, 'predict', `${id} opens with a prediction`);
    assert.equal(steps.filter((s) => s.mode === 'predict').length, 1, `${id} has one prediction`);
    const firstInfo = steps.findIndex((s) => s.type === 'info');
    const firstGraded = steps.findIndex(isGraded);
    assert.ok(firstInfo >= 0 && firstInfo < firstGraded, `${id}: a teaching screen comes before the first graded step`);
    // every graded step has a teaching screen at most three steps before it
    steps.forEach((s, i) => {
      if (!isGraded(s)) return;
      assert.ok(steps.slice(Math.max(0, i - 3), i).some((t) => t.type === 'info'), `${id}/${s.id}: taught shortly before it is asked`);
      assert.ok(s.explain || typeof s.gen === 'function', `${id}/${s.id} has an explanation`);
    });
    for (let i = 2; i < steps.length; i++) assert.ok(!(steps[i].type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}: three info screens in a row at ${steps[i].id}`);
    assert.ok(steps.filter((s) => s.type === 'info').length >= 5, `${id}: at least five teaching screens`);
    const doing = steps.filter((s) => ['numeric', 'fill', 'interact', 'bucket', 'match', 'order', 'slider', 'reflect'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: at least two steps where the learner does more than pick an option`);
    const last = steps[steps.length - 1];
    assert.ok(['reflect', 'match', 'multi', 'bucket'].includes(last.type), `${id} ends with a reflection or a mixed check`);
  }
});

test('review steps: two to six per lesson, with their own id, generated when numeric, and able to stand alone', () => {
  for (const id of LESSONS) {
    const review = lessons[id].steps.filter((s) => s.review);
    assert.ok(review.length >= 2 && review.length <= 6, `${id}: ${review.length} review steps`);
    for (const s of review) {
      assert.ok(!/^s\d+$/.test(s.id), `${id}/${s.id} has an explicit id`);
      if (s.type === 'numeric' || s.type === 'fill') assert.equal(typeof s.gen, 'function', `${id}/${s.id} is generated`);
      const r = resolveStep(s, makeRng(3), s.id);
      assert.ok(!/as we (just )?saw|above|the last screen|earlier in this lesson/i.test(flat(r.text)), `${id}/${s.id} does not lean on an earlier screen`);
    }
  }
});

test('every figure has an alt text, and every widget type used is one that exists', async () => {
  for (const id of LESSONS) for (const step of lessons[id].steps) {
    const s = typeof step.gen === 'function' ? resolveStep(step, makeRng(1), step.id) : step;
    for (const fig of figuresOf(s)) {
      assert.ok(typeof fig.alt === 'string' && fig.alt.length > 15, `${id}/${step.id}: figure of type ${fig.type} has an alt text`);
      assert.ok(['svg', 'bars', 'plot', 'break-even'].includes(fig.type), `${id}/${step.id}: ${fig.type}`);
      assert.notEqual(fig.type, 'body-map');
    }
  }
});

/* ------------------------------------------------------ 2. real-world facts */

// Typed in from the sources, independently of helpers-numbers.js.
const FACTS = {
  // US Census Bureau, Annual Retail Trade Survey: gross margin as a percentage of sales, 2022
  retail: { year: 2022, all: 31.1, 'Grocery stores': 28.0, 'Clothing stores': 50.6, 'Furniture stores': 51.0, 'Electronics and appliance stores': 29.4 },
  // US Census Bureau, Annual Wholesale Trade Survey: gross margin as a percentage of sales, merchant wholesalers, 2022
  wholesale: { year: 2022, all: 20.3, Groceries: 16.2, 'Clothing and cloth': 43.7 },
  // JPMorgan Chase Institute, "Cash is King: Flows, Balances, and Buffer Days", September 2016
  buffer: { published: 2016, dataYear: 2015, businesses: 597000, medianDays: 27, quarterBelowDays: 13 },
};

test('fact tables: the helper agrees with a second copy typed from the sources', () => {
  assert.equal(H.RETAIL_MARGINS.year, FACTS.retail.year);
  assert.equal(H.RETAIL_MARGINS.country, 'United States');
  assert.equal(H.RETAIL_MARGINS.all, FACTS.retail.all);
  for (const row of H.RETAIL_MARGINS.rows) assert.equal(row.pct, FACTS.retail[row.kind], row.kind);
  assert.equal(H.WHOLESALE_MARGINS.year, FACTS.wholesale.year);
  assert.equal(H.WHOLESALE_MARGINS.all, FACTS.wholesale.all);
  for (const row of H.WHOLESALE_MARGINS.rows) assert.equal(row.pct, FACTS.wholesale[row.kind], row.kind);
  for (const key of Object.keys(FACTS.buffer)) assert.equal(H.CASH_BUFFER[key], FACTS.buffer[key], key);
  assert.equal(H.CASH_BUFFER.country, 'United States');
  for (const t of [H.RETAIL_MARGINS, H.WHOLESALE_MARGINS, H.CASH_BUFFER]) assert.ok(t.source.length > 10, 'each table names its source');
});

test('fact screens: the lessons state those figures, with country, year and source', () => {
  const shops = flat(raw('price-and-margin', 'teach-through-others').text);
  assert.match(shops, /United States, 2022/);
  assert.match(shops, /US Census Bureau, Annual Retail Trade Survey and Annual Wholesale Trade Survey, 2022/);
  assert.match(shops, /Grocery stores \| \\\$28 \|/);
  assert.match(shops, /Clothing stores \| \\\$51 \|/);
  assert.match(shops, /Distributors of groceries \| \\\$16 \|/);
  assert.match(shops, /Distributors of clothing and cloth \| \\\$44 \|/);
  assert.match(shops, /examples, not rules/);
  assert.equal(Math.round(FACTS.retail['Grocery stores']), 28);
  assert.equal(Math.round(FACTS.retail['Clothing stores']), 51);
  assert.equal(Math.round(FACTS.wholesale.Groceries), 16);
  assert.equal(Math.round(FACTS.wholesale['Clothing and cloth']), 44);

  const buffer = flat(raw('cash', 'teach-runway').text);
  assert.match(buffer, /597,000 small businesses in the United States \(JPMorgan Chase Institute, 2016, from bank accounts in 2015\)/);
  assert.match(buffer, /half of them held enough cash to cover 27 days or fewer/);
});

test('real figures appear only on those two teaching screens, never in a graded step', () => {
  for (const id of LESSONS) for (const step of lessons[id].steps) {
    const texts = typeof step.gen === 'function'
      ? Array.from({ length: 10 }, (_, k) => visible(resolveStep(step, makeRng(5 + 31 * k), step.id))).flat()
      : visible(step);
    const real = texts.some((t) => /United States|Census|JPMorgan|United Kingdom|\bUK\b|\bUS\b|Europe/.test(t));
    const allowed = (id === 'price-and-margin' && step.id === 'teach-through-others') || (id === 'cash' && step.id === 'teach-runway');
    assert.equal(real, allowed, `${id}/${step.id}: real-world figures ${allowed ? 'expected' : 'not expected'}`);
    if (real) assert.equal(step.type, 'info');
  }
});

/* --------------------------------------------- 3. the cast and the worked sums */

test('the cast: these lessons use the numbers that lessons 3, 7 and 8 use', async () => {
  const offer = await import('../content/courses/business/helpers-offer.js').catch(() => null);
  const growing = await import('../content/courses/business/helpers-growing.js').catch(() => null);
  if (offer) {
    assert.equal(H.AMARA.price, offer.AMARA.price, 'the price of a jar');
    near(H.AMARA.unitCost, offer.AMARA.unitCost, 1e-9, 'the variable cost of a jar');
    near(H.AMARA.makeCost, offer.AMARA.perGood, 1e-9, 'a good jar before the card fee');
    assert.equal(H.AMARA.fixedMonth, offer.AMARA.fixedMonth, 'her fixed costs in a month');
    assert.equal(H.TOMAS.hourly, offer.TOMAS.hourly, 'what Tomás could earn in an hour elsewhere');
  }
  if (growing) {
    assert.equal(H.PRIYA.shelf, growing.PRIYA_ADVERT.price, 'the price of a shirt in her web shop');
    assert.equal(H.PRIYA.webCost, growing.PRIYA_ADVERT.variableCost);
    assert.equal(H.PRIYA.webContribution, growing.PRIYA_ADVERT.contribution);
    const paid = growing.CASH_BOOK_EXAMPLE.rows.find((row) => /Shop pays August invoice/.test(row.what));
    assert.equal(H.AMARA.shopJars * H.AMARA.shopPrice, paid.in, 'the shop\'s invoice for a month\'s 40 jars, paid the month after');
    near(H.AMARA.makeCost, growing.AMARA_DECEMBER.unitCost, 1e-9, 'what goes into a jar');
  }
  assert.equal(H.AMARA.fixed.reduce((t, row) => t + row[1], 0), 300);
  assert.equal(H.CART.fixed.reduce((t, row) => t + row[1], 0), H.CART.fixedMonth);
  assert.equal(toCents(H.AMARA.makeCost) + toCents(H.AMARA.cardFee), toCents(H.AMARA.unitCost));
});

test('lesson 4, worked sums: the jar, the two percentages, the conversions, the discount and the three routes', () => {
  // the jar: 6.00 − 2.50, counted in cents
  const jar = flat(raw('price-and-margin', 'teach-contribution').text);
  assert.equal(600 - 250, 350);
  assert.match(jar, /\\\$6 − \\\$2\.50 = \*\*\\\$3\.50\*\*/);
  assert.match(jar, /\*\*gross profit\*\* per unit/);

  // a shirt that costs 8 and sells for 10: the gap is 25 hundredths of the cost and 20 hundredths of the price
  const two = flat(raw('price-and-margin', 'teach-two-ways').text);
  assert.equal(2 * 100, 25 * 8);
  assert.equal(2 * 100, 20 * 10);
  assert.match(two, /\\\$2 ÷ \\\$8 = 0\.25, and 0\.25 × 100 = \*\*25%\*\*/);
  assert.match(two, /\\\$2 ÷ \\\$10 = 0\.20, and 0\.20 × 100 = \*\*20%\*\*/);
  assert.match(two, /6 ÷ 4 = 1\.5, and 1\.5 × 100 = 150%/);

  // the table of pairs, each checked on goods that cost 300 (not the 100 of the lesson)
  const convert = flat(raw('price-and-margin', 'teach-convert').text);
  const [markups, margins] = [/Markup on cost \| (.*?) \| \|---/, /Margin on price\*\* \| (.*?) \|( A markup|$)/].map((re) => grab(re, convert)[0].split('|').map((x) => parseInt(x, 10)));
  assert.deepEqual(markups, [25, 50, 100, 300]);
  markups.forEach((m, i) => {
    const cost = 300; const price = cost + (cost * m) / 100;
    assert.equal(Math.round(((price - cost) / price) * 100), margins[i], `a markup of ${m}%`);
  });
  assert.match(convert, /\\\$50 ÷ \\\$150 = 0\.333…, which is \*\*33%\*\* to the nearest whole per cent/);
  assert.match(convert, /\\\$20 ÷ \\\$80 = 0\.25, which is \*\*25%\*\*/);

  // Tomás: adding half of 20 gives 30; the gap of 10 is a third of 30; a price of 40 leaves half
  const slip = raw('price-and-margin', 'add-half');
  const right = slip.options.find((o) => o.correct);
  assert.match(flat(right.text), /A 33% margin: \\\$10 out of \\\$30\. A 50% margin needs a price of \\\$40/);
  assert.equal(Math.round((10 / 30) * 100), 33);
  assert.equal((40 - 20) * 2, 40);
  assert.equal(slip.options.filter((o) => !o.correct).every((o) => o.why && o.why.length > 30), true);
  assert.equal(raw('price-and-margin', 'hook').answer, 33);

  // the discount: 50 shirts at 20, each costing 12; at 16 each leaves 4
  const cut = flat(raw('price-and-margin', 'teach-discount').text);
  const total = 50 * (20 - 12);
  assert.equal(total, 400);
  let shirts = 0; while (shirts * (16 - 12) < total) shirts++;
  assert.equal(shirts, 100);
  assert.match(cut, /a margin of 8 ÷ 20 = 0\.40, or 40%/);
  assert.match(cut, /20 × 20 ÷ 100 = \\\$4, so the price falls to \*\*\\\$16\*\*/);
  assert.match(cut, /\\\$400 ÷ \\\$4 = \*\*100 shirts\*\*: twice as many/);

  // Dara's loaf: 5 − 3 = 2; a fifth off the price is 1; 4 − 3 = 1
  const dara = raw('price-and-margin', 'discount-slip');
  assert.match(flat(dara.options.find((o) => o.correct).text), /from \\\$2 to \\\$1$/);
  assert.match(flat(dara.options[1].text), /from \\\$2 to \\\$1\.60$/);

  // the three routes of a 20 dollar shirt, in cents
  const routes = flat(raw('price-and-margin', 'teach-routes').text);
  assert.equal(2000 - 1200, 800);
  assert.equal(2000 - (2000 * 15) / 100 - 1200, 500);
  assert.equal(2000 / 2 - 800, 200);
  assert.equal(1000 - (1000 * 20) / 100, 800);
  assert.match(routes, /contribution \*\*\\\$8\*\*/);
  assert.match(routes, /20 × 15 ÷ 100 = \\\$3\. She receives \\\$17\. Costs \\\$12: contribution \*\*\\\$5\*\*/);
  assert.match(routes, /the wholesale price, \\\$10\. No postage, so her cost is \\\$8: contribution \*\*\\\$2\*\*/);
  assert.match(routes, /keeping 20% of that \\\$10, would leave her \\\$8: exactly her cost/);
  assert.match(routes, /collected for the government\. It is not revenue/);
});

test('lesson 5, worked sums: the count, the rule, rounding up, pay, hours and the other job', () => {
  // the cart, cup by cup: count until the contributions reach the fixed costs
  let cups = 0; while (cups * (3 - 1) < 600) cups++;
  assert.equal(cups, 300);
  const hook = raw('break-even', 'hook');
  assert.match(flat(hook.options.find((o) => o.correct).text), /A loss of \\\$100/);
  assert.equal(250 * 3 - (250 * 1 + 600), -100);
  const count = flat(raw('break-even', 'teach-count').text);
  for (const [n, covered, left] of [[0, 0, 600], [100, 200, 400], [250, 500, 100]]) {
    assert.equal(n * 2, covered); assert.equal(600 - covered, left);
    assert.ok(count.includes(`| ${n} | \\$${covered} | \\$${left} |`), `row for ${n} cups`);
  }
  assert.ok(count.includes('| 350 | \\$700 | | \\$100 |'));

  // Dara's day
  const dara = shown('break-even', 'count-up');
  let loaves = 0; while (loaves * (5 - 3) < 60) loaves++;
  assert.deepEqual(blankNumbers(dara), [10 * 2, 20 * 2, loaves, (40 - loaves) * 2]);

  // Amara: 85 jars are not enough, 86 are (in cents)
  const rule = flat(raw('break-even', 'teach-rule').text);
  assert.ok(85 * 350 < 30000 && 86 * 350 >= 30000);
  assert.match(rule, /\\\$300 ÷ \\\$3\.50 = 85\.7…/);
  assert.match(rule, /85 jars contribute 85 × \\\$3\.50 = \\\$297\.50: still \\\$2\.50 short/);
  assert.match(rule, /86 jars contribute \\\$301: covered/);
  assert.match(rule, /\*\*86 jars a month\*\*/);

  // the slip of dividing by the price
  const slip = raw('break-even', 'by-price');
  assert.match(flat(slip.text), /600 ÷ 3 = 200 cups/);
  assert.equal(200 * 3 - 200 * 1 - 600, -200);
  assert.match(flat(slip.options[1].why), /still \\\$200 short/);
  assert.equal(slip.options.filter((o) => o.correct).length, 1);

  // pay for the owners: count cups until fixed costs and pay are covered
  let withPay = 0; while (withPay * 2 < 600 + 2000) withPay++;
  assert.equal(withPay, 1300);
  assert.match(flat(raw('break-even', 'teach-beyond').text), /\\\$2,600 ÷ \\\$2 = \*\*1,300 cups a month\*\*/);
  assert.match(flat(raw('break-even', 'teach-beyond').text), /\(350 − 300\) × \\\$2 = \\\$100/);

  // Mei
  const hours = flat(raw('break-even', 'teach-hours').text);
  assert.equal(150 / 25, 6);
  assert.equal((150 + 900) / 25, 42);
  assert.equal(60 / 2, 30);
  assert.match(hours, /= 6 lessons/);
  assert.match(hours, /\*\*42 lessons\*\*/);
  assert.match(hours, /Her limit is \*\*30 lessons\*\*/);

  // Tomás: 160 hours at 15 an hour, added up hour by hour
  let job = 0; for (let h = 0; h < 160; h++) job += 15;
  assert.equal(job, 2400);
  const opp = flat(raw('break-even', 'teach-opportunity').text);
  assert.match(opp, /160 × \\\$15 = \*\*\\\$2,400\*\*/);
  assert.match(opp, /paid him \\\$600 less/);
  assert.match(opp, /a measurement, not a verdict/);

  // the closing check
  const says = raw('break-even', 'what-it-says');
  assert.deepEqual(says.options.map((o) => !!o.correct), [true, true, true, false, false]);
  assert.ok(raw('break-even', 'reflect').model.includes('\\$300, not \\$700'));
  assert.equal(900 - 100 * 4 - 200, 300);
});

test('lesson 6, worked sums: Amara\'s spring, month by month, by a ledger kept here', () => {
  // A ledger of single events, independent of H.spring(): amounts in cents.
  const months = ['March', 'April', 'May', 'June'];
  const price = 600; const shopPrice = 400; const jarCost = 240; const fixed = 30000; const market = 100; const shop = 40;
  let cash = 5000;
  const expected = { profit: [60, 124, 124, 124], closing: [14, -22, 102, 226], cashIn: [600, 600, 760, 760], cashOut: [636, 636, 636, 636] };
  const rows = H.spring();
  months.forEach((month, i) => {
    const shopNow = i >= 1 ? shop : 0;                 // delivered this month
    const profit = market * price + shopNow * shopPrice - (market + shopNow) * jarCost - fixed;
    let cashIn = 0; let cashOut = 0;
    for (let j = 0; j < market; j++) cashIn += price;               // each market jar is paid on the spot
    if (i >= 2) for (let j = 0; j < shop; j++) cashIn += shopPrice; // last month's invoice arrives
    for (let j = 0; j < market + shop; j++) cashOut += jarCost;     // next month's jars (the shop takes 40 from April on)
    cashOut += fixed;
    cash += cashIn - cashOut;
    assert.equal(profit / 100, expected.profit[i], `${month}: profit`);
    assert.equal(cash / 100, expected.closing[i], `${month}: closing balance`);
    assert.equal(rows[i].month, month);
    near(rows[i].profit, expected.profit[i], 1e-9, `${month} profit in the helper`);
    near(rows[i].closing, expected.closing[i], 1e-9, `${month} closing balance in the helper`);
    near(rows[i].cashIn, expected.cashIn[i], 1e-9); near(rows[i].cashOut, expected.cashOut[i], 1e-9);
  });
  assert.ok(expected.profit.every((p) => p > 0), 'profitable every month');
  assert.equal(expected.closing.filter((c) => c < 0).length, 1, 'out of cash in exactly one month');

  const profitClock = flat(raw('cash', 'teach-profit-clock').text);
  assert.ok(profitClock.includes('| Sales | \\$600 | \\$760 | \\$760 |'));
  assert.ok(profitClock.includes('| Cost of the jars sold | \\$240 | \\$336 | \\$336 |'));
  assert.ok(profitClock.includes('| **Profit** | **\\$60** | **\\$124** | **\\$124** |'));
  assert.match(profitClock, /leaves out the card fee of 10 cents a jar/);

  const cashClock = flat(raw('cash', 'teach-cash-clock').text);
  assert.match(cashClock, /\\\$336 for the ingredients and jars of April's 140 jars, and \\\$300 of fixed costs: \\\$636/);
  assert.match(cashClock, /\\\$50 − \\\$36 = \*\*\\\$14\*\*/);

  assert.deepEqual(blankNumbers(shown('cash', 'april')), [600, 636, 36, 22]);

  const forecast = flat(raw('cash', 'teach-forecast').text).replace(/ /g, ' ');
  assert.ok(forecast.includes('| Opening balance | \\$50 | \\$14 | short \\$22 | \\$102 |'));
  assert.ok(forecast.includes('| **Closing balance** | **\\$14** | **short \\$22** | **\\$102** | **\\$226** |'));
  const chart = raw('cash', 'teach-forecast').figure;
  assert.deepEqual(chart.series[0].values, expected.profit);
  assert.deepEqual(chart.series[1].values, expected.closing);

  // the hook quotes the same profits
  assert.match(flat(raw('cash', 'hook').text), /profit of \\\$60\..*rises to \\\$124 a month/);

  // what would have helped in April, each tried on a two-month ledger (March and April), in cents
  const april = (change = {}) => {
    const shopJars = change.shopJars != null ? change.shopJars : 40;
    let bal = (change.opening != null ? change.opening : 50) * 100;
    const bills = [];                                         // [month due, cents]
    for (let m = 0; m < 2; m++) {
      bal += 100 * 600;                                       // the market, paid on the spot
      if (change.onDelivery && m === 1) bal += shopJars * 400; // the shop pays in April for April's jars
      const jars = 100 + shopJars;                            // next month's jars, bought now
      bills.push([m, jars * 80]);                             // the glass jars
      bills.push([change.payLater ? m + 1 : m, jars * 160]);  // the ingredients, perhaps 30 days later
      bills.push([m, 30000]);                                 // fixed costs
      if (change.bulk && m === 0) bills.push([m, 1200 * 70]);
    }
    for (const [due, cents] of bills) if (due <= 1) bal -= cents;
    return bal / 100;
  };
  assert.equal(april({}), -22);
  assert.ok(april({ onDelivery: true }) > 0, 'paid on delivery closes the gap');
  assert.ok(april({ opening: 100 }) > 0, 'a bigger buffer closes the gap');
  assert.ok(april({ payLater: true }) > -22, 'paying the supplier later makes the gap smaller');
  assert.ok(april({ shopJars: 80 }) < -22, 'a doubled order on the same terms makes the gap bigger');
  assert.ok(april({ bulk: true }) < -22, 'a bulk purchase makes the gap bigger');
  assert.deepEqual(raw('cash', 'what-helps').options.map((o) => !!o.correct), [true, true, true, false, false]);

  // the bulk offer and the hotel's order, in cents
  const bulk = raw('cash', 'bulk');
  assert.equal((1200 * 70) / 100, 840);
  assert.equal((1200 * (80 - 70)) / 100, 120);
  assert.match(flat(bulk.text), /1,200 jars at once for 70 cents each: \\\$840/);
  assert.match(flat(bulk.explain), /10 cents on each of 1,200 jars is \\\$120/);
  assert.equal(bulk.options.filter((o) => o.correct).length, 1);
  const hotel = flat(raw('cash', 'teach-growth').text);
  assert.equal((400 * (400 - 240)) / 100, 640);
  assert.equal((400 * 240) / 100, 960);
  assert.match(hotel, /400 × \\\$1\.60 = \*\*\\\$640\*\*/);
  assert.match(hotel, /400 × \\\$2\.40 = \*\*\\\$960\*\*/);
  assert.match(hotel, /The \\\$1,600 arrives/);

  // the winter runway: take the net outflow away month by month
  let left = 1800; let monthsLeft = 0;
  while (left > 0) { left += 2400 - 3000; monthsLeft++; }
  assert.equal(monthsLeft, 3); assert.equal(left, 0);
  assert.match(flat(raw('cash', 'teach-runway').text), /\\\$1,800 ÷ \\\$600 = \*\*3 months\*\*/);
});

/* --------------------------------------------------- 4. generated questions */

test('price-and-margin/contribution: price minus both variable costs, in cents', () => {
  eachVariant('price-and-margin', 'contribution', (s, text, made) => {
    const [price, a, b] = dollars(text);
    const want = (toCents(price) - toCents(a) - toCents(b)) / 100;
    assert.ok(want > 0);
    near(s.answer, want, 1e-9);
    assert.ok(s.tolerance <= 0.005);
    for (const [slip] of made.wrong) assert.ok(Math.abs(slip - want) > 0.02, `slip ${slip} is not the answer`);
    quotes(s, want);
    assert.match(text, /contribution per unit/);
  });
});

test('price-and-margin/markup-margin: the gap, and the two percentages, are whole numbers found by search', () => {
  const kinds = new Set();
  eachVariant('price-and-margin', 'markup-margin', (s, text) => {
    const [cost, price] = dollars(text);
    assert.ok(price > cost);
    const gap = price - cost;
    // the percentage p for which p hundredths of the base is exactly the gap
    const pctOf = (base) => { for (let p = 1; p <= 1000; p++) if (p * base === gap * 100) return p; return null; };
    const markup = pctOf(cost); const margin = pctOf(price);
    assert.ok(markup && margin, `whole percentages for ${cost} and ${price}`);
    assert.deepEqual(blankNumbers(s), [gap, markup, margin]);
    assert.ok(margin < markup && margin < 100);
    assert.match(text, /Markup = gap ÷ cost\. Margin = gap ÷ price/);
    assert.ok(s.explain.includes(`**${markup}%** of the cost`) && s.explain.includes(`**${margin}%** of the price`));
    kinds.add(markup);
  });
  assert.deepEqual([...kinds].sort((a, b) => a - b), [25, 100, 150, 300, 400]);
  for (const c of H.MARKUP_CASES) for (const [cost, price] of c.pairs) {
    assert.ok(Number.isInteger(((price - cost) * 100) / cost) && Number.isInteger(((price - cost) * 100) / price), `pair ${cost}, ${price}`);
  }
});

test('price-and-margin/convert: from markup to margin and back, tried on goods that cost 80 or sell for 250', () => {
  const seen = { toMargin: new Set(), toMarkup: new Set() };
  eachVariant('price-and-margin', 'convert', (s, text, made) => {
    const [given] = grab(/of \*\*(\d+)%\*\*/, text).map(Number);
    let want;
    if (/adds a markup of/.test(text)) {
      const cost = 80; const price = cost + (cost * given) / 100;
      want = ((price - cost) / price) * 100;
      seen.toMargin.add(given);
      assert.ok(want < given, 'the margin is the smaller number');
    } else {
      assert.match(text, /keeps a margin of/);
      const price = 250; const gap = (price * given) / 100; const cost = price - gap;
      want = (gap / cost) * 100;
      seen.toMarkup.add(given);
      assert.ok(want > given, 'the markup is the bigger number');
      assert.ok(dollars(text).includes(given), 'the text says what the margin means in dollars');
    }
    near(s.answer, want, 1e-9);
    assert.equal(s.tolerance, 0.5);
    assert.equal(s.unit, '%');
    assert.equal(s.display, String(Math.round(want)));
    assert.ok(Math.abs(Math.round(want) - want) < 0.5, 'the whole number a learner types is accepted');
    assert.match(text, /nearest whole per cent/);
    assert.deepEqual(made.wrong.map((w) => w[0]), [given], 'the slip on offer is the same number again');
    assert.ok(s.explain.includes(`**${Math.round(want)}%**`));
    if (Math.abs(Math.round(want) - want) > 1e-9) assert.match(s.explain, /to the nearest whole per cent/);
  });
  assert.equal(seen.toMargin.size, H.MARKUPS.length);
  assert.equal(seen.toMarkup.size, H.MARGINS.length);
  near(H.marginOfMarkup(50), 100 / 3, 1e-9); near(H.marginOfMarkup(100), 50, 1e-9);
  near(H.markupOfMargin(20), 25, 1e-9); near(H.markupOfMargin(50), 100, 1e-9);
});

test('price-and-margin/trace-back: what is taken, what the maker receives and what is left, in whole dollars', () => {
  const routes = new Set();
  eachVariant('price-and-margin', 'trace-back', (s, text) => {
    const [shelf, cost] = dollars(text);
    const [pct] = grab(/\*\*(\d+)%\*\*/, text).map(Number);
    const shop = /A shop sells one/.test(text);
    routes.add(shop ? 'shop' : 'marketplace');
    assert.equal((shelf * pct) % 100, 0, 'the share is a whole number of dollars');
    let taken = 0; for (let d = 0; d < shelf; d++) taken += pct;         // pct cents from each dollar
    taken /= 100;
    const received = shelf - taken;
    const left = received - cost;
    assert.ok(left >= 1 && cost >= 2, 'a positive contribution and a believable cost');
    assert.deepEqual(blankNumbers(s), [taken, received, left]);
    assert.match(s.template, shop ? /^The shop keeps/ : /^The fee is/);
    assert.match(text, /amount × percentage ÷ 100/);
    quotes(s, received);
  });
  assert.equal(routes.size, 2);
});

test('break-even/be-units: the smallest number of units whose contributions cover the fixed costs', () => {
  let rounded = 0; let exact = 0;
  eachVariant('break-even', 'be-units', (s, text, made) => {
    const [fixed, price, variable] = dollars(text);
    assert.ok(price > variable);
    let n = 0; while (n * (price - variable) < fixed) n++;
    assert.equal(s.answer, n);
    assert.ok(!s.tolerance);
    assert.match(text, /round up to a whole/);
    if ((fixed % (price - variable)) === 0) exact++; else {
      rounded++;
      assert.match(s.explain, /rounded up to/);
      assert.ok(made.wrong.some((w) => w[0] === n - 1), 'rounding down is met with a message');
    }
    for (const [slip, msg] of made.wrong) {
      assert.notEqual(slip, n);
      assert.ok(msg.length > 30);
      if (slip === n - 1) { quotes({ explain: msg }, (n - 1) * (price - variable)); quotes({ explain: msg }, fixed - (n - 1) * (price - variable)); }
      else assert.equal(slip, Math.ceil(fixed / price), 'the other slip divides by the price');
    }
    assert.ok(s.explain.includes(`**${n} `));
  });
  assert.ok(rounded > 20 && exact > 20, `both kinds come up (${rounded} rounded, ${exact} exact)`);
});

test('break-even/beyond: break-even, the profit past it, and the units that also cover the pay', () => {
  eachVariant('break-even', 'beyond', (s, text) => {
    const [fixed, each] = dollars(text);
    const [soldText] = grab(/With ([\d,]+) [^.]*? sold, the profit is/, s.template);
    const [payText] = grab(/To pay \w+ \\\$([\d,]+) a /, s.template);
    const sold = number(soldText); const pay = number(payText);
    let be = 0; while (be * each < fixed) be++;
    assert.equal(be * each, fixed, 'break-even comes out whole');
    let profit = 0; for (let u = be + 1; u <= sold; u++) profit += each;
    let withPay = 0; while (withPay * each < fixed + pay) withPay++;
    assert.equal(withPay * each, fixed + pay, 'the target comes out whole');
    assert.ok(sold > be);
    assert.deepEqual(blankNumbers(s), [be, profit, withPay]);
    assert.equal(sold * each - fixed, profit, 'the same profit, as money in minus all costs');
  });
});

test('break-even/opportunity: hours times the pay for an hour, added up hour by hour', () => {
  const sides = new Set();
  eachVariant('break-even', 'opportunity', (s, text, made) => {
    const [hours] = grab(/worked \*\*(\d+) hours\*\*/, text).map(Number);
    const [profit, wage] = dollars(text);
    let job = 0; for (let h = 0; h < hours; h++) job += wage;
    assert.equal(s.answer, job);
    assert.notEqual(profit, job);
    sides.add(profit > job ? 'more' : 'less');
    assert.ok(flat(s.explain).includes(`${profit > job ? 'more' : 'less'} than the job would have paid`));
    quotes(s, Math.abs(profit - job));
    assert.deepEqual(made.wrong.map((w) => w[0]).sort((a, b) => a - b), [Math.abs(profit - job), profit].sort((a, b) => a - b));
  });
  assert.equal(sides.size, 2, 'the business pays more than the job in some variants and less in others');
});

test('cash/forecast: three closing balances by running total, and the month with the least cash', () => {
  const lows = new Set();
  eachVariant('cash', 'forecast', (s) => {
    const lines = s.template.split('\n').filter((l) => l.startsWith('|'));
    const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());
    const months = cells(lines[0]).slice(1);
    const row = (label) => cells(lines.find((l) => l.includes(label))).slice(1);
    const opening = dollars(row('Opening balance')[0])[0];
    const ins = row('Cash in').map((c) => dollars(c)[0]);
    const outs = row('Cash out').map((c) => dollars(c)[0]);
    assert.equal(months.length, 3);
    let bal = opening; const closings = [];
    for (let i = 0; i < 3; i++) { bal = bal + ins[i] - outs[i]; closings.push(bal); }
    assert.ok(closings.every((c) => c > 0), 'no closing balance at or below zero');
    const least = Math.min(...closings);
    assert.equal(closings.filter((c) => c === least).length, 1, 'one month is clearly the lowest');
    const lowMonth = months[closings.indexOf(least)];
    lows.add(closings.indexOf(least));
    assert.deepEqual(blankNumbers(s), [...closings, lowMonth]);
    assert.deepEqual(s.blanks[3].options, months);
    assert.ok(flat(s.explain).includes(`The lowest point is the end of ${lowMonth}`));
    assert.match(flat(s.text), /Closing balance = opening balance \+ cash in − cash out/);
  });
  assert.ok(lows.size >= 2, 'the lowest month is not always the same one');
});

test('cash/big-order: profit on the order and the cash paid out first, in cents', () => {
  eachVariant('cash', 'big-order', (s, text) => {
    const [count] = grab(/orders \*\*(\d+) /, text).map(Number);
    const [price, cost] = dollars(text);
    assert.ok(price > cost);
    let profit = 0; let cash = 0;
    for (let u = 0; u < count; u++) { profit += toCents(price) - toCents(cost); cash += toCents(cost); }
    assert.equal(profit % 100, 0); assert.equal(cash % 100, 0);
    assert.deepEqual(blankNumbers(s), [profit / 100, cash / 100]);
    assert.match(text, /to be paid 30 days after delivery/);
    quotes(s, cash / 100);
  });
});

test('cash/runway: months until the account is empty, counted month by month', () => {
  eachVariant('cash', 'runway', (s, text, made) => {
    const [cash, cashIn, cashOut] = dollars(text);
    assert.ok(cashOut > cashIn);
    let left = cash; let months = 0;
    while (left > 0) { left += cashIn - cashOut; months++; }
    assert.equal(left, 0, 'the cash runs out exactly at the end of a month');
    assert.equal(s.answer, months);
    assert.deepEqual(made.wrong.map((w) => w[0]), [cashOut - cashIn]);
    assert.notEqual(cashOut - cashIn, months);
    // the slip of dividing by everything that goes out gets its own message, and the right answer does not
    assert.ok(/divide by the net figure/.test(made.feedback(cash / cashOut)));
    assert.equal(made.feedback(months), null);
    assert.ok(Math.abs(cash / cashOut - months) > 0.2);
    assert.match(text, /Runway = cash ÷ net cash going out each month/);
  });
});

/* ------------------------------------------------------- 5. interact steps */

test('price-and-margin/discount-explore: only the 30% cut needs four times the sales', () => {
  const step = raw('price-and-margin', 'discount-explore');
  const param = step.widget.params.d;
  const accepted = [];
  for (let d = param.min; d <= param.max; d += param.step) {
    const priceCents = 2000 - 20 * d;                 // 20 dollars less d per cent
    const eachCents = priceCents - 1200;
    let shirts = 0; while (shirts * eachCents < 40000) shirts++;
    const res = step.check({ d });
    if (res === true) accepted.push(d);
    else assert.equal(typeof res, 'string', `a message at ${d}%`);
    if (shirts === 200) assert.equal(res, true); else assert.notEqual(res, true);
    // the readouts show the same numbers
    assert.equal(step.widget.readouts[2].value({ d }), shirts);
    assert.equal(step.widget.readouts[0].value({ d }), `$${priceCents / 100}`);
    if (typeof res === 'string' && d > 0) assert.ok(res.includes(`${shirts} shirts`), `the message at ${d}% quotes ${shirts}`);
  }
  assert.deepEqual(accepted, [30]);
  assert.equal(step.check(step.solution), true);
  assert.equal(param.value, 0);
  assert.match(flat(step.explain), /At 40% off, the price would be \\\$12/);
});

test('break-even/chart-profit: only 350 cups give a profit of exactly 100', () => {
  const step = raw('break-even', 'chart-profit');
  const w = step.widget;
  const accepted = [];
  for (let sold = w.soldRange[0]; sold <= w.soldRange[1]; sold += w.soldRange[2]) {
    const state = { sold, ...breakEvenFacts({ price: w.price, variable: w.variable, fixed: w.fixed, sold }) };
    const profit = sold * 3 - (600 + sold * 1);
    assert.equal(state.profit, profit);
    const res = step.check(state);
    if (res === true) accepted.push(sold); else assert.equal(typeof res, 'string');
    assert.equal(res === true, profit === 100);
  }
  assert.deepEqual(accepted, [350]);
  assert.deepEqual(step.solution, { sold: 350 });
});

test('break-even/what-moves: of all single changes within 10%, only the price at its top is accepted', () => {
  const step = raw('break-even', 'what-moves');
  const w = step.widget;
  const values = (r) => { const out = []; for (let k = 0; r[0] + k * r[2] <= r[1] + 1e-9; k++) out.push(Math.round((r[0] + k * r[2]) * 100) / 100); return out; };
  const start = { price: w.price, variable: w.variable, fixed: w.fixed };
  assert.deepEqual(start, { price: 10, variable: 8, fixed: 200 });
  assert.deepEqual([values(w.priceRange), values(w.variableRange), values(w.fixedRange)], [[9, 9.5, 10, 10.5, 11], [7.2, 7.6, 8, 8.4, 8.8], [180, 190, 200, 210, 220]]);
  const be = (p, v, f) => { let n = 0; while (n * (toCents(p) - toCents(v)) < toCents(f)) n++; return n; };
  // the best single change, by trying them all
  let best = null;
  for (const key of ['price', 'variable', 'fixed']) for (const x of values(w[`${key}Range`])) {
    const st = { ...start, [key]: x };
    const n = be(st.price, st.variable, st.fixed);
    if (!best || n < best.n) best = { n, key, x };
  }
  assert.deepEqual(best, { n: 67, key: 'price', x: 11 });
  assert.equal(be(10, 7.2, 200), 72); assert.equal(be(10, 8, 180), 90); assert.equal(be(10, 8, 200), 100);
  let accepted = 0;
  for (const price of values(w.priceRange)) for (const variable of values(w.variableRange)) for (const fixed of values(w.fixedRange)) {
    const changed = ['price', 'variable', 'fixed'].filter((k) => ({ price, variable, fixed })[k] !== start[k]);
    const state = { price, variable, fixed, changed, ...breakEvenFacts({ price, variable, fixed }) };
    assert.equal(state.breakEven, be(price, variable, fixed), `widget and brute force agree at ${price}, ${variable}, ${fixed}`);
    const res = step.check(state);
    const ok = changed.length === 1 && changed[0] === 'price' && price === 11;
    assert.equal(res === true, ok, `state ${price}, ${variable}, ${fixed}`);
    if (res !== true) assert.ok(typeof res === 'string' && res.length > 20);
    if (res === true) accepted++;
    if (changed.length === 1 && typeof res === 'string' && /break-even is now/.test(res)) assert.ok(res.includes(`now ${state.breakEven} shirts`));
  }
  assert.equal(accepted, 1);
  const explain = flat(step.explain);
  assert.match(explain, /\*\*67 shirts\*\*/); assert.match(explain, /\| 72 shirts \|/); assert.match(explain, /\| 90 shirts \|/);
});

test('break-even/hours-price: the lowest whole-dollar price at which the pay fits within 30 lessons', () => {
  const step = raw('break-even', 'hours-price');
  const w = step.widget;
  assert.deepEqual([w.price, w.variable, w.fixed, w.target, w.capacity], [25, 0, 150, 900, 30]);
  let lowest = null;
  for (let price = w.priceRange[0]; price <= w.priceRange[1]; price += w.priceRange[2]) {
    let lessonsNeeded = 0; while (lessonsNeeded * price < 150 + 900) lessonsNeeded++;
    const fits = lessonsNeeded <= 30;
    if (fits && lowest == null) lowest = price;
    const state = { price, ...breakEvenFacts({ price, variable: 0, fixed: 150, target: 900, capacity: 30 }) };
    assert.equal(state.targetUnits, lessonsNeeded);
    assert.equal(state.targetReachable, fits);
    const res = step.check(state);
    assert.equal(res === true, price === lowest, `price ${price}`);
    if (res !== true) assert.ok(res.includes(`needs ${lessonsNeeded} lessons`));
  }
  assert.equal(lowest, 35);
  assert.deepEqual(step.solution, { price: 35 });
});

/* ------------------------------------------------- 6. the break-even widget */

test('widget logic: unitsNeeded is the smallest whole number of units that covers the amount', () => {
  for (const fixed of [0, 45, 150, 200, 300, 600, 1050]) for (const each of [0.5, 2, 2.9, 3, 3.5, 7, 25, 35]) for (const target of [0, 900, 2000]) {
    let n = 0; while (toCents(each) * n < toCents(fixed + target)) n++;
    assert.equal(unitsNeeded(fixed, each, target), n, `${fixed} + ${target} at ${each} a unit`);
  }
  assert.equal(unitsNeeded(600, 2), 300);
  assert.equal(unitsNeeded(300, 3.5), 86);
  assert.equal(unitsNeeded(200, 3), 67);
  assert.equal(unitsNeeded(600, 0), null);
  assert.equal(unitsNeeded(600, -1), null);
});

test('widget logic: breakEvenFacts', () => {
  const cart = breakEvenFacts({ price: 3, variable: 1, fixed: 600, sold: 250 });
  assert.deepEqual([cart.contribution, cart.exact, cart.breakEven, cart.revenue, cart.costs, cart.profit], [2, 300, 300, 750, 850, -100]);
  assert.equal(cart.targetUnits, null); assert.equal(cart.reachable, null); assert.equal(cart.targetReachable, null);
  assert.equal(breakEvenFacts({ price: 3, variable: 1, fixed: 600, sold: 300 }).profit, 0);
  assert.equal(breakEvenFacts({ price: 3, variable: 1, fixed: 600, sold: 350 }).profit, 100);
  assert.equal(breakEvenFacts({ price: 3, variable: 1, fixed: 600, target: 2000 }).targetUnits, 1300);
  // cents do not drift: 10.5 − 7.6 is 2.9, and 0.1 + 0.2 style sums stay exact to the cent
  assert.equal(breakEvenFacts({ price: 10.5, variable: 7.6, fixed: 200 }).contribution, 2.9);
  assert.equal(breakEvenFacts({ price: 6, variable: 2.5, fixed: 300 }).breakEven, 86);
  assert.equal(breakEvenFacts({ price: 11, variable: 8.8, fixed: 220 }).exact, 100);
  // no contribution, no break-even point
  const none = breakEvenFacts({ price: 8, variable: 8, fixed: 200, target: 100, capacity: 50 });
  assert.deepEqual([none.contribution, none.exact, none.breakEven, none.targetUnits, none.reachable, none.targetReachable], [0, null, null, null, false, false]);
  assert.equal(breakEvenFacts({ price: 7, variable: 8, fixed: 200 }).breakEven, null);
  // a limit on units
  const mei = breakEvenFacts({ price: 25, variable: 0, fixed: 150, target: 900, capacity: 30 });
  assert.deepEqual([mei.breakEven, mei.targetUnits, mei.reachable, mei.targetReachable], [6, 42, true, false]);
  assert.equal(breakEvenFacts({ price: 35, variable: 0, fixed: 150, target: 900, capacity: 30 }).targetReachable, true);
  // profit at any number sold is money in minus all costs
  for (const sold of [0, 1, 99, 100, 101, 500]) {
    const f = breakEvenFacts({ price: 10, variable: 8, fixed: 200, sold });
    assert.equal(f.profit, sold * 10 - (200 + sold * 8));
    assert.equal(f.profit >= 0, sold >= f.breakEven);
  }
});

test('widget logic: quotient writes a division the way the chart\'s sentence shows it', () => {
  assert.equal(quotient(300, 300), '300');
  assert.equal(quotient(1300, 1300), '1,300');
  assert.equal(quotient(200 / 3, 67), '66.66…, rounded up to 67');       // cut off, and marked as cut: 66.66 alone would be a wrong sum
  assert.equal(quotient(300 / 3.5, 86), '85.71…, rounded up to 86');
  assert.equal(quotient(150 / 35, 5), '4.28…, rounded up to 5');
  assert.equal(quotient(4.25, 5), '4.25, rounded up to 5');
  assert.equal(quotient(12.5, 13), '12.5, rounded up to 13');
  assert.equal(quotient(12.004, 13), 'just over 12, rounded up to 13');
  assert.ok(!/rounded up to 13/.test(quotient(13, 13)));
});

test('widget examples: each has a title and a spec the lessons could use', () => {
  assert.ok(widgetExamples.length >= 3);
  for (const ex of widgetExamples) {
    assert.ok(ex.title.startsWith('break-even'));
    assert.equal(ex.spec.type, 'break-even');
    const f = breakEvenFacts({ price: ex.spec.price, variable: ex.spec.variable, fixed: ex.spec.fixed, target: ex.spec.target, capacity: ex.spec.capacity });
    assert.ok(f.breakEven > 0 && f.breakEven <= ex.spec.maxUnits, 'the crossing is inside the picture');
  }
});

/* ----------------------------------------------------------------- 7. care */

test('care: no step asks for the learner\'s own figures, and reflections are about made-up people', () => {
  const own = /\b(your|you) (own )?(business|shop|stall|prices?|costs?|sales|income|savings|debts?|profit|cash|bank|customers|margin|salary|pay)\b|how much do you (earn|charge|owe|have|make)|what do you (earn|charge)/i;
  for (const id of LESSONS) {
    for (const t of lessonText(id)) assert.ok(!own.test(t), `${id}: asks about the learner's own figures: ${t.slice(0, 160)}`);
    for (const step of lessons[id].steps.filter((s) => s.type === 'reflect')) {
      assert.ok(!/\byour (own )?(idea|life|business)\b/i.test(step.text) || step.personal === true, `${id}/${step.id}`);
      assert.ok(step.model && step.model.length > 80);
    }
    for (const step of lessons[id].steps) for (const key of ['min', 'max']) if (step.type === 'slider') assert.equal(step.mode, 'predict', `${id}/${step.id}: the only slider is a prediction`);
  }
});

test('care: no named company or product, and no advice wording', () => {
  const brands = /\b(Etsy|Amazon|eBay|Shopify|Stripe|PayPal|Square|SumUp|Zettle|Visa|Mastercard|Kickstarter|Indiegogo|QuickBooks|Xero|Sage|Wave|Alibaba|Walmart|Costco|Tesco|Starbucks|Facebook|Instagram|TikTok|Google)\b/;
  const advice = /\byou should\b|\byou must\b|\bwe recommend\b|\bI recommend\b|\balways (take|buy|raise|charge|borrow)\b|\bnever (discount|borrow|sell)\b|\bguarantee[sd]? (success|profit)\b|\bthe best (bank|app|marketplace|platform)\b/i;
  for (const id of LESSONS) for (const t of lessonText(id)) {
    assert.ok(!brands.test(t), `${id}: names a company or product: ${t.slice(0, 160)}`);
    assert.ok(!advice.test(t), `${id}: advice wording: ${t.slice(0, 160)}`);
  }
  // the one organisation named is the source of a figure, and it is in the fact table
  const named = LESSONS.flatMap((id) => lessonText(id)).filter((t) => /JPMorgan/.test(t));
  assert.ok(named.length >= 1 && named.every((t) => /JPMorgan Chase Institute, 2016/.test(t)));
  assert.match(H.CASH_BUFFER.source, /JPMorgan Chase Institute/);
});

test('care: money is written for any country, and no dash is used as punctuation', () => {
  for (const id of LESSONS) for (const t of lessonText(id)) {
    assert.ok(!/[—–]/.test(t), `${id}: an em-dash or en-dash in: ${t.slice(0, 160)}`);
    assert.ok(!/[£€¥₹]|\bUSD\b|\bdollars? \(US\)/.test(t), `${id}: a real currency in: ${t.slice(0, 160)}`);
    assert.ok(!/\b(IRS|HMRC|LLC|Ltd|401\(k\)|Inc\.)/.test(t), `${id}: one country's system in: ${t.slice(0, 160)}`);
  }
  // the tax on sales is named with its three common names, as one sentence, and not computed here
  assert.match(flat(raw('price-and-margin', 'teach-routes').text), /sales tax, VAT or GST, depending on the country/);
});

test('care: the model\'s limits and the "not a verdict" notes are said in the lessons', () => {
  const limits = flat(raw('break-even', 'teach-limits').text);
  assert.match(limits, /Every unit sells at the same price/);
  assert.match(limits, /Costs stay in their boxes/);
  assert.match(limits, /The customers exist/);
  assert.match(flat(raw('break-even', 'hours-price').explain), /does not say that parents will pay it/);
  assert.match(flat(raw('break-even', 'what-moves').explain), /cannot show whether the shops would still buy/);
  assert.match(flat(raw('cash', 'teach-forecast').text), /nothing is wrong with the business itself/);
});

/* ------------------------------------------------------------- completeness */

test('every generated step of the three lessons is re-derived above', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated.sort(), [...GENERATED[id]].sort(), `${id}: the list of generated steps`);
    for (const stepId of generated) assert.ok(tested.has(`${id}/${stepId}`), `${id}/${stepId} has a re-derivation test`);
  }
});
