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
let prefetchedGamePromise = null;

const formatElapsed = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const getElapsedSeconds = () => Math.floor((Date.now() - startTime) / 1000);

const fetchJson = async (url) => {
  const response = await fetch(url);
  return response.json();
};

const fetchAbsoluteRecord = async () => {
  if (!APPS_SCRIPT_WEBAPP_URL) {
    recordDisplay.textContent = 'Record assoluto: endpoint non configurato';
    return null;
  }

  try {
    const data = await fetchJson(`${APPS_SCRIPT_WEBAPP_URL}?action=record`);

    if (!data.ok || !data.record) {
      recordDisplay.textContent = 'Record assoluto: non disponibile';
      return null;
    }

    recordDisplay.textContent = `Record assoluto: ${data.record.attempts} tentativi in ${formatElapsed(data.record.timeSeconds)}`;
    return data.record;
  } catch (error) {
    recordDisplay.textContent = 'Record assoluto: non disponibile';
    console.error('Errore nel recupero record:', error);
    return null;
  }
};

const requestNewGameId = async () => {
  const data = await fetchJson(`${APPS_SCRIPT_WEBAPP_URL}?action=start`);

  if (!data.ok || !data.gameId) {
    throw new Error(data.error || 'Impossibile avviare la partita');
  }

  return data.gameId;
};

const prefetchGame = () => {
  if (!APPS_SCRIPT_WEBAPP_URL) {
    prefetchedGamePromise = null;
    return;
  }

  if (!prefetchedGamePromise) {
    prefetchedGamePromise = requestNewGameId().catch((error) => {
      prefetchedGamePromise = null;
      throw error;
    });
  }
};

const consumePrefetchedGame = async () => {
  if (!prefetchedGamePromise) {
    return requestNewGameId();
  }

  const readyId = await prefetchedGamePromise;
  prefetchedGamePromise = null;
  prefetchGame();
  return readyId;
};

const warmupDuringLogin = () => {
  fetchAbsoluteRecord();
  prefetchGame();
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

const formatMatchText = (matches) => (matches === 1 ? '1 cifra corretta' : `${matches} cifre corrette`);

const addAttempt = (guess, matches) => {
  const listItem = document.createElement('li');
  const guessValue = document.createElement('span');
  const resultValue = document.createElement('span');

  guessValue.textContent = guess;
  resultValue.textContent = formatMatchText(matches);

  listItem.append(guessValue, resultValue);
  attemptsList.prepend(listItem);
};

const resetGameUi = () => {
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
};

const startNewGame = async () => {
  resetGameUi();

  if (!APPS_SCRIPT_WEBAPP_URL) {
    message.textContent = 'Endpoint non configurato.';
    message.style.color = '#b23a48';
    return;
  }

  try {
    gameId = await consumePrefetchedGame();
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

startForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  if (!name) {
    return;
  }

  currentName = name;
  playerName.textContent = currentName;
  startScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  await startNewGame();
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
    await startNewGame();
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
    const params = new URLSearchParams({ action: 'guess', gameId, guess, name: currentName });
    const data = await fetchJson(`${APPS_SCRIPT_WEBAPP_URL}?${params.toString()}`);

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

warmupDuringLogin();
