// Algorithms II · Lesson 5 · Find It in One Step
import { r, plural, num } from '../../../kit.js';
import { CROWD, FIRST_WORDS, HASHES, MORE_WORDS, WORD_POOL, group, hashAll, letterNumber, letterSum, listAnd } from '../helpers.js';

const M = 7;
const slotOf = (word) => HASHES.sum(word, M);
const sumLine = (word) => `${[...word].map(letterNumber).join(' + ')} = ${letterSum(word)}`;
const CROWD_FIRST = hashAll(CROWD, M, 'first');
const CROWD_SUM = hashAll(CROWD, M, 'sum');
const longest = (table) => Math.max(...table.map((chain) => chain.length));
const PILE = CROWD_FIRST.findIndex((chain) => chain.length === longest(CROWD_FIRST));
const ANAGRAMS = CROWD_SUM.find((chain) => chain.includes('BAD'));
/** The worked example of the rule: a word that is not in WORD_POOL, so the generated step can never ask it. */
const SHOW_WORD = 'HIDE';
const SHOW_SUM = letterSum(SHOW_WORD);
const TIMES_WORD = ['no times', 'once', 'twice', 'three times', 'four times', 'five times'];
/** The cloakroom after all eight words: the picture of the first collision. */
const ALL_WORDS = [...FIRST_WORDS, ...MORE_WORDS];
const FULL = hashAll(ALL_WORDS, M, 'sum');
const CLASH = FULL.find((chain) => chain.length > 1);

export default {
  id: 'hashing',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      shuffle: false,
      title: 'Finding one name in a million',
      text: 'Binary search takes at most 20 checks for a million sorted names. A library tries a different filing rule. A name tells you the drawer, and every drawer holds exactly two names. **How many names must you compare to find a card you know is there?**',
      options: [
        { text: 'One or two', correct: true },
        { text: 'Always two' },
        { text: 'Up to twenty' },
      ],
      explain: 'The first card might match. Otherwise you need the second. This counts comparisons after you work out the drawer. The challenge is to find a filing rule that spreads names across the drawers. What if many names land in the same one?',
    },
    {
      id: 'teach-rule',
      type: 'info',
      title: 'A cloakroom that calculates',
      text: `
        A cloakroom has **${M} hooks**, numbered 0 to ${M - 1}. The attendant never looks for a free hook. She *calculates* where each word belongs:

        1. Add up the numbers of its letters (A = 1, B = 2, C = 3 …).
        2. Divide by ${M} and keep the **remainder**: what is left over. That is the hook.

        :::example ${SHOW_WORD}
        ${sumLine(SHOW_WORD)}. Seven goes into ${SHOW_SUM} ${TIMES_WORD[Math.floor(SHOW_SUM / M)]}, which makes ${Math.floor(SHOW_SUM / M) * M}, and **${slotOf(SHOW_WORD)}** is left over. ${SHOW_WORD} goes on hook ${slotOf(SHOW_WORD)}.
        :::

        A sum smaller than ${M} is its own remainder: a word with the sum 4 goes on hook 4.
      `,
      figure: { type: 'hash-table', mode: 'view', slots: M, keys: [SHOW_WORD], find: SHOW_WORD, alt: `A row of ${M} hooks, numbered 0 to ${M - 1}. The word ${SHOW_WORD} hangs on hook ${slotOf(SHOW_WORD)}. The other hooks are empty.` },
    },
    {
      id: 'place-keys',
      type: 'interact',
      auto: true,
      attempts: 8,
      title: 'Your turn at the cloakroom',
      text: r`
        The same cloakroom: **7 hooks**, numbered 0 to 6.

        **Hang up the five words** by tapping the right hook for each. For every word, add up the numbers of its letters (they are printed under the letters), divide by 7 and keep the **remainder**.
      `,
      widget: { type: 'hash-table', mode: 'place', slots: M, keys: FIRST_WORDS },
      check: (s) => s.done || `${plural(s.waiting, 'word is', 'words are')} still waiting. Work out the hook for the word at the top.`,
      solution: { done: true },
      hints: [
        'The first word is CAB: 3 + 1 + 2 = 6. Six is less than 7, so the remainder is 6 itself.',
        'BED: 2 + 5 + 4 = 11. Seven goes into 11 once, and 4 is left over.',
      ],
      explain: `
        ${FIRST_WORDS.map((w) => `${w}: ${sumLine(w)}, remainder ${slotOf(w)}`).join('. ')}.

        Now someone asks for BED. You do not look along the hooks. You repeat the sum, get ${slotOf('BED')}, and go straight there.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Hash functions and hash tables',
      text: `
        The thing you file and later look up (here a word) is called a **key**. A place in the table (here a hook) is called a **slot**.

        A rule that turns a key into a slot number is called a **hash function**. A table that files its entries by such a rule is a **hash table**.

        Storing and finding work the same way:

        1. Compute the hash of the key.
        2. Go to that slot.
        3. Compare the key with the entries there. Stop at a match or when that slot’s entries run out.

        The calculation can take longer for a longer word. It does not involve reading every word in the table.

        The cloakroom's hash function is "sum of the letter numbers, remainder on division by 7". Real ones are more thorough, but they do the same job.
      `,
    },
    {
      id: 'which-slot',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const word = rng.pick(WORD_POOL);
        const m = rng.pick([5, 7, 9, 11]);
        const sum = letterSum(word);
        const slot = sum % m;
        const times = Math.floor(sum / m);
        return {
          text: `
            A hash table has **${m} slots**, numbered 0 to ${m - 1}. Its hash function adds up the alphabet numbers of a word's letters (A = 1, B = 2, C = 3 …) and takes the remainder on division by ${m}.

            **Which slot does the word ${word} go to?**
          `,
          answer: slot,
          prefix: 'Slot',
          wrong: [
            [sum, `${sum} is the sum of the letters. The slot is the remainder when ${sum} is divided by ${m}.`],
            ...(times >= 1 ? [[times, `${m} goes into ${sum} ${times === 1 ? 'once' : `${times} times`}, but the slot is what is left over.`]] : []),
          ],
          hints: [
            `${[...word].map((ch) => `${ch} = ${letterNumber(ch)}`).join(', ')}.`,
            `The sum is ${sum}. What is left over when ${sum} is divided by ${m}?`,
          ],
          explain: times === 0
            ? `${word}: ${sumLine(word)}. That is less than ${m}, so it is its own remainder: slot **${slot}**.`
            : r`${word}: ${sumLine(word)}, and $${sum} = ${times} \times ${m} + ${slot}$. The remainder is the slot: **${slot}**.`,
        };
      },
    },
    {
      id: 'collisions',
      type: 'interact',
      auto: true,
      attempts: 8,
      title: 'Eight words, seven hooks',
      text: `
        The five words are on their hooks. Now three more arrive: ${listAnd(MORE_WORDS)}. That makes **8 words for 7 hooks**.

        **Hang them up** by the same rule.
      `,
      widget: { type: 'hash-table', mode: 'place', slots: M, placed: FIRST_WORDS, keys: MORE_WORDS },
      check: (s) => s.done || `${plural(s.waiting, 'word is', 'words are')} still waiting. Work out the hook for the word at the top.`,
      solution: { done: true },
      hints: [`${MORE_WORDS[0]}: ${sumLine(MORE_WORDS[0])}. What is left over when that is divided by 7?`],
      explain: `
        ${MORE_WORDS.slice(0, 2).join(' and ')} took the last two free hooks. Then came DIG: ${sumLine('DIG')}, remainder ${slotOf('DIG')}, and hook ${slotOf('DIG')} already held CAB.

        Hook ${slotOf('DIG')} now holds two words, and that was bound to happen: 8 words cannot each have one of 7 hooks to themselves.
      `,
    },
    {
      id: 'teach-collisions',
      type: 'info',
      title: 'Collisions and chains',
      text: `
        Two keys that land in the same slot are a **collision**. One way to handle this is **chaining**. Each slot holds a list. In this table a newcomer joins the end.

        To find ${CLASH[1]} later, the computer works out its slot, ${slotOf(CLASH[1])}, goes there and compares along the chain: first ${CLASH[0]}, then ${CLASH[1]}. That is **${CLASH.length} comparisons**, and the other ${ALL_WORDS.length - CLASH.length} words are never touched.

        If a word is missing, compare every word on its hook. An empty hook needs zero comparisons.

        With 3 slots, three keys may be lucky and get a slot each, but a fourth has nowhere new to go. More keys than slots always means a collision: the **pigeonhole principle**.
      `,
      figure: { type: 'hash-table', mode: 'view', slots: M, keys: ALL_WORDS, find: CLASH[1], alt: `The cloakroom with all eight words. ${FULL.map((c, i) => `Hook ${i}: ${c.join(', ')}`).join('. ')}. Hook ${slotOf(CLASH[1])} and its chain of two words are highlighted.` },
    },
    {
      id: 'pigeonhole',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const m = rng.pick([7, 10, 12, 31, 50, 100, 365, 1000]);
        return {
          text: `
            A hash table has **${group(m)} slots**. Its hash function may be as clever as you like.

            **What is the smallest number of keys that makes a collision certain?**
          `,
          answer: m + 1,
          unit: 'keys',
          wrong: [
            [m, `${group(m)} keys could still get a slot each, if the hash function happens to spread them perfectly. One more key cannot.`],
            [2, 'Two keys *can* collide, but they do not have to. The question asks when a collision becomes unavoidable.'],
            [2 * m, `That is far more than needed. Think about what happens to the key that arrives when all ${group(m)} slots are taken.`],
          ],
          hints: [`Imagine the luckiest case: every key so far has a slot of its own. When does the luck have to run out?`],
          explain: `
            If the first ${group(m)} keys all occupy separate slots, key number **${group(m + 1)}** has to share. If any two already share, a collision happened sooner.

            This is the pigeonhole principle. More keys than slots guarantees at least one collision. It says nothing about which keys will collide.
          `,
        };
      },
    },
    {
      id: 'lookup-cost',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        let words, table;
        for (let attempt = 0; attempt < 200; attempt++) {
          words = rng.sample(WORD_POOL, 10);
          table = hashAll(words, M, 'sum');
          if (longest(table) <= 4) break;
        }
        const miss = rng.int(0, 1) === 0;
        const word = rng.pick(miss ? WORD_POOL.filter((w) => !words.includes(w)) : words);
        const slot = slotOf(word);
        const chain = table[slot];
        const place = miss ? chain.length : chain.indexOf(word) + 1;
        const checked = chain.slice(0, place);
        return {
          text: `Search for **${word}**. The slot is the sum of letter positions (A = 1, B = 2, …), remainder on division by 7. Each chain is read from left to right.\n\n**How many words do you compare with ${word}** until you find it, or know that it is missing? If you find it, count that comparison too.`,
          figure: {
            type: 'hash-table', mode: 'view', slots: M, keys: words,
            alt: `A hash table with 7 slots. ${table.map((c, i) => `Slot ${i}: ${c.length ? c.join(', ') : 'empty'}`).join('. ')}.`,
          },
          answer: place,
          wrong: [
            [words.length, `Only the chain in slot ${slot} needs checking. The other slots cannot hold ${word}.`],
            ...(miss ? [
              [0, 'An absent word still needs to be checked against the entries in its chain.'],
              [place + 1, 'Reaching the end of a chain is not a comparison with another word.'],
            ] : [
              [chain.length, `Stop as soon as ${word} matches. Ignore any later entries.`],
              [place - 1, `Include the comparison with ${word} itself.`],
            ]),
            [slot, `${slot} is the slot number. Count the words checked in that slot.`],
          ].filter(([v], i, all) => v !== place && all.findIndex(([other]) => other === v) === i),
          hints: [
            `Add ${sumLine(word)}. What is the remainder when you divide by 7?`,
            `Look in slot ${slot}. Stop at the first match or at the end of the chain.`,
          ],
          explain: `${sumLine(word)}. Divided by 7, that leaves ${slot}, so look in slot ${slot}. ${checked.length ? `Compare ${listAnd(checked)}.` : 'That slot is empty.'} ${miss ? `${word} is missing.` : `The last comparison finds ${word}.`} That takes **${plural(place, 'comparison')}**.`,
        };
      },
    },
    {
      id: 'bad-hash',
      type: 'interact',
      attempts: 5,
      title: 'A good hash and a bad one',
      text: `
        Twelve words, seven slots, and two hash functions to choose from:

        - **First letter only**: the number of the first letter, remainder on division by 7.
        - **Sum of the letters**: the rule you know.

        **Switch between them, and leave the table on the function that keeps every chain at 2 words or fewer.**
      `,
      widget: { type: 'hash-table', mode: 'compare', slots: M, fns: ['first', 'sum'], keys: CROWD },
      check: (s) => s.longest <= 2 || `With "${s.fn === 'first' ? 'First letter only' : 'this function'}" the longest chain holds ${s.longest} words. Try the other function.`,
      solution: { fn: 'sum' },
      explain: `
        ${CROWD_FIRST[PILE].length} of the twelve words begin with B, and "first letter only" sends them all to slot ${PILE}. Finding ${CROWD_FIRST[PILE][CROWD_FIRST[PILE].length - 1]} there takes ${CROWD_FIRST[PILE].length} comparisons: the table has turned back into a list.

        The letter sum spreads the same words so that no slot holds more than ${longest(CROWD_SUM)}. That works well for these words. But ${ANAGRAMS.join(' and ')} have the same letters, so the sum always puts them together. Test a new rule on the kinds of keys you actually expect.
      `,
    },
    {
      id: 'teach-load',
      type: 'info',
      title: 'What does an average hide?',
      text: `
        The **load factor** is the number of keys divided by the number of slots. For a table with chains, that is the average chain length, including empty slots.

        For example, 12 keys in 60 slots give 12 ÷ 60 = 0.2. Both of these arrangements have that load factor.

        - Twelve slots hold one key each. The other 48 are empty.
        - One slot holds all 12 keys. The other 59 are empty.

        Finding the last key in the second arrangement takes 12 comparisons. A low average alone cannot prevent a long search.
      `,
    },
    {
      id: 'load-factor',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const slots = rng.pick([8, 16, 20, 40, 100, 200, 1000]);
        const factor = rng.pick([0.25, 0.5, 0.75, 1.5, 2, 2.5]);
        const keys = slots * factor;
        return {
          text: `A table with **${group(slots)} slots** holds **${group(keys)} keys**. What is its load factor?`,
          answer: factor,
          tolerance: 0.001,
          wrong: [
            [slots / keys, `That is slots ÷ keys. The load factor is keys ÷ slots: ${group(keys)} ÷ ${group(slots)}.`],
            [keys - slots, 'Divide, do not subtract: the load factor is an average per slot.'],
          ],
          hints: ['How many keys are there per slot on average?', `Divide ${group(keys)} by ${group(slots)}.`],
          explain: `
            ${group(keys)} ÷ ${group(slots)} = **${num(factor)}**.

            This is the average across all slots. Moving every key into one chain would leave this number unchanged.
          `,
        };
      },
    },
    {
      id: 'worst-case',
      type: 'choice',
      title: 'A crowded slot',
      text: 'This table has 100 slots and 100 different keys. Each slot holds a list. A lookup compares keys from the start of the list until it finds a match. **In the worst case, how many comparisons could a successful lookup take?**',
      options: [
        { text: '1 comparison', why: 'That would work if every slot held exactly one key. A load factor of 1 does not guarantee that.' },
        { text: '7 comparisons', why: 'Seven checks can suffice for binary search among 100 sorted keys. A chain is scanned in order.' },
        { text: '50 comparisons', why: 'The required key could be the last one in a chain longer than 50.' },
        { text: '100 comparisons', correct: true },
      ],
      explain: 'All 100 keys could share a slot. To find the last one, compare all 100. With a well-distributed hash and enough slots, a lookup usually examines only a few keys. This worst case still exists.',
    },
    {
      id: 'regrow',
      type: 'choice',
      stretch: true,
      title: 'Growing the table',
      text: 'A hook number is the remainder when a word’s letter sum is divided by the number of hooks. We expand from 7 hooks to 14. CAB sums to 6 and BED to 11. **Which words change hooks?**',
      options: [
        { text: 'Only BED moves.', correct: true },
        { text: 'Only CAB moves.', why: 'Six is smaller than 7 and 14. The remainder stays 6.' },
        { text: 'Both words move.', why: 'The divisor changes for both words, but a remainder can stay the same. Try 6 divided by 14.' },
        { text: 'Neither moves.', why: 'After expansion a lookup for BED checks hook 11. Leaving BED on hook 4 would hide it.' },
      ],
      explain: 'BED moves from hook 4 to hook 11. CAB stays on hook 6. Check every key against the new rule even though some keep their slot. Resizing takes work and cannot separate words with identical letter sums.',
    },
    {
      id: 'in-the-wild',
      type: 'info',
      title: 'Looking up Python keys',
      text: `
        Python’s **dictionaries** and **sets** use hash tables. The standard version of Python does not use chains. If another key is already in the slot, it tries other slots by a fixed rule. It compares the keys themselves to check for a match.

        A dictionary remembers **insertion order**. Enter \`"Zoe"\` before \`"Ana"\` and their names come back in that order when you list the keys. That does not put them in alphabetical order.

        If you repeatedly need all names between two letters, a sorted list keeps them together. For repeated lookups by exact name, a well-distributed hash can save comparisons.
      `,
    },
    {
      id: 'tradeoffs',
      type: 'bucket',
      review: true,
      text: 'Choose a starting point for each repeated task on a large collection. Compare a **well-distributed hash table** with a **list sorted by key**. Assume enough space for either.',
      buckets: ['Hash table', 'Sorted list'],
      items: [
        { text: 'Check whether a username is already taken', bucket: 0, why: 'One exact key, yes or no: compute the hash and look in one slot.' },
        { text: 'Count how often each word occurs in a book', bucket: 0, why: 'Each word is looked up by its exact spelling, again and again. That is what a hash table is best at.' },
        { text: 'Look up the price for a product code', bucket: 0, why: 'Hash the code and check the matching slot.' },
        { text: 'List all names in alphabetical order', bucket: 1, why: 'A hash function scatters the keys on purpose. Alphabetical order is lost.' },
        { text: 'Find every name between "Da" and "Dm"', bucket: 1, why: 'Neighbouring names end up in unrelated slots of a hash table. In a sorted list they sit side by side.' },
        { text: 'Find the name just before a given one alphabetically', bucket: 1, why: 'The item inserted just before this one might be far away alphabetically. Sorted neighbours answer the question directly.' },
      ],
      explain: 'A hash narrows the search to a slot for an exact key. In a sorted list, neighbouring names are next to each other. A dictionary can remember insertion order without maintaining alphabetical order.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A library expects a million records. A colleague says, “A sort and binary search need at least twenty comparisons per lookup. Hashing always needs one.” **What would you correct in each claim?**',
      model: `
        Binary search can get lucky on its first comparison. For a million sorted keys it needs at most 20 checks.

        A hash picks a slot. It takes work to compute, and several keys can share that slot. The cost then depends on the chain and where the match is. I would test both present and missing keys, including the most crowded slot.
      `,
    },
  ],
  recap: [
    'A **hash function** tells you where to look. Check the key itself for a match.',
    'Different keys can collide. With **chaining**, read the list at that slot until a match or the end.',
    '**Load factor** is keys ÷ slots. Even with a low average, a chain can be long.',
    'A hash table can help with repeated exact lookups. A sorted list groups keys in a range.',
  ],
  next: 'Next: the last lesson. Some problems have resisted every clever strategy, and nobody knows whether a fast method exists.',
};
