// Every visible string, in Italian and English. Both languages must have the same keys.

const itAttempts = (n) => (n === 1 ? '1 tentativo' : `${n} tentativi`);
const enAttempts = (n) => (n === 1 ? '1 guess' : `${n} guesses`);

export const TEXT = {
  it: {
    title: 'Apri la cassaforte',
    hint: (d) => `La combinazione ha ${d} cifre. Per ogni cifra al posto giusto si accende una spia.`,
    guessLabel: 'Combinazione',
    guess: 'Prova',
    newGame: 'Nuova cassaforte',
    menu: 'Menu',
    digits: 'Cifre',
    switchTo: 'EN',
    switchLabel: 'Switch to English',
    timerLabel: 'Tempo',
    tooShort: (d) => `Servono ${d} cifre.`,
    matches: (n) =>
      n === 0 ? 'Nessuna cifra al posto giusto.' : n === 1 ? '1 cifra al posto giusto.' : `${n} cifre al posto giusto.`,
    win: (code, n, time) => `Aperta! La combinazione era ${code}: ${itAttempts(n)} in ${time}.`,
    newRecord: ' Nuovo record!',
    gold: (n) => (n === 0 ? ' Ma è vuota!' : n === 1 ? ' Dentro c’è 1 lingotto d’oro.' : ` Dentro ci sono ${n} lingotti d’oro.`),
    best: (d, n, time) => `Record a ${d} cifre: ${itAttempts(n)} in ${time}`,
    noBest: (d) => `Ancora nessun record a ${d} cifre.`,
  },
  en: {
    title: 'Crack the safe',
    hint: (d) => `The combination has ${d} digits. A lamp lights up for each digit in the right place.`,
    guessLabel: 'Combination',
    guess: 'Try',
    newGame: 'New safe',
    menu: 'Menu',
    digits: 'Digits',
    switchTo: 'IT',
    switchLabel: "Passa all'italiano",
    timerLabel: 'Time',
    tooShort: (d) => `Enter ${d} digits.`,
    matches: (n) =>
      n === 0 ? 'No digits in the right place.' : n === 1 ? '1 digit in the right place.' : `${n} digits in the right place.`,
    win: (code, n, time) => `Cracked! The combination was ${code}: ${enAttempts(n)} in ${time}.`,
    newRecord: ' New record!',
    gold: (n) => (n === 0 ? ' But it’s empty!' : n === 1 ? ' Inside: 1 gold bar.' : ` Inside: ${n} gold bars.`),
    best: (d, n, time) => `${d}-digit record: ${enAttempts(n)} in ${time}`,
    noBest: (d) => `No ${d}-digit record yet.`,
  },
};

/** A saved choice wins; otherwise Italian browsers get Italian and everyone else English. */
export const pickLanguage = (saved, browserLanguage = '') =>
  TEXT[saved] ? saved : browserLanguage.toLowerCase().startsWith('it') ? 'it' : 'en';
