# F2-6: Offline

Uitgevoerd op branch `codex/f2-offline`.

## Bestanden en gedrag

- `sw.js`: vooraf vullen van een versiegebonden cache met de startpagina, `index.html`, manifest, beide lettertypen, QR-bibliotheken, licenties en iconen (13 URL's). Installatie slaagt alleen als alle bestanden binnen zijn. Nieuwe releases verhogen `VERSION`; installatie haalt bestanden opnieuw op buiten de HTTP-cache.
- `manifest.json`: naam Tafel, relatieve start-URL en scope, zelfstandige weergave, crème achtergrond, groene themakleur en PNG-iconen van 192 en 512 pixels.
- `icons/tafel-192.png` en `icons/tafel-512.png`: lokaal gemaakte T als tafelblad met middenpoot, met ruimte voor maskable uitsnijden.
- `index.html`: manifest, favicon, Apple-touch-icoon, registratie en een blijvende update-melding in NL en EN. De melding staat buiten de schermen en blijft dus staan bij navigatie. De knop geeft de wachtende worker toestemming en alleen het bevestigende venster herlaadt.
- `lib/jsQR.js`, `lib/qrcode.js` en bijbehorende licenties: ongewijzigd overgenomen uit de lokale hoofdcheckout; deze bestanden ontbraken in deze worktree.
- `README.md`: lokale offline-verificatie en release-instructie.
- `plan/fase-2.md` en `HANDOFF.md`: bouwstatus bijgewerkt; review blijft open.

De opdracht ontbrak in deze worktree. Gebruikte bron: `/Users/wiardvasen/tafel/opdrachten/f2-6-offline.md`. Er is geen `AGENTS.md` of `docs/` in deze worktree; de instructies uit het gesprek en de bestaande contextbestanden zijn gelezen.

## Cache en netwerk

Na installatie bedient de worker bestanden uitsluitend uit zijn eigen cache, ook als het netwerk beschikbaar is. Er is geen netwerkfallback voor ontbrekende bestanden. Navigatie naar de app met queryparameters of een uitnodigingsfragment krijgt dezelfde lokale index. Alleen GET-verzoeken binnen de eigen origin en installatiemap vallen onder deze afhandeling. Andere domeinen worden nooit gecached. Er is geen update-timer; de browser kan bij openen een service-worker-update controleren. De updatecontrole en installatie van gewijzigde appbestanden gebruiken wel het netwerk.

Een succesvolle activatie verwijdert oude Tafel-caches, zonder localStorage te veranderen. De app werkt ook rechtstreeks via `file://`, maar installatie en offline-caching vereisen localhost of HTTPS. De UX-winst is dat dezelfde app zonder verbinding opent en een beschikbare update de huidige handeling niet onderbreekt.

## Updates

Tijdens gebruik blijft een nieuwe worker wachten. De melding heeft één expliciete knop: “Ververs en gebruik nieuwe versie” (ook in het Engels). Alleen die knop verstuurt `ACTIVATE_UPDATE`; de worker roept dan `skipWaiting()` aan. De pagina herlaadt pas na `controllerchange` én lokale toestemming.

Browsergrens: een wachtende service worker wordt volgens de browserlevenscyclus ook actief als alle bestaande Tafel-vensters gesloten zijn. Er is dus geen automatische verversing tijdens gebruik, maar toestemming over het volledig sluiten en opnieuw starten heen wordt niet afgedwongen. Andere geopende vensters verversen niet automatisch bij bevestiging in één venster. Een echte installatie op iOS/Android is nog niet getest.

## Verificatie

Een tijdelijke Node/Puppeteer-test met een lokale HTTP-server en echte headless Google Chrome is uitgevoerd op 390 × 844 en 1280 × 900. De server leverde voor de updateproef een tweede worker-versie zonder repositorybestanden te wijzigen.

Geslaagd:

- Alle 13 cache-URL's aanwezig na de eerste installatie.
- Offline heropenen met query en fragment; appknoppen zichtbaar; QR-script leesbaar uit cache.
- Geen horizontale overflow op beide afmetingen.
- Nul HTTP-verzoeken bij offline heropenen en nul appbestandverzoeken bij online herladen en ophalen van font/QR-bestand (service-worker-updatecontrole uitgezonderd).
- Tweede versie blijft wachten; melding verschijnt ook na herladen.
- Klik activeert de tweede versie, herlaadt en verwijdert de oude cache.
- Geen consolefouten of pagina-exceptions in deze routes.
- `node --check sw.js` en `git diff --check` slagen.

Niet geclaimd: alle bestaande appflows opnieuw doorlopen, fysieke telefooninstallatie, Safari of Firefox.

Lokaal controleren: start `python3 -m http.server 8000`, open `http://localhost:8000`, wacht in DevTools > Application op een actieve service worker en controleer Cache Storage. Zet het netwerk offline en herlaad. Verhoog voor een updateproef `VERSION` in `sw.js`, ga online en kies Update in DevTools zonder “Update on reload” of “Skip waiting” te gebruiken. De melding moet blijven staan tot de knop wordt gebruikt. Controleer op een telefoon via HTTPS “Zet op beginscherm” / “App installeren”; dat blijft een handmatige acceptatiecontrole.

## Herstel na review

- `index.html`: updatemelding vereist nu `navigator.serviceWorker.controller`, ook bij de eerste controle na registratie. Een eerste installatie toont daardoor geen updatebalk. Na activatie vanuit een ander tabblad herlaadt de knop direct als de bewaarde worker al `activated` is; elk tabblad blijft op eigen bevestiging wachten. Een al lopende installatie krijgt eveneens een listener.
- `lib/qrcode-generator-LICENSE`: vervangen door de MIT-licentie met copyright 2009 Kazuhiko Arase, gecontroleerd tegen https://raw.githubusercontent.com/kazuhikoarase/qrcode-generator/master/LICENSE.
- `lib/jsQR-LICENSE`: overtollige lege eindregel verwijderd. De eerdere vermelding dat de volledige oorspronkelijke commit `git diff --check` doorstond was onjuist; deze herstelwijziging corrigeert beide licentiebestanden.
- `sw.js`: cacheversie verhoogd naar 2 zodat bestaande installaties de gewijzigde bestanden ontvangen.

Verificatie herstel: tijdelijke Puppeteer-test met echte headless Chrome en lokale HTTP-server geslaagd: schone installatie zonder updatebalk, echte update met melding in twee tabbladen, tabblad A herlaadt na bevestiging, tabblad B blijft staan en herlaadt pas na eigen klik. Geen pagina-exceptions op het bewaakte eerste tabblad. `node --check sw.js`, syntaxiscontrole van de inline scripts en `git diff --check` slagen.

Lokaal herhalen: start `python3 -m http.server 8000`; open localhost in een schoon browserprofiel (geen updatebalk). Open vervolgens twee tabbladen, verhoog tijdelijk VERSION in `sw.js` en vraag Update aan via DevTools. Bevestig eerst in A en daarna in B: beide mogen alleen na hun eigen klik herladen. Herstel daarna de tijdelijke versiewijziging.
