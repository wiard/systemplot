# Systemplot 0.1 — taak 2: Eén scan

Gebouwd op `codex/f3-scan`, ter beoordeling. Niet gepusht.

## Uitvoering

`index.html` toont Scan op Thuis en in de groep, en Nodig uit in de groep. Uitnodigingen zijn `https://systemplot.com/#i=...`, twee minuten geldig, met versie, groepskenmerk, bestaande versleutelde kringgegevens en kringsleutel, een willekeurig nummer van 16 bytes en de codenaam/emoji/het lid-ID van de uitnodiger. Er gaat geen ledenlijst mee. De uitnodiger moet herkenbaar zijn om de terugcode te kunnen tonen en om beide telefoons elkaars codenaam te laten zien.

De terugcode is `https://systemplot.com/#r=...`. Lid-ID (8 willekeurige bytes), codenaam, emoji en uitnodigingsnummer zijn versleuteld met AES-GCM en een via HKDF afgeleide kringsleutel. PBKDF2 is de Web Crypto-terugval. De kringsleutel verandert niet. Alleen een bij de open uitnodiging passend nummer wordt geaccepteerd. Nummer, QR-URL en terugcode worden niet opgeslagen. Ledenkaarten worden wel binnen de bestaande versleutelde opslag en reservekopie bewaard. `MAX_MEMBERS = 12` begrenst de lokale ledenlijst.

Het fragment wordt direct bij het starten gelezen en uit de adresbalk verwijderd. Een ontgrendelde app verwerkt het meteen; een vergrendelde app na ontgrendelen. Zonder identiteit verschijnt de installatieplaceholder met instructie opnieuw te scannen vanuit de app.

De bestaande lokale QR-bibliotheken genereren en lezen de codes. De scanner biedt camera en afbeeldingskeuze. Cameratracks stoppen na een geldige scan, sluiten van het scanscherm, pagehide en visibilitychange. Bij achtergrondgebruik verdwijnen open QR-/terugcodes en de open uitnodiging. Na minstens vijf minuten verborgen tijd worden opslagKey, zout en de ontsleutelde toestand gewist en verschijnt bij terugkeer het slotscherm. De tijdtest gebruikt dezelfde visibilitychange-handler met een gesimuleerde klok.

`sw.js` gaat naar cacheversie 7. Geen bibliotheken toegevoegd. README, planstatus en HANDOFF zijn bijgewerkt.

## Getest

Automatische Chromium-tests met twee geïsoleerde browsercontexten (profielen), voor Nederlands en Engels op 390 × 844 en 1280 × 900:

- App eenmaal laden, service worker installeren, offline herladen en ontgrendelen in beide profielen.
- A maakt groep, B scant de echte gerenderde QR via afbeeldingskeuze; A scant de gerenderde terugcode. Beide tonen dezelfde groep en elkaars codenaam.
- Verlopen uitnodiging, beschadigde code, terugcode van andere groep en terugcode met eerder nummer: melding en ongewijzigde opslag.
- Fragment direct gewist; geen uitnodigings-/terugfragment in geobserveerde netwerkverzoeken.
- QR verdwijnt bij visibilitychange; vijf minuten achtergrondtijd vergrendelt de app.
- Geen horizontale overflow of console-/JavaScript-fouten. Schermafbeeldingen staan uitsluitend in `/tmp/scan-*.png`.
- De bestaande `testen/f3-1-eenvoud.cjs` slaagt opnieuw in alle vier combinaties: onboarding, twee groepen, HTML-escaping, versleutelde opslag, verkeerde code, reservekopie/wissen/herstel.

Nieuwe herhaalbare test: `testen/f3-2-scan.cjs`. Puppeteer is een externe testafhankelijkheid, geen appafhankelijkheid.

## Lokaal verifiëren

Start `python3 -m http.server 8012`. Open `http://localhost:8012` in twee aparte browserprofielen. Maak in beide een identiteit. Maak op A een groep, kies Nodig uit, scan op B en scan daarna B's terugcode op A. Herhaal offline na een eerste online lading.

Automatisch (pas paden naar lokale Puppeteer/Chrome-installatie aan):

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer CHROME_PATH=/pad/naar/chrome node testen/f3-2-scan.cjs
SYSTEMPLOT_URL=http://localhost:8012 SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer CHROME_PATH=/pad/naar/chrome node testen/f3-1-eenvoud.cjs
```

Nog handmatig: echte telefooncamera's, Safari en de gewone camera die de HTTPS-link opent. De installatieflow is bewust een placeholder voor taak 3. De verlooptijd vertrouwt op de lokale toestelklok; een gedeelde foto bevat de kringsleutel, zoals de waarschuwing op het uitnodigingsscherm vermeldt. Een telefoon kent alleen de leden die hij zelf heeft gescand, niet de totale groepsgrootte elders.
