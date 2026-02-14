# Indovina il numero segreto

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
