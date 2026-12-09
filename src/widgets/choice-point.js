/**
 * choice-point — a situation, the thoughts and feelings that show up in it, and two paths leading on: "towards"
 * what matters to the person and "away" from the discomfort. The learner sorts one made-up person's moves onto
 * the two paths: tap a move, then tap a path (or focus a move and press the left or right arrow key).
 * The diagram is the "choice point" of Bailey, Ciarrochi and Harris (2014), drawn in Learntopia's own form.
 *
 * {
 *   type: 'choice-point',
 *   situation: 'Thursday\'s team meeting. Noor has an idea.',       // the box the two paths start from
 *   hooks: ['"If I speak, I\'ll sound stupid"', 'a pounding heart'], // what shows up: present on either path
 *   value: 'contributing, and speaking up for the tenants',          // optional: what the towards path leads to
 *   cards: [{ id: 'ask', text: 'Asks one question at item two, heart pounding' }, …],   // the moves to sort
 *   placed: { ask: 'towards' },   // optional: moves already on a path at the start
 *   static: false,                // true: a read-only figure with every placed move on its path, no tray
 *   labels: { away: 'Away', towards: 'Towards', awayHint: '…', towardsHint: '…', hooks: '…' },   // optional wording
 * }
 *
 * State: { placed, towards, away, count, complete, selected }
 *   placed    for every card id: 'towards', 'away', or null while it is still in the tray
 *   towards   the card ids on the towards path, in the order they were placed · away: the same for the away path
 *   count     how many cards are on a path · complete: true when none is left in the tray
 *   selected  the card picked up and waiting for a path (null if none)
 *
 * setState accepts { placed }: cards it does not mention go back to the tray.
 *
 * Keyboard: Tab to a move, then the left arrow puts it on the away path and the right arrow on the towards path;
 * Delete returns it to the tray. Or press Enter to pick it up, Tab to a path, and Enter to put it there.
 *
 * The widget only records where the moves are. Whether a move is on the right path is the lesson's `check`.
 */
import { h, s, cx, mdInline, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('choice-point', `
  .widget-choice-point { display: grid; gap: 5px; width: 100%; max-width: 640px; margin-inline: auto; text-align: left; }
  .widget-choice-point .cp-arms { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; align-items: stretch; }
  .widget-choice-point .cp-arm { display: grid; grid-template-rows: auto 1fr; gap: 3px; min-width: 0; padding: 3px; border: var(--bw) solid var(--edge); border-radius: var(--r); }
  .widget-choice-point .cp-arm.is-away { background: var(--orange-soft); }
  .widget-choice-point .cp-arm.is-towards { background: var(--teal-soft); }
  .widget-choice-point .cp-zone { display: grid; align-content: center; min-height: 40px; min-width: 0; padding: 2px 8px; border: 0; border-radius: var(--r-sm); background: none; color: var(--ink); font: inherit; text-align: left; }
  .widget-choice-point .is-towards .cp-zone { text-align: right; }
  .widget-choice-point button.cp-zone { cursor: pointer; }
  .widget-choice-point button.cp-zone:disabled { cursor: default; opacity: 1; color: var(--ink); }
  .widget-choice-point .cp-name { font-weight: 800; font-size: var(--fs-sm); line-height: 1.25; letter-spacing: 0.02em; }
  .widget-choice-point .cp-hint { font-size: var(--fs-xs); line-height: 1.25; }
  .widget-choice-point .cp-slot { display: grid; gap: 4px; align-content: start; min-height: 40px; min-width: 0; }
  .widget-choice-point .cp-empty { align-self: center; padding: 0 8px; font-size: var(--fs-xs); }
  .widget-choice-point .cp-card { display: block; width: 100%; min-height: 40px; padding: 5px 9px; border: var(--bw) solid var(--edge); border-radius: var(--r-sm); background: var(--surface); color: var(--ink); font: inherit; font-size: var(--fs-sm); line-height: 1.3; text-align: left; overflow-wrap: anywhere; }
  .widget-choice-point button.cp-card { cursor: pointer; }
  .widget-choice-point button.cp-card:disabled { cursor: default; opacity: 1; color: var(--ink); }
  .widget-choice-point .cp-card[aria-pressed='true'] { box-shadow: 0 0 0 3px var(--blue); font-weight: 700; }
  .widget-choice-point.is-armed button.cp-zone { outline: 2px dashed var(--blue); outline-offset: -2px; }
  .widget-choice-point .cp-fork { display: block; width: 100%; height: 20px; overflow: visible; }
  .widget-choice-point .cp-fork path { fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
  .widget-choice-point .cp-hooks { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 6px; margin: 0; padding: 0; list-style: none; }
  .widget-choice-point .cp-hooklabel { flex: 0 0 100%; text-align: center; font-size: var(--fs-xs); font-weight: 700; color: var(--ink-3); }
  .widget-choice-point .cp-hook { padding: 2px 10px; border: var(--bw) solid var(--edge); border-radius: 999px; background: var(--yellow-soft); font-size: var(--fs-sm); line-height: 1.3; }
  .widget-choice-point .cp-situation { justify-self: center; margin: 0; padding: 5px 12px; border: var(--bw) solid var(--edge); border-radius: var(--r); background: var(--surface); font-size: var(--fs-sm); font-weight: 700; line-height: 1.3; text-align: center; }
  .widget-choice-point .cp-tray { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 5px; padding: 5px 6px 6px; border-radius: var(--r); background: var(--sunken); }
  .widget-choice-point .cp-tray .cp-card { background: var(--blue-soft); }
  .widget-choice-point .cp-traynote { grid-column: 1 / -1; margin: 0; font-size: var(--fs-xs); font-weight: 700; color: var(--ink-3); }
  .widget-choice-point .cp-back { grid-column: 1 / -1; min-height: 40px; border: 2px dashed var(--blue); border-radius: var(--r-sm); background: none; color: var(--ink); font: inherit; font-size: var(--fs-sm); font-weight: 700; cursor: pointer; }
  .widget-choice-point.is-compact .cp-hint, .widget-choice-point.is-compact .cp-tray, .widget-choice-point.is-compact .cp-hooks { display: none; }
`);

/** The two paths, in the order they are drawn: away on the left, towards on the right. */
export const SIDES = ['away', 'towards'];

const DEFAULT_LABELS = {
  away: 'Away',
  towards: 'Towards',
  awayHint: 'from the discomfort',
  towardsHint: 'what matters',
  hooks: 'What shows up, on either path',
};

/* ------------------------------------------------------------------ pure logic (unit-tested) */

/** Tidy a spec into { situation, hooks, value, cards, placed, labels }: ids filled in, duplicates dropped, unknown placements ignored. */
export function normalise(spec = {}) {
  const seen = new Set();
  const cards = (Array.isArray(spec.cards) ? spec.cards : [])
    .map((c, i) => (typeof c === 'string' ? { id: `c${i + 1}`, text: c } : { id: String(c.id ?? `c${i + 1}`), text: String(c.text ?? '') }))
    .filter((c) => (seen.has(c.id) ? false : seen.add(c.id)));
  const hooks = (Array.isArray(spec.hooks) ? spec.hooks : []).map(String).filter(Boolean);
  const value = spec.value ? String(spec.value) : '';
  const labels = { ...DEFAULT_LABELS, ...(spec.labels && typeof spec.labels === 'object' ? spec.labels : {}) };
  if (value && !(spec.labels && spec.labels.towardsHint)) labels.towardsHint = value;
  const model = { situation: spec.situation ? String(spec.situation) : '', hooks, value, cards, labels };
  return { ...model, placed: cleanPlaced(spec.placed, model) };
}

/** A full placement map: every card id → 'towards', 'away', or null for the tray. */
export function cleanPlaced(placed, model) {
  const out = {};
  for (const c of model.cards) {
    const side = placed && placed[c.id];
    out[c.id] = SIDES.includes(side) ? side : null;
  }
  return out;
}

/** Put a card on a path (or back in the tray with side null). Returns a new map; unknown ids or paths change nothing. */
export function place(placed, cardId, side, model) {
  const next = cleanPlaced(placed, model);
  if (!(cardId in next)) return next;
  if (side != null && !SIDES.includes(side)) return next;
  next[cardId] = side ?? null;
  return next;
}

/** Derived facts for the state: the cards on each path (in the order given by `order`), how many are placed, and whether all are. */
export function summarise(placed, model, order = []) {
  const full = cleanPlaced(placed, model);
  const rank = (id) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
  const on = (side) => model.cards.filter((c) => full[c.id] === side).map((c) => c.id).sort((a, b) => rank(a) - rank(b));
  const towards = on('towards');
  const away = on('away');
  const count = towards.length + away.length;
  return { placed: full, towards, away, count, complete: model.cards.length > 0 && count === model.cards.length };
}

/** The whole diagram in words, for screen readers. */
export function describe(placed, model) {
  const { towards, away, count } = summarise(placed, model);
  const text = (id) => model.cards.find((c) => c.id === id).text;
  const list = (ids) => (ids.length ? ids.map(text).join('; ') : 'empty');
  const parts = [];
  if (model.situation) parts.push(`The situation: ${model.situation}`);
  if (model.hooks.length) parts.push(`What shows up: ${model.hooks.join('; ')}.`);
  parts.push(`${model.labels.away} path: ${list(away)}.`);
  parts.push(`${model.labels.towards} path${model.value ? `, ${model.value}` : ''}: ${list(towards)}.`);
  const left = model.cards.length - count;
  if (left) parts.push(`${left} still to place.`);
  return parts.join(' ').replace(/\.\./g, '.');
}

/* ------------------------------------------------------------------------------ the widget */

export default function create(spec, env) {
  const model = normalise(spec);
  const isStatic = !!spec.static;
  let placed = model.placed;
  let order = model.cards.filter((c) => placed[c.id]).map((c) => c.id);     // order of placing, for a stable layout
  let selected = null;
  let readOnly = !!env.readOnly;
  const cardOf = (id) => model.cards.find((c) => c.id === id);
  const nameOf = (side) => model.labels[side];
  const hintOf = (side) => model.labels[`${side}Hint`];

  const getState = () => ({ ...summarise(placed, model, order), selected });

  const slots = {};
  const zones = {};
  const arms = SIDES.map((side) => {
    const inner = [
      h('span.cp-name', side === 'away' ? `← ${nameOf(side)}` : `${nameOf(side)} →`),
      hintOf(side) ? h('span.cp-hint', { html: mdInline(hintOf(side)) }) : null,
    ];
    const zone = isStatic ? h('div.cp-zone', inner) : h('button.cp-zone', { type: 'button' }, inner);
    if (!isStatic) {
      zone.dataset.keys = 'own';
      zone.addEventListener('click', () => putSelected(side));
    }
    zones[side] = zone;
    slots[side] = h('div.cp-slot');
    return h('div', { class: `cp-arm is-${side}` }, zone, slots[side]);
  });

  // Two lines rising from the situation to the two paths.
  const fork = s('svg', { class: 'cp-fork', viewBox: '0 0 200 20', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: 'M100 20 L50 2 M100 20 L150 2' }));
  const tray = h('div.cp-tray', { role: 'group', 'aria-label': 'Moves still to place' });
  const el = h('div', { class: cx(env.compact && 'is-compact', isStatic && 'is-static'), role: 'group' },
    h('div.cp-arms', arms),
    fork,
    model.hooks.length
      ? h('ul.cp-hooks', { 'aria-label': model.labels.hooks }, h('li.cp-hooklabel', { 'aria-hidden': 'true' }, `${model.labels.hooks}:`), model.hooks.map((t) => h('li.cp-hook', { html: mdInline(t) })))
      : null,
    model.situation ? h('p.cp-situation', { html: mdInline(model.situation) }) : null,
    isStatic ? null : tray,
  );

  function cardButton(c) {
    if (isStatic) return h('div.cp-card', { html: mdInline(c.text) });
    const at = placed[c.id];
    const b = h('button.cp-card', { type: 'button', 'aria-pressed': selected === c.id ? 'true' : 'false', html: mdInline(c.text) });
    b.dataset.card = c.id;
    b.dataset.keys = 'own';
    b.disabled = readOnly;
    b.setAttribute('aria-description', `${at ? `On the ${nameOf(at)} path.` : 'Not placed yet.'} Left arrow: the ${nameOf('away')} path. Right arrow: the ${nameOf('towards')} path.`);
    b.addEventListener('click', () => pick(c.id));
    b.addEventListener('keydown', (ev) => {
      if (readOnly) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); put(c.id, ev.key === 'ArrowLeft' ? 'away' : 'towards'); }
      else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); if (placed[c.id]) put(c.id, null); }
      else if (ev.key === 'Escape' && selected) { selected = null; render(c.id); }
    });
    return b;
  }

  function render(focusId = null) {
    const sum = summarise(placed, model, order);
    for (const side of SIDES) {
      const ids = sum[side];
      slots[side].replaceChildren(...(ids.length ? ids.map((id) => cardButton(cardOf(id))) : [h('span.cp-empty', isStatic ? '' : 'empty')]));
      if (!isStatic) {
        const zone = zones[side];
        zone.disabled = readOnly;
        zone.setAttribute('aria-label', `${nameOf(side)} path${hintOf(side) ? `: ${hintOf(side)}` : ''}. ${ids.length ? `Holds: ${ids.map((id) => cardOf(id).text).join('; ')}.` : 'Empty.'}${selected ? ' Press Enter to put the chosen move here.' : ''}`);
      }
    }
    if (!isStatic) {
      const waiting = model.cards.filter((c) => !placed[c.id]);
      const kids = waiting.map(cardButton);
      if (selected && placed[selected] && !readOnly) {
        const back = h('button.cp-back', { type: 'button' }, 'Put it back with the moves');
        back.dataset.keys = 'own';
        back.addEventListener('click', () => put(selected, null));
        kids.push(back);
      }
      const note = waiting.length
        ? (selected ? 'Now choose a path.' : 'Tap a move, then the path it belongs on.')
        : (selected ? 'Choose the other path for it.' : 'All placed. Tap a move to change its path.');
      tray.replaceChildren(h('p.cp-traynote', note), ...kids);
      el.classList.toggle('is-armed', !!selected && !readOnly);
    }
    el.setAttribute('aria-label', (isStatic && spec.alt ? spec.alt : `${spec.alt ? `${spec.alt} ` : ''}${describe(placed, model)}`).trim());
    if (focusId) {
      const target = el.querySelector(`[data-card="${CSS.escape(focusId)}"]`);
      if (target) target.focus();
    }
  }

  function put(cardId, side) {
    if (readOnly) return;
    if (placed[cardId] === (side ?? null)) { if (selected) { selected = null; render(cardId); } return; }
    placed = place(placed, cardId, side, model);
    order = order.filter((id) => id !== cardId);
    if (placed[cardId]) order.push(cardId);
    selected = null;
    play('drop');
    render(cardId);
    env.announce(side ? `On the ${nameOf(side)} path.` : 'Back with the moves.');
    env.onChange(getState());
  }

  function pick(id) {
    if (readOnly) return;
    selected = selected === id ? null : id;
    play('select');
    render(id);
    env.announce(selected ? `Picked up: ${cardOf(id).text}. Choose a path.` : 'Put down.');
  }

  function putSelected(side) {
    if (readOnly) return;
    if (!selected) { env.announce('Choose a move first, then a path.'); return; }
    put(selected, side);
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
    title: 'choice-point — sort one person\'s moves',
    spec: {
      type: 'choice-point',
      situation: 'Saturday morning. Lena said she would go to the choir\'s open rehearsal.',
      hooks: ['"They will all know each other"', 'a tight stomach'],
      value: 'making music with other people',
      cards: [
        { id: 'stay', text: 'Stays at home and tidies, so that the tight stomach eases' },
        { id: 'go', text: 'Goes, and stands at the back for the first song' },
        { id: 'later', text: 'Decides to go "next term, when I feel braver"' },
        { id: 'ask', text: 'Asks the person beside her which part she should sing' },
      ],
      alt: 'A choice point for Lena: a situation, what shows up, and two paths, away and towards, with four moves to sort.',
    },
  },
  {
    title: 'choice-point — a finished diagram as a figure',
    spec: {
      type: 'choice-point', static: true,
      situation: 'Sunday afternoon. Marta is due at her father\'s.',
      hooks: ['"I never do enough"', 'a heavy, tired feeling'],
      value: 'being a caring daughter',
      cards: [
        { id: 'away', text: 'Puts the visit off till next week, to dodge the guilt' },
        { id: 'towards', text: 'Goes for an hour and reads him the paper' },
      ],
      placed: { away: 'away', towards: 'towards' },
      alt: 'A finished choice point for Marta, with one move on the away path and one on the towards path.',
    },
  },
  {
    title: 'choice-point — your own labels, one move placed',
    spec: {
      type: 'choice-point',
      situation: 'The alarm goes at six.',
      hooks: ['"Five more minutes"'],
      labels: { away: 'Back to sleep', towards: 'Up', awayHint: 'the warm bed', towardsHint: 'the early swim' },
      cards: ['Switches the alarm off and turns over', 'Puts both feet on the floor', 'Checks messages under the covers'],
      placed: { c2: 'towards' },
    },
  },
];
