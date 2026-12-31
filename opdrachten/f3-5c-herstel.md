# Opdracht F3-5c: herstel versie 23

Bouwer: Codex. Beoordelaar: agy.

## Wat moet er gebeuren

### 1. iPhone Safari-advies op joined

Op het scherm `joined`, alleen als `needsInstall()` waar is, vervang de huidige stappen voor het beginscherm door:

NL: "Je groep staat nu in Safari. Open systemplot.com daar minstens elke week, anders kan Safari hem wissen. Op je beginscherm begint de app leeg en moet je opnieuw scannen."

EN: "Your group is now in Safari. Open systemplot.com there at least once a week, or Safari may erase it. On your home screen the app starts empty and you need to scan again."

Verwijder de stappen (installStep1, installStep2) uit dit adviesblok. De titel mag blijven of weg, zolang de tekst hierboven er staat.

### 2. Tweede QR-code niet vanzelf

Op het scherm `joined` mag de terug-QR (voor de uitnodiger) niet vanzelf getoond worden. Toon altijd alleen de knop "Laat je naam zien" / "Show your name", met eronder in klein de tekst "Hoeft niet" / "Optional".

Pas de schermfunctie `S.joined` aan zodat:
- De QR niet direct zichtbaar is
- De knop `showName` altijd zichtbaar is
- Onder de knop een `<small>` met "Hoeft niet" / "Optional" staat

De bestaande actie `A.showName` die naar scherm `return` gaat blijft werken.

### 3. Bij Nodig uit: systemplot.com zin weghalen

In het scherm `S.invite` staat de tekst `inviteWarning` met een zin over het sturen van systemplot.com als de ander de app nog niet heeft. Verwijder die zin uit beide talen. De rest van de waarschuwing ("Dit is de sleutel van je groep. Laat hem scannen, stuur hem niet door.") blijft staan.

### 4. VERSION verhogen

- Verhoog VERSION in sw.js van 23 naar 24
- Verhoog de versie in settings naar 0.1.4

## Wat niet mag

- Geen wijzigingen aan opslagsleutels of versleutelingslogica
- Geen wijzigingen aan de QR-pakketstructuur

## Klaar als

1. Op iPhone Safari toont `joined` het nieuwe advies zonder beginschermstappen
2. Op `joined` is de QR niet zichtbaar, alleen de knop met "Hoeft niet" / "Optional"
3. `inviteWarning` bevat geen zin over systemplot.com sturen
4. VERSION is 24, app is 0.1.4
5. Alle bestaande tests slagen

## Oplevering

Commit met bericht "Herstel joined-scherm en invite-tekst". Schrijf kort verslag naar `verslagen/f3-5c-herstel.md`.
