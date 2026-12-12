/** Check the author tools at their CLI boundary. Invalid targets must fail even without Playwright. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { allLessons } from '../src/core/content.js';
import { lessonTargets } from '../tools/check-options.mjs';

function run(tool, ...args) {
  const script = fileURLToPath(new URL(`../tools/${tool}.mjs`, import.meta.url));
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 10000 });
}

test('browser checks visit the same lessons, in the same order, as the app', () => {
  const catalog = allLessons().map(({ course, lesson }) => ({ course: course.id, lesson: lesson.id }));
  assert.deepEqual(lessonTargets({}), catalog);
  assert.deepEqual(lessonTargets({ course: 'algebra' }), catalog.filter((item) => item.course === 'algebra'));
  assert.deepEqual(lessonTargets({ lesson: 'algebra/lines' }), [{ course: 'algebra', lesson: 'lines' }]);
});

for (const tool of ['validate', 'smoke', 'a11y']) {
  test(`${tool} rejects an unknown lesson before running any checks`, () => {
    const result = run(tool, '--lesson', 'algebra/not-a-lesson');
    assert.equal(result.status, 2, result.stdout + result.stderr);
    assert.match(result.stderr, /No lesson matched/);
  });
}

test('a lesson filter still runs the validator on exactly that lesson', () => {
  const result = run('validate', '--lesson', 'algebra/lines', '--strict');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const rows = result.stdout.split('\n').filter((line) => /\d+ lessons?\b/.test(line));
  assert.equal(rows.length, 1);
  assert.match(rows[0], /^\s*algebra\s+1 lessons?\b/);
});

test('checks reject selections that would silently skip the requested work', () => {
  for (const [tool, ...args] of [
    ['validate', '--course', 'no-such-course'],
    ['validate', '--course', 'python', '--lesson', 'algebra/lines'],
    ['validate', '--lesson'],
    ['validate', '--seeds', '0'],
    ['a11y', '--leson', 'algebra/lines'],
    ['a11y', '--pages', '--lesson', 'algebra/lines'],
    ['smoke', '--widgets', '--course', 'algebra'],
    ['smoke', '--lesson', 'algebra/lines', '--runs', '-1'],
  ]) {
    const result = run(tool, ...args);
    assert.equal(result.status, 2, [tool, ...args].join(' '));
    assert.match(result.stderr, /--course|--lesson|--runs|--seeds/);
  }
});
