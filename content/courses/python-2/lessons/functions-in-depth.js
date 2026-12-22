// Python II: Building Programs · Lesson 4 · Functions That Work Together
import { py, out, errorOf, listing, tracer, reachedEnd, lit } from '../helpers.js';

const hook = py`
  rate = 2

  def cost(hours):
      return hours * rate

  print(cost(3))
  rate = 5
  print(cost(3))
`;
const hookOut = out(hook).split('\n');

const painting = py`
  def area(w, h):
      return w * h

  def paint_cost(w, h, price):
      return area(w, h) * price

  print(paint_cost(3, 4, 2))
`;

const framing = py`
  def frame(text, edge="*", width=2):
      return edge * width + text + edge * width

  print(frame("hi", width=1))
`;

const bill = py`
  def split_bill(total, people):
      each = total // people
      left = total % people
      return each, left

  share, spare = split_bill(47, 4)
  print(share, spare)
`;
const [billShare, billSpare] = out(bill).split(' ');

const reaching = py`
  total = 0

  def add(n):
      total = total + n

  add(5)
  print(total)
`;
const reachError = errorOf(reaching);

const lump = py`
  prices = [4, 6, 10]
  total = 0
  for p in prices:
      total = total + p
  if total > 15:
      total = total - 2
  print("To pay:", total)
`;

// Worked examples for the teaching screens: each runs in the editor, with its output showing.
const banner = py`
  def banner(word, mark="!", times=1):
      return word + mark * times

  print(banner("Hi"))
  print(banner("Hi", "?"))
  print(banner("Hi", times=3))
`;

const guests = py`
  def register(name, guests=[]):
      guests.append(name)
      return len(guests)

  print(register("Ana"))
  print(register("Bo"))
  print(register("Cy", []))
`;

const bonus = py`
  score = 10

  def reset():
      score = 0

  def add_bonus(score):
      return score + 5

  reset()
  print(score)
  score = add_bonus(score)
  print(score)
`;

const warmLump = py`
  temps = [18, 25, 21]
  warm = 0
  for t in temps:
      if t > 20:
          warm = warm + 1
  print("Warm days:", warm)
`;

const warmSplit = py`
  def count_warm(temps):
      warm = 0
      for t in temps:
          if t > 20:
              warm = warm + 1
      return warm

  temps = [18, 25, 21]
  print("Warm days:", count_warm(temps))
`;

/** A program in the editor that has already been run: the code and what it prints. */
const example = (code, alt) => ({ type: 'py-run', autorun: true, code, alt });

/** Anticipated wrong answers: drop any that equal the answer or share a value with another entry. */
const slips = (answer, entries) => entries.filter(([v], i, all) => v !== answer && all.filter(([u]) => u === v).length === 1);

export default {
  id: 'functions-in-depth',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Same call, same answer?',
      text: 'This program calls `cost(3)` twice. **What do you think it prints?**',
      figure: listing(hook),
      options: [
        { text: '`6`, then `15`', correct: true },
        { text: '`6`, then `6`' },
        { text: '`15`, then `15`' },
        { text: 'An error, because `rate` is not a parameter' },
      ],
      columns: 1,
      explain: [
        `\`${hookOut[0]}\`, then \`${hookOut[1]}\`. The function reads \`rate\` from the main program, and line 7 changed it between the two calls.`,
        'When you see `cost(3)` on a receipt, can you tell which rate was used? With `cost(3, 5)` you could check the calculation from the call alone.',
      ].join('\n\n'),
    },
    {
      id: 'be-computer',
      type: 'interact',
      graded: false,
      title: 'Be the computer',
      text: [
        'In this program every function gets what it needs through its parameters. One of them **calls the other**.',
        'Tap each line as it runs. How deep does the detour go?',
      ].join('\n\n'),
      widget: tracer(painting, { ask: 'next' }),
      check: reachedEnd('Keep going: tap the next line until the program ends.'),
      solution: { done: true },
      explain: [
        `Line 7 calls \`paint_cost\`, and line 5 has to call \`area\` before it can finish: a detour inside a detour. \`area\` hands 12 back to line 5, which multiplies it by 2 and hands ${out(painting)} back to line 7.`,
        'Try a price of 0. The area would still be 12, even though the cost would be 0. Which function would you test if the room size looked wrong?',
      ].join('\n\n'),
    },
    {
      id: 'idea',
      type: 'info',
      title: 'What can a caller count on?',
      text: `
        **One job.** In the program you just stepped through, \`area\` works out the area and \`paint_cost\` works out the bill. What a function needs comes in as a parameter, and its result goes out through \`return\`.

        A **pure** function gives the same result for the same input values, and it has no **side effects**. \`cost(3)\` at the start of this lesson was not pure: it gave 6, then 15. Temporary variables inside a function are fine. Changing a list that the caller can see, or even printing a receipt, is a side effect.
      `,
    },
    {
      id: 'sort-pure',
      type: 'bucket',
      review: true,
      text: 'Which functions are **pure**? Assume each does exactly what is described.',
      buckets: ['Pure', 'Not pure'],
      items: [
        { text: 'Takes two numbers and returns the larger one', bucket: 0 },
        { text: 'Returns its parameter times a changing `rate` that it reads from the main program', bucket: 1, why: 'Change `rate`, and the same call gives a different answer.' },
        { text: 'Takes a list, counts up a local total and returns the sum of its items', bucket: 0 },
        { text: 'Adds 1 to a counter that lives in the main program', bucket: 1, why: 'It changes something outside itself, so calling it twice is not the same as calling it once.' },
        { text: 'Takes a word and returns it backwards using a temporary string', bucket: 0 },
        { text: 'Takes a list and appends an item to that very list', bucket: 1, why: 'The caller can still see the change. A pure version could return a new list.' },
      ],
      explain: 'A total calculated in a temporary variable stays inside the function. Appending to the list you received changes what the caller sees. Also check whether a changing price outside the function can affect its answer.',
    },
    {
      id: 'teach-defaults',
      type: 'info',
      title: 'Arguments you can leave out',
      text: [
        'A parameter can be given a **default value** in the `def` line. A call may then leave that argument out.',
        ':::example\n- `banner("Hi")` passes no mark and no number, so both defaults are used.\n- `banner("Hi", "?")` brings its own mark. A value that is passed in beats the default.\n- `banner("Hi", times=3)` passes an argument **by name**. It skips `mark`, which keeps its default, and sets `times`. This is called a **keyword argument**.\n:::',
        '`mark * times` repeats a string: `"!" * 3` is `"!!!"`.',
      ].join('\n\n'),
      figure: example(banner, 'A function in an editor with two parameters that have default values, called three times: with one argument, with two, and with one argument passed by name. Its output: Hi!, then Hi?, then Hi!!!.'),
    },
    {
      id: 'defaults',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const fallback = rng.pick([1, 2]);
        const given = rng.pick([3, 5, 6]);
        const p = rng.int(8, 20);
        const q = rng.int(8, 20);
        const code = py`
          def ticket(price, discount=${fallback}):
              return price - discount

          print(ticket(${p}) + ticket(${q}, ${given}))
        `;
        const answer = Number(out(code));
        return {
          text: [
            'Two people buy tickets with different discounts.',
            '**What does this program print?**',
          ].join('\n\n'),
          figure: listing(code),
          answer,
          wrong: slips(answer, [
            [(p - given) + (q - given), `The first call passes no discount, so it gets the default, ${fallback}. The ${given} belongs to the second call only.`],
            [(p - fallback) + (q - fallback), `The second call passes ${given} as its discount. A value that is passed in beats the default.`],
            [p + (q - given), `A call that leaves the discount out still gets one: the default, ${fallback}.`],
          ]),
          hints: [`\`ticket(${p})\` gives no second argument, so \`discount\` is ${fallback} in that call.`, `The two calls return ${p - fallback} and ${q - given}.`],
          explain: `\`ticket(${p})\` uses the default: ${p} − ${fallback} = ${p - fallback}. \`ticket(${q}, ${given})\` brings its own discount: ${q} − ${given} = ${q - given}. Together: **${answer}**.`,
        };
      },
    },
    {
      id: 'keywords',
      type: 'choice',
      title: 'Arguments by name',
      text: '**What does this program print?** Check both the border character and its width.',
      figure: listing(framing),
      options: [
        { text: '`*hi*`', spoken: 'asterisk hi asterisk', correct: true },
        { text: '`**hi**`', spoken: 'two asterisks, hi, two asterisks', why: '`width=1` replaces the default width of 2, so there is one star on each side.' },
        { text: '`1hi1`', why: '`width=1` names the parameter `width`. The parameter `edge` keeps its default, `"*"`.' },
        { text: 'An error', why: 'Naming a parameter in a call is allowed. It is called a keyword argument.' },
      ],
      explain: [
        `It prints \`${out(framing)}\`. \`width=1\` is a **keyword argument**: it sets \`width\` and leaves \`edge\` at its default.`,
        'Keyword arguments also make a call easier to read: `frame("hi", width=1)` says what the 1 is for.',
      ].join('\n\n'),
    },
    {
      id: 'teach-shared-default',
      type: 'info',
      title: 'Why is Bo the second guest?',
      text: [
        'Here `register` adds a name to a guest list and returns how many names are on it. If a call brings no list, the default is used: an empty list, `guests=[]`. Python creates that list **once**, when it runs the `def` line. Ana and Bo both go on the **same list** because neither call supplies one. The second call finds Ana still there.',
        'Cy gets a separate list because the call passes `[]`. If every sign-up needs its own list, make `guests` a required parameter and pass a fresh list each time.',
      ].join('\n\n'),
      figure: example(guests, 'A sign-up function appends a name and returns the list length. Ana and Bo use the default list, Cy gets a fresh one. It prints 1, 2 and 1.'),
    },
    {
      id: 'shared-default',
      type: 'numeric',
      title: 'Count the saved items',
      gen: (rng) => {
        const calls = rng.int(3, 5);
        const separate = rng.int(0, calls - 1);
        const lines = ['def save(x, box=[]):', '    box.append(x)', '    return len(box)', ''];
        for (let i = 0; i < calls; i++) {
          const call = `save(${i + 1}${i === separate ? ', []' : ''})`;
          lines.push(i === calls - 1 ? `print(${call})` : call);
        }
        const code = lines.join('\n');
        const answer = Number(out(code));
        const shared = `The ${calls - 1} calls without a second argument all use the same box.`;
        const fresh = `Call ${separate + 1} passes a fresh list. It leaves the default box alone.`;
        return {
          text: 'Only the last line prints a number. **What does it print?**',
          figure: listing(code),
          answer,
          wrong: slips(answer, [
            [1, shared], [calls - 1, 'The last call uses a list of its own. It has just one item.'],
            [calls, fresh],
          ]),
          hints: ['Draw one box for the default list. Where does the call that passes `[]` put its item?', fresh],
          explain: `${shared} ${fresh} The last call uses ${separate === calls - 1 ? 'its own list' : 'the default box'}, so the output is **${answer}**.`,
        };
      },
    },
    {
      id: 'watch-tuple',
      type: 'interact',
      graded: false,
      title: 'Two answers from one call',
      text: [
        'Four friends split a bill of 47. Each pays the same whole amount, and a little is left over. So the function has **two** things to report. (Remember: `//` divides and drops the remainder, and `%` gives the remainder.)',
        'Step through. Watch what line 4 hands back, and what line 6 does with it.',
      ].join('\n\n'),
      widget: tracer(bill),
      check: reachedEnd(),
      solution: { done: true },
      explain: [
        `Line 4 hands back \`(${billShare}, ${billSpare})\`: two values packed into one. Such a package is called a **tuple**. It behaves like a list that cannot be changed.`,
        `Line 6 **unpacks** it into two names in one go: \`share\` becomes ${billShare} and \`spare\` becomes ${billSpare}.`,
      ].join('\n\n'),
    },
    {
      id: 'two-values',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const nums = rng.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 4);
        const code = py`
          def low_high(nums):
              return min(nums), max(nums)

          low, high = low_high(${lit(nums)})
          print(high - low)
        `;
        const answer = Number(out(code));
        const lo = Math.min(...nums);
        const hi = Math.max(...nums);
        return {
          text: 'This function returns two values at once, and line 4 unpacks them into two names. `min` gives the smallest number of a list and `max` the largest. **What does the program print?**',
          figure: listing(code),
          answer,
          wrong: slips(answer, [
            [hi, 'That is `high` on its own. The last line prints `high - low`.'],
            [lo, 'That is `low` on its own. The last line prints `high - low`.'],
            [nums[3] - nums[0], 'The function hands back the smallest and the largest number, wherever they stand in the list. They need not be the first and the last.'],
          ]),
          hints: ['Which is the smallest number in the list, and which is the largest? They need not stand first and last.',`The function returns the pair (${lo}, ${hi}). The first value goes to \`low\`, the second to \`high\`.`],
          explain: `The function returns the pair (${lo}, ${hi}). Unpacking gives \`low\` = ${lo} and \`high\` = ${hi}, so the program prints ${hi} − ${lo} = **${answer}**.`,
        };
      },
    },
    {
      id: 'teach-local',
      type: 'info',
      title: 'Which score does reset change?',
      text: `
        A function can **read** an outside name. Assigning to that name with \`=\` normally makes the name **local** in the whole function. The outside name is then out of reach inside that function. A line that reads the name before the function has given it a value stops with an error. A function can still **change** a list it receives by calling \`append\`.

        \`reset\` creates its own score, so line 10 still prints 10. In \`add_bonus\` the score goes **in** as a parameter, and the new score comes **out** through \`return\`. Line 11 keeps it.
      `,
      figure: example(bonus, 'A twelve-line program in an editor. One function assigns to score and changes nothing outside; another takes the score as a parameter and returns it with 5 added. Its output: 10, then 15.'),
    },
    {
      id: 'local-trap',
      type: 'choice',
      review: true,
      title: 'Reaching out of a function',
      text: 'Trace the program. Does it finish, or does a line raise an error?',
      figure: listing(reaching),
      options: [
        { text: `Error on line ${reachError.line}`, correct: true },
        { text: 'Finishes with `5`', why: 'The assignment inside `add` makes `total` local. It cannot read the outer zero under that name.' },
        { text: 'Finishes with `0`', why: 'The outer `total` stays 0. But line 4 needs the local `total` before it has a value, so the last line never runs.' },
        { text: 'Error on line 7', why: 'The outer name exists, so printing it would work. The call on line 6 fails before the program gets that far.' },
      ],
      columns: 1,
      explain: [
        `Here the assignment makes \`total\` **local**. So line ${reachError.line} asks for the local \`total\` before it exists, and Python stops with an \`${reachError.type}\`.`,
        'A `global total` declaration would make assignments use the name from the main program. Another solution lets the caller keep control of the total. Pass it in and return the new value.',
      ].join('\n\n'),
    },
    {
      id: 'code-pure',
      type: 'code',
      title: 'Pass the total into the function',
      text: [
        'This program has the same problem: `add_item` reaches for `total`. Repair it without `global`. Change `add_item` so that it takes the running total as its **first parameter** and **returns** the new total.',
        'Then change the call inside the loop: pass the total in, and keep what comes back. With these prices the program should print `10`.',
      ].join('\n\n'),
      starter: py`
        def add_item(price):
            total = total + price

        prices = [4, 6]
        total = 0
        for p in prices:
            add_item(p)
        print(total)
      `,
      solution: py`
        def add_item(total, price):
            return total + price

        prices = [4, 6]
        total = 0
        for p in prices:
            total = add_item(total, p)
        print(total)
      `,
      rows: 9,
      tests: [
        { stdout: '10', set: { prices: [4, 6] }, calls: ['add_item'] },
        { call: 'add_item(10, 5)', expect: 15 },
      ],
      hidden: [
        { stdout: '6', set: { prices: [1, 2, 3] } },
        { stdout: '0', set: { prices: [] } },
        { call: 'add_item(-3, 3)', expect: 0 },
        { call: 'add_item(2.5, 1)', expect: 3.5 },
      ],
      forbid: [{ pattern: 'global', message: 'This task asks for no `global`. Pass the total in as a parameter and `return` the new one.' }],
      wrong: [
        ['0', 'It prints 0, so the total never grows. Does `add_item` **return** the new total, and does the loop keep it? The call should look like `total = add_item(total, p)`.'],
      ],
      hints: [
        'The `def` line needs two parameters: `def add_item(total, price):`. The body is one line: `return total + price`.',
        'The call in the loop becomes `total = add_item(total, p)`. The old total goes in, and the new one is kept.',
      ],
      explain: 'Now `add_item` is pure: the total goes in as a parameter and the new total comes out through `return`. The main program decides what to do with the result, here by giving it the name `total` again.',
    },
    {
      id: 'parsons',
      type: 'order',
      code: 'python',
      text: 'Arrange the lines: a function that returns both the total and the mean (the average) of a list, followed by a main program that prints `15 5.0`.',
      items: [
        'def stats(nums):',
        '    total = sum(nums)',
        '    mean = total / len(nums)',
        '    return total, mean',
        'total, mean = stats([2, 4, 9])',
        'print(total, mean)',
      ],
      hints: ['Inside the function, `mean` is worked out from `total`, so `total` must come first.', 'The call can only come after the whole function. It unpacks the two values that come back.'],
      explain: 'The function packs two results into one `return`, and the caller unpacks them into two names. The names `total` and `mean` inside the function are local: the main program has variables of its own with the same names.',
    },
    {
      id: 'example-refactor',
      type: 'info',
      title: 'Test the count separately',
      text: [
        'To **refactor** a program is to change its structure while keeping its behaviour. Here that means moving the count into a function without changing what it prints for any list of temperatures.',
        `\`\`\`python\n${warmLump}\n\`\`\``,
        `:::example\nIn the editor, the counting has moved into a function with one job. The list comes **in** as a parameter and the count goes **out** through \`return\`. The main program shrinks to its data, one call and the \`print\`. Both versions print \`${out(warmLump)}\`.\n:::`,
      ].join('\n\n'),
      figure: example(warmSplit, 'A program in an editor: a function that counts the temperatures above 20 and returns the count, and a two-line main program that calls it. Its output: Warm days: 2.'),
    },
    {
      id: 'code-refactor',
      type: 'code',
      title: 'Separate the discount rule',
      text: [
        'The shop wants to test its discount separately. **Refactor** this program. Keep its output the same for every price list.',
        '- Move the adding into `subtotal(prices)`, which returns the sum.\n- Move the discount rule into `discounted(amount)`. It returns `amount - 2` if the amount is over 15, and the amount unchanged otherwise.\n- The main program keeps the `prices` line, calls the two functions and prints.',
      ].join('\n\n'),
      starter: lump,
      solution: py`
        def subtotal(prices):
            total = 0
            for p in prices:
                total = total + p
            return total

        def discounted(amount):
            if amount > 15:
                return amount - 2
            return amount

        prices = [4, 6, 10]
        print("To pay:", discounted(subtotal(prices)))
      `,
      rows: 13,
      tests: [
        { stdout: 'To pay: 18', set: { prices: [4, 6, 10] }, calls: ['subtotal', 'discounted'] },
        { call: 'subtotal([1, 2, 3])', expect: 6 },
        { call: 'discounted(20)', expect: 18 },
      ],
      hidden: [
        { call: 'discounted(15)', expect: 15, message: 'Check the edge of the rule: an amount of exactly 15 is not **over** 15, so `discounted(15)` should give 15.' },
        { call: 'discounted(16)', expect: 14 },
        { call: 'subtotal([])', expect: 0 },
        { stdout: 'To pay: 10', set: { prices: [5, 5] } },
        { stdout: 'To pay: 19', set: { prices: [20, 1] } },
      ],
      forbid: [
        { pattern: /^(for|while)\b/m, message: 'Everything works, but the adding loop is still in the main program. Leave it inside `subtotal`, and let the main program call the function.' },
        { pattern: /^if\b/m, message: 'Everything works, but the discount rule is still in the main program. Leave it inside `discounted`, and let the main program call the function.' },
      ],
      hints: [
        'Start with `def subtotal(prices):` and move the three adding lines into it, indented. End it with `return total`.',
        '`discounted(amount)` needs an `if amount > 15:` with `return amount - 2`, and then `return amount`.',
        'The main program shrinks to two lines: the `prices` line and `print("To pay:", discounted(subtotal(prices)))`.',
      ],
      explain: 'The output is the same, but the program now has parts with names. Each part can be read, tested and reused on its own: `discounted(15)` can be checked without building a list of prices first.',
    },
    {
      id: 'code-compose',
      type: 'code',
      review: true,
      stretch: true,
      title: 'Build a bigger function from small ones',
      text: [
        'Write `to_pay(prices, tip=0)`. Call **both** functions provided in the editor. Follow the shop’s order.',
        '1. work out the subtotal,\n2. apply the discount,\n3. add the tip.',
        'The tip has a default of 0, so `to_pay([4, 6, 10])` gives 18 and `to_pay([4, 6, 10], 3)` gives 21.',
      ].join('\n\n'),
      starter: py`
        def subtotal(prices):
            return sum(prices)

        def discounted(amount):
            if amount > 15:
                return amount - 2
            return amount

        def to_pay(prices):
            return 0

        print(to_pay([4, 6, 10]))
      `,
      solution: py`
        def subtotal(prices):
            return sum(prices)

        def discounted(amount):
            if amount > 15:
                return amount - 2
            return amount

        def to_pay(prices, tip=0):
            return discounted(subtotal(prices)) + tip

        print(to_pay([4, 6, 10]))
      `,
      rows: 13,
      tests: [
        { call: 'to_pay([4, 6, 10])', expect: 18, calls: ['subtotal', 'discounted'] },
        { call: 'to_pay([4, 6, 10], 3)', expect: 21 },
        { call: 'to_pay([1, 2], tip=1)', expect: 4 },
      ],
      hidden: [
        { call: 'to_pay([10, 4], 3)', expect: 17, calls: ['subtotal', 'discounted'], message: 'The order of the steps matters. With prices of 10 and 4 and a tip of 3, the subtotal is 14: no discount. Then the tip makes 17. Discount first, tip last.' },
        { call: 'to_pay([8, 8], 5)', expect: 19 },
        { call: 'to_pay([20])', expect: 18 },
        { call: 'to_pay([])', expect: 0 },
      ],
      hints: [
        'The `def` line needs a second parameter with a default: `def to_pay(prices, tip=0):`.',
        'Feed the result of one function into the next: `discounted(subtotal(prices))`. Then add `tip`.',
      ],
      explain: 'At a subtotal of 14, a tip of 3 brings the bill to 17. If you included the tip before checking the discount you would wrongly give 2 off. Test a bill close to the threshold to catch this mistake.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'The shop will start giving the discount on bills of exactly 15. **Which function would you change? What would you check before the new rule goes live?**',
      model: [
        'Change the test in `discounted` to `amount >= 15`. Try 14, 15 and 16. They should give 14, 13 and 14.',
        'Then check the full bill. With `to_pay([10, 4], 1)` I should pay 15. Only the tip took me to 15, so the discount should stay off.',
      ].join('\n\n'),
    },
  ],
  recap: [
    'Give a function **one job**. Let everything it needs come in as parameters, and let its result go out through `return`.',
    'A default such as `tip=0` makes an argument optional. Python creates a default list once when the function is defined. Later calls can see previous edits.',
    '`return a, b` hands back two values as a **tuple**; `x, y = f()` unpacks them.',
    'Assignment usually makes a name local. Changing a shared list can still affect the caller.',
  ],
  next: 'Next: a function can call other functions. What happens when it calls itself?',
};
