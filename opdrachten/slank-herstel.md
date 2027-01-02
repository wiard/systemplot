# Opdracht: slank-herstel — fixes na agy-review

Herstel de vier problemen uit `verslagen/systemplot-slank-review.md` op branch `codex/systemplot-slank`. De eigenaar heeft de volgende beslissingen genomen:

## Beslissingen

### 1. QR-grootte bij 6 leden

- Leden in een boeking worden opgeslagen als kort nummer (1-6 volgens de volgorde in de ledenlijst), niet als volledige naam.
- Notitie hoogstens 40 tekens (`maxlength="40"`).
- Als een boeking-QR toch boven 600 tekens komt: toon als reeks met het bestaande mechanisme van Bijwerken (meerdere QR's die wisselen).

### 2. Publieke sleutel binnen AES-GCM

- De publieke sleutel komt binnen de AES-GCM-versleuteling, niet in de header.
- Gebruik gecomprimeerde P-256-sleutel (33 bytes) in plaats van ongecomprimeerd (65 bytes).
- Niets leesbaars in de QR buiten versie + groeps-id + IV.

### 3. Drie bugs herstellen

#### 3a. importBook zet verwijderde leden niet meer terug

De ledenlijst verandert alleen door meedoen en verwijderen. `importBook` voegt geen leden toe uit historische `r.names`. De namen in `r.names` worden gebruikt voor weergave, niet voor ledenbeheer.

#### 3b. checkOverDeposit bij verrekend

Bij `settled` (verrekend) moet de richtingswissel eerst gebeuren voordat `checkOverDeposit` wordt aangeroepen. De schuldenaar die aflost krijgt geen foutieve borgwaarschuwing.

#### 3c. Herhaalde QR-scan debounce

`startCamera` moet herhaalde scans van dezelfde QR negeren. Geen 60×/s herverwerken van dezelfde zichtbare code.

## Tests

Voeg tests toe voor alle vier de punten:

1. **QR-grootte**: Een boeking met 6 leden en 40 tekens notitie is korter dan 600 tekens.
2. **Publieke sleutel**: De base64url-string voor `#b=` bevat geen leesbare publieke sleutel (controleer dat de eerste 30+ bytes alleen versie/gid/iv zijn).
3. **importBook**: Na lidverwijdering en Bijwerken blijft de ledenlijst ongewijzigd (verwijderde leden keren niet terug).
4. **checkOverDeposit**: Bij verrekend krijgt de aflosser geen foutieve borgwaarschuwing.
5. **Debounce**: Twee identieke scans binnen 1 seconde resulteren in slechts één toast/actie.
6. **Reeks voor grote boekingen**: Een uitzonderlijk grote boeking (oude v30-regel) toont als reeks, niet als fout.

Alle bestaande tests moeten groen blijven.

## Niet doen

- Niets pushen
- Geen nieuwe features buiten deze opdracht
- De ledenlijst verandert alleen door meedoen en verwijderen

## Oplevering

1. Wijzigingen in `index.html`
2. Tests bijgewerkt in `testen/systemplot-slank.cjs`
3. VERSION omhoog (32)
4. Cache-versie in sw.js omhoog
5. Verslag in `verslagen/slank-herstel.md`

## Klaar als

- Alle 6 nieuwe tests slagen
- Alle bestaande tests groen
- agy keurt goed
