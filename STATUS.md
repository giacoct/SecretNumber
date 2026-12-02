# Status

_Last updated: 2026-12-03_

## Where things stand

- 2026-12-02: Removed the Apps Script backend, Google Sheet log and name screen; the game is a fully static site on GitHub Pages.
- 2026-12-02: Guess field taken out of `<form>` (stops the iCloud Passwords popup); Italian/English with IT/EN toggle.
- 2026-12-03: Redesigned as "Apri la cassaforte / Crack the safe": rolling reels, match lamps, handle wheel, door that opens with confetti.
- 2026-12-03: Combination stored only as HMAC signatures (non-extractable Web Crypto key); ES modules; `npm test` (7 tests); CLAUDE.md added.
- 2026-12-03: Code-review fixes for the 3D door backface deployed; security review found nothing. All verified on the live site in Chrome.
- 2026-12-03: User played winning games in Chrome and Safari, desktop and mobile; iCloud Passwords popup gone; old Apps Script web app and Sheet deleted.
- 2026-12-03: Digits use Zilla Slab lining figures (0 no longer looks like "o"); fonts self-hosted in `fonts/`; SVG favicon; mobile keyboard stays open between guesses.

## Next steps

1. **User:** on iPhone, check the keyboard now stays open after tapping the guess button, and reopens after "New game".
2. Optionally run `/fewer-permission-prompts`.

## Open questions

- None.

## Decision log

| Date | Decision | By |
|---|---|---|
| 2026-12-02 | No backend: secret generated in the browser; personal record in localStorage replaces the global record | User asked; Claude chose the local record |
| 2026-12-02 | Pushing to `main` is always allowed; verify on the live Pages site | User |
| 2026-12-02 | Language from the browser, plus a remembered IT/EN toggle | Claude (user asked for English) |
| 2026-12-03 | Safe theme (enamel green + brass, Bricolage Grotesque + Zilla Slab) | Claude (user asked for fun graphics) |
| 2026-12-03 | Secret hidden via HMAC with a non-extractable key; no obfuscation or anti-debugger tricks (source is public anyway) | Claude (user asked for "as hidden as possible") |
| 2026-12-03 | No Claude Code permission rules added to the repo | Claude |
| 2026-12-03 | Self-host fonts (latin subset only); keep Zilla Slab but with lining figures instead of switching to a mono font | User asked to self-host; Claude chose the figures fix |
| 2026-12-03 | SVG favicon only (no PNG/apple-touch-icon) | Claude |
