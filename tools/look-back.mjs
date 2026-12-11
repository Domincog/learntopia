#!/usr/bin/env node
/** Browser regression for the live lesson player. Run with node tools/look-back.mjs (requires Playwright). */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';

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

try {
  await check(390, 844);
  await check(1366, 700);
  await check(320, 568, true);
} finally {
  await browser.close();
  server.close();
}
