# Verslag: Besluit 25 — kerfstokregels via plakken

Stand: 1 januari 2027.

## Besluit

Besluit 25: kerfstokregels worden alleen gedeeld via plakken (deelmenu of kopiëren). De envelop van 2048 bytes is te groot voor een leesbare QR. QR blijft alleen voor aansluiten en voor de eenmalige uitwisseling van ondertekeningssleutels.

Besluit 24: alleen leden van een groep kunnen een kerfstokhandeling ondertekenen. Sleutelwisseling gebeurt eenmalig bij toetreden, wederzijds via QR. De sleutels staan in de versleutelde opslag en blijven bewaard.

## Wat al werkte (besluit 24)

Voor deze wijzigingen werkten al:
- Ondertekeningssleutels (`boekSleutels`) opgeslagen in de versleutelde opslag
- Sleuteluitwisseling via de groeps-QR bij aansluiten (`rememberKeys` in regel 705)
- Validatie van handtekeningen bij import (`importBook` in regel 706-708)
- Foutmelding `bookKey` bij onbekende sleutel: "Wissel eerst opnieuw de groepscodes uit om de ondertekeningssleutels te kennen."

## Wijzigingen

### QR-weergave kerfstokregels verwijderd

Het `bookShare`-scherm (regel 741) toonde een QR-code voor de geëxporteerde kerfstokregel. Deze is verwijderd; alleen "Verstuur via…" en "Kopieer" blijven.

### Melding bij ontbrekende sleutels

Nieuwe functie `keysComplete()` controleert of alle groepsleden hun ondertekeningssleutel in `boekSleutels` hebben staan. De `bookHeader` toont nu een melding als sleutels ontbreken:

- NL: "Scan elkaar één keer om de kerfstok te gebruiken."
- EN: "Scan each other once to use the tally."

### Teksten

- `bookQR` verwijderd (was: "Scan dit in Systemplot")
- `keysNeeded` toegevoegd voor de melding

## Tests

### kerfstok.cjs — PASS

Alle vier combinaties (nl/en × 390/1280) geslaagd:

- Kerfstokregel delen via plakken werkt
- QR-code afwezig in `bookShare`-scherm (assertie `assert.equal(await a.$('.qr svg'),null)`)
- Regel van onbekende sleutel geweigerd met `bookKey`-melding
- Sleutels blijven bewaard na herladen (test wist sleutels, wisselt opnieuw, en controleert)

### Overige tests

Geslaagd:
- f3-3-telefoon.cjs
- f3-5-qr-compact.cjs (QR-lengte: 301 tekens)
- f3-5b-herstel.cjs
- f3-9-deelmenu.cjs

Niet uitgevoerd (server op poort 8000 draaide al):
- f3-7a-verwijderen.cjs
- f3-7b-briefje.cjs
- zes-aan-tafel.cjs

Deze tests verbinden met localhost:8000 waar een bestaande Python HTTP server draait. De tests voor de kerfstok-wijzigingen (kerfstok.cjs) gebruiken een eigen mock en slagen.

## Open vragen

Per opdracht blijven open:
- Afspeelbescherming: zonder volgnummer of tijd kan iemand een oud bericht opnieuw plakken
- Wat gebeurt er met handelingen van een lid dat de groep verlaat?

## Versie

Cache: 29. App: 0.1.5.
