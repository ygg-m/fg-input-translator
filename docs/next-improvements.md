# Next improvements

Written 2026-12-01. State at the time: Custom Games (#4) is merged; an uncommitted batch adds the About page, the All Inputs page (`inputs.html`), a confirm dialog and tooltips. Version 0.7.0, labelled alpha, three HTML entries, no router, no service worker.

Each item lists **why**, **what**, and **done when**. Effort: S ≈ under a day, M ≈ 1–3 days, L ≈ a week+.

## Phase 0 — Land the work in flight (S)

- **Why:** 17 modified and ~17 new files sit uncommitted; nothing below should be stacked on them.
- **What:** run `npm run build` and `npm test`; split into commits (About page + guide, All Inputs reference page, confirm dialog + tooltips + icons, chrome refactor `mount-chrome`); open a PR using the `PR_BODY.md` format. Delete or rewrite `PR_BODY.md`, which still describes Custom Games.
- **Done when:** clean tree, CI-equivalent (`tsc` + vitest + vite build) green, three-page build verified in `dist`.

## Phase 1 — Trust and polish (the alpha label should go)

1. **Mobile and phone-width layout (M).** The previous PR explicitly left this unverified. Audit editor, tabs bar, games dialog, export/import panels and the inputs table at 360–414 px; fix overflow, tap target size (≥44 px), tooltip behavior on touch (hover tooltips need a tap equivalent).
2. **Accessibility pass (M).** Keyboard-only walk through every dialog (focus trap, Escape, return focus), `aria-live` for the render output and import/share banners, visible focus rings, contrast check of token captions, alt text for rendered token images. Add a test per dialog for focus handling.
3. **Error and edge-case handling (S–M).** Never-tested paths: very long share links (URL length limits; fall back to file export with a message), huge custom-game chains, corrupted localStorage (offer "export raw data / reset" instead of silently failing), storage-quota-exceeded on autosave.
4. **Undo for destructive actions (M).** Confirm dialogs exist; an undo toast for tab/row/definition/game deletes is friendlier than another confirm and cheap given the pure workspace functions.

## Phase 2 — Core product value

5. **More games and notation coverage (M, ongoing).** Currently 6 games (SF, GG, BlazBlue, KOF, Persona, Them's Fightin' Herds). Add Tekken (numpad-ish `d/f+1`, different grammar, so needs a tokenizer scope check against ADR 0001), Mortal Kombat, Marvel vs Capcom, Granblue Versus, Virtua Fighter. Prioritise by "Request implementation" issues. Add a per-game golden file in `src/data/golden` for each.
6. **Notation robustness (M).** Collect real-world combo strings (Discord, Dustloop, Mizuumi style) as a golden corpus; report unknown-token rate; improve the unknown-token UX (underline the unparsed span, offer "define this" straight from it).
7. **Row-level features (M).** Reorder rows (drag + keyboard), duplicate row, per-row notes/frame data fields, row colour tags. Search/filter across tabs.
8. **Combo metadata (M).** Optional damage / meter / difficulty per row, shown in the PNG export; sortable in a tab.

## Phase 3 — Sharing and reach

9. **Better PNG/export output (M).** Whole-tab image, theme choices (light/dark/transparent), size presets for Discord/Twitter, optional watermark off. Today it is one row at a time.
10. **Short share links (M, needs a decision).** Links carry the data by value, so large tabs make huge URLs. Options: compress (e.g. `CompressionStream` + base64url, no server), or a tiny paste backend. Recommend compression first; no backend means no hosting or privacy burden.
11. **Embeddable view (M).** `?embed=1` read-only render of a shared tab for forums/wikis, plus an `<iframe>` snippet in the share panel.
12. **PWA / offline (S–M).** `manifest.json` exists; add a service worker (cache build output) so the tool works at tournaments with bad Wi-Fi, plus install prompt copy in About.
13. **SEO and link previews (S).** Per-page `<title>`/description, Open Graph image, sitemap. Share links should unfurl with a sensible card.

## Phase 4 — Maintainability and community

14. **CI (S).** GitHub Action on PR: typecheck, vitest, build. Right now deploy is a manual `gh-pages` run; move to Actions-based Pages deploy on tags.
15. **Test the UI for real (M).** Unit tests run in `happy-dom` against pieces; add a handful of Playwright smoke flows (type notation → render, create game, share → open link, export → import) so the manual browser checks in PR bodies become automated.
16. **Contribution path for games (S).** A `docs/adding-a-game.md` (data file shape, golden test, where aliases live) and a lint that every game file has a golden test. Lets community members send game PRs instead of only issues.
17. **i18n (L, optional).** About/guide strings live in `data/site.ts` and `about-guide.ts`, so extraction is feasible; the audience is international (the author is Brazilian). Start with pt-BR for UI chrome only; keep notation language-neutral.
18. **Privacy-friendly analytics decision (S).** Decide yes/no. If yes, a cookieless counter; if no, state it in About.

## Suggested order

Phase 0 → items 1, 2, 3 (mobile, a11y, resilience) → 14 (CI) → 5/6 (games and notation, the thing users come for) → 10, 9 (sharing) → 15, 4, 7 → the rest by demand.

## Open decisions for the owner

- Drop the "alpha" label after Phase 1, or after Phase 2?
- Short links: compression only, or accept a backend?
- Which game next — pick by issue count or by what you play?
