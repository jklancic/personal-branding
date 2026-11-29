# SOP: Update experience, bio, copy or a profile link

Use when the user changes job, title or employer, rewrites the bio, or changes a profile URL.
The same facts appear on several pages and in a spec, and no gate notices when one copy is left
behind (it happened: the footer linked to the wrong GitHub and LinkedIn accounts).

## Steps

1. **Read** `.context/domain/site-content.md` › Rules for the current values.
2. **A new or changed role:**
   - `src/app/about/about.component.html`: add the item at the top of its employer card (or a new
     card above the others), and close the previous role's range (`- Present` → `- Month YYYY`).
   - `src/app/home/home.component.html`: the `subtitle` / `subtitle-secondary` lines and the
     highlighted role in the first bio paragraph.
3. **A profile link:** change it everywhere it appears. Find each one with
   `grep -rn "linkedin\|github.com\|medium.com\|mailto" src/` (footer in `app.component.html`,
   LinkedIn card in `about/`, profile link in `github/`, Medium button in `home/`), then the
   expected list in `src/app/app.component.spec.ts`. A Medium username change also goes into
   both `src/environments/` files.
4. **Copy only:** keep the structure and the CSS classes; Prettier will rewrap long lines.
5. **Verify:** `npm run check`, then look at the changed page at 320 px and desktop width
   (`.context/skills/verify-in-browser-and-container.md`).
6. **Docs:** update the values in `.context/domain/site-content.md` › Rules in the same commit.

## Gotchas

- A literal `@` in template text (an email, `@jernej.klancic`) starts an Angular block: write
  `&#64;`. Inside an attribute (`href`) it's fine.
- Ask the user before inventing a date, a company name or a sentence about their work.
