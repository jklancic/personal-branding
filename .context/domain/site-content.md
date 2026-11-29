# Domain: site content

Code: `src/app/` (pages in `home/`, `about/`, `github/`; shell in `app.component.*`),
`src/styles.css`, `src/index.html`, `src/assets/`. Where the data comes from at runtime:
[serving-and-hosting.md](serving-and-hosting.md).

## What it is

Jernej Klancic's personal portfolio. Three pages behind a shared header and footer: a hero with
bio and the latest Medium post, a professional-experience timeline, and the public GitHub
repositories. Everything is in English. Visitors are recruiters and peers.

## Rules

- **Routes:** `/` Home, `/about` About Me, `/github-repos` GitHub. Nav labels exactly `Home`,
  `About Me`, `GitHub`, in that order (pinned by `app.component.spec.ts`). Unknown paths render
  the shell with no page: there is no 404 route.
- **Page title:** `Jernej Klancic | Portfolio` (`index.html` and `AppComponent.title`).
- **Profile links** (one set, used everywhere; pinned by `app.component.spec.ts` for the footer):
  - LinkedIn `https://www.linkedin.com/in/jernej-klancic-profile/`
  - GitHub `https://github.com/jklancic` (also the account whose repos are listed)
  - Medium `https://medium.com/@jernej.klancic` (username `jernej.klancic` in the environments)
  - Email `mailto:jernej.klancic@gmail.com`
  - Decided 2026-11-29: the footer had `linkedin.com/in/jernejklancic` and
    `github.com/jernejklancic`; both were wrong and were fixed to the above.
- **Home hero:** name with "Klancic" in the accent colour, subtitle `Staff Software Engineer`,
  secondary subtitle `Engineering Manager`, two bio paragraphs, buttons `Learn More` (→ `/about`)
  and `See My Work` (→ `/github-repos`).
- **Blog teaser (Home):** requests the newest post only (`size=1`) from the RSS wrapper.
  - Loading: `Loading latest blog post...`
  - Error: `Unable to load the latest blog post. Please try again later.`
  - Empty feed: no card and no status line; the section and its button stay.
  - Missing fields fall back to title `Untitled`, link `#`, date `Undefined`, no tags.
  - The card shows the title as a link (new tab), the categories as tags, and `pubDate` as the
    API sends it, unformatted.
  - The `Discover More Insights` button always links to the Medium profile.
- **About / experience:** cards grouped by employer, newest first; each item has title,
  company, date range (`Month YYYY - Month YYYY` or `- Present`) and one sentence. Ends with the
  LinkedIn card. The current role (Staff Software Engineer, SAP LeanIX, from August 2025) must
  match the Home hero and subtitle.
- **Card headings:** every employer card starts with an `h3` of company type plus one emoji
  (`<span class="card-emoji" aria-hidden="true">`), no Font Awesome icon. Pinned by
  `about.component.spec.ts`:
  - `Corporation 🏢`: SAP LeanIX, from August 2025, with the note that SAP acquired LeanIX.
  - `Unicorn startup 🦄`: LeanIX roles before August 2025; company written `LeanIX`.
  - `Startup 🚀`: GlobaliD, neutrino8.
  - `Small company 🏠`: GoOpti.
  - Decided 2026-11-29 by the user: the LeanIX years before August 2025 count as the startup
    era, and the SAP corporation era starts with the August 2025 role.
- **GitHub page:** `GET https://api.github.com/users/jklancic/repos` (the API's default first
  page, 30 repos, unauthenticated), sorted by `updated_at`, newest first.
  - States: spinner with `Loading repositories...`; error
    `Failed to load repositories. Please try again later.` with a `Try Again` button that
    refetches; `No repositories found.` when the list is empty.
  - A card shows name (link, new tab), stars only when > 0, the description or
    `No description provided`, the language with its dot colour, and `Updated MMM d, yyyy`.
  - Language colours follow GitHub's palette for 15 languages
    (`GithubComponent.getLanguageColor`); any other language gets `#858585`.
- **The look:** dark theme only, warm orange accents. Colours are CSS custom properties on
  `:root` in `src/styles.css` (`--primary #ff7a29`, `--bg #0a0806`, …); components use the
  variables, not raw colours. Fonts: Space Grotesk (headings) and Inter (body) from Google Fonts.
  Logo `assets/images/jk-logo.svg`; favicons `assets/icons/favicon.svg` and `.ico` with a `?v=2`
  cache-buster (bump it when the icon changes).

## Caveats and coupled changes

- A job change touches the About timeline, the Home hero text and subtitles together:
  `.context/skills/update-experience-and-copy.md`.
- The footer copyright year (`© 2026`) is hard-coded; update it in January.
- The GitHub API allows 60 unauthenticated requests per hour per visitor IP; past that the page
  shows its error state. That's accepted: no token goes into a public bundle.
