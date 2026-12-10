// Aptitude & Cognitive Tests · Lesson 8 · Reading Tables & Charts Accurately
import { r } from '../../../kit.js';
import { fmt, pc, exact, cleanWrong, mdTable } from '../helpers-mental.js';

export default {
  id: 'tables-charts-data',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The most famous numerical-test headline trap',
      text: `
        A table shows that a company's error rate rose from **2%** last year to **4%** this year.

        **By what percentage did the error rate increase?**

        Take a guess—even experienced test-takers split down the middle on this one!
      `,
      shuffle: false,
      options: [
        { text: '2%', why: 'Watch out! 4% − 2% is **2 percentage points**, NOT a 2% increase. Going from 2 to 4 *doubled* the error rate!' },
        { text: '50%', why: 'Going down from 4% to 2% is a 50% decrease; going UP from 2% to 4% doubles it (+100%).' },
        { text: '100%', correct: true },
        { text: '200%', why: '4% is 200% *of* 2%, which is an *increase* of +100%.' },
      ],
      explain: `
        The error rate doubled—an increase of **100%** (or **+2 percentage points**)!

        Confusing **percentage points** with **percentage change** is the single favourite trap of data-interpretation tests (SHL, UCAT, Civil Service, graduate assessments). In this lesson you will learn how to read tables and charts systematically without missing a unit, footnote, or axis trick.
      `,
    },
    {
      id: 'teach-table-checklist',
      type: 'info',
      title: 'First scan: read the edges BEFORE the numbers',
      text: `
        When a data table appears on an aptitude test, resist diving straight into arithmetic. Scan three things around the edges first:

        1. **Title, Units & Footnotes** — are values in *singles*, **thousands (000s)**, **millions**, or **percentages of total**?
        2. **Time period** — per **month**, per **quarter** (**Q1, Q2…** = 3-month periods), or per **year**?
        3. **Row vs Column Totals** — which total are you dividing by (one region, one quarter, or the whole company)? Remember from Lesson 4: **part ÷ total × 100%** turns any share into a percentage.

        :::example
        **Regional Sales (\\$ thousands)***

        | Region | Q1 | Q2 |
        |---|---:|---:|
        | North | 120 | 150 |
        | South | 80 | 100 |

        *\\*All figures in thousands of dollars; Q1 = Jan–Mar, Q2 = Apr–Jun.*

        North's Q1 sales are **\\$120,000** (NOT \\$120!), and North's Q1 share of total Q1 sales is **120 ÷ (120 + 80) = 120 ÷ 200 = 60%**.
        :::
      `,
    },
    {
      id: 'rev-table-share',
      type: 'numeric',
      plain: true,
      review: true,
      unit: '%',
      gen: (rng) => {
        const sets = [
          { rows: [60, 90, 50], tot: 200 },
          { rows: [80, 70, 50], tot: 200 },
          { rows: [100, 75, 75], tot: 250 },
          { rows: [120, 160, 120], tot: 400 },
          { rows: [140, 160, 100], tot: 400 },
          { rows: [150, 200, 150], tot: 500 },
          { rows: [125, 225, 150], tot: 500 },
          { rows: [90, 110, 50], tot: 250 },
        ];
        const q1 = rng.pick(sets);
        const q2 = rng.pick(sets);
        const regions = rng.pick([
          ['North', 'Central', 'South'],
          ['Retail', 'Online', 'Wholesale'],
          ['Europe', 'Asia', 'Americas'],
        ]);
        const targetIdx = rng.int(0, 2);
        const useQ2 = rng.bool(0.5);
        const colName = useQ2 ? 'Q2' : 'Q1';
        const vals = useQ2 ? q2.rows : q1.rows;
        const tot = useQ2 ? q2.tot : q1.tot;
        const part = vals[targetIdx];
        const ans = exact((part / tot) * 100);
        const table = mdTable(
          ['Division', 'Q1', 'Q2'],
          regions.map((name, i) => [name, fmt(q1.rows[i]), fmt(q2.rows[i])]),
          ['---', '---:', '---:'],
        );
        return {
          text: `**Quarterly Revenue (\\$ thousands)**\n\n${table}\n\nWhat percentage of total **${colName}** revenue came from **${regions[targetIdx]}**?`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [part, `\\$${part} thousand is the raw revenue, not the percentage share. Divide ${part} by the ${colName} total (${tot}), then × 100%.`],
            [exact((part / (q1.rows[targetIdx] + q2.rows[targetIdx])) * 100), `Careful: the question asked for ${regions[targetIdx]}'s share of **${colName}** total (${tot}), not its share across Q1 + Q2.`],
          ]),
          hints: [
            `Add the ${colName} column: ${vals.join(' + ')} = ${tot} (in \\$ thousands).`,
            `Compute ${part} ÷ ${tot} × 100%.`,
          ],
          explain: `The **${colName}** column sums to **${vals.join(' + ')} = ${tot}** (thousands). **${regions[targetIdx]}** contributed **${part}**, which is **${part} ÷ ${tot} × 100% = ${ans}%**.`,
        };
      },
    },
    {
      id: 'teach-pp-vs-pct',
      type: 'info',
      title: 'Percentage points vs percentage change',
      text: r`
        When a table ALREADY displays **percentages** (such as market share, pass rates, or interest rates), there are **two completely different ways** to compare two percentages:

        | Comparison | Meaning | From **20%** to **25%** |
        |---|---|---|
        | **Percentage points (pp)** | Simple subtraction: New − Old | $25 - 20 =$ **+5 percentage points** |
        | **Percentage change (%)** | Relative change: (New − Old) ÷ Old × 100% | $(25 - 20) \div 20 \times 100\% =$ **+25%** |

        :::warn Read every word of the question!
        - *"By how many **percentage points** did market share rise?"* → **Subtract** ($25 - 20 = 5$).
        - *"By what **percentage** did market share increase?"* → **Divide the gap by the OLD share** ($5 \div 20 = 25\%$).
        :::
      `,
    },
    {
      id: 'rev-pp-vs-pct',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const cases = [
          { oldP: 20, newP: 25, pp: 5, rel: 25, dir: 'rose' },
          { oldP: 10, newP: 15, pp: 5, rel: 50, dir: 'rose' },
          { oldP: 40, newP: 50, pp: 10, rel: 25, dir: 'rose' },
          { oldP: 25, newP: 30, pp: 5, rel: 20, dir: 'rose' },
          { oldP: 5, newP: 8, pp: 3, rel: 60, dir: 'rose' },
          { oldP: 50, newP: 40, pp: 10, rel: 20, dir: 'fell' },
          { oldP: 25, newP: 20, pp: 5, rel: 20, dir: 'fell' },
          { oldP: 40, newP: 30, pp: 10, rel: 25, dir: 'fell' },
        ];
        const c = rng.pick(cases);
        const askRel = rng.bool(0.6);
        const metric = rng.pick(['market share', 'on-time rate', 'defect rate', 'online share']);
        const hiP = Math.max(c.oldP, c.newP);
        const loP = Math.min(c.oldP, c.newP);
        if (askRel) {
          return {
            text: `A company's **${metric}** ${c.dir} from **${c.oldP}%** to **${c.newP}%**. By what **percentage** (relative change) did the ${metric} change?`,
            options: [
              { text: `${c.rel}%`, correct: true },
              { text: `${c.pp}%`, why: `${c.pp} is the change in **percentage points** (plain subtraction). For *percentage change*, divide ${c.pp} by the starting ${c.oldP}%.` },
              { text: `${exact(Math.round((c.pp / c.newP) * 100))}%`, why: `Divide by the **starting** value (${c.oldP}%), not the ending value (${c.newP}%).` },
              { text: `${c.oldP + c.newP}%`, why: 'Adding the two percentages does not measure the change between them.' },
            ],
            hints: [
              `First find the gap: ${hiP} − ${loP} = ${c.pp} percentage points.`,
              `Divide that gap by the starting share (${c.oldP}%): ${c.pp} ÷ ${c.oldP} × 100%.`,
            ],
            explain: `The gap is **${c.pp} percentage points**, measured against the starting value **${c.oldP}%**: **${c.pp} ÷ ${c.oldP} × 100% = ${c.rel}%**.`,
          };
        }
        const ppOpts = [{ text: `${c.pp} percentage points`, correct: true }];
        const ppSeen = new Set([c.pp]);
        for (const [val, why] of [
          [c.rel, `${c.rel}% is the *relative percentage change*. **Percentage points** are simply the direct subtraction ${hiP} − ${loP}.`],
          [c.oldP, `${c.oldP}% was the starting level, not the change.`],
          [c.newP, `${c.newP}% is the ending level, not the change.`],
          [c.pp * 2, `Percentage points are direct subtraction: ${hiP} − ${loP}.`],
          [c.oldP + c.newP, 'Adding the two levels does not measure the change between them.'],
        ]) {
          if (ppSeen.has(val)) continue;
          ppSeen.add(val);
          ppOpts.push({ text: `${val} percentage points`, why });
          if (ppOpts.length === 4) break;
        }
        return {
          text: `A company's **${metric}** ${c.dir} from **${c.oldP}%** to **${c.newP}%**. By how many **percentage points** did it change?`,
          options: ppOpts,
          explain: `**Percentage points** measure the direct difference between two percentages: **${hiP} − ${loP} = ${c.pp} percentage points** (whereas the relative percentage change is ${c.rel}%).`,
        };
      },
    },
    {
      id: 'teach-multistep-table',
      type: 'info',
      title: 'Two-step table questions: units, totals and year-over-year change',
      text: `
        Most real numerical-reasoning test items require **two simple steps** on a single table—never try to do both in one messy jump. Hold one clean intermediate number at a time:

        :::example
        **1. Units & per-staff output — Staff & Annual Output (units in thousands)**

        | Plant | Staff | Units produced (000s) |
        |---|---:|---:|
        | Alpha | 40 | 240 |
        | Beta | 50 | 250 |

        - Read the header: **240** means **240,000 units**.
        - Divide by 40 staff: **240,000 ÷ 40 = 6,000 units per staff member**.

        **2. Applying a Year 2 percentage change:** If Model X sold **120 units** in Year 1 and had a **−10%** change in Year 2, find 10% of 120 (= 12) and subtract: **120 − 12 = 108 units**.
        :::
      `,
    },
    {
      id: 'rev-table-units',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const p1Staff = rng.pick([20, 25, 40, 50]);
        const p1Per = rng.pick([3, 4, 5, 6, 7, 8]) * 1000;
        const p1UnitsK = (p1Staff * p1Per) / 1000;
        const p2Staff = rng.pick([30, 40, 50, 60]);
        const p2Per = rng.pick([3, 4, 5, 6, 7]) * 1000;
        const p2UnitsK = (p2Staff * p2Per) / 1000;
        const askSecond = rng.bool(0.5);
        const plantName = askSecond ? 'Plant Beta' : 'Plant Alpha';
        const staff = askSecond ? p2Staff : p1Staff;
        const unitsK = askSecond ? p2UnitsK : p1UnitsK;
        const ans = askSecond ? p2Per : p1Per;
        const table = mdTable(
          ['Plant', 'Staff', 'Annual Output (thousands of units)'],
          [
            ['Plant Alpha', fmt(p1Staff), fmt(p1UnitsK)],
            ['Plant Beta', fmt(p2Staff), fmt(p2UnitsK)],
          ],
          ['---', '---:', '---:'],
        );
        return {
          text: `${table}\n\nHow many **actual units** per staff member did **${plantName}** produce this year? (Watch the column header!)`,
          answer: ans,
          unit: 'units',
          wrong: cleanWrong(ans, [
            [ans / 1000, `Check the column header! Output is listed in **thousands of units**, so ${unitsK} means ${fmt(unitsK * 1000)} units—multiply by 1,000.`],
            [unitsK * 1000, `That is total units for the whole plant. Divide by the **${staff} staff** to get units *per staff member*.`],
          ]),
          hints: [
            `Read the units header carefully: ${unitsK} thousands = ${fmt(unitsK * 1000)} actual units.`,
            `Divide ${fmt(unitsK * 1000)} ÷ ${staff}.`,
          ],
          explain: `${plantName} produced **${unitsK} thousand = ${fmt(unitsK * 1000)} units** with **${staff} staff**: **${fmt(unitsK * 1000)} ÷ ${staff} = ${fmt(ans)} units per staff member**.`,
        };
      },
    },
    {
      id: 'rev-table-yoy',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const y1A = rng.pick([80, 100, 120, 160, 200]);
        const y1B = rng.pick([60, 80, 100, 120, 150]);
        const gA = rng.pick([10, 20, 25, -10, -20]);
        const gB = rng.pick([10, 20, -10, -20]);
        const y2A = exact(y1A * (1 + gA / 100));
        const y2B = exact(y1B * (1 + gB / 100));
        const askSum = rng.bool(0.45);
        const ans = askSum ? y2A + y2B : y2A;
        const sign = (v) => (v > 0 ? `+${v}%` : `${v}%`);
        const table = mdTable(
          ['Product', 'Year 1 Sales (units)', 'Year 2 Change'],
          [
            ['Model X', fmt(y1A), sign(gA)],
            ['Model Y', fmt(y1B), sign(gB)],
          ],
          ['---', '---:', '---:'],
        );
        if (!askSum) {
          return {
            text: `${table}\n\nHow many units of **Model X** were sold in **Year 2**?`,
            answer: y2A,
            unit: 'units',
            wrong: cleanWrong(y2A, [
              [y1A + gA, `Do not ${gA > 0 ? 'add' : 'subtract'} the plain number ${Math.abs(gA)} directly! Compute ${Math.abs(gA)}% of ${y1A} = ${Math.abs(y2A - y1A)} first.`],
              [Math.abs(y2A - y1A), `That is only the *change* (${Math.abs(y2A - y1A)} units). Apply it to Year 1 (${y1A}) to get Year 2.`],
            ]),
            hints: [
              `Find ${Math.abs(gA)}% of ${y1A}: ${Math.abs(y2A - y1A)} units.`,
              `${gA > 0 ? 'Add' : 'Subtract'} ${Math.abs(y2A - y1A)} ${gA > 0 ? 'to' : 'from'} ${y1A}.`,
            ],
            explain: `${Math.abs(gA)}% of ${y1A} is **${Math.abs(y2A - y1A)}**. Applying **${sign(gA)}** to ${y1A} gives **${y2A} units** in Year 2.`,
          };
        }
        return {
          text: `${table}\n\nWhat were the **combined** Year 2 sales of **Model X and Model Y together**?`,
          answer: ans,
          unit: 'units',
          wrong: cleanWrong(ans, [
            [y1A + y1B, 'That is the Year 1 combined total. Apply each product’s Year 2 percentage change first.'],
            [y2A, 'That is Model X only—add Model Y’s Year 2 sales too.'],
          ]),
          hints: [
            `Model X in Year 2: ${y1A} adjusted by ${sign(gA)} = ${y2A}.`,
            `Model Y in Year 2: ${y1B} adjusted by ${sign(gB)} = ${y2B}. Add them together.`,
          ],
          explain: `Model X becomes **${y2A}** and Model Y becomes **${y2B}**, so combined Year 2 sales are **${y2A} + ${y2B} = ${ans} units**.`,
        };
      },
    },
    {
      id: 'teach-chart-axes',
      type: 'info',
      title: 'Reading charts: trust the axis numbers, not your eyes',
      text: `
        Charts on cognitive tests—and in real news reports—can mislead your eye when the **vertical axis does not start at 0**. Cutting off the bottom of a bar chart stretches tiny differences until one bar looks ten times taller than another!

        :::key Chart survival rule
        Always check **where the vertical axis starts** and **how big each grid step is** before comparing bar heights visually.
        :::
      `,
    },
    {
      id: 'interact-axis-trick',
      type: 'interact',
      title: 'Un-bend a misleading chart',
      text: `
        A marketing slide compares **Brand A (96%)** and **Brand B (98%)** satisfaction. Because the axis starts at **95%**, Brand B looks three times taller than Brand A!

        **Slide the axis start all the way down to 0%** to see the true visual proportion between 96% and 98%.
      `,
      widget: {
        type: 'axis-trick', mode: 'baseline',
        data: [{ label: 'Brand A', value: 96, color: 'gray' }, { label: 'Brand B', value: 98, color: 'teal' }],
        top: 100, base: 95, maxBase: 95, step: 5, unit: '%', yLabel: 'satisfied customers',
        alt: 'Interactive bar chart comparing Brand A at 96% and Brand B at 98% with a slider controlling where the vertical axis starts.',
      },
      check: (s) => {
        if (s.base === 0) return true;
        return `The axis still starts at ${s.base}%, so the bars still exaggerate the 2-point gap. Pull the baseline all the way to 0%.`;
      },
      solution: { base: 0 },
      hints: ['Drag the baseline slider to the far left (0%).'],
      explain: 'At a **0% baseline**, 96% and 98% are visibly almost identical (1.02× as tall)—whereas starting the axis at 95% made Brand B look 3× as tall!',
    },
    {
      id: 'prac-read-bars',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const vals = [rng.int(3, 8) * 10, rng.int(4, 9) * 10, rng.int(2, 7) * 10, rng.int(5, 9) * 10];
        if (Math.max(...vals) === Math.min(...vals)) vals[0] += 20;
        const total = vals.reduce((a, b) => a + b, 0);
        const hi = Math.max(...vals);
        const lo = Math.min(...vals);
        const askTotal = rng.bool(0.5);
        const ans = askTotal ? total : hi - lo;
        const months = ['Jan', 'Feb', 'Mar', 'Apr'];
        return {
          text: askTotal
            ? 'Read the bar chart below. What is the **total** number of support tickets across all **four months**?'
            : 'Read the bar chart below. What is the **difference** between the **busiest month** and the **quietest month**?',
          figure: {
            type: 'bars',
            data: months.map((label, i) => ({ label, value: vals[i], color: i % 2 ? 'teal' : 'blue' })),
            yMax: 100, yStep: 20, yLabel: 'tickets',
            alt: `Bar chart of monthly support tickets: Jan ${vals[0]}, Feb ${vals[1]}, Mar ${vals[2]}, Apr ${vals[3]}.`,
          },
          answer: ans,
          unit: 'tickets',
          wrong: cleanWrong(ans, [
            [askTotal ? hi - lo : total, askTotal ? 'That is the gap between highest and lowest. Add all four bars.' : 'That is the sum of all four bars. Subtract the lowest from the highest.'],
            [hi, 'That is just the tallest bar.'],
          ]),
          hints: [
            `The four bar values are Jan = ${vals[0]}, Feb = ${vals[1]}, Mar = ${vals[2]}, Apr = ${vals[3]}.`,
            askTotal ? 'Add all four values left to right.' : `Subtract the smallest (${lo}) from the largest (${hi}).`,
          ],
          explain: askTotal
            ? `Read each bar: **${vals.join(' + ')} = ${total} tickets**.`
            : `The tallest bar is **${hi}** and the shortest is **${lo}**, giving a difference of **${hi} − ${lo} = ${ans} tickets**.`,
        };
      },
    },
    {
      id: 'stretch-data-combo',
      type: 'choice',
      stretch: true,
      title: 'Challenge: comparing percentage growth without a calculator',
      gen: (rng) => {
        // Dynamically build 3 branches where the smallest base has highest % growth,
        // and the largest base ALWAYS has the strictly biggest RAW dollar jump (classic test trap!)
        const winPct = rng.pick([25, 30]);
        const midPct = 20;
        const trapPct = 15;
        const winBase = rng.pick([40, 50, 60]);
        const midBase = rng.pick([80, 100]);
        const trapBase = rng.pick([240, 300]);
        const rawEntries = [
          { base: winBase, pct: winPct, isWin: true, isTrap: false },
          { base: midBase, pct: midPct, isWin: false, isTrap: false },
          { base: trapBase, pct: trapPct, isWin: false, isTrap: true },
        ].map((e) => ({ ...e, diff: exact((e.base * e.pct) / 100), end: exact(e.base * (1 + e.pct / 100)) }));
        const shuffled = rng.shuffle(rawEntries);
        const labels = ['Branch A', 'Branch B', 'Branch C'];
        const rows = shuffled.map((e, i) => ({ ...e, name: labels[i] }));
        const winner = rows.find((x) => x.isWin);
        const table = mdTable(
          ['Branch', 'Last Year (\\$000s)', 'This Year (\\$000s)'],
          rows.map((x) => [x.name, fmt(x.base), fmt(x.end)]),
          ['---', '---:', '---:'],
        );
        return {
          text: `${table}\n\nWhich branch had the highest **percentage growth** from Last Year to This Year?`,
          options: rows.map((x) => ({
            text: x.name,
            correct: x.isWin,
            why: x.isWin ? undefined : `${x.name} grew by +${x.diff} on a base of ${x.base} (**+${x.pct}%**)${x.isTrap && x.diff > winner.diff ? '—a bigger *raw* jump, but lower *percentage* growth!' : '.'}`,
          })),
          hints: [
            'Do not just pick the largest raw dollar jump—divide each branch’s increase by its *Last Year* base!',
          ],
          explain: rows.map((x) => `**${x.name}:** +${x.diff} on ${x.base} = **+${x.pct}%**`).join(' · ') + `. So **${winner.name}** had the highest percentage growth!`,
        };
      },
    },
    {
      id: 'reflect-tables',
      type: 'reflect',
      text: 'Before doing any arithmetic on a table or chart question during an aptitude test, what **three things** should your eyes check first?',
      model: 'Check (1) the title, units and footnotes (e.g. thousands, millions, or percentages), (2) the time period and which total you are dividing by (monthly vs annual, row vs column total), and (3) whether the question asks for a raw change, percentage points, or a relative percentage change—plus whether a chart axis starts at zero.',
    },
  ],
  recap: [
    'Scan **titles, units (000s, millions, %), time periods and footnotes** before touching any number.',
    '**Percentage points** = direct subtraction ($25\\% - 20\\% = 5\\text{ pp}$); **percentage change** = gap divided by the **old** value ($5 \\div 20 = 25\\%$).',
    'Never judge bar charts by eye alone: check whether the vertical axis starts at **0**.',
    'The biggest **raw** jump is often NOT the biggest **percentage** growth—always compare against the starting base.',
  ],
  next: 'Next chapter: crack number sequences, second differences, multipliers, alternating strands and letter codes.',
};
