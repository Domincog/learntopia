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
import { SYLLOGISMS, CONDITIONALS, TFC_ITEMS } from '../content/courses/aptitude/helpers-verbal.js';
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
  let lateMismatch = false;
  eachVariant('arithmetic-difference-series', 'rev-rule-diagnose', (s) => {
    const t = s.text.match(/\d+/g).map(Number);
    assert.equal(t.length, 5);
    const g = t.slice(1).map((x, i) => x - t[i]);
    const fixed = g.every((v) => v === g[0]);
    const growing = g[1] > g[0] && g.slice(1).every((x, i) => x - g[i] === g[1] - g[0]);
    const miss = t.findIndex((v, i) => i >= 2 && v !== t[i - 1] + t[i - 2]);
    assert.equal([fixed, growing, miss < 0].filter(Boolean).length, 1);
    const right = rightOpt(s).text;
    assert.equal(right.includes('stays'), fixed);
    assert.equal(right.includes('grows'), growing);
    assert.equal(right.includes('previous'), miss === -1);
    if (miss >= 2) {
      const why = s.options.find((o) => o.text.includes('previous')).why;
      assert.ok(why.includes(`term ${miss + 1}, ${t[miss - 2]} + ${t[miss - 1]} = ${t[miss - 2] + t[miss - 1]}`));
      lateMismatch ||= miss > 2;
    }
  });
  assert.ok(lateMismatch, 'the feedback must handle a rule that fits the first three terms');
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
  const families = new Set();
  eachVariant('geometric-alternating-series', 'rev-mixed-diagnosis', (s) => {
    const t = s.text.match(/\d+/g).map(Number);
    assert.equal(t.length, 6);
    const everyStep = (fn) => t.slice(1).every((v, i) => v === fn(t[i]));
    families.add(rightOpt(s).text.split(' (')[0]);
    for (const { text, correct } of s.options) {
      const nums = text.match(/\d+/g).map(Number);
      let fits;
      if (text.startsWith('Constant multiplier')) fits = everyStep((x) => x * nums[0]);
      else if (text.startsWith('Constant divisor')) fits = everyStep((x) => x / nums[0]);
      else if (text.startsWith('Two-step')) fits = everyStep((x) => x * nums[0] + nums[1]);
      else if (text.startsWith('Two alternating')) {
        fits = t.slice(2).every((v, i) => v - t[i] === (i % 2 ? -nums[1] : nums[0]));
      } else if (text.startsWith('Shifted squares')) {
        const add = (text.includes('−') ? -1 : 1) * nums[0];
        const start = Math.sqrt(t[0] - add);
        fits = Number.isInteger(start) && t.every((v, i) => v === (start + i) ** 2 + add);
      } else assert.fail(text);
      assert.equal(fits, !!correct, `${t} and ${text}`);
    }
  }, 5);
  assert.equal(families.size, 5);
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
    const [w1, c1, input] = [...s.text.matchAll(/\*\*([A-Z]+)\*\*/g)].map((m) => m[1]);
    const shifts = Array.from(w1, (ch, i) => (letterPos(c1[i]) - letterPos(ch) + 26) % 26);
    assert.equal(new Set(shifts).size, 1);
    const delta = (s.text.includes('original') ? -1 : 1) * shifts[0];
    const want = Array.from(input, (ch) => posLetter(letterPos(ch) + delta)).join('');
    assert.deepEqual(s.answers, [want, want.split('').join(' ')]);
    for (const [w] of s.wrong) assert.notEqual(w, want);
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

// Each of the eight regions of a three-circle diagram is occupied or empty.
const worlds = Array.from({ length: 256 }, (_, bits) =>
  Array.from({ length: 8 }, (_, i) => i).filter((i) => bits & (1 << i)));
const holds = (world, statement) => {
  const [, kind, first, neg, last] = /^(Some|All|No) ([ABC]) are (NOT )?([ABC])\.$/.exec(statement);
  const has = (person, group) => !!(person & (1 << 'ABC'.indexOf(group)));
  const members = world.filter((x) => has(x, first));
  const match = (x) => has(x, last) !== Boolean(neg);
  return kind === 'All' ? members.every(match) : kind === 'No' ? !members.some(match) : members.some(match);
};

test('test every syllogism against all possible memberships, including empty groups', () => {
  for (const form of SYLLOGISMS) {
    const fits = worlds.filter((w) => holds(w, form.p1('A', 'B')) && holds(w, form.p2('B', 'C')));
    assert.ok(fits.length);
    assert.equal(fits.every((w) => holds(w, form.claim('A', 'C'))), form.valid, form.id);
  }
});

test('real-word syllogisms: every verdict checked against all possible memberships', () => {
  const groups = [
    'rainmakers|clouds|made of copper', 'roses|flowers|fade quickly', 'salmon|fish|live in oceans',
    'squares|polygons|rectangles', 'penguins|birds|can fly', 'trains|planes|run on rails',
    'mammals|whales|live on land', 'teachers|parents|tired',
  ].map((g) => g.split('|'));
  const verdicts = new Map();
  eachVariant('syllogisms-venn', 'rev-work-syllogism', (s) => {
    const [p1, p2, claim] = [...s.text.matchAll(/(?:\d\. \*\*|\*")([^*"]+)(?:\*\*|"\*)/g)].map((m) => m[1]);
    const names = groups.find((g) => claim.includes(g[0]) && claim.includes(g[2]));
    assert.ok(names, claim);
    const symbolic = (sentence) => {
      const [, kind, rest] = /^(All|Some|No) (.+)\.$/.exec(sentence);
      const [first, last] = names.map((n, i) => [rest.indexOf(n), 'ABC'[i]]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]);
      return `${kind} ${first[1]} are ${/\bnot\b/.test(rest) ? 'NOT ' : ''}${last[1]}.`;
    };
    const fits = worlds.filter((w) => holds(w, symbolic(p1)) && holds(w, symbolic(p2)));
    assert.ok(fits.length);
    const valid = fits.every((w) => holds(w, symbolic(claim)));
    assert.equal(rightOpt(s).text.startsWith('Yes'), valid, claim);
    verdicts.set(claim, valid);
  }, 8);
  assert.equal(verdicts.size, 8);
  assert.equal([...verdicts.values()].filter(Boolean).length, 4);
});

test('a counterexample satisfies both premises and contradicts the claim', () => {
  eachVariant('syllogisms-venn', 'rev-counterexample-diagnose', (s) => {
    const runners = /\*\*([^*]+)\*\*/.exec(s.text)[1].split(' and ');
    for (const o of s.options) {
      const [, a, b] = /Singers — (.+)\. Dancers — (.+)\./.exec(o.text);
      const sing = a.split(' and ');
      const dance = b.split(' and ');
      const alsoSings = (name) => sing.includes(name);
      const first = s.text.includes('All runners') ? runners.every(alsoSings) : runners.some(alsoSings);
      const second = dance.some(alsoSings);
      const claim = runners.some((name) => dance.includes(name));
      assert.equal(first && second && !claim, o.correct === true, o.text);
    }
    rightOpt(s);
  });
});

test('all four directions of each conditional, including exact negations', () => {
  const seen = new Set();
  eachVariant('deduction-ordering-conditionals', 'rev-if-then', (s) => {
    const rule = CONDITIONALS.find((x) => s.text.includes(x.rule));
    const [, fact] = /Fact: \*\*(.*?)\*\*/.exec(s.text);
    const field = ['p', 'q', 'notP', 'notQ'].find((k) => rule[k] === fact);
    assert.ok(field);
    seen.add(rule.rule + field);
    const possible = [[true, true], [false, true], [false, false]]
      .map(([p, q]) => ({ p, q, notP: !p, notQ: !q })).filter((w) => w[field]);
    const query = field.toLowerCase().endsWith('p') ? ['q', 'notQ'] : ['p', 'notP'];
    const necessary = query.find((k) => possible.every((w) => w[k]));
    assert.equal(rightOpt(s).text, necessary ? rule[necessary] : 'Either case is possible.');
  });
  assert.equal(seen.size, 4 * CONDITIONALS.length);
  assert.equal(CONDITIONALS.find((x) => x.p.includes('5 kg')).notP, 'Parcel #42 weighs 5 kg or less.');
  assert.equal(CONDITIONALS.find((x) => x.p.includes('badge is red')).notP, 'Sam’s badge is not red.');
});

test('enumerate all 120 seatings and 24 rankings from the displayed clues', () => {
  const orders = (people) => people.length === 1 ? [people] : people.flatMap((name) =>
    orders(people.filter((p) => p !== name)).map((row) => [name, ...row]));
  const seen = new Set();
  eachVariant('deduction-ordering-conditionals', 'rev-ordering-5-block', (s) => {
    const people = s.text.split(' sit in seats')[0].split(', ');
    const fixed = [...s.text.matchAll(/\*\*(\w+)\*\* sits in seat (\d)/g)];
    const [, x, side, y] = /\*\*(\w+)\*\* sits immediately to the (left|right) of \*\*(\w+)\*\*/.exec(s.text);
    const ask = Number(/Who sits in \*\*seat (\d)/.exec(s.text)[1]) - 1;
    const valid = orders(people).filter((o) => fixed.every(([, name, n]) => o[n - 1] === name)
      && o.indexOf(x) - o.indexOf(y) === (side === 'left' ? -1 : 1));
    assert.equal(valid.length, 1);
    assert.equal(valid[0][ask], rightOpt(s).text);
    seen.add(fixed.map((m) => m[2]).sort().join('') + side);
  });
  assert.equal(seen.size, 12);
  eachVariant('deduction-ordering-conditionals', 'stretch-could-be', (s) => {
    const clues = [...s.text.matchAll(/\*\*(\w+)\*\* ranks ahead of \*\*(\w+)\*\*/g)];
    const people = [...new Set(clues.flatMap((m) => m.slice(1)))];
    const valid = orders(people).filter((o) => clues.every(([, x, y]) => o.indexOf(x) < o.indexOf(y)));
    assert.equal(valid.length, 3);
    for (const o of s.options) {
      const [, name, n] = /\*\*(\w+)\*\* is (\d)/.exec(o.text);
      assert.ok(valid.some((order) => order[n - 1] === name));
      assert.equal(valid.every((order) => order[n - 1] === name), o.correct === true);
    }
  });
});

test('changing only the evidence can change a causal verdict in either direction', () => {
  const market = TFC_ITEMS.filter((x) => x.id.startsWith('market-'));
  assert.equal(new Set(market.map((x) => x.statement)).size, 1);
  assert.deepEqual(new Set(market.map((x) => x.answer)), new Set(['True', 'False', 'Cannot Say']));
});

test('guard: every generated step in Chapters 3–4 is tested in this file', () => {
  for (const id of LESSONS) {
    const actual = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(actual, GENERATED[id], `${id} generated step coverage`);
  }
});
