/**
 * Aptitude & Cognitive Tests — Chapters 5 & 6 (Lessons 16–20):
 * Independent verification of visual pattern sequences, Raven 3×3 matrices (Latin square,
 * progression, visual addition, XOR, intersection), 2D chiral rotations vs mirrors,
 * 3D cube-net folding & corner handedness, and the Lesson 20 mixed synthesis set.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import { xorLines, addLines, cleanCell, cellsMatch } from '../src/widgets/pattern-matrix.js';
import { foldNet, isValidCubeView, ROTATE_SHAPES, transformCells, shapeSignature, NETS } from '../src/widgets/cube-net.js';

const SEEDS = 200;
const LESSONS = [
  'visual-sequences-rules',
  'progressive-matrices',
  'rotations-reflections',
  'cube-nets-3d',
  'test-strategy-mixed',
];

const GENERATED = {
  'visual-sequences-rules': ['rev-single-rule-seq', 'rev-dot-perimeter', 'rev-two-rule-seq', 'rev-odd-visual', 'stretch-three-rules'],
  'progressive-matrices': ['rev-latin-matrix', 'rev-prog-matrix', 'rev-visual-add', 'rev-xor-matrix', 'stretch-keep-common'],
  'rotations-reflections': ['rev-find-rotation', 'rev-spot-mirror-odd', 'rev-180-vs-mirror', 'rev-paper-fold', 'locate-hole'],
  'cube-nets-3d': ['rev-pick-opposite', 'rev-impossible-cube', 'prac-corner-order-check', 'rev-valid-cube-hard', 'rev-z-rule-pair'],
  'test-strategy-mixed': ['prac-triage-pick', 'rev-strategy-elim', 'rev-mixed-numerical', 'mixed-rates-word', 'rev-mixed-sequence', 'mixed-verbal-logic', 'rev-mixed-spatial'],
};

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/aptitude/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'aptitude', id);
}

const rightOpt = (step) => {
  const r = step.options.filter((o) => o.correct);
  assert.equal(r.length, 1, 'exactly one correct option');
  for (const o of step.options) if (!o.correct) assert.ok(o.why && o.why.length > 10, 'wrong option has why');
  return r[0];
};
const figKey = (opt) => JSON.stringify(opt.figure || opt.text);
const distinctFigs = (step) => {
  const keys = step.options.map(figKey);
  assert.equal(new Set(keys).size, step.options.length, 'all visual choice options are distinct');
};
const assertNoRawLineCodes = (step) => {
  const texts = [
    step.text || '',
    step.explain || '',
    ...(step.hints || []),
    ...(step.figures || []).map((f) => f.alt || ''),
    ...(step.options || []).flatMap((o) => [o.text || '', o.why || '', o.figure?.alt || '']),
  ].join('\n');
  assert.equal(/\b(NW|NE|SW|SE)\b/.test(texts), false, `raw diagonal code leaked into text:\n${texts}`);
  assert.equal(/\([NESWTBLR](?:,\s*[NESWTBLR])+\)/.test(texts), false, `raw line code list leaked into text:\n${texts}`);
};
const sharesFlatCorner = (net, a, b, c) => {
  const coords = NETS[net];
  const cells = [coords[a], coords[b], coords[c]];
  const minR = Math.min(...cells.map(([r]) => r));
  const maxR = Math.max(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, col]) => col));
  const maxC = Math.max(...cells.map(([, col]) => col));
  return (maxR - minR) === 1 && (maxC - minC) === 1;
};

function eachVariant(lessonId, stepId, verify, minDistinct = 3) {
  const raw = lessons[lessonId].steps.find((s) => s.id === stepId);
  assert.ok(raw && typeof raw.gen === 'function', `${lessonId}/${stepId} exists and has gen()`);
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const step = resolveStep(raw, makeRng(seed * 7919 + 53), stepId);
    seen.add(`${step.text}|${JSON.stringify(step.figures)}|${JSON.stringify((step.options || []).map((o) => o.figure || o.text))}`);
    try { verify(step); } catch (err) { err.message = `${lessonId}/${stepId} (seed ${seed}): ${err.message}`; throw err; }
  }
  assert.ok(seen.size >= minDistinct, `${lessonId}/${stepId}: only ${seen.size} variants`);
}

/* ---- Lesson 16: visual-sequences-rules ---- */
test('visual-sequences-rules: 1-rule, dot, 2-rule, odd-one-out and 3-rule sequences re-verified', () => {
  eachVariant('visual-sequences-rules', 'rev-single-rule-seq', (s) => {
    assert.equal(s.options.length, 4, 'always 4 options');
    distinctFigs(s);
    const seq = s.figures[0].sequence.slice(0, 3).map(cleanCell);
    const ans = cleanCell(rightOpt(s).figure.cell);
    if (seq[0].rot !== seq[1].rot) {
      const step = (seq[1].rot - seq[0].rot + 360) % 360;
      assert.equal(ans.rot, (seq[2].rot + step) % 360);
    } else if (seq[0].count !== seq[1].count) {
      assert.equal(ans.count, seq[2].count + (seq[1].count - seq[0].count));
    } else {
      assert.equal(ans.fill, seq[0].fill);
    }
  });
  eachVariant('visual-sequences-rules', 'rev-dot-perimeter', (s) => {
    assert.equal(s.options.length, 4, 'always 4 distinct dot options');
    distinctFigs(s);
    const seq = s.figures[0].sequence.slice(0, 3).map(cleanCell);
    const ans = cleanCell(rightOpt(s).figure.cell);
    const step = (seq[1].dot - seq[0].dot + 8) % 8;
    assert.equal(ans.dot, (seq[2].dot + step) % 8);
  });
  eachVariant('visual-sequences-rules', 'rev-two-rule-seq', (s) => {
    assert.equal(s.options.length, 4);
    distinctFigs(s);
    const seq = s.figures[0].sequence.slice(0, 3).map(cleanCell);
    const ans = cleanCell(rightOpt(s).figure.cell);
    if (seq[0].shape === 'arrow') {
      const step = (seq[1].rot - seq[0].rot + 360) % 360;
      assert.equal(ans.rot, (seq[2].rot + step) % 360);
      assert.equal(ans.fill, seq[1].fill);
    } else {
      assert.equal(ans.shape, seq[1].shape);
      assert.equal(ans.count, 4);
    }
  });
  eachVariant('visual-sequences-rules', 'rev-odd-visual', (s) => {
    assert.equal(s.options.length, 4);
    distinctFigs(s);
    const odd = cleanCell(rightOpt(s).figure.cell);
    assert.ok(!s.text.includes(odd.shape));
    const rest = s.options.filter((o) => !o.correct).map((o) => cleanCell(o.figure.cell));
    const key = (c) => [c.count, c.fill, c.dot != null && c.dot % 2 === 0].join(',');
    assert.equal(new Set(rest.map(key)).size, 1);
    assert.notEqual(key(odd), key(rest[0]));
  });
  eachVariant('visual-sequences-rules', 'stretch-three-rules', (s) => {
    assert.equal(s.options.length, 4);
    distinctFigs(s);
    const seq = s.figures[0].sequence.slice(0, 3).map(cleanCell);
    const ans = cleanCell(rightOpt(s).figure.cell);
    assert.equal(ans.rot, (seq[2].rot + 90) % 360);
    assert.equal(ans.dot, (seq[2].dot + 6) % 8);
    assert.equal(ans.fill, seq[1].fill);
  });
  const inter = lessons['visual-sequences-rules'].steps.find((s) => s.id === 'interact-build-seq');
  assert.equal(inter.check(inter.solution), true);
  assert.notEqual(inter.check({ shape: 'square', dot: 6 }), true);
});

/* ---- Lesson 17: progressive-matrices ---- */
test('progressive-matrices: Latin square, progression, visual add, XOR and AND re-derived from grid', () => {
  eachVariant('progressive-matrices', 'rev-latin-matrix', (s) => {
    distinctFigs(s);
    const g = s.figures[0].grid;
    const ans = cleanCell(rightOpt(s).figure.cell);
    const rowShapes = [g[2][0].shape, g[2][1].shape, ans.shape];
    const colShapes = [g[0][2].shape, g[1][2].shape, ans.shape];
    const rowFills = [g[2][0].fill, g[2][1].fill, ans.fill];
    const colFills = [g[0][2].fill, g[1][2].fill, ans.fill];
    assert.equal(new Set(rowShapes).size, 3);
    assert.equal(new Set(colShapes).size, 3);
    assert.equal(new Set(rowFills).size, 3);
    assert.equal(new Set(colFills).size, 3);
  });
  eachVariant('progressive-matrices', 'rev-prog-matrix', (s) => {
    distinctFigs(s);
    const g = s.figures[0].grid;
    const ans = cleanCell(rightOpt(s).figure.cell);
    if (g[0][0].shape === 'arrow') {
      assert.equal(ans.fill, g[2][0].fill);
      assert.equal(ans.rot, (g[2][1].rot + 90) % 360);
    } else {
      assert.equal(ans.shape, g[2][0].shape);
      assert.equal(ans.count, g[0][2].count);
      assert.equal(ans.fill, g[0][2].fill);
    }
  });
  eachVariant('progressive-matrices', 'rev-visual-add', (s) => {
    distinctFigs(s);
    assertNoRawLineCodes(s);
    const g = s.figures[0].grid;
    const ans = cleanCell(rightOpt(s).figure.cell);
    assert.deepEqual(ans.lines, addLines(g[2][0].lines, g[2][1].lines));
  });
  eachVariant('progressive-matrices', 'rev-xor-matrix', (s) => {
    distinctFigs(s);
    assertNoRawLineCodes(s);
    const g = s.figures[0].grid;
    const ans = cleanCell(rightOpt(s).figure.cell);
    assert.deepEqual(ans.lines, xorLines(g[2][0].lines, g[2][1].lines));
  });
  eachVariant('progressive-matrices', 'stretch-keep-common', (s) => {
    distinctFigs(s);
    assertNoRawLineCodes(s);
    const g = s.figures[0].grid;
    const ans = cleanCell(rightOpt(s).figure.cell);
    const inter = g[2][0].lines.filter((x) => g[2][1].lines.includes(x)).sort();
    assert.deepEqual(ans.lines, inter);
  });
  for (const sid of ['interact-latin-build', 'interact-xor-build']) {
    const st = lessons['progressive-matrices'].steps.find((s) => s.id === sid);
    assert.equal(st.check(st.solution), true);
  }
});

test('both example rows distinguish all three overlap rules without naming one in the question', () => {
  for (const [sid, rule] of [['rev-visual-add', 0], ['rev-xor-matrix', 1], ['stretch-keep-common', 2]]) {
    eachVariant('progressive-matrices', sid, (s) => {
      const fig = s.figures[0];
      assert.doesNotMatch(s.text + ' ' + fig.alt, /addition|xor|intersection|common|cancel/i);
      assert.equal(new Set(s.options.map((o) => o.figure.alt)).size, 4);
      for (const [a, b, c] of fig.grid) {
        const union = [...new Set([...a.lines, ...b.lines])].sort();
        const both = a.lines.filter((x) => b.lines.includes(x)).sort();
        const once = union.filter((x) => !both.includes(x));
        assert.ok(both.length && a.lines.length > both.length && b.lines.length > both.length);
        const result = c || rightOpt(s).figure.cell;
        assert.deepEqual([...result.lines].sort(), [union, once, both][rule]);
      }
    });
  }
});

/* ---- Lesson 18: rotations-reflections ---- */
test('rotations-reflections: chiral signatures, visual flips and paper-folding layers re-verified', () => {
  const sigOf = (fig) => {
    const b = ROTATE_SHAPES[fig.shape];
    return shapeSignature(transformCells(b.cells, fig.rot, fig.mirror), transformCells([b.dot], fig.rot, fig.mirror)[0]);
  };
  eachVariant('rotations-reflections', 'rev-find-rotation', (s) => {
    distinctFigs(s);
    const target = s.figures[0];
    const base = ROTATE_SHAPES[target.shape];
    const validSigs = new Set([0, 90, 180, 270].map((r) => shapeSignature(transformCells(base.cells, r, false), transformCells([base.dot], r, false)[0])));
    const r = rightOpt(s);
    assert.ok(validSigs.has(sigOf(r.figure)), 'correct option is a true rotation');
    for (const o of s.options) if (!o.correct) assert.equal(validSigs.has(sigOf(o.figure)), false, 'distractor is mirrored');
  });
  eachVariant('rotations-reflections', 'rev-spot-mirror-odd', (s) => {
    distinctFigs(s);
    const target = s.figures[0];
    const base = ROTATE_SHAPES[target.shape];
    const validSigs = new Set([0, 90, 180, 270].map((r) => shapeSignature(transformCells(base.cells, r, false), transformCells([base.dot], r, false)[0])));
    const r = rightOpt(s);
    assert.equal(validSigs.has(sigOf(r.figure)), false, 'odd option is mirrored');
    for (const o of s.options) if (!o.correct) assert.ok(validSigs.has(sigOf(o.figure)), 'other options are pure rotations');
  });
  eachVariant('rotations-reflections', 'rev-180-vs-mirror', (s) => {
    assert.equal(s.options.length, 4);
    distinctFigs(s);
    const orig = cleanCell(s.figures[0].cell);
    const ans = cleanCell(rightOpt(s).figure.cell);
    const hDot = { 0: 2, 2: 0, 4: 6, 6: 4 };
    const vDot = { 0: 6, 6: 0, 2: 4, 4: 2 };
    const rDot = { 0: 4, 4: 0, 2: 6, 6: 2 };
    const hRot = { 0: 0, 180: 180, 90: 270, 270: 90 };
    const vRot = { 90: 90, 270: 270, 0: 180, 180: 0 };
    if (s.text.includes('horizontal flip')) {
      assert.equal(ans.dot, hDot[orig.dot]);
      assert.equal(ans.rot, hRot[orig.rot]);
    } else if (s.text.includes('vertical flip')) {
      assert.equal(ans.dot, vDot[orig.dot]);
      assert.equal(ans.rot, vRot[orig.rot]);
    } else {
      assert.equal(ans.dot, rDot[orig.dot]);
      assert.equal(ans.rot, (orig.rot + 180) % 360);
    }
  }, 12);
  const seen = new Set();
  // The unfolded sheet on the teaching screen: every quarter mirrors its neighbours.
  const sheet = lessons['rotations-reflections'].steps.find((st) => st.id === 'teach-paper-fold').figure.grid.map((row) => row.map((c) => c.dot));
  const taught = sheet[1][1];
  const across = { 0: 2, 2: 0, 4: 6, 6: 4 };
  const down = { 0: 6, 6: 0, 2: 4, 4: 2 };
  assert.deepEqual(sheet, [[across[down[taught]], down[taught]], [across[taught], taught]]);
  eachVariant('rotations-reflections', 'locate-hole', (s) => {
    const corners = [[0, 0], [0, 1], [1, 1], [1, 0]];
    const [, quarter] = /just the \*\*(.*?)\*\* quarter/.exec(s.text);
    const start = s.figures[0].cell.dot;
    assert.notEqual(start, taught, 'the punch worked through on the teaching screen is not asked again');
    seen.add([quarter, start].join(','));
    const [row, col] = corners[start / 2];
    const target = [quarter.startsWith('top') ? 1 - row : row, quarter.endsWith('left') ? 1 - col : col];
    assert.deepEqual(corners[rightOpt(s).figure.cell.dot / 2], target);
    assert.deepEqual(s.options.map((o) => o.figure.cell.dot).sort(), [0, 2, 4, 6]);
  });
  assert.equal(seen.size, 9);
  eachVariant('rotations-reflections', 'rev-paper-fold', (s) => {
    const [, folds, holes] = /\*\*(\d+) times?\*\*.*?\*\*(\d+) small (?:separate )?holes?/.exec(s.text);
    assert.equal(s.answer, (2 ** Number(folds)) * Number(holes));
  });
});

/* ---- Lesson 19: cube-nets-3d ---- */
test('cube-nets-3d: opposite faces, impossible cubes, flat-corner 3D views and Z-pairs re-verified by 3D foldNet', () => {
  eachVariant('cube-nets-3d', 'rev-pick-opposite', (s) => {
    const { net, faces, highlight } = s.figures[0];
    const f = foldNet(net);
    const wantLabel = faces[f.opposite[highlight]].label;
    assert.equal(rightOpt(s).text, `Face **${wantLabel}**`);
  });
  eachVariant('cube-nets-3d', 'rev-impossible-cube', (s) => {
    const { net, faces } = s.figures[0];
    const idxOf = (face) => faces.findIndex((x) => x.label === face.label);
    const r = rightOpt(s);
    assert.equal(isValidCubeView(net, idxOf(r.figure.top), idxOf(r.figure.left), idxOf(r.figure.right)), false, 'correct choice is truly impossible');
    for (const o of s.options) {
      if (!o.correct) assert.equal(isValidCubeView(net, idxOf(o.figure.top), idxOf(o.figure.left), idxOf(o.figure.right)), true, 'other cubes are truly valid');
    }
  });
  eachVariant('cube-nets-3d', 'prac-corner-order-check', (s) => {
    assert.equal(s.options.length, 2, 'guided 2-cube comparison');
    distinctFigs(s);
    const { net, faces } = s.figures[0];
    const idxOf = (face) => faces.findIndex((x) => x.label === face.label);
    const r = rightOpt(s);
    const [vt, vl, vr] = [idxOf(r.figure.top), idxOf(r.figure.left), idxOf(r.figure.right)];
    assert.equal(isValidCubeView(net, vt, vl, vr), true, 'correct cube is valid 3D');
    assert.equal(sharesFlatCorner(net, vt, vl, vr), true, 'chosen 3 faces genuinely meet at a flat corner on the net');
    for (const o of s.options) {
      if (!o.correct) assert.equal(isValidCubeView(net, idxOf(o.figure.top), idxOf(o.figure.left), idxOf(o.figure.right)), false, 'mirror twin is impossible');
    }
  });
  eachVariant('cube-nets-3d', 'rev-valid-cube-hard', (s) => {
    distinctFigs(s);
    const { net, faces } = s.figures[0];
    const idxOf = (face) => faces.findIndex((x) => x.label === face.label);
    const r = rightOpt(s);
    const [vt, vl, vr] = [idxOf(r.figure.top), idxOf(r.figure.left), idxOf(r.figure.right)];
    assert.equal(isValidCubeView(net, vt, vl, vr), true, 'correct choice is a true right-handed folded cube');
    assert.equal(sharesFlatCorner(net, vt, vl, vr), true, 'valid cube faces genuinely meet at a flat corner on the net');
    for (const o of s.options) {
      if (!o.correct) assert.equal(isValidCubeView(net, idxOf(o.figure.top), idxOf(o.figure.left), idxOf(o.figure.right)), false, 'distractor cube is genuinely impossible');
    }
  });
  const layouts = lessons['cube-nets-3d'].steps.find((st) => st.id === 'stretch-not-a-net');
  assert.equal(rightOpt(layouts).figure.type, 'cube-net');
  for (const o of layouts.options) assert.equal(foldNet(o.figure.coords).valid, !o.correct, o.figure.alt);
  eachVariant('cube-nets-3d', 'rev-z-rule-pair', (s) => {
    const { net, faces } = s.figures[0];
    const f = foldNet(net);
    const r = rightOpt(s).text.replace(/\*\*/g, '');
    const pairs = r.split(' · ').map((p) => p.split(' ↔ '));
    assert.equal(pairs.length, 3);
    for (const [a, b] of pairs) {
      const ia = faces.findIndex((x) => x.label === a);
      const ib = faces.findIndex((x) => x.label === b);
      assert.equal(f.opposite[ia], ib);
    }
  });
});

/* ---- Lesson 20: test-strategy-mixed ---- */
test('test strategy: time to return, expected gain, loss and break-even after elimination', () => {
  eachVariant('test-strategy-mixed', 'prac-triage-pick', (s) => {
    const [limit, n, keep] = s.text.match(/\d+/g).map(Number);
    assert.equal(s.answer * n, (limit - keep) * 60);
  });
  const outcomes = new Set();
  eachVariant('test-strategy-mixed', 'rev-strategy-elim', (s) => {
    const [n, options] = s.text.match(/\d+/g).map(Number);
    const drop = Number(/rule out \*\*(\d+)/.exec(s.text)?.[1] ?? 0);
    const penalty = Number(/wrong answer (?:scores|loses) \*\*([\d.]+)/.exec(s.text)[1]);
    const expected = n * ((1 + penalty) / (options - drop) - penalty);
    assert.ok(Math.abs(s.answer - expected) < 1e-8);
    assert.equal(s.keyboard, 'full');
    for (const [w] of s.wrong) assert.notEqual(s.answer, w);
    outcomes.add(Math.sign(s.answer));
  });
  assert.deepEqual(outcomes, new Set([-1, 0, 1]));
  const report = lessons['test-strategy-mixed'].steps.find((s) => s.id === 'stretch-capstone-synthesis');
  const rows = report.text.trim().split('\n').filter((l) => /North|South/.test(l));
  const changes = rows.map((l) => {
    const [a, p, b, q] = l.match(/\d+/g).map(Number);
    assert.ok(p > q);
    return (b * q - a * p) / 100;
  });
  assert.equal(report.answer, changes.reduce((x, y) => x + y));
});

test('mixed pacing subtracts the completed questions and the time for returns', () => {
  let seen = 0;
  eachVariant('test-strategy-mixed', 'mixed-rates-word', (s) => {
    if (s.unit !== 'seconds') return;
    const [done, total, minutes, reserve] = s.text.match(/\d+/g).map(Number);
    assert.equal(s.answer * (total - done), 60 * (minutes - reserve));
    seen++;
  });
  assert.ok(seen > 0);
});

test('test-strategy-mixed: every interleaved mixed step resolves cleanly with valid answers', () => {
  for (const sid of GENERATED['test-strategy-mixed']) {
    eachVariant('test-strategy-mixed', sid, (s) => {
      assertNoRawLineCodes(s);
      if (s.type === 'choice') {
        rightOpt(s);
        if (s.options.some((o) => o.figure)) distinctFigs(s);
      } else if (s.type === 'numeric') {
        assert.ok(Number.isFinite(s.answer));
        if (s.text.includes('out of 100')) assert.ok(s.answer <= 100, `5th test score ${s.answer} <= 100`);
      }
      assert.ok(s.explain && s.explain.length > 15);
    }, 3);
  }
  const cap = lessons['test-strategy-mixed'].steps.find((s) => s.id === 'interact-capstone-matrix');
  assert.equal(cap.check(cap.solution), true);
  assert.notEqual(cap.check({ shape: 'square', fill: 'solid', dot: 0 }), true);
  assert.ok(cellsMatch(cap.solution, { shape: 'square', fill: 'empty', dot: 0 }, ['shape', 'fill', 'dot']));
});

test('guard: every generated step in Chapters 5–6 is tested in this file', () => {
  for (const id of LESSONS) {
    const actual = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(actual, GENERATED[id], `${id} generated step coverage`);
  }
});
