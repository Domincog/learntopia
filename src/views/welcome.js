/**
 * First-visit page: says what this is, then a three-question setup
 * (name, interests, daily goal) that ends inside the first lesson.
 */
import { h, cx, mount, toTop } from '../core/dom.js';
import { href, navigate, replaceAddress } from '../core/router.js';
import { store } from '../core/store.js';
import { config, repoLink } from '../config.js';
import { getCategories, getCourses, countLessons, lessonsOf, starterCourse, courseMinutes } from '../core/content.js';
import { GOALS } from '../core/progress.js';
import { icon } from '../ui/icon.js';
import { mascot, brandMark } from '../ui/mascot.js';
import { cover } from '../ui/covers.js';
import { play } from '../core/audio.js';

function firstLessonFor() {
  const course = starterCourse();
  if (!course) return '/courses';
  const first = lessonsOf(course)[0];
  return first ? `/learn/${course.id}/${first.id}` : `/course/${course.id}`;
}

/**
 * The three questions take the page over: the rest of the welcome page is put
 * away while they are open, and every question opens at its top.
 */
function setupWizard(root, { onClose }) {
  const page = root.closest('.welcome');
  const existing = store.state.profile;
  const draft = {
    name: existing.name || '',
    interests: Array.isArray(existing.interests) ? existing.interests.slice() : [],
    goal: existing.goal || 40,
  };
  let stepIdx = 0;

  const steps = [
    () => {
      const input = h('input.input', {
        type: 'text', maxlength: 24, placeholder: 'Your first name (optional)', autocomplete: 'given-name',
        value: draft.name, 'aria-label': 'Your first name',
      });
      input.addEventListener('input', () => { draft.name = input.value.trim(); });
      input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') next(); });
      setTimeout(() => input.focus(), 60);
      return {
        mood: 'happy',
        title: `Hi! I’m ${config.mascot}. What should I call you?`,
        note: 'You can skip this. Your name is saved with your progress, including in sync links and backups.',
        body: input,
      };
    },
    () => {
      // The "Start here" courses are for everyone, so they are not offered as an interest.
      const cats = getCategories().filter((cat) => cat.id !== 'meta' && getCourses().some((c) => c.category === cat.id));
      const grid = h('div.pick-grid', cats.map((cat) => {
        const btn = h('button', {
          type: 'button',
          class: cx('pick', `hue-${cat.color}`),
          'aria-pressed': String(draft.interests.includes(cat.id)),
        }, h('span.pick-icon', icon(cat.icon, 22)), h('span', h('strong', cat.title), h('span.small.muted', cat.blurb)));
        btn.addEventListener('click', () => {
          const i = draft.interests.indexOf(cat.id);
          if (i >= 0) draft.interests.splice(i, 1); else draft.interests.push(cat.id);
          btn.setAttribute('aria-pressed', String(i < 0));
          play('select');
        });
        return btn;
      }));
      return {
        mood: 'think',
        title: draft.name ? `Nice to meet you, ${draft.name}. What are you curious about?` : 'What are you curious about?',
        note: 'Pick as many as you like. Your choices help us suggest courses. Everything stays open.',
        body: grid,
      };
    },
    () => {
      const list = h('div.pick-grid.pick-goals', GOALS.map((g) => {
        const btn = h('button', { type: 'button', class: 'pick hue-orange', 'aria-pressed': String(draft.goal === g.xp) },
          h('span.pick-icon', h('strong', String(g.xp)), h('span.tiny', 'XP')),
          h('span', h('strong', g.label), h('span.small.muted', g.note)));
        btn.addEventListener('click', () => {
          draft.goal = g.xp;
          for (const b of list.children) b.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-pressed', 'true');
          play('select');
        });
        return btn;
      }));
      return {
        mood: 'proud',
        title: 'How much time feels doable each day?',
        note: `You can change your goal any time. The optional tour takes about ${courseMinutes(starterCourse())} minutes over two lessons.`,
        body: list,
        cta: 'Start the quick tour',
      };
    },
  ];

  function finish({ skipTour = false } = {}) {
    store.update((s) => {
      s.profile.name = draft.name;
      s.profile.interests = draft.interests.slice();
      s.profile.goal = draft.goal;
      s.flags.skippedTour = skipTour;
      s.profile.onboarded = true;
    });
    play('streak');
    navigate(skipTour ? '/' : firstLessonFor());
  }

  function next() {
    if (stepIdx < steps.length - 1) { stepIdx++; draw(); play('step'); } else finish();
  }

  function back() {
    if (stepIdx > 0) { stepIdx--; draw(); return; }
    // from the first question, Back leads out to the welcome page (or back to Courses if opened from there)
    page.classList.remove('is-setup');
    mount(root);
    toTop();
    onClose();
  }

  function draw() {
    const step = steps[stepIdx]();
    const isLast = stepIdx === steps.length - 1;
    // While the questions are open they are the whole page, so the question is its main heading.
    const heading = h('h1', { tabindex: '-1' }, step.title);
    mount(root,
      h('div.setup.card.rise-in',
        h('div.setup-dots', { role: 'img', 'aria-label': `Step ${stepIdx + 1} of ${steps.length}` },
          steps.map((_, i) => h('span', { class: cx('setup-dot', i <= stepIdx && 'is-on') }))),
        h('div.setup-head', mascot(step.mood, { size: 96 }), h('div.bubble', heading)),
        h('div.setup-body', step.body),
        h('p.small.muted', step.note),
        isLast ? h('p.small.muted.setup-alt',
          'Prefer to pick your own lesson? ',
          h('button.link-btn', { type: 'button', onclick: () => finish({ skipTour: true }) }, 'Go to Home instead'),
        ) : null,
        h('div.setup-actions',
          h('button.btn.btn-ghost.setup-back', { type: 'button', 'aria-label': 'Back', onclick: back }, icon('arrow-left', 18), h('span', 'Back')),
          h('button.btn.btn-primary.btn-lg', { type: 'button', onclick: next }, step.cta || 'Continue', icon('arrow-right', 20)),
        ),
      ),
    );
    toTop();
    // The first question puts the cursor in the name box. The others start from their heading,
    // so the keyboard and a screen reader begin at the question, not where the last button was.
    if (stepIdx > 0) heading.focus({ preventScroll: true });
  }
  page.classList.add('is-setup');
  draw();
}

const FEATURES = [
  { icon: 'hand', hue: 'orange', title: 'Try an example', text: 'Balance a scale to solve an equation, roll dice to test a prediction or run a Python program line by line.' },
  { icon: 'review', hue: 'violet', title: 'Spaced review', text: 'Key questions come back after a break. Your answers help set the date of the next review.' },
  { icon: 'lightbulb', hue: 'yellow', title: 'Hints and explanations', text: 'Ask for a hint or read the explanation. Questions you miss come back at the end of the lesson.' },
  { icon: 'shield', hue: 'green', title: 'Your progress', text: 'No ads, accounts or tracking. Progress stays in this browser unless you choose to sync or export it.' },
];

export default {
  title: 'Welcome',
  focus: true,
  render(ctx) {
    const stage = h('div.welcome-stage');
    const courses = getCourses();
    const lessonTotal = courses.reduce((n, c) => n + countLessons(c), 0);

    const startBtn = h('button.btn.btn-primary.btn-lg', {
      type: 'button',
      onclick: () => setupWizard(stage, { onClose: () => startBtn.focus({ preventScroll: true }) }),
    }, 'Start learning — it’s free', icon('arrow-right', 20));

    const hero = h('div.welcome-hero',
      h('div.welcome-copy',
        h('div.wordmark.welcome-wordmark', brandMark(40), h('span', config.name, h('span.wordmark-dot', '.'))),
        h('h1.welcome-title', 'Interactive ', h('br'), h('span.squiggle', 'lessons')),
        h('p.welcome-lead', 'Choose from math, logic, science, history, geography, computer science, health, psychology and money. Start with a short tour or pick a course.'),
        h('div.welcome-cta',
          startBtn,
          h('a.btn.btn-ghost', { href: href('/courses') }, 'Browse courses first'),
        ),
        h('p.small.faint.welcome-facts',
          h('span', `${courses.length} courses · ${lessonTotal} lessons · no sign-up`),
          h('span', 'Been here before? ', h('a', { href: href('/sync') }, 'Bring your progress over')),
        ),
      ),
      h('div.welcome-art',
        h('div.welcome-blob'),
        mascot('cheer', { size: 280, label: `${config.mascot} the lemur, cheering` }),
      ),
    );

    const features = h('section.welcome-features',
      FEATURES.map((f) => h('div', { class: cx('feature', `hue-${f.hue}`) },
        h('div.feature-icon', icon(f.icon, 24)),
        h('h2', f.title),
        h('p.muted', f.text),
      )),
    );

    const shelf = h('section.welcome-shelf',
      h('h2.center', 'Explore courses'),
      h('div.shelf-row', courses.slice(0, 8).map((c) => h('a', {
        class: cx('shelf-item', `hue-${c.color}`),
        href: href(`/course/${c.id}`),
      },
        h('div.shelf-cover', cover(c.cover)),
        h('div.shelf-title', c.title),
      ))),
    );

    const page = h('div.welcome',
      hero,
      stage,
      features,
      shelf,
      h('footer.welcome-foot.small.faint',
        h('span', `${config.name} is open source. `),
        h('a', { href: href('/about') }, 'How it works'),
        repoLink() ? [h('span', ' · '), h('a', { href: repoLink(), target: '_blank', rel: 'noopener noreferrer' }, 'Source code')] : null,
      ),
    );

    if (ctx?.query?.setup === '1') {
      const fromCourses = ctx.query.from === 'courses';
      setupWizard(stage, {
        onClose: () => {
          if (fromCourses) navigate('/courses');
          else { replaceAddress('/welcome'); startBtn.focus({ preventScroll: true }); }
        },
      });
    }
    return page;
  },
};
