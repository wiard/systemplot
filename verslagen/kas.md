# Kas — versie 36

Uitgevoerd op 2 januari 2027, op `codex/kas`. Niet gepusht.

## Interface

Kas / Money vervangt de oude benamingen. Bovenaan staan betaalvoorstellen per eenheid. De berekening volgt het algoritme uit de opdracht: netto saldi, daarna telkens de grootste schuldenaar met de grootste schuldeiser matchen. Gelijke bedragen worden stabiel op lid-id geordend. Een lege betaalreeks toont dat iedereen quitte staat.

Geregeld maakt via de bestaande boekingsroute een gewone verrekend-boeking en toont de bestaande QR. Na scannen berekenen beide toestellen hun voorstellen opnieuw. Ook een voormalig lid uit de bestaande boekingen kan worden afgerekend; diens id blijft in de namenlijst van de nieuwe boeking opgenomen.

Het formulier Ik betaalde iets toont alleen Bedrag en Waarvoor, beide verplicht. De betaler is standaard het eigen lid en iedereen deelt mee. Onder Meer staan deelnemers, eenheid, categorie en borg. De datum blijft automatisch ingevuld. De bestaande borgwaarschuwing vóór opslaan en vertrekafrekening blijven actief.

Wat we uitgaven staat standaard dicht, met het totaal per eenheid. Uitgaven staan op datum aflopend; bij gelijke datum komt de laatst toegevoegde bovenaan. Tik op het totaal binnen de geopende lijst voor de categorietotalen. Tegenboekingen tellen met hun bestaande richting mee; borg en verrekeningen tellen niet als uitgaven. Ruimte per lid staat onder de uitleg bij Wie betaalt wie.

Mijn tafels heeft bovenaan Scan en Open bericht. `leesToestand()` zette het scherm al op scan; dit is behouden en nu expliciet getest met daadwerkelijk ontgrendelen van opgeslagen home en group. De camera blijft uit tot een tik.

## Behouden gegevens

Geen wijzigingen aan het boekingsformaat, ondertekeningsfuncties, QR-structuur, versleuteling of opslagformaat. Bestaande boekingen blijven meetellen. Appversie en serviceworkercache staan op 36. De bestaande wijzigingen van de opdrachtgever in BESLUITEN.md en opdrachten/kas.md zijn niet meegenomen in de implementatiecommit.

## Bestanden

- `index.html`: Kas, betaalvoorstellen, kort formulier, Meer, uitgaven en vertalingen; Open bericht op Mijn tafels.
- `sw.js`: cacheversie 36.
- `testen/systemplot-slank.cjs`: Kas-regressies en releasecontrole 35→36.
- De veertien andere `testen/*.cjs`: versieverwijzing bijgewerkt; blijven ingangspunten van dezelfde suite.
- `testen/README.md`: actuele testuitleg.
- `plan/fase-3.md`, `HANDOFF.md`: opleverstatus.
- `verslagen/kas.md`: dit verslag.

## Verificatie

Alle vijftien `.cjs`-ingangspunten zijn groen: 60 combinaties van taal en schermmaat en vijf offlinecontroles. De volledige suite is daarna nogmaals groen gedraaid na de laatste formulier- en totalenvalidatie. De laatste sorteerwijziging is afzonderlijk met de ledger-suite gecontroleerd in alle vier combinaties.

| Opdrachtcontrole | Resultaat |
|---|---|
| 1. Drie leden, €30 betaald | Twee voorstellen van €10 naar de betaler |
| 2. Vier uitgaven kris-kras | Twee betalingen; iedere netto saldo wordt exact nul |
| 3. Geregeld en scannen | Gewone debt/verrekend-boeking; voorstel verdwijnt op drie toestellen |
| 4. Alles verrekend | Quitte-tekst in NL en EN |
| 5. Kort formulier | Alleen bedrag en waarvoor volstaan; waarvoor is verplicht |
| 6. Meer | Afwijkende deelnemers, liter water, categorie en borg getest |
| 7. Uitgaven | Totaal, categorie, standaard ingeklapt en oude uitgave onderaan gecontroleerd |
| 8. Borg en vertrek | Waarschuwing vóór opslaan met annuleren; vertrekafrekening en terugboeken borg groen |
| 9. Benamingen | Geen oude benamingen in de appbron of geteste schermen |
| 10. Startscherm | Bewaard home/group opent na ontgrendelen scanner; camera uit; Open bericht aanwezig |
| 11. Oude boekingen | Bestaande herstel-, reservekopie- en boekingsregressies groen |
| 12. Talen en schermen | NL/EN, 390×844 en 1280×900, geen appconsolefouten of horizontale overflow |

JavaScript-syntax en `git diff --check` zijn groen. Het korte formulier, Kas en Mijn tafels zijn ook via lokale schermafbeeldingen bekeken. Fysieke telefoons en native Safari zijn niet getest.

De betaalberekening volgt het voorgeschreven greedy-algoritme. Dit garandeert in het algemeen niet voor elke mogelijke saldoverdeling het absoluut kleinste aantal transacties; de opgegeven scenario's en exacte saldocompensatie zijn gecontroleerd.

Lokaal openen:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000, ontgrendel en open Mijn tafels → een tafel → Kas. Boek een uitgave, scan de QR op de andere toestellen en gebruik Geregeld.

Tests op deze machine:

```sh
SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/systemplot-slank.cjs
```

Alle ingangspunten:

```sh
for test in testen/*.cjs; do
  SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node "$test" || exit $?
done
```
