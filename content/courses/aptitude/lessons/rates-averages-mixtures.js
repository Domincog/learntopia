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
      title: 'A train journey',
      text: `
        A train travels at a steady **80 km/h** for **1 hour and 30 minutes**. How far does it travel?
      `,
      shuffle: false,
      options: [
        { text: '104 km', why: 'Multiplying by 1.3 allows 0.3 × 60 = 18 extra minutes. The train has another 12 minutes to travel.' },
        { text: '110 km', why: '80 + 30 adds speed and minutes directly—they have different units.' },
        { text: '120 km', correct: true },
        { text: '160 km', why: '160 km is 2 full hours at 80 km/h.' },
      ],
      explain: 'In the first hour the train covers 80 km. The next 30 minutes are half an hour, so add another 40 km. That makes **120 km**.',
    },
    {
      id: 'teach-speed-time',
      type: 'info',
      title: 'Match the clock to the speed',
      text: `
        A van going **60 kilometres per hour** covers 60 km in an hour. The shorthand is **60 km/h**. At that speed, how far does it go in 1 hour 45 minutes?

        Use hours because the speed is given per hour. A speed in metres per minute would need minutes instead.

        | Minutes | Part of an hour |
        |---|---|
        | 15 | One quarter |
        | 20 | One third |
        | 30 | One half |
        | 45 | Three quarters |

        **Distance = speed × time.** In the first hour the van covers 60 km. In the last 45 minutes it covers three quarters of 60, another 45 km. Together that is **105 km**.

        You can work out either of the other quantities too.

        - **Time = distance ÷ speed.** At 90 km/h, 30 km takes 30 ÷ 90 of an hour. A third of 60 minutes is **20 minutes**.
        - **Average speed = distance ÷ time.** A trip of 150 km in 3 hours averages **50 km/h**.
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
      title: 'What does the next score have to cover?',
      text: `
        The **mean** is the amount each person or item would get if the total were shared equally.

        **Mean = total ÷ count**

        If you know the mean, you can undo that division.

        **Total = mean × count**

        Suppose your first four test scores average 78. You want an average of 80 after the fifth test. Would scoring 80 be enough?

        - So far you have **4 × 78 = 312** points.
        - You need **5 × 80 = 400** points.
        - That leaves **400 − 312 = 88** for the last test.

        The first four scores averaged two points below the target. Your last score needs to cover that eight-point gap as well as its own 80 points.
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
      title: 'When can you average two speeds?',
      text: `
        You drive **120 km** at **60 km/h**, then **120 km** at **40 km/h**. The first leg takes **2 hours** and the second takes **3**.

        Your average speed is **total distance ÷ total time**. You covered 240 km in 5 hours, so you averaged **48 km/h**. You spent longer at the lower speed.

        Try the same speeds for **one hour each**. You cover 60 km and 40 km in 2 hours. Now you average **50 km/h**, halfway between the two speeds. When the times match, each speed counts equally.
      `,
    },
    {
      id: 'prac-avg-speed-trap',
      keyboard: 'full',
      type: 'numeric',
      plain: true,
      unit: 'km/h',
      review: true,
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
        const equalTime = rng.bool();
        const h = rng.pick([1, 2, 3]);
        const t1 = equalTime ? h : c.t1;
        const t2 = equalTime ? h : c.t2;
        const dist1 = t1 * c.v1;
        const dist2 = t2 * c.v2;
        const avg = equalTime ? c.naive : c.avg;
        const dur = h === 1 ? '1 hour' : `${h} hours`;
        const leg = equalTime ? dur : `${c.d} km`;
        const first = equalTime
          ? `In ${dur} at ${c.v1} km/h the van covers ${dist1} km. How far does it go in the second part?`
          : `The first ${c.d} km take ${t1} ${t1 === 1 ? 'hour' : 'hours'}. How long does the second part take?`;
        return {
          text: `A van travels for **${leg}** at **${c.v1} km/h**, then for **${leg}** at **${c.v2} km/h**. What is its average speed for the whole trip?`,
          answer: avg,
          wrong: cleanWrong(avg, [
            [equalTime ? c.avg : c.naive, equalTime
              ? 'That would work for equal distances. Here the van spends the same amount of time at each speed.'
              : `That gives the two speeds equal time. Check how many hours the slower ${c.d} km actually take.`],
            [dist1 + dist2, 'That is the total distance. How many hours did it take?'],
          ]),
          hints: [first, `You have ${dist1 + dist2} km and ${t1 + t2} hours altogether.`],
          explain: `The van covers **${dist1} + ${dist2} = ${dist1 + dist2} km** in **${t1} + ${t2} = ${t1 + t2} hours**. That gives **${dist1 + dist2} ÷ ${t1 + t2} = ${avg} km/h**. ${equalTime ? 'Both speeds count equally.' : 'The second part takes longer, so the average is closer to the slower speed.'}`,
        };
      },
    },
    {
      id: 'teach-work-rates',
      type: 'info',
      title: 'Two pipes filling one tank',
      text: `
        One pipe fills a tank in **3 hours** and another fills it in **6**. Both run at their usual steady rates when open together. How long do they need?

        Think of the tank as **6 equal parts**. Six is handy because both 3 and 6 divide into it.

        - The first pipe fills **6 ÷ 3 = 2 parts per hour**.
        - The second fills **6 ÷ 6 = 1 part per hour**.
        - Together they fill **3 parts per hour**. All 6 parts take **6 ÷ 3 = 2 hours**.

        The faster pipe alone takes 3 hours. If you got more than that, check whether you added the times instead of the amounts filled in an hour.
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
          text: `${kind.noun} alone ${kind.verb} in **${a} hours**. ${kind.noun2} alone ${kind.verb} in **${b} hours**. Both keep their usual pace and share one job. How many **hours** do they need to ${kind.together}?`,
          answer: ans,
          unit: 'hours',
          wrong: cleanWrong(ans, [
            [a + b, `That gives each a whole job in turn. Here they share one job. How much can both do in an hour?`],
            [(a + b) / 2, `Averaging ${a} and ${b} gives ${(a + b) / 2} hours. Even ${kind.noun} alone takes only ${a} hours.`],
          ]),
          hints: [
            `Pick a convenient job size of ${jobSize} ${kind.unitName}: ${kind.noun} does ${rateA}/h and ${kind.noun2} does ${rateB}/h.`,
            `Together they do ${rateA} + ${rateB} = ${rateA + rateB} ${kind.unitName}/h. Divide ${jobSize} by ${rateA + rateB}.`,
          ],
          explain: `Imagine the job is **${jobSize} ${kind.unitName}**. ${kind.noun} does **${rateA}/h** and ${kind.noun2} does **${rateB}/h**, so together they do **${rateA + rateB}/h**. Time = **${jobSize} ÷ ${rateA + rateB} = ${ans} hours**.`,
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
          { n1: 8, a1: 65, n2: 2, a2: 90, ans: 70 },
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
    'Match the time unit to the speed. At a speed in km/h, 30 minutes counts as half an hour.',
    'On the same straight road, two vehicles approaching each other close the gap at the sum of their speeds. In a chase the gap closes at the difference.',
    'For a missing score, find the total you need with mean × count. Subtract the total you already have.',
    'For **average speed**, divide total distance by total time. The slower leg of a round trip takes longer when the distances are equal.',
    'When two machines share a job and keep their usual speeds, add the amounts they do per hour.',
  ],
  next: 'Next, use a total and a difference to work out the individual prices of two items.',
};
