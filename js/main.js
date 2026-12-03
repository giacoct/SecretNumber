// UI: wires the lock, the safe door and the texts together. Loaded as a module, so nothing here is global.
import { DEFAULT_DIGITS, DIGIT_CHOICES, createLock, formatTime, isBetterRecord, stackBars } from './game.js';
import { TEXT, pickLanguage } from './i18n.js';
import { confetti } from './effects.js';

const BEST_KEY = 'secret-number-best';
const LANG_KEY = 'secret-number-lang';
const DIGITS_KEY = 'secret-number-digits';
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

const $ = (id) => document.getElementById(id);
const vault = $('vault');
const door = $('door');
const wheel = $('wheel');
const gold = $('gold');
const reelBox = $('reels');
const lampBox = $('lamps');
const hint = $('hint');
const menu = $('menu');
const menuButton = $('menu-button');
const digitChoices = $('digit-choices');
const input = $('guess-input');
const button = $('guess-button');
const langButton = $('lang');
const messageEl = $('message');
const log = $('attempts');
const timerDisplay = $('timer');
const bestDisplay = $('best');
const confettiCanvas = $('confetti');

let lang = pickLanguage(localStorage.getItem(LANG_KEY), navigator.language);
let text = TEXT[lang];
const savedDigits = Number(localStorage.getItem(DIGITS_KEY));
let digits = DIGIT_CHOICES.includes(savedDigits) ? savedDigits : DEFAULT_DIGITS;
let reels = [];
let lamps = [];
let lock = null;
// Bumped by every new game, so a guess or a win still running from the previous game stops.
let round = 0;
let attempts = 0;
let startTime = 0;
let timer = null;
let gameOver = false;
let busy = false;
let wheelQuarters = 0;
let message = () => '';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, motion.matches ? ms : 0));
const elapsedSeconds = () => Math.floor((Date.now() - startTime) / 1000);

// ---- Effects --------------------------------------------------------------

/**
 * Puts the lamps on the corners of a regular polygon with a flat bottom edge (triangle, square,
 * pentagon, hexagon), lit clockwise from the top. Positions are in sides of the polygon, so every
 * shape has the same spacing; the CSS scales them.
 */
const placeOnPolygon = (box, items) => {
  const n = items.length;
  const radius = 1 / (2 * Math.sin(Math.PI / n));
  const start = n % 2 ? 0 : -0.5; // Odd: a corner on top. Even: an edge on top, from its left end.
  const points = items.map((_, i) => {
    const angle = ((i + start) * 2 * Math.PI) / n;
    return [radius * Math.sin(angle), -radius * Math.cos(angle)];
  });
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  box.style.setProperty('--w', Math.max(...xs) - left);
  box.style.setProperty('--h', Math.max(...ys) - top);
  items.forEach((item, i) => {
    item.style.setProperty('--x', points[i][0] - left);
    item.style.setProperty('--y', points[i][1] - top);
  });
};

/** Gives the door one reel and one lamp per digit, and the safe one gold bar per digit. */
const buildDoor = () => {
  if (reels.length === digits) return;
  reels = Array.from({ length: digits }, (_, i) => {
    const reel = document.createElement('span');
    const strip = document.createElement('span');
    reel.className = 'reel';
    reel.style.setProperty('--i', i);
    strip.className = 'strip';
    for (const symbol of '0123456789?') {
      const cell = document.createElement('span');
      cell.textContent = symbol;
      strip.append(cell);
    }
    reel.append(strip);
    return reel;
  });
  lamps = Array.from({ length: digits }, () => {
    const lamp = document.createElement('span');
    lamp.className = 'lamp';
    return lamp;
  });
  placeOnPolygon(lampBox, lamps);
  fillSafe(digits);
  reelBox.replaceChildren(...reels);
  lampBox.replaceChildren(...lamps);
};

/** Rolls each reel to its character ('?' is the blank position). */
const setReels = (value) => {
  reels.forEach((reel, i) => reel.style.setProperty('--pos', value[i] === '?' ? 10 : value[i]));
};

const setLamps = (count) => {
  lamps.forEach((lamp, i) => {
    lamp.classList.toggle('on', i < count);
    if (i < count && motion.matches) {
      lamp.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 320, delay: i * 110, easing: 'ease-out' });
    }
  });
};

const shake = (element) => {
  if (!motion.matches) return;
  element.animate(
    [{ translate: '0' }, { translate: '-9px' }, { translate: '8px' }, { translate: '-5px' }, { translate: '3px' }, { translate: '0' }],
    { duration: 420, easing: 'ease-out' },
  );
};

// After the first guess, draw the eye to the message: it explains what the lamps mean.
const highlightMessage = () => {
  const glow = 'rgb(242 214 117 / 90%)';
  const none = 'rgb(242 214 117 / 0%)';
  const frame = (color) => ({ backgroundColor: color, boxShadow: `0 0 0 0.4rem ${color}` });
  messageEl.animate([frame(none), frame(glow), frame(none), frame(glow), frame(none)], {
    duration: 2400,
    easing: 'ease-in-out',
  });
  if (motion.matches) {
    messageEl.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 500, easing: 'ease-out' });
  }
};

// A gold ingot in a three-quarter view from above-right. Origin: middle of its front bottom edge.
// Faces: left slope, right end, sloped front, top (with a stamp), plus a highlight on the front edge.
const INGOT = `
  <defs>
    <linearGradient id="ingot-front" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6d46a" /><stop offset="1" stop-color="#b07c18" />
    </linearGradient>
    <linearGradient id="ingot-top" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe98f" /><stop offset="0.5" stop-color="#fff8d8" /><stop offset="1" stop-color="#f1c94e" />
    </linearGradient>
    <linearGradient id="ingot-end" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c38d1f" /><stop offset="1" stop-color="#6f4a0b" />
    </linearGradient>
    <g id="ingot">
      <path d="M-22 0-17-9-12-15Z" fill="#d6a333" />
      <path d="M18 0 26-6 18-15 13-9Z" fill="url(#ingot-end)" />
      <path d="M-22 0H18L13-9H-17Z" fill="url(#ingot-front)" />
      <path d="M-17-9H13L18-15H-12Z" fill="url(#ingot-top)" />
      <path d="M-5-10.8H5L7.2-13.2H-2.8Z" fill="none" stroke="#c99a2e" stroke-width="0.6" />
      <path d="M-16.4-9.2H12.4" stroke="#fffbe6" stroke-width="0.7" stroke-linecap="round" />
    </g>
  </defs>`;

/** Fills the safe with `count` ingots stacked in a pyramid, each row resting on the one below. */
const fillSafe = (count) => {
  const bars = stackBars(count).map(({ x, row }) => ({ x: x * 50 + row * 3, y: -row * 11 }));
  const left = Math.min(...bars.map((bar) => bar.x)) - 23;
  const right = Math.max(...bars.map((bar) => bar.x)) + 27;
  const top = Math.min(...bars.map((bar) => bar.y)) - 16;
  gold.setAttribute('viewBox', `${left} ${top} ${right - left} ${1 - top}`);
  gold.style.setProperty('--columns', Math.round((right - left) / 50));
  gold.innerHTML =
    INGOT + bars.map(({ x, y }, i) => `<use href="#ingot" x="${x}" y="${y}" style="--i: ${i}" />`).join('');
};

const turnWheel = (quarters) => {
  wheelQuarters += quarters;
  wheel.style.rotate = `${wheelQuarters * 90}deg`;
};

// Leave 3D mode only once the door has finished swinging shut. With reduced motion there is
// no transition, getAnimations() is empty and this resolves at once.
const closeDoor = async () => {
  vault.classList.remove('open');
  await Promise.all(door.getAnimations().map((animation) => animation.finished.catch(() => {})));
  if (!vault.classList.contains('open')) vault.classList.remove('swing');
};

const celebrate = () => {
  if (!motion.matches) return;
  const box = vault.getBoundingClientRect();
  confetti(confettiCanvas, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
};

// ---- Text -----------------------------------------------------------------

// One record per combination length; 4 keeps the key it had before lengths could change.
const bestKey = () => (digits === DEFAULT_DIGITS ? BEST_KEY : `${BEST_KEY}-${digits}`);

const loadBest = () => {
  try {
    return JSON.parse(localStorage.getItem(bestKey()));
  } catch {
    return null;
  }
};

// Messages are functions so they can be re-rendered when the language changes.
const setMessage = (getText, tone = '') => {
  message = getText;
  messageEl.className = `message ${tone}`;
  messageEl.textContent = message();
};

const render = () => {
  document.documentElement.lang = lang;
  document.title = text.title;
  hint.textContent = text.hint(digits);
  document.querySelectorAll('[data-text]').forEach((element) => {
    element.textContent = text[element.dataset.text];
  });
  input.setAttribute('aria-label', text.guessLabel);
  timerDisplay.setAttribute('aria-label', text.timerLabel);
  button.textContent = gameOver ? text.newGame : text.guess;
  langButton.textContent = text.switchTo;
  langButton.setAttribute('aria-label', text.switchLabel);
  log.querySelectorAll('.mini-lamps').forEach((element) => {
    element.setAttribute('aria-label', text.matches(Number(element.dataset.matches)));
  });
  messageEl.textContent = message();
  const best = loadBest();
  bestDisplay.textContent = best ? text.best(digits, best.attempts, formatTime(best.seconds)) : text.noBest(digits);
};

const addAttempt = (guess, matches) => {
  const item = document.createElement('li');
  const code = document.createElement('span');
  const miniLamps = document.createElement('span');

  code.className = 'code';
  code.textContent = guess;
  miniLamps.className = 'mini-lamps';
  miniLamps.dataset.matches = matches;
  miniLamps.setAttribute('role', 'img');
  miniLamps.setAttribute('aria-label', text.matches(matches));
  const dots = Array.from({ length: digits }, (_, i) => {
    const dot = document.createElement('span');
    if (i < matches) dot.className = 'on';
    return dot;
  });
  placeOnPolygon(miniLamps, dots);
  miniLamps.append(...dots);

  item.append(code, miniLamps);
  log.prepend(item);
};

// ---- Game flow ------------------------------------------------------------

const newGame = async () => {
  const thisRound = ++round;
  busy = true;
  lock = null;
  gameOver = false;
  attempts = 0;
  clearInterval(timer);
  timer = null;
  timerDisplay.textContent = '00:00';
  closeDoor();
  buildDoor();
  setReels('?'.repeat(digits));
  setLamps(0);
  log.replaceChildren();
  setMessage(() => '');
  input.value = '';
  input.maxLength = digits;
  input.placeholder = '0'.repeat(digits);
  digitChoices.querySelectorAll('button').forEach((choice) => {
    choice.setAttribute('aria-pressed', Number(choice.textContent) === digits);
  });
  render();
  // Focus before the first await: mobile browsers only open the keyboard for a focus() made
  // while handling the tap. `busy` blocks guesses until the lock is ready.
  input.disabled = false;
  input.focus();
  const newLock = await createLock(digits);
  if (thisRound !== round) return;
  lock = newLock;
  busy = false;
};

const win = async (guess) => {
  gameOver = true;
  clearInterval(timer);
  const result = { attempts, seconds: elapsedSeconds() };
  const isBest = isBetterRecord(result, loadBest());
  if (isBest) localStorage.setItem(bestKey(), JSON.stringify(result));

  input.disabled = true;
  setMessage(
    () => text.win(guess, result.attempts, formatTime(result.seconds)) + (isBest ? text.newRecord : ''),
    'success',
  );
  render();
  turnWheel(4);
  const thisRound = round;
  await wait(450);
  if (thisRound !== round) return;
  vault.classList.add('swing', 'open');
  celebrate();
  button.focus();
};

const submitGuess = async () => {
  if (busy) return;
  if (gameOver) {
    await newGame();
    return;
  }

  const guess = input.value;
  if (guess.length !== digits) {
    setMessage(() => text.tooShort(digits), 'error');
    shake(input);
    input.focus();
    return;
  }

  busy = true;
  input.value = '';
  input.focus();
  if (!timer) {
    startTime = Date.now();
    timer = setInterval(() => {
      timerDisplay.textContent = formatTime(elapsedSeconds());
    }, 1000);
  }
  attempts += 1;
  const thisRound = round;

  setLamps(0);
  setReels(guess);
  turnWheel(1);
  // Let the reels finish rolling before the lamps answer.
  const [matches] = await Promise.all([lock.check(guess), wait(850)]);
  if (thisRound !== round) return; // A new game started meanwhile: it owns `busy` now.
  setLamps(matches);
  addAttempt(guess, matches);

  if (matches === digits) {
    await win(guess);
  } else {
    setMessage(() => text.matches(matches));
    if (attempts === 1) highlightMessage();
    if (matches === 0) shake(door);
  }
  busy = false;
};

input.addEventListener('input', () => {
  input.value = input.value.replace(/\D/g, '').slice(0, digits);
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') submitGuess();
});

button.addEventListener('click', submitGuess);
// Pressing the button must not move focus out of the field, or the mobile keyboard closes.
button.addEventListener('mousedown', (event) => event.preventDefault());

langButton.addEventListener('click', () => {
  lang = lang === 'it' ? 'en' : 'it';
  text = TEXT[lang];
  localStorage.setItem(LANG_KEY, lang);
  render();
});

// ---- Menu -----------------------------------------------------------------

// Close the menu before newGame(), which moves focus to the field (and reopens the mobile keyboard).
const restart = () => {
  menu.hidePopover();
  newGame();
};

$('restart').addEventListener('click', restart);

for (const choice of DIGIT_CHOICES) {
  const option = document.createElement('button');
  option.type = 'button';
  option.className = 'digit-choice';
  option.textContent = choice;
  option.addEventListener('click', () => {
    digits = choice;
    localStorage.setItem(DIGITS_KEY, digits);
    restart();
  });
  digitChoices.append(option);
}

// Without CSS anchor positioning, place the menu under its button from script.
if (!CSS.supports('position-area: block-end')) {
  menu.addEventListener('toggle', (event) => {
    if (event.newState !== 'open') return;
    const box = menuButton.getBoundingClientRect();
    Object.assign(menu.style, { inset: 'auto', left: `${box.left}px`, top: `${box.bottom + 6}px` });
  });
}

newGame();
