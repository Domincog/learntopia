/**
 * Number Sense, the whole-number lessons (big-numbers, order-of-operations, below-zero,
 * powers-roots): independent checks.
 *
 * Every generator is run with many seeds and its answer is re-derived here from the
 * *text the learner sees*, not from the generator's own variables: number names are read
 * back by a parser written for this file, sums are evaluated from their TeX, rounding and
 * powers are recomputed from the numbers in the question. The fixed worked figures of the
 * lessons, the checks of the interactive steps and the arithmetic inside the two widgets
 * (place-value, power-blocks) are tested the same way.
 *
 *   node --test tests/number-sense-whole.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { evaluate, parseNumber } from '../src/core/mathexpr.js';
import { isPlainNumber } from '../src/player/ui.js';
import { PLACES, GROUPS, withCommas, digitsOf, worths, numberName, placeIndex, examples as placeExamples } from '../src/widgets/place-value.js';
import { powerValue, doubleLayout, squareFit, powerLine, examples as powerExamples } from '../src/widgets/power-blocks.js';
import { tex, paren, groupsOf, roundTo, ROUND_UNITS, written, SQUARES } from '../content/courses/number-sense/helpers-whole.js';

const SEEDS = 400;
const LESSONS = ['big-numbers', 'order-of-operations', 'below-zero', 'powers-roots'];
/** Every generated step of the four lessons. Each is re-derived by a test below; the last test keeps the list complete. */
const GENERATED = {
  'big-numbers': ['write-digits', 'round-practice', 'estimate-product'],
  'order-of-operations': ['times-first', 'ltr-check', 'split-practice', 'mixed'],
  'below-zero': ['moves-practice', 'two-signs', 'sign-rule', 'cold-snap'],
  'powers-roots': ['power-value', 'sci-notation', 'roots', 'power-order'],
};
const sources = {};
const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/number-sense/lessons/${id}.js`);
  sources[id] = mod.default;
  lessons[id] = normalizeLesson(mod.default, 'number-sense', id);
}
const verified = new Set();

/** Run a step's generator with many seeds and hand each concrete step to `verify`. */
function eachVariant(lessonId, stepId, verify) {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw, `${lessonId} has a step "${stepId}"`);
  assert.equal(typeof raw.gen, 'function', `${lessonId}/${stepId} is generated`);
  assert.ok(GENERATED[lessonId].includes(stepId), `${lessonId}/${stepId} is listed in GENERATED`);
  verified.add(`${lessonId}/${stepId}`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 13), stepId);
    seen.add(step.text + (step.template || ''));
    try {
      verify(step);
      if (step.type === 'numeric') fairNumeric(step);
    } catch (err) {
      err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${(step.text + (step.template || '')).replace(/\s+/g, ' ').trim()}`;
      throw err;
    }
  }
  return seen.size;
}

/** What every typed-number step owes the learner, whatever it asks. */
function fairNumeric(step) {
  assert.ok(Number.isInteger(step.answer), `the answer ${step.answer} is a whole number`);
  const values = (step.wrong || []).map(([v]) => v);
  assert.ok(!values.includes(step.answer), `a "wrong" message is attached to the right answer ${step.answer}`);
  assert.equal(new Set(values).size, values.length, 'two "wrong" messages share a value');
  for (const [, msg] of step.wrong || []) assert.ok(typeof msg === 'string' && msg.length > 20, 'each wrong value has a real message');
  assert.ok(step.hints.length >= 1 && step.explain, 'has a hint and an explanation');
  // what a learner would naturally type must be read as the answer
  assert.equal(parseNumber(String(step.answer)), step.answer);
  assert.equal(parseNumber(withCommas(step.answer).replace('−', '-')), step.answer, `"${withCommas(step.answer)}" is read as the answer`);
  if (step.plain) assert.ok(isPlainNumber(withCommas(step.answer).replace('−', '-')), 'a "plain" box reads the answer written with commas');
  for (const text of [step.text, step.explain, ...step.hints]) assert.ok(!/undefined|NaN|\[object/.test(text), `broken text: ${text}`);
}

/* ------------------------------------------------------------ reading the lesson text */

const displayMath = (text) => { const m = /\$\$([\s\S]+?)\$\$/.exec(text); assert.ok(m, 'has display math'); return m[1].trim(); };
/** The simple TeX of these lessons -> an expression for the site's evaluator. */
const plainMath = (texSrc) => texSrc
  .replace(/\{,\}/g, '')
  .replace(/\\sqrt\{(\d+)\}/g, 'sqrt($1)')
  .replace(/\^\{(-?\d+)\}/g, '^($1)')
  .replace(/\\times/g, '*')
  .replace(/\\div/g, '/')
  .trim();
const valueOf = (texSrc) => evaluate(plainMath(texSrc), {}, { vars: [] });
/** Every whole number in a piece of text, separators removed ("48,273" -> 48273). */
const wholeNumbers = (text) => (text.match(/\d{1,3}(?:,\d{3})+|\d+/g) || []).map((s) => Number(s.replace(/,/g, '')));

const SMALL = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const SCALES = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
/** Read a number written in English words. Written for this test; shares nothing with numberName. */
function fromWords(name) {
  let total = 0;
  let group = 0;
  for (const word of name.toLowerCase().replace(/[,]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean)) {
    if (word === 'and') continue;
    if (word in SMALL) group += SMALL[word];
    else if (word === 'hundred') group *= 100;
    else if (word in SCALES) { total += group * SCALES[word]; group = 0; }
    else throw new Error(`"${word}" is not a number word`);
  }
  return total + group;
}

/* ------------------------------------------------------------ shape of the four lessons */

test('each lesson has the shape the guide asks for', () => {
  for (const id of LESSONS) {
    const { steps, recap, next } = sources[id];
    assert.equal(sources[id].id, id);
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    assert.equal(steps[0].mode, 'predict', `${id}: opens with a prediction`);
    assert.ok(recap.length >= 3 && recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    assert.ok(typeof next === 'string' && next.length > 20, `${id}: has a next line`);
    for (let i = 2; i < steps.length; i++) assert.ok(!(steps[i].type === 'info' && steps[i - 1].type === 'info' && steps[i - 2].type === 'info'), `${id}: three info steps in a row at ${steps[i].id}`);
    assert.notEqual(steps[steps.length - 1].type, 'info', `${id}: ends on a question`);
    const review = steps.filter((s) => s.review).length;
    assert.ok(review >= 3 && review <= 5, `${id}: ${review} review steps`);
    // the first graded question comes after a teaching screen
    const firstGraded = steps.findIndex((s) => s.type !== 'info' && s.mode !== 'predict' && s.graded !== false);
    assert.ok(steps.slice(0, firstGraded).some((s) => s.type === 'info' || s.graded === false), `${id}: something is taught before ${steps[firstGraded].id}`);
    const all = JSON.stringify(steps.map(({ gen, check, ...rest }) => rest)) + recap.join(' ') + next;
    assert.ok(!all.includes('—'), `${id}: no em-dashes`);
    assert.ok(!/[$€£¥]\d/.test(all.replace(/\$[^$]*\$/g, '')), `${id}: no currency symbol`);
  }
  assert.ok(/Algebra Foundations/.test(sources['powers-roots'].next), 'the last lesson names the next course');
});

test('the course opens gently: hook, a screen to read, then a question it has just answered', () => {
  const [hook, teach, first] = sources['big-numbers'].steps;
  assert.equal(hook.mode, 'predict');
  assert.equal(teach.type, 'info');
  assert.equal(teach.figure.type, 'place-value');
  assert.equal(first.id, 'digit-worth');
  // the question shows 5,742 with the hundreds column lit, and asks what the 7 there is worth
  assert.equal(first.figure.value, 5742);
  assert.equal(worths(5742, 4)[4 - 1 - placeIndex(first.figure.highlight)], 700); // worths run left to right, places count from the right
  const right = first.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.equal(right[0].text, '700');
  assert.ok(first.text.includes('hundreds place'), 'the question itself says which place the 7 stands in');
});

test('the facts quoted in the lessons are true', () => {
  // a million seconds, a billion seconds
  const day = 86400;
  assert.ok(1e6 / day > 11.5 && 1e6 / day < 12);
  assert.ok(1e9 / (day * 365.25) > 31 && 1e9 / (day * 365.25) < 32);
  assert.ok(11500 / 365.25 > 31);
  // the worked estimates of lesson 1
  assert.equal(39 * 82, 3198);
  assert.equal(21845 * 196, 4281620);
  assert.equal(roundTo(48273, 1000), 48000);
  // lesson 2
  assert.equal(2 + 3 * 4, 14);
  assert.equal((2 + 3) * 4, 20);
  assert.equal(3 * (12 + 3), 45);
  assert.equal(7 * 98, 686);
  assert.equal(7 * 13, 91);
  assert.equal(25 * 7 * 4, 700);
  assert.equal((4 + 6) * 5 - 3, 47);
  for (const other of [4 + 6 * (5 - 3), 4 + (6 * 5) - 3, (4 + 6 * 5) - 3, 4 + 6 * 5 - 3]) assert.notEqual(other, 47);
  // lesson 3
  assert.equal(8849 - (-430), 9279);
  // lesson 10: 42 folds of paper a tenth of a millimetre thick, against the distance to the Moon
  const km = (2 ** 42 * 0.1) / 1e6;
  assert.ok(km > 384400 && Math.round(km / 10000) === 44, `${km} km`);
  assert.ok(2 ** 42 > 4.3e12 && 2 ** 42 < 4.5e12);
  assert.equal(2 ** 10, 1024);
  assert.ok(2 ** 20 > 1e6 && 2 ** 20 < 1.1e6 && 2 ** 30 > 1e9 && 2 ** 30 < 1.1e9);
  assert.equal(1.5e8, 150000000);
  assert.equal(24 * 10 ** 17, 2.4e18);
  assert.ok(Math.abs(Math.sqrt(50) - 7.07) < 0.005);
  assert.deepEqual(SQUARES, Array.from({ length: 10 }, (_, i) => (i + 1) * (i + 1)));
});

/* ------------------------------------------------------------ lesson 1: big-numbers */

test('big-numbers/write-digits: the name, read back, is the number asked for', () => {
  const variants = eachVariant('big-numbers', 'write-digits', (step) => {
    const name = /\*\*(.+?)\*\*/.exec(step.text)[1];
    assert.equal(fromWords(name), step.answer, `"${name}"`);
    assert.equal(step.display, withCommas(step.answer));
    assert.ok(step.answer >= 1000 && step.answer < 1e9);
    // a finished number only: with commas, with spaces, or with no separators at all
    assert.ok(step.plain);
    for (const typed of [step.display, step.display.replace(/,/g, ' '), String(step.answer)]) {
      assert.ok(isPlainNumber(typed) && parseNumber(typed) === step.answer, `"${typed}" is accepted`);
    }
    // the hint's groups, joined, are the number
    const groups = /groups are ([\d |]+)\./.exec(step.hints[1]);
    assert.ok(groups, 'the second hint lists the groups');
    assert.equal(Number(groups[1].replace(/[ |]/g, '')), step.answer);
    assert.ok(step.explain.includes(`**${withCommas(step.answer)}**`));
  });
  assert.ok(variants >= 100, `${variants} different numbers`);
});

test('big-numbers/round-practice: rounding recomputed from the question', () => {
  const units = { ten: 10, hundred: 100, thousand: 1000, million: 1000000 };
  const seenUnits = new Set();
  eachVariant('big-numbers', 'round-practice', (step) => {
    const m = /\*\*Round ([\d,]+) to the nearest (\w+)\.\*\*/.exec(step.text);
    assert.ok(m, 'the question names the number and the unit');
    const value = Number(m[1].replace(/,/g, ''));
    const unit = units[m[2]];
    seenUnits.add(unit);
    const below = value - (value % unit);
    const expected = value - below >= unit / 2 ? below + unit : below; // by the rule taught: halfway and above goes up
    assert.equal(step.answer, expected);
    assert.equal(step.answer % unit, 0);
    assert.notEqual(value % unit, 0, 'the number is not round already');
    assert.equal(step.display, withCommas(expected));
    // the story quotes the same number
    assert.ok(step.text.split('**')[0].includes(m[1]), 'the story and the question agree');
    // the explanation names the two neighbours and the rounded value
    assert.ok(step.explain.includes(withCommas(below)) && step.explain.includes(withCommas(below + unit)));
    assert.ok(step.explain.includes(`\\approx ${tex(expected)}`));
    assert.ok(step.explain.includes(expected > value ? 'rounds up' : 'rounds down'));
    // the deciding digit quoted in the explanation is the real one
    const digit = Math.floor((value % unit) / (unit / 10));
    assert.ok(new RegExp(`place is ${digit},`).test(step.explain), `deciding digit ${digit}: ${step.explain}`);
  });
  assert.deepEqual([...seenUnits].sort((a, b) => a - b), [10, 100, 1000, 1000000]);
});

test('big-numbers/estimate-product: round both to the nearest ten, then multiply', () => {
  eachVariant('big-numbers', 'estimate-product', (step) => {
    const [a, b] = wholeNumbers(step.text);
    assert.ok(a % 10 !== 5 && b % 10 !== 5 && a % 10 !== 0 && b % 10 !== 0, 'both numbers round one clear way');
    const ra = Math.round(a / 10) * 10;
    const rb = Math.round(b / 10) * 10;
    const right = step.options.filter((o) => o.correct);
    assert.equal(right.length, 1);
    assert.equal(right[0].text, withCommas(ra * rb));
    const texts = step.options.map((o) => o.text);
    assert.equal(new Set(texts).size, texts.length, `options differ: ${texts}`);
    assert.equal(step.options.length, 4);
    for (const o of step.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, 'each wrong option says why');
    // the estimate is closer to the truth than any other option
    const exact = a * b;
    for (const o of step.options) if (!o.correct) assert.ok(Math.abs(Number(o.text.replace(/,/g, '')) - exact) > Math.abs(ra * rb - exact));
    assert.ok(step.explain.includes(`${a} \\times ${b} \\approx ${ra} \\times ${rb}`));
    assert.ok(step.explain.includes(`exact answer is ${withCommas(exact)}`));
  });
});

test('big-numbers: the fixed answers', () => {
  const fixed = (id) => resolveStep(lessons['big-numbers'].steps.find((s) => s.id === id), makeRng(1), id);
  assert.deepEqual(fixed('names-check').blanks.map((b) => b.numbers[0]), [3e9 / 1e6, String(3e9).length - 1]);
  assert.deepEqual(fixed('round-three').blanks.map((b) => b.numbers[0]), [10, 100, 1000].map((u) => roundTo(6372, u)));
  assert.deepEqual([10, 100, 1000].map((u) => Math.round(6372 / u) * u), [6370, 6400, 6000]);
  const order = sources['big-numbers'].steps.find((s) => s.id === 'order-size');
  const values = order.items.map((t) => Number(String(t).replace(/,/g, '')));
  assert.deepEqual(values, [...values].sort((x, y) => x - y), 'the towns are listed smallest first');
  assert.equal(new Set(values).size, values.length);
  const read = sources['big-numbers'].steps.find((s) => s.id === 'read-big').options.find((o) => o.correct);
  assert.equal(fromWords(read.text), 3080000);
  assert.equal(numberName(3080000), 'three million, eighty thousand');
  // the interactive step accepts 4,060 and nothing near it
  const zero = sources['big-numbers'].steps.find((s) => s.id === 'zero-holds');
  assert.equal(zero.check({ value: 4060 }), true);
  assert.equal(zero.check(zero.solution), true);
  for (const v of [0, 46, 406, 460, 4006, 4600, 4060 + 1, 40060]) assert.equal(typeof zero.check({ value: v }), 'string', `${v} gets a message`);
  assert.equal(fromWords('four thousand and sixty'), 4060);
  // the slip in the last question really is a factor of ten
  assert.equal(428162 * 10, 21845 * 196);
});

/* ------------------------------------------------------------ lesson 2: order-of-operations */

test('order-of-operations: every generated sum, evaluated from its TeX', () => {
  const kinds = { 'times-first': new Set(), 'ltr-check': new Set(), mixed: new Set() };
  for (const id of ['times-first', 'ltr-check', 'split-practice', 'mixed']) {
    eachVariant('order-of-operations', id, (step) => {
      const sum = displayMath(step.text);
      if (id === 'mixed') assert.doesNotMatch(step.text, /brackets|multiply first/i);
      assert.equal(step.answer, valueOf(sum), sum);
      assert.ok(step.answer >= 0, 'nothing below zero before lesson 3');
      assert.ok(step.plain);
      // no step along the way goes below zero or leaves the whole numbers
      const flat = plainMath(sum);
      for (const piece of flat.match(/\([^()]+\)/g) || []) { const v = evaluate(piece, {}, { vars: [] }); assert.ok(Number.isInteger(v) && v >= 0, `${piece} = ${v}`); }
      for (const piece of flat.replace(/\(([^()]+)\)/g, (_, inner) => evaluate(inner, {}, { vars: [] })).match(/\d+ \/ \d+/g) || []) assert.ok(Number.isInteger(evaluate(piece, {}, { vars: [] })), `${piece} divides exactly`);
      // every line of the explanation that states "a op b = c" is true
      for (const m of step.explain.matchAll(/\$([^$=]+)=([^$=]+?)[.,]?\$/g)) assert.equal(valueOf(m[1]), valueOf(m[2]), `explanation: ${m[0]}`);
      if (kinds[id]) kinds[id].add(flat.replace(/\d+/g, 'n'));
    });
  }
  assert.ok(kinds['times-first'].size >= 3 && kinds['ltr-check'].size >= 3 && kinds.mixed.size >= 4, 'the practice varies');
});

test('order-of-operations/ltr-check: working in the wrong order would give a different answer', () => {
  eachVariant('order-of-operations', 'ltr-check', (step) => {
    const [a, op1, b, op2, c] = plainMath(displayMath(step.text)).split(' ');
    const rightToLeft = evaluate(`${a} ${op1} (${b} ${op2} ${c})`, {}, { vars: [] });
    assert.notEqual(rightToLeft, step.answer, 'the order matters in this sum');
    assert.ok((step.wrong || []).some(([v]) => v === rightToLeft) || !Number.isInteger(rightToLeft) || rightToLeft < 0, 'the wrong-order answer gets a message');
  });
});

test('order-of-operations/split-practice: the split in the explanation is a real one', () => {
  eachVariant('order-of-operations', 'split-practice', (step) => {
    const [a, b] = wholeNumbers(displayMath(step.text));
    assert.equal(step.answer, a * b);
    assert.ok(a >= 2 && a <= 9, 'one factor is a single digit');
    const m = /= (\d+) \\times (\d+) ([+-]) (\d+) \\times (\d+) =/.exec(step.explain);
    assert.ok(m, `the explanation shows the split: ${step.explain}`);
    const [, a1, round, sign, a2, rest] = m;
    assert.equal(Number(a1), a);
    assert.equal(Number(a2), a);
    assert.equal(Number(round) % 10, 0);
    assert.equal(sign === '+' ? Number(round) + Number(rest) : Number(round) - Number(rest), b);
  });
});

test('order-of-operations: the fixed answers and the machine', () => {
  const fixed = (id) => resolveStep(lessons['order-of-operations'].steps.find((s) => s.id === id), makeRng(1), id);
  assert.deepEqual(fixed('brackets-check').blanks.map((b) => b.numbers[0]), [18 - 2 * 5, (18 - 2) * 5]);
  const pairs = sources['order-of-operations'].steps.find((s) => s.id === 'words-match').pairs;
  const expected = { sum: 12 + 3, difference: 12 - 3, product: 12 * 3, quotient: 12 / 3 };
  for (const [left, right] of pairs) {
    const word = Object.keys(expected).find((w) => left.includes(w));
    assert.equal(Number(right), word ? expected[word] : (12 + 3) / 3, left);
  }
  assert.equal(new Set(pairs.map(([, r]) => r)).size, pairs.length, 'no two descriptions share a value');
  const machine = sources['order-of-operations'].steps.find((s) => s.id === 'undo-machine');
  // forwards: 5 -> ×3 -> +4 = 19; the solution undoes it in reverse order
  assert.equal(machine.widget.input * 3 + 4, 19);
  assert.deepEqual(machine.solution.moves, ['-4', '/3']);
  assert.equal((19 - 4) / 3, machine.widget.input);
  assert.equal(machine.check({ solved: true, done: true, moves: ['-4', '/3'] }), true);
  assert.match(machine.check({ solved: false, done: false, moves: ['-4'] }), /Keep going/);
  assert.match(machine.check({ solved: false, done: true, moves: ['/3', '-4'] }), /divided first/);
  assert.match(machine.check({ solved: false, done: true, moves: ['+4', '/3'] }), /repeats a step/);
  const safe = sources['order-of-operations'].steps.find((s) => s.id === 'any-order-check');
  for (const o of safe.options) {
    const m = /\$(.+?)\$ becomes \$(.+?)\$/.exec(o.text);
    assert.equal(valueOf(m[1]) === valueOf(m[2]), !!o.correct, o.text);
  }
});

/* ------------------------------------------------------------ lesson 3: below-zero */

test('below-zero: every generated sum, evaluated from its TeX', () => {
  const shapes = {};
  for (const id of ['moves-practice', 'two-signs', 'sign-rule']) {
    shapes[id] = new Set();
    eachVariant('below-zero', id, (step) => {
      const sum = displayMath(step.text);
      assert.equal(step.answer, valueOf(sum), sum);
      assert.ok(step.plain);
      for (const m of step.explain.matchAll(/\$([^$=]+)=([^$]+?)[.,]?\$/g)) {
        const sides = [m[1], ...m[2].split('=')].map(valueOf);
        for (const v of sides) assert.equal(v, sides[0], `explanation: ${m[0]}`);
      }
      shapes[id].add(plainMath(sum).replace(/\d+/g, 'n'));
    });
  }
  // every case the lesson teaches comes up: both starts, both directions, crossing zero or not
  assert.deepEqual([...shapes['moves-practice']].sort(), ['-n + n', '-n - n', 'n - n']);
  assert.deepEqual([...shapes['two-signs']].sort(), ['-n + (-n)', '-n - (-n)', 'n + (-n)', 'n - (-n)']);
  assert.deepEqual([...shapes['sign-rule']].sort(), ['(-n) * (-n)', '(-n) * n', '-n / (-n)', '-n / n', 'n * (-n)', 'n / (-n)']);
});

test('below-zero/moves-practice: the picture shows the start, and the landing place is on the line', () => {
  const crossing = { yes: 0, no: 0 };
  eachVariant('below-zero', 'moves-practice', (step) => {
    const start = Number(/^(-?\d+)/.exec(displayMath(step.text))[1]);
    const line = step.figure;
    assert.equal(line.type, 'number-line');
    assert.deepEqual(line.marks.map((m) => m.value), [start]);
    assert.ok(start >= line.min && start <= line.max && step.answer >= line.min && step.answer <= line.max, 'start and answer are on the line');
    assert.ok(line.alt.includes(start < 0 ? `minus ${-start}` : String(start)));
    crossing[Math.sign(start) * Math.sign(step.answer) < 0 ? 'yes' : 'no'] += 1;
  });
  assert.ok(crossing.yes > 50 && crossing.no > 50, 'some moves cross zero and some do not');
});

test('below-zero/sign-rule: divisions come out whole, and the sign follows the rule', () => {
  eachVariant('below-zero', 'sign-rule', (step) => {
    const nums = (displayMath(step.text).match(/-?\d+/g) || []).map(Number);
    assert.equal(nums.length, 2);
    const negatives = nums.filter((n) => n < 0).length;
    assert.ok(negatives >= 1, 'at least one number is negative');
    assert.equal(step.answer > 0, negatives === 2, 'two signs the same: positive; different: negative');
    assert.ok(step.explain.includes(negatives === 2 ? 'the same' : 'different'));
    assert.ok((step.wrong || []).some(([v]) => v === -step.answer), 'the answer with the wrong sign gets a message');
  });
});

test('below-zero/cold-snap: start, fall and rise read from the story', () => {
  eachVariant('below-zero', 'cold-snap', (step) => {
    const m = /is \$(-?\d+)\$ °C\. It \*\*falls (\d+) degrees every hour for (\d+) hours\*\*, then \*\*rises (\d+) degrees\*\*/.exec(step.text);
    assert.ok(m, 'the story has the expected numbers');
    const [start, fall, hours, rise] = m.slice(1).map(Number);
    assert.equal(step.answer, start - fall * hours + rise);
    assert.ok(start - fall * hours < 0, 'the night goes below zero');
    assert.ok(hours >= 2);
    assert.equal(step.unit, '°C');
    assert.ok(step.explain.includes(`$${hours} \\times (-${fall}) = -${fall * hours}.$`));
    assert.ok(step.explain.includes(`$${start - fall * hours} + ${rise} = ${step.answer}.$`));
  });
});

test('below-zero: the fixed answers', () => {
  const fixed = (id) => resolveStep(lessons['below-zero'].steps.find((s) => s.id === id), makeRng(1), id);
  // each line of these templates is "sum = [[answer]]"
  for (const id of ['two-signs-check', 'times-check', 'neg-neg-check']) {
    const step = fixed(id);
    const lines = step.template.split('\n').map((l) => l.trim()).filter(Boolean);
    assert.equal(lines.length, step.blanks.length);
    lines.forEach((line, i) => {
      const sides = /\$(.+?)=?\$/.exec(line)[1].split('=').map((s) => s.trim()).filter(Boolean).map(valueOf);
      for (const v of sides) assert.equal(v, step.blanks[i].numbers[0], line);
    });
  }
  const compare = fixed('compare');
  const lines = compare.template.split('\n').map((l) => l.trim()).filter(Boolean);
  lines.slice(0, 3).forEach((line, i) => {
    const [a, b] = (line.match(/-?\d+/g) || []).map(Number);
    assert.equal(compare.blanks[i].kind, 'select');
    assert.equal(compare.blanks[i].answer, a < b ? '<' : '>', line);
  });
  assert.equal(compare.blanks[3].numbers[0], Math.abs(-9));
  const night = sources['below-zero'].steps.find((s) => s.id === 'cold-night');
  assert.equal(night.widget.points[0].value - 7, night.solution.t);
  assert.equal(night.check(night.solution), true);
  for (let t = night.widget.min; t <= night.widget.max; t++) if (t !== -4) assert.equal(typeof night.check({ t }), 'string', `${t} gets a message`);
  const hook = sources['below-zero'].steps[0].options.filter((o) => o.correct);
  assert.equal(hook.length, 1);
  assert.equal(hook[0].text, '9,279 m');
  // the table of moves on the teaching screen
  for (const [sum, land] of [[3 - 8, -5], [-6 + 2, -4], [-4 + 9, 5], [-2 - 3, -5]]) assert.equal(sum, land);
});

/* ------------------------------------------------------------ lesson 10: powers-roots */

test('powers-roots/power-value: repeated multiplication, done here by a loop', () => {
  const seen = new Set();
  eachVariant('powers-roots', 'power-value', (step) => {
    const m = /^(\d+)\^\{(\d+)\}$/.exec(displayMath(step.text));
    assert.ok(m);
    const [base, power] = [Number(m[1]), Number(m[2])];
    let value = 1;
    for (let i = 0; i < power; i++) value *= base;
    assert.equal(step.answer, value);
    assert.ok(value <= 1000 && power >= 2, 'small enough to do by hand');
    assert.ok(step.wrong.some(([v]) => v === base * power), 'base times power gets a message');
    assert.ok(step.explain.includes(Array(power).fill(base).join(' \\times ')));
    seen.add(`${base}^${power}`);
  });
  assert.ok(seen.size >= 10);
});

test('powers-roots/sci-notation: the decimal point moved here by hand, with no floating point', () => {
  eachVariant('powers-roots', 'sci-notation', (step) => {
    const m = /\$(\d)(?:\.(\d))? \\times 10\^\{(\d+)\}\$/.exec(step.text);
    assert.ok(m, 'front number between 1 and 10, times a power of ten');
    const [, lead, tenth, power] = m;
    const digits = lead + (tenth || '');
    const zeros = Number(power) - (tenth ? 1 : 0);
    assert.ok(zeros >= 1);
    const value = Number(digits + '0'.repeat(zeros));
    assert.equal(step.answer, value);
    assert.equal(step.display, withCommas(value));
    // the ordinary number, however it is grouped; the question typed back is not an answer
    assert.ok(step.plain);
    for (const typed of [step.display, step.display.replace(/,/g, ' '), String(value)]) {
      assert.ok(isPlainNumber(typed) && parseNumber(typed) === value, `"${typed}" is accepted`);
    }
    assert.ok(!isPlainNumber(`${lead}${tenth ? `.${tenth}` : ''}*10^${power}`));
    assert.ok(step.explain.includes(tex(value)));
    assert.ok(step.wrong.some(([v]) => v === value * 10) && step.wrong.some(([v]) => v === value / 10), 'one place out, either way, gets a message');
  });
});

test('powers-roots/roots: an exact root, and a root trapped between two whole numbers', () => {
  eachVariant('powers-roots', 'roots', (step) => {
    const [exact, other] = Array.from(step.template.matchAll(/\\sqrt\{(\d+)\}/g), (m) => Number(m[1]));
    const [root, low, high] = step.blanks.map((b) => b.numbers[0]);
    assert.equal(root * root, exact);
    assert.ok(SQUARES.includes(exact), 'the first number is one of the listed perfect squares');
    assert.equal(high, low + 1);
    assert.ok(low * low < other && other < high * high, `${other} lies strictly between ${low}² and ${high}²`);
    assert.ok(!SQUARES.includes(other));
    assert.ok(high <= 10, 'both neighbours are in the list the learner was given');
    assert.ok(!step.text.includes(SQUARES.join(', ')));
    assert.ok(step.hints.some((h) => h.includes(SQUARES.join(', '))), 'the list is optional help');
    assert.ok(step.template.includes('smaller one first'));
  });
});

test('powers-roots/power-order: every sum, evaluated from its TeX', () => {
  const shapes = new Set();
  eachVariant('powers-roots', 'power-order', (step) => {
    assert.doesNotMatch(step.text, /brackets|powers and roots/i);
    const sum = displayMath(step.text);
    assert.equal(step.answer, valueOf(sum), sum);
    for (const m of step.explain.matchAll(/\$([^$=]+)=([^$=]+?)[.,]?\$/g)) assert.equal(valueOf(m[1]), valueOf(m[2]), `explanation: ${m[0]}`);
    for (const m of sum.matchAll(/\\sqrt\{(\d+)\}/g)) assert.ok(SQUARES.includes(Number(m[1])), 'roots are of perfect squares');
    shapes.add(plainMath(sum).replace(/\d+/g, 'n'));
  });
  assert.ok(shapes.size >= 5, `${shapes.size} kinds of sum`);
});

test('powers-roots: the fixed answers', () => {
  const fixed = (id) => resolveStep(lessons['powers-roots'].steps.find((s) => s.id === id), makeRng(1), id);
  assert.deepEqual(fixed('squares-check').blanks.map((b) => b.numbers[0]), [5 ** 2, 3 ** 3, 10 ** 2]);
  const ten = fixed('ten-check');
  assert.deepEqual(ten.blanks.slice(0, 3).map((b) => b.numbers[0]), [10 ** 4, String(1e6).length - 1, 12]);
  assert.equal(ten.blanks[3].answer, 'trillion');
  assert.equal(GROUPS[12 / 3], 'trillions');
  for (const [left, right] of sources['powers-roots'].steps.find((s) => s.id === 'small-match').pairs) {
    assert.ok(Math.abs(valueOf(/\$(.+)\$/.exec(left)[1]) - Number(right)) < 1e-12, `${left} = ${right}`);
  }
  const truth = {
    '$72{,}000 = 7.2 \\times 10^4$': Math.abs(7.2 * 10 ** 4 - 72000) < 1e-6, '$\\sqrt{36} = 6$': Math.sqrt(36) === 6, '$\\sqrt{16} = 8$': Math.sqrt(16) === 8, '$2^5 = 10$': 2 ** 5 === 10,
    '$10^0 = 0$': 10 ** 0 === 0, '$5 \\times 10^3 = 5{,}000$': 5 * 10 ** 3 === 5000,
    '$\\sqrt{50}$ is between 7 and 8': Math.sqrt(50) > 7 && Math.sqrt(50) < 8, '$10^{-2}$ is a negative number': 10 ** -2 < 0,
  };
  const sort = sources['powers-roots'].steps.find((s) => s.id === 'true-or-not');
  assert.equal(sort.items.length, Object.keys(truth).length);
  for (const item of sort.items) {
    const [text, bucket] = Array.isArray(item) ? item : [item.text, item.bucket];
    assert.ok(text in truth, `"${text}" is checked here`);
    const name = typeof bucket === 'number' ? sort.buckets[bucket] : bucket;
    assert.equal(name === 'True', truth[text], text);
  }
  const doubling = sources['powers-roots'].steps.find((s) => s.id === 'doubling');
  for (let n = 0; n <= 10; n++) assert.equal(doubling.check({ n, value: powerValue('double', n) }) === true, n === 10, `${n} doublings`);
  assert.equal(doubling.solution.n, 10);
  const between = sources['powers-roots'].steps.find((s) => s.id === 'between');
  for (let n = 1; n <= 10; n++) assert.equal(between.check({ n, ...squareFit(50, n) }) === true, n === 7, `side ${n}`);
  assert.equal(between.solution.n, Math.floor(Math.sqrt(between.widget.total)));
});

/* ------------------------------------------------------------ helpers and widget arithmetic */

test('helpers-whole', () => {
  assert.equal(tex(1234567), '1{,}234{,}567');
  assert.equal(tex(-4500), '-4{,}500');
  assert.equal(tex(12), '12');
  assert.equal(paren(-3), '(-3)');
  assert.equal(paren(3), '3');
  assert.deepEqual(groupsOf(3080000), [3, 80, 0]);
  assert.deepEqual(groupsOf(7), [7]);
  assert.deepEqual(groupsOf(12004012), [12, 4, 12]);
  assert.equal(written(-2, 3), '(-2) \\times (-2) \\times (-2)');
  assert.equal(written(5, 2), '5 \\times 5');
  for (const [v, u, r] of [[6372, 10, 6370], [6372, 100, 6400], [6372, 1000, 6000], [48500, 1000, 49000], [48499, 1000, 48000], [655, 10, 660], [61582000, 1e6, 62000000]]) assert.equal(roundTo(v, u), r);
  assert.deepEqual(ROUND_UNITS.map((u) => u.unit), [10, 100, 1000, 1000000]);
  for (const u of ROUND_UNITS) assert.equal(fromWords(`one ${u.name}`.replace('one ten', 'ten')), u.unit);
});

test('place-value: digits, worths and commas', () => {
  assert.equal(withCommas(0), '0');
  assert.equal(withCommas(999), '999');
  assert.equal(withCommas(1000), '1,000');
  assert.equal(withCommas(4250300), '4,250,300');
  assert.equal(withCommas(1e12), '1,000,000,000,000');
  assert.equal(withCommas(-4500), '−4,500');
  assert.deepEqual(digitsOf(2385, 4), [2, 3, 8, 5]);
  assert.deepEqual(digitsOf(60, 4), [0, 0, 6, 0]);
  assert.deepEqual(worths(4060, 4), [4000, 0, 60, 0]);
  for (const value of [0, 7, 2385, 4060, 99999, 4250300, 1000000000]) {
    const columns = Math.max(4, String(value).length);
    assert.equal(Number(digitsOf(value, columns).join('')), value);
    assert.equal(worths(value, columns).reduce((a, b) => a + b, 0), value, 'the worths add up to the number');
  }
  assert.equal(placeIndex('ones'), 0);
  assert.equal(placeIndex('hundreds'), 2);
  assert.equal(placeIndex('millions'), 6);
  assert.equal(placeIndex(3), 3);
  assert.equal(placeIndex(null), -1);
  assert.equal(placeIndex('no such place'), -1);
  assert.equal(PLACES[3], 'thousands');
  assert.deepEqual(GROUPS.slice(0, 5), ['ones', 'thousands', 'millions', 'billions', 'trillions']);
});

test('place-value: the name of a number, read back by the parser in this file', () => {
  const samples = { 0: 'zero', 13: 'thirteen', 40: 'forty', 85: 'eighty-five', 100: 'one hundred', 101: 'one hundred and one', 4060: 'four thousand and sixty', 3407: 'three thousand, four hundred and seven', 2050000: 'two million, fifty thousand', 1000000000: 'one billion' };
  for (const [value, name] of Object.entries(samples)) assert.equal(numberName(Number(value)), name);
  const rng = makeRng(2024);
  for (let i = 0; i < 4000; i++) {
    const value = i < 1200 ? i : rng.int(0, 10 ** rng.int(3, 12));
    assert.equal(fromWords(numberName(value)), value, `${value}: "${numberName(value)}"`);
  }
  for (const value of [999999999999, 1e12, 123456789012345]) assert.equal(fromWords(numberName(value)), value);
});

test('power-blocks: values, layouts and the line under the picture', () => {
  for (let n = 0; n <= 10; n++) {
    assert.equal(powerValue('square', n), n * n);
    assert.equal(powerValue('cube', n), n * n * n);
    let doubled = 1;
    for (let i = 0; i < n; i++) doubled += doubled;
    assert.equal(powerValue('double', n), doubled);
    const { rows, cols } = doubleLayout(n);
    assert.equal(rows * cols, doubled, 'the doubled tiles fill a rectangle exactly');
    assert.ok(cols === rows || cols === 2 * rows, 'each doubling widens or deepens the block in turn');
  }
  for (let n = 1; n <= 10; n++) {
    const fit = squareFit(50, n);
    assert.equal(fit.used + fit.left, 50, 'every tile is either laid or left over');
    assert.equal(fit.used + fit.missing, n * n, 'every place is either filled or empty');
    assert.equal(fit.exact, false);
    assert.ok(fit.left === 0 || fit.missing === 0);
  }
  assert.deepEqual(squareFit(50, 7), { used: 49, left: 1, missing: 0, exact: false });
  assert.deepEqual(squareFit(49, 7), { used: 49, left: 0, missing: 0, exact: true });
  assert.equal(squareFit(50, 8).missing, 14);
  assert.equal(powerLine('square', 4), '$4 \\times 4 = 4^2 = 16$');
  assert.equal(powerLine('cube', 4), '$4 \\times 4 \\times 4 = 4^3 = 64$');
  assert.equal(powerLine('double', 3, { power: false }), '$2 \\times 2 \\times 2 = 8$');
  assert.equal(powerLine('double', 10, { power: false, unit: 'tiles' }).endsWith('= 1{,}024$ tiles'), true);
  assert.ok(powerLine('double', 5).includes('2^{5} = 32'));
  assert.equal(powerLine('square', 7, { total: 50 }), '$7 \\times 7 = 49$: 1 of the 50 tiles is left over.');
  assert.ok(powerLine('square', 4, { total: 50 }).includes('34 of the 50 tiles are left over'));
  assert.ok(powerLine('square', 8, { total: 50 }).includes('14 short'));
  // every statement of the form "a × ... = b" in a line is true
  for (const mode of ['square', 'cube', 'double']) {
    for (let n = 1; n <= (mode === 'cube' ? 6 : 10); n++) {
      const line = powerLine(mode, n);
      const m = /\$(.+)\$/.exec(line)[1];
      if (m.includes('underbrace')) continue;
      const sides = m.split('=').map(valueOf);
      for (const v of sides) assert.equal(v, powerValue(mode, n), line);
    }
  }
});

test('the widgets offer examples for the gallery, and the lessons use only options the widgets know', () => {
  assert.ok(placeExamples.length >= 2 && powerExamples.length >= 3);
  for (const ex of [...placeExamples, ...powerExamples]) assert.ok(ex.title && ex.spec && ex.spec.type, 'each example has a title and a spec');
  const known = {
    'place-value': ['type', 'value', 'columns', 'labels', 'worth', 'name', 'highlight', 'static', 'alt', 'caption'],
    'power-blocks': ['type', 'mode', 'n', 'range', 'modes', 'total', 'power', 'label', 'unit', 'static', 'alt', 'caption'],
  };
  let used = 0;
  for (const id of LESSONS) {
    for (const step of sources[id].steps) {
      for (const spec of [step.figure, step.widget].filter(Boolean)) {
        if (!known[spec.type]) continue;
        used += 1;
        for (const key of Object.keys(spec)) assert.ok(known[spec.type].includes(key), `${id}/${step.id}: ${spec.type} has no option "${key}"`);
        if (step.figure === spec) assert.ok(spec.alt && spec.alt.length > 30, `${id}/${step.id}: the figure has a description`);
      }
    }
  }
  assert.ok(used >= 8, `${used} uses of the new widgets`);
});

test('every generated step of the four lessons was checked above', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated.sort(), [...GENERATED[id]].sort(), `${id}: GENERATED lists every generated step`);
    for (const stepId of generated) assert.ok(verified.has(`${id}/${stepId}`), `${id}/${stepId} has a test`);
  }
});
