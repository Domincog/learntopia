// Aptitude & Cognitive Tests · Lesson 11 · Letter Sequences, Codes & Symbol Logic
import { cleanWrong } from '../helpers-mental.js';
import { ALPHABET, letterPos, posLetter, shiftWord, letterOptions, CODE_WORDS } from '../helpers-series.js';

export default {
  id: 'letter-code-series',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A sequence of letters',
      text: `
        On a cognitive test you see:

        **C, F, I, L, O, ?**

        **Which letter comes next?**
      `,
      shuffle: false,
      options: [
        { text: '**P**', why: 'O → P is only +1, whereas every previous jump skipped two letters (+3).' },
        { text: '**Q**', why: 'O → Q is +2, one letter short of the +3 pattern.' },
        { text: '**R**', correct: true },
        { text: '**S**', why: 'O → S is +4, one letter past the +3 pattern.' },
      ],
      explain: `
        Turn the letters into positions: **C(3), F(6), I(9), L(12), O(15)**. Each step adds **+3**, so the next position is **18**, which is **R**!

        Counting from A each time can put you one place out. Five anchor letters give you closer starting points.
      `,
    },
    {
      id: 'teach-ejoty',
      type: 'info',
      title: 'Finding a letter’s number',
      text: `
        There are **26 letters** in the English alphabet (**A = 1** to **Z = 26**). Instead of memorising all 26 numbers, learn just **five multiples of 5**—the word **EJOTY**:

        | Letter | **E** | **J** | **O** | **T** | **Y** |
        |:--:|:--:|:--:|:--:|:--:|:--:|
        | Position | **5** | **10** | **15** | **20** | **25** |

        For **A** and **B** use 1 and 2 directly. Every other letter is within two steps of one of those five positions.
        - Need **M**? It sits 2 before **O(15)** → **M = 13**.
        - Need **18**? It sits 2 before **T(20)** → **R = 18**.
        - **Clock wrap-around (both ways):** Going past **Z(26)** wraps forward back to **A(1)**—subtract 26 (e.g. **X(24) + 4 = 28 → 28 − 26 = 2 → B**). Going back past **A(1)** wraps backward to **Z(26)**—add 26 (e.g. **B(2) − 3 = −1 → −1 + 26 = 25 → Y**)!

        Tap any letter below to see how close it sits to its nearest EJOTY anchor.
      `,
      figure: {
        type: 'series-diff', mode: 'alpha', anchors: true, letters: ['C', 'F', 'I', 'L', 'O'],
        alt: 'Interactive A to Z alphabet strip with positions 1 to 26 and EJOTY anchors highlighted in teal.',
      },
    },
    {
      id: 'interact-alpha',
      type: 'interact',
      title: 'Find the next letter on the strip',
      text: `
        Look at the letter sequence **D, H, L, P, ?** (positions **4, 8, 12, 16, ?**).

        Choose the next letter on the strip.
      `,
      widget: {
        type: 'series-diff', mode: 'alpha', anchors: true, letters: ['D', 'H', 'L', 'P'], pick: true,
        alt: 'Interactive A to Z alphabet strip with D, H, L and P highlighted so you can tap the next letter.',
      },
      check: (s) => {
        if (s.selected === 'T') return true;
        if (!s.selected) return 'Tap a letter tile on the alphabet strip first.';
        const gap = s.pos - 16;
        return `${s.selected} is position ${s.pos} (${gap >= 0 ? `+${gap}` : gap} from P=16). Each step adds +4: 16 + 4 = 20.`;
      },
      solution: { selected: 'T' },
      hints: ['D=4, H=8, L=12, P=16 — every jump is +4.', '16 + 4 = 20. Which EJOTY anchor is #20?'],
      explain: 'Each step adds **+4** (4, 8, 12, 16 → **20**), and **20** is the EJOTY anchor **T**!',
    },
    {
      id: 'prac-ejoty-match',
      type: 'match',
      gen: (rng) => {
        const pool = [
          ['D', '4'], ['G', '7'], ['I', '9'], ['K', '11'], ['L', '12'],
          ['N', '14'], ['P', '16'], ['S', '19'], ['V', '22'], ['X', '24'],
        ];
        const picked = rng.sample(pool, 4);
        return {
          text: 'Use the **EJOTY** anchors (**E=5, J=10, O=15, T=20, Y=25**) to match each letter to its alphabet position—without counting from A!',
          pairs: picked,
          explain: picked.map(([l, p]) => `**${l} = ${p}**`).join(' · '),
        };
      },
    },
    {
      id: 'rev-letter-skip',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const mode = rng.pick(['const-fwd', 'const-back', 'growing', 'wrap']);
        if (mode === 'const-fwd') {
          const step = rng.pick([2, 3, 4, 5]);
          const start = rng.int(1, 26 - 4 * step);
          const pos = Array.from({ length: 4 }, (_, i) => start + i * step);
          const ansPos = start + 4 * step;
          const seq = pos.map(posLetter).join(', ');
          const ans = posLetter(ansPos);
          return {
            text: `Which letter comes next? The step stays fixed or grows steadily. A follows Z.\n\n**${seq}, ?**`,
            options: letterOptions(ans, [
              [posLetter(ansPos - 1), `One letter short! Add +${step} carefully from ${posLetter(pos[3])}(${pos[3]}).`],
              [posLetter(ansPos + 1), `One letter too far! Add +${step} carefully from ${posLetter(pos[3])}(${pos[3]}).`],
              [posLetter(ansPos + step), `That skips ahead twice (+${2 * step}) instead of once (+${step}).`],
            ]),
            hints: [
              `Convert using EJOTY: ${pos.map((p) => `${posLetter(p)}=${p}`).join(', ')}.`,
              `Every step adds +${step}. Compute ${pos[3]} + ${step} = ${ansPos}.`,
            ],
            explain: `In positions: **${pos.join(', ')}** (+${step} each time). Next is **${ansPos} → ${ans}**.`,
          };
        }
        if (mode === 'const-back') {
          const step = rng.pick([2, 3, 4]);
          const start = rng.int(4 * step + 1, 26);
          const pos = Array.from({ length: 4 }, (_, i) => start - i * step);
          const ansPos = start - 4 * step;
          const ans = posLetter(ansPos);
          return {
            text: `Which letter comes next? The step stays fixed or grows steadily. A follows Z.\n\n**${pos.map(posLetter).join(', ')}, ?**`,
            options: letterOptions(ans, [
              [posLetter(ansPos + 1), `One step short! Subtract ${step} carefully from ${posLetter(pos[3])}(${pos[3]}).`],
              [posLetter(ansPos - 1), `One step too far back! Subtract ${step} carefully from ${posLetter(pos[3])}(${pos[3]}).`],
              [posLetter(pos[3] + step), `Watch the direction—the sequence goes *backwards* (−${step}), not forwards.`],
            ]),
            hints: [
              `Positions: ${pos.map((p) => `${posLetter(p)}=${p}`).join(', ')}.`,
              `Subtract ${step} from ${pos[3]} to get ${ansPos}.`,
            ],
            explain: `Positions step down by **−${step}**: **${pos.join(', ')} → ${ansPos} (${ans})**.`,
          };
        }
        if (mode === 'growing') {
          const start = rng.int(1, 6);
          const pos = [start, start + 1, start + 3, start + 6, start + 10];
          const ansPos = start + 15;
          const ans = posLetter(ansPos);
          return {
            text: `Which letter comes next? The step stays fixed or grows steadily. A follows Z.\n\n**${pos.map(posLetter).join(', ')}, ?**`,
            options: letterOptions(ans, [
              [posLetter(pos[4] + 4), `Repeating +4 gives ${posLetter(pos[4] + 4)}, but the gaps are growing: +1, +2, +3, +4 → next is **+5**!`],
              [posLetter(ansPos + 1), `One step too far—add +5 carefully from ${posLetter(pos[4])}(${pos[4]}).`],
              [posLetter(ansPos - 2), `Check the growing gap pattern: +1, +2, +3, +4, +5.`],
            ]),
            hints: [
              `Positions: ${pos.join(', ')} — gaps are +1, +2, +3, +4.`,
              `Add +5 to ${pos[4]} to reach ${ansPos}.`,
            ],
            explain: `The gaps grow by 1 each step (**+1, +2, +3, +4, +5**): **${pos[4]} + 5 = ${ansPos} → ${ans}**.`,
          };
        }
        // Wrap around past Z=26 -> A=1: guarantee all 3 shown terms <= 26 and ansPos >= 28!
        const step = rng.pick([3, 4, 5]);
        const start = rng.int(28 - 3 * step, 26 - 2 * step);
        const pos = [start, start + step, start + 2 * step];
        const ansPos = start + 3 * step;
        const wrapped = ansPos - 26; // guaranteed in [2..5]
        const ans = posLetter(wrapped);
        return {
          text: `Which letter comes next? The step stays fixed or grows steadily. A follows Z.\n\n**${pos.map(posLetter).join(', ')}, ?**`,
          options: letterOptions(ans, [
            [posLetter(wrapped + 1), `One letter too far past Z(26)—add ${step} to ${pos[2]}, then subtract 26.`],
            [posLetter(wrapped - 1), `One letter short after wrapping past Z(26).`],
            ['Z', `The jump of +${step} from ${posLetter(pos[2])}(${pos[2]}) carries you *past* Z(26) back into the start of the alphabet.`],
            [posLetter(wrapped + 2), `Too far past Z(26)—add ${step} to ${pos[2]}, then subtract 26.`],
          ]),
          hints: [
            `Positions: ${pos.map((p) => `${posLetter(p)}=${p}`).join(', ')} (step +${step}).`,
            `${pos[2]} + ${step} = ${ansPos}. Subtract 26 to wrap back to A=1: ${ansPos} − 26 = ${wrapped}.`,
          ],
          explain: `Each jump adds **+${step}**. From ${posLetter(pos[2])}(${pos[2]}), adding ${step} gives ${ansPos}; wrapping past Z(26) gives **${ansPos} − 26 = ${wrapped} → ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-hybrid',
      type: 'info',
      title: 'Letter–number hybrids: split the two tracks!',
      text: `
        Aptitude tests often combine letters and numbers in pairs like **A2, C5, F9, J14, ?**.

        Never read them as one tangled code—**decode the letter track and the number track completely separately**!

        :::example
        Solve **A2, C5, F9, J14, ?**:
        - **Letter track:** A(1), C(3), F(6), J(10) → gaps **+2, +3, +4** → next is **10 + 5 = 15 → O**!
        - **Number track:** 2, 5, 9, 14 → gaps **+3, +4, +5** → next is **14 + 6 = 20**!
        - Combine both winners: **O20**!
        :::

        :::tip Elimination bonus
        Solving just ONE track (say, the number is 20) immediately knocks out two or three multiple-choice options!
        :::
      `,
    },
    {
      id: 'rev-hybrid',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const lStart = rng.int(1, 7);
        const lStep = rng.pick([2, 3, 4]);
        const nStart = rng.int(2, 12);
        const nStep = rng.pick([3, 4, 5, 6]);
        const nGrowing = rng.bool(0.45);
        const letters = Array.from({ length: 5 }, (_, i) => posLetter(lStart + i * lStep));
        const nums = [nStart];
        for (let i = 0; i < 4; i++) nums.push(nums[i] + (nGrowing ? nStep + i : nStep));
        const pairs = Array.from({ length: 4 }, (_, i) => `${letters[i]}${nums[i]}`);
        const ansL = letters[4];
        const ansN = nums[4];
        const ansTxt = `${ansL}${ansN}`;
        const wrongL = posLetter(lStart + 4 * lStep + 1);
        const wrongN = ansN + (nGrowing ? -1 : 2);
        const wrongL2 = posLetter(lStart + 4 * lStep - 1);
        return {
          text: `Which pair continues the pattern? The letters step evenly. The number gaps may stay fixed or grow steadily.\n\n**${pairs.join(', ')}, ?**`,
          options: [
            { text: `**${ansTxt}**`, correct: true },
            { text: `**${wrongL}${ansN}**`, why: `Right number (${ansN}), but recheck the letter track: step forward +${lStep} from ${letters[3]}(${letterPos(letters[3])}).` },
            { text: `**${ansL}${wrongN}**`, why: `Right letter (${ansL}), but recheck the number track (${nums.slice(0, 4).join(', ')} → …).` },
            { text: `**${wrongL2}${wrongN}**`, why: `Check both tracks separately—neither the letter step (+${lStep}) nor the number pattern matches here.` },
          ],
          hints: [
            `Letter track: ${letters.slice(0, 4).join(', ')} adds +${lStep} each step → ${ansL}.`,
            `Number track: ${nums.slice(0, 4).join(', ')} → ${nGrowing ? `gaps grow by +1 (${nStep}, ${nStep + 1}, ${nStep + 2}, ${nStep + 3})` : `adds +${nStep} each step`}.`,
          ],
          explain: `Letter track (+${lStep}): **${letters.slice(0, 4).join(', ')} → ${ansL}**. Number track: **${nums.slice(0, 4).join(', ')} → ${ansN}**. Together: **${ansTxt}**.`,
        };
      },
    },
    {
      id: 'teach-codes',
      type: 'info',
      title: 'Word codes: compare letter by letter',
      text: `
        Code-breaking questions show you one word translated into a secret code (like **LAMP → MBNQ**) and ask you to encode or decode a second word.

        **Line the two words up vertically** and write the shift under every letter:

        | Plain | L (12) | A (1) | M (13) | P (16) |
        |:--:|:--:|:--:|:--:|:--:|
        | **Code** | M (13) | B (2) | N (14) | Q (17) |
        | **Shift** | **+1** | **+1** | **+1** | **+1** |

        Three common patterns cover almost all test codes:
        1. **Uniform shift:** every letter shifts by the same amount (+1, +2, −1, −2).
        2. **Alternating / stepping shift:** e.g. **+1, +2, +3, +4** or **+1, −1, +1, −1**.
        3. **Reverse order** (often combined with a +1 shift!).

        :::warn Watch encode vs decode!
        If **Plain → Code** adds **+2**, then working backwards (**Code → Plain**) must **subtract 2**!
        :::
      `,
    },
    {
      id: 'rev-shift-code',
      type: 'short',
      review: true,
      gen: (rng) => {
        const [w1, w2] = rng.sample(CODE_WORDS, 2);
        const shift = rng.pick([1, 2, 3, -1, -2]);
        const decode = rng.bool();
        const example = shiftWord(w1, shift);
        const input = decode ? shiftWord(w2, shift) : w2;
        const delta = decode ? -shift : shift;
        const output = shiftWord(input, delta);
        const direction = (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'place' : 'places'} ${n > 0 ? 'forward' : 'back'}`;
        const question = decode
          ? `What was the original word for **${input}**?`
          : `How would you write **${input}** in this code?`;
        return {
          text: `A code shifts every letter the same distance around the alphabet. **${w1}** becomes **${example}**. ${question}`,
          answers: [output, output.split('').join(' ')],
          wrong: [
            [shiftWord(input, -delta), decode ? 'That encodes a second time. To recover the original letters, undo the shift.' : 'That would undo the code. Move in the same direction as the example.'],
            [shiftWord(input, delta + Math.sign(delta)), `You moved one place too far. Count the jumps between ${w1[0]} and ${example[0]}.`],
            [input, 'That is the starting string. Which way should the first letter move?'],
          ],
          hints: [
            `Compare ${w1[0]} with ${example[0]}. Check the same move on ${w1[1]} and ${example[1]}.`,
            `Move ${direction(delta)} from ${input[0]} to get ${output[0]}.`,
          ],
          explain: `The code moves each letter **${direction(shift)}**. ${decode ? 'Undo it' : 'Repeat it'} by moving **${direction(delta)}**. ${[...input].map((ch, i) => ch + ' → ' + output[i]).join(', ')} gives **${output}**.`,
        };
      },
    },
    {
      id: 'teach-symbols',
      type: 'info',
      title: 'Symbol equations: crack the single-symbol line first',
      text: `
        Many cognitive tests replace numbers with shapes or icons (★, ▲, ●) to test clear logical deduction without mentioning algebra.

        **Always start with the line that contains only ONE kind of symbol**, solve it, and plug that value into the next line!

        :::example
        1. ★ + ★ + ★ = **18** → three equal stars make 18, so **★ = 18 ÷ 3 = 6**.
        2. ★ + ▲ = **11** → since ★ = 6, **6 + ▲ = 11**, so **▲ = 5**.
        3. ▲ × ● = **20** → since ▲ = 5, **5 × ● = 20**, so **● = 4**.
        4. What is **★ + ●**? **6 + 4 = 10**!
        :::

        :::warn Watch the final line!
        Tests love putting a **×** sign or a **different symbol** on the final line—read the operation in the last line twice!
        :::
      `,
    },
    {
      id: 'rev-symbol-eq',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const star = rng.int(3, 12);
        const tri = rng.int(2, 11);
        const circ = rng.int(2, 9);
        const askMul = rng.bool(0.5);
        const line1 = star * 3;
        const line2 = star + tri;
        const line3 = tri + circ * 2;
        const ans = askMul ? star * circ + tri : star + tri + circ;
        const qExpr = askMul ? `(★ × ●) + ▲` : `★ + ▲ + ●`;
        return {
          text: `Each symbol stands for a single whole number:\n\n- ★ + ★ + ★ = **${line1}**\n- ★ + ▲ = **${line2}**\n- ▲ + ● + ● = **${line3}**\n\nWhat is **${qExpr}**?`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [askMul ? star + circ + tri : star * circ + tri, `Check the operations in the final line carefully: it asks for **${qExpr}**.`],
            [
              askMul ? star * (circ + tri) : star + tri + 2 * circ,
              askMul
                ? `Remember to multiply **★ × ●** first (${star} × ${circ} = ${star * circ}), then add ▲ (${tri}).`
                : `Watch the final line: it asks for only **one ●** (${circ}), not two (${2 * circ}).`,
            ],
            [circ, `That is just the value of ● (${circ}). Now evaluate ${qExpr}.`],
          ]),
          hints: [
            `Line 1: ★ = ${line1} ÷ 3 = ${star}. Line 2: ▲ = ${line2} − ${star} = ${tri}.`,
            `Line 3: 2 × ● = ${line3} − ${tri} = ${2 * circ}, so ● = ${circ}. Now compute ${qExpr}.`,
          ],
          explain: `From Line 1, **★ = ${star}**. From Line 2, **▲ = ${line2} − ${star} = ${tri}**. From Line 3, **● + ● = ${2 * circ}**, so **● = ${circ}**. Therefore **${qExpr} = ${askMul ? `(${star} × ${circ}) + ${tri} = ${star * circ} + ${tri}` : `${star} + ${tri} + ${circ}`} = ${ans}**.`,
        };
      },
    },
    {
      id: 'stretch-stepping-code',
      type: 'choice',
      stretch: true,
      title: 'Challenge: stepping shift code',
      gen: (rng) => {
        const [w1, w2] = rng.sample(CODE_WORDS, 2);
        const encode = (w) => w.split('').map((ch, i) => posLetter(letterPos(ch) + (i + 1))).join('');
        const c1 = encode(w1);
        const c2 = encode(w2);
        const uniform1 = shiftWord(w2, 1);
        const uniform2 = shiftWord(w2, 2);
        const reverseShift = w2.split('').map((ch, i) => posLetter(letterPos(ch) + (4 - i))).join('');
        return {
          text: `In a trickier code, **${w1}** becomes **${c1}**. (Hint: check the shift on *every* letter—it changes by position!) How is **${w2}** written?`,
          options: [
            { text: `**${c2}**`, correct: true },
            { text: `**${uniform1}**`, why: `That shifts every letter by +1. Check the 2nd letter of ${w1} → ${c1}: ${w1[1]} → ${c1[1]} is **+2**, not +1!` },
            { text: `**${uniform2}**`, why: `That shifts every letter by +2. Check the 1st letter: ${w1[0]} → ${c1[0]} is +1, then +2, +3, +4.` },
            { text: `**${reverseShift}**`, why: `The shifts climb **+1, +2, +3, +4** from left to right (not +4, +3, +2, +1).` },
          ],
          hints: [
            `Compare letter by letter: ${w1[0]}→${c1[0]} (+1), ${w1[1]}→${c1[1]} (+2), ${w1[2]}→${c1[2]} (+3), ${w1[3]}→${c1[3]} (+4).`,
            `Apply +1, +2, +3, +4 to the four letters of ${w2}.`,
          ],
          explain: `The shift climbs by 1 each position (**+1, +2, +3, +4**). Applying that to **${w2}** gives **${w2[0]}+1=${c2[0]}, ${w2[1]}+2=${c2[1]}, ${w2[2]}+3=${c2[2]}, ${w2[3]}+4=${c2[3]} → ${c2}**.`,
        };
      },
    },
    {
      id: 'reflect-ejoty',
      type: 'reflect',
      text: 'Without looking back at the strip, write down the **five EJOTY anchor letters and their positions**, and use them to find the positions of **Q** and **W**.',
      model: 'E = 5, J = 10, O = 15, T = 20, Y = 25. From O = 15, step forward 2 (O → P → Q) to get Q = 17. From Y = 25, step back 2 (Y → X → W) to get W = 23.',
    },
  ],
  recap: [
    'Use **A = 1**, **B = 2** and **EJOTY = 5, 10, 15, 20, 25** to find nearby positions.',
    'The alphabet wraps around like a clock in both directions: past **Z (26)** subtract 26; back past **A (1)** add 26.',
    'For **letter–number hybrids**, always solve the letter track and number track separately.',
    'For **word codes**, line up plain and coded letters vertically (and watch encode vs decode!); for **symbol equations**, solve the single-symbol line first.',
  ],
  next: 'Next chapter: verbal reasoning and deduction with True/False/Cannot Say passages, analogies, circle-diagram syllogisms, rankings and if-then logic.',
};
