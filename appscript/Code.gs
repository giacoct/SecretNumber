/**
 * Endpoint Web App per registrare i risultati in Google Sheets.
 *
 * 1) Crea o usa un Google Sheet.
 * 2) Incolla questo file in Apps Script collegato al foglio.
 * 3) Deploy > New deployment > Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4) Copia l'URL del deployment e impostalo in APPS_SCRIPT_WEBAPP_URL in script.js.
 */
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
