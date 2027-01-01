# Zes aan tafel

Gebouwd op `codex/zes-aan-tafel`. De reeds aanwezige wijzigingen in `index.html` zijn gecontroleerd en meegenomen.

## Uitvoering

- `index.html`: limiet zes, zes vaste stoelposities met lege stippelkaarten, NL/EN-uitleg en bij een volle tafel een knop naar Maak groep in plaats van uitnodigen.
- Vol raken via de scanroutes geeft confetti en de lokale Zaadje-sticker. Instellingen toont begonnen en volle tafels. Deze velden blijven behouden bij opslaan, ontgrendelen en reservekopieherstel.
- Een lokale `fullCounted`-vlag voorkomt dat dezelfde tafel na verwijderen of sleutelvernieuwing opnieuw meetelt. Geen herkomstrelaties, tijdstippen of rechten toegevoegd; iedereen kan een groep beginnen.
- Bestaande tests aangepast voor zes deelnemers, lege stoelen, de extra uitleg en de nieuwe functie in de geïsoleerde hersteltest. Nieuwe regressie: `testen/zes-aan-tafel.cjs`.

De gebruiker ziet hoeveel ruimte er nog aan tafel is en welke lokale sticker is verdiend, met een duidelijke vervolgstap als de tafel vol is.

## Tests

Alle 14 bestanden in `testen/*.cjs` slagen met Node en de bestaande Puppeteer-installatie uit de naastgelegen projectmap. `node testen/*.cjs` is ook geprobeerd: zonder de externe Puppeteer-configuratie ontbreekt de module; bovendien voert Node bij deze wildcard alleen het eerste bestand uit. Daarom is elk bestand afzonderlijk uitgevoerd.

De nieuwe regressie controleert NL/EN op 390 en 1280 px: zes stoelen, vijf lege plaatsen bij aanmaak, zesde lid via een geldig terugpakket en de productie-scanroute, confetti, sticker, volle-tafeltekst, verdwijnen van uitnodigen, nieuwe tafel aanmaken zonder herkomstvelden, vrijgekomen stoel na verwijderen, uitnodigen terug, niet dubbel tellen en persistentie na herladen. Geen JavaScript-fouten of horizontaal scrollen.

Tijdens een parallelle herhaling verloren drie tests hun Chromiumverbinding; `f3-11-compact`, `f3-3-telefoon` en `f3-3b-afspraak` zijn daarna afzonderlijk herhaald. De aangepaste cameraregressie is eveneens afzonderlijk geverifieerd.

Handmatig bekeken: screenshots van de volle tafel en het stickerboek in NL op 390 px en EN op 1280 px. Geen fysieke telefoons of Safari handmatig getest. De browserinteracties hierboven zijn geautomatiseerd uitgevoerd.

## Lokaal verifiëren

Start `python3 -m http.server 8000`. Open `http://localhost:8000`, maak een groep en controleer de zes plaatsen en Instellingen → Stickers. Vul de tafel via scans; controleer de nieuwe-tafelknop en verwijder daarna een lid.

Voer alle tests afzonderlijk uit (Puppeteer buiten de app):

```sh
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
export SYSTEMPLOT_URL=http://localhost:8000
for test in testen/*.cjs; do node "$test" || exit 1; done
```

## Reviewfixes (1 januari 2027)

Na beoordeling door agy zijn twee fixes toegevoegd:

1. `sw.js` VERSION verhoogd van 27 naar 28. Bestaande offline installaties krijgen de update nu via de updatebalk.
2. Migratie voor bestaande opslag met 7-12 leden: `leesToestand` accepteert groepen met tot 12 leden, zodat gebruikers met grotere groepen uit versie 27 niet worden buitengesloten. Nieuwe uitnodigingen blijven geblokkeerd bij 6+.

## Open besluit

De `fullCounted`-vlag per groep voorkomt dat een tafel na verwijderen en opnieuw aanvullen dubbel telt in `tablesFull`. Deze vlag onthult echter lokaal dat een specifieke groep ooit vol was. De eigenaar moet beslissen of dit aanvaardbaar is of dat de vlag moet verdwijnen (met als gevolg dat opnieuw vollopen opnieuw meetelt).
