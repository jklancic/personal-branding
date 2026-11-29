# Engineering standards (always on)

Rules for every change in this repo. SOPs for specific tasks are listed in `CLAUDE.md`.

## Sources of truth

- The domain files in `.context/domain/` decide behaviour; there is no other spec. Each rule lives
  in one file only.
- If code and a domain file disagree, ask instead of silently following either.
- If the domain file says nothing about a detail, pick the simplest option that fits the rest of
  it, say which one you picked, and write it into the domain file.
- If the implementation has to differ from the domain file, update the file in the same change.
  Never diverge quietly.
- Dated decisions in the domain files ("decided 2026-11-29") are settled. Don't reopen them
  without the user.

## Stack

Angular 22 standalone components, signals for component state, `HttpClient` for the two API
calls, the Angular router, plain component CSS with the design tokens in `src/styles.css`, Font
Awesome icons from a CDN, Vitest through `ng test` with jsdom. Zone.js change detection
(`provideZoneChangeDetection` in `src/main.ts`). No state library, no UI kit, no SSR. Don't add a
second way of doing any of these.

## Layout

- `src/app/<page>/`: one folder per routed page (`home/`, `about/`, `github/`), each a
  component with its template, CSS and spec. `app.component.*` is the shell: header, nav, footer.
- `src/app/app.routes.ts` is the only route table; `src/main.ts` is the only bootstrap and
  provider list.
- `src/environments/`: values that differ between dev and production (the RSS-wrapper URL).
  `angular.json` swaps in `environment.prod.ts` for production builds.
- If shared code appears (a second component needs the same helper), create a shared folder
  under src/app for it, not in one page's folder.

## Angular and TypeScript

- Strict mode and `strictTemplates` are on. No `any`: type API responses with an interface whose
  fields are optional when the API may omit them, and give fallbacks.
- Components are standalone (the default; don't write `standalone: true`), use
  `ChangeDetectionStrategy.OnPush`, `inject()` instead of constructor parameters, and keep
  mutable state in `signal()`s. With OnPush, a plain field set in a `subscribe` callback never
  reaches the page: the spinner stays on.
- Templates use the `@if` / `@for` control flow; `@for` tracks by a stable key (`repo.name`).
  A literal `@` in template text starts a block: write `&#64;`.
- Internal links use `routerLink`; external links use `target="_blank"` with
  `rel="noopener noreferrer"`.
- Log a failed request with `console.error` and show the page's error state; never let a failed
  request leave the page loading.

## Tests that catch the bug

A test counts only if it fails on wrong code.

- **Assert what the visitor sees:** run `fixture.detectChanges()` after flushing the request and
  check the DOM (link text and `href`, the spinner gone), not only the component's signals.
- **Mock HTTP with `HttpTestingController`,** flush both success and an error, and call
  `httpMock.verify()` in `afterEach`.
- **Test both sides and the edges:** an empty response, an item with missing fields, a failure.
- **Put the wrong candidate in the fixture:** sorting tests list the older item first.
- **Pin copy and links that must not change** (nav labels, profile URLs) with exact values.
- **Break it before you trust it:** break the guarded code, see the test fail, restore.

## Privacy, dependencies, runtime

- The only origins the site contacts at runtime: Google Fonts and cdnjs (Font Awesome), both
  from `src/styles.css`; `api.github.com` and `github.githubassets.com` (the GitHub page); the
  Medium RSS wrapper (`environment.mediumRssWrapperUrl`). No analytics, trackers, embeds or other
  third-party scripts. Adding an origin needs the user's OK and goes into this list.
- Requests go through `HttpClient`; raw `fetch`/`XMLHttpRequest` fail the lint gate.
- Ask before adding any npm package, and before upgrading one across a major version.

## Formatting and files

- Prettier: `printWidth` 100, single quotes, LF line endings (`.gitattributes`). Run
  `npm run format` rather than formatting by hand. CRLF warnings from git on Windows are harmless.

## Quality gates

`npm run check` (`scripts/check.mjs`) runs every gate and prints one report. Each gate also has
its own script: `format:check`, `lint`, `dup`, `deadcode`, `test:coverage`, `build`. The
pre-commit hook (`.githooks/`), the PR workflow (`ci.yml`) and the publish workflow
(`docker-publish.yml`) run the full check, so a failing gate blocks the commit and the deploy.

| Gate | Fails when |
|---|---|
| suppression comments | `src/` or `scripts/` contains `prettier-ignore`, `jscpd:ignore`, a `v8`/`c8`/`istanbul ignore`, `@knipignore` or `@ts-ignore`/`-nocheck`/`-expect-error` |
| format | Prettier would change a file in `src/` or `scripts/`, or a root `*.mjs` |
| lint | ESLint reports anything (`--max-warnings 0`; inline disable comments are ignored). It covers: |
| | · complexity > 15, cognitive complexity > 15, nesting > 4, function > 80 lines, file > 500 lines (specs 1000, templates 600) |
| | · `any`, `$any()`, `@ts-` comments, `fetch`/`XMLHttpRequest`/`WebSocket`/`EventSource` |
| | · Angular rules (OnPush, `inject()`), template rules plus template accessibility; skipped or focused tests |
| duplication | jscpd finds a block of ≥ 10 lines or 70 tokens repeated in `src/` (specs excepted) |
| dead code | Knip finds an unused file, export or dependency |
| tests + coverage | a test fails, or statements, branches, functions or lines drop below 99 % |
| build | the production build fails, or goes over a budget (initial 1 MB, a component style 8 kB) |
| prod audit (CI only) | `npm audit --omit=dev` finds a high or critical vulnerability |

- **Fix the code, never the gate.** Thresholds and exceptions live only in the tools' config
  (`eslint.config.mjs`, `.jscpd.json`, `knip.json`, `.prettierrc`, `angular.json`). Those files,
  the check script and the hook are protected by `.claude/settings.json`. If a gate seems wrong
  for a case, stop and ask the user.
- The coverage floor (`angular.json` › `test` › `coverageThresholds`) sits just below the measured
  value (100 % on 2026-11-29). Raise it when coverage rises; never lower it. New code comes with
  the tests that cover it.
- When a gate fails on a long file or a complex function, split along a real seam (a child
  component, a pure helper in the shared folder), not just to move lines around.

## Verification

- `npm run check` passes before a change is done.
- A change you can see on a page, or one that touches routing, Nginx or the Dockerfile, also gets
  a look in the browser or the container: `.context/skills/verify-in-browser-and-container.md`.
  If you can't check something, list it for the user as a manual check. Don't claim it works.

## Git

- Pushing to `main` publishes the production image, and Watchtower deploys it within minutes.
  Work on a branch and merge through a pull request. Never push to `main` directly.
- Commit messages: an imperative subject line, then a body that explains why.
- Don't touch the VPS, GHCR or other repos (`medium-rss-wrapper`, `vps`) unless asked. When a
  change needs work there, list it for the user instead.
