# website

Sito statico pronto per GitHub Pages con un mini-gioco:

- prima schermata per inserire il **nome**;
- avvio partita mantenendo il nome;
- numero segreto casuale di 4 cifre inizialmente nascosto;
- elenco tentativi con conteggio cifre corrette nella posizione giusta;
- cronometro compatto in overlay;
- in caso di vittoria: messaggio con tentativi + tempo e pulsante che diventa **Nuova partita** (stesso nome);
- in fondo alla pagina è visibile il **record assoluto** letto dal foglio Google (solo tentativi e tempo).

## Avvio locale

```bash
python3 -m http.server 8000
```

Poi apri `http://localhost:8000`.

## Log su Google Sheets (Apps Script)

Per salvare una riga per ogni vittoria con nome, tentativi e tempo, e leggere il record assoluto dal foglio:

1. Apri un Google Sheet e collega un progetto Apps Script.
2. Copia il codice da `appscript/Code.gs`.
3. Fai il deploy come **Web app** (`Deploy > New deployment > Web app`):
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Copia l'URL della Web app pubblicata.
5. In `script.js`, imposta `APPS_SCRIPT_WEBAPP_URL` con quell'URL.

La tabella `Log` avrà le colonne: **Nome**, **Tentativi**, **TempoSecondi**.


Il record mostrato in pagina viene letto via `GET ?action=record` dall'Apps Script e mostra solo **Tentativi** + **TempoSecondi** (non il nome).
