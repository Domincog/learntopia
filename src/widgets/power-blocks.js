/**
 * power-blocks — powers as pictures you can count.
 *
 *   'square'  an n × n square of tiles: n² ("n squared")
 *   'cube'    an n × n × n block of small cubes: n³ ("n cubed")
 *   'double'  one tile doubled n times: 2ⁿ. Each doubling lays a copy (in a second colour)
 *             beside or below everything that was there before.
 *
 * With `total`, the square is laid from a fixed supply of tiles: tiles that are left over, or
 * places that stay empty, show at a glance whether the supply is a perfect square, and between
 * which two whole numbers its square root lies.
 *
 * {
 *   type: 'power-blocks',
 *   mode: 'square',            // 'square' | 'cube' | 'double'
 *   n: 4,                      // side of the square, edge of the cube, or number of doublings
 *   range: [1, 10],            // ends of the slider (defaults: square 1–10, cube 1–5, double 0–10)
 *   modes: ['square', 'cube'], // optional: buttons that switch between these pictures
 *   total: 50,                 // square only: how many tiles there are to lay
 *   power: true,               // write the power in the line under the picture (4 × 4 = 4² = 16); false: 4 × 4 = 16
 *   label: 'folds',            // name of the slider (defaults: side, edge, doublings)
 *   unit: 'layers',            // what is being counted, added to the line: "… = 8 layers"
 *   static: false,             // true: a picture, no slider
 * }
 *
 * State: { mode, n, value, total, used, left, missing, exact }
 *   value    n², n³ or 2ⁿ
 *   total    the supply of tiles (null without `total`), and for that supply:
 *   used     tiles lying in the square
 *   left     tiles left over (0 when the square takes them all)
 *   missing  empty places in the square (0 when there are enough tiles)
 *   exact    the tiles fill the square with none left over
 *
 * setState accepts { n, mode }.
 */
import { frame, sliderRow, button, hue, s, h, clamp, mdInline, addStyles } from './kit.js';
import { play } from '../core/audio.js';

const W = 520;
const H = 290;
const MODES = ['square', 'cube', 'double'];
const DEFAULT_RANGE = { square: [1, 10], cube: [1, 5], double: [0, 10] };
const HARD_MAX = { square: 15, cube: 6, double: 12 };
const SLIDER_LABEL = { square: 'side', cube: 'edge', double: 'doublings' };

/** n², n³ or 2ⁿ. */
export function powerValue(mode, n) {
  if (mode === 'cube') return n * n * n;
  if (mode === 'double') return Math.pow(2, n);
  return n * n;
}

/** How 2ⁿ tiles are laid out: doublings widen and deepen the block in turn. doubleLayout(5) -> { rows: 4, cols: 8 } */
export function doubleLayout(n) {
  return { rows: Math.pow(2, Math.floor(n / 2)), cols: Math.pow(2, Math.ceil(n / 2)) };
}

/** Lay `total` tiles into an n × n square: squareFit(50, 7) -> { used: 49, left: 1, missing: 0, exact: false } */
export function squareFit(total, n) {
  const places = n * n;
  return { used: Math.min(total, places), left: Math.max(0, total - places), missing: Math.max(0, places - total), exact: total === places };
}

const commas = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const texNum = (v) => commas(v).replace(/,/g, '{,}');

/**
 * The line under the picture, as lesson markdown.
 *   powerLine('square', 4)                 -> "$4 \times 4 = 4^2 = 16$"
 *   powerLine('double', 3, { power: false }) -> "$2 \times 2 \times 2 = 8$"
 */
export function powerLine(mode, n, { power = true, unit = '', total = null } = {}) {
  const value = powerValue(mode, n);
  const tail = unit ? ` ${unit}` : '';
  if (mode === 'square' && total != null) {
    const fit = squareFit(total, n);
    const head = `$${n} \\times ${n} = ${texNum(n * n)}$`;
    if (fit.exact) return `${head}: all ${commas(total)} tiles, none left over.`;
    if (fit.left) return `${head}: ${commas(fit.left)} of the ${commas(total)} tiles ${fit.left === 1 ? 'is' : 'are'} left over.`;
    return `${head} places, but only ${commas(total)} tiles: ${commas(fit.missing)} short.`;
  }
  if (mode === 'double') {
    if (n === 0) return `No doubling yet: **1**${tail}`;
    const product = n <= 6 ? Array(n).fill('2').join(' \\times ') : `\\underbrace{2 \\times 2 \\times \\cdots \\times 2}_{${n} \\text{ twos}}`;
    return `$${product} = ${power ? `2^{${n}} = ` : ''}${texNum(value)}$${tail}`;
  }
  const copies = mode === 'cube' ? 3 : 2;
  return `$${Array(copies).fill(String(n)).join(' \\times ')} = ${power ? `${n}^${copies} = ` : ''}${texNum(value)}$${tail}`;
}

addStyles('power-blocks', `
  .widget-power-blocks .w-canvas svg { touch-action: manipulation; }
  .widget-power-blocks .pb-line {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0 var(--s2);
    min-height: 3.2em; padding: var(--s2) var(--s4);
    border: var(--bw) dashed var(--hair); border-radius: var(--r);
    text-align: center; line-height: 1.35;
  }
  .widget-power-blocks .pb-line.is-exact { border-style: solid; border-color: var(--green); background: var(--green-soft); }
  .widget-power-blocks .pb-modes .btn[aria-pressed='true'] { background: var(--blue-soft); }
`);

export default function create(spec, env) {
  const interactive = !spec.static && !env.compact;
  const modes = Array.isArray(spec.modes) ? spec.modes.filter((m) => MODES.includes(m)) : [];
  let mode = MODES.includes(spec.mode) ? spec.mode : (modes[0] || 'square');
  if (modes.length && !modes.includes(mode)) modes.unshift(mode);
  const total = spec.total != null && Number.isFinite(Number(spec.total)) ? Math.max(1, Math.round(Number(spec.total))) : null;
  const power = spec.power !== false;
  let readOnly = !!env.readOnly;

  const rangeOf = (m) => {
    const d = DEFAULT_RANGE[m];
    const r = Array.isArray(spec.range) && (!modes.length || m === (spec.mode || modes[0])) ? spec.range : d;
    const lo = clamp(Math.round(r[0]), m === 'double' ? 0 : 1, HARD_MAX[m]);
    return [lo, clamp(Math.round(r[1]), lo, HARD_MAX[m])];
  };
  let [lo, hi] = rangeOf(mode);
  let n = clamp(Math.round(spec.n != null ? spec.n : lo), lo, hi);

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || 'Blocks showing a power' });
  const { svg } = fr;
  const gPic = s('g');
  svg.appendChild(gPic);
  const line = h('div.pb-line', { 'aria-live': 'polite' });
  if (!env.compact) fr.el.insertBefore(line, fr.buttons);

  const getState = () => {
    const fit = mode === 'square' && total != null ? squareFit(total, n) : { used: null, left: null, missing: null, exact: null };
    return { mode, n, value: powerValue(mode, n), total: mode === 'square' ? total : null, ...fit };
  };

  /* ------------------------------------------------------------ drawing */
  const tile = (x, y, size, fill, extra = {}) => s('rect', {
    x: x + 0.5, y: y + 0.5, width: Math.max(1, size - 1), height: Math.max(1, size - 1), rx: Math.min(4, size * 0.16),
    fill, stroke: 'var(--edge-strong)', 'stroke-width': size >= 18 ? 2 : size >= 10 ? 1.25 : 0.6, ...extra,
  });

  function drawSquare() {
    const side = Math.min(40, 220 / n);
    const full = side * n;
    const roomRight = total != null ? 170 : 0;
    const x0 = (W - roomRight - full) / 2 + (total != null ? 0 : 0);
    const y0 = (H - full) / 2 + 10;
    const fit = total != null ? squareFit(total, n) : null;
    for (let i = 0; i < n * n; i++) {
      const x = x0 + (i % n) * side;
      const y = y0 + Math.floor(i / n) * side;
      if (fit && i >= fit.used) gPic.appendChild(tile(x, y, side, 'none', { stroke: 'var(--ink-3)', 'stroke-dasharray': side >= 14 ? '4 3' : '2 2' }));
      else gPic.appendChild(tile(x, y, side, hue('blue')));
    }
    // the two sides, counted
    gPic.appendChild(s('text.fig-label', { x: x0 + full / 2, y: y0 - 10, 'text-anchor': 'middle' }, String(n)));
    gPic.appendChild(s('text.fig-label', { x: x0 - 12, y: y0 + full / 2 + 5, 'text-anchor': 'end' }, String(n)));
    if (fit) {
      // tiles that found no place wait in a block on the right
      const lx = W - roomRight + 8;
      const small = 13;
      const perRow = 10;
      const shown = Math.min(fit.left, 120);
      for (let i = 0; i < shown; i++) gPic.appendChild(tile(lx + (i % perRow) * small, 62 + Math.floor(i / perRow) * small, small, hue('orange')));
      const caption = fit.exact ? 'none left over' : fit.left ? `${commas(fit.left)} left over` : `${commas(fit.missing)} empty ${fit.missing === 1 ? 'place' : 'places'}`;
      gPic.appendChild(s('text.fig-label', { x: lx + (perRow * small) / 2, y: 48, 'text-anchor': 'middle', style: `fill:${hue(fit.exact ? 'green' : fit.left ? 'orange' : 'gray', 'text')}` }, caption));
    }
  }

  function drawCube() {
    const u = Math.min(40, 150 / n);
    const dx = u * 0.52;
    const dy = u * 0.34;
    const full = u * n;
    const x0 = (W - full - dx * n) / 2;
    const y0 = (H + full + dy * n) / 2;       // bottom-left corner of the front face
    const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const stroke = { stroke: 'var(--edge-strong)', 'stroke-width': u >= 24 ? 2 : 1.25, 'stroke-linejoin': 'round' };
    // top face: the n × n tiles of the top layer
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const bx = x0 + i * u + j * dx;
        const by = y0 - full - j * dy;
        gPic.appendChild(s('polygon', { points: pts([[bx, by], [bx + u, by], [bx + u + dx, by - dy], [bx + dx, by - dy]]), fill: hue('blue'), ...stroke }));
      }
    }
    // right face
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        const bx = x0 + full + j * dx;
        const by = y0 - k * u - j * dy;
        gPic.appendChild(s('polygon', { points: pts([[bx, by], [bx + dx, by - dy], [bx + dx, by - dy - u], [bx, by - u]]), fill: hue('blue'), 'fill-opacity': 0.45, ...stroke }));
      }
    }
    // front face
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        gPic.appendChild(s('rect', { x: x0 + i * u, y: y0 - (k + 1) * u, width: u, height: u, fill: hue('blue', 'soft'), ...stroke }));
      }
    }
    gPic.appendChild(s('text.fig-label', { x: x0 + full / 2, y: y0 + 20, 'text-anchor': 'middle' }, String(n)));
    gPic.appendChild(s('text.fig-label', { x: x0 - 12, y: y0 - full / 2 + 5, 'text-anchor': 'end' }, String(n)));
    gPic.appendChild(s('text.fig-label', { x: x0 + full + (dx * n) / 2 + 14, y: y0 - (dy * n) / 2 + 12, 'text-anchor': 'start' }, String(n)));
  }

  function drawDouble() {
    const { rows, cols } = doubleLayout(n);
    const size = Math.min(44, (W - 48) / cols, (H - 44) / rows);
    const x0 = (W - cols * size) / 2;
    const y0 = (H - rows * size) / 2;
    // the newest copy: the right half after an odd doubling, the lower half after an even one
    const isNew = (row, col) => n > 0 && (n % 2 === 1 ? col >= cols / 2 : row >= rows / 2);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        gPic.appendChild(tile(x0 + col * size, y0 + row * size, size, hue(isNew(row, col) ? 'orange' : 'blue')));
      }
    }
    if (n > 0 && size >= 7) {
      // a gap line between what was there and its copy
      const a = n % 2 === 1 ? [x0 + (cols * size) / 2, y0 - 8, x0 + (cols * size) / 2, y0 + rows * size + 8] : [x0 - 8, y0 + (rows * size) / 2, x0 + cols * size + 8, y0 + (rows * size) / 2];
      gPic.appendChild(s('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '1 7' }));
    }
  }

  function describe() {
    const st = getState();
    if (mode === 'square' && total != null) {
      return `${total} tiles laid as a square with side ${n}: ${st.exact ? 'they fill it exactly' : st.left ? `${st.left} left over` : `${st.missing} places stay empty`}.`;
    }
    if (mode === 'square') return `A square of tiles, ${n} by ${n}: ${st.value} tiles.`;
    if (mode === 'cube') return `A block of small cubes, ${n} by ${n} by ${n}: ${st.value} cubes.`;
    return `One tile doubled ${n} ${n === 1 ? 'time' : 'times'}: ${commas(st.value)} tiles.`;
  }

  function render() {
    gPic.replaceChildren();
    if (mode === 'cube') drawCube(); else if (mode === 'double') drawDouble(); else drawSquare();
    const st = getState();
    line.replaceChildren(h('span', { html: mdInline(powerLine(mode, n, { power, unit: spec.unit || '', total: mode === 'square' ? total : null })) }));
    line.classList.toggle('is-exact', st.exact === true);
    svg.setAttribute('aria-label', describe());
  }

  /* ----------------------------------------------------------- controls */
  let row = null;
  const modeButtons = new Map();
  function buildSlider() {
    const next = sliderRow({
      label: spec.label && (!modes.length || mode === (spec.mode || modes[0])) ? spec.label : SLIDER_LABEL[mode],
      min: lo, max: Math.max(hi, lo + 1), step: 1, value: n, color: 'blue',
      onInput: (v) => {
        if (readOnly) { next.set(n); return; }
        const nv = clamp(Math.round(v), lo, hi);
        if (nv === n) { next.set(n); return; }
        n = nv;
        play('tap');
        render();
        env.onChange(getState());
      },
    });
    next.setDisabled(readOnly);
    if (row) fr.controls.replaceChild(next.el, row.el); else fr.controls.appendChild(next.el);
    row = next;
  }

  function setMode(next, notify) {
    if (!MODES.includes(next) || next === mode) return;
    mode = next;
    [lo, hi] = rangeOf(mode);
    n = clamp(n, lo, hi);
    for (const [m, btn] of modeButtons) btn.setAttribute('aria-pressed', String(m === mode));
    if (interactive) buildSlider();
    render();
    if (notify) env.onChange(getState());
  }

  if (interactive) {
    buildSlider();
    if (modes.length > 1) {
      fr.buttons.classList.add('pb-modes');
      for (const m of modes) {
        const btn = button(m === 'double' ? 'Doubling' : m[0].toUpperCase() + m.slice(1), () => { if (!readOnly) { play('select'); setMode(m, true); } });
        btn.setAttribute('aria-pressed', String(m === mode));
        modeButtons.set(m, btn);
        fr.buttons.appendChild(btn);
      }
    }
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.mode) setMode(next.mode, false);
      if (next.n != null) {
        n = clamp(Math.round(Number(next.n) || 0), lo, hi);
        if (row) row.set(n);
        render();
      }
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (row) row.setDisabled(readOnly);
    },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'power-blocks — a square number, with a switch to the cube', spec: { type: 'power-blocks', mode: 'square', n: 4, modes: ['square', 'cube'] } },
  { title: 'power-blocks — doubling', spec: { type: 'power-blocks', mode: 'double', n: 5, label: 'folds', unit: 'layers' } },
  { title: 'power-blocks — 50 tiles do not make a square', spec: { type: 'power-blocks', mode: 'square', n: 7, total: 50, range: [1, 10] } },
  { title: 'power-blocks — a cube, as a picture', spec: { type: 'power-blocks', mode: 'cube', n: 3, static: true } },
];
