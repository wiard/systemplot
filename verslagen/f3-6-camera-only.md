# F3-6: alleen camera en QR-verversing

Gebouwd op `codex/f3-camera-only`, op basis van versie 12 (`1a3af40`). De opdracht stond alleen in de hoofdworktree en is ongewijzigd naar deze branch overgenomen. Er is hier geen AGENTS.md of docs/-map; de aangeleverde agentregels, README, CLAUDE.md, OVERDRACHT.md, BESLUITEN.md en plan/fase-3.md zijn gelezen.

## Uitvoering en controle

| Wijziging | Uitgevoerd | Controle |
|---|---|---|
| Alleen camera | Afbeeldingslabel, input en bijbehorende pickerhandlers verwijderd. NL/EN-cameramelding verwijst naar browserinstellingen. | Geen bestandsinput op Scan; geweigerde camera toont exact de gevraagde tekst. QR-pixels worden in de regressie als camerastream aangeboden aan de productie-videodecoder. |
| QR-verversing | Eén interval van 90.000 ms zolang Invite zichtbaar is. Schermwisseling en achtergrond stoppen het interval. `pendingList` bewaart eerdere geldige uitnodigingen; nieuwe uitnodigingen ruimen verlopen items op. `clearQR()` wist alles. TTL blijft 120.000 ms. | Geregistreerde 90-seconden-callback deterministisch uitgevoerd. QR verandert; oude terugcode wordt geaccepteerd na verversing. Bij de oorspronkelijke verlooptijd wordt die terugcode geweigerd zonder opslagwijziging. Terugkeer uit Scan herstart precies één interval; achtergrond wist QR en stopt het interval. |
| Uitnodigknop | Direct onder leden en boven fotostrip/afspraak gezet. | DOM-volgorde en schermafbeeldingen gecontroleerd. |
| Instellingen | Vingerafdruk uit beeld; `st.vp` intern behouden. Versie 0.1.1. | Geen code-element meer; versietekst gecontroleerd in beide talen. |
| Twee stappen | Blauwe uitnodiging met stap 1 en Scan nu de ander; druifkleurige terugcode met stap 2 en de veilig ge-escapete naam. Browser-themakleur volgt het scherm. | Koppen, knoptekst en berekende achtergrondkleuren gecontroleerd in NL/EN, mobiel en desktop. |
| Iconen | Bestaande wave-SVG gerenderd op roze met 28% totale marge en donkere rand om het hoedbolletje. Nieuwe icon-192.png en icon-512.png; oude bestanden verwijderd; HTML, manifest en cache aangepast. | PNG-afmetingen gecontroleerd, icoon visueel bekeken, nieuwe bestanden opgenomen in offline-cachetest. Geen externe appafhankelijkheid toegevoegd. |
| Bestaande opslag | Sleutel `tafel-opslag-2` en formaat ongewijzigd. | Werkelijke index.html uit commit 1a3af40 geladen, identiteit en groep gemaakt, nieuwe HTML op dezelfde origin geladen. Opgeslagen bytes blijven gelijk tijdens laden; bestaande groep verschijnt na ontgrendelen. Vier combinaties van taal en schermmaat slagen. |
| Offline en uitleg | Cacheversie 13; twee-telefoonsinstructie en README bijgewerkt. | Update van cache 12 naar 13 wacht op de knop, verwijdert oude cache en werkt offline. |

## Testuitslagen

Alle zes scripts in `testen/*.cjs` zijn met `node` uitgevoerd en geslaagd:

| Script | Uitslag |
|---|---|
| f3-1-eenvoud.cjs | PASS: NL/EN op 390×844 en 1280×900; onboarding, twee groepen, escaping, opslag, verkeerde code, reservekopie/wissen/herstel, overflow en console. |
| f3-3-telefoon.cjs | PASS: 20 combinaties van taal, schermmaat en installatiemodus; daarnaast update 12 naar 13, nieuwe iconen in cache en offline herladen. |
| f3-3b-afspraak.cjs | PASS: vier combinaties NL/EN en mobiel/desktop; twee geïsoleerde profielen, offline camera heen/terug, leden, afspraakuitwisseling, verversing, oorspronkelijke vervaltijd, ongeldige codes, slot en console. |
| f3-4-feest.cjs | PASS: NL/EN op 390×844 en 360×640; schermen, fonts, overflow en JavaScript-fouten. |
| f3-5-qr-compact.cjs | PASS: beide codecs, Unicode, binaire roundtrip en ongeldige invoer. |
| f3-6-camera-only.cjs | PASS: vier combinaties NL/EN en 390×844/1280×900; versie-12-opslag, camera-uitleg, knopvolgorde, stappen, intervalbeheer, instellingen en PNG-afmetingen. |

Geen consolefouten in de gecontroleerde routes op 390×844 en 1280×900. `git diff --check` slaagt. De QR-klok wordt voor grensgevallen gesimuleerd; de test wacht geen echte 90 seconden. Echte telefooncamera’s en Safari blijven handmatig te controleren volgens TWEE-TELEFOONS.md.

## Visuele vergelijking

De CSS is automatisch vergeleken met versie 12: uitsluitend de gevraagde achtergrondwisseling van Return wijkt af. De templates van Start, Jij, Thuis, Maak groep, Reservekopie, Herstel en Slot zijn exact gelijk. De code van de vier mascotteposes, confetti en fotostrip is exact gelijk gebleven.

Schermafbeeldingen zijn lokaal gemaakt door de tests. Bekeken: versie-12-groep tegenover versie-13-groep, nieuwe uitnodiging, instellingen, terugcode op mobiel en desktop en het nieuwe icoon. De uitnodigknop staat hoger, de vingerafdruk ontbreekt en de twee QR-stappen onderscheiden zich door kop en kleur. De andere vormgeving blijft behouden.

Voorbeelden: `/tmp/f36-v12-nl-390-group.png`, `/tmp/f36-v13-nl-390-group.png`, `/tmp/f36-v13-nl-390-invite.png`, `/tmp/f36-v13-nl-390-settings.png`, `/tmp/feest-nl-390-return.png` en `/tmp/feest-en-1280-return.png`. Dit zijn tijdelijke lokale testbeelden, geen meegecommitteerde gebruikersgegevens.

## Bestanden

App: index.html, manifest.json, sw.js en vervangende PNG’s in icons/. Tests: f3-3-telefoon.cjs, f3-3b-afspraak.cjs, nieuw f3-6-camera-only.cjs en TWEE-TELEFOONS.md. Documentatie: README.md, HANDOFF.md, plan/fase-3.md, deze rapportage en het overgenomen opdrachtbestand.

## Lokaal verifiëren

Start `python3 -m http.server 8000`. Open http://localhost:8000. Voer in een tweede terminal uit (Puppeteer moet buiten de app beschikbaar zijn):

```sh
export SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer
export SYSTEMPLOT_URL=http://localhost:8000
for test in testen/*.cjs; do node "$test" || break; done
```

Voor de uitgevoerde controle is poort 8136 gebruikt. Review en samenvoegen staan open; niet gepusht.
