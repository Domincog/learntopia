// Learning paths and prerequisites: what a learner is told to take first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourse, getCourses, getPaths, pathOf, lessonsOf, prerequisitesOf, missingPrerequisites, prerequisitesOutsidePath } from '../src/core/content.js';

const ids = (list) => list.map((c) => c.id);

test('missingPrerequisites lists what a course builds on that is not yet complete', () => {
  const course = getCourses().find((c) => prerequisitesOf(c).length >= 2);
  assert.ok(course, 'the catalog has a course that builds on two others');
  const [a, b] = prerequisitesOf(course);
  assert.deepEqual(ids(missingPrerequisites(course, () => false)), ids(prerequisitesOf(course)));
  assert.deepEqual(missingPrerequisites(course, () => true), []);
  assert.deepEqual(ids(missingPrerequisites(course, (c) => c.id === a.id)).includes(a.id), false);
  assert.ok(ids(missingPrerequisites(course, (c) => c.id === a.id)).includes(b.id));
  const open = getCourses().find((c) => !prerequisitesOf(c).length);
  assert.deepEqual(missingPrerequisites(open, () => false), [], 'a course that builds on nothing is always ready');
});

test('prerequisitesOutsidePath names exactly the prerequisites a path would not have covered', () => {
  for (const path of getPaths()) {
    path.courses.forEach((id, i) => {
      const course = getCourse(id);
      const earlier = new Set(path.courses.slice(0, i));
      const outside = ids(prerequisitesOutsidePath(course));
      for (const req of ids(prerequisitesOf(course))) {
        assert.equal(outside.includes(req), !earlier.has(req), `${path.id}: ${id} builds on ${req}`);
      }
      assert.equal(outside.length, ids(prerequisitesOf(course)).filter((r) => !earlier.has(r)).length);
    });
  }
  const alone = getCourses().find((c) => !pathOf(c.id));
  assert.deepEqual(prerequisitesOutsidePath(alone), [], 'a course in no path has no path to step outside');
  assert.deepEqual(prerequisitesOutsidePath(null), []);
});

test('the first course of every path can be started with nothing behind it', () => {
  for (const path of getPaths()) {
    const first = getCourse(path.courses[0]);
    assert.deepEqual(ids(prerequisitesOf(first)), [], `${path.id} opens with ${first.id}`);
    assert.equal(first.level, 'Beginner', `${path.id} opens with a Beginner course`);
  }
});

test('a course never builds on a course that is harder than it is', () => {
  const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  for (const course of getCourses()) {
    for (const req of prerequisitesOf(course)) {
      assert.ok(rank[req.level] <= rank[course.level], `${course.id} (${course.level}) builds on ${req.id} (${req.level})`);
    }
  }
});

test('the last lesson of a course names the next course of its path', async () => {
  for (const path of getPaths()) {
    for (let i = 0; i < path.courses.length; i++) {
      const course = getCourse(path.courses[i]);
      const lessons = lessonsOf(course);
      const last = lessons[lessons.length - 1];
      const lesson = (await import(`../content/courses/${course.id}/lessons/${last.id}.js`)).default;
      assert.ok(typeof lesson.next === 'string' && lesson.next.length > 40, `${course.id}/${last.id}: a closing line`);
      const following = path.courses[i + 1] ? getCourse(path.courses[i + 1]) : null;
      if (!following) continue;
      // the full title, or the part before its colon ("Physics II" for "Physics II: Orbits & Waves")
      const short = following.title.split(':')[0];
      assert.ok(lesson.next.includes(short), `${course.id}/${last.id}: the closing line should name "${short}", the next course in the ${path.title} path`);
      // and when that course builds on something else the learner has not met in this path, name that too
      for (const req of prerequisitesOutsidePath(following)) {
        assert.ok(lesson.next.includes(req.title.split(':')[0]), `${course.id}/${last.id}: "${following.title}" builds on "${req.title}", which this path does not cover: say so`);
      }
    }
  }
});
