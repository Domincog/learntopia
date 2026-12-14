// Data & Statistics · Lesson 4 · Do They Move Together?
import { r, num, round } from '../../../kit.js';
import { ICE, cloud, correlation, seeded } from '../helpers.js';

const kiosk = (extra) => ({
  type: 'scatter-fit', x: [14, 34], y: [0, 300], xStep: 2, yStep: 50,
  xLabel: 'temperature at noon (°C)', yLabel: 'ice creams sold', points: ICE, ...extra,
});
const picture = (seed, rho, alt) => ({ type: 'scatter-fit', x: [0, 10], y: [0, 10], points: cloud(seeded(seed), 28, rho), alt });
const LINE = [[2, 3], [3, 3.5], [3.5, 4.5], [4.5, 5], [5, 6], [6, 6.5]];
// A perfect U, symmetric about x = 5: plainly a pattern, and r is exactly 0.
const U_SHAPE = [[1, 9], [2, 5.5], [3, 3], [4, 1.5], [5, 1], [6, 1.5], [7, 3], [8, 5.5], [9, 9]];

// Each distractor supplies evidence too. Distinguish a repeated association
// from evidence that can explain the association a different way.
const CASES = [
  {
    finding: 'Days with more umbrella sales have more road accidents.',
    claim: 'Carrying umbrellas distracts drivers.',
    right: 'The link disappears on days with similar rain.',
    other: 'Wet days have higher umbrella sales than dry days.',
    why: 'That tells us how rain affects purchases. We still need to link rain to accidents. Comparing days with similar rain checks the proposed link directly.',
    repeat: 'The link recurs in every year of a ten-year study.',
    explain: 'Rain could be a **third factor**. It can drive umbrella sales and make roads slippery. If the link fades within rainfall groups, the distraction claim loses support.',
  },
  {
    finding: 'Towns with more bakeries report more burglaries.',
    claim: 'Bakeries attract burglars.',
    right: 'Among towns of similar size, the link vanishes.',
    other: 'The towns with fewer bakeries also sell less bread.',
    why: 'Selling less bread tells us little about why burglary counts differ.',
    repeat: 'The largest bakery counts go with the most break-ins.',
    explain: 'Population size could be a **third factor**. A bigger town has room for more bakeries and more potential burglary targets. Comparing similar-sized towns helps check this explanation.',
  },
  {
    finding: 'Students with a private tutor get lower marks on average.',
    claim: 'Tutoring harms marks.',
    right: 'The gap was larger before tutoring began.',
    other: 'Tutored students report doing more homework.',
    why: 'The homework could be a new assignment from the tutor. It tells us little about the initial gap in marks.',
    repeat: 'Pupils with tutors also do worse on a second exam.',
    explain: 'The arrow may point **the other way**. Low marks may prompt families to hire a tutor. If the gap shrank, tutoring might even have helped.',
  },
  {
    finding: 'Patients who visit a clinic more often miss more days of work.',
    claim: 'Clinic visits make people miss work.',
    right: 'Most absences begin before the first visit.',
    other: 'A visit usually lasts longer than a phone call.',
    why: 'A longer visit might explain time off work. That fits the proposed explanation.',
    repeat: 'The same link appears at a new clinic across town.',
    explain: 'The arrow may point **the other way**. People may seek help because they are already too ill to work. The later visit cannot cause the earlier absence.',
  },
  {
    finding: 'People wearing a fitness tracker exercise more than other people.',
    claim: 'A tracker increases exercise.',
    right: 'Owners exercised just as much before buying.',
    other: 'Many owners say the reminders motivate them.',
    why: 'Feeling motivated could fit the claim. Does anyone do more exercise than they used to?',
    repeat: 'The exercise gap also appears at weekends.',
    explain: 'The arrow may point **the other way**. People who already exercise a lot may be more likely to buy a tracker.',
  },
  {
    finding: 'Children in homes with many books get higher reading scores.',
    claim: 'Adding books to a shelf raises scores.',
    right: 'At similar levels of shared reading, the gap shrinks.',
    other: 'Children often read books from their own shelves.',
    why: 'This gives a way extra books could help. It does not explain the score gap without the extra books helping.',
    repeat: 'A national survey finds the same gap in reading scores.',
    explain: 'A family’s reading habits could be a **third factor**. Families that read together may buy more books and give children more practice. The comparison alone cannot tell us which came first.',
  },
];

export default {
  id: 'correlation',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Tomorrow at the beach',
      text: `
        Each dot is one summer day at a beach kiosk (invented data): how hot it was at noon, and how many ice creams were sold.

        Tomorrow's forecast is **30 °C**. About how many ice creams should the kiosk expect to sell?
      `,
      figure: kiosk({ alt: 'Scatter plot of 14 days. Sales tend to rise with temperature. The two nearest days were 29 degrees with 170 sales and 31 degrees with 230.' }),
      min: 0, max: 300, step: 10, answer: 200, tolerance: 30, start: 100,
      explain: `
        No dot sits at 30 °C. On the 29 °C day the kiosk sold 170 ice creams. At 31 °C it sold 230. A guess of 200 is halfway between them.

        Sales vary even on days with similar temperatures. Treat 200 as a planning estimate.
      `,
    },
    {
      id: 'teach-scatter',
      type: 'info',
      title: 'Reading a scatter plot',
      text: `
        A chart like this is a **scatter plot**: one dot per case, with one measurement on each axis. Here, a case is a day.

        :::example Reading one dot
        Take the dot furthest to the right. Straight below it, the bottom axis says 33 °C. Level with it, the side axis says about 215.
        So on the hottest day, at 33 °C, the kiosk sold about 215 ice creams.
        :::

        Now look at the whole cloud. The dots on the left sit low and the dots on the right sit high: hotter days tended to sell more. That drift is what let you guess for 30 °C.
      `,
      figure: kiosk({ alt: 'The scatter plot of the 14 kiosk days. The dot furthest to the right is at 33 degrees and 215 ice creams; the dot furthest to the left is at 16 degrees and 70 ice creams.' }),
    },
    {
      id: 'plot-day',
      type: 'interact',
      review: true,
      title: 'Add a day to the chart',
      gen: (rng) => {
        const days = ['Friday', 'Saturday'];
        const cool = [rng.pick([18, 20, 22]), rng.pick([75, 125, 150])];
        const warm = [rng.pick([26, 28, 30, 32]), rng.pick([200, 225, 250])];
        const rows = rng.shuffle([cool, warm]);
        const i = rng.int(0, 1);
        const [temp, sales] = rows[i];
        return {
          text: `The kiosk sends two more records. Plot **${days[i]}** by moving the orange dot.\n\n| Day | Sold | Noon °C |\n|---|---:|---:|\n${rows.map(([x, y], j) => `| ${days[j]} | ${y} | ${x} |`).join('\n')}`,
          widget: kiosk({
            points: [...ICE, [24, 50]], drag: [ICE.length], snap: [2, 25], coordinates: true,
            alt: 'The horizontal axis shows temperature at noon. The vertical axis shows ice creams sold. Use the orange point to add a record.',
          }),
          check: (s) => {
            const [x, y] = s.points[ICE.length];
            if (x === temp && y === sales) return true;
            if (x === rows[1 - i][0] && y === rows[1 - i][1]) return `Those two numbers go together, but they describe ${days[1 - i]}. Check the day.`;
            if (x === temp) return 'The temperature is right. Read the number sold on the same row, then move the dot vertically.';
            if (y === sales) return 'Sales are right. Move horizontally to the noon temperature for that day.';
            return 'Follow the temperature along the bottom, then move up to the number sold. Take both numbers from the same row.';
          },
          solution: { points: [...ICE, [temp, sales]] },
          hints: ['Read the axis labels. The columns in the table can be in a different order from the axes.'],
          explain: `At noon on ${days[i]} it was ${temp} °C, so move across to ${temp}. The kiosk sold ${sales} ice creams, so go up to ${sales}. A dot made from two different rows would describe a day we never observed.`,
        };
      },
    },
    {
      id: 'fit-line',
      type: 'interact',
      attempts: 6,
      title: 'Draw the trend',
      text: `
        Back to the original 14 days. Move the ends of the line so it passes through the middle of the dots.

        Each red bar measures how far one day’s sales are above or below your prediction. **Get the typical gap as small as you can.**
      `,
      widget: kiosk({
        line: { left: 150, right: 150 }, fit: 'reveal',
        alt: 'Fourteen days. From 16 to 17 degrees, sales run from 50 to 70. From 31 to 33 degrees, sales run from 215 to 230. Adjust the left and right ends to reduce the typical vertical gap.',
      }),
      check: (s) => {
        const { excess, tilt, offset } = s.line;
        if (excess <= 0.5) return true;
        if (tilt > 2) return 'Your line is too steep: it climbs faster than the dots do.';
        if (tilt < -2) return 'Your line is too flat: the dots climb faster than that.';
        return offset > 0
          ? 'The slope looks about right, but the line sits too high: most dots are below it.'
          : 'The slope looks about right, but the line sits too low: most dots are above it.';
      },
      solution: { line: { left: 50, right: 225 } },
      hints: ['Start with the left handle: put it at the height of the dots on the left. Then do the same on the right.'],
      explain: 'The dashed line gives the smallest typical gap. Even that line misses individual days. At 29 °C the kiosk sold 170, around 17 fewer than the line predicts.',
    },
    {
      id: 'teach-direction',
      type: 'info',
      title: 'The line of best fit',
      text: r`
        To measure a typical miss, square each vertical gap, take the mean of those squares and find its square root. Squaring penalises a miss of 20 four times as much as a miss of 10. The **line of best fit** here is the straight line with the smallest such error.

        :::example Using the line
        At 20 °C the line is at about 100 ice creams, and it climbs about 10 for every extra degree. So for 30 °C it says about $100 + 10 \times 10 = 200$.
        :::

        This line climbs, so the two measurements have a **positive association**: more of one tends to come with more of the other.
        A line that falls shows a **negative association**: the warmer it is outside, the lower the heating bill.
      `,
      figure: kiosk({
        fit: true,
        alt: 'The kiosk scatter plot with the line of best fit drawn through the cloud. The line climbs from about 60 ice creams at 16 degrees to about 230 at 33 degrees.',
        caption: 'The line of best fit. It is what you used, by eye, to predict tomorrow.',
      }),
    },
    {
      id: 'direction',
      type: 'choice',
      title: 'Which way does it lean?',
      text: `
        Three clouds of dots, without their lines.

        **Which plot shows a negative association?**
      `,
      columns: 1,
      options: [
        { text: '', figure: picture(11, 0.85, 'A cloud of points that climbs from lower left to upper right.'), why: 'This cloud climbs from left to right: as one measurement grows, so does the other. That is a positive association.' },
        { text: '', correct: true, figure: picture(12, -0.85, 'A cloud of points that falls from upper left to lower right.') },
        { text: '', figure: picture(13, 0, 'A round cloud of points with no direction.'), why: 'There is no clear straight-line trend. The dots would have to fall from left to right for a negative association.' },
      ],
      explain: 'A falling cloud means that high values of one measurement tend to come with low values of the other. A line of best fit through it would slope downwards.',
    },
    {
      id: 'r-explore',
      type: 'info',
      title: 'One number for the pattern',
      text: r`
        The **correlation coefficient**, written $r$, measures how closely a cloud of dots follows a straight line.
        The sign tells you the direction. A $+$ means the dots climb and a $-$ means they fall. The size tells you the strength of this linear pattern. Use the examples below as visual guides.

        | Size of $r$ | The cloud |
        |:---:|---|
        | 1 | every dot on one line |
        | about 0.9 | hugs a line: strong |
        | about 0.7 | clear trend, much scatter |
        | about 0.4 | weak: direction just shows |
        | 0 | no straight-line trend |

        So $r = -0.9$ is a tight band that falls, and $r = +0.4$ is a loose cloud that climbs.
      `,
      figure: {
        type: 'scatter-fit', x: [0, 10], y: [0, 10], numbers: false, cloud: { n: 40, r: 0.6, slider: true },
        alt: 'A cloud of 40 points whose correlation is set by a slider.',
        caption: 'Slide from −0.9 to +0.9. Compare the width and direction of the band at those two settings, then try 0.5.',
      },
    },
    {
      id: 'estimate-r',
      type: 'slider',
      review: true,
      gen: (rng) => {
        const target = rng.pick([-0.9, -0.7, -0.4, 0, 0.4, 0.7, 0.9]);
        const points = cloud(rng, 36, target);
        const actual = round(correlation(points), 2);
        const size = Math.abs(target);
        const strength = size >= 0.85 ? 'The dots hug a line closely: a strong association.'
          : size >= 0.6 ? 'There is a clear trend, with plenty of scatter around it.'
            : size >= 0.3 ? 'The trend is weak: you can tell the direction, but only just.'
              : 'The cloud has no straight-line trend. A curve could still show a relationship.';
        const band = size > 0.85 ? 'A narrow band of dots' : size > 0.6 ? 'A moderately scattered band' : 'A wide, loosely scattered band';
        const description = target === 0 ? 'A rounded cloud of dots without an overall tilt.' : `${band} ${target > 0 ? 'rises' : 'falls'} from left to right.`;
        return {
          text: r`**Estimate the correlation $r$ for this scatter plot.** Aim to get within 0.2.`,
          figure: { type: 'scatter-fit', x: [0, 10], y: [0, 10], numbers: false, height: 340, points, alt: description },
          min: -1, max: 1, step: 0.1, answer: target, tolerance: 0.2, start: 0, prefix: '$r \\approx$',
          hints: ['First the sign: does the cloud climb (positive) or fall (negative)? Then the size: a tight band is close to 1, a round blob is close to 0.'],
          explain: `${strength} Here $r = ${num(actual, 2)}$${target === 0 ? '' : target > 0 ? ', positive because the cloud climbs' : ', negative because the cloud falls'}. Any estimate within 0.2 counts as a good read.`,
        };
      },
    },
    {
      id: 'outlier',
      type: 'interact',
      title: 'One point against six',
      text: r`
        These seven points lie almost on a line: $r = 0.99$.

        **Drag the orange point until $r$ is negative.**
      `,
      widget: {
        type: 'scatter-fit', x: [0, 10], y: [0, 10], points: [...LINE, [6.5, 7.5]], drag: [6], snap: 0.5, fit: true, r: true,
        alt: 'Six fixed points run from lower left to upper right. Move the seventh point to change the correlation and the fitted line.',
      },
      check: (s) => {
        if (s.r < 0) return true;
        if (s.r > 0.9) return 'Still almost a perfect line. Pull the orange point well away from the others.';
        return `Now r = ${num(s.r, 2)}: weaker, but not negative yet. Which corner is furthest from where the trend says this point should be?`;
      },
      solution: { points: [...LINE, [10, 0]] },
      hints: ['The trend says: far right means high up. Put the orange point far right and *low*.'],
      explain: r`
        One point out of seven turned a near-perfect positive correlation into a negative one.

        The six fixed points still climb. Check the record for that seventh point. If it is genuine, report how much your conclusion depends on including it.
      `,
    },
    {
      id: 'teach-r-limits',
      type: 'info',
      title: 'What can a zero hide?',
      text: r`
        The same correlation can describe very different pictures.

        - **One unusual point** can change it a great deal, as you just saw. A surprising $r$ may be the work of a single dot.
        - **It only sees straight lines.** The dots in the figure are plainly related: they trace a perfect U. But the falling half cancels the climbing half, and $r = 0$.

        :::key
        Imagine plotting how much heating or cooling a shop needs against the outside temperature. Both very cold and very hot days can be expensive. A straight line could miss that pattern.
        :::
      `,
      figure: {
        type: 'scatter-fit', x: [0, 10], y: [0, 10], points: U_SHAPE, fit: true, r: true, height: 340,
        alt: 'Nine points that trace a U: high on the left, lowest in the middle, high again on the right. The line of best fit is flat and r is 0.',
        caption: 'A perfect U: a clear pattern, a flat line of best fit, and r = 0.',
      },
    },
    {
      id: 'ice-cream',
      type: 'choice',
      title: 'A summer pattern',
      text: `
        Imagine a seaside town where weekly ice-cream sales and swimming rescues rise together. Both are highest in the hot summer months.

        **Which check most directly tests whether heat could explain the link?**
      `,
      options: [
        { text: 'Compare sales and rescues within temperature bands', correct: true },
        { text: 'Collect a second summer of sales and rescue totals', why: 'More weeks can confirm the pattern. Each summer may still include the same mix of hot and cool weeks.' },
        { text: 'Divide both counts by the town’s population', why: 'This adjusts for town size. The number of swimmers can vary with temperature within a single town.' },
        { text: 'Check whether sales usually rise before rescues', why: 'The order matters for a causal claim. Heat could push one up earlier than the other.' },
      ],
      columns: 1,
      explain: `
        Hot weeks may bring more customers to the kiosk and more swimmers into the water. If the link weakens among weeks with similar temperatures, that supports a role for heat.

        It leaves other questions open. Does a school holiday bring more visitors even when it’s cool?
      `,
    },
    {
      id: 'traps',
      type: 'info',
      title: 'What else could explain the link?',
      text: `
        Suppose someone claims that A causes B. Check three other possibilities.

        - **A third factor** could influence both. Heat may affect both ice-cream sales and swimming rescues. A hidden common cause like this is called a *confounder*.
        - **The arrow points the other way.** A shop with a long queue calls in more cashiers. The queue may have brought in the staff, even if more staff can then shorten the queue.
        - **Coincidence.** Look through hundreds of sales records for the closest match to your weekly step count. Even if you never enter those shops, some records may line up by chance.

        Check what came first. Compare similar cases. See if a pattern picked out of old records holds up in new ones.
      `,
    },
    {
      id: 'sort-traps',
      type: 'bucket',
      review: true,
      text: 'Each line proposes an explanation for a link. Sort **the explanation given**, even if other explanations are possible.',
      buckets: ['A third factor drives both', 'The arrow points the other way', 'Coincidence'],
      items: [
        { text: 'Bigger feet go with better reading. Older children have both.', bucket: 0, why: 'Age can explain bigger feet and more reading practice.' },
        { text: 'Larger fires draw more crews and damage more buildings.', bucket: 0, why: 'Fire size can affect both the crew count and the damage.' },
        { text: 'Repair crews cause outages? The power failed before the call for repairs.', bucket: 1, why: 'The outage prompted the repair call.' },
        { text: 'Reminders cause late fees? Overdue bills trigger the reminders.', bucket: 1, why: 'The late payment came first and prompted the message.' },
        { text: 'Two independent dice matched on four rolls. The next rolls differed.', bucket: 2, why: 'Independent rolls can match just by chance.' },
        { text: 'Of 500 random charts, one matched a town’s birth figures for a year.', bucket: 2, why: 'Looking through many unrelated charts gives a match more chances to appear.' },
      ],
      explain: 'Draw the arrows. Age points to two outcomes. A problem can trigger the response blamed for it. Even independent rolls can match. Searching through more charts makes a chance match easier to find.',
    },
    {
      id: 'scenario',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const c = rng.pick(CASES);
        return {
          text: `**${c.finding}**\n\nSomeone claims, *“${c.claim}”*\n\nWhich new finding would **most weaken** this claim?`,
          options: [
            { text: c.right, correct: true },
            { text: c.other, why: c.why },
            { text: c.repeat, why: 'This supports the pattern. It leaves open what caused it.' },
          ],
          columns: 1,
          explain: c.explain,
        };
      },
    },
    {
      id: 'teach-experiment',
      type: 'info',
      title: 'A fairer comparison',
      text: `
        Does a new app help pupils remember words? Volunteers might already study more than their classmates. Here’s one way to handle that.

        1. Assign pupils **by chance** to use the app or the usual word cards.
        2. Give both groups the same words and the same practice time.
        3. A month later, give everyone the same test without the app or cards.

        This is a **randomised experiment**. Chance decides who gets what. Across many trials, prior skill tends to balance out. In any one class the groups could still differ. Check how large the score gap is compared with the variation you’d expect from chance.
      `,
    },
    {
      id: 'experiment',
      type: 'choice',
      stretch: true,
      title: 'Plan the test',
      text: `
        A gardener has 40 tomato seedlings. She wants to find out how much a new fertiliser affects growth. She’ll measure each seedling now and after six weeks.

        **Which plan makes the fairest comparison?**
      `,
      options: [
        { text: 'Draw 20 labels from a hat for treatment. Give all plants the same care otherwise.', correct: true },
        { text: 'Give the fertiliser to the 20 shortest plants. Compare their growth with the other 20.', why: 'A plant’s starting size could affect its growth. The groups start with systematically different heights.' },
        { text: 'Choose 20 plants at random for fertiliser and extra water. Leave the rest on usual care.', why: 'Even with random assignment, the treatment now changes two things. The extra water could account for a difference.' },
        { text: 'Treat all 40 plants. Compare their growth with last summer’s crop in the same plot.', why: 'Temperature or pests might differ between summers. That would affect growth as well.' },
      ],
      columns: 1,
      hints: ['The danger is a third factor that differs between the two groups. Which plan lets chance choose the plants and changes only the fertiliser?'],
      explain: `
        Each seedling has the same chance of getting fertiliser. Keeping care alike makes it easier to link a difference in average growth to the fertiliser.

        A tiny difference could easily arise by chance. The gardener should record how much growth varies within the groups as well as the difference between their averages.
      `,
    },
    {
      id: 'r-truths',
      type: 'multi',
      review: true,
      text: r`Which of these statements about the correlation coefficient $r$ are **true**?`,
      options: [
        { text: r`$r = -0.8$ shows a stronger linear trend than $r = 0.5$`, correct: true },
        { text: r`A single unusual point can change $r$ a great deal`, correct: true },
        { text: r`$r$ is never larger than 1 or smaller than $-1$`, correct: true },
        { text: r`$r = 0.9$ proves that one thing causes the other`, why: 'A strong correlation shows that two things move together. A third factor, a reversed arrow or chance could still explain it.' },
        { text: r`$r = 0$ means the two things are not related in any way`, why: r`$r$ only measures straight-line trends. Dots arranged in a perfect U shape can have $r = 0$.` },
      ],
      explain: r`The size of $r$ gives the strength, so $-0.8$ beats $0.5$; the sign only gives the direction. $r$ stays between $-1$ and $1$, reacts strongly to unusual points, sees only straight-line patterns, and never proves a cause.`,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A headline reads: **"Teenagers who eat breakfast get better grades. Breakfast boosts brainpower!"**

        Suggest at least one other explanation for this pattern.
      `,
      model: `
        Getting enough sleep might affect both. A well-rested pupil might have time for breakfast and find it easier to concentrate.

        Ask about sleep before comparing grades. If the gap shrinks among pupils who get similar amounts of sleep, that strengthens the sleep explanation. Other differences could remain.
      `,
    },
  ],
  recap: [
    'A **scatter plot** shows how two measurements move together. A line of best fit sums up the trend.',
    'The correlation $r$ runs from −1 to +1. Its sign is the direction; its size is the strength of the straight-line pattern.',
    'Look for curves and unusual points. A U-shaped pattern can have $r = 0$.',
    '**Correlation alone cannot show cause.** Check for shared causes, a reversed arrow and chance. Random assignment helps separate the effect of a change from pre-existing differences.',
  ],
  next: 'Next: how can a thousand people speak for a whole country?',
};
