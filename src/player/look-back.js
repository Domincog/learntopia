/** A temporary reference alongside a live question. Never move or replay the player. */
import { h, mount } from '../core/dom.js';
import { icon } from '../ui/icon.js';
import { createWidget } from '../widgets/index.js';
import { mdBlock } from './ui.js';
import { stopSpeech } from '../core/speech.js';
import { markdownToSpoken } from '../core/speech-text.js';
import { dismissPronunciation, enhancePronunciation } from './pronounce.js';

export function openLookBack({ ideas, returnLabel, makeSpeak, onClose }) {
  let index = ideas.length - 1;
  let widgets = [];
  const changeButton = (direction, label) => h('button.icon-btn', {
    type: 'button', title: label, 'aria-label': label,
    onclick: () => show(index + direction),
  }, icon(direction < 0 ? 'chevron-left' : 'chevron-right', 21));
  const previous = changeButton(-1, 'Earlier idea');
  const next = changeButton(1, 'Later idea');
  const count = h('span.small.nowrap');
  const heading = h('h2', { id: 'idea-title' });
  const content = h('div.idea-content');
  const scroll = h('div.idea-scroll', { tabindex: '0', role: 'region', 'aria-labelledby': 'idea-title', autofocus: true },
    heading, content);
  const speak = makeSpeak(() => {
    const { step } = ideas[index];
    return markdownToSpoken([step.title, step.text, step.explain].filter(Boolean).join('\n\n'));
  });
  const dialog = h('dialog.modal.look-back', { 'aria-label': 'Look back' },
    h('div.idea-head',
      h('span.eyebrow', 'Look back'),
      ideas.length > 1 ? h('div.idea-nav', { role: 'group', 'aria-label': 'Earlier ideas' }, previous, count, next) : null,
      h('button.icon-btn', { type: 'button', 'aria-label': 'Close', onclick: close }, icon('x', 20)),
    ),
    scroll,
    h('div.idea-foot', speak, h('button.btn.btn-primary', { type: 'button', onclick: close }, returnLabel)),
  );

  function clearIdea() {
    stopSpeech();
    dismissPronunciation();
    for (const widget of widgets) widget.destroy();
    widgets = [];
  }

  function show(i) {
    if (!ideas[i]) return;
    clearIdea();
    index = i;
    const { step, origin } = ideas[i];
    const rng = ideas[i].rng.clone();
    previous.disabled = i === 0;
    next.disabled = i === ideas.length - 1;
    count.textContent = `${i + 1} of ${ideas.length}`;
    heading.textContent = step.title || `Step ${origin + 1}`;
    const figures = h('div.step-figures');
    const specs = step.widget ? [...step.figures, step.widget] : step.figures;
    mount(content,
      step.text ? mdBlock(step.text) : null,
      specs.length ? figures : null,
      step.explain ? h('div.explain-card', mdBlock(step.explain)) : null,
    );
    enhancePronunciation(content);
    scroll.scrollTop = 0;
    if (dialog.open) scroll.focus({ preventScroll: true });
    // Each figure has its own lifetime. A slow import may finish after a
    // different idea is selected, the panel closes, or the route changes.
    for (const spec of specs) {
      const slot = h('div.step-figure');
      figures.appendChild(slot);
      createWidget(spec, { rng }).then((widget) => {
        if (!slot.isConnected) { widget.destroy(); return; }
        widgets.push(widget);
        mount(slot, widget.el);
      });
    }
  }

  function close() {
    if (!dialog.isConnected) return;
    clearIdea();
    dialog.close();
    dialog.remove();
    onClose();
  }

  dialog.addEventListener('keydown', (ev) => {
    // Leave arrows inside diagrams, sliders and other controls alone.
    if (ev.target !== scroll || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    show(index + (ev.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('cancel', (ev) => { ev.preventDefault(); close(); });
  dialog.addEventListener('click', (ev) => {
    if (ev.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) close();
  });
  document.getElementById('overlay-root').appendChild(dialog);
  show(index);
  dialog.showModal();
  return close;
}
