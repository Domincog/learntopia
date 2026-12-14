import test from 'node:test';
import assert from 'node:assert/strict';
import { PRONUNCIATIONS, lookupPronunciation, findPronunciations, applyPronunciations } from '../src/core/pronunciation.js';
import { texToSpoken, markdownToSpoken, chunkSpeech, stepToSpeechChunks } from '../src/core/speech-text.js';
import { rankVoice, listEnglishVoices, pickBestVoice } from '../src/core/speech.js';
import { mdText } from '../src/core/markdown.js';
import { loadLesson } from '../src/core/content.js';
import { migrate } from '../src/core/store.js';

test('pronunciation lexicon entries are well-formed and unique', () => {
  const seen = new Set();
  for (const entry of PRONUNCIATIONS) {
    assert.ok(entry.term && entry.guide && entry.say && entry.group, `valid entry for ${entry.term}`);
    const k = entry.exact ? `E:${entry.key}` : `I:${entry.key.toLowerCase()}`;
    assert.ok(!seen.has(k), `duplicate lexicon key: ${entry.term}`);
    seen.add(k);
  }
});

test('pronunciation matching respects Unicode boundaries, case sensitivity, quotes and longest match', () => {
  // Proper nouns / acronyms are case-sensitive
  assert.equal(findPronunciations('The Qin dynasty united China.').length, 1);
  assert.equal(findPronunciations('lowercase qin should not match').length, 0);
  assert.equal(findPronunciations('Use ReLU activation.')[0].entry.term, 'ReLU');
  assert.equal(findPronunciations('lowercase relu ignored').length, 0);

  // Common terms match regardless of capitalisation
  const alv = findPronunciations('Alveoli are tiny air sacs; alveoli exchange gas.');
  assert.equal(alv.length, 2);
  assert.equal(alv[0].match, 'Alveoli');
  assert.equal(alv[0].entry.guide, 'al-VEE-oh-lye');

  // Partial words never match
  assert.equal(findPronunciations('alveolar pressure and paraboloid').length, 0);

  // Unicode diacritics & curly quotes / okina
  const hist = findPronunciations('From Göbekli Tepe and Çatalhöyük to Hōkūle‘a and Chang’an.');
  assert.deepEqual(hist.map((h) => h.entry.term), ['Göbekli Tepe', 'Çatalhöyük', "Hōkūle'a", "Chang'an"]);

  // Longest multi-word match wins over shorter substring
  const full = findPronunciations('Tokugawa Ieyasu ruled Japan.');
  assert.equal(full.length, 1);
  assert.equal(full[0].entry.term, 'Tokugawa Ieyasu');

  // lookupPronunciation normalises curly apostrophes
  assert.equal(lookupPronunciation('Chang’an')?.guide, 'CHAHNG-ahn');
});

test('applyPronunciations overrides tricky spellings while keeping standard English words natural', () => {
  // Overrides applied with capitalisation preserved, including possessives
  assert.equal(applyPronunciations("Euler's method and Dijkstra's algorithm"), "Oiler's method and Dykestra's algorithm");
  assert.equal(applyPronunciations('The Maillard reaction and ReLU'), 'The Myar reaction and Rayloo');
  assert.equal(applyPronunciations('Sleep apnoea and the oesophagus'), 'Sleep apnea and the esophagus');
  assert.equal(applyPronunciations('The Qin and Qing dynasties'), 'The Chin and Ching dynasties');

  // Standard English medical/scientific words stay intact for native neural prosody
  assert.equal(applyPronunciations('Air reaches the alveoli past the diaphragm.'), 'Air reaches the alveoli past the diaphragm.');
});

test('texToSpoken turns formulas into natural spoken English', () => {
  assert.equal(texToSpoken(String.raw`\frac{3}{4}x^2 + 1`), 'three quarters x squared plus 1');
  assert.equal(texToSpoken(String.raw`\frac{1}{2}`), 'one half');
  assert.equal(texToSpoken(String.raw`\frac{x + 1}{2}`), 'open bracket x plus 1 close bracket over 2');
  assert.equal(texToSpoken(String.raw`\sqrt{16}`), 'the square root of 16');
  assert.equal(texToSpoken(String.raw`\sqrt[3]{27}`), 'the cube root of 27');
  assert.equal(texToSpoken(String.raw`\binom{n}{k}`), 'n choose k');
  assert.equal(texToSpoken(String.raw`90^\circ`), '90 degrees');
  assert.equal(texToSpoken(String.raw`\sin(\theta) \approx 0.5`), 'sine theta is approximately 0.5');
  assert.equal(texToSpoken(String.raw`\text{CO}_2 + \text{H}_2\text{O}`), 'C O 2 plus H 2 O');
  assert.equal(texToSpoken(String.raw`f'(x)`), 'f prime of x');
});

test('different operations, groupings and function names remain distinct when spoken', () => {
  const r = String.raw;
  const alternatives = [
    [r`(4 + 6) \times 5 - 3`, r`4 + 6 \times (5 - 3)`, r`4 + (6 \times 5) - 3`, r`(4 + 6 \times 5) - 3`],
    [r`\sqrt{x - 3} + 2`, r`\sqrt{x} - 3 + 2`],
    [r`\dfrac{9 \pm \sqrt{93}}{6}`, r`9 \pm \dfrac{\sqrt{93}}{6}`],
    [r`\cos 55^\circ`, r`\sin 55^\circ`, r`\tan 55^\circ`],
    [r`x^{2x}`, r`x^2 x`],
    [r`P(A\mid B)`, r`P(B\mid A)`, r`P(AB)`],
  ];
  for (const read of [mdText, markdownToSpoken]) {
    for (const list of alternatives) {
      const names = list.map((tex) => read('$' + tex + '$').trim().toLowerCase());
      assert.equal(new Set(names).size, names.length, names.join(' / '));
    }
  }
  assert.equal(texToSpoken(r`\tfrac12`), 'one half');
  assert.equal(texToSpoken(r`\sqrt5`), 'the square root of 5');
  assert.equal(texToSpoken(r`\log_{10}(100)`), 'log base 10 of 100');
  assert.equal(texToSpoken(r`P(A\mid B)`), 'P of A given B');
});

test('Read aloud can distinguish capitalisation and punctuation in code outputs', async () => {
  const lesson = await loadLesson('python-2', 'strings');
  const step = lesson.steps.find((s) => s.id === 'method-trap');
  const spoken = stepToSpeechChunks(step).join(' ');
  assert.match(spoken, /all lowercase/);
  assert.match(spoken, /all capitals/);
  assert.match(spoken, /capital H only/);
  const keywords = (await loadLesson('python-2', 'functions-in-depth')).steps.find((s) => s.id === 'keywords');
  assert.match(stepToSpeechChunks(keywords).join(' '), /two asterisks/);
});

test('markdownToSpoken cleans markdown, code fences, wrapped lists, units and pronunciations', () => {
  const src = `
    ## Down the airway

    About 500 BCE, Darius ran a road of **2,700 km** (522–486 BCE) at 20°C.

    - **Breathing in.** The diaphragm flattens downward
      and air flows in.
    - **Breathing out.** The muscles relax.

    \`\`\`python
    for i in range(10):
        print(i)
    \`\`\`

    **Euler** studied $\\frac{1}{2} + \\frac{1}{4}$.
  `;
  const spoken = markdownToSpoken(src);
  assert.match(spoken, /Down the airway\./);
  assert.match(spoken, /500 B C E/);
  assert.match(spoken, /2,700 kilometres/);
  assert.match(spoken, /522 to 486 B C E/);
  assert.match(spoken, /20 degrees Celsius/);
  // Wrapped bullet stays one clean sentence without an inserted mid-sentence full stop
  assert.match(spoken, /Breathing in\. The diaphragm flattens downward and air flows in\./);
  // Fenced code is omitted
  assert.ok(!spoken.includes('range(10)'));
  // Pronunciation override + spoken math
  assert.match(spoken, /Oiler studied one half plus one quarter\./);
});

test('chunkSpeech splits into bounded, natural sentence chunks', () => {
  const text = 'Dr. Snow mapped the outbreak. It centred on one pump.\n\nA very long sentence, with several clauses, that explains how each valve opens, closes, and keeps blood moving forward through the chambers of the heart without flowing backwards at all.';
  const chunks = chunkSpeech(text, 120);
  assert.equal(chunks[0], 'Dr. Snow mapped the outbreak.');
  assert.equal(chunks[1], 'It centred on one pump.');
  assert.ok(chunks.length >= 4);
  for (const c of chunks) assert.ok(c.length <= 125, `chunk within bound: ${c.length}`);
});

test('stepToSpeechChunks reads title, text, fill blanks, and displayed choice order', () => {
  const fillStep = {
    type: 'fill',
    title: 'Key rule',
    text: 'Complete the sentence.',
    template: 'A triangle has [[3]] sides and angles summing to [[90|*180|360]] degrees.',
  };
  const fillChunks = stepToSpeechChunks(fillStep);
  assert.equal(fillChunks[0], 'Key rule.');
  assert.match(fillChunks.join(' '), /A triangle has blank sides and angles summing to blank degrees\./);

  const choiceStep = {
    type: 'choice',
    title: 'Pick one',
    text: 'Which is largest?',
    options: [{ text: 'First' }, { text: 'Second' }, { text: '' }],
  };
  const choiceChunks = stepToSpeechChunks(choiceStep, { optionTexts: ['Second', 'First', ''] });
  assert.ok(choiceChunks.includes('Option A: Second.'));
  assert.ok(choiceChunks.includes('Option B: First.'));
  assert.ok(!choiceChunks.some((c) => c.startsWith('Option C')));
});

test('voice ranking prefers natural/enhanced voices, filters novelty voices, and respects offline mode', () => {
  const sampleVoices = [
    { name: 'Albert', lang: 'en-US', voiceURI: 'albert', localService: true },
    { name: 'Zarvox', lang: 'en-US', voiceURI: 'zarvox', localService: true },
    { name: 'Amélie', lang: 'fr-FR', voiceURI: 'amelie', localService: true },
    { name: 'eSpeak English', lang: 'en-GB', voiceURI: 'espeak', localService: true },
    { name: 'Microsoft David', lang: 'en-US', voiceURI: 'david', localService: true },
    { name: 'Samantha', lang: 'en-US', voiceURI: 'samantha', localService: true },
    { name: 'Google US English', lang: 'en-US', voiceURI: 'google-us', localService: false },
    { name: 'Daniel (Enhanced)', lang: 'en-GB', voiceURI: 'daniel-enh', localService: true },
    { name: 'Microsoft Aria Online (Natural)', lang: 'en-US', voiceURI: 'aria-nat', localService: false },
  ];

  // Novelty and non-English voices are filtered out
  assert.equal(rankVoice(sampleVoices[0], 'en-US'), -Infinity);
  assert.equal(rankVoice(sampleVoices[1], 'en-US'), -Infinity);
  assert.equal(rankVoice(sampleVoices[2], 'en-US'), -Infinity);

  const ranked = listEnglishVoices(sampleVoices, 'en-US');
  assert.ok(!ranked.some((v) => v.name === 'Albert' || v.name === 'Zarvox' || v.name === 'Amélie'));
  assert.equal(ranked[0].name, 'Microsoft Aria Online (Natural)');
  assert.equal(ranked[ranked.length - 1].name, 'eSpeak English');

  // Online picks top natural voice; offline prefers best local voice
  assert.equal(pickBestVoice(sampleVoices, 'en-US', '', { offline: false }).name, 'Microsoft Aria Online (Natural)');
  assert.equal(pickBestVoice(sampleVoices, 'en-US', '', { offline: true }).name, 'Daniel (Enhanced)');

  // Saved voice preference wins when available and online, falls back offline if remote
  assert.equal(pickBestVoice(sampleVoices, 'en-US', 'google-us', { offline: false }).name, 'Google US English');
  assert.equal(pickBestVoice(sampleVoices, 'en-US', 'google-us', { offline: true }).name, 'Daniel (Enhanced)');
  assert.equal(pickBestVoice(sampleVoices, 'en-US', 'samantha', { offline: true }).name, 'Samantha');

  // Empty voice list degrades cleanly
  assert.equal(pickBestVoice([], 'en-US'), null);
});

test('older save documents migrate with sensible speech defaults', () => {
  const migrated = migrate({ v: 1, settings: { sound: false } });
  assert.equal(migrated.settings.sound, false);
  assert.equal(migrated.settings.speech, true);
  assert.equal(migrated.settings.pronunciation, true);
  assert.equal(migrated.settings.speechRate, 1);
  assert.equal(migrated.settings.speechVoice, '');
});

test('Read aloud describes the diagram and image choices without hidden answers or feedback', () => {
  const step = {
    type: 'choice', text: 'Which tile comes next?',
    figures: [{ alt: 'Row one, two squares.', speakAlt: true }, { alt: 'Unrelated illustration.' }],
    options: [
      { text: '', figure: { alt: 'An empty circle.' }, why: 'Missing the dot.' },
      { text: '', figure: { alt: 'A circle with a dot.' }, correct: true },
    ],
  };
  const spoken = stepToSpeechChunks(step).join(' ');
  assert.match(spoken, /Row one.*Option A.*empty circle.*Option B.*circle with a dot/);
  assert.doesNotMatch(spoken, /illustration|missing|correct/i);
  const reversed = stepToSpeechChunks(step, { optionTexts: ['A circle with a dot.', 'An empty circle.'] }).join(' ');
  assert.match(reversed, /Option A.*circle with a dot.*Option B.*empty circle/);
});
