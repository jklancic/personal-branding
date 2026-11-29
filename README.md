# Personal branding

Source of [klancic.me](https://klancic.me): a personal portfolio with the latest Medium post,
professional experience and public GitHub repositories. Angular 22, served by Nginx in a Docker
image. Coding agents start at [CLAUDE.md](CLAUDE.md); the site's rules live in
[.context/domain/](.context/domain/).

## Prerequisites

- [Node.js](https://nodejs.org/) 26 (the version CI and the Dockerfile use) and npm
- Docker, for the production image

## Installation

```bash
git clone git@github.com:jklancic/personal-branding.git
cd personal-branding
npm ci
```

`npm ci` also points git at `.githooks/`, so every commit runs the quality gates.

## Development server

```bash
npm start
```

Open `http://localhost:4200/`. The blog teaser on the home page needs the
[medium-rss-wrapper](https://github.com/jklancic/medium-rss-wrapper) running on `http://localhost:3000`;
without it the page shows the blog's error state.

## Quality gates

```bash
npm run check
```

Runs formatting, lint, duplication, dead-code, tests with coverage and the production build, and
reports every failure at once. The pre-commit hook and CI run the same command. `npm run format`
fixes formatting, and `npm test` runs the unit tests ([Vitest](https://vitest.dev)) in watch mode.
The gates and their thresholds are listed in
[.context/skills/standards.md](.context/skills/standards.md).

## Building

```bash
npm run build
```

The production build goes to `dist/me/`.

## Docker

Build and run the production image locally:

```bash
docker build -t personal-branding .
docker run --rm -p 8080:80 personal-branding
```

Then open `http://localhost:8080/`.

## Deployment

On every push to `main`, [.github/workflows/docker-publish.yml](.github/workflows/docker-publish.yml) runs
`npm run check`, then builds the production image and publishes it to `ghcr.io/jklancic/personal-branding:latest`.

On the VPS, [docker-compose.yml](docker-compose.yml) runs the app. The shared Watchtower stack in
`/opt/stacks/watchtower` ([nickfedor/watchtower](https://github.com/nicholas-fedor/watchtower), shared by every
service on the host) polls GHCR every minute and redeploys the container
automatically when a new image lands — no SSH access from GitHub to the VPS is required.

One-time VPS setup:

```bash
git clone https://github.com/jklancic/personal-branding.git
cd personal-branding
docker compose up -d
```

Notes:

- The GHCR package defaults to **private** on first publish. Make it public in GitHub → your profile →
  Packages → `personal-branding` → Package settings, so Watchtower can pull it without credentials.
- `docker-compose.yml` binds the app to `127.0.0.1:8080`; point your existing reverse proxy (nginx/Caddy/Traefik)
  at that port for TLS termination — adjust the port mapping if your setup differs.
