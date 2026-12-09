// Number Sense · Lesson 6 · Tenths and Hundredths
import { r } from '../../../kit.js';
import {
  genDecimalToFraction, genFractionToDecimal, genOrderDecimals, genAddSubDecimals, genTens, genMultiplyDecimals, genRound,
} from '../helpers-fractions.js';

// Four whole columns of the hundred square: the cells 0.4 is made of.
const FOUR_COLUMNS = [];
for (let i = 0; i < 100; i++) if (i % 10 < 4) FOUR_COLUMNS.push(i);

export default {
  id: 'decimals',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Which parcel is heavier?',
      text: `
        Two parcels are on the scales. One weighs **0.5 kg**, the other **0.45 kg**.

        **Which is heavier?** This is only a guess: nothing is marked wrong.
      `,
      options: [
        { text: 'The 0.5 kg parcel', correct: true },
        { text: 'The 0.45 kg parcel', why: '45 is more than 5, but the digits after the point are not a whole number of their own. The first digit after the point counts tenths: 5 of them against 4.' },
        { text: 'They weigh the same' },
      ],
      shuffle: false,
      columns: 1,
      explain: `
        The 0.5 kg parcel. Reading 0.45 as "forty-five" against "five" is the
        most common slip with decimals: it treats the digits after the point as
        a whole number.

        This lesson shows what each of those digits is worth. After that, the
        slip is hard to make.
      `,
    },
    {
      id: 'places',
      type: 'info',
      title: 'The same system, carried on to the right',
      text: r`
        In lesson 1 every place was worth ten times the place to its right:
        thousands, hundreds, tens, ones. Carry on past the ones and the pattern
        continues. Each new place is ten times **smaller**: **tenths**,
        **hundredths**, **thousandths**. A dot, the **decimal point**, marks
        where the ones end.

        | tens | ones | . | tenths | hundredths | thousandths |
        |:-:|:-:|:-:|:-:|:-:|:-:|
        | 2 | 3 | . | 4 | 7 | 5 |

        So 23.475 is 2 tens, 3 ones, 4 tenths ($\frac{4}{10}$), 7 hundredths
        ($\frac{7}{100}$) and 5 thousandths ($\frac{5}{1000}$). Say "twenty-three
        point four seven five": the digits after the point are read one at a time.

        Many countries write a comma where this course writes a point: 23,475.
        In your answers you may type either.
      `,
    },
    {
      id: 'hundred-square',
      type: 'interact',
      title: 'Tenths and hundredths you can see',
      text: `
        This square is one whole, cut into 100 small squares. Each small square
        is one hundredth, 0.01. Each column of ten is one tenth, 0.1.

        **Shade 0.4 of the square.** Tap squares, or drag across them.
      `,
      widget: {
        type: 'grid', rows: 10, cols: 10, cell: 30, gap: 2, counter: 'Small squares shaded', total: true,
        alt: 'A square cut into ten columns and ten rows: one hundred small squares that can be shaded.',
      },
      check: (s) => {
        if (s.count === 40) return true;
        if (s.count === 0) return 'Nothing is shaded yet. 0.4 is 4 tenths, and one tenth is a whole column.';
        if (s.count === 4) return 'That is 4 small squares: 4 hundredths, which is 0.04. The 4 in 0.4 sits in the tenths place, so it is 4 whole columns.';
        return `${s.count} small squares are shaded, which is ${s.count} hundredths. 0.4 is 4 tenths: 4 whole columns.`;
      },
      solution: { on: FOUR_COLUMNS },
      hints: ['The 4 in 0.4 is in the tenths place. How many small squares make one tenth?', 'One tenth is a column of 10 small squares. You need 4 columns.'],
      explain: r`
        4 tenths are 4 columns, which is 40 small squares: 40 hundredths. So
        $0.4 = 0.40$. A zero on the end of a decimal changes nothing; it only
        says "and no hundredths".

        Four small squares would be $0.04$: ten times less.
      `,
    },
    {
      id: 'to-fraction',
      type: 'info',
      title: 'Decimals are fractions in disguise',
      text: r`
        The place of the last digit gives the bottom number.

        - $0.7$ is 7 tenths: $\frac{7}{10}$.
        - $0.25$ is 25 hundredths: $\frac{25}{100}$, which simplifies to $\frac{1}{4}$.
        - $0.125$ is 125 thousandths: $\frac{125}{1000}$, which simplifies to $\frac{1}{8}$.

        From a fraction to a decimal, rename it with 10, 100 or 1000 at the
        bottom: $\frac{3}{5} = \frac{6}{10} = 0.6$. Or use the fact that a
        fraction is a division: $\frac{3}{8} = 3 \div 8 = 0.375$. A calculator
        is fine for that.

        Worth knowing by heart: $\frac{1}{2} = 0.5$, $\frac{1}{4} = 0.25$,
        $\frac{3}{4} = 0.75$, $\frac{1}{5} = 0.2$, $\frac{1}{10} = 0.1$.

        Some divisions never finish: $\frac{1}{3} = 0.333\ldots$, with 3s for
        ever. Such decimals are cut short and rounded, which comes up later in this lesson.
      `,
      figure: {
        type: 'number-line', min: 0, max: 1, tick: 0.05, major: 0.25,
        marks: [{ value: 0.25, label: '1/4', color: 'blue' }, { value: 0.5, label: '1/2', color: 'orange' }, { value: 0.75, label: '3/4', color: 'blue' }],
        alt: 'A number line from 0 to 1. One quarter sits at 0.25, one half at 0.5 and three quarters at 0.75.',
      },
    },
    {
      id: 'decimal-to-fraction',
      type: 'fill',
      gen: genDecimalToFraction,
    },
    {
      id: 'fraction-to-decimal',
      type: 'choice',
      gen: genFractionToDecimal,
    },
    {
      id: 'compare',
      type: 'info',
      title: 'Comparing: place by place, not by length',
      text: r`
        Between 0.4 and 0.5 the hundredths cut the line into ten small steps:
        0.41, 0.42, and so on up to 0.49. So 0.45 comes **before** 0.5.

        To compare two decimals, start at the left: the whole-number parts,
        then the tenths, then the hundredths. The first place where they differ
        decides, whatever follows. For 0.5 and 0.45 the tenths are 5 and 4, so
        $0.5 > 0.45$.

        A safe trick is to pad the shorter one with zeros, which changes
        nothing: 0.50 against 0.45 is 50 hundredths against 45.

        :::warn
        A longer decimal is not automatically larger ($0.45 < 0.5$), and not
        automatically smaller either ($0.75 > 0.7$).
        :::
      `,
      figure: {
        type: 'number-line', min: 0.4, max: 0.6, tick: 0.01, major: 0.1,
        marks: [{ value: 0.45, label: '0.45', color: 'blue' }, { value: 0.5, label: '0.5', color: 'orange' }],
        alt: 'A number line from 0.4 to 0.6 with a small mark at every hundredth. 0.45 sits halfway between 0.4 and 0.5, to the left of 0.5.',
      },
    },
    {
      id: 'place-decimal',
      type: 'interact',
      text: `
        This line runs from 1 to 1.2. The labelled marks are tenths, and each
        small step is one hundredth.

        **Drag the point to 1.07.**
      `,
      widget: {
        type: 'number-line', min: 1, max: 1.2, step: 0.01, tick: 0.01, major: 0.1,
        points: [{ id: 'p', value: 1, color: 'orange', showValue: false }],
        alt: 'A number line from 1 to 1.2, labelled at 1, 1.1 and 1.2, with a small mark at every hundredth. A point can be dragged along it.',
      },
      check: (s) => {
        const v = Math.round(s.p * 100);
        if (v === 107) return true;
        if (v === 100) return 'The point is still at 1. In 1.07 the tenths digit is 0 and the hundredths digit is 7.';
        if (v === 117) return 'That is 1.17: 1 tenth and 7 hundredths. In 1.07 the tenths digit is 0.';
        if (v === 170 || v === 120) return 'That is the end of the line, 1.2. In 1.07 there are no tenths at all, only 7 hundredths.';
        return `That is ${(v / 100).toFixed(2)}. In 1.07 there are 0 tenths and 7 hundredths: seven small steps past 1.`;
      },
      solution: { p: 1.07 },
      hints: ['The tenths digit of 1.07 is 0, so the point stays between 1 and 1.1.', 'Count seven small steps to the right of 1.'],
      explain: `
        1.07 is 1 one, 0 tenths and 7 hundredths: seven small steps past 1, and
        still short of 1.1. The 0 matters. Without it the number would be 1.7,
        which is far off the right-hand end of this line.
      `,
    },
    {
      id: 'order-decimals',
      type: 'order',
      review: true,
      gen: genOrderDecimals,
    },
    {
      id: 'add',
      type: 'info',
      title: 'Adding and subtracting: line up the points',
      text: r`
        Only parts of the same size can be added: tenths to tenths, hundredths
        to hundredths. It is the reason fractions needed a common bottom number.
        Writing the numbers with their decimal points in one column takes care
        of it, and zeros fill the gaps.

        $$\begin{array}{r} 2.50 \\ +\ 0.75 \\ \hline 3.25 \end{array} \qquad\qquad \begin{array}{r} 5.00 \\ -\ 1.35 \\ \hline 3.65 \end{array}$$

        On the left is $2.5 + 0.75$, with 2.5 written as 2.50. On the right is
        $5 - 1.35$, with 5 written as 5.00. Work column by column, as with
        whole numbers, and put the point of the answer under the other points.

        The classic slip is to line up the last digits instead, which treats
        $2.5 + 0.75$ as $25 + 75$.
      `,
    },
    {
      id: 'add-sub',
      type: 'numeric',
      review: true,
      gen: genAddSubDecimals,
    },
    {
      id: 'tens',
      type: 'info',
      title: 'Times 10, 100, 1000: the digits move',
      text: r`
        Multiply a number by 10 and every digit becomes worth ten times as
        much: every digit moves one place to the **left**.

        | | tens | ones | . | tenths | hundredths |
        |---|:-:|:-:|:-:|:-:|:-:|
        | $3.47$ | | 3 | . | 4 | 7 |
        | $3.47 \times 10$ | 3 | 4 | . | 7 | |

        It looks as if the point hopped one place to the right, and "move the
        point" is the usual shorthand: one hop for each zero.

        - $3.47 \times 100 = 347$, two places. $3.47 \times 1000 = 3470$, three places: a 0 fills the empty ones place.
        - Dividing undoes it, so the digits move to the **right**: $34.7 \div 10 = 3.47$, and $5 \div 100 = 0.05$.
      `,
    },
    {
      id: 'tens-practice',
      type: 'numeric',
      review: true,
      gen: genTens,
    },
    {
      id: 'multiply',
      type: 'info',
      title: 'Multiplying two decimals',
      text: r`
        $0.2 \times 0.3$ means 2 tenths **of** 0.3: a part of a part.
        $$\frac{2}{10} \times \frac{3}{10} = \frac{6}{100} = 0.06$$
        In the picture, 3 of the 10 [columns]{.blue} are 0.3, and 2 of the 10
        [rows]{.orange} of that are kept: 6 small squares out of 100. Not 0.6:
        a part of something smaller than 1 is smaller still.

        Tenths times tenths give hundredths, which gives a shortcut. Multiply
        as whole numbers, ignoring the points: $2 \times 3 = 6$. Then give the
        answer as many digits after its point as the two numbers have together
        (1 + 1 = 2), filling with zeros: 0.06.

        :::example
        $1.2 \times 0.04$: $12 \times 4 = 48$, and 1 + 2 = 3 digits after the
        point, so the answer is 0.048.
        :::
      `,
      figure: {
        type: 'fraction-area', across: [3, 10], down: [2, 10], labels: 'decimal', square: true, adjust: false,
        alt: 'A square cut into ten columns and ten rows, one hundred small squares. Three columns are shaded for 0.3 and two rows are kept for 0.2. The block where they overlap is outlined and holds six small squares: 0.06.',
      },
    },
    {
      id: 'multiply-practice',
      type: 'numeric',
      review: true,
      gen: genMultiplyDecimals,
    },
    {
      id: 'round',
      type: 'info',
      title: 'Rounding to decimal places',
      text: r`
        Long decimals are rounded just as large numbers were in lesson 1, only
        now the places are to the right of the point. To round to 2 decimal
        places, keep two digits after the point and look at the third:

        - 0, 1, 2, 3 or 4: the kept digits stay as they are.
        - 5, 6, 7, 8 or 9: the last kept digit goes up by one.

        So $3.14159$ becomes $3.14$ (the next digit is 1), and $2.678$ becomes
        $2.68$ (the next digit is 8). To 1 decimal place, $0.96$ becomes $1.0$:
        the 9 rounds up and carries into the ones.

        This is how never-ending decimals are handled:
        $\frac{1}{3} = 0.333\ldots \approx 0.33$ and
        $\frac{2}{3} = 0.666\ldots \approx 0.67$. The sign $\approx$ means "is
        about", as in lesson 1.
      `,
    },
    {
      id: 'round-practice',
      type: 'numeric',
      gen: genRound,
    },
    {
      id: 'final',
      type: 'multi',
      title: 'Spot the slips',
      text: 'Some of these statements are true and some are classic slips. **Select every statement that is true.**',
      options: [
        { text: r`$0.5 = 0.50$`, correct: true },
        { text: r`$0.45 > 0.5$`, why: 'Compare the tenths first: 4 tenths against 5 tenths. 0.45 is the smaller, however many digits it has.' },
        { text: r`$0.2 \times 0.3 = 0.06$`, correct: true },
        { text: r`$2.5 + 0.75 = 1.00$`, why: 'That lines up the last digits. With the points lined up, 2.50 + 0.75 = 3.25.' },
        { text: r`$3.47 \times 100 = 347$`, correct: true },
        { text: r`$\frac{1}{4} = 0.4$`, why: 'A quarter is 25 hundredths, 0.25. 0.4 is four tenths.' },
      ],
      hints: ['Take them one at a time. For each, say what every digit after the point is worth.'],
      explain: r`
        True: $0.5 = 0.50$ (a zero on the end changes nothing),
        $0.2 \times 0.3 = 0.06$ (tenths of tenths are hundredths) and
        $3.47 \times 100 = 347$ (two places to the left).

        The slips: $0.45$ is less than $0.5$, because 4 tenths is less than 5
        tenths. $2.5 + 0.75$ is $3.25$ once the points are lined up. And
        $\frac{1}{4}$ is $0.25$, not $0.4$.
      `,
    },
  ],
  recap: [
    r`The places to the right of the decimal point are tenths, hundredths and thousandths, each ten times smaller than the one before. A zero on the end changes nothing: $0.4 = 0.40$.`,
    r`A decimal is a fraction with 10, 100 or 1000 at the bottom: $0.25 = \frac{25}{100} = \frac{1}{4}$.`,
    'Compare decimals place by place from the left, and line up the points to add or subtract.',
    'Multiplying by 10, 100 or 1000 moves every digit to the left; dividing moves every digit to the right.',
    r`To multiply decimals, multiply as whole numbers, then count the digits after the points: $0.2 \times 0.3 = 0.06$.`,
  ],
  next: 'Next: percentages, which are hundredths under another name.',
};
