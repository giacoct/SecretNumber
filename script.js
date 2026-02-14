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

const APPS_SCRIPT_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxlnxIjaqvuyDa6ADJPil1OXIz-n1O0l_nKM1UHH9c1trU9sdSxmXhCd7vE8OWUNAnnag/exec';

let gameId = '';
let gameOver = false;
let currentName = '';
let startTime = 0;
let timerInterval = null;

const formatElapsed = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const getElapsedSeconds = () => Math.floor((Date.now() - startTime) / 1000);

const fetchAbsoluteRecord = async () => {
  if (!APPS_SCRIPT_WEBAPP_URL) {
    recordDisplay.textContent = 'Record assoluto: endpoint non configurato';
    return;
  }

  try {
    const response = await fetch(`${APPS_SCRIPT_WEBAPP_URL}?action=record`);
    const data = await response.json();

    if (!data.ok || !data.record) {
      recordDisplay.textContent = 'Record assoluto: non disponibile';
      return;
    }

    recordDisplay.textContent = `Record assoluto: ${data.record.attempts} tentativi in ${formatElapsed(data.record.timeSeconds)}`;
  } catch (error) {
    recordDisplay.textContent = 'Record assoluto: non disponibile';
    console.error('Errore nel recupero record:', error);
  }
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

const startNewGame = async () => {
  gameOver = false;
  gameId = '';
  attemptsList.innerHTML = '';
  message.textContent = '';
  message.style.color = '#162447';
  secretDisplay.textContent = '••••';
  guessInput.value = '';
  guessInput.disabled = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Prova';

  if (!APPS_SCRIPT_WEBAPP_URL) {
    message.textContent = 'Endpoint non configurato.';
    message.style.color = '#b23a48';
    return;
  }

  try {
    const response = await fetch(`${APPS_SCRIPT_WEBAPP_URL}?action=start`);
    const data = await response.json();

    if (!data.ok || !data.gameId) {
      throw new Error(data.error || 'Impossibile avviare la partita');
    }

    gameId = data.gameId;
    guessInput.disabled = false;
    submitButton.disabled = false;
    startTimer();
    guessInput.focus();
  } catch (error) {
    message.textContent = 'Errore di connessione: impossibile avviare la partita.';
    message.style.color = '#b23a48';
    console.error('Errore avvio partita:', error);
  }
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

guessForm.addEventListener('submit', async (event) => {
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

  if (!gameId) {
    message.textContent = 'Partita non disponibile. Avviane una nuova.';
    message.style.color = '#b23a48';
    return;
  }

  submitButton.disabled = true;

  try {
    const params = new URLSearchParams({
      action: 'guess',
      gameId,
      guess,
      name: currentName,
    });

    const response = await fetch(`${APPS_SCRIPT_WEBAPP_URL}?${params.toString()}`);
    const data = await response.json();

    if (!data.ok) {
      throw new Error(data.error || 'Errore durante la verifica del tentativo');
    }

    addAttempt(guess, Number(data.matches || 0));

    if (data.win) {
      gameOver = true;
      stopTimer();
      secretDisplay.textContent = String(data.secret || '****');
      message.textContent = `Hai vinto! Con ${data.attempts} tentativi in ${formatElapsed(Number(data.timeSeconds || 0))}`;
      message.style.color = '#0a8f4e';
      guessInput.disabled = true;
      submitButton.textContent = 'Nuova partita';
      setTimeout(fetchAbsoluteRecord, 1200);
      return;
    }

    message.textContent = 'Riprova!';
    message.style.color = '#162447';
    guessInput.value = '';
    guessInput.focus();
  } catch (error) {
    message.textContent = 'Errore di connessione durante il tentativo.';
    message.style.color = '#b23a48';
    console.error('Errore tentativo:', error);
  } finally {
    submitButton.disabled = false;
  }
});

fetchAbsoluteRecord();
