/**
 * Application entry point: boots the store, applies settings, wires the
 * router to the views and keeps the shell in sync.
 */
import { config } from './config.js';
import { store } from './core/store.js';
import { clock } from './core/dates.js';
import { route, start, setNotFound, current } from './core/router.js';
import { h, mount, disposer, announce } from './core/dom.js';
import { configureAudio } from './core/audio.js';
import { configureSpeech, stopSpeech } from './core/speech.js';
import { settleStreak } from './core/progress.js';
import { checkAchievements } from './core/achievements.js';
import { getCourses } from './core/content.js';
import { createShell } from './ui/shell.js';
import { loadingBlock } from './ui/components.js';
import { toast } from './ui/toast.js';

/* ------------------------------------------------------------ settings */

const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function applySettings(settings = store.state.settings) {
  const root = document.documentElement;
  const dark = settings.theme === 'dark' || (settings.theme === 'auto' && darkQuery && darkQuery.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.themePref = settings.theme;
  if (settings.motion === 'reduce' || settings.motion === 'full') root.dataset.motion = settings.motion;
  else delete root.dataset.motion;
  root.style.setProperty('--font-scale', String(settings.fontScale || 1));
  // A completion screen stays mounted if settings change in another tab.
  const update = document.querySelector('[data-world-update]');
  if (update && (settings.world === false || settings[update.dataset.worldUpdate] === false)) update.remove();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#16151C' : '#FAF5EA');
  configureAudio({ sound: settings.sound !== false, haptics: settings.haptics !== false });
  configureSpeech({
    enabled: settings.speech !== false,
    rate: Number(settings.speechRate) || 1,
    voiceURI: typeof settings.speechVoice === 'string' ? settings.speechVoice : '',
  });
}

/* -------------------------------------------------------------- routes */

const lazy = (loader) => () => loader().then((m) => m.default);

route('/', lazy(() => import('./views/home.js')));
route('/welcome', lazy(() => import('./views/welcome.js')));
route('/courses', lazy(() => import('./views/courses.js')));
route('/course/:courseId', lazy(() => import('./views/course.js')));
route('/course/:courseId/:lessonId', lazy(() => import('./views/lesson-browse.js')));
route('/learn/:courseId/:lessonId', lazy(() => import('./views/lesson.js')));
route('/review', lazy(() => import('./views/review.js')));
route('/review/session', lazy(() => import('./views/review-session.js')));
route('/world', lazy(() => import('./views/world.js')));
route('/puzzles', lazy(() => import('./views/puzzles.js')));
route('/puzzles/:puzzleId', lazy(() => import('./views/puzzle.js')));
route('/profile', lazy(() => import('./views/profile.js')));
route('/settings', lazy(() => import('./views/settings.js')));
route('/sync', lazy(() => import('./views/sync.js')));
route('/about', lazy(() => import('./views/about.js')));
route('/support', lazy(() => import('./views/support.js')));
route('/dev', lazy(() => import('./views/dev.js')));
route('/dev/:tool', lazy(() => import('./views/dev.js')));
setNotFound(lazy(() => import('./views/notfound.js')));

/* ------------------------------------------------------------- render */

let shell = null;
let active = null;       // { view, ctx, path }
let renderToken = 0;
let rerenderQueued = false;

function teardown() {
  stopSpeech();
  if (!active) return;
  try { active.ctx.d.run(); } catch (err) { console.error(err); }
  active = null;
}

function errorView(err) {
  console.error(err);
  return h('div.page.page-narrow', h('div.empty',
    h('h1', 'Something went wrong'),
    h('p', 'This page hit an unexpected error. Your progress is safe.'),
    h('pre.code', { style: { textAlign: 'left', maxWidth: '100%' } }, String(err && err.stack ? err.stack : err)),
    h('a.btn.btn-primary', { href: '#/' }, 'Back to home'),
  ));
}

/*
 * Scroll memory. Going Back to a long page (the course list, a course) puts
 * it where the reader left it, instead of at the top. The position of each
 * history entry is noted as the reader scrolls and survives a reload.
 */
const SCROLL_KEY = 'lemma:scroll';
const scrollMemory = new Map();   // history entry key -> scrollY
let scrollEntry = null;           // the entry now on screen
let scrollSettled = false;        // false while a page is being swapped in
try { history.scrollRestoration = 'manual'; } catch { /* older browsers */ }
try {
  for (const [k, y] of JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '[]')) scrollMemory.set(k, y);
} catch { /* private mode, or nothing saved */ }
function rememberScroll() {
  if (!scrollSettled || !scrollEntry) return;
  scrollMemory.delete(scrollEntry);            // keep the newest entries last
  scrollMemory.set(scrollEntry, Math.round(window.scrollY));
  if (scrollMemory.size > 60) scrollMemory.delete(scrollMemory.keys().next().value);
}
function saveScrollMemory() {
  rememberScroll();
  try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(Array.from(scrollMemory))); } catch { /* ignore */ }
}
/** Put the page at a position at once (the stylesheet makes ordinary scrolling smooth, which is wrong for a page change). */
function jumpTo(y) {
  // A page can still settle in its first frames (a button that appears once its text has been measured).
  // The browser's scroll anchoring would answer by shifting the position that was just set; held off
  // for that moment, the page settles into exactly the layout the reader left.
  const root = document.documentElement;
  root.style.overflowAnchor = 'none';
  try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch { window.scrollTo(0, y); }
  requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
}
window.addEventListener('scroll', rememberScroll, { passive: true });
window.addEventListener('pagehide', saveScrollMemory);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveScrollMemory(); });

async function render(match, { keepScroll = false } = {}) {
  const token = ++renderToken;
  const samePath = active && active.path === match.path;
  const scrollBefore = window.scrollY;
  // Where this page was left, if the reader is coming back to it (read now: swapping the page in moves the scroll).
  const scrollBack = !keepScroll && match.revisit && scrollMemory.has(match.key) ? scrollMemory.get(match.key) : null;
  if (!keepScroll) { scrollSettled = false; scrollEntry = match.key || null; }
  teardown();

  let view;
  try {
    if (!keepScroll) mount(shell.main, loadingBlock());
    view = await match.view();
  } catch (err) {
    if (token !== renderToken) return;
    document.body.classList.remove('mode-focus');
    mount(shell.main, errorView(err));
    scrollSettled = true;
    return;
  }
  if (token !== renderToken) return;

  // First-time visitors land on the welcome page instead of an empty dashboard.
  if (match.path === '/' && !store.state.profile.onboarded) {
    view = (await import('./views/welcome.js')).default;
    if (token !== renderToken) return;
  }

  const ctx = {
    params: match.params,
    query: match.query,
    path: match.path,
    d: disposer(),
    rerender: () => queueRerender(),
  };
  active = { view, ctx, path: match.path };
  document.body.classList.toggle('mode-focus', !!view.focus);

  let el;
  try {
    el = await view.render(ctx);
  } catch (err) {
    el = errorView(err);
  }
  if (token !== renderToken) { ctx.d.run(); return; }

  const focused = document.activeElement;
  const restoreId = keepScroll && focused?.hasAttribute('data-restore-focus') && focused.id;
  mount(shell.main, el);
  if (restoreId) document.getElementById(restoreId)?.focus({ preventScroll: true });
  shell.update(match.path);
  const title = typeof view.title === 'function' ? view.title(ctx) : view.title;
  document.title = title ? `${title} · ${config.name}` : `${config.name} — learn by doing`;
  if (keepScroll) jumpTo(scrollBefore);
  else {
    // A lesson always opens at its top; any other page the reader returns to opens where it was left.
    jumpTo(view.focus ? 0 : scrollBack != null ? scrollBack : samePath ? scrollBefore : 0);
    if (navigated && !samePath) { shell.main.focus({ preventScroll: true }); announce(title || config.name); }
  }
  navigated = true;
  scrollSettled = true;
  if (dropboxSyncRef) dropboxSyncRef.notifyRouteChange();
  warmUp();
}

/*
 * Once the first page is up and the browser has a quiet moment, fetch the
 * pages a visit goes to next: the course list, a course and, above all, the
 * lesson player. Opening the first lesson then does not have to wait for
 * them. Skipped when the visitor has asked the browser to save data.
 */
let warmed = false;
function warmUp() {
  if (warmed) return;
  warmed = true;
  const conn = navigator.connection;
  if (conn && conn.saveData) return;
  const run = () => {
    for (const load of [() => import('./views/courses.js'), () => import('./views/course.js'), () => import('./views/lesson.js')]) {
      load().catch(() => { /* offline or a failed request: the page asks again when it is opened */ });
    }
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}

let navigated = false;
let dropboxSyncRef = null;
let dropboxSyncLoad = null;

function hasSavedDropbox() {
  try { return !!localStorage.getItem('lemma:dropbox:v1'); } catch { return false; }
}

function hasPendingDropboxOAuth() {
  try {
    return !!(sessionStorage.getItem('lemma:dropbox:oauth') || localStorage.getItem('lemma:dropbox:oauth'));
  } catch {
    return false;
  }
}

/** Intercept a Dropbox OAuth redirect (?code=...&state=...) before the hash router runs. */
function takeDropboxOAuthCallback() {
  if (!location.search || !hasPendingDropboxOAuth()) return null;
  const params = new URLSearchParams(location.search);
  const code = params.get('code');
  const error = params.get('error');
  const state = params.get('state');
  if (!code && !error) return null;
  try { history.replaceState(null, '', `${location.pathname}#/sync`); } catch { location.hash = '#/sync'; }
  return {
    code: code || '',
    state: state || '',
    error: error || '',
    errorDescription: params.get('error_description') || '',
  };
}

/** Load and initialise the optional Dropbox sync module on demand (never fetched unless used). */
export function ensureDropboxSync() {
  if (!dropboxSyncLoad) {
    dropboxSyncLoad = import('./core/dropbox-sync.js').then(({ dropboxSync }) => {
      dropboxSyncRef = dropboxSync;
      dropboxSync.init({
        onRemoteMerge: () => {
          store.update((s) => checkAchievements(s, clock.now(), getCourses()), { silent: true });
        },
      });
      return dropboxSync;
    });
  }
  return dropboxSyncLoad;
}

function queueRerender() {
  if (rerenderQueued) return;
  rerenderQueued = true;
  requestAnimationFrame(() => {
    rerenderQueued = false;
    const m = current();
    if (m && active && active.path === m.path) render(m, { keepScroll: true });
  });
}

/* --------------------------------------------------------------- boot */

function boot() {
  store.init();
  applySettings();
  if (darkQuery) {
    const onScheme = () => applySettings();
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  shell = createShell();
  mount(document.getElementById('app'), shell.el);

  // Settle the streak once per visit and tell the learner if a rest day saved it.
  const settled = store.update((s) => settleStreak(s, clock.now()), { silent: true });
  if (settled.usedRest) {
    setTimeout(() => toast({
      icon: 'coffee', hue: 'blue',
      title: 'Rest day used',
      body: `Your ${store.state.streak.current}-day streak is safe. Welcome back!`,
      duration: 5000,
    }), 900);
  }

  // Backfill achievements quietly (e.g. after importing a backup).
  store.update((s) => checkAchievements(s, clock.now(), getCourses()), { silent: true });

  // Re-render "live" views (dashboards) when data changes; apply settings always.
  let lastSettings = JSON.stringify(store.state.settings);
  store.subscribe((state) => {
    const snap = JSON.stringify(state.settings);
    if (snap !== lastSettings) { lastSettings = snap; applySettings(state.settings); }
    if (active && active.view.live) queueRerender();
  });

  const oauthCallback = takeDropboxOAuthCallback();
  if (oauthCallback) {
    ensureDropboxSync()
      .then((dbx) => dbx.completeOAuthCallback(oauthCallback))
      .catch((err) => console.warn('[dropbox] oauth callback failed', err));
  } else if (hasSavedDropbox()) {
    ensureDropboxSync().catch((err) => console.warn('[dropbox] init failed', err));
  }

  start((match) => render(match));
  registerServiceWorker();
}

/** The browser's "install this app" prompt, if it has offered one (used by Settings). */
export const install = { prompt: null };
window.addEventListener('beforeinstallprompt', (ev) => {
  ev.preventDefault();
  install.prompt = ev;
});
window.addEventListener('appinstalled', () => { install.prompt = null; });

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let force = false;
  try { force = localStorage.getItem('lemma:sw') === '1'; } catch { /* ignore */ }
  if (location.protocol !== 'https:' && !local) return;
  if (local && !force) return; // keep local development free of caching surprises
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .catch((err) => console.warn('[sw] registration failed', err));
  });
}

boot();
