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
      title: 'A survey about tea',
      text: `
        Read this two-sentence passage:

        > *A survey of 600 adults found that respondents who drank two cups of green tea daily reported slightly higher afternoon alertness than non-drinkers. The survey did not measure sleep duration or caffeine intake from other drinks.*

        **Statement:** *"Green tea contains caffeine, which explains why the tea drinkers felt more alert."*

        Based **only** on the passage, is this **True**, **False**, or **Cannot Say**?
      `,
      shuffle: false,
      options: [
        { text: 'True', why: 'Even if you know what is in the tea, the survey cannot tell you which ingredient, if any, caused the difference.' },
        { text: 'False', why: 'The passage does not say green tea is caffeine-free either; it simply provides no evidence for the claim.' },
        { text: 'Cannot Say', correct: true },
      ],
      explain: '**Cannot Say.** The survey records a difference in reported alertness. It leaves the explanation open. People who got more sleep might have been more likely to choose tea.',
    },
    {
      id: 'teach-closed-world',
      type: 'info',
      title: 'What can the passage settle?',
      text: `
        Read each statement with the passage alongside it.

        > Every bus on Route 4 is electric. Route 4 runs from Monday to Saturday only.

        - **True** means the passage requires it. A bus operating on Route 4 must be electric.
        - **False** means the passage rules it out. An hourly service on Route 4 on Sundays conflicts with “Monday to Saturday only”.
        - **Cannot Say** means both possibilities fit. Tickets might cost less than train tickets or more. The route and timetable tell us nothing about fares.

        The word *Sunday* never appears in the passage. You can still rule out Sunday buses. Look for what the words imply.
      `,
    },
    {
      id: 'prac-bucket-verdicts',
      type: 'bucket',
      review: true,
      title: 'Sort the verdicts',
      text: 'At Apex Lab, **all senior engineers hold a badge and no interns hold one**. Kim is a senior engineer. Priya is an intern. Sort the claims using only these facts.',
      buckets: ['True', 'False', 'Cannot Say'],
      items: [
        ['Kim holds a badge.', 0],
        ['Priya holds a badge.', 1],
        ['All junior engineers hold a badge.', 2],
        ['No senior engineer at Apex Lab is also an intern.', 0],
        ['Apex Lab employs more interns than senior engineers.', 2],
        ['Every badge holder is an intern.', 1],
      ],
      hints: [
        'Does the passage say anything at all about junior engineers or headcount? If not, that is Cannot Say!',
        'Since ALL senior engineers have a badge and NO interns have one, can someone be both?',
      ],
      explain: 'Kim must have a badge and Priya cannot have one. A senior engineer could never be an intern under both rules. We have no counts, and neither rule says what junior engineers wear.',
    },
    {
      id: 'teach-quantifiers',
      type: 'info',
      title: 'How many people does the sentence cover?',
      text: `
        For these questions, **some** means at least one and **most** means more than half. Neither word gives an upper limit. In conversation you might use “most” to suggest exceptions. Here, count only what it guarantees.

        “Most of our ten riders cycle to work” allows six cyclists, seven, eight, nine or ten. Six is enough to rule out “nobody cycles”. You still cannot tell whether all ten cycle.

        Now try “**Only** members may ride”. Someone who is allowed to ride must be a member. The rule leaves open whether all members can ride. A member might still be too young.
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
            exp: 'Here **most** means **more than half**. That still leaves open whether every update is installed overnight.',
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
      title: 'What changed, and who explained it?',
      text: `
        After a ticket app launched, sales rose 15%. The price also fell.

        You can say sales rose. You cannot tell whether the app caused the rise. A lower price could have helped, and both changes could matter.

        Suppose the passage adds “The manager attributed the increase to the app.” You can now say **the manager credited the app**. You would still need evidence to decide whether the manager was right.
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
    'Can the statement and the passage both be true? If they cannot, answer **False**. If they can, try the opposite statement too.',
    'If the opposite also fits, answer **Cannot Say**. Otherwise the original claim must be **True**.',
    'Here **most** means more than half. **Only members may ride** requires membership but does not guarantee a ride.',
    'Check whether the claim is about a sequence of events, a cause or someone’s account of the cause.',
  ],
  next: 'Next: crack verbal analogies and odd-one-out questions reliably using the Bridge-Sentence Method.',
};
