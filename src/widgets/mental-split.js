/**
 * mental-split — interactive mental-math breakdowns.
 *
 * Three modes:
 *
 * 1. 'bridge' (default) — addition or subtraction as two clean mental jumps
 *    on a bar/number track: split into a friendly ten (bridging) or round to
 *    the nearest ten and adjust back (compensation).
 *
 *    {
 *      type: 'mental-split', mode: 'bridge',
 *      a: 47, op: '+', b: 38,          // operation to show
 *      strategy: 'bridge',             // 'bridge' | 'round' | 'tens'
 *      strategies: ['bridge', 'round', 'tens'], // optional switcher buttons
 *      jump: 3,                        // interactive first jump (for interact mode)
 *      interactive: false,             // true: learner picks the first jump with a slider
 *      static: false,
 *    }
 *    State: { strategy, jump, mid, rest, answer, friendly, strategiesTried }
 *
 * 2. 'rect' — area rectangle split for mental multiplication a × b.
 *    Split either side into a clean ten + ones (or round ten − adjustment) and
 *    watch the two partial products add (or subtract) to the exact answer.
 *
 *    {
 *      type: 'mental-split', mode: 'rect',
 *      a: 24, b: 17,                   // factors (a across, b down)
 *      split: 20,                      // where a is split: a = split + (a - split)
 *      splitRange: [10, 30, 1],        // slider [min, max, step]; allows overshoot (round - adjust)
 *      static: false,
 *    }
 *    State: { a, b, split, rem, part1, part2, answer, friendly, overshoot }
 *
 * 3. 'percent' — 100% bar built from mental benchmark blocks (10%, 5%, 1%, 25%, 50%)
 *    of a given whole N. The learner adds or removes blocks to build a target percentage.
 *
 *    {
 *      type: 'mental-split', mode: 'percent',
 *      whole: 240,                     // the 100% amount
 *      unit: '', prefix: '',           // optional display affixes (e.g. prefix: '$')
 *      target: 35,                     // optional target % line shown on the bar
 *      blocks: [10, 5, 1],             // block sizes offered as buttons
 *      start: [],                      // starting list of block %s (e.g. [10, 10, 5])
 *      static: false,
 *    }
 *    State: { whole, percent, value, blocks, count, matchesTarget }
 *
 * Keyboard: sliders are native range inputs; buttons are native buttons.
 */
import { frame, sliderRow, button, readout, hue, s, h, clamp, tidy, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('mental-split', `
  .widget-mental-split .ms-eq { font-weight: 700; font-size: 0.95rem; color: var(--ink); text-align: center; margin: 0.25rem 0 0; }
  .widget-mental-split .ms-sub { font-size: 0.85rem; color: var(--ink-2); text-align: center; margin: 0.1rem 0 0; }
  .widget-mental-split .ms-btn-active { background: var(--blue-soft); border-color: var(--blue); color: var(--blue-text); font-weight: 700; }
`);

/** Pure mental-bridge calculation for a ± b with a chosen first jump size (magnitude >= 0). */
export function bridgePlan(a, op, b, strategy = 'bridge', customJump = null) {
  const isSub = op === '-';
  const answer = isSub ? a - b : a + b;
  let jump;
  let rest;
  let mid;
  if (customJump != null && Number.isFinite(customJump)) {
    jump = Math.round(customJump);
    mid = isSub ? a - jump : a + jump;
    rest = b - jump;
  } else if (strategy === 'round') {
    const rounded = Math.round(b / 10) * 10 || 10;
    jump = rounded;
    mid = isSub ? a - jump : a + jump;
    rest = b - jump; // negative when we overshot, so we adjust back
  } else if (strategy === 'tens') {
    jump = Math.floor(b / 10) * 10;
    mid = isSub ? a - jump : a + jump;
    rest = b - jump;
  } else {
    // bridge to nearest friendly multiple of 10 in the direction of motion
    const mod = ((a % 10) + 10) % 10;
    jump = isSub ? (mod === 0 ? Math.min(10, b) : Math.min(mod, b)) : (mod === 0 ? Math.min(10, b) : Math.min(10 - mod, b));
    mid = isSub ? a - jump : a + jump;
    rest = b - jump;
  }
  const friendly = (mid % 10 === 0) || (jump % 10 === 0);
  return { a, op: isSub ? '-' : '+', b, strategy, jump, mid, rest, answer, friendly };
}

/** Pure area-split facts for a × b split as (split × b) + ((a - split) × b). */
export function rectPlan(a, b, split) {
  const sp = Math.round(split);
  const rem = a - sp;
  const part1 = sp * b;
  const part2 = rem * b;
  return {
    a, b, split: sp, rem,
    part1, part2,
    answer: a * b,
    friendly: sp % 10 === 0 || sp % 5 === 0,
    overshoot: sp > a,
  };
}

/** Pure percentage-block summary for a list of % chunks of `whole`. */
export function percentPlan(whole, blocks, target = null) {
  const list = Array.isArray(blocks) ? blocks.filter((v) => Number.isFinite(v) && v > 0) : [];
  const percent = tidy(list.reduce((t, v) => t + v, 0));
  const value = tidy((whole * percent) / 100);
  return {
    whole,
    blocks: list.slice(),
    count: list.length,
    percent,
    value,
    matchesTarget: target == null ? null : Math.abs(percent - target) < 1e-9,
  };
}

const fmt = (v) => {
  const t = tidy(v);
  return Number.isInteger(t) ? t.toLocaleString('en-US') : String(t);
};

export default function create(spec, env) {
  const mode = spec.mode || 'bridge';
  const fixed = !!spec.static || !!env.compact;
  let readOnly = !!env.readOnly;

  if (mode === 'rect') return createRect(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
  if (mode === 'percent') return createPercent(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
  return createBridge(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
}

function createBridge(spec, env, fixed, getRO, setRO) {
  const a = Number(spec.a ?? 47);
  const op = spec.op === '-' ? '-' : '+';
  const b = Math.abs(Number(spec.b ?? 38));
  const isSub = op === '-';
  const strategies = Array.isArray(spec.strategies) && spec.strategies.length ? spec.strategies : ['bridge', 'round', 'tens'];
  const interactiveJump = !!spec.interactive && !fixed;

  let strategy = spec.strategy || strategies[0];
  let customJump = interactiveJump ? (Number.isFinite(spec.jump) ? spec.jump : Math.max(1, Math.min(b - 1, 1))) : null;
  const tried = new Set([strategy]);

  const fr = frame({ width: 560, height: 232, label: spec.alt || `Mental ${isSub ? 'subtraction' : 'addition'} breakdown of ${a} ${op} ${b}` });
  const eqLine = h('p.ms-eq');
  const subLine = h('p.ms-sub');
  fr.el.insertBefore(eqLine, fr.readouts);
  fr.el.insertBefore(subLine, fr.readouts);

  const stratLabels = { bridge: 'Bridge to 10', round: 'Round & adjust', tens: 'Tens then ones' };
  const stratButtons = new Map();

  let jumpSlider = null;
  if (interactiveJump) {
    const maxJ = Math.max(b + 10, Math.ceil(b / 10) * 10);
    jumpSlider = sliderRow({
      label: isSub ? 'First subtract' : 'First add',
      min: 1, max: maxJ, step: 1, value: customJump,
      color: 'blue',
      onInput: (v) => {
        if (getRO()) return;
        customJump = v;
        play('tick');
        render();
        env.onChange(getState());
      },
    });
    fr.controls.appendChild(jumpSlider.el);
  } else if (!fixed && strategies.length > 1) {
    for (const st of strategies) {
      const btn = button(stratLabels[st] || st, () => {
        if (getRO()) return;
        strategy = st;
        tried.add(st);
        play('select');
        render();
        env.onChange(getState());
      });
      stratButtons.set(st, btn);
      fr.buttons.appendChild(btn);
    }
  }

  function getState() {
    const p = bridgePlan(a, op, b, strategy, interactiveJump ? customJump : null);
    return {
      strategy: p.strategy,
      jump: p.jump,
      mid: p.mid,
      rest: p.rest,
      answer: p.answer,
      friendly: p.friendly,
      strategiesTried: Array.from(tried),
    };
  }

  function render() {
    const p = bridgePlan(a, op, b, strategy, interactiveJump ? customJump : null);
    for (const [st, btn] of stratButtons) {
      btn.classList.toggle('ms-btn-active', st === strategy);
      btn.setAttribute('aria-pressed', String(st === strategy));
    }
    if (jumpSlider) jumpSlider.set(p.jump);

    fr.svg.textContent = '';
    const vals = [a, p.mid, p.answer];
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const span = Math.max(10, hi - lo);
    const padVal = span * 0.14;
    const minV = lo - padVal;
    const maxV = hi + padVal;
    const sx = (v) => 46 + ((v - minV) / (maxV - minV)) * (560 - 92);
    const yAxis = 134;

    // baseline track
    fr.svg.appendChild(s('line', { x1: 30, x2: 530, y1: yAxis, y2: yAxis, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));

    // Helper for jump arc
    const drawArc = (from, to, color, labelText, height = 56, dashed = false) => {
      const x1 = sx(from);
      const x2 = sx(to);
      if (Math.abs(x2 - x1) < 1) return;
      const mx = (x1 + x2) / 2;
      const cy = yAxis - height;
      fr.svg.appendChild(s('path', {
        d: `M ${x1.toFixed(1)} ${yAxis - 8} Q ${mx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${yAxis - 8}`,
        fill: 'none', stroke: hue(color), 'stroke-width': 3, 'stroke-linecap': 'round',
        'stroke-dasharray': dashed ? '6 5' : null,
      }));
      // arrowhead
      const dir = x2 >= x1 ? 1 : -1;
      fr.svg.appendChild(s('path', {
        d: `M ${(x2 - dir * 8).toFixed(1)} ${(yAxis - 15).toFixed(1)} L ${x2.toFixed(1)} ${(yAxis - 8).toFixed(1)} L ${(x2 - dir * 8).toFixed(1)} ${(yAxis - 2).toFixed(1)}`,
        fill: 'none', stroke: hue(color), 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      // pill label
      const ly = cy + 6;
      const pillW = Math.max(44, labelText.length * 10 + 16);
      fr.svg.appendChild(s('rect', {
        x: (mx - pillW / 2).toFixed(1), y: (ly - 13).toFixed(1), width: pillW, height: 24, rx: 12,
        fill: hue(color, 'soft'), stroke: hue(color), 'stroke-width': 2,
      }));
      fr.svg.appendChild(s('text', {
        x: mx.toFixed(1), y: (ly + 4).toFixed(1), 'text-anchor': 'middle',
        class: 'fig-label-sm', fill: hue(color, 'text'), 'font-weight': 700,
      }, labelText));
    };

    const step1Signed = isSub ? -p.jump : p.jump;
    const step2Signed = p.answer - p.mid;
    const signStr = (n) => (n >= 0 ? `+${fmt(n)}` : `−${fmt(Math.abs(n))}`);
    const sameDir = (step1Signed >= 0) === (step2Signed >= 0);

    drawArc(a, p.mid, 'blue', signStr(step1Signed), sameDir ? 58 : 74, false);
    if (step2Signed !== 0) {
      drawArc(p.mid, p.answer, sameDir ? 'teal' : 'orange', signStr(step2Signed), sameDir ? 58 : 34, !sameDir);
    }

    // Points & collision-safe tiered labels
    const midIsTen = p.mid % 10 === 0;
    const jumpIsTen = p.jump % 10 === 0;
    const rawPts = [
      { key: 'start', v: a, label: fmt(a), role: 'Start', color: 'var(--surface)', stroke: 'var(--ink)' },
      { key: 'mid', v: p.mid, label: fmt(p.mid), role: midIsTen ? 'Friendly!' : (jumpIsTen ? 'Round jump' : 'Middle'), color: p.friendly ? hue('green', 'soft') : hue('blue', 'soft'), stroke: hue(p.friendly ? 'green' : 'blue') },
      { key: 'answer', v: p.answer, label: fmt(p.answer), role: 'Answer', color: hue('teal'), stroke: 'var(--ink)' },
    ];
    // Deduplicate identical values (keep Start/Answer over Middle if they coincide)
    const pts = [];
    const seenVals = new Set();
    for (const pt of [rawPts[0], rawPts[2], rawPts[1]]) {
      if (seenVals.has(pt.v)) continue;
      seenVals.add(pt.v);
      const px = sx(pt.v);
      const halfW = Math.max(pt.label.length * 5.6, pt.role.length * 4.3, 18) + 6;
      pts.push({ ...pt, px, tx: px, halfW, tier: 0 });
    }

    // Place colliding points onto tier 1 (prefer dropping 'mid' so Start & Answer stay on the primary row)
    const startPt = pts.find((pt) => pt.key === 'start');
    const ansPt = pts.find((pt) => pt.key === 'answer');
    const midPt = pts.find((pt) => pt.key === 'mid');
    const overlaps = (u, v) => Math.abs(u.tx - v.tx) < (u.halfW + v.halfW + 6);

    if (startPt && ansPt && overlaps(startPt, ansPt)) {
      ansPt.tier = 1;
    }
    if (midPt) {
      const tier0 = pts.filter((pt) => pt !== midPt && pt.tier === 0);
      const collider = tier0.find((pt) => overlaps(midPt, pt));
      if (collider) {
        midPt.tier = 1;
        // Gently nudge the colliding tier-0 label away from midPt's vertical leader line
        if (midPt.px >= collider.px) {
          const maxRight = midPt.px - 9;
          if (collider.tx + collider.halfW > maxRight) {
            collider.tx = maxRight - collider.halfW;
          }
        } else {
          const minLeft = midPt.px + 9;
          if (collider.tx - collider.halfW < minLeft) {
            collider.tx = minLeft + collider.halfW;
          }
        }
      }
    }
    // Keep all labels cleanly inside the 560px frame
    for (const pt of pts) {
      pt.tx = clamp(pt.tx, pt.halfW + 10, 560 - pt.halfW - 10);
    }

    // Draw connector lines first (under dots)
    for (const pt of pts) {
      if (pt.tier === 1) {
        fr.svg.appendChild(s('line', {
          x1: pt.px.toFixed(1), y1: yAxis + 9, x2: pt.tx.toFixed(1), y2: yAxis + 54,
          stroke: pt.stroke, 'stroke-width': 1.6, 'stroke-dasharray': '3 3', opacity: '0.85',
        }));
      } else if (Math.abs(pt.tx - pt.px) > 6) {
        fr.svg.appendChild(s('line', {
          x1: pt.px.toFixed(1), y1: yAxis + 9, x2: pt.tx.toFixed(1), y2: yAxis + 15,
          stroke: 'var(--ink-2)', 'stroke-width': 1.4, opacity: '0.7',
        }));
      }
    }

    // Draw dots and labels (draw mid dot first so Start/Answer remain crisp if adjacent)
    const drawOrder = [...pts].sort((u, v) => (u.key === 'mid' ? -1 : v.key === 'mid' ? 1 : 0));
    for (const pt of drawOrder) {
      fr.svg.appendChild(s('circle', {
        cx: pt.px.toFixed(1), cy: yAxis, r: 8,
        fill: pt.color, stroke: pt.stroke, 'stroke-width': 2.8,
      }));
      const yVal = pt.tier === 1 ? yAxis + 71 : yAxis + 26;
      const yRole = pt.tier === 1 ? yAxis + 87 : yAxis + 42;
      fr.svg.appendChild(s('text', {
        x: pt.tx.toFixed(1), y: yVal, 'text-anchor': 'middle', class: 'fig-label', 'font-weight': 700,
      }, pt.label));
      fr.svg.appendChild(s('text', {
        x: pt.tx.toFixed(1), y: yRole, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)',
      }, pt.role));
    }

    const opSym = isSub ? '−' : '+';
    const step2Text = step2Signed === 0 ? '' : ` ${step2Signed >= 0 ? '+' : '−'} ${fmt(Math.abs(step2Signed))}`;
    eqLine.textContent = `${fmt(a)} ${opSym} ${fmt(b)} = (${fmt(a)} ${step1Signed >= 0 ? '+' : '−'} ${fmt(Math.abs(step1Signed))})${step2Text} = ${fmt(p.mid)}${step2Text} = ${fmt(p.answer)}`;
    if (midIsTen) {
      subLine.textContent = `${fmt(p.mid)} is a friendly ten — no messy carrying or borrowing.`;
    } else if (jumpIsTen) {
      subLine.textContent = `Jumping by ${fmt(p.jump)} (a round ten) keeps the ones digit unchanged.`;
    } else {
      subLine.textContent = `First land on ${fmt(p.mid)}, then finish with ${signStr(step2Signed)}.`;
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.strategy && strategies.includes(next.strategy)) { strategy = next.strategy; tried.add(strategy); }
      if (Array.isArray(next.strategiesTried)) for (const st of next.strategiesTried) tried.add(st);
      if (interactiveJump && Number.isFinite(next.jump)) customJump = next.jump;
      render();
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

function createRect(spec, env, fixed, getRO, setRO) {
  const a = Math.max(2, Math.round(Number(spec.a ?? 24)));
  const b = Math.max(2, Math.round(Number(spec.b ?? 17)));
  const range = Array.isArray(spec.splitRange) ? spec.splitRange : [Math.max(1, Math.floor(a / 2)), Math.ceil(a / 10) * 10, 1];
  let split = Number.isFinite(spec.split) ? Math.round(spec.split) : Math.floor(a / 10) * 10 || Math.floor(a / 2);
  split = clamp(split, range[0], range[1]);

  const fr = frame({ width: 560, height: 220, label: spec.alt || `Area split of ${a} times ${b}` });
  const eqLine = h('p.ms-eq');
  fr.el.insertBefore(eqLine, fr.readouts);

  let slider = null;
  if (!fixed) {
    slider = sliderRow({
      label: `Split ${a} at`,
      min: range[0], max: range[1], step: range[2] || 1, value: split,
      color: 'blue',
      onInput: (v) => {
        if (getRO()) return;
        split = v;
        play('tick');
        render();
        env.onChange(getState());
      },
    });
    fr.controls.appendChild(slider.el);
  }

  const getState = () => rectPlan(a, b, split);

  function render() {
    const p = getState();
    if (slider) slider.set(split);
    fr.svg.textContent = '';

    const x0 = 78;
    const y0 = 46;
    const maxW = 430;
    const rectH = 128;
    const totalCols = Math.max(a, split);
    const scaleX = maxW / totalCols;

    if (!p.overshoot) {
      const w1 = split * scaleX;
      const w2 = (a - split) * scaleX;
      // Left block
      fr.svg.appendChild(s('rect', { x: x0, y: y0, width: Math.max(0, w1), height: rectH, rx: 6, fill: hue('blue', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      if (w2 > 0) {
        fr.svg.appendChild(s('rect', { x: x0 + w1, y: y0, width: w2, height: rectH, rx: 6, fill: hue('teal', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      }
      // Top labels
      if (w1 > 28) fr.svg.appendChild(s('text', { x: x0 + w1 / 2, y: y0 - 12, 'text-anchor': 'middle', class: 'fig-label', fill: hue('blue', 'text'), 'font-weight': 700 }, fmt(split)));
      if (w2 > 22) fr.svg.appendChild(s('text', { x: x0 + w1 + w2 / 2, y: y0 - 12, 'text-anchor': 'middle', class: 'fig-label', fill: hue('teal', 'text'), 'font-weight': 700 }, `+ ${fmt(p.rem)}`));
      // Inside products
      if (w1 > 54) {
        fr.svg.appendChild(s('text', { x: x0 + w1 / 2, y: y0 + rectH / 2 - 6, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)' }, `${fmt(split)} × ${fmt(b)}`));
        fr.svg.appendChild(s('text', { x: x0 + w1 / 2, y: y0 + rectH / 2 + 18, 'text-anchor': 'middle', class: 'fig-label', 'font-weight': 700 }, fmt(p.part1)));
      }
      if (w2 > 50) {
        fr.svg.appendChild(s('text', { x: x0 + w1 + w2 / 2, y: y0 + rectH / 2 - 6, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)' }, `${fmt(p.rem)} × ${fmt(b)}`));
        fr.svg.appendChild(s('text', { x: x0 + w1 + w2 / 2, y: y0 + rectH / 2 + 18, 'text-anchor': 'middle', class: 'fig-label', 'font-weight': 700 }, fmt(p.part2)));
      }
    } else {
      // Overshoot: draw full rounded box up to split, with trimmed orange slice on the right
      const wKeep = a * scaleX;
      const wTrim = (split - a) * scaleX;
      fr.svg.appendChild(s('rect', { x: x0, y: y0, width: wKeep, height: rectH, rx: 6, fill: hue('blue', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      fr.svg.appendChild(s('rect', { x: x0 + wKeep, y: y0, width: wTrim, height: rectH, rx: 6, fill: hue('orange', 'soft'), stroke: hue('orange'), 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
      fr.svg.appendChild(s('text', { x: x0 + (wKeep + wTrim) / 2, y: y0 - 12, 'text-anchor': 'middle', class: 'fig-label', fill: hue('blue', 'text'), 'font-weight': 700 }, `${fmt(split)} − ${fmt(-p.rem)} = ${fmt(a)}`));
      fr.svg.appendChild(s('text', { x: x0 + wKeep / 2, y: y0 + rectH / 2 - 6, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)' }, `${fmt(split)} × ${fmt(b)} = ${fmt(p.part1)}`));
      fr.svg.appendChild(s('text', { x: x0 + wKeep / 2, y: y0 + rectH / 2 + 18, 'text-anchor': 'middle', class: 'fig-label', 'font-weight': 700 }, `minus ${fmt(-p.part2)} = ${fmt(p.answer)}`));
      if (wTrim > 34) {
        fr.svg.appendChild(s('text', { x: x0 + wKeep + wTrim / 2, y: y0 + rectH / 2 + 5, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue('orange', 'text'), 'font-weight': 700 }, `−${fmt(-p.part2)}`));
      }
    }

    // Left side label (b)
    fr.svg.appendChild(s('text', { x: x0 - 16, y: y0 + rectH / 2 + 6, 'text-anchor': 'end', class: 'fig-label', 'font-weight': 700 }, fmt(b)));
    // Bottom total brace text
    fr.svg.appendChild(s('text', { x: x0 + (a * scaleX) / 2, y: y0 + rectH + 26, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)' }, `Width = ${fmt(a)}`));

    if (p.rem === 0) {
      eqLine.textContent = `${fmt(a)} × ${fmt(b)} = ${fmt(p.answer)}`;
    } else if (p.rem > 0) {
      eqLine.textContent = `${fmt(a)} × ${fmt(b)} = (${fmt(split)} × ${fmt(b)}) + (${fmt(p.rem)} × ${fmt(b)}) = ${fmt(p.part1)} + ${fmt(p.part2)} = ${fmt(p.answer)}`;
    } else {
      eqLine.textContent = `${fmt(a)} × ${fmt(b)} = (${fmt(split)} × ${fmt(b)}) − (${fmt(-p.rem)} × ${fmt(b)}) = ${fmt(p.part1)} − ${fmt(-p.part2)} = ${fmt(p.answer)}`;
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (next && Number.isFinite(next.split)) { split = clamp(Math.round(next.split), range[0], range[1]); render(); }
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

function createPercent(spec, env, fixed, getRO, setRO) {
  const whole = Number(spec.whole ?? 240);
  const prefix = spec.prefix || '';
  const unit = spec.unit || '';
  const target = Number.isFinite(spec.target) ? spec.target : null;
  const palette = Array.isArray(spec.blocks) && spec.blocks.length ? spec.blocks : [10, 5, 1];
  let blocks = Array.isArray(spec.start) ? spec.start.slice() : [];

  const fr = frame({ width: 560, height: 195, label: spec.alt || `Percentage blocks of ${whole}` });
  const pctOut = readout('Built', { unit: '%' });
  const valOut = readout('Amount');
  fr.readouts.appendChild(pctOut.el);
  fr.readouts.appendChild(valOut.el);

  const fmtVal = (v) => `${prefix}${fmt(v)}${unit ? ` ${unit}` : ''}`;

  if (!fixed) {
    for (const sz of palette) {
      fr.buttons.appendChild(button(`+${sz}% (${fmtVal((whole * sz) / 100)})`, () => {
        if (getRO()) return;
        const cur = percentPlan(whole, blocks, target).percent;
        if (cur + sz > 100 + 1e-9) { play('wrong'); return; }
        blocks.push(sz);
        play('pop');
        render();
        env.onChange(getState());
      }));
    }
    fr.buttons.appendChild(button('Undo', () => {
      if (getRO() || !blocks.length) return;
      blocks.pop();
      play('tick');
      render();
      env.onChange(getState());
    }));
    fr.buttons.appendChild(button('Clear', () => {
      if (getRO() || !blocks.length) return;
      blocks = [];
      play('tick');
      render();
      env.onChange(getState());
    }));
  }

  const getState = () => percentPlan(whole, blocks, target);

  function render() {
    const p = getState();
    pctOut.set(fmt(p.percent));
    valOut.set(fmtVal(p.value));

    fr.svg.textContent = '';
    const x0 = 32;
    const y0 = 62;
    const barW = 496;
    const barH = 66;

    // Header showing whole = 100%
    fr.svg.appendChild(s('text', { x: x0, y: 30, class: 'fig-label-sm', fill: 'var(--ink-2)' }, `Whole (100%) = ${fmtVal(whole)}`));
    if (target != null) {
      fr.svg.appendChild(s('text', { x: x0 + barW, y: 30, 'text-anchor': 'end', class: 'fig-label-sm', fill: hue('orange', 'text'), 'font-weight': 700 }, `Goal: ${fmt(target)}%`));
    }

    // Empty 100% bar frame
    fr.svg.appendChild(s('rect', { x: x0, y: y0, width: barW, height: barH, rx: 8, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2.5 }));
    // 10% faint grid marks
    for (let t = 10; t < 100; t += 10) {
      const tx = x0 + (t / 100) * barW;
      fr.svg.appendChild(s('line', { x1: tx, x2: tx, y1: y0, y2: y0 + barH, stroke: 'var(--hair)', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    }

    // Filled chunks
    const colorFor = (sz) => (sz >= 25 ? 'violet' : sz >= 10 ? 'blue' : sz >= 5 ? 'teal' : 'orange');
    let cursor = 0;
    for (const sz of blocks) {
      const bx = x0 + (cursor / 100) * barW;
      const bw = (sz / 100) * barW;
      const col = colorFor(sz);
      fr.svg.appendChild(s('rect', { x: bx, y: y0, width: bw, height: barH, rx: 4, fill: hue(col, 'soft'), stroke: hue(col), 'stroke-width': 2.5 }));
      if (bw >= 34) {
        fr.svg.appendChild(s('text', { x: bx + bw / 2, y: y0 + barH / 2 - 4, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue(col, 'text'), 'font-weight': 700 }, `${sz}%`));
        fr.svg.appendChild(s('text', { x: bx + bw / 2, y: y0 + barH / 2 + 15, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink)' }, fmtVal((whole * sz) / 100)));
      }
      cursor += sz;
    }

    // Target dashed marker line
    if (target != null && target > 0 && target <= 100) {
      const tx = x0 + (target / 100) * barW;
      fr.svg.appendChild(s('line', { x1: tx, x2: tx, y1: y0 - 12, y2: y0 + barH + 12, stroke: hue('orange'), 'stroke-width': 3, 'stroke-dasharray': '5 4' }));
      fr.svg.appendChild(s('text', { x: tx, y: y0 - 16, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue('orange', 'text'), 'font-weight': 700 }, `${fmt(target)}%`));
    }

    // Bottom axis ticks
    for (const pctTick of [0, 25, 50, 75, 100]) {
      const tx = x0 + (pctTick / 100) * barW;
      fr.svg.appendChild(s('text', { x: tx, y: y0 + barH + 26, 'text-anchor': 'middle', class: 'tick-label' }, `${pctTick}%`));
    }

    // Summary equation at bottom
    const summary = blocks.length
      ? `${blocks.map((sz) => `${fmtVal((whole * sz) / 100)}`).join(' + ')} = ${fmtVal(p.value)}`
      : 'Tap percentage blocks below to build the amount.';
    fr.svg.appendChild(s('text', { x: 280, y: 184, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink)', 'font-weight': 600 }, summary));
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (next && Array.isArray(next.blocks)) { blocks = next.blocks.slice(); render(); }
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

export const examples = [
  { title: 'mental-split — bridge & round addition', spec: { type: 'mental-split', mode: 'bridge', a: 47, op: '+', b: 38 } },
  { title: 'mental-split — area split multiplication', spec: { type: 'mental-split', mode: 'rect', a: 24, b: 17, split: 20, splitRange: [10, 30, 1] } },
  { title: 'mental-split — percentage blocks', spec: { type: 'mental-split', mode: 'percent', whole: 240, target: 35, blocks: [10, 5, 1] } },
];
