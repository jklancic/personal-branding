# `.context/`: how the coding agent finds its way around this repo

```
CLAUDE.md                 Entry point. Claude Code reads it automatically. It imports the
                          always-on files and indexes everything else.
.context/
  skills/
    standards.md          Always-on engineering rules (imported into CLAUDE.md)
    <task>.md             SOPs: step-by-step procedures, read when the task matches
  domain/
    <area>.md             Business rules and data model per area: the product spec
  memory.md               Insight log that Claude maintains (imported into CLAUDE.md)
.claude/skills/           Native Claude Code skills, listed in CLAUDE.md's SOP table (none yet)
```

## What goes where

| Question | File |
|---|---|
| "How must code look, and what is never allowed?" | `skills/standards.md`: short, loaded every session |
| "How do I do task X here?" | `skills/<task>.md`: an SOP, loaded on demand |
| "What is true about the site or how it's served?" | `domain/<area>.md`: loaded on demand |
| "What did we learn that isn't written anywhere else?" | `memory.md`: loaded every session, pruned |

## Loading

- Claude Code reads only `CLAUDE.md` on its own. Files there that start with `@` are pulled in
  whole. Keep those few and short, because they cost context in every session.
- SOPs and domain files are listed in `CLAUDE.md` tables with a "when". Claude reads one when the
  task matches. A file that isn't in a table effectively doesn't exist.
- The domain files are the only spec. There is no `docs/` folder. `README.md` keeps the
  procedures for people: running, building, Docker and deploy.

## Rules that are checked, not just written

Most of `standards.md` is enforced: `npm run check` runs the quality gates and fails on any
violation. The pre-commit hook in `.githooks/` and CI run it too. `standards.md` › Quality gates
lists the gates and where their thresholds are configured. `.claude/settings.json` points git at
the hook in every session and stops the agent from editing the gate configuration, skipping the
hook or reading secrets.

## Starting this in another repo

Use the `agent-context-blueprint` skill (`~/.claude/skills/`). It bootstraps the system and
audits an existing one. Add files as real needs appear: an empty template is worse than no file.
