// Thinking in Code · Lesson 7 · When It Goes Wrong
import { py, listing, tracer, reachedEnd, errorOf, out } from '../helpers.js';

const shopBug = py`
  prices = [4, 6, 10]
  total = 0
  for p in prices:
      total = p
  print("Total:", total)
`;

// A first crash to read together, on the teaching screen: other names than the bug hunts that follow.
const typoCrash = py`
  width = 4
  print(widht * 2)
`;

// The kinds of error this lesson uses, as listed in the teaching table.
const ERROR_KINDS = [
  ['NameError', 'A misspelled name, or one used before it has a value'],
  ['TypeError', 'Two kinds of value that do not mix, like text + number'],
  ['IndexError', 'A position past the end of a list'],
  ['SyntaxError', 'A line Python cannot read: a missing colon, bracket or quote'],
  ['ZeroDivisionError', 'Dividing by zero, for example by the `len` of an empty list'],
];

// Broken programs for the "read the message, choose the fix" review step.
const CASES = [
  {
    code: py`
      names = ["Ana", "Bo", "Cy"]
      print(names[3])
    `,
    goal: 'Print the third name in this list.',
    options: [
      { text: 'Use `names[2]`', correct: true },
      { text: 'Use `names[1]`', why: 'That prints Bo, the second name. Index 0 is the first.' },
      { text: 'Use `names["3"]`', why: 'Quotes turn the position into text. A list needs a whole number here.' },
    ],
    explain: 'The three names sit at positions 0, 1 and 2. Counting from 0 puts Cy at index 2. Index 3 would require a fourth name.',
  },
  {
    code: py`
      price = 4
      print("Total: " + price * 3)
    `,
    goal: 'Print the cost of three items, for example `Total: 21` if `price` were 7. Replace the part after `+`.',
    options: [
      { text: '`str(price * 3)`', correct: true },
      { text: '`str(price) * 3`', why: 'Multiplying the text `"4"` by 3 repeats it. The total would read 444.' },
      { text: '`price * "3"`', why: 'This repeats the text `"3"` four times. It prints 3333.' },
    ],
    explain: 'Do the multiplication while both values are numbers. Then `str(12)` gives the text `"12"`, which `+` can join to `"Total: "`.',
  },
  {
    code: py`
      score = 80
      if score > 50:
          print("Passed with", scroe)
    `,
    goal: 'The message should show the passing pupil’s actual score. Change the second item in `print`.',
    options: [
      { text: 'Use `score`', correct: true },
      { text: 'Use `"score"`', why: 'This prints the word score, even when the score changes.' },
      { text: 'Use `score > 50`', why: 'This prints the result of the comparison, `True`, in place of the points earned.' },
    ],
    explain: 'The name in the error is `scroe`. Compare it letter by letter with `score` on line 1. With the spelling fixed, this example prints `Passed with 80`.',
  },
  {
    code: py`
      marks = []
      average = sum(marks) / len(marks)
      print(average)
    `,
    goal: 'Print the mean if there are any marks. Otherwise print nothing. Put lines 2 and 3 under one condition.',
    note: '`sum(marks)` adds up the list. `len(marks)` counts its items.',
    options: [
      { text: '`if len(marks) > 0:`', correct: true },
      { text: '`if sum(marks) > 0:`', why: 'A class could all score zero. Its mean is zero and should still be printed.' },
      { text: '`if len(marks) >= 0:`', why: 'For an empty list the length is 0. The test passes, so the program still divides by zero.' },
    ],
    explain: 'An empty list has no mean. Test the divisor, the number of marks. For `[]` it is zero, but for `[0]` it is one. The second list has a mean of 0.',
  },
];

export default {
  id: 'debugging',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Nothing looks wrong',
      text: 'A shop\'s program adds up three prices. The customer should pay 20. **What does the program print?**',
      figure: listing(shopBug),
      options: [
        { text: '`Total: 20`' },
        { text: '`Total: 10`', correct: true },
        { text: '`Total: 0`' },
        { text: 'An error message' },
      ],
      shuffle: false,
      explain: [
        'It prints `Total: 10` — and Python does not complain at all. Line 4 *replaces* the total instead of adding to it.',
        'A mistake in a program is called a **bug**, and finding and fixing bugs is **debugging**. Some bugs stop the program with a message. Others quietly give a wrong answer. Either way, guessing is slow. This lesson gives you a **method**.',
      ].join('\n\n'),
    },
    {
      id: 'teach-error-message',
      type: 'info',
      title: 'First, read the message',
      text: [
        'When this program stops, look for three things in the error message.',
        '1. The **kind** of error. It is the first word: here `NameError`.\n2. **Where** it happened: line 2.\n3. A short **description**: the name `widht` is not defined.',
        'So go to line 2 and look at that name. It is a typo for `width`. Correct it and press **Run**.',
      ].join('\n\n'),
      figure: { type: 'py-run', autorun: true, rows: 3, code: typoCrash, alt: 'A two-line program in an editor, with the error message it produces when run: NameError on line 2, name widht is not defined.' },
    },
    {
      id: 'read-message',
      type: 'fill',
      title: 'Your turn: read a message',
      text: [
        'Here is another program that stops with an error. Find the three parts of the message: the kind of error, the line, and the description.',
        'The note under the message says what this kind of error usually means. Read it all, then fill in the gaps.',
      ].join('\n\n'),
      figure: {
        type: 'py-run', autorun: true, rows: 3,
        code: py`
          age = 12
          label = "Age: " + age
          print(label)
        `,
        alt: 'A three-line program in an editor, with the error message it produces when run.',
      },
      template: 'The program stopped on line [[2]]. The kind of error is a [[NameError|*TypeError|IndexError]]. One fix: write [[str]]`(age)` instead of `age`.',
      hints: [
        'The line number and the kind of error are both in the first line of the message.',
        'The note under the message names a tool that turns a number into text. Its name is three letters long.',
      ],
      explain: 'The message names the line (2) and the kind of error (TypeError), and says what Python could not do: join text and a number with `+`. `str(age)` turns the number into text first. The order matters. Try `print(str(2 * 4))`, which prints 8, then `print(str(2) * 4)`. A whole number times a string, in either order, repeats the string. The second version prints 2222.',
    },
    {
      id: 'teach-error-kinds',
      type: 'info',
      title: 'The usual suspects',
      text: [
        'The first word of a message already narrows things down. These are the kinds of error you will meet most.',
        [
          '| First word | Usual cause |',
          '|------------|-------------|',
          ...ERROR_KINDS.map(([kind, cause]) => `| \`${kind}\` | ${cause} |`),
        ].join('\n'),
        'A SyntaxError is special. Python finds it **before** the program starts, so not a single line runs.',
      ].join('\n\n'),
    },
    {
      id: 'match-errors',
      type: 'match',
      review: true,
      text: 'Each of these pieces of code goes wrong. Match each kind of error with the code that causes it.',
      pairs: [
        ['`NameError`', '`coutn` typed where the name is `count`'],
        ['`TypeError`', '`"Total: " + 5`'],
        ['`IndexError`', '`names[5]` when `names` has two items'],
        ['`SyntaxError`', '`if age > 17` with no colon at the end'],
      ],
      explain: '`coutn` is a name Python has not met. `"Total: " + 5` mixes text and a number. Index 5 is past the end of a list with two items. Without its colon, Python cannot read the `if` line. You do not need to memorise every error: read the first word, then go to the line it names.',
    },
    {
      id: 'code-name',
      type: 'code',
      review: true,
      title: 'Fix a name',
      text: [
        'This program should print the mean of the numbers in `marks`. Add them and divide by the count. Here `12 / 3` gives `4.0`: in Python, `/` always gives a number with a decimal point. Keep the first line so the checker can try other nonempty lists.',
        'Press **Run** and read the message. Which line? What kind of error? Then fix it.',
      ].join('\n\n'),
      starter: py`
        marks = [3, 5, 4]
        total = 0
        for m in marks:
            total = total + m
        average = totl / len(marks)
        print(average)
      `,
      solution: py`
        marks = [3, 5, 4]
        total = 0
        for m in marks:
            total = total + m
        average = total / len(marks)
        print(average)
      `,
      expect: '4.0',
      tests: [{ set: { marks: [5, 8] }, stdout: '6.5' }],
      hidden: [{ set: { marks: [7] }, stdout: '7.0', message: 'Try one mark. The divisor is the number of marks in the list.' }],
      hints: ['The message says which name Python does not know. Compare it, letter by letter, with the name on line 2.'],
      explain: 'A **NameError** on line 5: `totl` is not `total`. Python cannot guess what you meant, but its message points straight at the typo.',
    },
    {
      id: 'code-equals',
      type: 'code',
      title: 'Fix a comparison',
      text: [
        'This one will not even start: Python cannot read it. It should print `Jackpot!` when the guess matches the secret number.',
        'Run it, read the message, and fix the line it points to.',
      ].join('\n\n'),
      starter: py`
        guess = 7
        secret = 7
        if guess = secret:
            print("Jackpot!")
        else:
            print("Try again")
      `,
      solution: py`
        guess = 7
        secret = 7
        if guess == secret:
            print("Jackpot!")
        else:
            print("Try again")
      `,
      expect: 'Jackpot!',
      hidden: [{ set: { guess: 3 }, stdout: 'Try again' }, { set: { guess: 9 }, stdout: 'Try again' }, { set: { guess: 3, secret: 3 }, stdout: 'Jackpot!' }],
      hints: ['Line 3 should *ask* whether two values are equal. Which symbol asks that question?'],
      explain: 'A **SyntaxError**: one `=` gives a name a value, which makes no sense inside an `if`. Two — `==` — ask whether the values are equal.',
    },
    {
      id: 'method',
      type: 'info',
      title: 'Find the first difference',
      text: `
        1. **Read the message.** What kind of error, on which line?
        2. **Reproduce it.** Record the input, what you expected and what you got.
        3. **Make a guess you can test.** For example, “The second price replaces the first.”
        4. **Test the guess.** Print a value inside the loop or use the tracer. Look for the first difference.
        5. **Change one thing** and run the same case again. Then try another input.

        No error message? Write the values you expect before you run the program. A running total for prices 3, 7 and 2 should read 3, 10, 12. Seeing 3, 7, 2 would point you to the second pass through the loop.
      `,
    },
    {
      id: 'code-range',
      type: 'code',
      title: 'Include the last number',
      text: 'The loop should print the numbers from 1 through `last`, one per line. Run it. Which number is missing? Repair the range and keep the first line so the checker can change `last`.',
      starter: py`
        last = 5
        for i in range(1, last):
            print(i)
      `,
      solution: py`
        last = 5
        for i in range(1, last + 1):
            print(i)
      `,
      expect: '1\n2\n3\n4\n5',
      tests: [{ set: { last: 2 }, stdout: '1\n2' }],
      hidden: [{ set: { last: 1 }, stdout: '1', message: 'Try `last = 1`. The loop should still run once.' }],
      wrong: [['0\n1\n2\n3\n4\n5', 'Now the end is right, but the list starts at 0. Keep the 1 at the front of the range.']],
      hints: ['The output stops one number early. A range never includes its end number.'],
      explain: 'The stop value of `range` is excluded. With `last = 5` the final pass needs `i` to be 5, so the stop value must be 6. Writing `last + 1` keeps the endpoint correct when the input changes.',
    },
    {
      id: 'find-line',
      type: 'interact',
      graded: false,
      title: 'Test a guess',
      text: [
        'Back to the shop that printed `Total: 10` instead of 20. A guess you can test: *`total` should grow by each price — 4, then 10, then 20.*',
        'Step through the program and watch `total`. Find the first step where it does something else.',
      ].join('\n\n'),
      widget: tracer(shopBug),
      check: reachedEnd('Keep pressing Step until the program has finished.'),
      solution: { done: true },
      explain: 'On the second pass, `total` changes from 4 to 6 — but 4 + 6 should give 10. The only line that touches `total` in the loop is line 4, and it says `total = p`. Found it.',
    },
    {
      id: 'code-logic',
      type: 'code',
      title: 'Keep a running total',
      text: 'You have found the guilty line. Fix the program so that it prints `Total: 20`.',
      starter: shopBug,
      solution: py`
        prices = [4, 6, 10]
        total = 0
        for p in prices:
            total = total + p
        print("Total:", total)
      `,
      expect: 'Total: 20',
      hidden: [{ set: { prices: [1, 1] }, stdout: 'Total: 2', message: 'That prints 20 for these prices, but the total has to be worked out from the list: `total = total + p`.' }],
      hints: ['Line 4 should *add* `p` to the total, not replace the total with `p`.'],
      explain: '`total = total + p` adds each price to what is already there. This bug gave no error message; watching the variable in the tracer exposed it.',
    },
    {
      id: 'code-indent',
      type: 'code',
      title: 'Print once after the loop',
      text: 'Print each item of `words` on its own line, then `Done` **once** at the end. Keep the first line so the checker can try other lists. Run the program. Which line repeats too often?',
      starter: py`
        words = ["ready", "steady", "go"]
        for word in words:
            print(word)
            print("Done")
      `,
      solution: py`
        words = ["ready", "steady", "go"]
        for word in words:
            print(word)
        print("Done")
      `,
      expect: 'ready\nsteady\ngo\nDone',
      tests: [{ set: { words: ['first', 'last'] }, stdout: 'first\nlast\nDone' }],
      hidden: [{ set: { words: [] }, stdout: 'Done', message: 'Try an empty list. Does the line for `Done` depend on the loop running?' }],
      hints: ['`Done` appears three times, so its line must be inside the loop. What decides whether a line is inside?'],
      explain: 'The indented print runs once per word. Moving `print("Done")` back to the left edge puts it after the loop. Even for an empty list you now see `Done` once.',
    },
    {
      id: 'read-fix',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const c = rng.pick(CASES);
        const err = errorOf(c.code);
        return {
          text: [
            `${c.goal} **Which edit works?**`,
            `\`\`\`\n${err.type} on line ${err.line}\n${err.message}\n\`\`\``,
            ...(c.note ? [c.note] : []),
          ].join('\n\n'),
          figure: listing(c.code, { mark: [err.line] }),
          columns: 1,
          options: c.options,
          explain: c.explain,
        };
      },
    },
    {
      id: 'first-move',
      type: 'numeric',
      review: true,
      plain: true,
      title: 'Find the first wrong total',
      gen: (rng) => {
        const limit = rng.int(4, 9);
        const costs = rng.shuffle([limit - 2, limit + 2, limit, limit + 3, limit + 1]);
        const skipsEqual = rng.bool();
        const code = py`
          prices = [${costs.join(', ')}]
          total = 0
          for p in prices:
              if p ${skipsEqual ? '>' : '>='} ${limit}:
                  total = ${skipsEqual ? 'total + p' : 'p'}
              print(total)
        `;
        const actual = out(code).split('\n').map(Number);
        let sum = 0;
        const intended = costs.map((p) => (sum += p >= limit ? p : 0));
        const i = actual.findIndex((n, k) => n !== intended[k]);
        const why = skipsEqual
          ? `A price of ${limit} counts. The test \`> ${limit}\` skips it. Use \`>= ${limit}\` to include it.`
          : `The price ${costs[i]} replaces the previous total. Add it to the amount already there with \`total = total + p\`.`;
        return {
          text: `Add up only prices **at least ${limit}**. After each price, the program should print the running total, even when it stays the same. Compare the intended totals with this program. At the **first** difference, what number **should** it print?`,
          figure: listing(code),
          answer: intended[i],
          wrong: [
            [actual[i], `That is what the program prints at the first difference. How much should you have counted by the time you reach ${costs[i]}?`],
            ...(intended.at(-1) !== intended[i] ? [[intended.at(-1), 'That is the intended final total. Where do the two totals first differ?']] : []),
          ],
          hints: ['Make two rows. Add each qualifying price in the first row. Follow the actual code in the second.', `Compare your rows through the price ${costs[i]}.`],
          explain: `The intended totals are **${intended.join(', ')}**. The program prints **${actual.join(', ')}**. On pass ${i + 1} you need **${intended[i]}** and get **${actual[i]}**. ${why}`,
        };
      },
    },
    {
      id: 'order-method',
      type: 'order',
      review: true,
      text: 'A program has just stopped with an error message. Put the steps of the debugging method in order.',
      items: [
        'Read the error message: what kind, which line?',
        'Run the program again; note what you expected and what you got',
        'Make a guess about the cause that you can test',
        'Test the guess with a print or the tracer',
        'Change one thing, then run again',
      ],
      labels: ['First', 'Last'],
      explain: 'Evidence first, then a testable guess, then one change at a time. If you change three things at once, you never learn which one mattered.',
    },
  ],
  recap: [
    'An error message tells you the **kind** of error and the **line**. Read it before you touch the code.',
    'Not every bug has a message. Then the clue is the gap between the output you expected and the output you got.',
    'Debug with a method: reproduce, make a testable guess, test it with a `print` or the tracer, and change one thing at a time.',
  ],
  next: 'That is the end of the course. You can now read, trace, write and repair small programs. To write your own outside Learntopia, get Python for a computer: it is a free download from python.org. Every program you write will give you something new to debug. Next in the path is Algorithms: no code at all, just the recipes behind programs and how to tell a fast one from a slow one.',
};
