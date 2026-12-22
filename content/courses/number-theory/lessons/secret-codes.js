// The Secret Life of Numbers · Lesson 5 · Secret Codes
import { r, plural } from '../../../kit.js';
import { ALPHABET, caesar } from '../helpers.js';

/** The alphabet with its numbers, A = 0 … Z = 25, in two rows of thirteen. */
function alphabetStrip() {
  const w = 26;
  let out = '';
  for (let i = 0; i < 26; i++) {
    const x = 11 + (i % 13) * w;
    const y = 4 + Math.floor(i / 13) * 62;
    out += `<rect class="fill-surface stroke-ink" stroke-width="1.5" x="${x}" y="${y}" width="${w}" height="30"/>`
      + `<rect class="fill-violet-soft stroke-ink" stroke-width="1.5" x="${x}" y="${y + 30}" width="${w}" height="22"/>`
      + `<text class="fig-label" x="${x + w / 2}" y="${y + 21}" text-anchor="middle">${ALPHABET[i]}</text>`
      + `<text class="fig-label-sm" x="${x + w / 2}" y="${y + 46}" text-anchor="middle">${i}</text>`;
  }
  return {
    type: 'svg', viewBox: '0 0 360 122', maxWidth: 520, content: out,
    alt: 'The alphabet with a number under each letter: A is 0, B is 1, C is 2, and so on up to Z, which is 25.',
  };
}

const FIRST_SECRET = caesar('WELL DONE YOU FOUND THE KEY', 7);
const LONG_SECRET = caesar('EVERY SECRET NEEDS A KEY. THE BEST KEYS ARE THE ONES NOBODY ELSE CAN GUESS.', 9);

export default {
  id: 'secret-codes',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A message from Caesar',
      text: `
        Julius Caesar is said to have written his private letters in a simple code. One of his orders might have looked like this:

        **DWWDFN DW GDZQ**

        Can you guess what it says? Look at the pattern of repeated letters.
      `,
      options: [
        { text: 'ATTACK AT DAWN', correct: true },
        { text: 'RETURN TO ROME' },
        { text: 'FOLLOW ME HOME' },
        { text: 'BEWARE OF FIRE' },
      ],
      explain: `
        **ATTACK AT DAWN.** The pattern gives it away: D-W-W-D has the same shape as A-T-T-A.

        According to the Roman historian Suetonius, Caesar replaced every letter by the one **three places further on** in the alphabet:
        A became D, B became E, and so on.
      `,
    },
    {
      id: 'teach-caesar',
      type: 'info',
      title: 'A cipher and its key',
      text: `
        A **cipher** is a rule for scrambling a message. Caesar's rule moves every letter on by the same number of places.
        That number is the **key**. Caesar's key was 3.

        :::example Key 3
        - To **encode**, move each letter 3 places on: A becomes D and T becomes W, so ATTACK becomes DWWDFN.
        - At the end, the alphabet wraps round: X becomes A, Y becomes B, Z becomes C.
        - To **decode**, move each letter 3 places back: D becomes A again.
        :::

        On the wheel, the outer ring is the ordinary alphabet and the inner ring is the secret one, turned by 3 places.
      `,
      figure: {
        type: 'cipher-wheel', text: 'ATTACK AT DAWN', mode: 'encode', shift: 3, static: true,
        alt: 'A cipher wheel with two rings of letters. The inner ring is turned 3 places, so that D sits under A, E under B, and so on. Below it, ATTACK AT DAWN is encoded as DWWDFN DW GDZQ.',
      },
    },
    {
      id: 'wheel',
      type: 'interact',
      title: 'Turn the wheel',
      text: `
        This wheel does Caesar's trick with any number of places. The outer ring is the ordinary alphabet; the inner ring is the secret one.

        A new message has arrived, and its key is not 3. **Turn the wheel, or drag the slider, until the message makes sense.**
      `,
      widget: { type: 'cipher-wheel', text: FIRST_SECRET, mode: 'decode' },
      check: (s) => {
        if (s.shift === 7) return true;
        if (s.shift === 0) return 'Key 0 moves nothing. Turn the wheel and watch the yellow line.';
        return 'Still gibberish. Keep turning: there are only 25 keys to try.';
      },
      solution: { shift: 7 },
      attempts: 6,
      hints: ['Go through the keys one at a time and read the yellow line after each step.'],
      explain: `
        Key **7** does it. Nobody told you the key: you simply tried them until one worked.

        Remember how easy that was. It is about to matter.
      `,
    },
    {
      id: 'names',
      type: 'info',
      title: 'A code is arithmetic',
      text: r`
        Number the letters, starting from 0. Then a Caesar cipher is nothing but **addition on a clock with 26 places**:

        $$ \text{new letter} = (\text{letter} + \text{key}) \bmod 26 $$

        Take key 3. H is 7, and $7 + 3 = 10$, which is K. Near the end of the alphabet the clock wraps round:
        Y is 24, and $(24 + 3) \bmod 26 = 1$, which is B.

        To decode, subtract the key instead.
      `,
      figure: alphabetStrip(),
    },
    {
      id: 'encode',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const k = rng.int(4, 12); // never 3: Caesar's own key is the lesson's worked example
        const wraps = rng.bool(0.6);
        const i = wraps ? rng.int(26 - k, 25) : rng.int(0, 25 - k);
        const j = (i + k) % 26;
        return {
          text: `Encode the letter **${ALPHABET[i]}** with a Caesar cipher, key **${k}**. The letters are numbered from A = 0 to Z = 25.`,
          figure: alphabetStrip(),
          template: r`**${ALPHABET[i]}** is letter number [[${i}]]. Add the key: $(${i} + ${k}) \bmod 26 =$ [[${j}]], which is the letter [[${ALPHABET[j]}]].`,
          hints: [wraps ? `${i} + ${k} goes past 25, so the clock wraps round: subtract 26.` : `Find ${ALPHABET[i]} in the table, then count on ${k} places.`],
          explain: wraps
            ? r`$${i} + ${k} = ${i + k}$, which is past the end of the alphabet. The clock wraps round: $${i + k} - 26 = ${j}$, and letter ${j} is **${ALPHABET[j]}**.`
            : r`$${i} + ${k} = ${j}$, and letter ${j} is **${ALPHABET[j]}**. No wrapping was needed this time.`,
        };
      },
    },
    {
      id: 'how-many-keys',
      type: 'numeric',
      text: 'A Caesar cipher moves every letter on by the same number of places. **How many different keys are there that actually change the message?**',
      answer: 25,
      wrong: [
        [26, 'Moving every letter on 26 places brings each one back to itself, just like key 0. That key changes nothing.'],
        [24, 'Count again: keys 1, 2, 3, … up to the last one that is not a full turn.'],
      ],
      hints: ['Keys 1, 2, 3, … How far can you go before the alphabet is back where it started?'],
      explain: 'Keys 1 to 25 give 25 different codes. Key 26 is the same as key 0, key 27 the same as key 1, and so on: it is arithmetic mod 26.',
    },
    {
      id: 'crack',
      type: 'interact',
      title: 'Break it without trying every key',
      text: `
        There is an even faster attack than trying all 25 keys. In English, **E** is by far the most common letter.

        Under this message you can see which letters turn up most often in the secret. **Use that clue to find the key.**
      `,
      widget: { type: 'cipher-wheel', text: LONG_SECRET, mode: 'decode', top: 3 },
      check: (s) => {
        if (s.shift === 9) return true;
        if (s.shift === 0) return 'Find E on the outer ring. Which secret letter is probably standing in for it?';
        return 'Not readable yet. The most common secret letter is probably E in disguise: turn the wheel until it sits under E.';
      },
      solution: { shift: 9 },
      attempts: 6,
      hints: [
        'The most common letter in the secret is N. It is probably standing in for E.',
        'Turn the inner ring until N sits under E on the outer ring.',
        'N is letter 13 and E is letter 4. The key is the difference.',
      ],
      explain: r`
        The most common secret letter, N, is E in disguise. N is 13 and E is 4, so the key is $13 - 4 = 9$.

        This attack is called **frequency analysis**. The Arab scholar al-Kindi described it in the 9th century, and it breaks far more complicated letter codes than Caesar's.
      `,
    },
    {
      id: 'why-weak',
      type: 'choice',
      review: true,
      text: `
        A friend writes a whole page in English with a Caesar cipher, which moves
        every letter on by the same number of places. She says: "A page is much
        harder to crack than a single word." Is she right?
      `,
      options: [
        { text: 'No: there are still only 25 keys to try, and more letters to count', correct: true },
        { text: 'Yes: every extra word adds 25 more keys to try', why: 'The same key is used for every word, so extra words add no new keys.' },
        { text: 'Yes: a long text hides which letters are most common', why: 'It is the other way round. In a long text the common letters, such as E, stand out more clearly.' },
        { text: 'No: the longer the text, the fewer keys there are to try', why: 'The number of keys does not depend on the length. It is 25 for one word and 25 for a whole page.' },
      ],
      explain: `
        Shifts 1 to 25 are the only ones that change the text, however long it is.

        A longer message even helps the attacker. With more letters to count,
        the letter standing in for E is easier to spot.
      `,
    },
    {
      id: 'multiply',
      type: 'numeric',
      title: 'A one-way street',
      text: `
        Modern codes are built on things that are easy to do but hard to undo. Here is the most famous one, starting with the easy direction.

        **Multiply the two primes 37 and 61.** Use pencil and paper, or a calculator.
      `,
      answer: 2257,
      hints: [r`$37 \times 61 = 37 \times 60 + 37$`],
      explain: r`
        $37 \times 61 = 2257$. One multiplication: a minute by hand, an instant on a calculator.

        A computer multiplies two primes that are hundreds of digits long in well under a millisecond.
      `,
    },
    {
      id: 'hunt',
      type: 'interact',
      title: 'Now go backwards',
      text: `
        Somebody else multiplied two primes and got **2491**. They are keeping the two primes secret.

        **Find them.** Tap a prime to try dividing by it.
      `,
      widget: { type: 'factor-hunt', n: 2491 },
      check: (s) => {
        if (s.found) return true;
        if (!s.tries) return 'Tap a prime to test whether it divides 2491.';
        return `No luck after ${plural(s.tries, 'division')}. Keep hunting.`;
      },
      solution: { tried: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47] },
      attempts: 8,
      hints: [
        'Your divisibility tests can save a few tries: 2491 is odd, it does not end in 0 or 5, and its digits add up to 16.',
        'If the two primes are close together, both are near the square root of 2491, which is just under 50.',
      ],
      explain: r`
        $2491 = 47 \times 53$.

        Forwards took one multiplication. Backwards, with no clues, means testing prime after prime: 15 divisions if you start from 2, and this is only a four-digit number.
      `,
    },
    {
      id: 'scale',
      type: 'choice',
      title: 'How long would the hunt take?',
      text: `
        Hunt for a prime factor as you just did, trying the primes up to the
        square root. Say you test one prime every second. In the worst case
        it takes this long:

        | Digits in the number | Primes to test | Time |
        |---:|---:|---:|
        | 4 | 25 | 25 seconds |
        | 8 | 1,229 | about 20 minutes |
        | 16 | 5,761,455 | about 67 days |

        Each row has twice as many digits as the one before. **What happens to the time?**
      `,
      options: [
        { text: 'It is multiplied by more and more each time', correct: true },
        { text: 'It doubles each time, like the digits', why: 'Twice 25 seconds is under a minute. The table says about 20 minutes.' },
        { text: 'It is multiplied by the same amount each time, about 50', why: 'That is right for the first jump. But 50 times 20 minutes is less than a day, not 67 days.' },
      ],
      explain: `
        The first jump multiplies the time by about 50, the second by about 4,700.
        One more doubling, to 32 digits, and the hunt could take almost 9 million years.

        These figures describe one method. A number with a small factor
        needs far fewer checks, and faster factoring methods exist. The
        table cannot prove how long every method must take.
      `,
    },
    {
      id: 'rsa',
      type: 'info',
      title: 'What can be public?',
      text: `
        Imagine an **open padlock** anyone can close. The owner keeps the
        key that opens it. In **public-key cryptography**, the public part
        can be shared even with people you have never met.

        One example is **RSA**. In the two-prime version the owner multiplies
        two huge secret primes and publishes the product, $N$, together with
        a second number. Those two numbers are the open padlock: anyone can
        lock a message with them.

        Opening it takes a private number, which the owner works out from the
        two primes. So anyone who found the factors of $N$ could open the
        padlock too. For carefully chosen large primes, no practical way to
        find them is known on ordinary computers.

        :::note
        Nobody has *proved* that factoring must be slow. And a hard
        factoring problem by itself cannot make a complete system safe.
        :::
      `,
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'Which statements about a Caesar shift and two-prime RSA are true?',
      options: [
        { text: 'A Caesar shift uses addition modulo 26.', correct: true },
        { text: 'A 29-place shift has the same effect as a 3-place shift.', correct: true },
        { text: 'The RSA product can be public while its factors stay secret.', correct: true },
        { text: 'Trial division sets a speed limit for every factoring method.', why: 'It gives a cost for one method. Other methods can use fewer operations.' },
        { text: 'A longer Caesar message requires more possible shifts.', why: 'Each new letter uses the same shift. The number of possible shifts stays fixed.' },
      ],
      explain: `
        On the letter clock a complete turn adds 26, so 29 and 3
        have the same effect. In two-prime RSA the product is public.
        Its size and the way the primes are chosen matter because
        recovering the factors would expose the private key.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A friend thinks a public key is a contradiction. Which information in two-prime RSA can be public, and which information must stay private?',
      model: `
        The product of the primes and the second number used for locking
        can be public. The two primes and the owner's private number must
        stay secret. Finding the primes from a properly chosen large product
        is believed to be hard. The next two lessons show how the locking
        and unlocking work.
      `,
    },
  ],
  recap: [
    'A Caesar shift adds one number to every letter modulo 26. There are 25 shifts that change the letters.',
    'Trial division tests possible prime factors up to the square root. A table for this method cannot rule out a faster one.',
    'Two-prime RSA publishes a product and a second number for locking. The two factors stay private. With well-chosen large keys, finding them from their product is believed to be hard.',
  ],
  next: 'How can you find the last digit of a huge power without writing the number out?',
};
