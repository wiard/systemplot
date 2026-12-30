# Taak F3-6: Camera-only en QR-vernieuwing

## Doel

Pas de app aan zodat uitnodigen alleen via de camera werkt, de QR vanzelf ververst, en de twee codeschermen duidelijk verschillen.

## Wijzigingen

### 1. Haal "Of kies een afbeelding" weg

In `S.scan` staat een label en input voor het kiezen van een afbeelding. Verwijder die volledig. Werkt de camera niet, toon dan uitleg hoe je toestemming geeft:

- NL: "Camera niet beschikbaar. Geef toestemming in je browserinstellingen."
- EN: "Camera unavailable. Allow access in your browser settings."

Pas `cameraHelp` in `L` aan.

### 2. QR-code automatisch verversen

Zolang het invite-scherm open is, ververs de QR elke 90 seconden (anderhalve minuut vóór verloop). Genereer een nieuwe code met `A.invite()`. De geldigheid blijft twee minuten (`QR_TTL=120000`). Stop het interval bij schermwissel of `visibilitychange` naar hidden.

Belangrijk: de terugcode op de vorige uitnodigingscode moet geldig blijven tot die oorspronkelijke code verloopt. Omdat `pending` nu kan wisselen terwijl de ander nog scant, moet je meerdere geldige `n`-waarden bijhouden:

- Vervang `let pending=null` door `let pendingList=[]` (een array van `{gid, n, exp}` objecten)
- Bij `A.invite()`: voeg een nieuw object toe aan `pendingList`, verwijder verlopen objecten (`exp <= Date.now()`)
- Bij het verifiëren van een terugcode: zoek in `pendingList` naar een object met matchende `gid` en `n` dat nog niet verlopen is
- Bij `clearQR()`: maak `pendingList` leeg

Test dat:
1. Je een invite toont
2. Na 90 seconden de QR ververst
3. Iemand die de oude QR al gescand had, nog een geldige terugcode kan sturen
4. Die terugcode wordt geaccepteerd zolang de oorspronkelijke verlooptijd niet verstreken is

### 3. Nodig uit boven de afspraak

In `S.group`: verplaats `${button('invite','invite','', 'pri')}` naar direct onder de `.members` div en boven `<h2>${t('appointment')}</h2>`.

### 4. Vingerafdruk uit beeld

In `S.settings`: verwijder `<h2>${t('fingerprint')}</h2><code>${esc(st.vp)}</code>`. De vingerafdruk blijft intern bestaan (`st.vp`), maar wordt niet meer getoond.

### 5. Twee codeschermen met eigen kleur en kop

De rest van de vormgeving blijft gelijk: de spin, zijn vier standen, de confetti, de lettertypen en de kleuren van alle andere schermen.

**Invite-scherm (stap 1):**
- Achtergrondkleur blijft blauw (`--blue`, `#3B4DFF`)
- Kop NL: "Stap 1 van 2: laat de ander scannen"
- Kop EN: "Step 1 of 2: let them scan you"
- Voeg `step1` toe aan `L`
- Knop onderaan heet `scanThem` in plaats van `scan`:
  - NL: "Scan nu de ander"
  - EN: "Now scan them"

**Return-scherm (stap 2):**
- Achtergrondkleur wordt druif (`--grape`, `#7A2BFF`) met witte tekst
- Kop NL: "Stap 2 van 2: laat {naam} jou terugscannen"
- Kop EN: "Step 2 of 2: let {name} scan you back"
- Voeg `step2` toe aan `L` (met `{naam}` als placeholder)

Pas de CSS-regel voor `body[data-screen=return]` aan in de `<style>` sectie zodat die druif als achtergrond krijgt.

### 6. Nieuwe iconen: spin met feesthoed

Maak twee nieuwe PNG-iconen van de spin met feesthoed (de mascot uit de code). Gebruik dezelfde SVG als in `mascot('wave')`, maar:
- Achtergrond is roze (`--pink`, `#FF4F9A`)
- Het bolletje op de feesthoed (`<circle cx="46" cy="8" r="5" fill="#FF4F9A"/>`) krijgt een donkere rand (`stroke="#17112B" stroke-width="2"`) zodat het ook op roze zichtbaar is
- Genoeg rand zodat het icoon niet tegen de randen plakt

- `icons/icon-192.png` (192×192 pixels)
- `icons/icon-512.png` (512×512 pixels)

Pas aan in:
- `index.html`: `<link rel="icon" href="icons/icon-192.png">` en `<link rel="apple-touch-icon" href="icons/icon-192.png">`
- `manifest.json`: iconen verwijzen naar `icons/icon-192.png` en `icons/icon-512.png`
- `sw.js`: vervang `./icons/tafel-192.png` en `./icons/tafel-512.png` door de nieuwe namen

Verwijder de oude bestanden `icons/tafel-192.png` en `icons/tafel-512.png`.

### 7. Opslagnamen en formaat niet veranderen

De opslagsleutel blijft `tafel-opslag-2`. Verander niets aan het opslagformaat. Test dat een groep uit versie 12 na het bijwerken nog bestaat door:
1. De huidige index.html te openen
2. Een groep aan te maken
3. De nieuwe index.html te laden
4. Te controleren dat de groep er nog is

### 8. Tests en versie

- Verhoog `VERSION` in `sw.js` naar `'13'`
- Pas `testen/TWEE-TELEFOONS.md` aan:
  - Stap 5: verwijder "Test ook Or kies een afbeelding met een foto van de code; het scanscherm moet open blijven."
  - Voeg bij stap 3 toe: wacht tot de code zelf ververst (na anderhalve minuut) en controleer dat hij nog steeds werkt
- Draai alle tests in `testen/*.cjs` met `node testen/<bestand>.cjs`
- Voeg `versie: 0.1.1` toe aan `S.settings` in plaats van `0.1`

## Klaar als

1. Geen afbeeldingskiezer meer op het scanscherm
2. Camera-uitleg noemt toestemming in browserinstellingen
3. QR op invite ververst vanzelf na 90 seconden
4. Een terugcode op de oude uitnodiging werkt tot de oude code verloopt
5. "Nodig uit" staat direct onder de leden, boven de afspraak
6. Vingerafdruk niet zichtbaar in Instellingen
7. Invite-scherm is blauw met "Stap 1 van 2"
8. Return-scherm is druif met "Stap 2 van 2"
9. Knop op invite heet "Scan nu de ander"
10. Iconen heten icon-192.png en icon-512.png, tonen de spin met feesthoed op roze
11. Opslag werkt nog met gegevens uit versie 12
12. VERSION is 13
13. Alle tests in `testen/*.cjs` slagen
14. Geen consolefouten in headless Chrome op 390×844 en 1280×900
15. Schermvergelijking: elk scherm van de nieuwe versie is visueel gelijk aan versie 12, behalve de genoemde wijzigingen

## Wat niet mag

- Opslagnaam of -formaat wijzigen
- Nieuwe externe afhankelijkheden
- Code die netwerkverzoeken doet na installatie
- Tijdslimieten van 10 minuten

## Oplevering

Commit op de branch `codex/f3-camera-only`. Schrijf `verslagen/f3-6-camera-only.md` met:
- Per wijziging: wat je deed en hoe je het testte
- Uitslag per test
- Schermafbeeldingen of beschrijving van de visuele wijzigingen
