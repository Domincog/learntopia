/**
 * Check the internal evidence links. A passing check cannot tell whether
 * the example teaches the skill. Read and try the cases in docs/quality.
 *
 *   node tools/course-audit.mjs
 *   node tools/course-audit.mjs --cues [--reviews] [course-id ...]
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCourses, getCourse, lessonsOf, loadLesson } from '../src/core/content.js';
import { makeRng } from '../src/core/rng.js';
import { mdText } from '../src/core/markdown.js';
import { resolveStep } from '../src/player/normalize.js';

const docs = new URL('../docs/', import.meta.url);
const read = (path) => readFileSync(new URL(path, docs), 'utf8');

async function checkRow(course, lesson, line) {
  const where = course.id + '/' + lesson.id;
  const cells = line.slice(1, -1).split('|').map((cell) => cell.trim());
  assert.equal(cells.length, 6, where + ' needs six columns');
  const [link, goals, teaching, attempts, review, example] = cells;
  assert.equal(link, `[${lesson.title}](../../content/courses/${course.id}/lessons/${lesson.id}.js)`, where);
  assert.ok(example, where + ' has no case to try');
  const indices = goals.split(',').map(Number);
  for (const n of indices) assert.ok(Number.isInteger(n) && course.outcomes[n - 1], where + ' unknown goal ' + n);
  const { steps } = await loadLesson(course.id, lesson.id);
  const list = steps.map(s => resolveStep(s, makeRng(1000), s.id));
  function find(column, accepts) {
    return column.split(/\s+/).map(name => {
      const item = list.find(s => '`' + s.id + '`' === name);
      assert.ok(item, where + ' has no ' + name);
      assert.ok(accepts(item), where + ' wrong role for ' + name);
      return list.indexOf(item);
    });
  }
  const taught = find(teaching, s => !s.graded && s.mode !== 'predict');
  const tried = find(attempts, s => s.graded || s.type === 'reflect');
  const later = find(review, s => s.review);
  assert.ok(Math.min(...taught) < Math.min(...tried, ...later), where + ' check the order of teaching and practice');
  return indices;
}

export async function checkRecords() {
  const index = read('COURSE-QUALITY.md');
  const files = readdirSync(new URL('quality/', docs)).filter(name => name.endsWith('.md'));
  assert.deepEqual([...index.matchAll(/\]\(quality\/([-\w]+\.md)\)/g)].map(m => m[1]).sort(), files.sort(),
    'link each record once from docs/COURSE-QUALITY.md');
  const seen = new Set();
  let lessonCount = 0;
  for (const name of files) {
    const sections = read('quality/' + name).split(/^## /m).slice(1);
    assert.ok(sections.length, name + ' needs a course section');
    for (const section of sections) {
      const [heading, ...body] = section.split('\n');
      const course = getCourse(/\/courses\/([-\w]+)\/course\.js/.exec(heading)?.[1]);
      assert.ok(course, name + ' bad course link ' + heading);
      assert.equal(heading, `[${course.title}](../../content/courses/${course.id}/course.js)`);
      assert.ok(!seen.has(course.id), course.id + ' recorded twice');
      seen.add(course.id);
      const lines = body.filter(line => line.startsWith('| ['));
      const lessons = lessonsOf(course);
      assert.equal(lines.length, lessons.length, course.id + ' needs one row per lesson, in outline order');
      const goals = new Set();
      for (const [i, lesson] of lessons.entries()) {
        for (const n of await checkRow(course, lesson, lines[i])) goals.add(n);
        lessonCount++;
      }
      course.outcomes.forEach((_, i) => assert.ok(goals.has(i + 1), course.id + ' missing goal ' + (i + 1)));
    }
  }
  return { courses: seen, lessonCount };
}
// Ties split the vote. Average variants within an item, then weight all
// items equally. The diagnostic is a prompt to read the item, never a grade.
export function choiceLengths(options) {
  const lengths = options.map(o => mdText(o.text).trim().replace(/\s+/g, ' ').length);
  const key = options.findIndex(o => o.correct);
  const others = lengths.filter((_, i) => i !== key);
  const best = lengths[key];
  const next = Math.max(...others);
  const shortest = Math.min(...others);
  const share = 1 / lengths.filter(n => n === best).length;
  return {
    chance: 1 / options.length,
    longest: best < next ? 0 : share,
    shortest: best > shortest ? 0 : share,
    inspect: (best >= next + 12 && best >= 1.25 * next) || (shortest >= best + 12 && shortest >= 1.25 * best),
  };
}

const average = (items, key) => items.reduce((sum, row) => sum + row[key], 0) / items.length;
async function lookForCues(courses, reviews) {
  const results = [];
  for (const course of courses) {
    for (const lesson of lessonsOf(course)) {
      const { steps } = await loadLesson(course.id, lesson.id);
      for (const raw of steps) {
        if (raw.type !== 'choice') continue;
        const samples = [];
        for (let j = 0; j < (raw.gen ? 12 : 1); j++) {
          const s = resolveStep(raw, makeRng(1000 + 7919 * j));
          if (!s.graded || (reviews && !s.review) || s.options.some(o => o.figure || !o.text)) break;
          samples.push(choiceLengths(s.options));
        }
        if (!samples.length) continue;
        const inspect = average(samples, 'inspect') >= 0.5;
        if (inspect) console.log(`${course.id}/${lesson.id}/${raw.id}`);
        results.push({ inspect, longest: average(samples, 'longest'), shortest: average(samples, 'shortest'), chance: average(samples, 'chance') });
      }
    }
  }
  if (!results.length) return console.log('No eligible questions.');
  const pct = key => (average(results, key) * 100).toFixed(1) + '%';
  console.log(`${results.length} single-answer questions, ${results.filter(r => r.inspect).length} to inspect`);
  console.log(`Always choose the longest option ${pct('longest')} · Shortest ${pct('shortest')} · Uniform guess ${pct('chance')}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--cues')) {
    const ids = args.filter(arg => !['--reviews', '--cues'].includes(arg));
    for (const id of ids) assert.ok(getCourse(id), 'Unknown course ' + id);
    await lookForCues(getCourses().filter(c => !ids.length || ids.includes(c.id)), args.includes('--reviews'));
  } else {
    assert.equal(args.length, 0, 'Use --cues [--reviews] [course-id ...] or no arguments');
    const { courses, lessonCount } = await checkRecords();
    console.log(`Checked records for ${courses.size} of ${getCourses().length} courses, ${lessonCount} lessons.`);
  }
}
