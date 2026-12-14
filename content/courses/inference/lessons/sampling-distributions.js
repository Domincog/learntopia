// Statistical Inference · Lesson 1 · The Dance of the Sample Mean
import { r, num, round } from '../../../kit.js';
import { thousands, unitFor } from '../helpers.js';

/** The city of commuters: journeys of 0 to 80 minutes. As a bell it has mean 40 and SD 10. */
const city = (extra) => ({
  type: 'sample-means', x: [0, 80], unit: 'min', xLabel: 'commute (minutes)', dataLabel: 'Individual commutes', noun: 'commuters', ...extra,
});

/**
 * The depot of the two worked examples: parcels of 416 to 584 g. As a bell it has mean 500 and SD 21,
 * and the examples take samples of 49: a sample size (and a factor of 36) that no generated step can produce.
 */
const parcels = (extra) => ({
  type: 'sample-means', x: [416, 584], unit: 'g', xLabel: 'weight (g)', dataLabel: 'Individual parcels', noun: 'parcels', n: 49, start: 2000, static: true, ...extra,
});

const SE_SCENES = [
  { many: 'bags of rice', act: 'is weighed', each: 'Individual bags vary in weight', of: 'weight', unit: 'g', sds: [12, 18, 24, 30, 36, 60] },
  { many: 'commuters', act: 'is asked how long the journey to work takes', each: 'Individual journey times vary', of: 'journey time', unit: 'minutes', sds: [6, 9, 12, 15, 18] },
  { many: 'batteries', act: 'is run until every battery is flat', each: 'Individual lifetimes vary', of: 'lifetime', unit: 'hours', sds: [12, 20, 24, 30, 40] },
  { many: 'students', act: 'sits a test', each: 'Individual marks vary', of: 'mark', unit: 'marks', sds: [8, 10, 12, 15, 20] },
];

const BAND_SCENES = [
  { what: 'The chocolate bars from one factory', verb: 'have', unit: 'g', m: 100, sd: 4, roots: [2, 4, 8, 10], sample: 'bars' },
  { what: 'The marks in a national exam', verb: 'have', unit: 'marks', m: 60, sd: 12, roots: [3, 4, 6, 12], sample: 'candidates' },
  { what: 'Journeys to work in a large city', verb: 'have', unit: 'minutes', m: 40, sd: 10, roots: [5, 10, 20], sample: 'commuters' },
  { what: 'The lifetimes of one brand of battery', verb: 'have', unit: 'hours', m: 50, sd: 6, roots: [3, 6, 12], sample: 'batteries' },
];

const CITY_NAMES = { skew: 'skewed', twin: 'two-hump' };

export default {
  id: 'sampling-distributions',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two researchers, one city',
      text: `
        In a city with two million commuters, journeys average **40 minutes** with a standard deviation of **10 minutes**. The times are roughly bell-shaped.

        Two researchers each take a fresh random sample of **16 commuters** and calculate their own sample mean. **Roughly how far apart would you usually expect those means to be?**
      `,
      shuffle: false,
      columns: 1,
      options: [
        { text: 'Exactly equal: both samples come from the same city' },
        { text: 'A few minutes apart', correct: true },
        { text: 'About 10 minutes apart, like two individual commuters' },
        { text: 'Anything from 0 to 80 minutes: it is pure luck' },
      ],
      explain: `
        Usually just a few minutes. The two researchers could even get the same mean from different journeys.

        In [the polling lesson](#/learn/statistics/sampling), different samples gave different percentages. Now watch what happens to an average.
      `,
    },
    {
      id: 'draw-samples',
      type: 'interact',
      graded: false,
      title: 'One sample, one average',
      text: `
        The upper panel models individual commute times. **Draw 1** picks 16 times independently, shows them in orange and adds **one** average to the lower panel.

        Draw at least 10 samples. Watch how far that average moves compared with the 16 journeys.
      `,
      widget: city({ n: 16, buttons: [1, 10], alt: 'Individual commute times from 0 to 80 minutes above. Below, add one average for every group of 16 trips.' }),
      check: (s) => s.count >= 10 || `You have drawn ${s.count} so far. Keep going until you have at least 10.`,
      solution: { count: 10 },
      explain: `
        A long journey can be balanced by a short one. An average near 40 could come from very different combinations of trips.

        The change in the average from one sample to the next is **sampling variation**.
      `,
    },
    {
      id: 'pile-up',
      type: 'interact',
      graded: false,
      title: 'Now thousands of samples',
      text: `
        Ten averages are a handful. To see the pattern you need many more.

        **Draw at least 2,000 samples.** Compare the pile with the population above it: where is its centre, how wide is it, and what shape does it have?
      `,
      widget: city({ n: 16, start: 10, buttons: [10, 1000], alt: 'Individual commute times above and averages of groups of 16 below.' }),
      check: (s) => s.count >= 2000 || `${thousands(s.count)} samples so far. Press "Draw 1,000" until you have at least 2,000.`,
      solution: { count: 2000 },
      explain: `
        Look for a narrower bell centred near 40 minutes. Individual trips can easily take 30 or 50 minutes. Nearly every average of 16 lies between 33 and 47.

        The extra draws show the pattern more clearly. Each average still comes from just 16 people.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'The sampling distribution',
      text: `
        Imagine all the possible samples of a fixed size. The **sampling distribution** tells us which averages they give and how often each occurs. The lower panel estimates that pattern from the samples you drew.

        :::example
        A bus trip takes either 10 or 30 minutes, each equally likely. Pick two trips independently. There are four equally likely pairs.

        - 10 then 10 gives an average of 10.
        - 10 then 30, or 30 then 10, gives 20.
        - 30 then 30 gives 30.

        Half the pairs average 20 minutes, even though **no single trip takes 20**.
        :::
      `,
    },
    {
      id: 'pairs',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const a = rng.pick([12, 15, 18, 20, 25]);
        const b = a + 2 * rng.pick([4, 5, 8, 10, 12]);
        const m = (a + b) / 2;
        const [event, count, reason] = rng.pick([
          [`exactly ${m}`, 2, 'Only the two mixed pairs qualify.'],
          [`less than ${m}`, 1, 'Only two short trips give a lower average.'],
          [`more than ${m}`, 1, 'Only two long trips give a higher average.'],
          [`at least ${m}`, 3, 'Both mixed pairs and the two long trips qualify.'],
          [`at most ${m}`, 3, 'Both mixed pairs and the two short trips qualify.'],
        ]);
        return {
          text: `Each journey takes either ${a} or ${b} minutes, equally likely. Two journeys are independent. Write the pairs in order, keeping short–long and long–short separate.\n\nWhat is the chance the **average journey time** is ${event} minutes?`,
          template: `Number of possible ordered pairs: [[4]].\n\nNumber that qualify: [[${count}]].\n\nChance: [[${count * 25}]]%.`,
          hints: [`Start with ${a} and list both ways the second trip can go. Now do the same starting with ${b}.`, 'Divide the count that qualifies by the total count, then multiply by 100.'],
          explain: `The four possible pairs give averages of ${a}, ${m}, ${m} and ${b} minutes. ${reason} That gives ${count} in 4, or **${count * 25}%**.`,
        };
      },
    },
    {
      id: 'two-spreads',
      type: 'fill',
      keyboard: 'full',
      title: 'Two different spreads',
      text: `
        Back in the city, both panels centre on 40 minutes. Individual journeys have a standard deviation of 10 minutes. Averages of 16 have a standard deviation of 2.5 minutes.

        For either bell, about 95% of the values lie within 2 standard deviations of the centre. **Find the upper end of each band.** Then decide where 46 minutes would fall outside it.
      `,
      figure: city({ n: 16, start: 2000, spreads: 'exact', static: true, alt: 'The population of commutes with a bracket of 10 minutes either side of 40, and under it the pile of 2,000 sample averages with a bracket of only 2.5 minutes either side.' }),
      template: `
        Individual trips [[60]] minutes

        Averages of 16 [[45]] minutes

        46 is outside [[the individual band only|*the averages band only|both bands|neither band]]
      `,
      hints: ['Start at 40 and move up twice the spread for that panel.'],
      explain: r`
        For one trip, 46 is within the 20 to 60 minute band. For an average of 16, the band runs from 35 to 45.

        The difference is 6 minutes either way. That’s only 0.6 standard deviations for an individual journey but $6 \div 2.5 = 2.4$ for an average of 16.
      `,
    },
    {
      id: 'size-explore',
      type: 'interact',
      graded: false,
      title: 'Bigger samples',
      text: `
        What happens to the pile when each sample is bigger? The violet number is the standard deviation of the averages in the pile.

        **Draw at least 1,000 samples with each sample size: 4, 16 and 64.** Compare the three violet numbers.
      `,
      widget: city({ sizes: [4, 16, 64], n: 4, spreads: true, buttons: [10, 1000], alt: 'The population of commutes and the pile of sample averages, with buttons for sample sizes 4, 16 and 64.' }),
      check: (s) => {
        for (const size of [4, 16, 64]) {
          const have = s.counts.bell[size];
          if (have < 1000) return `You have ${thousands(have)} ${have === 1 ? 'sample' : 'samples'} of size ${size}. Choose sample size ${size} and draw at least 1,000.`;
        }
        return true;
      },
      solution: { counts: { bell: { 4: 1000, 16: 1000, 64: 1000 } }, n: 64 },
      hints: ['Pick a sample size, press "Draw 1,000", and read the violet number. Then do the same for the other two sizes.'],
      explain: `
        The standard deviation of the averages comes out near **5**, then **2.5**, then **1.25** minutes. Each time the sample is **four times** as large, the spread of the averages **halves**.

        The blue number never moved. People are as varied as ever: only the *average* has become steadier.
      `,
    },
    {
      id: 'formula',
      type: 'info',
      title: 'The standard error',
      text: r`
        The standard deviation of the averages has a name of its own: the **standard error** (SE). You have just measured it three times.

        | Sample size $n$ | 4 | 16 | 64 |
        |---|:---:|:---:|:---:|
        | Standard error | 5 | 2.5 | 1.25 |

        Each one is the population SD, 10, divided by $\sqrt{n}$:

        $$ \text{SE} = \frac{\text{SD}}{\sqrt{n}} $$

        This formula assumes independent observations with the same distribution. If we take a small random sample from a very large city, that’s a good approximation. When the population SD is unknown, the sample SD gives an estimate.

        Why the square root? For independent trips, squared spreads add. Four trips give a total time with SD $\sqrt{4 \times 10^2} = 20$ minutes. Divide the total by four to get the average. Its SD is $20 \div 4 = 5$ minutes.
      `,
    },
    {
      id: 'example-se',
      type: 'info',
      title: 'Worked example: a standard error',
      text: r`
        :::example
        **49 parcels** are weighed. Individual parcels vary in weight with an SD of **21 g**.

        1. Take the square root of the sample size: $\sqrt{49} = 7$.
        2. Divide the SD by it: $\text{SE} = 21 \div 7 = 3$ g.

        Next time, **36 times** as many parcels are weighed. No need to start again: 36 times the sample divides the standard error by $\sqrt{36} = 6$, so it becomes $3 \div 6 = 0.5$ g.
        :::

        A single parcel is typically about 21 g from the mean. The *average* of 49 parcels is typically only about 3 g from the true mean: that is what a standard error tells you.
      `,
      figure: parcels({ spreads: 'exact', caption: 'Blue: single parcels. Violet: averages of 49 parcels. The SD of the averages is the standard error.', alt: 'A bell-shaped population of parcel weights with a bracket of 21 grams either side of 500, and under it the far narrower pile of 2,000 averages of 49 parcels, with a bracket of 3 grams either side.' }),
    },
    {
      id: 'se-calc',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const scene = rng.pick(SE_SCENES);
        const sd = rng.pick(scene.sds);
        const root = rng.pick([2, 3, 4, 5, 6, 8, 10].filter((k) => (sd * 100) % k === 0));
        const n = root * root;
        const answer = round(sd / root, 2);
        return {
          text: `
            A random sample of **${n} ${scene.many}** ${scene.act}. ${scene.each} with a standard deviation of **${sd} ${scene.unit}**.

            **What is the standard error of the sample's average ${scene.of}?**
          `,
          answer,
          unit: scene.unit,
          tolerance: 0.005,
          wrong: [
            [round(sd / n, 4), r`You divided by $n$ itself. The standard error is the SD divided by the *square root* of $n$.`],
            [sd, `${sd} ${scene.unit} is how much individual ${scene.many} vary. An average of ${n} of them varies less.`],
            [sd * root, 'You multiplied by the square root. Averages vary *less* than single values, so divide.'],
          ],
          hints: [r`$\text{SE} = \text{SD} \div \sqrt{n}$, and $\sqrt{${n}} = ${root}$.`],
          explain: r`$\text{SE} = \dfrac{${sd}}{\sqrt{${n}}} = \dfrac{${sd}}{${root}} = ${num(answer)}$ ${unitFor(answer, scene.unit)}. The individual SD is ${sd} ${scene.unit}. The smaller spread describes averages of ${n} across repeated samples.`,
        };
      },
    },
    {
      id: 'bigger-sample',
      type: 'numeric',
      gen: (rng) => {
        const k = rng.pick([2, 3, 4, 5, 10]);
        const n = rng.pick([50, 100, 200, 400]);
        // keep the journey times believable: the SD they imply (SE × √n) stays between 5 and 45 minutes
        const answer = rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5].filter((a) => a * k * Math.sqrt(n) >= 5 && a * k * Math.sqrt(n) <= 45));
        const se = round(answer * k, 2);
        return {
          text: `
            A survey of **${n}** people estimates an average journey time with a standard error of **${num(se)} ${unitFor(se, 'minutes')}**.

            With the same sampling method and population spread, the next survey will ask **${thousands(n * k * k)}** people: ${k * k} times as many. **What standard error should it expect?**
          `,
          answer,
          unit: 'minutes',
          tolerance: 0.005,
          wrong: [
            [round(se / (k * k), 4), `${k * k} times the people does not make the error ${k * k} times smaller. It shrinks with the square root: ${k} times smaller.`],
            [se, 'A bigger sample gives a steadier average, so the standard error must come down.'],
            [round(se * k, 2), 'More data makes the average steadier, not shakier: the standard error goes down.'],
          ],
          hints: [r`The standard error is divided by the square root of the factor: $\sqrt{${k * k}} = ${k}$.`],
          explain: r`${k * k} times the sample divides the standard error by $\sqrt{${k * k}} = ${k}$: $${num(se)} \div ${k} = ${num(answer)}$ minutes. Precision is expensive.`,
        };
      },
    },
    {
      id: 'shape-explore',
      type: 'interact',
      graded: false,
      title: 'Does the shape of the city matter?',
      text: `
        So far the population was a bell. Real data are often lopsided. Here are two more cities: one with mostly short commutes and a few very long ones (**skewed**), and one with **two humps**.

        **In each of these two cities, draw at least 1,000 samples of size 1 and 1,000 of size 30.** Watch the shape of the pile.
      `,
      widget: city({
        shapes: ['bell', 'skew', 'twin'], shape: 'skew', shapeLabel: 'City:', shapeLabels: { bell: 'Bell', skew: 'Skewed', twin: 'Two humps' },
        sizes: [1, 2, 5, 30], n: 1, buttons: [10, 1000],
        alt: 'Switch between three cities and four sample sizes. The lower panel collects averages.',
      }),
      check: (s) => {
        for (const shape of ['skew', 'twin']) {
          for (const size of [1, 30]) {
            const have = s.counts[shape][size];
            if (have < 1000) return `In the ${CITY_NAMES[shape]} city you have ${thousands(have)} ${have === 1 ? 'sample' : 'samples'} of size ${size}. Draw at least 1,000.`;
          }
        }
        return true;
      },
      solution: { counts: { skew: { 1: 1000, 30: 1000 }, twin: { 1: 1000, 30: 1000 } }, shape: 'twin', n: 30 },
      hints: ['Four piles are needed: skewed city with size 1 and size 30, two-hump city with size 1 and size 30. One press of "Draw 1,000" fills each.'],
      explain: `
        With samples of 1, the pile simply copies the city: skewed, or two-humped. An "average" of one person is just that person.

        For samples of 30 in these two cities, the averages tend to form a narrower, roughly bell-shaped pile near the population mean. Try 2 or 5 to see the change in between.
      `,
    },
    {
      id: 'teach-clt',
      type: 'info',
      title: 'The central limit theorem',
      text: `
        There were just three possible averages for two bus trips. Why do the simulated averages now look so different?

        :::key
        **Central limit theorem:** for independent draws from the same population with a finite, nonzero SD, the distribution of the sample mean approaches a normal shape as the sample size grows.
        :::

        There’s no magic sample size. If an extreme value occurs once in 10,000 trips, even a sample of 1,000 usually misses it. A few averages may jump when that value appears. Check the original distribution before relying on a bell.

        Drawing more samples of size two would still give only three possible averages for the bus.
      `,
      figure: city({ shape: 'skew', n: 30, start: 2000, static: true, alt: 'A skewed population of commute times, most of them short and a few very long, and under it the pile of 2,000 averages of 30 commuters: narrow, symmetric and close to a bell.' }),
    },
    {
      id: 'clt-apply',
      type: 'choice',
      text: `
        In City A, 10% of households earn ten times the basic income and the rest earn the basic amount. In City B just 1 in 10,000 earns ten times the basic income. All others earn the basic amount.

        Take independent random samples of **2,500 households**. Which city’s sample means are likely to look closer to a bell?
      `,
      columns: 1,
      options: [
        { text: 'City A, where high incomes occur often', correct: true },
        { text: 'City B, where incomes vary less', why: 'Most samples in B include no high incomes. The pile has a large spike at the basic amount. Small spread alone doesn’t imply symmetry.' },
        { text: 'Both, since 2,500 is beyond the usual cutoff', why: 'The theorem gives no universal cutoff. How many high incomes would you expect per sample in each city?' },
        { text: 'Neither, since both cities have only two incomes', why: 'The count of high incomes can vary from sample to sample. Many different counts can give many different averages.' },
      ],
      explain: `
        In A, expect about 250 high incomes per sample. Counts a bit above or below 250 are common, making a roughly symmetric bell.

        In B, expect only 0.25 high incomes per sample. About 78% of the samples contain none. Most averages sit at the basic income, with a tail to the right. The same sample size can give very different shapes.
      `,
    },
    {
      id: 'example-band',
      type: 'info',
      title: 'Worked example: where the averages land',
      text: r`
        When the sample means have a roughly normal distribution, about 95% of sample averages lie within **2 standard errors** of the true mean.

        :::example
        Parcel weights at this depot are nearly normal with a mean of **500 g** and an SD of **21 g**. Samples of **49 parcels** are taken, again and again.

        1. Standard error: $21 \div \sqrt{49} = 3$ g.
        2. Two standard errors: $2 \times 3 = 6$ g.
        3. About 95% of the sample averages lie between $500 - 6 = 494$ g and $500 + 6 = 506$ g.

        Single parcels spread far wider: about 458 to 542 g.
        :::
      `,
    },
    {
      id: 'band-95',
      type: 'fill',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const scene = rng.pick(BAND_SCENES);
        const root = rng.pick(scene.roots);
        const n = root * root;
        const se = round(scene.sd / root, 2);
        const lo = round(scene.m - 2 * se, 2);
        const hi = round(scene.m + 2 * se, 2);
        return {
          text: `
            Assume individual measurements follow a normal model. Use the 68–95–99.7 rule.

            ${scene.what} ${scene.verb} a mean of **${scene.m} ${scene.unit}** and a standard deviation of **${scene.sd} ${scene.unit}**. Random samples of **${n} ${scene.sample}** are taken, again and again.
          `,
          template: `
            The standard error of the sample average is [[${num(se)}]] ${scene.unit}.

            About 95% of the sample averages lie between [[${num(lo)}]] and [[${num(hi)}]] ${scene.unit}.
          `,
          hints: [
            r`$\text{SE} = \text{SD} \div \sqrt{n} = ${scene.sd} \div ${root}$.`,
            `Go two standard errors either side of ${scene.m}.`,
          ],
          explain: r`
            $\text{SE} = ${scene.sd} \div \sqrt{${n}} = ${num(se)}$ ${unitFor(se, scene.unit)}. Two standard errors are ${num(2 * se)}, so about 95% of the sample averages lie between
            $${scene.m} - ${num(2 * se)} = ${num(lo)}$ and $${scene.m} + ${num(2 * se)} = ${num(hi)}$ ${scene.unit}. Single ${scene.sample} spread far wider: about ${scene.m - 2 * scene.sd} to ${scene.m + 2 * scene.sd}.
          `,
        };
      },
    },
    {
      id: 'spreads-sort',
      type: 'bucket',
      review: true,
      text: 'A survey measures how long people sleep. Sort each phrase: does it describe the **spread of the data** (the SD of individual people) or the **spread of the average** (the standard error)?',
      buckets: ['SD of the data', 'Standard error of the average'],
      items: [
        { text: 'How much one person\'s sleep typically differs from the mean', bucket: 0, why: 'One person against the mean: that is the spread of individuals, the SD of the data.' },
        { text: 'How far the survey\'s average is likely to be from the true mean', bucket: 1, why: 'This is about the average of the whole sample, so it is the standard error.' },
        { text: 'Halves when the sample is made four times as large', bucket: 1, why: 'The standard error is the SD divided by √n. The SD of the data does not shrink when you ask more people.' },
        { text: 'Stays about the same however many people are asked', bucket: 0, why: 'People are as varied in a big survey as in a small one. Only the average gets steadier.' },
        { text: 'Tells you how precise the estimate is', bucket: 1, why: 'Precision of an estimate is what the standard error measures.' },
        { text: 'Tells you how different people are from one another', bucket: 0, why: 'Differences between people are the spread of the data.' },
      ],
      explain: 'The SD of the data describes **people**. The standard error describes **an estimate**. A bigger sample leaves the first alone and shrinks the second.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'Take independent random samples from the same population with a finite, nonzero SD. Which statements are **true**?',
      options: [
        { text: 'The averages of random samples are centred on the true mean of the population', correct: true },
        { text: 'To halve the standard error you need a sample four times as large', correct: true },
        { text: 'With large enough samples, averages become roughly bell-shaped even for skewed data', correct: true },
        { text: 'Simulating more samples of 16 shrinks the standard error for a sample of 16', why: 'More repeats give a clearer picture of the spread. The sample size stays at 16, so the spread we are estimating stays the same.' },
        { text: 'The standard error of an average of 100 values is 100 times smaller than the SD of a single value', why: 'Ten times smaller: the standard error is the SD divided by the *square root* of 100.' },
      ],
      explain: r`The sampling distribution is centred on the population mean, with standard error $\text{SD} \div \sqrt{n}$. Increasing the size of each sample makes the means steadier. Increasing the number of repeats only makes the picture clearer.`,
    },
  ],
  recap: [
    'One sample gives one average. The probabilities of all possible averages form a **sampling distribution**, centred on the true mean.',
    r`Its spread is the **standard error**: $\text{SE} = \text{SD} \div \sqrt{n}$. Four times the data halves it.`,
    'The SD of the data describes people; the standard error describes how far an estimate is likely to be from the truth.',
    'For independent draws from the same population with finite, positive SD, averages approach a bell shape as sample size grows. Rare events may require very large samples.',
  ],
  next: 'Next: turn the standard error into a range you can report, and find out what "95% confident" really promises.',
};
