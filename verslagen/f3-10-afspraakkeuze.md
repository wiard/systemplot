# F3-10: Afspraakkeuze bij conflict

Gebouwd op `codex/f3-afspraakkeuze`; niet gepusht.

## Bestanden en uitvoering

- `index.html`: gedeelde inhoudsvergelijking en modaal keuzescherm voor briefjes en scans. Toont de eigen afspraak en de binnenkomende afspraak met de gevraagde NL/EN-labels en de knoppen Houd de mijne / Neem deze over. Groepsnaam en afspraakinhoud worden met `esc()` weergegeven.
- Verschillende inhoud biedt altijd een keuze, ook bij lagere of gelijke afspraakversies. Overnemen geeft `max(huidige versie, binnenkomende versie) + 1`; eigen afspraak behouden verandert de afspraakversie niet. Identieke inhoud geeft de melding Deze afspraak heb je al., onafhankelijk van de versie.
- Bewaar afspraak vergelijkt plek, datum, tijd en terugval met de opgeslagen afspraak. Alleen gewijzigde inhoud verhoogt de versie. De bestaande normalisatie van de plek met `trim()` blijft gelden.
- Het keuzescherm sluit bij achtergrondgebruik of pagehide; de bestaande generatie- en schermcontroles voorkomen dat daarna alsnog een afspraak wordt overgenomen. Escape behoudt de eigen afspraak.
- `sw.js`: cacheversie 19 → 20.
- `testen/f3-3-telefoon.cjs`: updatecontrole aangepast naar cache 19 → 20.
- `testen/f3-3b-afspraak.cjs`: echte scanroute kiest expliciet overnemen of behouden.
- `testen/f3-7b-briefje.cjs`: browsercontroles voor de nieuwe dialoog, beide keuzes en lagere/gelijke/hogere versies bij scans met dezelfde en vernieuwde sleutels. Controleert identieke inhoud bij uiteenlopende nummers, ongewijzigd bewaren en de gevraagde reeks B=5/A=1 → B=6, daarna A=2 → B=7. Testgegevens voor de bewaarknop bevatten geldige verplichte datum- en tijdvelden.
- `testen/f3-8-boodschap.cjs`: Engelse meldingsverwachting aangepast naar You already have this appointment.
- `opdrachten/f3-10-afspraakkeuze.md`: aangeleverde opdracht meegenomen.
- `plan/fase-3.md`, `HANDOFF.md` en dit verslag: uitvoering en openstaande review vastgelegd.

## UX-probleem

Een afwijkende afspraak verdwijnt niet langer stilzwijgend door een ouder volgnummer. De gebruiker ziet beide versies en kiest zelf. Herhaald ongewijzigd bewaren laat het volgnummer met rust.

De bestaande controle op oude **groepssleutels** blijft gelden; die staat los van de afspraakversie. Bij scans blijft de leden- en terugscanprocedure bestaan. Houd de mijne behoudt daar de afspraak; de verdere scan kan nog wel leden of een expliciet geaccepteerde groepssleutel bijwerken.

## Lokaal verifiëren

Start `python3 -m http.server 8000` vanuit deze repository. Voer met een bestaande externe Puppeteer-installatie uit:

```sh
export SYSTEMPLOT_URL=http://localhost:8000
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
for testfile in testen/*.cjs; do node "$testfile" || break; done
```

Handmatig: maak verschillende afspraken op twee telefoons in dezelfde groep. Lees een ouder briefje en probeer beide keuzes. Herhaal met een scan en met gelijke inhoud. Bewaar een afspraak meerdere keren zonder de velden te wijzigen en controleer dat een nieuw briefje dezelfde afspraakversie bevat.

## Verificatie en beoordeling

Alle tien scripts in `testen/*.cjs` zijn in één definitieve volledige run geslaagd (exitcode 0), met NL/EN op 390×844 en 1280×900 waar van toepassing. Ook de controles op ongewenste netwerkverzoeken en consolefouten slagen. `git diff --check` slaagt. Keuzescherm op 390×844 visueel bekeken; screenshots voor NL/EN en mobiel/desktop staan buiten de repository in `/tmp/f310-*-choice.png`. De dialoog toont gebruikersinvoer als tekst en past binnen het mobiele scherm. Fysieke telefoons en Safari zijn niet getest.

**agy-goedkeuring ontbreekt.** Twee beperkte reviewaanroepen stopten doordat agy in headless-modus geen leescommando mocht uitvoeren. Automatische goedkeuringscontrole weigerde vervolgens zowel onbeperkte toolrechten als het aanbieden van de code als tekst: de bestemming van die code was volgens de controle onvoldoende geverifieerd. Geen onbeperkte review uitgevoerd, geen goedkeuring geclaimd. Voor de verplichte agy-review is expliciete toestemming voor het delen van opdracht, `index.html` en diff met agy nodig. Het criterium “agy goedgekeurd” staat dus nog open.
