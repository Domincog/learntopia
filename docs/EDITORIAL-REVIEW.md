# Editing for the learner

A review guide for Learntopia’s lessons, practice questions and interface. Written for the December 2026 editorial pass. Use it alongside [Authoring](AUTHORING.md), [Learning science](LEARNING-SCIENCE.md) and [Health, money and psychology](HEALTH.md).

Start with a particular reader on a particular screen. What are they trying to work out? A new learner deciding whether to start algebra needs different help from someone who has just made the same sign error twice. A third person may see that question in a review a month later, without the lesson around it.

A common complaint about AI-assisted writing is that it sounds the same wherever you encounter it. Three habits make that particularly costly in a course. An introduction can promise a result before the learner has tried anything. An explanation can praise an answer the learner never gave. A summary can repeat the introduction when the learner needs a way to check their work. Each has the same practical test. Read it with the actual answer, current screen and next action in view.

For a quick decision, go to the [rubric](#decision-rubric). For the review records, see [the learner review](#learner-review-for-1200), [website pages](#website-review-for-1142) and [coverage by course](#coverage-by-course).

## What we can learn from readers

### When the prose gets in the way

- In [Aspire’s documentation discussion](https://github.com/microsoft/aspire.dev/issues/81), a reader objected to an opening sequence that seemed to do needless work. They also pointed to examples that didn’t work. Check the sequence against the actual experience. A smooth explanation of the wrong sequence still wastes someone’s time.
- A [longtime Asterinas reader](https://github.com/asterinas/asterinas/issues/3831) described how excessive length, emotion and occasional errors in prominent writing undermined their confidence in a project they respected. An unearned claim on the first screen can cast doubt on the careful work behind it.
- In an [OpenTelemetry example](https://github.com/open-telemetry/opentelemetry-dotnet/issues/5747), a user wanted a simpler path to a working result. The older example included a configuration they actually needed. A useful edit might *restore* a detail.
- [One reader of an analytics page](https://github.com/andytait/cohort-005-project/issues/23) reacted strongly to repeated em dashes. That tells us something about how repetition can sound to one person. A dash can also mark an interruption, a range or a missing value. Look at the sentence before touching the punctuation.

These are individual public reports. They help identify failure modes. They cannot tell us how often Learntopia users share a preference.

### How attempts to fix the voice go wrong

The [Humanizer pattern list](https://github.com/blader/humanizer/blob/a32f24407364c74c812b43c15926d638bee1e072/README.md) collects examples of staged openings, dramatic endings, generic claims of importance, strained contrasts, artificial groupings and vague attribution. Its own readers describe three distinct risks.

1. [Overexplaining](https://github.com/blader/humanizer/issues/269) can survive a change of vocabulary. Check how much the reader already knows at that point.
2. [Overcorrection](https://github.com/blader/humanizer/issues/93) can remove fragments and distinctive details that give a writer a voice. Keep a teacher’s good short question, even if it breaks a style rule.
3. [Invented specifics](https://github.com/blader/humanizer/issues/306) can slip in when a rewrite tries to sound more concrete. A newly specific date, example, cause or audience needs support. Use details already present in the lesson or visible in the app.

The [web design catalogue by yetone](https://github.com/yetone/kill-ai-slop/blob/f6e2ae32b30443ec7bd0da4da971ee18d8f8ffcb/website/src/data/catalogue.ts) illustrates recurring page furniture, from little labels that repeat the heading to decorative status signals and rows of impressive-sounding badges. A [documentation team’s editorial plan](https://github.com/juanmicrosoft/calor/issues/1326) points to a related problem with promotional certainty and comparisons to alternatives nobody proposed. Both are examples of editorial judgement. Neither establishes that a visual style is inherently bad. Here, a “Beginner” label helps someone choose. A streak indicator reports something real. Lem is a familiar guide. Removing them would need a separate reason.

### Why there is no word blacklist

[Kobak and colleagues’ published analysis and data](https://github.com/berenslab/llm-excess-vocab/blob/53db991afc251782106cd817a1c3fa47a4d41781/README.md) track changes in word use across biomedical abstracts. Their [annotated data](https://github.com/berenslab/llm-excess-vocab/blob/53db991afc251782106cd817a1c3fa47a4d41781/results/excess_words.csv) include words such as “delve”, “pivotal” and “underscore”. A change in frequency across a large collection says little about the value of an individual sentence. In a programming lesson, “underscore” might be precisely the word being taught.

[Liang and colleagues](https://github.com/weixin-liang/ChatGPT-Detector-Bias/blob/1d05ed8242d4694a0ed7b73a79c52be8864470f9/README.md) report false positives for writers whose first language is not English and show how changes in phrasing can defeat detectors. Do not use an authorship score, a word count or a punctuation count to accept or reject a passage. Nobody needs to prove how a sentence was written.

[Research on models echoing a user’s position](https://github.com/anthropics/evals/blob/84fcc677e52e1902d696c32cd1a6b663e70d3993/sycophancy/README.md) uses questions paired with different user views. It does not measure the effect of praise on students. It does suggest a useful check here. Would the same feedback still be truthful if the learner had chosen a different answer? In Learntopia, an explanation can appear after both a right and a wrong answer.

### What helps on a real screen

- In [18F’s account of testing a site with children](https://github.com/18F/18f.gsa.gov/blob/292605ab095af8e70e2087aca63c2319ce892a4c/content/posts/2016-10-26-writing-for-web-easy-writing-for-users-not.md), even a word adults took for granted, “envelope”, caused trouble. Look for unstated knowledge. A shorter word can still be unfamiliar.
- [Testers on the election information site](https://github.com/18F/18f.gsa.gov/blob/292605ab095af8e70e2087aca63c2319ce892a4c/content/posts/2015-12-17-plain-language-betafec-new-content-design.md) valued a short synopsis that helped them choose a destination, and a glossary. [The ADA content project](https://github.com/18F/18f.gsa.gov/blob/292605ab095af8e70e2087aca63c2319ce892a4c/content/posts/2022-07-13-content-design-ada.md) kept definitions and examples where legal distinctions mattered. Keep the useful preview and the definition that makes a distinction possible.
- The [18F guide to concision](https://github.com/18F/content-guide/blob/1b1723d3d5b8f91d92c16487c88b56265dc0ec3a/_pages/our-approach/be-concise.md) and its [plain language guidance](https://github.com/18F/content-guide/blob/1b1723d3d5b8f91d92c16487c88b56265dc0ec3a/_pages/our-approach/plain-language.md) make a case for being specific, friendly and direct. Their [guidance on duplication](https://github.com/18F/content-guide/blob/1b1723d3d5b8f91d92c16487c88b56265dc0ec3a/_pages/our-approach/avoid-duplication.md) applies to competing copies of the same information. Scheduled retrieval serves a different purpose.
- W3C’s cognitive accessibility patterns recommend [clear words](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o3p01-clear-words.html), [concrete language](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o3p04-literal-language.html), [short chunks](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o3p05-succinct-text.html) and [explicit steps](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o3p09-separated-instructions.html). Their guidance on [limiting distractions](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o5p03-manageable-quantity.html) sits alongside [giving feedback](https://github.com/w3c/coga/blob/f15bbd18d18f2acc32b94fe9b54f4519e2781ec5/design-guide/o4p10-status-feedback.html). Removing a confirmation can leave someone wondering whether their work was saved.
- Check [headings and labels](https://github.com/w3c/wcag/blob/1c963c2e30c429e04071ce0d4d564f2382642d29/understanding/20/headings-and-labels.html) and [input instructions](https://github.com/w3c/wcag/blob/1c963c2e30c429e04071ce0d4d564f2382642d29/understanding/20/labels-or-instructions.html) independently. A reader navigating by heading or listening to a control may never encounter the nearby introduction.
- The GOV.UK Design System gives practical tests for [buttons](https://github.com/alphagov/govuk-design-system/blob/658d4a32cfd1d53e18435d81f87616d95f390976/src/components/button/index.md) and [errors](https://github.com/alphagov/govuk-design-system/blob/658d4a32cfd1d53e18435d81f87616d95f390976/src/components/error-message/index.md). Say what pressing the button does. For a fixable problem, explain what happened and how to fix it. [GitHub’s documentation style guide](https://github.com/github/docs/blob/9fb65586695730468eb620cc391d312f00094793/content/contributing/style-guide-and-content-model/style-guide.md) places actions near the step where they are useful.
- The Carpentries’ instructor materials on [memory](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/05-memory.md), [expertise](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/04-expertise.md) and [motivation](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/08-motivation.md) distinguish unhelpful load from worthwhile practice. Words like “just” can suggest the learner should already find a task easy. Keep the steps an expert performs without thinking.

The sources above were read through public repositories, research materials and issue discussions. The usability reports concern other sites. This review did not include interviews with Learntopia learners. Treat feedback from actual learners as stronger evidence when it becomes available.

## Checklist for a close read

Look for the following problems. A match starts a question. It does not authorise an edit.

### Choosing a course or starting a task

- [ ] Could the headline advertise a bank, a fitness app and a school equally well? Try naming what the learner does here.
- [ ] Does the sentence under a heading merely repeat the heading? Look for a useful distinction such as time, level, prerequisite or example.
- [ ] Does a page make several promises about a result the app cannot guarantee? State the behaviour the learner can actually observe.
- [ ] Does the page claim a method is research-backed without saying how it works? Explain one observable feature or link to the evidence where appropriate.
- [ ] Is a benefit repeated in a badge, a button and a paragraph in the same glance? Keep reassurance where it answers a real concern, especially cost, privacy and sign-up.
- [ ] Does a slogan occupy space needed for the subject or task? Check the first phone screen as well as the desktop layout.
- [ ] Are labels, counters, chips, illustrations or several equally prominent actions competing for attention? Identify the decision each supports. Flag structural issues separately.
- [ ] Are course cards all promising confidence or mastery? Look for an actual thing the learner will solve, draw, compare or build.
- [ ] Does a call to action lead somewhere unexpected? Check setup, preview, resume, review, export and reset separately.
- [ ] Does an empty state offer generic encouragement when the user needs to know what creates the first item?

### Teaching an idea

- [ ] Does the opening announce a journey, a dive, a revelation or an exciting lesson before saying anything about the subject?
- [ ] Does a rhetorical question get immediately answered without giving the learner anything to consider? Keep real predictions and curiosity that the example resolves.
- [ ] Is an important concept introduced through a vague claim of importance? See if the example already demonstrates the consequence.
- [ ] Is there a manufactured contrast? Keep contrasts that separate commonly confused concepts, identify a misconception or state an exception.
- [ ] Does a list have three items because it sounds satisfying? Check whether each item adds a distinct case. Keep genuine classifications and complete procedures.
- [ ] Does a metaphor require more explanation than the concept? Keep an analogy when the correspondence is explained and its limits are clear.
- [ ] Has the text renamed the same thing several times for variety? A beginner may reasonably assume two names mean two objects.
- [ ] Does an abstract phrase hide who acts, what changes or which way a quantity moves?
- [ ] Does a term appear before a beginner could understand it? Preserve the idea, its technical name and the example linking them.
- [ ] Is an essential operation buried under “obviously”, “simply”, “easy” or “as everyone knows”? Check whether “just” has a precise meaning such as “only” or “a moment ago”.
- [ ] Is a statement about what “experts agree” doing work that needs a source, date, population or uncertainty?
- [ ] Is the page telling learners how they must feel or what they must have noticed? A simulation or perception task can turn out differently for different people.
- [ ] Does a final sentence tell the reader a lesson was profound after the example has already made its point?
- [ ] Does the next-lesson teaser promise a surprise without naming a question? Keep a real puzzle and its unresolved part.

### Asking, helping and responding

- [ ] Could a learner start the task without guessing which control or object the sentence refers to?
- [ ] Does a hint say “think carefully” without directing attention to a useful feature? Check the next hint and the solution before making it more specific.
- [ ] Does the first hint give away the operation being tested? Protect the progression of cues.
- [ ] Does feedback merely echo the selected option? Preserve a short calculation, counterexample or reason that helps the learner try again.
- [ ] Does praise describe the learner’s intelligence, effort or emotional state without evidence? Acknowledge the observable result.
- [ ] Is an upbeat interjection inappropriate to the subject, a missed question or a correct guess?
- [ ] Does the explanation assume the learner was right? Test a wrong attempt, a reveal and a correct response.
- [ ] Does a review item depend on “above”, “earlier” or “this time”? Read it without the original lesson.
- [ ] Could an edit to a title, option or summary give away an answer? Check the preview, search results and spaced practice.
- [ ] Would a new sentence change the relative length or specificity of distractors enough to signal the answer?

### Checking the whole experience

- [ ] Look for repeated stock openings or endings across neighbouring lessons. Distinguish an empty refrain from useful parallel structure.
- [ ] Compare a lesson’s introduction, recap and next step. Orientation, retrieval and transfer are different jobs.
- [ ] Read the message next to the button, chart or figure it describes. A label that repeats text visually may be necessary when read aloud.
- [ ] Check small screens, large text and keyboard navigation. Copy that hides a key action under the fixed bar has a real cost.
- [ ] Preserve units, dates, populations, negations, conditions, estimates, sources, attributions and examples that delimit the claim.
- [ ] Protect standard safety notes, care instructions, definitions, disclosure of assumptions, sober feedback, data-loss warnings and consent. Use the relevant subject review process for any substantive correction.
- [ ] Leave code, formulae, stable identifiers, accessibility names, answer logic, scoring, scheduling and saved progress alone in a wording pass.

## Decision rubric

Evaluate **one proposed change in context**. Score each row independently. The numbers record an editorial judgement. They have no validated predictive value.

| Test | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Reader cost | A matter of taste | A possible distraction | A specific wasted step, unsupported promise, misleading cue or obstacle to understanding |
| Context | A word or punctuation match alone | A plausible issue in isolation | The surrounding screen, actual behaviour or repeated use confirms the issue |
| Benefit | A synonym or change of personality | A shorter or smoother alternative | The reader can act, reason or judge a claim more accurately, or skip a clearly redundant passage |
| Fidelity | Changes the teaching or a fact | Some uncertainty remains | The smallest edit preserves all needed information, voice, accessibility and behaviour |

**Edit only at 8 out of 8.** One uncertain row means leave it alone. A change affecting a safety requirement, disputed fact, graded behaviour or prerequisite is outside this pass even if it reads better. If a sentence is doing two jobs, remove only the part that fails. If the replacement sounds like a new slogan, try deleting it. If deletion costs the learner anything useful, keep the original.

### Calibration examples

These are invented examples for reviewers.

| Passage | Decision | Reason |
| --- | --- | --- |
| “Let’s dive into the fascinating world of fractions. Drag the point to one half.” | Keep the instruction alone. | The opening delays the first action and offers no help with it. |
| “The denominator is the number of equal parts, not the number shaded.” | Keep. | The contrast anticipates a real error. |
| “Just subtract 7 from each side.” | Check context. | “Just” could belittle a hard step or limit the instruction to a single operation. |
| “You’ve mastered it!” after a revealed solution | Replace with an accurate description of the result. | The app cannot infer mastery from a reveal. |
| A repeated warning before a hazardous situation | Keep. | The learner can encounter this step independently. |
| An unusual joke that helps someone remember which quantity changes | Keep. | Distinctive language can carry the idea. |

For each accepted edit, record the location, the cost, the supporting context, what improves and what must stay true. Compare the old and new versions in the app. Reconsider any change that needs an unrelated explanation or a weaker test to justify it.

## Learner review for 1.20.0

The baseline was [1.19.1](https://github.com/Domincog/learntopia/tree/v1.19.1), with 45 courses, 327 lessons and 5,454 steps. I asked three things of every screen. Could someone new to the subject follow it? Could they do the sum with a pencil and no calculator? Would answering teach them something?

The readers were AI agents. One took each course as a newcomer would, answered each question before opening its key, and wrote down the step, what it cost the learner and a repair. A second reader checked the facts in 19 courses on health, money, business, the mind and the world against current sources. Another then compared every changed line with the original. They reported 938 findings. Nearly all led to a change, often smaller than the one proposed, and nine were dropped on a second look. In all, 285 lessons changed.

### What got in the way

| Reader cost | Repair | What stayed |
| --- | --- | --- |
| A sum needed long division, a root or a decimal power that few people can do on paper. | Numbers that come out evenly, the awkward value supplied, or a range accepted. A hint gives a route in steps. | The idea being tested and fresh numbers each time |
| A question could be answered by copying the screen above it. | Ask about a new case, a person, a map or a drawing. | The teaching screen and the step’s place in review |
| The right option stood out by its length or its careful wording. | A shorter right option, with the detail in the explanation. A wrong one states something people do believe. | A reason for each wrong choice |
| A teaching screen carried several ideas, or a list that no later step used. | Cut what no question needs. Eight steps went because another screen did their job. | Names, sources and safety facts |
| Feedback described a slip the learner had not made, or pointed at “the third explanation” after the order was shuffled. | Name the slip that leads to that answer, or quote the option. | Scoring, second attempts and hints |
| A figure was out of date, or a debated claim was told as settled. | Correct the figure, name the source and year, and say what is in doubt. | Findings that have held up |
| Health advice left out a danger sign, or who the advice does not suit. | Put the sign, the limit and what to do on the same screen. | Crisis lines and the order of the emergency steps |
| Names on a map or chart covered each other on a phone. | A closer map, a shorter label, or a name beside the thing it names. | Zoom, keyboard use and the text description |

### What stayed

- Lesson names and step ids are the same, so progress and review schedules carry over. A lesson left half-way resumes at the first unanswered step.
- The screens on botulism, severe allergy, choking and crisis support are still long. Someone may need any line of them on its own.
- *Price, Margin and Markup* and *Money to Grow* are lighter and still among the heaviest lessons. Twenty-two lessons have 19 or 20 steps, above the usual limit of 18. They include all eight in *Around the World*.

### What still needs checking

- Nobody has watched a learner use these versions. Whether they are easier to follow or better remembered is unverified.
- The crisis screen in *Sleep, Stress and Mental Health* gained a sentence about putting anything dangerous out of reach. The telephone numbers were read again on each service’s own page. The specialist review of the earlier wording did not cover the new sentence.
- Length still helps a guess a little. `node tools/course-audit.mjs --cues` listed 178 questions whose right option stood out by its length, and now lists eleven. Always picking the longest option would score 41%, down from 50%. A blind guess scores 28%.
- Some facts will date: the European Commission’s fine in *Built to Keep You Scrolling*, which is due to be appealed, the 2026 disruption in the Strait of Hormuz, the United States’ exits from the World Health Organization and the Paris Agreement, and Canada’s two sets of drinking limits.

### Changes by course

The step count includes the two that were added. The last column names the main change. It is not the full list.

| Course | Lessons changed | Steps | Main change |
| --- | ---: | ---: | --- |
| Welcome to Learntopia | 2 of 2 | 5 | One plain question about sync instead of a four-part order |
| How to Learn Anything | 6 of 8 | 10 | Percentages for paper; questions that apply the idea to a new case |
| Number Sense | 7 of 10 | 22 | A route by hand for every percentage, best-buy and unit question |
| Algebra Foundations | 7 of 9 | 7 | The ball question no longer accepts a wrong method |
| Geometry: Shape & Space | 3 of 6 | 14 | Whole diagonals, circles in tens, pizzas compared by radius × radius |
| Algebra II: Functions & Growth | 3 of 7 | 6 | The balcony throw, quadratic formula and logarithms by hand |
| Trigonometry: Circles & Waves | 5 of 6 | 17 | Triangle laws with easy table values; hearing-test tones instead of notes |
| Calculus in Pictures | 5 of 7 | 7 | The fence lesson no longer gives away its answer |
| Calculus II: The Toolkit | 6 of 6 | 7 | Definite integrals and series estimates by hand |
| Probability & Chance | 8 of 8 | 12 | Whole percentages; waiting times as fractions |
| Probability II: Random Variables | 6 of 6 | 20 | Smaller products; a plainer central limit theorem |
| The Secret Life of Numbers | 4 of 7 | 13 | RSA by multiplying and reducing; the size of prime hunts told as time |
| Linear Algebra: Vectors & Matrices | 3 of 6 | 5 | Smaller products; what the matrices are used for |
| Logic & Deduction | 2 of 6 | 3 | Both conditions of the truth-teller puzzle spelled out |
| Proofs: How to Be Certain | 5 of 6 | 9 | Triangular numbers with easy square roots; clearer directions |
| Aptitude & Cognitive Tests | 18 of 20 | 38 | Shorter shortcut screens; drawn cube nets; one table for if-then rules |
| Thinking in Code | 3 of 7 | 4 | Real code in the error question; how to get Python outside the site |
| Algorithms | 5 of 6 | 6 | Plainer Big O; route questions ask about steps and distance together |
| Python II: Building Programs | 3 of 6 | 11 | The tracer runs the repaired program |
| Algorithms II: Clever Strategies | 5 of 6 | 11 | Clearer Dijkstra, hashing and P versus NP |
| Physics: Motion & Forces | 5 of 6 | 20 | Two short teaching screens before the reversing cart and the return trip |
| Physics II: Orbits & Waves | 5 of 6 | 14 | Hints that show how to divide by a decimal |
| Data & Statistics | 5 of 6 | 11 | Five values instead of seven; a plainer standard deviation |
| Statistical Inference | 6 of 6 | 11 | Poll margins by square roots of round numbers; powers supplied |
| How AI Learns | 6 of 6 | 14 | Whole or one-decimal sums; how chatbots are trained further |
| Inside Neural Networks | 6 of 6 | 12 | One-decimal sums; feedback that names the actual slip |
| The World at a Glance | 7 of 7 | 36 | River, desert and border maps that a phone can show |
| First Worlds: To 500 CE | 7 of 7 | 39 | Debated claims named as debated; rivers named beside their courses |
| Crossroads: 500 to 1500 | 7 of 7 | 45 | The trade in enslaved people told on the Silk Roads; scenes in place of recall |
| One World: 1450 to 1800 | 6 of 6 | 22 | Abolition dates, disease origins and banknotes corrected |
| The Modern World: 1750 to Today | 7 of 7 | 38 | One-sided claims corrected; events of 2026 dated |
| Around the World: Places and Cultures | 8 of 8 | 54 | Countries left out before now placed; faiths and music worked out from clues |
| The Body I: Fuel, Air and Blood | 7 of 7 | 43 | Blood and kidney sums by counting; thirst and transplants corrected |
| The Body II: Control, Defence and Movement | 7 of 7 | 30 | Danger signs for stroke, sight and low glucose; contraception figures |
| Food and Nutrition | 8 of 8 | 49 | Fibre and trial evidence corrected; labels compared by a rough count |
| Food Science: Why Food Keeps, Spoils and Changes | 10 of 10 | 58 | Label sums in steps of 5%; garlic oil, *Listeria* and anaphylaxis advice |
| Movement and Fitness | 6 of 6 | 32 | Whole heart-rate sums; more back-pain danger signs |
| Sleep, Stress and Mental Health | 7 of 7 | 26 | The lie-in puzzle corrected; stopping medicines safely; crisis advice |
| Staying Well: Prevention and Everyday Medicine | 8 of 8 | 52 | BMI and risk sums by hand; withdrawal, vaccine and screening facts |
| First Aid: When Minutes Matter | 6 of 6 | 34 | Check breathing after a seizure; markers that no longer show the answer |
| Psychology: How Minds Work | 8 of 8 | 46 | Weaker claims where studies failed to repeat; new cases to judge |
| Habits and Motivation: The Science of Follow-Through | 8 of 8 | 55 | If-then plans, defaults and willpower toned down to the evidence |
| Acceptance and Commitment Therapy: Skills for a Flexible Mind | 9 of 9 | 44 | Shorter exercises; the cautious review of the evidence told beside the others |
| Money: Financial Literacy for Real Life | 10 of 10 | 47 | Loan, rate and pay-rise sums on paper; debt and scam advice |
| Starting a Small Business: Customers, Costs and Cash | 10 of 10 | 46 | Lighter screens; tax on sales and record keeping corrected |

## Website review for 1.14.2

A learner can see several different versions of the same page. On [1.14.1](https://github.com/Domincog/learntopia/tree/v1.14.1), a new profile saw an empty Review card on Home. A returning learner could see “19 ideas ready to strengthen” and “About 3 min.” The three minutes were for five questions. The problem only appeared when the number due exceeded the session limit.

I compared 48 rendered states before and after the edits using temporary local profiles. I checked the first visit and all three setup steps, Home with and without saved work, both catalogue views, course pages, lesson browsing, Review and early practice, the daily puzzle and all four arcade games, Progress, Settings, Sync, How it works, Support, developer tools and a missing page. A second check covered all 45 course pages, searches with and without matches, the course controls and reset dialog, confidence ratings on either side of the chart threshold, blocked browser storage, sync previews, merging and undo, and the standalone error page. The sync check used local snapshots. It did not connect to a live Dropbox account.

### Decisions by page

These changes met all four tests in the [rubric](#decision-rubric). The last column records what a learner can still rely on.

| Where | Reader cost and evidence | Change | Preserved |
| --- | --- | --- | --- |
| Home and Review | The estimate could appear to cover the entire queue. When nothing was due, Home claimed to know how well the learner remembered the material. | Show the total due and, when the session is capped, the number included in the estimate. Give the next review date when available. | Existing time calculation, forecast, queue, scheduling and session limit |
| Home | The empty streak prompt implied a whole lesson was needed. The first XP of the day counts. A finished puzzle also lost its name. | Show remaining XP, explain when a streak starts or grows and keep the solved puzzle identifiable. Give a learner short on time a way to choose a lesson. | Daily targets, rest days, celebrations, tips and replay |
| Courses | The page promised a personalised path from setup and repeated that all courses were available. A course heading presented goals as guaranteed results. | Describe the interests and goal choices, explain the suggested order once and label the existing outcomes as goals. | All paths, subjects, course goals, prerequisites and optional setup |
| Review and Puzzles | Similar invitations to practise had different destinations. The puzzle introduction gave no clue about the game choices. | Distinguish browsing courses, viewing the schedule and starting early practice. Explain how the daily puzzle differs from the arcade. | Links, hints, game rules, difficulty choices and early practice behaviour |
| Progress and Settings | The chart appeared after an unspecified “handful” of answers. An empty chart gave no way forward if ratings were off. | Name the five ratings needed, point to the setting when off and explain what the bars measure. Identify the session maximum and recall target. | Threshold, estimates, chart and preferences |
| Settings, Progress and Sync | A reusable link was called one-time. A promise to keep everything overlooked resets and competing schedules. A browser that blocks storage cannot save progress locally. | Explain when progress can leave the browser, how a newer reset affects older work, which review schedule survives a merge and when to back up. | Storage, merge rules, warnings, undo and device preferences |
| How it works | “Shown first, then asked” conflicted with 312 lessons that open with a prediction. A broad instruction against rereading left out checking a remembered answer. | Explain how to use a worked example and when to check what you recalled. | Prediction guidance, examples, sources and health and financial cautions |
| Support | The pitch assumed what readers could afford and how most visitors found the site. The reminder text left readers looking for an unnamed switch. | Explain who pays, what donations cover, what stays free and where to turn off “Support note”. | Amounts, payment provider, course production disclosure and funding plans |
| Missing pages | A joke obscured whether the site had found the address. | Name the error on both the app route and the static page. | Existing return links and explanations |

I kept the welcome examples, the greeting, the paused-course instructions, the hints for an empty search and the puzzle rules. They already help someone choose, resume or recover. The lesson text and answer keys are unchanged in this pass.

### Reading and navigation checks

The large-text check exposed a long prerequisite link on *Staying Well* and course actions that could extend beyond the phone screen on Progress and Review. These rows now wrap. The accessibility check also used an old path for the arcade. It now waits for a puzzle board on each of the four game pages and checks the missing-page route separately.

## Review record for 1.14.1

The baseline was [1.14.0](https://github.com/Domincog/learntopia/tree/v1.14.0). I matched the catalogue to the lesson files and screened all 327 lessons in 45 courses. The 5,404 steps included 1,264 review items and 1,019 generated steps. I used the same 20 seeds per generator as the validator. A generated step can have more possible combinations.

I checked each catalogue entry alongside the opening title or an excerpt from the first prompt, screened text fields throughout the lesson, then read candidate passages with the questions, neighbouring steps or app behaviour that gave them meaning. I used text searches and a comparison of repeated sentences to find candidates. I looked for unsupported certainty, vague praise, assumptions about a reader’s experience and references to context that may be missing in review. I used the checklist to judge the matches. I also checked shared text in the player, course lists, setup, Home, Review, puzzles, settings, support and help. This is an editorial review. It does not establish who wrote a sentence or independently verify every subject claim.

### What cleared the threshold

The following decisions received 2 on each of the four tests. The coverage table below records where they apply.

| Where | What got in the way | What the context showed and what changed | What stayed intact |
| --- | --- | --- | --- |
| Tour and Review | The app claimed to know when someone would forget. | The scheduler estimates recall from answers. The copy explains that estimate and distinguishes it from the sample curve. | Intervals, targets, chart and worked example |
| Setup and Settings | A promise that a name never leaves the device | Sync links contain the profile and an export includes the saved state. Both screens now say when the name is included. | Optional name, storage and sync choices |
| Welcome, Home, puzzles and How it works | Slogans, superlatives and a claim that lessons take under ten minutes | Course times vary. The welcome screen names the activity, tips suggest something to try and the help page points to the actual time estimates. | Course choices, navigation, mascot, examples and existing controls |
| Predictions, retries and lesson results | Random feedback could call a guess common or close, or claim that a struggle proved learning. | The player knows the submitted answer and the number of attempts. The revised messages describe the result or suggest a next action. | Scoring, second attempts, explanations, celebrations and the quiet tone for sensitive topics |
| Memory experiments | The text reported a feeling, a personal limit or an unobserved benefit. | People can perform differently. The explanation names the task and compares the study groups using the numbers already taught. | Study attribution, time points, estimates, examples and feedback after an error |
| Aptitude | Repeated promises of effortless mastery, unsourced test rankings and claims that a fixed number of options disappear | The number of plausible choices depends on the puzzle. The text shows how to rule out an option, split the remaining dollar in the pen puzzle, or apply the scoring rule of the example test. | The worked problems, option text, correct choices, hints and mixed practice |
| Mathematics, logic and algorithms | A prediction or reveal was treated as evidence the reader solved something, or a task was called obvious. | The same explanation appears after different answers. It now points to the operation, the clue or the next observation. | Formulae, named methods, numerical results and the sequence of questions |
| Previews and course endings | A guarantee, a vague teaser or a claim broader than the example | The probability preview asks whether to switch doors. The sorting comparison names the input size. The attention preview leaves the outcome open because some viewers saw the gorilla. | The actual tasks, uncertainty and reasons to continue to the next topic |

### What stayed

- The repeated safety and scope notes can be encountered independently. Removing them would cost information.
- “Obvious” is part of the lesson on hindsight. Removing the word would weaken the point.
- A dismissive comment appears as an option in a lesson about listening. It is there for learners to evaluate. Judging that line without its answer feedback would reverse the lesson.
- A course recap can remind someone which methods go together. A similar list in the catalogue helps them decide whether to start. The repetition serves two purposes.
- The detective story, balance scale, drawer of socks and other concrete examples give the questions their character. They survived the same check as the instructions.

### Coverage by course

“Preview” means the lesson summary shown before starting. Other lesson names are file identifiers under the course’s lessons folder. A dash means the course was screened and its own files stayed unchanged. Shared screens apply across courses.

| Course | Lessons | Steps | Wording changed |
| --- | ---: | ---: | --- |
| Welcome to Learntopia | 2 | 24 | how-learning-works-here, habits-progress-and-saving |
| How to Learn Anything | 8 | 114 | course overview · preview for narrow-doorway · retrieval, narrow-doorway |
| Number Sense | 10 | 178 | below-zero |
| Algebra Foundations | 9 | 146 | keeping-the-balance |
| Geometry: Shape & Space | 6 | 90 | course overview · preview for pythagoras |
| Algebra II: Functions & Growth | 7 | 120 | preview for quadratic-formula |
| Trigonometry: Circles & Waves | 6 | 102 | — |
| Calculus in Pictures | 7 | 111 | preview for average-vs-instant · fundamental-theorem |
| Calculus II: The Toolkit | 6 | 104 | chain-rule, substitution, taylor-series |
| Probability & Chance | 8 | 118 | course overview · preview for the-long-run, monty-hall |
| Probability II: Random Variables | 6 | 98 | preview for normal-curve |
| The Secret Life of Numbers | 7 | 104 | course overview |
| Linear Algebra: Vectors & Matrices | 6 | 104 | — |
| Logic & Deduction | 6 | 83 | preview for if-then · deduction-warmup |
| Proofs: How to Be Certain | 6 | 100 | preview for pigeonhole · induction |
| Aptitude & Cognitive Tests | 20 | 271 | course overview · preview for test-strategy-mixed · all 20 lesson files |
| Thinking in Code | 7 | 112 | — |
| Algorithms | 6 | 92 | preview for divide-and-conquer · graphs-bfs |
| Python II: Building Programs | 6 | 102 | — |
| Algorithms II: Clever Strategies | 6 | 98 | — |
| Physics: Motion & Forces | 6 | 98 | course overview |
| Physics II: Orbits & Waves | 6 | 99 | — |
| Data & Statistics | 6 | 96 | — |
| Statistical Inference | 6 | 93 | preview for experiments |
| How AI Learns | 6 | 90 | limits |
| Inside Neural Networks | 6 | 101 | — |
| The World at a Glance | 7 | 115 | — |
| First Worlds: To 500 CE | 7 | 116 | — |
| Crossroads: 500 to 1500 | 7 | 119 | — |
| One World: 1450 to 1800 | 6 | 104 | — |
| The Modern World: 1750 to Today | 7 | 126 | — |
| Around the World: Places and Cultures | 8 | 157 | course overview |
| The Body I: Fuel, Air and Blood | 7 | 121 | — |
| The Body II: Control, Defence and Movement | 7 | 124 | — |
| Food and Nutrition | 8 | 140 | — |
| Food Science: Why Food Keeps, Spoils and Changes | 10 | 174 | — |
| Movement and Fitness | 6 | 103 | — |
| Sleep, Stress and Mental Health | 7 | 126 | — |
| Staying Well: Prevention and Everyday Medicine | 8 | 141 | — |
| First Aid: When Minutes Matter | 6 | 113 | — |
| Psychology: How Minds Work | 8 | 144 | course overview · preview for perception |
| Habits and Motivation: The Science of Follow-Through | 8 | 131 | — |
| Acceptance and Commitment Therapy: Skills for a Flexible Mind | 9 | 160 | — |
| Money: Financial Literacy for Real Life | 10 | 174 | — |
| Starting a Small Business: Customers, Costs and Cash | 10 | 168 | — |

The pass changed 34 lesson files and 13 previews. Two lessons had both kinds of changes. Eight courses also had an overview or tagline edited. Comparing the resolved data before and after showed the same lesson order, step IDs, graded prompts, options, answer keys, hints, grading and review flags. Two generators changed their feedback text. Contributors can run the test suite and content validator with `npm run check`.
