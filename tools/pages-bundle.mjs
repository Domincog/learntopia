#!/usr/bin/env node
/**
 * Builds the bundle for Cloudflare Pages "Upload assets" (drag and drop).
 *
 * That route accepts at most 1,000 files, and the site as it stands in the
 * repository has more, because every lesson is its own file. This tool makes a
 * copy of the site in which the lessons of each course are packed into one
 * file, and zips it. Nothing else changes: the same pages, the same lessons,
 * the same pictures, the same offline behaviour.
 *
 *   node tools/pages-bundle.mjs                 # dist/pages/ and dist/learntopia-<version>-cloudflare-pages.zip
 *   node tools/pages-bundle.mjs --out <dir>     # another folder for both
 *
 * What it does:
 *   1. copies the files a visitor's browser can ask for (no tests, tools or docs)
 *   2. for every course, writes content/courses/<id>/lessons.js, which holds
 *      all of that course's lessons and helpers, and removes the single files
 *   3. changes the one line in src/core/content.js that loads a lesson
 *   4. regenerates precache.json for the copy
 *   5. checks the copy: every import and every precached file exists, the file
 *      count is within the limit, no file is over 25 MiB
 *   6. writes the zip, with the site at the top level of the archive
 *
 * Git and Wrangler deployments do not need any of this: they take the
 * repository as it is (see "Deploy to Cloudflare Pages" in the README).
 *
 * Needs esbuild for step 2:  npm install --no-save esbuild
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { deflateRawSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : null; };

const MAX_FILES = 1000;                 // Cloudflare Pages, drag and drop
const MAX_BYTES = 25 * 1024 * 1024;     // Cloudflare Pages, any one file

const FILES = ['index.html', '404.html', '_headers', 'manifest.webmanifest', 'precache.json', 'robots.txt', 'sitemap.xml', 'sw.js',
  'LICENSE', 'LICENSE-CONTENT.md', 'THIRD-PARTY-NOTICES.md'];
const DIRS = ['assets', 'content', 'src', 'vendor'];
// read by tools/fetch-image.mjs only, never by the site
const LEFT_OUT = [/^content\/media\/[^/]+\/manifest\.json$/];

let esbuild;
try {
  esbuild = createRequire(import.meta.url)('esbuild');
} catch {
  console.error('esbuild is not installed.\n  npm install --no-save esbuild');
  process.exit(1);
}

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const outRoot = resolve(opt('out') || join(root, 'dist'));
const site = join(outRoot, 'pages');
const zipFile = join(outRoot, `learntopia-${version}-cloudflare-pages.zip`);
const posix = (p) => p.split(sep).join('/');
const fail = (message) => { console.error(`\n✖ ${message}`); process.exit(1); };

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out); else out.push(full);
  }
  return out;
}

/* ---- 1. copy the site ---- */
rmSync(site, { recursive: true, force: true });
mkdirSync(site, { recursive: true });
for (const name of FILES) cpSync(join(root, name), join(site, name));
for (const dir of DIRS) {
  for (const file of walk(join(root, dir))) {
    const rel = posix(relative(root, file));
    if (LEFT_OUT.some((re) => re.test(rel))) continue;
    mkdirSync(dirname(join(site, rel)), { recursive: true });
    cpSync(file, join(site, rel));
  }
}

/* ---- 2. one file of lessons per course ---- */
// Anything a lesson imports from outside its own course (the kit, a widget's helpers, the list of
// pictures) stays a separate module, so that the app and the lessons share one copy of it.
const outsideTheCourse = (courseDir) => ({
  name: 'outside-the-course',
  setup(build) {
    build.onResolve({ filter: /^\.\.?\// }, (found) => {
      if (found.kind === 'entry-point') return null;
      const target = resolve(found.resolveDir, found.path);
      if (target.startsWith(courseDir + sep)) return null;
      const rel = posix(relative(courseDir, target));
      return { path: rel.startsWith('.') ? rel : `./${rel}`, external: true };
    });
  },
});

const { courses } = await import(pathToFileURL(join(root, 'content/index.js')).href);
let packed = 0;
for (const course of courses) {
  const courseDir = join(site, 'content/courses', course.id);
  const ids = course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => lesson.id));
  const onDisk = readdirSync(join(courseDir, 'lessons')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
  if (onDisk.join() !== [...ids].sort().join()) fail(`${course.id}: the lesson files do not match the lessons listed in course.js`);
  const entry = join(courseDir, '__lessons-entry.js');
  writeFileSync(entry, `${ids.map((id, i) => `import l${i} from './lessons/${id}.js';`).join('\n')}\nexport default { ${ids.map((id, i) => `${JSON.stringify(id)}: l${i}`).join(', ')} };\n`);
  const result = await esbuild.build({
    entryPoints: [entry],
    outfile: join(courseDir, 'lessons.js'),
    bundle: true,
    format: 'esm',
    charset: 'utf8',
    legalComments: 'inline',
    metafile: true,
    logLevel: 'warning',
    plugins: [outsideTheCourse(courseDir)],
    banner: { js: `/* Learntopia: the lessons of "${course.title}", packed into one file for hosting.\n   The readable source of every lesson: https://github.com/Domincog/learntopia/tree/main/content/courses/${course.id}\n   Lessons are licensed CC BY-SA 4.0 (see LICENSE-CONTENT.md). */` },
  });
  if (result.warnings.length) fail(`${course.id}: esbuild reported warnings`);
  // the single files are now inside lessons.js
  for (const input of Object.keys(result.metafile.inputs)) {
    const file = resolve(input);
    if (file.startsWith(courseDir + sep)) rmSync(file);
  }
  rmSync(join(courseDir, 'lessons'), { recursive: true, force: true });
  packed += ids.length;
}

/* ---- 3. load a lesson from its course's file ---- */
{
  const file = join(site, 'src/core/content.js');
  const source = readFileSync(file, 'utf8');
  const from = 'import(`../../content/courses/${courseId}/lessons/${lessonId}.js`)\n    .then((mod) => normalizeLesson(mod.default, courseId, lessonId))';
  const to = 'import(`../../content/courses/${courseId}/lessons.js`)\n    .then((mod) => normalizeLesson(mod.default[lessonId], courseId, lessonId))';
  if (source.split(from).length !== 2) fail('src/core/content.js no longer loads a lesson the way this tool expects; update step 3 of tools/pages-bundle.mjs');
  writeFileSync(file, source.replace(from, to));
}

/* ---- 4. the offline list, for the copy ---- */
mkdirSync(join(site, 'tools'));
for (const name of ['gen-precache.mjs', 'preload-list.mjs']) cpSync(join(root, 'tools', name), join(site, 'tools', name));
execFileSync(process.execPath, [join(site, 'tools/gen-precache.mjs')], { stdio: 'ignore' });
rmSync(join(site, 'tools'), { recursive: true });

/* ---- 5. check the copy ---- */
const files = walk(site).concat(join(site, '_headers')).filter((f, i, all) => all.indexOf(f) === i).sort();
const has = new Set(files.map((f) => posix(relative(site, f))));
const problems = [];
for (const rel of JSON.parse(readFileSync(join(site, 'precache.json'), 'utf8')).files) {
  const path = rel.replace(/^\.?\//, '') || 'index.html';   // "./" is the page itself
  if (!has.has(path)) problems.push(`precache.json lists ${rel}, which is not in the bundle`);
}
const STATIC = /^\s*(?:import|export)\b[^'"`;]*?\bfrom\s*['"](\.\.?\/[^'"]+)['"]|^\s*import\s*['"](\.\.?\/[^'"]+)['"]/gm;
const DYNAMIC = /\bimport\(\s*['"](\.\.?\/[^'"]+)['"]\s*\)/g;
for (const file of files.filter((f) => f.endsWith('.js'))) {
  const source = readFileSync(file, 'utf8');
  for (const re of [STATIC, DYNAMIC]) {
    re.lastIndex = 0;
    for (let m; (m = re.exec(source));) {
      const target = resolve(dirname(file), m[1] || m[2]);
      if (!existsSync(target)) problems.push(`${posix(relative(site, file))} imports ${m[1] || m[2]}, which is not in the bundle`);
    }
  }
}
for (const file of files) if (statSync(file).size > MAX_BYTES) problems.push(`${posix(relative(site, file))} is over 25 MiB`);
if (files.length > MAX_FILES) problems.push(`${files.length} files: Cloudflare Pages takes at most ${MAX_FILES} by drag and drop. Deploy with Git or Wrangler instead (see the README).`);
if (problems.length) fail(problems.join('\n  '));

/* ---- 6. the zip: the site at the top level, the same bytes on every run ---- */
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; return c; });
const crc32 = (buf) => { let c = -1; for (const byte of buf) c = CRC[(c ^ byte) & 0xFF] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const STORED = /\.(?:jpe?g|png|webp|avif|gif|woff2)$/i;   // compressed already
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;     // a fixed date, so the archive does not change from run to run
const parts = [];
const central = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(posix(relative(site, file)), 'utf8');
  const data = readFileSync(file);
  const store = STORED.test(file);
  const body = store ? data : deflateRawSync(data, { level: 9 });
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(store ? 0 : 8, 8);
  head.writeUInt16LE(DOS_TIME, 10); head.writeUInt16LE(DOS_DATE, 12); head.writeUInt32LE(crc32(data), 14);
  head.writeUInt32LE(body.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(name.length, 26);
  const entry = Buffer.alloc(46);
  entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(0x0314, 4); entry.writeUInt16LE(20, 6); entry.writeUInt16LE(0x0800, 8); entry.writeUInt16LE(store ? 0 : 8, 10);
  entry.writeUInt16LE(DOS_TIME, 12); entry.writeUInt16LE(DOS_DATE, 14); entry.writeUInt32LE(crc32(data), 16);
  entry.writeUInt32LE(body.length, 20); entry.writeUInt32LE(data.length, 24); entry.writeUInt16LE(name.length, 28);
  entry.writeUInt32LE((0o100644 << 16) >>> 0, 38); entry.writeUInt32LE(offset, 42);
  parts.push(head, name, body);
  central.push(entry, name);
  offset += head.length + name.length + body.length;
}
const centralSize = central.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralSize, 12); end.writeUInt32LE(offset, 16);
writeFileSync(zipFile, Buffer.concat([...parts, ...central, end]));

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(`✔ ${posix(relative(process.cwd(), site))}/  ${files.length} files (limit ${MAX_FILES}), ${packed} lessons packed into ${courses.length} files`);
console.log(`✔ ${posix(relative(process.cwd(), zipFile))}  ${mb(statSync(zipFile).size)}`);
