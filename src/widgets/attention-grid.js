/**
 * attention-grid — one step of (simplified) self-attention on a handful of
 * tokens whose vectors have two numbers each.
 *
 *   1. score:   every token scores every token (itself included) by the dot product of their two vectors;
 *   2. weights: softmax turns each token's row of scores into weights that add up to 1;
 *   3. mix:     the token's new vector is the weighted average of all the vectors.
 *
 * On the left the vectors are drawn as arrows; on the right is the grid of
 * weights: the row is the token doing the looking, the column the token being
 * looked at. One row is "in focus": its scores, weights and new vector are
 * written out under the picture, and its new vector is drawn dashed. Tap a row
 * to move the focus. Vectors can be made draggable, and one token can be
 * swapped for another with a button.
 *
 * {
 *   type: 'attention-grid',
 *   tokens: [{ text: 'the', v: [0.5, 0.5] }, { text: 'river', v: [0, 2] }, { text: 'bank', v: [1, 1] }],   // two to four
 *   base: 'e',                 // 'e' (real softmax) or 2 (powers of 2, for working by hand)
 *   causal: 'toggle',         // true: exclude later tokens from softmax. 'toggle' adds a button to compare
 *   focus: 2,                  // index of the row in focus
 *   drag: [1],                 // indices of tokens whose vector can be dragged
 *   snap: 0.5, range: 3,       // dragging grid, and the window (−range to range; the picture shows −1 to range by default)
 *   window: { x: [-1, 3], y: [-1, 3] },   // optional: the part of the plane that is shown
 *   swap: { index: 1, options: [{ text: 'river', v: [0, 2] }, { text: 'money', v: [2, 0] }] },   // a button that swaps one token
 *   axes: ['money', 'water'],  // optional names for the two directions
 *   digits: 2,
 *   static: false,
 * }
 *
 * State: { tokens, vectors, focus, causal, scores, weights, out, top, option, seen }
 *   tokens    the token texts, in order; vectors: their vectors as they stand
 *   scores    scores[i][j]: the dot product before masking, even when the weight is zero
 *   weights   weights[i][j]: softmax of row i; out[i]: the new vector of token i
 *   top       top[i]: the index of the token that row i gives the most weight to (the first, if several tie)
 *   option    with swap: which option is in place now (index); seen: every option shown so far
 *
 * setState accepts { vectors: [[x, y], …], focus, option, seen, causal }.
 */
import { frame, plane, drawAxes, handle, button, hue, s, h, clamp, tidy, snapTo, mdInline, addStyles, formatNumber } from './kit.js';
import { play } from '../core/audio.js';

addStyles('attention-grid', `
  .widget-attention-grid .ag-line { text-align: center; min-height: 3.2em; display: grid; align-content: center; gap: 2px; font-size: var(--fs-md); }
  .widget-attention-grid .ag-line small { color: var(--ink-2); font-size: var(--fs-sm); font-weight: 600; }
  .widget-attention-grid .ag-labels .fig-label { font-size: 16px; }
  .widget-attention-grid .ag-panels { display: grid; grid-template-columns: 47% 53%; align-items: center; }
  .widget-attention-grid .ag-weights { min-width: 0; padding: var(--s2); text-align: center; font-size: var(--fs-sm); }
  .widget-attention-grid .ag-weights table {
    width: 100%; border-spacing: 2px; border-collapse: separate; table-layout: fixed;
    font-variant-numeric: tabular-nums; font-size: inherit;
  }
  .widget-attention-grid .ag-weights :is(th, td) {
    text-align: center; padding: 0; height: 2.7em; border-radius: var(--r-sm); font-weight: 700; overflow-wrap: anywhere;
  }
  .widget-attention-grid .ag-weights caption { font-weight: 700; }
  .widget-attention-grid .ag-weights td { background: color-mix(in srgb, var(--violet) var(--level), var(--surface)); }
  .widget-attention-grid .ag-weights .ag-hidden { background: var(--paper); color: var(--ink-2); }
  .widget-attention-grid .ag-weights small { display: block; color: var(--ink-2); margin-top: var(--s2); }
  .widget-attention-grid .ag-weights button {
    background: var(--surface); font: inherit; color: inherit; width: 100%; min-height: 44px;
    border: var(--bw) solid var(--edge); border-radius: var(--r-sm); cursor: pointer; padding: 0;
  }
  .widget-attention-grid .ag-weights button:focus-visible { outline: 3px solid var(--focus); outline-offset: 1px; }
  .widget-attention-grid .ag-weights .is-current { outline: 2px solid var(--ink); border-radius: var(--r-sm); }
  .widget-attention-grid:not(.is-readonly) .ag-row { cursor: pointer; }
  @container wcanvas (max-width: 580px) {
    .widget-attention-grid .ag-panels { grid-template-columns: 1fr; }
    .widget-attention-grid .ag-panels svg { max-width: 300px; justify-self: center; }
  }
  @container wcanvas (max-width: 340px) {
    .widget-attention-grid .ag-weights { padding: var(--s1); font-size: clamp(14px, var(--fs-sm), 16px); }
  }
`);

const COLORS = ['blue', 'orange', 'teal', 'pink'];

/** One step of simplified self-attention. vectors: [[x, y], …]. */
export function attend(vectors, base = Math.E, causal = false) {
  const scores = vectors.map((a) => vectors.map((b) => a[0] * b[0] + a[1] * b[1]));
  const weights = scores.map((row, i) => {
    const top = Math.max(...(causal ? row.slice(0, i + 1) : row));
    const powers = row.map((v, j) => causal && j > i ? 0 : base ** (v - top));
    const total = powers.reduce((t, v) => t + v, 0);
    return powers.map((v) => v / total);
  });
  const out = weights.map((row) => [
    row.reduce((t, w, j) => t + w * vectors[j][0], 0),
    row.reduce((t, w, j) => t + w * vectors[j][1], 0),
  ]);
  return { scores, weights, out };
}

const W = 640;
const H = 320;

export default function create(spec, env) {
  const isStatic = !!spec.static || !!env.compact;
  const base = spec.base === 2 ? 2 : Math.E;
  const digits = spec.digits != null ? spec.digits : 2;
  const snap = spec.snap || 0.5;
  const range = spec.range || 3;
  const swap = spec.swap && Array.isArray(spec.swap.options) && spec.swap.options.length > 1 ? spec.swap : null;
  let readOnly = !!env.readOnly;
  const tokens = (spec.tokens || [{ text: 'a', v: [1, 0] }, { text: 'b', v: [0, 1] }]).slice(0, 4).map((t) => ({ text: String(t.text), v: [Number(t.v[0]), Number(t.v[1])] }));
  const n = tokens.length;
  const dragList = isStatic ? [] : (spec.drag || []).filter((i) => i >= 0 && i < n);
  let focus = clamp(Math.round(spec.focus != null ? spec.focus : n - 1), 0, n - 1);
  let causal = spec.causal === true || spec.causal === 'toggle';
  let option = 0;
  const seen = [0];
  if (swap) {
    const start = swap.options.findIndex((o) => o.text === tokens[swap.index].text);
    option = start >= 0 ? start : 0;
    seen[0] = option;
  }

  const getState = () => {
    const vectors = tokens.map((t) => [t.v[0], t.v[1]]);
    const a = attend(vectors, base, causal);
    const round = (rows, places = 6) => rows.map((row) => row.map((v) => tidy(v, places)));
    return {
      tokens: tokens.map((t) => t.text),
      vectors,
      causal,
      focus,
      scores: round(a.scores),
      weights: round(a.weights),
      out: round(a.out),
      top: a.weights.map((row) => row.indexOf(Math.max(...row))),
      option: swap ? option : null,
      seen: seen.slice(),
    };
  };

  /* -------------------------------------------------------------- drawing */
  const fr = frame({ width: W, height: H, compact: env.compact, maxWidth: 680, label: spec.alt || 'Attention between a few tokens' });
  const { svg } = fr;
  const win = spec.window || { x: [-1, range], y: [-1, range] };
  const PL = 300;
  const pl = plane({ x: win.x, y: win.y, width: PL, height: H, pad: { l: 14, r: 14, t: 24, b: 24 } });
  svg.appendChild(drawAxes(pl, { xStep: 1, yStep: 1, xLabel: spec.axes ? spec.axes[0] : '', yLabel: spec.axes ? spec.axes[1] : '' }));
  const gArrows = s('g');
  const gLabels = s('g.ag-labels');
  svg.append(gArrows, gLabels);
  svg.setAttribute('viewBox', `0 0 ${PL} ${H}`);

  // Keep the matrix readable at phone widths. Update the same controls as
  // the learner changes rows, moves an arrow or switches the mask.
  const headers = tokens.map(() => h('th', { scope: 'col' }));
  const body = h('tbody');
  const rows = tokens.map((t, i) => {
    const label = h(isStatic ? 'span' : 'button');
    const cells = tokens.map(() => h('td'));
    const row = h('tr.ag-row', h('th', { scope: 'row' }, label), ...cells);
    if (!isStatic) {
      label.type = 'button';
      row.addEventListener('click', () => setFocus(i));
    }
    body.appendChild(row);
    return { label, row, cells };
  });
  const note = h('small');
  const table = h('table', h('caption', 'Weight given to each token'),
    h('thead', h('tr', h('th', { scope: 'col' }, 'From'), ...headers)), body);
  const panels = h('div.ag-panels', svg, h('div.ag-weights', table, note));
  fr.canvas.appendChild(panels);

  const line = h('div.ag-line');
  if (!env.compact && spec.line !== false) fr.el.insertBefore(line, fr.readouts);
  const fmt = (v, d = digits) => formatNumber(tidy(v, 6), d);
  const handles = {};

  function setFocus(i) {
    if (readOnly || i === focus) return;
    focus = i;
    play('select');
    draw();
    env.announce(line.innerText);
    env.onChange(getState());
  }

  function draw() {
    const st = getState();
    gArrows.replaceChildren();
    gLabels.replaceChildren();
    const ox = pl.sx(0);
    const oy = pl.sy(0);
    /** An arrow from the origin with a head of fixed size; returns the unit direction on screen. */
    const arrow = (v, color, width, dashed) => {
      const x = pl.sx(v[0]);
      const y = pl.sy(v[1]);
      const long = Math.hypot(x - ox, y - oy);
      const ux = long > 1e-6 ? (x - ox) / long : 1;
      const uy = long > 1e-6 ? (y - oy) / long : 0;
      const head = Math.min(13, long);
      gArrows.appendChild(s('line', { x1: ox, y1: oy, x2: x - ux * head * 0.8, y2: y - uy * head * 0.8, stroke: hue(color), 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-dasharray': dashed ? '6 6' : null }));
      if (long > 3) gArrows.appendChild(s('path', { d: `M${x} ${y} L${x - ux * head - uy * 6} ${y - uy * head + ux * 6} L${x - ux * head + uy * 6} ${y - uy * head - ux * 6} Z`, fill: hue(color), stroke: hue(color), 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
      return { x, y, ux, uy };
    };
    // Arrow tips can coincide, land on an axis or reach the viewBox edge.
    // Place each label in the closest clear space around its own tip.
    const nv = st.out[focus];
    const taken = [...st.vectors, nv].map(([x, y]) => ({ x: pl.sx(x), y: pl.sy(y), w: 10, h: 10 }));
    for (const tick of svg.querySelectorAll('.tick-label, .axis-label')) {
      const w = 6 * tick.textContent.length;
      const anchor = tick.getAttribute('text-anchor');
      const adjust = anchor === 'end' ? -w : anchor === 'middle' ? 0 : w;
      taken.push({ x: Number(tick.getAttribute('x')) + adjust, y: Number(tick.getAttribute('y')) - 5, w, h: 9 });
    }
    const label = (text, color, tip) => {
      // Half extents in viewBox units, also valid before the SVG is mounted.
      const w = 5 * text.length + 3;
      const h = 12;
      let best;
      for (const gap of [13, 30, 48, 72]) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
          const x = clamp(tip.x + dx * (gap + w), w + 2, PL - w - 2);
          const y = clamp(tip.y + dy * (gap + h), h + 2, H - h - 2);
          const overlaps = taken.filter((p) => Math.abs(p.x - x) < w + p.w && Math.abs(p.y - y) < h + p.h).length;
          const distance = Math.hypot(x - tip.x, y - tip.y);
          const cost = 1000 * overlaps + distance - 6 * (dx * tip.ux + dy * tip.uy);
          if (!best || cost < best.cost) best = { x, y, w, h, cost };
        }
      }
      taken.push(best);
      gLabels.appendChild(s('text', { class: `fig-label text-${color}`, x: best.x, y: best.y + 5, 'text-anchor': 'middle' }, text));
    };
    // the token vectors
    tokens.forEach((t, i) => {
      const color = COLORS[i % COLORS.length];
      const tip = arrow(t.v, color, i === focus ? 4.5 : 3, false);
      label(t.text, color, tip);
    });
    const newTip = arrow(nv, 'violet', 3.5, true);
    label(`new ${tokens[focus].text}`, 'violet', newTip);

    const share = (w) => w < 0.005 ? '<0.01' : w > 0.995 ? '>0.99' : fmt(w);
    tokens.forEach((t, i) => {
      headers[i].textContent = t.text;
      const { row, cells, label } = rows[i];
      label.textContent = t.text;
      if (!isStatic) {
        label.disabled = readOnly;
        label.setAttribute('aria-pressed', String(i === focus));
      }
      row.classList.toggle('is-current', i === focus);
      st.weights[i].forEach((w, j) => {
        const cell = cells[j];
        const masked = causal && j > i;
        cell.classList.toggle('ag-hidden', masked);
        cell.style.setProperty('--level', `${Math.round(6 + w * 25)}%`);
        cell.textContent = masked ? '—' : i === 0 && causal ? '1' : share(w);
      });
    });
    note.textContent = (causal ? '— means blocked, with weight 0. ' : '') + 'Rows sum to 1 before rounding.';

    for (const i of dragList) {
      handles[i].set(pl.sx(tokens[i].v[0]), pl.sy(tokens[i].v[1]));
      handles[i].setLabel(`${tokens[i].text}: ${fmt(tokens[i].v[0])}, ${fmt(tokens[i].v[1])}`);
    }

    // the working for the row in focus
    const f = tokens[focus];
    const scoreText = tokens.map((t, j) => `${t.text} ${causal && j > focus ? 'blocked' : fmt(st.scores[focus][j])}`).join(' · ');
    line.replaceChildren(
      h('span', { html: mdInline(`**${f.text}** (${fmt(f.v[0])}, ${fmt(f.v[1])}) scores: ${scoreText}`) }),
      h('span', { html: mdInline(`new **${f.text}** = (${fmt(nv[0])}, ${fmt(nv[1])})`) }),
    );
    const vectors = tokens.map((t) => `${t.text} at (${fmt(t.v[0])}, ${fmt(t.v[1])})`);
    svg.setAttribute('aria-label', `${vectors.join(', ')}. Dashed arrow for ${f.text} at (${fmt(nv[0])}, ${fmt(nv[1])}).`);
  }

  for (const i of dragList) {
    handles[i] = handle(svg, {
      x: pl.sx(tokens[i].v[0]), y: pl.sy(tokens[i].v[1]), color: COLORS[i % COLORS.length], label: tokens[i].text, keyStep: pl.kx * snap, keyStepY: pl.ky * snap,
      onMove: (px, py) => {
        if (readOnly) return;
        const nx = tidy(clamp(snapTo(pl.ux(px), snap), Math.max(-range, win.x[0]), Math.min(range, win.x[1])), 4);
        const ny = tidy(clamp(snapTo(pl.uy(py), snap), Math.max(-range, win.y[0]), Math.min(range, win.y[1])), 4);
        if (nx === tokens[i].v[0] && ny === tokens[i].v[1]) return;
        tokens[i].v = [nx, ny];
        draw();
        env.onChange(getState());
      },
    });
  }

  let maskButton;
  function showMask() {
    maskButton.setAttribute('aria-pressed', String(causal));
    maskButton.lastChild.textContent = `Block later tokens: ${causal ? 'on' : 'off'}`;
  }
  if (spec.causal === 'toggle' && !isStatic) {
    maskButton = button('Block later tokens', () => {
      if (readOnly) return;
      causal = !causal;
      showMask();
      draw();
      env.announce(`${maskButton.textContent}. ${line.innerText}`);
      env.onChange(getState());
    });
    showMask();
    fr.buttons.appendChild(maskButton);
  }

  let swapBtn = null;
  const swapLabel = () => {
    const next = swap.options[(option + 1) % swap.options.length];
    return `Swap “${tokens[swap.index].text}” for “${next.text}”`;
  };
  const place = (k) => {
    option = k;
    const o = swap.options[k];
    tokens[swap.index] = { text: String(o.text), v: [Number(o.v[0]), Number(o.v[1])] };
    if (!seen.includes(k)) seen.push(k);
  };
  if (swap && !isStatic) {
    swapBtn = button(swapLabel(), () => {
      if (readOnly) return;
      place((option + 1) % swap.options.length);
      swapBtn.lastChild.textContent = swapLabel();
      play('tap');
      draw();
      env.announce(`Now: ${tokens.map((t) => t.text).join(' ')}.`);
      env.onChange(getState());
    }, { variant: 'primary' });
    fr.buttons.appendChild(swapBtn);
  }

  draw();
  for (const i of dragList) svg.appendChild(handles[i].el);
  if (readOnly || isStatic) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (swap && Array.isArray(next.seen)) for (const k of next.seen) if (k >= 0 && k < swap.options.length && !seen.includes(k)) seen.push(k);
      if (swap && typeof next.option === 'number' && next.option >= 0 && next.option < swap.options.length) { place(next.option); if (swapBtn) swapBtn.lastChild.textContent = swapLabel(); }
      if (Array.isArray(next.vectors)) next.vectors.forEach((v, i) => { if (i < n && Array.isArray(v)) tokens[i].v = [Number(v[0]), Number(v[1])]; });
      if (maskButton && typeof next.causal === 'boolean') { causal = next.causal; showMask(); }
      if (typeof next.focus === 'number') focus = clamp(Math.round(next.focus), 0, n - 1);
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (maskButton) maskButton.disabled = readOnly;
      if (swapBtn) swapBtn.disabled = readOnly;
      if (!isStatic) for (const { label } of rows) label.disabled = readOnly;
      for (const i of dragList) handles[i].setEnabled(!readOnly);
    },
    destroy() { for (const i of dragList) handles[i].destroy(); },
  };
}

export const examples = [
  {
    title: 'attention-grid — the river bank and the money bank',
    spec: {
      type: 'attention-grid', axes: ['money', 'water'],
      tokens: [{ text: 'the', v: [0.5, 0.5] }, { text: 'river', v: [0, 2] }, { text: 'bank', v: [1, 1] }],
      swap: { index: 1, options: [{ text: 'river', v: [0, 2] }, { text: 'money', v: [2, 0] }] },
    },
  },
  {
    title: 'attention-grid — steer a token by dragging its vector',
    spec: {
      type: 'attention-grid', range: 3, window: { x: [-1, 3], y: [-2, 3] },
      tokens: [{ text: 'dog', v: [2, 0] }, { text: 'ball', v: [0, 2] }, { text: 'it', v: [1, 1] }], drag: [2], focus: 2,
    },
  },
];
