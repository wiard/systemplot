# F3-5 — compacte QR

Uitgevoerd op `codex/f3-qr`. Het genoemde bestand `opdrachten/f3-5-qr-compact.md` ontbreekt in deze checkout; de vijf expliciete punten uit het gebruikersbericht zijn als opdracht gebruikt. Ook een repository-AGENTS.md en docs/ ontbreken; de aangeleverde instructies en bestaande projectcontext zijn gelezen.

## Gewijzigd

- `index.html`: korte QR-veldnamen (`g`, `e`, `n`, `h`, `k`; daarbinnen `i`, `a`, `s`, `d`). Een vaste binaire veldvolgorde vervangt JSON in de URL. Groeps-ID gaat van hextekst naar 16 bytes, verlooptijd naar 6 bytes, nonce, lid-ID, sleutel, IV en ciphertext gaan als ruwe bytes mee. Alleen de volledige buffer wordt base64url. UTF-8-teksten krijgen een tweebyte-lengte. Geen `v:1`. De URL-fragmenten blijven `#i=` en `#r=`.
- `index.html`: voorkeur voor achtercamera op 1280×720 en een zichtbare scantip in Nederlands en Engels.
- `sw.js`: cacheversie 12 zodat bestaande installaties de wijziging via de updateknop kunnen ontvangen.
- `testen/f3-3b-afspraak.cjs`: `alter()` wijzigt de binaire groeps-ID/verlooptijd; controle op QR-lengte toegevoegd.
- `testen/f3-3-telefoon.cjs`: updatecontrole van cache 11 naar 12.
- `testen/f3-5-qr-compact.cjs`: echte codec gecontroleerd op Unicode, roundtrip, afgekorte/ongeldige invoer en ongeldige encoderwaarden.
- `HANDOFF.md` en `plan/fase-3.md`: taak geregistreerd voor beoordeling.

Dit vermindert QR-dichtheid en geeft houvast bij scannen. De versleuteling, noncecontrole, geldigheidsduur en opslagstructuur blijven gelijk. De binaire QR gebruikt geen nieuwe cryptografie.

## Resultaat en verificatie

Geslaagd met lokale Google Chrome en Puppeteer:

- `testen/f3-5-qr-compact.cjs`: voorbeeld-uitnodiging 301 URL-tekens, terugcode 170. De volledige browsertest met ingevulde afspraak produceert 360 tekens. De lengte blijft afhankelijk van naam en afspraak; circa 300 is geen vaste bovengrens.
- `testen/f3-3b-afspraak.cjs`: NL/EN × 360/390/1280, twee geïsoleerde profielen, offline QR-afbeeldingen heen/terug, afspraken synchroniseren, verlopen/vreemde/ongeldige codes, opslag, lock en feest. Geen consolefouten of horizontale overflow.
- `testen/f3-1-eenvoud.cjs`: NL/EN × 390/1280, onboarding, opslag, vergrendelen, reservekopie/herstel.
- `testen/f3-3-telefoon.cjs`: alle twintig toestelroutes en update 11 → 12 inclusief offline herladen.
- `testen/f3-4-feest.cjs`: NL/EN × 360/390, schermen, feest en overflow.

Lokaal herhalen vanuit de repository:

```sh
python3 -m http.server 8016
# In een tweede terminal:
node testen/f3-5-qr-compact.cjs
export SYSTEMPLOT_URL=http://localhost:8016
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
export CHROME_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
SYSTEMPLOT_WIDTHS=360,390,1280 node testen/f3-3b-afspraak.cjs
node testen/f3-1-eenvoud.cjs
node testen/f3-3-telefoon.cjs
PUPPETEER_EXECUTABLE_PATH="$CHROME_PATH" node testen/f3-4-feest.cjs
```

Beide telefoons moeten dezelfde appversie hebben: oude JSON-QR's worden niet meer gelezen. Open uitnodigingen zijn tijdelijk en kunnen na de update opnieuw worden gemaakt. Het oudere `f3-2-scan.cjs` was al vervangen door `f3-3b-afspraak.cjs` en is niet als actuele regressietest gebruikt. Echte telefooncamera's en Safari blijven handmatig te toetsen. Niet gepusht.
