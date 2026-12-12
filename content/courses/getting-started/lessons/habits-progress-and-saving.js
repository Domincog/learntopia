// Welcome to Learntopia · Lesson 2 · Streaks, Progress & Saving Your Work

const STREAK_SVG = `
  <text x="210" y="18" text-anchor="middle" class="fig-label-sm text-muted">One week on your Home screen</text>
  <line x1="36" y1="54" x2="384" y2="54" class="stroke-hair" stroke-width="3" stroke-dasharray="4 4"/>

  <circle cx="36" cy="54" r="18" class="fill-orange-soft stroke-orange" stroke-width="2.5"/>
  <path d="M29 54 l5 5 l10 -11" fill="none" class="stroke-orange" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="36" y="88" text-anchor="middle" class="fig-label-sm text-muted">Mon</text>

  <circle cx="94" cy="54" r="18" class="fill-orange-soft stroke-orange" stroke-width="2.5"/>
  <path d="M87 54 l5 5 l10 -11" fill="none" class="stroke-orange" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="94" y="88" text-anchor="middle" class="fig-label-sm text-muted">Tue</text>

  <circle cx="152" cy="54" r="18" class="fill-orange-soft stroke-orange" stroke-width="2.5"/>
  <path d="M145 54 l5 5 l10 -11" fill="none" class="stroke-orange" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="152" y="88" text-anchor="middle" class="fig-label-sm text-muted">Wed</text>

  <circle cx="210" cy="54" r="18" class="fill-orange-soft stroke-orange" stroke-width="2.5"/>
  <path d="M203 54 l5 5 l10 -11" fill="none" class="stroke-orange" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="210" y="88" text-anchor="middle" class="fig-label-sm text-muted">Thu</text>

  <circle cx="268" cy="54" r="18" class="fill-blue-soft stroke-blue" stroke-width="2.5" stroke-dasharray="5 3"/>
  <text x="268" y="59" text-anchor="middle" class="fig-label-sm text-blue">Rest</text>
  <text x="268" y="88" text-anchor="middle" class="fig-label-sm text-blue">Fri</text>

  <circle cx="326" cy="54" r="18" class="fill-orange-soft stroke-orange" stroke-width="2.5"/>
  <path d="M319 54 l5 5 l10 -11" fill="none" class="stroke-orange" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="326" y="88" text-anchor="middle" class="fig-label-sm text-muted">Sat</text>

  <circle cx="384" cy="54" r="18" class="fill-surface stroke-ink-3" stroke-width="2" stroke-dasharray="3 3"/>
  <text x="384" y="88" text-anchor="middle" class="fig-label-sm">Today</text>

  <rect x="130" y="100" width="212" height="24" rx="12" class="fill-blue-soft stroke-blue" stroke-width="1.5"/>
  <text x="236" y="116" text-anchor="middle" class="fig-label-sm text-blue">Busy day covered — streak stays safe</text>
`;

const DROPBOX_SVG = `
  <rect x="10" y="28" width="106" height="72" rx="12" class="fill-surface stroke-ink" stroke-width="2.5"/>
  <text x="63" y="59" text-anchor="middle" class="fig-label">Your phone</text>
  <text x="63" y="79" text-anchor="middle" class="fig-label-sm text-muted">in browser</text>

  <rect x="148" y="14" width="144" height="100" rx="12" class="fill-blue-soft stroke-blue" stroke-width="2.5"/>
  <text x="220" y="44" text-anchor="middle" class="fig-label text-blue">Your Dropbox</text>
  <rect x="160" y="56" width="120" height="24" rx="6" class="fill-surface stroke-blue" stroke-width="1.5"/>
  <text x="220" y="72" text-anchor="middle" class="fig-label-sm fig-mono">Apps/learntopia</text>
  <text x="220" y="99" text-anchor="middle" class="fig-label-sm text-blue">Only this folder</text>

  <rect x="324" y="28" width="106" height="72" rx="12" class="fill-surface stroke-ink" stroke-width="2.5"/>
  <text x="377" y="59" text-anchor="middle" class="fig-label">Computer</text>
  <text x="377" y="79" text-anchor="middle" class="fig-label-sm text-muted">in browser</text>

  <path d="M120 64 H144 M126 58 L120 64 L126 70 M138 58 L144 64 L138 70" fill="none" class="stroke-ink" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M296 64 H320 M302 58 L296 64 L302 70 M314 58 L320 64 L314 70" fill="none" class="stroke-ink" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

  <text x="220" y="132" text-anchor="middle" class="fig-label-sm text-muted">Talks straight to your Dropbox — no Learntopia server</text>
`;

export default {
  id: 'habits-progress-and-saving',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Where does your progress live?',
      text: `
        You did not create a username, password or account to start Learntopia.

        **So where is your progress being saved right now?**
      `,
      shuffle: false,
      options: [
        { text: 'On a Learntopia company server' },
        { text: 'Right inside this web browser on your device', correct: true },
        { text: 'Nowhere — it vanishes as soon as you close the tab' },
      ],
      explain: `
        Your progress is saved right inside **this web browser on your device**, so it stays here when you come back — with no account and no tracking.
        In a moment you will see the easy ways to back it up or keep two devices in sync.
      `,
    },
    {
      id: 'teach-streak',
      type: 'info',
      title: 'Daily goal, streaks and rest days',
      text: `
        Little and often beats cramming. Learntopia tracks your rhythm gently on **Home** and **Progress**:

        - **Daily goal.** Every answer and finished lesson earns **XP** (points) that fill today's ring. You can change your daily target anytime in **Settings**.
        - **Streak.** Practising on any day adds 1 to your streak.
        - **Rest days.** Life gets busy. You start with **1 rest day banked**, and earn another every 7 days in a row (up to 2 banked). Miss a day and a rest day covers it automatically so your streak stays safe.
      `,
      figure: {
        type: 'svg',
        viewBox: '0 0 420 130',
        maxWidth: 440,
        content: STREAK_SVG,
        alt: 'A seven-day strip from Monday to Today. Monday through Thursday and Saturday are checked off, Friday is marked as a Rest day, and a note says the streak stays safe.',
      },
    },
    {
      id: 'check-rest',
      type: 'choice',
      review: true,
      text: 'You have a 5-day streak and **1 rest day banked**. Tomorrow gets hectic and you do not open Learntopia at all, then you practise again the day after. **What happens to your streak?**',
      options: [
        { text: 'Your banked rest day covers the missed day and your streak stays alive', correct: true },
        { text: 'Your streak resets to zero right away', why: 'Banked rest days step in automatically when you miss a day so normal life does not punish you.' },
        { text: 'You have to pay or watch an ad to rescue your streak', why: 'Learntopia is completely free with no ads or paid freezes — rest days are built in and earned by showing up.' },
        { text: 'Your finished lessons are erased along with the streak', why: 'Even if a streak ever does end after a long break, your finished lessons, XP and reviews stay untouched.' },
      ],
      explain: `
        Up to 2 banked rest days cover missed days automatically. And even if a streak ever ends after a longer break, nothing you learned is ever erased.
      `,
    },
    {
      id: 'teach-progress',
      type: 'info',
      title: 'Achievements, confidence and Settings',
      text: `
        Open **Progress** (or **Me** on a phone) whenever you want to look back at how far you have come:

        - **Levels & activity.** Your total XP, focused time and a day-by-day calendar of active days.
        - **Achievements.** Quiet milestones for real habits — finishing your first lesson, completing a course, keeping a streak, or growing a month-long memory.
        - **Confidence check.** During reviews you can rate *Guessing*, *Fairly sure* or *Certain* before checking. Progress compares how sure you felt with how often you were right.

        :::tip Make it comfortable in Settings
        Switch between **Light and Dark theme**, make the **text larger**, adjust **reading speed**, or turn sounds off. Lessons you have opened also keep working **offline**.
        :::
      `,
    },
    {
      id: 'match-progress',
      type: 'match',
      title: 'Inside Progress and Settings',
      text: 'Match each feature with what it helps you do.',
      pairs: [
        ['Achievements', 'Mark real milestones like your first lesson or a 7-day streak'],
        ['Confidence check', 'Compare how sure you feel with how often you are right in reviews'],
        ['Text size & Theme', 'Make lessons easier on your eyes in Settings'],
        ['Banked rest days', 'Keep your streak safe when you miss a busy day'],
      ],
      explain: `
        Everything in Progress and Settings is designed to support a calm, lasting habit — never to nag or rush you.
      `,
    },
    {
      id: 'teach-dropbox',
      type: 'info',
      title: 'Option 1: Automatic sync with Dropbox',
      text: `
        Because Learntopia has **no account and no server**, your progress lives inside this browser. If you use both a phone and a computer — or want an automatic backup — you can connect a free **Dropbox** account in four quick steps:

        1. Open **Settings** and tap **Sync** (under *Your data*).
        2. Tap **Connect Dropbox** and sign in to approve access on Dropbox's page.
        3. **Copy the code** Dropbox shows you and **paste it** into Learntopia.
        4. Tap **Finish connecting**. Repeat on your other device if you have one.

        Learntopia can only see **one dedicated folder** (\`Apps/learntopia\`) — never any other files in your Dropbox — and merges progress from each device without throwing anything away.
      `,
      figure: {
        type: 'svg',
        viewBox: '0 0 440 140',
        maxWidth: 460,
        content: DROPBOX_SVG,
        alt: 'Diagram showing Your phone and Computer each talking directly to one folder named Apps/learntopia inside Your Dropbox, with no Learntopia server.',
      },
    },
    {
      id: 'order-dropbox',
      type: 'order',
      title: 'Walk through Dropbox sync',
      text: 'Put the four steps for turning on automatic Dropbox sync in order, from first to last.',
      labels: ['First', 'Last'],
      items: [
        'Open Settings and tap Sync',
        'Tap Connect Dropbox and approve access',
        'Copy the code Dropbox shows and paste it into Learntopia',
        'Tap Finish connecting',
      ],
      explain: `
        Once connected, Learntopia syncs quietly whenever you finish a lesson or review. You can switch off Automatic sync or Disconnect anytime without losing your saved progress.
      `,
    },
    {
      id: 'teach-manual',
      type: 'info',
      title: 'No Dropbox? Two easy manual ways',
      text: `
        You never need Dropbox. Two built-in options work with no cloud account at all:

        - **One-time Sync link** (*Settings → Sync*): Tap **Copy sync link**, send the link to yourself (in a text, email or note), and open it on your other device. Tap **Merge into this device** to combine both sides — with an **Undo** button if you change your mind.
        - **Backup file** (*Settings → Back up*): Tap **Export** to download one small progress file you can save anywhere (your computer, phone or a USB drive). Later, tap **Import** and pick that file to restore everything.

        :::warn Merge vs. Import
        **Sync (Dropbox or a Sync link)** *combines* two devices, keeping whichever side is further along. **Import** *replaces* everything in this browser with the backup file.
        :::
      `,
    },
    {
      id: 'bucket-saving',
      type: 'bucket',
      review: true,
      title: 'Pick the right way to save',
      text: 'Sort each everyday situation into the option that fits it best.',
      buckets: ['Dropbox sync', 'Sync link', 'Export / Import file'],
      items: [
        { text: 'Keep your phone and computer updated automatically every day', bucket: 0 },
        { text: 'Have an automatic cloud backup without remembering to download anything', bucket: 0 },
        { text: 'Combine progress between two devices once, with no cloud account', bucket: 1 },
        { text: 'Move progress to a new phone by texting a link to yourself', bucket: 1 },
        { text: 'Keep a plain offline backup copy on your computer or a USB stick', bucket: 2 },
        { text: 'Restore your saved progress after clearing browser data or switching browsers', bucket: 2 },
      ],
      explain: `
        **Dropbox sync** is set-and-forget, a **Sync link** is quick for combining two devices by hand, and **Export** saves a plain backup file you control completely.
      `,
    },
    {
      id: 'check-backup',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          {
            situation: 'You are about to get a new laptop and have not connected Dropbox.',
            correct: 'Save a backup file (Settings → Export) or copy a Sync link first so you can bring your progress over',
          },
          {
            situation: 'You are about to clear all site data and cookies in your web browser.',
            correct: 'Connect Dropbox sync or tap Settings → Export first so you have a copy of your progress',
          },
          {
            situation: 'You have been learning on your phone and want to carry on from a tablet too.',
            correct: 'Connect Dropbox on both devices, or open Settings → Sync to send a Sync link to your tablet',
          },
          {
            situation: 'You want to make sure months of finished lessons are safe if your computer ever breaks.',
            correct: 'Turn on Dropbox sync, or occasionally tap Settings → Export and store the backup file somewhere safe',
          },
        ]);
        return {
          text: `${scene.situation} **What keeps your Learntopia progress safe?**`,
          options: [
            { text: scene.correct, correct: true },
            { text: 'Nothing to do — just sign back in to your Learntopia account later', why: 'Learntopia has no accounts or logins; progress stays in your browser until you sync or export it.' },
            { text: 'Bookmark the home page — bookmarks automatically save your lessons and XP', why: 'A bookmark only remembers the web address, not the progress stored in your browser.' },
            { text: 'Start over — Learntopia cannot move or back up progress', why: 'Settings gives you Dropbox sync, one-time Sync links, and Export/Import backup files.' },
          ],
        };
      },
      explain: `
        Because there are no accounts or Learntopia servers, your progress lives in your browser — and **Dropbox sync**, **Sync links** or **Export** keep it safely under your control.
      `,
    },
    {
      id: 'check-privacy',
      type: 'multi',
      title: 'Privacy and syncing check',
      text: 'Which of these are **true** about syncing and backing up your data?',
      options: [
        { text: 'Dropbox sync only accesses one dedicated Apps/learntopia folder, not your other Dropbox files', correct: true },
        { text: 'Syncing two devices merges them and keeps the further-along progress from each', correct: true },
        { text: 'Exporting a backup file works offline with no cloud account needed', correct: true },
        { text: 'Importing a backup file merges it with your current progress instead of replacing it', why: 'Import replaces everything in this browser with the file. Use Sync devices (Dropbox or a Sync link) when you want to combine two devices.' },
      ],
      explain: `
        Use **Sync** whenever you want to merge two devices, and **Export / Import** whenever you want a straightforward backup file to save or restore.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'You are ready to begin',
      text: `
        That is the whole tour!

        **How would you like to keep your progress safe (Dropbox sync, an occasional Export file, or just this device for now) — and which course are you opening next?**
      `,
      model: `
        If you plan to learn on both a phone and a computer, connecting Dropbox under **Settings → Sync** takes about a minute and keeps everything backed up automatically.
        If you prefer staying offline, tapping **Settings → Export** once in a while takes two seconds. Whenever you are ready, jump into your next course!
      `,
    },
  ],
  recap: [
    'A small **daily goal** builds your **streak**, and up to 2 banked **rest days** cover busy days automatically.',
    '**Progress** shows your XP, achievements and confidence checks; **Settings** lets you adjust theme, text size, audio and review pace.',
    'Because Learntopia has no accounts, progress lives in your browser — keep it safe anytime with **Dropbox sync**, a **Sync link** or an **Export** file.',
    'Curious about *why* spacing, retrieval and mixing work so well? Try **How to Learn Anything** under *Start here* whenever you like.',
  ],
  next: 'You have finished the tour! Jump into your chosen courses — or open **How to Learn Anything** anytime for the science behind how memory works.',
};
