/**
 * series-diff — interactive sequence inspector for number and letter series.
 *
 * Two modes:
 *
 * 1. 'number' (default) — shows a row of sequence boxes (with an optional '?'
 *    at the end or middle) and lets the learner reveal diagnostic layers:
 *    first differences (gaps between neighbours), second differences (gaps
 *    between gaps), ratios (multipliers), or alternating odd/even strands.
 *
 *    {
 *      type: 'series-diff', mode: 'number',
 *      terms: [3, 6, 11, 18, 27],     // numbers (use null for a missing '?' box)
 *      missing: true,                 // append a '?' box at the end (if no null in terms)
 *      tools: ['diff1', 'diff2', 'ratio', 'split'],  // which inspection buttons to offer
 *      show: ['diff1'],               // initially visible layers
 *      static: false,                 // true: picture only, no toggle buttons
 *    }
 *    State: { shown: [...], seen: [...], split: bool, diff1: [...], diff2: [...] }
 *
 * 2. 'alpha' — shows the A–Z alphabet strip with the EJOTY anchors
 *    (E=5, J=10, O=15, T=20, Y=25) highlighted, and optionally marks a letter
 *    sequence and its step sizes along the strip. Tapping any letter highlights
 *    its position (1..26) and distance to the nearest EJOTY anchor.
 *
 *    {
 *      type: 'series-diff', mode: 'alpha',
 *      letters: ['B', 'E', 'H', 'K'], // optional sequence highlighted on the strip
 *      anchors: true,                 // highlight E=5, J=10, O=15, T=20, Y=25
 *      pick: false,                   // true: learner taps a letter as the answer
 *      static: false,
 *    }
 *    State: { selected: 'N' | null, pos: 14 | null, inspected: [...] }
 *
 * Keyboard: toggle buttons and alphabet cells are focusable buttons.
 */
import { frame, button, hue, s, h, tidy, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('series-diff', `
  .widget-series-diff .sd-active { background: var(--blue-soft); border-color: var(--blue); color: var(--blue-text); font-weight: 700; }
  .widget-series-diff .sd-note { font-size: 0.88rem; color: var(--ink-2); text-align: center; margin: 0.2rem 0 0; min-height: 1.4em; }
  .widget-series-diff .sd-alpha-cell { cursor: pointer; }
  .widget-series-diff .sd-alpha-cell:focus-visible rect { stroke: var(--orange); stroke-width: 3; }
`);

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const EJOTY = new Set([5, 10, 15, 20, 25]);

/** Position 1..26 for a letter A..Z (or null). */
export function letterPos(ch) {
  const idx = ALPHABET.indexOf(String(ch || '').trim().toUpperCase());
  return idx >= 0 ? idx + 1 : null;
}

/** Letter for 1-based position (wraps cleanly modulo 26). */
export function posLetter(pos) {
  const idx = (((Math.round(pos) - 1) % 26) + 26) % 26;
  return ALPHABET[idx];
}

/** Compute first differences, second differences, and adjacent ratios for a numeric sequence. */
export function analyzeSeries(terms) {
  const diff1 = [];
  const ratios = [];
  for (let i = 0; i < terms.length - 1; i++) {
    const a = terms[i];
    const b = terms[i + 1];
    if (Number.isFinite(a) && Number.isFinite(b)) {
      diff1.push(tidy(b - a));
      ratios.push(a !== 0 ? tidy(b / a) : null);
    } else {
      diff1.push(null);
      ratios.push(null);
    }
  }
  const diff2 = [];
  for (let i = 0; i < diff1.length - 1; i++) {
    const a = diff1[i];
    const b = diff1[i + 1];
    diff2.push(Number.isFinite(a) && Number.isFinite(b) ? tidy(b - a) : null);
  }
  const oddTerms = terms.filter((v, i) => i % 2 === 0 && Number.isFinite(v));
  const evenTerms = terms.filter((v, i) => i % 2 === 1 && Number.isFinite(v));
  const oddGaps = oddTerms.slice(1).map((v, i) => tidy(v - oddTerms[i]));
  const evenGaps = evenTerms.slice(1).map((v, i) => tidy(v - evenTerms[i]));
  return { diff1, diff2, ratios, oddTerms, evenTerms, oddGaps, evenGaps };
}

const fmtSigned = (v) => (v == null ? '?' : v >= 0 ? `+${tidy(v)}` : `−${tidy(Math.abs(v))}`);
const fmtRatio = (v) => {
  if (v == null) return '?';
  const t = tidy(v);
  if (Number.isInteger(t)) return `×${t}`;
  if (t > 0 && t < 1 && Number.isInteger(tidy(1 / t))) return `÷${tidy(1 / t)}`;
  return `×${Number(t.toFixed(2))}`;
};

export default function create(spec, env) {
  const mode = spec.mode || 'number';
  const fixed = !!spec.static || !!env.compact;
  let readOnly = !!env.readOnly;
  if (mode === 'alpha') return createAlpha(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
  return createNumber(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
}

function createNumber(spec, env, fixed, getRO, setRO) {
  const rawTerms = Array.isArray(spec.terms) ? spec.terms.slice() : [2, 5, 10, 17, 26];
  const terms = spec.missing && !rawTerms.includes(null) ? [...rawTerms, null] : rawTerms;
  const tools = Array.isArray(spec.tools) && spec.tools.length ? spec.tools : ['diff1', 'diff2', 'split'];
  const shown = new Set(Array.isArray(spec.show) ? spec.show : []);
  const seen = new Set(shown);
  const info = analyzeSeries(terms);

  const height = 225;
  const fr = frame({ width: 560, height, label: spec.alt || `Number sequence ${terms.map((t) => (t == null ? '?' : t)).join(', ')}` });
  const noteEl = h('p.sd-note');
  fr.el.insertBefore(noteEl, fr.buttons);

  const toolLabels = {
    diff1: '1st differences',
    diff2: '2nd differences',
    ratio: 'Ratios (× / ÷)',
    split: 'Odd / Even strands',
  };
  const btns = new Map();

  if (!fixed) {
    for (const t of tools) {
      const btn = button(toolLabels[t] || t, () => {
        if (getRO()) return;
        if (shown.has(t)) shown.delete(t);
        else {
          if (t === 'split') { shown.delete('diff1'); shown.delete('diff2'); shown.delete('ratio'); }
          else shown.delete('split');
          if (t === 'diff2') shown.add('diff1');
          shown.add(t);
          seen.add(t);
        }
        play('select');
        render();
        env.onChange(getState());
      });
      btns.set(t, btn);
      fr.buttons.appendChild(btn);
    }
  }

  function getState() {
    return {
      shown: Array.from(shown).sort(),
      seen: Array.from(seen).sort(),
      split: shown.has('split'),
      diff1: info.diff1,
      diff2: info.diff2,
    };
  }

  function render() {
    for (const [t, btn] of btns) {
      const on = shown.has(t);
      btn.classList.toggle('sd-active', on);
      btn.setAttribute('aria-pressed', String(on));
    }

    fr.svg.textContent = '';
    const n = terms.length;
    const padX = 28;
    const boxW = Math.min(72, Math.floor((560 - padX * 2 - (n - 1) * 10) / n));
    const gap = Math.min(18, n > 1 ? Math.floor((560 - padX * 2 - n * boxW) / (n - 1)) : 0);
    const totalW = n * boxW + (n - 1) * gap;
    const startX = (560 - totalW) / 2;
    const boxY = 34;
    const boxH = 48;
    const cxOf = (i) => startX + i * (boxW + gap) + boxW / 2;
    const isSplit = shown.has('split');

    // Draw term boxes
    terms.forEach((v, i) => {
      const bx = startX + i * (boxW + gap);
      const isMissing = v == null;
      const strandHue = i % 2 === 0 ? 'blue' : 'orange';
      const fill = isMissing ? hue('yellow', 'soft') : isSplit ? hue(strandHue, 'soft') : 'var(--surface)';
      const stroke = isMissing ? hue('orange') : isSplit ? hue(strandHue) : 'var(--ink)';
      fr.svg.appendChild(s('rect', {
        x: bx, y: boxY, width: boxW, height: boxH, rx: 10,
        fill, stroke, 'stroke-width': 2.5, 'stroke-dasharray': isMissing ? '5 3' : null,
      }));
      fr.svg.appendChild(s('text', {
        x: bx + boxW / 2, y: boxY + 30, 'text-anchor': 'middle', class: 'fig-label',
        fill: isMissing ? hue('orange', 'text') : 'var(--ink)', 'font-weight': 700,
      }, isMissing ? '?' : String(tidy(v))));
      // Position index label above
      fr.svg.appendChild(s('text', {
        x: bx + boxW / 2, y: boxY - 10, 'text-anchor': 'middle', class: 'tick-label',
        fill: isSplit ? hue(strandHue, 'text') : 'var(--ink-3)',
      }, `#${i + 1}`));
    });

    if (isSplit) {
      // Draw odd strand arcs below, even strand arcs further below
      const drawStrand = (parity, color, yArc, yLabel) => {
        const idxs = terms.map((v, i) => (i % 2 === parity ? i : -1)).filter((i) => i >= 0);
        for (let k = 0; k < idxs.length - 1; k++) {
          const i1 = idxs[k];
          const i2 = idxs[k + 1];
          const x1 = cxOf(i1);
          const x2 = cxOf(i2);
          const mx = (x1 + x2) / 2;
          fr.svg.appendChild(s('path', {
            d: `M ${x1} ${boxY + boxH + 4} Q ${mx} ${yArc} ${x2} ${boxY + boxH + 4}`,
            fill: 'none', stroke: hue(color), 'stroke-width': 2.5, 'stroke-linecap': 'round',
          }));
          const a = terms[i1];
          const b = terms[i2];
          const lbl = Number.isFinite(a) && Number.isFinite(b) ? fmtSigned(b - a) : '?';
          fr.svg.appendChild(s('rect', { x: mx - 24, y: yLabel - 14, width: 48, height: 22, rx: 11, fill: hue(color, 'soft'), stroke: hue(color), 'stroke-width': 1.8 }));
          fr.svg.appendChild(s('text', { x: mx, y: yLabel + 1, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue(color, 'text'), 'font-weight': 700 }, lbl));
        }
      };
      drawStrand(0, 'blue', 148, 134);
      drawStrand(1, 'orange', 214, 186);
      noteEl.textContent = 'Blue connects positions 1, 3, 5… and orange connects positions 2, 4, 6…';
      return;
    }

    let noteParts = [];
    if (shown.has('diff1') || shown.has('ratio')) {
      const useRatio = shown.has('ratio') && !shown.has('diff1');
      const arr = useRatio ? info.ratios : info.diff1;
      const col = useRatio ? 'violet' : 'blue';
      const yRow = 128;
      arr.forEach((d, i) => {
        const x1 = cxOf(i);
        const x2 = cxOf(i + 1);
        const mx = (x1 + x2) / 2;
        fr.svg.appendChild(s('path', {
          d: `M ${x1} ${boxY + boxH + 4} L ${mx} ${yRow - 14} L ${x2} ${boxY + boxH + 4}`,
          fill: 'none', stroke: hue(col), 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.7,
        }));
        const label = useRatio ? fmtRatio(d) : fmtSigned(d);
        fr.svg.appendChild(s('rect', { x: mx - 25, y: yRow - 13, width: 50, height: 24, rx: 12, fill: hue(col, 'soft'), stroke: hue(col), 'stroke-width': 2 }));
        fr.svg.appendChild(s('text', { x: mx, y: yRow + 3, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue(col, 'text'), 'font-weight': 700 }, label));
      });
      fr.svg.appendChild(s('text', { x: 14, y: yRow + 3, class: 'fig-label-sm', fill: hue(col, 'text'), 'font-weight': 700 }, useRatio ? 'Ratio' : '1st'));
      noteParts.push(useRatio ? 'Ratios divide each term by the term before it.' : '1st differences show how much is added (or subtracted) at each step.');
    }

    if (shown.has('diff2')) {
      const yRow2 = 186;
      info.diff2.forEach((d, i) => {
        const x1 = (cxOf(i) + cxOf(i + 1)) / 2;
        const x2 = (cxOf(i + 1) + cxOf(i + 2)) / 2;
        const mx = (x1 + x2) / 2;
        fr.svg.appendChild(s('path', {
          d: `M ${x1} 142 L ${mx} ${yRow2 - 14} L ${x2} 142`,
          fill: 'none', stroke: hue('teal'), 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.75,
        }));
        fr.svg.appendChild(s('rect', { x: mx - 23, y: yRow2 - 13, width: 46, height: 24, rx: 12, fill: hue('teal', 'soft'), stroke: hue('teal'), 'stroke-width': 2 }));
        fr.svg.appendChild(s('text', { x: mx, y: yRow2 + 3, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue('teal', 'text'), 'font-weight': 700 }, fmtSigned(d)));
      });
      fr.svg.appendChild(s('text', { x: 14, y: yRow2 + 3, class: 'fig-label-sm', fill: hue('teal', 'text'), 'font-weight': 700 }, '2nd'));
      noteParts.push('2nd differences show how fast the gaps themselves are changing.');
    }

    if (shown.has('diff1') && shown.has('ratio')) {
      // If both diff1 and ratio toggled, show ratio on row 2 when diff2 isn't shown
      if (!shown.has('diff2')) {
        const yRowR = 186;
        info.ratios.forEach((d, i) => {
          const mx = (cxOf(i) + cxOf(i + 1)) / 2;
          fr.svg.appendChild(s('rect', { x: mx - 24, y: yRowR - 13, width: 48, height: 24, rx: 12, fill: hue('violet', 'soft'), stroke: hue('violet'), 'stroke-width': 2 }));
          fr.svg.appendChild(s('text', { x: mx, y: yRowR + 3, 'text-anchor': 'middle', class: 'fig-label-sm', fill: hue('violet', 'text'), 'font-weight': 700 }, fmtRatio(d)));
        });
        fr.svg.appendChild(s('text', { x: 14, y: yRowR + 3, class: 'fig-label-sm', fill: hue('violet', 'text'), 'font-weight': 700 }, '×/÷'));
      }
    }

    noteEl.textContent = noteParts.length ? noteParts.join(' ') : (fixed ? '' : 'Toggle an inspection layer below to reveal the pattern.');
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (Array.isArray(next.shown)) { shown.clear(); next.shown.forEach((t) => { shown.add(t); seen.add(t); }); }
      if (Array.isArray(next.seen)) next.seen.forEach((t) => seen.add(t));
      render();
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

function createAlpha(spec, env, fixed, getRO, setRO) {
  const letters = Array.isArray(spec.letters) ? spec.letters.map((c) => String(c).toUpperCase()) : [];
  const anchors = spec.anchors !== false;
  const pick = !!spec.pick && !fixed;
  let selected = spec.selected ? String(spec.selected).toUpperCase() : null;
  const inspected = new Set(selected ? [selected] : []);

  const fr = frame({ width: 560, height: 180, label: spec.alt || 'Alphabet strip A to Z with EJOTY positions 5, 10, 15, 20 and 25' });
  const noteEl = h('p.sd-note');
  fr.el.insertBefore(noteEl, fr.buttons);

  function getState() {
    return {
      selected,
      pos: selected ? letterPos(selected) : null,
      inspected: Array.from(inspected).sort(),
    };
  }

  function pickLetter(ch) {
    if (getRO() || fixed) return;
    selected = ch;
    inspected.add(ch);
    play('select');
    render();
    env.onChange(getState());
  }

  function render() {
    fr.svg.textContent = '';
    const cols = 13;
    const cellW = 39;
    const cellH = 54;
    const gapX = 3;
    const gapY = 14;
    const startX = (560 - (cols * cellW + (cols - 1) * gapX)) / 2;
    const startY = 24;
    const seqSet = new Set(letters);

    ALPHABET.forEach((ch, idx) => {
      const pos = idx + 1;
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const x = startX + col * (cellW + gapX);
      const y = startY + row * (cellH + gapY);
      const isAnchor = anchors && EJOTY.has(pos);
      const isSeq = seqSet.has(ch);
      const isSel = selected === ch;

      const fill = isSel ? hue('orange') : isSeq ? hue('blue', 'soft') : isAnchor ? hue('teal', 'soft') : 'var(--surface)';
      const stroke = isSel ? 'var(--ink)' : isSeq ? hue('blue') : isAnchor ? hue('teal') : 'var(--hair)';
      const txtFill = isSel ? '#1D1B26' : isSeq ? hue('blue', 'text') : isAnchor ? hue('teal', 'text') : 'var(--ink)';

      const g = s('g', {
        class: fixed ? null : 'sd-alpha-cell',
        tabindex: fixed ? null : '0',
        role: fixed ? null : 'button',
        'aria-label': `${ch}, position ${pos}${isAnchor ? ', EJOTY anchor' : ''}`,
        'aria-pressed': fixed ? null : String(isSel),
      });
      g.appendChild(s('rect', { x, y, width: cellW, height: cellH, rx: 7, fill, stroke, 'stroke-width': isSel || isSeq || isAnchor ? 2.5 : 1.5 }));
      g.appendChild(s('text', { x: x + cellW / 2, y: y + 24, 'text-anchor': 'middle', class: 'fig-label', fill: txtFill, 'font-weight': 700 }, ch));
      g.appendChild(s('text', { x: x + cellW / 2, y: y + 43, 'text-anchor': 'middle', class: 'tick-label', fill: isSel ? '#1D1B26' : 'var(--ink-2)' }, String(pos)));
      if (!fixed) {
        g.addEventListener('click', () => pickLetter(ch));
        g.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickLetter(ch); }
        });
      }
      fr.svg.appendChild(g);
    });

    if (selected) {
      const p = letterPos(selected);
      const nearAnchor = [5, 10, 15, 20, 25].reduce((best, a) => (Math.abs(p - a) < Math.abs(p - best) ? a : best), 5);
      const diff = p - nearAnchor;
      const anchorName = posLetter(nearAnchor);
      const rel = diff === 0 ? `${selected} is an EJOTY anchor (${p}).`
        : `${selected} = ${p}, which is ${Math.abs(diff)} ${diff > 0 ? 'after' : 'before'} ${anchorName} (${nearAnchor}).`;
      noteEl.textContent = rel;
    } else if (letters.length) {
      const positions = letters.map((c) => `${c}(${letterPos(c)})`).join(' → ');
      noteEl.textContent = `Highlighted sequence: ${positions}`;
    } else {
      noteEl.textContent = pick ? 'Tap a letter on the strip.' : 'Teal tiles mark the five EJOTY anchors: E=5, J=10, O=15, T=20, Y=25. Tap any letter to check its number.';
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if ('selected' in next) {
        selected = next.selected ? String(next.selected).toUpperCase() : null;
        if (selected) inspected.add(selected);
      }
      if (Array.isArray(next.inspected)) next.inspected.forEach((c) => inspected.add(String(c).toUpperCase()));
      render();
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

export const examples = [
  { title: 'series-diff — first and second differences', spec: { type: 'series-diff', terms: [3, 6, 11, 18, 27], missing: true, show: ['diff1'] } },
  { title: 'series-diff — alternating strands', spec: { type: 'series-diff', terms: [4, 20, 7, 17, 10, 14], missing: true, tools: ['diff1', 'split'], show: ['split'] } },
  { title: 'series-diff — EJOTY alphabet strip', spec: { type: 'series-diff', mode: 'alpha', letters: ['C', 'F', 'I', 'L'] } },
];
