// Everything lives inside this closure, so the secret is not reachable from the console.
(() => {
  const DIGITS = 4;
  const BEST_KEY = 'secret-number-best';
  const LANG_KEY = 'secret-number-lang';

  const itAttempts = (n) => (n === 1 ? '1 tentativo' : `${n} tentativi`);
  const enAttempts = (n) => (n === 1 ? '1 guess' : `${n} guesses`);

  const TEXT = {
    it: {
      title: 'Indovina il numero segreto',
      hint: 'Un numero di 4 cifre. A ogni tentativo ti diciamo quante cifre sono al posto giusto.',
      guessLabel: 'Il tuo tentativo',
      guess: 'Prova',
      newGame: 'Nuova partita',
      switchTo: 'EN',
      switchLabel: 'Switch to English',
      tooShort: `Inserisci esattamente ${DIGITS} cifre.`,
      noMatch: 'Nessuna cifra al posto giusto. Riprova!',
      retry: 'Riprova!',
      win: (n, time) => `🎉 Hai vinto in ${itAttempts(n)} e ${time}!`,
      newRecord: ' Nuovo record!',
      best: (n, time) => `Il tuo record: ${itAttempts(n)} in ${time}`,
      noBest: 'Nessun record ancora: fai il primo!',
      matches: (n) => (n === 1 ? '1 cifra al posto giusto' : `${n} cifre al posto giusto`),
    },
    en: {
      title: 'Guess the secret number',
      hint: 'A 4-digit number. After each guess we tell you how many digits are in the right place.',
      guessLabel: 'Your guess',
      guess: 'Guess',
      newGame: 'New game',
      switchTo: 'IT',
      switchLabel: "Passa all'italiano",
      tooShort: `Enter exactly ${DIGITS} digits.`,
      noMatch: 'No digits in the right place. Try again!',
      retry: 'Try again!',
      win: (n, time) => `🎉 You won in ${enAttempts(n)} and ${time}!`,
      newRecord: ' New record!',
      best: (n, time) => `Your record: ${enAttempts(n)} in ${time}`,
      noBest: 'No record yet: set the first one!',
      matches: (n) => (n === 1 ? '1 digit in the right place' : `${n} digits in the right place`),
    },
  };

  const $ = (id) => document.getElementById(id);
  const secretDisplay = $('secret');
  const input = $('guess-input');
  const button = $('guess-button');
  const langButton = $('lang');
  const messageEl = $('message');
  const attemptsList = $('attempts');
  const timerDisplay = $('timer');
  const bestDisplay = $('best');

  let lang = localStorage.getItem(LANG_KEY) || (navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en');
  if (!TEXT[lang]) lang = 'en';
  let text = TEXT[lang];
  let secret = '';
  let attempts = 0;
  let startTime = 0;
  let timer = null;
  let gameOver = false;
  let message = () => '';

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
    bestDisplay.textContent = best ? text.best(best.attempts, formatTime(best.seconds)) : text.noBest;
  };

  const saveIfBest = (result) => {
    const best = loadBest();
    const isBest =
      !best || result.attempts < best.attempts || (result.attempts === best.attempts && result.seconds < best.seconds);
    if (isBest) localStorage.setItem(BEST_KEY, JSON.stringify(result));
    return isBest;
  };

  // Messages are stored as functions so they can be re-rendered when the language changes.
  const setMessage = (getText, tone = '') => {
    message = getText;
    messageEl.className = `message ${tone}`;
    messageEl.textContent = message();
  };

  const render = () => {
    document.documentElement.lang = lang;
    document.title = text.title;
    document.querySelectorAll('[data-text]').forEach((el) => {
      el.textContent = text[el.dataset.text];
    });
    input.setAttribute('aria-label', text.guessLabel);
    button.textContent = gameOver ? text.newGame : text.guess;
    langButton.textContent = text.switchTo;
    langButton.setAttribute('aria-label', text.switchLabel);
    attemptsList.querySelectorAll('.dots').forEach((dots) => {
      dots.setAttribute('aria-label', text.matches(Number(dots.dataset.matches)));
    });
    messageEl.textContent = message();
    showBest();
  };

  const showSecret = (value) => {
    secretDisplay.querySelectorAll('span').forEach((span, i) => {
      span.textContent = value[i];
    });
  };

  const addAttempt = (guess, matches) => {
    const item = document.createElement('li');
    const guessText = document.createElement('span');
    const dots = document.createElement('span');

    guessText.className = 'guess';
    guessText.textContent = guess;
    dots.className = 'dots';
    dots.dataset.matches = matches;
    dots.textContent = '●'.repeat(matches) + '○'.repeat(DIGITS - matches);
    dots.setAttribute('aria-label', text.matches(matches));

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
    setMessage(() => '');
    input.disabled = false;
    input.value = '';
    render();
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
      () => text.win(result.attempts, formatTime(result.seconds)) + (isBest ? text.newRecord : ''),
      'success',
    );
    input.disabled = true;
    render();
    button.focus();
  };

  const submitGuess = () => {
    if (gameOver) {
      newGame();
      return;
    }

    const guess = input.value;
    if (guess.length !== DIGITS) {
      setMessage(() => text.tooShort, 'error');
      input.focus();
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

    setMessage(() => (matches === 0 ? text.noMatch : text.retry));
    input.value = '';
    input.focus();
  };

  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, DIGITS);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submitGuess();
  });

  button.addEventListener('click', submitGuess);

  langButton.addEventListener('click', () => {
    lang = lang === 'it' ? 'en' : 'it';
    text = TEXT[lang];
    localStorage.setItem(LANG_KEY, lang);
    render();
  });

  newGame();
})();
