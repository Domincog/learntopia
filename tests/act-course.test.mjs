// Checks of what every lesson of "Acceptance and Commitment Therapy" shares: the course outline, the care
// note, the crisis pointers, the names of the six skills and the made-up person the course follows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import course from '../content/courses/act/course.js';
import { courses, paths } from '../content/index.js';
import * as act from '../content/courses/act/helpers.js';
import * as sleepMind from '../content/courses/sleep-mind/helpers.js';

const LESSONS = ['what-act-is', 'the-struggle', 'defusion', 'acceptance', 'present-moment', 'observing-self', 'values', 'committed-action', 'evidence'];
const ids = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
const source = (id) => readFileSync(new URL(`../content/courses/act/lessons/${id}.js`, import.meta.url), 'utf8');

test('the course is registered, needs nothing first, and closes the Mind & behaviour path', () => {
  assert.deepEqual(ids, LESSONS);
  assert.ok(courses.some((c) => c.id === 'act'));
  assert.equal(course.level, 'Beginner');
  assert.deepEqual(course.requires, []);
  const mind = paths.find((p) => p.id === 'mind');
  assert.deepEqual(mind.courses, ['psychology', 'habits', 'act']);
  assert.equal(course.outcomes.length, LESSONS.length);
});

test('the crisis pointers are the verified ones the Sleep and Mind course uses, word for word', () => {
  assert.deepEqual(act.CRISIS_LINES, sleepMind.CRISIS_LINES);
  assert.equal(act.HELPLINE_DIRECTORY, sleepMind.HELPLINE_DIRECTORY);
  assert.equal(act.crisisPointers(), sleepMind.crisisPointers());
});

test('the care note says what the course is, who to talk to, and what to do in an emergency', () => {
  assert.match(act.CARE_NOTE, /^> \*\*A note before we start\.\*\*/);
  assert.match(act.CARE_NOTE, /It is not therapy\./);
  assert.match(act.CARE_NOTE, /not a substitute for a health professional who knows you/);
  assert.match(act.CARE_NOTE, /a doctor or mental health professional/);
  assert.match(act.CARE_NOTE, /local emergency number or a crisis line/);
});

test('six skills in three parts, each with a plain name, a term and a lesson of its own', () => {
  assert.equal(act.PARTS.length, 3);
  assert.equal(act.PROCESSES.length, 6);
  for (const part of act.PARTS) assert.equal(act.PROCESSES.filter((p) => p.part === part.id).length, 2, part.id);
  assert.deepEqual(act.PROCESSES.map((p) => p.lesson), LESSONS.slice(2, 8));
  assert.deepEqual(course.chapters.slice(1, 4).map((c) => c.title), act.PARTS.map((p) => p.name));
});

test('the first lesson carries the care note and the crisis pointers, and the last shows the pointers again', () => {
  const first = source('what-act-is');
  assert.match(first, /CARE_NOTE/);
  assert.match(first, /crisisPointers\(\)/);
  assert.match(source('evidence'), /crisisPointers\(\)/);
});

test('no lesson types in a telephone number, and each of lessons 1 to 8 returns to Noor', () => {
  for (const id of LESSONS) {
    const text = source(id);
    for (const line of act.CRISIS_LINES) assert.ok(!text.includes(line.number), `${id}: crisis numbers come from crisisPointers()`);
    if (id !== 'evidence') assert.match(text, /Noor|NOOR/, `${id}: the course's running example`);
  }
});

test('the names in the cast do not overlap, and none of them is Noor', () => {
  const all = Object.values(act.CAST).flat();
  assert.equal(new Set(all).size, all.length);
  assert.ok(!all.includes(act.NOOR.name));
});
