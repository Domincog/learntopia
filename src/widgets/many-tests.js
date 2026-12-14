/**
 * many-tests — a wall of significance tests, for seeing what happens when
 * many things are tested at once. Two modes:
 *
 *   'wall'   every tile is one study of an effect that does NOT exist. Press the button and each study
 *            gets its p-value; tiles below the threshold light up as "discoveries". Run batch after
 *            batch and count how many batches contain at least one.
 *   'paths'  one data set, many ways to analyse it (rows × columns). The learner taps a tile to run
 *            that analysis and see its p-value: a hands-on model of p-hacking.
 *
 * {
 *   type: 'many-tests',
 *   mode: 'wall',
 *   tests: 20,                       // tiles in the wall
 *   columns: 5,                      // tiles per row
 *   labels: ['red', 'green', …],     // optional names for the tiles
 *   alpha: 0.05,                     // threshold: a p-value below it counts as "significant"
 *   alphas: [0.05, 0.0025],          // optional: adds a picker …
 *   alphaLabels: ['0.05', '0.05 ÷ 20'],   // … with these captions
 *   batches: [1, 20],                // buttons: how many batches (walls) each one runs
 *   maxBatches: 500,
 *   start: 0,                        // batches already run when the figure appears
 *   p: [0.41, 0.03, …],              // a fixed wall instead of random p-values (no buttons): for pictures the text quotes
 *   drawer: false,                   // true: adds a switch between "every study" and "published only" (significant ones)
 *   noun: 'studies',                 // what the tiles are: "Run the 20 studies"
 *
 *   mode: 'paths',
 *   rows: ['Everyone', 'Women', 'Men', 'Over 50'],
 *   cols: ['Weight', 'Sleep', 'Mood', 'Energy', 'Memory'],
 *   p: [[0.41, 0.62, …], …],         // the p-value of every analysis: one row of numbers per row of tiles (fixed)
 *   open: [[0, 0]],                  // analyses already run at the start, as [row, column]
 *   alpha: 0.05,
 * }
 *
 * In wall mode the null hypothesis is true for every tile, so each p-value is drawn evenly between 0 and 1
 * with env.rng: that is how p-values behave when nothing is going on.
 *
 * State, wall:  { mode, alpha, tests, batches, hits, totalTests, totalHits, batchesWithHit, view, p }
 *   hits — tiles below the threshold in the wall on show · totalHits, batchesWithHit — over every batch so far
 *   Random unless `p` is given: check `batches` and `alpha`, never the counts.
 * State, paths: { mode, alpha, tried, opened, found, best, bestText, bestAt, hits }
 *   opened — analyses run so far as 'row-column' strings, in the order they were run · tried: how many
 *   found  — at least one of them has a p-value below the threshold · hits: how many do
 *   best, bestAt — the smallest p-value seen so far and where it is ([row, column]); null before the first
 *   bestText — `best` as it is printed on its tile
 *
 * setState accepts { batches, alpha, view } (wall) and { opened: [[row, column], …] } (paths).
 */
import { frame, button, readout, hue, h, clamp, formatNumber, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('many-tests', `
  .widget-many-tests .mt-pick { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--s2); }
  .widget-many-tests .mt-pick-label { font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); }
  .widget-many-tests .mt-pick .btn[aria-pressed='true'] { --btn-bg: var(--ink); --btn-fg: var(--paper); }
  .widget-many-tests.is-row .mt-pick { justify-content: flex-start; }
  .widget-many-tests .mt-board { padding: var(--s2); }
  .widget-many-tests .mt-header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--s1); }
  .widget-many-tests .mt-title, .widget-many-tests .mt-header {
    font-size: var(--fs-sm); font-weight: 800; margin: 0 0 var(--s1);
  }
  .widget-many-tests .mt-group + .mt-group { margin-top: var(--s2); }
  .widget-many-tests .mt-row {
    display: grid; gap: 5px; font-size: clamp(14px, var(--fs-sm), 18px);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, max(5.2em, var(--mt-cell))), 1fr));
  }
  .widget-many-tests .mt-tile {
    display: grid; place-content: center; min-width: 0; min-height: 44px; padding: 4px 1px; border: 1px solid var(--edge);
    border-radius: var(--r-sm); background: var(--sunken); color: var(--ink); text-align: center;
    font: inherit; font-weight: 700; line-height: 1.25; font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
  }
  .widget-many-tests .mt-tile.is-closed { background: var(--surface); border-style: dashed; }
  .widget-many-tests button.mt-tile.is-closed:not([aria-disabled]) { cursor: pointer; }
  .widget-many-tests button.mt-tile.is-closed:not([aria-disabled]):hover { background: var(--sunken); }
  .widget-many-tests button.mt-tile:focus-visible { outline: 3px solid var(--focus); outline-offset: 1px; }
  .widget-many-tests .mt-tile.is-hit { background: ${hue('yellow')}; color: #1D1B26; border-color: var(--edge-strong); }
  .widget-many-tests .mt-tile.is-faded { opacity: 0.16; }
  .widget-many-tests .mt-row.is-dense { grid-template-columns: repeat(var(--mt-cols), minmax(0, 1fr)); gap: 3px; }
  .widget-many-tests .is-dense .mt-tile { min-height: 0; aspect-ratio: 1.35; padding: 0; border-radius: 4px; }
  .widget-many-tests .is-dense .mt-tile.is-hit { border: 2px solid var(--ink); border-radius: 50%; }
`);

/**
 * A p-value as it is printed on a tile: "0.41", "0.037", "0.0024". Digits are cut off, never rounded up,
 * so a value printed as 0.049 really is below 0.05 and one printed as 0.05 really is not.
 */
export function pText(p) {
  if (p < 0.0001) return '< 0.0001';
  const places = p < 0.01 ? 4 : p < 0.1 ? 3 : 2;
  const k = Math.pow(10, places);
  return (Math.floor(p * k + 1e-9) / k).toFixed(places);
}

// Keep labels and values at reading size as the number of columns changes.
// Compact previews and large walls use a count and unlabelled tiles.
function boardFrame(compact, label) {
  const fr = frame({ compact, label });
  const board = h('div.mt-board', { role: 'group', 'aria-label': label });
  fr.el.classList.remove('w-fit');
  fr.canvas.replaceChildren(board);
  return { ...fr, board };
}

function tileRow(columns, dense) {
  const row = h('div.mt-row');
  row.classList.toggle('is-dense', dense);
  row.style.setProperty('--mt-cols', columns);
  row.style.setProperty('--mt-cell', `calc(${100 / columns}% - ${5 * (columns - 1) / columns}px)`);
  return row;
}

export default function create(spec, env) {
  const compact = !!env.compact;
  const paths = spec.mode === 'paths';
  const alphas = Array.isArray(spec.alphas) && spec.alphas.length ? spec.alphas.map(Number) : null;
  let alpha = Number(spec.alpha != null ? spec.alpha : alphas ? alphas[0] : 0.05);
  let readOnly = !!env.readOnly;
  const below = (p) => p < alpha;

  /* ================================================================ paths */
  if (paths) {
    const rows = spec.rows || ['All'];
    const cols = spec.cols || ['Outcome'];
    const table = rows.map((_, r) => cols.map((__, c) => Number((spec.p && spec.p[r] && spec.p[r][c]) != null ? spec.p[r][c] : 0.5)));
    const key = (r, c) => `${r}-${c}`;
    const valid = (r, c) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && r < rows.length && c >= 0 && c < cols.length;
    const initial = (spec.open || []).filter(([r, c]) => valid(r, c)).map(([r, c]) => key(r, c));
    let opened = initial.slice();

    const fr = boardFrame(compact, spec.alt || 'A grid of possible analyses');
    const roTried = readout('analyses run', { digits: 0 });
    const roBest = readout('smallest p so far', { color: 'orange' });
    if (!compact) fr.readouts.append(roTried.el, roBest.el);

    const getState = () => {
      let best = null;
      let bestAt = null;
      for (const k of opened) {
        const [r, c] = k.split('-').map(Number);
        if (best == null || table[r][c] < best) { best = table[r][c]; bestAt = [r, c]; }
      }
      const hits = opened.filter((k) => { const [r, c] = k.split('-').map(Number); return below(table[r][c]); }).length;
      return { mode: 'paths', alpha, tried: opened.length, opened: opened.slice(), found: hits > 0, best, bestText: best == null ? null : pText(best), bestAt, hits };
    };

    const tiles = [];
    const reveal = (r, c) => {
      if (readOnly || opened.includes(key(r, c))) return;
      opened.push(key(r, c));
      const p = table[r][c];
      play(below(p) ? 'pop' : 'tap');
      env.announce(`${cols[c]}, ${rows[r]}: p equals ${pText(p)}${below(p) ? ', below the threshold' : ''}.`);
      draw();
      env.onChange(getState());
    };
    rows.forEach((rowName, r) => {
      const row = tileRow(cols.length, compact);
      const group = h('div.mt-group', compact ? null : h('div.mt-title', rowName), row);
      fr.board.appendChild(group);
      cols.forEach((colName, c) => {
        const value = h('span');
        const tile = compact ? h('div.mt-tile') : h('button.mt-tile', { type: 'button' }, h('span', colName), value);
        if (!compact) {
          tile.dataset.keys = 'own';
          tile.addEventListener('click', () => reveal(r, c));
        }
        row.appendChild(tile);
        tiles.push({ r, c, tile, value, rowName, colName });
      });
    });

    function draw() {
      for (const t of tiles) {
        const isOpen = opened.includes(key(t.r, t.c));
        const p = table[t.r][t.c];
        const hit = isOpen && below(p);
        t.tile.classList.toggle('is-hit', hit);
        t.tile.classList.toggle('is-closed', !isOpen);
        t.value.textContent = isOpen ? `${hit ? '★ ' : ''}${pText(p)}` : '?';
        if (!compact) {
          t.tile.setAttribute('aria-label', `${t.colName}, ${t.rowName}: ${isOpen ? `p = ${pText(p)}${hit ? ', significant' : ''}` : 'not analysed yet'}`);
          t.tile.tabIndex = readOnly ? -1 : 0;
          if (isOpen || readOnly) t.tile.setAttribute('aria-disabled', 'true');
          else t.tile.removeAttribute('aria-disabled');
        }
      }
      const st = getState();
      roTried.set(`${st.tried} of ${tiles.length}`);
      roBest.set(st.best == null ? '—' : pText(st.best));
      if (resetBtn) resetBtn.disabled = readOnly || opened.length <= initial.length;
      fr.board.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}${st.tried} of ${tiles.length} analyses run.${st.best != null ? ` Smallest p-value so far: ${pText(st.best)}.` : ''}`);
    }
    let resetBtn = null;
    if (!compact && !spec.static) {
      resetBtn = button('Start again', () => { if (readOnly) return; opened = initial.slice(); draw(); env.onChange(getState()); }, { icon: 'reset', variant: 'ghost' });
      fr.buttons.appendChild(resetBtn);
    }
    draw();
    if (readOnly) fr.el.classList.add('is-readonly');
    return {
      el: fr.el,
      getState,
      setState(next) {
        if (!next) return;
        if (Array.isArray(next.opened)) {
          const list = next.opened.map((it) => (Array.isArray(it) ? it : String(it).split('-').map(Number))).filter(([r, c]) => valid(r, c)).map(([r, c]) => key(r, c));
          opened = Array.from(new Set(list));
        }
        if (next.alpha != null) alpha = Number(next.alpha);
        draw();
      },
      setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); draw(); },
    };
  }

  /* ================================================================= wall */
  const fixed = Array.isArray(spec.p) ? spec.p.map(Number) : null;
  const tests = fixed ? fixed.length : clamp(Math.round(spec.tests || 20), 1, 400);
  const columns = clamp(Math.round(spec.columns || (tests > 40 ? 10 : 5)), 1, 20);
  const maxBatches = clamp(Math.round(spec.maxBatches || 500), 1, 5000);
  const noun = spec.noun || 'studies';
  const labels = Array.isArray(spec.labels) ? spec.labels : null;
  const roomy = columns <= 6;
  let view = 'all';
  /** Every batch run so far; the last one is on show. */
  const history = fixed ? [fixed] : [];
  const runBatch = () => { const batch = []; for (let i = 0; i < tests; i++) batch.push(env.rng.next()); history.push(batch); };

  const fr = boardFrame(compact, spec.alt || 'A wall of studies');
  const headLeft = h('span');
  const headRight = h('span');
  const dense = !roomy || compact;
  if (!compact) fr.board.appendChild(h('div.mt-header', headLeft, headRight));
  const row = tileRow(columns, dense);
  fr.board.appendChild(row);
  const tiles = Array.from({ length: tests }, (_, i) => {
    const tile = h('div.mt-tile');
    const value = h('span');
    if (!dense) {
      if (labels && labels[i] != null) tile.appendChild(h('span', labels[i]));
      tile.appendChild(value);
    }
    row.appendChild(tile);
    return { tile, value };
  });
  const roBatches = readout('batches run', { digits: 0 });
  const roAny = readout('batches with a "discovery"', { color: 'orange' });
  if (!compact && !fixed) fr.readouts.append(roBatches.el, roAny.el);

  function getState() {
    const now = history.length ? history[history.length - 1] : null;
    let totalHits = 0;
    let batchesWithHit = 0;
    for (const batch of history) { const k = batch.filter(below).length; totalHits += k; if (k) batchesWithHit++; }
    return {
      mode: 'wall', alpha, tests, batches: history.length, hits: now ? now.filter(below).length : 0,
      totalTests: history.length * tests, totalHits, batchesWithHit, view, p: now ? now.slice() : [],
    };
  }

  const alphaBtns = [];
  const viewBtns = [];
  const runBtns = [];
  let resetBtn = null;
  const alphaText = () => {
    const i = alphas ? alphas.findIndex((a) => Math.abs(a - alpha) < 1e-12) : -1;
    return i >= 0 && spec.alphaLabels && spec.alphaLabels[i] ? spec.alphaLabels[i] : formatNumber(alpha, 5);
  };
  function draw() {
    const st = getState();
    const now = history.length ? history[history.length - 1] : null;
    tiles.forEach((t, i) => {
      const p = now ? now[i] : null;
      const hit = p != null && below(p);
      const hidden = view === 'published' && p != null && !hit;
      t.tile.classList.toggle('is-hit', hit);
      t.tile.classList.toggle('is-closed', p == null);
      t.tile.classList.toggle('is-faded', hidden);
      t.value.textContent = p == null ? '?' : `${hit ? '★ ' : ''}${pText(p)}`;
    });
    headLeft.textContent = `Significant means p < ${alphaText()}`;
    headRight.textContent = !now ? '' : view === 'published'
      ? `published: ${st.hits} of ${tests}`
      : `★ ${st.hits} of ${tests}`;
    roBatches.set(st.batches);
    roAny.set(st.batches ? `${st.batchesWithHit} of ${st.batches}` : '—');
    for (const [key, btn] of alphaBtns) btn.setAttribute('aria-pressed', String(Math.abs(key - alpha) < 1e-12));
    for (const [key, btn] of viewBtns) btn.setAttribute('aria-pressed', String(key === view));
    for (const btn of runBtns) btn.disabled = readOnly || history.length >= maxBatches;
    if (resetBtn) resetBtn.disabled = readOnly || !history.length;
    fr.board.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}${tests} ${noun} of effects that do not exist. `
      + (now ? `In this batch ${st.hits} have a p-value below ${alphaText()}.` : 'Not run yet.')
      + (!fixed && st.batches ? ` ${st.batches} batches run; ${st.batchesWithHit} of them contain at least one such result.` : ''));
  }

  const changed = () => { draw(); env.onChange(getState()); };
  if (!compact && !spec.static) {
    const picker = (label, items, into, onPick) => {
      const box = h('div.mt-pick', h('span.mt-pick-label', label));
      for (const [key, text] of items) {
        const btn = button(text, () => { if (readOnly) return; onPick(key); play('select'); changed(); });
        btn.setAttribute('aria-pressed', 'false');
        into.push([key, btn]);
        box.appendChild(btn);
      }
      fr.controls.appendChild(box);
    };
    if (alphas) picker('Threshold:', alphas.map((a, i) => [a, (spec.alphaLabels && spec.alphaLabels[i]) || formatNumber(a, 5)]), alphaBtns, (a) => { alpha = a; });
    if (spec.drawer) picker('Show:', [['all', `every ${noun.replace(/ies$/, 'y').replace(/s$/, '')}`], ['published', 'published only']], viewBtns, (v) => { view = v; });
    if (!fixed) {
      const take = (times) => {
        if (readOnly) return;
        const room = maxBatches - history.length;
        if (room <= 0) { env.announce('That is plenty of batches. Press Reset to start again.'); return; }
        for (let i = 0; i < Math.min(times, room); i++) runBatch();
        const st = getState();
        play(st.hits ? 'pop' : 'tick');
        env.announce(`Batch ${st.batches}: ${st.hits} of ${tests} below the threshold. ${st.batchesWithHit} of ${st.batches} batches so far contain at least one.`);
        changed();
      };
      (Array.isArray(spec.batches) && spec.batches.length ? spec.batches : [1, 20]).forEach((times, i) => {
        const btn = button(times === 1 ? `Run the ${tests} ${noun}` : `Run ${times} batches`, () => take(times), i === 0 ? { icon: 'play', variant: 'primary' } : { icon: 'layers' });
        runBtns.push(btn);
        fr.buttons.appendChild(btn);
      });
      resetBtn = button('Reset', () => { if (readOnly) return; history.length = 0; changed(); }, { icon: 'reset', variant: 'ghost' });
      fr.buttons.appendChild(resetBtn);
    }
  }
  if (spec.start && !fixed) for (let i = 0; i < clamp(Math.round(spec.start), 0, maxBatches); i++) runBatch();
  draw();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.alpha != null && (!alphas || alphas.some((a) => Math.abs(a - Number(next.alpha)) < 1e-12))) alpha = Number(next.alpha);
      if (next.view === 'all' || next.view === 'published') view = next.view;
      if (typeof next.batches === 'number' && !fixed) {
        const want = clamp(Math.round(next.batches), 0, maxBatches);
        if (history.length > want) history.length = want;
        while (history.length < want) runBatch();
      }
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      for (const [, btn] of [...alphaBtns, ...viewBtns]) btn.disabled = readOnly;
      draw();
    },
  };
}

export const examples = [
  {
    title: 'many-tests — twenty studies of effects that do not exist',
    spec: { type: 'many-tests', tests: 20, alphas: [0.05, 0.0025], alphaLabels: ['0.05', '0.05 ÷ 20'], start: 3 },
  },
  {
    title: 'many-tests — one data set, twenty analyses to choose from',
    spec: {
      type: 'many-tests', mode: 'paths', rows: ['Everyone', 'Women', 'Men', 'Over 50'], cols: ['Weight', 'Sleep', 'Mood', 'Energy', 'Memory'], open: [[0, 0]],
      p: [[0.41, 0.62, 0.18, 0.77, 0.33], [0.55, 0.09, 0.03, 0.48, 0.91], [0.29, 0.84, 0.66, 0.12, 0.37], [0.07, 0.52, 0.71, 0.24, 0.045]],
    },
  },
];
