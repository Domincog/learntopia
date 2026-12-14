# The learning science behind Learntopia

Suppose a learner can follow a worked example, get a similar question right and still make the wrong choice a week later. Those are three different observations. The research below guides how we teach a procedure, check whether someone can choose it and give them another chance to use it. We have no site-wide measurements of how much learners retain.

See [How to review a course](COURSE-QUALITY.md) for the internal checks, research links, reports from other learning tools and limits on what we verified. See [How long will a lesson take?](LESSON-TIME.md) for the workload assumptions.

## 1. Learn by doing

In a review of 225 studies of undergraduate science, engineering and mathematics, active learning improved exam performance on average and reduced failure rates compared with lecturing (Freeman et al., 2014). These interventions involved much more than tapping a screen. The result cannot tell us how many taps a lesson needs.

In a task about equations, moving equivalent weights on both sides of a scale can show why an operation preserves equality. The next task should let the learner decide what operation to use. A control that only moves to one valid position may work as a demonstration.

## 2. Retrieval practice

Students who read a passage once and recalled it three times remembered more of it a week later than students who read it four times. The re-readers did better on a five-minute test (Roediger & Karpicke, 2006). Reviews support retrieval practice across a variety of materials (Rowland, 2014, Dunlosky et al., 2013). Success at one task does not automatically transfer to a different one (Pan & Rickard, 2018).

Each finished lesson contributes three to five questions to later reviews. That limit keeps a workload manageable. Each set includes a task beyond selecting an option, such as placing a pin, writing a loop or ordering a plan. A new lesson can start with up to two due questions. Learners can skip this warm-up or switch it off in Settings.

A learner might be ready for instantaneous speed and due to revisit the slope between two points. In that case the first calculus lesson can offer the algebra exercise. [The links](../content/warmups.js) name individual questions, so having a whole course in common is insufficient. At most one linked question can join a warm-up. It must already be due, from a completed lesson in a course the learner has not paused. If several qualify, the app picks the one with the lowest estimated recall. Finishing or skipping it has exactly the same effect as in Review. This is a design choice to practise using an earlier skill again. Whether these particular links improve transfer needs testing with learners.

## 3. Spacing

Spreading practice out generally improves delayed retention compared with doing it all at once (Cepeda et al., 2006). The useful gap depends in part on when the skill will be needed (Cepeda et al., 2008). In a meta-analysis of retrieval practice, the overall difference between growing and equal gaps was inconclusive (Latimier, Peyre & Ramus, 2021).

Our [scheduler](../src/core/srs.js) uses FSRS parameters to estimate the difficulty and stability of each question. The default target of 90% recall is a planning choice. Neither a learner’s recall probability nor the best date for their next review is known. The adjustable graph in *Why We Forget* uses a simpler illustrative model.

- The first pass through an item sets its date. A miss in Review returns at the end of the session and tomorrow. Answering correctly on that second pass cannot postpone tomorrow’s check.
- A hint, a reported guess, a retry or consulting **Look back** before answering calls for another check tomorrow. A correct early answer without help leaves the date alone.
- These rules are choices made here. They limit how much the schedule can infer from a supported answer. The [open benchmark](https://github.com/open-spaced-repetition/srs-benchmark) uses other learners and other questions.

## 4. Interleaving and variation

Mixed maths practice can give worse scores during practice and better scores later (Rohrer & Taylor, 2007). Without method labels, the learner must recognise what kind of problem this is. The benefit varies across materials. Some word-learning studies favoured blocks (Brunmair & Richter, 2019).

After showing how each method works, mix examples a learner might confuse. For instance, give one order for floor tiles and another for trim. The lesson name stays hidden until feedback in Review. Rotating due questions through courses and lessons also helps a second subject get a turn in a short session. This workload rule has a different purpose from learning to distinguish similar methods.

## 5. Guess before you are told

Trying an answer and then seeing a correction can improve later memory for that answer (Richland, Kornell & Kao, 2009, Kornell, Hays & Bjork, 2009). Many lessons open with one ungraded prediction. A learner should see the answer and an explanation promptly.

Longer attempts to solve a problem followed by instruction are a separate research tradition (Kapur, 2008). Sinha and Kapur (2021) found benefits for conceptual understanding and transfer, with important differences by age and task. A single multiple-choice prediction does not reproduce that intervention.

## 6. Feedback that explains

Feedback can help or hinder depending on what it directs attention to (Hattie & Timperley, 2007, Shute, 2008). “Correct” tells the learner which way the marking went. The explanation should show how to check the reasoning.

Graded steps carry an `explain` shown after the answer. Use `why` for a plausible wrong route, such as dividing by the new price when calculating a price increase. Offer a hint that directs attention to the starting quantity. Let the learner do the division.

## 7. Errors are information

Even a confident mistake can be corrected. Butterfield and Metcalfe (2001) found good subsequent memory for corrections of high-confidence errors. This does not make all errors helpful. Check that the learner actually sees the correction.

A question missed on the first try comes back at the end of the session. That short second look lets the learner rehearse a repair. It gives limited evidence about what will survive a longer gap. There is no limit on how many mistakes someone can make before continuing a course.

## 8. Manage cognitive load

A beginner may lose track of a procedure while trying to keep every intermediate result in mind (Sweller, 1988). Worked examples can reduce that burden (Sweller & Cooper, 1985). Guidance matters in discovery tasks too (Alfieri et al., 2011). Support useful to a beginner can get in the way once a procedure is familiar (Kalyuga et al., 2003).

Use `node tools/outline.mjs algebra/lines` to check the order of an explanation and the first problem that needs it. In programming, compare a trace with the code that produced it, then ask the learner to complete a step. Writing a program with a new input is a further test. Putting supplied lines in order alone cannot establish that skill.

## 9. Words and pictures together

A picture can help when it shows a relationship and the relevant words are easy to find nearby (Mayer, 2009). Describing probabilities as counts with a common starting group helped people reason through some conditional probability problems (Gigerenzer & Hoffrage, 1995).

On a phone, check whether the learner can find the labels, numbers and units while working. Keep the data available. Preserve the reasoning even when the layout needs to change. In a question about a graph, provide equivalent access to the data without supplying the conclusion in the description.

## 10. Explain it yourself

Explaining a step can expose a missing link in a learner’s understanding (Chi et al., 1994, Rozenblit & Keil, 2002). Ask why a change would matter, then give one possible explanation with a reason the learner can compare against their own.

A `reflect` step accepts a written or silent answer. A learner who writes can rate the comparison, except on personal prompts. The app neither grades nor stores that text.

## 11. Know what you know

Seeing an answer while judging whether you could retrieve it later can inflate confidence (Koriat & Bjork, 2005). During review the learner can mark a guess, “Fairly sure” or “Certain” before checking. Progress displays the fraction correct in each group. Small groups, hints and repeated practice affect that comparison. Look at the errors themselves before drawing conclusions.

## 12. Desirable difficulty

Spacing, retrieving and comparing methods may add useful work (Bjork, 1994, Bjork & Bjork, 2011). Squinting at a tiny scale adds work too. Ask which part of the task the learner is practising.

The 85% result in Wilson et al. (2019) depends on particular models and classification tasks. It supplies no general pass rate for these courses. If everyone succeeds, test a changed case with the method hidden. If people cannot start, check the prerequisite, the example and the controls before lowering the challenge.

## 13. Motivation and practice

A sense of competence, autonomy and connection can support motivation (Ryan & Deci, 2000). An if-then plan can help turn an intention into action (Gollwitzer, 1999). *Build Your System* asks the learner to choose a cue and a small action. The median of 66 days in Lally et al. (2010) was an estimate from fitted curves for particular behaviours. It cannot set a deadline for building a study habit.

- Learners can start any lesson, look back, use hints and skip optional warm-ups. XP and streaks record activity. Use a new task after a delay to assess learning.
- A rest day can cover a missed day when one is available. The player offers a break after about half an hour of focused time in one day. This is a reminder, with no fixed optimal session length implied.
- Graded answers have no speed bonus. Some demonstrations use time as part of the task, including memory span and switching tasks. The breathing exercise uses a pacer.
- The app does not assign people to a learning style (Pashler et al., 2008). There is no study telemetry. To check what learners actually take away, use the [suggested learner trial](COURSE-QUALITY.md#what-a-release-can-establish).

## How to Learn Anything

The introductory [course](../content/courses/learning/course.js) lets learners try several of the methods above. Its demonstrations can raise a question about someone’s experience. A single run cannot replicate a group study.

| Lesson | Idea | Main sources |
|--------|------|--------------|
| Why We Forget | Forgetting curves, competing cues and spaced practice | Ebbinghaus (1885), Lu & Goh (2009), Cepeda et al. (2006, 2008) |
| Pull, Don't Push | Retrieval practice; the illusion of fluency | Roediger & Karpicke (2006); Kornell et al. (2009) |
| Mix It Up | Interleaving; desirable difficulties | Rohrer & Taylor (2007); Kornell & Bjork (2008); Bjork (1994) |
| Know What You Know | Calibration; the illusion of explanatory depth | Koriat & Bjork (2005); Rozenblit & Keil (2002) |
| Ask Why | Elaboration, self-explanation, prior knowledge, learning by teaching | Pressley et al. (1987); Bransford & Johnson (1972); McWeeny et al. (1987); Chi et al. (1994); Nestojko et al. (2014) |
| The Narrow Doorway | Working memory, chunking, cognitive load, worked examples | Miller (1956); Cowan (2001); Chase & Simon (1973); Sweller & Cooper (1985); Kalyuga et al. (2003) |
| One Thing at a Time | Task switching, distraction, breaks and sleep | Rogers & Monsell (1995); Sana et al. (2013); Jenkins & Dallenbach (1924) |
| Build Your System | Myths about learning; planning backwards from a deadline; habits | Pashler et al. (2008); Dunlosky et al. (2013); Lally et al. (2010); Gollwitzer (1999) |

## References

- Alfieri, L., Brooks, P. J., Aldrich, N. J., & Tenenbaum, H. R. (2011). Does discovery-based instruction enhance learning? *Journal of Educational Psychology, 103*.
- Bjork, R. A. (1994). Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. Shimamura (Eds.), *Metacognition: Knowing about knowing*. MIT Press.
- Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In *Psychology and the real world*. Worth.
- Bransford, J. D., & Johnson, M. K. (1972). Contextual prerequisites for understanding: Some investigations of comprehension and recall. *Journal of Verbal Learning and Verbal Behavior, 11*.
- Brunmair, M., & Richter, T. (2019). [Similarity matters: A meta-analysis of interleaved learning and its moderators](https://doi.org/10.1037/bul0000209). *Psychological Bulletin, 145*.
- Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 27*.
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*.
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*.
- Chase, W. G., & Simon, H. A. (1973). Perception in chess. *Cognitive Psychology, 4*.
- Chi, M. T. H., De Leeuw, N., Chiu, M.-H., & LaVancher, C. (1994). Eliciting self-explanations improves understanding. *Cognitive Science, 18*.
- Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. *Behavioral and Brain Sciences, 24*.
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*.
- Ebbinghaus, H. (1885). *Über das Gedächtnis* [Memory: A contribution to experimental psychology].
- Ericson, B. J., Margulieux, L. E., & Rick, J. (2017). Solving Parsons problems versus fixing and writing code. *Proceedings of Koli Calling 2017*.
- Freeman, S., Eddy, S. L., McDonough, M., Smith, M. K., Okoroafor, N., Jordt, H., & Wenderoth, M. P. (2014). Active learning increases student performance in science, engineering, and mathematics. *Proceedings of the National Academy of Sciences, 111*.
- Fyfe, E. R., McNeil, N. M., Son, J. Y., & Goldstone, R. L. (2014). Concreteness fading in mathematics and science instruction: A systematic review. *Educational Psychology Review, 26*.
- Gigerenzer, G., & Hoffrage, U. (1995). How to improve Bayesian reasoning without instruction: Frequency formats. *Psychological Review, 102*.
- Gollwitzer, P. M. (1999). Implementation intentions: Strong effects of simple plans. *American Psychologist, 54*.
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*.
- Jenkins, J. G., & Dallenbach, K. M. (1924). Obliviscence during sleep and waking. *American Journal of Psychology, 35*.
- Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist, 38*.
- Kirschner, P. A., Sweller, J., & Clark, R. E. (2006). Why minimal guidance during instruction does not work. *Educational Psychologist, 41*.
- Kapur, M. (2008). Productive failure. *Cognition and Instruction, 26*.
- Karpicke, J. D., & Blunt, J. R. (2011). Retrieval practice produces more learning than elaborative studying with concept mapping. *Science, 331*.
- Koriat, A., & Bjork, R. A. (2005). Illusions of competence in monitoring one's knowledge during study. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 31*.
- Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science, 19*.
- Kornell, N., Hays, M. J., & Bjork, R. A. (2009). Unsuccessful retrieval attempts enhance subsequent learning. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 35*.
- Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. *European Journal of Social Psychology, 40*.
- Latimier, A., Peyre, H., & Ramus, F. (2021). [A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention](https://doi.org/10.1007/s10648-020-09572-8). *Educational Psychology Review, 33*.
- Lu, S. H. X., & Goh, W. D. (2009). [Testing the myth of the encoding-retrieval match](https://escholarship.org/uc/item/9f23v8bz). *Proceedings of the Annual Meeting of the Cognitive Science Society, 31*.
- Mayer, R. E. (2009). *Multimedia learning* (2nd ed.). Cambridge University Press.
- McWeeny, K. H., Young, A. W., Hay, D. C., & Ellis, A. W. (1987). Putting names to faces. *British Journal of Psychology, 78*.
- Miller, G. A. (1956). The magical number seven, plus or minus two: Some limits on our capacity for processing information. *Psychological Review, 63*.
- Nestojko, J. F., Bui, D. C., Kornell, N., & Bjork, E. L. (2014). Expecting to teach enhances learning and organization of knowledge in free recall of text passages. *Memory & Cognition, 42*.
- Pan, S. C., & Rickard, T. C. (2018). [Transfer of test-enhanced learning: Meta-analytic review and synthesis](https://doi.org/10.1037/bul0000151). *Psychological Bulletin, 144*.
- Parsons, D., & Haden, P. (2006). Parson's programming puzzles: A fun and effective learning tool for first programming courses. *Proceedings of the 8th Australasian Computing Education Conference*.
- Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning styles: Concepts and evidence. *Psychological Science in the Public Interest, 9*.
- Pressley, M., McDaniel, M. A., Turnure, J. E., Wood, E., & Ahmad, M. (1987). Generation and precision of elaboration: Effects on intentional and incidental learning. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 13*.
- Richland, L. E., Kornell, N., & Kao, L. S. (2009). The pretesting effect: Do unsuccessful retrieval attempts enhance learning? *Journal of Experimental Psychology: Applied, 15*.
- Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*.
- Rogers, R. D., & Monsell, S. (1995). Costs of a predictable switch between simple cognitive tasks. *Journal of Experimental Psychology: General, 124*.
- Rohrer, D., Dedrick, R. F., & Stershic, S. (2015). Interleaved practice improves mathematics learning. *Journal of Educational Psychology, 107*.
- Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. *Instructional Science, 35*.
- Rosenshine, B. (2012). Principles of instruction: Research-based strategies that all teachers should know. *American Educator, 36*(1).
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*.
- Rozenblit, L., & Keil, F. (2002). The misunderstood limits of folk science: An illusion of explanatory depth. *Cognitive Science, 26*.
- Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist, 55*.
- Sana, F., Weston, T., & Cepeda, N. J. (2013). Laptop multitasking hinders classroom learning for both users and nearby peers. *Computers & Education, 62*.
- Shute, V. J. (2008). Focus on formative feedback. *Review of Educational Research, 78*.
- Sinha, T., & Kapur, M. (2021). When problem solving followed by instruction works: Evidence for productive failure. *Review of Educational Research, 91*.
- Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. *Cognitive Science, 12*.
- Sweller, J., & Cooper, G. A. (1985). The use of worked examples as a substitute for problem solving in learning algebra. *Cognition and Instruction, 2*.
- Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). [The Eighty Five Percent Rule for optimal learning](https://doi.org/10.1038/s41467-019-12552-4). *Nature Communications, 10*.
- Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. *Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining*. See also the FSRS documentation at https://github.com/open-spaced-repetition.

If you believe a claim here is wrong or overstated, please open an issue. Getting this right matters more than sounding confident.
