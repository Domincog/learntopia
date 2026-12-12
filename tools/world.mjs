#!/usr/bin/env node
/** Browser regression for My World. Run with node tools/world.mjs after
 * npm run precache. Uses the same optional Playwright install as smoke.mjs. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';
import { allLessons } from '../src/core/content.js';
import { defaultState } from '../src/core/store.js';
import { DAY_MS } from '../src/core/dates.js';
import { finishLesson } from '../src/core/progress.js';

const server = createStaticServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch();
const errors = [];
const first = 'getting-started/how-learning-works-here';
const second = 'getting-started/habits-progress-and-saving';
const state = page => page.evaluate(async () => (await import('/src/core/store.js')).store.state);
const map = page => page.waitForSelector('.world-map.is-ready');
async function allDue(page) {
  const { cards } = await state(page);
  const due = Math.max(...Object.values(cards).map(c => c.due));
  await page.evaluate(async due => {
    const { clock, DAY_MS } = await import('/src/core/dates.js');
    clock.travel(Math.ceil((due - clock.now()) / DAY_MS) + 1);
  }, due);
}
const shot = async (page, name) => {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => Promise.all([...document.querySelectorAll('.world-postcard image')].map(img => img.decode())));
  await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' });
};
async function open(width, height, saved, offline = false) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: width < 500, reducedMotion: 'reduce',
    colorScheme: width < 500 ? 'dark' : 'light', deviceScaleFactor: width < 500 ? 3 : 1,
  });
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url + 'robots.txt');
  await page.evaluate(({ saved, offline }) => {
    localStorage.setItem('lemma:v1', JSON.stringify(saved));
    if (offline) localStorage.setItem('lemma:sw', '1');
  }, { saved, offline });
  return page;
}

async function complete(page) {
  await page.waitForSelector('.player-primary');
  await page.waitForFunction(() => {
    if (document.querySelector('.summary')) return true;
    if (!document.querySelector('.player-primary')) return false;
    const debug = window.__lemmaPlayer.debug;
    const current = debug.current();
    if (current?.state === 'loading') return false;
    if (current?.state === 'idle') {
      debug.solve();
      debug.check();
    } else debug.primary();
    return false;
  }, null, { polling: 90, timeout: 30000 });
}

async function playAndRestore() {
  const page = await open(1366, 768, { profile: { onboarded: true }, settings: { sound: false, confidence: false } });
  await page.goto(url + '#/learn/' + first);
  await page.waitForSelector('.player-primary');
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').some(r => /\/(src|assets)\/world\//.test(r.name))), false);
  await complete(page);
  const card = page.locator('.world-postcard');
  await card.locator('.world-mini').waitFor();
  assert.match(await card.innerText(), /New landmark/);
  assert.equal(await page.locator('.summary-bar a').count(), 1);
  assert.ok(await page.locator('.summary-bar a').isVisible());
  await shot(page, 'lesson');
  await card.click();
  await map(page);
  assert.match(await page.locator('.world-detail').innerText(), /How Learntopia Helps You Learn/);
  const live = page.locator('.world-life');
  const signature = () => live.evaluate(c => c.toDataURL());
  const still = await signature();
  await page.getByRole('button', { name: 'Animate scenery' }).click();
  await page.waitForFunction(old => document.querySelector('.world-life').toDataURL() !== old, still);
  await page.getByRole('button', { name: 'Pause scenery' }).click();
  const paused = await signature();
  await page.waitForTimeout(250);
  assert.ok(paused === await signature());
  const box = await page.locator('.world-map').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4);
  await page.waitForSelector('[aria-label="Zoom out"][aria-disabled="false"]');
  await page.getByRole('button', { name: 'Show whole world' }).click();
  await page.evaluate(async () => (await import('/src/core/dates.js')).clock.travel(120));
  await page.reload();
  await map(page);
  assert.equal((await state(page)).lessons[first].done, 1);
  await shot(page, 'due');
  await page.locator('.world-links .btn-violet').click();
  await complete(page);
  await card.locator('.world-mini').waitFor();
  assert.match(await card.innerText(), /3 ideas restored/);
  assert.ok(await page.locator('.summary-bar a').isVisible());
  await shot(page, 'review');
  await card.click();
  await map(page);
  assert.equal(await page.locator('.world-links .btn-violet').count(), 0);
  assert.ok(Object.values((await state(page)).cards).every(c => c.reps === 2 && c.due > c.last));
  await shot(page, 'restored');
  await page.goto(url + '#/review/session?mode=practice');
  await complete(page);
  assert.equal(await card.count(), 0);
  await page.evaluate(async () => (await import('/src/core/dates.js')).clock.travel(120));
  await page.goto(url + '#/learn/' + second);
  await page.getByText('Skip the warm-up').waitFor();
  await complete(page);
  await card.locator('.world-mini').first().waitFor();
  assert.match(await card.innerText(), /2 ideas restored/);
  assert.equal(await card.count(), 1);
  assert.equal(await card.locator('.world-mini').count(), 2);
  await shot(page, 'warmup');
  await allDue(page);
  await page.goto(url + '#/review/session');
  await complete(page);
  await card.locator('.world-mini').first().waitFor();
  assert.match(await card.innerText(), /6 ideas restored across 2 landmarks/);
  await shot(page, 'combined');
  await card.click();
  await map(page);
  await page.getByRole('button', { name: 'Next landmark' }).click();
  assert.match(await page.locator('.world-detail').innerText(), /Saving Your Work/);

  await page.goto(url + '#/settings');
  const toggle = name => page.getByRole('switch', { name, exact: true }).click();
  await toggle('After reviews');
  await allDue(page);
  await page.goto(url + '#/review/session');
  await complete(page);
  assert.equal(await card.count(), 0);
  await page.goto(url + '#/settings');
  await toggle('After lessons');
  await page.goto(url + '#/learn/' + first);
  await complete(page);
  assert.equal(await card.count(), 0);
  await page.goto(url + '#/settings');
  await toggle('Show My World');
  await page.reload();
  await page.waitForSelector('.settings-group');
  assert.equal(await page.locator('a[href="#/world"]:visible').count(), 0);
  await page.goto(url + '#/world');
  await page.getByText('My World is off').waitFor();
  assert.equal(await page.locator('.world-map').count(), 0);
  await page.goto(url + '#/settings');
  await toggle('Show My World');
  assert.equal(await page.getByRole('switch', { name: 'After reviews' }).isChecked(), false);
  await page.getByRole('link', { name: 'My World' }).click();
  await map(page);
  assert.equal(Object.keys((await state(page)).lessons).length, 2);
  await page.close();
  console.log('Lessons, replay, warm-up, due review, grouped repairs, early practice and opt-outs passed.');
}

async function bigMap() {
  const now = Date.now();
  const s = defaultState(now);
  s.settings.fontScale = 1.3;
  const lessons = allLessons();
  for (let i = 0; i < 500; i++) {
    // Simulate earlier retired material, with a real lesson at the 500th site.
    const l = lessons[i + lessons.length - 500];
    finishLesson(s, now - (500 - i) * DAY_MS, {
      courseId: l?.course.id || 'future', lessonId: l?.lesson.id || ('lesson' + i),
      stepResults: [{ id: 'idea', review: true, correct: true }],
    });
  }
  const page = await open(360, 800, s);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 1 });
  });
  const start = Date.now();
  await page.goto(url + '#/world');
  await map(page);
  console.log('500 lessons, first map on low-memory settings in ' + (Date.now() - start) + ' ms including navigation.');
  assert.equal(await page.locator('.world-detail h2').textContent(), lessons.at(-1).lesson.title);
  assert.ok(await page.locator('.world-map').evaluate(c => c.width * c.height < 930000));
  const before = await state(page);
  await page.getByRole('button', { name: 'Animate scenery' }).waitFor();
  await page.getByRole('button', { name: 'Zoom in' }).tap();
  await page.getByRole('button', { name: 'Show whole world' }).tap();
  await shot(page, 'wide');
  await page.locator('.world-find').tap();
  await page.getByRole('searchbox').fill('How Learntopia');
  await page.locator('.world-entry').first().press('Enter');
  await page.locator('.world-map').press('ArrowRight');
  await page.locator('.world-map').press('0');
  const history = page.getByRole('button', { name: 'History', exact: true });
  await history.click();
  const range = page.locator('.world-range');
  await range.press('End');
  assert.equal(await range.inputValue(), '500');
  await range.press('Home');
  await range.press('ArrowRight');
  assert.equal(await range.inputValue(), '1');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForFunction(() => +document.querySelector('.world-range').value > 1);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Present' }).click();
  for (const width of [320, 390, 768, 980, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(100);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await page.locator('.world-current').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  }
  assert.deepEqual(await state(page), before);
  await page.close();
  console.log('Touch, keyboard, history, search, resize, large text, dark mode and read-only exploration passed.');
}

async function offline() {
  const page = await open(390, 844, {}, true);
  await page.goto(url + '#/courses');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 90000 });
  await page.context().setOffline(true);
  await page.goto(url + '#/world');
  await map(page);
  await page.reload();
  await map(page);
  await page.context().setOffline(false);
  await page.close();
  console.log('First visit to My World and reload with no network passed.');
}

async function failures() {
  const page = await open(390, 844, { profile: { onboarded: true }, settings: { sound: false } });
  // Leave the optional import unresolved while navigating to the next lesson.
  let release;
  const blocked = new Promise(resolve => { release = resolve; });
  await page.route('**/world/postcard.js', async route => { await blocked; await route.continue(); }, { times: 1 });
  await page.goto(url + '#/learn/' + first);
  await complete(page);
  await page.locator('.summary-bar a').click();
  await page.waitForURL(url + '#/learn/' + second);
  await page.waitForSelector('.player-primary');
  release();
  await page.evaluate(async () => (await import('/src/core/dates.js')).clock.travel(30));
  await page.route('**/assets/world/coast.webp', route => route.abort());
  await page.goto(url + '#/world');
  await page.reload();
  await page.waitForSelector('.world-fallback:visible');
  await page.locator('.world-find').click();
  await page.locator('.world-entry').first().click();
  const before = (await state(page)).cards;
  assert.ok(Object.keys(before).length);
  await page.route('**/lessons/how-learning-works-here.js', route => route.abort());
  await page.locator('.world-links .btn-violet').click();
  await page.getByText('Questions could not load').waitFor();
  assert.deepEqual((await state(page)).cards, before);
  await page.close();
  console.log('Immediate continuation, missing art and failed review downloads passed.');
}

try {
  await playAndRestore();
  await failures();
  await bigMap();
  await offline();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
