// Acceptance and Commitment Therapy · lessons 7 to 9 (values, committed-action, evidence)
// The study table, the key numbers, the question pools and the figures of these three lessons in one place.
//
// Every study, review, guideline and book a lesson names has a row in STUDIES with its authors, year, journal,
// sample, comparison, result and what is known since. tests/act-doing.test.mjs keeps a second, separately typed
// table of the key numbers and checks that the two agree, and that no lesson names a source missing here.
//
// How each row was checked (December 2026; every row re-checked against its source by the finishing author):
//   [P]  against the paper itself: the published abstract (PubMed) or an open full text (named in the row)
//   [R]  against a reliable account: the guideline body's or the society's own page, or a systematic review
//        that tabulates the study
// Details that could not be confirmed are listed under `leftOut` and are not in the lessons.
//
// General education about a therapy. Nothing here scores, labels or diagnoses the learner, and no question asks
// for the learner's own data. The care note, the crisis pointers, the names of the six skills and Noor live in
// ./helpers.js, which every part of the course shares.
import { NOOR, PROCESSES } from './helpers.js';

/* --------------------------------------------------------------------------- studies */

export const STUDIES = {
  /* ---- lesson 7: values ---- */
  hayes2006: {
    kind: 'theory paper',
    authors: 'Steven Hayes, Jason Luoma, Frank Bond, Akihiko Masuda and Jason Lillis', cite: 'Hayes and colleagues, 2006', year: 2006,
    journal: 'Acceptance and commitment therapy: model, processes and outcomes. Behaviour Research and Therapy 44(1), 1–25.',
    sample: 'A statement of the model by ACT\'s developers, with a review of the studies to that date. No new participants.',
    comparison: 'Not a trial: no comparison group.',
    result: 'Defines values as "chosen qualities of purposive action that can never be obtained as an object but can be instantiated moment by moment". The lessons give this in plain words: chosen qualities of action, a direction that is never finished.',
    since: 'The six-process model it sets out is the one the trials of the whole package tested. The lesson attributes only the core phrase, "chosen qualities of action", to this paper; the plain gloss (how you want to behave, what you want to stand for) is the course\'s own wording.',
    checked: '[R] the sentence as quoted, with its page (p. 9), in later papers that cite it; the paper\'s details from the journal. Re-checked December 2026 (second author).',
  },
  wilson2010: {
    kind: 'questionnaire',
    authors: 'Kelly Wilson, Emily Sandoz, Jennifer Kitchens and Miguel Roberts', cite: 'Wilson and colleagues, 2010', year: 2010,
    journal: 'The Valued Living Questionnaire: defining and measuring valued action within a behavioral framework. The Psychological Record 60, 249–272.',
    sample: 'Development of a questionnaire with university students.',
    comparison: 'Not a trial: no comparison group.',
    result: 'The questionnaire names 10 areas of life. A person rates from 1 to 10 how important each is to them, and from 1 to 10 how consistently they acted in line with it in the past week.',
    since: 'Widely used in ACT research as a measure of valued living. It is described in lesson 7 as how researchers ask. It is never given to the learner.',
    checked: '[P] the authors\' manuscript on the Association for Contextual Behavioral Science\'s site: importance of 10 domains rated 1 to 10, consistency "during the past week" rated 1 to 10, samples of undergraduates',
    leftOut: 'The names of the ten areas (the lesson gives the usual headings in its own words instead).',
  },
  chase2013: {
    kind: 'trial',
    authors: 'Jared Chase, Ramona Houmanfar, Steven Hayes, Todd Ward, Jennifer Plumb Vilardaga and Victoria Follette', cite: 'Chase and colleagues, 2013', year: 2013,
    journal: 'Values are not just goals: online ACT-based values training adds to goal setting in improving undergraduate college student performance. Journal of Contextual Behavioral Science 2(3–4), 79–84.',
    sample: '132 psychology students in their second year or later at one university in the United States, put by chance into three groups. The online training took 30 to 45 minutes.',
    comparison: 'Goal-setting training alone, against values training plus goal setting, against a waiting list (and, not by chance, students who did not answer the invitation).',
    result: 'Grade averages over the next term improved in the values-plus-goals group compared with the waiting list: a medium-sized difference. Goal setting alone made no measurable difference.',
    since: 'One study at one university; its authors include one of ACT\'s developers. A systematic review of values interventions (Matheus Rahal and Caserta Gon, 2020, International Journal of Psychology and Psychological Therapy 20(3), 355–372) found 17 studies of very varied design, most of them small.',
    checked: '[P] published abstract (the Association for Contextual Behavioral Science\'s page): psychology majors in their second year or later, randomised to three groups; the values part was ACT-based exploration of personal values. [R] the 2020 systematic review\'s table for the number of students (132), the length of the training (30 to 45 minutes) and the size of the difference ("medium")',
    leftOut: 'The number of students in each group and the grade averages themselves (full text not open). Whether the 132 of the review\'s table counts only the randomised students could not be confirmed from the abstract.',
  },
  branstetter2009: {
    kind: 'laboratory study',
    authors: 'Ann Branstetter-Rost, Christopher Cushing and Tanya Douleh', cite: 'Branstetter-Rost, Cushing and Douleh, 2009', year: 2009,
    journal: 'Personal values and pain tolerance: does a values intervention add to acceptance? The Journal of Pain 10(8), 887–892.',
    sample: '99 university students in the United States, in three groups: acceptance plus values (34), acceptance alone (30), no training (35).',
    comparison: 'Acceptance training with a two-minute exercise of imagining bearing pain for the sake of a personal value, against acceptance training alone, against no training. All then held a hand in very cold water (the cold-pressor task).',
    result: 'The values group kept the hand in longest; both trained groups lasted longer than the untrained group. The point at which the cold was first called painful did not differ, and the untrained group, who took the hand out soonest, rated the pain lowest.',
    since: 'One small laboratory study with students. The 2020 systematic review of values interventions notes that its procedure was not described in enough detail to repeat exactly.',
    checked: '[P] published abstract (PubMed 19398384): group sizes, tolerance, threshold, the control group\'s lower pain ratings; [R] the 2020 systematic review\'s table: undergraduate students, a 2-minute imagery exercise, pain ratings higher in the values group',
  },
  levin2012: {
    kind: 'meta-analysis',
    authors: 'Michael Levin, Mikaela Hildebrandt, Jason Lillis and Steven Hayes', cite: 'Levin and colleagues, 2012', year: 2012,
    journal: 'The impact of treatment components suggested by the psychological flexibility model: a meta-analysis of laboratory-based component studies. Behavior Therapy 43(4), 741–756.',
    sample: '66 laboratory studies of single parts of ACT.',
    comparison: 'Each part (acceptance, defusion, present moment, values and mixtures) against doing nothing or a neutral task.',
    result: 'Positive effects for acceptance, defusion, present moment, values, mixed mindfulness parts, and values plus mindfulness, compared with inactive conditions. Larger effects when exercises and metaphors were used than with an explanation alone.',
    since: 'Short laboratory studies, pooled by a team that includes one of ACT\'s developers. Lesson 3 tells this study in full.',
    checked: '[P] published abstract (PubMed 23046777)',
  },
  bailey2014: {
    kind: 'book',
    authors: 'Ann Bailey, Joseph Ciarrochi and Russ Harris', cite: 'Bailey, Ciarrochi and Harris, 2014', year: 2014,
    journal: 'The book in which the "choice point" diagram first appeared (published in Australia and the United States, 2014; its worksheets are dated 2013). The book is about another subject and is not named or recommended in the lessons.',
    sample: 'Not a study: the source of a teaching diagram.',
    comparison: 'Not a study: no comparison group.',
    result: 'The choice point: a situation, the difficult thoughts and feelings that show up, and two directions, "towards" moves (in line with values) and "away" moves. Whether a move is towards or away depends on what it is for, from the person\'s own point of view.',
    since: 'Russ Harris published a revised version ("choice point 2.0") in 2017. The diagram is a teaching aid and has not been tested as a treatment by itself.',
    checked: '[R] Russ Harris\'s own overview of the choice point, which names the three authors; the Association for Contextual Behavioral Science\'s page on the model',
    leftOut: 'The origin of the "heading west" image for values: described in ACT writing as a traditional image, but no first source could be confirmed, so the lesson calls it a long-standing picture and names no book.',
  },
  /* ---- lesson 8: committed action ---- */
  richards2016: {
    kind: 'trial',
    authors: 'David Richards, David Ekers, Dean McMillan and 15 others', cite: 'Richards and colleagues, 2016', year: 2016,
    journal: 'Cost and Outcome of Behavioural Activation versus Cognitive Behavioural Therapy for Depression (COBRA): a randomised, controlled, non-inferiority trial. The Lancet 388(10047), 871–880.',
    sample: '440 adults with depression, recruited from family doctors and therapy services in Devon, Durham and Leeds in England: 221 put by chance into behavioural activation, 219 into CBT.',
    comparison: 'Behavioural activation from junior mental health workers against cognitive behavioural therapy from psychological therapists. No untreated group.',
    result: 'At 12 months the average depression score (PHQ-9) was 8.4 points in both groups (adjusted difference 0.1, 95% range -1.3 to 1.5; the margin set in advance was 1.9): behavioural activation was no worse than CBT. The people who rated the outcomes did not know the groups.',
    since: 'Data at 12 months came from 175 of 221 (79%) in the behavioural activation group and 189 of 219 (86%) in the CBT group. Behavioural activation was also cheaper to deliver. Later trials were not checked for this course.',
    checked: '[P] published abstract (PubMed 27461440; open access)',
  },
  wolitzky2008: {
    kind: 'meta-analysis',
    authors: 'Kate Wolitzky-Taylor, Jonathan Horowitz, Mark Powers and Michael Telch', cite: 'Wolitzky-Taylor and colleagues, 2008', year: 2008,
    journal: 'Psychological approaches in the treatment of specific phobias: a meta-analysis. Clinical Psychology Review 28(6), 1021–1037.',
    sample: '33 randomised trials of psychological treatments for a specific phobia (a strong fear of one thing or situation).',
    comparison: 'Exposure-based treatment against no treatment, placebo conditions and other active psychological treatments.',
    result: 'Exposure-based treatment had large effects against no treatment, and also did better than placebo conditions and other psychological approaches. Exposure in person to the feared thing did better at the end of treatment than other forms (imagined, virtual reality), though not at follow-up.',
    since: 'For anxiety problems more widely, a review of 41 placebo-controlled trials of CBT found moderate effects, with treatments built mainly on exposure doing at least as well as the rest (Carpenter and colleagues, 2018, Depression and Anxiety 35(6), 502–514). Specific phobias are one kind of anxiety problem; the lesson names them as the example.',
    checked: '[P] published abstracts (PubMed 18410984 and 29451967), read December 2026 by the course reviewer, to give a checked source for the sentence on exposure (the finishers\' open point)',
  },
  gollwitzer2006: {
    kind: 'meta-analysis',
    authors: 'Peter Gollwitzer and Paschal Sheeran', cite: 'Gollwitzer and Sheeran, 2006', year: 2006,
    journal: 'Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology 38, 69–119.',
    sample: '94 studies with more than 8,000 participants.',
    comparison: 'People who made an if-then plan against people who only held the goal.',
    result: 'People who made an if-then plan reached their goal more often than people who only held the goal: a medium to large average effect.',
    since: 'Many of the studies were short and used students. A later review by the same group (Sheeran, Listrom and Gollwitzer, 2024: 642 tests) reports effects from small to medium-to-large. Publication bias has not been ruled out. The same account as content/courses/habits/helpers-forming.js.',
    checked: '[R] the row for this study in the Habits course\'s helper, which was checked against the published abstract',
  },
  /* ---- lesson 9: the evidence ---- */
  atjak2015: {
    kind: 'meta-analysis',
    authors: 'Jacqueline A-Tjak, Michelle Davis, Nexhmedin Morina, Mark Powers, Jasper Smits and Paul Emmelkamp', cite: 'A-Tjak and colleagues, 2015', year: 2015,
    journal: 'A meta-analysis of the efficacy of acceptance and commitment therapy for clinically relevant mental and physical health problems. Psychotherapy and Psychosomatics 84(1), 30–36.',
    sample: '39 randomised controlled trials with 1,821 patients who had mental disorders or physical health problems.',
    comparison: 'ACT against a waiting list (9 trials, 346 people), a psychological placebo (5 trials, 238), treatment as usual (12 trials, 457) and established treatments, mostly cognitive behavioural therapy (9 trials, 456).',
    result: 'Effect sizes (Hedges\' g) with their 95% ranges: waiting list 0.82 (0.54 to 1.09); placebo 0.51 (0.26 to 0.77); treatment as usual 0.64 (0.28 to 1.00); established treatments 0.32 (-0.10 to 0.74), not a significant difference (p = 0.14).',
    since: 'Öst (2017) notes that his own, more critical, 2014 figures were very similar. Later reviews (Gloster and colleagues, 2020) find the same pattern.',
    checked: '[P] published abstract (PubMed 25547522) for the effect sizes and p = 0.140; the authors\' submitted manuscript in the University of Amsterdam repository for the numbers of trials and people and the 95% ranges. "Established treatments" there were CBT (6 comparisons), cognitive therapy (3) and exposure (1)',
  },
  gloster2020: {
    kind: 'review of meta-analyses',
    authors: 'Andrew Gloster, Noemi Walder, Michael Levin, Michael Twohig and Maria Karekla', cite: 'Gloster and colleagues, 2020', year: 2020,
    journal: 'The empirical status of acceptance and commitment therapy: a review of meta-analyses. Journal of Contextual Behavioral Science 18, 181–192.',
    sample: '20 meta-analyses, based on 133 studies and 12,477 participants, giving 100 controlled effect sizes.',
    comparison: 'Effect sizes grouped by comparison: waiting list (11), placebo (3), treatment as usual (13), other active treatments (22), CBT (12), mixed control groups (39).',
    result: 'ACT was efficacious for every condition examined (anxiety, depression, substance use, pain, mixed groups). It was generally superior to waiting lists, placebo, treatment as usual and most active treatments, but not to CBT: plain averages of the pooled effects were 0.57 against waiting lists, 0.54 against placebo, 0.46 against treatment as usual and 0.16 against CBT (3 of 12 comparisons with CBT significant).',
    since: 'The authors are ACT researchers, publishing in the journal of ACT\'s own association. They note that some trials are counted in several meta-analyses and that the quality of the meta-analyses varies.',
    checked: '[P] full text (open access copy in the University of Basel repository)',
  },
  nice2021: {
    kind: 'guideline',
    authors: 'National Institute for Health and Care Excellence (NICE), England', cite: 'NICE, 2021', year: 2021,
    journal: 'Chronic pain (primary and secondary) in over 16s: assessment of all chronic pain and management of chronic primary pain. NICE guideline NG193, April 2021.',
    sample: 'A guideline committee\'s review of the trial evidence for people aged 16 and over with chronic primary pain.',
    comparison: 'Psychological therapies against usual care and against each other.',
    result: 'Recommendation 1.2.3: "Consider acceptance and commitment therapy (ACT) or cognitive behavioural therapy (CBT) for pain for people aged 16 years and over with chronic primary pain, delivered by healthcare professionals with appropriate training." Rationale: "There was not enough evidence to support a preference for ACT over cognitive behavioural therapy (CBT) or CBT over ACT."',
    since: 'NICE says "consider" (a weaker recommendation than "offer"): the ACT evidence came from a fairly small number of studies, and the CBT evidence was not of high quality. Chronic primary pain, in the guideline\'s words, is pain that persists or recurs for more than 3 months and that no underlying condition adequately accounts for (the pain or its impact). Guidelines in other countries differ.',
    checked: '[R] NICE\'s own pages for NG193, read in full December 2026: "Recommendations" (1.1 and 1.2.3) and "Rationale and impact" (recommendations 1.2.3 and 1.2.4)',
  },
  div12: {
    kind: 'list of treatments',
    authors: 'Society of Clinical Psychology (Division 12 of the American Psychological Association)', cite: 'Society of Clinical Psychology, 2026', year: 2026,
    journal: 'Research-supported psychological treatments: "Acceptance and Commitment Therapy for Chronic Pain". societyofclinicalpsychology.org, read December 2026.',
    sample: 'A list kept by a professional society, rating treatments by the trials behind them.',
    comparison: 'Not a trial.',
    result: 'ACT for chronic pain: "1998 EST Status: Strong". "2015 EST Status: Treatment pending re-evaluation".',
    since: 'Öst (2014) disputed the "strong" rating; Atkins and colleagues (2017) defended it.',
    checked: '[R] the society\'s own page for the treatment (societyofclinicalpsychology.org), read December 2026',
  },
  acbs2026: {
    kind: 'list of trials',
    authors: 'Association for Contextual Behavioral Science (ACBS)', cite: 'ACBS, 2026', year: 2026,
    journal: 'ACT Randomized Controlled Trials (1986 to present). contextualscience.org, list last updated November 2026.',
    sample: '1,633 randomised controlled trials, by the association\'s own count ("Current Total Number of ACT RCTs Around the World: 1,633").',
    comparison: 'Not a trial.',
    result: 'More than 1,600 randomised trials by November 2026.',
    since: 'The list is kept by ACT\'s own professional association and counts trials of every size and quality. Its authors themselves warn that counting trials is no way to judge a therapy.',
    checked: '[R] the association\'s own page, read December 2026',
  },
  ost2008: {
    kind: 'meta-analysis',
    authors: 'Lars-Göran Öst', cite: 'Öst, 2008', year: 2008,
    journal: 'Efficacy of the third wave of behavioral therapies: a systematic review and meta-analysis. Behaviour Research and Therapy 46(3), 296–321.',
    sample: '13 randomised trials of ACT (and 13 of dialectical behaviour therapy, with 3 of two other therapies).',
    comparison: 'The methods of these trials against those of trials of cognitive behavioural therapy.',
    result: 'The trials used methods significantly less stringent than CBT trials; the average effect for ACT was moderate; none of the newer therapies yet met the criteria for an empirically supported treatment.',
    since: 'Updated by the same author in 2014. Disputed by ACT researchers (Gaudiano, 2009; Atkins and colleagues, 2017).',
    checked: '[P] published abstract (PubMed 18258216)',
  },
  ost2014: {
    kind: 'meta-analysis',
    authors: 'Lars-Göran Öst', cite: 'Öst, 2014', year: 2014,
    journal: 'The efficacy of acceptance and commitment therapy: an updated systematic review and meta-analysis. Behaviour Research and Therapy 61, 105–121.',
    sample: '60 randomised trials with 4,234 participants: mental disorders, physical conditions and stress at work.',
    comparison: 'ACT against every kind of comparison group, and separately against cognitive or behavioural treatments.',
    result: 'A small average effect (0.42); against cognitive or behavioural treatments a small difference that was not significant (0.16); no significant improvement in the quality of the trials since 2008. ACT "is not yet well-established for any disorder": probably efficacious for chronic pain and tinnitus, possibly efficacious for depression, psychotic symptoms, obsessive-compulsive disorder, mixed anxiety, drug abuse and stress at work.',
    since: 'Atkins and colleagues (2017) reported 91 errors in it; Öst (2017) rebutted them and kept his verdict.',
    checked: '[P] published abstract (PubMed 25193001)',
  },
  atkins2017: {
    kind: 'critique',
    authors: 'Paul Atkins, Joseph Ciarrochi, Brandon Gaudiano, Jonathan Bricker, James Donald, Graciela Rovner, Matthew Smout, Fredrik Livheim, Tobias Lundgren and Steven Hayes', cite: 'Atkins and colleagues, 2017', year: 2017,
    journal: 'Departing from the essential features of a high quality systematic review of psychotherapy: a response to Öst (2014) and recommendations for improvement. Behaviour Research and Therapy 97, 259–272.',
    sample: 'A re-examination of Öst\'s 2014 review by ten ACT researchers, partly with the authors of the trials concerned.',
    comparison: 'Öst\'s quality ratings against ratings of the same trials by independent teams.',
    result: 'They documented 91 factual or interpretive errors touching 80% of the trials reviewed, found his quality ratings unreliable and mostly tilted against ACT, and argued that the review should be set aside.',
    since: 'Öst (2017) answered point by point and maintained his evaluation. The ten authors include one of ACT\'s developers.',
    checked: '[P] published abstract (PubMed 28651775)',
  },
  ost2017: {
    kind: 'critique',
    authors: 'Lars-Göran Öst', cite: 'Öst, 2017', year: 2017,
    journal: 'Rebuttal of Atkins et al. (2017) critique of the Öst (2014) meta-analysis of ACT. Behaviour Research and Therapy 97, 273–281.',
    sample: 'A reply to the critique above. No new participants.',
    comparison: 'His 2014 results against those of A-Tjak and colleagues (2015).',
    result: 'He rejects each of the criticisms, reports that his ratings were reliable, points out that his results were very similar to those of A-Tjak and colleagues, and maintains his 2014 evaluation.',
    since: 'The dispute was not settled between the two sides. Later reviews by other teams give the pattern both sets of numbers show: ACT helps, and no more than CBT.',
    checked: '[P] published abstract (PubMed 28911853)',
  },
  munder2013: {
    kind: 'review of meta-analyses',
    authors: 'Thomas Munder, Oliver Brütsch, Rainer Leonhart, Heike Gerger and Jürgen Barth', cite: 'Munder and colleagues, 2013', year: 2013,
    journal: 'Researcher allegiance in psychotherapy outcome research: an overview of reviews. Clinical Psychology Review 33(4), 501–511.',
    sample: '30 meta-analyses of the link between researchers\' allegiance to a therapy and the results they report for it.',
    comparison: 'Trials by researchers committed to a therapy against trials by others.',
    result: 'A moderate and robust association (r = 0.26): therapies do better in trials run by researchers who favour them. It holds across kinds of therapy.',
    since: 'It concerns all talking therapies, CBT included, not ACT in particular. An association does not show how the tilt comes about.',
    checked: '[P] published abstract (PubMed 23500154)',
  },
  bond2011: {
    kind: 'questionnaire',
    authors: 'Frank Bond, Steven Hayes, Ruth Baer, Kenneth Carpenter, Nigel Guenole, Holly Orcutt, Thomas Waltz and Robert Zettle', cite: 'Bond and colleagues, 2011', year: 2011,
    journal: 'Preliminary psychometric properties of the Acceptance and Action Questionnaire-II: a revised measure of psychological inflexibility and experiential avoidance. Behavior Therapy 42(4), 676–688.',
    sample: '2,816 participants in six samples.',
    comparison: 'Not a trial: the development of a questionnaire.',
    result: 'A questionnaire of seven statements, each rated from 1 (never true) to 7 (always true). One of them: "I\'m afraid of my feelings." Higher totals are read as more psychological inflexibility.',
    since: 'Criticised for measuring distress itself (Wolgast, 2014; Tyndall and colleagues, 2019). Newer questionnaires exist. The lesson quotes one statement as an example of what is measured and never gives the questionnaire to the learner. Its authors allow its use for research and with clients without further permission.',
    checked: '[P] published abstract (PubMed 22035996); [R] the statement\'s wording from a published table of the items (BMC Psychology, 2024); the permission note on the Association for Contextual Behavioral Science\'s page',
  },
  wolgast2014: {
    kind: 'questionnaire study',
    authors: 'Martin Wolgast', cite: 'Wolgast, 2014', year: 2014,
    journal: 'What does the Acceptance and Action Questionnaire (AAQ-II) really measure? Behavior Therapy 45(6), 831–839.',
    sample: 'A survey in which people answered the AAQ-II together with new statements written to measure distress and to measure acceptance.',
    comparison: 'How closely the AAQ-II statements went with the distress statements, against how closely they went with the acceptance statements.',
    result: 'The AAQ-II statements were more strongly related to the statements about distress than to the statements about acceptance.',
    since: 'Found again with a different method by Tyndall and colleagues (2019).',
    checked: '[P] published abstract (PubMed 25311291)',
    leftOut: 'The number of people surveyed (not in the abstract).',
  },
  tyndall2019: {
    kind: 'questionnaire study',
    authors: 'Ian Tyndall, Daniel Waldeck, Luca Pancani, Robert Whelan, Bryan Roche and David Dawson', cite: 'Tyndall and colleagues, 2019', year: 2019,
    journal: 'The Acceptance and Action Questionnaire-II (AAQ-II) as a measure of experiential avoidance: concerns over discriminant validity. Journal of Contextual Behavioral Science 12, 278–284.',
    sample: 'An online survey of adults; 524 were included in the analysis.',
    comparison: 'The AAQ-II against a second questionnaire of avoidance and against measures of depression, anxiety and stress.',
    result: 'The AAQ-II statements went more closely with depression, anxiety and stress than with the other questionnaire of avoidance.',
    since: 'Agrees with Wolgast (2014). It weakens studies that used the AAQ-II to show how ACT works.',
    checked: '[P] the authors\' accepted manuscript (Maynooth University repository) and the published abstract',
  },
  french2017: {
    kind: 'meta-analysis',
    authors: 'Kate French, Nima Golijani-Moghaddam and Thomas Schröder', cite: 'French, Golijani-Moghaddam and Schröder, 2017', year: 2017,
    journal: 'What is the evidence for the efficacy of self-help acceptance and commitment therapy? A systematic review and meta-analysis. Journal of Contextual Behavioral Science 6(4), 360–374.',
    sample: '13 randomised trials of self-help ACT (books and computer programmes) with 2,580 participants.',
    comparison: 'Self-help ACT against control groups (waiting lists and other comparisons).',
    result: 'Small effects in favour of self-help: depression 0.34, anxiety 0.35, psychological flexibility 0.42. More guidance from a clinician went with better results; book against computer made no clear difference.',
    since: 'The authors call their conclusions tentative: small effects, few trials, results that vary, and signs of bias in methods and reporting. Thompson and colleagues (2021) found the same for online ACT.',
    checked: '[P] published abstract (the journal\'s page and the University of Nottingham repository)',
  },
  thompson2021: {
    kind: 'meta-analysis',
    authors: 'Emily Thompson, Louise Destree, Lucy Albertella and Leonardo Fontenelle', cite: 'Thompson and colleagues, 2021', year: 2021,
    journal: 'Internet-based acceptance and commitment therapy: a transdiagnostic systematic review and meta-analysis for mental health outcomes. Behavior Therapy 52(2), 492–507.',
    sample: '25 randomised trials of ACT delivered over the internet to adults.',
    comparison: 'Online ACT against control groups.',
    result: 'Small pooled effects on anxiety, depression, quality of life and psychological flexibility, kept up at follow-up. Guided programmes did better for depression and flexibility than unguided ones. Participants completed 76% of the programmes on average. "Limited evidence of reliable, clinically significant effects".',
    since: 'Agrees with French and colleagues (2017).',
    checked: '[P] published abstract (PubMed 33622516)',
  },
  tol2020: {
    kind: 'trial',
    authors: 'Wietse Tol, Marx Leku, Daniel Lakin and 11 others', cite: 'Tol and colleagues, 2020', year: 2020,
    journal: 'Guided self-help to reduce psychological distress in South Sudanese female refugees in Uganda: a cluster randomised trial. The Lancet Global Health 8(2), e254–e263.',
    sample: '694 South Sudanese refugee women with at least moderate distress, in 14 villages of rural refugee settlements in northern Uganda (331 Self-Help Plus, 363 enhanced usual care). Villages, not individuals, were assigned by chance.',
    comparison: 'Self-Help Plus (five two-hour group workshops built on recorded audio, led by briefly trained helpers, with an illustrated book) plus usual care, against enhanced usual care.',
    result: 'Less psychological distress three months later in the Self-Help Plus villages: a small difference (d = 0.26). Five of eight other measures also improved more.',
    since: 'Prevention trials followed: no difference at six months among refugees and asylum seekers in western Europe (Purgato and colleagues, 2021), a clear difference at six months among Syrian refugees in Türkiye (Acarturk and colleagues, 2022).',
    checked: '[P] published abstract (PubMed 31981556; open access)',
  },
  purgato2021: {
    kind: 'trial',
    authors: 'Marianna Purgato, Kenneth Carswell, Federico Tedeschi and 27 others', cite: 'Purgato and colleagues, 2021', year: 2021,
    journal: 'Effectiveness of Self-Help Plus in preventing mental disorders in refugees and asylum seekers in Western Europe: a multinational randomized controlled trial. Psychotherapy and Psychosomatics 90(6), 403–414.',
    sample: '459 refugees and asylum seekers in five European countries who were distressed but had no mental disorder.',
    comparison: 'Self-Help Plus against enhanced usual care.',
    result: 'Main measure, mental disorders at six months: no difference. Just after the course there were about half as many new disorders in the Self-Help Plus group (a secondary measure).',
    since: 'At twelve months there was still no difference in disorders (Turrini and colleagues, 2022), with some improvement in distress and wellbeing.',
    checked: '[P] published abstract (PubMed 34350902) and the abstract of the twelve-month report (PubMed 35674122)',
  },
  acarturk2022: {
    kind: 'trial',
    authors: 'Ceren Acarturk, Ersin Uygun, Zeynep Ilkkursun and 26 others', cite: 'Acarturk and colleagues, 2022', year: 2022,
    journal: 'Effectiveness of a WHO self-help psychological intervention for preventing mental disorders among Syrian refugees in Turkey: a randomized controlled trial. World Psychiatry 21(1), 88–95.',
    sample: '642 adult Syrian refugees in Türkiye who were distressed but had no mental disorder (322 Self-Help Plus, 320 enhanced usual care).',
    comparison: 'Self-Help Plus with enhanced usual care, against enhanced usual care alone.',
    result: 'At six months, 21.69% of the Self-Help Plus group had a mental disorder against 40.73% of the comparison group. There was no difference just after the course.',
    since: 'The opposite timing to the trial in western Europe (Purgato and colleagues, 2021): the results of the two prevention trials are mixed.',
    checked: '[P] published abstract (PubMed 35015365)',
  },
  who2020: {
    kind: 'guide',
    authors: 'World Health Organization', cite: 'WHO, 2020', year: 2020,
    journal: 'Doing What Matters in Times of Stress: An Illustrated Guide. World Health Organization, 2020. Licence CC BY-NC-SA 3.0 IGO (so its text and drawings are described here, never copied).',
    sample: 'The illustrated book of the Self-Help Plus course, published for anyone to use, with audio exercises.',
    comparison: 'Not a trial. The course it belongs to was tested in the trials above.',
    result: 'Five parts: grounding, unhooking, acting on your values, being kind, making room. Free on who.int in more than 40 languages.',
    since: 'The trials tested the guided group course, not reading the book alone.',
    checked: '[R] the WHO\'s own page for the publication (address below), December 2026; the five parts from WHO country-office pages',
  },
};

/** "A-Tjak and colleagues, 2015": the form in which a lesson names a source in brackets. */
export const cite = (id) => STUDIES[id].cite;
/** 12477 -> "12,477" */
export const grouped = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** The one link the course gives to a free resource (rule 10 of the course brief). Checked December 2026. */
export const WHO_GUIDE = { title: 'Doing What Matters in Times of Stress', url: 'https://www.who.int/publications/i/item/9789240003927' };

/* ------------------------------------------------------------------------ key numbers */

// Every number the three lessons state, by source (the ids are rows of STUDIES).
export const FACTS = {
  chase: { students: 132 },
  cold: { students: 99, groups: { values: 34, acceptance: 30, none: 35 } },
  levin: { studies: 66 },
  vlq: { areas: 10 },
  cobra: { adults: 440, activation: 221, cbt: 219, months: 12, score: 8.4 },
  wolitzky: { trials: 33 },
  ifThen: { studies: 94, people: 8000 },
  atjak: { trials: 39, patients: 1821 },
  gloster: { metaAnalyses: 20, studies: 133, people: 12477 },
  acbs: { trials: 1600, year: 2026, month: 'November' },
  nice: { age: 16, year: 2021, id: 'NG193' },
  div12: { criteria: [1998, 2015] },
  ost2008: { trials: 13 },
  ost2014: { trials: 60, people: 4234, effect: 0.42 },
  atkins: { errors: 91, authors: 10 },
  munder: { metaAnalyses: 30 },
  aaq: { items: 7, scale: [1, 7], item: 'I\'m afraid of my feelings.' },
  tyndall: { people: 500 },
  french: { trials: 13, people: 2580 },
  thompson: { trials: 25 },
  tol: { women: 694, months: 3, sessions: 5 },
  purgato: { people: 459, countries: 5, months: 6 },
  acarturk: { people: 642, with: 22, without: 41, months: 6 },
};

// A-Tjak and colleagues (2015): the pooled effect size (Hedges' g) of ACT against each kind of comparison
// group, with its 95% range.
export const COMPARISONS = [
  { id: 'waiting', label: 'A waiting list', short: 'Waiting list', trials: 9, people: 346, g: 0.82, low: 0.54, high: 1.09 },
  { id: 'usual', label: 'Usual care', short: 'Usual care', trials: 12, people: 457, g: 0.64, low: 0.28, high: 1.00 },
  { id: 'attention', label: 'An attention group', short: 'Attention group', trials: 5, people: 238, g: 0.51, low: 0.26, high: 0.77 },
  { id: 'therapy', label: 'An established therapy', short: 'Established therapies', trials: 9, people: 456, g: 0.32, low: -0.10, high: 0.74 },
];
// The usual rule of thumb for reading an effect size (Cohen, 1988). `better` is the same effect in plain words:
// of 100 people in the comparison group, how many the average person given the therapy ended better off than
// (Cohen's U3: the normal curve at g, the reading Gloster and colleagues, 2020, give for ACT's effect sizes).
export const EFFECT_SIZES = [
  { g: 0, word: 'none', better: 50 },
  { g: 0.2, word: 'small', better: 58 },
  { g: 0.5, word: 'medium', better: 69 },
  { g: 0.8, word: 'large', better: 79 },
];
export const KINDS_OF_COMPARISON = {
  waiting: 'Nothing yet: the therapy comes later',
  usual: 'Their clinic\'s normal care',
  attention: 'Time with a friendly professional, without the therapy\'s methods',
  therapy: 'A tested therapy, such as cognitive behavioural therapy (CBT)',
};

/* ---------------------------------------------------------------------------- wording */

/** The plain name of one of the six skills, from the shared helper ("Stepping back from thoughts"). */
export const skill = (id) => PROCESSES.find((p) => p.id === id).name;
/** The once-per-lesson line every try-it step carries (rule 3 of the course brief). */
export const NOT_THE_PLACE = 'This is not the place for painful memories, trauma or anything that feels overwhelming. Those are for work with a trained professional.';

/* ------------------------------------------------------------------ lesson 7 · values */

// Sorting values from goals. A goal has a finish line and can be ticked off. A value is a way of acting that
// is never finished. (Wording is this course's own.)
export const VALUE_ITEMS = [
  'Being a patient parent',
  'Being a friend people can rely on',
  'Doing careful, honest work',
  'Keeping on learning',
  'Looking after my body with care',
  'Treating people fairly',
  'Being generous with my time',
  'Speaking up for others',
];
export const GOAL_ITEMS = [
  'Pass the driving test',
  'Finish the evening course by June',
  'Ring my sister on Sunday',
  'Walk to work three times this week',
  'Hand in the report by Friday',
  'Save enough for a new cooker',
  'Complete the charity walk in May',
  'Read one book this month',
];
export const VALUE_GOAL_BUCKETS = ['A value: a direction', 'A goal: can be ticked off'];

// A value, and the three things most often mistaken for one.
export const KIND_LABELS = {
  value: 'A value: a chosen quality of my own action',
  feeling: 'A feeling: it cannot be chosen directly',
  rule: 'A rule from outside: handed down, not chosen',
  outcome: 'An outcome: it depends on other people',
};
export const KIND_ITEMS = {
  value: ['"To be a patient, attentive parent"', '"To do careful work and help the people I work with"', '"To be a friend who turns up"'],
  feeling: ['"To feel confident"', '"To stop feeling anxious"', '"To feel happy all the time"', '"To never feel nervous again"'],
  rule: ['"I should be the strong one. My family expects it"', '"I must never say no to my manager"', '"I ought to want a promotion. Everyone does"'],
  outcome: ['"To be loved"', '"To be respected by everyone at work"', '"To be thanked for what I do"', '"To be popular"'],
};

// The course's own short list of qualities of action for the optional "look at a list" step. Not taken from
// any published list. Nothing the learner does with it is recorded.
export const QUALITIES = [
  'being reliable', 'being curious', 'being fair',
  'being kind', 'being honest', 'being playful',
  'standing up for others', 'making things well', 'keeping on learning',
  'being generous with time', 'looking after my health', 'being there for people',
];

// The choice point (Bailey, Ciarrochi and Harris, 2014), described in this course's own words. Every card says
// what the move is for, because that is what makes it a towards move or an away move.
export const MARTA_POINT = {
  type: 'choice-point', static: true,
  situation: 'Sunday afternoon. Marta is due at her father\'s.',
  hooks: ['"I never do enough"', 'a heavy, tired feeling'],
  value: 'being a caring daughter',
  cards: [
    { id: 'away', text: 'Puts the visit off till next week, to dodge the guilt' },
    { id: 'towards', text: 'Goes for an hour and reads him the paper' },
  ],
  placed: { away: 'away', towards: 'towards' },
  alt: 'Diagram of a choice point. At the bottom, the situation: Sunday afternoon, Marta is due at her father\'s. Above it, what shows up: the thought "I never do enough" and a heavy, tired feeling. Two paths lead on. On the path marked Away: puts the visit off till next week, to dodge the guilt. On the path marked Towards, being a caring daughter: goes for an hour and reads him the paper.',
};
export const NOOR_CARDS = [
  { id: 'silent', text: 'Stays silent and studies her notes, to let the moment pass', to: 'away' },
  { id: 'ask', text: 'Asks one question at item two, heart pounding', to: 'towards' },
  { id: 'written', text: 'Writes her question down beforehand, so that it is ready to ask', to: 'towards' },
  { id: 'message', text: 'Messages the idea to one colleague afterwards, so that she need not speak', to: 'away' },
  { id: 'add', text: 'Says: "Can I add something about the repairs?"', to: 'towards' },
  { id: 'ready', text: 'Decides to speak "next week, when I feel ready"', to: 'away' },
];
export const NOOR_KEY = Object.fromEntries(NOOR_CARDS.map((c) => [c.id, c.to]));
export const NOOR_POINT = {
  type: 'choice-point',
  situation: 'Thursday\'s team meeting. Noor has an idea.',
  hooks: [`"${NOOR.thought}"`, 'a pounding heart', 'a hot face'],
  value: 'contributing, and speaking up for the tenants',
  cards: NOOR_CARDS.map(({ id, text }) => ({ id, text })),
  alt: 'Diagram of a choice point. At the bottom, the situation: Thursday\'s team meeting, where Noor has an idea. Above it, what shows up: the thought "If I speak, I\'ll sound stupid", a pounding heart and a hot face. Two paths lead on, one marked Away and one marked Towards: contributing, and speaking up for the tenants. Six moves wait to be placed on the paths.',
};
/** Feedback for a wrongly placed move in Noor's choice point (null when every move is in place). */
export function noorFeedback(placed) {
  const wrong = NOOR_CARDS.filter((c) => placed[c.id] && placed[c.id] !== c.to).map((c) => c.id);
  if (!wrong.length) return null;
  const notes = {
    message: 'Look again at the message to a colleague. It does pass the idea on. But read what it is for: "so that she need not speak".',
    ready: '"When I feel ready" waits for the feeling to change first. That is the plan Noor has followed for years.',
    silent: 'Staying silent makes the pounding heart settle for now. Which way does it take her from the tenants?',
    written: 'Writing the question down gets her ready to speak. It is not a way out of speaking.',
    ask: 'Her heart is pounding as she asks. A towards move does not need the feeling to be gone.',
    add: 'Asking to add something is speaking up, which is exactly her value.',
  };
  return notes[wrong[0]];
}

// A diagram of "a value is a direction, a goal is a place on the way" for Noor. West is on the left, as on a map.
export function directionFigure() {
  const y = 118;
  const towns = [
    { x: 420, a: 'Ask one question', b: 'on Thursday' },
    { x: 285, a: 'Put an idea', b: 'on the agenda' },
    { x: 150, a: 'Offer to lead', b: 'a project' },
  ];
  let out = '';
  out += '<defs><marker id="act-west" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="fill-ink" d="M0 0 L10 5 L0 10 z"/></marker></defs>';
  out += `<text class="fig-label text-teal" x="20" y="28">The direction (a value): contributing</text>`;
  out += `<text class="fig-label-sm text-muted" x="20" y="48">never finished: there is always further to go</text>`;
  out += `<path class="stroke-ink fill-none" stroke-width="3" stroke-linecap="round" marker-end="url(#act-west)" d="M530 ${y} L36 ${y}"/>`;
  out += `<text class="fig-label" x="20" y="${y - 14}">West</text>`;
  out += `<circle class="fill-orange stroke-ink" stroke-width="2.5" cx="530" cy="${y}" r="8"/>`;
  out += `<text class="fig-label-sm" x="530" y="${y - 16}" text-anchor="middle">Noor, today</text>`;
  for (const t of towns) {
    out += `<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="${t.x - 13}" y="${y - 13}" width="26" height="26" rx="6"/>`;
    out += `<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M${t.x - 6} ${y} l4 5 l8 -10"/>`;
    out += `<text class="fig-label-sm" x="${t.x}" y="${y + 34}" text-anchor="middle">${t.a}</text>`;
    out += `<text class="fig-label-sm" x="${t.x}" y="${y + 51}" text-anchor="middle">${t.b}</text>`;
  }
  out += `<text class="fig-label-sm text-muted" x="285" y="${y + 76}" text-anchor="middle">Goals: places on the way, each can be ticked off</text>`;
  return {
    type: 'svg', viewBox: '0 0 560 206', maxWidth: 560,
    alt: 'Diagram of a road running west, to the left, ending in an arrow. Noor stands at the right-hand end today. Along the road are three boxes with ticks, the goals: ask one question on Thursday, put an idea on the agenda, offer to lead a project. Above the road is the direction, a value: contributing. It is never finished: there is always further to go.',
    caption: 'A diagram: a value is the direction of travel, and goals are places on the way.',
    content: out,
  };
}

/* ------------------------------------------------------- lesson 8 · committed action */

// A step is something hands, feet or voice can do, at a time or place. Each "not a step" says why.
export const STEP_ITEMS = [
  'Ring the college on Monday at ten',
  'Sign up on Saturday\'s rota at the club tonight',
  'Lay the textbook on the desk before supper',
  'Ask a colleague one question at lunch',
  'Walk to the end of the road after breakfast',
  'Send the coach a message at seven',
];
export const NOT_STEP_ITEMS = [
  { text: 'Feel more confident by Friday', why: 'A feeling cannot be ordered up for Friday. A step is something done.' },
  { text: 'Stop having doubts', why: 'Thoughts turn up uninvited (lesson 3). Stopping them is not something hands or feet can do.' },
  { text: 'Be liked by the group', why: 'Whether the group likes someone is for the group to decide. A step can only be the person\'s own action.' },
  { text: 'Get more involved somehow', why: '"Somehow" names no action, no time and no place. There is nothing here to do yet.' },
  { text: 'Not be nervous at the meeting', why: 'Nervousness cannot be switched off directly (lesson 2). The step is what the person does with the nerves there.' },
  { text: 'Be chosen for the team', why: 'Other people do the choosing. Turning up to training is a step. Being chosen is an outcome.' },
];
export const STEP_BUCKETS = ['A step that can be taken', 'Not a step'];

// What shows up for Chidi when he sits down to study, by the skill that meets it. The four skills are those of
// lessons 3 to 6, under the names every lesson uses.
export const BARRIERS = {
  defusion: ['The thought "Not tonight. Start when you feel sharper"', 'The thought "There is no point. You failed once already"', 'The thought "Wait until you have a whole free day"'],
  acceptance: ['A sinking feeling in his stomach as he opens the book', 'A wave of dread as he sits down at the desk', 'A strong urge to get up and check his phone'],
  present: ['His mind keeps replaying the day he got the result', 'His attention drifts to picturing the exam hall next spring', 'Ten minutes in, he is reliving last year\'s mistakes'],
  self: ['The story "I\'m just not the studying kind"', 'The story "I\'m someone who fails exams"', 'The story "People like me don\'t pass things like this"'],
};

// Sorting barriers inside the skin (met with a skill) from barriers outside it (solved, or the plan changed).
export const INSIDE_OUTSIDE = [
  { text: 'The thought "I\'ll only make it worse"', bucket: 0 },
  { text: 'A knot in the stomach before the phone call', bucket: 0 },
  { text: 'The story "I\'m not a sporty person"', bucket: 0 },
  { text: 'The class costs more than she can pay this month', bucket: 1, why: 'No amount of willingness pays a fee. This calls for another route: a cheaper class, a free one, a later month.' },
  { text: 'The last bus leaves before the session ends', bucket: 1, why: 'A timetable is not a thought. It is a problem to solve: a lift, another day, a different session.' },
  { text: 'A manager who shouts when he asks for leave', bucket: 1, why: 'Being shouted at is mistreatment: a situation to change. ACT never asks anyone to accept that.' },
];
export const INSIDE_OUTSIDE_BUCKETS = ['Inside: meet it with a skill', 'Outside: solve it or change the plan'];

// After stopping: the four people of this part of the course, each with the step they missed and a smaller one.
export const AFTER_STOPPING = [
  { name: 'Sofia', story: 'Sofia offered to help at Saturday training, and then missed two Saturdays.', thought: 'I\'ve let them down. I\'ve blown it.', small: 'a message to the coach about this Saturday' },
  { name: 'Chidi', story: 'Chidi planned half an hour of study on three evenings, and did none of them.', thought: 'Typical. I never stick at anything.', small: 'one page tonight, with the book already open on the desk' },
  { name: 'Arjun', story: 'Arjun meant to be home for three bedtimes this week, and missed all three.', thought: 'Some father I am.', small: 'being home for one bedtime, on Thursday' },
  { name: 'Marta', story: 'Marta planned to visit her father on Sunday, and did not go.', thought: 'I\'m a terrible daughter.', small: 'a ten-minute phone call to him this evening' },
];
export const AFTER_RIGHT = 'Notice the miss, drop the insult, and choose a smaller step for this week';
export const AFTER_WRONG = [
  { text: 'Promise never to miss again', why: 'A promise never to slip is broken by the first slip. Commitment in ACT means coming back, not never leaving.' },
  { text: 'Do double next week to make up for it', why: 'The step was already too big to happen. Doubling it makes it bigger. The usual repair is a smaller step.' },
  { text: 'Take the miss as proof that the value was never real', why: 'Minding about the miss is a sign that the value is real. The gap is information, not a verdict.' },
  { text: 'Wait until the guilt has passed before starting again', why: 'That puts a feeling in charge of the next step. The step can be taken with the guilt still there.' },
];

// Noor's Thursday on the six-part map: one moment for each skill, in the order of PROCESSES.
export const NOOR_MAP = [
  ['defusion', '"There\'s the sound-stupid thought again." She lets it be a thought'],
  ['acceptance', 'Her heart pounds and her face is hot. She lets both be there'],
  ['present', 'She brings her attention back to what her colleague is saying'],
  ['self', 'She sees "I\'m just a quiet person" as a story she has, not what she is'],
  ['values', 'She remembers what this is for: the tenants the charity serves'],
  ['action', 'At item two, she asks her one question'],
];

/* ------------------------------------------------------------ lesson 9 · the evidence */

// Made-up trials, by their comparison group.
export const TRIAL_ITEMS = {
  waiting: [
    'Half begin the therapy now. The other half are told they will get it in three months',
    'One group has eight sessions. The other is on the clinic\'s list and only fills in the forms',
    'People not picked for the first course are promised a place on the next one',
  ],
  usual: [
    'One group gets the therapy. The other carries on with what their clinic normally does',
    'Everyone keeps their ordinary appointments. Half are given the therapy as well',
    'The comparison group sees their family doctor as they would have anyway',
  ],
  attention: [
    'The other group meets a friendly counsellor for the same hours, just to talk about their week',
    'The other group attends supportive meetings of the same length, with none of the exercises',
    'The other group gets the same hours of general health talks from a kind nurse',
  ],
  therapy: [
    'Half get the new therapy. Half get twelve sessions of CBT from trained therapists',
    'The comparison group receives a therapy that earlier trials have already shown to help',
    'The new therapy is set against the therapy that guidelines already recommend',
  ],
};
export const TRIAL_LABELS = { waiting: 'A waiting list', usual: 'Usual care', attention: 'An attention group', therapy: 'An established therapy' };

// Features that make a trial of a therapy more, or less, convincing.
export const MORE_CONVINCING = [
  { text: 'People were put into the groups by chance', why: 'Chance makes the groups alike at the start, so a difference at the end can be put down to the therapy.' },
  { text: 'The comparison group got another established therapy', why: 'This is the hardest test: the other group is getting real help, so hope and attention are on both sides.' },
  { text: 'The people rating the results did not know who was in which group', why: 'Raters who do not know the groups cannot let their hopes colour the scores.' },
  { text: 'Several hundred people took part', why: 'With many people, a difference is far less likely to be produced, or hidden, by chance.' },
  { text: 'People were followed up for two years', why: 'A long follow-up shows whether the benefit lasts, not only how people felt the week the therapy ended.' },
  { text: 'It was run by a team with no stake in the therapy', why: 'An independent team guards against allegiance: therapies tend to do better in the hands of those who believe in them.' },
];
export const LESS_CONVINCING = [
  { text: 'The only comparison was a waiting list', why: 'A waiting list is the easiest test to pass. It shows that the therapy beats nothing, and no more.' },
  { text: 'Twelve people in each group', why: 'With so few people, chance alone can produce a large difference, or hide a real one.' },
  { text: 'The only measure was a questionnaire the participants filled in', why: 'People know which group they were in, and their hopes can colour their answers.' },
  { text: 'It was run by the people who invented the therapy', why: 'This is allegiance. Therapies tend to do better in the hands of those who believe in them.' },
  { text: 'The last measurement was taken the week the therapy ended', why: 'It cannot show whether the benefit lasts.' },
  { text: 'People chose for themselves which group to join', why: 'Then the groups may have differed from the start. Chance is what makes them comparable.' },
];
export const CONVINCING_BUCKETS = ['More convincing', 'Less convincing'];

// The pooled results of A-Tjak and colleagues (2015) as a diagram: one row per comparison group, a dot for the
// effect size and a line for its range. The scale runs from -0.2 to 1.2.
export function forestFigure() {
  const left = 196;
  const right = 536;
  const lo = -0.2;
  const hi = 1.2;
  const sx = (g) => Math.round((left + ((g - lo) / (hi - lo)) * (right - left)) * 10) / 10;
  const rows = COMPARISONS;
  const top = 34;
  const gap = 40;
  const bottom = top + rows.length * gap;
  let out = '';
  for (const tick of EFFECT_SIZES) {
    const x = sx(tick.g);
    out += `<path class="${tick.g === 0 ? 'stroke-ink' : 'stroke-hair'} fill-none" stroke-width="${tick.g === 0 ? 2.5 : 1.5}"${tick.g === 0 ? '' : ' stroke-dasharray="4 4"'} d="M${x} ${top - 12} L${x} ${bottom - 6}"/>`;
    out += `<text class="fig-label-sm" x="${x}" y="${bottom + 12}" text-anchor="middle">${tick.g}</text>`;
    out += `<text class="fig-label-sm text-muted" x="${x}" y="${bottom + 28}" text-anchor="middle">${tick.word}</text>`;
  }
  rows.forEach((row, i) => {
    const y = top + i * gap + 8;
    const crosses = row.low < 0;
    out += `<text class="fig-label-sm" x="8" y="${y - 2}">${row.short}</text>`;
    out += `<text class="fig-label-sm text-muted" x="8" y="${y + 14}">${row.trials} trials, ${row.people} people</text>`;
    out += `<path class="${crosses ? 'stroke-gray' : 'stroke-teal'} fill-none" stroke-width="3" stroke-linecap="round" d="M${sx(row.low)} ${y} L${sx(row.high)} ${y} M${sx(row.low)} ${y - 6} L${sx(row.low)} ${y + 6} M${sx(row.high)} ${y - 6} L${sx(row.high)} ${y + 6}"/>`;
    out += `<circle class="${crosses ? 'fill-surface' : 'fill-teal'} stroke-ink" stroke-width="2.5" cx="${sx(row.g)}" cy="${y}" r="6.5"/>`;
    out += `<text class="fig-label-sm" x="${sx(row.g)}" y="${y - 11}" text-anchor="middle">${row.g.toFixed(2)}</text>`;
  });
  out += `<text class="fig-label-sm text-muted" x="${sx(0) + 8}" y="${top - 16}">ACT did better →</text>`;
  return {
    type: 'svg', viewBox: `0 0 548 ${bottom + 36}`, maxWidth: 560,
    alt: `Diagram of the pooled effect of ACT against four kinds of comparison group, from a meta-analysis of 39 trials. Each row has a dot for the effect size and a line for its range. ${rows.map((r) => `${r.short}, ${r.trials} trials and ${r.people} people: ${r.g.toFixed(2)}, range ${r.low.toFixed(2)} to ${r.high.toFixed(2)}`).join('. ')}. Only the last line, for established therapies, reaches below zero, and its dot is hollow.`,
    caption: `A diagram of pooled effect sizes with their ranges. A line that crosses 0 means no difference was shown (${cite('atjak2015')}).`,
    content: out,
  };
}
