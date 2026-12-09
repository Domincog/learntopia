// Number Sense · Lesson 4 · Parts of a Whole
import { r } from '../../../kit.js';
import { genMixedConvert, genEquivalent, genSimplify, genWhichBigger } from '../helpers-fractions.js';

// Every quarter from 1/4 to 7/4, written above the line.
const QUARTER_MARKS = [1, 2, 3, 4, 5, 6, 7].map((k) => ({ value: k / 4, label: `${k}/4`, color: k === 3 || k === 7 ? 'orange' : k === 4 ? 'green' : 'blue' }));

export default {
  id: 'fractions',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Same price: which is more?',
      text: `
        Two bottles of olive oil cost the same. One holds **a third of a litre**,
        the other **a quarter of a litre**.

        **Which bottle gives you more oil?** This is only a guess: nothing is marked wrong.
      `,
      options: [
        { text: 'The third of a litre', correct: true },
        { text: 'The quarter of a litre', why: '4 is more than 3, but here the number says how many equal parts the litre is cut into. More parts means smaller parts.' },
        { text: 'They hold the same' },
      ],
      shuffle: false,
      columns: 1,
      explain: `
        The third is more. Cut a litre into 3 equal parts and each part is bigger
        than when you cut it into 4.

        :::fun
        In the 1980s a restaurant chain in the United States sold a burger with a
        third of a pound of beef for the price of a rival's quarter-pounder. It sold
        poorly. The chain's owner later wrote that many of the customers it asked
        thought a third was *less* than a quarter, because 3 is less than 4.
        :::

        A fraction has two numbers, and they do different jobs. This lesson takes
        them one at a time.
      `,
    },
    {
      id: 'two-numbers',
      type: 'info',
      title: 'Two numbers, two jobs',
      text: r`
        A fraction is written as two numbers with a bar between them: $\frac{3}{4}$.
        Typed on one line it is 3/4. Say "three quarters" or "three over four".

        - The **bottom number** says how many **equal** parts one whole is cut into. Here: 4.
        - The **top number** says how many of those parts are meant. Here: 3.

        The bar in the picture is one whole, cut into 4 equal parts, with 3 of them
        shaded: $\frac{3}{4}$ of the bar.

        The formal names are **denominator** for the bottom number and
        **numerator** for the top number. The bottom number also names the parts:
        2 gives halves, 3 thirds, 4 quarters, 5 fifths, 8 eighths, 10 tenths.
      `,
      figure: {
        type: 'fraction-bar', parts: 4, filled: 3,
        alt: 'A bar cut into four equal parts. Three of them are shaded. Beside it is written the fraction three over four.',
      },
    },
    {
      id: 'build',
      type: 'interact',
      title: 'Build one yourself',
      text: r`
        A fuel gauge reads $\frac{2}{5}$ of a tank.

        **Make the bar show $\frac{2}{5}$.** Set the number of equal parts with
        the slider, then tap the bar to shade parts. Tapping the last shaded part
        unshades it.
      `,
      widget: {
        type: 'fraction-bar', parts: 2, filled: 0, fill: true, cut: [2, 10], show: 'none',
        alt: 'A bar that stands for a full tank. A slider sets how many equal parts it is cut into, and its parts can be shaded.',
      },
      check: (s) => {
        const b = s.a;
        if (b.parts === 5 && b.filled === 2) return true;
        if (b.parts === 5) {
          return b.filled === 0
            ? 'The bar is cut into 5 parts, as the bottom number says. Now shade as many parts as the top number says.'
            : `${b.filled} of the 5 parts are shaded. The top number, 2, says how many to shade.`;
        }
        if (b.filled > 0 && b.filled * 5 === 2 * b.parts) return `That is the same amount of fuel, but cut into ${b.parts} parts. To read two fifths directly, cut the bar into 5 parts.`;
        if (b.parts === 2) return 'The bar is cut into 2 parts. But 2 is the top number: it counts the shaded parts. The bottom number, 5, says how many parts to cut.';
        return `The bar is cut into ${b.parts} parts. The bottom number of the fraction says how many equal parts there should be.`;
      },
      solution: { a: { parts: 5, filled: 2 } },
      hints: [
        'Start with the bottom number: move the slider until the bar has that many parts.',
        'Five parts, with two of them shaded.',
      ],
      explain: `
        Bottom number 5: five equal parts. Top number 2: two of them shaded.

        Think back to the slider. Each time the bar was cut into **more** parts,
        every part got **smaller**. That is the key to the two bottles.
      `,
    },
    {
      id: 'unit',
      type: 'info',
      title: 'One part of the whole',
      text: r`
        A fraction with 1 on top means a single part: $\frac{1}{2}$,
        $\frac{1}{3}$, $\frac{1}{4}$, $\frac{1}{8}$. These are called
        **unit fractions**.

        All four bars are the same whole. The more parts it is cut into, the
        smaller one part is.

        :::key
        For a single part: the **bigger** the bottom number, the **smaller** the fraction.
        :::

        That settles the bottles: $\frac{1}{3}$ of a litre is more than
        $\frac{1}{4}$ of a litre.

        Every other fraction is a count of unit fractions: $\frac{3}{4}$ is three
        parts of size $\frac{1}{4}$.
      `,
      figure: {
        type: 'fraction-bar',
        bars: [{ parts: 2, filled: 1 }, { parts: 3, filled: 1 }, { parts: 4, filled: 1 }, { parts: 8, filled: 1 }],
        alt: 'Four bars of the same length, cut into 2, 3, 4 and 8 equal parts. One part of each is shaded: one half is the longest, then one third, one quarter, and one eighth is the shortest.',
      },
    },
    {
      id: 'order-unit',
      type: 'order',
      text: `
        Four partners own these shares of the same business.

        **Put the shares in order, smallest first.**
      `,
      items: [r`$\frac{1}{10}$`, r`$\frac{1}{6}$`, r`$\frac{1}{4}$`, r`$\frac{1}{2}$`],
      labels: ['Smallest share', 'Largest share'],
      hints: [
        'Each share is one single part. Into how many equal parts is the business cut each time?',
        'Cut into 10 parts, one part is small. Cut into 2 parts, one part is half of everything.',
      ],
      explain: r`
        All four are single parts, so the size of the part decides. Tenths are the
        smallest parts and halves the biggest: $\frac{1}{10}$, $\frac{1}{6}$,
        $\frac{1}{4}$, $\frac{1}{2}$. The bottom numbers run from big to small
        while the shares run from small to big.
      `,
    },
    {
      id: 'line',
      type: 'info',
      title: 'Fractions on the number line, and past 1',
      text: r`
        A fraction is also a number, with its own place on the number line. For
        quarters, cut each stretch between two whole numbers into 4 equal steps and
        count steps from 0. Three steps is $\frac{3}{4}$.

        The count does not stop at 1. Four quarters, $\frac{4}{4}$, is exactly 1.
        Seven quarters, $\frac{7}{4}$, is 1 and three more quarters: written
        $1\frac{3}{4}$, read "one and three quarters". A whole number with a
        fraction beside it is a **mixed number**. It means the two added together.

        :::example
        $\frac{7}{4}$ **as a mixed number:** 4 of the 7 quarters make a whole,
        and 3 are left, so $\frac{7}{4} = 1\frac{3}{4}$.

        $2\frac{1}{4}$ **as a single fraction:** 2 wholes are
        $2 \times 4 = 8$ quarters, and 1 more makes 9, so $2\frac{1}{4} = \frac{9}{4}$.
        :::
      `,
      figure: {
        type: 'number-line', min: 0, max: 2, tick: 0.25, major: 1, marks: QUARTER_MARKS,
        alt: 'A number line from 0 to 2 with every quarter marked: one quarter, two quarters, three quarters, four quarters at the number 1, then five, six and seven quarters. Seven quarters sits three steps past 1.',
      },
    },
    {
      id: 'place',
      type: 'interact',
      text: r`
        This line is marked in **thirds**: each stretch between two whole numbers is
        cut into 3 equal steps.

        **Drag the point to $\frac{5}{3}$.**
      `,
      widget: {
        type: 'number-line', min: 0, max: 3, step: 1 / 3, tick: 1 / 3, major: 1,
        points: [{ id: 'p', value: 0, color: 'orange', showValue: false }],
        alt: 'A number line from 0 to 3. Small marks cut each stretch between whole numbers into three equal steps. A point can be dragged along it.',
      },
      check: (s) => {
        const steps = Math.round(s.p * 3);
        if (steps === 5) return true;
        if (steps === 0) return 'The point is still at 0. Each small step is one third: count five of them.';
        return `That is ${steps} ${steps === 1 ? 'third' : 'thirds'} from 0. Five thirds is five steps.`;
      },
      solution: { p: 5 / 3 },
      hints: ['One small step is one third. The top number says how many steps to take from 0.', 'Three steps bring you to 1. Go two more.'],
      explain: r`
        Five steps of one third each. The first three steps make one whole and two
        more thirds follow, so $\frac{5}{3} = 1\frac{2}{3}$: between 1 and 2,
        nearer to 2.
      `,
    },
    {
      id: 'mixed-convert',
      type: 'fill',
      review: true,
      gen: genMixedConvert,
    },
    {
      id: 'recut',
      type: 'interact',
      graded: false,
      title: 'Same amount, new name',
      text: r`
        This bar shows $\frac{3}{4}$.

        **Use the slider to cut every part into 2 pieces, then 3, then 4.** Watch
        the shading, and watch the fraction written beside the bar.
      `,
      widget: {
        type: 'fraction-bar', parts: 4, filled: 3, recut: 4,
        alt: 'A bar cut into four equal parts with three shaded. A slider cuts every part into finer pieces.',
      },
      check: (s) => s.a.tried.length >= 3 || 'Try at least two different cuts, and compare what is written beside the bar each time.',
      solution: { a: { split: 3, tried: [1, 2, 3] } },
      explain: r`
        The shading never moved, so the amount never changed. Only its name did:
        $$\frac{3}{4} = \frac{6}{8} = \frac{9}{12} = \frac{12}{16}$$
        Cutting every part into 2 pieces makes twice as many parts **and** twice
        as many shaded ones: the top and the bottom are both multiplied by 2.

        :::key
        Multiply the top and the bottom by the **same** number and the fraction
        keeps its value. Fractions that are the same amount are called **equivalent**.
        :::

        For example, to write $\frac{3}{5}$ in twentieths: the bottom needs
        $5 \times 4 = 20$, so the top becomes $3 \times 4 = 12$, and
        $\frac{3}{5} = \frac{12}{20}$.
      `,
    },
    {
      id: 'equivalent',
      type: 'numeric',
      review: true,
      gen: genEquivalent,
    },
    {
      id: 'simplify',
      type: 'info',
      title: 'Simplifying: the same idea backwards',
      text: r`
        In $\frac{6}{8}$ both numbers divide by 2. Dividing them runs the last
        picture in reverse: the pieces merge in pairs into bigger parts, and the
        same shading reads $\frac{3}{4}$.

        :::key
        **Dividing** the top and the bottom by the same number also keeps the
        value. This is **simplifying**. A fraction is in **simplest form** when no
        number except 1 divides both its top and its bottom.
        :::

        :::example
        Simplify $\frac{12}{18}$. Both divide by 2: $\frac{6}{9}$. Both divide
        by 3: $\frac{2}{3}$. Only 1 divides both 2 and 3, so stop. Dividing by 6
        straight away gets there in one step.
        :::

        An unsimplified fraction is not wrong. The simplest form is the easiest to
        read, and the usual way to give a final answer.
      `,
      figure: {
        type: 'fraction-bar', parts: 4, split: 2, filled: 6,
        alt: 'A bar cut into four parts by solid lines, each part cut again in two by a dashed line. Six of the eight small pieces are shaded, which is the same as three of the four parts: three quarters equals six eighths.',
      },
    },
    {
      id: 'simplify-practice',
      type: 'fill',
      review: true,
      gen: genSimplify,
    },
    {
      id: 'compare-quick',
      type: 'info',
      title: 'Which is bigger? Three quick tests',
      text: r`
        From the last lesson: $<$ means "is less than" and $>$ means "is greater
        than". The open side faces the bigger number.

        1. **Same bottom number.** The parts are the same size, so more parts is more: $\frac{5}{9} > \frac{4}{9}$.
        2. **Same top number.** The same count of parts, so bigger parts win, and bigger parts have the *smaller* bottom number: $\frac{3}{7} > \frac{3}{8}$.
        3. **Compare with a half.** A fraction is exactly a half when its top is half of its bottom, like $\frac{4}{8}$. So $\frac{3}{8}$ is under a half, and $\frac{5}{9}$ is over a half, since half of 9 is $4\frac{1}{2}$. That makes $\frac{3}{8} < \frac{5}{9}$.
      `,
      figure: {
        type: 'fraction-bar', guides: true,
        bars: [{ parts: 8, filled: 3, color: 'blue' }, { parts: 2, filled: 1, color: 'green' }, { parts: 9, filled: 5, color: 'orange' }],
        alt: 'Three bars of the same length: three eighths, one half and five ninths. Dashed lines down from the end of each shading show that three eighths stops short of the half and five ninths goes past it.',
      },
    },
    {
      id: 'compare-signs',
      type: 'fill',
      text: 'Choose **<** (is less than) or **>** (is greater than) for each pair. One of the three quick tests settles each.',
      template: r`
        $\frac{7}{12}$ [[<|*>]] $\frac{5}{12}$

        $\frac{2}{9}$ [[*<|>]] $\frac{2}{5}$

        $\frac{4}{9}$ [[*<|>]] $\frac{6}{11}$
      `,
      hints: [
        'First pair: same bottom number. Second pair: same top number, so which has the bigger parts?',
        'Third pair: compare each fraction with a half. Half of 9 is 4½ and half of 11 is 5½.',
      ],
      explain: r`
        - Same bottom: 7 twelfths is more than 5 twelfths, so $\frac{7}{12} > \frac{5}{12}$.
        - Same top: ninths are smaller parts than fifths, so $\frac{2}{9} < \frac{2}{5}$.
        - A half: $\frac{4}{9}$ is under a half and $\frac{6}{11}$ is over a half, so $\frac{4}{9} < \frac{6}{11}$.
      `,
    },
    {
      id: 'common-bottom',
      type: 'info',
      title: 'When no quick test works',
      text: r`
        $\frac{2}{3}$ or $\frac{3}{4}$? Different tops, different bottoms, both
        over a half. The parts are different sizes, so cut both bars finer until
        the pieces match: each third into 4 pieces, each quarter into 3. Both
        bars are now in twelfths.
        $$\frac{2}{3} = \frac{8}{12} \qquad \frac{3}{4} = \frac{9}{12}$$
        Same bottom number, so the tops decide: $\frac{9}{12} > \frac{8}{12}$,
        and $\frac{3}{4}$ is the larger.

        A bottom number that both fractions can be given is called a
        **common denominator**. It has to be a number that both bottom numbers
        divide into. Multiplying the two bottoms always gives one: $3 \times 4 = 12$.
      `,
      figure: {
        type: 'fraction-bar', guides: true,
        bars: [{ parts: 3, split: 4, filled: 8, color: 'blue' }, { parts: 4, split: 3, filled: 9, color: 'orange' }],
        alt: 'Two bars of the same length, both cut into twelve small pieces. In the first, thirds are marked by solid lines and eight twelfths are shaded: two thirds. In the second, quarters are marked and nine twelfths are shaded: three quarters, one piece longer.',
      },
    },
    {
      id: 'which-bigger',
      type: 'choice',
      review: true,
      gen: genWhichBigger,
    },
    {
      id: 'division',
      type: 'info',
      title: 'A fraction is also a division',
      text: r`
        Share 3 loaves equally among 4 people. Cut every loaf into quarters and
        give each person one quarter of each loaf. Everyone ends up with 3 quarters:
        $$3 \div 4 = \frac{3}{4}$$
        In lesson 2 the fraction bar was read as "divided by". This is why:
        sharing the top number out among the bottom number gives exactly that fraction.

        It holds for any numbers. 5 kg shared among 8 is $\frac{5}{8}$ kg each,
        and $\frac{12}{4}$ is $12 \div 4 = 3$. Key $3 \div 4$ into a calculator
        and it shows 0.75: the same number written as a decimal, which is where
        this course goes after the next lesson.
      `,
      figure: {
        type: 'fraction-bar',
        bars: [1, 2, 3].map((k) => ({ parts: 4, segments: [{ n: 1, color: 'blue' }], name: `Loaf ${k}`, show: 'none' })),
        caption: 'One person\'s share: a quarter of each of the three loaves.',
        alt: 'Three bars, one for each loaf, each cut into four equal parts. The first quarter of every loaf is shaded: one person\'s share is three quarters of a loaf.',
      },
    },
    {
      id: 'final',
      type: 'fill',
      title: 'Putting it together',
      text: 'A walking trail 5 kilometres long is divided into 8 equal stages.',
      template: r`
        Each stage is $5 \div 8$ kilometres, which as a fraction is [[5]] / [[8]] of a kilometre.

        That is [[less|*more]] than half a kilometre.

        Counted in sixteenths, the same distance is [[10]] / 16 of a kilometre.
      `,
      hints: [
        'Sharing 5 among 8: the number being shared goes on top.',
        'For the half: what is half of 8? For the sixteenths: what was 8 multiplied by to give 16?',
      ],
      explain: r`
        Sharing 5 among 8 gives $\frac{5}{8}$. Half of 8 is 4, and 5 is more than
        4, so $\frac{5}{8}$ is over a half. Multiplying the top and the bottom by
        2 gives the same distance in sixteenths: $\frac{10}{16}$.
      `,
    },
  ],
  recap: [
    'The **bottom number** says how many equal parts make one whole; the **top number** counts parts. More parts means smaller parts.',
    r`Fractions are numbers on the number line. Past 1 they can be written as mixed numbers: $\frac{7}{4} = 1\frac{3}{4}$.`,
    'Multiplying or dividing the top and the bottom by the same number changes the name of a fraction, never its amount.',
    'To compare two fractions, look for the same bottom, the same top or a half between them; failing that, give both a common bottom number.',
    r`A fraction is also a division: $\frac{3}{4}$ is $3 \div 4$.`,
  ],
  next: 'Next: adding, subtracting, multiplying and dividing fractions, with a picture behind every rule.',
};
