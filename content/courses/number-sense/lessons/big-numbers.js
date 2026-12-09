// Number Sense · Lesson 1 · Millions and Billions
import { r, numberOptions } from '../../../kit.js';
import { withCommas, numberName, tex, groupsOf, roundTo, ROUND_UNITS } from '../helpers-whole.js';

const pad3 = (g) => String(g).padStart(3, '0');
const GROUP_WORDS = ['', ' thousand', ' million'];

/** 98,700 above 104,200 in the same six columns: the longer number has a digit where the shorter has none. */
const twoRows = (() => {
  const x0 = 24;
  const w = 50;
  const gap = 12;
  const colX = (c) => x0 + c * w + (c >= 3 ? gap : 0);
  let out = `<rect class="fill-green-soft stroke-ink" stroke-width="2.5" x="${x0}" y="34" width="${3 * w}" height="106" rx="10"/>`;
  out += `<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="${x0 + 3 * w + gap}" y="34" width="${3 * w}" height="106" rx="10"/>`;
  out += `<text class="fig-label-sm text-green" x="${x0 + 1.5 * w}" y="14" text-anchor="middle">thousands</text>`;
  out += `<text class="fig-label-sm text-blue" x="${x0 + 4.5 * w + gap}" y="14" text-anchor="middle">ones</text>`;
  ['100s', '10s', '1s', '100s', '10s', '1s'].forEach((label, c) => {
    out += `<text class="fig-label-sm text-muted" x="${colX(c) + w / 2}" y="29" text-anchor="middle">${label}</text>`;
  });
  [['', '9', '8', '7', '0', '0'], ['1', '0', '4', '2', '0', '0']].forEach((row, i) => {
    const y = 74 + i * 48;
    row.forEach((d, c) => {
      const cx = colX(c) + w / 2;
      if (c === 0) out += `<rect class="${d ? 'fill-yellow' : 'fill-none'} stroke-ink" stroke-width="2" ${d ? '' : 'stroke-dasharray="4 4"'} x="${cx - 17}" y="${y - 26}" width="34" height="36" rx="7"/>`;
      if (d) out += `<text class="fig-label-lg" x="${cx}" y="${y}" text-anchor="middle" ${c === 0 ? 'style="fill: var(--on-color)"' : ''}>${d}</text>`;
    });
  });
  out += `<text class="fig-label-lg text-muted" x="${x0 + 3 * w + gap / 2}" y="78" text-anchor="middle">,</text>`;
  out += `<text class="fig-label-lg text-muted" x="${x0 + 3 * w + gap / 2}" y="126" text-anchor="middle">,</text>`;
  return out;
})();

export default {
  id: 'big-numbers',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A million seconds, a billion seconds',
      text: `
        Count one second at a time, day and night, without stopping. Reaching **one million** takes about eleven and a half days.

        **How long does it take to reach one billion?** Take a guess.
      `,
      shuffle: false,
      options: [
        { text: 'About 4 months' },
        { text: 'About 3 years' },
        { text: 'About 32 years', correct: true },
        { text: 'About 300 years' },
      ],
      explain: `
        Nearly 32 years. A billion is a thousand millions, so the count takes a thousand times as long: a thousand lots of eleven and a half days is 11,500 days, which is more than 31 years.

        *Million* and *billion* sound alike, and in a headline they are easy to skim past. One is a long holiday; the other is most of a working life. This lesson is about reading numbers like these and keeping a feel for their size.
      `,
    },
    {
      id: 'teach-places',
      type: 'info',
      title: 'Ten digits, and where they stand',
      text: `
        Every number is written with only ten **digits**: 0, 1, 2, 3, 4, 5, 6, 7, 8 and 9. What a digit is worth depends on the **place** where it stands.

        Each place is worth ten times the place on its right: **ones**, **tens**, **hundreds**, **thousands**. In 2,385 the 3 stands in the hundreds place, so it is worth 300.

        **Try it.** Press + or − on any column and watch three things: the digits, what each one is worth, and how the number is said.
      `,
      figure: {
        type: 'place-value', value: 2385, columns: 4, highlight: 'hundreds',
        alt: 'The number 2,385 with each digit in its own column: 2 thousands, 3 hundreds, 8 tens, 5 ones. Buttons above and below each digit change it. Underneath: worth 2,000 + 300 + 80 + 5, and the name of the number.',
      },
    },
    {
      id: 'digit-worth',
      type: 'choice',
      text: 'Here is **5,742**. The 7 stands in the hundreds place. **What is the 7 worth?**',
      figure: {
        type: 'place-value', value: 5742, columns: 4, highlight: 'hundreds', static: true, worth: false, name: false,
        alt: 'The number 5,742 in four columns: 5 under thousands, 7 under hundreds, 4 under tens, 2 under ones. The hundreds column is picked out.',
      },
      shuffle: false,
      options: [
        { text: '7', why: 'A 7 is worth 7 only in the ones place, at the far right.' },
        { text: '70', why: 'That is what a 7 is worth in the tens place, one column to the right.' },
        { text: '700', correct: true },
        { text: '7,000', why: 'That is what a 7 is worth in the thousands place, one column to the left.' },
      ],
      explain: 'The 7 is in the hundreds place, so it counts hundreds: 7 hundreds is 700. The whole number is 5,000 + 700 + 40 + 2.',
    },
    {
      id: 'zero-holds',
      type: 'interact',
      title: 'Zero holds a place',
      text: `
        A place with nothing in it still needs a digit, and that digit is **0**. In 2,085 there are no hundreds: the 0 says so, and it keeps the 2 in the thousands place. Leave it out and you have written 285.

        **Set the columns to show the number four thousand and sixty.**
      `,
      widget: { type: 'place-value', value: 0, columns: 4, worth: false, name: false },
      check: (s) => {
        if (s.value === 4060) return true;
        if (s.value === 0) return 'Press + above a column to raise its digit.';
        if (s.value === 460) return 'That is four hundred and sixty. The 4 has to stand in the thousands place, with a 0 after it to say "no hundreds".';
        if (s.value === 4600) return 'That is four thousand six hundred. Sixty is 6 tens, so the 6 belongs in the tens column.';
        if (s.value === 4006) return 'That is four thousand and six. Sixty is 6 tens, so the 6 belongs in the tens column.';
        return 'Not yet. Four thousand needs a 4 in the thousands column; sixty needs a 6 in the tens column. The other two columns hold 0.';
      },
      solution: { value: 4060 },
      hints: [
        'Four thousand: which column counts thousands?',
        'Sixty is 6 tens. There are no hundreds and no ones, so those two columns stay at 0.',
      ],
      explain: '4,060 is 4 thousands, 0 hundreds, 6 tens and 0 ones. The two zeros add nothing themselves, but without them the 4 and the 6 would slide into the wrong places.',
    },
    {
      id: 'teach-groups',
      type: 'info',
      title: 'Groups of three',
      text: `
        Bigger numbers reuse the same three places. After the ones, tens and hundreds come the ones, tens and hundreds **of thousands**, and then **of millions**.

        A comma after every three digits, counted from the right, marks the groups. To read a number, read each group as a small number and add the group's name:

        **4,250,300** is "4 million, 250 thousand, 300".

        Every group after the first has exactly three digits, so a small group is filled out with zeros: "2 million, 50 thousand and 7" is 2,050,007.

        Change some digits and watch the name follow. (Many countries write a space or a point where this course writes a comma.)
      `,
      figure: {
        type: 'place-value', value: 4250300, columns: 7,
        alt: 'The number 4,250,300 in seven columns, grouped in threes under the headings millions, thousands and ones. Buttons change each digit. Underneath: worth 4,000,000 + 200,000 + 50,000 + 300, and the name of the number.',
      },
    },
    {
      id: 'read-big',
      type: 'choice',
      columns: 1,
      text: 'A city has **3,080,000** people. How is that number said?',
      options: [
        { text: 'Three million, eighty thousand', correct: true },
        { text: 'Three million, eight hundred thousand', why: 'That would be 3,800,000. Here the thousands group is 080, and 080 is eighty.' },
        { text: 'Three hundred and eight thousand', why: 'That is 308,000, which has only two groups. This number has three: 3, then 080, then 000.' },
        { text: 'Thirty million, eighty thousand', why: 'Thirty million is 30,000,000, with two digits in the millions group. Here that group holds a single 3.' },
      ],
      explain: 'Read it group by group: 3 | 080 | 000. That is 3 million, 80 thousand, and nothing in the last group.',
    },
    {
      id: 'write-digits',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const millions = rng.bool(0.65) ? rng.pick([1, 2, 3, 5, 6, 8, 9, 12, 15, 24, 40]) : 0;
        const thousands = rng.pick([4, 7, 20, 35, 60, 80, 90, 105, 250, 306, 400, 720]);
        const ones = rng.pick([0, 0, 0, 5, 12, 40, 300]);
        const value = millions * 1000000 + thousands * 1000 + ones;
        const groups = groupsOf(value);
        // the two classic slips: a group written without its leading zeros, and an empty group left out
        const squeezed = Number(groups.map((g, i) => (i === 0 ? String(g) : g === 0 ? '000' : String(g))).join(''));
        const dropped = Number(groups.map((g, i) => (i === 0 ? String(g) : g === 0 ? '' : pad3(g))).join(''));
        const short = groups.findIndex((g, i) => i > 0 && g > 0 && g < 100);
        const wrong = [];
        if (short > 0 && squeezed !== value) {
          const word = GROUP_WORDS[groups.length - 1 - short];
          wrong.push([squeezed, `Every group after the first needs exactly three digits. Inside this number, ${groups[short]}${word} is written ${pad3(groups[short])}.`]);
        }
        if (dropped !== value && dropped !== squeezed) wrong.push([dropped, 'A group with nothing in it still needs its three zeros. Without them, everything to its left slides down.']);
        const said = groups.map((g, i) => {
          const word = GROUP_WORDS[groups.length - 1 - i];
          if (i === groups.length - 1) return g ? `${g} at the end` : 'nothing in the last group';
          return `${g}${word}`;
        }).join(', ');
        return {
          text: `Write this number in digits: **${numberName(value)}**.`,
          answer: value,
          display: withCommas(value),
          wrong,
          hints: [
            'Write one group at a time, from the left. Every group after the first has exactly three digits.',
            `The groups are ${groups.map((g, i) => (i === 0 ? String(g) : pad3(g))).join(' | ')}.`,
          ],
          explain: `Group by group: ${said}. Each group after the first is written with three digits: **${withCommas(value)}**.`,
        };
      },
    },
    {
      id: 'teach-names',
      type: 'info',
      title: 'Thousand, million, billion, trillion',
      text: `
        Each new name is **a thousand times** the one before: one more group of three digits.

        | Name | In digits | Zeros |
        |---|---:|:-:|
        | thousand | 1,000 | 3 |
        | million | 1,000,000 | 6 |
        | billion | 1,000,000,000 | 9 |
        | trillion | 1,000,000,000,000 | 12 |

        So a billion is a thousand millions. That is why counting a billion seconds took a thousand times as long as counting a million.

        These are the meanings used in English today. Some languages name the same amounts differently, and a word that looks like *billion* can mean a million millions, so take care when translating.
      `,
    },
    {
      id: 'names-check',
      type: 'fill',
      text: 'A new railway is reported to cost **3 billion**. Complete both lines.',
      template: `
        3 billion is the same as [[3,000;3000]] million.

        Written in digits, 3 billion is a 3 followed by [[9]] zeros.
      `,
      hints: [
        'One billion is a thousand millions. So how many millions are three of them?',
        'A billion in digits is 1,000,000,000. Count the zeros.',
      ],
      explain: 'A billion is a thousand millions, so 3 billion is 3,000 million. In digits it is 3,000,000,000: three groups of three zeros.',
    },
    {
      id: 'teach-compare',
      type: 'info',
      title: 'Which is bigger?',
      text: `
        To compare two whole numbers, **count the digits first**. More digits means a bigger number, whatever the first digit is: 98,700 has five digits and 104,200 has six, so 104,200 is the bigger one.

        With the same number of digits, compare from the left. The first place where the digits differ decides: 4,**8**20,000 is bigger than 4,**7**90,000, because both have 4 millions, and then 8 hundred-thousands beat 7.
      `,
      figure: {
        type: 'svg', viewBox: '0 0 360 150', maxWidth: 400, content: twoRows,
        alt: 'The numbers 98,700 and 104,200 written one under the other in six columns. 104,200 has a 1 in the hundred-thousands column, where 98,700 has nothing.',
      },
    },
    {
      id: 'order-size',
      type: 'order',
      text: 'Five towns, by population. Put them in order, **smallest first**.',
      items: ['87,500', '302,000', '320,000', '999,999', '1,040,000'],
      labels: ['Smallest', 'Largest'],
      hints: [
        'Count the digits first: five digits, six digits or seven?',
        'Three of them have six digits. Compare those from the left: 302,000 and 320,000 differ at the second digit.',
      ],
      explain: '87,500 has five digits, so it is the smallest, and 1,040,000 has seven, so it is the largest. The three six-digit numbers are compared from the left: 302,000 and 320,000 both start with 3, and then 0 is less than 2. 999,999 starts with 9.',
    },
    {
      id: 'teach-round',
      type: 'info',
      title: 'Round numbers',
      text: r`
        A crowd of 48,273 is reported as "about 48,000". **Rounding** swaps a number for the nearest tidy one.

        To round 48,273 **to the nearest thousand**, find the thousands on either side: 48,000 and 49,000. Halfway between them is 48,500. The crowd is below halfway, so it is nearer 48,000.

        The sign $\approx$ means "is about": $48{,}273 \approx 48{,}000.$

        :::key
        Look at the digit just right of the place you are rounding to. **0 to 4: round down. 5 to 9: round up.** Every place further right becomes 0.
        :::

        It works at any size. To the nearest million, 7,380,000 lies between 7,000,000 and 8,000,000. The digit just right of the millions is 3, so it rounds down: $7{,}380{,}000 \approx 7{,}000{,}000.$
      `,
      figure: {
        type: 'number-line', min: 48000, max: 49000, tick: 100, major: 500, format: (v) => withCommas(v),
        marks: [{ value: 48273, label: '48,273', color: 'orange' }, { value: 48500, label: 'halfway', color: 'gray', hollow: true }],
        alt: 'A number line from 48,000 to 49,000. The number 48,273 is marked to the left of the halfway point, 48,500, so it is nearer 48,000.',
      },
    },
    {
      id: 'round-three',
      type: 'fill',
      text: 'Round **6,372** three ways. The digit that decides is a different one each time.',
      template: `
        To the nearest ten: [[6,370;6370]]

        To the nearest hundred: [[6,400;6400]]

        To the nearest thousand: [[6,000;6000]]
      `,
      hints: [
        'For the nearest ten, look at the ones digit: 2. For the nearest hundred, the tens digit: 7. For the nearest thousand, the hundreds digit: 3.',
        '2 and 3 round down. 7 rounds up, so 6,372 to the nearest hundred goes up to the next hundred.',
      ],
      explain: 'Nearest ten: the ones digit is 2, so down to 6,370. Nearest hundred: the tens digit is 7, so up to 6,400. Nearest thousand: the hundreds digit is 3, so down to 6,000. Each time, round the original number, not an answer that has already been rounded.',
    },
    {
      id: 'round-practice',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const at = rng.int(0, ROUND_UNITS.length - 1);
        const place = ROUND_UNITS[at];
        const { unit } = place;
        const next = rng.int(unit === 10 ? 1 : 0, 9);          // the digit that decides
        let head;                                               // the digits that stay; not ending in 9, so rounding up never carries
        do { head = unit === 1000000 ? rng.int(2, 88) : rng.int(12, 88); } while (head % 10 === 9);
        const tail = unit === 10 ? 0 : unit === 1000000 ? rng.int(1, 99) * 1000 : rng.int(1, unit / 10 - 1);
        const value = head * unit + next * (unit / 10) + tail;
        const answer = roundTo(value, unit);
        const lo = head * unit;
        const hi = lo + unit;
        const shown = withCommas(value);
        const context = rng.pick({
          10: [`A cookery book has ${shown} pages.`, `A cyclist rode ${shown} km last month.`, `A bakery sold ${shown} loaves this week.`],
          100: [`A flight covers ${shown} km.`, `A village has ${shown} people.`, `A laptop is priced at ${shown}.`],
          1000: [`${shown} people watched the match.`, `A car has been driven ${shown} km.`, `A charity raised ${shown} last year.`],
          1000000: [`A country has ${shown} people.`, `A film took ${shown} at the box office.`, `A bridge cost ${shown} to build.`],
        }[unit]);
        const up = next >= 5;
        const wrong = [[up ? lo : hi, up
          ? `That rounds down. The ${place.next} digit is ${next}, which is 5 or more, so round up.`
          : `That rounds up. The ${place.next} digit is ${next}, which is less than 5, so round down.`]];
        if (at > 0) {
          const finer = roundTo(value, unit / 10);
          if (finer !== answer && finer !== wrong[0][0]) wrong.push([finer, `That keeps too many digits. To the nearest ${place.name}, every place to the right of the ${place.plural} becomes 0.`]);
        }
        wrong.push([answer / unit, `That is how many ${place.plural} there are. Write the whole number, with zeros holding the empty places.`]);
        return {
          text: `${context} **Round ${shown} to the nearest ${place.name}.**`,
          answer,
          display: withCommas(answer),
          wrong,
          hints: [
            `Which two ${place.plural} does ${shown} lie between?`,
            `It lies between ${withCommas(lo)} and ${withCommas(hi)}. The digit that decides is the ${next} in the ${place.next} place.`,
          ],
          explain: r`${shown} lies between ${withCommas(lo)} and ${withCommas(hi)}. The digit after the ${place.plural} place is ${next}, so it rounds ${up ? 'up' : 'down'}: $${tex(value)} \approx ${tex(answer)}.$`,
        };
      },
    },
    {
      id: 'teach-estimate',
      type: 'info',
      title: 'Estimate first',
      text: r`
        Round the numbers **before** you calculate and the calculation becomes one you can do in your head. The result is not exact, but it tells you the size of the answer.

        :::example
        A hotel charges 82 a night. About how much is 39 nights?

        Round each number: $39 \times 82 \approx 40 \times 80.$

        $4 \times 8 = 32,$ and each zero is one "times ten", so put both zeros back: $40 \times 80 = 3{,}200.$ (Exactly: 3,198.)
        :::

        Additions work the same way: $4{,}870 + 3{,}120 \approx 5{,}000 + 3{,}000 = 8{,}000.$

        A calculator is fine for the exact figure, here and all through this course. The estimate tells you whether to believe what it shows.
      `,
    },
    {
      id: 'estimate-product',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const i = rng.int(2, 9);
        const j = rng.intExcept(2, 9, [i]);
        const a = 10 * i + rng.pick([-2, -1, 1, 2]);
        const b = 10 * j + rng.pick([-2, -1, 1, 2]);
        const estimate = 100 * i * j;
        const story = rng.pick([
          { text: `A hall has ${a} rows of ${b} seats.`, ask: 'About how many seats is that?', add: 'Rows of seats are multiplied' },
          { text: `A lorry carries ${a} crates, each holding ${b} bottles.`, ask: 'About how many bottles is that?', add: 'Crates of bottles are multiplied' },
          { text: `${a} people each pay ${b} for a ticket.`, ask: 'About how much is paid altogether?', add: 'So many people paying so much each is a multiplication' },
          { text: `A printer runs for ${a} minutes at ${b} pages a minute.`, ask: 'About how many pages is that?', add: 'Minutes at so many pages each are multiplied' },
        ]);
        return {
          text: `${story.text} **${story.ask}** Round both numbers first.`,
          options: numberOptions(estimate, [
            [estimate / 10, `A zero has gone missing. ${10 * i} and ${10 * j} bring one zero each, so two zeros go back after ${i} × ${j} = ${i * j}.`],
            [estimate * 10, `One zero too many. ${10 * i} and ${10 * j} bring one zero each: two in all.`],
            [10 * i + 10 * j, `That adds the two rounded numbers. ${story.add}.`],
          ], (v) => withCommas(v)),
          hints: [`Round ${a} and ${b} to the nearest ten.`, `Work out ${i} × ${j}, then put back the two zeros.`],
          explain: r`$${a} \times ${b} \approx ${10 * i} \times ${10 * j}.$ Then $${i} \times ${j} = ${i * j},$ and the two zeros go back: ${withCommas(estimate)}. (The exact answer is ${withCommas(a * b)}.)`,
        };
      },
    },
    {
      id: 'catch-slip',
      type: 'choice',
      stretch: true,
      columns: 1,
      title: 'Would you trust this display?',
      text: `
        You multiply 21,845 by 196 on a calculator. The display shows **428,162**.

        Estimate before you believe it. **What does the estimate say?**
      `,
      options: [
        { text: 'The display is about ten times too small', correct: true },
        { text: 'The display is about right', why: 'Round to 20,000 × 200. That is 2 × 2 = 4 with six zeros to put back: about 4,000,000. The display shows roughly 400,000.' },
        { text: 'The display is about ten times too big', why: 'The estimate is about 4,000,000, which is more than the 428,162 on the display, not less.' },
      ],
      hints: [
        'Round 21,845 to 20,000 and 196 to 200.',
        '2 × 2 = 4. Then put back the zeros: four from 20,000 and two from 200.',
      ],
      explain: r`
        $21{,}845 \times 196 \approx 20{,}000 \times 200.$ That is $2 \times 2 = 4$ with six zeros to put back (four from 20,000, two from 200): about 4,000,000, a seven-digit number.

        The display shows a six-digit number, so something went wrong as the numbers were keyed in. The true answer is 4,281,620.
      `,
    },
  ],
  recap: [
    'A digit is worth what its place says: ones, tens, hundreds, thousands, each ten times the one before. A 0 holds an empty place.',
    'Read big numbers in groups of three. Thousand, million, billion, trillion: each is a thousand times the last.',
    'To compare whole numbers, count the digits first, then compare from the left.',
    r`To round, look at the next digit: 0 to 4 goes down, 5 to 9 goes up. The sign $\approx$ means "is about".`,
    'Round first to estimate an answer, and use the estimate to check a calculator.',
  ],
  next: 'Next: in a calculation like 2 + 3 × 4, which step comes first, and who decided?',
};
