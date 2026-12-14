/**
 * `fill` — fill in the blanks inside a sentence, formula or code line.
 *   template: 'A triangle has [[3]] sides; its angles sum to [[90|*180|360]] degrees.'
 * [[answer]] is a typed blank ([[colour;color]] accepts either),
 * [[a|*b|c]] is a dropdown with the starred option correct.
 * `plain: true` on the step: numeric blanks take a finished number only ("1/8", not "2^-3").
 */
import { answerInputMode } from '../normalize.js';
import { h } from '../../core/dom.js';
import { md } from '../../core/markdown.js';
import { parseNumber } from '../../core/mathexpr.js';
import { matchesAny, numbersMatch, commaAlternative, dotThousandsAlternative, isPlainNumber } from '../ui.js';

// Each blank travels through the markdown renderer as one private-use
// character, which no formatting or syntax-highlighting rule touches.
const TOKEN_BASE = 0xE000;

export default function fill(step, env) {
  let src = '';
  for (const part of step.parts) src += part.text != null ? part.text : String.fromCharCode(TOKEN_BASE + part.blank);
  let html = md(src);
  html = html.replace(/[\uE000-\uE0FF]/g, (ch) => `<span class="blank" data-blank="${ch.charCodeAt(0) - TOKEN_BASE}"></span>`);
  const el = h('div.fill.md', { html });
  const controls = [];

  const refresh = () => env.onReady(controls.every((c) => c.value() !== ''));

  el.querySelectorAll('[data-blank]').forEach((span) => {
    const blank = step.blanks[Number(span.dataset.blank)];
    let ctrl;
    if (blank.kind === 'select') {
      const select = h('select.blank-select', { 'aria-label': `Blank ${blank.index + 1}` },
        h('option', { value: '' }, '— choose —'),
        blank.options.map((o) => h('option', { value: o }, o)),
      );
      // A native select cannot wrap a long selection. Keep the native picker and
      // its accessible name, and let the mobile layout show the full answer.
      const face = h('span.blank-face', { 'aria-hidden': 'true' });
      const syncFace = () => { face.textContent = select.value; };
      select.addEventListener('change', () => { syncFace(); span.classList.remove('is-right', 'is-wrong'); refresh(); });
      span.classList.add('has-select');
      span.appendChild(face);
      ctrl = {
        el: select,
        value: () => select.value,
        right: () => select.value === blank.answer,
        show: () => { select.value = blank.answer; syncFace(); },
        lock: () => { select.disabled = true; },
      };
    } else {
      const input = h('input.blank-input', {
        type: 'text',
        inputmode: answerInputMode(step, blank),
        autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
        'aria-label': `Blank ${blank.index + 1}`,
        style: { width: '6ch' },
      });
      // Fit what the learner actually typed. Sizing an empty blank to the key
      // can give away the sign, number of digits or even the missing word.
      const fit = () => { input.style.width = `${Math.max(6, input.value.length + 2)}ch`; };
      input.addEventListener('input', () => {
        fit();
        span.classList.remove('is-right', 'is-wrong');
        refresh();
      });
      ctrl = {
        el: input,
        value: () => input.value.trim(),
        right: () => (blank.numeric
          ? blank.numbers.some((num) => numbersMatch(parseNumber(input.value), num, step.tolerance) || numbersMatch(commaAlternative(input.value), num, step.tolerance) || numbersMatch(dotThousandsAlternative(input.value), num, step.tolerance)
            // "20%" typed into a blank that is followed by a printed % sign means 20, not 0.2
            || (/%\s*$/.test(input.value) && numbersMatch(parseNumber(input.value.replace(/%\s*$/, '')), num, step.tolerance)))
          : matchesAny(input.value, blank.answers, step.caseSensitive)),
        // with `plain: true` on the step, a numeric blank must hold a finished number, not a sum to be worked out
        unfinished: () => !!step.plain && blank.numeric && input.value.trim() !== '' && !isPlainNumber(input.value),
        show: () => { input.value = blank.answers[0]; fit(); },
        lock: () => { input.readOnly = true; },
      };
    }
    ctrl.span = span;
    controls[blank.index] = ctrl;
    span.appendChild(ctrl.el);
  });

  return {
    el,
    check() {
      if (controls.some((c) => c.unfinished && c.unfinished())) {
        return { invalid: true, title: 'One more step', message: 'Work each blank out and type it as a single number, such as `8`, `0.125` or `1/8`.' };
      }
      let right = 0;
      for (const c of controls) {
        const ok = c.right();
        c.span.classList.toggle('is-right', ok);
        c.span.classList.toggle('is-wrong', !ok);
        if (ok) right++;
      }
      if (right === controls.length) return { correct: true };
      return { correct: false, message: controls.length > 1 ? `${right} of ${controls.length} blanks are right.` : null };
    },
    retry() {
      const firstWrong = controls.find((c) => !c.right());
      if (firstWrong) firstWrong.el.focus({ preventScroll: true });
    },
    reveal() {
      for (const c of controls) { c.show(); c.span.classList.remove('is-wrong'); c.span.classList.add('is-right'); }
    },
    lock() { controls.forEach((c) => c.lock()); },
    focus() { if (controls[0]) controls[0].el.focus({ preventScroll: true }); },
    solve() { controls.forEach((c) => c.show()); refresh(); },
  };
}
