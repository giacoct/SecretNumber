const DIGITS = 4;
const BEST_KEY = 'secret-number-best';

const secretDisplay = document.getElementById('secret');
const form = document.getElementById('guess-form');
const input = document.getElementById('guess-input');
const button = form.querySelector('button');
const message = document.getElementById('message');
const attemptsList = document.getElementById('attempts');
const timerDisplay = document.getElementById('timer');
const bestDisplay = document.getElementById('best');

let secret = '';
let attempts = 0;
let startTime = 0;
let timer = null;
let gameOver = false;

const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

const elapsedSeconds = () => Math.floor((Date.now() - startTime) / 1000);

const countMatches = (guess) => [...guess].filter((digit, i) => digit === secret[i]).length;

const loadBest = () => {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY));
  } catch {
    return null;
  }
};

const showBest = () => {
  const best = loadBest();
  bestDisplay.textContent = best
    ? `Il tuo record: ${best.attempts} tentativi in ${formatTime(best.seconds)}`
    : 'Nessun record ancora: fai il primo!';
};

const saveIfBest = (result) => {
  const best = loadBest();
  const isBest =
    !best || result.attempts < best.attempts || (result.attempts === best.attempts && result.seconds < best.seconds);
  if (isBest) localStorage.setItem(BEST_KEY, JSON.stringify(result));
  return isBest;
};

const showSecret = (value) => {
  secretDisplay.querySelectorAll('span').forEach((span, i) => {
    span.textContent = value[i];
  });
};

const setMessage = (text, tone = '') => {
  message.textContent = text;
  message.className = `message ${tone}`;
};

const addAttempt = (guess, matches) => {
  const item = document.createElement('li');
  const guessText = document.createElement('span');
  const dots = document.createElement('span');

  guessText.className = 'guess';
  guessText.textContent = guess;
  dots.className = 'dots';
  dots.textContent = '●'.repeat(matches) + '○'.repeat(DIGITS - matches);
  dots.setAttribute('aria-label', matches === 1 ? '1 cifra al posto giusto' : `${matches} cifre al posto giusto`);

  item.append(guessText, dots);
  attemptsList.prepend(item);
};

const newGame = () => {
  secret = String(Math.floor(Math.random() * 10 ** DIGITS)).padStart(DIGITS, '0');
  attempts = 0;
  gameOver = false;
  clearInterval(timer);
  timer = null;
  timerDisplay.textContent = '00:00';
  secretDisplay.classList.remove('win');
  showSecret('?'.repeat(DIGITS));
  attemptsList.innerHTML = '';
  setMessage('');
  input.disabled = false;
  input.value = '';
  button.textContent = 'Prova';
  showBest();
  input.focus();
};

const win = () => {
  gameOver = true;
  clearInterval(timer);
  const result = { attempts, seconds: elapsedSeconds() };
  const isBest = saveIfBest(result);

  showSecret(secret);
  secretDisplay.classList.add('win');
  setMessage(
    `🎉 Hai vinto in ${attempts} ${attempts === 1 ? 'tentativo' : 'tentativi'} e ${formatTime(result.seconds)}!` +
      (isBest ? ' Nuovo record!' : ''),
    'success',
  );
  input.disabled = true;
  button.textContent = 'Nuova partita';
  button.focus();
  showBest();
};

input.addEventListener('input', () => {
  input.value = input.value.replace(/\D/g, '').slice(0, DIGITS);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (gameOver) {
    newGame();
    return;
  }

  const guess = input.value;
  if (guess.length !== DIGITS) {
    setMessage(`Inserisci esattamente ${DIGITS} cifre.`, 'error');
    return;
  }

  if (!timer) {
    startTime = Date.now();
    timer = setInterval(() => {
      timerDisplay.textContent = formatTime(elapsedSeconds());
    }, 1000);
  }

  attempts += 1;
  const matches = countMatches(guess);
  addAttempt(guess, matches);

  if (matches === DIGITS) {
    win();
    return;
  }

  setMessage(matches === 0 ? 'Nessuna cifra al posto giusto. Riprova!' : 'Riprova!');
  input.value = '';
  input.focus();
});

newGame();
