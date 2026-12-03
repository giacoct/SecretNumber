# Apri la cassaforte / Crack the safe

A small static guessing game: find a combination (4 digits by default, 3–6 from the menu);
after each guess a lamp lights for every digit in the right place. Plain HTML/CSS/ES modules, no build step, no dependencies,
no backend. Live at https://giacoct.github.io/SecretNumber/

## Files

- `index.html` – markup; loads `js/main.js` as a module.
- `fonts/` – self-hosted woff2 (latin subset) for Bricolage Grotesque and Zilla Slab, with their OFL licences.
- `favicon.svg` – the safe's handle wheel.
- `styles.css` – all styling and animation (safe door, rolling reels, lamps, wheel).
- `js/game.js` – pure logic, no DOM: `DIGIT_CHOICES`, `createLock`, `formatTime`, `isBetterRecord`, `goldBars`, `stackBars`.
- `js/i18n.js` – every visible string, Italian and English (`TEXT`, `pickLanguage`).
- `js/main.js` – UI wiring, game flow, menu (new safe, number of digits), localStorage
  (language, digit count, one record per digit count).
- `js/effects.js` – confetti canvas.
- `tests/game.test.js` – `node:test` tests for `game.js` and `i18n.js`.
- `STATUS.md` – session hand-off: current state, next steps, decision log.

## Commands

- `npm test` – run the tests (Node ≥ 20, no install needed).
- Local preview: `python3 -m http.server 8000` (ES modules don't load from `file://`).

## Deploy and verify

GitHub Pages builds from `main` (legacy build, no workflow file). Pushing to `main` is always
fine in this repo. After pushing, wait for the `pages-build-deployment` run
(`gh run watch <id> --exit-status`), then open the live URL and play a few guesses.
Pages lets browsers cache files ~10 minutes: hard-reload (Cmd+Shift+R) to see the new version.

## Rules

- **The combination is never stored in plain form.** `createLock` keeps only HMAC signatures
  made with a non-extractable Web Crypto key; keep it that way, and never put the digits in a
  global, in localStorage, in the DOM or in logs before the player wins.
- **Every string goes in `js/i18n.js` in both languages.** A test checks both have the same keys.
- **The guess field must not be inside a `<form>`**: iCloud Passwords then offers to autofill it.
  Enter is handled with a keydown listener instead.
- **The mobile keyboard must stay open between guesses**: the button cancels `mousedown` so focus
  never leaves the field, and `input.focus()` is only called before the first `await` of a handler
  (iOS ignores `focus()` made after an await).
- **Digits use lining, tabular figures** (`font-variant-numeric`): Zilla Slab's default old-style 0 looks like an "o".
- **Motion is opt-in**: spatial animation only inside `@media (prefers-reduced-motion: no-preference)`
  in CSS, or behind the `motion` media query in `main.js`. Colour changes may always animate.
- Target evergreen browsers; Baseline widely available features are fine without fallbacks.
- Keep it small: no frameworks, bundlers or npm dependencies.
