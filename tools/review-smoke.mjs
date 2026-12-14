#!/usr/bin/env node
/**
 * Exercise every spaced question outside its lesson, including the real
 * course filter, session limit, continuation link and rescheduling.
 * Run with Playwright installed: node tools/review-smoke.mjs [course-id]
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';
import { config } from '../src/config.js';
import { getCourses, lessonsOf } from '../src/core/content.js';
import { defaultState } from '../src/core/store.js';
import { REVIEW_STEPS } from '../src/core/review-steps.js';
import { DAY_MS, Grade, dueAfter, schedule } from '../src/core/srs.js';

const courses = getCourses().filter((c) => !process.argv[2] || c.id === process.argv[2]);
assert.ok(courses.length, 'No matching course');
const state = defaultState();
state.profile.onboarded = true;
state.settings.sound = false;
state.settings.reviewSize = 20;
const last = Date.now() - 7 * DAY_MS;
for (const course of courses) {
  for (const lesson of lessonsOf(course)) {
    const key = `${course.id}/${lesson.id}`;
    state.lessons[key] = { done: 1, first: last, last, best: 1 };
    for (const step of REVIEW_STEPS[key]) state.cards[`${key}/${step}`] = schedule(null, Grade.Good, last);
  }
}

const server = createStaticServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

// Use an actual due question, with the rest of the lesson still ahead.
async function checkWarmup(page, { key, step: target, lesson, sourceTitle }) {
  const id = key + '/' + target;
  const snapshot = defaultState();
  snapshot.profile.onboarded = true;
  snapshot.settings.sound = false;
  snapshot.lessons[key] = { done: 1, first: last, last, best: 1 };
  for (const step of REVIEW_STEPS[key]) {
    snapshot.cards[key + '/' + step] = schedule(null, Grade.Good, step === target ? last : Date.now());
  }
  const go = async (confidence) => {
    snapshot.settings.confidence = confidence;
    await page.goto(base + '#/course/' + lesson.split('/')[0]);
    await page.evaluate(async (data) => (await import('/src/core/store.js')).store.replace(data), snapshot);
    await page.goto(base + '#/learn/' + lesson);
    await page.locator('.player[data-mode="review"] .lesson-intro').waitFor();
    const intro = await page.locator('.lesson-intro').innerText();
    assert.match(intro, /About \d+ min/);
    if (sourceTitle) assert.ok(intro.includes(sourceTitle), intro);
  };
  const read = () => page.evaluate(async () => (await import('/src/core/store.js')).store.exportData().data);
  await go(true);
  await page.getByRole('button', { name: 'Skip the warm-up' }).click();
  await page.locator('.player[data-mode="lesson"] .lesson-intro').waitFor();
  assert.deepEqual((await read()).cards, snapshot.cards);
  for (const confidence of [true, false]) {
    await go(confidence);
    await page.locator('.player-primary').click();
    await page.waitForFunction(() => window.__lemmaPlayer.debug.current()?.state === 'idle');
    await page.evaluate(() => window.__lemmaPlayer.debug.solve());
    const guess = page.getByRole('button', { name: 'Guessing' });
    assert.equal(await guess.isVisible(), confidence);
    if (confidence) await guess.click();
    await page.locator('.player-primary').click();
    await page.locator('.player-bottom[data-state="correct"] .player-primary').click();
    await page.locator('.player[data-mode="lesson"] .lesson-intro').waitFor();
    const { cards, calib } = await read();
    assert.deepEqual(calib.guess, confidence ? [1, 1] : [0, 0]);
    assert.equal(cards[id].reps, 2);
    assert.deepEqual(Object.keys(cards).sort(), Object.keys(snapshot.cards).sort());
    if (confidence) assert.equal(cards[id].due, dueAfter(cards[id].last, 1));
    else assert.ok(cards[id].ivl > 1);
  }
}

// The previous release saved the loops lesson without its coding question.
// Revealing that question and solving the second look must count as one miss.
async function checkUpgrade(page) {
  const id = 'python/loops/code-sum';
  // Build the older save explicitly. Other checks on this page may have
  // switched profiles or completed a review only moments ago.
  const backup = defaultState();
  backup.profile.onboarded = true;
  backup.settings.sound = false;
  backup.lessons['python/loops'] = { done: 1, first: last, last, best: 1 };
  for (const step of REVIEW_STEPS['python/loops']) {
    const key = 'python/loops/' + step;
    if (id !== key) backup.cards[key] = schedule(null, Grade.Good, Date.now());
  }
  const readCard = () => page.evaluate(async (id) => (await import('/src/core/store.js')).store.state.cards[id], id);
  await page.evaluate(async (data) => (await import('/src/core/store.js')).store.importData(data), backup);
  await page.goto(base + '#/course/python');
  await page.locator('a[href="#/review/session?course=python"]').first().click();
  await page.locator('.player[data-mode="review"] article[data-type="code"]').waitFor();
  assert.equal((await readCard()).reps, 1);
  await page.locator('.reveal-btn').click();
  const missed = await readCard();
  assert.equal(missed.reps, 2);
  assert.equal(missed.lapses, 1);
  assert.equal(missed.due, dueAfter(missed.last, 1));
  await page.locator('.player-primary').click();
  await page.locator('.step-interstitial').waitFor();
  await page.locator('.player-primary').click();
  await page.waitForFunction(() => window.__lemmaPlayer.debug.current()?.state === 'idle');
  await page.evaluate(() => window.__lemmaPlayer.debug.solve());
  await page.locator('.player-primary').click();
  await page.locator('.player-bottom[data-state="correct"] .player-primary').click();
  await page.locator('.summary-recap a[href="#/course/python/loops"]').waitFor();
  assert.deepEqual(await readCard(), missed);
  assert.match(await page.locator('.summary-stats').innerText(), /0\/1/);
}

try {
  for (const viewport of [{ width: 1366, height: 700 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce', colorScheme: viewport.width < 500 ? 'dark' : 'light' });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.addInitScript(([key, data]) => localStorage.setItem(key, JSON.stringify(data)), [config.storageKey, state]);
    const remaining = new Set(Object.keys(state.cards));
    for (const course of courses) {
      const prefix = course.id + '/';
      let left = [...remaining].filter((id) => id.startsWith(prefix)).length;
      await page.goto(`${base}#/review/session?course=${course.id}`);
      while (left) {
        await page.waitForSelector('.player[data-mode="review"] article.step', { timeout: 10000 });
        const ids = await page.evaluate(async () => {
          const { debug } = window.__lemmaPlayer;
          const { store } = await import('/src/core/store.js');
          const frame = () => new Promise(requestAnimationFrame);
          const ids = [];
          const size = debug.queueLength();
          for (let i = 0; i < size; i++) {
            const end = performance.now() + 6000;
            while (debug.current()?.state !== 'idle' || debug.pos() !== i) {
              if (performance.now() > end) throw Error('Step did not load: ' + document.querySelector('.player-stage').innerText);
              await frame();
            }
            const { step, item } = debug.current();
            const id = item.context.cardId;
            const check = () => {
              if (document.querySelector('.widget-error, .math-error, .katex-error')) throw Error(id + ': rendering error');
              if (document.documentElement.scrollWidth > innerWidth + 1) throw Error(id + ': horizontal overflow');
            };
            await frame();
            check();
            if (document.querySelector('.step-badges').innerText.includes(item.context.lessonTitle)) throw Error(id + ': lesson title leaked');
            debug.solve();
            await frame();
            debug.check();
            await frame();
            check();
            if (debug.current().state !== 'correct' || !step.review || store.state.cards[id]?.reps !== 2) {
              throw Error(id + ': solution not accepted or scheduled. ' + document.querySelector('.verdict').innerText);
            }
            ids.push(id);
            debug.primary();
          }
          return ids;
        });
        assert.equal(ids.length, Math.min(left, state.settings.reviewSize), course.id);
        for (const id of ids) assert.ok(id.startsWith(prefix) && remaining.delete(id), id);
        left -= ids.length;
        const link = page.locator('.summary-bar a');
        const target = await link.getAttribute('href');
        if (left) {
          assert.ok(target.startsWith(`#/review/session?course=${course.id}&`), target);
          await link.evaluate((el) => el.click());
        } else assert.equal(target, '#/');
        assert.deepEqual(errors, [], course.id);
      }
      console.log(`${viewport.width}px · ${course.id} passed`);
    }
    assert.equal(remaining.size, 0);
    if (state.lessons['learning/forgetting-curve']) await checkWarmup(page, {
      key: 'learning/forgetting-curve', step: 'doubling', lesson: 'learning/retrieval',
    });
    if (state.lessons['calculus/average-vs-instant']) await checkWarmup(page, {
      key: 'algebra/rate-of-change', step: 'two-points', lesson: 'calculus/average-vs-instant', sourceTitle: 'Algebra Foundations',
    });
    if (state.lessons['python/loops']) await checkUpgrade(page);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log(`Passed ${Object.keys(state.cards).length} questions at both widths.`);
} finally {
  await browser.close();
  server.close();
}
