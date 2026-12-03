# Status

_Last updated: 2026-12-03_

## Where things stand

- 2026-12-02/03: Fully static site (no Apps Script/Sheet); IT/EN; redesigned as "Crack the safe" (reels, lamps, wheel, opening door, confetti); combination kept only as HMAC signatures; `npm test` (7 tests); CLAUDE.md.
- 2026-12-03: User played winning games in Chrome and Safari, desktop and mobile; iCloud Passwords popup gone; old Apps Script web app and Sheet deleted.
- 2026-12-03: Digits use Zilla Slab lining figures (0 no longer looks like "o"); fonts self-hosted in `fonts/`; SVG favicon; mobile keyboard stays open between guesses (user confirmed on iPhone).
- 2026-12-03: Menu (popover under a "Menu" chip): new safe, and 3/4/5/6 digits. Reels and lamps are built per length; choice remembered; one record per length (4 keeps the old storage key).
- 2026-12-03: Lamps (door and history) sit on polygons, not in a row, so they don't suggest positions: triangle/square/pentagon/hexagon with a flat bottom edge and equal spacing (`placeOnPolygon` in `main.js`). First guess of each game makes the message glow to explain the lamps. Checked locally in Chrome for 3–6 digits; deployed, not yet played live.
- 2026-12-03: The opened safe shows one gold bar per digit (3–6). Design A1d, picked by the user from a comparison page: rounded bars with a sheen, stacked 3 + 2 + 1 lengthwise into a shallow safe drawn in perspective. It is a static SVG in `index.html`, rendered once from a small 3D model (the generator is not in the repo); `main.js` hides bars beyond the digit count (fill order: bottom row, middle left, middle right, top). Bars drop in when the door opens, with motion allowed.

## Next steps

1. (User) Play a 5- or 6-digit game on iPhone: check the menu, narrow reels, lamp shapes and the first-guess glow on a real phone.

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
| 2026-12-03 | Menu offers 3–6 digits; picking one starts a new safe at once; records kept per length | Claude (user asked for restart + digit count) |
| 2026-12-03 | Menu is a popover with plain buttons (no ARIA menu role / arrow keys); anchor positioning with a script fallback | Claude |
| 2026-12-03 | No `/fewer-permission-prompts` | User |
| 2026-12-03 | Lamps as polygons (3 triangle, 4 square, 5 pentagon, 6 hexagon), replacing a row and then a ring | User; Claude chose flat bottom edges, equal spacing, lit clockwise from top(-left) |
| 2026-12-03 | One gold bar per digit of the combination, stacked as a pyramid | User; Claude chose the pyramid and drop-in |
| 2026-12-03 | Gold bars design A1d (rounded, sheen, shallow safe, bars running into the safe), baked as one static SVG; fewer digits hide bars instead of re-stacking | User chose A1d; Claude chose the static SVG and fill order |
| 2026-12-03 | First-guess message highlight: brass glow pulsing twice (colour, always) plus a small scale pop only with motion allowed | Claude (user asked to animate it) |
