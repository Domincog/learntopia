// How AI Learns · Lesson 3 · How Gradient Descent Works
import { r, num } from '../../../kit.js';
import { deliveryLab } from '../helpers.js';

/** A tidy one-weight error valley: lowest at weight 4. */
const valley = (extra = {}) => ({
  type: 'descent-lab',
  curve: '(w - 4)^2',
  x: [0, 8], y: [0, 16], yStep: 4,
  start: 1.5,
  ...extra,
});

/** A bumpy landscape: a shallow valley on the left, a hump, and a deeper valley on the right. */
const TWO_VALLEYS = {
  type: 'descent-lab',
  curve: '0.1(w - 1.5)^2 (w - 6)^2 + 0.3(6 - w) + 0.8',
  x: [0, 7.5], y: [0, 11], yStep: 2,
};

export default {
  id: 'learning-by-descent',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Which prediction would you prefer?',
      text: `
        Two delivery models make predictions for the same four orders. The numbers below are how far each prediction missed, in minutes.

        - A missed by 2, 2, 2 and 2.
        - B missed by 0, 0, 0 and 6.

        **Which has the smaller average miss?**
      `,
      options: [
        { text: 'A' },
        { text: 'B', correct: true },
        { text: 'The averages are equal' },
      ],
      explain: `
        A misses by 8 minutes in total, or 2 per order. B misses by 6 in total, or 1.5 per order. B wins on average miss.

        But what if a single large delay is especially costly? We can give larger misses more weight.
      `,
    },
    {
      id: 'trace-the-valley',
      type: 'interact',
      graded: false,
      title: 'A different way to measure error',
      text: `
        For **mean squared error**, square every miss, add the squares and divide by the number of orders. A miss of 2 contributes 4. A miss of 6 contributes 36.

        For the four orders, A scores (4 + 4 + 4 + 4) ÷ 4 = **4**. B scores (0 + 0 + 0 + 36) ÷ 4 = **9**. Now A has the lower error.

        Go back to the eight deliveries and the model with one weight. **Try at least eight settings, including the lowest, the highest and the one with the smallest error.** Watch the dots on the lower chart.
      `,
      widget: deliveryLab({
        b: false,
        w: { min: 2.5, max: 5, step: 0.25, value: 2.5, label: 'knob $w$' },
        error: 'squared', chart: 'valley',
        alt: 'The delivery data with a one-knob line, and below it a chart of the error for every knob setting tried.',
      }),
      check: (s) => {
        if (!s.visited.includes(2.5) || !s.visited.includes(5)) return 'Try the left and right ends of the slider to see the full range.';
        if (s.visited.length < 8) return `You have tried ${s.visited.length} settings. Try at least eight different ones.`;
        return s.visited.includes(3.75) || 'Try every notch between 3.5 and 4. Look for the lowest dot.';
      },
      solution: { w: 3.75, visited: [2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5] },
      explain: `
        Among the settings on the slider, **3.75** gives the lowest mean squared error, about 7.45 square minutes. At 3.5 the error is about 9.66. At 4 it’s about 9.13.

        The low part of the plot looks like a valley. One way to find it is to follow the slope of the error.
      `,
    },
    {
      id: 'compare-errors',
      keyboard: 'full',
      type: 'fill',
      review: true,
      gen: (rng) => {
        // Even spikes, so that spike² ÷ 4 is whole. The one-miss model wins both measures in the first row,
        // only the average miss in the second and neither in the third.
        const [steady, spike] = rng.pick([
          [4, 6], [6, 10], [8, 12],
          [5, 12], [4, 10], [4, 12], [3, 8], [6, 14], [8, 20],
          [2, 10], [3, 14], [4, 20],
        ]);
        const equalFirst = rng.bool();
        const a = Array(4).fill(steady);
        const b = rng.shuffle([spike, 0, 0, 0]);
        const [first, second] = equalFirst ? [a, b] : [b, a];
        const winner = (equalWins) => equalFirst === equalWins ? '[[*A|B]]' : '[[A|*B]]';
        return {
          text: `
            Two couriers compare their models on the same four orders. These are the **absolute misses** in minutes.

            - A: ${first.join(', ')}
            - B: ${second.join(', ')}

            Work out the mean squared error for the model with **one nonzero miss**, then choose the better model by each measure.
          `,
          template: `
            Mean squared error [[${spike ** 2 / 4}]]

            Smaller average miss ${winner(steady < spike / 4)}

            Smaller mean squared error ${winner(steady ** 2 < spike ** 2 / 4)}
          `,
          hints: ['Both averages use all four orders. For mean squared error, square each miss before averaging.'],
          explain: `The model with one miss averages ${spike} ÷ 4 = ${spike / 4} minutes. Its mean squared error is ${spike} × ${spike} ÷ 4 = ${spike ** 2 / 4}. The steady model averages ${steady} minutes and has mean squared error ${steady ** 2}. Squaring makes a single large miss count more.`,
        };
      },
    },
    {
      id: 'walk-down',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Walk downhill',
      text: `
        Here is the error valley of some model with a single weight. The ball marks the weight it has now.

        The [purple line]{.violet} shows the slope under the ball. The [dashed circle]{.green} shows where one step will take it.

        **Press “Take a step” until the ball comes to rest at the bottom.** Keep an eye on the size of the steps.
      `,
      widget: valley({ rate: 0.25, alt: 'A ball on the left slope of a U-shaped error curve.' }),
      check: (s) => s.settled || 'The ball is still on the slope. Keep stepping.',
      solution: { steps: 6 },
      explain: `
        The first step moved the weight from 1.5 to 2.75. The next moved it to about 3.38. With this rate the steps shrink as the slope flattens.

        The lab stops close to the bottom, when the slope is within 0.1 of zero and the curve bends upwards. The exact minimum of this example is at 4.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Gradient descent',
      text: r`
        In **gradient descent**, we change a parameter in the direction that reduces the error for a sufficiently small step. With one weight the gradient is just the slope of the error curve.

        $$ \begin{aligned} & \text{new weight} = \text{old weight} \\ & \quad - \green{\text{learning rate}} \times \violet{\text{slope}} \end{aligned} $$

        - A **positive slope** means a small move to the right raises the error. Subtracting a positive number moves left.
        - A **negative slope** means a small move to the right lowers the error. Subtracting a negative number moves right.

        The learning rate controls how far to move. A large step can land beyond the low point.
      `,
    },
    {
      id: 'example-one-step',
      type: 'info',
      title: 'One step, worked out',
      text: r`
        :::example The ball’s first step
        The weight is 1.5. The slope there is −5. The learning rate is 0.25.

        $1.5 - 0.25 \times (-5) = 1.5 + 1.25 = 2.75$

        Taking away a negative number adds. The weight goes **up**: to the right, which is downhill here.
        :::

        On the far side of the valley the slope is positive. At a weight of 6 it is +4:

        $6 - 0.25 \times 4 = 6 - 1 = 5$

        The weight goes **down**: to the left, and downhill again.

        Press “Take a step” and compare the line under the chart with the first sum.
      `,
      figure: valley({ rate: 0.25, alt: 'The valley again, with the ball at its starting weight of 1.5 on the left slope. The rule under the chart reads: next weight = 1.5 − 0.25 × (−5) = 2.75.' }),
    },
    {
      id: 'one-step',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const rate = rng.pick([0.1, 0.2, 0.5]);
        const slope = rng.pick([-8, -6, -4, -2, 2, 4, 6, 8]);
        const w = rng.int(2, 9);
        const answer = Math.round((w - rate * slope) * 100) / 100;
        const step = Math.round(rate * Math.abs(slope) * 100) / 100;
        const shown = `${slope < 0 ? '−' : ''}${Math.abs(slope)}`;
        return {
          text: r`
            A weight is at **${w}**. The slope of the error there is **${shown}**. The learning rate is **${rate}**.

            **Where is the weight after one step of gradient descent?**
          `,
          answer,
          tolerance: 0.001,
          wrong: [
            [Math.round((w + rate * slope) * 100) / 100, `That points *uphill* at the starting weight. The slope is ${slope > 0 ? 'positive, so the weight must go down' : 'negative, so the weight must go up'}: subtract learning rate × slope.`],
            [w - slope, `You took away the whole slope. Scale it by the learning rate first: ${rate} × ${shown}.`],
            [Math.round(rate * slope * 100) / 100, 'You found the product of the rate and the slope. Subtract that product from the old weight.'],
          ].filter(([value]) => value !== answer),
          hints: [
            r`Subtract the learning rate times the slope from the old weight. Here the product is $${rate} \times (${num(slope)})$.`,
            `The slope is ${slope > 0 ? 'positive (uphill to the right), so the weight moves left: it gets smaller' : 'negative (downhill to the right), so the weight moves right: it gets bigger'}.`,
          ],
          explain: r`$${w} - ${rate} \times (${num(slope)}) = ${w} ${slope > 0 ? '-' : '+'} ${step} = ${answer}$. The weight moves ${slope > 0 ? 'down' : 'up'}, in the direction suggested by the slope. Check the new error to see whether the step was small enough.`,
        };
      },
    },
    {
      id: 'bigger-rate',
      type: 'choice',
      mode: 'predict',
      text: `
        The curve is centred at 4. The first step starts at 1.5, where the slope is −5. A learning rate of 0.25 took us to 2.75.

        **If we use a rate of 1 instead, where does the first step land?**
      `,
      figure: valley({ rate: 0.25, static: true, preview: false, rule: false, alt: 'The same valley with the ball back at its starting point on the left slope.' }),
      options: [
        { text: 'At 6.5, with the same error as at 1.5', correct: true },
        { text: 'At 4, with the smallest possible error' },
        { text: 'At 2.75, because the slope is unchanged' },
        { text: 'At −3.5, farther up the original slope' },
      ],
      explain: `
        1.5 − 1 × (−5) = 6.5. That’s 2.5 units to the right of 4. The two positions have the same height.

        At 6.5 the slope is +5. The next step goes straight back to 1.5. With this rate the model keeps moving without improving.
      `,
    },
    {
      id: 'choose-rate',
      type: 'interact',
      attempts: 8,
      title: 'Find a good learning rate',
      text: `
        Find a **single learning rate** that brings the ball to rest in **four steps or fewer**. The dashed circle previews the next step.

        Changing the slider starts a new trial from 1.5. Compare a small step with a large one before you settle on a rate.
      `,
      widget: valley({ restartOnRate: true, rate: { min: 0.05, max: 1.1, step: 0.05, value: 0.05 }, alt: 'The valley with a slider for the learning rate.' }),
      check: (s) => {
        if (s.settled && s.steps <= 4) return true;
        if (s.escaped) return 'That rate is too large: every bounce lands higher than the last, until the ball flies off the chart. Go back to the start and lower the rate.';
        if (s.settled) return `It came to rest, but it took ${s.steps} steps. Go back to the start and try a ${s.crossings > 0 ? 'smaller' : 'larger'} rate.`;
        if (s.steps === 0) return 'Choose a rate, then press “Take a step”.';
        if (s.steps < 4) return 'Compare the new height with the last one. You can keep stepping until you reach four steps.';
        if (s.crossings > 0) return 'Four steps and still crossing the bottom. Try a smaller rate.';
        return 'Four steps and still short of the bottom. This rate is too small for the target. Try a larger rate.';
      },
      solution: { rate: 0.5, steps: 1 },
      hints: [
        'With the smallest rate the ball crawls. With the largest it overshoots and bounces ever higher.',
        'Somewhere in between, a single step lands close to the bottom. Watch the dashed circle as you move the slider.',
        'A rate of 0.5 lands exactly on the bottom of this valley.',
      ],
      explain: `
        At 0.5 the first step goes from 1.5 to 4. Nearby rates can also meet the four-step target.

        At 0.6 the first step lands at 4.5. It crosses the bottom but ends closer to 4. A crossing alone doesn’t tell you whether the error went up.
      `,
    },
    {
      id: 'teach-learning-rate',
      type: 'info',
      title: 'Is the error shrinking?',
      text: `
        The height of the ball is the model’s error. Here the error is the square of the gap between the weight and 4. Compare three rates from the same starting weight.

        | Rate | First three weights | Error |
        |---|---|---|
        | 0.1 | 1.5 → 2 → 2.4 | Falls |
        | 0.6 | 1.5 → 4.5 → 3.9 | Falls faster |
        | 1 | 1.5 → 6.5 → 1.5 | Stays at 6.25 |

        At 0.6 the gaps are 2.5, 0.5 and 0.1. Even though each step crosses 4, each landing is closer.

        The picture shows a rate of 1.05. The gap **grows**. A smaller rate would help here. A different curve may need a different rate.
      `,
      figure: valley({
        rate: 1.05, steps: 4, static: true,
        alt: 'The valley with a learning rate of 1.05. The trail of the ball leaps from one slope to the other four times, each landing higher than the one before.',
      }),
    },
    {
      id: 'rate-symptoms',
      type: 'bucket',
      review: true,
      text: `
        The error is the square of the distance from 4. Each card shows a weight at the start and after two steps.

        **Classify each run.** Check the distance at each landing. Crossing 4 means moving from one side of 4 to the other.
      `,
      buckets: ['Closer, same side', 'Closer, crossing 4', 'No improvement'],
      items: [
        { text: '2 → 3 → 3.5', bucket: 0, why: 'All three weights are below 4. The gaps halve from 2 to 1 to 0.5.' },
        { text: '8 → 6 → 5', bucket: 0, why: 'All three weights exceed 4. The gaps halve from 4 to 2 to 1.' },
        { text: '2 → 5 → 3.5', bucket: 1, why: 'The gaps halve from 2 to 1 to 0.5. The weights switch sides.' },
        { text: '8 → 2 → 5', bucket: 1, why: 'The gaps halve from 4 to 2 to 1. The weights switch sides.' },
        { text: '6 → 2 → 6', bucket: 2, why: 'Each gap is 2 and each squared error is 4.' },
        { text: '3 → 6 → 0', bucket: 2, why: 'The gaps grow from 1 to 2 to 4, so the error grows too.' },
      ],
      explain: 'From 2 to 5 to 3.5, the gaps halve each time, even though the weight crosses 4 twice. From 6 to 2 to 6 the gap stays at 2. The second model keeps moving without reducing its error.',
    },
    {
      id: 'train-the-line',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Fit a weight and a bias',
      text: `
        For the eight orders, the delivery model predicts minutes from distance in kilometres. Its weight (minutes per km) and bias (minutes at zero km) both start at 0.

        **Train until the mean squared error is below 1.** Watch how much the error falls in the first ten steps. What happens in the next ten?
      `,
      widget: deliveryLab({
        w: { value: 0 }, b: { value: 0 },
        error: 'squared', chart: 'history', train: { rate: 0.1, burst: 10 },
        alt: 'The delivery data with a line that starts flat at zero, and a chart of the error after each training step.',
      }),
      check: (s) => {
        if (s.error < 1) return true;
        return s.steps === 0 ? 'Press “Take 1 step” a few times and watch the line.' : `The error is ${s.error} after ${s.steps} steps. Keep training.`;
      },
      solution: { steps: 30 },
      explain: `
        After enough steps the line settles near 2.93 minutes per kilometre plus 5.33 minutes. Your hand fit of 3 and 5 was close. The first few steps cut the error much more than later steps.

        Behind the scenes the lab rescales the distances so that one learning rate suits both the weight and the bias. Then it converts the line back to kilometres.
      `,
    },
    {
      id: 'teach-training',
      type: 'info',
      title: 'What one step does',
      text: `
        Changing the model to fit examples is **training**. The eight deliveries it learns from are the **training data**.

        1. **Predict.** Use the current line to estimate each delivery time.
        2. **Measure.** Subtract the actual times, square the differences and average them.
        3. **Find the slopes.** How would that average change if we varied just the weight? Just the bias?
        4. **Update.** Use both slopes from the same line to change both parameters.

        Repeat from the new line. The error here describes orders we already know. To judge tomorrow’s predictions we need deliveries that played no part in choosing the line.
      `,
    },
    {
      id: 'training-loop',
      type: 'order',
      review: true,
      title: 'The training loop',
      text: 'Put one gradient descent update in order for a line fitted to past electricity bills. Start with a line and a table of monthly readings and bills.',
      items: [
        'Estimate the bill for each reading using the current line',
        'Combine the differences from the real bills into one error measure',
        'Find the slopes of that error with respect to weight and bias',
        'Subtract the learning rate times each slope from its parameter',
        'Use the updated line to begin the next round',
      ],
      labels: ['First', 'Last'],
      explain: `
        Make predictions before measuring their errors. Take both slopes at the current settings, then change the line.

        Here we used the whole table. With millions of bills, we could estimate the slopes using a small random sample at each step. With that shortcut the error on the whole table may sometimes rise.
      `,
    },
    {
      id: 'two-valleys',
      type: 'interact',
      stretch: true,
      attempts: 8,
      title: 'Where you start matters',
      text: `
        This error curve has two valleys. Press “Roll” to take a series of downhill steps.

        **Find a starting point that leads to the deeper valley.** To change the starting point, drag the ball or use the arrow keys while it has focus.
      `,
      widget: {
        ...TWO_VALLEYS,
        start: 0.5, rate: 0.1, drag: true, snap: 0.25, roll: true,
        alt: 'An error curve with a shallow valley on the left, a hump in the middle and a deeper valley on the right.',
      },
      check: (s) => {
        if (s.settled && s.deepest) return true;
        if (s.settled) return 'The ball has come to rest, but look to the right: there is a deeper valley. Try starting the ball on the other side of the hump.';
        if (s.escaped) return 'The ball left the chart. Go back to the start.';
        return 'Press “Roll” and let the ball come to rest.';
      },
      solution: { start: 4.5, steps: 20 },
      hints: [
        'From the left, the ball rolls into the first dip and stays there: the slope is zero, so the steps stop.',
        'Which way does the ground slope just to the right of the hump? Start the ball there.',
      ],
      explain: 'With this rate, a start at 0.5 leads to the shallow valley. A start at 4.5 leads to the lower one. In each case the steps shrink near the valley floor.',
    },
    {
      id: 'teach-low-point',
      type: 'info',
      title: 'Two different stopping points',
      text: `
        From the left, the ball stops near a weight of 1.58. Moving a little in either direction would raise the error. That makes the bottom of this valley a **local minimum**.

        There’s a better weight near 6.07. The slope at 1.58 gives no clue where to look for it.

        Where gradient descent ends up depends on where it starts and how large its steps are. It can settle at a local minimum or, as we saw with a rate of 1, fail to settle at all.
      `,
      figure: {
        ...TWO_VALLEYS,
        start: 0.5, rate: 0.1, steps: 40, static: true,
        alt: 'The landscape with two valleys. The ball started on the far left and has come to rest in the shallow left-hand valley. The deeper valley lies to the right, beyond a hump.',
      },
    },
    {
      id: 'descent-facts',
      type: 'multi',
      review: true,
      text: 'A team fits a line with ordinary gradient descent. Which statements about its updates are true?',
      options: [
        { text: 'The team needs a table of errors for every possible line.', why: 'A slope at the current line is enough to calculate the update.' },
        { text: 'A flat slope for the bias leaves the bias unchanged that step.', correct: true },
        { text: 'Increasing the learning rate guarantees a faster fall in error.', why: 'At rate 1 on the earlier curve, the weight kept moving and the error stayed the same.' },
        { text: 'The same rate can move two parameters by different amounts.', correct: true },
        { text: 'After one crossing of the best weight the rate must be cut.', why: 'Compare errors. The weight can cross the minimum and still land closer.' },
      ],
      explain: 'Each parameter changes by the learning rate times its own slope, in the opposite direction. For slopes of 0 and 3 at rate 0.1, one parameter stays put and the other decreases by 0.3.',
    },
  ],
  recap: [
    'A single large miss counts more under **mean squared error** than under average absolute error.',
    '**Gradient descent** subtracts the learning rate times each slope from its parameter.',
    'A step can cross the minimum and still reduce the error. Compare where it lands.',
    'The starting point can affect which minimum a run reaches. Fitting the training data tells us little about untried cases on its own.',
  ],
  next: 'Next: what a single neuron cannot do, and how layers of neurons can.',
};
