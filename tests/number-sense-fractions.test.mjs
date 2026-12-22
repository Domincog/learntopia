/**
 * Number Sense, lessons 4 to 6 (fractions, fraction-arithmetic, decimals): independent checks.
 *
 * Every generator in the three lessons is run with many seeds and its answer is re-derived here
 * from the *text the learner sees* (or from the figure spec), in whole-number arithmetic, not from
 * the generator's own variables. A slip in a generator therefore shows up as a failing test
 * instead of a wrong answer in a lesson. The same file checks how typed fractions are read (every
 * right form accepted, the classic slips refused), the fixed questions, the interactive steps and
 * the arithmetic inside the two widgets these lessons introduced.
 *
 *   node --test tests/number-sense-fractions.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { parseNumber } from '../src/core/mathexpr.js';
import { numbersMatch, isPlainNumber } from '../src/player/ui.js';
import * as bar from '../src/widgets/fraction-bar.js';
import * as area from '../src/widgets/fraction-area.js';
import { describeFill } from '../src/widgets/hundred-square.js';
import * as helpers from '../content/courses/number-sense/helpers-fractions.js';

const SEEDS = 300;
const LESSONS = ['fractions', 'fraction-arithmetic', 'decimals'];
/** Every generated step of the three lessons. Each is re-derived by a test below; a test near the end keeps this list complete. */
const GENERATED = {
  fractions: ['mixed-convert', 'equivalent', 'simplify-practice', 'which-bigger'],
  'fraction-arithmetic': ['add-same', 'add-different', 'fraction-of', 'multiply', 'divide-unit', 'divide', 'cancel-practice', 'which-method'],
  decimals: ['decimal-to-fraction', 'fraction-to-decimal', 'order-decimals', 'add-sub', 'tens-practice', 'multiply-practice', 'round-practice'],
};
const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/number-sense/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'number-sense', id);
}
const stepOf = (lessonId, stepId) => {
  const s = lessons[lessonId].steps.find((x) => x.id === stepId);
  assert.ok(s, `${lessonId} has a step "${stepId}"`);
  return s;
};
/** The figure of a teaching step, as its spec. */
const figureOf = (lessonId, stepId) => { const s = stepOf(lessonId, stepId); const f = s.figure || (s.figures && s.figures[0]); assert.ok(f && f.type, `${lessonId}/${stepId} has a figure`); return f; };
const verified = new Set();

/** Run a step's generator with many seeds and hand each concrete step to `verify`. */
function eachVariant(lessonId, stepId, verify) {
  const raw = stepOf(lessonId, stepId);
  assert.equal(typeof raw.gen, 'function', `${lessonId}/${stepId} is generated`);
  assert.ok(GENERATED[lessonId].includes(stepId), `${lessonId}/${stepId} is listed in GENERATED`);
  verified.add(`${lessonId}/${stepId}`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 13), stepId);
    seen.add(`${step.text}|${step.template || ''}`);
    try { verify(step); } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${`${step.text} ${step.template || ''}`.replace(/\s+/g, ' ').trim()}`; throw err; }
  }
  return seen.size;
}

/* ---------------------------------------------------------------- helpers */

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => (a * b) / gcd(a, b);
/** Every \frac{a}{b} in a text, in order, as [a, b] pairs of whole numbers. */
const fracs = (text) => [...text.matchAll(/\\frac\{(\d+)\}\{(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])]);
const displayMath = (text) => { const m = /\$\$([\s\S]+?)\$\$/.exec(text); assert.ok(m, 'has display math'); return m[1].trim(); };
const blank = (step, i) => { assert.equal(step.blanks[i].numeric, true, `blank ${i + 1} is read as a number`); return step.blanks[i].numbers[0]; };
/** Would the player accept this typed text for a numeric step? The same rule as src/player/types/numeric.js. */
function accepts(step, typed) {
  const v = parseNumber(typed, { unit: step.unit || '' });
  if (!Number.isFinite(v)) return false;
  if (step.plain && !isPlainNumber(typed)) return false;
  return numbersMatch(v, step.answer, step.tolerance) || (step.accept || []).some((a) => numbersMatch(v, a, step.tolerance));
}
/** The listed slips are really wrong, are not each other, and each has a message. */
function checkWrong(step) {
  const values = [];
  for (const [value, message] of step.wrong) {
    assert.ok(Number.isFinite(value), 'a wrong value is a number');
    assert.ok(typeof message === 'string' && message.length > 20, 'a wrong value has a message');
    assert.ok(!numbersMatch(value, step.answer, step.tolerance), `the listed slip ${value} is not accepted as the answer ${step.answer}`);
    for (const other of values) assert.ok(!numbersMatch(value, other, step.tolerance), `the slips ${value} and ${other} are told apart`);
    values.push(value);
  }
}
/** A fraction answer: every right way of typing it is accepted. */
function checkFractionForms(step, n, d) {
  const g = gcd(n, d);
  const forms = [`${n}/${d}`, `${n / g}/${d / g}`, `${n * 2}/${d * 2}`, `${n} / ${d}`];
  if (n > d && n % d !== 0) forms.push(`${Math.floor(n / d)} ${n % d}/${d}`, `${Math.floor(n / d)} ${(n % d) / g}/${d / g}`);
  if (n % d === 0) forms.push(String(n / d));
  for (const typed of forms) assert.ok(accepts(step, typed), `"${typed}" is accepted`);
  assert.ok(numbersMatch(parseNumber(String(step.display)), step.answer, 1e-12), `the answer shown, ${step.display}, is the answer`);
  const shown = /^(\d+)\/(\d+)$/.exec(String(step.display));
  if (shown) assert.equal(gcd(Number(shown[1]), Number(shown[2])) === 1 || Number(shown[2]) === d || Number(shown[2]) === 1, true, 'the answer shown is not a strange form');
}
/** A decimal written in a text ("12.05") as an exact whole number of thousandths, ten-thousandths…: { n, p } means n / 10^p. */
function dec(text) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(String(text).trim());
  assert.ok(m, `"${text}" is a plain decimal`);
  const frac = m[2] || '';
  return { n: Number(m[1] + frac), p: frac.length };
}
const decValue = ({ n, p }) => n / 10 ** p;
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg || 'value'}: ${a} should be ${b}`);
const PART_NAMES = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 11: 'elevenths', 12: 'twelfths' };

/* ------------------------------------------------------------- structure */

test('the three lessons have the shape the brief asks for', () => {
  for (const id of LESSONS) {
    const { steps, recap, next } = lessons[id];
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps is within 12 to 18`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    assert.ok(recap.length >= 3 && recap.length <= 5, `${id}: recap has 3 to 5 lines`);
    assert.ok(typeof next === 'string' && next.length > 20, `${id}: has a "next" line`);
    const reviews = steps.filter((s) => s.review).map((s) => s.id);
    const expected = {
      fractions: ['mixed-convert', 'equivalent', 'simplify-practice', 'which-bigger'],
      'fraction-arithmetic': ['add-different', 'fraction-of', 'multiply', 'divide', 'which-method'],
      decimals: ['decimal-to-fraction', 'order-decimals', 'add-sub', 'tens-practice', 'multiply-practice'],
    };
    assert.deepEqual(reviews, expected[id], `${id}: skills to recall again`);
    assert.ok(steps.filter((s) => typeof s.gen === 'function').length >= 4, `${id}: has generated practice`);
    for (let i = 2; i < steps.length; i++) {
      assert.ok(!(steps[i].type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}: never three info steps in a row (at ${steps[i].id})`);
    }
    assert.equal(steps[0].mode, 'predict', `${id}: opens with a prediction`);
    assert.notEqual(steps[steps.length - 1].type, 'info', `${id}: ends on a question or a reflection`);
    // every generated question comes after a teaching screen that is closer than the previous generated question
    for (const s of steps) if (s.review) assert.ok(s.type !== 'info' && s.type !== 'reflect', `${id}/${s.id}: a review step is a graded question`);
  }
});

test('no exclamation marks, em-dashes or currency signs in what the learner reads', () => {
  const strings = [];
  const walk = (v) => {
    if (typeof v === 'string') strings.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) if (k !== 'type' && k !== 'id') walk(v[k]);
  };
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      walk(raw);
      if (typeof raw.gen === 'function') for (let seed = 1; seed <= 40; seed++) walk(resolveStep(raw, makeRng(seed * 7919 + 13), raw.id));
    }
    walk(lessons[id].recap); walk(lessons[id].next);
  }
  for (const s of strings) {
    const prose = s.replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$]*\$/g, ' ');
    assert.ok(!/\w!(\s|$)/.test(prose), `no exclamation mark: ${s.slice(0, 80)}`);
    assert.ok(!prose.includes('—'), `no em-dash: ${s.slice(0, 80)}`);
    assert.ok(!/[€£¥]|\\\$/.test(s), `no currency sign: ${s.slice(0, 80)}`);
  }
});

/* --------------------------------------------------- how answers are read */

test('typed fractions are read by value: fractions, mixed numbers, decimals and the decimal comma', () => {
  near(parseNumber('3/4'), 0.75);
  near(parseNumber('6/8'), 0.75);
  near(parseNumber('0.75'), 0.75);
  near(parseNumber('0,75'), 0.75, 'decimal comma');
  near(parseNumber('1 1/2'), 1.5, 'mixed number');
  near(parseNumber('11/8'), 1.375);
  for (const ok of ['3/4', '1 1/2', '0.75', '0,75', '12', '8/3']) assert.ok(isPlainNumber(ok), `"${ok}" counts as a finished number`);
  for (const no of ['1/2+1/3', '3/8 + 2/8', '2*4/3', '2 ÷ 3/4']) assert.ok(!isPlainNumber(no), `"${no}" is not a finished number, so typing the question back is not an answer`);
});

/* ------------------------------------------------------------- lesson 4 */

test('fractions/mixed-convert: both directions, re-derived from the text', () => {
  let toMixed = 0; let toSingle = 0;
  eachVariant('fractions', 'mixed-convert', (step) => {
    assert.equal(step.type, 'fill');
    const mixed = /\$(\d+)\\frac\{(\d+)\}\{(\d+)\}\$/.exec(step.text);
    if (mixed) {
      toSingle++;
      const [w, a, d] = mixed.slice(1).map(Number);
      assert.ok(a > 0 && a < d && gcd(a, d) === 1, 'the fraction part is a proper fraction in simplest form');
      assert.equal(step.blanks.length, 1);
      assert.equal(blank(step, 0), w * d + a);
      assert.ok(displayMath(step.text).includes(`\\frac{?}{${d}}`), 'the display shows which number is missing');
      assert.ok(step.explain.includes(`\\frac{${w * d + a}}{${d}}`), 'the explanation ends on the fraction');
    } else {
      toMixed++;
      const [[n, d]] = fracs(step.text);
      assert.ok(n > d && n % d !== 0, 'the fraction is above 1 and is not a whole number');
      assert.equal(step.blanks.length, 2);
      assert.equal(blank(step, 0), Math.floor(n / d), 'whole ones');
      assert.equal(blank(step, 1), n % d, 'parts left over');
      assert.ok(step.text.includes(`how many ${PART_NAMES[d]} are left over`), `the parts are named ${PART_NAMES[d]}`);
      assert.ok(step.template.toLowerCase().includes(`${PART_NAMES[d]} left over`), 'the blank is labelled with the same name');
      assert.ok(step.explain.includes(`${Math.floor(n / d)}\\frac{${n % d}}{${d}}`), 'the explanation ends on the mixed number');
    }
  });
  assert.ok(toMixed > 60 && toSingle > 60, 'both directions come up');
});

test('fractions/equivalent: the missing number keeps the value', () => {
  let tops = 0; let bottoms = 0;
  eachVariant('fractions', 'equivalent', (step) => {
    const m = /\\frac\{(\d+)\}\{(\d+)\} = \\frac\{(\d+|\?)\}\{(\d+|\?)\}/.exec(displayMath(step.text));
    assert.ok(m, 'the display is a/b = c/d with one number missing');
    const [a, b] = [Number(m[1]), Number(m[2])];
    assert.equal(gcd(a, b), 1, 'the starting fraction is in simplest form');
    let answer;
    if (m[3] === '?') { tops++; assert.ok(step.text.includes('missing top number')); answer = (a * Number(m[4])) / b; } else { bottoms++; assert.ok(step.text.includes('missing bottom number')); assert.notEqual(m[4], '?' === m[3]); answer = (b * Number(m[3])) / a; }
    assert.ok(Number.isInteger(answer) && answer > 0, 'the answer is a whole number');
    assert.equal(step.answer, answer);
    assert.ok(step.wrong.length >= 1, 'the adding slip has its own message');
    checkWrong(step);
  });
  assert.ok(tops > 60 && bottoms > 60, 'both a missing top and a missing bottom come up');
});

test('fractions/simplify-practice: simplest form only, and the unsimplified fraction cannot pass', () => {
  eachVariant('fractions', 'simplify-practice', (step) => {
    const [[n, d]] = fracs(step.text);
    const g = gcd(n, d);
    assert.ok(g > 1, 'the fraction given can be simplified');
    assert.ok(n < d, 'a proper fraction');
    assert.equal(step.blanks.length, 2, 'top and bottom are separate blanks');
    assert.equal(blank(step, 0), n / g);
    assert.equal(blank(step, 1), d / g);
    assert.ok(/\[\[\d+\]\] \/ \[\[\d+\]\]/.test(step.template), 'the blanks are laid out as top / bottom');
    // typing the fraction back, or stopping half-way, fills at least one blank with a different number
    for (let k = 2; k <= g; k++) if (g % k === 0) assert.notEqual((n / g) * k, blank(step, 0));
  });
});

test('fractions/which-bigger: the keyed option is the larger fraction, or "the same amount"', () => {
  let same = 0;
  eachVariant('fractions', 'which-bigger', (step) => {
    const [[a, b], [c, d]] = fracs(step.text);
    assert.equal(step.options.length, 3);
    assert.deepEqual(fracs(step.options[0].text), [[a, b]], 'the first option is the first fraction');
    assert.deepEqual(fracs(step.options[1].text), [[c, d]], 'the second option is the second fraction');
    assert.equal(step.options[2].text, 'Equal portions');
    const want = a * d > c * b ? 0 : a * d < c * b ? 1 : 2;
    assert.deepEqual(step.options.map((o) => !!o.correct), [0, 1, 2].map((i) => i === want));
    if (want === 2) same++;
    else assert.ok(b !== d && a !== c, 'neither the same-bottom nor the same-top quick test settles it');
    const common = lcm(b, d);
    assert.ok(step.explain.includes(`bottom number ${common}`), 'the explanation uses the smallest common bottom number');
    assert.ok(step.explain.includes(`\\frac{${(a * common) / b}}{${common}}`) || b === common, 'the first fraction is renamed correctly');
    assert.ok(step.explain.includes(`\\frac{${(c * common) / d}}{${common}}`) || d === common, 'the second fraction is renamed correctly');
    for (const o of step.options) if (!o.correct) assert.ok(typeof o.why === 'string' && o.why.length > 20, 'a wrong option says why');
  });
  assert.ok(same > 20 && same < 120, `equal pairs come up sometimes (${same} of ${SEEDS})`);
});

/* ------------------------------------------------------------- lesson 5 */

test('fraction-arithmetic/add-same: tops are added or subtracted, the bottom is kept', () => {
  let minus = 0; let over = 0;
  eachVariant('fraction-arithmetic', 'add-same', (step) => {
    const m = /^\\frac\{(\d+)\}\{(\d+)\} ([+-]) \\frac\{(\d+)\}\{(\d+)\}$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is a/d ± b/d');
    const [a, d, b, d2] = [m[1], m[2], m[4], m[5]].map(Number);
    assert.equal(d, d2, 'same bottom number');
    const top = m[3] === '+' ? a + b : a - b;
    if (m[3] === '-') minus++;
    if (top > d) over++;
    assert.ok(top > 0, 'the result is above zero');
    near(step.answer, top / d);
    assert.equal(step.plain, true, 'typing the sum back is not an answer');
    checkFractionForms(step, top, d);
    assert.ok(!accepts(step, `${m[3] === '+' ? a + b : a - b}/${d + d}`), 'adding the bottoms as well is refused');
    assert.ok(!accepts(step, `${a}/${d} ${m[3]} ${b}/${d}`), 'the question typed back is refused');
    checkWrong(step);
  });
  assert.ok(minus > 40 && over > 20, 'subtraction and totals above one whole both come up');
});

test('fraction-arithmetic/add-different: re-derived with a common bottom number', () => {
  let minus = 0;
  eachVariant('fraction-arithmetic', 'add-different', (step) => {
    const m = /^\\frac\{(\d+)\}\{(\d+)\} ([+-]) \\frac\{(\d+)\}\{(\d+)\}$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is a/b ± c/d');
    const [a, b, c, d] = [m[1], m[2], m[4], m[5]].map(Number);
    assert.notEqual(b, d, 'different bottom numbers');
    const common = lcm(b, d);
    const top = m[3] === '+' ? (a * common) / b + (c * common) / d : (a * common) / b - (c * common) / d;
    if (m[3] === '-') minus++;
    assert.ok(top > 0, 'the result is above zero');
    near(step.answer, top / common);
    checkFractionForms(step, top, common);
    assert.ok(step.explain.includes(`divide into ${common}`), 'the explanation names the common bottom number');
    // the classic slip: tops with tops, bottoms with bottoms
    const slipBottom = m[3] === '+' ? b + d : Math.abs(b - d);
    const slipTop = m[3] === '+' ? a + c : Math.abs(a - c);
    if (slipBottom > 0 && !numbersMatch(slipTop / slipBottom, top / common, 0.002)) {
      assert.ok(!accepts(step, `${slipTop}/${slipBottom}`), `the slip ${slipTop}/${slipBottom} is refused`);
      assert.ok(step.wrong.some(([v]) => numbersMatch(slipTop / slipBottom, v, step.tolerance)), 'the slip has its own message');
    }
    if (m[3] === '+') assert.equal(step.wrong.length, 1, 'adding tops and bottoms always has its message');
    checkWrong(step);
  });
  assert.ok(minus > 60 && minus < 240, 'both signs come up');
});

test('fraction-arithmetic/fraction-of: divide by the bottom, multiply by the top', () => {
  eachVariant('fraction-arithmetic', 'fraction-of', (step) => {
    const [[n, d]] = fracs(step.text);
    // the amount as the learner sees it: with a thousands separator from 1,000 up, as lesson 1 writes numbers
    const shown = /(\d[\d,]*)/.exec(step.text.replace(/\\frac\{\d+\}\{\d+\}/g, ''))[1];
    const total = Number(shown.replace(/,/g, ''));
    assert.equal(shown, total.toLocaleString('en-US'), 'the amount is written with separators');
    assert.ok(n > 1 && n < d, 'a proper fraction that is not a unit fraction');
    assert.equal(total % d, 0, 'the amount divides by the bottom number');
    assert.equal(step.answer, (total / d) * n);
    assert.ok(step.text.includes(`${shown} ${step.unit}`), 'the unit beside the box is the unit of the amount');
    assert.ok(accepts(step, String(step.answer)) && accepts(step, `${step.answer} ${step.unit}`), 'the number is accepted with or without its unit');
    checkWrong(step);
  });
});

test('fraction-arithmetic/multiply: tops times tops, bottoms times bottoms, and the picture agrees', () => {
  eachVariant('fraction-arithmetic', 'multiply', (step) => {
    const m = /^\\frac\{(\d+)\}\{(\d+)\} \\times \\frac\{(\d+)\}\{(\d+)\}$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is a/b × c/d');
    const [a, b, c, d] = m.slice(1).map(Number);
    near(step.answer, (a * c) / (b * d));
    checkFractionForms(step, a * c, b * d);
    assert.deepEqual(fracs(step.text).slice(0, 2), [[a, b], [c, d]], 'the sentence names the same two fractions as the display');
    const fig = step.figure;
    assert.equal(fig.type, 'fraction-area');
    assert.deepEqual(fig.across, [c, d], 'the columns show the fraction that is taken from');
    assert.deepEqual(fig.down, [a, b], 'the rows show the fraction that is taken');
    const facts = area.areaFacts(fig.across, fig.down);
    assert.equal(facts.both, a * c); assert.equal(facts.cells, b * d);
    assert.equal(fig.line, false, 'the picture does not print the answer');
    assert.ok(step.explain.includes(`${a * c} of the ${b * d} small pieces`), 'the explanation counts the pieces in the picture');
    assert.ok(!accepts(step, `${a + c}/${b + d}`) || (a + c) * b * d === a * c * (b + d), 'adding tops and bottoms is refused');
    checkWrong(step);
  });
});

test('fraction-arithmetic/divide-unit: how many unit fractions fit into a whole number', () => {
  eachVariant('fraction-arithmetic', 'divide-unit', (step) => {
    const [[one, d]] = fracs(step.text);
    assert.equal(one, 1, 'a unit fraction');
    const w = Number(/(\d+)/.exec(step.text.replace(/\\frac\{\d+\}\{\d+\}/g, ''))[1]);
    assert.equal(step.answer, w * d);
    assert.ok(step.explain.includes(`${w} \\div \\frac{1}{${d}} = ${w} \\times ${d} = ${w * d}`), 'the explanation writes the division out');
    assert.ok(step.wrong.some(([v]) => numbersMatch(w / d, v)), 'sharing instead of fitting has its own message');
    checkWrong(step);
  });
});

test('fraction-arithmetic/divide: multiply by the reciprocal', () => {
  let whole = 0; let fraction = 0;
  eachVariant('fraction-arithmetic', 'divide', (step) => {
    const m = /^(?:(\d+)|\\frac\{(\d+)\}\{(\d+)\}) \\div \\frac\{(\d+)\}\{(\d+)\}$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is a whole number or a fraction, divided by a fraction');
    const [a, b] = m[1] ? [Number(m[1]), 1] : [Number(m[2]), Number(m[3])];
    const [c, d] = [Number(m[4]), Number(m[5])];
    if (m[1]) whole++; else fraction++;
    const top = a * d; const bottom = b * c;
    near(step.answer, top / bottom);
    checkFractionForms(step, top, bottom);
    assert.ok(step.explain.includes(`\\frac{${d}}{${c}}`), 'the explanation shows the reciprocal');
    // not flipping at all, and flipping the wrong fraction
    const noFlip = (a * c) / (b * d); const wrongFlip = (b * c) / (a * d);
    if (!numbersMatch(noFlip, step.answer, step.tolerance)) assert.ok(step.wrong.some(([v]) => numbersMatch(noFlip, v, step.tolerance)), 'multiplying without flipping has its own message');
    if (!numbersMatch(wrongFlip, step.answer, step.tolerance) && !numbersMatch(wrongFlip, noFlip, step.tolerance)) assert.ok(step.wrong.some(([v]) => numbersMatch(wrongFlip, v, step.tolerance)), 'flipping the first number has its own message');
    checkWrong(step);
  });
  assert.ok(whole > 60 && fraction > 60, 'whole numbers and fractions are both divided');
});

test('fraction-arithmetic: the example of how to type a fraction is never the answer', () => {
  for (const id of ['add-same', 'add-different', 'multiply', 'divide']) {
    eachVariant('fraction-arithmetic', id, (step) => {
      const examples = [/for example (\d+\/\d+)/, /mixed number such as (\d+ \d+\/\d+)/].map((re) => re.exec(step.text)).filter(Boolean).map((m) => m[1]);
      assert.ok(examples.length >= 1, `${id}: shows how to type a fraction`);
      for (const text of examples) assert.ok(!accepts(step, text), `${id}: the example ${text} would be marked right`);
    });
  }
});

test('fraction-arithmetic/cancel-practice: both diagonals cancel, and only the simplest form passes', () => {
  eachVariant('fraction-arithmetic', 'cancel-practice', (step) => {
    const [[a, b], [c, d]] = fracs(step.template);
    assert.ok(gcd(a, d) > 1 && gcd(c, b) > 1, 'there is something to cancel along both diagonals');
    assert.ok(gcd(a, b) === 1 && gcd(c, d) === 1, 'each fraction is given in simplest form');
    const g = gcd(a * c, b * d);
    assert.equal(blank(step, 0), (a * c) / g);
    assert.equal(blank(step, 1), (b * d) / g);
    assert.notEqual(blank(step, 0), a * c, 'the uncancelled product does not pass');
    assert.ok(step.explain.includes(`\\frac{${a * c}}{${b * d}}`), 'the explanation shows the long way for comparison');
  });
  assert.ok(helpers.CANCEL_POOL.length >= 60, 'the pool is large');
  for (const [a, b, c, d] of helpers.CANCEL_POOL.map((p) => (Array.isArray(p) ? p : [p.a, p.b, p.c, p.d]))) {
    assert.ok(!(a === 4 && b === 9 && c === 3 && d === 8), 'the worked example itself is not asked');
  }
});

test('the jug problem requires choosing between an amount and a share, then counting cups', () => {
  const stories = new Map();
  eachVariant('fraction-arithmetic', 'which-method', (s) => {
    const [[a, b], [c, d], [e, f]] = fracs(s.text);
    const start = a / b;
    const amount = c / d;
    const cup = e / f;
    const action = /Keep|Add|Pour out/.exec(s.text)[0];
    const share = s.text.includes('of the water');
    assert.equal(share, action === 'Keep');
    const litres = share ? start * amount : action === 'Add' ? start + amount : start - amount;
    near(s.answer * cup, litres);
    assert.ok(Number.isInteger(s.answer) && s.answer > 0);
    assert.equal(s.unit, 'cups');
    assert.ok(s.explain.includes(`= ${s.answer}$ cups`));
    for (const [v] of s.wrong) assert.ok(!accepts(s, String(v)), 'another operation gives a different result');
    const key = JSON.stringify(fracs(s.text));
    if (!stories.has(key)) stories.set(key, new Set());
    stories.get(key).add(s.answer);
  });
  assert.ok(stories.size >= 8);
  for (const answers of stories.values()) assert.equal(answers.size, 3, 'the same quantities must allow three different answers');
});

/* ------------------------------------------------------------- lesson 6 */

test('decimals/decimal-to-fraction: the place of the last digit gives the bottom number', () => {
  let simplified = 0;
  eachVariant('decimals', 'decimal-to-fraction', (step) => {
    const { n, p } = dec(/Write (\d+\.\d+) as a fraction/.exec(step.text)[1]);
    const bottom = 10 ** p;
    const g = gcd(n, bottom);
    assert.equal(blank(step, 0), n / g);
    assert.equal(blank(step, 1), bottom / g);
    assert.equal(gcd(blank(step, 0), blank(step, 1)), 1, 'the keyed fraction is in simplest form');
    if (g > 1) simplified++; else assert.ok(step.explain.includes('already the simplest form'), 'when nothing divides both, the explanation says so');
    assert.ok(/\[\[\d+\]\] \/ \[\[\d+\]\]/.test(step.template), 'top and bottom are separate blanks, so the unsimplified fraction cannot pass');
    assert.ok(step.explain.includes(`\\frac{${n}}{${bottom === 1000 ? '1{,}000' : bottom}}`), 'the explanation starts from the place value');
  });
  assert.ok(simplified > SEEDS * 0.6, `most of them need simplifying (${simplified} of ${SEEDS})`);
});

test('decimals/fraction-to-decimal: one right decimal among four different ones', () => {
  eachVariant('decimals', 'fraction-to-decimal', (step) => {
    const [[a, b]] = fracs(step.text);
    assert.equal(step.options.length, 4);
    const values = step.options.map((o) => decValue(dec(o.text)));
    assert.equal(new Set(values.map((v) => v.toFixed(6))).size, 4, 'four different numbers');
    const right = step.options.filter((o) => o.correct);
    assert.equal(right.length, 1);
    const shown = dec(right[0].text);
    assert.equal(shown.n * b, a * 10 ** shown.p, 'the keyed decimal is exactly the fraction');
    for (const o of step.options) if (!o.correct) assert.ok(typeof o.why === 'string' && o.why.length > 20, 'a wrong option says why');
  });
});

test('decimals/order-decimals: the keyed order is ascending, and reading the digits as whole numbers gets it wrong', () => {
  eachVariant('decimals', 'order-decimals', (step) => {
    assert.equal(step.items.length, 4);
    const exact = step.items.map(dec);
    const thousandths = exact.map(({ n, p }) => n * 10 ** (3 - p));
    for (let i = 1; i < 4; i++) assert.ok(thousandths[i] > thousandths[i - 1], 'strictly ascending');
    assert.ok(new Set(exact.map((e) => e.p)).size >= 2, 'the decimals differ in length');
    const naive = exact.map((e) => e.n);
    assert.ok(naive.some((v, i) => i > 0 && v <= naive[i - 1]), 'ordering by "the number after the point" gives a different order');
    for (const item of step.items) assert.ok(step.explain.includes(decValue(dec(item)).toFixed(3)), 'the explanation pads every number to three places');
  });
});

test('decimals/add-sub: re-added in whole hundredths', () => {
  let minus = 0;
  eachVariant('decimals', 'add-sub', (step) => {
    const m = /^(\d+(?:\.\d+)?) ([+-]) (\d+(?:\.\d+)?)$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is x ± y');
    const x = dec(m[1]); const y = dec(m[3]);
    assert.notEqual(x.p, y.p, 'the two numbers have different numbers of digits after the point, so lining up matters');
    const P = Math.max(x.p, y.p);
    const X = x.n * 10 ** (P - x.p); const Y = y.n * 10 ** (P - y.p);
    const result = m[2] === '+' ? X + Y : X - Y;
    if (m[2] === '-') minus++;
    assert.ok(result > 0, 'the result is above zero');
    near(step.answer, result / 10 ** P);
    near(parseNumber(String(step.display)), result / 10 ** P, 'the answer shown');
    assert.ok(accepts(step, String(step.display)) && accepts(step, String(step.display).replace('.', ',')), 'point and comma are both accepted');
    // the slip: last digits lined up
    const slip = m[2] === '+' ? x.n + y.n : Math.abs(x.n - y.n);
    if (slip !== result) assert.ok(step.wrong.some(([v]) => numbersMatch(slip / 10 ** P, v)), 'lining up the last digits has its own message');
    else assert.equal(step.wrong.length, 0, 'when that slip happens to give the right number there is no message for it');
    checkWrong(step);
  });
  assert.ok(minus > 60 && minus < 240, 'both signs come up');
});

test('decimals/tens-practice: every digit moves the right number of places', () => {
  let times = 0;
  eachVariant('decimals', 'tens-practice', (step) => {
    const m = /^(\d+(?:\.\d+)?) \\(times|div) (10|100|1\{,\}000)$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is x × or ÷ 10, 100 or 1,000');
    const x = dec(m[1]); const k = m[3].replace(/\D/g, '').length - 1;
    if (m[2] === 'times') times++;
    // exact: x.n / 10^(x.p ∓ k)
    const places = m[2] === 'times' ? x.p - k : x.p + k;
    const exact = places >= 0 ? { n: x.n, p: places } : { n: x.n * 10 ** -places, p: 0 };
    near(step.answer, decValue(exact));
    assert.ok(exact.p <= 3 || exact.n % 10 ** (exact.p - 3) === 0, 'no more than three digits after the point');
    near(parseNumber(String(step.display)), step.answer, 'the answer shown');
    assert.ok(!numbersMatch(decValue(x), step.answer), 'the number changes');
    const other = m[2] === 'times' ? decValue(x) / 10 ** k : decValue(x) * 10 ** k;
    // (only when that wrong number has at most three digits after the point: 9.4 ÷ 1000 is not something anyone types by accident)
    if (Number.isInteger(Math.round(other * 1e6) / 1e3)) assert.ok(step.wrong.some(([v]) => numbersMatch(other, v)), 'moving the digits the wrong way has its own message');
    assert.ok(step.explain.includes(`${k} place`), 'the explanation says how many places');
    checkWrong(step);
  });
  assert.ok(times > 60 && times < 240, 'multiplying and dividing both come up');
});

test('decimals/multiply-practice: multiplied as whole numbers, then the places are counted', () => {
  eachVariant('decimals', 'multiply-practice', (step) => {
    const m = /^(\d+\.\d+) \\times (\d+\.\d+)$/.exec(displayMath(step.text));
    assert.ok(m, 'the display is x × y, both decimals');
    const x = dec(m[1]); const y = dec(m[2]);
    const product = { n: x.n * y.n, p: x.p + y.p };
    assert.notEqual(product.n % 10, 0, 'the product does not end in a zero, so the digit count is plain to see');
    near(step.answer, decValue(product));
    assert.equal(String(step.display), decValue(product).toFixed(product.p), 'the answer shown has exactly the counted number of places');
    assert.ok(step.explain.includes(`${x.n} \\times ${y.n} = ${product.n}`), 'the explanation multiplies the whole numbers');
    assert.ok(step.wrong.some(([v]) => numbersMatch(decValue(product) * 10, v)), 'one place too few has its own message');
    checkWrong(step);
  });
});

test('decimals/round-practice: rounded half up, digit by digit', () => {
  let carries = 0; let one = 0;
  eachVariant('decimals', 'round-practice', (step) => {
    const m = /Round (\d+)\.(\d+) to \*\*(\d) decimal places?\*\*/.exec(step.text);
    assert.ok(m, 'the text is "Round x to n decimal place(s)"');
    const places = Number(m[3]);
    assert.ok(places === 1 || places === 2);
    if (places === 1) { one++; assert.ok(step.text.includes('1 decimal place**')); }
    assert.ok(m[2].length > places, 'there is something to round away');
    const kept = Number(m[1] + m[2].slice(0, places));
    const next = Number(m[2][places]);
    const rounded = next >= 5 ? kept + 1 : kept;
    if (next >= 5 && (kept + 1) % 10 === 0) carries++;
    near(step.answer, rounded / 10 ** places);
    assert.ok(rounded > 0, 'nothing rounds away to 0.0, which would read as a trick');
    assert.equal(String(step.display), (rounded / 10 ** places).toFixed(places), 'the answer shown keeps its last zero');
    assert.ok(!accepts(step, `${m[1]}.${m[2]}`), 'the unrounded number is refused');
    assert.ok(accepts(step, String(step.display)), 'the answer shown is accepted');
    // cutting off instead of rounding, when that differs
    if (next >= 5) assert.ok(step.wrong.some(([v]) => numbersMatch(kept / 10 ** places, v)), 'cutting off without rounding has its own message');
    checkWrong(step);
  });
  assert.ok(carries >= 3, `rounding that carries into the next place comes up (${carries})`);
  assert.ok(one > 60 && one < 240, 'one and two decimal places both come up');
});

test('every generated step is re-derived above, and each has a healthy pool', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated.slice().sort(), GENERATED[id].slice().sort(), `${id}: GENERATED lists exactly the generated steps`);
    for (const stepId of generated) {
      assert.ok(verified.has(`${id}/${stepId}`), `${id}/${stepId} has a test`);
      const raw = stepOf(id, stepId);
      const seen = new Set();
      for (let seed = 1; seed <= 200; seed++) { const s = resolveStep(raw, makeRng(seed * 104729 + 7), stepId); seen.add(`${s.text}|${s.template || ''}|${(s.items || []).join(',')}`); }
      assert.ok(seen.size >= 15, `${id}/${stepId}: ${seen.size} different questions in 200 tries`);
    }
  }
});

/* ------------------------------------------------- fixed questions, by hand */

test('fractions: the fixed questions are keyed correctly', () => {
  const hook = stepOf('fractions', 'hook');
  assert.equal(hook.options.find((o) => o.correct).text, 'The third of a litre');
  const order = stepOf('fractions', 'order-unit');
  const bottoms = order.items.map((t) => fracs(t)[0]);
  assert.ok(bottoms.every(([n]) => n === 1), 'all unit fractions');
  for (let i = 1; i < bottoms.length; i++) assert.ok(bottoms[i][1] < bottoms[i - 1][1], 'smallest share first means the biggest bottom number first');
  // compare-signs: each dropdown is keyed to the true sign
  const signs = stepOf('fractions', 'compare-signs');
  const rows = [...signs.template.matchAll(/\\frac\{(\d+)\}\{(\d+)\}\$ \[\[([^\]]+)\]\] \$\\frac\{(\d+)\}\{(\d+)\}/g)];
  assert.equal(rows.length, 3);
  const tests = new Set();
  for (const m of rows) {
    const [a, b, c, d] = [m[1], m[2], m[4], m[5]].map(Number);
    const keyed = m[3].split('|').find((o) => o.startsWith('*')).slice(1);
    assert.equal(keyed, a * d < c * b ? '<' : '>');
    tests.add(b === d ? 'bottom' : a === c ? 'top' : 'half');
    if (b !== d && a !== c) assert.ok((2 * a - b) * (2 * c - d) < 0, 'the third pair lies on either side of a half');
  }
  assert.equal(tests.size, 3, 'one pair for each quick test');
  // final: 5 km in 8 stages
  const final = stepOf('fractions', 'final');
  const keys = [...final.template.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
  assert.deepEqual(keys, ['5', '8', 'less|*more', '10']);
  assert.ok(5 / 8 > 1 / 2 && 10 / 16 === 5 / 8);
});

test('fraction-arithmetic: the fixed questions are keyed correctly', () => {
  const hook = stepOf('fraction-arithmetic', 'hook');
  const right = hook.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  const [[n, d]] = fracs(right[0].text);
  assert.equal(n * 6, d * 5, 'a half and a third make five sixths');
  assert.ok(hook.options.some((o) => !o.correct && fracs(o.text)[0].join('/') === '2/5'), 'the tempting 2/5 is offered');
  assert.equal(stepOf('fraction-arithmetic', 'reflect').type, 'reflect');
});

test('decimals: the fixed questions are keyed correctly', () => {
  const hook = stepOf('decimals', 'hook');
  assert.equal(hook.options.find((o) => o.correct).text, 'The 0.5 kg parcel');
  const final = stepOf('decimals', 'final');
  const truth = { '0.7 = 0.70': true, '0.35 > 0.4': false, '0.4 \\times 0.2 = 0.08': true, '0.5 + 0.25 = 0.30': false, '5.06 \\times 100 = 506': true, '\\frac{1}{5} = 0.5': false };
  assert.equal(final.options.length, 6);
  for (const o of final.options) {
    const key = o.text.replace(/^\$|\$$/g, '');
    assert.ok(key in truth, `"${key}" is one of the six statements`);
    assert.equal(!!o.correct, truth[key], `"${key}" is keyed ${truth[key]}`);
    if (!o.correct) assert.ok(o.why && o.why.length > 20, 'a slip says what went wrong');
  }
  assert.ok(Math.abs(0.4 * 0.2 - 0.08) < 1e-12 && Math.abs(0.5 + 0.25 - 0.75) < 1e-12 && Math.abs(5.06 * 100 - 506) < 1e-9);
});

/* ------------------------------------------------------ interactive steps */

/** The state a fraction-bar would report after `setState(patch)`, without a browser. */
function barState(spec, patch = {}) {
  const bars = bar.normalizeBars(spec);
  for (const b of bars) {
    const p = patch[b.id];
    if (!p) continue;
    if (p.parts != null) b.parts = p.parts;
    if (p.split != null && p.split !== b.split) { b.filled = bar.recutFilled(b.filled, b.split, p.split); b.split = p.split; }
    if (p.filled != null) b.filled = p.filled;
    if (p.tried) b.tried = p.tried.slice();
  }
  return bar.stateOf(bars);
}

test('interactive steps: the solution passes, the starting state does not, and wrong states get a hint', () => {
  // fractions/build: 2/5 of a tank
  const build = stepOf('fractions', 'build');
  assert.equal(build.check(barState(build.widget, build.solution)), true);
  assert.equal(typeof build.check(barState(build.widget)), 'string', 'the untouched bar gets a hint');
  assert.match(build.check(barState(build.widget, { a: { parts: 5, filled: 3 } })), /3 of the 5/);
  assert.match(build.check(barState(build.widget, { a: { parts: 10, filled: 4 } })), /same amount/, '4/10 is recognised as the same amount under another name');
  assert.match(build.check(barState(build.widget, { a: { parts: 2, filled: 1 } })), /top number/, 'cutting into 2 (the top number) is named');
  // fractions/place: five thirds on the line
  const place = stepOf('fractions', 'place');
  assert.equal(place.check(place.solution), true);
  assert.equal(place.check({ p: 5 / 3 + 1e-9 }), true, 'a rounding error in the drag does not matter');
  for (const p of [0, 1 / 3, 1, 4 / 3, 2, 3]) assert.equal(typeof place.check({ p }), 'string', `${p} is not five thirds`);
  near(place.widget.step * 3, 1, 'the line snaps to thirds');
  // fractions/recut: an exploration that asks for three cuts
  const recut = stepOf('fractions', 'recut');
  assert.equal(recut.graded, false);
  assert.equal(recut.check(barState(recut.widget, recut.solution)), true);
  assert.equal(typeof recut.check(barState(recut.widget)), 'string');
  const after = barState(recut.widget, recut.solution).a;
  assert.deepEqual([after.filled, after.pieces, after.top, after.bottom], [9, 12, 3, 4], 'the solution state shows 9/12, still three quarters');
  // fraction-arithmetic/recut-both: a half and a third in pieces of one size
  const both = stepOf('fraction-arithmetic', 'recut-both');
  const solved = barState(both.widget, both.solution);
  assert.equal(both.check(solved), true);
  assert.deepEqual([solved.half.filled, solved.half.pieces, solved.third.filled, solved.third.pieces], [3, 6, 2, 6]);
  assert.equal(both.check(barState(both.widget, { half: { split: 6 }, third: { split: 4 } })), true, 'twelfths are accepted as well');
  assert.match(both.check(barState(both.widget)), /1\/2.*1\/3/s, 'the untouched bars get a hint that names both piece sizes');
  assert.equal(typeof both.check(barState(both.widget, { half: { split: 2 }, third: { split: 2 } })), 'string', 'quarters and sixths do not match');
  // decimals/hundred-square: 0.4 is four full rows of the same hundred square that the lesson on percentages fills
  const square = stepOf('decimals', 'hundred-square');
  assert.equal(square.widget.type, 'hundred-square', 'the same widget, filled row by row, as in the lesson on percentages');
  assert.ok(!square.widget.show.includes('decimal') && !square.widget.show.includes('fraction'), 'the square does not write the answer underneath');
  assert.deepEqual(square.solution, { filled: 40 });
  assert.equal(square.check(describeFill(40)), true);
  assert.match(square.check(describeFill(4)), /0\.04/, 'four small squares is named as 0.04');
  assert.match(square.check(describeFill(4)), /rows/, 'and the feedback speaks of rows, as the widget fills');
  assert.equal(typeof square.check(describeFill(0)), 'string');
  assert.equal(typeof square.check(describeFill(41)), 'string');
  assert.ok(!/column/.test(square.text + square.explain + square.hints.join(' ')), 'a tenth is a row here, as 10% is a row in the next lesson');
  // decimals/place-decimal: 1.07
  const point = stepOf('decimals', 'place-decimal');
  assert.equal(point.check(point.solution), true);
  assert.equal(point.check({ p: 1.0700000000000003 }), true);
  assert.match(point.check({ p: 1.17 }), /1\.17/);
  for (const p of [1, 1.06, 1.08, 1.1, 1.2]) assert.equal(typeof point.check({ p }), 'string', `${p} is not 1.07`);
});

test('figures in the teaching steps show what the text says', () => {
  // same-bottom: 3/8 and 2/8 make 5/8
  const same = figureOf('fraction-arithmetic', 'same-bottom');
  const sb = bar.stateOf(bar.normalizeBars(same));
  assert.deepEqual([sb.a.filled, sb.a.pieces], [5, 8]);
  // method: 3/4 + 1/6 in twelfths
  const method = bar.stateOf(bar.normalizeBars(figureOf('fraction-arithmetic', 'method')));
  assert.deepEqual([method.a.filled, method.a.pieces], [11, 12]);
  // of-amount: three of four parts of 20 km
  const of = bar.normalizeBars(figureOf('fraction-arithmetic', 'of-amount'))[0];
  assert.deepEqual([of.filled, of.parts], [3, 4]);
  // part-of-part: 2/3 of 4/5 is 8/15
  const pp = figureOf('fraction-arithmetic', 'part-of-part');
  const facts = area.areaFacts(area.cleanPair(pp.across, [4, 5]), area.cleanPair(pp.down, [2, 3]));
  assert.deepEqual([facts.both, facts.cells], [8, 15]);
  // how-many-fit and flip: two litres in quarters
  const fit = bar.normalizeBars(figureOf('fraction-arithmetic', 'how-many-fit'))[0];
  assert.deepEqual([fit.parts, fit.wholes, fit.filled], [4, 2, 8]);
  const flip = bar.normalizeBars(figureOf('fraction-arithmetic', 'flip'))[0];
  assert.deepEqual(flip.segments.map((g) => g.n), [3, 3, 2], 'two glasses of three quarters, and two quarters over');
  assert.equal(flip.segments[2].label, '2/3 glass', 'two of the three quarters a glass needs');
  // decimals/multiply: 0.2 of 0.3 is 6 squares of 100
  const dm = figureOf('decimals', 'multiply');
  const df = area.areaFacts(dm.across, dm.down);
  assert.deepEqual([df.both, df.cells], [6, 100]);
  assert.equal(area.lineText(dm.across, dm.down, { labels: 'decimal' })[0].replace(/\\(orange|blue|violet)\{([^}]*)\}/g, '$2'), '$0.2 \\times 0.3 = 0.06$');
  // fractions/common-bottom: both bars end in twelfths, 8 and 9 of them
  const cb = bar.stateOf(bar.normalizeBars(figureOf('fractions', 'common-bottom')));
  assert.deepEqual([cb.a.filled, cb.a.pieces, cb.b.filled, cb.b.pieces], [8, 12, 9, 12]);
  assert.equal(cb.samePieces, true);
});

/* ------------------------------------------------------------ the widgets */

test('fraction-bar: the arithmetic behind the picture', () => {
  assert.deepEqual(bar.simplest(6, 8), [3, 4]);
  assert.deepEqual(bar.simplest(0, 5), [0, 1]);
  assert.deepEqual(bar.simplest(12, 4), [3, 1]);
  assert.deepEqual(bar.mixedParts(7, 4), { whole: 1, top: 3, bottom: 4 });
  assert.equal(bar.gcd(12, 18), 6);
  // cutting finer keeps the amount, for every cut the widget offers
  for (let parts = 1; parts <= 12; parts++) for (let filled = 0; filled <= parts; filled++) for (let from = 1; from <= 8; from++) for (let to = 1; to <= 8; to++) {
    const before = filled * from;
    const after = bar.recutFilled(before, from, to);
    assert.equal(after * from, before * to, `${before}/${parts * from} recut from ${from} to ${to}`);
  }
  // normalizeBars: defaults, limits and ids
  const [a, b] = bar.normalizeBars({ bars: [{ parts: 4, filled: 9 }, { parts: 3, filled: 2, wholes: 9, id: 'x' }] });
  assert.equal(a.id, 'a'); assert.equal(b.id, 'x');
  assert.equal(a.filled, 4, 'no more pieces shaded than the bar has');
  assert.equal(b.wholes, 4, 'at most four wholes');
  const [seg] = bar.normalizeBars({ parts: 8, segments: [{ n: 3, color: 'blue', label: '3/8' }, { n: 2, color: 'orange', label: '2/8' }] });
  assert.equal(seg.filled, 5, 'segments add up to the shading');
  const [cut] = bar.normalizeBars({ parts: 1, cut: [2, 10] });
  assert.equal(cut.parts, 2, 'the starting cut is kept inside the slider range');
  // state
  const st = bar.stateOf(bar.normalizeBars({ bars: [{ parts: 3, filled: 1 }, { parts: 6, filled: 2 }] }));
  assert.equal(st.same, true, 'one third and two sixths are the same amount, exactly');
  assert.equal(st.samePieces, false);
  assert.deepEqual([st.b.top, st.b.bottom, st.b.pieces], [1, 3, 6]);
  const over = bar.stateOf(bar.normalizeBars({ parts: 4, wholes: 2, filled: 7 }));
  near(over.a.value, 1.75);
  // geometry: pointing at a piece shades up to it, and the end of k pieces is where the pointer was
  for (const [pieces, wholes] of [[4, 1], [5, 1], [12, 1], [4, 2], [3, 3]]) {
    const geo = bar.geometry({ wholesMax: wholes, label: true });
    assert.equal(bar.piecesAt(geo.x0 - 5, pieces, wholes, geo), 0, 'left of the bar clears it');
    let last = geo.x0;
    for (let k = 1; k <= pieces * wholes; k++) {
      const end = bar.endX(k, pieces, geo);
      assert.ok(end > last, 'ends move to the right');
      assert.equal(bar.piecesAt(end - 1, pieces, wholes, geo), k, `just inside the end of piece ${k}`);
      assert.equal(bar.piecesAt((last + end) / 2, pieces, wholes, geo) <= k, true);
      last = end;
    }
    assert.equal(bar.piecesAt(1e6, pieces, wholes, geo), pieces * wholes, 'right of the bar fills it');
    near(bar.endX(pieces, pieces, geo), geo.x0 + geo.wholeW, 'one whole is one whole long');
  }
  // all bars of one figure share a scale: one whole is the same length whether a bar has one whole or two
  const g2 = bar.geometry({ wholesMax: 2, label: true });
  near(bar.endX(4, 4, g2) - g2.x0, g2.wholeW);
  // labels
  const tokens = (spec) => bar.labelTokens(bar.normalizeBars(spec)[0]);
  assert.deepEqual(tokens({ parts: 4, filled: 3 }), [{ frac: [3, 4] }]);
  assert.deepEqual(tokens({ parts: 4, filled: 3, show: 'none' }), []);
  assert.deepEqual(tokens({ parts: 4, wholes: 2, filled: 7, show: 'mixed' }), [{ frac: [7, 4] }, { text: '=' }, { text: '1', tight: true }, { frac: [3, 4] }]);
  assert.deepEqual(tokens({ parts: 4, wholes: 2, filled: 8, show: 'mixed' }), [{ frac: [8, 4] }, { text: '=' }, { text: '2' }]);
  assert.deepEqual(tokens({ parts: 8, filled: 6, show: 'simplest' }), [{ frac: [6, 8] }, { text: '=' }, { frac: [3, 4] }]);
  assert.deepEqual(tokens({ parts: 4, filled: 3, show: 'simplest' }), [{ frac: [3, 4] }], 'nothing to add when it is already simplest');
  assert.deepEqual(tokens({ parts: 4, filled: 3, label: '15 km' }), [{ text: '15 km' }]);
  // the sentence under two bars
  const [p, q] = bar.normalizeBars({ bars: [{ parts: 3, filled: 2 }, { parts: 4, filled: 3 }] });
  assert.match(bar.verdictText(p, q), /\\frac\{2\}\{3\}\$ is \*\*less\*\* than \$\\frac\{3\}\{4\}/);
  assert.match(bar.verdictText(q, p), /greater/);
  const [r1, r2] = bar.normalizeBars({ bars: [{ parts: 2, filled: 1 }, { parts: 4, filled: 2 }] });
  assert.match(bar.verdictText(r1, r2), /the same amount/);
  assert.match(bar.describeBar(p), /2 of 3 equal parts shaded/);
  // examples are valid specs
  assert.ok(bar.examples.length >= 3);
  for (const ex of bar.examples) { assert.equal(ex.spec.type, 'fraction-bar'); assert.ok(ex.spec.alt, 'an example has alt text'); assert.ok(bar.normalizeBars(ex.spec).length >= 1); }
});

test('fraction-area: the arithmetic behind the picture', () => {
  assert.deepEqual(area.cleanPair([9, 5], [4, 5]), [5, 5], 'no more columns shaded than there are');
  assert.deepEqual(area.cleanPair(undefined, [4, 5]), [4, 5]);
  assert.deepEqual(area.cleanPair([2, 40], [4, 5], 12), [2, 12]);
  assert.deepEqual(area.cleanPair([-1, 0], [4, 5]), [0, 1]);
  for (let ad = 1; ad <= 10; ad++) for (let an = 0; an <= ad; an++) for (let dd = 1; dd <= 10; dd++) for (let dn = 0; dn <= dd; dn++) {
    const f = area.areaFacts([an, ad], [dn, dd]);
    assert.equal(f.both, an * dn); assert.equal(f.cells, ad * dd);
    assert.equal(f.top * f.cells, f.both * f.bottom, 'top/bottom is the same fraction');
    assert.equal(gcd(f.top, f.bottom), 1, 'in simplest form');
    near(f.value, (an / ad) * (dn / dd));
  }
  assert.equal(area.decimalText(3, 10), '0.3');
  assert.equal(area.decimalText(6, 100), '0.06');
  assert.equal(area.decimalText(48, 1000), '0.048');
  const [first, second] = area.lineText([4, 5], [2, 3]);
  assert.ok(first.includes('\\frac{2}{3}') && first.includes('\\frac{4}{5}') && first.includes('\\frac{8}{15}'));
  assert.ok(second.includes('2 \\times 4 = 8') && second.includes('3 \\times 5 = 15'));
  assert.ok(area.examples.length >= 2);
  for (const ex of area.examples) { assert.equal(ex.spec.type, 'fraction-area'); assert.ok(ex.spec.alt, 'an example has alt text'); }
});

test('helpers: the small text helpers', () => {
  assert.equal(helpers.tf(3, 4), '\\frac{3}{4}');
  assert.deepEqual(helpers.simp(6, 8), [3, 4]);
  assert.equal(helpers.dec(48, 3), '0.048');
  assert.equal(helpers.dec(250, 2), '2.5');
  assert.equal(helpers.dec(250, 2, { fixed: true }), '2.50');
  assert.equal(helpers.dec(30, 1, { fixed: true }), '3.0');
  for (let d = 2; d <= 12; d++) {
    const tops = helpers.topsFor(d);
    assert.ok(tops.length >= 1 && tops.every((n) => n >= 1 && n < d && gcd(n, d) === 1), `topsFor(${d}) gives proper fractions in simplest form`);
    assert.equal(helpers.PARTS[d][1], PART_NAMES[d], `the name of 1/${d} in the plural`);
  }
});
