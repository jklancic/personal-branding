# Memory: insight log

Things learned while working on this repo that you can't see in the code, `.context/domain/` or git
history, and that would cost a future session time or cause a mistake. This file loads in every
session, so keep it short.

**How Claude maintains this file**

- **Add** an entry when something surprised you, cost real time to work out, or was a correction
  or decision from the user that isn't written down anywhere else. One entry = one insight, with a
  date and the reason it matters.
- **Don't add** what the code, `.context/domain/` or `git log` already say, or what only
  mattered for one task. If an insight is really a rule, put it in `skills/standards.md`. If it's a
  business rule, put it in a `domain/` file. Then delete it here.
- **Personal working preferences** of the user (commit trailers, tone and so on) go in Claude's
  private memory, not here. This file is about the project and is committed.
- **Prune** whenever you edit: delete entries that are fixed, outdated or promoted elsewhere. Keep
  it under about 60 entries' worth of lines. Use absolute dates (YYYY-MM-DD).

## Tooling and environment

- **2026-11-29 · Every Bash tool call prints an fnm error** ("We can't find the necessary
  environment variables to replace the Node version"). It's harmless: Node 26 still runs. But a
  `cd` into another repo can return non-zero, so `cd <dir> && <cmd>` silently skips `<cmd>`.
  Use absolute paths, or `;` after the `cd`.

## Testing quirks

- **2026-11-29 · Prettier breaks long template text over lines.** `textContent` then carries the
  newlines and indentation. Compare with `.trim()` / `toContain`, or collapse whitespace
  (`.replace(/\s+/g, ' ')`), not raw `textContent`.

## Behaviour that looks wrong but isn't

- **2026-11-29 · The blog teaser shows its error state locally.** The dev environment expects the
  RSS wrapper on `localhost:3000`, which isn't part of this repo. Start it (see the verify SOP)
  instead of "fixing" the URL.
