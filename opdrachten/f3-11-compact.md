# Taak F3-11: Compacte groepstoegang

## Doel

Twee mensen zonder uitleg binnen één minuut in een groep. Minder stappen, duidelijker teksten, betere foutafhandeling.

## Wat te bouwen

### 1. Eén scan is genoeg

Nu: na het scannen van een uitnodiging moet de nieuwkomer een terugcode tonen die de uitnodiger scant.

Nieuw: scannen is genoeg om binnen te komen. Na het scannen:
- Toon "Je bent binnen!" / "You're in!" met viering
- Hoofdknop "Klaar" / "Done" gaat naar het groepsscherm
- Optionele knop "Laat je naam zien" / "Show your name" toont de terugcode

De terugcode werkt nog steeds, maar is niet meer verplicht. Dit betekent: de nieuwkomer wordt direct lid van de groep na het scannen van de uitnodigings-QR. Als de nieuwkomer geen terugcode toont, weet de uitnodiger niet wie er is bijgekomen.

### 2. Uitnodigscherm

Tekst boven de QR: "Laat iedereen dit scannen" / "Let everyone scan this"

De code is vijf minuten geldig (was twee). De timer ververst de QR automatisch voordat die verloopt. Het scherm blijft aan zolang het uitnodigscherm open is (wakeLock als beschikbaar, anders geen actie). Kort wisselen naar een andere app laat de uitnodiging bestaan; alleen sluiten of naar een ander scherm navigeren wist hem.

Verwijder "Stap 1 van 2" en "Scan nu de ander" — er is nog maar één stap.

### 3. Thuisscherm zonder groep

Als `st.kies` leeg is, toon twee grote knoppen in plaats van de huidige tekst en knoppen:
- "Ik begin een groep" / "I'm starting a group" → gaat naar `make`
- "Ik doe mee" / "I'm joining" → opent direct de scanner (`scan`)

De "Lees iets geheims"-knop verschijnt pas als je een groep hebt.

### 4. Camera geweigerd

Als de camera niet beschikbaar is of geweigerd, toon genummerde stappen voor het inschakelen:

**iPhone/iPad:**
1. Open Instellingen
2. Tik op Safari (of de naam van de browser)
3. Tik op Camera
4. Kies Sta toe

**Android:**
1. Tik op het slotje in de adresbalk
2. Tik op Sitemachtigingen (of Toestemmingen)
3. Zet Camera aan

Eindig met een knop "Probeer opnieuw" / "Try again" die `location.reload()` aanroept.

Detecteer het platform via `navigator.userAgent`: `/iPhone|iPad/` is iOS, anders Android-instructies.

### 5. Waarschuwing bij de code

Vervang de bestaande waarschuwingstekst door:

NL: "Dit is de sleutel van je groep. Laat hem scannen, stuur hem niet door. Heeft de ander de app nog niet? Stuur dan systemplot.com."

EN: "This is the key to your group. Let them scan it, don't send it. Don't they have the app yet? Send them systemplot.com."

### 6. Leden die niet teruggescand zijn

Wie geen terugcode toont, staat niet in de ledenlijst van de uitnodiger. Dat is bewust: de uitnodiger hoeft niet te weten wie er zijn.

Voeg een knop toe onder de ledenlijst: "Nieuwe sleutel voor de groep" / "New key for the group"

Wat de knop doet:
- Genereer een nieuwe kringsleutel (verhoog `seq`, maak nieuwe sleutel)
- Wis de ledenlijst behalve jezelf
- Toon het uitnodigscherm met de nieuwe code
- Toon boven de QR: "Laat iedereen die erbij hoort opnieuw scannen." / "Let everyone who belongs scan again."

Dit maakt de oude sleutel ongeldig. Wie de nieuwe code scant, is er weer bij. Wie dat niet doet, kan geen nieuwe berichten of afspraken meer lezen.

### 7. Teksten

Voeg toe of wijzig in `L`:

| Sleutel | NL | EN |
|---|---|---|
| letScan | Laat iedereen dit scannen | Let everyone scan this |
| showName | Laat je naam zien | Show your name |
| startGroup | Ik begin een groep | I'm starting a group |
| joinGroup | Ik doe mee | I'm joining |
| tryAgain | Probeer opnieuw | Try again |
| cameraIphone | Open Instellingen → Safari → Camera → Sta toe | Open Settings → Safari → Camera → Allow |
| cameraAndroid | Tik op het slotje → Sitemachtigingen → Camera aan | Tap the lock → Site permissions → Camera on |
| inviteWarning | Dit is de sleutel van je groep. Laat hem scannen, stuur hem niet door. Heeft de ander de app nog niet? Stuur dan systemplot.com. | This is the key to your group. Let them scan it, don't send it. Don't they have the app yet? Send them systemplot.com. |
| renewGroupKey | Nieuwe sleutel voor de groep | New key for the group |
| renewNotice | Laat iedereen die erbij hoort opnieuw scannen. | Let everyone who belongs scan again. |

Verwijder ongebruikte teksten als `step1`, `step2`, `scanThem`.

### 8. Cache en versie

Verhoog VERSION naar 21 in sw.js. Verhoog de versie in de settingspagina naar 0.1.2.

## Bronnen

- `index.html`: bestaande scan-, uitnodig- en groepslogica
- `sw.js`: cacheversie
- `testen/*.cjs`: bestaande tests

## Wat niet mag

- Geen netwerkverzoeken buiten de cache
- De ledenlijst nooit naar de server of in een log
- Geen handmatige tijdstippen; gebruik `Date.now()` en `setTimeout`/`setInterval`
- Geen externe bibliotheken toevoegen

## Klaar als

1. Na het scannen van een uitnodiging kom je direct in de groep ("Je bent binnen!")
2. De terugcode is optioneel via "Laat je naam zien"
3. Uitnodigingen zijn vijf minuten geldig en verversen automatisch
4. Kort wisselen naar een andere app wist de uitnodiging niet
5. Thuisscherm zonder groep toont "Ik begin een groep" en "Ik doe mee"
6. Camera geweigerd toont platformspecifieke instructies en "Probeer opnieuw"
7. De waarschuwing bij de QR vermeldt systemplot.com
8. "Nieuwe sleutel voor de groep" genereert een nieuwe sleutel, wist de ledenlijst en toont het uitnodigscherm
9. Zes profielen scannen dezelfde code en kunnen daarna allemaal dezelfde geheime boodschap lezen
10. Een groep aangemaakt met versie 20 (cache 20) blijft bestaan na update naar versie 21
11. Alle bestaande tests in `testen/*.cjs` slagen (na aanpassing)
12. agy goedgekeurd

## Oplevering

- Commits op branch `codex/f3-compact`
- Verslag in `verslagen/f3-11-compact.md`
- Aangepaste of nieuwe tests waar nodig
