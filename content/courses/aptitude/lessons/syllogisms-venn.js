// Aptitude & Cognitive Tests · Lesson 14 · Syllogisms & Euler Circle Diagrams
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

        Take a guess—over half of first-time test takers get tripped up on this exact pattern!
      `,
      shuffle: false,
      options: [
        { text: 'Yes — it MUST follow', why: 'That is the most common syllogism trap! Just because Zaps overlap *some* part of Bleeps does not force them to overlap the Gloops part.' },
        { text: 'No — it does NOT necessarily follow', correct: true },
      ],
      explain: `
        **No—it does NOT follow!** Picture a small circle (**Gloops**) sitting inside a big circle (**Bleeps**). Now draw a third circle (**Zaps**) overlapping the *empty right-hand edge* of Bleeps, without ever touching Gloops.

        Both premises are 100% true, yet zero Gloops are Zaps! In this lesson you will master **circle diagrams** so every syllogism becomes a picture you can see.
      `,
    },
    {
      id: 'teach-four-building-blocks',
      type: 'info',
      title: 'How to draw All, No, and Some as circles',
      text: `
        A **syllogism** gives you two (or more) **premises** (facts to assume true) and asks whether a **conclusion** MUST be true. Draw every category as a circle—called an **Euler diagram** (named after mathematician Leonhard Euler):

        - **All A are B:** Circle A sits **completely inside** Circle B. *(Notice this does NOT force All B to be A—B can have extra room outside A!)*
        - **No A are B:** Circles A and B are **completely separate** (they do not touch). *(This works both ways: No B are A too!)*
        - **Some A are B:** Circles A and B **overlap by at least one member**. *(In logic, **"some"** means **"at least one"**—it could be one, half, or even all!)*

        :::key The Counterexample Rule
        A conclusion is **valid** ONLY if it holds in **every** legal circle drawing of the premises. If you can draw even **one** legal picture that breaks the conclusion, the conclusion **does NOT follow**!
        :::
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
      title: 'The four ironclad patterns that ALWAYS hold',
      text: `
        Now compare with the four core two-premise patterns where **no counterexample is possible**—the conclusion is forced by the circles:

        | Premises | Forced conclusion | Why (in circles) |
        |---|---|---|
        | **All A are B** · **All B are C** | **All A are C** | A sits inside B, which sits inside C |
        | **All A are B** · **No B are C** | **No A are C** | A sits inside B; C cannot touch B, so it cannot touch A |
        | **Some A are B** · **All B are C** | **Some A are C** | The member in the overlap of A and B is carried inside C |
        | **Some A are B** · **No B are C** | **Some A are NOT C** | The member in the overlap of A and B is locked out of C |

        :::warn Two "Some" premises prove NOTHING!
        **Some A are B** and **Some B are C** NEVER proves *"Some A are C"*—A can overlap the left edge of B while C overlaps the right edge of B, with zero contact between A and C!
        :::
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
        caption: 'Any member inside the overlap of A and B is locked out of C, forcing "Some A are NOT C".',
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
          text: `Check the four circle patterns above:\n\n1. **${c.p1}**\n2. **${c.p2}**\n\n**Conclusion:** *"${c.claim}"*\n\nDoes this conclusion **logically follow**?`,
          shuffle: false,
          options: [
            { text: 'Yes — it MUST follow', correct: c.valid, why: c.valid ? undefined : c.why },
            { text: 'No — it does NOT necessarily follow', correct: !c.valid, why: !c.valid ? undefined : c.why },
          ],
          explain: `${c.valid ? '**Valid.** ' : '**Does NOT follow.** '}${c.why}`,
        };
      },
    },
    {
      id: 'teach-reversibility',
      type: 'info',
      title: 'Which single sentences can you safely flip backwards?',
      text: `
        Before combining two premises, test writers often flip a **single sentence** backwards to see if you notice. Check all four single-sentence rules:

        - **No A are B** → **No B are A** (**Always valid ✓** — if two circles never touch, flipping their names says the exact same thing.)
        - **Some A are B** → **Some B are A** (**Always valid ✓** — if two circles overlap, flipping their names says the exact same thing.)
        - **All A are B** → **All B are A** (**NOT valid ✗** — outer circle B can be bigger than A! However, assuming A is not empty, *All A are B* **DOES** guarantee **"Some B are A"** because every member of A sits inside B ✓.)
        - **Some A are NOT B** → **Some B are NOT A** (**NOT valid ✗** — *"Some mammals are NOT dogs"* is true, yet *"Some dogs are NOT mammals"* is completely false!)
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
          text: `Assume BOTH premises below are true:\n\n1. **${sch.p1(A, B)}**\n2. **${sch.p2(B, C)}**\n\n**Conclusion:** *"${sch.claim(A, C)}"*\n\nDoes this conclusion **logically follow**?`,
          shuffle: false,
          options: [
            { text: 'Yes — it MUST follow', correct: sch.valid, why: sch.valid ? undefined : `Watch out! You can draw a counterexample: ${stripVerdict(sch.explain(A, B, C))}` },
            { text: 'No — it does NOT necessarily follow', correct: !sch.valid, why: !sch.valid ? undefined : `No counterexample is possible here! ${stripVerdict(sch.explain(A, B, C))}` },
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
        // Mix workplace syllogisms with real-world belief-bias syllogisms!
        if (rng.bool(0.45)) {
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
          ];
          const b = rng.pick(biasItems);
          return {
            text: `Ignore real-world beliefs and assume BOTH premises below are 100% true:\n\n1. **${b.p1}**\n2. **${b.p2}**\n\n**Claim:** *"${b.claim}"*\n\nDoes this claim **logically follow from the premises alone**?`,
            shuffle: false,
            options: [
              { text: 'Yes — it MUST follow', correct: b.valid, why: b.valid ? undefined : stripVerdict(b.exp) },
              { text: 'No — it does NOT necessarily follow', correct: !b.valid, why: !b.valid ? undefined : stripVerdict(b.exp) },
            ],
            hints: ['Replace the real-world nouns with A, B, and C so your real-life assumptions cannot fool you!'],
            explain: b.exp,
          };
        }
        const [A, B, C] = rng.pick(WORK_TRIOS);
        const sch = rng.pick(SYLLOGISMS);
        return {
          text: `Assume BOTH workplace rules below are true:\n\n1. **${sch.p1(A, B)}**\n2. **${sch.p2(B, C)}**\n\n**Claim:** *"${sch.claim(A, C)}"*\n\nDoes this claim **necessarily follow**?`,
          shuffle: false,
          options: [
            { text: 'Yes — it MUST follow', correct: sch.valid, why: sch.valid ? undefined : stripVerdict(sch.explain(A, B, C)) },
            { text: 'No — it does NOT necessarily follow', correct: !sch.valid, why: !sch.valid ? undefined : stripVerdict(sch.explain(A, B, C)) },
          ],
          hints: [
            `Ignore everyday impressions of "${A}", "${B}", and "${C}"—draw the circles strictly from the two sentences.`,
          ],
          explain: sch.explain(A, B, C),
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
              { text: `All ${C} are ${A}.`, why: `Impossible! ${A} and ${C} cannot overlap at all.` },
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
        const cases = [
          {
            p1: 'All orchids are flowering plants.',
            p2: 'All roses are flowering plants.',
            claim: 'Therefore, some orchids are roses.',
            whyRight: 'Orchids and roses are two separate circles sitting inside the larger "flowering plants" circle (Undistributed Middle).',
            wrongs: [
              ['Because "flowering plants" should be inside "orchids".', 'The premise says ALL orchids are flowering plants—so orchids is the *inner* circle, not the outer one.'],
              ['Because "some" means "all" in logic.', 'In logic, "some" means *at least one*, not *all*.'],
              ['The conclusion actually IS logically valid.', 'Test it! Are any orchids roses? No—both premises are true, yet the conclusion is false!'],
            ],
          },
          {
            p1: 'All bicycles have wheels.',
            p2: 'Some things with wheels have engines.',
            claim: 'Therefore, some bicycles have engines.',
            whyRight: 'The "things with engines" circle can overlap the part of "things with wheels" (like cars and trucks) that lies completely outside "bicycles".',
            wrongs: [
              ['Because no bicycles have wheels.', 'Premise 1 explicitly states that all bicycles have wheels.'],
              ['Because "all" is reversible to "all things with wheels are bicycles".', '"All A are B" is NEVER reversible to "All B are A".'],
              ['The conclusion actually IS logically valid.', 'Even if some electric bikes existed in real life, the *premises* do not prove it—a valid counterexample puts engines only on non-bicycles!'],
            ],
          },
          {
            p1: 'Some pilots speak French.',
            p2: 'Some French speakers live in Montreal.',
            claim: 'Therefore, some pilots live in Montreal.',
            whyRight: 'The pilots who speak French could be a completely different group of French speakers from the ones living in Montreal.',
            wrongs: [
              ['Because no pilots live in Montreal.', 'Not necessarily! The premises leave it *possible*—they just do not *force* it.'],
              ['Because "some" is not reversible.', '"Some A are B" IS reversible ("Some B are A"). The problem is chaining two separate "some" overlaps through a middle group.'],
              ['The conclusion actually IS logically valid.', 'Two "Some" premises can overlap opposite sides of the middle circle without ever meeting!'],
            ],
          },
        ];
        const c = rng.pick(cases);
        return {
          text: `Read this flawed argument:\n\n- ${c.p1}\n- ${c.p2}\n- *${c.claim}*\n\n**Why does the conclusion fail the Euler-circle test?**`,
          columns: 1,
          options: [
            { text: c.whyRight, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          explain: c.whyRight,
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
    '**No** and **Some** can be reversed safely; **All** and **Some … are not** can NEVER be reversed (though *All A are B* guarantees *Some B are A*).',
    'Ignore real-world familiarity (**belief bias**) and watch for the **Undistributed Middle** (*All A are B, All C are B* proves nothing about A and C).',
  ],
  next: 'Next: conquer linear rankings, seating puzzles, deduction grids and If–Then conditional traps.',
};
