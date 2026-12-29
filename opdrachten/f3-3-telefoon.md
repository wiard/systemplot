# Opdracht taak 3: Op de telefoon

Bouwer: Codex. Beoordelaar: agy.

## Doel

Zorg dat Systemplot goed werkt op echte telefoons. iPhone-route naar het beginscherm, service worker bijwerken, en een testhandleiding met hooguit tien stappen.

## iPhone-installatieroute

Op iOS zijn de opslag van Safari en die van een app op het beginscherm gescheiden. Safari kan opslag na een periode zonder gebruik wissen. Daarom:

1. Als iemand de app opent via een uitnodigingslink (`#i=...`) en nog geen identiteit heeft:
   - Toon eerst hoe je Systemplot op het beginscherm zet (twee afbeeldingen of duidelijke tekst)
   - Tekst: "Zet Systemplot op je beginscherm en scan opnieuw vanuit de app." / "Add Systemplot to your home screen and scan again from the app."
   - Bewaar het fragment niet; de gebruiker moet opnieuw scannen

2. Bied daaronder klein "Toch hier proberen" / "Try here anyway" aan, met de melding dat de groep hier kan verdwijnen.

3. Detecteer of de app al op het beginscherm draait (`display-mode: standalone`) en sla de installatieroute dan over.

## Android

Op Android verschijnt de browser-installatievraag automatisch als de PWA-voorwaarden zijn vervuld (manifest, service worker, HTTPS). Geen extra actie nodig, maar controleer dat de voorwaarden kloppen.

## Service worker

Update de bestaande `sw.js`:

1. Verhoog de versienummer zodat de wijzigingen als update beschikbaar komen.
2. Zorg dat een nieuwe versie pas actief wordt nadat de gebruiker op "Vernieuw" / "Reload" klikt (dit werkt al, controleer het).
3. Cache alle benodigde bestanden voor offline werken.

## Testhandleiding

Schrijf `testen/TWEE-TELEFOONS.md` met hooguit tien stappen die iemand zonder technische kennis met twee telefoons kan volgen om te testen:

1. Installatie op het beginscherm
2. Groep maken
3. Uitnodigen via QR
4. Scannen en terugcode
5. Offline werken
6. Alles wissen

Geen technische termen. Duidelijke, genummerde stappen.

## Teksten

Voeg toe aan `L.nl` en `L.en`:

| Plek | Nederlands | English |
|---|---|---|
| Installeer kop | Zet Systemplot op je beginscherm | Add Systemplot to your home screen |
| Installeer stap 1 | Tik op het deelicoon onderaan | Tap the share icon below |
| Installeer stap 2 | Kies 'Zet op beginscherm' | Choose 'Add to Home Screen' |
| Installeer stap 3 | Open Systemplot en scan de code opnieuw | Open Systemplot and scan the code again |
| Installeer waarschuwing | In de browser kan je groep verdwijnen. | In the browser your group may disappear. |
| Toch proberen | Toch hier proberen | Try here anyway |

## Technisch

- Detecteer iOS: `navigator.userAgent` bevat "iPhone" of "iPad"
- Detecteer standalone: `window.matchMedia('(display-mode: standalone)').matches` of `navigator.standalone`
- Bewaar het fragment niet; na het tonen van de installatieroute moet de gebruiker opnieuw scannen

## Niet bouwen

- Vormgeving, mascotte (taak 4)
- Niets nieuws aan de scan- of terugcoderoute (taak 2 is af)

## Klaar als

1. Op iOS in Safari met een uitnodigingslink toont de app de installatieroute voordat je kunt scannen.
2. Met `display-mode: standalone` wordt de installatieroute overgeslagen.
3. Offline-tests slagen: de app werkt volledig zonder netwerk na de eerste keer laden.
4. Een update van de service worker wacht op toestemming voordat hij actief wordt.
5. `testen/TWEE-TELEFOONS.md` bestaat met hooguit tien stappen.
6. Geen consolefouten op 390 × 844 en 1280 × 900.

## Oplevering

Commit op je branch. Schrijf `verslagen/f3-3-telefoon.md` met wat je hebt gedaan en wat je hebt getest.
