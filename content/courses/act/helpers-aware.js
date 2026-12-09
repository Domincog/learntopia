// Acceptance and Commitment Therapy · lessons 4 to 6 (acceptance, present-moment, observing-self)
// The facts, the study table, the care wording, the figures and the question pools of these three lessons.
//
// Every study a lesson names has a row in STUDIES with its authors, year, journal, sample, comparison, result
// and what is known since. Books and other sources of ideas, images and exercises are in SOURCES.
// tests/act-aware.test.mjs keeps a second, separately typed table of the key numbers and checks that the two
// agree, and that no lesson names a study that is missing here.
//
// How each row was checked (December 2026; every row and source was checked again by the author who finished
// these lessons, and the details that did not hold were corrected or taken out):
//   [P]  against the paper itself (full text, or the published abstract where that is all a row needs)
//   [R]  against a reliable account: the journal's or the authors' own page, an official body's page, or a
//        later paper that quotes it
// Details that could not be confirmed are listed under `leftOut` and are not in the lessons.
//
// General education about a therapy. Nothing here scores, labels or assesses the learner, and no question
// asks for the learner's own thoughts, feelings, symptoms or history.

import { PROCESSES, PARTS, NOOR, CAST } from './helpers.js';

/* ------------------------------------------------------------------------------ names */

/** The six skills by id, so that a lesson writes P.acceptance.name and never types a skill's name by hand. */
export const P = Object.fromEntries(PROCESSES.map((p) => [p.id, p]));
/** The made-up people of these three lessons (and nobody else, apart from Noor). */
export const [YUSUF, DANIELA, LEILANI, PIOTR] = CAST.aware;
export { NOOR };

/* ------------------------------------------------------------------------------- care */

// Rule 3 of the course brief: every "try it" step says these things, in these words.
export const TRY_OPTIONAL = 'This is optional, and you can stop at any point.';
export const TRY_MILD = 'mild and everyday';
// Said once in each lesson that has a try-it step.
export const TRY_NOT_THE_PLACE = 'A lesson is not the place for painful memories, trauma, or anything that feels overwhelming. Those are for work with a trained professional.';
// For exercises that turn attention inward.
export const TRY_UNSETTLING = 'Some people find exercises that turn attention inward unsettling. If that happens, stopping is a sensible response, not a failure.';
// Points back to the care note that lesson 1 carries word for word.
export const CARE_CLAUSE = 'If a feeling is getting in the way of daily life for weeks, that is what the note at the start of this course is about: a doctor or mental health professional is the right person to talk to.';
// Rule 4: wherever a bodily symptom could be in question.
export const SYMPTOMS = 'This course cannot tell you what a sensation in your own body means. A new, severe or worrying symptom is a matter for a doctor, and chest pain or trouble breathing is a reason to call your local emergency number.';
// Rule 12, said once in lesson 4.
export const STRUCTURAL = 'Poverty, unsafe housing, discrimination and illness are real causes of distress. A skill for handling feelings is no answer to them, and nobody should be told that it is.';

/* ---------------------------------------------------------------------------- studies */

export const STUDIES = {
  /* ---- lesson 4, acceptance ---- */
  levitt2004: {
    authors: 'Jill Levitt, Timothy Brown, Susan Orsillo and David Barlow', cite: 'Levitt and colleagues, 2004', year: 2004,
    journal: 'The effects of acceptance versus suppression of emotion on subjective and psychophysiological response to carbon dioxide challenge in patients with panic disorder. Behavior Therapy 35(4), 747-766.',
    sample: '60 patients with panic disorder, assigned at random to three groups.',
    comparison: 'A 10-minute recording that told them to accept their feelings, one that told them to suppress their feelings, or a neutral story. Then all breathed air with 5.5% carbon dioxide for 15 minutes, which brings on bodily sensations like those of panic.',
    result: 'The acceptance group reported less anxiety during the test and was more willing to go through it a second time than either other group. The groups did not differ in the panic symptoms they reported or in the bodily measures.',
    since: 'A study with students found the same pattern (Eifert and Heffner, 2003). A review of 30 such experiments found that acceptance helped people keep going with a painful task, and found no reliable difference in how bad they said they felt (Kohl, Rief and Glombiewski, 2012). One session in a laboratory: it says nothing about weeks of therapy.',
    checked: '[P] published abstract (Association for Contextual Behavioral Science copy, re-read December 2026; citation confirmed on Crossref): 60 patients, random assignment to three conditions, 10-minute recording, 15 minutes of 5.5% carbon dioxide, less subjective anxiety and avoidance (willingness to do a second challenge) in the acceptance group, no difference in self-reported panic symptoms or physiological measures, suppression and control groups alike; [R] Eifert and Heffner\'s paper, which describes it in the same words',
    leftOut: 'Scores on the anxiety scale and the share of each group willing to return: not confirmed from the full text, so not stated.',
  },
  eifert2003: {
    authors: 'Georg Eifert and Michelle Heffner', cite: 'Eifert and Heffner, 2003', year: 2003,
    journal: 'The effects of acceptance versus control contexts on avoidance of panic-related symptoms. Journal of Behavior Therapy and Experimental Psychiatry 34, 293-312.',
    sample: '60 female university students (average age 19) who scored high on a questionnaire about fear of bodily sensations. None was a patient. 20 in each of three groups, assigned at random.',
    comparison: 'Before breathing air with 10% carbon dioxide for two periods of 10 minutes: training to observe the sensations without fighting them (with a metaphor acted out), training to control them with slow breathing, or no instructions.',
    result: 'Nobody in the acceptance group dropped out; 4 of the 20 in the breathing group and 5 of the 20 with no instructions did. The acceptance group reported less intense fear and fewer catastrophic thoughts. Heart rate and skin conductance did not differ between the groups.',
    since: 'The same pattern was found in patients with panic disorder (Levitt and colleagues, 2004). Small, with students, and one of its authors writes ACT treatment books.',
    checked: '[P] full text, re-read December 2026: screening of 482 female undergraduates for anxiety sensitivity, final sample of 60, 20 per group, mean age 19.4, two 10-minute periods of 10% carbon dioxide, withdrawals (9 in all: 4 breathing, 5 no instructions, none acceptance), no heart rate or skin conductance differences between groups',
  },
  campbellSills2006: {
    authors: 'Laura Campbell-Sills, David Barlow, Timothy Brown and Stefan Hofmann', cite: 'Campbell-Sills and colleagues, 2006', year: 2006,
    journal: 'Effects of suppression and acceptance on emotional responses of individuals with anxiety and mood disorders. Behaviour Research and Therapy 44(9), 1251-1263.',
    sample: '60 people diagnosed with anxiety or mood disorders, assigned at random to two groups.',
    comparison: 'One group heard reasons for suppressing their emotions, the other reasons for accepting them. Both then watched an upsetting film and did as they had been told.',
    result: 'During the film both groups reported about the same distress. In the minutes afterwards the acceptance group reported less negative feeling. Heart rate went up in the suppression group and down in the acceptance group; two other bodily measures did not differ.',
    since: 'Counted in the 2012 review of 30 such experiments (Kohl, Rief and Glombiewski), which found no reliable difference in reported negative feeling overall. One session, one film.',
    checked: '[P] published abstract (PubMed record 16300723): sample, random assignment, measures, results',
  },
  kohl2012: {
    authors: 'Annika Kohl, Winfried Rief and Julia Glombiewski', cite: 'Kohl, Rief and Glombiewski, 2012', year: 2012,
    journal: 'How effective are acceptance strategies? A meta-analytic review of experimental results. Journal of Behavior Therapy and Experimental Psychiatry 43(4), 988-1001.',
    sample: '30 laboratory experiments, each comparing an instruction to accept a pain or a feeling with an instruction to handle it another way.',
    comparison: 'Being told to accept a pain or a feeling against being told to use another strategy: suppressing it, distracting oneself, or thinking about it differently.',
    result: 'Acceptance did better for how long people kept going with a painful task, by a small to moderate amount. For how strong they said the pain was, and for how bad they said they felt, there was no reliable difference between acceptance and the other strategies.',
    since: 'Still the usual summary of these experiments. They are single short sessions, so they test an instruction and not a therapy. Lesson 9 has the trials of ACT as a whole.',
    checked: '[P] published abstract (PubMed record 22561050), re-read December 2026: 30 studies, the strategies compared (suppression, distraction, reappraisal), pain tolerance g = 0.43 (95% interval 0.12 to 0.73), no significant difference for pain intensity or negative affect',
    leftOut: 'How many of the 30 experiments were with healthy volunteers: not in the abstract, and the full text could not be reached, so the lessons do not say.',
  },
  /* ---- lesson 5, present-moment ---- */
  killingsworth2010: {
    authors: 'Matthew Killingsworth and Daniel Gilbert', cite: 'Killingsworth and Gilbert, 2010', year: 2010,
    journal: 'A wandering mind is an unhappy mind. Science 330(6006), 932.',
    sample: '2,250 adults who had signed up to a phone application for iPhones: 59 in every 100 were men, 74 in every 100 lived in the United States, and their average age was 34.',
    comparison: 'No comparison group. The phone asked at random moments of the day how the person felt (0 to 100), what they were doing, and whether they were thinking about something other than what they were doing.',
    result: 'Minds were on something else in 46.9% of the answers. People reported feeling less good at those moments than when their mind was on what they were doing, by about 9 points on the 100-point scale. Minds went to pleasant topics more often than unpleasant ones, and even then people felt no better than when their mind was on the task.',
    since: 'A correlation from volunteers with one kind of phone. The authors argued that the wandering came first. A later phone study of 24 people found the reverse order, with sadness coming before the wandering (Poerio, Totterdell and Miles, 2013), and a 2025 study of 337 people found the link again but traced most of it to what the thoughts were about (Gross and colleagues, 2025).',
    checked: '[P] full text (one page): 2,250 adults, 58.8% male, 73.9% in the United States, mean age 34, 46.9% of samples, slope of -8.79 on a 0 to 100 scale, pleasant 42.5%, unpleasant 26.5%, neutral 31%, the wording of the three questions',
  },
  poerio2013: {
    authors: 'Giulia Poerio, Peter Totterdell and Eleanor Miles', cite: 'Poerio, Totterdell and Miles, 2013', year: 2013,
    journal: 'Mind-wandering and negative mood: does one thing really lead to another? Consciousness and Cognition 22(4), 1412-1421.',
    sample: '24 volunteers found through personal contacts (14 of them postgraduate students), average age 24, who answered questions on a phone 6 times a day for 7 days.',
    comparison: 'No comparison group. Mood was measured before and after each report of a wandering mind.',
    result: 'Sadness tended to come before mind-wandering. Mind-wandering was not followed by lower mood, unless what the mind had gone to was itself unpleasant.',
    since: 'A small study. It shows that the order of events in the 2010 study is not settled.',
    checked: '[P] full text (White Rose repository copy), re-read December 2026: 24 volunteers, 14 postgraduates, mean age 24.17, 6 signals a day for 7 days, the results as the abstract states them',
  },
  gross2025: {
    authors: 'Madeleine Gross, S. Raynes, Jonathan Schooler, E. Guo and Karen Dobkins', cite: 'Gross and colleagues, 2025', year: 2025,
    journal: 'When is a wandering mind unhappy? The role of thought valence. Emotion 25(3), 671-682.',
    sample: '337 people who answered questions on a phone 6 times a day for 7 days.',
    comparison: 'No comparison group. Unlike the 2010 study, people said how pleasant their thoughts were both when their mind was wandering and when it was on the present.',
    result: 'Mood was again lower when the mind was wandering. Most of that link was accounted for by how pleasant or unpleasant the thoughts were, and little by where attention was.',
    since: 'Recent, and not yet repeated.',
    checked: '[P] published abstract (PubMed record 39418457)',
  },
  goyal2014: {
    authors: 'Madhav Goyal and 14 colleagues at Johns Hopkins University', cite: 'Goyal and colleagues, 2014', year: 2014,
    journal: 'Meditation programs for psychological stress and well-being: a systematic review and meta-analysis. JAMA Internal Medicine 174(3), 357-368.',
    sample: '47 trials with 3,515 adults who had a range of health and mental health problems. Only trials with random assignment and an active comparison were counted.',
    comparison: 'Meditation programmes (the results below are for mindfulness programmes, measured after about 8 weeks and again after 3 to 6 months) against another activity that took as much time and attention, or against another treatment.',
    result: 'Moderate evidence that mindfulness courses improved anxiety, depression and pain, by a small to moderate amount. Low or insufficient evidence for stress, sleep, attention and other outcomes. No evidence that meditation did better than other active treatments such as medicines, exercise or other behavioural therapies.',
    since: 'The same figures as in this site\'s Sleep, Stress and Mental Health course (MINDFULNESS in its helpers). Reviews of unwanted effects came later (Farias and colleagues, 2020).',
    checked: '[P] published abstract (PubMed record 24395196): 47 trials, 3,515 participants, the grades of evidence, "small to moderate reductions", no evidence of being better than any active treatment',
  },
  farias2020: {
    authors: 'Miguel Farias, Everton Maraldi, K. C. Wallenkampf and Giancarlo Lucchetti', cite: 'Farias and colleagues, 2020', year: 2020,
    journal: 'Adverse events in meditation practices and meditation-based therapies: a systematic review. Acta Psychiatrica Scandinavica 142(5), 374-393.',
    sample: '83 studies of meditation with 6,703 participants in all, from trials to surveys and case reports.',
    comparison: 'No comparison: a count of unwanted effects reported during or after meditation. Whatever a study had recorded as an adverse event was counted.',
    result: '55 of the 83 studies reported at least one unwanted effect. Across the studies about 8 in every 100 people had one: about 4 in 100 in experiments and about 33 in 100 in surveys of meditators. The most common were anxiety and depression. Some occurred in people with no earlier mental health problem.',
    since: 'The United States National Center for Complementary and Integrative Health (2022) quotes it, and notes that the rate is similar to that reported for psychological therapies. Studies that ask each person directly find far more (Britton and colleagues, 2021).',
    checked: '[P] published abstract (PubMed record 32820538): 83 studies, 6,703 participants, 55 (65%), 8.3%, 3.7% experimental and 33.2% observational, the commonest effects; [R] nccih.nih.gov, "Meditation and Mindfulness: Effectiveness and Safety", updated June 2022',
  },
  britton2021: {
    authors: 'Willoughby Britton, Jared Lindahl, David Cooper, Nicholas Canby and Roman Palitsky', cite: 'Britton and colleagues, 2021', year: 2021,
    journal: 'Defining and measuring meditation-related adverse effects in mindfulness-based programs. Clinical Psychological Science 9(6), 1185-1204.',
    sample: '96 adults with depression (mild to severe were admitted; most had mild to moderate) who completed one of three versions of an 8-week course of mindfulness-based cognitive therapy; 104 had started. People with a history of psychosis or bipolar disorder, or with current post-traumatic stress disorder, were not admitted to the study.',
    comparison: 'No comparison group. Afterwards an interviewer who had not taught them asked about 44 possible effects of meditating, one by one.',
    result: '83 in every 100 reported at least one side effect of meditating. 58 in 100 (56 of 96) reported one that was unpleasant while it lasted, and 37 in 100 (30 of the 81 asked) one that got in the way of daily life for a time. Between 6 and 14 in 100 had a bad effect that lasted: more than a day for 14, more than a week for 9, more than a month for 6.',
    since: 'One study from one research group. Its authors conclude that such effects are about as common as in other psychological treatments, and that waiting for people to report harms (rather than asking about each one) can miss most of them: a single open question in their own study found only about a third of the people who had a side effect.',
    checked: '[P] published abstract (PubMed record 35174010) and the open full text (PubMed Central PMC8845498), re-read December 2026: 104 randomised and 96 completers, mild-to-severe depression admitted and mild to moderate on average, 44-item interview by an independent assessor, 83%, 58% (56 of 96, unpleasant while occurring), 37% (30 of 81, harm to functioning), lasting bad effects 6 to 14% (more than a day 14.10%, more than a week 8.97%, more than a month 6.41%, of 78), exclusion criteria, the open question that found 26 of 80',
  },
  /* ---- lesson 6, observing-self ---- */
  levin2012: {
    authors: 'Michael Levin, Mikaela Hildebrandt, Jason Lillis and Steven Hayes', cite: 'Levin and colleagues, 2012', year: 2012,
    journal: 'The impact of treatment components suggested by the psychological flexibility model: a meta-analysis of laboratory-based component studies. Behavior Therapy 43(4), 741-756.',
    sample: '66 laboratory studies, each testing one of ACT\'s skills, or a few of them together, in a short session.',
    comparison: 'A short exercise in one skill against doing nothing in particular, or against a different instruction.',
    result: 'Against doing nothing in particular, there were benefits for exercises in acceptance, in defusion, in present-moment attention and in values, and for mixtures of them. Self-as-context is not among the skills for which a benefit is reported.',
    since: 'A review of the studies of self-as-context alone followed (Godbee and Kangas, 2020). The authors of the 2012 review are ACT researchers, and one is a founder of ACT.',
    checked: '[P] published abstract (PubMed record 23046777), re-read December 2026: 66 studies, the six components named, the list of components with significant effects (self-as-context and committed action not among them), no difference between at-risk and convenience samples',
    leftOut: 'How many of the 66 studies tested self-as-context alone (a later trial registration says none): not confirmed from the full text, so the lesson says only that it is not among the skills with a reported benefit.',
  },
  godbee2020: {
    authors: 'Megan Godbee and Maria Kangas', cite: 'Godbee and Kangas, 2020', year: 2020,
    journal: 'The relationship between flexible perspective taking and emotional well-being: a systematic review of the "self-as-context" component of acceptance and commitment therapy. Behavior Therapy 51(6), 917-932.',
    sample: '20 studies, reported in 14 papers: 7 single-session laboratory studies, 2 trials of a treatment, and 11 questionnaire studies.',
    comparison: 'Every study up to August 2019 that looked at self-as-context by itself.',
    result: 'Only provisional and very limited evidence, from four studies, that the skill can be taught on its own. Mixed results on whether it improves emotional well-being. The quality of the studies varied.',
    since: 'A first trial of ACT with and without this part had 16 participants, too few to show a difference (Stockton and colleagues, 2021). A 2025 paper by ACT researchers still calls self-as-context the least investigated of the six, for want of a good way to measure it (Zettle and colleagues, 2025).',
    checked: '[P] published abstract (PubMed record 33051034)',
  },
  stockton2021: {
    authors: 'Daniel Stockton, Stephen Kellett, Nic Wilkinson, Jen Hague, Paul Bliss, Mike Heaver and Angela Devine', cite: 'Stockton and colleagues, 2021', year: 2021,
    journal: 'A feasibility and pilot randomised dismantling trial of the efficacy of self-as-context during acceptance and commitment therapy. International Journal of Cognitive Therapy 14, 704-723.',
    sample: '16 adults in a health service in England, assigned at random.',
    comparison: '8 sessions of ACT against 8 sessions of ACT with the self-as-context part taken out.',
    result: 'A test of whether such a trial can be run. It can. With 16 people (10 of whom attended every session) it could not show whether the part matters.',
    since: 'No full-size trial of this kind had been published when this lesson was written (December 2026), as far as its author could find.',
    checked: '[P] full text (open access); [R] the publisher\'s abstract, re-read December 2026: 16 randomised to 8 sessions of full ACT or ACT without self-as-context, drop-out 37.5% (so 10 completed), the conclusion that a full trial is possible',
  },
  zettle2025: {
    authors: 'Robert Zettle and three colleagues (G. A. Lyons, J. M. Larson and C. Leonard)', cite: 'Zettle and colleagues, 2025', year: 2025,
    journal: 'Psychometric properties of the Self-as-Context Scale with a university counseling center sample. Behavioral Sciences 15(7), 910.',
    sample: '132 students seeking help from a university counselling centre.',
    comparison: 'A test of a questionnaire, with no comparison group.',
    result: 'The paper states that, of the six processes, self-as-context has been investigated the least, for lack of an adequate measure. The questionnaire\'s two-part structure did not hold up in this sample.',
    since: 'Recent.',
    checked: '[P] published abstract (PubMed record 40723695)',
  },
  francis2016: {
    authors: 'Ashley Francis, David Dawson and Nima Golijani-Moghaddam', cite: 'Francis, Dawson and Golijani-Moghaddam, 2016', year: 2016,
    journal: 'The development and validation of the Comprehensive assessment of Acceptance and Commitment Therapy processes (CompACT). Journal of Contextual Behavioral Science 5, 134-145.',
    sample: '377 adults who were not patients, answering a questionnaire written to cover all six of ACT\'s processes.',
    comparison: 'A statistical analysis of which answers went together.',
    result: 'The answers fell into three groups and not six: openness to experience, awareness, and valued action. Each group covers two of the six processes.',
    since: 'Later versions of the questionnaire in other languages kept the three groups. ACT\'s developers themselves describe the six processes as overlapping and interrelated (Hayes and colleagues, 2006).',
    checked: '[P] authors\' manuscript (Association for Contextual Behavioral Science copy): 377 participants, exploratory factor analysis, three factors',
  },
};

/** "Levitt and colleagues, 2004" */
export const cite = (key) => {
  const study = STUDIES[key];
  if (!study) throw new Error(`No study "${key}" in the study table of helpers-aware.js`);
  return study.cite;
};

// Books and other sources of the ideas, images and exercises these lessons describe (course brief, rule 10).
// Each is described in the lessons in this course's own words and named in a clause; none is quoted at length.
export const SOURCES = {
  hayes1999: {
    cite: 'Hayes, Strosahl and Wilson, 1999',
    what: 'Steven Hayes, Kirk Strosahl and Kelly Wilson, Acceptance and Commitment Therapy: An Experiential Approach to Behavior Change (Guilford Press, 1999). The source of the two scales (here "two dials") image for willingness, of the terms clean and dirty discomfort, of the chessboard image and of the observer exercise.',
    checked: '[R] the Association for Contextual Behavioral Science\'s chapter summary of the book, pages 132 to 135 (two scales, discomfort and willingness; "willingness" preferred because "acceptance" is confused with resignation); Kanter, Baruch and Gaynor, The Behavior Analyst 29 (2006), which cites "dirty discomfort" to page 136 and describes the observer exercise; the same association\'s review of ACT books (chessboard, pages 190 to 192; observer exercise, pages 192 to 196)',
    leftOut: 'That the observer exercise draws on Roberto Assagioli (the association\'s review of ACT books says so): not needed by the lesson, so not stated.',
  },
  hayes2006: {
    cite: 'Hayes and colleagues, 2006',
    what: 'Steven Hayes, Jason Luoma, Frank Bond, Akihiko Masuda and Jason Lillis, Acceptance and commitment therapy: model, processes and outcomes. Behaviour Research and Therapy 44(1), 1-25. The standard definitions of the six processes, including acceptance as the "active and aware embrace" of inner events "without unnecessary attempts to change their frequency or form", being present as "ongoing non-judgmental contact" with events as they occur, and the statement that the six processes are "overlapping and interrelated".',
    checked: '[P] authors\' manuscript (university repository copy)',
    note: 'The paper calls self-as-context a "transcendent, spiritual side" of people. This course teaches it without that framing, as an observation anyone can check.',
  },
  kabatZinn1994: {
    cite: 'Kabat-Zinn, 1994',
    what: 'Jon Kabat-Zinn, Wherever You Go, There You Are (Hyperion, 1994), page 4: mindfulness as paying attention in a particular way, "on purpose, in the present moment, and nonjudgmentally". The lessons give it in plainer words.',
    checked: '[R] an academic chapter and a training document that quote the sentence with its page number (December 2026); the same wording on this site\'s Sleep, Stress and Mental Health course',
  },
  harris: {
    cite: 'Russ Harris',
    what: 'The image of the sky and the weather for the part of a person that notices is used in the training materials and books of the ACT trainer Russ Harris.',
    checked: '[R] his workshop handouts (2007, 2013), which list "sky and weather" among images for the observing self; the Association for Contextual Behavioral Science\'s review of ACT books, which lists "the sky and the weather" in several of them',
    leftOut: 'Where the image first appeared, and its older roots in meditation teaching: not confirmed, so the lesson says only who made it widely known in ACT.',
  },
  who2020: {
    cite: 'World Health Organization, 2020',
    what: 'Doing What Matters in Times of Stress: An Illustrated Guide (World Health Organization, 2020). Its first part is called "Grounding": turning attention to what can be seen, heard and touched, and to the feet on the floor. Licensed CC BY-NC-SA, so the lessons describe it and copy nothing from it.',
    checked: '[P] the guide itself (United Nations digital library copy): part 1, "Grounding"; licence; authorship',
  },
  marlatt: {
    cite: 'Alan Marlatt',
    what: 'Watching an urge rise and fall without acting on it is known as "urge surfing", a name given by the psychologist Alan Marlatt in his work on relapse.',
    checked: '[R] a University at Buffalo clinical handout and a 2009 paper by Bowen and Marlatt',
    leftOut: 'The year the term was first printed: sources differ, so no year is given.',
  },
  advice: {
    cite: 'Healthdirect Australia, 2025',
    what: 'Advice to talk to a doctor or mental health professional before practising mindfulness for anyone who has experienced psychosis (Healthdirect Australia, the government-funded health information service, page "Mindfulness", reviewed December 2025). The United States Department of Veterans Affairs advises people with schizophrenia or post-traumatic stress disorder to talk with their health care team before meditating (Whole Health handout "Seated Meditation", dated 15 June 2020).',
    checked: '[P] healthdirect.gov.au/mindfulness, re-read December 2026 (psychosis: consult a doctor or mental health professional first; "Last reviewed: December 2025"); [P] the handout on va.gov ("Who shouldn\'t meditate?")',
  },
};

/* ------------------------------------------------------------------------------ facts */

// The numbers the lessons print, in one place. tests/act-aware.test.mjs has its own copy.
export const FACTS = {
  levitt: { people: 60, tapeMinutes: 10, co2Minutes: 15 },
  eifert: { people: 60, perGroup: 20, droppedBreathing: 4, droppedNothing: 5, droppedAcceptance: 0 },
  campbellSills: { people: 60 },
  kohl: { studies: 30 },
  killingsworth: { people: 2250, elsewherePercent: 47, exactPercent: 46.9, usPercent: 74, meanAge: 34, pointsLower: 9 },
  poerio: { people: 24, days: 7 },
  gross: { people: 337 },
  goyal: { trials: 47, people: 3515 },
  farias: { studies: 83, people: 6703, studiesWithAny: 55, per100: 8, per100Experiments: 4, per100Surveys: 33 },
  britton: { people: 96, weeks: 8, items: 44, any: 83, unpleasant: 58, inTheWay: 37, lastingMonth: 6, lastingWeek: 9, lastingDay: 14 },
  levin: { studies: 66 },
  godbee: { studies: 20, papers: 14, lab: 7, trials: 2, questionnaire: 11 },
  stockton: { people: 16, sessions: 8 },
  francis: { people: 377, groups: 3 },
};

// The review of mindfulness trials and the school trial, exactly as content/courses/sleep-mind/helpers.js
// has them (MINDFULNESS there; the test checks that the two stay equal). Goyal and colleagues, JAMA Internal
// Medicine, 2014: 47 trials. The MYRIAD trial (Kuyken and colleagues, 2022): 85 schools. Lesson 5 uses the first.
export const MINDFULNESS = { goyalTrials: 47, myriadSchools: 85, myriadYear: 2022 };

const fmt = new Intl.NumberFormat('en');
/** "2,250" */
export const n = (value) => fmt.format(value);

/* ---------------------------------------------------------------------------- figures */

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Lesson 4: a sensation that rises, crests and falls. A diagram of a common pattern. */
export const WAVE_FIGURE = {
  type: 'svg', viewBox: '0 0 380 186', maxWidth: 420,
  alt: 'A diagram: a single smooth hump. The line rises from low on the left, crests in the middle and falls again on the right. The three parts are labelled rises, crests and falls.',
  caption: 'A diagram of a common pattern. It is not a measurement, and no two waves are alike.',
  content: [
    '<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="34" y1="150" x2="356" y2="150"/>',
    '<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="34" y1="150" x2="34" y2="22"/>',
    '<path class="fill-orange-soft" d="M40 146 C110 146 130 40 195 40 C260 40 280 146 350 146 Z"/>',
    '<path class="fill-none stroke-orange" stroke-width="3.5" stroke-linecap="round" d="M40 146 C110 146 130 40 195 40 C260 40 280 146 350 146"/>',
    '<text class="fig-label" x="92" y="84" text-anchor="middle">rises</text>',
    '<text class="fig-label" x="195" y="30" text-anchor="middle">crests</text>',
    '<text class="fig-label" x="300" y="84" text-anchor="middle">falls</text>',
    '<text class="fig-label-sm" x="195" y="174" text-anchor="middle">time</text>',
    '<text class="fig-label-sm" x="42" y="16">how strong the sensation is</text>',
  ].join(''),
};

/** Lesson 5: attention as a torch that drifts to the past and the future and is brought back. */
export const TORCH_FIGURE = {
  type: 'svg', viewBox: '0 0 440 214', maxWidth: 480,
  alt: 'A diagram: three boxes in a row, labelled the past, now and the future. A torch below points its beam at the box labelled now. Dashed arrows show the beam drifting to the past and to the future, and a solid arrow shows it being brought back to now.',
  caption: 'A diagram. The drifting is not a fault. The coming back is the skill.',
  content: [
    '<path class="fill-yellow-soft" d="M220 168 L166 72 L274 72 Z"/>',
    '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="16" y="24" width="112" height="48" rx="10"/>',
    '<rect class="fill-yellow-soft stroke-ink" stroke-width="3" x="164" y="24" width="112" height="48" rx="10"/>',
    '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="312" y="24" width="112" height="48" rx="10"/>',
    '<text class="fig-label" x="72" y="53" text-anchor="middle">the past</text>',
    '<text class="fig-label-lg" x="220" y="54" text-anchor="middle">now</text>',
    '<text class="fig-label" x="368" y="53" text-anchor="middle">the future</text>',
    '<rect class="fill-ink" x="208" y="166" width="24" height="34" rx="6"/>',
    '<path class="fill-none stroke-gray" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" d="M190 120 C150 120 110 110 84 82"/>',
    '<path class="fill-none stroke-gray" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" d="M250 120 C290 120 330 110 356 82"/>',
    '<path class="fill-gray" d="M84 82 l12 4 l-8 8 Z"/>',
    '<path class="fill-gray" d="M356 82 l-12 4 l8 8 Z"/>',
    '<text class="fig-label-sm" x="92" y="134" text-anchor="middle">drifts to replaying</text>',
    '<text class="fig-label-sm" x="350" y="134" text-anchor="middle">drifts to rehearsing</text>',
    '<path class="fill-none stroke-green" stroke-width="3.5" stroke-linecap="round" d="M120 160 C150 176 170 176 192 150"/>',
    '<path class="fill-green" d="M194 146 l-1 13 l-11 -7 Z"/>',
    '<text class="fig-label-sm text-green" x="96" y="186" text-anchor="middle">noticed, and brought back</text>',
  ].join(''),
};

/** Lesson 6: the sky and the weather. */
export const SKY_FIGURE = {
  type: 'svg', viewBox: '0 0 400 196', maxWidth: 440,
  alt: 'A diagram: a wide rectangle of sky labelled "the part that notices". Inside it are four shapes of weather, each with a label: a cloud labelled "a worry", a darker cloud labelled "a rush of fear", a sun labelled "a good mood" and a small cloud labelled "I\'m just a quiet person".',
  caption: 'A diagram of the image. The weather changes. The sky has room for all of it.',
  content: [
    '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="10" y="10" width="380" height="150" rx="14"/>',
    '<ellipse class="fill-surface stroke-ink" stroke-width="2" cx="86" cy="58" rx="56" ry="24"/>',
    '<text class="fig-label-sm" x="86" y="62" text-anchor="middle">a worry</text>',
    '<ellipse class="fill-gray-soft stroke-ink" stroke-width="2" cx="298" cy="112" rx="70" ry="26"/>',
    '<text class="fig-label-sm" x="298" y="116" text-anchor="middle">a rush of fear</text>',
    '<circle class="fill-yellow stroke-ink" stroke-width="2" cx="318" cy="46" r="20"/>',
    '<text class="fig-label-sm" x="262" y="34" text-anchor="end">a good mood</text>',
    '<ellipse class="fill-surface stroke-ink" stroke-width="2" cx="116" cy="124" rx="94" ry="22"/>',
    '<text class="fig-label-sm" x="116" y="128" text-anchor="middle">"I\'m just a quiet person"</text>',
    '<text class="fig-label" x="200" y="182" text-anchor="middle">the sky: the part that notices</text>',
  ].join(''),
};

const twoLines = (text) => {
  const words = text.split(' ');
  if (text.length <= 15 || words.length < 2) return [text];
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ').length;
    if (Math.abs(a - text.length / 2) < Math.abs(words.slice(0, best).join(' ').length - text.length / 2)) best = i;
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
};

/**
 * The map of the course from lesson 1, redrawn: three parts, two skills in each.
 * `met` lists the ids of the skills the learner has met so far (drawn filled); the rest are drawn as outlines.
 */
export function mapFigure(met = []) {
  const colors = { open: 'teal', aware: 'blue', engaged: 'orange' };
  const colW = 180;
  const parts = PARTS.map((part, col) => {
    const x = 10 + col * (colW + 10);
    const skills = PROCESSES.filter((p) => p.part === part.id);
    const boxes = skills.map((p, row) => {
      const y = 44 + row * 66;
      const on = met.includes(p.id);
      const lines = twoLines(p.name);
      const text = lines.map((line, i) => `<text class="fig-label-sm" x="${x + colW / 2}" y="${y + (lines.length === 1 ? 33 : 26 + i * 16)}" text-anchor="middle">${esc(line)}</text>`).join('');
      const mark = on ? `<text class="fig-label-sm" x="${x + colW - 14}" y="${y + 17}" text-anchor="middle">✓</text>` : '';
      return `<rect class="${on ? `fill-${colors[part.id]}-soft` : 'fill-surface'} stroke-ink" stroke-width="${on ? 2.5 : 2}" ${on ? '' : 'stroke-dasharray="5 5" '}x="${x}" y="${y}" width="${colW}" height="56" rx="10"/>${text}${mark}`;
    }).join('');
    return `<text class="fig-label text-${colors[part.id]}" x="${x + colW / 2}" y="28" text-anchor="middle">${esc(part.name)}</text>${boxes}`;
  }).join('');
  const names = (ids) => PROCESSES.filter((p) => ids.includes(p.id)).map((p) => p.name.toLowerCase()).join(', ');
  const rest = PROCESSES.filter((p) => !met.includes(p.id)).map((p) => p.id);
  return {
    type: 'svg', viewBox: '0 0 580 180', maxWidth: 600,
    alt: `A diagram of the six skills of ACT in three columns: ${PARTS.map((part) => `${part.name} (${names(PROCESSES.filter((p) => p.part === part.id).map((p) => p.id))})`).join('; ')}. Ticked and filled in, as met so far: ${names(met)}. Still to come, drawn as dashed outlines: ${names(rest)}.`,
    caption: 'The map from lesson 1. A tick marks a skill you have met.',
    content: parts,
  };
}

/* -------------------------------------------------------------------- lesson 4: pools */

// "Which response is willingness?": one made-up person, one feeling, four things they might do.
//   willing  makes room for the feeling and does the thing that matters
//   fight    works on the feeling to force it down
//   avoid    gets away from the situation
//   wait     puts the thing off until the feeling has gone
export const WILLING_CASES = [
  {
    who: DANIELA, scene: `${DANIELA}'s hands shake before her solo with the community choir. Singing in it matters to her.`,
    willing: 'She lets her hands shake, and sings',
    fight: 'She grips the music stand and orders her hands to stop shaking',
    avoid: 'She tells the conductor she has a sore throat and sits the solo out',
    wait: 'She decides to take a solo next year, once she no longer gets nervous',
  },
  {
    who: PIOTR, scene: `${PIOTR}'s stomach knots when he thinks of phoning his brother after their quarrel. Mending things matters to him.`,
    willing: 'He feels the knot in his stomach, and dials the number',
    fight: 'He tells himself over and over that there is nothing to be nervous about',
    avoid: 'He sends a two-word text instead and switches his phone off',
    wait: 'He will ring when he can think about it without his stomach knotting',
  },
  {
    who: LEILANI, scene: `${LEILANI} feels a wave of shyness at the door of her first evening class. Learning to draw matters to her.`,
    willing: 'She walks in with the shyness, and takes a seat',
    fight: 'She stands in the corridor arguing herself out of feeling shy',
    avoid: 'She goes home and tells herself the class was probably full',
    wait: 'She will join once she feels confident with new people',
  },
  {
    who: YUSUF, scene: `${YUSUF}'s face burns when he thinks of apologising to a neighbour he snapped at. Being a fair neighbour matters to him.`,
    willing: 'He knocks on the door with his face burning, and says sorry',
    fight: 'He paces the kitchen trying to cool his face down first',
    avoid: 'He takes a different route so that the two of them do not meet',
    wait: 'He will apologise when the embarrassment has worn off',
  },
];
export const WILLING_WHY = {
  fight: 'That is a fight with the feeling. Lesson 2 showed how such fights tend to go, and meanwhile the thing that matters waits.',
  avoid: 'That gets away from the feeling by getting away from the thing that matters: experiential avoidance, in lesson 2\'s words.',
  wait: 'That makes the feeling the gatekeeper. Willingness means doing the thing with the feeling present, not after it has left.',
};

// The edges of acceptance: a feeling inside the skin, or a situation outside it.
export const EDGE_BUCKETS = ['Inside the skin: make room', 'A situation: act to change it'];
export const INSIDE = [
  'A lurch in the stomach before a hard phone call',
  'The urge to check a phone during a film',
  'Sadness on the day a friend moves away',
  'A hot face after a slip of the tongue',
  'Nerves on the morning of a driving test',
  'An awkward memory that pops up in the shower',
];
export const OUTSIDE = [
  { text: 'A landlord who will not repair the heating', why: 'A cold flat is a situation, and it can and should be changed: a complaint, a tenants\' group, the housing authority.' },
  { text: 'A manager who shouts at staff in front of customers', why: 'That is mistreatment. It calls for action: a record of what happened, a complaint, support from others.' },
  { text: 'A colleague who keeps making remarks about someone\'s accent', why: 'That is discrimination. It is never something to accept. It calls for action.' },
  { text: 'Wages that arrive late month after month', why: 'That is a situation outside the skin, and it can and should be changed.' },
  { text: 'A partner who decides who the other may see', why: 'Control like this is mistreatment. It calls for support and safety, never for acceptance. A doctor, a helpline or someone trusted can help.' },
  { text: 'A broken light on a dark stairwell', why: 'That is a danger, and dangers are for fixing or reporting.' },
];
export const INSIDE_WHY = 'This happens inside the skin. It cannot be switched off directly, so it is the kind of thing willingness is for.';

// What willingness is, and four things it is mistaken for.
export const NOT_BUCKETS = ['Willingness', 'Something else'];
export const WILLING_YES = [
  'Feels the knot in her stomach, and makes the call she has been putting off',
  'Lets the tears come at the farewell, and stays to say goodbye',
  'Notices the urge to check his phone, lets it be, and goes on reading to his daughter',
  'Walks into the interview with her heart racing, because the job matters to her',
];
export const WILLING_NO = [
  { kind: 'resignation', text: '"There is no point. I will always be like this." He stops applying for jobs', why: 'Resignation: giving up on what matters. Willingness is about a feeling, and it is for the sake of acting.' },
  { kind: 'gritted', text: 'Sits through the dinner with a clenched jaw, counting the minutes until the feeling ends', why: 'Putting up with it through gritted teeth is still a fight with the feeling.' },
  { kind: 'wallowing', text: 'Spends the whole evening going over and over how bad he feels', why: 'Wallowing: absorbed in the feeling, with nothing done for what matters.' },
  { kind: 'trick', text: 'Says "I accept it", then checks every minute whether it has gone yet', why: 'If you are accepting it in order to get rid of it, it is not acceptance. It is the old fight in new clothes.' },
  { kind: 'liking', text: 'Tells herself she ought to enjoy feeling nervous', why: 'Willingness is not liking or wanting. A person can be willing to have a feeling and still dislike it.' },
];

/* -------------------------------------------------------------------- lesson 5: pools */

export const WHEN_BUCKETS = ['In the past', 'Here, now', 'In the future'];
export const WHEN_ITEMS = {
  past: [
    'Replaying what she said at lunch',
    '"I should never have sent that email"',
    'Going over last week\'s argument again',
    'Wondering why the interview went so badly',
  ],
  now: [
    'The weight of the cup in his hand',
    'The sound of rain on the window',
    'What the person opposite is saying',
    'The feel of her feet on the floor',
    'Noticing that his shoulders are tight',
  ],
  future: [
    'Rehearsing tomorrow\'s phone call',
    '"What if the results are bad?"',
    'Planning what to say if she is asked',
    'Picturing next month\'s rent day',
  ],
};
export const WHEN_WHY = {
  past: 'This has already happened. Attention is on a replay.',
  now: 'This is here to be seen, heard or felt at this moment, outside or inside.',
  future: 'This has not happened. Attention is on a rehearsal.',
};

// "My mind wandered N times": the misreading that a wandering mind means the exercise has failed.
export const WANDER_CASES = [
  { who: DANIELA, she: 'She', her: 'her', task: 'sets out to follow ten breaths, feeling each one at the nostrils', anchor: 'the breath', drifts: ['planning dinner', 'replaying a remark from work', 'wondering about the weekend', 'a tune from the radio'] },
  { who: PIOTR, she: 'He', her: 'his', task: 'washes up and tries to keep his attention on the warm water and the plates', anchor: 'the water and the plates', drifts: ['an email he has not answered', 'what his brother said on Sunday', 'whether the car will pass its test', 'tomorrow\'s shopping'] },
  { who: LEILANI, she: 'She', her: 'her', task: 'listens to a friend\'s story and tries to keep her attention on what her friend is saying', anchor: 'her friend\'s voice', drifts: ['what she will say next', 'a bill she has not paid', 'something her friend said last year', 'the time'] },
  { who: YUSUF, she: 'He', her: 'his', task: 'reads a bedtime story and tries to keep his attention on the page and his daughter\'s face', anchor: 'the page and his daughter', drifts: ['Friday\'s meeting', 'an old argument', 'the washing still in the machine', 'a message he has not sent'] },
];
export const COUNT_WORDS = { 2: 'twice', 3: 'three times', 4: 'four times' };

export const NOW_BUCKETS = ['How ACT uses it', 'A misunderstanding'];
export const NOW_YES = [
  'Coming back on purpose is the skill',
  'Eyes can stay open',
  'It can be done in the middle of a meeting',
  'Planning and remembering are still useful',
  'The mind is expected to wander',
  'A few breaths can be enough',
];
export const NOW_NO = [
  { text: 'The aim is an empty mind', why: 'Nobody can empty a mind to order. The aim is to notice where attention is and to be able to bring it back.' },
  { text: 'A wandering mind means failure', why: 'Every mind wanders. Noticing it and coming back is the exercise.' },
  { text: 'It is a way to relax', why: 'Feeling calmer sometimes follows. It is not the aim, and the skill is just as useful when you stay tense.' },
  { text: 'It needs long sessions of meditation', why: 'ACT uses short, practical exercises, often with the eyes open.' },
  { text: 'It switches unwanted thoughts off', why: 'Thoughts keep arriving. What changes is whether attention goes with them.' },
  { text: 'It suits everyone and can do no harm', why: 'Some people find inward attention unpleasant, and stopping is a sensible response.' },
];

/* -------------------------------------------------------------------- lesson 6: pools */

export const SELF_BUCKETS = ['A story about myself', 'Noticing what is here now'];
export const STORIES = [
  '"I\'m hopeless with money"',
  '"I\'m the funny one"',
  '"I\'ve never been sporty"',
  '"I\'m the strong one in this family"',
  '"I\'m not a creative person"',
  '"I\'m someone who always finishes things"',
];
export const NOTICINGS = [
  '"My shoulders are up round my ears"',
  '"There is the urge to check my phone"',
  '"I can hear the fridge humming"',
  '"I notice I\'m rehearsing an argument"',
  '"My jaw is tight"',
  '"A worry about Friday has just shown up"',
];
export const STORY_WHY = 'A summary of many past moments, stated as what this person is. It says nothing about what is happening now.';
export const NOTICING_WHY = 'A report of what is being experienced at this moment. A minute from now it may be different.';

// The same experience said as something a person is, and as something a person has or notices.
export const HAVE_BUCKETS = ['"I am it"', '"I have it" or "I notice it"'];
export const HAVE_PAIRS = [
  { am: '"I am anxious"', have: '"I notice anxiety in my chest"' },
  { am: '"I\'m a failure"', have: '"I\'m having the thought that I\'m a failure"' },
  { am: '"I\'m an angry person"', have: '"Anger is here right now"' },
  { am: '"I\'m useless"', have: '"There is the \'useless\' story again"' },
  { am: '"I\'m a worrier"', have: '"A worry has just shown up"' },
  { am: '"I\'m broken"', have: '"I notice a wave of sadness"' },
];

export const SELF_NOT_BUCKETS = ['What ACT means', 'Not what ACT means'];
export const SELF_YES = [
  'Noticing "there is the not-good-enough story" and getting on with the day',
  'Feeling sad at a farewell, and knowing the sadness is not the whole of you',
  'Seeing "I\'m no good with numbers" as a summary of the past, not a rule for the future',
  'Knowing that you are the one who hears a worry, and are not the worry',
];
export const SELF_NO = [
  { kind: 'numb', text: 'Watching your own life from far away and feeling nothing', why: 'That is numbness. The point of the noticing place is to be able to feel more of life, not less.' },
  { kind: 'soul', text: 'A soul that floats free of the body', why: 'Nothing supernatural is claimed. It is an everyday observation: experiences change, and you are there noticing them.' },
  { kind: 'false', text: 'Every belief you hold about yourself is false', why: 'Stories about ourselves are often true enough, and useful. The trouble starts when one of them is treated as a rule.' },
  { kind: 'unreal', text: 'Feeling unreal or cut off from yourself much of the time', why: 'That is not this skill. If it is frequent or distressing, it is something to raise with a doctor or mental health professional.' },
  { kind: 'never', text: 'Never describing yourself in any way again', why: 'Nobody could, and nobody needs to. The skill is to hold a description lightly.' },
];

// Daniela at three ages, for the timeline of lesson 6: everything on the list changes, and someone notices it all.
export const DANIELA_AGES = [
  { id: 'ten', year: 10, label: 'Schoolgirl', note: 'At school. A body about 140 centimetres tall. A thought that fills her days: "I hate maths." A feeling: dread on Sunday evenings.' },
  { id: 'thirty', year: 30, label: 'New mother', note: 'A nurse, and a new mother. A different body. A thought that fills her days: "Will I cope?" A feeling: a tired sort of joy.' },
  { id: 'fiftyfive', year: 55, label: 'Grandmother', note: 'A ward manager, and a grandmother. A different body again. A thought that fills her days: "Where did the time go?" A feeling: pride, and some worry.' },
];
