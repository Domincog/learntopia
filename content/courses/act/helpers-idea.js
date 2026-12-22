// Acceptance and Commitment Therapy · lessons 1 to 3 (what-act-is, the-struggle, defusion)
// The study table, the facts, the care wording, the figures and the question pools of these three lessons.
//
// Every study a lesson names has a row in STUDIES with its authors, year, journal, sample, comparison, result
// and what is known since. tests/act-idea.test.mjs keeps a second, separately typed table of the key numbers
// and checks that the two agree, and that no lesson names a study that is missing here.
//
// How each row was checked (December 2026):
//   [P]  against the paper itself (full text, or the published abstract where that is all a row needs)
//   [R]  against a reliable account of it: the journal's or PubMed's record, the authors' own page, or a
//        later paper that quotes it
// Details that could not be confirmed are listed under `leftOut` and are not in the lessons.
//
// General education about a therapy and the research behind it. Nothing here assesses, scores or labels the
// learner, and no question asks for the learner's own thoughts, feelings or history.
import { PARTS, PROCESSES, NOOR } from './helpers.js';

/* ------------------------------------------------------------------------------ care */

// The words every "try it" step carries (rule 3 of the course brief). The test checks that they are there.
export const OPTIONAL = 'This is optional, and you can stop at any point.';
export const MILD = 'mild and everyday';
/** Said once in a lesson that invites the learner to use a thought of their own. */
export const NOT_THE_PLACE = 'This is not the place for painful memories, trauma, or anything that feels overwhelming: those are for work with a trained professional.';
/** The fair one-sentence summary of the trial evidence (the figures are lesson 9's). No full stop at the end. */
export const FAIR_SUMMARY = 'ACT does better than no treatment, a waiting list or usual care for a range of problems, and about as well as established therapies such as cognitive behavioural therapy (CBT), not better';
/** Where acceptance stops (rule 4). Lesson 1 shows it; lesson 4 teaches it in full. */
export const EDGES = 'Acceptance in ACT is only about what happens **inside the skin**. It is never about putting up with mistreatment, abuse, discrimination, danger, or a situation that can and should be changed: changing those is what the "commit" half is for.';
export const SYMPTOMS = 'It also never means ignoring a symptom that needs medical attention. Chest pain or trouble breathing is a reason to call your local emergency number.';

/* --------------------------------------------------------------------------- studies */

export const STUDIES = {
  /* ---- lesson 1, what-act-is ---- */
  hayes1999: {
    authors: 'Steven C. Hayes, Kirk D. Strosahl and Kelly G. Wilson', cite: 'Hayes, Strosahl and Wilson, 1999', year: 1999,
    journal: 'Acceptance and Commitment Therapy: An Experiential Approach to Behavior Change. New York: Guilford Press (a book; second edition 2012).',
    sample: 'Not a study: the first full account of the therapy, written for therapists.',
    comparison: 'None. It sets out the approach and its exercises.',
    result: 'The source of most of ACT\'s well-known exercises and images, including the "milk" word-repetition exercise, "I\'m having the thought that", thanking the mind and the tug of war with a monster.',
    since: 'ACT had been developed by Hayes from the early 1980s. The second edition (dated 2012, published at the end of 2011, subtitled The Process and Practice of Mindful Change) reorganised the book round psychological flexibility and its six processes.',
    checked: '[R] publisher\'s and library records for the title, authors and year; Masuda and colleagues (2004, full text) say their word-repetition rationale and training were drawn from this book; Bach and Hayes (2002, full text) list the book as the source of their sessions; the tug of war with a monster is attributed to it by the Association for Contextual Behavioral Science (contextualscience.org) and by clinical handouts that cite it. Re-checked December 2026.',
    leftOut: 'Page numbers and the wording of any exercise: the lessons describe each in their own words. The word "hexaflex" for the six-sided diagram was not traced to a first use, so the lesson says only that ACT books call it that.',
  },
  hayes2006: {
    authors: 'Steven C. Hayes, Jason B. Luoma, Frank W. Bond, Akihiko Masuda and Jason Lillis', cite: 'Hayes and colleagues, 2006', year: 2006,
    journal: 'Acceptance and commitment therapy: model, processes and outcomes. Behaviour Research and Therapy 44(1), 1-25.',
    sample: 'A review by ACT\'s developer and colleagues of the model and of the studies to that date.',
    comparison: 'A review, with pooled results of the early trials.',
    result: 'Defines psychological flexibility, in substance, as the ability to contact the present moment fully as a conscious human being and to change or persist in behaviour when doing so serves valued ends. It also says there were not yet enough well-controlled studies to conclude that ACT is generally more effective than other active treatments.',
    since: 'The definition is the one the field still uses. Later meta-analyses (lesson 9) have kept to the same conclusion about other active treatments.',
    checked: '[P] published abstract (PubMed 16300724) for the conclusion about active treatments; [R] the definition as quoted in later papers and in the ACBS pages ("the ability to contact the present moment more fully as a conscious human being, and to change or persist in behavior when doing so serves valued ends"). Re-checked December 2026.',
    leftOut: 'The definition is given in plain words and is not quoted, because its exact wording was not checked against the paper.',
  },
  bach2002: {
    authors: 'Patricia Bach and Steven C. Hayes', cite: 'Bach and Hayes, 2002', year: 2002,
    journal: 'The use of acceptance and commitment therapy to prevent the rehospitalization of psychotic patients: a randomized controlled trial. Journal of Consulting and Clinical Psychology 70(5), 1129-1139.',
    sample: '80 inpatients of a state psychiatric hospital in Nevada, United States, who had auditory hallucinations or delusions. About one in five of the patients approached agreed to take part.',
    comparison: 'Random assignment, 40 to each group: the hospital\'s usual care (medicine, groups, case management) against usual care plus four individual ACT sessions of 45 to 50 minutes, given by a psychology intern (the first author) trained by Hayes.',
    result: 'Four months after discharge, 35 people in each group could be followed (in each group four had moved away and one had died). Back in hospital: 7 of 35 with ACT (20%) against 14 of 35 with usual care (40%). Reporting symptoms at follow-up: 21 of 35 with ACT against 11 of 35. Among those reporting symptoms, the ACT group rated them as less believable; how often they occurred and how distressing they were did not differ.',
    since: 'A one-year follow-up of the same 80 people still found fewer returns to hospital in the ACT group (Bach, Hayes and Gallop, 2012). A second small trial pointed the same way without a statistically clear difference (Gaudiano and Herbert, 2006). A 2021 meta-analysis of six trials found no clear effect of ACT on psychotic symptoms (Brown and colleagues, 2021).',
    checked: '[P] full text, re-read December 2026: 80 inpatients with auditory hallucinations or delusions at admission, one in five of those approached agreed, random assignment 40 per group, four 45 to 50 minute sessions by a psychology intern trained by Hayes, four moved away and one died in each group, 35 followed in each, 7 (20%) against 14 (40%) rehospitalised within four months, 21 (60%) against 11 (31%) reporting symptoms, lower believability in the ACT group; the authors\' own list of limits (self-reported symptoms, no standardised measures, no check of adherence to the manual)',
  },
  bach2012: {
    authors: 'Patricia Bach, Steven C. Hayes and Robert Gallop', cite: 'Bach, Hayes and Gallop, 2012', year: 2012,
    journal: 'Long-term effects of brief acceptance and commitment therapy for psychosis. Behavior Modification 36(2), 165-181.',
    sample: 'The same 80 inpatients as Bach and Hayes (2002).',
    comparison: 'The same two groups, followed for one year after discharge.',
    result: 'The ACT group showed less rehospitalisation than the usual-care group at four months and again at one year.',
    since: 'Still one sample, analysed by the original authors.',
    checked: '[P] published abstract (PubMed 22116935), re-read December 2026',
    leftOut: 'One-year counts: not in the abstract, so not stated.',
  },
  gaudiano2006: {
    authors: 'Brandon A. Gaudiano and James D. Herbert', cite: 'Gaudiano and Herbert, 2006', year: 2006,
    journal: 'Acute treatment of inpatients with psychotic symptoms using acceptance and commitment therapy: pilot results. Behaviour Research and Therapy 44(3), 415-437.',
    sample: 'Psychiatric inpatients with psychotic symptoms at a hospital in the United States: a pilot study.',
    comparison: 'Random assignment to enhanced usual care, or to enhanced usual care plus individual ACT sessions.',
    result: 'At discharge the ACT group did better on mood symptoms, overall improvement, social impairment and distress about hallucinations. Rehospitalisation over four months was lower in the ACT group, but the difference did not reach statistical significance.',
    since: 'The journal published a correction to the paper in 2020. Later trials are pooled in Brown and colleagues (2021).',
    checked: '[P] published abstract (PubMed 15893293) and the record of the 2020 corrigendum (PubMed 31879017), re-read December 2026',
    leftOut: 'The sample size (40) and the rehospitalisation percentages appear only in secondary accounts, so the lesson calls it "a second small trial" and gives no figures.',
  },
  brown2021: {
    authors: 'E. Brown, M. Shrestha and R. Gray', cite: 'Brown and colleagues, 2021', year: 2021,
    journal: 'The safety and efficacy of acceptance and commitment therapy against psychotic symptomatology: a systematic review and meta-analysis. Brazilian Journal of Psychiatry 43(3), 324-336.',
    sample: 'Six randomised trials with 274 participants.',
    comparison: 'ACT against the comparison group of each trial.',
    result: 'The pooled effect on overall psychotic symptoms was small and not statistically significant. The trials were judged to be at high risk of bias, and the authors concluded that the evidence was inadequate to say that ACT is a safe and effective treatment for psychotic symptoms.',
    since: 'Brown and colleagues put the larger effect reported by an earlier meta-analysis down to errors in data extraction. A broader 2020 meta-analysis of acceptance- and mindfulness-based therapies for psychosis (Jansen and colleagues, Schizophrenia Research 215, 25-37: 16 studies, 1,268 people) found benefits for overall symptoms and hospitalisation and no significant effect on positive symptoms (hallucinations and delusions). Reviews disagree, and the trials are few.',
    checked: '[P] published abstract (PubMed 32756808): six trials, 274 participants, the pooled effect (g = -0.21, 95% CI -0.60 to 0.18, not significant), the high risk of bias and the conclusion; [P] abstract of Jansen and colleagues (2020, PubMed 31780349). Re-checked December 2026.',
  },
  jansen2020: {
    authors: 'Jens Einar Jansen, John Gleeson, Sarah Bendall, Simon Rice and Mario Alvarez-Jimenez', cite: 'Jansen and colleagues, 2020', year: 2020,
    journal: 'Acceptance- and mindfulness-based interventions for persons with psychosis: a systematic review and meta-analysis. Schizophrenia Research 215, 25-37.',
    sample: '16 randomised trials with 1,268 people with a schizophrenia spectrum disorder, published up to October 2018.',
    comparison: 'Acceptance- and mindfulness-based therapies (ACT among them) against the comparison group of each trial.',
    result: 'Moderate to large effects on overall symptoms and on hospitalisation, at the end of treatment and at follow-up; small effects on negative symptoms; no significant effect on positive symptoms (hallucinations and delusions), anxiety or quality of life. The authors rated most trials (75%) at low risk of bias.',
    since: 'Brown, Shrestha and Gray, who were completing their own review of ACT for psychosis, published a letter questioning figures in this and other meta-analyses ("Potential errors in reported meta-analyses", Schizophrenia Research 222, 522, 2020). Their 2021 review of ACT alone found no clear effect on symptoms. Reviews disagree, and the trials are few.',
    checked: '[P] published abstract (PubMed 31780349) and the PubMed record of the letter (PubMed 32444203), read December 2026 by the course reviewer',
  },
  atjak2015: {
    authors: 'Jacqueline A-Tjak, Michelle Davis, Nexhmedin Morina, Mark Powers, Jasper Smits and Paul Emmelkamp', cite: 'A-Tjak and colleagues, 2015', year: 2015,
    journal: 'A meta-analysis of the efficacy of acceptance and commitment therapy for clinically relevant mental and physical health problems. Psychotherapy and Psychosomatics 84(1), 30-36.',
    sample: '39 randomised trials with 1,821 patients.',
    comparison: 'ACT against waiting lists, psychological placebo, usual treatment and established treatments.',
    result: 'ACT did better than waiting lists, psychological placebo and usual treatment, and was not significantly different from established treatments such as cognitive behavioural therapy.',
    since: 'Lesson 9 (author C) tells this study and the later reviews in full. Lessons 1 to 3 use only the one-sentence summary and give no pooled figures.',
    checked: '[P] published abstract (PubMed 25547522), re-read December 2026. Not named in lessons 1 to 3: it is the check behind FAIR_SUMMARY.',
  },
  /* ---- lesson 2, the-struggle ---- */
  wegner1987: {
    authors: 'Daniel M. Wegner, David J. Schneider, Samuel R. Carter and Teri L. White', cite: 'Wegner and colleagues, 1987', year: 1987,
    journal: 'Paradoxical effects of thought suppression. Journal of Personality and Social Psychology 53(1), 5-13.',
    sample: 'Experiment 1: 34 undergraduates at Trinity University in Texas (14 men, 20 women), each alone in a room, saying their thoughts into a tape recorder.',
    comparison: 'Random assignment, 17 to each group. One group tried not to think of a white bear for five minutes and then tried to think of one for five minutes; the other group did the two in the opposite order. Everyone rang a bell at each thought or mention of a white bear.',
    result: 'While suppressing, students still showed the thought 6.78 times in five minutes on average (more than once a minute), against 19.22 times while trying to think of it. In the "think of it" period, students who had suppressed first showed it about 22 times against about 16 for those who thought of it from the start: the rebound.',
    since: 'Repeated many times with mixed results: see Abramowitz and colleagues (2001), Wang and colleagues (2020) and Niczyporuk (2025).',
    checked: '[P] full text, re-read December 2026: 34 Trinity University undergraduates (14 men, 20 women), random assignment to the two orders, 17 per group, bell and spoken mentions, the means of 6.78 (suppression) and 19.22 (expression), "more than once per minute" in the paper\'s own words, and Table 1, whose three measures sum to 22.06 (suppression first) and 16.38 (expression first) for the "think of it" period',
    leftOut: 'Experiment 2 (a set distractor thought reduced later preoccupation) is not in the lesson.',
  },
  abramowitz2001: {
    authors: 'Jonathan S. Abramowitz, David F. Tolin and Gordon P. Street', cite: 'Abramowitz, Tolin and Street, 2001', year: 2001,
    journal: 'Paradoxical effects of thought suppression: a meta-analysis of controlled studies. Clinical Psychology Review 21(5), 683-703.',
    sample: 'A meta-analysis of controlled studies of thought suppression.',
    comparison: 'People told to suppress a thought against people not told to.',
    result: 'A small to moderate rebound effect, which varied with the kind of thought and with how thoughts were counted. Participants with clinical diagnoses did not show larger rebound effects than others, though only a few studies included them.',
    since: 'Superseded by Wang and colleagues (2020), who had more studies and corrected for publication bias.',
    checked: '[P] published abstract (PubMed 11434226), re-read December 2026',
    leftOut: 'The number of studies pooled: not in the abstract, so not stated.',
  },
  wang2020: {
    authors: 'Deming (Adam) Wang, Martin S. Hagger and Nikos L. D. Chatzisarantis', cite: 'Wang, Hagger and Chatzisarantis, 2020', year: 2020,
    journal: 'Ironic effects of thought suppression: a meta-analysis. Perspectives on Psychological Science 15(3), 778-793.',
    sample: '31 studies of the white-bear kind, published from 1987 to 2015.',
    comparison: 'People told to suppress a thought against people told to think of it or given no instruction, with and without an extra mental task (cognitive load).',
    result: 'While suppressing with no extra task, people had the thought less than the comparison group; with an extra task they had it more. Afterwards there was a small rebound on average (d = 0.19, 95% confidence interval 0.02 to 0.35). There were signs that small studies with striking results were over-represented, and the estimate corrected for that was not significantly different from zero.',
    since: 'The authors wrote that the correction "raises questions over the true magnitude and even the existence of the effect", cautioned that correction methods are themselves uncertain, and called for large preregistered replications. A 2025 review reached a similar view (Niczyporuk, 2025).',
    checked: '[P] the authors\' accepted manuscript (James Cook University repository), re-read December 2026: 31 studies published 1987 to 2015, fewer target thoughts during suppression without load (d = -1.38) and more with load (d = 0.34, 7 effect sizes), rebound d = 0.19 (0.02 to 0.35), the PEESE bias-corrected rebound not significantly different from zero, and the sentence quoted under `since`',
  },
  mamat2023: {
    authors: 'Zulkayda Mamat and Michael C. Anderson', cite: 'Mamat and Anderson, 2023', year: 2023,
    journal: 'Improving mental health by training the suppression of unwanted thoughts. Science Advances 9(38), eadh5292.',
    sample: '120 adults from 16 countries, taking part online during the COVID-19 pandemic.',
    comparison: 'Three days of training to suppress thoughts of feared future events, against training to suppress neutral thoughts.',
    result: 'Suppressing feared thoughts did not make them come back more. Afterwards participants reported less anxiety, negative mood and depression, and the last of these was still lower three months later.',
    since: 'One study with outcomes reported by the participants themselves. It awaits repetition by other groups.',
    checked: '[P] published abstract (PubMed 37729415), re-read December 2026',
  },
  niczyporuk2025: {
    authors: 'Aneta Niczyporuk', cite: 'Niczyporuk, 2025', year: 2025,
    journal: 'The effectiveness and adaptiveness of suppressing unwanted thoughts. Psychonomic Bulletin and Review 33(1), article 5 (online December 2025, in the 2026 volume).',
    sample: 'A critical review of the laboratory and questionnaire research on thought suppression.',
    comparison: 'A review.',
    result: 'Concludes that in healthy people suppression can be effective and that paradoxical effects of thought suppression have not been convincingly demonstrated, and that whether suppression is adaptive depends on the person and the context. It also argues that questionnaire measures of suppression partly reflect how often unwanted thoughts intrude.',
    since: 'Recent, and one author\'s reading of a disputed field. In 2026 the same author reported a white-bear experiment in which suppression worked while it lasted and the data gave strong evidence of no rebound (Consciousness and Cognition 145, 104135).',
    checked: '[P] full text (PubMed Central PMC12689852), re-read December 2026: the title (the draft had a wrong title), journal, issue and the conclusions; [P] published abstract of the 2026 experiment (PubMed 42800244)',
  },
  webb2012: {
    authors: 'Thomas L. Webb, Eleanor Miles and Paschal Sheeran', cite: 'Webb, Miles and Sheeran, 2012', year: 2012,
    journal: 'Dealing with feeling: a meta-analysis of the effectiveness of strategies derived from the process model of emotion regulation. Psychological Bulletin 138(4), 775-808.',
    sample: '306 experimental comparisons of ways of managing a feeling.',
    comparison: 'Experiments that told people to use a given strategy, sorted by strategy and pooled.',
    result: 'Distraction (d = 0.27), seeing the situation differently (d = 0.36) and perspective taking (d = 0.45) eased feelings by small to medium amounts. Suppressing the feeling itself (d = -0.04) or thoughts of what set it off (d = -0.12) did not.',
    since: 'The strength of an effect varied with the feeling, the strategy and the design of the study. Not named in the lesson: it is the check behind "can ease a feeling. Neither is a switch" in the step teach-control.',
    checked: '[P] published abstract only (PubMed 22582737), read December 2026',
  },
  hayes1996: {
    authors: 'Steven C. Hayes, Kelly G. Wilson, Elizabeth V. Gifford, Victoria M. Follette and Kirk Strosahl', cite: 'Hayes and colleagues, 1996', year: 1996,
    journal: 'Experiential avoidance and behavioral disorders: a functional dimensional approach to diagnosis and treatment. Journal of Consulting and Clinical Psychology 64(6), 1152-1168.',
    sample: 'Not an experiment: a theoretical paper that reviews earlier research.',
    comparison: 'None.',
    result: 'Defines experiential avoidance as what occurs when a person is unwilling to remain in contact with particular private experiences (bodily sensations, emotions, thoughts, memories) and takes steps to alter their form or frequency. The authors say that not all experiential avoidance is unhealthy, and limit their argument to avoidance that persists even when it is costly, useless or life distorting.',
    since: 'The idea is central to ACT. A 2007 review (Chawla and Ostafin, Journal of Clinical Psychology 63(9), 871-890) found that it is linked to many problems in the research literature, and that the basic limitation of that literature is how experiential avoidance is defined and measured. Lesson 9 returns to the measurement.',
    checked: '[P] full text, re-read December 2026, for the definition and the limits the authors set ("costly, useless, or life distorting"); [P] abstract of Chawla and Ostafin (2007, PubMed 17674402)',
  },
  /* ---- lesson 3, defusion ---- */
  titchener1915: {
    authors: 'Edward B. Titchener', cite: 'Titchener, 1915', year: 1915,
    journal: 'A Beginner\'s Psychology. New York: Macmillan (a textbook, first published 1915; often cited from its 1916 printing).',
    sample: 'Not a study: an observation in a textbook.',
    comparison: 'None.',
    result: 'Describes how a word repeated aloud over and over soon loses its meaning and becomes a mere sound.',
    since: 'The effect was later named "semantic satiation" (Leon Jakobovits James, 1962) and has been studied in the laboratory since.',
    checked: '[R] quoted with its pages in Tian and Huber (2010, Cognitive Psychology), who cite A Beginner\'s Psychology, and cited by Masuda and colleagues (2004, full text), who cite Titchener (1916, page 425). Re-checked December 2026',
    leftOut: 'The lesson says "more than a century ago" and gives no year, because the two sources cite different books by Titchener (first published 1910 and 1915).',
  },
  masuda2004: {
    authors: 'Akihiko Masuda, Steven C. Hayes, Casey F. Sackett and Michael P. Twohig', cite: 'Masuda and colleagues, 2004', year: 2004,
    journal: 'Cognitive defusion and self-relevant negative thoughts: examining the impact of a ninety year old technique. Behaviour Research and Therapy 42(4), 477-485.',
    sample: 'Eight female undergraduates aged 18 to 19 at the University of Nevada, Reno. Each chose two negative thoughts about herself and restated each as one word.',
    comparison: 'Two small experiments of four students each, in which each student\'s two thoughts were randomly given to the two conditions, each run three times. Saying the word aloud as fast as possible for 30 seconds (after an explanation and a practice with the word "milk") was compared with reading an article on Japan (first experiment) or with "thought control": an explanation that negative thoughts should be removed by confronting them, making them more positive, distraction or suppression, and a 30-second breathing exercise applied to the thought (second experiment).',
    result: 'For all eight students, self-rated discomfort and believability (each from 0 to 100) were lower after word repetition than after the comparison task.',
    since: 'Two further checks with 10 and 23 other students found that the explanations alone did not account for the result. The authors wrote that the data do not show that the technique is clinically useful. A later study by the same group found that discomfort fell within 3 to 10 seconds of repetition and believability within 20 to 30 seconds (Masuda and colleagues, 2009, Behavior Modification 33(2), 250-262). Laboratory studies of ACT\'s components are pooled in Levin and colleagues (2012).',
    checked: '[P] full text, re-read December 2026: sample, both experiments, the scales, the result for every participant, the control studies and the authors\' caution. The draft lesson called the second comparison "trying not to think the thought"; the paper\'s condition was a package of control methods, and the lesson now says so. [P] abstract of Masuda and colleagues (2009, PubMed 19028961)',
    leftOut: 'The example thoughts in the paper are not quoted. The sample of the 2009 study was not confirmed and is not stated.',
  },
  levin2012: {
    authors: 'Michael E. Levin, Mikaela J. Hildebrandt, Jason Lillis and Steven C. Hayes', cite: 'Levin and colleagues, 2012', year: 2012,
    journal: 'The impact of treatment components suggested by the psychological flexibility model: a meta-analysis of laboratory-based component studies. Behavior Therapy 43(4), 741-756.',
    sample: '66 laboratory-based studies, each testing one part of ACT.',
    comparison: 'One component against an inactive comparison condition (and, for some analyses, against other components).',
    result: 'Significant positive effects compared with inactive conditions for acceptance, defusion, present-moment, values, and mixed mindfulness components. Effects were larger when a component was taught with exercises and metaphors than with an explanation alone.',
    since: 'The review was written by ACT researchers, including its developer, and laboratory tasks are short tests, not treatment.',
    checked: '[P] published abstract only (PubMed 23046777), re-read December 2026: the full text could not be obtained',
    leftOut: 'The size of the effects, the share of studies done with students, and how long effects lasted: not in the abstract, so not stated. The abstract does not list self-as-context or committed action among the components with significant effects.',
  },
};

/** "Bach and Hayes, 2002": how a lesson names a study. */
export const cite = (key) => {
  if (!STUDIES[key]) throw new Error(`no study "${key}" in helpers-idea.js`);
  return STUDIES[key].cite;
};

/* ----------------------------------------------------------------------------- facts */

// The numbers the lessons print. Each comes from the row of STUDIES named beside it.
export const FACTS = {
  act: { begun: 'the early 1980s', bookYear: 1999 },                                   // hayes1999
  bach: { people: 80, perGroup: 40, followed: 35, sessions: 4, months: 4, backAct: 7, backUsual: 14, per100Act: 20, per100Usual: 40, symptomsAct: 21, symptomsUsual: 11 },   // bach2002
  brown: { trials: 6, people: 274 },                                                    // brown2021
  jansen: { studies: 16, people: 1268 },                                                // jansen2020
  wegner: { students: 34, perGroup: 17, minutes: 5, whileSuppressing: 7, afterSuppressing: 22, fromTheStart: 16 },   // wegner1987 (6.78, 22.06, 16.38)
  wang: { studies: 31 },                                                                // wang2020
  mamat: { adults: 120, days: 3 },                                                      // mamat2023
  masuda: { students: 8, perExperiment: 4, seconds: 30, scaleTop: 100 },                // masuda2004
  levin: { studies: 66 },                                                               // levin2012
};

/** The number of each lesson in the course, for the map (tests check it against course.js). */
export const LESSON_NUMBER = { defusion: 3, acceptance: 4, 'present-moment': 5, 'observing-self': 6, values: 7, 'committed-action': 8 };

/* ---------------------------------------------------------------------------- people */

// The made-up people of lessons 1 to 3 (CAST.idea), each with one story kept the same across the lessons.
export const PEOPLE = {
  tomas: { name: 'Tomás', he: 'he', him: 'him', his: 'his', He: 'He', thought: 'He won\'t want to hear from me' },
  ingrid: { name: 'Ingrid', he: 'she', him: 'her', his: 'her', He: 'She', thought: 'I\'m too old to learn this' },
  kwame: { name: 'Kwame', he: 'he', him: 'him', his: 'his', He: 'He', thought: 'They\'ll only say no' },
  mei: { name: 'Mei', he: 'she', him: 'her', his: 'her', He: 'She', thought: 'My voice will shake and everyone will hear' },
};

/* ------------------------------------------------------------------ lesson 1 · pools */

// Step "flex": one person, four responses. `yes` shows psychological flexibility; the others are the three
// usual misreadings (wait for the feeling to go, fight it, or expect not to have it).
export const FLEX_CASES = [
  {
    who: 'tomas',
    setup: 'Tomás fell out with an old friend two years ago and wants to mend things. His stomach tightens each time he picks up the phone.',
    yes: 'He phones this evening with his stomach tight, because the friendship matters to him',
    wait: 'He decides to phone once the nervousness has gone',
    fight: 'He spends the evening telling himself there is nothing to be nervous about',
    calm: 'He feels no nervousness about the call at all',
  },
  {
    who: 'ingrid',
    setup: 'Ingrid is learning to drive at 52, so that she can visit her sister. On the morning of each lesson she feels dread.',
    yes: 'She goes to the lesson with the dread still there, because her sister matters to her',
    wait: 'She puts the lessons off until the feeling of dread has passed',
    fight: 'She lies awake ordering herself not to feel any dread in the morning',
    calm: 'She feels nothing but calm before every lesson',
  },
  {
    who: 'kwame',
    setup: 'Kwame lost his job three months ago. Opening an email about a job brings a sinking feeling.',
    yes: 'He opens today\'s emails with the sinking feeling there, because work matters to him',
    wait: 'He leaves the emails until he feels more hopeful',
    fight: 'He keeps busy all day long so that the sinking feeling cannot even start',
    calm: 'He feels cheerful every time an email arrives',
  },
  {
    who: 'mei',
    setup: 'Mei has been asked to sing four lines on her own at her choir\'s concert. Her hands shake when she thinks about it.',
    yes: 'She sings the lines at rehearsal with her hands shaking, because the choir matters to her',
    wait: 'She says she will sing them once her hands have completely stopped shaking',
    fight: 'She grips her hands together and orders herself to calm down',
    calm: 'Her hands are perfectly steady',
  },
];
export const FLEX_WHY = {
  wait: 'This is "feel better first, act later", the plan ACT questions. Flexibility means doing what matters while the feeling is there.',
  fight: 'That is a fight with the feeling. Flexibility does not need the feeling to be beaten first.',
  calm: 'That would be pleasant, and it is not what the term means. Flexibility is about what a person does when a difficult feeling is present.',
};

// Step "sort-pain": for each person, things life brought (pain) and things added by fighting them (struggle).
export const PAIN_BUCKETS = ['Pain: what life brings', 'Struggle: what fighting it adds'];
export const PAIN_CASES = [
  {
    who: 'tomas',
    pain: ['Tomás: the ache when he sees an old photo of the friend he fell out with', 'Tomás: a tight stomach as he picks up the phone'],
    struggle: ['Tomás: deleting the message he has drafted, for the fifth time, so that the nerves stop', 'Tomás: staying away from places where he might meet the friend he fell out with'],
  },
  {
    who: 'ingrid',
    pain: ['Ingrid: the dread on the morning of a driving lesson', 'Ingrid: the thought "I\'m too old to learn this" turning up'],
    struggle: ['Ingrid: cancelling a lesson whenever the dread is strong', 'Ingrid: lying awake ordering herself not to be nervous'],
  },
  {
    who: 'kwame',
    pain: ['Kwame: the sinking feeling when a job rejection arrives', 'Kwame: worry about money when he reads his bank statement'],
    struggle: ['Kwame: leaving his emails unopened for a week so as not to feel it', 'Kwame: an afternoon spent angry with himself for feeling low'],
  },
  {
    who: 'mei',
    pain: ['Mei: shaking hands as her solo comes nearer', 'Mei: the memory of a concert where she lost her place'],
    struggle: ['Mei: missing the rehearsals where her solo is practised', 'Mei: going over the memory for hours, trying to make it stop'],
  },
];
export const PAIN_WHY = {
  pain: 'Nobody chose this. It arrived by itself, as feelings, thoughts and memories do: that makes it pain.',
  struggle: 'This is something done in order not to feel the pain. It is added on top, and it has a cost of its own: that makes it struggle.',
};

// Step "fair-test": what the made-up clinic wants to test, on how many people, for how long.
export const TRIAL_PROBLEMS = ['poor sleep', 'long-lasting back pain', 'constant worry', 'stress at work'];
export const TRIAL_SIZES = [60, 80, 100, 120];
export const TRIAL_MONTHS = [3, 4, 6];

/* ------------------------------------------------------------------ lesson 2 · pools */

// Step "sort-control": what can be decided directly, and what cannot.
export const CONTROL_BUCKETS = ['Can be controlled directly', 'Cannot be controlled directly'];
export const CONTROL_ITEMS = {
  direct: [
    'Whether you pick up the phone',
    'What you say next',
    'Where you sit in the room',
    'Whether you go to the appointment',
    'What time you set the alarm for',
    'Whether you open the letter',
    'What you write in the email',
    'Whether you walk into the room',
  ],
  not: [
    'Whether you feel nervous',
    'Whether a memory comes to mind',
    'What your next thought will be',
    'Whether you fall asleep in the next five minutes',
    'Whether you blush',
    'Whether your heart beats faster',
    'Whether you feel like doing it',
    'Whether a worry turns up at 3 a.m.',
  ],
};
export const CONTROL_WHY = {
  direct: 'This is done with hands, feet or voice, and those answer to a decision.',
  not: 'This happens inside the skin. It can be invited or held off for a while, and it cannot be ordered.',
};

// Step "forms": what a person does, and the form of experiential avoidance it is.
export const AVOIDANCE_FORMS = [
  ['Mei stays away from the rehearsal where her solo is practised', 'Avoiding a situation'],
  ['Tomás turns the television up whenever thoughts of his friend come', 'Distraction'],
  ['Kwame tells himself each morning that he will open the job emails tomorrow', 'Putting off'],
  ['Ingrid asks her partner five times a day whether she will pass', 'Seeking reassurance'],
  ['Noor lies awake trying to prove to herself that she is not stupid', 'Arguing with a thought'],
];

// Step "workable": a person, what they do about a feeling, and where it has taken them.
export const WORK_CASES = [
  {
    who: 'ingrid', verdict: 'unworkable', feeling: 'the dread',
    text: 'Ingrid is learning to drive so that she can visit her sister. Whenever the dread is strong on the morning of a lesson she cancels, and the dread eases at once. In six months she has had four lessons.',
  },
  {
    who: 'kwame', verdict: 'unworkable', feeling: 'the sinking feeling',
    text: 'Kwame wants to be back in work. Job emails bring a sinking feeling, so he keeps his inbox closed for days at a time, and the feeling eases each time he closes it. He has missed two invitations to interview.',
  },
  {
    who: 'tomas', verdict: 'unworkable', feeling: 'the tight stomach',
    text: 'Tomás wants to mend a friendship. Each evening he starts a message, feels his stomach tighten, and deletes it. The tightness goes at once. A year has passed.',
  },
  {
    who: 'mei', verdict: 'workable', feeling: 'the shaking',
    text: 'Mei wants to sing with her choir. Her hands shake before her four solo lines. She goes to every rehearsal and sings them, shaking. The shaking has not stopped, and she has now sung the lines eight times.',
  },
];

// Step "limits-sort": avoidance that costs little, and avoidance that is rigid and costly.
export const LIMIT_BUCKETS = ['Fine: flexible, and costs little', 'A problem: rigid and costly'];
export const LIMIT_ITEMS = [
  { text: 'Looking away while a nurse takes blood', bucket: 0, why: 'A few seconds of looking away costs nothing, and the blood test still happens.' },
  { text: 'Leaving a street where a fight has started', bucket: 0, why: 'The danger is outside the skin. Leaving it is control used where control works.' },
  { text: 'Watching a film to take your mind off a toothache until the dentist opens', bucket: 0, why: 'Distraction for an evening, with the dentist still booked: nothing in life gets smaller.' },
  { text: 'Turning down every invitation for a year so as never to feel awkward', bucket: 1, why: 'One answer to every invitation is rigid, and a year without friends is a high price.' },
  { text: 'Never opening letters from the bank, because of the dread', bucket: 1, why: 'The dread eases each time, and the letters and what they ask for pile up.' },
  { text: 'Putting off a doctor\'s appointment for months, for fear of what might be said', bucket: 1, why: 'The fear is avoided and the health problem is not. This is avoidance at its most costly.' },
];

/* ------------------------------------------------------------------ lesson 3 · pools */

// Step "fusion-check": a thought turns up, and four things a person might do with it. `fused` is fusion.
export const FUSION_CASES = [
  {
    who: 'tomas',
    setup: 'Tomás picks up the phone to ring the friend he fell out with. His mind says: *"He won\'t want to hear from me."*',
    fused: 'He takes that as settled, and puts the phone down',
    noticed: 'He notices the thought turn up, and dials with it still there',
    checked: 'He treats it as a guess, and asks a friend of them both how things stand',
  },
  {
    who: 'ingrid',
    setup: 'Ingrid stalls the car at a junction during a driving lesson. Her mind says: *"I\'m too old to learn this."*',
    fused: 'She takes that as a fact, and tells the instructor she is giving up',
    noticed: 'She notices the thought turn up, and restarts the engine with it still there',
    checked: 'She treats it as a guess, and asks the instructor how other learners of her age get on',
  },
  {
    who: 'kwame',
    setup: 'Kwame sees a job he would like. His mind says: *"They\'ll only say no."*',
    fused: 'He takes that as the answer, and closes the page',
    noticed: 'He notices the thought turn up, and fills in the form with it still there',
    checked: 'He treats it as a guess, and rings to ask what experience they are looking for',
  },
  {
    who: 'mei',
    setup: 'Mei is about to sing her four solo lines at rehearsal. Her mind says: *"My voice will shake and everyone will hear."*',
    fused: 'She takes that as certain, and asks for the lines to be given to someone else',
    noticed: 'She notices the thought turn up, and sings with it still there',
    checked: 'She treats it as a guess, and asks the conductor how she sounded last week',
  },
];
export const FUSION_WHY = {
  noticed: 'Here the thought is seen as a thought, and it does not decide what happens next. That is the opposite of fusion.',
  checked: 'Here the thought is treated as a guess to be tested, not as the plain truth. That is not fusion.',
  absent: 'Fusion is about how a thought is treated when it is there, not about whether it turns up.',
};

// Step "match-techniques": what a person does, and the name of the technique.
export const TECHNIQUES = [
  ['Kwame says to himself: "I\'m having the thought that they\'ll only say no."', '"I\'m having the thought that…"'],
  ['Mei: "Ah, the \'everyone will hear\' story is on again."', 'Naming the story'],
  ['Ingrid\'s mind says she is too old. She answers "thanks, mind" and starts the engine.', 'Thanking the mind'],
  ['Tomás says his thought out loud at a snail\'s pace, one word to a breath.', 'A slow or silly voice'],
];

// Step "sort-thoughts": one person's thoughts. `act` are useful to act on now; `step` are ones to step back from.
export const THOUGHT_BUCKETS = ['Useful to act on now', 'One to step back from'];
export const THOUGHT_SETS = [
  {
    who: 'kwame', scene: 'Kwame is at his desk on a Tuesday morning, looking for work.',
    act: ['"The application closes at five today."', '"My CV still has my old phone number on it."', '"The interview is at ten, so I need the 9:15 bus."', '"I have not answered the agency\'s email."'],
    step: ['"They\'ll only say no."', '"I\'m too old to start again."', '"Everyone else finds this easy."', '"I\'ll never work again."'],
  },
  {
    who: 'ingrid', scene: 'Ingrid is in the driving seat, ten minutes into a lesson.',
    act: ['"That light has gone red."', '"The car behind is very close: check the mirror."', '"There is a cyclist ahead: leave more room."', '"I am in third gear and should be in second."'],
    step: ['"I\'m too old to learn this."', '"The instructor thinks I\'m hopeless."', '"I\'ll never pass."', '"Everyone on the road is laughing at me."'],
  },
  {
    who: 'mei', scene: 'Mei is getting ready to leave for choir.',
    act: ['"Rehearsal starts at seven, and it is twenty to."', '"I have not learned the second verse yet."', '"I left my music on the bus: I must ask for another copy."', '"The concert is on the 14th and I have not asked for the evening off."'],
    step: ['"My voice will shake and everyone will hear."', '"I don\'t belong in this choir."', '"They only asked me out of kindness."', '"If I get it wrong, I\'ll never live it down."'],
  },
];
export const THOUGHT_WHY = {
  act: 'This thought points at something that can be done now, with hands, feet or voice. Acting on it is useful.',
  step: 'There is nothing in this thought to act on now. Obeying it would mean stopping, and arguing with it could take all day. It is one to notice and step back from.',
};

// Step "misuse": stepping back used as meant, and three ways of getting it wrong.
export const MISUSE_BUCKETS = ['Stepping back, used as meant', 'Not what stepping back is for'];
export const MISUSE_ITEMS = [
  { text: 'Noor notices "I\'ll sound stupid" as a thought, and asks her question with it still there', bucket: 0, why: 'The thought is seen as a thought, it stays, and she does what matters to her.' },
  { text: 'Mei says "thanks, mind" to "I don\'t belong here", and keeps singing', bucket: 0, why: 'No argument and no attempt to remove the thought: she turns back to what she is doing.' },
  { text: 'Tomás repeats "I\'m having the thought that…" faster and faster, to make the thought disappear', bucket: 1, why: 'Used to get rid of a thought, the technique has become avoidance again.' },
  { text: 'Kwame says "you idiot" to himself in a cartoon voice', bucket: 1, why: 'A silly voice is for hearing a thought as sound. Aimed at the person, it is only mockery.' },
  { text: 'Someone whose partner frightens them tells themselves "that\'s just a thought"', bucket: 1, why: 'A thought that says "this person is hurting me" is information to act on, with help. Stepping back is not for that.' },
];

/* --------------------------------------------------------------------------- figures */

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PART_HUE = { open: 'blue', aware: 'teal', engaged: 'orange' };
/** A few words on each skill for the map: this course's own wording. */
export const SKILL_GLOSS = {
  defusion: 'seeing a thought as a thought, not as an order',
  acceptance: 'letting a feeling be there without a fight',
  present: 'bringing attention back to what is happening',
  self: 'the place you notice thoughts and feelings from',
  values: 'being clear about what you want to stand for',
  action: 'taking steps towards it, again and again',
};

/**
 * The map of the course: three parts, two skills in each, with the number of the lesson that teaches each skill.
 * `lit`: ids of skills to pick out (the others are drawn faint); leave it out to show all six alike.
 * Built from PARTS and PROCESSES, so the names cannot drift. Lessons 6 and 8 may reuse it.
 */
export function skillsMap({ lit = null, maxWidth = 400 } = {}) {
  const rowH = 40;
  const headH = 26;
  const groupH = headH + 2 * rowH + 8;
  let content = '';
  PARTS.forEach((part, pi) => {
    const hueName = PART_HUE[part.id];
    const y0 = pi * groupH;
    content += `<rect class="fill-${hueName}-soft stroke-ink" stroke-width="2" x="2" y="${y0 + 1}" width="356" height="${groupH - 8}" rx="10"/>`;
    content += `<text class="fig-label" x="12" y="${y0 + 19}">${esc(part.name)}</text>`;
    content += `<text class="fig-label-sm" x="348" y="${y0 + 19}" text-anchor="end">${esc(part.plain)}</text>`;
    PROCESSES.filter((p) => p.part === part.id).forEach((p, i) => {
      const y = y0 + headH + i * rowH;
      const faint = lit && !lit.includes(p.id);
      content += `<g${faint ? ' opacity="0.4"' : ''}>`
        + `<rect class="fill-surface stroke-ink" stroke-width="${lit && !faint ? 3 : 1.5}" x="8" y="${y}" width="344" height="${rowH - 4}" rx="7"/>`
        + `<text class="fig-label" x="16" y="${y + 15}">${esc(p.name)}</text>`
        + `<text class="fig-label-sm text-muted" x="344" y="${y + 15}" text-anchor="end">lesson ${LESSON_NUMBER[p.lesson]}</text>`
        + `<text class="fig-label-sm" x="16" y="${y + 30}">${esc(SKILL_GLOSS[p.id])}</text>`
        + '</g>';
    });
  });
  const alt = 'A diagram of the six skills of ACT in three parts. '
    + PARTS.map((part) => `${part.name}: ${PROCESSES.filter((p) => p.part === part.id).map((p) => `${p.name} (lesson ${LESSON_NUMBER[p.lesson]})`).join(', and ')}.`).join(' ')
    + (lit ? ` Picked out: ${PROCESSES.filter((p) => lit.includes(p.id)).map((p) => p.name).join(', ')}.` : '');
  return { type: 'svg', viewBox: `0 0 360 ${PARTS.length * groupH - 6}`, maxWidth, alt, content };
}

/** Pain, and the struggle added to it: two blocks side by side. The sizes illustrate the idea and measure nothing. */
export function painFigure() {
  const content = '<text class="fig-label-sm text-muted" x="180" y="16" text-anchor="middle">What a person ends up carrying</text>'
    + '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="6" y="28" width="112" height="64" rx="10"/>'
    + '<text class="fig-label-lg" x="62" y="67" text-anchor="middle">Pain</text>'
    + '<rect class="fill-orange-soft stroke-ink" stroke-width="2.5" x="124" y="28" width="230" height="64" rx="10"/>'
    + '<text class="fig-label-lg" x="239" y="67" text-anchor="middle">Struggle</text>'
    + '<text class="fig-label-sm" x="62" y="110" text-anchor="middle">what life brings</text>'
    + '<text class="fig-label-sm" x="239" y="110" text-anchor="middle">what fighting it adds</text>'
    + '<text class="fig-label-sm text-muted" x="62" y="128" text-anchor="middle">a pounding heart</text>'
    + '<text class="fig-label-sm text-muted" x="239" y="128" text-anchor="middle">years of silence, waiting to feel ready</text>';
  return { type: 'svg', viewBox: '0 0 360 136', maxWidth: 440, alt: 'A diagram of two blocks side by side. A smaller block is labelled "Pain: what life brings", with Noor\'s pounding heart as the example. A larger block is labelled "Struggle: what fighting it adds", with years of silence, waiting to feel ready, as the example. The sizes are an illustration, not a measurement.', content };
}

/** A trial in one picture: people, split by chance, two groups, the same measurement. */
export function trialFigure({ people = 80 } = {}) {
  const half = people / 2;
  const arrow = (x1, y1, x2, y2) => `<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const content = '<rect class="fill-gray-soft stroke-ink" stroke-width="2.5" x="60" y="4" width="240" height="40" rx="10"/>'
    + `<text class="fig-label" x="180" y="29" text-anchor="middle">${people} people, the same problem</text>`
    + arrow(180, 44, 180, 62)
    + '<circle class="fill-yellow-soft stroke-ink" stroke-width="2.5" cx="180" cy="84" r="22"/>'
    + '<text class="fig-label-sm" x="180" y="88" text-anchor="middle">chance</text>'
    + '<text class="fig-label-sm text-muted" x="212" y="80">random</text>'
    + '<text class="fig-label-sm text-muted" x="212" y="94">assignment</text>'
    + arrow(164, 100, 96, 128) + arrow(196, 100, 264, 128)
    + '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="6" y="130" width="168" height="54" rx="10"/>'
    + `<text class="fig-label" x="90" y="153" text-anchor="middle">${half} people</text>`
    + '<text class="fig-label-sm" x="90" y="171" text-anchor="middle">get the new treatment</text>'
    + '<rect class="fill-orange-soft stroke-ink" stroke-width="2.5" x="186" y="130" width="168" height="54" rx="10"/>'
    + `<text class="fig-label" x="270" y="153" text-anchor="middle">${half} people</text>`
    + '<text class="fig-label-sm" x="270" y="171" text-anchor="middle">the comparison group</text>'
    + arrow(90, 184, 90, 200) + arrow(270, 184, 270, 200)
    + '<text class="fig-label-sm" x="180" y="216" text-anchor="middle">Later: measure the same things in both groups</text>';
  return { type: 'svg', viewBox: '0 0 360 222', maxWidth: 420, alt: `A diagram of a trial. ${people} people with the same problem are split by chance, which is called random assignment, into two groups of ${half}. One group gets the new treatment. The other is the comparison group. Later the same things are measured in both groups.`, content };
}

/** Bach and Hayes (2002): one dot for each person followed for four months; a filled dot went back into hospital. */
export function bachFigure() {
  const B = FACTS.bach;
  const panel = (x0, title, back) => {
    let out = `<text class="fig-label" x="${x0 + 82}" y="16" text-anchor="middle">${title}</text>`;
    for (let i = 0; i < B.followed; i++) {
      const cx = x0 + 12 + (i % 7) * 23.5;
      const cy = 38 + Math.floor(i / 7) * 23.5;
      out += i < back
        ? `<circle class="fill-orange stroke-ink" stroke-width="2" cx="${cx}" cy="${cy}" r="8.5"/>`
        : `<circle class="fill-surface stroke-ink" stroke-width="1.5" cx="${cx}" cy="${cy}" r="8.5"/>`;
    }
    out += `<text class="fig-label-sm" x="${x0 + 82}" y="162" text-anchor="middle">${back} of ${B.followed} back in hospital</text>`;
    return out;
  };
  const content = panel(4, 'ACT + usual care', B.backAct) + panel(192, 'Usual care', B.backUsual)
    + '<circle class="fill-orange stroke-ink" stroke-width="2" cx="62" cy="182" r="6"/><text class="fig-label-sm text-muted" x="74" y="186">back in hospital within four months</text>';
  return { type: 'svg', viewBox: '0 0 360 194', maxWidth: 440, alt: `A diagram with one dot for each person followed for four months after leaving hospital. Of ${B.followed} people who had ACT as well as usual care, ${B.backAct} dots are filled: they went back into hospital. Of ${B.followed} people who had usual care alone, ${B.backUsual} dots are filled.`, content };
}

/** Wegner and colleagues (1987): thoughts of a white bear in five minutes, in three situations. */
export function wegnerFigure() {
  const W = FACTS.wegner;
  const rows = [
    ['While trying not to think of it', W.whileSuppressing, 'gray'],
    ['Free to think of it, after trying not to', W.afterSuppressing, 'orange'],
    ['Free to think of it from the start', W.fromTheStart, 'blue'],
  ];
  let content = '';
  rows.forEach(([label, value, hueName], i) => {
    const y = 4 + i * 50;
    content += `<text class="fig-label-sm" x="4" y="${y + 12}">${label}</text>`
      + `<rect class="fill-${hueName} stroke-ink" stroke-width="2" x="4" y="${y + 18}" width="${value * 13}" height="20" rx="5"/>`
      + `<text class="fig-label" x="${value * 13 + 12}" y="${y + 34}">about ${value}</text>`;
  });
  content += '<text class="fig-label-sm text-muted" x="4" y="164">Thoughts of a white bear in five minutes (average per student)</text>';
  return { type: 'svg', viewBox: '0 0 360 170', maxWidth: 440, alt: `A bar chart of how often students thought of a white bear in five minutes, on average. While trying not to think of it: about ${W.whileSuppressing} times. Free to think of it after trying not to: about ${W.afterSuppressing} times. Free to think of it from the start: about ${W.fromTheStart} times.`, content };
}

/** The same thought in three forms, each a step further back: the thought itself takes up less and less of the view. */
export function stepBackFigure({ thought = 'I\'ll sound stupid.' } = {}) {
  const t = esc(thought);
  const content = '<text class="fig-label-sm text-muted" x="4" y="12">Caught up in the thought</text>'
    + '<rect class="fill-orange-soft stroke-ink" stroke-width="2.5" x="4" y="18" width="352" height="50" rx="10"/>'
    + `<text class="fig-label-lg" x="180" y="50" text-anchor="middle">${t}</text>`
    + '<text class="fig-label-sm text-muted" x="4" y="92">One step back</text>'
    + '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="4" y="98" width="352" height="78" rx="10"/>'
    + '<text class="fig-label" x="14" y="120">I\'m having the thought that</text>'
    + '<rect class="fill-orange-soft stroke-ink" stroke-width="2" x="120" y="130" width="226" height="36" rx="8"/>'
    + `<text class="fig-label" x="233" y="153" text-anchor="middle">${t}</text>`
    + '<text class="fig-label-sm text-muted" x="4" y="200">Two steps back</text>'
    + '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="4" y="206" width="352" height="110" rx="10"/>'
    + '<text class="fig-label" x="14" y="228">I notice</text>'
    + '<rect class="fill-surface stroke-ink" stroke-width="2" x="60" y="238" width="286" height="68" rx="8"/>'
    + '<text class="fig-label-sm" x="70" y="256">I\'m having the thought that</text>'
    + '<rect class="fill-orange-soft stroke-ink" stroke-width="2" x="196" y="264" width="140" height="32" rx="7"/>'
    + `<text class="fig-label-sm" x="266" y="284" text-anchor="middle">${t}</text>`;
  return { type: 'svg', viewBox: '0 0 360 320', maxWidth: 400, alt: `A diagram of one thought in three forms. First the thought "${thought}" fills the whole frame. Second, one step back: the same words sit in a smaller box inside a frame labelled "I'm having the thought that". Third, two steps back: the box is smaller again, inside that frame, which is inside a frame labelled "I notice".`, content };
}

/* ------------------------------------------------------------------- the white bear */

/** The half-minute white-bear timer of lesson 2 (widget: thought-count). */
export const BEAR_WIDGET = {
  type: 'thought-count', seconds: 30,
  heading: 'A half-minute experiment',
  intro: 'Try **not** to think of a white bear. Each time one comes to mind anyway, tap the button.',
  tapLabel: 'A white bear came to mind',
  startLabel: 'Start the half minute',
  mine: 'in your half minute',
  compare: { value: 'more than once a minute', label: 'is how often the bear turned up for the students in the 1987 study, who tried for five minutes' },
  after: 'Your tally is a count, not a score. No number here is good or bad.',
  alt: 'A half-minute timer with a button to tap each time a white bear comes to mind. It can be skipped.',
};

/** The half-minute timer for the word-repetition step of lesson 3: a timer only, with nothing counted. */
export const MILK_WIDGET = {
  type: 'thought-count', seconds: 30, count: false,
  heading: 'Half a minute',
  intro: 'Say **milk** over and over, fairly fast, until the time is up.',
  startLabel: 'Start the half minute',
  after: 'That is the whole exercise. Whatever you noticed is fine.',
  alt: 'A half-minute timer with a start button. It can be skipped or stopped.',
};

export { NOOR };
