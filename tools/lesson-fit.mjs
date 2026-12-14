#!/usr/bin/env node
/** Phone regressions inside the lesson player. The page itself can fit while a child is clipped. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createStaticServer } from './serve.mjs';

const server = createStaticServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const phone = { width: 320, height: 568 };
const page = await browser.newPage({
  viewport: phone, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: 'reduce',
});
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

async function openStep(course, lesson, id) {
  await page.goto(base + 'robots.txt');
  await page.goto(`${base}#/dev/lesson?course=${course}&lesson=${lesson}`);
  await page.locator('.player[data-mode="preview"]').waitFor();
  for (let pos = 0; ; pos++) {
    await page.waitForFunction((pos) => {
      const d = window.__lemmaPlayer?.debug;
      return d?.pos() === pos && ['idle', 'info'].includes(d.current()?.state);
    }, pos);
    const found = await page.evaluate((id) => {
      const d = window.__lemmaPlayer.debug;
      if (d.current().step.id === id) return true;
      if (d.pos() + 1 >= d.queueLength()) throw new Error('Missing step ' + id);
      if (d.current().state === 'idle') { d.solve(); d.check(); }
      d.primary();
      return false;
    }, id);
    if (found) break;
  }
  await page.evaluate(() => document.fonts.ready);
}

async function solve(expected = 'correct') {
  const state = await page.evaluate(() => {
    const d = window.__lemmaPlayer.debug;
    d.solve();
    d.check();
    return d.current().state;
  });
  assert.equal(state, expected, page.url());
}

async function fits(selector, minWidth = 1) {
  const boxes = await page.locator(selector).evaluateAll((els) => els.map((el) => {
    const { left, right } = el.getBoundingClientRect();
    return { left, right, width: el.clientWidth, content: el.scrollWidth, viewport: innerWidth };
  }));
  assert.ok(boxes.length, `Missing ${selector} on ${page.url()}`);
  for (const b of boxes) {
    assert.ok(b.left >= -1 && b.right <= b.viewport + 1 && b.width >= minWidth && b.content <= b.width + 1,
      `${selector} on ${page.url()} at ${JSON.stringify(b)}`);
  }
}

// Use the editor, including its on-screen keys. The auto-solver sets the
// whole value and bypasses selection, indentation and scrolling.
async function runThenEdit() {
  const area = page.locator('.py-editor-input');
  const run = page.locator('.py-run-bar .btn-blue');
  const check = page.locator('.player-primary');
  const starter = await area.inputValue();
  const answer = starter.replace('["S", "M"]', '["S", "M", "L", "XL"]');
  await area.fill(answer);
  await run.tap();
  assert.ok(await check.isEnabled());
  assert.equal((await page.locator('.py-out-text').innerText()).split('\n').length, 12);
  // A previous successful run cannot be submitted after the program is edited.
  await area.fill(starter);
  assert.ok(await check.isDisabled());
  assert.equal(await page.locator('.py-out-text').count(), 0);
  assert.match(await page.locator('.py-out-empty').innerText(), /Run it/);
  await area.fill(answer);
  assert.ok(await check.isDisabled());
  await run.tap();
  await check.tap();
  await page.locator('.player-bottom[data-state="correct"]').waitFor({ timeout: 3000 });
}

async function editPython(fontScale) {
  const area = page.locator('.py-editor-input');
  const tab = page.getByRole('button', { name: 'Tab (indent)' });
  const colon = page.getByRole('button', { name: 'Insert : (colon)' });
  const starter = await area.inputValue();
  const frame = () => page.evaluate(() => new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

  await area.fill('if mark == "#":  # comment');
  await area.press('Enter');
  assert.ok((await area.inputValue()).endsWith('\n    '));
  await frame();
  const point = await tab.boundingBox();
  await page.mouse.move(point.x + 10, point.y + 10);
  await page.mouse.down();
  await page.mouse.move(point.x - 15, point.y);
  await page.mouse.up();
  assert.ok((await area.inputValue()).endsWith('\n    '), 'Dragging across a key typed a character');
  await tab.evaluate((b) => b.click());
  assert.ok((await area.inputValue()).endsWith('\n        '));

  await area.fill('print("row")\n'.repeat(20));
  await area.press('Control+End');
  await area.pressSequentially('print(42)');
  await frame();
  const position = await area.evaluate((el) => {
    const scroll = el.closest('.py-editor-scroll');
    const last = scroll.querySelector('.py-line:last-child').getBoundingClientRect();
    const number = scroll.querySelector('.py-editor-gutter span:last-child').getBoundingClientRect();
    return {
      font: parseFloat(getComputedStyle(el).fontSize),
      aligned: el.scrollTop === 0 && scroll.scrollTop > 0 && Math.abs(last.top - number.top) < 1,
      visible: last.bottom <= Math.min(scroll.getBoundingClientRect().bottom,
        document.querySelector('.player-bottom').getBoundingClientRect().top) + 1,
    };
  });
  assert.ok(position.font >= 0.95 * 16 * fontScale - 0.1 && position.aligned && position.visible, JSON.stringify(position));
  await area.fill('x'.repeat(55));
  await area.press('End');
  await page.keyboard.type('y');
  await frame();
  assert.ok(await area.evaluate((el) => !el.scrollLeft && el.closest('.py-editor-scroll').scrollLeft > 0));
  await area.press('Home');
  await frame();
  assert.ok(await page.locator('.py-editor-scroll').evaluate((el) => el.scrollLeft < 8)); // 14px inset before column 1

  await area.fill(starter + '\nelse');
  await area.press('End');
  await colon.tap();
  assert.equal(await area.inputValue(), starter + '\nelse:');
  assert.ok(await area.evaluate((el) => document.activeElement === el));
  await area.press('Enter');
  await page.keyboard.type('print("Fail")');
  assert.equal(await area.inputValue(), starter + '\nelse:\n    print("Fail")');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  assert.ok(await area.evaluate((el) => document.activeElement !== el));
  await page.locator('.player-primary').tap();
  await page.locator('.player-bottom[data-state="correct"]').waitFor({ timeout: 3000 });
}

try {
  for (const fontScale of [1, 1.3]) {
    await page.goto(base + 'robots.txt');
    await page.evaluate((fontScale) => {
      localStorage.setItem('lemma:v1', JSON.stringify({ profile: { onboarded: true }, settings: { fontScale, sound: false } }));
    }, fontScale);

    await openStep('trigonometry', 'sine-waves', 'cos-shift');
    assert.equal(await page.evaluate(() => Number(document.documentElement.style.getPropertyValue('--font-scale'))), fontScale);
    await fits('.w-slider .range', 120);
    await openStep('number-sense', 'fraction-arithmetic', 'recut-both');
    await fits('.w-slider .range', 120);
    await solve();
    await fits('.w-slider');
    await openStep('trigonometry', 'unit-circle', 'mirror');
    await solve();
    await fits('.option-body');
    await openStep('aptitude', 'analogies-relationships', 'interact-analogy-grid');
    await fits('.lg-board');
    await fits('.lg-cell', 36);
    await openStep('ai', 'predicting-words', 'read-the-bars');
    await fits('.w-nw-track', 100);
    await openStep('sleep-mind', 'why-sleep', 'cut-night');
    await fits('.hy-bar', 100);
    await openStep('fitness', 'why-move', 'talk-test');
    await fits('.el-bar', 100);
    await openStep('calculus-2', 'differential-equations', 'match');
    await solve();
    await fits('.match-slot .chip-token > span');
    await openStep('logic', 'if-then', 'wason');
    await solve('predict');
    await fits('.wc-slot');
    await openStep('python', 'decisions', 'code-pass');
    await editPython(fontScale);
    await openStep('python-2', 'loop-patterns', 'pairs');
    await runThenEdit();
    await openStep('python-2', 'nested-data', 'parsons');
    await fits('.sort-list');
    await solve();
    await fits('.sort-code');
    assert.deepEqual(await page.locator('.sort-code').allTextContents(),
      await page.evaluate(() => window.__lemmaPlayer.debug.current().step.items));

    await openStep('proofs', 'evidence-is-not-proof', 'what-it-takes');
    const select = page.locator('.blank-select').first();
    await select.selectOption('a counterexample for every number');
    await select.focus();
    await select.scrollIntoViewIfNeeded();
    assert.ok(await select.evaluate((el) => {
      const face = el.previousElementSibling;
      const box = el.getBoundingClientRect();
      return document.activeElement === el && document.elementFromPoint(box.x + 5, box.y + 5) === el
        && face.getAttribute('aria-hidden') === 'true' && face.textContent === el.value;
    }));
    await solve();
    await fits('.blank-face');
    assert.ok(await page.locator('.blank-select').evaluateAll((els) =>
      els.every((el) => el.disabled && el.previousElementSibling.textContent === el.value)));
  }

  // A phone at large type must keep digits and labels intact. Wider tables
  // can scroll independently of the page and lose their tab stop on rotation.
  await openStep('learning', 'forgetting-curve', 'distinctive-cue');
  await fits('.md-table-wrap');
  assert.ok(await page.locator('.md-table th').evaluateAll((cells) => cells.every((cell) => {
    const range = document.createRange();
    range.selectNodeContents(cell);
    return range.getClientRects().length === 1;
  })));
  await openStep('number-sense', 'decimals', 'places');
  const table = page.locator('.md-table-wrap').first();
  await page.locator('.md-table-wrap[tabindex="0"]').first().waitFor();
  assert.match(await table.evaluate((el) => getComputedStyle(el, '::before').content), /Scroll sideways/);
  await table.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.md-table-wrap').scrollLeft > 0);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('.md-table-wrap:not([tabindex])').first().waitFor();
  await page.setViewportSize(phone);

  // At high zoom a whole unfinished line can sit beyond the visible code.
  await openStep('python-2', 'recursion', 'nested');
  const code = page.locator('.fill pre.code[tabindex="0"]');
  await code.waitFor();
  assert.match(await code.evaluate((el) => getComputedStyle(el, '::before').content), /Scroll sideways/);
  await code.press('Tab');
  await page.waitForFunction(() => {
    const field = document.querySelector('.fill pre.code select');
    return field && document.activeElement === field && field.getBoundingClientRect().right <= innerWidth;
  });
  await solve();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('.fill pre.code:not([tabindex])').waitFor();
  await page.setViewportSize(phone);

  // Long expressions can pan in the editor. The typeset result must still fit.
  await openStep('calculus-2', 'product-rule', 'both-rules');
  await solve();
  await fits('.expr-preview');

  // Comparison can reveal maths wider than the original writing prompt.
  await openStep('proofs', 'induction', 'reflect');
  await solve('done');
  await fits('.reflect');
  await fits('.reflect-model');
  await fits('.reflect-rating');

  // An image with a very wide aspect ratio has no room for captions above or below its marks.
  await openStep('first-aid', 'choking-breathing', 'ana-what');
  await page.locator('.ph-key').waitFor();
  await fits('.ph-key li');
  assert.deepEqual(await page.locator('.ph-key li').allTextContents(), await page.locator('.ph-tag').allTextContents());
  await page.getByRole('button', { name: 'Enlarge the picture' }).tap();
  await page.getByRole('dialog', { name: 'Enlarged picture' }).waitFor();
  await page.keyboard.press('Escape');
  await openStep('first-aid', 'cpr', 'aed');
  assert.equal(await page.locator('.ph-key').isVisible(), false);
  assert.equal(await page.locator('.ph-tag').first().isVisible(), false);
  await solve();
  await page.locator('.ph-key').waitFor();
  await fits('.ph-key li');

  await openStep('world-crossroads', 'silk-roads', 'web');
  const map = await page.locator('.widget-world-map .w-canvas > svg').boundingBox();
  const zoom = page.getByRole('button', { name: 'Zoom in' });
  assert.ok((await zoom.boundingBox()).y >= map.y + map.height - 1);
  await zoom.tap();
  await page.getByRole('button', { name: 'Reset the view' }).tap();

  await openStep('proofs', 'evidence-is-not-proof', 'euler-hunt');
  await solve();
  const formula = page.locator('.step-explain .math-display');
  await page.locator('.step-explain .math-display[tabindex="0"]').waitFor();
  assert.match(await formula.evaluate((el) => getComputedStyle(el, '::before').content), /Scroll sideways/);
  await page.locator('.player-primary').focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(await formula.evaluate((el) => document.activeElement === el));
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.step-explain .math-display').scrollLeft > 0);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('.step-explain .math-display:not([tabindex])').waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  await openStep('number-sense', 'big-numbers', 'teach-groups');
  await fits('.pv-group');
  await page.setViewportSize(phone);
  await openStep('probability-2', 'counting-arrangements', 'no-repeats');
  const cells = page.locator('.w-cell');
  await fits('.w-cell', 36);
  await cells.first().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  const selected = cells.nth(3);
  assert.equal(await selected.getAttribute('aria-label'), 'Row 2, column 1: ABA');
  assert.equal(await selected.getAttribute('aria-pressed'), 'true');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole('button', { name: 'Row 1, column 4: ABA' }).waitFor();
  assert.ok(await selected.evaluate((el) => document.activeElement === el));
  assert.equal(await selected.getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('ArrowDown');
  assert.ok(await cells.nth(12).evaluate((el) => document.activeElement === el));
  await solve();
  assert.deepEqual(errors, []);
  console.log('Lesson controls fit at both font sizes. Rotation kept keyboard focus and selection.');
} finally {
  await browser.close();
  server.close();
}
