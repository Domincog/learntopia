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
