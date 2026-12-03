# Apri la cassaforte

Un mini-gioco statico (HTML + CSS + JS, nessun backend): indovina la combinazione di 3, 4, 5 o 6 cifre.
A ogni tentativo le ruote della cassaforte girano e si accende una spia per ogni cifra al posto giusto.

Gioca: https://giacoct.github.io/SecretNumber/

- In italiano o in inglese (dalla lingua del browser, con un pulsante IT/EN).
- Il cronometro parte al primo tentativo; il record personale resta salvato nel browser.
- La combinazione non viene mai salvata in chiaro: il browser conserva solo firme HMAC fatte con
  una chiave non esportabile. Non c'è nulla da leggere nella console o in memoria.

## Sviluppo

```bash
npm test                      # test della logica (Node ≥ 20)
python3 -m http.server 8000   # anteprima su http://localhost:8000
```
