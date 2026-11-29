# SOP: Upgrade Angular and dependencies

Use when bumping Angular (a major roughly every six months), npm packages, Node, the Docker base
images or GitHub Actions, or when fixing `npm audit` findings. Upgrades have been the most
frequent change in this repo (v19 → v20 → v21 → v22). Migrations quietly add opt-outs (v22 added
`ChangeDetectionStrategy.Eager` everywhere) that the lint gate then rejects.

## Steps

1. **Use the `dependency-update` skill** (`~/.claude/skills/`) for the general procedure. It
   covers ordering, `ng update` one major at a time, and verifying. This SOP only adds what's
   specific to this repo.
2. **Branch** off `main` (`chore/<what>`). Ask before any major version bump, and before adding
   or removing a package.
3. **Angular:** `npx ng update @angular/core@<n> @angular/cli@<n>`. Then also bump
   `angular-eslint` to the same major. Afterwards, look in the diff for added opt-outs (`Eager`
   change detection, `standalone: true`, legacy providers) and replace them with the current
   defaults that `standards.md` requires, instead of keeping them.
4. **Related bumps, kept in sync:**
   - Vitest and `@vitest/coverage-v8` share a major.
   - Node: `Dockerfile` (`node:<n>-alpine`), `node-version` in `.github/workflows/ci.yml` and
     `docker-publish.yml`, and the local Node (`node --version`) move together.
   - Nginx: `nginx:<x.y>-alpine` in `Dockerfile`.
   - Actions: check the latest major tags (`git ls-remote --tags https://github.com/<owner>/<action>`).
5. **Update the README** if it names a version.
6. **Verify:** `npm run check`, `npm run audit:prod`, then build and run the container and click
   through all three pages (`.context/skills/verify-in-browser-and-container.md`).
7. **Docs:** `.context/skills/standards.md` › Stack and the versions in
   `.context/domain/serving-and-hosting.md`, if they changed.

## Gotchas

- `npm` warns that `esbuild`, `lmdb`, `@parcel/watcher` and `msgpackr-extract` have install
  scripts outside `allowScripts`. The build and tests work without them; that's expected.
