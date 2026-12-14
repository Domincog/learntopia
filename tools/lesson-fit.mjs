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

async function hingeGap() {
  await openStep('neural-networks', 'activation-functions', 'more-hinges');
  const lab = page.locator('.widget-relu-builder');
  const slider = lab.locator('input[type=range]');
  await slider.press('Home');
  for (let i = 1; i < 9; i++) await slider.press('ArrowRight');
  assert.match(await lab.locator('.w-readouts').innerText(), /0\.113/);
  await slider.press('ArrowRight');
  assert.match(await lab.locator('.w-readouts').innerText(), /0\.096/);
  assert.match(await lab.locator('svg[aria-label]').first().getAttribute('aria-label'), /gap .*0\.096/);
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'correct');
}

async function attentionMask() {
  await openStep('neural-networks', 'attention', 'stacking');
  const lab = page.locator('.widget-attention-grid');
  await fits('.widget-attention-grid table');
  const rows = lab.locator('tbody tr');
  const toggle = lab.getByRole('button', { name: /Block later tokens/ });
  const masked = await rows.allTextContents();
  assert.match(masked[0], /the1——/);
  assert.match(masked[1], /river0\.110\.89—/);
  await toggle.tap();
  const visible = await rows.allTextContents();
  assert.equal(visible[2], masked[2], 'the final token can already see all tokens');
  assert.ok(!visible[0].includes('—') && !visible[1].includes('—'));
  await lab.getByRole('button', { name: 'the', exact: true }).tap();
  await toggle.tap();
  assert.deepEqual(await rows.allTextContents(), masked);
  assert.match(await lab.locator('.ag-line').innerText(), /the 0\.5 · river blocked · bank blocked/);
}

async function stopTraining() {
  await openStep('neural-networks', 'training-in-practice', 'validation');
  const lab = page.locator('.widget-loss-curves');
  const graphs = lab.locator('.lc-panels svg');
  assert.equal(await graphs.count(), 2);
  await fits('.lc-panels svg', 170);
  const [loss, fit] = await graphs.evaluateAll((svgs) => svgs.map((svg) => svg.getBoundingClientRect().toJSON()));
  assert.ok(loss.bottom <= fit.top + 1, 'stack the charts on a phone');
  const epoch = lab.locator('input[type=range]');
  await epoch.press('Home');
  for (const [n, expected] of [[67, '0.1705'], [68, '0.1691']]) {
    await epoch.evaluate((el, value) => {
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, n);
    const desc = await graphs.first().getAttribute('aria-label');
    assert.ok(desc.includes(`Epoch ${n}.`) && desc.includes(expected) && !desc.includes('epoch 80'), desc);
    assert.ok((await lab.locator('.w-readouts').innerText()).includes(expected));
  }
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'correct');
}

async function networkNumbers() {
  await openStep('neural-networks', 'backpropagation', 'forward');
  const net = page.locator('.widget-backprop-net');
  const input = net.locator('.bn-ask input');
  const details = net.locator('.bn-values');
  await details.locator('summary').tap();
  await fits('.bn-values dl > div');
  const desc = await net.locator('svg[role=img]').first().getAttribute('aria-label');
  assert.match(desc, /Weight x₂ → B: −3/);
  assert.doesNotMatch(desc, /Score of A:/);
  assert.equal(await details.locator('dd').count(), 12); // 2 inputs, target and 9 parameters
  await details.locator('summary').tap();
  await fits('.bn-context');
  for (const [index, answer] of [2, 2, -1, 0, 3, 1].entries()) {
    const label = await input.getAttribute('aria-label');
    assert.ok(!(await details.locator('dt').allTextContents()).includes(label), `${label} leaked before submission`);
    assert.equal(await details.locator('dd').count(), 12 + index);
    await input.fill(String(answer));
    await input.press('Enter');
    assert.ok((await details.locator('dt').allTextContents()).includes(label), `${label} missing after submission`);
  }
  await page.locator('.player-bottom[data-state="correct"]').waitFor({ timeout: 3000 });
}

async function softmaxTrials() {
  await openStep('neural-networks', 'scores-to-probabilities', 'loss-explore');
  const lab = page.locator('.widget-softmax-bars');
  const sliders = lab.locator('input[type=range]');
  const cat = sliders.first();
  const dog = sliders.last();
  await cat.press('End');
  await dog.press('Home');
  assert.equal(await lab.locator('.sb-prob').first().innerText(), '0.997482');
  await cat.press('Home');
  await dog.press('End');
  assert.equal(await lab.locator('.sb-prob').first().innerText(), '0.000045');
  const readings = await lab.locator('.w-readouts').innerText();
  assert.match(readings, /10\.003/);
  assert.match(readings, /\b0\.003/);
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'correct');
}

async function greedyLoop() {
  await openStep('ai', 'predicting-words', 'no-randomness');
  const panel = page.locator('.widget-next-word');
  const slider = panel.locator('input[type=range]');
  const text = panel.locator('.w-nw-text');
  const pick = panel.getByRole('button', { name: 'Model picks' });
  await pick.tap();
  await slider.press('Home');
  assert.equal(await text.innerText(), 'the');
  assert.equal(await panel.locator('button.w-nw-bar').count(), 0);
  await pick.tap();
  await panel.getByRole('button', { name: 'Undo' }).tap();
  for (let n = 0; n < 7; n++) await pick.tap();
  assert.equal(await text.innerText(), 'the cat sat on the cat sat on');
  assert.ok(await pick.isDisabled());
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'correct');
}

async function compareRates() {
  await openStep('ai', 'learning-by-descent', 'choose-rate');
  const lab = page.locator('.widget-descent-lab');
  const slider = lab.locator('input[type=range]');
  const step = lab.getByRole('button', { name: 'Take a step' });
  const figure = lab.locator('svg[aria-label]').first();
  await slider.press('Home');
  for (let n = 0; n < 9; n++) await slider.press('ArrowRight');
  assert.equal(await slider.inputValue(), '0.5');
  await step.tap();
  assert.ok(await step.isDisabled());
  assert.match(await figure.getAttribute('aria-label'), /Weight 4, error 0,.*after 1 step\./);
  // An old success must not be credited to the divergent rate.
  await slider.press('End');
  await slider.press('ArrowLeft');
  assert.equal(await slider.inputValue(), '1.05');
  assert.match(await figure.getAttribute('aria-label'), /Weight 1\.5, error 6\.25,.*after 0 steps/);
  await step.tap();
  assert.match(await figure.getAttribute('aria-label'), /Weight 6\.75, error 7\.56,.*after 1 step\./);
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'wrong');
}

async function statisticalCharts() {
  await page.setViewportSize(phone);
  await openStep('statistics', 'misleading-data', 'drawn-ratio');
  const bar = page.locator('.widget-axis-trick svg').first();
  assert.doesNotMatch(await bar.getAttribute('aria-label'), /times as tall|looks|×/);
  await openStep('inference', 'confidence-intervals', 'meaning');
  const chart = page.locator('.widget-interval-rain');
  await fits('.widget-interval-rain .ir-summary');
  assert.equal(await chart.locator('.ir-tally').innerText(), '94 of 100 contain the true mean');
  // Three endpoints in this fixed series used to be outside the chart.
  // The variable-width version must also fit the widest, smallest-sample run.
  const counts = await chart.evaluate(async (el) => {
    const { default: create } = await import('/src/widgets/interval-rain.js');
    const { makeRng } = await import('/src/core/rng.js');
    const visible = (root) => {
      const rect = root.querySelector('clipPath rect');
      const y = rect.y.baseVal.value;
      const h = rect.height.baseVal.value;
      return [...root.querySelectorAll('g[clip-path] line')].filter((line) =>
        [line.y1, line.y2].every((p) => p.baseVal.value >= y && p.baseVal.value <= y + h)).length;
    };
    const rain = create({
      mean: 40, sd: 12, n: 16, levels: [68, 95, 99.7], start: 100, y: [30, 50],
    }, { rng: makeRng(123) });
    const out = [visible(el), visible(rain.el)];
    rain.setState({ level: 99.7 });
    out.push(visible(rain.el));
    return out;
  });
  assert.deepEqual(counts, [100, 100, 100]);

  // A 0.1-point step is about a pixel wide on this screen.
  await openStep('inference', 'errors-and-power', 'threshold-drag');
  const adjust = page.locator('.pw-adjust');
  const more = adjust.getByRole('button', { name: /Increase/ });
  const less = adjust.getByRole('button', { name: /Decrease/ });
  await more.tap();
  await less.tap();
  assert.equal(await adjust.locator('output').textContent(), 'Threshold 3.3 points');
  for (let i = 0; i < 14; i++) await more.press('Enter');
  assert.equal(await adjust.locator('output').textContent(), 'Threshold 4.7 points');
  await page.locator('.player-primary').tap();
  await page.locator('.player-bottom[data-state="correct"]').waitFor({ timeout: 3000 });
  assert.ok(await less.isDisabled() && await more.isDisabled());

  await openStep('inference', 'forking-paths', 'p-hack');
  const tiles = page.locator('button.mt-tile');
  assert.equal(await tiles.count(), 20);
  assert.ok(await tiles.evaluateAll((buttons) => buttons.every((b) => {
    const box = b.getBoundingClientRect();
    return box.height >= 44 && box.width >= 44 && parseFloat(getComputedStyle(b).fontSize) >= 14 &&
      box.left >= 0 && box.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1;
  })), 'room for legible outcomes and a finger');
  const mood = page.getByRole('button', { name: /^Mood, Women/ });
  await mood.press('Space');
  assert.match(await mood.innerText(), /0\.026/);
  await page.getByRole('button', { name: 'Start again', exact: true }).tap();
  assert.doesNotMatch(await mood.innerText(), /0\.026/);
  await mood.tap();
  assert.match(await mood.getAttribute('aria-label'), /0\.026, significant/);
  assert.match(await page.locator('.widget-many-tests .w-readouts').innerText(), /2 of 20/);
}

async function nearbyMapMarkers() {
  await page.setViewportSize(phone);
  await openStep('world-ancient', 'writing', 'invented-where');
  const keys = page.locator('.widget-world-map .wm-choices');
  await keys.waitFor({ state: 'visible' });
  await fits('.wm-choices button', 44);
  for (const name of ['Hieroglyphs', 'Cuneiform', 'Maya glyphs']) {
    const choice = keys.getByRole('button', { name });
    await choice.tap();
    assert.equal(await choice.getAttribute('aria-pressed'), 'true');
    assert.equal(await keys.locator('[aria-pressed=true]').count(), 1);
    assert.ok((await page.locator('.wm-status').innerText()).includes(name));
  }
  await page.locator('.player-primary').tap();
  assert.equal(await page.locator('.player-bottom').getAttribute('data-state'), 'correct');
  assert.ok(await keys.isHidden());

  // Now use the same two nearby locations without showing their names.
  await page.evaluate(async () => {
    const { default: create } = await import('/src/widgets/world-map.js');
    const spec = window.__lemmaPlayer.debug.current().step.widget;
    const example = create({ ...spec, markerLabels: 'after' }, { announce() {}, onChange() {} });
    example.el.classList.add('widget-world-map');
    document.body.replaceChildren(example.el);
  });
  await keys.waitFor({ state: 'visible' });
  assert.deepEqual(await keys.locator('button').allTextContents(), ['A', 'B', 'C', 'D']);
  await keys.getByRole('button', { name: 'Marker B' }).tap();
  assert.match(await page.locator('.wm-status').innerText(), /marker B/);
  assert.doesNotMatch(await keys.innerText(), /Cuneiform|Hieroglyphs|Maya|Chinese/);
}

async function plotWithTouch() {
  await page.setViewportSize(phone);
  await openStep('statistics', 'correlation', 'plot-day');
  const point = page.locator('.widget-scatter-fit .w-handle');
  await point.evaluate((el) => el.closest('svg').scrollIntoView({ block: 'center', behavior: 'instant' }));
  const position = () => point.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  const start = await position();
  await point.press('ArrowRight');
  await point.press('ArrowUp');
  assert.match(await point.getAttribute('aria-valuetext'), /26, ice creams sold 75$/);
  const oneStep = await position();
  await point.press('ArrowLeft');
  await point.press('ArrowDown');

  // Real touch input matters. Mouse drags and dispatchEvent both missed
  // a pointercancel midway up the graph when the page started scrolling.
  const session = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  try {
    await send('touchStart', start);
    for (let i = 1; i <= 6; i++) {
      await send('touchMove', {
        x: start.x + (oneStep.x - start.x) * i / 3,
        y: start.y + (oneStep.y - start.y) * i,
      });
    }
    await send('touchEnd');
  } finally {
    await session.detach();
  }
  assert.match(await point.getAttribute('aria-valuetext'), /28, ice creams sold 200$/);
}

async function waveMeasurements() {
  // A reduced-motion learner needs to see the passage and the overlap,
  // including what happens before the final frame.
  await page.setViewportSize(phone);
  await openStep('physics-2', 'waves', 'teach-pulse');
  const rope = page.locator('.widget-rope-wave');
  const slider = rope.getByRole('slider');
  await slider.press('Home');
  for (let i = 0; i < 30; i++) await slider.press('ArrowRight');
  assert.match(await slider.getAttribute('aria-valuetext'), /1\.5 s.*6 m/);
  await openStep('physics-2', 'waves', 'watch-bead');
  const forward = rope.getByRole('button', { name: 'Next frame' });
  const positions = new Set();
  for (let i = 0; i < 8; i++) {
    await forward.tap();
    positions.add(await rope.locator('.w-hint').innerText());
  }
  assert.ok([...positions].some((s) => s.includes('above')));
  assert.ok([...positions].some((s) => s.includes('below')));
  await openStep('physics-2', 'waves', 'medium-test');
  const diagram = rope.getByRole('img');
  assert.doesNotMatch(await diagram.getAttribute('aria-label'), /metres per second|m\/s/);
  const pulse = rope.getByRole('button', { name: /^Send/ });
  await pulse.tap();
  await rope.getByRole('button', { name: 'tight rope' }).tap();
  await pulse.tap();
  assert.match(await rope.locator('.rw-trials').innerText(), /firm .*3 s\s+tight .*2 s/);
  await page.locator('.player-primary').tap();
  assert.equal(await page.evaluate(() => window.__lemmaPlayer.debug.current().state), 'correct');

  await openStep('physics-2', 'superposition', 'pulses');
  const pair = page.locator('.widget-wave-adder');
  for (const sign of ['crest', 'trough']) {
    if (sign === 'trough') await pair.getByRole('button', { name: 'B is a trough' }).tap();
    await pair.getByRole('button', { name: /^Play/ }).tap();
    const during = await pair.getByRole('slider').getAttribute('aria-valuetext');
    assert.match(during, sign === 'crest' ? /2 s, .* 40 cm/ : /2 s, .* 0 cm/);
    await pair.getByRole('button', { name: 'Show finish' }).tap();
    assert.match(await pair.locator('.w-hint').innerText(), /A is on the right and pulse B on the left/);
  }
  await openStep('physics-2', 'superposition', 'fret');
  assert.doesNotMatch(await page.locator('.widget-standing-wave svg').first().getAttribute('aria-label'), /hertz/i);
  await openStep('physics-2', 'light', 'teach-bend-rule');
  const ray = page.locator('.widget-light-ray');
  await ray.getByRole('slider').last().press('End');
  assert.match(await ray.innerText(), /all reflected/);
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
    await compareRates();
    await greedyLoop();
    await hingeGap();
    await softmaxTrials();
    await networkNumbers();
    await stopTraining();
    await attentionMask();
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
  await openStep('physics', 'position-and-velocity', 'match-target');
  const cart = page.locator('.widget-motion-graph svg').first();
  assert.match(await cart.getAttribute('aria-label'), /0 s, 0 m.*2 s, 4 m.*4 s, 4 m.*6 s, 10 m.*8 s, 2 m/);

  // A graph-only figure has no road end at 60 m. The old line fell
  // short of the labelled point on trips covering 70 m. Check both
  // signs of velocity too, using the actual SVG geometry in Chromium.
  const gaps = await page.evaluate(async () => {
    const { default: create } = await import('/src/widgets/ramp-roll.js');
    return [[4, 4, 5], [24, -4, 5], [-10, 2, 4], [-2, -1, 4]].map(([v0, a, duration]) => {
      const points = [{ t: 0, v: v0 }, { t: duration, v: v0 + a * duration }];
      const graph = create({
        scene: 'none', static: true, v0, a, duration, points,
        vMin: v0 < 0 ? -12 : 0, vMax: v0 < 0 ? 0 : 28,
      }, {});
      const path = graph.el.querySelector('svg path');
      const end = path.getPointAtLength(path.getTotalLength());
      const last = Array.from(graph.el.querySelectorAll('svg circle')).at(-1);
      return Math.hypot(end.x - last.cx.baseVal.value, end.y - last.cy.baseVal.value);
    });
  });
  assert.ok(gaps.every((gap) => gap < 0.1), `Line must reach marked velocity, gaps ${gaps}`);
  await waveMeasurements();
  await plotWithTouch();
  await statisticalCharts();
  await nearbyMapMarkers();
  assert.deepEqual(errors, []);
  console.log('Lesson controls fit at both font sizes. Rotation kept keyboard focus and selection.');
} finally {
  await browser.close();
  server.close();
}
