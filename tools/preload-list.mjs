/**
 * Which modules does the first screen need?
 *
 * The app is plain ES modules with no bundler, so a browser would otherwise
 * find them one level of imports at a time: app.js, then what it imports,
 * then the 38 course outlines, then the first view, then what that imports…
 * Listing them in index.html as <link rel="modulepreload"> lets it fetch all
 * of them at once. This file works the list out from the source, and
 * gen-precache.mjs writes it into index.html (tests/preload.test.mjs fails
 * when the two drift apart).
 *
 * Only static imports count. A dynamic import() marks something that is
 * wanted later (a lesson, a widget, another page) and is left alone, except
 * for the entry points named below.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';

/** The app itself, and the two pages a visit can start on: the welcome page (new visitors) and Home. */
export const ENTRY_POINTS = ['src/app.js', 'src/views/welcome.js', 'src/views/home.js'];

export const PRELOAD_START = '<!-- preload:start -->';
export const PRELOAD_END = '<!-- preload:end -->';

const IMPORT = /(?:^|[;\n])\s*(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]|(?:^|[;\n])\s*import\s*['"]([^'"]+)['"]/g;

function staticImports(root, file) {
  const src = readFileSync(join(root, file), 'utf8');
  const out = [];
  for (const m of src.matchAll(IMPORT)) {
    const spec = m[1] || m[2];
    if (!spec.startsWith('.')) continue;
    const target = posix.normalize(posix.join(dirname(file).split('\\').join('/'), spec));
    if (existsSync(join(root, target))) out.push(target);
  }
  return out;
}

/** Every module reachable through static imports from the entry points, nearest first. */
export function preloadList(root) {
  const seen = new Set();
  const queue = [...ENTRY_POINTS];
  const out = [];
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    out.push(file);
    queue.push(...staticImports(root, file));
  }
  return out;
}

/** The block written into index.html, markers included. */
export function preloadBlock(root) {
  return [PRELOAD_START, ...preloadList(root).map((f) => `  <link rel="modulepreload" href="${f}">`), `  ${PRELOAD_END}`].join('\n');
}
