// Aptitude & Cognitive Tests · Lesson 14 · Syllogisms & Euler Circle Diagrams
import { PEOPLE } from '../helpers-mental.js';
import { NONSENSE_TRIOS, WORK_TRIOS, SYLLOGISMS } from '../helpers-verbal.js';

export default {
  id: 'syllogisms-venn',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Test your logic instinct',
      text: `
        Assume BOTH statements below are completely true:

        1. **All Gloops are Bleeps.**
        2. **Some Bleeps are Zaps.**

        **Does it logically follow that "Some Gloops are Zaps"?**
      `,
      shuffle: false,
      options: [
        { text: 'Yes, it follows', why: 'Just because Zaps overlap *some* part of Bleeps does not force them to overlap the Gloops part.' },
        { text: 'No, it may fail', correct: true },
      ],
      explain: `
        **No—it does NOT follow!** Picture a small circle (**Gloops**) sitting inside a big circle (**Bleeps**). Now draw a third circle (**Zaps**) overlapping the *empty right-hand edge* of Bleeps, without ever touching Gloops.

        Both premises are 100% true, yet zero Gloops are Zaps!
      `,
    },
    {
      id: 'teach-four-building-blocks',
      type: 'info',
      title: 'How to test a conclusion',
      text: `
        A **syllogism** starts with statements called **premises** and proposes a conclusion. Assume the premises are true. Could the conclusion still be false?

        Draw the groups as circles. This is an **Euler diagram**.

        - **All A are B.** Every member of A is inside B. B might have more members, or the groups could coincide.
        - **No A are B.** The groups share no members.
        - **Some A are B.** At least one person or thing belongs to both. Mark one in the overlap.

        A **counterexample** keeps all the premises true and makes the conclusion false. One such case is enough to show that the conclusion does not follow.
      `,
      figure: {
        type: 'euler-circles', static: true,
        sets: [
          { id: 'A', label: 'All A…', x: 185, y: 120, r: 42, color: 'blue' },
          { id: 'B', label: '…are B', x: 235, y: 120, r: 94, color: 'teal' },
          { id: 'C', label: 'No B are C', x: 430, y: 120, r: 54, color: 'orange' },
        ],
        premises: [
          { kind: 'all', a: 'A', b: 'B', text: 'All A are B' },
          { kind: 'no', a: 'B', b: 'C', text: 'No B are C' },
        ],
        alt: 'Euler diagram showing blue circle A completely inside teal circle B, and orange circle C completely separate from B.',
        caption: 'When A sits inside B and C never touches B, A can never touch C either.',
      },
    },
    {
      id: 'interact-counterexample-1',
      type: 'interact',
      title: 'Build a counterexample yourself',
      text: `
        Premises: **All Gloops are Bleeps**, and **Some Bleeps are Zaps**.
        Claimed conclusion: *"Some Gloops are Zaps."*

        **Slide the orange "Zaps" circle** until **BOTH green premise checks stay ✓** while the claimed conclusion **breaks** (proving it does NOT follow!).
      `,
      widget: {
        type: 'euler-circles',
        sets: [
          { id: 'A', label: 'Gloops', x: 185, y: 120, r: 40, color: 'blue' },
          { id: 'B', label: 'Bleeps', x: 240, y: 120, r: 96, color: 'teal' },
          { id: 'C', label: 'Zaps', x: 245, y: 120, r: 48, color: 'orange', move: 'x', range: [190, 415] },
        ],
        premises: [
          { kind: 'all', a: 'A', b: 'B', text: 'All Gloops are Bleeps' },
          { kind: 'some', a: 'B', b: 'C', text: 'Some Bleeps are Zaps' },
        ],
        claim: { kind: 'some', a: 'A', b: 'C', text: 'Some Gloops are Zaps' },
        alt: 'Interactive Euler circles: blue Gloops inside teal Bleeps, and a movable orange Zaps circle.',
      },
      check: (s) => {
        if (s.counterexample) return true;
        if (!s.premisesOk) return 'You slid Zaps completely outside Bleeps, breaking "Some Bleeps are Zaps"! Pull it slightly left so it still overlaps teal Bleeps without touching blue Gloops.';
        return 'Right now Zaps still overlaps Gloops, so the claim holds. Slide Zaps to the right until it leaves Gloops while still overlapping Bleeps!';
      },
      solution: { x: 340 },
      hints: [
        'Keep orange Zaps overlapping the right side of teal Bleeps.',
        'Move Zaps far enough right that it no longer touches blue Gloops (around 330–375).',
      ],
      explain: 'One counterexample is enough! Because Zaps can overlap the outer part of Bleeps without touching Gloops, **"Some Gloops are Zaps" does NOT follow**.',
    },
    {
      id: 'teach-belief-bias',
      type: 'info',
      title: 'Beware of belief bias and the "Undistributed Middle"',
      text: `
        On aptitude tests, syllogisms use either **nonsense words** (*Gloops, Bleeps*) OR **real words** designed to tempt you into judging whether a sentence sounds true in real life instead of whether it *follows from the premises* (**belief bias**).

        Watch out for the **Undistributed Middle** trap—named because the shared middle group (like *mammals*) is never forced to connect the two outer groups:
        - *"All **cats** are mammals."* (Cats sit inside Mammals.)
        - *"All **dogs** are mammals."* (Dogs sit inside Mammals.)
        - Does that prove *"Some cats are dogs"*? **Of course not!** Two separate circles can happily sit inside the same big circle without ever touching.

        Now swap in unfamiliar words—*"All Tarks are Vems. All Lons are Vems. Therefore some Tarks are Lons."*—and notice it is the **exact same invalid shape**!
      `,
    },
    {
      id: 'interact-undistributed-middle',
      type: 'interact',
      title: 'Break the Undistributed Middle',
      text: `
        Premises: **All Flips are Nobs**, and **All Krens are Nobs**.
        Claimed conclusion: *"Some Flips are Krens."*

        **Slide "Krens"** so it stays **completely inside Nobs** while pulling **completely away from Flips**—creating a counterexample!
      `,
      widget: {
        type: 'euler-circles',
        sets: [
          { id: 'B', label: 'Nobs', x: 280, y: 120, r: 105, color: 'teal' },
          { id: 'A', label: 'Flips', x: 225, y: 120, r: 38, color: 'blue' },
          { id: 'C', label: 'Krens', x: 255, y: 120, r: 38, color: 'orange', move: 'x', range: [215, 365] },
        ],
        premises: [
          { kind: 'all', a: 'A', b: 'B', text: 'All Flips are Nobs' },
          { kind: 'all', a: 'C', b: 'B', text: 'All Krens are Nobs' },
        ],
        claim: { kind: 'some', a: 'A', b: 'C', text: 'Some Flips are Krens' },
        alt: 'Interactive Euler circles with blue Flips and movable orange Krens inside large teal Nobs circle.',
      },
      check: (s) => {
        if (s.counterexample) return true;
        if (!s.premisesOk) return 'You moved Krens outside the teal Nobs boundary, breaking "All Krens are Nobs"! Tuck it back inside Nobs.';
        return 'Krens still overlaps Flips. Slide Krens further right inside Nobs so the two small circles do not touch.';
      },
      solution: { x: 330 },
      hints: ['Keep orange Krens fully inside teal Nobs, on the right half away from blue Flips.'],
      explain: 'Both **Flips** and **Krens** sit inside **Nobs** without touching—proving that sharing a bigger category never forces two smaller categories to overlap!',
    },
    {
      id: 'teach-valid-patterns',
      type: 'info',
      title: 'Track one member through both rules',
      text: `
        | Premises | What follows | Why |
        |---|---|---|
        | All A are B. All B are C. | All A are C. | Each A is in B, so it is in C. |
        | All A are B. No B are C. | No A are C. | Each A is in B, outside C. |
        | Some A are B. All B are C. | Some A are C. | The member in both A and B must be in C. |
        | Some A are B. No B are C. | Some A are outside C. | The member in both A and B cannot be in C. |

        Two **some** statements cannot link A to C. Ali runs and sings. Jo sings and dances. So some runners sing and some singers dance, yet nobody runs and dances.
      `,
      figure: {
        type: 'euler-circles', static: true,
        sets: [
          { id: 'A', label: 'A', x: 170, y: 120, r: 58, color: 'blue' },
          { id: 'B', label: 'B', x: 255, y: 120, r: 58, color: 'teal' },
          { id: 'C', label: 'C', x: 420, y: 120, r: 54, color: 'orange' },
        ],
        premises: [
          { kind: 'some', a: 'A', b: 'B', text: 'Some A are B' },
          { kind: 'no', a: 'B', b: 'C', text: 'No B are C' },
        ],
        alt: 'Euler diagram showing blue circle A overlapping teal circle B, while orange circle C sits separate from B.',
        caption: 'The last row of the table as a picture. Anyone in both A and B is outside C, so some A are not C.',
      },
    },
    {
      id: 'prac-valid-pattern-check',
      type: 'choice',
      gen: (rng) => {
        const cases = [
          {
            p1: 'Some pilots speak French.',
            p2: 'Some French speakers live in Lyon.',
            claim: 'Some pilots live in Lyon.',
            valid: false,
            why: 'Two "Some" premises can overlap opposite edges of the middle circle ("French speakers"), so A and C never have to meet!',
          },
          {
            p1: 'Some musicians are teachers.',
            p2: 'All teachers hold a badge.',
            claim: 'Some musicians hold a badge.',
            valid: true,
            why: 'The musician inside the "teachers" circle is carried along inside the "badge holders" circle—so this MUST follow.',
          },
          {
            p1: 'Some bikes are electric.',
            p2: 'No electric vehicles use petrol.',
            claim: 'Some bikes do NOT use petrol.',
            valid: true,
            why: 'The bike inside the "electric" circle is completely locked out of "uses petrol"—so at least some bikes do NOT use petrol!',
          },
          {
            p1: 'All interns are trainees.',
            p2: 'No trainees hold vault keys.',
            claim: 'No interns hold vault keys.',
            valid: true,
            why: 'Interns sit completely inside trainees, which never touch vault-key holders—so no intern can hold a vault key.',
          },
        ];
        const c = rng.pick(cases);
        return {
          text: `Assume these two statements hold.\n\n1. **${c.p1}**\n2. **${c.p2}**\n\n**Conclusion:** *"${c.claim}"*\n\nDoes this conclusion **logically follow**?`,
          shuffle: false,
          options: [
            { text: 'Yes, it follows', correct: c.valid, why: c.valid ? undefined : c.why },
            { text: 'No, it may fail', correct: !c.valid, why: !c.valid ? undefined : c.why },
          ],
          explain: `${c.valid ? '**Valid.** ' : '**Does NOT follow.** '}${c.why}`,
        };
      },
    },
    {
      id: 'teach-reversibility',
      type: 'info',
      title: 'When can you switch the groups?',
      text: `
        “No runners are singers” and “no singers are runners” both say the groups share nobody. “Some runners are singers” and “some singers are runners” both say they share at least one member.

        Now try **all**. Every apple is a fruit. A pear shows that the reverse fails. And “some fruits are not apples” does nothing to prove that some apples are not fruits.

        One detail matters in logic. A rule such as “all winners receive a prize” can hold in a contest with **no winners**. To conclude that some prize recipients are winners, you also need evidence of at least one winner.
      `,
    },
    {
      id: 'prac-reversible-bucket',
      type: 'bucket',
      review: true,
      title: 'Which single-sentence flips are valid?',
      text: 'Sort each logical flip by whether it is **Always valid** or **NOT valid**.',
      buckets: ['Always valid', 'NOT valid'],
      items: [
        ['"No A are B" → "No B are A"', 0],
        ['"All A are B" → "All B are A"', 1],
        ['"Some A are B" → "Some B are A"', 0],
        ['"Some A are not B" → "Some B are not A"', 1],
        ['"All A are B" → "Some B are A" (assuming A is not empty)', 0],
        ['"Some A are B" → "All A are B"', 1],
      ],
      hints: [
        'Test "Some A are not B" with A = mammals, B = dogs: some mammals are not dogs (true!), yet are some dogs not mammals? False!',
        'Test "All A are B" with A = apples, B = fruit: does that make *some* fruit apples? Yes! Does it make *all* fruit apples? No!',
      ],
      explain: '**No** and **Some** are symmetric, and **All A are B** implies **Some B are A** (assuming A has members). **All A are B → All B are A**, **Some A are not B → Some B are not A**, and **Some → All** are all invalid!',
    },
    {
      id: 'rev-nonsense-syllogism',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [A, B, C] = rng.pick(NONSENSE_TRIOS);
        const sch = rng.pick(SYLLOGISMS);
        const stripVerdict = (s) => s.replace(/^\*\*[^*]+\*\*\s*/, '');
        return {
          text: `Assume these two statements hold.\n\n1. **${sch.p1(A, B)}**\n2. **${sch.p2(B, C)}**\n\n**Conclusion:** *"${sch.claim(A, C)}"*\n\nDoes this conclusion **logically follow**?`,
          shuffle: false,
          options: [
            { text: 'Yes, it follows', correct: sch.valid, why: sch.valid ? undefined : `Try this counterexample. ${stripVerdict(sch.explain(A, B, C))}` },
            { text: 'No, it may fail', correct: !sch.valid, why: !sch.valid ? undefined : `${stripVerdict(sch.explain(A, B, C))}` },
          ],
          hints: [
            `Sketch the circles for ${A}, ${B}, and ${C}. Can you satisfy both premises while breaking "${sch.claim(A, C)}"?`,
          ],
          explain: sch.explain(A, B, C),
        };
      },
    },
    {
      id: 'rev-work-syllogism',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const stripVerdict = (s) => s.replace(/^\*\*[^*]+\*\*\s*/, '');
        const biasItems = [
          {
            p1: 'All clouds are made of copper.',
            p2: 'All rainmakers are clouds.',
            claim: 'All rainmakers are made of copper.',
            valid: true,
            exp: '**Valid.** Ignore real-world belief bias! Even though clouds are not made of copper in real life, if *All rainmakers are clouds* and *All clouds are made of copper*, the circles force *All rainmakers are made of copper*.',
          },
          {
            p1: 'All roses are flowers.',
            p2: 'Some flowers fade quickly.',
            claim: 'Some roses fade quickly.',
            valid: false,
            exp: '**Does NOT follow.** Even though real roses do fade quickly, those two premises alone allow the "fading flowers" circle to overlap only non-roses (like lilies) while staying completely outside "roses"!',
          },
          {
            p1: 'No fish live in oceans.',
            p2: 'All salmon are fish.',
            claim: 'No salmon live in oceans.',
            valid: true,
            exp: '**Valid.** Defeat belief bias! Even though the first premise is absurd in real life, assuming BOTH premises are true locks Salmon inside Fish, completely separated from Oceans.',
          },
          {
            p1: 'All squares are polygons.',
            p2: 'All rectangles are polygons.',
            claim: 'Some squares are rectangles.',
            valid: false,
            exp: '**Does NOT follow.** In real geometry squares *are* rectangles, but from **these two premises alone** (Undistributed Middle!), two circles inside "polygons" are never forced to touch!',
          },
          {
            p1: 'All birds can fly.',
            p2: 'All penguins are birds.',
            claim: 'All penguins can fly.',
            valid: true,
            exp: '**Valid.** The first premise is false in real life, but if both were true every penguin would be among the birds, and so among the fliers.',
          },
          {
            p1: 'No trains are planes.',
            p2: 'No planes run on rails.',
            claim: 'Some trains run on rails.',
            valid: false,
            exp: '**Does NOT follow.** The claim is true in real life, but the premises only say that planes are not trains and do not run on rails. Neither links trains to rails.',
          },
          {
            p1: 'Some mammals are whales.',
            p2: 'No whales live on land.',
            claim: 'Some mammals do not live on land.',
            valid: true,
            exp: '**Valid.** The mammals that are whales cannot be among the things that live on land.',
          },
          {
            p1: 'Some teachers are parents.',
            p2: 'Some parents are tired.',
            claim: 'Some teachers are tired.',
            valid: false,
            exp: '**Does NOT follow.** The tired parents could be different people from the parents who teach.',
          },
        ];
        const b = rng.pick(biasItems);
        return {
          text: `Assume the two statements hold, even if they sound unlikely.\n\n1. **${b.p1}**\n2. **${b.p2}**\n\n**Claim:** *"${b.claim}"*\n\nDoes this claim **logically follow from the premises alone**?`,
          shuffle: false,
          options: [
            { text: 'Yes, it follows', correct: b.valid, why: b.valid ? undefined : stripVerdict(b.exp) },
            { text: 'No, it may fail', correct: !b.valid, why: !b.valid ? undefined : stripVerdict(b.exp) },
          ],
          hints: ['Replace the real-world nouns with A, B, and C so your real-life assumptions cannot fool you!'],
          explain: b.exp,
        };
      },
    },
    {
      id: 'rev-must-be-true',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [A, B, C] = rng.pick([...NONSENSE_TRIOS, ...WORK_TRIOS]);
        const variant = rng.pick(['all-no', 'some-all', 'some-no']);
        if (variant === 'all-no') {
          return {
            text: `Premises:\n1. **All ${A} are ${B}.**\n2. **No ${B} are ${C}.**\n\nWhich conclusion **MUST** be true?`,
            columns: 1,
            options: [
              { text: `No ${A} are ${C}.`, correct: true },
              { text: `All ${B} are ${A}.`, why: 'Never reverse "All A are B"—B can be larger than A.' },
              { text: `Some ${A} are ${C}.`, why: `Impossible! ${A} sits inside ${B}, which is completely separate from ${C}.` },
              { text: `All ${C} are ${A}.`, why: `Any member of ${C} lies outside ${A}. The rules allow members of ${C}, so they cannot guarantee this claim.` },
            ],
            explain: `Since **${A}** sits completely inside **${B}**, and **${B}** never touches **${C}**, **No ${A} are ${C}** must hold.`,
          };
        }
        if (variant === 'some-all') {
          return {
            text: `Premises:\n1. **Some ${A} are ${B}.**\n2. **All ${B} are ${C}.**\n\nWhich conclusion **MUST** be true?`,
            columns: 1,
            options: [
              { text: `Some ${A} are ${C}.`, correct: true },
              { text: `All ${A} are ${C}.`, why: `Only *some* ${A} are guaranteed to be in ${B}; the rest of ${A} may sit outside ${C}.` },
              { text: `All ${C} are ${B}.`, why: '"All B are C" does not reverse to "All C are B".' },
              { text: `No ${A} are ${C}.`, why: `Contradicts the overlap! Any member of ${A} inside ${B} is automatically inside ${C}.` },
            ],
            explain: `At least one member of **${A}** sits inside **${B}**, and every member of **${B}** sits inside **${C}**—so that member is in both ${A} and ${C}: **Some ${A} are ${C}**.`,
          };
        }
        return {
          text: `Premises:\n1. **Some ${A} are ${B}.**\n2. **No ${B} are ${C}.**\n\nWhich conclusion **MUST** be true?`,
          columns: 1,
          options: [
            { text: `Some ${A} are NOT ${C}.`, correct: true },
            { text: `No ${A} are ${C}.`, why: `Too strong! The part of ${A} *outside* ${B} is still free to overlap ${C}.` },
            { text: `All ${A} are ${B}.`, why: '"Some A are B" only guarantees at least one, not all.' },
            { text: `Some ${C} are ${B}.`, why: `Directly contradicts "No ${B} are ${C}".` },
          ],
          explain: `Any member of **${A}** sitting inside **${B}** cannot belong to **${C}** (since ${B} and ${C} never touch). So **Some ${A} are NOT ${C}** must be true—though other members of ${A} outside ${B} *might* still be in ${C}!`,
        };
      },
    },
    {
      id: 'rev-counterexample-diagnose',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [a, b, c, d] = rng.sample(PEOPLE, 4);
        const all = rng.bool();
        const runners = all ? [a] : [a, b];
        const runnerText = runners.join(' and ');
        const rule = all ? 'All runners sing.' : 'Some runners sing.';
        const names = (pair) => rng.shuffle(pair).join(' and ');
        const lists = (singers, dancers) => `Singers — ${names(singers)}. Dancers — ${names(dancers)}.`;
        return {
          text: `The complete list of runners is **${runnerText}**. You are told two facts.\n\n- ${rule}\n- Some singers dance.\n\nWhich lists keep **both facts true** but disprove “Some runners dance”? Each list names everyone in that group.`,
          columns: 1,
          options: [
            { text: lists([a, c], [c, d]), correct: true },
            { text: lists([a, c], [a, d]), why: `${a} runs and dances. That makes the conclusion true.` },
            { text: lists([c, d], [c, d]), why: 'The singers include no runners. The first fact fails.' },
            { text: lists([a, b], [c, d]), why: 'No name appears in both lists. The second fact fails.' },
          ],
          hints: [
            'If the conclusion is false, which names cannot appear in the dance list?',
            `Look for a singer who dances but does not run. Check that ${a} also sings.`,
          ],
          explain: `${a} runs and sings. ${c} sings and dances. The only dancers are ${c} and ${d}, so no runner dances. Both facts hold and the conclusion fails.`,
        };
      },
    },
    {
      id: 'stretch-three-premise',
      type: 'choice',
      stretch: true,
      title: 'Challenge: three-premise chain',
      gen: (rng) => {
        const [A, B, C] = rng.pick(NONSENSE_TRIOS);
        const D = rng.pick(['Mels', 'Dors', 'Kits', 'Vors']);
        const mode = rng.pick(['chain-no', 'chain-some']);
        if (mode === 'chain-no') {
          return {
            text: `Assume ALL THREE premises are true:\n\n1. **All ${A} are ${B}.**\n2. **All ${B} are ${C}.**\n3. **No ${C} are ${D}.**\n\nWhich conclusion **MUST** be true?`,
            columns: 1,
            options: [
              { text: `No ${A} are ${D}.`, correct: true },
              { text: `All ${C} are ${A}.`, why: `Never reverse an "All" chain—${A} sits inside ${B} inside ${C}, not the reverse.` },
              { text: `Some ${B} are ${D}.`, why: `Impossible! ${B} is inside ${C}, and no ${C} touches ${D}.` },
              { text: `All ${D} are ${B}.`, why: `Impossible! ${D} is completely separate from ${C} (and everything inside ${C}).` },
            ],
            hints: [`Draw nested circles: ${A} inside ${B} inside ${C}, and ${D} completely outside ${C}.`],
            explain: `Nest the circles: **${A}** sits inside **${B}**, which sits inside **${C}**, while **${D}** sits completely outside **${C}**. Therefore **${A}** cannot touch **${D}** either: **No ${A} are ${D}**.`,
          };
        }
        return {
          text: `Assume ALL THREE premises are true:\n\n1. **Some ${A} are ${B}.**\n2. **All ${B} are ${C}.**\n3. **All ${C} are ${D}.**\n\nWhich conclusion **MUST** be true?`,
          columns: 1,
          options: [
            { text: `Some ${A} are ${D}.`, correct: true },
            { text: `All ${A} are ${D}.`, why: `Only *some* ${A} are inside ${B}; the rest of ${A} could sit completely outside ${D}.` },
            { text: `All ${D} are ${B}.`, why: `Never reverse "All": ${D} is the *outermost* circle.` },
            { text: `No ${A} are ${D}.`, why: `Impossible! The member of ${A} inside ${B} is carried into ${C} and then into ${D}.` },
          ],
          hints: [`Follow the member of ${A} that sits inside ${B}: where do Premises 2 and 3 force it to go?`],
          explain: `At least one member of **${A}** sits inside **${B}**, which sits inside **${C}**, which sits inside **${D}**—so that member is guaranteed to be in **${D}**: **Some ${A} are ${D}**.`,
        };
      },
    },
    {
      id: 'reflect-syllogism',
      type: 'reflect',
      text: 'In your own words: when checking whether a syllogism conclusion is valid, why should you actively **try to BREAK the conclusion** with your circle diagram rather than trying to make it look true?',
      model: 'A valid conclusion must hold in *every* legal diagram of the premises. Finding one drawing where it looks true proves only that it is *possible*, whereas finding even one legal drawing where it fails immediately proves the conclusion is invalid.',
    },
  ],
  recap: [
    'Draw **All A are B** (A inside B), **No A are B** (separate), and **Some A are B** (at least one overlap).',
    'Test validity by trying to **build a counterexample**: one legal diagram that breaks the conclusion proves it does NOT follow.',
    'You can swap the groups in “no A are B” and “some A are B”. For “all A are B” to guarantee *some B are A*, you also need at least one A.',
    'If A and C both belong to B, they can still be separate groups. Test the rules even when you already believe the conclusion.',
  ],
  next: 'Next: linear rankings, seating puzzles, deduction grids and If–Then conditional traps.',
};
