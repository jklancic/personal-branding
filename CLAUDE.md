# personal-branding

Jernej Klancic's personal website at klancic.me: a home page with the latest Medium post, a
professional-experience page and a list of public GitHub repositories. Angular 22 single-page app
(no SSR), served by Nginx in a Docker image that GHCR publishes and Watchtower deploys on the VPS.
No backend of its own: the blog teaser comes from the separate `medium-rss-wrapper` repo, the
repo list straight from the GitHub API. The VPS itself is documented in the `vps` repo.

The project's context lives in `.context/`: standards and SOPs in `skills/`, business rules in
`domain/`, the insight log in `memory.md`. `.context/README.md` explains the system. The domain
files are the product spec: there is no other.

## Commands

```shell
npm start                     # dev server, http://localhost:4200/ (blog needs the wrapper on :3000)
npm run check                 # every quality gate (runs before each commit and in CI)
npm run lint                  # one gate; also format:check, dup, deadcode, test:coverage, build
npm run format                # fix formatting
npm test -- --watch=false     # unit tests only, run once
docker build -t personal-branding . && docker run --rm -p 8080:80 personal-branding   # container on :8080
npm ci                        # once per clone: install, and point git at the pre-commit hook
```

## Always loaded

@.context/skills/standards.md
@.context/memory.md

## Domain knowledge: read the matching file before changing that area

| Area | Read | Code |
|---|---|---|
| Pages and routes, navigation, header and footer, profile links, hero copy, job titles, professional experience, blog teaser, Medium post, GitHub repos, language colours, loading and error states, the look | `.context/domain/site-content.md` | `src/app/`, `src/styles.css`, `src/index.html`, `src/assets/` |
| Environments, RSS-wrapper URL, Docker image, container Nginx, caching, GHCR, CI, Watchtower, VPS, reverse proxy, TLS | `.context/domain/serving-and-hosting.md` | `src/environments/`, `Dockerfile`, `docker/`, `docker-compose.yml`, `.github/workflows/` |

The domain files are the source of truth for behaviour. When code and a domain file disagree,
ask which is right. There is no `docs/` folder; how to run, build and deploy is in `README.md`.

## SOPs: read the matching file before doing the task

| When you are about to | Read |
|---|---|
| Change a job, title, bio, page copy or a profile link | `.context/skills/update-experience-and-copy.md` |
| Upgrade Angular, npm packages, Node, the base images or GitHub Actions | `.context/skills/upgrade-angular-and-dependencies.md` |
| Check a visible, routing, Nginx or Docker change | `.context/skills/verify-in-browser-and-container.md` |

## Keeping `.context/` current

- Update `memory.md` as its header describes, without being asked.
- When a task reveals a repeatable procedure that isn't covered yet, propose a new SOP. When a
  business rule changes, update its domain file in the same change as the code.
- Add each new file in `.context/` to the tables above, or it won't be found.
