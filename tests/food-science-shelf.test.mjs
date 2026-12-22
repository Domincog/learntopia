/**
 * Food Science, lessons 7 to 10 (Allergens; Packaging, Dates and Shelf Life; What the Label Tells You;
 * From One Batch to a Million): independent checks of the structure, the generated questions, the facts,
 * the care rules of docs/HEALTH.md and the `mix-segregation` widget.
 *
 * Every generator is run with many seeds and its answer is re-derived here from the *text the learner
 * sees*, not from the generator's own variables. The real-world numbers are kept here a second time, typed
 * from the sources and not imported, so that a slip in the helper shows up as a failing test.
 *
 *   node --test tests/food-science-shelf.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/food-science/course.js';
import * as H from '../content/courses/food-science/helpers-shelf.js';
import {
  LIMITS, JOSTLE, PASSES, mixedOrder, separatedOrder, swapChances, shakePass, shakeOnce, separation, radii, pack, quarters,
  examples as jarExamples,
} from '../src/widgets/mix-segregation.js';

const SEEDS = 300;
const LESSONS = ['allergens', 'shelf-life', 'reading-the-pack', 'kitchen-to-factory'];
/** Every generated step. Each one is re-derived by a test below; a structure test keeps this list complete. */
const GENERATED = {
  allergens: ['match-hidden'],
  'shelf-life': ['heat-rule'],
  'reading-the-pack': ['per-pack', 'per-100', 'percent-ref'],
  'kitchen-to-factory': ['scoop-error', 'scale-recipe', 'yield'],
};
/** The steps that come back in spaced review. */
const REVIEW = {
  allergens: ['emergency', 'order-work', 'may-contain', 'match-hidden'],
  'shelf-life': ['pack-match', 'heat-rule', 'date-kind'],
  'reading-the-pack': ['additive-match', 'per-pack', 'per-100'],
  'kitchen-to-factory': ['scale-recipe', 'yield', 'no-kill'],
};

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/food-science/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'food-science', id);
}
const stepOf = (lessonId, stepId) => {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw, `${lessonId} has a step "${stepId}"`);
  return raw;
};
const fixed = (lessonId, stepId, seed = 1) => resolveStep(stepOf(lessonId, stepId), makeRng(seed), stepId);

/** Everything a learner can read on one resolved step. */
function visible(step) {
  const parts = [step.title, step.text, step.template, step.explain, ...(step.hints || [])];
  for (const o of step.options || []) parts.push(o.text, o.why);
  for (const it of step.items || []) parts.push(typeof it === 'string' ? it : it.text, it && it.why);
  for (const b of step.buckets || []) parts.push(typeof b === 'string' ? b : b.label || b.text);
  for (const pair of step.pairs || []) parts.push(...pair);
  for (const w of step.wrong || []) parts.push(w[1]);
  for (const fig of [step.figure, step.widget]) {
    if (!fig) continue;
    parts.push(fig.alt, fig.caption);
    for (const label of fig.labels || []) { parts.push(label.name, label.sub); for (const row of label.rows || []) parts.push(row.head, row.text); }
  }
  return parts.filter((x) => typeof x === 'string').join('\n');
}
/** What the learner is shown before answering (no explanation, no feedback). */
const asked = (step) => visible({ ...step, explain: '', hints: [], wrong: [], options: (step.options || []).map((o) => ({ text: o.text })), items: (step.items || []).map((it) => ({ text: it.text })) });
const lessonText = (id) => [...lessons[id].steps.map((s, i) => visible(resolveStep(s, makeRng(i + 1), s.id))), ...lessons[id].recap, lessons[id].next].join('\n');
const isGraded = (s) => s.type !== 'info' && s.mode !== 'predict' && s.graded !== false && s.type !== 'reflect';

/** Run a step's generator with many seeds and hand each concrete step to `verify`. */
function eachVariant(lessonId, stepId, verify, least = 8) {
  const raw = stepOf(lessonId, stepId);
  assert.equal(typeof raw.gen, 'function', `${lessonId}/${stepId} is generated`);
  assert.ok(GENERATED[lessonId].includes(stepId), `${lessonId}/${stepId} is listed in GENERATED`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 13), stepId);
    seen.add(step.text);
    try {
      verify(step);
      wrongAreWrong(step);
      assert.ok(step.hints.length >= 1 && step.explain, 'has hints and an explanation');
    } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${step.text.replace(/\s+/g, ' ').trim()}`; throw err; }
  }
  assert.ok(seen.size >= least, `${lessonId}/${stepId}: only ${seen.size} different questions in ${SEEDS} seeds`);
}
/** No anticipated slip may be accepted as the answer, and none may be listed twice. */
function wrongAreWrong(step) {
  const tol = step.tolerance || 0;
  const values = (step.wrong || []).map(([v]) => v);
  for (const v of values) {
    assert.ok(Number.isFinite(v) && v > 0, `wrong value ${v} is a positive number`);
    assert.ok(Math.abs(v - step.answer) > 2 * tol + 1e-9, `wrong value ${v} is too close to the answer ${step.answer}`);
  }
  assert.equal(new Set(values).size, values.length, 'no slip is listed twice');
}
/** The number captured by a pattern in the text the learner sees. */
function grab(text, pattern, what) {
  const m = text.match(pattern);
  assert.ok(m, `the text states ${what}`);
  return Number(m[1].replace(/,/g, ''));
}
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const oneDecimal = (v) => close(v * 10, Math.round(v * 10), 1e-6);

/* ------------------------------------------------------------------ structure */

test('the four lessons are lessons 7 to 10 of the course, in order', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(6, 10), LESSONS);
  assert.equal(ids.length, 10);
  for (const id of LESSONS) assert.equal(lessons[id].id, id);
});

test('each lesson has 12 to 18 steps with unique ids, a recap of 3 to 5 lines and a next line', () => {
  for (const id of LESSONS) {
    const { steps, recap, next } = lessons[id];
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    assert.ok(recap.length >= 3 && recap.length <= 5, `${id}: recap of ${recap.length} lines`);
    assert.ok(typeof next === 'string' && next.length > 20, `${id}: has a next line`);
  }
});

test('teaching comes before asking: never three info screens in a row, and a teaching screen shortly before every graded step', () => {
  for (const id of LESSONS) {
    const { steps } = lessons[id];
    steps.forEach((s, i) => {
      if (i >= 2) assert.ok(!(s.type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}/${s.id}: third info screen in a row`);
      if (!isGraded(s)) return;
      const before = steps.slice(Math.max(0, i - 3), i);
      assert.ok(before.some((b) => b.type === 'info'), `${id}/${s.id}: no teaching screen in the three steps before it`);
    });
    assert.equal(steps[0].mode, 'predict', `${id}: opens with a prediction`);
    assert.equal(steps[1].type, 'info', `${id}: the prediction is followed by teaching`);
    assert.ok(isGraded(steps.at(-1)), `${id}: ends with a graded check`);
  }
});

test('each lesson has at least two steps where the learner does more than pick an option', () => {
  for (const id of LESSONS) {
    const doing = lessons[id].steps.filter((s) => !['info', 'choice', 'multi'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: ${doing.map((s) => s.id)}`);
  }
});

test('review and generated steps are exactly the ones listed here, 2 to 4 reviews per lesson', () => {
  for (const id of LESSONS) {
    const { steps } = lessons[id];
    assert.deepEqual(steps.filter((s) => s.review).map((s) => s.id), REVIEW[id], `${id}: review steps`);
    assert.ok(REVIEW[id].length >= 2 && REVIEW[id].length <= 4);
    assert.deepEqual(steps.filter((s) => typeof s.gen === 'function').map((s) => s.id), GENERATED[id], `${id}: generated steps`);
  }
});

test('review steps stand alone: no pointing at another screen, no figure they depend on', () => {
  for (const id of LESSONS) {
    for (const stepId of REVIEW[id]) {
      for (let seed = 1; seed <= 20; seed++) {
        const step = fixed(id, stepId, seed);
        assert.ok(!/\b(above|below|earlier|previous|the chart|shown here|this lesson|lesson \d)\b/i.test(asked(step)), `${id}/${stepId} points at something outside itself`);
        assert.ok(!step.figure && !step.widget, `${id}/${stepId} needs no figure`);
      }
    }
  }
});

test('graded choices have one right answer, bucket items name a real bucket, and wrong options that explain themselves', () => {
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      const step = fixed(id, raw.id);
      if (step.type === 'choice') assert.equal(step.options.filter((o) => o.correct).length, 1, `${id}/${step.id}: one correct option`);
      if (step.type === 'multi') assert.ok(step.options.filter((o) => o.correct).length >= 2, `${id}/${step.id}: several correct options`);
      if (step.type === 'bucket') {
        const used = new Set();
        for (const it of step.items) { assert.ok(it.bucket >= 0 && it.bucket < step.buckets.length, `${id}/${step.id}: "${it.text}"`); used.add(it.bucket); }
        assert.equal(used.size, step.buckets.length, `${id}/${step.id}: every bucket is used`);
      }
      if (step.type === 'match') assert.equal(new Set(step.pairs.map((p) => p[1])).size, step.pairs.length, `${id}/${step.id}: right-hand items are all different`);
      if (isGraded(raw)) assert.ok(step.explain && step.explain.trim().length > 40, `${id}/${step.id}: has an explanation`);
    }
  }
});

/* ------------------------------------------------------- generated questions */

test('shelf-life/heat-rule: the answer follows "twice as fast for each 10 °C" from the numbers in the text', () => {
  eachVariant('shelf-life', 'heat-rule', (step) => {
    const months = grab(step.text, /shelf life of \*\*(\d+) months\*\*/, 'the tested shelf life');
    const base = grab(step.text, /kept at \*\*(\d+) °C\*\*/, 'the test temperature');
    const at = grab(step.text, /at (\d+) °C\?\*\*/, 'the new temperature');
    assert.ok(/twice as fast for every 10 °C warmer/.test(step.text), 'the rule is restated in the question');
    const diff = at - base;
    assert.ok(diff !== 0 && diff % 10 === 0 && Math.abs(diff) <= 20, `a whole number of 10 °C steps (${diff})`);
    let expected = months;
    for (let k = 0; k < Math.abs(diff) / 10; k++) expected = diff > 0 ? expected / 2 : expected * 2;
    assert.equal(step.answer, expected);
    assert.ok(Number.isInteger(step.answer) && step.answer >= 1, 'a whole number of months');
    assert.equal(step.unit, 'months');
    assert.ok(step.explain.includes(`**${expected} months**`), 'the explanation ends on the answer');
    assert.ok(at >= 10 && at <= 45, 'a storage temperature a food could really meet');
  });
});

test('reading-the-pack/per-pack: servings in the pack times the amount in a serving', () => {
  eachVariant('reading-the-pack', 'per-pack', (step) => {
    const serving = grab(step.text, /one serving is \*\*(\d+) g\*\*/, 'the serving size');
    const x = grab(step.text, /One serving holds \*\*([\d.]+) g\*\*/, 'the amount in a serving');
    const packSize = grab(step.text, /The pack holds \*\*(\d+) g\*\*/, 'the pack size');
    assert.equal(packSize % serving, 0, 'a whole number of servings');
    const servings = packSize / serving;
    assert.ok(servings >= 2 && servings <= 10);
    assert.ok(close(step.answer, x * servings, 1e-6), `${x} × ${servings} = ${x * servings}, not ${step.answer}`);
    assert.ok(oneDecimal(step.answer), 'one decimal place at most');
    assert.equal(step.unit, 'g');
    assert.ok(step.tolerance > 0 && step.tolerance < 0.1);
    assert.ok(x < serving / 2, 'a nutrient is well under half of the serving');
  });
});

test('reading-the-pack/per-100: the amount in a serving scaled to 100 g', () => {
  eachVariant('reading-the-pack', 'per-100', (step) => {
    const serving = grab(step.text, /per serving\*\* of \*\*(\d+) g\*\*/, 'the serving size');
    const x = grab(step.text, /one serving holds \*\*([\d.]+) g\*\*/, 'the amount in a serving');
    assert.ok(close(step.answer, (x * 100) / serving, 1e-6), `${x} × 100 ÷ ${serving} = ${(x * 100) / serving}, not ${step.answer}`);
    assert.ok(oneDecimal(step.answer), 'one decimal place at most');
    assert.ok(step.answer < 65, 'under 65 g per 100 g');
    if (serving === 40) assert.ok(x % 2 === 0 && Number.isInteger(step.answer), 'two and a half servings of an even number of grams: a whole answer');
    assert.equal(step.unit, 'g per 100 g');
  });
});

test('reading-the-pack/percent-ref: a serving as a percentage of an invented reference amount', () => {
  eachVariant('reading-the-pack', 'percent-ref', (step) => {
    const ref = grab(step.text, /reference amount of \*\*(\d+) g\*\*/, 'the reference amount');
    const x = grab(step.text, /shows \*\*([\d.]+) g\*\*/, 'the amount in a serving');
    assert.ok(/made-up country/.test(step.text), 'the reference is said to be made up');
    assert.ok(close(step.answer, (x / ref) * 100, 1e-6), `${x} ÷ ${ref} = ${(x / ref) * 100}%, not ${step.answer}`);
    assert.ok(Number.isInteger(step.answer) && step.answer >= 5 && step.answer <= 25, 'a whole percentage from 5 to 25');
    assert.ok(Number.isInteger(x), 'a whole number of grams');
    assert.ok(ref === 25 || x % (ref / 20) === 0, 'a whole number of lots of 5%, or a reference that goes into 100 four times');
    assert.notEqual(step.answer, 10, 'not the worked example again');
    assert.equal(step.unit, '%');
  });
});

test('kitchen-to-factory/scoop-error: cups times the extra weight in each', () => {
  eachVariant('kitchen-to-factory', 'scoop-error', (step) => {
    const meant = grab(step.text, /weigh \*\*(\d+) g\*\* each/, 'the weight the recipe meant');
    const cups = grab(step.text, /uses \*\*(\d+) cups\*\*/, 'the number of cups');
    const heavy = grab(step.text, /cups weighs \*\*(\d+) g\*\*/, 'the weight of the dipped cup');
    assert.equal(meant, 120);
    assert.ok(heavy > meant && heavy <= 160, 'the dipped cup is heavier, within what test kitchens report');
    assert.equal(step.answer, cups * (heavy - meant));
    assert.equal(step.unit, 'g extra');
  });
});

test('kitchen-to-factory/scale-recipe: the table adds up to 100% and the answer is that share of the batch', () => {
  eachVariant('kitchen-to-factory', 'scale-recipe', (step) => {
    const rows = [...step.text.matchAll(/^\| ([^|]+?) \| (\d+)% \|$/gm)].map((m) => [m[1], Number(m[2])]);
    assert.ok(rows.length >= 4, 'the recipe table is in the question');
    assert.equal(rows.reduce((t, [, p]) => t + p, 0), 100, 'the shares add up to 100%');
    const batch = grab(step.text, /batch is \*\*(\d+) kg\*\*/, 'the batch size');
    const asks = step.text.match(/How many kilograms of (.+?) go in\?/);
    assert.ok(asks, 'the question names an ingredient');
    const row = rows.find(([name]) => name.toLowerCase() === asks[1]);
    assert.ok(row, `"${asks[1]}" is a row of the table`);
    assert.ok(close(step.answer, (row[1] * batch) / 100, 1e-6), `${row[1]}% of ${batch} kg is ${(row[1] * batch) / 100}, not ${step.answer}`);
    assert.ok(oneDecimal(step.answer));
    assert.ok([0.2, 0.5, 2, 4].includes(batch / 100), '1% of the batch is easy to multiply by');
    assert.equal(step.unit, 'kg');
  }, 20);
});

test('kitchen-to-factory/yield: what came out as a percentage of what went in', () => {
  eachVariant('kitchen-to-factory', 'yield', (step) => {
    const went = grab(step.text, /^\*\*(\d+) kg\*\* of/, 'the weight that went in');
    const came = grab(step.text, /\. \*\*(\d+) kg\*\* of .+ comes out/, 'the weight that came out');
    assert.ok(came < went, 'less comes out than went in');
    assert.ok(close(step.answer, (came / went) * 100, 1e-6), `${came} ÷ ${went} = ${(came / went) * 100}%, not ${step.answer}`);
    assert.ok(Number.isInteger(step.answer) && step.answer >= 70 && step.answer <= 95);
    assert.ok([20, 50, 200].includes(went), 'one short step from 100 kg');
    assert.equal(step.unit, '%');
  });
});

test('the worked examples on the teaching screens are right', () => {
  const storage = visible(fixed('shelf-life', 'teach-storage'));
  assert.ok(/12 ÷ 2 = \*\*6 months\*\*/.test(storage) && /6 ÷ 2 = \*\*3 months\*\*/.test(storage) && /12 × 2 = \*\*24 months\*\*/.test(storage));
  const panel = visible(fixed('reading-the-pack', 'teach-panel'));
  assert.ok(panel.includes('One 40 g serving holds **8.4 g** of sugars'));
  assert.ok(panel.includes('400 ÷ 40 = 10 servings, so 8.4 × 10 = **84 g**'));
  assert.ok(panel.includes('100 ÷ 40 = 2.5 servings, so 8.4 × 2.5 = **21 g**'));
  assert.ok(close(8.4 * 10, 84) && close(8.4 * 2.5, 21));
  const percent = visible(fixed('reading-the-pack', 'teach-percent'));
  assert.ok(percent.includes('8 ÷ 80 = 0.1') && percent.includes('**10%**'));
  assert.ok(percent.includes('28 g, which is 8 + 8 + 8 + 4 g, would be 10 + 10 + 10 + 5 = **35%**') && close(28 / 80, 0.35));
  const weigh = visible(fixed('kitchen-to-factory', 'teach-weigh'));
  assert.ok(weigh.includes('5 × 120 = **600 g**') && weigh.includes('5 × 144 = **720 g**') && weigh.includes('24 × 5 = **120 g**'));
  assert.equal(720 - 600, 24 * 5);
  const scale = visible(fixed('kitchen-to-factory', 'teach-percent'));
  assert.ok(scale.includes('80 ÷ 100 = **0.8 kg**') && scale.includes('15 × 0.8 = **12 kg**'));
  assert.ok(close(15 * 0.8, 12));
  const yields = visible(fixed('kitchen-to-factory', 'teach-yield'));
  assert.ok(yields.includes('43 kg out of 50 kg is the same share as 86 kg out of 100 kg') && yields.includes('43 ÷ 50 = 0.86') && yields.includes('**86%**') && yields.includes('**14%**') && yields.includes('7 kg'));
  assert.ok(close(43 / 50, 0.86) && 50 - 43 === 7);
  // the invented tasting test of lesson 8: accepted at month 10, rejected at month 12, and 8 months is the only choice before the first failure
  const margin = fixed('shelf-life', 'margin');
  assert.equal(margin.options.find((o) => o.correct).text, '8 months');
  const bars = margin.figure.data;
  assert.ok(bars.find((b) => b.label === 'month 10').value >= 6 && bars.find((b) => b.label === 'month 12').value < 6);
  // the order of the example ingredients list fences glucose syrup in between 8% and 4%
  const list = H.CLUSTERS.ingredients;
  const at = (name) => list.findIndex((x) => x.startsWith(name));
  assert.ok(at('sunflower seeds (8%)') < at('glucose syrup') && at('glucose syrup') < at('sesame seeds (4%)'));
  assert.equal(fixed('reading-the-pack', 'syrup-range').options.find((o) => o.correct).text, 'It is between 4% and 8%');
});

/* ------------------------------------------------------- real-world facts, a second time */

// Typed from the sources, not imported. If a figure changes, change it here and in the helper, with the source.
const FACTS = {
  allergens: {
    us: ['milk', 'eggs', 'fish', 'crustaceans', 'tree nuts', 'peanuts', 'wheat', 'soya', 'sesame'],     // FDA; sesame from 1 January 2023 (FASTER Act 2021)
    euExtra: ['celery', 'mustard', 'lupin', 'molluscs', 'sulphites'],                                      // Regulation (EU) No 1169/2011, Annex II
    usCount: 9, euCount: 14, sesameYear: 2023, sulphiteMg: 10,
  },
  peanut: { doseMg: 2, reactPer100: 5, kernelMg: [500, 800] },              // FAO/WHO 2022; FARRP
  hidden: { Whey: 'Milk', Casein: 'Milk', Tahini: 'Sesame', Albumen: 'Egg', Semolina: 'Wheat' },
  waste: { euDateShare: 10, euStudyYear: 2018 },   // European Commission 2018
  referenceEU: { energyKcal: 2000, fat: 70, saturates: 20, carb: 260, sugars: 90, protein: 50, salt: 6 },   // Regulation (EU) No 1169/2011, Annex XIII
  referenceUS: { energyKcal: 2000, fat: 78, saturatedFat: 20, carb: 275, addedSugars: 50, fibre: 28, protein: 50, sodiumMg: 2300 },   // FDA Daily Values, 2016 rule
  fibre: { euSource: 3, euHigh: 6, usGood: 2.8, usHigh: 5.6 },             // Regulation (EC) No 1924/2006; 21 CFR 101.54 with a Daily Value of 28 g
  frontOfPack: { 'Traffic lights': 2013, 'Nutri-Score': 2017, 'Health Star Rating': 2014 },
  frontRequired: { Chile: 2016, Canada: 2026 },                             // Harvard Nutrition Source; Health Canada (in force 1 January 2026)
  flour: { spooned: 120, dipped: 142, spread: 20 },                         // King Arthur Baking; America's Test Kitchen
  eNumbers: { Preservative: ['E220'], Antioxidant: ['E300', 'E306'], Emulsifier: ['E322'], Thickener: ['E440', 'E415'] },
  // other countries' label references for the same nutrients, which the invented ones must avoid too (Canada, Australia and New Zealand, Codex)
  otherReferences: { fat: [75, 70], sugars: [100, 90], protein: [50], fibre: [28, 30], 'saturated fat': [20, 24] },
};

test('allergen facts: the two legal lists, the reference dose and the hidden sources', () => {
  assert.equal(H.ALLERGENS_BOTH.length, FACTS.allergens.usCount);
  FACTS.allergens.us.forEach((name, i) => assert.ok(H.ALLERGENS_BOTH[i].startsWith(name), `${H.ALLERGENS_BOTH[i]} is ${name}`));
  assert.equal(H.ALLERGENS_EU_ONLY.length, FACTS.allergens.euExtra.length);
  FACTS.allergens.euExtra.forEach((name, i) => assert.ok(H.ALLERGENS_EU_ONLY[i].startsWith(name)));
  assert.deepEqual(H.ALLERGEN_COUNT, { us: FACTS.allergens.usCount, eu: FACTS.allergens.euCount, usSesameYear: FACTS.allergens.sesameYear });
  assert.equal(H.SULPHITE_LIMIT_MG, FACTS.allergens.sulphiteMg);
  assert.equal(H.PEANUT.doseMg, FACTS.peanut.doseMg);
  assert.equal(H.PEANUT.reactPer100, FACTS.peanut.reactPer100);
  assert.deepEqual(H.PEANUT.kernelMg, FACTS.peanut.kernelMg);
  // "less than a fiftieth of one peanut": 2 mg of protein against a quarter of the lightest kernel
  assert.ok(FACTS.peanut.kernelMg[0] * 0.25 / FACTS.peanut.doseMg > 50);
  assert.deepEqual(Object.fromEntries(H.HIDDEN.map((x) => [x.name, x.from])), FACTS.hidden);
  assert.equal(H.ANAPHYLAXIS_SIGNS.length, 5);

  const text = lessonText('allergens');
  assert.ok(text.includes('2 milligrams of peanut protein') && text.includes('500 to 800 mg'));
  const sort = fixed('allergens', 'sort-lists');
  const shown = asked(sort);
  for (const it of sort.items) assert.ok(shown.includes(it.text), 'every item is on the screen');
  // the items sorted as "EU and UK only" are exactly the five that the US list lacks
  const euOnly = sort.items.filter((it) => /14|EU|only/i.test(sort.buckets[it.bucket]) && !/both/i.test(sort.buckets[it.bucket])).map((it) => it.text.toLowerCase());
  // (squid is a mollusc, and the question says so)
  const group = (name) => name.replace('squid', 'mollusc');
  assert.ok(shown.includes('molluscs (such as mussels and squid)') && shown.includes('crustaceans (such as prawns)'), 'the two group names carry an example');
  assert.deepEqual(euOnly, ['squid rings', 'celery salt']);
  for (const name of euOnly) assert.ok(FACTS.allergens.euExtra.some((x) => group(name).includes(x.replace(/s$/, ''))), `${name} is not on the US list`);
  const both = sort.items.filter((it) => /both/i.test(sort.buckets[it.bucket])).map((it) => it.text);
  assert.deepEqual(both, ['Prawn crackers', 'Almond flour', 'Soy sauce'], 'crustaceans, tree nuts and soya are on both lists');
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = fixed('allergens', 'match-hidden', seed);
    assert.equal(step.pairs.length, 3);
    assert.equal(new Set(step.pairs.map(([, from]) => from)).size, 3);
    for (const [name, from] of step.pairs) {
      assert.equal(from, FACTS.hidden[name]);
      assert.ok(step.explain.includes(name) && step.explain.includes(from.toLowerCase()));
      seen.add(name);
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(FACTS.hidden).sort());
});

test('shelf-life facts: the rule of thumb, the waste figures and the date words', () => {
  assert.equal(H.Q10, 2);
  assert.equal(H.lifeAt(12, 20, 30), 6);
  assert.equal(H.lifeAt(12, 20, 40), 3);
  assert.equal(H.lifeAt(12, 20, 10), 24);
  assert.deepEqual(H.WASTE, FACTS.waste);
  assert.deepEqual(H.DATE_WORDS.map((d) => d.where), ['UK and EU', 'Australia and New Zealand', 'Canada', 'United States']);
  assert.ok(/use by/.test(H.DATE_WORDS[0].safety) && /best before/.test(H.DATE_WORDS[0].quality));
  assert.ok(/none in federal law/.test(H.DATE_WORDS[3].safety) && /infant formula/.test(H.DATE_WORDS[3].safety));
  assert.ok(/90 days/.test(H.DATE_WORDS[2].quality));
  const text = lessonText('shelf-life');
  assert.ok(text.includes('up to 10%'));
  assert.ok(text.includes('European Commission study (2018)'), 'the source is named where the number is the point');
  // every row of the country table is on the ungraded screen
  const wording = visible(fixed('shelf-life', 'teach-wording'));
  for (const d of H.DATE_WORDS) assert.ok(wording.includes(d.where) && wording.includes(d.safety) && wording.includes(d.quality));
});

test('label facts: the example product, reference amounts, claim thresholds, schemes and E numbers', () => {
  const c = H.CLUSTERS;
  assert.equal(9 * c.fat + 4 * c.carb + 4 * c.protein + 2 * c.fibre, 448);
  assert.equal(H.CLUSTERS_KCAL, 448);
  assert.ok(c.sugars <= c.carb && c.saturates <= c.fat);
  assert.ok(c.fat + c.carb + c.fibre + c.protein + c.salt < 100, 'the nutrients fit into 100 g with room for water');
  assert.equal(c.pack % c.serving, 0);
  // percentages printed in the list come in descending order, as the order-by-weight rule demands
  const shares = c.ingredients.map((x) => (x.match(/\((\d+)%\)/) || [])[1]).filter(Boolean).map(Number);
  assert.deepEqual(shares, [...shares].sort((a, b) => b - a));
  assert.deepEqual(H.REFERENCE.eu, FACTS.referenceEU);
  assert.deepEqual(H.REFERENCE.us, FACTS.referenceUS);
  assert.equal(H.FIBRE_CLAIM.eu.source, FACTS.fibre.euSource);
  assert.equal(H.FIBRE_CLAIM.eu.high, FACTS.fibre.euHigh);
  assert.equal(H.usFibreGrams(H.FIBRE_CLAIM.us.goodLow), FACTS.fibre.usGood);
  assert.equal(H.usFibreGrams(H.FIBRE_CLAIM.us.highFrom), FACTS.fibre.usHigh);
  assert.deepEqual(Object.fromEntries(H.FRONT_OF_PACK.map((f) => [f.name, f.since])), FACTS.frontOfPack);
  for (const a of H.ADDITIVES) for (const code of FACTS.eNumbers[a.kind]) assert.ok(a.example.includes(code), `${a.kind}: ${code}`);
  assert.equal(H.ADDITIVES.length, Object.keys(FACTS.eNumbers).length);

  const claims = visible(fixed('reading-the-pack', 'teach-claims'));
  assert.ok(claims.includes(`"high fibre" needs at least ${FACTS.fibre.euHigh} g of fibre in 100 g`));
  const front = visible(fixed('reading-the-pack', 'teach-front'));
  for (const [where, since] of Object.entries(FACTS.frontRequired)) assert.ok(front.includes(`${where} (since ${since})`), `${where} requires a symbol since ${since}`);
  // the label follows the rule it teaches: every seed or grain named in the product's name carries a percentage
  assert.ok(visible(fixed('reading-the-pack', 'teach-label')).includes('Baked oat clusters with seeds\n'));
  for (const x of c.ingredients.filter((i) => /^oat|seeds/.test(i))) assert.match(x, /\(\d+%\)/);
  const percent = visible(fixed('reading-the-pack', 'teach-percent'));
  assert.ok(percent.includes('| Fat | 70 g | 78 g |') && percent.includes('2,000 kcal'));
  // the additive match agrees with the table of jobs
  const jobs = { Preservative: /microbes/, Antioxidant: /rancid/, Emulsifier: /oil and water/, Thickener: /thicker/ };
  for (const [name, does] of fixed('reading-the-pack', 'additive-match').pairs) assert.ok(jobs[name].test(does), `${name}: ${does}`);
  for (const a of H.ADDITIVES) assert.ok(jobs[a.kind.split(' ')[0]].test(a.does), a.kind);
});

test('the invented reference amounts of the practice question are not any real label reference', () => {
  const real = {
    fat: [FACTS.referenceEU.fat, FACTS.referenceUS.fat], sugars: [FACTS.referenceEU.sugars, FACTS.referenceUS.addedSugars],
    protein: [FACTS.referenceEU.protein, FACTS.referenceUS.protein], fibre: [FACTS.referenceUS.fibre],
    'saturated fat': [FACTS.referenceEU.saturates, FACTS.referenceUS.saturatedFat],
  };
  for (const ref of H.EXAMPLE_REFERENCE) {
    assert.ok(real[ref.name], `${ref.name} has a real reference to compare with`);
    assert.ok(![...real[ref.name], ...FACTS.otherReferences[ref.name]].includes(ref.grams), `${ref.name}: ${ref.grams} g is a real reference amount`);
  }
});

test('scaling-up facts: the cup of flour and the recipes', () => {
  assert.deepEqual(H.FLOUR_CUP, FACTS.flour);
  const hook = fixed('kitchen-to-factory', 'hook');
  assert.equal(hook.answer, FACTS.flour.dipped);
  assert.ok(hook.min < hook.answer - hook.tolerance && hook.max > hook.answer + hook.tolerance);
  assert.equal((hook.answer - hook.min) % hook.step, 0, 'the slider can land on the answer');
  assert.ok(visible(hook).includes("America's Test Kitchen") && visible(hook).includes('King Arthur Baking'));
  for (const recipe of H.RECIPES) assert.equal(recipe.parts.reduce((t, [, p]) => t + p, 0), 100, recipe.name);
  const text = lessonText('kitchen-to-factory');
  assert.ok(text.includes('Hazard Analysis and Critical Control Points'));
  assert.ok(text.includes('Rosato and others, 1987'));
});

/* -------------------------------------------------------------- care (docs/HEALTH.md) */

test('no step asks for the learner\'s own data, and there is no free-text question about their life', () => {
  const own = /\b(your|you have|do you (have|take|eat|weigh|suffer)|are you|have you)\b[^.?!\n]*\b(allerg|intoleran|coeliac|weigh|diet|illness|condition|medic|symptom|eat each day)/i;
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      const step = fixed(id, raw.id);
      assert.ok(!own.test(asked(step)), `${id}/${raw.id} asks about the learner`);
      assert.ok(!['reflect', 'short'].includes(raw.type) || raw.personal === true, `${id}/${raw.id}: free text about the learner is marked personal`);
    }
  }
});

test('steps about anaphylaxis, the emergency number, a threat to life or a death are sober', () => {
  const grave = /anaphyla|emergency number|life-threatening|\bdeaths?\b|\bdied\b|\bdies\b|fatal/i;
  let found = 0;
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      if (!grave.test(visible(fixed(id, raw.id)))) continue;
      found++;
      assert.equal(raw.tone, 'sober', `${id}/${raw.id} needs tone: 'sober'`);
    }
  }
  assert.ok(found >= 2, 'the anaphylaxis teaching and its check were found');
  assert.equal(stepOf('allergens', 'teach-anaphylaxis').tone, 'sober');
  assert.equal(stepOf('allergens', 'emergency').tone, 'sober');
  assert.equal(stepOf('kitchen-to-factory', 'recall').tone, 'sober', 'the recall of an undeclared allergen is not a moment for confetti');
  // the emergency step sends the learner to the emergency number, and nothing teaches injection technique
  const emergency = fixed('allergens', 'emergency');
  assert.ok(/emergency number/.test(emergency.options.find((o) => o.correct).text));
  // the position: lying down, or sitting up if breathing is hard, and no walking about (NHS)
  assert.match(emergency.explain, /lies down, or sits up if breathing is hard, and does not walk about/);
  assert.match(visible(fixed('allergens', 'teach-anaphylaxis')), /lies down\*\*, or sits up if breathing is hard, and does not stand or walk about/);
  assert.ok(!/\b(thigh|needle|hold for|seconds|click)\b/i.test(lessonText('allergens')), 'no injection technique');
});

test('country rules stay out of graded answers', () => {
  // A graded step may name a country or a legal scheme only if it is listed here with the reason.
  const allowed = {
    'allergens/sort-lists': 'the list-sorting step of the syllabus: both legal lists are on the screen above it, and the buckets name them',
    'shelf-life/after-date': 'an example pack whose wording is defined in the question; the answer follows from the kind of date, not from a country',
    'reading-the-pack/true-false': 'says what an E number is in Europe (an approval code); no threshold',
  };
  const country = /\b(EU|UK|US|United States|United Kingdom|Europe|European|Canada|Australia|New Zealand|France|FDA|Daily Value|reference intake|Nutri-Score|Health Star|traffic lights?)\b/;
  // country thresholds that must never be needed for a graded answer
  const thresholds = [/of fibre per 100 g/, /at least [\d.]+ g per (100 g|serving)/, /2,?300 mg/, /\b10 mg per (kilogram|litre)/, /90 days/, /17\.5/, /22\.5/, /\b(source of|high in|low in|good source)\b[^.\n]*\b\d/];
  const named = [];
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      if (!isGraded(raw)) continue;
      for (let seed = 1; seed <= 40; seed++) {
        const step = fixed(id, raw.id, seed);
        const shown = asked(step);
        for (const t of thresholds) assert.ok(!t.test(shown), `${id}/${raw.id} uses a country threshold (${t})`);
        if (country.test(shown) && !named.includes(`${id}/${raw.id}`)) named.push(`${id}/${raw.id}`);
      }
    }
  }
  assert.deepEqual(named.sort(), Object.keys(allowed).sort());
  // and the screens that do carry country rules are teaching screens that name the country
  for (const [id, stepId, names] of [['allergens', 'teach-lists', ['United States', 'EU and UK']], ['shelf-life', 'teach-wording', ['Canada', 'United States']], ['reading-the-pack', 'teach-percent', ['EU and UK', 'US Daily Value']], ['reading-the-pack', 'teach-claims', ['In the EU', 'United States']], ['reading-the-pack', 'teach-front', ['United Kingdom', 'France', 'Australia and New Zealand', 'Chile', 'Canada']]]) {
    const raw = stepOf(id, stepId);
    assert.equal(raw.type, 'info');
    for (const name of names) assert.ok(visible(fixed(id, stepId)).includes(name), `${id}/${stepId} names ${name}`);
  }
});

test('handling guidance points to the local authority, and nothing here ranks foods or warns against additives', () => {
  assert.ok(/food authority/.test(lessonText('allergens')));
  assert.ok(/those of the country you are in/.test(lessonText('shelf-life')));
  assert.ok(/ask the local food authority/.test(lessonText('kitchen-to-factory')));
  assert.ok(/not legal advice/.test(lessonText('kitchen-to-factory')));
  for (const id of LESSONS) {
    const text = lessonText(id);
    assert.ok(!/\b(junk food|bad foods?|good foods?|unhealthy|healthy choice|clean eating|toxic|chemicals in (your|our) food|you should (eat|avoid))\b/i.test(text), `${id}: judging words`);
  }
  assert.ok(/It is not a warning/.test(lessonText('reading-the-pack')));
  // The traffic-light picture shows the example product's fat as HIGH, in red. The screen says what a light is
  // (a band for an amount in 100 g) and that it is not a verdict on the food.
  const front = visible(fixed('reading-the-pack', 'teach-front'));
  assert.match(front, /A light is a band for the amount in 100 g: green low, amber medium, red high\. It describes the food\. It is not a verdict on it/);
  assert.match(front, /Fat 20 g: high/, 'the picture the sentence is there for');
  // the two label words that the course has not met before are said in plain words where the panel first appears
  const panel = visible(fixed('reading-the-pack', 'teach-panel'));
  assert.match(panel, /\*\*Energy\*\*, the body's fuel, is printed in kilojoules \(kJ\) and kilocalories \(kcal\)/);
  assert.match(panel, /\*\*Saturates\*\* are the fats that are solid at room temperature/);
  assert.match(panel, /not advice, and may be less than a person eats/);
});

test('house style: no dashes used as punctuation, British spelling of the course words, the last next line', () => {
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      for (let seed = 1; seed <= 30; seed++) {
        const text = visible(fixed(id, raw.id, seed));
        assert.ok(!/[—–]/.test(text), `${id}/${raw.id}: em or en dash`);
        assert.ok(!/ - /.test(text.replace(/^\s*- /gm, '').replace(/\n\s*- /g, '\n')), `${id}/${raw.id}: a hyphen used as a dash`);
        assert.ok(!/\b(fiber|color|flavor|liter|center|sulfite)s?\b/.test(text.replace(/"[^"]*"/g, '')), `${id}/${raw.id}: US spelling outside a quotation`);
      }
    }
    assert.ok(!/[—–]/.test(lessons[id].recap.join(' ') + lessons[id].next), `${id}: dash in the recap or next line`);
  }
  assert.ok(lessons['kitchen-to-factory'].next.includes('Movement and Fitness'));
  assert.ok(/you can now/i.test(lessons['kitchen-to-factory'].next));
});

/* ---------------------------------------------------------- the widget and the steps that use it */

const shaken = (ratio, sticky, shakes, seed) => {
  const rng = makeRng(seed);
  let order = mixedOrder(6, 36);
  for (let k = 0; k < shakes; k++) order = shakeOnce(order, () => rng.next(), ratio, sticky);
  return order;
};
const count = (order, kind) => order.filter((k) => k === kind).length;

test('mix-segregation: a fresh jar is evenly mixed, and a shake neither adds nor loses a piece', () => {
  const order = mixedOrder(6, 36);
  assert.equal(order.length, 42);
  assert.equal(count(order, 1), 6);
  assert.ok(Math.abs(separation(order)) < 0.1, `a fresh jar has separation ${separation(order)}`);
  assert.ok(separation(separatedOrder(6, 36)) > 0.95);
  assert.equal(separation([0, 0, 0]), 0);
  assert.ok(separation([1, 1, 0, 0]) < 0, 'big pieces at the bottom count as negative');
  const rng = makeRng(11);
  let next = order;
  for (let k = 0; k < 50; k++) {
    const before = next;
    next = shakePass(next, () => rng.next(), 2.4);
    assert.equal(next.length, 42);
    assert.equal(count(next, 1), 6);
    // a piece moves one place at most in a pass
    const big = (o) => o.map((kind, i) => (kind === 1 ? i : -1)).filter((i) => i >= 0);
    big(before).forEach((pos, i) => assert.ok(Math.abs(big(next)[i] - pos) <= 1));
  }
  assert.deepEqual(order, mixedOrder(6, 36), 'shaking does not change the order it was given');
  assert.equal(PASSES, 2);
});

test('mix-segregation: the swap rule', () => {
  assert.deepEqual(swapChances(1), { up: JOSTLE, down: JOSTLE });
  assert.ok(swapChances(2.4).up > swapChances(1.4).up && swapChances(1.4).up > swapChances(1).up, 'a bigger size difference lifts big pieces faster');
  assert.equal(swapChances(2.4).down, JOSTLE);
  assert.ok(swapChances(2.4, true).up < swapChances(2.4).up / 10, 'a coat of oil makes pieces cling');
  assert.deepEqual(swapChances(9), swapChances(LIMITS.ratio[1]), 'the ratio is held within its limits');
  assert.ok(swapChances(LIMITS.ratio[1]).up < 1);
});

test('mix-segregation: big pieces rise, equal pieces stay mixed, oiled pieces stay mixed', () => {
  for (let seed = 1; seed <= 60; seed++) {
    assert.ok(separation(shaken(2.4, false, 20, seed)) > 0.7, `seed ${seed}: 20 shakes separate the default jar`);
    assert.ok(separation(shaken(2.4, false, 30, seed)) > 0.9, `seed ${seed}: 30 shakes separate it almost fully`);
    assert.ok(Math.abs(separation(shaken(1, false, 30, seed))) < 0.3, `seed ${seed}: equal sizes stay mixed`);
    assert.ok(separation(shaken(2.4, true, 30, seed)) < 0.3, `seed ${seed}: oiled pieces stay mixed`);
    assert.ok(separation(shaken(2.8, true, 30, seed)) < 0.3, `seed ${seed}: oiled pieces stay mixed at the largest size`);
  }
  const mean = (ratio) => { let t = 0; for (let seed = 1; seed <= 60; seed++) t += separation(shaken(ratio, false, 30, seed)); return t / 60; };
  assert.ok(mean(1.4) < mean(1.8) && mean(1.8) < mean(2.4), 'the nearer the sizes, the less the jar separates');
});

test('mix-segregation: the picture packs every piece inside the jar without overlap, equally full at every size', () => {
  const fills = [];
  for (const ratio of [1, 1.4, 2, 2.4, 2.8]) {
    const r = radii(6, 36, ratio);
    assert.ok(close(r.large / r.small, ratio, 0.01));
    assert.ok(close(Math.PI * (36 * r.small ** 2 + 6 * r.large ** 2), 27000, 150), 'the pieces cover the same area at every ratio');
    for (const order of [mixedOrder(6, 36), separatedOrder(6, 36), shaken(ratio, false, 12, 5)]) {
      const placed = pack(order, { width: 200, rSmall: r.small, rLarge: r.large });
      assert.equal(placed.length, 42);
      placed.forEach((p, i) => {
        assert.equal(p.kind, order[i]);
        assert.ok(p.x - p.r >= -0.5 && p.x + p.r <= 200.5 && p.y - p.r >= -0.01, `piece ${i} is inside the jar`);
        for (let j = 0; j < i; j++) {
          const q = placed[j];
          assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= p.r + q.r - 1.5, `pieces ${j} and ${i} overlap at ratio ${ratio}`);
        }
      });
      const q = quarters(placed);
      fills.push(q.fill);
      assert.ok(q.fill < 270, 'the heap stays below the rim of the jar');
      assert.ok(q.top.large + q.bottom.large <= 6 && q.top.small + q.bottom.small <= 36);
    }
  }
  assert.ok(Math.max(...fills) - Math.min(...fills) < 60, `the jar is about equally full: ${Math.min(...fills)} to ${Math.max(...fills)}`);
  // a separated jar: the top quarter holds big pieces and the bottom quarter none
  const r = radii(6, 36, 2.4);
  const q = quarters(pack(separatedOrder(6, 36), { width: 200, rSmall: r.small, rLarge: r.large }));
  assert.ok(q.top.large >= 3 && q.bottom.large === 0 && q.bottom.small >= 6, JSON.stringify(q));
});

test('mix-segregation: the examples are complete specs', () => {
  assert.ok(Array.isArray(jarExamples) && jarExamples.length >= 2);
  for (const ex of jarExamples) {
    const spec = ex.spec || ex;
    assert.equal(spec.type, 'mix-segregation');
    if (spec.ratio !== undefined) assert.ok(spec.ratio >= LIMITS.ratio[0] && spec.ratio <= LIMITS.ratio[1]);
  }
});

test('the checks of the steps that use a widget accept the right states and explain the wrong ones', () => {
  const state = (over) => ({ shakes: 0, ratio: 2.4, sticky: false, separation: 0, top: { large: 1, small: 6 }, bottom: { large: 1, small: 6 }, large: 6, small: 36, changed: [], ...over });
  const shake = stepOf('kitchen-to-factory', 'shake');
  assert.equal(shake.graded, false);
  assert.equal(shake.check(state({ shakes: 20, separation: 0.9 })), true);
  assert.equal(typeof shake.check(state({ shakes: 19 })), 'string');
  assert.deepEqual(shake.widget.controls, [], 'the first jar has nothing to adjust');

  const keep = stepOf('kitchen-to-factory', 'keep-mixed');
  assert.match(keep.check(state({ shakes: 30, separation: 0.05 })), /Change the mix first/);
  assert.match(keep.check(state({ changed: ['ratio'], ratio: 1, shakes: 10 })), /30/);
  assert.match(keep.check(state({ changed: ['ratio'], ratio: 2, shakes: 30, separation: 0.8 })), /still rise/);
  assert.equal(keep.check(state({ changed: ['ratio'], ratio: 1, shakes: 30, separation: 0.05 })), true);
  assert.equal(keep.check(state({ changed: ['sticky'], sticky: true, shakes: 40, separation: 0.2 })), true);
  assert.deepEqual(keep.widget.controls, ['ratio', 'sticky']);
  assert.deepEqual(keep.solution, { ratio: 1, shakes: 30 });
  // The verdict depends on the settings and the number of shakes alone, never on how one random run fell:
  // the same settings must get the same answer whatever the jar happens to look like.
  for (const sep of [-0.3, 0, 0.1, 0.29, 0.3, 0.5, 1]) {
    for (let r10 = 10; r10 <= 28; r10 += 2) {
      const ratio = r10 / 10;
      for (const sticky of [false, true]) {
        const verdict = keep.check(state({ changed: ['ratio', 'sticky'], ratio, sticky, shakes: 30, separation: sep }));
        if (sticky || ratio === 1) assert.equal(verdict, true, `ratio ${ratio}, oil ${sticky}, separation ${sep}`);
        else {
          assert.equal(typeof verdict, 'string'); assert.match(verdict, new RegExp(`Nuts ${ratio} times as wide as the seeds still rise`)); assert.match(verdict, /size of the seeds, or turn on the oil/);
          // near sizes: the message owns up to a jar that can still look mixed after 30 shakes
          assert.equal(/may look mixed/.test(verdict), ratio <= 1.4, `ratio ${ratio}`);
        }
        assert.match(keep.check(state({ changed: ['ratio', 'sticky'], ratio, sticky, shakes: 29, separation: sep })), /It shows 29/);
      }
    }
  }
  // oil switched on and off again leaves the first jar: not a fix
  assert.equal(typeof keep.check(state({ changed: ['sticky'], ratio: 2.4, sticky: false, shakes: 30, separation: 0.1 })), 'string');
  // The model behind that verdict, over many runs. Equal sizes and oiled pieces stay mixed for 30 shakes at
  // every setting; nuts a little bigger (1.2 times) look mixed after 30 shakes in some runs and not in others,
  // and are sorted after 100 shakes in every run, which is why 1.2 is not accepted.
  let mixedAt30 = 0; let runs = 0;
  for (let seed = 1; seed <= 200; seed++) {
    runs++;
    if (separation(shaken(1.2, false, 30, seed)) < 0.3) mixedAt30++;
    assert.ok(separation(shaken(1.2, false, 100, seed)) >= 0.3, `seed ${seed}: 1.2 times is sorted after 100 shakes`);
    assert.ok(Math.abs(separation(shaken(1, false, 60, seed))) < 0.3, `seed ${seed}: equal sizes after 60 shakes`);
    for (const ratio of [1.2, 2, 2.8]) assert.ok(separation(shaken(ratio, true, 30, seed)) < 0.3, `seed ${seed}: oiled at ${ratio}`);
  }
  assert.ok(mixedAt30 > 0.2 * runs && mixedAt30 < 0.95 * runs, `1.2 times without oil looks mixed after 30 shakes in ${mixedAt30} of ${runs} runs: a matter of luck`);
  assert.match(keep.explain, /slows the sorting a great deal and does not end it/);

  const read = stepOf('allergens', 'read-label');
  assert.equal(read.check({ picked: 'ingredients', pack: 0 }), true);
  assert.equal(typeof read.check({ picked: 'precaution', pack: 0 }), 'string');
  assert.equal(read.check({ picked: null, pack: null }), false);
  assert.ok(read.widget.labels[0].rows.find((r) => r.id === 'ingredients').text.includes('**milk**'));

  const find = stepOf('reading-the-pack', 'find-line');
  assert.equal(find.check({ picked: 'lot', pack: 0 }), true);
  for (const id of ['date', 'maker', 'name', 'net']) assert.equal(typeof find.check({ picked: id, pack: 0 }), 'string');
  assert.equal(find.check({ picked: null, pack: null }), false);
  const rows = find.widget.labels[0].rows.map((r) => r.id);
  assert.deepEqual(rows, ['name', 'ingredients', 'allergy', 'net', 'date', 'lot', 'maker', 'nutrition'], 'the example label carries the eight things a pack must tell');
  assert.ok(find.widget.labels[0].rows.find((r) => r.id === 'net').text === '400 g');
});
