# Domain: serving and hosting

Code: `src/environments/`, `Dockerfile`, `docker/nginx.conf`, `docker-compose.yml`,
`.github/workflows/`. Related: the `medium-rss-wrapper` repo (blog API) and the `vps` repo (the
host, its reverse proxy and the shared Watchtower stack).

## What it is

The site is a static Angular bundle in an Nginx container. A push to `main` builds and publishes
the image; the VPS pulls it automatically. The only server-side dependency is the RSS wrapper
that turns the Medium feed into JSON.

## Rules

- **Environments:** `environment.ts` (dev) points the wrapper at `http://localhost:3000`;
  `environment.prod.ts` at `https://klancic.me`. Both use Medium username `jernej.klancic`. The
  request is `<wrapperUrl>/api/feed/<username>?size=1`. A new environment value goes into both
  files.
- **Build:** `Dockerfile` builds with `node:26-alpine` (`npm ci`, then
  `npm run build -- --configuration production`) and copies `dist/me/browser` into
  `nginx:1.30-alpine`. The Angular project is called `me`, so the output path is `dist/me/`.
- **Container Nginx** (`docker/nginx.conf`): port 80; gzip for text, CSS, JS, JSON, SVG; `*.js`
  and `*.css` cached for 1 year `immutable` (safe only because `outputHashing: all`); every other
  path falls back to `index.html` for the Angular router. A `HEALTHCHECK` fetches `/` every 30 s.
- **Publish** (`docker-publish.yml`): on push to `main`, `npm run check` runs first, then the
  image is built and pushed to `ghcr.io/jklancic/personal-branding:latest` (only the `latest`
  tag). The GHCR package is public so Watchtower can pull without credentials.
- **PR check** (`ci.yml`): every pull request runs `npm run check` and the production audit on
  Node 26.13.1, the same version as local development.
- **Deploy:** on the VPS, `docker-compose.yml` runs the image bound to `127.0.0.1:8080` with the
  label `com.centurylinklabs.watchtower.enable=true`. The shared Watchtower stack in
  `/opt/stacks/watchtower` polls GHCR every minute and replaces the container. GitHub has no
  SSH access to the VPS.
- **TLS and the public domain** are handled by the host's reverse proxy in front of
  `127.0.0.1:8080` (documented in the `vps` repo, not here).

## Caveats and coupled changes

- Decided 2026-11-01: the RSS wrapper and Watchtower were moved out of this repo's compose file
  so that each service deploys on its own. Don't add them back.
- Rollback = push a revert to `main`; there are no versioned image tags to pin.
- Bump the Node version in `Dockerfile`, both workflows and local development together.
- The wrapper's CORS setting (`ALLOWED_ORIGIN` in `medium-rss-wrapper`) must allow the site's
  origin, and `http://localhost:4200` for development. A change there is work in that repo.
