# Systemplot 0.1 — taak 3: Op de telefoon

Gebouwd op `codex/f3-telefoon`, ter beoordeling. Niet gepusht of gepubliceerd.

## Uitvoering en UX

- `index.html`: iPhone/iPad krijgen bij een uitnodigingsfragment zonder bestaande identiteit eerst drie duidelijke beginschermstappen. De Nederlandse en Engelse teksten staan in `L`. Daaronder staat klein **Toch hier proberen** / **Try here anyway**, met de waarschuwing dat de groep in de browser kan verdwijnen. Dit voorkomt dat een nieuwe gebruiker ongemerkt in de afzonderlijke browseropslag begint.
- `display-mode: standalone` en `navigator.standalone` slaan de instructies over. Android en andere browsers beginnen bij Welkom. Een bestaande, vergrendelde identiteit houdt de bestaande ontgrendelroute.
- Het fragment verdwijnt direct uit de adresbalk. Zonder identiteit wordt het niet in de wachtrij of opslag gezet; ook de tijdelijke opstartvariabele wordt leeggemaakt. Na installatie of de browseruitwijkroute moet de gebruiker opnieuw scannen. De scan- en terugcodeverwerking zelf is niet gewijzigd.
- `sw.js`: cacheversie 7 naar 8. Alle bestaande lokale appbestanden, fonts, QR-bibliotheken, licenties, manifest en iconen blijven in de offlinecache. Geen nieuwe appafhankelijkheden. De bestaande updateknop stuurt pas bij aanklikken het activatiebericht; er is geen onvoorwaardelijke `skipWaiting` toegevoegd.
- `testen/TWEE-TELEFOONS.md`: negen stappen, met installatie, groep, gewone camera, opnieuw scannen vanuit de app, terugcode, vliegtuigstand en wissen. Vermeldt ook afzonderlijk wissen als de browseruitwijkroute is geprobeerd.
- `testen/f3-3-telefoon.cjs`: herhaalbare installatieroute- en updatetest met eigen lokale server. `HANDOFF.md` en `plan/fase-3.md` bijgewerkt.

## Getest

Chromium, Nederlands en Engels, 390 × 844 en 1280 × 900:

- Nieuwe route: twintig combinaties met gesimuleerde iPhone-, iPad- en Android-browser en beide standalone-detecties. Instructies waar verwacht, taal wisselen, browseruitwijkroute, identiteit maken zonder bewaarde uitnodiging, lege adresbalk, geen horizontale overflow en geen console-/JavaScript-fouten.
- Na eerste installatie offline herladen met het slotscherm beschikbaar.
- Echte workerupdate op de lokale testserver: versie 7 actief, versie 8 geïnstalleerd maar wachtend, geen herladen vóór de knop. Klik activeert versie 8 en herlaadt, verwijdert de oude cache en werkt daarna offline. Aanwezige cachebestanden gecontroleerd.
- Bestaande `testen/f3-2-scan.cjs`: alle vier taal/formaatcombinaties slagen. Twee geïsoleerde profielen wisselen offline echte QR-afbeeldingen heen en terug uit; ongeldige codes, vergrendeling, opslag en console blijven goed.
- Bestaande `testen/f3-1-eenvoud.cjs`: alle vier combinaties slagen voor onboarding, twee groepen, invoerweergave, opslag, verkeerde code, reservekopie, wissen en herstel.
- `git diff --check` slaagt.

Het manifest bevat naam, startadres, scope, standalone-weergave en lokale iconen van 192 en 512 pixels. De service worker registreert; productie-installatie vereist HTTPS. De daadwerkelijke Android-installatievraag en Safari-deelknop zijn niet met echte telefoons getest. De tests simuleren toestelherkenning in Chromium en bewijzen geen Safari-gedrag. Volg daarvoor de nieuwe telefoonhandleiding op het HTTPS-adres nadat de eigenaar publiceert.

Een wachtende worker kan volgens de browserlevenscyclus actief worden wanneer alle oude appvensters gesloten zijn. Tijdens een open sessie wacht hij op de updateknop. Dit bestaande gedrag is behouden en getest.

## Lokaal verifiëren

Er is geen bouwstap. Start `python3 -m http.server 8012` en open `http://localhost:8012`. Voor automatische controle zijn een lokale Puppeteer-installatie en Chrome nodig (geen appafhankelijkheden):

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer CHROME_PATH=/pad/naar/chrome node testen/f3-3-telefoon.cjs
SYSTEMPLOT_URL=http://localhost:8012 SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer CHROME_PATH=/pad/naar/chrome node testen/f3-2-scan.cjs
SYSTEMPLOT_URL=http://localhost:8012 SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer CHROME_PATH=/pad/naar/chrome node testen/f3-1-eenvoud.cjs
```

De nieuwe telefoontest start zelf een tijdelijke lokale server en biedt eerst versie 7 en daarna versie 8 aan, zonder bestanden in de repository te veranderen.
