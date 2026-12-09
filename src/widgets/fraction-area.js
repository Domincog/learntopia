/**
 * fraction-area — one rectangle cut two ways. Across, it is cut into columns and some of them are
 * shaded (say 4 of 5: four fifths). Down, it is cut into rows and some of them are kept (2 of 3:
 * two thirds). Where the two overlap is "two thirds of four fifths". The cuts make small pieces
 * that are all the same size, so the overlap can simply be counted: 2 × 4 of the 3 × 5 pieces.
 * That count is why multiplying fractions multiplies the tops and multiplies the bottoms.
 *
 * {
 *   type: 'fraction-area',
 *   across: [4, 5],        // 4 of 5 columns shaded
 *   down: [2, 3],          // 2 of 3 rows kept
 *   adjust: true,          // sliders for the two top numbers, and a tap on a piece sets both;
 *                          // 'cuts': sliders for the two bottom numbers as well;  false: a picture
 *   maxParts: 10,          // the largest number of columns or rows with adjust: 'cuts'
 *   labels: 'fraction',    // 'decimal' writes 0.3 and 0.2 (for cuts into 10)
 *   line: true,            // the sentence under the picture that counts the pieces
 *   square: false,         // true draws the whole as a square (a hundred square for tenths × tenths)
 *   colors: ['blue', 'orange'],   // the columns, the rows; the overlap is always violet and outlined
 * }
 *
 * State: { across: [n, d], down: [n, d], cells, both, top, bottom, value }
 *   cells        small pieces in the whole rectangle (d × d)
 *   both         pieces that lie in a shaded column AND a kept row (n × n)
 *   top, bottom  both ÷ cells in simplest form;  value: the same as a number
 *
 * setState accepts { across: [n, d], down: [n, d] }.
 */
import { frame, sliderRow, hue, s, h, clamp, mdInline, addStyles, svgPoint } from './kit.js';
import { play } from '../core/audio.js';

const W = 440;
const H = 300;
const WIDE = { x: 96, y: 72, w: 320, h: 216 };
const SQUARE = { x: 148, y: 72, w: 216, h: 216 };
const DIGIT = 11.5;

addStyles('fraction-area', `
  .widget-fraction-area .fa-line { text-align: center; font-size: var(--fs-md); line-height: 1.9; min-height: 3.8em; }
  .widget-fraction-area .fa-line > :first-child { font-size: var(--fs-lg); }
  .widget-fraction-area .fa-hit { cursor: pointer; }
  .widget-fraction-area.is-readonly .fa-hit { cursor: default; }
`);

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const int = (v, fallback) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : fallback);

/** [n, d] kept sensible: at least one part, and no more shaded than there are. */
export function cleanPair(pair, fallback, maxParts = 12) {
  const d = clamp(int(Array.isArray(pair) ? pair[1] : null, fallback[1]), 1, maxParts);
  const n = clamp(int(Array.isArray(pair) ? pair[0] : null, fallback[0]), 0, d);
  return [n, d];
}

/** Everything a check needs, from the two fractions. */
export function areaFacts(across, down) {
  const cells = across[1] * down[1];
  const both = across[0] * down[0];
  const g = gcd(both, cells) || 1;
  return { across: across.slice(), down: down.slice(), cells, both, top: both / g, bottom: cells / g, value: both / cells };
}

/** 3 of 10 -> "0.3"; 6 of 100 -> "0.06". Only for cuts into 10, 100, 1000. */
export function decimalText(n, d) {
  const places = Math.round(Math.log10(d));
  return Math.pow(10, places) === d ? (n / d).toFixed(places) : String(n / d);
}

/** The two lines under the picture, as lesson markdown: what is taken of what, and the count that gives it. */
export function lineText(across, down, { labels = 'fraction', colors = ['blue', 'orange'] } = {}) {
  const f = areaFacts(across, down);
  const [ca, cd] = colors;
  // each count sits in braces so that a narrow screen breaks the line between the counts, not inside one
  const count = '$' + `{${down[0]} \\times ${across[0]} = ${f.both}}` + '$ of the $' + `{${down[1]} \\times ${across[1]} = ${f.cells}}` + '$ small pieces';
  if (labels === 'decimal') {
    const product = `\\${cd}{${decimalText(down[0], down[1])}} \\times \\${ca}{${decimalText(across[0], across[1])}} = \\violet{${decimalText(f.both, f.cells)}}`;
    return ['$' + product + '$', count];
  }
  const taken = `\\${cd}{\\frac{${down[0]}}{${down[1]}}}`;
  const from = `\\${ca}{\\frac{${across[0]}}{${across[1]}}}`;
  const result = `\\violet{\\frac{${f.both}}{${f.cells}}}`;
  return ['$' + taken + '$ of $' + from + '$ is $' + result + '$', count];
}

function fractionGlyph(g, x, y, top, bottom, color) {
  const w = Math.max(String(top).length, String(bottom).length) * DIGIT + 8;
  const fill = `fill:${hue(color, 'text')}`;
  g.append(
    s('text.fig-label', { x, y: y - 7, 'text-anchor': 'middle', style: fill }, String(top)),
    s('line', { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, stroke: hue(color, 'text'), 'stroke-width': 2, 'stroke-linecap': 'round' }),
    s('text.fig-label', { x, y: y + 20, 'text-anchor': 'middle', style: fill }, String(bottom)),
  );
}

export default function create(spec, env) {
  const maxParts = clamp(int(spec.maxParts, 10), 2, 12);
  let across = cleanPair(spec.across, [4, 5], 12);
  let down = cleanPair(spec.down, [2, 3], 12);
  const colors = Array.isArray(spec.colors) && spec.colors.length === 2 ? spec.colors : ['blue', 'orange'];
  const decimal = spec.labels === 'decimal';
  const adjust = env.compact ? false : (spec.adjust === undefined ? true : spec.adjust);
  let readOnly = !!env.readOnly;
  const BOX = spec.square ? SQUARE : WIDE;

  const fr = frame({ width: W, height: H, plain: true, compact: env.compact, maxWidth: 480, label: spec.alt || 'A rectangle cut into columns and rows' });
  const { svg } = fr;
  const g = s('g');
  svg.appendChild(g);
  const line = spec.line !== false && !env.compact ? h('div.fa-line', { 'aria-live': 'polite' }) : null;
  if (line) fr.el.insertBefore(line, fr.readouts);

  const getState = () => areaFacts(across, down);
  const rows = {};

  function draw() {
    g.replaceChildren();
    const [an, ad] = across;
    const [dn, dd] = down;
    const cw = BOX.w / ad;
    const ch = BOX.h / dd;
    const [ca, cd] = colors;
    g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, fill: 'var(--surface)' }));
    if (an > 0) g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: an * cw, height: BOX.h, fill: hue(ca, 'soft') }));
    if (dn > 0) g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: BOX.w, height: dn * ch, fill: hue(cd, 'soft'), opacity: an > 0 ? 0.85 : 1 }));
    if (an > 0 && dn > 0) g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: an * cw, height: dn * ch, fill: hue('violet') }));
    let cuts = '';
    for (let i = 1; i < ad; i++) cuts += `M${(BOX.x + i * cw).toFixed(2)} ${BOX.y}v${BOX.h}`;
    for (let j = 1; j < dd; j++) cuts += `M${BOX.x} ${(BOX.y + j * ch).toFixed(2)}h${BOX.w}`;
    if (cuts) g.appendChild(s('path', { d: cuts, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5 }));
    g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    // the overlap is outlined as well as coloured
    if (an > 0 && dn > 0) g.appendChild(s('rect', { x: BOX.x, y: BOX.y, width: an * cw, height: dn * ch, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 4.5, 'stroke-linejoin': 'round' }));

    // above: which columns are shaded;  left: which rows are kept
    if (an > 0) {
      const x1 = BOX.x + 3;
      const x2 = BOX.x + an * cw - 3;
      g.appendChild(s('path', { d: `M${x1} ${BOX.y - 8}v-6H${x2}v6`, fill: 'none', stroke: hue(ca, 'text'), 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (decimal) g.appendChild(s('text.fig-label', { x: (x1 + x2) / 2, y: BOX.y - 24, 'text-anchor': 'middle', style: `fill:${hue(ca, 'text')}` }, decimalText(an, ad)));
      else fractionGlyph(g, (x1 + x2) / 2, BOX.y - 44, an, ad, ca);
    }
    if (dn > 0) {
      const y1 = BOX.y + 3;
      const y2 = BOX.y + dn * ch - 3;
      g.appendChild(s('path', { d: `M${BOX.x - 8} ${y1}h-6V${y2}h6`, fill: 'none', stroke: hue(cd, 'text'), 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (decimal) g.appendChild(s('text.fig-label', { x: BOX.x - 22, y: (y1 + y2) / 2 + 6, 'text-anchor': 'end', style: `fill:${hue(cd, 'text')}` }, decimalText(dn, dd)));
      else fractionGlyph(g, BOX.x - 38, (y1 + y2) / 2 - 3, dn, dd, cd);
    }
    const f = getState();
    if (line) line.replaceChildren(...lineText(across, down, { labels: decimal ? 'decimal' : 'fraction', colors }).map((text) => h('div', { html: mdInline(text) })));
    svg.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}Now: ${an} of ${ad} columns are shaded and ${dn} of ${dd} rows are kept. `
      + `${f.both} of the ${f.cells} small pieces are in both.`);
  }

  function change(nextAcross, nextDown) {
    const a = cleanPair(nextAcross, across, 12);
    const d = cleanPair(nextDown, down, 12);
    if (a[0] === across[0] && a[1] === across[1] && d[0] === down[0] && d[1] === down[1]) return;
    across = a;
    down = d;
    syncRows();
    draw();
    play('tap');
    env.onChange(getState());
  }

  function syncRows() {
    if (rows.an) { rows.an.input.max = across[1]; rows.an.set(across[0]); }
    if (rows.dn) { rows.dn.input.max = down[1]; rows.dn.set(down[0]); }
    if (rows.ad) rows.ad.set(across[1]);
    if (rows.dd) rows.dd.set(down[1]);
  }

  if (adjust) {
    const [ca, cd] = colors;
    if (adjust === 'cuts') {
      rows.ad = sliderRow({ label: 'columns', min: 1, max: maxParts, step: 1, value: across[1], color: ca, onInput: (v) => { if (!readOnly) change([Math.min(across[0], v), v], down); } });
      fr.controls.appendChild(rows.ad.el);
    }
    rows.an = sliderRow({ label: 'columns shaded', min: 0, max: across[1], step: 1, value: across[0], color: ca, onInput: (v) => { if (!readOnly) change([v, across[1]], down); } });
    fr.controls.appendChild(rows.an.el);
    if (adjust === 'cuts') {
      rows.dd = sliderRow({ label: 'rows', min: 1, max: maxParts, step: 1, value: down[1], color: cd, onInput: (v) => { if (!readOnly) change(across, [Math.min(down[0], v), v]); } });
      fr.controls.appendChild(rows.dd.el);
    }
    rows.dn = sliderRow({ label: 'rows kept', min: 0, max: down[1], step: 1, value: down[0], color: cd, onInput: (v) => { if (!readOnly) change(across, [v, down[1]]); } });
    fr.controls.appendChild(rows.dn.el);

    // a tap on a small piece makes it the corner of the overlap (the sliders do the same from the keyboard)
    const hit = s('rect.fa-hit', { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, fill: 'transparent' });
    hit.addEventListener('pointerdown', (ev) => {
      if (readOnly || ev.button > 0) return;
      const p = svgPoint(svg, ev);
      const col = clamp(Math.floor(((p.x - BOX.x) / BOX.w) * across[1]), 0, across[1] - 1);
      const row = clamp(Math.floor(((p.y - BOX.y) / BOX.h) * down[1]), 0, down[1] - 1);
      change([col + 1, across[1]], [row + 1, down[1]]);
      env.announce(`${col + 1} of ${across[1]} columns shaded, ${row + 1} of ${down[1]} rows kept.`);
    });
    svg.appendChild(hit);
  }

  draw();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      across = cleanPair(next.across, across, 12);
      down = cleanPair(next.down, down, 12);
      syncRows();
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      for (const key in rows) rows[key].setDisabled(readOnly);
    },
  };
}

export const examples = [
  { title: 'fraction-area — two thirds of four fifths', spec: { type: 'fraction-area', across: [4, 5], down: [2, 3], alt: 'A rectangle cut into five columns and three rows.' } },
  { title: 'fraction-area — choose the cuts too', spec: { type: 'fraction-area', across: [1, 2], down: [1, 3], adjust: 'cuts', alt: 'A rectangle cut into two columns and three rows.' } },
  { title: 'fraction-area — 0.2 × 0.3 as a picture', spec: { type: 'fraction-area', across: [3, 10], down: [2, 10], labels: 'decimal', square: true, adjust: false, alt: 'A square cut into ten columns and ten rows.' } },
];
