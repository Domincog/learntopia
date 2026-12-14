# How long will a lesson take?

The range beside a lesson is for a first pass through the whole lesson. It includes reading the explanations, trying the exercises and some time to reconsider mistakes. Optional warm-ups, breaks and later reviews are separate. On a resumed lesson the range still refers to the whole lesson.

For example, the tour’s second lesson has roughly 680 words to read. At 185 words a minute that takes almost four minutes. Matching features, sorting backup choices and the other activities add about three and a half minutes. Its seven-minute estimate appears as **6–9 min**.

## Checking an estimate

Run `node tools/lesson-time.mjs --lesson python-2/loop-patterns` for one lesson, `--course python-2` for a course, or leave off the filter for the catalog. The tool reports reading, activity seconds and the estimate alongside the published value. It never edits the course.

1. Walk through the lesson as a first-time learner. Include the time to read after **Check**. Try a plausible mistake and its feedback. Pay particular attention to unfamiliar symbols, diagrams and code supplied in advance.
2. Compare the breakdown with what the lesson asks. If a long task is missing, correct how the tool counts that work. Set the lesson’s `minutes` in `course.js` to the nearest whole minute. Course totals add those midpoints. The tests flag a difference of more than one minute to catch stale numbers.
3. If you can time beginners, use several first attempts on different devices. Compare the median time and the number of runs outside the range. Separate active time from breaks and optional review. Check whether the same kind of task is consistently underestimated before adjusting the model.

## Assumptions

These are planning allowances. We have no site-wide completion-time measurements. A [review of adult reading rates](https://doi.org/10.1016/j.jml.2019.104047) puts average silent English non-fiction reading at 238 words per minute. We allow 185 for studying unfamiliar material. The paper does not establish a rate for these lessons.

The [estimator](../tools/lesson-time.mjs) counts the prompt, choices, labels, text around blanks, explanation, model response and recap. It expands formulas into approximate spoken words, including the names of functions. It leaves out the extra words a voice uses to announce opening and closing brackets. It samples twelve fixed seeds for each generator. Hints, hidden answers and feedback for options the learner did not choose are excluded.

Work time depends on the response. For example, matching five pairs takes longer than matching two. Writing a program includes 35 seconds for planning and testing, three seconds per starter line, four per visible test case and 18 per line to supply (at least one). A runnable example allows four seconds per line to read the code and another 12 seconds if the task involves running it. For a trace we count executed lines, including repeated visits in loops. We allow two seconds per transition to watch or four to predict the next line, plus a first reading. These are working assumptions to compare against observed attempts. Confidence quizzes count each statement, decision, rating and explanation. Timed exercises such as the breathing pacer include their duration. The tool allows two seconds to move through each screen, extra time to inspect figures and 50% more working time on challenge questions. An extra 10% of graded activity time budgets for a shorter second attempt on roughly one question in seven.

Some experiments require several measurements. The pendulum comparison needs at least three releases. We allow 12 seconds to orient and compare, plus four seconds to set up each run and six seconds to watch the trace. The first period is readable sooner. Two pulses reaching the flag after three and two simulated seconds take about eleven real seconds at half speed including the start of each flick. We add 22 seconds for setting up, reading and comparing those trials. Reduced motion can make both experiments quicker.

The backpropagation diagram asks for six answers in the forward pass and twelve more across the backward pass. Count each as a numeric blank, with 11 seconds to calculate and enter it. In the training lab, budget ten seconds to compare runs and twelve per trial. Two trials cover a paired experiment, and three are a starting estimate for tuning a rate. The question comparing high and low loss allows 20 seconds to set and read each prediction. These allowances need checking against learners’ active time.

For a search or table, first count the decisions in the method taught. The four-queen board needs eight placements and four undos if you try the leftmost safe square each time. With six queens, that becomes 31 placements and 25 undos. We allow 12 seconds to get oriented, three per placement and two per undo. A learner choosing another route could finish much sooner or later. For tables we count the entries to make and the earlier cells each entry uses. For merging we count comparisons, leaving out the cards that slide into place by themselves.

The lower and upper ends use 0.8 and 1.25 times the midpoint, rounded to the nearest minute at the low end and up at the high end. These bounds describe different working speeds. They are not statistical confidence limits. Some learners will need more time, particularly for debugging or drawing a solution on paper.

## Review and warm-up time

Home and Review use the same ordered list of due questions as the session. The estimate covers at most the session size chosen in Settings. A warm-up has its own estimate for the questions that loaded. We add the estimated seconds for those questions and round once to whole minutes, with a one-minute minimum. This keeps a five-question programming session distinct from five brief choices.

The estimates use the same reading and work allowances as a lesson step. The first-pass course pace below is specific to full lessons. Familiar questions may go more quickly in review. Offline substitutions and time spent retrying a missed item can also change the actual duration. A question missing from the current index gets a one-minute allowance until the app checks it on load. Run `npm run precache` after editing a review question to refresh the times.

## Adjusting to the learner

After three usable first completions in the same course, the app multiplies estimates by the median ratio of study time to listed time, limited to 0.7–1.5. A quick run through a familiar topic in one subject cannot shorten another subject’s estimate.

- The player counts visible time from when a step is ready through its feedback, up to three visible minutes between interactions. Editing an answer or clicking in the lesson starts a new allowance. Neither the input nor the clicks are saved for timing. A tab left visible during a break can still inflate the estimate, and long stretches of reading or work on paper can be missed.
- Replays, restarts, resumed sessions, broken steps and runs outside 0.4–2.5 times the estimate do not set the pace. There is no speed score.
- The optional `pace` on a completed lesson is a rounded ratio. It stays in browser progress and full backup files. Sync links and Dropbox sync omit it. Resetting the lesson removes it. Existing saves need no conversion.
