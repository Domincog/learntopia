/**
 * Browser coordinator for optional Dropbox sync.
 *
 * Keeps Dropbox credentials completely separate from learner progress
 * (`lemma:dropbox:v1` vs `lemma:v1`) so exported backups, manual sync links,
 * and the file written to Dropbox never contain tokens.
 *
 * Makes zero network requests unless the learner explicitly connects Dropbox.
 * Once connected (and while Automatic sync is on), syncs quietly on open,
 * after returning to the tab, on coming back online, and shortly after
 * progress changes — never mid-lesson.
 */
import { config } from '../config.js';
import { store } from './store.js';
import { clock, dayKey, formatDay } from './dates.js';
import {
  DEFAULT_FILE_PATH,
  DropboxError,
  isValidAppKey,
  resolveRedirectUri,
  createPkcePair,
  buildAuthUrl,
  exchangeCode,
  revokeToken,
  getCurrentAccount,
  syncFingerprint,
  syncWithDropbox,
} from './dropbox-api.js';

export const DROPBOX_SESSION_KEY = 'lemma:dropbox:v1';
export const DROPBOX_OAUTH_KEY = 'lemma:dropbox:oauth';

const OAUTH_TTL_MS = 15 * 60 * 1000;
const DEBOUNCE_MS = 2500;
const RESUME_MIN_GAP_MS = 2 * 60 * 1000;
const POLL_INTERVAL_MS = 5 * 60 * 1000;

let initialized = false;
let session = null;
let syncState = 'idle';          // 'idle' | 'syncing' | 'offline' | 'error' | 'auth_required'
let connecting = false;
let pendingCode = null;          // { authUrl, appKey, customAppKey } while waiting for pasted code
let lastOutcome = null;          // 'noop' | 'pulled' | 'pushed' | 'merged' | null
let lastSummary = null;          // merge summary from the most recent remote pull
let lastError = null;
let dirty = false;
let dirtyDuringSync = false;
let applyingRemote = false;
let inFlight = null;
let debounceTimer = null;
let pollTimer = null;
let rateLimitUntil = 0;
let onRemoteMergeHook = null;

const subs = new Set();

function configuredAppKey() {
  return String((config.dropbox && config.dropbox.appKey) || '').trim();
}

function filePath() {
  return (config.dropbox && config.dropbox.filePath) || DEFAULT_FILE_PATH;
}

function configuredRedirectUris() {
  return (config.dropbox && Array.isArray(config.dropbox.redirectUris)) ? config.dropbox.redirectUris : [];
}

function isStandalonePwa() {
  try {
    if (window.navigator && window.navigator.standalone === true) return true;
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
  } catch { /* ignore */ }
  return false;
}

function isMidSession() {
  if (typeof document === 'undefined' || !document.body) return false;
  if (!document.body.classList.contains('mode-focus')) return false;
  // Lesson / review summary screens and the welcome page are safe moments to sync.
  if (document.querySelector('.player.is-summary') || document.querySelector('.welcome')) return false;
  return true;
}

/* --------------------------------------------------------------- persistence */

function loadSession() {
  try {
    const raw = localStorage.getItem(DROPBOX_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.appKey || (!parsed.accessToken && !parsed.refreshToken)) return null;
    return {
      v: 1,
      appKey: String(parsed.appKey),
      accessToken: parsed.accessToken ? String(parsed.accessToken) : null,
      refreshToken: parsed.refreshToken ? String(parsed.refreshToken) : null,
      expiresAt: Number(parsed.expiresAt) || 0,
      account: parsed.account && typeof parsed.account === 'object' ? {
        id: parsed.account.id || null,
        name: String(parsed.account.name || ''),
        email: String(parsed.account.email || ''),
      } : null,
      auto: parsed.auto !== false,
      lastSync: Number(parsed.lastSync) || null,
      lastRev: parsed.lastRev ? String(parsed.lastRev) : null,
      lastFingerprint: parsed.lastFingerprint ? String(parsed.lastFingerprint) : null,
      customAppKey: parsed.customAppKey === true,
    };
  } catch {
    return null;
  }
}

function saveSession(next) {
  session = next;
  try {
    if (next) localStorage.setItem(DROPBOX_SESSION_KEY, JSON.stringify(next));
    else localStorage.removeItem(DROPBOX_SESSION_KEY);
  } catch { /* storage blocked */ }
}

function savePendingOAuth(attempt) {
  const raw = JSON.stringify(attempt);
  try { sessionStorage.setItem(DROPBOX_OAUTH_KEY, raw); } catch { /* ignore */ }
  if (attempt.mode === 'redirect') {
    // Also mirror briefly to localStorage so mobile PWAs/browsers that open the redirect in a fresh tab keep the PKCE verifier.
    try { localStorage.setItem(DROPBOX_OAUTH_KEY, raw); } catch { /* ignore */ }
  }
}

function loadPendingOAuth() {
  const sources = [];
  try { const s = sessionStorage.getItem(DROPBOX_OAUTH_KEY); if (s) sources.push(s); } catch { /* ignore */ }
  try { const l = localStorage.getItem(DROPBOX_OAUTH_KEY); if (l) sources.push(l); } catch { /* ignore */ }
  for (const raw of sources) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.verifier && parsed.appKey && Date.now() - (Number(parsed.createdAt) || 0) < OAUTH_TTL_MS) {
        return parsed;
      }
    } catch { /* ignore */ }
  }
  return null;
}

function clearPendingOAuth() {
  try { sessionStorage.removeItem(DROPBOX_OAUTH_KEY); } catch { /* ignore */ }
  try { localStorage.removeItem(DROPBOX_OAUTH_KEY); } catch { /* ignore */ }
}

/* --------------------------------------------------------------- status & events */

function emit() {
  const snap = getStatus();
  for (const fn of Array.from(subs)) {
    try { fn(snap); } catch (err) { console.error(err); }
  }
  if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
    try { window.dispatchEvent(new CustomEvent('lemma:dropbox-status', { detail: snap })); } catch { /* ignore */ }
  }
}

export function getStatus() {
  return {
    configured: isValidAppKey(configuredAppKey()),
    connected: !!session,
    connecting,
    pendingCode,
    state: syncState,
    auto: session ? session.auto !== false : true,
    account: session ? session.account : null,
    lastSync: session ? session.lastSync : null,
    lastOutcome,
    lastSummary,
    lastError,
    folderName: (config.dropbox && config.dropbox.folderName) || config.name,
    filePath: filePath(),
    customAppKey: session ? !!session.customAppKey : false,
    dirty,
  };
}

/** Human-friendly relative timestamp for quiet status labels. */
export function formatRelativeTime(at, now = Date.now()) {
  if (!at) return '';
  const diff = Math.max(0, now - at);
  if (diff < 45 * 1000) return 'just now';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  return formatDay(dayKey(at));
}

function clearTimers() {
  if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

function ensurePolling() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (!session || session.auto === false) return;
  pollTimer = setInterval(() => {
    if (!session || session.auto === false) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (isMidSession() || syncState === 'auth_required') return;
    syncNow({ manual: false });
  }, POLL_INTERVAL_MS);
}

function scheduleDebouncedSync(delay = DEBOUNCE_MS) {
  if (!session || session.auto === false || syncState === 'auth_required') return;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    if (!session || session.auto === false || isMidSession()) return;
    syncNow({ manual: false });
  }, delay);
}

/* --------------------------------------------------------------- sync execution */

async function finalizeConnection(tokens, { appKey, customAppKey }) {
  const account = await getCurrentAccount(tokens.accessToken);
  const next = {
    v: 1,
    appKey,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: tokens.expiresAt,
    account: account || (tokens.accountId ? { id: tokens.accountId, name: '', email: '' } : null),
    auto: true,
    lastSync: null,
    lastRev: null,
    lastFingerprint: null,
    customAppKey: !!customAppKey,
  };
  saveSession(next);
  pendingCode = null;
  lastError = null;
  lastSummary = null;
  lastOutcome = null;
  syncState = 'idle';
  dirty = false;
  ensurePolling();
  emit();
  return syncNow({ manual: true, initial: true });
}

/**
 * Run one two-way sync right now. Concurrent calls share the same in-flight run.
 * @returns {Promise<{ ok: boolean, outcome?: string, localChanged?: boolean, remoteChanged?: boolean, summary?: object|null, error?: string, kind?: string }>}
 */
export async function syncNow({ manual = false, initial = false } = {}) {
  if (!session) return { ok: false, kind: 'auth', error: 'Dropbox is not connected.' };
  if (inFlight) return inFlight;

  const nowReal = Date.now();
  if (!manual && rateLimitUntil && nowReal < rateLimitUntil) {
    return { ok: false, kind: 'rate_limit', error: lastError };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    syncState = 'offline';
    lastError = 'You are offline. Progress stays saved on this device and will sync once you are back online.';
    emit();
    return { ok: false, kind: 'offline', error: lastError };
  }

  syncState = 'syncing';
  if (manual) lastError = null;
  dirtyDuringSync = false;
  emit();

  inFlight = (async () => {
    try {
      const result = await syncWithDropbox({
        state: store.state,
        session,
        filePath: filePath(),
        appName: config.name,
        now: clock.now(),
        realNow: Date.now(),
        onSessionUpdate: (updated) => {
          if (session) saveSession({ ...session, accessToken: updated.accessToken, expiresAt: updated.expiresAt });
        },
      });

      // The learner might have disconnected while the request was in flight.
      if (!session) return { ok: false, kind: 'auth', error: 'Disconnected.' };

      const syncedAt = Date.now();
      const updated = {
        ...session,
        accessToken: result.session.accessToken,
        expiresAt: result.session.expiresAt,
        lastSync: syncedAt,
        lastRev: result.rev,
        lastFingerprint: result.fingerprint,
      };
      saveSession(updated);

      if (result.localChanged) {
        applyingRemote = true;
        try {
          store.replace(result.state);
          if (onRemoteMergeHook) onRemoteMergeHook(result);
          // Re-capture fingerprint in case onRemoteMergeHook unlocked combined achievements.
          const afterFp = syncFingerprint(store.state);
          if (afterFp !== result.fingerprint) {
            dirtyDuringSync = true;
          }
        } finally {
          applyingRemote = false;
        }
      }

      syncState = 'idle';
      lastError = null;
      lastOutcome = result.outcome;
      if (result.localChanged && result.summary) lastSummary = result.summary;
      else if (initial) lastSummary = null;
      dirty = dirtyDuringSync;
      rateLimitUntil = 0;
      emit();

      return {
        ok: true,
        outcome: result.outcome,
        localChanged: result.localChanged,
        remoteChanged: result.remoteChanged,
        summary: result.summary,
      };
    } catch (err) {
      if (!session) return { ok: false, kind: 'auth', error: 'Disconnected.' };
      const kind = err instanceof DropboxError ? err.kind : 'api';
      const message = (err && err.message) || 'Could not sync with Dropbox right now.';
      if (kind === 'offline') {
        syncState = 'offline';
        lastError = message;
      } else if (kind === 'auth') {
        syncState = 'auth_required';
        lastError = message;
      } else if (kind === 'rate_limit') {
        syncState = 'error';
        lastError = message;
        rateLimitUntil = Date.now() + ((err.retryAfter || 30) * 1000);
      } else {
        syncState = 'error';
        lastError = message;
      }
      emit();
      return { ok: false, kind, error: message };
    } finally {
      inFlight = null;
      if (dirtyDuringSync && session && session.auto !== false && !isMidSession()) {
        dirtyDuringSync = false;
        scheduleDebouncedSync(1200);
      }
    }
  })();

  return inFlight;
}

/* --------------------------------------------------------------- OAuth flows */

/**
 * Start connecting to Dropbox using OAuth 2.0 PKCE.
 * Uses a seamless redirect on registered origins in normal browser tabs, or
 * opens Dropbox in a new tab with a copy-paste code prompt (like Joplin) on
 * unregistered origins, custom App Keys, or installed standalone PWAs.
 */
export async function startConnect({ customAppKey = '', forceCodeFlow = false } = {}) {
  const custom = String(customAppKey || '').trim();
  const fallbackKey = session && session.appKey ? session.appKey : '';
  const appKey = custom || configuredAppKey() || fallbackKey;
  if (!isValidAppKey(appKey)) {
    lastError = custom
      ? 'That does not look like a Dropbox App Key. Copy the App key from your app’s Settings tab in the Dropbox App Console.'
      : 'Dropbox sync does not have a default App Key configured on this copy of the site. Enter your own Dropbox App Key below.';
    emit();
    return { ok: false, error: lastError };
  }

  lastError = null;
  let pkce;
  try {
    pkce = await createPkcePair();
  } catch (err) {
    lastError = err.message;
    emit();
    return { ok: false, error: lastError };
  }

  const useCustom = !!custom || (!configuredAppKey() && !!(session && session.customAppKey));
  const redirectUri = forceCodeFlow || useCustom
    ? null
    : resolveRedirectUri(configuredRedirectUris(), location.href, { standalone: isStandalonePwa() });
  const authUrl = buildAuthUrl({ appKey, challenge: pkce.challenge, state: pkce.state, redirectUri });

  savePendingOAuth({
    verifier: pkce.verifier,
    state: pkce.state,
    appKey,
    redirectUri,
    authUrl: redirectUri ? null : authUrl,
    mode: redirectUri ? 'redirect' : 'code',
    customAppKey: useCustom,
    createdAt: Date.now(),
  });

  if (redirectUri) {
    connecting = true;
    emit();
    location.assign(authUrl);
    return { ok: true, mode: 'redirect' };
  }

  pendingCode = { authUrl, appKey, customAppKey: useCustom };
  emit();
  try { window.open(authUrl, '_blank', 'noopener,noreferrer'); } catch { /* popup blocked — link is shown inline */ }
  return { ok: true, mode: 'code', authUrl };
}

let preparedCode = null; // { verifier, state, appKey, authUrl, createdAt }

/**
 * Pre-generate a PKCE code-paste link so "Connect Dropbox" can be a native
 * <a target="_blank"> link (never blocked by iOS Safari or mobile popup blockers).
 * Returns null when the current origin is configured for a same-tab redirect.
 */
export async function prepareCodeConnect({ customAppKey = '' } = {}) {
  const custom = String(customAppKey || '').trim();
  const fallbackKey = session && session.appKey ? session.appKey : '';
  const appKey = custom || configuredAppKey() || fallbackKey;
  if (!isValidAppKey(appKey)) return null;
  const useCustom = !!custom || (!configuredAppKey() && !!(session && session.customAppKey));
  const redirectUri = useCustom
    ? null
    : resolveRedirectUri(configuredRedirectUris(), location.href, { standalone: isStandalonePwa() });
  if (redirectUri) return null;
  if (preparedCode && preparedCode.appKey === appKey && Date.now() - preparedCode.createdAt < OAUTH_TTL_MS / 2) {
    return { authUrl: preparedCode.authUrl, appKey };
  }
  try {
    const pkce = await createPkcePair();
    const authUrl = buildAuthUrl({ appKey, challenge: pkce.challenge, state: pkce.state, redirectUri: null });
    preparedCode = { verifier: pkce.verifier, state: pkce.state, appKey, authUrl, customAppKey: useCustom, createdAt: Date.now() };
    return { authUrl, appKey };
  } catch {
    return null;
  }
}

/** Synchronously activate the pre-generated PKCE session when the user clicks the native link. */
export function activatePreparedCodeConnect() {
  if (!preparedCode) return false;
  const p = preparedCode;
  preparedCode = null;
  lastError = null;
  savePendingOAuth({
    verifier: p.verifier,
    state: p.state,
    appKey: p.appKey,
    redirectUri: null,
    authUrl: p.authUrl,
    mode: 'code',
    customAppKey: !!p.customAppKey,
    createdAt: Date.now(),
  });
  pendingCode = { authUrl: p.authUrl, appKey: p.appKey, customAppKey: !!p.customAppKey };
  emit();
  return true;
}

/** Cancel an in-progress code-paste connection attempt. */
export function cancelConnect() {
  clearPendingOAuth();
  preparedCode = null;
  pendingCode = null;
  connecting = false;
  lastError = null;
  emit();
}

/** Complete the Joplin-style authorization code connection after the user pastes the code. */
export async function finishCodeConnect(rawCode) {
  const attempt = loadPendingOAuth();
  if (!attempt || attempt.mode !== 'code') {
    lastError = 'That connection attempt has expired. Click Connect Dropbox to start a fresh one.';
    pendingCode = null;
    emit();
    return { ok: false, error: lastError };
  }

  connecting = true;
  lastError = null;
  emit();
  try {
    const tokens = await exchangeCode({
      appKey: attempt.appKey,
      code: rawCode,
      verifier: attempt.verifier,
      redirectUri: null,
    });
    clearPendingOAuth();
    connecting = false;
    return await finalizeConnection(tokens, { appKey: attempt.appKey, customAppKey: attempt.customAppKey });
  } catch (err) {
    connecting = false;
    lastError = (err && err.message) || 'Could not connect to Dropbox.';
    // Keep pendingCode open if the user simply mistyped/pasted an empty or bad code so they can try again or cancel.
    emit();
    return { ok: false, error: lastError };
  }
}

/** Complete a redirect-based OAuth callback intercepted by src/app.js on boot. */
export async function completeOAuthCallback({ code = '', state = '', error = '', errorDescription = '' } = {}) {
  const attempt = loadPendingOAuth();
  clearPendingOAuth();

  if (error) {
    connecting = false;
    lastError = error === 'access_denied'
      ? 'Dropbox connection was cancelled. Nothing was changed.'
      : (errorDescription || 'Dropbox did not complete the connection. Please try again.');
    emit();
    return { ok: false, error: lastError };
  }

  if (!attempt || !code || !state || attempt.state !== state) {
    connecting = false;
    lastError = 'That Dropbox sign-in session expired or did not match this tab. Click Connect Dropbox to try again.';
    emit();
    return { ok: false, error: lastError };
  }

  connecting = true;
  lastError = null;
  emit();
  try {
    const tokens = await exchangeCode({
      appKey: attempt.appKey,
      code,
      verifier: attempt.verifier,
      redirectUri: attempt.redirectUri,
    });
    connecting = false;
    return await finalizeConnection(tokens, { appKey: attempt.appKey, customAppKey: attempt.customAppKey });
  } catch (err) {
    connecting = false;
    lastError = (err && err.message) || 'Could not finish connecting to Dropbox.';
    emit();
    return { ok: false, error: lastError };
  }
}

/* --------------------------------------------------------------- controls & init */

export function setAutoSync(enabled) {
  if (!session) return;
  saveSession({ ...session, auto: !!enabled });
  ensurePolling();
  emit();
  if (enabled && dirty && !isMidSession()) scheduleDebouncedSync(500);
}

/**
 * Disconnect Dropbox on this device. Keeps both local progress and the file in
 * Dropbox intact; revokes only this device's OAuth token (best-effort).
 */
export async function disconnect({ revoke = true } = {}) {
  const tokenToRevoke = session && session.accessToken;
  clearTimers();
  clearPendingOAuth();
  saveSession(null);
  pendingCode = null;
  connecting = false;
  syncState = 'idle';
  lastOutcome = null;
  lastSummary = null;
  lastError = null;
  dirty = false;
  dirtyDuringSync = false;
  rateLimitUntil = 0;
  emit();
  if (revoke && tokenToRevoke) await revokeToken(tokenToRevoke);
}

/** Notify the coordinator that the app changed route (e.g. finished or exited a lesson). */
export function notifyRouteChange() {
  if (!session || session.auto === false || syncState === 'auth_required') return;
  if (dirty && !isMidSession()) scheduleDebouncedSync(1200);
}

/** Subscribe to status updates. Returns an unsubscribe function. */
export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

/** Wire store & browser lifecycle listeners (safe to call multiple times). */
export function init({ onRemoteMerge = null } = {}) {
  if (onRemoteMerge) onRemoteMergeHook = onRemoteMerge;
  if (initialized) return getStatus();
  initialized = true;

  session = loadSession();
  const pending = loadPendingOAuth();
  if (!session && pending && pending.mode === 'code') {
    pendingCode = {
      authUrl: pending.authUrl || null,
      appKey: pending.appKey,
      customAppKey: !!pending.customAppKey,
    };
  }

  if (session) {
    const currentFp = syncFingerprint(store.state);
    dirty = !session.lastFingerprint || session.lastFingerprint !== currentFp;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) syncState = 'offline';
    ensurePolling();
  }

  store.subscribe(() => {
    if (applyingRemote || !session) return;
    const fp = syncFingerprint(store.state);
    if (fp === session.lastFingerprint) return;
    dirty = true;
    if (inFlight) { dirtyDuringSync = true; return; }
    emit();
    if (session.auto === false || syncState === 'auth_required') return;
    if (!isMidSession()) scheduleDebouncedSync();
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      if (!session) return;
      if (syncState === 'offline') { syncState = 'idle'; lastError = null; emit(); }
      if (session.auto === false || syncState === 'auth_required' || isMidSession()) return;
      const stale = !session.lastSync || (Date.now() - session.lastSync) > RESUME_MIN_GAP_MS;
      if (dirty || stale) scheduleDebouncedSync(800);
    });

    window.addEventListener('offline', () => {
      if (!session) return;
      if (syncState !== 'auth_required') {
        syncState = 'offline';
        lastError = 'You are offline. Progress stays saved on this device and will sync once you are back online.';
        emit();
      }
    });

    window.addEventListener('storage', (ev) => {
      if (ev.key !== DROPBOX_SESSION_KEY) return;
      session = loadSession();
      if (!session) {
        clearTimers();
        syncState = 'idle';
        lastError = null;
        dirty = false;
      } else {
        const fp = syncFingerprint(store.state);
        dirty = !session.lastFingerprint || session.lastFingerprint !== fp;
        if (syncState === 'auth_required' && session.accessToken) {
          syncState = 'idle';
          lastError = null;
        }
        ensurePolling();
      }
      emit();
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || !session || session.auto === false || syncState === 'auth_required' || isMidSession()) return;
      const stale = !session.lastSync || (Date.now() - session.lastSync) > RESUME_MIN_GAP_MS;
      if (dirty || stale) scheduleDebouncedSync(600);
    });
  }

  // Quiet boot sync (delayed briefly so first render never waits for it).
  if (session && session.auto !== false && syncState !== 'auth_required') {
    setTimeout(() => {
      if (session && session.auto !== false && !isMidSession() && !connecting) {
        syncNow({ manual: false });
      }
    }, 450);
  }

  emit();
  return getStatus();
}

export const dropboxSync = {
  init,
  status: getStatus,
  subscribe,
  syncNow,
  startConnect,
  prepareCodeConnect,
  activatePreparedCodeConnect,
  cancelConnect,
  finishCodeConnect,
  completeOAuthCallback,
  setAutoSync,
  disconnect,
  notifyRouteChange,
  formatRelativeTime,
};
