# website

Sito statico pronto per GitHub Pages con un mini-gioco:

- viene generato un numero segreto casuale di 4 cifre;
- il numero resta nascosto finché non viene indovinato;
- ogni tentativo viene mostrato con il conteggio delle cifre corrette nella posizione giusta;
- quando il tentativo coincide con il numero segreto, il numero viene rivelato.

## Avvio locale

```bash
python3 -m http.server 8000
```

Poi apri `http://localhost:8000`.

## Log tentativi su Google Sheets (Apps Script)

Per salvare numero di tentativi e nickname (una riga per ogni vittoria):

1. Apri un Google Sheet e collega un progetto Apps Script.
2. Copia il codice da `appscript/Code.gs`.
3. Fai il deploy come **Web app** (`Deploy > New deployment > Web app`):
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Copia l'URL della Web app pubblicata.
5. In `script.js`, imposta `APPS_SCRIPT_WEBAPP_URL` con quell'URL.

La tabella avrà due colonne: **Tentativi** e **Nickname**. Ogni vittoria aggiungerà una nuova riga.
