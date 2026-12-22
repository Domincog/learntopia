// Independent checks of Food Science, lessons 4 to 6: "Dry Enough to Keep", "Acid, Heat and Cold", "A Safe Kitchen".
//
// 1. Structure: ids match course.js, step counts, a teaching screen before every graded step, review steps stand alone.
// 2. A second, separately typed table of the key facts (each with its source) is compared with the tables in
//    content/courses/food-science/helpers-preserve.js and with the words on the screens.
// 3. Every generated question is re-solved from its own wording: the numbers are parsed out of the text the
//    learner sees and the answer is worked out again here.
// 4. Sorting, matching and ordering steps are re-derived from the numbers printed on their cards.
// 5. The water-activity widget: its rules as pure functions, and the three steps that use it.
// 6. Care: no request for the learner's own data, the sober steps, botulism wording, national figures only on
//    ungraded teaching screens, no home-preserving procedure, style.
//
//   node --test tests/food-science-preserve.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, resolveStep } from '../src/player/normalize.js';
import { makeRng } from '../src/core/rng.js';
import course from '../content/courses/food-science/course.js';
import * as H from '../content/courses/food-science/helpers-preserve.js';
import { LIMITS, awText, snapAw, whatGrows, zoneOf, foodRange, foodsAt, describe, waterMoves, pairAt, examples } from '../src/widgets/water-activity.js';

const SEEDS = 300;
const LESSONS = ['water-activity', 'acid-heat-cold', 'kitchen-safety'];
/** Every generated step. Each one is re-derived below; the last test keeps this list complete. */
const GENERATED = {
  'water-activity': ['ladder-read', 'which-way'],
  'acid-heat-cold': ['ph-times', 'freezer-clock'],
  'kitchen-safety': ['thermo-read', 'time-out'],
};
const tested = new Set();

const lessons = {};
for (const id of LESSONS) {
  const mod = await import(`../content/courses/food-science/lessons/${id}.js`);
  lessons[id] = normalizeLesson(mod.default, 'food-science', id);
}

const raw = (lesson, id) => {
  const step = lessons[lesson].steps.find((s) => s.id === id);
  assert.ok(step, `step ${lesson}/${id} exists`);
  return step;
};
const one = (lesson, id) => resolveStep(raw(lesson, id), makeRng(1), id);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const grab = (re, text, msg) => { const m = re.exec(text); assert.ok(m, `${msg || 'pattern'} ${re} not found in: ${text}`); return m.slice(1); };
const role = (s) => (s.type === 'info' ? 'teach' : s.mode === 'predict' ? 'predict' : s.type === 'reflect' ? 'reflect' : s.graded ? 'graded' : 'explore');

/** Every string a learner can see in a resolved step (drawing markup and internal ids excluded). */
function visible(step) {
  const out = [];
  const skip = new Set(['content', 'type', 'id', 'viewBox', 'mode', 'kind', 'tone', 'zone']);
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!skip.has(key)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object' && !(v instanceof RegExp)) for (const k of Object.keys(v)) walk(v[k], k);
  };
  walk(step, '');
  return out;
}
/** [raw step, all its visible text] for every step of a lesson, generated steps over several seeds. */
function* resolvedSteps(lesson, seeds = [1, 2, 3, 4, 5, 6, 7, 8]) {
  for (const s of lessons[lesson].steps) {
    for (const seed of (s.gen ? seeds : [1])) {
      const r = resolveStep(s, makeRng(seed), s.id);
      yield [r, flat(visible(r).join(' '))];
    }
  }
}

/** Run a generated step with many seeds and hand each concrete step (and the generator's raw output) to `verify`. */
function eachVariant(lesson, id, verify, n = SEEDS) {
  const step = raw(lesson, id);
  assert.equal(typeof step.gen, 'function', `${lesson}/${id} is generated`);
  assert.ok(GENERATED[lesson].includes(id), `${lesson}/${id} is listed in GENERATED`);
  tested.add(`${lesson}/${id}`);
  const texts = new Set();
  for (let k = 0; k < n; k++) {
    const seed = 9001 + k * 7919;
    const s = resolveStep(step, makeRng(seed), id);
    const made = step.gen(makeRng(seed));
    const text = flat(s.text);
    texts.add(text);
    try {
      for (const str of visible(s)) assert.ok(!/undefined|NaN|\[object/.test(str), `stray value in: ${str}`);
      if (s.type === 'numeric') {
        const slips = (made.wrong || []).map((w) => Number(w[0]));
        const all = [s.answer, ...slips];
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.notEqual(all[i], all[j], `answer and slips must differ: ${all.join(', ')}`);
      }
      if (s.type === 'choice') {
        assert.equal(s.options.filter((o) => o.correct).length, 1, 'exactly one correct option');
        assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, 'no duplicate options');
      }
      assert.ok(s.explain.length > 20, 'has an explanation');
      assert.ok((s.hints || []).length >= 1, 'has a hint');
      verify(s, text, made);
    } catch (err) { err.message = `${lesson}/${id} (seed ${k}): ${err.message}\n  text: ${text}`; throw err; }
  }
  return texts.size;
}
const correctText = (s) => flat(s.options.find((o) => o.correct).text);

/* ------------------------------------------------------- 1. structure */

test('the three lessons are the ones course.js lists, in order, with the agreed shape', () => {
  const listed = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
  assert.deepEqual(listed.slice(3, 6), LESSONS, 'lessons 4, 5 and 6 of the syllabus');
  for (const id of LESSONS) {
    const L = lessons[id];
    assert.equal(L.id, id);
    const steps = L.steps.map((s) => resolveStep(s, makeRng(1), s.id));
    assert.ok(steps.length >= 12 && steps.length <= 18, `${id}: ${steps.length} steps`);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length, `${id}: step ids are unique`);
    const roles = steps.map(role);
    assert.equal(roles[0], 'predict', `${id} opens with a prediction`);
    assert.equal(roles.filter((r) => r === 'predict').length, 1, `${id}: one prediction`);
    for (let i = 2; i < roles.length; i++) assert.ok(!(roles[i] === 'teach' && roles[i - 1] === 'teach' && roles[i - 2] === 'teach'), `${id}: three teaching screens in a row at ${steps[i].id}`);
    assert.ok(['reflect', 'graded'].includes(roles.at(-1)), `${id} ends with a reflection or a mixed check`);
    assert.ok(L.recap.length >= 3 && L.recap.length <= 5, `${id}: recap of 3 to 5 lines`);
    assert.match(L.next, /^Next: /, `${id}: a line that points to the next lesson`);
    // at least two steps where the learner does something other than pick an option
    const doing = steps.filter((s) => ['interact', 'bucket', 'match', 'order', 'numeric', 'fill', 'reflect'].includes(s.type));
    assert.ok(doing.length >= 2, `${id}: steps that are not pick-an-option`);
    // review steps: 2 to 4, graded, explained, never a prediction, an info screen or a reflection
    const review = steps.filter((s) => s.review);
    assert.ok(review.length >= 2 && review.length <= 4, `${id}: ${review.length} review steps`);
    for (const s of review) {
      assert.equal(role(s), 'graded', `${id}/${s.id}: a review step is graded`);
      assert.ok(s.explain && s.explain.length > 40, `${id}/${s.id}: a review step explains its answer`);
      assert.ok(!/lesson \d|last screen|above|earlier|as you saw/i.test(flat(s.text)), `${id}/${s.id}: a review step stands alone`);
    }
  }
  assert.match(lessons['water-activity'].next, /acid, heat and cold/i);
  assert.match(lessons['acid-heat-cold'].next, /kitchen/i);
  assert.match(lessons['kitchen-safety'].next, /allergy/i);
});

test('teach before you ask', () => {
  for (const id of LESSONS) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(1), s.id));
    const roles = steps.map(role);
    const firstGraded = roles.indexOf('graded');
    const firstTaught = roles.indexOf('teach');
    assert.ok(firstTaught >= 0 && firstTaught < firstGraded, `${id}: a teaching screen comes before the first graded step`);
    // never more than two graded steps in a row without a teaching screen or an exploration between them
    let run = 0;
    roles.forEach((r, i) => { run = r === 'graded' ? run + 1 : 0; assert.ok(run <= 2, `${id}: three graded steps in a row at ${steps[i].id}`); });
    // every graded step has a teaching screen or an exploration within the three steps before it
    roles.forEach((r, i) => {
      if (r !== 'graded') return;
      assert.ok(roles.slice(Math.max(0, i - 3), i).some((x) => x === 'teach' || x === 'explore'), `${id}/${steps[i].id}: taught shortly before it is asked`);
    });
  }
  // Each term is introduced in bold on a teaching screen before a graded step uses the word.
  const TERMS = {
    'water-activity': [['water activity', /water activity/i]],
    'acid-heat-cold': [['pH scale', /\bpH\b/], ['Pasteurising', /pasteuris/i], ['Low-acid foods', /low-acid/i], ['spores', /\bspores?\b/i]],
    'kitchen-safety': [['cross-contamination', /cross-contamination/i], ['food thermometer', /thermometer/i]],
  };
  for (const [id, terms] of Object.entries(TERMS)) {
    const steps = lessons[id].steps.map((s) => resolveStep(s, makeRng(1), s.id));
    for (const [term, word] of terms) {
      const taughtAt = steps.findIndex((s) => s.type === 'info' && s.text.includes(`**${term}**`));
      assert.ok(taughtAt >= 0, `${id}: "${term}" is introduced in bold on a teaching screen`);
      const usedAt = steps.findIndex((s) => role(s) === 'graded' && word.test(visible({ text: s.text, options: s.options, items: s.items, pairs: s.pairs, buckets: s.buckets }).join(' ')));
      if (usedAt >= 0) assert.ok(taughtAt < usedAt, `${id}: "${term}" is taught (step ${taughtAt + 1}) before it is asked about (step ${usedAt + 1})`);
    }
  }
  // a worked example comes before each calculation
  const before = (id, teach, ask) => assert.ok(lessons[id].steps.findIndex((s) => s.id === teach) < lessons[id].steps.findIndex((s) => s.id === ask), `${id}: ${teach} before ${ask}`);
  for (const [id, teach, ask] of [['water-activity', 'teach-ladder', 'ladder-read'], ['water-activity', 'teach-move', 'which-way'], ['acid-heat-cold', 'teach-ten', 'ph-times'], ['acid-heat-cold', 'teach-cold', 'freezer-clock'], ['kitchen-safety', 'teach-chill', 'time-out'], ['kitchen-safety', 'teach-cook', 'thermo-read']]) {
    before(id, teach, ask);
    if (ask !== 'thermo-read') assert.match(raw(id, teach).text, /:::example/, `${id}/${teach} has a worked example`);
  }
});

test('choices: one right answer (or a marked set), no duplicates, feedback on wrong options of graded steps', () => {
  for (const id of LESSONS) {
    for (const s0 of lessons[id].steps) {
      const s = resolveStep(s0, makeRng(3), s0.id);
      if (s.type !== 'choice' && s.type !== 'multi') continue;
      const right = s.options.filter((o) => o.correct);
      if (s.type === 'choice') assert.equal(right.length, 1, `${id}/${s.id}: one right answer`);
      else assert.ok(right.length >= 2 && right.length < s.options.length, `${id}/${s.id}: some right, some wrong`);
      assert.equal(new Set(s.options.map((o) => flat(o.text))).size, s.options.length, `${id}/${s.id}: no duplicate options`);
      if (s.mode === 'predict') continue;
      for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 20, `${id}/${s.id}: wrong option "${o.text}" says why`);
      assert.ok(!s.options.some((o) => /all of the above|none of the above/i.test(o.text)), `${id}/${s.id}`);
    }
  }
});

/* ------------------------------------------------------- 2. double entry */

// Typed in from the sources, independently of helpers-preserve.js.
const FACTS = {
  // Beuchat 1981 as tabulated in Kansas State University MF3674 (2024); US FDA, Water Activity (aw) in Foods (1984)
  ladder: [['bacteria', 0.91], ['staph', 0.86], ['moulds', 0.80], ['specialists', 0.60]],
  // USDA FoodData Central, SR Legacy: white bread 36.4, jams and preserves 30.5, honey 17.1 g water per 100 g
  water: { bread: 36, jam: 30, honey: 17 },
  // IFT/FDA 2001, table 3-1; Beuchat 1981; FDA 1984; Chirife et al. 2006 (honey). [lowest, highest] the sources allow.
  awWindows: {
    meat: [0.98, 1.0], fruit: [0.97, 1.0], bread: [0.93, 0.97], sausage: [0.82, 0.95], jam: [0.75, 0.82], dried: [0.55, 0.80], honey: [0.48, 0.62], crackers: [0.10, 0.30],
  },
  // Finn et al., Front. Microbiol. 2013; CDC raw flour page 2025; CDC outbreak notice 2023
  dry: { chocolateMonths: 19, formulaMonths: 15, years: [2016, 2019, 2021, 2023], ill2023: 14, states2023: 13 },
  // FDA, Approximate pH of Foods (2007); IFT/FDA 2001 table 3-3. [lowest, highest] the two lists allow.
  phWindows: {
    'lemon juice': [2.0, 2.6], vinegar: [2.4, 3.4], apples: [3.3, 4.0], yoghurt: [3.8, 4.2], tomatoes: [4.1, 4.9], carrots: [5.88, 6.4],
    'minced beef': [5.1, 6.2], chicken: [6.2, 6.4], milk: [6.3, 6.8], 'egg white': [7.6, 9.5],
  },
  phSort: { 'Dill pickles': [3.2, 3.7], Strawberries: [3.0, 3.9], 'Orange juice': [3.3, 4.19], Yoghurt: [3.8, 4.2], 'Green beans': [5.6, 5.6], 'Tinned tuna': [5.9, 6.2], Mushrooms: [6.0, 6.7], Sweetcorn: [5.9, 7.3] },
  botulinumPh: 4.6,                        // WHO botulism fact sheet 2023; IFT/FDA 2001 table 3-5
  pasteurise: [[63, 30 * 60], [72, 15]],   // °C, seconds: 21 CFR 1240.61; Codex CAC/RCP 57-2004
  fsa: [[60, 45 * 60], [65, 10 * 60], [70, 2 * 60], [75, 30], [80, 6]],   // UK FSA, Cooking your food (2017)
  retort: 121,                             // 21 CFR 113 (250 °F)
  botulism: { honeyMonths: 12, fatal: [5, 10] },   // WHO 2023; CDC 2026
  freezer: -18,                            // FDA 2023 (0 °F); UK FSA
  zones: [[4, 60, 40, 140], [8, 63], [5, 60]],   // USDA/CDC; UK FSA; WHO Five Keys
  keys: ['Keep clean', 'Separate raw and cooked', 'Cook thoroughly', 'Keep food at safe temperatures', 'Use safe water and raw materials'],   // WHO 2001/2006
  handwash: 20,                            // CDC 2025
  chickenSinks: 60, chickenYear: 2019,     // USDA FSIS observational study, August 2019
  cook: { usPoultryC: 74, usPoultryF: 165, usMinceC: 71, usMinceF: 160, fsa: [70, 2], fsaAlt: [75, 30], who: 70 },
  chill: { usHours: 2, usHotHours: 1, usHotC: 32, usHotF: 90, ukHours: [1, 2], whoHours: 2 },
  rice: { hours: 1, days: 1 },             // Food Standards Scotland; UK FSA fact checker 2026
  mouldCm: 2.5,                            // USDA FSIS, Molds on Food (1 inch)
};
const f2c = (f) => (f - 32) * 5 / 9;

test('the helper tables agree with an independent table of the key facts', () => {
  // the ladder, in the helper and in the widget
  for (const [id, min] of FACTS.ladder) {
    assert.equal(H.AW_LIMITS[id], min, `ladder ${id}`);
    assert.equal(LIMITS.find((l) => l.id === id).min, min, `widget ladder ${id}`);
  }
  assert.deepEqual(LIMITS.map((l) => l.id), FACTS.ladder.map((l) => l[0]), 'the widget lists the rungs from the top down');
  assert.deepEqual(H.WATER_CONTENT, FACTS.water);
  // every food on the scale lies inside the window the sources give, and the rows run from wet to dry
  for (const food of H.AW_FOODS) {
    const [lo, hi] = Array.isArray(food.aw) ? food.aw : [food.aw, food.aw];
    const [wLo, wHi] = FACTS.awWindows[food.id];
    assert.ok(lo >= wLo - 1e-9 && hi <= wHi + 1e-9 && lo <= hi, `${food.label}: ${lo} to ${hi} lies within ${wLo} to ${wHi}`);
  }
  const mids = H.AW_FOODS.map((f) => foodRange(f).mid);
  assert.deepEqual(mids, mids.slice().sort((a, b) => b - a), 'foods are listed from wet to dry');
  // the before-and-after arrows all point down the scale, and end inside the range of the kept food
  const ends = { raisins: 'dried', 'milk powder': 'crackers', jam: 'jam', 'dry sausage': 'sausage' };
  for (const m of H.AW_MOVES) {
    assert.ok(m.from > m.to && m.from >= 0.97, `${m.label} goes down the scale from a fresh food`);
    const key = Object.keys(ends).find((k) => m.label.includes(k));
    const [wLo, wHi] = FACTS.awWindows[ends[key]];
    assert.ok(m.to >= wLo && m.to <= wHi, `${m.label} ends at ${m.to}, inside ${wLo} to ${wHi}`);
  }
  // sample foods: each lies in the zone it is filed under, and never on a rung
  const zoneHere = (aw) => { for (const [id, min] of FACTS.ladder) if (Math.round(aw * 100) >= Math.round(min * 100)) return id; return 'none'; };
  for (const sample of H.AW_SAMPLES) {
    assert.equal(sample.zone, zoneHere(sample.aw), `${sample.food} at ${sample.aw}`);
    assert.ok(!FACTS.ladder.some(([, min]) => Math.abs(min - sample.aw) < 0.005), `${sample.food} does not sit on a rung`);
    // The sources disagree about Staphylococcus aureus between 0.83 (ICMSF 1996, growth recorded) and 0.86 (most
    // tables), with 0.85 in US rules. No graded sample may sit in that band: its answer would depend on the source.
    assert.ok(Math.round(sample.aw * 100) < 83 || Math.round(sample.aw * 100) > 86, `${sample.food} at ${sample.aw} lies outside the contested band 0.83 to 0.86`);
  }
  for (const z of ['bacteria', 'staph', 'moulds', 'specialists', 'none']) assert.ok(H.AW_SAMPLES.filter((s) => s.zone === z).length >= 2, `at least two sample foods in zone ${z}`);
  assert.equal(H.DRY_SURVIVAL.chocolateMonths, FACTS.dry.chocolateMonths);
  assert.equal(H.DRY_SURVIVAL.formulaMonths, FACTS.dry.formulaMonths);
  assert.deepEqual(H.DRY_SURVIVAL.flourOutbreakYears, FACTS.dry.years);
  assert.deepEqual(H.DRY_SURVIVAL.flour2023, { ill: FACTS.dry.ill2023, states: FACTS.dry.states2023 });
  // the sealed-pack illustration: water leaves the higher water activity, both end between the two, contents stay apart
  const [a, b] = H.PACK_DEMO.pair;
  assert.ok(a.aw > H.PACK_DEMO.settle && H.PACK_DEMO.settle > b.aw, 'the pack settles between the two water activities');
  assert.ok(a.endWater < a.water && b.endWater > b.water && a.endWater > b.endWater, 'the wetter food gives up water and still holds more');
  assert.ok(H.PACK_DEMO.settle < 0.6, 'nothing grows in the settled pack');

  // pH
  for (const food of H.PH_FOODS) {
    const [wLo, wHi] = FACTS.phWindows[food.label];
    assert.ok(food.ph[0] >= wLo - 0.11 && food.ph[1] <= wHi + 1e-9 && food.ph[0] < food.ph[1], `${food.label}: pH ${food.ph.join(' to ')} within ${wLo} to ${wHi}`);
  }
  for (const item of H.PH_SORT) {
    const [wLo, wHi] = FACTS.phSort[item.food];
    assert.ok(item.ph >= wLo && item.ph <= wHi, `${item.food}: pH ${item.ph} within ${wLo} to ${wHi}`);
    assert.ok(wHi <= FACTS.botulinumPh || wLo > FACTS.botulinumPh, `${item.food}: its whole range lies on one side of the line`);
  }
  assert.equal(H.BOTULINUM_PH, FACTS.botulinumPh);
  const round = Object.fromEntries(H.PH_ROUND.map((p) => [p.name, p.ph]));
  assert.deepEqual(round, { 'lemon juice': 2, vinegar: 3, yoghurt: 4, 'a banana': 5, 'a carrot': 6, 'pure water': 7 });
  // heat
  const seconds = (t) => { const [n, unit] = grab(/^(\d+) (minutes|seconds)$/, t); return Number(n) * (unit === 'minutes' ? 60 : 1); };
  assert.deepEqual(H.PASTEURISE.map((p) => [p.c, seconds(p.time)]), FACTS.pasteurise);
  assert.deepEqual(H.FSA_EQUIVALENTS.map((p) => [p.c, seconds(p.time)]), FACTS.fsa);
  for (const list of [FACTS.pasteurise, FACTS.fsa]) for (let i = 1; i < list.length; i++) assert.ok(list[i][0] > list[i - 1][0] && list[i][1] < list[i - 1][1], 'hotter is always shorter');
  assert.equal(H.RETORT_C, FACTS.retort);
  assert.equal(Math.round(f2c(250)), FACTS.retort, '250 °F is 121 °C');
  assert.deepEqual(H.BOTULISM, { honeyMonths: FACTS.botulism.honeyMonths, fatalPercent: FACTS.botulism.fatal });
  assert.equal(H.FREEZER_C, FACTS.freezer);
  assert.equal(Math.round(f2c(0)), FACTS.freezer, '0 °F is −18 °C');
  // the warm band, as each body draws it
  assert.deepEqual(H.DANGER_ZONE.map((z) => [z.lo, z.hi]), FACTS.zones.map((z) => z.slice(0, 2)));
  assert.equal(Math.round(f2c(FACTS.zones[0][2])), FACTS.zones[0][0]);
  assert.equal(Math.round(f2c(FACTS.zones[0][3])), FACTS.zones[0][1]);
  for (const z of H.DANGER_ZONE) {
    assert.ok(z.band.startsWith(`${z.lo} to ${z.hi} °C`), z.band);
    assert.match(z.body, /\((?:[^()]*, )?\d{4}\)$/, `${z.body} names its year`);
  }
  assert.match(H.DANGER_ZONE[0].body, /United States/); assert.match(H.DANGER_ZONE[1].body, /United Kingdom/); assert.match(H.DANGER_ZONE[2].body, /WHO/);

  // the kitchen
  assert.deepEqual(H.FIVE_KEYS.map((k) => k.key), FACTS.keys);
  assert.equal(H.HANDWASH_SECONDS, FACTS.handwash);
  assert.deepEqual(H.CHICKEN_WASH, { sinkPercent: FACTS.chickenSinks, studyYear: FACTS.chickenYear });
  const [us, uk, who] = H.COOK_TEMPS;
  assert.equal(us.poultry, `${FACTS.cook.usPoultryC} °C (${FACTS.cook.usPoultryF} °F)`);
  assert.equal(us.mince, `${FACTS.cook.usMinceC} °C (${FACTS.cook.usMinceF} °F)`);
  assert.equal(Math.round(f2c(FACTS.cook.usPoultryF)), FACTS.cook.usPoultryC);
  assert.equal(Math.round(f2c(FACTS.cook.usMinceF)), FACTS.cook.usMinceC);
  assert.equal(uk.poultry, `${FACTS.cook.fsa[0]} °C for ${FACTS.cook.fsa[1]} minutes, or ${FACTS.cook.fsaAlt[0]} °C for ${FACTS.cook.fsaAlt[1]} seconds`);
  assert.equal(who.poultry, `${FACTS.cook.who} °C`);
  for (const t of [...H.COOK_TEMPS, ...H.CHILL_TIMES, ...H.RICE_RULES, ...H.MOULD_RULES]) assert.match(t.body, /\d{4}\)$/, `${t.body} names its year`);
  assert.match(H.CHILL_TIMES[0].rule, new RegExp(`within ${FACTS.chill.usHours} hours, or within ${FACTS.chill.usHotHours} hour where it is hotter than ${FACTS.chill.usHotC} °C \\(${FACTS.chill.usHotF} °F\\)`));
  assert.equal(Math.round(f2c(FACTS.chill.usHotF)), FACTS.chill.usHotC);
  assert.match(H.CHILL_TIMES[1].rule, new RegExp(`within ${FACTS.chill.ukHours[0]} to ${FACTS.chill.ukHours[1]} hours`));
  assert.match(H.CHILL_TIMES[2].rule, new RegExp(`no more than ${FACTS.chill.whoHours} hours`));
  assert.match(H.RICE_RULES[0].rule, new RegExp(`within ${FACTS.rice.hours} hour, eaten within ${FACTS.rice.days} day`));
  assert.equal(H.MOULD_TRIM_CM, FACTS.mouldCm);
  // the example chart of the thermometer question carries the figures of the first row of the table
  for (const row of H.EXAMPLE_CHART) assert.equal(row.target, row.group === 'poultry' ? FACTS.cook.usPoultryC : FACTS.cook.usMinceC);
});

test('the facts as the screens state them', () => {
  const t = (lesson, id) => flat(one(lesson, id).text);
  const e = (lesson, id) => flat(one(lesson, id).explain);
  // lesson 4
  assert.match(t('water-activity', 'hook'), /about 17 g of every 100 g of honey is water/);
  assert.match(e('water-activity', 'hook'), /treat that as a legend/, 'the tomb story is not stated as fact');
  assert.match(t('water-activity', 'teach-free'), /\| Bread \| 36 g \| days \| \| Jam \| 30 g \| months \| \| Honey \| 17 g \| years \|/);
  assert.match(t('water-activity', 'teach-scale'), /written \$a_w\$ and read "water activity"/);
  assert.match(t('water-activity', 'teach-scale'), /\*\*1\.00\*\* is pure water/);
  assert.match(t('water-activity', 'teach-scale'), /bread is at about 0\.95, honey below 0\.60/);
  for (const [id, aw] of [['bread', 0.95], ['honey', 0.59]]) { const [lo, hi] = FACTS.awWindows[id]; assert.ok(aw >= lo && aw <= hi, `${id} at ${aw} is inside the range the sources give`); }
  const ladder = t('water-activity', 'teach-ladder');
  for (const row of ['**0.91** to 1.00', '**0.86** to 0.90', '**0.80** to 0.85', '**0.60** to 0.79', 'below 0.60 | nothing']) assert.ok(ladder.includes(row), `ladder row ${row}`);
  // what a rung means is said before the first graded use. The figures the sources give for Staphylococcus aureus
  // (0.86 in most tables, 0.85 in several countries' rules, 0.83 recorded by ICMSF 1996) come where a margin matters
  assert.match(ladder, /rounded from reference tables, and the tables differ a little\. Read each rung as "about here"/);
  assert.ok(!/0\.83/.test(ladder), 'the ladder screen gives one figure for each rung');
  assert.match(e('water-activity', 'dry-meat'), /A real maker leaves a margin\..*lowest value at which growth has been found when everything else suits the microbe.*most tables give 0\.86.*down to 0\.83.*line at 0\.85/);
  assert.deepEqual(one('water-activity', 'dry-meat').solution, { aw: 0.82 }, 'the shown solution is clear of the band where the sources differ');
  // the join with lesson 2 ("in balance"), and the case the generated question asks about
  assert.match(t('water-activity', 'teach-move'), /That is the "balance" of lesson 2, made exact/);
  assert.match(t('water-activity', 'teach-move'), /The food that holds more water can even be the one that takes water in/);
  assert.match(t('water-activity', 'teach-survive'), /recovered alive from chocolate after 19 months/);
  assert.match(t('water-activity', 'teach-survive'), /health agencies have traced several outbreaks of illness to raw flour\. That is why agencies advise against eating raw dough/);
  assert.match(t('water-activity', 'teach-survive'), /your national food agency's guidance is the one to follow/);
  assert.match(t('water-activity', 'teach-move'), /\| Raisins \| 17% \| 0\.62 \| \| Cereal flakes \| 5% \| 0\.20 \|/);
  assert.match(t('water-activity', 'teach-move'), /"17% water" means 17 g of water in every 100 g/);
  assert.match(e('water-activity', 'pack'), /Both end at a water activity of 0\.45\..*raisins still hold 12% water and the flakes 8%/);
  // lesson 5
  assert.match(e('acid-heat-cold', 'hook'), /heated to about 121 °C/);
  assert.match(t('acid-heat-cold', 'teach-ph'), /from \*\*0 to 14\*\*.*\*\*7 is neutral\*\*.*\*\*Below 7 is acid\*\*, and the lower the number, the more acid/);
  assert.match(t('acid-heat-cold', 'teach-ten'), /10 × 10 = \*\*100\*\*/);
  assert.match(t('acid-heat-cold', 'teach-ten'), /Three steps are 10 × 10 × 10 = 1,000 times/);
  assert.match(t('acid-heat-cold', 'teach-line'), /more acid than pH 4\.6, it cannot grow and cannot make its toxin/);
  assert.match(t('acid-heat-cold', 'teach-heat'), /\*\*63 °C for 30 minutes\*\*, or at \*\*72 °C for 15 seconds\*\*/);
  assert.match(t('acid-heat-cold', 'teach-heat'), /\| United Kingdom \(Food Standards Agency, 2017\) \| Held for \| \|---\|---\| \| 60 °C \| 45 minutes \| \| 70 °C \| 2 minutes \| \| 80 °C \| 6 seconds \|/);
  // a temperature between the two equal treatments needs a time between theirs
  assert.match(t('acid-heat-cold', 'heat-trade'), /\*\*63 °C for 30 minutes\*\*, or \*\*72 °C for 15 seconds\*\*.*holds the milk at \*\*68 °C\*\*/);
  assert.ok(63 < 68 && 68 < 72);
  assert.equal(correctText(one('acid-heat-cold', 'heat-trade')), 'Longer than 15 seconds, but less than 30 minutes');
  assert.match(t('acid-heat-cold', 'teach-levels'), /never gets hotter than 100 °C/);
  assert.match(t('acid-heat-cold', 'teach-cold'), /about −18 °C \(18 degrees below the freezing point of water\)/);
  assert.match(t('acid-heat-cold', 'teach-cold'), /1 \+ 2 = \*\*3 hours\*\*/);
  const zone = t('acid-heat-cold', 'teach-zone');
  assert.match(zone, /\| United States \(USDA and CDC, 2025\) \| 4 to 60 °C \(40 to 140 °F\) \| 4 °C \(40 °F\) or colder \|/);
  assert.match(zone, /\| United Kingdom \(Food Standards Agency, 2017\) \| 8 to 63 °C \| 0 to 5 °C \|/);
  assert.match(zone, /\| WHO, Five Keys to Safer Food \(2006\) \| 5 to 60 °C \| below 5 °C \|/);
  assert.match(zone, /follow the food agency of the country you live in/);
  // lesson 6
  assert.match(e('kitchen-safety', 'hook'), /about 60 in every 100 left bacteria from it in the sink/);
  assert.match(t('kitchen-safety', 'teach-clean'), /at least 20 seconds/);
  assert.match(t('kitchen-safety', 'teach-clean'), /United States Department of Agriculture \(2019\)/);
  assert.match(t('kitchen-safety', 'teach-keys'), /guidance of your own food agency is the one to follow/);
  const cook = t('kitchen-safety', 'teach-cook');
  assert.match(cook, /\| United States \(USDA and CDC, 2025\) \| 74 °C \(165 °F\) \| 71 °C \(160 °F\) \|/);
  assert.match(cook, /\| United Kingdom \(Food Standards Agency, 2017\) \| 70 °C for 2 minutes, or 75 °C for 30 seconds \|/);
  assert.match(flat(one('kitchen-safety', 'which-key').pairs[2][0]), /hot right through to the centre/);
  assert.match(cook, /about one in four beef burgers turned brown inside before they were hot enough/);
  assert.match(cook, /Follow your own country's agency/);
  // Where the bodies differ, the screen says so: checks by eye (UK FSA, Cooking your food, 2017: no pink meat,
  // juices run clear, steaming hot) against "colour cannot be relied on" (USDA FSIS and CDC, 2025).
  assert.match(cook, /Without a thermometer the advice differs too: the United Kingdom's agency \(2017\) describes checks by eye \(no pink meat, clear juices, steaming hot\), while the United States' agencies \(2025\) say colour cannot be relied on/);
  assert.ok(!lessons['kitchen-safety'].recap.some((r) => /Colour is not a test/.test(r)), 'the recap does not state one country\'s position as the rule');
  assert.match(t('kitchen-safety', 'teach-chill'), /40 \+ 50 = \*\*90 minutes\*\*/);
  assert.match(t('kitchen-safety', 'teach-leftovers'), /\| United Kingdom \(Food Standards Agency, 2026\) \| chilled within 1 hour, eaten within 1 day, reheated only once \|/);
  assert.match(t('kitchen-safety', 'teach-doubt'), /\*\*when in doubt, throw it out\.\*\*/);
  assert.match(t('kitchen-safety', 'teach-doubt'), /at least 2\.5 cm is cut away/);
});

/* ------------------------------------------------------- 3. generated steps, re-solved from their wording */

test('water activity: generated steps', () => {
  // ladder-read: the limits and the food's value are read out of the question; the zone is found by counting rungs
  const answers = { 4: /^Almost everything/, 3: /^\*Staphylococcus aureus\*, moulds and yeasts, but not most bacteria/, 2: /^Moulds and yeasts, but no bacteria/, 1: /^Only a few specialist/, 0: /^Nothing$/ };
  const zonesSeen = new Set();
  const n1 = eachVariant('water-activity', 'ladder-read', (s, text) => {
    const [b, st, m, sp] = grab(/most bacteria need (0\.\d\d) or more, \*Staphylococcus aureus\* (0\.\d\d), most moulds and yeasts (0\.\d\d), a few specialist moulds and yeasts (0\.\d\d)\. Below (?:0\.\d\d) nothing grows/, text).map(Number);
    assert.deepEqual([b, st, m, sp], FACTS.ladder.map((l) => l[1]), 'the question states the ladder');
    const [aw] = grab(/has a water activity of (0\.\d\d)\. What can grow in it\?/, text).map(Number);
    const rungsReached = [b, st, m, sp].filter((min) => Math.round(aw * 100) >= Math.round(min * 100)).length;
    assert.match(correctText(s), answers[rungsReached], `at ${aw}, ${rungsReached} rungs are reached`);
    assert.equal(s.options.length, 5);
    assert.ok(![b, st, m, sp].includes(aw), 'the value is never on a rung');
    assert.ok(aw < 0.83 - 1e-9 || aw > 0.86 + 1e-9, `${aw} is outside 0.83 to 0.86, where the sources differ about Staphylococcus aureus`);
    assert.ok(s.explain.includes(aw.toFixed(2)), 'the explanation names the value');
    zonesSeen.add(rungsReached);
  });
  assert.equal(zonesSeen.size, 5, 'all five answers occur');
  assert.ok(n1 >= 15, `ladder-read: ${n1} variants`);

  // which-way: the table is parsed; water leaves the row with the higher water activity
  const kinds = { conflict: 0, agree: 0, level: 0 };
  const n2 = eachVariant('water-activity', 'which-way', (s, text) => {
    const rowsFound = [...text.matchAll(/\| ([A-Z][a-z -]+) \| (\d+)% \| (0\.\d\d) \|/g)].map((m) => ({ name: m[1].toLowerCase(), water: Number(m[2]), aw: Number(m[3]) }));
    assert.equal(rowsFound.length, 2, 'two rows in the table');
    const [p, q] = rowsFound;
    assert.notEqual(p.water, q.water, 'water contents differ');
    assert.ok(!/raisins|cereal flakes/i.test(text), 'the pair of the worked example is not asked again');
    grab(new RegExp(`A water content of ${p.water}% means ${p.water} g of water in every 100 g`), text);
    let expected;
    if (p.aw === q.aw) { expected = 'Neither way: they are already level'; kinds.level++; }
    else {
      const [from, to] = p.aw > q.aw ? [p, q] : [q, p];
      expected = `From the ${from.name} into the ${to.name}`;
      if ((from.water > to.water)) kinds.agree++; else kinds.conflict++;
      assert.ok(Math.round(Math.abs(p.aw - q.aw) * 100) >= 3, 'the two water activities are clearly apart');
    }
    assert.equal(correctText(s), expected);
    assert.equal(s.options.length, 3);
    for (const o of s.options) if (!o.correct) assert.ok(o.why && o.why.length > 30, 'each wrong direction says why');
    assert.ok(s.explain.includes(p.aw.toFixed(2)) && s.explain.includes(q.aw.toFixed(2)));
  });
  assert.ok(kinds.conflict > 60 && kinds.agree > 60 && kinds.level > 15, `a mix of cases: ${JSON.stringify(kinds)}`);
  assert.ok(n2 >= 100, `which-way: ${n2} variants`);
});

test('acid, heat and cold: generated steps', () => {
  const answersSeen = new Set();
  const n1 = eachVariant('acid-heat-cold', 'ph-times', (s, text, made) => {
    const [, lo, , hi] = grab(/^(.+?) is about pH (\d)\. (.+?) is (?:about )?pH (\d)\./, text).map((v) => (/^\d$/.test(v) ? Number(v) : v));
    assert.ok(lo < hi, 'the more acid food is named first');
    let times = 1;
    for (let p = hi; p > lo; p--) times *= 10;
    assert.equal(s.answer, times);
    assert.ok([10, 100, 1000].includes(times));
    assert.match(text, /Each whole step down the pH scale is ten times more acid/, 'the rule is stated, so the step stands alone');
    assert.equal(s.unit, 'times');
    // the slips: the step count, and adding the tens
    const slips = made.wrong.map((w) => w[0]);
    assert.ok(slips.includes(hi - lo));
    if (hi - lo > 1) assert.ok(slips.includes(10 * (hi - lo)));
    assert.ok(s.explain.includes(times === 1000 ? '1,000' : String(times)));
    // both foods carry the whole-number pH the independent table gives
    const [a, b] = grab(/^(.+?) is about pH \d\. (.+?) is (?:about )?pH \d\./, text).map((x) => x.toLowerCase());
    const table = { 'lemon juice': 2, vinegar: 3, yoghurt: 4, 'a banana': 5, 'a carrot': 6, 'pure water': 7 };
    assert.equal(table[a], lo); assert.equal(table[b], hi);
    assert.ok(!(a === 'yoghurt' && b === 'a carrot'), 'the pair of the worked example is not asked again');
    answersSeen.add(times);
  });
  assert.deepEqual([...answersSeen].sort((x, y) => x - y), [10, 100, 1000]);
  assert.ok(n1 >= 10, `ph-times: ${n1} variants`);

  const n2 = eachVariant('acid-heat-cold', 'freezer-clock', (s, text, made) => {
    const [before] = grab(/for \*\*(\d+) hours?\*\* after cooking before it went into the freezer/, text).map(Number);
    const [after] = grab(/which took \*\*(\d+) hours?\*\*/, text).map(Number);
    assert.equal(s.answer, before + after);
    assert.notEqual(before, after, 'the two times differ, so each slip can be told apart');
    assert.deepEqual(made.wrong.map((w) => w[0]).sort(), [before, after].sort());
    assert.equal(s.unit, 'hours');
    assert.ok(!/\b1 hours\b/.test(text + s.explain), 'singular hour');
    assert.ok(s.explain.includes(`${before} + ${after} = **${before + after} hours**`));
    // more than the 2 hours the World Health Organization advises, in every variant, and the feedback says what follows
    assert.ok(before + after > 2 && /no more than 2 hours, so this food should be thrown away/.test(s.explain));
  });
  assert.ok(n2 >= 60, `freezer-clock: ${n2} variants`);
});

test('a safe kitchen: generated steps', () => {
  const seen = { yes: 0, no: 0 };
  const n1 = eachVariant('kitchen-safety', 'thermo-read', (s, text) => {
    const [group, target] = grab(/For (poultry|minced meat) it says: \*\*(\d+) °C in the centre\*\*/, text);
    const [reading] = grab(/reads \*\*(\d+) °C\*\*/, text).map(Number);
    assert.equal(Number(target), group === 'poultry' ? FACTS.cook.usPoultryC : FACTS.cook.usMinceC);
    assert.ok(Math.abs(reading - Number(target)) >= 3, 'the reading is clearly above or below the chart');
    const done = reading >= Number(target);
    // The verdict must not depend on whose table hangs on the wall: every figure the lesson quotes (United States
    // 74 and 71 °C, United Kingdom 70 °C held for 2 minutes or 75 °C for 30 seconds, WHO 70 °C) gives the same one.
    const everyBody = [FACTS.cook.usPoultryC, FACTS.cook.usMinceC, FACTS.cook.fsa[0], FACTS.cook.fsaAlt[0], FACTS.cook.who];
    if (done) assert.ok(reading > Math.max(...everyBody), `${reading} °C is above every body's figure`);
    else assert.ok(reading < Math.min(...everyBody) - 2, `${reading} °C is clearly below every body's figure`);
    assert.match(correctText(s), done ? /^Yes: the centre has reached/ : /^No: the centre is below/);
    // the colour always points the other way
    const pink = /still a little pink/.test(text);
    assert.equal(pink, done, 'pink when it is hot enough, no pink when it is not');
    const colour = s.options[2];
    assert.match(colour.text, done ? /^No: it is still pink/ : /^Yes: there is no pink left/);
    assert.ok(!colour.correct && /temperature, not colour/.test(colour.why));
    assert.match(s.explain, /use the figures of your own country's food agency/);
    seen[done ? 'yes' : 'no']++;
  });
  assert.ok(seen.yes > 100 && seen.no > 100, JSON.stringify(seen));
  assert.ok(n1 >= 100, `thermo-read: ${n1} variants`);

  const overs = { more: 0, less: 0 };
  const n2 = eachVariant('kitchen-safety', 'time-out', (s, text) => {
    const [limit] = grab(/at most \*\*(\d+) minutes in total\*\*/, text).map(Number);
    const spells = [...text.matchAll(/\*\*(\d+) minutes\*\*/g)].map((m) => Number(m[1]));
    assert.equal(spells.length, 3, 'three spells out of the fridge');
    const total = spells.reduce((a, b) => a + b, 0);
    assert.equal(s.blanks.length, 2);
    assert.deepEqual(s.blanks[0].numbers, [total]);
    assert.equal(s.blanks[1].answer, total > limit ? 'more' : 'less');
    assert.deepEqual(s.blanks[1].options, ['more', 'less']);
    assert.ok(Math.abs(total - limit) >= 10, 'never a borderline case');
    assert.equal(new Set(spells).size, 3, 'three different spells');
    assert.ok(spells.every((m) => m % 5 === 0 && m >= 10 && m <= 65));
    assert.match(text, /the café's own figure: plans and countries differ/);
    // The plan is never laxer than the bodies in the lesson's table (2 hours: United States, WHO), and the food is
    // never rice or pasta, for which the United Kingdom's 1 hour for rice and the lesson's "pasta behaves the same
    // way" (on the next teaching screen) would contradict "can still be used".
    assert.ok(limit <= FACTS.chill.usHours * 60 && limit <= FACTS.chill.whoHours * 60);
    assert.ok(!/rice|pasta|noodle/i.test(text), 'no rice or pasta in the time-out question');
    assert.ok(s.explain.includes(`${spells.join(' + ')} = **${total} minutes**`));
    overs[total > limit ? 'more' : 'less']++;
  });
  assert.ok(overs.more > 60 && overs.less > 60, JSON.stringify(overs));
  assert.ok(n2 >= 150, `time-out: ${n2} variants`);
});

/* ------------------------------------------------------- 4. sorting, matching, ordering */

test('sorting, matching and ordering steps agree with the numbers on their cards', () => {
  // lesson 4: the ladder decides the bucket
  const foods = one('water-activity', 'sort-foods');
  assert.deepEqual(foods.buckets, ['Some bacteria can grow', 'Only moulds and yeasts can grow', 'Nothing grows']);
  for (const item of foods.items) {
    const [aw] = grab(/, (0\.\d\d)$/, item.text).map(Number);
    const expected = aw >= 0.86 ? 0 : aw >= 0.60 ? 1 : 2;
    assert.equal(item.bucket, expected, item.text);
    assert.ok(item.why.includes(aw.toFixed(2)), `${item.text}: the feedback names the value`);
  }
  assert.deepEqual([0, 1, 2].map((b) => foods.items.filter((i) => i.bucket === b).length), [2, 2, 2]);
  assert.ok(!foods.items.some((i) => /0\.82/.test(i.text)), 'the worked example of the screen before is not asked again');
  const does = one('water-activity', 'does-not');
  assert.deepEqual(does.items.map((i) => [/^Stop (bacteria|mould)/.test(i.text) ? 0 : 1, i.bucket]).filter(([a, b]) => a !== b), []);
  // lesson 5: the 4.6 line decides
  const ph = one('acid-heat-cold', 'sort-ph');
  assert.equal(ph.items.length, 8);
  for (const item of ph.items) {
    const [name, value] = grab(/^(.+), pH (\d\.\d)$/, item.text);
    assert.equal(item.bucket, Number(value) <= FACTS.botulinumPh ? 0 : 1, item.text);
    const [wLo, wHi] = FACTS.phSort[name];
    assert.ok(Number(value) >= wLo && Number(value) <= wHi, `${name} at pH ${value}`);
  }
  assert.deepEqual([0, 1].map((b) => ph.items.filter((i) => i.bucket === b).length), [4, 4]);
  const treat = Object.fromEntries(one('acid-heat-cold', 'treatments').pairs);
  for (const [food, treatment] of Object.entries(treat)) {
    if (/low-acid/.test(food)) assert.match(treatment, /121 °C under pressure/);
    else if (/\(acid\)/.test(food)) assert.match(treatment, /about boiling/);
    else if (/milk/.test(food)) assert.match(treatment, /^Pasteurise/);
    else assert.match(treatment, /^No heat/);
  }
  assert.equal(Object.keys(treat).length, 4);
  // lesson 6
  const keys = one('kitchen-safety', 'which-key').pairs;
  assert.deepEqual(keys.map((p) => p[1]), FACTS.keys, 'one action for each key, in the order of the keys');
  for (const key of FACTS.keys) assert.ok(flat(one('kitchen-safety', 'which-key').text).toLowerCase().includes(key.toLowerCase()), `the question lists "${key}"`);
  const fridge = one('kitchen-safety', 'fridge-sort');
  for (const item of fridge.items) assert.equal(item.bucket, /\b[Rr]aw\b/.test(item.text) ? 1 : 0, item.text);
  const order = one('kitchen-safety', 'leftover-order').items;
  const at = (re) => order.findIndex((x) => re.test(x));
  assert.ok(at(/shallow containers/) < at(/fridge/) && at(/fridge/) < at(/take out/) && at(/take out/) < at(/steaming hot/) && at(/steaming hot/) < at(/^Eat/), 'divide, chill, take a portion, reheat, eat');
  assert.equal(order.length, 5);
  // red flags: the four who need help, and the one who can rest and drink
  const flags = one('kitchen-safety', 'red-flags');
  for (const o of flags.options) assert.equal(Boolean(o.correct), !/normally well/.test(o.text), o.text);
  assert.equal(flags.options.filter((o) => o.correct).length, 4);
});

/* ------------------------------------------------------- 5. the water-activity widget */

test('water-activity widget: the ladder, the foods and the sealed pack as pure functions', () => {
  // an independent rule: a group can grow when the marker, in whole hundredths, is at or above its limit
  const mine = (aw) => FACTS.ladder.filter(([, min]) => Math.round(aw * 100) >= Math.round(min * 100)).map(([id]) => id);
  for (let k = 0; k <= 100; k++) {
    const aw = k / 100;
    assert.deepEqual(whatGrows(aw), mine(aw), `what grows at ${aw}`);
    assert.equal(zoneOf(aw), mine(aw)[0] || 'none');
    assert.equal(awText(aw), aw.toFixed(2));
    assert.ok(describe(aw).startsWith(`At ${aw.toFixed(2)}, `), 'the summary names the value');
  }
  // the edges of every band
  for (const [aw, zone] of [[1, 'bacteria'], [0.91, 'bacteria'], [0.9, 'staph'], [0.86, 'staph'], [0.85, 'moulds'], [0.8, 'moulds'], [0.79, 'specialists'], [0.6, 'specialists'], [0.59, 'none'], [0, 'none']]) assert.equal(zoneOf(aw), zone, `zone at ${aw}`);
  assert.match(describe(0.95), /everything on the list can grow/);
  assert.match(describe(0.3), /nothing grows/);
  assert.match(describe(0.83), /none of the bacteria on the list can grow\. Moulds and yeasts still can/);
  // floating-point sums must not move a value across a rung
  assert.equal(zoneOf(0.1 + 0.2 + 0.3), 'specialists', '0.6000000000000001 counts as 0.60');
  assert.equal(zoneOf(0.57 + 0.03), 'specialists');
  // snapping
  assert.equal(snapAw(0.8349), 0.83); assert.equal(snapAw(0.835), 0.84); assert.equal(snapAw(-0.2), 0); assert.equal(snapAw(1.4), 1);
  assert.equal(snapAw(0.87, 0.05), 0.85);
  // foods: a single value or a range
  assert.deepEqual(foodRange({ aw: 0.95 }), { lo: 0.95, hi: 0.95, mid: 0.95 });
  const r = foodRange({ aw: [0.75, 0.8] });
  assert.equal(r.lo, 0.75); assert.equal(r.hi, 0.8); assert.ok(Math.abs(r.mid - 0.775) < 1e-9);
  assert.deepEqual(foodsAt(H.AW_FOODS, 0.78), ['jam']);
  assert.deepEqual(foodsAt(H.AW_FOODS, 0.99), ['meat', 'fruit']);
  assert.deepEqual(foodsAt(H.AW_FOODS, 0.6), ['dried', 'honey'], 'range ends are included');
  assert.deepEqual(foodsAt(H.AW_FOODS, 0.4), []);
  // the pack: water leaves the higher water activity; both drift to the settle value; contents end where the author says
  const pair = H.PACK_DEMO.pair;
  assert.deepEqual(waterMoves(pair), { from: 0, to: 1 });
  assert.deepEqual(waterMoves([pair[1], pair[0]]), { from: 1, to: 0 });
  assert.deepEqual(waterMoves([{ aw: 0.5 }, { aw: 0.5 }]), { from: null, to: null });
  const start = pairAt(pair, H.PACK_DEMO.settle, 0);
  const end = pairAt(pair, H.PACK_DEMO.settle, 1);
  assert.deepEqual(start, { aw: [0.62, 0.2], water: [17, 5] });
  assert.deepEqual(end, { aw: [0.45, 0.45], water: [12, 8] });
  let last = start;
  for (let k = 1; k <= 20; k++) {
    const now = pairAt(pair, H.PACK_DEMO.settle, k / 20);
    assert.ok(now.aw[0] <= last.aw[0] + 1e-9 && now.aw[1] >= last.aw[1] - 1e-9, 'the two move towards each other, never back');
    assert.ok(now.aw[0] >= now.aw[1] - 1e-9, 'they never cross');
    last = now;
  }
  // the gallery examples are well formed
  assert.ok(examples.length >= 2);
  for (const ex of examples) {
    const spec = ex.spec || ex;
    assert.equal(spec.type, 'water-activity');
    assert.ok(spec.alt && spec.alt.length > 30, 'an example has a text alternative');
  }
});

test('the three steps that use the widget accept exactly the states that satisfy the instruction', () => {
  const marker = (aw, visited) => ({ aw, zone: zoneOf(aw), grows: whatGrows(aw), count: whatGrows(aw).length, visited });
  // "walk down the scale": all five bands must have been visited
  const scale = raw('water-activity', 'scale');
  assert.equal(scale.graded, false);
  const all = ['bacteria', 'staph', 'moulds', 'specialists', 'none'];
  assert.equal(scale.check(marker(0.3, all)), true);
  for (let n = 1; n < 5; n++) {
    const verdict = scale.check(marker(0.9, all.slice(0, n)));
    assert.equal(typeof verdict, 'string');
    assert.ok(verdict.includes(`${n} of the 5 bands`), verdict);
  }
  assert.equal(scale.check({ ...marker(scale.solution.aw, scale.solution.visited) }), true, 'the stated solution passes');
  assert.deepEqual(scale.widget.foods, H.AW_FOODS);
  // "dry enough for what?": exactly 0.80 to 0.85
  const dry = raw('water-activity', 'dry-meat');
  assert.equal(dry.widget.value, 0.99);
  for (let k = 0; k <= 100; k++) {
    const aw = k / 100;
    const verdict = dry.check(marker(aw, []));
    if (k >= 80 && k <= 85) assert.equal(verdict, true, `${aw} is accepted`);
    else {
      assert.equal(typeof verdict, 'string', `${aw} is not accepted`);
      assert.ok(verdict.includes(aw.toFixed(2)), 'the feedback names the value');
      if (k >= 91) assert.match(verdict, /most bacteria can still grow\. Go lower/);
      else if (k >= 86) assert.match(verdict, /\*Staphylococcus aureus\* is not/);
      else assert.match(verdict, /drier than the maker needs/);
    }
  }
  assert.equal(dry.check(marker(dry.solution.aw, [])), true, 'the stated solution passes');
  assert.match(flat(dry.explain), /from 0\.80 to 0\.85/);
  // "seal the bag": done once the two have levelled
  const pack = raw('water-activity', 'pack');
  assert.equal(pack.graded, false);
  assert.equal(pack.check({ sealed: true, level: true }), true);
  assert.equal(typeof pack.check({ sealed: true, level: false }), 'string');
  assert.equal(typeof pack.check({ sealed: false, level: false }), 'string');
  assert.deepEqual(pack.widget.pair, H.PACK_DEMO.pair);
  assert.equal(pack.widget.settle, 0.45);
  // every widget and figure has a text alternative
  for (const id of LESSONS) for (const s of lessons[id].steps) {
    for (const fig of [...(s.figures || []), ...(s.widget ? [s.widget] : [])]) assert.ok(fig.alt && fig.alt.length > 40, `${id}/${s.id}: ${fig.type} has a text alternative`);
  }
});

test('the diagrams show what their text says', () => {
  const count = (str, re) => (str.match(re) || []).length;
  // free and held water: the same number of water dots in both boxes
  const fh = H.freeHeldDiagram();
  const dots = [...fh.content.matchAll(/<circle class="fill-blue" cx="([\d.]+)" cy="([\d.]+)" r="5"\/>/g)].map((m) => [Number(m[1]), Number(m[2])]).filter(([, y]) => y < 180);
  assert.equal(dots.filter(([x]) => x < 180).length, 18);
  assert.equal(dots.filter(([x]) => x > 180).length, 18);
  assert.equal(count(fh.content, /class="fill-orange stroke-ink" stroke-width="2" x="[\d.]+" y="[\d.]+" width="16"/g), 4, 'four sugars');
  assert.match(fh.alt, /eighteen blue dots.*again eighteen blue dots.*sixteen.*four orange squares.*only two are loose/);
  // the pH ruler: one bar per food, at the place its numbers say; 15 tick labels; the line only when asked for
  for (const line of [false, true]) {
    const fig = H.phRuler({ line });
    const bars = [...fig.content.matchAll(/<rect class="fill-teal stroke-ink" stroke-width="2" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(bars.length, H.PH_FOODS.length);
    const ticks = [...fig.content.matchAll(/<text class="fig-label-sm[^"]*" x="([\d.]+)" y="[\d.]+" text-anchor="middle">(\d+)<\/text>/g)].map((m) => [Number(m[2]), Number(m[1])]);
    assert.deepEqual(ticks.map((t) => t[0]), Array.from({ length: 15 }, (_, i) => i));
    const unit = ticks[1][1] - ticks[0][1];
    H.PH_FOODS.forEach((f, i) => {
      assert.ok(Math.abs(bars[i][0] - (ticks[0][1] + f.ph[0] * unit)) < 0.2, `${f.label} starts at pH ${f.ph[0]}`);
      assert.ok(Math.abs(bars[i][1] - (f.ph[1] - f.ph[0]) * unit) < 0.2, `${f.label} ends at pH ${f.ph[1]}`);
    });
    assert.equal(/stroke-dasharray/.test(fig.content), line);
    assert.equal(/acid foods<\/text>/.test(fig.content), line);
    if (line) {
      const [lx] = grab(/<line class="stroke-red"[^>]* x1="([\d.]+)"/, fig.content).map(Number);
      assert.ok(Math.abs(lx - (ticks[0][1] + 4.6 * unit)) < 0.2, 'the dashed line stands at 4.6');
      // no name is printed across the line: names left of it end before it, names right of it start after it
      for (const m of fig.content.matchAll(/<text class="fig-label-sm" x="([\d.]+)" y="[\d.]+"( text-anchor="end")?>([a-z ]+)<\/text>/g)) {
        if (/more acid|more alkaline|acid foods/.test(m[3])) continue;
        if (m[2]) assert.ok(Number(m[1]) < lx, `${m[3]} ends left of the line`); else assert.ok(Number(m[1]) > lx, `${m[3]} starts right of the line`);
      }
    }
    assert.ok(fig.viewBox.startsWith('0 0 360 '), 'drawn at phone width');
  }
  // temperature bands: only universal marks are numbered, and they stand in order from hot to cold
  const tb = H.temperatureBands();
  const marks = [...tb.content.matchAll(/y="([\d.]+)" text-anchor="end">(−?\d+) °C<\/text>/g)].map((m) => [Number(m[2].replace('−', '-')), Number(m[1])]);
  assert.deepEqual(marks.map((m) => m[0]), [121, 100, 37, 0, -18]);
  for (let i = 1; i < marks.length; i++) assert.ok(marks[i][1] > marks[i - 1][1], 'colder marks are lower down');
  const perDegree = (marks[1][1] - marks[0][1]) / 21;
  for (const [t, y] of marks) assert.ok(Math.abs((y - marks[0][1]) - (121 - t) * perDegree) < 0.3, `${t} °C is drawn to scale`);
  assert.ok(!/\b(4|5|8|60|63) °C/.test(tb.content + tb.alt), 'no agency\'s band edge is printed on the diagram');
  // the fridge: ready-to-eat food above, raw food at the bottom
  const fr = H.fridgeDiagram();
  const ys = [...fr.content.matchAll(/<text class="fig-label" x="\d+" y="(\d+)"[^>]*>([^<]+)<\/text>/g)].map((m) => [m[2], Number(m[1])]);
  assert.deepEqual(ys.map((y) => y[0]), ['ready-to-eat food', 'ready-to-eat food', 'raw meat, poultry, fish']);
  assert.ok(ys[2][1] > ys[1][1] && ys[1][1] > ys[0][1]);
  for (const fig of [fh, tb, fr, H.phRuler()]) assert.match(fig.caption, /^A diagram/, 'each drawing is called a diagram');
});

/* ------------------------------------------------------- 6. care and style */

test('care: no step asks for the learner\'s own data, gives diet advice or calls a food good or bad', () => {
  const OWN = /\b(enter|type in|record|log) your\b|\bhow (much|many|often|long) (do|did|have|does) you(r)?\b(?! think)|\bwhat (do|did) you (eat|drink|weigh|store|sell|cook)\b|\byour (own )?(weight|height|age|waist|diet|fridge temperature|symptoms|fridge|freezer|kitchen is)\b|\bdo you (eat|have|feel|keep|wash|store|sell)\b|\bhave you ever\b/i;
  const MORAL = /\b(junk food|bad foods?|good foods?|clean eating|guilt|you should eat|cheat|unhealthy|healthy foods?)\b/i;
  const SCARE = /\b(chemicals? in (your|our) food|toxic additives?|nasty|e-numbers? are)\b/i;
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id)) {
      assert.ok(!OWN.test(all), `${id}/${s.id} asks for the learner's own data: ${OWN.exec(all)}`);
      assert.ok(!MORAL.test(all), `${id}/${s.id} moralises: ${MORAL.exec(all)}`);
      assert.ok(!SCARE.test(all), `${id}/${s.id}: ${SCARE.exec(all)}`);
      if (s.type === 'reflect') assert.ok(!/\byour (own )?(kitchen|fridge|home|week|meals?|life|family)\b/i.test(s.text), `${id}/${s.id}: the reflection is about an idea, not the learner's own life`);
    }
    for (const line of [...lessons[id].recap, lessons[id].next]) assert.ok(!OWN.test(line) && !MORAL.test(line));
  }
});

test('care: steps about botulism, deaths and emergencies are sober, and only those', () => {
  const SERIOUS = /\bdie\b|\bdeaths?\b|\bdeadly\b|\bfatal\b|emergency number|botulism|chemotherapy|especially serious|medical help/i;
  const sober = [];
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id, [1])) {
      const shown = flat(visible({ text: s.text, options: s.options, explain: s.explain, items: s.items }).join(' '));
      if (SERIOUS.test(shown)) assert.equal(s.tone, 'sober', `${id}/${s.id} is about serious harm and must be sober (${SERIOUS.exec(shown)[0]})`);
      if (s.tone === 'sober') sober.push(`${id}/${s.id}`);
      assert.ok(!/\b(911|999|112)\b/.test(all), `${id}/${s.id}: no country's emergency number is assumed`);
    }
  }
  assert.deepEqual(sober, ['acid-heat-cold/teach-line', 'acid-heat-cold/teach-botulism', 'acid-heat-cold/bulging', 'kitchen-safety/teach-risk', 'kitchen-safety/red-flags']);
  // botulism: said plainly, with no procedure
  const bot = flat(raw('acid-heat-cold', 'teach-botulism').text);
  assert.match(bot, /For home preserving, follow a food agency's \*\*tested procedure\*\* exactly\. This course does not teach one\./);
  assert.match(bot, /oil with garlic or herbs in it\*\* carries the same risk\. The US CDC says to keep it in the fridge and throw it away after 4 days\./);
  assert.match(bot, /\*\*bulges or leaks\*\* is thrown away unopened\. Never taste food to check it\./);
  assert.match(bot, /\*\*No honey for babies under 12 months\*\*/);
  assert.match(bot, /trouble swallowing or breathing after eating is an emergency: \*\*call your emergency number\*\*/);
  assert.match(bot, /deaths at 5 to 10 in every 100 cases/);
  assert.match(correctText(one('acid-heat-cold', 'bulging')), /^Throw it away without opening it$/);
  // food poisoning: the red flags, in the words lesson 3 uses
  const risk = flat(raw('kitchen-safety', 'teach-risk').text);
  for (const flag of ['blood in the stools', 'a high fever', 'vomiting so often that no fluid stays down', 'signs of drying out', 'diarrhoea that does not ease after a few days', 'any food poisoning in someone from the four groups']) assert.ok(risk.includes(flag), `red flag: ${flag}`);
  assert.match(risk, /\*\*Get medical help\*\*/);
  assert.match(risk, /Trouble swallowing, speaking or breathing, or blurred or double vision, is an emergency: \*\*call your emergency number\*\*/);
  // no home-canning or home-preserving procedure anywhere: no processing times, pressures or jar instructions
  const PROCEDURE = /\b(process(ed)? (the jars?|for \d+)|for \d+ minutes (at|in) (a|the) (pressure|boiling|water)|\d+ (psi|kPa|pounds of pressure)|headspace|sterili[sz]e (the|your) jars|water[- ]bath (for|can))\b/i;
  for (const id of LESSONS) for (const [s, all] of resolvedSteps(id)) assert.ok(!PROCEDURE.test(all), `${id}/${s.id} must not give a preserving procedure: ${PROCEDURE.exec(all)}`);
});

test('care: one country\'s bodies and thresholds appear only on ungraded teaching screens, with country and year', () => {
  const NATIONAL = /Food Standards Agency|\bFSA\b|\bFDA\b|\bFSIS\b|\bFSANZ\b|\bEFSA\b|\bNHS\b|\bCDC\b|\bUSDA\b|\bUK\b|\bEU\b|United States|United Kingdom|Australia|danger zone|°F\b|two-hour rule|2-hour rule/;
  const found = [];
  for (const id of LESSONS) {
    for (const [s, all] of resolvedSteps(id)) {
      const shown = flat(visible({ text: s.text, options: s.options, explain: s.explain, items: s.items, pairs: s.pairs, hints: s.hints, template: s.template, model: s.model }).join(' '));
      if (!NATIONAL.test(shown)) continue;
      found.push(`${id}/${s.id}`);
      assert.equal(s.type, 'info', `${id}/${s.id} names ${NATIONAL.exec(shown)[0]}: it must be an ungraded teaching screen`);
      void all;
    }
  }
  assert.deepEqual([...new Set(found)], [
    'acid-heat-cold/teach-heat', 'acid-heat-cold/teach-botulism', 'acid-heat-cold/teach-zone',
    'kitchen-safety/teach-clean', 'kitchen-safety/teach-cook', 'kitchen-safety/teach-chill', 'kitchen-safety/teach-leftovers', 'kitchen-safety/teach-doubt',
  ]);
  // every table row that names a national body names the year too
  for (const key of found) {
    const [lesson, id] = key.split('/');
    for (const line of raw(lesson, id).text.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|') && NATIONAL.test(l) && !/^\| Body/.test(l))) {
      assert.match(line, /\b(19|20)\d\d\b/, `${key}: the row names its year: ${line}`);
    }
  }
  // graded questions never turn on a national figure: where a number is needed, the question supplies its own
  assert.match(flat(one('kitchen-safety', 'thermo-read').text), /The kitchen where \w+ works has a chart on the wall/);
  assert.match(flat(one('kitchen-safety', 'time-out').text), /the café's own figure/);
  for (const id of LESSONS) {
    for (const [s] of resolvedSteps(id)) {
      if (role(s) !== 'graded') continue;
      const asked = flat(visible({ text: s.text, options: s.options, items: s.items, pairs: s.pairs }).join(' '));
      assert.ok(!/\b(within|no more than|at most) (\d+|one|two) hours?\b/i.test(asked), `${id}/${s.id}: no national time limit in a graded question`);
      assert.ok(!/\b(below|under|above|over|at least) [458] ?°C/.test(asked), `${id}/${s.id}: no fridge threshold in a graded question`);
    }
  }
  // every lesson that gives handling guidance says, in a clause, that local guidance is the one to follow
  assert.match(flat(raw('water-activity', 'teach-survive').text), /your national food agency's guidance is the one to follow/);
  assert.match(flat(raw('acid-heat-cold', 'teach-zone').text), /follow the food agency of the country you live in/);
  assert.match(flat(raw('acid-heat-cold', 'bulging').explain), /Follow your own food agency's advice/);
  assert.match(flat(raw('kitchen-safety', 'teach-keys').text), /the guidance of your own food agency is the one to follow/);
});

test('style: no dashes as punctuation, British spelling, metric units, terms defined', () => {
  const US = /\b(color|flavor|fiber|mold|moldy|molds|yogurt|liter|meter|center|pasteuriz\w+|steriliz\w+|pounds?|ounces?|Fahrenheit|inch(es)?|diarrhea|canning|canned|canner)\b/;
  for (const id of LESSONS) {
    const strings = [...lessons[id].recap, lessons[id].next];
    for (const [s, all] of resolvedSteps(id)) strings.push(all, (s.figures || []).map((f) => `${f.caption || ''} ${f.alt || ''}`).join(' '));
    for (const text of strings) {
      assert.ok(!/[—–]/.test(text), `${id}: a dash used as punctuation in: ${text.slice(Math.max(0, text.search(/[—–]/) - 40), text.search(/[—–]/) + 40)}`);
      const us = US.exec(text.replace(/bottled, canned or preserved at home/g, ''));
      assert.ok(!us, `${id}: spelling or unit "${us}"`);
      assert.ok(!/undefined|NaN|\[object/.test(text), `${id}: a broken template in: ${text.slice(0, 80)}`);
      assert.ok(!/\b(amazing|incredible|mind-blowing|shocking|superfood|miracle)\b/i.test(text), `${id}: hype`);
    }
  }
  // °F only in brackets after a Celsius figure
  for (const id of LESSONS) for (const [s, all] of resolvedSteps(id)) {
    for (const m of all.matchAll(/.{0,24}°F/g)) assert.match(m[0], /°C \((\d+ to )?\d+ °F$/, `${id}/${s.id}: °F stands in brackets after °C: ${m[0]}`);
  }
  // a negative temperature is explained in words where it first appears
  assert.match(flat(raw('acid-heat-cold', 'teach-cold').text), /−18 °C \(18 degrees below the freezing point of water\)/);
  // percentages are explained as grams in every 100 g where they first appear
  assert.match(flat(raw('water-activity', 'teach-move').text), /means 17 g of water in every 100 g/);
  // two-decimal water activities everywhere in lesson 4 (so that they compare digit by digit)
  for (const [s, all] of resolvedSteps('water-activity')) {
    for (const m of all.matchAll(/\b0\.\d+\b/g)) {
      assert.match(m[0], /^0\.\d\d$/, `water-activity/${s.id}: ${m[0]} is written with two decimals`);
    }
  }
});

test('every generated step of these lessons is re-derived by a test in this file', () => {
  for (const id of LESSONS) {
    const generated = lessons[id].steps.filter((s) => typeof s.gen === 'function').map((s) => s.id);
    assert.deepEqual(generated, GENERATED[id], `${id}: the list of generated steps is complete`);
    for (const g of generated) assert.ok(tested.has(`${id}/${g}`), `${id}/${g} is re-derived`);
  }
});
