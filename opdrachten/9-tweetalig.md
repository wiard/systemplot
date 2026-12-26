# Opdracht 9: Tweetalig

## Doel

Maak alle schermteksten in `index.html` tweetalig: Nederlands en Engels. De app kiest de taal automatisch op basis van `navigator.language` en biedt een NL/EN-knop om te wisselen.

## Wat te doen

### 1. Tekstentabel

Maak één object met alle schermteksten, met sleutels voor Nederlands (`nl`) en Engels (`en`). Bijvoorbeeld:

```javascript
const L = {
  nl: {
    welkom: 'Ontmoet mensen die hetzelfde willen.',
    // ...
  },
  en: {
    welkom: 'Meet people who want the same.',
    // ...
  }
};
```

### 2. Taalkeuze

- Bij de eerste keer laden: kies de taal op basis van `navigator.language` (begint met `nl` → Nederlands, anders Engels)
- Bewaar de taalkeuze in de toestand (st) en in localStorage
- Voeg een NL/EN-knop toe (bijvoorbeeld in het tabblad "ik" of onderaan het startscherm)
- De knop wisselt tussen de talen en onthoudt de keuze

### 3. Vertaling

- Vertaal alle schermteksten naar natuurlijk, kort Engels
- De naam "Tafel" blijft onvertaald (besluit 3 is open)
- Houd de teksten kort en helder

### 4. Layout op 360 px

Test dat de layout correct blijft op 360 px breed (smallere telefoons). De teksten mogen niet overlopen of afgekapt worden.

## Wat niet mag

- Externe vertaalbibliotheken
- Lange of formele Engelse teksten
- De naam "Tafel" vertalen

## Klaar als

- Alle schermteksten staan in de tekstentabel
- De app kiest de juiste taal op basis van `navigator.language`
- De NL/EN-knop werkt en onthoudt de keuze
- Layout klopt op 360 px breed
- Geen consolefouten

## Oplevering

- Commit de wijzigingen op je branch
- Schrijf `verslagen/9-tweetalig.md`
