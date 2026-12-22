// Habits and Motivation · lessons 5 to 8 (built-to-hook, after-a-slip, willpower, goals-and-plans)
// The facts, the study table, the figures and the question pools of these four lessons in one place.
//
// Every study a lesson names has a row in STUDIES with its authors, year, source, sample, finding and
// replication status. tests/habits-keeping.test.mjs keeps a second, separately typed table of the key numbers
// and checks that the two agree, and that no lesson names a study that is missing here.
//
// How each row was checked (December 2026):
//   [P]  against the paper itself (full text, or the published abstract where that is all a row needs)
//   [R]  against a reliable summary: the journal's or the authors' own page, an official body's page,
//        or a later paper that quotes it
// Details that could not be confirmed are listed under `leftOut` and are not in the lessons.
//
// General education about how motivation and habits work in most people. Nothing here scores, labels or
// diagnoses the learner, and no question asks for the learner's own data.

/* ------------------------------------------------------------------------------ care */

// The plain lines that go wherever a lesson touches gambling, smoking, alcohol or eating problems (docs/HEALTH.md).
export const DEPENDENCE = 'Dependence on gambling, nicotine, alcohol or other drugs is a health condition, not a habit problem to be fixed from a lesson. Effective help exists, and a doctor is the place to start.';
export const EATING = 'Lasting distress around food or eating is a health matter with effective help, and a doctor is the place to start.';
// A clause that points back to the care note on the first step of the course (lesson 1 carries it word for word).
export const CARE_CLAUSE = 'If harsh self-criticism or low mood is there most days, that is what the note at the start of this course is about: a doctor or mental health professional is the right person to talk to.';

/* --------------------------------------------------------------------------- studies */

export const STUDIES = {
  /* ---- lesson 5, built-to-hook ---- */
  ferster1957: {
    authors: 'Charles Ferster and B. F. Skinner', cite: 'Ferster and Skinner, 1957', year: 1957,
    source: 'Schedules of Reinforcement. New York: Appleton-Century-Crofts.',
    sample: 'Laboratory animals, mostly pigeons pecking a key for grain, each recorded over very many sessions.',
    finding: 'When a reward comes after a number of responses that keeps changing (a variable-ratio schedule), animals respond fast and steadily and keep responding for a long time after the rewards stop. Behaviour rewarded every time stops much sooner.',
    status: 'A foundation of the study of learning, repeated in many species and laboratories. How far it explains what people do with a phone is an argument by likeness, not a measured result.',
    checked: '[R] standard textbook accounts, and the fact table of this site\'s psychology course (conditioning lesson)',
    leftOut: 'Numbers of pecks or sessions: not checked against the book, so not stated.',
  },
  schaffner2025: {
    authors: 'Brennan Schaffner, Yaretzi Ulloa, Riya Sahni, Jiatong Li, Ava Kim Cohen, Natasha Messier, Lan Gao and Marshini Chetty', cite: 'Schaffner and colleagues, 2025', year: 2025,
    source: 'An experimental study of Netflix use and the effects of autoplay on watching behaviors. Proceedings of the ACM on Human-Computer Interaction (CSCW), 2025; arXiv 2412.16040.',
    sample: '76 users of one video service in the United States, 38 assigned at random to switch autoplay off and 38 to leave it on, for 10 to 17 days.',
    finding: 'With autoplay off people watched about 21 minutes a day less than the group that left it on, and their viewing sessions were about 18 minutes shorter. Both groups watched more than before the study: the 21 minutes is the difference between them.',
    status: 'One small experiment with volunteers on one service. Not yet repeated by another group.',
    checked: '[P] arXiv full text: group sizes, random assignment, length, 21.0 minutes a day, 17.6 minutes a session',
  },
  orben2019: {
    authors: 'Amy Orben and Andrew Przybylski', cite: 'Orben and Przybylski, 2019', year: 2019,
    source: 'The association between adolescent well-being and digital technology use. Nature Human Behaviour 3, 173-182.',
    sample: 'Three large surveys of teenagers in the United Kingdom and the United States, 355,358 young people in all.',
    finding: 'More use of digital technology went with slightly lower well-being. Technology use explained at most 0.4 per cent of the differences in well-being between teenagers. In one of the three surveys, being bullied had a link about four times as strong.',
    status: 'Surveys, so they show what goes together and not what causes what. The analysis has been repeated on other data sets, and researchers still disagree about how to read a link this small.',
    checked: '[P] published abstract and results: total sample, 0.4 per cent, comparison with bullying (4.3 times in one data set)',
  },
  allcott2020: {
    authors: 'Hunt Allcott, Luca Braghieri, Sarah Eichmeyer and Matthew Gentzkow', cite: 'Allcott and colleagues, 2020', year: 2020,
    source: 'The welfare effects of social media. American Economic Review 110(3), 629-676.',
    sample: '2,743 Facebook users in the United States, recruited in 2018. The 1,661 who were willing to deactivate for 102 dollars were split at random: 580 were paid to stay off for four weeks and 1,081 were not.',
    finding: 'Leaving freed about an hour a day, which went mostly to offline activities, including time with family and friends. People who left knew less about the news, held less polarised political views and reported slightly higher well-being: a small improvement. They also used the platform less afterwards.',
    status: 'A large randomised experiment. Volunteers who would accept the payment, one platform, one country, four weeks, and well-being reported by people who knew which group they were in.',
    checked: '[P] full text: recruitment and impact sample, group sizes (580 and 1,081), payment, 60 minutes a day, effects of 0.09 standard deviations on a well-being index',
  },
  allcott2022: {
    authors: 'Hunt Allcott, Matthew Gentzkow and Lena Song', cite: 'Allcott, Gentzkow and Song, 2022', year: 2022,
    source: 'Digital addiction. American Economic Review 112(7), 2424-2463.',
    sample: 'About 2,000 adults in the United States with Android phones, followed for 12 weeks. Some, chosen at random, were given a tool for setting daily time limits on apps. A limit that had been reached could be put off, for most people only after a wait of up to 20 minutes that was set by chance, and for some not at all.',
    finding: 'People given the limit tool used the six apps studied about 22 minutes a day less (16 in every hundred minutes). About 8 in 10 set limits and kept using them.',
    status: 'A large randomised experiment with volunteers in one country, on phones of one kind. Not yet repeated at this scale.',
    checked: '[P] full text: 1,938 completed, 22 minutes (16 per cent), 78 per cent set binding limits, the delay before a limit could be put off',
    leftOut: 'Greyscale screens are not in this study. Figures for greyscale from other studies conflicted, so greyscale is not in the lesson.',
  },
  fitz2019: {
    authors: 'Nicholas Fitz, Kostadin Kushlev, Ranjan Jagannathan, Terrel Lewis, Devang Paliwal and Dan Ariely', cite: 'Fitz and colleagues, 2019', year: 2019,
    source: 'Batching smartphone notifications can improve well-being. Computers in Human Behavior 101, 84-94.',
    sample: '237 smartphone owners in India, for two weeks, assigned at random to notifications as usual, in batches three times a day, in batches every hour, or none at all.',
    finding: 'People who got their notifications three times a day reported feeling more attentive, more productive, more in control and less stressed than people who got them as usual. Hourly batches made no difference. Switching notifications off altogether brought more anxiety about missing something.',
    status: 'One two-week experiment, with feelings reported by the participants themselves. Not yet repeated by another group.',
    checked: '[P] full text: sample, four groups, daily measures',
  },
  /* ---- lesson 6, after-a-slip ---- */
  lally2010: {
    authors: 'Phillippa Lally, Cornelia van Jaarsveld, Henry Potts and Jane Wardle', cite: 'Lally and colleagues, 2010', year: 2010,
    source: 'How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology 40(6), 998-1009.',
    sample: '96 volunteers in London, each of whom chose one small daily action and reported on it every day for 12 weeks.',
    finding: 'The action became more automatic quickly at first and then levelled off. The modelled time to level off had a median of 66 days and ranged from 18 to 254. Missing one opportunity made no measurable difference to how the habit built up.',
    status: 'One study with volunteers and self-report. Its main pattern is widely accepted, and the exact number of days should not be read as a rule.',
    checked: '[R] published abstract, and the fact tables of this site\'s fitness course and of lessons 1 to 4 of this course',
  },
  herman1975: {
    authors: 'Peter Herman and Deborah Mack', cite: 'Herman and Mack, 1975', year: 1975,
    source: 'Restrained and unrestrained eating. Journal of Personality 43(4), 647-660.',
    sample: 'Female university students, sorted by a questionnaire into those who were restricting what they ate and those who were not.',
    finding: 'Each student drank no milkshake, one or two, and then took part in an ice-cream "taste test". Students who were not restricting ate less ice cream after a milkshake. Students who were restricting ate more ice cream after a milkshake than after none.',
    status: 'Found again in later laboratory studies with students, though not in every group tested. Small samples. Not found in daily life (Tomiyama and colleagues 2009).',
    checked: '[P] published abstract; [R] Polivy and Herman\'s own later accounts',
    leftOut: 'The number of students (45 in secondary sources) and the grams eaten: not confirmed from the paper, so not stated.',
  },
  tomiyama2009: {
    authors: 'Janet Tomiyama, Ashley Moskovich, Kate Byrne Haltom, Tiffany Ju and Traci Mann', cite: 'Tomiyama and colleagues, 2009', year: 2009,
    source: 'Consumption after a diet violation: disinhibition or compensation? Psychological Science 20(10), 1275-1281.',
    sample: 'Two studies: 127 people who reported every hour for two days, and 89 people who recorded what they ate for eight days, 50 of whom drank a milkshake on day 7.',
    finding: 'In daily life, people who were restricting what they ate did not eat more after breaking their rule, in either study.',
    status: 'Two studies from one research group, based on what people recorded about themselves.',
    checked: '[P] published abstract: samples, design, direction of the result',
  },
  marlatt1985: {
    authors: 'Alan Marlatt and Judith Gordon', cite: 'Marlatt and Gordon, 1985', year: 1985,
    source: 'Relapse Prevention: Maintenance Strategies in the Treatment of Addictive Behaviors. New York: Guilford Press.',
    sample: 'A model built from interviews with people who had returned to drinking, smoking or other drug use after stopping. Not one experiment.',
    finding: 'The abstinence violation effect: after one lapse, a person with an all-or-nothing rule who explains the lapse by a fixed fault in themselves feels guilt and loss of control, and a full relapse becomes more likely.',
    status: 'An influential model. Later studies support parts of it and not others: see Curry, Marlatt and Gordon 1987 and Kirchner, Shiffman and Wileyto 2012.',
    checked: '[R] the authors\' later summaries, and the two studies below',
  },
  curry1987: {
    authors: 'Susan Curry, Alan Marlatt and Judith Gordon', cite: 'Curry, Marlatt and Gordon, 1987', year: 1987,
    source: 'Abstinence violation effect: validation of an attributional construct with smoking cessation. Journal of Consulting and Clinical Psychology 55(2), 145-149.',
    sample: 'People who had smoked at least once after joining programmes to stop smoking.',
    finding: 'Those who went on to relapse had explained their first slip by causes that were inside themselves, lasting and affecting everything, more than those who got back to not smoking.',
    status: 'One study. It compares explanations after the event and cannot show that the explanation caused the relapse.',
    checked: '[P] published abstract',
    leftOut: 'Group sizes: not confirmed.',
  },
  kirchner2012: {
    authors: 'Thomas Kirchner, Saul Shiffman and Paul Wileyto', cite: 'Kirchner, Shiffman and Wileyto, 2012', year: 2012,
    source: 'Relapse dynamics during smoking cessation: recurrent abstinence violation effects and lapse-relapse progression. Journal of Abnormal Psychology 121(1), 187-197.',
    sample: '203 smokers trying to stop, who recorded 1,001 lapses on hand-held devices close to the moment each one happened.',
    finding: 'Reactions to the first lapse (self-blame, confidence, guilt) did not predict relapse. Across later lapses, falling confidence in being able to stay stopped predicted a quicker next lapse. Blaming oneself more for a lapse went with a slightly slower next lapse. Guilt had no simple effect: it went with quicker lapsing among people on nicotine patches and slower lapsing among people on placebo patches.',
    status: 'The best data on the question so far, from one research group. It narrows Marlatt and Gordon\'s model to its confidence part.',
    checked: '[P] published abstract (PubMed): 203 smokers, 1,001 lapses, hazard ratios for confidence, self-blame and guilt',
  },
  wohl2010: {
    authors: 'Michael Wohl, Timothy Pychyl and Shannon Bennett', cite: 'Wohl, Pychyl and Bennett, 2010', year: 2010,
    source: 'I forgive myself, now I can study: how self-forgiveness for procrastinating can reduce future procrastination. Personality and Individual Differences 48(7), 803-808.',
    sample: '134 first-year university students in Canada, of whom 119 gave complete answers before two exams.',
    finding: 'Students who forgave themselves for putting off study before the first exam put off less before the second. The link showed among students who had procrastinated a lot the first time.',
    status: 'One survey study at one university: it shows what went together, not what caused what. Not a large replication.',
    checked: '[P] published abstract and method',
  },
  adams2007: {
    authors: 'Claire Adams and Mark Leary', cite: 'Adams and Leary, 2007', year: 2007,
    source: 'Promoting self-compassionate attitudes toward eating among restrictive and guilty eaters. Journal of Social and Clinical Psychology 26(10), 1120-1144.',
    sample: '84 female university students in the United States.',
    finding: 'After eating a doughnut as part of the study, students who were restricting what they ate went on to eat more in a later "taste test", unless the experimenter had first said a few kind sentences about everyone eating such food sometimes. With that message the extra eating disappeared.',
    status: 'One small experiment with students. Not a large replication.',
    checked: '[P] full text: sample and design',
  },
  breines2012: {
    authors: 'Juliana Breines and Serena Chen', cite: 'Breines and Chen, 2012', year: 2012,
    source: 'Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin 38(9), 1133-1143.',
    sample: 'Four experiments with students at one university in the United States. In the third, 86 students were analysed in three groups of 29, 27 and 30.',
    finding: 'After a hard vocabulary test (average 4 right out of 10), students who read a kind message about the result studied for the next test for about 5 minutes, against about 4 minutes after a message praising their ability and about 3 and a half minutes after no message. The kind message is quoted in the lesson word for word.',
    status: 'Small experiments from one laboratory, measuring minutes of study on one occasion. Not a large replication.',
    checked: '[P] full text of experiment 3: 306.5, 229.9 and 203.2 seconds',
  },
  /* ---- lesson 7, willpower ---- */
  mischel1972: {
    authors: 'Walter Mischel, Ebbe Ebbesen and Antonette Raskoff Zeiss', cite: 'Mischel, Ebbesen and Zeiss, 1972', year: 1972,
    source: 'Cognitive and attentional mechanisms in delay of gratification. Journal of Personality and Social Psychology 21(2), 204-218.',
    sample: 'Children aged about three to five at Stanford University\'s Bing Nursery School, in small groups per experiment.',
    finding: 'Children waited much longer for the larger treat when the treats were out of sight or when they had something else to think about, and gave up quickly when they looked at the treats or thought about them. Children who waited covered their eyes, rested their heads on their arms, sang, talked to themselves and made up games.',
    status: 'The effect of attention on waiting was found across several of the group\'s experiments around 1970. Small groups of children from one nursery school.',
    checked: '[P] published abstracts of the 1970 and 1972 papers; [R] Mischel\'s own later accounts for the list of what children did',
    leftOut: 'Minutes waited in each condition: not confirmed, so not stated.',
  },
  shoda1990: {
    authors: 'Yuichi Shoda, Walter Mischel and Philip Peake', cite: 'Shoda, Mischel and Peake, 1990', year: 1990,
    source: 'Predicting adolescent cognitive and self-regulatory competencies from preschool delay of gratification. Developmental Psychology 26(6), 978-986.',
    sample: 'Fewer than 100 of the children first tested at the Bing Nursery School, most of them children of university families, followed up as teenagers.',
    finding: 'Children who had waited longer at about four had higher test scores as teenagers and were rated by their parents as more capable.',
    status: 'A small follow-up of one unusual group. A much larger study in 2018 found a link about half as strong (Watts, Duncan and Quan 2018).',
    checked: '[P] published abstract; [R] Watts, Duncan and Quan 2018 for the sample sizes (35 to 89 children, depending on the measure)',
  },
  watts2018: {
    authors: 'Tyler Watts, Greg Duncan and Haonan Quan', cite: 'Watts, Duncan and Quan, 2018', year: 2018,
    source: 'Revisiting the marshmallow test: a conceptual replication investigating links between early delay of gratification and later outcomes. Psychological Science 29(7), 1159-1177.',
    sample: '918 children from a long-running study of families of many backgrounds in the United States, tested at four and a half with a wait of up to 7 minutes, and again at 15.',
    finding: 'The link between waiting and later achievement was about half as strong as in the original, and shrank by about two thirds once family background, early ability and the home were taken into account.',
    status: 'A large replication with a shorter wait. Some researchers argue that its adjustments remove too much, so the size of what remains is still debated.',
    checked: '[P] full text: sample, 7 minutes, half the size, two thirds reduction',
  },
  kidd2013: {
    authors: 'Celeste Kidd, Holly Palmeri and Richard Aslin', cite: 'Kidd, Palmeri and Aslin, 2013', year: 2013,
    source: 'Rational snacking: young children\'s decision-making on the marshmallow task is moderated by beliefs about environmental reliability. Cognition 126(1), 109-114.',
    sample: '28 children aged about four and a half in the United States, 14 in each group.',
    finding: 'After an adult had kept a promise, children waited 12 minutes on average and 9 of 14 waited the full 15 minutes. After an adult had broken a promise, they waited 3 minutes on average and 1 of 14 waited the full time.',
    status: 'One small experiment with a very large difference. Later studies of trust and waiting point the same way.',
    checked: '[P] full text: 12 minutes 2 seconds against 3 minutes 2 seconds; 9 of 14 against 1 of 14',
  },
  baumeister1998: {
    authors: 'Roy Baumeister, Ellen Bratslavsky, Mark Muraven and Dianne Tice', cite: 'Baumeister and colleagues, 1998', year: 1998,
    source: 'Ego depletion: is the active self a limited resource? Journal of Personality and Social Psychology 74(5), 1252-1265.',
    sample: 'Four experiments with university students in the United States. The first had 67 students.',
    finding: 'Hungry students who had to eat radishes while leaving chocolate untouched gave up on an unsolvable puzzle after about 8 minutes. Students allowed the chocolate lasted about 19 minutes, and students who saw no food about 21.',
    status: 'The starting point of hundreds of studies. Two large registered replications of the idea found an effect close to zero (Hagger and colleagues 2016; Vohs and colleagues 2021), and a third found a very small one (Dang and colleagues 2021).',
    checked: '[P] full text of experiment 1: 8.35, 18.90 and 20.86 minutes',
  },
  hagger2016: {
    authors: 'Martin Hagger, Nikos Chatzisarantis and 62 others', cite: 'Hagger and colleagues, 2016', year: 2016,
    source: 'A multilab preregistered replication of the ego-depletion effect. Perspectives on Psychological Science 11(4), 546-573.',
    sample: '23 laboratories in several countries, 2,141 people, one agreed method registered in advance.',
    finding: 'The effect of a first act of self-control on a second was close to zero (d = 0.04).',
    status: 'A registered replication. Critics said the task chosen was a poor test, which led to the 2021 study.',
    checked: '[P] published abstract; agrees with the fact table of this site\'s psychology course',
  },
  vohs2021: {
    authors: 'Kathleen Vohs, Brandon Schmeichel and many others', cite: 'Vohs and colleagues, 2021', year: 2021,
    source: 'A multisite preregistered paradigmatic test of the ego-depletion effect. Psychological Science 32(10), 1566-1581.',
    sample: '36 laboratories, 3,531 people, two tasks chosen by supporters of the idea, registered in advance.',
    finding: 'A very small effect (d = 0.06), too small to tell apart from none.',
    status: 'A registered replication led by researchers who had expected the effect to appear.',
    checked: '[P] published abstract',
  },
  dang2021: {
    authors: 'Junhua Dang and many others', cite: 'Dang and colleagues, 2021', year: 2021,
    source: 'A multilab replication of the ego depletion effect. Social Psychological and Personality Science 12(1), 14-24.',
    sample: '12 laboratories in several countries, 1,775 people, one method registered in advance.',
    finding: 'A very small effect, but one that could be told apart from zero (d = 0.10).',
    status: 'A registered replication with a different task from the 2016 study.',
    checked: '[R] published abstract as quoted by the authors\' universities: laboratories, people, d = 0.10',
  },
  vadillo2016: {
    authors: 'Miguel Vadillo, Natalie Gold and Magda Osman', cite: 'Vadillo, Gold and Osman, 2016', year: 2016,
    source: 'The bitter truth about sugar and willpower: the limited evidential value of the glucose model of ego depletion. Psychological Science 27(9), 1207-1214.',
    sample: 'A re-examination of the published studies behind the claim, first made in 2007, that a sugary drink restores self-control.',
    finding: 'Taken together, the published studies give too little evidence to support the claim.',
    status: 'A re-analysis. Direct attempts to repeat the sugar findings have also failed.',
    checked: '[P] published abstract',
  },
  hofmann2012: {
    authors: 'Wilhelm Hofmann, Roy Baumeister, Georg Förster and Kathleen Vohs', cite: 'Hofmann and colleagues, 2012', year: 2012,
    source: 'Everyday temptations: an experience sampling study of desire, conflict, and self-control. Journal of Personality and Social Psychology 102(6), 1318-1335.',
    sample: '205 adults in and around one German city, about three quarters of them students, who carried a beeper for a week and reported on 7,827 desires.',
    finding: 'People who scored high on a self-control questionnaire reported weaker desires, less conflict between desires and goals, and less resisting. They did not report fewer desires overall.',
    status: 'One study, based on what people reported about themselves. Later studies of habits and self-control point the same way (Galla and Duckworth 2015).',
    checked: '[P] full text: sample, number of reports, results for trait self-control',
  },
  galla2015: {
    authors: 'Brian Galla and Angela Duckworth', cite: 'Galla and Duckworth, 2015', year: 2015,
    source: 'More than resisting temptation: beneficial habits mediate the relationship between self-control and positive life outcomes. Journal of Personality and Social Psychology 109(3), 508-525.',
    sample: 'Six studies with 2,274 people in all, most of them school and university students in the United States.',
    finding: 'People who scored high on self-control had stronger habits for things like studying and sleep, and those habits accounted for much of their better results.',
    status: 'Several studies from one research group, mostly surveys, so they show what goes together.',
    checked: '[P] published abstract',
  },
  duckworth2016: {
    authors: 'Angela Duckworth, Tamar Szabó Gendler and James Gross', cite: 'Duckworth, Gendler and Gross, 2016', year: 2016,
    source: 'Situational strategies for self-control. Perspectives on Psychological Science 11(1), 35-55.',
    sample: 'A review and a model (no new participants).',
    finding: 'Self-control strategies can be put in the order in which they act as an impulse grows: choosing the situation, changing the situation, directing attention, changing how one thinks about it, and resisting. Strategies that act earlier tend to work better.',
    status: 'A framework that organises earlier findings. The claim that earlier is easier has some direct support, mostly from studies of students.',
    checked: '[P] published abstract and the model\'s five stages',
  },
  /* ---- lesson 8, goals-and-plans ---- */
  buehler1994: {
    authors: 'Roger Buehler, Dale Griffin and Michael Ross', cite: 'Buehler, Griffin and Ross, 1994', year: 1994,
    source: 'Exploring the "planning fallacy": why people underestimate their task completion times. Journal of Personality and Social Psychology 67(3), 366-381.',
    sample: 'Five studies with university students in Canada. Study 1: 37 students finishing a thesis. Study 4: 123 students with a computer assignment.',
    finding: 'Study 1: students predicted 34 days on average and took 56. Their best-case guess was 27 days and their worst-case guess 49. Only 11 of the 37 finished by the date they had predicted. Study 4: students who first recalled how long similar work had taken before, and said how that applied this time, predicted 7 days and took 7. The group given no such instruction (41 students) predicted five and a half and took nearly 7; 40 students were in the first group.',
    status: 'The planning fallacy has been found again many times, for many kinds of task. The outside-view remedy rests on fewer studies.',
    checked: '[P] full text: 33.9, 55.5, 27.4 and 48.6 days; 29.7 per cent; study 4: 5.5 against 6.8 days, 7.0 against 7.0',
  },
  locke2002: {
    authors: 'Edwin Locke and Gary Latham', cite: 'Locke and Latham, 2002', year: 2002,
    source: 'Building a practically useful theory of goal setting and task motivation: a 35-year odyssey. American Psychologist 57(9), 705-717.',
    sample: 'A summary of 35 years of studies: more than 100 different tasks and more than 40,000 people in at least eight countries, in laboratories and workplaces.',
    finding: 'Specific, difficult goals led to better performance than easy goals or "do your best". The effect needs the person to be committed to the goal and to get feedback, and it is weaker or reversed on new, complex tasks. A goal assigned by someone else worked as well as one the person helped to set, as long as a reason was given; a goal assigned curtly, with no reason, worked less well.',
    status: 'One of the most repeated findings in work psychology. Mostly short tasks with a clear measure of output.',
    checked: '[P] full text: numbers of tasks, people and countries; conditions and limits',
  },
  oettingen2002: {
    authors: 'Gabriele Oettingen and Doris Mayer', cite: 'Oettingen and Mayer, 2002', year: 2002,
    source: 'The motivating function of thinking about the future: expectations versus fantasies. Journal of Personality and Social Psychology 83(5), 1198-1212.',
    sample: 'Four studies. Study 1: 83 male students about to graduate from one German university, of whom 40 could be reached two years later.',
    finding: 'The more often a student had daydreamed happily about landing a job, the fewer applications he had sent two years later, the fewer offers he had had and the less he earned. Students who had judged a job to be likely had more offers and earned more.',
    status: 'Small survey studies from one research group. The same pattern appeared in the paper\'s other three studies, on other goals.',
    checked: '[P] full text of study 1: 83 students, 40 reached, direction of each link',
  },
  wang2021: {
    authors: 'Guoxia Wang, Yi Wang and Xiaosong Gai', cite: 'Wang, Wang and Gai, 2021', year: 2021,
    source: 'A meta-analysis of the effects of mental contrasting with implementation intentions on goal attainment. Frontiers in Psychology 12, 565202.',
    sample: 'A pooled analysis of 21 studies with 15,907 people.',
    finding: 'Mental contrasting followed by an if-then plan helped people reach goals by a small to medium amount on average.',
    status: 'The pooled studies show signs of publication bias, and much of the research comes from the group that devised the method.',
    checked: '[P] published abstract: 21 studies, 15,907 participants, g = 0.336',
  },
  ryan2000: {
    authors: 'Richard Ryan and Edward Deci', cite: 'Ryan and Deci, 2000', year: 2000,
    source: 'Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist 55(1), 68-78.',
    sample: 'A statement of a theory, summarising three decades of earlier studies.',
    finding: 'Motivation lasts longer when an activity meets three needs: autonomy (it is one\'s own choice), competence (one is getting better at it) and relatedness (it connects one with other people).',
    status: 'A widely used theory with many supporting studies, most of them surveys. Reviews find the pattern fairly consistently, for example for exercise.',
    checked: '[P] published abstract; [R] review of 66 exercise studies (Teixeira and colleagues 2012)',
  },
  teixeira2012: {
    authors: 'Pedro Teixeira, Eliana Carraça, David Markland, Marlene Silva and Richard Ryan', cite: 'Teixeira and colleagues, 2012', year: 2012,
    source: 'Exercise, physical activity, and self-determination theory: a systematic review. International Journal of Behavioral Nutrition and Physical Activity 9, 78.',
    sample: 'A review of 66 studies of exercise and physical activity.',
    finding: 'People who exercised because they valued or enjoyed it kept it up more than people who did it under pressure. Feeling competent at it also went with keeping it up.',
    status: 'A systematic review. Most of the studies it covers are surveys, so they show what goes together.',
    checked: '[P] published abstract: 66 studies, direction of the findings, mostly non-experimental',
  },
  lepper1973: {
    authors: 'Mark Lepper, David Greene and Richard Nisbett', cite: 'Lepper, Greene and Nisbett, 1973', year: 1973,
    source: 'Undermining children\'s intrinsic interest with extrinsic reward: a test of the "overjustification" hypothesis. Journal of Personality and Social Psychology 28(1), 129-137.',
    sample: '51 nursery-school children in the United States who already liked drawing.',
    finding: 'Children who had been promised a reward for drawing later chose to draw about half as much in free play as children who had got no reward or a surprise one.',
    status: 'Repeated many times with mixed results. A pooled analysis of 128 studies (Deci, Koestner and Ryan 1999) supports it, and how much it matters outside the laboratory is still debated.',
    checked: '[R] the fact table of this site\'s psychology course; published abstract',
  },
  harkin2016: {
    authors: 'Benjamin Harkin, Thomas Webb and six others', cite: 'Harkin and colleagues, 2016', year: 2016,
    source: 'Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. Psychological Bulletin 142(2), 198-229.',
    sample: 'A pooled analysis of 138 experiments with 19,951 people.',
    finding: 'Prompting people to keep track of their progress helped them reach goals by a small to medium amount. The help was larger when progress was written down or reported to someone.',
    status: 'A large pooled analysis of experiments, many of them about health goals and lasting weeks or months.',
    checked: '[P] published abstract: 138 studies, N = 19,951, d = 0.40',
  },
};

/** "Orben and Przybylski, 2019": how a lesson names a study. Throws on an unknown key, so a typo cannot ship. */
export function cite(id) {
  const row = STUDIES[id];
  if (!row) throw new Error(`helpers-keeping: no study "${id}"`);
  return row.cite;
}

/* ------------------------------------------------------------------- facts and figures */

// The numbers the lessons state. Each comes from the row of STUDIES named in the comment.
export const FACTS = {
  autoplay: { people: 76, perGroup: 38, minutesLess: 21, sessionShorter: 18, daysMin: 10, daysMax: 17 },   // schaffner2025
  orben: { people: 355358, surveys: 3, percentMost: 0.4, bullyingTimes: 4 },                               // orben2019
  facebook: { recruited: 2743, assigned: 1661, paid: 580, notPaid: 1081, payment: 102, weeks: 4, minutesFreed: 60 }, // allcott2020
  limits: { peopleAbout: 2000, weeks: 12, minutesLess: 22, inHundred: 16, keptInTen: 8 },                  // allcott2022
  batching: { people: 237, weeks: 2, timesADay: 3 },                                                       // fitz2019
  lally: { people: 96, median: 66, shortest: 18, longest: 254 },                                           // lally2010
  kirchner: { smokers: 203, lapses: 1001 },                                                                // kirchner2012
  wohl: { analysed: 119 },                                                                                 // wohl2010
  adams: { people: 84 },                                                                                   // adams2007
  breines: { analysed: 86, right: 4, outOf: 10, kindMinutes: 5, praiseMinutes: 4, noneSeconds: 203 },      // breines2012
  kidd: { children: 28, perGroup: 14, maxWait: 15, keptMinutes: 12, brokenMinutes: 3, keptFull: 9, brokenFull: 1 },   // kidd2013
  watts: { children: 918, maxWait: 7, laterAge: 15 },                                                      // watts2018
  radish: { students: 67, radish: 8, chocolate: 19, noFood: 21 },                                          // baumeister1998
  hagger: { labs: 23, people: 2141 },                                                                      // hagger2016
  vohs: { labs: 36, people: 3531 },                                                                        // vohs2021
  dang: { labs: 12, people: 1775 },                                                                        // dang2021
  hofmann: { adults: 205, reports: 7827 },                                                                 // hofmann2012
  galla: { studies: 6, people: 2274 },                                                                     // galla2015
  thesis: { students: 37, predicted: 34, took: 56, best: 27, worst: 49, onTime: 11 },                      // buehler1994, study 1
  assignment: { students: 123, recallPredicted: 7, recallTook: 7 },                                        // buehler1994, study 4
  goals: { years: 35, tasks: 100, people: 40000, countries: 8 },                                           // locke2002
  jobs: { students: 83, reached: 40, yearsLater: 2 },                                                      // oettingen2002
  woop: { studies: 21, people: 15907 },                                                                    // wang2021
  motives: { studies: 66 },                                                                                // teixeira2012
  lepper: { children: 51 },                                                                                // lepper1973
  monitoring: { studies: 138, people: 19951 },                                                             // harkin2016
};

// Documented design history and official positions (lesson 5). Not studies: sources in the comments.
export const DESIGN = {
  // Aza Raskin designed infinite scroll in 2006 and has said since that he regrets what it led to (interviews
  // with the BBC, 2018, and others). Paraphrased only: the exact wording of his remarks was not confirmed.
  infiniteScrollYear: 2006,
  // US Federal Trade Commission staff report "Bringing Dark Patterns to Light", September 2022.
  darkPatternsReportYear: 2022,
  // European Commission press release IP/26/2854, 17 December 2026: TikTok fined 1.91 billion euros because its
  // addictive design breaches the Digital Services Act, naming infinite scroll and autoplay among the features.
  // The company has said that it will appeal before the EU courts, so the decision may still change.
  euDecisionYear: 2026,
};
// World Health Organization, ICD-11 (in force since 2022): 6C50 gambling disorder and 6C51 gaming disorder are
// "disorders due to addictive behaviours", with a pattern that is normally evident over at least 12 months. American Psychiatric Association, DSM-5 (2013) and DSM-5-TR (2022):
// gambling disorder is a diagnosis; internet gaming disorder is listed as a condition for further study.
// "Social media addiction" is in neither.
export const DIAGNOSES = { listed: ['gambling disorder', 'gaming disorder'], notListed: ['social media addiction'] };

const sep = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 355358 → "355,358" */
export const n = (v) => sep(v);

/* ------------------------------------------------------------- lesson 5: built-to-hook */

/** A diagram of the same evening with stopping cues and without them. */
export const STOPPING_FIGURE = {
  type: 'svg', viewBox: '0 0 360 168', maxWidth: 440,
  alt: 'Diagram. Top row, with stopping cues: three separate blocks marked "episode", with a gap after each one marked "carry on?". Bottom row, cues removed: one unbroken block running the whole width with three arrows along it and no gaps.',
  caption: 'A diagram: the same evening with its stopping cues, and with them taken out.',
  content:
    '<text class="fig-label" x="8" y="18">With stopping cues</text>' +
    [0, 1, 2].map((i) => {
      const x = 8 + i * 112;
      return `<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="${x}" y="28" width="72" height="38" rx="8"/>` +
        `<text class="fig-label-sm" x="${x + 36}" y="52" text-anchor="middle">episode</text>` +
        `<line class="stroke-orange" stroke-width="3" stroke-linecap="round" x1="${x + 90}" y1="26" x2="${x + 90}" y2="68"/>` +
        `<text class="fig-label-sm text-orange" x="${x + 90}" y="84" text-anchor="middle">carry on?</text>`;
    }).join('') +
    '<text class="fig-label" x="8" y="112">Cues removed</text>' +
    '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="8" y="122" width="344" height="38" rx="8"/>' +
    [0, 1, 2].map((i) => {
      const x = 50 + i * 110;
      return `<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M${x} 141 H${x + 50} M${x + 42} 134 L${x + 50} 141 L${x + 42} 148"/>`;
    }).join(''),
};

export const CUE_BUCKETS = ['Has a stopping cue', 'Stopping cue removed'];
export const CUE_ITEMS = [
  { text: 'A printed newspaper: after the last page there is nothing more', has: true },
  { text: 'A book chapter that ends, with half a blank page before the next', has: true },
  { text: 'A film that ends with credits, and then the screen goes quiet', has: true },
  { text: 'A playlist that stops after its last song', has: true },
  { text: 'Search results in pages, with a "next page" link to press', has: true },
  { text: 'A game that returns to its menu after every round', has: true },
  { text: 'A feed that loads more posts just before you reach the bottom', has: false },
  { text: 'A series whose next episode starts by itself after five seconds', has: false },
  { text: 'A video app that plays another clip the moment one ends', has: false },
  { text: 'A game that starts the next round by itself', has: false },
  { text: 'A music app that carries on with "similar songs" when the album ends', has: false },
  { text: 'A news page that adds another article under the one you just finished', has: false },
];

// What each design feature changes, in the words of lesson 3 (cue, reward) and lesson 4 (friction, default).
export const FEATURES = [
  { name: 'Infinite scroll', what: 'More loads as you near the bottom', does: 'Removes a stopping cue: there is no bottom to reach' },
  { name: 'Autoplay', what: 'The next video starts by itself', does: 'Makes carrying on the **default** (lesson 4): what happens if you do nothing' },
  { name: 'Notification or red badge', what: 'A sound, a banner, a red dot', does: 'A **cue** (lesson 3) sent from outside, when the product chooses' },
  { name: 'Streak', what: 'A count of days in a row, back to zero after one miss', does: 'Makes stopping cost something you have built up' },
  { name: 'Pull to refresh', what: 'Pull down for a fresh set of posts: most dull, now and then a good one', does: 'A reward that comes unpredictably (the next two screens)' },
];
// Each feature with a design change that would undo its effect.
export const FEATURE_PAIRS = [
  ['A streak: "47 days in a row", back to 0 after one missed day', 'Count all the days practised, and never go back to zero'],
  ['A red dot with a number appears on the app\'s icon', 'Show what is new only once the person has opened the app'],
  ['Autoplay: a five-second countdown, then the next video starts', 'Stay on a still screen until someone presses play'],
  ['Infinite scroll: more posts load as you near the end', 'Show 20 posts, then a "more" button to press'],
];

// The refresh model the learner runs: something worth seeing on about 1 pull in 10, at random.
export const REFRESH_SIM = {
  type: 'wait-sim', kind: 'first', p: 0.1, cap: 40, buttons: [1, 10],
  words: { tries: 'pulls', one: 'pull', run: 'Pull until something good', axis: 'pulls needed until something good turned up' },
  alt: 'A model of refreshing a feed. Each run pulls again and again until something good turns up, and a chart piles up how many pulls each run needed.',
};
export const REFRESH_RUNS = 20;

export const VR_YES = [
  'Selling from door to door: most people say no, and now and then one buys',
  'Scratch cards: most lose, and now and then one wins',
  'Looking through second-hand stalls: most have nothing for you, and now and then one has a real find',
  'Opening sealed packs of collectable cards, hoping for a rare one',
];
export const VR_NO = [
  { text: 'A drinks machine that gives one drink for every coin', why: 'That pays every time. Behaviour that is rewarded every time stops soon after the reward stops.' },
  { text: 'A wage paid on the last day of every month', why: 'That depends on the date and is fully predictable. No number of actions brings it sooner.' },
  { text: 'A coffee card: every tenth coffee is free', why: 'That is a fixed count. You always know how far away the reward is.' },
  { text: 'A bus that leaves every hour, on the hour', why: 'That runs by the clock and is fully predictable. Nothing you do changes when it comes.' },
  { text: 'A bonus paid for every 100 parcels packed', why: 'That is a fixed count. You always know how far away the reward is.' },
];

export const CLAIM_BUCKETS = ['These studies support it', 'Goes beyond them'];
export const CLAIMS = [
  { text: 'In large surveys, the link between screen use and teenagers\' well-being is very small on average', bucket: 0 },
  { text: 'Adults paid to leave one platform for four weeks reported slightly higher well-being', bucket: 0 },
  { text: 'In one survey, being bullied had a stronger link with teenagers\' well-being than screen use had', bucket: 0 },
  { text: 'Screens are the main cause of unhappiness in teenagers', bucket: 1, why: 'The surveys found a very small link, and a survey cannot show cause. Nothing here supports "the main cause".' },
  { text: 'Screen use has been shown to be harmless for everyone', bucket: 1, why: 'A small average does not tell you about every person: it can hide a larger effect for some. And the experiment did find a small improvement after leaving.' },
  { text: 'Leaving social media makes anyone much happier', bucket: 1, why: 'The improvement was small, over four weeks, in volunteers who were willing to be paid to leave.' },
];

export const USERS = ['Lin', 'Farid', 'Greta', 'Mateo', 'Asha'];
export const APPS = ['a video app', 'a social media app', 'a news app'];
export const CHANGES_GOOD = [
  { text: 'Set the app\'s notifications to arrive in three batches a day', how: 'It removes most of the cues' },
  { text: 'Set a daily time limit on the app that takes several steps to override', how: 'It puts effort between the cue and carrying on' },
  { text: 'Move the app off the first screen into a folder, so that opening it takes three taps', how: 'It adds friction to the first step' },
  { text: 'Switch off autoplay, so that each next video needs a tap', how: 'It puts a stopping cue back', only: 'a video app' },
];
export const CHANGES_BAD = [
  { text: 'Decide to have more self-control from tomorrow', why: 'That leaves the app exactly as it is, and puts the whole job on a decision made in the moment, when stopping is hardest.' },
  { text: 'Promise to stop as soon as it stops being fun', why: 'With the stopping cues removed, nothing marks that moment. The promise has no cue to fire on.' },
  { text: 'Feel bad about it after every long evening', why: 'Feeling bad afterwards adds nothing between tomorrow\'s cue and tomorrow\'s first tap.' },
  { text: 'Read more articles about how harmful screens are', why: 'Knowing about a risk adds no step between the cue and the action. And the evidence of harm is weaker than many such articles suggest.' },
  { text: 'Leave the app as it is and try to remember to check the clock', why: 'That relies on memory in the moment, with every cue and every missing stopping point still in place.' },
];

/* -------------------------------------------------------------- lesson 6: after-a-slip */

export const TOMAS_LOOP = {
  type: 'thought-loop',
  situation: 'Day 12. Tomás gets home late from a long shift and goes straight to bed. In the morning he remembers: no guitar yesterday.',
  ask: 'What does Tomás tell himself?',
  thoughts: [
    { id: 'person', text: '"I always give up. I am just not a disciplined person."',
      feeling: 'Ashamed and flat', level: 80,
      action: 'Keeps away from the guitar: seeing it brings the feeling back',
      next: 'Day 13 is missed too, and now the thought has more proof.' },
    { id: 'ruined', text: '"The streak is gone, so there is no point now."',
      feeling: 'Deflated', level: 60,
      action: 'Leaves it "until Monday, for a clean start"',
      next: 'Monday comes and goes. The rule was all or nothing, and now it is nothing.' },
    { id: 'cause', text: '"I had no plan for a late shift. Tonight is a normal evening."',
      feeling: 'A little annoyed, mostly fine', level: 20,
      action: 'Plays for ten minutes after dinner',
      next: 'Day 13 is done: one gap in thirteen days.' },
  ],
  alt: 'A loop for Tomás: the situation (a missed day of guitar), three things he might tell himself, and for the chosen one the feeling, what he does and what happens next.',
};

/** A diagram of a 21-day plan: `done` days done, one missed, the rest still to come. */
export function calendarFigure(done = 11, total = 21) {
  const cell = 44;
  const gap = 6;
  let out = '';
  for (let d = 1; d <= total; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = 8 + col * (cell + gap);
    const y = 8 + row * (cell + gap);
    const kind = d <= done ? 'done' : d === done + 1 ? 'miss' : 'left';
    const cls = kind === 'done' ? 'fill-green-soft stroke-ink' : kind === 'miss' ? 'fill-surface stroke-red' : 'fill-surface stroke-hair';
    out += `<rect class="${cls}" stroke-width="2.5"${kind === 'left' ? ' stroke-dasharray="5 4"' : ''} x="${x}" y="${y}" width="${cell}" height="${cell}" rx="8"/>`;
    out += `<text class="fig-label-sm${kind === 'left' ? ' text-muted' : ''}" x="${x + 8}" y="${y + 17}">${d}</text>`;
    if (kind === 'done') out += `<path class="stroke-green fill-none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M${x + 16} ${y + 29} l6 6 l11 -13"/>`;
    if (kind === 'miss') out += `<path class="stroke-red fill-none" stroke-width="3" stroke-linecap="round" d="M${x + 17} ${y + 23} l12 12 M${x + 29} ${y + 23} l-12 12"/>`;
  }
  const rows = Math.ceil(total / 7);
  return {
    type: 'svg', viewBox: `0 0 ${16 + 7 * cell + 6 * gap} ${16 + rows * cell + (rows - 1) * gap}`, maxWidth: 380,
    alt: `Diagram of a ${total}-day plan as a calendar. Days 1 to ${done} have a tick. Day ${done + 1} has a cross. Days ${done + 2} to ${total} are empty, with dashed outlines.`,
    caption: `A diagram of Tomás's ${total} days: ${done} done, 1 missed, ${total - done - 1} still to come.`,
    content: out,
  };
}

export const SLIP_PEOPLE = [
  { who: 'Sofia', does: 'practise the violin' },
  { who: 'Jonas', does: 'take a short walk after lunch' },
  { who: 'Mei', does: 'do ten minutes of Spanish' },
  { who: 'Ravi', does: 'read before bed' },
  // Amara and Mateo are the people of lesson 4, with the routines they set up there
  { who: 'Amara', does: 'clear her desk before leaving work' },
  { who: 'Mateo', does: 'drink a glass of water with breakfast' },
];
export const SLIP_PLANS = [21, 28, 30];

export const THOUGHT_BUCKETS = ['Specific and changeable', 'Global and fixed'];
export const THOUGHTS = [
  { text: '"I had no plan for a late shift."', fixed: false },
  { text: '"I left it until bedtime, and by then I was too tired."', fixed: false },
  { text: '"The guests stayed late, so the evening was gone."', fixed: false },
  { text: '"My reminder was in the other bag."', fixed: false },
  { text: '"Ten minutes was too much for a day like that one."', fixed: false },
  { text: '"The book was still at work."', fixed: false },
  { text: '"I never stick at anything."', fixed: true },
  { text: '"I am just not a disciplined person."', fixed: true },
  { text: '"I have no willpower."', fixed: true },
  { text: '"This always happens to me."', fixed: true },
  { text: '"I am the kind of person who gives up."', fixed: true },
  { text: '"I ruin everything I start."', fixed: true },
];

export const AFTER_GOOD = [
  'Work out what got in the way, and do a small version at the next chance',
  'Note what got in the way, and carry on at the next chance, even briefly',
];
export const AFTER_BAD = [
  { text: 'Wait for next Monday and start again from zero', why: 'Waiting for a clean start turns one missed day into several, and "from zero" is not true: the days already done still count.' },
  { text: 'Make up for it by doing double for a week', why: 'Doubling makes the next step bigger just when it needs to be small, and treats the miss as a debt.' },
  { text: 'Tell themselves firmly that they are lazy, so that it does not happen again', why: 'A label like that names nothing to change and is likely to lower confidence, and falling confidence is what the smoking study linked to the next lapse.' },
  { text: 'Take the miss as proof that this habit is not for them', why: 'One missed day is very weak evidence. In the habit study, a single miss made no measurable difference.' },
];

/* ----------------------------------------------------------------- lesson 7: willpower */

export const LEGEND_BUCKETS = ['The legend', 'What the studies support'];
export const LEGEND_ITEMS = [
  { text: 'How long a four-year-old waits for a treat settles how their life will go', legend: true },
  { text: 'The children who waited did it by staring at the treat and holding firm', legend: true },
  { text: 'Waiting is a fixed trait of the child, whatever the adults around them have just done', legend: true },
  { text: 'The famous follow-up tested thousands of children from every background', legend: true },
  { text: 'Children waited far less after an adult had just broken a promise', legend: false },
  { text: 'Children waited longer when the treat was covered or they thought about something else', legend: false },
  { text: 'With 918 children from varied families, the link to later school results was about half as strong', legend: false },
  { text: 'Most of that weaker link was explained by family background and early ability', legend: false },
  { text: 'The original follow-up rested on fewer than 100 children from one university\'s nursery school', legend: false },
];

// The five points at which a person can act, earliest first (Duckworth, Gendler and Gross 2016).
export const RUNGS = [
  { id: 'choose', label: 'Choose the situation', hint: 'Be where the temptation is not' },
  { id: 'change', label: 'Change the situation', hint: 'Move it, cover it, add effort' },
  { id: 'attention', label: 'Direct attention', hint: 'It is there: look elsewhere' },
  { id: 'rethink', label: 'Rethink', hint: 'Change what you tell yourself' },
  { id: 'resist', label: 'Resist', hint: 'Full pull: hold out' },
];
export const RUNG_ORDER = RUNGS.map((x) => x.id);

// Made-up people, each with one option on every rung.
export const LADDER_CASES = {
  mira: {
    who: 'Mira wants to read for 20 minutes before sleep. The pull: her phone.',
    options: {
      choose: 'Reads in the spare room, where she never takes her phone',
      change: 'Leaves the phone to charge in the hall before she sits down',
      attention: 'Phone beside her: she keeps her eyes on the page',
      rethink: 'Tells herself: "The messages will still be there in 20 minutes"',
      resist: 'Holds the phone in one hand and tries not to unlock it',
    },
  },
  diego: {
    who: 'Diego wants to practise the piano each evening. The pull: a TV series.',
    options: {
      choose: 'Practises at the community hall on his way home',
      change: 'Puts the TV remote in a drawer in another room',
      attention: 'Leaves the TV where it is and keeps his eyes on the music',
      rethink: 'Tells himself: "The series will still be there in 15 minutes"',
      resist: 'Sits on the sofa, series on screen, and tries not to press play',
    },
  },
  hana: {
    who: 'Hana wants to study for an hour after dinner. The pull: her flatmates chatting in the shared kitchen.',
    options: {
      choose: 'Studies in the library, where her flatmates are not',
      change: 'Studies at home with her door shut and a "back at 8" note on it',
      attention: 'Sits in the kitchen with her back to the others and her eyes on the page',
      rethink: 'Tells herself: "They will still be here at 8, and I will enjoy it more then"',
      resist: 'Sits in the middle of the chat with her book open and tries not to join in',
    },
  },
  omar: {
    who: 'Omar wants to be in bed by 11. The pull: one more episode.',
    options: {
      choose: 'Spends the last half hour of the evening in the bedroom with a book, away from the TV',
      change: 'Sets the TV to switch itself off at a quarter to 11',
      attention: 'When an episode ends, looks away from the screen and starts getting ready for bed',
      rethink: 'Tells himself: "The story will be just as good tomorrow"',
      resist: 'Lets the countdown to the next episode run and tries to make himself get up',
    },
  },
  lucia: {
    who: 'Lucia wants to do her language exercises every morning. The pull: the games on her phone.',
    options: {
      choose: 'Does them at the library before work, where phones stay in a locker',
      change: 'At home, puts the phone on a high shelf in another room before she starts',
      attention: 'Phone on the table beside her: she keeps her eyes on the course book',
      rethink: 'Tells herself: "The game will still be there at lunchtime"',
      resist: 'Opens the phone to the games screen and tries not to tap one',
    },
  },
};
export const LADDER_GEN = ['hana', 'omar', 'lucia'];

/** The cards of one case, in a fixed mixed-up order, for the strategy-ladder widget. */
export function ladderCards(key, order = ['rethink', 'choose', 'resist', 'attention', 'change']) {
  const c = LADDER_CASES[key];
  return order.map((id) => ({ id, text: c.options[id] }));
}
/** A finished ladder as a read-only figure. */
export function ladderFigure(key) {
  const c = LADDER_CASES[key];
  return {
    type: 'strategy-ladder', static: true, who: c.who, rungs: RUNGS,
    cards: RUNG_ORDER.map((id) => ({ id, text: c.options[id] })),
    placed: Object.fromEntries(RUNG_ORDER.map((id) => [id, id])),
    alt: `Diagram: five points at which a person can act, from earliest to latest, with one example each. ${c.who} ${RUNGS.map((x, i) => `${i + 1}, ${x.label}: ${c.options[x.id]}.`).join(' ')}`,
  };
}
/** Check for the placing step: every card on the step of the same id. Returns true, or a hint about what is off. */
export function ladderCheck(state) {
  const placed = (state && state.placed) || {};
  const left = RUNG_ORDER.filter((id) => !placed[id]);
  if (left.length) return left.length === 1 ? 'One option is still waiting to be placed.' : `${left.length} options are still waiting to be placed.`;
  const off = RUNG_ORDER.filter((id) => placed[id] !== id);
  if (!off.length) return true;
  if (off.includes('choose') || off.includes('change')) return 'Look again at the two earliest steps. In one option Diego is somewhere the TV is not. In the other he is at home and has changed the room.';
  if (off.includes('attention') || off.includes('rethink')) return 'Two of the options leave the room as it is. In one Diego changes where he looks, in the other what he tells himself.';
  return 'Not yet: ask of each option how strong the pull already is when Diego acts.';
}

export const CLAIM_PAIRS = [
  ['Waiting for a treat at four predicts success as a teenager', 'About half as strong with 918 children, and mostly explained by family background and early ability'],
  ['Each act of self-control drains a store, leaving less for the next', 'Close to zero across 23 laboratories and 2,141 people'],
  ['A sugary drink refills willpower', 'Too little evidence when the published studies were re-examined'],
  ['People with good self-control are the best at resisting', 'They report less conflict, and less resisting'],
];

/* ----------------------------------------------------------- lesson 8: goals-and-plans */

export const OUTSIDE_PEOPLE = [
  { who: 'Noor', tasks: 'monthly reports', one: 'report' },
  { who: 'Pavel', tasks: 'essays', one: 'essay' },
  { who: 'Chidi', tasks: 'funding applications', one: 'application' },
  { who: 'Elif', tasks: 'knitted jumpers', one: 'jumper' },
  { who: 'Bao', tasks: 'course assignments', one: 'assignment' },
];

export const GOAL_BUCKETS = ['Outcome goal', 'Process goal', 'Vague wish'];
export const GOALS = [
  { text: 'Play a whole piece at the June concert', kind: 0 },
  { text: 'Pass the language exam in the spring', kind: 0 },
  { text: 'Have read twelve books by the end of the year', kind: 0 },
  { text: 'Complete the 10-kilometre charity walk in May', kind: 0 },
  { text: 'Practise the piece for 15 minutes after dinner, five days a week', kind: 1 },
  { text: 'Do ten minutes of language practice on the morning train', kind: 1 },
  { text: 'Read for 20 minutes before sleep', kind: 1 },
  { text: 'Clear the desk before leaving work each day', kind: 1 },
  { text: 'Walk for 15 minutes after lunch on weekdays', kind: 1 },
  { text: 'Get better at music', kind: 2 },
  { text: 'Be more organised', kind: 2 },
  { text: 'Read more', kind: 2 },
  { text: 'Do something about my languages', kind: 2 },
  { text: 'Get out more', kind: 2 },
];
export const GOAL_WHY = [
  'A result on a date. Whether it happens depends partly on things outside the person\'s control.',
  'An action with a time or place. The person can do it today and can tell tonight whether it was done.',
  'No result, no action, no time. Nothing in it can be checked.',
];

// Kofi's four steps of mental contrasting, in the right order (wish, outcome, obstacle, plan), without their labels.
export const WOOP_STEPS = [
  'Hold a short conversation in Spanish by the summer',
  'Picture chatting with his neighbour, and how good that would feel',
  'Notice: "After work I sit down for a minute, and the evening goes"',
  '"If I get home from work, then I do ten minutes of Spanish before I sit down"',
];

export const MOTIVE_PAIRS = [
  ['Ana chose the cello herself, after trying three instruments', 'Autonomy: it is her own choice'],
  ['Ben keeps a note of the pieces he can now play, and the list grows', 'Competence: he can see himself getting better'],
  ['Thursday choir is when Carla sees her friends', 'Relatedness: it connects her with other people'],
  ['Dev walks at lunch only for the prize his employer offers', 'An outside reward: likely to stop when the prize does'],
];

export const BAD_DAY = [
  { who: 'Signe', plan: 'practise the cello for 20 minutes after dinner', tiny: 'Two minutes of cello after dinner: one scale' },
  { who: 'Kofi', plan: 'do ten minutes of Spanish when he gets home', tiny: 'One minute of Spanish when he gets home: five words' },
  { who: 'Marta', plan: 'walk for 30 minutes after lunch', tiny: 'A walk to the corner and back after lunch' },
  { who: 'Yusuf', plan: 'read for 30 minutes before sleep', tiny: 'One page before sleep' },
  { who: 'Olga', plan: 'tidy her desk for ten minutes at the end of the day', tiny: 'Put three things away at the end of the day' },
];
export const BAD_DAY_WRONG = [
  { text: 'Skip it, and do double the next day', why: 'Double makes tomorrow\'s first step bigger, on the day after a bad day. That adds friction where the plan needs less.' },
  { text: 'The full session, whatever the day was like', why: 'That is the plan with no bad-day version at all. On a hard day it leaves two outcomes: all or nothing.' },
  { text: 'Nothing today, and a fresh start next month', why: 'That turns one hard day into weeks, and gives the miss no next step.' },
  { text: 'The full session at midnight, once everything else is done', why: 'That keeps the size and loses the cue. A bad-day version keeps the cue and shrinks the action.' },
];

// The closing synthesis: what is wrong with Lena's plan, and the repair from each part of the course.
export const LENA_PLAN = '"This year I will get good at the cello. An hour every single day, no exceptions. The cello lives in its case in the loft. I will start each evening when I feel like it, and get through on willpower."';
export const LENA_PAIRS = [
  ['"Get good at the cello"', 'A process goal, an action she can do and check: "Practise one piece for 15 minutes"'],
  ['"In its case in the loft"', 'Less friction: the cello on a stand in the living room'],
  ['"Every single day, no exceptions"', 'A place for the miss: "most days, and never two misses in a row"'],
  ['"When I feel like it"', 'A cue and a tiny start: "If I have cleared the table, I play the first two minutes"'],
  ['"Get through on willpower"', 'Act earlier: arrange things so that there is less to resist'],
];
