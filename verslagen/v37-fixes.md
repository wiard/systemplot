# Versie 37 — busy-wrapper en eindafrekening

## Gewijzigde bestanden

- `index.html`: `settlePayment` toegevoegd aan de bestaande busy-wrapper. De wrapper negeert aanroepen zolang een actie loopt en geeft de blokkering in `finally` vrij. `departureBook` vult de notitie met de bestaande vertaling van `finalSettlement` en de codenaam van het vertrekkende lid. Het huidige `departing`-object bevat alleen groeps- en lid-ID; de codenaam wordt daarom via `memberName(departing.id)` opgehaald. Appversie verhoogd naar 37.
- `sw.js`: cacheversie verhoogd naar 37.
- `testen/systemplot-slank.cjs`: regressies voor actieve busy-status, genegeerde tweede aanroep, precies één nieuwe boeking en vrijgegeven busy-status; controle van de vertreknotitie in beide talen. Offlineproef bijgewerkt naar 36→37.
- `verslagen/v37-fixes.md`: dit verslag.

## UX

Herhaald tikken op Geregeld maakt tijdens het opslaan geen dubbele boeking. Een eindafrekening krijgt direct een herkenbare notitie met de codenaam, zodat de gebruiker die niet zelf hoeft in te vullen.

## Verificatie

De volledige suite is geslaagd voor Nederlands en Engels op 390×844 en 1280×900, inclusief bestaande scenario’s, console-/runtimecontroles, overflowcontroles en offline installeren, expliciet bijwerken en offline herladen. `git diff --check` is geslaagd.

Lokaal herhalen met een bestaande Puppeteer-installatie:

```sh
SYSTEMPLOT_PUPPETEER=/pad/naar/node_modules/puppeteer node testen/systemplot-slank.cjs
```

Voor handmatige controle: start `python3 -m http.server 8000`, open `http://localhost:8000`, tik bij een betaalvoorstel snel tweemaal op Geregeld en controleer dat één boeking ontstaat. Open bij het verwijderen van een lid de eindafrekening en controleer de vooraf ingevulde notitie. Herhaal in het Engels.

Niets gepusht. Het aangeleverde opdrachtbestand is ongewijzigd gelaten en niet meegenomen in de commit.
