# Learntopia

Learntopia is a free, open-source website for studying mathematics, logic, computing, science, history, geography, health, psychology and money. Work through examples, solve problems and check the reasoning. Review brings selected questions back over time, with dates based on your answers.

- **Lessons that teach, then ask** — each idea is shown on a short screen with a picture or a worked example, then used at once: drag points, balance scales, run simulations, order code
- **Built on learning research** — retrieval practice, spacing, interleaving, explanatory feedback, calibration ([the evidence](docs/LEARNING-SCIENCE.md))
- **Maps, timelines and photographs** — an interactive world map drawn from public-domain data, and freely licensed pictures that carry their credit ([maps](docs/MAPS.md), [images](docs/IMAGES.md), [picture credits](content/media/CREDITS.md))
- **The human body** — published anatomical plates, micrographs, scans and medical illustrations from Wikimedia Commons, with the parts outlined on the picture so that they can be tapped, explored and found ([guide](docs/IMAGES.md#parts-of-a-picture)). Things with a true shape are sourced, not drawn. An interactive anatomy diagram drawn in code is kept in the code base but switched off until its drawings have been reviewed ([status](docs/BODY.md))
- **Health and money courses written with care** — sourced to current guidance, each checked by a second reviewer, never asking for your own health or financial data; general education, not medical or financial advice ([how they are written](docs/HEALTH.md))
- **Your courses** — Up Next rotates through courses you have started or added. Pause or resume a course on its Home card (or remove a course with no progress using **×**), or open its settings to choose a priority from 1 to 5.
- **Lesson times** include reading and practice. After three full first attempts in a course, the ranges adjust to your pace on this device. [How the estimates work](docs/LESSON-TIME.md)
- **Look back** — revisit earlier explanations, worked examples and interactive figures without leaving a lesson. Return to the same question with your draft answer, selections and hints intact.
- **Preview and look through** — preview any course or lesson without touching saved progress, or click any finished lesson to look straight through its key takeaways, teaching screens, interactive figures and explanations without redoing it from scratch (with a one-click filter for key ideas and show/hide answers).
- **Spaced review** uses FSRS to schedule 3–5 questions from each finished lesson. Mix courses or focus on one. Try a fresh example, place a pin on a map or write a short Python program. Missed questions return at the end of the session and tomorrow.
- **Private by construction** — no accounts, no tracking, no cookies, no server; progress lives in the learner's browser, can be exported, and syncs between devices either automatically through your own Dropbox (browser-direct, sandboxed to an App folder) or manually with a link or file
- **Works offline** and installs as an app (PWA)
- **No build step, no dependencies** — plain HTML, CSS and JavaScript modules; a lesson is one small file
- **Fits the screen it is on** — one column on a phone, question and interactive side by side on a laptop, larger on a big monitor
- **Read aloud and pronunciation** — listen to any lesson step, hint or explanation using the voices built into your browser or device (with spoken maths and natural sentence pacing), or tap subtly underlined unfamiliar names and technical terms to hear how they are said and see a syllable guide
- **Accessible** — keyboard-operable interactives, screen-reader labels, dark mode, adjustable text size, reduced motion

The mascot is Lem, a ring-tailed lemur who cheers when you get something right and is entirely unbothered when you do not.

**Live site:** <https://learntopia.org> · **Source:** <https://github.com/Domincog/learntopia> · **Support the project:** <https://ko-fi.com/domlincog> ([why and what it pays for](#support-the-project))

## What is inside

45 courses, 327 lessons and about 5,400 interactive steps, all original and freely licensed. Beginner courses assume nothing; intermediate and advanced courses build on them, and **learning paths** show what to take in which order:

- **Mathematics:** Number Sense → Algebra Foundations → Geometry: Shape & Space → Algebra II: Functions & Growth → Trigonometry: Circles & Waves → Calculus in Pictures → Calculus II: The Toolkit
- **Chance & data:** Probability & Chance → Data & Statistics → Probability II: Random Variables → Statistical Inference
- **Programming & algorithms:** Thinking in Code → Algorithms → Python II: Building Programs → Algorithms II: Clever Strategies
- **Machine learning:** How AI Learns → Linear Algebra: Vectors & Matrices → Inside Neural Networks
- **Logic & proof:** Logic & Deduction → The Secret Life of Numbers → Proofs: How to Be Certain
- **Physics:** Physics: Motion & Forces → Physics II: Orbits & Waves
- **World Knowledge:** The World at a Glance → First Worlds: To 500 CE → Crossroads: 500 to 1500 → One World: 1450 to 1800 → The Modern World: 1750 to Today → Around the World: Places and Cultures
- **Health & the Body:** The Body I: Fuel, Air and Blood → The Body II: Control, Defence and Movement → Food and Nutrition → Food Science: Why Food Keeps, Spoils and Changes → Movement and Fitness → Sleep, Stress and Mental Health → Staying Well: Prevention and Everyday Medicine → First Aid: When Minutes Matter
- **Mind & behaviour:** Psychology: How Minds Work → Habits and Motivation: The Science of Follow-Through → Acceptance and Commitment Therapy: Skills for a Flexible Mind
- **Money & work:** Money: Financial Literacy for Real Life → Starting a Small Business: Customers, Costs and Cash

| Course | Level | Lessons | |
|--------|-------|:-------:|--|
| Welcome to Learntopia | Beginner | 2 | Try a lesson, find reviews and keep a backup of your progress. |
| How to Learn Anything | Beginner | 8 | Try different ways to study and check what you remember. |
| Number Sense | Beginner | 10 | Fractions, decimals, percentages and negative numbers, from the ground up. |
| Algebra Foundations | Beginner | 9 | Find the unknown by keeping things balanced. |
| Geometry: Shape & Space | Beginner | 6 | See why the rules of shape are true. |
| Algebra II: Functions & Growth | Intermediate | 7 | Machines that turn numbers into numbers, and the curves they draw. |
| Trigonometry: Circles & Waves | Intermediate | 6 | Measure what you cannot reach, then watch a circle turn into a wave. |
| Calculus in Pictures | Intermediate | 7 | The mathematics of change, without the fog. |
| Calculus II: The Toolkit | Advanced | 6 | The rules and methods that make calculus a working tool. |
| Probability & Chance | Beginner | 8 | Think clearly when things are uncertain. |
| Probability II: Random Variables | Intermediate | 6 | From single events to whole distributions. |
| The Secret Life of Numbers | Beginner | 7 | Primes, remainders and unbreakable codes. |
| Linear Algebra: Vectors & Matrices | Intermediate | 6 | The mathematics of arrows, grids and data. |
| Logic & Deduction | Beginner | 6 | Reason carefully. Enjoy being stumped. |
| Proofs: How to Be Certain | Intermediate | 6 | A thousand examples are not a proof. One good argument is. |
| Aptitude & Cognitive Tests | Beginner | 20 | Mental math, patterns, logic, verbal reasoning and spatial puzzles, built from the ground up. |
| Thinking in Code | Beginner | 7 | Learn to program by reading, predicting and writing real code. |
| Algorithms | Beginner | 6 | Think like a computer scientist. |
| Python II: Building Programs | Intermediate | 6 | From single lines to programs with moving parts. |
| Algorithms II: Clever Strategies | Advanced | 6 | The ideas behind programs that seem to do the impossible. |
| Physics: Motion & Forces | Beginner | 6 | Predict what happens. Then run the experiment. |
| Physics II: Orbits & Waves | Intermediate | 6 | Circles, swings and ripples: motion that repeats. |
| Data & Statistics | Beginner | 6 | Read data without being fooled by it. |
| Statistical Inference | Intermediate | 6 | How to learn about millions from a sample, and know how sure you are. |
| How AI Learns | Beginner | 6 | Open the box and turn the knobs yourself. |
| Inside Neural Networks | Advanced | 6 | How modern AI actually works, one mechanism at a time. |
| The World at a Glance | Beginner | 7 | A map of the planet you can carry in your head. |
| First Worlds: To 500 CE | Beginner | 7 | From the first footsteps out of Africa to Rome and Han China. |
| Crossroads: 500 to 1500 | Intermediate | 7 | Caravans, monsoon winds and the thousand years that linked the Old World. |
| One World: 1450 to 1800 | Intermediate | 6 | Ships join the continents, and nothing stays where it was. |
| The Modern World: 1750 to Today | Intermediate | 7 | Steam, revolutions, world wars and the planet we share now. |
| Around the World: Places and Cultures | Beginner | 8 | Eight regions, their countries, landmarks, languages and ways of life. |
| The Body I: Fuel, Air and Blood | Beginner | 7 | How thirty trillion cells are fed, supplied and kept in balance. |
| The Body II: Control, Defence and Movement | Beginner | 7 | Nerves, hormones, immunity, muscle and bone, and the cycle of life. |
| Food and Nutrition | Beginner | 8 | What food is made of, what your body does with it, and how to eat well without the hype. |
| Food Science: Why Food Keeps, Spoils and Changes | Beginner | 10 | Why bread goes stale, a jar of honey keeps and a tin lasts for years: the science of safe, fresh food. |
| Movement and Fitness | Beginner | 6 | What exercise does to a body, and how to build a habit that lasts. |
| Sleep, Stress and Mental Health | Beginner | 7 | Rest, pressure and the workings of your own mind. |
| Staying Well: Prevention and Everyday Medicine | Intermediate | 8 | Germs, vaccines, medicines, check-ups and the numbers worth knowing. |
| First Aid: When Minutes Matter | Beginner | 6 | What to do before the ambulance arrives. |
| Psychology: How Minds Work | Beginner | 8 | What a century of experiments has found out about seeing, remembering, deciding and getting along. |
| Habits and Motivation: The Science of Follow-Through | Beginner | 8 | Why we put things off, how habits really form, and what helps after a slip. |
| Acceptance and Commitment Therapy: Skills for a Flexible Mind | Beginner | 9 | A therapy that stops fighting difficult thoughts and feelings, and turns the effort towards what matters. |
| Money: Financial Literacy for Real Life | Beginner | 10 | How pay, prices, debt, saving and investing really work, so that money decisions stop being guesswork. |
| Starting a Small Business: Customers, Costs and Cash | Beginner | 10 | Who it is for, what one sale really earns, and how to test an idea before you bet on it. |

Plus a daily puzzle and a small puzzle arcade (Lights Out, Target Number, Code Breaker, Nonogram), a Python interpreter that runs in the browser, and more than 210 interactive figures that lessons can reuse.

## Run it locally

You need [Node.js](https://nodejs.org) 18 or newer (only to serve the files and run the checks; the site itself has no dependencies).

```bash
node tools/serve.mjs
```

Then open <http://localhost:8080>. Any static file server works as well. (Opening `index.html` directly from disk does not, because browsers refuse to load JavaScript modules from `file://`.)

## Deploy to Cloudflare Pages

The repository root **is** the website. There is nothing to build.

**Option A — connect the Git repository (recommended).** In the Cloudflare dashboard go to *Workers & Pages → Create → Pages → Connect to Git* and choose the repository. Use these build settings:

| Setting | Value |
|---------|-------|
| Framework preset | None |
| Build command | *(leave empty)* |
| Build output directory | `/` |

Every push then deploys automatically, and nothing has to be downloaded or uploaded by hand.

**Option B — command line.** From a clone of the repository, or from an unpacked "Source code" zip of a release:

```bash
npx wrangler pages deploy . --project-name learntopia
```

**Option C — drag and drop.** Download `learntopia-<version>-cloudflare-pages.zip` from the [release](https://github.com/Domincog/learntopia/releases) if available, or build it from the tagged source using the commands below. In the dashboard go to *Workers & Pages → Create → Pages → Upload assets* and drop that zip in as it is. A project made this way cannot be switched to Git later, and a project connected to Git does not take uploads.

The repository folder itself, or the "Source code" zip, does **not** work by drag and drop: that route accepts at most 1,000 files, and the site has more (every lesson is its own file, plus about 440 picture files). Git and Wrangler allow 20,000. The Pages zip is the same site with each course's lessons packed into one file, which brings it under the limit. To build it yourself:

```bash
npm install --no-save esbuild
node tools/pages-bundle.mjs        # dist/pages/ and dist/learntopia-<version>-cloudflare-pages.zip
```

The included [`_headers`](_headers) file sets a strict Content-Security-Policy and sensible caching on Cloudflare Pages. Routing uses the URL hash (`#/courses`), so no redirect rules are needed and the site also works unchanged on GitHub Pages, Netlify or any other static host.

**Custom domain.** The reference site runs at <https://learntopia.org>. That address appears in three places: `siteUrl` in [`src/config.js`](src/config.js), the canonical and Open Graph tags in [`index.html`](index.html), and [`robots.txt`](robots.txt) with [`sitemap.xml`](sitemap.xml). Change them if you host a copy somewhere else, then attach the domain to the Pages project under *Custom domains*.

If you publish the source in a public repository, put its address in `repoUrl` in [`src/config.js`](src/config.js). The app then shows a "Source code" link and a "Suggest an edit" link at the end of every lesson that opens that lesson's file in the repository's web editor. The same file is where you rename the site or configure `dropbox.appKey` (a public OAuth 2.0 PKCE App Key for an App Folder app — no App Secret is ever used).

## Project layout

```
index.html            entry page
sw.js, precache.json  offline support (service worker + list of files to cache)
_headers              Cloudflare Pages response headers
assets/               CSS, fonts, icons, map data (assets/geo, from Natural Earth), body artwork (assets/body)
vendor/               KaTeX (math typesetting), Lucide licence
src/
  app.js              boot, routes, rendering
  config.js           site name, tagline, repository URL, site address, support link
  core/               router, store, scheduler, progress rules, markdown, math engine …
  player/             the lesson player and one renderer per step type
  widgets/            interactive figures (one file each) + kit.js toolkit
  puzzles/            the puzzle arcade
  lang/               mini-Python interpreter for code lessons
  views/              pages (home, courses, review, progress, settings …)
  ui/                 icons, mascot, cover art, shared components
content/
  index.js            the catalog
  courses/<id>/       course.js + lessons/<lesson>.js
  media/<id>/         a course's pictures, with licence and credit records (added only by tools/fetch-image.mjs)
docs/                 guides (authoring, widgets, maps, images, architecture, learning science)
tools/                dev server, content validator, browser smoke test, accessibility audit, image fetcher, generators, the Cloudflare Pages bundle
tests/                unit tests (node:test), including independent re-solving of generated problems
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Write a lesson

Lessons are plain JavaScript objects. Here is a complete question:

```js
{
  id: 'solve-add',
  type: 'numeric',
  review: true,                         // bring it back later, spaced out
  gen: (rng) => {                       // fresh numbers every time
    const x = rng.int(3, 19);
    const a = rng.int(2, 15);
    return {
      text: r`Solve for $x$: $$ x + ${a} = ${x + a} $$`,
      answer: x,
      wrong: [[x + a + a, `You added ${a}. To undo "plus ${a}", subtract it.`]],
      hints: [`What undoes "plus ${a}"?`],
      explain: r`Subtract ${a} from both sides: $x = ${x}$.`,
    };
  },
}
```

- **[How to review a course](docs/COURSE-QUALITY.md)** covers what a beginner needs, the work a question demands and what to revisit after a delay.
- **[docs/AUTHORING.md](docs/AUTHORING.md)** — the lesson recipe, all fourteen step types, formatting, generated problems, review steps
- **[docs/WIDGETS.md](docs/WIDGETS.md)** — the built-in interactive figures and how to write your own
- **[docs/CODE-STEPS.md](docs/CODE-STEPS.md)** — runnable code steps and the mini-Python interpreter

Preview any lesson without affecting saved progress at `#/dev/lesson?course=<id>&lesson=<id>`; `#/dev` lists all author tools (step sampler, widget gallery, time travel for testing spaced review).

## Check your work

```bash
npm test
```

Unit tests for the scheduler, progress rules, math engine, markdown renderer and interpreter.

```bash
npm run validate
```

Checks every lesson: structure, generated variants across many random seeds, formulas that compile, widget references, and a list of quality warnings.

```bash
npm run smoke
```

Plays every lesson in a headless browser at laptop and phone sizes and fails if anything throws, overflows the screen sideways, or if a step's own solution is not accepted by its own check. It also reports which steps need scrolling on a laptop. Needs Playwright:

```bash
npm install --no-save playwright && npx playwright install chromium
```

Use `node tools/lesson-time.mjs --course algebra` to compare the estimated reading and activity time with the listed minutes for each lesson.

Run `node tools/review-smoke.mjs` to check every review question on laptop and phone screens, including course selection, continuing a session and scheduling. Pass a course id to check just that course.

Run `node tools/look-back.mjs` to check Look back in a live lesson, including draft answers, independent sliders, keyboard focus and resuming on a phone or laptop.

Run `node tools/lesson-fit.mjs` to check controls inside lessons at 320px, with default and largest text, and verify keyboard focus and selections on rotation.

```bash
npm run a11y
```

Runs the axe-core accessibility rules (WCAG 2.1 A and AA) on the main pages, on the welcome page with its setup questions, and on every step of every lesson, before and after it is answered. Add `--dark` for the dark theme. Needs Playwright and axe-core:

```bash
npm install --no-save playwright axe-core
```

For a [focused check](CONTRIBUTING.md#set-up), pass `--course` or `--lesson` after npm's `--` separator. For example, `npm run validate -- --lesson algebra/lines` checks one lesson. The same filters work with `smoke` and `a11y`.

Run the following command after editing, adding or removing cached files. The offline version depends on file contents as well as names. The command also updates the review step ids and time estimates, widget gallery index and module preloads in `index.html`.

```bash
npm run precache
```

## Design principles

1. **The learner's time is the scarce resource.** Every screen should earn its place.
2. **Evidence over fashion.** Features exist because research supports them, and [we cite it](docs/LEARNING-SCIENCE.md).
3. **No dark patterns.** No guilt, no artificial scarcity, no engagement tricks. Streaks have rest days. Nothing is for sale.
4. **Local first.** No backend to run, pay for or trust.
5. **Readable code.** No framework and no build means anyone can open a file and see how it works.

## Support the project

Learntopia is free for everyone, with no ads, no tracking and nothing locked away, and it will stay that way. It is an independent project, so its costs are paid out of pocket and by people who choose to chip in:

- **Writing and checking courses.** Lessons are drafted, cross-checked and tested with the help of AI tools that are paid for by use, and every course is reviewed independently afterwards. This is most of the bill: about $200 a month at present.
- **Keeping the site online.** Domain, hosting and bandwidth.
- **Next goal: optional accounts.** A small server so that progress can follow a learner between devices. The site will always work without signing up.

If Learntopia is useful to you, you can help at **<https://ko-fi.com/domlincog>**, once or monthly. To put the numbers in proportion: 40 people giving $5 a month would cover the current costs. Supporters get nothing extra, because nothing is held back from anyone.

Help that costs nothing is just as welcome: tell a friend or a teacher, report a mistake, or write a lesson (see below).

In the app this lives on one page (`#/support`), linked quietly from the sidebar, Settings and "How it works", plus a single short note when a learner finishes a whole course, which they can switch off. There are no pop-ups or banners. The address, the service name and the monthly figure are set in `support` in [`src/config.js`](src/config.js); if you run your own copy, point it at your own page or leave `url` empty and every trace disappears.

## Contributing

Corrections, new lessons, new courses, translations and accessibility improvements are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

- **Code** (everything outside `content/`): [MIT](LICENSE)
- **Lessons** (`content/`): [Creative Commons Attribution-ShareAlike 4.0](LICENSE-CONTENT.md)
- **Pictures** (`content/media/`): each keeps its own licence (public domain, CC0, CC BY or CC BY-SA) and its credit; see [content/media/CREDITS.md](content/media/CREDITS.md)
- **Map data** (`assets/geo/`): Natural Earth, public domain
- **Body artwork** (`assets/body/`): original drawings made for this project, under the MIT licence like the rest of the code
- **Third-party components** (KaTeX, Lucide icons, Fraunces, Atkinson Hyperlegible Next, JetBrains Mono): see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)
