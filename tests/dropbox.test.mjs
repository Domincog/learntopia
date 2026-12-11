import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultState } from '../src/core/store.js';
import * as P from '../src/core/progress.js';
import { DAY_MS } from '../src/core/dates.js';
import { setCoursePaused, removeCourse } from '../src/core/rotation.js';
import { preloadList } from '../tools/preload-list.mjs';
import { config } from '../src/config.js';
import { syncIndicator } from '../src/ui/shell.js';
import {
  DropboxError,
  httpHeaderSafeJson,
  isValidAppKey,
  resolveRedirectUri,
  createPkcePair,
  buildAuthUrl,
  exchangeCode,
  refreshAccessToken,
  revokeToken,
  getCurrentAccount,
  syncFingerprint,
  encodeSyncDocument,
  decodeSyncDocument,
  syncWithDropbox,
} from '../src/core/dropbox-api.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const T0 = new Date(2026, 2, 2, 10, 0, 0).getTime();
const day = (n) => T0 + n * DAY_MS;
const NOW = day(30);

test('Dropbox header stays hidden until connected and reserves the check for synced progress', () => {
  const status = { connected: true, state: 'idle', auto: true, lastSync: NOW - 300000 };
  assert.equal(syncIndicator(null), null);
  assert.equal(syncIndicator({ ...status, connected: false }), null);
  assert.equal(syncIndicator({ ...status, lastSync: null }).icon, null);
  assert.deepEqual(syncIndicator(status, NOW), { icon: 'check', label: 'Dropbox · synced 5m ago' });
  assert.deepEqual(syncIndicator({ ...status, dirty: true }), { icon: 'clock', label: 'Dropbox · sync pending' });
});

test('Dropbox header prioritizes active sync and problems over manual mode or pending changes', () => {
  const status = { connected: true, auto: false, dirty: true, lastSync: NOW };
  for (const [state, icon, label] of [
    ['idle', 'pause', /auto-sync off/],
    ['syncing', 'refresh', /Syncing/],
    ['offline', 'offline', /offline/],
    ['error', 'alert', /sync paused/],
    ['auth_required', 'alert', /reconnect/],
  ]) {
    const indicator = syncIndicator({ ...status, state });
    assert.equal(indicator.icon, icon);
    assert.match(indicator.label, label);
  }
});

function study(state, at, courseId, lessonId, steps = ['a', 'b']) {
  P.addActivity(state, at, { xp: 20, lessons: 1, answered: steps.length, correct: steps.length });
  P.finishLesson(state, at, {
    courseId, lessonId, accuracy: 0.9,
    stepResults: steps.map((id) => ({ id, review: true, correct: true, attempts: 1, hints: 0, revealed: false })),
  });
}

function device(name, sessions) {
  const state = defaultState(T0);
  state.profile.name = name;
  state.profile.onboarded = true;
  for (const [n, course, lesson] of sessions) study(state, day(n), course, lesson);
  return state;
}

/** Tiny in-memory Dropbox API v2 mock for testing real protocol sequences. */
function createMockDropbox({ initialText = null, initialRev = 'rev1', validToken = 'tok-1', refreshToken = 'ref-1', appKey = 'testappkey12345' } = {}) {
  let fileText = initialText;
  let fileRev = initialText != null ? initialRev : null;
  let revCounter = 1;
  let activeToken = validToken;
  let revoked = false;
  let conflictOnce = null; // optional () => string injects a concurrent write right before upload
  const calls = [];

  const jsonRes = (status, body, extraHeaders = {}) => new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });

  const fetchFn = async (url, init = {}) => {
    const method = init.method || 'GET';
    const headers = new Headers(init.headers || {});
    calls.push({ url, method, arg: headers.get('Dropbox-API-Arg') });

    if (url === 'https://api.dropboxapi.com/oauth2/token') {
      const form = new URLSearchParams(String(init.body || ''));
      assert.equal(form.get('client_secret'), null, 'PKCE client must never send a client_secret');
      if (form.get('client_id') !== appKey) {
        return jsonRes(400, { error: 'invalid_client', error_description: 'unknown app key' });
      }
      if (form.get('grant_type') === 'authorization_code') {
        if (form.get('code') !== 'good-code') {
          return jsonRes(400, { error: 'invalid_grant', error_description: 'code has expired' });
        }
        return jsonRes(200, {
          access_token: activeToken,
          refresh_token: refreshToken,
          expires_in: 14400,
          token_type: 'bearer',
          account_id: 'dbid:AAA111',
          scope: 'account_info.read files.metadata.read files.content.read files.content.write',
        });
      }
      if (form.get('grant_type') === 'refresh_token') {
        if (revoked || form.get('refresh_token') !== refreshToken) {
          return jsonRes(400, { error: 'invalid_grant', error_description: 'refresh token is invalid or revoked' });
        }
        activeToken = `tok-fresh-${++revCounter}`;
        return jsonRes(200, { access_token: activeToken, expires_in: 14400, token_type: 'bearer' });
      }
      return jsonRes(400, { error: 'unsupported_grant_type' });
    }

    const auth = headers.get('Authorization');
    if (revoked || auth !== `Bearer ${activeToken}`) {
      return jsonRes(401, { error_summary: 'expired_access_token/' });
    }

    if (url === 'https://api.dropboxapi.com/2/auth/token/revoke') {
      revoked = true;
      return new Response('', { status: 200 });
    }

    if (url === 'https://api.dropboxapi.com/2/users/get_current_account') {
      return jsonRes(200, {
        account_id: 'dbid:AAA111',
        email: 'ada@example.com',
        name: { display_name: 'Ada Lovelace', familiar_name: 'Ada' },
      });
    }

    if (url === 'https://api.dropboxapi.com/2/files/get_metadata') {
      if (fileText == null) return jsonRes(409, { error_summary: 'path/not_found/...' });
      return jsonRes(200, { '.tag': 'file', rev: fileRev, size: fileText.length, server_modified: '2026-04-01T10:00:00Z' });
    }

    if (url === 'https://content.dropboxapi.com/2/files/download') {
      if (fileText == null) return jsonRes(409, { error_summary: 'path/not_found/...' });
      return new Response(fileText, {
        status: 200,
        headers: {
          'Dropbox-API-Result': JSON.stringify({ rev: fileRev, size: fileText.length, server_modified: '2026-04-01T10:00:00Z' }),
        },
      });
    }

    if (url === 'https://content.dropboxapi.com/2/files/upload') {
      const arg = JSON.parse(headers.get('Dropbox-API-Arg'));
      assert.equal(arg.autorename, false);
      assert.equal(arg.mute, true);
      assert.equal(arg.strict_conflict, true);

      if (conflictOnce) {
        const concurrent = conflictOnce();
        conflictOnce = null;
        fileText = concurrent;
        fileRev = `rev${++revCounter}`;
      }

      if (arg.mode === 'add' && fileText != null) {
        return jsonRes(409, { error_summary: 'path/conflict/file/...' });
      }
      if (typeof arg.mode === 'object' && arg.mode['.tag'] === 'update' && arg.mode.update !== fileRev) {
        return jsonRes(409, { error_summary: 'path/conflict/file/...' });
      }
      const bytes = init.body instanceof Uint8Array ? init.body : new TextEncoder().encode(String(init.body || ''));
      fileText = new TextDecoder().decode(bytes);
      fileRev = `rev${++revCounter}`;
      return jsonRes(200, { rev: fileRev, size: bytes.byteLength, server_modified: '2026-04-01T10:05:00Z' });
    }

    throw new Error(`Unexpected URL in mock: ${url}`);
  };

  return {
    fetchFn,
    calls,
    get fileText() { return fileText; },
    get fileRev() { return fileRev; },
    get activeToken() { return activeToken; },
    setFile(text, rev) { fileText = text; fileRev = rev; },
    expireToken() { activeToken = 'tok-expired-on-server'; },
    revoke() { revoked = true; },
    injectConflictOnce(fn) { conflictOnce = fn; },
  };
}

test('PKCE pair produces RFC 7636 verifier and matching S256 challenge', async () => {
  const { verifier, challenge, state } = await createPkcePair();
  assert.match(verifier, /^[A-Za-z0-9_-]{64}$/);
  assert.match(state, /^[A-Za-z0-9_-]{32}$/);
  const expected = createHash('sha256').update(verifier).digest('base64url');
  assert.equal(challenge, expected);
});

test('buildAuthUrl builds both redirect and Joplin-style code-paste URLs', () => {
  const withRedirect = new URL(buildAuthUrl({
    appKey: 'abc12345xyz',
    challenge: 'chal-123',
    state: 'st-456',
    redirectUri: 'https://learntopia.org/',
  }));
  assert.equal(withRedirect.origin + withRedirect.pathname, 'https://www.dropbox.com/oauth2/authorize');
  assert.equal(withRedirect.searchParams.get('client_id'), 'abc12345xyz');
  assert.equal(withRedirect.searchParams.get('response_type'), 'code');
  assert.equal(withRedirect.searchParams.get('token_access_type'), 'offline');
  assert.equal(withRedirect.searchParams.get('code_challenge'), 'chal-123');
  assert.equal(withRedirect.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(withRedirect.searchParams.get('redirect_uri'), 'https://learntopia.org/');
  assert.equal(withRedirect.searchParams.get('state'), 'st-456');

  const codeOnly = new URL(buildAuthUrl({ appKey: 'abc12345xyz', challenge: 'chal-123', state: 'st-456', redirectUri: null }));
  assert.equal(codeOnly.searchParams.get('redirect_uri'), null);
  assert.equal(codeOnly.searchParams.get('state'), null);
  assert.equal(codeOnly.searchParams.get('token_access_type'), 'offline');
});

test('resolveRedirectUri matches exact registered origins and falls back to code flow for forks and standalone PWAs', () => {
  const allowed = ['https://learntopia.org/', 'http://localhost:8080/'];
  assert.equal(resolveRedirectUri(allowed, 'https://learntopia.org/#/sync'), 'https://learntopia.org/');
  assert.equal(resolveRedirectUri(allowed, 'http://localhost:8080/?foo=1#/sync'), 'http://localhost:8080/');
  assert.equal(resolveRedirectUri(allowed, 'https://learntopia.org/#/sync', { standalone: true }), null);
  assert.equal(resolveRedirectUri(allowed, 'https://preview.learntopia.pages.dev/#/sync'), null);
  assert.equal(resolveRedirectUri(allowed, 'http://localhost:3000/#/sync'), null);
});

test('httpHeaderSafeJson escapes non-ASCII characters and isValidAppKey checks format', () => {
  assert.equal(httpHeaderSafeJson({ path: '/café.json' }), '{"path":"/caf\\u00e9.json"}');
  assert.equal(httpHeaderSafeJson({ path: '/learntopia-progress.json' }), '{"path":"/learntopia-progress.json"}');
  assert.equal(isValidAppKey('a1b2c3d4e5f6g7h'), true);
  assert.equal(isValidAppKey(''), false);
  assert.equal(isValidAppKey('short'), false);
  assert.equal(isValidAppKey('has space inside'), false);
});

test('OAuth code exchange, token refresh, account lookup and revoke work without a client secret', async () => {
  const mock = createMockDropbox();
  const tokens = await exchangeCode(
    { appKey: 'testappkey12345', code: 'good-code', verifier: 'v'.repeat(64), redirectUri: 'https://learntopia.org/' },
    { fetchFn: mock.fetchFn, now: NOW },
  );
  assert.equal(tokens.accessToken, 'tok-1');
  assert.equal(tokens.refreshToken, 'ref-1');
  assert.equal(tokens.expiresAt, NOW + 14400 * 1000);

  const account = await getCurrentAccount(tokens.accessToken, { fetchFn: mock.fetchFn });
  assert.deepEqual(account, { id: 'dbid:AAA111', name: 'Ada Lovelace', email: 'ada@example.com' });

  await assert.rejects(
    exchangeCode({ appKey: 'testappkey12345', code: 'wrong-code', verifier: 'v'.repeat(64) }, { fetchFn: mock.fetchFn, now: NOW }),
    (err) => err instanceof DropboxError && err.kind === 'code',
  );

  const refreshed = await refreshAccessToken(
    { appKey: 'testappkey12345', refreshToken: 'ref-1' },
    { fetchFn: mock.fetchFn, now: NOW + 15000 * 1000 },
  );
  assert.match(refreshed.accessToken, /^tok-fresh-/);

  await revokeToken(refreshed.accessToken, { fetchFn: mock.fetchFn });
  await assert.rejects(
    refreshAccessToken({ appKey: 'testappkey12345', refreshToken: 'ref-1' }, { fetchFn: mock.fetchFn, now: NOW }),
    (err) => err instanceof DropboxError && err.kind === 'auth',
  );
});

test('syncFingerprint ignores device-local settings and key ordering, but detects real progress changes', () => {
  const a = device('Ada', [[0, 'algebra', 'variables'], [1, 'logic', 'and-or']]);
  a.profile.interests = ['math', 'logic'];
  const b = JSON.parse(JSON.stringify(a));
  b.settings.theme = 'dark';
  b.settings.sound = false;
  b.settings.fontScale = 1.3;
  b.settings.speechVoice = 'Some Voice';
  b.flags.seenTour = true;
  b.profile.interests = ['logic', 'math'];
  P.saveResume(b, 'geometry', 'angles', { pos: 3, at: day(2), results: [] });

  assert.equal(syncFingerprint(a), syncFingerprint(b));

  // Real progress, course pause, or course removal changes the fingerprint.
  const c = JSON.parse(JSON.stringify(a));
  study(c, day(2), 'geometry', 'angles');
  assert.notEqual(syncFingerprint(a), syncFingerprint(c));

  const d = JSON.parse(JSON.stringify(a));
  setCoursePaused(d, 'algebra', true, day(3));
  assert.notEqual(syncFingerprint(a), syncFingerprint(d));

  const e = JSON.parse(JSON.stringify(d));
  removeCourse(e, 'algebra', day(4));
  assert.notEqual(syncFingerprint(d), syncFingerprint(e));
});

test('encodeSyncDocument and decodeSyncDocument round-trip cleanly and reject corrupt files', () => {
  const a = device('Ada', [[0, 'algebra', 'variables']]);
  a.settings.theme = 'dark';
  a.flags.lastSync = NOW;
  const doc = encodeSyncDocument(a, { now: NOW });
  const parsed = JSON.parse(doc);
  assert.equal(parsed.format, 'learntopia-sync-v1');
  assert.equal(parsed.data.settings.theme, defaultState(NOW).settings.theme, 'device-local theme is not uploaded');
  assert.deepEqual(parsed.data.flags, {}, 'device-local flags are not uploaded');

  const decoded = decodeSyncDocument(doc, NOW);
  assert.deepEqual(decoded.lessons, a.lessons);
  assert.equal(decoded.xp, a.xp);

  assert.throws(() => decodeSyncDocument('{not json', NOW), (e) => e instanceof DropboxError && e.kind === 'corrupt');
  assert.throws(() => decodeSyncDocument('{"hello":"world"}', NOW), (e) => e instanceof DropboxError && e.kind === 'corrupt');
});

test('syncWithDropbox handles empty first sync, push, metadata no-op fast path, pull to new device and two-way merge', async () => {
  const mock = createMockDropbox();
  const baseSession = { appKey: 'testappkey12345', accessToken: 'tok-1', refreshToken: 'ref-1', expiresAt: NOW + 3600 * 1000 };

  // 1. Empty, un-onboarded device with no remote file does not create a blank file.
  const empty = defaultState(NOW);
  const r0 = await syncWithDropbox({ state: empty, session: baseSession, now: NOW, fetchFn: mock.fetchFn });
  assert.equal(r0.outcome, 'noop');
  assert.equal(mock.fileText, null);

  // 2. Laptop with progress pushes initial file to Dropbox.
  const laptop = device('Ada', [[0, 'algebra', 'variables'], [1, 'algebra', 'equations']]);
  const r1 = await syncWithDropbox({ state: laptop, session: baseSession, now: NOW, fetchFn: mock.fetchFn });
  assert.equal(r1.outcome, 'pushed');
  assert.equal(r1.remoteChanged, true);
  assert.equal(r1.localChanged, false);
  assert.ok(r1.rev);
  assert.ok(mock.fileText);

  // 3. Re-syncing laptop with no changes uses the metadata-only fast path (zero download/upload).
  mock.calls.length = 0;
  const laptopSession = { ...baseSession, lastRev: r1.rev, lastFingerprint: r1.fingerprint };
  const r2 = await syncWithDropbox({ state: laptop, session: laptopSession, now: NOW + 5000, fetchFn: mock.fetchFn });
  assert.equal(r2.outcome, 'noop');
  assert.deepEqual(mock.calls.map((c) => c.url), ['https://api.dropboxapi.com/2/files/get_metadata']);

  // 4. Fresh phone connects and pulls everything from Dropbox without re-uploading.
  mock.calls.length = 0;
  const phone = defaultState(NOW + 10000);
  const r3 = await syncWithDropbox({ state: phone, session: baseSession, now: NOW + 10000, fetchFn: mock.fetchFn });
  assert.equal(r3.outcome, 'pulled');
  assert.equal(r3.localChanged, true);
  assert.equal(r3.remoteChanged, false);
  assert.equal(r3.state.profile.name, 'Ada');
  assert.equal(r3.state.profile.onboarded, true);
  assert.equal(Object.keys(r3.state.lessons).length, 2);
  assert.ok(!mock.calls.some((c) => c.url.includes('files/upload')), 'pull-only sync does not re-upload');

  // 5. Both laptop and phone study different lessons offline, then sync -> lossless two-way merge.
  const phoneState = r3.state;
  study(laptop, day(5), 'logic', 'and-or');
  study(phoneState, day(6), 'geometry', 'angles');

  const r4 = await syncWithDropbox({ state: laptop, session: laptopSession, now: day(7), fetchFn: mock.fetchFn });
  assert.equal(r4.outcome, 'pushed');

  const phoneSession = { ...baseSession, lastRev: r3.rev, lastFingerprint: r3.fingerprint };
  const r5 = await syncWithDropbox({ state: phoneState, session: phoneSession, now: day(7), fetchFn: mock.fetchFn });
  assert.equal(r5.outcome, 'merged');
  assert.equal(r5.localChanged, true);
  assert.equal(r5.remoteChanged, true);
  assert.deepEqual(Object.keys(r5.state.lessons).sort(), ['algebra/equations', 'algebra/variables', 'geometry/angles', 'logic/and-or']);

  // Laptop pulls phone's lesson next and converges with zero upload.
  const r6 = await syncWithDropbox({ state: r4.state, session: { ...laptopSession, lastRev: r4.rev, lastFingerprint: r4.fingerprint }, now: day(7), fetchFn: mock.fetchFn });
  assert.equal(r6.outcome, 'pulled');
  assert.equal(r6.remoteChanged, false);
  assert.deepEqual(Object.keys(r6.state.lessons).sort(), ['algebra/equations', 'algebra/variables', 'geometry/angles', 'logic/and-or']);
});

test('syncWithDropbox automatically re-downloads and re-merges on 409 revision conflict', async () => {
  const base = device('Ada', [[0, 'algebra', 'variables']]);
  const mock = createMockDropbox({ initialText: encodeSyncDocument(base, { now: NOW }), initialRev: 'rev1' });
  const session = { appKey: 'testappkey12345', accessToken: 'tok-1', refreshToken: 'ref-1', expiresAt: NOW + 3600 * 1000 };

  const phone = JSON.parse(JSON.stringify(base));
  study(phone, day(3), 'logic', 'and-or');

  // Simulate laptop uploading another lesson right after phone downloaded rev1, before phone's upload lands.
  const laptopConcurrent = JSON.parse(JSON.stringify(base));
  study(laptopConcurrent, day(4), 'geometry', 'angles');
  mock.injectConflictOnce(() => encodeSyncDocument(laptopConcurrent, { now: NOW }));

  const res = await syncWithDropbox({ state: phone, session, now: NOW, fetchFn: mock.fetchFn });
  assert.equal(res.outcome, 'merged');
  assert.deepEqual(Object.keys(res.state.lessons).sort(), ['algebra/variables', 'geometry/angles', 'logic/and-or']);
  const stored = decodeSyncDocument(mock.fileText, NOW);
  assert.deepEqual(Object.keys(stored.lessons).sort(), ['algebra/variables', 'geometry/angles', 'logic/and-or']);
});

test('syncWithDropbox refreshes expired tokens automatically and handles 401 retry', async () => {
  const base = device('Ada', [[0, 'algebra', 'variables']]);
  const mock = createMockDropbox({ initialText: encodeSyncDocument(base, { now: NOW }), initialRev: 'rev1' });
  // Simulate server rejecting the cached token early (even before local expiresAt).
  mock.expireToken();

  let updatedSession = null;
  const session = { appKey: 'testappkey12345', accessToken: 'tok-1', refreshToken: 'ref-1', expiresAt: NOW + 3600 * 1000 };
  const res = await syncWithDropbox({
    state: defaultState(NOW),
    session,
    now: NOW,
    fetchFn: mock.fetchFn,
    onSessionUpdate: (s) => { updatedSession = s; },
  });
  assert.equal(res.outcome, 'pulled');
  assert.ok(updatedSession && updatedSession.accessToken.startsWith('tok-fresh-'));
});

test('syncWithDropbox refuses to overwrite a corrupt file in Dropbox and reports offline / rate-limit errors cleanly', async () => {
  const mock = createMockDropbox({ initialText: 'not valid json {{{', initialRev: 'rev1' });
  const session = { appKey: 'testappkey12345', accessToken: 'tok-1', refreshToken: 'ref-1', expiresAt: NOW + 3600 * 1000 };
  await assert.rejects(
    syncWithDropbox({ state: device('Ada', [[0, 'algebra', 'variables']]), session, now: NOW, fetchFn: mock.fetchFn }),
    (err) => err instanceof DropboxError && err.kind === 'corrupt',
  );
  assert.equal(mock.fileText, 'not valid json {{{', 'corrupt remote file is never overwritten');

  const offlineFetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(
    syncWithDropbox({ state: device('Ada', [[0, 'algebra', 'variables']]), session, now: NOW, fetchFn: offlineFetch }),
    (err) => err instanceof DropboxError && err.kind === 'offline',
  );

  const rateLimitFetch = async () => new Response(JSON.stringify({ error_summary: 'too_many_requests' }), {
    status: 429,
    headers: { 'Retry-After': '45' },
  });
  await assert.rejects(
    syncWithDropbox({ state: device('Ada', [[0, 'algebra', 'variables']]), session, now: NOW, fetchFn: rateLimitFetch }),
    (err) => err instanceof DropboxError && err.kind === 'rate_limit' && err.retryAfter === 45,
  );
});

test('_headers CSP allows only Dropbox API origins in connect-src and Dropbox modules stay lazily loaded', () => {
  const headers = readFileSync(join(root, '_headers'), 'utf8');
  const cspLine = headers.split('\n').find((line) => line.includes('Content-Security-Policy:')) || '';
  assert.match(cspLine, /default-src 'self'/);
  assert.match(cspLine, /script-src 'self'/);
  assert.match(cspLine, /connect-src 'self' https:\/\/api\.dropboxapi\.com https:\/\/content\.dropboxapi\.com;/);
  assert.match(cspLine, /object-src 'none'/);
  assert.match(cspLine, /frame-ancestors 'none'/);

  const preloaded = preloadList(root);
  assert.ok(!preloaded.includes('src/core/dropbox-api.js'), 'dropbox-api.js is not preloaded for visitors who do not use Dropbox');
  assert.ok(!preloaded.includes('src/core/dropbox-sync.js'), 'dropbox-sync.js is not preloaded for visitors who do not use Dropbox');

  assert.ok(isValidAppKey(config.dropbox.appKey), 'config.dropbox.appKey is a valid public Dropbox App Key');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(config.version, pkg.version, 'config.version matches package.json');
});
