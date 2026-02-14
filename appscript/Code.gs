/**
 * Endpoint Web App per registrare i risultati in Google Sheets.
 *
 * GET  ?action=record  -> ritorna il record assoluto (min tentativi, poi min tempo)
 * POST                 -> aggiunge una vittoria al log
 */
function doGet(e) {
  try {
    const action = (e.parameter.action || '').toLowerCase();

    if (action !== 'record') {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Invalid action' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Log');
    if (!sheet || sheet.getLastRow() <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, record: null }))
        .setMimeType(ContentService.MimeType.JSON);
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

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, record: best }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Log')
      || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Log');

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Nome', 'Tentativi', 'TempoSecondi']);
    }

    const body = JSON.parse(e.postData.contents || '{}');
    sheet.appendRow([
      String(body.name || ''),
      Number(body.attempts || 0),
      Number(body.timeSeconds || 0)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
