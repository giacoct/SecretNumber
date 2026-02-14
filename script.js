const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const startForm = document.getElementById('start-form');
const nameInput = document.getElementById('name-input');
const playerName = document.getElementById('player-name');
const timerDisplay = document.getElementById('timer-display');
const recordDisplay = document.getElementById('record-display');

const secretDisplay = document.getElementById('secret-display');
const guessForm = document.getElementById('guess-form');
const guessInput = document.getElementById('guess-input');
const attemptsList = document.getElementById('attempts-list');
const message = document.getElementById('message');
const submitButton = guessForm.querySelector('button');

// Inserisci qui l'URL del deployment Web App di Apps Script.
const APPS_SCRIPT_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwiSjvmI1mvOH-8_wFbSyIcvAE-mcKPYmQBTdf7HA40m45EdbNR8MJ3CPffXv2hMvZV3g/exec';
const RECORD_STORAGE_KEY = 'guess-game-absolute-record';

let secretNumber = '';
let gameOver = false;
let attemptsCount = 0;
let currentName = '';
let startTime = 0;
let timerInterval = null;

const formatElapsed = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const getElapsedSeconds = () => Math.floor((Date.now() - startTime) / 1000);

const renderRecord = () => {
  const raw = localStorage.getItem(RECORD_STORAGE_KEY);

  if (!raw) {
    recordDisplay.textContent = 'Record assoluto: nessun record disponibile';
    return;
  }

  const record = JSON.parse(raw);
  recordDisplay.textContent = `Record assoluto: ${record.name} - ${record.attempts} tentativi in ${formatElapsed(record.timeSeconds)}`;
};

const updateAbsoluteRecord = (name, attempts, timeSeconds) => {
  const raw = localStorage.getItem(RECORD_STORAGE_KEY);
  const currentRecord = raw ? JSON.parse(raw) : null;

  const isBetter = !currentRecord
    || attempts < currentRecord.attempts
    || (attempts === currentRecord.attempts && timeSeconds < currentRecord.timeSeconds);

  if (isBetter) {
    localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify({ name, attempts, timeSeconds }));
  }

  renderRecord();
};

const startTimer = () => {
  clearInterval(timerInterval);
  startTime = Date.now();
  timerDisplay.textContent = '00:00';

  timerInterval = setInterval(() => {
    timerDisplay.textContent = formatElapsed(getElapsedSeconds());
  }, 1000);
};

const stopTimer = () => {
  clearInterval(timerInterval);
  timerInterval = null;
};

const logWinAttempt = async (attempts, name, timeSeconds) => {
  if (!APPS_SCRIPT_WEBAPP_URL) {
    return;
  }

  const payload = { attempts, name, timeSeconds };

  try {
    await fetch(APPS_SCRIPT_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Errore durante il log su Apps Script:', error);
  }
};

const countCorrectDigitsInPosition = (guess, secret) => {
  let matches = 0;

  for (let i = 0; i < secret.length; i += 1) {
    if (guess[i] === secret[i]) {
      matches += 1;
    }
  }

  return matches;
};

const formatMatchText = (matches) => {
  if (matches === 1) {
    return '1 cifra corretta';
  }

  return `${matches} cifre corrette`;
};

const addAttempt = (guess, matches) => {
  const listItem = document.createElement('li');

  const guessValue = document.createElement('span');
  guessValue.textContent = guess;

  const resultValue = document.createElement('span');
  resultValue.textContent = formatMatchText(matches);

  listItem.append(guessValue, resultValue);
  attemptsList.prepend(listItem);
};

const startNewGame = () => {
  secretNumber = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  gameOver = false;
  attemptsCount = 0;
  attemptsList.innerHTML = '';
  message.textContent = '';
  message.style.color = '#162447';
  secretDisplay.textContent = '••••';
  guessInput.value = '';
  guessInput.disabled = false;
  submitButton.textContent = 'Prova';
  startTimer();
  guessInput.focus();
};

startForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  if (!name) {
    return;
  }

  currentName = name;
  playerName.textContent = currentName;
  startScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  startNewGame();
});

guessInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    submitButton.click();
  }
});

guessForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (gameOver) {
    startNewGame();
    return;
  }

  const guess = guessInput.value.trim();

  if (!/^\d{4}$/.test(guess)) {
    message.textContent = 'Inserisci esattamente 4 cifre numeriche.';
    message.style.color = '#b23a48';
    return;
  }

  const matches = countCorrectDigitsInPosition(guess, secretNumber);
  attemptsCount += 1;
  addAttempt(guess, matches);

  if (guess === secretNumber) {
    const elapsedSeconds = getElapsedSeconds();

    gameOver = true;
    stopTimer();
    secretDisplay.textContent = secretNumber;
    message.textContent = `Hai vinto! Con ${attemptsCount} tentativi in ${formatElapsed(elapsedSeconds)}`;
    message.style.color = '#0a8f4e';
    guessInput.disabled = true;
    submitButton.textContent = 'Nuova partita';

    updateAbsoluteRecord(currentName, attemptsCount, elapsedSeconds);
    logWinAttempt(attemptsCount, currentName, elapsedSeconds);
    return;
  }

  message.textContent = 'Riprova!';
  message.style.color = '#162447';
  guessInput.value = '';
  guessInput.focus();
});

renderRecord();
