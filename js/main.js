// UI: wires the lock, the safe door and the texts together. Loaded as a module, so nothing here is global.
import { DIGITS, createLock, formatTime, isBetterRecord } from './game.js';
import { TEXT, pickLanguage } from './i18n.js';
import { confetti } from './effects.js';

const BEST_KEY = 'secret-number-best';
const LANG_KEY = 'secret-number-lang';
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

const $ = (id) => document.getElementById(id);
const vault = $('vault');
const door = $('door');
const wheel = $('wheel');
const reels = [...door.querySelectorAll('.reel')];
const lamps = [...door.querySelectorAll('.lamp')];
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
let lock = null;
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

reels.forEach((reel) => {
  const strip = document.createElement('span');
  strip.className = 'strip';
  for (const symbol of '0123456789?') {
    const cell = document.createElement('span');
    cell.textContent = symbol;
    strip.append(cell);
  }
  reel.append(strip);
});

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

const loadBest = () => {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY));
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
  bestDisplay.textContent = best ? text.best(best.attempts, formatTime(best.seconds)) : text.noBest;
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
  for (let i = 0; i < DIGITS; i += 1) {
    const dot = document.createElement('span');
    if (i < matches) dot.className = 'on';
    miniLamps.append(dot);
  }

  item.append(code, miniLamps);
  log.prepend(item);
};

// ---- Game flow ------------------------------------------------------------

const newGame = async () => {
  busy = true;
  gameOver = false;
  attempts = 0;
  clearInterval(timer);
  timer = null;
  timerDisplay.textContent = '00:00';
  closeDoor();
  setReels('?'.repeat(DIGITS));
  setLamps(0);
  log.replaceChildren();
  setMessage(() => '');
  input.value = '';
  render();
  // Focus before the first await: mobile browsers only open the keyboard for a focus() made
  // while handling the tap. `busy` blocks guesses until the lock is ready.
  input.disabled = false;
  input.focus();
  lock = await createLock();
  busy = false;
};

const win = async (guess) => {
  gameOver = true;
  clearInterval(timer);
  const result = { attempts, seconds: elapsedSeconds() };
  const isBest = isBetterRecord(result, loadBest());
  if (isBest) localStorage.setItem(BEST_KEY, JSON.stringify(result));

  input.disabled = true;
  setMessage(
    () => text.win(guess, result.attempts, formatTime(result.seconds)) + (isBest ? text.newRecord : ''),
    'success',
  );
  render();
  turnWheel(4);
  await wait(450);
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
  if (guess.length !== DIGITS) {
    setMessage(() => text.tooShort, 'error');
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

  setLamps(0);
  setReels(guess);
  turnWheel(1);
  // Let the reels finish rolling before the lamps answer.
  const [matches] = await Promise.all([lock.check(guess), wait(850)]);
  setLamps(matches);
  addAttempt(guess, matches);

  if (matches === DIGITS) {
    await win(guess);
  } else {
    setMessage(() => text.matches(matches));
    if (matches === 0) shake(door);
  }
  busy = false;
};

input.addEventListener('input', () => {
  input.value = input.value.replace(/\D/g, '').slice(0, DIGITS);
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

newGame();
