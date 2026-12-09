// Shared by every lesson of "Acceptance and Commitment Therapy": the care note, the crisis pointers, the
// names the course uses for ACT's six processes, and the one made-up person the course follows throughout.
// Each part of the course keeps its own fact tables (with sources) in helpers-<part>.js.

/** The care note. Lesson 1 carries it word for word on its first or second step. */
export const CARE_NOTE = '> **A note before we start.** This course is general education about a kind of therapy and the ideas behind it. It is not therapy. It cannot take account of your own circumstances, so it is not a substitute for a health professional who knows you. If thoughts or feelings are getting in the way of your daily life, a doctor or mental health professional is the right person to talk to. If you ever feel unable to keep yourself safe, call your local emergency number or a crisis line straight away.';

// Where to turn in a crisis. The same lines, in the same words, as content/courses/sleep-mind/helpers.js
// (tests/act-course.test.mjs checks that the two stay equal). Each was checked on the service's own or an
// official page in November 2026: 988 on 988lifeline.org and samhsa.gov (United States: call, text or chat)
// and on 988.ca and canada.ca (Canada: call or text); Samaritans 116 123 on samaritans.org (free, day and
// night) and, for the Republic of Ireland, on samaritans.org/samaritans-ireland and the HSE's pages
// (www2.hse.ie); Lifeline 13 11 14 on lifeline.org.au and healthdirect.gov.au (24 hours). Services and
// numbers differ by country: findahelpline.com (a directory recommended by the International Association
// for Suicide Prevention) lists them. Check every number again whenever a step that shows them is touched.
export const CRISIS_LINES = [
  { where: 'the United States and Canada', number: '988', name: '988 (call or text)' },
  { where: 'the United Kingdom and Ireland', number: '116 123', name: 'Samaritans' },
  { where: 'Australia', number: '13 11 14', name: 'Lifeline' },
];
export const HELPLINE_DIRECTORY = 'findahelpline.com';
/** The crisis pointers as one short paragraph of lesson text (no full stop at the end). */
export const crisisPointers = () => `**${CRISIS_LINES[0].number}** (call or text) in ${CRISIS_LINES[0].where}, ${CRISIS_LINES[1].name} on **${CRISIS_LINES[1].number}** in ${CRISIS_LINES[1].where}, ${CRISIS_LINES[2].name} on **${CRISIS_LINES[2].number}** in ${CRISIS_LINES[2].where}. [${HELPLINE_DIRECTORY}](https://${HELPLINE_DIRECTORY}) lists free services for most other countries`;

// The three parts and six processes of ACT, with the plain name this course uses for each and the technical
// term taught beside it. Every lesson uses these names, so that a learner meets one word for one thing.
// "Open, aware, engaged" is the grouping used by Hayes and colleagues; the plain names are this course's own.
export const PARTS = [
  { id: 'open', name: 'Open up', plain: 'being open to what you think and feel' },
  { id: 'aware', name: 'Be here', plain: 'being aware of what is happening now' },
  { id: 'engaged', name: 'Do what matters', plain: 'being engaged in what you care about' },
];
export const PROCESSES = [
  { id: 'defusion', part: 'open', lesson: 'defusion', name: 'Stepping back from thoughts', term: 'defusion', opposite: 'fusion: being caught up in a thought, and treating it as the plain truth or as an order' },
  { id: 'acceptance', part: 'open', lesson: 'acceptance', name: 'Making room for feelings', term: 'acceptance', opposite: 'experiential avoidance: working to escape or get rid of thoughts, feelings and sensations' },
  { id: 'present', part: 'aware', lesson: 'present-moment', name: 'Coming back to now', term: 'contact with the present moment', opposite: 'attention stuck in the past or the future' },
  { id: 'self', part: 'aware', lesson: 'observing-self', name: 'The part of you that notices', term: 'self-as-context', opposite: 'being fused with a story about who you are' },
  { id: 'values', part: 'engaged', lesson: 'values', name: 'Knowing what matters', term: 'values', opposite: 'being out of touch with what matters to you' },
  { id: 'action', part: 'engaged', lesson: 'committed-action', name: 'Doing what matters', term: 'committed action', opposite: 'doing nothing, acting on impulse, or keeping on avoiding' },
];
/** What the six add up to. */
export const FLEXIBILITY = 'psychological flexibility';

// The one made-up person the course follows from the first lesson to the eighth. Noor is not a patient and
// has no diagnosis: the lessons never give her one. Every lesson that mentions her keeps to these facts.
export const NOOR = {
  name: 'Noor',
  work: 'works in the office of a housing charity',
  situation: 'the weekly team meeting, where she has ideas and says nothing',
  thought: 'If I speak, I\'ll sound stupid',
  feeling: 'a pounding heart and a hot face when she is about to speak',
  avoidance: 'she stays silent, and afterwards sends her idea to one colleague by message, or not at all',
  cost: 'her ideas go unheard, and she was passed over to lead a project she wanted',
  story: 'I\'m just a quiet person',
  value: 'being a colleague who contributes and speaks up for the tenants the charity serves',
  step: 'ask one question in Thursday\'s meeting',
};

// Made-up people other than Noor. Each part of the course uses only its own names, so that no name stands
// for two different people.
export const CAST = {
  idea: ['Tomás', 'Ingrid', 'Kwame', 'Mei'],
  aware: ['Yusuf', 'Daniela', 'Leilani', 'Piotr'],
  doing: ['Arjun', 'Marta', 'Chidi', 'Sofia'],
};
