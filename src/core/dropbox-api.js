/**
 * Dropbox OAuth 2.0 (PKCE) and API v2 client for Learntopia.
 *
 * Pure logic with zero DOM dependencies so it runs identically in browsers and
 * under Node's test runner. The browser talks directly to Dropbox (no server,
 * no App Secret), reading and writing a single JSON progress file inside the
 * app's own sandboxed App Folder (/Apps/Learntopia/).
 *
 * Merging uses src/core/sync.js (`mergeStates`): every lesson, review card,
 * day, reset and course priority takes whichever side is further along. Uploads
 * use Dropbox's revision check (`rev`) and automatically re-download and merge
 * on conflict, so two devices never overwrite each other's work.
 */
import { sanitize, pack, mergeStates, describe } from './sync.js';
import { migrate } from './store.js';

export const AUTH_URL = 'https://www.dropbox.com/oauth2/authorize';
export const TOKEN_URL = 'https://api.dropboxapi.com/oauth2/token';
export const API_BASE = 'https://api.dropboxapi.com/2';
export const CONTENT_BASE = 'https://content.dropboxapi.com/2';
export const DEFAULT_FILE_PATH = '/learntopia-progress.json';
export const SYNC_FORMAT = 'learntopia-sync-v1';

const APP_KEY_RE = /^[A-Za-z0-9_-]{8,64}$/;
const TOKEN_REFRESH_MARGIN_MS = 60 * 1000;

export class DropboxError extends Error {
  /**
   * @param {'offline'|'auth'|'code'|'conflict'|'rate_limit'|'space'|'corrupt'|'api'} kind
   * @param {string} message
   * @param {{ status?: number, retryAfter?: number, summary?: string }} [extra]
   */
  constructor(kind, message, extra = {}) {
    super(message);
    this.name = 'DropboxError';
    this.kind = kind;
    if (extra.status != null) this.status = extra.status;
    if (extra.retryAfter != null) this.retryAfter = extra.retryAfter;
    if (extra.summary) this.summary = extra.summary;
  }
}

/* --------------------------------------------------------------- encoding */

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Dropbox requires HTTP-header-safe ASCII JSON in `Dropbox-API-Arg`, with
 * characters >= 0x7f escaped as \uXXXX.
 */
export function httpHeaderSafeJson(obj) {
  return JSON.stringify(obj).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

/** Whether a string looks like a valid Dropbox App Key (public client_id). */
export function isValidAppKey(value) {
  return APP_KEY_RE.test(String(value || '').trim());
}

/**
 * Pick an exact registered redirect URI matching the current page, or null to
 * use Dropbox's copy-paste authorization code flow (like Joplin).
 * Installed standalone PWAs (notably iOS) open external redirects outside the
 * app container with isolated storage, so they use the code-paste flow too.
 */
export function resolveRedirectUri(redirectUris, currentHref, { standalone = false } = {}) {
  if (standalone || !Array.isArray(redirectUris) || !redirectUris.length || !currentHref) return null;
  let canonical;
  try {
    const u = new URL(currentHref);
    u.search = '';
    u.hash = '';
    canonical = u.href;
  } catch {
    return null;
  }
  return redirectUris.includes(canonical) ? canonical : null;
}

/* --------------------------------------------------------------- PKCE */

function randomBase64Url(byteLength, cryptoObj = globalThis.crypto) {
  const bytes = new Uint8Array(byteLength);
  cryptoObj.getRandomValues(bytes);
  return toBase64Url(bytes);
}

/** Create a PKCE verifier, its S256 challenge, and a CSRF state nonce. */
export async function createPkcePair(cryptoObj = globalThis.crypto) {
  if (!cryptoObj || !cryptoObj.getRandomValues || !cryptoObj.subtle) {
    throw new DropboxError('api', 'This browser cannot start a secure Dropbox connection (Web Crypto is unavailable here — make sure you are using HTTPS or localhost).');
  }
  const verifier = randomBase64Url(48, cryptoObj); // 64 base64url chars (RFC 7636 requires 43–128)
  const digest = await cryptoObj.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = toBase64Url(new Uint8Array(digest));
  const state = randomBase64Url(24, cryptoObj);
  return { verifier, challenge, state };
}

/** Build the Dropbox OAuth 2.0 PKCE authorization URL. */
export function buildAuthUrl({ appKey, challenge, state = null, redirectUri = null }) {
  const params = new URLSearchParams({
    client_id: String(appKey).trim(),
    response_type: 'code',
    token_access_type: 'offline',
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  if (redirectUri) {
    params.set('redirect_uri', redirectUri);
    if (state) params.set('state', state);
  }
  return `${AUTH_URL}?${params.toString()}`;
}

/* --------------------------------------------------------------- HTTP helpers */

async function safeFetch(fetchFn, url, init) {
  try {
    return await fetchFn(url, init);
  } catch {
    throw new DropboxError('offline', 'Could not reach Dropbox. Progress stays saved on this device and will sync once you are back online.');
  }
}

async function readErrorBody(res) {
  const text = await res.text().catch(() => '');
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* plain text error */ }
  return { text, json };
}

function errorSummaryOf(json, text) {
  if (json && typeof json.error_summary === 'string') return json.error_summary;
  if (json && typeof json.error_description === 'string') return json.error_description;
  if (json && typeof json.error === 'string') return json.error;
  return text || '';
}

function parseRetryAfter(res) {
  const raw = res.headers && typeof res.headers.get === 'function' ? res.headers.get('Retry-After') : null;
  const secs = Number(raw);
  return Number.isFinite(secs) && secs > 0 ? Math.ceil(secs) : 30;
}

function classifyApiError(res, json, text) {
  const summary = errorSummaryOf(json, text);
  if (res.status === 401) {
    return new DropboxError('auth', 'Dropbox access expired or was revoked. Reconnect Dropbox to resume syncing.', { status: 401, summary });
  }
  if (res.status === 429) {
    return new DropboxError('rate_limit', 'Dropbox asked us to slow down for a moment. Sync will retry shortly.', { status: 429, retryAfter: parseRetryAfter(res), summary });
  }
  if (res.status === 507 || /insufficient_space/.test(summary)) {
    return new DropboxError('space', 'Your Dropbox storage is full, so this device could not upload its latest progress.', { status: res.status, summary });
  }
  if (res.status === 409 && /path\/conflict/.test(summary)) {
    return new DropboxError('conflict', 'Another device updated Dropbox at the same time.', { status: 409, summary });
  }
  if (res.status === 400 && /missing_scope|not permitted/i.test(summary)) {
    return new DropboxError('auth', 'This Dropbox app does not have permission to read and write its sync folder. Check its permissions in the Dropbox App Console and reconnect.', { status: 400, summary });
  }
  return new DropboxError('api', `Dropbox returned an error (${res.status}). Sync will try again later.`, { status: res.status, summary });
}

/* --------------------------------------------------------------- OAuth endpoints */

/** Exchange a one-time authorization code + PKCE verifier for access and refresh tokens. */
export async function exchangeCode({ appKey, code, verifier, redirectUri = null }, { fetchFn = globalThis.fetch, now = Date.now() } = {}) {
  const trimmedCode = String(code || '').trim();
  if (!trimmedCode) throw new DropboxError('code', 'Paste the authorization code Dropbox gave you.');
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: trimmedCode,
    code_verifier: verifier,
    client_id: String(appKey).trim(),
  });
  if (redirectUri) body.set('redirect_uri', redirectUri);

  const res = await safeFetch(fetchFn, TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const { text, json } = await readErrorBody(res);
  if (!res.ok || !json || !json.access_token) {
    const summary = errorSummaryOf(json, text);
    if (res.status === 400 && /invalid_grant|invalid_code|code_verifier|expired/i.test(summary)) {
      throw new DropboxError('code', 'That authorization code was not accepted or has already expired. Start again and paste a fresh code.', { status: 400, summary });
    }
    if (res.status === 400 && /invalid_client|app/i.test(summary)) {
      throw new DropboxError('auth', 'That Dropbox App Key was not recognised. Double-check the App Key and try again.', { status: 400, summary });
    }
    throw classifyApiError(res, json, text);
  }
  const expiresIn = Math.max(60, Number(json.expires_in) || 14400);
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token || null,
    expiresAt: now + expiresIn * 1000,
    accountId: json.account_id || null,
    scope: json.scope || '',
  };
}

/** Mint a fresh short-lived access token from a PKCE offline refresh token (no client_secret). */
export async function refreshAccessToken({ appKey, refreshToken }, { fetchFn = globalThis.fetch, now = Date.now() } = {}) {
  if (!refreshToken) {
    throw new DropboxError('auth', 'Dropbox session expired. Reconnect Dropbox to resume syncing.');
  }
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: String(appKey).trim(),
  });
  const res = await safeFetch(fetchFn, TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const { text, json } = await readErrorBody(res);
  if (!res.ok || !json || !json.access_token) {
    const summary = errorSummaryOf(json, text);
    if (res.status === 400 || res.status === 401) {
      throw new DropboxError('auth', 'Dropbox access expired or was revoked. Reconnect Dropbox to resume syncing.', { status: res.status, summary });
    }
    throw classifyApiError(res, json, text);
  }
  const expiresIn = Math.max(60, Number(json.expires_in) || 14400);
  return {
    accessToken: json.access_token,
    expiresAt: now + expiresIn * 1000,
  };
}

/** Revoke this device's access token (and its paired refresh token) on Dropbox. Best-effort. */
export async function revokeToken(accessToken, { fetchFn = globalThis.fetch } = {}) {
  if (!accessToken) return;
  try {
    await fetchFn(`${API_BASE}/auth/token/revoke`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    // Disconnecting locally still succeeds even when offline.
  }
}

/** Fetch display name and email of the connected Dropbox account, or null if unavailable. */
export async function getCurrentAccount(accessToken, { fetchFn = globalThis.fetch } = {}) {
  try {
    const res = await fetchFn(`${API_BASE}/users/get_current_account`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const name = (data && data.name && (data.name.display_name || data.name.familiar_name)) || '';
    const email = (data && data.email) || '';
    return {
      id: (data && data.account_id) || null,
      name: String(name).trim(),
      email: String(email).trim(),
    };
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------- Files API */

/** Read metadata (rev, size, server_modified) for the sync file, or null if not yet created. */
export async function getMetadata(accessToken, path = DEFAULT_FILE_PATH, { fetchFn = globalThis.fetch } = {}) {
  const res = await safeFetch(fetchFn, `${API_BASE}/files/get_metadata`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ path }),
  });
  const { text, json } = await readErrorBody(res);
  if (res.status === 409 && /path\/not_found/.test(errorSummaryOf(json, text))) return null;
  if (!res.ok || !json) throw classifyApiError(res, json, text);
  return {
    rev: json.rev || null,
    serverModified: json.server_modified || null,
    size: Number(json.size) || 0,
  };
}

/** Download the sync file and its metadata header, or null if not yet created. */
export async function downloadFile(accessToken, path = DEFAULT_FILE_PATH, { fetchFn = globalThis.fetch } = {}) {
  const res = await safeFetch(fetchFn, `${CONTENT_BASE}/files/download`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Dropbox-API-Arg': httpHeaderSafeJson({ path }),
    },
  });
  if (res.status === 409) {
    const { text, json } = await readErrorBody(res);
    if (/path\/not_found/.test(errorSummaryOf(json, text))) return null;
    throw classifyApiError(res, json, text);
  }
  if (!res.ok) {
    const { text, json } = await readErrorBody(res);
    throw classifyApiError(res, json, text);
  }
  const text = await res.text();
  let meta = {};
  try {
    const rawMeta = res.headers && typeof res.headers.get === 'function' ? res.headers.get('Dropbox-API-Result') : null;
    if (rawMeta) meta = JSON.parse(rawMeta);
  } catch { /* ignore malformed metadata header */ }
  return {
    text,
    meta: {
      rev: meta.rev || null,
      serverModified: meta.server_modified || null,
      size: Number(meta.size) || text.length,
    },
  };
}

/** Upload the sync file with optimistic revision checking so concurrent edits trigger a safe re-merge. */
export async function uploadFile(accessToken, path = DEFAULT_FILE_PATH, bodyText, { rev = null } = {}, { fetchFn = globalThis.fetch } = {}) {
  const arg = {
    path,
    mode: rev ? { '.tag': 'update', update: rev } : 'add',
    autorename: false,
    mute: true,
    strict_conflict: true,
  };
  const payload = new TextEncoder().encode(bodyText);
  const res = await safeFetch(fetchFn, `${CONTENT_BASE}/files/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/octet-stream',
      'Dropbox-API-Arg': httpHeaderSafeJson(arg),
    },
    body: payload,
  });
  const { text, json } = await readErrorBody(res);
  if (!res.ok || !json) throw classifyApiError(res, json, text);
  return {
    rev: json.rev || null,
    serverModified: json.server_modified || null,
    size: Number(json.size) || payload.byteLength,
  };
}

/* --------------------------------------------------------------- sync format & fingerprint */

function canonicalValue(v) {
  if (Array.isArray(v)) return v.map(canonicalValue);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = canonicalValue(v[k]);
    return out;
  }
  return v;
}

/**
 * Deterministic fingerprint of the syncable parts of a learner state.
 * Ignores device-local fields (theme, sound, voice, half-finished resume, flags)
 * and object key order, so local UI tweaks never trigger network traffic.
 */
export function syncFingerprint(state) {
  const packed = pack(state);
  if (Array.isArray(packed.p) && Array.isArray(packed.p[3])) {
    packed.p = packed.p.slice();
    packed.p[3] = [...packed.p[3]].sort();
  }
  return JSON.stringify(canonicalValue(packed));
}

/** Serialise learner state into the clean JSON file stored in Dropbox. */
export function encodeSyncDocument(state, { appName = 'Learntopia', now = Date.now() } = {}) {
  const clean = sanitize(state, now);
  return JSON.stringify({
    app: appName,
    format: SYNC_FORMAT,
    syncedAt: new Date(now).toISOString(),
    data: clean,
  }, null, 2);
}

/** Parse and sanitise the JSON file downloaded from Dropbox. Throws DropboxError('corrupt') on invalid data. */
export function decodeSyncDocument(text, now = Date.now()) {
  let parsed;
  try {
    parsed = JSON.parse(String(text || ''));
  } catch {
    throw new DropboxError('corrupt', 'The progress file in your Dropbox could not be read. Check or rename it in Dropbox and try again.');
  }
  const data = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!data || typeof data !== 'object' || !('xp' in data) || !data.lessons || typeof data.lessons !== 'object') {
    throw new DropboxError('corrupt', 'The file in your Dropbox is not a Learntopia progress file. Check or rename it in Dropbox and try again.');
  }
  return sanitize(migrate(data, now), now);
}

/* --------------------------------------------------------------- sync engine */

/**
 * Run one complete, conflict-safe two-way sync against Dropbox.
 *
 * - Refreshes expired access tokens automatically (and retries once on 401).
 * - Short-circuits with a tiny metadata check when nothing changed on either side.
 * - Downloads, merges with `mergeStates`, and uploads only when Dropbox is missing
 *   something from the merged state.
 * - Retries automatically on 409 revision conflicts so two devices never lose data.
 *
 * @returns {Promise<{
 *   outcome: 'noop'|'pulled'|'pushed'|'merged',
 *   state: object,
 *   summary: object|null,
 *   localChanged: boolean,
 *   remoteChanged: boolean,
 *   rev: string|null,
 *   fingerprint: string,
 *   session: object
 * }>}
 */
export async function syncWithDropbox({
  state,
  session,
  filePath = DEFAULT_FILE_PATH,
  appName = 'Learntopia',
  now = Date.now(),
  realNow = now,
  fetchFn = globalThis.fetch,
  onSessionUpdate = null,
  maxConflictRetries = 3,
}) {
  if (!session || !session.appKey || (!session.accessToken && !session.refreshToken)) {
    throw new DropboxError('auth', 'Dropbox is not connected on this device.');
  }

  let currentSession = { ...session };
  const updateSession = (patch) => {
    currentSession = { ...currentSession, ...patch };
    if (onSessionUpdate) onSessionUpdate(currentSession);
  };

  async function ensureToken(forceRefresh = false) {
    const expired = !currentSession.accessToken || !currentSession.expiresAt || realNow >= currentSession.expiresAt - TOKEN_REFRESH_MARGIN_MS;
    if (!forceRefresh && !expired) return currentSession.accessToken;
    const fresh = await refreshAccessToken(
      { appKey: currentSession.appKey, refreshToken: currentSession.refreshToken },
      { fetchFn, now: realNow },
    );
    updateSession({ accessToken: fresh.accessToken, expiresAt: fresh.expiresAt });
    return currentSession.accessToken;
  }

  async function withAuth(fn) {
    let token = await ensureToken(false);
    try {
      return await fn(token);
    } catch (err) {
      if (err instanceof DropboxError && err.kind === 'auth' && err.status === 401 && currentSession.refreshToken) {
        token = await ensureToken(true);
        return await fn(token);
      }
      throw err;
    }
  }

  const localFp = syncFingerprint(state);

  // Fast path: if local syncable state has not changed since the last sync,
  // check metadata only — if the remote rev matches, avoid downloading the file.
  if (currentSession.lastRev && currentSession.lastFingerprint === localFp) {
    const meta = await withAuth((token) => getMetadata(token, filePath, { fetchFn }));
    if (meta && meta.rev && meta.rev === currentSession.lastRev) {
      return {
        outcome: 'noop',
        state,
        summary: null,
        localChanged: false,
        remoteChanged: false,
        rev: meta.rev,
        fingerprint: localFp,
        session: currentSession,
      };
    }
  }

  for (let attempt = 0; attempt <= maxConflictRetries; attempt++) {
    const downloaded = await withAuth((token) => downloadFile(token, filePath, { fetchFn }));

    // Case 1: no file in Dropbox yet.
    if (!downloaded) {
      if (describe(state).empty && !state.profile.onboarded) {
        return {
          outcome: 'noop',
          state,
          summary: null,
          localChanged: false,
          remoteChanged: false,
          rev: null,
          fingerprint: localFp,
          session: currentSession,
        };
      }
      const body = encodeSyncDocument(state, { appName, now });
      try {
        const uploaded = await withAuth((token) => uploadFile(token, filePath, body, { rev: null }, { fetchFn }));
        return {
          outcome: 'pushed',
          state,
          summary: null,
          localChanged: false,
          remoteChanged: true,
          rev: uploaded.rev,
          fingerprint: localFp,
          session: currentSession,
        };
      } catch (err) {
        if (err instanceof DropboxError && err.kind === 'conflict' && attempt < maxConflictRetries) continue;
        throw err;
      }
    }

    // Case 2: file exists in Dropbox — decode, merge locally, and push only if Dropbox is behind.
    const remoteState = decodeSyncDocument(downloaded.text, now);
    const localMerge = mergeStates(state, remoteState, now);
    const remoteMerge = mergeStates(remoteState, localMerge.state, now);
    const finalFp = syncFingerprint(localMerge.state);

    if (!remoteMerge.summary.changed) {
      return {
        outcome: localMerge.summary.changed ? 'pulled' : 'noop',
        state: localMerge.state,
        summary: localMerge.summary,
        localChanged: localMerge.summary.changed,
        remoteChanged: false,
        rev: downloaded.meta.rev,
        fingerprint: finalFp,
        session: currentSession,
      };
    }

    const body = encodeSyncDocument(localMerge.state, { appName, now });
    try {
      const uploaded = await withAuth((token) => uploadFile(token, filePath, body, { rev: downloaded.meta.rev }, { fetchFn }));
      return {
        outcome: localMerge.summary.changed ? 'merged' : 'pushed',
        state: localMerge.state,
        summary: localMerge.summary,
        localChanged: localMerge.summary.changed,
        remoteChanged: true,
        rev: uploaded.rev,
        fingerprint: finalFp,
        session: currentSession,
      };
    } catch (err) {
      if (err instanceof DropboxError && err.kind === 'conflict' && attempt < maxConflictRetries) continue;
      throw err;
    }
  }

  throw new DropboxError('conflict', 'Another device updated Dropbox at the same time. Sync will try again in a moment.');
}
