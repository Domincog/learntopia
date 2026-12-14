/**
 * Pure-logic unit tests for the five Aptitude & Cognitive Tests widgets:
 *   mental-split, series-diff, euler-circles, pattern-matrix, cube-net.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bridgePlan, rectPlan, percentPlan, examples as msExamples } from '../src/widgets/mental-split.js';
import { ALPHABET, EJOTY, letterPos, posLetter, analyzeSeries, examples as sdExamples } from '../src/widgets/series-diff.js';
import { circleDist, holdsRelation, evaluateEuler, examples as ecExamples } from '../src/widgets/euler-circles.js';
import { xorLines, addLines, cleanCell, cellsMatch, examples as pmExamples } from '../src/widgets/pattern-matrix.js';
import {
  NETS, hingeFaces, foldNet, describeBlocks, flipDisplayedShape, oppositeIndex, isValidCubeView, ROTATE_SHAPES, transformCells, shapeSignature, examples as cnExamples,
} from '../src/widgets/cube-net.js';
import {
  flatVertexTriples, lineName, describeLines, describeCell,
} from '../content/courses/aptitude/helpers-spatial.js';
import { strips } from '../content/courses/aptitude/lessons/cube-nets-3d.js';

test('mental-split: bridgePlan preserves exact sum/difference across all strategies', () => {
  for (const [a, op, b] of [[47, '+', 38], [64, '+', 29], [92, '-', 39], [134, '-', 68], [203, '-', 67]]) {
    const want = op === '+' ? a + b : a - b;
    for (const strat of ['bridge', 'round', 'tens']) {
      const p = bridgePlan(a, op, b, strat);
      assert.equal(p.answer, want, `${a} ${op} ${b} (${strat})`);
      assert.equal(op === '+' ? p.mid + p.rest : p.mid - p.rest, want);
    }
    const custom = bridgePlan(a, op, b, 'bridge', 3);
    assert.equal(custom.answer, want);
    assert.equal(custom.jump, 3);
  }
  assert.equal(bridgePlan(56, '+', 27, 'bridge').mid, 60);
  assert.equal(bridgePlan(56, '+', 27, 'bridge').friendly, true);
});

test('mental-split: rectPlan and percentPlan compute exact partial products and percentages', () => {
  const r1 = rectPlan(23, 14, 20);
  assert.deepEqual([r1.part1, r1.part2, r1.answer, r1.overshoot], [280, 42, 322, false]);
  const r2 = rectPlan(19, 16, 20);
  assert.deepEqual([r2.part1, r2.part2, r2.answer, r2.overshoot], [320, -16, 304, true]);

  const p1 = percentPlan(240, [10, 10, 10, 5], 35);
  assert.equal(p1.percent, 35);
  assert.equal(p1.value, 84);
  assert.equal(p1.matchesTarget, true);
  assert.equal(percentPlan(240, [10, 5], 35).matchesTarget, false);
});

test('series-diff: alphabet positions wrap cleanly and EJOTY marks multiples of 5', () => {
  assert.equal(ALPHABET.length, 26);
  assert.deepEqual([...EJOTY], [5, 10, 15, 20, 25]);
  assert.equal(letterPos('A'), 1);
  assert.equal(letterPos('e'), 5);
  assert.equal(letterPos('Z'), 26);
  assert.equal(posLetter(27), 'A');
  assert.equal(posLetter(0), 'Z');
  assert.equal(posLetter(-1), 'Y');

  const an = analyzeSeries([3, 6, 11, 18, 27]);
  assert.deepEqual(an.diff1, [3, 5, 7, 9]);
  assert.deepEqual(an.diff2, [2, 2, 2]);
  const geo = analyzeSeries([3, 6, 12, 24]);
  assert.deepEqual(geo.ratios, [2, 2, 2]);
});

test('euler-circles: categorical relations and counterexample detection', () => {
  const A = { id: 'A', x: 185, y: 120, r: 40 };
  const B = { id: 'B', x: 240, y: 120, r: 96 };
  const C_in = { id: 'C', x: 245, y: 120, r: 48 };
  const C_out = { id: 'C', x: 340, y: 120, r: 48 };
  const C_far = { id: 'C', x: 410, y: 120, r: 48 };
  assert.equal(circleDist(A, B), 55);
  assert.equal(holdsRelation('all', A, B), true);
  assert.equal(holdsRelation('all', B, A), false);

  const premises = [{ kind: 'all', a: 'A', b: 'B' }, { kind: 'some', a: 'B', b: 'C' }];
  const claim = { kind: 'some', a: 'A', b: 'C' };
  assert.equal(evaluateEuler({ A, B, C: C_in }, premises, claim).counterexample, false);
  assert.equal(evaluateEuler({ A, B, C: C_out }, premises, claim).counterexample, true);
  assert.equal(evaluateEuler({ A, B, C: C_far }, premises, claim).premisesOk, false);
});

test('pattern-matrix: xorLines, addLines and cell matching', () => {
  assert.deepEqual(xorLines(['N', 'E'], ['E', 'S']), ['N', 'S']);
  assert.deepEqual(xorLines(['N', 'E', 'W'], ['E', 'S']), ['N', 'S', 'W']);
  assert.deepEqual(addLines(['N', 'E'], ['E', 'S']), ['E', 'N', 'S']);
  assert.equal(cellsMatch({ shape: 'arrow', rot: 450, lines: ['E', 'N'] }, { shape: 'arrow', rot: 90, lines: ['N', 'E'] }), true);
  assert.equal(cleanCell({ rot: -90 }).rot, 270);
});

test('helpers-spatial: describeLines and describeCell use human-readable names with zero raw codes', () => {
  const allCodes = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'T', 'R', 'B', 'L', 'H', 'V', 'D1', 'D2'];
  for (const code of allCodes) {
    const readable = lineName(code);
    assert.notEqual(readable, code, `${code} must map to a plain-English label`);
    assert.ok(readable.length >= 6, `${code} -> "${readable}"`);
  }
  const desc = describeCell({ shape: 'none', lines: allCodes });
  assert.equal(/\b(NW|NE|SW|SE|D1|D2)\b/.test(desc), false, `no raw diagonal/compass codes in "${desc}"`);
  assert.equal(/\b[NESWTBLRHV]\b/.test(desc), false, `no standalone single-letter codes in "${desc}"`);
  assert.equal(describeLines(['N', 'T']), 'up spoke, top edge');
});

test('cube-net: all 6 standard nets fold validly with symmetric opposites and 24 right-handed triples', () => {
  for (const name of Object.keys(NETS)) {
    const f = foldNet(name);
    assert.equal(f.valid, true, `${name} is a valid cube net`);
    assert.equal(f.triples.length, 24, `${name} has 24 right-handed corner views`);
    for (let i = 0; i < 6; i++) {
      const opp = oppositeIndex(name, i);
      assert.notEqual(opp, i);
      assert.equal(oppositeIndex(name, opp), i, `${name}: opposite is an involution`);
    }
    for (const [t, l, r] of f.triples) {
      assert.equal(isValidCubeView(name, t, l, r), true);
      assert.equal(isValidCubeView(name, t, r, l), false, `${name}: mirrored corner [${t},${r},${l}] must be invalid`);
      assert.notEqual(f.opposite[t], l);
      assert.notEqual(f.opposite[t], r);
      assert.notEqual(f.opposite[l], r);
    }
  }
  // A 2x3 solid rectangle is NOT a valid cube net!
  assert.equal(foldNet([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]).valid, false);
});

test('folding preserves each edge, then closes at eight vertices whichever face stays still', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} vs ${b}`);
  const dot = (a, b) => a.reduce((sum, x, j) => sum + x * b[j], 0);
  const corner = (f, u, v) => f.center.map((x, j) => x + (f.u[j] * u + f.v[j] * v) / 2);
  for (const coords of Object.values(NETS)) {
    for (let root = 0; root < 6; root++) {
      for (let pct = 0; pct <= 100; pct += 5) {
        const frames = hingeFaces(coords, pct, root);
        const vertices = new Map();
        for (const f of frames) {
          for (const a of [f.u, f.v, f.n]) near(dot(a, a), 1);
          near(dot(f.u, f.v), 0);
          near(dot(f.u, f.n), 0);
          near(dot(f.v, f.n), 0);
          if (!pct) assert.deepEqual(f.center, [f.c - coords[root][1], f.r - coords[root][0], 0]);
          for (const g of frames) {
            const u = g.c - f.c, v = g.r - f.r;
            if (Math.abs(u) + Math.abs(v) !== 1) continue;
            near(dot(f.n, g.n), Math.cos(pct * Math.PI / 200));
            // Both endpoints coincide throughout the fold.
            for (const k of [-1, 1]) {
              const a = corner(f, u || k, v || k);
              const b = corner(g, -u || k, -v || k);
              a.forEach((x, i) => near(x, b[i]));
            }
          }
          if (pct === 100) {
            f.center.forEach((x, j) => near(x - f.n[j] / 2, j === 2 ? 0.5 : 0));
            for (const u of [-1, 1]) for (const v of [-1, 1]) {
              const key = corner(f, u, v).join(',');
              vertices.set(key, (vertices.get(key) || 0) + 1);
            }
          }
        }
        if (pct === 100) {
          assert.equal(vertices.size, 8);
          for (const n of vertices.values()) assert.equal(n, 3);
        }
      }
    }
  }
});

test('worked paths on every net follow real seams and pair exactly the opposite sides', () => {
  for (const [name, coords] of Object.entries(NETS)) {
    const { opposite } = foldNet(name);
    const pairs = strips[name];
    const endpoints = new Set();
    for (const path of pairs) {
      const first = path[0], last = path.at(-1);
      assert.equal(opposite[first], last);
      endpoints.add(first);
      endpoints.add(last);
      if (path.length === 2) {
        assert.equal(endpoints.size, 6, 'the last two can be deduced only after finding two other pairs');
        continue;
      }
      const moves = path.slice(1).map((id, i) => coords[id].map((x, j) => x - coords[path[i]][j]));
      for (const [x, y] of moves) assert.equal(Math.abs(x) + Math.abs(y), 1);
      assert.deepEqual(moves[0], moves.at(-1));
      if (moves.length > 2) {
        assert.equal(Math.abs(moves[0][0]) + Math.abs(moves[1][0]), 1, 'Z has a right angle');
        assert.deepEqual(moves[1], moves.at(-2));
      }
    }
    assert.equal(endpoints.size, 6);
  }
});

test('the mirror button flips the displayed shape left to right even after a turn', () => {
  for (const shape of Object.values(ROTATE_SHAPES)) {
    const cells = [...shape.cells, shape.dot];
    for (const mirror of [true, false]) for (const rot of [0, 90, 180, 270]) {
      const reflected = flipDisplayedShape(rot, mirror);
      const expected = transformCells(cells, rot, mirror).map(([r, c]) => [r, 3 - c]);
      assert.deepEqual(transformCells(cells, reflected.rot, reflected.mirror), expected);
      assert.deepEqual(flipDisplayedShape(reflected.rot, reflected.mirror), { rot, mirror });
    }
  }
});

test('spoken rotation choices locate the blocks and dot without disclosing the operation', () => {
  for (const shape of Object.values(ROTATE_SHAPES)) {
    const views = new Set();
    for (const mirror of [true, false]) for (const rot of [0, 90, 180, 270]) {
      const alt = describeBlocks(shape, rot, mirror);
      assert.doesNotMatch(alt, /turn|rotat|mirror|flip|°/i);
      const cells = [...alt.matchAll(/Row (\d), columns? ([^.]+)\./g)]
        .flatMap(([, r, cols]) => cols.match(/\d/g).map((c) => [r - 1, c - 1]));
      const { 1: row, 2: col } = alt.match(/Dot in row (\d), column (\d)/);
      assert.deepEqual(cells.sort(), transformCells(shape.cells, rot, mirror).sort());
      assert.deepEqual([row - 1, col - 1], transformCells([shape.dot], rot, mirror)[0]);
      views.add(alt);
    }
    assert.equal(views.size, 8);
  }
});

test('cube-net: flatVertexTriples yields >= 6 flat-corner triples per net matching 2D clockwise order', () => {
  for (const name of Object.keys(NETS)) {
    const coords = NETS[name];
    const flat = flatVertexTriples(name);
    assert.ok(flat.length >= 6, `${name} has ${flat.length} flat-vertex triples (expected >= 6)`);
    for (const [t, l, r] of flat) {
      assert.equal(isValidCubeView(name, t, l, r), true, `${name}: [${t},${l},${r}] is valid 3D`);
      const cells = [coords[t], coords[l], coords[r]];
      const minR = Math.min(...cells.map(([row]) => row));
      const maxR = Math.max(...cells.map(([row]) => row));
      const minC = Math.min(...cells.map(([, col]) => col));
      const maxC = Math.max(...cells.map(([, col]) => col));
      assert.equal(maxR - minR, 1, `${name}: [${t},${l},${r}] shares flat corner row`);
      assert.equal(maxC - minC, 1, `${name}: [${t},${l},${r}] shares flat corner col`);
      // Verify 2D screen clockwise order around shared vertex (minR+1, minC+1) equals Top -> Right -> Left!
      const vr = minR + 1;
      const vc = minC + 1;
      const cw = [t, l, r].slice().sort((a, b) => {
        const [ra, ca] = coords[a];
        const [rb, cb] = coords[b];
        return Math.atan2(ra + 0.5 - vr, ca + 0.5 - vc) - Math.atan2(rb + 0.5 - vr, cb + 0.5 - vc);
      });
      const rotCw = [
        `${cw[0]},${cw[1]},${cw[2]}`,
        `${cw[1]},${cw[2]},${cw[0]}`,
        `${cw[2]},${cw[0]},${cw[1]}`,
      ];
      assert.ok(rotCw.includes(`${t},${r},${l}`), `${name}: Top(${t})->Right(${r})->Left(${l}) must match flat clockwise order ${cw}`);
    }
  }
});

test('cube-net: all 6 rotation shapes are strictly chiral with 4 distinct orientations', () => {
  for (const [name, s] of Object.entries(ROTATE_SHAPES)) {
    const rots = [0, 90, 180, 270].map((r) => shapeSignature(transformCells(s.cells, r, false), transformCells([s.dot], r, false)[0]));
    const mirs = [0, 90, 180, 270].map((r) => shapeSignature(transformCells(s.cells, r, true), transformCells([s.dot], r, true)[0]));
    assert.equal(new Set(rots).size, 4, `${name} has 4 distinct rotations`);
    assert.equal(rots.some((x) => mirs.includes(x)), false, `${name} is chiral (no rotation equals any mirror flip)`);
  }
});

test('every new widget exports non-empty gallery examples', () => {
  for (const list of [msExamples, sdExamples, ecExamples, pmExamples, cnExamples]) {
    assert.ok(Array.isArray(list) && list.length >= 1);
  }
});
