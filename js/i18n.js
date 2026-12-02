// Every visible string, in Italian and English. Both languages must have the same keys.

const itAttempts = (n) => (n === 1 ? '1 tentativo' : `${n} tentativi`);
const enAttempts = (n) => (n === 1 ? '1 guess' : `${n} guesses`);

export const TEXT = {
  it: {
    title: 'Apri la cassaforte',
    hint: 'La combinazione ha 4 cifre. Per ogni cifra al posto giusto si accende una spia.',
    guessLabel: 'Combinazione',
    guess: 'Prova',
    newGame: 'Nuova cassaforte',
    switchTo: 'EN',
    switchLabel: 'Switch to English',
    timerLabel: 'Tempo',
    tooShort: 'Servono 4 cifre.',
    matches: (n) =>
      n === 0 ? 'Nessuna cifra al posto giusto.' : n === 1 ? '1 cifra al posto giusto.' : `${n} cifre al posto giusto.`,
    win: (code, n, time) => `Aperta! La combinazione era ${code}: ${itAttempts(n)} in ${time}.`,
    newRecord: ' Nuovo record!',
    best: (n, time) => `Record: ${itAttempts(n)} in ${time}`,
    noBest: 'Ancora nessun record.',
  },
  en: {
    title: 'Crack the safe',
    hint: 'The combination has 4 digits. A lamp lights up for each digit in the right place.',
    guessLabel: 'Combination',
    guess: 'Try',
    newGame: 'New safe',
    switchTo: 'IT',
    switchLabel: "Passa all'italiano",
    timerLabel: 'Time',
    tooShort: 'Enter 4 digits.',
    matches: (n) =>
      n === 0 ? 'No digits in the right place.' : n === 1 ? '1 digit in the right place.' : `${n} digits in the right place.`,
    win: (code, n, time) => `Cracked! The combination was ${code}: ${enAttempts(n)} in ${time}.`,
    newRecord: ' New record!',
    best: (n, time) => `Record: ${enAttempts(n)} in ${time}`,
    noBest: 'No record yet.',
  },
};

/** A saved choice wins; otherwise Italian browsers get Italian and everyone else English. */
export const pickLanguage = (saved, browserLanguage = '') =>
  TEXT[saved] ? saved : browserLanguage.toLowerCase().startsWith('it') ? 'it' : 'en';
