# Architecture

Learntopia is a static, local-first web app: HTML, CSS and native JavaScript modules, with no framework, no bundler and no backend. This note explains how the pieces fit, and why.

## The shape of the system

```
                 ┌────────────────────────── browser ──────────────────────────┐
 index.html ───► │ src/app.js                                                   │
                 │   ├─ core/router.js      hash routes  →  views/*.js          │
                 │   ├─ core/store.js       one JSON document in localStorage   │
                 │   ├─ ui/shell.js         sidebar / tab bar                   │
                 │   └─ views/lesson.js ──► player/player.js                    │
                 │                            ├─ player/types/*.js  (step UIs)  │
                 │                            └─ widgets/*.js        (figures)   │
                 │ content/index.js  → courses/<id>/course.js   (loaded at boot)│
                 │                   → courses/<id>/lessons/*.js (on demand)    │
                 │ sw.js             offline cache                              │
                 └──────────────────────────────────────────────────────────────┘
```

There is no server-side state at all. Deploying is copying files.

## Where a change belongs

- **First paint and settings.** `src/boot.js` runs synchronously in the document head. It reads the saved theme, motion and text size before the app loads. Keep those defaults in sync with `core/store.js` and `applySettings()` in `src/app.js`. The classic script runs before deferred modules so returning learners see their chosen theme immediately.
- **Page lifetime.** Register cleanup for listeners, timers and players with `ctx.d` as you create them. A route change or a live view refresh can replace a view while its asynchronous `render()` is still running. When the older result arrives, `src/app.js` discards it and runs any cleanup registered since the view was removed.
- **Loading lessons.** `core/content.js` imports a single lesson on demand. The optional drag-and-drop packager rewrites that exact import and its normalization call in the output copy. If you edit `loadLesson()`, check step 3 of [pages-bundle.mjs](../tools/pages-bundle.mjs) and [build the Pages zip](../README.md#deploy-to-cloudflare-pages) as well as testing the source site.

When comparing two Pages builds, use the same output path relative to the working directory. esbuild includes that path in source comments, which also affect the offline cache version.

## Decisions and their reasons

**No build step.** Source files are the deployed files. Anyone can view source, edit a lesson in a text editor and reload. The costs are many small HTTP requests (fine over HTTP/2 and cached by the service worker; `index.html` preloads every module the first screen needs, a list that `tools/gen-precache.mjs` writes from the import graph, so they are fetched in one round instead of level by level) and no TypeScript or JSX; we consider that a fair trade for a project whose main contributors are meant to be teachers and curious learners.

**No framework.** Views build DOM nodes with a 40-line hyperscript helper (`h()` / `s()` in `core/dom.js`). Dashboard views are marked `live` and are simply re-rendered when the store changes; the lesson player manages its own DOM imperatively. The app is small enough that this stays readable.

**Hash routing.** `#/course/algebra` works on every static host with zero configuration and survives being opened from a subdirectory. The router gives each history entry a key (kept in `history.state`); `app.js` remembers the scroll position under that key, so Back, Forward and a reload return to where the reader was, while a link always opens a page at its top.

**Local-first data.** Everything a learner does is one JSON document under the `lemma:v1` key in `localStorage` (see `defaultState()` in `core/store.js`). There are no accounts and no Learntopia server. Two devices can sync either manually by handing each other a snapshot (`core/sync.js`, the `#/sync` page — a link whose fragment carries the compressed snapshot, or a file) or automatically through the learner's own Dropbox (`core/dropbox-api.js` and `core/dropbox-sync.js`). Dropbox sync runs purely in the browser via OAuth 2.0 PKCE (no backend, no App Secret), keeps its credentials in a separate `lemma:dropbox:v1` key so tokens never leak into backups or sync links, and stores one JSON progress file inside a sandboxed App Folder (`Apps/Learntopia`). Both paths use the same lossless `mergeStates()` merge — keeping the further-along side of every lesson, review item, day, reset and course priority — and Dropbox uploads check the file's revision (`rev`) with automatic re-merge on conflict. Export and import (Settings) remain as a whole-document backup and restore. `migrate()` upgrades older documents; bump `SCHEMA_VERSION` when the shape changes.

**Content as code.** A lesson is an ES module exporting a plain object. Using JavaScript rather than JSON or Markdown lets a step carry a problem *generator* (`gen(rng)`) and a `check(state)` function for interactive steps. `player/normalize.js` turns the forgiving authoring format into the strict shape the player needs and produces clear error messages; the command-line validator reuses exactly that code.

**Convention over registries.** A widget spec `{ type: 'number-line' }` loads `src/widgets/number-line.js`; a lesson loads from `content/courses/<course>/lessons/<lesson>.js`. Adding a widget or a lesson never requires editing a central table (a course needs one line in `content/index.js`).

## Core modules (`src/core`)

| Module | Responsibility |
|--------|----------------|
| `dom.js` | `h()`/`s()` element builders, `disposer()` for cleanup, `announce()` for screen readers |
| `router.js` | Hash router with `:params` and query strings; a key per history entry |
| `store.js` | Load / save / migrate / export / import the learner document; change subscriptions |
| `sync.js` | Snapshots for syncing devices: clean untrusted data, pack and compress into a link, read a link or file, merge two documents |
| `dropbox-api.js` | Pure, zero-DOM Dropbox OAuth 2.0 PKCE and API v2 client + conflict-safe two-way sync engine |
| `dropbox-sync.js` | Browser coordinator for optional automatic Dropbox sync (lazy-loaded only when connected or setting up) |
| `dates.js` | Local-day keys and the app clock (shiftable for testing) |
| `rng.js` | Seeded random numbers (mulberry32) |
| `srs.js` | The review scheduler (FSRS model): `schedule()`, `retrievability()`, `gradeFrom()`, `interleave()` |
| `progress.js` | XP, levels, daily goal, streaks with rest days, finishing lessons, resetting lessons, applying reviews, summaries |
| `rotation.js` | Membership, pause state and priorities for Your courses. Home and the lesson summary share `nextActiveCourse()` |
| `achievements.js` | Achievement definitions and checks |
| `content.js` | Catalog access and lazy lesson loading |
| `mathexpr.js` | Safe expression parser/evaluator (no `eval`): numeric answers, algebraic equivalence, plotting |
| `mathtex.js` | Expression → TeX for the live preview on algebra answers |
| `markdown.js` | Lesson text: a small Markdown dialect + KaTeX |
| `highlight.js` | Tiny syntax highlighter |
| `audio.js` | Synthesised sound effects (Web Audio; no audio files) |
| `speech.js` | Lesson read-aloud engine (Web Speech API, voice quality ranking, offline fallback) |
| `speech-text.js` | Markdown, KaTeX math and step conversion into natural spoken chunks |
| `pronunciation.js` | Curated pronunciation lexicon and syllable guides for tricky lesson terms |
| `confetti.js` | Canvas confetti |
| `geom.js` | Geometry helpers shared by widgets and lesson checks |

`srs.js`, `progress.js`, `sync.js`, `dropbox-api.js`, `mathexpr.js`, `markdown.js`, `pronunciation.js`, `speech-text.js`, `rng.js`, `normalize.js`, `browse-model.js` and the interpreter have no DOM dependencies and are unit-tested with `node:test`.

## The lesson player (`src/player`)

`createPlayer({ mode, items, … })` runs a queue of steps in one of three modes:

- `lesson` — `attemptsAllowed()` in `steps.js` sets the limit by question type and any explicit `attempts` value. A graded step missed on the first attempt returns at the end for a second look. XP and activity are recorded as you go. On Continue, the next step saves the first-pass results and position. `player/resume.js` matches compatible answers by step ID after an edit, backs up to explain a newly inserted question and restores any remaining second looks. Corrections never replace the first grade. Resume points expire after 14 days.
- `review` — one attempt per item, optional confidence rating; results go to the scheduler via `onResult`.
- `preview` — `#/dev/lesson?course=algebra&lesson=lines` runs the interactive player without saving progress or queuing retries. The smoke and accessibility tools use this route.

Alongside the interactive player, `#/course/:courseId/:lessonId` (`views/lesson-browse.js`, backed by `player/browse-model.js`) provides a read-only scrollable look-through and preview view of any lesson: key takeaways (`recap`), lazy-mounted figures and interactive widgets, an "All steps / Key ideas" filter, toggleable answers and explanations (open by default on completed lessons, tucked away by default on previews), and lesson-to-lesson course navigation. Nothing in this view touches saved progress.

For each step the player resolves generators with a seeded rng (`resolveStep`), mounts figures (widgets), then asks the step type's **renderer** for a controller:

```
renderer(step, env) → { el, check(), reveal(), lock(), retry?(), focus?(), onKey?(), solve?(), destroy?() }
```

`check()` returns `{ correct, message }`, `{ invalid, message }` (unreadable input; no attempt used) or `{ ungraded }`. The player owns everything around that: the Check/Continue button, verdicts, hints, explanations, attempts, keyboard shortcuts, sounds, XP and the retry queue. Renderers are small (40–120 lines each) and live in `player/types/`.

`solve()` fills in the correct answer; `tools/smoke.mjs` uses it to prove that every step accepts its own solution.

### How a step is laid out

A step is one column on phones and tablets. From 1000px of width the player uses the room a laptop has, which is sideways: a step with something to look at is split into two columns, the prompt (and later the hints and the explanation) on the left, the visual on the right. Nothing is decided per lesson; the player works it out from the step:

| The step has… | Layout on a wide screen (`data-split`) |
|---------------|-----------------------------------------|
| a `figure` | `figure`: figures right, text and answer area left |
| an `interact`, `code` or `order` answer area, or a long choice prompt | `input`: the answer area right, text left |
| a `bucket` or `match` board, or picture options | `board`: one wide column, the board using the full width |
| none of these | one centred column |

The right-hand column (`.step-side`) is a real element only in the split layout; everywhere else it is `display: contents`, so the single-column order stays natural.

Height is the scarce dimension on a laptop, and CSS cannot know how tall a widget's sliders are, so the player measures (`fitSide()` in `player.js`): it gives every kit-framed drawing the height that is actually free (`--w-fit-h`, turned into a width by `.w-frame.w-fit`), moves the controls *beside* the drawing when stacking them still does not fit (`.w-frame.is-row`), and keeps the column in view while the prompt scrolls when the column fits (`.is-sticky`). On short windows (`max-height: 820px`) spacing and type tighten a little; on large, tall monitors the whole interface is scaled up through the root font size (`--screen-scale`).

`tools/smoke.mjs` plays every lesson in a 1366 × 700 window and on a phone, fails on sideways overflow in either, and reports which steps need scrolling on the laptop before they can be answered.

## Widgets (`src/widgets`)

A widget module default-exports `create(spec, env) → { el, getState, setState, setReadOnly, destroy }`. `kit.js` provides the shared pieces: a framed SVG canvas, coordinate planes and axes, draggable handles with keyboard support, sliders, readouts, an animation loop and theme colours. Widgets expose **facts** (`getState()`); lessons decide what counts as correct (`check(state)`). See [WIDGETS.md](WIDGETS.md).

## Spaced review

On completion, each graded `review: true` question gets a schedule keyed by course, lesson and step id. The first grade comes from performance in the lesson. `tools/gen-precache.mjs` writes these ids and estimated seconds per question to `src/core/review-steps.js`. When opening, importing or replacing a save, the store uses this index to add missing cards for dated, completed lessons. Existing cards keep their history. Overdue additions are spread across days in batches of the learner's session size.

`progress.reviewCandidates()` selects due items or early practice within the requested course or across the catalog. `srs.interleave()` rotates through courses and lessons, starting with the weakest predicted recall in each group. `content.loadReviewItems()` fills the session from this list. A failed download leaves the schedule intact. A warm-up uses the same confidence setting for up to two due questions from completed lessons. It gives the first slot to this course if possible. One question can come from an explicitly linked earlier skill in [content/warmups.js](../content/warmups.js). The player updates that question under its original ID. Skipping leaves the cards alone.

Only the first pass updates the schedule. A miss, including “I don’t know”, leads to a second look and another check tomorrow. A correct answer with a hint, a guess, a retry or a look back before answering also calls for a check tomorrow, even during early practice or a lesson replay. Partial credit cannot raise stability. An independent correct early answer leaves the schedule unchanged. Due dates use local calendar days.

Use `#/dev/time` to move the app clock forward and watch reviews come due.

## Offline

`sw.js` serves same-origin requests network-first with a cache fallback (so deployments are never stuck behind a stale cache), fonts and vendored libraries cache-first, and on install downloads everything listed in `precache.json`. Regenerate that list with `node tools/gen-precache.mjs` (the same command rewrites the preload list in `index.html` and the widget gallery index; a unit test fails when the preload list is stale). Two kinds of file are deliberately left out of that list and cached the first time they are used instead: the photographs under `content/media/` (cache-first, with the content hash in the address; opening a lesson also fetches the small copies of its pictures so that it works offline afterwards) and the detailed map layers in `assets/geo/` that the `world-map` widget imports on demand. The service worker is not registered on `localhost` unless you set `localStorage['lemma:sw'] = '1'`, to keep development free of caching surprises.

## Styling

`assets/css/tokens.css` defines every colour, size and radius as a custom property, once for light and once for dark. Components, widgets and SVG figures use only those tokens, which is how the theme switch reaches inside every interactive. Sizes are in `rem`: the root size follows the reader's text-size setting and grows a little on large monitors, and everything follows it. Artwork (covers, thumbnails) is sized in `var(--px)` instead, which follows the monitor but not the text setting, so that larger text gets more room rather than larger pictures. The look: warm paper background, ink outlines, flat fills, hard offset shadows on things you can press.

## Security and privacy

- No third-party requests by default: fonts, KaTeX and icons are vendored, and the Dropbox sync module is not even loaded unless the learner connects Dropbox.
- `_headers` sets a strict Content-Security-Policy (`default-src 'self'`; `connect-src` additionally permits `https://api.dropboxapi.com` and `https://content.dropboxapi.com` for optional Dropbox sync; inline *styles* are allowed because KaTeX needs them; inline scripts are not).
- Lesson text is HTML-escaped before formatting; links are restricted to `http(s)`, `mailto` and in-app routes.
- Learner-written code runs in an interpreter written in JavaScript with step and depth limits; it has no access to the page or the network.

## Testing

| Command | What it covers |
|---------|----------------|
| `npm test` | Pure logic: scheduler, progress rules, math engine, markdown, interpreter |
| `npm run validate` | Every lesson's structure, generators (many seeds), TeX, widget references, quality warnings |
| `npm run smoke` | Every lesson played in a real browser at laptop and phone size; every solution checked against its own check; a report of steps that need scrolling on a laptop |
| `npm run a11y` | axe-core accessibility rules on the main pages, the welcome page and its setup questions, and on every lesson step, before and after answering |
