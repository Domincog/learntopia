# My World

Open **My World** in the sidebar or **World** in the phone tab bar. Lem waits on the first jetty. Finishing a lesson builds a landmark and plants flowers for the ideas saved for review. There is nothing to collect or manage.

## Exploring

- Select a building, step between landmarks or search **Landmarks** by lesson, course or building. **Ready for review** opens that list with the **Due** filter on. A small clock marks each garden that has due ideas.
- **Look through** opens the existing read-only lesson browser. **Review** starts an ordinary review limited to that lesson and the learner’s chosen session size. It uses the usual queue order, grading, feedback and spacing.
- Drag, pinch, use the zoom buttons or focus the map and use the arrow keys, `+`, `−` and `0`. The button beside the lesson title centres its landmark. **Show whole world** fits every island.
- **History** starts before the first lesson. Play, pause, drag the slider or step one lesson at a time. Long histories advance in groups during playback. Every completion remains available on the slider. **Present** returns to today’s gardens.
- **Settings → My World** controls visibility and the separate after-lesson and after-review updates. Turning the map off hides its navigation and both updates. Learning carries on as usual. Turning it back on includes everything learnt while it was hidden.

## What determines the landscape

`buildWorld(state, now)` reads the same document as the course lists and review queue. It never writes to the store. A save from before My World works immediately. Export, import, manual sync, Dropbox sync, progress reset and undo all operate on the underlying progress. The three display settings use the existing device settings convention. They are in a full backup and stay local during progress merges.

| Saved fact | Effect |
| --- | --- |
| First completion of a lesson | Its own building and garden, in first-completion order |
| First lesson in a course | A new island, with architecture and planting drawn from the subject |
| Further lessons | More paths and buildings, then another island after seven sites |
| Last outstanding lesson of a course | Bunting in the village and a balloon over the first island |
| Repeated completions and scheduled reviews | Lamps, fuller flower beds and visiting butterflies or fireflies |
| Puzzles solved | Extra boats at the jetty and around the islands, drawn from the daily activity records |

Lesson keys break timestamp ties. Older records fall back to the last completion when the first date is missing. Unfinished attempts have no building. Retired lessons retain a place without a link to missing content. History uses the dates the app actually has. It replays construction and leaves present-day weather, later visits and boats out of earlier frames.

The first lesson on an island seeds its artwork and position. Each new island occupies an empty neighbour on an offset hexagonal grid. Related courses and prerequisites are preferred. Every new island joins an earlier one by a bridge. Adding unplayed content, reordering the catalog and appending later completions leave earlier sites in place. An explicit reset, a merge that adds older history or a change to course relationships can change the reconstruction. Keep stable course and lesson ids, the order of existing sprite rectangles and the seed and placement rules when extending the map.

## Remembering and restoration

The scheduler remains the only authority on due dates. `weather` returns zero until `isDue` becomes true. It then starts at 0.16 and approaches 1, closing half the remaining gap every half-interval, bounded to 3–30 days. The effect stays local. Each due idea dries its own flowers. The mean across the lesson affects colour, ivy and fallen leaves. Buildings, paths and bridges always remain. Courses paused in the learning rotation keep their schedules.

`finishLesson` and `applyReview` report a repair only when a previously due card moves into the future. A miss scheduled for tomorrow qualifies. Early practice and newly created cards do not. Warm-ups, replays and review sessions pass the repaired ids into the existing summary. The optional postcard checks the live schedule again, groups repairs by landmark and links to a tour with the relevant lesson keys in the URL fragment. The fragment stays in the browser. No review answers, personal profile or extra history are sent or saved by the map.

## Rendering and maintenance

- `src/views/world.js` owns the directory, details, timeline and lifecycle. Search, lesson links, review status and history work even if the illustration fails. Scenery follows reduced-motion settings and has a pause button.
- `src/world/scene.js` owns input, the camera and two viewport-sized canvases. It caches visible villages within a pixel budget, lowers resolution and frame rate on constrained devices, and stops rendering when hidden or off screen. The route disposer removes observers, timers and listeners.
- `paint.js` draws terrain, bridges, paths, vegetation and landmarks. `sea.js` draws the water, boats, birds and highlights. `atlas.js` records source rectangles in pixels, anchored at the bottom centre. The five local WebP sheets in `assets/world/` were generated for this feature with OpenAI image generation. Lem uses the existing mascot artwork. These decorative assets are separate from the sourced illustrations in lesson content.
- The summary imports `postcard.js` on demand and uses SVG crops of the same buildings and flowers. Its main action works while the optional import is still loading. Regenerate the service worker manifest with `npm run precache` after changing any shipped code or art. All five sheets are available on a first offline visit after installation.

## Checking a change

Run `npm run check` for the unit suite and catalog validation. The focused tests in `tests/my-world.test.mjs` cover scheduling boundaries, partial restoration, replay, old saves, two-way merges, reset and undo, layout growth and hit testing.

With the optional browser tools installed as described in the [README](../README.md#check-your-work), run the following from the repository root.

```sh
npm run precache
node tools/world.mjs
npm run smoke -- --app
npm run smoke -- --course getting-started
npm run a11y -- --pages
npm run a11y -- --pages --dark
```

Set `SHOTS` to a directory when running `tools/world.mjs` to capture the lesson, due, restored, combined and wide views for inspection. Check the first island, a full village, mixed due dates and a large world in both themes. Check the close-up and overview, a small phone with large text, keyboard-only navigation and reduced motion. The browser regression uses isolated storage and simulated time. It also blocks optional downloads and verifies a first offline visit through the service worker.
