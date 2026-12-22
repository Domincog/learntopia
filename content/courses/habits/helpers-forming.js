// Habits and Motivation · lessons 1 to 4 (why-we-delay, now-and-later, how-habits-form, make-it-easy)
// The facts, the study table and the question pools of these four lessons in one place.
//
// Every study a lesson names has a row in STUDIES with its authors, year, source, sample, finding and
// replication status. tests/habits-forming.test.mjs keeps a second, separately typed table of the key numbers
// and checks that the two agree, and that no lesson names a study that is missing here.
//
// How each row was checked (December 2026):
//   [P]  against the paper itself (full text or the published abstract)
//   [R]  against a reliable summary: the journal's or the authors' own page, a registered summary
//        (J-PAL, the British Psychological Society's Research Digest), or a later paper that quotes it
// Details that could not be confirmed are listed under `left out` and are not in the lessons.
//
// General education about how motivation and habits work in most people. Nothing here scores, labels or
// diagnoses the learner, and no question asks for the learner's own data.

/* ------------------------------------------------------------------------------ care */

// docs/HEALTH.md and the course brief: this note, word for word, on the first or second step of lesson 1.
export const NOTE = '> **A note before we start.** This course is general education. Long-lasting difficulty getting started, concentrating or feeling any interest can be part of a treatable health condition, such as depression or ADHD. If that sounds familiar, the right person to talk to is a doctor or mental health professional, and nothing here replaces them.';

// The plain line that goes wherever a lesson touches smoking, alcohol, drugs, gambling or eating problems.
export const DEPENDENCE = 'Dependence on nicotine, alcohol, other drugs or gambling is a health condition, not a habit problem to be fixed from a lesson. Effective help exists, and a doctor is the place to start.';

/* --------------------------------------------------------------------------- studies */

export const STUDIES = {
  steel2007: {
    authors: 'Piers Steel', cite: 'Steel, 2007', year: 2007,
    source: 'The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure. Psychological Bulletin 133(1), 65–94.',
    sample: 'A review that pools 691 correlations from earlier studies. Its prevalence figures are quoted from older surveys, mostly of North American students.',
    finding: 'Defines procrastination as voluntarily delaying an intended course of action despite expecting to be worse off for the delay. Strong, consistent predictors: an unpleasant task, a reward or deadline that is far off, low confidence of doing the task well, impulsiveness, poor organisation. Procrastinators intend to work as hard as anyone else (8 studies, almost no link between procrastination and intended work).',
    status: 'A review, not one experiment. The prevalence figures are self-reports from older surveys and differ with the definition used.',
    checked: '[P] author\'s postprint: prevalence paragraph, definition, abstract, section on the intention-action gap',
  },
  sirois2013: {
    authors: 'Fuschia Sirois and Timothy Pychyl', cite: 'Sirois and Pychyl, 2013', year: 2013,
    source: 'Procrastination and the priority of short-term mood regulation: consequences for future self. Social and Personality Psychology Compass 7(2), 115–127.',
    sample: 'A review of earlier studies (no new participants).',
    finding: 'Procrastination is best understood as putting short-term mood repair first: avoiding the task removes an unpleasant feeling now, and the cost is passed to the future self.',
    status: 'A review and a theory. It rests on many survey and diary studies, which show what goes together, and on a few experiments.',
    checked: '[P] accepted manuscript (White Rose repository)',
  },
  tice2001: {
    authors: 'Dianne Tice, Ellen Bratslavsky and Roy Baumeister', cite: 'Tice, Bratslavsky and Baumeister, 2001', year: 2001,
    source: 'Emotional distress regulation takes precedence over impulse control: if you feel bad, do it! Journal of Personality and Social Psychology 80(1), 53–67.',
    sample: 'Three experiments with university students. The third was about procrastination.',
    finding: 'Students put into a bad mood put off practising for a coming test and spent the time on amusements instead. When they had been led to believe that their mood was fixed for the time being, the extra procrastination disappeared.',
    status: 'One laboratory, small groups of students. No large independent replication was found.',
    checked: '[R] published abstract; the Association for Psychological Science\'s account (Observer, 2013); Sirois and Pychyl 2013',
    leftOut: 'How the moods were produced, how the "fixed mood" belief was created, the group sizes and the minutes of practice: not confirmed from the paper, so not stated.',
  },
  pronin2008: {
    authors: 'Emily Pronin, Christopher Olivola and Kathleen Kennedy', cite: 'Pronin, Olivola and Kennedy, 2008', year: 2008,
    source: 'Doing unto future selves as you would do unto others: psychological distance and decision making. Personality and Social Psychology Bulletin 34(2), 224–236.',
    sample: 'Four experiments with university students.',
    finding: 'The decisions people made for their future selves were like the decisions they made for other people, and different from the decisions they made for themselves in the present. In one experiment the decision was how much of an unpleasant drink to swallow for a study.',
    status: 'Small experiments from one research group. Other groups report related findings, but the idea is not settled.',
    checked: '[P] published abstract; [R] the authors\' university page',
    leftOut: 'The amounts of the drink chosen in each group (only in secondary sources).',
  },
  ariely2002: {
    authors: 'Dan Ariely and Klaus Wertenbroch', cite: 'a much-quoted study of 2002', year: 2002,
    source: 'Procrastination, deadlines, and performance: self-control by precommitment. Psychological Science 13(3), 219–224. RETRACTED on 2 September 2026.',
    sample: 'Study 1: 99 people on a course, who wrote three papers. Study 2: 60 students who proofread three texts.',
    finding: 'Reported that people who set their own deadlines did better than people with one final deadline and worse than people given evenly spaced deadlines.',
    status: 'RETRACTED. A preregistered repeat of Study 2 (Hyndman and Bisin, 2026) found that deadlines made a negligible difference, and analyses of the original data files found signs that numbers had been altered. The journal withdrew the paper. The lessons do not teach its result.',
    checked: '[P] the paper\'s text (authors\' manuscript); the publisher\'s record (Crossref): the title now begins "RETRACTED:" and a retraction notice dated 2 September 2026 is linked (doi 10.1177/09567976261488042); [R] Retraction Watch, 3 September 2026, quoting the notice; Data Colada posts 138 and 139',
  },
  hyndman2026: {
    authors: 'Kyle Hyndman and Alberto Bisin', cite: 'Hyndman and Bisin, 2026', year: 2026,
    source: 'Replication of "Procrastination, deadlines, and performance: self-control by precommitment". Psychological Science 37(8), 557–571 (online 15 July 2026).',
    sample: 'A preregistered repeat of Study 2, the proofreading experiment, with adult participants enrolled at a large public university in the United States.',
    finding: 'Changing the deadlines had a negligible effect on how many errors were found, how late the work came in and what people earned.',
    status: 'A direct replication; its result led to the retraction of the original.',
    checked: '[P] the publisher\'s record and abstract (Crossref): title, volume, pages, "negligible effect on the three performance metrics"; [R] Retraction Watch; Data Colada 138',
    leftOut: 'Its exact sample size (not confirmed).',
  },
  kirby1995: {
    authors: 'Kris Kirby and Richard Herrnstein', cite: 'Kirby and Herrnstein, 1995', year: 1995,
    source: 'Preference reversals due to myopic discounting of delayed reward. Psychological Science 6(2), 83–89.',
    sample: '36 people who chose between a smaller reward that came sooner and a larger one that came later.',
    finding: '34 of the 36 switched from one reward to the other when the same delay was added to both.',
    status: 'Preference reversals have been found many times since, in people and in animals, with several methods. How large they are depends on the person and the reward.',
    checked: '[P] published abstract',
  },
  read1998: {
    authors: 'Daniel Read and Barbara van Leeuwen', cite: 'Read and van Leeuwen, 1998', year: 1998,
    source: 'Predicting hunger: the effects of appetite and delay on choice. Organizational Behavior and Human Decision Processes 76(2), 189–205.',
    sample: '200 employees of firms in Amsterdam.',
    finding: 'Each chose a snack to be brought a week later: fruit (an apple or a banana), or a chocolate bar or a salty snack. 99 of the 200 chose fruit. A week later they could change their minds: about 7 in 10 of those who had chosen fruit switched to chocolate or a salty snack (70 of 99, worked out from the paper\'s Table 1), and about 5 of the other 101 switched to fruit.',
    status: 'One field study. The same pattern (more "should" choices for later, more "want" choices for now) was found with films by Read, Loewenstein and Kalyanaraman (1999) and has been reported in other settings.',
    checked: '[P] full text: Participants, The Snacks, Results, Table 1',
  },
  read1999: {
    authors: 'Daniel Read, George Loewenstein and Shobana Kalyanaraman', cite: 'Read, Loewenstein and Kalyanaraman, 1999', year: 1999,
    source: 'Mixing virtue and vice: combining the immediacy effect and the diversification heuristic. Journal of Behavioral Decision Making 12(4), 257–273.',
    sample: 'Two experiments with real choices: between "highbrow" and "lowbrow" films, and between two kinds of lottery ticket.',
    finding: 'People chose more of the "worthy" films when they chose for later evenings than when they chose for the same evening.',
    status: 'Two small experiments, consistent with the snack study.',
    checked: '[P] published abstract',
    leftOut: 'The percentages (not confirmed).',
  },
  zauberman2005: {
    authors: 'Gal Zauberman and John Lynch', cite: 'Zauberman and Lynch, 2005', year: 2005,
    source: 'Resource slack and propensity to discount delayed investments of time versus money. Journal of Experimental Psychology: General 134(1), 23–37.',
    sample: 'Seven experiments in which people rated how much spare time and spare money they have now and expect to have later.',
    finding: 'People expected to have more spare time in a month than they have today, and believed this more strongly about time than about money.',
    status: 'Experiments with people\'s own ratings, from one group; the "more time later" belief fits the planning fallacy, which has been found many times (lesson 8).',
    checked: '[P] published abstract ("seven experiments"); [R] the American Psychological Association\'s press release (February 2005)',
    leftOut: 'The number of respondents (about 900 in one secondary account; not confirmed).',
  },
  ashraf2006: {
    authors: 'Nava Ashraf, Dean Karlan and Wesley Yin', cite: 'Ashraf, Karlan and Yin, 2006', year: 2006,
    source: 'Tying Odysseus to the mast: evidence from a commitment savings product in the Philippines. Quarterly Journal of Economics 121(2), 635–672.',
    sample: '1,777 clients of a rural bank in the Philippines, put by chance into three groups. 710 were offered the account.',
    finding: '202 of the 710 (28%) opened the commitment account, which paid the same interest as an ordinary account and could not be emptied until a date or a sum the client had chosen. After twelve months the average savings balance of the group offered the account had grown by about 80 percentage points more than the comparison group\'s, measured against the starting balance. About half of those who opened an account paid nothing in after the opening deposit.',
    status: 'One randomised field experiment with one bank.',
    checked: '[R] J-PAL evaluation summary; the paper\'s abstract as quoted by Innovations for Poverty Action',
  },
  gine2010: {
    authors: 'Xavier Giné, Dean Karlan and Jonathan Zinman', cite: 'Giné, Karlan and Zinman, 2010', year: 2010,
    source: 'Put your money where your butt is: a commitment contract for smoking cessation. American Economic Journal: Applied Economics 2(4), 213–235.',
    sample: 'About 2,000 smokers in the Philippines, put by chance into groups.',
    finding: '11% of those offered the contract signed it. They paid their own money into an account for six months and got it back only if a urine test then showed no nicotine; otherwise it went to charity. Smokers offered the contract were about 3 percentage points more likely to pass the test at six months, and again at a surprise test at twelve months. About two thirds of those who signed did not pass.',
    status: 'One randomised field experiment. The size of the effect is small in absolute terms.',
    checked: '[P] published abstract; [R] J-PAL evaluation summary',
  },
  milkman2014: {
    authors: 'Katherine Milkman, Julia Minson and Kevin Volpp', cite: 'Milkman, Minson and Volpp, 2014', year: 2014,
    source: 'Holding the Hunger Games hostage at the gym: an evaluation of temptation bundling. Management Science 60(2), 283–299.',
    sample: '226 students and staff of a university in the United States, put by chance into three groups.',
    finding: 'People whose audiobooks could be heard only at the gym went 51% more often at first than the comparison group. The difference shrank over the following weeks and had gone after a holiday break. Afterwards 61% said they would pay to have audiobooks kept at the gym.',
    status: 'One experiment at one university. The effect faded within the study itself.',
    checked: '[P] full text (PubMed Central)',
  },
  neal2011: {
    authors: 'David Neal, Wendy Wood, Mengju Wu and David Kurlander', cite: 'Neal, Wood, Wu and Kurlander, 2011', year: 2011,
    source: 'The pull of the past: when do habits persist despite conflict with motives? Personality and Social Psychology Bulletin 37(11), 1428–1437.',
    sample: 'Study 1: 98 people at a campus cinema and 60 in a meeting room. Study 2: 89 people at the cinema.',
    finding: 'Popcorn was fresh (popped an hour before) or stale (seven days old). People with a strong habit of eating popcorn at the cinema ate about as much of the stale as of the fresh there, although they said they disliked it. In a meeting room, watching music videos, they too ate less of the stale (for the strong-habit group this difference was only marginally significant). People without the habit ate less of the stale everywhere. In study 2, eating with the hand they do not normally use also broke the pattern.',
    status: 'Two studies from one laboratory, with students. Not a large independent replication.',
    checked: '[P] full text (the author\'s university page)',
  },
  wood2002: {
    authors: 'Wendy Wood, Jeffrey Quinn and Deborah Kashy', cite: 'Wood, Quinn and Kashy, 2002', year: 2002,
    source: 'Habits in everyday life: thought, emotion, and action. Journal of Personality and Social Psychology 83(6), 1281–1297.',
    sample: 'Two diary studies of students at one university in the United States: 70 and 209 people.',
    finding: 'Once an hour, a watch signal asked them to write down what they were doing and thinking. 35% of the actions in the first study and 43% in the second were things done almost every day and usually in the same place. During those, people were often thinking about something else.',
    status: 'Self-report by students at one university. A later diary study of adults from the same group found a similar share (47%).',
    checked: '[P] full text (the author\'s university page)',
  },
  lally2010: {
    authors: 'Phillippa Lally, Cornelia van Jaarsveld, Henry Potts and Jane Wardle', cite: 'Lally and colleagues, 2010', year: 2010,
    source: 'How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology 40(6), 998–1009.',
    sample: '96 volunteers in a study run in London; 82 gave enough data; a curve could be fitted for 62 and fitted well for 39.',
    finding: 'Each chose one small eating, drinking or activity behaviour to do daily after the same cue, for 12 weeks, and rated each day how automatic it felt. Automaticity rose quickly at first and then levelled off. For the 39, the modelled time to reach 95% of the plateau had a median of 66 days and ranged from 18 to 254. Missing one opportunity did not measurably affect the process.',
    status: 'One small study with self-rated automaticity; the longest times are estimates beyond the 84 days observed. Later work agrees on the main points: a review of 20 studies (Singh and colleagues, 2024) and a study of gym visits and hospital hand-washing (Buyalskaya and colleagues, 2023).',
    checked: '[P] published abstract (Crossref); [R] British Psychological Society Research Digest',
  },
  singh2024: {
    authors: 'Ben Singh, Andrew Murphy, Carol Maher and Ashleigh Smith', cite: 'Singh and colleagues, 2024', year: 2024,
    source: 'Time to form a habit: a systematic review and meta-analysis of health behaviour habit formation and its determinants. Healthcare 12(23), 2488.',
    sample: '20 studies with 2,601 participants; four of them measured the time to form a habit.',
    finding: 'Typical (median) times of 59 to 66 days, averages of 106 to 154 days, and individuals from 4 to 335 days.',
    status: 'A review; most of the studies in it were rated as having a high risk of bias.',
    checked: '[P] published abstract (PubMed)',
  },
  buyalskaya2023: {
    authors: 'Anastasia Buyalskaya, Hung Ho, Katherine Milkman, Xiaomin Li, Angela Duckworth and Colin Camerer', cite: 'Buyalskaya and colleagues, 2023', year: 2023,
    source: 'What can machine learning teach us about habit formation? Evidence from exercise and hygiene. Proceedings of the National Academy of Sciences 120(17).',
    sample: 'Records of more than 12 million gym visits and more than 40 million hand-washing opportunities in hospitals.',
    finding: 'It typically took months for going to the gym to become predictable and weeks for hand-washing in hospital: no single number of days.',
    status: 'Records of behaviour, not self-report; "habit" here means behaviour that has become predictable.',
    checked: '[P] published abstract (PubMed Central)',
  },
  maltz1960: {
    authors: 'Maxwell Maltz', cite: 'Maltz, 1960', year: 1960,
    source: 'Psycho-Cybernetics (a self-help book; Prentice-Hall, 1960).',
    sample: 'Not a study: a plastic surgeon\'s impressions of his patients.',
    finding: 'He wrote that it takes "a minimum of about 21 days" for an old mental image to fade and a new one to form, for example for patients to get used to a changed face.',
    status: 'An observation, never tested. "A minimum of about" was later dropped in retelling.',
    checked: '[R] the passage as quoted in several accounts of the "21 days" claim; consistent with content/courses/fitness/helpers.js',
  },
  wood2005: {
    authors: 'Wendy Wood, Leona Tam and Melissa Guerrero Witt', cite: 'Wood, Tam and Witt, 2005', year: 2005,
    source: 'Changing circumstances, disrupting habits. Journal of Personality and Social Psychology 88(6), 918–933.',
    sample: '115 students who transferred to a new university in the United States, asked a month before and a month after the move.',
    finding: 'Habits of exercising, reading the newspaper and watching television survived the move only where the setting in which they were performed stayed the same. Where it changed, behaviour followed what the student now intended.',
    status: 'One study with self-report, at one university.',
    checked: '[P] full text (the author\'s university page)',
  },
  quinn2010: {
    authors: 'Jeffrey Quinn, Anthony Pascoe, Wendy Wood and David Neal', cite: 'Quinn and colleagues, 2010', year: 2010,
    source: 'Can\'t control yourself? Monitor those bad habits. Personality and Social Psychology Bulletin 36(4), 499–511.',
    sample: 'Two diary studies, in which people noted how they tried to hold back an unwanted action, and one laboratory experiment.',
    finding: 'Of the ways people used in the moment against strong habits, only watching for slips and thinking "don\'t do it" helped. It worked by holding the action back, and it left the habit itself as strong as before.',
    status: 'One research group; the diaries are the participants\' own reports. It compares what people do once the habit is triggered, not a change of setting made beforehand.',
    checked: '[P] full text (an author\'s page)',
  },
  johnson2003: {
    authors: 'Eric Johnson and Daniel Goldstein', cite: 'Johnson and Goldstein, 2003', year: 2003,
    source: 'Do defaults save lives? Science 302, 1338–1339.',
    sample: 'Donor-register figures for 11 European countries, and an online experiment with 161 people.',
    finding: 'In four countries where people must sign up to be organ donors, 4% to 28% were registered as willing. In seven where people are donors unless they sign out, 86% to nearly 100% were. In the experiment, 42% agreed when they had to opt in and 82% when they had to opt out. Actual donations were estimated to be about 16% higher in opt-out countries.',
    status: 'Register figures from around the year 2000. Being on a register is not the same as donating: the paper\'s own estimate of the gain in actual donations is far smaller than the gap between the registers.',
    checked: '[P] full text (an author\'s page)',
  },
  dallacker2024: {
    authors: 'Mattea Dallacker, Lisann Appelius, Andreas Brandmaier, Ana Morais and Ralph Hertwig', cite: 'Dallacker and colleagues, 2024', year: 2024,
    source: 'Opt-out defaults do not increase organ donation rates. Public Health 236, 436–440.',
    sample: 'Yearly rates of donation after death in five countries that changed from opt-in to opt-out: Argentina, Chile, Sweden, Uruguay and Wales.',
    finding: 'The change of rule was not followed by a rise in donation rates in any of the five.',
    status: 'Only five of the countries that switched had long enough records. Older comparisons between countries do find somewhat higher donation under opt-out, so the question is still argued about. A 24-country comparison over time (PNAS Nexus, 2025) also found no clear rise.',
    checked: '[R] the Max Planck Society\'s account of the paper, with its full citation',
  },
  madrian2001: {
    authors: 'Brigitte Madrian and Dennis Shea', cite: 'Madrian and Shea, 2001', year: 2001,
    source: 'The power of suggestion: inertia in 401(k) participation and savings behavior. Quarterly Journal of Economics 116(4), 1149–1187.',
    sample: 'The employees of one large company in the United States, before and after it changed its pension plan in 1998.',
    finding: 'When new employees were enrolled automatically unless they opted out, the share of them saving in the plan rose by 48 percentage points, to more than 8 in 10. Most stayed at the low saving rate and the fund the company had set as the default.',
    status: 'One company; the result was repeated at other companies by Choi, Laibson, Madrian and Metrick.',
    checked: '[P] NBER abstract; [R] the size of the rise as quoted in Choi, Laibson, Madrian and Metrick (NBER working paper 8651)',
    leftOut: 'The exact before and after percentages (37% and 86% in most accounts; not confirmed from the paper, so given as a rise of "about 48 in every 100, to more than 8 in 10").',
  },
  choi2024: {
    authors: 'James Choi, David Laibson, Jordan Cammarota, Richard Lombardo and John Beshears', cite: 'Choi and colleagues, 2024', year: 2024,
    source: 'Smaller than we thought? The effect of automatic savings policies. NBER working paper 32828.',
    sample: 'Nine company pension plans in the United States that introduced automatic enrolment or automatic increases.',
    finding: 'Automatic enrolment greatly raised the share of staff who joined, but in the long run it raised saving by only about 0.6% of income, partly because people leave their jobs and take the money out.',
    status: 'A working paper by researchers who earlier reported the large jump in joining.',
    checked: '[P] full text (version of December 2024)',
  },
  mertens2022: {
    authors: 'Stephanie Mertens, Mario Herberz, Ulf Hahnel and Tobias Brosch', cite: 'Mertens and colleagues, 2022', year: 2022,
    source: 'The effectiveness of nudging: a meta-analysis of choice architecture interventions across behavioral domains. Proceedings of the National Academy of Sciences 119(1), e2107346118.',
    sample: 'More than 200 studies with over 450 measured effects.',
    finding: 'A small to medium average effect. Changes to the structure of a choice, defaults above all, did more than giving information or reminders. The authors themselves found signs of publication bias.',
    status: 'Challenged within months: see Maier and colleagues, 2022.',
    checked: '[P] full text (PubMed Central)',
  },
  maier2022: {
    authors: 'Maximilian Maier, František Bartoš, T. D. Stanley, David Shanks, Adam Harris and Eric-Jan Wagenmakers', cite: 'Maier and colleagues, 2022', year: 2022,
    source: 'No evidence for nudging after adjusting for publication bias. Proceedings of the National Academy of Sciences 119(31), e2200300119.',
    sample: 'A re-analysis of the studies collected by Mertens and colleagues.',
    finding: 'After correcting for publication bias, little evidence of any average effect remained. The data spoke against an average effect of information and of reminders and left the question open for changes of structure such as defaults. Effects differed so much between studies that some nudges may well work.',
    status: 'A re-analysis; the debate about how to correct for publication bias continues.',
    checked: '[P] full text (PubMed Central)',
  },
  gollwitzer2006: {
    authors: 'Peter Gollwitzer and Paschal Sheeran', cite: 'Gollwitzer and Sheeran, 2006', year: 2006,
    source: 'Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology 38, 69–119.',
    sample: '94 studies with more than 8,000 participants.',
    finding: 'People who made an if-then plan reached their goal more often than people who only held the goal: a medium to large average effect.',
    status: 'Many of the studies were short and used students. A later review by the same group (Sheeran, Listrom and Gollwitzer, 2024: 642 tests) found a smaller average effect and substantial publication bias, and a small effect after a correction.',
    checked: '[P] published abstract; [R] the US National Cancer Institute\'s page on implementation intentions; a later chapter by the authors for the number of participants',
  },
  sheeran2024: {
    authors: 'Paschal Sheeran, Olivia Listrom and Peter Gollwitzer', cite: 'Sheeran, Listrom and Gollwitzer, 2024', year: 2024,
    source: 'The when and how of planning: meta-analysis of the scope and components of implementation intentions in 642 tests. European Review of Social Psychology.',
    sample: '642 tests of if-then plans.',
    finding: 'An average effect of d = 0.36, smaller than the 0.65 of the 2006 review, with substantial publication bias. One correction (trim and fill) left 0.35, a stricter one (robust Bayesian) left 0.15, which the authors call robust but small. Effects differed widely between outcomes.',
    status: 'A review by the originators\' group, who themselves advise caution because of the publication bias.',
    checked: '[P] full text (University of Konstanz repository)',
  },
  carrera2018: {
    authors: 'Mariana Carrera, Heather Royer, Mark Stehr, Justin Sydnor and Dmitry Taubinsky', cite: 'Carrera and colleagues, 2018', year: 2018,
    source: 'The limits of simple implementation intentions: evidence from a field experiment on making plans to exercise. Journal of Health Economics 62, 95–104.',
    sample: '877 members of a gym in the United States, put by chance into two groups. Visits were taken from the gym\'s own records for two weeks.',
    finding: 'Members who chose the days and times of their visits in advance went no more often than members who did not.',
    status: 'One large, precise experiment. The plan was a schedule, not an if-then sentence tied to a cue.',
    checked: '[P] full text (an author\'s page)',
  },
};

/** "Steel, 2007": the form in which a lesson names a study in brackets. */
export const cite = (id) => STUDIES[id].cite;
/** "Steel (2007)": the form for the subject of a sentence. */
export const who = (id) => STUDIES[id].cite.replace(/, (\d{4})$/, ' ($1)');
/** 1777 -> "1,777" */
export const grouped = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ------------------------------------------------------------------------ key numbers */

// Each figure is quoted from the STUDIES row named in its comment.
export const FACTS = {
  // steel2007
  studentsWhoDelay: [80, 95], studentsWhoSaySo: 75, studentsProblem: 50, adultsChronic: [15, 20],
  // kirby1995
  kirbySwitched: 34, kirbyAll: 36,
  // read1998
  snackPeople: 200, snackFruitFirst: 99, snackSwitchedToJunk: 70, snackSwitchedToFruit: 5,
  // ashraf2006
  seedClients: 1777, seedOffered: 710, seedOpened: 202, seedTakeUp: 28, seedSavings: 80,
  // gine2010
  caresSmokers: 2000, caresTakeUp: 11, caresPoints: 3, caresFailedShare: 'two thirds',
  // milkman2014
  bundlePeople: 226, bundleMore: 51, bundlePay: 61,
  // neal2011
  popcornCinema: 98, popcornRoom: 60, popcornStaleDays: 7,
  // wood2002
  diaryPeople: [70, 209], diaryShare: [35, 43],
  // lally2010
  habitVolunteers: 96, habitAnalysed: 82, habitFitted: 39, habitMedian: 66, habitRange: [18, 254], habitWeeks: 12,
  // singh2024
  reviewStudies: 20, reviewPeople: 2601, reviewMedians: [59, 66], reviewMeans: [106, 154], reviewRange: [4, 335],
  // maltz1960
  mythDays: 21, mythYear: 1960,
  // wood2005
  transferStudents: 115,
  // johnson2003
  donorOptIn: [['Denmark', 4.25], ['Germany', 12], ['United Kingdom', 17.17], ['Netherlands', 27.5]],
  donorOptOut: [['Sweden', 85.9], ['Belgium', 98], ['Poland', 99.5], ['Portugal', 99.64], ['France', 99.91], ['Hungary', 99.97], ['Austria', 99.98]],
  donorExperiment: { people: 161, optIn: 42, optOut: 82, neutral: 79 }, donationGain: 16,
  // madrian2001
  pensionRisePoints: 48,
  // mertens2022, maier2022
  nudgeStudies: 200,
  // gollwitzer2006, sheeran2024
  ifThenStudies: 94, ifThenPeople: 8000, ifThenLaterTests: 642,
  // carrera2018
  gymPlanners: 877,
};

/* --------------------------------------------------------------------------- wording */

/** "a, b and c" */
export const listAnd = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/* -------------------------------------------------------------- 1 · why we put things off */

// Cases for the sort "procrastination or not". Procrastination needs all three parts of Steel's definition:
// the delay is voluntary, the thing was intended, and the person expects to be worse off for the delay.
export const CASES = [
  { text: 'Ana means to send her tax form tonight, knows a late fee starts on Friday, and watches a series instead.', is: true },
  { text: 'Farah planned to start her essay today, knows a rushed one will get a worse mark, and rearranges her bookshelf.', is: true },
  { text: 'Luis has meant to answer an awkward email all week, expects the delay to make it harder, and tidies his spam folder.', is: true },
  { text: 'Mina wants to book her driving test, knows the waiting list grows every week, and says "at the weekend" again.', is: true },
  { text: 'Jun intends to ring the garage about a noise in his car, expects waiting to make the repair dearer, and says "tomorrow".', is: true },
  { text: 'Olu, worn out after a night shift, decides to sleep now and do the laundry tomorrow. Nothing is lost by it.', is: false, why: 'Rest that costs nothing is a sensible choice. Olu does not expect to be worse off.' },
  { text: 'Sven has two deadlines and decides to finish the urgent report first. The other is still in good time next week.', is: false, why: 'Doing the more urgent thing first is prioritising. Sven does not expect to be worse off.' },
  { text: 'Priya thinks it over and decides not to join the committee after all.', is: false, why: 'Priya no longer intends to do it. Deciding against something is not putting it off.' },
  { text: 'Carmen cannot send her form yet: the office has not given her the reference number.', is: false, why: 'The delay is not Carmen\'s choice, so it is not voluntary.' },
  { text: 'Tariq decides to wait a week before buying a phone, because the price drops on Monday.', is: false, why: 'Tariq expects to be better off for waiting, not worse.' },
];
export const CASE_BUCKETS = ['Procrastination', 'Not procrastination'];

// Which of three tasks is most at risk of being put off. Steel 2007: unpleasant tasks, tasks whose reward or
// deadline is far away, and tasks the person doubts they can do well.
export const TASK_SETS = [
  { who: 'Dana', risky: 'Writing the first page of a report she finds dull and is not sure she can do well, due in six weeks',
    others: ['Answering a friend who is waiting to hear about Saturday', 'Ringing the gym to cancel before it renews tonight, a call she dislikes'] },
  { who: 'Kofi', risky: 'Starting a long funding application he dreads, with a deadline three months away',
    others: ['Watering the plants, which he enjoys and which takes five minutes', 'Taking out the smelly bins before the lorry comes this evening'] },
  { who: 'Mei', risky: 'Revising a subject she finds boring and feels bad at, for an exam two months off',
    others: ['Ringing the landlord about the rent before his office closes today, a call she dislikes', 'Choosing a film for tonight with her flatmate'] },
  { who: 'Ravi', risky: 'Sorting a year of unpleasant paperwork for a tax return that is due in four months',
    others: ['Collecting a parcel he has been looking forward to', 'Sending the awkward short reply his manager asked for by noon'] },
];

// The four words about evidence that the whole course leans on, each as a part of one small test: does a text
// message bring library books back on time?
export const EVIDENCE_TERMS = [
  ['Experiment', 'The library sends some members a message and measures how many books come back late'],
  ['Random assignment', 'A coin toss decides which members get the message'],
  ['Control group', 'The members who get no message, and whose late books are counted in the same way'],
  ['Replication', 'The next year, another library carries out the whole test again'],
];

/* -------------------------------------------------------------------- 2 · now against later */

// The teaching model of lesson 2 and of the discount-curve widget: a reward of size A that is D days away
// feels worth A / (1 + K × D). K is made up to show the shape clearly; real people differ widely.
export const K = 0.01;
export const feltWorth = (amount, days) => amount / (1 + K * days);
export const CURVE = { soon: { amount: 500, day: 90 }, late: { amount: 600, day: 120 }, step: 5 };

// One person who shows a preference reversal, and people who do not.
export const REVERSALS = [
  'Offered \\$20 in 50 weeks or \\$25 in 51 weeks, Sami picks the \\$25. Offered \\$20 today or \\$25 in a week, Sami picks the \\$20.',
  'On Monday, Lena books Saturday\'s early train, for a longer day out. On Saturday she stays in bed and takes the late one.',
  'In spring, Dev signs up for an evening course in autumn. On the first evening he stays at home with a film.',
  'A month ahead, Halima chooses the longer hike. On the morning itself she asks to be moved to the short walk.',
];
export const NO_REVERSALS = [
  { text: 'Offered \\$20 today or \\$25 in a week, Noor takes the \\$20. Offered \\$20 in 50 weeks or \\$25 in 51 weeks, she takes the \\$20 again.', why: 'Noor is impatient both times. Her choice does not change as the rewards come closer, so nothing reverses.' },
  { text: 'Kwame picks the larger, later amount when the wait starts today. He picks it again when the wait starts next year.', why: 'Kwame chooses the same way from far off and from close up. Nothing reverses.' },
  { text: 'Rosa prefers \\$25 in a week to \\$20 today, and still prefers the \\$25 when both are moved a year into the future.', why: 'Rosa waits both times. Her choice is the same from far off and from close up.' },
  { text: 'Pavel takes \\$20 today instead of \\$25 in a week, because a bill is due tomorrow.', why: 'This is one choice with a reason. A reversal needs the same pair of rewards chosen differently from far off and from close up.' },
  { text: 'Greta adds up what two phone contracts cost over two years, and chooses the one that comes out cheaper.', why: 'One choice, made by adding up the costs. No pair of rewards is seen from two distances.' },
];

// Effort now and benefit later, or pleasure now and cost later.
export const STRUCTURES = [
  { text: 'Going for a run before work', now: 'cost' },
  { text: 'Revising for an exam that is a month away', now: 'cost' },
  { text: 'Paying part of each month\'s wages into a pension', now: 'cost' },
  { text: 'Practising scales on the piano', now: 'cost' },
  { text: 'Filling in a long form that will bring a refund in a few weeks', now: 'cost' },
  { text: 'Staying up for one more episode on a work night', now: 'pleasure' },
  { text: 'Buying on credit something that must be paid back with interest', now: 'pleasure' },
  { text: 'Pressing the snooze button and rushing afterwards', now: 'pleasure' },
  { text: 'Spending this month\'s savings on a weekend away', now: 'pleasure' },
  { text: 'Leaving the washing-up to watch a film, and facing it dried on tomorrow', now: 'pleasure' },
];
export const STRUCTURE_BUCKETS = ['Effort now, benefit later', 'Pleasure now, cost later'];

// People who set up a choice for others and would like more of them to end up with the option that is better in
// the long run. In each, the easy option is the one that pulls when the moment comes.
export const CHOICE_SETTERS = [
  'A canteen wants more people to eat fruit with their lunch.',
  'A film club wants its members to watch more of the serious films they say they mean to see.',
  'A walking club wants more of its members to take the long route they say they would like to walk.',
  'A company wants more of its staff to put part of their yearly bonus into savings, as many say they mean to.',
  'A library wants its reading group to choose more of the long classics they say they have always meant to read.',
  'A music school wants more of its pupils to play the harder piece they say they would like to learn.',
];

// Commitment devices: a choice made now that binds or prices the later choice. None of them stakes money on failing.
export const DEVICES = [
  'Sara asks her bank to move part of each wage into an account she cannot open until December.',
  'Before the exam term, Emil gives his games console to his sister to keep until June.',
  'Yuki goes to the market with a fixed sum in cash and leaves her bank card at home.',
  'Amal arranges to meet a friend at the pool at 7, so that staying in bed lets someone down.',
];
export const NOT_DEVICES = [
  { text: 'Jonas promises himself that from now on he will be stricter about his evenings.', why: 'A promise to oneself leaves the later choice exactly as open as before. Nothing is bound and nothing costs more.' },
  { text: 'Wanjiru reads an article about why saving matters, and agrees with all of it.', why: 'Information may change what she intends. It does not change the later choice itself.' },
  { text: 'Felix feels guilty every time he has spent the evening on games and not on his course.', why: 'A feeling afterwards comes too late to bind the choice.' },
  { text: 'Dora decides afresh each evening whether to study or to watch something.', why: 'Deciding afresh in the moment is the very thing a commitment device avoids.' },
  { text: 'Tomasz hopes that next month he will feel more like getting up early to swim.', why: 'A hope about the future self binds nothing.' },
];

/* ----------------------------------------------------------------------- 3 · how a habit forms */

// The five common kinds of cue, each with one example.
export const CUE_KINDS = [
  ['A place', 'The corner of the kitchen where the kettle stands'],
  ['A time', 'One o\'clock in the afternoon'],
  ['The action just before', 'Having just finished brushing your teeth'],
  ['A feeling', 'A wave of boredom'],
  ['Other people', 'The colleague you always have coffee with appears'],
];

// Small habits of made-up people, taken apart into cue, action and reward.
export const LOOPS = [
  { story: 'Every evening, when the kettle clicks off, Rahel stretches for two minutes. Then she sits down with her tea, feeling looser.',
    cue: 'The kettle clicking off', action: 'Stretching for two minutes', reward: 'Feeling looser, with a cup of tea' },
  { story: 'When Marek sits down on the 7:40 bus, he opens his language course and does one exercise. The little tune at the end pleases him.',
    cue: 'Sitting down on the 7:40 bus', action: 'Doing one language exercise', reward: 'The pleasing tune at the end' },
  { story: 'As soon as Imani has put her plate in the sink after dinner, she wipes the table. The clear table feels good.',
    cue: 'Putting her plate in the sink', action: 'Wiping the table', reward: 'The good feeling of a clear table' },
  { story: 'When her alarm rings at nine in the evening, Jo lays out tomorrow\'s clothes. She likes seeing them ready.',
    cue: 'The alarm ringing at nine', action: 'Laying out tomorrow\'s clothes', reward: 'The pleasure of seeing them ready' },
  { story: 'Whenever Chen feels restless at his desk, he walks to the window and waters the plants. The short break refreshes him.',
    cue: 'Feeling restless at his desk', action: 'Watering the plants', reward: 'Feeling refreshed by the break' },
];
export const LOOP_PARTS = {
  cue: { ask: 'the cue', gloss: 'what sets the action off' },
  action: { ask: 'the action', gloss: 'what the person does' },
  reward: { ask: 'the reward', gloss: 'the good thing that follows the action' },
};

// Elif's evening: three ways of dealing with a habit she wants to lose.
export const BREAK_BUCKETS = ['Removes or changes the cue', 'Puts a new action on the same cue', 'Relies on resisting in the moment'];
export const BREAK_ITEMS = [
  { text: 'Turns the sofa so that it faces the bookshelf and not the television', bucket: 0 },
  { text: 'Spends the first hour of the evening in the armchair in the other room', bucket: 0 },
  { text: 'Keeps her book on the sofa cushion and opens it as she sits down', bucket: 1 },
  { text: 'Makes it a rule: sit down, read one page, every time', bucket: 1 },
  { text: 'Sits in front of the television and tries not to reach for the remote', bucket: 2 },
  { text: 'Tells herself each evening to be stronger tonight', bucket: 2 },
];

// The teaching model of the habit curve: automaticity (percent of its plateau) after x days, for an action
// that takes d days to come within 5% of the plateau. 1 − e^(−3) = 0.950, so the curve reaches 95% at x = d,
// which is how Lally and colleagues defined "formed".
export const automaticity = (day, d) => 100 * (1 - Math.exp((-3 * day) / d));

/* ---------------------------------------------------------------- 4 · make the first step small */

// The donor-register chart of lesson 4, drawn from FACTS.donorOptIn and FACTS.donorOptOut.
export function donorChart() {
  const rows = [...FACTS.donorOptIn.map((r) => [...r, 'in']), ...FACTS.donorOptOut.map((r) => [...r, 'out'])];
  const x0 = 118;
  const w = 196;
  const rowH = 19;
  const top = 30;
  const bars = rows.map(([name, value, kind], i) => {
    const y = top + i * rowH + (kind === 'out' ? 22 : 0);
    const len = Math.max(2, (value / 100) * w);
    const shown = value >= 99.9 ? value.toFixed(2) : value >= 99 ? value.toFixed(1) : String(Math.round(value));
    return `<text class="fig-label-sm" x="${x0 - 6}" y="${y + 11}" text-anchor="end">${name}</text>` +
      `<rect class="${kind === 'in' ? 'fill-orange' : 'fill-blue'} stroke-ink" stroke-width="1.5" x="${x0}" y="${y}" width="${len.toFixed(1)}" height="13" rx="3"/>` +
      `<text class="fig-label-sm" x="${(x0 + len + 5).toFixed(1)}" y="${y + 11}">${shown}%</text>`;
  }).join('');
  const secondHead = top + FACTS.donorOptIn.length * rowH + 16;
  return {
    type: 'svg', viewBox: '0 0 360 274', maxWidth: 440,
    content: `<text class="fig-label" x="${x0}" y="20">You must sign up to be a donor</text>` +
      `<text class="fig-label" x="${x0}" y="${secondHead}">You are a donor unless you sign out</text>${bars}`,
    alt: `A bar chart of the share of people counted as organ donors in eleven European countries around the year 2000. In the four countries where people must sign up, the bars are short: ${FACTS.donorOptIn.map(([n, v]) => `${n} ${Math.round(v)}%`).join(', ')}. In the seven countries where people are donors unless they sign out, the bars are nearly full: ${FACTS.donorOptOut.map(([n, v]) => `${n} ${v >= 99 ? 'over 99' : Math.round(v)}%`).join(', ')}.`,
    caption: 'Share of people counted as organ donors. Data: Johnson and Goldstein, 2003.',
  };
}

// Kwabena's flat: changes that make practising easier to start, changes that make gaming harder to start, and
// things that change the effort of neither.
export const ROOM_BUCKETS = ['Makes practising easier to start', 'Makes gaming harder to start', 'Changes the effort of neither'];
export const ROOM_ITEMS = [
  { text: 'The guitar stands next to the sofa instead of lying in its case under the bed', bucket: 0 },
  { text: 'The music book stays open on the stand at the next exercise', bucket: 0 },
  { text: 'The tuner stays clipped to the guitar', bucket: 0 },
  { text: 'The games console is unplugged and put in a cupboard after each use', bucket: 1 },
  { text: 'The controller lives in a drawer in another room', bucket: 1 },
  { text: 'He logs out of the game each night, so that starting needs a password', bucket: 1 },
  { text: 'A poster above the desk says "Practice makes perfect"', bucket: 2, why: 'A slogan changes how the room looks. Neither first step takes more or less effort because of it.' },
  { text: 'He promises himself to try harder', bucket: 2, why: 'A promise leaves both first steps exactly as easy or hard as before.' },
  { text: 'He reads about the lives of famous guitarists', bucket: 2, why: 'This may make him keener, but the guitar is still in its case under the bed.' },
];

// If-then plans with one fault each, and plans with none.
export const PLAN_FAULTS = {
  cue: { label: 'The cue is vague: there is no moment you could point to', fix: 'A cue has to be a moment that certainly comes and that you cannot miss, such as "when I hang up my coat".' },
  action: { label: 'The action is too big or too vague to start on', fix: 'The action has to be small and exact enough to begin at once, such as "play one scale".' },
  place: { label: 'The action cannot be done where the cue happens', fix: 'The cue and the action have to meet in the same place, with everything needed within reach.' },
  none: { label: 'Nothing: the cue is a clear moment and the action is small and possible there', fix: 'A clear moment, and a small action that can be done on the spot: this plan is sound.' },
};
export const PLANS = [
  { text: 'If I have some free time, then I will practise Spanish for ten minutes.', fault: 'cue' },
  { text: 'If I feel motivated, then I will tidy one shelf of my desk.', fault: 'cue' },
  { text: 'When I get round to it, I will read two pages.', fault: 'cue' },
  { text: 'When I put my cup down after breakfast, I will get fit.', fault: 'action' },
  { text: 'When I sit down at the piano after dinner, I will learn the whole piece.', fault: 'action' },
  { text: 'When I put my breakfast plate in the sink, I will sort out my entire flat.', fault: 'action' },
  { text: 'When I sit down on the morning train, I will practise the piano for five minutes.', fault: 'place' },
  { text: 'When I step into the shower, I will write three lines in my notebook.', fault: 'place' },
  { text: 'When I hang up my coat after work, I will play one scale on the piano in the hall.', fault: 'none' },
  { text: 'When I pour my glass of water at breakfast, I will read one page of the book on the table.', fault: 'none' },
];

// Four plans for one evening, from the easiest to start on to the hardest: first the friction grows, then the action.
export const EVENING_PLANS = [
  'Sketchbook open on the table, with a pencil beside it: sit down and draw one small thing',
  'Sketchbook in the table drawer: take it out, find a pencil, then draw one small thing',
  'Sketchbook in a box on top of the wardrobe: fetch a chair, lift the box down, find a pencil, then draw one small thing',
  'Sketchbook in a box on top of the wardrobe: fetch a chair, lift the box down, find a pencil, then draw for an hour',
];

/* ------------------------------------------------------------------------ small diagrams */

const box = (x, y, w, hgt, cls, lines) => `<rect class="${cls} stroke-ink" stroke-width="2.5" x="${x}" y="${y}" width="${w}" height="${hgt}" rx="10"/>` +
  lines.map((t, i) => `<text class="fig-label" x="${x + w / 2}" y="${y + hgt / 2 + 5 + (i - (lines.length - 1) / 2) * 16}" text-anchor="middle">${t}</text>`).join('');
const arrow = (d) => `<path class="fill-none stroke-ink" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

/** Lesson 1: the loop of putting off. A diagram, not a measurement. */
export const MOOD_LOOP = {
  type: 'svg', viewBox: '0 0 360 262', maxWidth: 420,
  content:
    box(110, 6, 140, 50, 'fill-surface', ['the task', 'comes to mind']) +
    box(214, 88, 138, 50, 'fill-orange-soft', ['an unpleasant', 'feeling']) +
    box(110, 170, 140, 50, 'fill-surface', ['do something', 'else']) +
    box(8, 88, 138, 50, 'fill-green-soft', ['relief,', 'at once']) +
    arrow('M254 32 Q292 40 290 84 M290 84 l-8 -8 M290 84 l6 -10') +
    arrow('M290 142 Q290 186 254 196 M254 196 l9 -9 M254 196 l11 4') +
    arrow('M106 196 Q70 186 70 142 M70 142 l-6 11 M70 142 l8 9') +
    arrow('M70 84 Q70 40 106 32 M106 32 l-11 -2 M106 32 l-8 9') +
    '<text class="fig-label-sm" x="180" y="240" text-anchor="middle">Later: the task is still there, with less time left.</text>' +
    '<text class="fig-label-sm" x="180" y="256" text-anchor="middle">The relief has taught the delay.</text>',
  alt: 'A diagram of a loop with four boxes joined by arrows: the task comes to mind, an unpleasant feeling, do something else, relief at once, and back to the task coming to mind. Underneath: later the task is still there, with less time left, and the relief has taught the delay.',
};

/** Lesson 3: cue, action, reward, and the repetition that ties them together. A diagram. */
export const HABIT_LOOP = {
  type: 'svg', viewBox: '0 0 360 170', maxWidth: 440,
  content:
    box(8, 40, 96, 56, 'fill-orange-soft', ['cue', 'kettle on']) +
    box(132, 40, 96, 56, 'fill-blue-soft', ['action', 'stretch']) +
    box(256, 40, 96, 56, 'fill-green-soft', ['reward', 'feels good']) +
    arrow('M106 68 H128 M128 68 l-8 -6 M128 68 l-8 6') +
    arrow('M230 68 H252 M252 68 l-8 -6 M252 68 l-8 6') +
    arrow('M304 100 Q304 140 180 140 Q56 140 56 102 M56 102 l-6 10 M56 102 l7 9') +
    '<text class="fig-label-sm" x="180" y="158" text-anchor="middle">repeated in the same setting</text>' +
    '<text class="fig-label-sm" x="180" y="24" text-anchor="middle">After many repetitions the cue starts the action by itself.</text>',
  alt: 'A diagram with three boxes in a row joined by arrows: cue (kettle on), action (stretch), reward (feels good). A long arrow leads from the reward back to the cue, labelled "repeated in the same setting". A line above says that after many repetitions the cue starts the action by itself.',
};
