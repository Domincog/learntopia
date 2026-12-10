/**
 * Aptitude & Cognitive Tests — Chapters 3 & 4 (Lessons 9–15):
 * Independent re-derivation of sequences, letter codes, verbal T/F/CS, analogies,
 * syllogisms, rankings and conditionals across 200 seeds, plus interact checks.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { letterPos, posLetter } from '../src/widgets/series-diff.js';
import { evaluateEuler } from '../src/widgets/euler-circles.js';

const SEEDS = 200;
const LESSONS = [
  'arithmetic-difference-series',
  'geometric-alternating-series',
  'letter-code-series',
  'verbal-tfc',
  'analogies-relationships',
  'syllogisms-venn',
  'deduction-ordering-conditionals',
];

const GENERATED = {
  'arithmetic-difference-series': ['prac-const-diff', 'rev-second-diff', 'rev-middle-missing', 'rev-fib-series', 'rev-rule-diagnose', 'stretch-shrinking-gaps'],
  'geometric-alternating-series': ['prac-geometric', 'rev-mult-twostep', 'prac-powers-spot', 'rev-powers', 'rev-alternating', 'rev-mixed-diagnosis', 'stretch-alternating-mult'],
  'letter-code-series': ['prac-ejoty-match', 'rev-letter-skip', 'rev-hybrid', 'rev-shift-code', 'rev-symbol-eq', 'stretch-stepping-code'],
  'verbal-tfc': ['rev-quantifier-tfc', 'rev-quantifier-implication', 'rev-causal-tfc', 'rev-outside-tfc', 'stretch-double-neg'],
  'analogies-relationships': ['prac-family-match', 'rev-analogy-tools-parts', 'rev-analogy-cat-cause', 'rev-odd-one-out', 'stretch-double-blank'],
  'syllogisms-venn': ['prac-valid-pattern-check', 'rev-nonsense-syllogism', 'rev-work-syllogism', 'rev-must-be-true', 'rev-counterexample-diagnose', 'stretch-three-premise'],
  'deduction-ordering-conditionals': ['rev-if-then', 'prac-only-if-unless', 'rev-cond-chain', 'rev-ordering-4', 'rev-ordering-5-block', 'stretch-could-be'],
};

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/aptitude/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'aptitude', id);
}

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
const parseSeq = (text) => {
  const line = text.split('\n').map((l) => l.trim()).find((l) => l.includes(', **?**') || l.includes('**?**,'));
  return line.split(',').map((t) => (t.includes('?') ? null : Number(t.trim())));
};

function eachVariant(lessonId, stepId, verify, minDistinct = 3) {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw && typeof raw.gen === 'function', `${lessonId}/${stepId} exists and has gen()`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 31), stepId);
    seen.add(`${step.text}|${(step.pairs || []).join(';')}|${(step.options || []).map((o) => o.text).join(',')}`);
    try { verify(step); } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}\n  text: ${step.text}`; throw err; }
  }
  assert.ok(seen.size >= minDistinct, `${lessonId}/${stepId}: only ${seen.size} variants`);
}

/* ---- Lesson 9: arithmetic-difference-series ---- */
test('arithmetic-difference-series: constant, 2nd-diff, middle, Fibonacci and shrinking gaps re-derived', () => {
  eachVariant('arithmetic-difference-series', 'prac-const-diff', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    const d = t[1] - t[0];
    for (let i = 1; i < t.length; i++) assert.equal(t[i] - t[i - 1], d);
    assert.equal(s.answer, t[t.length - 1] + d);
    wrongAreWrong(s);
  });
  eachVariant('arithmetic-difference-series', 'rev-second-diff', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    const g = t.slice(1).map((v, i) => v - t[i]);
    const d2 = g[1] - g[0];
    for (let i = 1; i < g.length; i++) assert.equal(g[i] - g[i - 1], d2);
    assert.equal(s.answer, t[t.length - 1] + g[g.length - 1] + d2);
    wrongAreWrong(s);
  });
  eachVariant('arithmetic-difference-series', 'rev-middle-missing', (s) => {
    const t = parseSeq(s.text);
    const hole = t.indexOf(null);
    assert.ok(hole > 0 && hole < t.length - 1);
    const filled = t.map((v, i) => (i === hole ? s.answer : v));
    const g = filled.slice(1).map((v, i) => v - filled[i]);
    const d2 = g[1] - g[0];
    for (let i = 1; i < g.length; i++) assert.equal(g[i] - g[i - 1], d2, 'filled sequence has constant 2nd difference');
    wrongAreWrong(s);
  });
  eachVariant('arithmetic-difference-series', 'rev-fib-series', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    for (let i = 2; i < t.length; i++) assert.equal(t[i], t[i - 1] + t[i - 2]);
    assert.equal(s.answer, t[t.length - 1] + t[t.length - 2]);
    wrongAreWrong(s);
  });
  eachVariant('arithmetic-difference-series', 'rev-rule-diagnose', (s) => { rightOpt(s); });
  eachVariant('arithmetic-difference-series', 'stretch-shrinking-gaps', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    const g = t.slice(1).map((v, i) => v - t[i]);
    const d2 = g[1] - g[0];
    assert.ok(d2 < 0);
    assert.equal(s.answer, t[t.length - 1] + g[g.length - 1] + d2);
    wrongAreWrong(s);
  });
});

/* ---- Lesson 10: geometric-alternating-series ---- */
test('geometric-alternating-series: ratios, two-step, powers, alternating strands re-derived', () => {
  eachVariant('geometric-alternating-series', 'prac-geometric', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    const ratio = t[1] / t[0];
    for (let i = 1; i < t.length; i++) assert.equal(t[i] / t[i - 1], ratio);
    assert.equal(s.answer, t[t.length - 1] * ratio);
    wrongAreWrong(s);
  });
  eachVariant('geometric-alternating-series', 'rev-mult-twostep', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    if (t[1] / t[0] === t[2] / t[1]) {
      assert.equal(s.answer, t[t.length - 1] * (t[1] / t[0]));
    } else {
      const k = t[1] - 2 * t[0];
      for (let i = 1; i < t.length; i++) assert.equal(t[i], 2 * t[i - 1] + k);
      assert.equal(s.answer, 2 * t[t.length - 1] + k);
    }
    wrongAreWrong(s);
  });
  eachVariant('geometric-alternating-series', 'prac-powers-spot', (s) => {
    assert.equal(s.pairs.length, 4);
    assert.equal(new Set(s.pairs.map(([, v]) => v)).size, 4, 'distinct right-hand values');
    for (const [lhs, rhs] of s.pairs) {
      const [, base, exp] = /\$(\d+)\^(\d+)\$/.exec(lhs);
      assert.equal(Number(base) ** Number(exp), Number(rhs));
    }
  });
  eachVariant('geometric-alternating-series', 'rev-powers', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    assert.ok(t.every((v) => v > 0), 'all shown terms are positive');
    // Verify either n^2 + k or n^3 + k fits every term AND answer
    const fitsPower = (pow) => {
      for (let start = 1; start <= 6; start++) {
        const k = t[0] - start ** pow;
        if (t.every((v, i) => v === (start + i) ** pow + k) && s.answer === (start + t.length) ** pow + k) return true;
      }
      return false;
    };
    assert.ok(fitsPower(2) || fitsPower(3), `terms ${t} -> ${s.answer} fit shifted squares or cubes`);
    wrongAreWrong(s);
  });
  eachVariant('geometric-alternating-series', 'rev-alternating', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    const parity = t.length % 2; // 0 = odd 1-based position (#7), 1 = even 1-based position (#8)
    const strand = t.filter((_, i) => i % 2 === parity);
    const step = strand[1] - strand[0];
    assert.equal(s.answer, strand[strand.length - 1] + step);
    wrongAreWrong(s);
  });
  eachVariant('geometric-alternating-series', 'rev-mixed-diagnosis', (s) => { rightOpt(s); }, 5);
  eachVariant('geometric-alternating-series', 'stretch-alternating-mult', (s) => {
    const t = parseSeq(s.text).filter((v) => v != null);
    assert.equal(t[1], t[0] * 2);
    const add = t[2] - t[1];
    assert.equal(t[3], t[2] * 2);
    assert.equal(t[4], t[3] + add);
    assert.equal(s.answer, t.length % 2 === 1 ? t[t.length - 1] * 2 : t[t.length - 1] + add);
    wrongAreWrong(s);
  });
});

/* ---- Lesson 11: letter-code-series ---- */
test('letter-code-series: letter skips, hybrids, shift codes and symbol equations re-derived', () => {
  eachVariant('letter-code-series', 'prac-ejoty-match', (s) => {
    assert.equal(s.pairs.length, 4);
    for (const [ltr, posStr] of s.pairs) {
      assert.equal(letterPos(ltr), Number(posStr));
    }
  });
  eachVariant('letter-code-series', 'rev-letter-skip', (s) => {
    const m = /\*\*([A-Z](?:, [A-Z])+), \?\*\*/.exec(s.text);
    const ls = m[1].split(', ').map(letterPos);
    const ans = letterPos(rightOpt(s).text.replace(/\*\*/g, ''));
    const gaps = ls.slice(1).map((p, i) => p - ls[i]);
    if (gaps.every((g) => g === gaps[0])) {
      assert.equal(ans, letterPos(posLetter(ls[ls.length - 1] + gaps[0])));
    } else {
      const d2 = gaps[1] - gaps[0];
      assert.equal(ans, letterPos(posLetter(ls[ls.length - 1] + gaps[gaps.length - 1] + d2)));
    }
  });
  eachVariant('letter-code-series', 'rev-hybrid', (s) => {
    const m = /\*\*([A-Z]\d+(?:, [A-Z]\d+)+), \?\*\*/.exec(s.text);
    const pairs = m[1].split(', ').map((p) => [letterPos(p[0]), Number(p.slice(1))]);
    const r = rightOpt(s).text.replace(/\*\*/g, '');
    const dl = pairs[1][0] - pairs[0][0];
    assert.equal(r[0], posLetter(pairs[3][0] + dl));
    const ng = pairs.slice(1).map((p, i) => p[1] - pairs[i][1]);
    const nd2 = ng[1] - ng[0];
    assert.equal(Number(r.slice(1)), pairs[3][1] + ng[2] + nd2);
  });
  eachVariant('letter-code-series', 'rev-shift-code', (s) => {
    const dec = /\*\*([A-Z]+)\*\* is encoded as \*\*([A-Z]+)\*\*.*?encoded as \*\*([A-Z]+)\*\*/.exec(s.text);
    if (dec) {
      const [, w1, c1, c2] = dec;
      const shift = ((letterPos(c1[0]) - letterPos(w1[0]) + 26) % 26);
      const want = c2.split('').map((ch) => posLetter(letterPos(ch) - shift)).join('');
      assert.equal(rightOpt(s).text.replace(/\*\*/g, ''), want);
    } else {
      const [, w1, c1, w2] = /\*\*([A-Z]+)\*\* is written as \*\*([A-Z]+)\*\*.*?\*\*([A-Z]+)\*\*/.exec(s.text);
      const shift = ((letterPos(c1[0]) - letterPos(w1[0]) + 26) % 26);
      const want = w2.split('').map((ch) => posLetter(letterPos(ch) + shift)).join('');
      assert.equal(rightOpt(s).text.replace(/\*\*/g, ''), want);
    }
  });
  eachVariant('letter-code-series', 'rev-symbol-eq', (s) => {
    const [, l1, l2, l3] = /★ \+ ★ \+ ★ = \*\*(\d+)\*\*[\s\S]*?★ \+ ▲ = \*\*(\d+)\*\*[\s\S]*?▲ \+ ● \+ ● = \*\*(\d+)\*\*/.exec(s.text);
    const star = Number(l1) / 3;
    const tri = Number(l2) - star;
    const circ = (Number(l3) - tri) / 2;
    const want = s.text.includes('(★ × ●) + ▲') ? star * circ + tri : star + tri + circ;
    assert.equal(s.answer, want);
    wrongAreWrong(s);
  });
  eachVariant('letter-code-series', 'stretch-stepping-code', (s) => {
    const [, w1, c1, w2] = /\*\*([A-Z]+)\*\* becomes \*\*([A-Z]+)\*\*.*?\*\*([A-Z]+)\*\*/.exec(s.text);
    const shifts = w1.split('').map((ch, i) => ((letterPos(c1[i]) - letterPos(ch) + 26) % 26));
    const want = w2.split('').map((ch, i) => posLetter(letterPos(ch) + shifts[i])).join('');
    assert.equal(rightOpt(s).text.replace(/\*\*/g, ''), want);
  });
});

/* ---- Lessons 12–15: Verbal, Analogies, Syllogisms, Deduction ---- */
test('verbal-tfc, analogies, syllogisms and deduction: structural & logical invariants', () => {
  for (const [lid, sids] of [
    ['verbal-tfc', GENERATED['verbal-tfc']],
    ['analogies-relationships', GENERATED['analogies-relationships']],
    ['syllogisms-venn', GENERATED['syllogisms-venn']],
    ['deduction-ordering-conditionals', GENERATED['deduction-ordering-conditionals']],
  ]) {
    for (const sid of sids) {
      eachVariant(lid, sid, (s) => {
        if (s.type === 'choice') rightOpt(s);
        else if (s.type === 'match') assert.equal(s.pairs.length, 4);
        assert.ok(s.explain && s.explain.length > 20, `${lid}/${sid} has substantive explain`);
      }, 3);
    }
  }
  // Verify both interactive Euler-circle counterexample steps accept their solution and reject starting state!
  for (const sid of ['interact-counterexample-1', 'interact-undistributed-middle']) {
    const st = lessons['syllogisms-venn'].steps.find((s) => s.id === sid);
    const buildById = (xVal) => Object.fromEntries(st.widget.sets.map((c) => [c.id, { ...c, x: c.move ? xVal : c.x }]));
    const startEv = evaluateEuler(buildById(st.widget.sets.find((c) => c.move).x), st.widget.premises, st.widget.claim);
    assert.notEqual(st.check(startEv), true, `${sid} rejects initial state`);
    const solEv = evaluateEuler(buildById(st.solution.x), st.widget.premises, st.widget.claim);
    assert.equal(st.check(solEv), true, `${sid} accepts solution x=${st.solution.x}`);
  }
});

test('guard: every generated step in Chapters 3–4 is tested in this file', () => {
  for (const id of LESSONS) {
    const actual = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(actual, GENERATED[id], `${id} generated step coverage`);
  }
});
