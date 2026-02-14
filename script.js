const secretDisplay = document.getElementById('secret-display');
const guessForm = document.getElementById('guess-form');
const guessInput = document.getElementById('guess-input');
const attemptsList = document.getElementById('attempts-list');
const message = document.getElementById('message');
const submitButton = guessForm.querySelector('button');

const secretNumber = String(Math.floor(Math.random() * 9000) + 1000);
let gameOver = false;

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

  const guess = guessInput.value.trim();

  if (!/^\d{4}$/.test(guess)) {
    message.textContent = 'Inserisci esattamente 4 cifre numeriche.';
    message.style.color = '#b23a48';
    return;
  }

  const matches = countCorrectDigitsInPosition(guess, secretNumber);
  addAttempt(guess, matches);

  if (guess === secretNumber) {
    gameOver = true;
    secretDisplay.textContent = secretNumber;
    message.textContent = 'Hai vinto! Numero segreto rivelato.';
    message.style.color = '#0a8f4e';
    guessInput.disabled = true;
    submitButton.disabled = true;
    return;
  }

  message.textContent = 'Riprova!';
  message.style.color = '#162447';
  guessInput.value = '';
  guessInput.focus();
});
