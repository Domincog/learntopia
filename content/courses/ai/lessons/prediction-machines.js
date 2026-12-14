// How AI Learns · Lesson 1 · Prediction Machines
import { r } from '../../../kit.js';
import { BATTERY, deliveryLab } from '../helpers.js';

/** Three little worlds for "recipe" questions: a weight, a head start and an input, in sensible ranges. */
const SCENES = [
  {
    intro: 'A delivery app predicts how long an order will take from the distance',
    output: 'minutes', input: 'km', unit: 'min',
    w: [2, 5], b: [3, 9], x: [3, 12],
    ask: (x) => `for an order ${x} km away`,
    perUnit: 'Each extra kilometre adds', zero: 'An order from 0 km away would take', every: 'Every order takes',
  },
  {
    intro: 'A gardener predicts the height of a sunflower from its age',
    output: 'height', input: 'weeks', unit: 'cm',
    w: [4, 9], b: [2, 8], x: [3, 10],
    ask: (x) => `for a sunflower that is ${x} weeks old`,
    perUnit: 'Each extra week adds', zero: 'A sunflower aged 0 weeks would measure', every: 'Every sunflower measures',
  },
  {
    intro: 'A kiosk predicts how many ice-cream cones it will sell from the temperature',
    output: 'cones', input: 'degrees', unit: 'cones',
    w: [6, 12], b: [10, 30], x: [15, 30],
    ask: (x) => `for a day of ${x} °C`,
    perUnit: 'Each extra degree adds', zero: 'At 0 °C it would sell', every: 'Every day it sells',
  },
];

/**
 * The worked example for the average miss: three orders [km, minutes taken]. The model 3 × km + 5 predicts
 * 41, 47 and 53 minutes, so the misses are 3, 4 and 2. (The practice step only ever predicts 14 to 38 minutes.)
 */
const EXAMPLE_ORDERS = [[12, 44], [14, 43], [16, 55]];

const recipe = (s, w, b) => r`$$ \text{${s.output}} = \blue{${w}} \times \text{${s.input}} + \orange{${b}} $$`;

export default {
  id: 'prediction-machines',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'How long will it take?',
      text: `
        Suppose a delivery app has records for eight orders. Each dot shows one order. Distance increases from left to right and time increases from bottom to top.

        The dashed line marks a new order, **6 km** away. **How many minutes would you tell the customer?**
      `,
      figure: deliveryLab({
        line: false, probe: 6,
        alt: 'Orders in kilometres and minutes. 1 took 9, 2 took 10, 3 took 15, 4 took 17, 5 took 19, 7 took 27, 8 took 28 and 9 took 32. A dashed line marks 6 km.',
      }),
      min: 0, max: 40, step: 1, start: 0, answer: 23, tolerance: 3, unit: 'min',
      explain: `
        About **23 minutes** would fit the trend. A 5 km order took 19 minutes and a 7 km one took 27. Halfway between those times is 23.

        Could the app make estimates like that for any distance? Try giving it one number to adjust.
      `,
    },
    {
      id: 'one-knob',
      type: 'interact',
      graded: false,
      title: 'A recipe with one knob',
      text: r`
        Here is about the simplest recipe a machine could use:

        $$ \text{minutes} = \blue{w} \times \text{km} $$

        The number $w$ is a knob. The line shows what the recipe predicts for every distance.
        Each [red bar]{.red} shows how far one prediction misses the real time.

        **Turn the knob until the average miss, the typical length of the red bars, is as small as you can make it.**
      `,
      widget: deliveryLab({
        b: false,
        w: { min: 0, max: 6, step: 0.25, value: 1, label: 'knob $w$' },
        alt: 'The eight deliveries with the line minutes = w times km.',
      }),
      check: (s) => {
        if (s.w === 3.75) return true;
        if (s.error <= 2.65) return 'Close. Nudge the knob one notch and watch the readout: about 2.3 is possible.';
        return s.w < 3.75
          ? 'The line is too flat: it predicts far too few minutes for the long trips. Turn the knob up.'
          : 'The line is too steep: it predicts far too many minutes for the long trips. Turn the knob down.';
      },
      solution: { w: 3.75 },
      explain: r`
        Of the settings **on this slider**, $w = 3.75$ gives the smallest average miss, about 2.3 minutes.

        At 1 km the line predicts 3.75 minutes for a trip that took 9. At 8 km it predicts 30 minutes for a trip that took 28. Turning up the rate fixes some of the first miss but makes the second worse.
      `,
    },
    {
      id: 'two-knobs',
      type: 'interact',
      title: 'Add a second knob',
      text: r`
        Even a 1 km order takes a while: the food has to be packed and picked up first.
        So give the recipe a head start:

        $$ \text{minutes} = \blue{w} \times \text{km} + \orange{b} $$

        **Tune both knobs until the average miss is 1 minute or less.**
      `,
      widget: deliveryLab({
        w: { min: 0, max: 6, step: 0.25, value: 3.75, label: 'knob $w$' },
        b: { min: 0, max: 12, step: 1, value: 0, label: 'knob $b$' },
        alt: 'The eight deliveries with the line minutes = w times km plus b.',
      }),
      check: (s) => {
        if (s.error <= 1) return true;
        if (s.tilt > 0.3) return 'Too steep: the line climbs faster than the dots. Lower $w$ (and raise $b$ if the whole line then sits too low).';
        if (s.tilt < -0.3) return 'Too flat: the dots climb faster than the line. Raise $w$.';
        return s.over > 0
          ? 'The tilt is about right, but the whole line sits too high. Lower $b$.'
          : 'The tilt is about right, but the whole line sits too low. Raise $b$.';
      },
      solution: { w: 3, b: 5 },
      hints: [
        'Look at the short trips on the left: the line passes below them. Raising $b$ lifts the whole line.',
        'Once it is lifted, the line overshoots the long trips. Lower $w$ to tilt it back down.',
        'Try $w = 3$ and $b = 5$.',
      ],
      explain: r`
        With $w = 3$ and $b = 5$ the recipe reads: *5 minutes to get going, then 3 minutes for every kilometre*.
        At this setting the average miss is 0.75 minutes. Several settings meet the target, so your line may differ.

        It will never reach zero. Real deliveries hit red lights and slow lifts, and no line passes through every dot.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'What does the line store?',
      text: r`
        Our **model** turns one **input**, the distance, into a **prediction**, the travel time in minutes.

        $$ \text{minutes} = \blue{w} \times \text{km} + \orange{b} $$

        The two adjustable numbers are **parameters**.

        - The **weight** $w$ multiplies distance. Its unit is minutes per kilometre.
        - The **bias** $b$ is added once per order. Here it represents a starting time in minutes.
        - We measure **error** by comparing predictions with recorded times.

        :::key
        Once you know the line’s two numbers, you can make a prediction without looking up the original orders.
        :::
      `,
    },
    {
      id: 'example-use-recipe',
      type: 'info',
      title: 'Using the recipe',
      text: r`
        Take the delivery model with $\blue{w} = 3$ and $\orange{b} = 5$.

        :::example An order from 2 km away
        Put 2 in place of “km”. Multiply first, then add:

        $\blue{3} \times 2 + \orange{5} = 6 + 5 = 11$ minutes.
        :::

        Try changing just one number.

        - $\orange{b} = 5$ is the prediction for 0 km: the head start.
        - $\blue{w} = 3$ is what **each extra kilometre adds**. Going from 2 km to 3 km raises the prediction from 11 to 14 minutes.

        If packing takes 2 minutes longer for every order, change $b$ from 5 to 7. The times become 13 and 16. The three-minute gap stays the same.
      `,
      figure: deliveryLab({
        static: true, misses: false, probe: 2,
        w: { value: 3 }, b: { value: 5 },
        alt: 'The eight deliveries with the line minutes = 3 times km plus 5. A marker at 2 km sits on the line at 11 minutes.',
      }),
    },
    {
      id: 'use-recipe',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const s = rng.pick(SCENES);
        const w = rng.int(s.w[0], s.w[1]);
        const b = rng.int(s.b[0], s.b[1]);
        const x = rng.int(s.x[0], s.x[1]);
        const answer = w * x + b;
        return {
          text: `${s.intro}:\n\n${recipe(s, w, b)}\n\n**What does it predict ${s.ask(x)}?**`,
          answer,
          unit: s.unit,
          wrong: [
            [(w + b) * x, `Only the input is multiplied by the weight ${w}. Multiply first, then add ${b}.`],
            [w * x, `That is ${w} × ${x}. The recipe also adds ${b}.`],
            [w + x + b, `The weight *multiplies* the input: ${w} × ${x}, not ${w} + ${x}.`],
          ],
          hints: [`Put ${x} in place of “${s.input}”.`, r`$${w} \times ${x} = ${w * x}$. Now add ${b}.`],
          explain: r`$${w} \times ${x} + ${b} = ${w * x} + ${b} = ${answer}$. The model adds the starting value once, after multiplying by ${w}.`,
        };
      },
    },
    {
      id: 'read-weight',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const s = rng.pick(SCENES);
        const w = rng.int(s.w[0], s.w[1]);
        const b = rng.intExcept(s.b[0], s.b[1], [w]);
        return {
          text: `${s.intro}:\n\n${recipe(s, w, b)}\n\n**What does the weight ${w} tell you?**`,
          options: [
            { text: `${s.perUnit} ${w} ${s.unit} to the prediction`, correct: true },
            { text: `${s.zero} ${w} ${s.unit}`, why: `At an input of 0 the prediction equals the bias, ${b}.` },
            { text: `${s.every} ${w} ${s.unit}`, why: `The ${w} is multiplied by the input, so its effect grows as the input grows.` },
            { text: `The predictions are off by ${w} ${s.unit} on average`, why: 'A recipe says nothing about its own error. Error only shows up when you compare predictions with real examples.' },
          ],
          explain: `The weight ${w} multiplies the input, so every extra unit of input changes the prediction by ${w}. The bias, ${b}, is what is left when the input is 0.`,
        };
      },
    },
    {
      id: 'two-trips',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const x = rng.int(1, 4);
        const y = x + rng.int(2, 5);
        const w = rng.int(3, 5);
        const b = rng.int(3, 8);
        const change = rng.pick([-2, -1, 1, 2]);
        const fixed = rng.bool();
        const amount = Math.abs(change);
        const what = fixed ? 'per order' : 'per kilometre';
        const prompt = `${amount} ${change > 0 ? 'extra ' : ''}minute${amount === 1 ? '' : 's'}${change < 0 ? ' less' : ''} ${what}`;
        const newW = w + (fixed ? 0 : change);
        const newB = b + (fixed ? change : 0);
        return {
          text: `
            A courier predicts **${w} minutes per kilometre** plus **${b} minutes per order**. The courier adjusts the model to allow ${prompt}.

            Which number changes, and what are the two new predictions?
          `,
          template: `
            Change the [[${fixed ? 'weight|*bias' : '*weight|bias'}]].

            ${x} km now takes [[${newW * x + newB}]] minutes.

            ${y} km now takes [[${newW * y + newB}]] minutes.
          `,
          hints: ['Would the change add the same amount to both trips or would the distance matter?'],
          explain: `The ${fixed ? 'bias is added once per order' : 'weight is multiplied by each distance'}. With the change, the model gives ${newW} × ${x} + ${newB} = ${newW * x + newB} and ${newW} × ${y} + ${newB} = ${newW * y + newB} minutes.`,
        };
      },
    },
    {
      id: 'teach-error',
      type: 'info',
      title: 'One number for “how wrong?”',
      text: r`
        To compare models we need a measure of **error**. Here we use the **average miss**, also called the **mean absolute error**. It is the average length of the [red bars]{.red}.

        1. For each example, find the gap between predicted and actual. A miss is a distance: 3 too high and 3 too low both count as 3.
        2. Average the gaps: add them up, then divide by how many there are.

        :::example Three orders
        | Predicted | Actual | Miss |
        |----------:|-------:|-----:|
        | 41 min | 44 min | 3 |
        | 47 min | 43 min | 4 |
        | 53 min | 55 min | 2 |

        Average miss: $(3 + 4 + 2) \div 3 = 9 \div 3 = 3$ minutes.
        :::
      `,
      figure: {
        type: 'fit-line',
        static: true,
        points: EXAMPLE_ORDERS,
        x: [10, 18], y: [30, 60], xStep: 2, yStep: 10,
        xLabel: 'distance (km)', yLabel: 'minutes',
        names: { input: 'km', output: 'minutes' },
        unit: 'min',
        w: { value: 3 }, b: { value: 5 },
        alt: 'Three orders at 12, 14 and 16 km. The line predicts 41, 47 and 53 minutes; the real times were 44, 43 and 55. Red bars of length 3, 4 and 2 join each dot to the line.',
      },
    },
    {
      id: 'average-miss',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const avg = rng.int(2, 5);
        let misses;
        let guard = 0;
        do {
          const m1 = rng.int(0, 2 * avg);
          const m2 = rng.int(1, 2 * avg);
          misses = [m1, m2, 3 * avg - m1 - m2];
        } while ((misses[2] < 1 || misses[2] > 9 || misses[0] === misses[1]) && guard++ < 200);
        if (guard >= 200) misses = [avg - 1, avg + 2, avg - 1];
        const signs = rng.shuffle([1, -1, rng.sign()]);
        const predicted = misses.map(() => rng.int(14, 38));
        const actual = predicted.map((p, i) => p + signs[i] * misses[i]);
        const total = 3 * avg;
        const signedAvg = (signs[0] * misses[0] + signs[1] * misses[1] + signs[2] * misses[2]) / 3;
        const rows = predicted.map((p, i) => `| ${'ABC'[i]} | ${p} min | ${actual[i]} min |`).join('\n');
        return {
          text: `A delivery model made three predictions. Then the real times came in.\n\n| Order | Predicted | Actual |\n|:-----:|----------:|-------:|\n${rows}\n\n**What was its average miss?**`,
          answer: avg,
          unit: 'min',
          wrong: [
            [total, `That is the total of the three misses. Divide it by 3.`],
            [Math.abs(signedAvg), 'Too high by 3 and too low by 3 do not cancel out: both predictions missed by 3. Count every miss as a plain distance before you average.'],
            [signedAvg, 'A miss is a distance, so it is never negative. Count every miss as a plain distance before you average.'],
          ],
          hints: ['For each order, find the gap between predicted and actual. Ignore which one is bigger.', `The three misses are ${misses.join(', ')}. Add them up and divide by 3.`],
          explain: r`The misses are ${misses.join(', ')} minutes. Their average is $(${misses.join(' + ')}) \div 3 = ${total} \div 3 = ${avg}$ minutes. A late delivery and an early one both contribute to the average.`,
        };
      },
    },
    {
      id: 'teach-machine-learning',
      type: 'info',
      title: 'Who sets the numbers?',
      text: `
        A parking meter might follow **rules that a person wrote down**. One coin buys 30 minutes. The council sets the price.

        In **machine learning**, some part of the decision is **found from examples**. For the delivery estimate we chose the form of the line and a way to measure error. We fitted the weight and bias by comparing predictions with the eight trips. Software can automate that search.

        :::key
        One app can do both. The app may learn the travel time from past orders and still use a fixed rule to add a delivery fee.
        :::
      `,
    },
    {
      id: 'rules-or-examples',
      type: 'bucket',
      text: 'For each particular decision, did someone specify the rule directly or fit it to examples?',
      buckets: ['Rules written by a person', 'Learned from examples'],
      items: [
        { text: 'A thermostat switches on below the temperature you select', bucket: 0, why: 'You directly set the cutoff.' },
        { text: 'A thermostat predicts when to start heating from past warm-up times', bucket: 1, why: 'Its timing adapts to the record of earlier mornings.' },
        { text: 'A lift goes to the floor whose button you press', bucket: 0, why: 'The button specifies the exact floor.' },
        { text: 'A mail filter adjusts its scores after users label messages as junk', bucket: 1, why: 'The messages and labels supply examples to fit.' },
        { text: 'A mail filter blocks addresses on a list you entered', bucket: 0, why: 'A direct list check needs no training data.' },
        { text: 'A keyboard ranks suggestions by how often word pairs occurred in a collection of stories', bucket: 1, why: 'The ranking depends on patterns in example text.' },
        { text: 'The delivery model you just tuned', bucket: 1, why: 'You used past trips to set the weight and the bias.' },
      ],
      explain: 'The same task can be solved either way. Check where the rule or the numbers behind this particular decision came from.',
    },
    {
      id: 'downhill-data',
      type: 'interact',
      stretch: true,
      attempts: 6,
      title: 'Now the dots go down',
      text: `
        Different data: how much charge a phone has left after some hours of use.
        Same recipe, two knobs.

        **Tune the model until its average miss is 2.5 points or less.**
      `,
      widget: {
        type: 'fit-line',
        points: BATTERY,
        x: [0, 8], y: [0, 120], yStep: 20,
        xLabel: 'hours of use', yLabel: 'charge left (%)',
        names: { input: 'hours', output: 'charge' },
        unit: 'points',
        w: { min: -20, max: 10, step: 1, value: 5, label: 'knob $w$' },
        b: { min: 40, max: 120, step: 2, value: 60, label: 'knob $b$' },
        alt: 'Eight dots falling from 94 percent at half an hour to 13 percent at 7 hours, with an adjustable line.',
      },
      check: (s) => {
        if (s.error <= 2.5) return true;
        if (s.w >= 0) return 'Your line climbs, but the dots fall: more hours, less charge. What kind of $w$ makes a line slope downwards?';
        if (s.tilt > 0.7) return 'The line does not fall fast enough. Make $w$ more negative.';
        if (s.tilt < -0.7) return 'The line falls too fast. Bring $w$ back towards zero a little.';
        return s.over > 0 ? 'The slope is about right, but the whole line sits too high. Lower $b$.' : 'The slope is about right, but the whole line sits too low. Raise $b$.';
      },
      solution: { w: -12, b: 98 },
      hints: [
        'The charge goes down as the hours go up. A weight can be below zero.',
        'Where would the line start at 0 hours? Just under 100. That is $b$.',
        'Try $w = -12$ and $b = 98$.',
      ],
      explain: r`
        $w = -12$ and $b = 98$: the phone starts nearly full and loses about 12 points an hour.

        **A negative weight means: more of this input, less of the output.**
      `,
    },
    {
      id: 'teach-far-from-examples',
      type: 'info',
      title: 'When the line runs past the data',
      text: r`
        The battery examples run from half an hour to 7 hours of use. Try the model with $w = -12$ and $b = 98$ at **12 hours**.

        $$ -12 \times 12 + 98 = -46 $$

        Minus 46 points of charge is impossible. By then the phone would have run out. The line keeps going because its formula has no lower limit.

        :::key
        Using a pattern beyond the range of the examples is called **extrapolation**. Check that the pattern still makes sense there and look for new data in that range.
        :::
      `,
      figure: {
        type: 'fit-line',
        static: true, misses: false, probe: 12,
        points: BATTERY,
        x: [0, 14], y: [-60, 120], xStep: 2, yStep: 20,
        xLabel: 'hours of use', yLabel: 'charge left (%)',
        names: { input: 'hours', output: 'charge' },
        unit: 'points',
        w: { value: -12, step: 1 }, b: { value: 98 },
        alt: 'The eight battery readings, all between half an hour and 7 hours, with the line charge = −12 times hours plus 98. The line carries on below zero: at 12 hours it reads −46 points.',
      },
    },
    {
      id: 'far-from-examples',
      type: 'choice',
      text: `
        The model that adds 3 minutes per kilometre to a 5-minute start predicts **185 minutes for 60 km**. The eight trips used to fit it went from 1 to 9 km.

        **Which check would give the best evidence about this new use?**
      `,
      options: [
        { text: 'Compare its predictions with actual trips near 60 km', correct: true },
        { text: 'Measure the average miss again on the original eight trips', why: 'Those trips are all short. A good fit there leaves the long-distance question open.' },
        { text: 'Try more rates until all the short trips fit within a minute', why: 'A closer fit on the original trips gives no new evidence about long trips.' },
        { text: 'Ask for 59 and 61 km and check that the times are close', why: 'The line guarantees smooth changes. Compare its answers with observed times to check accuracy.' },
      ],
      explain: 'The estimate of 185 minutes sounds more plausible than minus 46 points of charge. It is still an extrapolation. Motorways might change the minutes per kilometre. Test the existing formula on new long trips before promising customers a time.',
    },
    {
      id: 'vocabulary',
      type: 'match',
      review: true,
      text: 'Match each word with what it means for a model.',
      pairs: [
        ['Input (feature)', 'What the model is told'],
        ['Prediction (output)', 'What the model answers'],
        ['Weight', 'The number that multiplies an input'],
        ['Bias', 'The number added once to the total'],
        ['Error', 'How far predictions miss real examples'],
      ],
      explain: 'With a weight of 3 and bias of 5, a 2 km order gives a prediction of 11 minutes. If it takes 13, the absolute error is 2 minutes.',
    },
  ],
  recap: [
    'This **model** predicts time from distance. The **weight** sets the rate per kilometre and the **bias** adds time once per order.',
    'The mean absolute error averages the distances between predictions and actual results.',
    'During training, the model’s parameters are adjusted using examples. Test its predictions on new examples too.',
    'An estimate beyond the range of the data is an extrapolation. Check it against real cases in that range.',
  ],
  next: 'How could the same arithmetic answer a yes-or-no question about a piece of fruit?',
};
