# F3-5: sneller meedoen

Nieuwe gebruikers openen een geldige uitnodiging direct op `invited`, met groepsnaam, groepssymbool, uitnodiger, naam, emoji en toegangscode. De gevalideerde uitnodiging blijft uitsluitend in een JavaScript-variabele, buiten de opgeslagen toestand. Vanaf openen geldt een aparte termijn van tien minuten; daarna verschijnt `expired`. Ook bij terugkeer uit de achtergrond wordt de termijn gecontroleerd. De oorspronkelijke QR blijft vijf minuten geldig voor het openen; een al geopende uitnodiging kan binnen de tien minuten worden afgemaakt.

Na kiezen van de toegangscode gebruikt de app de bestaande versleutelde opslag en groepsdeelname. `joined` toont voor deze route direct de terug-QR. iPhone Safari toont hier pas het beginschermadvies, zonder installatieblokkade. Standalone en andere browsers krijgen dit advies niet. Toegangscodehulp en cameratekst zijn in beide talen bijgewerkt. Bagel gebruikt nu het aangeleverde woff2-bestand; het ttf-bestand is verwijderd. Cacheversie is 23, instellingen tonen 0.1.3.

## Gewijzigde bestanden

- `index.html`: uitnodigingsroute, termijn, schermen, teksten, Safari-advies en fontverwijzing.
- `sw.js`: cacheversie en woff2 in de bestaande assetlijst.
- `fonts/BagelFatOne-Regular.woff2`: aangeleverd font opgenomen.
- `fonts/BagelFatOne-Regular.ttf`: verwijderd.
- Dit verslag.

## Controle

Headless Chromium met geïsoleerde browsercontexten: Nederlands en Engels, 390 en 1280 pixels breed, gesimuleerde iPhone Safari en standalone. Geslaagd: uitnodigingsformulier, lege localStorage én sessionStorage vóór codekeuze, deelname na zes minuten terwijl de oorspronkelijke QR verlopen is, opgeslagen groepslidmaatschap en terug-QR, Safari-advies alleen buiten standalone, verlopen na tien minuten, ongeldige QR zonder opslag, geen JavaScript-browserfouten. Schermafbeelding van het mobiele joined-scherm bekeken; Bagel wordt via woff2 weergegeven. JavaScript-syntax en `git diff --check` gecontroleerd. Geen echte iPhone of offline updatecyclus getest.

Lokaal verifiëren: start `python3 -m http.server 8000`. Maak in één browserprofiel een groep en open de uitnodigings-URL in een schoon profiel op localhost (gebruik het fragment van de QR-URL). Controleer dat direct `invited` verschijnt, kies een code van minstens twaalf tekens en controleer groep en terug-QR. Herhaal met een verse uitnodiging en wacht meer dan tien minuten: `expired` verschijnt met een knop naar start. Controleer op een echte iPhone Safari het advies na deelname en de afwezigheid ervan in standalone.

Bestaande wijzigingen in `BESLUITEN.md` en het opdrachtbestand zijn niet meegenomen in de commit. Opslagsleutel, versleutelingslogica en QR-pakketstructuur zijn ongewijzigd.
