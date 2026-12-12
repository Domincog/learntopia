// Aptitude & Cognitive Tests · Lesson 12 · True, False, or Cannot Say
import { TFC_ITEMS } from '../helpers-verbal.js';

function tfcStep(item) {
  const opts = [
    { text: 'True', correct: item.answer === 'True', why: item.answer === 'True' ? undefined : item.whyTrue },
    { text: 'False', correct: item.answer === 'False', why: item.answer === 'False' ? undefined : item.whyFalse },
    { text: 'Cannot Say', correct: item.answer === 'Cannot Say', why: item.answer === 'Cannot Say' ? undefined : item.whyCS },
  ];
  return {
    text: `> ${item.passage}\n\n**Statement:** *"${item.statement}"*\n\nBased **only** on the passage, is this statement **True**, **False**, or **Cannot Say**?`,
    shuffle: false,
    options: opts,
    explain: item.explain,
  };
}

export default {
  id: 'verbal-tfc',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Why smart readers miss verbal tests',
      text: `
        Read this two-sentence passage:

        > *A survey of 600 adults found that respondents who drank two cups of green tea daily reported slightly higher afternoon alertness than non-drinkers. The survey did not measure sleep duration or caffeine intake from other drinks.*

        **Statement:** *"Green tea contains caffeine, which explains why the tea drinkers felt more alert."*

        Based **only** on the passage, is this **True**, **False**, or **Cannot Say**? Take a guess!
      `,
      shuffle: false,
      options: [
        { text: 'True', why: 'You used real-world outside knowledge! Look back at the passage: it never even mentions whether green tea contains caffeine—or whether caffeine caused the alertness.' },
        { text: 'False', why: 'The passage does not say green tea is caffeine-free either; it simply provides no evidence for the claim.' },
        { text: 'Cannot Say', correct: true },
      ],
      explain: `
        **Cannot Say.** Even when a statement sounds completely true in real life, verbal reasoning tests obey one strict rule: **only the words on the page count**.

        In this lesson you will learn the exact boundaries of **True**, **False**, and **Cannot Say**, plus the three traps test writers build into every passage.
      `,
    },
    {
      id: 'teach-closed-world',
      type: 'info',
      title: 'The Closed-World Rule: three exact verdicts',
      text: `
        Imagine the passage is the **entire universe**—everything outside it is hidden behind a curtain. Every statement falls into one of three strict buckets:

        - **True:** The statement **must** be true if the passage is true (it repeats, paraphrases, or logically follows from the text).
        - **False:** The statement is **directly contradicted** by the passage (if the passage is true, the statement is impossible).
        - **Cannot Say:** The passage **does not give enough evidence** to prove it true OR prove it false. (Both possibilities stay open!)

        :::example
        Passage: *"Every bus on Route 4 is electric. Route 4 does not run on Sundays."*
        - *"A bus operating on Route 4 is electric."* → **True** (directly forced by "every").
        - *"Route 4 runs an hourly service on Sundays."* → **False** (directly contradicted).
        - *"Route 4 tickets cost less than train tickets."* → **Cannot Say** (ticket prices are never mentioned).
        :::

        :::warn The biggest beginner mistake
        **"Not mentioned" is NEVER False!** If a passage about clinic summaries never mentions prices, *"Online visits are cheaper"* is **Cannot Say**, not False.
        :::
      `,
    },
    {
      id: 'prac-bucket-verdicts',
      type: 'bucket',
      review: true,
      title: 'Sort the verdicts',
      text: `
        Suppose a passage says ONLY: **"All senior engineers at Apex Lab hold a safety badge. No interns hold a safety badge."**

        Sort each statement below into **True**, **False**, or **Cannot Say**.
      `,
      buckets: ['True', 'False', 'Cannot Say'],
      items: [
        ['A senior engineer at Apex Lab holds a safety badge.', 0],
        ['An intern at Apex Lab holds a safety badge.', 1],
        ['Junior engineers at Apex Lab hold a safety badge.', 2],
        ['No senior engineer at Apex Lab is also an intern.', 0],
        ['Apex Lab employs more interns than senior engineers.', 2],
        ['Some interns at Apex Lab hold a safety badge.', 1],
      ],
      hints: [
        'Does the passage say anything at all about junior engineers or headcount? If not, that is Cannot Say!',
        'Since ALL senior engineers have a badge and NO interns have one, can someone be both?',
      ],
      explain: 'Senior engineers having a badge (True) and no overlap with interns (True) follow directly. Interns holding a badge directly contradicts "No interns hold a safety badge" (False). Junior engineers and headcount are never mentioned (Cannot Say).',
    },
    {
      id: 'teach-quantifiers',
      type: 'info',
      title: 'Trap #1: Quantifiers and absolute words',
      text: `
        Verbal reasoning tests hide their sharp edges inside tiny **quantifier words**—words that tell you *how many* or *how often*:

        | Strict / Extreme | Soft / Hedged |
        |---|---|
        | **all, every, always, only, never, none, must** | **some, most, many, often, may, occasionally, usually** |

        Three iron rules save countless points:
        1. **"Most" strictly means "more than half"**—it proves *"more than half"*, does **NOT** prove *"all"*, and strictly speaking does not even rule out *"all"*!
        2. **Soft CANNOT prove Strict:** *"Many commuters cycle"* does **NOT** prove *"Every commuter cycles"* → **Cannot Say**!
        3. **"Only A do B" works one way:** It means **anyone who does B MUST be A** (so a non-A doing B is **False**)—but it does *not* require every A to do B!

        :::example
        Passage: *"Many commuters cycle to work in summer."*
        - *"Every commuter cycles in summer."* → **Cannot Say** ("many" does not prove "every", nor does it strictly forbid it).
        - *"No commuters cycle in summer."* → **False** (directly contradicted by "many").
        - *"At least some commuters cycle in summer."* → **True** ("many" guarantees at least some!).
        :::
      `,
    },
    {
      id: 'rev-quantifier-tfc',
      type: 'choice',
      review: true,
      gen: (rng) => tfcStep(rng.pick(TFC_ITEMS.filter((x) => x.trap === 'quantifier'))),
    },
    {
      id: 'rev-quantifier-implication',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const pairs = [
          {
            fact: 'Most software updates at the bank are installed overnight.',
            ask: 'Which statement MUST be true based only on that sentence?',
            right: 'More than half of the bank’s software updates are installed overnight.',
            wrongs: [
              ['Every software update at the bank is installed overnight.', '"Most" means more than half—not necessarily *every* update.'],
              ['Updates installed during the daytime always cause outages.', 'Outages are never mentioned—do not add outside assumptions.'],
              ['At least one software update is installed during the daytime.', 'Careful! Strictly speaking "most" (more than half) does not rule out *all* updates being overnight, so daytime updates are not strictly proved.'],
            ],
            exp: 'In aptitude tests, **most** strictly means **more than half**—so that is the one statement guaranteed by the sentence.',
          },
          {
            fact: 'Only staff with Level 3 clearance are permitted to enter the server vault.',
            ask: 'Which statement MUST be true based only on that sentence?',
            right: 'Anyone permitted to enter the server vault holds Level 3 clearance.',
            wrongs: [
              ['Everyone with Level 3 clearance enters the server vault every day.', '"Only A are permitted to do B" does NOT mean every A actually goes inside!'],
              ['Level 3 is the highest clearance level in the building.', 'The sentence never says whether Level 4 exists.'],
              ['Some visitors without Level 3 clearance are permitted to enter the server vault with an escort.', 'That directly contradicts the strict word **Only**.'],
            ],
            exp: '**"Only A are permitted to do B"** means **if someone is permitted to do B, they MUST be A** (so anyone permitted in the vault holds Level 3 clearance). It does *not* require every Level 3 holder to go inside.',
          },
          {
            fact: 'None of the bicycles sold in March were returned for repair.',
            ask: 'Which statement is definitely FALSE based on that sentence?',
            right: 'A few bicycles sold in March were returned for repair.',
            wrongs: [
              ['Bicycles sold in April were returned for repair.', 'April is never mentioned, so that is Cannot Say, not False.'],
              ['The shop sold fewer bicycles in March than in February.', 'Sales volume is never mentioned (Cannot Say).'],
              ['Zero bicycles sold in March were returned for repair.', 'That is **True**, not False—it restates "None".'],
            ],
            exp: '**"None"** leaves zero exceptions, so claiming **"a few"** were returned is directly contradicted (**False**).',
          },
          {
            fact: 'Several regional offices piloted a four-day week last autumn.',
            ask: 'Which statement MUST be true based only on that sentence?',
            right: 'At least one regional office piloted a four-day week last autumn.',
            wrongs: [
              ['Most regional offices piloted a four-day week last autumn.', '"Several" means more than two, NOT necessarily more than half ("most").'],
              ['The four-day week increased staff productivity.', 'Productivity is never mentioned (Cannot Say).'],
              ['Every regional office kept the four-day week permanently.', 'Neither "every" nor "permanently" appears in the text.'],
            ],
            exp: '"Several" guarantees **at least one** office ran the pilot—nothing stronger (like "most" or "increased productivity") is supported.',
          },
        ];
        const c = rng.pick(pairs);
        return {
          text: `> *${c.fact}*\n\n${c.ask}`,
          columns: 1,
          options: [
            { text: c.right, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          explain: c.exp,
        };
      },
    },
    {
      id: 'teach-causal-outside',
      type: 'info',
      title: 'Traps #2 & #3: Outside knowledge and "After does NOT mean Because"',
      text: `
        Two more classic traps show up in almost every verbal reasoning passage:

        1. **The Outside-Knowledge Trap:** The test drops a statement that is *true in the real world* (like *"Paris is the capital of France"* or *"Green tea contains caffeine"*)—but never written in the passage. Verdict: **Cannot Say**!
        2. **The Causal Leap ("After does NOT mean Because"):** A passage says *"After the new app launched, ticket sales rose 15%."* A statement claims *"The new app **caused** ticket sales to rise 15%."*
           - Did A happen before B? Yes.
           - Does the text prove A **caused** B (rather than holidays, weather, or lower prices)? **No!** Verdict: **Cannot Say**!

        :::key Quick diagnostic
        Whenever a statement contains **"caused"**, **"because"**, **"solely due to"**, **"proved that"**, or **"resulted from"**, check whether the passage *actually states that cause*, or merely says two things happened around the same time!
        :::
      `,
    },
    {
      id: 'interact-causal-grid',
      type: 'interact',
      title: 'Match each trap to its example',
      text: `
        Three statements commit three different verbal reasoning traps (each one once):
        - **S1:** *"Most buses arrived on time, so every bus arrived on time."*
        - **S2:** *"Green tea contains caffeine."* (on a passage that never mentions caffeine)
        - **S3:** *"Sales rose after the new advert aired, so the advert caused the rise."*

        Use the grid below to match **S1, S2, and S3** to the trap each one commits. Tap cells to mark ✗ (ruled out) and ✓ (match).
      `,
      widget: {
        type: 'logic-grid',
        rows: ['S1', 'S2', 'S3'],
        cols: ['Causal leap', 'Quantifier jump', 'Outside knowledge'],
        clues: [
          'S1 upgrades a soft word ("most") into a strict word ("every").',
          'S2 brings in a real-world fact missing from the passage.',
          'S3 treats one event happening after another as proof of cause.',
        ],
        solution: [1, 2, 0],
        autoCross: true,
        alt: 'A 3 by 3 logic grid matching statements S1, S2 and S3 to Causal leap, Quantifier jump and Outside knowledge.',
      },
      check: (s) => {
        if (s.solved) return true;
        if (!s.complete) return 'Place one tick (✓) in every row of the grid.';
        return 'Check which statement upgrades "most" → "every" (Quantifier jump) and which turns "after" → "caused" (Causal leap).';
      },
      solution: { marks: { '0,1': 'yes', '1,2': 'yes', '2,0': 'yes' } },
      hints: ['S1 upgrades "most" into "every" → Quantifier jump.', 'S2 imports an unstated real-world fact → Outside knowledge.'],
      explain: '**S1** is a **Quantifier jump**, **S2** is **Outside knowledge**, and **S3** is a **Causal leap**. Spotting these three traps turns tricky verbal passages into mechanical checks.',
    },
    {
      id: 'rev-causal-tfc',
      type: 'choice',
      review: true,
      gen: (rng) => tfcStep(rng.pick(TFC_ITEMS.filter((x) => x.trap === 'causal'))),
    },
    {
      id: 'rev-outside-tfc',
      type: 'choice',
      review: true,
      gen: (rng) => tfcStep(rng.pick(TFC_ITEMS.filter((x) => x.trap === 'outside' && !x.taught))),
    },
    {
      id: 'stretch-double-neg',
      type: 'choice',
      stretch: true,
      title: 'Challenge: untangling careful wording',
      gen: (rng) => {
        const cases = [
          {
            passage: 'No applicant who misses the document deadline is shortlisted, unless the admissions board grants a written waiver.',
            statement: 'Every shortlisted applicant either met the document deadline or received a written waiver from the admissions board.',
            answer: 'True',
            whyFalse: 'Re-read the "unless": missing the deadline bars you from the shortlist *except* when you hold a written waiver. So anyone who made the shortlist must have one or the other.',
            whyCS: 'The sentence exhausts the only two ways to reach the shortlist: meeting the deadline, or holding a written waiver.',
            hints: [
              'Break the sentence into two parts: what happens if someone misses the deadline AND has no written waiver?',
              'Since missing the deadline without a waiver blocks shortlisting completely, anyone who IS shortlisted cannot be in that group.',
            ],
            explain: '**True.** Missing the deadline without a written waiver blocks shortlisting. Therefore anyone who *is* shortlisted must either have met the deadline or received a written waiver.',
          },
          {
            passage: 'No applicant who misses the document deadline is shortlisted, unless the admissions board grants a written waiver.',
            statement: 'Every applicant who meets the document deadline is shortlisted.',
            answer: 'Cannot Say',
            whyTrue: 'Meeting the deadline avoids automatic rejection—it does NOT guarantee you get shortlisted (other criteria may apply!).',
            whyFalse: 'The passage does not say anyone who met the deadline was rejected either; it simply never says meeting the deadline is *enough* by itself.',
            hints: [
              'Does the rule say who *is* shortlisted, or only who is *barred* from being shortlisted?',
              'Avoiding disqualification is not the same as being guaranteed a place on the shortlist.',
            ],
            explain: '**Cannot Say.** Meeting the deadline prevents automatic disqualification, but the passage never states that meeting the deadline guarantees being shortlisted.',
          },
          {
            passage: 'No applicant who misses the document deadline is shortlisted, unless the admissions board grants a written waiver.',
            statement: 'An applicant who missed the document deadline without a written waiver was shortlisted.',
            answer: 'False',
            whyTrue: 'Missing the deadline without a waiver directly violates the rule!',
            whyCS: 'The rule explicitly forbids shortlisting anyone who missed the deadline without a written waiver.',
            hints: [
              'Check whether this applicant meets the "unless" exception (a written waiver).',
              'Without a written waiver, missing the deadline directly triggers "No applicant … is shortlisted."',
            ],
            explain: '**False.** That directly contradicts "No applicant who misses the document deadline is shortlisted, unless the admissions board grants a written waiver."',
          },
        ];
        const picked = rng.pick(cases);
        return { ...tfcStep(picked), hints: picked.hints };
      },
    },
    {
      id: 'reflect-tfc',
      type: 'reflect',
      text: 'Explain in one or two sentences the exact difference between **False** and **Cannot Say** on a verbal reasoning test.',
      model: '**False** means the passage *actively contradicts* the statement (both cannot be true together). **Cannot Say** means the passage simply lacks enough information to prove the statement true *or* prove it false—it could go either way.',
    },
  ],
  recap: [
    'Follow the **Closed-World Rule**: judge strictly from the words on the page, never from outside real-world knowledge.',
    '**True** = logically forced by the passage; **False** = directly contradicted; **Cannot Say** = unproven either way ("not mentioned" is Cannot Say, never False!).',
    'Watch **quantifiers** (*all / only / never* vs *most / some / may*): soft words cannot prove extreme words.',
    'Watch **causal leaps**: event B happening *after* event A does not prove A *caused* B.',
  ],
  next: 'Next: crack verbal analogies and odd-one-out questions reliably using the Bridge-Sentence Method.',
};
