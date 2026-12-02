# Indovina il numero segreto

Un mini-gioco statico (HTML + CSS + JS, nessun backend), pronto per GitHub Pages.

- Il numero segreto ha 4 cifre ed è generato nel browser.
- A ogni tentativo vedi quante cifre sono al posto giusto (●).
- Il cronometro parte al primo tentativo; il tuo record personale resta salvato nel browser.
- In italiano o in inglese (scelto dalla lingua del browser, con un pulsante IT/EN).
- Il segreto vive solo dentro una closure: non si legge dalla console (ma chi usa il debugger può comunque trovarlo).

## Avvio locale

Apri `index.html` nel browser, oppure:

```bash
python3 -m http.server 8000
```

e vai su `http://localhost:8000`.
