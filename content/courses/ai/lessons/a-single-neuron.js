// How AI Learns · Lesson 2 · One Neuron
import { r } from '../../../kit.js';
import { MANGOES, PLUMS, SOUR_MANGOES, MESSY_MANGOES, fruitLab } from '../helpers.js';

const SWAPPED = 'Your border is in the right place, but its sides are the wrong way round: the neuron says “ripe” exactly where it should say “unripe”. Flip the signs of the weights and the bias.';

export default {
  id: 'a-single-neuron',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Ripe or not?',
      text: `
        A farm scores fruit on two scales, sweetness and softness. These are practice data. The sweeter a mango, the farther right it sits. The softer it is, the higher it sits. The circles are ripe and the squares unripe.

        A new mango is marked with a pink diamond. **Which group does it most resemble?**
      `,
      figure: fruitLab(MANGOES, {
        line: false, probe: { x: 7.5, y: 5 },
        alt: 'Sixteen mangoes plotted by sweetness and softness. Ripe ones sit towards the top right, unripe ones towards the bottom left. A new mango sits at sweetness 7.5, softness 5.',
      }),
      shuffle: false,
      options: [
        { text: 'Ripe', correct: true },
        { text: 'Unripe' },
        { text: 'There is no way to tell' },
      ],
      explain: `
        It sits among the ripe examples. We can predict “ripe” from this pattern. To find out whether the prediction is right we would still need to check the mango.

        Try drawing a dividing line with numbers.
      `,
    },
    {
      id: 'slide-the-border',
      type: 'interact',
      graded: false,
      title: 'Slide the border',
      text: r`
        This simple **artificial neuron** has one weight for each input. Both start at 1. It adds a bias once, as in the delivery model.

        $$ \begin{aligned} \text{score} = {} & 1 \times \text{sweetness} \\ & + 1 \times \text{softness} + \text{bias} \end{aligned} $$

        A score **above 0** gives “ripe” in the striped area. A score of 0 or less gives “unripe”.

        Right now the bias is 0, so every mango scores above 0. **Lower the bias until all 16 are sorted correctly.**
      `,
      widget: fruitLab(MANGOES, {
        w1: { value: 1 }, w2: { value: 1 }, b: { value: 0 }, lock: ['w1', 'w2'],
        alt: 'The sixteen mangoes and the border of a neuron with weights 1 and 1.',
      }),
      check: (s) => {
        if (s.separated) return true;
        return s.b > -8
          ? 'Some unripe mangoes still score above 0. Lower the bias further.'
          : 'Too far: now some ripe mangoes score below 0. Raise the bias a little.';
      },
      solution: { b: -10 },
      explain: `
        One working bias is −10. Then a mango needs sweetness plus softness **above 10** for a “ripe” prediction. With a sum of exactly 10 the score is zero, so the answer is “unripe”.

        Changing the bias slides the border without turning it. More than one setting works on these 16 examples.
      `,
    },
    {
      id: 'plums',
      type: 'interact',
      attempts: 6,
      title: 'A different fruit',
      text: `
        Now try plums. With weights 1 and 1 and bias −10, the model gets three plums wrong.

        Each weight multiplies the measurement beside it. **Change the weights and bias to get all 16 right.** Can you do it using only one measurement?
      `,
      widget: fruitLab(PLUMS, {
        w1: { value: 1 }, w2: { value: 1 }, b: { value: -10 },
        alt: 'Sixteen plums. Ripe ones are on the right, unripe ones on the left, at every height.',
      }),
      check: (s) => {
        if (s.separated) return true;
        if (s.swapped) return SWAPPED;
        if (s.w2 !== 0) return 'The border is still tilted. Look at the plums: does softness tell ripe from unripe at all? Try another weight on softness.';
        if (s.w1 <= 0) return 'With that weight on sweetness, a sweeter plum does not score higher. Make it positive.';
        return 'The border stands upright now. Slide it with the bias until it sits between the two groups.';
      },
      solution: { w1: 1, w2: 0, b: -5 },
      hints: [
        'Ripe plums are on the right and unripe ones on the left, whether they are soft or firm. Try an upright border.',
        'A weight of 0 makes the neuron ignore that input. Set the weight on softness to 0.',
        'Now the score is just sweetness + bias. A bias of −5 puts the border at sweetness 5.',
      ],
      explain: 'Sweetness alone separates these 16 plums. With weights 1 and 0 and bias −5, anything sweeter than 5 gets a “ripe” prediction. Softness drops out of this score. We would need new plums to check whether that shortcut holds up.',
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Inside the neuron',
      text: `
        This **artificial neuron** is a mathematical rule for making a yes-or-no decision. A biological nerve cell works differently.

        1. **Weighted sum.** Multiply each input by its weight, add them up, then add one more number, the **bias** (the head start $b$ of lesson 1).
        2. **Threshold.** If the total is above 0, answer “yes”. Otherwise answer “no”, including at exactly 0.

        :::example Weights 4 and −3, bias 5, inputs 2 and 3
        score = 4 × 2 − 3 × 3 + 5 = 8 − 9 + 5 = **4**. That is above 0, so the neuron says “yes”.
        Without the bias it would be 8 − 9 = −1: one below 0, so “no”.
        :::

        A weight of 0 leaves its input out of the score. A **score** of 0 puts a point on the border. These are different uses of zero.

        Drag the pink diamond around and watch the sum being worked out.
      `,
      figure: fruitLab(MANGOES, {
        w1: { value: 1 }, w2: { value: 1 }, b: { value: -10 }, lock: ['w1', 'w2', 'b'],
        probe: { x: 6, y: 7, drag: true },
        alt: 'The mango neuron with weights 1 and 1 and bias −10, and a test point that can be dragged.',
        caption: 'The name comes from a loose comparison with brain cells. Do not read much into it: an artificial neuron is exactly this bit of arithmetic.',
      }),
    },
    {
      id: 'work-the-sum',
      type: 'fill',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        let w1; let w2; let b; let x1; let x2; let score;
        let guard = 0;
        do {
          w1 = rng.int(1, 3);
          w2 = rng.pick([-2, -1, 1, 2]);
          b = rng.intExcept(-9, 4, [0]);
          x1 = rng.int(1, 6);
          x2 = rng.int(1, 6);
          score = w1 * x1 + w2 * x2 + b;
        } while (Math.abs(score) > 9 && guard++ < 200);
        const sign = (v) => (v < 0 ? '−' : '+');
        const sum = `${w1} × ${x1} ${sign(w2)} ${Math.abs(w2)} × ${x2} ${sign(b)} ${Math.abs(b)}`;
        return {
          text: `
            A neuron has weights **${w1}** and **${w2 < 0 ? '−' : ''}${Math.abs(w2)}** and a bias of **${b < 0 ? '−' : ''}${Math.abs(b)}**.
            Its two inputs are **${x1}** and **${x2}**. It says “yes” when the score is above 0 and “no” otherwise.

            Work out the score, then apply the rule.
          `,
          hints: [`Pair each weight with its own input, then add the bias once.`, `The calculation is ${sum}.`],
          template: `Score [[${score}]]. The neuron says [[${score > 0 ? '*yes|no' : 'yes|*no'}]].`,
          explain: `${w1} × ${x1} = ${w1 * x1}, and ${w2 < 0 ? '−' : ''}${Math.abs(w2)} × ${x2} = ${w2 * x2 < 0 ? '−' : ''}${Math.abs(w2 * x2)}. Adding the bias gives ${score < 0 ? '−' : ''}${Math.abs(score)}. That is ${score > 0 ? 'above 0, so the answer is “yes”' : score === 0 ? 'exactly on the border, so the answer is “no”' : 'below 0, so the answer is “no”'}.`,
        };
      },
    },
    {
      id: 'sourness',
      type: 'interact',
      attempts: 6,
      title: 'An input that counts against',
      text: `
        Mangoes again, with a new measurement: **sourness** instead of softness.
        In this batch, ripe mangoes tend to be sweet and low in sourness.

        **Tune the neuron to sort all 16.**
      `,
      widget: fruitLab(SOUR_MANGOES, {
        yLabel: 'sourness',
        w1: { value: 1 }, w2: { value: 1 }, b: { value: -8 },
        alt: 'Sixteen mangoes plotted by sweetness and sourness. Ripe ones sit at the bottom right: sweet and not sour.',
      }),
      check: (s) => {
        if (s.separated) return true;
        if (s.swapped) return SWAPPED;
        if (s.w2 >= 0) return 'With that weight on sourness, a sourer mango never scores lower. Sourness should push the score *down*.';
        if (s.w1 <= 0) return 'Sweetness should push the score up. Give it a positive weight.';
        return 'Both inputs now push the right way. Adjust the bias (and the balance of the two weights) until the border passes between the groups.';
      },
      solution: { w1: 1, w2: -1, b: 0 },
      hints: [
        'Ask which way each input pushes. More sweetness: more likely ripe. More sourness: less likely ripe.',
        'Give sourness a negative weight, for example −1.',
        'Try weights 1 and −1 with a bias of 0. The score is then sweetness minus sourness.',
      ],
      explain: 'One solution uses weights 1 and −1 and a bias of 0. Its score is sweetness minus sourness. The negative weight means that an extra point of sourness takes a point off the score. Other settings can also classify all these mangoes correctly.',
    },
    {
      id: 'teach-weights',
      type: 'info',
      title: 'What a weight says',
      text: `
        You have now met three kinds of weight. Each says something about its input.

        | Weight | What it says | You saw it on |
        |:------:|--------------|---------------|
        | positive | pushes towards “yes” | sweetness |
        | negative | pushes towards “no” | sourness |
        | 0 | ignored | softness of plums |

        Read a weight as “what one more of this input does to the score” with other inputs fixed. The **sign** gives the direction and the **size** gives the change per unit. A higher score can still fall short of “yes”.

        :::example Water the plant?
        A neuron has a weight of **+2** on *days since watering* and **−5** on *rain today (1 or 0)*.
        An extra day adds 2. Changing rain from 0 to 1 takes off 5. That cancels more than two extra days.
        :::
      `,
    },
    {
      id: 'read-weights',
      type: 'fill',
      review: true,
      keyboard: 'full',
      text: `
        A mail app starts at 0, adds 2 per link and 0.5 per exclamation mark, then adds −4 if the sender is a contact. It flags a message if its score is **above 0**.

        Two flagged messages came from the same sender. A has 2 links and no exclamation marks. B has 3 links and 2 exclamation marks.

        **You add the sender to your contacts. Rescore both messages.**
      `,
      template: `
        A scores [[0]]. [[flag|*no flag]]

        B scores [[3]]. [[*flag|no flag]]
      `,
      hints: ['The contact input goes from 0 to 1 in both messages. How much does that change each score?', 'Before the change, A scores 2 × 2. B scores 3 × 2 + 2 × 0.5.'],
      explain: 'A falls from 4 to 0. Exactly 0 is on the boundary, so the flag goes away. B falls from 7 to 3 and keeps its flag. The same weight changes both scores by −4, but only one crosses into the unflagged group.',
    },
    {
      id: 'teach-border',
      type: 'info',
      title: 'What moves the border',
      text: `
        With two inputs and at least one nonzero weight, the border is where the score equals zero.

        - The relative **weights** set the angle.
        - The **bias** slides the border without turning it. Raising the bias raises every score, though no fruit has to cross the line.

        Try doubling all three numbers. Starting from 1, 1 and −10, set both weights to 2 and the bias to −20. Every score doubles. Positive scores stay positive, negative scores stay negative and zero stays zero.

        Now change only the bias. Does the line still separate the fruit?
      `,
      figure: fruitLab(MANGOES, {
        w1: { value: 1 }, w2: { value: 1 }, b: { value: -10 },
        alt: 'The sixteen mangoes and a neuron with weights 1 and 1 and bias −10, all three adjustable. Follow the correct count as the settings change.',
      }),
    },
    {
      id: 'knobs',
      type: 'match',
      text: 'Start from weights 1 and 1 with bias −10. Match each separate change to its effect.',
      pairs: [
        ['Raise the bias', 'Every score increases by the same amount'],
        ['Set a weight to 0', 'That input is ignored'],
        ['Flip the sign of a weight', 'That input now pushes the other way'],
        ['Double both weights and the bias', 'Scores double and decisions stay the same'],
      ],
      explain: 'A higher bias raises every score. Changing one weight changes how its input counts. Doubling the weights and bias together preserves which side of zero each score falls on.',
    },
    {
      id: 'rescale',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const factor = rng.pick([2, 3, 4, 5]);
        const w = rng.int(1, 3);
        const x = rng.int(1, 5);
        const y = rng.int(2, 6);
        const score = rng.pick([-2, -1, 0, 1, 2]);
        const b = score - w * x - y;
        const change = rng.bool();
        const after = change ? score + factor : factor * score;
        return {
          text: `
            Given inputs **${x}** and **${y}**, a neuron uses weights **${w}** and **1** and bias **−${-b}**. It says “yes” only for a positive score.

            ${change ? `Add **${factor}** to the bias only.` : `Multiply both weights and the bias by **${factor}**.`} Keep the fruit measurements fixed.
          `,
          template: `
            Original score [[${score}]]

            New score [[${after}]]

            The decision [[${(score > 0) === (after > 0) ? '*stays the same|changes' : 'stays the same|*changes'}]].
          `,
          hints: ['Compute the first score. Does the change apply to the whole sum, or to just one term?'],
          explain: `The original score is ${w} × ${x} + 1 × ${y} − ${-b} = ${score}. ${change ? `Adding ${factor} to the bias raises the score by ${factor}` : `Scaling all three numbers multiplies the whole score by ${factor}`}, giving ${after}. The decision goes from “${score > 0 ? 'yes' : 'no'}” to “${after > 0 ? 'yes' : 'no'}”.`,
        };
      },
      keyboard: 'full',
    },
    {
      id: 'odd-one-out',
      type: 'interact',
      stretch: true,
      attempts: 6,
      title: 'Can one line sort this batch?',
      text: `
        One more batch of mangoes, measured by sweetness and softness again.

        **Sort as many as you can.** Is 16 out of 16 possible?
      `,
      widget: fruitLab(MESSY_MANGOES, {
        w1: { value: 1 }, w2: { value: 0 }, b: { value: -5 },
        alt: 'Sixteen mangoes. One ripe mango sits deep among the unripe ones.',
      }),
      check: (s) => {
        if (s.correct >= 15) return true;
        if (s.swapped) return SWAPPED;
        return `That sorts ${s.correct} of 16. A single border can do better: 15 is possible.`;
      },
      solution: { w1: 1, w2: 1, b: -10 },
      hints: [
        'Start from what worked for the first batch: both weights 1, bias −10.',
        'One ripe mango sits in the middle of the unripe ones. No straight border can fetch it without losing others.',
      ],
      explain: 'One line gets 15 out of 16 right. A ripe fruit is surrounded by unripe ones. Look at the next picture to see why another tilt cannot fix the last error without creating a new one.',
    },
    {
      id: 'teach-one-border',
      type: 'info',
      title: 'Why 15 is the limit',
      text: `
        The dashed triangle joins **three unripe mangoes**. A ripe one lies inside it.

        A **straight line** that puts all three corners on the unripe side also puts the whole triangle on that side. To get the ripe fruit right we would have to lose at least one corner. That’s why 15 of 16 is the best possible here.

        Our neuron stores no examples when making a decision. It uses two weights and a bias. If both weights are zero, the bias alone decides every case and there is no dividing line.
      `,
      figure: fruitLab(MESSY_MANGOES, {
        w1: { value: 1 }, w2: { value: 1 }, b: { value: -10 }, lock: ['w1', 'w2', 'b'],
        outline: [[1, 6.5], [5.5, 2], [3, 1.5]],
        alt: 'Three unripe fruit at (1, 6.5), (5.5, 2) and (3, 1.5) form a triangle around a ripe fruit at (3, 3.4). The line puts all four on the unripe side.',
      }),
    },
    {
      id: 'neuron-facts',
      type: 'multi',
      review: true,
      text: 'For the two-input **threshold neuron** in this lesson, assume at least one weight is nonzero. Which statements hold?',
      options: [
        { text: 'It multiplies each input by a weight, adds the results and adds a bias', correct: true },
        { text: 'On a graph of its two inputs, it says “yes” on one side of a straight line', correct: true },
        { text: 'An input with a weight of 0 has no effect on its answer', correct: true },
        { text: 'It compares a new case with the most similar example it has stored', why: 'A neuron stores no examples at all. It has its weights and its bias, nothing else.' },
        { text: 'A large enough bias can turn its straight border into a curve', why: 'Changing the bias adds the same amount to each score. That shifts the line without bending it.' },
      ],
      explain: 'A straight line marks score zero. Points above the threshold get “yes”. The sign of the score decides, so scaling all weights and bias by the same positive number keeps every decision.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A friend doubles both weights and the bias to make a neuron say “yes” more often. **Explain why that fails. What would you change instead?**',
      model: `
        Doubling everything doubles the score. A score of −2 becomes −4, a zero stays at zero and a 3 becomes 6. The yes-or-no answers stay the same.

        I could raise just the bias. Adding 3 to the bias takes the first score from −2 to 1, which changes the answer. I’d then check which other examples changed too.
      `,
    },
  ],
  recap: [
    'A **threshold neuron** multiplies each input by its weight, adds the products and adds a bias. Here the total must be above zero for “yes”.',
    'A weight measures how a one-unit increase changes the score, with the other inputs held fixed.',
    'With two inputs and at least one nonzero weight, the border is straight. The bias slides it.',
    'Other artificial neurons can give a range of outputs instead of a yes-or-no answer.',
  ],
  next: 'How could a machine adjust those numbers for itself?',
};
