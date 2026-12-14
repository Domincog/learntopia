/**
 * softmax-bars — from scores to probabilities, one row per class. Each row
 * shows the calculation for each class:
 *
 *     score  →  base to the power of the score  →  its share of the total
 *
 * The base is 2 (easy to do by hand) or e (what real systems use). Optional
 * sliders change single scores, add the same amount to every score, or divide
 * every score by a "temperature" first. With a right answer marked, the
 * cross-entropy loss, −ln(probability given to the right answer), is shown too.
 *
 * {
 *   type: 'softmax-bars',
 *   classes: ['cat', 'dog', 'fox'],   // two to five short names
 *   scores: [2, 1, 1],                // one score per class
 *   base: 2,                          // 2 or 'e'
 *   sliders: [0, 1, 2],               // which scores get a slider (keep all sliders together to three)
 *   range: { min: -3, max: 5, step: 1 },   // range of those sliders
 *   shift: { min: -4, max: 4, step: 1, value: 0 },         // a slider that adds the same amount to every score
 *   temperature: { min: 0.2, max: 4, step: 0.2, value: 1 },   // a slider: every score is divided by it first
 *                                     //   (a plain number fixes the temperature without a slider)
 *   target: 0,                        // index of the right answer: marks its row and shows the loss
 *   digits: 3,                        // decimal places for powers and ordinary shares
 *   compareLoss: true,                // also show the smallest loss observed
 *   static: false,                    // true: a picture without sliders
 * }
 *
 * State: { scores, shift, temperature, exponents, powers, total, probs, top, target, loss, tried }
 *   scores     the scores as they stand (single-score sliders and the shift included)
 *   exponents  scores ÷ temperature: what the base is raised to
 *   powers     base ^ exponent for every class, and their `total`
 *   probs      powers ÷ total: the probabilities (they add up to 1)
 *   top        index of the most probable class (the first one, if several tie)
 *   loss       −ln(probs[target]), the natural logarithm whatever the base (null without a target)
 *   bestScores, lowestLoss   best observed trial, in compareLoss mode
 *   tried      how many different settings the learner has looked at so far
 *
 * setState accepts { scores: [...], shift, temperature }, where `scores` are the scores before the shift is added.
 */
import { h, sliderRow, readout, clamp, tidy, addStyles, formatNumber } from './kit.js';
import { play } from '../core/audio.js';

addStyles('softmax-bars', `
  .widget-softmax-bars .sb-list { display: grid; gap: var(--s2); padding: 0; margin: 0; list-style: none; }
  .widget-softmax-bars .sb-item { border-bottom: 1px solid var(--hair); padding-bottom: var(--s2); font-variant-numeric: tabular-nums; }
  .widget-softmax-bars .sb-top, .widget-softmax-bars .sb-work { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 var(--s2); }
  .widget-softmax-bars .sb-work, .widget-softmax-bars .sb-total { color: var(--ink-2); font-size: var(--fs-sm); font-weight: 600; }
  .widget-softmax-bars .sb-work sup { line-height: 0; }
  .widget-softmax-bars .sb-track { display: block; height: 0.5rem; border-radius: var(--r); background: var(--sunken); margin: 0.3rem 0 0.22rem; overflow: hidden; }
  .widget-softmax-bars .sb-bar { display: block; height: 100%; background: var(--blue); }
  .widget-softmax-bars .is-target .sb-bar { background: var(--green); }
  .widget-softmax-bars .is-target .sb-name { color: var(--green-text); }
  .widget-softmax-bars .sb-total { text-align: end; }
`);

/** Softmax of a list of scores: base ^ (score / temperature), divided by the total. */
export function softmax(scores, { base = Math.E, temperature = 1 } = {}) {
  const exponents = scores.map((v) => v / temperature);
  const top = Math.max(...exponents);
  const powers = exponents.map((v) => Math.pow(base, v));
  const total = powers.reduce((t, v) => t + v, 0);
  // the shares are worked out from shifted exponents, so that very large scores do not overflow
  const safe = exponents.map((v) => Math.pow(base, v - top));
  const safeTotal = safe.reduce((t, v) => t + v, 0);
  return { exponents, powers, total, probs: safe.map((v) => v / safeTotal) };
}

export default function create(spec, env) {
  const classes = (spec.classes || ['A', 'B', 'C']).slice(0, 5).map(String);
  const k = classes.length;
  const base = spec.base === 2 ? 2 : Math.E;
  const baseName = spec.base === 2 ? '2' : 'e';
  const digits = spec.digits != null ? spec.digits : 3;
  const isStatic = !!spec.static || !!env.compact;
  const range = { min: -3, max: 5, step: 1, ...(spec.range || {}) };
  const sliderIdx = isStatic ? [] : (Array.isArray(spec.sliders) ? spec.sliders.filter((i) => i >= 0 && i < k) : []);
  const shiftDef = spec.shift && typeof spec.shift === 'object' ? { min: -4, max: 4, step: 1, value: 0, ...spec.shift } : null;
  const tempDef = spec.temperature && typeof spec.temperature === 'object' ? { min: 0.2, max: 4, step: 0.2, value: 1, ...spec.temperature } : null;
  const target = Number.isInteger(spec.target) && spec.target >= 0 && spec.target < k ? spec.target : null;
  let readOnly = !!env.readOnly;

  const raw = classes.map((_, i) => Number((spec.scores || [])[i]) || 0);
  let shift = shiftDef ? Number(shiftDef.value) || 0 : 0;
  let temperature = tempDef ? Number(tempDef.value) || 1 : (typeof spec.temperature === 'number' && spec.temperature > 0 ? spec.temperature : 1);
  const seen = new Set();
  let bestScores = null;
  let lowestLoss = Infinity;
  function compare(scores) {
    if (!spec.compareLoss || target == null) return;
    const loss = -Math.log(softmax(scores, { base, temperature }).probs[target]);
    if (loss < lowestLoss) {
      lowestLoss = loss;
      bestScores = scores.slice();
    }
  }
  function remember() {
    seen.add(JSON.stringify([raw, shift, temperature]));
    compare(raw.map((v) => v + shift));
  }

  const getState = () => {
    const scores = raw.map((v) => tidy(v + shift, 6));
    const sm = softmax(scores, { base, temperature });
    let top = 0;
    sm.probs.forEach((p, i) => { if (p > sm.probs[top] + 1e-12) top = i; });
    return {
      scores,
      shift,
      temperature,
      exponents: sm.exponents.map((v) => tidy(v, 6)),
      powers: sm.powers.map((v) => tidy(v, 6)),
      total: tidy(sm.total, 6),
      probs: sm.probs.map((v) => tidy(v, 6)),
      top,
      target,
      loss: target == null ? null : tidy(-Math.log(sm.probs[target]), 6),
      tried: seen.size,
      ...(bestScores ? { bestScores: bestScores.slice(), lowestLoss: tidy(lowestLoss, 6) } : {}),
    };
  };

  /* -------------------------------------------------------------- drawing */
  // Text can reflow at large font sizes. Keep the bars proportional even
  // for tiny shares, which have their own printed value above each bar.
  const fmt = (v, d = digits) => formatNumber(v, d);
  const withTemp = !!tempDef || temperature !== 1;
  const rows = classes.map((name, i) => {
    const isTarget = i === target;
    const score = h('span');
    const power = h('span');
    const bar = h('span.sb-bar');
    const prob = h('b.sb-prob');
    const label = h('b.sb-name', name + (isTarget ? ' (correct)' : ''));
    const item = h('li.sb-item', h('div.sb-top', label, prob),
      h('span.sb-track', { 'aria-hidden': 'true' }, bar), h('div.sb-work', score, power));
    if (isTarget) item.classList.add('is-target');
    return { item, score, power, bar, prob };
  });
  const list = h('ul.sb-list', { 'aria-label': 'Predicted probabilities' }, ...rows.map((row) => row.item));
  const totalText = h('div.sb-total');
  const controls = h('div.w-controls');
  const readouts = h('div.w-readouts');
  const el = h('div.w-frame', list, totalText, readouts, controls);
  if (env.compact) el.classList.add('is-compact');
  const roLoss = readout('loss now', { digits: 3, color: 'green' });
  const roBest = readout('lowest loss', { digits: 3 });
  if (target != null && !env.compact) {
    readouts.appendChild(roLoss.el);
    if (spec.compareLoss) readouts.appendChild(roBest.el);
  }

  function draw() {
    const st = getState();
    rows.forEach((row, i) => {
      const exponent = fmt(st.exponents[i]);
      const power = fmt(st.powers[i]);
      row.score.textContent = `${withTemp ? 'score ÷ T' : 'score'} ${exponent}`;
      row.power.replaceChildren(
        h('span', { 'aria-hidden': 'true' }, baseName, h('sup', exponent), ` ≈ ${power}`),
        h('span.sr-only', `${baseName} to the power ${exponent}, about ${power}`),
      );
      const p = st.probs[i];
      row.bar.style.width = `${p * 100}%`;
      const share = fmt(p, p < 0.01 || p > 0.99 ? 6 : digits);
      row.prob.textContent = share === '0' ? '<0.000001' : share === '1' ? '>0.999999' : share;
    });
    totalText.textContent = `Sum of powers ≈ ${fmt(st.total)}`;
    if (target != null) roLoss.set(st.loss);
    if (st.lowestLoss != null) roBest.set(st.lowestLoss);
  }

  /* ------------------------------------------------------------- controls */
  const scoreRows = {};
  let shiftRow = null;
  let tempRow = null;
  const changed = () => { remember(); play('tap'); draw(); env.onChange(getState()); };
  if (!isStatic) {
    for (const i of sliderIdx) {
      raw[i] = clamp(raw[i], range.min, range.max);
      scoreRows[i] = sliderRow({
        label: `score for “${classes[i]}”`, min: range.min, max: range.max, step: range.step, value: raw[i], color: i === target ? 'green' : 'blue',
        onInput: (v) => { if (readOnly) return; raw[i] = v; changed(); },
      });
      controls.appendChild(scoreRows[i].el);
    }
    if (shiftDef) {
      shiftRow = sliderRow({
        label: 'add to every score', min: shiftDef.min, max: shiftDef.max, step: shiftDef.step, value: shift, color: 'orange',
        onInput: (v) => { if (readOnly) return; shift = v; changed(); },
      });
      controls.appendChild(shiftRow.el);
    }
    if (tempDef) {
      tempRow = sliderRow({
        label: 'temperature $T$', min: tempDef.min, max: tempDef.max, step: tempDef.step, value: temperature, color: 'violet',
        onInput: (v) => { if (readOnly) return; temperature = v; changed(); },
      });
      controls.appendChild(tempRow.el);
    }
  }

  remember();
  draw();
  if (readOnly || isStatic) el.classList.add('is-readonly');

  return {
    el,
    getState,
    setState(next) {
      if (!next) return;
      if (Array.isArray(next.scores)) {
        next.scores.forEach((v, i) => {
          if (i >= k || typeof v !== 'number') return;
          raw[i] = scoreRows[i] ? clamp(v, range.min, range.max) : v;
          if (scoreRows[i]) scoreRows[i].set(raw[i]);
        });
      }
      if (typeof next.shift === 'number' && shiftDef) { shift = clamp(next.shift, shiftDef.min, shiftDef.max); if (shiftRow) shiftRow.set(shift); }
      if (typeof next.temperature === 'number' && next.temperature > 0) {
        temperature = tempDef ? clamp(next.temperature, tempDef.min, tempDef.max) : next.temperature;
        if (tempRow) tempRow.set(temperature);
      }
      if (Array.isArray(next.bestScores) && next.bestScores.length === k && next.bestScores.every(Number.isFinite)) {
        compare(next.bestScores);
      }
      remember();
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      el.classList.toggle('is-readonly', readOnly);
      for (const row of [...Object.values(scoreRows), shiftRow, tempRow]) if (row) row.setDisabled(readOnly);
    },
  };
}

export const examples = [
  {
    title: 'softmax-bars — by hand, with powers of 2',
    spec: { type: 'softmax-bars', classes: ['cat', 'dog', 'fox'], scores: [2, 1, 1], base: 2, sliders: [0, 1, 2] },
  },
  {
    title: 'softmax-bars — temperature',
    spec: { type: 'softmax-bars', classes: ['cat', 'dog', 'mat', 'rug'], scores: [1.386, 1.099, 0.693, 0], base: 'e', temperature: { min: 0.2, max: 4, step: 0.2, value: 1 } },
  },
  {
    title: 'softmax-bars — the loss for a right answer',
    spec: { type: 'softmax-bars', classes: ['cat', 'dog', 'fox'], scores: [1, 0, 0], base: 'e', sliders: [0, 1], range: { min: -4, max: 6, step: 0.5 }, target: 0 },
  },
];
