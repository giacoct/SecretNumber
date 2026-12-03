// Pure game logic, no DOM: imported by main.js and by the tests.

/** Combination lengths the player can choose from the menu. */
export const DIGIT_CHOICES = [3, 4, 5, 6];
export const DEFAULT_DIGITS = 4;

const encoder = new TextEncoder();

// Crypto RNG rather than Math.random, whose internal state can be reconstructed from its outputs.
const randomDigit = () => crypto.getRandomValues(new Uint32Array(1))[0] % 10;

const label = (position, digit) => encoder.encode(`${position}:${digit}`);

/**
 * Creates a combination lock. The digits are never stored: each one is turned into an
 * HMAC signature with a key the browser refuses to export, so neither the console nor the
 * debugger's scope view shows the combination. The only way to learn it is to guess.
 * `digits` exists for tests; the game always uses a random combination of `length` digits.
 */
export async function createLock(length, digits = Array.from({ length }, randomDigit)) {
  const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const signatures = await Promise.all(digits.map((digit, i) => crypto.subtle.sign('HMAC', key, label(i, digit))));

  return {
    /** How many digits of `guess` (a string as long as the combination) are in the right place. */
    async check(guess) {
      const hits = await Promise.all(
        [...guess].map((digit, i) => crypto.subtle.verify('HMAC', key, signatures[i], label(i, digit))),
      );
      return hits.filter(Boolean).length;
    },
  };
}

export const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** Fewer attempts wins; on a tie, less time wins. */
export const isBetterRecord = (result, best) =>
  !best || result.attempts < best.attempts || (result.attempts === best.attempts && result.seconds < best.seconds);

/** The loot: one gold bar per unit of the combination's digits ("4071" holds 12 bars). */
export const goldBars = (code) => [...code].reduce((sum, digit) => sum + Number(digit), 0);

/**
 * Stacks `count` bars in a pyramid: the narrowest full base that holds them all, each row one
 * bar shorter, the top row possibly partial. Returns bar centres as { x, row }, x in bar widths
 * from the middle, row 0 at the bottom.
 */
export const stackBars = (count) => {
  let base = 0;
  while ((base * (base + 1)) / 2 < count) base += 1;
  const bars = [];
  for (let row = 0, left = count; left > 0; row += 1) {
    const inRow = Math.min(base - row, left);
    for (let i = 0; i < inRow; i += 1) bars.push({ x: i - (inRow - 1) / 2, row });
    left -= inRow;
  }
  return bars;
};
