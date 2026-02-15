# Indovina il numero segreto

Sito statico pronto per GitHub Pages con un mini-gioco:

- il numero segreto viene generato lato server (Google Apps Script);
- il numero resta nascosto finché non viene indovinato;
- ogni tentativo viene verificato lato server e mostrato con il conteggio delle cifre corrette nella posizione giusta;
- quando il tentativo coincide con il numero segreto, il numero viene rivelato.

## Sicurezza

Il numero segreto **non è più presente in JavaScript lato client**.
Il frontend riceve solo:

- un `gameId` alla partenza della partita (`action=start`);
- il risultato del tentativo (`matches`, `win`, ecc.) con `action=guess`.

In questo modo il segreto non è leggibile pubblicamente nel browser prima della vittoria.


## Ottimizzazioni prestazioni

Durante la schermata di login (inserimento nome), il frontend usa quel tempo come **buffer**:

- pre-carica il record assoluto (`action=record`);
- pre-avvia una partita (`action=start`) e conserva in memoria un `gameId` già pronto.

Quando l'utente entra nella schermata di gioco, la partita è già inizializzata e l'input può essere usato subito, riducendo la latenza percepita.

## Avvio locale

```bash
python3 -m http.server 8000
```

Poi apri `http://localhost:8000`.
