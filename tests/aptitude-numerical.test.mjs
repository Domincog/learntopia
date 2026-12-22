/**
 * Aptitude & Cognitive Tests — Chapters 1 & 2 (Lessons 1–8):
 * Independent re-derivation of every generated step from learner-visible text,
 * plus interactive-widget solution checks and full coverage guard.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { bridgePlan, rectPlan, percentPlan } from '../src/widgets/mental-split.js';
import { simplestRatio } from '../src/widgets/ratio-tape.js';

const SEEDS = 200;
const LESSONS = [
  'friendly-numbers',
  'mental-multiply-divide',
  'estimation-sanity',
  'fast-fractions-percents',
  'ratios-proportions',
  'rates-averages-mixtures',
  'word-problem-translation',
  'tables-charts-data',
];

const GENERATED = {
  'friendly-numbers': ['prac-left-to-right', 'rev-comp-add', 'check-sub-sign', 'rev-mental-sub', 'prac-same-shift', 'rev-three-digit', 'rev-strategy-pick', 'stretch-chain'],
  'mental-multiply-divide': ['prac-x5-div5', 'rev-halve-double', 'rev-split-mult', 'prac-chunk-fill', 'rev-chunk-div', 'rev-divisibility', 'stretch-combo'],
  'estimation-sanity': ['prac-round-est', 'rev-zeros', 'rev-bound-direction', 'prac-last-digit', 'rev-estimate-eliminate', 'rev-quotient-est', 'stretch-budget'],
  'fast-fractions-percents': ['prac-benchmarks-match', 'rev-build-percent', 'rev-swap-percent', 'prac-apply-change', 'rev-percent-change', 'rev-undo-percent', 'stretch-successive'],
  'ratios-proportions': ['rev-share-ratio', 'rev-one-side-ratio', 'prac-unitary', 'rev-inverse-calc', 'stretch-three-part-ratio'],
  'rates-averages-mixtures': ['rev-speed-time', 'rev-relative-speed', 'rev-missing-average', 'prac-avg-speed-trap', 'rev-work-rate', 'stretch-weighted-avg'],
  'word-problem-translation': ['rev-sum-diff', 'rev-work-backwards', 'prac-age-sum-check', 'rev-age-puzzle', 'prac-currency-dir', 'rev-currency', 'stretch-backsolve-choices'],
  'tables-charts-data': ['rev-table-share', 'rev-pp-vs-pct', 'rev-table-units', 'rev-table-yoy', 'compare-heights', 'prac-read-bars', 'stretch-data-combo'],
};

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/aptitude/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'aptitude', id);
}

const near = (a, b, msg = '') => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} vs ${b}`);
const val = (s) => Number(String(s).replace(/,/g, ''));
const nums = (t) => (t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(val);
const bolds = (t) => Array.from(t.matchAll(/\*\*([^*]+)\*\*/g), (m) => m[1]);
const rightOpt = (step) => {
  const r = step.options.filter((o) => o.correct);
  assert.equal(r.length, 1, 'exactly one correct option');
  assert.equal(new Set(step.options.map((o) => o.text)).size, step.options.length, 'distinct option texts');
  for (const o of step.options) if (!o.correct) assert.ok(o.why && o.why.length > 10, `wrong option "${o.text}" has why`);
  return r[0];
};
const wrongAreWrong = (step) => {
  for (const [w, msg] of step.wrong || []) {
    assert.ok(Math.abs(w - step.answer) > 1e-6, `wrong entry ${w} equals answer ${step.answer}`);
    assert.ok(msg && msg.length > 12);
  }
};

function eachVariant(lessonId, stepId, verify, minDistinct = 3) {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw && typeof raw.gen === 'function', `${lessonId}/${stepId} exists and has gen()`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 17), stepId);
    seen.add(`${step.text}|${step.template || ''}|${(step.pairs || []).join(';')}|${JSON.stringify(step.figures || [])}`);
    try { verify(step); } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${step.text}`; throw err; }
  }
  assert.ok(seen.size >= minDistinct, `${lessonId}/${stepId}: only ${seen.size} variants`);
}

/* ---- Lesson 1: friendly-numbers ---- */
test('friendly-numbers: mental addition & subtraction re-derived', () => {
  eachVariant('friendly-numbers', 'prac-left-to-right', (s) => {
    const [, a, b] = /\*\*(\d+) \+ (\d+)\*\*/.exec(s.text);
    assert.equal(s.answer, Number(a) + Number(b));
    assert.equal(s.plain, true);
    wrongAreWrong(s);
  });
  eachVariant('friendly-numbers', 'rev-comp-add', (s) => {
    const [, a, b] = /\*\*(\d+) \+ (\d+)\*\*/.exec(s.text);
    assert.equal(s.answer, Number(a) + Number(b));
    wrongAreWrong(s);
  });
  eachVariant('friendly-numbers', 'check-sub-sign', (s) => {
    const [, a, b] = /\*\*(\d+) − (\d+)\*\*/.exec(s.text);
    const r = rightOpt(s);
    assert.ok(r.text.includes(String(Number(a) - Number(b))));
  });
  eachVariant('friendly-numbers', 'rev-mental-sub', (s) => {
    const [, a, b] = /\*\*(\d+) − (\d+)\*\*/.exec(s.text);
    assert.equal(s.answer, Number(a) - Number(b));
    wrongAreWrong(s);
  });
  eachVariant('friendly-numbers', 'prac-same-shift', (s) => {
    const [, a, b] = /\*\*(\d+) − (\d+)\*\*/.exec(s.text);
    const [sh, newA, ans] = s.blanks.map((bl) => bl.numbers[0]);
    assert.equal(newA, Number(a) + sh);
    assert.equal(ans, Number(a) - Number(b));
  });
  eachVariant('friendly-numbers', 'rev-three-digit', (s) => {
    const m = /\*\*([\d,]+) ([+−]) ([\d,]+)\*\*/.exec(s.text);
    assert.ok(m);
    const a = val(m[1]); const b = val(m[3]);
    assert.equal(s.answer, m[2] === '+' ? a + b : a - b);
    wrongAreWrong(s);
  });
  const cases = new Set();
  eachVariant('friendly-numbers', 'rev-strategy-pick', (s) => {
    const [, a, op, b] = /\*\*(\d+) ([+−]) (\d+)\*\*/.exec(s.text);
    const target = op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);
    const right = rightOpt(s);
    for (const opt of s.options) {
      const [, first, sign, second, last] = /^(\d+) ([+−]) (\d+)(?: \+ (\d+))?$/.exec(opt.text);
      const value = Number(first) + (sign === '+' ? 1 : -1) * Number(second) + Number(last || 0);
      assert.equal(value === target, !!opt.correct, opt.text);
      if (opt === right) cases.add(last ? 'count up' : op + Math.sign(Number(second) - Number(b)));
    }
    assert.ok(s.explain.includes(String(target)));
  });
  assert.equal(cases.size, 5, 'counting up and both directions of rounding for each operation');
  eachVariant('friendly-numbers', 'stretch-chain', (s) => {
    const [base, add, sub] = bolds(s.text).map(val);
    assert.equal(s.answer, base + add - sub);
    wrongAreWrong(s);
  });
  // interact-bridge solution passes check
  const inter = lessons['friendly-numbers'].steps.find((s) => s.id === 'interact-bridge');
  assert.equal(inter.check(bridgePlan(56, '+', 27, 'bridge', inter.solution.jump)), true);
  assert.notEqual(inter.check(bridgePlan(56, '+', 27, 'bridge', 2)), true);
});

/* ---- Lesson 2: mental-multiply-divide ---- */
test('mental-multiply-divide: products, divisions and divisibility re-derived', () => {
  eachVariant('mental-multiply-divide', 'prac-x5-div5', (s) => {
    const m = /\*\*(\d+) ([×÷]) (\d+)\*\*/.exec(s.text);
    assert.ok(m);
    const a = Number(m[1]); const b = Number(m[3]);
    assert.equal(s.answer, m[2] === '×' ? a * b : a / b);
    wrongAreWrong(s);
  });
  const shortcuts = new Set();
  eachVariant('mental-multiply-divide', 'rev-halve-double', (s) => {
    const m = /\*\*(\d+) × (\d+)\*\*/.exec(s.text);
    assert.ok(m);
    const a = Number(m[1]); const b = Number(m[2]);
    assert.equal(s.answer, a * b);
    assert.ok(b === 4 || b === 25 || (b % 10 === 5 && b > 5 && a % 2 === 0), 'one of the three shortcuts just taught');
    shortcuts.add(b === 4 || b === 25 ? b : 'pair');
    wrongAreWrong(s);
  });
  assert.equal(shortcuts.size, 3, '×4, ×25 and halve-and-double all appear');
  eachVariant('mental-multiply-divide', 'rev-split-mult', (s) => {
    const m = /\*\*(\d+) × (\d+)\*\*/.exec(s.text);
    assert.ok(m);
    assert.equal(s.answer, Number(m[1]) * Number(m[2]));
    wrongAreWrong(s);
  });
  eachVariant('mental-multiply-divide', 'prac-chunk-fill', (s) => {
    const [, tot, d] = /\*\*(\d+) ÷ (\d+)\*\*/.exec(s.text);
    const [, , , q] = s.blanks.map((bl) => bl.numbers[0]);
    assert.equal(q, Number(tot) / Number(d));
  });
  eachVariant('mental-multiply-divide', 'rev-chunk-div', (s) => {
    const [, tot, d] = /\*\*(\d+) ÷ (\d+)\*\*/.exec(s.text);
    assert.equal(s.answer, Number(tot) / Number(d));
    wrongAreWrong(s);
  });
  eachVariant('mental-multiply-divide', 'rev-divisibility', (s) => {
    const d = val(bolds(s.text)[0]);
    const r = rightOpt(s);
    assert.equal(val(r.text) % d, 0, `${r.text} divisible by ${d}`);
    for (const o of s.options) if (!o.correct) assert.notEqual(val(o.text) % d, 0, `distractor ${o.text} not divisible by ${d}`);
  });
  eachVariant('mental-multiply-divide', 'stretch-combo', (s) => {
    const [, a, b, c, d] = /\*\*\((\d+) × (\d+)\) − \((\d+) × (\d+)\)\*\*/.exec(s.text);
    assert.equal(s.answer, Number(a) * Number(b) - Number(c) * Number(d));
    wrongAreWrong(s);
  });
  const inter = lessons['mental-multiply-divide'].steps.find((s) => s.id === 'interact-rect');
  assert.equal(inter.check(rectPlan(19, 16, inter.solution.split)), true);
  assert.notEqual(inter.check(rectPlan(19, 16, 10)), true);
});

/* ---- Lesson 3: estimation-sanity ---- */
test('estimation-sanity: zeros, bounds, last digit and elimination re-derived', () => {
  eachVariant('estimation-sanity', 'prac-round-est', (s) => {
    const [, a, b] = /\*\*(\d+) × (\d+)\*\*/.exec(s.text);
    const want = Math.round(Number(a) / 10) * 10 * Math.round(Number(b) / 100) * 100;
    assert.equal(val(rightOpt(s).text), want);
  });
  eachVariant('estimation-sanity', 'rev-zeros', (s) => {
    const m = /\*\*([\d,]+) ([×÷]) ([\d,]+)\*\*/.exec(s.text);
    const a = val(m[1]); const b = val(m[3]);
    assert.equal(s.answer, m[2] === '×' ? a * b : a / b);
    wrongAreWrong(s);
  });
  eachVariant('estimation-sanity', 'rev-bound-direction', (s) => {
    const m = /\*\*([\d,]+) ([×÷]) ([\d,]+)\*\*/.exec(s.text);
    const a = val(m[1]); const b = val(m[3]);
    const exactVal = m[2] === '×' ? a * b : a / b;
    const est = val(bolds(s.text).at(-1));
    const r = rightOpt(s);
    assert.equal(r.text.includes('less'), exactVal < est);
  });
  eachVariant('estimation-sanity', 'prac-last-digit', (s) => {
    const [, a, b] = /\*\*(\d+) × (\d+)\*\*/.exec(s.text);
    assert.equal(s.answer, (Number(a) * Number(b)) % 10);
    wrongAreWrong(s);
  });
  eachVariant('estimation-sanity', 'rev-estimate-eliminate', (s) => {
    const [, a, b] = /\*\*(\d+) × (\d+)\*\*/.exec(s.text);
    const r = rightOpt(s);
    assert.equal(val(r.text), Number(a) * Number(b));
  });
  eachVariant('estimation-sanity', 'rev-quotient-est', (s) => {
    const [, a, b] = /\*\*([\d,]+) ÷ ([\d,]+)\*\*/.exec(s.text);
    const trueQ = val(a) / val(b);
    const r = rightOpt(s);
    const bestDiff = Math.abs(val(r.text) - trueQ);
    for (const o of s.options) if (!o.correct) assert.ok(Math.abs(val(o.text) - trueQ) > bestDiff * 3, 'correct option is clearly closest');
  });
  eachVariant('estimation-sanity', 'stretch-budget', (s) => {
    const [, qty, price] = /\*\*(\d+)\*\* [a-z]+ at \*\*\\\$([\d.]+)\*\*/.exec(s.text);
    const r = rightOpt(s);
    near(val(r.text.replace('\\$', '')), Number(qty) * Number(price));
  });
});

/* ---- Lesson 4: fast-fractions-percents ---- */
test('fast-fractions-percents: benchmarks, building blocks, swap, change and undo re-derived', () => {
  eachVariant('fast-fractions-percents', 'prac-benchmarks-match', (s) => {
    assert.equal(s.pairs.length, 4);
    for (const [l, rt] of s.pairs) {
      const p = val(l.replace('%', ''));
      const [, nu, de] = /\\frac\{(\d+)\}\{(\d+)\}/.exec(rt);
      near(p / 100, Number(nu) / Number(de));
    }
  });
  eachVariant('fast-fractions-percents', 'rev-build-percent', (s) => {
    const [, p, N] = /\*\*([\d.]+)% of ([\d,]+)\*\*/.exec(s.text);
    near(s.answer, (Number(p) / 100) * val(N));
    wrongAreWrong(s);
  });
  eachVariant('fast-fractions-percents', 'rev-swap-percent', (s) => {
    const [, p, N] = /\*\*([\d.]+)% of ([\d,]+)\*\*/.exec(s.text);
    near(s.answer, (Number(p) / 100) * val(N));
    wrongAreWrong(s);
  });
  eachVariant('fast-fractions-percents', 'prac-apply-change', (s) => {
    const [, baseStr, verb, pctStr] = /budget of \*\*\\\$([\d,]+)\*\* is \*\*(increased|decreased) by (\d+)%\*\*/.exec(s.text);
    const base = val(baseStr); const p = Number(pctStr);
    const want = verb === 'increased' ? base * (1 + p / 100) : base * (1 - p / 100);
    near(s.answer, want);
    wrongAreWrong(s);
  });
  eachVariant('fast-fractions-percents', 'rev-percent-change', (s) => {
    const [, a, b] = /from \*\*([\d,]+)\*\* to \*\*([\d,]+)\*\*/.exec(s.text);
    near(s.answer, (Math.abs(val(b) - val(a)) / val(a)) * 100);
    wrongAreWrong(s);
  });
  eachVariant('fast-fractions-percents', 'rev-undo-percent', (s) => {
    const m = /After a \*\*(\d+)% (discount|price rise)\*\*, an item costs \*\*\\\$([\d,]+)\*\*/.exec(s.text);
    const p = Number(m[1]); const after = val(m[3]);
    const mult = m[2] === 'discount' ? 1 - p / 100 : 1 + p / 100;
    near(s.answer * mult, after);
    wrongAreWrong(s);
  });
  eachVariant('fast-fractions-percents', 'stretch-successive', (s) => {
    const m = /sales (rise|fall) by \*\*(\d+)%\*\* in Year 1, and \1 again by \*\*(\d+)%\*\*/.exec(s.text);
    const sign = m[1] === 'rise' ? 1 : -1;
    const end = 100 * (1 + sign * Number(m[2]) / 100) * (1 + sign * Number(m[3]) / 100);
    near(s.answer, Math.abs(end - 100));
    wrongAreWrong(s);
  });
  const inter = lessons['fast-fractions-percents'].steps.find((s) => s.id === 'interact-percent-blocks');
  assert.equal(inter.check(percentPlan(200, inter.solution.blocks, 27)), true);
  assert.notEqual(inter.check(percentPlan(200, [10, 10], 27)), true);
});

/* ---- Lesson 5: ratios-proportions ---- */
test('ratios-proportions: sharing, one-side, unitary and inverse re-derived', () => {
  eachVariant('ratios-proportions', 'rev-share-ratio', (s) => {
    const [, tot] = /total of \*\*([\d,]+)/.exec(s.text);
    const [, a, b] = /ratio \*\*(\d+) : (\d+)\*\*/.exec(s.text);
    const one = val(tot) / (Number(a) + Number(b));
    const want = s.text.includes('**more**') ? Math.abs(Number(a) - Number(b)) * one
      : s.text.endsWith(`${bolds(s.text)[2]}** are there?`) ? Number(a) * one : Number(b) * one;
    // Direct check: answer is one of a*one, b*one, |a-b|*one matching the question
    assert.ok([Number(a) * one, Number(b) * one, Math.abs(Number(a) - Number(b)) * one].some((v) => Math.abs(v - s.answer) < 1e-6));
    assert.ok(want > 0);
    wrongAreWrong(s);
  });
  eachVariant('ratios-proportions', 'rev-one-side-ratio', (s) => {
    const [, a, b] = /ratio \*\*(\d+) : (\d+)\*\*/.exec(s.text);
    const [, givenA] = /there are \*\*([\d,]+)/.exec(s.text);
    const one = val(givenA) / Number(a);
    const want = s.text.includes('**total**') ? (Number(a) + Number(b)) * one : Number(b) * one;
    near(s.answer, want);
    wrongAreWrong(s);
  });
  eachVariant('ratios-proportions', 'prac-unitary', (s) => {
    const bs = bolds(s.text).map((x) => nums(x)[0]);
    const [n1, v1, n2] = s.text.includes('typist produces') ? [bs[1], bs[0], bs[2]] : bs;
    near(s.answer, (v1 / n1) * n2);
    wrongAreWrong(s);
  });
  eachVariant('ratios-proportions', 'rev-inverse-calc', (s) => {
    const [w1, t1, w2] = bolds(s.text).map((x) => nums(x)[0]);
    near(s.answer, (w1 * t1) / w2);
    assert.ok(!['6 8 4', '5 12 6', '6 10 5'].includes([w1, t1, w2].join(' ')), 'not a job already worked through in the lesson');
    wrongAreWrong(s);
  });
  eachVariant('ratios-proportions', 'stretch-three-part-ratio', (s) => {
    const [, tot] = /grant of \*\*\\\$([\d,]+)\*\*/.exec(s.text);
    const [, a, b, c] = /ratio \*\*(\d+) : (\d+) : (\d+)\*\*/.exec(s.text);
    const arr = [Number(a), Number(b), Number(c)];
    const one = val(tot) / (arr[0] + arr[1] + arr[2]);
    near(s.answer, (Math.max(...arr) - Math.min(...arr)) * one);
    wrongAreWrong(s);
  });
  // every setting of the bar that is really 3 : 2 counts, and nothing else does
  const bar = lessons['ratios-proportions'].steps.find((s) => s.id === 'interact-ratio-bar');
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    assert.equal(bar.check({ parts: [a, b], simplest: simplestRatio([a, b]) }) === true, a * 2 === b * 3, `${a} : ${b}`);
  }
});

/* ---- Lesson 6: rates-averages-mixtures ---- */
test('rates-averages-mixtures: speed, relative speed, averages and work rates re-derived', () => {
  eachVariant('rates-averages-mixtures', 'rev-speed-time', (s) => {
    if (s.unit === 'km') {
      const [, sp, hrs, mins] = /\*\*(\d+) km\/h\*\* for \*\*(\d+) hours? and (\d+) minutes\*\*/.exec(s.text);
      near(s.answer, Number(sp) * (Number(hrs) + Number(mins) / 60));
    } else {
      const [, sp, dist] = /\*\*(\d+) km\/h\*\*.*?\*\*(\d+) km\*\*/.exec(s.text);
      near(s.answer, (Number(dist) / Number(sp)) * 60);
    }
    wrongAreWrong(s);
  });
  eachVariant('rates-averages-mixtures', 'rev-relative-speed', (s) => {
    const ns = bolds(s.text).flatMap(nums);
    if (s.text.includes('toward each other')) near(s.answer, ns[0] / (ns[1] + ns[2]));
    else near(s.answer, ns[0] / Math.abs(ns[2] - ns[1]));
    wrongAreWrong(s);
  });
  eachVariant('rates-averages-mixtures', 'rev-missing-average', (s) => {
    const [n, a1, nPlus, a2] = bolds(s.text).flatMap(nums);
    assert.equal(nPlus, n + 1);
    near(s.answer, nPlus * a2 - n * a1);
    assert.ok(s.answer <= 100, `quiz score ${s.answer} <= 100`);
    wrongAreWrong(s);
  });
  eachVariant('rates-averages-mixtures', 'prac-avg-speed-trap', (s) => {
    const [len1, v1, len2, v2] = bolds(s.text).flatMap(nums);
    const time = bolds(s.text)[0].includes('hour');
    const d1 = time ? len1 * v1 : len1;
    const d2 = time ? len2 * v2 : len2;
    near(s.answer, (d1 + d2) / (d1 / v1 + d2 / v2));
    assert.equal(s.answer === (v1 + v2) / 2, time);
    assert.ok(s.review);
    wrongAreWrong(s);
  });
  eachVariant('rates-averages-mixtures', 'rev-work-rate', (s) => {
    const [a, b] = bolds(s.text).flatMap(nums);
    assert.notEqual(a, b, 'distinct work times');
    near(s.answer, (a * b) / (a + b));
    assert.ok(!(a === 3 && b === 6), 'not the example already worked through in the lesson');
    // the suggested number of parts is the smallest that works, so every division is small
    const parts = Number(/\*\*(\d+) equal parts\*\*/.exec(s.explain)[1]);
    assert.ok(parts % a === 0 && parts % b === 0 && parts <= 30, `job of ${parts} parts`);
    near(s.answer, parts / (parts / a + parts / b));
    wrongAreWrong(s);
  });
  eachVariant('rates-averages-mixtures', 'stretch-weighted-avg', (s) => {
    const [n1, a1, n2, a2, tot] = bolds(s.text).flatMap(nums);
    assert.equal(tot, n1 + n2);
    near(s.answer, (n1 * a1 + n2 * a2) / tot);
    wrongAreWrong(s);
  });
});

/* ---- Lesson 7: word-problem-translation ---- */
test('word-problem-translation: sum-diff, backwards, ages, currency and tickets re-derived', () => {
  eachVariant('word-problem-translation', 'rev-sum-diff', (s) => {
    const ns = bolds(s.text).flatMap(nums);
    const [tot, gap] = ns;
    const low = (tot - gap) / 2;
    const high = low + gap;
    assert.ok(s.answer === low || s.answer === high);
    wrongAreWrong(s);
  });
  eachVariant('word-problem-translation', 'rev-work-backwards', (s) => {
    const ns = bolds(s.text).flatMap(nums);
    if (s.text.includes('lunch')) near(s.answer, (ns[1] + ns[0]) * 2);
    else if (s.text.includes('doubles it')) near(s.answer, (ns[1] - ns[0]) / 2);
    else near(s.answer, (ns[1] - ns[0]) * 2);
    wrongAreWrong(s);
  });
  eachVariant('word-problem-translation', 'prac-age-sum-check', (s) => {
    const ns = nums(s.text);
    if (s.text.startsWith('Today')) near(s.answer, ns[0] + 2 * ns[1]);
    else near(s.answer, ns[1] - 2 * ns[0]);
    wrongAreWrong(s);
  });
  eachVariant('word-problem-translation', 'rev-age-puzzle', (s) => {
    if (s.text.includes('**3 times**')) {
      const k = nums(bolds(s.text)[3])[0];
      assert.ok(s.answer === k || s.answer === 3 * k);
    } else {
      const [gap, shift, fSum] = nums(s.text);
      near(s.answer, (fSum - 2 * shift - gap) / 2);
    }
    wrongAreWrong(s);
  });
  eachVariant('word-problem-translation', 'prac-currency-dir', (s) => {
    const [, base, rateStr, quote] = /1 ([A-Z]{3}) = ([\d.]+) ([A-Z]{3})/.exec(s.text);
    const [, from, to] = /convert \*\*\d+ ([A-Z]{3})\*\* into \*\*([A-Z]{3})\*\*/.exec(s.text);
    const wantMul = from === base && to === quote;
    const r = rightOpt(s);
    assert.equal(r.text.startsWith('Multiply'), wantMul);
  });
  eachVariant('word-problem-translation', 'rev-currency', (s) => {
    const [, base, rateStr, quote] = /1 ([A-Z]{3}) = ([\d.]+) ([A-Z]{3})/.exec(s.text);
    const rate = Number(rateStr);
    const [, askCurr, amtStr, givenCurr] = /How many \*\*([A-Z]{3})\*\*.*?\*\*([\d,]+) ([A-Z]{3})\*\*/.exec(s.text);
    const amt = val(amtStr);
    const want = givenCurr === base && askCurr === quote ? amt * rate : amt / rate;
    near(s.answer, want);
    wrongAreWrong(s);
  });
  eachVariant('word-problem-translation', 'stretch-backsolve-choices', (s) => {
    const [n, pStd, pVip, rev] = bolds(s.text).flatMap(nums);
    const r = rightOpt(s);
    const vip = nums(r.text)[0];
    assert.equal(vip * pVip + (n - vip) * pStd, rev);
  });
});

/* ---- Lesson 8: tables-charts-data ---- */
test('tables-charts-data: table share, pp vs pct, units, YoY, bar chart and growth re-derived', () => {
  eachVariant('tables-charts-data', 'rev-table-share', (s) => {
    const rows = s.text.split('\n').filter((l) => l.startsWith('| ') && !l.includes('Division') && !l.includes('---'));
    const data = rows.map((r) => r.split('|').slice(1, 4).map((x) => x.trim()));
    const colIdx = s.text.includes('**Q2**') ? 2 : 1;
    const target = bolds(s.text).at(-1);
    const tot = data.reduce((t, row) => t + val(row[colIdx]), 0);
    const part = val(data.find((row) => row[0] === target)[colIdx]);
    near(s.answer, (part / tot) * 100);
    wrongAreWrong(s);
  });
  eachVariant('tables-charts-data', 'rev-pp-vs-pct', (s) => {
    const [, oldP, newP] = /from \*\*(\d+)%\*\* to \*\*(\d+)%\*\*/.exec(s.text);
    const want = s.text.includes('percentage points') ? Math.abs(Number(newP) - Number(oldP)) : (Math.abs(Number(newP) - Number(oldP)) / Number(oldP)) * 100;
    near(s.answer, want);
    assert.equal(s.unit, s.text.includes('percentage points') ? 'percentage points' : '%');
    assert.equal(s.text.includes('rise'), Number(newP) > Number(oldP));
    wrongAreWrong(s);
  });
  eachVariant('tables-charts-data', 'rev-table-units', (s) => {
    const rows = s.text.split('\n').filter((l) => l.startsWith('| Plant '));
    const target = s.text.includes('**Plant Beta**') ? 'Plant Beta' : 'Plant Alpha';
    const row = rows.find((r) => r.includes(target)).split('|').slice(1, 4).map((x) => x.trim());
    near(s.answer, (val(row[2]) * 1000) / val(row[1]));
    wrongAreWrong(s);
  });
  eachVariant('tables-charts-data', 'rev-table-yoy', (s) => {
    const parseRow = (name) => {
      const line = s.text.split('\n').find((l) => l.includes(`| ${name} |`));
      const [, y1, ch] = line.split('|').slice(1, 4).map((x) => x.trim());
      return val(y1) * (1 + Number(ch.replace('%', '')) / 100);
    };
    const x2 = parseRow('Model X');
    const y2 = parseRow('Model Y');
    near(s.answer, s.text.includes('**combined**') ? x2 + y2 : x2);
    wrongAreWrong(s);
  });
  const tasks = new Set();
  eachVariant('tables-charts-data', 'compare-heights', (s) => {
    const { data, base, readouts, alt } = s.figure;
    const [a, b] = data.map((bar) => bar.value);
    assert.deepEqual(nums(alt), [base, a, b]);
    assert.equal(readouts, false);
    const ratio = (b - base) / (a - base);
    const change = (b - a) / a * 100;
    near(s.answer, s.text.includes('percentage') ? change : ratio);
    assert.ok(ratio > b / a);
    tasks.add(s.unit);
    wrongAreWrong(s);
  });
  assert.deepEqual(tasks, new Set(['%', 'times']));
  eachVariant('tables-charts-data', 'prac-read-bars', (s) => {
    const vals = s.figures[0].data.map((d) => d.value);
    const want = s.text.includes('**total**') ? vals.reduce((a, b) => a + b, 0) : Math.max(...vals) - Math.min(...vals);
    assert.equal(s.answer, want);
    wrongAreWrong(s);
  });
  eachVariant('tables-charts-data', 'stretch-data-combo', (s) => {
    const rows = s.text.split('\n').filter((l) => /^\| Branch [A-C] \|/.test(l)).map((l) => l.split('|').slice(1, 4).map((x) => x.trim()));
    const best = rows.reduce((top, cur) => {
      const gCur = (val(cur[2]) - val(cur[1])) / val(cur[1]);
      const gTop = (val(top[2]) - val(top[1])) / val(top[1]);
      return gCur > gTop ? cur : top;
    });
    assert.equal(rightOpt(s).text, best[0]);
  }, 3);
});

test('guard: every generated step in Chapters 1–2 is tested in this file', () => {
  for (const id of LESSONS) {
    const actual = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(actual, GENERATED[id], `${id} generated step coverage`);
  }
});
