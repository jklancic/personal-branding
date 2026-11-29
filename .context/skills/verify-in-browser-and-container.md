# SOP: Verify in the browser and the container

Use after a change that is visible on a page or touches routing, Nginx, the Dockerfile or the
environments, before saying it works. Unit tests run in jsdom: they don't load the CDN fonts and
icons, the real APIs, the layout or the production Nginx.

## Dev server (quick look)

- `npm start` → <http://localhost:4200/>. The GitHub page calls the real GitHub API.
- The blog teaser needs the RSS wrapper on port 3000. Run it from the `medium-rss-wrapper` repo
  (`docker run --rm -p 3000:3000 -e ALLOWED_ORIGIN="http://localhost:4200" medium-rss-wrapper`,
  after building it there). Without it, Home shows the blog error state, which is correct
  behaviour, not a bug in your change.

## Container (production behaviour)

1. Start Docker Desktop if it isn't running (`C:\Program Files\Docker\Docker\Docker Desktop.exe`).
2. `docker build -t personal-branding .` then `docker run --rm -d -p 8080:80 --name pb personal-branding`.
   `docker compose up` only pulls the published image, so it doesn't test your change.
3. Check against <http://localhost:8080>:
   - `/`, `/about` and `/github-repos` each return 200 when loaded directly (Nginx fallback);
   - a hashed `*.js` file has `Cache-Control: public, immutable`; `curl -I` it;
   - the production build calls `https://klancic.me/api/feed/...` for the blog. From localhost
     that request may be blocked by the wrapper's CORS setting, so judge the blog on the dev
     server.
4. `docker stop pb`.

## Browser

- Microsoft Edge is installed: `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`.
  Headless screenshot:
  `--headless=new --window-size=1280,900 --virtual-time-budget=5000 --screenshot=<absolute path>`.
  For phone width, use CDP `Emulation.setDeviceMetricsOverride` (`mobile: true`): headless
  `--window-size=320,…` doesn't give a real 320 px viewport. Put helper scripts in the session
  scratchpad, not in the repo.
- Check 320 px and desktop widths, that the Font Awesome icons render (not empty squares), the
  console (no errors besides the expected blog failure without the wrapper), and the network (no
  origin outside the allowlist in `standards.md`).
- If you can't drive a flow, list it as a manual check for the user. Don't claim it works.
