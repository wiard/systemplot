# Opdracht F3-5: sneller meedoen

Versie 23. Bouwer: Codex. Beoordelaar: agy.

## Doel

Wie een uitnodigingslink opent zonder toegangscode, kan direct meedoen zonder de app eerst los te installeren en daarna opnieuw te scannen. De uitnodiging blijft in het geheugen tot de toegangscode is gekozen. Op iPhone Safari volgt het advies voor het beginscherm pas na het meedoen.

## Wat moet er gebeuren

### 1. Uitnodiging in geheugen

Als iemand zonder toegangscode (st.key is null en geen localStorage) een link met `#i=` opent:
- Bewaar de uitnodigingsgegevens alleen in een JavaScript-variabele, nooit in opslag.
- Valideer de QR-code en controleer of hij nog geldig is op het moment van openen.
- Toon het scherm `invited` (nieuw) met:
  - "Je bent uitgenodigd" / "You're invited"
  - Groepsnaam en symbool van de uitnodiger
  - Velden: naam, emoji, toegangscode (dezelfde als scherm `you`)
  - Hulptekst toegangscode: "Drie losse woorden zijn makkelijk te onthouden. Minstens 12 tekens. Vergeten is kwijt: niemand kan hem herstellen." / "Three random words are easy to remember. At least 12 characters. Forget it and it's gone: nobody can reset it."
- De gebruiker heeft 10 minuten vanaf het openen van de link om zijn code te kiezen.
- Na het kiezen: maak de opslag aan, sla de toestand op, word lid van de groep, ga naar het scherm `joined` en toon de QR voor de uitnodiger.
- Als de 10 minuten voorbij zijn: toon het scherm `expired` (nieuw) met "Deze code is verlopen. Scan opnieuw." / "This code has expired. Scan again." en een knop om naar start te gaan.

### 2. iPhone Safari: direct meedoen

Verwijder het scherm `install` dat nu voorkomt dat iPhonegebruikers direct meedoen. In plaats daarvan:
- Laat de gebruiker direct meedoen via het scherm `invited`.
- Toon pas na het meedoen (op scherm `joined`) een adviesblok:
  - "Zet Systemplot op je beginscherm" / "Add Systemplot to your home screen"
  - "1. Tik op het deelicoon onderaan" / "1. Tap the share icon below"
  - "2. Kies 'Zet op beginscherm'" / "2. Choose 'Add to Home Screen'"
  - "In Safari kan je groep verdwijnen als je geschiedenisgegevens wist. In de app op je beginscherm blijft alles staan." / "In Safari your group may disappear if you clear history data. In the app on your home screen everything stays."
- Dit advies verschijnt alleen op iPhone Safari (niet in standalone modus).

### 3. Tekstaanpassingen

- Hulptekst bij veld "Toegangscode" (scherm `you` en `invited`):
  - NL: "Drie losse woorden zijn makkelijk te onthouden. Minstens 12 tekens. Vergeten is kwijt: niemand kan hem herstellen."
  - EN: "Three random words are easy to remember. At least 12 characters. Forget it and it's gone: nobody can reset it."
- Bij scherm `invite`:
  - NL: "Scan met de camera van je telefoon"
  - EN: "Scan with your phone's camera"
  (Dit is een toevoeging, niet ter vervanging van de bestaande waarschuwingstekst.)

### 4. Font naar woff2

- Vervang `fonts/BagelFatOne-Regular.ttf` door `fonts/BagelFatOne-Regular.woff2` (al aangemaakt).
- Pas `index.html` aan: `src:url(fonts/BagelFatOne-Regular.woff2) format('woff2')`
- Pas `sw.js` aan: vervang `./fonts/BagelFatOne-Regular.ttf` door `./fonts/BagelFatOne-Regular.woff2`
- Verwijder het oude .ttf bestand.

### 5. VERSION verhogen

- Verhoog VERSION in sw.js van 22 naar 23.
- Pas de versie in settings aan naar 0.1.3.

## Wat niet mag

- Geen wijzigingen aan opslagsleutels (`tafel-opslag-2`) of versleutelingslogica.
- Geen wijzigingen aan de QR-pakketstructuur of tijdslimiet van 5 minuten op de QR zelf.
- De uitnodiging mag nooit in localStorage of sessionStorage terechtkomen voordat de toegangscode is gekozen.
- Geen externe bronnen of CDN.

## Bronnen

- `index.html`: alle code
- `sw.js`: service worker met ASSETS-lijst
- `fonts/BagelFatOne-Regular.woff2`: nieuw fontbestand

## Klaar als

1. Een nieuwe gebruiker die `https://systemplot.com/#i=...` opent, ziet direct het scherm `invited` met naam en toegangscode.
2. Na het kiezen van de code is hij lid en ziet hij scherm `joined` met de QR voor de uitnodiger.
3. Op iPhone Safari verschijnt na `joined` het advies voor het beginscherm.
4. Als hij langer dan 10 minuten wacht, ziet hij het scherm `expired`.
5. De uitnodiging staat nooit in localStorage voordat de toegangscode is gekozen.
6. Het font Bagel laadt als woff2.
7. VERSION is 23.

## Oplevering

- Alle wijzigingen in `index.html`, `sw.js` en de fonts-map.
- Verwijder `fonts/BagelFatOne-Regular.ttf`.
- Schrijf `verslagen/f3-5-sneller-meedoen.md` met een korte beschrijving van wat je hebt gedaan.
