/**
 * Subtle tap-to-hear pronunciation for unfamiliar terms in lesson prose.
 *
 * Terms from the curated lexicon (core/pronunciation.js) receive a quiet
 * dotted underline on their FIRST appearance in a step. Tapping a term speaks
 * it clearly and shows a compact, non-blocking floating pill with its syllable
 * guide — even when speech is unavailable or muted, the guide still appears.
 */
import { h } from '../core/dom.js';
import { findPronunciations } from '../core/pronunciation.js';
import { speechSupported, speakTerm, stopSpeech, getSpeechState } from '../core/speech.js';
import { store } from '../core/store.js';
import { icon } from '../ui/icon.js';

const SKIP_TAGS = new Set([
  'A', 'BUTTON', 'CODE', 'PRE', 'SVG', 'SCRIPT', 'STYLE',
  'INPUT', 'SELECT', 'TEXTAREA', 'LABEL', 'SUMMARY',
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
]);

let activePill = null;
let activeBtn = null;
let hideTimer = null;
let outsideCleanup = null;
let termSeq = 0;

function isSkippedAncestor(node, stopAt) {
  let el = node.parentElement;
  while (el && el !== stopAt) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.classList && (el.classList.contains('katex') || el.classList.contains('pronounce-term') || el.classList.contains('sr-only'))) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

/** Remove any open pronunciation pill and clean up its listeners. */
export function dismissPronunciation() {
  if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  if (outsideCleanup) { outsideCleanup(); outsideCleanup = null; }
  if (activeBtn) { activeBtn.classList.remove('is-speaking'); activeBtn = null; }
  if (activePill) { activePill.remove(); activePill = null; }
}

function showPill(anchor, guide, withSpeaker) {
  dismissPronunciation();
  const host = anchor.closest('dialog') || document.getElementById('overlay-root') || document.body;
  const pill = h('div.pronounce-pill', { 'aria-hidden': 'true' },
    withSpeaker ? icon('volume', 14) : null,
    h('span', guide),
  );
  host.appendChild(pill);

  const rect = (anchor.getClientRects && anchor.getClientRects()[0]) || anchor.getBoundingClientRect();
  const pillRect = pill.getBoundingClientRect();
  const pad = 12;
  const below = rect.top < 104;
  const top = below ? rect.bottom + 8 : rect.top - pillRect.height - 8;
  const idealLeft = rect.left + rect.width / 2 - pillRect.width / 2;
  const left = Math.max(pad, Math.min(window.innerWidth - pillRect.width - pad, idealLeft));

  pill.dataset.side = below ? 'bottom' : 'top';
  pill.style.top = `${Math.round(top)}px`;
  pill.style.left = `${Math.round(left)}px`;

  activePill = pill;
  activeBtn = anchor;

  const onOutside = (ev) => {
    if (ev.target && anchor.contains(ev.target)) return;
    dismissPronunciation();
  };
  const onScroll = () => dismissPronunciation();
  const onKey = (ev) => { if (ev.key === 'Escape') dismissPronunciation(); };
  document.addEventListener('pointerdown', onOutside, true);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  document.addEventListener('keydown', onKey);
  outsideCleanup = () => {
    document.removeEventListener('pointerdown', onOutside, true);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    document.removeEventListener('keydown', onKey);
  };
  return pill;
}

function triggerPronunciation(btn, entry) {
  const myId = btn.dataset.speechId;
  if (myId && getSpeechState().speaking && getSpeechState().id === myId) {
    stopSpeech();
    dismissPronunciation();
    return;
  }

  const id = `term-${++termSeq}`;
  btn.dataset.speechId = id;
  const canSpeak = speechSupported();
  const pill = showPill(btn, entry.guide, canSpeak);

  const scheduleHide = (ms) => {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (activePill === pill) dismissPronunciation();
    }, ms);
  };

  if (!canSpeak) {
    scheduleHide(2400);
    return;
  }

  btn.classList.add('is-speaking');
  speakTerm(entry.say, {
    id,
    onEnd: () => {
      if (activeBtn === btn) btn.classList.remove('is-speaking');
      if (activePill === pill) scheduleHide(1500);
    },
    onError: () => {
      if (activeBtn === btn) btn.classList.remove('is-speaking');
      if (activePill === pill) {
        // Voice unavailable: keep the syllable guide visible quietly without a speaker icon.
        const svg = pill.querySelector('svg');
        if (svg) svg.remove();
        scheduleHide(2400);
      }
    },
  });
}

/**
 * Walk a rendered prose container and wrap the first occurrence of each
 * curated term in a subtle tap-to-hear button.
 *
 * Pass a shared `seen` Set across the blocks of one step so a term is only
 * marked on its first appearance on screen.
 */
export function enhancePronunciation(root, seen = new Set()) {
  if (!root || typeof document === 'undefined') return 0;
  if (store.state.settings.pronunciation === false) return 0;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue || n.nodeValue.trim().length < 3) continue;
    if (isSkippedAncestor(n, root)) continue;
    textNodes.push(n);
  }

  let wrapped = 0;
  for (const node of textNodes) {
    const src = node.nodeValue;
    const hits = findPronunciations(src).filter((hit) => !seen.has(hit.entry.group));
    if (!hits.length) continue;

    const frag = document.createDocumentFragment();
    let last = 0;
    let added = false;
    for (const hit of hits) {
      if (seen.has(hit.entry.group) || hit.start < last) continue;
      seen.add(hit.entry.group);
      const lead = !/\s/.test(hit.match) && hit.start > last ? /^([(\[“‘"']+)$/.exec(src.slice(Math.max(last, hit.start - 1), hit.start)) : null;
      const trail = !/\s/.test(hit.match) && hit.end < src.length ? /^((?:['’]s(?![\p{L}\p{N}]))?[)\],.;:?!“”"']*)/u.exec(src.slice(hit.end)) : null;
      const trailText = trail && trail[1] ? trail[1] : '';
      const glueStart = lead ? hit.start - lead[1].length : hit.start;
      const glueEnd = hit.end + trailText.length;

      if (glueStart > last) frag.appendChild(document.createTextNode(src.slice(last, glueStart)));
      const btn = h('button.pronounce-term', {
        type: 'button',
        title: `Hear pronunciation: ${hit.entry.guide}`,
      }, hit.match);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        triggerPronunciation(btn, hit.entry);
      });
      if (lead || trailText) {
        frag.appendChild(h('span.nowrap', lead ? lead[1] : null, btn, trailText || null));
      } else {
        frag.appendChild(btn);
      }
      last = glueEnd;
      added = true;
      wrapped += 1;
    }
    if (added) {
      if (last < src.length) frag.appendChild(document.createTextNode(src.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
  }
  return wrapped;
}
