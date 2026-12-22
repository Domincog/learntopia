// Independent checks of "Food Science", lessons 1 to 3 (inside-food, food-changes, microbes).
//
// The facts of the three lessons are typed in here a second time, from the source tables themselves (each with
// the body and year it comes from), and compared with the tables the lessons are built from. Every generated
// question is re-solved from its own wording: the numbers are parsed out of the text the learner sees and
// worked by another route (counting up, or doubling in a loop). Interact steps are checked by feeding their
// `check` every state the controls allow. The care rules of docs/HEALTH.md are asserted near the end, and the
// pure functions of the `microbe-growth` widget are unit-tested last.
//
//   node --test tests/food-science-material.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/food-science/course.js';
import * as H from '../content/courses/food-science/helpers-material.js';
import { doublingMinutes, countAt, countText, clockText, doublingText, chartTop, examples } from '../src/widgets/microbe-growth.js';

const SEEDS = 200;
const LESSONS = ['inside-food', 'food-changes', 'microbes'];
/** Every generated step. Each one is re-derived by a test below; a later test keeps this list complete. */
const GENERATED = {
  'inside-food': ['dry-part'],
  'food-changes': ['first-rancid', 'q10-calc'],
  microbes: ['extend', 'count-after'],
};
/** Every interact step, with the widget it uses. Each has a test below. */
const INTERACT = {
  'inside-food': { explore: 'food-makeup', 'wetter-than-milk': 'food-makeup' },
  'food-changes': {},
  microbes: { 'grow-explore': 'microbe-growth', colder: 'microbe-growth' },
};
const tested = new Set();
const interactTested = new Set();

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/food-science/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'food-science', id);
}
const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const one = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);
const flat = (s) => String(s).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const number = (s) => Number(String(s).replace(/,/g, ''));
const grab = (re, text, msg) => { const m = re.exec(text); assert.ok(m, `${msg || 'pattern'} ${re} not found in: ${text}`); return m.slice(1); };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: expected ${b} within ${tol}, got ${a}`);

/** Run a generated step with many seeds and hand each concrete step to `verify`. Returns how many different questions appeared. */
function eachVariant(lesson, id, verify, n = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < n; k++) {
    const s = resolveStep(step, makeRng(4217 + k * 7919), id);
    texts.add(flat(s.text) + flat(s.template || ''));
    try { verify(s); } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${flat(s.text)}`; throw err; }
  }
  return texts.size;
}
function interact(lesson, id) {
  const step = one(lesson, id);
  assert.equal(step.type, 'interact', `${lesson}/${id}`);
  assert.equal(step.widget.type, INTERACT[lesson][id], `${lesson}/${id} uses ${INTERACT[lesson][id]}`);
  assert.ok(step.widget.alt && step.widget.alt.length > 30, `${lesson}/${id}: the widget has a text alternative`);
  interactTested.add(`${lesson}/${id}`);
  return step;
}
function refuses(step, state, msg) {
  const res = step.check(state);
  assert.notEqual(res, true, `${step.id}: ${msg || JSON.stringify(state)} should not be accepted`);
  if (typeof res === 'string') assert.ok(res.length > 15 && !/undefined|NaN|Infinity/.test(res), `${step.id}: feedback "${res}"`);
  return res;
}
/** Every string a learner can see in a resolved step (figure markup and data keys excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'color', 'expr', 'mode', 'kind', 'unit', 'tone', 'food']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
/** All steps of a lesson, resolved with a few seeds, as [step, text of everything visible]. */
function resolvedSteps(lesson, seeds = [1, 2, 3, 4, 5, 6, 7, 8]) {
  const out = [];
  for (const step of lessons[lesson].steps) {
    for (const seed of (step.gen ? seeds : [1])) {
      const s = resolveStep(step, makeRng(seed), step.id);
      out.push([s, visible(s).join(' \n ')]);
    }
  }
  return out;
}
const role = (s) => (s.type === 'info' ? 'teach' : s.mode === 'predict' ? 'predict' : s.type === 'reflect' ? 'reflect' : s.graded ? 'graded' : 'explore');

/* ------------------------------------------------- the facts, a second time */

// USDA FoodData Central, SR Legacy release (April 2018), per 100 g, by FDC id: [water, carbohydrate by difference
// (fibre included), fibre, protein, fat]. Read from the downloaded dataset, not from the helper module.
const USDA = {
  168409: [95.23, 3.63, 0.5, 0.65, 0.11],     // Cucumber, with peel, raw
  171265: [88.13, 4.8, 0, 3.15, 3.25],        // Milk, whole, 3.25% milkfat
  171287: [76.15, 0.72, 0, 12.56, 9.51],      // Egg, whole, raw, fresh
  171077: [73.9, 0, 0, 22.5, 2.62],           // Chicken breast, skinless, boneless, raw
  174924: [36.42, 49.42, 2.7, 8.85, 3.33],    // Bread, white, commercially prepared
  173414: [36.75, 3.37, 0, 22.87, 33.31],     // Cheese, cheddar
  172746: [5.05, 74.05, 2.8, 9.46, 8.64],     // Crackers, saltines
  171413: [0, 0, 0, 0, 100],                  // Oil, olive
  170393: [88.29, 9.58, 2.8, 0.93, 0.24],     // Carrots, raw
  171688: [85.56, 13.81, 2.4, 0.26, 0.17],    // Apples, raw, with skin
  174683: [80.54, 18.1, 0.9, 0.72, 0.16],     // Grapes, red or green, raw
  170026: [79.25, 17.49, 2.1, 2.05, 0.09],    // Potatoes, flesh and skin, raw
  173944: [74.91, 22.84, 2.6, 1.09, 0.33],    // Bananas, raw
  169757: [68.44, 28.17, 0.4, 2.69, 0.28],    // Rice, white, long-grain, cooked
  172183: [87.57, 0.73, 0, 10.9, 0.17],       // Egg, white, raw
  168927: [9.9, 74.67, 3.2, 13.04, 1.51],     // Pasta, dry
  168928: [62.13, 30.86, 1.8, 5.8, 0.93],     // Pasta, cooked
  171009: [21.65, 0.57, 0, 0.96, 74.85],      // Mayonnaise, regular
  170187: [4.07, 13.71, 6.7, 15.23, 65.21],   // Walnuts, english
  172430: [6.5, 16.13, 8.5, 25.8, 49.24],     // Peanuts, all types, raw
  169677: [1.86, 53.83, 3.1, 6.39, 33.98],    // Potato chips, plain, salted
  168893: [10.74, 71.97, 10.7, 13.21, 2.5],   // Wheat flour, whole-grain
  168894: [11.92, 76.31, 2.7, 10.33, 0.98],   // Wheat flour, white, all-purpose
  172420: [8.26, 63.35, 10.7, 24.63, 1.06],   // Lentils, raw
  169655: [0.02, 99.98, 0, 0, 0],             // Sugars, granulated
};
// The foods of the lessons by the name the learner reads, with the FDC id typed here independently.
const WATER_FDC = { cucumber: 168409, 'whole milk': 171265, 'raw carrot': 170393, apple: 171688, grapes: 174683, 'raw potato': 170026, 'raw egg': 171287, banana: 173944, 'raw chicken breast': 171077, 'cooked white rice': 169757 };
const FAT_FDC = { 'shelled walnuts': 170187, 'shelled peanuts': 172430, 'potato crisps': 169677, 'wholemeal flour': 168893, 'white flour': 168894, 'dry pasta': 168927, 'dried lentils': 172420, 'white sugar': 169655 };
// Browning: water boils at 100 °C; the Maillard reaction (L.-C. Maillard, 1912) becomes fast from about 140 °C;
// sucrose caramelises at about 170 °C (McGee, On Food and Cooking, 2004).
const BROWNING = { boil: 100, maillard: 140, caramel: 170, year: 1912 };
// Staling: Boussingault 1852 (sealed bread stales all the same); bread at 7 °C staled in 1 day as much as bread
// at 30 °C in 6 days (McGee 2004).
const STALING = { year: 1852, cold: [7, 1], warm: [30, 6] };
// WHO estimates of the global burden of foodborne diseases 2000-2021 (published 2026): 866 million ill and
// 1.52 million deaths a year. World population in 2021: about 7.9 billion (UN World Population Prospects 2022).
const WHO = { illMillion: 866, deathsMillion: 1.52, year: 2021, published: 2026, worldMillion: 7900 };
// Sizes in micrometres: E. coli about 2 long, baker's yeast 5 to 10, norovirus about 0.04 (Brock 2018; CDC).
const SIZE = { bacterium: 2, yeast: [5, 10], virus: 0.04 };
// The growth model: Ratkowsky's square-root rule with a minimum of 2 °C, one doubling every 20 minutes at 35 °C.
const ratkowsky = (t) => 20 * ((35 - 2) / (t - 2)) ** 2;
// The four groups for whom food poisoning is most serious (CDC 2025; WHO fact sheet).
const GROUPS = [/bab(y|ies)|young children|two-year-old/i, /older|84/i, /pregnan/i, /immun/i];

/* ------------------------------------------------------------- structure */

test('the three lessons are lessons 1 to 3 of the course, in order', () => {
  const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(ids.slice(0, 3), LESSONS);
  for (const id of LESSONS) assert.equal(lessons[id].id, id);
});

test('shape of each lesson: length, ids, recap, pointer to the next lesson, rhythm', () => {
  for (const id of LESSONS) {
    const { steps, recap, next } = lessons[id];
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    assert.ok(recap.length >= 3 && recap.length <= 5, `${id}: recap of ${recap.length} lines`);
    assert.match(next, /^Next: .+\?$/, `${id}: the pointer to the next lesson is a question`);
    const roles = steps.map((s) => role(resolveStep(s, makeRng(1), s.id)));
    for (let i = 2; i < roles.length; i++) assert.ok(!(roles[i] === 'teach' && roles[i - 1] === 'teach' && roles[i - 2] === 'teach'), `${id}: three teaching screens in a row at ${steps[i].id}`);
    assert.ok(roles.filter((r) => r === 'predict').length <= 2, `${id}: at most two predictions`);
    assert.equal(roles[0], 'predict', `${id} opens with a prediction`);
    const last = steps[steps.length - 1];
    const closing = last.type === 'info' ? steps[steps.length - 2] : last;
    assert.ok(['reflect', 'match', 'bucket', 'multi'].includes(closing.type), `${id} ends with a reflection or a mixed check, got ${closing.type}`);
    const doing = steps.filter((s) => !['info', 'choice', 'multi', 'reflect'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: at least two steps where the learner does something other than pick an option`);
    const reviews = steps.filter((s) => s.review === true);
    assert.ok(reviews.length >= 2 && reviews.length <= 4, `${id}: ${reviews.length} review steps`);
    for (const s of reviews) assert.ok(s.type !== 'info' && s.type !== 'reflect' && s.graded !== false, `${id}/${s.id}: a review step is a graded question`);
  }
  assert.match(lessons['inside-food'].next, /brown|stale/);
  assert.match(lessons['food-changes'].next, /grows on food|multiply/);
  assert.match(lessons.microbes.next, /moisture|honey/);
});

test('teach before you ask: a teaching screen comes before every graded step, and before each new idea is tested', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(1), s.id));
    const roles = steps.map(role);
    const firstGraded = roles.indexOf('graded');
    const firstTaught = roles.findIndex((r) => r === 'teach' || r === 'explore');
    assert.ok(firstTaught >= 0 && firstTaught < firstGraded, `${id}: teaching comes before the first graded step`);
    assert.ok(roles.filter((r) => r === 'teach').length >= 5, `${id}: at least five teaching screens`);
    // never more than three graded steps without a teaching screen or an exploration between them
    let run = 0;
    roles.forEach((r, i) => { run = r === 'graded' ? run + 1 : 0; assert.ok(run <= 3, `${id}: four graded steps in a row at ${steps[i].id}`); });
  }
  // Each term is introduced in bold on a teaching screen before any graded step uses the word.
  const TERMS = {
    'inside-food': ['starch', 'fibre', 'protein', 'gelatinisation', 'denaturing', 'gluten', 'emulsifier', 'emulsion', 'lecithin'],
    'food-changes': ['Maillard reaction', 'Caramelisation', 'enzyme', 'enzymatic browning', 'retrogradation', 'rancid', 'oxidation', 'unsaturated', 'antioxidant'],
    microbes: ['Microbes', 'cells', 'Bacteria', 'Yeasts', 'Moulds', 'Viruses', 'parasites', 'fermentation', 'pathogen', 'Toxins', 'Spores'],
  };
  for (const id of LESSONS) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(1), s.id));
    for (const term of TERMS[id]) {
      const bold = new RegExp(`\\*\\*${term}`, 'i');
      const word = new RegExp(`\\b${term}`, 'i');
      const taughtAt = steps.findIndex((s) => s.type === 'info' && bold.test(s.text));
      assert.ok(taughtAt >= 0, `${id}: "${term}" is introduced in bold on a teaching screen`);
      const usedAt = steps.findIndex((s) => role(s) === 'graded' && word.test(visible({ text: s.text, options: s.options, items: s.items, pairs: s.pairs, buckets: s.buckets }).join(' ')));
      if (usedAt >= 0) assert.ok(taughtAt < usedAt, `${id}: "${term}" is taught (${steps[taughtAt].id}) before it is asked about (${steps[usedAt].id})`);
    }
  }
  // the units and symbols are read out where they first appear
  assert.match(raw('food-changes', 'maillard').text, /°C\*\* \(read "degrees Celsius"\)/);
  assert.match(raw('microbes', 'kinds').text, /\*\*micrometre\*\*, written µm, is a thousandth of a millimetre/);
  assert.match(raw('microbes', 'colder').text, /°C \(read "degrees Celsius"\)/);
  assert.match(raw('inside-food', 'explore').text, /\*\*per 100 g\*\*: in every 100 grams of the food/);
});

test('worked examples come before the calculations they prepare', () => {
  const index = (lesson, id) => lessons[lesson].steps.findIndex((s) => s.id === id);
  // 100 - water
  const explore = raw('inside-food', 'explore').text;
  const [w, rest] = grab(/100 − (\d+) = \*\*(\d+) g\*\*/, explore).map(Number);
  assert.equal(w + rest, 100);
  assert.ok(index('inside-food', 'explore') < index('inside-food', 'dry-part'));
  // the rule of thumb for heat
  const q10 = raw('food-changes', 'q10').text;
  assert.match(q10, /:::example/);
  const [base] = grab(/about \*\*(\d+) months\*\* at 20 °C/, q10).map(Number);
  assert.match(q10, new RegExp(`At 30 °C[^\\n]*${base} ÷ 2 = \\*\\*${base / 2} months`));
  assert.match(q10, new RegExp(`At 40 °C[^\\n]*${base / 2} ÷ 2 = \\*\\*${base / 4} months`));
  assert.match(q10, new RegExp(`At 10 °C[^\\n]*${base} × 2 = \\*\\*${base * 2} months`));
  assert.ok(index('food-changes', 'q10') < index('food-changes', 'q10-calc'));
  // doubling
  const doubling = raw('microbes', 'doubling').text;
  assert.match(doubling, /:::example/);
  const rows = [...doubling.matchAll(/\| (start|\d+ min|\d+ hour) \| (\d+) \|/g)].map((m) => Number(m[2]));
  assert.deepEqual(rows, [1, 2, 4, 8]);
  assert.match(doubling, /5 → 10 → 20 → \*\*40\*\*/);
  assert.ok(index('microbes', 'doubling') < index('microbes', 'extend') && index('microbes', 'extend') < index('microbes', 'count-after'));
});

/* ------------------------------------------------- generated questions, re-solved */

test('inside-food/dry-part: what is left of 100 g once the water has gone', () => {
  const seen = new Set();
  const variants = eachVariant('inside-food', 'dry-part', (s) => {
    const text = flat(s.text);
    const [name, water] = grab(/Every 100 g of (.+?) contains about (\d+) g of water/, text);
    seen.add(name);
    assert.ok(name in WATER_FDC, `${name} is in the second table`);
    near(Number(water), USDA[WATER_FDC[name]][0], 0.5, `water in ${name} (USDA)`);
    // another route: count up from the water to 100
    let left = 0;
    for (let g = Number(water); g < 100; g++) left++;
    assert.equal(s.answer, left);
    assert.ok(Number.isInteger(s.answer) && s.answer > 0 && s.answer < 100);
    assert.equal(s.unit, 'g');
    for (const [v, why] of s.wrong) { assert.notEqual(v, s.answer, 'a named slip is really wrong'); assert.ok(why.length > 20); }
    assert.ok(s.wrong.some(([v]) => v === Number(water)), 'answering with the water itself gets its own feedback');
    assert.match(flat(s.explain), new RegExp(`100 − ${water} = ${left} g`));
    assert.match(flat(s.explain), new RegExp(`In ${name} that dry part is `));
  });
  assert.equal(variants, Object.keys(WATER_FDC).length);
  assert.equal(seen.size, H.WATER_IN.length);
  // what the dry part "mostly" is, checked against the composition
  for (const f of H.WATER_IN) {
    const [, carb, , protein, fat] = USDA[WATER_FDC[f.food]];
    const top = [['carb', carb], ['protein', protein], ['fat', fat]].sort((a, b) => b[1] - a[1])[0][0];
    if (/^nearly all protein/.test(f.rest)) assert.equal(top, 'protein', f.food);
    if (/^mostly protein and fat/.test(f.rest)) assert.ok(protein + fat > 5 * carb, f.food);
    if (/starch|sugars|carbohydrate/.test(f.rest) && !/protein/.test(f.rest)) assert.equal(top, 'carb', f.food);
  }
});

test('food-changes/first-rancid: the food with far more fat is the one that goes rancid', () => {
  const variants = eachVariant('food-changes', 'first-rancid', (s) => {
    const lines = [...s.text.matchAll(/^\s*- (An? (?:bag|packet) of (.+?)) \((.+)\)\s*$/gm)].map((m) => ({ label: m[1], name: m[2], note: m[3] }));
    assert.equal(lines.length, 2, 'two foods are listed');
    const fat = lines.map((l) => {
      assert.ok(l.name in FAT_FDC, `${l.name} is in the second table`);
      const real = USDA[FAT_FDC[l.name]][4];
      const said = /no fat at all/.test(l.note) ? 0 : Number(grab(/about ([\d.]+) g of fat in every 100 g/, l.note)[0]);
      near(said, real, 0.5, `fat in ${l.name} (USDA)`);
      return real;
    });
    const richer = fat[0] > fat[1] ? 0 : 1;
    assert.ok(fat[richer] >= 2 * fat[1 - richer], 'the difference is large enough to be fair');
    assert.equal(s.options.length, 3);
    const right = s.options.filter((o) => o.correct);
    assert.equal(right.length, 1);
    assert.equal(right[0].text, lines[richer].label);
    assert.equal(s.options[0].text, lines[0].label, 'the options are in the order of the list');
    assert.equal(s.options[1].text, lines[1].label);
    assert.match(s.options[2].text, /^Neither/);
    for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 30, `"${o.text}" explains why it is wrong`);
    assert.ok(!/undefined/.test(s.explain) && s.explain.length > 60);
  });
  assert.equal(variants, 8, 'four pairs, each in both orders');
});

test('food-changes/q10-calc: halve the time for each 10 °C warmer, double it for each 10 °C cooler', () => {
  const answers = new Set();
  const variants = eachVariant('food-changes', 'q10-calc', (s) => {
    const text = flat(s.text);
    assert.match(text, /for each 10 °C warmer, many chemical changes in food go about twice as fast, and for each 10 °C cooler, about half as fast/);
    const [months, from] = grab(/for about (\d+) months at (\d+) °C/, text).map(Number);
    const [to] = grab(/how many months would it stay at its best at (\d+) °C\?/, text).map(Number);
    assert.equal(from, 20);
    // another route: walk from one temperature to the other in steps of 10 °C
    let m = months;
    for (let t = from; t < to; t += 10) m /= 2;
    for (let t = from; t > to; t -= 10) m *= 2;
    assert.equal(s.answer, m);
    assert.ok(Number.isInteger(s.answer) && s.answer >= 2, 'a whole number of months');
    assert.equal(s.unit, 'months');
    assert.ok(s.wrong.length >= 1);
    const slips = s.wrong.map(([v]) => v);
    assert.equal(new Set(slips).size, slips.length, 'slips are distinct');
    for (const [v, why] of s.wrong) { assert.ok(v > 0 && v !== s.answer, `slip ${v} is wrong and positive`); assert.ok(why.length > 30); }
    assert.ok(slips.includes(to > from ? months * 2 ** ((to - from) / 10) : months / 2), 'going the wrong way gets its own feedback');
    assert.match(flat(s.explain), new RegExp(`= ${m} months`));
    assert.match(flat(s.explain), to > from ? /halves/ : /doubles/);
    assert.equal(s.hints.length, 2);
    answers.add(`${months}/${to}`);
  });
  assert.equal(answers.size, 12, 'four shelf lives at three temperatures');
  assert.ok(variants >= 40);
  // the helper agrees with the walk
  assert.equal(H.q10Months(12, 40), 3);
  assert.equal(H.q10Months(12, 10), 24);
});

/** "40 min", "1 hour", "1 h 20 min", "3 hours" -> minutes, written here independently of the helper. */
function minutesOf(label) {
  let m = /^(\d+) min$/.exec(label);
  if (m) return Number(m[1]);
  m = /^(\d+) hours?$/.exec(label);
  if (m) return Number(m[1]) * 60;
  m = /^(\d+) h (\d+) min$/.exec(label);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  assert.fail(`cannot read the time "${label}"`);
}

test('microbes/extend: the table carries on doubling, and the blanks are the next three rows', () => {
  const variants = eachVariant('microbes', 'extend', (s) => {
    const [every] = grab(/double every (\d+) minutes/, flat(s.text)).map(Number);
    const [start] = grab(/The table starts with (\d+)\./, flat(s.text)).map(Number);
    const rows = [...s.template.matchAll(/^\s*\| (start|[\dhourmins ]+?) \| (\d+|\[\[\d+\]\]) \|\s*$/gm)].map((m) => ({ time: m[1] === 'start' ? 0 : minutesOf(m[1]), cell: m[2] }));
    assert.equal(rows.length, 6);
    rows.forEach((r, i) => assert.equal(r.time, i * every, `row ${i} is ${i * every} minutes in`));
    // another route: double in a loop
    let n = start;
    rows.forEach((r, i) => {
      if (i > 0) n += n;
      const blank = /^\[\[(\d+)\]\]$/.exec(r.cell);
      assert.equal(Boolean(blank), i >= 3, `rows 0 to 2 are given, rows 3 to 5 are blanks (row ${i})`);
      assert.equal(Number(blank ? blank[1] : r.cell), n, `row ${i}`);
    });
    assert.equal(s.blanks.length, 3);
    s.blanks.forEach((b, i) => assert.deepEqual(b.answers.map(String), [String(start * 2 ** (3 + i))]));
    assert.ok(n <= 320, 'the numbers stay small enough for mental arithmetic');
    assert.match(s.explain, new RegExp(`→ ${n}\\. After .+ there are 32 times as many`));
  });
  assert.equal(variants, 10, 'two doubling times and five starting numbers');
});

test('microbes/count-after: count the doublings, then double that many times', () => {
  const variants = eachVariant('microbes', 'count-after', (s) => {
    const text = flat(s.text);
    const [start, noun, every] = grab(/It holds (\d+) (bacterium|bacteria) of a kind that doubles every (\d+) minutes/, text);
    assert.equal(noun, start === '1' ? 'bacterium' : 'bacteria');
    const [label] = grab(/How many are there after (.+?)\?/, text);
    const minutes = minutesOf(label);
    assert.equal(minutes % Number(every), 0, 'a whole number of doublings');
    // another route: step through the time, doubling at each interval
    let n = Number(start);
    let doublings = 0;
    for (let t = Number(every); t <= minutes; t += Number(every)) { n *= 2; doublings++; }
    assert.ok(doublings >= 2 && doublings <= 6, `${doublings} doublings`);
    assert.equal(s.answer, n);
    assert.equal(s.unit, 'bacteria');
    const slips = s.wrong.map(([v]) => v);
    assert.equal(new Set(slips).size, slips.length, 'slips are distinct');
    for (const [v, why] of s.wrong) { assert.ok(v !== s.answer && v > 0, `slip ${v}`); assert.ok(why.length > 25 && !/undefined|NaN/.test(why)); }
    assert.ok(slips.includes(n / 2) && slips.includes(n * 2), 'one doubling short or over gets its own feedback');
    const chain = flat(s.explain).match(/: ([\d,]+(?: → [\d,]+)+)\./);
    assert.ok(chain, 'the explanation shows the chain of doublings');
    const links = chain[1].split(' → ').map(number);
    assert.equal(links.length, doublings + 1);
    links.forEach((v, i) => assert.equal(v, Number(start) * 2 ** i));
    assert.match(flat(s.explain), new RegExp(`is ${minutes} minutes, which is ${doublings} doublings of ${every} minutes`));
    assert.match(s.hints[0], new RegExp(`${minutes} minutes: ${doublings} doublings of ${every} minutes each`));
  });
  assert.ok(variants >= 80, `${variants} different questions`);
});

test('every generated step of the three lessons has been re-derived above', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated.sort(), [...GENERATED[id]].sort(), `${id}: the list of generated steps is complete`);
    for (const stepId of generated) assert.ok(tested.has(`${id}/${stepId}`), `${id}/${stepId} has a test`);
  }
});

/* ------------------------------------------------------------ interact steps */

test('inside-food/explore and wetter-than-milk: what the food bars accept', () => {
  const explore = interact('inside-food', 'explore');
  assert.equal(explore.graded, false);
  for (let n = 0; n <= 8; n++) {
    if (n >= 5) assert.equal(explore.check({ seenCount: n }), true);
    else assert.match(refuses(explore, { seenCount: n }), new RegExp(`${5 - n} to go`));
  }
  assert.equal(explore.widget.foods.length, 8);
  assert.ok(explore.solution.seen.length >= 5 && explore.solution.seen.every((id) => explore.widget.foods.some((f) => f.id === id)));
  assert.equal(explore.widget.energy, false, 'the energy bar is hidden: this lesson is about materials, not energy');

  const wetter = interact('inside-food', 'wetter-than-milk');
  assert.notEqual(wetter.graded, false);
  const ids = { cucumber: 168409, milk: 171265, egg: 171287, chicken: 171077, bread: 174924, cheddar: 173414, cracker: 172746, oil: 171413 };
  const accepted = [];
  for (const f of wetter.widget.foods) {
    // the parts by size, from the independent table: water first and protein second is what the task asks for
    const [water, carb, fibre, protein, fat] = USDA[ids[f.id]];
    const bySize = Object.entries({ water, carb, fibre, protein, fat }).sort((x, y) => y[1] - x[1]);
    if (bySize[0][0] === 'water') assert.ok(bySize[0][1] - bySize[1][1] >= 1 && bySize[1][1] - bySize[2][1] >= 1, `${f.id}: the first two places are clear`);
    if (bySize[0][0] === 'water' && bySize[1][0] === 'protein') { assert.equal(wetter.check({ food: f.id }), true, f.id); accepted.push(f.id); continue; }
    const says = refuses(wetter, { food: f.id });
    assert.ok(says.length > 30, f.id);
    if (bySize[0][0] === 'water') assert.match(says, bySize[1][0] === 'fat' ? /Water comes first, but fat is second/ : /Water comes first here, but the second biggest part is carbohydrate/, f.id);
    else assert.match(says, bySize[0][0] === 'carb' ? /biggest part is carbohydrate, not water/ : /all fat/, f.id);
  }
  assert.deepEqual(accepted.sort(), ['chicken', 'egg'], 'the two foods the explanation names');
  assert.equal(wetter.check(wetter.solution), true);
  assert.equal(wetter.widget.food, 'milk', 'it opens on the milk, which is refused');
});

test('the composition table of the food bars agrees with USDA, and each bar adds up', () => {
  const ids = { cucumber: 168409, milk: 171265, egg: 171287, chicken: 171077, bread: 174924, cheddar: 173414, cracker: 172746, oil: 171413 };
  assert.deepEqual(Object.keys(H.FOODS).sort(), Object.keys(ids).sort());
  for (const [id, f] of Object.entries(H.FOODS)) {
    const [water, carbTotal, fibre, protein, fat] = USDA[ids[id]];
    assert.equal(f.fdc, ids[id], `${id}: FDC id`);
    near(f.water, water, 0.5, `${id} water`);
    near(f.carb, carbTotal - fibre, 0.6, `${id} carbohydrate without fibre`);
    near(f.fibre, fibre, 0.5, `${id} fibre`);
    near(f.protein, protein, 0.5, `${id} protein`);
    near(f.fat, fat, 0.5, `${id} fat`);
    const sum = f.water + f.carb + f.fibre + f.protein + f.fat;
    assert.ok(sum <= 100 && sum >= 96, `${id}: the parts add up to ${sum} g, leaving a sliver for minerals`);
  }
  // figures quoted in the text
  near(H.QUOTED.eggWhite.water, USDA[172183][0], 0.5, 'egg white water');
  near(H.QUOTED.eggWhite.protein, USDA[172183][3], 0.5, 'egg white protein');
  near(H.QUOTED.pastaDry.water, USDA[168927][0], 0.5, 'dry pasta water');
  near(H.QUOTED.pastaCooked.water, USDA[168928][0], 0.5, 'cooked pasta water');
  near(H.QUOTED.mayonnaise.fat, USDA[171009][4], 0.5, 'mayonnaise fat');
  const hook = one('inside-food', 'hook');
  near(hook.answer, USDA[168409][0], 0.5, 'the cucumber of the opening question');
  assert.ok(hook.tolerance >= 2 && hook.tolerance <= 5);
  assert.match(flat(hook.explain), /About 95 g .* more than milk, which has 88 g/);
  assert.match(raw('inside-food', 'protein').text, /about 88 g of water and 11 g of protein/);
  assert.match(raw('inside-food', 'water').text, /about 10 g of water in every 100 g .* Cooked, it holds about 62 g/s);
  assert.match(raw('inside-food', 'emulsion').text, /about 75 g of fat in every 100 g/);
  assert.match(raw('inside-food', 'cracker').text, /the bread holds 36 g of water and the cracker 5 g/);
});

test('microbes/grow-explore: both runs to 24 hours are needed, in either order', () => {
  const step = interact('microbes', 'grow-explore');
  assert.equal(step.graded, false);
  const day = 24 * 60;
  assert.equal(step.widget.hours * 60, day);
  for (const free of [0, 60, 720, 1380, day]) {
    for (const limited of [0, 60, 720, 1380, day]) {
      const state = { minutes: Math.max(free, limited), limit: limited > 0, reached: { free, limited } };
      if (free >= day && limited >= day) assert.equal(step.check(state), true);
      else {
        const msg = refuses(step, state);
        assert.match(msg, free < day ? /switched off/ : /switch on/);
      }
    }
  }
  assert.equal(step.check(step.solution), true);
  // the numbers of the explanation, by the second route
  const unchecked = 2 ** (day / 20);
  assert.ok(unchecked > 4.7e21 && unchecked < 4.73e21);
  assert.match(flat(step.explain), /about 4\.72 billion trillion/);
  assert.match(flat(step.explain), /about a billion bacteria in each gram/);
  assert.equal(H.MODEL.capacity, 1e9);
});

test('microbes/colder: only the coldest setting leaves the fewest bacteria, and the feedback quotes the model', () => {
  const step = interact('microbes', 'colder');
  assert.notEqual(step.graded, false);
  const [lo, hi, by] = step.widget.tempRange;
  assert.deepEqual([lo, hi, by], [5, 35, 5]);
  assert.equal(step.widget.temp, 35);
  assert.equal(step.widget.minutes, 480);
  const end = (t) => 2 ** (480 / ratkowsky(t));           // second route: the square-root rule typed above
  const temps = [];
  for (let t = lo; t <= hi; t += by) temps.push(t);
  const fewest = temps.reduce((a, b) => (end(b) < end(a) ? b : a));
  assert.equal(fewest, 5);
  for (let i = 1; i < temps.length; i++) assert.ok(end(temps[i]) > end(temps[i - 1]), 'in the model, warmer always means more');
  for (const t of temps) {
    const state = { temp: t, minutes: 480, endCount: end(t) };
    if (t === fewest) assert.equal(step.check(state), true);
    else assert.match(refuses(step, state), new RegExp(`At ${t} °C the model still ends the 8 hours with about [\\d.,]+( million)?\\. Colder is slower`));
  }
  assert.equal(step.check({ ...step.solution, endCount: end(5) }), true);
  const explain = flat(step.explain);
  assert.match(explain, /doubles every 20 minutes and reaches about 16\.8 million in 8 hours/);
  assert.equal(Math.round(end(20)), 141);
  assert.match(explain, /At 20 °C, a mild room, it reaches about 141\./);
  assert.equal(Math.round(ratkowsky(5) / 60), 40);
  assert.match(explain, /each doubling takes about 40 hours/);
  assert.match(explain, /Cold slows growth\. It does not stop it, and it does not kill\./);
});

test('every interact step of the three lessons has a test above', () => {
  for (const id of LESSONS) {
    const found = lessons[id].steps.filter((s) => s.type === 'interact').map((s) => s.id);
    assert.deepEqual(found.sort(), Object.keys(INTERACT[id]).sort(), `${id}: the list of interact steps is complete`);
    for (const stepId of found) assert.ok(interactTested.has(`${id}/${stepId}`), `${id}/${stepId} has a test`);
  }
});

/* --------------------------------------------------------- static graded steps */

test('static questions: one right answer, every wrong option explained, sorts and matches well formed', () => {
  for (const id of LESSONS) {
    for (const s0 of lessons[id].steps) {
      if (s0.gen) continue;
      const s = resolveStep(s0, makeRng(1), s0.id);
      const where = `${id}/${s.id}`;
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, `${where}: one correct option`);
        assert.ok(s.options.length >= 3, `${where}: at least three options`);
        if (s.mode !== 'predict') for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 30, `${where}: "${o.text}" explains why it is wrong`);
        assert.ok(s.explain && s.explain.length > 60, `${where}: explanation`);
      }
      if (s.type === 'multi') {
        const right = s.options.filter((o) => o.correct).length;
        assert.ok(right >= 2 && right < s.options.length, `${where}: several correct options, but not all`);
      }
      if (s.type === 'bucket') {
        assert.ok(s.items.length >= 5, `${where}: at least five items`);
        s.buckets.forEach((_, b) => assert.ok(s.items.filter((it) => it.bucket === b).length >= 2, `${where}: bucket ${b} gets at least two items`));
        for (const it of s.items) assert.ok(it.bucket >= 0 && it.bucket < s.buckets.length && it.why && it.why.length > 20, `${where}: "${it.text}"`);
      }
      if (s.type === 'match') {
        assert.ok(s.pairs.length >= 4, `${where}: at least four pairs`);
        assert.equal(new Set(s.pairs.map((p) => p[0])).size, s.pairs.length, `${where}: left sides differ`);
        assert.equal(new Set(s.pairs.map((p) => p[1])).size, s.pairs.length, `${where}: right sides differ`);
      }
      if (s.type === 'reflect') assert.ok(s.model && s.model.length > 100, `${where}: a model answer to compare with`);
    }
  }
  // answers that carry a fact
  const correct = (lesson, id) => one(lesson, id).options.filter((o) => o.correct).map((o) => o.text);
  assert.match(correct('food-changes', 'hook')[0], /stale anyway/);
  assert.match(correct('food-changes', 'grey-stew')[0], /^In the stock it stayed at 100 °C or below$/);
  assert.match(correct('food-changes', 'store-bread')[0], /freezer/);
  assert.match(correct('food-changes', 'tin')[0], /biscuits have gone soft, and the cake has become drier/);
  assert.match(correct('inside-food', 'cracker')[0], /cracker keeps for months/);
  assert.match(correct('microbes', 'rice')[0], /may still cause illness/);
  assert.match(correct('microbes', 'no-yeast')[0], /flat, dense loaf/);
});

test('sorting and matching steps agree with what the lessons teach', () => {
  const bucketOf = (lesson, id) => { const s = one(lesson, id); return Object.fromEntries(s.items.map((it) => [it.text, s.buckets[it.bucket]])); };
  const setOrThicken = bucketOf('inside-food', 'set-or-thicken');
  for (const [text, b] of Object.entries(setOrThicken)) assert.match(b, /egg|[Mm]ilk|chicken/.test(text) ? /Proteins/ : /Starch/, text);
  const browning = bucketOf('food-changes', 'which-browning');
  for (const [text, b] of Object.entries(browning)) {
    const want = /avocado|potato|apple|pear|banana/.test(text) ? /Enzyme/ : /[Ss]ugar/.test(text) ? /Caramelisation/ : /Maillard/;
    assert.match(b, want, text);
  }
  const rancid = bucketOf('food-changes', 'rancid-sort');
  for (const [text, b] of Object.entries(rancid)) assert.match(b, /sunny|cooker|cap left off|iron or copper/.test(text) ? /sooner/ : /later/, text);
  const ride = bucketOf('microbes', 'grow-or-ride');
  for (const [text, b] of Object.entries(ride)) assert.match(b, /virus|parasite/i.test(text) ? /carried/ : /multiply/, text);

  const pairs = (lesson, id) => Object.fromEntries(one(lesson, id).pairs);
  const needs = pairs('microbes', 'needs-match');
  const want = { Drying: 'Moisture', fridge: 'Warmth', vinegar: 'The right acidity', 'air sucked out': 'Air', 'as soon as': 'Time' };
  for (const [key, need] of Object.entries(want)) {
    const left = Object.keys(needs).find((l) => l.includes(key));
    assert.ok(left, `a method with "${key}"`);
    assert.equal(needs[left], need);
    assert.ok(H.NEEDS.includes(need));
  }
  // the vacuum-pack example is a food where microbes are the point (coffee is packed that way against staling),
  // and the explanation does not leave a vacuum pack looking like a complete protection
  assert.match(Object.keys(needs).find((l) => l.includes('air sucked out')), /hard cheese/);
  assert.match(one('microbes', 'needs-match').explain, /a few dangerous bacteria grow only without air, a vacuum pack is never the only protection a moist food has/);
  // lesson 4 teaches "stopped is not dead": lesson 2 must not call dry food safe from microbes
  for (let seed = 1; seed <= 20; seed++) {
    const neither = resolveStep(raw('food-changes', 'first-rancid'), makeRng(seed), 'first-rancid').options.find((o) => /^Neither/.test(o.text));
    assert.match(neither.why, /Microbes cannot grow in a dry food/);
    assert.ok(!/safe from microbes/.test(neither.why));
  }
  // a fridge figure is not stated as a rule in lesson 3 (the agencies' figures come side by side in lesson 5)
  assert.match(flat(one('microbes', 'colder').explain), /At 5 °C, roughly the cold of a fridge/);
  const stop = pairs('food-changes', 'stop-browning');
  assert.match(stop[Object.keys(stop).find((l) => /lemon/.test(l))], /acid/);
  assert.match(stop[Object.keys(stop).find((l) => /fridge/.test(l))], /cold/);
  assert.match(stop[Object.keys(stop).find((l) => /boiling water/.test(l))], /Heat unfolds/);
  assert.match(stop[Object.keys(stop).find((l) => /under water|Wrapping/.test(l))], /Oxygen cannot reach/);
  const causes = pairs('food-changes', 'causes');
  assert.match(causes[Object.keys(causes).find((l) => /fridge/.test(l))], /Starch chains packing into crystals/);
  assert.match(causes[Object.keys(causes).find((l) => /walnuts/.test(l))], /Fat reacting with oxygen/);
  assert.match(causes[Object.keys(causes).find((l) => /pear/.test(l))], /enzyme meeting oxygen/);
  const jobs = pairs('inside-food', 'jobs');
  assert.match(jobs[Object.keys(jobs).find((l) => /Mayonnaise/.test(l))], /emulsifier/);
  assert.match(jobs[Object.keys(jobs).find((l) => /Soup thickens/.test(l))], /Starch/);
  assert.match(jobs[Object.keys(jobs).find((l) => /poached egg/.test(l))], /Proteins unfolding/);

  // the six needs and the memory aid name the same six things
  assert.equal(H.NEEDS.length, 6);
  assert.equal(H.FAT_TOM.map((w) => w[0]).join(''), 'FATTOM');
  const six = raw('microbes', 'six-needs').text;
  H.NEEDS.forEach((need, i) => assert.match(six, new RegExp(`${i + 1}\\. \\*\\*${need}\\*\\*`)));
  assert.match(six, /\*\*FAT TOM\*\*: Food, Acidity, Time, Temperature, Oxygen, Moisture/);
});

/* --------------------------------------------------------------- the facts */

test('facts of lesson 2: browning temperatures, the staling experiments, the rule of thumb', () => {
  assert.deepEqual([H.BROWNING.boil, H.BROWNING.maillard, H.BROWNING.caramel, H.BROWNING.maillardYear], [BROWNING.boil, BROWNING.maillard, BROWNING.caramel, BROWNING.year]);
  const maillard = raw('food-changes', 'maillard').text;
  assert.match(maillard, /Above roughly \*\*140 °C\*\*/);
  assert.match(maillard, /described by a French chemist of that name in 1912/);
  assert.match(maillard, /water boils at 100 °C/);
  const caramel = raw('food-changes', 'caramel').text;
  assert.match(caramel, /At about 170 °C, table sugar/);
  assert.match(caramel, /\| 140 °C \|/);
  assert.ok(BROWNING.boil < BROWNING.maillard && BROWNING.maillard < BROWNING.caramel);
  assert.match(one('food-changes', 'hook').text, /In 1852 a French chemist, Jean-Baptiste Boussingault/);
  assert.deepEqual([H.STALING.year, H.STALING.coldC, H.STALING.coldDays, H.STALING.warmC, H.STALING.warmDays], [STALING.year, ...STALING.cold, ...STALING.warm]);
  const staling = one('food-changes', 'staling');
  assert.match(staling.text, /bread kept at 7 °C went as stale in 1 day as bread kept at 30 °C did in 6/);
  const bars = staling.figures[0];
  assert.equal(bars.type, 'bars');
  assert.deepEqual(bars.data.map((d) => d.value), [6, 1]);
  assert.match(bars.caption, /McGee/);
  assert.deepEqual([H.Q10.factor, H.Q10.stepC, H.Q10.baseC], [2, 10, 20]);
  // the curve of the q10 figure is the rule of thumb
  const plot = one('food-changes', 'q10').figures[0];
  assert.equal(plot.type, 'plot');
  const f = (x) => Function('x', `return ${plot.fns[0].expr.replace(/\^/g, '**')}`)(x);
  assert.deepEqual([10, 20, 30, 40].map(f), [24, 12, 6, 3]);
  assert.deepEqual([plot.params.T.min, plot.params.T.max, plot.params.T.step, plot.params.T.value], [10, 40, 10, 20]);
  assert.match(plot.caption, /a model, not a measurement/);
  // the acrylamide caution names its source, sits on an ungraded screen and sends the learner to local guidance
  const quality = raw('food-changes', 'quality');
  assert.equal(quality.type, 'info');
  assert.match(quality.text, /UK Food Standards Agency, for one, advises aiming for a golden colour/);
  assert.match(quality.text, /Your own national food-safety body's guidance is the one to follow/);
});

test('facts of lesson 3: sizes, doubling, the WHO estimates, who is hit hardest', () => {
  assert.deepEqual([H.SIZES.bacteriumUm, H.SIZES.yeastLowUm, H.SIZES.yeastHighUm, H.SIZES.norovirusUm], [SIZE.bacterium, ...SIZE.yeast, SIZE.virus]);
  const kinds = raw('microbes', 'kinds').text;
  assert.match(kinds, new RegExp(`${1000 / SIZE.bacterium} bacteria end to end would span one millimetre`));
  assert.match(kinds, /about 2 micrometres long/);
  assert.match(kinds, /5 to 10 micrometres across/);
  // the opening question: 8 hours of doubling every 20 minutes
  const hook = one('microbes', 'hook');
  let n = 1;
  for (let t = 20; t <= 8 * 60; t += 20) n *= 2;
  assert.equal(n, 16777216);
  assert.match(hook.options.find((o) => o.correct).text, /About 16 million/);
  assert.match(flat(hook.explain), /16,777,216/);
  assert.match(flat(hook.explain), /8 hours is 24 lots of 20 minutes/);
  assert.equal(hook.shuffle, false, 'the options stay in order of size');
  assert.equal(H.doubled(1, 480, 20), n);
  assert.equal(H.doubled(5, 60, 20), 40);
  // WHO
  assert.deepEqual([H.WHO_BURDEN.illMillion, H.WHO_BURDEN.deathsMillion, H.WHO_BURDEN.dataYear, H.WHO_BURDEN.published], [WHO.illMillion, WHO.deathsMillion, WHO.year, WHO.published]);
  assert.equal(Math.round(WHO.worldMillion / WHO.illMillion), 9, 'almost 1 person in 9');
  const scale = raw('microbes', 'scale').text;
  assert.match(scale, /makes about \*\*866 million people\*\* ill each year, almost 1 person in 9 \(estimate for 2021, published in 2026\)\. Microbes cause most of those illnesses\./);
  // Chemical hazards, not microbes, account for most of the deaths in the estimate (WHO fact sheet Food safety,
  // 4 June 2026), so a death toll on this screen would read as deaths from germs: it gives none.
  assert.ok(!/\bdie\b|\bdeaths?\b|1\.5/.test(scale), 'no death figure');
  assert.ok(!/chemicals in (your|our|the) food/i.test(scale), 'contaminants, not a scare about "chemicals"');
  for (const group of GROUPS) assert.match(scale, group);
  assert.equal(H.AT_RISK.length, 4);
  // the multi-select asks about the same four groups and one healthy adult
  const who = one('microbes', 'who-hardest');
  const right = who.options.filter((o) => o.correct);
  assert.equal(right.length, 4);
  for (const group of GROUPS) assert.equal(right.filter((o) => group.test(o.text)).length, 1, `one guest for ${group}`);
  assert.match(who.options.find((o) => !o.correct).text, /healthy 30-year-old/);
  // toxins and spores, as the sources state them
  const toxins = raw('microbes', 'toxins').text;
  assert.match(toxins, /Heat kills the bacteria, but some toxins survive it\. \*Staphylococcus aureus\*/);
  assert.match(toxins, /\*Bacillus cereus\*, common on rice, does both/);
  assert.match(raw('microbes', 'two-problems').text, /the food can look, smell and taste normal/);
});

test('the colour key of the food bars is also given in words, with the grams and the order', () => {
  // With `energy: false` the food-makeup widget shows no legend, and its narrow parts (fibre, fat, minerals) carry
  // no name. So the text beside the first bar names every part from the left with its grams, and says that the
  // order never changes: a reader who cannot tell the colours apart can still read the bar.
  const four = flat(raw('inside-food', 'four').text).replace(/\[([a-z]+)\]\{\.[a-z]+\}/g, '$1');
  assert.match(four, /From the left: water 36 g, carbohydrate 47 g, fibre 3 g, protein 9 g, fat 3 g, and a thin grey slice of minerals\. The parts always come in this order\./);
  const explore = flat(raw('inside-food', 'explore').text).replace(/\[([a-z]+)\]\{\.[a-z]+\}/g, '$1');
  assert.match(explore, /cut in the same order as before: water, carbohydrate, fibre, protein, fat, then grey for minerals/);
  // the graded steps on the bars need only the water, which is the first part and is named in the picture or the feedback
  assert.equal(raw('inside-food', 'explore').graded, false);
});

test('every figure has a text alternative, and every diagram says that it is a diagram', () => {
  let figures = 0;
  for (const id of LESSONS) {
    for (const s0 of lessons[id].steps) {
      const s = resolveStep(s0, makeRng(1), s0.id);
      for (const fig of [...s.figures, ...(s.widget ? [s.widget] : [])]) {
        figures++;
        assert.ok(fig.alt && fig.alt.length > 40, `${id}/${s.id}: ${fig.type} has a text alternative`);
        assert.notEqual(fig.type, 'body-map');
        assert.notEqual(fig.type, 'photo', 'these lessons use no pictures from the web');
        if (fig.type === 'svg') {
          assert.match(fig.caption, /diagram|drawn to one scale/i, `${id}/${s.id}: the caption says it is a diagram`);
          assert.ok(!/#[0-9a-f]{3,6}\b/i.test(fig.content.replace(/#1D1B26/g, '')), `${id}/${s.id}: theme classes, no hex colours (dark ink on a vivid fill excepted)`);
          assert.ok(!/<image|href=/.test(fig.content), `${id}/${s.id}: drawn here, nothing fetched`);
        }
      }
    }
  }
  assert.ok(figures >= 14, `${figures} figures`);
  for (const fig of [H.STARCH_FIG, H.PROTEIN_FIG, H.GLUTEN_FIG, H.EMULSION_FIG, H.HEAT_SCALE_FIG, H.ENZYME_FIG, H.TIN_FIG, H.SIZE_FIG]) assert.equal(fig.type, 'svg');
  // the size diagram really is to one scale
  const widths = [...H.SIZE_FIG.content.matchAll(/<rect[^>]* width="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.equal(widths.length, 2);
  near(widths[0] / widths[1], ((SIZE.yeast[0] + SIZE.yeast[1]) / 2) / SIZE.bacterium, 0.01, 'yeast bar to bacterium bar');
  // the heat scale puts its three marks in order
  for (const t of [BROWNING.boil, BROWNING.maillard, BROWNING.caramel]) assert.match(H.HEAT_SCALE_FIG.content, new RegExp(`${t}`));
});

/* ------------------------------------------------------------------- care */

const NOTE = '> **A note before we start.** This course is general education about health. It cannot take account of your own circumstances, so it is not a substitute for advice from a health professional who knows you.';

test('care: the standard note opens the course, word for word', () => {
  const first = lessons['inside-food'].steps.slice(0, 2).map((s) => resolveStep(s, makeRng(1), s.id).text);
  assert.ok(first.some((t) => t.includes(NOTE)), 'the note is on the first or second step of lesson 1');
  for (const id of ['food-changes', 'microbes']) for (const s of lessons[id].steps) if (!s.gen) assert.ok(!String(s.text).includes('A note before we start'), `${id}/${s.id}: the note is given once`);
});

test('care: no step asks for the learner\'s own data, gives diet advice or calls a food good or bad', () => {
  const OWN = /\b(enter|type in|record|log) your\b|\bhow (much|many|often|long) (do|did|have|does) you(r)?\b(?! think)|\bwhat (do|did) you (eat|drink|weigh)\b|\byour (own )?(weight|height|age|waist|diet|fridge temperature|symptoms)\b|\bdo you (eat|have|feel|keep)\b/i;
  const MORAL = /\b(junk food|bad foods?|good foods?|clean eating|guilt|you should eat|cheat)\b/i;
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id)) {
      assert.ok(!OWN.test(all), `${id}/${s.id} asks for the learner's own data: ${OWN.exec(all)}`);
      assert.ok(!MORAL.test(all), `${id}/${s.id} moralises: ${MORAL.exec(all)}`);
    }
    for (const line of [...lessons[id].recap, lessons[id].next]) assert.ok(!OWN.test(line) && !MORAL.test(line));
  }
});

test('care: steps about deaths and severe illness are sober, and only those', () => {
  const SERIOUS = /\bdie\b|\bdeaths?\b|emergency number|chemotherapy|especially serious/i;
  const sober = [];
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id, [1])) {
      if (SERIOUS.test(all)) assert.equal(s.tone, 'sober', `${id}/${s.id} is about serious harm and must be sober`);
      if (s.tone === 'sober') sober.push(`${id}/${s.id}`);
    }
  }
  assert.deepEqual(sober, ['microbes/scale', 'microbes/who-hardest']);
  // red flags are said plainly, with the emergency number for the signs of botulism
  const scale = raw('microbes', 'scale').text;
  assert.match(scale, /these signs call for \*\*medical help\*\*: blood in the stools, a high fever, vomiting so often that no fluid stays down/);
  assert.match(scale, /Trouble swallowing, speaking or breathing, or blurred or double vision, is an emergency: \*\*call your emergency number\*\*/);
  assert.ok(!/\b(911|999|112)\b/.test(scale), 'no country\'s emergency number is assumed');
});

test('care: thresholds and bodies of one country appear only in ungraded material', () => {
  // National food-safety bodies and their rules. (The US Department of Agriculture's food tables are cited as the
  // source of composition figures, which is not a threshold; they are matched separately below.)
  const NATIONAL = /Food Standards Agency|\bFSA\b|\bFDA\b|\bFSIS\b|\bEFSA\b|\bNHS\b|\bCDC\b|\bUK\b|\bEU\b|United States|danger zone|°F\b|two-hour rule|2-hour rule/;
  const found = [];
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id)) {
      if (!NATIONAL.test(all)) continue;
      found.push(`${id}/${s.id}`);
      assert.equal(s.type, 'info', `${id}/${s.id} names ${NATIONAL.exec(all)[0]}: it must be an ungraded teaching screen`);
    }
  }
  assert.deepEqual([...new Set(found)], ['food-changes/quality']);
  // No graded step of lesson 3 turns on a storage temperature or a time limit: those belong to lessons 5 and 6.
  for (const [s] of resolvedSteps('microbes')) {
    if (role(s) !== 'graded') continue;
    const asked = visible({ text: s.text, options: s.options, items: s.items, pairs: s.pairs }).join(' ');
    assert.ok(!/\b(below|under|above|over|at least|no more than) \d+ ?°C/.test(asked), `microbes/${s.id}: no temperature threshold in a graded question`);
  }
  // Later screens that touch on handling remind the learner that local guidance is the one to follow.
  assert.match(one('microbes', 'rice').explain, /the guidance of your national food-safety body is the one to follow/);
  assert.match(raw('microbes', 'colder').explain, /temperatures that food-safety bodies actually set come in lesson 5/);
  // USDA appears only as the named source of composition figures
  for (const id of LESSONS) for (const [s, all] of resolvedSteps(id)) for (const m of all.matchAll(/US Department of Agriculture[^.)]*/g)) assert.match(m[0], /food tables/, `${id}/${s.id}`);
});

test('style: no dashes as punctuation, British spelling, metric units', () => {
  const US = /\b(color|flavor|fiber|mold|moldy|yogurt|caramelize[sd]?|caramelization|gelatinization|liter|meter|center|spoilt|pounds?|ounces?|Fahrenheit|inch(es)?)\b/;
  for (const id of LESSONS) {
    const strings = [...lessons[id].recap, lessons[id].next];
    for (const [s, all] of resolvedSteps(id)) strings.push(all, s.figures.map((f) => `${f.caption || ''} ${f.alt || ''}`).join(' '));
    for (const text of strings) {
      assert.ok(!/[—–]/.test(text), `${id}: a dash used as punctuation in: ${text.slice(Math.max(0, text.search(/[—–]/) - 40), text.search(/[—–]/) + 40)}`);
      assert.ok(!US.test(text), `${id}: spelling or unit "${US.exec(text)}"`);
      assert.ok(!/undefined|NaN|\[object/.test(text), `${id}: a broken template in: ${text.slice(0, 80)}`);
    }
  }
});

/* --------------------------------------------------- the microbe-growth widget */

test('microbe-growth: time for one doubling follows the square-root rule', () => {
  assert.equal(doublingMinutes(35), 20);
  assert.equal(doublingMinutes(40), 20, 'above the best temperature the model does not speed up further');
  assert.equal(doublingMinutes(2), Infinity);
  assert.equal(doublingMinutes(0), Infinity);
  assert.equal(doublingMinutes(-5), Infinity);
  assert.equal(doublingMinutes(18.5), 80, 'half the way up the line: a quarter of the rate');
  for (const t of [5, 10, 15, 20, 25, 30, 35]) near(doublingMinutes(t), ratkowsky(t), 1e-9, `${t} °C`);
  near(doublingMinutes(20), 67.2, 0.05, '20 °C');
  near(doublingMinutes(5), 2420, 0.5, '5 °C');
  // other settings
  assert.equal(doublingMinutes(30, { doubling: 30, best: 30, coldest: 0 }), 30);
  assert.equal(doublingMinutes(15, { doubling: 30, best: 30, coldest: 0 }), 120);
  // the lessons' model is the default model
  assert.deepEqual([H.MODEL.doubling, H.MODEL.best, H.MODEL.coldest], [20, 35, 2]);
  for (let t = 3; t < 35; t++) assert.ok(doublingMinutes(t + 1) < doublingMinutes(t), 'warmer is faster, all the way up');
});

test('microbe-growth: counts by doubling, and with the food running out', () => {
  assert.equal(countAt(0), 1);
  assert.equal(countAt(20), 2);
  assert.equal(countAt(60), 8);
  assert.equal(countAt(480), 16777216);
  assert.equal(countAt(60, { start: 5 }), 40);
  assert.equal(countAt(90, { start: 3, doubling: 30 }), 24);
  assert.equal(countAt(480, { doubling: Infinity }), 1, 'no growth at or below the coldest temperature');
  assert.equal(countAt(-10), 1);
  near(countAt(10), Math.SQRT2, 1e-12, 'half a doubling');
  // by a loop
  let n = 1;
  for (let m = 20; m <= 1440; m += 20) { n *= 2; assert.equal(countAt(m), n); }
  // with the ceiling: the same at first, then levelling off below the capacity, never falling
  const opts = { limit: true, capacity: 1e9 };
  near(countAt(60, opts), 8, 1e-6, 'early on the ceiling changes nothing');
  near(countAt(300, opts) / countAt(300), 1, 1e-4, 'after 5 hours still within a hundredth of a percent');
  let prev = 0;
  for (let m = 0; m <= 1440; m += 20) {
    const v = countAt(m, opts);
    assert.ok(v >= prev && v <= 1e9, `at ${m} min`);
    assert.ok(v <= countAt(m) * (1 + 1e-12), 'never more than unchecked doubling');
    prev = v;
  }
  near(countAt(1440, opts), 1e9, 1, 'a day later the food is used up');
  near(countAt(600, opts), 1e9 / (1 + (1e9 - 1) / 2 ** 30), 1e-3, 'the logistic curve, written out');
  assert.equal(countAt(100, { start: 2e9, limit: true, capacity: 1e9 }), 1e9);
  assert.equal(countAt(0, { start: 5, limit: true }), 5);
});

test('microbe-growth: numbers and times in words', () => {
  assert.equal(countText(1), '1');
  assert.equal(countText(4096), '4,096');
  assert.equal(countText(140.7), '141');
  assert.equal(countText(999999), '999,999');
  assert.equal(countText(1e6), '1 million');
  assert.equal(countText(16777216), '16.8 million');
  assert.equal(countText(1e9), '1 billion');
  assert.equal(countText(999999999.9), '1 billion');
  assert.equal(countText(2.5e12), '2.5 trillion');
  assert.equal(countText(2 ** 72), '4.72 billion trillion');
  assert.equal(countText(0), '0');
  assert.equal(countText(-3), '0');
  assert.equal(clockText(0), '0 min');
  assert.equal(clockText(40), '40 min');
  assert.equal(clockText(60), '1 h');
  assert.equal(clockText(80), '1 h 20 min');
  assert.equal(clockText(1440), '24 h');
  assert.equal(doublingText(20), '20 minutes');
  assert.equal(doublingText(67.2), '67 minutes');
  assert.equal(doublingText(340), '5 h 40 min');
  assert.equal(doublingText(2420), 'about 40 hours');
  assert.equal(doublingText(Infinity), 'no growth');
  // every temperature the lesson offers gives a readable sentence
  for (let t = 5; t <= 35; t += 5) {
    const d = doublingMinutes(t, H.MODEL);
    assert.match(doublingText(d), /^(\d+ minutes|\d+ h( \d+ min)?|about \d+ hours)$/, `${t} °C`);
    assert.match(countText(countAt(480, { doubling: d })), /^[\d,]+$|^[\d.]+ million$/, `${t} °C`);
  }
  // the helper's clock for tables and questions
  assert.deepEqual([40, 60, 80, 120, 150].map(H.clock), ['40 min', '1 hour', '1 h 20 min', '2 hours', '2 h 30 min']);
  assert.equal(H.thousands(16777216), '16,777,216');
});

test('microbe-growth: the chart keeps one fixed scale, and its examples are valid specs', () => {
  assert.equal(chartTop({ hours: 8 }), 16777216, '8 hours: unchecked doubling fits');
  assert.equal(chartTop({ hours: 24 }), 2e9, '24 hours: twice what the food can feed, so the ceiling sits mid-chart');
  assert.equal(chartTop({ hours: 0 }), 2);
  assert.equal(chartTop({ hours: 8, capacity: 1000 }), 2000);
  assert.ok(Array.isArray(examples) && examples.length >= 2);
  for (const ex of examples) {
    assert.equal(ex.spec.type, 'microbe-growth');
    assert.ok(ex.title && ex.spec.alt && ex.spec.alt.length > 30, 'each example has a title and a text alternative');
    assert.ok(ex.spec.minutes <= ex.spec.hours * 60);
  }
  // the two specs the lesson uses
  const explore = one('microbes', 'grow-explore').widget;
  assert.equal(chartTop(explore), 2e9);
  assert.equal(explore.step, 60);
  const colder = one('microbes', 'colder').widget;
  assert.equal(chartTop(colder), 16777216);
  assert.equal(colder.limitSwitch, false);
});
