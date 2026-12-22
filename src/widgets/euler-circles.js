/**
 * euler-circles — interactive Euler circle diagrams for categorical logic and syllogisms.
 *
 * Shows two or three labelled sets (circles A, B, C) so a learner can see
 * "All A are B", "No A are B" and "Some A are B", and — crucially — move one
 * circle (with a slider or preset position buttons) to try to build a
 * counterexample: a legal diagram where every premise is true while a claimed
 * conclusion is false.
 *
 * {
 *   type: 'euler-circles',
 *   sets: [
 *     { id: 'A', label: 'Gloops', x: 200, y: 120, r: 44, color: 'blue' },
 *     { id: 'B', label: 'Bleeps', x: 250, y: 120, r: 92, color: 'teal' },
 *     { id: 'C', label: 'Zaps',   x: 345, y: 120, r: 52, color: 'orange', move: 'x', range: [195, 415] },
 *   ],
 *   premises: [
 *     { kind: 'all',  a: 'A', b: 'B', text: 'All Gloops are Bleeps' },
 *     { kind: 'some', a: 'B', b: 'C', text: 'Some Bleeps are Zaps' },
 *   ],
 *   claim: { kind: 'some', a: 'A', b: 'C', text: 'Some Gloops are Zaps' }, // optional conclusion to test
 *   static: false,
 * }
 *
 * Supported relation kinds: 'all' (A inside B), 'no' (disjoint), 'some' (overlap), 'some-not' (A not wholly inside B).
 *
 * State: { positions: { C: { x, y } }, premisesOk, claimHolds, counterexample, relations }
 *   premisesOk     true when every listed premise is satisfied by the current circles
 *   claimHolds     true/false when `claim` is given, null otherwise
 *   counterexample true when `premisesOk && claimHolds === false`
 *
 * setState accepts { positions: { C: { x, y } } } or { x } (moves the first movable circle).
 *
 * Keyboard: slider and preset buttons are native controls.
 */
import { frame, sliderRow, button, hue, s, h, clamp, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('euler-circles', `
  .widget-euler-circles .ec-status { display: flex; flex-wrap: wrap; gap: 0.45rem; justify-content: center; margin-top: 0.2rem; }
  .widget-euler-circles .ec-pill { font-size: 0.84rem; padding: 0.2rem 0.6rem; border-radius: 999px; border: 1.5px solid var(--hair); background: var(--surface); color: var(--ink); font-weight: 600; }
  .widget-euler-circles .ec-pill.is-ok { border-color: var(--green); background: var(--green-soft); color: var(--green-text); }
  .widget-euler-circles .ec-pill.is-bad { border-color: var(--red); background: var(--red-soft); color: var(--red-text); }
  .widget-euler-circles .ec-pill.is-claim { border-color: var(--orange); background: var(--orange-soft); color: var(--orange-text); }
`);

/** Euclidean distance between circle centres. */
export function circleDist(c1, c2) {
  return Math.hypot(c1.x - c2.x, c1.y - c2.y);
}

/** Check whether two circles (with x, y, r) satisfy a categorical relation. */
export function holdsRelation(kind, c1, c2, eps = 3) {
  if (!c1 || !c2) return false;
  const d = circleDist(c1, c2);
  if (kind === 'all') return d + c1.r <= c2.r + eps;
  if (kind === 'no') return d >= c1.r + c2.r - eps;
  if (kind === 'some') return d < c1.r + c2.r - eps;
  if (kind === 'some-not') return d + c1.r > c2.r + eps;
  return false;
}

/** Evaluate all premises and optional claim for a map of circles. */
export function evaluateEuler(byId, premises = [], claim = null) {
  const premiseResults = premises.map((p) => ({
    ...p,
    ok: holdsRelation(p.kind, byId[p.a], byId[p.b]),
  }));
  const premisesOk = premiseResults.every((p) => p.ok);
  const claimHolds = claim ? holdsRelation(claim.kind, byId[claim.a], byId[claim.b]) : null;
  const counterexample = claim ? (premisesOk && !claimHolds) : false;
  return { premiseResults, premisesOk, claimHolds, counterexample };
}

export default function create(spec, env) {
  const fixed = !!spec.static || !!env.compact;
  let readOnly = !!env.readOnly;
  const baseSets = (spec.sets || []).map((c) => ({
    id: c.id,
    label: c.label || c.id,
    x: Number(c.x ?? 280),
    y: Number(c.y ?? 120),
    r: Number(c.r ?? 54),
    color: c.color || 'blue',
    move: c.move || null,
    range: Array.isArray(c.range) ? c.range : [100, 460],
  }));
  const premises = Array.isArray(spec.premises) ? spec.premises : [];
  const claim = spec.claim || null;
  const movable = baseSets.find((c) => c.move) || null;
  const pos = Object.fromEntries(baseSets.map((c) => [c.id, { x: c.x, y: c.y }]));

  const width = 560;
  const height = 240;
  const fr = frame({ width, height, compact: !!env.compact, label: spec.alt || 'Euler circle diagram' });
  const statusEl = h('div.ec-status');
  if (!env.compact) fr.el.insertBefore(statusEl, fr.controls);

  let slider = null;
  if (!fixed && movable) {
    const axis = movable.move === 'y' ? 'y' : 'x';
    const [lo, hi] = movable.range;
    slider = sliderRow({
      label: `Slide "${movable.label}"`,
      min: lo, max: hi, step: 5, value: pos[movable.id][axis],
      color: movable.color,
      onInput: (v) => {
        if (readOnly) return;
        pos[movable.id][axis] = v;
        play('tick');
        render();
        env.onChange(getState());
      },
    });
    fr.controls.appendChild(slider.el);

    if (Array.isArray(spec.presets) && spec.presets.length) {
      for (const pr of spec.presets) {
        fr.buttons.appendChild(button(pr.label, () => {
          if (readOnly) return;
          pos[movable.id][axis] = clamp(pr.value, lo, hi);
          play('select');
          render();
          env.onChange(getState());
        }));
      }
    }
  }

  function currentCircles() {
    const byId = {};
    for (const c of baseSets) {
      byId[c.id] = { ...c, x: pos[c.id].x, y: pos[c.id].y };
    }
    return byId;
  }

  function getState() {
    const byId = currentCircles();
    const ev = evaluateEuler(byId, premises, claim);
    const positions = {};
    for (const c of baseSets) positions[c.id] = { x: pos[c.id].x, y: pos[c.id].y };
    return {
      positions,
      x: movable ? pos[movable.id].x : null,
      premisesOk: ev.premisesOk,
      claimHolds: ev.claimHolds,
      counterexample: ev.counterexample,
    };
  }

  function render() {
    const byId = currentCircles();
    const ev = evaluateEuler(byId, premises, claim);
    if (slider && movable) slider.set(pos[movable.id][movable.move === 'y' ? 'y' : 'x']);

    fr.svg.textContent = '';
    // Draw largest circles first so smaller nested circles remain clearly visible on top
    const ordered = Object.values(byId).sort((a, b) => b.r - a.r);

    // Subtle track guide for the movable circle
    if (!fixed && movable) {
      const [lo, hi] = movable.range;
      if (movable.move === 'y') {
        fr.svg.appendChild(s('line', { x1: movable.x, x2: movable.x, y1: lo, y2: hi, stroke: 'var(--hair)', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
      } else {
        fr.svg.appendChild(s('line', { x1: lo, x2: hi, y1: movable.y, y2: movable.y, stroke: 'var(--hair)', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
      }
    }

    for (const c of ordered) {
      fr.svg.appendChild(s('circle', {
        cx: c.x, cy: c.y, r: c.r,
        fill: hue(c.color, 'soft'), 'fill-opacity': 0.72,
        stroke: hue(c.color), 'stroke-width': 3,
      }));
    }

    // Place labels cleanly without colliding when nested
    const half = (c) => String(c.label).length * 5.4;
    for (const c of ordered) {
      // If another smaller circle sits inside this one near its centre, nudge the outer label toward the top
      const nestedChild = ordered.find((o) => o.id !== c.id && o.r < c.r && circleDist(o, c) + o.r <= c.r + 6);
      const ly = nestedChild ? c.y - c.r + 22 : c.y + 5;
      // Two circles side by side that overlap: their names step apart, each to its own side
      const beside = !nestedChild && ordered.find((o) => o.id !== c.id && Math.abs(o.y - c.y) < 18 && Math.abs(o.x - c.x) < half(o) + half(c) + 6
        && !ordered.some((q) => q.id !== o.id && q.r < o.r && circleDist(q, o) + q.r <= o.r + 6));
      const shift = beside ? (half(beside) + half(c) + 6 - Math.abs(beside.x - c.x)) / 2 : 0;
      const side = beside && (c.x - beside.x || String(c.id).localeCompare(String(beside.id))) < 0 ? -1 : 1;
      fr.svg.appendChild(s('text', {
        x: c.x + side * shift, y: ly, 'text-anchor': 'middle',
        class: env.compact ? 'fig-label-sm' : 'fig-label',
        fill: hue(c.color, 'text'), 'font-weight': 700,
      }, c.label));
    }

    // Update status pills
    if (!env.compact) {
      statusEl.textContent = '';
      for (const pr of ev.premiseResults) {
        statusEl.appendChild(h('span', { class: `ec-pill ${pr.ok ? 'is-ok' : 'is-bad'}` },
          `${pr.ok ? '✓' : '✗'} ${pr.text || `${pr.kind} ${pr.a}, ${pr.b}`}`));
      }
      if (claim) {
        const cls = ev.counterexample ? 'is-claim' : ev.claimHolds ? 'is-ok' : 'is-bad';
        const tag = ev.counterexample ? 'Counterexample! Claim broken:' : ev.claimHolds ? 'Claim holds:' : 'Claim broken:';
        statusEl.appendChild(h('span', { class: `ec-pill ${cls}` }, `${tag} ${claim.text}`));
      }
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.positions) {
        for (const [id, p] of Object.entries(next.positions)) {
          if (pos[id] && p) {
            if (Number.isFinite(p.x)) pos[id].x = p.x;
            if (Number.isFinite(p.y)) pos[id].y = p.y;
          }
        }
      }
      if (movable && Number.isFinite(next.x)) pos[movable.id].x = next.x;
      if (movable && Number.isFinite(next.y)) pos[movable.id].y = next.y;
      render();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); },
    destroy() {},
  };
}

export const examples = [
  {
    title: 'euler-circles — counterexample for All A are B, Some B are C',
    spec: {
      type: 'euler-circles',
      sets: [
        { id: 'A', label: 'Gloops', x: 185, y: 120, r: 42, color: 'blue' },
        { id: 'B', label: 'Bleeps', x: 240, y: 120, r: 96, color: 'teal' },
        { id: 'C', label: 'Zaps', x: 255, y: 120, r: 48, color: 'orange', move: 'x', range: [190, 410] },
      ],
      premises: [
        { kind: 'all', a: 'A', b: 'B', text: 'All Gloops are Bleeps' },
        { kind: 'some', a: 'B', b: 'C', text: 'Some Bleeps are Zaps' },
      ],
      claim: { kind: 'some', a: 'A', b: 'C', text: 'Some Gloops are Zaps' },
      presets: [{ label: 'Overlap Gloops', value: 225 }, { label: 'Slide outside Gloops', value: 350 }],
    },
  },
];
