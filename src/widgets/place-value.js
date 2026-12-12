/**
 * place-value — a whole number with every digit in its own labelled column.
 * The learner changes a digit (the + and − above and below it add or take
 * away one of that place, so the tenth press carries into the next column)
 * and watches three things follow: the number written with separators, what
 * each digit is worth, and the number's name in words.
 *
 * {
 *   type: 'place-value',
 *   value: 3407,            // the number at the start: a whole number, 0 or more
 *   columns: 4,             // how many places are shown, 1 to 15 (default: as many as the value needs, at least 4)
 *   labels: 'auto',         // 'places'  every column carries its own name: thousands, hundreds, tens, ones (best up to 4 columns)
 *                           // 'groups'  columns in threes under a group name (millions · thousands · ones), each marked 100s, 10s, 1s
 *                           // 'auto'    'places' up to 4 columns, 'groups' beyond (default)
 *   worth: true,            // the line that adds up what the digits are worth: 3,000 + 400 + 0 + 7
 *   name: true,             // the line with the number's name in words
 *   highlight: 'hundreds',  // optional: one place to pick out, by name (see PLACES) or counted from the right (0 = ones)
 *   static: false,          // true: a picture, no buttons
 * }
 *
 * State: { value, digits, text, name }
 *   digits   one digit per column, left to right (leading zeros included)
 *   text     the number with separators: "3,407"
 *   name     its name in words: "three thousand, four hundred and seven"
 *
 * setState accepts { value }.
 *
 * Keyboard: each digit is a spin button. ↑ and ↓ add or take away one of that
 * place, a digit key sets the digit, ← and → move to the next column.
 * For phone-sized screens keep the columns a learner can change to seven or fewer.
 */
import { h, cx, clamp, mdInline, icon, addStyles } from './kit.js';
import { play } from '../core/audio.js';

/** The name of each place, counted from the right. */
export const PLACES = [
  'ones', 'tens', 'hundreds',
  'thousands', 'ten thousands', 'hundred thousands',
  'millions', 'ten millions', 'hundred millions',
  'billions', 'ten billions', 'hundred billions',
  'trillions', 'ten trillions', 'hundred trillions',
];
/** The name of each group of three digits, counted from the right. */
export const GROUPS = ['ones', 'thousands', 'millions', 'billions', 'trillions'];
const GROUP_HUES = ['blue', 'green', 'orange', 'violet', 'pink'];
const MAX_COLUMNS = PLACES.length;

/** 2050000 -> "2,050,000" */
export function withCommas(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return '';
  return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** The digits of a whole number in `columns` places, left to right: digitsOf(460, 4) -> [0, 4, 6, 0]. */
export function digitsOf(value, columns) {
  const text = String(Math.max(0, Math.round(value)));
  const n = Math.max(columns || 1, text.length);
  return text.padStart(n, '0').split('').map(Number);
}

/** What each digit is worth, left to right: worths(3407, 4) -> [3000, 400, 0, 7]. */
export function worths(value, columns) {
  const d = digitsOf(value, columns);
  return d.map((digit, i) => digit * Math.pow(10, d.length - 1 - i));
}

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 1 to 999 in words: "four hundred and seven". */
function underThousand(n) {
  const parts = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds) parts.push(`${SMALL[hundreds]} hundred`);
  if (rest) {
    const word = rest < 20 ? SMALL[rest] : TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${SMALL[rest % 10]}` : '');
    parts.push(hundreds ? `and ${word}` : word);
  }
  return parts.join(' ');
}

/**
 * A whole number in words, the way it is read aloud:
 *   numberName(4060)     -> "four thousand and sixty"
 *   numberName(2050000)  -> "two million, fifty thousand"
 * Works from 0 up to 999 trillion.
 */
export function numberName(value) {
  let n = Math.max(0, Math.round(Number(value) || 0));
  if (n === 0) return SMALL[0];
  const groups = [];
  while (n > 0 && groups.length < GROUPS.length) { groups.push(n % 1000); n = Math.floor(n / 1000); }
  const parts = [];
  for (let g = groups.length - 1; g >= 1; g--) if (groups[g]) parts.push(`${underThousand(groups[g])} ${GROUPS[g].replace(/s$/, '')}`);
  let out = parts.join(', ');
  const last = groups[0];
  if (last) {
    // "four thousand and sixty", but "four thousand, two hundred"
    if (!out) out = underThousand(last);
    else out += last < 100 ? ` and ${underThousand(last)}` : `, ${underThousand(last)}`;
  }
  return out;
}

/** Which column (counted from the right) a `highlight` names; -1 for none. */
export function placeIndex(ref) {
  if (ref == null || ref === false) return -1;
  if (typeof ref === 'number') return ref >= 0 && ref < MAX_COLUMNS ? Math.round(ref) : -1;
  return PLACES.indexOf(String(ref).toLowerCase());
}

addStyles('place-value', `
  .widget-place-value { --w-max: 560px; gap: var(--s3); }
  .widget-place-value .pv-board {
    container-type: inline-size;
    display: flex; justify-content: center; align-items: flex-end; gap: 2px;
    width: 100%;
  }
  .widget-place-value .pv-group {
    flex: var(--pv-n) 1 0; min-width: min-content;
    display: grid; gap: 2px;
  }
  .widget-place-value .pv-group-name {
    text-align: center; font-size: var(--fs-sm); font-weight: 800; color: var(--pv-text);
    white-space: nowrap; justify-self: center; line-height: 1.2;
  }
  .widget-place-value .pv-cols {
    display: grid; grid-template-columns: repeat(var(--pv-n), minmax(0, 1fr)); gap: 2px;
    padding: 4px; border: var(--bw) solid var(--edge); border-radius: var(--r);
    background: var(--pv-soft);
  }
  .widget-place-value .pv-col { display: grid; justify-items: center; gap: 2px; min-width: 0; border-radius: var(--r-sm); }
  .widget-place-value .pv-col.is-hot { background: var(--surface); box-shadow: 0 0 0 var(--bw) var(--pv-vivid); }
  .widget-place-value .pv-place {
    font-size: var(--fs-xs); font-weight: 700; color: var(--ink-2); text-align: center; line-height: 1.15;
    min-height: 1.2em; max-width: 100%; overflow-wrap: anywhere;
  }
  .widget-place-value .pv-digit {
    display: grid; place-items: center; width: 100%; min-height: 1.5em;
    font-family: var(--font-mono); font-weight: 800; font-variant-numeric: tabular-nums; line-height: 1;
    font-size: clamp(1.1rem, calc(64cqw / var(--pv-total)), 2.4rem);
    color: var(--ink); border-radius: var(--r-sm); outline: none;
  }
  .widget-place-value .pv-digit.is-lead { color: var(--ink-3); opacity: 0.55; }
  .widget-place-value .pv-digit:focus-visible { box-shadow: 0 0 0 3px var(--focus); }
  .widget-place-value .pv-btn {
    display: grid; place-items: center; width: 100%; max-width: 56px; min-height: 40px; padding: 0;
    border: var(--bw) solid var(--edge); border-radius: 10px; background: var(--surface); color: var(--ink);
    -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  }
  .widget-place-value .pv-btn:active { transform: translateY(1px); background: var(--sunken); }
  .widget-place-value .pv-btn.is-off { opacity: 0.3; }
  .widget-place-value .pv-comma {
    flex: none; align-self: flex-end; font-family: var(--font-mono); font-weight: 800; color: var(--ink-2);
    font-size: clamp(1rem, calc(48cqw / var(--pv-total)), 2rem); line-height: 1; padding-bottom: var(--pv-comma-drop, 0.5em);
  }
  .widget-place-value .pv-lines { display: grid; gap: var(--s2); }
  .widget-place-value .pv-line {
    display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0.15em 0.4em;
    padding: var(--s2) var(--s3); border: var(--bw) dashed var(--hair); border-radius: var(--r);
    text-align: center; line-height: 1.3; min-height: 2.5em;
  }
  .widget-place-value .pv-line-label { font-size: var(--fs-xs); font-weight: 800; color: var(--ink-3); text-transform: uppercase; letter-spacing: 0.04em; }
  .widget-place-value .pv-sum { font-family: var(--font-mono); font-weight: 700; font-variant-numeric: tabular-nums; }
  .widget-place-value .pv-term { white-space: nowrap; }
  .widget-place-value .pv-term.is-hot { background: var(--yellow-soft); border-radius: 4px; padding: 0 0.2em; }
  .widget-place-value .pv-name { font-weight: 700; }
  .widget-place-value.is-readonly .pv-btn { visibility: hidden; }
  .widget-place-value.is-compact .pv-digit { font-size: 1.05rem; }
  .widget-place-value.is-compact .pv-cols { padding: 2px; }
  @container (max-width: 440px) {
    .widget-place-value .pv-place { min-height: 2.3em; display: grid; align-items: end; hyphens: auto; }
  }
  @container (max-width: 340px) {
    .widget-place-value .pv-cols { padding: 2px; gap: 1px; }
    .widget-place-value .pv-board { gap: 1px; }
  }
`);

export default function create(spec, env) {
  const interactive = !spec.static && !env.compact;
  const start = Math.max(0, Math.round(Number(spec.value) || 0));
  const columns = clamp(Math.round(spec.columns || Math.max(4, String(start).length)), Math.min(String(start).length, MAX_COLUMNS), MAX_COLUMNS);
  const top = Math.pow(10, columns) - 1;
  let value = clamp(start, 0, top);
  let readOnly = !!env.readOnly;
  const labels = spec.labels === 'places' || spec.labels === 'groups' ? spec.labels : (columns <= 4 ? 'places' : 'groups');
  const showWorth = spec.worth !== false && !env.compact;
  const showName = spec.name !== false && !env.compact;
  let hot = placeIndex(spec.highlight);   // column picked out, counted from the right
  if (hot >= columns) hot = -1;

  const el = h('div', { class: cx('w-frame', env.compact && 'is-compact') });
  // few columns do not need the full width
  el.style.setProperty('--w-max', `${clamp(columns * 84 + 44, 300, 560)}px`);
  const board = h('div.pv-board', { role: 'group' });
  board.style.setProperty('--pv-total', String(columns));
  el.appendChild(board);

  /* ------------------------------------------------------------ columns */
  const cols = [];   // index = place counted from the right
  const groupCount = Math.ceil(columns / 3);
  for (let g = groupCount - 1; g >= 0; g--) {
    const size = Math.min(3, columns - g * 3);
    const color = GROUP_HUES[g % GROUP_HUES.length];
    const group = h('div.pv-group');
    group.style.setProperty('--pv-n', String(size));
    group.style.setProperty('--pv-soft', `var(--${color}-soft)`);
    group.style.setProperty('--pv-text', `var(--${color}-text)`);
    group.style.setProperty('--pv-vivid', `var(--${color})`);
    if (labels === 'groups') group.appendChild(h('div.pv-group-name', GROUPS[g]));
    const row = h('div.pv-cols');
    for (let k = size - 1; k >= 0; k--) {
      const place = g * 3 + k;
      const unit = Math.pow(10, place);
      const digit = h('span.pv-digit', interactive
        ? { role: 'spinbutton', tabindex: '0', 'aria-valuemin': 0, 'aria-valuemax': 9 }
        : {});
      digit.dataset.keys = 'own';
      const col = h('div.pv-col');
      if (!env.compact) col.appendChild(h('span.pv-place', labels === 'places' ? PLACES[place] : ['1s', '10s', '100s'][k]));
      let up = null;
      let down = null;
      if (interactive) {
        up = h('button.pv-btn', { type: 'button', tabindex: '-1', 'aria-label': `One more in the ${PLACES[place]} place` }, icon('plus', { size: 18, stroke: 3 }));
        down = h('button.pv-btn', { type: 'button', tabindex: '-1', 'aria-label': `One fewer in the ${PLACES[place]} place` }, icon('minus', { size: 18, stroke: 3 }));
        up.addEventListener('click', () => change(value + unit, place));
        down.addEventListener('click', () => change(value - unit, place));
        digit.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowUp') change(value + unit, place);
          else if (ev.key === 'ArrowDown') change(value - unit, place);
          else if (ev.key === 'ArrowLeft') { if (cols[place + 1]) cols[place + 1].digit.focus(); } else if (ev.key === 'ArrowRight') { if (cols[place - 1]) cols[place - 1].digit.focus(); } else if (/^[0-9]$/.test(ev.key)) {
            const current = Math.floor(value / unit) % 10;
            change(value + (Number(ev.key) - current) * unit, place);
          } else return;
          ev.preventDefault();
          ev.stopPropagation();
        });
        col.appendChild(up);
      }
      col.appendChild(digit);
      if (down) col.appendChild(down);
      row.appendChild(col);
      cols[place] = { col, digit, up, down, unit };
    }
    group.appendChild(row);
    board.appendChild(group);
    if (g > 0) {
      const comma = h('span.pv-comma', { 'aria-hidden': 'true' }, ',');
      // the comma sits level with the digits: lift it over the minus buttons when there are any
      comma.style.setProperty('--pv-comma-drop', interactive ? '52px' : '0.45em');
      board.appendChild(comma);
    }
  }

  const worthLine = h('div.pv-line', { 'aria-live': 'polite' });
  const nameLine = h('div.pv-line');
  const lines = h('div.pv-lines');
  if (showWorth) lines.appendChild(worthLine);
  if (showName) lines.appendChild(nameLine);
  if (showWorth || showName) el.appendChild(lines);

  /* ------------------------------------------------------------ drawing */
  function render() {
    const digits = digitsOf(value, columns);
    const lead = digits.findIndex((d) => d !== 0);   // -1 when the number is 0
    for (let place = 0; place < columns; place++) {
      const rec = cols[place];
      const d = digits[columns - 1 - place];
      const leading = place > 0 && (lead === -1 || columns - 1 - place < lead);
      rec.digit.textContent = String(d);
      rec.digit.classList.toggle('is-lead', leading);
      rec.col.classList.toggle('is-hot', place === hot);
      if (interactive) {
        rec.digit.setAttribute('aria-valuenow', d);
        rec.digit.setAttribute('aria-label', `${PLACES[place]} digit`);
        rec.digit.setAttribute('aria-valuetext', `${d} ${PLACES[place]}, worth ${withCommas(d * rec.unit)}`);
        // at the ends of the range a button does nothing: show that, without really disabling it
        // (the loader disables and re-enables every button when a step is frozen and released)
        for (const [btn, off] of [[rec.up, value + rec.unit > top], [rec.down, value - rec.unit < 0]]) {
          btn.classList.toggle('is-off', off);
          btn.setAttribute('aria-disabled', String(off));
        }
      }
    }
    if (showWorth) {
      const all = worths(value, columns);
      // with few columns every place is listed, zeros included; with many, only the places that hold something
      const terms = all.map((w, i) => ({ w, place: columns - 1 - i })).filter((t) => (columns <= 4 ? (lead !== -1 && columns - 1 - t.place >= lead) : t.w > 0));
      const sum = h('span.pv-sum');
      if (!terms.length) sum.appendChild(h('span.pv-term', '0'));
      terms.forEach((t, i) => {
        if (i) sum.appendChild(document.createTextNode(' + '));
        sum.appendChild(h('span', { class: cx('pv-term', t.place === hot && 'is-hot') }, withCommas(t.w)));
      });
      worthLine.replaceChildren(h('span.pv-line-label', 'worth'), sum);
    }
    if (showName) nameLine.replaceChildren(h('span.pv-line-label', 'say'), h('span.pv-name', { html: mdInline(numberName(value)) }));
    board.setAttribute('aria-label', `The number ${withCommas(value)}: ${numberName(value)}.`);
  }

  function change(next, place) {
    if (readOnly || !interactive) return;
    const v = Math.round(next);
    if (v < 0 || v > top || v === value) return;
    value = v;
    hot = place;
    play('tap');
    render();
    env.onChange(getState());
    env.announce(`${withCommas(value)}: ${numberName(value)}`);
  }

  const getState = () => ({ value, digits: digitsOf(value, columns), text: withCommas(value), name: numberName(value) });

  render();
  if (readOnly) el.classList.add('is-readonly');

  return {
    el,
    getState,
    setState(next) {
      if (!next || next.value == null) return;
      value = clamp(Math.round(Number(next.value) || 0), 0, top);
      render();
    },
    setReadOnly(v) {
      readOnly = !!v;
      el.classList.toggle('is-readonly', readOnly);
      for (const rec of cols) if (rec && interactive) rec.digit.setAttribute('tabindex', readOnly ? '-1' : '0');
    },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'place-value — four places, each with its name', spec: { type: 'place-value', value: 2085, columns: 4, highlight: 'tens' } },
  { title: 'place-value — groups of three, up to the millions', spec: { type: 'place-value', value: 4250300, columns: 7 } },
  { title: 'place-value — a picture of one billion', spec: { type: 'place-value', value: 1000000000, static: true, worth: false } },
];
