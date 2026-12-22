/**
 * Number Sense, lessons 7 to 9 (Per Cent, Up and Down by Per Cent, Ratios and Rates):
 * independent checks of the generated problems, the fixed questions and the two widgets.
 *
 * Every generator is run with many seeds and its answer is re-derived here from the
 * *text the learner sees*, not from the generator's own variables. A slip in a generator
 * therefore shows up as a failing test instead of a wrong answer in a lesson.
 *
 *   node --test tests/number-sense-percent.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { parseNumber } from '../src/core/mathexpr.js';
import { describeFill, snapFill, fillAt, onSquare, examples as squareExamples } from '../src/widgets/hundred-square.js';
import { simplestRatio, shareOut, lineReading, spreadLabels, examples as tapeExamples } from '../src/widgets/ratio-tape.js';
import { n, price, tag, pc, exact, ratio, multiplier, BY_HEART, SHARE_WORDS } from '../content/courses/number-sense/helpers-percent.js';

const SEEDS = 300;
const LESSONS = ['percentages', 'percentage-change', 'ratios-rates'];
/** Every generated step of the three lessons. Each one is re-derived by a test below; the last test keeps this list complete. */
const GENERATED = {
  percentages: ['decimal-to-percent', 'percent-to-decimal', 'by-heart', 'one-in-n', 'build-percent', 'percent-of', 'swap', 'what-percent'],
  'percentage-change': ['rise-or-cut', 'multiplier', 'percent-change', 'there-and-back', 'undo', 'points', 'headline'],
  'ratios-rates': ['simplify-ratio', 'share', 'scale', 'unit-rate', 'better-buy', 'convert', 'mean'],
};
/** The steps that come back in spaced review. */
const REVIEW = {
  percentages: ['decimal-to-percent', 'one-in-n', 'percent-of', 'what-percent'],
  'percentage-change': ['multiplier', 'percent-change', 'undo', 'points', 'headline'],
  'ratios-rates': ['share', 'scale', 'unit-rate', 'convert', 'mean'],
};
const lessons = {};
const sources = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/number-sense/lessons/${id}.js`);
  sources[id] = mod.default;
  lessons[id] = normalizeLesson(mod.default, 'number-sense', id);
}

/** Run a step's generator with many seeds and hand each concrete step to `verify`. Returns how many different questions came out. */
function eachVariant(lessonId, stepId, verify) {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw, `${lessonId} has a step "${stepId}"`);
  assert.equal(typeof raw.gen, 'function', `${lessonId}/${stepId} is generated`);
  assert.ok(GENERATED[lessonId].includes(stepId), `${lessonId}/${stepId} is listed in GENERATED`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 13), stepId);
    seen.add(`${step.text}|${step.template || ''}|${(step.pairs || []).join(';')}`);
    try { verify(step); } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${step.text.replace(/\s+/g, ' ').trim()}`; throw err; }
  }
  assert.ok(seen.size >= 8, `${lessonId}/${stepId}: only ${seen.size} different questions in ${SEEDS} seeds`);
  return seen.size;
}
/** A step in the shape the player sees (blanks parsed, options normalised). */
const fixed = (lessonId, stepId, seed = 1) => {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw, `${lessonId} has a step "${stepId}"`);
  return resolveStep(raw, makeRng(seed), stepId);
};
const flat = (text) => text.replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------ reading the text */

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg || 'values differ'}: ${a} vs ${b}`);
/** "1,250" → 1250; "17.5" → 17.5 */
const value = (text) => Number(String(text).replace(/,/g, ''));
/** Every number in a piece of lesson text, in reading order: thousands separators removed, markup ignored. */
const nums = (text) => (text.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(value);
/** The pieces of text set in bold, in order. */
const bolds = (text) => Array.from(text.matchAll(/\*\*([^*]+)\*\*/g), (m) => m[1]);
/** The numbers in the bold pieces: what the question gives. */
const given = (text) => bolds(text).flatMap(nums);
/** "$0.07$" → 0.07; "$\frac{3}{4}$" → 0.75; "45%" → 45 */
function read(text) {
  const frac = /\\frac\{(\d+)\}\{(\d+)\}/.exec(text);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const found = nums(text);
  assert.equal(found.length, 1, `"${text}" holds one number`);
  return found[0];
}
const correctOption = (step) => { const right = step.options.filter((o) => o.correct); assert.equal(right.length, 1, 'exactly one correct option'); return right[0]; };
const blank = (step, i) => step.blanks[i].numbers[0];
const blanksOf = (step) => step.blanks.map((b) => { assert.ok(b.numeric, 'the blank takes a number'); return b.numbers[0]; });
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** At most `places` digits after the point: an answer that can be typed exactly. */
const typeable = (v, places = 3) => near(v * 10 ** places, Math.round(v * 10 ** places), `${v} has more than ${places} decimal places`);
/** The message the player would show for a wrong number: a listed wrong value first, then the feedback function. */
function messageFor(step, v) {
  const listed = step.wrong.find(([w]) => Math.abs(w - v) < 1e-9);
  if (listed) return listed[1];
  return typeof step.feedback === 'function' ? step.feedback(v) : null;
}
/** No listed "wrong" value may be the answer or an accepted form of it. */
function wrongAreWrong(step) {
  for (const [w, msg] of step.wrong) {
    assert.ok(Math.abs(w - step.answer) > 1e-9, `"wrong" lists the answer ${w}`);
    for (const a of step.accept || []) assert.ok(Math.abs(w - a) > 1e-9, `"wrong" lists the accepted answer ${w}`);
    assert.ok(msg && msg.length > 20, `the message for ${w} says something`);
  }
}

/* ------------------------------------------------------------- lesson 7: Per Cent */

test('percentages: a decimal as a percentage', () => {
  eachVariant('percentages', 'decimal-to-percent', (step) => {
    const [d] = given(step.text);
    assert.ok(d > 0 && d < 1, `${d} is a decimal between 0 and 1`);
    near(step.answer, d * 100, 'decimal × 100');
    assert.equal(step.unit, '%', 'the box shows the % sign, so "37" and "37%" both pass');
    wrongAreWrong(step);
    assert.ok(messageFor(step, d), 'typing the decimal back gets a message');
    assert.match(step.explain, new RegExp(`\\*\\*${String(step.answer).replace('.', '\\.')}%\\*\\*`), 'the explanation shows the answer');
  });
});

test('percentages: a percentage as a decimal', () => {
  eachVariant('percentages', 'percent-to-decimal', (step) => {
    const [p] = given(step.text);
    const right = correctOption(step);
    near(read(right.text), p / 100, 'percentage ÷ 100');
    const values = step.options.map((o) => read(o.text));
    assert.equal(new Set(values.map((v) => v.toFixed(6))).size, 4, 'four different decimals');
    for (const o of step.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `"${o.text}" says why it is wrong`);
    // the three named slips: ÷ 10, the bare number, ÷ 1000
    assert.deepEqual(values.slice(1).map((v) => v.toFixed(6)), [p / 10, p, p / 1000].map((v) => v.toFixed(6)));
  });
});

test('percentages: the facts worth knowing by heart', () => {
  for (const f of BY_HEART) {
    near(f.frac[0] / f.frac[1], f.decimal, 'fraction and decimal agree');
    near(f.decimal * 100, f.percent, 'decimal and percentage agree');
  }
  const table = flat(fixed('percentages', 'teach-fractions').text);
  for (const f of BY_HEART) assert.ok(table.includes(`| $\\frac{${f.frac[0]}}{${f.frac[1]}}$ | ${f.decimal} | ${f.percent}% |`), `the table on the teaching screen has the row for ${f.percent}%`);
  eachVariant('percentages', 'by-heart', (step) => {
    assert.equal(step.pairs.length, 4);
    for (const [left, right] of step.pairs) near(read(left) * 100, read(right), `${left} is ${right}`);
    assert.equal(new Set(step.pairs.map((p) => p[1])).size, 4, 'four different percentages');
    assert.ok(/^Match each (fraction|decimal) with its percentage\.$/.test(step.text));
    assert.equal(step.text.includes('decimal'), !step.pairs[0][0].includes('frac'), 'the question names what is on the left');
  });
});

test('percentages: "1 in N" and percentages, both ways', () => {
  const directions = new Set();
  eachVariant('percentages', 'one-in-n', (step) => {
    const oneIn = /\*\*1 in ([\d,]+)\*\*/.exec(step.text);
    if (oneIn) {
      const N = value(oneIn[1]);
      directions.add('to-percent');
      assert.match(step.text, /What percentage is that\?/);
      near(step.answer, 100 / N, '1 in N is 100 ÷ N per cent');
      assert.equal(step.unit, '%');
      assert.ok(!step.prefix, 'no prefix before a percentage');
      if (N * N !== 100) assert.ok(messageFor(step, N).includes('divide 100 by'), 'answering N% gets the "1 in N is not N%" message');
    } else {
      const [p] = given(step.text);
      directions.add('to-one-in');
      assert.match(step.text, /That is 1 in how many\?/);
      near(step.answer, 100 / p, 'p% is 1 in 100 ÷ p');
      assert.ok(Number.isInteger(step.answer), '"1 in N" with a whole N');
      assert.equal(step.prefix, '1 in');
      assert.ok(!step.unit, 'no % sign after "1 in N"');
    }
    typeable(step.answer, 1);
    wrongAreWrong(step);
    assert.ok(!/\b1 in 2\b[^0-9,]/.test(step.text), 'no story about a half of everything failing');
  });
  assert.equal(directions.size, 2, 'both directions are asked');
});

test('percentages: building a percentage from 10%, 5% and 1%', () => {
  const shapes = new Set();
  eachVariant('percentages', 'build-percent', (step) => {
    const g = given(step.text);
    const p = value(/\*\*(\d+)%\*\*/.exec(step.text)[1]);
    const N = g.find((v) => v !== p) ?? p;
    assert.deepEqual(g.slice().sort((a, b) => a - b), [p, N].sort((a, b) => a - b), 'the question gives one percentage and one amount');
    const got = blanksOf(step);
    const template = flat(step.template);
    assert.ok(template.startsWith(`10% of ${n(N)} is [[`), 'the first line asks for 10%');
    near(got[0], N / 10, '10% of the amount');
    near(got[got.length - 1], (N * p) / 100, 'the percentage of the amount');
    if (template.includes('5% is half of that')) { shapes.add('five'); assert.equal(got.length, 3); near(got[1], N / 20, '5% of the amount'); assert.equal(p % 10, 5); }
    else if (template.includes(`1% of ${n(N)} is`)) { shapes.add('ones'); assert.equal(got.length, 3); near(got[1], N / 100, '1% of the amount'); assert.ok(p % 10 !== 0); }
    else { shapes.add('tens'); assert.equal(got.length, 2); assert.equal(p % 10, 0); assert.ok(template.includes(`${p}% is ${p / 10} lots of 10%`)); }
    for (const v of got) assert.ok(Number.isInteger(v), `${v} is a whole number: no decimals to type in a first exercise`);
    assert.ok(p < 100, 'a part of the whole');
    assert.ok(step.explain.includes(`**${n((N * p) / 100)}**`), 'the explanation ends on the answer');
  });
  assert.deepEqual([...shapes].sort(), ['five', 'ones', 'tens']);
});

test('percentages: a percentage of an amount', () => {
  eachVariant('percentages', 'percent-of', (step) => {
    const [p, N] = given(step.text);
    assert.match(step.text, new RegExp(`\\*\\*${p}%`), 'the first bold number is the percentage');
    near(step.answer, (p * N) / 100, 'p% of N');
    typeable(step.answer, 2);
    wrongAreWrong(step);
    assert.ok(messageFor(step, p * N), 'multiplying by the bare percentage gets a message');
    assert.ok(step.explain.includes(`**${n(step.answer)}**`), 'the explanation ends on the answer');
    // the built-up sum in the explanation really adds up to the answer
    const sum = /so \d+% is ([^=]+) = \*\*/.exec(step.explain);
    assert.ok(sum, 'the explanation builds the answer up from 10% and 1%');
    const total = sum[1].split('+').reduce((t, term) => t + term.split('×').map(value).reduce((a, b) => a * b, 1), 0);
    near(total, step.answer, `"${sum[1].trim()}" adds up to the answer`);
    // the hint builds a percentage that ends in 5 from 10% and half of that, always in whole numbers
    const half = /10% of [\d,]+ is ([\d,.]*\d) and 5% is half of that, ([\d,.]*\d)\.$/.exec(step.hints[0]);
    assert.equal(!!half, p % 10 === 5, 'the hint uses 5% exactly when it helps');
    if (half) assert.deepEqual([read(half[1]), read(half[2])], [N / 10, N / 20]);
    if (half) assert.ok(Number.isInteger(N / 20), 'half of 10% is a whole number');
    if (/service charge|interest/.test(step.text)) assert.ok(p < 10, 'a believable service charge or interest rate');
  });
});

test('percentages: the swap makes an awkward percentage easy', () => {
  eachVariant('percentages', 'swap', (step) => {
    const [a, b] = nums(/what is (\d+)% of (\d+)\?/.exec(step.text)[0]);
    near(step.answer, (a * b) / 100, 'a% of b');
    assert.ok(SHARE_WORDS[b], `${b}% is a share with a name`);
    assert.ok(Number.isInteger(step.answer), `${SHARE_WORDS[b]} of ${a} is a whole number`);
    assert.ok(!SHARE_WORDS[a] && a !== 100, 'the percentage as written is the awkward one');
    assert.ok(step.explain.includes(`${SHARE_WORDS[b]} of ${a} is **${n(step.answer)}**`));
  });
  near(0.08 * 25, 2, '8% of 25');
  near(0.25 * 8, 2, '25% of 8');
  assert.equal(correctOption(fixed('percentages', 'hook')).text, 'They are the same');
});

test('percentages: one amount as a percentage of another, also over 100%', () => {
  let over = 0;
  eachVariant('percentages', 'what-percent', (step) => {
    const g = given(step.text.split('\n\n')[0]);
    assert.equal(g.length, 2, 'two amounts are given');
    const isOver = /what percentage of (last Saturday's|March's)\?/.test(step.text);
    const [part, whole] = isOver ? [g[1], g[0]] : g;
    near(step.answer, (part / whole) * 100, 'part ÷ whole × 100');
    assert.ok(Number.isInteger(step.answer), 'a whole percentage');
    assert.equal(step.unit, '%');
    if (isOver) { over++; assert.ok(step.answer > 100, 'the later amount is the bigger one'); assert.ok(messageFor(step, step.answer - 100), 'the rise alone gets a message'); }
    else assert.ok(step.answer < 100 && step.answer !== 50, 'a part of the whole, and not the half that reads the same both ways');
    wrongAreWrong(step);
    const upsideDown = (whole / part) * 100;
    if (Math.abs(upsideDown - step.answer) > 1) assert.match(messageFor(step, upsideDown) || '', /divide/, 'dividing the wrong way round gets a message');
    assert.match(messageFor(step, step.answer / 100) || '', /decimal/, 'the decimal gets a message');
    assert.equal(messageFor(step, step.answer + 7), null, 'an unrelated wrong number gets no special message');
    // the way without a calculator: every sum in it is right, and it ends on the answer
    const byHand = step.explain.split('By hand: ')[1];
    assert.ok(byHand, 'the explanation shows how to do it by hand');
    if (step.answer === 10 && ![20, 25, 50].includes(whole)) assert.match(byHand, new RegExp(`^10% of [\\d,]+ is ${n(part)}\\.$`), 'a tenth needs no more than one step');
    else assert.match(byHand, new RegExp(`(^|\\D)${step.answer}%\\.$`), 'and that way ends on the answer');
    const tenth = /10% of ([\d,]+) is ([\d,.]*\d)/.exec(byHand);
    const times = [...byHand.matchAll(/([\d,]+) × (\d+) = (\d+)/g)];
    assert.ok(tenth || times.length === 2 || /is twice/.test(byHand), 'by tens of per cent, by renaming with 100, or by doubling');
    if (tenth) assert.deepEqual([read(tenth[1]), read(tenth[2]) * 10], [whole, whole]);
    for (const t of times) assert.equal(read(t[1]) * Number(t[2]), Number(t[3]));
    assert.ok(!/\d\.\d/.test(byHand), 'whole numbers only');
  });
  assert.ok(over > SEEDS * 0.15, `percentages over 100% come up often enough (${over})`);
});

test('percentages: fixed questions and worked examples', () => {
  const text = (id) => flat(fixed('percentages', id).text);
  assert.match(text('meaning'), /37 of them are filled/);
  assert.equal(fixed('percentages', 'meaning').figures[0].value, 37);
  assert.match(text('teach-decimal'), /\| 0\.07 \| 7% \| \| 0\.7 \| 70% \| \| 0\.125 \| 12\.5% \|/);
  near(11 / 20, 0.55); near(3 / 8, 0.375); assert.match(text('teach-fractions'), /\\frac\{55\}\{100\} = 55\\%.*3 \\div 8 = 0\.375 = 37\.5\\%/);
  near(100 / 20, 5); near(100 / 2, 50); near(100 / 200, 0.5); near(100 / 1000, 0.1);
  assert.match(text('teach-one-in'), /1 ÷ 20 = 0\.05, which is 5%.*1 in 200 is 0\.5%.*1 in 1,000 is only 0\.1%/);
  assert.equal(fixed('percentages', 'teach-one-in').figures[0].value, 5);
  near(3 * 8 + 4, 0.35 * 80); assert.match(text('teach-build'), /30% is three of those: 24\. 5% is half of 10%: 4\. So 35% is 24 \+ 4 = \*\*28\*\*/);
  assert.equal(fixed('percentages', 'teach-build').figures[0].whole, 80);
  near(0.35 * 80, 28); near(0.07 * 250, 17.5);
  assert.match(text('teach-multiply'), /0\.35 \\times 80 = 28.*0\.07 \\times 250 = 17\.5/);
  near(30 / 120, 0.25); near(150 / 120, 1.25);
  assert.match(text('teach-what-percent'), /30 \\div 120 = 0\.25 = 25\\%.*10% of 120 is 12, so 20% is 24.*extra 30 is 25%.*\*\*125%\*\*/);
  assert.equal(fixed('percentages', 'teach-what-percent').figures[0].value, 125);

  const sort = fixed('percentages', 'sort-half');
  for (const item of sort.items) {
    const v = item.text.includes('%') ? read(item.text) / 100 : read(item.text);
    assert.equal(item.bucket, v < 0.5 ? 0 : v === 0.5 ? 1 : 2, `${item.text} is in the right bucket`);
  }
  assert.ok([0, 1, 2].every((b) => sort.items.some((item) => item.bucket === b)), 'every bucket is used');
});

test('percentages: the hundred square accepts 35 filled squares and nothing else', () => {
  const step = fixed('percentages', 'fill-35');
  for (let filled = 0; filled <= 100; filled++) {
    const verdict = step.check(describeFill(filled));
    if (filled === 35) assert.equal(verdict, true);
    else assert.ok(typeof verdict === 'string' && verdict.length > 20, `${filled} squares: a message, not a bare "wrong"`);
  }
  assert.equal(step.check(describeFill(step.solution.filled)), true, 'the solution passes');
  assert.match(step.check(describeFill(53)), /53 squares/);
  assert.match(step.check(describeFill(40)), /too many/);
  assert.match(step.check(describeFill(30)), /too few/);
});

/* --------------------------------------------- lesson 8: Up and Down by Per Cent */

test('percentage-change: a rise or a cut, the long way', () => {
  eachVariant('percentage-change', 'rise-or-cut', (step) => {
    const [N, p] = given(step.text);
    const up = /goes up by/.test(step.text);
    assert.equal(up, !/is cut by/.test(step.text), 'the text says which way');
    near(step.answer, up ? N + (N * p) / 100 : N - (N * p) / 100, 'old ± p% of old');
    assert.ok(Number.isInteger(step.answer) && step.answer > 0);
    wrongAreWrong(step);
    assert.ok(messageFor(step, (N * p) / 100), 'the change alone gets a message');
    assert.ok(messageFor(step, up ? N - (N * p) / 100 : N + (N * p) / 100), 'the change in the wrong direction gets a message');
  });
});

test('percentage-change: the multiplier of a rise or a cut', () => {
  eachVariant('percentage-change', 'multiplier', (step) => {
    const m = /\*\*(raise|cut) it by (\d+)%\*\*/.exec(step.text);
    assert.ok(m, 'the question names the change');
    const p = Number(m[2]);
    const up = m[1] === 'raise';
    near(step.answer, up ? 1 + p / 100 : 1 - p / 100, '1 ± p/100');
    near(step.answer, multiplier(up ? p : -p));
    assert.ok(step.answer > 0, 'a cut of less than 100%');
    assert.equal(step.prefix, '×');
    assert.ok(!step.unit, 'no unit: "107%" is read as 1.07, a fair answer');
    near(parseNumber(`${up ? 100 + p : 100 - p}%`), step.answer, 'the percentage form is the same number');
    wrongAreWrong(step);
    for (const slip of [p, up ? 100 + p : 100 - p, up ? 1 - p / 100 : 1 + p / 100]) assert.ok(messageFor(step, slip), `the slip ${slip} gets a message`);
    if (Math.abs(p / 100 - step.answer) > 1e-9) assert.ok(messageFor(step, p / 100), 'the change alone gets a message');
    if (p < 10) assert.match(messageFor(step, up ? 1 + p / 10 : 1 - p / 10), new RegExp(`change of ${p * 10}%`), '1.7 for "up 7%" gets its own message');
    assert.match(step.text, /Give it as a decimal/);
  });
});

test('percentage-change: the change as a percentage of the old amount', () => {
  let falls = 0;
  eachVariant('percentage-change', 'percent-change', (step) => {
    const [old, next] = given(step.text.split('\n\n')[0]);
    const up = /did it rise\?/.test(step.text);
    assert.equal(up, next > old, 'the question asks for a rise exactly when the amount goes up');
    assert.ok(up || /did it fall\?/.test(step.text));
    near(step.answer, (Math.abs(next - old) / old) * 100, 'change ÷ old × 100');
    assert.ok(Number.isInteger(step.answer) && step.answer > 0);
    assert.equal(step.unit, '%');
    if (up) assert.deepEqual(step.accept, []);
    else { falls++; assert.deepEqual(step.accept, [-step.answer], 'a fall typed with a minus sign passes too'); }
    wrongAreWrong(step);
    const againstNew = (Math.abs(next - old) / next) * 100;
    if (!step.wrong.some(([w]) => Math.abs(w - againstNew) < 0.6)) assert.match(messageFor(step, Number(againstNew.toFixed(1))) || '', /against the new amount/, 'dividing by the new amount gets a message');
    assert.equal(messageFor(step, step.answer + 3.3), null);
    // the way without a calculator: every sum in it is right, in whole numbers, and it ends on the answer
    const change = Math.abs(next - old);
    const byHand = /By hand: (.+)\. The change is divided by the old amount/.exec(step.explain)?.[1];
    assert.ok(byHand, 'the explanation shows how to do it by hand');
    if (step.answer === 10 && ![20, 25, 50].includes(old)) assert.equal(byHand, `10% of ${n(old)} is ${n(change)}`);
    else assert.match(byHand, new RegExp(`(^|\\D)${step.answer}%$`), 'and that way ends on the answer');
    const tenth = /10% of ([\d,]+) is ([\d,.]*\d)/.exec(byHand);
    const times = [...byHand.matchAll(/([\d,]+) × (\d+) = (\d+)/g)];
    assert.ok(tenth || times.length === 2 || /is all of/.test(byHand), 'by tens of per cent, by renaming with 100, or at a glance');
    if (tenth) assert.deepEqual([value(tenth[1]), value(tenth[2]) * 10], [old, old]);
    for (const t of times) assert.equal(value(t[1]) * Number(t[2]), Number(t[3]));
    assert.ok(!/\d\.\d/.test(byHand), 'whole numbers only');
    assert.ok(step.hints[1].startsWith(`Compare the change, ${n(change)}, with the old amount, ${n(old)}. `));
    assert.ok(next > 0);
    if (/price|cost/.test(step.text)) assert.ok(step.answer <= 40, 'a price does not move by more than 40% in these stories');
  });
  assert.ok(falls > SEEDS * 0.3);
  near((10 / 50) * 100, 20); assert.ok(Math.abs((10 / 60) * 100 - 16.7) < 0.05);
  assert.match(flat(fixed('percentage-change', 'teach-change').text), /10 \\div 50 = 0\.2 = 20\\%.*10 \\div 60 = 0\.1666…\$, a cut of about 16\.7%/);
});

test('percentage-change: two changes in a row multiply', () => {
  const kinds = new Set();
  eachVariant('percentage-change', 'there-and-back', (step) => {
    const [S] = given(step.text);
    const moves = Array.from(step.text.matchAll(/(rises|falls) by \*\*(\d+)%\*\*/g), (m) => (m[1] === 'rises' ? 1 : -1) * Number(m[2]));
    assert.equal(moves.length, 2, 'two changes');
    kinds.add(moves.map((v) => Math.sign(v)).join(','));
    const mid = S * (1 + moves[0] / 100);
    near(step.answer, mid * (1 + moves[1] / 100), 'one change after the other');
    typeable(step.answer, 0);
    wrongAreWrong(step);
    assert.ok(messageFor(step, mid), 'stopping after the first change gets a message');
    const naive = S * (1 + (moves[0] + moves[1]) / 100);
    assert.ok(Math.abs(naive - step.answer) > 1e-9, 'adding the percentages gives a different number');
    assert.ok(messageFor(step, naive), 'adding the percentages gets a message');
    assert.equal(/again|as well/.test(step.text), moves[0] === moves[1], '"again" is said only when the change repeats');
  });
  assert.deepEqual([...kinds].sort(), ['-1,-1', '-1,1', '1,-1', '1,1']);
  near(100 * 1.1 * 0.9, 99); near(1.1 * 0.9, 0.99); near(1.1 * 1.1, 1.21); near(0.8 * 1.2, 0.96);
  assert.match(flat(fixed('percentage-change', 'teach-repeated').text), /1\.1 \\times 0\.9 = 0\.99.*1\.1 \\times 1\.1 = 1\.21/);
  assert.match(flat(fixed('percentage-change', 'reflect').model), /0\.8 × 1\.2 = 0\.96\. The price ends 4% below/);
  assert.equal(correctOption(fixed('percentage-change', 'hook')).text, 'A little less than 100');
});

test('percentage-change: undoing a change', () => {
  eachVariant('percentage-change', 'undo', (step) => {
    const m = /After a \*\*(rise|cut) of (\d+)%\*\*, a [a-z ]+ costs \*\*([\d,.]+)\*\*/.exec(step.text);
    assert.ok(m, 'the question has the expected shape');
    const p = Number(m[2]);
    const up = m[1] === 'rise';
    const next = value(m[3]);
    const factor = up ? 1 + p / 100 : 1 - p / 100;
    near(step.answer * factor, next, 'the old price, changed, gives the price in the question');
    assert.ok(Number.isInteger(step.answer), 'a whole old price');
    wrongAreWrong(step);
    const tempting = up ? next * (1 - p / 100) : next * (1 + p / 100);
    assert.ok(Math.abs(tempting - step.answer) > 1e-6, 'reversing the percentage on the new price gives a different number');
    assert.match(messageFor(step, tempting), /Divide by the multiplier/, 'the tempting answer gets its message');
    // the "by hand" route in the explanation
    const hand = /By hand: (.+?)\. Check:/.exec(step.explain);
    assert.ok(hand, 'the explanation also goes by hand');
    assert.ok(hand[1].startsWith(`${n(next)} is ${up ? 100 + p : 100 - p}% of the old price`), hand[1]);
    assert.ok(hand[1].endsWith(n(step.answer)), 'and ends on the old price');
    for (const sum of hand[1].matchAll(/([\d,.]+) (÷|×) ([\d,.]+) = ([\d,.]+)/g)) {
      const [a, b, c] = [value(sum[1]), value(sum[3]), value(sum[4])];
      near(sum[2] === '÷' ? a / b : a * b, c, `"${sum[0]}"`);
    }
    // the last hint starts on that route: dividing by a small whole number gives a whole number
    const hint = step.hints[step.hints.length - 1];
    assert.ok(hint.startsWith(`${n(next)} is ${up ? 100 + p : 100 - p}% of the old price`), hint);
    const share = /([\d,.]+) ÷ (\d+)\. What/.exec(hint);
    assert.ok(share || /a half\. What is the whole\?|a quarter\. What are four quarters\?/.test(hint), hint);
    if (share) assert.ok(value(share[1]) === next && Number(share[2]) <= 12 && Number.isInteger(next / Number(share[2])), hint);
  });
  near(64 / 0.8, 80); near(0.2 * 64, 12.8); near(64 + 12.8, 76.8);
  assert.match(flat(fixed('percentage-change', 'teach-undo').text), /20% of 64 is 12\.80, which gives 76\.80.*64 \\div 0\.8 = 80.*64 \\div 8 = 8/);
  const trap = fixed('percentage-change', 'undo-trap');
  near(Number(correctOption(trap).text) * 1.25, 50, 'the right option, raised by 25%, gives 50');
  near(50 * 0.75, 37.5); near(50 * 1.25, 62.5);
  near(50 / 5, 40 / 4, 'one of the five quarters in the hint'); assert.match(trap.hints[1], /125% of the old price, which is five quarters of it/);
  for (const o of trap.options) if (!o.correct) assert.ok(o.why && Math.abs(Number(o.text) * 1.25 - 50) > 1, `${o.text} is wrong and says why`);
});

test('percentage-change: percentage points and per cent', () => {
  eachVariant('percentage-change', 'points', (step) => {
    const [a, b] = given(step.text.split('\n\n')[0]);
    assert.ok(b > a, 'a rise');
    const [points, percent] = blanksOf(step);
    near(points, b - a, 'the plain difference');
    near(percent, ((b - a) / a) * 100, 'the change against the old figure');
    assert.ok(Number.isInteger(percent), 'a whole percentage');
    assert.ok(points !== percent, 'the two answers differ, so the distinction matters');
    const template = flat(step.template);
    assert.match(template, /^The rise is \[\[\d+\]\] percentage points\. Measured against the old figure, it is a rise of \[\[\d+\]\] per cent\.$/);
    if (/interest rate/.test(step.text)) assert.ok(b <= 10, 'a believable interest rate');
  });
  near(5 - 4, 1); near((1 / 4) * 100, 25);
  const teach = fixed('percentage-change', 'teach-points');
  assert.match(flat(teach.text), /5 − 4 = 1.*1 ÷ 4 = 0\.25/);
  assert.equal(teach.figures[0].value, 4); assert.equal(teach.figures[0].extra, 1);
});

test('percentage-change: a relative change turned into people', () => {
  const FACTOR = { 'doubles the risk': 2, 'raises the risk by 50%': 1.5, 'cuts the risk by 50%': 0.5, 'cuts the risk by 25%': 0.75 };
  const phrases = new Set();
  eachVariant('percentage-change', 'headline', (step) => {
    // "A new vaccine **cuts the risk** of a rare illness **by 50%**."
    const m = /"[A-Z][a-z ]+ \*\*((?:doubles|raises|cuts) the risk)\*\* of a (rare|common) (?:illness|infection)(?: \*\*(by \d+%)\*\*)?\."/.exec(step.text);
    assert.ok(m, 'the headline reads as a sentence');
    const phrase = m[3] ? `${m[1]} ${m[3]}` : m[1];
    assert.ok(FACTOR[phrase], 'the headline uses a known phrase');
    phrases.add(phrase);
    const factor = FACTOR[phrase];
    const [, base, N] = /\*\*(\d+) in every ([\d,]+)\*\*/.exec(step.text).map(value);
    assert.equal(m[2] === 'rare', base / N < 0.01, 'only a risk under 1 in 100 is called rare');
    const withIt = base * factor;
    assert.ok(Number.isInteger(withIt), 'a whole number of people with it');
    near(step.answer, Math.abs(withIt - base), 'the absolute change');
    assert.ok(step.answer >= 1 && Number.isInteger(step.answer));
    const up = factor > 1;
    assert.match(step.text, new RegExp(`how many ${up ? 'more' : 'fewer'} people in every ${n(N)} are affected\\?`));
    assert.equal(step.unit, `${up ? 'more' : 'fewer'} in every ${n(N)}`);
    assert.ok(step.text.startsWith('An invented headline'), 'nobody takes the headline for a real finding');
    wrongAreWrong(step);
    const percent = Math.abs(factor - 1) * 100;
    assert.ok(messageFor(step, (N * percent) / 100), 'the percentage of everybody gets a message');
    if (Math.abs(withIt - step.answer) > 1e-9) assert.ok(messageFor(step, withIt), 'the new count gets a message');
    // the explanation: from x% to y%, a difference of z percentage points
    const e = /absolute change is ([\d.]+) percentage points? \(from ([\d.]+)% to ([\d.]+)%\)/.exec(step.explain);
    assert.ok(e, 'the explanation gives the change in percentage points');
    near(Number(e[2]), (base / N) * 100, 'the old risk as a percentage');
    near(Number(e[3]), (withIt / N) * 100, 'the new risk as a percentage');
    near(Number(e[1]), Math.abs(Number(e[3]) - Number(e[2])), 'the difference in points');
    assert.ok(step.explain.includes(`${up ? 'up' : 'down'} ${percent}%`), 'and the relative change');
  });
  assert.equal(phrases.size, 4, 'all four phrases come up');
  const teach = fixed('percentage-change', 'teach-relative');
  const fig = teach.figures[0];
  assert.deepEqual([fig.type, fig.n, fig.base, fig.rr], ['risk-array', 1000, 1, 2], 'the picture shows 1 in 1,000 becoming 2 in 1,000');
  near((1 / 1000) * 100, 0.1); near((2 / 1000) * 100, 0.2);
  assert.match(flat(teach.text), /from 1 in 1,000 to 2 in 1,000.*up 100%.*from 0\.1% to 0\.2%, a rise of 0\.1 percentage points/);
});

test('percentage-change: fixed teaching examples', () => {
  const text = (id) => flat(fixed('percentage-change', id).text);
  near(80 * 0.2, 16); assert.match(text('teach-long-way'), /80 \+ 16 = \*\*96\*\*.*80 − 16 = \*\*64\*\*/);
  assert.deepEqual(fixed('percentage-change', 'teach-long-way').figures[0].pair, [100, 80]);
  near(lineReading([100, 80], 120).top, 96); near(lineReading([100, 80], 80).top, 64);
  near(850 * 1.04, 884); assert.match(text('teach-multiplier'), /850 \\times 1\.04 = 884\$\. That is the old 850 and 4% of it, 34, in one go/); near(850 * 0.04, 34);
  for (const [change, have, by] of [['up 20%', 120, 1.2], ['up 7%', 107, 1.07], ['up 100%', 200, 2], ['down 20%', 80, 0.8], ['down 5%', 95, 0.95]]) {
    assert.ok(text('teach-multiplier').includes(`| ${change} | ${have}% | ${by} |`), `the table row for ${change}`);
    const p = Number(change.replace(/\D/g, '')) * (change.startsWith('up') ? 1 : -1);
    near(multiplier(p), by); near(100 + p, have);
  }
});

test('percentage-change: the double line accepts 70% and nothing else', () => {
  const step = fixed('percentage-change', 'what-is-left');
  const w = step.widget;
  assert.deepEqual(w.pair, [100, 200]);
  assert.equal(w.hide, 'top', 'the price is not given away');
  for (let v = w.min; v <= w.max; v += w.step) {
    const verdict = step.check(lineReading(w.pair, v));
    if (v === 70) assert.equal(verdict, true);
    else assert.ok(verdict === false || (typeof verdict === 'string' && verdict.length > 20), `${v}%: wrong`);
  }
  for (const v of [30, 130, 100]) assert.equal(typeof step.check(lineReading(w.pair, v)), 'string', `${v}% gets its own message`);
  assert.equal(step.check(lineReading(w.pair, step.solution.value)), true, 'the solution passes');
  near(lineReading(w.pair, 70).top, 140); near(lineReading(w.pair, 70).factor, 0.7);
  assert.match(flat(step.explain), /0\.7 \\times 200 = 140/);
});

/* ------------------------------------------------- lesson 9: Ratios and Rates */

test('ratios-rates: a ratio in its simplest form', () => {
  eachVariant('ratios-rates', 'simplify-ratio', (step) => {
    const [A, B] = given(step.text.split('\n\n')[0]);
    const [a, b] = blanksOf(step);
    assert.equal(a * B, b * A, 'the same ratio');
    assert.equal(gcd(a, b), 1, 'in simplest form');
    assert.ok(A > a, 'there is something to simplify');
    assert.deepEqual(simplestRatio([A, B]), [a, b], 'the widget agrees');
    assert.match(flat(step.template), /^[a-z]+ : [a-z]+ = \[\[\d+\]\] : \[\[\d+\]\]$/, 'two number boxes around a printed colon');
    // the words of the template come in the order of the numbers in the story
    const [first, second] = flat(step.template).split(' = ')[0].split(' : ');
    const story = step.text.toLowerCase();
    const at = (word) => story.indexOf(word === 'wins' ? 'wins' : word === 'losses' ? 'loses' : word);
    assert.ok(at(first) >= 0 && at(second) > at(first), `"${first}" comes before "${second}" in the story`);
    const k = A / a;
    assert.ok(step.explain.includes(`${A} ÷ ${k} = ${a} and ${B} ÷ ${k} = ${b}`));
  });
  assert.deepEqual(simplestRatio([12, 18]), [2, 3]);
  assert.match(flat(fixed('ratios-rates', 'teach-simplify').text), /12 : 18\. Both numbers divide by 6, giving \*\*2 : 3\*\*.*6 : 9/);
  const figs = fixed('ratios-rates', 'teach-simplify').figures;
  assert.deepEqual(figs.map((f) => simplestRatio(f.parts.map((p) => p.n))), [[2, 3], [2, 3]], 'the two tapes show the same ratio');
});

test('ratios-rates: sharing in a ratio', () => {
  eachVariant('ratios-rates', 'share', (step) => {
    const story = step.text.split('\n\n')[0];
    const [, a, b] = /\*\*(\d+)\u00a0:\u00a0(\d+)\*\*/.exec(story).map(Number);   // the ratio does not break across two lines
    const others = bolds(story).filter((t) => !t.includes(':')).flatMap(nums);
    assert.equal(others.length, 1, 'one amount to share');
    const N = others[0];
    const [one, first, second] = blanksOf(step);
    near(one * (a + b), N, 'one part × the number of parts is the whole');
    near(first, a * one); near(second, b * one); near(first + second, N, 'the shares use up the whole');
    const out = shareOut([a, b], N);
    assert.deepEqual([out.one, ...out.amounts], [one, first, second], 'the widget agrees');
    assert.ok(Number.isInteger(one));
    assert.equal(gcd(a, b), 1, 'the ratio is given in simplest form');
    const template = flat(step.template);
    assert.match(template, /^One part is \[\[\d+\]\]( litres| kg)?\. (Mia gets|Blue:|Cement:) \[\[\d+\]\]( litres| kg)?\. (Noor gets|Yellow:|Sand:) \[\[\d+\]\]( litres| kg)?\.$/, 'units are printed after the boxes, not typed');
    // first name in the story takes the first number of the ratio
    const names = /^One part.*?\. (\w+)[ :].*?\. (\w+)[ :]/.exec(template).slice(1).map((w) => w.toLowerCase());
    assert.ok(story.toLowerCase().indexOf(names[0]) < story.toLowerCase().indexOf(names[1]), 'the shares are asked in the order of the ratio');
  });
  assert.deepEqual(shareOut([3, 5], 400), { sum: 8, one: 50, amounts: [150, 250] });
  const teach = fixed('ratios-rates', 'teach-share');
  assert.match(flat(teach.text), /3 \+ 5 = 8 parts.*400 ÷ 8 = 50.*3 × 50 = \*\*150\*\*.*5 × 50 = \*\*250\*\*.*150 \+ 250 = 400/);
  const fig = teach.figures[0];
  assert.deepEqual([fig.parts.map((p) => p.n), fig.total], [[3, 5], 400]);
  const [lo, hi, by] = fig.totalRange;
  for (let total = lo; total <= hi; total += by) assert.ok(Number.isInteger(shareOut([3, 5], total).one), `sharing ${total} gives a whole part`);
});

test('ratios-rates: scaling through one', () => {
  const kinds = new Set();
  eachVariant('ratios-rates', 'scale', (step) => {
    const g = given(step.text);
    let from; let amount; let to;
    if (/recipe/.test(step.text)) { kinds.add('recipe'); [from, amount] = g; to = value(/for (\d+) people\?/.exec(step.text)[1]); assert.ok(['g', 'ml'].includes(step.unit)); assert.ok(step.text.includes(`${n(amount)} ${step.unit}**`)); }
    else if (/map/.test(step.text)) { kinds.add('map'); [from, amount, to] = g; assert.equal(step.unit, 'km'); assert.match(step.text, /cm\*\* (stands|stand) for/); assert.equal(/stands/.test(step.text), from === 1, 'singular and plural'); }
    else { kinds.add('machine'); [amount, from] = g; to = value(/in (\d+) minutes\?/.exec(step.text)[1]); assert.equal(step.unit, 'bottles'); }
    assert.ok(to !== from, 'there is something to scale');
    const per = amount / from;
    assert.ok(Number.isInteger(per), 'the amount for one is a whole number');
    near(step.answer, per * to, 'through one');
    near(lineReading([from, amount], to).top, step.answer, 'the double line agrees');
    wrongAreWrong(step);
    assert.match(messageFor(step, amount + (to - from)), /Scaling multiplies/, 'adding the difference gets its message');
    assert.ok(messageFor(step, per), 'stopping at "for one" gets a message');
  });
  assert.equal(kinds.size, 3);
  near(300 / 6, 50); near(4 * 50, 200); near(7 * 5, 35);
  const teach = fixed('ratios-rates', 'teach-scale');
  assert.match(flat(teach.text), /300 ÷ 6 = 50 g.*4 × 50 = \*\*200 g\*\*.*7 × 5 = 35 km/);
  assert.deepEqual(teach.figures[0].pair, [6, 300]);
  assert.deepEqual(lineReading([6, 300], 4), { value: 4, top: 200, factor: exact(4 / 6), rate: 50 });
  near(lineReading([6, 300], 9).top, 450);
});

test('ratios-rates: finding and using a rate', () => {
  const kinds = new Set();
  eachVariant('ratios-rates', 'unit-rate', (step) => {
    const t = step.text;
    let expected; let m;
    if ((m = /charges \*\*(\d+) per hour\*\*.*job of ([\d.]+) hours/s.exec(t))) { kinds.add('use-pay'); expected = m[1] * m[2]; assert.ok(!step.unit); }
    else if ((m = /steady \*\*(\d+) km per hour\*\*.*in ([\d.]+) hours\?/s.exec(t))) { kinds.add('use-speed'); expected = m[1] * m[2]; assert.equal(step.unit, 'km'); }
    else if ((m = /covers \*\*([\d,]+) km\*\* in \*\*(\d+) hours\*\*/.exec(t))) { kinds.add('speed'); expected = value(m[1]) / m[2]; assert.equal(step.unit, 'km per hour'); assert.equal(/cyclist/.test(t), expected < 30, 'a cyclist is slower than a coach'); }
    else if ((m = /paid \*\*([\d,.]+)\*\* for \*\*(\d+) hours\*\*/.exec(t))) { kinds.add('pay'); expected = value(m[1]) / m[2]; assert.equal(step.unit, 'per hour'); }
    else if ((m = /\*\*(\d+) kg\*\* of apples cost \*\*([\d,.]+)\*\*/.exec(t))) { kinds.add('price'); expected = value(m[2]) / m[1]; assert.equal(step.unit, 'per kg'); }
    else if ((m = /travels \*\*([\d,]+) km\*\* on \*\*(\d+) litres\*\*/.exec(t))) { kinds.add('fuel'); expected = value(m[1]) / m[2]; assert.equal(step.unit, 'km per litre'); }
    else assert.fail('an unknown kind of question');
    near(step.answer, expected, 'the rate, or the amount at that rate');
    typeable(step.answer, 2);
    wrongAreWrong(step);
    assert.ok(!/[£$€]/.test(t), 'no currency symbol');
  });
  assert.equal(kinds.size, 6, 'all six kinds come up');
  near(240 / 3, 80); near(80 * 2.5, 200);
  assert.match(flat(fixed('ratios-rates', 'teach-rate').text), /240 ÷ 3 = 80 km per hour.*80 × 2\.5 = 200 km/);
});

test('ratios-rates: the better buy has the lower unit price', () => {
  const outcomes = new Set();
  eachVariant('ratios-rates', 'better-buy', (step) => {
    const packs = Array.from(step.text.matchAll(/- \*\*([\d,]+) (g|ml)\*\* for \*\*(\d+\.\d\d)\*\*/g), (m) => ({ size: value(m[1]), unit: m[2], cost: Number(m[3]) }));
    assert.equal(packs.length, 2, 'two packs');
    const [small, large] = packs;
    assert.ok(large.size > small.size && large.cost > small.cost, 'the larger pack costs more in all, so the answer is not obvious');
    const u1 = small.cost / small.size;
    const u2 = large.cost / large.size;
    const expected = Math.abs(u1 - u2) < 1e-9 ? 2 : u1 < u2 ? 0 : 1;
    outcomes.add(expected);
    assert.equal(step.options.indexOf(correctOption(step)), expected, 'the pack with the lower unit price');
    assert.ok(step.options[0].text.includes(`${n(small.size)} ${small.unit}`) && step.options[1].text.includes(`${n(large.size)} ${large.unit}`), 'the options name the packs');
    // the prices per 100 in the explanation are right, and exact to the cent
    const per100 = Array.from(step.explain.matchAll(/(\d+\.\d\d) ÷ (\d+) = (\d+\.\d\d)/g), (m) => m.slice(1).map(Number));
    assert.equal(per100.length, 2);
    near(per100[0][0] / per100[0][1], per100[0][2]); near(per100[0][2], u1 * 100, 'the smaller pack, per 100');
    near(per100[1][0] / per100[1][1], per100[1][2]); near(per100[1][2], u2 * 100, 'the larger pack, per 100');
    for (const [, by] of per100) assert.ok(by <= 10, 'a division that can be done by hand');
    for (const o of step.options) assert.equal(Boolean(o.why), !o.correct, 'a "why" on each wrong option and none on the right one');
  });
  assert.deepEqual([...outcomes].sort(), [0, 1, 2], 'the smaller pack, the larger pack and "the same" all come up');
  near(3 / 2, 1.5); near(7 / 5, 1.4);
  assert.match(flat(fixed('ratios-rates', 'teach-unit-price').text), /3\.00 ÷ 2 = \*\*1\.50\*\* per 100 g.*7\.00 ÷ 5 = \*\*1\.40\*\* per 100 g/);
});

test('ratios-rates: converting units', () => {
  const FACTS = { '1 mile is about 1.6 km.': ['miles', 'km', 1.6], '1 hour is 60 minutes.': ['hours', 'minutes', 60], '1 kg is about 2.2 pounds.': ['kg', 'pounds', 2.2] };
  const seen = new Set();
  eachVariant('ratios-rates', 'convert', (step) => {
    const fact = Object.keys(FACTS).find((f) => step.text.startsWith(f));
    assert.ok(fact, 'the question states the conversion fact');
    const [big, small, per] = FACTS[fact];
    const m = /\*\*([\d.,]+) ([a-z]+)\*\*/.exec(step.text);
    const v = value(m[1]);
    const fromUnit = m[2];
    assert.ok([big, small].includes(fromUnit) && [big, small].includes(step.unit) && fromUnit !== step.unit, `from ${fromUnit} to ${step.unit}`);
    seen.add(`${fromUnit}-${step.unit}`);
    const expected = fromUnit === big ? v * per : v / per;
    near(step.answer, expected, 'multiply one way, divide the other');
    typeable(step.answer, 2);
    assert.equal(/About how many/.test(step.text), fact.includes('about'), 'a rounded fact gives an "about" answer, an exact one does not');
    if (step.unit === 'hours') assert.match(step.text, /Give a decimal/, 'the question says which form it wants');
    wrongAreWrong(step);
    const other = fromUnit === big ? v / per : v * per;
    assert.match(messageFor(step, other) || '', /wrong way/, 'going the wrong way gets a message');
    if (fromUnit === 'hours' && v % 1 !== 0) {
      const misread = Math.floor(v) * 60 + Math.round((v % 1) * 100);
      if (Math.abs(misread - step.answer) > 1e-9) assert.match(messageFor(step, misread) || '', /fraction of an hour/, `${v} hours read as hours and minutes gets a message`);
    }
    if (fromUnit === 'minutes' && v % 60 !== 0) {
      const misread = Math.floor(v / 60) + (v % 60) / 100;
      if (Math.abs(misread - step.answer) > 1e-9) assert.match(messageFor(step, misread) || '', /divide by 60/, `${v} minutes written as h.mm gets a message`);
    }
    assert.ok(step.explain.includes(`**${n(step.answer)} ${step.unit}**`));
    // dividing by a decimal: both numbers times 10 first, and a whole answer
    const easier = /both numbers by 10 first, .*: ([\d,]+) ÷ (\d+)\.$/.exec(step.hints[2] || '');
    assert.equal(!!easier, fromUnit === small && per % 1 !== 0, 'the extra hint comes exactly when the divisor is a decimal');
    if (easier) {
      near(value(easier[1]), v * 10); near(Number(easier[2]), per * 10);
      assert.ok(Number.isInteger(step.answer), 'comes out whole');
    }
  });
  assert.equal(seen.size, 6, 'all six directions come up');
  near(50 * 1.6, 80); near(40 / 1.6, 25); near(1.5 * 60, 90);
  assert.match(flat(fixed('ratios-rates', 'teach-convert').text), /50 × 1\.6 = \*\*80 km\*\*.*40 ÷ 1\.6 miles.*400 ÷ 16 = \*\*25 miles\*\*.*1\.5 hours is one and a half hours, 90 minutes/);
});

test('ratios-rates: the mean is the total shared out equally', () => {
  let zeros = 0; let halves = 0;
  eachVariant('ratios-rates', 'mean', (step) => {
    const [intro, list] = step.text.split('\n\n');
    const values = bolds(list)[0].split(', ').map(Number);
    const count = Number(/on (\d) (days|evenings)|in (\d) matches/.exec(intro).slice(1).find((v) => /^\d$/.test(v || '')));
    assert.equal(values.length, count, 'the list is as long as the text says');
    const total = values.reduce((t, v) => t + v, 0);
    near(step.answer, total / count, 'total ÷ how many');
    typeable(step.answer, 1);
    if (step.answer % 1) halves++;
    assert.ok(values.every((v) => Number.isInteger(v) && v >= 0), 'whole, non-negative values');
    assert.ok(new Set(values).size > 1, 'the values differ, so there is something to share out');
    wrongAreWrong(step);
    assert.match(messageFor(step, total), /is the total/, 'the total alone gets a message');
    const nil = values.filter((v) => v === 0).length;
    if (nil) {
      zeros++;
      assert.equal(nil, 1);
      assert.match(messageFor(step, total / (count - nil)) || '', /still counts/, 'leaving the 0 out gets a message');
    }
    assert.ok(step.unit && /per|points|cakes|km/.test(step.unit));
    assert.ok(step.explain.includes(`${values.join(' + ')} = ${total}`) && step.explain.includes(`${total} ÷ ${count} = **`));
  });
  assert.ok(zeros > SEEDS * 0.15, `lists with a 0 come up (${zeros})`);
  assert.ok(halves > 5, `means that are not whole numbers come up (${halves})`);
  const teach = fixed('ratios-rates', 'teach-mean');
  const [scored, shared] = teach.figures[0].series.map((s) => s.values);
  assert.deepEqual(scored, [3, 0, 5, 0]);
  near(scored.reduce((t, v) => t + v, 0) / scored.length, 2);
  assert.deepEqual(shared, [2, 2, 2, 2], 'the second set of bars is the mean');
  assert.match(flat(teach.text), /3 \+ 0 \+ 5 \+ 0 = 8 goals.*8 ÷ 4 matches = \*\*2 goals per match\*\*.*divide by 4, not by 2/);
});

test('ratios-rates: the tape accepts 3 : 1 in any size and nothing else', () => {
  const step = fixed('ratios-rates', 'build-ratio');
  const [lo, hi] = step.widget.range;
  let right = 0;
  for (let oil = lo; oil <= hi; oil++) {
    for (let vinegar = lo; vinegar <= hi; vinegar++) {
      const verdict = step.check({ parts: [oil, vinegar], sum: oil + vinegar, simplest: simplestRatio([oil, vinegar]) });
      const good = oil / (oil + vinegar) === 3 / 4;
      if (good) { right++; assert.equal(verdict, true, `${oil} : ${vinegar}`); }
      else assert.ok(typeof verdict === 'string' && verdict.length > 20, `${oil} : ${vinegar} gets a message`);
    }
  }
  assert.equal(right, 2, '3 : 1 and 6 : 2 are within reach of the sliders');
  assert.equal(step.check({ parts: step.solution.parts }), true, 'the solution passes');
  assert.match(step.check({ parts: [3, 4] }), /3 of 7/, 'the classic slip: the bottom number taken for the other part');
  assert.match(step.check({ parts: [1, 3] }), /Order matters/);
  assert.deepEqual(step.widget.parts.map((p) => p.n), [1, 1], 'the tape does not start on the answer');

  const hook = fixed('ratios-rates', 'hook');
  near(read(correctOption(hook).text), 1 / (1 + 4), '1 part in 5');
  const fig = fixed('ratios-rates', 'teach-ratio').figures[0];
  assert.deepEqual(fig.parts.map((p) => [p.label, p.n]), [['syrup', 1], ['water', 4]]);

  const sort = fixed('ratios-rates', 'multiply-or-divide');
  assert.deepEqual(sort.buckets, ['Multiply', 'Divide']);
  for (const item of sort.items) {
    const wantsPerOne = /You want the (speed|mean|unit price)\./.test(item.text);
    assert.equal(item.bucket, wantsPerOne ? 1 : 0, `"${item.text}"`);
  }
  assert.equal(sort.items.filter((i) => i.bucket === 0).length, sort.items.filter((i) => i.bucket === 1).length, 'as many of one as of the other');
});

/* ------------------------------------------------------------ the two widgets */

test('hundred-square: what a fill says', () => {
  assert.deepEqual(describeFill(35), { filled: 35, percent: 35, decimal: 0.35, num: 7, den: 20, fraction: '7/20', rows: 3, rest: 5, amount: null });
  assert.deepEqual(describeFill(0), { filled: 0, percent: 0, decimal: 0, num: 0, den: 1, fraction: '0', rows: 0, rest: 0, amount: null });
  assert.equal(describeFill(100).fraction, '1');
  assert.equal(describeFill(125).fraction, '5/4');
  assert.equal(describeFill(50).fraction, '1/2');
  assert.equal(describeFill(1).fraction, '1/100');
  assert.equal(describeFill(35, 80).amount, 28);
  assert.equal(describeFill(7, 250).amount, 17.5);
  for (let f = 0; f <= 200; f++) {
    const d = describeFill(f, 80);
    near(d.num / d.den, f / 100, 'the fraction is the same amount');
    if (f) assert.equal(gcd(d.num, d.den), 1, 'in lowest terms');
    assert.equal(d.rows * 10 + d.rest, f);
    near(d.amount, 0.8 * f);
  }
});

test('hundred-square: snapping and pointing', () => {
  assert.equal(snapFill(37), 37);
  assert.equal(snapFill(-4), 0);
  assert.equal(snapFill(140), 100);
  assert.equal(snapFill(140, 200), 140);
  assert.equal(snapFill(37, 100, 5), 35);
  assert.equal(snapFill(38, 100, 5), 40);
  assert.equal(snapFill(99, 100, 8), 96, 'never past the last full step');
  assert.equal(snapFill(12, 100, 0), 12, 'a step of 0 is read as 1');
  // the drawing: a margin of 10, cells of 30, a gap of 26 between two squares
  const cell = (col, row, sq = 0) => [10 + sq * 326 + col * 30 + 15, 10 + row * 30 + 15];
  assert.equal(fillAt(...cell(0, 0)), 1, 'the first small square');
  assert.equal(fillAt(...cell(9, 0)), 10, 'the end of the first row');
  assert.equal(fillAt(...cell(4, 3)), 35, 'three full rows and five more');
  assert.equal(fillAt(...cell(9, 9)), 100);
  assert.equal(fillAt(2, 100), 30, 'left of a row: the rows above it');
  assert.equal(fillAt(318, 100), 40, 'right of a row: that row as well');
  assert.equal(fillAt(100, 2), 0, 'above the square');
  assert.equal(fillAt(100, 318), 100, 'below the square');
  assert.equal(fillAt(...cell(4, 2, 1), 2), 125, 'the second square starts after the first is full');
  assert.equal(fillAt(...cell(0, 0, 1), 2), 101);
  assert.equal(fillAt(...cell(9, 9, 1), 2), 200);
  assert.equal(fillAt(...cell(9, 9, 1), 1), 100, 'with one square there is no second one to point at');
  for (let row = 0; row < 10; row++) for (let col = 0; col < 10; col++) {
    assert.equal(fillAt(...cell(col, row)), row * 10 + col + 1);
    assert.ok(onSquare(...cell(col, row)));
  }
  assert.equal(onSquare(5, 100), false, 'the margin');
  assert.equal(onSquare(100, 5), false);
  assert.equal(onSquare(100, 311), false);
  assert.equal(onSquare(320, 100, 2), false, 'between the two squares');
  assert.equal(onSquare(...cell(0, 0, 1), 2), true);
  assert.equal(onSquare(...cell(0, 0, 1), 1), false);
});

test('ratio-tape: ratios, shares and the double line', () => {
  assert.deepEqual(simplestRatio([12, 18]), [2, 3]);
  assert.deepEqual(simplestRatio([4, 6, 10]), [2, 3, 5]);
  assert.deepEqual(simplestRatio([3, 5]), [3, 5]);
  assert.deepEqual(simplestRatio([0, 4]), [0, 1]);
  assert.deepEqual(simplestRatio([0, 0]), [0, 0]);
  const parts = [2, 3];
  assert.notEqual(simplestRatio(parts), parts, 'a copy, not the same array');
  assert.deepEqual(shareOut([2, 3], 40), { sum: 5, one: 8, amounts: [16, 24] });
  assert.deepEqual(shareOut([1, 2], 1), { sum: 3, one: 0.333333, amounts: [0.333333, 0.666667] });
  assert.deepEqual(shareOut([2, 3], null), { sum: 5, one: null, amounts: [] });
  assert.deepEqual(shareOut([0, 0], 10), { sum: 0, one: null, amounts: [] });
  assert.deepEqual(lineReading([6, 300], 4), { value: 4, top: 200, factor: 0.666667, rate: 50 });
  assert.deepEqual(lineReading([100, 80], 120), { value: 120, top: 96, factor: 1.2, rate: 0.8 });
  assert.deepEqual(lineReading([100, 200], 0), { value: 0, top: 0, factor: 0, rate: 2 });
  for (let v = 0; v <= 150; v += 5) near(lineReading([100, 80], v).top, 0.8 * v);
});

test('ratio-tape: labels are kept apart and inside the drawing', () => {
  assert.deepEqual(spreadLabels([{ x: 100, w: 40 }, { x: 300, w: 40 }], 0, 400), [100, 300], 'labels with room stay where they are');
  const close = spreadLabels([{ x: 200, w: 60 }, { x: 210, w: 60 }], 0, 400);
  assert.ok(close[1] - close[0] >= 60 + 8 - 1e-9, 'two labels that would overlap are pushed apart');
  const edge = spreadLabels([{ x: 5, w: 60 }, { x: 398, w: 60 }], 0, 400);
  assert.deepEqual(edge, [30, 370], 'labels at the ends are pulled inside');
  const crowd = spreadLabels([{ x: 380, w: 50 }, { x: 390, w: 50 }, { x: 395, w: 50 }], 0, 400);
  for (let i = 1; i < crowd.length; i++) assert.ok(crowd[i] - crowd[i - 1] >= 58 - 1e-9, 'a crowd at the right edge keeps its gaps');
  assert.ok(crowd[2] <= 375 + 1e-9, 'and stays inside');
});

test('both widgets: the gallery examples are complete specs', () => {
  assert.ok(squareExamples.length >= 3 && tapeExamples.length >= 3);
  for (const ex of squareExamples) {
    assert.ok(ex.title && ex.spec && ex.spec.type === 'hundred-square', 'a title and a spec of the right type');
    assert.equal(snapFill(ex.spec.value, (ex.spec.squares || 1) * 100, ex.spec.step || 1), ex.spec.value, `"${ex.title}" starts on a fill the learner can reach`);
  }
  for (const ex of tapeExamples) {
    assert.ok(ex.title && ex.spec && ex.spec.type === 'ratio-tape');
    if (ex.spec.kind === 'line') assert.ok(Array.isArray(ex.spec.pair) && ex.spec.pair[0] !== 0, 'a pair that fixes a rate');
    else assert.ok(ex.spec.parts.length >= 2);
  }
  assert.ok(tapeExamples.some((ex) => ex.spec.kind === 'line') && tapeExamples.some((ex) => ex.spec.kind !== 'line'), 'both pictures are shown');
});

/* ------------------------------------------- helpers and how answers are typed */

test('helpers: numbers as text', () => {
  assert.equal(n(1250), '1,250');
  assert.equal(n(1000000), '1,000,000');
  assert.equal(n(999), '999');
  assert.equal(n(17.5), '17.5');
  assert.equal(n(0.125), '0.125');
  assert.equal(n(1234.5), '1,234.5');
  assert.equal(price(6), '6');
  assert.equal(price(4.5), '4.50');
  assert.equal(price(1250), '1,250');
  assert.equal(tag(6), '6.00');
  assert.equal(tag(1.4), '1.40');
  assert.equal(pc(12.5), '12.5%');
  assert.equal(ratio(2, 3), '2\u00a0:\u00a03');
  assert.equal(ratio('oil', 'vinegar').replace(/\s/g, ' '), 'oil : vinegar');
  assert.equal(exact(0.07 * 250), 17.5);
  assert.equal(exact(0.1 + 0.2), 0.3);
  assert.equal(multiplier(7), 1.07);
  assert.equal(multiplier(-20), 0.8);
  assert.equal(multiplier(100), 2);
});

test('typed answers: what the player reads from what a learner may fairly type', () => {
  // These are the facts the lessons rely on when they set a unit, a prefix or two boxes.
  near(parseNumber('25%'), 0.25, 'a typed % sign divides by 100, so a percentage answer needs unit: "%"');
  near(parseNumber('0,25'), 0.25, 'a decimal comma');
  near(parseNumber('3/4'), 0.75, 'a fraction');
  near(parseNumber('1 1/2'), 1.5, 'a mixed number');
  near(parseNumber('1,250'), 1250, 'a thousands separator');
  for (const id of LESSONS) {
    for (const raw of lessons[id].steps) {
      for (let seed = 1; seed <= 40; seed++) {
        const step = resolveStep(raw, makeRng(seed * 31 + 7), raw.id);
        if (step.type !== 'numeric') break;
        const asksPercent = /what percentage|as a percentage|by what percentage/i.test(step.text);
        assert.equal(step.unit === '%', asksPercent, `${id}/${raw.id}: the % sign is in the box exactly when a percentage is asked for`);
        assert.ok(!/[£$€]/.test(`${step.unit || ''}${step.prefix || ''}`), `${id}/${raw.id}: no currency`);
      }
    }
  }
});

/* ---------------------------------------------------------------- every lesson */

/** Every piece of text a step can put on the screen. */
function strings(step) {
  const out = [step.title, step.text, step.explain, step.template, step.model, step.unit, step.prefix, ...(step.hints || [])];
  for (const o of step.options || []) out.push(o.text, o.why);
  for (const item of step.items || []) out.push(typeof item === 'string' ? item : item.text, item.why);
  for (const pair of step.pairs || []) out.push(...pair);
  for (const b of step.buckets || []) out.push(b);
  for (const w of step.wrong || []) out.push(w[1]);
  for (const fig of [...(step.figures || []), step.widget].filter(Boolean)) out.push(fig.alt, fig.caption);
  return out.filter((text) => typeof text === 'string');
}

test('every lesson: shape, order and the rules of the house', () => {
  const role = (s) => (s.type === 'info' ? 'teach' : s.mode === 'predict' ? 'predict' : s.type === 'reflect' ? 'reflect' : s.graded ? 'graded' : 'explore');
  for (const id of LESSONS) {
    assert.equal(sources[id].id, id, 'the lesson id is the file name');
    const steps = lessons[id].steps.map((raw) => fixed(id, raw.id));
    const roles = steps.map(role);
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    assert.equal(roles[0], 'predict', `${id}: opens with a prediction`);
    assert.equal(roles.filter((kind) => kind === 'predict').length, 1, `${id}: one prediction`);
    assert.ok(roles.indexOf('graded') > roles.indexOf('teach'), `${id}: something is taught before anything is graded`);
    assert.ok(!roles.join(' ').includes('teach teach teach'), `${id}: never three teaching screens in a row`);
    assert.ok(!roles.join(' ').includes('teach teach'), `${id}: in fact never two`);
    assert.ok(['reflect', 'bucket'].includes(steps[steps.length - 1].type), `${id}: ends on a reflection or a mixed check`);
    assert.ok(lessons[id].recap.length >= 3 && lessons[id].recap.length <= 5, `${id}: a recap of 3 to 5 lines`);
    assert.ok(lessons[id].next && lessons[id].next.startsWith('Next:'), `${id}: a teaser for the next lesson`);
    // review steps: the listed ones, generated, numeric or fill, each with an explanation
    const review = steps.filter((s) => s.review).map((s) => s.id);
    assert.deepEqual(review, REVIEW[id], `${id}: the review steps`);
    for (const s of steps.filter((st) => st.review)) {
      assert.equal(typeof s.gen, 'function', `${id}/${s.id}: a review step is generated, so it comes back with new numbers`);
      assert.ok(s.explain && s.explain.length > 30, `${id}/${s.id}: a review step explains itself`);
      assert.ok(s.figures.length === 0 && !/above|earlier|the picture|as before/i.test(s.text), `${id}/${s.id}: a review step stands on its own`);
    }
    // every graded step explains itself, every numeric step has hints
    for (const s of steps) {
      if (roles[steps.indexOf(s)] === 'graded') assert.ok(s.explain && s.explain.length > 30, `${id}/${s.id}: explains the answer`);
      if (s.type === 'numeric') assert.ok(s.hints.length >= 1, `${id}/${s.id}: has a hint`);
    }
    const all = steps.map((s) => strings(s).join(' ')).join(' ');
    assert.ok((all.match(/calculator is fine/gi) || []).length <= 1, `${id}: says at most once that a calculator is fine`);
  }
});

test('every lesson: no broken text, no forbidden marks, one right answer per choice', () => {
  for (const id of LESSONS) {
    const lesson = [...lessons[id].recap, lessons[id].next];
    for (const raw of lessons[id].steps) {
      const runs = typeof raw.gen === 'function' ? SEEDS : 1;
      for (let seed = 1; seed <= runs; seed++) {
        const step = resolveStep(raw, makeRng(seed * 104729 + 5), raw.id);
        const where = `${id}/${raw.id} (seed ${seed})`;
        for (const text of [...strings(step), ...(seed === 1 ? lesson : [])]) {
          const show = `${where}: "${flat(text).slice(0, 110)}"`;
          assert.ok(!/undefined|NaN|Infinity|\[object|null/.test(text), `broken text. ${show}`);
          assert.ok(!/[—!]/.test(text.replace(/!\[/g, '')), `an em-dash or an exclamation mark. ${show}`);
          assert.ok(!/[£€]|\\\$|\bdollars?\b|\beuros?\b|\bpounds? sterling\b/i.test(text), `a currency. ${show}`);
          assert.ok(!/\^|squared|\bcubed\b|to the power/.test(text), `power notation comes in lesson 10. ${show}`);
          assert.ok(!/\d\.\d*0{5,}\d|\d\.\d*9{5,}\d/.test(text), `a number with floating-point fuzz. ${show}`);
          assert.ok(!/\b(numerator|denominator)\b/.test(text), `plain words: top number, bottom number. ${show}`);
          assert.ok(!/\b1 (people|hours|parts|minutes|litres)\b/.test(text.replace(/\d[\d,]*\.\d+|[\d,]+1 /g, '')) || /for each 1 hours?/.test(text), `a plural after 1. ${show}`);
        }
        if (step.type === 'choice') {
          const texts = step.options.map((o) => o.text.trim());
          assert.equal(new Set(texts).size, texts.length, `${where}: an option is repeated`);
          assert.equal(step.options.filter((o) => o.correct).length, 1, `${where}: exactly one correct option`);
        }
        if (step.type === 'numeric') {
          assert.ok(Number.isFinite(step.answer), `${where}: the answer is a number`);
          for (const [v] of step.wrong) assert.ok(Math.abs(v - step.answer) > 1e-9, `${where}: "wrong" lists the answer`);
          assert.ok(Math.abs(step.answer * 1e4 - Math.round(step.answer * 1e4)) < 1e-6, `${where}: the answer ${step.answer} can be typed exactly`);
        }
        if (step.type === 'fill') for (const b of step.blanks) assert.ok(b.numeric && b.numbers.length === 1 && Number.isFinite(b.numbers[0]), `${where}: every blank takes one number`);
        if (step.type === 'bucket') for (const item of step.items) assert.ok(item.bucket >= 0 && item.bucket < step.buckets.length, `${where}: "${item.text}" has a bucket`);
        for (const fig of [...(step.figures || []), step.widget].filter(Boolean)) {
          assert.ok(['hundred-square', 'ratio-tape', 'risk-array', 'bars'].includes(fig.type), `${where}: the figure "${fig.type}" is one of the four this part uses`);
          assert.ok(fig.alt && fig.alt.length > 20, `${where}: the figure has an alt text`);
        }
        if (step.type === 'interact') assert.equal(typeof step.check, 'function', `${where}: an interact step has a check`);
      }
    }
  }
});

test('every lesson: what the brief asks to be taught is taught, and practised afterwards', () => {
  /** [lesson, teaching screen, the words it must contain, the graded step that practises it] */
  const MUST = [
    ['percentages', 'teach-decimal', /Decimal to percentage:\*\* multiply by 100.*Percentage to decimal:\*\* divide by 100/, 'decimal-to-percent'],
    ['percentages', 'teach-decimal', /7% is 0\.07, not 0\.7/, 'percent-to-decimal'],
    ['percentages', 'teach-one-in', /"1 in 4" means 1 out of every 4/, 'one-in-n'],
    ['percentages', 'teach-build', /10%\*\* is one tenth: divide by 10/, 'build-percent'],
    ['percentages', 'teach-multiply', /"of" meant "multiply"/, 'percent-of'],
    ['percentages', 'teach-multiply', /Why the swap works/, 'swap'],
    ['percentages', 'teach-what-percent', /Divide the part by the whole/, 'what-percent'],
    ['percentage-change', 'teach-long-way', /measured against the \*\*old\*\* amount/, 'rise-or-cut'],
    ['percentage-change', 'teach-multiplier', /called the \*\*multiplier\*\*/, 'multiplier'],
    ['percentage-change', 'teach-change', /percentage change = change ÷ \*\*old\*\* amount, then × 100/, 'percent-change'],
    ['percentage-change', 'teach-repeated', /multiply the multipliers\*\*\. Never add the percentages/, 'there-and-back'],
    ['percentage-change', 'teach-undo', /To undo a percentage change, \*\*divide by its multiplier\*\*/, 'undo'],
    ['percentage-change', 'teach-points', /percentage point/, 'points'],
    ['percentage-change', 'teach-relative', /\*\*relative\*\* change.*\*\*Absolute change:\*\*/, 'headline'],
    ['ratios-rates', 'teach-ratio', /read "one to four"/, 'build-ratio'],
    ['ratios-rates', 'teach-simplify', /\*\*simplest form\*\*/, 'simplify-ratio'],
    ['ratios-rates', 'teach-share', /Find one part/, 'share'],
    ['ratios-rates', 'teach-scale', /goes through \*\*one\*\*/, 'scale'],
    ['ratios-rates', 'teach-rate', /\*\*per\*\* means \*for each one\*/, 'unit-rate'],
    ['ratios-rates', 'teach-unit-price', /\*\*unit price\*\*/, 'better-buy'],
    ['ratios-rates', 'teach-convert', /A conversion fact is a rate too/, 'convert'],
    ['ratios-rates', 'teach-mean', /That is the \*\*mean\*\*.*the total, per one item/, 'mean'],
  ];
  for (const [id, teachId, words, askId] of MUST) {
    const order = lessons[id].steps.map((s) => s.id);
    const teach = fixed(id, teachId);
    assert.equal(teach.type, 'info', `${id}/${teachId} is a teaching screen`);
    assert.match(flat(teach.text), words, `${id}/${teachId} teaches what "${askId}" asks for`);
    assert.ok(order.indexOf(askId) > order.indexOf(teachId), `${id}: "${teachId}" comes before "${askId}"`);
    assert.ok(fixed(id, askId).graded, `${id}/${askId} is graded`);
  }
  // the % sign is read aloud before it is used, and the ratio colon likewise
  assert.match(flat(fixed('percentages', 'hook').text), /^The sign \*\*%\*\* is read "per cent"/);
  assert.match(flat(fixed('ratios-rates', 'teach-ratio').text), /written \*\*1 : 4\*\* and read "one to four"/);
  assert.ok(!fixed('ratios-rates', 'hook').text.includes(' : '), 'the hook does not use the colon before it is explained');
});

test('every generated step of the three lessons is re-derived by a test in this file', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated.sort(), GENERATED[id].slice().sort(), `${id}: update GENERATED and add a test for any new generator`);
  }
});
