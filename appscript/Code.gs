/**
 * Endpoint Web App del gioco.
 *
 * GET ?action=start                       -> crea una nuova partita e ritorna gameId
 * GET ?action=guess&gameId=...&guess=... -> valida un tentativo e ritorna il risultato
 * GET ?action=record                      -> ritorna il record assoluto (min tentativi, poi min tempo)
 */
var GAME_PREFIX = 'game:';
var GAME_TTL_SECONDS = 6 * 60 * 60;

function doGet(e) {
  try {
    const action = (e.parameter.action || '').toLowerCase();

    if (action === 'start') {
      return startGame();
    }

    if (action === 'guess') {
      return checkGuess(e);
    }

    if (action === 'record') {
      return getRecord();
    }

    return jsonResponse({ ok: false, error: 'Invalid action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost() {
  return jsonResponse({ ok: false, error: 'Use GET actions: start, guess, record' });
}

function startGame() {
  const gameId = Utilities.getUuid();
  const secret = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const state = {
    secret: secret,
    attempts: 0,
    startMs: Date.now()
  };

  saveGameState_(gameId, state);

  return jsonResponse({ ok: true, gameId: gameId });
}

function checkGuess(e) {
  const gameId = String(e.parameter.gameId || '').trim();
  const guess = String(e.parameter.guess || '').trim();
  const name = String(e.parameter.name || '').trim();

  if (!gameId) {
    return jsonResponse({ ok: false, error: 'gameId mancante' });
  }

  if (!/^\d{4}$/.test(guess)) {
    return jsonResponse({ ok: false, error: 'Tentativo non valido' });
  }

  const state = loadGameState_(gameId);
  if (!state) {
    return jsonResponse({ ok: false, error: 'Partita non trovata o scaduta' });
  }

  const matches = countMatches_(guess, state.secret);
  state.attempts += 1;

  if (guess !== state.secret) {
    saveGameState_(gameId, state);
    return jsonResponse({
      ok: true,
      win: false,
      matches: matches,
      attempts: state.attempts
    });
  }

  const timeSeconds = Math.max(0, Math.floor((Date.now() - Number(state.startMs || Date.now())) / 1000));
  saveWin_(name, state.attempts, timeSeconds);
  deleteGameState_(gameId);

  return jsonResponse({
    ok: true,
    win: true,
    matches: matches,
    attempts: state.attempts,
    timeSeconds: timeSeconds,
    secret: state.secret
  });
}

function getRecord() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Log');
  if (!sheet || sheet.getLastRow() <= 1) {
    return jsonResponse({ ok: true, record: null });
  }

  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues();
  let best = null;

  rows.forEach(function (row) {
    const attempts = Number(row[1] || 0);
    const timeSeconds = Number(row[2] || 0);

    if (!attempts) {
      return;
    }

    if (!best
      || attempts < best.attempts
      || (attempts === best.attempts && timeSeconds < best.timeSeconds)) {
      best = { attempts: attempts, timeSeconds: timeSeconds };
    }
  });

  return jsonResponse({ ok: true, record: best });
}

function saveWin_(name, attempts, timeSeconds) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Log')
    || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Log');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Nome', 'Tentativi', 'TempoSecondi']);
  }

  sheet.appendRow([
    name.slice(0, 24),
    Number(attempts || 0),
    Number(timeSeconds || 0)
  ]);
}

function loadGameState_(gameId) {
  const key = GAME_PREFIX + gameId;
  const raw = CacheService.getScriptCache().get(key)
    || PropertiesService.getScriptProperties().getProperty(key);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (err) {
    deleteGameState_(gameId);
    return null;
  }
}

function saveGameState_(gameId, state) {
  const key = GAME_PREFIX + gameId;
  const payload = JSON.stringify(state);

  CacheService.getScriptCache().put(key, payload, GAME_TTL_SECONDS);
  PropertiesService.getScriptProperties().setProperty(key, payload);
}

function deleteGameState_(gameId) {
  const key = GAME_PREFIX + gameId;
  CacheService.getScriptCache().remove(key);
  PropertiesService.getScriptProperties().deleteProperty(key);
}

function countMatches_(guess, secret) {
  let matches = 0;

  for (let i = 0; i < secret.length; i += 1) {
    if (guess[i] === secret[i]) {
      matches += 1;
    }
  }

  return matches;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
