/**
 * index.html lists every module the first screen needs as
 * <link rel="modulepreload">, so a browser fetches them together. The list is
 * generated (node tools/gen-precache.mjs); this test fails when it is stale,
 * for example after a course was added or an import changed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preloadList, preloadBlock, PRELOAD_START, PRELOAD_END } from '../tools/preload-list.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

test('index.html preloads exactly the modules the first screen needs', () => {
  const a = html.indexOf(PRELOAD_START);
  const b = html.indexOf(PRELOAD_END);
  assert.ok(a > 0 && b > a, 'index.html has the two preload markers');
  assert.equal(html.slice(a, b + PRELOAD_END.length), preloadBlock(root), 'the preload list is stale: run "node tools/gen-precache.mjs"');
});

test('the preload list holds the app, every course outline and both landing pages', () => {
  const list = preloadList(root);
  for (const f of ['src/app.js', 'src/views/welcome.js', 'src/views/home.js', 'content/index.js', 'src/ui/icons.js']) assert.ok(list.includes(f), `${f} is preloaded`);
  const courses = [...readFileSync(join(root, 'content/index.js'), 'utf8').matchAll(/from '\.\/(courses\/[^']+\/course\.js)'/g)].map((m) => `content/${m[1]}`);
  assert.ok(courses.length > 30, 'the catalog imports the course outlines');
  for (const f of courses) assert.ok(list.includes(f), `${f} is preloaded`);
  for (const f of list) assert.ok(existsSync(join(root, f)), `${f} exists`);
  assert.equal(new Set(list).size, list.length, 'no module is listed twice');
  // nothing that is only wanted later: no lesson content, no widgets, no player
  for (const f of list) assert.ok(!/^content\/courses\/[^/]+\/lessons\//.test(f) && !f.startsWith('src/widgets/') && !f.startsWith('src/player/types/'), `${f} belongs to a later screen`);
});

test('sw.js stays in sync with precache.json and revalidates network-first requests', () => {
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const precache = JSON.parse(readFileSync(join(root, 'precache.json'), 'utf8'));
  const m = sw.match(/const PRECACHE_VERSION = '([^']+)';/);
  assert.ok(m, 'sw.js defines PRECACHE_VERSION');
  assert.equal(m[1], precache.version, 'sw.js PRECACHE_VERSION is stale: run "node tools/gen-precache.mjs"');
  assert.match(sw, /cache:\s*'no-cache'/, 'networkFirst revalidates with cache: no-cache');
});

test('_headers sets no-cache on mutable app files without overlapping immutable asset rules', () => {
  const headers = readFileSync(join(root, '_headers'), 'utf8');
  for (const path of ['/', '/index.html', '/sw.js', '/precache.json', '/src/*', '/assets/css/*', '/content/courses/*']) {
    const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(headers, new RegExp(`^${escaped}\\n\\s+Cache-Control: no-cache$`, 'm'), `_headers sets no-cache for ${path}`);
  }
  assert.doesNotMatch(headers, /^\/\*\n(?:[ \t]+.*\n)*[ \t]+Cache-Control:/m, 'wildcard /* does not set Cache-Control (would collide with /assets/fonts/* and /vendor/*)');
});
