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
      text: 'You started without a Learntopia account. Where does this lesson get saved?',
      shuffle: false,
      options: [
        { text: 'On a Learntopia company server' },
        { text: 'Right inside this web browser on your device', correct: true },
        { text: 'Nowhere — it vanishes as soon as you close the tab' },
      ],
      explain: 'Progress normally stays in this browser after you close the tab. Clearing site data can erase it.',
    },
    {
      id: 'teach-streak',
      type: 'info',
      title: 'Daily goal, streaks and rest days',
      text: `
        Earning points (**XP**) on a day adds one to your **streak**. You can set a daily XP goal in **Settings**. You don’t need to reach it to keep a streak.

        A **rest day** covers a missed day automatically. You start with one and earn another every seven streak days. You can save up to two.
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
      text: 'You have a five-day streak and one rest day saved. You miss tomorrow and practise the following day. What happens?',
      options: [
        { text: 'You use one rest day and keep the streak', correct: true },
        { text: 'The streak starts over', why: 'Banked rest days step in automatically when you miss a day so normal life does not punish you.' },
        { text: 'You need to spend XP', why: 'A rest day is used automatically. You keep the points you earned.' },
        { text: 'You lose your finished lessons', why: 'Even if a streak ever does end after a long break, your finished lessons, XP and reviews stay untouched.' },
      ],
      explain: 'The rest day covers the gap. The next day you practise brings your streak to six.',
    },
    {
      id: 'teach-progress',
      type: 'info',
      title: 'Progress and Settings',
      text: `
        **Progress** shows your practice days and achievements, like finishing a course. In Review you can say how sure you are before you check an answer. Compare your confidence with your results in Progress.

        Use **Settings** to change text size, theme, reading speed or sounds.
      `,
    },
    {
      id: 'match-progress',
      type: 'match',
      review: true,
      title: 'Inside Progress and Settings',
      text: 'Match each feature to its purpose.',
      pairs: [
        ['Achievements', 'Mark a milestone'],
        ['Confidence check', 'Compare certainty with accuracy'],
        ['Text size & Theme', 'Change how lessons look'],
        ['Banked rest days', 'Cover a missed day'],
      ],
      explain: 'In **Progress**, check how often your “Certain” answers were right.',
    },
    {
      id: 'teach-dropbox',
      type: 'info',
      title: 'Automatic sync with Dropbox',
      text: `
        For automatic sync, connect each device to the same Dropbox account.

        1. In **Settings**, open **Sync**.
        2. Choose **Connect Dropbox** and approve access on Dropbox.
        3. Copy the code into Learntopia.
        4. Choose **Finish connecting**.

        Learntopia only has access to \`Apps/learntopia\` in Dropbox.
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
      type: 'choice',
      title: 'Add a second device',
      text: 'Your phone already syncs with Dropbox. You want your computer to stay up to date automatically too. What should you do on the computer?',
      options: [
        { text: 'Open Sync and connect the same Dropbox account', correct: true },
        { text: 'Open Sync and connect a new Dropbox account', why: 'Each account has its own folder. Both devices need to use the same one.' },
        { text: 'Nothing, because the phone will find the computer', why: 'Each device has to be connected once before it can sync.' },
      ],
      explain: 'Both devices then read and update the same Dropbox folder. You can turn off automatic sync or disconnect without losing progress on this device.',
    },
    {
      id: 'teach-manual',
      type: 'info',
      title: 'A link or a file',
      text: `
        Under **Settings**, you can also move progress without Dropbox.

        - To **combine** two devices, open **Sync** and choose **Copy sync link**. Open the link privately on your other device and choose **Merge into this device**.
        - For an offline copy, choose **Export** and save the file somewhere safe.

        :::warn Before you restore
        **Import** replaces progress in this browser with the file. Use Sync to keep progress from both devices.
        :::
      `,
    },
    {
      id: 'bucket-saving',
      type: 'bucket',
      review: true,
      title: 'Pick the right way to save',
      text: 'Match each task to a way to save progress.',
      buckets: ['Dropbox sync', 'Sync link', 'Export / Import file'],
      items: [
        { text: 'Update two devices automatically', bucket: 0 },
        { text: 'Back up to the cloud automatically', bucket: 0 },
        { text: 'Merge two devices once without an account', bucket: 1 },
        { text: 'Send yourself a link for a new phone', bucket: 1 },
        { text: 'Save an offline copy on a USB stick', bucket: 2 },
        { text: 'Restore from a downloaded file', bucket: 2 },
      ],
      explain: 'Use Dropbox for automatic updates, a private Sync link to merge once, or Export for a backup file.',
    },
    {
      id: 'check-backup',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [situation, answer, reason] = rng.pick([
          ['You have new lessons on two devices and no cloud account. How can you keep both sets?', 0,
            'Open a private Sync link from one device on the other and choose Merge into this device.'],
          ['You want a copy on a USB stick before clearing your browser data. What should you do first?', 1,
            'Export downloads a file. Copy it to the USB stick before clearing the browser.'],
          ['You have a backup file and an empty browser on your new computer. How can you restore the file?', 2,
            'Import loads the backup in place of the empty progress here.'],
          ['You want your tablet and phone to stay up to date automatically. What should you set up?', 3,
            'Connect both devices to the same Dropbox account. A link or file carries only one snapshot.'],
        ]);
        return {
          text: situation,
          options: [
            'Send yourself a Sync link',
            'Choose Export in Settings',
            'Choose Import in Settings',
            'Connect Dropbox on both devices',
          ],
          answer,
          explain: reason,
        };
      },
    },
    {
      id: 'check-privacy',
      type: 'multi',
      title: 'Privacy and syncing check',
      text: 'Which statements about saving progress are true?',
      options: [
        { text: 'Dropbox access is limited to Apps/learntopia', correct: true },
        { text: 'Sync combines progress from two devices', correct: true },
        { text: 'Export saves a copy you can keep offline', correct: true },
        { text: 'Import merges a backup with current progress', why: 'Import replaces everything in this browser with the file. Use Sync devices (Dropbox or a Sync link) when you want to combine two devices.' },
      ],
      explain: 'If both devices have new work, use Sync. Import would overwrite one copy.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'After the tour',
      text: 'Suppose you had to replace this device tomorrow. What would you save today?',
      model: 'I’d open **Settings**, choose **Export** and keep the file on another device.',
    },
  ],
  recap: [
    'A rest day covers one missed day. Ending a streak leaves your lessons intact.',
    '**Progress** compares confidence with accuracy. **Settings** controls how lessons look and sound.',
    '**Sync** combines progress. **Export** saves a copy. **Import** replaces progress here.',
  ],
  next: 'Browse **Courses** or try **How to Learn Anything** for more on memory and practice.',
};
