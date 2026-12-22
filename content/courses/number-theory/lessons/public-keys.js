// The Secret Life of Numbers · Lesson 7 · Build a Public Key
import { r } from '../../../kit.js';
import { powMod } from '../helpers.js';

// The toy system used throughout: N = 3 × 11, lock with the power 3, unlock with the power 7.
const N = 33;
const E = 3;
const D = 7;

export default {
  id: 'public-keys',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Whispering in a crowded room',
      text: `
        Two people who have never met want to send each other secret messages. They can only
        talk in public, and an eavesdropper hears **every word** they say, including whatever
        they say about the code.

        **Can they still keep their messages secret?**
      `,
      shuffle: false,
      options: [
        { text: 'No: whatever they agree on, the eavesdropper knows it too' },
        { text: 'Only if they met in private first to agree on a key' },
        { text: 'Yes', correct: true },
      ],
      explain: `
        Yes, if the listener can only listen. A sender can use the recipient’s
        public key to lock a message. The recipient keeps a different key
        for opening it.

        We’ll use tiny numbers so you can follow both calculations on paper.
        Anyone can work out the private key in this example.
      `,
    },
    {
      id: 'recipe',
      type: 'info',
      title: 'A lock with two numbers',
      text: r`
        Here is a toy version. It is built on a clock with $N = 33$ places.

        | part | value | who should know it |
        |:--|:--|:--|
        | the clock size | $N = 33$ | **everyone** |
        | the locking power | $e = 3$ | **everyone** |
        | the unlocking power | $d = 7$ | only the owner |

        A message is a whole number $m$ from 0 to 32.

        - **To lock it**, anyone works out $\;m^3 \bmod 33$.
        - **To unlock it**, the owner raises the result to the power 7, again mod 33.

        The two public numbers are the **public key**: the open padlock you met two lessons ago.
        The unlocking power is the **private key**.
      `,
    },
    {
      id: 'example-lock',
      type: 'info',
      title: 'Worked example: lock a message',
      text: r`
        Say the message is the number 13. To lock it with the public key, raise it to the power 3 and keep the remainder mod 33.

        :::example Lock 13
        - $13 \times 13 = 169 = 5 \times 33 + 4$, so keep 4
        - $4 \times 13 = 52 = 1 \times 33 + 19$, so keep 19
        - so $13^3 \bmod 33 = 19$

        The locked message is **19**. That is what gets sent.
        :::

        Anyone can do this because 33 and 3 are public. The receiver can use the private power 7 to turn 19 back into 13.
      `,
    },
    {
      id: 'lock',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const m = rng.pick([2, 4, 5, 6, 7, 8, 9]);
        const cube = m * m * m;
        const answer = cube % N;
        const square = (m * m) % N;
        const product = square * m;
        const reduced = m * m >= N;
        return {
          text: r`
            Your message is the number **${m}**. Lock it with the public key:

            $$ ${m}^3 \bmod 33 $$
          `,
          answer,
          wrong: [
            [cube, r`That is $${m}^3$. Now take its remainder on division by 33.`],
            [(m * 3) % N, r`That is ${m} times 3. Locking means ${m} *to the power* 3.`],
            [powMod(m, D, N), r`That uses the private power 7. Locking uses the public power 3.`],
          ].filter(([v], i, all) => v !== answer && all.findIndex(([u]) => u === v) === i),
          hints: [r`Multiply and reduce, one step at a time: $${m} \times ${m} = ${m * m}$, which ${reduced ? `leaves ${square}` : 'is under 33, so keep it'}. Multiply by ${m} once more, and reduce if you need to.`],
          explain: r`$${m} \times ${m} = ${m * m}$ ${reduced ? `leaves ${square}` : 'is under 33'}, and $${square} \times ${m} = ${product}$ ${product >= N ? `leaves ${answer}` : 'is under 33 too'}. So the locked message is **${answer}**. Anyone could have done that. Undoing it is another matter.`,
        };
      },
    },
    {
      id: 'unlock',
      type: 'interact',
      title: 'Open it',
      text: r`
        You own the lock. A message arrives, locked with your public key: the number **29**.

        **Unlock it with your private key**: raise 29 to the power 7 on the 33-clock.
      `,
      widget: { type: 'power-cycle', m: N, base: 29, max: D, alt: 'A dial with 33 places, set up to take powers of 29.' },
      check: (s) => s.n === D || 'The private key is the power 7. Slide the power all the way up to 7.',
      solution: { n: D },
      explain: r`
        The marker lands on **17**. Here’s a way to check it on paper.
        Keep only the remainder mod 33 after each multiplication.

        - Squaring 29 gives 841, with remainder 16.
        - Squaring 16 gives 256, with remainder 25.
        - Since $7 = 4 + 2 + 1$, multiply the results for those powers.
          $25 \times 16 = 400$ leaves 4. Then $4 \times 29 = 116$ leaves 17.

        Check in the other direction. $17^3 = 4913 = 148 \times 33 + 29$.
        That gives back the number we received.
      `,
    },
    {
      id: 'recover',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        // Two short multiplications each, no fixed points, and no answer that is already printed in the question.
        const c = rng.pick([2, 6, 8, 14, 18, 24, 26, 30]);
        const square = (c * c) % N;
        const fourth = (square * square) % N;
        const first = fourth * square;
        const sixth = first % N;
        const answer = powMod(c, D, N);
        return {
          text: r`
            Your public key in the toy code has clock size 33 and power 3.
            Your private power is 7. You receive the locked number **${c}**.
            To unlock it, work out $${c}^7 \bmod 33$.

            The squaring is done for you: on the 33-clock, $${c}^2$ gives ${square} and $${c}^4$ gives ${fourth}.
            Since $7 = 4 + 2 + 1$, multiply those two results, then multiply by ${c} once more.
            Reduce after each multiplication.

            What was the **original message**?
          `,
          answer,
          wrong: [
            [powMod(c, E, N), 'That locks the number a second time. Unlocking uses the private power 7.'],
            [c, 'That is the locked number you received. Unlocking it gives a different number.'],
            [sixth, r`That is $${c}^6 \bmod 33$. Multiply by ${c} once more and reduce.`],
          ],
          hints: [
            first < N
              ? r`Start with $${fourth} \times ${square} = ${first}$. That is under 33, so keep it.`
              : r`Start with $${fourth} \times ${square} = ${first}$. What is left after taking away as many 33s as you can?`,
            first < N
              ? r`Now work out $${sixth} \times ${c}$ and take away as many 33s as you can.`
              : r`${first} leaves ${sixth}. Now work out $${sixth} \times ${c}$ and reduce again.`,
          ],
          explain: r`
            $${fourth} \times ${square} = ${first}$ ${first < N ? 'is under 33, so keep it' : `leaves ${sixth}`}.
            One more factor: $${sixth} \times ${c} = ${sixth * c}$ leaves **${answer}**.
          `,
        };
      },
    },
    {
      id: 'why',
      type: 'fill',
      title: 'Why 7 undoes 3',
      text: r`
        The clock size is a product of two primes: $33 = 3 \times 11$. Take one off each prime and
        multiply. Then look at what the two powers do together.
      `,
      template: r`
        $(3 - 1) \times (11 - 1) =$ [[20]]

        Locking and then unlocking raises the message to the power $3 \times 7 =$ [[21]].

        And 21 leaves remainder [[1]] when divided by 20.
      `,
      explain: r`
        21 is 20 steps and then 1 more. By Fermat’s little theorem, the powers of $m$
        are back on 1 every 2 steps on the 3-clock and every 10 steps on the 11-clock.
        Both 2 and 10 fit exactly into 20.

        So after 20 steps both clocks show 1, and step 21 lands on the message again.
        (If $m$ is a multiple of 3 or of 11, that clock simply shows 0 throughout.)

        Two numbers that match on the 3-clock and on the 11-clock also match on the
        33-clock, because 3 and 11 are different primes. So 7 undoes 3 for every message.
      `,
    },
    {
      id: 'teach-key-rule',
      type: 'info',
      title: 'How a key pair is made',
      text: r`
        Here is one rule that makes the two powers undo each other.

        1. Pick **two different odd primes** and call them $p$ and $q$. The clock size is $N = p \times q$.
        2. Work out $(p - 1) \times (q - 1)$.
        3. Choose the powers $e$ and $d$ so that $e \times d$ leaves **remainder 1** when divided by that number.

        :::example The toy lock
        The primes are 3 and 11, and $e = 3$. Then $(3 - 1) \times (11 - 1) = 20$.
        The numbers that leave remainder 1 on division by 20 are 21, 41, 61 …
        The first multiple of 3 among them is $21 = 3 \times 7$, so $d = 7$.
        :::

        Publish $N$ and $e$. Keep the primes and $d$ private. For the next example, the public power has already been chosen to work with the primes.
      `,
    },
    {
      id: 'find-d',
      type: 'numeric',
      stretch: true,
      title: 'Make your own key',
      text: r`
        Build a new lock from the primes 3 and 23. The clock size is $N = 69$, and
        $(3 - 1) \times (23 - 1) = 44$. Keep the locking power $e = 3$.

        Choose the unlocking power $d$ so that $3 \times d$ leaves **remainder 1** when divided by 44.
        **Find the smallest $d$ that does.**
      `,
      answer: 15,
      prefix: '$d =$',
      feedback: (v) => (Number.isInteger(v) && v > 15 && (3 * v) % 44 === 1
        ? r`$3 \times ${v} = ${3 * v}$ does leave remainder 1, so ${v} would unlock too. But a smaller power also works. Find that one.`
        : null),
      wrong: [
        [7, r`That was the key for $N = 33$. Here $3 \times 7 = 21$, which leaves remainder 21 on division by 44.`],
        [14, r`$3 \times 14 = 42$: two short of 44, so the remainder is 42, not 1.`],
        [16, r`$3 \times 16 = 48$, which leaves remainder 4. You need remainder 1.`],
      ],
      hints: [
        'The numbers that leave remainder 1 on division by 44 are 45, 89, 133 …',
        'Which of 45, 89, 133 is a multiple of 3?',
      ],
      explain: r`
        $3 \times 15 = 45 = 1 \times 44 + 1$, so $d = 15$.

        The old private power 7 would have given 21. Changing the clock size
        can change which private power works, even with the same public power.
      `,
    },
    {
      id: 'attacker',
      type: 'choice',
      text: 'In the second example the primes are 3 and 23. The clock has 69 places, the locking power is 3 and the unlocking power is 15. Which pair should appear in a public directory?',
      options: [
        { text: 'Clock 69 and power 3', correct: true },
        { text: 'Clock 69 and power 15', why: 'Power 15 undoes the lock on this clock. The receiver should keep that power private.' },
        { text: 'Primes 3 and 23', why: 'The product goes in the directory. The factors are meant to stay private.' },
        { text: 'Powers 3 and 15', why: 'A sender needs the clock size and the public power. This pair includes the private power instead of the clock size.' },
      ],
      explain: `
        A sender needs the clock size 69 to take remainders and
        the power 3 to lock the message.

        The toy code has a problem here. The same 3 appears as a prime
        factor and as a public power. Even the directory gives away a factor.
        Working arithmetic is only one requirement for a secure code.
      `,
    },
    {
      id: 'signature',
      type: 'info',
      title: 'What can a signature tell you?',
      text: `
        A map publisher offers a free download. Anyone can read the map.
        How could you tell if a town had been erased after publication?

        The publisher can use a private key to make a **digital signature**
        for the file. You check the signature against the downloaded file
        using a public key you already trust belongs to the publisher.

        If someone edits the file, the old signature should fail the check.
        An error in the map **before** signing would pass unnoticed.

        Real RSA signatures use a short fingerprint computed from the file
        and a precise rule for encoding it. Reversing our toy calculation
        on a bare number cannot give that protection.
      `,
    },
    {
      id: 'sign',
      type: 'choice',
      review: true,
      title: 'Checking a newsletter',
      text: `
        A town publishes a signed newsletter. You check the signature using
        the town’s trusted public key. It passes. Assuming the private key
        has stayed secure, which conclusion is supported?
      `,
      options: [
        { text: 'The file matches the one the town signed', correct: true },
        { text: 'All dates in the newsletter are accurate', why: 'A wrong date may already have appeared in the signed copy.' },
        { text: 'Only local residents can read the file', why: 'Checking a signature places no restriction on who can read the file.' },
        { text: 'The mayor personally approved the text', why: 'Other staff could have signed it for the town.' },
      ],
      explain: `
        The check connects this copy with the signing key.
        Even a newsletter that passes could list Monday’s meeting
        on the wrong day. Check the calendar separately.
      `,
    },
    {
      id: 'roles',
      type: 'match',
      review: true,
      text: 'In the two-prime toy code, which part plays each role?',
      pairs: [
        [r`$N$`, 'Public: the product of two primes'],
        [r`$e$`, 'Public: the power that locks'],
        [r`$d$`, 'Private: the power that unlocks'],
        [r`The two primes`, 'Private factors of the clock size'],
      ],
      explain: 'The sender gets $N$ and $e$. The receiver keeps $d$ and the primes private. With tiny numbers like 33, someone could easily work out the primes.',
    },
    {
      id: 'real',
      type: 'info',
      title: 'Where the toy code falls short',
      text: `
        Our arithmetic is part of **RSA**, named after Rivest, Shamir and
        Adleman. Suppose two people send the same number 13 with our public
        key. Everyone watching sees 19 both times.

        - **Size.** A 2,048-bit clock has 617 decimal digits. That makes
          the prime factors much harder to find when they are well chosen.
          A bigger clock alone would still reveal repeats.
        - **Padding.** RSA encryption can first turn the message into a
          carefully formatted block with fresh random bits. The same message
          can then produce different results.
        - **Trust.** If someone hands you a public key, how do you know
          whose it is? The arithmetic cannot tell you that.
      `,
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'Which statements hold for the two-prime public-key scheme in this lesson?',
      options: [
        { text: 'Anyone with the public key can lock a message', correct: true },
        { text: 'The receiver should keep the unlocking power private', correct: true },
        { text: 'Knowing the public key and both factors gives enough information to find an unlocking power', correct: true },
        { text: 'A larger clock alone hides repeated messages in the toy code', why: 'The same input still gives the same remainder every time.' },
        { text: 'Both people need to arrange a private meeting to exchange keys', why: 'The sender can use a public key from a trusted source.' },
      ],
      explain: `
        Senders need the public clock size and locking power.
        Knowing both prime factors as well would let someone apply the
        recipe for an unlocking power. In real use, even a large clock
        needs additional safeguards such as randomized padding for encryption.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'Suppose finding the two prime factors of a large RSA clock became as easy as multiplying them. Which step in our argument for privacy would fail?',
      model: `
        The public clock size would give away both factors. Those are the
        ingredients for the number we used to choose an unlocking power.
        The two powers would still undo each other, but anyone could now
        work out a power that undoes the lock.
      `,
    },
  ],
  recap: [
    'Senders get the clock size $N$ and the locking power $e$. The receiver keeps the unlocking power $d$ and the two prime factors private.',
    'For distinct odd primes $p$ and $q$, one rule that works is to choose $e$ and $d$ so that $e \\times d$ leaves remainder 1 on division by $(p-1) \\times (q-1)$.',
    'The toy code gives the same result for repeated messages. Real RSA encryption uses additional steps such as randomized padding.',
    'A valid digital signature links the file to a key. You still need to know whose key it is and whether the contents are true.',
  ],
  next: 'Why must there be a prime missing from any finite list of primes? Try the argument again without looking back. Proofs: How to Be Certain takes up arguments like this. It uses letters for numbers, as in Algebra Foundations.',
};
