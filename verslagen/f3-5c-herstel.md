# F3-5c: herstel versie 23

Gewijzigd: `index.html`, `sw.js` en dit verslag.

Op `joined` staat in iPhone Safari uitsluitend het gevraagde advies over wekelijks openen en opnieuw scannen na openen vanaf het beginscherm. De installatiestappen en titel zijn uit dit blok verwijderd. Beide deelnameroutes tonen nu de knop ‘Laat je naam zien’ / ‘Show your name’, met ‘Hoeft niet’ / ‘Optional’ eronder. De terug-QR verschijnt pas via de bestaande actie naar `return`. De zin over systemplot.com sturen is uit beide uitnodigingswaarschuwingen verwijderd. Service-worker-versie is 24; Instellingen toont 0.1.4.

Dit voorkomt dat terugscannen verplicht lijkt en dat het Safari-advies ten onrechte behoud van de groep op het beginscherm belooft. Opslagsleutels, versleuteling en QR-pakketstructuur zijn ongewijzigd.

## Controle

- Alle twaalf bestaande tests uitgevoerd: tien slagen. `f3-3-telefoon.cjs` faalt door drie 404-meldingen bij de historische appversie die deze test serveert. `f3-6-camera-only.cjs` faalt bij de CSS-vergelijking met een oude versie (Bagel .ttf versus .woff2). Beide fouten zijn ook gereproduceerd met ongewijzigde HEAD (`fd489ac`) in een tijdelijke map; de tests zijn niet aangepast. De eis dat alle bestaande tests slagen is daardoor niet volledig gehaald.
- Gerichte controle van de echte schermfuncties: beide talen, beide deelnameroutes, advies alleen bij `needsInstall()`, geen automatische QR, optionele knop, werkende `A.showName`, exacte adviesteksten, uitnodigingswaarschuwingen, versies en JavaScript-syntax slagen.
- Headless Chrome met iPhone Safari-useragent: Nederlands en Engels op 390 × 844 en 1280 × 900, beide deelnameroutes, correct advies en optionele knop, geen QR, geen installatiestappen, geen horizontale overflow of JavaScript-fouten. Dit is geen test op een echte iPhone.
- `git diff --check` slaagt.

## Lokaal verifiëren

Start `python3 -m http.server 8000`. Open de app op localhost, doorloop deelname in beide talen en controleer `joined`: geen QR, wel de naamknop met optionele toelichting. Klik de knop voor de terug-QR. Controleer het Safari-advies met een iPhone Safari-useragent, de waarschuwing bij ‘Nodig uit’ en versie 0.1.4 in Instellingen.

Voer de bestaande tests uit met een beschikbare Puppeteer-installatie en Chrome:

```sh
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
export CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
export PUPPETEER_EXECUTABLE_PATH="$CHROME_PATH"
export SYSTEMPLOT_URL=http://localhost:8000
for f in testen/*.cjs; do node "$f"; done
```
