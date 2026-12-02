# Status

_Last updated: 2026-12-03_

## Where things stand

- 2026-12-02: Removed the Apps Script backend, Google Sheet log and name screen; the game is a fully static site on GitHub Pages.
- 2026-12-02: Guess field taken out of `<form>` (stops the iCloud Passwords popup); Italian/English with IT/EN toggle.
- 2026-12-03: Redesigned as "Apri la cassaforte / Crack the safe": rolling reels, match lamps, handle wheel, door that opens with confetti.
- 2026-12-03: Combination stored only as HMAC signatures (non-extractable Web Crypto key); ES modules; `npm test` (7 tests); CLAUDE.md added.
- 2026-12-03: Code-review fixes for the 3D door backface deployed; security review found nothing. All verified on the live site in Chrome.

## Next steps

1. **User:** play a winning game in Safari (desktop and iPhone) and check that the open door shows no mirrored dials and no flicker.
2. **User:** check the iCloud Passwords popup stays away in Safari too (only tested in Chrome).
3. Optionally delete/undeploy the old Apps Script web app and its Google Sheet (in the user's Google account).
4. Optionally run `/fewer-permission-prompts` (Claude was blocked from starting a local preview server).

## Open questions

- Keep loading fonts from Google Fonts, or self-host them to avoid the external request?

## Decision log

| Date | Decision | By |
|---|---|---|
| 2026-12-02 | No backend: secret generated in the browser; personal record in localStorage replaces the global record | User asked; Claude chose the local record |
| 2026-12-02 | Pushing to `main` is always allowed; verify on the live Pages site | User |
| 2026-12-02 | Language from the browser, plus a remembered IT/EN toggle | Claude (user asked for English) |
| 2026-12-03 | Safe theme (enamel green + brass, Bricolage Grotesque + Zilla Slab) | Claude (user asked for fun graphics) |
| 2026-12-03 | Secret hidden via HMAC with a non-extractable key; no obfuscation or anti-debugger tricks (source is public anyway) | Claude (user asked for "as hidden as possible") |
| 2026-12-03 | No Claude Code permission rules added to the repo | Claude |
