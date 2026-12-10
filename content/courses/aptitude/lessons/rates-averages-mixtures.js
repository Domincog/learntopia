// Aptitude & Cognitive Tests · Lesson 6 · Speed, Work Rates & Averages
import { r } from '../../../kit.js';
import { fmt, exact, cleanWrong } from '../helpers-mental.js';

export default {
  id: 'rates-averages-mixtures',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The 1 hour 30 minutes trap',
      text: `
        A train travels at a steady **80 km/h** for **1 hour and 30 minutes**. How far does it travel?

        Look closely—one of the wrong choices below is the #1 arithmetic slip on aptitude speed questions!
      `,
      shuffle: false,
      options: [
        { text: '104 km', why: 'You caught the classic trap: 80 × 1.3 = 104, which treats 30 minutes as 0.3 hours! Because an hour has 60 minutes (not 100), 30 minutes is 0.5 hours.' },
        { text: '110 km', why: '80 + 30 adds speed and minutes directly—they have different units.' },
        { text: '120 km', correct: true },
        { text: '160 km', why: '160 km is 2 full hours at 80 km/h.' },
      ],
      explain: `
        **120 km.** An hour has **60 minutes**, not 100—so **30 minutes = 30/60 = 0.5 hours** (half an hour), NOT 0.3 hours! In 1 hour the train goes 80 km; in the extra half hour it goes 40 km: **80 + 40 = 120 km**.

        In this lesson you will master speed and time conversions, relative speed, finding missing values from averages, and combined work rates.
      `,
    },
    {
      id: 'teach-speed-time',
      type: 'info',
      title: 'Distance = Speed × Time (and clean minute fractions)',
      text: r`
        **Speed** means *distance covered per unit of time* (such as **km/h**, kilometres per hour). The three versions are all the same relationship:

        $$ \text{Distance} = \text{Speed} \times \text{Time} \qquad \text{Time} = \frac{\text{Distance}}{\text{Speed}} \qquad \text{Speed} = \frac{\text{Distance}}{\text{Time}} $$

        Before multiplying or dividing, **always convert minutes into a fraction of an hour** (out of 60):

        | Minutes | Fraction of 1 hour | Decimal |
        |:--:|:--:|:--:|
        | 15 min | $\frac{1}{4}$ h | 0.25 h |
        | 20 min | $\frac{1}{3}$ h | — |
        | 30 min | $\frac{1}{2}$ h | 0.5 h |
        | 45 min | $\frac{3}{4}$ h | 0.75 h |

        :::example
        - **Finding distance:** At **60 km/h** for **1 hour 45 minutes**, 45 min is $\frac{3}{4}$ hour. $60 \times 1 = 60\text{ km}$, and $\frac{3}{4}$ of $60 = 45\text{ km}$, so total = **$60 + 45 = 105\text{ km}$**.
        - **Finding time in minutes:** At **90 km/h**, how long to go **30 km**? $\text{Time} = \frac{30}{90} = \frac{1}{3}\text{ hour}$, and $\frac{1}{3}$ of $60\text{ min} =$ **20 minutes**!
        :::
      `,
    },
    {
      id: 'rev-speed-time',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const ask = rng.pick(['dist', 'dist', 'time']);
        const fracs = [
          { mins: 15, frac: 0.25, label: '15 minutes', fracTxt: '1/4', mult: 4 },
          { mins: 30, frac: 0.5, label: '30 minutes', fracTxt: '1/2', mult: 2 },
          { mins: 45, frac: 0.75, label: '45 minutes', fracTxt: '3/4', mult: 4 },
          { mins: 20, frac: 1 / 3, label: '20 minutes', fracTxt: '1/3', mult: 3 },
        ];
        if (ask === 'dist') {
          const f = rng.pick(fracs);
          const hrs = rng.pick([1, 2]);
          const speed = rng.int(4, 10) * 12; // divisible by 2, 3, 4!
          const dist = exact(speed * (hrs + f.frac));
          const wrongDec = exact(speed * Number(`${hrs}.${f.mins}`));
          return {
            text: `A delivery van drives at a steady **${speed} km/h** for **${hrs} ${hrs === 1 ? 'hour' : 'hours'} and ${f.label}**. How many kilometres does it travel?`,
            answer: dist,
            unit: 'km',
            wrong: cleanWrong(dist, [
              [wrongDec, `Watch out: ${f.label} is **${f.fracTxt} of an hour**, NOT 0.${f.mins} hours (an hour has 60 minutes, not 100).`],
              [speed * hrs, `That is only the ${hrs} full hour(s). Add the extra ${f.fracTxt} hour (${exact(speed * f.frac)} km).`],
            ]),
            hints: [
              `Convert ${f.label} to a fraction of 60 minutes: ${f.mins}/60 = ${f.fracTxt} hour.`,
              `In ${hrs} h: ${speed * hrs} km. In ${f.fracTxt} h: ${exact(speed * f.frac)} km. Add them.`,
            ],
            explain: `${f.label} is **${f.fracTxt} of an hour**. Distance = **${hrs} × ${speed} + (${f.fracTxt} × ${speed}) = ${speed * hrs} + ${exact(speed * f.frac)} = ${dist} km**.`,
          };
        }
        // Clean integer-distance (speed, mins) pairs with readable fraction strings
        const timeCases = [
          { speed: 60, dist: 15, mins: 15, fracTxt: '1/4 hour', decHr: 0.25 },
          { speed: 60, dist: 45, mins: 45, fracTxt: '3/4 hour', decHr: 0.75 },
          { speed: 72, dist: 24, mins: 20, fracTxt: '1/3 hour', decHr: null },
          { speed: 72, dist: 54, mins: 45, fracTxt: '3/4 hour', decHr: 0.75 },
          { speed: 80, dist: 20, mins: 15, fracTxt: '1/4 hour', decHr: 0.25 },
          { speed: 80, dist: 60, mins: 45, fracTxt: '3/4 hour', decHr: 0.75 },
          { speed: 80, dist: 120, mins: 90, fracTxt: '1 and 1/2 hours', decHr: 1.5 },
          { speed: 90, dist: 30, mins: 20, fracTxt: '1/3 hour', decHr: null },
          { speed: 90, dist: 60, mins: 40, fracTxt: '2/3 hour', decHr: null },
          { speed: 90, dist: 135, mins: 90, fracTxt: '1 and 1/2 hours', decHr: 1.5 },
          { speed: 120, dist: 30, mins: 15, fracTxt: '1/4 hour', decHr: 0.25 },
          { speed: 120, dist: 90, mins: 45, fracTxt: '3/4 hour', decHr: 0.75 },
          { speed: 120, dist: 150, mins: 75, fracTxt: '1 and 1/4 hours', decHr: 1.25 },
        ];
        const tc = rng.pick(timeCases);
        const wrongList = [];
        if (tc.decHr != null) {
          wrongList.push([tc.decHr, `That is the time in *hours* (${tc.decHr} h). Multiply by 60 to convert to minutes.`]);
          wrongList.push([exact(tc.decHr * 100), 'An hour has 60 minutes, not 100! Multiply hours by 60.']);
        }
        return {
          text: `At a steady **${tc.speed} km/h**, how many **minutes** does it take to travel **${tc.dist} km**?`,
          answer: tc.mins,
          unit: 'minutes',
          wrong: cleanWrong(tc.mins, wrongList),
          hints: [
            `Time in hours = ${tc.dist} ÷ ${tc.speed} = ${tc.fracTxt}.`,
            `Convert ${tc.fracTxt} into minutes (1 hour = 60 minutes).`,
          ],
          explain: `Time = **${tc.dist} ÷ ${tc.speed} = ${tc.fracTxt}**. Since 1 hour is 60 minutes, that equals **${tc.mins} minutes**.`,
        };
      },
    },
    {
      id: 'teach-relative-speed',
      type: 'info',
      title: 'Two movers: closing speed vs catching-up speed',
      text: `
        Aptitude tests love two trains or cyclists moving at the same time. Combine their speeds into **one relative speed**:

        - **Moving TOWARD each other** (or apart from one point): **ADD** their speeds—every hour the gap shrinks by *both* distances together!
        - **Moving in the SAME direction** (one chasing the other): **SUBTRACT** their speeds—every hour the faster one gains only the *difference* in speed!

        :::example
        - **Toward each other:** Two trains start **300 km apart** at **65 km/h** and **85 km/h**. Combined closing speed = **65 + 85 = 150 km/h** → meet in **300 ÷ 150 = 2 hours**.
        - **Same direction (chase):** Car A is **60 km ahead** at **50 km/h**; Car B chases at **70 km/h**. Catching-up speed = **70 − 50 = 20 km/h** → Car B catches up in **60 ÷ 20 = 3 hours**.
        :::
      `,
    },
    {
      id: 'interact-meeting',
      type: 'interact',
      title: 'Where do the two cyclists meet?',
      text: `
        Cyclist A starts at **0 km** riding right at **20 km/h**. Cyclist B starts at **90 km** riding left toward A at **10 km/h**.

        First work out *when* they meet (combined speed = 20 + 10 = 30 km/h → **3 hours**). **Now slide the meeting marker to the kilometre where they meet.**
      `,
      widget: {
        type: 'number-line',
        min: 0, max: 90, step: 5, tick: 10, major: 30,
        marks: [{ value: 0, label: 'A (20)', color: 'blue' }, { value: 90, label: 'B (10)', color: 'teal' }],
        points: [{ id: 'meet', value: 45, color: 'orange', label: 'Meet' }],
        alt: 'A number line from 0 to 90 km showing Cyclist A at 0 km, Cyclist B at 90 km, and a draggable meeting point.',
      },
      check: (s) => {
        if (s.meet === 60) return true;
        if (s.meet === 45) return '45 km is the midpoint—they would only meet halfway if both rode at the *same* speed. Cyclist A rides twice as fast as B!';
        if (s.meet === 30) return '30 km is how far *B* rides back from 90 km—measure from 0 km where A started!';
        return `In 3 hours, Cyclist A rides 3 × 20 km from 0 km. Where does that land?`;
      },
      solution: { meet: 60 },
      hints: ['Combined closing speed = 20 + 10 = 30 km/h, so they meet after 90 ÷ 30 = 3 hours.', 'In 3 hours, A covers 3 × 20 = 60 km from 0.'],
      explain: `They close 30 km every hour, meeting after **3 hours**. In 3 hours, A rides **60 km** from 0 (and B rides 30 km back from 90 to 60).`,
    },
    {
      id: 'rev-relative-speed',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['toward', 'chase']);
        if (kind === 'toward') {
          const v1 = rng.pick([40, 45, 50, 55, 60, 65, 70]);
          const v2 = rng.pick([30, 35, 40, 45, 50, 55, 60]);
          const t = rng.pick([2, 3, 4, 5]);
          const dist = (v1 + v2) * t;
          const wrongList = [
            [v1 + v2, `That is their combined speed (${v1 + v2} km/h). Divide the distance ${dist} km by ${v1 + v2}.`],
          ];
          if (v1 !== v2) {
            wrongList.push([exact(dist / Math.abs(v1 - v2)), 'When moving *toward* each other, **add** their speeds rather than subtracting them.']);
          }
          return {
            text: `Two vans start **${fmt(dist)} km apart** and drive **toward each other** at **${v1} km/h** and **${v2} km/h**. After how many **hours** do they meet?`,
            answer: t,
            unit: 'hours',
            wrong: cleanWrong(t, wrongList),
            hints: [
              `Each hour they shrink the gap by ${v1} + ${v2} = ${v1 + v2} km.`,
              `Divide ${dist} by ${v1 + v2}.`,
            ],
            explain: `Combined closing speed = **${v1} + ${v2} = ${v1 + v2} km/h**. Time to meet = **${dist} ÷ ${v1 + v2} = ${t} hours**.`,
          };
        }
        const slow = rng.pick([40, 50, 60, 70]);
        const diff = rng.pick([10, 15, 20, 25]);
        const fast = slow + diff;
        const t = rng.pick([2, 3, 4, 5]);
        const headStart = diff * t;
        return {
          text: `Car A is **${headStart} km ahead** of Car B on the same highway, both driving the **same direction**. Car A travels at **${slow} km/h** and Car B chases at **${fast} km/h**. How many **hours** until Car B catches Car A?`,
          answer: t,
          unit: 'hours',
          wrong: cleanWrong(t, [
            [diff, `That is how many km Car B gains *each hour* (${fast} − ${slow} = ${diff} km/h). Divide the ${headStart} km gap by ${diff}.`],
            [exact(headStart / (fast + slow)), 'They are moving in the *same* direction, so **subtract** their speeds instead of adding them.'],
          ]),
          hints: [
            `Each hour, Car B closes the gap by ${fast} − ${slow} = ${diff} km.`,
            `Divide the ${headStart} km head start by ${diff} km/h.`,
          ],
          explain: `Catching-up speed = **${fast} − ${slow} = ${diff} km/h**. Closing a ${headStart} km gap takes **${headStart} ÷ ${diff} = ${t} hours**.`,
        };
      },
    },
    {
      id: 'teach-averages',
      type: 'info',
      title: 'Averages: always jump to the TOTAL first',
      text: r`
        The **average** (arithmetic **mean**) of a list of numbers is their **sum divided by how many numbers there are**:

        $$ \text{Average} = \frac{\text{Total}}{\text{Count}} \qquad \text{or rearranged:} \qquad \text{Total} = \text{Average} \times \text{Count} $$

        On aptitude tests, the second form (**Total = Average × Count**) solves missing-score puzzles immediately!

        :::example
        A candidate's average across **4 tests** is **78**. What score on the **5th test** raises their average to **80**?
        1. Total after 4 tests: **4 × 78 = 312**.
        2. Target total after 5 tests: **5 × 80 = 400**.
        3. Needed 5th score: **400 − 312 = 88**!
        :::

        *(Mental shortcut: to lift 4 older tests by +2 each takes +8, plus the 80 for the 5th test = **88**!)*
      `,
    },
    {
      id: 'rev-missing-average',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const count = rng.pick([3, 4, 5]);
        const avg1 = rng.int(62, 78);
        const lift = rng.pick([2, 3]);
        const avg2 = avg1 + lift;
        const tot1 = count * avg1;
        const tot2 = (count + 1) * avg2;
        const needed = tot2 - tot1;
        return {
          text: `Across **${count} quizzes** (each out of 100), a learner's average score is **${avg1}**. What score do they need on quiz **#${count + 1}** to bring their overall average up to **${avg2}**?`,
          answer: needed,
          wrong: cleanWrong(needed, [
            [avg2, `Scoring ${avg2} only keeps the new score at ${avg2}; it does not lift the earlier ${count} scores up from ${avg1}.`],
            [avg2 + lift, `You lifted only 1 earlier score by ${lift}. All **${count}** earlier scores need +${lift} each, so add ${count * lift} to ${avg2}.`],
            [tot2, `That is the required *total* across all ${count + 1} quizzes (${tot2}). Subtract the earlier total (${tot1}).`],
          ]),
          hints: [
            `Current total = ${count} × ${avg1} = ${tot1}.`,
            `Needed total for ${count + 1} quizzes = ${count + 1} × ${avg2} = ${tot2}. Subtract ${tot1} from ${tot2}.`,
          ],
          explain: `Current total = **${count} × ${avg1} = ${tot1}**. Target total = **${count + 1} × ${avg2} = ${tot2}**. Score needed = **${tot2} − ${tot1} = ${needed}** (or shortcut: ${avg2} + ${count} × ${lift} = ${needed}).`,
        };
      },
    },
    {
      id: 'teach-avg-speed-trap',
      type: 'info',
      title: 'The round-trip average-speed trap',
      text: `
        Never average two speeds directly over a round trip! Always compute **Total Distance ÷ Total Time**.

        :::example
        Suppose you drive **120 km** out at **60 km/h** and **120 km** back at **40 km/h**:
        - Outward time: **120 ÷ 60 = 2 hours**
        - Return time: **120 ÷ 40 = 3 hours**
        - Total distance = **240 km**, total time = **5 hours**
        - Average speed = **240 ÷ 5 = 48 km/h** — **NOT** 50 km/h!
        :::

        Why is it lower than the midpoint (50)? Because you spent **more time** (3 hours vs 2 hours) driving at the *slower* speed!
      `,
    },
    {
      id: 'prac-avg-speed-trap',
      type: 'choice',
      gen: (rng) => {
        const cases = [
          { d: 60, v1: 60, v2: 30, avg: 40, naive: 45, t1: 1, t2: 2 },
          { d: 120, v1: 60, v2: 20, avg: 30, naive: 40, t1: 2, t2: 6 },
          { d: 90, v1: 90, v2: 45, avg: 60, naive: 67.5, t1: 1, t2: 2 },
          { d: 120, v1: 40, v2: 24, avg: 30, naive: 32, t1: 3, t2: 5 },
          { d: 60, v1: 30, v2: 20, avg: 24, naive: 25, t1: 2, t2: 3 },
          { d: 150, v1: 75, v2: 50, avg: 60, naive: 62.5, t1: 2, t2: 3 },
        ];
        const c = rng.pick(cases);
        const totD = 2 * c.d;
        const totT = c.t1 + c.t2;
        return {
          text: `A courier drives **${c.d} km** out at **${c.v1} km/h** and drives the same **${c.d} km** back at **${c.v2} km/h**. What is the **average speed** for the entire round trip?`,
          options: [
            { text: `${c.avg} km/h`, correct: true },
            { text: `${c.naive} km/h`, why: `Classic trap! ${c.naive} is the midpoint of ${c.v1} and ${c.v2}, which only works when you drive for equal *times*, not equal distances.` },
            { text: `${c.v2} km/h`, why: 'The average speed must lie strictly *between* the slower and faster speeds.' },
            { text: `${c.v1 + c.v2} km/h`, why: 'You added the two speeds instead of dividing total distance by total time.' },
          ],
          hints: [
            `Outward time = ${c.d} ÷ ${c.v1} = ${c.t1} h; return time = ${c.d} ÷ ${c.v2} = ${c.t2} h.`,
            `Total distance = ${totD} km, total time = ${totT} h. Divide ${totD} by ${totT}.`,
          ],
          explain: `Total distance = **${totD} km**. Total time = **${c.t1} h + ${c.t2} h = ${totT} hours**. Average speed = **${totD} ÷ ${totT} = ${c.avg} km/h** (lower than ${c.naive} because more time is spent going slowly).`,
        };
      },
    },
    {
      id: 'teach-work-rates',
      type: 'info',
      title: 'Combined work rates: pick a convenient job size',
      text: `
        What if **two pipes or machines** work together? Never add or average their times—working together must be **faster** than the fastest machine alone!

        Instead of wrestling with fractions, **pick a convenient fake size for the job** that both times divide cleanly into (multiplying the two times always works!):

        :::example
        Pipe A fills a tank in **3 hours**. Pipe B fills the same tank in **6 hours**. How long together?
        1. Imagine the tank holds **6 litres** (a clean multiple of both 3 and 6).
        2. Pipe A pours **6 ÷ 3 = 2 litres per hour**.
        3. Pipe B pours **6 ÷ 6 = 1 litre per hour**.
        4. Together they pour **2 + 1 = 3 litres per hour**.
        5. Time to fill 6 litres: **6 ÷ 3 = 2 hours**!
        :::

        *(Notice: 2 hours is strictly faster than Pipe A's 3 hours—always run that sanity check!)*
      `,
    },
    {
      id: 'rev-work-rate',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        // Distinct pairs (a < b) where (a * b) / (a + b) is a clean integer
        const pairs = [
          [3, 6, 2],
          [4, 12, 3],
          [6, 12, 4],
          [5, 20, 4],
          [10, 15, 6],
          [6, 30, 5],
          [8, 24, 6],
          [12, 24, 8],
          [15, 30, 10],
        ];
        const [a, b, ans] = rng.pick(pairs);
        const jobSize = a * b;
        const rateA = b;
        const rateB = a;
        const kind = rng.pick([
          { noun: 'Pipe A', noun2: 'Pipe B', verb: 'fills a cistern', together: 'fill it together', unitName: 'litres' },
          { noun: 'Printer A', noun2: 'Printer B', verb: 'prints a catalogue', together: 'print it together', unitName: 'pages' },
          { noun: 'Machine A', noun2: 'Machine B', verb: 'packs a batch', together: 'pack it together', unitName: 'units' },
        ]);
        return {
          text: `${kind.noun} alone ${kind.verb} in **${a} hours**. ${kind.noun2} alone ${kind.verb} in **${b} hours**. Working together, how many **hours** do they take to ${kind.together}?`,
          answer: ans,
          unit: 'hours',
          wrong: cleanWrong(ans, [
            [a + b, `Working together must be *faster* than either one alone—never add their times! Pick a convenient job size and add their per-hour rates instead.`],
            [(a + b) / 2, `Averaging ${a} and ${b} gives ${(a + b) / 2} hours, which is slower than ${kind.noun} working all by itself (${a} hours)!`],
          ]),
          hints: [
            `Pick a convenient job size of ${jobSize} ${kind.unitName}: ${kind.noun} does ${rateA}/h and ${kind.noun2} does ${rateB}/h.`,
            `Together they do ${rateA} + ${rateB} = ${rateA + rateB} ${kind.unitName}/h. Divide ${jobSize} by ${rateA + rateB}.`,
          ],
          explain: `Imagine the job is **${jobSize} ${kind.unitName}**. ${kind.noun} does **${rateA}/h** and ${kind.noun2} does **${rateB}/h**, so together they do **${rateA + rateB}/h**. Time = **${jobSize} ÷ ${rateA + rateB} = ${ans} hours** (faster than ${a} hours alone!).`,
        };
      },
    },
    {
      id: 'stretch-weighted-avg',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: combining two group averages',
      gen: (rng) => {
        const templates = [
          { n1: 4, a1: 70, n2: 6, a2: 80, ans: 76 },
          { n1: 3, a1: 60, n2: 7, a2: 80, ans: 74 },
          { n1: 2, a1: 85, n2: 8, a2: 65, ans: 69 },
          { n1: 6, a1: 70, n2: 4, a2: 80, ans: 74 },
          { n1: 3, a1: 75, n2: 2, a2: 85, ans: 79 },
          { n1: 4, a1: 65, n2: 1, a2: 90, ans: 70 },
        ];
        const base = rng.pick(templates);
        const shift = rng.pick([-5, 0, 5, 10]);
        const c = { n1: base.n1, a1: base.a1 + shift, n2: base.n2, a2: base.a2 + shift, ans: base.ans + shift };
        const t1 = c.n1 * c.a1;
        const t2 = c.n2 * c.a2;
        const totN = c.n1 + c.n2;
        const naive = (c.a1 + c.a2) / 2;
        return {
          text: `Team A has **${c.n1} people** with an average score of **${c.a1}**. Team B has **${c.n2} people** with an average score of **${c.a2}**. What is the combined average score of all **${totN} people**?`,
          answer: c.ans,
          wrong: cleanWrong(c.ans, [
            [naive, `Careful! ${naive} averages ${c.a1} and ${c.a2} equally—but the two teams have *different sizes* (${c.n1} vs ${c.n2}). Find the grand total first!`],
          ]),
          hints: [
            `Team A total = ${c.n1} × ${c.a1} = ${t1}. Team B total = ${c.n2} × ${c.a2} = ${t2}.`,
            `Combined total = ${t1 + t2}. Divide by all ${totN} people.`,
          ],
          explain: `Combine the totals first: **${c.n1} × ${c.a1} + ${c.n2} × ${c.a2} = ${t1} + ${t2} = ${t1 + t2}**. Divide by **${totN} people**: **${t1 + t2} ÷ ${totN} = ${c.ans}**.`,
        };
      },
    },
    {
      id: 'reflect-rates',
      type: 'reflect',
      text: 'Why is the average speed of a round trip (60 km/h out, 30 km/h back over the same distance) **40 km/h** rather than **45 km/h**?',
      model: 'You spend *twice as much time* travelling at the slower speed (30 km/h) as at the faster speed (60 km/h). Because average speed is weighted by time (Total Distance ÷ Total Time), the slower leg pulls the average closer to 30 than to 60.',
    },
  ],
  recap: [
    'Convert minutes to **fractions of 60** ($15\\text{ min} = \\frac{1}{4}$, $20\\text{ min} = \\frac{1}{3}$, $30\\text{ min} = \\frac{1}{2}$, $45\\text{ min} = \\frac{3}{4}$)—never treat 30 min as 0.3 hours.',
    'For two movers, **add** speeds when moving toward each other and **subtract** speeds when one chases the other.',
    'For missing-value or combined averages, always convert to **Total = Average × Count** first.',
    'For combined work (pipes, machines, people), **pick a convenient job size** and add per-hour rates—never add or average the times.',
  ],
  next: 'Next: turn tangled word problems into quick mental steps using backsolving, sum-and-difference, age gaps and currency checks.',
};
