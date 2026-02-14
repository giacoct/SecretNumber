const secretDisplay = document.getElementById('secret-display');
const guessForm = document.getElementById('guess-form');
const nicknameInput = document.getElementById('nickname-input');
const guessInput = document.getElementById('guess-input');
const attemptsList = document.getElementById('attempts-list');
const message = document.getElementById('message');
const submitButton = guessForm.querySelector('button');

// Inserisci qui l'URL del deployment Web App di Apps Script.
const APPS_SCRIPT_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwiSjvmI1mvOH-8_wFbSyIcvAE-mcKPYmQBTdf7HA40m45EdbNR8MJ3CPffXv2hMvZV3g/exec';

const secretNumber = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
let gameOver = false;
let attemptsCount = 0;

const logWinAttempt = async (attempts) => {
  if (!APPS_SCRIPT_WEBAPP_URL) {
    return;
  }

  const payload = { attempts, nickname };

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

guessInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    submitButton.click();
  }
});

guessForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (gameOver) {
    return;
  }

  const nickname = nicknameInput.value.trim();
  const guess = guessInput.value.trim();

  if (!nickname) {
    message.textContent = 'Inserisci un nickname.';
    message.style.color = '#b23a48';
    return;
  }

  if (!/^\d{4}$/.test(guess)) {
    message.textContent = 'Inserisci esattamente 4 cifre numeriche.';
    message.style.color = '#b23a48';
    return;
  }

  const matches = countCorrectDigitsInPosition(guess, secretNumber);
  attemptsCount += 1;
  addAttempt(guess, matches);

  if (guess === secretNumber) {
    gameOver = true;
    secretDisplay.textContent = secretNumber;
    message.textContent = `Hai vinto! Con ${attemptsCount} tentativi`;
    message.style.color = '#0a8f4e';
    nicknameInput.disabled = true;
    guessInput.disabled = true;
    submitButton.disabled = true;
    logWinAttempt(attemptsCount, nickname);
    return;
  }

  message.textContent = 'Riprova!';
  message.style.color = '#162447';
  guessInput.value = '';
  guessInput.focus();
});
