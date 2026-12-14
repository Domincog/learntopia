#!/usr/bin/env node
/** Browser regression for the live lesson player. Run with node tools/look-back.mjs (requires Playwright). */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';
import { config } from '../src/config.js';
import { defaultState } from '../src/core/store.js';
import { dueAfter } from '../src/core/srs.js';

const server = createStaticServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

async function check(width, height, dark = false) {
  const page = await browser.newPage({
    viewport: { width, height }, reducedMotion: 'reduce', hasTouch: width < 500,
    colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block',
  });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const look = page.getByRole('button', { name: 'Look back', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Look back' });
  const primary = page.locator('.player-primary');
  const earlier = dialog.getByRole('button', { name: 'Earlier idea', exact: true });
  const open = () => width < 500 ? look.tap() : look.click();
  const ready = (id) => page.waitForFunction((id) => {
    const current = window.__lemmaPlayer?.debug.current();
    return current?.step.id === id && current.renderer != null;
  }, id);
  const snapshot = () => page.evaluate(() => {
    const p = window.__lemmaPlayer;
    const c = p.debug.current();
    return { ...p.snapshot(), attempts: c.attempts, hints: c.hints, state: c.state, length: p.debug.queueLength() };
  });
  const advance = async () => {
    await page.evaluate(() => {
      const d = window.__lemmaPlayer.debug;
      if (d.current().state === 'idle') { d.solve(); d.check(); }
    });
    await primary.click();
  };
  try {
    await page.goto(base + 'robots.txt');
    await page.evaluate((dark) => {
      localStorage.setItem('lemma:v1', JSON.stringify({
        profile: { onboarded: true }, settings: { fontScale: dark ? 1.3 : 1, sound: false },
      }));
    }, dark);
    await page.goto(base + '#/learn/algebra/lines');
    await primary.click();
    await ready('hook');
    assert.equal(await look.isVisible(), false);
    await advance();
    await ready('steer');
    assert.equal(await look.isVisible(), false);
    await advance();
    await ready('what-b-does');
    const option = page.getByRole('radio').first();
    await option.click();
    await open();
    assert.equal(await dialog.locator('h2').innerText(), 'Two sliders, every line');
    assert.equal(await earlier.count(), 0);
    await page.keyboard.press('2');
    await page.keyboard.press('Escape');
    assert.equal(await option.getAttribute('aria-checked'), 'true');
    await advance();
    await ready('equation');
    assert.equal((await snapshot()).results.find((r) => r.id === 'what-b-does').lookedBack, true);
    await advance();
    await ready('match-line');

    // Moving the earlier exploration's sliders cannot change this graph.
    const slider = page.locator('.player-stage input[type=range]').first();
    await slider.press('ArrowRight');
    const value = await slider.inputValue();
    await open();
    await earlier.click();
    await dialog.locator('input[type=range]').first().press('End');
    await dialog.getByRole('button', { name: 'Back to my answer' }).click();
    assert.equal(await slider.inputValue(), value);
    await advance();
    await ready('example-read-line');
    await advance();
    await ready('read-line');
    // Reopening earlier material after checking an answer leaves its record alone.
    await page.evaluate(() => { const d = window.__lemmaPlayer.debug; d.solve(); d.check(); });
    const checked = await snapshot();
    assert.equal(checked.results.find((r) => r.id === 'read-line').lookedBack, false);
    await open();
    await dialog.getByRole('button', { name: 'Back to lesson' }).click();
    assert.deepEqual(await snapshot(), checked);

    // Restore the same ideas from a saved place, without storing any new data.
    await page.reload();
    await primary.click();
    await ready('read-line');
    const input = page.locator('.answer-input');
    await input.fill('2x +');
    await input.evaluate((el) => el.setSelectionRange(1, 3));
    const before = await snapshot();
    await open();
    await dialog.locator('.widget-plot').waitFor();
    assert.equal(await dialog.locator('h2').innerText(), 'Reading an equation off a graph');
    assert.equal(await dialog.locator('.idea-nav').innerText(), '3 of 3');
    assert.ok(await dialog.getByRole('button', { name: 'Later idea' }).isDisabled());
    assert.ok(await page.evaluate(() => [document.documentElement, ...document.querySelectorAll('.idea-head, .idea-scroll, .idea-foot')]
      .every((el) => el.scrollWidth <= el.clientWidth + 1)));
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await dialog.locator('h2').innerText(), 'y = mx + b');
    await dialog.getByRole('button', { name: 'Later idea' }).click();
    await dialog.getByRole('button', { name: 'Back to my answer' }).click();
    assert.deepEqual(await snapshot(), before);
    assert.deepEqual(await input.evaluate((el) => [el.value, el.selectionStart, el.selectionEnd, el === document.activeElement]),
      ['2x +', 1, 3, true]);

    assert.equal(await page.evaluate(() => window.__lemmaPlayer.debug.current().lookedBack), true);
    await look.focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await look.evaluate((el) => document.activeElement === el));
    await open();
    await page.goto(base + '#/course/algebra');
    await page.locator('.course-page').waitFor();
    assert.equal(await page.locator('dialog').count(), 0);
    assert.deepEqual(errors, []);
    console.log(`Look back passed at ${width} × ${height}`);
  } finally {
    await page.close();
  }
}

// A learner closed the old lesson just before the final reflection. A new
// worked example and question now appear near the start. Interrupt it again
// during corrections, then check the dates assigned to the original misses.
async function checkUpdatedLesson() {
  const key = 'learning/forgetting-curve';
  const state = defaultState();
  state.profile.onboarded = true;
  state.settings.sound = false;
  state.settings.fontScale = 1.3;
  const results = [
    ['hook', 'choice', false], null, ['read-curve', 'choice'], ['try-review', 'interact', false],
    null, ['timing', 'choice'], null, ['plan', 'choice'], ['keep-alive', 'interact'],
    ['gaps', 'choice'], ['doubling', 'numeric'], null, ['truths', 'multi'],
  ].flatMap((row, origin) => {
    if (!row) return [];
    const [id, type, graded = true] = row;
    const miss = id === 'plan' || id === 'gaps';
    return [{ id, type, origin, graded, correct: !miss, firstTry: !miss, attempts: miss ? 2 : 1, revealed: miss }];
  });
  state.lessons[key] = { done: 0, best: 0, resume: { pos: 13, at: Date.now(), results, seed: 11 } };
  const page = await browser.newPage({
    viewport: { width: 320, height: 680 }, serviceWorkers: 'block', reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.addInitScript(([k, s]) => {
    if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s));
  }, [config.storageKey, state]);
  const primary = page.locator('.player-primary');
  const ready = (id, pass = 1) => page.waitForFunction(([name, n]) => {
    const c = window.__lemmaPlayer?.debug.current();
    return c?.step.id === name && c.item.pass === n && c.renderer;
  }, [id, pass]);
  const advance = async (id, pass) => {
    await ready(id, pass);
    await page.evaluate(() => {
      const d = window.__lemmaPlayer.debug;
      if (d.current().state === 'idle') { d.solve(); d.check(); }
      d.primary();
    });
  };
  const read = () => page.evaluate(async () => (await import('./src/core/store.js')).store.state);
  try {
    await page.goto(base + '#/learn/' + key);
    await primary.click();
    for (const id of ['teach-cues', 'distinctive-cue', 'teach-review', 'teach-spacing', 'lemma', 'reflect']) {
      await advance(id);
    }
    assert.match(await page.locator('.step-interstitial').innerText(), /2 to look at again/);
    await primary.click();
    await advance('plan', 2);
    await ready('gaps', 2);
    const pending = (await read()).lessons[key].resume;
    assert.ok(pending.repeating);
    assert.deepEqual(pending.results.filter((r) => r.retried).map((r) => r.id), ['plan']);
    await page.reload();
    assert.match(await page.locator('.lesson-intro').innerText(), /questions to try again/);
    await primary.click();
    assert.match(await page.locator('.step-interstitial').innerText(), /One to look at again/);
    await primary.click();
    await advance('gaps', 2);
    await page.locator('.is-summary').waitFor();
    const after = await read();
    assert.equal(after.lessons[key].done, 1);
    assert.equal(after.lessons[key].resume, undefined);
    assert.equal(Object.values(after.days).reduce((n, d) => n + d.answered, 0), 1);
    for (const id of ['plan', 'gaps']) {
      const card = after.cards[key + '/' + id];
      assert.equal(card.due, dueAfter(card.last, 1));
      assert.equal(card.reps, 1);
    }
    assert.equal(after.cards[key + '/distinctive-cue'].reps, 1);
    assert.deepEqual(errors, []);
    console.log('Updated lesson and remaining corrections restored at 320px');
  } finally {
    await page.close();
  }
}

try {
  await checkUpdatedLesson();
  await check(390, 844);
  await check(1366, 700);
  await check(320, 568, true);
} finally {
  await browser.close();
  server.close();
}
