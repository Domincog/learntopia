/**
 * Browser text-to-speech engine built on the Web Speech API (speechSynthesis).
 *
 * Zero dependencies, zero external requests, works offline with installed OS
 * voices, and works dynamically on generated lesson steps. High quality comes
 * from three things most naive implementations skip:
 *   1. Ranking voices so natural/neural/enhanced voices win over robotic
 *      defaults and Apple's novelty voices are filtered out.
 *   2. Speaking short sentence chunks (from speech-text.js) so Chromium never
 *      stalls mid-paragraph and stopping is instant.
 *   3. Falling back automatically to a local voice when offline, and cleaning
 *      up reliably if a browser has no speech voices installed.
 */

const NOVELTY_VOICE = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;
const TOP_TIER = /\b(natural|neural|premium|studio|wavenet)\b/i;
const ENHANCED_TIER = /\b(enhanced|siri)\b/i;
const GOOGLE_MAIN = /^google\s+(?:us|uk)\s+english/i;
const GOOD_NAMES = /\b(aria|jenny|guy|sonia|libby|ryan|ava|zoe|allison|samantha|daniel|serena|karen|moira|tessa|martha|arthur|nicky|aaron|stephanie|oliver|kate|emma|amy|brian)\b/i;
const ROBOTIC_VOICE = /\b(espeak|festival|flite)\b/i;
const LEGACY_MS = /^microsoft\s+(?:david|mark|george|hazel|richard)\b/i;

const normLang = (lang) => String(lang || '').replace(/_/g, '-').toLowerCase();

/**
 * Score an English SpeechSynthesisVoice for clarity and naturalness.
 * Returns -Infinity for non-English or novelty voices so they are never auto-picked.
 */
export function rankVoice(voice, preferredLang = 'en-GB', { offline = false } = {}) {
  if (!voice || !voice.name) return -Infinity;
  const lang = normLang(voice.lang);
  if (!/^en(?:-|$)/.test(lang)) return -Infinity;
  if (NOVELTY_VOICE.test(voice.name)) return -Infinity;

  let score = 60;
  if (TOP_TIER.test(voice.name)) score += 100;
  else if (ENHANCED_TIER.test(voice.name)) score += 85;
  else if (GOOGLE_MAIN.test(voice.name)) score += 75;
  else if (/^google\b/i.test(voice.name)) score += 55;
  else if (GOOD_NAMES.test(voice.name)) score += 55;

  if (ROBOTIC_VOICE.test(voice.name)) score -= 50;
  else if (LEGACY_MS.test(voice.name)) score -= 12;

  const pref = normLang(preferredLang);
  if (pref && lang === pref) score += 15;
  else if (lang === 'en-gb' || lang === 'en-us') score += 6;

  if (offline && voice.localService === false) score -= 200;
  else if (voice.localService) score += 4;

  if (voice.default) score += 2;
  return score;
}

/**
 * Filter and sort English voices from highest to lowest quality.
 * Novelty voices are omitted so the Settings picker stays clean.
 */
export function listEnglishVoices(voices, preferredLang = 'en-GB', opts = {}) {
  if (!Array.isArray(voices)) return [];
  const scored = [];
  const seen = new Set();
  for (const v of voices) {
    const score = rankVoice(v, preferredLang, opts);
    if (!Number.isFinite(score)) continue;
    const key = v.voiceURI || `${v.name}|${v.lang}`;
    if (seen.has(key)) continue;
    seen.add(key);
    scored.push({ voice: v, score });
  }
  scored.sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name));
  return scored.map((s) => s.voice);
}

/**
 * Choose the best voice given the user's optional saved preference and online
 * state. Returns null when no voices are listed (e.g. Android WebView), letting
 * the platform use its own default.
 */
export function pickBestVoice(voices, preferredLang = 'en-GB', savedVoiceURI = '', { offline = false, localOnly = false } = {}) {
  if (!Array.isArray(voices) || !voices.length) return null;
  const pool = localOnly ? voices.filter((v) => v && v.localService) : voices;
  if (savedVoiceURI) {
    const saved = pool.find((v) => v && (v.voiceURI === savedVoiceURI || v.name === savedVoiceURI));
    if (saved && !(offline && saved.localService === false)) return saved;
  }
  const ranked = listEnglishVoices(pool, preferredLang, { offline });
  return ranked[0] || null;
}

/** True when the browser exposes the Web Speech synthesis API. */
export function speechSupported() {
  return typeof window !== 'undefined'
    && typeof window.speechSynthesis === 'object'
    && window.speechSynthesis !== null
    && typeof window.SpeechSynthesisUtterance === 'function';
}

/* ----------------------------------------------------------- runtime state */

const cfg = {
  enabled: true,
  rate: 1,
  voiceURI: '',
};

let runId = 0;
let state = { speaking: false, id: null };
let keepAliveTimer = null;
let startWatchdog = null;
let voicesReady = false;
const stateSubs = new Set();
const voiceSubs = new Set();

function userLang() {
  if (typeof navigator === 'undefined') return 'en-GB';
  const lang = navigator.language || 'en-GB';
  return /^en(?:-|$)/i.test(lang) ? lang : 'en-GB';
}

function isOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isDesktopChromium() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /(?:Chrome|Chromium|Edg)\//.test(ua) && !/Android|Mobile|iPhone|iPad/i.test(ua);
}

function setState(speaking, id = null) {
  if (state.speaking === speaking && state.id === id) return;
  state = { speaking, id };
  for (const fn of Array.from(stateSubs)) {
    try { fn(state); } catch (err) { console.error(err); }
  }
}

function clearTimers() {
  if (keepAliveTimer) { clearInterval(keepAliveTimer); keepAliveTimer = null; }
  if (startWatchdog) { clearTimeout(startWatchdog); startWatchdog = null; }
}

function initVoices() {
  if (voicesReady || !speechSupported()) return;
  voicesReady = true;
  const synth = window.speechSynthesis;
  try { synth.getVoices(); } catch { /* ignore */ }
  const notify = () => {
    for (const fn of Array.from(voiceSubs)) {
      try { fn(getAvailableVoices()); } catch (err) { console.error(err); }
    }
  };
  if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', notify);
  else synth.onvoiceschanged = notify;
  window.addEventListener('pagehide', () => stopSpeech());
}

/** Ranked English voices reported by the browser (empty if none or unsupported). */
export function getAvailableVoices() {
  if (!speechSupported()) return [];
  initVoices();
  try {
    return listEnglishVoices(window.speechSynthesis.getVoices(), userLang(), { offline: isOffline() });
  } catch {
    return [];
  }
}

/** The voice that will currently be used for speech, or null for platform default. */
export function getResolvedVoice(opts = {}) {
  if (!speechSupported()) return null;
  initVoices();
  try {
    return pickBestVoice(window.speechSynthesis.getVoices(), userLang(), cfg.voiceURI, {
      offline: isOffline(),
      ...opts,
    });
  } catch {
    return null;
  }
}

export function configureSpeech({ enabled, rate, voiceURI } = {}) {
  if (typeof enabled === 'boolean') {
    cfg.enabled = enabled;
    if (!enabled) stopSpeech();
  }
  if (typeof rate === 'number' && Number.isFinite(rate)) {
    cfg.rate = Math.min(1.6, Math.max(0.6, rate));
  }
  if (typeof voiceURI === 'string') {
    cfg.voiceURI = voiceURI;
  }
  if (cfg.enabled) initVoices();
}

export function getSpeechState() {
  return state;
}

export function subscribeSpeech(fn) {
  stateSubs.add(fn);
  return () => stateSubs.delete(fn);
}

export function subscribeVoices(fn) {
  initVoices();
  voiceSubs.add(fn);
  return () => voiceSubs.delete(fn);
}

/** Stop any active speech immediately and reset state. */
export function stopSpeech() {
  runId += 1;
  clearTimers();
  if (speechSupported()) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  setState(false, null);
}

/**
 * Speak an array of text chunks in order. Calling while already speaking
 * cleanly replaces the previous utterance.
 */
export function speakChunks(chunks, { id = 'speech', rate = cfg.rate, onEnd, onError } = {}) {
  if (!speechSupported()) {
    if (onError) onError('unsupported');
    return false;
  }
  const list = (Array.isArray(chunks) ? chunks : [chunks])
    .map((c) => String(c || '').trim())
    .filter(Boolean);
  if (!list.length) return false;

  initVoices();
  const synth = window.speechSynthesis;
  const my = ++runId;
  clearTimers();
  try { synth.cancel(); } catch { /* ignore */ }

  let voice = getResolvedVoice();
  let retriedLocal = false;
  let started = false;
  let idx = 0;

  setState(true, id);

  // Desktop Chromium occasionally pauses speechSynthesis after ~15 s without firing onend.
  if (isDesktopChromium()) {
    keepAliveTimer = setInterval(() => {
      if (my !== runId) { clearTimers(); return; }
      try {
        if (synth.speaking && !synth.paused) { synth.pause(); synth.resume(); }
      } catch { /* ignore */ }
    }, 10000);
  }

  // If the platform exposes no working voice (common on Linux without speech-dispatcher),
  // avoid leaving the UI stuck in a "speaking" state.
  startWatchdog = setTimeout(() => {
    if (my !== runId || started) return;
    try { if (synth.speaking) return; } catch { /* ignore */ }
    stopSpeech();
    if (onError) onError('unavailable');
  }, 2500);

  function speakNext() {
    if (my !== runId) return;
    if (idx >= list.length) {
      clearTimers();
      setState(false, null);
      if (onEnd) onEnd();
      return;
    }

    const u = new window.SpeechSynthesisUtterance(list[idx]);
    if (voice) {
      try { u.voice = voice; } catch { /* ignore stale voice reference */ }
      u.lang = voice.lang;
    } else {
      u.lang = userLang();
    }
    u.rate = Math.min(1.6, Math.max(0.6, Number(rate) || 1));
    u.pitch = 1;

    u.onstart = () => {
      if (my !== runId) return;
      started = true;
      if (startWatchdog) { clearTimeout(startWatchdog); startWatchdog = null; }
    };

    u.onend = () => {
      if (my !== runId) return;
      started = true;
      idx += 1;
      speakNext();
    };

    u.onerror = (ev) => {
      if (my !== runId) return;
      const err = ev && ev.error ? ev.error : 'error';
      if (err === 'canceled' || err === 'interrupted') return;
      // Remote neural voice failed (e.g. spotty connection)? Retry seamlessly with the best local voice.
      if (!retriedLocal && voice && voice.localService === false) {
        const local = getResolvedVoice({ localOnly: true });
        if (local && local !== voice) {
          retriedLocal = true;
          voice = local;
          speakNext();
          return;
        }
      }
      clearTimers();
      setState(false, null);
      if (onError) onError(err);
    };

    try {
      synth.speak(u);
    } catch {
      clearTimers();
      setState(false, null);
      if (onError) onError('error');
    }
  }

  speakNext();
  return true;
}

/** Speak a single term clearly, slightly measured so unfamiliar syllables are distinct. */
export function speakTerm(text, { id = 'term', onEnd, onError } = {}) {
  const clarityRate = Math.max(0.78, Math.min(1.02, cfg.rate * 0.92));
  return speakChunks([text], { id, rate: clarityRate, onEnd, onError });
}
