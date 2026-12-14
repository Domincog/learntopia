# How to review a course

For authors and reviewers. Use this when deciding **what to teach, what counts as practice and what comes back later**. The [editing guide](EDITORIAL-REVIEW.md) covers a closer read of the prose. [Authoring](AUTHORING.md) covers the lesson format.

Start with the job the course promises. For example, suppose a learner can calculate 25% of 40 on a phone. Can they explain how a rate moving from 40% to 50% can rise by **10 percentage points** and **25%** at the same time? Can they still choose the right denominator when those numbers describe a survey in a different course? A sequence of flawless taps on “find a percent of this number” leaves both questions open.

## Reading the course records

- [Getting started and studying](quality/start.md) covers the tour and How to Learn Anything.
- [Quantities, equations and shapes](quality/quantities.md) covers number sense, algebra and geometry.
- [Functions and change](quality/curves.md) covers functions, trigonometry and both calculus courses.
- [Chance and random variables](quality/chance.md) covers both probability courses.
- [Numbers and transformations](quality/structures.md) covers number theory and linear algebra.
- [Logic and proof](quality/arguments.md) covers deduction and mathematical proofs.
- [Aptitude and cognitive tests](quality/aptitude.md) covers arithmetic, data, language, logic, spatial reasoning and mixed practice.
- [Computing](quality/computing.md) covers both Python courses and both algorithms courses.
- [Physics](quality/mechanics.md) covers motion, forces, orbits and waves.
- [Statistics and statistical inference](quality/statistics.md) covers reading data, building charts, checking study designs and judging claims under uncertainty.
- [Machine learning](quality/machine-learning.md) covers predictions, training, validation, gradients and what a model can see when predicting a token.
- [Geography](quality/where.md) covers seven lessons. The first four have been revised. The last three are pending review.

Run `node tools/course-audit.mjs` after editing a course or its record. It checks that goals, lessons and step IDs still match, and that questions in the review column can still appear in Review. Follow the links to judge the teaching itself.

Each record links the course and its lessons to the specific cases a reviewer should try. Count goals from 1 in the course’s `outcomes`. **Teaching**, **Attempt** and **Later review** give step IDs to inspect in the linked file. An attempt can also be a review item. Read it again without the earlier screens. The final column gives a test or counterexample for the reviewer. It can use a different case from the one in the lesson.

These are checks on the material. Whether a beginner can still do the task a month later remains unverified until someone observes that performance.

## Review one outcome at a time

Use **keep**, **revise** or **unverified** for each judgement. A keep needs an example that survives the test. For a revision, record the failure, repair it and try the same test again. Use unverified for a missing source, an untested device or an outcome that needs observations of people. No average score can offset a wrong explanation or an unpractised core skill.

| Check | Evidence for keeping it | Reason to revise |
| --- | --- | --- |
| **Purpose and entry** | Name a decision, calculation, explanation or product the learner can use outside this screen. Try it using only the named prerequisites and the teaching so far. | A prerequisite is hidden in the answer, notation changes halfway, or the goal is broader than what a person gets to practise. |
| **Explanation** | Walk through a concrete case, including the step an expert might do silently. Change one condition. The explanation should predict what changes and why. | The lesson names a rule and then tests recognition of its name. A worked example jumps from inputs to result. A diagram shows the result but hides the relationship. |
| **Independence** | After a supported attempt, give a new case. Remove the method name, headings, answer formatting and other accidental clues. The learner must still decide what to do. | Copying the previous line, following an exact sequence of taps or choosing the only qualified answer works. Changing a name leaves the entire solution visible. |
| **Error and repair** | Try the most plausible wrong route. Check the first hint, second attempt, reveal and feedback. Find where the learner can locate their mistake and try the reasoning again. | The feedback only repeats the key, praises a wrong attempt, gives away the next answer, or rejects another correct solution. |
| **Transfer and memory** | Trace each essential distinction to something attempted and something retrievable later. Read the due item alone, and try a changed setting or reverse problem. Test a miss, a hint and a guess. | A high-value decision disappears after the example. The card supplies the rule being tested or assumes a diagram from last week. One aided answer buys a long gap. |
| **Phone and time** | At phone width, large text and with the keyboard, check the prompt, data, working area, hints and feedback. Budget a first attempt with reading, thinking, manipulation and checking. | The adaptation removes the calculation, leaves the units off screen, announces the answer aloud, or counts tapping time alone. |
| **Trust and voice** | Check the example, numbers, wording of the claim and its boundary against the source and the actual app. Each sentence helps the reader make a distinction or do something. | A scripted reveal delays the point. A slogan takes the place of an explanation. A small study becomes a promise about everyone. A tidy story erases a counterexample. |

### What counts as an independent attempt?

- **Mathematics.** Give the quantities and ask for the result or a comparison. Put a formula in the hint when selecting that formula is the skill. Keep it visible when the point is to interpret a model already supplied.
- **Code.** Give inputs, expected behaviour and an example. Change the inputs in the tests and include a boundary case. Rearranging lines is useful rehearsal. Writing or repairing a program tests a different promise.
- **History and geography.** A map or extract can be the evidence. Ask which route, sequence or explanation it supports. Include a plausible competing explanation and the clue that separates them. A name or date may be a useful prerequisite.
- **Decisions about people.** Change one constraint in a fictional case. Check which fact governs the decision and what remains uncertain. Preserve the boundaries in [Health, money and psychology](HEALTH.md). A quiz cannot establish clinical judgement, personal suitability or hands-on first-aid competence.

Typed input is useful when it elicits the intended work. A map placement may test location better than spelling a place name. A good multiple-choice item can make a learner compare explanations. A box that demands one exact sentence can reward memorising the author’s wording.

### Try to beat the question without knowing the subject

1. Cover the stem and inspect the alternatives. Is the key the only answer with an explanation, sensible qualification, matching word, positive tone or complete sentence? Check the shortest choice too.
2. Cover the alternatives and read the stem. Check the title, adjacent figure, captions, code colouring, read-aloud and the last screen. If the prompt gives away the method, put the cue in the first hint. Keep any data needed to solve it.
3. For each distractor, name the mistake that produces it. A wrong base, reversed cause, misplaced decimal or confused definition makes a useful comparison. An absurd claim usually leaves less to think about. Keep safety advice plain even if that makes a safe choice easy.
4. Run the problem with another seed. If the only change is a name, look for a number, piece of evidence or constraint that changes the reasoning. Rehearse both directions where the course promises both.

Try `node tools/course-audit.mjs --cues logic proofs`, or leave off the course IDs to scan everything. Add `--reviews` for scheduled items alone. The report tries picking the longest answer every time, then the shortest, splitting ties equally. It counts characters in the text rendering, which includes words for symbols. It samples 12 seeds per generator, averages within each item and uses one vote per graded single-choice question with text for all answers and no pictures in the choices.

The report prints an ID when the correct choice stands out at either end on at least half the sampled variants. Its length and that of the closest alternative must differ by at least 12 characters and the longer must be at least 1.25 times the shorter. These are editing leads. Length can be entirely appropriate. Look for missing reasons, implausible alternatives and content that belongs in the explanation. Padding wrong answers would hide the signal without fixing the question. The uniform-guess comparison adjusts for different numbers of options. These percentages do not measure learning.

### Decide how much to schedule

For each outcome, list the things a later lesson assumes, the errors that change a decision and anything costly to forget. Choose the smallest set of **standalone** questions covering them. One well-designed case can check several linked operations. Prefer a new example to a second copy of the same question. Three to five cards is this app’s workload budget, not a scientific threshold for retention.

Trace a first completion, a due success, a lapse and a return with help. Check the date and the saved card after reload. A learner returning to an old save should keep prior review dates and get missing questions in manageable batches. A catch-up queue is a workload compromise. No schedule can guarantee learning when reviews go unanswered.

### What a release can establish

[Check the time breakdown](LESSON-TIME.md). Run the lesson through the player and revisit its questions apart from the lesson. Keep stable question IDs. Record an unresolved claim or missing professional review openly. A test of a link or grading rule cannot tell whether someone learned the material.

For a learner trial, recruit people who have the stated starting knowledge. Give one fresh problem before instruction and a different one afterwards. Ask them to think aloud, recording where they first need help and the active time through feedback. After a delay, use an unfamiliar case with the same underlying decision. Record the method and explanation alongside correctness and help used. Compare time ranges with the distribution of first attempts. Separate a reading or access problem from a reasoning error. Keep private answers out of the repo.

## Evidence behind the checks

The sources below inform design choices. They do not measure outcomes for Learntopia. For the app’s implementations see [Learning science](LEARNING-SCIENCE.md).

### Guidance, effort and assessment

- [Corbett and colleagues, 2010](https://escholarship.org/uc/item/8rh5w6cp) alternated worked examples and tutored algebra problems. The example groups finished faster with similar retention and transfer results. In [Zhou and colleagues’ probability study](https://github.com/anselmrothe/dtm/blob/e752f646904f8f9dd6764019747b7c59dcbca63b/text_data/volume_37/The%20Impact%20of%20Granularity%20on%20Worked%20Examples%20and%20Problem%20Solving.txt), time on task also differed across conditions with similar test performance. Keep enough scaffolding for a beginner and measure time separately from understanding.
- [Margulieux and Catrambone](https://github.com/anselmrothe/dtm/blob/e752f646904f8f9dd6764019747b7c59dcbca63b/text_data/volume_38/Using%20Subgoal%20Learning%20and%20Self-Explanation%20to%20Improve%20Programming%20Education.txt) studied learners constructing labels for parts of a programming procedure. Help and feedback interacted. More help at every stage did not always produce better problem solving. Ask what each block does, then let the learner produce a step.
- [Little and Bjork, 2010](https://escholarship.org/uc/item/6w80f5c3) found a benefit for related information when alternatives competed for the answer. Their [follow-up](https://escholarship.org/uc/item/50d9x93k) included a 48-hour delay. Both used particular study materials. The case for meaningful alternatives is stronger than a rule requiring or banning a question type.
- [Rowland’s review](https://doi.org/10.1037/a0037559) found a larger testing benefit after a delay. [Pan and Rickard](https://doi.org/10.1037/bul0000151) found that transfer differed by task. A benefit on application and inference questions gives little reason to assume untested neighbouring facts have also been learned. Map essential skills explicitly.
- [The Carpentries on expertise](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/04-expertise.md), [working memory](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/05-memory.md) and [authentic tasks](https://github.com/carpentries/instructor-training/blob/1ac50bfcd90abfad3dc98ff699b52eb5924d8abf/episodes/08-motivation.md) give practical ways to find hidden steps. The [screen-reading review by Clinton](https://doi.org/10.1111/1467-9817.12269) compares media. It cannot set a maximum phone lesson length. Keep instructions and diagrams together, and test the real layout.

### What to bring back and when

- In [Callender’s word-pair experiment](https://escholarship.org/uc/item/3nw4r1gn), one expanding schedule performed best at 48 hours. [Gerbier and Koenig](https://escholarship.org/uc/item/7jj059kk) reported different findings at different test delays. [Latimier, Peyre and Ramus](https://doi.org/10.1007/s10648-020-09572-8) found a benefit of spaced over massed retrieval, with no reliable overall advantage for expanding over equal intervals. [Cepeda and colleagues](https://doi.org/10.1111/j.1467-9280.2008.02209.x) also varied the delay to the final test. Teach spacing and adjustment. A growing schedule is one option.
- [Carvalho and Goldstone](https://escholarship.org/uc/item/0nw0d367) found that category structure mattered. In [Patel, Liu and Koedinger’s fraction experiments](https://github.com/anselmrothe/dtm/blob/e752f646904f8f9dd6764019747b7c59dcbca63b/text_data/volume_38/When%20to%20Block%20versus%20Interleave%20Practice%20Evidence%20Against%20Teaching%20Fraction%20Addition%20before%20Fraction%20Multiplication.txt), both mixing and the order of blocked practice mattered. [Brunmair and Richter](https://doi.org/10.1037/bul0000209) report differences between materials, including an advantage for blocking in word studies. Mix confusable procedures once the learner has seen each one. Rotating subjects also gives each a turn in a short session.
- [Lu and Goh](https://escholarship.org/uc/item/9f23v8bz) varied how many possible answers a cue matched in two experiments. A detail shared by several items was less useful for finding a particular one. Check whether the learner can distinguish similar items and whether the prompt accidentally supplies the distinguishing feature.
- [Khajah, Lindsey and Mozer](https://escholarship.org/uc/item/94s06773) compare scheduling strategies in simulations. The [open SRS benchmark](https://github.com/open-spaced-repetition/srs-benchmark/blob/57c0b0700c8a63cc7b68ffb9c8270271db8fd021/README.md) evaluates predictions on Anki histories. Neither validates a particular recall percentage for a Learntopia learner or tests transfer to a new problem.

### What readers and maintainers report

| Public report | What to test here |
| --- | --- |
| [A quiz asked about new terminology](https://github.com/freeCodeCamp/freeCodeCamp/issues/71089) and [a lab needed an untaught operation](https://github.com/freeCodeCamp/freeCodeCamp/issues/68733). | Trace the solution backwards. Could someone following just these lessons actually perform every step? |
| [Highlighting revealed answers](https://github.com/freeCodeCamp/freeCodeCamp/issues/64357). [AnkiDroid read a hidden answer aloud](https://github.com/ankidroid/Anki-Android/issues/15826). [A sailing app’s audit found a length cue](https://github.com/StormKiln/knotical/issues/34). | Try a shortcut before solving. A strong score without looking at the problem is a reason to read the items closely. |
| [A freeCodeCamp reader showed how to guess from distractors and length](https://github.com/freeCodeCamp/freeCodeCamp/issues/71104). [One response](https://github.com/freeCodeCamp/freeCodeCamp/issues/71104#issuecomment-6268779527) distinguished an easy lecture check from a quiz. [A learner described picking a method name instead of reasoning through a selector](https://github.com/freeCodeCamp/freeCodeCamp/issues/65491). | Keep a simple first check. Require a decision in the next case. Try solving from the shape of the alternatives, the order of names in the question, the editor starter text or the spoken labels alone. |
| [A technical documentation project named specific prose problems and protected its examples](https://github.com/bdgscotland/c64-kb/issues/56). | Remove stock declarations of importance, show the observation or calculation, then compare the quantities, examples and exceptions with the source. Re-run any code that changed. |
| [A project’s unstated requirement](https://github.com/freeCodeCamp/freeCodeCamp/issues/57720) produced a disagreement about how much to explain. [Readers wanted headings for reference](https://github.com/freeCodeCamp/freeCodeCamp/issues/67947). | State the expected result. Let the learner choose a method. Make the worked explanation easy to find again. |
| [An Okta migration guide named unavailable methods](https://github.com/okta/okta-sdk-dotnet/issues/882). [An Asterinas reader described loss of trust](https://github.com/asterinas/asterinas/issues/3831). [An Aspire reader objected to a needless setup sequence](https://github.com/microsoft/aspire.dev/issues/81). | Run the example. Cut praise, forced excitement and introductory steps that do no work. Make sure any remaining claim is checkable. |
| [Over-explaining survived a style edit](https://github.com/blader/humanizer/issues/269). Other readers reported [lost voice](https://github.com/blader/humanizer/issues/93) and [added facts](https://github.com/blader/humanizer/issues/306). | Keep details that explain an exception or make a case memorable. Avoid mechanical rewrites and invented precision. |

These reports concern other products. They suggest where to look. They cannot establish how common a preference is. Changes in vocabulary across a [large corpus of abstracts](https://github.com/berenslab/llm-excess-vocab) do not classify a sentence, and [Liang and colleagues](https://github.com/weixin-liang/ChatGPT-Detector-Bias) documented false positives for writers using English as an additional language. Use evidence of a problem in context. No authorship detector or list of forbidden words is part of this review.

**Source access.** This was a targeted review using public GitHub materials. The proceedings links above identify papers read through the [CogSci text collection](https://github.com/anselmrothe/dtm/tree/e752f646904f8f9dd6764019747b7c59dcbca63b/text_data), including an abstract for Gerbier and Koenig. For the journal syntheses and Cepeda study, I consulted [indexed excerpts and tables](https://github.com/Learning-Design-Alliance/learning-wiki/tree/3ee5fe98a9f2cf0993cef7fe46060543d0b5f46f/observations) alongside the repository’s existing bibliography. That secondary index is maintained with language models. Check the original publications linked by DOI before using precise estimates or extending the findings. The GitHub issues, instructor materials, research project descriptions and benchmark notes were read directly.
