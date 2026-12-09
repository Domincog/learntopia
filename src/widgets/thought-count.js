/**
 * thought-count — a short timer with a tally button: "for the next half minute, try not to think of a
 * white bear, and tap each time one comes to mind". It is the procedure of Wegner, Schneider, Carter and
 * White (1987), cut down to seconds, so that a learner can take part before reading about the study.
 * When the time is up the learner's own tally is shown beside what the lesson says happened in the study.
 *
 * It is a demonstration, never a test. The widget shows a count and nothing else: no rating, no grade, no
 * comparison in words. The timer can be skipped before it starts and stopped at any moment, and every state
 * (many taps, none, skipped, stopped early) ends on the same screen. A lesson should say in its own text
 * that the tally is not a score.
 *
 * {
 *   type: 'thought-count',
 *   seconds: 30,                               // length of the timer, 5 to 180
 *   count: true,                               // false: a timer only (no tally button, no tally)
 *   heading: 'A half-minute experiment',       // small heading above the widget
 *   intro: 'Try **not** to think of …',        // the instruction (inline markdown), shown before and during the timer
 *   tapLabel: 'A white bear came to mind',     // the tally button
 *   startLabel: 'Start the half minute',
 *   skip: true,                                // offer "Skip the timer" before the start
 *   mine: 'in your half minute',               // caption under the learner's own tally (default: "in 30 seconds")
 *   compare: { value: 'about 7', label: 'in five minutes, on average, for the students in the 1987 study' },
 *                                              // optional second tile: a figure from the lesson, shown beside the tally
 *   after: 'This is a count, not a score.',    // sentence under the tiles when the time is up (inline markdown)
 * }
 *
 * State: { phase, done, skipped, stopped, taps, seconds, elapsed, perMinute }
 *   phase      'ready' | 'running' | 'done'
 *   done       the timer has run out, was stopped, or was skipped
 *   skipped    the learner chose not to run the timer
 *   stopped    the learner ended the timer before it ran out
 *   taps       taps on the tally button (always 0 with count: false)
 *   seconds    the length the timer was set to
 *   elapsed    whole seconds the timer actually ran
 *   perMinute  taps per minute over the time that ran, to one decimal (null when nothing ran)
 * Everything about the tally depends on the learner: check `done` only, on a step with `graded: false`.
 *
 * setState accepts { done: true, taps: 3 } (a finished run), { done: true, skipped: true }, or { done: false }.
 *
 * Keyboard: every control is a button (Tab, then Enter or Space). The time left is written as a number and
 * drawn as a bar; with reduced motion the bar moves once a second instead of gliding. The end of the timer
 * is announced to screen readers.
 */
import { h, cx, addStyles, icon, clamp, mdInline } from './kit.js';
import { reducedMotion } from '../core/dom.js';
import { play } from '../core/audio.js';

addStyles('thought-count', `
  .widget-thought-count { gap: var(--s3); padding: var(--s5); border: var(--bw) solid var(--edge); border-radius: var(--r-lg); background: var(--surface); text-align: center; }
  .widget-thought-count > * { min-width: 0; max-width: 100%; }
  .widget-thought-count .tc-head { font-size: var(--fs-xs); font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-2); }
  .widget-thought-count .tc-stage { display: grid; gap: var(--s3); justify-items: center; }
  .widget-thought-count .tc-stage p { margin: 0; text-wrap: balance; max-width: 34ch; }
  .widget-thought-count .tc-clock { display: grid; gap: 6px; justify-items: center; width: min(300px, 100%); }
  .widget-thought-count .tc-left { font-family: var(--font-display); font-size: 2.6rem; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
  .widget-thought-count .tc-left small { font-family: var(--font-body); font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); margin-left: 6px; }
  .widget-thought-count .tc-track { width: 100%; height: 14px; border-radius: 999px; background: var(--sunken); border: 2px solid var(--edge-strong); overflow: hidden; }
  .widget-thought-count .tc-track i { display: block; height: 100%; width: 100%; background: var(--teal); transform-origin: left center; }
  .widget-thought-count .tc-tap { min-height: 64px; width: min(300px, 100%); padding: 10px 16px; border: var(--bw) solid var(--edge-strong); border-radius: var(--r); background: var(--blue-soft); color: var(--ink); font-weight: 800; font-size: var(--fs-md); box-shadow: 0 4px 0 var(--edge-strong); touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  .widget-thought-count .tc-tap:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--edge-strong); }
  .widget-thought-count .tc-tap:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
  .widget-thought-count .tc-sofar { font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); min-height: 1.4em; }
  .widget-thought-count .tc-row { display: flex; flex-wrap: wrap; gap: var(--s2); justify-content: center; }
  .widget-thought-count .tc-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--s2); width: min(440px, 100%); }
  .widget-thought-count .tc-tile { display: grid; gap: 2px; align-content: start; padding: var(--s3); border: var(--bw) solid var(--edge); border-radius: var(--r); background: var(--paper); }
  .widget-thought-count .tc-tile b { font-family: var(--font-display); font-size: 1.7rem; font-weight: 800; line-height: 1.1; }
  .widget-thought-count .tc-tile span { font-size: var(--fs-sm); color: var(--ink-2); text-wrap: balance; }
  .widget-thought-count .tc-tile.is-mine { background: var(--blue-soft); }
  .widget-thought-count .tc-after { font-size: var(--fs-sm); color: var(--ink-2); }
  .widget-thought-count.is-compact { padding: var(--s3); }
`);

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/* ------------------------------------------------------------------ logic (pure; tested in tests/act-idea.test.mjs) */

/** "1 time", "3 times", "30 seconds". */
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** A length of time in plain words: 30 → "30 seconds", 60 → "1 minute", 90 → "90 seconds", 120 → "2 minutes". */
export function durationText(seconds) {
  const sec = Math.max(0, Math.round(seconds));
  if (sec > 0 && sec % 60 === 0) return plural(sec / 60, 'minute', 'minutes');
  return plural(sec, 'second', 'seconds');
}

/** The spec with every default filled in and every number inside its limits. */
export function normalise(spec = {}) {
  const seconds = clamp(Math.round(Number(spec.seconds) || 30), 5, 180);
  const count = spec.count !== false;
  const compare = spec.compare && spec.compare.value != null && spec.compare.label
    ? { value: String(spec.compare.value), label: String(spec.compare.label) }
    : null;
  return {
    seconds,
    count,
    heading: spec.heading != null ? String(spec.heading) : (count ? 'A short experiment' : 'A timer'),
    intro: spec.intro != null ? String(spec.intro) : '',
    tapLabel: String(spec.tapLabel || 'It came to mind'),
    startLabel: String(spec.startLabel || `Start the ${durationText(seconds)}`),
    skip: spec.skip !== false,
    mine: String(spec.mine || `in ${durationText(seconds)}`),
    compare: count ? compare : null,
    after: spec.after != null ? String(spec.after) : (count ? 'This is a count, not a score.' : ''),
  };
}

/** Whole seconds left on the clock: counts down 30, 29, … 1 and reads 0 only when the time is up. */
export function secondsLeft(elapsedMs, seconds) {
  return Math.max(0, Math.ceil(seconds - Math.max(0, elapsedMs) / 1000));
}

/** The share of the time still to run, from 1 (just started) to 0 (time up). `stepped` moves once a second. */
export function shareLeft(elapsedMs, seconds, stepped = false) {
  if (!(seconds > 0)) return 0;
  const left = stepped ? secondsLeft(elapsedMs, seconds) : seconds - Math.max(0, elapsedMs) / 1000;
  return clamp(left / seconds, 0, 1);
}

/** Taps per minute over the time that ran, to one decimal; null when no time ran. */
export function perMinute(taps, elapsedSeconds) {
  if (!(elapsedSeconds > 0)) return null;
  return Math.round((taps / elapsedSeconds) * 600) / 10;
}

/** What `getState()` returns, worked out from the raw facts of a run. */
export function summarise({ phase = 'ready', taps = 0, elapsedMs = 0, skipped = false } = {}, seconds = 30) {
  const done = phase === 'done';
  // a run that started counts as at least 1 second, so that stopping at once never reads "after 0 seconds"
  const ran = skipped || !(elapsedMs > 0) ? 0 : Math.min(seconds, Math.max(1, Math.round(elapsedMs / 1000)));
  return {
    phase,
    done,
    skipped: done && !!skipped,
    stopped: done && !skipped && ran < seconds,
    taps: skipped ? 0 : Math.max(0, Math.round(taps)),
    seconds,
    elapsed: ran,
    perMinute: done && !skipped ? perMinute(Math.max(0, Math.round(taps)), ran) : null,
  };
}

/** The sentence a screen reader hears when a run ends. It states the count and nothing more. */
export function endLine(state, cfg) {
  if (state.skipped) return 'Timer skipped.';
  const time = state.stopped ? `Stopped after ${durationText(state.elapsed)}.` : 'Time is up.';
  if (!cfg.count) return time;
  return `${time} ${plural(state.taps, 'tap', 'taps')}.`;
}

/* ------------------------------------------------------------------ the widget */

export default function create(spec, env) {
  const cfg = normalise(spec);
  let readOnly = !!env.readOnly;
  let phase = 'ready';
  let taps = 0;
  let skipped = false;
  let startedAt = 0;
  let elapsedMs = 0;
  let timer = 0;

  const head = h('div.tc-head', cfg.heading);
  const stage = h('div.tc-stage');
  const el = h('div', { class: cx('w-frame', env.compact && 'is-compact') }, head, stage);

  const getState = () => summarise({ phase, taps, elapsedMs, skipped }, cfg.seconds);
  const para = (text, cls = 'p') => h(cls, { html: mdInline(text) });
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = 0; } };

  function drawReady() {
    stopTimer();
    phase = 'ready'; taps = 0; skipped = false; elapsedMs = 0;
    const kids = [];
    if (cfg.intro) kids.push(para(cfg.intro));
    if (env.compact) { stage.replaceChildren(...kids, h('p.tc-after', `A ${durationText(cfg.seconds)} timer`)); return; }
    const go = h('button.btn.btn-primary', { type: 'button' }, icon('play', 18), cfg.startLabel);
    go.addEventListener('click', () => { if (!readOnly) start(); });
    const row = h('div.tc-row', go);
    if (cfg.skip) {
      const skip = h('button.btn.btn-sm', { type: 'button' }, 'Skip the timer');
      skip.addEventListener('click', () => { if (!readOnly) finish(true); });
      row.appendChild(skip);
    }
    kids.push(row);
    stage.replaceChildren(...kids);
  }

  function start() {
    phase = 'running'; taps = 0; skipped = false; elapsedMs = 0;
    startedAt = now();
    const left = h('span', String(cfg.seconds));
    const fill = h('i');
    const clock = h('div.tc-clock', { role: 'timer', 'aria-label': `${durationText(cfg.seconds)} timer` },
      h('div.tc-left', left, h('small', 'seconds left')), h('div.tc-track', { 'aria-hidden': 'true' }, fill));
    const kids = [];
    if (cfg.intro) kids.push(para(cfg.intro));
    kids.push(clock);
    let sofar = null;
    if (cfg.count) {
      sofar = h('div.tc-sofar', 'No taps so far');
      const tap = h('button.tc-tap', { type: 'button' }, cfg.tapLabel);
      tap.dataset.keys = 'own';
      tap.addEventListener('click', () => {
        if (readOnly || phase !== 'running') return;
        taps++;
        sofar.textContent = `Tapped ${plural(taps, 'time', 'times')}`;
        play('tap');
      });
      kids.push(tap, sofar);
    }
    const stop = h('button.btn.btn-sm', { type: 'button' }, 'Stop now');
    stop.addEventListener('click', () => { if (!readOnly) finish(false); });
    kids.push(h('div.tc-row', stop));
    stage.replaceChildren(...kids);
    const focusOn = stage.querySelector(cfg.count ? '.tc-tap' : '.btn');
    if (focusOn) focusOn.focus({ preventScroll: true });

    const tick = () => {
      elapsedMs = now() - startedAt;
      left.textContent = String(secondsLeft(elapsedMs, cfg.seconds));
      fill.style.transform = `scaleX(${shareLeft(elapsedMs, cfg.seconds, reducedMotion()).toFixed(3)})`;
      if (elapsedMs >= cfg.seconds * 1000) finish(false);
    };
    tick();
    timer = setInterval(tick, 200);
    env.onChange(getState());
  }

  function finish(skip) {
    stopTimer();
    if (phase === 'running') elapsedMs = Math.min(cfg.seconds * 1000, now() - startedAt);
    skipped = !!skip;
    if (skipped) { taps = 0; elapsedMs = 0; }
    phase = 'done';
    drawDone();
    play('pop');
    env.announce(endLine(getState(), cfg));
    env.onChange(getState());
  }

  function drawDone() {
    stopTimer();
    const st = getState();
    const kids = [];
    kids.push(h('p', h('strong', st.skipped ? 'You skipped the timer, which is fine.' : st.stopped ? `You stopped after ${durationText(st.elapsed)}, which is fine.` : 'Time is up.')));
    if (cfg.count) {
      const tiles = h('div.tc-tiles');
      if (!st.skipped) {
        tiles.appendChild(h('div.tc-tile.is-mine', h('b', plural(st.taps, 'tap', 'taps')), h('span', st.stopped ? `in ${durationText(st.elapsed)}` : cfg.mine)));
      }
      if (cfg.compare) tiles.appendChild(h('div.tc-tile', h('b', cfg.compare.value), h('span', cfg.compare.label)));
      if (tiles.childNodes.length) kids.push(tiles);
    }
    if (cfg.after) kids.push(para(cfg.after, 'p.tc-after'));
    if (!env.compact) {
      const again = h('button.btn.btn-sm', { type: 'button' }, st.skipped ? 'Run the timer after all' : 'Start again');
      again.addEventListener('click', () => { if (!readOnly) { drawReady(); env.onChange(getState()); } });
      kids.push(h('div.tc-row', again));
    }
    stage.replaceChildren(...kids);
  }

  drawReady();

  return {
    el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.done) {
        stopTimer();
        skipped = !!next.skipped;
        taps = skipped ? 0 : Math.max(0, Math.round(Number(next.taps) || 0));
        const ran = typeof next.elapsed === 'number' ? clamp(next.elapsed, 0, cfg.seconds) : cfg.seconds;
        elapsedMs = skipped ? 0 : ran * 1000;
        phase = 'done';
        drawDone();
      } else if (next.done === false) {
        drawReady();
      }
    },
    setReadOnly(v) { readOnly = !!v; el.classList.toggle('is-readonly', readOnly); if (readOnly && phase === 'running') finish(false); },
    destroy() { stopTimer(); },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  {
    title: 'thought-count — half a minute of not thinking of a white bear',
    spec: {
      type: 'thought-count', seconds: 30,
      heading: 'A half-minute experiment',
      intro: 'Try **not** to think of a white bear. Each time one comes to mind anyway, tap the button.',
      tapLabel: 'A white bear came to mind',
      startLabel: 'Start the half minute',
      mine: 'in your half minute',
      compare: { value: 'about 7', label: 'in five minutes, on average, for the students in the 1987 study' },
      after: 'This is a count, not a score. No number here is good or bad.',
      alt: 'A half-minute timer with a button to tap each time a white bear comes to mind',
    },
  },
  {
    title: 'thought-count — a timer only',
    spec: { type: 'thought-count', seconds: 30, count: false, heading: 'Half a minute', intro: 'Say the word **milk** over and over, about as fast as you can say it clearly.', after: 'That is the whole exercise.', alt: 'A half-minute timer' },
  },
];
