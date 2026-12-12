/**
 * Site-wide configuration. Rebranding the whole app is a matter of editing
 * this one file (plus the icons in /assets/icons and the <title> in index.html).
 */
export const config = {
  /** Product name shown in the UI. */
  name: 'Learntopia',
  /** One-liner shown under the wordmark. */
  tagline: 'Small steps to big ideas.',
  /** Longer description for the welcome page. */
  description:
    'Free, open-source interactive lessons in math, logic, computer science, science, history, geography, health, psychology and money. ' +
    'No ads, no accounts, no tracking — just learning by doing.',
  /** The mascot's name. */
  mascot: 'Lem',
  /**
   * Where the source lives, e.g. 'https://github.com/you/learntopia'. Leave empty
   * and the "Source code" and "Suggest an edit" links are simply not shown.
   */
  repoUrl: 'https://github.com/Domincog/learntopia',
  /** Branch that "Suggest an edit" links point at. */
  repoBranch: 'main',
  /** Public address of the site, without a trailing slash (used in share links). */
  siteUrl: 'https://learntopia.org',
  /**
   * Voluntary support. Everything in the app stays free; this only powers the
   * "Support" page and the quiet links to it. Leave `url` empty (for example
   * in a fork) and every trace of it disappears.
   */
  support: {
    /** Where people can chip in. */
    url: 'https://ko-fi.com/domlincog',
    /** Name of that service, as shown on the button. */
    platform: 'Ko-fi',
    /**
     * Rough running cost per month in US dollars, shown on the Support page so
     * that people can see what their help amounts to. 0 hides the figure.
     */
    monthlyCost: 200,
  },
  /**
   * Widgets that stay in the code base but are switched off. A lesson may not use one (the validator
   * refuses it), and if one is asked for anyway the app shows a short notice in its place. They remain
   * in the widget gallery (#/dev/widgets) so that they can be examined and improved.
   *
   * 'body-map' draws the organs of the body in code. Shapes like these are easy to get subtly wrong,
   * so until people who know anatomy have checked and refined the drawings, lessons show published
   * pictures instead, with their parts highlighted (see docs/BODY.md and docs/IMAGES.md).
   * Take a name out of this list to switch that widget on again.
   */
  disabledWidgets: ['body-map'],
  /**
   * Optional Dropbox sync (OAuth 2.0 PKCE, browser-direct, App Folder only).
   * No server and no App Secret are used. When `appKey` is set, learners can
   * connect Dropbox with one click on #/sync; when empty, self-hosters can
   * enter their own Dropbox App Key on that page or set it here.
   *
   * `redirectUris` lists origins registered under OAuth 2 in the Dropbox App
   * Console. On any other origin (or inside an installed standalone PWA), the
   * flow automatically falls back to Dropbox's copy-paste authorization code
   * (like Joplin), so forks, preview URLs and local servers work too.
   */
  dropbox: {
    /** Public Dropbox App Key (client_id). Never put an App Secret here. */
    appKey: '1i5xqlvqgchicsd',
    /** Name of the Dropbox App Folder under /Apps/ shown in UI copy. */
    folderName: 'learntopia',
    /** Single progress file stored inside the sandboxed Apps/<folderName> folder. */
    filePath: '/learntopia-progress.json',
    /**
     * Optional registered OAuth 2 redirect URIs (exact origin + pathname).
     * Left empty by default so every origin (learntopia.org, localhost, forks,
     * installed PWAs) uses Dropbox's copy-paste authorization code flow (like
     * Joplin) with zero redirect-URI setup required. Add 'https://learntopia.org/'
     * here if you also register it in the Dropbox App Console for one-click redirect.
     */
    redirectUris: [],
  },
  /** Semantic version of the app shell. */
  version: '1.14.2',
  /**
   * localStorage key for all learner data. Bump only with a migration. (It
   * keeps the project's working name so that progress saved before the site
   * was named Learntopia is not lost.)
   */
  storageKey: 'lemma:v1',
};

/** The repository address without a trailing slash, or null when none is configured. */
export function repoLink() {
  const url = String(config.repoUrl || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//.test(url) ? url : null;
}

/** The address of the support page on the donation service, or null when none is configured. */
export function supportLink() {
  const url = String((config.support && config.support.url) || '').trim();
  return /^https:\/\//.test(url) ? url : null;
}

/**
 * A link that opens `path` (relative to the repository root) in the host's
 * web editor, so a reader can propose a fix without cloning anything.
 * Knows GitHub, GitLab and Forgejo/Gitea (Codeberg); for other hosts it
 * falls back to the repository page. Null when no repository is configured.
 */
export function editLink(path) {
  const repo = repoLink();
  if (!repo) return null;
  const file = String(path).replace(/^\/+/, '');
  const branch = encodeURIComponent(config.repoBranch || 'main');
  if (/\/\/(www\.)?github\.com\//.test(repo)) return `${repo}/edit/${branch}/${file}`;
  if (/gitlab/.test(repo)) return `${repo}/-/edit/${branch}/${file}`;
  if (/codeberg\.org|gitea|forgejo/.test(repo)) return `${repo}/_edit/${branch}/${file}`;
  return repo;
}
