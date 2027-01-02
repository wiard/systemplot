# Slank herstel 2 — versie 33

Uitgevoerd op `codex/systemplot-slank`, naar `opdrachten/slank-herstel-2.md`.

## Gewijzigd en UX

- `index.html`: `decompressP256` zet de ontvangen 33-byte SEC1-sleutel met BigInt om naar `0x04 || x || y` (65 bytes), vóór de raw Web Crypto-import in `decodeBookQR`. Controleert lengte, prefix, x-bereik en of de berekende y voldoet. Het versleutelde QR-formaat blijft 33 bytes gebruiken. Hiermee vervalt de gecomprimeerde raw-import die Safari/WebKit weigert.
- `index.html`: `checkOverDeposit` berekent de resulterende schuld vanuit het getekende saldo. Bestaand tegoed telt dus mee bij terugbetaling. De bestaande regel dat zonder borg geen borgwaarschuwing verschijnt blijft behouden. Bij uitgaven wordt de betaler overgeslagen. Dit voorkomt foutieve bevestigingen bij aflossen en zelf meedelen in een uitgave.
- `index.html` en `sw.js`: app- en cacheversie verhoogd naar 33.
- `testen/systemplot-slank.cjs`: regressies voor beide sleutelpariteiten, bytegetrouwe decompressie en geslaagde 65-byte import. De QR-integratietest weigert gecomprimeerde raw-imports expliciet en controleert dat de decoder de 65-byte import daadwerkelijk gebruikt.
- De borgtest geeft schuldenaar én schuldeiser € 5 borg, maakt € 10 schuld/tegoed en lost € 10 af: `confirmationsAsked === 0`, beide saldi nul. Aanvullend blijven echte schuldenaaroverschrijding en te hoge terugbetaling negatief uitvallen, en geeft een zelf gedeelde uitgave geen waarschuwing voor de betaler.
- `HANDOFF.md` en `plan/fase-3.md`: oplevering en testuitslag bijgewerkt.

## Verificatie

Geslaagd:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs
node --check testen/systemplot-slank.cjs
git diff --check
```

De volledige suite meldt viermaal `PASS all`: NL/EN op 390×844 en 1280×900. Ook offline installatie, expliciete update van cache 32 naar 33 en offline herladen slagen. Geen app-JavaScript-fouten, onverwachte netwerkverzoeken of horizontale overflow in de geteste schermen. Inline JavaScript is aanvullend met `vm.Script` op syntax gecontroleerd.

Chromium kon binnen de sandbox niet starten; dezelfde suite is met goedgekeurde sandbox-escalatie uitgevoerd. Native Safari/WebKit en fysieke telefoons zijn in deze ronde niet uitgevoerd; de importbeperking is gericht nagebootst in de Chromium-integratietest. Geen andere testingangspunten uitgevoerd.

## Lokaal controleren

Draai de bovenstaande suite met een lokaal beschikbare Puppeteer-installatie. Voor handmatige controle: `python3 -m http.server 8000`, open localhost:8000, werk beide apparaten bij naar versie 33 en scan een boeking of Bijwerken-reeks in Safari. Maak daarnaast twee leden met ieder € 5 borg, boek € 10 schuld en verrekend € 10 terug: er hoort geen borgbevestiging te verschijnen en beide saldi horen nul te zijn.

Niet gepusht of samengevoegd. Onafhankelijke review en fysieke Safari-controle staan open.
