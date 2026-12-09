/**
 * strategy-ladder — the points at which a person can act on a temptation, in order of time, with the pull
 * drawn growing from the first to the last. The learner places one made-up person's options on the steps:
 * tap an option, then tap a step (or focus an option and press the arrow keys).
 *
 * {
 *   type: 'strategy-ladder',
 *   who: 'Diego wants to practise the piano each evening. The pull: a series on the TV.',   // optional line above the ladder
 *   rungs: [{ id: 'choose', label: 'Choose the situation', hint: 'Be where the temptation is not' }, …],
 *                              // earliest first; default: the five steps of Duckworth, Gendler and Gross (2016)
 *   cards: [{ id: 'a', text: 'Puts the TV remote in a drawer in another room' }, …],     // the options to place
 *   placed: { a: 'change' },   // optional: options already on a step at the start
 *   static: false,             // true: a read-only figure with every placed option shown on its step, no tray
 *   scale: ['Earliest: the pull is weak', 'Latest: the pull is strong'],                  // captions above and below
 * }
 *
 * State: { placed, byRung, count, complete, selected }
 *   placed    for every card id, the id of the step it is on, or null while it is still in the tray
 *   byRung    for every step id, the card ids on it, in the order they were placed
 *   count     how many cards are on a step · complete: true when none is left in the tray
 *   selected  the card picked up and waiting for a step (null if none)
 *
 * setState accepts { placed }: cards it does not mention go back to the tray.
 *
 * Keyboard: Tab to an option, Enter to pick it up, Tab to a step, Enter to put it there. Or, with an option
 * focused, the down and up arrows move it one step later or earlier (up from the first step returns it to the
 * tray), and Delete returns it to the tray.
 *
 * The widget only records where the cards are. Whether a card is on the right step is the lesson's `check`.
 */
import { h, cx, mdInline, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('strategy-ladder', `
  .widget-strategy-ladder { display: grid; gap: 6px; width: 100%; max-width: 620px; margin-inline: auto; text-align: left; }
  .widget-strategy-ladder .sl-who { margin: 0; padding: 6px 12px; border: var(--bw) solid var(--edge); border-radius: var(--r); background: var(--yellow-soft); font-size: var(--fs-sm); line-height: 1.35; font-weight: 700; }
  .widget-strategy-ladder .sl-scale { font-size: var(--fs-xs); font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-3); }
  .widget-strategy-ladder .sl-rungs { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .widget-strategy-ladder .sl-rung { display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 6px; align-items: stretch; }
  .widget-strategy-ladder .sl-pull { display: flex; justify-content: center; align-items: stretch; }
  .widget-strategy-ladder .sl-pull i { display: block; border: var(--bw) solid var(--edge); border-radius: 5px; background: var(--orange-soft); }
  .widget-strategy-ladder .sl-body { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; padding: 2px; border: var(--bw) solid var(--edge); border-radius: var(--r); background: var(--surface); min-width: 0; }
  .widget-strategy-ladder .sl-step { flex: 1 1 150px; min-width: 0; min-height: 40px; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0 8px; padding: 2px 6px; border: 0; border-radius: var(--r-sm); background: none; color: var(--ink); font: inherit; text-align: left; }
  .widget-strategy-ladder button.sl-step { cursor: pointer; }
  .widget-strategy-ladder button.sl-step:disabled { cursor: default; opacity: 1; color: var(--ink); }
  .widget-strategy-ladder .sl-num { grid-row: span 2; display: grid; place-items: center; width: 26px; height: 26px; border: var(--bw) solid var(--edge); border-radius: 999px; background: var(--surface); font-weight: 800; font-size: var(--fs-sm); font-variant-numeric: tabular-nums; }
  .widget-strategy-ladder .sl-label { font-weight: 800; font-size: var(--fs-sm); line-height: 1.25; }
  .widget-strategy-ladder .sl-hint { grid-column: 2; font-size: var(--fs-xs); line-height: 1.25; color: var(--ink-3); }
  .widget-strategy-ladder .sl-slot { flex: 2 1 230px; min-width: 0; min-height: 40px; display: grid; gap: 4px; align-content: center; padding: 2px; border: 2px dashed var(--hair); border-radius: var(--r-sm); }
  .widget-strategy-ladder .sl-slot.is-filled { border-color: transparent; padding: 0; }
  .widget-strategy-ladder .sl-empty { padding: 0 8px; font-size: var(--fs-xs); color: var(--ink-3); }
  .widget-strategy-ladder .sl-card { display: block; width: 100%; min-height: 40px; padding: 5px 10px; border: var(--bw) solid var(--edge); border-radius: var(--r-sm); background: var(--blue-soft); color: var(--ink); font: inherit; font-size: var(--fs-sm); line-height: 1.3; text-align: left; }
  .widget-strategy-ladder button.sl-card { cursor: pointer; }
  .widget-strategy-ladder button.sl-card:disabled { cursor: default; opacity: 1; color: var(--ink); }
  .widget-strategy-ladder .sl-card[aria-pressed='true'] { box-shadow: 0 0 0 3px var(--blue); font-weight: 700; }
  .widget-strategy-ladder.is-armed button.sl-step { outline: 2px dashed var(--blue); outline-offset: -2px; }
  .widget-strategy-ladder .sl-tray { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 5px; padding: 5px 6px 6px; border-radius: var(--r); background: var(--sunken); }
  .widget-strategy-ladder .sl-traynote { grid-column: 1 / -1; margin: 0; font-size: var(--fs-xs); font-weight: 700; color: var(--ink-3); }
  .widget-strategy-ladder .sl-back { grid-column: 1 / -1; min-height: 40px; border: 2px dashed var(--blue); border-radius: var(--r-sm); background: none; color: var(--ink); font: inherit; font-size: var(--fs-sm); font-weight: 700; cursor: pointer; }
  .widget-strategy-ladder.is-compact .sl-hint, .widget-strategy-ladder.is-compact .sl-tray, .widget-strategy-ladder.is-compact .sl-who { display: none; }
  /* On a phone an empty step is one row, so that the five steps and the options below them fit on one screen. */
  @media (max-width: 560px) { .widget-strategy-ladder:not(.is-static) .sl-slot:not(.is-filled) { display: none; } }
`);

/** The five points at which a person can act, earliest first (Duckworth, Gendler and Gross, 2016). */
export const DEFAULT_RUNGS = [
  { id: 'choose', label: 'Choose the situation', hint: 'Be where the temptation is not' },
  { id: 'change', label: 'Change the situation', hint: 'Move it, cover it, add effort' },
  { id: 'attention', label: 'Direct attention', hint: 'It is there: look elsewhere' },
  { id: 'rethink', label: 'Rethink', hint: 'Change what you tell yourself' },
  { id: 'resist', label: 'Resist', hint: 'Full pull: hold out' },
];

/* ------------------------------------------------------------------ pure logic (unit-tested) */

/** Tidy a spec into { rungs, cards, placed }: ids filled in, duplicates dropped, unknown placements ignored. */
export function normalise(spec = {}) {
  const seenRungs = new Set();
  const rungs = (Array.isArray(spec.rungs) && spec.rungs.length ? spec.rungs : DEFAULT_RUNGS)
    .map((x, i) => ({ id: String(x.id ?? `r${i + 1}`), label: String(x.label ?? `Step ${i + 1}`), hint: x.hint ? String(x.hint) : '' }))
    .filter((x) => (seenRungs.has(x.id) ? false : seenRungs.add(x.id)));
  const seenCards = new Set();
  const cards = (Array.isArray(spec.cards) ? spec.cards : [])
    .map((c, i) => (typeof c === 'string' ? { id: `c${i + 1}`, text: c } : { id: String(c.id ?? `c${i + 1}`), text: String(c.text ?? '') }))
    .filter((c) => (seenCards.has(c.id) ? false : seenCards.add(c.id)));
  return { rungs, cards, placed: cleanPlaced(spec.placed, { rungs, cards }) };
}

/** A full placement map: every card id → a known step id, or null for the tray. */
export function cleanPlaced(placed, model) {
  const out = {};
  for (const c of model.cards) {
    const r = placed && placed[c.id];
    out[c.id] = model.rungs.some((x) => x.id === r) ? r : null;
  }
  return out;
}

/** Put a card on a step (or back in the tray with rungId null). Returns a new map; unknown ids change nothing. */
export function place(placed, cardId, rungId, model) {
  const next = cleanPlaced(placed, model);
  if (!(cardId in next)) return next;
  if (rungId != null && !model.rungs.some((x) => x.id === rungId)) return next;
  next[cardId] = rungId ?? null;
  return next;
}

/** Position of a card: -1 in the tray, otherwise the index of its step (0 = earliest). */
export function position(placed, cardId, model) {
  return model.rungs.findIndex((x) => x.id === (placed ? placed[cardId] : null));
}

/**
 * Move a card `delta` steps later (+1) or earlier (-1). The tray sits before the first step, so +1 from the
 * tray lands on the first step and -1 from the first step returns the card to the tray. Stops at both ends.
 */
export function shift(placed, cardId, delta, model) {
  const next = cleanPlaced(placed, model);
  if (!(cardId in next)) return next;
  const at = position(next, cardId, model);
  const to = Math.max(-1, Math.min(model.rungs.length - 1, at + Math.sign(delta)));
  next[cardId] = to < 0 ? null : model.rungs[to].id;
  return next;
}

/** Derived facts for the state: cards per step (in the order given by `order`), how many are placed, and whether all are. */
export function summarise(placed, model, order = []) {
  const full = cleanPlaced(placed, model);
  const rank = (id) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  const byRung = {};
  for (const r of model.rungs) {
    byRung[r.id] = model.cards.filter((c) => full[c.id] === r.id).map((c) => c.id).sort((a, b) => rank(a) - rank(b));
  }
  const count = model.cards.filter((c) => full[c.id] != null).length;
  return { placed: full, byRung, count, complete: model.cards.length > 0 && count === model.cards.length };
}

/** One sentence per step, for screen readers. */
export function describe(placed, model) {
  const { byRung, count } = summarise(placed, model);
  const text = (id) => model.cards.find((c) => c.id === id).text;
  const steps = model.rungs.map((r, i) => `Step ${i + 1}, ${r.label}: ${byRung[r.id].length ? byRung[r.id].map(text).join('; ') : 'empty'}.`);
  const left = model.cards.length - count;
  return `${steps.join(' ')}${left ? ` ${left} still to place.` : ''}`;
}

/* ------------------------------------------------------------------------------ the widget */

export default function create(spec, env) {
  const model = normalise(spec);
  const isStatic = !!spec.static;
  let placed = model.placed;
  let order = model.cards.filter((c) => placed[c.id]).map((c) => c.id);     // order of placing, for a stable layout
  let selected = null;
  let readOnly = !!env.readOnly;
  const scale = Array.isArray(spec.scale) && spec.scale.length === 2 ? spec.scale : ['Earliest: the pull is weak', 'Latest: the pull is strong'];
  const cardOf = (id) => model.cards.find((c) => c.id === id);
  const stepNo = (rungId) => model.rungs.findIndex((x) => x.id === rungId) + 1;

  const getState = () => ({ ...summarise(placed, model, order), selected });

  const slots = {};
  const stepEls = {};
  const rungEls = model.rungs.map((r, i) => {
    const share = model.rungs.length > 1 ? i / (model.rungs.length - 1) : 1;
    const bar = h('i', { style: `width: ${Math.round(22 + 78 * share)}%` });
    const inner = [h('span.sl-num', { 'aria-hidden': 'true' }, String(i + 1)), h('span.sl-label', { html: mdInline(r.label) }), r.hint ? h('span.sl-hint', { html: mdInline(r.hint) }) : null];
    const step = isStatic ? h('div.sl-step', inner) : h('button.sl-step', { type: 'button' }, inner);
    if (!isStatic) {
      step.dataset.keys = 'own';
      step.addEventListener('click', () => putSelected(r.id));
    }
    stepEls[r.id] = step;
    slots[r.id] = h('div.sl-slot');
    return h('li.sl-rung', h('span.sl-pull', { 'aria-hidden': 'true' }, bar), h('div.sl-body', step, slots[r.id]));
  });
  const tray = h('div.sl-tray', { role: 'group', 'aria-label': 'Options still to place' });
  const el = h('div', { class: cx(env.compact && 'is-compact', isStatic && 'is-static'), role: 'group' },
    spec.who ? h('p.sl-who', { html: mdInline(spec.who) }) : null,
    h('div.sl-scale', { 'aria-hidden': 'true' }, `↓ ${scale[0]}`),
    h('ol.sl-rungs', rungEls),
    h('div.sl-scale', { 'aria-hidden': 'true' }, scale[1]),
    isStatic ? null : tray,
  );

  function cardButton(c) {
    if (isStatic) return h('div.sl-card', { html: mdInline(c.text) });
    const at = placed[c.id];
    const b = h('button.sl-card', { type: 'button', 'aria-pressed': selected === c.id ? 'true' : 'false', html: mdInline(c.text) });
    b.dataset.card = c.id;
    b.dataset.keys = 'own';
    b.disabled = readOnly;
    b.setAttribute('aria-description', at ? `On step ${stepNo(at)}. Arrow keys move it.` : 'Not placed yet. Press Enter to pick it up, or the down arrow to put it on step 1.');
    b.addEventListener('click', () => pick(c.id));
    b.addEventListener('keydown', (ev) => {
      if (readOnly) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); move(c.id, ev.key === 'ArrowDown' ? 1 : -1); }
      else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); if (placed[c.id]) commit(place(placed, c.id, null, model), c.id, 'Back with the options.'); }
      else if (ev.key === 'Escape' && selected) { selected = null; render(c.id); }
    });
    return b;
  }

  function render(focusId = null) {
    const sum = summarise(placed, model, order);
    for (const r of model.rungs) {
      const ids = sum.byRung[r.id];
      const slot = slots[r.id];
      slot.classList.toggle('is-filled', ids.length > 0);
      slot.replaceChildren(...(ids.length ? ids.map((id) => cardButton(cardOf(id))) : [h('span.sl-empty', isStatic ? '' : 'empty')]));
      const step = stepEls[r.id];
      if (!isStatic) {
        step.disabled = readOnly;
        step.setAttribute('aria-label', `Step ${stepNo(r.id)} of ${model.rungs.length}, ${r.label}${r.hint ? `: ${r.hint}` : ''}. ${ids.length ? `Holds: ${ids.map((id) => cardOf(id).text).join('; ')}.` : 'Empty.'}${selected ? ' Press Enter to put the chosen option here.' : ''}`);
      }
    }
    if (!isStatic) {
      const waiting = model.cards.filter((c) => !placed[c.id]);
      const kids = waiting.map(cardButton);
      if (selected && placed[selected] && !readOnly) {
        const back = h('button.sl-back', { type: 'button' }, 'Put it back with the options');
        back.dataset.keys = 'own';
        back.addEventListener('click', () => commit(place(placed, selected, null, model), selected, 'Back with the options.'));
        kids.push(back);
      }
      const note = waiting.length
        ? (selected ? 'Now choose a step.' : 'Tap an option, then the step it belongs on.')
        : (selected ? 'Choose another step for it.' : 'All placed. Tap an option to move it.');
      tray.replaceChildren(h('p.sl-traynote', note), ...kids);
      el.classList.toggle('is-armed', !!selected && !readOnly);
    }
    el.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}${isStatic && spec.alt ? '' : describe(placed, model)}`.trim());
    if (focusId) {
      const target = el.querySelector(`[data-card="${CSS.escape(focusId)}"]`);
      if (target) target.focus();
    }
  }

  function commit(next, cardId, message) {
    placed = next;
    order = order.filter((id) => id !== cardId);
    if (placed[cardId]) order.push(cardId);
    selected = null;
    play('drop');
    render(cardId);
    env.announce(message);
    env.onChange(getState());
  }

  function pick(id) {
    if (readOnly) return;
    selected = selected === id ? null : id;
    play('select');
    render(id);
    env.announce(selected ? `Picked up: ${cardOf(id).text}. Choose a step.` : 'Put down.');
  }

  function putSelected(rungId) {
    if (readOnly) return;
    if (!selected) { env.announce('Choose an option first, then a step.'); return; }
    const id = selected;
    commit(place(placed, id, rungId, model), id, `On step ${stepNo(rungId)}, ${model.rungs[stepNo(rungId) - 1].label}.`);
  }

  function move(id, delta) {
    const next = shift(placed, id, delta, model);
    if (next[id] === placed[id]) return;
    commit(next, id, next[id] ? `On step ${stepNo(next[id])}, ${model.rungs[stepNo(next[id]) - 1].label}.` : 'Back with the options.');
  }

  render();

  return {
    el,
    getState,
    setState(next) {
      if (!next || typeof next.placed !== 'object') return;
      placed = cleanPlaced(next.placed, model);
      order = model.cards.filter((c) => placed[c.id]).map((c) => c.id);
      selected = null;
      render();
    },
    setReadOnly(v) { readOnly = !!v; if (readOnly) selected = null; render(); },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  {
    title: 'strategy-ladder — place one person\'s options',
    spec: {
      type: 'strategy-ladder',
      who: 'Diego wants to practise the piano for 15 minutes each evening. The pull: a series on the TV.',
      cards: [
        { id: 'rethink', text: 'Tells himself: "The series will still be there in 15 minutes"' },
        { id: 'choose', text: 'Practises at the community hall on his way home' },
        { id: 'resist', text: 'Sits on the sofa with the series on screen and tries not to press play' },
        { id: 'attention', text: 'Leaves the TV where it is and keeps his eyes on the music' },
        { id: 'change', text: 'Puts the TV remote in a drawer in another room' },
      ],
      alt: 'Five steps at which a person can act on a temptation, earliest first, and five options to place on them.',
    },
  },
  {
    title: 'strategy-ladder — a finished ladder as a figure',
    spec: {
      type: 'strategy-ladder', static: true,
      who: 'Mira wants to read for 20 minutes before sleep. The pull: her phone.',
      cards: [
        { id: 'a', text: 'Reads in the spare room, where she never takes her phone' },
        { id: 'b', text: 'Leaves the phone to charge in the hall' },
        { id: 'c', text: 'Phone beside her: she keeps her eyes on the page' },
        { id: 'd', text: 'Tells herself: "The messages will still be there in 20 minutes"' },
        { id: 'e', text: 'Holds the phone and tries not to unlock it' },
      ],
      placed: { a: 'choose', b: 'change', c: 'attention', d: 'rethink', e: 'resist' },
      alt: 'A finished ladder: five steps at which a person can act, each with one example for Mira.',
    },
  },
  {
    title: 'strategy-ladder — three steps of your own',
    spec: {
      type: 'strategy-ladder',
      rungs: [{ id: 'before', label: 'Before', hint: 'Plan ahead' }, { id: 'during', label: 'During' }, { id: 'after', label: 'After', hint: 'Look back' }],
      cards: ['Lays the book on the pillow in the morning', 'Reads one page', 'Ticks the calendar'],
      placed: { c1: 'before' },
      scale: ['First', 'Last'],
    },
  },
];
