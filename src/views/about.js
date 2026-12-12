/** "How it works": the learning science in plain words, privacy, credits. */
import { h, cx } from '../core/dom.js';
import { href } from '../core/router.js';
import { config, repoLink, supportLink } from '../config.js';
import { icon } from '../ui/icon.js';
import { mascot } from '../ui/mascot.js';

const PRINCIPLES = [
  {
    icon: 'lightbulb', hue: 'blue', title: 'Shown first, then asked',
    text: 'People new to a subject learn best from a clear explanation and a worked example, not from being left to guess. So each new idea is shown on a short screen before you are asked to use it.',
    how: 'Screens marked “Learn” teach one idea with a picture or an example. The questions that follow use what you have just been shown.',
  },
  {
    icon: 'hand', hue: 'orange', title: 'You learn by doing',
    text: 'Trying a new example can reveal a gap that was hard to spot while reading a solution.',
    how: 'After an example you might drag a point, run a simulation or solve a similar problem with less help.',
  },
  {
    icon: 'telescope', hue: 'violet', title: 'One guess to start',
    text: 'Making a prediction gives you something to compare with the result.',
    how: 'Most lessons open with one “make a prediction” question. It can never be marked wrong, and the lesson then teaches what you need.',
  },
  {
    icon: 'message', hue: 'blue', title: 'Feedback that explains',
    text: 'Compare your method with the worked answer to see which step made the difference.',
    how: 'Every question has an explanation, and common mistakes get their own specific feedback. Hints are there when you want them.',
  },
  {
    icon: 'heart', hue: 'pink', title: 'A second look',
    text: 'Trying again after a short gap gives you a chance to use the explanation while it’s still fresh.',
    how: 'There are no lives to lose. Questions you miss on the first try come back at the end of the lesson.',
  },
  {
    icon: 'review', hue: 'teal', title: 'Remember, don’t re-read',
    text: 'Pulling an idea out of memory strengthens it much more than reading it again. Spreading those recalls out over time multiplies the effect.',
    how: 'Each lesson saves a few key ideas. A memory model uses your answers to estimate when to review each one. The gaps can grow from days to weeks to months.',
  },
  {
    icon: 'shuffle', hue: 'green', title: 'Mix it up',
    text: 'Practising one type of problem at a time feels smooth but teaches you less about when to use which idea.',
    how: 'Review can mix questions from several courses. Some questions change the numbers each time so you can practise the method again.',
  },
  {
    icon: 'scale', hue: 'yellow', title: 'Know what you know',
    text: 'Feeling sure and being right are different things. Learners who can tell them apart study more effectively.',
    how: 'In reviews you can say how confident you are before checking. Your Progress page shows how well your confidence matches reality.',
  },
  {
    icon: 'coffee', hue: 'red', title: 'Little and often',
    text: 'Spreading practice over several days gives you time to forget a little before you try to recall an idea. Sleep also helps memories settle.',
    how: 'Check the time estimate beside each lesson when planning your day. Streaks count days you practised, and banked rest days mean an off day does not break them.',
  },
];

export default {
  title: 'How it works',
  render() {
    return h('div.page.about',
      h('header.about-hero',
        h('div',
          h('div.eyebrow', `How ${config.name} works`),
          h('h1', 'Lessons, practice and review'),
          h('p.muted', `${config.name} pairs examples with questions. See what happens when you miss one and how the app decides when to ask again.`),
        ),
        mascot('proud', { size: 170 }),
      ),

      h('section.section',
        h('div.principles', PRINCIPLES.map((p) => h('article', { class: cx('principle panel', `hue-${p.hue}`) },
          h('div.principle-icon', icon(p.icon, 24)),
          h('h2', p.title),
          h('p', p.text),
          h('p.principle-how', h('strong', 'In the app: '), p.how),
        ))),
      ),

      h('section.section',
        h('div.panel.about-block',
          h('h2', 'Your data stays with you'),
          h('p', `There are no accounts, no ads, no analytics and no cookies. Your progress is saved in this browser and nowhere else unless you choose to sync it. `, h('a', { href: href('/settings') }, 'Settings'), ` lets you connect your own Dropbox for automatic sync (your browser talks straight to a single Apps/${(config.dropbox && config.dropbox.folderName) || config.name} folder — nothing touches a ${config.name} server), sync manually with a link, download a backup, or erase everything.`),
          h('p', 'Once a lesson has loaded it keeps working without an internet connection.'),
        ),
      ),

      h('section.section',
        h('div.panel.about-block',
          h('h2', 'Open source'),
          h('p', `${config.name} is free software. The app is released under the MIT license and the lessons under Creative Commons BY-SA 4.0, so anyone may use, study, translate, improve and share them.`),
          h('p', 'Lessons are plain text files, and there is a guide for writing new ones. Corrections and new courses are welcome.'),
          h('p', 'You can read the lesson files in the content/courses folder of the source code.'),
          h('div.row.row-wrap', { style: { marginTop: 'var(--s3)' } },
            repoLink() ? h('a.btn.btn-primary', { href: repoLink(), target: '_blank', rel: 'noopener noreferrer' }, icon('code', 18), 'Source code') : null,
            h('a.btn', { href: href('/dev') }, icon('wand', 18), 'Author tools'),
            h('a.btn.btn-ghost', { href: 'LICENSE', target: '_blank', rel: 'noopener' }, 'Code license'),
            h('a.btn.btn-ghost', { href: 'LICENSE-CONTENT.md', target: '_blank', rel: 'noopener' }, 'Lesson license'),
          ),
        ),
      ),

      h('section.section',
        h('div.panel.about-block',
          h('h2', 'How the courses are made, and their limits'),
          h('p', 'Every course is written to a brief, then checked by an independent reviewer who re-solves the questions and verifies the facts against standard references, and every generated question is tested by machine across hundreds of variants. Mistakes will still have got through; corrections are always welcome.'),
          h('p', h('strong', 'Health lessons are general education. '), 'They explain how the body works and what current mainstream guidance says. They cannot take account of your own circumstances, so they are not medical advice and not a substitute for a health professional who knows you. In an emergency, call your local emergency number.'),
          h('p', h('strong', 'Money lessons are general education too. '), 'They explain how pay, debt, saving and investing work, with made-up people and example rates. Rules differ from country to country and nobody here knows your circumstances, so they are not financial advice, and no product or company is ever recommended. The psychology course describes how minds work in general; it is not a way to diagnose yourself or anyone else.'),
          h('p', 'The history and geography lessons draw today\'s borders from public-domain map data and describe disputed places as neutrally as they can.'),
        ),
      ),

      supportLink() ? h('section.section',
        h('div.panel.about-block',
          h('h2', 'Free, and paid for by its learners'),
          h('p', `${config.name} has no ads and sells nothing, so it runs on voluntary support. If it has been useful to you, you can help keep it online and growing. Nothing is locked either way.`),
          h('div.row.row-wrap', { style: { marginTop: 'var(--s2)' } },
            h('a.btn', { href: href('/support') }, icon('heart', 18), 'How to support it'),
          ),
        ),
      ) : null,

      h('section.section',
        h('div.panel.about-block',
          h('h2', 'Keyboard shortcuts'),
          h('ul.shortcut-list',
            h('li', h('span.kbd', 'Enter'), ' check your answer / continue'),
            h('li', h('span.kbd', '1'), '–', h('span.kbd', '9'), ' or ', h('span.kbd', 'A'), '–', h('span.kbd', 'F'), ' choose an option'),
            h('li', h('span.kbd', '↑'), ' ', h('span.kbd', '↓'), ' move a focused item when ordering'),
            h('li', h('span.kbd', '←'), ' ', h('span.kbd', '→'), ' ', h('span.kbd', '↑'), ' ', h('span.kbd', '↓'), ' move a focused point in a figure (hold Shift for bigger steps)'),
          ),
        ),
      ),

      h('section.section',
        h('div.panel.about-block',
          h('h2', 'Credits'),
          h('p', 'Math is typeset with ', h('a', { href: 'https://katex.org', target: '_blank', rel: 'noopener noreferrer' }, 'KaTeX'), '. Icons are from ', h('a', { href: 'https://lucide.dev', target: '_blank', rel: 'noopener noreferrer' }, 'Lucide'), '. Type is set in Fraunces, Atkinson Hyperlegible Next and JetBrains Mono. The review scheduler follows the open ', h('a', { href: 'https://github.com/open-spaced-repetition', target: '_blank', rel: 'noopener noreferrer' }, 'FSRS'), ' memory model. All are open source; their licenses ship with the app.'),
          h('p.small.faint', `${config.name} ${config.version}`),
        ),
      ),
    );
  },
};
