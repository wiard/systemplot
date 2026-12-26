# Beoordeling taak 5: Testversie en testerspakket

- Branch: `agy/testversie`
- Commit: `89f38e6` — `Testversie en testerspakket (taak 5)`
- Vergelijking: `git diff main...HEAD`, basis `0ed7669`
- Getoetst tegen: `opdrachten/5-testversie.md`, `BESLUITEN.md` en `plan/fase-1.md`.

## Eindoordeel

**Inhoudelijk goedgekeurd; de browsercontrole staat nog open.** Geen blokkerende afwijkingen gevonden in de diff. De gevraagde bestanden en proefmelding zijn aanwezig. Het verdwijnen en onthouden van de melding werkt in een uitvoering van het werkelijke appscript met nagebootste DOM en localStorage. De eis “geen consolefouten in headless Chromium” is nog niet aangetoond: de lokale headless Chrome-aanroep stopte met exitcode 134 zonder uitvoer.

## 1. README.md bestaat en klopt

**Voldoet.** Beschrijft kort wat Tafel is, dat dit een lokale proef met verzonnen deelnemers is en dat er geen echt geld, server of wallet is. Berichten worden expliciet lokaal en onversleuteld genoemd.

De clone-URL klopt met `git remote -v`. De instructies bevatten klonen, `index.html` openen en een lokale Python-webserver als alternatief. De code staat in één HTML-bestand en de lettertypen staan lokaal; er zijn geen bouwstap of externe afhankelijkheden toegevoegd.

Fase 2, 3 en 4 staan onder “Wat er nog komt”. Besluit 1 is correct opgenomen: de toekomstige server weet niet wie voor wie instond; die relaties staan alleen versleuteld op de betrokken telefoons. Dit wordt niet gepresenteerd als bestaande functionaliteit.

## 2. Testerspakket bestaat en klopt

**Voldoet.** `testen/TESTERS.md` volgt de tekst van de eigenaar, legt de oranje proefkaders uit en bevat alle vijf gevraagde vragen. `testen/OBSERVATIE.md` biedt ruimte voor naam of nummer, het scherm waar iemand aarzelde, gedrag of uitspraken en vragen of opmerkingen. De aanvullende velden en waarschuwing om geen persoonsgegevens in de repository te zetten passen bij het gebruik.

De testlink `https://systemplot.com` komt overeen met het plan. De beschikbaarheid en gepubliceerde versie zijn niet gecontroleerd; het plan laat publiceren en versturen van de uitnodiging aan de eigenaar, na taak 5.

## 3. Proefmelding bij eerste start

**Voldoet bij werkende localStorage.**

- `leeg()` initialiseert `proef:false` (`index.html:55`). Zonder opgeslagen appgegevens verschijnt op het startscherm de exacte gevraagde tekst met knop “Begrepen”, in een bestaande `card soft`-stijl (`index.html:82`).
- De actie `proefok` zet `st.proef=true` en roept `draw()` aan (`index.html:112`). `draw()` slaat via `save()` de toestand op; daardoor blijft de melding weg na herladen.
- Bestaande geldige appgegevens zonder het nieuwe veld krijgen standaard `proef:true` (`index.html:57`); bestaande gebruikers krijgen de eerste-startmelding dus niet alsnog.
- Alles wissen zet de app terug naar de begintoestand, inclusief de proefmelding. Dat past bij een nieuwe start.

Functioneel gecontroleerd met Node `vm` en het appscript uit `index.html`, met een nagebootste DOM en browseropslag: eerste start, exacte tekst, herladen vóór bevestiging, bevestigen, herladen ná bevestiging, bestaande opslag zonder `proef` en alles wissen. Alle controles slagen. Dit controleert de toestandslogica, niet de visuele weergave of echte browserinteractie.

Als browseropslag niet beschikbaar is, kan de bevestiging niet over herladen heen worden onthouden; `save()` vangt opslagfouten stil af. Dit is een bestaande opslagbeperking, geen nieuwe regressie.

## 4. Geen beloften die de code niet waarmaakt

**Voldoet binnen de gewijzigde teksten.** De README en testeruitnodiging onderscheiden de lokale proef van toekomstige functies. Berichten worden lokaal opgeslagen, de betaalactie registreert alleen een notitie en wissen zet de appgegevens terug. Er is geen nieuwe claim dat berichten nu al versleuteld zijn, dat betalingen werken of dat telefoons daadwerkelijk gegevens uitwisselen. Geen reclametaal of opsommingen met pijltjes toegevoegd.

## Lokaal verifiëren

1. Open `index.html` met lege browseropslag voor dit adres. Controleer tekst, kaart en knop op 390 × 844 en 1280 × 900.
2. Klik “Begrepen” en herlaad: de melding moet wegblijven.
3. Wis de appgegevens en herlaad: de melding moet weer verschijnen.
4. Voer de browsercontrole ook in headless Chromium uit en controleer consolefouten vóór samenvoegen. Deze controle is in deze review nog niet geslaagd uitgevoerd.

## Wijzigingen door deze review

Alleen `verslagen/5-testversie-review.md` toegevoegd. Geen code of andere documentatie gewijzigd. De beoordeelde wijziging maakt voor testers duidelijk dat dit een proef is en voorkomt dat een bevestigde proefmelding hen bij elke start opnieuw onderbreekt.
