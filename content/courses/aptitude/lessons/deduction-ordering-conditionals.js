// Aptitude & Cognitive Tests · Lesson 15 · Rankings, Seating & If–Then Traps
import { PEOPLE } from '../helpers-mental.js';
import { CONDITIONALS } from '../helpers-verbal.js';

export default {
  id: 'deduction-ordering-conditionals',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The If–Then trap that fools 3 out of 4 adults',
      text: `
        Assume this warehouse rule is 100% true:

        > **"If a parcel weighs over 5 kg, it ships by freight."**

        You check the log and see that **Parcel #42 shipped by freight**.

        **What MUST be true about Parcel #42?** Take a guess!
      `,
      columns: 1,
      options: [
        { text: 'Parcel #42 definitely weighs over 5 kg.', why: 'That is the #1 conditional trap (**converse error**)! Could a fragile 2 kg parcel *also* ship by freight? The rule never forbade lighter parcels from shipping by freight!' },
        { text: 'Parcel #42 definitely weighs under 5 kg.', why: 'Nothing rules out weighing over 5 kg either.' },
        { text: 'We cannot be sure of its weight from this rule alone.', correct: true },
      ],
      explain: `
        **We cannot be sure!** The rule works in **one direction**: *over 5 kg → freight*. It never says *only* heavy parcels ship by freight (maybe fragile or oversized light parcels ship by freight too!).

        In this lesson you will master two staple deductive-reasoning formats: **If–Then conditional rules** and **ranking / seating puzzles**.
      `,
    },
    {
      id: 'teach-if-then',
      type: 'info',
      title: 'If P, then Q: the two valid moves and two classic traps',
      text: `
        Write any conditional rule as a one-way arrow: **P → Q** (*"If P is true, then Q MUST be true."*).

        Given **If P, then Q**, check all four possible observations:

        | What you observe | Valid conclusion? | Name |
        |---|---|---|
        | **P is true** | **Q MUST be true** ✓ | Forward move |
        | **Q is FALSE** | **P MUST be FALSE** ✓ | **Contrapositive** (*flip and negate—turn each into its "not" opposite!*) |
        | **Q is true** | *Nothing forced!* ✗ | Converse trap |
        | **P is FALSE** | *Nothing forced!* ✗ | Inverse trap |

        :::example
        Rule: **"If it rains (P), the ground gets wet (Q)."**
        - It rained → ground is wet ✓ (**Forward**).
        - Ground is **dry** (not Q) → it **did NOT rain** (not P) ✓ (**Contrapositive** — if it had rained, the ground could not be dry!).
        - Ground is wet (Q) → did it rain? *Maybe—or a sprinkler ran!* ✗ (**Converse trap**).
        - It did not rain (not P) → is the ground dry? *Maybe—or a sprinkler ran!* ✗ (**Inverse trap**).
        :::
      `,
    },
    {
      id: 'interact-wason',
      type: 'interact',
      title: 'Catch a rule-breaker (the four-card test)',
      text: `
        Every visitor pass below has a **colour** (RED or BLUE) on one side and a **role** (STAFF or GUEST) on the other. An office enforces this rule:
        **"If a pass is RED on one side, it must say STAFF on the other."**

        **Select ONLY the passes you MUST flip over** to guarantee no pass breaks the rule. (Hint: test **P** and **not Q**!)
      `,
      widget: {
        type: 'wason-cards',
        rule: 'If a pass is **RED**, its back must say **STAFF**.',
        cards: [
          { front: 'RED', sub: 'colour', back: 'STAFF', note: 'Red + Staff: follows the rule. You HAD to check this (P).' },
          { front: 'BLUE', sub: 'colour', back: 'GUEST', note: 'Blue passes are not restricted by the rule (not P).' },
          { front: 'STAFF', sub: 'role', back: 'BLUE', note: 'Blue staff passes are allowed! The rule never said only Red says Staff (Q).' },
          { front: 'GUEST', sub: 'role', back: 'RED', note: 'RED on a GUEST pass! This breaks the rule—you HAD to check this (not Q)!', breaks: true },
        ],
        alt: 'Four two-sided visitor passes showing RED (colour), BLUE (colour), STAFF (role), and GUEST (role).',
      },
      check: (s) => {
        if (s.selected.length === 2 && s.selected[0] === 0 && s.selected[1] === 3) return true;
        if (s.selected.includes(2)) return 'Why flip STAFF? Even if its back is BLUE, a blue staff pass does NOT break "If RED → STAFF" (converse trap!).';
        if (s.selected.includes(1)) return 'Why flip BLUE? The rule only restricts RED passes—a blue pass cannot break it.';
        if (s.selected.length === 1 && s.selected[0] === 0) return 'Good—you definitely must flip RED (P). Which *other* card could secretly have RED on its back and break the rule?';
        return 'Think about the contrapositive: which two cards could possibly show RED paired with GUEST?';
      },
      solution: { selected: [0, 3] },
      hints: [
        'A violation happens ONLY when a pass has RED on one side and GUEST (not STAFF) on the other.',
        'Pick RED (to make sure its back says STAFF) and GUEST (to make sure its back is NOT RED!).',
      ],
      explain: 'Flip **RED** (P) and **GUEST** (not Q). If GUEST had RED on the back, it would break the rule! BLUE (not P) and STAFF (Q) can never break "If RED → STAFF".',
    },
    {
      id: 'rev-if-then',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const sc = rng.pick(CONDITIONALS);
        const kind = rng.pick(['mp', 'mt', 'converse', 'inverse']);
        const nothingOpt = 'Nothing can be concluded with certainty.';
        if (kind === 'mp') {
          return {
            text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.p}**\n\nWhat MUST be true?`,
            columns: 1,
            options: [
              { text: sc.q, correct: true },
              { text: sc.notQ, why: 'That contradicts the forward rule P → Q.' },
              { text: nothingOpt, why: 'We observed the starting condition P—follow the forward arrow (P → Q) to see what must happen!' },
            ],
            explain: `**Forward move (P → Q):** Since ${sc.pShort}, it follows with certainty that **${sc.qShort}**.`,
          };
        }
        if (kind === 'mt') {
          return {
            text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.notQ}**\n\nWhat MUST be true?`,
            columns: 1,
            options: [
              { text: sc.notP, correct: true },
              { text: sc.p, why: `If ${sc.pShort} were true, the rule would force ${sc.qShort}—contradicting the fact!` },
              { text: nothingOpt, why: 'Something DOES follow—flip and negate the rule (the **contrapositive**) starting from the fact that Q did not happen!' },
            ],
            explain: `**Contrapositive (not Q → not P):** If ${sc.pShort} had been true, then ${sc.qShort} would have been forced. Since ${sc.notQShort}, we know for certain that **${sc.notPShort}**.`,
          };
        }
        if (kind === 'converse') {
          return {
            text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.q}**\n\nWhat MUST be true?`,
            columns: 1,
            options: [
              { text: nothingOpt, correct: true },
              { text: sc.p, why: `**Converse trap!** Knowing Q ("${sc.qShort}") does NOT force P—other causes could also produce Q.` },
              { text: sc.notP, why: 'Knowing Q does not rule out P either—P might or might not be true.' },
            ],
            explain: `**Converse trap!** The arrow only runs P → Q. Observing Q (**${sc.qShort}**) leaves both possibilities for P open—nothing is forced.`,
          };
        }
        return {
          text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.notP}**\n\nWhat MUST be true?`,
          columns: 1,
          options: [
            { text: nothingOpt, correct: true },
            { text: sc.notQ, why: `**Inverse trap!** Knowing "not P" ("${sc.notPShort}") does NOT force "not Q"—Q might still happen for another reason!` },
            { text: sc.q, why: 'Knowing "not P" does not guarantee Q either.' },
          ],
          explain: `**Inverse trap!** The rule only tells you what happens *when* P is true. When P is false (**${sc.notPShort}**), Q might still be true or false.`,
        };
      },
    },
    {
      id: 'teach-chains-only-if',
      type: 'info',
      title: 'Chaining rules and translating "Only if" / "Unless"',
      text: `
        Aptitude tests often chain two rules together—or disguise **If P, then Q** using slightly different wording:

        - **Chaining:** If **A → B** and **B → C**, then **A → C** (and backwards by contrapositive: **not C → not B → not A**!).
        - **"P ONLY IF Q"** translates straight into **P → Q** (*NOT* Q → P!).
          - *"You enter the vault **only if** you hold a key"* = **Enter → Key** (so **No Key → Cannot Enter**!).
        - **"P UNLESS Q"** translates straight into **If NOT Q, then P** (**not Q → P**)!
          - *"The match is cancelled **unless** the rain stops"* = **Rain does NOT stop → Match is cancelled**!

        :::example
        - **Chaining:** *Audit passes (A) → Bonus triggers (B) → Budget rises (C).* If *Budget did NOT rise*, walk backwards: **not C → not B → not A** (*Audit did NOT pass*).
        - **Only if:** *You pass ONLY IF you score 70+.* You scored 60 (not 70+) → contrapositive forces **you did NOT pass**.
        - **Unless:** *The alarm rings UNLESS you enter the code.* You did NOT enter the code → **the alarm rings**.
        :::
      `,
    },
    {
      id: 'prac-only-if-unless',
      type: 'choice',
      gen: (rng) => {
        const cases = [
          {
            stmt: 'An account stays active **ONLY IF** the owner logs in once a year.',
            right: 'If an account stays active, the owner logs in once a year (Active → Logs in).',
            wrongs: [
              ['If the owner logs in once a year, the account stays active (Logs in → Active).', '"P ONLY IF Q" points **P → Q**, never Q → P! Other things could still close the account.'],
              ['If the account is closed, the owner never logged in.', 'That is the inverse trap—an account could close for another reason.'],
            ],
            exp: '**"P ONLY IF Q"** translates to **P → Q**: **Active → Logs in** (and contrapositive: *Does not log in → Not active*).',
          },
          {
            stmt: 'The outdoor screen shuts down **UNLESS** the wind drops below 30 km/h.',
            right: 'If the wind does NOT drop below 30 km/h, the outdoor screen shuts down.',
            wrongs: [
              ['If the wind drops below 30 km/h, the outdoor screen shuts down.', 'Watch the word **UNLESS**: "P unless Q" means **If NOT Q, then P**!'],
              ['The outdoor screen stays on whenever the wind is over 30 km/h.', 'That reverses the rule—over 30 km/h triggers the shutdown!'],
            ],
            exp: '**"P UNLESS Q"** means **If NOT Q, then P**: if the wind does *not* drop below 30 km/h, the screen shuts down.',
          },
          {
            stmt: 'A grant is renewed **ONLY IF** the lab submits an annual report.',
            right: 'If the grant is renewed, the lab submitted an annual report (Renewed → Report).',
            wrongs: [
              ['If the lab submits an annual report, the grant is guaranteed to be renewed.', 'Submitting a report is *necessary* (Renewed → Report), not automatically *sufficient*!'],
              ['If the grant is not renewed, the lab failed to submit a report.', 'Inverse trap! The lab could have submitted a report and still lost funding for another reason.'],
            ],
            exp: '**"P ONLY IF Q"** translates to **P → Q**: **Renewed → Report**.',
          },
          {
            stmt: 'The library charges a late fee **UNLESS** the book is returned by Friday.',
            right: 'If the book is NOT returned by Friday, the library charges a late fee.',
            wrongs: [
              ['If the book IS returned by Friday, the library charges a late fee.', '"P UNLESS Q" means **If NOT Q, then P**—returning by Friday avoids the fee!'],
              ['If the library charges a late fee, the book was definitely returned on Saturday.', 'It could have been returned on Monday or never returned at all.'],
            ],
            exp: '**"P UNLESS Q"** means **If NOT Q, then P**: *Not returned by Friday → Late fee*.',
          },
        ];
        const c = rng.pick(cases);
        return {
          text: `Translate this rule cleanly into an **If → Then** arrow:\n\n> *"${c.stmt}"*`,
          columns: 1,
          options: [
            { text: c.right, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          hints: ['Remember: "P ONLY IF Q" = P → Q, and "P UNLESS Q" = not Q → P.'],
          explain: c.exp,
        };
      },
    },
    {
      id: 'rev-cond-chain',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const chains = [
          {
            r1: 'If the server restarts (A), the backup runs (B).',
            r2: 'If the backup runs (B), an alert is logged (C).',
            fact: 'No alert was logged today.',
            right: 'The server did NOT restart today.',
            wrongs: [
              ['The server restarted, but the backup failed.', 'If the server restarted, Rule 1 forces the backup to run, and Rule 2 forces an alert—contradiction!'],
              ['The backup ran without logging an alert.', 'Rule 2 guarantees that whenever the backup runs, an alert is logged.'],
              ['Nothing can be concluded about the server.', 'Something DOES follow! Chain A → B → C and walk backwards via the contrapositive from "not C".'],
            ],
            hints: [
              'Write the chain: Restart (A) → Backup (B) → Alert (C).',
              'Use the contrapositive from "No Alert" (not C) backwards through the arrows.',
            ],
            exp: 'Chain the rules: **Restart → Backup → Alert**. Contrapositive: **No Alert → No Backup → No Restart**.',
          },
          {
            r1: 'A proposal reaches the board (A) ONLY IF Finance approves it (B).',
            r2: 'If Finance approves it (B), Legal signs off (C).',
            fact: 'Legal did NOT sign off on Proposal #7.',
            right: 'Proposal #7 did NOT reach the board.',
            wrongs: [
              ['Finance approved Proposal #7, so it reached the board.', 'If Finance approved it, Rule 2 would force Legal to sign off—contradiction!'],
              ['Proposal #7 reached the board without Finance approval.', 'Rule 1 says a proposal reaches the board *only if* Finance approves it (Board → Finance).'],
              ['Nothing can be concluded about whether it reached the board.', 'Translate "only if" into the chain **Board → Finance → Legal**, then walk backwards via the contrapositive from "not Legal"!'],
            ],
            hints: [
              'Translate Rule 1 ("ONLY IF"): Board (A) → Finance (B). Combined with Rule 2: A → B → C.',
              'Legal did NOT sign off (not C). Walk backwards with the contrapositive!',
            ],
            exp: '"Reaches board ONLY IF Finance approves" means **Board → Finance**. Combined with **Finance → Legal**, we get **Board → Legal**. Since Legal did not sign off, **it did not reach the board**.',
          },
          {
            r1: 'If a shipment is refrigerated (A), it uses Truck Fleet X (B).',
            r2: 'If a shipment uses Truck Fleet X (B), it departs at dawn (C).',
            fact: 'Shipment #9 departed at dawn.',
            right: 'We cannot be sure whether Shipment #9 was refrigerated.',
            wrongs: [
              ['Shipment #9 was definitely refrigerated.', '**Converse trap!** Other non-refrigerated trucks might also depart at dawn (or Fleet X might carry non-refrigerated cargo too).'],
              ['Shipment #9 was definitely NOT refrigerated.', 'Departing at dawn is completely consistent with being refrigerated—it just does not *prove* it.'],
              ['Shipment #9 definitely used Truck Fleet X.', '**Converse trap!** Departing at dawn (C) does not force Fleet X (B).'],
            ],
            hints: [
              'Write the chain: Refrigerated (A) → Fleet X (B) → Dawn (C).',
              'We observed C ("departed at dawn")—the *end* of the arrow. Can you walk backwards from C being true?',
            ],
            exp: 'The chain runs **Refrigerated → Fleet X → Dawn**. Knowing it left at dawn (the end of the arrow) never lets you walk backwards! **We cannot be sure.**',
          },
          {
            r1: 'The crane stops operating (P) UNLESS wind speed stays below 40 km/h (Q).',
            r2: 'If the crane stops operating (P), steel loading pauses (R).',
            fact: 'Wind speed reached 55 km/h (not below 40 km/h).',
            right: 'Steel loading paused.',
            wrongs: [
              ['The crane kept operating normally.', 'Since wind did NOT stay below 40 km/h, "unless" triggers the crane to stop!'],
              ['Steel loading continued while the crane stopped.', 'Rule 2 guarantees that whenever the crane stops, steel loading pauses.'],
              ['Nothing can be concluded about steel loading.', 'Translate "P unless Q" as **not Q → P**, then follow the chain forward through Rule 2!'],
            ],
            hints: [
              'Translate Rule 1 ("UNLESS"): if wind is NOT below 40 km/h → crane stops (P).',
              '55 km/h is not below 40 km/h, so the crane stops—now apply Rule 2!',
            ],
            exp: '"Stops UNLESS wind < 40" means **If wind is NOT below 40 → crane stops**. At 55 km/h the crane stops, and Rule 2 then forces **steel loading to pause**.',
          },
        ];
        const c = rng.pick(chains);
        return {
          text: `Assume BOTH rules hold:\n1. **${c.r1}**\n2. **${c.r2}**\n\nFact: **${c.fact}**\n\nWhat MUST be true?`,
          columns: 1,
          options: [
            { text: c.right, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          hints: c.hints,
          explain: c.exp,
        };
      },
    },
    {
      id: 'teach-slot-ordering',
      type: 'info',
      title: 'Ranking & seating puzzles: build a slot diagram first',
      text: `
        Ordering puzzles ("Who finished 2nd?", "Who sits in the middle?") overwhelm working memory if you try to hold all the clues in your head. Use a **slot diagram** (**1st – 2nd – 3rd – 4th**) and place clues in a smart order:

        1. **Anchor fixed positions first** (*"Sam is 4th"*, *"Maya is not 1st"*).
        2. **Link relative chains next** (*"Ben is ahead of Chloe"* → **B … C**; *"right next to"* → glued block **[A B]**).
        3. **Test what is left**—and notice whether the order is **completely fixed** or leaves two slots flexible!

        :::example
        Four runners (**A, B, C, D**) finish 1st to 4th:
        - **Clue 1:** D finished last → **_ · _ · _ · D**
        - **Clue 2:** B finished ahead of A, and C finished ahead of B → chain **C → B → A**!
        - Only three slots remain, so the full order is locked: **1st C · 2nd B · 3rd A · 4th D**!
        :::
      `,
    },
    {
      id: 'interact-seating-grid',
      type: 'interact',
      title: 'Solve a 4-person ranking on a grid',
      text: `
        Four candidates (**Amara, Ben, Chloe, Devon**) scored 1st, 2nd, 3rd, and 4th (no ties). Use the clues beside the grid to find each person's exact rank!
      `,
      widget: {
        type: 'logic-grid',
        rows: ['Amara', 'Ben', 'Chloe', 'Devon'],
        cols: ['1st', '2nd', '3rd', '4th'],
        clues: [
          '**Devon** did not finish 1st or 2nd, and was not 4th.',
          '**Amara** finished directly ahead of **Chloe**.',
          '**Ben** finished last (4th).',
        ],
        solution: [0, 3, 1, 2],
        autoCross: true,
        alt: 'A 4 by 4 logic grid matching Amara, Ben, Chloe and Devon to 1st, 2nd, 3rd and 4th place.',
      },
      check: (s) => {
        if (s.solved) return true;
        if (!s.complete) return 'Place one tick (✓) in every row of the grid.';
        return 'Anchor Ben = 4th and Devon = 3rd first! Then only 1st and 2nd remain for Amara directly ahead of Chloe.';
      },
      solution: { marks: { '0,0': 'yes', '1,3': 'yes', '2,1': 'yes', '3,2': 'yes' } },
      hints: [
        'Clue 3 locks Ben into 4th. Clue 1 rules out 1st, 2nd and 4th for Devon → Devon must be 3rd!',
        'Only 1st and 2nd are left, and Amara is ahead of Chloe → Amara 1st, Chloe 2nd.',
      ],
      explain: 'Anchoring fixed clues first solves it cleanly: **Ben = 4th**, **Devon = 3rd**, leaving **Amara = 1st** and **Chloe = 2nd**.',
    },
    {
      id: 'rev-ordering-4',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [p1, p2, p3, p4] = rng.sample(PEOPLE, 4);
        const ctx = rng.pick([
          { noun: 'race', slots: ['1st', '2nd', '3rd', '4th'], ahead: 'finished ahead of', behind: 'finished behind', last: 'finished last (4th)', first: 'finished 1st' },
          { noun: 'meeting schedule', slots: ['1st', '2nd', '3rd', '4th'], ahead: 'presents before', behind: 'presents after', last: 'presents last (4th)', first: 'presents 1st' },
          { noun: 'tallest-to-shortest line', slots: ['1st (tallest)', '2nd', '3rd', '4th (shortest)'], ahead: 'is taller than', behind: 'is shorter than', last: 'is shortest (4th)', first: 'is tallest (1st)' },
        ]);
        const pattern = rng.pick(['anchor-last', 'anchor-first']);
        let clues;
        if (pattern === 'anchor-last') {
          clues = [
            `**${p4}** ${ctx.last}.`,
            `**${p2}** ${ctx.ahead} **${p3}**, and **${p1}** ${ctx.ahead} **${p2}**.`,
          ];
        } else {
          clues = [
            `**${p1}** ${ctx.first}.`,
            `**${p3}** ${ctx.behind} **${p2}**, and **${p3}** ${ctx.ahead} **${p4}**.`,
          ];
        }
        const askIdx = rng.pick([1, 2]); // ask 2nd or 3rd!
        const order = [p1, p2, p3, p4];
        const ans = order[askIdx];
        const anchoredIdx = pattern === 'anchor-last' ? 3 : 0;
        const whyWrong = (person, i) => {
          if (i === anchoredIdx) return `Clue 1 already pins **${person}** into **${ctx.slots[i]}**, not ${ctx.slots[askIdx]}!`;
          return `Recheck the chain in Clue 2 for **${person}**—putting ${person} in ${ctx.slots[askIdx]} breaks who stands ahead of or behind them.`;
        };
        return {
          text: `Four people (**${rng.shuffle(order.slice()).join(', ')}**) are ordered from 1st to 4th in a ${ctx.noun} (no ties):\n\n- ${clues[0]}\n- ${clues[1]}\n\nWho is **${ctx.slots[askIdx]}**?`,
          options: order.map((person, i) => ({
            text: person,
            correct: i === askIdx,
            why: i === askIdx ? undefined : whyWrong(person, i),
          })),
          hints: [
            `Start with the anchored person (${pattern === 'anchor-last' ? `${p4} is 4th` : `${p1} is 1st`}).`,
            `Chain the remaining three in order: ${pattern === 'anchor-last' ? `${p1} → ${p2} → ${p3}` : `${p2} → ${p3} → ${p4}`}.`,
          ],
          explain: `Anchoring the fixed slot and chaining the remaining three locks the full order: **1st ${p1} · 2nd ${p2} · 3rd ${p3} · 4th ${p4}**. So **${ans}** is **${ctx.slots[askIdx]}**.`,
        };
      },
    },
    {
      id: 'rev-ordering-5-block',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [a, b, c, d, e] = rng.sample(PEOPLE, 5);
        const askIdx = rng.pick([0, 1, 3]);
        const slots = ['1st', '2nd', '3rd', '4th', '5th'];
        const order = [a, b, c, d, e];
        const ans = order[askIdx];
        const whyWrong = (person) => {
          if (person === e) return `Clue 2 already pins **${e}** to the far right (**5th**)!`;
          if (person === d) return `Clue 3 places **${d}** immediately to the right of ${c} (3rd), which locks ${d} into **4th**!`;
          return `Check Clue 4: **${a}** sits to the left of **${b}** in the two open left-hand seats (1st and 2nd).`;
        };
        return {
          text: `Five people sit in a row of seats numbered **1st to 5th** from left to right:\n\n- **${c}** sits in the middle (**3rd**).\n- **${e}** sits at the far right (**5th**).\n- **${d}** sits immediately to the right of **${c}**.\n- **${a}** sits to the left of **${b}**.\n\nWho sits in seat **${slots[askIdx]}**?`,
          options: [a, b, d, e].map((person) => ({
            text: person,
            correct: person === ans,
            why: person === ans ? undefined : whyWrong(person),
          })),
          hints: [
            `Place the anchored seats first: _ , _ , ${c} (3rd), _ , ${e} (5th).`,
            `${d} is immediately right of ${c} → seat 4th. Only seats 1st and 2nd remain for ${a} left of ${b}!`,
          ],
          explain: `Filling anchored slots gives **1st ${a} · 2nd ${b} · 3rd ${c} · 4th ${d} · 5th ${e}**, so **${ans}** is in seat **${slots[askIdx]}**.`,
        };
      },
    },
    {
      id: 'stretch-could-be',
      type: 'choice',
      stretch: true,
      title: 'Challenge: when the clues do NOT lock every slot',
      gen: (rng) => {
        const [a, b, c, d] = rng.sample(PEOPLE, 4);
        // Clues: a is ahead of b; a is ahead of c; d is behind c.
        // Note: a MUST be 1st! (because b, c, and d via c are all behind a!)
        // Wait: could b be 2nd, 3rd, or 4th? Yes! b vs c and b vs d are NOT fixed!
        // Valid orders: a-b-c-d, a-c-b-d, a-c-d-b.
        return {
          text: `Four candidates (**${rng.shuffle([a, b, c, d]).join(', ')}**) receive distinct ranks from 1st to 4th:\n\n- **${a}** ranks ahead of **${b}**.\n- **${a}** ranks ahead of **${c}**.\n- **${d}** ranks behind **${c}**.\n\nNotice the clues do **NOT** lock every single slot! Which statement **MUST** be true in *every* valid ranking?`,
          columns: 1,
          options: [
            { text: `**${a}** is 1st.`, correct: true },
            { text: `**${d}** is 4th (last).`, why: `Watch out! ${b} could finish behind ${d} (order: ${a}, ${c}, ${d}, ${b}), so ${d} is NOT forced to be last!` },
            { text: `**${b}** ranks ahead of **${c}**.`, why: `Nothing compares ${b} with ${c} directly—order ${a}, ${c}, ${b}, ${d} is completely valid.` },
            { text: `**${c}** is 2nd.`, why: `${b} could sit in 2nd (order: ${a}, ${b}, ${c}, ${d}), pushing ${c} to 3rd.` },
          ],
          hints: [
            `List who is guaranteed to be behind ${a}: ${b} is behind ${a}, ${c} is behind ${a}, and ${d} is behind ${c} (so also behind ${a}!).`,
            `Check if ${b} could slide all the way to 4th place: does ${a} – ${c} – ${d} – ${b} obey all three clues?`,
          ],
          explain: `${b} is behind ${a}, ${c} is behind ${a}, and ${d} is behind ${c} (hence behind ${a} too). With all three others behind **${a}**, **${a} MUST be 1st**! Meanwhile ${b} floats freely (giving valid orders ${a}-${b}-${c}-${d}, ${a}-${c}-${b}-${d}, and ${a}-${c}-${d}-${b}).`,
        };
      },
    },
    {
      id: 'reflect-conditionals',
      type: 'reflect',
      text: 'Given **"If P, then Q"**, state the **contrapositive** (which IS always valid) and the **converse** (which is a trap), using an everyday example of your own.',
      model: 'Example: "If it is a dog (P), it is a mammal (Q)." Valid contrapositive (flip and negate): "If it is NOT a mammal (not Q), it is NOT a dog (not P)." Invalid converse (just flip): "If it is a mammal (Q), it is a dog (P)"—false for cats and whales!',
    },
  ],
  recap: [
    'Given **If P, then Q**: **P → Q** (forward) and **not Q → not P** (**contrapositive**) are ALWAYS valid; **Q → P** (converse) and **not P → not Q** (inverse) are traps.',
    '**"P only if Q"** means **P → Q**; **"P unless Q"** means **not Q → P**.',
    'For ordering and seating puzzles, draw numbered **slots**, anchor fixed clues first, then chain relative clues.',
    'When clues leave slots unfixed, test **multiple valid arrangements** to tell what *must* be true from what only *could* be true.',
  ],
  next: 'Next chapter: step into visual and spatial reasoning—abstract pattern sequences, Raven-style 3×3 matrices, 2D rotations and 3D cube folding.',
};
