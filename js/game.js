// Pure game logic, no DOM: imported by main.js and by the tests.

export const DIGITS = 4;

const encoder = new TextEncoder();

// Crypto RNG rather than Math.random, whose internal state can be reconstructed from its outputs.
const randomDigit = () => crypto.getRandomValues(new Uint32Array(1))[0] % 10;

const label = (position, digit) => encoder.encode(`${position}:${digit}`);

/**
 * Creates a combination lock. The digits are never stored: each one is turned into an
 * HMAC signature with a key the browser refuses to export, so neither the console nor the
 * debugger's scope view shows the combination. The only way to learn it is to guess.
 * `digits` exists for tests; the game always uses a random combination.
 */
export async function createLock(digits = Array.from({ length: DIGITS }, randomDigit)) {
  const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const signatures = await Promise.all(digits.map((digit, i) => crypto.subtle.sign('HMAC', key, label(i, digit))));

  return {
    /** How many digits of `guess` (a string of DIGITS digits) are in the right place. */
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
